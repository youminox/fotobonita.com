#!/usr/bin/env node
/**
 * scripts/rescue-gsc-410s.mjs
 * Rescata 9 URLs históricas con clics o >=25 impresiones en GSC que estaban en 410 Gone,
 * moviéndolas limpiamente a redirecciones 301 de un solo salto en los 5 archivos de estado.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const RESCUE_MAP = new Map([
  ["/curiosidades/como-puedo-cargar-la-bateria-de-mi-camara-sin-el-cargador/", "/guias-y-soluciones/"],
  ["/curiosidades/que-hacer-si-se-moja-la-camara-digital/", "/curiosidades/que-pasa-si-se-moja-un-rollo-fotografico/"],
  ["/curiosidades/que-pasa-si-dejo-cargando-la-bateria-de-la-camara/", "/problemas-y-soluciones/polaroid-no-carga-causas-y-soluciones/"],
  ["/curiosidades/que-significa-50-megapixeles/", "/guias-y-soluciones/"],
  ["/curiosidades/como-se-llama-el-papel-fotografico-en-la-impresora-epson/", "/peliculas-y-papel/"],
  ["/curiosidades/que-camara-es-buena-para-tomar-fotos-profesionales/", "/camaras-instax/mejores-camaras-instantaneas-calidad-precio/"],
  ["/curiosidades/que-tan-caro-es-revelar-fotos/", "/herramientas/calculadora-cartuchos-y-costo-foto/"],
  ["/curiosidades/que-tipo-de-impresora-se-necesita-para-imprimir-en-papel-fotografico/", "/impresoras-portatiles/"],
  ["/curiosidades/que-es-mas-barato-hacer-una-impresion-o-una-fotocopia/", "/impresoras-portatiles/"],
]);

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const writeJson = (rel, data) => fs.writeFileSync(path.join(ROOT, rel), JSON.stringify(data, null, 2) + "\n");

// 1. data/pruned-410.json
const pruned = readJson("data/pruned-410.json");
const prunedNext = pruned.filter((p) => !RESCUE_MAP.has(p));
const removedFromPruned = pruned.length - prunedNext.length;
writeJson("data/pruned-410.json", prunedNext);

// 2. data/redirects.json
const redirects = readJson("data/redirects.json");
const existingSources = new Set(redirects.map((r) => r.source));
let addedRedirects = 0;
for (const [source, destination] of RESCUE_MAP.entries()) {
  if (!existingSources.has(source)) {
    redirects.push({ source, destination, reason: "rescate-impresiones-gsc" });
    addedRedirects++;
  }
}
writeJson("data/redirects.json", redirects);

// 3. data/wp-migrated-urls.json
const migrated = readJson("data/wp-migrated-urls.json");
let updatedMigrated = 0;
for (const item of migrated.urls || []) {
  if (RESCUE_MAP.has(item.path)) {
    item.expect = 301;
    item.target = RESCUE_MAP.get(item.path);
    item.action = "delete_prune_301";
    updatedMigrated++;
  }
}
writeJson("data/wp-migrated-urls.json", migrated);

// 4. data/wp-migration-decisions.json + collect IDs
const decisionsDoc = readJson("data/wp-migration-decisions.json");
const rescuedIds = new Map();
let updatedDecisions = 0;
for (const d of decisionsDoc.decisions || []) {
  if (RESCUE_MAP.has(d.oldPath)) {
    const target = RESCUE_MAP.get(d.oldPath);
    d.httpStatus = 301;
    d.targetPath = target;
    d.reason = "rescate-impresiones-gsc";
    if (d.id) rescuedIds.set(String(d.id), target);
    updatedDecisions++;
  }
}
writeJson("data/wp-migration-decisions.json", decisionsDoc);

// 5. data/wp-id-map.json
const idMap = readJson("data/wp-id-map.json");
let updatedIds = 0;
for (const [id, target] of rescuedIds.entries()) {
  if (idMap[id]) {
    idMap[id] = { status: 301, target };
    updatedIds++;
  }
}
writeJson("data/wp-id-map.json", idMap);

console.log({
  removedFromPruned,
  prunedRemaining: prunedNext.length,
  addedRedirects,
  totalRedirects: redirects.length,
  updatedMigrated,
  updatedDecisions,
  updatedIds,
});
