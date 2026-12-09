from __future__ import annotations

import html
import json
import math
from dataclasses import dataclass

GAP = 40
LONG = 900
PAD = 12

_FONTS = {2: "Helvetica,Arial,sans-serif", 3: "ui-monospace,Menlo,monospace", 8: "ui-monospace,Menlo,monospace"}


@dataclass(frozen=True)
class Figure:
    id: str
    width: int
    height: int
    text: str
    svg: str


def is_scene(data: bytes) -> bool:
    head = data[:4096]
    return head.lstrip()[:1] == b"{" and b'"excalidraw"' in head and b'"elements"' in data


def read_scene(data: bytes) -> tuple[str, list[Figure]]:
    scene = json.loads(data.decode("utf-8-sig"))
    files = scene.get("files") or {}
    els = [e for e in scene.get("elements", []) if not e.get("isDeleted")]
    boxes = [_bbox(e) for e in els]
    parent = list(range(len(els)))

    def find(a: int) -> int:
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    def is_long(i: int) -> bool:
        b = boxes[i]
        return els[i]["type"] in ("line", "arrow") and max(b[2] - b[0], b[3] - b[1]) > LONG

    order = sorted((i for i in range(len(els)) if not is_long(i)), key=lambda i: boxes[i][0])
    for pos, i in enumerate(order):
        a = boxes[i]
        for j in order[pos + 1:]:
            b = boxes[j]
            if b[0] > a[2] + GAP:
                break
            if b[1] <= a[3] + GAP and a[1] <= b[3] + GAP:
                parent[find(i)] = find(j)

    groups: dict[int, list[int]] = {}
    for i in range(len(els)):
        groups.setdefault(find(i), []).append(i)
    ordered = sorted(groups.values(), key=lambda g: (round(min(boxes[i][1] for i in g) / 400), min(boxes[i][0] for i in g)))

    figures: list[Figure] = []
    parts: list[str] = []
    for group in ordered:
        kinds = [els[i]["type"] for i in group]
        words = [els[i].get("text", "").strip() for i in sorted(group, key=lambda i: (boxes[i][1], boxes[i][0])) if els[i]["type"] == "text"]
        words = [w for w in words if w]
        if sum(1 for k in kinds if k != "text") >= 2 or "image" in kinds:
            x0 = min(boxes[i][0] for i in group) - PAD
            y0 = min(boxes[i][1] for i in group) - PAD
            w = max(boxes[i][2] for i in group) + PAD - x0
            h = max(boxes[i][3] for i in group) + PAD - y0
            fid = f"f{len(figures) + 1:03d}"
            body = "".join(_render(els[i], x0, y0, files) for i in sorted(group))
            svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {_n(w)} {_n(h)}" role="img">{body}</svg>'
            figures.append(Figure(fid, round(w), round(h), " | ".join(t.replace("\n", " ") for t in words)[:300], svg))
            parts.append(f"<!-- figure {fid} -->")
        if words:
            parts.append("\n".join(words))
    return "\n\n".join(parts), figures


def sheet(figures: list[Figure]) -> str:
    cells = "".join(
        '<div style="display:inline-block;vertical-align:top;margin:6px;border:1px solid #ccc;padding:6px">'
        f'<b>{f.id}</b> {f.width}x{f.height}<br><img src="{f.id}.svg" style="max-width:440px;max-height:300px"></div>'
        for f in figures
    )
    return f'<!doctype html><meta charset="utf-8"><body style="font:14px sans-serif;background:#fff">{cells}</body>\n'


def _bbox(e: dict) -> tuple[float, float, float, float]:
    if e["type"] in ("line", "arrow") and e.get("points"):
        xs = [e["x"] + p[0] for p in e["points"]]
        ys = [e["y"] + p[1] for p in e["points"]]
        return min(xs), min(ys), max(xs), max(ys)
    return e["x"], e["y"], e["x"] + e.get("width", 0), e["y"] + e.get("height", 0)


def _n(v: float) -> str:
    return f"{v:.1f}".rstrip("0").rstrip(".")


def _stroke(e: dict) -> str:
    s = f'stroke="{html.escape(e.get("strokeColor") or "#1e1e1e")}" stroke-width="{_n(e.get("strokeWidth", 1) * 1.2)}"'
    style = e.get("strokeStyle")
    if style == "dashed":
        s += ' stroke-dasharray="8 8"'
    if style == "dotted":
        s += ' stroke-dasharray="2 6"'
    return s + ' stroke-linecap="round" stroke-linejoin="round"'


def _fill(e: dict) -> str:
    color = e.get("backgroundColor")
    if not color or color == "transparent":
        return 'fill="none"'
    return f'fill="{html.escape(color)}"' + ("" if e.get("fillStyle") == "solid" else ' fill-opacity=".55"')


def _head(p: tuple[float, float], q: tuple[float, float], width: float) -> str:
    angle = math.atan2(q[1] - p[1], q[0] - p[0])
    size = min(14 + width * 3, math.hypot(q[0] - p[0], q[1] - p[1]) * 0.6 + 6)
    out = ""
    for side in (-0.45, 0.45):
        out += f" M{_n(q[0] - size * math.cos(angle + side))} {_n(q[1] - size * math.sin(angle + side))} L{_n(q[0])} {_n(q[1])}"
    return out


def _render(e: dict, ox: float, oy: float, files: dict) -> str:
    kind = e["type"]
    x, y = e["x"] - ox, e["y"] - oy
    w, h = e.get("width", 0), e.get("height", 0)
    out = ""
    if kind == "rectangle":
        radius = min(min(w, h) * 0.12, 16) if e.get("roundness") else 0
        out = f'<rect x="{_n(x)}" y="{_n(y)}" width="{_n(w)}" height="{_n(h)}" rx="{_n(radius)}" {_fill(e)} {_stroke(e)}/>'
    elif kind == "ellipse":
        out = f'<ellipse cx="{_n(x + w / 2)}" cy="{_n(y + h / 2)}" rx="{_n(w / 2)}" ry="{_n(h / 2)}" {_fill(e)} {_stroke(e)}/>'
    elif kind == "diamond":
        pts = f"{_n(x + w / 2)},{_n(y)} {_n(x + w)},{_n(y + h / 2)} {_n(x + w / 2)},{_n(y + h)} {_n(x)},{_n(y + h / 2)}"
        out = f'<polygon points="{pts}" {_fill(e)} {_stroke(e)}/>'
    elif kind in ("line", "arrow"):
        pts = [(x + p[0], y + p[1]) for p in e.get("points", [])]
        if len(pts) < 2:
            return ""
        if e.get("roundness") and len(pts) > 2:
            d = f"M{_n(pts[0][0])} {_n(pts[0][1])}"
            for i in range(len(pts) - 1):
                p0, p1, p2, p3 = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
                d += (f" C{_n(p1[0] + (p2[0] - p0[0]) / 6)} {_n(p1[1] + (p2[1] - p0[1]) / 6)}"
                      f" {_n(p2[0] - (p3[0] - p1[0]) / 6)} {_n(p2[1] - (p3[1] - p1[1]) / 6)} {_n(p2[0])} {_n(p2[1])}")
        else:
            d = "M" + " L".join(f"{_n(a)} {_n(b)}" for a, b in pts)
        if e.get("endArrowhead"):
            d += _head(pts[-2], pts[-1], e.get("strokeWidth", 1))
        if e.get("startArrowhead"):
            d += _head(pts[1], pts[0], e.get("strokeWidth", 1))
        closed = kind == "line" and len(pts) > 3 and abs(pts[0][0] - pts[-1][0]) < 2 and abs(pts[0][1] - pts[-1][1]) < 2
        fill = _fill(e) if closed else 'fill="none"'
        out = f'<path d="{d}" {fill} {_stroke(e)}/>'
    elif kind == "text":
        size = e.get("fontSize", 20)
        line_height = e.get("lineHeight", 1.25) * size
        align = e.get("textAlign", "left")
        anchor = {"left": "start", "center": "middle", "right": "end"}.get(align, "start")
        tx = x + w / 2 if align == "center" else x + w if align == "right" else x
        font = _FONTS.get(e.get("fontFamily", 1), "inherit")
        out = f'<text font-size="{_n(size)}" fill="{html.escape(e.get("strokeColor") or "#1e1e1e")}" text-anchor="{anchor}" style="font-family:{font}">'
        for i, line in enumerate(e.get("text", "").split("\n")):
            out += f'<tspan x="{_n(tx)}" y="{_n(y + i * line_height + size * 0.92)}">{html.escape(line) or " "}</tspan>'
        out += "</text>"
    elif kind == "image":
        url = (files.get(e.get("fileId")) or {}).get("dataURL", "")
        if not url.startswith("data:image/"):
            return ""
        out = f'<image x="{_n(x)}" y="{_n(y)}" width="{_n(w)}" height="{_n(h)}" preserveAspectRatio="none" href="{html.escape(url)}"/>'
    angle, opacity = e.get("angle", 0), e.get("opacity", 100)
    if out and (angle or opacity < 100):
        rotate = f' transform="rotate({_n(math.degrees(angle))} {_n(x + w / 2)} {_n(y + h / 2)})"' if angle else ""
        fade = f' opacity="{opacity / 100}"' if opacity < 100 else ""
        out = f"<g{rotate}{fade}>{out}</g>"
    return out
