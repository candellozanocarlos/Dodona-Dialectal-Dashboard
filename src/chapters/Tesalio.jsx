// Capítulo: el dialecto tesalio en las laminillas oraculares de Dodona.
import { useState } from "react";
import { T, tr } from "../i18n/index.js";
import { C, NOTACION_COLORS, PROSE, SIGLO_COLORS, colorSiglo } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, TOTAL_TES, miles, pct } from "../data/corpus.js";
import {
  ALF_TES, ALF_TES_PIE, CHRONO_DETAIL_TES, LITERARY_SOURCES_TES, RASGOS_TES, RASGO_TEXTS_TES,
  REGIONS_TES, REGION_INSCRIPTIONS_TES, REGION_TRAITS_TES, THEMES_TES, TH_KIND, TH_PLACES, TOPONYMS_TES,
  VOWEL_EXAMPLES_TES, VOWEL_NOTATION_TES,
} from "../data/tesalio.js";
import { renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, Donut, DonutLegend, Temas } from "../components/charts.jsx";
import { Ref, RefList } from "../components/Inscriptions.jsx";
import ThessalyMap from "../components/maps/ThessalyMap.jsx";
import { Card, ChapterLayout, PlaceCard, RasgoExplorer, Sec, SourceList, Stat, Stats, SubNav, Table } from "../components/ui.jsx";
import CompartidosTesBeoc from "./CompartidosTesBeoc.jsx";
import { Anexo } from "../components/Anexo.jsx";
import { ANEXOS } from "../data/anexos/index.js";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { ADSCRIPCION_TES } from "../data/adscripcion.js";

const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y regiones", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Θ" },
  { id: "vowels", l: "Vocalismo", i: "Ε" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and regions", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Θ" },
  { id: "vowels", l: "Vocalism", i: "Ε" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);
const REGION_COLORS = { pelasgiotis: C.regions.pelasgiotis, histiaiotis: C.regions.histiaiotis, thessaliotis: C.regions.thessaliotis };

// Tabla de Scarborough (2014: 1538).
const NOTATION_ROWS = [
  ["*ē", "⟨Ε⟩", "⟨ΕΙ⟩", "⟨Η⟩"],
  ["*ĕ + ĕ", "⟨Ε⟩", "⟨ΕΙ⟩", "⟨ΕΙ⟩"],
  ["*ĕ", "⟨Ε⟩", "⟨Ε⟩", "⟨Ε⟩"],
  ["*ei̯", "⟨ΕΙ⟩", "⟨ΕΙ⟩", "⟨ΕΙ⟩"],
  ["*ō", "⟨Ο⟩", "⟨ΟΥ⟩", "⟨Ω⟩"],
  ["*ŏ + ŏ", "⟨Ο⟩", "⟨ΟΥ⟩", "⟨ΟΥ⟩"],
  ["*ŏ", "⟨Ο⟩", "⟨Ο⟩", "⟨Ο⟩"],
  ["*ou̯", "⟨ΟΥ⟩", "⟨ΟΥ⟩ / ⟨Υ⟩", "⟨ΟΥ⟩"],
  ["*ai̯", "⟨ΑΙ⟩", "⟨ΑΙ⟩", "⟨ΑΙ⟩"],
];

const THEORIES = tr([
  { author: "Buck (1955); Bechtel (1921)", title: "Explicación clásica: vocales cerradas",
    desc: "⟨ΕΙ⟩ y ⟨ΟΥ⟩ tendrían el mismo valor que en ático, vocales largas cerradas /eː/ y /oː/: la adopción del alfabeto jónico implicaría la de sus valores fonéticos. Bechtel (1921: 136) propuso una elevación paralela de las medias largas heredadas, que daría un sistema de tipo severior con cinco vocales largas, pero cerradas. El sistema resultante sería radicalmente asimétrico respecto de las breves y acumularía vocales en la zona alta y anterior del espacio vocálico." },
  { author: "Bartoněk (1962; 1966)", title: "Elevación de /aː/ o influencia externa",
    desc: "Descartada la explicación del cierre beocio (la monoptongación de /ai̯/) como modelo aplicable al tesalio, Bartoněk planteó, como posible causa, una elevación de /aː/ que habría empujado las demás vocales largas hacia posiciones más altas, de modo que las medias largas heredadas acabarían siendo cerradas /eː/ y /oː/. Él mismo la consideró, sin embargo, una mera especulación (1962: 177) y más tarde se limitó a admitir un cierre espontáneo, debido quizá a una influencia externa (1966: 125)." },
  { author: "Scarborough (2014; 2023)", title: "Vocales medias",
    desc: "⟨ΕΙ⟩ y ⟨ΟΥ⟩ representarían vocales medias /e̞ː/ y /o̞ː/, no cerradas: un sistema de cinco vocales largas en el que las medias conservan su naturaleza central. La elección de los dígrafos fue sistémica, no fonética: (1) transparencia morfofonológica (⟨Ε⟩ : ⟨ΕΙ⟩, ⟨Ο⟩ : ⟨ΟΥ⟩); (2) marcación explícita de la cantidad; (3) compatibilidad fonética si, como propone Allen (1959), el sistema breve tesalio era “top-skewed”. Vacilaciones como las de IG IX2 426 (Φρασιμήδας junto a θείκα) indican que ninguna de las dos grafías equivalía exactamente al fonema tesalio." },
], [
  { author: "Buck (1955); Bechtel (1921)", title: "Classic explanation: close vowels",
    desc: "⟨ΕΙ⟩ and ⟨ΟΥ⟩ would have the same value as in Attic, close long vowels /eː/ and /oː/: the adoption of the Ionic alphabet would imply the adoption of its phonetic values. Bechtel (1921: 136) proposed a parallel raising of the inherited long mid vowels, which would yield a severior-type system with five long vowels, but close ones. The resulting system would be radically asymmetrical with respect to the short vowels and would crowd vowels into the high front area of the vowel space." },
  { author: "Bartoněk (1962; 1966)", title: "Raising of /aː/ or external influence",
    desc: "Having rejected the explanation of the Boeotian raising (the monophthongization of /ai̯/) as a model applicable to Thessalian, Bartoněk put forward, as a possible cause, a raising of /aː/ that would have pushed the other long vowels into higher positions, so that the inherited long mid vowels would have ended up as close /eː/ and /oː/. He himself regarded it, however, as mere speculation (1962: 177), and later confined himself to admitting a spontaneous raising, perhaps due to external influence (1966: 125)." },
  { author: "Scarborough (2014; 2023)", title: "Mid vowels",
    desc: "⟨ΕΙ⟩ and ⟨ΟΥ⟩ would represent mid vowels /e̞ː/ and /o̞ː/, not close ones: a system of five long vowels in which the mid vowels retain their central nature. The choice of the digraphs was systemic, not phonetic: (1) morphophonological transparency (⟨Ε⟩ : ⟨ΕΙ⟩, ⟨Ο⟩ : ⟨ΟΥ⟩); (2) explicit marking of length; (3) phonetic compatibility if, as Allen (1959) proposes, the Thessalian short-vowel system was “top-skewed”. Fluctuations such as those in IG IX2 426 (Φρασιμήδας alongside θείκα) indicate that neither spelling corresponded exactly to the Thessalian phoneme." },
]);

export default function Tesalio({ switcher, subnav }) {
  const [tab, setTab] = useState("context");
  const [sub, setSub] = useState("cifras");   // subpestaña de Perfil dialectal
  const [region, setRegion] = useState(null);
  const [place, setPlace] = useState(null);
  const selRegion = REGIONS_TES.find((r) => r.id === region);
  const nRegional = REGIONS_TES.reduce((a, r) => a + r.value, 0);

  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={C.tesalio} accent={[C.terra, C.tesalio, C.amber, C.blue]}
      title={tr(<>El dialecto <em style={{ fontWeight: 700, color: C.tesalio }}>tesalio</em> en las laminillas oraculares de Dodona</>, <>The <em style={{ fontWeight: 700, color: C.tesalio }}>Thessalian</em> dialect in the oracular lamellae of Dodona</>)}
      subtitle={tr("Análisis lingüístico del corpus oracular · Fonología, morfología, sintaxis y léxico", "Linguistic analysis of the oracular corpus · Phonology, morphology, syntax and vocabulary")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_TES)} sub={tr("ss. V–II a.C.", "5th–2nd c. BC")} accent={C.tesalio} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_TES)}%`, `${pct(TOTAL_TES)}%`)} sub={tr(`${TOTAL_TES} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_TES} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Rasgos", "Features")} value={String(RASGOS_TES.length)} sub={tr("identificados", "identified")} accent={C.blue} />
        <Stat label={tr("Tétradas", "Tetrads")} value="3 / 4" sub={tr("documentadas", "attested")} accent={C.tesalio} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("Tesalia y Dodona", "Thessaly and Dodona")} sub={tr("Una relación antigua entre la región tesalia y el santuario epirota", "An ancient relationship between the Thessalian region and the Epirote sanctuary")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={{ ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 }}>
              {tr(<>Tesalia es una región histórica muy próxima al Epiro. Aunque la cordillera del Pindo actúa como frontera natural,
              se conocen rutas desde Tesalia al santuario desde época arcaica, y las fuentes antiguas atestiguan una tradición
              que vinculaba Dodona con Tesalia a través de mitos, política dinástica y relaciones diplomáticas. La relación es
              rastreable también en la epigrafía: si se tiene en cuenta la posición del oráculo en área dórica,{" "}
              <b style={{ color: C.tesalio }}>el tesalio es el dialecto “extranjero” más veces atestiguado</b> en el corpus
              oracular y el tercero mejor representado, por detrás del dórico y del jónico-ático-koiné.</>, <>Thessaly is a historical region very close to Epirus. Although the Pindus range acts as a natural frontier, routes from
              Thessaly to the sanctuary are known from the Archaic period onwards, and the ancient sources attest a tradition that
              linked Dodona with Thessaly through myths, dynastic politics and diplomatic relations. The relationship can also be
              traced in the epigraphy: given the position of the oracle in a Doric area,{" "}
              <b style={{ color: C.tesalio }}>Thessalian is the most frequently attested “foreign” dialect</b> in the oracular corpus
              and the third best represented, after Doric and Attic-Ionic and the Koine.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Testimonios literarios", "Literary evidence")} sub={tr("Fuentes antiguas sobre la conexión Tesalia–Dodona", "Ancient sources on the Thessaly–Dodona connection")}>
          <SourceList sources={LITERARY_SOURCES_TES} color={C.tesalio}
            conclusion={tr("Estos testimonios, aunque con un claro componente propagandístico, revelan en su conjunto una antigua relación entre Tesalia y el santuario. El más antiguo, el peán pindárico (si se acepta la interpretación propuesta), apunta a que en época clásica existía ya una tradición consolidada que permitía relacionar Dodona con Tesalia.", "These testimonies, despite a clear propagandistic component, reveal as a whole an ancient relationship between Thessaly and the sanctuary. The oldest, Pindar's paean (if the proposed interpretation is accepted), suggests that in the Classical period there was already an established tradition that made it possible to link Dodona with Thessaly.")} />
        </Sec>

        <Sec title={tr("Testimonios epigráficos fuera de las laminillas", "Epigraphic evidence outside the lamellae")} sub={tr("Inscripciones no oraculares de Dodona y Tesalia", "Non-oracular inscriptions from Dodona and Thessaly")}>
          <Card>
            <p style={PROSE}>
              {tr(<>Entre las inscripciones no oraculares de Dodona figuran un decreto de proxenía del <i>koinon</i> de los molosos
              (anterior al 330 a.C.) en favor de Lagetas, tesalio de Feras, y un fragmentario decreto de epigamia
              concedido a un tesalio en época del <i>koinon</i> de los epirotas (232-167 a.C.). Se conserva además un
              etnónimo tesalio, el de un ciudadano de Farsalo en una copa de bronce del s. IV a.C. (Παναίτιος
              Φαρσάλιος). En la propia Larisa se halló
              un decreto del <i>koinon</i> de los molosos que corona al demo de Larisa y a sus jueces en Dodona
              (Cabanes y Hatzopoulos 2020: nº 21, 32, 84 y 268).</>, <>Among the non-oracular inscriptions from Dodona are a proxeny decree of the <i>koinon</i> of the Molossians (before
              330 BC) for Lagetas, a Thessalian from Pherae, and a fragmentary decree granting <i>epigamia</i> to a Thessalian at the
              time of the <i>koinon</i> of the Epirotes (232-167 BC). A Thessalian ethnic is also preserved, that of a citizen of
              Pharsalus on a bronze cup of the 4th c. BC (Παναίτιος Φαρσάλιος). In Larisa
              itself a decree of the <i>koinon</i> of the Molossians was found that crowns the demos of Larisa and its judges at
              Dodona (Cabanes and Hatzopoulos 2020: nos. 21, 32, 84 and 268).</>)}
            </p>
          </Card>
        </Sec>
      </>}

      {tab === "map" && <>
        <Sec title={tr("Tesalia: tétradas y topónimos del corpus", "Thessaly: tetrads and toponyms of the corpus")}
          sub={tr("Al pulsar una tétrada se muestra su perfil dialectal y, al pulsar un lugar, sus menciones", "Clicking a tetrad shows its dialect profile, and clicking a place, its mentions")}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <ThessalyMap region={region} onRegion={setRegion} place={place} onPlace={setPlace} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              <PlaceCard place={TH_PLACES.find((p) => p.id === place)} kinds={TH_KIND} color={C.tesalio}
                onClose={() => setPlace(null)} empty={<>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <p style={PROSE}>
                    {tr(<>Los topónimos tesalios del corpus son numerosos, solo por detrás de los de la Magna Grecia y Sicilia y de los
                    del Epiro y zonas colindantes. Hay testimonios de tres de las cuatro tétradas: Farcadón, Trica y Eginio en Histiótide,
                    una referencia más que probable a Tetonio en Tesaliótide y una segura a Feras en Pelasgiótide. Fuera de las
                    tétradas, en la Acaya Ftiótide, aparecen Melitea y, con una identificación discutida, Equino.</>, <>The Thessalian toponyms of the corpus are numerous, second only to those of Magna Graecia and Sicily and those of
                    Epirus and the neighbouring areas. There is evidence from three of the four tetrads: Pharcadon, Tricca and Aeginium
                    in Histiaeotis, a more than probable reference to Thetonium in Thessaliotis and a secure one to Pherae in
                    Pelasgiotis. Outside the tetrads, in Achaea Phthiotis, Melitaea and, with a disputed identification, Echinus
                    appear.</>)}
                  </p>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Menciones", "Mentions")} value={String(TOPONYMS_TES.reduce((a, t) => a + t.value, 0))} sub={tr("de lugares tesalios", "of Thessalian places")} accent={C.tesalio} />
                    <Stat label={tr("Tétradas", "Tetrads")} value="3 / 4" sub={tr("con inscripciones", "with inscriptions")} accent={C.tesalio} />
                  </Stats>
                </>} />
            </div>
          </div>
        </Sec>

        <Sec title={tr("Topónimos tesalios en el corpus", "Thessalian toponyms in the corpus")} sub={tr("Menciones por lugar", "Mentions by place")}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
            <div style={{ flex: "1 1 340px" }}>
              <Bars horizontal data={TOPONYMS_TES} height={280} color={C.tesalio} left={120} unit={tr("menciones", "mentions")} />
            </div>
            <div style={{ flex: "1 1 240px" }}>
              <Card>
                <p style={PROSE}>
                  {tr(<>Las ciudades más mencionadas son las de Histiótide, la región colindante con el Epiro: Farcadón (cuatro
                  veces) y Trica (tres), a las que se suma Eginio (<Ref src="DVC" id="303B" />). En <Ref src="DVC" id="3738A" /> se reconstruye
                  además el nombre de Tesalia, y en <Ref src="DVC" id="552A" /> se lee Θεσσαλίαν, aunque en <i>CIOD</i> se toma por antropónimo; de la
                  Acaya Ftiótide proceden las menciones de Melitea (<Ref src="DVC" id="2024A" />) y, con dudas, de Equino
                  (<Ref src="DVC" id="345B" />), que Méndez Dosuna (2018b: 46 n. 147), Chapinal-Heras (2021: 181) y Frank (2026: 268 n. 272) identifican con la ciudad acarnania. Si bien
                  los topónimos no denotan el origen de los consultantes, sí son una prueba indudable del radio de acción del oráculo.</>, <>The most frequently mentioned cities are those of Histiaeotis, the region bordering on Epirus: Pharcadon (four
                  times) and Tricca (three), to which Aeginium is added (<Ref src="DVC" id="303B" />). In <Ref src="DVC" id="3738A" /> the
                  name of Thessaly is also restored, and in <Ref src="DVC" id="552A" /> Θεσσαλίαν is read, although <i>CIOD</i> takes it as a personal
                  name; from Achaea Phthiotis come the mentions of Melitaea (<Ref src="DVC" id="2024A" />) and, with doubts, of Echinus
                  (<Ref src="DVC" id="345B" />), which Méndez Dosuna (2018b: 46 n. 147), Chapinal-Heras (2021: 181) and Frank (2026: 268 n. 272) identify with the Acarnanian city. Although the
                  toponyms do not denote the origin of the inquirers, they are undoubted proof of the range of the oracle.</>)}
                </p>
              </Card>
            </div>
          </div>
        </Sec>

        <Sec title={tr("Las cuatro tétradas", "The four tetrads")} sub={tr("El detalle de cada tétrada se abre desde el mapa o desde la lista", "The details of each tetrad open from the map or from the list")}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
            <div style={{ flex: "1 1 280px", minWidth: 240 }}>
              <Donut height={240} data={REGIONS_TES.map((r) => ({ id: r.id, label: r.name, value: r.value, color: REGION_COLORS[r.id] }))} />
            </div>
            <div style={{ flex: "1 1 240px" }}>
              {REGIONS_TES.map((r) => (
                <button key={r.id} onClick={() => setRegion(region === r.id ? null : r.id)} aria-pressed={region === r.id}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", marginBottom: 6, padding: "6px 10px", borderRadius: 6,
                    background: region === r.id ? C.card : "transparent", border: `1px solid ${region === r.id ? C.border : "transparent"}` }}>
                  <span style={{ width: 11, height: 11, borderRadius: 3, background: REGION_COLORS[r.id] }} />
                  <span style={{ flex: 1, textAlign: "left", fontSize: 13, fontWeight: 600, color: C.text }}>{T(r.name)}</span>
                  <span style={{ fontSize: 11, color: C.dim }}>({Math.round(r.value / nRegional * 100)}{tr("%", "%")})</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: C.tesalio, fontFamily: "var(--fh)" }}>{r.value}</span>
                </button>
              ))}
              <p style={{ ...PROSE, fontSize: 11.5, marginTop: 8 }}>
                {tr(<>{nRegional} de las {TOTAL_TES} inscripciones tesalias presentan rasgos regionales; el resto carece de marcadores
                identificables. La falta de testimonios de Ftiótide no permite concluir que no hubiera consultantes de esa tétrada:
                refleja, sobre todo, la brevedad de los textos. Las menciones de Melitea y Equino corresponden a la Acaya
                Ftiótide, periecia que no formaba parte de la tétrada.</>, <>{nRegional} of the {TOTAL_TES} Thessalian inscriptions show regional features; the rest have no identifiable markers.
                The lack of evidence from Phthiotis does not allow us to conclude that there were no inquirers from that tetrad: it
                reflects, above all, the brevity of the texts. The mentions of Melitaea and Echinus belong to Achaea Phthiotis, a
                perioecic territory that was not part of the tetrad.</>)}
              </p>
            </div>
          </div>
          <Card style={{ marginTop: 14 }}>
            <p style={{ ...PROSE, color: C.text }}>
              {tr(<>La división de Tesalia en cuatro tétradas (Histiótide, Pelasgiótide, Tesaliótide y Ftiótide) se atribuye a
              Alevas el Rojo, en el s. VI a.C. Pese a ella, el alfabeto tesalio, estrechamente emparentado con el beocio, se extendió
              por todo el territorio sin diferencias regionales significativas, y las inscripciones tesalias en alfabeto jónico
              muestran una notación homogénea de las vocales medias largas. Pelasgiótide es la región mejor documentada, lo que refleja la posición de
              Larisa como la polis tesalia más influyente.</>, <>The division of Thessaly into four tetrads (Histiaeotis, Pelasgiotis, Thessaliotis and Phthiotis) is attributed to
              Aleuas the Red, in the 6th c. BC. Despite it, the Thessalian alphabet, closely related to the Boeotian one, spread over
              the whole territory without significant regional differences, and the Thessalian inscriptions in the Ionic alphabet
              show a homogeneous notation of the long mid vowels. Pelasgiotis is the best documented region, which reflects the
              position of Larisa as the most influential Thessalian polis.</>)}
            </p>
          </Card>
        </Sec>

        {selRegion && (() => {
          const t = REGION_TRAITS_TES[selRegion.id];
          const col = REGION_COLORS[selRegion.id];
          return (
            <Sec title={`⤷ ${T(selRegion.name)}`} sub={tr(`${selRegion.value} inscripciones · capital: ${t.capital}`, `${selRegion.value} inscriptions · capital: ${T(t.capital)}`)}>
              <Stats>
                <Stat label={tr("Inscripciones", "Inscriptions")} value={selRegion.value} accent={col} />
                <Stat label={tr("s. V a.C.", "5th c. BC")} value={selRegion.chronoV} />
                <Stat label={tr("Transición V–IV", "5th–4th c. transition")} value={selRegion.chronoVIV} />
                <Stat label={tr("s. IV a.C.", "4th c. BC")} value={selRegion.chronoIV} />
                {selRegion.chronoPost > 0 && <Stat label={tr("Posterior al s. IV", "After the 4th c.")} value={selRegion.chronoPost} />}
              </Stats>
              <Card style={{ marginBottom: 10 }}><p style={{ ...PROSE, color: C.text }}>{renderDesc(t.intro)}</p></Card>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 16 }}>
                {t.rasgos.map((r, i) => (
                  <Card key={r.label} accent={i === 0 ? col : null} style={{ padding: "9px 14px" }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: i === 0 ? col : C.amber, marginBottom: 3, fontFamily: "var(--fh)" }}>
                      {renderGreekText(r.label)}</div>
                    <p style={{ ...PROSE, fontSize: 12, color: C.text }}>{renderDesc(r.text)}</p>
                  </Card>
                ))}
              </div>
              <Table rowHeader={0} color={C.tesalio} head={tr(["Inscripción", "Texto", "Datación", "Rasgos"], ["Inscription", "Text", "Date", "Features"])}
                rows={REGION_INSCRIPTIONS_TES[selRegion.id].map((ins) => [
                  <span style={{ whiteSpace: "nowrap" }}><Ref src={ins.src} id={ins.id} /></span>,
                  <span className="greek" style={{ whiteSpace: "pre-line", fontSize: 13 }}>{renderGreekText(ins.text)}</span>,
                  <span style={{ color: C.dim, fontSize: 11.5 }}>{T(ins.date)}</span>,
                  <span style={{ color: C.muted, fontSize: 11.5 }}>{ins.desc ? renderDesc(ins.desc) : ""}</span>,
                ])} />
            </Sec>
          );
        })()}

        <Sec title={tr("Cronología por tétrada", "Chronology by tetrad")} sub={tr(`Composición de las ${nRegional} inscripciones con adscripción regional`, `Composition of the ${nRegional} inscriptions with a regional ascription`)}
          note={tr("Los testimonios de Histiótide y Tesaliótide se concentran en el s. IV a.C., mientras que en Pelasgiótide el grupo más numeroso es el del s. V a.C. Las inscripciones datadas en la transición entre los ss. V y IV a.C. se cuentan aparte. El único testimonio posterior al s. IV es I.Dodone Lhôte 8B (ss. III-II a.C.), procedente de Mondea, en Perrebia, pero en dialecto de Pelasgiótide.", "The evidence from Histiaeotis and Thessaliotis is concentrated in the 4th c. BC, whereas in Pelasgiotis the largest group is that of the 5th c. BC. Inscriptions dated to the transition between the 5th and 4th c. BC are counted separately. The only testimony later than the 4th c. is I.Dodone Lhôte 8B (3rd–2nd c. BC), from Mondaia, in Perrhaebia, but in the dialect of Pelasgiotis.")}>
          <Bars data={REGIONS_TES} keys={["chronoV", "chronoVIV", "chronoIV", "chronoPost"]} height={260}
            colors={{ chronoV: SIGLO_COLORS.V, chronoVIV: SIGLO_COLORS["V-IV"], chronoIV: SIGLO_COLORS.IV, chronoPost: SIGLO_COLORS["III-II"] }}
            labels={tr({ chronoV: "s. V a.C.", chronoVIV: "Transición V–IV", chronoIV: "s. IV a.C.", chronoPost: "Posterior al s. IV a.C." }, { chronoV: "5th c. BC", chronoVIV: "5th–4th c. transition", chronoIV: "4th c. BC", chronoPost: "After the 4th c. BC" })} />
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={C.tesalio} value={sub} onChange={setSub} items={tr([
          ["cifras", "El dialecto tesalio en números", "inscripciones, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", `${RASGOS_TES.length} rasgos, en el orden del capítulo`],
          ["compartidos", "Compartidos con el beocio", "rasgos eólicos comunes y dobles adscripciones"],
        ], [
          ["cifras", "The Thessalian dialect in numbers", "inscriptions, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", `${RASGOS_TES.length} features, in the order of the chapter`],
          ["compartidos", "Shared with Boeotian", "common Aeolic features and double ascriptions"],
        ])} />
        {sub === "cifras" && <>
        <Sec title={tr("El tesalio, dialecto “extranjero” más representado", "Thessalian, the best represented “foreign” dialect")}>
          <Stats>
            <Stat label={tr("Inscripciones tesalias", "Thessalian inscriptions")} value={String(TOTAL_TES)} accent={C.tesalio} sub={tr(`el ${pct(TOTAL_TES)}% del corpus dialectal`, `${pct(TOTAL_TES)}% of the dialect corpus`)} />
            <Stat label={tr("En el corpus", "In the corpus")} value={tr("3.er dialecto", "3rd dialect")} sub={tr("tras el dórico y el jónico-ático-koiné", "after Doric and Attic-Ionic-Koine")} accent={C.amber} />
            <Stat label={tr("Tétradas representadas", "Tetrads represented")} value="3 / 4" sub={tr("Pelasg. · Histiót. · Tesaliót.", "Pelasg. · Hist. · Thessal.")} />
          </Stats>
          <Card>
            <p style={PROSE}>
              {tr(<>Piccinini (2017: 111-122) y Chapinal-Heras (2021: 133) han planteado que la relación entre Tesalia y Dodona habría sido
              más superficial que la de otras regiones como Beocia, por el carácter propagandístico de los testimonios literarios y
              la escasez de topónimos tesalios en el corpus. El análisis conjunto de las evidencias lleva a matizar esa visión: tanto
              el contenido de las laminillas, que mencionan asentamientos y comunidades tesalias, como sus rasgos dialectales son
              indicios sólidos de una <b style={{ color: C.text }}>vinculación profunda y continuada</b> entre el oráculo y Tesalia.</>, <>Piccinini (2017: 111-122) and Chapinal-Heras (2021: 133) have suggested that the relationship between Thessaly and Dodona
              was more superficial than that of other regions such as Boeotia, because of the propagandistic character of the literary
              testimonies and the scarcity of Thessalian toponyms in the corpus. A joint analysis of the evidence leads to a more
              nuanced view: both the content of the lamellae, which mention Thessalian settlements and communities, and their dialect
              features are solid indications of a <b style={{ color: C.text }}>deep and continuous connection</b> between the oracle
              and Thessaly.</>)}
            </p>
          </Card>
        </Sec>

        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
          <AdscripcionTable data={ADSCRIPCION_TES} color={C.tesalio} />
        </Sec>

        <Sec title={tr("Tesalio en contexto", "Thessalian in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Tesalio" height={300} left={200} />
        </Sec>

        <Sec title={tr("Distribución cronológica", "Chronological distribution")}
          sub={tr("El grueso del material se concentra entre finales del s. V y la primera mitad del s. IV a.C.; decrece de forma acusada en la segunda mitad del s. IV, y los únicos testimonios posteriores son los dos textos de I.Dodone Lhôte 8 (ss. III-II a.C.), entre ellos la consulta pública de Mondea (8B)", "The bulk of the material is concentrated between the late 5th and the first half of the 4th c. BC; it declines sharply in the second half of the 4th c., and the only later testimonies are the two texts of I.Dodone Lhôte 8 (3rd–2nd c. BC), among them the public inquiry of Mondaia (8B)")}>
          <Bars data={CHRONO_DETAIL_TES.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={300} rotate={-35} />
        </Sec>

        <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr("Temas de consulta de las inscripciones tesalias", "Subjects of the Thessalian inquiries")}>
          <Temas data={THEMES_TES} color={C.tesalio} height={360} />
          <p style={{ ...PROSE, fontSize: 11.5, marginTop: 8 }}>
            {tr(<>Predominan las preguntas de índole religiosa, seguidas de las relativas a actividades laborales o comerciales y de las
            familiares y matrimoniales; {THEMES_TES[0].value} inscripciones no han podido clasificarse por su temática.</>, <>Religious questions predominate, followed by those about work or commercial activities and about family and marriage;
            {THEMES_TES[0].value} inscriptions could not be classified by subject.</>)}
          </p>
        </Sec>

        <Sec title={tr("Alfabeto", "Alphabet")}
          note={tr(`El ${pct(ALF_TES.milesio, TOTAL_TES)}% de las inscripciones tesalias (${ALF_TES.milesio} de ${TOTAL_TES}) emplean el alfabeto milesio o no presentan un alfabeto epicórico reconocible. El resto se distribuye entre el alfabeto tesalio (${ALF_TES.tesalio}), que deriva de los de Eubea y Beocia, por lo que la diferenciación es a menudo difícil; el local de Dodona que propuso Lhôte (${ALF_TES.dodona}), y un testimonio aislado en alfabeto occidental. Entre las de alfabeto tesalio figuran I.Dodone DVC 307A y 2103A, que los editores atribuyen al alfabeto eleo o eubeo: la autopsia muestra en 307A la lambda asimétrica ascendente, exclusiva del tesalio, aunque la consulta se cuenta como dudosa, porque Lhôte considera probable en CIOD que el alfabeto sea el de Dodona, y en 2103A la combinación de sigma de tres trazos y delta lunada, con chi roja, de modo que la adscripción de 2103A al tesalio depende precisamente del alfabeto; en 934A, la sigma curva (Ϛ) descarta el alfabeto beocio (Candel Lozano, en prensa), aunque la adscripción se cuenta como dudosa, porque el alfabeto, tesalio para los editores, podría ser eubeo según Méndez Dosuna (2016: 126) y es el de Dodona según Lhôte en CIOD. La clasificación de 1351A como occidental es la de los editores; Méndez Dosuna (2018a: 287) señala que el alfabeto es compatible con el tesalio salvo por el uso de ⟨Ξ⟩ en lugar de la ⟨Χ⟩ esperable en un alfabeto rojo, variante que podría ser característica de Histiótide.`, `In ${pct(ALF_TES.milesio, TOTAL_TES)}% of the Thessalian inscriptions (${ALF_TES.milesio} of ${TOTAL_TES}) the Milesian alphabet is used or no recognizable epichoric alphabet can be identified. The rest are divided between the Thessalian alphabet (${ALF_TES.tesalio}), which derives from those of Euboea and Boeotia, so that the distinction is often difficult; the local alphabet of Dodona proposed by Lhôte (${ALF_TES.dodona}); and a single example in the western alphabet. Among those in the Thessalian alphabet are I.Dodone DVC 307A and 2103A, which the editors ascribe to the Elean or Euboean alphabet: the autopsy shows in 307A the asymmetrical rising <i>lambda</i>, exclusive to Thessalian, although the inquiry is counted as uncertain, because Lhôte considers it probable in CIOD that the alphabet is that of Dodona, and in 2103A the combination of three-stroke <i>sigma</i> and lunate <i>delta</i>, with red <i>chi</i>, so that the ascription of 2103A to Thessalian depends precisely on the alphabet; in 934A, the curved <i>sigma</i> (Ϛ) rules out the Boeotian alphabet (Candel Lozano, in press), although the ascription is counted as uncertain, because the alphabet, Thessalian for the editors, might be Euboean according to Méndez Dosuna (2016: 126) and is that of Dodona according to Lhôte in CIOD. The classification of 1351A as western is that of the editors; Méndez Dosuna (2018a: 287) points out that the alphabet is compatible with Thessalian except for the use of ⟨Ξ⟩ instead of the ⟨Χ⟩ expected in a red alphabet, a variant that might be characteristic of Histiaeotis.`)}>
          <DonutLegend data={ALF_TES_PIE} height={230} valueColor={C.tesalio} />
        </Sec>

        </>}
        {sub === "rasgos" && <>
        <Sec title={tr("Rasgos dialectales tesalios", "Thessalian dialectal features")} sub={tr(`${RASGOS_TES.length} rasgos identificados en el corpus, en el orden del capítulo: fonética (§3), morfología (§4), sintaxis (§5) y léxico (§6)`, `${RASGOS_TES.length} features identified in the corpus, in the order of the chapter: phonology (§3), morphology (§4), syntax (§5) and vocabulary (§6)`)}>
          <RasgoExplorer rasgos={RASGOS_TES} texts={RASGO_TEXTS_TES} color={C.tesalio} />
        </Sec>
        </>}
        {sub === "compartidos" && <CompartidosTesBeoc desde="tesalio" />}
      </>}

      {tab === "vowels" && <>
        <Sec title={tr("Notación de las vocales medias largas", "Notation of the long mid vowels")} sub={tr("Inscripciones tesalias con grafías identificables para las vocales largas (§3.1.1.1)", "Thessalian inscriptions with identifiable spellings for the long vowels (§3.1.1.1)")}>
          <Stats>{VOWEL_NOTATION_TES.map((v) => <Stat key={v.type} label={T(v.type)} value={v.n} sub={T(v.desc)} accent={v.color} noCase />)}</Stats>
          <DonutLegend data={VOWEL_NOTATION_TES.map((v) => ({ id: v.type, label: v.type, value: v.n, color: v.color, desc: v.desc, dvcs: v.dvcs }))}
            height={280} valueColor={C.tesalio} renderSub={(d) => <RefList dvcs={d.dvcs} />} />
        </Sec>

        <Sec title={tr(`Detalle de las ${VOWEL_EXAMPLES_TES.length} inscripciones`, `Details of the ${VOWEL_EXAMPLES_TES.length} inscriptions`)} sub={tr("Formas con notación de vocales largas", "Forms with notation of long vowels")}>
          <Table rowHeader={0} sticky maxHeight={480} color={C.tesalio} head={tr(["Inscripción", "Grupo", "Datación", "Región", "Formas"], ["Inscription", "Group", "Date", "Region", "Forms"])}
            rows={VOWEL_EXAMPLES_TES.map((r) => {
              const col = [null, NOTACION_COLORS.tesalia, NOTACION_COLORS.mezcla, NOTACION_COLORS.atica][r.cat];
              return [
                <span style={{ whiteSpace: "nowrap" }}><Ref src={r.src} id={r.id} /></span>,
                <span style={{ padding: "2px 7px", borderRadius: 4, fontSize: 10, color: col, border: `1px solid ${col}55`, whiteSpace: "nowrap" }}>
                  {renderGreekText(["", "ΕΙ/ΟΥ", tr("Mixta", "Mixed"), "Η/Ω"][r.cat])}</span>,
                <span style={{ color: C.muted, fontSize: 11.5 }}>{T(r.date)}</span>,
                <span style={{ color: C.muted, fontSize: 11.5 }}>{T(r.region)}</span>,
                <span style={{ fontStyle: "italic" }}>{renderGreekText(r.form)}</span>,
              ];
            })} />
        </Sec>

        <Sec title={tr("Sistema de notación vocálica", "System of vowel notation")} sub={tr("Evolución ortográfica del tesalio (Scarborough 2014: 1538)", "Orthographic development of Thessalian (Scarborough 2014: 1538)")}>
          <Table rowHeader={0} color={C.tesalio} head={tr(["Fuente etimológica", "Alfabeto tesalio arcaico", "Alfabeto tesalio reformado", "Ático posterior al 403"], ["Etymological source", "Archaic Thessalian alphabet", "Reformed Thessalian alphabet", "Attic after 403"])}
            rows={NOTATION_ROWS.map((row) => row.map((cell, j) => (
              <span className={j ? "greek" : undefined} style={{ fontSize: j ? 15 : 13, fontWeight: j === 2 ? 700 : 400,
                color: j === 0 ? C.amber : j === 2 ? C.green : C.text }}>{renderGreekText(cell)}</span>
            )))} />
        </Sec>

        <Sec title={tr("Teorías sobre el vocalismo tesalio", "Theories on Thessalian vocalism")} sub={tr("Interpretaciones de la notación de las vocales medias largas (§3.1.1.2)", "Interpretations of the notation of the long mid vowels (§3.1.1.2)")}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {THEORIES.map((t) => (
              <Card key={t.title}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.tesalio, fontFamily: "var(--fh)" }}>{t.title}</span>
                  <span style={{ fontSize: 11, color: C.muted }}>· {t.author}</span>
                </div>
                <p style={{ ...PROSE, color: C.text }}>{renderDesc(t.desc)}</p>
              </Card>
            ))}
          </div>
        </Sec>

        <Sec title={tr("Conclusiones", "Conclusions")}
          note={tr("Ninguno de los dos sistemas predomina con claridad en las consultas tesalias. Los dígrafos ⟨ΕΙ⟩ y ⟨ΟΥ⟩, que son la norma de la epigrafía tesalia desde la adopción del alfabeto jónico reformado, aparecen en 18 de las 29 inscripciones, y ⟨Η⟩ u ⟨Ω⟩, en 20. La alternancia no depende de la cronología (los tres grupos se concentran en el s. IV a.C.) ni de la región. La proporción de laminillas con ⟨Η⟩ u ⟨Ω⟩ (el 69%) es muy superior a la de la epigrafía tesalia (en torno al 34% de las inscripciones que discute Blümel 1982: 33-35), lo que se explica por el carácter informal y privado de las consultas, al margen de la koiné dialectal escrita que imponían los lapicidas oficiales (Helly 2018: 361-362), y quizá por la interferencia del dórico del santuario. Las laminillas reflejan así la práctica gráfica espontánea de los hablantes y, con ella, la ambigüedad fonológica que postula Scarborough (2014): unas vocales medias /e̞ː/ y /o̞ː/ que ninguna de las dos grafías jónicas representaba con exactitud. En cinco de las nueve que combinan las dos notaciones, sin embargo, ⟨Η⟩ y ⟨Ω⟩ solo aparecen en palabras del formulario o del vocabulario habitual de la consulta, que pudieron copiarse con su grafía.", "Neither of the two systems clearly prevails in the Thessalian inquiries. The digraphs ⟨ΕΙ⟩ and ⟨ΟΥ⟩, which are the norm in Thessalian epigraphy from the adoption of the reformed Ionic alphabet onwards, appear in 18 of the 29 inscriptions, and ⟨Η⟩ or ⟨Ω⟩ in 20. The alternation depends neither on chronology (the three groups are concentrated in the 4th c. BC) nor on region. The proportion of lamellae with ⟨Η⟩ or ⟨Ω⟩ (69%) is much higher than in Thessalian epigraphy (around 34% of the inscriptions discussed by Blümel 1982: 33-35), which can be explained by the informal and private character of the inquiries, outside the written dialectal koine imposed by the official stonecutters (Helly 2018: 361-362), and perhaps by interference from the Doric of the sanctuary. The lamellae thus reflect the spontaneous graphic practice of the speakers and, with it, the phonological ambiguity postulated by Scarborough (2014): mid vowels /e̞ː/ and /o̞ː/ that neither of the two Ionic spellings represented exactly. In five of the nine that combine the two notations, however, ⟨Η⟩ and ⟨Ω⟩ appear only in words of the formulary or of the usual vocabulary of the inquiry, which may have been copied with their spelling.")} />
      </>}

      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones tesalias", "The Thessalian inscriptions")} sub={tr("Agrupadas por región, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by region, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo load={ANEXOS.tesalio} color={C.tesalio} grupo={(r) => r[4]} orden={["Pelasgiótide", "Histiótide", "Tesaliótide", "Región sin precisar"]} />
        </Sec>
      )}
    </ChapterLayout>
  );
}
