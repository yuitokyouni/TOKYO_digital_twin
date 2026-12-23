"""Retain actual PLATEAU LOD2 triangles on the main skyline.
Only measure colour from the aerial atlas. Near windows use higher-resolution
procedural materials, so we need not ship all the original atlas pixels.
"""
from geo import *
from PIL import Image
from io import BytesIO
import base64, pickle
from collections import defaultdict

# Each bldg id has multiple representations in the 3D Tiles hierarchy.
# Use one full tile per feature and avoid its overlapping simplified parent.
selection = {
 436:'32ba8db3 2247a8b1 df8321c4 f3aeec04 b4bc92ce 82614497 b325487b 9ba22ce3',
 437:'5c9113b3 093a46c0 8b3c0aee c27301f2 0cb73b02',
 438:'3de83faa 1a80f7fe 70f3937a 768ebcc0 a2708565 884a45d1 92135098',
 458:'eb2fe2f2 5d5dd52d 66be0e64 40c858e0',
 462:'7a92e54b e910fbe9'
}
def surfaces(f,requested):
 raw=open(f,'rb').read()
 al,bl,cl,dl=struct.unpack_from('<4I',raw,12)
 pos=28+al+bl+cl+dl
 k=int.from_bytes(raw[pos+12:pos+16],'little')
 g=json.loads(raw[pos+20:pos+20+k]);binary=raw[pos+28+k:]
 bat=json.loads(raw[28+al+bl:28+al+bl+cl])
 def view(i):
  v=g['bufferViews'][i];offset=v.get('byteOffset',0)
  return binary[offset:offset+v['byteLength']]
 assert len(g['images'])==1
 atlas=np.asarray(Image.open(BytesIO(view(g['images'][0]['bufferView']))))[:,:,:3]
 size=np.array([atlas.shape[1]-1,atlas.shape[0]-1])
 for prim in g['meshes'][0]['primitives']:
  dr=prim['extensions']['KHR_draco_mesh_compression']
  m=DracoPy.decode(view(dr['bufferView']))
  def attr(key):return m.get_attribute_by_unique_id(dr['attributes'][key])['data']
  bid=attr('_BATCHID').ravel().astype(int)
  pts=m.points.astype(float)[:,[0,2,1]]*[1,-1,1]+g['extensions']['CESIUM_RTC']['center']
  lon,lat,h=ecef.transform(*pts.T);x,z=xy(lon,lat)
  coords=np.column_stack([x,h,z])
  uv=attr('TEXCOORD_0') if 'TEXCOORD_0' in dr['attributes'] else None
  for i in sorted(set(bid)):
   gid=bat['gml_id'][i]
   if gid[5:13] not in requested:continue
   faces=m.faces[bid[m.faces[:,0]]==i]
   colour=np.tile([121,131,137],(len(faces),1))
   if uv is not None:
    # Seven barycentric samples per plane. Ignore edge texels and atlas padding.
    tri=uv[faces];center=tri.mean(axis=1,keepdims=True)
    q=np.concatenate([center,(tri+center)*.5,center*1.35-tri*.35],axis=1)
    pixels=np.rint(np.clip(q,0,1)*size).astype(int)
    colour=np.median(atlas[pixels[:,:,1],pixels[:,:,0]],axis=1).astype(int)
   yield gid,coords[faces],colour

def cut(a,level):
 # Sutherland–Hodgman clip to the height of the detailed street frontage.
 out=[]
 for prev,cur in zip(a[[2,0,1]],a):
  if (cur[1]>=level)!=(prev[1]>=level):
   out.append(prev+(cur-prev)*((level-prev[1])/(cur[1]-prev[1])))
  if cur[1]>=level:out.append(cur)
 for j in range(2,len(out)):
  yield [out[0],out[j-1],out[j]]

def export():
 buildings=pickle.load(open('b.pickle','rb'))
 result={};count=0
 for tile,keys in selection.items():
  geo=defaultdict(list)
  for gid,mesh,tints in surfaces('l1_data%d.b3dm'%tile,keys.split()):
   geo[gid].append((mesh,tints))
  assert len(geo)==len(keys.split())
  for gid,blocks in geo.items():
   r=buildings[gid];mesh,tints=[np.concatenate(s) for s in zip(*blocks)]
   x0,z0,x1,z1=r['poly'].bounds
   center=np.array([round((x0+x1)/2),0,round((z0+z1)/2)])
   mesh-=center
   ys=mesh[:,:,1];ys-=ys.min();ys*=r['h']/ys.max()
   level=19.5 if r['h']>55 else 15.6
   pack=bytearray()
   for src,c in zip(mesh,tints):
    for face in cut(src,level):
     xyz=np.rint(np.array(face)*50)
     if np.max(np.abs(xyz))>32767:raise ValueError(gid)
     if np.linalg.norm(np.cross(xyz[1]-xyz[0],xyz[2]-xyz[0]))<72:continue
     pack.extend(xyz.astype('<i2').tobytes());pack.extend(c.astype('uint8').tobytes())
   count+=len(pack)//21
   result[gid]=[int(center[0]),int(center[2]),level,base64.b64encode(pack).decode('ascii')]
 with open('skylines.js','w') as file:
  print('// Project PLATEAU 千代田区 2025年度 LOD2上層部の三角形と外壁色を加工。国土交通省 https://www.mlit.go.jp/plateau/',file=file)
  print('export const skylines='+json.dumps(result,indent=1)+';',file=file)
 print('Skyline mesh',len(result),count)

if __name__=='__main__':export()
