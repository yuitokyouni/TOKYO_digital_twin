"""Extract 2023 B1 room shells from the pinned PLATEAU GML or its ZIP.

Run: python3 scripts/plateau/extract-b1-shell.py INPUT [OUTPUT.json.gz]
Coordinates stay in EPSG:6697 axis order. A room boundary alone cannot establish
physical passability. ClosureSurface and installation walls remain separate.
"""
import argparse
import gzip
import hashlib
import xml.etree.ElementTree as ET
from pathlib import Path

from extract_equipment import GML, HREF, encode, geometry, sha
from extract_floors import SOURCES, source

GROUP = 'grp_c9a88138-20bf-4f12-af26-9b588bc38bcc'
OUTPUT = Path(__file__).resolve().parents[2] / 'data/plateau/equipment/2023-b1-shell.json.gz'
BLDG = '{http://www.opengis.net/citygml/building/2.0}'


def shell(room, index):
    uid = room.attrib[GML+'id']
    holes, walls = [], []
    # Same Room/FloorSurface/posList document order as extract_floors.py.
    ordinal = 0
    for floor in room.iter(BLDG+'FloorSurface'):
        for edge in floor.iter():
            if edge.tag in (GML+'exterior', GML+'interior'):
                if len(list(edge.iter(GML+'posList'))) != 1:
                    raise ValueError(f'Unexpected floor ring in {uid}')
                if edge.tag == GML+'interior':
                    holes.append(ordinal)
                ordinal += 1
    for wall in room.iter(BLDG+'InteriorWallSurface'):
        wid = wall.attrib[GML+'id']
        # Preserve order, winding, holes and binary64 precision, as in equipment.
        vertices, faces, _ = geometry(wall, wid)
        walls.append(dict(id=wid, vertices=vertices, faces=faces))
    return dict(index=index, id=uid, holes=holes, walls=walls)


def extract(path):
    digest = hashlib.sha256()
    with source(path) as stream:
        while chunk := stream.read(1 << 20):
            digest.update(chunk)
    if digest.hexdigest() != SOURCES[2023][2]:
        raise ValueError('Expected the 2023 PLATEAU underground GML member')

    # Group membership is by xlink, room index by GML document order.
    rooms, members = [], []
    active = None
    with source(path) as stream:
        for event, el in ET.iterparse(stream, events=('start', 'end')):
            if event == 'start':
                if el.tag == BLDG+'Room' or el.get(GML+'id') == GROUP:
                    active = el
                continue
            if active is el:
                if el.tag == BLDG+'Room':
                    rooms.append(shell(el, len(rooms)))
                else:
                    members.extend(m.attrib[HREF].removeprefix('#')
                                   for m in el.findall('{*}groupMember'))
                active = None
            if active is None:
                el.clear()

    ids = set(members)
    selected = [room for room in rooms if room['id'] in ids]
    walls = [wall for room in selected for wall in room['walls']]
    if (len(rooms) != SOURCES[2023][0] or len(members) != 123 or len(ids) != 123
            or {room['id'] for room in selected} != ids or len(selected) != 123
            or len(walls) != 123 or len({w['id'] for w in walls}) != 123
            or sum(len(w['faces']) for w in walls) != 2280
            or sum(len(room['holes']) for room in selected) != 19):
        raise ValueError('Unexpected B1 coverage')
    return encode(dict(year=2023, group=GROUP, gmlSha256=digest.hexdigest(),
                       rooms=selected)) + b'\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('output', type=Path, nargs='?', default=OUTPUT)
    args = parser.parse_args()
    raw = extract(args.input)
    with args.output.open('wb') as out:
        with gzip.GzipFile(filename='', fileobj=out, mode='wb', compresslevel=9, mtime=0) as z:
            z.write(raw)
    print(f'{args.output} ({args.output.stat().st_size} bytes), JSON SHA-256 {sha(raw)}')


if __name__ == '__main__':
    main()
