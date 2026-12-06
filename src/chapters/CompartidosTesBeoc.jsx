// Pestaña común a los capítulos tesalio y beocio: el contenido es el mismo y
// cambia la perspectiva (título, color de acento y orden de las series).
import { C, CATS, DIALECT_COLORS, PROSE } from "../theme.js";
import { T, tr } from "../i18n/index.js";
import { TOTAL_BEOC, TOTAL_TES } from "../data/corpus.js";
import { RASGOS_TES, RASGO_TEXTS_TES } from "../data/tesalio.js";
import { CHRONO_COMPARE_TES_BEOC, RASGOS_BEOC, RASGO_TEXTS_BEOC } from "../data/beocio.js";
import { asRef, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, ChartTip } from "../components/charts.jsx";
import { Ref, RefList } from "../components/Inscriptions.jsx";
import { Card, Sec } from "../components/ui.jsx";

// Inscripciones con doble clasificación (γίνυμαι y, en 3114B, γενειθεῖ): adscripción principal.
const AMBIGUAS = [
  { dvc: "38A", macro: "Tesalio" }, { dvc: "162B", macro: "Tesalio" }, { dvc: "1060A", macro: "Beocio" },
  { dvc: "1649A", macro: "Beocio" }, { dvc: "1676A", macro: "Beocio" }, { dvc: "3673B", macro: "Beocio" },
  { dvc: "3114B", macro: "Tesalio" },
];
const pctES = (v) => tr(`${String(v).replace(".", ",")} %`, `${v}%`);
const NOMBRE = { tesalio: tr("tesalio", "Thessalian"), beocio: tr("beocio", "Boeotian") };

export default function CompartidosTesBeoc({ desde = "beocio" }) {
  const esBeoc = desde === "beocio";
  const otro = esBeoc ? "tesalio" : "beocio";
  const acento = esBeoc ? C.beocio : C.tesalio;
  const series = esBeoc
    ? [{ key: "beoc", name: tr("Beocio", "Boeotian"), color: DIALECT_COLORS.beocio }, { key: "tes", name: tr("Tesalio", "Thessalian"), color: DIALECT_COLORS.tesalio }]
    : [{ key: "tes", name: tr("Tesalio", "Thessalian"), color: DIALECT_COLORS.tesalio }, { key: "beoc", name: tr("Beocio", "Boeotian"), color: DIALECT_COLORS.beocio }];
  const colors = Object.fromEntries(series.flatMap((s) => [[s.key, s.color], [`${s.key}Pct`, s.color]]));
  const inventario = CATS.map((cat) => ({
    name: cat,
    tes: RASGOS_TES.filter((r) => r.cat === cat).length,
    beoc: RASGOS_BEOC.filter((r) => r.cat === cat).length,
  }));

  return (<>
    <Sec title={tr(`Rasgos compartidos con el ${otro}`, `Features shared with ${NOMBRE[otro]}`)} sub={tr("Tesalio y beocio son los dos dialectos eólicos continentales", "Thessalian and Boeotian are the two mainland Aeolic dialects")}>
      <Card style={{ marginBottom: 16 }}>
        <p style={{ ...PROSE, fontSize: 13, color: C.text }}>
          {tr(<>Tesalio y beocio, como dialectos eólicos, comparten un número considerable de rasgos (Buck 1955: §§201-210), de modo
          que algunas inscripciones podrían clasificarse como tesalias o como beocias. En el corpus los rasgos eólicos comunes
          son la flexión atemática de γίνυμαι y la desinencia -νθι de 3ª pl. (ἔνθι), a los que se suman la partícula κα,
          compartida solo con la Histiótide tesalia (frente a κε en Pelasgiótide y Tesaliótide), y la apócope preposicional, solo
          en parte: ambos dialectos coinciden en κάτ y πότ, pero el tesalio extiende la apócope a περί, ἀπό, ἐπί y ὑπό,
          mientras que el beocio solo la conoce en las tres últimas y ante oclusiva labial.</>, <>Thessalian and Boeotian, as Aeolic dialects, share a considerable number of features (Buck 1955: §§201-210), so that
          some inscriptions could be classified as either Thessalian or Boeotian. In the corpus the common Aeolic features are the
          athematic inflection of γίνυμαι and the 3rd pl. ending -νθι (ἔνθι), to which are added the particle κα, shared only with
          Thessalian Histiaeotis (as against κε in Pelasgiotis and Thessaliotis), and prepositional apocope, only in part: both
          dialects agree in κάτ and πότ, but Thessalian extends apocope to περί, ἀπό, ἐπί and ὑπό, whereas Boeotian has it only in
          the last three and before a labial stop.</>)}
        </p>
      </Card>
      {RASGOS_BEOC.filter((r) => [9, 10, 11, 12].includes(r.id)).map((r) => (
        <Card key={r.id} accent={acento} style={{ marginBottom: 12 }}>
          <div style={{ fontFamily: "var(--fh)", fontSize: 15, fontWeight: 700, color: acento, marginBottom: 4 }}>
            {esBeoc ? `${r.id}. ` : ""}{renderGreekText(r.name)}
          </div>
          <div style={{ fontSize: 10.5, color: C.muted, textTransform: "uppercase", letterSpacing: 1.4, marginBottom: 8 }}>{T(r.cat)}</div>
          <p style={{ ...PROSE, color: C.text, marginBottom: 8 }}>{renderDesc(r.desc)}</p>
          <div style={{ fontSize: 11, color: C.muted }}>{tr("Testimonios:", "Evidence:")} <RefList dvcs={r.dvcs.map(asRef)} /></div>
        </Card>
      ))}
    </Sec>

    <Sec title={tr("Inventarios de rasgos comparados", "Feature inventories compared")} sub={tr("Número de rasgos identificados en el corpus por categoría lingüística", "Number of features identified in the corpus by linguistic category")}
      note={tr(`El desequilibrio entre ambos inventarios (${RASGOS_TES.length} rasgos tesalios frente a ${RASGOS_BEOC.length} beocios) refleja la diferencia de tamaño de los dos corpus (${TOTAL_TES} frente a ${TOTAL_BEOC} inscripciones) y la aportación desigual al conocimiento de cada dialecto: el material tesalio documenta léxico dialectal (τᾶμον, λιμήν, λειτορεῖον, τυχαῖος), mientras que la aportación beocia es, en palabras de Méndez Dosuna (2018a: 288), “relatively modest”: no aporta rasgos que no fueran ya conocidos por la epigrafía y la literatura.`, `The imbalance between the two inventories (${RASGOS_TES.length} Thessalian features as against ${RASGOS_BEOC.length} Boeotian ones) reflects the difference in size of the two corpora (${TOTAL_TES} as against ${TOTAL_BEOC} inscriptions) and their unequal contribution to our knowledge of each dialect: the Thessalian material attests dialect vocabulary (τᾶμον, λιμήν, λειτορεῖον, τυχαῖος), whereas the Boeotian contribution is, in the words of Méndez Dosuna (2018a: 288), “relatively modest”: it adds no features that were not already known from epigraphy and literature.`)}>
      <Bars data={inventario} keys={series.map((s) => s.key)} grouped colors={colors} height={280} unit={tr("rasgos", "features")}
        labels={Object.fromEntries(series.map((s) => [s.key, s.name]))} />
    </Sec>

    <Sec title={tr(`Cronología comparada: ${desde} frente a ${otro}`, `Chronology compared: ${NOMBRE[desde]} and ${NOMBRE[otro]}`)}
      sub={tr(`Porcentaje del corpus de cada dialecto por periodo (tesalio n = ${TOTAL_TES}, beocio n = ${TOTAL_BEOC}); las cifras absolutas aparecen al pasar el cursor`, `Percentage of each dialect's corpus by period (Thessalian n = ${TOTAL_TES}, Boeotian n = ${TOTAL_BEOC}); the absolute figures appear on hovering`)}
      note={tr("El material beocio se concentra en el s. V a.C. (9 de 16 inscripciones), en consonancia con la pérdida de intensidad de los vínculos entre el <i>koinon</i> beocio y el santuario a partir del s. IV (Méndez Dosuna 2018a: 288 señala que los beocios parecen dejar de consultar el oráculo a principios del s. IV), mientras que el tesalio alcanza su máximo entre finales del s. V y la primera mitad del s. IV a.C.", "The Boeotian material is concentrated in the 5th c. BC (9 of 16 inscriptions), in keeping with the weakening of the links between the Boeotian <i>koinon</i> and the sanctuary from the 4th c. onwards (Méndez Dosuna 2018a: 288 notes that the Boeotians seem to stop consulting the oracle at the beginning of the 4th c.), whereas Thessalian reaches its peak between the late 5th and the first half of the 4th c. BC.")}>
      <Bars data={CHRONO_COMPARE_TES_BEOC} indexBy="period" keys={series.map((s) => `${s.key}Pct`)} grouped colors={colors}
        labels={Object.fromEntries(series.map((s) => [`${s.key}Pct`, s.name]))} height={340} rotate={-35}
        format={(v) => pctES(Math.round(v))}
        tooltip={(bar) => {
          const s = series.find((x) => `${x.key}Pct` === bar.id);
          return <ChartTip label={`${s.name} · ${bar.indexValue}`} value={pctES(bar.value)} color={s.color}
            unit={tr(`${bar.data[s.key]} inscripciones`, `${bar.data[s.key]} inscriptions`)} />;
        }} />
    </Sec>

    <Sec title={tr("Inscripciones tesalio/beocio ambiguas", "Ambiguous Thessalian/Boeotian inscriptions")}
      sub={tr("Siete inscripciones admiten tanto la adscripción tesalia como la beocia: seis por formas del paradigma de γίνυμαι y 3114B por el subjuntivo γενειθεῖ, con ΕΙ por η y por ηι; 293B, 328 y 1509B se cuentan solo como tesalias", "Seven inscriptions admit both a Thessalian and a Boeotian adscription: six because of forms of the paradigm of γίνυμαι and 3114B because of the subjunctive γενειθεῖ, with ΕΙ for η and for ηι; 293B, 328 and 1509B are counted only as Thessalian")}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 12 }}>
        {AMBIGUAS.map((ins) => {
          const col = ins.macro === "Tesalio" ? DIALECT_COLORS.tesalio : DIALECT_COLORS.beocio;
          return (
            <Card key={ins.dvc} accent={col}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, gap: 8 }}>
                <span style={{ fontFamily: "var(--fh)", fontSize: 13.5, fontWeight: 600, color: C.heading }}><Ref src="DVC" id={ins.dvc} /></span>
                <span style={{ fontSize: 9.5, letterSpacing: 1.2, textTransform: "uppercase", color: col, fontWeight: 600 }}>
                  {tr("Clasificación principal:", "Main classification:")} {ins.macro === "Tesalio" ? tr("Tesalio", "Thessalian") : tr("Beocio", "Boeotian")}</span>
              </div>
              <pre lang="grc" className="greek-inscription" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: C.text, whiteSpace: "pre-wrap" }}>
                {renderGreekText(RASGO_TEXTS_BEOC[ins.dvc] || RASGO_TEXTS_TES[ins.dvc] || tr("(texto no disponible)", "(text not available)"))}
              </pre>
            </Card>
          );
        })}
      </div>
    </Sec>
  </>);
}
