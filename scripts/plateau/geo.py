import glob, json, struct,math,os,sys
import DracoPy,numpy as np,pyproj,shapely as sh
from shapely.geometry import Polygon,box,shape
from shapely.ops import transform
lon0,lat0=139.7645,35.68145
deg=14
co,si=math.cos(math.radians(deg)),math.sin(math.radians(deg))
def xy(lon,lat):
 dx,dn=(np.asarray(lon)-lon0)*90520,(np.asarray(lat)-lat0)*110950
 return co*dx-si*dn,-si*dx-co*dn
def roads():
 for f in json.load(open('tran2.geojson'))['features']:
  p=f['properties']
  if p['section'] in ('高架橋','トンネル'):continue
  yield transform(xy,shape(f['geometry'])),p
def decode(f):
 d=open(f,'rb').read()
 if d[:4]!=b'b3dm':raise ValueError(f)
 a,b,c,e=struct.unpack_from('<4I',d,12);pos=28+a+b+c+e;k=int.from_bytes(d[pos+12:pos+16],'little')
 g=json.loads(d[pos+20:pos+20+k]);bat=json.loads(d[28+a+b:28+a+b+c]);bin=d[pos+28+k:]
 for mesh in g['meshes']:
  for prim in mesh['primitives']:
   dr=prim['extensions']['KHR_draco_mesh_compression']
   view=g['bufferViews'][dr['bufferView']]
   off=view.get('byteOffset',0); m=DracoPy.decode(bin[off:off+view['byteLength']])
   bid=m.get_attribute_by_unique_id(dr['attributes']['_BATCHID'])['data'].ravel().astype(int)
   pts=m.points.astype(float)[:,[0,2,1]]*[1,-1,1]+g['extensions']['CESIUM_RTC']['center']
   lon,lat,h=ecef.transform(*pts.T);x,z=xy(lon,lat)
   yield np.column_stack([x,z,h]),bid,m.faces,bat
ecef=pyproj.Transformer.from_crs('EPSG:4978','EPSG:4979',always_xy=True)
