// Utilidades de texto: griego politónico y citas de inscripciones enlazadas.
import INSCRIPTION_CORPUS from "../data/inscriptions.json";
import { RASGO_TEXTS_BEOC, RASGO_TEXTS_TES } from "../data/lecturas.js";
import { EN, T, tr } from "../i18n/index.js";

// Nombres de las letras y Doris severior/mitior, en cursiva como en la tesis. Se ponen al mostrar el texto, para que
// no se pierdan al regenerar los datos desde los capítulos. Cada lengua con sus nombres (español: my, ny, koppa;
// inglés: mu, nu, qoppa; sin xi, que se confundiría con números romanos); en mayúscula, solo los de más de tres letras.
const LETRAS = EN
  ? "alpha|beta|gamma|delta|epsilon|digamma|zeta|eta|heta|theta|iota|kappa|lambda|mu|nu|omicron|pi|san|qoppa|rho|sigma|tau|upsilon|phi|chi|psi|omega|sampi"
  : "alfa|beta|gamma|delta|épsilon|digamma|zeta|eta|heta|theta|iota|kappa|lambda|my|ny|ómicron|pi|san|koppa|rho|sigma|tau|ípsilon|phi|chi|psi|omega|sampi";
const MAYUS = LETRAS.split("|").filter((w) => w.length > 3).map((w) => w[0].toUpperCase() + w.slice(1)).join("|");
// Siglas de los corpus, repertorios y diccionarios, todas en cursiva, como en la tesis.
const SIGLAS = "CEG|CIOD|DGE|DOL|FGrHist|FHG|I\\.Thespies|IG|IThesp|LSAG|LSJ|PMG|SEG|SGDI";
const TERMINO_RE = new RegExp(`(?<![\\p{L}\\p{M}])(${SIGLAS}|Doris (?:severior|mitior)|severior|mitior|${LETRAS}|${MAYUS})(?![\\p{L}\\p{M}])`, "gu");
const ETIQUETA_RE = /(<\/?[A-Za-z][^>]*>)/;

// En HTML: fuera de las etiquetas y de lo que ya va en cursiva.
export const cursivaTerminos = (html) => {
  let dentro = 0;
  return String(html).split(ETIQUETA_RE).map((s) => {
    if (ETIQUETA_RE.test(s)) {
      if (/^<(i|em)\b/i.test(s)) dentro++;
      else if (/^<\/(i|em)>/i.test(s)) dentro = Math.max(0, dentro - 1);
      return s;
    }
    return dentro ? s : s.replace(TERMINO_RE, "<i>$1</i>");
  }).join("");
};

// En texto llano (rótulos, rasgos de los anexos, dialecto de las fichas): nodos de React.
export const conCursivas = (text, k = "c") => String(text).split(TERMINO_RE)
  .map((x, i) => (i % 2 ? <i key={`${k}-${i}`}>{x}</i> : x));
// Dentro de un <text> de SVG (rótulos de los gráficos).
export const svgCursivas = (text, k = "s") => String(text).split(TERMINO_RE)
  .map((x, i) => (i % 2 ? <tspan key={`${k}-${i}`} fontStyle="italic">{x}</tspan> : x));

// Fragmentos griegos: letras griegas (incluida Ⱶ) con sus marcas combinantes; una
// h/H latina que funciona como signo de aspiración delante de letra griega se
// incluye en el fragmento para que también se dibuje en Cardo.
// eslint-disable-next-line no-misleading-character-class -- las marcas combinantes forman parte de la clase a propósito
const GREEK_RUN_RE = /((?:[hH](?=[\u0370-\u03FF\u1F00-\u1FFF]))?(?:[\u0370-\u03FF\u1F00-\u1FFF\u2C75\u2C76][\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]*)+)/gu;

// Normaliza el circunflejo latino (U+0302) y la tilde (U+0303) que aparecen tras
// algunas letras griegas en los textos de las ediciones a la perispómena griega
// (U+0342). No afecta a los caracteres latinos.
const GREEK_WRONG_CIRC_RE = /([\u0370-\u03FF\u1F00-\u1FFF][\u0300-\u036F]*?)[\u0302\u0303]/gu;
export const normGreekMarks = (str) => String(str).replace(GREEK_WRONG_CIRC_RE, "$1\u0342").normalize("NFC");

export const wrapGreekHtml = (html) => normGreekMarks(html).replace(
  GREEK_RUN_RE,
  '<span class="greek-run" lang="grc">$1</span>',
);

// Línea que rotula una edición dentro de un texto con varias: “[ed. I.Dodone DVC]”,
// “[Méndez Dosuna 2016: 137]”. Empieza por letra latina y no lleva griego, para no
// confundirla con lagunas o restituciones del propio texto (“[- - -]”, “[γυ]ναικί”).
const EDITION_LABEL_RE = /^\[([A-Za-zÀ-ÿ][^\]Ͱ-Ͽἀ-῿]*)\]$/;

const renderEditionLabel = (label, key) => (
  <span className="ed-label" key={key}>
    {T(label).split(new RegExp(`(I\\.Dodone (?:DVC|Lhôte)|${SIGLAS})`)).map((s, i) => (i % 2 ? <i key={i}>{s}</i> : s))}
  </span>
);

export const renderGreekText = (text) => {
  if (text == null) return null;
  if (typeof text !== "string") return text;
  text = T(text);
  const lines = text.split("\n");
  if (lines.some((l) => EDITION_LABEL_RE.test(l.trim()))) {
    // Texto con varias ediciones: cada rótulo en su propia línea, seguido de su texto.
    const parts = [];
    lines.forEach((line, i) => {
      const m = line.trim().match(EDITION_LABEL_RE);
      if (m) { parts.push(renderEditionLabel(m[1], `ed-${i}`)); return; }
      parts.push(<span key={`ln-${i}`}>{renderGreekRuns(line)}{i < lines.length - 1 && "\n"}</span>);
    });
    return parts;
  }
  return renderGreekRuns(text);
};

const renderGreekRuns = (text) => {
  text = normGreekMarks(text);
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(GREEK_RUN_RE)) {
    const [chunk] = match;
    const index = match.index ?? 0;
    if (index > last) parts.push(...conCursivas(text.slice(last, index), `lat-${last}`));
    parts.push(<span className="greek-run" lang="grc" key={`grc-${index}-${chunk}`}>{chunk}</span>);
    last = index + chunk.length;
  }
  if (last < text.length) parts.push(...conCursivas(text.slice(last), `lat-${last}`));
  return parts;
};

// "123A" → "I.Dodone DVC 123A"; "LOD 8B" → "I.Dodone Lhôte 8B"; las publicadas aparte ("Skalisti 2021 (AMI 16428)") llevan ya su cita.
export const fmtDvc = (dvc) => dvc.startsWith("LOD") ? `I.Dodone Lhôte ${dvc.replace("LOD ", "")}` : /^\d/.test(dvc) ? `I.Dodone DVC ${dvc}` : T(dvc);
// "LOD 8B" → { src: "Lhôte", id: "8B" }; "123A" → { src: "DVC", id: "123A" }.
export const asRef = (dvc) => dvc.startsWith("LOD") ? { src: "Lhôte", id: dvc.replace("LOD ", "") } : { src: "DVC", id: dvc };

// ── Índice de inscripciones citadas ─────────────────────────────
// Clave “DVC 123A” / “Lhôte 8B” → [datación, texto, dialecto, equivalencia DVC].
// Para las inscripciones con lectura propia en los capítulos (lecturas.js)
// se muestra esa lectura.
export const hasInscription = (key) => Boolean(INSCRIPTION_CORPUS[key]);

export const getInscription = (key) => {
  const rec = INSCRIPTION_CORPUS[key];
  if (!rec) return null;
  // Las publicadas aparte no tienen corpus: su clave es la cita completa.
  const [, src, id] = key.match(/^(DVC|Lhôte) (.+)$/) ?? [key, "", T(key)];
  const legacy = src === "Lhôte" ? `LOD ${id}` : id;
  const override = RASGO_TEXTS_TES[legacy] || RASGO_TEXTS_BEOC[legacy];
  return { src, id, date: T(rec[0]), text: override || rec[1], dialect: T(rec[2]?.replace("NO JON-ÁT", "No jónico-ático")), eq: rec[3] && rec[3] !== key ? rec[3] : null };
};

const INSC_ID = "\\d+[A-Za-z]{0,2}";
const INSC_REF_RE = new RegExp(`I\\.Dodone (DVC|Lhôte) (${INSC_ID})(?![A-Za-z0-9])((?:(?:,\\s*|\\s+[ye]\\s+)${INSC_ID}(?![A-Za-z0-9]))*)`, "g");
const inscSpan = (key, inner) =>
  `<span class="insc-ref" data-insc="${key}" tabindex="0" role="button" aria-label="${tr("Ver el texto de la inscripción", "Show the text of inscription")} ${key}">${inner}</span>`;

// Inscripciones publicadas aparte: “Skalisti 2021 (AMI 16428)” se enlaza por el número de inventario.
const APARTE = Object.keys(INSCRIPTION_CORPUS).filter((k) => !/^(DVC|Lhôte) /.test(k));
const INVENTARIO_RE = /\((AMI \d+|Misc\. \d+,\d+)/g;

// Convierte cada cita “I.Dodone DVC 123A” (y las listas “123A, 124B y 125”) en un
// enlace que muestra el texto al pasar el cursor y lo fija al pulsar.
export const linkInscriptionRefs = (html) => html
  .replace(INVENTARIO_RE, (m, n) => { const key = APARTE.find((k) => k.endsWith(`(${n})`)); return key ? `(${inscSpan(key, n)}` : m; })
  .replace(INSC_REF_RE, (m, src, first, rest) => {
    const key = `${src} ${first}`;
    const head = `<em>I.Dodone ${src}</em> ${first}`;
    const tail = rest.replace(new RegExp(INSC_ID + "(?![A-Za-z0-9])", "g"),
      (x) => (INSCRIPTION_CORPUS[`${src} ${x}`] ? inscSpan(`${src} ${x}`, x) : x));
    return (INSCRIPTION_CORPUS[key] ? inscSpan(key, head) : head) + tail;
  })
  .replace(/I\.Dodone (DVC|Lhôte)(?!<\/em>)/g, "<em>I.Dodone $1</em>");

// Texto con citas enlazadas y griego en Cardo. Admite HTML sencillo (<i>, <b>).
export const renderDesc = (text) => {
  const html = cursivaTerminos(linkInscriptionRefs(String(T(text) ?? "")));
  return <span dangerouslySetInnerHTML={{ __html: wrapGreekHtml(html) }} />;
};
