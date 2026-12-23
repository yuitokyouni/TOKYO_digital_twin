"""Convert PLATEAU MVT LOD2 polygons to a cropped WGS84 GeoJSON collection.
Dependencies: pip install mapbox-vector-tile shapely pyproj
Fetch: python download.py; then python extract.py
No road centerlines or turn permissions are implied by these polygon classifications.
"""
from download import ROOT,bounds,z,url,files
from collections import defaultdict,Counter
import json,math,gzip,sys
import mapbox_vector_tile
from shapely.geometry import shape,box,mapping
from shapely import unary_union,make_valid
from shapely.ops import transform
from shapely.affinity import translate
def polygons(g):
 if g.is_empty:return []
 if g.geom_type=='Polygon':return [g]
 if g.geom_type in ('MultiPolygon','GeometryCollection'):return [p for part in g.geoms for p in polygons(part)]
 return []
def extract(lod=2):
 geoms=defaultdict(list);attrs={}; n=0; tiles=files(lod)
 for x,y,href,dest in tiles:
  data=dest.read_bytes()
  if data[:2]==b'\x1f\x8b':data=gzip.decompress(data)
  layers=mapbox_vector_tile.decode(data,default_options={'y_coord_down':True})
  for layer in layers.values():
   assert layer['extent']==65536
   for f in layer['features']:
    p=f['properties'];k=p['gml_id']
    a=json.loads(p['attributes']);parent=a.get('ancestors',[a])[0]
    props={'gml_id':k,'road_id':parent['gml:id'],'gml_name':p.get('gml_name',''),
      'tran_function':p['tran_function'],'section':p.get('uro_RoadStructureAttribute_uro_sectionType',''),
      'road_type':parent.get('tran:function','')}
    if k in attrs:assert props==attrs[k], k
    attrs[k]=props
    g=shape(f['geometry'])
    if not g.is_valid:g=make_valid(g)
    geoms[k].extend(polygons(translate(g,xoff=(x-tiles[0][0])*65536,yoff=(y-tiles[0][1])*65536)))
    n+=1
 def proj(x,y):
  norm=2**z
  return round((x/65536+tiles[0][0])/norm*360-180,9), round(math.degrees(math.atan(math.sinh(math.pi*(1-2*(y/65536+tiles[0][1])/norm)))),9)
 area=box(*bounds)
 out=[]
 for k in sorted(geoms):
  # A tile has a buffer around its nominal limits. Union per unique feature
  # before clipping, to avoid cracks along tile boundaries and duplicate roads.
  g=unary_union(geoms[k],grid_size=1)
  if g.is_empty:continue
  g=transform(proj,g)
  if not g.is_valid:g=make_valid(g)
  g=unary_union(polygons(g.intersection(area)))
  if g.is_empty:continue
  assert g.geom_type in ('Polygon','MultiPolygon') and g.is_valid
  out.append({'type':'Feature','geometry':mapping(g),'properties':attrs[k]})
 fc={'type':'FeatureCollection','name':f'PLATEAU Chiyoda 13101 tran LOD{lod} 2025','attribution':'国土交通省 PLATEAU 交通（道路）モデル（千代田区）2025年度を加工','url':url(lod),'bbox':bounds,'features':out}
 (ROOT/f'tran{lod}.geojson').write_text(json.dumps(fc,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
 print('input',n,'distinct',len(geoms),'in AOI',len(out),'geom',Counter(f['geometry']['type'] for f in out))
 print(Counter((f['properties']['tran_function'],f['properties']['section']) for f in out))
 print('distinct roads',len(set(f['properties']['road_id'] for f in out)))
if __name__=='__main__':extract(int(sys.argv[1]) if len(sys.argv)>1 else 2)
