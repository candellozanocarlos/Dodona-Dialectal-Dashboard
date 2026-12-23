"""Genera src/data/introduccion.js (Introducción, Parte I y caps. 5 y 6 de la tesis): el corpus por edición, los grupos
dialectales con su certeza, los alfabetos epicóricos y la cronología, con las mismas funciones y cifras que las figuras int_1
a int_4; los dialectos compatibles y las formas del epíteto de Zeus. El atlas no reproduce
el texto de esos capítulos, sino un resumen propio (src/chapters/Introduccion.jsx e IntroduccionGraficos.jsx): de los capítulos
vigentes se comprueban las cifras que cita el resumen y se añaden a inscriptions.json las inscripciones citadas.

Fuentes: DVC_v5_FINAL.xlsx, hoja Datos (DIALECTO_MACRO, DIALECTO_SUB, DIALECTO_CERTEZA, ALFABETO_GRUPO_v2, Date),
PYTHON/SEABORN-ALTAIR/graficos_introduccion.py (GRUPOS, N, grupo_de), graficos_no_jonico_aticas.py (COMPATIBLES, tabla 42) y grafico_naios.py,
e INTRODUCCIÓN Y PARTE I y CAPS. 5 Y 6 vigentes.

Uso:  py scripts/datos_introduccion.py
"""
import json
import os
import re
import sys
import tempfile
from pathlib import Path

import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = Path(__file__).resolve().parents[1]
UVA = RAIZ.parent
GRAF = UVA / "PYTHON" / "SEABORN-ALTAIR"
EXCEL = UVA / "CAPÍTULOS TESIS" / "DVC_v5_FINAL.xlsx"
SALIDA = RAIZ / "src" / "data" / "introduccion.js"

for v in ("OUT_DIR", "OUT_DIR_ALTAIR"):
    os.environ.setdefault(v, tempfile.gettempdir())
os.environ.setdefault("EXCEL_DVC", str(EXCEL))
sys.path.insert(0, str(GRAF))
import graficos_dialecto_altair as al  # noqa: E402
import graficos_introduccion as I  # noqa: E402
from graficos_dialecto_pandas import ROTULO_SIGLO, parse_fecha, siglo_macro  # noqa: E402
from comun import Excel, anadir_a_indice, parrafos, ultima  # noqa: E402

J = lambda x: json.dumps(x, ensure_ascii=False)
df = pd.read_excel(EXCEL, sheet_name="Datos")
assert len(df) == I.N["total"], len(df)

# int_1: inscripciones con y sin características dialectales, por edición
solo_lhote = df["No DVC"].isna() & df["Editions"].astype(str).str.startswith("Lhôte")   # las seis publicadas aparte solo cuentan en el total
CORPUS = []
for etq, x in (("Corpus completo", df), ("I.Dodone DVC", df[df["No DVC"].notna()]), ("Solo en I.Dodone Lhôte", df[solo_lhote])):
    con = int(x["DIALECTO_MACRO"].notna().sum())
    CORPUS.append({"name": etq, "con": con, "sin": len(x) - con})
assert CORPUS[0]["con"] == I.N["clasificadas"]

# int_2: grupos dialectales con su certeza, en el orden de la antigua tabla 1
cl = df[df["DIALECTO_MACRO"].notna()].copy()
cl["grupo"] = cl.apply(I.grupo_de, axis=1)
GRUPOS = []
for etq, g in I.GRUPOS:
    x = cl[cl["grupo"] == g]
    c = x["DIALECTO_CERTEZA"].value_counts()
    GRUPOS.append({"name": etq.replace("\n", " "), "segura": int(c.get("Seguro", 0)), "dudosa": int(c.get("Dudoso", 0)),
                   "nombre": int(c.get("Solo nombre/alfabeto", 0)), "color": al.MACRO_COLORES[g]})
assert sum(g["segura"] + g["dudosa"] + g["nombre"] for g in GRUPOS) == I.N["clasificadas"]
CERTEZA = {k: int((cl["DIALECTO_CERTEZA"] == e).sum()) for k, e in
           (("seguras", "Seguro"), ("dudosas", "Dudoso"), ("nombre", "Solo nombre/alfabeto"))}
assert CERTEZA == {"seguras": I.N["Seguro"], "dudosas": I.N["Dudoso"], "nombre": I.N["Solo nombre/alfabeto"]}

# int_3: alfabetos epicóricos identificados
s = df["ALFABETO_GRUPO_v2"].dropna()
s = s[~s.isin(["Reformado / Desconocido", "Milesio / Desconocido"])].value_counts()
assert int(s.sum()) == I.N["epicoricos"]
COLOR_ALF = {"Corintio": "corintio", "Dodona": "dodona", "Élide": "elide", "Eubea": "eubea", "Magna Grecia / Sicilia": "magnaGrecia",
             "Occidental / Calcídica": "occidental", "Tesalio / Beocio": "tesalio", "Tesalio": "tesalio", "Beocio": "beocio",
             "Epirota": "epirota"}
ROTULO_ALF = {"Dodona": "Local de Dodona (I.Dodone Lhôte)", "Magna Grecia / Sicilia": "Magna Grecia o Sicilia", "Occidental / Calcídica": "Occidental o calcídico",
              "Tesalio / Beocio": "Tesalio o beocio", "Mégara / Sición": "Mégara o Sición", "Eubea": "Eubeo", "Otros": "Otros"}
ALFABETOS = [{"name": ROTULO_ALF.get(k, k), "value": int(v), "clave": COLOR_ALF.get(k, "otros")} for k, v in s.items()]

# int_4: cronología por siglos y transiciones (§2.3.3)
serie = df["Date"].map(lambda x: siglo_macro(parse_fecha(x))).value_counts()
assert int(serie.sum()) == I.N["total"]
CRONO = [{"period": ROTULO_SIGLO[k], "n": int(serie[k]), "siglo": k} for k in ROTULO_SIGLO if k in serie.index]

# Capítulos vigentes: las cifras que cita el resumen del atlas han de estar en el texto (si cambian allí, hay que revisarlo).
DOCX = ultima("PARTE I. INTRODUCCIÓN", "**/INTRODUCCIÓN Y PARTE I_v*.docx")
DOCX56 = ultima("PARTE I. INTRODUCCIÓN", "**/CAPS. 5 Y 6*_v*.docx")
textos = [re.sub(r"</?i>", "", t) for d in (DOCX, DOCX56) for _, t in parrafos(d)]
todo = "\n".join(textos)
miles = lambda n: f"{n:,}".replace(",", ".")
n_v_iv = sum(d["n"] for d in CRONO if d["siglo"] in ("V", "V-IV", "IV"))
assert n_v_iv / I.N["total"] > 0.9, n_v_iv
for frase in ("más de nueve de cada diez inscripciones", "la mediana es de dos palabras conservadas",
              "unas 880 inscripciones", "unas 530", "unas 200", f"{miles(I.N['total'])} inscripciones", f"solo {miles(I.N['clasificadas'])} (el",
              f"{I.N['epicoricos']} (el 4,3%)"):
    assert frase in todo, frase

# Dialectos compatibles (cap. 6.4; cap. 7.6, §4, tabla 42): no jónico-áticas de cada conjunto. D, griego occidental; B, beocio;
# H, tesalio de Histiótide; T, resto del tesalio; L, lesbio; A, arcadio-chipriota (mismo orden que COMPATIBLES y datos_frontera.py).
import graficos_no_jonico_aticas as NJA  # noqa: E402
COMPAT = dict(zip(["DBHTLA", "DBH", "DHT", "DB", "DBHTL", "DBHTA", "DBHT", "DH"], (n for _, _, n in NJA.COMPATIBLES)))
assert [d.split("\n")[0] for d, _, _ in NJA.COMPATIBLES[:4]] == ["Cualquiera salvo", "Dórico, beocio o", "Dórico o tesalio", "Dórico o beocio"]

# Figuras 4 y 5 de la tesis (cap. 2.2): Νάϊος y Νᾶος, en total y por periodos, y por grupo dialectal y periodo, con las
# cifras de grafico_naios.py (FILAS y CRUCE; recuento del 6 dic. 2026 sobre el Excel).
import grafico_naios as NA  # noqa: E402
NAIOS = [{"name": n.replace("\n", " "), "con": a, "sin": b} for n, a, b in NA.FILAS]
NAIOS_CRUCE = {"periodos": [p.replace("\n", " ") for p in NA.PERIODOS],
               "filas": [{"name": g, "celdas": [{"con": a, "sin": b} for a, b in v]} for g, v in NA.CRUCE.items()]}
total = NAIOS_CRUCE["filas"][0]["celdas"]
assert [(d["con"], d["sin"]) for d in NAIOS[1:]] == [(x["con"], x["sin"]) for x in total]
assert NAIOS[0]["con"] == sum(x["con"] for x in total) and NAIOS[0]["sin"] == sum(x["sin"] for x in total)
for j, x in enumerate(total):   # cada periodo: el total del corpus es la suma de los grupos
    assert (x["con"], x["sin"]) == (sum(f["celdas"][j]["con"] for f in NAIOS_CRUCE["filas"][1:]),
                                    sum(f["celdas"][j]["sin"] for f in NAIOS_CRUCE["filas"][1:])), j
# Al índice, las citas de los capítulos y las del resumen del atlas (“I.Dodone DVC 194A y 195B”, <Ref src="DVC" id="1" />).
REF = re.compile(r"I\.Dodone (DVC|Lhôte) (\d+\w*)((?:(?:,\s*|\s+[ye]\s+)\d+\w*)*)")
vistas = "\n".join((RAIZ / "src" / "chapters" / f).read_text(encoding="utf-8") for f in ("Introduccion.jsx", "IntroduccionGraficos.jsx"))
citadas = {f"{c} {x}" for p in [*textos, vistas] for c, a, b in REF.findall(p) for x in [a, *re.findall(r"\d+\w*", b)]}
citadas |= {f"{c} {x}" for c, x in re.findall(r'src="(DVC|Lhôte)" id="(\w+)"', vistas)}
NUEVAS = anadir_a_indice(citadas, Excel())

partes = [
    "// Generado por scripts/datos_introduccion.py: no editar a mano.",
    "// Introducción, Parte I y caps. 5 y 6 de la tesis: las cifras de las figuras int_1 a int_4 (graficos_introduccion.py), con",
    f"// los datos de DVC_v5_FINAL.xlsx (hoja Datos), comprobadas con {DOCX.name} y {DOCX56.name}.",
    "",
    f"export const TOTAL_INSCRIPCIONES = {I.N['total']};",
    f"export const TOTAL_EPICORICAS = {I.N['epicoricos']};",
    "// int_1: inscripciones con y sin características dialectales, por edición.",
    f"export const CORPUS_INT = {J(CORPUS)};",
    "// int_2: grupos dialectales (orden de la antigua tabla 1) con su certeza y el color de su macrogrupo.",
    f"export const GRUPOS_INT = {J(GRUPOS)};",
    f"export const CERTEZA_INT = {J(CERTEZA)};",
    "// int_3: alfabetos epicóricos (ALFABETO_GRUPO_v2); clave: color de ALFABETO_COLORS.",
    f"export const ALFABETOS_INT = {J(ALFABETOS)};",
    "// int_4: cronología por siglos y transiciones; siglo: clave de SIGLO_COLORS.",
    f"export const CHRONO_INT = {J(CRONO)};",
    "// No jónico-áticas de cada conjunto de dialectos compatibles (cap. 7.6, §4): D, griego occidental; B, beocio; H, tesalio de",
    "// Histiótide; T, resto del tesalio; L, lesbio; A, arcadio-chipriota.",
    f"export const COMPAT_INT = {J(COMPAT)};",
    "// Figuras 4 y 5 de la tesis (cap. 2.2; grafico_naios.py): formas del epíteto con iota (Νάϊος) y sin ella (Νᾶος), en total",
    "// y por periodos (int_5_naios), y por grupo dialectal y periodo (int_7_naios_cruce), según la datación de la edición.",
    f"export const NAIOS_INT = {J(NAIOS)};",
    f"export const NAIOS_CRUCE_INT = {J(NAIOS_CRUCE)};",
    "",
]
SALIDA.write_text("\n".join(partes), encoding="utf-8")
print("introduccion.js:", CORPUS[0], CERTEZA, len(ALFABETOS), "alfabetos,", len(CRONO), "periodos")
print(J(ALFABETOS)); print(J(CRONO))
print("Capítulos:", DOCX.name, "·", DOCX56.name)
print(COMPAT)
print("inscripciones añadidas al índice:", NUEVAS)
