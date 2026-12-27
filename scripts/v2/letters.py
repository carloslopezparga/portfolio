"""Rótulo del tejado: saca los contornos de las letras de Big Shoulders Display (OFL) a un JSON pequeño.

Uso: python3 scripts/v2/letters.py <BigShouldersDisplay-latin.woff2> > components/v2/world/letters.json
La fuente es la misma que usa MotionForge (public/fonts, SIL OFL). Solo se guardan las letras del rótulo.
"""
import json
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

TEXT = "CARLOS LÓPEZ PARGA INDUFORUM 2027"
font = TTFont(sys.argv[1])
if "fvar" in font:
    font = instantiateVariableFont(font, {a.axisTag: (760 if a.axisTag == "wght" else a.defaultValue) for a in font["fvar"].axes})
upm = font["head"].unitsPerEm
cmap, gs, hmtx = font.getBestCmap(), font.getGlyphSet(), font["hmtx"]
r = lambda v: round(v / upm, 4)
out = {}
for ch in sorted(set(TEXT)):
    name = cmap[ord(ch)]
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    cmds = []
    for op, pts in pen.value:
        if op == "moveTo":
            cmds.append(["M", r(pts[0][0]), r(pts[0][1])])
        elif op == "lineTo":
            cmds.append(["L", r(pts[0][0]), r(pts[0][1])])
        elif op == "qCurveTo":
            *off, end = pts
            for i, p in enumerate(off):  # puntos implícitos entre controles consecutivos (TrueType)
                q = end if i == len(off) - 1 else ((p[0] + off[i + 1][0]) / 2, (p[1] + off[i + 1][1]) / 2)
                cmds.append(["Q", r(p[0]), r(p[1]), r(q[0]), r(q[1])])
        elif op == "curveTo":
            a, b, c = pts
            cmds.append(["C", r(a[0]), r(a[1]), r(b[0]), r(b[1]), r(c[0]), r(c[1])])
        elif op == "closePath":
            cmds.append(["Z"])
    out[ch] = {"w": r(hmtx[name][0]), "d": cmds}
json.dump(out, sys.stdout, ensure_ascii=False, separators=(",", ":"))
