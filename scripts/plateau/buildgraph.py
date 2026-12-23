"""Derive game routing lines from PLATEAU tran LOD2 roadway polygons via morphological thinning."""
import sys,os
from geo import xy,roads
from shapely import unary_union,make_valid,MultiLineString,LineString,segmentize,Point
from shapely.geometry import Polygon,box,shape
from shapely.ops import transform
import json,math,itertools,collections
import numpy as np
from PIL import Image,ImageDraw
x0,z0,x1,z1=-575,-1000,190,760
bounds=box(x0,z0,x1,z1)
def project(p,k):
 return ((p[0]-x0)*k,(p[1]-z0)*k)
def raster(g,k,col,d):
 if g.is_empty:return
 if g.geom_type=='Polygon':
  d.polygon([project(p,k) for p in g.exterior.coords],fill=col)
  for h in g.interiors:d.polygon([project(p,k) for p in h.coords],fill=0)
 elif hasattr(g,'geoms'):
  for part in g.geoms:raster(part,k,col,d)
def layers():
 rs=list(roads());ids={p['road_id'] for _,p in rs}
 missing=[]
 for f in json.load(open('tran1.geojson'))['features']:
  p=f['properties']
  if p['road_id'] not in ids and p['road_type']!='都市高速道路' and p['section'] not in ('高架橋','トンネル'):
   g=transform(xy,shape(f['geometry'])).intersection(bounds)
   if not g.is_empty:
    missing.append(g);print('gap',p['gml_name'],[round(v,1) for v in g.bounds],round(g.area))
 def layer(types):
  return unary_union([g for g,p in rs if p['tran_function'] in types and p['road_type']!='都市高速道路' and g.intersects(bounds)],grid_size=.02).intersection(bounds)
 return layer(('車道部','車道交差部')),layer(('歩道部',)),layer(('島',)),unary_union(missing,grid_size=.02)
def base(layers,k=1):
 im=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)));d=ImageDraw.Draw(im)
 for g,c in zip(layers,['#66849b','#d1c891','#264638','#9e524a']):
  raster(g,k,c,d)
 for i in range(-500,200,100):
  for j in range(-900,800,100):
   d.text(project((i,j),k),f'{i},{j}',fill='#ffffff')
 return im,d
if __name__=='__main__':
 L=layers()
 im,d=base(L)
 im.save('base.png')
 import pickle;pickle.dump(L,open('layers.dat','wb'))
