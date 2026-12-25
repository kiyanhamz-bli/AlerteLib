export type OsvVulnerability = {
  id: string;
  summary?: string;
  details?: string;
  aliases?: string[];
  database_specific?: { severity?: string };
};

export type OsvClient = (name: string, version: string) => Promise<OsvVulnerability[]>;

export const queryOsv: OsvClient = async (name, version) => {
  const response = await fetch(process.env.OSV_API_URL ?? "https://api.osv.dev/v1/query", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ version, package: { name, ecosystem: "npm" } }),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error(`OSV_HTTP_${response.status}`);

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("vulns" in data)) {
    throw new Error("OSV_INVALID_RESPONSE");
  }
  const vulnerabilities = (data as { vulns?: unknown }).vulns;
  if (vulnerabilities !== undefined && !Array.isArray(vulnerabilities)) {
    throw new Error("OSV_INVALID_RESPONSE");
  }
  return (vulnerabilities ?? []) as OsvVulnerability[];
};
