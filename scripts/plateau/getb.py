import json,subprocess,concurrent.futures,math,os,sys,urllib.parse
i=int(sys.argv[1])
base=json.load(open('sources.json'))[str(i)]
manifest=f'b{i}.json'
if not os.path.exists(manifest):
 subprocess.run(['curl','-fsSL','--retry','2','--max-time','60','-o',manifest,base],check=True)
def walk(r):
 if r.get('content'):
  w,s,e,n=[math.degrees(t) for t in r['content']['boundingVolume']['region'][:4]]
  if w<139.77 and e>139.757 and n>35.672 and s<35.6925:yield r['content']['uri']
 for k in r.get('children',[]):yield from walk(k)
urls=list(walk(json.load(open(f'b{i}.json'))['root']))
if i==1:
 from upper_mesh import selection
 urls=[t for t in urls if t.rsplit("/",1)[-1] in {"data%d.b3dm"%k for k in selection}]
 assert len(urls)==len(selection)
print(i,len(urls),urls[:5],flush=True)
def get(t):
 f=f'l{i}_'+t.split('/')[-1]
 if os.path.exists(f) and open(f,'rb').read(4)==b'b3dm':return
 r=subprocess.run(['curl','-fsSL','--retry','2','--max-time','44','-o',f,'-w','%{response_code}',urllib.parse.urljoin(base,t)],capture_output=True,check=True)
 if open(f,"rb").read(4)!=b"b3dm":raise ValueError(f)
 print(f,r.stdout,os.stat(f).st_size if os.path.exists(f) else '-',flush=True)
with concurrent.futures.ThreadPoolExecutor(6) as e:list(e.map(get,urls))
