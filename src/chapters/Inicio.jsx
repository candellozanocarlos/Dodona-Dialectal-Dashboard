// Pantalla de inicio: presenta el atlas, su relación con la tesis y lo que contiene. Tres animaciones: una laminilla que
// se despliega y se graba letra a letra hasta mostrar sus rasgos dialectales, el mapa de los lugares que nombran las
// consultas y las cifras del corpus. Con prefers-reduced-motion todo aparece en su estado final (index.css, “Inicio”).
import { useEffect, useRef, useState } from "react";
import { C, DIALECT_COLORS, fade } from "../theme.js";
import { MACROGRUPOS, TOTAL_CORPUS, TOTAL_DOR, TOTAL_DOR_NO, TOTAL_SEV, TOTAL_TES, TOTAL_BEOC, miles } from "../data/corpus.js";
import { TOTAL_INSCRIPCIONES } from "../data/introduccion.js";
import { getInscription, renderDesc } from "../lib/text.jsx";
import { Ref } from "../components/Inscriptions.jsx";
import { CambioIdioma, Pie } from "../components/ui.jsx";
import { LAMINILLA as LAM } from "../data/laminilla.js";
import { JAK_LAND_PATH } from "../components/maps/coastlines.js";
import { makeProj, star } from "../components/maps/geo.js";
import { AUTOR, DOI, INSTITUCION, TESIS, TITULO_SITIO } from "../sitio.js";
import { EN, T, tr } from "../i18n/index.js";
import "./inicio.css";

const ORO = C.gold;
const DOR = DIALECT_COLORS.dorico;
const macro = (n) => MACROGRUPOS.find((m) => m.name === n).value;

// Aparece (añade la clase "visto") cuando el elemento entra en la ventana; sin IntersectionObserver, al momento.
function useVisto(margen = "0px") {
  const ref = useRef(null);
  const [visto, setVisto] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { rootMargin: margen, threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [margen, visto]);
  return [ref, visto];
}
const sinMovimiento = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ── La laminilla: I.Dodone DVC 3007A y 3008A (M1021), según el facsímil ───────────
// Forma, grietas y letras de las dos inscripciones, vectorizadas del facsímil publicado en Candel Lozano (2026)
// (scripts/datos_laminilla.py); 3008A, en blanco. Rasgos tesalios de 3008A según el cap. 7.2.1 (tesalio.js, RASGOS_TES):
// λιμήν “mercado”, el infinitivo temático en -μεν y τυχαῖος.
const RASGOS = [
  { n: 1, forma: "λιμένι", txt: tr(<>λιμήν con el valor de “mercado”, propio del tesalio y del chipriota</>,
    <>λιμήν in the sense of “market”, characteristic of Thessalian and Cypriot</>) },
  { n: 2, forma: "χαλκοπο̅λε͂μεν", txt: tr(<>infinitivo temático en -μεν, documentado en Pelasgiótide y Perrebia</>,
    <>thematic infinitive in -μεν, attested in Pelasgiotis and Perrhaebia</>) },
  { n: 3, forma: "τυχαῖα", txt: tr(<>τυχαῖος, “auspicioso”, propio de las consultas tesalias (Candel Lozano 2026: 103-105)</>,
    <>τυχαῖος, “auspicious”, characteristic of the Thessalian inquiries (Candel Lozano 2026: 103-105)</>) },
];
const [VX, VY, VW, VH] = LAM.viewBox.split(" ").map(Number);
const PASO = 45;            // ms por letra
const INICIO_GRABADO = 1100;

function Laminilla() {
  const ins = getInscription("DVC 3008A");
  // Lectura de Candel Lozano (2026: 101-102), la segunda de lecturas.js.
  const texto = ins.text.split(/\n\[Candel Lozano[^\]]*\]\n/)[1] || ins.text;
  const [vuelta, setVuelta] = useState(0);
  const lam = useRef(null);
  const fin = INICIO_GRABADO + LAM.letras.length * PASO;
  const dRasgo = (n) => fin + 350 + (n - 1) * 520;
  const dSello = dRasgo(RASGOS.length) + 500;
  // Brillo del plomo que sigue al cursor.
  const mueve = (e) => {
    const r = lam.current?.getBoundingClientRect();
    if (!r) return;
    lam.current.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    lam.current.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <figure key={vuelta} className="ini-lam-fig" aria-label={`${tr("Texto de", "Text of")} I.Dodone DVC 3008A: ${texto}`}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <clipPath id="iniLamForma" clipPathUnits="objectBoundingBox"><path d={LAM.forma} /></clipPath>
      </svg>
      <div className="ini-lam-sombra">
        <div ref={lam} className="ini-lam" onPointerMove={mueve} style={{ aspectRatio: VW / VH }}>
          <svg className="ini-lam-trazos" viewBox={LAM.viewBox} aria-hidden="true">
            <path className="ini-grieta" d={LAM.grietas} />
            {RASGOS.map(({ n }) => {
              const [x0, y0, x1, y1] = LAM.rasgos[n];
              return <rect key={n} className="ini-rasgo" x={x0 - 8} y={y0 - 8} width={x1 - x0 + 16} height={y1 - y0 + 16} rx={10}
                style={{ animationDelay: `${dRasgo(n)}ms` }} />;
            })}
            {LAM.letras.map(({ ins: id, d }, i) => (
              <path key={i} d={d} className={id === "3008A" ? "ini-letra ini-letra-3008" : "ini-letra"}
                style={{ animationDelay: `${INICIO_GRABADO + i * PASO}ms` }} />
            ))}
          </svg>
          {RASGOS.map(({ n }) => {
            const [, y0, x1] = LAM.rasgos[n];
            return (
              <span key={n} className="ini-num" style={{ left: `${((x1 - VX) / VW) * 100}%`, top: `${((y0 - VY) / VH) * 100}%`, animationDelay: `${dRasgo(n)}ms` }}>
                {n}
              </span>
            );
          })}
        </div>
        <div className="ini-sello" style={{ animationDelay: `${dSello}ms` }} aria-hidden="true">{tr("Tesalio", "Thessalian")}</div>
      </div>
      <figcaption className="ini-lam-pie">
        <div className="ini-lam-ref">
          <Ref src="DVC" id="3008A" /> <span style={{ color: C.dim }}>{tr(<>({ins.date}), en blanco sobre la laminilla, con <Ref src="DVC" id="3007A" />;
          letras y forma según el facsímil de Candel Lozano (2026)</>, <>({ins.date}), in white on the lamella, with <Ref src="DVC" id="3007A" />;
          letters and shape after the facsimile of Candel Lozano (2026)</>)}</span>
        </div>
        <ol className="ini-rasgos">
          {RASGOS.map((x) => (
            <li key={x.n} style={{ animationDelay: `${dRasgo(x.n)}ms` }}>
              <span className="ini-rasgos-n">{x.n}</span><span><span className="greek-run">{x.forma}</span>: {x.txt}</span>
            </li>
          ))}
        </ol>
        {/* Referencia como en la bibliografía de la Parte III. */}
        <p className="ini-lam-bib" style={{ animationDelay: `${dRasgo(RASGOS.length)}ms` }}>
          Candel Lozano, C. 2026. “An Oracular Inscription from Dodona Revisited: A New Reading of <i>I.Dodone Evangelidi</i> 3008A.”{" "}
          <i>Zeitschrift für Papyrologie und Epigraphik</i> 238: 99–106.
        </p>
        <button className="ini-repetir" style={{ animationDelay: `${dSello + 400}ms` }} onClick={() => setVuelta((v) => v + 1)}>
          ↻ {tr("Volver a grabarla", "Engrave it again")}
        </button>
      </figcaption>
    </figure>
  );
}

// ── Cifras que cuentan hacia arriba ───────────────────────────────────
function Cifra({ valor, pre = "", txt, color, visto }) {
  const [n, setN] = useState(0);
  const quieto = sinMovimiento();
  useEffect(() => {
    if (!visto || quieto) return undefined;
    let raf;
    const t0 = performance.now(), dur = 1800;
    const paso = (t) => {
      const x = Math.min(1, (t - t0) / dur);
      setN(Math.round(valor * (1 - (1 - x) ** 3)));
      if (x < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [visto, valor, quieto]);
  return (
    <div className="ini-cifra">
      <div className="ini-cifra-n" style={{ color }}>{pre}{miles(quieto ? valor : n)}</div>
      <div className="ini-cifra-t">{txt}</div>
    </div>
  );
}

function Cifras() {
  const [ref, visto] = useVisto();
  return (
    <section ref={ref} className="ini-cifras" aria-label={tr("El corpus en cifras", "The corpus in figures")}>
      <Cifra visto={visto} valor={TOTAL_INSCRIPCIONES} txt={tr(<>inscripciones en <i>I.Dodone DVC</i> e <i>I.Dodone Lhôte</i></>,
        <>inscriptions in <i>I.Dodone DVC</i> and <i>I.Dodone Lhôte</i></>)} color={C.blue} />
      <Cifra visto={visto} valor={TOTAL_CORPUS} txt={tr("conservan algún rasgo dialectal visible", "preserve some visible dialectal feature")} color={C.terra} />
      <Cifra visto={visto} valor={1250} pre="≈ " txt={tr(<>laminillas de plomo en <i>I.Dodone DVC</i></>, <>lead lamellae in <i>I.Dodone DVC</i></>)} color={C.ink} />
      <div className="ini-cifra">
        <div className="ini-cifra-n" style={{ color: ORO }}>{tr(<>ss. VI-II <small>a.C.</small></>, <>6th–2nd c. <small>BC</small></>)}</div>
        <div className="ini-cifra-t">{tr("según las ediciones; ninguna laminilla es con seguridad posterior al 167 a.C.",
          "according to the editions; no lamella is securely later than 167 BC")}</div>
      </div>
    </section>
  );
}

// ── Mapa: los lugares que nombran las consultas ──────────────────────
const VISTA = { lon0: 14.0, lon1: 24.6, lat0: 35.0, lat1: 42.5 };   // la de JAK_LAND_PATH
const P = makeProj(VISTA);
const [DX, DY] = P.p(20.788, 39.546);
// Se recorta el mar vacío del norte y del sur: la ventana visible va de 42,3 a 36,4 N.
const Y0 = P.p(0, 42.3)[1], ALTO = P.p(0, 36.4)[1] - Y0;
const MARES = [[tr("Mar Adriático", "Adriatic Sea"), 17.1, 41.9, -32], [tr("Mar Jónico", "Ionian Sea"), 18.6, 37.6, 0], [tr("Mar Egeo", "Aegean Sea"), 24.0, 38.9, 0]];
const GENERICOS = new Set(["Dodoneos", "Adriático", "Sicilia", "Italia", "Libia", "Tesalia"]);
const GRUPOS_MAPA = [
  [tr("Dórico general", "General Doric"), DIALECT_COLORS.dorico], [tr("Dórico noroccidental", "Northwest Doric"), DIALECT_COLORS.doricoNO],
  [<i key="sev">Doris severior</i>, DIALECT_COLORS.severior], [tr("Tesalio", "Thessalian"), DIALECT_COLORS.tesalio], [tr("Beocio", "Boeotian"), DIALECT_COLORS.beocio],
  [tr("Jónico-ático y koiné", "Attic-Ionic and Koine"), DIALECT_COLORS.jonicoAtico],
];
// Los toponimos de los mapas de cada capítulo, cargados al acercarse el mapa (son los datos de los capítulos).
const cargarLugares = () => Promise.all([
  import("../data/doricoGeneral.js"), import("../data/doricoNO.js"), import("../data/dorico.js"),
  import("../data/tesalio.js"), import("../data/beocio.js"), import("../data/jonicoAtico.js"),
]).then(([G, N, S, T, B, J]) => {
  const fuentes = [
    [G.TOPONYMS_DOR, 0], [N.TOPONYMS_NO, 1], [S.TOPONYMS_SEV, 2],
    [T.TH_PLACES.filter((t) => ["mencion", "procedencia"].includes(t.kind)), 3],
    [B.BO_PLACES.filter((t) => ["mencion", "procedencia"].includes(t.kind)), 4], [J.TOPONYMS_JAK, 5],
  ];
  const vistos = new Set();
  const out = [];
  for (const [lista, g] of fuentes) {
    for (const t of lista) {
      if (typeof t.lon !== "number" || GENERICOS.has(t.name) || vistos.has(t.name)) continue;
      if (t.lon < VISTA.lon0 || t.lon > VISTA.lon1 || t.lat < VISTA.lat0 || t.lat > VISTA.lat1) continue;
      vistos.add(t.name);
      const [x, y] = P.p(t.lon, t.lat);
      const dx = x - DX, dy = y - DY, dist = Math.hypot(dx, dy);
      if (dist < 6) continue;
      const lado = out.length % 2 ? 1 : -1;
      const cx = (x + DX) / 2 - (dy / dist) * dist * 0.22 * lado, cy = (y + DY) / 2 + (dx / dist) * dist * 0.22 * lado;
      out.push({ name: t.name, g, x, y, d: `M${DX.toFixed(1)},${DY.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`, dist });
    }
  }
  return out.sort((a, b) => a.dist - b.dist);
});

function Mapa() {
  const [ref, cerca] = useVisto("400px");
  const [ref2, visto] = useVisto();
  const [lugares, setLugares] = useState(null);
  const [activo, setActivo] = useState(null);
  useEffect(() => { if (cerca && !lugares) cargarLugares().then(setLugares).catch(() => setLugares([])); }, [cerca, lugares]);
  const n = (g) => (lugares || []).filter((l) => l.g === g).length;
  return (
    <div ref={ref}>
      <div ref={ref2} className={`ini-mapa${visto && lugares ? " visto" : ""}`}>
        <svg viewBox={`0 ${Y0.toFixed(0)} ${P.w} ${ALTO.toFixed(0)}`} role="img" aria-label={tr("Mapa de los lugares que nombran las consultas, unidos a Dodona", "Map of the places named in the inquiries, linked to Dodona")}>
          <defs>
            <radialGradient id="iniMar" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#f1f2ec" /><stop offset="100%" stopColor="#e3e7e2" />
            </radialGradient>
          </defs>
          <rect y={Y0} width={P.w} height={ALTO} fill="url(#iniMar)" />
          <path d={JAK_LAND_PATH} fill="#f3ecdc" stroke="#b9ae94" strokeWidth={0.7} strokeLinejoin="round" />
          {MARES.map(([t, lon, lat, rot]) => {
            const [x, y] = P.p(lon, lat);
            return <text key={t} x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} textAnchor="middle" className="ini-mar">{t}</text>;
          })}
          {(lugares || []).map((l, i) => {
            const col = GRUPOS_MAPA[l.g][1];
            const d = 200 + i * 45;
            const on = activo === null || activo === l.g;
            return (
              <g key={l.name} style={{ opacity: on ? 1 : 0.12, transition: "opacity .3s" }}>
                <path id={`iniArco${i}`} d={l.d} pathLength="1" className="ini-arco" stroke={col} style={{ animationDelay: `${d}ms` }} />
                <circle cx={l.x} cy={l.y} r={3.6} fill={col} className="ini-punto" style={{ animationDelay: `${d + 900}ms` }}>
                  <title>{T(l.name)}</title>
                </circle>
                {i % 3 === 0 && (
                  <circle r={2.2} fill={col} className="ini-chispa" style={{ animationDelay: `${d + 1400}ms` }}>
                    <animateMotion dur={`${2.6 + (i % 5) * 0.6}s`} repeatCount="indefinite">
                      <mpath href={`#iniArco${i}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            );
          })}
          <circle cx={DX} cy={DY} r={9} className="ini-onda" />
          <circle cx={DX} cy={DY} r={9} className="ini-onda ini-onda2" />
          <polygon points={star(DX, DY, 11, 4.6)} fill={C.ink} stroke="#fffaf0" strokeWidth={1.4} />
          <text x={DX + 13} y={DY - 9} className="ini-mapa-dodona">Dodona</text>
        </svg>
        {!lugares && <p className="ini-mapa-cargando" role="status">{tr("Cargando el mapa…", "Loading the map…")}</p>}
      </div>
      <div className="ini-leyenda" role="group" aria-label={tr("Filtrar el mapa por grupo dialectal", "Filter the map by dialectal group")}>
        {GRUPOS_MAPA.map(([t, col], g) => (
          <button key={g} aria-pressed={activo === g} onClick={() => setActivo(activo === g ? null : g)}
            style={{ borderColor: activo === g ? col : C.border, background: activo === g ? fade(col, 0.1) : "transparent" }}>
            <span style={{ background: col }} />{t}{lugares && <em>{n(g)}</em>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Qué hay en el atlas ───────────────────────────────────────────────
const INS = tr("inscripciones", "inscriptions");
const PARTES = {
  introduccion: { k: tr("Introducción y Parte I", "Introduction and Part I"),
    d: tr("El santuario, el oráculo, las laminillas y sus ediciones; la metodología y el corpus en cifras.",
      "The sanctuary, the oracle, the lamellae and their editions; the method and the corpus in figures."),
    n: `${miles(TOTAL_INSCRIPCIONES)} ${INS}` },
  dorico: { k: tr("cap. 7.1", "ch. 7.1"), d: tr(<>El dórico general, el noroccidental y la <i>Doris severior</i>, con sus rasgos, sus mapas y sus inscripciones.</>,
    <>General Doric, Northwest Doric and the <i>Doris severior</i>, with their features, maps and inscriptions.</>),
    n: `${TOTAL_DOR + TOTAL_DOR_NO + TOTAL_SEV} ${INS}` },
  eolicos: { k: tr("cap. 7.2", "ch. 7.2"), d: tr("El tesalio, por regiones y con su vocalismo, y el beocio.", "Thessalian, region by region and with its vowel system, and Boeotian."),
    n: `${TOTAL_TES + TOTAL_BEOC} ${INS}` },
  "jonico-atico": { k: tr("cap. 7.3", "ch. 7.3"), d: tr("El grupo en su conjunto y, por separado, el jónico, el ático y la koiné.",
    "The group as a whole and, separately, Ionic, Attic and the Koine."), n: `${macro("Jónico-ático-koiné")} ${INS}` },
  mezcla: { k: tr("cap. 7.5", "ch. 7.5"), d: tr("Las consultas que combinan rasgos de dos grupos dialectales, su tipología y sus explicaciones.",
    "The inquiries that combine features of two dialectal groups, their typology and their explanations."),
    n: `${macro("Mezcla dialectal")} ${INS}` },
  minoritarios: { k: tr("caps. 7.4 y 7.6", "chs. 7.4 and 7.6"), d: tr("El macedonio, el eleo, el aqueo y el rodio, y las inscripciones que solo permiten excluir el jónico-ático.",
    "Macedonian, Elean, Achaean and Rhodian, and the inscriptions that only allow Attic-Ionic to be ruled out."),
    n: `${macro("Otros") + macro("No jónico-ático (sin precisar)")} ${INS}` },
};

const CONSEJOS = tr([
  ["Ψ", "Las inscripciones", "Cada parte tiene una pestaña “Las inscripciones” con sus textos, agrupados y con un buscador que no distingue acentos."],
  ["Ι", "Las citas", "Al pasar el cursor por una cita de I.Dodone DVC o I.Dodone Lhôte se muestra su texto; al pulsarla, queda fijado."],
  ["Σ", "La certeza", "Cada adscripción es segura, dudosa o de solo nombre o alfabeto; los gráficos lo distinguen con el color pleno, el oro y el gris."],
], [
  ["Ψ", "The inscriptions", "Each part has a tab, “The inscriptions”, with their texts, grouped and with a search box that ignores accents."],
  ["Ι", "The references", "Hovering over a reference to I.Dodone DVC or I.Dodone Lhôte shows its text; clicking it keeps the text open."],
  ["Σ", "Certainty", "Each ascription is secure, uncertain or based on a name or the alphabet only; the charts mark them with the full colour, gold and grey."],
]);

const TITULO = tr(["Atlas", "dialectal", "de", "las", "laminillas", "oraculares", "de", "Dodona"],
  ["Dialect", "Atlas", "of", "the", "Oracular", "Lamellae", "of", "Dodona"]);
const DESTACADAS = new Set(["laminillas", "oraculares", "Oracular", "Lamellae"]);

export default function Inicio({ chapters, onEnter }) {
  const partes = chapters.filter((c) => PARTES[c.id]);
  const contenido = useRef(null);
  return (
    <div className="inicio fade-in">
      <div style={{ height: 4, background: `linear-gradient(90deg, ${C.terra}, ${DOR}, ${C.gold}, ${C.tesalio}, ${C.blue})` }} />

      <header className="ini-heroe">
        <div className="ini-heroe-texto">
          <p className="ini-antetitulo">{INSTITUCION} · {tr("Tesis doctoral en curso", "PhD thesis in progress")}</p>
          <h1 className="ini-titulo" aria-label={TITULO_SITIO}>
            {TITULO.map((w, i) => (
              <span key={i} aria-hidden="true" className={`ini-palabra${DESTACADAS.has(w) ? " ini-dest" : ""}`}
                style={{ animationDelay: `${150 + i * 90}ms` }}>{w} </span>
            ))}
          </h1>
          <p className="ini-entrada">
            {tr(`Desde mediados del s. VI a.C. hasta el s. II a.C., miles de consultas al oráculo de Zeus en Dodona se grabaron en finas hojas de
            plomo. Escritas en dialectos muy diversos, las laminillas oraculares son hoy una fuente única para la dialectología griega. Este
            atlas reúne lo que esos dialectos revelan: cuántas inscripciones se atribuyen a cada uno, con qué rasgos y con qué grado de certeza.`,
            `From the mid-6th to the 2nd c. BC, thousands of inquiries to the oracle of Zeus at Dodona were incised on thin sheets of lead.
            Written in a wide range of dialects, the oracular lamellae are today a unique source for Greek dialectology. This atlas brings
            together what those dialects reveal: how many inscriptions are ascribed to each, on the basis of which features and with what
            degree of certainty.`)}
          </p>
          <div className="ini-botones">
            <button className="ini-boton ini-boton-p" onClick={() => onEnter("introduccion")}>{tr("Entrar en el atlas", "Enter the atlas")}</button>
            <button className="ini-boton" onClick={() => contenido.current?.scrollIntoView({ behavior: sinMovimiento() ? "auto" : "smooth" })}>
              {tr("Qué contiene", "Contents")} ↓
            </button>
            <CambioIdioma style={{ marginLeft: 0 }} />
          </div>
        </div>
        <Laminilla />
      </header>

      <Cifras />

      <main id="contenido" tabIndex={-1} className="ini-cuerpo">
        <section className="ini-seccion">
          <p className="ini-rotulo">{tr("Un oráculo, muchos lugares", "One oracle, many places")}</p>
          <h2 className="ini-h2">{tr("Los lugares que nombran las consultas", "The places named in the inquiries")}</h2>
          <p className="ini-parrafo">
            {tr(`Ciudades, pueblos y regiones que aparecen en las laminillas, del Adriático a Sicilia y del Peloponeso a Tesalia, con el color del
            grupo dialectal en cuyo capítulo se estudian. Cada grupo puede verse por separado.`,
            `Cities, peoples and regions that appear on the lamellae, from the Adriatic to Sicily and from the Peloponnese to Thessaly, in the
            colour of the dialectal group in whose chapter they are discussed. Each group can be viewed on its own.`)}
          </p>
          <Mapa />
          <p className="ini-nota">
            {tr(`Los arcos unen Dodona con cada lugar nombrado; no indican de dónde procedían los consultantes, cuestión que la tesis examina
            en el cap. 9.1. Costas: Natural Earth (dominio público).`,
            `The arcs link Dodona with each place named; they do not show where the inquirers came from, a question that the thesis
            examines in ch. 9.1. Coastlines: Natural Earth (public domain).`)}
          </p>
        </section>

        <section ref={contenido} className="ini-seccion" style={{ scrollMarginTop: 20 }}>
          <p className="ini-rotulo">{tr("Qué contiene", "Contents")}</p>
          <h2 className="ini-h2">{tr("Las partes del atlas", "The parts of the atlas")}</h2>
          <p className="ini-parrafo">
            {tr(`El atlas sigue la estructura de la tesis: la introducción y la Parte I sitúan el corpus, y cada grupo dialectal de la Parte II
            tiene aquí su propia parte, con el contexto histórico, el perfil dialectal, los mapas y las inscripciones.`,
            `The atlas follows the structure of the thesis: the introduction and Part I set the corpus in context, and each dialectal group of
            Part II has its own part here, with the historical background, the dialect profile, the maps and the inscriptions.`)}
          </p>
          <div className="ini-tarjetas">
            {partes.map((c, i) => (
              <button key={c.id} className="ini-tarjeta" onClick={() => onEnter(c.id)} style={{ "--col": c.color, animationDelay: `${i * 70}ms` }}>
                <span className="ini-tarjeta-k">{PARTES[c.id].k}</span>
                <span className="ini-tarjeta-t">{c.label}</span>
                <span className="ini-tarjeta-d">{PARTES[c.id].d}</span>
                <span className="ini-tarjeta-pie"><span>{PARTES[c.id].n}</span><span className="ini-flecha">{tr("Abrir", "Open")} →</span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="ini-seccion">
          <p className="ini-rotulo">{tr("Cómo leerlo", "How to read it")}</p>
          <div className="ini-consejos">
            {CONSEJOS.map(([g, t, d]) => (
              <div key={t} className="ini-consejo">
                <span className="ini-consejo-g" aria-hidden="true">{g}</span>
                <div><div className="ini-consejo-t">{t}</div><p>{renderDesc(d)}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="ini-seccion ini-sobre">
          <p className="ini-rotulo">{tr("Sobre este atlas", "About this atlas")}</p>
          <h2 className="ini-h2">{tr("Una investigación en abierto", "Research in the open")}</h2>
          {EN ? <>
            <p className="ini-parrafo">
              This atlas accompanies the PhD thesis <i>{TESIS}</i> (<i>The dialectal varieties of the oracular lamellae of Dodona</i>), which
              {" "}{AUTOR} is preparing at the {INSTITUCION}. It has a twofold aim: to present research that is still in progress in open
              access, and to make the data on which it rests available to anyone interested in the lamellae, in an accessible form that allows
              them to be browsed, filtered and compared.
            </p>
            <p className="ini-parrafo">
              Everything shown here comes from the database of the thesis, in which the {miles(TOTAL_INSCRIPCIONES)} inscriptions of
              {" "}<i>I.Dodone DVC</i> and <i>I.Dodone Lhôte</i> are examined with the same criteria, and from the chapters that study them. The
              atlas therefore changes with the thesis: when a reading is revised or a classification corrected, the change reaches the atlas
              too, and the figures may vary from one version to the next. The atlas is archived in Zenodo, where it can be cited with its DOI
              (<a href={`https://doi.org/${DOI}`}>{DOI}</a>). The English version translates the texts of the Spanish one; the inscriptions
              keep the Greek text of the editions.
            </p>
          </> : <>
            <p className="ini-parrafo">
              Este atlas acompaña la tesis doctoral <i>{TESIS}</i>, que {AUTOR} prepara en la {INSTITUCION}. Nace con un doble propósito:
              mostrar en abierto una investigación todavía en curso y poner a disposición de quien se interese por las laminillas los datos en
              que se apoya, de forma accesible y de un modo que permita recorrerlos, filtrarlos y compararlos.
            </p>
            <p className="ini-parrafo">
              Todo lo que aquí se muestra procede de la base de datos de la tesis, en la que las {miles(TOTAL_INSCRIPCIONES)} inscripciones
              de <i>I.Dodone DVC</i> e <i>I.Dodone Lhôte</i> se examinan con unos mismos criterios, y de los capítulos que las estudian. Por
              eso el atlas cambia con la tesis: cuando se revisa una lectura o se corrige una clasificación, el cambio llega también aquí, y
              las cifras pueden variar de una versión a otra. El atlas se archiva en Zenodo, donde puede citarse con su DOI
              (<a href={`https://doi.org/${DOI}`}>{DOI}</a>).
            </p>
          </>}
          <div className="ini-botones" style={{ justifyContent: "center", marginTop: 26 }}>
            <button className="ini-boton ini-boton-p" onClick={() => onEnter("introduccion")}>{tr("Empezar por la introducción", "Start with the introduction")}</button>
          </div>
        </section>
        <Pie color={C.gold} />
      </main>
    </div>
  );
}
