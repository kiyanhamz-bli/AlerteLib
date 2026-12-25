import express from "express";
import cors from "cors";
import { queryOsv, type OsvClient } from "./osv.js";

export function createApp(osvClient: OsvClient = queryOsv) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "64kb" }));

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok", service: "alertelib-api" }));

  app.post("/api/scans", async (req, res) => {
    const packages: unknown = req.body?.packages;
    if (!Array.isArray(packages) || packages.length === 0 || packages.length > 50 ||
        !packages.every((item) => typeof item === "string" && /^[a-zA-Z0-9@._/-]+@[^\s@]+$/.test(item))) {
      return res.status(400).json({ error: "packages doit contenir 1 à 50 dépendances npm au format nom@version." });
    }

    try {
      const results = await Promise.all(packages.map(async (entry: string) => {
        const separator = entry.startsWith("@") ? entry.lastIndexOf("@") : entry.lastIndexOf("@");
        const name = entry.slice(0, separator);
        const version = entry.slice(separator + 1);
        const vulnerabilities = await osvClient(name, version);
        return { package: name, version, vulnerabilities };
      }));
      return res.status(200).json({ results });
    } catch {
      return res.status(502).json({ error: "Le service OSV est indisponible ou a renvoyé une réponse invalide. Réessayez plus tard." });
    }
  });

  return app;
}
