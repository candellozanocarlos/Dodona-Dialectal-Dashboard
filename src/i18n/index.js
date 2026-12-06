// Idioma de la página. El atlas tiene dos entradas con el mismo código y los mismos datos: index.html (español) y
// en/index.html (inglés), que se distinguen por el atributo lang de <html>.
//   tr(es, en)  textos escritos en el código (vistas y componentes): la versión inglesa va junto a la española.
//   T(texto)    textos de src/data (capítulos, notas, rótulos de los gráficos): se buscan en la memoria de traducción
//               (src/i18n/en.json, que genera scripts/traduccion.mjs); si falta la traducción, se muestra el español.
import { clave } from "./clave.js";

export const EN = typeof document !== "undefined" && document.documentElement.lang === "en";
export const LANG = EN ? "en" : "es";
export const tr = (es, en) => (EN ? en : es);

let MEMORIA = null;
const vistos = new Map();
export const cargarMemoria = async () => {
  if (EN) MEMORIA = (await import("./en.json")).default;
};
export const T = (texto) => {
  if (!EN || !MEMORIA || typeof texto !== "string" || !texto) return texto;
  let v = vistos.get(texto);
  if (v === undefined) {
    v = MEMORIA[clave(texto)];
    // En desarrollo se anotan los textos que no tienen traducción, para completar la memoria.
    if (v === undefined && import.meta.env.DEV && /[A-Za-zÀ-ÿ]{3}/.test(texto)) (window.__sinTraducir ??= new Set()).add(texto);
    v ??= texto;
    vistos.set(texto, v);
  }
  return v;
};

// Enlace a la misma parte del atlas en el otro idioma (la parte activa va en el hash).
export const OTRO_IDIOMA = EN
  ? { lang: "es", etiqueta: "Español", titulo: "Ver esta página en español", ruta: "../" }
  : { lang: "en", etiqueta: "English", titulo: "View this page in English", ruta: "en/" };
export const irAlOtroIdioma = () => { window.location.href = OTRO_IDIOMA.ruta + window.location.hash; };
