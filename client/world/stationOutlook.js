import {canvasTexture} from '../render/texture.js';
// A light, exterior-only view from the two halls. Work in the street frame
// until the final translation. This does not add links, actors or collisions.
// Compare realStreets.js (Gyoko-dori + forecourt), stationNorthCanopy,
// landmark.js (centralEntrance) and the registered PLATEAU rings.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {buildings,streets,northCanopy,onRoad} from './realLayout.js';
import {skyPixels,SKY_THETA} from './sky.js';

const {PI,cos,sin}=Math, white=0xffffff;
function surface(size,paint,alphaTest=0){
 const c=document.createElement('canvas');c.width=c.height=size;
 paint(c.getContext('2d'));
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({vertexColors:true,map,alphaTest,side:T.DoubleSide})
}

export function stationOutlook(scene,north=false){
 const z0=north?-116.88:-36.26;
 const {box,quad,panel,beam,finish}=facadeTools(scene,()=>{},'丸の内駅前広場　出口からの眺め',north?-134:-137,-z0,0);
 const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 // Same directional summer sky as avenue.js at a lower resolution. The CPU
 // renderer recognises this sphere and evaluates it along camera rays too.
 let seed=49273;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const c=document.createElement('canvas');c.width=512;c.height=256;
 skyPixels(c,Float32Array.from({length:65536},rand));
 const sky=canvasTexture(c);sky.colorSpace=T.SRGBColorSpace;sky.wrapS=T.RepeatWrapping;
 const dome=new T.Mesh(new T.SphereGeometry(465,32,16,0,2*PI,0,SKY_THETA),
  new T.MeshBasicMaterial({map:sky,side:T.BackSide,depthWrite:false,toneMapped:false}));
 dome.renderOrder=-2;scene.add(dome);

 const paving=surface(384,g=>{
  g.fillStyle='#999c9d';g.fillRect(0,0,384,384);
  for(let j=0;j<16;j++)for(let i=-1;i<11;i++){
   const a=182+rand()*21|0,x=(i+.5*(j%2))*384/11;
   g.fillStyle='rgb('+(a+3)+','+a+','+(a-4)+')';g.fillRect(x+1,j*24+1,384/11-1,23);
   g.fillStyle='#ffffff45';g.fillRect(x+1,j*24+1,384/11-1,1)
  }
  for(let i=0;i<5000;i++){g.fillStyle=i%2?'#151e2c10':'#ffffff20';g.fillRect(rand()*384,rand()*384,1,1)}
 });
 function ground(a,b,l,r,y,color,mat=flat){
  quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],color,mat,(b-a)/8,(r-l)/8,a/8,-r/8)
 }
 const edge=north?119.3:128;
 ground(-305,98,-310,245,-.008,white,paving);
 ground(98,edge+.03,-310,245,-.008,0xbac0cf,paving);
 // The granite continues right up to the threshold, with shade below each canopy.
 ground(north?107:124.7,edge,z0-(north?4:2.04),z0+(north?4:2.04),-.002,0xa9b1c1,paving);
 function polygon({p,holes=[]},y,color){
  const points=[p,...holes].flat().map(([x,z])=>[x,y,z]);
  const ring=ps=>ps.map(([x,z])=>new T.Vector2(x,z));
  for(const [a,b,d] of T.ShapeUtils.triangulateShape(ring(p),holes.map(ring)))
   quad(points[a],points[d],points[b],points[a],color,flat);
 }
 for(const s of streets){
  if((s.kind==='I'||s.kind==='D')&&s.p.some(([x,z])=>x>=-20&&x<=109&&z>-180&&z<77))
   polygon(s,.007,0x646d76)
 }
 if(north){
  const cap=buildings.find(b=>b.id===northCanopy);
  polygon(cap,cap.h-.3,0x919898);
  cap.p.forEach(([x,z],i)=>{
   const [X,Z]=cap.p[(i+1)%cap.p.length],h=cap.h;
   quad([x,h,z],[X,h,Z],[X,h-.3,Z],[x,h-.3,z],0x566366,flat)
  });
  for(const [x,z] of [[100,-82],[100,-96],[101.5,-109],[108.9,-125],[110.2,-137],[120.5,-101],[115.6,-108]])
   box(x,(cap.h-.3)/2,z,.29,cap.h-.3,.29,0x8a9799);
  for(const [x,z] of [[100.5,-106],[109,-121],[113,-131],[115,-111]])
   box(x,cap.h-.36,z,1.98,.095,.17,0xfff7e1,flat);
 }else{
  // Narrow barrel with two pairs of posts and concentric ribs. Keep the
  // guide tiles south of the centreline, left when exiting to the square.
  const pt=(x,a,r)=>[x,3+r*sin(a),z0+r*cos(a)];
  for(let i=0;i<20;i++){
   const a=i*PI/20,b=a+PI/20;
   quad(pt(128,a,1.83),pt(128,b,1.83),pt(124.7,b,1.83),pt(124.7,a,1.83),i%2?0xbac4c6:0xc4cccf,flat);
   for(const x of [124.86,126.15,127.48])beam(pt(x,a,1.78),pt(x,b,1.78),.091,0xf5f6ed)
  }
  for(const s of [-1,1]){
   const z=z0+s*1.8;
   box(126.35,2.98,z,3.3,.17,.19,0xe2e8e8);
   for(const x of [124.9,127.4]){
    box(x,1.5,z,.155,3,.155,0xf0f2ec);
    box(x,.13,z,.187,.26,.187,0x9ca6a7);
    box(x,2.87,z,.26,.16,.21,0xbec7c6)
   }
  }
  for(let i=0;i<5;i++)ground(127.1+i*.17,127.124+i*.17,z0-1.8,z0+1.8,.003,0x747a7b);
  const guide=z0+1.24;
  ground(121,128,guide-.154,guide+.154,.011,0xd8a736);
  for(let i=0;i<23;i++)for(const j of [-1.5,-.5,.5,1.5]){
   const x=121+i*7/23,z=guide+j*.07;
   ground(x+.025,x+.282,z-.016,z+.016,.017,0xffdb78)
  }
 }

 // Window modules, mullions and podiums on real building footprints.
 // Setbacks and window pitches approximate the fuller outdoor models.
 const windows=surface(256,g=>{
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=i*32,y=j*64,grad=g.createLinearGradient(x,y,x+4,y+56);
   grad.addColorStop(0,'#3c5261');grad.addColorStop(.88,'#aec5d1');grad.addColorStop(1,'#5a7586');
   g.fillStyle=grad;g.fillRect(x,y,32,64);
   g.fillStyle=rand()>.6?'#d9e8f435':'#1120391c';g.fillRect(x,y,32,50);
   g.fillStyle='#364755';g.fillRect(x,y,3,64);g.fillRect(x,y+49,32,15);
   g.fillStyle='#b7c0c4';g.fillRect(x+3,y,1,50);g.fillRect(x,y+61,32,2);
  }
 });
 for(const b of buildings){
  const shin=b.custom==='shin',maru=b.custom==='maru';
  const club=b.id.startsWith('bldg_f3aeec04'),oazo=b.id.startsWith('bldg_df8321c4');
  if(!shin&&!maru&&!oazo&&!club&&b.custom!=='kitte')continue;
  const X=b.p.map(p=>p[0]),Z=b.p.map(p=>p[1]);
  const a=Math.min(...X),l=Math.min(...Z),r=Math.max(...Z),e=Math.max(...X);
  if(club){
   // The low, warm stone Club and the tower behind it share a PLATEAU ID.
   box(-45,76.8,-243,76,153.6,53,0xe0f0f7,windows,21,16);
   box(-29,13.23,-206,47,26.46,20,0xc48d63,flat);
   for(let j=0;j<5;j++){
    for(let x=-49;x<=-8;x+=3.8)panel(x,3.6+j*4.9,-195.93,1.52,2.89,0,0x43494b,flat);
    for(let z=-213;z<=-196;z+=4)panel(-5.44,3.6+j*4.9,z,1.52,2.89,PI/2,0x43494b,flat)
   }
   continue
  }
  const h=shin?31:maru?43:oazo?34:26,tint=shin?0x706b66:maru?0xc5a184:0xd4d7d5;
  const skin=shin?0xc5bfb5:0xe7f3ff;
  box((a+e)/2,h/2,(l+r)/2,e-a,h,r-l,skin,windows,24,19);
  box((a+e)/2,h,(l+r)/2,e-a+.7,.98,r-l+.7,tint);
  box((a+e)/2-3,(h+b.h)/2,(l+r)/2,e-a-16,b.h-h,r-l-20,skin,windows,21,16);
  if(shin||maru){
   const frame=shin?0x4a4441:0xbda088;
   panel(e+.06,3.54,(l+r)/2,r-l,7,PI/2,shin?0x5e6468:0x938f81,flat);
   for(let k=0;k<24;k++){
    const z=l+(r-l)*(k+.5)/24;
    panel(e+.09,3.21,z,3.48,5.8,PI/2,k%3?0x839198:0x525e64,flat);
    panel(e+.12,5.78,z,3.25,.13,PI/2,0xf5e6cf,flat)
   }
   for(let k=0;k<=12;k++)box(e+.25,h/2,l+.4+k*(r-l-.8)/12,.75,h,.87,tint);
   for(let y=7;y<h;y+=5)box(e+.25,y,(l+r)/2,.75,.62,r-l,frame);
   if(shin)box(e+.62,29.4,(l+r)/2,2.7,3.1,r-l+3,frame);
   for(let k=0;k<=17;k++)box(e-10.85,(b.h+h)/2,l+10+k*(r-l-20)/17,.48,b.h-h,shin?.82:1.08,tint)
  }
 }

 // Several separate volumes per tree let the crowns move against each other
 // as the walker reaches the threshold. No photographic foliage or panorama.
 const leaf=surface(192,g=>{
  for(let i=0;i<115;i++){
   const a=i*2.4,r=71*Math.sqrt(rand()),x=96+r*cos(a),y=96+r*sin(a);
   g.fillStyle=y<75?'#689743':y>120?'#284f35':'#416f33';
   g.beginPath();g.arc(x,y,9+rand()*9,0,2*PI);g.fill();
   for(let j=0;j<34;j++){
    g.fillStyle=rand()>.5?'#abcd5652':'#18463465';
    g.fillRect(x+rand()*30-15,y+rand()*25-13,3+rand()*4,5)
   }
  }
 },.42);
 const shade=surface(64,g=>{
  const f=g.createRadialGradient(32,32,4,32,32,32);
  f.addColorStop(0,'#2a364688');f.addColorStop(.57,'#23344855');f.addColorStop(1,'#21304700');
  g.fillStyle=f;g.fillRect(0,0,64,64)
 });
 shade.transparent=true;shade.depthWrite=false;
 function shadow(x,z,w,d){
  quad([x-w,.08,z+d],[x+w,.08,z+d],[x+w,.08,z-d],[x-w,.08,z-d],white,shade)
 }
 function tree(x,z,street=false){
  const h=(street?6.5:8)+rand()*1.6;
  shadow(x-.36*h,z-.45*h,4,4.6);
  shadow(x,z,1.6,1.6);
  box(x,.31*h,z,.32,.62*h,.32,0x675948);
  for(let j=0;j<6;j++){
   const a=j*2.4+x,u=x+1.85*cos(a),v=z+1.85*sin(a),y=(.61+.039*j)*h;
   if(j<3)beam([x,h*.33,z],[u,y,v],.133,0x574a39);
   panel(u,y,v,4.35,3.86,PI/2+.6*sin(a),j<2?0xc6e1d1:white,leaf)
  }
  panel(x,h*.86,z,5,3.9,PI/2,white,leaf)
 }
 // Kerb trees sampled from the street renderer along the three visible sides.
 for(const [x,z] of [[19.9,-54.8],[15.6,6.9],[19.8,48.4],[19.4,64.8],[19.1,81.2],
  [-5.9,97.1],[-5.6,81.6],[-5.4,66],[-4.9,34.8],[-4.7,19.2],[18.1,26.1],
  [22.4,-136.7],[22.1,-118.2],[21.7,-99.7],[-2.5,-80],[-2.3,-96],[-2,-112],
  [-1.4,-144],[-1.2,-160.1],[-5.1,-28.8],[18,-36.5],[16.4,-21.4],
  [46.1,-176],[64.4,-175.8],[82.4,-175.5],[21.4,-202],[.8,-201.5]])tree(x,z,true);
 for(const s of [-1,1]){
  const mid=-9+s*17.6,z=s>0?11.6:-48;
  ground(31.42,97.58,mid-3.84,mid+3.84,.024,0xb5b1a7);
  ground(31.5,97.5,mid-3.7,mid+3.7,.061,0x79975b);
  for(let x=37;x<=92;x+=11){
   tree(x,z);
   shadow(x+2.85,z-.12,1.5,.72);
   box(x+3,.51,z,2.02,.12,.48,0x87624a);
   box(x+3,.74,z+s*.22,2.02,.29,.06,0x946b4c);
   for(const k of [-.77,.77])box(x+3+k,.25,z,.1,.5,.38,0x384340)
  }
  for(let i=0;i<13;i++){
   const x=-198+i*14.7,v=-32+s*10.9+(x+100)*.015;
   if(!onRoad(x,v))tree(x,v)
  }
 }
 // The low stone bank and woods close the western vista beyond the moat.
 box(-284,2.3,-40,2,4.6,170,0x89978b,flat);
 for(let z=-120;z<45;z+=6)panel(-295+rand()*6,7,z,17,7+rand()*6,PI/2,0xc5dccc,leaf);
 finish();
}
