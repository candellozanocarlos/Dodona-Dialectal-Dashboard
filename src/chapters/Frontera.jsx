// Caps. 13-15: la mezcla dialectal (export Mezcla, parte propia del selector) y los dialectos minoritarios y las
// inscripciones no jónico-áticas (export default, con un selector común como el del dórico). Los datos salen de
// data/frontera.js (scripts/datos_frontera.py).
import { useState } from "react";
import { T, tr } from "../i18n/index.js";
import { C, DIALECT_COLORS, DIALECT_INK, ORO, PROSE, colorSiglo, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, decimal, miles, pct } from "../data/corpus.js";
import { MOSTRAR_AUTOPSIAS } from "../sitio.js";
import {
  ADSCRIPCION_MEZ, ADSCRIPCION_MIN, ADSCRIPCION_NJA, ALFA_COMPAT_NJA, ALF_MEZ_PIE, ALF_NJA_PIE, ANEXO_MEZ, APARENTES_MEZ, APARTADOS_MIN, BIBLIO_MEZ, CERTEZA_MEZ, CERTEZA_MIN,
  CERTEZA_NJA, CHRONO_MEZ, CHRONO_MIN, CHRONO_NJA, COMBINACIONES_MEZ, COMPATIBLES_NJA, COMPATIBLES_TXT_NJA, DIALECTOS_MIN, DIVERGENCIAS_MEZ,
  GRUPO_CYG_MEZ, GRUPO_OTRAS_MEZ, INSCRIPCIONES_MIN, NO_RECOGIDAS_MEZ, ORDEN_CYG_MEZ, ORDEN_OTRAS_MEZ, ORDEN_TIPOS_MEZ, OTRAS_MEZ,
  PALABRAS_NJA, POR_QUE_NJA, RASGOS_NJA, RASGOS_TXT_NJA, THEMES_MEZ, THEMES_MIN, THEMES_NJA, TIPO_MEZ,
  TIPOS_MEZ, TOTAL_MEZ, TOTAL_MIN, TOTAL_NJA,
} from "../data/frontera.js";
import { renderDesc, renderGreekText } from "../lib/text.jsx";
import { Bars, ChartTip, DonutLegend, Temas } from "../components/charts.jsx";

// Las autopsias no se publican: su resultado en la mezcla solo se carga en la versión local (MOSTRAR_AUTOPSIAS en
// sitio.js), si existen sus datos.
const AUTOPSIAS_MEZ = import.meta.env.MODE === "publico" || !MOSTRAR_AUTOPSIAS ? []
  : Object.values(import.meta.glob("../data/autopsiasMezcla.js", { eager: true }))[0]?.AUTOPSIAS_MEZ ?? [];
import { Ref } from "../components/Inscriptions.jsx";
import { Card, ChapterLayout, Sec, Secciones, SectionNav, Stat, Stats, SubNav, Table, TablaRasgos } from "../components/ui.jsx";
import { AdscripcionTable } from "../components/Adscripcion.jsx";
import { Anexo, InscripcionCard } from "../components/Anexo.jsx";

const MEZ = DIALECT_COLORS.mezcla, MEZ_INK = DIALECT_INK.mezcla;
// Otros dialectos: gris pizarra, color propio de la interfaz (los gráficos de la tesis usan el gris de “otros”).
const MIN = "#7d8a99", MIN_INK = "#56677a";
const NJA = DIALECT_COLORS.noJonAt, NJA_INK = DIALECT_INK.noJonAt;
const NOMBRE = "#cbbf9f";   // solo nombre o alfabeto (CERTEZA_COLORES de los gráficos de la tesis)

const SUBSECCIONES = [
  { id: "minoritarios", label: tr("Otros dialectos", "Other dialects"), color: MIN },
  { id: "nja", label: tr("Las inscripciones no jónico-áticas", "The non-Attic-Ionic inscriptions"), color: NJA_INK },
];

const BIG = { ...PROSE, fontSize: 13, color: C.text, lineHeight: 1.8 };
const g = (s) => <span className="greek-run">{s}</span>;
const dudosas = (c) => c.dudosas + c.nombre;
const crono = (d) => d.map((x) => ({ ...x, color: colorSiglo(x.period) }));

// Barras apiladas por certeza (mez_1, min_1).
const PorCerteza = ({ data, color, left = 220, height }) => (
  <Bars horizontal data={data} keys={["segura", "dudosa", "nombre"]} indexBy="name" height={height ?? 70 + 40 * data.length} left={left}
    colors={{ segura: color, dudosa: ORO, nombre: NOMBRE }} labels={tr({ segura: "segura", dudosa: "dudosa", nombre: "solo nombre o alfabeto" }, { segura: "secure", dudosa: "uncertain", nombre: "name or alphabet only" })} />
);

const Cifras = ({ total, cert, color, nombre = "solo nombre" }) => (
  <Stats>
    <Stat label={tr("Inscripciones", "Inscriptions")} value={String(total)} accent={color} sub={tr(`el ${pct(total)}% del corpus dialectal`, `${pct(total)}% of the dialect corpus`)} />
    <Stat label={tr("Seguras", "Secure")} value={String(cert.seguras)} sub={tr(`el ${pct(cert.seguras, total)}%`, `${pct(cert.seguras, total)}%`)} accent={C.blue} />
    <Stat label={tr("Dudosas", "Uncertain")} value={String(cert.dudosas)} sub={tr(`el ${pct(cert.dudosas, total)}%`, `${pct(cert.dudosas, total)}%`)} accent={ORO} />
    <Stat label={tr(`De ${nombre}`, nombre === "solo nombre" ? "Name only" : "Name or alphabet only")} value={String(cert.nombre)} sub={tr(`el ${pct(cert.nombre, total)}%`, `${pct(cert.nombre, total)}%`)} accent={C.muted} />
  </Stats>
);

// ══ Cap. 13: la mezcla dialectal ═══════════════════════════════════
const sinCerteza = (t) => t.replace(/\s*\((dudosa|solo por un nombre|fórmula)\)/g, "");
const certezaDe = (t) => /\(dudosa\)/.test(t) ? "dudosa" : /solo por un nombre/.test(t) ? "solo por un nombre" : null;
const Muted = ({ children }) => <span style={{ color: C.muted }}>{children}</span>;
// Se traduce la etiqueta completa, que es la clave de la traducción, y después se quitan la certeza y, en las listas, “Mezcla de”.
const etiquetaClas = (t, breve) => T(t).replace(/\s*\((dudosa|solo por un nombre|fórmula|uncertain|by a name only|formula)\)/g, "").replace(breve ? /^(Mezcla de|Mixture of) / : "", "");
const Clasificacion = ({ t, breve = false, color = C.heading }) => (
  <span style={{ color }}>{renderGreekText(etiquetaClas(t, breve))}
    {certezaDe(t) && <span style={{ color: "#a0761c", fontSize: 10.5, marginLeft: 6 }}>{certezaDe(t) === "dudosa" ? tr("dudosa", "uncertain") : tr("solo por un nombre", "name only")}</span>}</span>
);
const contar = (xs, f) => xs.reduce((m, x) => ({ ...m, [f(x)]: (m[f(x)] ?? 0) + 1 }), {});

// Ficha de una inscripción en una lista agrupada: referencia y fecha, dos clasificaciones enfrentadas y el motivo.
const FichaComparada = ({ refTxt, date, antes, despues, motivo, extra = null }) => (
  <div style={{ padding: "9px 12px", borderRadius: 8, background: "rgba(255,252,245,0.75)", border: `1px solid ${C.border}` }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "baseline" }}>
      <span style={{ fontFamily: "var(--fh)", fontSize: 13, fontWeight: 700, color: C.heading }}>{renderDesc(refTxt)}</span>
      {date && <span style={{ fontSize: 11, color: C.dim }}>{T(date)}</span>}
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 8, rowGap: 2, fontSize: 12, marginTop: 5 }}>
      <span style={{ color: C.dim, fontSize: 11 }}>{antes[0]}</span><span>{renderGreekText(antes[1])}</span>
      <span style={{ color: C.dim, fontSize: 11 }}>{despues[0]}</span><Clasificacion t={despues[1]} color={MEZ_INK} />
    </div>
    {motivo && <p style={{ ...PROSE, fontSize: 12, marginTop: 6, color: C.muted }}>{renderDesc(motivo)}</p>}
    {extra}
  </div>
);
const REJILLA = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 330px), 1fr))", gap: 8 };

// Grupo de fichas desplegable, con título, recuento y rejilla, con el aspecto de los del anexo (Anexo.jsx).
const Grupo = ({ titulo, n, abierto, children }) => (
  <details open={abierto} className="seccion" style={{ background: "rgba(255,252,245,0.5)", border: `1px solid ${C.border}`,
    borderLeft: `3px solid ${MEZ}`, borderRadius: "0 10px 10px 0", padding: "10px 14px", marginBottom: 10 }}>
    <summary style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
      <span style={{ fontFamily: "var(--fh)", fontSize: 15, fontWeight: 700, color: C.heading }}>{T(titulo)}</span>
      <span style={{ fontSize: 12, color: MEZ_INK, fontWeight: 700 }}>{n}</span>
    </summary>
    <div style={{ ...REJILLA, marginTop: 10 }}>{children}</div>
  </details>
);

// La comparación con Crespo y Giannakis (2019) y Giannakis (2024a): el resumen (§4 del capítulo) y las listas completas,
// que hasta la v106 eran el anexo §7.3 (tablas 13 y 14) y desde la v107 solo se publican aquí.
const coincidenBiblio = () => BIBLIO_MEZ.filter((b) => b.tesis.startsWith("Mezcla"));
function ResumenBiblio() {
  return (
    <Sec title={tr("Las mezclas de Crespo y Giannakis (2019) y Giannakis (2024a)", "The mixtures of Crespo and Giannakis (2019) and Giannakis (2024a)")}
      sub={tr("Las inscripciones que presentan como mezclas, incluidas las que solo mencionan en nota, frente a la clasificación de la tesis", "The inscriptions they present as mixtures, including those they mention only in a footnote, compared with the classification of the thesis")}>
      <Stats>
        <Stat label={tr("En sus listas", "In their lists")} value={String(BIBLIO_MEZ.length)} sub={tr("mezclas según los autores", "mixtures according to the authors")} accent={C.muted} />
        <Stat label={tr("Coinciden", "Agreement")} value={String(coincidenBiblio().length)} sub={tr("también son mezclas en la tesis", "also mixtures in the thesis")} accent={MEZ_INK} />
        <Stat label={tr("Otra clasificación", "Other classification")} value={String(DIVERGENCIAS_MEZ.length)} sub={tr("la tesis no ve mezcla", "no mixture in the thesis")} accent={C.terra} />
        <Stat label={tr("No recogidas", "Not listed")} value={String(NO_RECOGIDAS_MEZ.length)} sub={tr("mezclas de la tesis fuera de sus listas", "mixtures of the thesis absent from their lists")} accent={C.blue} />
      </Stats>
    </Sec>
  );
}
function ComparacionBiblio() {
  const coinciden = coincidenBiblio();
  const motivos = [...new Set(DIVERGENCIAS_MEZ.map((d) => d.grupo))];
  return <>
    <ResumenBiblio />
    <Sec title={tr("Las mezclas en que coinciden", "The mixtures on which they agree")} sub={tr(`${coinciden.length} inscripciones que la tesis también cuenta como mezclas, con la combinación que les atribuyen los autores y la de la tesis`, `${coinciden.length} inscriptions that the thesis also counts as mixtures, with the combination ascribed to them by the authors and that of the thesis`)}
      note={tr("El componente que los autores llaman koiné se denomina jónico-ático en la tesis salvo que la koiné pueda demostrarse.", "The component that the authors call Koine is called Attic-Ionic in the thesis unless the Koine can be demonstrated.")}>
      <Table color={MEZ_INK} sticky maxHeight={520} fontSize={12} rowHeader={0}
        head={tr(["Inscripción", "Cronología", "Según los autores", "Según la tesis", "Páginas"], ["Inscription", "Date", "According to the authors", "According to the thesis", "Pages"])}
        rows={coinciden.map((b) => [renderDesc(b.ref), <Muted>{T(b.date)}</Muted>, T(b.autores), <Clasificacion t={b.tesis} breve color={MEZ_INK} />,
          <Muted>{b.pags}</Muted>])} />
    </Sec>
    <Sec title={tr("Las que la tesis clasifica de otro modo", "Those that the thesis classifies differently")} sub={tr(`${DIVERGENCIAS_MEZ.length} inscripciones, agrupadas por el motivo por el que no se cuentan como mezclas`, `${DIVERGENCIAS_MEZ.length} inscriptions, grouped by the reason why they are not counted as mixtures`)}>
      <Bars horizontal data={motivos.map((m) => ({ name: m, value: DIVERGENCIAS_MEZ.filter((d) => d.grupo === m).length, color: C.terra }))}
        height={60 + 38 * motivos.length} left={330} unit={tr("inscripciones", "inscriptions")} />
      <div style={{ marginTop: 14 }}>
        {motivos.map((m, i) => {
          const xs = DIVERGENCIAS_MEZ.filter((d) => d.grupo === m);
          return (
            <Grupo key={m} titulo={m} n={xs.length} abierto={i === 0}>
              {xs.map((d) => <FichaComparada key={d.ref} refTxt={d.ref} date={d.date} antes={[tr("Autores", "Authors"), d.autores]} despues={[tr("Tesis", "Thesis"), d.tesis]}
                motivo={d.motivo} extra={d.pags && <div style={{ fontSize: 10.5, color: C.dim, marginTop: 4 }}>{tr("Crespo y Giannakis", "Crespo and Giannakis")} {d.pags}</div>} />)}
            </Grupo>
          );
        })}
      </div>
    </Sec>
    <Sec title={tr("Las mezclas de la tesis que no recogen", "The mixtures of the thesis that they do not list")} sub={tr(`${NO_RECOGIDAS_MEZ.length} inscripciones, en su mayoría consultas breves en que la oposición se reduce a dos formas`, `${NO_RECOGIDAS_MEZ.length} inscriptions, mostly short inquiries in which the contrast comes down to two forms`)}>
      <Table color={MEZ_INK} sticky maxHeight={460} fontSize={12} rowHeader={0}
        head={tr(["Inscripción", "Cronología", "Clasificación en la tesis", "Rasgos que se combinan", "Según los autores"], ["Inscription", "Date", "Classification in the thesis", "Features combined", "According to the authors"])}
        rows={NO_RECOGIDAS_MEZ.map((d) => [renderDesc(d.ref), <Muted>{T(d.date)}</Muted>, <Clasificacion t={d.tesis} breve color={MEZ_INK} />,
          <span style={{ fontSize: 12.5 }}>{renderGreekText(d.motivo)}</span>, <Muted>{T(d.autores)}</Muted>])} />
    </Sec>
  </>;
}

// Perfil: las inscripciones que no muestran mezcla dialectal (§4 y tablas 29-34 del capítulo).
const familia = (t) => /^(jónico|ático|koiné)/i.test(t) ? "Jónico-ático y koiné" : /^no jónico/i.test(t) ? "No jónico-ática"
  : /^dórico general|^dórico$/i.test(t) ? "Dórico general" : t[0].toUpperCase() + t.slice(1);
function MezclasAparentes() {
  const motivos = [...new Set(APARENTES_MEZ.map((a) => a.grupo))];
  const n = APARENTES_MEZ.reduce((s, a) => s + a.dvcs.length, 0);
  const nAut = AUTOPSIAS_MEZ.reduce((s, g) => s + g.items.length, 0);
  // Clasificación de cada inscripción: la celda de la tabla lleva una por inscripción («Jónico-ático; no jónico-ática») o una común.
  const clases = APARENTES_MEZ.flatMap((a) => {
    const t = a.tesis.split(/;\s*/).map((x) => familia(sinCerteza(x).trim()));
    return a.dvcs.map((_, i) => t.length === a.dvcs.length ? t[i] : t[0]);
  });
  const porClase = Object.entries(contar(clases, (x) => x)).sort((a, b) => b[1] - a[1]);
  return <>
    <Sec title={tr("Mezclas que solo lo son en apariencia", "Mixtures in appearance only")} sub={tr(`${n} inscripciones que Crespo y Giannakis (2019), Giannakis (2024a) o los editores presentan como mezclas y que la tesis clasifica de otro modo (§4 del capítulo)`, `${n} inscriptions that Crespo and Giannakis (2019), Giannakis (2024a) or the editors present as mixtures and that the thesis classifies differently (§4 of the chapter)`)}>
      <Card>
        <p style={PROSE}>
          {tr(<>Muchas proceden de inscripciones fragmentarias o de palimpsestos, y la mayoría se limita a un solo rasgo incompatible con el resto
          del texto, a veces en un antropónimo. La autopsia, que permite comprobar la forma de cada letra, la relación entre las
          inscripciones de una misma laminilla y la mano que las grabó, resulta decisiva, aunque una misma letra no siempre se traza igual
          dentro de un mismo texto, como muestran las dos <i>rho</i> de <Ref src="DVC" id="5A" /> (mediados del s. V a.C.).</>, <>Many come from fragmentary inscriptions or palimpsests, and most are limited to a single feature incompatible with
          the rest of the text, sometimes in a personal name. Autopsy, which makes it possible to check the shape of each letter, the
          relationship between the inscriptions on the same lamella and the hand that incised them, proves decisive, although the same
          letter is not always drawn in the same way within a single text, as the two <i>rhos</i> of <Ref src="DVC" id="5A" /> (mid-5th
          c. BC) show.</>)}
        </p>
      </Card>
    </Sec>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 18 }}>
      <Sec title={tr("Por qué no son mezclas", "Why they are not mixtures")} sub={tr("Inscripciones por motivo", "Inscriptions by reason")}>
        <Bars horizontal data={motivos.map((m) => ({ name: m, value: APARENTES_MEZ.filter((a) => a.grupo === m).reduce((s, a) => s + a.dvcs.length, 0), color: MEZ }))}
          height={60 + 38 * motivos.length} left={250} unit={tr("inscripciones", "inscriptions")} />
      </Sec>
      <Sec title={tr("Cómo se clasifican en la tesis", "How the thesis classifies them")} sub={tr("Inscripciones por grupo dialectal", "Inscriptions by dialectal group")}>
        <Bars horizontal data={porClase.map(([k, v]) => ({ name: k, value: v, color: C.blue }))} height={60 + 38 * porClase.length} left={170} unit={tr("inscripciones", "inscriptions")} />
      </Sec>
    </div>
    <Sec title={tr("Inscripciones que no muestran mezcla dialectal, motivo a motivo", "Inscriptions that show no dialectal mixture, reason by reason")}>
      {motivos.map((m, i) => {
        const xs = APARENTES_MEZ.filter((a) => a.grupo === m);
        return (
          <Grupo key={m} titulo={m} n={xs.reduce((s, a) => s + a.dvcs.length, 0)} abierto={i === 0}>
            {xs.map((a) => <FichaComparada key={a.ref} refTxt={a.ref} antes={[tr("Mezcla supuesta", "Alleged mixture"), a.supuesta]} despues={[tr("Tesis", "Thesis"), a.tesis]} motivo={a.motivo} />)}
          </Grupo>
        );
      })}
    </Sec>
    {import.meta.env.MODE !== "publico" && AUTOPSIAS_MEZ.length > 0 && <Sec title="Lo que mostró la autopsia"
      sub={`Las ${nAut} mezclas del capítulo examinadas en Ioánina, por el resultado principal de la autopsia (tabla 45 de las conclusiones)`}>
      <Bars horizontal data={AUTOPSIAS_MEZ.map((g) => ({ name: g.grupo, value: g.items.length, color: MEZ }))}
        height={60 + 38 * AUTOPSIAS_MEZ.length} left={330} unit={tr("inscripciones", "inscriptions")} />
      <div style={{ marginTop: 14 }}>
        {AUTOPSIAS_MEZ.map((g, i) => (
          <Grupo key={g.grupo} titulo={g.grupo} n={g.items.length} abierto={i === 0}>
            {g.items.map((x) => (
              <div key={x.id} style={{ padding: "9px 12px", borderRadius: 8, background: "rgba(255,252,245,0.75)", border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                  <Ref src={x.id.startsWith("LOD ") ? "LOD" : "DVC"} id={x.id.replace(/^LOD /, "")} />
                  <span style={{ fontSize: 11, color: C.dim }}>autopsia de {x.anio}</span>
                </div>
                <p style={{ ...PROSE, fontSize: 12, marginTop: 6, color: C.muted }}>{renderGreekText(x.obs)}</p>
              </div>
            ))}
          </Grupo>
        ))}
      </div>
      <div style={REJILLA}>
        {[
          ["Fuera de ellas, permitió descartar la mezcla", ["2160", "2225A", "2430A", "2432B"]],
        ].map(([t, ids]) => (
          <Card key={t} accent={MEZ}>
            <div style={{ fontFamily: "var(--fh)", fontSize: 13.5, fontWeight: 700, color: MEZ_INK, marginBottom: 6 }}>{t}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{ids.map((id) => <Ref key={id} src="DVC" id={id} />)}</div>
          </Card>
        ))}
      </div>
      <p style={{ ...PROSE, fontSize: 12, marginTop: 10, color: C.muted }}>
        La muestra no es aleatoria, porque la presencia de una mezcla aparente fue uno de los criterios de selección, y la proporción de
        lecturas confirmadas no puede extrapolarse a las demás.
      </p>
    </Sec>}
  </>;
}

// ── Resúmenes del capítulo (MEZCLA_1_Redaccion_v129): la vista no reproduce el texto, lo sintetiza (Carlos, 28 nov. 2026).
const Tarjetas = ({ items, min = 300 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))`, gap: 12 }}>
    {items.map(([t, d]) => (
      <Card key={t} accent={MEZ}>
        <div style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: MEZ_INK, marginBottom: 6 }}>{t}</div>
        <p style={PROSE}>{d}</p>
      </Card>
    ))}
  </div>
);
const Lista = ({ titulo, items, color }) => (
  <Card accent={color}>
    <div style={{ fontFamily: "var(--fh)", fontSize: 14, fontWeight: 700, color, marginBottom: 8 }}>{titulo}</div>
    <ul style={{ ...PROSE, margin: 0, paddingLeft: 18 }}>
      {items.map((x, i) => <li key={i} style={{ marginBottom: 5 }}>{x}</li>)}
    </ul>
  </Card>
);

// §1-§2: el fenómeno, la bibliografía y el criterio de la tesis.
function ConceptoMez() {
  return <>
    <Sec title={tr("La mezcla dialectal en Dodona", "Dialectal mixture at Dodona")} sub={tr("§1 del capítulo", "§1 of the chapter")}>
      <Card style={{ padding: "18px 22px" }}>
        <p style={BIG}>
          {tr(<>El corpus reúne {TOTAL_MEZ} inscripciones con rasgos de dos dialectos, el {pct(TOTAL_MEZ)}% de las que tienen alguna
          característica dialectal, una proporción muy alta. Los editores y Lhôte (2006) ya las
          señalaron, y Crespo y Giannakis (2019) y Giannakis (2024a) reunieron la primera relación completa. La tesis las cuenta con
          un criterio más estricto: de las {BIBLIO_MEZ.length} inscripciones de esas listas, {coincidenBiblio().length} son también
          mezclas, {DIVERGENCIAS_MEZ.length} se clasifican de otro modo y {NO_RECOGIDAS_MEZ.length} mezclas de la tesis no figuran en
          ellas.</>, <>The corpus contains {TOTAL_MEZ} inscriptions with features of two dialects, {pct(TOTAL_MEZ)}% of those with some dialect
          characteristic, a very high proportion. The editors and Lhôte (2006) had already
          pointed them out, and Crespo and Giannakis (2019) and Giannakis (2024a) compiled the first complete list. The thesis counts
          them with a stricter criterion: of the {BIBLIO_MEZ.length} inscriptions in those lists, {coincidenBiblio().length} are also
          mixtures, {DIVERGENCIAS_MEZ.length} are classified differently and {NO_RECOGIDAS_MEZ.length} mixtures of the thesis do not
          appear in them.</>)}
        </p>
      </Card>
    </Sec>
    <Sec title={tr("Tres explicaciones de la mezcla", "Three explanations of the mixture")} sub={tr("§2.2: no se excluyen entre sí", "§2.2: they are not mutually exclusive")}>
      <Tarjetas items={[
        [tr("La escritura de la consulta", "The writing of the inquiry"), <>{tr(<>El influjo de la teonimia local (Lhôte 2006: 377) y causas propias del procedimiento escrito: respuestas en otro dialecto, un dominio imperfecto del alfabeto milesio, la reutilización de la laminilla o la forma dialectal de los nombres propios (Crespo y Giannakis 2019).</>, <>The influence of local theonymy (Lhôte 2006: 377) and causes inherent in the written procedure: responses in another dialect, an imperfect command of the Milesian alphabet, the reuse of the lamella or the dialect form of proper names (Crespo and Giannakis 2019).</>)}</>],
        [tr("Quien redactaba el texto", "The writer of the text"), <>{tr(<>Un letrado del oráculo al que los consultantes iletrados dictaban la pregunta (Méndez Dosuna 2018a: 276) o un escriba que podía equivocarse o editar el texto (Giannakis 2024a: 56).</>, <>A literate member of the oracle's staff to whom illiterate inquirers dictated the question (Méndez Dosuna 2018a: 276) or a scribe who could make mistakes or edit the text (Giannakis 2024a: 56).</>)}</>],
        [tr("El contacto entre hablantes", "Contact between speakers"), <>{tr(<>La acomodación entre los consultantes y el personal del santuario (Crespo y Giannakis 2019), que Giannakis (2024a) convierte en la primera fase de una convergencia hacia la koiné.</>, <>Accommodation between the inquirers and the staff of the sanctuary (Crespo and Giannakis 2019), which Giannakis (2024a) turns into the first phase of a convergence towards the Koine.</>)}</>],
      ]} />
    </Sec>
    <Sec title={tr("El criterio de la tesis", "The criterion of the thesis")} sub="§2.3">
      <Card style={{ padding: "18px 22px", marginBottom: 12 }}>
        <p style={BIG}>
          {tr(<>Hay mezcla cuando una inscripción presenta rasgos visibles de dos dialectos que no pueden convivir en uno solo, aunque pertenezcan al mismo grupo,
          como {g("κα")} junto a {g("εἰ")} o {g("τύχα ἀγαθά")} junto a {g("ἐπερωτᾶι")}. El rasgo no puede descansar en lo
          restituido, y cada texto se clasifica por sus propios rasgos aunque comparta laminilla con otro.</>, <>There is mixture when an inscription shows visible features of two dialects that cannot coexist in a single one, even if they belong to the same group,
          such as {g("κα")} alongside {g("εἰ")} or {g("τύχα ἀγαθά")} alongside {g("ἐπερωτᾶι")}. The feature cannot rest on what is
          restored, and each text is classified by its own features even if it shares a lamella with another.</>)}
        </p>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 12 }}>
        <Lista titulo={tr("Quedan fuera", "Excluded")} color={C.terra} items={[
          <>{tr(<>La vacilación gráfica dentro de un dialecto, como ΕΙ y ΟΥ junto a Η y Ω en las consultas tesalias.</>, <>Graphic variation within a dialect, such as ΕΙ and ΟΥ alongside Η and Ω in the Thessalian inquiries.</>)}</>,
          <>{tr(<>Una pregunta y una respuesta en caras o de manos distintas, que se clasifican por separado.</>, <>A question and a response on different faces or by different hands, which are classified separately.</>)}</>,
          <>{tr(<>La alternancia de alfabetos, como en <Ref src="DVC" id="135A" />.</>, <>The alternation of alphabets, as in <Ref src="DVC" id="135A" />.</>)}</>,
          <>{tr(<>La combinación de jónico y koiné, que no suelen poder distinguirse.</>, <>The combination of Ionic and the Koine, which usually cannot be told apart.</>)}</>,
          <>{tr(<>Los rasgos comunes a los dos dialectos, como las contracciones que el noroccidental comparte con la koiné.</>, <>Features common to both dialects, such as the contractions that Northwest Doric shares with the Koine.</>)}</>,
        ]} />
        <Lista titulo={tr("Entran con su calificación", "Included, with their qualification")} color={MEZ_INK} items={[
          <>{tr(<>La fórmula de apertura o el nombre de Dione como único elemento ajeno: seguras si las dos formas se leen con seguridad, porque copiarlos como un bloque explica la mezcla, pero no la pone en duda, y dudosas si la otra forma es también tesalia, como {g("ἐρωτᾶι̣")} en <Ref src="DVC" id="2423B" />.</>, <>The opening formula or the name of Dione as the only foreign element: secure if both forms can be read with certainty, because copying them as a block explains the mixture but does not call it into question, and uncertain if the other form is also Thessalian, like {g("ἐρωτᾶι̣")} in <Ref src="DVC" id="2423B" />.</>)}</>,
          <>{tr(<>Un nombre propio en la forma de otro dialecto: de solo nombre, porque su forma no depende de la lengua del texto.</>, <>A proper name in the form of another dialect: name only, because its form does not depend on the language of the text.</>)}</>,
          <>{tr(<>Una palabra aislada, solo si el dialecto del texto tiene forma propia, como {g("γᾶν")} en un texto ático, que diría {g("γῆν")}.</>, <>An isolated word, only if the dialect of the text has a form of its own, such as {g("γᾶν")} in an Attic text, which would have {g("γῆν")}.</>)}</>,
        ]} />
      </div>
      <p style={{ ...PROSE, fontSize: 12.5, marginTop: 12, color: C.muted }}>
        {tr(<>El componente que Crespo y Giannakis llaman koiné se denomina aquí jónico-ático, salvo que tenga un rasgo propio de la koiné o
        se feche desde finales del s. IV a.C.; la diferencia es más de nombre que de fondo. Crespo y Giannakis (2019) y Giannakis
        (2024a) cuentan, además, casos de mezcla (102 y 103), y la tesis, inscripciones.</>, <>The component that Crespo and Giannakis call Koine is called Attic-Ionic here, unless it has a feature proper to the Koine or
        is dated from the late 4th c. BC onwards; the difference is more one of name than of substance. Crespo and Giannakis
        (2019) and Giannakis (2024a), moreover, count cases of mixture (102 and 103), and the thesis, inscriptions.</>)}
      </p>
    </Sec>
  </>;
}

// §5: un resumen por tipo, con las cifras de la tabla de tipos (TIPOS_MEZ).
const TEXTO_TIPOS = {
  "5.1": <>{tr(<>El único elemento no jónico-ático es la fórmula de apertura o {g("Διώνα")} con ᾱ, y el cuerpo de la pregunta sigue el dialecto del texto, desde la consulta de Exacón (<Ref src="Lhôte" id="130A" />, primer cuarto del s. IV a.C.) hasta las de época helenística, como la del mercenario Argeo (<Ref src="Lhôte" id="128" />, s. II a.C.). La explicación que mejor se ajusta es la reproducción de un formulario, la parte más fija de la consulta, que pudo copiarse o aprenderse sin adaptarla; la acomodación al santuario forma parte de ese mismo proceso.</>, <>The only non-Attic-Ionic element is the opening formula or {g("Διώνα")} with ᾱ, and the body of the question follows the dialect of the text, from the inquiry of Exacon (<Ref src="Lhôte" id="130A" />, first quarter of the 4th c. BC) to those of the Hellenistic period, such as that of the mercenary Argeus (<Ref src="Lhôte" id="128" />, 2nd c. BC). The explanation that fits best is the reproduction of a formulary, the most fixed part of the inquiry, which could be copied or learned without adapting it; accommodation to the sanctuary is part of that same process.</>)}</>,
  "5.2": <>{tr(<>Rasgos de los dos grupos en el cuerpo de la pregunta, casi siempre un texto dórico con unos pocos rasgos jónico-áticos que se repiten: {g("εἰ")}, la contracción de {g("ἐπερωτᾶι")} y la η de {g("τήν")} o {g("ταύτην")}, a los que se suman palabras corrientes de esa norma, como {g("γεωργῶ")} (<Ref src="DVC" id="2291A" />) o {g("ἱεροῖς")} (<Ref src="DVC" id="2982A" />). Se documenta ya a finales del s. V a.C., como en <Ref src="DVC" id="1410" />. Lo explica la penetración de una norma escrita de prestigio, primero el ático y después la koiné, en comunidades de lengua dórica; la koineización es la última fase de ese proceso.</>, <>Features of both groups in the body of the question, almost always a Doric text with a few recurrent Attic-Ionic features: {g("εἰ")}, the contraction of {g("ἐπερωτᾶι")} and the η of {g("τήν")} or {g("ταύτην")}, to which are added common words of that norm, such as {g("γεωργῶ")} (<Ref src="DVC" id="2291A" />) or {g("ἱεροῖς")} (<Ref src="DVC" id="2982A" />). It is already attested at the end of the 5th c. BC, as in <Ref src="DVC" id="1410" />. It is explained by the penetration of a prestigious written norm, first Attic and then the Koine, into Doric-speaking communities; koineization is the last phase of that process.</>)}</>,
  "5.3": <>{tr(<>Una sola palabra dórica en un texto jónico-ático, un sustantivo o un adjetivo del vocabulario de la consulta y del culto con equivalente propio en jónico-ático, como {g("γᾶ")} en {g("κατὰ γᾶν")} (<Ref src="DVC" id="2751B" />), {g("ὀνάσιμος")}, {g("παμπασία")} o {g("παιάν")}. Se explican como préstamos del léxico del santuario, que se adoptaban con su forma local.</>, <>A single Doric word in an Attic-Ionic text, a noun or an adjective from the vocabulary of the inquiry and of cult with an equivalent of its own in Attic-Ionic, such as {g("γᾶ")} in {g("κατὰ γᾶν")} (<Ref src="DVC" id="2751B" />), {g("ὀνάσιμος")}, {g("παμπασία")} or {g("παιάν")}. They are explained as loans from the vocabulary of the sanctuary, which were adopted in their local form.</>)}</>,
  "5.4": <>{tr(<>Una forma que cruza los dos dialectos. La única segura es {g("ἱερομνάμονι")} en <Ref src="DVC" id="984A" />, forma habitual del título en el Epiro y fuera de él, que supone una convivencia prolongada de las dos normas y no un contacto ocasional; {g("πράσσοι")} y {g("πράξοντι")} admiten otras explicaciones.</>, <>A form that crosses the two dialects. The only secure one is {g("ἱερομνάμονι")} in <Ref src="DVC" id="984A" />, the usual form of the title in Epirus and beyond, which presupposes a prolonged coexistence of the two norms and not occasional contact; {g("πράσσοι")} and {g("πράξοντι")} admit other explanations.</>)}</>,
  "5.5": <>{tr(<>Un nombre propio conserva la forma de su dialecto en un texto de otro, en las dos direcciones, como Heraclidas en una consulta jónico-ática (<Ref src="Lhôte" id="46A" />) o {g("Χ̣ιόνη")} en una dórica (<Ref src="DVC" id="33B" />). El nombre cambia a otro ritmo que la lengua, de modo que estas mezclas informan sobre la onomástica más que sobre el dialecto del texto.</>, <>A proper name keeps the form of its dialect in a text in another, in both directions, such as Heraclidas in an Attic-Ionic inquiry (<Ref src="Lhôte" id="46A" />) or {g("Χ̣ιόνη")} in a Doric one (<Ref src="DVC" id="33B" />). Names change at a different pace from the language, so that these mixtures tell us about onomastics rather than about the dialect of the text.</>)}</>,
  "5.6": <>{tr(<>El tesalio (<Ref src="DVC" id="224A" />), quizá el eleo (<Ref src="DVC" id="3022A" />) o la <i>Doris severior</i> (<Ref src="DVC" id="2546A" />) se combinan con el jónico-ático, por el mismo mecanismo que en §5.2, y <Ref src="DVC" id="1025A+B" /> une la <i>Doris severior</i> y la <i>mitior</i>, quizá solo por la grafía. Su escasez muestra que los dialectos no jónico-áticos apenas se mezclan entre sí.</>, <>Thessalian (<Ref src="DVC" id="224A" />), perhaps Elean (<Ref src="DVC" id="3022A" />) or <i>Doris severior</i> (<Ref src="DVC" id="2546A" />) combine with Attic-Ionic, through the same mechanism as in §5.2, and <Ref src="DVC" id="1025A+B" /> combines <i>Doris severior</i> and <i>mitior</i>, perhaps only in the spelling. Their scarcity shows that the non-Attic-Ionic dialects hardly mix with one another.</>)}</>,
};
const TITULO_TIPOS = {
  "5.1": tr("La fórmula de apertura y el nombre de la diosa", "The opening formula and the name of the goddess"),
  "5.2": tr("Rasgos de los dos grupos en el cuerpo de la consulta", "Features of both groups in the body of the inquiry"),
  "5.3": tr("Palabras del léxico del santuario", "Words from the vocabulary of the sanctuary"), "5.4": tr("Formas híbridas", "Hybrid forms"),
  "5.5": tr("Los nombres propios", "Proper names"),
  "5.6": tr(<>La <i>Doris severior</i>, el eleo y el tesalio</>, <><i>Doris severior</i>, Elean and Thessalian</>),
};
function TiposMez() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))", gap: 12 }}>
      {TIPOS_MEZ.map((t) => {
        const n = t.seguras + t.dudosas;
        return (
          <Card key={t.sec} accent={MEZ}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontFamily: "var(--fh)", fontSize: 14.5, fontWeight: 700, color: MEZ_INK }}>§{t.sec} · {TITULO_TIPOS[t.sec]}</span>
              <span style={{ fontSize: 11.5, color: C.dim }}>{n} {n === 1 ? tr("consulta", "inquiry") : tr("consultas", "inquiries")}{t.seguras ? `, ${t.seguras} ${tr(t.seguras === 1 ? "segura" : "seguras", "secure")}` : ""}</span>
            </div>
            <p style={PROSE}>{TEXTO_TIPOS[t.sec]}</p>
          </Card>
        );
      })}
    </div>
  );
}

export function Mezcla({ switcher, subnav = null }) {
  const [tab, setTab] = useState("context");
  const [anexo, setAnexo] = useState("mezclas");
  const cs = CHRONO_MEZ.filter((d) => d.period.includes("s. IV") && !d.period.includes("–")).reduce((a, d) => a + d.n, 0);
  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={MEZ_INK} accent={[C.terra, MEZ, C.blue, C.green]}
      title={tr(<>La <em style={{ fontWeight: 700, color: MEZ_INK }}>mezcla dialectal</em> en las laminillas oraculares de Dodona</>, <><em style={{ fontWeight: 700, color: MEZ_INK }}>Dialectal mixture</em> in the oracular lamellae of Dodona</>)}
      subtitle={tr("Rasgos de dos dialectos que no pueden convivir en uno solo · Tipología, explicaciones e inscripciones sin mezcla", "Features of two dialects that cannot coexist in a single one · Typology, explanations and inscriptions without mixture")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_MEZ)} sub={tr("ss. V–II a.C.", "5th–2nd c. BC")} accent={MEZ_INK} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_MEZ)}%`, `${pct(TOTAL_MEZ)}%`)} sub={tr(`${TOTAL_MEZ} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_MEZ} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Dudosas o de solo nombre", "Uncertain or name only")} value={tr(`${pct(dudosas(CERTEZA_MEZ), TOTAL_MEZ)}%`, `${pct(dudosas(CERTEZA_MEZ), TOTAL_MEZ)}%`)} sub={tr(`${dudosas(CERTEZA_MEZ)} de ${TOTAL_MEZ}`, `${dudosas(CERTEZA_MEZ)} of ${TOTAL_MEZ}`)} accent={ORO} />
        <Stat label={tr("Con el jónico-ático", "With Attic-Ionic")} value={String(TOTAL_MEZ - 1)} sub={tr("todas salvo una", "all but one")} accent={C.blue} />
      </>}
      tabs={tr([
        { id: "context", l: "Concepto y criterio", i: "📜" },
        { id: "numeros", l: "La mezcla en números", i: "Σ" },
        { id: "sinmezcla", l: "Sin mezcla dialectal", i: "Δ" },
        { id: "tipos", l: "Tipología y explicación", i: "Μ" },
        { id: "anexo", l: "Las inscripciones", i: "Ψ" },
      ], [
        { id: "context", l: "Concept and criterion", i: "📜" },
        { id: "numeros", l: "Mixture in numbers", i: "Σ" },
        { id: "sinmezcla", l: "No dialectal mixture", i: "Δ" },
        { id: "tipos", l: "Typology and explanation", i: "Μ" },
        { id: "anexo", l: "The inscriptions", i: "Ψ" },
      ])} tab={tab} onTab={setTab}>

      {/* Una pestaña por apartado del capítulo (§1-§2, §3, §4, §5-§6 y los anexos del §7), con un resumen y no con su texto. */}
      {tab === "context" && <ConceptoMez />}

      {tab === "numeros" && <>
        <Sec title={tr("La mezcla dialectal en el corpus de Dodona", "Dialectal mixture in the Dodona corpus")}>
          <Cifras total={TOTAL_MEZ} cert={CERTEZA_MEZ} color={MEZ_INK} />
          <p style={{ ...PROSE, fontSize: 12.5, marginTop: 10, color: C.muted }}>
            {tr(<>Más de la mitad son dudosas o descansan en un nombre, la proporción más alta del corpus después de la de otros
            dialectos. Es inherente a la categoría: una mezcla exige dos rasgos, y basta con que uno esté restituido, sea de lectura
            incierta o admita otra interpretación.</>, <>More than half are uncertain or rest on a name, the highest proportion in the corpus after that of the other dialects.
            It is inherent in the category: a mixture requires two features, and it is enough for one of them to be restored, of
            uncertain reading or open to another interpretation.</>)}
          </p>
        </Sec>

          <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas que Crespo y Giannakis (2019) y Giannakis (2024a) cuentan como mezclas", "Grounds for the ascription, degree of certainty and inquiries that Crespo and Giannakis (2019) and Giannakis (2024a) count as mixtures")}>
            <AdscripcionTable data={ADSCRIPCION_MEZ} color={MEZ_INK} />
          </Sec>

          <Sec title={tr("Dialectos que se combinan", "Dialects combined")} sub={tr("Todas las mezclas salvo una tienen el jónico-ático como componente; los dialectos no jónico-áticos apenas se mezclan entre sí", "All the mixtures but one have Attic-Ionic as a component; the non-Attic-Ionic dialects hardly mix with one another")}
            note={tr("La excepción es I.Dodone DVC 1025A+B (finales del s. IV a.C.), que combina, con reservas, la Doris severior y la Doris mitior.", "The exception is I.Dodone DVC 1025A+B (late 4th c. BC), which combines, with reservations, Doris severior and Doris mitior.")}>
            <PorCerteza data={COMBINACIONES_MEZ} color={MEZ_INK} />
          </Sec>

          <Sec title={tr("La mezcla dialectal en contexto", "Dialectal mixture in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
            <Bars horizontal data={MACROGRUPOS} highlight="Mezcla dialectal" height={300} left={200} />
          </Sec>

          <Sec title={tr("Distribución cronológica", "Chronological distribution")} sub={tr(`El s. IV a.C. reúne ${cs} de las ${TOTAL_MEZ} mezclas`, `The 4th c. BC accounts for ${cs} of the ${TOTAL_MEZ} mixtures`)}>
            <Bars data={crono(CHRONO_MEZ)} indexBy="period" keys={["n"]} height={300} rotate={-35} />
          </Sec>

          <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr("Comercio y viajes, como corresponde a consultantes que se movían entre comunidades de dialecto distinto", "Trade and travel, as befits inquirers who moved between communities of different dialects")}>
            <Temas data={THEMES_MEZ} color={MEZ} height={330} />
          </Sec>

          <Sec title={tr("Alfabeto", "Alphabet")} note={tr("Todas emplean el alfabeto jónico reformado o uno que no puede identificarse salvo 135A, en alfabeto corintio salvo sus dos primeras palabras, cuya mezcla descansa solo en el étnico; las demás consultas epicóricas que parecían mezclas eran ejemplos de alternancia de alfabetos.", "All use the reformed Ionic alphabet or one that cannot be identified, except 135A, in the Corinthian alphabet apart from its first two words, whose mixture rests solely on the ethnic; the other epichoric inquiries that seemed to be mixtures were examples of alternation of alphabets.")}>
            <DonutLegend data={ALF_MEZ_PIE} height={220} valueColor={MEZ_INK} />
          </Sec>
      </>}

      {tab === "sinmezcla" && <>
        <ResumenBiblio />
        <MezclasAparentes />
      </>}

      {tab === "tipos" && <>
          <Sec title={tr("Tipos de mezcla dialectal en el corpus", "Types of dialectal mixture in the corpus")} sub={tr("Qué elemento se aparta del dialecto del texto", "Which element departs from the dialect of the text")}
            note={tr(`Cada fila es un tipo de mezcla según la clase de elemento que se aparta del dialecto del texto, con el apartado del capítulo. En la última columna, el total de consultas y, entre paréntesis, las seguras y las dudosas o que descansan en un nombre propio. Cada consulta se cuenta en un solo tipo, el de su elemento más característico; la suma da las ${TOTAL_MEZ} del capítulo.`, `Each row is a type of mixture according to the kind of element that departs from the dialect of the text, with the section of the chapter. The last column gives the total number of inquiries and, in brackets, the secure ones and those that are uncertain or rest on a proper name. Each inquiry is counted in a single type, that of its most characteristic element; the sum gives the ${TOTAL_MEZ} of the chapter.`)}>
            <TablaRasgos color={MEZ} cabeceras={tr(["Elemento\nno jónico-ático", "Elemento\njónico-ático", "Explicaciones\nposibles (§5)"], ["Non-Attic-Ionic\nelement", "Attic-Ionic\nelement", "Possible\nexplanations (§5)"])}
              filas={TIPOS_MEZ.map((t) => ({ sec: `§${t.sec}`, rasgo: t.tipo, celdas: [t.noja, t.ja, t.expl], seg: t.seguras, dud: t.dudosas }))} />
          </Sec>
          <Sec title={tr("Las mezclas según su tipo", "The mixtures by type")}>
            <Bars horizontal data={TIPOS_MEZ.map((t) => ({ name: t.tipo, segura: t.seguras, dudosa: t.dudosas }))} keys={["segura", "dudosa"]}
              colors={{ segura: MEZ_INK, dudosa: ORO }} labels={tr({ segura: "segura", dudosa: "dudosa o de solo nombre" }, { segura: "secure", dudosa: "uncertain or name only" })} height={300} left={260} />
          </Sec>
          <Sec title={tr("Los seis tipos", "The six types")} sub={tr("§5 del capítulo: qué reúne cada tipo y la explicación que mejor se le ajusta", "§5 of the chapter: what each type brings together and the explanation that best fits it")}>
            <TiposMez />
          </Sec>

        {/* Recapitulación (§6), al final de la tipología. */}
        <Sec title={tr("Tres explicaciones para 94 de las 96 mezclas", "Three explanations for 94 of the 96 mixtures")} sub={tr("§6 del capítulo", "§6 of the chapter")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={BIG}>
              {tr(<>La convivencia del dórico con una norma escrita de prestigio, el jónico-ático, explica 55 consultas (§5.2, las dos
              palabras jónico-áticas del §5.3, las formas híbridas y tres del §5.6). La reproducción de los elementos más fijos de la
              consulta, la fórmula, el nombre de los dioses y algunas palabras del vocabulario del santuario, explica 26 (§5.1 y siete
              del §5.3), y los nombres propios, 13 (§5.5). Las dos restantes, <Ref src="DVC" id="1025A+B" /> y <Ref src="DVC" id="354" />,
              no son seguras como mezclas. Las explicaciones de conjunto de los autores tratados en §2.2 ocupan un lugar menor: la acomodación al
              personal del santuario no explica que el elemento ajeno sea casi siempre el jónico-ático, y una segunda mano solo se
              sugiere en <Ref src="DVC" id="2169A" />.</>, <>The coexistence of Doric with a prestigious written norm, Attic-Ionic, explains 55 inquiries (§5.2, the two Attic-Ionic
              words of §5.3, the hybrid forms and three of §5.6). The reproduction of the most fixed elements of the inquiry, the formula,
              the name of the gods and some words of the vocabulary of the sanctuary, explains 26 (§5.1 and seven of §5.3), and proper
              names, 13 (§5.5). The remaining two, <Ref src="DVC" id="1025A+B" /> and <Ref src="DVC" id="354" />, are not secure as
              mixtures. The comprehensive explanations of the authors discussed in §2.2 play a lesser role: accommodation to the staff of the
              sanctuary does not explain why the foreign element is almost always Attic-Ionic, and a second hand is suggested only in{" "}
              <Ref src="DVC" id="2169A" />.</>)}
            </p>
          </Card>
        </Sec>
        <Sec title={tr("Lo que muestra la tipología", "What the typology shows")}>
          <Tarjetas items={[
            [tr("Casi siempre, con el jónico-ático", "Almost always with Attic-Ionic"), <>{tr(<>95 de las 96 mezclas tienen un componente jónico-ático, jónico, ático o de koiné, y en 91 el otro es el dórico. El mecanismo es el mismo tanto si la norma es el ático como si es la koiné, porque son fases de un mismo dialecto. La excepción, <Ref src="DVC" id="1025A+B" />, puede no ser siquiera una mezcla de dialectos.</>, <>95 of the 96 mixtures have an Attic-Ionic, Ionic, Attic or Koine component, and in 91 the other is Doric. The mechanism is the same whether the norm is Attic or the Koine, because they are phases of the same dialect. The exception, <Ref src="DVC" id="1025A+B" />, may not even be a mixture of dialects.</>)}</>],
            [tr("Una dirección casi constante", "An almost constant direction"), <>{tr(<>En los textos dóricos, lo jónico-ático se reduce a unos pocos rasgos que se repiten; en los jónico-áticos, lo dórico se limita a la fórmula, al nombre de los dioses y a algunas palabras de la consulta. {g("εἰ")}, {g("ἱερός")} y {g("οἱ")} son los primeros en introducirse, y {g("κα")} y el nombre de la diosa, a menudo con su artículo, los más resistentes, más incluso que la fórmula; el artículo femenino vacila, en cambio, ante las demás palabras.</>, <>In the Doric texts, the Attic-Ionic element is reduced to a few recurrent features; in the Attic-Ionic ones, the Doric element is limited to the formula, the name of the gods and some words of the inquiry. {g("εἰ")}, {g("ἱερός")} and {g("οἱ")} are the first to be introduced, and {g("κα")} and the name of the goddess, often with its article, the most resistant, even more so than the formula; the feminine article, by contrast, wavers before other words.</>)}</>],
            [tr("La mezcla pudo llegar con quienes visitaban el santuario", "The mixture may have arrived with those who visited the sanctuary"), <>{tr(<>Refleja el contacto con la norma jónico-ática en las comunidades de origen, como las colonias del Occidente, y en el propio Epiro, como muestran las consultas públicas de los caones (<Ref src="Lhôte" id="11" />) y de los heracleotas (<Ref src="Lhôte" id="6A" />). Una acomodación al dórico del personal habría dejado formas dóricas también en las consultas tesalias y beocias.</>, <>It reflects contact with the Attic-Ionic norm in the communities of origin, such as the colonies of the West, and in Epirus itself, as the public inquiries of the Chaonians (<Ref src="Lhôte" id="11" />) and of the Heracleots (<Ref src="Lhôte" id="6A" />) show. An accommodation to the Doric of the staff would have left Doric forms in the Thessalian and Boeotian inquiries too.</>)}</>],
            [tr("El santuario aporta lo más fijo de la consulta", "The sanctuary contributes the most fixed part of the inquiry"), <>{tr(<>La fórmula, el nombre de los dioses y algunas palabras de su vocabulario se reproducían sin adaptarlos, de modo que informan sobre las convenciones de la consulta antes que sobre la lengua del consultante. La mezcla no permite decidir si las formas ajenas son del consultante o de un redactor (cap. 9.1).</>, <>The formula, the name of the gods and some words of its vocabulary were reproduced without adaptation, so that they tell us about the conventions of the inquiry rather than about the language of the inquirer. The mixture does not allow us to decide whether the foreign forms belong to the inquirer or to a writer (ch. 9.1).</>)}</>],
          ]} />
        </Sec>
      </>}

      {tab === "anexo" && <>
        <SubNav color={MEZ_INK} value={anexo} onChange={setAnexo} items={tr([
          ["mezclas", "Las inscripciones con mezcla dialectal", `§7.1: ${ANEXO_MEZ.length} inscripciones`],
          ["otras", "Otras inscripciones citadas", `§7.2: ${OTRAS_MEZ.length} inscripciones`],
          ["biblio", "Las listas de Crespo y Giannakis", `${BIBLIO_MEZ.length} mezclas de esas listas frente a la clasificación de la tesis`],
        ], [
          ["mezclas", "The inscriptions with dialectal mixture", `§7.1: ${ANEXO_MEZ.length} inscriptions`],
          ["otras", "Other inscriptions cited", `§7.2: ${OTRAS_MEZ.length} inscriptions`],
          ["biblio", "The lists of Crespo and Giannakis", `${BIBLIO_MEZ.length} mixtures in those lists compared with the classification of the thesis`],
        ])} />
        {anexo === "mezclas" && <>
          <Sec title={tr("Las inscripciones con mezcla dialectal", "The inscriptions with dialectal mixture")}
            sub={tr("Como en el anexo §7.1 del capítulo, las que también son mezclas para Crespo y Giannakis (2019) y Giannakis (2024a) y las que no figuran en sus listas, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "As in appendix §7.1 of the chapter, those that are also mixtures for Crespo and Giannakis (2019) and Giannakis (2024a) and those that do not appear in their lists, with the text of the edition, the date and the certainty; each group expands when clicked")}>
            <Anexo rows={ANEXO_MEZ} color={MEZ_INK} tint={MEZ} grupo={(r) => GRUPO_CYG_MEZ[r[0]]} orden={ORDEN_CYG_MEZ} />
          </Sec>
          <Sec title={tr("Las inscripciones según los dialectos que se combinan", "The inscriptions by the dialects combined")}
            sub={tr("Agrupadas como en Crespo y Giannakis (2019) y Giannakis (2024a); cada grupo se despliega al pulsarlo", "Grouped as in Crespo and Giannakis (2019) and Giannakis (2024a); each group expands when clicked")}>
            <Anexo rows={ANEXO_MEZ} color={MEZ_INK} tint={MEZ} grupo={(r) => r[4].replace(/ \(fórmula\)$/, "")} />
          </Sec>
          <Sec title={tr("Las inscripciones según el tipo de mezcla", "The inscriptions by type of mixture")}
            sub={tr("Agrupadas por los tipos de §5 del capítulo, según la clase de elemento que se aparta del dialecto del texto o los dialectos que intervienen; cada grupo se despliega al pulsarlo", "Grouped by the types of §5 of the chapter, according to the kind of element that departs from the dialect of the text or the dialects involved; each group expands when clicked")}>
            <Anexo rows={ANEXO_MEZ} color={MEZ_INK} tint={MEZ} grupo={(r) => TIPO_MEZ[r[0]]} orden={ORDEN_TIPOS_MEZ} />
          </Sec>
        </>}
        {anexo === "otras" && (
          <Sec title={tr("Otras inscripciones citadas en el capítulo", "Other inscriptions cited in the chapter")}
            sub={tr("Como en el anexo §7.2, las que Crespo y Giannakis (2019) y Giannakis (2024a) tienen por mezclas y la tesis clasifica de otro modo (§4) y las demás, con su clasificación en la tesis; cada grupo se despliega al pulsarlo", "As in appendix §7.2, those that Crespo and Giannakis (2019) and Giannakis (2024a) regard as mixtures and the thesis classifies differently (§4), and the rest, with their classification in the thesis; each group expands when clicked")}>
            <Anexo rows={OTRAS_MEZ} color={MEZ_INK} tint={MEZ} grupo={(r) => GRUPO_OTRAS_MEZ[r[0]]} orden={ORDEN_OTRAS_MEZ} />
          </Sec>
        )}
        {anexo === "biblio" && <ComparacionBiblio />}
      </>}
    </ChapterLayout>
  );
}

// ══ Cap. 14: los dialectos minoritarios ════════════════════════════
const GRUPOS_MIN = {
  mac: {
    t: tr("Macedonio", "Macedonian"), dialectos: ["Macedonio"], apartados: "§3", texto: <>
      {tr(<>Dos consultas de la primera mitad del s. IV a.C., y en las dos el indicio decisivo es el nombre. En{" "}
      <Ref src="DVC" id="2493A" /> (principios del s. IV a.C.), Méndez Dosuna (2007g: 283-284) propuso el origen macedonio por exclusión
      y por los futuros ἔσσονται y ζώσοντι, que él mismo admitió después como posibles futuros dóricos encubiertos (2018a: 292); la
      adscripción descansa en Κεβάλιος, con la β por φ que los antiguos atribuían a los macedonios, unido a los rasgos que excluyen
      el jónico-ático. En{" "}
      <Ref src="DVC" id="94" /> (primer cuarto del s. IV a.C.) solo hay un nombre, Ἄλβειος, forma macedonia de Ἀλφειός. El hipocorístico
      Κέββας de <Ref src="DVC" id="480B" /> admite un origen macedonio o ilirio y queda sin clasificar. Las consultas de los macedonios
      de la segunda mitad del s. IV a.C. estarían escritas en koiné, y no pueden distinguirse.</>, <>Two inquiries from the first half of the 4th c. BC, and in both the decisive evidence is the name. In{" "}
      <Ref src="DVC" id="2493A" /> (early 4th c. BC), Méndez Dosuna (2007g: 283-284) proposed a Macedonian origin by exclusion and on
      the basis of the futures ἔσσονται and ζώσοντι, which he himself later accepted as possible disguised Doric futures (2018a: 292); the
      ascription rests on Κεβάλιος, with the β for φ that the ancients attributed to the Macedonians, together with the features that
      exclude Attic-Ionic. In <Ref src="DVC" id="94" /> (first quarter of the 4th c. BC) there is only a name, Ἄλβειος, the Macedonian form
      of Ἀλφειός. The hypocoristic Κέββας of <Ref src="DVC" id="480B" /> admits a Macedonian or an Illyrian origin and remains unclassified.
      The inquiries of Macedonians of the second half of the 4th c. BC would be written in the Koine and cannot be distinguished.</>)}
    </>,
  },
  pel: {
    t: tr("Dialectos del Peloponeso", "Dialects of the Peloponnese"), sub: tr("eleo, aqueo, laconio", "Elean, Achaean, Laconian"), dialectos: ["Aqueo", "Eleo"], apartados: "§4", texto: <>
      {tr(<>El aqueo no se distingue en textos breves de los demás dialectos dóricos, y el único criterio es el alfabeto, que, a diferencia
      del de la Élide, es fácil de reconocer: ningún otro reúne <i>iota</i> de tres trazos, <i>san</i> y <i>delta</i> redondeada, con la <i>gamma</i> recta de un
      solo trazo en las colonias. Cinco consultas lo unen a un rasgo no jónico-ático visible, como{" "}
      <Ref src="DVC" id="968A" /> (finales del s. VI a.C.), una de las más antiguas del corpus, y <Ref src="DVC" id="109A" />,{" "}
      <Ref src="DVC" id="2823B" /> y <Ref src="Lhôte" id="148" /> se cuentan solo por el alfabeto. Ninguna consulta conserva un rasgo eleo inequívoco: de las seis que los editores asignan al alfabeto de la
      Élide, cinco son no jónico-áticas y <Ref src="DVC" id="1993A" />, con rasgos contrarios al eleo, se cuenta en el dórico general;
      quedan dos eleas dudosas, la ζ por δ de [Ἱ]πόζαμο&lt;ς&gt; en <Ref src="DVC" id="4145B" />, quizá de la frontera entre Acaya y la
      Élide, y μαστείι en <Ref src="Lhôte" id="29" />, que admite una explicación dórica. Las propuestas laconias no se sostienen.</>, <>Achaean cannot be distinguished from the other Doric dialects in short texts, and the only criterion is the alphabet,
      which, unlike that of Elis, is easy to recognize: no other combines the three-stroke <i>iota</i>, <i>san</i> and rounded{" "}
      <i>delta</i>, with the straight single-stroke <i>gamma</i> in the colonies. Five inquiries combine it with a visible
      non-Attic-Ionic feature, such as <Ref src="DVC" id="968A" /> (late 6th c. BC), one of the earliest in the corpus, and{" "}
      <Ref src="DVC" id="109A" />, <Ref src="DVC" id="2823B" /> and <Ref src="Lhôte" id="148" /> are counted only by their
      alphabet. No inquiry preserves an unequivocal Elean feature: of the six that the editors assign to the alphabet of Elis, five
      are non-Attic-Ionic and <Ref src="DVC" id="1993A" />, with features contrary to Elean, is counted in General Doric; there remain
      two uncertain Elean inquiries, the ζ for δ of [Ἱ]πόζαμο&lt;ς&gt; in <Ref src="DVC" id="4145B" />, perhaps from the border between
      Achaea and Elis, and μαστείι in <Ref src="Lhôte" id="29" />, which admits a Doric explanation. The Laconian proposals do not
      hold.</>)}
    </>,
  },
  otr: {
    t: tr("Otros testimonios", "Other evidence"), sub: tr("rodio, secuencias no griegas y otras variedades", "Rhodian, non-Greek sequences and other varieties"), dialectos: ["Rodio", "Texto no griego"], apartados: "§5", texto: <>
      {tr(<>El rodio de <Ref src="Lhôte" id="89Aa" /> (s. IV a.C.), la consulta del comerciante que Lhôte (2006: 186-188) atribuyó a una
      colonia siciliana, depende del infinitivo ἔμειν, que Méndez Dosuna (2007b: 143) explica como una errata, aunque, tal como está
      escrito, conserva la desinencia -μειν. La grafía χρῆυνται, en{" "}
      <Ref src="DVC" id="172A" />, es de explicación discutida, y la consulta se cuenta entre las no jónico-áticas, como segura. La secuencia de{" "}
      <Ref src="DVC" id="27A" /> (principios del s. V a.C.) podría no ser griega. Es una posibilidad sugerente, pero, como no se conoce la lengua en que
      está escrita, la adscripción se cuenta como dudosa. La secuencia ΑΠΟΡΕΙΤΑΝ de <Ref src="DVC" id="3977A" />, una metátesis de ΑΠΕΙΡΟΤΑΝ,
      queda sin clasificar porque su lectura exige corregir la palabra, y tampoco obliga a pensar en otra lengua ΘΜ υἱγύα de <Ref src="DVC" id="2304A" />, una grafía anómala de ὑγίεια, que queda sin clasificar porque no conserva ningún rasgo dialectal. El corintio, el jónico oriental y el eubeo, que la distribución de la tesis prevé aquí, se estudian en el
      dórico general, en el jónico y en la mezcla, como la consulta del eretrio Ὀνήριμος (<Ref src="DVC" id="2217A" />).</>, <>The Rhodian of <Ref src="Lhôte" id="89Aa" /> (4th c. BC), the inquiry of the merchant whom Lhôte (2006: 186-188) ascribed
      to a Sicilian colony, depends on the infinitive ἔμειν, which Méndez Dosuna (2007b: 143) explains as a slip, although, as written,
      it preserves the ending -μειν. The spelling χρῆυνται in <Ref src="DVC" id="172A" /> has a disputed explanation, and the inquiry is
      counted among the non-Attic-Ionic ones, as secure. The sequence of <Ref src="DVC" id="27A" /> (early 5th c. BC) may not
      be Greek. This is an attractive possibility, but, since the language in which it is written is unknown, the ascription is counted as
      uncertain. The sequence ΑΠΟΡΕΙΤΑΝ of <Ref src="DVC" id="3977A" />, a metathesis of ΑΠΕΙΡΟΤΑΝ, remains unclassified because reading it
      requires correcting the word, and ΘΜ υἱγύα of <Ref src="DVC" id="2304A" />, an anomalous spelling of ὑγίεια, does not oblige us to
      think of another language either: it remains unclassified because it preserves no dialectal feature. Corinthian, East Ionic and
      Euboean, which the plan of the thesis places here, are studied in General Doric, in Ionic and in the mixture, like the inquiry
      of the Eretrian Ὀνήριμος (<Ref src="DVC" id="2217A" />).</>)}
    </>,
  },
};

// Las catorce inscripciones del capítulo, en el formato de los anexos ([clave, datación, texto, certeza, dialecto]).
const ANEXO_MIN = INSCRIPCIONES_MIN.map((d) => [d.id, d.date, d.text, d.certeza, d.dialecto]);
const ORDEN_MIN = ["Macedonio", "Eleo", "Aqueo", "Rodio", "Texto no griego"];

function Minoritarios({ switcher, subnav }) {
  const [tab, setTab] = useState("context");
  const [grupo, setGrupo] = useState("mac");
  const gr = GRUPOS_MIN[grupo];
  const ant = CHRONO_MIN.filter((d) => /s\. V\b|s\. VI|VI–V/.test(d.period) && !d.period.includes("V–IV")).reduce((a, d) => a + d.n, 0);
  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={MIN_INK} accent={[C.terra, MIN, C.blue, C.green]}
      title={tr(<><em style={{ fontWeight: 700, color: MIN_INK }}>Otros dialectos</em> en las laminillas oraculares de Dodona</>, <><em style={{ fontWeight: 700, color: MIN_INK }}>Other dialects</em> in the oracular lamellae of Dodona</>)}
      subtitle={tr("Macedonio, eleo, aqueo, rodio y secuencias no griegas · El alcance del oráculo más allá del Epiro", "Macedonian, Elean, Achaean, Rhodian and non-Greek sequences · The reach of the oracle beyond Epirus")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_MIN)} sub={tr("ss. VI–IV a.C.", "6th–4th c. BC")} accent={MIN_INK} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_MIN)}%`, `${pct(TOTAL_MIN)}%`)} sub={tr(`${TOTAL_MIN} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_MIN} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Dudosas o de solo nombre", "Uncertain or name only")} value={tr(`${pct(dudosas(CERTEZA_MIN), TOTAL_MIN)}%`, `${pct(dudosas(CERTEZA_MIN), TOTAL_MIN)}%`)} sub={tr("la proporción más alta de la tesis", "the highest proportion in the thesis")} accent={ORO} />
        <Stat label={tr("Anteriores al 400 a.C.", "Earlier than 400 BC")} value={String(ant)} sub={tr(`de ${TOTAL_MIN}`, `of ${TOTAL_MIN}`)} accent={C.blue} />
      </>}
      tabs={tr([
        { id: "context", l: "Otros dialectos", i: "📜" },
        { id: "profile", l: "Perfil dialectal", i: "Α" },
        { id: "grupos", l: "Dialectos y consultas", i: "Ω" },
        { id: "anexo", l: "Las inscripciones", i: "Ψ" },
      ], [
        { id: "context", l: "Other dialects", i: "📜" },
        { id: "profile", l: "Dialect profile", i: "Α" },
        { id: "grupos", l: "Dialects and inquiries", i: "Ω" },
        { id: "anexo", l: "The inscriptions", i: "Ψ" },
      ])} tab={tab} onTab={setTab}>

      {tab === "context" && <>
        <Sec title={tr("Consultantes de regiones alejadas del santuario", "Inquirers from regions far from the sanctuary")} sub={tr("Variedades representadas por uno o dos textos", "Varieties represented by one or two texts")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={BIG}>
              {tr(<>Catorce inscripciones no pertenecen al jónico-ático, ni al dórico de las colonias corintias y del Noroeste, ni al tesalio o al
              beocio: se reparten entre el aqueo, con ocho, el eleo y el macedonio, con dos cada uno, y el rodio, con una, y se cuenta con ellas
              una inscripción que no parece escrita en griego. Lhôte (2006) reconoció una consulta rodia, otra en alfabeto aqueo de la Magna
              Grecia y un texto que relacionó con el norpiceno, y dibujó un área de influencia del oráculo de la que quedaban fuera el
              Peloponeso y Macedonia; Méndez Dosuna (2018a: 266-272) observa que la nueva edición apenas ha alterado ese mapa, aunque ha aportado
              candidatos macedonios, uno eretrio, formas relacionadas con el eleo y textos en alfabeto aqueo que Johnston (2021: 114) atribuye a
              aqueos de Acaya o de sus colonias.</>, <>Fourteen inscriptions belong neither to Attic-Ionic nor to the Doric of the Corinthian colonies and the Northwest, nor to
              Thessalian or Boeotian: they are distributed between Achaean, with eight, Elean and Macedonian, with two each, and Rhodian,
              with one, and an inscription that does not seem to be written in Greek is counted with them. Lhôte (2006) recognized a
              Rhodian inquiry, another in the Achaean alphabet of Magna Graecia and a text that he related to North Picene, and drew an
              area of influence of the oracle from which the Peloponnese and Macedonia were excluded; Méndez Dosuna (2018a: 266-272)
              observes that the new edition has hardly altered that map, although it has provided Macedonian candidates, an Eretrian one,
              forms related to Elean and texts in the Achaean alphabet that Johnston (2021: 114) ascribes to Achaeans from Achaea or its
              colonies.</>)}
            </p>
          </Card>
        </Sec>
      </>}

      {tab === "profile" && <>
        <Sec title={tr("Otros dialectos en el corpus de Dodona", "Other dialects in the Dodona corpus")}>
          <Cifras total={TOTAL_MIN} cert={CERTEZA_MIN} color={MIN_INK} nombre="solo nombre o alfabeto" />
          <Card>
            <p style={PROSE}>
              {tr(<>En todas la adscripción descansa en indicios que no bastan por sí solos, como una forma aislada de explicación discutida, un antropónimo o el alfabeto. Ninguna es segura: la que más se acerca,{" "}
              <Ref src="DVC" id="27A" />, lo es solo en sentido negativo (que la secuencia no sea griega es una posibilidad sugerente, pero no se conoce la lengua
              en que está escrita) y se cuenta como dudosa; de las otras nueve dudosas, seis unen un indicio de procedencia, el alfabeto aqueo
              o el antropónimo con la β macedonia de <Ref src="DVC" id="2493A" />, a un rasgo no jónico-ático visible, y tres descansan en una
              forma aislada de interpretación discutida.</>, <>In all of them the ascription rests on indications that are not sufficient on their own, such as an isolated form with a
              disputed explanation, a personal name or the alphabet. None is secure: the one that comes closest,{" "}
              <Ref src="DVC" id="27A" />, is so only in a negative sense (that the sequence is not Greek is an attractive possibility, but
              the language in which it is written is unknown) and is counted as uncertain; of the other nine uncertain ones, six combine an
              indication of provenance, the Achaean alphabet or the personal name with the Macedonian β of <Ref src="DVC" id="2493A" />,
              with a visible non-Attic-Ionic feature, and three rest on an isolated form of disputed interpretation.</>)}
            </p>
          </Card>
        </Sec>
        <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas atribuidas a estos dialectos que se cuentan en otros grupos", "Grounds for the ascription, degree of certainty and inquiries ascribed to these dialects that are counted in other groups")}>
          <AdscripcionTable data={ADSCRIPCION_MIN} color={MIN_INK} />
        </Sec>
        <Sec title={tr("Dialectos del grupo", "Dialects of the group")}>
          <PorCerteza data={DIALECTOS_MIN} color={MIN} left={150} />
        </Sec>
        <Sec title={tr("Otros dialectos en contexto", "Other dialects in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona; estos dialectos figuran como “Otros”", "Dialect macro-groups of the Dodona corpus; these dialects appear as “Other”")}>
          <Bars horizontal data={MACROGRUPOS} highlight="Otros" height={300} left={200} />
        </Sec>
        <Sec title={tr("Distribución cronológica", "Chronological distribution")} sub={tr("Las que se identifican por el alfabeto son anteriores al 400 a.C.; las del s. IV a.C., por formas o antropónimos", "Those identified by their alphabet are earlier than 400 BC; those of the 4th c. BC, by forms or personal names")}>
          <Bars data={crono(CHRONO_MIN)} indexBy="period" keys={["n"]} height={260} rotate={-35} />
        </Sec>
        <Sec title={tr("Temática", "Subject matter")} sub={tr("Consultas privadas sobre la vida cotidiana; ninguna procede de una comunidad", "Private inquiries about everyday life; none comes from a community")}>
          <Temas data={THEMES_MIN} color={MIN} height={240} />
        </Sec>
      </>}

      {tab === "grupos" && <>
        <SubNav color={MIN_INK} value={grupo} onChange={setGrupo} items={Object.entries(GRUPOS_MIN).map(([id, x]) => [id, x.t,
          `${x.sub ? `${x.sub} · ` : ""}${INSCRIPCIONES_MIN.filter((d) => x.dialectos.includes(d.dialecto)).length} ${tr("inscripciones", "inscriptions")}`])} />
        <Sec title={gr.t}>
          <Card><p style={PROSE}>{gr.texto}</p></Card>
        </Sec>
        <Sec title={tr("Los apartados del capítulo", "The sections of the chapter")} sub={tr("Cada uno se despliega al pulsarlo", "Each one expands when clicked")}>
          <Secciones items={APARTADOS_MIN.filter((x) => x.sec === gr.apartados || x.sec.startsWith(`${gr.apartados}.`))} color={MIN_INK} />
        </Sec>
        <Sec title={tr("Inscripciones", "Inscriptions")} sub={tr("Texto de la edición y clasificación de la tesis", "Text of the edition and classification of the thesis")}>
          <div style={{ display: "grid", gap: 10 }}>
            {INSCRIPCIONES_MIN.filter((d) => gr.dialectos.includes(d.dialecto)).map((d) => <InscripcionCard key={d.id} d={{ ...d, etq: d.dialecto.toLowerCase() }} color={MIN_INK} />)}
          </div>
        </Sec>
      </>}

      {tab === "anexo" && (
        <Sec title={tr("Las inscripciones de otros dialectos", "The inscriptions of other dialects")} sub={tr("Agrupadas por dialecto, con el texto de la edición, la datación y la certeza; cada grupo se despliega al pulsarlo", "Grouped by dialect, with the text of the edition, the date and the certainty; each group expands when clicked")}>
          <Anexo rows={ANEXO_MIN} color={MIN_INK} tint={MIN} grupo={(r) => r[4]} orden={ORDEN_MIN} />
        </Sec>
      )}
    </ChapterLayout>
  );
}

// Título de tarjeta con número opcional, para que se distinga del texto.
const Titulo = ({ n, children }) => (
  <h3 style={{ margin: "0 0 12px", padding: "7px 14px", borderRadius: 6, background: C.thHead, boxShadow: `inset 5px 0 0 ${NJA_INK}`,
    fontFamily: "var(--fh)", fontSize: 18, fontWeight: 700, color: C.heading }}>
    {n && `${n}. `}{children}
  </h3>
);

const PalabrasNJA = () => (
  <figure style={{ margin: "14px 0 0" }}>
    <figcaption style={{ fontSize: 12, color: C.muted }}>
      {tr(<>Palabras conservadas por inscripción en cada grupo dialectal: media y, al pasar el cursor, mediana (n = {miles(PALABRAS_NJA.reduce((a, d) => a + d.n, 0))} inscripciones)</>, <>Preserved words per inscription in each dialectal group: mean and, on hovering, median (n = {miles(PALABRAS_NJA.reduce((a, d) => a + d.n, 0))} inscriptions)</>)}
    </figcaption>
    <Bars horizontal height={420} left={210} unit={tr("palabras de media", "words (mean)")} highlight={PALABRAS_NJA.find((d) => d.clave === "noJonAt").name}
      format={(v) => decimal(v)}
      data={PALABRAS_NJA.map((d) => ({ ...d, color: d.clave === "noJonAt" ? NJA_INK : fade(DIALECT_COLORS[d.clave] || "#c9c1b0", 0.45) }))}
      tooltip={(bar) => <ChartTip label={bar.indexValue} value={decimal(bar.value)} color={bar.data.clave === "noJonAt" ? NJA_INK : C.muted}
        unit={tr("palabras de media", "words (mean)")} extra={`${tr("Mediana", "Median")}: ${decimal(bar.data.mediana)}`} />} />
    <p style={{ fontSize: 11, color: C.dim, margin: "6px 0 0" }}>
      {tr(<>Son palabras conservadas las de dos o más letras que se leen enteras en la laminilla, sin letras restituidas, corregidas ni inseguras; no se cuentan las que el editor restituye por completo ni las secuencias sin descifrar.</>, <>Preserved words are those of two or more letters that can be read in full on the lamella, without restored, corrected or uncertain letters; words entirely restored by the editor and undeciphered sequences are not counted.</>)}
    </p>
  </figure>
);

// ══ Cap. 15: las inscripciones no jónico-áticas ════════════════════
// El anexo (880 textos, unos 150 kB) solo se carga al abrir la pestaña.
const cargarAnexoNJA = () => import("../data/anexoNoJonAt.json");

function NoJonAt({ switcher, subnav }) {
  const [tab, setTab] = useState("intro");
  const [sub, setSub] = useState("cifras");
  const s4 = CHRONO_NJA.filter((d) => d.period.includes("s. IV") && !d.period.includes("–")).reduce((a, d) => a + d.n, 0);
  return (
    <ChapterLayout switcher={switcher} subnav={subnav} color={NJA_INK} accent={[C.terra, NJA, C.blue, C.green]}
      title={tr(<>Las inscripciones <em style={{ fontWeight: 700, color: NJA_INK }}>no jónico-áticas</em> en las laminillas oraculares de Dodona</>, <>The <em style={{ fontWeight: 700, color: NJA_INK }}>non-Attic-Ionic</em> inscriptions in the oracular lamellae of Dodona</>)}
      subtitle={tr("Un rasgo ajeno al jónico-ático y a la koiné, pero ninguno que permita atribuirlas a un dialecto concreto", "A feature alien to Attic-Ionic and the Koine, but none that allows them to be ascribed to a particular dialect")}
      stats={<>
        <Stat label={tr("Inscripciones", "Inscriptions")} value={String(TOTAL_NJA)} sub={tr("ss. VI–II a.C.", "6th–2nd c. BC")} accent={NJA_INK} />
        <Stat label={tr("Corpus dialectal", "Dialect corpus")} value={tr(`${pct(TOTAL_NJA)}%`, `${pct(TOTAL_NJA)}%`)} sub={tr(`${TOTAL_NJA} de ${miles(TOTAL_CORPUS)}`, `${TOTAL_NJA} of ${miles(TOTAL_CORPUS)}`)} accent={C.terra} />
        <Stat label={tr("Seguras", "Secure")} value={tr(`${pct(CERTEZA_NJA.seguras, TOTAL_NJA)}%`, `${pct(CERTEZA_NJA.seguras, TOTAL_NJA)}%`)} sub={tr("excluyen el jónico-ático", "exclude Attic-Ionic")} accent={C.blue} />
        <Stat label={tr("Dórico probable", "Probable Doric")} value="355-521" sub={tr("con el dórico demostrado (288)", "including the demonstrated Doric (288)")} accent={DIALECT_COLORS.dorico} />
      </>}
      tabs={tr([
        { id: "intro", l: "Introducción", i: "📜" },
        { id: "context", l: "Por qué hay tantas", i: "?" },
        { id: "profile", l: "Perfil dialectal", i: "ᾱ" },
        { id: "anexo", l: "Las inscripciones", i: "Ω" },
      ], [
        { id: "intro", l: "Introduction", i: "📜" },
        { id: "context", l: "Why so many", i: "?" },
        { id: "profile", l: "Dialect profile", i: "ᾱ" },
        { id: "anexo", l: "The inscriptions", i: "Ω" },
      ])} tab={tab} onTab={setTab}>

      {tab === "intro" && <>
        <Sec title={tr("Un grupo definido por un criterio negativo", "A group defined by a negative criterion")} sub={tr("El grupo más numeroso del corpus, que no es un dialecto", "The largest group in the corpus, which is not a dialect")}>
          <Card style={{ padding: "18px 22px" }}>
            <p style={BIG}>{renderDesc(POR_QUE_NJA[0].paras[0])}</p>
          </Card>
          <Card accent={DIALECT_COLORS.dorico} style={{ marginTop: 14 }}>
            <Titulo>{tr("El dórico en sentido amplio", "Doric in a broad sense")}</Titulo>
            <p style={PROSE}>{tr(<>Crespo y Giannakis (2019: 48), Giannakis (2024a: 43) y Méndez Dosuna (2018b: 34; 2024: §4.1) atribuyen al dórico la mayor parte de las laminillas, pero se trata de un dórico en sentido amplio. Méndez Dosuna (2018b: 36-37) lo reconoce por catorce rasgos, como la ᾱ de τύχα, αἰ o κα, de los que, salvo el futuro dórico, ninguno es exclusivo del griego occidental, y Crespo y Giannakis (2019: 49) cuentan como dóricas también las consultas breves cuya variedad no puede determinarse.</>, <>Crespo and Giannakis (2019: 48), Giannakis (2024a: 43) and Méndez Dosuna (2018b: 34; 2024: §4.1) ascribe most of the lamellae to Doric, but this is Doric in a broad sense. Méndez Dosuna (2018b: 36-37) recognizes it by fourteen features, such as the ᾱ of τύχα, αἰ or κα, of which, apart from the Doric future, none is exclusive to West Greek, and Crespo and Giannakis (2019: 49) also count as Doric the short inquiries whose variety cannot be determined.</>)}</p>
          </Card>
        </Sec>
        <Sec title={tr("Las inscripciones no jónico-áticas en contexto", "The non-Attic-Ionic inscriptions in context")} sub={tr("Macrogrupos dialectales del corpus de Dodona", "Dialect macro-groups of the Dodona corpus")}>
          <Bars horizontal data={MACROGRUPOS} highlight="No jónico-ático (sin precisar)" height={300} left={200} />
        </Sec>
      </>}

      {tab === "context" && <>
        <Sec title={tr("Por qué hay tantas inscripciones no jónico-áticas", "Why there are so many non-Attic-Ionic inscriptions")}>
          {[
            [tr("El criterio de adscripción", "The criterion of ascription"), <>{tr(<>Esta tesis solo atribuye al dórico las consultas con un rasgo que excluya el resto de dialectos y exige, además, que sea visible y de lectura segura. Por eso muchas de las que Crespo, Giannakis y Méndez Dosuna tienen por dóricas se cuentan aquí entre las no jónico-áticas, y las consultas cuyo único rasgo depende de letras restituidas, como πέρ ante una laguna que puede ocultar περί, quedan sin clasificar.</>, <>This thesis ascribes to Doric only the inquiries with a feature that excludes all other dialects, and requires, moreover, that it be visible and securely read. That is why many of those that Crespo, Giannakis and Méndez Dosuna regard as Doric are counted here among the non-Attic-Ionic ones, and the inquiries whose only feature depends on restored letters, such as πέρ before a lacuna that may conceal περί, remain unclassified.</>)}</>],
            [tr("El estado de los textos", "The state of the texts"), <>{tr(<>Con una media de 3,0 palabras conservadas enteras por inscripción y una mediana de dos, solo superan a las inscripciones sin clasificar (0,6) y quedan por debajo de todos los grupos dialectales, desde el jónico-ático y la koiné (4,0) y el dórico general (4,8) hasta la mezcla (7,0), el dórico noroccidental (7,6) y la <i>Doris severior</i> (11,0). Una invocación como Ζεῦ Νᾶε καὶ Διώνα (<Ref src="DVC" id="81B" />, mediados del s. IV a.C.) o una pregunta reducida a κα [- - -] (<Ref src="DVC" id="2888B" />, segunda mitad del s. V a.C.) excluyen el jónico-ático, pero no ofrecen ningún otro dato.</>, <>With an average of 3.0 fully preserved words per inscription and a median of two, they surpass only the unclassified inscriptions (0.6) and fall below all the dialectal groups, from Attic-Ionic and the Koine (4.0) and General Doric (4.8) to the mixture (7.0), Northwest Doric (7.6) and <i>Doris severior</i> (11.0). An invocation such as Ζεῦ Νᾶε καὶ Διώνα (<Ref src="DVC" id="81B" />, mid-4th c. BC) or a question reduced to κα [- - -] (<Ref src="DVC" id="2888B" />, second half of the 5th c. BC) excludes Attic-Ionic but offers no other information.</>)}</>],
            [tr("La naturaleza de los rasgos", "The nature of the features"), <>{tr(<>Los más frecuentes son conservaciones que el jónico-ático perdió y que comparten los demás dialectos, las mismas que Méndez Dosuna (2018b: 36-37) toma como indicios del dórico: 695 inscripciones (el 79,0%) presentan al menos uno de los rasgos que enumera el autor. En 643 (el 73,1%) hay un único tipo de rasgo, y las fórmulas aportan buena parte de ellos, pues en 123 (el 14,0%) τύχα, ἀγαθά o Διώνα son los únicos rasgos visibles.</>, <>The most frequent are retentions that Attic-Ionic lost and that the other dialects share, the same ones that Méndez Dosuna (2018b: 36-37) takes as indications of Doric: 695 inscriptions (79.0%) show at least one of the features listed there. In 643 (73.1%) there is a single type of feature, and the formulae provide a good part of them, since in 123 (14.0%) τύχα, ἀγαθά or Διώνα are the only visible features.</>)}</>],
          ].map(([t, d], i) => (
            <Card key={t} accent={NJA} style={{ marginBottom: 16, padding: "18px 22px" }}>
              <Titulo n={i + 1}>{t}</Titulo>
              <p style={PROSE}>{d}</p>
              {i === 1 && <PalabrasNJA />}
            </Card>
          ))}
          <Card>
            <p style={PROSE}>{tr(<>La categoría no contradice que el dórico predomine en el corpus: separa lo que puede demostrarse de lo que solo resulta probable.</>, <>The category does not contradict the predominance of Doric in the corpus: it separates what can be demonstrated from what is only probable.</>)}</p>
          </Card>
          <div style={{ marginTop: 12 }}>
            <Secciones color={NJA_INK} items={[{ ...POR_QUE_NJA[0], name: tr("Por qué hay tantas: el texto del capítulo", "Why so many: the text of the chapter"), paras: POR_QUE_NJA[0].paras.slice(1) }]} />
          </div>
        </Sec>
      </>}

      {tab === "profile" && <>
        <SubNav color={NJA_INK} value={sub} onChange={setSub} items={tr([
          ["cifras", "Las inscripciones no jónico-áticas en números", "adscripción, cronología, temática y alfabeto"],
          ["rasgos", "Rasgos no jónico-áticos", `${RASGOS_NJA.length} rasgos y su ámbito dialectal`],
          ["compatibles", "Los dialectos compatibles", "cruce de los rasgos de cada inscripción"],
        ], [
          ["cifras", "The non-Attic-Ionic inscriptions in numbers", "ascription, chronology, subject matter and alphabet"],
          ["rasgos", "Non-Attic-Ionic features", `${RASGOS_NJA.length} features and their dialect range`],
          ["compatibles", "Compatible dialects", "cross-tabulation of the features of each inscription"],
        ])} />
        {sub === "cifras" && <>
          <Sec title={tr("Las inscripciones no jónico-áticas en el corpus de Dodona", "The non-Attic-Ionic inscriptions in the Dodona corpus")}>
            <Cifras total={TOTAL_NJA} cert={CERTEZA_NJA} color={NJA_INK} />
            <Card>
              <p style={PROSE}>
                {tr(<>La seguridad se refiere a la exclusión del jónico-ático, no a la adscripción a un dialecto concreto. En las dudosas, la letra
                diagnóstica es insegura, la forma admite otra lectura, como ΑΥΤΑΙ en <Ref src="DVC" id="1630A" /> (primera mitad del
                s. V a.C.), que puede ser αὐτᾶι o αὐταί, carece de un contexto legible, como ἄλλαν en <Ref src="DVC" id="1562A" /> (segunda
                mitad del s. V a.C.), o tiene letras restituidas; las dos de solo nombre, <Ref src="DVC" id="9A" /> y <Ref src="DVC" id="256A" />, descansan en Ἐθνιάδας y Τ̣ιμολαΐδας.</>, <>Certainty refers to the exclusion of Attic-Ionic, not to the ascription to a particular dialect. In the uncertain ones,
                the diagnostic letter is uncertain, the form admits another reading, such as ΑΥΤΑΙ in <Ref src="DVC" id="1630A" /> (first
                half of the 5th c. BC), which may be αὐτᾶι or αὐταί, lacks a legible context, such as ἄλλαν in <Ref src="DVC" id="1562A" />{" "}
                (second half of the 5th c. BC), or has restored letters; the two of name only, <Ref src="DVC" id="9A" /> and{" "}
                <Ref src="DVC" id="256A" />, rest on Ἐθνιάδας and Τ̣ιμολαΐδας.</>)}
              </p>
            </Card>
          </Sec>
          <Sec title={tr("Adscripción de las consultas", "Ascription of the inquiries")} sub={tr("Bases de la adscripción, grado de certeza y consultas excluidas del grupo", "Grounds for the ascription, degree of certainty and inquiries excluded from the group")}>
            <AdscripcionTable data={ADSCRIPCION_NJA} color={NJA_INK} />
          </Sec>
          <Sec title={tr("Distribución cronológica", "Chronological distribution")} sub={tr(`El s. IV a.C. reúne ${s4} inscripciones; el peso del s. V a.C., con textos más breves, es algo menor que en el dórico general`, `The 4th c. BC accounts for ${s4} inscriptions; the weight of the 5th c. BC, with shorter texts, is somewhat smaller than in General Doric`)}>
            <Bars data={crono(CHRONO_NJA)} indexBy="period" keys={["n"]} height={300} rotate={-35} />
          </Sec>
          <Sec title={tr("Temática de las consultas", "Subject matter of the inquiries")} sub={tr("Casi un tercio no puede clasificarse por su contenido, reflejo del estado de los textos", "Almost a third cannot be classified by content, a reflection of the state of the texts")}>
            <Temas data={THEMES_NJA} color={NJA_INK} height={330} />
          </Sec>
          <Sec title={tr("Alfabeto", "Alphabet")} note={tr("Las consultas en alfabeto corintio o con el signo Ͱ para la aspiración se cuentan en el dórico general si presentan un rasgo no jónico-ático visible, y las de alfabeto aqueo, entre las aqueas; la relación entre alfabeto y dialecto no es automática.", "Inquiries in the Corinthian alphabet or with the sign Ͱ for aspiration are counted in General Doric if they show a visible non-Attic-Ionic feature, and those in the Achaean alphabet among the Achaean ones; the relationship between alphabet and dialect is not automatic.")}>
            <DonutLegend data={ALF_NJA_PIE} height={240} valueColor={NJA_INK} />
          </Sec>
        </>}
        {sub === "rasgos" && (
          <Sec title={tr("Rasgos no jónico-áticos visibles en el grupo", "Visible non-Attic-Ionic features in the group")} sub={tr(`Ámbito dialectal de cada rasgo y su documentación en las ${TOTAL_NJA} inscripciones`, `Dialect range of each feature and its documentation in the ${TOTAL_NJA} inscriptions`)}
            note={tr("El ámbito de περ' se discute en el capítulo. En los ejemplos, el número remite a I.Dodone DVC salvo indicación. Una inscripción puede figurar en varias filas, a diferencia de la tabla de dialectos compatibles (subpestaña siguiente), en la que cada inscripción figura en una sola.", "The range of περ' is discussed in the chapter. In the examples, the number refers to I.Dodone DVC unless otherwise indicated. An inscription may appear in several rows, unlike the table of compatible dialects (next subtab), in which each inscription appears in only one.")}>
            <Table color={NJA_INK} rowHeader={0} head={tr(["Rasgo", "Ámbito dialectal", "Ejemplos", "Inscripciones"], ["Feature", "Dialect range", "Examples", "Inscriptions"])}
              rows={RASGOS_NJA.map((r) => [
                <span style={{ fontFamily: "var(--fh)" }}>{renderGreekText(r.rasgo)}</span>,
                <span style={{ color: C.muted }}>{T(r.ambito)}</span>, g(r.ejemplos),
                <span><b style={{ color: NJA_INK }}>{r.n}</b> <span style={{ color: C.dim, fontSize: 11 }}>({pct(r.n, TOTAL_NJA)}{tr("%", "%")})</span></span>,
              ])} />
            <div style={{ marginTop: 14 }}><Secciones items={RASGOS_TXT_NJA} color={NJA_INK} /></div>
          </Sec>
        )}
        {sub === "compatibles" && <>
          <Sec title={tr("Dialectos compatibles con los rasgos de cada inscripción", "Dialects compatible with the features of each inscription")} sub={tr("Cruce de la distribución dialectal de todos los rasgos visibles de cada consulta", "Cross-tabulation of the dialect distribution of all the visible features of each inquiry")}
            note={tr(`Se consideran los dialectos con presencia segura en el corpus o en su entorno: el dórico en todas sus variedades, el beocio, el tesalio (la Histiótide aparte, por κα), el lesbio y el arcadio-chipriota. Cada inscripción figura en una sola fila, la que resulta de cruzar los ámbitos de todos sus rasgos. Por eso, de las ${ALFA_COMPAT_NJA.total} inscripciones con ᾱ de la subpestaña anterior, solo ${ALFA_COMPAT_NJA.filas[0].n} quedan en la primera fila (${ALFA_COMPAT_NJA.sola} en que la ᾱ es el único rasgo y ${ALFA_COMPAT_NJA.conPer} en que la acompaña περί elidido, a las que se suman ${ALFA_COMPAT_NJA.soloPer} con solo περί elidido). Las ${ALFA_COMPAT_NJA.total - ALFA_COMPAT_NJA.filas[0].n} restantes tienen además otro rasgo más restrictivo, como κα o πέρ, y figuran en la fila de ese rasgo.`, `The dialects considered are those securely present in the corpus or in its surroundings: Doric in all its varieties, Boeotian, Thessalian (Histiaeotis apart, because of κα), Lesbian and Arcado-Cypriot. Each inscription appears in a single row, the one resulting from crossing the ranges of all its features. That is why, of the ${ALFA_COMPAT_NJA.total} inscriptions with ᾱ in the previous subtab, only ${ALFA_COMPAT_NJA.filas[0].n} remain in the first row (${ALFA_COMPAT_NJA.sola} in which ᾱ is the only feature and ${ALFA_COMPAT_NJA.conPer} in which it is accompanied by elided περί, to which are added ${ALFA_COMPAT_NJA.soloPer} with only elided περί). The remaining ${ALFA_COMPAT_NJA.total - ALFA_COMPAT_NJA.filas[0].n} also have another, more restrictive feature, such as κα or πέρ, and appear in the row of that feature.`)}>
            <Bars horizontal data={COMPATIBLES_NJA.map((d) => ({ name: d.dialectos, value: d.n, color: NJA }))} height={440} left={280} />
          </Sec>
          <Sec title={tr("Rasgos que determinan cada grupo", "Features that determine each group")}>
            <Table color={NJA_INK} rowHeader={0} head={tr(["Dialectos compatibles", "Rasgos que lo determinan", "Inscripciones"], ["Compatible dialects", "Features that determine it", "Inscriptions"])}
              rows={COMPATIBLES_NJA.map((d) => [T(d.dialectos), g(d.rasgos),
                <span><b style={{ color: NJA_INK }}>{d.n}</b> <span style={{ color: C.dim, fontSize: 11 }}>({pct(d.n, TOTAL_NJA)}{tr("%", "%")})</span></span>])} />
            <Card style={{ marginTop: 14 }}>
              <p style={PROSE}>
                {tr(<>La mayor parte del grupo procede con toda verosimilitud de consultantes dorios, pero solo una parte puede delimitarse con
                argumentos lingüísticos: 67 inscripciones excluyen todo el tesalio y el lesbio y apuntan al dórico o al beocio, y otras 166, con
                κα, solo dejan abierta además la Histiótide. Por eso el dórico probable no admite una cifra única: a las 288 del dórico demostrado
                pueden sumarse esas 67 y, con más reservas, las 166, de modo que se sitúa entre 355 y 521 inscripciones. Las cuatro en que πέρ
                aparece junto a κα, como <Ref src="DVC" id="315A" /> (s. V a.C.) o <Ref src="DVC" id="2667A" /> (mediados del s. V a.C.), son
                compatibles con el dórico, pero también con el tesalio de Histiótide. Las 95 que solo presentan πέρ pueden ser, en buena
                parte, tesalias: en el corpus clasificado, πέρ aparece en quince de las diecinueve consultas tesalias que conservan entera la preposición
                y solo en siete de las cuarenta dóricas.</>, <>Most of the group in all likelihood comes from Dorian inquirers, but only part of it can be delimited with linguistic
                arguments: 67 inscriptions exclude all Thessalian and Lesbian and point to Doric or Boeotian, and another 166, with κα,
                leave open only Histiaeotis in addition. That is why probable Doric does not admit a single figure: to the 288 of
                demonstrated Doric can be added those 67 and, with more reservations, the 166, so that it lies between 355 and 521
                inscriptions. The four in which πέρ appears alongside κα, such as <Ref src="DVC" id="315A" /> (5th c. BC) or{" "}
                <Ref src="DVC" id="2667A" /> (mid-5th c. BC), are compatible with Doric, but also with the Thessalian of Histiaeotis.
                The 95 that show only πέρ may be, in large part, Thessalian: in the classified corpus, πέρ appears in fifteen of the
                nineteen Thessalian inquiries that preserve the whole preposition and in only seven of the forty Doric ones.</>)}
              </p>
            </Card>
            <div style={{ marginTop: 14 }}><Secciones items={COMPATIBLES_TXT_NJA} color={NJA_INK} /></div>
          </Sec>
        </>}
      </>}

      {tab === "anexo" && <>
        <Sec title={tr("Las inscripciones no jónico-áticas", "The non-Attic-Ionic inscriptions")} sub={tr("Agrupadas por siglos, con el texto de la edición, la datación y la certeza (en las dudosas, el motivo); cada grupo se despliega al pulsarlo", "Grouped by century, with the text of the edition, the date and the certainty (for the uncertain ones, the reason); each group expands when clicked")}>
          <Anexo load={cargarAnexoNJA} color={NJA_INK} tint={NJA} />
        </Sec>
        <Sec title={tr("Las inscripciones según los dialectos compatibles", "The inscriptions by compatible dialects")}
          sub={tr("Agrupadas por las filas de la tabla de dialectos compatibles (§4 del capítulo): cada inscripción figura en la que resulta de cruzar los ámbitos de todos sus rasgos visibles; cada grupo se despliega al pulsarlo", "Grouped by the rows of the table of compatible dialects (§4 of the chapter): each inscription appears in the row resulting from crossing the ranges of all its visible features; each group expands when clicked")}>
          <Anexo load={cargarAnexoNJA} color={NJA_INK} tint={NJA} grupo={(r) => COMPATIBLES_NJA[r[6]].dialectos}
            orden={COMPATIBLES_NJA.map((d) => d.dialectos)} />
        </Sec>
      </>}
    </ChapterLayout>
  );
}

export default function Frontera({ switcher }) {
  const [sub, setSub] = useState("minoritarios");
  const subnav = <SectionNav label={tr("Otros dialectos e inscripciones no jónico-áticas", "Other dialects and non-Attic-Ionic inscriptions")} items={SUBSECCIONES} value={sub}
    onChange={setSub} tint={NJA} />;
  const View = sub === "nja" ? NoJonAt : Minoritarios;
  return <View switcher={switcher} subnav={subnav} />;
}
