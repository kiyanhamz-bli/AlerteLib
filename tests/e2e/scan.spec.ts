import { expect, test } from "@playwright/test";

test("submits a dependency and renders the mocked OSV result", async ({ page }) => {
  await page.route("**/api/scans", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        results: [{
          package: "express",
          version: "4.18.2",
          vulnerabilities: [{ id: "GHSA-fixture", summary: "Vulnérabilité simulée pour le test" }]
        }]
      })
    });
  });

  await page.goto("/");
  await page.getByLabel(/Dépendances npm/).fill("express@4.18.2");
  await page.getByRole("button", { name: "Analyser les dépendances" }).click();
  await expect(page.getByText("GHSA-fixture")).toBeVisible();
  await expect(page.getByText("Vulnérabilité simulée pour le test")).toBeVisible();
});

test("rejects an invalid dependency without calling the API", async ({ page }) => {
  let apiCalled = false;
  await page.route("**/api/scans", async (route) => {
    apiCalled = true;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ results: [] }) });
  });
  await page.goto("/");
  await page.getByLabel(/Dépendances npm/).fill("express");
  await page.getByRole("button", { name: "Analyser les dépendances" }).click();
  await expect(page.getByRole("alert")).toContainText("format nom@version");
  expect(apiCalled).toBe(false);
});
