// Dórico noroccidental (cap. 5, DORICO_NO_1_Redaccion_v48): contexto (§1-§2), mapa y comunidades (§2), perfil
// dialectal (§3-§7) y escritura (§2-§4). Datos en data/doricoNO.js (generado desde el Excel y la v41).
import { useState } from "react";
import { EN, T, tr } from "../i18n/index.js";
import { ALFABETO_COLORS, C, DIALECT_COLORS, DIALECT_INK, ORO, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, TOTAL_DOR_NO, miles, pct } from "../data/corpus.js";
import {
  ALF_NO, CERTEZA_NO, CHRONO_DETAIL_NO, CONCLUSION_NO, CONTRACCION_NO, DIAG_COLS_NO, DIAGNOSTICO_NO, ESCRITURA_NO,
  INTRO_FON_NO, INTRO_MORF_NO, RASGOS_NO, RASGO_TEXTS_NO, TABLA_RASGOS_NO, THEMES_NO, TOPONYMS_NO, TOPONYM_BARS_NO,
  TOPONYM_MENTIONS_NO,
} from "../data/doricoNO.js";
import { fmtDvc, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, DonutLegend, Temas } from "../components/charts.jsx";
import DoricMap from "../components/maps/DoricMap.jsx";
import { NO_LAND_PATH } from "../components/maps/coastlines.js";
import { Card, ChapterLayout, RasgoExplorer, Sec, Stat, Stats, SubNav, Table, TablaRasgos } from "../components/ui.jsx";
import { Anexo } from "../components/Anexo.jsx";
import { ANEXOS } from "../data/anexos/index.js";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { ADSCRIPCION_NO } from "../data/adscripcion.js";

const NO = DIALECT_COLORS.doricoNO;
const INK = DIALECT_INK.doricoNO;
const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y comunidades", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Δ" },
  { id: "writing", l: "Escritura y contracción", i: "Ε" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and communities", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Δ" },
  { id: "writing", l: "Writing and contraction", i: "Ε" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);

const Btn = ({ active, onClick, children }) => (
  <button onClick={onClick} aria-pressed={active} style={{
    background: active ? fade(NO, 0.14) : "transparent", border: `1px solid ${active ? fade(NO, 0.35) : C.border}`,
    borderRadius: 7, padding: "5px 12px", color: active ? INK : C.muted, fontSize: 12, fontWeight: active ? 600 : 400 }}>
    {children}
  </button>
);
// Los hijos se unen en una sola cadena para que renderDesc admita {"<i>…</i>"} dentro del texto; en la versión
// inglesa se muestra la cadena `en`, si la hay.
const P = ({ children, en, style = {} }) => <p style={{ ...PROSE, ...style }}>{renderDesc(EN && en != null ? en : [].concat(children).join(""))}</p>;
const Grid = ({ children, min = 260 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 12 }}>{children}</div>
);
const CardT = ({ title, accent = INK, children }) => (
  <Card accent={accent}>
    <div style={{ fontFamily: "var(--fh)", fontWeight: 700, color: accent, marginBottom: 4 }}>{title}</div>
    {children}
  </Card>
);

// Mapa: ventana del Noroeste (costa generada con scripts/coastline.py, 19,0-23,5 E y 38,0-41,0 N).
const VISTA_NO = { lon0: 19.0, lon1: 23.5, lat0: 38.0, lat1: 41.0 };
const MARES_NO = [{ t: tr("Mar Jónico", "Ionian Sea"), lon: 19.55, lat: 38.55 }, { t: tr("Golfo de Corinto", "Gulf of Corinth"), lon: 22.25, lat: 38.22 }];
const REGIONES_NO = [
  { t: tr("EPIRO", "EPIRUS"), lon: 21.0, lat: 40.2 }, { t: tr("ILIRIA", "ILLYRIA"), lon: 19.95, lat: 40.85 },
  { t: tr("ETOLIA", "AETOLIA"), lon: 21.75, lat: 38.72 }, { t: tr("TESALIA", "THESSALY"), lon: 22.15, lat: 39.75 },
];
const NOTAS_NO = tr(["El tamaño del símbolo es proporcional al número de menciones.",
  "No se sitúan los arctanes (I.Dodone Lhôte 167B) ni Padea (I.Dodone DVC 3032), de ubicación desconocida."],
["The size of the symbol is proportional to the number of mentions.",
  "The Arctanes (I.Dodone Lhôte 167B) and Padea (I.Dodone DVC 3032), whose location is unknown, are not shown."]);

// Cifras derivadas (§3).
const nSeguras = CERTEZA_NO.Seguro || 0;
const nDudosas = CERTEZA_NO.Dudoso || 0;
const nNombre = CERTEZA_NO["Solo nombre o alfabeto"] || 0;
const nSigloIV = CHRONO_DETAIL_NO.filter((d) => /s\. IV/.test(d.period) && !/–/.test(d.period)).reduce((a, d) => a + d.n, 0);
const nSigloV = CHRONO_DETAIL_NO.filter((d) => /s\. V\b/.test(d.period) && !/–/.test(d.period)).reduce((a, d) => a + d.n, 0);
const totalMenciones = TOPONYM_MENTIONS_NO.length;
const segMenciones = TOPONYM_MENTIONS_NO.filter((m) => m.certain).length;
const nEtnonimos = TOPONYM_MENTIONS_NO.filter((m) => m.type === "etnónimo").length;
const nContraccion = CONTRACCION_NO.reduce((a, c) => a + c.seguras + c.dudosas, 0);
const ALF_PIE = [
  { id: "reformado", label: tr("Reformado o no identificado", "Reformed or unidentified"), value: (ALF_NO["Reformado / Desconocido"] || []).length, color: C.milesio },
  { id: "corintio", label: tr("Corintio (cf. la pestaña “Escritura y contracción”)", "Corinthian (see the “Writing and contraction” tab)"), value: (ALF_NO.Corintio || []).length, color: ALFABETO_COLORS.corintio },
  { id: "dodona", label: tr("Local de Dodona (I.Dodone Lhôte)", "Local alphabet of Dodona (I.Dodone Lhôte)"), value: (ALF_NO.Dodona || []).length, color: ALFABETO_COLORS.dodona },
];
const ESTADO = {
  2: { g: "●", bg: NO, fg: "#fff", l: tr("Lo excluye", "Rules it out") }, 1: { g: "◐", bg: "#f2b8a6", fg: C.heading, l: tr("Lo excluye en parte", "Rules it out in part") },
  0: { g: "○", bg: "#d9ccad", fg: C.heading, l: tr("Rasgo compartido", "Shared feature") }, [-1]: { g: "–", bg: "#efe7d2", fg: C.dim, l: tr("No se trata", "Not discussed") },
};
const certChip = (cert) => {
  const seg = cert === "Seguro";
  return <span style={{ padding: "1px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: seg ? NO : "transparent",
    color: seg ? "#fff" : C.muted, border: `1px ${seg ? "solid" : "dashed"} ${seg ? NO : C.dim}` }}>{seg ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>;
};

export default function DoricoNO({ switcher, subnav }) {
  const [tab, setTab] = useState("context");
  const [sub, setSub] = useState("cifras");   // subpestaña de Perfil dialectal
  const [selPlace, setSelPlace] = useState(null);
  const [anillo, setAnillo] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("todas");
  const place = TOPONYMS_NO.find((t) => t.id === selPlace);
  const filtered = TOPONYM_MENTIONS_NO.filter((m) =>
    mentionFilter === "todas" ? true : mentionFilter === "dudosas" ? !m.certain : m.type === mentionFilter);

  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={INK} accent={[C.terra, NO, C.gold, C.blue]}
      title={tr(<>El <span style={{ fontWeight: 700, color: INK }}>dórico noroccidental</span> en las laminillas oraculares de Dodona</>, <><span style={{ fontWeight: 700, color: INK }}>Northwest Doric</span> in the oracular lamellae of Dodona</>)}
      subtitle={tr("Epiro, Acarnania y la Grecia central · El dialecto del santuario, conservador y difícil de aislar", "Epirus, Acarnania and central Greece · The dialect of the sanctuary, conservative and hard to isolate")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_DOR_NO)} sub={tr(`${nSeguras} seguras · ${nDudosas} dudosas · ${nNombre} solo por el nombre`, `${nSeguras} secure · ${nDudosas} uncertain · ${nNombre} on the name alone`)} accent={INK} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_DOR_NO)} %`, `${pct(TOTAL_DOR_NO)}%`)} sub={tr(`${TOTAL_DOR_NO} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_DOR_NO} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Rasgos propios", "Distinctive features")} value={String(TABLA_RASGOS_NO.length)} sub={tr("frente al resto del dórico", "as against the rest of Doric")} accent={C.green} />
        <Stat label={tr("Cronología", "Chronology")} value={tr("ss. VI–II a.C.", "6th–2nd c. BC")} sub={tr(`el ${pct(nSigloIV, TOTAL_DOR_NO)} % del s. IV a.C.`, `${pct(nSigloIV, TOTAL_DOR_NO)}% from the 4th c. BC`)} accent={C.blue} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("El griego noroccidental y Dodona", "Northwest Greek and Dodona")} sub={tr("El dialecto del santuario y, con toda probabilidad, el de la mayoría de sus visitantes (§1)", "The dialect of the sanctuary and, in all likelihood, that of most of its visitors (§1)")}>
          <Grid>
            <CardT title={tr("El griego noroccidental", "Northwest Greek")}>
              <P en={`It is the Doric variety spoken from the Ionian coast, in Epirus and Acarnania, along the northern shore of the Gulf of Corinth, in Aetolia, Western Locris and Phocis, as far as Eastern Locris, as well as in Doris; the founders of Epizephyrian Locri also came from this area (Méndez Dosuna 2014: 518). Conservative, it shares virtually all its features with the rest of Doric and is more an area of convergence than an original dialectal group (Méndez Dosuna 1985: 508-510).`}>Es la variedad dórica hablada desde la costa del mar Jónico, en el Epiro y Acarnania, por la orilla norte del golfo de Corinto, en Etolia, la Lócride occidental y la Fócide, hasta la Lócride oriental, además de la Dóride; de ella procedían también los fundadores de Locros Epicefirios (Méndez Dosuna 2014: 518). Conservadora, comparte con el resto del dórico la práctica totalidad de sus rasgos y es más un área de convergencia que un grupo dialectal originario (Méndez Dosuna 1985: 508-510).</P>
            </CardT>
            <CardT title={tr("Un dialecto difícil de aislar", "A dialect hard to isolate")} accent={C.blue}>
              <P en={`Lhôte (2006: 365) does not find a single feature exclusive to the Epirotes, and Tselikas (2018: 258) observes that most of the Doric inquiries, which he ascribes to Epirotes, show only features common to all Doric. Filos (2018a: 228-229) singles out the features that distinguish Northwest Greek from Doric proper, but none of them occurs equally in all the regions: in Epirus only the dative in -οι and, very sparsely, the dative plural in -οις.`}>Lhôte (2006: 365) no encuentra un solo rasgo exclusivo de los epirotas, y Tselikas (2018: 258) observa que la mayoría de las consultas dóricas, que atribuye a epirotas, solo presentan rasgos comunes a todo el dórico. Filos (2018a: 228-229) separa los rasgos que distinguen el noroccidental del dórico propio, pero ninguno aparece por igual en todas las regiones: en el Epiro solo el dativo en -οι y, de forma muy escasa, el dativo plural en -οις.</P>
            </CardT>
            <CardT title={tr(<>La <i>koiná</i> noroccidental</>, <>The Northwest Doric <i>koiná</i></>)} accent={C.terra}>
              <P en={`During the 3rd c. BC the Aetolian League favoured a Doric-based <i>koiná</i> with borrowings from the Attic-Ionic Koine, which blurs local differences (Filos 2018a: 229-233). Epirotes and Acarnanians nevertheless avoided two of its most characteristic features, the dative plural in -οις and ἐν with the accusative, perhaps to distance themselves from the Aetolians (Méndez Dosuna 2014: 523).`}>A lo largo del s. III a.C., la liga etolia favoreció una {"<i>koiná</i>"} de base dórica con préstamos de la koiné jónico-ática, que difumina las diferencias locales (Filos 2018a: 229-233). Epirotas y acarnanios evitaron, sin embargo, dos de sus rasgos más característicos, el dativo plural en -οις y ἐν con acusativo, quizá para distanciarse de los etolios (Méndez Dosuna 2014: 523).</P>
            </CardT>
          </Grid>
        </Sec>

        <Sec title={tr("El Epiro y el Noroeste en las laminillas", "Epirus and the North-West in the lamellae")} sub={tr("Las comunidades del Noroeste que consultan el oráculo o aparecen en las consultas (§2)", "The communities of the North-West that consult the oracle or appear in the inquiries (§2)")}>
          <Grid min={300}>
            <CardT title={tr("El Epiro", "Epirus")}>
              <P en={`A mountainous territory organized in <i>ethne</i>, among which the Thesprotians, Chaonians and Molossians were dominant, and not in <i>poleis</i> until the Hellenistic period. The sanctuary, originally Thesprotian, passed to the Molossians at the end of the 5th or the beginning of the 4th c. BC; the Aetolian sack of 219 BC (Plb. 4.67.3) and the destruction of Epirus by Aemilius Paullus in 167 BC (Plb. 30.15) frame the end of the series.`}>Territorio montañoso organizado en {"<i>ethne</i>"}, entre los que dominaban tesprotos, caones y molosos, y no en {"<i>poleis</i>"} hasta la época helenística. El santuario, tesproto en origen, pasó a los molosos a finales del s. V o comienzos del s. IV a.C.; el saqueo de los etolios en el 219 a.C. (Plb. 4.67.3) y la destrucción del Epiro por Emilio Paulo en el 167 a.C. (Plb. 30.15) enmarcan el final de la serie.</P>
            </CardT>
            <CardT title={tr("Las consultas públicas", "Public inquiries")} accent={C.blue}>
              <P en={`The Dodonaeans consult on six occasions, and so do the Chaonians, the Molossians, the Athamanians, the Phanoteans, Cassope, the Bylliones and Onchesmus, as well as a <i>koinon</i> that, on the eve of the Roman conquest, asks whether it should make common cause with the Molossians (I.Dodone Lhôte 9). The inquiry of the διαιτοί, I.Dodone DVC 1368A (5th–4th c. BC), is regarded as a canonical example of the Epirote dialect.`}>Los dodoneos consultan en seis ocasiones, y lo hacen también los caones, los molosos, los atamanes, los fanoteos, Casope, los bilíones y Onquesmo, además de un {"<i>koinon</i>"} que, en vísperas de la conquista romana, pregunta si le conviene hacer causa común con los molosos (I.Dodone Lhôte 9). La consulta de los διαιτοί, I.Dodone DVC 1368A (ss. V-IV a.C.), se tiene por ejemplo canónico del dialecto epirota.</P>
            </CardT>
            <CardT title={tr("Acarnania y la Grecia central", "Acarnania and central Greece")} accent={C.terra}>
              <P en={`Acarnania is well represented, with Thyrreion, Alyzia, Astacus and Actium. Aetolia hardly appears, because of the almost constant hostility between Aetolians and Epirotes, and the Locrides and Phocis, drawn to Delphi (Giannakis 2024a: 36 n. 2), leave only the mention of Opuntian Locris. Melitaea, which appears in I.Dodone DVC 2024A, belonged to Achaea Phthiotis, in Thessaly, and that inquiry is examined in ch. 7.2.1.`}>Acarnania está bien representada, con Tirreo, Alicia, Ástaco y Accio. Etolia apenas aparece, por la hostilidad casi permanente entre etolios y epirotas, y las Lócrides y la Fócide, atraídas por Delfos (Giannakis 2024a: 36 n. 2), solo dejan la mención de la Lócride opuntia. Melitea, que aparece en I.Dodone DVC 2024A, pertenecía a la Acaya Ftiótide, en Tesalia, y esa consulta se examina en el cap. 7.2.1.</P>
            </CardT>
            <CardT title={tr("Las colonias corintias", "The Corinthian colonies")} accent={ALFABETO_COLORS.corintio}>
              <P en={`Corinthian and Epirote belonged to the <i>Doris mitior</i>, and their texts can be distinguished only by the alphabet. Corcyra is not counted among the Northwest Doric dialects (Méndez Dosuna 1985: 378-379), so that its inquiries move to this chapter only if they show a feature peculiar to the north-west; the Corinthian alphabet points to Doric, but does not tell us whether it was used for writing in Epirus.`}>El corintio y el epirota pertenecían a la {"<i>Doris mitior</i>"}, y sus textos solo se distinguen por el alfabeto. Corcira no se cuenta entre los dialectos noroccidentales (Méndez Dosuna 1985: 378-379), de modo que sus consultas solo pasan a este capítulo si presentan un rasgo propio del noroeste; el alfabeto corintio apunta al dórico, pero no permite saber si en el Epiro se escribía en él.</P>
            </CardT>
          </Grid>
        </Sec>

        <Sec title={tr("Cómo se cuenta una consulta noroccidental", "How a Northwest Doric inquiry is counted")} sub={tr("El criterio del capítulo y su efecto en las cifras (§3)", "The criterion of the chapter and its effect on the figures (§3)")}>
          <Stats>
            <Stat label={tr("Dórico noroccidental", "Northwest Doric")} value={String(TOTAL_DOR_NO)} sub={tr("con un rasgo propio del noroeste", "with a feature peculiar to the north-west")} accent={INK} />
            <Stat label={tr("Seguras", "Secure")} value={String(nSeguras)} sub={tr(`de ${TOTAL_DOR_NO}`, `of ${TOTAL_DOR_NO}`)} accent={NO} />
            <Stat label={tr("Dudosas", "Uncertain")} value={String(nDudosas + nNombre)} sub={tr(`${nNombre} solo por el nombre`, `${nNombre} on the name alone`)} accent={ORO} />
            <Stat label={tr("Comunidades y lugares", "Communities and places")} value={String(TOPONYMS_NO.length)} sub={tr(`${totalMenciones} menciones, ${segMenciones} seguras`, `${totalMenciones} mentions, ${segMenciones} secure`)} accent={C.blue} />
          </Stats>
          <Card>
            <P en={`This chapter counts the inscriptions that show at least one of the features peculiar to Northwest Doric or ascribed to Epirus. Provenance is not enough: of the inquiries that mention communities and places of the North-West, only eight are counted in the chapter, because most attest only features common to all Doric, and for the same reason many inquiries by Epirotes appear under General Doric. The count is therefore a lower limit.`}>Se cuentan aquí las inscripciones que presentan al menos uno de los rasgos propios del noroccidental o atribuidos al Epiro. La procedencia no basta: de las consultas que mencionan comunidades y lugares del Noroeste solo ocho se cuentan en el capítulo, porque la mayoría solo documenta rasgos comunes a todo el dórico, y por la misma razón muchas consultas de epirotas figuran en el dórico general. El recuento es, por ello, un límite inferior.</P>
          </Card>
        </Sec>
      </>}

      {tab === "map" && <>
        <Sec title={tr("Comunidades y lugares del Noroeste en el corpus", "Communities and places of the North-West in the corpus")}
          sub={tr(`${TOPONYMS_NO.length} nombres en ${totalMenciones} menciones, ${segMenciones} de ellas seguras`, `${TOPONYMS_NO.length} names in ${totalMenciones} mentions, ${segMenciones} of them secure`)}
          note={tr("Ambracia, Anactorio, Apolonia y Epidamno, aunque se sitúan en la costa del Epiro, de Acarnania y de Iliria, son colonias corintias: se examinan con Corcira en el dórico general, y sus menciones no se cuentan aquí.", "Ambracia, Anactorium, Apollonia and Epidamnus, although located on the coast of Epirus, Acarnania and Illyria, are Corinthian colonies: they are examined with Corcyra under General Doric, and their mentions are not counted here.")}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 8 }}>
            <Btn active={!anillo} onClick={() => setAnillo(false)}>{tr("Total de menciones", "All mentions")}</Btn>
            <Btn active={anillo} onClick={() => setAnillo(true)}>{tr("Seguras frente a dudosas", "Secure versus uncertain")}</Btn>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <DoricMap selected={selPlace} onSelect={setSelPlace} anillo={anillo} places={TOPONYMS_NO} color={NO}
                view={VISTA_NO} land={NO_LAND_PATH} mares={MARES_NO} regiones={REGIONES_NO} notas={NOTAS_NO}
                label={tr("Mapa de las comunidades y los lugares del Noroeste mencionados en el corpus de Dodona", "Map of the communities and places of the North-West mentioned in the Dodona corpus")} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              {!place && (
                <Card>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <P en={`Most mentions correspond to Epirus, with fifteen names and twenty-three mentions, among which the six inquiries of the Dodonaeans stand out; Acarnania follows, with five names and twelve mentions, five of them of Actium. Of central Greece only Opuntian Locris appears.`}>La mayoría de las menciones corresponde al Epiro, con quince nombres y veintitrés menciones, entre las que destacan las seis consultas de los dodoneos; le sigue Acarnania, con cinco nombres y doce menciones, cinco de ellas de Accio. De la Grecia central solo aparece la Lócride opuntia.</P>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Seguras", "Secure")} value={String(segMenciones)} accent={NO} />
                    <Stat label={tr("Dudosas", "Uncertain")} value={String(totalMenciones - segMenciones)} accent={ORO} />
                  </Stats>
                </Card>
              )}
              {place && (
                <Card accent={place.seg ? NO : ORO}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                    <div>
                      <span style={{ fontFamily: "var(--fh)", fontSize: 19, fontWeight: 700, color: C.heading }}>{T(place.name)}</span>
                      <span style={{ fontStyle: "italic", color: C.muted, marginLeft: 8, fontSize: 14 }}>{renderGreekText(place.greek)}</span>
                    </div>
                    <button onClick={() => setSelPlace(null)} aria-label={tr("Cerrar", "Close")} style={{ color: C.dim, fontSize: 18 }}>×</button>
                  </div>
                  <div style={{ fontSize: 11, color: C.dim, margin: "2px 0 10px" }}>{T(place.ambito)}</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "10px 0" }}>
                    {place.mentions.map((m) => (
                      <div key={m.ref + m.form} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, padding: "7px 10px", borderRadius: 6,
                        background: m.certain ? fade(NO, 0.07) : "rgba(120,90,40,0.04)",
                        border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? fade(NO, 0.3) : C.border}` }}>
                        <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(m.ref))}</span>
                        <span style={{ fontSize: 9.5, color: m.certain ? INK : C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>
                          {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>
                        <span className="greek" style={{ fontSize: 14, color: C.heading }}>{renderGreekText(m.form)}</span>
                        <span style={{ fontSize: 10.5, color: C.muted, fontStyle: "italic" }}>{T(m.type)}</span>
                        <span style={{ fontSize: 10.5, color: C.dim, gridColumn: "1 / -1" }}>{T(m.date)}</span>
                      </div>
                    ))}
                  </div>
                  <P style={{ fontSize: 12 }}>{place.note}</P>
                </Card>
              )}
            </div>
          </div>
        </Sec>

        <Sec title={tr("Menciones por comunidad o lugar", "Mentions by community or place")} sub={tr(`Menciones seguras frente a restituidas o dudosas (n = ${totalMenciones})`, `Secure versus restored or uncertain mentions (n = ${totalMenciones})`)}>
          <Bars horizontal data={TOPONYM_BARS_NO} keys={["seguras", "dudosas"]} height={560} left={120} unit={tr("menciones", "mentions")}
            colors={{ seguras: NO, dudosas: ORO }} labels={tr({ seguras: "Mención segura", dudosas: "Mención restituida o dudosa" }, { seguras: "Secure mention", dudosas: "Restored or uncertain mention" })} />
          <Card style={{ marginTop: 8 }}>
            <P en={`The uncertain mentions depend on a restoration or a disputed identification, such as that of the Molossians in I.Dodone DVC 110A, that of Elea in I.Dodone Lhôte 113, which rests on the correction of Méndez Dosuna (2007e: 182-185), or those of Actium in I.Dodone DVC 3473A and 3607B. The διαιτοί, who are magistrates and not a community, are not counted, nor are the Actia of I.Dodone DVC 3220A, which names the festival and not the place.`}>Las menciones dudosas dependen de una restitución o de una identificación discutida, como la de los molosos en I.Dodone DVC 110A, la de Elea en I.Dodone Lhôte 113, que descansa en la corrección de Méndez Dosuna (2007e: 182-185), o las de Accio en I.Dodone DVC 3473A y 3607B. No se cuentan los διαιτοί, que son magistrados y no una comunidad, ni las Accias de I.Dodone DVC 3220A, que nombra la fiesta y no el lugar.</P>
          </Card>
        </Sec>

        <Sec title={tr("Las menciones, una a una", "The mentions one by one")}
          sub={tr(`${totalMenciones - nEtnonimos} topónimos y ${nEtnonimos} etnónimos; los etnónimos se concentran en las consultas públicas`, `${totalMenciones - nEtnonimos} toponyms and ${nEtnonimos} ethnics; the ethnics are concentrated in the public inquiries`)}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            {tr([["todas", "Todas"], ["topónimo", "Topónimos"], ["etnónimo", "Etnónimos"], ["dudosas", "Dudosas"]], [["todas", "All"], ["topónimo", "Toponyms"], ["etnónimo", "Ethnics"], ["dudosas", "Uncertain"]]).map(([k, l]) => (
              <Btn key={k} active={mentionFilter === k} onClick={() => setMentionFilter(k)}>{l}</Btn>
            ))}
          </div>
          <Table rowHeader={0} color={NO} head={tr(["Lugar", "Forma", "Inscripción", "Datación", "Tipo", "Certeza"], ["Place", "Form", "Inscription", "Date", "Type", "Certainty"])}
            rows={filtered.map((m) => [
              <span style={{ fontFamily: "var(--fh)", fontWeight: 600, color: C.heading }}>{T(m.place)}</span>,
              <span className="greek" style={{ fontSize: 14, color: C.heading }}>{renderGreekText(m.form)}</span>,
              <span style={{ whiteSpace: "nowrap" }}>{renderDesc(fmtDvc(m.ref))}</span>,
              <span style={{ color: C.dim, fontSize: 11.5 }}>{T(m.date)}</span>,
              <span style={{ color: C.muted, fontStyle: "italic" }}>{T(m.type)}</span>,
              <span style={{ padding: "1px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: m.certain ? NO : "transparent",
                color: m.certain ? "#fff" : C.muted, border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? NO : C.dim}` }}>
                {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>,
            ])} />
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={NO} value={sub} onChange={setSub} items={tr([
          ["cifras", "El dórico noroccidental en números", "inscripciones, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", `${RASGOS_NO.length} apartados del capítulo y su valor diagnóstico`],
        ], [
          ["cifras", "Northwest Doric in numbers", "inscriptions, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", `${RASGOS_NO.length} sections of the chapter and their diagnostic value`],
        ])} />
        {sub === "cifras" && <>
        <Sec title={tr("Las inscripciones del capítulo", "The inscriptions of the chapter")} sub={tr(`${TOTAL_DOR_NO} inscripciones, el ${pct(TOTAL_DOR_NO)} % del corpus dialectal`, `${TOTAL_DOR_NO} inscriptions, ${pct(TOTAL_DOR_NO)}% of the dialect corpus`)}>
          <Stats>
            <Stat label={tr("Seguras", "Secure")} value={String(nSeguras)} sub={tr(`de ${TOTAL_DOR_NO}`, `of ${TOTAL_DOR_NO}`)} accent={NO} />
            <Stat label={tr("Dudosas", "Uncertain")} value={String(nDudosas)} sub={nNombre ? tr(`y ${nNombre} solo por el nombre`, `and ${nNombre} on the name alone`) : ""} accent={ORO} />
            <Stat label={tr("Del s. IV a.C.", "From the 4th c. BC")} value={String(nSigloIV)} sub={tr(`${pct(nSigloIV, TOTAL_DOR_NO)} %`, `${pct(nSigloIV, TOTAL_DOR_NO)}%`)} accent={C.amber} />
            <Stat label={tr("Del s. V a.C.", "From the 5th c. BC")} value={String(nSigloV)} sub={tr(`${pct(nSigloV, TOTAL_DOR_NO)} %`, `${pct(nSigloV, TOTAL_DOR_NO)}%`)} accent={C.blue} />
          </Stats>
          <Card>
            <P en={`The contraction of εο into ου, in twenty inscriptions, and the spelling ἰς for εἰς, in sixteen, support most of the ascriptions; the other features appear in only a few inquiries. Several ascriptions rest on weak evidence and are counted as uncertain: a minor feature, such as παρά with the accusative of position, an uncertain or restored reading, or a clue that is not exclusive to Northwest Doric. Onomastics is the weakest of them: names in Θευ- and Κλευ- are not limited to Northwest Doric texts (Filos 2025: 266-270), and only I.Dodone DVC 1678B rests on a name.`}>La contracción de εο en ου, en veinte inscripciones, y la grafía ἰς por εἰς, en dieciséis, sostienen la mayor parte de las adscripciones; los demás rasgos solo aparecen en unas pocas consultas. Varias adscripciones descansan en indicios débiles y se cuentan como dudosas: un rasgo menor, como παρά con acusativo de situación, una lectura insegura o restituida, o un indicio que no es exclusivo del noroccidental. La onomástica es el más débil: los nombres en Θευ- y Κλευ- no se limitan a los textos noroccidentales (Filos 2025: 266-270), y solo I.Dodone DVC 1678B se apoya en un nombre.</P>
          </Card>
        </Sec>

        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
          <AdscripcionTable data={ADSCRIPCION_NO} color={NO} />
        </Sec>

        <Sec title={tr("Dórico noroccidental en contexto", "Northwest Doric in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Dórico noroccidental" height={300} left={200} />
        </Sec>

        <Sec title={tr("Distribución cronológica", "Chronological distribution")}
          sub={tr(`El s. IV a.C. reúne ${nSigloIV} inscripciones y el s. V a.C., ${nSigloV}; el material reciente es más abundante que en el dórico general`, `The 4th c. BC has ${nSigloIV} inscriptions and the 5th c. BC ${nSigloV}; late material is more abundant than in General Doric`)}>
          <Bars data={CHRONO_DETAIL_NO.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={300} rotate={-35} />
          <P en={`The only Archaic text is the commercial inquiry I.Dodone DVC 3 (late 6th c. BC), in the Corinthian alphabet. From the 3rd c. BC onwards are counted, among others, I.Dodone DVC 471A and 3220A, I.Dodone Lhôte 8Aa and 47 and the inquiry of the <i>koinon</i> in I.Dodone Lhôte 9, from the first half of the 2nd c. BC.`} style={{ fontSize: 11.5, marginTop: 4 }}>El único texto arcaico es la consulta comercial de I.Dodone DVC 3 (finales del s. VI a.C.), en alfabeto corintio. Del s. III a.C. en adelante se cuentan, entre otras, I.Dodone DVC 471A y 3220A, I.Dodone Lhôte 8Aa y 47 y la consulta del {"<i>koinon</i>"} de I.Dodone Lhôte 9, de la primera mitad del s. II a.C.</P>
        </Sec>

        <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr(`Temas de consulta (n = ${TOTAL_DOR_NO})`, `Subjects of inquiry (n = ${TOTAL_DOR_NO})`)}>
          <Temas data={THEMES_NO} color={NO} height={340} />
          <P en={`Travel or change of residence and religion stand out equally, with eleven inquiries each, followed by economic or property matters (10). The category “Other”, made up of political matters, reflects the weight of the public inquiries of communities of the North-West, to which its five inscriptions belong (I.Dodone DVC 1368A, 2364A and 2519B, and I.Dodone Lhôte 9 and 13).`} style={{ fontSize: 11.5, marginTop: 8 }}>Destacan, a la par, los viajes o cambios de residencia y la religión, con once consultas cada uno, seguidos de los asuntos económicos o patrimoniales (10). La categoría “Otros”, formada por asuntos políticos, refleja el peso de las consultas públicas de comunidades del Noroeste, a las que pertenecen sus cinco inscripciones (I.Dodone DVC 1368A, 2364A y 2519B, e I.Dodone Lhôte 9 y 13).</P>
        </Sec>

        <Sec title={tr("Alfabeto", "Alphabet")}
          note={tr("Recuento según la autopsia y la revisión de los alfabetos; las del alfabeto local de Dodona son I.Dodone DVC 1015A y 1368A (Lhôte 2006: 367). El alfabeto no se ha tomado como criterio de adscripción noroccidental, porque podría proceder tanto del Epiro como de Corcira o de Ambracia.", "Count based on the autopsy and the revision of the alphabets; those in the local alphabet of Dodona are I.Dodone DVC 1015A and 1368A (Lhôte 2006: 367). The alphabet has not been taken as a criterion for Northwest Doric ascription, because it could come from Epirus as well as from Corcyra or Ambracia.")}>
          <DonutLegend data={ALF_PIE} height={210} valueColor={INK} />
        </Sec>

        </>}
        {sub === "rasgos" && <>
        <Sec title={tr("Rasgos del dórico noroccidental frente al resto del dórico", "Features of Northwest Doric as against the rest of Doric")} sub={tr("Formas que distinguen una consulta noroccidental y su documentación en el capítulo", "Forms that distinguish a Northwest Doric inquiry and their attestation in the chapter")}
          note={tr(`Cada fila es un rasgo que separa el noroccidental del resto del dórico, con el apartado del capítulo en que se estudia. En la última columna, el total de consultas con el rasgo y, entre paréntesis, las de adscripción segura y las dudosas o basadas solo en un nombre. La última fila reúne las adscritas por indicios no exclusivos: Ποτειδᾶν (I.Dodone DVC 56A), sinicesis (I.Dodone DVC 305B), ἔχην (I.Dodone DVC 473B), ἀμφίπολος (I.Dodone DVC 70A) y el antropónimo Θευκλεῖ (I.Dodone DVC 1678B). Cinco consultas figuran en dos filas (I.Dodone DVC 471A, 1368A, 2228, 2782A y 3220A), de modo que la suma (${TABLA_RASGOS_NO.reduce((s, r) => s + r.seg + r.dud, 0)}) supera las ${TOTAL_DOR_NO} del capítulo.`, `Each row is a feature that separates Northwest Doric from the rest of Doric, with the section of the chapter in which it is studied. The last column gives the total number of inquiries with the feature and, in brackets, those of secure ascription and those that are uncertain or based only on a name. The last row brings together those ascribed on non-exclusive evidence: Ποτειδᾶν (I.Dodone DVC 56A), synizesis (I.Dodone DVC 305B), ἔχην (I.Dodone DVC 473B), ἀμφίπολος (I.Dodone DVC 70A) and the personal name Θευκλεῖ (I.Dodone DVC 1678B). Five inquiries appear in two rows (I.Dodone DVC 471A, 1368A, 2228, 2782A and 3220A), so that the sum (${TABLA_RASGOS_NO.reduce((s, r) => s + r.seg + r.dud, 0)}) exceeds the ${TOTAL_DOR_NO} of the chapter.`)}>
          <TablaRasgos color={NO} cabeceras={tr(["Forma\nnoroccidental", "Resto\ndel dórico", "Otros dialectos\ncon el rasgo"], ["Northwest Doric\nform", "Rest\nof Doric", "Other dialects\nwith the feature"])}
            filas={TABLA_RASGOS_NO.map((r) => ({ sec: r.sec, rasgo: r.rasgo, celdas: [r.forma, r.resto, r.otros], seg: r.seg, dud: r.dud }))} />
        </Sec>

        <Sec title={tr("Rasgos dialectales del noroccidental", "Dialectal features of Northwest Doric")}
          sub={tr(`${RASGOS_NO.length} apartados del capítulo, en su orden: fonética (§4), morfología (§5), sintaxis (§6) y léxico (§7); cada ficha reúne las inscripciones que el apartado cita`, `${RASGOS_NO.length} sections of the chapter, in order: phonology (§4), morphology (§5), syntax (§6) and vocabulary (§7); each card brings together the inscriptions cited in the section`)}>
          <Grid min={320}>
            <CardT title={tr("Los rasgos fonéticos", "Phonological features")}><P style={{ fontSize: 12 }}>{INTRO_FON_NO}</P></CardT>
            <CardT title={tr("Los rasgos morfológicos", "Morphological features")} accent={C.blue}><P style={{ fontSize: 12 }}>{INTRO_MORF_NO}</P></CardT>
          </Grid>
          <div style={{ marginTop: 14 }}>
            <RasgoExplorer rasgos={RASGOS_NO} texts={RASGO_TEXTS_NO} color={NO} minAcum={4} />
          </div>
        </Sec>

        <Sec title={tr("Valor diagnóstico", "Diagnostic value")} sub={tr("Grupos dialectales de los que cada rasgo distingue una consulta noroccidental", "Dialectal groups from which each feature distinguishes a Northwest Doric inquiry")}
          note={tr("● el grupo carece del rasgo, de modo que su presencia lo excluye · ◐ lo excluye solo en parte · ○ rasgo compartido · – el capítulo no lo trata. En “Otros” se nombran otras variedades que comparten el rasgo (Buck 1955: §42.1, §42.5, §106.2, §107.3, §135.4, §136.2; Lhôte 2006: 381).", "● the group lacks the feature, so that its presence rules it out · ◐ rules it out only in part · ○ shared feature · – not discussed in the chapter. Under “Others”, other varieties that share the feature are named (Buck 1955: §42.1, §42.5, §106.2, §107.3, §135.4, §136.2; Lhôte 2006: 381).")}>
          <Table color={NO} rowHeader={1} head={["§", tr("Rasgo", "Feature"), ...DIAG_COLS_NO.map((c) => T(c))]}
            rows={DIAGNOSTICO_NO.map((d) => [
              <span style={{ color: C.dim, fontSize: 11 }}>{d.sec}</span>,
              <span style={{ color: C.heading }}>{renderGreekText(d.rasgo)}</span>,
              ...d.vals.map((v, i) => {
                const e = ESTADO[v];
                const txt = i === d.vals.length - 1 && d.otros ? T(d.otros) : e.g;
                return <span title={e.l} style={{ display: "inline-block", minWidth: 34, padding: "2px 8px", borderRadius: 5, textAlign: "center",
                  background: e.bg, color: e.fg, fontSize: txt === e.g ? 14 : 10.5, fontWeight: 700 }}>{txt}</span>;
              }),
            ])} />
        </Sec>

        <Sec title={tr("En definitiva", "In short")} sub={tr("La conclusión del capítulo", "The conclusion of the chapter")}>
          <Card accent={INK}><P>{CONCLUSION_NO}</P></Card>
        </Sec>
        </>}
      </>}

      {tab === "writing" && <>
        <Sec title={tr("La contracción de εο en ου", "The contraction of εο into ου")} sub={tr(`Las ${nContraccion} inscripciones con la contracción, por período y certeza de la adscripción (§4.1.2.3)`, `The ${nContraccion} inscriptions with the contraction, by period and certainty of the ascription (§4.1.2.3)`)}>
          <Bars data={CONTRACCION_NO} indexBy="period" keys={["seguras", "dudosas"]} height={280} rotate={-15}
            colors={{ seguras: NO, dudosas: ORO }} labels={tr({ seguras: "Adscripción segura", dudosas: "Adscripción dudosa" }, { seguras: "Secure ascription", dudosas: "Uncertain ascription" })} />
          <Card style={{ marginTop: 8 }}>
            <P en={`It is the best-attested Northwest Doric feature. It is found from the first half of the 5th c. BC, long before any influence of the Koine can be considered, and its earliest examples are written in the Corinthian alphabet, which supports the explanation of Méndez Dosuna (2018b: 49) as a native process of the north-west, very active in verbal inflection. In the 4th c. BC it affects above all the futures, such as πραξοῦντι in the inquiry of the Bylliones, and the most recent example is ἀποδαμῶ in I.Dodone DVC 3220A (mid-3rd c. BC).`}>Es el rasgo noroccidental mejor documentado. Se lee desde la primera mitad del s. V a.C., mucho antes de que pueda pensarse en la influencia de la koiné, y sus primeros testimonios están escritos en alfabeto corintio, lo que apoya la explicación de Méndez Dosuna (2018b: 49) como un proceso autóctono del noroeste, muy activo en la flexión verbal. En el s. IV a.C. afecta sobre todo a los futuros, como πραξοῦντι de la consulta de los bilíones, y el testimonio más reciente es ἀποδαμῶ de I.Dodone DVC 3220A (mediados del s. III a.C.).</P>
          </Card>
        </Sec>

        <Sec title={tr("El alfabeto corintio y el alfabeto local", "The Corinthian alphabet and the local alphabet")} sub={tr("Las nueve inscripciones del capítulo en alfabeto corintio y las dos del alfabeto local de Dodona (I.Dodone Lhôte), con el rasgo que las adscribe (§2-§3)", "The nine inscriptions of the chapter in the Corinthian alphabet and the two in the local alphabet of Dodona (I.Dodone Lhôte), with the feature that ascribes them (§2-§3)")}>
          <Grid min={300}>
            {ESCRITURA_NO.map((e) => {
              const col = e.alf === "Dodona" ? ALFABETO_COLORS.dodona : ALFABETO_COLORS.corintio;
              return (
                <Card key={e.ref} accent={col}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 12.5, color: C.heading }}>{renderDesc(fmtDvc(e.ref))}</span>
                    {certChip(e.cert)}
                  </div>
                  <div style={{ fontSize: 10.5, color: C.dim, marginBottom: 6 }}>{T(e.date)} · {e.alf === "Dodona" ? tr("alfabeto local de Dodona (I.Dodone Lhôte)", "local alphabet of Dodona (I.Dodone Lhôte)") : tr("alfabeto corintio", "Corinthian alphabet")}</div>
                  <div className="greek" style={{ fontSize: 14, color: C.heading, marginBottom: 6 }}>{renderGreekText(e.rasgo)}</div>
                  <P style={{ fontSize: 11.5 }}>{e.note}</P>
                </Card>
              );
            })}
          </Grid>
          <Card style={{ marginTop: 10 }}>
            <P en={`All the Corinthian inscriptions of the chapter have some Northwest Doric feature, and the five earliest examples of the contraction of εο into ου (I.Dodone DVC 329A, 1228A, 2242A and 2507, and I.Dodone Lhôte 88) are among them. As none shows a feature exclusive to Epirus, the alphabet does not tell us whether it was used for writing in the region: a Corinthian text may come from Corcyra, from Epirus or from the neighbouring regions.`}>Todas las inscripciones corintias del capítulo tienen algún rasgo noroccidental, y los cinco testimonios más antiguos de la contracción de εο en ου (I.Dodone DVC 329A, 1228A, 2242A y 2507, e I.Dodone Lhôte 88) se cuentan entre ellas. Como ninguna presenta un rasgo exclusivo del Epiro, el alfabeto no permite saber si en la región se escribía en él: un texto corintio puede proceder de Corcira, del Epiro o de las regiones vecinas.</P>
          </Card>
        </Sec>
      </>}
      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones del dórico noroccidental", "The Northwest Doric inscriptions")} sub={tr("Agrupadas por siglos, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by century, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo load={ANEXOS.doricoNO} color={INK} tint={NO} comun="Dórico noroccidental" />
        </Sec>
      )}
    </ChapterLayout>
  );
}
