// Capítulos 9-12: el jónico-ático y la koiné en las laminillas oraculares de Dodona.
import { useState } from "react";
import { T, tr } from "../i18n/index.js";
import { C, DIALECT_COLORS, ORO, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, miles, pct } from "../data/corpus.js";
import {
  ADSCRIPCION_ATI, ADSCRIPCION_JAK, ADSCRIPCION_JON, ADSCRIPCION_KOI, ALF_JAK_PIE, ANEXO_JAK, CERTEZA_JAK, CHRONO_ATI, CHRONO_DETAIL_JAK,
  CHRONO_JON, CHRONO_KOI, RASGOS_JAK, RASGOS_TABLA_JAK, RASGO_TEXTS_JAK, SECCIONES_ATI, SECCIONES_JON, SECCIONES_KOI, SIGLO_IV_JAK, SUBGRUPOS_JAK,
  THEMES_ATI, THEMES_JAK, THEMES_JON, THEMES_KOI, TOPONYMS_JAK, TOTAL_JAK,
} from "../data/jonicoAtico.js";
import { fmtDvc, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, DonutLegend, Temas } from "../components/charts.jsx";
import { Ref } from "../components/Inscriptions.jsx";
import { Card, ChapterLayout, EventTable, RasgoExplorer, Sec, Secciones, SourceList, Stat, Stats, SubNav, TablaRasgos } from "../components/ui.jsx";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { Anexo } from "../components/Anexo.jsx";
import DoricMap from "../components/maps/DoricMap.jsx";
import { JAK_LAND_PATH } from "../components/maps/coastlines.js";

const COLOR = DIALECT_COLORS.jonicoAtico;

const TABS = tr([
  { id: "context", l: "Contexto histórico", i: "📜" },
  { id: "map", l: "Mapa y topónimos", i: "🗺️" },
  { id: "profile", l: "Perfil dialectal", i: "Η" },
  { id: "subgrupos", l: "Jónico, ático y koiné", i: "Ω" },
  { id: "anexo", l: "Las inscripciones", i: "Ψ" },
], [
  { id: "context", l: "Historical context", i: "📜" },
  { id: "map", l: "Map and toponyms", i: "🗺️" },
  { id: "profile", l: "Dialect profile", i: "Η" },
  { id: "subgrupos", l: "Ionic, Attic and Koine", i: "Ω" },
  { id: "anexo", l: "The inscriptions", i: "Ψ" },
]);

// Mapa de los topónimos y etnónimos (cap. 7.3.1, §2), con la ventana de la figura de la tesis (jak_8_mapa_procedencias).
const VISTA_JAK = { lon0: 14.0, lon1: 24.6, lat0: 35.0, lat1: 42.5 };
const MARES_JAK = [{ t: tr("Mar Jónico", "Ionian Sea"), lon: 18.3, lat: 38.2 }, { t: tr("Mar Egeo", "Aegean Sea"), lon: 24.3, lat: 36.4 }];
const REGIONES_JAK = [{ t: tr("EPIRO", "EPIRUS"), lon: 20.9, lat: 39.95 }, { t: tr("PELOPONESO", "PELOPONNESE"), lon: 22.2, lat: 37.45 },
  { t: tr("ITALIA", "ITALY"), lon: 16.2, lat: 40.7 }, { t: tr("SICILIA", "SICILY"), lon: 14.75, lat: 37.4 }];
const NOTAS_JAK = [tr("Lugares citados en las inscripciones del capítulo, no territorios de habla jónico-ática.", "Places cited in the inscriptions of the chapter, not Attic-Ionic-speaking territories."),
  tr("El tamaño del símbolo es proporcional al número de menciones.", "The size of the symbol is proportional to the number of mentions."),
  tr("Sin cartografiar: Mesene o Mesina y el etnónimo Τισατε͂ς.", "Not mapped: Messene or Messana and the ethnic Τισατε͂ς.")];
const MENCIONES_JAK = TOPONYMS_JAK.flatMap((t) => t.mentions.map((m) => ({ ...m, place: t.name })));
const SEG_JAK = MENCIONES_JAK.filter((m) => m.certain).length;

// Menciones de un lugar (o de todos, con `lugar`): inscripción, forma, tipo y certeza, como en el mapa del dórico.
const MencionesLista = ({ mentions, lugar = false }) => (
  <div style={{ display: "grid", gridTemplateColumns: lugar ? "repeat(auto-fill, minmax(240px, 1fr))" : "1fr", gap: 6, margin: "10px 0" }}>
    {mentions.map((m) => (
      <div key={`${m.ref}-${m.form}`} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 4, padding: "7px 10px", borderRadius: 6,
        background: m.certain ? fade(COLOR, 0.06) : "rgba(120,90,40,0.04)",
        border: `1px ${m.certain ? "solid" : "dashed"} ${m.certain ? fade(COLOR, 0.25) : C.border}` }}>
        <span style={{ fontSize: 12, color: C.heading }}>{renderDesc(fmtDvc(m.ref))}</span>
        <span style={{ fontSize: 9.5, color: m.certain ? COLOR : C.dim, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>
          {m.certain ? tr("segura", "secure") : tr("dudosa", "uncertain")}</span>
        <span className="greek" style={{ fontSize: 14, color: C.heading }}>{renderGreekText(m.form)}</span>
        <span style={{ fontSize: 10.5, color: C.muted, fontStyle: "italic" }}>{lugar ? `${T(m.place)} · ${T(m.type)}` : T(m.type)}</span>
        <span style={{ fontSize: 10.5, color: C.dim, gridColumn: "1 / -1" }}>{T(m.date)}</span>
      </div>
    ))}
  </div>
);

const n = (s) => SUBGRUPOS_JAK.find((x) => x.name === s).value;

// Capítulos 10-12: datos de cada subgrupo y una síntesis de su comentario.
const SUBGRUPOS = {
  jon: {
    nombre: "jónico", cap: "Cap. 7.3.2", titulo: tr("Cap. 7.3.2. El jónico", "Ch. 7.3.2. Ionic"), color: "#3c9d8f", total: n("Jónico"), adscripcion: ADSCRIPCION_JON, crono: CHRONO_JON,
    temas: THEMES_JON, secciones: SECCIONES_JON,
    texto: <>
      {tr(<>Se separa del ático por la η tras ε, ι y ρ, el hiato de εο, εω y εε, la geminada σσ, las desinencias -αται, -ατο y, en el
      jónico de Asia Menor, el tercer alargamiento compensatorio (εἰρωτᾶι), como en <Ref src="Lhôte" id="100A" />, la consulta del
      comerciante Esquilino, y <Ref src="DVC" id="1881A" />. El ἐντελέες sin contraer de <Ref src="DVC" id="2319A" /> hace jonio un
      texto que Crespo y Giannakis (2019: 53 n. 2) contaban como mezcla de jónico y koiné, y el ὠφελέατ[ο] de{" "}
      <Ref src="DVC" id="206A" /> lo es también, aunque los editores lo atribuyan a la koiné. <Ref src="DVC" id="4162B" />, con -μεν,
      se cuenta en el tesalio como doble adscripción. El único consultante del corpus al que puede atribuirse con fundamento un
      origen eubeo es el Ὀνήριμος de <Ref src="DVC" id="2217A" />, con el rotacismo eretrio en su nombre; la consulta se cuenta como
      jónica segura porque el artículo τὴν̣ asegura el jónico-ático (cap. 7.3.2, §4.7).</>, <>It is distinguished from Attic by η after ε, ι and ρ, the hiatus of εο, εω and εε, the geminate σσ, the endings
      -αται and -ατο and, in the Ionic of Asia Minor, the third compensatory lengthening (εἰρωτᾶι), as in <Ref src="Lhôte" id="100A" />, the
      inquiry of the merchant Aeschylinus, and <Ref src="DVC" id="1881A" />. The uncontracted ἐντελέες of <Ref src="DVC" id="2319A" /> makes
      Ionic a text that Crespo and Giannakis (2019: 53 n. 2) counted as a mixture of Ionic and Koine, and the ὠφελέατ[ο] of{" "}
      <Ref src="DVC" id="206A" /> is Ionic too, although the editors ascribe it to the Koine. <Ref src="DVC" id="4162B" />, with -μεν,
      is counted in Thessalian as a double ascription. The only inquirer in the corpus to whom a Euboean origin can be ascribed with good
      reason is the Ὀνήριμος of <Ref src="DVC" id="2217A" />, with the Eretrian rhotacism in his name; the inquiry is counted as securely Ionic
      because the article τὴν̣ secures Attic-Ionic (ch. 7.3.2, §4.7).</>)}
    </>,
  },
  ati: {
    nombre: "ático", cap: "Cap. 7.3.3", titulo: tr("Cap. 7.3.3. El ático", "Ch. 7.3.3. Attic"), color: "#4a4e7a", total: n("Ático"), adscripcion: ADSCRIPCION_ATI, crono: CHRONO_ATI,
    temas: THEMES_ATI, secciones: SECCIONES_ATI,
    texto: <>
      {tr(<>Lo identifican la ᾱ tras ε, ι y ρ, la contracción de εο y εω y, en algunas consultas, ττ, οὖν y la monoptongación de ηι en ει.
      Los consultantes áticos rara vez declaran su origen, y solo uno, Diógneto, se presenta como ateniense (<Ref src="Lhôte" id="23" />).
      Otros pueden relacionarse con Atenas por el dialecto y la prosopografía, con la cautela que impone la abundancia de fuentes
      atenienses, como el Fanóstrato de <Ref src="DVC" id="123" />, si es el rico ateniense del círculo de Timoteo (Chaniotis 2017: 64), o
      el esclavo Kittos de <Ref src="DVC" id="1411" />, si es el herrero de una lista ateniense de fíalas (McArthur 2019: 274-279). A
      diferencia de las jonias, solo cuatro de las diecisiete consultas tratan del trabajo, el comercio o los viajes.{" "}
      <Ref src="DVC" id="424B" /> se cuenta como jónico-ática sin precisar, porque πο̅ς no excluye el jónico en las inscripciones
      (Buck 1955: §68.4).</>, <>It is identified by ᾱ after ε, ι and ρ, the contraction of εο and εω and, in some inquiries, ττ, οὖν and the
      monophthongization of ηι to ει. Attic inquirers rarely state their origin, and only one, Diognetus, presents himself as an
      Athenian (<Ref src="Lhôte" id="23" />). Others can be connected with Athens through dialect and prosopography, with the caution
      imposed by the abundance of Athenian sources, such as the Phanostratus of <Ref src="DVC" id="123" />, if he is the wealthy Athenian
      of the circle of Timotheus (Chaniotis 2017: 64), or the slave Kittos of <Ref src="DVC" id="1411" />, if he is the smith of an
      Athenian list of phialai (McArthur 2019: 274-279). Unlike the Ionic inquiries, only four of the seventeen deal with work, trade or
      travel. <Ref src="DVC" id="424B" /> is counted as Attic-Ionic of unspecified variety, because πο̅ς does not exclude Ionic in
      the inscriptions (Buck 1955: §68.4).</>)}
    </>,
  },
  koi: {
    nombre: "koiné", cap: "Cap. 7.3.4", titulo: tr("Cap. 7.3.4. La koiné", "Ch. 7.3.4. The Koine"), color: "#8a3a6a", total: n("Koiné"), adscripcion: ADSCRIPCION_KOI, crono: CHRONO_KOI,
    temas: THEMES_KOI, secciones: SECCIONES_KOI,
    texto: <>
      {tr(<>Solo se cuenta como koiné la consulta con un rasgo propio o fechada desde finales del s. IV a.C. sin rasgos exclusivos del
      ático o del jónico. Ese límite se apoya en la cronología de la propia koiné: sus rasgos aparecen en los documentos macedonios desde
      mediados del s. IV a.C., su fijación se sitúa en torno al congreso de Corinto del 338/7 a.C. y su difusión llega con las conquistas
      de Alejandro. Cinco consultas lo son por la fecha, como la de Isodemo (<Ref src="Lhôte" id="52" />) o la de
      Θεόφαντος (<Ref src="DVC" id="2510" />), y otras dos son dudosas: <Ref src="Lhôte" id="65B" />, que solo conserva εἴ ἐστι, y{" "}
      <Ref src="DVC" id="2899A" />, cuyo único rasgo jónico-ático, ἐπερωτᾶι, es común con el tesalio. La única en que el
      híbrido πράσσοι no puede deberse sin más al dórico, <Ref src="DVC" id="3033A" />, se cuenta como mezcla porque su consultante lleva un nombre dórico.</>, <>An inquiry is counted as Koine only if it has a feature of its own or is dated from the late 4th c. BC onwards without
      features exclusive to Attic or Ionic. That limit rests on the chronology of the Koine itself: its features appear in Macedonian
      documents from the middle of the 4th c. BC, its fixing is placed around the Congress of Corinth of 338/7 BC, and its diffusion
      comes with the conquests of Alexander. Five inquiries are Koine because of their date, such as that of Isodemus
      (<Ref src="Lhôte" id="52" />) or that of Θεόφαντος (<Ref src="DVC" id="2510" />), and two more are uncertain:{" "}
      <Ref src="Lhôte" id="65B" />, which preserves only εἴ ἐστι, and <Ref src="DVC" id="2899A" />, whose only Attic-Ionic feature,
      ἐπερωτᾶι, is shared with Thessalian. The only one in which the hybrid πράσσοι cannot simply be due to Doric, <Ref src="DVC" id="3033A" />, is
      counted as a mixture because its inquirer bears a Doric name.</>)}
    </>,
  },
};

// ── Contexto histórico (§2 de los caps. 7.3.1-7.3.4): síntesis, testimonios literarios y acontecimientos ──
const BIG = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 };
const CONTEXTO = {
  grupo: {
    nav: tr("El grupo jónico-ático", "The Attic-Ionic group"), navSub: tr("cap. 7.3.1 · la unidad del grupo y unos consultantes lejanos", "ch. 7.3.1 · the unity of the group and inquirers from afar"), color: COLOR,
    titulo: tr("El jónico, el ático y la koiné", "Ionic, Attic and the Koine"), sub: tr("Un grupo dialectal unitario de fronteras difusas", "A unitary dialectal group with blurred boundaries"),
    intro: <>
      {tr(<>El jónico y el ático forman un grupo dialectal unitario, que Buck (1955: 8) incluye, junto al eólico y al arcadio-chipriota, en la
      división oriental del griego y que comparte un conjunto de innovaciones prehistóricas, entre ellas la anteriorización de la ᾱ
      heredada, que se fecha hacia el 1000 a.C., en vísperas de la colonización ática de Jonia. La frontera entre ambos se difuminó con
      el tiempo: tras las guerras médicas el ático desplazó al jónico como dialecto de mayor prestigio y, del contacto entre atenienses y
      jonios en la liga de Delos, surgió el llamado gran ático, mientras que el eubeo comparte con el ático tantas innovaciones que
      Colvin (2007: 35-36) observa que el grupo podría llamarse con igual razón ático-eubeo-jónico. La koiné parte de ese gran ático,
      pero no se identifica con ningún dialecto anterior: su forma más característica es un híbrido como πράσσω, que no es ni ático
      (πράττω) ni jonio (πρήσσω).</>, <>Ionic and Attic form a unitary dialectal group, which Buck (1955: 8) includes, together with Aeolic and Arcado-Cypriot, in the
      eastern division of Greek, and which shares a set of prehistoric innovations, among them the fronting of inherited ᾱ, dated to
      around 1000 BC, on the eve of the Attic colonization of Ionia. The boundary between the two became blurred over time: after the
      Persian Wars Attic displaced Ionic as the most prestigious dialect, and the contact between Athenians and Ionians in the Delian
      League gave rise to so-called Great Attic, while Euboean shares so many innovations with Attic that Colvin (2007: 35-36) observes
      that the group could with equal justice be called Attic-Euboean-Ionic. The Koine derives from that Great Attic, but cannot be
      identified with any earlier dialect: its most characteristic form is a hybrid such as πράσσω, which is neither Attic (πράττω) nor
      Ionic (πρήσσω).</>)}
    </>,
    bloques: [
      [tr("Tres variedades difíciles de separar", "Three varieties difficult to separate"), <>
        {tr(<>Para los documentos de la época en que se fijó la koiné, Crespo (2010a: 144) señala que la escasez y la brevedad de los textos,
        la identidad gráfica de las posibles diferencias fonéticas y la parquedad de rasgos que distinguen el ático de la koiné impiden
        decidir si las grafías reproducen el ático usado fuera del Ática, el gran ático o la koiné. Las laminillas, todavía más breves,
        comparten ese límite, y solo cuando conservan un rasgo exclusivo de una variedad pueden atribuirse a ella.</>, <>For the documents of the period in which the Koine took shape, Crespo (2010a: 144) points out that the scarcity and
        brevity of the texts, the graphic identity of the possible phonetic differences and the paucity of features distinguishing Attic
        from the Koine make it impossible to decide whether the spellings reflect the Attic used outside Attica, Great Attic or the
        Koine. The lamellae, which are even briefer, share that limitation, and only when they preserve a feature exclusive to one
        variety can they be ascribed to it.</>)}
      </>],
      [tr("Consultantes que venían de lejos", "Inquirers from afar"), <>
        {tr(<>Ni el Epiro ni sus vecinos hablaban jónico o ático, y las regiones donde se hablaban, como Jonia, Eubea o el Ática, apenas dejan
        huella en los topónimos de las consultas. Es raro que el consultante declare su patria, salvo excepciones como Porino, el
        Κυμαῖος de <Ref src="DVC" id="35A" /> (segunda mitad del s. IV a.C.), y el ateniense Diógneto de <Ref src="Lhôte" id="23" />{" "}
        (segunda mitad del s. IV a.C.). Los lugares que mencionan son sobre todo destinos de viajes por el Jónico y el Adriático, por las
        mismas vías que seguían los dóricos de las colonias (véase “Mapa y topónimos”).</>, <>Neither Epirus nor its neighbours spoke Ionic or Attic, and the regions where these were spoken, such as Ionia, Euboea or
        Attica, leave hardly any trace in the toponyms of the inquiries. It is rare for inquirers to state their homeland, with
        exceptions such as Porinus, the Κυμαῖος of <Ref src="DVC" id="35A" /> (second half of the 4th c. BC), and the Athenian Diognetus
        of <Ref src="Lhôte" id="23" /> (second half of the 4th c. BC). The places they mention are above all destinations of voyages
        across the Ionian Sea and the Adriatic, along the same routes as the Dorians of the colonies (see “Map and toponyms”).</>)}
      </>],
    ],
  },
  jon: {
    nav: tr("El jónico", "Ionic"), navSub: tr("cap. 7.3.2 · Eubea, Jonia y Dodona", "ch. 7.3.2 · Euboea, Ionia and Dodona"), color: "#3c9d8f",
    titulo: tr("Eubea, Jonia y Dodona", "Euboea, Ionia and Dodona"), sub: tr("Una relación antigua, pero indirecta", "An ancient but indirect relationship"),
    intro: <>
      {tr(<>Los eubeos fueron, según Piccinini (2017: 45-49), los primeros griegos de fuera del Epiro que entraron en contacto con el santuario,
      y su presencia en el bajo Adriático y en el Jónico desde el s. VIII a.C. sería clave para que Dodona saliera de su ámbito regional en
      la segunda mitad del s. VII a.C., aunque se trata de una reconstrucción indirecta. En la época de las laminillas, en cambio, los
      consultantes jonios llegaban de lugares muy distintos, desde Asia Menor hasta las colonias de Occidente, sin que ninguna ciudad jonia
      mantuviera con el oráculo una relación pública comparable a la de Atenas.</>, <>According to Piccinini (2017: 45-49), the Euboeans were the first Greeks from outside Epirus to come into contact with
      the sanctuary, and their presence in the lower Adriatic and the Ionian Sea from the 8th c. BC onwards would have been decisive for
      Dodona to move beyond its regional sphere in the second half of the 7th c. BC, although this is an indirect reconstruction. In the
      period of the lamellae, by contrast, Ionian inquirers came from very different places, from Asia Minor to the colonies of the
      West, and no Ionian city maintained a public relationship with the oracle comparable to that of Athens.</>)}
    </>,
    fuentes: [
      { author: tr("Heródoto IV, 33, 1-2", "Herodotus 4.33.1-2"), type: tr("Historia, s. V a.C.", "History, 5th c. BC"),
        desc: tr("Las ofrendas de los hiperbóreos pasaban de pueblo en pueblo hasta el Adriático y, hacia el sur, los dodoneos eran los primeros griegos en recibirlas; desde Dodona bajaban al golfo Malíaco y recorrían Eubea de ciudad en ciudad hasta Caristo, de donde pasaban a Tenos y a Delos. Moscati Castelnuovo (2005: 143-146) y Piccinini (2017: 46-48) ven en ese relevo un rito paneubeo, del que quedaba excluida Andros, y lo relacionan con el final de la guerra lelantina, hacia mediados del s. VII a.C.", "The offerings of the Hyperboreans passed from people to people as far as the Adriatic and, southwards, the Dodonaeans were the first Greeks to receive them; from Dodona they went down to the Malian Gulf and travelled through Euboea from city to city as far as Carystus, whence they passed to Tenos and Delos. Moscati Castelnuovo (2005: 143-146) and Piccinini (2017: 46-48) see in this relay a pan-Euboean rite, from which Andros was excluded, and connect it with the end of the Lelantine War, around the middle of the 7th c. BC.") },
      { author: tr("Filócoro y Hesíodo (Str. VII, 7, 10)", "Philochorus and Hesiod (Str. 7.7.10)"), type: tr("Geografía, s. I a.C.", "Geography, 1st c. BC"),
        desc: tr("Filócoro sostenía que la región de Dodona se había llamado Helopia, como una parte de Eubea, apoyándose en unos versos de Hesíodo. El nombre no prueba una relación directa, porque Helopia se llamaban también una ciudad de la Dolopia y un lugar del territorio de Tespias.", "Philochorus held that the region of Dodona had been called Hellopia, like a part of Euboea, on the strength of some lines of Hesiod. The name does not prove a direct relationship, because a city of Dolopia and a place in the territory of Thespiae were also called Hellopia.") },
      { author: tr("Plutarco, Licofrón, Pausanias y Pseudo-Escimno", "Plutarch, Lycophron, Pausanias and Pseudo-Scymnus"), type: tr("Relatos de fundación", "Foundation stories"),
        desc: tr("Los eretrios habrían habitado Corcira antes de la llegada del corintio Carícrates (Plu. Quaest. Graec. 11 = Mor. 293a-b); los abantes de Elefénor, la isla de Otrono y Amantia (Lyc. Alex. 1034-1046); locrios y abantes habrían fundado Tronio (Paus. V, 22, 3-4), y unos eubeos desviados a su regreso de Troya, Órico (Ps.-Scymn. 441-443). La arqueología no confirma ningún asentamiento eubeo estable: fueron navegantes de paso y no colonos.", "The Eretrians are said to have inhabited Corcyra before the arrival of the Corinthian Charicrates (Plu. Quaest. Graec. 11 = Mor. 293a-b); the Abantes of Elephenor, the island of Othronus and Amantia (Lyc. Alex. 1034-1046); Locrians and Abantes are said to have founded Thronium (Paus. 5.22.3-4), and some Euboeans driven off course on their return from Troy, Oricum (Ps.-Scymn. 441-443). Archaeology confirms no permanent Euboean settlement: they were seafarers passing through, not colonists.") },
      { author: tr("Heródoto II, 55-57", "Herodotus 2.55-57"), type: tr("Historia, s. V a.C.", "History, 5th c. BC"),
        desc: tr("Heródoto, un jonio de Halicarnaso, recogió de boca de las sacerdotisas de Dodona, Promenea, Timárete y Nicandra, la versión local del origen del oráculo, la de la paloma negra llegada desde la Tebas de Egipto, y la contrastó con el relato de los sacerdotes de Tebas.", "Herodotus, an Ionian from Halicarnassus, heard from the priestesses of Dodona, Promeneia, Timarete and Nicandra, the local version of the origin of the oracle, that of the black dove that came from Egyptian Thebes, and compared it with the account of the priests of Thebes.") },
    ],
    bloques: [
      [tr("El rastro de Eubea en las laminillas", "The trace of Euboea in the lamellae"), <>
        {tr(<>Es mucho más tenue de lo que esas tradiciones harían esperar, porque el eubeo se distingue mal del ático, con el que comparte ττ,
        ρρ, ξένος y la monoptongación de ηι en ει (Buck 1955: §39.a, §186). El antropónimo Ὀνήριμος de <Ref src="DVC" id="2217A" />{" "}
        (segunda mitad del s. IV a.C.), con el rotacismo de Eretria, apunta a la isla (Méndez Dosuna 2016: 131), y no cabe descartar un
        autor eretrio en <Ref src="DVC" id="214A" /> ni en <Ref src="DVC" id="424B" />, cuyo verbo puede ser también el βόλομαι de Eretria.
        Los editores mencionan el alfabeto eubeo, como única posibilidad o junto a otras, en dieciséis inscripciones, y la autopsia ha
        mostrado que al menos dos, <Ref src="DVC" id="2103A" /> y <Ref src="DVC" id="307A" />, están escritas en alfabeto tesalio. Solo en{" "}
        <Ref src="DVC" id="2810A" /> (primera mitad del s. V a.C.) concuerda la lengua con ese alfabeto, porque [ναυ]κλε̅ρέ[ο̅ν] presenta
        la η procedente de ᾱ, ajena al dórico y al eólico, y la consulta se cuenta, por ello, como jónico-ática dudosa.</>, <>It is much fainter than those traditions would lead one to expect, because Euboean is hard to distinguish from Attic,
        with which it shares ττ, ρρ, ξένος and the monophthongization of ηι to ει (Buck 1955: §39.a, §186). The personal name Ὀνήριμος in{" "}
        <Ref src="DVC" id="2217A" /> (second half of the 4th c. BC), with the rhotacism of Eretria, points to the island (Méndez Dosuna
        2016: 131), and an Eretrian author cannot be ruled out in <Ref src="DVC" id="214A" /> or in <Ref src="DVC" id="424B" />, whose
        verb may also be the Eretrian βόλομαι. The editors mention the Euboean alphabet, as the only possibility or alongside others, in
        sixteen inscriptions, and the autopsy has shown that at least two, <Ref src="DVC" id="2103A" /> and <Ref src="DVC" id="307A" />,
        are written in the Thessalian alphabet. Only in <Ref src="DVC" id="2810A" /> (first half of the 5th c. BC) does the language
        agree with that alphabet, since [ναυ]κλε̅ρέ[ο̅ν] shows the η from ᾱ, which is foreign to Doric and Aeolic, and the inquiry is therefore counted as uncertain Attic-Ionic.</>)}
      </>],
      [tr("Comerciantes y navegantes jonios", "Ionian merchants and seafarers"), <>
        {tr(<>El εἰρωτᾶι de <Ref src="DVC" id="1881A" /> (principios del s. IV a.C.) y de <Ref src="Lhôte" id="100A" /> (primer cuarto del
        s. IV a.C.) remite al jónico minorasiático. Esquilino pregunta en esta última si le conviene navegar hacia el Adriático, en los
        años en que Dionisio el Viejo refundaba el emporio de Adria, y unos navegantes dudan entre quedarse en Ambracia o partir hacia
        Μεσσήνην en <Ref src="Lhôte" id="106A" /> (s. IV a.C.); ocho de las quince consultas jónicas se refieren al trabajo o al comercio.</>, <>The εἰρωτᾶι of <Ref src="DVC" id="1881A" /> (early 4th c. BC) and of <Ref src="Lhôte" id="100A" /> (first quarter of the
        4th c. BC) points to the Ionic of Asia Minor. In the latter, Aeschylinus asks whether it is advisable for him to sail to the
        Adriatic, in the years when Dionysius the Elder was refounding the emporion of Adria, and some seafarers hesitate between staying
        in Ambracia and setting out for Μεσσήνην in <Ref src="Lhôte" id="106A" /> (4th c. BC); eight of the fifteen Ionic inquiries concern
        work or trade.</>)}
      </>],
    ],
  },
  ati: {
    nav: tr("El ático", "Attic"), navSub: tr("cap. 7.3.3 · Atenas y Dodona", "ch. 7.3.3 · Athens and Dodona"), color: "#4a4e7a",
    titulo: tr("Atenas y Dodona", "Athens and Dodona"), sub: tr("La relación mejor documentada de un estado de habla jónico-ática con el santuario", "The best documented relationship between an Attic-Ionic-speaking state and the sanctuary"),
    intro: <>
      {tr(<>Atenas es el estado de habla jónico-ática cuya relación con Dodona mejor puede seguirse, desde el s. V a.C. hasta época
      helenística. Ninguna fuente sitúa a atenienses en Dodona antes de Temístocles, el interés de la ciudad crece desde mediados del
      s. V a.C. y alcanza su punto culminante en el s. IV a.C., y las diecisiete consultas áticas del corpus se distribuyen de la misma
      manera, con cuatro del s. V a.C., tres de la transición y diez del s. IV a.C. El número de atenienses hubo de ser mayor, porque
      muchas consultas jónico-áticas sin precisar pudieron salir de sus manos.</>, <>Athens is the Attic-Ionic-speaking state whose relationship with Dodona can best be traced, from the 5th c. BC to the
      Hellenistic period. No source places Athenians at Dodona before Themistocles; the city's interest grows from the middle of the
      5th c. BC and reaches its peak in the 4th c. BC, and the seventeen Attic inquiries of the corpus are distributed in the same way,
      with four from the 5th c. BC, three from the transition and ten from the 4th c. BC. The number of Athenians must have been
      greater, because many Attic-Ionic inquiries of unspecified variety may have been theirs.</>)}
    </>,
    eventos: [
      { event: tr("Temístocles en Molosia", "Themistocles in Molossia"), date: tr("tras su ostracismo", "after his ostracism"), agent: tr("Temístocles, Admeto", "Themistocles, Admetus"),
        desc: tr("Huyó a Corcira y de allí a Molosia, donde se acogió como suplicante al rey Admeto (Th. I, 136); según Plutarco, el oráculo le indicó dirigirse al homónimo del dios, el Gran Rey (Plu. Them. 28, 5).", "He fled to Corcyra and from there to Molossia, where he took refuge as a suppliant with King Admetus (Th. 1.136); according to Plutarch, the oracle told him to go to the god's namesake, the Great King (Plu. Them. 28.5).") },
      { event: tr("Intervención en Acarnania", "Intervention in Acarnania"), date: tr("mediados del s. V a.C.", "mid-5th c. BC"), agent: tr("Atenas", "Athens"),
        desc: tr("Las relaciones se estrechan con la presencia ateniense en Acarnania (Th. I, 108, 5; II, 68).", "Relations grow closer with the Athenian presence in Acarnania (Th. 1.108.5; 2.68).") },
      { event: tr("Ciudadanía ateniense de Táripas", "Athenian citizenship of Tharyps"), date: tr("ca. 428-424 a.C.", "ca. 428-424 BC"), agent: tr("Táripas, Alcetas, Aribas", "Tharyps, Alcetas, Arybbas"),
        desc: tr("El rey moloso, educado en Atenas, recibió la ciudadanía, que se concedió después a su hijo Alcetas y se recordó en el 343/2 a.C. a su nieto Aribas, refugiado en Atenas tras ser expulsado por Filipo II (Iust. XVII, 3, 9-13; Plu. Pyrrh. 1, 4; Cabanes 2020: 147).", "The Molossian king, educated in Athens, received citizenship, which was later granted to his son Alcetas and recalled in 343/2 BC for his grandson Arybbas, who had taken refuge in Athens after being expelled by Philip II (Just. 17.3.9-13; Plu. Pyrrh. 1.4; Cabanes 2020: 147).") },
      { event: tr("Dedicatoria de una victoria naval", "Dedication for a naval victory"), date: tr("s. V a.C.", "5th c. BC"), agent: tr("los atenienses", "the Athenians"),
        desc: tr("Ἀθεναῖοι ἀπὸ Πελοπον[ν]εσίον ναυμαχίᾳ νικέσαντες ἀ[νέθεσαν], en alfabeto ático anterior a la reforma (Carapanos 1878: 47, n.º 20 = I.Molossie 8). La batalla no puede precisarse: Fraenkel pensó en Cecrifalia (459-458 a.C.); Dittenberger y Piccinini (2017: 144-145), en la victoria de Formión en Patras (429 a.C.), y Cabanes (2020: 209), en la intervención en Síbota (433 a.C.).", "Ἀθεναῖοι ἀπὸ Πελοπον[ν]εσίον ναυμαχίᾳ νικέσαντες ἀ[νέθεσαν], in the Attic alphabet before the reform (Carapanos 1878: 47, no. 20 = I.Molossie 8). The battle cannot be identified with certainty: Fraenkel thought of Cecryphaleia (459-458 BC), Dittenberger and Piccinini (2017: 144-145) of Phormio's victory off Patrae (429 BC), and Cabanes (2020: 209) of the intervention at Sybota (433 BC).") },
      { event: tr("Respuestas leídas por Demóstenes", "Responses read out by Demosthenes"), date: tr("348/7 a.C.", "348/7 BC"), agent: tr("el pueblo ateniense", "the Athenian people"),
        desc: tr("Dos respuestas del Zeus de Dodona ordenan enviar teoros, sacrificar tres bueyes a Zeus Naio y uno a Dione, dedicar una mesa de bronce junto a la ofrenda del pueblo ateniense y celebrar sacrificios públicos a Dioniso (D. XXI, 51-54).", "Two responses of Zeus of Dodona order the sending of <i>theoroi</i>, the sacrifice of three oxen to Zeus Naios and one to Dione, the dedication of a bronze table beside the offering of the Athenian people and the celebration of public sacrifices to Dionysus (D. 21.51-54).") },
      { event: tr("La estatua de Dione", "The statue of Dione"), date: tr("años de Olimpíade", "time of Olympias"), agent: tr("Atenas, Olimpíade", "Athens, Olympias"),
        desc: tr("Según Hipérides, el dios ordenó embellecer la estatua de Dione, y la ciudad le hizo un rostro nuevo, le preparó un rico adorno y envió una procesión con un sacrificio costoso, lo que provocó las quejas de Olimpíade, que reclamaba como suya Molosia (Hyp. Eux. 24-26).", "According to Hyperides, the god ordered the statue of Dione to be adorned, and the city made it a new face, prepared rich ornaments for it and sent a procession with a costly sacrifice, which provoked the complaints of Olympias, who claimed Molossia as her own (Hyp. Eux. 24-26).") },
      { event: tr("Trigo del Epiro", "Grain from Epirus"), date: tr("ca. 330 a.C.", "ca. 330 BC"), agent: tr("Leócrates, Cleopatra", "Leocrates, Cleopatra"),
        desc: tr("Leócrates, huido de Atenas tras Queronea, compró trigo a la reina Cleopatra en el Epiro y lo llevó a Léucade y a Corinto (Lycurg. Leocr. 26), cuando la región exportaba grano (Cabanes 2020: 141).", "Leocrates, who had fled Athens after Chaeronea, bought grain from Queen Cleopatra in Epirus and carried it to Leucas and Corinth (Lycurg. Leoc. 26), at a time when the region exported grain (Cabanes 2020: 141).") },
    ],
    fuentes: [
      { author: tr("Esquilo, Sófocles y Eurípides", "Aeschylus, Sophocles and Euripides"), type: tr("Tragedia, s. V a.C.", "Tragedy, 5th c. BC"),
        desc: tr("Dodona es un hito geográfico en las Suplicantes (A. Supp. 256-259), interviene en la historia de Ío en el Prometeo encadenado (A. Pr. 659-661, 829-835) y desempeña un papel decisivo en las Traquinias, que conocen el roble, las peleíades y los <i>selloi</i> (S. Tr. 171-172, 1166-1168); la Andrómaca de Eurípides presupone un público familiarizado con la Molosia (Piccinini 2017: 142-144).", "Dodona is a geographical landmark in the Suppliants (A. Supp. 256-259), plays a part in the story of Io in Prometheus Bound (A. Pr. 659-661, 829-835) and has a decisive role in the Trachiniae, which know the oak, the Peleiades and the <i>selloi</i> (S. Tr. 171-172, 1166-1168); the Andromache of Euripides presupposes an audience familiar with Molossia (Piccinini 2017: 142-144).") },
      { author: tr("Demóstenes, Dinarco y Jenofonte", "Demosthenes, Dinarchus and Xenophon"), type: tr("Oratoria y tratados, s. IV a.C.", "Oratory and treatises, 4th c. BC"),
        desc: tr("Demóstenes alude a los oráculos de Dodona favorables a la ciudad (D. XVIII, 253; XIX, 299) y Dinarco hace leer uno que advertía contra sus dirigentes (Din. I, 78); Jenofonte aconseja consultar a Dodona y a Delfos antes de su reforma financiera con la misma fórmula de las laminillas, εἰ λῷον καὶ ἄμεινον εἴη ἂν τῇ πόλει (X. Vect. 6, 2-3).", "Demosthenes alludes to the oracles of Dodona favourable to the city (D. 18.253; 19.299) and Dinarchus has one read out that warned against its leaders (Din. 1.78); Xenophon advises consulting Dodona and Delphi before his financial reform with the same formula as the lamellae, εἰ λῷον καὶ ἄμεινον εἴη ἂν τῇ πόλει (X. Vect. 6.2-3).") },
      { author: tr("Plutarco y Pausanias", "Plutarch and Pausanias"), type: tr("Biografía y periégesis", "Biography and periegesis"),
        desc: tr("Las sacerdotisas de Dodona habrían advertido a la ciudad que guardara las alturas de Ártemis (Plu. Phoc. 28, 4); el oráculo que habría ordenado colonizar Sicilia, entendido como una exhortación a la expedición del 415 a.C. (Paus. VIII, 11, 12), procede con toda probabilidad de una colección de oráculos (Piccinini 2017: 144 n. 57).", "The priestesses of Dodona are said to have warned the city to guard the heights of Artemis (Plu. Phoc. 28.4); the oracle that supposedly ordered the colonization of Sicily, understood as an exhortation to the expedition of 415 BC (Paus. 8.11.12), in all likelihood comes from a collection of oracles (Piccinini 2017: 144 n. 57).") },
    ],
    bloques: [
      [tr("El culto de Dodona en Atenas", "The cult of Dodona in Athens"), <>
        {tr(<>Las cuentas del Erecteion del 409/8 y del 408/7 a.C. mencionan un altar de Dione, un sitial del teatro de Dioniso está dedicado a la
        diosa en el s. IV a.C. y en el s. I a.C. se dedicaba todavía en la Acrópolis un altar a Zeus Naio; un decreto del 263/2 a.C.
        recuerda que el santuario de Bendis en el Pireo se fundó de acuerdo con una respuesta de Dodona (Piccinini 2017: 137-140).</>, <>The accounts of the Erechtheum for 409/8 and 408/7 BC mention an altar of Dione, a seat in the theatre of Dionysus is
        dedicated to the goddess in the 4th c. BC, and in the 1st c. BC an altar to Zeus Naios was still being dedicated on the Acropolis;
        a decree of 263/2 BC recalls that the sanctuary of Bendis in the Piraeus was founded in accordance with a response from Dodona
        (Piccinini 2017: 137-140).</>)}
      </>],
      [tr("Las ofrendas de los atenienses", "The offerings of the Athenians"), <>
        {tr(<>Las ofrendas muestran la devoción privada: entre los bronces hallados en el santuario figura la placa de un cofrecillo con la
        dedicatoria Διὶ Ναΐῳ Φιλῖνος Ἀθηναῖος (I.Molossie 25), y el atleta Μηνόδωρος Γναίου Ἀθηναῖος venció dos veces en las Naia de
        Dodona, según la base de su estatua en Delos (I.Molossie 257).</>, <>The offerings show private devotion: among the bronzes found in the sanctuary is the plaque of a small casket with the
        dedication Διὶ Ναΐῳ Φιλῖνος Ἀθηναῖος (I.Molossie 25), and the athlete Μηνόδωρος Γναίου Ἀθηναῖος won twice at the Naia of Dodona, according to the base of
        his statue on Delos (I.Molossie 257).</>)}
      </>],
      [tr("Atenienses seguros y posibles en las laminillas", "Secure and possible Athenians in the lamellae"), <>
        {tr(<>Lhôte (2006: XIII) observó que, a partir de ca. 400 a.C., acuden a Dodona atenienses en número considerable, pero solo uno lo declara:
        Diógneto, hijo de Aristomedes, se presenta como ateniense en <Ref src="Lhôte" id="23" />. Los demás se relacionan con Atenas por
        indicios de distinta solidez: Isodemo pregunta si le conviene casarse mientras reside en Atenas (<Ref src="Lhôte" id="52" />); Aristón, de
        lengua ática, pregunta por un viaje a Siracusa (<Ref src="Lhôte" id="103A" />); el esclavo Kittos (<Ref src="DVC" id="1411" />) podría
        ser el mismo que aparece en una lista ateniense de fíalas (McArthur 2019: 274-279), y Fanóstrato pregunta por su amistad con un
        Ifícrates que Chaniotis (2017: 64) identifica con el general ateniense (<Ref src="DVC" id="123" />). Lhôte considera
        también atenienses a Exacón (<Ref src="Lhôte" id="130A" />), por su dialecto (2006: 16), y a Nike (<Ref src="Lhôte" id="141A" />), que residiría en una
        colonia corintia (2006: 293); ambos textos, con
        alguna forma dórica, se cuentan entre las mezclas.</>, <>Lhôte (2006: XIII) observed that from ca. 400 BC Athenians came to Dodona in considerable numbers, but only one says
        so: Diognetus, son of Aristomedes, presents himself as an Athenian in <Ref src="Lhôte" id="23" />. The others are connected with
        Athens by evidence of varying strength: Isodemus asks whether he should marry while residing in Athens
        (<Ref src="Lhôte" id="52" />); Ariston, whose language is Attic, asks about a journey to Syracuse (<Ref src="Lhôte" id="103A" />);
        the slave Kittos (<Ref src="DVC" id="1411" />) may be the same as the one who appears in an Athenian list of phialai (McArthur
        2019: 274-279), and Phanostratus asks about his friendship with an Iphicrates whom Chaniotis (2017: 64) identifies with the
        Athenian general (<Ref src="DVC" id="123" />). Lhôte also considers Exacon (<Ref src="Lhôte" id="130A" />),
        because of his dialect (2006: 16), and Nike (<Ref src="Lhôte" id="141A" />), who would have lived in a Corinthian colony (2006: 293), to be
        Athenians; both texts, with some Doric form, are counted
        among the mixtures.</>)}
      </>],
    ],
  },
  koi: {
    nav: tr("La koiné", "The Koine"), navSub: tr("cap. 7.3.4 · formación y llegada al Epiro", "ch. 7.3.4 · formation and arrival in Epirus"), color: "#8a3a6a",
    titulo: tr("La formación de la koiné y su llegada al Epiro", "The formation of the Koine and its arrival in Epirus"), sub: tr("Del gran ático a la lengua común de los griegos", "From Great Attic to the common language of the Greeks"),
    intro: <>
      {tr(<>La koiné es, en esencia, una variedad ampliada e internacional del ático, con una fuerte influencia jonia (Colvin 2007: 65). Sus
      raíces se remontan a la Atenas posterior a las guerras médicas, y el paso decisivo fue su adopción por la corte macedonia. Esa lengua
      pudo llegar al Epiro, que desde mediados del s. IV a.C. se hallaba en la órbita de Macedonia, pero la cercanía no llevó la koiné a
      sus documentos: no es descabellado que hubiera hablantes de koiné entre los consultantes desde finales del s. IV a.C., y las siete
      consultas de koiné del corpus son todas de esa fecha o posteriores, pero el material no sostiene una koiné en Dodona en el s. V a.C.
      ni en la primera mitad del s. IV a.C.</>, <>The Koine is, in essence, an expanded and international variety of Attic, with a strong Ionic influence (Colvin 2007:
      65). Its roots go back to the Athens of the period after the Persian Wars, and the decisive step was its adoption by the Macedonian
      court. That language may have reached Epirus, which from the middle of the 4th c. BC lay in the orbit of Macedonia, but proximity
      did not bring the Koine into its documents: it is not far-fetched to suppose that there were Koine speakers among the inquirers
      from the late 4th c. BC onwards, and the seven Koine inquiries of the corpus all date from then or later, but the material does
      not support a Koine at Dodona in the 5th c. BC or in the first half of the 4th c. BC.</>)}
    </>,
    eventos: [
      { event: tr("Liga de Delos", "Delian League"), date: tr("478/7 a.C.", "478/7 BC"), agent: tr("Atenas y los jonios", "Athens and the Ionians"),
        desc: tr("El ático desplaza al jónico como dialecto de prestigio, y el contacto en la flota, las cleruquías y el comercio da lugar al gran ático, que renuncia a sus rasgos más locales (Bubenik 2014: 278-279; Colvin 2007: 65).", "Attic displaces Ionic as the prestige dialect, and contact in the fleet, the cleruchies and trade gives rise to Great Attic, which gives up its most local features (Bubenik 2014: 278-279; Colvin 2007: 65).") },
      { event: tr("El ático, lengua de la liga", "Attic, the language of the League"), date: tr("s. V a.C.", "5th c. BC"), agent: tr("Atenas y sus aliados", "Athens and its allies"),
        desc: tr("El decreto de la moneda, los pesos y las medidas se graba en ático en ciudades de otros dialectos (Crespo 2006: 94-96; 2014a: 310-311), y los tratados citan en ático el juramento de la otra parte (Crespo 2004: 109-110).", "The decree on coinage, weights and measures is inscribed in Attic in cities of other dialects (Crespo 2006: 94-96; 2014a: 310-311), and the treaties quote the oath of the other party in Attic (Crespo 2004: 109-110).") },
      { event: tr("Acuerdos en ático fuera de Atenas", "Agreements in Attic outside Athens"), date: tr("ca. 370-360 a.C.", "ca. 370-360 BC"), agent: "Tegea, Argos",
        desc: tr("El ático registra acuerdos entre estados griegos, mientras en el Peloponeso surgen <i>koinai</i> regionales con formas híbridas (Crespo 2014b: 65-66).", "Attic records agreements between Greek states, while regional <i>koinai</i> with hybrid forms emerge in the Peloponnese (Crespo 2014b: 65-66).") },
      { event: tr("Lengua oficial de Macedonia", "Official language of Macedonia"), date: tr("Filipo II (360/59-336 a.C.)", "Philip II (360/59-336 BC)"), agent: tr("los temenidas", "the Temenids"),
        desc: tr("El ático de la administración se convierte en la lengua oficial del reino (Bubenik 2014: 279; Brixhe y Panayotou 1988: 246; Hatzopoulos 2018: 300-301); sus rasgos aparecen en las inscripciones más antiguas halladas en Macedonia (Crespo 2012: 122 n. 10), como la carta de Filipo II a los katlestai hallada cerca de Olevéni (IG X,2,2 1), que Hatzopoulos (1982: 21-42) fecha en el 345 a.C. y Arena (2003: 81-82) atribuye, con cautela, a Filipo V y al 206 a.C., y la delimitación del territorio de Filipos por Alejandro (SEG 34:664; 330 a.C.).", "The Attic of the administration becomes the official language of the kingdom (Bubenik 2014: 279; Brixhe and Panayotou 1988: 246; Hatzopoulos 2018: 300-301); its features appear in the earliest inscriptions found in Macedonia (Crespo 2012: 122 n. 10), such as the letter of Philip II to the katlestai found near Oleveni (IG X,2,2 1), which Hatzopoulos (1982: 21-42) dates to 345 BC and Arena (2003: 81-82) ascribes, with caution, to Philip V and 206 BC, and the delimitation of the territory of Philippi by Alexander (SEG 34:664; 330 BC).") },
      { event: tr("Congreso de Corinto", "Congress of Corinth"), date: tr("338/7 a.C.", "338/7 BC"), agent: tr("Filipo II, Atenas", "Philip II, Athens"),
        desc: tr("El juramento de los atenienses como miembros de la liga, IG II² 236, con κατὰ [θ]άλασ[σαν], es el primer documento con la σσ de la koiné; Crespo (2010a: 142-145; 2010b: 132-134) atribuye su fijación a una elección consciente de la corte de Filipo II.", "The oath of the Athenians as members of the League, IG II² 236, with κατὰ [θ]άλασ[σαν], is the first document with the σσ of the Koine; Crespo (2010a: 142-145; 2010b: 132-134) ascribes its fixing to a conscious choice of the court of Philip II.") },
      { event: tr("Alejandro el Moloso y Olimpíade", "Alexander the Molossian and Olympias"), date: tr("342-331 a.C.", "342-331 BC"), agent: tr("Filipo II, Alejandro, Olimpíade", "Philip II, Alexander, Olympias"),
        desc: tr("Filipo entrega a Alejandro, criado en Pela, la Casopea y las ciudades eleas, y el reino moloso llega al golfo de Ambracia; tras su muerte en Italia, Olimpíade gobierna Molosia, que queda en estrecha dependencia de Macedonia (Cabanes 2020: 147-149).", "Philip hands over to Alexander, brought up at Pella, Cassopaea and the Elean cities, and the Molossian kingdom reaches the Ambracian Gulf; after his death in Italy, Olympias governs Molossia, which remains closely dependent on Macedonia (Cabanes 2020: 147-149).") },
      { event: tr("La lengua común de los griegos", "The common language of the Greeks"), date: tr("desde finales del s. IV a.C.", "from the late 4th c. BC"), agent: tr("Alejandro y sus sucesores", "Alexander and his successors"),
        desc: tr("La koiné se convierte en la lengua oficial de un territorio inmenso; el término κοινὴ διάλεκτος procede probablemente de los gramáticos alejandrinos de los ss. III-II a.C. (Colvin 2007: 63; Bubenik 2014: 279-280).", "The Koine becomes the official language of an immense territory; the term κοινὴ διάλεκτος probably comes from the Alexandrian grammarians of the 3rd-2nd c. BC (Colvin 2007: 63; Bubenik 2014: 279-280).") },
    ],
    bloques: [
      [tr("Macedonia, el Epiro y el santuario", "Macedonia, Epirus and the sanctuary"), <>
        {tr(<>Las fuentes emparentaban el habla de los macedonios con la de etolios y epirotas (Méndez Dosuna 2012: 133-134), y Estrabón recuerda
        que algunos llamaban Macedonia a todo el territorio hasta Corcira (Str. VII, 7, 8). Los macedonios acudían también al santuario:
        Méndez Dosuna (2012: 144-145) atribuye al macedonio la pregunta de Κεβάλιος en <Ref src="DVC" id="2493A" /> (principios del
        s. IV a.C.), y Pirro dedicó en Dodona los escudos de los macedonios vencidos (Paus. I, 13, 3).</>, <>The sources related the speech of the Macedonians to that of the Aetolians and Epirotes (Méndez Dosuna 2012: 133-134),
        and Strabo recalls that some called the whole territory as far as Corcyra Macedonia (Str. 7.7.8). The Macedonians also came to
        the sanctuary: Méndez Dosuna (2012: 144-145) ascribes to Macedonian the question of Κεβάλιος in <Ref src="DVC" id="2493A" /> (early
        4th c. BC), and Pyrrhus dedicated at Dodona the shields of the defeated Macedonians (Paus. 1.13.3).</>)}
      </>],
      [tr("La koiné en los documentos y en las consultas", "The Koine in the documents and in the inquiries"), <>
        {tr(<>Las inscripciones del Epiro de los ss. III y II a.C. están escritas sobre todo en la <i>koiná</i> noroccidental, y los textos en koiné son muy
        escasos hasta época imperial (Filos 2018a: 231-232); las monedas del <i>koinon</i> mantienen Ἀπειρωτᾶν hasta el 167 a.C. y ningún
        consultante epirota se expresa solo en koiné (Lhôte 2006: 14-15). En las consultas de los dorios, la koiné penetra en rasgos
        aislados, como εἰ en el híbrido εἴ κα de <Ref src="DVC" id="2186A" /> (s. IV a.C.) o la contracción de ἐπερωτᾶι en{" "}
        <Ref src="Lhôte" id="22A" /> (ss. III-II a.C.). La única consulta de koiné cuyo consultante puede situarse es la de Isodemo, que
        pregunta por su residencia en Atenas (<Ref src="Lhôte" id="52" />), de modo que ninguna permite atribuir la koiné a un macedonio o a
        un epirota.</>, <>The inscriptions of Epirus of the 3rd and 2nd c. BC are written mostly in the Northwest Greek <i>koiná</i>, and texts in
        the Koine are very scarce until the Imperial period (Filos 2018a: 231-232); the coins of the <i>koinon</i> keep Ἀπειρωτᾶν until 167
        BC, and no inquiry by an Epirote is written solely in the Koine (Lhôte 2006: 14-15). In the inquiries of Dorians, the Koine
        penetrates in isolated features, such as εἰ in the hybrid εἴ κα of <Ref src="DVC" id="2186A" /> (4th c. BC) or the
        contraction of ἐπερωτᾶι in <Ref src="Lhôte" id="22A" /> (3rd-2nd c. BC). The only Koine inquiry whose inquirer can be located is
        that of Isodemus, who asks about his residence in Athens (<Ref src="Lhôte" id="52" />), so that none allows the Koine to be
        ascribed to a Macedonian or to an Epirote.</>)}
      </>],
    ],
  },
};

// Contexto de una variedad: síntesis, acontecimientos, testimonios literarios y otros bloques, como en los demás capítulos.
const ContextoHistorico = ({ c }) => <>
  <Sec title={c.titulo} sub={c.sub}>
    <Card style={{ padding: "18px 22px" }}><p style={BIG}>{c.intro}</p></Card>
  </Sec>
  {c.eventos && (
    <Sec title={tr("Contexto político", "Political context")} sub={tr("Acontecimientos que marcan la relación con el santuario y la difusión de la variedad", "Events that mark the relationship with the sanctuary and the spread of the variety")}>
      <EventTable rows={c.eventos} color={c.color} />
    </Sec>
  )}
  {c.fuentes && (
    <Sec title={tr("Testimonios literarios", "Literary evidence")}>
      <SourceList sources={c.fuentes} color={c.color} />
    </Sec>
  )}
  <Sec title={tr("En las laminillas y en el santuario", "In the lamellae and in the sanctuary")}>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: 12 }}>
      {c.bloques.map(([t, d]) => (
        <Card key={t} accent={c.color}>
          <div style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.heading, marginBottom: 6 }}>{t}</div>
          <p style={PROSE}>{d}</p>
        </Card>
      ))}
    </div>
  </Sec>
</>;

export default function JonicoAtico({ switcher }) {
  const [tab, setTab] = useState("context");
  const [sub, setSub] = useState("cifras");
  const [grupo, setGrupo] = useState("jon");
  const [ctx, setCtx] = useState("grupo");   // subpestaña del contexto histórico
  const [selPlace, setSelPlace] = useState(null);
  const place = TOPONYMS_JAK.find((t) => t.id === selPlace);
  const g = SUBGRUPOS[grupo];

  return (
    <ChapterLayout switcher={switcher} color={COLOR} accent={[C.terra, COLOR, C.blue, C.green]}
      title={tr(<>El <em style={{ fontWeight: 700, color: COLOR }}>jónico-ático</em> y la koiné en las laminillas oraculares de Dodona</>, <><em style={{ fontWeight: 700, color: COLOR }}>Attic-Ionic</em> and the Koine in the oracular lamellae of Dodona</>)}
      subtitle={tr("El grupo en su conjunto y el jónico, el ático y la koiné", "The group as a whole, and Ionic, Attic and the Koine")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_JAK)} sub={tr("ss. V–II a.C.", "5th–2nd c. BC")} accent={COLOR} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_JAK)}%`, `${pct(TOTAL_JAK)}%`)} sub={tr(`${TOTAL_JAK} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_JAK} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Seguras", "Secure")} value={String(CERTEZA_JAK.seguras)} sub={tr(`${CERTEZA_JAK.dudosas} dudosas o de solo nombre`, `${CERTEZA_JAK.dudosas} uncertain or name only`)} accent={C.blue} />
        <Stat label={tr("Koiné", "Koine")} value={String(n("Koiné"))} sub={tr("con prueba positiva", "with positive evidence")} accent="#8a3a6a" />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <SubNav color={CONTEXTO[ctx].color} value={ctx} onChange={setCtx}
          items={Object.entries(CONTEXTO).map(([id, x]) => [id, x.nav, x.navSub])} />
        <ContextoHistorico c={CONTEXTO[ctx]} />
      </>}

      {tab === "map" && <>
        <Sec title={tr("Topónimos y etnónimos en las consultas jónico-áticas y de koiné", "Toponyms and ethnics in the Attic-Ionic and Koine inquiries")}
          sub={tr(`Lugares citados en las inscripciones del capítulo, no territorios de habla jónico-ática: ${MENCIONES_JAK.length} menciones de ${TOPONYMS_JAK.length} lugares, ${SEG_JAK} de ellas seguras`, `Places cited in the inscriptions of the chapter, not Attic-Ionic-speaking territories: ${MENCIONES_JAK.length} mentions of ${TOPONYMS_JAK.length} places, ${SEG_JAK} of them secure`)}>
          {/* Cap. 7.3.1, §2: a diferencia de los demás capítulos, el mapa no muestra dónde se hablaba el dialecto. */}
          <Card accent={COLOR} style={{ marginBottom: 14 }}>
            <p style={PROSE}>
              {tr(<>Los lugares de este mapa no son los de las regiones donde se hablaban estas variedades, como Jonia, Eubea o el Ática, sino los citados
              en las inscripciones del capítulo, que en su mayor parte son aquellos a los que el consultante piensa viajar o en los que piensa
              residir: indican más bien destinos y no procedencias. Por eso este mapa, a diferencia de los de los demás dialectos, no rastrea la
              relación de un territorio con el santuario.</>, <>The places on this map are not those of the regions where these varieties were spoken, such as Ionia, Euboea or
              Attica, but those cited in the inscriptions of the chapter, which for the most part are places to which inquirers
              intend to travel or in which they intend to reside: they indicate destinations rather than places of origin. For this
              reason this map, unlike those of the other dialects, does not trace the relationship of a territory with the sanctuary.</>)}
            </p>
          </Card>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
            <div style={{ flex: "2 1 520px", minWidth: 0 }}>
              <DoricMap selected={selPlace} onSelect={setSelPlace} places={TOPONYMS_JAK} color={COLOR} view={VISTA_JAK} land={JAK_LAND_PATH}
                mares={MARES_JAK} regiones={REGIONES_JAK} notas={NOTAS_JAK}
                label={tr("Mapa de los topónimos y etnónimos mencionados en las consultas jónico-áticas y de koiné", "Map of the toponyms and ethnics mentioned in the Attic-Ionic and Koine inquiries")} />
            </div>
            <div style={{ flex: "1 1 240px", minWidth: 0 }}>
              {!place && (
                <Card>
                  <div style={{ fontFamily: "var(--fh)", fontSize: 15, color: C.heading, marginBottom: 6 }}>{tr("Los lugares en conjunto (el detalle de cada uno, en el mapa)", "The places as a whole (details of each on the map)")}</div>
                  <p style={PROSE}>
                    {tr(<>Los lugares dibujan sobre todo rutas marítimas: Apolonia, Ambracia, Alicia, Siracusa y el Adriático son destinos de viajes
                    de consultantes que navegaban por el Jónico y el Adriático, por las mismas vías que los dóricos de las colonias. Fuera de
                    esas rutas solo figuran los lugares de origen o de residencia de tres consultantes, Atenas y Cime; Escíone, en la
                    Calcídica, si es un topónimo, es el objeto de una pregunta y no la patria del consultante.</>, <>The places trace above all sea routes: Apollonia, Ambracia, Halicyae, Syracuse and the Adriatic are destinations of
                    voyages by inquirers who sailed the Ionian Sea and the Adriatic, along the same routes as the Dorians of the colonies.
                    Outside these routes appear only the places of origin or residence of three inquirers, Athens and Cyme; Scione, in
                    Chalcidice, if it is a toponym, is the object of a question and not the inquirer's homeland.</>)}
                  </p>
                  <Stats style={{ marginTop: 12, marginBottom: 0 }}>
                    <Stat label={tr("Seguras", "Secure")} value={String(SEG_JAK)} accent={COLOR} />
                    <Stat label={tr("Dudosas", "Uncertain")} value={String(MENCIONES_JAK.length - SEG_JAK)} accent={ORO} />
                  </Stats>
                </Card>
              )}
              {place && (
                <Card accent={place.seg ? COLOR : ORO}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6 }}>
                    <div>
                      <span style={{ fontFamily: "var(--fh)", fontSize: 19, fontWeight: 700, color: C.heading }}>{T(place.name)}</span>
                      <span style={{ fontStyle: "italic", color: C.muted, marginLeft: 8, fontSize: 14 }}>{renderGreekText(place.greek)}</span>
                    </div>
                    <button onClick={() => setSelPlace(null)} aria-label={tr("Cerrar", "Close")} style={{ color: C.dim, fontSize: 18 }}>×</button>
                  </div>
                  <div style={{ fontSize: 11, color: C.dim, margin: "2px 0 10px" }}>{T(place.ambito)}</div>
                  <MencionesLista mentions={place.mentions} />
                  <p style={{ ...PROSE, fontSize: 12 }}>{renderDesc(place.note)}</p>
                </Card>
              )}
            </div>
          </div>
        </Sec>
        <Sec title={tr("Menciones por lugar", "Mentions by place")} sub={tr(`Menciones seguras frente a restituidas o dudosas (n = ${MENCIONES_JAK.length})`, `Secure mentions as against restored or uncertain ones (n = ${MENCIONES_JAK.length})`)}>
          <Bars horizontal data={[...TOPONYMS_JAK].sort((a, b) => b.total - a.total || b.seg - a.seg).map((t) => ({ name: t.name, seguras: t.seg, dudosas: t.dud }))}
            keys={["seguras", "dudosas"]} height={340} left={130} unit={tr("menciones", "mentions")}
            colors={{ seguras: COLOR, dudosas: ORO }} labels={tr({ seguras: "Mención segura", dudosas: "Mención restituida o dudosa" }, { seguras: "Secure mention", dudosas: "Restored or uncertain mention" })} />
        </Sec>
        <Sec title={tr("Las menciones, una a una", "The mentions, one by one")}>
          <MencionesLista mentions={MENCIONES_JAK} lugar />
        </Sec>
      </>}

      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones jónico-áticas y de koiné", "The Attic-Ionic and Koine inscriptions")} sub={tr("Agrupadas por dialecto, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by dialect, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo rows={ANEXO_JAK} color={COLOR} grupo={(r) => r[4][0].toUpperCase() + r[4].slice(1)}
            orden={["Jónico", "Ático", "Koiné", "Jónico-ático sin precisar"]} />
        </Sec>
      )}

      {tab === "profile" && <>
        <SubNav color={COLOR} value={sub} onChange={setSub} items={tr([
          ["cifras", "El jónico-ático y la koiné en números", "adscripción, subgrupos, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos dialectales", `${RASGOS_TABLA_JAK.length} rasgos que separan el grupo de los demás dialectos`],
        ], [
          ["cifras", "Attic-Ionic and the Koine in numbers", "ascription, subgroups, chronology, subject matter and alphabet"],
          ["rasgos", "Dialectal features", `${RASGOS_TABLA_JAK.length} features that separate the group from the other dialects`],
        ])} />
        {sub === "cifras" && <>
          <Sec title={tr("El jónico-ático y la koiné en el corpus de Dodona", "Attic-Ionic and the Koine in the Dodona corpus")}>
            <Stats>
              <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_JAK)} accent={COLOR} sub={tr(`el ${pct(TOTAL_JAK)}% del corpus dialectal`, `${pct(TOTAL_JAK)}% of the dialect corpus`)} />
              <Stat label={tr("Dudosas o de solo nombre", "Uncertain or name only")} value={tr(`${pct(CERTEZA_JAK.dudosas, TOTAL_JAK)}%`, `${pct(CERTEZA_JAK.dudosas, TOTAL_JAK)}%`)} sub={tr(`${CERTEZA_JAK.dudosas} de ${TOTAL_JAK}`, `${CERTEZA_JAK.dudosas} of ${TOTAL_JAK}`)} accent={C.amber} />
              <Stat label={tr("Sin precisar", "Unspecified")} value={String(n("Sin precisar"))} sub={tr("jónico, ático o koiné", "Ionic, Attic or Koine")} accent={C.muted} />
            </Stats>
            <Card>
              <p style={PROSE}>
                {tr(<>Los editores, Crespo y Giannakis (2019: 50 n. 1) y Giannakis (2024a: 40-41) llaman koiné a casi todas estas consultas, incluidas las del s. V a.C. Con el criterio de la tesis (una
                consulta solo es de koiné si tiene un rasgo propio o si su fecha, desde finales del s. IV a.C., no deja lugar al ático o al
                jónico), la koiné del corpus se reduce a siete consultas, frente a las cien que Giannakis da como
                escritas solo en koiné: las demás son jónico-áticas sin precisar, áticas o jonias, carecen de rasgo jónico-ático visible
                o son mezclas. Lo que crece en el
                s. IV a.C. es el número de consultas jónico-áticas, no el de textos en koiné.</>, <>The editors, Crespo and Giannakis (2019: 50 n. 1) and Giannakis (2024a: 40-41) call almost all these inquiries Koine, including those of the 5th c. BC. With the criterion of the
                thesis (an inquiry is Koine only if it has a feature of its own or if its date, from the late 4th c. BC onwards, leaves no
                room for Attic or Ionic), the Koine of the corpus is reduced to seven inquiries, as against the hundred that Giannakis
                gives as written solely in Koine: the rest are Attic-Ionic of unspecified variety, Attic or Ionic, lack a
                visible Attic-Ionic feature or are mixtures. What grows in the 4th c. BC is the number of Attic-Ionic inquiries, not
                that of texts in the Koine.</>)}
              </p>
            </Card>
          </Sec>

          <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del capítulo", "Grounds for the ascription, degree of certainty and inquiries excluded from the chapter")}>
            <AdscripcionTable data={ADSCRIPCION_JAK} color={COLOR} />
          </Sec>

          <Sec title={tr("Subgrupos", "Subgroups")} sub={tr("Jónico, ático y koiné, y las consultas jónico-áticas cuya variedad no puede precisarse", "Ionic, Attic and Koine, and the Attic-Ionic inquiries whose variety cannot be specified")}>
            <Bars horizontal data={SUBGRUPOS_JAK} height={220} left={130} />
          </Sec>

          <Sec title={tr("El jónico-ático y la koiné en contexto", "Attic-Ionic and the Koine in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
            <Bars horizontal data={MACROGRUPOS} highlight="Jónico-ático-koiné" height={300} left={200} />
          </Sec>

          <Sec title={tr("Distribución cronológica", "Chronological distribution")} sub={tr(`El s. IV a.C. reúne ${SIGLO_IV_JAK} de las ${TOTAL_JAK} inscripciones; la koiné solo aparece desde finales de ese siglo`, `The 4th c. BC accounts for ${SIGLO_IV_JAK} of the ${TOTAL_JAK} inscriptions; the Koine appears only from the end of that century`)}>
            <Bars data={CHRONO_DETAIL_JAK.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={300} rotate={-35} />
          </Sec>

          <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr("Predominan las relativas al trabajo y al comercio, lo que concuerda con la presencia de comerciantes y marinos", "Those concerning work and trade predominate, in keeping with the presence of merchants and seafarers")}>
            <Temas data={THEMES_JAK} color={COLOR} height={330} />
          </Sec>

          <Sec title={tr("Alfabeto", "Alphabet")}
            note={tr("Todas las inscripciones del grupo emplean el alfabeto jónico reformado o uno que no puede identificarse, salvo I.Dodone DVC 3708A, que los editores atribuyen a una colonia elea del Epiro pese a su γεο̅εργέο̅ y su ἔσσται, 2810A, en la que ven el alfabeto eubeo, y 1012A, con los valores de Ω y Ο invertidos, como en Paros y Tasos. Varias conservan la notación ática anterior al 403/2 a.C., con Ε y Ο para las vocales largas.", "All the inscriptions of the group use the reformed Ionic alphabet or one that cannot be identified, except I.Dodone DVC 3708A, which the editors ascribe to an Elean colony in Epirus despite its γεο̅εργέο̅ and its ἔσσται, 2810A, in which they see the Euboean alphabet, and 1012A, with the values of Ω and Ο inverted, as in Paros and Thasos. Several preserve the Attic notation before 403/2 BC, with Ε and Ο for the long vowels.")}>
            <DonutLegend data={ALF_JAK_PIE} height={220} valueColor={COLOR} />
          </Sec>
        </>}
        {sub === "rasgos" && <>
          <Sec title={tr("Rasgos del jónico-ático y de la koiné en el corpus", "Features of Attic-Ionic and the Koine in the corpus")} sub={tr("Formas que distinguen una consulta jónico-ática y su documentación en el capítulo", "Forms that distinguish an Attic-Ionic inquiry and their documentation in the chapter")}
            note={tr(`Cada fila es un rasgo que separa el jónico-ático de los demás dialectos del corpus, con el apartado del cap. 7.3.1. En la última columna, el total de consultas con el rasgo visible y, entre paréntesis, las de adscripción segura y las dudosas. Una consulta puede tener varios rasgos, de modo que la suma supera las ${TOTAL_JAK} del capítulo.`, `Each row is a feature that separates Attic-Ionic from the other dialects of the corpus, with the section of ch. 7.3.1. The last column gives the total number of inquiries in which the feature is visible and, in brackets, those of secure and of uncertain ascription. An inquiry may have several features, so that the sum exceeds the ${TOTAL_JAK} of the chapter.`)}>
            <TablaRasgos color={COLOR} cabeceras={tr(["Forma\njónico-ática", "Forma de\nlos demás", "Otros dialectos\ncon el rasgo"], ["Attic-Ionic\nform", "Form in\nthe others", "Other dialects\nwith the feature"])}
              filas={RASGOS_TABLA_JAK.map((r) => ({ sec: `§${r.sec}`, rasgo: r.rasgo, celdas: [r.jak, r.otros, r.comparten], seg: r.seguras, dud: r.dudosas }))} />
          </Sec>
          <Sec title={tr("Los rasgos, uno a uno", "The features, one by one")} sub={tr(`Los ${RASGOS_JAK.length} apartados del cap. 7.3.1 (§4-§7), con su explicación y las inscripciones que citan`, `The ${RASGOS_JAK.length} sections of ch. 7.3.1 (§4-§7), with their explanation and the inscriptions they cite`)}>
            <RasgoExplorer rasgos={RASGOS_JAK} texts={RASGO_TEXTS_JAK} color={COLOR} />
          </Sec>
        </>}
      </>}

      {tab === "subgrupos" && <>
        <SubNav color={g.color} value={grupo} onChange={setGrupo} items={tr([
          ["jon", "El jónico", `cap. 7.3.2 · ${n("Jónico")} inscripciones`],
          ["ati", "El ático", `cap. 7.3.3 · ${n("Ático")} inscripciones`],
          ["koi", "La koiné", `cap. 7.3.4 · ${n("Koiné")} inscripciones`],
        ], [
          ["jon", "Ionic", `ch. 7.3.2 · ${n("Jónico")} inscriptions`],
          ["ati", "Attic", `ch. 7.3.3 · ${n("Ático")} inscriptions`],
          ["koi", "The Koine", `ch. 7.3.4 · ${n("Koiné")} inscriptions`],
        ])} />
        <Sec title={g.titulo}>
          <Stats>
            <Stat label={tr("Inscripciones", "Inscriptions")} value={String(g.total)} sub={tr(`el ${pct(g.total, TOTAL_JAK)}% del grupo`, `${pct(g.total, TOTAL_JAK)}% of the group`)} accent={g.color} />
            <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(g.total)}%`, `${pct(g.total)}%`)} sub={tr(`${g.total} de ${miles(TOTAL_CORPUS)}`, `${g.total} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
          </Stats>
          <Card><p style={PROSE}>{g.texto}</p></Card>
        </Sec>
        <Sec title={tr("Adscripción", "Ascription")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas", "Grounds for the ascription, degree of certainty and excluded inquiries")}>
          <AdscripcionTable data={g.adscripcion} color={g.color} />
        </Sec>
        <Sec title={tr("Distribución cronológica", "Chronological distribution")}>
          <Bars data={g.crono.map((d) => ({ ...d, color: colorSiglo(d.period) }))} indexBy="period" keys={["n"]} height={260} rotate={-35} />
        </Sec>
        <Sec title={tr("Temática", "Subject matter")}>
          <Temas data={g.temas} color={g.color} height={260} />
        </Sec>
        <Sec title={tr("Las inscripciones", "The inscriptions")} sub={tr(`Los apartados de §4 del ${g.cap.toLowerCase()}; cada uno se despliega al pulsarlo`, `The sections of §4 of ${g.cap.replace("Cap.", "ch.")}; each one expands when clicked`)}>
          <Secciones items={g.secciones} color={g.color} />
        </Sec>
      </>}
    </ChapterLayout>
  );
}
