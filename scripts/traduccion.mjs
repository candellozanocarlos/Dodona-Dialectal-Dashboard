// Memoria de traducción de la página inglesa del atlas.
//
// Los textos de src/data (capítulos, notas, rótulos de los gráficos, fichas de las inscripciones) se escriben en español y
// los generan los scripts datos_*.py. Su traducción inglesa se guarda en scripts/traduccion/memoria/<módulo>.json, con una
// entrada por texto: { "<clave>": { "es": "texto español", "en": "English text" } }; la clave es un resumen del texto español
// (src/i18n/clave.js). Este script
//   1. recoge todos los textos traducibles de src/data (sin las autopsias, que no se publican);
//   2. completa las dataciones de forma automática ("primera mitad del s. IV a.C." → "first half of the 4th c. BC");
//   3. escribe src/i18n/en.json, que carga la página inglesa, con las traducciones de los textos que siguen en uso;
//   4. deja en scripts/traduccion/pendientes/<módulo>.json los textos sin traducir ([clave, texto]) y avisa de los
//      párrafos cuya traducción se ha quedado sin texto español (porque el capítulo ha cambiado).
//
//   node scripts/traduccion.mjs                     recuento y archivos
//   node scripts/traduccion.mjs --aplicar f.json    incorpora las traducciones de f.json ({ "<clave>": "English" })
//   node scripts/traduccion.mjs --limpiar           borra de la memoria las entradas que ya no se usan
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clave } from "../src/i18n/clave.js";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATOS = path.join(RAIZ, "src/data");
const MEMORIA = path.join(RAIZ, "scripts/traduccion/memoria");
const PENDIENTES = path.join(RAIZ, "scripts/traduccion/pendientes");
const SALIDA = path.join(RAIZ, "src/i18n/en.json");
// Las autopsias no se publican: ni sus datos ni su traducción salen del equipo.
const PRIVADOS = new Set(["autopsias.js", "autopsiasFotos.js", "autopsiasMezcla.js"]);
// Textos que muestran las vistas sin pasar por src/data (rótulos fijos de los componentes que llaman a T).
const EXTRA = "extra";

// ── Qué es traducible ──
const LATINA = /[A-Za-zÀ-ÿ]{3,}/;
const traducible = (s) => {
  if (typeof s !== "string") return false;
  const t = s.trim();
  if (t.length < 2 || !LATINA.test(t)) return false;
  if (/^#[0-9a-f]{3,8}$/i.test(t) || /^rgba?\(/.test(t)) return false;           // colores
  if (/^(LOD |DVC |Lhôte )?\d+[A-Za-z]{0,3}$/.test(t)) return false;              // números de inscripción
  if (/^[a-z][A-Za-z0-9_-]*$/.test(t) || /^[A-Z][A-Z0-9_]+$/.test(t)) return false; // claves internas (seg, noJonAt, TOTAL_DOR…)
  if (/^(\.{0,2}\/\S*$|https?:)|\.(png|jpe?g|svg|webp|pdf)$/i.test(t)) return false; // rutas y direcciones (no “/e/ > /i/ …”)
  if (/^I\.Dodone (DVC|Lhôte) [\dA-Za-z, ]+$/.test(t)) return false;              // citas sin texto
  return true;
};

// Textos griegos con varias ediciones (lecturas.js): solo se traducen los rótulos de cada edición (“[Méndez Dosuna 2016:
// 137]”), como los separa renderGreekText en src/lib/text.jsx.
const ROTULO_EDICION = /^\[([A-Za-zÀ-ÿ][^\]Ͱ-Ͽἀ-῿]*)\]$/;
const anadir = (s, sal) => {
  const rotulos = s.split("\n").map((l) => l.trim().match(ROTULO_EDICION)).filter(Boolean);
  if (rotulos.length) { rotulos.forEach((m) => sal.add(m[1])); return; }
  if (traducible(s)) sal.add(s);
};

// ── Recogida ──
const recoger = (v, sal, ignorar = () => false, ruta = []) => {
  if (typeof v === "string") { anadir(v, sal); return; }
  if (Array.isArray(v)) { v.forEach((x, i) => { if (!ignorar([...ruta, i], v)) recoger(x, sal, ignorar, [...ruta, i]); }); return; }
  if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if (traducible(k) && typeof x !== "object") sal.add(k);
      recoger(x, sal, ignorar, [...ruta, k]);
    }
  }
};
// Las filas de los anexos ([clave, datación, texto griego, certeza, etiqueta, rasgos?]) y las fichas del índice de
// inscripciones ([datación, texto griego, dialecto, equivalencia]) llevan el texto de la edición, que no se traduce.
const filaAnexo = (r) => Array.isArray(r) && typeof r[0] === "string" && /^(LOD )?\d/.test(r[0]) && r.length >= 4;
const sinGriegoAnexo = (ruta, padre) => filaAnexo(padre) && ruta.at(-1) === 2;

const modulos = {};
for (const f of readdirSync(DATOS).sort()) {
  if (PRIVADOS.has(f)) continue;
  const sal = new Set();
  if (f.endsWith(".js")) recoger(await import(pathToFileURL(path.join(DATOS, f)).href), sal, sinGriegoAnexo);
  else if (f === "inscriptions.json") {
    for (const rec of Object.values(JSON.parse(readFileSync(path.join(DATOS, f), "utf8")))) {
      for (const x of [rec[0], rec[2], rec[2]?.replace("NO JON-ÁT", "No jónico-ático")]) if (traducible(x)) sal.add(x);
    }
  } else if (f.endsWith(".json")) recoger(JSON.parse(readFileSync(path.join(DATOS, f), "utf8")), sal, sinGriegoAnexo);
  else continue;
  modulos[f.replace(/\.(js|json)$/, "")] = sal;
}
for (const f of readdirSync(path.join(DATOS, "anexos")).filter((x) => x.endsWith(".json")).sort()) {
  const sal = new Set();
  recoger(JSON.parse(readFileSync(path.join(DATOS, "anexos", f), "utf8")), sal, sinGriegoAnexo);
  modulos[`anexos-${f.replace(".json", "")}`] = sal;
}

// ── Dataciones ──
const ORD = { VI: "6th", V: "5th", IV: "4th", III: "3rd", II: "2nd", I: "1st" };
const PARTE = {
  "primera mitad del": "first half of the", "segunda mitad del": "second half of the", "principios del": "early",
  "mediados del": "mid-", "mediados o finales del": "mid- or late", "finales del": "late", "primer cuarto del": "first quarter of the", "segundo cuarto del": "second quarter of the",
  "tercer cuarto del": "third quarter of the", "último cuarto del": "last quarter of the",
};
const fecha = (s) => {
  const t = s.trim();
  if (/^sin datación$/i.test(t) || /^sin datar$/i.test(t)) return t[0] === "S" ? "Undated" : "undated";
  let m = t.match(/^(?:ca\. )?(\d+)\s*[-–]\s*(\d+) a\.C\.$/);
  if (m) return `${t.startsWith("ca.") ? "ca. " : ""}${m[1]}–${m[2]} BC`;
  m = t.match(/^ss\. (VI|IV|V|III|II|I)\s*[-–]\s*(VI|IV|V|III|II|I)( a\.C\.)?$/);
  if (m) return `${ORD[m[1]]}–${ORD[m[2]]} c.${m[3] ? " BC" : ""}`;
  m = t.match(/^(?:(.+?) )?s\. (VI|IV|V|III|II|I)( a\.C\.)?$/);
  if (m && (!m[1] || PARTE[m[1]] !== undefined)) {
    const p = m[1] ? PARTE[m[1]] : "";
    return `${p}${p && !p.endsWith("-") ? " " : ""}${ORD[m[2]]} c.${m[3] ? " BC" : ""}`;
  }
  return null;
};

// ── Memoria ──
mkdirSync(MEMORIA, { recursive: true });
const leer = (n) => { const f = path.join(MEMORIA, `${n}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {}; };
const guardar = (n, m) => {
  const orden = Object.fromEntries(Object.entries(m).sort(([, a], [, b]) => a.es.localeCompare(b.es, "es")));
  writeFileSync(path.join(MEMORIA, `${n}.json`), `${JSON.stringify(orden, null, 1)}\n`);
};
const memoria = {};
for (const f of readdirSync(MEMORIA).filter((x) => x.endsWith(".json"))) memoria[f.replace(".json", "")] = leer(f.replace(".json", ""));
memoria[EXTRA] ??= {};
// Índice global: una misma frase puede repetirse en varios módulos y basta con traducirla una vez.
const global = () => {
  const g = {};
  for (const m of Object.values(memoria)) for (const [k, e] of Object.entries(m)) if (e.en) g[k] = e.en;
  return g;
};

const args = process.argv.slice(2);
if (args[0] === "--aplicar") {
  const lote = JSON.parse(readFileSync(path.resolve(args[1]), "utf8"));
  const dondeEs = {};
  for (const [n, sal] of Object.entries(modulos)) for (const s of sal) dondeEs[clave(s)] ??= [n, s];
  let n = 0;
  for (const [k, en] of Object.entries(lote)) {
    const enMem = Object.entries(memoria).find(([, m]) => m[k]);
    if (enMem) { enMem[1][k].en = en; n++; continue; }
    if (!dondeEs[k]) { console.error(`clave sin texto español: ${k}`); continue; }
    const [mod, es] = dondeEs[k];
    (memoria[mod] ??= {})[k] = { es, en };
    n++;
  }
  console.log(`${n} traducciones incorporadas.`);
}

let auto = 0;
const g0 = global();
for (const [n, sal] of Object.entries(modulos)) {
  const m = (memoria[n] ??= {});
  for (const s of sal) {
    const k = clave(s);
    if (m[k]) { m[k].es = s; continue; }
    const f = fecha(s);
    if (f && !g0[k]) { m[k] = { es: s, en: f, auto: true }; g0[k] = f; auto++; }
  }
}

// ── Salidas ──
const usadas = new Set(Object.values(modulos).flatMap((sal) => [...sal].map(clave)));
const g = global();
const en = {};
for (const k of usadas) if (g[k]) en[k] = g[k];
for (const [k, e] of Object.entries(memoria[EXTRA])) if (e.en) en[k] = e.en;
writeFileSync(SALIDA, `${JSON.stringify(en)}\n`);

rmSync(PENDIENTES, { recursive: true, force: true });
mkdirSync(PENDIENTES, { recursive: true });
let totalPend = 0, palabras = 0;
const resumen = [];
for (const [n, sal] of Object.entries(modulos)) {
  const pend = [...sal].filter((s) => !g[clave(s)]).map((s) => [clave(s), s]);
  const hechas = sal.size - pend.length;
  if (pend.length) writeFileSync(path.join(PENDIENTES, `${n}.json`), `${JSON.stringify(pend, null, 1)}\n`);
  totalPend += pend.length;
  const w = pend.reduce((a, [, s]) => a + s.split(/\s+/).length, 0);
  palabras += w;
  resumen.push(`${n.padEnd(22)} ${String(hechas).padStart(5)} de ${String(sal.size).padStart(5)}${pend.length ? `  (faltan ${pend.length}, ${w} palabras)` : ""}`);
}
const huerfanas = Object.entries(memoria).filter(([n]) => n !== EXTRA)
  .flatMap(([n, m]) => Object.keys(m).filter((k) => !usadas.has(k)).map((k) => [n, k]));
if (args[0] === "--limpiar") for (const [n, k] of huerfanas) delete memoria[n][k];
for (const [n, m] of Object.entries(memoria)) if (Object.keys(m).length || n === EXTRA) guardar(n, m);

console.log(resumen.join("\n"));
console.log(`\nTraducciones en uso: ${Object.keys(en).length}; dataciones completadas ahora: ${auto}.`);
console.log(`Sin traducir: ${totalPend} textos (${palabras} palabras), en scripts/traduccion/pendientes/.`);
if (huerfanas.length) {
  console.log(`Entradas de la memoria que ya no se usan (el texto español ha cambiado): ${huerfanas.length}` +
    (args[0] === "--limpiar" ? ", borradas." : "; revísalas y bórralas con --limpiar."));
}
