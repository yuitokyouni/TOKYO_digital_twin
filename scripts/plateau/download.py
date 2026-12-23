"""Fetch the MLIT PLATEAU Chiyoda 2025 transportation LOD2 catalog and MVT tiles."""
import concurrent.futures as cf, json, math, subprocess, pathlib, sys
ROOT=pathlib.Path(__file__).resolve().parent
bounds=(139.7575,35.673,139.7692,35.6925)
z=16
def index(lon,lat):
 return int((lon/360+.5)*2**z),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*2**z)
def url(lod=2):return f'https://api.plateauview.mlit.go.jp/datacatalog/mvt/13101-tran-lod{lod}-2025/tilejson.json'
def fetch(href,dest):
 if not dest.exists():
  temp=dest.with_suffix('.partial')
  subprocess.run(['curl','-fsSL','--retry','2','--max-time','15',href,'-o',str(temp)],check=True)
  temp.rename(dest)
 return dest
def files(lod=2):
 meta=json.loads(fetch(url(lod),ROOT/f'tran{lod}-2025.json').read_bytes())
 assert z<=meta['maxzoom']
 x0,y0=index(bounds[0],bounds[3]);x1,y1=index(bounds[2],bounds[1])
 ret=[]
 for x in range(x0,x1+1):
  for y in range(y0,y1+1):
   href=meta['tiles'][0].format(z=z,x=x,y=y)
   ret.append((x,y,href,ROOT/f'tran{lod}-{z}-{x}-{y}.mvt'))
 return ret
def dl(f):
 x,y,href,path=f
 try:
  fetch(href,path);print(path.name,path.stat().st_size,flush=True)
 except Exception as e:print('Error',e,flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(5) as pool: list(pool.map(dl,files(int(sys.argv[1]) if len(sys.argv)>1 else 2)))
