// Gráficos e infografías de la Introducción, la Parte I y los caps. 5 y 6. Las cifras proceden de src/data/introduccion.js
// (scripts/datos_introduccion.py); los textos resumen los capítulos vigentes (INTRODUCCIÓN Y PARTE I_v51 y CAPS. 5 Y 6_v4).
import { useState } from "react";
import { C, DIALECT_COLORS, DIALECT_INK, ORO, PROSE, fade } from "../theme.js";
import { miles, pct } from "../data/corpus.js";
import { tr } from "../i18n/index.js";
import { COMPAT_INT, CORPUS_INT, GRUPOS_INT, TOTAL_INSCRIPCIONES } from "../data/introduccion.js";
import { conCursivas, renderDesc, renderGreekText } from "../lib/text.jsx";
import { Ref } from "../components/Inscriptions.jsx";
import { Card } from "../components/ui.jsx";

const AZUL = C.blue;
const TEXTO = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.65, textAlign: "left" };
const ROTULO = { fontSize: 10.5, letterSpacing: 1.6, textTransform: "uppercase", fontWeight: 700 };
const porc = (n, total) => tr(`${pct(n, total)}%`, `${pct(n, total)}%`);
const tinta = (k) => DIALECT_INK[k] || DIALECT_COLORS[k] || C.muted;
const rejilla = (min, gap = 10) => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(${typeof min === "number" ? `${min}px` : min}, 100%), 1fr))`, gap });

const Pildora = ({ activa, color = AZUL, onClick, children, style = {} }) => (
  <button onClick={onClick} aria-pressed={activa} style={{ background: activa ? color : "rgba(255,252,245,0.85)", color: activa ? "#fff" : C.text,
    border: `1.5px solid ${activa ? color : fade(color, 0.4)}`, borderRadius: 20, padding: "7px 15px", fontFamily: "var(--fh)", fontSize: 13.5,
    lineHeight: 1.3, cursor: "pointer", ...style }}>{children}</button>
);

// ── El corpus, inscripción a inscripción ──
// Columnas de 47 (la última, incompleta): cada cuadrado es una inscripción. Se llena por columnas, primero los grupos dialectales y al final las que
// no conservan ningún rasgo; dentro de cada grupo, las seguras a todo color y las demás más claras.
const FILAS = 47, COLS = Math.ceil(TOTAL_INSCRIPCIONES / FILAS);
const cuadros = (desde, n) => {
  let d = "";
  for (let i = desde; i < desde + n; i++) d += `M${Math.floor(i / FILAS) * 10} ${(i % FILAS) * 10}h8v8h-8z`;
  return d;
};
const grupo = (inicio) => GRUPOS_INT.find((g) => g.name.startsWith(inicio));
const GRUPOS = [
  ["Dórico general", "dorico", tr("Dórico general", "General Doric"), "dorico"],
  ["Dórico noroccidental", "doricoNO", tr("Dórico noroccidental", "Northwest Doric"), "dorico"],
  ["Doris severior", "severior", "Doris severior", "dorico"],
  ["Tesalio", "tesalio", tr("Tesalio", "Thessalian"), "eolicos"],
  ["Beocio", "beocio", tr("Beocio", "Boeotian"), "eolicos"],
  ["Jónico-ático", "jonicoAtico", tr("Jónico-ático y koiné", "Attic-Ionic and Koine"), "jonico-atico"],
  ["Mezcla", "mezcla", tr("Mezcla dialectal", "Dialectal mixture"), "mezcla"],
  ["Otros", "otros", tr("Otros dialectos", "Other dialects"), "minoritarios"],
  ["No jónico", "noJonAt", tr("No jónico-áticas", "Non-Attic-Ionic"), "minoritarios"],
].reduce((xs, [inicio, clave, nombre, hash]) => {
  const g = grupo(inicio), desde = xs.length ? xs[xs.length - 1].desde + xs[xs.length - 1].n : 0;
  const n = g.segura + g.dudosa + g.nombre;
  return [...xs, { clave, nombre, hash, n, segura: g.segura, desde, color: DIALECT_COLORS[clave],
    llenos: cuadros(desde, g.segura), claros: cuadros(desde + g.segura, n - g.segura) }];
}, []);
const { con: CON, sin: SIN } = CORPUS_INT[0];
const VACIOS = cuadros(CON, SIN);

export function CorpusEnPuntos() {
  const [sel, setSel] = useState(null);
  const [cerca, setCerca] = useState(null);
  const activo = cerca ?? sel;
  const g = GRUPOS.find((x) => x.clave === activo);
  const opacidad = (k) => (!activo || activo === k ? 1 : 0.16);
  return (
    <Card style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", fontSize: 12.5, color: C.text, marginBottom: 6, lineHeight: 1.35 }}>
        <div style={{ width: `${(100 * CON) / TOTAL_INSCRIPCIONES}%`, borderBottom: `2px solid ${AZUL}`, paddingBottom: 4 }}>
          <b style={{ color: AZUL, fontSize: 15 }}>{miles(CON)}</b> {tr("con algún rasgo dialectal", "with some dialectal feature")}
        </div>
        <div style={{ flex: 1, borderBottom: `2px solid ${C.milesio}`, paddingBottom: 4, paddingLeft: 10 }}>
          <b style={{ fontSize: 15 }}>{miles(SIN)}</b> {tr("sin ningún rasgo visible", "with no visible feature")}
        </div>
      </div>
      <svg viewBox={`0 0 ${COLS * 10 - 2} ${FILAS * 10 - 2}`} style={{ width: "100%", height: "auto", display: "block" }} role="img"
        aria-label={tr(`Las ${miles(TOTAL_INSCRIPCIONES)} inscripciones del corpus, un cuadrado por inscripción: ${GRUPOS.map((x) => `${x.nombre}, ${x.n}`).join("; ")}; sin rasgo visible, ${miles(SIN)}.`,
          `The ${miles(TOTAL_INSCRIPCIONES)} inscriptions of the corpus, one square per inscription: ${GRUPOS.map((x) => `${x.nombre}, ${x.n}`).join("; ")}; with no visible feature, ${miles(SIN)}.`)}>
        {GRUPOS.map((x) => (
          <g key={x.clave} style={{ opacity: opacidad(x.clave), transition: "opacity 0.2s" }}>
            <path d={x.llenos} fill={x.color} />
            <path d={x.claros} fill={x.color} opacity={0.5} />
          </g>
        ))}
        <path d={VACIOS} fill={C.milesio} opacity={activo ? 0.25 : 0.6} style={{ transition: "opacity 0.2s" }} />
      </svg>
      <div role="group" aria-label={tr("Resaltar un grupo dialectal", "Highlight a dialectal group")} style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
        {GRUPOS.map((x) => (
          <button key={x.clave} aria-pressed={sel === x.clave} onClick={() => setSel(sel === x.clave ? null : x.clave)}
            onMouseEnter={() => setCerca(x.clave)} onMouseLeave={() => setCerca(null)} onFocus={() => setCerca(x.clave)} onBlur={() => setCerca(null)}
            style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "5px 11px", borderRadius: 16, fontSize: 12.5, color: C.text, cursor: "pointer",
              background: sel === x.clave ? fade(x.color, 0.18) : "rgba(255,252,245,0.85)", border: `1px solid ${sel === x.clave ? x.color : C.border}` }}>
            <span aria-hidden="true" style={{ width: 11, height: 11, borderRadius: 2, background: x.color }} />
            {conCursivas(x.nombre)} <b>{x.n}</b>
          </button>
        ))}
      </div>
      <p aria-live="polite" style={{ ...TEXTO, marginTop: 12, minHeight: 44 }}>
        {g ? <>
          <b style={{ color: tinta(g.clave) }}>{conCursivas(g.nombre)}</b>: {tr(
            `${g.n} inscripciones, ${porc(g.n, CON)} de las clasificadas; ${g.segura ? `${g.segura} con una adscripción segura` : "ninguna con una adscripción segura"}.`,
            `${g.n} inscriptions, ${porc(g.n, CON)} of those classified; ${g.segura ? `${g.segura} with a secure ascription` : "none with a secure ascription"}.`)}{" "}
          <a href={`#${g.hash}`} style={{ color: AZUL }}>{tr("Ver su parte del atlas", "Go to its part of the atlas")}</a>
        </> : tr("Cada cuadrado es una inscripción. A todo color, las adscripciones seguras; más claras, las dudosas y las que solo se apoyan en un nombre o en el alfabeto. Cada grupo puede resaltarse por separado.",
          "Each square is one inscription. Secure ascriptions are in full colour; uncertain ones and those that rest only on a name or on the alphabet are lighter. Each group can be highlighted separately.")}
      </p>
    </Card>
  );
}

// ── Once siglos de santuario, cuatro de laminillas (caps. 1.3 y 1.4) ──
const DESDE = -800, HASTA = 450;
const x = (a) => (100 * (a - DESDE)) / (HASTA - DESDE);
const SIGLOS = tr(
  [[-750, "s. VIII a.C."], [-550, "s. VI"], [-350, "s. IV"], [-150, "s. II a.C."], [50, "s. I d.C."], [250, "s. III d.C."]],
  [[-750, "8th c. BC"], [-550, "6th c."], [-350, "4th c."], [-150, "2nd c. BC"], [50, "1st c. AD"], [250, "3rd c. AD"]]);
const HITOS = tr([
  [-750, "s. VIII a.C.", "Primeras ofrendas seguras, con calderos y trípodes de bronce. Dodona es un santuario al aire libre, en torno al roble."],
  [-550, "mediados del s. VI a.C.", "Las laminillas oraculares más antiguas."],
  [-400, "hacia el 400 a.C.", "El santuario pasa de los tesprotos a los molosos y empieza su monumentalización."],
  [-285, "297-272 a.C.", "Reinado de Pirro y apogeo del santuario. Entonces y en los decenios siguientes se construyen el <i>bouleuterion</i> y el gran teatro, que acoge las Naia."],
  [-219, "219 a.C.", "Los etolios lo saquean (Plb. 4.67.3), pero se reconstruye con rapidez y las consultas en plomo continúan."],
  [-167, "167 a.C.", "Tras la conquista romana y la destrucción del Epiro, desaparecen las consultas en plomo."],
  [-20, "finales del s. I a.C.", "Para Estrabón (7.7.10), el oráculo se había extinguido en cierto modo."],
  [391, "391 d.C.", "La prohibición de Teodosio pone fin al culto."],
], [
  [-750, "8th c. BC", "First certain offerings, with bronze cauldrons and tripods. Dodona is an open-air sanctuary around the oak."],
  [-550, "mid-6th c. BC", "The earliest oracular lamellae."],
  [-400, "around 400 BC", "The sanctuary passes from the Thesprotians to the Molossians and its monumentalization begins."],
  [-285, "297-272 BC", "Reign of Pyrrhus and heyday of the sanctuary. Then and in the following decades the <i>bouleuterion</i> and the great theatre, which hosts the Naia, are built."],
  [-219, "219 BC", "The Aetolians sack it (Plb. 4.67.3), but it is quickly rebuilt and the inquiries on lead continue."],
  [-167, "167 BC", "After the Roman conquest and the destruction of Epirus, the inquiries on lead disappear."],
  [-20, "late 1st c. BC", "For Strabo (7.7.10), the oracle had in a way become extinct."],
  [391, "AD 391", "The ban of Theodosius puts an end to the cult."],
]);
const Numero = ({ n, dentro }) => (
  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 21, height: 21, borderRadius: "50%", flexShrink: 0,
    background: dentro ? AZUL : C.gold, color: "#fff", fontSize: 12, fontWeight: 700, fontFamily: "var(--fh)", lineHeight: 1 }}>{n}</span>
);
const deLaminillas = (a) => a >= -550 && a <= -167;

export const Cronograma = () => (
  <Card style={{ padding: "18px 20px" }}>
    <div aria-hidden="true" style={{ position: "relative", height: 128, margin: "0 6px 8px" }}>
      <div style={{ position: "absolute", left: `${x(-750)}%`, width: `${x(391) - x(-750)}%`, top: 48, height: 26, borderRadius: 4, background: fade(C.gold, 0.2) }} />
      <div style={{ position: "absolute", left: `${x(-550)}%`, width: `${x(-167) - x(-550)}%`, top: 48, height: 26, borderRadius: 4, background: fade(AZUL, 0.5) }} />
      <div style={{ position: "absolute", left: `${x(-500)}%`, width: `${x(-300) - x(-500)}%`, top: 48, height: 26, background: AZUL, color: "#fff",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden" }}>
        {tr("> 90%", "> 90%")}
      </div>
      {HITOS.map(([a], i) => (
        <div key={a} style={{ position: "absolute", left: `${x(a)}%`, top: i % 2 ? 74 : 12, transform: "translateX(-50%)", display: "flex", flexDirection: i % 2 ? "column-reverse" : "column", alignItems: "center" }}>
          <Numero n={i + 1} dentro={deLaminillas(a)} />
          <span style={{ width: 1, height: 15, background: C.muted }} />
        </div>
      ))}
      {SIGLOS.map(([a, t]) => (
        <div key={a} style={{ position: "absolute", left: `${x(a)}%`, top: 112, transform: "translateX(-50%)", fontSize: 10.5, color: C.muted, whiteSpace: "nowrap" }}>{t}</div>
      ))}
    </div>
    <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: 12.5, color: C.text, margin: "4px 0 14px" }}>
      {[[fade(C.gold, 0.2), tr("El santuario", "The sanctuary")], [fade(AZUL, 0.5), tr("Las laminillas", "The lamellae")],
        [AZUL, tr("Los ss. V y IV a.C., con más de nueve de cada diez inscripciones", "The 5th and 4th c. BC, with more than nine in ten inscriptions")]].map(([col, t]) => (
        <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span style={{ width: 18, height: 11, borderRadius: 2, background: col, flexShrink: 0 }} />{t}</span>
      ))}
    </div>
    <ol style={{ listStyle: "none", margin: 0, padding: 0, ...rejilla(230, 12) }}>
      {HITOS.map(([a, fecha, d], i) => (
        <li key={a} style={{ display: "flex", gap: 9 }}>
          <Numero n={i + 1} dentro={deLaminillas(a)} />
          <span style={TEXTO}><b style={{ color: deLaminillas(a) ? AZUL : C.gold }}>{fecha}</b><br />{renderDesc(d)}</span>
        </li>
      ))}
    </ol>
  </Card>
);

// ── De unos doscientos textos a 4.419 (caps. 4.3 y 5.6): superficies proporcionales ──
export const SaltoDeEscala = () => {
  const lado = 230, menor = lado * Math.sqrt(200 / TOTAL_INSCRIPCIONES);
  return (
    <Card style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
        <svg viewBox={`0 0 ${lado} ${lado}`} role="img" style={{ width: "min(230px, 100%)", height: "auto", flexShrink: 0 }}
          aria-label={tr(`Dos cuadrados de superficie proporcional: unos 200 textos en el estudio de Lhôte y ${miles(TOTAL_INSCRIPCIONES)} inscripciones en esta tesis.`,
            `Two squares of proportional area: some 200 texts in Lhôte's study and ${miles(TOTAL_INSCRIPCIONES)} inscriptions in this thesis.`)}>
          <rect width={lado} height={lado} rx={4} fill={fade(AZUL, 0.22)} />
          <rect width={lado} height={lado * (CON / TOTAL_INSCRIPCIONES)} y={lado * (1 - CON / TOTAL_INSCRIPCIONES)} rx={4} fill={fade(AZUL, 0.55)} />
          <rect width={menor} height={menor} rx={2} fill={C.terra} />
          <text x={menor + 8} y={20} fontSize={14} fontFamily="var(--fh)" fontWeight={700} fill={C.terra}>2006</text>
          <text x={menor + 8} y={37} fontSize={12.5} fontFamily="var(--fb)" fill={C.text}>{tr("unos 200 textos", "some 200 texts")}</text>
          <text x={14} y={lado * 0.5 + 14} fontSize={24} fontFamily="var(--fh)" fontWeight={700} fill={AZUL}>{miles(TOTAL_INSCRIPCIONES)}</text>
          <text x={14} y={lado - 34} fontSize={20} fontFamily="var(--fh)" fontWeight={700} fill="#fff">{miles(CON)}</text>
          <text x={14} y={lado - 16} fontSize={12.5} fontFamily="var(--fb)" fill="#fff">{tr("con adscripción dialectal", "with a dialectal ascription")}</text>
        </svg>
        <div style={{ flex: "1 1 280px", display: "grid", gap: 12 }}>
          {tr([
            [C.terra, "El estudio de Lhôte (2006)", "Hasta ahora, el análisis dialectal más amplio de las laminillas era el que Lhôte hizo de las 167 de su corpus, y a él remiten todavía las monografías más recientes (Chapinal-Heras 2021: 183-184; Frank 2026: 9 n. 21)."],
            [AZUL, "Esta tesis", `Examina con unos mismos criterios las ${miles(TOTAL_INSCRIPCIONES)} inscripciones publicadas, adscribe las ${miles(CON)} que conservan algún rasgo dialectal visible y mide la certeza de cada adscripción.`],
          ], [
            [C.terra, "Lhôte's study (2006)", "Until now, the broadest dialectal analysis of the lamellae was the one Lhôte made of the 167 in that corpus, and the most recent monographs still refer to it (Chapinal-Heras 2021: 183-184; Frank 2026: 9 n. 21)."],
            [AZUL, "This thesis", `It examines the ${miles(TOTAL_INSCRIPCIONES)} published inscriptions with the same criteria, ascribes the ${miles(CON)} that preserve some visible dialectal feature and measures the certainty of each ascription.`],
          ]).map(([col, t, txt]) => (
            <div key={t} style={{ borderLeft: `3px solid ${col}`, paddingLeft: 12 }}>
              <div style={{ fontFamily: "var(--fh)", fontSize: 15, fontWeight: 700, color: col }}>{t}</div>
              <p style={TEXTO}>{renderDesc(txt)}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// ── Línea del tiempo de los estudios (caps. 5.4-5.6): items = [[fecha, quién, texto, "ed" | "dial" | "tesis"]] ──
export const LineaEstudios = ({ items }) => {
  const col = { ed: C.gold, dial: AZUL, tesis: C.terra };
  return (
    <div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: 12.5, color: C.text, margin: "0 0 14px 4px" }}>
        {[["ed", tr("Edición", "Edition")], ["dial", tr("Estudio de la lengua o de la escritura", "Study of the language or the script")]].map(([k, t]) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span style={{ width: 12, height: 12, borderRadius: "50%", background: col[k] }} />{t}</span>
        ))}
      </div>
      <ol style={{ listStyle: "none", margin: 0, padding: "0 0 0 8px" }}>
        {items.map(([fecha, quien, txt, k], i) => (
          <li key={fecha + quien} style={{ position: "relative", padding: `0 0 ${i === items.length - 1 ? 0 : 18}px 26px`,
            borderLeft: `2px solid ${i === items.length - 1 ? "transparent" : fade(C.gold, 0.3)}` }}>
            <span aria-hidden="true" style={{ position: "absolute", left: k === "tesis" ? -10 : -8, top: 4, width: k === "tesis" ? 18 : 14, height: k === "tesis" ? 18 : 14,
              borderRadius: "50%", background: col[k], border: "2px solid #fbf8f1" }} />
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "baseline" }}>
              <span style={{ fontFamily: "var(--fh)", fontSize: 18, fontWeight: 700, color: col[k] }}>{fecha}</span>
              <span style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: C.heading }}>{renderDesc(quien)}</span>
            </div>
            <p style={{ ...TEXTO, maxWidth: 860 }}>{renderDesc(txt)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
};

// ── Del plomo al dialecto: seis consultas, paso a paso (caps. 6.3-6.8) ──
const PASOS = tr(["Qué se lee", "Qué rasgo es visible", "Qué dialectos deja abiertos", "Qué adscripción recibe"],
  ["What can be read", "Which feature is visible", "Which dialects it leaves open", "Which ascription it receives"]);
const SEGURA = tr("segura", "secure");
const CASOS = [
  { id: "1153A", k: "dorico", texto: "ἦ καὶ ζαμία τις ἐσσεῖται τουθήνεκα;", glosa: tr("¿Habrá también algún castigo por esto?", "Will there also be some punishment for this?"),
    fecha: tr("finales del s. V a.C.", "late 5th c. BC"), t: tr("Un rasgo exclusivo", "An exclusive feature"), res: tr("Dórico general", "General Doric"), cert: SEGURA,
    p: tr(["Las dos líneas de la consulta, completas.", "El futuro dórico ἐσσεῖται, además de la ᾱ de ζαμία.",
      "Solo el griego occidental. El futuro dórico es el único rasgo de estas consultas que no aparece en otros dialectos (Méndez Dosuna 2018b: 37).", "El texto demuestra que es dórico."],
    ["Both lines of the inquiry, complete.", "The Doric future ἐσσεῖται, as well as the ᾱ of ζαμία.",
      "Only West Greek. The Doric future is the only feature of these inquiries that does not appear in other dialects (Méndez Dosuna 2018b: 37).", "The text proves that it is Doric."]) },
  { id: "1", k: "noJonAt", texto: "Ἦ ἄλλαν μαστεύων;", glosa: tr("¿Buscando a otra?", "By seeking another woman?"),
    fecha: tr("primera mitad del s. IV a.C.", "first half of the 4th c. BC"), t: tr("Un rasgo compartido", "A shared feature"), res: tr("No jónico-ática", "Non-Attic-Ionic"), cert: SEGURA,
    p: tr(["Tres palabras completas.", "La ᾱ de ἄλλαν, donde el jónico-ático escribe ἄλλην.",
      "Todos menos el jónico-ático, porque los demás conservaron esa vocal.", "Se sabe lo que no es, pero no a qué dialecto pertenece. Así queda más de la mitad de las inscripciones clasificadas."],
    ["Three complete words.", "The ᾱ of ἄλλαν, where Attic-Ionic writes ἄλλην.",
      "All but Attic-Ionic, because the others kept that vowel.", "We know what it is not, but not which dialect it belongs to. More than half of the classified inscriptions are in this position."]) },
  { id: "4157A", k: "beocio", texto: "περὶ γενιᾶς : ὂ̅ς κα ἀ[ρ]κε͂τη : ὀ̅ς εἴει", glosa: tr("Sobre la descendencia…", "On offspring…"),
    fecha: tr("finales del s. V a.C.", "late 5th c. BC"), t: tr("Una nueva lectura", "A new reading"), res: tr("Beocio", "Boeotian"), cert: SEGURA,
    p: tr(["La lectura de Méndez Dosuna (2016: 137) elimina la forma ática que los editores leían en el texto.", "La ι de γενιᾶς, por γενεᾶς, y la η final de ἀ[ρ]κε͂τη, por αι.",
      "Solo el beocio reúne los dos cambios.", "Deja de ser una mezcla de dórico y ático y se convierte en una de las consultas beocias más claras."],
    ["The reading of Méndez Dosuna (2016: 137) removes the Attic form that the editors read in the text.", "The ι of γενιᾶς, for γενεᾶς, and the final η of ἀ[ρ]κε͂τη, for αι.",
      "Only Boeotian combines the two changes.", "It is no longer a mixture of Doric and Attic, but one of the clearest Boeotian inquiries."]) },
  { id: "2473", k: "mezcla", texto: "[Πε]ρ[ὶ] τῆς κόρ[ης] … πῶς κα ταῦτα λώιον καὶ ἄμεινον πράσοι", glosa: tr("Sobre la muchacha…, cómo le iría mejor en esto", "On the girl…, how to fare better in this"),
    fecha: tr("finales del s. IV a.C.", "late 4th c. BC"), t: tr("Dos rasgos incompatibles", "Two incompatible features"), res: tr("Mezcla dialectal", "Dialectal mixture"), cert: SEGURA,
    p: tr(["La mayor parte de las dos líneas.", "El artículo τῆς, con la η del jónico-ático, y la partícula κα, ajena a él.",
      "Ninguno. No hay un dialecto en el que convivan los dos rasgos.", "Se describe como mezcla, sin dar por supuesta su explicación."],
    ["Most of the two lines.", "The article τῆς, with the η of Attic-Ionic, and the particle κα, alien to it.",
      "None. There is no dialect in which the two features coexist.", "It is described as a mixture, without presupposing an explanation."]) },
  { id: "2823B", k: "otros", texto: "καὶ πότε[ρα - - -] | ἔστι καιρ̣[ὸς - - -]", glosa: tr("y si… es el momento…", "and whether… is the moment…"),
    fecha: tr("mediados del s. V a.C.", "mid-5th c. BC"), t: tr("Solo el alfabeto", "The alphabet only"), res: tr("Aqueo", "Achaean"), cert: tr("solo por el alfabeto", "by the alphabet only"),
    p: tr(["El comienzo de tres líneas.", "Ninguno en la lengua. La escritura, en cambio, reúne la san, la iota de tres trazos y la delta redondeada.",
      "La lengua no excluye ninguno, pero ese alfabeto es propio de Acaya y de sus colonias.", "Se cuenta aparte, en la categoría de las que solo se apoyan en un nombre o en el alfabeto."],
    ["The beginning of three lines.", "None in the language. The script, however, combines san, three-stroke iota and rounded delta.",
      "The language rules out none, but that alphabet is peculiar to Achaea and its colonies.", "It is counted separately, in the category of those that rest only on a name or on the alphabet."]) },
  { id: "1047A", k: null, texto: "πὲρ [- - -]", glosa: tr("Sobre…", "On…"),
    fecha: tr("primera mitad del s. V a.C.", "first half of the 5th c. BC"), t: tr("Una laguna decisiva", "A decisive gap"), res: tr("Sin clasificar", "Unclassified"), cert: "",
    p: tr(["Tres letras y una laguna.", "Ninguno seguro. Puede ser la apócope πέρ o el comienzo de περί, porque falta la letra siguiente.",
      "Cualquiera, porque περί es común a todos.", "Lo que restituye el editor no cuenta, y la inscripción queda fuera del recuento."],
    ["Three letters and a gap.", "None for certain. It may be the apocope πέρ or the beginning of περί, because the next letter is missing.",
      "Any, because περί is common to all.", "What the editor restores does not count, and the inscription is left out of the count."]) },
];

export function PasoAPaso() {
  const [i, setI] = useState(0);
  const c = CASOS[i], color = c.k ? DIALECT_COLORS[c.k] : C.dim, ink = c.k ? tinta(c.k) : C.muted;
  return (
    <Card style={{ padding: "18px 20px" }}>
      <div role="group" aria-label={tr("Consultas", "Inquiries")} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {CASOS.map((y, j) => <Pildora key={y.id} activa={i === j} color={y.k ? tinta(y.k) : C.muted} onClick={() => setI(j)}>{y.t}</Pildora>)}
      </div>
      <div aria-live="polite">
        <div style={{ background: "rgba(60,50,30,0.05)", border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 18px", textAlign: "center" }}>
          <div lang="grc" className="greek-inscription" style={{ fontSize: 21, lineHeight: 1.6, color: C.heading }}>{renderGreekText(c.texto)}</div>
          <div style={{ fontSize: 13.5, color: C.muted, fontStyle: "italic", margin: "2px 0 4px" }}>{tr(`“${c.glosa}”`, `‘${c.glosa}’`)}</div>
          <div style={{ fontSize: 12.5, color: C.text }}><Ref src="DVC" id={c.id} /> ({c.fecha})</div>
        </div>
        <ol style={{ listStyle: "none", margin: "14px 0 0", padding: 0, ...rejilla(190, 10) }}>
          {PASOS.map((t, j) => {
            const fin = j === 3;
            return (
              <li key={t} style={{ background: fin ? fade(color, 0.14) : "rgba(255,252,245,0.9)", border: `1px solid ${fin ? color : C.border}`, borderRadius: 10, padding: "12px 15px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span aria-hidden="true" style={{ width: 23, height: 23, borderRadius: "50%", background: fin ? ink : AZUL, color: "#fff", display: "inline-flex", alignItems: "center",
                    justifyContent: "center", fontSize: 13, fontWeight: 700, fontFamily: "var(--fh)", flexShrink: 0 }}>{j + 1}</span>
                  <span style={{ fontFamily: "var(--fh)", fontSize: 14, fontWeight: 700, color: C.heading, lineHeight: 1.25 }}>{t}</span>
                </div>
                {fin && <div style={{ fontFamily: "var(--fh)", fontSize: 17, fontWeight: 700, color: ink, lineHeight: 1.25, marginBottom: 4 }}>
                  {c.res}{c.cert && <span style={{ fontSize: 13, fontWeight: 400 }}>, {c.cert}</span>}</div>}
                <p style={TEXTO}>{renderDesc(c.p[j])}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </Card>
  );
}

// ── Qué dialectos deja abiertos cada rasgo (cap. 6.4; cap. 7.6, §3 y §4, tablas 41 y 42) ──
// D, griego occidental (el dórico en todas sus variedades, con el eleo y el aqueo); B, beocio; H, tesalio de Histiótide;
// T, resto del tesalio; L, lesbio; A, arcadio-chipriota; J, jónico; I, ático.
const DIALECTOS = [
  ["D", tr("Dórico y demás griego occidental", "Doric and the rest of West Greek"), "dorico"], ["B", tr("Beocio", "Boeotian"), "beocio"],
  ["H", tr("Tesalio de Histiótide", "Thessalian of Histiaeotis"), "tesalio"], ["T", tr("Resto del tesalio", "Rest of Thessalian"), "tesalio"],
  ["L", tr("Lesbio", "Lesbian"), "otros"], ["A", tr("Arcadio-chipriota", "Arcado-Cypriot"), "otros"],
  ["J", tr("Jónico", "Ionic"), "jonicoAtico"], ["I", tr("Ático", "Attic"), "jonicoAtico"],
];
const RASGOS = [
  ["ᾱ", "DBHTLA", tr("ᾱ heredada", "inherited ᾱ"), "τύχα"],
  ["κα", "DBH", tr("partícula κα", "particle κα"), "τίνι κα"],
  ["αἰ", "DBHTL", tr("conjunción αἰ", "conjunction αἰ"), "αἰ λώϊον"],
  ["ηι", "DB", tr("α + ε > η", "α + ε > η"), "ἐπερωτῆι"],
  ["πέρ", "DHT", tr("apócope πέρ", "apocope πέρ"), "πὲρ γυναικός"],
  ["ϝ", "DBHTA", "digamma", "ϝοικίαν"],
  ["fut", "D", tr("futuro dórico", "Doric future"), "ἐσσεῖται"],
  ["ιος", "DBHTLAJ", tr("genitivo en -ιος", "genitive in -ιος"), "πόλιος"],
  ["η", "JI", tr("η por ᾱ", "η for ᾱ"), "τύχη"],
];
const veredicto = (abiertos) => {
  const solo = (s) => abiertos.every((y) => s.includes(y));
  if (!abiertos.length) return ["mezcla", tr("Mezcla dialectal", "Dialectal mixture"),
    tr("Ningún dialecto reúne estos rasgos. Si aparecen en una misma consulta, se describe como mezcla.", "No dialect combines these features. If they appear in one and the same inquiry, it is described as a mixture.")];
  if (solo("D")) return ["dorico", tr("Dórico", "Doric"), tr("Solo queda abierto el griego occidental, de modo que el dórico puede darse por demostrado.", "Only West Greek remains open, so that Doric can be taken as proven.")];
  if (solo("JI")) return ["jonicoAtico", abiertos.length === 1 ? tr("Jónico", "Ionic") : tr("Jónico-ático", "Attic-Ionic"),
    tr("Los dialectos que conservan la ᾱ quedan excluidos.", "The dialects that keep the ᾱ are ruled out.")];
  if (solo("HT")) return ["tesalio", tr("Tesalio", "Thessalian"), tr("Solo queda abierto el tesalio.", "Only Thessalian remains open.")];
  if (abiertos.includes("J")) return ["otros", tr("Sin clasificar", "Unclassified"),
    tr("El rasgo solo excluye el ático y es compatible con el jónico, de modo que la inscripción queda sin clasificar.", "The feature rules out only Attic and is compatible with Ionic, so that the inscription remains unclassified.")];
  return ["noJonAt", tr("No jónico-ática", "Non-Attic-Ionic"),
    tr("Se excluye el jónico-ático, pero el texto no permite decidir entre los dialectos que quedan.", "Attic-Ionic is ruled out, but the text does not allow a decision between the remaining dialects.")];
};

export function DialectosAbiertos() {
  const [sel, setSel] = useState(["κα"]);
  const cambiar = (k) => setSel((s) => (s.includes(k) ? s.filter((y) => y !== k) : [...s, k]));
  const abiertos = DIALECTOS.map(([k]) => k).filter((k) => RASGOS.every(([r, amb]) => !sel.includes(r) || amb.includes(k)));
  const [clave, titulo, texto] = veredicto(abiertos);
  const n = clave === "noJonAt" ? COMPAT_INT[abiertos.join("")] : null;
  return (
    <Card style={{ padding: "18px 20px" }}>
      <div style={{ ...ROTULO, color: AZUL, marginBottom: 8 }}>{tr("Rasgos visibles en el texto (selección múltiple)", "Features visible in the text (multiple selection)")}</div>
      <div role="group" aria-label={tr("Rasgos visibles", "Visible features")} style={rejilla(140, 8)}>
        {RASGOS.map(([k, , t, ej]) => {
          const on = sel.includes(k);
          return (
            <button key={k} aria-pressed={on} onClick={() => cambiar(k)} style={{ textAlign: "left", padding: "8px 13px", borderRadius: 9, cursor: "pointer",
              background: on ? AZUL : "rgba(255,252,245,0.9)", color: on ? "#fff" : C.text, border: `1.5px solid ${on ? AZUL : C.border}` }}>
              <span lang="grc" style={{ display: "block", fontFamily: "var(--fg)", fontSize: 18, lineHeight: 1.3 }}>{ej}</span>
              <span style={{ fontSize: 12, opacity: on ? 0.95 : 0.85 }}>{renderGreekText(t)}</span>
            </button>
          );
        })}
      </div>
      <div style={{ ...ROTULO, color: AZUL, margin: "20px 0 8px" }}>{tr("Dialectos compatibles con todos ellos", "Dialects compatible with all of them")}</div>
      <div style={rejilla("clamp(140px, 22vw, 190px)", 8)}>
        {DIALECTOS.map(([k, t, col]) => {
          const on = abiertos.includes(k);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 9, minHeight: 46, padding: "7px 12px", borderRadius: 9, transition: "background 0.2s",
              background: on ? fade(DIALECT_COLORS[col], 0.17) : "transparent", border: `1.5px ${on ? "solid" : "dashed"} ${on ? DIALECT_COLORS[col] : C.border}` }}>
              <span aria-hidden="true" style={{ fontSize: 15, fontWeight: 700, color: on ? tinta(col) : C.dim }}>{on ? "✓" : "×"}</span>
              <span style={{ fontSize: 13, lineHeight: 1.25, color: on ? C.heading : C.muted, textDecoration: on ? "none" : "line-through" }}>{t}
                <span className="solo-lector">{on ? tr(": posible", ": possible") : tr(": excluido", ": ruled out")}</span></span>
            </div>
          );
        })}
      </div>
      <div aria-live="polite" style={{ marginTop: 18, padding: "13px 17px", borderRadius: "0 10px 10px 0", borderLeft: `4px solid ${sel.length ? DIALECT_COLORS[clave] : C.border}`,
        background: sel.length ? fade(DIALECT_COLORS[clave], 0.12) : C.card }}>
        {sel.length ? <>
          <div style={{ fontFamily: "var(--fh)", fontSize: 18, fontWeight: 700, color: tinta(clave) }}>{titulo}</div>
          <p style={TEXTO}>{texto}{n ? tr(` En esta situación están ${n} de las no jónico-áticas del corpus.`, ` ${n} of the non-Attic-Ionic inscriptions of the corpus are in this position.`) : ""}</p>
        </> : <p style={TEXTO}>{tr("Sin ningún rasgo visible, la inscripción queda sin clasificar, como les ocurre a dos de cada tres.", "With no visible feature, the inscription remains unclassified, as happens to two in three.")}</p>}
      </div>
    </Card>
  );
}

// ── Grados de certeza (cap. 6.4) ──
export const Certeza = ({ seguras, dudosas, nombre }) => {
  const total = seguras + dudosas + nombre;
  const filas = tr([
    [seguras, "Segura", AZUL, "El rasgo es visible, no admite otra interpretación razonable y no depende de una lectura discutida."],
    [dudosas, "Dudosa", ORO, "Descansa en una letra insegura, admite otra lectura o interpretación, carece de contexto o depende de un alfabeto que no basta para asegurarla."],
    [nombre, "De solo nombre o alfabeto", C.dim, "Su única base es un antropónimo, un étnico o la escritura."],
  ], [
    [seguras, "Secure", AZUL, "The feature is visible, admits no other reasonable interpretation and does not depend on a disputed reading."],
    [dudosas, "Uncertain", ORO, "It rests on an insecure letter, admits another reading or interpretation, lacks context or depends on an alphabet that is not enough to secure it."],
    [nombre, "Name or alphabet only", C.dim, "Its sole basis is a personal name, an ethnic or the script."],
  ]);
  return (
    <Card style={{ padding: "18px 20px" }}>
      <div aria-hidden="true" style={{ display: "flex", height: 22, borderRadius: 5, overflow: "hidden", marginBottom: 14 }}>
        {filas.map(([n, t, col]) => <div key={t} style={{ flex: n, background: col }} />)}
      </div>
      <div style={rejilla(230, 16)}>
        {filas.map(([n, t, col, d]) => (
          <div key={t} style={{ borderLeft: `4px solid ${col}`, paddingLeft: 12 }}>
            <div style={{ fontFamily: "var(--fh)", color: C.heading }}><b style={{ fontSize: 21 }}>{porc(n, total)}</b> <span style={{ fontSize: 14.5, fontWeight: 700 }}>{t}</span></div>
            <div style={{ fontSize: 12.5, color: C.muted }}>{miles(n)} {tr("inscripciones", "inscriptions")}</div>
            <p style={{ ...TEXTO, marginTop: 4 }}>{d}</p>
          </div>
        ))}
      </div>
    </Card>
  );
};
