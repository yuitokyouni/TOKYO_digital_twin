"""PLATEAU 地下街の床を抽出し、位置合わせ用にオフラインで読み戻す。

extract は原本のうち Room > FloorSurface > posList のみを保存する。
restore の出力は register_rail.load() 専用の最小XML。CityGMLの代替ではない。
"""
import argparse
import hashlib
import json
import re
from contextlib import contextmanager
from pathlib import Path
from xml.parsers import expat
from xml.sax.saxutils import quoteattr
from zipfile import ZipFile

MEMBER = 'udx/ubld/53394611_ubld_6697_op.gml'
ROOT = Path(__file__).resolve().parents[2] / 'data/plateau/floors'
# 区画番号は原本の順序に依存する。別版を誤って混入させない。
SOURCES = {
    2023: (736, 3374, 'afe15ade573e2b62917f70081540f04db24fb61c49bbc6dad60d27bdf4da5211'),
    2025: (25, 2515, '8593fe799f8a37254981bbb4ab7cddea2743e9a01d32d8b077e1e2976b07b5af'),
}
LIMIT = 330000


@contextmanager
def source(path):
    if path.suffix.lower() == '.zip':
        with ZipFile(path) as z:
            entry, = [p for p in z.namelist() if p.endswith(MEMBER)]
            with z.open(entry) as f:
                yield f
    else:
        with path.open('rb') as f:
            yield f


def read(path, year):
    rooms = {}
    room = parts = None
    floor = False
    crs = ''

    def start(tag, attrs):
        nonlocal room, parts, floor, crs
        name = tag.rsplit('}', 1)[-1]
        if name == 'Envelope':
            crs = attrs['srsName']
        elif name == 'Room':
            room = attrs['http://www.opengis.net/gml}id']
            if room in rooms:
                raise ValueError('Duplicate Room ID')
            rooms[room] = []
        elif name == 'FloorSurface':
            floor = True
        elif name == 'posList' and room and floor:
            parts = []

    def end(tag):
        nonlocal room, parts, floor
        name = tag.rsplit('}', 1)[-1]
        if name == 'Room':
            room = None
        elif name == 'FloorSurface':
            floor = False
        elif name == 'posList' and parts is not None:
            words = ''.join(parts).split()
            if len(words) % 3 or len(words) < 12:
                raise ValueError(f'Invalid ring in {room}')
            # Preserve decimal text and source axis order without rounding.
            xyz = [','.join(words[i:i+3]) for i in range(0, len(words), 3)]
            ring = '[[' + '],['.join(xyz) + ']]'
            json.loads(ring)  # Require valid JSON number syntax.
            rooms[room].append(ring)
            parts = None

    reader = expat.ParserCreate(namespace_separator='}')
    reader.StartElementHandler = start
    reader.EndElementHandler = end
    reader.CharacterDataHandler = lambda s: parts.append(s) if parts is not None else None
    sha = hashlib.sha256()
    with source(path) as f:
        while block := f.read(1024 * 1024):
            sha.update(block)
            reader.Parse(block, False)
        reader.Parse(b'', True)
    if not crs.endswith('/6697') or (len(rooms), sum(map(len, rooms.values())), sha.hexdigest()) != SOURCES[year]:
        raise ValueError(f'Unexpected source for {year}, check GML release and CRS')
    return rooms


def split(rooms):
    # Large rooms span files. The pair (index, firstRing) orders the parts.
    for index, (uid, rings) in enumerate(rooms.items()):
        first = 0
        while True:
            prefix = json.dumps(dict(index=index, id=uid, firstRing=first), separators=(',', ':'))[:-1]
            prefix += ',"rings":[\n'
            last, size = first, len(prefix)
            while last < len(rings) and size + len(rings[last]) + 10 < LIMIT:
                size += len(rings[last]) + 2
                last += 1
            if last == first and rings:
                raise ValueError('Oversized ring')
            yield prefix + ',\n'.join(rings[first:last]) + '\n]}'
            if last == len(rings):
                break
            first = last


def chunks(rooms):
    rows, size = [], 0
    for row in split(rooms):
        if rows and size + len(row) + 8 > LIMIT:
            yield '[\n' + ',\n'.join(rows) + '\n]\n'
            rows, size = [], 0
        rows.append(row)
        size += len(row) + 2
    yield '[\n' + ',\n'.join(rows) + '\n]\n'


def extract(year, path, folder):
    rooms = read(path, year)
    folder.mkdir(parents=True, exist_ok=True)
    for i, chunk in enumerate(chunks(rooms)):
        file = folder / f'{year}-{i:03}.json'
        file.write_bytes(chunk.encode('utf-8'))
        print(file, len(chunk))


def restore(year, folder, dest):
    rooms = {}
    for path in sorted(folder.glob(f'{year}-*.json')):
        for part in json.loads(path.read_bytes(), parse_float=str):
            uid = part['id']
            if uid not in rooms:
                rooms[uid] = []
            if uid != next(reversed(rooms)) or part['index'] != len(rooms)-1 or part['firstRing'] != len(rooms[uid]):
                raise ValueError(f'Missing or disordered floor rings at {path} / {uid}')
            rooms[uid].extend(part['rings'])
    if (len(rooms), sum(map(len, rooms.values()))) != SOURCES[year][:2]:
        raise ValueError(f'Incomplete floor extract for {year}')
    lines = ['<floors xmlns:gml="http://www.opengis.net/gml">',
             '<gml:Envelope srsName="http://www.opengis.net/def/crs/EPSG/0/6697" srsDimension="3"/>']
    for uid, rings in rooms.items():
        lines.append(f'<Room gml:id={quoteattr(uid)}><FloorSurface>')
        for ring in rings:
            raw = ' '.join(str(v) for xyz in ring for v in xyz)
            if any(len(xyz) != 3 for xyz in ring) or not re.fullmatch(r'[-0-9 .eE+]+', raw):
                raise ValueError(f'Invalid coordinates in {uid}')
            lines.append(f'<gml:posList>{raw}</gml:posList>')
        lines.append('</FloorSurface></Room>')
    lines.append('</floors>')
    dest.mkdir(parents=True, exist_ok=True)
    path = dest / f'{year}.xml'
    path.write_bytes(('\n'.join(lines) + '\n').encode('utf-8'))
    print(path, len(rooms), 'rooms')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--data', type=Path, default=ROOT)
    commands = cli.add_subparsers(dest='command', required=True)
    extract_cli = commands.add_parser('extract')
    extract_cli.add_argument('gml_2023', type=Path)
    extract_cli.add_argument('gml_2025', type=Path)
    commands.add_parser('restore').add_argument('dest', type=Path)
    args = cli.parse_args()
    if args.command == 'extract':
        extract(2023, args.gml_2023, args.data)
        extract(2025, args.gml_2025, args.data)
    else:
        for release in SOURCES:
            restore(release, args.data, args.dest)
