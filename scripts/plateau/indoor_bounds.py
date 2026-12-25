"""Read CityGML LOD4 floor bounds in the application's existing grid.

Use on a locally obtained official GML or ZIP. This is an alignment sanity
check, not a substitute for verified doors, levels, or public circulation.
Do not export individual rooms or infer accessible routes from file names.
"""
import argparse
from contextlib import contextmanager
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET
from zipfile import ZipFile

@contextmanager
def sources(path):
    if path.suffix.lower() == ".zip":
        with ZipFile(path) as z:
            for_name = [name for name in z.namelist() if "/ubld/" in name and name.endswith(".gml")]
            if not for_name:
                raise ValueError("ZIP has no ubld CityGML")
            # Open one file at a time rather than extracting all rooms.
            yield ((name, z.open(name)) for name in for_name)
    else:
        yield ((path.name, path.open("rb")),)

def scan(stream):
    rooms = groups = floors = vertices = 0
    in_floor = 0
    low = [math.inf] * 3
    high = [-math.inf] * 3
    c,s = math.cos(math.radians(14)),math.sin(math.radians(14))
    for event, element in ET.iterparse(stream, events=("start", "end")):
        tag = element.tag.rsplit("}", 1)[-1]
        if event == "start":
            if tag == "Room": rooms += 1
            if tag == "UndergroundBuilding": groups += 1
            if tag == "FloorSurface":
                in_floor += 1
                floors += 1
            continue
        if tag == "posList" and in_floor:
            raw = (element.text or "").split()
            if len(raw) % 3: raise ValueError("Expected 3D coordinate list")
            for i in range(0, len(raw), 3):
                lat,lon,h = map(float, raw[i:i+3])
                if not (34 < lat < 37 and 138 < lon < 141):
                    raise ValueError("Expected EPSG:6697 lat/lon/height")
                e,n=(lon-139.7645)*90520,(lat-35.68145)*110950
                for j,value in enumerate((c*e-s*n,-s*e-c*n,h)):
                    low[j]=min(low[j],value);high[j]=max(high[j],value)
                vertices += 1
        if tag == "FloorSurface": in_floor -= 1
        element.clear()
    return dict(rooms=rooms,groups=groups,floors=floors,vertices=vertices,
                grid_min=[round(v,3) for v in low] if vertices else None,
                grid_max=[round(v,3) for v in high] if vertices else None)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    args = parser.parse_args()
    with sources(args.source) as files:
        for name, handle in files:
            with handle:
                print(json.dumps({"file": name, **scan(handle)}, ensure_ascii=False))
