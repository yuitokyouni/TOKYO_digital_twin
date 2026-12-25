"""Recover the 2023 Tokyo underground grid from its Yaesu overlap with 2025.

This offline check prints registration diagnostics, never route geometries.
Run with two local PLATEAU files as described in register_rail.md.
"""
import argparse
import json
import math
from pathlib import Path
from xml.parsers import expat
from zipfile import ZipFile

import numpy as np
from scipy.signal import fftconvolve
from scipy.spatial import cKDTree

MEMBER = "udx/ubld/53394611_ubld_6697_op.gml"
PIVOT = np.array([1300., 700.])
TARGET = np.array([410., 0.])
C, S = math.cos(math.radians(14)), math.sin(math.radians(14))


def floors(stream, rounded):
    """Stream Room floor rings, excluding walls, equipment and ceilings."""
    rooms = {}
    in_floor = False
    room = parts = None

    def start(tag, attrs):
        nonlocal room, in_floor, parts
        key = tag.rsplit("}", 1)[-1]
        if key == "Envelope" and not attrs.get("srsName", "").endswith("/6697"):
            raise ValueError("Expected EPSG:6697")
        if key == "Room":
            room = attrs["http://www.opengis.net/gml}id"]
            if room in rooms:
                raise ValueError("Duplicate room id")
            rooms[room] = []
        elif key == "FloorSurface":
            in_floor = True
        elif key == "posList" and room and in_floor:
            parts = []

    def characters(data):
        if parts is not None:
            parts.append(data)

    def end(tag):
        nonlocal room, in_floor, parts
        key = tag.rsplit("}", 1)[-1]
        if key == "Room":
            room = None
        elif key == "FloorSurface":
            in_floor = False
        elif key == "posList" and parts is not None:
            lat, lon, h = np.fromstring(''.join(parts), sep=' ').reshape(-1, 3).T
            parts = None
            east, north = (lon - 139.7645) * 90520, (lat - 35.68145) * 110950
            p = np.column_stack((C * east - S * north, -S * east - C * north, h))
            if not np.isfinite(p).all() or not np.allclose(p[0], p[-1], rtol=0, atol=1e-5):
                raise ValueError(f"Invalid floor ring in {room}")
            rooms[room].append(np.round(p, 3) if rounded else p)

    reader = expat.ParserCreate(namespace_separator="}")
    reader.StartElementHandler = start
    reader.EndElementHandler = end
    reader.CharacterDataHandler = characters
    reader.ParseFile(stream)
    return rooms


def load(path, rounded):
    if path.suffix.lower() == ".zip":
        with ZipFile(path) as archive:
            members = [p for p in archive.namelist() if p.endswith(MEMBER)]
            if len(members) != 1:
                raise ValueError(f"Expected one {MEMBER} in {path}")
            with archive.open(members[0]) as data:
                return floors(data, rounded)
    with path.open("rb") as data:
        return floors(data, rounded)


def yaesu(rings):
    x, z, _ = np.concatenate(rings).mean(axis=0)
    weight = sum(abs((np.diff(p[:, 0]) * (p[1:, 1] + p[:-1, 1])).sum()) / 2 for p in rings)
    return 920 < x < 1570 and z > 575 and weight >= 4


def samples(rooms, select):
    points = []
    for rings in rooms.values():
        if not rings or (select and not yaesu(rings)):
            continue
        for poly in rings:
            for a, b in zip(poly[:-1, :2], poly[1:, :2]):
                n = math.ceil(np.linalg.norm(a - b) * 2)
                if n:
                    points.append(np.linspace(a, b, n, endpoint=False))
    return np.vstack(points)


def rotation(degrees):
    a = math.radians(degrees)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, s], [-s, c]])


def raster(p):
    out = np.zeros((800, 800))
    x, z = np.clip(np.rint(p + 400).astype(int), 0, 799).T
    out[x, z] = 1.
    return out


def coarse(source, target):
    fixed = raster(target - TARGET)
    best = None
    for angle in np.arange(-84., -75., .25):
        moving = raster((source - PIVOT) @ rotation(angle))
        corr = fftconvolve(fixed, moving[::-1, ::-1], "same")[300:500, 300:500]
        peak = np.unravel_index(np.argmax(corr), corr.shape)
        if best is None or corr[peak] > best[0]:
            best = (corr[peak], np.r_[angle, TARGET + np.array(peak) - 100])
    return best[1]


def register(points, params):
    return (points - PIVOT) @ rotation(params[0]) + params[1:]


def refine(points, tree, seed):
    """Trim distant matches, then fit rotation and translation with SVD."""
    params = seed
    for tolerance in [1.5] * 15 + [.7] * 20 + [.35] * 15:
        dist, near = tree.query(register(points, params))
        keep = dist < tolerance
        if keep.sum() < 100:
            raise ValueError("Insufficient geometric overlap")
        a, b = points[keep] - PIVOT, tree.data[near[keep]]
        am, bm = a.mean(axis=0), b.mean(axis=0)
        u, _, vh = np.linalg.svd((a - am).T @ (b - bm))
        r = u @ vh
        if np.linalg.det(r) <= 0:
            raise ValueError("Reflected solution")
        params = np.r_[math.degrees(math.atan2(r[0, 1], r[0, 0])), bm - am @ r]
    return params


def audit(source, target):
    a, b = samples(source, True), samples(target, False)
    tree = cKDTree(b)
    seed = coarse(a, b)
    fit = refine(a, tree, seed)
    dist = tree.query(register(a, fit))[0]
    split = [refine(a[mask], tree, seed) for mask in (a[:, 0] > 1300, a[:, 0] <= 1300)]
    # This landing was not used in the Yaesu fit. Compare its top vertices
    # with the approximate east edge of the game's M12 cut, not a survey.
    stair = np.concatenate(source["room_cc742dab-0fc7-4176-a134-9fb1c9eafc35"])
    lip = register(stair[stair[:, 2] == stair[:, 2].max(), :2], fit).mean(axis=0)
    diagnostics = {
        "room_counts": [len(source), len(target)],
        "edge_sample_counts": [len(a), len(b)],
        "seed_deg_x_z": seed.tolist(),
        "fit_deg_x_z": fit.round(8).tolist(),
        "rotation_for_row_vectors": rotation(fit[0]).round(8).tolist(),
        "split_deg_x_z": np.round(split, 6).tolist(),
        "distances_p10_p30_p40_p50_m": np.percentile(dist, [10, 30, 40, 50]).round(4).tolist(),
        "M12_top_mean_x_z": lip.round(3).tolist(),
        "M12_to_v37_m": round(float(np.linalg.norm(lip - [116.3, -143])), 3),
    }
    print(json.dumps(diagnostics, indent=2))
    # Guard against using a different vintage or coordinate order by mistake.
    if len(source) != 736 or len(target) != 25 or (len(a), len(b)) != (35656, 83754):
        raise ValueError("Unexpected source counts; check the data releases")
    if not np.all(np.abs(fit - [-79.2273893, 352.65968558, 12.25866716]) < [.01, .05, .05]):
        raise ValueError("Check the selected files, units and sampling")
    if any(abs(part[0] - fit[0]) > .10 for part in split) or np.median(dist) > 3:
        raise ValueError("Poor agreement between overlap regions")
    if diagnostics["M12_to_v37_m"] > 8:
        raise ValueError("Check the separate M12 control")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source_2023", type=Path)
    cli.add_argument("target_2025", type=Path)
    args = cli.parse_args()
    audit(load(args.source_2023, True), load(args.target_2025, False))
