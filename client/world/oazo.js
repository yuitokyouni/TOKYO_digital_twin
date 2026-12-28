import {arcade} from './arcade.js';
import {lower} from "./oazoLower.js";
// Shared stack for the station passage, atrium, bridges and bookshop.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {maruzen} from './maruzen.js';
import {storeBounds} from './maruzenLayout.js';
import {run,depth} from './keiyoLayout.js';
import {movingLanes,escalators} from './keiyoFlights.js';
import {oazoLevel,floorFor,publicBounds,inside} from './oazoLayout.js';
import {court,upper,materials} from './oazoCourt.js';
const {PI,abs}=Math;
export const oazoRooms=Object.fromEntries(Object.entries(floorFor).map(([id,n])=>[id,{...oazoLevel(n),build(scene,record){
 const mask=stackOazo(scene)(id);
 for(const b of mask)record(b.x,b.z,2*b.w,2*b.d)
}}]));
function lift(scene,b,m){
 // Rotating the flight's parent keeps tread animation in the same frame
 // for stairs along the galleria and the perpendicular lifts in the shop.
 const {box,beam,quad,panel,finish}=facadeTools(scene,()=>{},'OAZO 昇降口',b.x,b.z,Math.atan2(-b.dx,-b.dz));
 const slab=(x,y,z,w,d,mat,u,v,c)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,mat,u,v);
 const unlit=m.solid,litBox=(...a)=>box(...a,unlit);
 movingLanes({litBox,quad,panel,unlit,beam,slab},b.lanes.map(l=>({center:l.s*.9,width:1.8,belt:l.travel})),0,1);
 const nickel=0xb1b5ad;
 quad([-1.81,-.23,0],[-1.81,depth-.23,-run],[1.81,depth-.23,-run],[1.81,-.23,0],0x646963,unlit);
 for(const s of [-1,1]){
  const x=1.8*s;
  quad([x,0,0],[x,depth,-run],[x,depth-.4,-run],[x,-.4,0],nickel,unlit);
  beam([x,-.32,0],[x,depth-.32,-run],.092,0x535951);
  for(let j=0;j<=6;j++)litBox(x,depth+.5,-run*j/6,.044,1.05,.054,nickel);
  panel(x,depth+.52,-run/2,run,1.01,PI/2,0xf3fbfc,m.glass);
  litBox(x,depth+1.045,-run/2,.078,.075,run,0x4f5149);
  litBox(x,depth-.14,-run/2,.06,.31,run,0x888372);
 }
 litBox(0,depth+1.045,0,3.62,.077,.08,0x454540);
 panel(0,depth+.52,0,3.58,1.01,0,0xe4f2f5,m.glass);
 litBox(0,depth-.13,0,3.6,.28,.068,0xa09883);
 // Keep the area below the sloping machinery visibly closed as well.
 litBox(0,depth/2,-run+.045,3.59,depth,.08,0x8f8c85);
 for(const x of [-1.775,1.775])
  quad([x,0,0],[x,0,-run],[x,depth,-run],[x,0,0],0xb7afa1,unlit);
 finish()
}
// Partition every slab at the actual well edges, preserving texture phase.
function tiles(k,[a,b,c,d],holes,y,mat,size){
 const cuts=(i,p,q)=>[p,...new Set(holes.flatMap(h=>[h[i],h[i+2]]).filter(x=>x>p&&x<q)),q].sort((x,y)=>x-y);
 const X=cuts(0,a,c),Z=cuts(1,b,d);
 for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
  const l=X[i-1],r=X[i],f=Z[j-1],g=Z[j];
  if(holes.some(h=>inside(h,(l+r)/2,(f+g)/2)))continue;
  k.quad([l,y,g],[r,y,g],[r,y,f],[l,y,f],0xffffff,mat,(r-l)/size,(g-f)/size,l/size,-g/size)
 }
}
export function stackOazo(scene){
 const root=new T.Group(),m=materials(),masks={};scene.add(root);
 for(const [id,{n,wells}] of Object.entries(oazoRooms)){
  const level=new T.Group();level.position.y=(n-1)*depth;root.add(level);
  const mask=masks[id]=[],block=(x,z,w,d)=>mask.push({x,z,w:w/2,d:d/2});
  const k=facadeTools(level,block,'丸の内オアゾ '+id,0,0,0);
  const holes=up=>wells.filter(b=>(b.n===n)===up).map(b=>b.rect);
  for(const r of publicBounds[n]){
   tiles(k,r,holes(false),0,n===1?m.pavers:m.stone,5.6);
   if(!n)tiles(k,r,holes(true),4.5,m.ceiling,4.8);
   if(n>=2)tiles(k,r,holes(false),-.3,m.ceiling,4.8)
  }
  for(const r of storeBounds[n]||[]){
   tiles(k,r,holes(false),0,n===1?m.stone:n===4?m.carpet:m.oak,4.8);
   tiles(k,r,holes(true),4.5,m.ceiling,4.8)
  }
  for(const b of wells)if(b.n===n)lift(level,b,m);
  if(!n){
   lower(k,m);
   const north=facadeTools(level,(x,z,w,d)=>{if(z<=-33.8)block(x,z,w,d)},'オアゾ 地下店舗街',-118,217,0);
   arcade(north,m.solid,0,true);north.finish()
  }
  else{
   if(n===1)court(k,m);
   else upper(k,m,n);
   maruzen(level,block,n)
  }
  k.finish()
 }
 function use(id){root.position.y=(1-floorFor[id])*depth;return masks[id]}
 use.animate=escalators(root);return use
}
