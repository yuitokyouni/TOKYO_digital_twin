from convert import *
b=pickle.load(open('b.pickle','rb')); upper={}
for gid,name,h,g,file in elems(2):
 if gid not in b:continue
 a=b[gid];p=a['poly'];x,z=p.centroid.coords[0]
 if p.area<600 or a['h']<45 or not(-600<x<245 and -1005<z<790):continue
 y=g[:,:,2];bm=y.min()
 # Topology of roofs projected above the most common podium elevation
 m=sh.area(sh.polygons(g[:,:,:2]));yh=(y.mean(1)-bm)
 roof=(m>.10)&(yh>7)&(yh<a['h']*.71)&(np.ptp(y,1)<2.6)
 if not np.any(roof):continue
 heights=np.bincount(np.round(yh[roof]).astype(int),weights=m[roof])
 level=int(np.argmax(heights))
 footprint=base(g[y.min(1)>bm+level+1]).intersection(p.buffer(.3))
 if footprint.area<.14*p.area or footprint.area>.945*p.area:continue
 sect=max(sh.get_parts(footprint),key=lambda e:e.area)
 if sect.area<.80*footprint.area:continue
 upper[gid]=(level,sect)
pickle.dump(upper,open('uppers.pickle','wb'));print('sections',len(upper))
