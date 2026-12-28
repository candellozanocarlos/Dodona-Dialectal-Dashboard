// Capítulo: el dórico en las laminillas oraculares de Dodona. Se organiza en subsecciones
// (SUBSECCIONES_DOR): dórico general (DoricoGeneral.jsx), dórico noroccidental (DoricoNO.jsx) y doris severior.
import { useState } from "react";
import { T, tr } from "../i18n/index.js";
import { C, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, TOTAL_SEV, miles, pct } from "../data/corpus.js";
import {
  ALF_SEV_PIE, CHRONO_DETAIL_SEV, DIAGNOSTIC_FORMS_SEV, EXCLUDED_SEV, FILIACION_SEV, GROUP_BARS_SEV, INSCRIPCIONES_SEV,
  LITERARY_SOURCES_SEV, MG_LIGHT, POLITICAL_LINKS_SEV, SEV_BY_ID, SEV_GROUPS, SEV_NO_EXCLUYE_MEDIA, SUBSECCIONES_DOR,
  THEMES_SEV, TOPONYMS_EXCLUDED_SEV, TOPONYMS_SEV, TOPONYM_BARS_SEV, TOPONYM_MENTIONS_SEV, VOWEL_SYSTEMS_SEV, VOWEL_VARIETIES_SEV,
} from "../data/dorico.js";
import { fmtDvc, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, DonutLegend, Temas } from "../components/charts.jsx";
import { DvcLabel, Ref } from "../components/Inscriptions.jsx";
import MagnaGraeciaMap from "../components/maps/MagnaGraeciaMap.jsx";
import DoricoGeneral from "./DoricoGeneral.jsx";
import DoricoNO from "./DoricoNO.jsx";
import { Card, ChapterLayout, EventTable, GreekBlock, Sec, SectionNav, Select, SourceList, Stat, Stats, SubNav, Table } from "../components/ui.jsx";
import { Anexo } from "../components/Anexo.jsx";
import { ANEXOS } from "../data/anexos/index.js";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { ADSCRIPCION_SEV } from "../data/adscripcion.js";

const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y topónimos", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Δ" },
  { id: "vowels", l: "Vocalismo", i: "Ω" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and toponyms", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Δ" },
  { id: "vowels", l: "Vocalism", i: "Ω" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);

// Formas del corpus citadas de manera aislada (marcadas {{…}} en los textos):
// con true se muestran sin acentos ni espíritus (se conservan macrones, puntos
// subscritos, diéresis e iota suscrita); con false, tal como figuran en el capítulo.
const FORMAS_SIN_DIACRITICOS = false;
const quitarDiacriticos = (s) => String(s).normalize("NFD").replace(/[\u0300\u0301\u0313\u0314\u0342\u0343]/g, "").normalize("NFC");
const sevForm = (f) => FORMAS_SIN_DIACRITICOS ? quitarDiacriticos(f) : f;
const renderSev = (text) => renderDesc(String(T(text) ?? "").replace(/\{\{(.+?)\}\}/g, (_, f) => sevForm(f)));

const Btn = ({ active, onClick, children }) => (
  <button onClick={onClick} aria-pressed={active} style={{
    background: active ? fade(C.severior, 0.14) : "transparent", border: `1px solid ${active ? fade(C.severior, 0.3) : C.border}`,
    borderRadius: 7, padding: "5px 12px", color: active ? C.severiorDeep : C.muted, fontSize: 12, fontWeight: active ? 600 : 400 }}>
    {children}
  </button>
);

// Texto íntegro de una inscripción severior con su comentario.
const SevInscriptionPanel = ({ id, onClose }) => {
  const ins = SEV_BY_ID[id];
  const g = SEV_GROUPS.find((x) => x.id === ins.group);
  return (
    <div style={{ marginTop: 10, background: "rgba(60,50,30,0.04)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 18px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 6 }}>
        <span style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.severiorDeep }}>
          {renderDesc(fmtDvc(ins.id))}
          <span style={{ fontFamily: "var(--fb)", fontWeight: 400, fontSize: 11.5, color: C.muted, marginLeft: 8 }}>({T(ins.date)})</span>
        </span>
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: fade(g.color, 0.12),
            color: g.color, border: `1px solid ${fade(g.color, 0.27)}` }}>{tr("Grupo", "Group")} {g.id})</span>
          {ins.autopsia && <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, color: C.terra,
            background: fade(C.terra, 0.08), border: `1px solid ${fade(C.terra, 0.2)}` }}>{tr("Autopsia", "Autopsy")} {ins.autopsia}</span>}
          <button onClick={onClose} aria-label={tr("Cerrar", "Close")} style={{ color: C.dim, fontSize: 16, padding: "0 4px" }}>×</button>
        </span>
      </div>
      <pre lang="grc" className="greek-inscription" style={{ margin: "10px 0", fontSize: 15, lineHeight: 1.85, color: C.heading, whiteSpace: "pre-wrap" }}>
        {renderGreekText(ins.text)}
      </pre>
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 8 }}>
        {ins.forms.map((f) => (
          <span key={f} className="greek" style={{ fontSize: 13, padding: "1px 8px", borderRadius: 4, background: fade(C.severior, 0.09),
            color: C.severiorDeep, border: `1px solid ${fade(C.severior, 0.2)}` }}>{renderGreekText(sevForm(f))}</span>
        ))}
        <span style={{ fontSize: 10.5, color: C.dim, alignSelf: "center" }}>
          {T(ins.tema)} · {ins.alf === "Reformado / Desconocido" ? tr("alfabeto reformado o no identificado", "reformed or unidentified alphabet") : tr("alfabeto de Magna Grecia / Sicilia", "alphabet of Magna Graecia / Sicily")}
        </span>
      </div>
      <p style={PROSE}>{renderSev(ins.note)}</p>
      {ins.refs && <p style={{ ...PROSE, fontSize: 11, color: C.dim, marginTop: 6 }}>{renderDesc(ins.refs)}</p>}
    </div>
  );
};

export default function Dorico({ switcher }) {
  const [sub, setSub] = useState("general");
  const [tab, setTab] = useState("context");
  const [perfil, setPerfil] = useState("cifras");   // subpestaña de Perfil dialectal
  const [selGroup, setSelGroup] = useState(null);
  const [clickedId, setClickedId] = useState(null);
  const [selPlace, setSelPlace] = useState(null);
  const [anillo, setAnillo] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("todas");

  const nSigloIV = INSCRIPCIONES_SEV.filter((i) => i.period.includes("s. IV") && !i.period.includes("–")).length;
  const totalMenciones = TOPONYM_MENTIONS_SEV.length;
  const segMenciones = TOPONYM_MENTIONS_SEV.filter((m) => m.certain).length;
  const nEtnonimos = TOPONYM_MENTIONS_SEV.filter((m) => m.type === "etnónimo").length;
  const place = TOPONYMS_SEV.find((t) => t.id === selPlace);
  const filteredMentions = TOPONYM_MENTIONS_SEV.filter((m) =>
    mentionFilter === "todas" ? true : mentionFilter === "dudosas" ? !m.certain : m.type === mentionFilter);

  const subnav = <SectionNav label={tr("Dialectos dóricos", "Doric dialects")} items={SUBSECCIONES_DOR} value={sub} onChange={setSub} tint={C.severior} />;

  if (sub === "general") return <DoricoGeneral switcher={switcher} subnav={subnav} />;
  if (sub === "noroccidental") return <DoricoNO switcher={switcher} subnav={subnav} />;

  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={C.severior} accent={[C.terra, C.severior, C.blue, C.green]}
      title={tr(<>La <em style={{ fontWeight: 700, color: C.severior }}>Doris severior</em> en las laminillas oraculares de Dodona</>, <>The <em style={{ fontWeight: 700, color: C.severior }}>Doris severior</em> in the oracular lamellae of Dodona</>)}
      subtitle={tr("Dórico de la Magna Grecia · Un único rasgo diagnóstico: ⟨Η⟩ y ⟨Ω⟩ en las vocales medias largas secundarias", "Doric of Magna Graecia · A single diagnostic feature: ⟨Η⟩ and ⟨Ω⟩ for the secondary long mid vowels")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_SEV)} sub={tr("ss. V–III a.C.", "5th–3rd c. BC")} accent={C.severior} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_SEV)}%`, `${pct(TOTAL_SEV)}%`)} sub={tr(`${TOTAL_SEV} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_SEV} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Rasgo diagnóstico", "Diagnostic feature")} value="1" sub={tr("vocalismo severior", "severior vocalism")} accent={C.blue} />
        <Stat label={tr("Menciones occidentales", "Western mentions")} value={String(totalMenciones)} sub={tr(`${TOPONYMS_SEV.length} nombres, ${segMenciones} seguras`, `${TOPONYMS_SEV.length} names, ${segMenciones} secure`)} accent={C.severiorDeep} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("Magna Grecia y Dodona", "Magna Graecia and Dodona")} sub={tr("Una franja de mar que funcionó como puente entre el Epiro y Occidente", "A strip of sea that served as a bridge between Epirus and the West")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 }}>
              {tr(<>Situado en el extremo noroccidental de la Hélade, frente a la costa itálica, el Epiro miraba de forma natural hacia el
              mar Jónico y el Adriático, cuyo punto más angosto, el estrecho de Otranto, separa apenas unos setenta kilómetros las dos
              orillas. Lejos de constituir una barrera, esa franja de mar funcionó como un puente para el tránsito de personas y
              mercancías entre la Grecia continental y las colonias de la Italia meridional y de Sicilia (Lombardo 2017: 113;
              Giannakis 2024b: 97-98). La imagen de un Epiro aislado y periférico ha sido revisada (Castiglioni 2016: 113-114;
              Chapinal-Heras 2021: 24-25): el territorio estuvo en contacto continuado primero con las <i>poleis</i> del noroeste, como
              Acarnania, Ambracia o Corfú, y con las colonias del norte, como Apolonia y Epidamno, y después, a través de esas escalas,
              con Occidente. Las tumbas de Liatovouni, con ajuares de procedencia macedonia e itálica, y la cerámica de estilos
              diversos de Mavromandilia, muy cerca del santuario, confirman ese cuadro para época arcaica.</>, <>Lying at the north-western edge of Hellas, opposite the Italian coast, Epirus looked naturally towards the Ionian Sea
              and the Adriatic, whose narrowest point, the Strait of Otranto, leaves barely seventy kilometres between the two shores.
              Far from being a barrier, this strip of sea served as a bridge for the movement of people and goods between mainland
              Greece and the colonies of southern Italy and Sicily (Lombardo 2017: 113; Giannakis 2024b: 97-98). The picture of an
              isolated and peripheral Epirus has been revised (Castiglioni 2016: 113-114; Chapinal-Heras 2021: 24-25): the region was in
              continuous contact, first with the <i>poleis</i> of the north-west, such as Acarnania, Ambracia or Corfu, and with the
              northern colonies, such as Apollonia and Epidamnus, and then, through these stopovers, with the West. The tombs of
              Liatovouni, with grave goods of Macedonian and Italic origin, and the pottery of diverse styles from Mavromandilia, very
              close to the sanctuary, confirm this picture for the Archaic period.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Una variedad dialectal compartida", "A shared dialect variety")} sub={tr("Por qué el vocalismo identifica a un consultante foráneo, pero no su región", "Why the vocalism identifies a foreign inquirer, but not their region")}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
            <Card accent={C.severior}>
              <p style={PROSE}>
                {tr(<>Los dialectos dóricos del corpus se reparten entre el dórico <i>sensu lato</i>, mayoritario, y el noroccidental, propio del
                Epiro y de las regiones colindantes, ambos de vocalismo <i>mitior</i> (Filos 2018a: 241-242). Frente a ese fondo, un grupo
                reducido de inscripciones presenta el vocalismo de la <b style={{ color: C.severior }}><i>Doris severior</i></b>: las vocales medias
                largas secundarias conservaron el grado de apertura de las heredadas y se notaron con ⟨Η⟩ y ⟨Ω⟩, no con ⟨ΕΙ⟩ y ⟨ΟΥ⟩
                (Bartoněk 2015: 144-146).</>, <>The Doric dialects of the corpus are divided between Doric <i>sensu lato</i>, the majority, and Northwest Doric, proper
                to Epirus and the neighbouring regions, both with <i>mitior</i> vocalism (Filos 2018a: 241-242). Against this background,
                a small group of inscriptions shows the vocalism of the <b style={{ color: C.severior }}><i>Doris severior</i></b>: the
                secondary long mid vowels kept the degree of aperture of the inherited ones and were written ⟨Η⟩ and ⟨Ω⟩, not ⟨ΕΙ⟩ and
                ⟨ΟΥ⟩ (Bartoněk 2015: 144-146).</>)}
              </p>
            </Card>
            <Card accent={C.amber}>
              <p style={PROSE}>
                {tr(<>El severior no es propio de una sola región: lo comparten Laconia y Mesenia, Cirene, la Élide, el cretense clásico y, en
                Occidente, Tarento, Heraclea, Locros Epicefirios y las fundaciones aqueas (Buck 1955: §25; Del Barrio Vega 1998: 258;
                2006: 20); el dórico de Sicilia, en cambio, es <i>mitior</i>. Basta, por tanto, para reconocer a un consultante dórico
                foráneo, pero solo un dato adicional (topónimo, antropónimo, alfabeto epicórico o léxico regional) permite afinar su
                procedencia. De esas áreas, solo la Magna Grecia está documentada con seguridad en Dodona y forma un bloque coherente;
                Laconia y la Élide se tratan entre los otros dialectos.</>, <>The severior is not confined to a single region: it is shared by Laconia and Messenia, Cyrene, Elis, classical Cretan
                and, in the West, Taras, Heraclea, Epizephyrian Locri and the Achaean foundations (Buck 1955: §25; Del Barrio Vega 1998:
                258; 2006: 20); the Doric of Sicily, by contrast, is <i>mitior</i>. It is therefore enough to recognize a foreign Doric
                inquirer, but only an additional piece of evidence (a toponym, a personal name, an epichoric alphabet or regional
                vocabulary) allows their provenance to be narrowed down. Of these areas, only Magna Graecia is securely attested at
                Dodona and forms a coherent block; Laconia and Elis are dealt with among the other dialects.</>)}
              </p>
            </Card>
            <Card accent={C.blue}>
              <p style={PROSE}>
                {tr(<>El vínculo suele explicarse por la colonización, en la medida en que las nuevas fundaciones reproducían el dialecto de sus
                metrópolis (Giannakis 2024b: 103). Pero en Occidente el vocalismo no sigue la filiación colonial: Locros Epicefirios es
                severior frente al <i>mitior</i> de la Lócride, como las colonias aqueas de Crotona, Metaponto, Síbaris y Posidonia frente a
                Acaya. Lo más verosímil es que su severior sea una innovación debida al influjo de las colonias laconias vecinas,
                Tarento y Heraclea (Méndez Dosuna 1991: 34): el rasgo apunta al Occidente dórico en su conjunto antes que a una metrópoli.</>, <>The link is usually explained by colonization, in so far as the new foundations reproduced the dialect of their mother
                cities (Giannakis 2024b: 103). In the West, however, vocalism does not follow colonial filiation: Epizephyrian Locri is
                severior, as against the <i>mitior</i> of Locris, and so are the Achaean colonies of Croton, Metapontum, Sybaris and
                Posidonia, as against Achaea. The most likely explanation is that their severior is an innovation due to the influence of
                the neighbouring Laconian colonies, Taras and Heraclea (Méndez Dosuna 1991: 34): the feature points to the Doric West as a
                whole rather than to a mother city.</>)}
              </p>
            </Card>
          </div>
        </Sec>

        <Sec title={tr("Testimonios literarios", "Literary evidence")} sub={tr("Dodona como escala, real o simbólica, en el paso hacia Occidente", "Dodona as a stopover, real or symbolic, on the way to the West")}>
          <SourceList sources={LITERARY_SOURCES_SEV} color={C.severior}
            conclusion={tr("En conjunto, estos testimonios muestran que en época helenística y romana existía una tradición consolidada que hacía de Dodona una escala obligada, real o simbólica, en el paso hacia Occidente.", "Taken together, these testimonies show that in the Hellenistic and Roman periods there was an established tradition that made Dodona an obligatory stopover, real or symbolic, on the way to the West.")} />
        </Sec>

        <Sec title={tr("Contexto político", "Political context")} sub={tr("De Dionisio I a Pirro: la casa molosa y el Occidente dórico", "From Dionysius I to Pyrrhus: the Molossian royal house and the Doric West")}>
          <EventTable rows={POLITICAL_LINKS_SEV} color={C.severiorDeep} />
          <Card style={{ marginTop: 12 }}>
            <p style={PROSE}>
              {tr(<>El grueso del material severior del corpus es anterior a estas campañas y se concentra en el s. IV a.C., de modo que la
              intervención de Pirro no explica la presencia de consultantes occidentales en el santuario, sino que corona una relación
              ya consolidada. El estudio sistemático de esta conexión arranca con Vokotopoulou (1992), la primera en documentarla sobre
              base epigráfica, con un material entonces inédito en su mayor parte; la publicación íntegra del corpus en 2013 permite
              sustituir las impresiones de conjunto por un recuento verificable.</>, <>The bulk of the severior material in the corpus predates these campaigns and is concentrated in the 4th c. BC, so that
              Pyrrhus' intervention does not explain the presence of western inquirers at the sanctuary, but crowns a relationship that
              was already well established. The systematic study of this connection begins with Vokotopoulou (1992), the first to
              document it on an epigraphic basis, with material that was then for the most part unpublished; the full publication of
              the corpus in 2013 makes it possible to replace general impressions with a verifiable count.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Tres indicios del alcance occidental", "Three indications of the western reach")} sub={tr("Ninguno de ellos permite, por sí solo, adscribir una consulta a un dialecto", "None of them, on its own, allows an inquiry to be ascribed to a dialect")}>
          <Stats>
            <Stat label={tr("Literario e histórico", "Literary and historical")} value={String(LITERARY_SOURCES_SEV.length + POLITICAL_LINKS_SEV.length)} sub={tr("testimonios y vínculos", "testimonies and links")} accent={C.amber} />
            <Stat label={tr("Toponímico", "Toponymic")} value={String(totalMenciones)} sub={tr(`menciones de ${TOPONYMS_SEV.length} nombres`, `mentions of ${TOPONYMS_SEV.length} names`)} accent={C.severior} />
            <Stat label={tr("Gráfico", "Graphic")} value="17" sub={tr("laminillas, al menos, en alfabeto ítalo-dórico o siciliano", "lamellae, at least, in an Italo-Doric or Sicilian alphabet")} accent={C.blue} />
          </Stats>
          <Card>
            <p style={PROSE}>
              {tr(<>Un topónimo puede figurar en la pregunta de un consultante ajeno a la ciudad mencionada, y el alfabeto epicórico, aunque
              remite de forma inequívoca a un área (signo Ͱ para la aspiración y gamma en forma de C; <i>LSAG</i>²: 183), informa sobre la
              tradición gráfica del texto y no sobre la variedad del consultante. A esas dieciocho laminillas se suma{" "}
              <Ref src="DVC" id="312B" />, atribuida a Sicilia por el término {renderGreekText(sevForm("γάναν"))} (át. γυνή). El criterio
              que organiza la tesis es el dialectal y, en este caso, se reduce a un rasgo único: la Magna Grecia es el marco del capítulo
              porque ninguna otra región de habla severior reúne en Dodona tradición literaria, nómina toponímica y repertorio alfabético propio.</>, <>A toponym may appear in the question of an inquirer unconnected with the city mentioned, and the epichoric alphabet,
              although it points unambiguously to an area (the sign Ͱ for aspiration and <i>gamma</i> in the shape of C; <i>LSAG</i>²: 183),
              tells us about the graphic tradition of the text and not about the variety of the inquirer. To these eighteen lamellae
              must be added{" "}<Ref src="DVC" id="312B" />, ascribed to Sicily on the strength of the term {renderGreekText(sevForm("γάναν"))}
              (Att. γυνή). The criterion that structures the thesis is the dialectal one and, in this case, it comes down to a single
              feature: Magna Graecia frames the chapter because no other severior-speaking region combines at Dodona a literary
              tradition, a set of toponyms and an alphabetic repertoire of its own.</>)}
            </p>
          </Card>
        </Sec>
      </>}

      {tab === "map" && <>
        <Sec title={tr("Topónimos y etnónimos occidentales en el corpus", "Western toponyms and ethnics in the corpus")}
          sub={tr(`${TOPONYMS_SEV.length} nombres en ${totalMenciones} menciones: la nómina occidental es la más rica de todas las regiones representadas`, `${TOPONYMS_SEV.length} names in ${totalMenciones} mentions: the western list is the richest of all the regions represented`)}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginBottom: 8 }}>
            <Btn active={!anillo} onClick={() => setAnillo(false)}>{tr("Total de menciones", "All mentions")}</Btn>
            <Btn active={anillo} onClick={() => setAnillo(true)}>{tr("Seguras frente a dudosas", "Secure versus uncertain")}</Btn>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <MagnaGraeciaMap selected={selPlace} onSelect={setSelPlace} anillo={anillo} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              {!place && (
                <Card>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <p style={PROSE}>
                    {tr(<>El reparto es equilibrado y ningún centro destaca con claridad: encabezan la lista Heraclea, Crotona y Turios, con tres
                    menciones cada una, aunque Turios solo alcanza esa cifra con una mención dudosa.</>, <>The distribution is balanced and no centre clearly stands out: Heraclea, Croton and Thurii head the list, with three
                    mentions each, although Thurii reaches that figure only with an uncertain mention.</>)}
                  </p>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Seguras", "Secure")} value={String(segMenciones)} accent={C.severior} />
                    <Stat label={tr("Dudosas", "Uncertain")} value={String(totalMenciones - segMenciones)} accent={MG_LIGHT} />
                  </Stats>
                </Card>
              )}
              {place && (
                <Card accent={place.seg ? C.severior : MG_LIGHT}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                    <div>
                      <span style={{ fontFamily: "var(--fh)", fontSize: 19, fontWeight: 700, color: C.severiorDeep }}>{T(place.name)}</span>
                      <span style={{ fontStyle: "italic", color: C.muted, marginLeft: 8, fontSize: 14 }}>{renderGreekText(place.greek)}</span>
                    </div>
                    <button onClick={() => setSelPlace(null)} aria-label={tr("Cerrar", "Close")} style={{ color: C.dim, fontSize: 18 }}>×</button>
                  </div>
                  {place.filiacion && <div style={{ fontSize: 11, color: C.dim, margin: "2px 0 10px" }}>{T(place.filiacion)}</div>}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "10px 0" }}>
                    {place.mentions.map((m) => (
                      <div key={m.ref + m.type} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, padding: "7px 10px", borderRadius: 6,
                        background: m.certain ? fade(C.severior, 0.07) : "rgba(120,90,40,0.04)",
                        border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? fade(C.severior, 0.25) : C.border}` }}>
                        <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(m.ref))}</span>
                        <span style={{ fontSize: 9.5, color: m.certain ? C.severior : C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>
                          {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>
                        <span className="greek" style={{ fontSize: 14, color: C.severiorDeep }}>{renderGreekText(sevForm(m.form))}</span>
                        <span style={{ fontSize: 10.5, color: C.muted, fontStyle: "italic" }}>{T(m.type)}</span>
                        <span style={{ fontSize: 10.5, color: C.dim, gridColumn: "1 / -1" }}>{T(m.date)}</span>
                      </div>
                    ))}
                  </div>
                  <p style={{ ...PROSE, fontSize: 12 }}>{renderSev(place.note)}</p>
                </Card>
              )}
            </div>
          </div>
        </Sec>

        <Sec title={tr("Menciones por lugar", "Mentions by place")} sub={tr(`Menciones seguras frente a restituidas o dudosas (n = ${totalMenciones})`, `Secure versus restored or uncertain mentions (n = ${totalMenciones})`)}>
          <Bars horizontal data={TOPONYM_BARS_SEV} keys={["seguras", "dudosas"]} height={450} left={100} maxValue={3} unit={tr("menciones", "mentions")}
            colors={{ seguras: C.severior, dudosas: MG_LIGHT }} labels={tr({ seguras: "Mención segura", dudosas: "Mención restituida o dudosa" }, { seguras: "Secure mention", dudosas: "Restored or uncertain mention" })} />
          <Card style={{ marginTop: 8 }}>
            <p style={PROSE}>
              {tr(<>Con dos menciones figuran Tarento, Siracusa, Mesina y Regio, estas dos últimas solo con menciones restituidas o discutidas;
              con una sola mención segura, Metaponto, Síbaris, Hergetio, Hiponio y la propia Sicilia. Si bien los topónimos no denotan
              por sí solos el origen de los consultantes, sí prueban el radio de acción del oráculo, y los etnónimos lo señalan además de forma directa.</>, <>Taras, Syracuse, Messana and Rhegium appear with two mentions, the last two only with restored or disputed mentions;
              with a single secure mention, Metapontum, Sybaris, Hergetium, Hipponium and Sicily itself. Although the toponyms do not
              by themselves denote the origin of the inquirers, they do prove the range of the oracle, and the ethnics point to that
              origin directly as well.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Las menciones, una a una", "The mentions one by one")}
          sub={tr(`${totalMenciones - nEtnonimos} topónimos y ${nEtnonimos} etnónimos; los topónimos aparecen en consultas privadas, casi siempre como destino de un viaje o de un traslado, y los etnónimos identifican a una comunidad o a una persona`, `${totalMenciones - nEtnonimos} toponyms and ${nEtnonimos} ethnics; the toponyms appear in private inquiries, almost always as the destination of a journey or a move, and the ethnics identify a community or a person`)}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
            {tr([["todas", "Todas"], ["topónimo", "Topónimos"], ["etnónimo", "Etnónimos"], ["dudosas", "Dudosas"]], [["todas", "All"], ["topónimo", "Toponyms"], ["etnónimo", "Ethnics"], ["dudosas", "Uncertain"]]).map(([k, l]) => (
              <Btn key={k} active={mentionFilter === k} onClick={() => setMentionFilter(k)}>{l}</Btn>
            ))}
          </div>
          <Table rowHeader={0} color={C.severior} head={tr(["Lugar", "Forma", "Inscripción", "Datación", "Tipo", "Certeza"], ["Place", "Form", "Inscription", "Date", "Type", "Certainty"])}
            rows={filteredMentions.map((m) => [
              <span style={{ fontFamily: "var(--fh)", fontWeight: 600, color: C.heading }}>{T(m.place)}</span>,
              <span className="greek" style={{ fontSize: 14, color: C.severiorDeep }}>{renderGreekText(sevForm(m.form))}</span>,
              <span style={{ whiteSpace: "nowrap" }}>{renderDesc(fmtDvc(m.ref))}</span>,
              <span style={{ color: C.dim, fontSize: 11.5 }}>{T(m.date)}</span>,
              <span style={{ color: C.muted, fontStyle: "italic" }}>{T(m.type)}</span>,
              <span style={{ padding: "1px 7px", borderRadius: 4, fontSize: 10, fontWeight: 700, background: m.certain ? C.severior : "transparent",
                color: m.certain ? "#fff" : C.muted, border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? C.severior : C.dim}` }}>
                {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>,
            ])} />
        </Sec>

        <Sec title={tr("Fuera del recuento", "Excluded from the count")} sub={tr("Menciones descartadas por tratarse de antropónimos, teónimos o lecturas insostenibles", "Mentions discarded because they are personal names, theonyms or untenable readings")}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
            {TOPONYMS_EXCLUDED_SEV.map((e) => (
              <Card key={e.ref}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(e.ref))}</span>
                  <span className="greek" style={{ fontSize: 14, color: C.muted, textDecoration: "line-through", textDecorationColor: "rgba(120,90,40,0.35)" }}>
                    {renderGreekText(sevForm(e.form))}</span>
                </div>
                <p style={{ ...PROSE, fontSize: 11.5 }}>{renderSev(e.why)}</p>
              </Card>
            ))}
          </div>
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={C.severior} value={perfil} onChange={setPerfil} items={tr([
          ["cifras", <>La <i>Doris severior</i> en números</>, "inscripciones, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", "el vocalismo severior y la matriz inscripción × criterio"],
        ], [
          ["cifras", <>The <i>Doris severior</i> in numbers</>, "inscriptions, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", "the severior vocalism and the inscription × criterion matrix"],
        ])} />
        {perfil === "cifras" && <>
        <Sec title={tr("Las inscripciones del capítulo", "The inscriptions of the chapter")} sub={tr(`${TOTAL_SEV} inscripciones, el ${pct(TOTAL_SEV)}% del corpus dialectal, junto al beocio`, `${TOTAL_SEV} inscriptions, ${pct(TOTAL_SEV)}% of the dialect corpus, level with Boeotian`)}>
          <Stats>
            <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_SEV)} sub={tr("con vocalismo severior", "with severior vocalism")} accent={C.severior} />
            <Stat label={tr("Del s. IV a.C.", "From the 4th c. BC")} value={String(nSigloIV)} sub={tr(`de ${TOTAL_SEV}`, `of ${TOTAL_SEV}`)} accent={C.amber} />
            <Stat label={tr("Menciones de centros del área", "Mentions of centres in the area")} value={tr(`${FILIACION_SEV.severior} de ${FILIACION_SEV.total}`, `${FILIACION_SEV.severior} of ${FILIACION_SEV.total}`)} sub={tr("entre las de filiación colonial conocida", "among those of known colonial filiation")} accent={C.blue} />
            <Stat label={tr("Alfabeto ítalo-dórico", "Italo-Doric alphabet")} value="4" sub="I.Dodone DVC 1432, 2367, 2409A · I.Dodone Lhôte 5" accent={C.severiorDeep} />
          </Stats>
          <Card>
            <p style={PROSE}>
              {tr(<>La cifra supone una ampliación considerable del cuadro disponible, puesto que Tselikas (2018: 258-259) solo reconocía
              como severior dos consultas, I.Dodone DVC 1432 y 2409A. La escasez contrasta con la nómina toponímica occidental, la más
              rica del corpus, pero se atenúa si se atiende a la filiación colonial de las <i>poleis</i> mencionadas: si bien solo
              Tarento y Heraclea son fundaciones laconias, también las colonias aqueas de Crotona, Metaponto y Síbaris, y la locria
              Locros Epicefirios (de la que Hiponio es colonia), presentan vocalismo severior, de modo que la mayor parte de los centros
              itálicos citados pertenece al área del rasgo ({FILIACION_SEV.severior} de las {FILIACION_SEV.total} menciones de filiación
              conocida). Queda fuera sobre todo Sicilia, de vocalismo <i>mitior</i> ({FILIACION_SEV.mitior} menciones de Siracusa), junto
              con Regio y Mesina ({FILIACION_SEV.calcidica}), que recibieron primero colonos calcídicos de Eubea y después refugiados
              mesenios, cuyo dialecto no llegó a sobrevivir (Str. VI, 1, 6; Bartoněk 2015: 128); Turios, fundación panhelénica, aporta
              las {FILIACION_SEV.panhelenica} restantes.</>, <>The figure considerably enlarges the picture available, since Tselikas (2018: 258-259) recognized only two inquiries
              as severior, I.Dodone DVC 1432 and 2409A. Their scarcity contrasts with the western list of toponyms, the richest in the
              corpus, but becomes less striking if the colonial filiation of the <i>poleis</i> mentioned is taken into account: although
              only Taras and Heraclea are Laconian foundations, the Achaean colonies of Croton, Metapontum and Sybaris and the Locrian
              foundation of Epizephyrian Locri (of which Hipponium is a colony) also have severior vocalism, so that most of the Italian
              centres cited belong to the area of the feature ({FILIACION_SEV.severior} of the {FILIACION_SEV.total} mentions of known
              filiation). The main exception is Sicily, with <i>mitior</i> vocalism ({FILIACION_SEV.mitior} mentions of Syracuse),
              together with Rhegium and Messana ({FILIACION_SEV.calcidica}), which received first Chalcidian settlers from Euboea and
              later Messenian refugees, whose dialect did not survive (Str. VI, 1, 6; Bartoněk 2015: 128); Thurii, a Panhellenic
              foundation, accounts for the remaining {FILIACION_SEV.panhelenica}.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
          <AdscripcionTable data={ADSCRIPCION_SEV} color={C.severior} />
        </Sec>

        <Sec title={tr(<><i>Doris severior</i> en contexto</>, <>The <i>Doris severior</i> in context</>)} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Doris severior" height={300} left={200} />
        </Sec>

        <Sec title={tr("Distribución cronológica", "Chronological distribution")}
          sub={tr(`El grueso del material se concentra en el s. IV a.C. (${nSigloIV} de ${TOTAL_SEV}); el único testimonio posterior es I.Dodone DVC 3842`, `The bulk of the material is concentrated in the 4th c. BC (${nSigloIV} of ${TOTAL_SEV}); the only later testimony is I.Dodone DVC 3842`)}>
          <Bars data={CHRONO_DETAIL_SEV.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={280} rotate={-35} />
          <p style={{ ...PROSE, fontSize: 11.5, marginTop: 4 }}>
            {tr(<>Dos inscripciones del s. V (<Ref src="DVC" id="429B" /> y <Ref src="DVC" id="3354A" />), una de transición V-IV
            (<Ref src="DVC" id="268A" />), trece del s. IV, una de transición IV-III (<Ref src="Lhôte" id="5" />) y una de la primera
            mitad del s. III (<Ref src="DVC" id="3842" />), en una posición comparable a la del testimonio tardío aislado que cierra
            las series del beocio y del tesalio.</>, <>Two inscriptions from the 5th c. (<Ref src="DVC" id="429B" /> and <Ref src="DVC" id="3354A" />), one from the 5th–4th c.
            transition (<Ref src="DVC" id="268A" />), thirteen from the 4th c., one from the 4th–3rd c. transition (<Ref src="Lhôte" id="5" />)
            and one from the first half of the 3rd c. (<Ref src="DVC" id="3842" />), in a position comparable to that of the isolated late
            testimony that closes the Boeotian and Thessalian series.</>)}
          </p>
        </Sec>

        <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr(`Temas de consulta (n = ${TOTAL_SEV})`, `Subjects of inquiry (n = ${TOTAL_SEV})`)}>
          <Temas data={THEMES_SEV} color={C.severior} height={310} />
          <p style={{ ...PROSE, fontSize: 11.5, marginTop: 8 }}>
            {tr(<>Solo una de las dieciocho inscripciones (el 5,6%), <Ref src="DVC" id="212B" />, no ha podido clasificarse. Destacan las consultas
            relativas a la vida familiar o matrimonial, con cuatro testimonios, y las religiosas, con tres; la consulta pública de los tarentinos
            (<Ref src="Lhôte" id="5" />) es la única de tema político.</>, <>Only one of the eighteen inscriptions (5.6%), <Ref src="DVC" id="212B" />, could not be classified. Inquiries
            about family or married life, with four testimonies, and religious ones, with three, stand out; the public inquiry of the Tarentines
            (<Ref src="Lhôte" id="5" />) is the only one on a political subject.</>)}
          </p>
        </Sec>

        <Sec title={tr("Alfabeto", "Alphabet")}
          note={tr("El 77,8% de las inscripciones (14 de 18) emplean el alfabeto jónico reformado o un alfabeto que no puede identificarse. Las cuatro excepciones están escritas en alfabetos de la Magna Grecia y Sicilia: I.Dodone DVC 1432 e I.Dodone Lhôte 5, las dos únicas en las que el vocalismo severior se combina con un dato onomástico o toponímico inequívoco, e I.Dodone DVC 2367 y 2409A, con el signo de aspiración Ͱ propio de esa zona.", "In 77.8% of the inscriptions (14 of 18) the reformed Ionic alphabet or an alphabet that cannot be identified is used. The four exceptions are written in alphabets of Magna Graecia and Sicily: I.Dodone DVC 1432 and I.Dodone Lhôte 5, the only two in which the severior vocalism is combined with an unambiguous onomastic or toponymic datum, and I.Dodone DVC 2367 and 2409A, with the aspiration sign Ͱ characteristic of that area.")}>
          <DonutLegend data={ALF_SEV_PIE} height={220} valueColor={C.severior} />
        </Sec>

        </>}
        {perfil === "rasgos" && <>
        <Sec title={tr("Rasgo dialectal: el vocalismo severior", "Dialectal feature: the severior vocalism")}
          sub={tr("Único rasgo diagnóstico del conjunto; las dieciocho inscripciones se agrupan según la solidez del testimonio (§4.1.2)", "The only diagnostic feature of the group; the eighteen inscriptions are grouped according to the strength of the evidence (§4.1.2)")}>
          <Card style={{ marginBottom: 14, padding: "16px 20px" }}>
            <div style={{ fontFamily: "var(--fh)", fontSize: 17, fontWeight: 600, color: C.heading, marginBottom: 8 }}>
              {tr("Vocalismo severior: ⟨Η⟩ y ⟨Ω⟩ en las vocales medias largas secundarias", "Severior vocalism: ⟨Η⟩ and ⟨Ω⟩ for the secondary long mid vowels")}
            </div>
            <p style={PROSE}>
              {tr(<>Las vocales medias largas secundarias, surgidas de contracción y de los alargamientos compensatorios, conservan el grado
              de apertura de las heredadas, /ɛː/ y /ɔː/, y se notan con ⟨Η⟩ y ⟨Ω⟩, frente a los dígrafos ⟨ΕΙ⟩ y ⟨ΟΥ⟩ del <i>mitior</i>.
              A diferencia del tesalio y del beocio, este conjunto carece de morfología, sintaxis o léxico privativos: los demás rasgos
              que concurren con el vocalismo confirman la filiación dórica sin precisarla, y la adscripción de las dieciocho laminillas
              descansa por entero en este rasgo.</>, <>The secondary long mid vowels, which arose from contraction and compensatory lengthening, keep the degree of aperture of
              the inherited ones, /ɛː/ and /ɔː/, and are written ⟨Η⟩ and ⟨Ω⟩, as against the digraphs ⟨ΕΙ⟩ and ⟨ΟΥ⟩ of the <i>mitior</i>.
              Unlike Thessalian and Boeotian, this group has no morphology, syntax or vocabulary of its own: the other features that
              occur alongside the vocalism confirm the Doric affiliation without narrowing it down, and the ascription of the
              eighteen lamellae rests entirely on this feature.</>)}
            </p>
          </Card>

          <Bars horizontal data={GROUP_BARS_SEV} height={220} left={230} maxValue={8} />
          <p style={{ ...PROSE, fontSize: 11.5, margin: "4px 0 14px" }}>
            {tr(<>Las dieciocho laminillas no sostienen su adscripción con la misma fuerza, y esa desigualdad organiza la clasificación.</>, <>The eighteen lamellae do not support their ascription with equal strength, and this unevenness structures the classification.</>)}
          </p>

          <div style={{ marginBottom: 16 }}>
            <Select value={selGroup ?? ""} color={C.severior} label={tr("Grupo de solidez del testimonio", "Group by strength of the evidence")}
              onChange={(v) => { setSelGroup(v || null); setClickedId(null); }}>
              <option value="">{tr("Grupos de la clasificación", "Groups of the classification")}</option>
              {SEV_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.id}) {T(g.name)} ({g.n})</option>)}
            </Select>
          </div>

          {selGroup && (() => {
            const g = SEV_GROUPS.find((x) => x.id === selGroup);
            return (
              <Card style={{ padding: "18px 22px", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--fh)", fontSize: 28, fontWeight: 700, color: g.color, lineHeight: 1 }}>{g.id})</span>
                  <div style={{ flex: 1, minWidth: 200, fontFamily: "var(--fh)", fontSize: 16.5, fontWeight: 600, color: C.heading }}>{T(g.name)}</div>
                  <span style={{ fontFamily: "var(--fh)", fontSize: 22, fontWeight: 700, color: g.color }}>
                    {g.n} <span style={{ fontSize: 11, fontWeight: 400, color: C.muted }}>inscr.</span></span>
                </div>
                <p style={{ ...PROSE, marginBottom: 14 }}>{renderSev(g.desc)}</p>
                <div style={{ fontSize: 10, color: C.dim, marginBottom: 5, textTransform: "uppercase", letterSpacing: 1.2 }}>{tr("Inscripciones · el texto se abre al pulsar cada una", "Inscriptions · the text of each opens when clicked")}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {INSCRIPCIONES_SEV.filter((i) => i.group === g.id).map((ins) => {
                    const on = clickedId === ins.id;
                    return (
                      <button key={ins.id} onClick={() => setClickedId(on ? null : ins.id)} aria-pressed={on} style={{
                        background: fade(g.color, on ? 0.16 : 0.07), border: `1px ${g.id === "e" ? "dashed" : "solid"} ${on ? g.color : fade(g.color, 0.25)}`,
                        borderRadius: 6, padding: "6px 10px", fontSize: 11.5, color: on ? C.heading : C.muted, fontWeight: on ? 600 : 400, textAlign: "left" }}>
                        <DvcLabel dvc={ins.id} />
                        <span className="greek" style={{ display: "block", fontSize: 13, color: C.severiorDeep, marginTop: 1 }}>{renderGreekText(sevForm(ins.forms[0]))}</span>
                      </button>
                    );
                  })}
                </div>
                {clickedId && SEV_BY_ID[clickedId]?.group === g.id && <SevInscriptionPanel id={clickedId} onClose={() => setClickedId(null)} />}
              </Card>
            );
          })()}

          {!selGroup && (
            <div>
              <div style={{ fontSize: 10, color: C.dim, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1.2 }}>
                {tr("Solidez del testimonio, de mayor a menor · cada grupo se abre al pulsarlo", "Strength of the evidence, from greatest to least · each group opens when clicked")}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {SEV_GROUPS.map((g) => (
                  <button key={g.id} className="row-hover" onClick={() => setSelGroup(g.id)}
                    style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 8px", borderRadius: 6, textAlign: "left", width: "100%" }}>
                    <span style={{ width: 18, fontFamily: "var(--fh)", fontWeight: 700, color: g.color, flexShrink: 0 }}>{g.id})</span>
                    <span style={{ width: 210, fontSize: 12, color: C.text, flexShrink: 0 }}>{T(g.short)}</span>
                    <span style={{ flex: 1, display: "flex", gap: 3 }}>
                      {INSCRIPCIONES_SEV.filter((i) => i.group === g.id).map((i) => (
                        <span key={i.id} title={fmtDvc(i.id)} style={{ flex: `0 0 calc(${100 / TOTAL_SEV}% - 3px)`, height: 20, borderRadius: 3,
                          background: g.color, opacity: g.id === "e" ? 0.55 : 0.9,
                          backgroundImage: g.id === "e" ? "repeating-linear-gradient(135deg, rgba(255,255,255,0.35) 0 3px, transparent 3px 6px)" : "none" }} />
                      ))}
                    </span>
                    <span style={{ width: 22, textAlign: "right", fontFamily: "var(--fh)", fontWeight: 700, color: g.color }}>{g.n}</span>
                  </button>
                ))}
              </div>
              <p style={{ ...PROSE, fontSize: 11.5, marginTop: 10 }}>
                {tr(<>Cada bloque es una inscripción. Solo en las dos del grupo a) el texto declara la procedencia del consultante y permite
                precisar su origen siciliano y tarentino; las tres del grupo b) apuntan a un área, no a un lugar, y en las once restantes
                no cabe obtener mayor concreción regional.</>, <>Each block is an inscription. Only in the two of group a) does the text state the provenance of the inquirer, which
                allows a Sicilian and a Tarentine origin to be established; the three of group b) point to an area, not to a place, and
                for the remaining eleven no greater regional precision can be obtained.</>)}
              </p>
            </div>
          )}
        </Sec>

        <Sec title={tr("Matriz inscripción × criterio", "Inscription × criterion matrix")} sub={tr("Qué respalda cada adscripción, según los criterios de §4.1.1-4.1.3", "What supports each ascription, according to the criteria of §4.1.1-4.1.3")}
          note={tr("● criterio presente · ◐ vocalismo de lectura dudosa · ○ vocalismo que no permite descartar la Doris media. Indicio de área: rasgo que orienta hacia una región sin identificar una ciudad (signo Ͱ, onomástica suditálica, distribución de *-ονσ- > ⟨Ω⟩). Procedencia declarada: T = topónimo (Hergetio), E = etnónimo (tarentinos).", "● criterion present · ◐ vocalism of uncertain reading · ○ vocalism that does not rule out the Doris media. Area indication: a feature that points to a region without identifying a city (sign Ͱ, South Italian onomastics, distribution of *-ονσ- > ⟨Ω⟩). Stated provenance: T = toponym (Hergetium), E = ethnic (Tarentines).")}>
          <Table rowHeader={0} color={C.severior} head={tr(["Inscripción", "Grupo", "Vocalismo severior", "Excluye la Doris media", "Otros rasgos dóricos", "Alfabeto ítalo-dórico", "Indicio de área", "Procedencia"], ["Inscription", "Group", "Severior vocalism", "Rules out the Doris media", "Other Doric features", "Italo-Doric alphabet", "Area indication", "Provenance"])}
            rows={INSCRIPCIONES_SEV.map((ins) => {
              const g = SEV_GROUPS.find((x) => x.id === ins.group);
              const dot = (on, col = g.color) => on
                ? <span style={{ display: "inline-block", width: 11, height: 11, borderRadius: "50%", background: col }} />
                : <span style={{ color: C.dim }}>·</span>;
              return [
                <span style={{ whiteSpace: "nowrap", fontFamily: "var(--fh)" }}>{renderDesc(fmtDvc(ins.id))}</span>,
                <span style={{ padding: "0 7px", borderRadius: 8, background: g.color, color: "#fff", fontSize: 10.5, fontWeight: 700 }}>{g.id}</span>,
                ins.crit.voc === "s" ? dot(true) : <span title={tr("Lectura dudosa", "Uncertain reading")} style={{ display: "inline-block", width: 11, height: 11, borderRadius: "50%",
                  background: `linear-gradient(90deg, ${g.color} 50%, transparent 50%)`, border: `1px solid ${g.color}` }} />,
                ins.crit.media ? dot(true, C.blue) : <span title={tr("No permite descartar la Doris media", "Does not rule out the Doris media")} style={{ display: "inline-block", width: 11, height: 11,
                  borderRadius: "50%", border: `1.5px solid ${C.amber}` }} />,
                dot(ins.crit.dor, C.terra),
                dot(ins.crit.alf, C.blue),
                ins.crit.area ? <span title={T(ins.crit.area)} style={{ display: "inline-block", width: 11, height: 11, borderRadius: "50%", background: C.green }} /> : dot(false),
                <b style={{ color: C.severiorDeep }}>{ins.crit.proc === "topónimo" ? "T" : ins.crit.proc === "etnónimo" ? "E" : <span style={{ color: C.dim, fontWeight: 400 }}>·</span>}</b>,
              ];
            })} />
        </Sec>
        </>}
      </>}

      {tab === "vowels" && <>
        <Sec title={tr("Severior, media y mitior", "Severior, media and mitior")} sub={tr("Tratamiento de las vocales medias largas en los tres tipos de vocalismo dórico", "Treatment of the long mid vowels in the three types of Doric vocalism")}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12.5, minWidth: 560 }}>
              <thead><tr style={{ borderBottom: `2px solid ${C.border}` }}>
                <th style={{ padding: "9px 10px", textAlign: "left", fontFamily: "var(--fh)", color: C.heading, fontWeight: 600 }}>{tr("Origen de la vocal", "Origin of the vowel")}</th>
                {VOWEL_VARIETIES_SEV.map((v) => (
                  <th key={v.id} style={{ padding: "9px 10px", textAlign: "center", fontFamily: "var(--fh)", color: v.color, fontWeight: 700 }}>{T(v.name)}</th>
                ))}
              </tr></thead>
              <tbody>{VOWEL_SYSTEMS_SEV.map((r, i) => (
                <tr key={r.proc} style={{ borderBottom: "1px solid rgba(120,90,40,0.08)", background: i === 0 ? "rgba(120,90,40,0.04)" : "transparent" }}>
                  <td style={{ padding: "8px 10px", color: C.heading, background: C.thHead, boxShadow: `inset 3px 0 0 ${fade(C.severior, 0.55)}` }}>{T(r.proc)}</td>
                  {["sev", "media", "mit"].map((k) => {
                    const open = r[k] === "open";
                    return (
                      <td key={k} style={{ padding: "8px 10px", textAlign: "center" }}>
                        <span style={{ display: "inline-block", minWidth: 92, padding: "3px 8px", borderRadius: 5, fontFamily: "var(--fg)", fontSize: 14,
                          background: open ? fade(C.severior, 0.12) : fade(C.green, 0.1), color: open ? C.severiorDeep : C.green,
                          border: `1px solid ${open ? fade(C.severior, 0.25) : fade(C.green, 0.25)}` }}>{open ? "⟨Η⟩ ⟨Ω⟩" : "⟨ΕΙ⟩ ⟨ΟΥ⟩"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10, marginTop: 14 }}>
            {VOWEL_VARIETIES_SEV.map((v) => (
              <Card key={v.id} accent={v.color}>
                <div style={{ fontFamily: "var(--fh)", fontWeight: 700, color: v.color, marginBottom: 4 }}>{T(v.name)}</div>
                <p style={{ ...PROSE, fontSize: 12 }}>{T(v.who)}</p>
              </Card>
            ))}
          </div>
          <Card style={{ marginTop: 12 }}>
            <p style={PROSE}>
              {tr(<>La terminología procede de Ahrens, que la tomó de los <i>scholia vetera</i> a Teócrito, donde se distingue entre un dórico
              antiguo, áspero (τραχεῖα), y uno nuevo, más suave (μαλθακωτέρα). Bartoněk (1972: 117-118) introdujo después el concepto de{" "}
              <i>Doris media</i>: conserva el grado de apertura heredado en las vocales del primer alargamiento compensatorio y presenta
              vocales cerradas en las contracciones isovocálicas y, cuando se producen, en el segundo y el tercer alargamientos. Se supuso
              en un principio que también el segundo alargamiento daba vocales abiertas en los dialectos “medios”, pero Del Barrio Vega
              (1998: 258 n. 3), como antes Ruijgh (1984: 66 n. 20), demostró que su resultado es siempre cerrado, algo que el propio
              Bartoněk (2015: 146) confirmó. La teoría tradicional entiende el severior como el estado heredado y el mitior como
              innovación; Sheets (1979) y Ruijgh (1984) sostienen lo contrario: el severior sería la innovación.</>, <>The terminology goes back to Ahrens, who took it from the <i>scholia vetera</i> to Theocritus, where an old, harsh Doric
              (τραχεῖα) is distinguished from a new, softer one (μαλθακωτέρα). Bartoněk (1972: 117-118) later introduced the concept of{" "}
              <i>Doris media</i>: it keeps the inherited degree of aperture in the vowels of the first compensatory lengthening and has
              close vowels in isovocalic contractions and, where they occur, in the second and third lengthenings. It was at first
              assumed that the second lengthening also produced open vowels in the “middle” dialects, but Del Barrio Vega (1998: 258
              n. 3), like Ruijgh (1984: 66 n. 20) before her, showed that its outcome is always close, as Bartoněk himself (2015: 146)
              confirmed. The traditional theory takes the severior to be the inherited state and the mitior an innovation; Sheets
              (1979) and Ruijgh (1984) argue the opposite: the severior would be the innovation.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr(<>El corpus frente a la <i>Doris media</i></>, <>The corpus and the <i>Doris media</i></>)} sub={tr("Qué formas descartan la variedad intermedia y cuáles no (§4.1.3)", "Which forms rule out the intermediate variety and which do not (§4.1.3)")}>
          <Stats>
            <Stat label={tr("Excluyen la Doris media", "Rule out the Doris media")} value={String(TOTAL_SEV - SEV_NO_EXCLUYE_MEDIA.length)} sub={tr("vocalismo diagnóstico", "diagnostic vocalism")} accent={C.blue} />
            <Stat label={tr("No la descartan", "Do not rule it out")} value={String(SEV_NO_EXCLUYE_MEDIA.length)} sub={SEV_NO_EXCLUYE_MEDIA.map(fmtDvc).join(tr(" y ", " and "))} accent={C.amber} />
            <Stat label={tr("Tercer alargamiento", "Third lengthening")} value="0" sub={tr("formas en el corpus", "forms in the corpus")} accent={C.muted} />
          </Stats>
          <Table rowHeader={0} color={C.severior} head={tr(["Forma", "Inscripción", "Origen de la vocal", "Frente a la Doris media"], ["Form", "Inscription", "Origin of the vowel", "With respect to the Doris media"])}
            rows={DIAGNOSTIC_FORMS_SEV.map((f) => [
              <span className="greek" style={{ fontSize: 14.5, color: C.severiorDeep }}>{renderGreekText(sevForm(f.form))}</span>,
              <span style={{ fontSize: 12 }}>{renderDesc(f.ids.map(fmtDvc).join(", ").replace(/, I\.Dodone DVC /g, ", "))}</span>,
              <span style={{ color: C.muted, fontStyle: f.doubtful ? "italic" : "normal" }}>{T(f.proc)}</span>,
              <span style={{ padding: "1px 8px", borderRadius: 4, fontSize: 10.5, fontWeight: 700, whiteSpace: "nowrap",
                background: fade(f.diag === "si" ? C.blue : C.amber, 0.09), color: f.diag === "si" ? C.blue : C.amber,
                border: `1px solid ${fade(f.diag === "si" ? C.blue : C.amber, 0.2)}` }}>
                {f.diag === "si" ? tr("diagnóstica (media: ⟨ΕΙ⟩/⟨ΟΥ⟩)", "diagnostic (media: ⟨ΕΙ⟩/⟨ΟΥ⟩)") : tr("no diagnóstica (media: ⟨Η⟩/⟨Ω⟩)", "not diagnostic (media: ⟨Η⟩/⟨Ω⟩)")}</span>,
            ])} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10, marginTop: 12 }}>
            <Card accent={C.amber}>
              <p style={{ ...PROSE, fontSize: 12 }}>{renderSev(tr("El caso de {{ἦμεν}} resulta ilustrativo: la forma está bien documentada en Cos, isla de vocalismo intermedio (Zamora Salamanca 1991: 5-8), mientras que los dialectos mitior presentan de manera sistemática εἶμεν (Fócide, Lócride, Etolia, Epidauro). De las cuatro formas no diagnósticas, dos conviven con otras probatorias en la misma laminilla (I.Dodone DVC 2409A y 2367), de modo que solo I.Dodone DVC 3128 e I.Dodone Lhôte 5 no permiten descartar por vía vocálica la variedad intermedia.", "The case of {{ἦμεν}} is illustrative: the form is well attested in Cos, an island with intermediate vocalism (Zamora Salamanca 1991: 5-8), whereas the mitior dialects systematically have εἶμεν (Phocis, Locris, Aetolia, Epidaurus). Of the four non-diagnostic forms, two occur alongside other probative ones on the same lamella (I.Dodone DVC 2409A and 2367), so that only I.Dodone DVC 3128 and I.Dodone Lhôte 5 do not allow the intermediate variety to be ruled out on vocalic grounds."))}</p>
            </Card>
            <Card accent={C.muted}>
              <p style={{ ...PROSE, fontSize: 12 }}>{renderSev(tr("Sobre {{χηρ-}}, Buck (1955: §25b) señala que χηρ- por χειρ- se documenta también en Delfos y Corinto, dialectos mitior, y lo atribuye en parte a un nominativo χήρ rehecho sobre los temas en -ηρ. De aceptarse, el tratamiento perdería valor probatorio incluso frente al mitior; se mantiene aquí dado el carácter parcial que el propio Buck concede a esa explicación.", "On {{χηρ-}}, Buck (1955: §25b) notes that χηρ- for χειρ- is also attested at Delphi and Corinth, which are mitior dialects, and attributes it in part to a nominative χήρ remodelled on the stems in -ηρ. If this is accepted, the treatment would lose its probative value even against the mitior; it is retained here given the partial character that Buck himself grants to this explanation."))}</p>
            </Card>
            <Card accent={C.blue}>
              <p style={{ ...PROSE, fontSize: 12 }}>
                {tr(<>El tercer alargamiento no está representado, lo cual es esperable: afecta a grupos con digamma y sus ejemplos se reducen
                casi a ξένος, κόρος y compuestos, a menudo onomásticos (Nieto Izquierdo 2001: 11). En Occidente apenas se documenta
                (<i>ibid.</i> 20 n. 38) y su valor clasificatorio es discutible, pues no puede probarse en Cos, Rodas, Calimna, Anafe ni
                Cnido (Nieto Izquierdo 2004: 90-91).</>, <>The third lengthening is not represented, which is to be expected: it affects clusters with digamma, and its examples are
                almost restricted to ξένος, κόρος and their compounds, often onomastic (Nieto Izquierdo 2001: 11). In the West it is hardly
                attested (<i>ibid.</i> 20 n. 38), and its classificatory value is debatable, since it cannot be proved in Cos, Rhodes,
                Calymna, Anaphe or Cnidus (Nieto Izquierdo 2004: 90-91).</>)}
              </p>
            </Card>
          </div>
          <Card style={{ marginTop: 12, borderColor: fade(C.severior, 0.3) }}>
            <p style={{ ...PROSE, color: C.text }}>
              {tr(<>Dieciséis de las dieciocho laminillas presentan formas que excluyen la variedad intermedia. En I.Dodone Lhôte 5 el
              vocalismo, apoyado solo en el primer alargamiento, no bastaría por sí mismo, aunque el alfabeto y la identificación de
              Tarento aseguran la procedencia. Solo <Ref src="DVC" id="3128" /> apunta de forma positiva a la <i>Doris media</i>, al oponer dos
              grafías a dos vocales de origen distinto. El conjunto corresponde, pues, al <b style={{ color: C.severior }}>severior pleno</b>,
              con la única excepción posible de 3128; si se recuerda que entre los colonos de Sicilia hubo rodios y cretenses de
              vocalismo intermedio, la presencia de consultantes de esa procedencia no es inverosímil, aunque el material apenas permita identificarla.</>, <>Sixteen of the eighteen lamellae have forms that rule out the intermediate variety. In I.Dodone Lhôte 5 the vocalism,
              which rests only on the first lengthening, would not be enough on its own, although the alphabet and the identification
              of Taras secure the provenance. Only <Ref src="DVC" id="3128" /> points positively to the <i>Doris media</i>, by assigning
              two spellings to two vowels of different origin. The group therefore corresponds to the <b style={{ color: C.severior }}>full
              severior</b>, with the only possible exception of 3128; if one recalls that the settlers of Sicily included Rhodians and
              Cretans with intermediate vocalism, the presence of inquirers of that origin is not implausible, although the material
              hardly allows it to be identified.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Límites del criterio", "Limits of the criterion")} sub={tr("Dos cautelas metodológicas condicionan el recuento", "Two methodological caveats affect the count")}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10, marginBottom: 14 }}>
            <Card accent={C.severior}>
              <div style={{ fontFamily: "var(--fh)", fontWeight: 700, color: C.severior, marginBottom: 4 }}>{tr("Cautela material", "Material caveat")}</div>
              <p style={{ ...PROSE, fontSize: 12 }}>
                {tr(<>El rasgo solo es visible cuando la inscripción contiene alguna vocal media larga secundaria: un texto breve o mutilado
                puede ser severior sin que su vocalismo aflore. Las dieciocho inscripciones son, por tanto, un <b>límite inferior</b>.</>, <>The feature is visible only when the inscription contains a secondary long mid vowel: a short or damaged text may be
                severior without its vocalism coming to the surface. The eighteen inscriptions are therefore a <b>lower limit</b>.</>)}
              </p>
            </Card>
            <Card accent={C.blue}>
              <div style={{ fontFamily: "var(--fh)", fontWeight: 700, color: C.blue, marginBottom: 4 }}>{tr("Cautela gráfica", "Graphic caveat")}</div>
              <p style={{ ...PROSE, fontSize: 12 }}>
                {tr(<>El rasgo solo es interpretable cuando ⟨Η⟩ y ⟨Ω⟩ han asumido su valor vocálico, ya que la mayoría de los alfabetos
                epicóricos no distinguen cantidad ni apertura en las vocales medias: la clasificación no puede remontarse más allá de
                finales del s. V a.C.</>, <>The feature can only be interpreted once ⟨Η⟩ and ⟨Ω⟩ have taken on their vocalic value, since most epichoric alphabets
                distinguish neither length nor aperture in the mid vowels: the classification cannot go back further than the end of the
                5th c. BC.</>)}
              </p>
            </Card>
          </div>
          <Bars data={CHRONO_DETAIL_SEV} indexBy="period" keys={SEV_GROUPS.map((g) => g.id)} height={320} rotate={-35}
            colors={Object.fromEntries(SEV_GROUPS.map((g) => [g.id, g.color]))}
            labels={Object.fromEntries(SEV_GROUPS.map((g) => [g.id, `${g.id}) ${T(g.short)}`]))}
            bands={[{ from: "Finales s. V", to: "Transición V–IV", label: tr("Franja menos fiable", "Least reliable range") }]} />
          <p style={{ ...PROSE, fontSize: 11.5, marginTop: 4 }}>
            {tr(<>Tres de las dieciocho laminillas (<Ref src="DVC" id="429B" />, <Ref src="DVC" id="3354A" /> y <Ref src="DVC" id="268A" />) se
            datan en el s. V o en la transición al s. IV y caen en la franja en que el criterio resulta menos fiable; dos de ellas
            (3354A y 268A) pertenecen además al grupo e).</>, <>Three of the eighteen lamellae (<Ref src="DVC" id="429B" />, <Ref src="DVC" id="3354A" /> and <Ref src="DVC" id="268A" />) are
            dated to the 5th c. or to the transition to the 4th c. and fall within the range in which the criterion is least reliable;
            two of them (3354A and 268A) also belong to group e).</>)}
          </p>
        </Sec>

        <Sec title={tr("Casos excluidos", "Excluded cases")} sub={tr("Inscripciones de apariencia o procedencia occidental que no documentan el rasgo", "Inscriptions of western appearance or provenance that do not attest the feature")}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {EXCLUDED_SEV.map((e) => (
              <Card key={e.ref} accent={C.dim}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "var(--fh)", fontSize: 14, fontWeight: 700, color: C.heading }}>
                    {renderDesc(fmtDvc(e.ref))}
                    <span style={{ fontFamily: "var(--fb)", fontWeight: 400, fontSize: 11.5, color: C.muted, marginLeft: 8 }}>({T(e.date)})</span>
                  </span>
                  <span style={{ padding: "2px 8px", borderRadius: 4, fontSize: 10, color: C.muted, border: `1px dashed ${C.dim}` }}>{T(e.tag)}</span>
                </div>
                <GreekBlock size={14}>{e.text}</GreekBlock>
                <p style={{ ...PROSE, fontSize: 12, marginTop: 8 }}>{renderSev(e.desc)}</p>
              </Card>
            ))}
          </div>
        </Sec>
      </>}
      {tab === "anexo" && (
        <Sec title={tr(<>Las inscripciones en <i>Doris severior</i></>, <>The inscriptions in <i>Doris severior</i></>)} sub={tr("Agrupadas por siglos, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by century, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo load={ANEXOS.severior} color={C.severior} comun="Doris severior" />
        </Sec>
      )}
    </ChapterLayout>
  );
}
