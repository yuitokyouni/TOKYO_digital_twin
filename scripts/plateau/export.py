"""Package derived metric, simplified city geometry. Rings are open CCW."""
from geo import *
import pickle
b=pickle.load(open('b.pickle','rb'))
upper=pickle.load(open('uppers.pickle','rb'))
custom={'038f837c':'village','c164eb3e':'overpass','fb375c04':'walk','84da57c0':'walk','5151a9d4':'walk','5448beba':'village','940ab637':'village','104b6adf':'shin','a98349a1':'maru','6af58cef':'station','f0028aa3':'kitte','94b304c9':'palace','4758c6b1':'hoshinoya','eca59423':'museum','861e9fa3':'forum'}
labels={'fb375c04':'岸本ビル','84da57c0':'岸本ビル','5151a9d4':'丸の内仲通りビル','5448beba':'明治安田生命ビル','940ab637':'明治生命館','94b304c9':'パレスホテル東京','4758c6b1':'星のや東京','6af58cef':'東京駅','861e9fa3':'東京国際フォーラム','8549e3e7':'東京国際フォーラム','093a46c0':'大手町ビル','40c858e0':'丸の内二丁目ビル'}
def ring(g):
 pts=np.round(np.array(g.coords)[:-1,:2],2).tolist()
 return pts if sh.is_ccw(g) else pts[::-1]
def rec(p):
 r=dict(p=ring(p.exterior))
 holes=[ring(h) for h in p.interiors if Polygon(h).area>1]
 if holes:r['holes']=holes
 return r
def parts(p):
 for r in sh.get_parts(p):
  if r.geom_type=='Polygon' and r.area>.2:yield r
B=[]
for gid,o in b.items():
 p=o['poly'];x,z=p.centroid.coords[0];h=o['h']
 if not(-715<x<375 and -1190<z<937):continue
 far=x>195 or x<-575 or z<-1000 or z>760
 if (far and h<18) or (p.area<75 and h<8) or p.area<28:continue
 code=gid.split('_')[1].split('-')[0]
 for f in parts(p.simplify(1.3 if far else .55)):
  if f.area<18:continue
  r=rec(f);r.update(h=round(float(h),2),id=gid,name=labels.get(code,o['name']))
  if far:r['far']=True
  if code in custom:r['custom']=custom[code]
  if gid in upper and f.area>p.area*.8:
   y,up=upper[gid];r['sections']=[[y,ring(up.simplify(.7).exterior)]]
  B.append(r)
S=[];extent=box(-610,-1050,246,813)
for g,r in roads():
 if r['road_type']=='都市高速道路':continue
 for f in parts(g.intersection(extent).simplify(.08)):
  s=rec(f);s['kind']={'島':'M','車道交差部':'I','車道部':'D','歩道部':'S'}[r['tran_function']];S.append(s)
G=json.load(open('graph.json'))
print(len(B),sum('sections' in o for o in B),len(S),len(G),len(set(o['id'] for o in B)),sum(len(o['p']) for o in B))
with open('tokyo.js','w') as out:
 print('// 国土交通省 Project PLATEAU 3D都市モデル 千代田区 (2025年度) 建築物・道路を加工。https://www.mlit.go.jp/plateau/',file=out)
 for k,v in [('buildings',B),('streets',S),('graph',G)]:
  print('export const '+k+'=['+',\n'.join(json.dumps(i,ensure_ascii=False,separators=(',',':')) for i in v)+'];',file=out)
