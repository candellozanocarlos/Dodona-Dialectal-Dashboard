// Datos de la publicación: un solo lugar para la autoría, la cita y el DOI que muestran el pie y los metadatos.
import { EN } from "./i18n/index.js";

export const AUTOR = "Carlos Candel Lozano";
export const INSTITUCION = "Universidad de Valladolid";
export const TESIS = "Las variedades dialectales de las laminillas oraculares de Dodona";
export const TITULO_SITIO = EN ? "Dialect Atlas of the Oracular Lamellae of Dodona" : "Atlas dialectal de las laminillas oraculares de Dodona";
// Fecha de la compilación (vite.config.js), para que la versión citada no se quede atrás.
export const VERSION = new Intl.DateTimeFormat(EN ? "en-GB" : "es-ES", { month: "long", year: "numeric" }).format(new Date(__FECHA_COMPILACION__));
// DOI de Zenodo que agrupa todas las versiones y lleva siempre a la última.
export const DOI = "10.5281/zenodo.24130445";
// La cita conserva el título con que está registrado el atlas en Zenodo; en la página inglesa, con su traducción.
export const CITA = EN
  ? { antes: "Candel Lozano, C. (2026). ", titulo: "Atlas dialectal de las laminillas oraculares de Dodona", despues: " [Dialect atlas of the oracular lamellae of Dodona; interactive atlas]. Zenodo." }
  : { antes: "Candel Lozano, C. (2026). ", titulo: "Atlas dialectal de las laminillas oraculares de Dodona", despues: " [Atlas interactivo]. Zenodo." };
export const LICENCIA = { nombre: "CC BY-NC-ND 4.0", url: `https://creativecommons.org/licenses/by-nc-nd/4.0/deed.${EN ? "en" : "es"}` };
// Las autopsias no se muestran por ahora, tampoco en la versión local; con true vuelven a verse en local (la versión
// pública nunca las incluye).
export const MOSTRAR_AUTOPSIAS = false;
