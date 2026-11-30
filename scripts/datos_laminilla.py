"""Genera src/data/laminilla.js: la laminilla de I.Dodone DVC 3007A y 3008A (M1021) que muestra la pantalla de inicio.

Fuentes (FACSÍMILES, raíz de OneDrive), dos facsímiles del mismo dibujo, publicado en Candel Lozano (2026):
  · FACSÍMIL 3007+3008.jpg: contorno, grietas y las letras de las dos inscripciones.
  · Μ1021 - I. DODONE DVC 3008A.jpg: el mismo dibujo, solo con las letras de 3008A.
Las letras de 3007A son las que están en el primero y no en el segundo. Todo se vectoriza en los píxeles del facsímil.

Uso:  py scripts/datos_laminilla.py
"""
import json
from pathlib import Path

import cv2
import numpy as np

FAC = Path(__file__).resolve().parents[2] / "FACSÍMILES"
OUT = Path(__file__).resolve().parents[1] / "src" / "data" / "laminilla.js"
# Líneas del texto por la altura (px del facsímil) y palabras de 3008A con un rasgo tesalio, por su anchura.
LINEAS = [(200, 345), (345, 462), (462, 620)]
RASGOS = {1: (1, 787, 1300), 2: (1, 1300, 2420), 3: (2, 0, 1000)}   # n: (línea, x0, x1)


def leer(nombre):
    return (cv2.imdecode(np.fromfile(FAC / nombre, np.uint8), cv2.IMREAD_GRAYSCALE) < 128).astype(np.uint8)


def trazado(cs, dx=0, dy=0):
    out = []
    for c in cs:
        a = cv2.approxPolyDP(c, 1.2, True)[:, 0]
        if len(a) > 2:
            out.append("M" + "L".join(f"{x - dx},{y - dy}" for x, y in a) + "Z")
    return "".join(out)


todo, s3008 = leer("FACSÍMIL 3007+3008.jpg"), leer("Μ1021 - I. DODONE DVC 3008A.jpg")
# Contorno: el exterior del trazado completo.
ext, _ = cv2.findContours(todo, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
borde = max(ext, key=cv2.contourArea)
X, Y, W, H = cv2.boundingRect(borde)
forma = "M" + "L".join(f"{(x - X) / W:.4f},{(y - Y) / H:.4f}" for x, y in cv2.approxPolyDP(borde, 2, True)[:, 0]) + "Z"

# Contorno y grietas: la mayor componente de 3008A; el resto de 3008A son letras, y lo que solo está en el completo, 3007A.
n, lab, st, cen = cv2.connectedComponentsWithStats(s3008, 8)
mayor = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
grietas = (lab == mayor).astype(np.uint8)
# La grieta atraviesa la Ν de λιμένι: ese tramo (línea 2, x 1150-1250) se cuenta como letra.
NU = np.zeros_like(grietas); NU[345:462, 1150:1250] = 1
grietas &= 1 - NU
s3007 = todo & (1 - cv2.dilate(s3008, np.ones((7, 7), np.uint8)))

letras = []
for ins, m in (("3008A", s3008 & (1 - grietas)), ("3007A", s3007)):
    k, lb, stt, cc = cv2.connectedComponentsWithStats(m, 8)
    for i in range(1, k):
        x, y, w, h, a = stt[i]
        if a < 60 or not any(y0 <= cc[i][1] < y1 for y0, y1 in LINEAS):
            continue
        cs, _ = cv2.findContours((lb == i).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        linea = next(j for j, (y0, y1) in enumerate(LINEAS) if y0 <= cc[i][1] < y1)
        letras.append({"ins": ins, "l": linea, "x": int(cc[i][0]), "d": trazado(cs), "b": [int(x), int(y), int(x + w), int(y + h)]})
letras.sort(key=lambda t: (t["l"], t["x"]))

cajas = {}
for r, (li, x0, x1) in RASGOS.items():
    bs = [t["b"] for t in letras if t["ins"] == "3008A" and t["l"] == li and x0 <= t["x"] < x1]
    cajas[r] = [min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)]

gs, _ = cv2.findContours(grietas, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
datos = {
    "viewBox": f"{X} {Y} {W} {H}", "forma": forma, "grietas": trazado(gs),
    "letras": [{k: t[k] for k in ("ins", "d")} for t in letras], "rasgos": cajas,
}
OUT.write_text(
    "// Generado por scripts/datos_laminilla.py desde los facsímiles de I.Dodone DVC 3007A y 3008A (FACSÍMILES). No editar.\n"
    "// viewBox y trazados en píxeles del facsímil; forma, normalizada a 0-1 (clipPathUnits objectBoundingBox).\n"
    f"export const LAMINILLA = {json.dumps(datos, ensure_ascii=False)};\n", encoding="utf-8")
print(OUT, OUT.stat().st_size, "bytes;", sum(t["ins"] == "3008A" for t in letras), "letras de 3008A,",
      sum(t["ins"] == "3007A" for t in letras), "de 3007A; rasgos", cajas)
