"""Genera src/data/frontera.js y src/data/anexoNoJonAt.json (zonas de frontera: la mezcla dialectal, los dialectos
minoritarios y las inscripciones no jónico-áticas, caps. 13-15 de la tesis) y añade a src/data/inscriptions.json las
inscripciones de sus tablas de adscripción que aún no están en el índice.

Fuentes:
  · DVC_v5_FINAL.xlsx, hoja Datos (DIALECTO_MACRO = Mezcla dialectal, Otros y NO JON-ÁT; DIALECTO_SUB, DIALECTO_CLEAN,
    DIALECTO_CERTEZA, Date, TEMA_MACRO, ALFABETO_GRUPO_v2, Text y la columna Carlos; Resúmenes, fila 186, 3 nov. 2026).
  · PYTHON/SEABORN-ALTAIR/graficos_mezcla.py (COMBINACION, TIPOS, tabla «mez»), graficos_minoritarios.py (DIALECTO,
    tabla «min») y graficos_no_jonico_aticas.py (RASGOS, COMPATIBLES, tabla «nja»): las mismas cifras que las figuras.
  · MEZCLA_1_Redaccion, OTROS_DIALECTOS_1_Redaccion y NO_JON_AT_1_Redaccion (la versión más alta): texto de los
    apartados que la vista muestra desplegables.
  · ANEXO B. INSCRIPCIONES CITADAS (la versión más alta): clasificación de las mezclas y rasgos de las no jónico-áticas.

Uso:  py scripts/datos_frontera.py
"""
import json
import os
import re
import sys
import tempfile
import unicodedata
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import docx
import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = Path(__file__).resolve().parents[1]
UVA = RAIZ.parent
GRAF = UVA / "PYTHON" / "SEABORN-ALTAIR"
EXCEL = UVA / "CAPÍTULOS TESIS" / "DVC_v5_FINAL.xlsx"
SALIDA = RAIZ / "src" / "data" / "frontera.js"
ANEXO = RAIZ / "src" / "data" / "anexoNoJonAt.json"
CAPS = UVA / "CAPÍTULOS TESIS"
PARTE5 = "PARTE V. MEZCLA, MINORITARIOS Y NO JON-ÁT/"   # desde el 16 nov. 2026, los caps. 13-15 están en esta carpeta


def ultima(carpeta, patron):
    """La versión de número más alto de un capítulo (MEZCLA_1_Redaccion_v14.docx…)."""
    return max((CAPS / carpeta).glob(patron), key=lambda p: int(re.search(r"_v(\d+)\.docx$", p.name).group(1)))


def clave_cap(t):
    """«I.Dodone DVC 24A (= I.Dodone Lhôte 114)» → "24A"; «I.Dodone Lhôte 92A» → "LOD 92A"."""
    m = re.match(r"I\.Dodone (DVC|Lhôte) (\S+)", t)
    return m.group(2) if m.group(1) == "DVC" else "LOD " + m.group(2)

for v in ("OUT_DIR", "OUT_DIR_ALTAIR"):
    os.environ.setdefault(v, tempfile.gettempdir())
os.environ.setdefault("EXCEL_DVC", str(EXCEL))
sys.path.insert(0, str(GRAF))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import graficos_adscripcion as A  # noqa: E402
import graficos_mezcla as MEZ  # noqa: E402  (añade «mez» a A.CAPITULOS)
import graficos_minoritarios as MIN  # noqa: E402  (añade «min»)
import graficos_no_jonico_aticas as NJA  # noqa: E402  (añade «nja»)
import datos_adscripcion as DA  # noqa: E402
from comun import PUA, TRABAJO, anexo_b, apartados, es_titulo, fin_capitulo, indices, parrafos, secciones  # noqa: E402

DA.capitulos = lambda: A.CAPITULOS   # filas_js() lee las tablas de los tres capítulos, que no están en el AST
# graficos_minoritarios parte la tabla 26 en tres imágenes (min_20, min_20b y min_20c, 30 nov. 2026); aquí se muestra entera
for _k in ("min_b", "min_c"):
    if _k in A.CAPITULOS:
        A.CAPITULOS["min"] = dict(A.CAPITULOS["min"], filas=A.CAPITULOS["min"]["filas"] + A.CAPITULOS.pop(_k)["filas"])
J = lambda x: json.dumps(x, ensure_ascii=False)
L = lambda s: " ".join(str(s).split())   # sin los saltos de línea de las tablas-imagen
CERT = {"Seguro": "s", "Dudoso": "d", "Solo nombre/alfabeto": "n"}

df = pd.read_excel(EXCEL, sheet_name="Datos")
G = {k: df[df["DIALECTO_MACRO"] == m] for k, m in (("mez", "Mezcla dialectal"), ("min", "Otros"), ("nja", "NO JON-ÁT"))}
for k, mod in (("mez", MEZ), ("min", MIN), ("nja", NJA)):
    c = G[k]["DIALECTO_CERTEZA"].value_counts()
    assert len(G[k]) == mod.N["total"] and all(int(c.get(x, 0)) == mod.N[x] for x in CERT), (k, len(G[k]), dict(c))


def certeza(x):
    c = x["DIALECTO_CERTEZA"].value_counts()
    return {"seguras": int(c.get("Seguro", 0)), "dudosas": int(c.get("Dudoso", 0)), "nombre": int(c.get("Solo nombre/alfabeto", 0))}


def apiladas(x, col, mapa, orden):
    """Barras por certeza (segura, dudosa, solo nombre) de cada categoría, como mez_1 y min_1."""
    x = x.assign(cat=x[col].map(mapa))
    assert x["cat"].notna().all(), x.loc[x["cat"].isna(), col].unique()
    return [{"name": c, **{k: int(((x["cat"] == c) & (x["DIALECTO_CERTEZA"] == e)).sum())
                          for e, k in (("Seguro", "segura"), ("Dudoso", "dudosa"), ("Solo nombre/alfabeto", "nombre"))}}
            for c in orden]


def clave(r):
    """Clave del dashboard: "123A" (DVC) o "LOD 89Aa" (Lhôte)."""
    if pd.isna(r["No DVC"]):   # también «no 137 (Inscription a)» y «no 42a (Face A)», como en los anexos de la tesis
        m = re.search(r"Lhôte, no (\d+[a-z]?)\s*(?:\((?:Face|[Ii]nscription) ([A-Za-z]+)\))?", str(r["Editions"]))
        return "LOD " + m.group(1) + (m.group(2) or "") if m else DA.clave_aparte(r["Editions"])   # las publicadas aparte (22/12/2026)
    k = DA.clave_excel(r).split(" (")[0]   # «2018A (M722)»: sin el número de inventario
    return k[4:]


# ── Cap. 13: la mezcla dialectal ──────────────────────────────────
alf_mez = G["mez"]["ALFABETO_GRUPO_v2"].fillna("").astype(str).str.strip()
otros = G["mez"][alf_mez != ""]
assert otros["No DVC"].astype(str).str.split(" ").str[0].tolist() == ["135A"], otros["No DVC"].tolist()   # fila 212: 135A (corintio) entra como solo nombre; fila 195: 1012A pasa al jónico
DOC_MEZ = ultima(PARTE5 + "MEZCLA DIALECTAL", "MEZCLA_1_Redaccion_v*.docx")
# La clasificación de cada inscripción, con la terminología de la tesis, los rasgos de las no jónico-áticas y los lugares en que se
# cita, en el anexo B (hasta el 14 dic. 2026, en los anexos de cada capítulo). El asterisco señala las mezclas de Crespo y Giannakis.
ANX = anexo_b()
CLAS_TESIS = {k: re.sub(r"^Mezcla dialectal: (.)", lambda m: m.group(1).upper(), f["clas"]) for k, f in ANX.items()}   # con la certeza: «Dórico y jónico-ático (dudosa)»
sin_certeza = lambda t: re.sub(r"\s*\([^()]*\)$", "", t)
CLAS_MEZ = {k: sin_certeza(CLAS_TESIS[k]) for k, f in ANX.items() if f["clas"].startswith("Mezcla dialectal")}
ORDEN_CYG_MEZ = ["Mezclas también para Crespo y Giannakis (2019) y Giannakis (2024a)", "Mezclas que no figuran en las listas de Crespo y Giannakis (2019) y Giannakis (2024a)"]
GRUPO_CYG_MEZ = {k: ORDEN_CYG_MEZ[not ANX[k]["cyg"]] for k in sorted(CLAS_MEZ, key=lambda k: not ANX[k]["cyg"])}
ANEXO_MEZ = []
for _, r in G["mez"].iterrows():
    k = clave(r)
    ANEXO_MEZ.append([k, DA.fecha(r["Date"]), r["Text"] if pd.notna(r["Text"]) else "", CERT[r["DIALECTO_CERTEZA"]], CLAS_MEZ[k]])
assert len(CLAS_MEZ) == len(ANEXO_MEZ) == MEZ.N["total"] and len(ORDEN_CYG_MEZ) == 2
# Las demás inscripciones citadas en el capítulo y las que son mezclas para esos autores, con el texto y la fecha del anexo; [clave, datación, texto, certeza, etiqueta]
# (certeza «x» en las que han quedado sin clasificar).
GRUPOS_OTRAS = ("Mezclas de Crespo y Giannakis (2019) y Giannakis (2024a) que esta tesis clasifica de otro modo (§4)", "Otras inscripciones citadas en el capítulo")
OTRAS_MEZ, GRUPO_OTRAS_MEZ = [], {}
for k, f in sorted(ANX.items(), key=lambda x: not x[1]["cyg"]):
    if k in CLAS_MEZ or not (f["cyg"] or "7.5" in f["lugares"]):
        continue
    clas = f["clas"]
    cert = "d" if "(dudosa" in clas else "n" if "(solo por" in clas else "x" if clas == "Sin clasificar" else "s"
    OTRAS_MEZ.append([k, f["fecha"], f["texto"], cert, "" if cert == "x" else sin_certeza(clas)])
    GRUPO_OTRAS_MEZ[k] = GRUPOS_OTRAS[not f["cyg"]]
ORDEN_OTRAS_MEZ = list(dict.fromkeys(GRUPO_OTRAS_MEZ.values()))
# Las listas de Crespo y Giannakis (2019) y Giannakis (2024a), que hasta la v106 eran el anexo §7.3 (tablas 13 y 14) y desde
# la v107 solo se publican en el atlas: scripts/mezcla_crespo_giannakis.json. La clasificación de la tesis, de los anexos vigentes.
CYG = json.loads((Path(__file__).resolve().parent / "mezcla_crespo_giannakis.json").read_text(encoding="utf-8"))
nfc = lambda filas: [[unicodedata.normalize("NFC", TRABAJO.sub("", c).strip().translate(PUA)) for c in f] for f in filas]


def tesis_de(ref, antes):
    """La clasificación vigente («Mezcla de …» en las mezclas), si la inscripción está en los anexos; si no, la de la tabla."""
    t = CLAS_TESIS.get(clave_cap(ref))
    if t is None:
        return antes
    return t if clave_cap(ref) not in CLAS_MEZ else "Mezcla de " + (t if t.startswith("Doris") else t[0].lower() + t[1:])


# Las 61 inscripciones que son mezclas para Crespo y Giannakis (2019), Giannakis (2024a) y la tesis.
COINCIDEN_MEZ = [{"ref": a, "date": b, "autores": c, "pags": d, "tesis": tesis_de(a, e)} for a, b, c, d, e in nfc(CYG["coinciden"])]
assert len(COINCIDEN_MEZ) == 61 and all(b["tesis"].startswith("Mezcla") for b in COINCIDEN_MEZ), len(COINCIDEN_MEZ)
TIPOS = [{"sec": s, "tipo": L(t), "noja": L(a), "ja": L(b), "expl": L(e), "seguras": n1, "dudosas": n2}
         for s, t, a, b, e, n1, n2 in MEZ.TIPOS]
# Tipo de cada mezcla (§5): la tabla del capítulo en que figura (tablas 35-40, MEZ.T5), para agrupar las inscripciones.
NOMBRE_TIPO = {f"§{t['sec']}": f"§{t['sec']} · {t['tipo']}" for t in TIPOS}
TIPO_MEZ = {}
for nombre, grupos in MEZ.T5.items():
    for _, filas in grupos:
        for f in filas:
            k = f[0].rstrip("*").replace("Lhôte ", "LOD ")
            assert k not in TIPO_MEZ, k
            TIPO_MEZ[k] = NOMBRE_TIPO[MEZ.APARTADO_T5[nombre]]
assert set(TIPO_MEZ) == {a[0] for a in ANEXO_MEZ}, sorted(set(TIPO_MEZ) ^ {a[0] for a in ANEXO_MEZ})
ORDEN_TIPOS_MEZ = list(NOMBRE_TIPO.values())


def indice_tabla(doc, cabecera):
    return next(i for i, t in enumerate(docx.Document(doc).tables) if [c.text.strip() for c in t.rows[0].cells] == cabecera)


def claves_celda(t):
    """«I.Dodone DVC 556A, 2024A y 3113A; I.Dodone Lhôte 80A» → ["556A", "2024A", "3113A", "LOD 80A"]."""
    out = []
    for trozo in t.split(";"):
        m = re.search(r"I\.Dodone (DVC|Lhôte) (.*)", trozo)
        for n in re.findall(r"\b\d+[A-Za-z]*(?:[+-][A-Z])?", m.group(2)):
            out.append(n if m.group(1) == "DVC" else "LOD " + n)
    return out


# Tablas 1-5 (§4, figuras mez_10 a mez_14 de graficos_mezcla.py): las inscripciones que no muestran mezcla dialectal, una ficha por inscripción,
# agrupadas por el motivo que las deshace (los apartados §4.1-§4.5); la clasificación, del Excel.
SUFIJO = {"**": " (solo por un nombre)", "*": " (dudosa)"}


def con_certeza(t):
    for a, b in SUFIJO.items():
        if t.endswith(a):
            return t[:-len(a)] + b
    return t


APARENTES_MEZ = []
for nombre, grupos in MEZ.T4.items():
    titulo = MEZ.TITULOS_T[nombre].replace("Sin mezcla dialectal: ", "")
    titulo = titulo[0].upper() + titulo[1:]
    for rotulo, filas in grupos:
        for sigla, atribuida, formas in filas:
            lhote = sigla.startswith("Lhôte")
            APARENTES_MEZ.append({"grupo": titulo, "subgrupo": rotulo, "ref": ("I.Dodone " if lhote else "I.Dodone DVC ") + sigla,
                                  "dvcs": ["LOD " + sigla.split()[1] if lhote else sigla], "supuesta": atribuida,
                                  "motivo": unicodedata.normalize("NFC", formas), "tesis": con_certeza(MEZ.clasificacion(df, sigla))})
assert len(APARENTES_MEZ) == 52 + 3, len(APARENTES_MEZ)   # las 52 de la bibliografía y tres que solo comentan los editores

# La antigua tabla 14 (§7.3): las divergencias con Crespo y Giannakis. Bloque A, las 52 mezclas de los autores que la tesis
# clasifica de otro modo, bajo una fila de banda por motivo (§4.1-§4.5: 12, 7, 5, 9 y 19); bloque B, las 34 que no recogen.
DIV = [f * 5 if len(f) == 1 else f for f in nfc(CYG["divergencias"])]   # las filas de banda tienen una sola celda
iB = next(i for i, f in enumerate(DIV) if f[0].startswith("B."))
assert DIV[0][0].startswith("A.")
DIVERGENCIAS_MEZ, grupo = [], None
for ins, fecha_, cyg, tes, mot in DIV[1:iB]:
    if ins == fecha_ == cyg:   # fila de banda: «Lecturas corregidas (§4.3): 5»
        grupo = re.sub(r"\s*\(§[\d.]+\): \d+$", "", ins)
        continue
    pm = re.fullmatch(r"(.*?) \((20\d\d.*)\)", cyg)
    DIVERGENCIAS_MEZ.append({"grupo": grupo, "ref": ins, "date": fecha_, "autores": pm.group(1) if pm else cyg,
                             "pags": pm.group(2) if pm else "", "tesis": tesis_de(ins, tes), "motivo": mot})
_n = {}
for d in DIVERGENCIAS_MEZ:
    _n[d["grupo"]] = _n.get(d["grupo"], 0) + 1
assert list(_n.values()) == [12, 7, 5, 9, 19], _n
NO_RECOGIDAS_MEZ = [{"ref": a, "date": b, "autores": c, "tesis": tesis_de(a, d), "motivo": e} for a, b, c, d, e in DIV[iB + 1:]]
assert len(NO_RECOGIDAS_MEZ) == 34 and len(DIVERGENCIAS_MEZ) == 52
# Las 113 de la bibliografía: las 61 coincidencias y las 52 divergencias.
BIBLIO_MEZ = COINCIDEN_MEZ + [{k_: d[k_] for k_ in ("ref", "date", "autores", "pags", "tesis")} for d in DIVERGENCIAS_MEZ]
assert len(BIBLIO_MEZ) == 113 and not any(d["tesis"].startswith("Mezcla de") for d in DIVERGENCIAS_MEZ)
assert {clave_cap(d["ref"]) for d in DIVERGENCIAS_MEZ} <= {a["dvcs"][0] for a in APARENTES_MEZ}

# Tabla 45 de las conclusiones (cap. 10.1; hasta la mezcla v125, tabla 33 del §4.6), imágenes mez_14b: las 25 mezclas
# examinadas en autopsia, por su resultado principal.
AUTOPSIAS_MEZ = [{"grupo": r, "items": [{"id": "LOD " + s_.split()[1] if s_.startswith("Lhôte") else s_,
                                        "obs": unicodedata.normalize("NFC", o), "anio": a} for s_, o, a in filas]} for r, filas in MEZ.T_AUT]
assert sum(len(g["items"]) for g in AUTOPSIAS_MEZ) == 25   # 25 nov. 2026: entra 135A
# Las autopsias no se publican: van a un archivo aparte, fuera del repositorio (.gitignore), que solo usa la versión local.
(SALIDA.parent / "autopsiasMezcla.js").write_text(
    "// Tabla 43 de las conclusiones: las mezclas examinadas en autopsia, por resultado. Solo para la versión local del atlas.\n"
    f"export const AUTOPSIAS_MEZ = {J(AUTOPSIAS_MEZ)};\n", encoding="utf-8")

# ── Cap. 14: los dialectos minoritarios ───────────────────────────
INSC_MIN = []
for _, r in G["min"].iterrows():
    INSC_MIN.append({"id": clave(r), "date": DA.fecha(r["Date"]), "text": r["Text"], "dialecto": MIN.DIALECTO[r["DIALECTO_CLEAN"]],
                     "certeza": CERT[r["DIALECTO_CERTEZA"]]})
INSC_MIN.sort(key=lambda d: (MIN.ORDEN.index(d["dialecto"]), "ds".index(d["certeza"]) if d["certeza"] in "ds" else 2))

# ── Cap. 15: las inscripciones no jónico-áticas ───────────────────
ALF_NJA = {   # ALFABETO_GRUPO_v2 → (id, rótulo, clave de ALFABETO_COLORS)
    "Élide": "Élide (según los editores)", "Magna Grecia / Sicilia": "Magna Grecia o Sicilia",
    "Dodona": "Local de Dodona (I.Dodone Lhôte)", "Epirota": "Epirota", "Occidental / Calcídica": "Occidental o calcídico",
    "Mégara / Sición": "Mégara o Sición", "Eubea": "Eubeo", "Otros": "Sin identificar",
}
COLOR_ALF = {"Élide": "elide", "Magna Grecia / Sicilia": "magnaGrecia", "Dodona": "dodona", "Epirota": "epirota",
             "Occidental / Calcídica": "occidental", "Mégara / Sición": "otros", "Eubea": "eubea", "Otros": "otros"}
alf = G["nja"]["ALFABETO_GRUPO_v2"].fillna("Reformado / Desconocido").replace(r"^\s*$", "Reformado / Desconocido", regex=True)
c_alf = alf.value_counts()
ALF_PIE = [f'  {{ id: "milesio", label: "Reformado o no identificado", value: {int(c_alf["Reformado / Desconocido"])}, color: C.milesio }},']
ALF_PIE += [f'  {{ id: "{COLOR_ALF[k]}-{i}", label: "{ALF_NJA[k]}", value: {int(c_alf[k])}, color: ALFABETO_COLORS.{COLOR_ALF[k]} }},'
            for i, k in enumerate(sorted((k for k in c_alf.index if k in ALF_NJA), key=lambda k: -c_alf[k]))]
assert sum(int(c_alf[k]) for k in c_alf.index) == NJA.N["total"] and set(c_alf.index) <= set(ALF_NJA) | {"Reformado / Desconocido"}
RASGOS = [{"rasgo": L(r), "ambito": L(a), "ejemplos": L(e), "n": n} for _, r, a, e, n in NJA.RASGOS]   # 9 dic. 2026: sin la sección de Buck, como la tabla 41
COMPAT = [{"dialectos": L(d).replace("de la tabla 41", "de los anteriores"), "rasgos": L(r), "n": n} for d, r, n in NJA.COMPATIBLES]

# Tabla de adscripción: los treinta y un πέρ ante laguna, que la tesis remite al §3, salen del Excel (columna Carlos);
# la remisión a la tabla de rasgos (tabla 41 del capítulo desde NO_JON_AT v43) apunta a la subpestaña del dashboard.
ADS_NJA = DA.filas_js("nja")
per = df[df["Carlos"].astype(str).str.contains("criterio de πέρ", na=False) & df["DIALECTO_MACRO"].isna()]
for f in ADS_NJA:
    if f.get("nota") == "véase §3":
        assert len(per) == f["n"], len(per)
        del f["nota"]
        f["dvcs"] = [clave(r) for _, r in per.iterrows()]
    elif "nota" in f:
        f["nota"] = f["nota"].replace("véase la tabla 41", "véanse los rasgos dialectales")
ADS_MEZ = DA.filas_js("mez")
for f in ADS_MEZ:
    if "nota" in f:
        f["nota"] = f["nota"].replace("véase la tabla de tipos", "véase “Tipos de mezcla”")

# Anexo (§6 del cap. 15): las 844, con la base de la adscripción de las dudosas y la de solo nombre.
DOC_NJA = ultima(PARTE5 + "NO JON-ÁT", "NO_JON_AT_1_Redaccion_v*.docx")
# Desde la v9 (16 dic. 2026) el anexo B solo da la adscripción: los rasgos se conservan en anexoNoJonAt.json, y una
# no jónico-ática nueva necesita los suyos a mano allí (lo exige el assert de abajo).
RASGOS_PREVIOS = {f[0]: f[5] for f in json.loads(ANEXO.read_text(encoding="utf-8"))}
RASGOS_ANEXO = {k: f["rasgos"] or RASGOS_PREVIOS.get(k, "") for k, f in ANX.items() if f["clas"].startswith("No jónico-ática")}
motivo = {k.replace("-", "+"): f["base"] for f in ADS_NJA if f["tipo"] in ("dud", "nom") for k in f.get("dvcs", [])}   # 2177A-B de la tabla = 2177A+B del Excel
anexo = []
for _, r in G["nja"].iterrows():
    k = clave(r)
    # La tabla de la tesis cita alguna cara de Lhôte sin la letra (Lhôte 141 = 141Bb en el Excel).
    m = motivo.get(k) or motivo.get(k.rstrip("ABab") if k.startswith("LOD ") else k, "")
    ras = RASGOS_ANEXO.get(k) or RASGOS_ANEXO.get(k.replace("+", "-")) or RASGOS_ANEXO.get(k.rstrip("ABab") if k.startswith("LOD ") else k, "")
    anexo.append([k, DA.fecha(r["Date"]), r["Text"] if pd.notna(r["Text"]) else "", CERT[r["DIALECTO_CERTEZA"]], m, ras])
dud = [a for a in anexo if a[3] != "s"]
assert len(dud) == NJA.N["Dudoso"] + NJA.N["Solo nombre/alfabeto"] and all(a[4] for a in dud), [a[0] for a in dud if not a[4]]
assert len(RASGOS_ANEXO) == len(anexo) and all(a[5] for a in anexo), [a[0] for a in anexo if not a[5]]

# De la tabla de rasgos a la de dialectos compatibles: en qué fila de la segunda caen las inscripciones con ᾱ.
# La primera cuenta la frecuencia de cada rasgo; la segunda reparte el grupo, una fila por inscripción, según la
# intersección de los ámbitos de sus rasgos visibles (columna de rasgos del anexo, sin los de letra insegura).
# Dialectos: D dórico, B beocio, T tesalio, H tesalio de Histiótide, L lesbio, A arcadio-chipriota.
TODOS = frozenset("DBTHLA")
AMBITO = {"ᾱ": TODOS, "περ' elidido": TODOS, "κα": set("DBH"), "πέρ": set("DTH"), "α + ε > η": set("DB"),
          "τουτ-": set("D"), "αἰ": set("DBTHL"), "digamma": set("DBTHA"), "ἱαρός": set("DBTH"),
          "apócope o ποτί": set("DBTH"), "-μεν": set("DBTH"), "ἴκατι": set("DBTH"),
          "digamma inicial": set("DBTHA"), "πέρ, escrito ΠΡΕ por metátesis": set("DTH")}   # 2755A y 2132A
FILA = ["DBTHLA", "DBH", "DTH", "DB", "DBTHL", "DBTHA", "DBTH", "DH"]   # mismo orden que NJA.COMPATIBLES
por_fila, solo_alfa, alfa_per, solo_per = [0] * len(FILA), 0, 0, 0
for a in anexo:
    rs = {re.sub(r"\s*\(.*", "", x).strip().replace("’", "'") for x in re.split(r";\s*", a[5])
          if "letra insegura" not in x} & set(AMBITO)   # περ’ con apóstrofo tipográfico desde la v40
    if rs == {"περ' elidido"}:
        solo_per += 1
    if "ᾱ" not in rs:
        continue
    amb = set(TODOS)
    for x in rs:
        amb &= AMBITO[x]
    por_fila[FILA.index("".join(x for x in "DBTHLA" if x in amb))] += 1
    solo_alfa += rs == {"ᾱ"}
    alfa_per += rs == {"ᾱ", "περ' elidido"}
ALFA_COMPAT = {"total": sum(por_fila), "sola": solo_alfa, "conPer": alfa_per, "soloPer": solo_per,
               "filas": [{"dialectos": COMPAT[i]["dialectos"], "rasgos": COMPAT[i]["rasgos"], "n": n}
                         for i, n in enumerate(por_fila) if n]}
assert ALFA_COMPAT["total"] == next(r["n"] for r in RASGOS if r["rasgo"].startswith("ᾱ")), ALFA_COMPAT
assert solo_alfa + alfa_per + solo_per == COMPAT[0]["n"] == por_fila[0] + solo_per, ALFA_COMPAT


# Fila de la tabla de dialectos compatibles (§4, tabla 42) de cada inscripción, como séptimo campo del anexo (índice de
# COMPAT), para agruparlas en la pestaña «Las inscripciones». Mismo criterio que la tabla: sin rasgo seguro de la tabla de
# rasgos, la fila de las que solo excluyen el ático o la de las que no tienen ninguno legible; con πεδά, «Otras combinaciones».
def fila_compat(ras):
    trozos = [y for x in re.split(r";\s*", ras) for y in re.split(r"(?<=\)), (?!letra insegura|y )", x)]   # Lhôte 133A
    rs = {re.sub(r"\s*\(.*", "", x).strip().replace("’", "'") for x in trozos if "letra insegura" not in x}
    if "πεδά" in rs:
        return 9
    rs &= set(AMBITO)
    if not rs:
        return 8 if ras.startswith("rasgo que solo excluye el ático") else 10   # 2817B: “(τουτ- en ττοῦτα)”
    amb = set(TODOS)
    for x in rs:
        amb &= AMBITO[x]
    return FILA.index("".join(x for x in "DBTHLA" if x in amb))


NOMBRE = next(i for i, c in enumerate(NJA.COMPATIBLES) if c[0] == "Solo un antropónimo")   # 14 dic. 2026 (fila 241): fila propia
for a in anexo:
    f = fila_compat(a[5])
    a.append(NOMBRE if a[3] == CERT["Solo nombre/alfabeto"] else NOMBRE + 1 if f == 10 else f)
assert [sum(a[6] == i for a in anexo) for i in range(len(COMPAT))] == [c["n"] for c in COMPAT], \
    [sum(a[6] == i for a in anexo) for i in range(len(COMPAT))]
ANEXO.write_text(json.dumps(anexo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

# Palabras conservadas por inscripción en cada grupo (cap. 7.6, §2, figura nja_1_palabras): las mismas cifras que la figura.
CLAVE_PAL = {"NO JON-ÁT": "noJonAt", "Dórico general": "dorico", "Dórico noroccidental": "doricoNO",
             "Doris severior": "severior", "Tesalio": "tesalio", "Beocio": "beocio", "Jónico-Ático-Koiné": "jonicoAtico",
             "Mezcla dialectal": "mezcla", "Otros": "otros", "Sin clasificar": "sin"}
PALABRAS = [{"name": f"{NJA.NOMBRES_PAL.get(r.g, r.g)} ({r.n:,})".replace(",", "."), "clave": CLAVE_PAL[r.g], "n": int(r.n),
             "value": float(Decimal(str(r.media)).quantize(Decimal("0.1"), ROUND_HALF_UP)), "mediana": int(r.mediana) if float(r.mediana).is_integer() else float(r.mediana)}
            for r in NJA.tabla_palabras(df).itertuples()]
assert sum(p["n"] for p in PALABRAS) == len(df) and next(p for p in PALABRAS if p["clave"] == "noJonAt")["n"] == len(G["nja"])

# ── Texto de los capítulos: apartados que la vista muestra desplegables ──
def tramo(docx, inicio, fin=None):
    pars = parrafos(docx, tablas=False)
    i0 = indices(pars, inicio)
    i1 = next(i for i, (st, t) in enumerate(pars) if i > i0 and es_titulo(st) and t.startswith(fin)) if fin else fin_capitulo(pars, i0)
    return apartados(secciones(pars, i0, i1))


DOC_MIN = ultima(PARTE5 + "OTROS DIALECTOS", "OTROS_DIALECTOS_1_Redaccion_v*.docx")   # 25 nov. 2026: antes MINORITARIOS_* en DIALECTOS MINORITARIOS
TIPOLOGIA_MEZ = tramo(DOC_MEZ, "5. TIPOLOG", "6. RECAPITULACI") + tramo(DOC_MEZ, "4. INSCRIPCIONES QUE NO MUESTRAN", "5. TIPOLOG")
for x in TIPOLOGIA_MEZ:   # sin los rótulos de las tablas-imagen («Tabla 6»)
    x["paras"] = [p for p in x["paras"] if not re.fullmatch(r"Tabla \d+", p)]
# Desde la v36 la explicación de cada tipo cierra su apartado del §5; desde la v105 el §6 es solo la recapitulación (la escritura y la fecha pasaron a las conclusiones).
EXPLICACIONES_MEZ = tramo(DOC_MEZ, "6. RECAPITULACI")
# §1-§2 (introducción y concepto de mezcla) y §3 (la mezcla en números). Desde el 28 nov. 2026 (Carlos: “más escueta y
# sintetizada, sin dar todos los datos de una redacción como una tesis”) la vista no reproduce el texto del capítulo, sino un
# resumen propio en Frontera.jsx; los apartados solo se leen para enlazar en inscriptions.json las inscripciones que citan.
CONCEPTO_MEZ = tramo(DOC_MEZ, "1. INTRODUCCI", "3. LA MEZCLA")
NUMEROS_MEZ = tramo(DOC_MEZ, "3. LA MEZCLA", "4. INSCRIPCIONES QUE NO MUESTRAN")
for x in CONCEPTO_MEZ + NUMEROS_MEZ:
    x["paras"] = [p for p in x["paras"] if not re.fullmatch(r"Tabla \d+", p)]
assert [x["sec"] for x in CONCEPTO_MEZ] == ["§1", "§2.1", "§2.2", "§2.3"] and len(NUMEROS_MEZ) == 1, [x["sec"] for x in CONCEPTO_MEZ]
APARTADOS_MIN = tramo(DOC_MIN, "3. EL MACEDONIO")   # desde la v57 el antiguo §6 está en las conclusiones (cap. 9.5)
RASGOS_TXT_NJA = tramo(DOC_NJA, "3. LOS RASGOS", "4. LOS DIALECTOS")
COMPATIBLES_TXT_NJA = tramo(DOC_NJA, "4. LOS DIALECTOS")
POR_QUE_NJA = tramo(DOC_NJA, "1. INTRODUCCI", "2. LAS INSCRIPCIONES")   # desde la v38 el antiguo §2 está en el §1
for x in POR_QUE_NJA:   # la tabla del §3 del capítulo, que aquí es la de la subpestaña de los rasgos
    x["paras"] = [p.replace("la tabla de rasgos", "la tabla del §3") for p in x["paras"]]

partes = [
    "// Generado por scripts/datos_frontera.py: no editar a mano.",
    "// Capítulos 13-15 de la tesis (zonas de frontera): la mezcla dialectal, los dialectos minoritarios y las inscripciones",
    "// no jónico-áticas. Fuentes: DVC_v5_FINAL.xlsx, hoja Datos (DIALECTO_MACRO, DIALECTO_SUB, DIALECTO_CLEAN, DIALECTO_CERTEZA,",
    "// Date, TEMA_MACRO, ALFABETO_GRUPO_v2; Resúmenes, fila 195), y las tablas de graficos_mezcla.py, graficos_minoritarios.py",
    "// y graficos_no_jonico_aticas.py. Certeza: seguras, dudosas y de solo nombre (o alfabeto).",
    'import { ALFABETO_COLORS, C } from "../theme.js";',
    "",
    "// ── Cap. 13: la mezcla dialectal",
    f"export const TOTAL_MEZ = {len(G['mez'])};",
    f"export const CERTEZA_MEZ = {J(certeza(G['mez']))};",
    "// Dialectos que se combinan (DIALECTO_SUB con la terminología del cap. 13, §2.3), por certeza (mez_1).",
    f"export const COMBINACIONES_MEZ = {J(apiladas(G['mez'], 'DIALECTO_SUB', MEZ.COMBINACION, MEZ.ORDEN))};",
    f"export const CHRONO_MEZ = {J(DA.crono(G['mez']))};",
    f"export const THEMES_MEZ = {J(DA.temas(G['mez']))};",
    "// Alfabeto (ALFABETO_GRUPO_v2): todas reformadas o sin identificar salvo 135A, en alfabeto corintio salvo sus dos primeras palabras (fila 212).",
    "export const ALF_MEZ_PIE = [",
    f'  {{ id: "milesio", label: "Reformado o no identificado", value: {len(G["mez"]) - 1}, color: C.milesio }},',
    '  { id: "corintio", label: "Corintio (135A)", value: 1, color: ALFABETO_COLORS.corintio },',
    "];",
    "// Tipos de mezcla (§5, mez_9): seguras y, aparte, dudosas y de solo nombre.",
    f"export const TIPOS_MEZ = {J(TIPOS)};",
    f"export const ADSCRIPCION_MEZ = {J(ADS_MEZ)};",
    "// Anexo 7.1: [clave, datación, texto, certeza (s, d, n), clasificación del capítulo].",
    f"export const ANEXO_MEZ = {J(ANEXO_MEZ)};",
    "// Tipo de cada mezcla según el §5 del capítulo (tablas 35-40), para el segundo panel de «Las inscripciones».",
    f"export const TIPO_MEZ = {J(TIPO_MEZ)};",
    f"export const ORDEN_TIPOS_MEZ = {J(ORDEN_TIPOS_MEZ)};",
    "// Grupo de cada mezcla en el anexo §7.1: también mezcla para Crespo y Giannakis (2019) y Giannakis (2024a), o fuera de sus listas.",
    f"export const GRUPO_CYG_MEZ = {J(GRUPO_CYG_MEZ)};",
    f"export const ORDEN_CYG_MEZ = {J(ORDEN_CYG_MEZ)};",
    "// Anexo §7.2: las demás inscripciones citadas, [clave, datación, texto, certeza (s, d, n; x, sin clasificar), clasificación], y su grupo.",
    f"export const OTRAS_MEZ = {J(OTRAS_MEZ)};",
    f"export const GRUPO_OTRAS_MEZ = {J(GRUPO_OTRAS_MEZ)};",
    f"export const ORDEN_OTRAS_MEZ = {J(ORDEN_OTRAS_MEZ)};",
    "// Las listas de Crespo y Giannakis (2019) y Giannakis (2024a) (scripts/mezcla_crespo_giannakis.json; hasta la v106, anexo §7.3),",
    "// con la clasificación vigente de la tesis.",
    f"export const BIBLIO_MEZ = {J(BIBLIO_MEZ)};",
    "// Las 52 de los autores que la tesis clasifica de otro modo, agrupadas por el motivo (§4.1-§4.5), y las 34 mezclas de la tesis que no recogen.",
    f"export const DIVERGENCIAS_MEZ = {J(DIVERGENCIAS_MEZ)};",
    f"export const NO_RECOGIDAS_MEZ = {J(NO_RECOGIDAS_MEZ)};",
    "// Tablas 1-5 (§4): las inscripciones que no muestran mezcla dialectal, una por inscripción, agrupadas por el motivo que las deshace.",
    f"export const APARENTES_MEZ = {J(APARENTES_MEZ)};",
    f"// Texto de {DOC_MEZ.stem}: la vista lo resume en Frontera.jsx (desde el 28 nov. 2026 no se reproduce el capítulo).",
    "",
    "// ── Cap. 14: los dialectos minoritarios (DIALECTO_MACRO = Otros)",
    f"export const TOTAL_MIN = {len(G['min'])};",
    f"export const CERTEZA_MIN = {J(certeza(G['min']))};",
    f"export const DIALECTOS_MIN = {J(apiladas(G['min'], 'DIALECTO_CLEAN', MIN.DIALECTO, MIN.ORDEN))};",
    f"export const CHRONO_MIN = {J(DA.crono(G['min']))};",
    f"export const THEMES_MIN = {J(DA.temas(G['min']))};",
    f"export const ADSCRIPCION_MIN = {J(DA.filas_js('min'))};",
    "// Las trece inscripciones (anexo 7.1), con el texto del Excel; certeza: s, d, n.",
    f"export const INSCRIPCIONES_MIN = {J(INSC_MIN)};",
    f"// Texto de {DOC_MIN.stem}: §3-§5.",
    f"export const APARTADOS_MIN = {J(APARTADOS_MIN)};",
    "",
    "// ── Cap. 15: las inscripciones no jónico-áticas (DIALECTO_MACRO = NO JON-ÁT); el anexo (§6: clave, datación, texto,",
    "// certeza, motivo de la duda y rasgos visibles), en anexoNoJonAt.json",
    f"export const TOTAL_NJA = {len(G['nja'])};",
    f"export const CERTEZA_NJA = {J(certeza(G['nja']))};",
    f"export const CHRONO_NJA = {J(DA.crono(G['nja']))};",
    f"export const THEMES_NJA = {J(DA.temas(G['nja']))};",
    "export const ALF_NJA_PIE = [", *ALF_PIE, "];",
    "// Rasgos visibles (nja_9) y dialectos compatibles (nja_10): número de inscripciones.",
    f"export const RASGOS_NJA = {J(RASGOS)};",
    f"export const COMPATIBLES_NJA = {J(COMPAT)};",
    "// Las inscripciones con ᾱ según su fila en la tabla de dialectos compatibles (columna de rasgos del anexo).",
    f"export const ALFA_COMPAT_NJA = {J(ALFA_COMPAT)};",
    "// Palabras conservadas por inscripción en cada grupo (figura nja_1_palabras; criterio de palabras_conservadas.py, sobre",
    "// la columna Text de todo el Excel): media redondeada a un decimal, mediana y número de inscripciones.",
    f"export const PALABRAS_NJA = {J(PALABRAS)};",
    f"export const ADSCRIPCION_NJA = {J(ADS_NJA)};",
    f"// Texto de {DOC_NJA.stem}: §1, §3 y §4.",
    f"export const POR_QUE_NJA = {J(POR_QUE_NJA)};",
    f"export const RASGOS_TXT_NJA = {J(RASGOS_TXT_NJA)};",
    f"export const COMPATIBLES_TXT_NJA = {J(COMPATIBLES_TXT_NJA)};",
    "",
]
SALIDA.write_text("\n".join(partes), encoding="utf-8")
print(f"frontera.js: mezcla {len(G['mez'])}, minoritarios {len(G['min'])}, no jónico-áticas {len(G['nja'])}; anexo {len(anexo)}")

# ── inscriptions.json: las inscripciones de las tablas y las citadas en Frontera.jsx ──
citadas = {"DVC 81B", "DVC 2888B", "DVC 315A", "DVC 987B", "DVC 2667A", "DVC 2176", "DVC 1630A", "DVC 1562A", "DVC 257A",
            "DVC 304B", "DVC 2098A", "DVC 2481A", "DVC 1613A", "DVC 1131B", "DVC 2848A", "DVC 3869B", "DVC 33B", "DVC 2383A",
            "DVC 1376A", "DVC 3523B", "DVC 1025A+B", "Lhôte 133A", "DVC 729A", "DVC 1410", "Lhôte 11", "Lhôte 6A",
            "DVC 1012A", "DVC 2160", "DVC 2225A", "DVC 480B", "DVC 3977A", "DVC 2217A", "DVC 172A", "DVC 1993A", "DVC 2496B"}
for t in ("mez", "min", "nja"):
    citadas.update(DA.claves_indice(DA.filas_js(t) if t != "nja" else ADS_NJA))
citadas.update(DA.claves_indice([{"dvcs": [a[0] for a in ANEXO_MEZ + OTRAS_MEZ] + [clave_cap(b["ref"]) for b in BIBLIO_MEZ]}]))
# Las citadas en el texto de la mezcla que muestra la vista (§1-§6), para que sus referencias se enlacen.
from comun import Excel, citas  # noqa: E402
EX = Excel()
for xs in (CONCEPTO_MEZ, NUMEROS_MEZ, TIPOLOGIA_MEZ, EXPLICACIONES_MEZ):
    citadas.update(citas([p for x in xs for p in x["paras"]], EX))
citadas.update(("Lhôte " + d["id"][4:]) if d["id"].startswith("LOD ") else "DVC " + d["id"] for d in INSC_MIN)
DA.actualizar_indice(df, citadas)
