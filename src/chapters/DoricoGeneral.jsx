// Dórico general (cap. 4, DORICO_GENERAL_1_Redaccion_v61): contexto (§1-§2), mapa y topónimos (§2), perfil
// dialectal (§3-§7) y escritura (§3, §4.1.3, §4.2.2-4.2.4). Datos en data/doricoGeneral.js (generado desde el Excel).
import { useState } from "react";
import { EN, T, tr } from "../i18n/index.js";
import { ALFABETO_COLORS, C, DIALECT_COLORS, ORO, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, TOTAL_DOR, TOTAL_DOR_NO, TOTAL_SEV, miles, pct } from "../data/corpus.js";
import {
  ALF_DOR, ARCAISMOS_DOR, CERTEZA_DOR, CHRONO_DETAIL_DOR, CORINTIAS_DOR, DIAG_COLS_DOR, DIAGNOSTICO_DOR, INTRO_FON_DOR,
  INTRO_MORF_DOR, NOTACION_DOR, RASGOS_DOR, RASGO_TEXTS_DOR, SIGMA_DOR, THEMES_DOR, TOPONYMS_DOR, TOPONYMS_EXCLUDED_DOR,
  TOPONYM_BARS_DOR, TOPONYM_MENTIONS_DOR,
} from "../data/doricoGeneral.js";
import { fmtDvc, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, DonutLegend, Temas } from "../components/charts.jsx";

import DoricMap from "../components/maps/DoricMap.jsx";
import { Card, ChapterLayout, RasgoExplorer, Sec, Stat, Stats, SubNav, Table } from "../components/ui.jsx";
import { Anexo } from "../components/Anexo.jsx";
import { ANEXOS } from "../data/anexos/index.js";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { ADSCRIPCION_DOR } from "../data/adscripcion.js";

const DOR = DIALECT_COLORS.dorico;
const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y topónimos", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Δ" },
  { id: "writing", l: "Escritura y notación", i: "Ε" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and toponyms", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Δ" },
  { id: "writing", l: "Writing and notation", i: "Ε" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);

const Btn = ({ active, onClick, children }) => (
  <button onClick={onClick} aria-pressed={active} style={{
    background: active ? fade(DOR, 0.12) : "transparent", border: `1px solid ${active ? fade(DOR, 0.3) : C.border}`,
    borderRadius: 7, padding: "5px 12px", color: active ? DOR : C.muted, fontSize: 12, fontWeight: active ? 600 : 400 }}>
    {children}
  </button>
);
// Los hijos se unen en una sola cadena para que renderDesc admita {"<i>…</i>"} dentro del texto; en la versión
// inglesa se muestra la cadena `en`, si la hay.
const P = ({ children, en, style = {} }) => <p style={{ ...PROSE, ...style }}>{renderDesc(EN && en != null ? en : [].concat(children).join(""))}</p>;
const Grid = ({ children, min = 260 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 12 }}>{children}</div>
);
const CardT = ({ title, accent = DOR, children }) => (
  <Card accent={accent}>
    <div style={{ fontFamily: "var(--fh)", fontWeight: 700, color: accent, marginBottom: 4 }}>{title}</div>
    {children}
  </Card>
);
const Chip = ({ dvc, color = DOR }) => (
  <span style={{ padding: "3px 8px", borderRadius: 5, fontSize: 11, background: fade(color, 0.07), border: `1px solid ${fade(color, 0.22)}` }}>
    {renderDesc(fmtDvc(dvc))}
  </span>
);

// Cifras derivadas (§3).
const nSeguras = CERTEZA_DOR.Seguro || 0;
const nDudosas = CERTEZA_DOR.Dudoso || 0;
const nNombre = CERTEZA_DOR["Solo nombre o alfabeto"] || 0;
const nSigloIV = CHRONO_DETAIL_DOR.filter((d) => /s\. IV/.test(d.period) && !/–/.test(d.period)).reduce((a, d) => a + d.n, 0);
const nSigloV = CHRONO_DETAIL_DOR.filter((d) => /s\. V(?!I)/.test(d.period) && !/–/.test(d.period)).reduce((a, d) => a + d.n, 0);
const nCorintias = ALF_DOR.Corintio.length;
const nNoJonAt = MACROGRUPOS.find((m) => m.name.startsWith("No jónico")).value;
const nDemostrado = TOTAL_DOR + TOTAL_DOR_NO + TOTAL_SEV;   // dórico demostrado (INTRODUCCIÓN, §3.3)
const totalMenciones = TOPONYM_MENTIONS_DOR.length;
const segMenciones = TOPONYM_MENTIONS_DOR.filter((m) => m.certain).length;
const nEtnonimos = TOPONYM_MENTIONS_DOR.filter((m) => m.type === "etnónimo").length;
const ALF_PIE = [
  { id: "reformado", label: tr("Reformado o no identificado", "Reformed or unidentified"), value: ALF_DOR["Reformado / Desconocido"].length, color: C.milesio },
  { id: "corintio", label: tr("Corintio (cf. la pestaña “Escritura y notación”)", "Corinthian (see the “Writing and notation” tab)"), value: nCorintias, color: ALFABETO_COLORS.corintio },
  { id: "mg", label: `${tr("Magna Grecia / Sicilia", "Magna Graecia / Sicily")} (${ALF_DOR["Magna Grecia / Sicilia"].map(fmtDvc).join(", ").replace(/, I\.Dodone DVC /g, ", ")})`,
    value: ALF_DOR["Magna Grecia / Sicilia"].length, color: ALFABETO_COLORS.magnaGrecia },
  { id: "epirota", label: `${tr("Epirota", "Epirote")} (${ALF_DOR.Epirota.map(fmtDvc).join(", ")})`, value: ALF_DOR.Epirota.length, color: ALFABETO_COLORS.epirota },
  { id: "dodona", label: `${tr("Local de Dodona (I.Dodone Lhôte)", "Local alphabet of Dodona (I.Dodone Lhôte)")}, ${ALF_DOR.Dodona.map(fmtDvc).join(", ")}`, value: ALF_DOR.Dodona.length, color: ALFABETO_COLORS.dodona },
  // 1993A, con -μες, pasa del eleo al dórico general (Resúmenes, fila 182, 2 nov. 2026).
  ...(ALF_DOR["Élide"] ? [{ id: "elide", label: `${tr("Élide", "Elis")} (${ALF_DOR["Élide"].map(fmtDvc).join(", ")})`, value: ALF_DOR["Élide"].length, color: ALFABETO_COLORS.elide }] : []),
];
const ESTADO = {
  2: { g: "●", bg: DOR, fg: "#fff", l: tr("Lo excluye", "Rules it out") }, 1: { g: "◐", bg: "#e3a79b", fg: C.heading, l: tr("Lo excluye en parte", "Rules it out in part") },
  0: { g: "○", bg: "#d9ccad", fg: C.heading, l: tr("Rasgo compartido", "Shared feature") }, [-1]: { g: "–", bg: "#efe7d2", fg: C.dim, l: tr("No se trata", "Not discussed") },
};

export default function DoricoGeneral({ switcher, subnav }) {
  const [tab, setTab] = useState("context");
  const [sub, setSub] = useState("cifras");   // subpestaña de Perfil dialectal
  const [selPlace, setSelPlace] = useState(null);
  const [anillo, setAnillo] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("todas");
  const place = TOPONYMS_DOR.find((t) => t.id === selPlace);
  const filtered = TOPONYM_MENTIONS_DOR.filter((m) =>
    mentionFilter === "todas" ? true : mentionFilter === "dudosas" ? !m.certain : m.type === mentionFilter);

  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={DOR} accent={[C.terra, DOR, C.gold, C.blue]}
      title={tr(<>El <span style={{ fontWeight: 700, color: DOR }}>dórico</span> en las laminillas oraculares de Dodona</>, <><span style={{ fontWeight: 700, color: DOR }}>Doric</span> in the oracular lamellae of Dodona</>)}
      subtitle={tr(<><i>Doris mitior</i> y dórico de la Magna Grecia · Rasgos comunes al griego occidental</>, <><i>Doris mitior</i> and the Doric of Magna Graecia · Features common to West Greek</>)}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_DOR)} sub={tr(`${TOTAL_DOR - 2} de la Doris mitior · 2 de la Magna Grecia`, `${TOTAL_DOR - 2} of the Doris mitior · 2 of Magna Graecia`)} accent={DOR} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_DOR)}%`, `${pct(TOTAL_DOR)}%`)} sub={tr(`${TOTAL_DOR} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_DOR} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Rasgos estudiados", "Features studied")} value={String(RASGOS_DOR.length)} sub={tr("fonética, morfología, sintaxis y léxico", "phonology, morphology, syntax and vocabulary")} accent={C.green} />
        <Stat label={tr("Cronología", "Chronology")} value={tr("ss. VI–III a.C.", "6th–3rd c. BC")} sub={tr(`el ${pct(nSigloIV, TOTAL_DOR)}% del s. IV a.C.`, `${pct(nSigloIV, TOTAL_DOR)}% from the 4th c. BC`)} accent={C.blue} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("El dórico y Dodona", "Doric and Dodona")} sub={tr("El grupo dialectal mayoritario de un santuario situado en territorio de habla dórica", "The majority dialectal group of a sanctuary located in Doric-speaking territory")}>
          <Grid>
            <CardT title={tr("El griego occidental", "West Greek")}>
              <P en={`Doric, or West Greek, comprises the dialects spoken from Epirus to Rhodes across north-western Greece, most of the Peloponnese and the southern Aegean, together with those of the Dorian colonies of Magna Graecia, Sicily, the Propontis, the Black Sea and Libya (Méndez Dosuna 2007a: 444-446). It is the largest group in the corpus (Méndez Dosuna 2018b: 34).`}>El dórico, o griego occidental, agrupa los dialectos hablados desde el Epiro hasta Rodas a través de la Grecia noroccidental, la mayor parte del Peloponeso y el Egeo meridional, y los de las colonias dorias de la Magna Grecia, Sicilia, la Propóntide, el mar Negro y Libia (Méndez Dosuna 2007a: 444-446). Es el grupo mayoritario del corpus (Méndez Dosuna 2018b: 34).</P>
            </CardT>
            <CardT title={tr("Dos divisiones", "Two divisions")} accent={C.blue}>
              <P en={`The distinction between Northwest Greek and Doric proper is above all geographical: apart from ἐνς and its continuants, there is no feature common to Doric proper that the Northwest dialects lack (Méndez Dosuna 2007a: 445). Superimposed on it is the division by vocalism into <i>Doris severior</i>, <i>Doris media</i> and <i>Doris mitior</i>; Epirote, Corinthian and the dialect of the Corinthian colonies have mitior vocalism, which is the norm in the Doric inquiries.`}>La distinción entre griego noroccidental y dórico propio tiene un valor sobre todo geográfico: salvo ἐνς y sus continuadores, no hay rasgo común al dórico propio del que carezcan los noroccidentales (Méndez Dosuna 2007a: 445). A ella se superpone el reparto por el vocalismo entre la {"<i>Doris severior</i>"}, la {"<i>Doris media</i>"} y la {"<i>Doris mitior</i>"}; el epirota, el corintio y el dialecto de sus colonias son de vocalismo mitior, que es la norma de las consultas dóricas.</P>
            </CardT>
            <CardT title={tr("Tres capítulos", "Three chapters")} accent={C.terra}>
              <P en={`This chapter brings together the features common to the whole group and the ${TOTAL_DOR} inquiries with mitior vocalism and no precise regional ascription; the chapter on Northwest Doric deals with Epirus and the features peculiar to the north-west, and that on the <i>Doris severior</i> with the inquiries that show this vocalism. A regional ascription is possible only when a non-linguistic datum is present, such as an ethnic, a toponym or an epichoric alphabet.`}>Este capítulo reúne los rasgos comunes a todo el grupo y las {TOTAL_DOR} consultas de vocalismo mitior sin adscripción regional precisa; el del dórico noroccidental se ocupa del Epiro y de los rasgos propios del noroeste, y el de la {"<i>Doris severior</i>"}, de las consultas con ese vocalismo. La adscripción regional solo es posible cuando concurre un dato ajeno a la lengua, como un etnónimo, un topónimo o un alfabeto epicórico.</P>
            </CardT>
          </Grid>
        </Sec>

        <Sec title={tr("Los territorios dóricos en torno al santuario", "The Doric territories around the sanctuary")} sub={tr("Círculos concéntricos cuya densidad documental disminuye con la distancia (§2)", "Concentric circles whose documentary density decreases with distance (§2)")}>
          <Grid min={300}>
            <CardT title={tr("Corcira", "Corcyra")}>
              <P en={`Lhôte (2006: 363) went so far as to regard Dodona as a kind of official sanctuary of the island: the Corcyraeans consult on their own in I.Dodone Lhôte 1 and 3, perhaps in 4, and together with the Oricians in I.Dodone Lhôte 2. Their variety is not counted among the Northwest Doric dialects, but with Corinthian and Megarian (Méndez Dosuna 1985: 378-379; 2018b: 45 n. 136), and their inquiries move to the Northwest Doric chapter only if they show a feature peculiar to the north-west.`}>Lhôte (2006: 363) llegó a considerar Dodona una suerte de santuario oficial de la isla: los corcirenses consultan en solitario en I.Dodone Lhôte 1 y 3, quizá en 4, y junto con los oricios en I.Dodone Lhôte 2. Su variedad no se cuenta entre las noroccidentales, sino con el corintio y el megarense (Méndez Dosuna 1985: 378-379; 2018b: 45 n. 136), y sus consultas solo pasan al capítulo noroccidental si presentan un rasgo propio del noroeste.</P>
            </CardT>
            <CardT title="Ambracia" accent={C.terra}>
              <P en={`The Corinthian colony, founded in the last quarter of the 7th c. BC, was the commercial link between Corinth, Epirus and Acarnania, the first stopover for pilgrims and, from the early 3rd c. BC, the capital of Pyrrhus. It is the Doric city most often mentioned on the lamellae, from ἐν Ἀνπρακία[ι] in I.Dodone DVC 3549A (first half of the 6th c. BC) onwards; its onomastics combines common names with Northwest Doric ones (Katsadima 2018: 168-172).`}>La colonia corintia, fundada en el último cuarto del s. VII a.C., fue el nexo comercial entre Corinto, el Epiro y Acarnania, la primera escala de los peregrinos y, desde comienzos del s. III a.C., la capital de Pirro. Es la ciudad dórica más citada en las laminillas, desde el ἐν Ἀνπρακία[ι] de I.Dodone DVC 3549A (primera mitad del s. VI a.C.); su onomástica combina nombres comunes con otros noroccidentales (Katsadima 2018: 168-172).</P>
            </CardT>
            <CardT title={tr("Epidamno, Apolonia y Faros", "Epidamnus, Apollonia and Pharos")} accent={C.blue}>
              <P en={`Epidamnus and Apollonia appear above all as destinations of seafaring and trade, from the Archaic inquiry I.Dodone DVC 3 (late 6th c. BC) onwards. Pharos, a Parian colony founded with the support of Dionysius I in 385/4 BC, outnumbers any western city in mentions, and most of its inquiries show Doric features, perhaps from Epirotes who joined the colonial venture (Carbon 2017: 102).`}>Epidamno y Apolonia aparecen sobre todo como destinos de navegación y de comercio, desde la consulta arcaica I.Dodone DVC 3 (finales del s. VI a.C.). Faros, colonia paria fundada con el apoyo de Dionisio I en el 385/4 a.C., supera en menciones a cualquier ciudad occidental, y la mayoría de sus consultas presentan rasgos dóricos, quizá de epirotas que se sumaron a la empresa colonial (Carbon 2017: 102).</P>
            </CardT>
            <CardT title={tr("El Peloponeso", "The Peloponnese")} accent={C.amber}>
              <P en={`It remains in the background: six names in fourteen mentions, headed by Olympia, as against the twenty-nine of Corcyra and the Corinthian colonies. A toponym does not by itself identify the inquirer: someone asking about Olympia or Nemea may be an Epirote attending the games, as ἀκ̣ο̣νι̣τί in I.Dodone DVC 2986A suggests.`}>Queda en un segundo plano: seis nombres en catorce menciones, encabezados por Olimpia, frente a las veintinueve de Corcira y las colonias corintias. Un topónimo no identifica por sí solo al consultante: quien pregunta por Olimpia o por Nemea puede ser un epirota que acude a los juegos, como sugiere el ἀκ̣ο̣νι̣τί de I.Dodone DVC 2986A.</P>
            </CardT>
            <CardT title={tr("El Occidente dórico", "The Doric West")} accent={C.severior}>
              <P en={`It is recognized above all by the severior vocalism. The great foundations of Sicily, of Corinthian and Megarian origin, were mitior, so that a Syracusan wrote like a Corcyraean; only I.Dodone DVC 312B, because of γάναν, and 2445, because of the change λθ > νθ in διεξένθει, are ascribed to the West on linguistic grounds, and another three on the basis of the alphabet.`}>Se reconoce sobre todo por el vocalismo severior. Las grandes fundaciones de Sicilia, de origen corintio y megarense, eran mitior, de modo que un siracusano escribía como un corcirense; solo I.Dodone DVC 312B, por γάναν, y 2445, por el cambio λθ &gt; νθ de διεξένθει, se adscriben a Occidente por rasgos lingüísticos, y otras tres por el alfabeto.</P>
            </CardT>
            <CardT title={tr("Las rutas de acceso", "The access routes")} accent={C.green}>
              <P en={`The main route started from Ambracia and went up the valley of the Louros; another left from Glykys Limen and went up the Acheron (Chapinal-Heras 2021: 135-144). Both led into the sphere of the Corinthian colonies, precisely where the Doric toponyms of the lamellae are concentrated, whereas the passes of the Pindus served above all Thessalians and Macedonians.`}>La ruta principal partía de Ambracia y remontaba el valle del Luros; otra salía del Glykys Limen y remontaba el Aqueronte (Chapinal-Heras 2021: 135-144). Las dos desembocaban en el ámbito de las colonias corintias, justo donde se concentran los topónimos dóricos de las laminillas, mientras que los pasos del Pindo servían sobre todo a tesalios y macedonios.</P>
            </CardT>
          </Grid>
        </Sec>

        <Sec title={tr("Cómo se cuenta una consulta dórica", "How a Doric inquiry is counted")} sub={tr("El criterio del capítulo y su efecto en las cifras (§3)", "The criterion of the chapter and its effect on the figures (§3)")}>
          <Stats>
            <Stat label={tr("Dórico general", "General Doric")} value={String(TOTAL_DOR)} sub={tr("con un rasgo que excluye el eólico", "with a feature that rules out Aeolic")} accent={DOR} />
            <Stat label={tr("No jónico-áticas", "Non-Attic-Ionic")} value={String(nNoJonAt)} sub={tr("solo rasgos compartidos", "shared features only")} accent={C.muted} />
            <Stat label={tr("Dórico demostrado", "Demonstrably Doric")} value={String(nDemostrado)} sub={tr(`con noroccidental y severior · ${pct(nDemostrado)}%`, `with Northwest Doric and severior · ${pct(nDemostrado)}%`)} accent={C.terra} />
            <Stat label={tr("Alfabeto corintio", "Corinthian alphabet")} value={String(nCorintias)} sub={tr("de las 90 del corpus", "of the 90 in the corpus")} accent={ALFABETO_COLORS.corintio} />
          </Stats>
          <Card>
            <P en={`An inscription is counted as Doric only when it shows at least one feature that rules out the Aeolic dialects, because some of the most frequent ones (ᾱ, -τι, αἰ and κα) are common to both groups. Also counted are those that use the family of πάομαι and those written in the Corinthian alphabet, or with the sign Ͱ for aspiration, that show some visible non-Attic-Ionic feature. Those that attest only shared features are grouped separately as non-Attic-Ionic: there are ${nNoJonAt} of them, ${pct(nNoJonAt)}% of the dialect corpus, and it is likely that most come from Doric inquirers, although the material does not allow this to be proved.`}>Una inscripción solo se cuenta como dórica cuando presenta al menos un rasgo que excluya los dialectos eólicos, porque algunos de los más frecuentes (la ᾱ, -τι, αἰ y κα) son comunes a ambos grupos. Se cuentan también las que emplean la familia de πάομαι y las escritas en alfabeto corintio, o con el signo Ͱ para la aspiración, que presentan algún rasgo no jónico-ático visible. Las que solo documentan rasgos compartidos se reúnen aparte como no jónico-áticas: son {nNoJonAt}, el {pct(nNoJonAt)}% del corpus dialectal, y es verosímil que la mayoría procedan de consultantes dorios, aunque el material no permite demostrarlo.</P>
          </Card>
        </Sec>
      </>}

      {tab === "map" && <>
        <Sec title={tr("Topónimos y etnónimos dóricos en el corpus", "Doric toponyms and ethnics in the corpus")}
          sub={tr(`${TOPONYMS_DOR.length} nombres en ${totalMenciones} menciones, ${segMenciones} de ellas seguras`, `${TOPONYMS_DOR.length} names in ${totalMenciones} mentions, ${segMenciones} of them secure`)}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 8 }}>
            <Btn active={!anillo} onClick={() => setAnillo(false)}>{tr("Total de menciones", "All mentions")}</Btn>
            <Btn active={anillo} onClick={() => setAnillo(true)}>{tr("Seguras frente a dudosas", "Secure versus uncertain")}</Btn>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <DoricMap selected={selPlace} onSelect={setSelPlace} anillo={anillo} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              {!place && (
                <Card>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <P en={`Corcyra and the Corinthian colonies, linked to the sanctuary by the Ambracia route and by coastal navigation, account for twenty-nine mentions (twenty-two secure), as against the fourteen of the Peloponnese; Pharos, a Parian colony with Doric inquirers, and Same complete the list.`}>Corcira y las colonias corintias, unidas al santuario por la ruta de Ambracia y por la navegación costera, reúnen veintinueve menciones (veintidós seguras), frente a las catorce del Peloponeso; Faros, colonia paria con consultantes dorios, y Same completan la nómina.</P>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Seguras", "Secure")} value={String(segMenciones)} accent={DOR} />
                    <Stat label={tr("Dudosas", "Uncertain")} value={String(totalMenciones - segMenciones)} accent={ORO} />
                  </Stats>
                </Card>
              )}
              {place && (
                <Card accent={place.seg ? DOR : ORO}>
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
                      <div key={m.ref} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, padding: "7px 10px", borderRadius: 6,
                        background: m.certain ? fade(DOR, 0.06) : "rgba(120,90,40,0.04)",
                        border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? fade(DOR, 0.25) : C.border}` }}>
                        <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(m.ref))}</span>
                        <span style={{ fontSize: 9.5, color: m.certain ? DOR : C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>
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

        <Sec title={tr("Menciones por lugar", "Mentions by place")} sub={tr(`Menciones seguras frente a restituidas o dudosas (n = ${totalMenciones})`, `Secure versus restored or uncertain mentions (n = ${totalMenciones})`)}>
          <Bars horizontal data={TOPONYM_BARS_DOR} keys={["seguras", "dudosas"]} height={430} left={100} unit={tr("menciones", "mentions")}
            colors={{ seguras: DOR, dudosas: ORO }} labels={tr({ seguras: "Mención segura", dudosas: "Mención restituida o dudosa" }, { seguras: "Secure mention", dudosas: "Restored or uncertain mention" })} />
          <Card style={{ marginTop: 8 }}>
            <P en={`Ambracia heads the list with twelve mentions, three of them possible, followed by Pharos, Corcyra and Epidamnus. The uncertain ones depend on a restoration or a disputed identification, such as ἐν Πάρω[ι] in I.Dodone DVC 3146A, which may designate the colony or the Aegean island, or [ἐ]ν Σε̣λ<λ>ασί[αι] in 2416A, which rests on an editorial correction.`}>Ambracia encabeza la lista con doce menciones, tres de ellas posibles, seguida de Faros, Corcira y Epidamno. Las dudosas dependen de una restitución o de una identificación discutida, como el ἐν Πάρω[ι] de I.Dodone DVC 3146A, que puede designar la colonia o la isla del Egeo, o el [ἐ]ν Σε̣λ&lt;λ&gt;ασί[αι] de 2416A, que descansa en una corrección editorial.</P>
          </Card>
        </Sec>

        <Sec title={tr("Las menciones, una a una", "The mentions one by one")}
          sub={tr(`${totalMenciones - nEtnonimos} topónimos y ${nEtnonimos} etnónimos o gentilicios; los etnónimos se concentran en las consultas públicas de los corcirenses`, `${totalMenciones - nEtnonimos} toponyms and ${nEtnonimos} ethnics; the ethnics are concentrated in the public inquiries of the Corcyraeans`)}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            {tr([["todas", "Todas"], ["topónimo", "Topónimos"], ["etnónimo", "Etnónimos"], ["dudosas", "Dudosas"]], [["todas", "All"], ["topónimo", "Toponyms"], ["etnónimo", "Ethnics"], ["dudosas", "Uncertain"]]).map(([k, l]) => (
              <Btn key={k} active={mentionFilter === k} onClick={() => setMentionFilter(k)}>{l}</Btn>
            ))}
          </div>
          <Table rowHeader={0} color={DOR} head={tr(["Lugar", "Forma", "Inscripción", "Datación", "Tipo", "Certeza"], ["Place", "Form", "Inscription", "Date", "Type", "Certainty"])}
            rows={filtered.map((m) => [
              <span style={{ fontFamily: "var(--fh)", fontWeight: 600, color: C.heading }}>{T(m.place)}</span>,
              <span className="greek" style={{ fontSize: 14, color: C.heading }}>{renderGreekText(m.form)}</span>,
              <span style={{ whiteSpace: "nowrap" }}>{renderDesc(fmtDvc(m.ref))}</span>,
              <span style={{ color: C.dim, fontSize: 11.5 }}>{T(m.date)}</span>,
              <span style={{ color: C.muted, fontStyle: "italic" }}>{T(m.type)}</span>,
              <span style={{ padding: "1px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: m.certain ? DOR : "transparent",
                color: m.certain ? "#fff" : C.muted, border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? DOR : C.dim}` }}>
                {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>,
            ])} />
        </Sec>

        <Sec title={tr("Fuera del recuento", "Excluded from the count")} sub={tr("Topónimos restituidos a partir de Κορ-, que pueden corresponder a Corcira o a Corinto", "Toponyms restored from Κορ-, which may correspond to Corcyra or to Corinth")}>
          <Grid>
            {TOPONYMS_EXCLUDED_DOR.map((e) => (
              <Card key={e.ref}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(e.ref))}</span>
                  <span className="greek" style={{ fontSize: 14, color: C.muted }}>{renderGreekText(e.form)}</span>
                </div>
                <P style={{ fontSize: 11.5 }}>{e.why}</P>
              </Card>
            ))}
          </Grid>
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={DOR} value={sub} onChange={setSub} items={tr([
          ["cifras", "El dórico en números", "inscripciones, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", `${RASGOS_DOR.length} apartados del capítulo y su valor diagnóstico`],
        ], [
          ["cifras", "Doric in numbers", "inscriptions, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", `${RASGOS_DOR.length} sections of the chapter and their diagnostic value`],
        ])} />
        {sub === "cifras" && <>
        <Sec title={tr("Las inscripciones del capítulo", "The inscriptions of the chapter")} sub={tr(`${TOTAL_DOR} inscripciones, el ${pct(TOTAL_DOR)}% del corpus dialectal`, `${TOTAL_DOR} inscriptions, ${pct(TOTAL_DOR)}% of the dialect corpus`)}>
          <Stats>
            <Stat label={tr("Seguras", "Secure")} value={String(nSeguras)} sub={tr(`de ${TOTAL_DOR}`, `of ${TOTAL_DOR}`)} accent={DOR} />
            <Stat label={tr("Dudosas", "Uncertain")} value={String(nDudosas)} sub={nNombre ? tr(`y ${nNombre} solo por el nombre o el alfabeto`, `and ${nNombre} on the name or alphabet alone`) : ""} accent={ORO} />
            <Stat label={tr("Del s. IV a.C.", "From the 4th c. BC")} value={String(nSigloIV)} sub={tr(`${pct(nSigloIV, TOTAL_DOR)}%`, `${pct(nSigloIV, TOTAL_DOR)}%`)} accent={C.amber} />
            <Stat label={tr("Alfabeto corintio", "Corinthian alphabet")} value={String(nCorintias)} sub={tr(`${pct(nCorintias, TOTAL_DOR)}%`, `${pct(nCorintias, TOTAL_DOR)}%`)} accent={ALFABETO_COLORS.corintio} />
          </Stats>
          <Card>
            <P en={`Among the ${TOTAL_DOR} are the two in the Doric of Magna Graecia and Sicily (I.Dodone DVC 312B and 2445) and four public inquiries of the Dodonaeans (I.Dodone DVC 295B, 2425A and 2952B, and I.Dodone Lhôte 14), which attest no feature peculiar to Northwest Doric. With the ${TOTAL_DOR_NO} Northwest Doric inscriptions and the ${TOTAL_SEV} in <i>Doris severior</i>, Doric accounts for ${nDemostrado} inscriptions, ${pct(nDemostrado)}% of the dialect corpus, not counting those mixed with the Koine or other dialects.`}>Entre las {TOTAL_DOR} figuran las dos del dórico de la Magna Grecia y Sicilia (I.Dodone DVC 312B y 2445) y cuatro consultas públicas de los dodoneos (I.Dodone DVC 295B, 2425A y 2952B, e I.Dodone Lhôte 14), que no documentan ningún rasgo propio del noroccidental. Sumadas las {TOTAL_DOR_NO} noroccidentales y las {TOTAL_SEV} de la {"<i>Doris severior</i>"}, el dórico reúne {nDemostrado} inscripciones, el {pct(nDemostrado)}% del corpus dialectal, sin contar las de mezcla con la koiné u otros dialectos.</P>
          </Card>
        </Sec>

        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
          <AdscripcionTable data={ADSCRIPCION_DOR} color={DOR} />
        </Sec>

        <Sec title={tr("Dórico general en contexto", "General Doric in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Dórico general" height={300} left={200} />
        </Sec>

        <Sec title={tr("Distribución cronológica", "Chronological distribution")}
          sub={tr(`El s. IV a.C. reúne ${nSigloIV} inscripciones y el s. V a.C., ${nSigloV}; el peso del s. V se debe sobre todo a las consultas en alfabeto corintio`, `The 4th c. BC has ${nSigloIV} inscriptions and the 5th c. BC ${nSigloV}; the weight of the 5th c. is due above all to the inquiries in the Corinthian alphabet`)}>
          <Bars data={CHRONO_DETAIL_DOR.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={300} rotate={-35} />
          <P en={`Unlike Thessalian, whose material declines sharply in the second half of the 4th c. BC, the Doric inscriptions hold steady in that period (17, as against 38 in its first half and 10 in the middle of the century) and continue into the 3rd c. BC, a continuity consistent with that of a dialect spoken in the sanctuary itself and its surroundings.`} style={{ fontSize: 11.5, marginTop: 4 }}>A diferencia del tesalio, cuyo material decrece de forma acusada en la segunda mitad del s. IV a.C., las inscripciones dóricas se mantienen en esa etapa (17, frente a 38 en su primera mitad y 10 a mediados) y continúan en el s. III a.C., una continuidad que concuerda con la de un dialecto hablado en el propio santuario y en su entorno.</P>
        </Sec>

        <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr(`Temas de consulta (n = ${TOTAL_DOR})`, `Subjects of inquiry (n = ${TOTAL_DOR})`)}>
          <Temas data={THEMES_DOR} color={DOR} height={380} />
          <P en={`Economic and property matters predominate, 45 of which use terms of the family of πάομαι or the noun πανκλαρία, although the relationship is largely circular, because this vocabulary is often the only feature that allows them to be counted as Doric. The weight of travel, which in Thessalian has only two testimonies, matches the network of coastal routes.`} style={{ fontSize: 11.5, marginTop: 8 }}>Predominan los asuntos económicos o patrimoniales, 45 de los cuales emplean términos de la familia de πάομαι o el sustantivo πανκλαρία, aunque la relación es en buena parte circular, porque ese léxico es a menudo el único rasgo que permite contarlas como dóricas. El peso de los viajes, que en el tesalio solo cuentan con dos testimonios, concuerda con la red de rutas costeras.</P>
        </Sec>

        <Sec title={tr("Alfabeto", "Alphabet")}
          note={tr("Recuento según la autopsia y la revisión de los alfabetos. El alfabeto corintio basta para atribuir al dórico una consulta con un rasgo no jónico-ático visible, pero no por sí solo: de las 92 inscripciones del corpus en ese alfabeto, 46 se cuentan en este capítulo, nueve en el noroccidental, una, I.Dodone DVC 135A, entre las mezclas, y las 36 restantes quedan sin clasificar.", "Count based on the autopsy and the revision of the alphabets. The Corinthian alphabet is enough to ascribe to Doric an inquiry with a visible non-Attic-Ionic feature, but not on its own: of the 92 inscriptions in the corpus in this alphabet, 46 are counted in this chapter, nine in the Northwest Doric chapter, one, I.Dodone DVC 135A, among the mixtures, and the remaining 36 are left unclassified.")}>
          <DonutLegend data={ALF_PIE} height={230} valueColor={DOR} />
        </Sec>

        </>}
        {sub === "rasgos" && <>
        <Sec title={tr("Rasgos dialectales del dórico", "Dialectal features of Doric")}
          sub={tr(`${RASGOS_DOR.length} apartados del capítulo, en su orden: fonética (§4), morfología (§5), sintaxis (§6) y léxico (§7); cada ficha reúne las inscripciones que el apartado cita`, `${RASGOS_DOR.length} sections of the chapter, in order: phonology (§4), morphology (§5), syntax (§6) and vocabulary (§7); each card brings together the inscriptions cited in the section`)}>
          <Grid min={320}>
            <CardT title={tr("Los rasgos fonéticos", "Phonological features")}><P style={{ fontSize: 12 }}>{INTRO_FON_DOR}</P></CardT>
            <CardT title={tr("Los rasgos morfológicos", "Morphological features")} accent={C.blue}><P style={{ fontSize: 12 }}>{INTRO_MORF_DOR}</P></CardT>
          </Grid>
          <div style={{ marginTop: 14 }}>
            <RasgoExplorer rasgos={RASGOS_DOR} texts={RASGO_TEXTS_DOR} color={DOR} minAcum={4} />
          </div>
        </Sec>

        <Sec title={tr("Valor diagnóstico", "Diagnostic value")} sub={tr("Grupos dialectales de los que cada rasgo distingue una consulta dórica", "Dialectal groups from which each feature distinguishes a Doric inquiry")}
          note={tr("● el grupo carece del rasgo, de modo que su presencia lo excluye · ◐ lo excluye solo en parte · ○ rasgo compartido · – el capítulo no lo trata. En “Otros” se nombran otras variedades, dóricas o no, que el rasgo excluye.", "● the group lacks the feature, so that its presence rules it out · ◐ rules it out only in part · ○ shared feature · – not discussed in the chapter. Under “Others”, other varieties, Doric or not, that the feature rules out are named.")}>
          <Table color={DOR} rowHeader={1} head={["§", tr("Rasgo", "Feature"), ...DIAG_COLS_DOR.map((c) => T(c))]}
            rows={DIAGNOSTICO_DOR.map((d) => [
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
        </>}
      </>}

      {tab === "writing" && <>
        <Sec title={tr("Las vocales medias largas y su notación", "The long mid vowels and their notation")}
          sub={tr("Inscripciones que notan con Ε u Ο alguna vocal media larga, por período (§4.1.3)", "Inscriptions that write some long mid vowel with Ε or Ο, by period (§4.1.3)")}>
          <Bars data={NOTACION_DOR} indexBy="period" keys={["con", "resto"]} height={300} rotate={-20}
            colors={{ con: DOR, resto: "#d9ccad" }} labels={tr({ con: "Notan con Ε u Ο alguna vocal media larga", resto: "Resto (notación jónica o sin ejemplos)" }, { con: "Write some long mid vowel with Ε or Ο", resto: "Others (Ionic notation or no examples)" })} />
          <Card style={{ marginTop: 8 }}>
            <P en={`Seventy-two of the ${TOTAL_DOR} inscriptions write some long mid vowel, primary or secondary, with Ε or Ο, as in ἐσσ̣ε͂ται in I.Dodone DVC 264A. Most are from the 5th c. BC, but there is no lack of 4th c. BC texts that combine the letters of the Ionic alphabet with the old notation of the secondary vowels, such as 3473A (ἐπερωτῆι and Διώναν, but ἐσε͂ται) or I.Dodone Lhôte 94 (Ἀρχεφῶν and σωτηρία, but κελομένο̄ το͂ and ἐσσε͂ται). In these transitional inscriptions, Ε and Ο for the secondary vowels, as against Η and Ω for the inherited ones, rule out severior vocalism.`}>Setenta y dos de las {TOTAL_DOR} inscripciones notan con Ε u Ο alguna vocal media larga, primaria o secundaria, como ἐσσ̣ε͂ται de I.Dodone DVC 264A. La mayoría son del s. V a.C., pero no faltan textos del s. IV a.C. que combinan las letras del alfabeto jónico con la notación antigua de las vocales secundarias, como 3473A (ἐπερωτῆι y Διώναν, pero ἐσε͂ται) o I.Dodone Lhôte 94 (Ἀρχεφῶν y σωτηρία, pero κελομένο̄ το͂ y ἐσσε͂ται). En esas inscripciones de transición, la Ε y la Ο de las vocales secundarias, frente a la Η y la Ω de las heredadas, excluyen el vocalismo severior.</P>
          </Card>
        </Sec>

        <Sec title={tr("El alfabeto corintio", "The Corinthian alphabet")} sub={tr(`Qué sostiene la adscripción de las ${nCorintias} inscripciones del capítulo escritas en ese alfabeto (§3)`, `What supports the ascription of the ${nCorintias} inscriptions of the chapter written in this alphabet (§3)`)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {CORINTIAS_DOR.map((g, i) => {
              const col = [DOR, C.terra, C.blue, ALFABETO_COLORS.corintio, ORO][i];
              return (
                <Card key={g.id} accent={col}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontFamily: "var(--fh)", fontWeight: 400, color: col }}>{renderGreekText(g.name)}</span>
                    <span style={{ fontFamily: "var(--fh)", fontSize: 20, fontWeight: 700, color: col }}>{g.dvcs.length}</span>
                  </div>
                  <P style={{ fontSize: 12, marginBottom: 8 }}>{g.note}</P>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {g.dvcs.map((d) => <Chip key={d} dvc={d} color={col} />)}
                  </div>
                </Card>
              );
            })}
          </div>
        </Sec>

        <Sec title={tr("Arcaísmos gráficos y fonéticos", "Graphic and phonetic archaisms")} sub={tr(`Digamma conservada (${ARCAISMOS_DOR.reduce((t, r) => t + r.digIni + r.digInter, 0)} inscripciones) y notación de la aspiración (${ARCAISMOS_DOR.reduce((t, r) => t + r.aspEta + r.aspSigno, 0)}), por período (§4.2.2-4.2.3)`, `Digamma preserved (${ARCAISMOS_DOR.reduce((t, r) => t + r.digIni + r.digInter, 0)} inscriptions) and notation of aspiration (${ARCAISMOS_DOR.reduce((t, r) => t + r.aspEta + r.aspSigno, 0)}), by period (§4.2.2-4.2.3)`)}>
          <Table rowHeader={0} color={DOR} head={tr(["Período", "Inscripciones del capítulo", "Digamma inicial", "Digamma intervocálica", "Aspiración con Η", "Aspiración con Ͱ"], ["Period", "Inscriptions of the chapter", "Initial digamma", "Intervocalic digamma", "Aspiration with Η", "Aspiration with Ͱ"])}
            rows={[...ARCAISMOS_DOR, ARCAISMOS_DOR.reduce((t, r) => ({ period: "Total", total: t.total + r.total, digIni: t.digIni + r.digIni,
              digInter: t.digInter + r.digInter, aspEta: t.aspEta + r.aspEta, aspSigno: t.aspSigno + r.aspSigno }),
              { total: 0, digIni: 0, digInter: 0, aspEta: 0, aspSigno: 0 })].map((r) => [
              <b style={{ color: r.period === "Total" ? C.heading : C.text }}>{T(r.period)}</b>, r.total,
              ...["digIni", "digInter", "aspEta", "aspSigno"].map((k) => r[k] ? <b style={{ color: DOR }}>{r[k]}</b> : <span style={{ color: C.dim }}>–</span>),
            ])} />
          <Card style={{ marginTop: 8 }}>
            <P en={`Digamma is retained until the first half of the 4th c. BC, as in the rest of mainland Doric, and aspiration is written with Η in the inquiries in the Corinthian alphabet and with the sign Ͱ in those from Magna Graecia and Sicily (I.Dodone DVC 90, 160A and 1574B). The forms of the verb ἐ(ϝ)άω with intervocalic digamma, such as ἐϜο͂ν or ἔϜον, had not been recognized until Méndez Dosuna (2018b: 39-40).`}>La digamma se mantiene hasta la primera mitad del s. IV a.C., como en el resto del dórico continental, y la aspiración se escribe con Η en las consultas en alfabeto corintio y con el signo Ͱ en las de la Magna Grecia y Sicilia (I.Dodone DVC 90, 160A y 1574B). Las formas del verbo ἐ(ϝ)άω con digamma intervocálica, como ἐϜο͂ν o ἔϜον, no se habían reconocido hasta Méndez Dosuna (2018b: 39-40).</P>
          </Card>
        </Sec>

        <Sec title={tr("Sigma simple y geminada", "Single and geminate sigma")} sub={tr("La sigma simple según la vocal precedente, en el capítulo y en el resto del corpus (§4.2.4)", "Single sigma according to the preceding vowel, in the chapter and in the rest of the corpus (§4.2.4)")}>
          <Stats>
            <Stat label={`πρᾱσσω (${tr("vocal larga", "long vowel")})`} value={`${SIGMA_DOR.capitulo.prasso[0]} ${tr("de", "of")} ${SIGMA_DOR.capitulo.prasso[0] + SIGMA_DOR.capitulo.prasso[1]}`}
              sub={`${tr("resto del corpus", "rest of the corpus")}: ${SIGMA_DOR.resto.prasso[0]} ${tr("de", "of")} ${SIGMA_DOR.resto.prasso[0] + SIGMA_DOR.resto.prasso[1]}`} accent={DOR} />
            <Stat label={`ἐσσεῖται (${tr("vocal breve", "short vowel")})`} value={`${SIGMA_DOR.capitulo.essetai[0]} ${tr("de", "of")} ${SIGMA_DOR.capitulo.essetai[0] + SIGMA_DOR.capitulo.essetai[1]}`}
              sub={`${tr("resto del corpus", "rest of the corpus")}: ${SIGMA_DOR.resto.essetai[0]} ${tr("de", "of")} ${SIGMA_DOR.resto.essetai[0] + SIGMA_DOR.resto.essetai[1]}`} accent={C.blue} />
          </Stats>
          <Card>
            <P en={`For Méndez Dosuna (2018b: 42), most of these spellings are graphic simplifications, although he does not rule out a real degemination after a long vowel, such as the one García Ramón (2007b: 98) proposes for Thessalian. The figures of the chapter, although scarce, point in that direction: single sigma appears in ten of the thirteen inquiries with πρᾱσσω and in only nine of the thirty with a future of εἰμί, a contrast that is not repeated in the rest of the corpus.`}>Para Méndez Dosuna (2018b: 42), la mayoría de estas grafías son simplificaciones gráficas, aunque no descarta una degeminación real tras vocal larga, como la que García Ramón (2007b: 98) propone para el tesalio. Las cifras del capítulo, aunque escasas, apuntan en esa dirección: la sigma simple aparece en diez de las trece consultas con πρᾱσσω y solo en nueve de las treinta con un futuro de εἰμί, un contraste que no se repite en el resto del corpus.</P>
          </Card>
        </Sec>
      </>}
      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones del dórico general", "The General Doric inscriptions")} sub={tr("Agrupadas por siglos, con el texto de la edición, la datación y la certeza (las dos de la Magna Grecia llevan la etiqueta); cada grupo se despliega al pulsarlo", "Grouped by century, with the text of the edition, the date and the certainty (the two from Magna Graecia are labelled); each group expands when clicked")}>
          <Anexo load={ANEXOS.doricoGeneral} color={DOR} comun="Dórico general" />
        </Sec>
      )}
    </ChapterLayout>
  );
}
