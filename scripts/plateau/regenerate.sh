#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
cp "$here"/*.py "$here/sources.json" "$scratch/"
cd "$scratch"
for lod in 1 2; do
  python download.py "$lod"
  python extract.py "$lod"
done
python buildgraph.py
python route.py
python getb.py 0
python getb.py 1
python getb.py 2
python convert.py
python upper.py
python export.py
python upper_mesh.py
cp skylines.js "$here/../../client/data/skylines.js"
cp tokyo.js "$here/../../client/data/tokyo.js"
