#!/usr/bin/env node
/**
 * scripts/validate-seo-plan.mjs
 * Valida la integridad matemática y SEO de data/seo-plan.json:
 * - Exactamente 1,600 líneas JSONL (800 transactional + 800 informational)
 * - Exactamente 20 con requiresImage: true (todas transactional y todas en Día 1 indexed)
 * - Exactamente 320 Día-1 indexed (20%) y 1,280 vault (80%)
 * - Distribución uniforme diaria en bóveda (160 cada 30 días = 10% mensual, nunca pico día 1)
 * - 0 colisiones de slug, path o primaryKeyword contra sí mismo ni contra las 134 rutas WP migradas
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLAN = path.join(ROOT, "data", "seo-plan.json");
const WP_DEC = path.join(ROOT, "data", "wp-migration-decisions.json");

const items = fs.readFileSync(PLAN, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const wpDec = JSON.parse(fs.readFileSync(WP_DEC, "utf8"));
const wpActivePaths = new Set(
  wpDec.decisions.filter((d) => d.targetPath && d.httpStatus !== 410).map((d) => d.targetPath)
);
const wpOldPaths = new Set(wpDec.decisions.map((d) => d.oldPath));

const errors = [];
if (items.length !== 1600) errors.push(`Total != 1600 (${items.length})`);

const tx = items.filter((i) => i.type === "transactional");
const inf = items.filter((i) => i.type === "informational");
if (tx.length !== 800) errors.push(`Transactional != 800 (${tx.length})`);
if (inf.length !== 800) errors.push(`Informational != 800 (${inf.length})`);

const reqImg = items.filter((i) => i.requiresImage === true);
if (reqImg.length !== 20) errors.push(`requiresImage != 20 (${reqImg.length})`);
if (reqImg.some((i) => i.type !== "transactional")) errors.push("Hay requiresImage en informational");
if (reqImg.some((i) => i.seoStatus !== "indexed")) errors.push("Hay requiresImage fuera de Ola Inicial Día 1");

const day1 = items.filter((i) => i.seoStatus === "indexed");
const vault = items.filter((i) => i.seoStatus === "vault");
if (day1.length !== 320) errors.push(`Día 1 indexed != 320 (${day1.length})`);
if (vault.length !== 1280) errors.push(`Vault != 1280 (${vault.length})`);

const seenSlugs = new Set();
const seenPaths = new Set();
const seenKws = new Set();

for (const it of items) {
  if (seenSlugs.has(it.slug)) errors.push(`Slug duplicado: ${it.slug}`);
  seenSlugs.add(it.slug);
  if (seenPaths.has(it.path)) errors.push(`Path duplicado: ${it.path}`);
  seenPaths.add(it.path);
  const kw = it.primaryKeyword.toLowerCase().trim();
  if (seenKws.has(kw)) errors.push(`Keyword duplicada: ${kw}`);
  seenKws.add(kw);
  if (wpActivePaths.has(it.path) || wpOldPaths.has(it.path)) {
    errors.push(`Colisión con URL WP: ${it.path}`);
  }
}

const byDay = {};
for (const v of vault) byDay[v.releaseAt] = (byDay[v.releaseAt] || 0) + 1;
const dayCounts = Object.values(byDay);
const maxPerDay = Math.max(...dayCounts);
const minPerDay = Math.min(...dayCounts);
if (maxPerDay > 7 || minPerDay < 4) {
  errors.push(`Distribución diaria no uniforme: min=${minPerDay}, max=${maxPerDay}`);
}

const byCluster = {};
for (const it of items) {
  byCluster[it.category] = byCluster[it.category] || { tx: 0, inf: 0, img: 0, day1: 0, vault: 0 };
  byCluster[it.category][it.type === "transactional" ? "tx" : "inf"]++;
  if (it.requiresImage) byCluster[it.category].img++;
  byCluster[it.category][it.seoStatus === "indexed" ? "day1" : "vault"]++;
}

console.log("=== VALIDACIÓN data/seo-plan.json ===");
console.log({ total: items.length, tx: tx.length, inf: inf.length, reqImg: reqImg.length, day1: day1.length, vault: vault.length, vaultDays: Object.keys(byDay).length, minPerDay, maxPerDay });
console.table(byCluster);

if (errors.length) {
  console.error("ERRORES:\n - " + errors.slice(0, 20).join("\n - "));
  process.exit(1);
}
console.log("✓ PLAN SEO 100% VÁLIDO");
