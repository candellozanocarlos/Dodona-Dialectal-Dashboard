// Parte de conclusiones (caps. 8-10), todavía sin crear: guarda los bloques que le corresponden. No está en chapters.js, de modo
// que no se ve ni entra en la compilación; al crear la parte, hay que envolverlos en ChapterLayout y registrarla allí.
import { C, DIALECT_COLORS, DIALECT_INK, PROSE } from "../theme.js";
import { MACROGRUPOS, miles } from "../data/corpus.js";
import { CORPUS_INT } from "../data/introduccion.js";
import { tr } from "../i18n/index.js";
import { Card, Sec } from "../components/ui.jsx";

const TEXTO = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.65, textAlign: "left" };
const CLAS = CORPUS_INT[0].con;
const nDialecto = (s) => MACROGRUPOS.filter((m) => s.includes(m.name)).reduce((a, m) => a + m.value, 0);
const DEMOSTRADO = nDialecto(["Dórico general", "Dórico noroccidental", "Doris severior"]);

// Lo que el estudio permite medir: cifra, rótulo, texto, color y parte del atlas.
const MEDIDA = tr([
  [miles(CLAS), "inscripciones con una adscripción dialectal", `La primera clasificación completa del corpus con criterios explícitos. Hasta ahora, el análisis más amplio era el de las 167 laminillas de Lhôte (2006).`, C.terra, null],
  [String(DEMOSTRADO), "consultas dóricas demostradas", "Entre 347 y 512 si se suman las probables. El dórico predomina, pero en la mayoría de los textos no puede demostrarse.", DIALECT_COLORS.dorico, "dorico"],
  [String(nDialecto(["No jónico-ático (sin precisar)"])), "solo permiten excluir el jónico-ático", "Son más de la mitad de las clasificadas. El grupo separa lo que un texto demuestra de lo que solo hace probable.", DIALECT_INK.noJonAt, "minoritarios"],
  [String(nDialecto(["Mezcla dialectal"])), "mezclas dialectales", "Consultas con rasgos que no pueden convivir en un único dialecto, ordenadas según el elemento que se aparta del dialecto del texto.", DIALECT_INK.mezcla, "mezcla"],
], [
  [miles(CLAS), "inscriptions with a dialectal ascription", `The first complete classification of the corpus with explicit criteria. Until now, the broadest analysis was that of Lhôte's 167 lamellae (2006).`, C.terra, null],
  [String(DEMOSTRADO), "proven Doric inquiries", "Between 347 and 512 if the probable ones are added. Doric predominates, but in most of the texts it cannot be proved.", DIALECT_COLORS.dorico, "dorico"],
  [String(nDialecto(["No jónico-ático (sin precisar)"])), "only allow Attic-Ionic to be ruled out", "They are more than half of those classified. The group separates what a text proves from what it merely makes probable.", DIALECT_INK.noJonAt, "minoritarios"],
  [String(nDialecto(["Mezcla dialectal"])), "dialectal mixtures", "Inquiries with features that cannot coexist in a single dialect, arranged by the element that departs from the dialect of the text.", DIALECT_INK.mezcla, "mezcla"],
]);
const Medida = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(195px, 100%), 1fr))", gap: 12 }}>
    {MEDIDA.map(([n, t, d, col, hash]) => (
      <Card key={t} style={{ borderTop: `4px solid ${col}`, borderRadius: "0 0 10px 10px", display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: "var(--fh)", fontSize: 34, fontWeight: 700, color: col, lineHeight: 1.1 }}>{n}</div>
        <div style={{ fontFamily: "var(--fh)", fontSize: 14, fontWeight: 700, color: C.heading, lineHeight: 1.3, margin: "2px 0 6px" }}>{t}</div>
        <p style={{ ...TEXTO, flex: 1 }}>{d}</p>
        {hash && <a href={`#${hash}`} style={{ color: C.blue, fontSize: 13, marginTop: 8 }}>{tr("Ver su parte del atlas", "Go to its part of the atlas")}</a>}
      </Card>
    ))}
  </div>
);

export default function Conclusiones() {
  return (
    <Sec title={tr("Lo que el estudio permite medir", "What the study makes it possible to measure")} sub={tr("Cuatro cifras del corpus clasificado", "Four figures from the classified corpus")}>
      <Medida />
    </Sec>
  );
}
