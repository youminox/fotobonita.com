#!/usr/bin/env node
/**
 * scripts/close-batch.mjs
 * Marca como "completed" en data/seo-plan.json todos los ítems que ya existen en content/new/<slug>.json
 * y guarda reporte en data/batch-reports/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLAN = path.join(ROOT, "data", "seo-plan.json");
const NEW_DIR = path.join(ROOT, "content", "new");
const REPORT_DIR = path.join(ROOT, "data", "batch-reports");
fs.mkdirSync(REPORT_DIR, { recursive: true });

const lines = fs.readFileSync(PLAN, "utf8").trim().split("\n").filter(Boolean);
const items = lines.map((l) => JSON.parse(l));

let newlyCompleted = 0;
let totalCompleted = 0;
for (const it of items) {
  const exists = fs.existsSync(path.join(NEW_DIR, `${it.slug}.json`));
  if (exists && it.status !== "completed") {
    it.status = "completed";
    it.completedAt = new Date().toISOString();
    newlyCompleted++;
  }
  if (it.status === "completed") totalCompleted++;
}

fs.writeFileSync(PLAN, items.map((o) => JSON.stringify(o)).join("\n") + "\n");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const report = {
  at: new Date().toISOString(),
  newlyCompleted,
  totalCompleted,
  totalPlan: items.length,
  remaining: items.length - totalCompleted,
};
fs.writeFileSync(path.join(REPORT_DIR, `batch-${stamp}.json`), JSON.stringify(report, null, 2));
console.log("Batch cerrado:", report);
