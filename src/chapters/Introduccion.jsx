// Introducción de la tesis, Parte I (caps. 1-4) y caps. 5 y 6: un resumen de cada capítulo, sin su texto íntegro, y los gráficos e
// infografías que lo explican (IntroduccionGraficos.jsx). Resumen de INTRODUCCIÓN Y PARTE I_v51 y CAPS. 5 Y 6_v4; las cifras, en
// src/data/introduccion.js, cuyo generador comprueba que coinciden con las de esos capítulos.
// La autoría de las consultas y la discusión de las fechas pertenecen a los caps. 9.1 y 9.2, y no se tratan aquí.
import { useState } from "react";
import { ALFABETO_COLORS, C, DIALECT_COLORS, DIALECT_INK, ORO, PROSE, SIGLO_COLORS, fade } from "../theme.js";
import { MACROGRUPOS, miles, pct } from "../data/corpus.js";
import { EN, T, tr } from "../i18n/index.js";
import { ALFABETOS_INT, CERTEZA_INT, CHRONO_INT, CORPUS_INT, GRUPOS_INT, NAIOS_CRUCE_INT, NAIOS_INT, TOTAL_EPICORICAS, TOTAL_INSCRIPCIONES } from "../data/introduccion.js";
import { conCursivas, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars } from "../components/charts.jsx";
import { Card, ChapterLayout, EventTable, Sec, Stat, Stats, SubNav } from "../components/ui.jsx";
import { Certeza, CorpusEnPuntos, Cronograma, DialectosAbiertos, LineaEstudios, PasoAPaso, SaltoDeEscala } from "./IntroduccionGraficos.jsx";

const COLOR = C.blue;   // el de las figuras de la introducción: no tiene color de dialecto
const SIN = C.milesio;
const NOMBRE = "#cbbf9f";
const TEXTO = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.65, textAlign: "left" };
const TITULO = { fontFamily: "var(--fh)", fontSize: 15, fontWeight: 700, color: C.heading, lineHeight: 1.3 };
const CLAS = CORPUS_INT[0].con;
const nDialecto = (s) => MACROGRUPOS.filter((m) => s.includes(m.name)).reduce((a, m) => a + m.value, 0);
const DEMOSTRADO = nDialecto(["Dórico general", "Dórico noroccidental", "Doris severior"]);

const TABS = tr([
  { id: "introduccion", l: "Introducción", i: "📜" },
  { id: "santuario", l: "El santuario y el oráculo", i: "Ζ" },
  { id: "laminillas", l: "Las laminillas y sus ediciones", i: "Λ" },
  { id: "estudio", l: "Estudio dialectal", i: "Δ" },
  { id: "cifras", l: "El corpus en cifras", i: "Σ" },
], [
  { id: "introduccion", l: "Introduction", i: "📜" },
  { id: "santuario", l: "The sanctuary and the oracle", i: "Ζ" },
  { id: "laminillas", l: "The lamellae and their editions", i: "Λ" },
  { id: "estudio", l: "Dialect study", i: "Δ" },
  { id: "cifras", l: "The corpus in figures", i: "Σ" },
]);

// “el 35,3%” / “35.3%”.
const porc = (n, total) => tr(`el ${pct(n, total)}%`, `${pct(n, total)}%`);
const Rejilla = ({ min = 300, children }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap: 12 }}>{children}</div>
);
// Fichas de resumen: [título, texto].
const Fichas = ({ items, min, accent = COLOR }) => (
  <Rejilla min={min}>
    {items.map(([t, d]) => (
      <Card key={t} accent={accent}>
        <div style={{ ...TITULO, marginBottom: 6 }}>{renderDesc(t)}</div>
        <p style={TEXTO}>{renderDesc(d)}</p>
      </Card>
    ))}
  </Rejilla>
);
// Una idea destacada.
const Destacado = ({ children }) => (
  <p style={{ fontFamily: "var(--fh)", fontSize: 20, lineHeight: 1.45, color: C.heading, textAlign: "center", maxWidth: 760, margin: "0 auto", padding: "20px 24px",
    borderTop: `1px solid ${fade(C.gold, 0.5)}`, borderBottom: `1px solid ${fade(C.gold, 0.5)}` }}>{children}</p>
);

// ── Introducción ──
const PROPOSITO = tr([
  ["Un corpus singular", "Dodona albergaba el oráculo más antiguo según los propios griegos. Ninguna fuente literaria dice que las preguntas se escribieran en plomo, y fueron las excavaciones del s. XIX las que sacaron a la luz esa práctica. Entre mediados del s. VI y el s. II a.C. se grabaron miles de consultas sobre las más variadas preocupaciones cotidianas, en dialectos muy diversos."],
  ["Una tarea pendiente", "La edición de 2013 multiplicó por más de quince los textos conocidos, pero nadie había emprendido hasta ahora el estudio dialectal del corpus completo. La mayoría de las consultas son breves, fragmentarias y formulares, y casi ninguna declara de dónde viene quien pregunta."],
  ["El objetivo", "Ofrecer una visión de conjunto de las variedades dialectales de las laminillas y, a través de ellas, aportar datos al estudio de los dialectos griegos y a los debates abiertos sobre el oráculo, como la procedencia de los consultantes o su alcance en las distintas épocas."],
  ["El método", "El clásico de la dialectología griega, que describe los rasgos de las inscripciones y los contrasta con la epigrafía de cada región. A él se suma un tratamiento sistemático y cuantitativo, con todas las lecturas revisadas y un grado de certeza para cada adscripción."],
], [
  ["A unique corpus", "Dodona was home to what the Greeks themselves regarded as their oldest oracle. No literary source says that the questions were written on lead, and it was the excavations of the 19th c. that brought the practice to light. Between the mid-6th and the 2nd c. BC thousands of inquiries were incised on the most varied everyday concerns, in very diverse dialects."],
  ["A gap to fill", "The 2013 edition multiplied the known texts more than fifteenfold, but until now nobody had undertaken a dialect study of the complete corpus. Most inquiries are short, fragmentary and formulaic, and hardly any states where the inquirer comes from."],
  ["The aim", "To offer an overall view of the dialectal varieties of the lamellae and, through them, to contribute data to the study of the Greek dialects and to the open debates about the oracle, such as the provenance of the inquirers or its reach in different periods."],
  ["The method", "The classical method of Greek dialectology, which describes the features of the inscriptions and compares them with the epigraphy of each region. To this is added a systematic and quantitative treatment, with all the readings revised and a degree of certainty for each ascription."],
]);
// ── La estructura de la tesis (CONTENIDO_v50) ──
// Las secciones del cap. 7 enlazan con la parte del atlas que las recoge. Capítulos numerados de forma continua (1-4, 5-7 y 8-10).
const ESTRUCTURA = tr([
  { parte: "Parte I", t: "Las laminillas oraculares de Dodona", caps: [
    ["1", "El santuario de Dodona"], ["2", "El oráculo de Dodona"], ["3", "Características de las laminillas"], ["4", "Ediciones y corpus"]] },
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

// ── Caps. 1 y 2: resumen de cada apartado ──
const SANTUARIO = tr([
  ["El Epiro y el valle de Dodona", "Una región montañosa entre el Pindo, los montes Acroceraunios, el mar Jónico y el golfo de Ambracia. El santuario ocupa el valle de Tcharacovitsa, al pie del monte Tómaro, en el principal cruce de caminos del interior, lo que explica que atrajera tanto a los habitantes de la región como a los de las colonias de la costa (Piccinini 2017: 31; Frank 2026: 20)."],
  ["Los pueblos del Epiro y las colonias", "Tesprotos, caones y molosos, entre otros, no vivían en <i>poleis</i>, sino en <i>ethne</i>. Desde sus textos más antiguos, el Epiro escribe en griego, en una variedad del dórico del Noroeste. En la costa, Corinto fundó Corcira y, con ella o en solitario, Apolonia, Epidamno, Anactorio, Léucade y Ambracia."],
], [
  ["Epirus and the valley of Dodona", "A mountainous region between the Pindus, the Acroceraunian mountains, the Ionian Sea and the Ambracian Gulf. The sanctuary lies in the valley of Tcharacovitsa, at the foot of Mount Tomaros, at the main crossroads of the interior, which explains why it drew both the inhabitants of the region and those of the coastal colonies (Piccinini 2017: 31; Frank 2026: 20)."],
  ["The peoples of Epirus and the colonies", "The Thesprotians, Chaonians and Molossians, among others, did not live in <i>poleis</i>, but in <i>ethne</i>. From its earliest texts, Epirus writes in Greek, in a variety of Northwest Doric. On the coast, Corinth founded Corcyra and, with it or on its own, Apollonia, Epidamnus, Anactorium, Leucas and Ambracia."],
]);
const ORACULO = tr([
  ["Antigüedad y prestigio", "Homero menciona el oráculo en sus dos poemas (Il. 16.233-235; Od. 14.327-330), y Heródoto (2.52.2) dice que se lo tenía por el más antiguo de Grecia. El lugar estuvo habitado desde la Edad del Bronce, pero la actividad religiosa solo puede darse por segura desde el s. VIII a.C. Kleitsas (2021: 65) remonta el culto al s. XIII a.C. y considera posterior el oráculo."],
  ["Los dioses y el personal", "Se consultaba a Zeus Naio, junto a Dione y, en algunas laminillas, Temis. Los sacerdotes eran los <i>selloi</i>, y con ellos actuaban sacerdotisas, a las que Heródoto (2.55) llama προμάντιες y otras fuentes, πελειάδες, “palomas” (Paus. 10.12.10). I.Dodone DVC 984A (principios del s. IV a.C.) registra una ofrenda μάντει καὶ ἱερομνάμονι, a miembros concretos de ese personal (Gartziou-Tatti 2017: 147-149)."],
  ["Los procedimientos", "Las fuentes literarias hablan del roble, las palomas, los calderos de bronce, la fuente, los sueños o la inspiración. Los textos de las laminillas no atestiguan con seguridad ninguno de esos métodos, y solo I.Dodone DVC 2519B (primera mitad del s. IV a.C.) pregunta si hay un signo en el roble. Del sorteo hay más indicios, como ἄνελ<ε> τὸν κλᾶρον en 2401 (principios del s. V a.C.), aunque no son concluyentes (Parker 2015: 111-112; Frank 2026: 304-305)."],
  ["Consultas públicas y privadas", "En la literatura, las consultas son casi siempre públicas y tratan de política o de guerra. En el plomo, solo 32 de los 4.216 textos de la edición de 2013 se consideran públicos (Parker 2016: 75; Frank 2026: 55), y ninguno se refiere a la guerra. Los demás preguntan por la vida cotidiana, como el matrimonio, los hijos, los negocios, los viajes o la salud."],
], [
  ["Antiquity and prestige", "Homer mentions the oracle in both his poems (Il. 16.233-235; Od. 14.327-330), and Herodotus (2.52.2) says that it was held to be the oldest in Greece. The site was inhabited from the Bronze Age, but religious activity is certain only from the 8th c. BC. Kleitsas (2021: 65) dates the cult back to the 13th c. BC and considers the oracle to be later."],
  ["The gods and the personnel", "Zeus Naios was consulted, together with Dione and, in some lamellae, Themis. The priests were the <i>selloi</i>, and alongside them served priestesses, whom Herodotus (2.55) calls προμάντιες and other sources πελειάδες, ‘doves’ (Paus. 10.12.10). I.Dodone DVC 984A (early 4th c. BC) records an offering μάντει καὶ ἱερομνάμονι, to particular members of that personnel (Gartziou-Tatti 2017: 147-149)."],
  ["The procedures", "The literary sources speak of the oak, the doves, the bronze cauldrons, the spring, dreams or inspiration. The texts of the lamellae do not securely attest any of these methods, and only I.Dodone DVC 2519B (first half of the 4th c. BC) asks whether there is a sign in the oak. There are more indications of the lot, such as ἄνελ<ε> τὸν κλᾶρον in 2401 (early 5th c. BC), although they are not conclusive (Parker 2015: 111-112; Frank 2026: 304-305)."],
  ["Public and private inquiries", "In literature, the inquiries are almost always public and deal with politics or war. On lead, only 32 of the 4,216 texts of the 2013 edition are regarded as public (Parker 2016: 75; Frank 2026: 55), and none of them concerns war. The rest ask about everyday life, such as marriage, children, business, travel or health."],
]);

// ── Figuras 4 y 5 de la tesis (cap. 2.2): Νάϊος y Νάος, en barras al 100% como int_5_naios e int_7_naios_cruce ──
// Azul, con iota; arena, sin ella (los colores de las figuras). En la figura 4, la línea discontinua marca el 50%.
const LEYENDA_NAIOS = [[COLOR, tr("Con <i>iota</i> (Νάϊος)", "With <i>iota</i> (Νάϊος)")], [SIN, tr("Sin <i>iota</i> (Νάος)", "Without <i>iota</i> (Νάος)")]];
const pctNaios = (x, n) => tr(`${pct(x, n)}%`, `${pct(x, n)}%`);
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
// Figura 4: en total y por periodos, con el número de formas de cada barra.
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
// Figura 5: por grupo dialectal y periodo; cada barra suma el 100% de su casilla.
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

// ── Cap. 3 ──
const EXCAVACIONES = tr([
  { event: "Identificación del yacimiento", date: "s. XIX", agent: "T. L. Donaldson, C. Wordsworth",
    desc: "Donaldson reconoció las ruinas a partir de su gran teatro, y Wordsworth, que visitó el lugar en 1832, defendió poco después la misma propuesta (Chapinal-Heras 2021: 8)." },
  { event: "Primeras excavaciones", date: "1875-1876", agent: "Constantinos Carapanos",
    desc: "Unos sondeos, excavaciones clandestinas y, en 1876, la excavación sistemática. Sobre el terreno trabajaron el ingeniero Zygmunt Mineyko y S. Lekatsas (Kleitsas 2021: 29). Las laminillas aparecieron dispersas, a unos tres metros de profundidad, en la zona de la basílica paleocristiana, que Carapanos tomaba por el templo de Zeus (Chapinal-Heras 2021: 8; Martín González, en prensa)." },
  { event: "Excavaciones de Evangelidis", date: "1929-1959", agent: "D. Evangelidis, con la Sociedad Arqueológica de Atenas",
    desc: "De sus campañas procede el grueso del material, con más de 1.600 laminillas entre 1929 y 1935 y otras 420 entre 1952 y 1959. Aparecieron sobre todo en el área de la Ἱερὰ οἰκία, en un depósito situado al oeste de ella y en la zona de la basílica (Tselikas 2017: 35-36; Papadopoulou y Vasileiou 2021: 234 n. 4)." },
  { event: "Excavaciones posteriores", date: "desde 1959", agent: "S. Dakaris; Ch. Tzouvara-Souli, A. Vlachopoulou y K. Gravani",
    desc: "Dakaris halló unas setenta laminillas en el área del <i>bouleuterion</i>. Los trabajos se interrumpieron en 2006 y se reanudaron con la restauración del teatro, y desde entonces han seguido apareciendo laminillas (Chapinal-Heras 2021: 8; Vasileiou 2026: 23)." },
  { event: "Memoria del Mundo", date: "2023", agent: "UNESCO",
    desc: "El conjunto se incorporó al registro “Memoria del Mundo”. La mayor parte se conserva en el Museo Arqueológico de Ioánina (Papadopoulou y Vasileiou 2023)." },
], [
  { event: "Identification of the site", date: "19th c.", agent: "T. L. Donaldson, C. Wordsworth",
    desc: "Donaldson recognized the ruins from its great theatre, and Wordsworth, who visited the site in 1832, argued for the same identification shortly afterwards (Chapinal-Heras 2021: 8)." },
  { event: "First excavations", date: "1875-1876", agent: "Constantinos Carapanos",
    desc: "Some soundings, clandestine digging and, in 1876, the systematic excavation. The fieldwork was carried out by the engineer Zygmunt Mineyko and S. Lekatsas (Kleitsas 2021: 29). The lamellae were found scattered, at a depth of about three metres, in the area of the Early Christian basilica, which Carapanos took for the temple of Zeus (Chapinal-Heras 2021: 8; Martín González, forthcoming)." },
  { event: "Evangelidis' excavations", date: "1929-1959", agent: "D. Evangelidis, with the Archaeological Society at Athens",
    desc: "These campaigns yielded the bulk of the material, with more than 1,600 lamellae between 1929 and 1935 and another 420 between 1952 and 1959. They were found mainly in the area of the Ἱερὰ οἰκία, in a deposit to the west of it and in the area of the basilica (Tselikas 2017: 35-36; Papadopoulou and Vasileiou 2021: 234 n. 4)." },
  { event: "Later excavations", date: "since 1959", agent: "S. Dakaris; Ch. Tzouvara-Souli, A. Vlachopoulou and K. Gravani",
    desc: "Dakaris found some seventy lamellae in the area of the <i>bouleuterion</i>. Work stopped in 2006 and resumed with the restoration of the theatre, and lamellae have continued to appear since then (Chapinal-Heras 2021: 8; Vasileiou 2026: 23)." },
  { event: "Memory of the World", date: "2023", agent: "UNESCO",
    desc: "The collection was inscribed in the “Memory of the World” register. Most of it is kept in the Archaeological Museum of Ioannina (Papadopoulou and Vasileiou 2023)." },
]);
const LAMINILLA = tr([
  ["El plomo", "Hojas finas, más o menos rectangulares, que suelen medir entre unos 2 y 16,5 cm de longitud y entre 1 y 7 cm de anchura (Papadopoulou y Vasileiou 2021: 227). El plomo era barato, fácil de grabar y reutilizable, y podía plegarse para ocultar el texto (Parke 1967: 101; Bowden 2026: 60-63). Había que importarlo, probablemente de las minas de Laurión (Frank 2026: 51)."],
  ["Varios textos en cada pieza", "La reutilización es la norma, y una misma cara puede conservar varias inscripciones superpuestas, de manos distintas (Méndez Dosuna 2024, §2). Además de la pregunta, la cara exterior puede llevar el nombre del consultante, un título, como Πὲρ προβατείας en I.Dodone Lhôte 80 (primera mitad del s. IV a.C.), o una letra aislada (Lhôte 2006: 350-358)."],
  ["Tres maneras de preguntar", "Con ἦ, πότερον o αἰ/εἰ, si conviene una acción; con τίνι, a qué dios hay que dirigirse (Frank 2026: 10; Méndez Dosuna 2008: 70); y con περί y genitivo, como περὶ γενεᾶς, solo el asunto, sin una pregunta (Piccinini 2013a: 72; ya Lhôte 2006: 343). Este último esquema puede ser tanto una consulta como el título de otra (Parker 2016: 73)."],
  ["Muy pocas respuestas", "Muchos textos que los editores habían tomado por respuestas pueden ser preguntas o títulos (Martín González 2021a: 208-223). Entre las pocas que no plantean objeciones concluyentes está la de I.Dodone DVC 108B (segundo cuarto del s. IV a.C.), Ἐπὶ γῆι σχέθε̣ : τελέο̅ς, que Martín González considera el paradigma de la respuesta oracular de Dodona."],
  ["Un contexto perdido", "Salvo el de la laminilla de Ζορκίς, hallada en 2015 (Skalisti 2021: 65), se desconoce el contexto preciso de los hallazgos. La cronología depende, por ello, casi por entero de la forma de las letras (cap. 9.2). Stavroula Konstantopoulou estudia en su tesis doctoral en curso los cuadernos de excavación de Evangelidis, todavía inéditos."],
  ["Lo que se ha perdido", "De la colección de Carapanos, un lote acabó en Berlín y el resto, en Atenas. Cuando Lhôte (2006: 8-10) la examinó en 1998, la corrosión había destruido, según sus cálculos, dos tercios de lo que reproducen los facsímiles de 1878."],
], [
  ["The lead", "Thin, more or less rectangular sheets, which usually measure between about 2 and 16.5 cm in length and between 1 and 7 cm in width (Papadopoulou and Vasileiou 2021: 227). Lead was cheap, easy to incise and reusable, and could be folded to conceal the text (Parke 1967: 101; Bowden 2026: 60-63). It had to be imported, probably from the mines of Laurion (Frank 2026: 51)."],
  ["Several texts on each piece", "Reuse is the rule, and a single side may preserve several superimposed inscriptions, by different hands (Méndez Dosuna 2024, §2). Besides the question, the outer side may bear the name of the inquirer, a title, such as Πὲρ προβατείας in I.Dodone Lhôte 80 (first half of the 4th c. BC), or an isolated letter (Lhôte 2006: 350-358)."],
  ["Three ways of asking", "With ἦ, πότερον or αἰ/εἰ, whether a course of action is advisable; with τίνι, which god should be addressed (Frank 2026: 10; Méndez Dosuna 2008: 70); and with περί and the genitive, as in περὶ γενεᾶς, the matter alone, without a question (Piccinini 2013a: 72; already Lhôte 2006: 343). This last scheme may be either an inquiry or the title of another (Parker 2016: 73)."],
  ["Very few answers", "Many texts that the editors had taken for answers may be questions or titles (Martín González 2021a: 208-223). Among the few that raise no conclusive objections is that of I.Dodone DVC 108B (second quarter of the 4th c. BC), Ἐπὶ γῆι σχέθε̣ : τελέο̅ς, which Martín González considers the paradigm of the oracular answer at Dodona."],
  ["A lost context", "Except for that of the lamella of Ζορκίς, found in 2015 (Skalisti 2021: 65), the precise context of the finds is unknown. The chronology therefore depends almost entirely on letter forms (ch. 9.2). Stavroula Konstantopoulou is studying, in a PhD thesis in progress, Evangelidis' excavation notebooks, which remain unpublished."],
  ["What has been lost", "Of Carapanos' collection, one lot ended up in Berlin and the rest in Athens. When Lhôte (2006: 8-10) examined it in 1998, corrosion had destroyed, by Lhôte's estimate, two thirds of what the 1878 facsimiles reproduce."],
]);
// Cap. 3.5: dos preguntas abiertas, con las propuestas, sus autores y la principal reserva.
const DEBATES = tr([
  { t: "¿Qué papel tenían en la consulta?", posturas: [
    ["La pregunta, por escrito", "Parke 1967: 108-111; la opinión más común", "El consultante grababa la pregunta, plegaba el plomo y lo entregaba, y la sacerdotisa sacaba una suerte con la respuesta.", "El papel del sorteo se discute."],
    ["Un recuerdo de la consulta", "Piccinini 2013a: 65-75", "Se preguntaba de viva voz y la laminilla se grababa después, porque de las que solo llevan un nombre nadie habría podido deducir la pregunta.", "Las preguntas se formulan en presente (Chapinal-Heras 2021: 118; Angliker 2026: 91), y la costumbre no tendría paralelos (Frank 2026: 53)."],
    ["Escrita y pronunciada", "Bonnechere 2026: 133-135", "Al menos una parte de las preguntas se hacía en voz alta, y escribirlas sería una costumbre del lugar y quizá una garantía para no olvidarlas.", "Los textos que se reducen a un nombre admiten otras explicaciones (Laes 2020: 183 n. 6; Chaniotis 2017: 51)."],
  ] },
  { t: "¿Qué se hacía con ellas después?", posturas: [
    ["Quedaban en manos del santuario", "Parke 1967: 108; Chapinal-Heras 2021: 117-118; Angliker 2026: 90-91", "El personal las alisaba para reutilizarlas o las desechaba.", "No formaban un archivo, porque se reutilizaban, no llevan fecha y casi nunca conservan la respuesta (Bonnechere 2026: 127-129)."],
    ["Se enterraban al pie del roble", "Lhôte 2006: XI, 428-429", "Las semejanzas con las <i>defixiones</i>, escritas también en plomo y plegadas, sugieren un uso parecido.", "Méndez Dosuna (2008: 63) considera superficiales esas semejanzas, porque la función de los dos tipos de textos era muy distinta."],
    ["Quedaban a la vista", "Piccinini 2013a: 74-75; Bonnechere 2026: 129; Bowden 2026: 66-71", "Los consultantes las dejaban como señal de su visita, en los árboles o junto a los trípodes, y el personal las retiraba de vez en cuando.", "Bowden supone que casi todas proceden de la basílica, lo que no concuerda con las excavaciones de Evangelidis."],
  ] },
], [
  { t: "What part did they play in the consultation?", posturas: [
    ["The question, in writing", "Parke 1967: 108-111; the most common view", "The inquirer incised the question, folded the lead and handed it over, and the priestess drew a lot with the answer.", "The role of the lot is debated."],
    ["A record of the consultation", "Piccinini 2013a: 65-75", "The question was put orally and the lamella was incised afterwards, because nobody could have inferred the question from those that bear only a name.", "The questions are phrased in the present tense (Chapinal-Heras 2021: 118; Angliker 2026: 91), and the custom would have no parallels (Frank 2026: 53)."],
    ["Written and spoken", "Bonnechere 2026: 133-135", "At least some of the questions were put aloud, and writing them would have been a local custom and perhaps a safeguard against forgetting them.", "The texts reduced to a name admit other explanations (Laes 2020: 183 n. 6; Chaniotis 2017: 51)."],
  ] },
  { t: "What was done with them afterwards?", posturas: [
    ["They stayed in the hands of the sanctuary", "Parke 1967: 108; Chapinal-Heras 2021: 117-118; Angliker 2026: 90-91", "The staff smoothed them for reuse or discarded them.", "They did not form an archive, because they were reused, bear no date and hardly ever preserve the answer (Bonnechere 2026: 127-129)."],
    ["They were buried at the foot of the oak", "Lhôte 2006: XI, 428-429", "The similarities with the <i>defixiones</i>, also written on lead and folded, suggest a comparable use.", "Méndez Dosuna (2008: 63) regards those similarities as superficial, because the function of the two kinds of text was very different."],
    ["They were left on display", "Piccinini 2013a: 74-75; Bonnechere 2026: 129; Bowden 2026: 66-71", "The inquirers left them as a sign of their visit, on the trees or beside the tripods, and the staff removed them from time to time.", "Bowden assumes that almost all of them come from the basilica, which does not agree with Evangelidis' excavations."],
  ] },
]);
const Debates = () => (
  <div style={{ display: "grid", gap: 20 }}>
    {DEBATES.map((q) => (
      <div key={q.t}>
        <h3 style={{ ...TITULO, fontSize: 17, margin: "0 0 8px" }}>{q.t}</h3>
        <Rejilla min={250}>
          {q.posturas.map(([t, quien, si, no]) => (
            <Card key={t} style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ padding: "13px 16px 12px", flex: 1 }}>
                <div style={{ ...TITULO, color: COLOR }}>{t}</div>
                <div style={{ fontSize: 12, color: C.muted, margin: "2px 0 7px", lineHeight: 1.4 }}>{quien}</div>
                <p style={TEXTO}>{renderDesc(si)}</p>
              </div>
              <div style={{ padding: "10px 16px 12px", background: fade(C.terra, 0.08), borderTop: `1px solid ${fade(C.terra, 0.25)}` }}>
                <p style={TEXTO}><b style={{ color: C.terra }}>{tr("Reserva.", "Caveat.")}</b> {renderDesc(no)}</p>
              </div>
            </Card>
          ))}
        </Rejilla>
      </div>
    ))}
  </div>
);

// ── Cap. 4 ──
const EDICIONES = tr([
  { event: <i>Dodone et ses ruines</i>, date: "1878", agent: "C. Carapanos, con la ayuda de Paul Foucart",
    desc: "Dio a conocer un procedimiento oracular sin paralelos. Sus facsímiles siguen siendo indispensables, porque buena parte de la colección se ha perdido desde entonces (Lhôte 2006: 2-3)." },
  { event: <>De Pomtow a la <i>Sammlung</i></>, date: "1883-1899", agent: "Pomtow; O. Hoffmann",
    desc: "Pomtow separó las consultas públicas de las privadas y repartió estas por su antigüedad y su dialecto, y Hoffmann ordenó por dialectos todos los textos (<i>SGDI</i> 1557-1598). La edición de Hoffmann fue durante más de un siglo el mejor corpus de las laminillas (Lhôte 2006: 4)." },
  { event: "Publicaciones selectivas", date: "s. XX", agent: "Evangelidis, Dakaris, Vokotopoulou, Christidis",
    desc: "Los hallazgos aumentaron mucho más deprisa que las publicaciones, y las laminillas inéditas se acumularon en el museo de Ioánina. Méndez Dosuna (1985: 19) reclamó con urgencia un corpus con textos seguros." },
  { event: <i>I.Dodone Lhôte</i>, date: "2006", agent: "É. Lhôte",
    desc: "La primera edición de conjunto desde la de Hoffmann, con 167 números, más tres <i>bis</i>, y unos doscientos textos. Revisa las lecturas, cuando fue posible sobre los originales, y reproduce los facsímiles (Lhôte 2006: 6-7)." },
  { event: <i>I.Dodone DVC</i>, date: "2013", agent: "S. Dakaris, I. Vokotopoulou y A.-Ph. Christidis; la completó S. Tselikas",
    desc: "Los tres editores murieron antes de verla impresa. Recoge unas 1.250 laminillas, casi todas de las campañas de 1929-1932 y 1935, con 4.216 textos. Bonnechere y Méndez Dosuna han elogiado sus facsímiles, pero faltan la introducción de los editores y las fotografías (Tselikas 2017: 36; 2018: 249 n. 2), y las fechas no se justifican y tienden a ser demasiado altas (Lhôte 2017b: 41; Méndez Dosuna 2016: 119)." },
  { event: "Dodona Online", date: "en curso", agent: "P. Bonnechere y un equipo internacional",
    desc: "El proyecto de una reedición colectiva de todas las laminillas está suspendido, pero continúa en dos trabajos que pueden consultarse en línea, <i>CIOD</i>, una selección comentada de Lhôte y J.-M. Carbon, e I.Dodone Online, la reedición de trescientas inscripciones que dirige Elena Martín González en la Universidad de Valladolid (Martín González 2024: 76-77)." },
], [
  { event: <i>Dodone et ses ruines</i>, date: "1878", agent: "C. Carapanos, with the help of Paul Foucart",
    desc: "It made known an oracular procedure without parallel. Its facsimiles remain indispensable, because much of the collection has been lost since then (Lhôte 2006: 2-3)." },
  { event: <>From Pomtow to the <i>Sammlung</i></>, date: "1883-1899", agent: "Pomtow; O. Hoffmann",
    desc: "Pomtow separated the public from the private inquiries and arranged the latter by age and dialect, and Hoffmann arranged all the texts by dialect (<i>SGDI</i> 1557-1598). For more than a century Hoffmann's edition was the best corpus of the lamellae (Lhôte 2006: 4)." },
  { event: "Selective publications", date: "20th c.", agent: "Evangelidis, Dakaris, Vokotopoulou, Christidis",
    desc: "The finds grew much faster than the publications, and the unpublished lamellae accumulated in the Ioannina museum. Méndez Dosuna (1985: 19) urgently called for a corpus with reliable texts." },
  { event: <i>I.Dodone Lhôte</i>, date: "2006", agent: "É. Lhôte",
    desc: "The first comprehensive edition since Hoffmann's, with 167 numbers, plus three <i>bis</i>, and some two hundred texts. It revises the readings, where possible on the originals, and reproduces the facsimiles (Lhôte 2006: 6-7)." },
  { event: <i>I.Dodone DVC</i>, date: "2013", agent: "S. Dakaris, I. Vokotopoulou and A.-Ph. Christidis; completed by S. Tselikas",
    desc: "The three editors died before seeing it in print. It contains some 1,250 lamellae, almost all from the campaigns of 1929-1932 and 1935, with 4,216 texts. Bonnechere and Méndez Dosuna have praised its facsimiles, but the editors' introduction and photographs are missing (Tselikas 2017: 36; 2018: 249 n. 2), and the dates are not justified and tend to be too high (Lhôte 2017b: 41; Méndez Dosuna 2016: 119)." },
  { event: "Dodona Online", date: "in progress", agent: "P. Bonnechere and an international team",
    desc: "The project of a collective re-edition of all the lamellae is suspended, but it continues in two works that can be consulted online, <i>CIOD</i>, an annotated selection by Lhôte and J.-M. Carbon, and I.Dodone Online, the re-edition of three hundred inscriptions directed by Elena Martín González at the University of Valladolid (Martín González 2024: 76-77)." },
]);
const INVESTIGACION = tr([
  ["El santuario y el oráculo", "La mayoría de los estudios han empleado las laminillas como fuente auxiliar para la historia del santuario (Frank 2026: 4-6), de Parke (1967) a las monografías de Dieterle (2007), Piccinini (2017) y Chapinal-Heras (2021), esta última, el trabajo más reciente y completo según Angliker (2026: 81 n. 7)."],
  ["Las consultas por sí mismas", "Es una orientación más reciente, que impulsaron Lhôte (2006) y Eidinow (2007). Desde 2013, varios autores las han leído como testimonio de las preocupaciones de las mujeres (Katsadima 2017), la infancia y la familia (Laes 2020), la economía (Hinsch 2022) o la vida cotidiana y la religiosidad (Frank 2026)."],
  ["Las dos a la vez", "El volumen coordinado por Bowden y Eidinow (2026) reconstruye, a partir del santuario y de las laminillas, la experiencia de quienes visitaban el oráculo."],
], [
  ["The sanctuary and the oracle", "Most studies have used the lamellae as an auxiliary source for the history of the sanctuary (Frank 2026: 4-6), from Parke (1967) to the monographs of Dieterle (2007), Piccinini (2017) and Chapinal-Heras (2021), the last of which is the most recent and complete work according to Angliker (2026: 81 n. 7)."],
  ["The inquiries in their own right", "This is a more recent approach, driven by Lhôte (2006) and Eidinow (2007). Since 2013, several authors have read the inquiries as evidence for the concerns of women (Katsadima 2017), childhood and the family (Laes 2020), the economy (Hinsch 2022) or everyday life and religiosity (Frank 2026)."],
  ["Both at once", "The volume edited by Bowden and Eidinow (2026) reconstructs, from the sanctuary and the lamellae, the experience of those who visited the oracle."],
]);

// ── Cap. 5 ──
const PARADOJA = tr("El dialecto que con más probabilidad está representado en el corpus es el más difícil de reconocer en él.",
  "The dialect most likely to be represented in the corpus is the hardest to recognize in it.");
const MARCO = tr([
  ["Los dialectos griegos y su estudio", "La clasificación más aceptada distingue cuatro grandes grupos, el jónico-ático, el arcadio-chipriota, el eólico y el griego occidental. El lugar del noroccidental es lo más discutido, porque para Méndez Dosuna (1985: 508-510) es un área de convergencia y para García Ramón (2018: 73-74), un subgrupo con estatuto propio. La tesis adopta esa clasificación como marco, sin perder de vista sus límites."],
  ["El dialecto del Epiro", "Debía de ser el de la mayoría de los consultantes y el del propio santuario, pero es uno de los peor conocidos. Fuera de Dodona y de las colonias, la epigrafía anterior al s. IV a.C. es una rareza en la región (Filos 2018a: 223), y en su variedad dórica, del grupo noroccidental, no ha podido aislarse ningún rasgo exclusivo de los epirotas (2018a: 234)."],
], [
  ["The Greek dialects and their study", "The most widely accepted classification distinguishes four large groups, Attic-Ionic, Arcado-Cypriot, Aeolic and West Greek. The place of Northwest Greek is the most debated issue, since for Méndez Dosuna (1985: 508-510) it is an area of convergence and for García Ramón (2018: 73-74) a subgroup in its own right. The thesis adopts that classification as a framework, without losing sight of its limits."],
  ["The dialect of Epirus", "It must have been that of most inquirers and of the sanctuary itself, but it is one of the least known. Outside Dodona and the colonies, epigraphy earlier than the 4th c. BC is a rarity in the region (Filos 2018a: 223), and within its Doric variety, of the Northwest group, no feature exclusive to the Epirotes has been isolated (2018a: 234)."],
]);
const APORTAN = tr([
  ["Las variedades peor documentadas", "Entre ellas se cuentan el griego del Epiro, el tesalio de Histiótide y el dórico de la Magna Grecia y de Sicilia."],
  ["El alfabeto y el dialecto", "Una parte de las consultas está escrita en el alfabeto de una región, que no siempre se corresponde con el dialecto del texto."],
  ["La difusión de la koiné", "Puede seguirse en textos privados, y no solo en los documentos oficiales (Giannakis 2024a: 52-53)."],
  ["El contacto entre dialectos", "Giannakis (2024a: 52-54) interpreta las mezclas como reflejo de la convergencia lingüística en un santuario panhelénico. La tesis propone otra explicación para la mayoría de ellas (cap. 7.5, §5)."],
], [
  ["The least documented varieties", "Among them are the Greek of Epirus, the Thessalian of Histiaeotis and the Doric of Magna Graecia and Sicily."],
  ["Alphabet and dialect", "Some of the inquiries are written in the alphabet of a particular region, which does not always match the dialect of the text."],
  ["The spread of the Koine", "It can be followed in private texts, and not only in official documents (Giannakis 2024a: 52-53)."],
  ["Dialect contact", "Giannakis (2024a: 52-54) interprets the mixtures as a reflection of linguistic convergence in a Panhellenic sanctuary. The thesis proposes another explanation for most of them (ch. 7.5, §5)."],
]);
const ESTUDIOS = tr([
  ["1878-1883", "Carapanos y Pomtow", "Las primeras ediciones se centran en la lectura de los textos. Su variedad dialectal fue, desde el principio, una dificultad y un atractivo (Lhôte 2006: 2).", "ed"],
  ["1899", "Hoffmann", "El primer estudio de la lengua. Ordena las consultas por dialectos y atribuye al Epiro la mayoría de las dóricas de procedencia indeterminada, un supuesto que Lhôte (2006: 367-368) rechazó más tarde.", "dial"],
  ["1985", "Méndez Dosuna", "El noroccidental es una variedad dórica conservadora, en la que no puede aislarse un dialecto epirota. La lengua de las laminillas necesita, advierte, un estudio por sí misma.", "dial"],
  ["2006", "Lhôte", "El primer estudio de conjunto desde el de Hoffmann. El jónico-ático, el tesalio y el beocio se reconocen con facilidad, pero ningún rasgo opone el dórico de los epirotas al de las colonias corintias.", "dial"],
  ["2013", "I.Dodone DVC", "La edición de 4.216 textos transforma la investigación.", "ed"],
  ["2016-2024", "Méndez Dosuna", "Discute las lecturas más problemáticas, describe las consultas dóricas y las no dóricas y examina los criterios que permiten reconocer un texto dórico.", "dial"],
  ["2018-2025", "Filos", "Reúne los posibles rasgos epirotas, aunque no sean exclusivos, y estudia los étnicos y la koineización de los nombres.", "dial"],
  ["2019-2024", "Crespo y Giannakis", "Reúnen unas noventa consultas con mezcla de dialectos (2019), y Giannakis (2024a) interpreta el avance de la koiné como un proceso de convergencia.", "dial"],
  ["2021", "Johnston", "Revisa los alfabetos epicóricos del corpus y rechaza que Dodona tuviera uno propio, como había propuesto Lhôte.", "dial"],
  ["Esta tesis", "La primera clasificación dialectal completa", "Todas las inscripciones, con unos mismos criterios explícitos y un grado de certeza para cada adscripción.", "tesis"],
], [
  ["1878-1883", "Carapanos and Pomtow", "The first editions concentrate on reading the texts. Their dialectal variety was, from the start, both a difficulty and an attraction (Lhôte 2006: 2).", "ed"],
  ["1899", "Hoffmann", "The first study of the language. It arranges the inquiries by dialect and ascribes to Epirus most of the Doric ones of undetermined provenance, an assumption that Lhôte (2006: 367-368) later rejected.", "dial"],
  ["1985", "Méndez Dosuna", "Northwest Greek is a conservative Doric variety, within which no Epirote dialect can be isolated. The language of the lamellae, Méndez Dosuna warns, needs to be studied in its own right.", "dial"],
  ["2006", "Lhôte", "The first comprehensive study since Hoffmann's. Attic-Ionic, Thessalian and Boeotian are easy to recognize, but no feature sets the Doric of the Epirotes against that of the Corinthian colonies.", "dial"],
  ["2013", "I.Dodone DVC", "The edition of 4,216 texts transforms research.", "ed"],
  ["2016-2024", "Méndez Dosuna", "Discusses the most problematic readings, describes the Doric and the non-Doric inquiries and examines the criteria by which a Doric text can be recognized.", "dial"],
  ["2018-2025", "Filos", "Gathers the possible Epirote features, even if they are not exclusive, and studies the ethnics and the koineization of the names.", "dial"],
  ["2019-2024", "Crespo and Giannakis", "They gather some ninety inquiries with a mixture of dialects (2019), and Giannakis (2024a) interprets the advance of the Koine as a process of convergence.", "dial"],
  ["2021", "Johnston", "Reviews the epichoric alphabets of the corpus and rejects the idea, proposed by Lhôte, that Dodona had one of its own.", "dial"],
  ["This thesis", "The first complete dialectal classification", "All the inscriptions, with the same explicit criteria and a degree of certainty for each ascription.", "tesis"],
]);

// ── Cap. 6 ──
const TRES_PASOS = tr([
  ["Revisar las lecturas", "Sobre las ediciones, los facsímiles y, cuando ha sido posible, la propia laminilla. Una lectura nueva puede cambiar el dialecto de un texto."],
  ["Aplicar unos mismos criterios", "Una inscripción solo se atribuye a un dialecto con una prueba positiva. Si falta, se hace constar lo que el texto permite excluir."],
  ["Medir la certeza", "Cada adscripción es segura, dudosa o de solo nombre o alfabeto."],
], [
  ["Revise the readings", "On the editions, the facsimiles and, where possible, the lamella itself. A new reading may change the dialect of a text."],
  ["Apply the same criteria", "An inscription is ascribed to a dialect only on positive evidence. If there is none, what the text allows to be ruled out is recorded."],
  ["Measure the certainty", "Each ascription is secure, uncertain or based on a name or the alphabet only."],
]);
const TresPasos = () => (
  <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 12 }}>
    {TRES_PASOS.map(([t, d], i) => (
      <li key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start", background: fade(COLOR, 0.07), border: `1px solid ${fade(COLOR, 0.25)}`, borderRadius: 10, padding: "14px 16px" }}>
        <span aria-hidden="true" style={{ fontFamily: "var(--fh)", fontSize: 38, fontWeight: 700, color: COLOR, lineHeight: 0.95 }}>{i + 1}</span>
        <span><span style={{ ...TITULO, display: "block", marginBottom: 3 }}>{t}</span><span style={{ ...TEXTO, display: "block" }}>{d}</span></span>
      </li>
    ))}
  </ol>
);
// Caps. 6.3 y 6.4: qué se acepta como prueba.
const PRUEBAS = tr([
  ["Cuenta como prueba", "✓", C.green, [
    "Un rasgo visible en una palabra que puede identificarse.",
    "Una palabra incompleta, si las letras conservadas bastan para identificarla, como ἐσσεῖ[ en I.Dodone DVC 2484A (mediados del s. IV a.C.), del futuro dórico de εἰμί.",
    "El lugar de una palabra dentro de la fórmula. En I.Dodone DVC 3273A (mediados del s. III a.C.), -τῆ ante Δία Νᾶον solo puede ser el verbo de la pregunta.",
    "La combinación de varios rasgos, cuando solo deja abierto un dialecto."]],
  ["No cuenta", "×", C.terra, [
    "Lo que restituye el editor, por verosímil que sea, y las correcciones en las que la letra suplida es la que indica el dialecto.",
    "Las lecturas de difícil interpretación, cuyas palabras no forman una expresión coherente, como αὐλη{υ}τοῦ χορὸν en I.Dodone DVC 3325A (finales del s. V a.C.).",
    "Una forma que también podría ser jónico-ática, como αὐτᾶς en I.Dodone DVC 2995B (s. IV a.C.), quizá un acusativo plural.",
    "La apócope πέρ ante una laguna, que puede ser el comienzo de περί.",
    "El dialecto de otro texto de la misma laminilla, aunque sea de la misma mano."]],
], [
  ["Counts as evidence", "✓", C.green, [
    "A visible feature in a word that can be identified.",
    "An incomplete word, if the preserved letters are enough to identify it, like ἐσσεῖ[ in I.Dodone DVC 2484A (mid-4th c. BC), from the Doric future of εἰμί.",
    "The position of a word in the formula. In I.Dodone DVC 3273A (mid-3rd c. BC), -τῆ before Δία Νᾶον can only be the verb of asking.",
    "The combination of several features, when it leaves only one dialect open."]],
  ["Does not count", "×", C.terra, [
    "What the editor restores, however plausible, and the corrections in which the supplied letter is the one that indicates the dialect.",
    "Readings that are hard to interpret, whose words do not form a coherent expression, like αὐλη{υ}τοῦ χορὸν in I.Dodone DVC 3325A (late 5th c. BC).",
    "A form that could also be Attic-Ionic, like αὐτᾶς in I.Dodone DVC 2995B (4th c. BC), perhaps an accusative plural.",
    "The apocope πέρ before a gap, which may be the beginning of περί.",
    "The dialect of another text on the same lamella, even if it is by the same hand."]],
]);
const Pruebas = () => (
  <Rejilla min={320}>
    {PRUEBAS.map(([t, signo, col, xs]) => (
      <Card key={t} style={{ borderTop: `4px solid ${col}`, borderRadius: "0 0 10px 10px" }}>
        <div style={{ ...TITULO, fontSize: 16, color: col, marginBottom: 8 }}>{t}</div>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
          {xs.map((x) => (
            <li key={x} style={{ display: "flex", gap: 10 }}>
              <span aria-hidden="true" style={{ color: col, fontWeight: 700, fontSize: 16, lineHeight: 1.3 }}>{signo}</span><span style={TEXTO}>{renderDesc(x)}</span>
            </li>
          ))}
        </ul>
      </Card>
    ))}
  </Rejilla>
);
// Cap. 6.5: nombre, color, inscripciones, rasgos que justifican la adscripción y cautelas.
const n = (nombre) => nDialecto([nombre]);
const CRITERIOS = tr([
  ["Dórico general", "dorico", n("Dórico general"), ["ἐσσεῖται", "-μες", "-ντι", "ἕρπω", "πάομαι", "τοί", "-ει", "-κα", "ὀπτίλλος"], "Exige un rasgo que excluya los dialectos eólicos, porque la ᾱ, κα, αἰ o la apócope no distinguen el dórico del beocio o del tesalio. El artículo τοί y los adverbios en -ει, que el beocio también conoce, solo dan una adscripción segura si los apoya el contexto. El alfabeto corintio y el signo Ͱ para la aspiración, unidos a un rasgo no jónico-ático, también los excluyen."],
  ["Dórico noroccidental", "doricoNO", n("Dórico noroccidental"), ["εο > ου", "ἰς", "ἐν + acusativo", "στ por σθ", "dativo en -οι", "σαμῆον"], "La procedencia epirota no basta, porque no se conoce ningún rasgo exclusivo de los epirotas. Cinco consultas sin ninguno de estos rasgos se cuentan en el grupo por indicios menos precisos, y ninguna es segura. La onomástica no basta si el texto conserva otros rasgos, porque los nombres en Θευ- y Κλευ- no se limitan a los textos noroccidentales (Filos 2025: 266-270)."],
  ["Doris severior", "severior", n("Doris severior"), ["Η por ΕΙ", "Ω por ΟΥ"], "Se define por un único rasgo, la notación con Η y Ω de las vocales medias largas secundarias. Permite reconocer a un consultante foráneo, pero no precisar su procedencia."],
  ["Tesalio", "tesalio", n("Tesalio"), ["ΕΙ y ΟΥ por Η y Ω", "-νν-", "κε", "κίς", "infinitivo en -μεν", "τᾶμον"], "La combinación de κε y κίς apunta a la Pelasgiótide; la de κε y τίς, a la Tesaliótide, y κα o la negación μά, a la Histiótide. La apócope πέρ no basta por sí sola, porque se documenta también en délfico, en unas pocas consultas dóricas y, con la forma πάρ, en eleo."],
  ["Beocio", "beocio", n("Beocio"), ["αι > η", "ε > ι ante vocal", "δ(δ) por ζ"], "Ocho consultas tienen una doble adscripción, siete entre el tesalio y el beocio, casi todas por el verbo γίνυμαι, y una entre el tesalio y el jónico. Cada una se cuenta una sola vez."],
  ["Jónico-ático y koiné", "jonicoAtico", n("Jónico-ático-koiné"), ["η por ᾱ", "εἰ", "ἄν", "ἔσται", "-σι", "-ναι"], "Forman un solo grupo, porque en la mayoría de las consultas no pueden distinguirse. La adscripción es dudosa si el único rasgo es ἐπερωτᾶι, que también es tesalio, o εἰ desde el s. IV a.C. La koiné solo se reconoce por un rasgo propio o por una fecha desde finales de ese siglo."],
  ["Mezcla dialectal", "mezcla", n("Mezcla dialectal"), ["κα + εἰ", "τύχα + ἔσται"], "Rasgos visibles que no pueden convivir en un único dialecto, sin presuponer una explicación. Si las dos formas se leen bien, la mezcla es segura aunque una pertenezca a la fórmula, como [θεὸς τ]ύχα junto a εἰ en I.Dodone DVC 1737B (principios del s. IV a.C.). Es dudosa, en cambio, si la otra forma es también tesalia, como ἐρωτᾶι̣ en I.Dodone DVC 2423B (mediados del s. IV a.C.)."],
  ["Otros dialectos", "otros", n("Otros"), ["macedonio", "eleo", "aqueo", "rodio"], "Ninguna adscripción es segura, porque descansan en un rasgo que comparten otros dialectos, en un nombre o en el alfabeto. Se incluye, como dudosa, la única inscripción que no parece escrita en griego, I.Dodone DVC 27A (principios del s. V a.C.)."],
  ["No jónico-áticas", "noJonAt", n("No jónico-ático (sin precisar)"), ["ᾱ", "κα", "αἰ", "πέρ", "ϝ"], "Un grupo definido por un criterio negativo. Es verosímil que la mayoría procedan de consultantes dorios, pero sus rasgos son compatibles también con el beocio, con el tesalio o con cualquier dialecto distinto del jónico-ático."],
], [
  ["General Doric", "dorico", n("Dórico general"), ["ἐσσεῖται", "-μες", "-ντι", "ἕρπω", "πάομαι", "τοί", "-ει", "-κα", "ὀπτίλλος"], "It requires a feature that rules out the Aeolic dialects, because the ᾱ, κα, αἰ or apocope do not distinguish Doric from Boeotian or Thessalian. The article τοί and the adverbs in -ει, also found in Boeotian, give a secure attribution only when the context supports them. The Corinthian alphabet and the sign Ͱ for aspiration, together with a non-Attic-Ionic feature, also rule them out."],
  ["Northwest Doric", "doricoNO", n("Dórico noroccidental"), ["εο > ου", "ἰς", "ἐν + accusative", "στ for σθ", "dative in -οι", "σαμῆον"], "An Epirote origin is not enough, because no feature exclusive to the Epirotes is known. Five inquiries with none of these features are counted in the group on less precise evidence, and none is secure. Onomastics is not enough if the text preserves other features, because names in Θευ- and Κλευ- are not limited to Northwest Doric texts (Filos 2025: 266-270)."],
  ["Doris severior", "severior", n("Doris severior"), ["Η for ΕΙ", "Ω for ΟΥ"], "It is defined by a single feature, the notation of the secondary long mid vowels with Η and Ω. It makes it possible to recognize a foreign inquirer, but not to specify the provenance."],
  ["Thessalian", "tesalio", n("Tesalio"), ["ΕΙ and ΟΥ for Η and Ω", "-νν-", "κε", "κίς", "infinitive in -μεν", "τᾶμον"], "The combination of κε and κίς points to Pelasgiotis; that of κε and τίς, to Thessaliotis, and κα or the negative μά, to Histiaeotis. The apocope πέρ is not enough on its own, because it is also documented in Delphian, in a few Doric inquiries and, in the form πάρ, in Elean."],
  ["Boeotian", "beocio", n("Beocio"), ["αι > η", "ε > ι before a vowel", "δ(δ) for ζ"], "Eight inquiries have a double ascription, seven between Thessalian and Boeotian, almost all because of the verb γίνυμαι, and one between Thessalian and Ionic. Each is counted only once."],
  ["Attic-Ionic and the Koine", "jonicoAtico", n("Jónico-ático-koiné"), ["η for ᾱ", "εἰ", "ἄν", "ἔσται", "-σι", "-ναι"], "They form a single group, because in most inquiries they cannot be told apart. The ascription is uncertain if the only feature is ἐπερωτᾶι, which is also Thessalian, or εἰ from the 4th c. BC onwards. The Koine is recognized only by a feature of its own or by a date from the end of that century onwards."],
  ["Dialectal mixture", "mezcla", n("Mezcla dialectal"), ["κα + εἰ", "τύχα + ἔσται"], "Visible features that cannot coexist in a single dialect, without presupposing an explanation. If both forms are clearly read, the mixture is secure even if one of them belongs to the formula, like [θεὸς τ]ύχα alongside εἰ in I.Dodone DVC 1737B (early 4th c. BC). It is uncertain, however, if the other form is also Thessalian, like ἐρωτᾶι̣ in I.Dodone DVC 2423B (mid-4th c. BC)."],
  ["Other dialects", "otros", n("Otros"), ["Macedonian", "Elean", "Achaean", "Rhodian"], "No ascription is secure, because they rest on a feature shared by other dialects, on a name or on the alphabet. The only inscription that does not seem to be written in Greek, I.Dodone DVC 27A (early 5th c. BC), is included as uncertain."],
  ["Non-Attic-Ionic", "noJonAt", n("No jónico-ático (sin precisar)"), ["ᾱ", "κα", "αἰ", "πέρ", "ϝ"], "A group defined by a negative criterion. It is likely that most of them come from Dorian inquirers, but their features are also compatible with Boeotian, with Thessalian or with any dialect other than Attic-Ionic."],
]);
const Criterios = () => (
  <Rejilla min={320}>
    {CRITERIOS.map(([t, k, total, rasgos, d]) => (
      <Card key={t} accent={DIALECT_COLORS[k]} style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
          <span style={{ ...TITULO, fontSize: 16, color: DIALECT_INK[k] || DIALECT_COLORS[k] }}>{conCursivas(t)}</span>
          <span style={{ fontSize: 12.5, color: C.muted, whiteSpace: "nowrap" }}><b style={{ fontFamily: "var(--fh)", fontSize: 16, color: C.heading }}>{total}</b> {tr("inscripciones", "inscriptions")}</span>
        </div>
        <ul aria-label={tr("Rasgos", "Features")} style={{ listStyle: "none", margin: "9px 0 10px", padding: 0, display: "flex", flexWrap: "wrap", gap: 5 }}>
          {rasgos.map((r) => <li key={r} style={{ fontSize: 13.5, color: C.heading, background: fade(DIALECT_COLORS[k], 0.16), borderRadius: 5, padding: "2px 9px", lineHeight: 1.5 }}>{renderGreekText(r)}</li>)}
        </ul>
        <p style={TEXTO}>{renderDesc(d)}</p>
      </Card>
    ))}
  </Rejilla>
);
// Caps. 6.6 y 6.7.
const INDICIOS = tr([
  ["Un alfabeto muy característico", "Ningún otro reúne, como el aqueo, la iota de tres trazos, la san y la delta redondeada. Sin un rasgo visible en la lengua, solo el aqueo, el tesalio y el beocio han permitido una adscripción, en siete inscripciones, que se cuentan aparte."],
  ["Un alfabeto compartido", "El de la Élide no ha bastado en ningún caso, porque la mayoría de sus letras son comunes a otros alfabetos “rojos”."],
  ["Los nombres propios", "Un antropónimo puede heredarse sin hablar el dialecto, y un topónimo suele ser el destino de un viaje, no la patria. La consulta sobre un traslado a Corinto de I.Dodone DVC 3220A (mediados del s. III a.C.) está en dórico noroccidental."],
  ["La procedencia declarada", "Solo unos nueve particulares indican su étnico o su procedencia en todo el corpus, y ninguno es con seguridad un epirota del interior, un tesalio o un beocio, aunque los epirotas y los tesalios son los consultantes de origen identificable más numerosos (cf. Georgoulas 2023: 56). Para la gran mayoría de las consultas privadas, la procedencia ha de deducirse, por tanto, del texto, y en primer lugar de su dialecto."],
  ["El léxico", "Se sigue la tipología de García Ramón (2018: 58-60), que separa las palabras propias de un dialecto de las que comparten varios. El tesalio tiene un léxico característico, como λιμήν “mercado”, y del dórico hay pocos ejemplos seguros, como ὀπτίλλος."],
  ["La sintaxis", "Casi todas las consultas siguen unos mismos esquemas, y las diferencias se reducen, en lo esencial, a las partículas que introducen las preguntas (Nieto Izquierdo 2019) y a los modos que se construyen con κα."],
], [
  ["A very distinctive alphabet", "No other combines, as the Achaean does, three-stroke iota, san and rounded delta. Without a visible feature in the language, only the Achaean, the Thessalian and the Boeotian have allowed an ascription, in seven inscriptions, which are counted separately."],
  ["A shared alphabet", "That of Elis has not been enough in any case, because most of its letters are common to other “red” alphabets."],
  ["Proper names", "A personal name may be inherited without speaking the dialect, and a place name is usually the destination of a journey, not the homeland. The inquiry about a move to Corinth in I.Dodone DVC 3220A (mid-3rd c. BC) is in Northwest Doric."],
  ["Declared provenance", "Only some nine private individuals give their ethnic or provenance in the whole corpus, and none of them is with certainty an Epirote from the interior, a Thessalian or a Boeotian, although Epirotes and Thessalians are the most numerous inquirers of identifiable origin (cf. Georgoulas 2023: 56). For the great majority of the private inquiries, provenance must therefore be inferred from the text, and in the first place from its dialect."],
  ["The vocabulary", "The typology of García Ramón (2018: 58-60) is followed, which separates the words peculiar to one dialect from those shared by several. Thessalian has a characteristic vocabulary, such as λιμήν ‘market’, and there are few certain examples from Doric, such as ὀπτίλλος."],
  ["The syntax", "Almost all the inquiries follow the same schemes, and the differences come down, essentially, to the particles that introduce the questions (Nieto Izquierdo 2019) and to the moods used with κα."],
]);
const REVISION = tr([
  ["Varias revisiones del corpus", "El punto de partida fueron las atribuciones de los editores y de los estudios previos. Al aplicarles estos criterios, las inscripciones dóricas se redujeron de manera drástica y se formó el grupo de las no jónico-áticas. Después, el autor de la tesis examinó las que seguían sin clasificar y, una a una, las mezclas y las dudosas."],
  ["Una base de datos", "Procede del proyecto internacional <i>Dodona Online</i> y el autor de la tesis la ha completado con la ayuda de Stavroula Konstantopoulou y Elena Martín González. Las herramientas digitales registran, cuentan y representan, pero cada adscripción la ha decidido el autor con argumentos filológicos. Las listas completas de las inscripciones clasificadas se publican en Zenodo junto con el atlas."],
  ["Unas cifras abiertas", "Una nueva lectura, una autopsia o un argumento más sólido pueden cambiar la adscripción de cualquier inscripción. La incertidumbre no es un defecto del análisis, sino una propiedad del corpus que el análisis debe medir."],
], [
  ["Several revisions of the corpus", "The starting point was the ascriptions of the editors and of previous studies. When these criteria were applied to them, the Doric inscriptions were drastically reduced and the group of the non-Attic-Ionic inscriptions was formed. The author of the thesis then examined those still unclassified and, one by one, the mixtures and the uncertain ones."],
  ["A database", "It originates in the international project <i>Dodona Online</i> and the author of the thesis has completed it with the help of Stavroula Konstantopoulou and Elena Martín González. The digital tools record, count and represent, but the author has decided each ascription on philological grounds. The complete lists of the classified inscriptions are published on Zenodo together with the atlas."],
  ["Open figures", "A new reading, an autopsy or a stronger argument may change the ascription of any inscription. Uncertainty is not a flaw of the analysis, but a property of the corpus that the analysis must measure."],
]);
// Cap. 1.4, último párrafo.
const ARCO = tr("Las laminillas más antiguas son de mediados del s. VI a.C., y no se ha hallado ninguna que pueda fecharse con seguridad después del 167 a.C. Más de nueve de cada diez pertenecen a los ss. V y IV a.C. o a la transición entre ambos. Las fechas son las de las ediciones, que descansan sobre todo en la forma de las letras y han de manejarse con cautela.",
  "The earliest lamellae date from the mid-6th c. BC, and none has been found that can be securely dated after 167 BC. More than nine in ten belong to the 5th and 4th c. BC or to the transition between the two. The dates are those of the editions, which rest above all on letter forms and must be handled with caution.");

export default function Introduccion({ switcher }) {
  const [tab, setTab] = useState("introduccion");
  const [estudio, setEstudio] = useState("estado");
  const [sub, setSub] = useState("grupos");
  const nSiglo = (k) => CHRONO_INT.find((d) => d.siglo === k).n;
  const s4 = nSiglo("IV"), s5 = nSiglo("V");

  return (
    <ChapterLayout switcher={switcher} color={COLOR} accent={[C.terra, COLOR, C.gold, C.green]}
      title={tr(<>Las variedades dialectales de las <em style={{ fontWeight: 700, color: COLOR }}>laminillas oraculares</em> de Dodona</>,
        <>The dialectal varieties of the <em style={{ fontWeight: 700, color: COLOR }}>oracular lamellae</em> of Dodona</>)}
      subtitle={tr("Introducción, Parte I y caps. 5 y 6 · El santuario, el oráculo, las laminillas y sus ediciones, el estado de la cuestión, la metodología y el corpus en cifras",
        "Introduction, Part I and chs. 5 and 6 · The sanctuary, the oracle, the lamellae and their editions, the state of research, the method and the corpus in figures")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={miles(TOTAL_INSCRIPCIONES)} sub={tr("I.Dodone DVC e I.Dodone Lhôte", "I.Dodone DVC and I.Dodone Lhôte")} accent={COLOR} />
        <Stat label={tr("Con rasgos dialectales", "With dialectal features")} value={miles(CLAS)}
          sub={tr(`el ${pct(CLAS, TOTAL_INSCRIPCIONES)}% del corpus`, `${pct(CLAS, TOTAL_INSCRIPCIONES)}% of the corpus`)} accent={C.terra} />
        <Stat label={tr("Adscripción segura", "Secure ascription")} value={tr(`${pct(CERTEZA_INT.seguras, CLAS)}%`, `${pct(CERTEZA_INT.seguras, CLAS)}%`)}
          sub={tr(`${miles(CERTEZA_INT.seguras)} de ${miles(CLAS)}`, `${miles(CERTEZA_INT.seguras)} of ${miles(CLAS)}`)} accent={C.green} />
        <Stat label={tr("Cronología", "Chronology")} value={tr("ss. VI–II a.C.", "6th–2nd c. BC")}
          sub={tr(`el ${pct(s4, TOTAL_INSCRIPCIONES)}% del s. IV a.C.`, `${pct(s4, TOTAL_INSCRIPCIONES)}% from the 4th c. BC`)} accent={C.gold} />
      </>}
      tabs={TABS} tab={tab} onTab={setTab}>

      {tab === "introduccion" && <>
        <Sec title={tr("El corpus, inscripción a inscripción", "The corpus, inscription by inscription")}
          sub={tr(`Las ${miles(TOTAL_INSCRIPCIONES)} inscripciones publicadas, las de las dos ediciones de referencia y seis editadas aparte, y lo que este estudio permite decir de su dialecto`,
            `The ${miles(TOTAL_INSCRIPCIONES)} published inscriptions, those of the two reference editions and six edited separately, and what this study allows us to say about their dialect`)}>
          <CorpusEnPuntos />
        </Sec>
        <Sec title={tr("Qué estudia esta tesis", "What this thesis studies")} sub={tr("La Introducción, en cuatro ideas", "The Introduction, in four ideas")}>
          <Fichas items={PROPOSITO} min={320} />
        </Sec>
        <Sec title={tr("La estructura de la tesis", "The structure of the thesis")}
          sub={tr("Tres partes; las secciones de los grupos dialectales enlazan con su parte del atlas", "Three parts; the sections on the dialectal groups link to their part of the atlas")}
          note={tr("La numeración de los capítulos y apartados es provisional.", "The numbering of the chapters and sections is provisional.")}>
          <Estructura />
        </Sec>
      </>}

      {tab === "santuario" && <>
        <Sec title={tr("Once siglos de santuario, cuatro de laminillas", "Eleven centuries of sanctuary, four of lamellae")} sub={tr("caps. 1.3 y 1.4", "chs. 1.3 and 1.4")}>
          <Cronograma />
        </Sec>
        <Sec title={tr("El santuario de Dodona", "The sanctuary of Dodona")} sub={tr("caps. 1.1 y 1.2", "chs. 1.1 and 1.2")}>
          <Fichas items={SANTUARIO} min={320} />
        </Sec>
        <Sec title={tr("El oráculo de Dodona", "The oracle of Dodona")} sub={tr("cap. 2", "ch. 2")}>
          <Fichas items={ORACULO} min={320} />
        </Sec>
        <Sec title={tr("Νάϊος y Νάος en las consultas de Dodona", "Νάϊος and Νάος in the Dodona inquiries")}
          sub={tr("Figuras 4 y 5 de la tesis (cap. 2.2) · Formas del epíteto de Zeus legibles, según la datación de la edición",
            "Figures 4 and 5 of the thesis (ch. 2.2) · Legible forms of the epithet of Zeus, according to the dating of the edition")}
          note={tr("El epíteto se escribe con <i>iota</i> en 95 formas y sin ella en 76, desde el s. V a.C. y sin diferencias entre los grupos dialectales. La alternancia se explica por la pérdida de la <i>iota</i> de los diptongos ante vocal, común a muchos dialectos. Se cuentan las formas en que el epíteto se lee, aunque tengan restituida la desinencia. Cada barra suma el 100% de su periodo o de su casilla, y en la figura 4 la línea discontinua marca el 50%. Al pasar el cursor por una barra se ven sus cifras y porcentajes.",
            "The epithet is written with <i>iota</i> in 95 forms and without it in 76, from the 5th c. BC onwards and with no differences between the dialectal groups. The alternation is explained by the loss of the <i>iota</i> of diphthongs before a vowel, common to many dialects. The forms in which the epithet can be read are counted, even if the ending is restored. Each bar adds up to 100% of its period or cell, and in figure 4 the dashed line marks 50%. Hovering over a bar shows its figures and percentages.")}>
          <LeyendaNaios />
          <Card accent={COLOR}>
            <div style={{ ...TITULO, marginBottom: 12 }}>{tr("En total y por periodos (fig. 4)", "In total and by period (fig. 4)")}</div>
            <NaiosPeriodos />
          </Card>
          <div style={{ marginTop: 12 }}>
            <Card accent={COLOR}>
              <div style={{ ...TITULO, marginBottom: 12 }}>{tr("Por grupo dialectal y periodo (fig. 5)", "By dialectal group and period (fig. 5)")}</div>
              <NaiosCruce />
            </Card>
          </div>
        </Sec>
      </>}

      {tab === "laminillas" && <>
        <Sec title={tr("Las laminillas", "The lamellae")} sub={tr("Características, textos y contexto (caps. 3.1-3.4)", "Features, texts and context (chs. 3.1-3.4)")}>
          <Stats>
            <Stat label={tr("Laminillas halladas", "Lamellae found")} value={tr("Más de 2.500", "Over 2,500")}
              sub={tr("muchas, pequeños fragmentos, según los cálculos de Vokotopoulou (1987: 82-85)", "many of them small fragments, according to Vokotopoulou's estimates (1987: 82-85)")} accent={COLOR} />
            <Stat label={tr("Textos editados en 2013", "Texts edited in 2013")} value={miles(4216)}
              sub={tr("en unas 1.250 laminillas (Tselikas 2017: 35; 2018: 249-250)", "on some 1,250 lamellae (Tselikas 2017: 35; 2018: 249-250)")} accent={C.terra} />
            <Stat label={tr("Inscripciones por laminilla", "Inscriptions per lamella")} value={tr("3,3", "3.3")}
              sub={tr("de media; lo más frecuente son dos y una llega a trece (Bowden 2026: 63-64)", "on average; two is the most frequent number, and one has thirteen (Bowden 2026: 63-64)")} accent={C.gold} />
            <Stat label={tr("Laminillas completas", "Complete lamellae")} value={tr("10%", "10%")}
              sub={tr("en torno a esa proporción (Tselikas 2017: 36)", "roughly that proportion (Tselikas 2017: 36)")} accent={C.green} />
          </Stats>
          <Fichas items={LAMINILLA} />
        </Sec>
        <Sec title={tr("Las excavaciones", "The excavations")} sub={tr("cap. 3.1", "ch. 3.1")}>
          <EventTable rows={EXCAVACIONES} color={COLOR} />
        </Sec>
        <Sec title={tr("Dos preguntas sin respuesta segura", "Two questions without a certain answer")}
          sub={tr("Las fuentes literarias no mencionan las laminillas, y su uso solo puede deducirse de los textos y de los hallazgos (cap. 3.5)", "The literary sources do not mention the lamellae, and their use can only be inferred from the texts and the finds (ch. 3.5)")}
          note={tr("Mientras no se conozca mejor el contexto de los hallazgos, ninguna de estas propuestas puede darse por demostrada.", "Until the context of the finds is better known, none of these proposals can be regarded as proven.")}>
          <Debates />
        </Sec>
        <Sec title={tr("Ediciones y corpus", "Editions and corpora")} sub={tr("De los facsímiles de 1878 a la reedición en curso (cap. 4)", "From the facsimiles of 1878 to the re-edition in progress (ch. 4)")}
          note={tr("El corpus de este estudio suma a las dos ediciones de conjunto seis inscripciones publicadas aparte, que ninguna de las dos recoge (cap. 4.5). No se sabe cuántas laminillas quedan inéditas. Si la edición de 2013 recoge cerca de la mitad de las que calculaba Vokotopoulou, serían más de un millar, pero Bonnechere (2026: 124) habla de unas 4.000 y Frank (2026: 6 n. 11), de unas decenas.",
            "The corpus of this study adds to the two collective editions six inscriptions published separately, which neither of them includes (ch. 4.5). It is not known how many lamellae remain unpublished. If the 2013 edition contains nearly half of those estimated by Vokotopoulou, there would be more than a thousand, but Bonnechere (2026: 124) speaks of some 4,000 and Frank (2026: 6 n. 11) of a few dozen.")}>
          <EventTable rows={EDICIONES} color={COLOR} />
        </Sec>
        <Sec title={tr("Los estudios sobre el santuario y las laminillas", "Studies of the sanctuary and the lamellae")} sub={tr("cap. 4.6", "ch. 4.6")}>
          <Fichas items={INVESTIGACION} min={260} />
        </Sec>
      </>}

      {tab === "estudio" && <SubNav color={COLOR} value={estudio} onChange={setEstudio} items={tr([
        ["estado", "Estado de la cuestión", "cap. 5 · los dialectos griegos, el del Epiro y siglo y medio de estudios"],
        ["metodo", "Metodología", "cap. 6 · de la lectura del plomo a la adscripción dialectal"],
      ], [
        ["estado", "State of research", "ch. 5 · the Greek dialects, that of Epirus and a century and a half of research"],
        ["metodo", "Method", "ch. 6 · from reading the lead to the dialectal ascription"],
      ])} />}

      {tab === "estudio" && estudio === "estado" && <>
        <Sec title={tr("De unos doscientos textos al corpus completo", "From some two hundred texts to the complete corpus")}
          sub={tr("La superficie de cada cuadrado es proporcional al número de textos estudiados", "The area of each square is proportional to the number of texts studied")}>
          <SaltoDeEscala />
        </Sec>
        <Sec title={tr("Siglo y medio de estudios", "A century and a half of research")} sub={tr("Los trabajos que han marcado el estudio de la lengua de las laminillas (caps. 5.4-5.6)", "The works that have shaped the study of the language of the lamellae (chs. 5.4-5.6)")}>
          <LineaEstudios items={ESTUDIOS} />
        </Sec>
        <Sec title={tr("El problema de fondo", "The underlying problem")} sub={tr("caps. 5.1 y 5.2", "chs. 5.1 and 5.2")}>
          <Destacado>{PARADOJA}</Destacado>
          <div style={{ marginTop: 16 }}><Fichas items={MARCO} min={320} /></div>
        </Sec>
        <Sec title={tr("Lo que aportan las laminillas", "What the lamellae contribute")}
          sub={tr("Textos privados en prosa, más próximos a la lengua hablada que la epigrafía oficial, y casi todos de los ss. V y IV a.C. (cap. 5.3)", "Private prose texts, closer to the spoken language than official epigraphy, and almost all of the 5th and 4th c. BC (ch. 5.3)")}>
          <Fichas items={APORTAN} min={320} />
        </Sec>
      </>}

      {tab === "estudio" && estudio === "metodo" && <>
        <Sec title={tr("El dialecto no viene dado", "The dialect is not given in advance")}
          sub={tr("En la epigrafía de una ciudad suele conocerse de antemano; en Dodona hay que decidirlo inscripción por inscripción (cap. 6.1)", "In the epigraphy of a city it is usually known beforehand; at Dodona it has to be decided inscription by inscription (ch. 6.1)")}>
          <TresPasos />
        </Sec>
        <Sec title={tr("Del plomo al dialecto", "From lead to dialect")} sub={tr("Seis consultas, de la lectura a la adscripción (caps. 6.3-6.6)", "Six inquiries, from the reading to the ascription (chs. 6.3-6.6)")}>
          <PasoAPaso />
        </Sec>
        <Sec title={tr("Qué se acepta como prueba", "What is accepted as evidence")} sub={tr("caps. 6.3 y 6.4", "chs. 6.3 and 6.4")}>
          <Pruebas />
        </Sec>
        <Sec title={tr("Qué dialectos deja abiertos cada rasgo", "Which dialects each feature leaves open")}
          sub={tr("Casi todos los rasgos son comunes a varios dialectos, y solo su combinación reduce las posibilidades (cap. 6.4)", "Almost all the features are common to several dialects, and only their combination narrows the possibilities (ch. 6.4)")}
          note={tr("Es una simplificación con los rasgos más frecuentes (cap. 7.6, §3 y §4). La adscripción depende también de la lectura, del contexto y, en algunos casos, del alfabeto. La apócope πέρ se documenta, dentro del griego occidental, en Delfos.",
            "This is a simplification with the most frequent features (ch. 7.6, §3 and §4). The ascription also depends on the reading, on the context and, in some cases, on the alphabet. Within West Greek, the apocope πέρ is attested at Delphi.")}>
          <DialectosAbiertos />
        </Sec>
        <Sec title={tr("Los criterios de cada grupo", "The criteria for each group")} sub={tr("Los rasgos que justifican la adscripción y sus cautelas (cap. 6.5)", "The features that justify the ascription and their caveats (ch. 6.5)")}>
          <Criterios />
        </Sec>
        <Sec title={tr("Otros indicios", "Other clues")} sub={tr("El alfabeto, los nombres, la procedencia, el léxico y la sintaxis (caps. 6.6 y 6.7)", "The alphabet, names, provenance, vocabulary and syntax (chs. 6.6 and 6.7)")}>
          <Fichas items={INDICIOS} />
        </Sec>
        <Sec title={tr("Tres grados de certeza", "Three degrees of certainty")}
          sub={tr("En las no jónico-áticas, una adscripción segura significa que el jónico-ático queda excluido, no que se conozca el dialecto (caps. 6.4 y 6.5.6)", "In the non-Attic-Ionic inscriptions, a secure ascription means that Attic-Ionic is ruled out, not that the dialect is known (chs. 6.4 and 6.5.6)")}>
          <Certeza {...CERTEZA_INT} />
        </Sec>
        <Sec title={tr("Un trabajo abierto a la revisión", "A work open to revision")} sub={tr("caps. 6.1, 6.4 y 6.8", "chs. 6.1, 6.4 and 6.8")}>
          <Fichas items={REVISION} min={280} />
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
              {EN ? <p style={TEXTO}>
                The proportion is much higher among the inscriptions included only in <i>I.Dodone Lhôte</i> (
                {pct(CORPUS_INT[2].con, CORPUS_INT[2].con + CORPUS_INT[2].sin)}%) than among those of <i>I.Dodone DVC</i> (
                {pct(CORPUS_INT[1].con, CORPUS_INT[1].con + CORPUS_INT[1].sin)}%). Only about 10% of the lamellae of the 2013 edition are
                preserved complete (Tselikas 2017: 36; Giannakis 2024a: 37).
              </p> : <p style={TEXTO}>
                La proporción es mucho más alta entre las inscripciones que solo recoge <i>I.Dodone Lhôte</i> (el{" "}
                {pct(CORPUS_INT[2].con, CORPUS_INT[2].con + CORPUS_INT[2].sin)}%) que entre las de <i>I.Dodone DVC</i> (el{" "}
                {pct(CORPUS_INT[1].con, CORPUS_INT[1].con + CORPUS_INT[1].sin)}%). Solo alrededor del 10% de las laminillas de la edición de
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
                sub={tr(`el ${pct(DEMOSTRADO, CLAS)}%; probable, 355-521`, `${pct(DEMOSTRADO, CLAS)}%; probable, 355-521`)} accent={C.terra} />
            </Stats>
            <Card>
              {EN ? <p style={TEXTO}>
                The non-Attic-Ionic inscriptions account for almost six in ten of the classified inscriptions: they are not a dialect, but a
                reflection of the conditions of the corpus. Proven Doric, with features that rule out the Aeolic dialects or with a
                non-Attic-Ionic feature supported by the alphabet, amounts to {DEMOSTRADO} inscriptions, and probable Doric, which adds part of
                the non-Attic-Ionic inscriptions, lies between 355 and 521. Thessalian, with {nDialecto(["Tesalio"])}, is the third best
                represented dialect, far above Boeotian ({nDialecto(["Beocio"])}), even though the literary tradition links Boeotia with the
                sanctuary more strongly. The most precise ascriptions are also those that most often remain uncertain, because they require
                more specific evidence.
              </p> : <p style={TEXTO}>
                Las no jónico-áticas reúnen casi seis de cada diez inscripciones clasificadas: no son un dialecto, sino el reflejo de las
                condiciones del corpus. El dórico demostrado, con rasgos que excluyen los dialectos eólicos o con un rasgo no jónico-ático apoyado
                por el alfabeto, suma {DEMOSTRADO} inscripciones, y el probable, que añade una parte de las no jónico-áticas, se sitúa entre 355 y
                521. El tesalio, con {nDialecto(["Tesalio"])}, es el tercer dialecto mejor representado, muy por encima del beocio
                ({nDialecto(["Beocio"])}), pese a que la tradición literaria vincula a Beocia con el santuario con más fuerza. Las
                adscripciones más precisas son también las que con más frecuencia quedan en duda, porque exigen una prueba más específica.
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
          <Sec title={tr("El arco del corpus", "The time span of the corpus")} sub={tr("cap. 1.4; la fiabilidad de las fechas se discute en el cap. 9.2", "ch. 1.4; the reliability of the dates is discussed in ch. 9.2")}>
            <Card><p style={TEXTO}>{ARCO}</p></Card>
          </Sec>
        </>}
        {sub === "alfabetos" && (
          <Sec title={tr("Alfabetos epicóricos identificados en el corpus", "Epichoric alphabets identified in the corpus")}
            note={tr("El alfabeto apoya, ante todo, un rasgo visible. Por sí solos, únicamente el aqueo, el tesalio y el beocio han permitido una adscripción, en siete inscripciones. El resto del corpus emplea el alfabeto jónico reformado o uno que no se ha identificado.",
              "The alphabet supports, above all, a visible feature. On their own, only the Achaean, the Thessalian and the Boeotian have allowed an ascription, in seven inscriptions. The rest of the corpus uses the reformed Ionic alphabet or one that has not been identified.")}>
            <Bars horizontal data={ALFABETOS_INT.map((a) => ({ ...a, color: ALFABETO_COLORS[a.clave] }))} height={380} left={200} />
          </Sec>
        )}
      </>}
    </ChapterLayout>
  );
}
