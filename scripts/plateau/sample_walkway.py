"""Sample PLATEAU LOD3 sidewalk heights at street-grid controls, without modifying the site.

python scripts/plateau/sample_walkway.py points.json path/to/udx/tran/*_tran_6697_op.gml
Input is a JSON array of {id, x, z}, in the published street grid (metres).
Only an explicit --max-distance allows using a point outside a sidewalk.
"""
import argparse
import json
import math
from pathlib import Path
from xml.etree import ElementTree as ET

GML = '{http://www.opengis.net/gml}'
TRAN = '{http://www.opengis.net/citygml/transportation/2.0}'
EPS = 1e-7  # metres, numerical tie tolerance only
C, S = math.cos(math.radians(14)), math.sin(math.radians(14))


def grid(lat, lon, height):
    # Same street frame as geo.xy, with no mesh-decoder or GIS dependencies.
    east, north = (lon - 139.7645) * 90520, (lat - 35.68145) * 110950
    return (C * east - S * north, -S * east - C * north, height)


def triangles(file, stats):
    crs = None
    for _, el in ET.iterparse(file):
        if el.tag == GML + 'Envelope':
            crs = el.get('srsName', '')
            if not crs.endswith(('/6697', ':6697')) or el.get('srsDimension', '3') != '3':
                raise ValueError(f'{file}: expected EPSG:6697, 3D coordinates')
        if el.tag == TRAN + 'TrafficArea':
            if not crs:
                raise ValueError(f'{file}: missing source CRS')
            # Chiyoda 2025 codelists/TrafficArea_function.xml: 2000 = 歩道部.
            if el.findtext(TRAN + 'function', '').strip() == '2000':
                for p in el.iterfind(TRAN + 'lod3MultiSurface//' + GML + 'Polygon'):
                    ring = p.find(GML + 'exterior/' + GML + 'LinearRing')
                    pos = ring.find(GML + 'posList') if ring is not None else None
                    if pos is None or p.find(GML + 'interior') is not None:
                        stats['unsupported'] += 1
                        continue
                    if pos.get('srsName', crs) != crs or pos.get('srsDimension', '3') != '3':
                        raise ValueError(f'{file}: inconsistent position CRS or dimension')
                    coords = list(map(float, pos.text.split()))
                    if len(coords) != 12 or coords[:3] != coords[-3:] or not all(map(math.isfinite, coords)):
                        stats['unsupported'] += 1
                        continue
                    a, b, c = (grid(*coords[i:i+3]) for i in (0, 3, 6))
                    det = (b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])
                    if abs(det) < 1e-10:
                        stats['degenerate'] += 1
                        continue
                    stats['triangles'] += 1
                    yield a, b, c, det, el.get(GML+'id'), p.get(GML+'id')
            el.clear()
        if el.tag.endswith('}cityObjectMember'):
            el.clear()


def closest(x, z, a, b, c, det):
    dx, dz = x-a[0], z-a[1]
    u = (dx*(c[1]-a[1]) - dz*(c[0]-a[0])) / det
    v = ((b[0]-a[0])*dz - (b[1]-a[1])*dx) / det
    if min(u, v, 1-u-v) >= -1e-12:
        return 0., (1-u-v)*a[2] + u*b[2] + v*c[2]
    # Off the face, sample the closest edge. Never extrapolate a slope.
    def edge(p, q):
        sx, sz = q[0]-p[0], q[1]-p[1]
        t = max(0., min(1., ((x-p[0])*sx + (z-p[1])*sz)/(sx*sx+sz*sz)))
        return math.hypot(x-p[0]-t*sx, z-p[1]-t*sz), p[2] + t*(q[2]-p[2])
    return min(edge(a,b), edge(b,c), edge(c,a))


def sample(points, files, limit=0.):
    if not math.isfinite(limit) or limit < 0:
        raise ValueError('max-distance must be nonnegative and finite')
    if not isinstance(points, list) or not points:
        raise ValueError('expected a non-empty JSON list')
    found = {}
    for p in points:
        key = p['id']
        if not isinstance(key, str) or not key.strip() or key in found:
            raise ValueError('each id must be a unique non-empty string')
        if not all(type(p[k]) in (int, float) and math.isfinite(p[k]) for k in ('x','z')):
            raise ValueError(f'{key}: invalid street coordinates')
        found[key] = (math.inf, [])
    stats = dict(triangles=0, degenerate=0, unsupported=0)
    for file in files:
        for a,b,c,det,feature,poly in triangles(file, stats):
            left, right = min(a[0],b[0],c[0]), max(a[0],b[0],c[0])
            top, bottom = min(a[1],b[1],c[1]), max(a[1],b[1],c[1])
            for p in points:
                key, x, z = p['id'], p['x'], p['z']
                best, hits = found[key]
                if max(left-x, x-right, top-z, z-bottom) > best+EPS:
                    continue
                distance, h = closest(x,z,a,b,c,det)
                if distance > best+EPS:
                    continue
                if distance < best-EPS:
                    hits = []
                hits.append((h, file.name, feature, poly, (a[2],b[2],c[2])))
                found[key] = min(distance, best), hits
    results = []
    for p in points:
        distance, hits = found[p['id']]
        result = dict(id=p['id'], x=p['x'], z=p['z'], height_m=None,
                      distance_m=None, status='no_data')
        if hits:
            h, src, feature, poly, heights = hits[0]
            result.update(distance_m=round(distance,6), file=src, traffic_area=feature,
                          polygon=poly, vertex_range_m=[min(heights),max(heights)],
                          tied_faces=len(hits))
            if distance > limit:
                result['status'] = 'outside'
            elif any(abs(candidate[0]-h) > 1e-6 for candidate in hits):
                # An overlapping elevated structure is not an unambiguous ground tie.
                result['status'] = 'ambiguous'
                result['candidate_heights_m'] = sorted({round(t[0],6) for t in hits})
            else:
                result.update(status='edge' if distance else 'inside', height_m=round(h,6))
        results.append(result)
    return dict(crs='EPSG:6697', surface='TrafficArea 2000 LOD3', max_distance_m=limit,
                sources=[p.name for p in files], counts=stats, points=results)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('points', type=Path)
    cli.add_argument('files', type=Path, nargs='+')
    cli.add_argument('--max-distance', type=float, default=0., help='allowed edge distance in metres')
    args = cli.parse_args()
    try:
        data = sample(json.loads(args.points.read_text(encoding='utf-8-sig')), args.files, args.max_distance)
    except (ValueError, KeyError, TypeError, OSError, ET.ParseError) as error:
        cli.error(str(error))
    print(json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False))
