// Capítulo: el dialecto beocio en las laminillas oraculares de Dodona.
import { useState } from "react";
import { T, tr } from "../i18n/index.js";
import { C, CAT_COLORS, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_BEOC, TOTAL_CORPUS, TOTAL_TES, decimal, miles, pct } from "../data/corpus.js";
import {
  ALF_BEOC, ALF_BEOC_PIE, BO_KIND, BO_PLACES, CHRONO_DETAIL_BEOC, GRAFIA_TIMELINE_BEOC, LITERARY_SOURCES_BEOC,
  MATRIX_BEOC, POLITICAL_LINKS_BEOC, RASGOS_BEOC, RASGO_TEXTS_BEOC, THEMES_BEOC, VOWEL_EXAMPLES_BEOC, VOWEL_PHENOM_BEOC,
} from "../data/beocio.js";
import { fmtDvc, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, DonutLegend, Temas } from "../components/charts.jsx";
import { Ref, RefList } from "../components/Inscriptions.jsx";
import BoeotiaMap from "../components/maps/BoeotiaMap.jsx";
import { Card, CatLegend, ChapterLayout, EventTable, PlaceCard, RasgoExplorer, Sec, SourceList, Stat, Stats, SubNav, Table } from "../components/ui.jsx";
import CompartidosTesBeoc from "./CompartidosTesBeoc.jsx";
import { Anexo } from "../components/Anexo.jsx";
import { ANEXOS } from "../data/anexos/index.js";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { ADSCRIPCION_BEOC } from "../data/adscripcion.js";

const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y topónimos", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Β" },
  { id: "vowels", l: "Vocalismo", i: "Ε" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and toponyms", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Β" },
  { id: "vowels", l: "Vocalism", i: "Ε" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);

// Evoluciones vocálicas del beocio (§3.1).
const SYSTEM_ROWS = tr([
  ["*ai̯", "/ai̯/", "/ɛː/", "⟨ΑΕ⟩ (epicórica), ⟨Η⟩ (milesia)"],
  ["*ei̯", "/eː/", "/eː/ > /iː/", "⟨ΕΙ⟩, luego ⟨Ι⟩"],
  ["*ē", "/ɛː/", "/eː/", "⟨Ε⟩ (epicórica), ⟨ΕΙ⟩ (milesia)"],
  ["e + vocal", "/eo/, /ea/", "/io/, /ia/ (o /i̯o/)", "⟨ΙΟ⟩, ⟨ΙΑ⟩"],
  ["*oi̯", "/oi̯/", "/oe̯/ > /yː/", "⟨ΟΕ⟩, luego ⟨Υ⟩"],
], [
  ["*ai̯", "/ai̯/", "/ɛː/", "⟨ΑΕ⟩ (epichoric), ⟨Η⟩ (Milesian)"],
  ["*ei̯", "/eː/", "/eː/ > /iː/", "⟨ΕΙ⟩, later ⟨Ι⟩"],
  ["*ē", "/ɛː/", "/eː/", "⟨Ε⟩ (epichoric), ⟨ΕΙ⟩ (Milesian)"],
  ["e + vowel", "/eo/, /ea/", "/io/, /ia/ (or /i̯o/)", "⟨ΙΟ⟩, ⟨ΙΑ⟩"],
  ["*oi̯", "/oi̯/", "/oe̯/ > /yː/", "⟨ΟΕ⟩, later ⟨Υ⟩"],
]);

export default function Beocio({ switcher, subnav }) {
  const [tab, setTab] = useState("context");
  const [sub, setSub] = useState("cifras");   // subpestaña de Perfil dialectal
  const [place, setPlace] = useState(null);

  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={C.beocio} accent={[C.terra, C.beocio, C.blue, C.green]}
      title={tr(<>El dialecto <em style={{ fontWeight: 700, color: C.beocio }}>beocio</em> en las laminillas oraculares de Dodona</>, <>The <em style={{ fontWeight: 700, color: C.beocio }}>Boeotian</em> dialect in the oracular lamellae of Dodona</>)}
      subtitle={tr("Análisis lingüístico del corpus oracular · Fonología, morfología, sintaxis y léxico", "Linguistic analysis of the oracular corpus · Phonology, morphology, syntax and vocabulary")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_BEOC)} sub={tr("ss. V–II a.C.", "5th–2nd c. BC")} accent={C.beocio} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_BEOC)}%`, `${pct(TOTAL_BEOC)}%`)} sub={tr(`${TOTAL_BEOC} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_BEOC} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Rasgos", "Features")} value={String(RASGOS_BEOC.length)} sub={tr("identificados", "identified")} accent={C.blue} />
        <Stat label={tr("Topónimo beocio seguro", "Secure Boeotian toponym")} value="1" sub={tr("Orcómeno (186A)", "Orchomenus (186A)")} accent={C.beocioDeep} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("Beocia y Dodona", "Boeotia and Dodona")} sub={tr("La relación mejor documentada en las fuentes antiguas, pese a la distancia geográfica", "The relationship best documented in the ancient sources, despite the geographical distance")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 }}>
              {tr(<>La relación entre Beocia y el santuario de Dodona es, sin duda, la mejor documentada en las fuentes antiguas, a
              pesar de que la distancia entre ambas es mayor que la que separa el Epiro de Tesalia o Acarnania: Beocia no limita
              con el Epiro ni comparte con él ninguna ruta natural obvia. El contraste con la epigrafía es notable: las laminillas
              en dialecto beocio son{" "}<b style={{ color: C.beocio }}>mucho menos numerosas que las tesalias</b> ({TOTAL_BEOC} frente
              a {TOTAL_TES}), de modo que el beocio figura entre los dialectos con menor representación del corpus. Tesalia, cuya
              conexión con Dodona reposa sobre bases literarias más tenues, ha dejado en el santuario una huella epigráfica mucho mayor.</>, <>The relationship between Boeotia and the sanctuary of Dodona is undoubtedly the best documented in the ancient sources,
              even though the distance between them is greater than that between Epirus and Thessaly or Acarnania: Boeotia does not
              border on Epirus, nor does it share any obvious natural route with it. The contrast with the epigraphy is striking: the
              lamellae in the Boeotian dialect are{" "}<b style={{ color: C.beocio }}>far less numerous than the Thessalian ones</b>
              ({TOTAL_BEOC} as against {TOTAL_TES}), so that Boeotian is among the least represented dialects of the corpus. Thessaly,
              whose connection with Dodona rests on slighter literary foundations, has left a much greater epigraphic trace in the
              sanctuary.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Testimonios literarios", "Literary evidence")} sub={tr("Fuentes antiguas sobre la conexión Beocia–Dodona", "Ancient sources on the Boeotia–Dodona connection")}>
          <SourceList sources={LITERARY_SOURCES_BEOC} color={C.beocio}
            conclusion={tr("El conjunto de referencias literarias cruzadas muestra una fuerte relación bien conocida ya en época clásica. Dada “una cierta predilección por el arcaísmo” en las fuentes (Chapinal-Heras 2021: 129-130), la mejor explicación no es tanto la existencia de lazos desde la Edad Oscura como la voluntad consciente del koinon beocio de vincular ambos lugares en el período clásico, como refuerzo de la identidad colectiva de sus miembros, de manera similar a como la dinastía eácida instrumentalizó los vínculos míticos con Tesalia.", "The set of cross-references in the literary sources shows a strong relationship that was already well known in the Classical period. Given “a certain predilection for archaism” in the sources (Chapinal-Heras 2021: 129-130), the best explanation is not so much the existence of ties going back to the Dark Age as the deliberate intention of the Boeotian <i>koinon</i> to link the two places in the Classical period, as a reinforcement of the collective identity of its members, much as the Aeacid dynasty exploited its mythical links with Thessaly.")} />
        </Sec>

        <Sec title={tr("Contexto político", "Political context")} sub={tr("La τριποδηφορία y el koinon beocio: instrumentalización del vínculo con Dodona", "The τριποδηφορία and the Boeotian <i>koinon</i>: the exploitation of the link with Dodona")}>
          <EventTable rows={POLITICAL_LINKS_BEOC} color={C.beocioDeep} />
        </Sec>
      </>}

      {tab === "map" && <>
        <Sec title={tr("Beocia: geografía y topónimos del corpus", "Boeotia: geography and toponyms of the corpus")}
          sub={tr("Ciudades beocias mencionadas en las laminillas o relacionadas con ellas · El detalle de cada una se abre al pulsar su símbolo", "Boeotian cities mentioned in the lamellae or related to them · The details of each open when its symbol is clicked")}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <BoeotiaMap selected={place} onSelect={setPlace} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              <PlaceCard place={BO_PLACES.find((p) => p.id === place)} kinds={BO_KIND} color={C.beocio}
                onClose={() => setPlace(null)} empty={<>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <p style={PROSE}>
                    {tr(<>Frente a la multitud de topónimos tesalios, el corpus solo contiene un topónimo beocio seguro, Orcómeno, al que se
                    suma Oropo, polis fronteriza con el Ática. Tespias figura como procedencia propuesta de <Ref src="DVC" id="313A" /> por
                    su grafía, y Tebas como referencia histórica, sin mención en las laminillas.</>, <>As against the multitude of Thessalian toponyms, the corpus contains only one secure Boeotian toponym, Orchomenus, to
                    which Oropus, a polis on the border with Attica, can be added. Thespiae has been proposed as the provenance of{" "}
                    <Ref src="DVC" id="313A" /> on the basis of its spelling, and Thebes appears as a historical reference, without
                    mention in the lamellae.</>)}
                  </p>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Topónimos", "Toponyms")} value="2" sub={tr("Orcómeno · Oropo", "Orchomenus · Oropus")} accent={C.beocio} />
                    <Stat label={tr("Procedencia propuesta", "Proposed provenance")} value="1" sub={tr("Tespias", "Thespiae")} accent={C.beocioDeep} />
                  </Stats>
                </>} />
            </div>
          </div>
          <Card style={{ marginTop: 14 }}>
            <p style={PROSE}>
              {tr(<>A diferencia del tesalio, las laminillas beocias no permiten distinguir variedades regionales: solo{" "}
              <Ref src="DVC" id="313A" /> ofrece indicios de una zona concreta, y son contradictorios, porque la grafía ⟨Ο⟩ por ⟨Υ⟩
              apunta a Tespias y la ⟨Ι⟩ ante vocal se opone a ese origen. Por eso el mapa no distingue áreas
              dialectales, sino las ciudades que el corpus menciona o a las que apunta, junto a las principales póleis de referencia.</>, <>Unlike the Thessalian lamellae, the Boeotian ones do not allow regional varieties to be distinguished: only{" "}
              <Ref src="DVC" id="313A" /> offers indications of a particular area, and they conflict, because the spelling ⟨Ο⟩ for ⟨Υ⟩
              points to Thespiae and prevocalic ⟨Ι⟩ is at odds with that origin. The map therefore does not
              distinguish dialect areas, but the cities that the corpus mentions or points to, together with the main <i>poleis</i>
              of reference.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Topónimos beocios en el corpus", "Boeotian toponyms in the corpus")} sub={tr("Menciones en las laminillas y procedencia propuesta", "Mentions in the lamellae and proposed provenance")}>
          <Table rowHeader={0} color={C.beocio} head={tr(["Lugar", "Forma", "Inscripción", "Datación", "Relación con el corpus"], ["Place", "Form", "Inscription", "Date", "Relation to the corpus"])}
            rows={BO_PLACES.filter((p) => p.mentions.length).flatMap((p) => p.mentions.map((m) => [
              <button onClick={() => setPlace(p.id)} style={{ fontFamily: "var(--fh)", fontWeight: 600, color: BO_KIND[p.kind].color, padding: 0 }}>{T(p.name)}</button>,
              <span className="greek" style={{ fontSize: 14, color: C.beocioDeep }}>{renderGreekText(m.form)}</span>,
              <span style={{ whiteSpace: "nowrap" }}><Ref src="DVC" id={m.ref} /></span>,
              <span style={{ color: C.dim, fontSize: 12 }}>{T(m.date)}</span>,
              <span style={{ color: C.muted, fontSize: 12 }}>
                {p.kind === "procedencia" ? tr("Procedencia propuesta (grafía)", "Proposed provenance (spelling)") : p.certain ? tr("Topónimo, adscripción segura", "Toponym, secure ascription") : tr("Topónimo, adscripción regional discutida", "Toponym, disputed regional ascription")}
              </span>,
            ]))} />
          <Card style={{ marginTop: 14 }}>
            <p style={PROSE}>
              {tr(<>Frente a la multitud de topónimos tesalios, llama la atención que en todo el corpus solo exista{" "}
              <b style={{ color: C.beocio }}>un topónimo beocio seguro</b>: Orcómeno en <Ref src="DVC" id="186A" />. También aparece
              Oropo en <Ref src="DVC" id="296A" />, polis situada en el límite entre el Ática y Beocia que Papazarkadas (2016: 122) y
              Papakonstantinou (2024: 384-385) cuentan entre las ciudades beocias más destacadas. El contraste entre la riqueza de la
              tradición literaria y la escasez de referencias geográficas en las laminillas es uno de los rasgos más llamativos del corpus beocio.</>, <>As against the multitude of Thessalian toponyms, it is striking that the whole corpus contains only{" "}
              <b style={{ color: C.beocio }}>one secure Boeotian toponym</b>: Orchomenus in <Ref src="DVC" id="186A" />. Oropus also
              appears, in <Ref src="DVC" id="296A" />, a polis on the border between Attica and Boeotia that Papazarkadas (2016: 122)
              and Papakonstantinou (2024: 384-385) count among the most prominent Boeotian cities. The contrast between the richness of
              the literary tradition and the scarcity of geographical references in the lamellae is one of the most striking features
              of the Boeotian corpus.</>)}
            </p>
          </Card>
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={C.beocio} value={sub} onChange={setSub} items={tr([
          ["cifras", "El dialecto beocio en números", "inscripciones, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", `${RASGOS_BEOC.length} rasgos y la matriz inscripción × rasgo`],
          ["compartidos", "Compartidos con el tesalio", "rasgos eólicos comunes y dobles adscripciones"],
        ], [
          ["cifras", "The Boeotian dialect in numbers", "inscriptions, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", `${RASGOS_BEOC.length} features and the inscription × feature matrix`],
          ["compartidos", "Shared with Thessalian", "common Aeolic features and double ascriptions"],
        ])} />
        {sub === "cifras" && <>
        <Sec title={tr("El beocio en el corpus de Dodona", "Boeotian in the Dodona corpus")}>
          <Stats>
            <Stat label={tr("Inscripciones beocias", "Boeotian inscriptions")} value={String(TOTAL_BEOC)} accent={C.beocio} sub={tr(`el ${pct(TOTAL_BEOC)}% del corpus dialectal`, `${pct(TOTAL_BEOC)}% of the dialect corpus`)} />
            <Stat label={tr("Tesalias por cada beocia", "Thessalian per Boeotian")} value={`${decimal((TOTAL_TES / TOTAL_BEOC).toFixed(1))} : 1`} sub={tr(`${TOTAL_TES} frente a ${TOTAL_BEOC}`, `${TOTAL_TES} as against ${TOTAL_BEOC}`)} accent={C.muted} />
            <Stat label={tr("Con rasgos sobresalientes", "With salient features")} value="5" sub="313A, 4157A, Lhôte 27, 186A, 187A" accent={C.amber} />
          </Stats>
          <Card>
            <p style={PROSE}>
              {tr(<>La cifra es, además, susceptible de reducirse: tesalio y beocio comparten un número considerable de rasgos y algunas
              inscripciones podrían clasificarse en uno u otro dialecto. Méndez Dosuna (2018a: 288) señala que los textos con rasgos
              beocios verdaderamente sobresalientes se reducen a <Ref src="DVC" id="313A" />, <Ref src="DVC" id="4157A" /> e{" "}
              <Ref src="Lhôte" id="27" />, a los que añade <Ref src="DVC" id="186A" /> y <Ref src="DVC" id="187A" /> por la mención de
              Orcómeno. Su aportación al conocimiento del beocio es, en sus palabras, <i>“relatively modest”</i>: no aporta rasgos
              que no fueran ya conocidos, aunque sí constituye un valioso complemento en un registro informal y privado.</>, <>The figure may, moreover, be reduced: Thessalian and Boeotian share a considerable number of features, and some
              inscriptions could be classified under either dialect. Méndez Dosuna (2018a: 288) points out that the texts with truly
              salient Boeotian features are reduced to <Ref src="DVC" id="313A" />, <Ref src="DVC" id="4157A" /> and{" "}
              <Ref src="Lhôte" id="27" />, to which he adds <Ref src="DVC" id="186A" /> and <Ref src="DVC" id="187A" /> because of the
              mention of Orchomenus. Their contribution to our knowledge of Boeotian is, in his words, <i>“relatively modest”</i>: it
              adds no features that were not already known, although it is a valuable complement in an informal and private
              register.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
          <AdscripcionTable data={ADSCRIPCION_BEOC} color={C.beocio} />
        </Sec>

        <Sec title={tr("Beocio en contexto", "Boeotian in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Beocio" height={300} left={200} />
        </Sec>

        <Sec title={tr("Distribución cronológica", "Chronological distribution")}
          sub={tr("El grueso del material pertenece al s. V a.C. (9 inscripciones), frente a 4 del s. IV y 2 de la transición V-IV; el único testimonio posterior es I.Dodone Lhôte 10 (ss. III-II a.C.), de adscripción dudosa", "The bulk of the material belongs to the 5th c. BC (9 inscriptions), as against 4 from the 4th c. and 2 from the 5th–4th c. transition; the only later testimony is I.Dodone Lhôte 10 (3rd–2nd c. BC), of uncertain ascription")}>
          <Bars data={CHRONO_DETAIL_BEOC.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={280} rotate={-35} />
        </Sec>

        <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr("Temas de consulta de las inscripciones beocias", "Subjects of the Boeotian inquiries")}>
          <Temas data={THEMES_BEOC} color={C.beocio} height={330} />
          <p style={{ ...PROSE, fontSize: 11.5, marginTop: 8 }}>
            {tr(<>No existe una categoría dominante: 3 de las 16 inscripciones (el 19%) no han podido clasificarse, proporción comparable
            a la del corpus tesalio (21%), y ninguna temática supera los tres testimonios. La ausencia de un tema predominante refleja,
            más que una característica del grupo dialectal, las limitaciones de un corpus reducido.</>, <>There is no dominant category: 3 of the 16 inscriptions (19%) could not be classified, a proportion comparable to that of
            the Thessalian corpus (21%), and no subject has more than three testimonies. The absence of a predominant subject reflects
            the limitations of a small corpus rather than a characteristic of the dialectal group.</>)}
          </p>
        </Sec>

        <Sec title={tr("Alfabeto", "Alphabet")}
          note={tr(`El ${pct(ALF_BEOC.milesio, TOTAL_BEOC)}% de las inscripciones beocias (${ALF_BEOC.milesio} de ${TOTAL_BEOC}) están escritas en el alfabeto milesio o no presentan ningún alfabeto epicórico reconocible. Las tres excepciones son I.Dodone DVC 186A, 187A y 190B, con características del alfabeto beocio, que se encuentran en la misma laminilla: la autopsia realizada en 2025 en el Museo Arqueológico de Ioánina (Eforía de Antigüedades) permitió comprobar que presentan trazos idénticos y que forman parte de una misma consulta o, al menos, fueron escritas por la misma mano. Lhôte, en CIOD, atribuye esa escritura al alfabeto de Dodona, y por ese desacuerdo las tres se cuentan como dudosas.`, `${pct(ALF_BEOC.milesio, TOTAL_BEOC)}% of the Boeotian inscriptions (${ALF_BEOC.milesio} of ${TOTAL_BEOC}) are written in the Milesian alphabet or show no recognizable epichoric alphabet. The three exceptions are I.Dodone DVC 186A, 187A and 190B, with features of the Boeotian alphabet, which are on the same lamella: the autopsy carried out in 2025 at the Archaeological Museum of Ioannina (Ephorate of Antiquities) showed that they have identical letter forms and that they belong to the same inquiry or were, at least, written by the same hand. Lhôte ascribes that writing in CIOD to the alphabet of Dodona, and because of this disagreement the three are counted as uncertain.`)}>
          <DonutLegend data={ALF_BEOC_PIE} height={220} valueColor={C.beocio} />
        </Sec>

        </>}
        {sub === "rasgos" && <>
        <Sec title={tr("Rasgos dialectales beocios", "Boeotian dialectal features")} sub={tr(`${RASGOS_BEOC.length} rasgos identificados en el corpus, en el orden del capítulo`, `${RASGOS_BEOC.length} features identified in the corpus, in the order of the chapter`)}>
          <RasgoExplorer rasgos={RASGOS_BEOC} texts={RASGO_TEXTS_BEOC} color={C.beocio} />
        </Sec>

        <Sec title={tr("Matriz inscripción × rasgo", "Inscription × feature matrix")}
          sub={tr("Convergencia de rasgos por inscripción: la densidad de I.Dodone DVC 313A asegura su adscripción", "Convergence of features by inscription: the density of I.Dodone DVC 313A secures its ascription")}
          note={tr("Cada columna corresponde a un rasgo (numeración del listado superior); el color indica la categoría. La concentración de rasgos en I.Dodone DVC 313A contrasta con el resto del corpus beocio, donde la mayoría de las adscripciones descansa en uno o dos rasgos, cuando no en un único antropónimo o topónimo.", "Each column corresponds to a feature (numbered as in the list above); the colour indicates the category. The concentration of features in I.Dodone DVC 313A contrasts with the rest of the Boeotian corpus, where most ascriptions rest on one or two features, if not on a single personal name or toponym.")}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 11.5, minWidth: 620 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${C.border}` }}>
                  <th style={{ padding: "6px 10px", textAlign: "left", color: C.beocio, fontFamily: "var(--fh)", fontSize: 11,
                    position: "sticky", left: 0, background: "#fdfaf3", zIndex: 1 }}>{tr("Inscripción", "Inscription")}</th>
                  {RASGOS_BEOC.map((r) => (
                    <th key={r.id} title={T(r.short)} style={{ padding: "6px 4px", minWidth: 26, color: CAT_COLORS[r.cat],
                      fontFamily: "var(--fh)", fontSize: 11, cursor: "help" }}>{r.id}</th>
                  ))}
                  <th style={{ padding: "6px 8px", color: C.muted, fontSize: 10 }}>Σ</th>
                </tr>
              </thead>
              <tbody>
                {MATRIX_BEOC.map((row, i) => (
                  <tr key={row.dvc} style={{ borderBottom: "1px solid rgba(120,90,40,0.08)", background: i % 2 === 0 ? "rgba(255,252,245,0.5)" : "transparent" }}>
                    <td style={{ padding: "5px 10px", whiteSpace: "nowrap", fontFamily: "var(--fh)", fontWeight: row.ids.size >= 3 ? 700 : 400,
                      color: row.ids.size >= 3 ? C.beocio : C.heading, position: "sticky", left: 0, background: C.thHead, boxShadow: `inset 3px 0 0 ${fade(C.beocio, 0.55)}`, zIndex: 1 }}>
                      {renderDesc(fmtDvc(row.dvc))}</td>
                    {RASGOS_BEOC.map((r) => (
                      <td key={r.id} style={{ padding: "5px 4px", textAlign: "center" }}>
                        {row.ids.has(r.id) && <span title={`${r.id}. ${T(r.short)}`} style={{ display: "inline-block", width: 10, height: 10,
                          borderRadius: 3, background: CAT_COLORS[r.cat], opacity: 0.85 }} />}
                      </td>
                    ))}
                    <td style={{ padding: "5px 8px", textAlign: "center", fontWeight: 700, fontFamily: "var(--fh)",
                      color: row.ids.size >= 3 ? C.beocio : C.muted }}>{row.ids.size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CatLegend />
        </Sec>
        </>}
        {sub === "compartidos" && <CompartidosTesBeoc desde="beocio" />}
      </>}

      {tab === "vowels" && <>
        <Sec title={tr("El sistema vocálico beocio", "The Boeotian vowel system")} sub={tr("Punto de partida compartido con tesalio y lesbio, y evolución propia acelerada", "A starting point shared with Thessalian and Lesbian, and an accelerated development of its own")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8, marginBottom: 12 }}>
              {tr(<>El beocio parte, como el tesalio y el lesbio, de un vocalismo de tipo <em>severior</em>: las vocales medias largas procedentes
              de alargamientos compensatorios y contracciones isovocálicas tienen el mismo grado de apertura que las heredadas. Sobre esa
              base, el beocio desarrolló una evolución vocálica de particular celeridad a lo largo de los períodos clásico y helenístico
              temprano, anticipando en buena medida la trayectoria de la koiné, y su epigrafía adapta la grafía de forma continua a los
              cambios de pronunciación.</>, <>Boeotian starts, like Thessalian and Lesbian, from a vocalism of the <em>severior</em> type: the long mid vowels arising from
              compensatory lengthening and isovocalic contraction have the same degree of aperture as the inherited ones. On this basis,
              Boeotian developed a particularly rapid vowel evolution throughout the Classical and early Hellenistic periods, largely
              anticipating the course of the Koine, and its epigraphy continuously adapts the spelling to the changes in pronunciation.</>)}
            </p>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8, marginBottom: 12 }}>
              {tr(<>Las monoptongaciones estaban en curso, e incluso consumadas en algunos casos, antes de la introducción del alfabeto jónico
              en la primera mitad del s. IV a.C.: el nuevo alfabeto no marca el inicio de los cambios, sino el momento en que la grafía
              puede registrarlos. El primero es la monoptongación de <b>/ei̯/ &gt; /eː/</b> (⟨ΕΙ⟩ e ⟨Ι⟩ alternan ya en el s. V a.C., y en el
              s. III ⟨Ι⟩ es casi general, reflejo de /iː/). A comienzos del s. IV a.C. se documenta la de <b>/ai̯/ &gt; /ae̯/ &gt; /ɛː/</b>,
              notada primero ⟨ΑΕ⟩ y luego ⟨Η⟩; esta nueva /ɛː/ empuja el cierre de la /ɛː/ heredada, que pasa a notarse ⟨ΕΙ⟩, mientras la
              /eː/ procedente de /ei̯/ se cierra en /iː/ (⟨Ι⟩).</>, <>The monophthongizations were under way, and in some cases even complete, before the introduction of the Ionic alphabet
              in the first half of the 4th c. BC: the new alphabet does not mark the beginning of the changes, but the moment when the
              spelling can record them. The first is the monophthongization <b>/ei̯/ &gt; /eː/</b> (⟨ΕΙ⟩ and ⟨Ι⟩ already alternate in
              the 5th c. BC, and in the 3rd c. ⟨Ι⟩ is almost general, reflecting /iː/). At the beginning of the 4th c. BC that of{" "}
              <b>/ai̯/ &gt; /ae̯/ &gt; /ɛː/</b> is attested, written first ⟨ΑΕ⟩ and then ⟨Η⟩; this new /ɛː/ drives the raising of the
              inherited /ɛː/, which comes to be written ⟨ΕΙ⟩, while the /eː/ from /ei̯/ is raised to /iː/ (⟨Ι⟩).</>)}
            </p>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 }}>
              {tr(<>En el eje posterior, /ɔː/ permanece estable (⟨Ω⟩ en el alfabeto reformado) y /ou̯/ se simplifica en /oː/ y, desde el s. IV,
              se confunde con /uː/ (⟨ΟΥ⟩). El diptongo /oi̯/ pasa por /oe̯/ hasta /yː/, notado ⟨Υ⟩: es el cambio más tardío de la cadena y el
              que plantea mayores problemas de interpretación en el corpus.</>, <>In the back series, /ɔː/ remains stable (⟨Ω⟩ in the reformed alphabet) and /ou̯/ is simplified to /oː/ and, from the 4th
              c. onwards, merges with /uː/ (⟨ΟΥ⟩). The diphthong /oi̯/ passes through /oe̯/ to /yː/, written ⟨Υ⟩: it is the latest
              change in the chain and the one that poses the greatest problems of interpretation in the corpus.</>)}
            </p>
          </Card>
          <Card style={{ marginTop: 14 }}>
            <p style={{ ...PROSE, fontStyle: "italic" }}>
              {tr(<>No todas estas evoluciones están atestiguadas en el corpus, pero los testimonios disponibles son coherentes con lo que se
              conoce por otras fuentes, sin divergencias respecto de los patrones esperados.</>, <>Not all these developments are attested in the corpus, but the available evidence is consistent with what is known from
              other sources, without divergences from the expected patterns.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Fenómenos vocálicos beocios", "Boeotian vowel phenomena")} sub={tr("Formas atestiguadas en el corpus para cada fenómeno (§3.1)", "Forms attested in the corpus for each phenomenon (§3.1)")}>
          <Stats>{VOWEL_PHENOM_BEOC.map((v) => <Stat key={v.type} label={T(v.type)} value={v.n} sub={T(v.desc)} accent={v.color} noCase />)}</Stats>
          <DonutLegend data={VOWEL_PHENOM_BEOC.map((v) => ({ id: v.type, label: v.type, value: v.n, color: v.color, desc: v.desc, dvcs: v.dvcs }))}
            height={260} unit={tr("formas", "forms")} valueColor={C.beocio} renderSub={(d) => <RefList dvcs={d.dvcs} />} />
        </Sec>

        <Sec title={tr("Detalle de las inscripciones", "Details of the inscriptions")} sub={tr("Formas fonológicamente relevantes del corpus beocio", "Phonologically relevant forms of the Boeotian corpus")}>
          <Table rowHeader={0} sticky maxHeight={480} color={C.beocio} head={tr(["Inscripción", "Fenómeno", "Datación", "Formas"], ["Inscription", "Phenomenon", "Date", "Forms"])}
            rows={VOWEL_EXAMPLES_BEOC.map((r) => [
              <span style={{ whiteSpace: "nowrap" }}><Ref src={r.src} id={r.id} /></span>,
              <span style={{ padding: "2px 7px", borderRadius: 4, fontSize: 10, color: r.color, background: fade(r.color, 0.09),
                border: `1px solid ${fade(r.color, 0.25)}`, whiteSpace: "nowrap" }}>{renderGreekText(r.phenom)}</span>,
              <span style={{ color: C.muted, fontSize: 11.5 }}>{T(r.date)}</span>,
              <span style={{ fontStyle: "italic" }}>{renderGreekText(r.form)}</span>,
            ])} />
        </Sec>

        <Sec title={tr("Evoluciones vocálicas del beocio", "Vowel developments in Boeotian")} sub={tr("Resultados y grafías frente al ático", "Outcomes and spellings compared with Attic")}>
          <Table rowHeader={0} color={C.beocio} head={tr(["Origen", "Ático", "Beocio", "Grafía"], ["Origin", "Attic", "Boeotian", "Spelling"])}
            rows={SYSTEM_ROWS.map((row) => row.map((cell, j) => (
              <span className={j ? "greek" : undefined} style={{ fontSize: j ? 14 : 13, fontWeight: j === 2 ? 700 : 400,
                color: j === 0 ? C.amber : j === 2 ? C.beocio : C.text }}>{renderGreekText(cell)}</span>
            )))} />
        </Sec>

        <Sec title={tr("La transición gráfica en el corpus", "The graphic transition in the corpus")}
          sub={tr("Notación de /ɛː/ y valores de ⟨Η⟩ en las tres inscripciones clave, por datación", "Notation of /ɛː/ and values of ⟨Η⟩ in the three key inscriptions, by date")}
          note={tr("Las tres inscripciones dibujan la transición del alfabeto epicórico al milesio: la convivencia de grafías arcaicas y reformadas en una misma laminilla (I.Dodone DVC 4157A y 313A) sustenta la datación en la primera mitad del s. IV a.C. propuesta por Méndez Dosuna (2016: 123) para 313A, frente a la de los editores de I.Dodone DVC, y aconseja la misma fecha para 4157A.", "The three inscriptions trace the transition from the epichoric to the Milesian alphabet: the coexistence of archaic and reformed spellings on the same lamella (I.Dodone DVC 4157A and 313A) supports the date in the first half of the 4th c. BC proposed by Méndez Dosuna (2016: 123) for 313A, as against that of the editors of I.Dodone DVC, and recommends the same date for 4157A.")}>
          <div style={{ position: "relative", paddingLeft: 26 }}>
            <div style={{ position: "absolute", left: 9, top: 6, bottom: 6, width: 2, borderRadius: 2,
              background: `linear-gradient(180deg, ${fade(C.amber, 0.35)}, ${fade(C.beocio, 0.4)})` }} />
            {GRAFIA_TIMELINE_BEOC.map((ins) => (
              <div key={ins.id} style={{ position: "relative", marginBottom: 18 }}>
                <div style={{ position: "absolute", left: -23, top: 6, width: 12, height: 12, borderRadius: "50%",
                  background: C.beocio, border: "2.5px solid #fdfaf3", boxShadow: `0 0 0 1.5px ${fade(C.beocio, 0.35)}` }} />
                <Card style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                    <span style={{ fontFamily: "var(--fh)", fontSize: 15, fontWeight: 700, color: C.beocio }}><Ref src="DVC" id={ins.id} /></span>
                    <span style={{ fontSize: 11.5, color: C.muted, fontStyle: "italic" }}>{T(ins.date)}</span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                    {ins.grafias.map((g) => (
                      <span key={g.g + g.ej} title={T(g.val)} style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "help",
                        border: `1px solid ${fade(g.color, 0.33)}`, background: fade(g.color, 0.08), borderRadius: 7, padding: "3px 9px", fontSize: 12 }}>
                        <b className="greek" style={{ color: g.color, fontSize: 13.5 }}>{g.g}</b>
                        <span className="greek" style={{ fontSize: 12.5 }}>{renderGreekText(g.ej)}</span>
                      </span>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 8, fontSize: 10, color: C.dim }}>
                    {ins.grafias.map((g) => (
                      <span key={g.g + g.val} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span style={{ width: 7, height: 7, borderRadius: 2, background: g.color, opacity: 0.8 }} />{renderGreekText(`${g.g}: ${T(g.val)}`)}
                      </span>
                    ))}
                  </div>
                  <p style={{ ...PROSE, fontSize: 11.5 }}>{renderDesc(ins.note)}</p>
                </Card>
              </div>
            ))}
          </div>
        </Sec>

        <Sec title={tr("Conclusiones", "Conclusions")}
          note={tr("El vocalismo beocio está representado en el corpus por tres fenómenos seguros: la monoptongación /ai̯/ > /ɛː/ notada ⟨Η⟩ (κή y Πολυμνάστη en I.Dodone DVC 313A; ἀ[ρ]κε͂τη en 4157A), el paso /e/ > /i/ ante vocal (θιός, γενιά, ἰόντων en 313A; γενιᾶς en 4157A) y el cierre de la /ɛː/ heredada con notación ⟨ΕΙ⟩ (εἴει en 4157A; ΕὐϜέτειρος en 1344A). La presunta monoptongación /oi̯/ > /yː/ en γίνυτο (1060A, 1676A), γένυτο (1649A) y κυνόν (I.Dodone Lhôte 10) no cuenta con evidencia robusta: la cronología es demasiado alta, casi todos los ejemplos pertenecen a un solo paradigma y la inscripción más beocia del corpus (313A) muestra el optativo γινύο[ι]το con el diptongo conservado. El corpus confirma los rasgos conocidos por la epigrafía beocia; su aportación es modesta, pero valiosa como complemento del registro epigráfico formal.", "Boeotian vocalism is represented in the corpus by three secure phenomena: the monophthongization /ai̯/ > /ɛː/ written ⟨Η⟩ (κή and Πολυμνάστη in I.Dodone DVC 313A; ἀ[ρ]κε͂τη in 4157A), the change /e/ > /i/ before a vowel (θιός, γενιά, ἰόντων in 313A; γενιᾶς in 4157A) and the raising of the inherited /ɛː/, written ⟨ΕΙ⟩ (εἴει in 4157A; ΕὐϜέτειρος in 1344A). The supposed monophthongization /oi̯/ > /yː/ in γίνυτο (1060A, 1676A), γένυτο (1649A) and κυνόν (I.Dodone Lhôte 10) has no robust support: the chronology is too early, almost all the examples belong to a single paradigm, and the most Boeotian inscription of the corpus (313A) shows the optative γινύο[ι]το with the diphthong preserved. The corpus confirms the features known from Boeotian epigraphy; its contribution is modest, but valuable as a complement to the formal epigraphic record.")} />
      </>}

      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones beocias", "The Boeotian inscriptions")} sub={tr("Agrupadas por siglos, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by century, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo load={ANEXOS.beocio} color={C.beocio} comun="Beocio" />
        </Sec>
      )}
    </ChapterLayout>
  );
}
