// Introducción de la tesis y Parte I (nueva estructura, 19-20 nov. 2026): la Introducción, el santuario y el oráculo
// (Parte I, caps. 1-2), las laminillas y sus ediciones (caps. 3-4), el estado de la cuestión (cap. 5), la metodología (cap. 6)
// y las cifras del corpus.
// La autoría de las consultas y la discusión de las fechas pertenecen a los caps. 9.3 y 9.4, y no se tratan aquí.
import { useState } from "react";
import { ALFABETO_COLORS, C, DIALECT_COLORS, ORO, PROSE, SIGLO_COLORS, fade } from "../theme.js";
import { MACROGRUPOS, miles, pct } from "../data/corpus.js";
import { EN, T, tr } from "../i18n/index.js";
import { ALFABETOS_INT, ARCO_TXT, CERTEZA_INT, CHRONO_INT, CORPUS_INT, GRUPOS_INT, INTRO_TXT, NAIOS_CRUCE_INT, NAIOS_INT, PARTE1_INT, PARTE2_INT, TOTAL_EPICORICAS, TOTAL_INSCRIPCIONES } from "../data/introduccion.js";
import { conCursivas, renderDesc } from "../lib/text.jsx";
import { Bars } from "../components/charts.jsx";
import { Ref } from "../components/Inscriptions.jsx";
import { Card, ChapterLayout, EventTable, Sec, Secciones, Stat, Stats, SubNav } from "../components/ui.jsx";

const COLOR = C.blue;   // el de las figuras de la introducción: no tiene color de dialecto
const SIN = C.milesio;
const NOMBRE = "#cbbf9f";
const BIG = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 };
const CLAS = CORPUS_INT[0].con;
const nDialecto = (s) => MACROGRUPOS.filter((m) => s.includes(m.name)).reduce((a, m) => a + m.value, 0);
const DEMOSTRADO = nDialecto(["Dórico general", "Dórico noroccidental", "Doris severior"]);

const TABS = tr([
  { id: "introduccion", l: "Introducción", i: "📜" },
  { id: "santuario", l: "El santuario y el oráculo", i: "Ζ" },
  { id: "laminillas", l: "Las laminillas y sus ediciones", i: "Λ" },
  { id: "estado", l: "Estado de la cuestión", i: "Β" },
  { id: "metodo", l: "Metodología", i: "Μ" },
  { id: "cifras", l: "El corpus en cifras", i: "Σ" },
], [
  { id: "introduccion", l: "Introduction", i: "📜" },
  { id: "santuario", l: "The sanctuary and the oracle", i: "Ζ" },
  { id: "laminillas", l: "The lamellae and their editions", i: "Λ" },
  { id: "estado", l: "State of research", i: "Β" },
  { id: "metodo", l: "Method", i: "Μ" },
  { id: "cifras", l: "The corpus in figures", i: "Σ" },
]);

const Bloque = ({ t, children, accent = COLOR }) => (
  <Card accent={accent}>
    <div style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.heading, marginBottom: 6 }}>{t}</div>
    <p style={PROSE}>{children}</p>
  </Card>
);
// “el 35,3 %” / “35.3%”, y el rótulo de los apartados desplegables.
const porc = (n, total) => tr(`el ${pct(n, total)} %`, `${pct(n, total)}%`);
const DESPLIEGA = tr("El texto íntegro: pulsa para desplegar cada uno", "The full text: click to expand each section");
const Rejilla = ({ children }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 12 }}>{children}</div>
);
const Fichas = ({ items }) => <Rejilla>{items.map(([t, d]) => <Bloque key={t} t={renderDesc(t)}>{renderDesc(d)}</Bloque>)}</Rejilla>;

// Apartados de un capítulo de la Parte I con su texto íntegro (INTRODUCCIÓN Y PARTE I vigente).
const cap = (n) => [...PARTE1_INT, ...PARTE2_INT].find((c) => c.cap === n);
const Apartados = ({ caps }) => (
  <Secciones color={COLOR} items={caps.flatMap((n) => cap(n).secs).map((x) => ({ ...x, name: renderDesc(x.name) }))} />
);

// ── La estructura de la tesis (CONTENIDO_v48) ──
// Las secciones del cap. 7 enlazan con la parte del atlas que las recoge. Capítulos numerados de forma continua (1-4, 5-7 y 8-10).
const ESTRUCTURA = tr([
  { parte: "Parte I", t: "Las laminillas oraculares de Dodona", caps: [
    ["1", "El santuario de Dodona"], ["2", "El oráculo de Dodona"], ["3", "Características de las laminillas"], ["4", "Ediciones y córpora"]] },
  { parte: "Parte II", t: "Estudio dialectal", caps: [
    ["5", "Estado de la cuestión"], ["6", "Metodología y criterios de adscripción"], ["7", "Grupos dialectales"]],
    grupos: [
      ["7.1", "Los dialectos dóricos", DIALECT_COLORS.dorico, "dorico"],
      ["7.2", "Los dialectos eólicos", DIALECT_COLORS.tesalio, "eolicos"],
      ["7.3", "El jónico-ático y la koiné", DIALECT_COLORS.jonicoAtico, "jonico-atico"],
      ["7.4", "Otros dialectos", "#56677a", "minoritarios"],
      ["7.5", "La mezcla dialectal", DIALECT_COLORS.mezcla, "mezcla"],
      ["7.6", "Las inscripciones no jónico-áticas", DIALECT_COLORS.noJonAt, "minoritarios"],
    ] },
  { parte: "Parte III", t: "Síntesis y conclusiones", caps: [
    ["8", "Panorama y aportaciones"], ["9", "Implicaciones para la historia del santuario"], ["10", "Líneas abiertas"]] },
], [
  { parte: "Part I", t: "The oracular lamellae of Dodona", caps: [
    ["1", "The sanctuary of Dodona"], ["2", "The oracle of Dodona"], ["3", "The lamellae and their features"], ["4", "Editions and corpora"]] },
  { parte: "Part II", t: "Dialect study", caps: [
    ["5", "State of research"], ["6", "Method and criteria of ascription"], ["7", "Dialectal groups"]],
    grupos: [
      ["7.1", "The Doric dialects", DIALECT_COLORS.dorico, "dorico"],
      ["7.2", "The Aeolic dialects", DIALECT_COLORS.tesalio, "eolicos"],
      ["7.3", "Attic-Ionic and the Koine", DIALECT_COLORS.jonicoAtico, "jonico-atico"],
      ["7.4", "Other dialects", "#56677a", "minoritarios"],
      ["7.5", "Dialectal mixture", DIALECT_COLORS.mezcla, "mezcla"],
      ["7.6", "The non-Attic-Ionic inscriptions", DIALECT_COLORS.noJonAt, "minoritarios"],
    ] },
  { parte: "Part III", t: "Synthesis and conclusions", caps: [
    ["8", "Overview and contributions"], ["9", "Implications for the history of the sanctuary"], ["10", "Open questions"]] },
]);

const Estructura = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 12 }}>
    {ESTRUCTURA.map((p) => (
      <Card key={p.parte} accent={COLOR} style={{ padding: "14px 18px" }}>
        <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: COLOR, fontWeight: 700 }}>{p.parte}</div>
        <div style={{ fontFamily: "var(--fh)", fontSize: 16, fontWeight: 700, color: C.heading, margin: "2px 0 10px" }}>{p.t}</div>
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 5 }}>
          {p.caps.map(([n, t]) => (
            <li key={n} style={{ fontSize: 12.5, color: C.text, display: "flex", gap: 8 }}>
              <span style={{ color: C.dim, minWidth: 18 }}>{n}.</span>{t}
            </li>
          ))}
        </ol>
        {p.grupos && (
          <div style={{ display: "grid", gap: 4, marginTop: 8, paddingLeft: 22 }}>
            {p.grupos.map(([n, t, col, id]) => (
              <a key={n} href={`#${id}`} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: C.muted, textDecoration: "none" }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: col, flexShrink: 0 }} />
                <span style={{ color: C.dim }}>{n}</span><span style={{ borderBottom: `1px dotted ${fade(col, 0.6)}` }}>{t}</span>
              </a>
            ))}
          </div>
        )}
      </Card>
    ))}
  </div>
);

// Cap. 5: síntesis de cada apartado, con las palabras y las citas del texto; el texto íntegro va en PARTE2_INT.
const ESTADO = tr([
  ["5.1. Los dialectos griegos y su estudio", "La investigación agrupa los dialectos en cuatro grandes conjuntos (jónico-ático, arcadio-chipriota, eólico y griego occidental), y la existencia de un grupo noroccidental es la parte más discutida de ese esquema: un área de convergencia para Méndez Dosuna (1985: 508-510), un subgrupo con estatuto propio para García Ramón (2018: 73-74). La tesis adopta la clasificación tradicional como marco, consciente de sus límites. La disciplina ha renovado sus métodos desde el llamado manifiesto de Nancy (Bile, Brixhe y Hodot 1984), cuyos principios ha matizado Nieto Izquierdo (2026: 81-92)."],
  ["5.2. El dialecto del Epiro", "Es uno de los peor conocidos del griego antiguo. Desde sus textos más antiguos, el Epiro escribe una variedad dórica del grupo noroccidental, de vocalismo <i>mitior</i>, pero no ha podido aislarse ningún rasgo exclusivo de los epirotas (Filos 2018a: 221-234). De ahí la paradoja que recorre la tesis: el dialecto que con más probabilidad está representado en el corpus es el más difícil de reconocer en él."],
  ["5.3. Lo que las laminillas aportan", "Son textos privados en prosa, más próximos a la lengua hablada que la epigrafía oficial, concentrados en los ss. V y IV a.C. y de procedencia muy variada. Su interés se concentra en las variedades peor documentadas, el contacto entre dialectos, la difusión de la koiné y la relación entre el alfabeto y el dialecto, que con frecuencia son los únicos indicios del origen de los consultantes."],
  ["5.4. De las primeras ediciones a 1985", "Hoffmann (1899) ordenó por primera vez las laminillas por dialectos, con un grupo dórico de procedencia indeterminada que se tomó con demasiada frecuencia por el habla de los epirotas. Méndez Dosuna (1985) mostró que el noroccidental es una variedad dórica conservadora y advirtió que la lengua de las laminillas necesitaba un estudio por sí misma antes de extraer conclusiones sobre el epirota."],
  ["5.5. El estudio de conjunto de Lhôte (2006)", "Clasificó los textos según la procedencia de los consultantes y concluyó que el jónico-ático, el tesalio y el beocio se reconocen con facilidad, mientras que no puede aislarse ningún rasgo que oponga el dórico de los epirotas al de las colonias corintias. Su alfabeto local de Dodona ha sido rechazado por Johnston (2021: 108-111, 117)."],
  ["5.6. Los estudios posteriores a 2013", "La edición de 2013 transformó la investigación: Méndez Dosuna (2016; 2018a; 2018b; 2024) discutió sus lecturas y su dialectología, Filos (2018a; 2025) reunió los posibles rasgos epirotas, y Crespo y Giannakis (2019) y Giannakis (2024a) estudiaron la mezcla dialectal. No existía, sin embargo, una clasificación dialectal completa del corpus de 2013 basada en criterios explícitos y homogéneos: para Chapinal-Heras (2021: 183-184) y Frank (2026: 9 n. 21, 16), el análisis de referencia seguía siendo el de Lhôte."],
], [
  ["5.1. The Greek dialects and their study", "Scholarship groups the dialects into four large sets (Attic-Ionic, Arcado-Cypriot, Aeolic and West Greek), and the existence of a Northwest group is the most debated part of that scheme: an area of convergence for Méndez Dosuna (1985: 508-510), a subgroup in its own right for García Ramón (2018: 73-74). The thesis adopts the traditional classification as a framework, aware of its limits. The discipline has renewed its methods since the so-called Nancy manifesto (Bile, Brixhe and Hodot 1984), whose principles have been qualified by Nieto Izquierdo (2026: 81-92)."],
  ["5.2. The dialect of Epirus", "It is one of the least known dialects of ancient Greek. From its earliest texts, Epirus writes a Doric variety of the Northwest group, with <i>mitior</i> vocalism, but no feature exclusive to the Epirotes has been isolated (Filos 2018a: 221-234). Hence the paradox that runs through the thesis: the dialect most likely to be represented in the corpus is the hardest to recognize in it."],
  ["5.3. What the lamellae contribute", "They are private prose texts, closer to the spoken language than official epigraphy, concentrated in the 5th and 4th c. BC and of very varied provenance. Their interest lies above all in the less well documented varieties, dialect contact, the spread of the Koine and the relationship between alphabet and dialect, which are often the only clues to the origin of the inquirers."],
  ["5.4. From the first editions to 1985", "Hoffmann (1899) was the first to arrange the lamellae by dialect, with a Doric group of undetermined provenance that was all too often taken for the speech of the Epirotes. Méndez Dosuna (1985) showed that Northwest Greek is a conservative Doric variety and warned that the language of the lamellae had to be studied in its own right before any conclusions about Epirote could be drawn."],
  ["5.5. Lhôte's comprehensive study (2006)", "Lhôte classified the texts according to the provenance of the inquirers and concluded that Attic-Ionic, Thessalian and Boeotian are easy to recognize, whereas no feature can be isolated that sets the Doric of the Epirotes against that of the Corinthian colonies. Her local alphabet of Dodona has been rejected by Johnston (2021: 108-111, 117)."],
  ["5.6. Studies after 2013", "The 2013 edition transformed research: Méndez Dosuna (2016; 2018a; 2018b; 2024) discussed its readings and its dialectology, Filos (2018a; 2025) gathered the possible Epirote features, and Crespo and Giannakis (2019) and Giannakis (2024a) studied dialectal mixture. There was, however, no complete dialectal classification of the 2013 corpus based on explicit and uniform criteria: for Chapinal-Heras (2021: 183-184) and Frank (2026: 9 n. 21, 16), the reference analysis was still Lhôte's."],
]);

// Cap. 6.5: el rasgo que justifica la adscripción en cada grupo.
const CRITERIOS = tr([
  ["El dórico", "dorico", <>Solo se cuenta como dórica la inscripción con un rasgo que excluya los dialectos eólicos, porque la ᾱ, la /t/ ante /i/, κα, αἰ o la apócope son compartidos por el beocio o el tesalio: el futuro dórico, -μες, -ντι o ἕρπω, y además la familia de πάομαι, el artículo τοί, los adverbios en -ει y en -κα, ὀπτίλλος y ζώω. Las consultas en alfabeto corintio con un rasgo no jónico-ático visible se cuentan en el dórico general.</>],
  ["El tesalio y el beocio", "tesalio", <>Se reconocen por una constelación de rasgos propios: en el tesalio, ΕΙ y ΟΥ por las vocales medias largas, -νν-, κε y κίς, los infinitivos temáticos en -μεν y un léxico característico; en el beocio, /ai̯/ &gt; /ɛː/, /e/ &gt; /i/ ante vocal y δ(δ) de *dj. Algunos rasgos sitúan la consulta en una región (κε y κίς, la Pelasgiótide; κε y τίς, la Tesaliótide; κα o μά, la Histiótide). La apócope πέρ no basta por sí sola, porque se documenta también en délfico y, con la forma πάρ, en eleo.</>],
  ["El jónico-ático y la koiné", "jonicoAtico", <>Forman un solo grupo, porque en la mayoría de las consultas no pueden distinguirse. Basta un rasgo jónico-ático visible, como η por ᾱ, εἰ y ἄν frente a αἰ y κα, ἔσται, -σι o -ναι; la koiné solo se reconoce con un rasgo propio o una fecha desde finales del s. IV a.C.</>],
  ["La mezcla dialectal", "mezcla", <>Rasgos visibles de dos grupos que no pueden convivir en un único dialecto, como κα junto a εἰ; la categoría no presupone una explicación. Las mezclas de la fórmula se cuentan como seguras cuando las dos formas se leen con seguridad, como θεὸς τύχα junto a ἐρωτᾶι en <Ref src="DVC" id="2423B" /> (mediados del s. IV a.C.), porque que la fórmula se copiara como un bloque explica la mezcla, pero no la pone en duda.</>],
  ["Las inscripciones no jónico-áticas", "noJonAt", <>Un grupo definido por un criterio negativo: algún rasgo ajeno al jónico-ático, pero ninguno que permita atribuirlas a un dialecto concreto. No contradicen el predominio del dórico, sino que separan lo que puede demostrarse de lo que solo resulta probable.</>],
  ["Otros dialectos", "otros", <>El macedonio, el eleo, el aqueo o el rodio, cuya adscripción descansa en indicios que no bastan por sí solos, como un rasgo que comparten otros dialectos, un antropónimo o el alfabeto, de modo que ninguna se califica como segura; se cuenta también, como dudosa, la única inscripción que no parece escrita en griego, <Ref src="DVC" id="27A" /> (principios del s. V a.C.).</>],
], [
  ["Doric", "dorico", <>An inscription is counted as Doric only if it has a feature that rules out the Aeolic dialects, since the ᾱ, /t/ before /i/, κα, αἰ or apocope are shared by Boeotian or Thessalian: the Doric future, -μες, -ντι or ἕρπω, and also the family of πάομαι, the article τοί, the adverbs in -ει and in -κα, ὀπτίλλος and ζώω. Inquiries in the Corinthian alphabet with a visible non-Attic-Ionic feature are counted under General Doric.</>],
  ["Thessalian and Boeotian", "tesalio", <>They are recognized by a constellation of their own features: in Thessalian, ΕΙ and ΟΥ for the long mid vowels, -νν-, κε and κίς, the thematic infinitives in -μεν and a characteristic vocabulary; in Boeotian, /ai̯/ &gt; /ɛː/, /e/ &gt; /i/ before a vowel and δ(δ) from *dj. Some features place the inquiry in a particular region (κε and κίς, Pelasgiotis; κε and τίς, Thessaliotis; κα or μά, Histiaeotis). The apocope πέρ is not enough on its own, because it is also attested in Delphian and, in the form πάρ, in Elean.</>],
  ["Attic-Ionic and the Koine", "jonicoAtico", <>They form a single group, because in most inquiries they cannot be told apart. A single visible Attic-Ionic feature is enough, such as η for ᾱ, εἰ and ἄν as against αἰ and κα, ἔσται, -σι or -ναι; the Koine is recognized only by a feature of its own or a date from the late 4th c. BC onwards.</>],
  ["Dialectal mixture", "mezcla", <>Visible features of two groups that cannot coexist in a single dialect, such as κα alongside εἰ; the category presupposes no explanation. Mixtures in the formula are counted as secure when both forms are read with certainty, like θεὸς τύχα alongside ἐρωτᾶι in <Ref src="DVC" id="2423B" /> (mid-4th c. BC), because the copying of the formula as a block explains the mixture but does not call it into question.</>],
  ["The non-Attic-Ionic inscriptions", "noJonAt", <>A group defined by a negative criterion: some feature alien to Attic-Ionic, but none that allows them to be ascribed to a particular dialect. They do not contradict the predominance of Doric; they separate what can be proved from what is merely probable.</>],
  ["Other dialects", "otros", <>Macedonian, Elean, Achaean or Rhodian, whose ascription rests on clues that are not sufficient on their own, such as a feature shared by other dialects, a personal name or the alphabet, so that none is rated secure; also counted, as uncertain, is the only inscription that does not seem to be written in Greek, <Ref src="DVC" id="27A" /> (early 5th c. BC).</>],
]);

// Parte I, caps. 1 y 2: síntesis de cada apartado, con las palabras y las citas del texto; el texto íntegro va en PARTE1_INT.
const SANTUARIO = tr([
  ["1.1. El Epiro y el valle de Dodona", "Una región montañosa que cierran el Pindo al este, frente a Macedonia y Tesalia, los montes Acroceraunios al norte, el mar Jónico al oeste y el golfo de Ambracia al sur. El santuario ocupa el valle de Tcharacovitsa, al pie del monte Tómaro, en el principal cruce de caminos del interior del Epiro, lo que explica que el oráculo atrajera tanto a los habitantes del interior como a los de las colonias de la costa (Piccinini 2017: 31; Frank 2026: 20)."],
  ["1.2. Los pueblos del Epiro y las colonias de la costa", "Salvo en las colonias, la población no se organizó en <i>poleis</i> hasta la transición a la época helenística, sino en <i>ethne</i>: la tradición distingue a tesprotos, caones y molosos, junto a otros grupos como los casopeos, los atamanes o los paraveos. Desde los textos más antiguos, las laminillas entre ellos, el Epiro escribe en griego, en una variedad del dórico del Noroeste. En la costa, Corinto fundó Corcira y, con ella o en solitario, Apolonia, Epidamno, Anactorio, Léucade y Ambracia."],
  ["1.3. Del santuario tesproto al centro del Estado moloso", "La actividad religiosa es segura desde finales del s. VIII a.C., y durante toda la época arcaica Dodona fue un santuario al aire libre, con el roble sagrado rodeado de calderos sobre trípodes; de mediados del s. VI a.C. datan las laminillas más antiguas (Lhôte 2006: 11-15). Perteneció en origen a los tesprotos y pasó a los molosos a finales del s. V o a comienzos del s. IV a.C., cuando empezó su monumentalización."],
  ["1.4. Dodona en época helenística y romana", "El reinado de Pirro (297-272 a.C.) marcó su apogeo, con el <i>bouleuterion</i>, el pritaneo, el gran teatro y las Naia. Los etolios lo saquearon en el 219 a.C. (Plb. 4.67.3), y con la destrucción del 167 a.C. terminó, según Lhôte (2006: 11-15), la costumbre de escribir las consultas en plomo; el culto cesó con la prohibición de Teodosio en el 391 d.C."],
], [
  ["1.1. Epirus and the valley of Dodona", "A mountainous region bounded by the Pindus to the east, facing Macedonia and Thessaly, the Acroceraunian mountains to the north, the Ionian Sea to the west and the Ambracian Gulf to the south. The sanctuary lies in the valley of Tcharacovitsa, at the foot of Mount Tomaros, at the main crossroads of inland Epirus, which explains why the oracle drew both the inhabitants of the interior and those of the coastal colonies (Piccinini 2017: 31; Frank 2026: 20)."],
  ["1.2. The peoples of Epirus and the coastal colonies", "Except in the colonies, the population was not organized in <i>poleis</i> until the transition to the Hellenistic period, but in <i>ethne</i>: tradition distinguishes the Thesprotians, the Chaonians and the Molossians, together with other groups such as the Cassopaeans, the Athamanians or the Parauaeans. From the earliest texts, the lamellae among them, Epirus writes in Greek, in a variety of Northwest Doric. On the coast, Corinth founded Corcyra and, with it or on its own, Apollonia, Epidamnus, Anactorium, Leucas and Ambracia."],
  ["1.3. From Thesprotian sanctuary to centre of the Molossian state", "Religious activity is certain from the late 8th c. BC, and throughout the Archaic period Dodona was an open-air sanctuary, with the sacred oak surrounded by cauldrons on tripods; the earliest lamellae date from the mid-6th c. BC (Lhôte 2006: 11-15). It originally belonged to the Thesprotians and passed to the Molossians in the late 5th or early 4th c. BC, when its monumentalization began."],
  ["1.4. Dodona in the Hellenistic and Roman periods", "The reign of Pyrrhus (297-272 BC) marked its heyday, with the <i>bouleuterion</i>, the prytaneion, the great theatre and the Naia. The Aetolians sacked it in 219 BC (Plb. 4.67.3), and with the destruction of 167 BC the custom of writing the inquiries on lead came to an end, according to Lhôte (2006: 11-15); the cult ceased with the ban of Theodosius in AD 391."],
]);
const ORACULO = tr([
  ["2.1. La antigüedad y el prestigio del oráculo", "Homero se refiere ya al oráculo en sus dos poemas, y en momentos clave del relato (Il. 16.233-235; Od. 14.327-330), y Heródoto (2.52.2) dice que se lo tenía por el más antiguo de los oráculos griegos. El mismo Heródoto (2.54-57) recoge dos relatos sobre su fundación, y Éforo (citado por Str. 7.7.10) lo consideraba una fundación de los pelasgos."],
  ["2.2. Los dioses y el personal del santuario", "El dios era Zeus Naio, al que acompañaba Dione como σύνναος y, en algunas consultas, Temis. El epíteto se escribe Νάϊος o Νᾶος (con <i>iota</i> en 94 formas y sin ella en 75) desde el s. V a.C. y en consultas de grupos dialectales distintos, sin diferencias entre ellos, de modo que la alternancia se explica por la pérdida de la <i>iota</i> de los diptongos ante vocal, común a muchos dialectos. Los sacerdotes eran los <i>selloi</i>, y junto a ellos actuaban sacerdotisas, a las que Heródoto (2.55) llama προμάντιες y otras fuentes, πελειάδες, “palomas” (Paus. 10.12.10). I.Dodone DVC 984A (principios del s. IV a.C.) registra una ofrenda μάντει καὶ ἱερομνάμονι, referencia a miembros concretos del personal del oráculo (Gartziou-Tatti 2017: 147-149)."],
  ["2.3. Los procedimientos oraculares", "Las fuentes literarias hablan del roble, las palomas, los calderos de bronce, la fuente, los sueños o la inspiración, y tampoco coinciden en quién daba las respuestas. Los textos de las laminillas no atestiguan con seguridad ninguno de esos métodos, y solo I.Dodone DVC 2519B (principios del s. III a.C.) pregunta si hay un signo en el roble. Las propias laminillas eran un medio de adivinación que la literatura apenas refleja. Del sorteo hay más indicios, como τοῦτον ἀνελέτω en 1170A (mediados del s. IV a.C.) o ἄνελ<ε> τὸν κλᾶρον en 2401 (principios del s. V a.C.), aunque no son concluyentes (Parker 2015: 111-112; Frank 2026: 304-305). Queda además por explicar qué papel tenía en el sorteo el personal del santuario, que, según Carbon (2015: 84) y Knäpper (2024: 192-193), pudo influir en las respuestas. La mayoría de los estudios recientes admite, en todo caso, que en Dodona coexistieron varios métodos."],
  ["2.4. Consultas públicas y privadas", "El oráculo atrajo a consultantes de un ámbito muy amplio, aunque el grueso procedía del Noroeste de Grecia, seguido de la Magna Grecia y de Sicilia (Chapinal-Heras 2021: 179-184; Frank 2026: 292). Las fuentes literarias presentan, con todo, un oráculo muy distinto, con consultas casi siempre públicas y motivadas por la política o la guerra. En el plomo, en cambio, solo 32 de los 4.216 textos de la edición de 2013, menos del 1 %, se consideran públicos (Parker 2016: 75; Frank 2026: 55), y ninguno se refiere a la guerra. Las comunidades que preguntan, del Epiro y del sur de Iliria en su mayoría, buscan sobre todo una garantía ritual, y los demás textos son consultas privadas sobre la vida cotidiana, como el matrimonio, los hijos, los negocios, los viajes o la salud."],
], [
  ["2.1. The antiquity and prestige of the oracle", "Homer already refers to the oracle in both his poems, and at key moments of the narrative (Il. 16.233-235; Od. 14.327-330), and Herodotus (2.52.2) says that it was held to be the oldest of the Greek oracles. Herodotus himself (2.54-57) records two accounts of its foundation, and Ephorus (cited by Str. 7.7.10) regarded it as a foundation of the Pelasgians."],
  ["2.2. The gods and the personnel of the sanctuary", "The god was Zeus Naios, accompanied by Dione as σύνναος and, in some inquiries, by Themis. The epithet is written Νάϊος or Νᾶος (with <i>iota</i> in 94 forms and without it in 75) from the 5th c. BC onwards and in inquiries of different dialectal groups, with no differences between them, so that the alternation is explained by the loss of the <i>iota</i> of diphthongs before a vowel, common to many dialects. The priests were the <i>selloi</i>, and alongside them served priestesses, whom Herodotus (2.55) calls προμάντιες and other sources πελειάδες, ‘doves’ (Paus. 10.12.10). I.Dodone DVC 984A (early 4th c. BC) records an offering μάντει καὶ ἱερομνάμονι, a reference to particular members of the oracle's personnel (Gartziou-Tatti 2017: 147-149)."],
  ["2.3. The oracular procedures", "The literary sources speak of the oak, the doves, the bronze cauldrons, the spring, dreams or inspiration, and they do not agree either on who gave the answers. The texts of the lamellae do not securely attest any of these methods, and only I.Dodone DVC 2519B (early 3rd c. BC) asks whether there is a sign in the oak. The lamellae themselves were a means of divination that literature hardly reflects. There are more indications of the lot, such as τοῦτον ἀνελέτω in 1170A (mid-4th c. BC) or ἄνελ<ε> τὸν κλᾶρον in 2401 (early 5th c. BC), although they are not conclusive (Parker 2015: 111-112; Frank 2026: 304-305). It also remains to be explained what part the sanctuary personnel played in the lot; according to Carbon (2015: 84) and Knäpper (2024: 192-193), the personnel could influence the answers. Most recent studies accept, in any case, that several methods coexisted at Dodona."],
  ["2.4. Public and private inquiries", "The oracle drew inquirers from a very wide area, although most of them came from northwestern Greece, followed by Magna Graecia and Sicily (Chapinal-Heras 2021: 179-184; Frank 2026: 292). The literary sources nevertheless present a very different oracle, with inquiries that are almost always public and prompted by politics or war. On lead, by contrast, only 32 of the 4,216 texts of the 2013 edition, less than 1%, are regarded as public (Parker 2016: 75; Frank 2026: 55), and none of them concerns war. The communities that put questions, mostly from Epirus and southern Illyria, seek above all a ritual guarantee, and the remaining texts are private inquiries about everyday life, such as marriage, children, business, travel or health."],
]);

// ── Figuras 1 y 2 de la tesis (cap. 2.2): Νάϊος y Νᾶος, en barras al 100 % como int_5_naios e int_7_naios_cruce ──
// Azul, con iota; arena, sin ella (los colores de las figuras). En la figura 1, la línea discontinua marca el 50 %.
const LEYENDA_NAIOS = [[COLOR, tr("Con <i>iota</i> (Νάϊος)", "With <i>iota</i> (Νάϊος)")], [SIN, tr("Sin <i>iota</i> (Νᾶος)", "Without <i>iota</i> (Νᾶος)")]];
const pctNaios = (x, n) => tr(`${pct(x, n)} %`, `${pct(x, n)}%`);
const Barra100 = ({ con, sin, alto = 24, minRotulo = 9, mitad = true }) => {
  const n = con + sin;
  if (!n) return <div style={{ height: alto, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 12, background: C.card, borderRadius: 3 }}>—</div>;
  const titulo = tr(`${con} con iota (${pctNaios(con, n)}) y ${sin} sin ella (${pctNaios(sin, n)}); n = ${n}`,
    `${con} with iota (${pctNaios(con, n)}) and ${sin} without (${pctNaios(sin, n)}); n = ${n}`);
  return (
    <div title={titulo} style={{ position: "relative", display: "flex", height: alto, borderRadius: 3, overflow: "hidden", background: C.card }}>
      {[[con, COLOR, "rgba(255,252,245,0.96)"], [sin, SIN, C.heading]].map(([v, fondo, tinta], i) => v > 0 && (
        <div key={i} style={{ width: `${(100 * v) / n}%`, background: fondo, color: tinta, display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "var(--fh)", fontSize: 11.5, fontWeight: 700 }}>{(100 * v) / n >= minRotulo ? v : ""}</div>
      ))}
      {mitad && <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, borderLeft: `1px dashed ${fade(C.heading, 0.5)}` }} />}
    </div>
  );
};
const LeyendaNaios = () => (
  <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", margin: "4px 0 14px", fontSize: 12.5, color: C.text }}>
    {LEYENDA_NAIOS.map(([col, t]) => (
      <span key={col} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <span style={{ width: 13, height: 13, borderRadius: 2, background: col, display: "inline-block" }} />{renderDesc(t)}
      </span>
    ))}
  </div>
);
const ROTULO_NAIOS = { fontFamily: "var(--fb)", fontSize: 12.5, color: C.text, textAlign: "right", paddingRight: 10 };
// Figura 1: en total y por periodos, con el número de formas de cada barra.
const NaiosPeriodos = () => (
  <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 210px) 1fr auto", gap: "9px 0", alignItems: "center" }}>
    {NAIOS_INT.map((d, i) => (
      <div key={d.name} style={{ display: "contents" }}>
        <div style={{ ...ROTULO_NAIOS, fontWeight: i ? 400 : 700, color: i ? C.text : C.heading }}>{T(d.name)}</div>
        <Barra100 con={d.con} sin={d.sin} alto={i ? 24 : 28} />
        <div style={{ fontSize: 11.5, color: C.muted, paddingLeft: 10, whiteSpace: "nowrap" }}>n = {d.con + d.sin}</div>
        {i === 0 && <div style={{ gridColumn: "1 / -1", borderTop: `1px solid ${C.border}`, margin: "2px 0" }} />}
      </div>
    ))}
  </div>
);
// Figura 2: por grupo dialectal y periodo; cada barra suma el 100 % de su casilla.
const NaiosCruce = () => (
  <div style={{ overflowX: "auto" }}>
    <div style={{ display: "grid", gridTemplateColumns: `minmax(120px, 170px) repeat(${NAIOS_CRUCE_INT.periodos.length}, minmax(96px, 1fr))`, gap: "8px 10px", alignItems: "center", minWidth: 560 }}>
      <div />
      {NAIOS_CRUCE_INT.periodos.map((p) => (
        <div key={p} style={{ fontFamily: "var(--fh)", fontSize: 12, fontWeight: 700, color: C.heading, textAlign: "center", lineHeight: 1.3 }}>{T(p)}</div>
      ))}
      {NAIOS_CRUCE_INT.filas.map((f, i) => (
        <div key={f.name} style={{ display: "contents" }}>
          <div style={{ ...ROTULO_NAIOS, fontWeight: i ? 400 : 700, color: i ? C.text : C.heading }}>{conCursivas(T(f.name), f.name)}</div>
          {f.celdas.map((c, j) => <Barra100 key={j} con={c.con} sin={c.sin} alto={22} minRotulo={10} mitad={false} />)}
          {i === 0 && <div style={{ gridColumn: "1 / -1", borderTop: `1px solid ${C.border}`, margin: "1px 0" }} />}
        </div>
      ))}
    </div>
  </div>
);

// Parte I, cap. 3 (INTRODUCCIÓN Y PARTE I_v39).
const EXCAVACIONES = tr([
  { event: "Identificación del yacimiento", date: "s. XIX", agent: "T. L. Donaldson, C. Wordsworth",
    desc: "El emplazamiento exacto de Dodona se desconocía hasta el s. XIX. Donaldson identificó las ruinas a partir de su gran teatro, y Wordsworth, que visitó el lugar en 1832, defendió poco después la misma propuesta (Chapinal-Heras 2021: 8)." },
  { event: "Primeras excavaciones", date: "1875-1877", agent: "C. Carapanos",
    desc: "Unos sondeos en el verano de 1875, excavaciones clandestinas durante el invierno, de las que Carapanos rescató lo que pudo, y la excavación sistemática de 1876 y 1877, con el Epiro todavía bajo dominio otomano. Según su testimonio, las laminillas inscritas que publicó en 1878 habían aparecido dispersas, a unos tres metros de profundidad, en la zona de lo que tomaba por el templo de Zeus y que era en realidad la basílica paleocristiana (Lhôte 2006: 1-2; Chapinal-Heras 2021: 8)." },
  { event: "Campaña de Soteriadis", date: "1920", agent: "G. Soteriadis",
    desc: "Una breve campaña, anterior a la reanudación de las excavaciones en 1929 (Chapinal-Heras 2021: 8; Tselikas 2018: 249)." },
  { event: "Excavaciones de Evangelidis", date: "1929-1959", agent: "D. Evangelidis, con la Sociedad Arqueológica de Atenas",
    desc: "Campañas entre 1929 y 1932, en 1935 y entre 1952 y 1959, de las que procede el grueso del material, con más de 1.600 laminillas en las de 1929-1935 y otras 420 en las de 1952-1959. Aparecieron sobre todo en el área de la Ἱερὰ οἰκία, en un depósito situado al oeste de ella y en la zona de la basílica. El depósito contenía numerosas consultas arcaicas y de comienzos de la época clásica, que escasean, en cambio, entre las que Carapanos había encontrado en la basílica (Tselikas 2017: 35-36; Papadopoulou y Vasileiou 2021: 234 n. 4)." },
  { event: "Excavaciones posteriores", date: "desde 1959", agent: "S. Dakaris; Ch. Tzouvara-Souli, A. Vlachopoulou y K. Gravani",
    desc: "Dakaris, que dirigió las excavaciones tras la muerte de Evangelidis, halló unas setenta laminillas en el área del <i>bouleuterion</i>. Le sucedieron los demás, hasta que la falta de fondos obligó a interrumpir los trabajos en 2006. El proyecto de restauración del santuario, centrado sobre todo en el teatro, permitió reanudarlos después, y desde entonces han seguido apareciendo laminillas (Chapinal-Heras 2021: 8; Vasileiou 2026: 23)." },
  { event: "Memoria del Mundo", date: "2023", agent: "UNESCO",
    desc: "El conjunto se incorporó al registro “Memoria del Mundo”. La mayor parte de las laminillas se conserva en el Museo Arqueológico de Ioánina (Papadopoulou y Vasileiou 2023)." },
], [
  { event: "Identification of the site", date: "19th c.", agent: "T. L. Donaldson, C. Wordsworth",
    desc: "The exact location of Dodona was unknown until the 19th c. Donaldson identified the ruins from its great theatre, and Wordsworth, who visited the site in 1832, argued for the same identification shortly afterwards (Chapinal-Heras 2021: 8)." },
  { event: "First excavations", date: "1875-1877", agent: "C. Carapanos",
    desc: "Soundings in the summer of 1875, clandestine digging during the winter, from which Carapanos rescued what was still recoverable, and the systematic excavation of 1876 and 1877, with Epirus still under Ottoman rule. According to Carapanos' account, the inscribed lamellae published in 1878 had been found scattered, at a depth of about three metres, in the area of what was taken to be the temple of Zeus and was in fact the Early Christian basilica (Lhôte 2006: 1-2; Chapinal-Heras 2021: 8)." },
  { event: "Soteriadis' campaign", date: "1920", agent: "G. Soteriadis",
    desc: "A short campaign, before excavations resumed in 1929 (Chapinal-Heras 2021: 8; Tselikas 2018: 249)." },
  { event: "Evangelidis' excavations", date: "1929-1959", agent: "D. Evangelidis, with the Archaeological Society at Athens",
    desc: "Campaigns in 1929-1932, in 1935 and in 1952-1959, which yielded the bulk of the material, with more than 1,600 lamellae in those of 1929-1935 and another 420 in those of 1952-1959. They were found mainly in the area of the Ἱερὰ οἰκία, in a deposit to the west of it and in the area of the basilica. The deposit contained numerous Archaic and early Classical inquiries, which are scarce, by contrast, among those Carapanos had found in the basilica (Tselikas 2017: 35-36; Papadopoulou and Vasileiou 2021: 234 n. 4)." },
  { event: "Later excavations", date: "since 1959", agent: "S. Dakaris; Ch. Tzouvara-Souli, A. Vlachopoulou and K. Gravani",
    desc: "Dakaris, who directed the excavations after Evangelidis' death, found some seventy lamellae in the area of the <i>bouleuterion</i>. The others followed in turn, until lack of funds forced work to stop in 2006. The restoration project of the sanctuary, centred above all on the theatre, later allowed it to resume, and lamellae have continued to appear since then (Chapinal-Heras 2021: 8; Vasileiou 2026: 23)." },
  { event: "Memory of the World", date: "2023", agent: "UNESCO",
    desc: "The collection was inscribed in the “Memory of the World” register. Most of the lamellae are kept in the Archaeological Museum of Ioannina (Papadopoulou and Vasileiou 2023)." },
]);
const HALLAZGOS = tr([
  ["La colección de Carapanos", "Las 42 laminillas que publicó eran solo una parte de las halladas, y el conjunto no permaneció unido. Un lote importante acabó en Berlín, donde se guarda un centenar en muy mal estado, y el resto pasó al Museo Arqueológico Nacional de Atenas. Cuando Lhôte (2006: 8-10) examinó allí la colección en 1998, la corrosión había causado ya daños irreparables, hasta el punto de que, según sus cálculos, se habían perdido dos tercios de lo que reproducen los facsímiles de 1878."],
  ["El número de laminillas", "Según los cálculos de Vokotopoulou (1987: 82-85), el número total de laminillas halladas supera las 2.500, muchas de ellas pequeños fragmentos, una cifra muy alejada de los cerca de 8.000 fragmentos que llegaron a mencionarse."],
], [
  ["Carapanos' collection", "The 42 lamellae published in 1878 were only part of those found, and the collection did not stay together. A substantial lot ended up in Berlin, where some hundred are kept in very poor condition, and the rest went to the National Archaeological Museum in Athens. When Lhôte (2006: 8-10) examined the collection there in 1998, corrosion had already caused irreparable damage, to the point that, by Lhôte's estimate, two thirds of what the 1878 facsimiles reproduce had been lost."],
  ["The number of lamellae", "According to Vokotopoulou's estimates (1987: 82-85), the total number of lamellae found exceeds 2,500, many of them small fragments, a figure far removed from the nearly 8,000 fragments that were once mentioned."],
]);
const CONTEXTO = tr([
  ["Un contexto perdido", "Carapanos no registró el lugar ni las condiciones en que apareció cada pieza, y la edición de 2013 solo indica el año de la campaña, de modo que, para las excavaciones de Evangelidis, la única información disponible es la breve noticia de sus publicaciones preliminares. Para suplir esa carencia, Stavroula Konstantopoulou estudia en su tesis doctoral en curso los cuadernos de excavación de Evangelidis, cuyas notas siguen inéditas."],
  ["La laminilla de Ζορκίς", "Las sucesivas fases constructivas del santuario y sus destrucciones habían alterado ya en la Antigüedad la disposición de los hallazgos. De ahí el valor excepcional de la única laminilla con información precisa sobre su contexto, la consulta de una mujer sobre la vista de su nieto, hallada en 2015 en los cimientos del propileo de la Ἱερὰ οἰκία, en el estrato de construcción del segundo recinto, del s. IV a.C., que constituye su <i>terminus ante quem</i> (Skalisti 2021: 65)."],
  ["Dos consecuencias", "La cronología del corpus depende casi por entero de la forma de las letras (cap. 9.4), y gana valor el estudio material de las laminillas, como el análisis isotópico del plomo, que permite rastrear su procedencia. Como la edición de 2013 no incluye fotografías, solo el examen directo del plomo permite confirmar o corregir sus lecturas, distinguir las manos que escribieron los textos de una misma laminilla y establecer el orden en que se grabaron, una cronología relativa independiente de la forma de las letras (cap. 6.3)."],
], [
  ["A lost context", "Carapanos did not record where or in what conditions each piece was found, and the 2013 edition gives only the year of the campaign, so that, for Evangelidis' excavations, the only information available is the brief account in the excavator's preliminary publications. To make up for this, Stavroula Konstantopoulou is studying, in a PhD thesis in progress, Evangelidis' excavation notebooks, whose notes remain unpublished."],
  ["The lamella of Ζορκίς", "The successive building phases of the sanctuary and its destructions had already altered the position of the finds in antiquity. Hence the exceptional value of the only lamella with precise information on its context, a woman's inquiry about her grandson's eyesight, found in 2015 in the foundations of the propylon of the Ἱερὰ οἰκία, in the construction layer of the second enclosure, of the 4th c. BC, which provides its <i>terminus ante quem</i> (Skalisti 2021: 65)."],
  ["Two consequences", "The chronology of the corpus depends almost entirely on letter forms (ch. 9.4), and the material study of the lamellae gains in value, such as the isotopic analysis of the lead, which makes it possible to trace its origin. Since the 2013 edition includes no photographs, only the direct examination of the lead makes it possible to confirm or correct its readings, to distinguish the hands that wrote the texts on a single lamella and to establish the order in which they were incised, a relative chronology independent of letter forms (ch. 6.3)."],
]);
const CARACTERISTICAS = tr([
  ["Material, forma y medidas", "Hojas finas de forma más o menos rectangular, que suelen medir entre unos 2 y 16,5 cm de longitud y entre 1 y 7 cm de anchura (Papadopoulou y Vasileiou 2021: 227). Algunas, largas y estrechas, superan esa longitud, como la de I.Dodone DVC 172A (finales del s. V a.C.), de 19,3 por 0,8 cm (Lhôte 2006: 179; Bowden 2026: 70). Casi todas son de plomo y unas pocas, de bronce (Chapinal-Heras 2021: 34). El plomo se ha relacionado con sus asociaciones mágicas, pero los estudios recientes atribuyen su elección, como ya Parke (1967: 101), a razones prácticas, porque era barato, fácil de grabar y reutilizable y podía plegarse para ocultar y transportar el texto (Bowden 2026: 60-63; Angliker 2026: 86-87). En el Epiro había que importarlo, probablemente de las minas de Laurion, de donde procede el de tres de las cuatro laminillas de Berlín que se han analizado (Frank 2026: 51)."],
  ["Escritura y plegado", "Las consultas ocupan por lo general entre dos y cuatro líneas, con letras pequeñas cuyo tamaño se discute. Papadopoulou y Vasileiou (2021: 232) sostienen que no superaban los 1-1,5 mm de altura, pero Tselikas (2018: 250) da esa cifra solo para algunos textos, en los que el tamaño de la letra dificulta la lectura, y las autopsias realizadas en el Museo Arqueológico de Ioánina, sobre una muestra pequeña, apuntan en la misma dirección. Una vez escrita, la laminilla se plegaba o se enrollaba con el texto hacia dentro, y muchas se han encontrado todavía así (Papadopoulou y Vasileiou 2021: 229)."],
  ["Reutilización y conservación", "La reutilización es la norma. Muchas laminillas son palimpsestos, y no es raro que una misma pieza conserve tres o cuatro inscripciones en cada cara, superpuestas, de manos distintas (Méndez Dosuna 2024, §2). Según el recuento de Bowden (2026: 63-64), lo más frecuente es que conserve dos, la media es de 3,3 y una llega a trece, mientras que las más largas y estrechas solo se usaron una vez, probablemente porque eran difíciles de borrar sin romperlas (Bowden 2026: 71)."],
  ["El formulario", "Las consultas suelen abrirse con una invocación del tipo θεὸς τύχα ἀγαθά, a la que siguen el nombre del consultante, un verbo de consulta y el nombre de los dioses. La pregunta total, con ἦ, πότερον o αἰ/εἰ, plantea si una acción es preferible a otra, y la parcial, con τίνι, busca la divinidad a la que hay que dirigirse (Frank 2026: 10; Méndez Dosuna 2008: 70). Piccinini (2013a: 72) añade un tercer esquema, la pregunta reducida a περί y el genitivo del asunto, como περὶ γενεᾶς, que ya había advertido Lhôte (2006: 343). Según el recuento de Frank (2026: 10-12), el esquema de ἦ aparece en unas 880 inscripciones, el de περί en unas 530 y el de τίνι en unas 200."],
  ["Los textos de una laminilla", "En la cara que queda al exterior de la laminilla plegada, la consulta puede ir acompañada de las anotaciones que Lhôte (2006: 350-358) llama inscripciones anexas, como el nombre del consultante, un título que resume el asunto, como Πὲρ προβατείας en I.Dodone Lhôte 80 (primera mitad del s. IV a.C.), o una letra aislada, que se interpreta desde Robert (1883) como número de orden. Su identificación no siempre es segura, porque un texto reducido a περί y el genitivo puede ser tanto un título como una pregunta, y un nombre aislado puede ser lo único que se escribió. Algunas consultas ocupan las dos caras, como la de Esquitas en I.Dodone DVC 194A y 195B (ambas del s. IV a.C.)."],
  ["Las respuestas", "Son muy escasas, porque muchos textos que se habían tomado por respuestas son en realidad preguntas o títulos. Martín González (2021: 221-223) descarta buena parte de las que proponen los editores, y entre las pocas que pueden tenerse por respuestas sin objeciones textuales concluyentes cuenta la de I.Dodone DVC 108B (segundo cuarto del s. IV a.C.), Ἐπὶ γῆι σχέθε̣ : τελέο̅ς, que considera el paradigma de la respuesta oracular de Dodona."],
], [
  ["Material, shape and size", "Thin, more or less rectangular sheets, which usually measure between about 2 and 16.5 cm in length and between 1 and 7 cm in width (Papadopoulou and Vasileiou 2021: 227). Some long and narrow ones exceed that length, such as that of I.Dodone DVC 172A (late 5th c. BC), of 19.3 by 0.8 cm (Lhôte 2006: 179; Bowden 2026: 70). Almost all are of lead and a few of bronze (Chapinal-Heras 2021: 34). Lead has been linked to its magical associations, but recent studies put its choice down, as Parke (1967: 101) already did, to practical reasons, because it was cheap, easy to incise and reusable, and could be folded to conceal and carry the text (Bowden 2026: 60-63; Angliker 2026: 86-87). In Epirus it had to be imported, probably from the mines of Laurion, the source of the lead of three of the four Berlin lamellae that have been analysed (Frank 2026: 51)."],
  ["Writing and folding", "The inquiries usually take up between two and four lines, with small letters whose size is debated. Papadopoulou and Vasileiou (2021: 232) maintain that they were no more than 1-1.5 mm high, but Tselikas (2018: 250) gives that figure only for some texts, in which the size of the letters makes reading difficult, and the autopsies carried out at the Archaeological Museum of Ioannina, on a small sample, point in the same direction. Once written, the lamella was folded or rolled up with the text inwards, and many have been found still in that state (Papadopoulou and Vasileiou 2021: 229)."],
  ["Reuse and preservation", "Reuse is the rule. Many lamellae are palimpsests, and it is not unusual for a single piece to preserve three or four superimposed inscriptions on each side, by different hands (Méndez Dosuna 2024, §2). According to Bowden's count (2026: 63-64), two is the most frequent number, the average is 3.3 and one lamella has as many as thirteen, whereas the longest and narrowest were used only once, probably because they were hard to erase without breaking them (Bowden 2026: 71)."],
  ["The formulary", "The inquiries usually open with an invocation of the type θεὸς τύχα ἀγαθά, followed by the name of the inquirer, a verb of asking and the names of the gods. The yes-no question, with ἦ, πότερον or αἰ/εἰ, asks whether one course of action is preferable to another, and the wh-question, with τίνι, asks which deity should be addressed (Frank 2026: 10; Méndez Dosuna 2008: 70). Piccinini (2013a: 72) adds a third scheme, the question reduced to περί and the genitive of the matter, as in περὶ γενεᾶς, which Lhôte (2006: 343) had already noted. According to Frank's count (2026: 10-12), the scheme with ἦ appears in some 880 inscriptions, that with περί in some 530 and that with τίνι in some 200."],
  ["The texts on a lamella", "On the side left outside when the lamella was folded, the inquiry may be accompanied by the notes that Lhôte (2006: 350-358) calls annexed inscriptions, such as the name of the inquirer, a title summing up the matter, such as Πὲρ προβατείας in I.Dodone Lhôte 80 (first half of the 4th c. BC), or an isolated letter, interpreted since Robert (1883) as a serial number. Their identification is not always certain, because a text reduced to περί and the genitive may be either a title or a question, and an isolated name may be all that was written. Some inquiries take up both sides, like that of Skythas in I.Dodone DVC 194A and 195B (both 4th c. BC)."],
  ["The answers", "They are very rare, because many texts that had been taken for answers are in fact questions or titles. Martín González (2021: 221-223) rejects a good many of those proposed by the editors, and among the few that can be regarded as answers without conclusive textual objections is that of I.Dodone DVC 108B (second quarter of the 4th c. BC), Ἐπὶ γῆι σχέθε̣ : τελέο̅ς, which Martín González considers the paradigm of the oracular answer at Dodona."],
]);
const DESTINO = tr([
  ["Su papel en la consulta", "Como las fuentes literarias no mencionan las laminillas, su papel solo puede deducirse de los propios textos. Según Bonnechere (2026: 133-135), las que conservan solo un nombre o unas pocas palabras demuestran que al menos una parte de las preguntas se formulaba de viva voz, y escribir la consulta habría sido una costumbre local y quizá una garantía para no olvidarla ante el profeta. Esas laminillas admiten, con todo, otras explicaciones, porque Laes (2020: 184 n. 6) piensa que podían acompañar también una pregunta que no llegaba a pronunciarse y Chaniotis (2017: 51) propone que algunas fueran fichas para designar a alguien por sorteo."],
  ["Después de la consulta", "Tampoco hay acuerdo sobre lo que se hacía con ellas. Como no aparecieron en un depósito ritual, Chapinal-Heras (2021: 117-118) deduce que se desechaban tras varios usos y se fundían para aprovechar el plomo. Lhôte (2006: XI, XV, 359-362) había propuesto, en cambio, que se enterraban al pie del roble sagrado, lo que Méndez Dosuna (2008: 56) considera poco verosímil, y Bonnechere (2026: 127-129) descarta que el santuario las archivara."],
  ["La propuesta de Bowden", "Bowden (2026: 66-71), a partir de paralelos modernos como los árboles de monedas, propone que los consultantes dejaban las laminillas a la vista como testimonio de su visita y que el personal las retiraba de vez en cuando a una zona sin uso, de donde se tomaba el plomo para reutilizarlo. Así explica la acumulación de laminillas en la zona de la basílica paleocristiana, pero este argumento choca con los datos de las excavaciones de Evangelidis, en las que aparecieron sobre todo en el área de la Ἱερὰ οἰκία."],
], [
  ["Their role in the consultation", "Since the literary sources do not mention the lamellae, their role can only be inferred from the texts themselves. According to Bonnechere (2026: 133-135), those that preserve only a name or a few words show that at least some of the questions were put orally, and writing the inquiry would have been a local custom and perhaps a safeguard against forgetting it before the prophet. These lamellae nevertheless admit other explanations, since Laes (2020: 184 n. 6) thinks that they could also accompany a question that was never spoken aloud, and Chaniotis (2017: 51) suggests that some were tokens for designating someone by lot."],
  ["After the inquiry", "Nor is there agreement on what was done with them. Since they were not found in a ritual deposit, Chapinal-Heras (2021: 117-118) infers that they were discarded after several uses and melted down to reuse the lead. Lhôte (2006: XI, XV, 359-362) had proposed, by contrast, that they were buried at the foot of the sacred oak, which Méndez Dosuna (2008: 56) considers unlikely, and Bonnechere (2026: 127-129) rejects the idea that the sanctuary archived them."],
  ["Bowden's proposal", "On the basis of modern parallels such as coin trees, Bowden (2026: 66-71) proposes that inquirers left the lamellae on display as a record of their visit and that the staff removed them from time to time to a disused area, from which the lead was taken for reuse. The proposal thus explains the accumulation of lamellae in the area of the Early Christian basilica, but this argument clashes with the data from Evangelidis' excavations, in which they were found mainly in the area of the Ἱερὰ οἰκία."],
]);

// Parte I, cap. 4.
const EDICIONES = tr([
  { event: <i>Dodone et ses ruines</i>, date: "1878", agent: "C. Carapanos, con la ayuda de Foucart",
    desc: "Dio a conocer un procedimiento oracular sin paralelos. Sus transcripciones han quedado anticuadas, pero las láminas de facsímiles del segundo volumen, en general fieles, siguen siendo indispensables, porque buena parte de la colección se ha perdido desde entonces (Lhôte 2006: 2-3, 6)." },
  { event: "Reseñas y primeras reediciones", date: "1883-1899", agent: "Pomtow; Robert; O. Hoffmann",
    desc: "Pomtow (1883) reeditó el conjunto, con la división de Carapanos entre consultas públicas y privadas y estas agrupadas por temas, y Robert (1883) interpretó las letras aisladas como números de orden. En 1899, Hoffmann incluyó los textos en la <i>Sammlung der griechischen Dialekt-Inschriften</i> (<i>SGDI</i> 1557-1598) y los ordenó por dialectos (cap. 5.4). Su edición quedó superada, según Lhôte (2006: 4), por tres razones ajenas a Hoffmann, porque después se publicaron muchas laminillas, la <i>Sammlung</i> no podía reproducir los facsímiles y la lingüística y la epigrafía han progresado mucho." },
  { event: "Publicaciones selectivas", date: "s. XX", agent: "Evangelidis, Dakaris, Vokotopoulou, Christidis",
    desc: "Evangelidis solo publicó una selección de sus laminillas, de forma muy sumaria y a menudo sin facsímil, y la serie más importante apareció en 1935 en los <i>Epeirotika Chronika</i> (Lhôte 2006: 4-5; Tselikas 2018: 249). Las inéditas se acumularon en el museo de Ioánina, y Dakaris se asoció para estudiarlas con Vokotopoulou y después con Christidis, que adelantaron algunos textos (Lhôte 2006: 5-6). Otras se conocieron por los estudios de Parke (1967) y Eidinow (2007). Méndez Dosuna (1985: 19) reclamó con urgencia una edición del corpus con textos seguros." },
  { event: <i>I.Dodone Lhôte</i>, date: "2006", agent: "É. Lhôte",
    desc: "<i>Les lamelles oraculaires de Dodone</i> reúne todas las laminillas publicadas hasta entonces, 167 números, más tres <i>bis</i>, con unos doscientos textos. Se limitó a ellas porque Christidis se había reservado los inéditos de Ioánina, y ambos acordaron que sus trabajos se complementaran (Lhôte 2006: 6-7). Es una edición crítica que revisa las lecturas, en muchos casos sobre los originales, reproduce los facsímiles, ordena el corpus por temas y lo completa con estudios de conjunto (Lhôte 2006: 22-25, 327-422; Méndez Dosuna 2008: 54-55)." },
  { event: <i>I.Dodone DVC</i>, date: "2013", agent: "S. Dakaris, I. Vokotopoulou y A.-Ph. Christidis; la completó S. Tselikas",
    desc: "Estaba en preparación desde 1976 (Martín González 2021: 204), y la muerte de los tres editores retrasó la obra. Recoge sobre todo las laminillas de las campañas de 1929-1932 y 1935, en torno a la mitad del material según los editores, unas 1.250 laminillas con 4.216 textos (Tselikas 2017: 35; 2018: 249-250). Carece de la introducción de los editores, de modo que se desconocen sus criterios, y de fotografías, y solo indica la campaña en que se halló cada laminilla (Tselikas 2017: 36; 2018: 249 n. 2). Sus fechas no se justifican y tienden a ser demasiado altas (Lhôte 2017b: 41; Méndez Dosuna 2016: 119; 2024, §3), y Bonnechere (2014: 395-396) señala además la inconstancia de las restituciones y un comentario en griego moderno, sin traducción, que la hizo pasar casi inadvertida en sus primeros años." },
  { event: "Dodona Online", date: "en curso", agent: "P. Bonnechere y un equipo internacional",
    desc: "Una reedición crítica de las laminillas, en la línea de la “edición evolutiva” que había previsto Lhôte (2006: 7-8). Se divide hoy en una selección comentada de textos, <i>CIOD</i>, a cargo de Lhôte y J.-M. Carbon, que ya puede consultarse en línea, y una reedición completa, I.Dodone Online (Méndez Dosuna 2016: 119 n. 4; Bonnechere 2026: 123 n. 1; Frank 2026: 7 n. 13)." },
], [
  { event: <i>Dodone et ses ruines</i>, date: "1878", agent: "C. Carapanos, with the help of Foucart",
    desc: "It made known an oracular procedure without parallel. Its transcriptions are now outdated, but the plates of facsimiles in the second volume, generally faithful, remain indispensable, because much of the collection has been lost since then (Lhôte 2006: 2-3, 6)." },
  { event: "Reviews and first re-editions", date: "1883-1899", agent: "Pomtow; Robert; O. Hoffmann",
    desc: "Pomtow (1883) re-edited the collection, keeping Carapanos' division between public and private inquiries and grouping the latter by subject, and Robert (1883) interpreted the isolated letters as serial numbers. In 1899, Hoffmann included the texts in the <i>Sammlung der griechischen Dialekt-Inschriften</i> (<i>SGDI</i> 1557-1598) and arranged them by dialect (ch. 5.4). That edition was superseded, according to Lhôte (2006: 4), for three reasons unrelated to Hoffmann, because many lamellae were published afterwards, the <i>Sammlung</i> could not reproduce the facsimiles, and linguistics and epigraphy have made great progress." },
  { event: "Selective publications", date: "20th c.", agent: "Evangelidis, Dakaris, Vokotopoulou, Christidis",
    desc: "Only a selection of Evangelidis' lamellae was published, very summarily and often without a facsimile, and the most important series appeared in 1935 in the <i>Epeirotika Chronika</i> (Lhôte 2006: 4-5; Tselikas 2018: 249). The unpublished ones accumulated in the Ioannina museum, and to study them Dakaris joined forces with Vokotopoulou and later with Christidis, who published some texts in advance (Lhôte 2006: 5-6). Others became known through the studies of Parke (1967) and Eidinow (2007). Méndez Dosuna (1985: 19) urgently called for an edition of the corpus with reliable texts." },
  { event: <i>I.Dodone Lhôte</i>, date: "2006", agent: "É. Lhôte",
    desc: "<i>Les lamelles oraculaires de Dodone</i> brings together all the lamellae published until then, 167 numbers, plus three <i>bis</i>, with some two hundred texts. It was limited to them because Christidis had reserved the unpublished texts in Ioannina, and the two agreed that their work should be complementary (Lhôte 2006: 6-7). It is a critical edition that revises the readings, in many cases on the originals, reproduces the facsimiles, arranges the corpus by subject and completes it with overall studies (Lhôte 2006: 22-25, 327-422; Méndez Dosuna 2008: 54-55)." },
  { event: <i>I.Dodone DVC</i>, date: "2013", agent: "S. Dakaris, I. Vokotopoulou and A.-Ph. Christidis; completed by S. Tselikas",
    desc: "It had been in preparation since 1976 (Martín González 2021: 204), and the death of the three editors delayed the work. It contains above all the lamellae of the campaigns of 1929-1932 and 1935, about half of the material according to the editors, some 1,250 lamellae with 4,216 texts (Tselikas 2017: 35; 2018: 249-250). It lacks the editors' introduction, so that their criteria are unknown, and photographs, and it gives only the campaign in which each lamella was found (Tselikas 2017: 36; 2018: 249 n. 2). Its dates are not justified and tend to be too high (Lhôte 2017b: 41; Méndez Dosuna 2016: 119; 2024, §3), and Bonnechere (2014: 395-396) also points to the inconsistency of the restorations and to a commentary in Modern Greek, without translation, which made it go almost unnoticed in its first years." },
  { event: "Dodona Online", date: "in progress", agent: "P. Bonnechere and an international team",
    desc: "A critical re-edition of the lamellae, along the lines of the “évolutive edition” that Lhôte (2006: 7-8) had envisaged. It is now divided into an annotated selection of texts, <i>CIOD</i>, by Lhôte and J.-M. Carbon, which can already be consulted online, and a complete re-edition, I.Dodone Online (Méndez Dosuna 2016: 119 n. 4; Bonnechere 2026: 123 n. 1; Frank 2026: 7 n. 13)." },
]);
const INVESTIGACION = tr([
  ["Dos orientaciones", "Según Frank (2026: 4-6), la investigación ha tratado las laminillas de dos maneras. Unos trabajos las han estudiado por sí mismas, como el corpus de Lhôte (2006) y el libro de Eidinow (2007), y otros las han empleado como fuente auxiliar para la historia del santuario y del oráculo, de Parke (1967) a Dieterle (2007), Piccinini (2017) y Chapinal-Heras (2021), cuya monografía es hoy la obra de referencia (Angliker 2026: 81 n. 7)."],
  ["Después de la edición de 2013", "La edición de 2013 multiplicó por veinte el material conocido y dio un nuevo impulso a los estudios (Parker 2016: 71-72; Frank 2026: 6-7), con estudios de conjunto (Parker 2015; 2016; Chaniotis 2017), el volumen coordinado por Soueref (2017) y los trabajos sobre el Epiro que reunió Domínguez Monedero en 2018. Los dos libros más recientes abren líneas nuevas, porque el volumen de Bowden y Eidinow (2026) estudia la experiencia de la visita al oráculo y el de Frank (2026), la vida cotidiana y la religiosidad que reflejan las consultas."],
  ["Una fuente histórica", "Donde más ha avanzado la investigación es en la lectura de las consultas como fuente histórica, que ha permitido estudiar la economía (Hinsch 2022), la infancia y la familia (Laes 2020), las mujeres (Katsadima 2017; Frank 2026), la agricultura y la relación con el medio natural (Schliephake 2026) o los motivos y la experiencia de quienes peregrinaban al santuario (Chapinal-Heras 2026). Otros trabajos se han ocupado de la forma de las preguntas y de las respuestas, como Piccinini (2026), que contrasta la claridad de las de Zeus dodoneo con la oscuridad proverbial del Apolo délfico."],
], [
  ["Two approaches", "According to Frank (2026: 4-6), research has treated the lamellae in two ways. Some works have studied them in their own right, such as Lhôte's corpus (2006) and Eidinow's book (2007), while others have used them as an auxiliary source for the history of the sanctuary and the oracle, from Parke (1967) to Dieterle (2007), Piccinini (2017) and Chapinal-Heras (2021), whose monograph is now the standard work (Angliker 2026: 81 n. 7)."],
  ["After the 2013 edition", "The 2013 edition multiplied the known material twentyfold and gave fresh impetus to research (Parker 2016: 71-72; Frank 2026: 6-7), with overall studies (Parker 2015; 2016; Chaniotis 2017), the volume edited by Soueref (2017) and the studies on Epirus that Domínguez Monedero brought together in 2018. The two most recent books open new lines, since the volume of Bowden and Eidinow (2026) studies the experience of visiting the oracle and that of Frank (2026) the everyday life and religiosity reflected in the inquiries."],
  ["A historical source", "Where research has advanced most is in reading the inquiries as a historical source, which has made it possible to study the economy (Hinsch 2022), childhood and the family (Laes 2020), women (Katsadima 2017; Frank 2026), agriculture and the relationship with the natural environment (Schliephake 2026), or the motives and experience of those who made the pilgrimage to the sanctuary (Chapinal-Heras 2026). Other works have dealt with the form of the questions and of the answers, such as Piccinini (2026), who contrasts the clarity of those of Dodonaean Zeus with the proverbial obscurity of Delphic Apollo."],
]);

export default function Introduccion({ switcher }) {
  const [tab, setTab] = useState("introduccion");
  const [sub, setSub] = useState("grupos");
  const nSiglo = (k) => CHRONO_INT.find((d) => d.siglo === k).n;
  const s4 = nSiglo("IV"), s5 = nSiglo("V");

  return (
    <ChapterLayout switcher={switcher} color={COLOR} accent={[C.terra, COLOR, C.gold, C.green]}
      title={tr(<>Las variedades dialectales de las <em style={{ fontWeight: 700, color: COLOR }}>laminillas oraculares</em> de Dodona</>,
        <>The dialectal varieties of the <em style={{ fontWeight: 700, color: COLOR }}>oracular lamellae</em> of Dodona</>)}
      subtitle={tr("Introducción y Parte I · El santuario, el oráculo, las laminillas y sus ediciones, la metodología y el corpus en cifras",
        "Introduction and Part I · The sanctuary, the oracle, the lamellae and their editions, the method and the corpus in figures")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={miles(TOTAL_INSCRIPCIONES)} sub={tr("I.Dodone DVC e I.Dodone Lhôte", "I.Dodone DVC and I.Dodone Lhôte")} accent={COLOR} />
        <Stat label={tr("Con rasgos dialectales", "With dialectal features")} value={miles(CLAS)}
          sub={tr(`el ${pct(CLAS, TOTAL_INSCRIPCIONES)} % del corpus`, `${pct(CLAS, TOTAL_INSCRIPCIONES)}% of the corpus`)} accent={C.terra} />
        <Stat label={tr("Adscripción segura", "Secure ascription")} value={tr(`${pct(CERTEZA_INT.seguras, CLAS)} %`, `${pct(CERTEZA_INT.seguras, CLAS)}%`)}
          sub={tr(`${miles(CERTEZA_INT.seguras)} de ${miles(CLAS)}`, `${miles(CERTEZA_INT.seguras)} of ${miles(CLAS)}`)} accent={C.green} />
        <Stat label={tr("Cronología", "Chronology")} value={tr("ss. VI–II a.C.", "6th–2nd c. BC")}
          sub={tr(`el ${pct(s4, TOTAL_INSCRIPCIONES)} % del s. IV a.C.`, `${pct(s4, TOTAL_INSCRIPCIONES)}% from the 4th c. BC`)} accent={C.gold} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "introduccion" && <>
        <Sec title={tr("Introducción", "Introduction")} sub={tr("Un corpus epigráfico singular para estudiar la variación dialectal del griego antiguo",
          "A unique epigraphic corpus for the study of dialect variation in ancient Greek")}>
          <Card style={{ padding: "18px 22px", display: "grid", gap: 12 }}>
            {INTRO_TXT.map((p) => <p key={p.slice(0, 50)} style={BIG}>{renderDesc(p)}</p>)}
          </Card>
        </Sec>
        <Sec title={tr("La estructura de la tesis", "The structure of the thesis")}
          sub={tr("Tres partes; las secciones de los grupos dialectales enlazan con su parte del atlas", "Three parts; the sections on the dialectal groups link to their part of the atlas")}
          note={tr("La numeración de los capítulos y apartados es provisional.", "The numbering of the chapters and sections is provisional.")}>
          <Estructura />
        </Sec>
      </>}

      {tab === "santuario" && <>
        <Sec title={tr("El santuario de Dodona", "The sanctuary of Dodona")} sub={tr("Parte I, cap. 1", "Part I, ch. 1")}>
          <Fichas items={SANTUARIO} />
        </Sec>
        <Sec title={tr("El oráculo de Dodona", "The oracle of Dodona")} sub={tr("Parte I, cap. 2", "Part I, ch. 2")}>
          <Fichas items={ORACULO} />
        </Sec>
        <Sec title={tr("Νάϊος y Νᾶος en las consultas de Dodona", "Νάϊος and Νᾶος in the Dodona inquiries")}
          sub={tr("Figuras 1 y 2 de la tesis (cap. 2.2) · Formas del epíteto de Zeus legibles, según la datación de la edición",
            "Figures 1 and 2 of the thesis (ch. 2.2) · Legible forms of the epithet of Zeus, according to the dating of the edition")}
          note={tr("Se cuentan las formas en que el epíteto se lee, aunque tengan restituida la desinencia. Cada barra suma el 100 % de su periodo o de su casilla, y en la figura 1 la línea discontinua marca el 50 %. Al pasar el cursor por una barra se ven sus cifras y porcentajes.",
            "The forms in which the epithet can be read are counted, even if the ending is restored. Each bar adds up to 100% of its period or cell, and in figure 1 the dashed line marks 50%. Hovering over a bar shows its figures and percentages.")}>
          <LeyendaNaios />
          <Card accent={COLOR}>
            <div style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.heading, marginBottom: 12 }}>{tr("En total y por periodos (fig. 1)", "In total and by period (fig. 1)")}</div>
            <NaiosPeriodos />
          </Card>
          <div style={{ marginTop: 12 }}>
            <Card accent={COLOR}>
              <div style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.heading, marginBottom: 12 }}>{tr("Por grupo dialectal y periodo (fig. 2)", "By dialectal group and period (fig. 2)")}</div>
              <NaiosCruce />
            </Card>
          </div>
        </Sec>
        <Sec title={tr("Los capítulos 1 y 2, apartado por apartado", "Chapters 1 and 2, section by section")} sub={DESPLIEGA}>
          <Apartados caps={[1, 2]} />
        </Sec>
      </>}

      {tab === "laminillas" && <>
        <Sec title={tr("Características de las laminillas", "The lamellae and their features")} sub={tr("Parte I, cap. 3", "Part I, ch. 3")}>
          <Stats>
            <Stat label={tr("Laminillas halladas", "Lamellae found")} value={tr("Más de 2.500", "Over 2,500")}
              sub={tr("muchas, pequeños fragmentos, según los cálculos de Vokotopoulou (1987: 82-85)", "many of them small fragments, according to Vokotopoulou's estimates (1987: 82-85)")} accent={COLOR} />
            <Stat label={tr("Textos editados en 2013", "Texts edited in 2013")} value={miles(4216)}
              sub={tr("en unas 1.250 laminillas (Tselikas 2017: 35; 2018: 249-250)", "on some 1,250 lamellae (Tselikas 2017: 35; 2018: 249-250)")} accent={C.terra} />
            <Stat label={tr("Inscripciones por laminilla", "Inscriptions per lamella")} value={tr("3,3", "3.3")}
              sub={tr("de media; lo más frecuente son dos y una llega a trece (Bowden 2026: 63-64)", "on average; two is the most frequent number, and one has thirteen (Bowden 2026: 63-64)")} accent={C.gold} />
            <Stat label={tr("Laminillas completas", "Complete lamellae")} value={tr("10 %", "10%")}
              sub={tr("en torno a esa proporción (Tselikas 2017: 36)", "roughly that proportion (Tselikas 2017: 36)")} accent={C.green} />
          </Stats>
        </Sec>
        <Sec title={tr("Las excavaciones", "The excavations")} sub={tr("De la identificación del yacimiento a las excavaciones recientes (cap. 3.1)", "From the identification of the site to the recent excavations (ch. 3.1)")}>
          <EventTable rows={EXCAVACIONES} color={COLOR} />
          <div style={{ marginTop: 12 }}><Fichas items={HALLAZGOS} /></div>
        </Sec>
        <Sec title={tr("Un corpus sin contexto arqueológico", "A corpus without archaeological context")}
          sub={tr("Lo que se ha perdido y lo que el estudio material puede recuperar (cap. 3.2)", "What has been lost and what the material study can recover (ch. 3.2)")}>
          <Fichas items={CONTEXTO} />
        </Sec>
        <Sec title={tr("Material, forma y textos", "Material, shape and texts")}
          sub={tr("El soporte, los textos de una laminilla y el formulario de las consultas (caps. 3.3 y 3.4)", "The writing support, the texts on a lamella and the formulary of the inquiries (chs. 3.3 and 3.4)")}>
          <Fichas items={CARACTERISTICAS} />
        </Sec>
        <Sec title={tr("El uso de las laminillas y su destino", "The use and fate of the lamellae")} sub={tr("cap. 3.5", "ch. 3.5")}>
          <Fichas items={DESTINO} />
        </Sec>
        <Sec title={tr("Ediciones y córpora", "Editions and corpora")} sub={tr("De los facsímiles de 1878 a la reedición en curso (Parte I, cap. 4)", "From the facsimiles of 1878 to the re-edition in progress (Part I, ch. 4)")}
          note={tr("Quedan inéditas, además de las laminillas de Berlín, las de la segunda serie de campañas de Evangelidis, las de Dakaris y las de las excavaciones posteriores, así como una parte de las de Carapanos (Tselikas 2017: 35-36). Su número no se conoce, porque las estimaciones divergen. Los editores de I.Dodone DVC calculaban que su edición recogía en torno a la mitad del material, pero los datos de la Eforía de Antigüedades de Ioánina que recoge Frank (2026: 6 n. 11) reducen las inéditas a unas decenas, mientras que Bonnechere (2026: 124 n. 5), que cita también a la Eforía, habla de unas 4.000.",
            "Besides the Berlin lamellae, those of Evangelidis' second series of campaigns, those of Dakaris and those of the later excavations remain unpublished, as does part of those of Carapanos (Tselikas 2017: 35-36). Their number is unknown, because the estimates diverge. The editors of I.Dodone DVC reckoned that their edition contained about half of the material, but the figures of the Ephorate of Antiquities of Ioannina cited by Frank (2026: 6 n. 11) reduce the unpublished lamellae to a few dozen, whereas Bonnechere (2026: 124 n. 5), who also cites the Ephorate, speaks of some 4,000.")}>
          <EventTable rows={EDICIONES} color={COLOR} />
        </Sec>
        <Sec title={tr("Las laminillas en la investigación histórica", "The lamellae in historical research")} sub={tr("cap. 4.6", "ch. 4.6")}>
          <Fichas items={INVESTIGACION} />
        </Sec>
        <Sec title={tr("Los capítulos 3 y 4, apartado por apartado", "Chapters 3 and 4, section by section")} sub={DESPLIEGA}>
          <Apartados caps={[3, 4]} />
        </Sec>
      </>}

      {tab === "estado" && <>
        <Sec title={tr("Estado de la cuestión", "State of research")} sub={tr("cap. 5 · De las primeras ediciones a los estudios posteriores a la edición de 2013", "ch. 5 · From the first editions to the studies after the 2013 edition")}>
          <Fichas items={ESTADO} />
        </Sec>
        <Sec title={tr("El capítulo 5, apartado por apartado", "Chapter 5, section by section")} sub={DESPLIEGA}>
          <Apartados caps={[5]} />
        </Sec>
      </>}

      {tab === "metodo" && <>
        <Sec title={tr("Metodología y criterios de adscripción", "Method and criteria of ascription")}
          sub={tr("cap. 6 · Una inscripción solo se atribuye a un dialecto con una prueba positiva", "ch. 6 · An inscription is ascribed to a dialect only on positive evidence")}>
          <Card style={{ padding: "18px 22px" }}>
            {EN ? <p style={BIG}>
              Ascription is not a datum that the corpus offers in advance, but the result of deciding, inscription by inscription, what is
              read, which features are visible, what weight they carry and which dialects they leave open. A feature is attested when it is
              visible in the text and is not confined to a personal name; what the editor restores does not count, and the evidence must be
              found in the text itself, even if another side of the lamella reveals the dialect of another of its texts. All the readings
              have been checked against the editions, the facsimiles and, whenever possible, the lamellae themselves: the direct examination
              of the originals in the Archaeological Museum of Ioannina (Ephorate of Antiquities) has made it possible to rule out, for
              instance, the mixture in <Ref src="DVC" id="2160" /> (second half of the 4th c. BC), which was the result of a misreading.
            </p> : <p style={BIG}>
              La adscripción no es un dato que el corpus ofrezca de antemano, sino el resultado de decidir, inscripción por inscripción, qué se
              lee, qué rasgos son visibles, qué valor tienen y qué dialectos dejan abiertos. Un rasgo está atestiguado cuando es visible en el
              texto y no se limita a un antropónimo; lo restituido por el editor no cuenta, y la prueba ha de hallarse en el propio texto, aunque
              otra cara de la laminilla permita conocer el dialecto de otro de sus textos. Todas las lecturas se han revisado sobre las ediciones,
              los facsímiles y, cuando ha sido posible, las propias laminillas: el examen directo de los originales en el Museo Arqueológico de
              Ioánina (Eforía de Antigüedades) ha permitido descartar, por ejemplo, la mezcla de <Ref src="DVC" id="2160" /> (segunda mitad del
              s. IV a.C.), que resultaba de una lectura equivocada.
            </p>}
          </Card>
        </Sec>
        <Sec title={tr("Criterios por grupo dialectal", "Criteria by dialectal group")} sub={tr("cap. 6.5", "ch. 6.5")}>
          <Rejilla>
            {CRITERIOS.map(([t, k, d]) => <Bloque key={t} t={t} accent={DIALECT_COLORS[k]}>{d}</Bloque>)}
          </Rejilla>
        </Sec>
        <Sec title={tr("Alfabeto, grados de certeza y revisión", "Alphabet, degrees of certainty and revision")} sub={tr("caps. 6.6, 6.8 y 6.9", "chs. 6.6, 6.8 and 6.9")}>
          {EN ? <Rejilla>
            <Bloque t="The alphabet">
              It has been used as a clue to ascription, with a weight that depends on each script. Above all, it supports a visible feature:
              with a non-Attic-Ionic feature, the Corinthian alphabet, alien to the Aeolic dialects, takes the inquiry to General Doric. Without
              a visible feature, only the most distinctive alphabets, such as the Achaean, the Thessalian or the Boeotian, allow an ascription,
              which is counted in the third degree of certainty; the Corinthian, used in Corinth and in its colonies, is not enough on its own.
            </Bloque>
            <Bloque t="Degrees of certainty">
              Secure, when the feature is visible, admits no other reasonable interpretation and does not depend on a disputed reading;
              uncertain, when it rests on an insecure letter, an alternative reading or a form without context; and name or alphabet only, when
              its sole basis is a personal name, an ethnic or the script.
            </Bloque>
            <Bloque t="A process of revision">
              The classification is the result of several complete revisions of the corpus: the criteria drastically reduced the number of
              Doric inscriptions and gave rise to the group of the non-Attic-Ionic inscriptions, and the revision of the unclassified
              inscriptions raised those with dialectal characteristics from 946 to 1,438.
            </Bloque>
          </Rejilla> : <Rejilla>
            <Bloque t="El alfabeto">
              Se ha empleado como indicio de adscripción, con un valor que depende de cada escritura. Apoya, ante todo, un rasgo visible:
              con un rasgo no jónico-ático, el alfabeto corintio, ajeno a los dialectos eólicos, lleva la consulta al dórico general. Sin
              un rasgo visible, solo los alfabetos más característicos, como el aqueo, el tesalio o el beocio, permiten una adscripción, que
              se cuenta en la tercera categoría de certeza; el corintio, que se empleaba en Corinto y en sus colonias, no basta por sí solo.
            </Bloque>
            <Bloque t="Grados de certeza">
              Segura, cuando el rasgo es visible, no admite otra interpretación razonable y no depende de una lectura discutida; dudosa, cuando
              descansa en una letra insegura, una lectura alternativa o una forma sin contexto; y de solo nombre o alfabeto, cuando su única base
              es un antropónimo, un étnico o la escritura.
            </Bloque>
            <Bloque t="Un proceso de revisión">
              La clasificación resulta de varias revisiones completas del corpus: los criterios redujeron de forma drástica el número de
              inscripciones dóricas y dieron lugar al grupo de las no jónico-áticas, y la revisión de las inscripciones sin clasificar elevó las
              que tienen características dialectales de 946 a 1.438.
            </Bloque>
          </Rejilla>}
        </Sec>
        <Sec title={tr("El capítulo 6, apartado por apartado", "Chapter 6, section by section")} sub={DESPLIEGA}>
          <Apartados caps={[6]} />
        </Sec>
      </>}

      {tab === "cifras" && <>
        <SubNav color={COLOR} value={sub} onChange={setSub} items={tr([
          ["grupos", "Grupos dialectales y certeza", `las ${miles(CLAS)} inscripciones con características dialectales`],
          ["cronologia", "Cronología", `${miles(s4)} inscripciones del s. IV a.C. y ${miles(s5)} del s. V a.C.`],
          ["alfabetos", "Alfabetos epicóricos", `${TOTAL_EPICORICAS} inscripciones con un alfabeto identificado`],
        ], [
          ["grupos", "Dialectal groups and certainty", `the ${miles(CLAS)} inscriptions with dialectal characteristics`],
          ["cronologia", "Chronology", `${miles(s4)} inscriptions from the 4th c. BC and ${miles(s5)} from the 5th c. BC`],
          ["alfabetos", "Epichoric alphabets", `${TOTAL_EPICORICAS} inscriptions with an identified alphabet`],
        ])} />
        {sub === "grupos" && <>
          <Sec title={tr("Inscripciones del corpus con características dialectales", "Inscriptions of the corpus with dialectal characteristics")}
            sub={tr(`n = ${miles(TOTAL_INSCRIPCIONES)} inscripciones; solo un tercio conserva algún rasgo que permita pronunciarse sobre su dialecto`,
              `n = ${miles(TOTAL_INSCRIPCIONES)} inscriptions; only a third preserve some feature that allows a judgement on their dialect`)}>
            <Bars horizontal data={CORPUS_INT} keys={["con", "sin"]} indexBy="name" height={200} left={170}
              colors={{ con: COLOR, sin: SIN }} labels={tr({ con: "Con características dialectales", sin: "Sin rasgo dialectal visible" }, { con: "With dialectal characteristics", sin: "No visible dialectal feature" })} />
            <Card style={{ marginTop: 8 }}>
              {EN ? <p style={PROSE}>
                The proportion is much higher among the inscriptions included only in <i>I.Dodone Lhôte</i> (
                {pct(CORPUS_INT[2].con, CORPUS_INT[2].con + CORPUS_INT[2].sin)}%) than among those of <i>I.Dodone DVC</i> (
                {pct(CORPUS_INT[1].con, CORPUS_INT[1].con + CORPUS_INT[1].sin)}%). Only about 10% of the lamellae of the 2013 edition are
                preserved complete (Tselikas 2017: 36; Giannakis 2024a: 37).
              </p> : <p style={PROSE}>
                La proporción es mucho más alta entre las inscripciones que solo recoge <i>I.Dodone Lhôte</i> (el{" "}
                {pct(CORPUS_INT[2].con, CORPUS_INT[2].con + CORPUS_INT[2].sin)} %) que entre las de <i>I.Dodone DVC</i> (el{" "}
                {pct(CORPUS_INT[1].con, CORPUS_INT[1].con + CORPUS_INT[1].sin)} %). Solo alrededor del 10 % de las laminillas de la edición de
                2013 se conserva completo (Tselikas 2017: 36; Giannakis 2024a: 37).
              </p>}
            </Card>
          </Sec>
          <Sec title={tr("Cifras y panorama dialectal del corpus", "Figures and dialect overview of the corpus")}>
            <Stats>
              <Stat label={tr("Seguras", "Secure")} value={miles(CERTEZA_INT.seguras)} sub={porc(CERTEZA_INT.seguras, CLAS)} accent={C.blue} />
              <Stat label={tr("Dudosas", "Uncertain")} value={String(CERTEZA_INT.dudosas)} sub={porc(CERTEZA_INT.dudosas, CLAS)} accent={ORO} />
              <Stat label={tr("De solo nombre o alfabeto", "Name or alphabet only")} value={String(CERTEZA_INT.nombre)} sub={porc(CERTEZA_INT.nombre, CLAS)} accent={C.muted} />
              <Stat label={tr("Dórico demostrado", "Proven Doric")} value={String(DEMOSTRADO)}
                sub={tr(`el ${pct(DEMOSTRADO, CLAS)} %; probable, 348-512`, `${pct(DEMOSTRADO, CLAS)}%; probable, 348-512`)} accent={C.terra} />
            </Stats>
            <Card>
              {EN ? <p style={PROSE}>
                The non-Attic-Ionic inscriptions account for almost six in ten of the classified inscriptions: they are not a dialect, but a
                reflection of the conditions of the corpus. Proven Doric, with features that rule out the Aeolic dialects or with a
                non-Attic-Ionic feature supported by the alphabet, amounts to {DEMOSTRADO} inscriptions, and probable Doric, which adds part of
                the non-Attic-Ionic inscriptions, lies between 348 and 512. Thessalian, with {nDialecto(["Tesalio"])}, is the third best
                represented dialect, far above Boeotian ({nDialecto(["Beocio"])}), even though the literary tradition links Boeotia with the
                sanctuary more strongly. The proportion of uncertain ascriptions grows with their precision: the more precise the ascription,
                the narrower the textual basis that supports it.
              </p> : <p style={PROSE}>
                Las no jónico-áticas reúnen casi seis de cada diez inscripciones clasificadas: no son un dialecto, sino el reflejo de las
                condiciones del corpus. El dórico demostrado, con rasgos que excluyen los dialectos eólicos o con un rasgo no jónico-ático apoyado
                por el alfabeto, suma {DEMOSTRADO} inscripciones, y el probable, que añade una parte de las no jónico-áticas, se sitúa entre 348 y
                512. El tesalio, con {nDialecto(["Tesalio"])}, es el tercer dialecto mejor representado, muy por encima del beocio
                ({nDialecto(["Beocio"])}), pese a que la tradición literaria vincula a Beocia con el santuario con más fuerza. La proporción de
                dudosas crece con la precisión de la adscripción: cuanto más precisa es, menor es la base textual que la sostiene.
              </p>}
            </Card>
          </Sec>
          <Sec title={tr("Grupos dialectales del corpus y grado de certeza", "Dialectal groups of the corpus and degree of certainty")}
            sub={tr("En color pleno, las seguras; en oro, las dudosas, y en gris, las de solo nombre o alfabeto", "Secure in full colour, uncertain in gold, and name or alphabet only in grey")}
            note={tr("Ocho inscripciones tienen una doble adscripción (siete entre el tesalio y el beocio y una entre el tesalio y el jónico) y se cuentan una sola vez, en el grupo de su adscripción principal.",
              "Eight inscriptions have a double ascription (seven between Thessalian and Boeotian and one between Thessalian and Ionic) and are counted only once, in the group of their main ascription.")}>
            <Bars horizontal data={GRUPOS_INT} keys={["segura", "dudosa", "nombre"]} indexBy="name" height={420} left={220}
              colors={{ segura: COLOR, dudosa: ORO, nombre: NOMBRE }} labels={tr({ segura: "segura", dudosa: "dudosa", nombre: "solo nombre o alfabeto" }, { segura: "secure", dudosa: "uncertain", nombre: "name or alphabet only" })} />
          </Sec>
          <Sec title={tr("Los grupos dialectales en contexto", "The dialectal groups in context")}
            sub={tr("Macrogrupos del corpus, con el dórico dividido en general y noroccidental, como en los capítulos", "Macro-groups of the corpus, with Doric divided into General and Northwest Doric, as in the chapters")}>
            <Bars horizontal data={MACROGRUPOS} height={300} left={200} />
          </Sec>
        </>}
        {sub === "cronologia" && <>
          <Sec title={tr("Distribución cronológica de las inscripciones del corpus", "Chronological distribution of the inscriptions of the corpus")}
            sub={tr(`Según las fechas de las ediciones: el s. IV a.C. reúne ${miles(s4)} inscripciones y el s. V a.C., ${miles(s5)}`,
              `According to the dates of the editions: ${miles(s4)} inscriptions from the 4th c. BC and ${miles(s5)} from the 5th c. BC`)}>
            <Stats>
              <Stat noCase label={tr("s. IV a.C.", "4th c. BC")} value={miles(s4)} sub={porc(s4, TOTAL_INSCRIPCIONES)} accent={COLOR} />
              <Stat noCase label={tr("s. V a.C.", "5th c. BC")} value={miles(s5)} sub={porc(s5, TOTAL_INSCRIPCIONES)} accent={C.terra} />
              <Stat noCase label={tr("Transición entre ambos", "Transition between the two")} value={miles(nSiglo("V-IV"))} sub={porc(nSiglo("V-IV"), TOTAL_INSCRIPCIONES)} accent={C.gold} />
              <Stat noCase label={tr("Sin datación", "Undated")} value={miles(nSiglo("Sin datar"))} sub={porc(nSiglo("Sin datar"), TOTAL_INSCRIPCIONES)} accent={C.muted} />
            </Stats>
            <Bars data={CHRONO_INT.map((d) => ({ ...d, color: SIGLO_COLORS[d.siglo] || SIGLO_COLORS["Sin datar"] }))} indexBy="period" keys={["n"]}
              height={300} rotate={-30} format={miles} />
          </Sec>
          <Sec title={tr("El arco del corpus", "The time span of the corpus")} sub={tr("cap. 1.4; la fiabilidad de las fechas se discute en el cap. 9.4", "ch. 1.4; the reliability of the dates is discussed in ch. 9.4")}>
            <Card><p style={PROSE}>{renderDesc(ARCO_TXT)}</p></Card>
          </Sec>
        </>}
        {sub === "alfabetos" && (
          <Sec title={tr("Alfabetos epicóricos identificados en el corpus", "Epichoric alphabets identified in the corpus")}
            note={tr("El alfabeto apoya un rasgo visible, pero por sí solo no basta para la adscripción; el resto del corpus emplea el alfabeto jónico reformado o uno que no puede identificarse.",
              "The alphabet supports a visible feature, but on its own it is not enough for an ascription; the rest of the corpus uses the reformed Ionic alphabet or one that cannot be identified.")}>
            <Bars horizontal data={ALFABETOS_INT.map((a) => ({ ...a, color: ALFABETO_COLORS[a.clave] }))} height={380} left={180} />
          </Sec>
        )}
      </>}
    </ChapterLayout>
  );
}
