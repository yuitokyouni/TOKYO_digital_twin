from buildgraph import *
import pickle, networkx as nx
from skimage.morphology import skeletonize
L=pickle.load(open('layers.dat','rb'))
k=2
g=L[0].buffer(.35).buffer(-1.75).buffer(1.4)
img=Image.new('L',((x1-x0)*k,(z1-z0)*k));raster(g,k,255,ImageDraw.Draw(img))
sk=skeletonize(np.asarray(img)>0)
P=set(zip(*[i.tolist() for i in np.nonzero(sk)[::-1]]))
G=nx.Graph()
for x,y in sorted(P):
 for i,j in [(1,0),(0,1),(1,1),(-1,1)]:
  if (x+i,y+j) in P and (not i*j or not ((x+i,y) in P or (x,y+j) in P)):
   G.add_edge((x,y),(x+i,y+j))
print('raw',len(P),'components',sorted([len(c) for c in nx.connected_components(G)],reverse=True)[:15])
G=G.subgraph(max(nx.connected_components(G),key=len)).copy()
def path(a,b):
 p=[a,b]
 while G.degree(b)==2 and b!=p[0]:
  a,b=b,next(c for c in G[b] if c!=a)
  p.append(b)
 return p
for _ in range(20):
 r=0
 for a in list(G.nodes):
  if not G.has_node(a) or G.degree(a)!=1: continue
  p=path(a,next(iter(G[a])))
  if len(p)<15*k:
   G.remove_nodes_from(p[:-1]);r+=1
 if not r:break
def pt(p):return (x0+(p[0]+.5)/k,z0+(p[1]+.5)/k)
def reduce_path(p):
 coords=LineString([pt(a) for a in p]).simplify(.85).coords
 return [[round(x,1),round(z,1)] for x,z in coords]
lines=[]
for a in sorted(G.nodes):
 if G.degree(a)!=2:
  for b in sorted(G[a]):
   p=path(a,b)
   if p[0]<p[-1] or p[0]==p[-1] and p[1]<p[-2] and len(p)>22*k:
    lines.append(reduce_path(p))
im,d=base(L);gr=nx.Graph()
for p in lines:
 d.line([project(a,1) for a in p],fill='#46fdff',width=2)
 for a in [p[0],p[-1]]:
  x,y=project(a,1);d.ellipse((x-2,y-2,x+2,y+2),fill='#ff5599')
 nx.add_path(gr,map(tuple,p))
print('final',len(lines),'total_length',sum(LineString(p).length for p in lines),'nodes',gr.number_of_nodes(),'components',nx.number_connected_components(gr))
print('leaves',[n for n in gr.nodes if gr.degree(n)==1])
print('outside',sum(LineString(p).difference(L[0]).length for p in lines))
im.save('preview.png')
json.dump(lines,open('graph.json','w'),separators=(',',':'))
