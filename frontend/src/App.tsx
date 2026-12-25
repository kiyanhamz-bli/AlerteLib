import { useState } from "react";

type ScanResult = { package: string; version: string; vulnerabilities: { id: string; summary?: string; details?: string }[] };

export default function App() {
  const [input, setInput] = useState("express@4.18.2");
  const [results, setResults] = useState<ScanResult[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function scan() {
    const packages = input.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!packages.length || packages.some((p) => !/^(@[^/]+\/[^@]+|[^@]+)@[^\s@]+$/.test(p))) {
      setError("Saisissez chaque dépendance au format nom@version.");
      return;
    }
    setLoading(true); setError(""); setResults([]);
    try {
      const response = await fetch("/api/scans", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ packages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Une erreur est survenue.");
      setResults(data.results);
    } catch (e) { setError(e instanceof Error ? e.message : "Erreur inattendue."); }
    finally { setLoading(false); }
  }

  return <main className="container">
    <header><p className="eyebrow">DEPENDENCY SECURITY</p><h1>AlerteLib</h1><p className="lead">Analysez les dépendances de vos applications à la recherche de vulnérabilités connues.</p></header>
    <section className="panel">
      <label htmlFor="packages">Dépendances npm <span>Une dépendance par ligne</span></label>
      <textarea id="packages" rows={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder={"express@4.18.2\nlodash@4.17.20"} />
      <button onClick={scan} disabled={loading}>{loading ? "Analyse en cours…" : "Analyser les dépendances"}</button>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
    {results.map((result) => <section className="result" key={result.package + result.version}>
      <h2>{result.package} <small>@{result.version}</small></h2>
      {result.vulnerabilities.length === 0 ? <p>Aucune vulnérabilité connue retournée par OSV.</p> :
        result.vulnerabilities.map((v) => <article key={v.id}><strong>{v.id}</strong><p>{v.summary ?? v.details ?? "Aucune description disponible."}</p></article>)}
    </section>)}
    <footer>Source des données : OSV. Une réponse sans résultat ne constitue pas une garantie d'absence de risque.</footer>
  </main>;
}