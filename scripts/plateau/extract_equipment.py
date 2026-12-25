"""Offline extraction from the two pinned underground CityGML members (Python 3.10+)."""
import argparse
from collections import Counter
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

from extract_floors import MEMBER, SOURCES, source

GML = '{http://www.opengis.net/gml}'
HREF = '{http://www.w3.org/1999/xlink}href'
PRIMARY = {'BuildingInstallation', 'IntBuildingInstallation', 'Door', 'Window', 'ClosureSurface'}
BOUNDARIES = {'OuterCeilingSurface', 'WallSurface', 'OuterFloorSurface'}
BATCH_BYTES = 920_000  # uncompressed JSON, keep whole features in one file


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode()


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def kind(tag, name, code):
    if code:
        return code  # Keep the original 2025 function, including ambiguous EF_35.
    if tag in BOUNDARIES:
        return 'landingSurface'
    if tag in ('Door', 'Window', 'ClosureSurface'):
        return {'Door': 'door', 'Window': 'window', 'ClosureSurface': 'closure'}[tag]
    if 'エスカレータ' in name:
        return 'escalator'
    if '階段' in name or 'Stair' in name:
        if re.search(r' Run \d+$', name):
            return 'run'
        if re.search(r' Landing \d+$', name):
            return 'landing'
        return 'stair'
    if '柱' in name:
        return 'column'
    if '壁' in name or 'Wall' in name:
        return 'wall'
    if name.startswith('TWSI_point'):
        return 'twsi'
    return 'other'


def geometry(geo, uid):
    # Lossless at binary64 precision. Preserve face order, winding and holes.
    # Each ring has an implicit closing index. Polygon identity = feature ID + ordinal.
    vertices, faces, fingerprints = {}, [], []
    for poly in geo.iter(GML+'Polygon'):
        face, rings = [], []
        for edge in poly:
            if edge.tag != GML+('interior' if face else 'exterior'):
                raise ValueError(f'Unexpected polygon {uid}')
            data = edge.findtext(GML+'LinearRing/'+GML+'posList', '')
            nums = list(map(float, data.split()))
            if (len(nums) < 9 or len(nums) % 3 or not all(map(math.isfinite, nums))
                    or nums[:3] != nums[-3:]):
                raise ValueError(f'Bad ring {uid}')
            xyz = [tuple(nums[i:i+3]) for i in range(0, len(nums)-3, 3)]
            face.append([vertices.setdefault(v, len(vertices)) for v in xyz])
            rings.append(xyz)
        if not face:
            raise ValueError(f'Empty face {uid}')
        faces.append(face)
        fingerprints.append(sha(encode(rings)))
    if not faces or any(HREF in el.attrib for el in geo.iter()):
        raise ValueError(f'Empty or referenced geometry {uid}')
    return list(vertices), faces, sha(''.join(sorted(fingerprints)).encode())


def parse(path, year, records):
    groups, rooms, seen, signatures = [], [], set(), {}
    owner = None
    crs = None
    with source(path) as stream:
        for event, el in ET.iterparse(stream, events=('start', 'end')):
            tag = el.tag.rsplit('}', 1)[-1]
            uid = el.get(GML+'id')
            if event == 'start':
                if tag == 'Room':
                    owner = uid
                if tag == 'Envelope':
                    crs = el.get('srsName')
                continue
            if tag in PRIMARY or tag in BOUNDARIES:
                name = el.findtext(GML+'name', '')
                if tag in PRIMARY or re.search(r' Landing \d+$', name):
                    if not uid or uid in seen:
                        raise ValueError(f'Missing/repeated ID {uid}')
                    seen.add(uid)
                    code = el.findtext('{*}function')
                    geo = el.find('{*}lod4Geometry')
                    if geo is None:
                        geo = el.find('{*}lod4MultiSurface')
                    if geo is None or len(geo) != 1:
                        raise ValueError(f'Expected one LOD4 geometry for {uid}')
                    vertices, faces, signature = geometry(geo, uid)
                    item = dict(id=uid, type=tag, name=name, kind=kind(tag, name, code),
                                owner=owner, geometry=geo[0].tag.rsplit('}', 1)[-1])
                    if code:
                        item['function'] = code
                    # Equality is strictly per class/year, independent of face order.
                    signatures.setdefault((tag, signature), []).append(item)
                    # Preserve, but flag, degenerate A-B-A rings in the source.
                    short = [i for i, f in enumerate(faces) if any(len(set(r)) < 3 for r in f)]
                    if short:
                        item['degenerateFaces'] = short
                    item.update(vertices=vertices, faces=faces)
                    records.append(item)
                el.clear()
            elif tag == 'Room':
                meta = dict(index=len(rooms), id=uid, name=el.findtext(GML+'name', ''))
                space = el.find('.//{*}IfcSpace')
                if space is not None:
                    meta['ifc'] = {key: space.findtext('{*}'+key) for key in
                                   ('name', 'objectType', 'longName') if space.findtext('{*}'+key)}
                rooms.append(meta)
                el.clear()
                owner = None
            elif tag in ('UndergroundBuilding', 'CityObjectGroup') and el.find('{*}parent') is not None:
                members = [m.attrib[HREF].removeprefix('#') for m in el.findall('{*}groupMember')]
                h = el.find('.//{*}IfcBuildingStorey/{*}elevation')
                group = dict(id=uid, name=el.findtext(GML+'name', ''), members=members)
                if h is not None:
                    if h.get('uom') != 'm':
                        raise ValueError('Unexpected storey unit')
                    group['elevationM'] = float(h.text)
                groups.append(group)
                el.clear()
            elif tag in ('InteriorWallSurface', 'CeilingSurface', 'FloorSurface', 'lod4Solid'):
                el.clear()
    # A named run/landing can appear *after* an anonymous stair with the same geometry.
    for equivalents in signatures.values():
        named = next((r for r in equivalents if r['kind'] in ('run', 'landing')), equivalents[0])
        for item in equivalents:
            if item is not named:
                item['duplicateOf'] = named['id']
    ids = [r['id'] for r in rooms]
    if (not crs or not crs.endswith('/6697') or len(ids) != SOURCES[year][0]
            or len(set(ids)) != len(ids) or sorted(ids) != sorted(m for g in groups for m in g['members'])):
        raise ValueError('Unexpected room coverage or CRS')
    return dict(groups=groups, rooms=rooms)


def compress(rows):
    raw = b'[' + b',\n'.join(rows) + b']\n'
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode='wb', compresslevel=6, mtime=0) as z:
        z.write(raw)
    return buffer.getvalue(), sha(raw)


def write(year, path, out):
    with source(path) as stream:
        digest = hashlib.sha256()
        while block := stream.read(1 << 20):
            digest.update(block)
    if digest.hexdigest() != SOURCES[year][2]:
        raise ValueError(f'Wrong CityGML release for {year}')
    rows = []
    meta = parse(path, year, rows)
    meta_name = f'{year}-rooms.json'
    raw = b'{\n' + b',\n'.join(
        encode(key)+b': [\n'+b',\n'.join(map(encode, items))+b'\n]' for key, items in meta.items()
    ) + b'\n}\n'
    (out/meta_name).write_bytes(raw)
    summary = dict(year=year, gmlSha256=digest.hexdigest(), roomFile=meta_name,
                   roomSha256=sha(raw), rooms=len(meta['rooms']), groups=len(meta['groups']),
                   features=len(rows), byType=dict(Counter(r['type'] for r in rows)),
                   byKind=dict(Counter(r['kind'] for r in rows)),
                   repeats=sum('duplicateOf' in r for r in rows),
                   faces=sum(len(r['faces']) for r in rows),
                   degenerateFaces=sum(len(r.get('degenerateFaces', [])) for r in rows),
                   holes=sum(len(f)-1 for r in rows for f in r['faces']))
    print(summary, flush=True)
    files = []

    def flush(batch):
        compressed, hash_value = compress(batch)
        filename = f'{year}-{len(files):03}.json.gz'
        (out/filename).write_bytes(compressed)
        files.append(dict(file=filename, count=len(batch), jsonSha256=hash_value))

    batch, size = [], 0
    for row in rows:
        data = encode(row)
        if batch and size+len(data) > BATCH_BYTES:
            flush(batch)
            batch, size = [], 0
        batch.append(data)
        size += len(data)
    if batch:
        flush(batch)
    return dict(**summary, files=files)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source2023', type=Path)
    parser.add_argument('source2025', type=Path)
    parser.add_argument('out', type=Path, help='new output directory')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=False)
    manifest = dict(schema=1, member=MEMBER, crs='EPSG:6697', axes=['lat_deg', 'lon_deg', 'h_m'],
                    releases=[write(2023, args.source2023, args.out),
                              write(2025, args.source2025, args.out)])
    (args.out/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf-8')
