from geo import *
import pickle
def elems(i=0):
 for file in sorted(glob.glob(f'l{i}_*.b3dm')):
  for pts,bid,faces,props in decode(file):
   order=np.argsort(bid[faces[:,0]],kind='stable')
   ids=bid[faces[order,0]]
   for fs in np.split(order,np.nonzero(np.diff(ids))[0]+1):
    idx=bid[faces[fs[0],0]]
    geo=pts[faces[fs]]
    x,z,y=geo.reshape(-1,3).mean(0)
    if not (-780<x<385 and -1300<z<1020):continue
    yield props['gml_id'][idx],(props['gml:name'][idx] if isinstance(props.get('gml:name'),list) else '') or '',(props['bldg:measuredHeight'][idx] if isinstance(props.get('bldg:measuredHeight'),list) else None),geo,file
def base(geo):
 p=sh.polygons(geo[:,:,:2]);p=p[sh.area(p)>.005]
 if not len(p):return Polygon()
 return sh.union_all(p,grid_size=.03).buffer(.15).buffer(-.15,join_style=2).simplify(.25)
if __name__=='__main__':
 b={}
 for gid,name,h,geo,file in elems():
  p=base(geo)
  if p.area<18:continue
  b[gid]=dict(poly=p,h=h or np.ptp(geo[:,:,2]),name=name,file=file)
 pickle.dump(b,open('b.pickle','wb'))
