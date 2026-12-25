import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";

describe("AlerteLib API", () => {
  it("returns health status", async () => {
    const response = await request(createApp()).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });

  it("validates the package list", async () => {
    const response = await request(createApp()).post("/api/scans").send({ packages: ["express"] });
    expect(response.status).toBe(400);
  });

  it("returns mocked OSV vulnerabilities", async () => {
    const osv = vi.fn().mockResolvedValue([{ id: "GHSA-test", summary: "Fixture vulnerability" }]);
    const response = await request(createApp(osv)).post("/api/scans").send({ packages: ["express@4.18.2"] });
    expect(response.status).toBe(200);
    expect(response.body.results[0].vulnerabilities[0].id).toBe("GHSA-test");
    expect(osv).toHaveBeenCalledWith("express", "4.18.2");
  });

  it("distinguishes OSV outages from empty results", async () => {
    const osv = vi.fn().mockRejectedValue(new Error("OSV_HTTP_503"));
    const response = await request(createApp(osv)).post("/api/scans").send({ packages: ["express@4.18.2"] });
    expect(response.status).toBe(502);
  });

  it("returns an empty vulnerability list when OSV has no matches", async () => {
    const osv = vi.fn().mockResolvedValue([]);
    const response = await request(createApp(osv)).post("/api/scans").send({ packages: ["express@4.18.2"] });
    expect(response.status).toBe(200);
    expect(response.body.results[0].vulnerabilities).toEqual([]);
  });
});
