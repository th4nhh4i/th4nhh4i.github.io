import csv
import json
from math import hypot

with open("signals.csv", encoding="utf-8-sig", newline="") as f:
    rows = csv.reader(f)
    next(rows)
    lights = [(float(r[4]), float(r[5]), " ".join(r[2].split()))
              for r in rows if len(r) > 5 and r[4].startswith("121.") and r[5]]

with open("areas.json", encoding="utf-8-sig") as f:
    lots = [o for o in json.load(f)["elements"]
            if o.get("tags", {}).get("amenity") == "parking"]

matches = []
for lot in lots:
    pts = [(p["lon"], p["lat"]) for p in lot.get("geometry", [])]
    if len(pts) < 3:
        continue
    cx = sum(x for x, y in pts) / len(pts)
    cy = sum(y for x, y in pts) / len(pts)
    xy = [((x-cx)*100920, (y-cy)*110780) for x, y in pts]
    edges = [(b[0]-a[0], b[1]-a[1]) for a, b in zip(xy, xy[1:])]
    dx, dy = max(edges, key=lambda e: hypot(*e))
    size = hypot(dx, dy)
    if not size:
        continue
    u, v = dx/size, dy/size
    def axes(x, y):
        return x*u + y*v, y*u - x*v

    a, b = zip(*(axes(x, y) for x, y in xy))
    width, length = sorted([max(a)-min(a), max(b)-min(b)])
    if not (7 < width < 60 and 22 < length < 110):
        continue
    for lon, lat, name in lights:
        if not 24.966 < lat < 25.158:
            continue
        ex, ey = (cx-lon)*100920, (cy-lat)*110780
        if hypot(ex, ey) >= 90:
            continue
        if min(hypot(x+ex, y+ey) for x, y in xy) > 31:
            continue
        along, across = axes(ex, ey)
        sign = 1 if along >= 0 else -1
        near = min(sign*(t+along) for t in a)
        side = max(sign*(t+across) for t in b)
        score = (abs(near-8) + abs(side+8)
                 + 0.85*abs(width-18) + 0.60*abs(length-39))
        matches.append((round(score), name, round(width), round(length), lat, lon))

print(len(lights), "dòng tín hiệu,", len(lots), "bãi xe,", len(matches), "cặp")
for rank, (score, name, w, h, lat, lon) in enumerate(sorted(matches)[:5], 1):
    print(f"{rank}. {name} | {w} × {h} m | {lat}, {lon} | điểm {score}")
