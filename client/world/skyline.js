// Geometry above the shopfronts. PLATEAU LOD2, Chiyoda, 2025.
// Each face is three signed xyz triplets in 2 cm units and three tint bytes.
// Vertices are shared in the source data, but duplicated here for flat normals.
import {officeSkin} from './daimyo.js';
import {Batch} from './city.js';
import {skylines} from '../data/skylines.js';
import {maru2Grid,maru2UV} from './maru2.js';
import {bays} from './facade.js';

export function streetBase(b){
 const shape=skylines[b.id];
 return shape?{...b,cutAt:shape[2]}:b
}

const pitch=[1.56,3.04,1.93,2.97];
const finishes={
 '0cb73b02':0,'66be0e64':2,'40c858e0':1,'093a46c0':1,'5d5dd52d':3,
 'c27301f2':0,'f3aeec04':3,'2247a8b1':1,'a2708565':2
};
function addBuilding(b,glass,roof,bronze,skins){
 const [cx,cz,level,data]=skylines[b.id];
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const dv=new DataView(bytes.buffer);
 const id=b.id.slice(5,13),style=finishes[id]??(b.h<65?1:[0,3,2,0][parseInt(id,16)%4]);
 const tile=pitch[style]*bays[style], p=new Float64Array(9);
 for(let i=0;i<bytes.length;i+=21){
  for(let k=0;k<9;k++)p[k]=dv.getInt16(i+2*k,true)/50;
  const ux=p[3]-p[0],uy=p[4]-p[1],uz=p[5]-p[2];
  const vx=p[6]-p[0],vy=p[7]-p[1],vz=p[8]-p[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const area=Math.hypot(nx,ny,nz);
  if(!area)continue;
  nx/=area;ny/=area;nz/=area;
  const bottom=Math.min(p[1],p[4],p[7]),top=Math.max(p[1],p[4],p[7]);
  if(b.minHeight!=null&&bottom<b.minHeight)continue;
  const windows=Math.abs(ny)<.47 && bottom<b.h-4.8 && (top-bottom>2.45||area>11);
  const surface=windows&&(id==='5d5dd52d'?'teal':
    id==='66be0e64'?(nz>.12&&nx>.04?'bay':'terracotta'):null);
  const batch=surface?skins[surface]:windows?(id==='40c858e0'?bronze:glass[style]):roof, base=batch.p.length/3;
  // Aerial photographs carry baked shadows. Keep the hue and attenuate
  // brightness variation on glazing to avoid visible triangulation.
  const scale=windows?.00105:.0021, bias=windows?.77:.13;
  const r=bias+scale*bytes[i+18],g=bias+scale*bytes[i+19],blue=bias+scale*bytes[i+20];
  for(let j=0;j<9;j+=3){
   const x=p[j],y=p[j+1],z=p[j+2];
   batch.p.push(cx+x,y,cz+z);
   batch.n.push(nx,ny,nz);
   const k=windows?(.91+nx*.075+nz*.09+.14*y/b.h):1;
   batch.c.push(r*k,g*k,blue*k);
   // Use a common projection on a facade. Adjacent triangles meet on
   // continuous mullions and the same floors even across stepped corners.
   if(surface){
    // Oblique south-east corner gets continuous horizontal spandrels.
    const line=surface==='bay'?(x-z)*.7071:Math.abs(nz)>Math.abs(nx)?x:z;
    batch.uv.push(line/(surface==='terracotta'?17.75:17.23),(y-level)/24.8)
   }else if(batch===bronze)batch.uv.push(...maru2UV(cx+x,y,cz+z,nx,nz));
   else batch.uv.push((Math.abs(nz)>Math.abs(nx)?x:z)/tile,(y-level)/23.4);
  }
  batch.i.push(base,base+1,base+2);
 }
}
export function skyline(scene,buildings,{upper,metal}){
 const roof=new Batch(),bronze=new Batch(),glass=upper.map(()=>new Batch());
 // A single PLATEAU feature may have separate ground-floor islands
 // (e.g. Marunouchi Park Building), all covered by one upper mesh.
 const placed=new Set();
 const skins={teal:new Batch(),terracotta:new Batch(),bay:new Batch()};
 for(const b of buildings)if(b.cutAt&&!placed.has(b.id)){
  addBuilding(b,glass,roof,bronze,skins);
  placed.add(b.id)
 }
 roof.flush(scene,metal);
 for(const [name,batch] of Object.entries(skins))
  if(batch.p.length)batch.flush(scene,typeof document==='undefined'?upper[0]:officeSkin(name));
 if(bronze.p.length)bronze.flush(scene,typeof document==='undefined'?upper[1]:maru2Grid());
 glass.forEach((batch,i)=>batch.flush(scene,upper[i]));
}
