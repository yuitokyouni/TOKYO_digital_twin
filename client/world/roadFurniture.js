// All dimensions are in metres. The positions of the two road signs are
// estimates from the reference photographs, not surveyed sign locations.
import * as T from '../lib/three.js';
import {mobile} from '../render/profile.js';
import {contains} from './realLayout.js';
import {blocksCrossing} from './signalLayout.js';
const {PI,sin,cos,hypot,min,max}=Math,H=PI/2;
export const roadPosts={
 kandabashi:{x:-221.40,z:-250.00,yaw:.016},
 wadakura:{x:-203.77,z:-67.42}
};

// A separate, repeatable stream, so additions here never move a street tree.
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function medianLawn({painted,repeatMap}){
 const rand=random(846);
 const grass=painted(256,256,c=>{
  c.fillStyle='#536438';c.fillRect(0,0,256,256);
  for(let i=0;i<22500;i++){
   const x=rand()*256,y=rand()*256;
   c.fillStyle=['#94a44891','#263b2175','#adc15c81','#546c37a0'][i%4];
   c.fillRect(x,y,1+rand()*2,rand()*4)
  }
 });
 return new T.MeshLambertMaterial({map:repeatMap(grass,1)})
}
// Use the road-island polygons, not the carriageway centrelines, and omit
// the cuts for crosswalks, the mast footing and the small refuge islands.
export function* grassPatches(islands,crossings,coarse=false){
 const rand=random(18526),spacing=coarse?.94:.67;
 for(const {p,holes=[]} of islands){
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  const x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs);
  if(max(x1-x0,z1-z0)<12)continue;
  const near=crossings.filter(c=>c.x>x0-24&&c.x<x1+24&&c.z>z0-24&&c.z<z1+24);
  const inBed=(x,z)=>contains(p,x,z)&&holes.every(h=>!contains(h,x,z));
  for(let i=x0+.3;i<x1;i+=spacing)for(let j=z0+.3;j<z1;j+=spacing){
   const x=i+rand()*.26,z=j+rand()*.26;
   if(!inBed(x,z)||near.some(c=>blocksCrossing(x,z,c))||hypot(x-roadPosts.kandabashi.x,z-roadPosts.kandabashi.z)<.8)continue;
   const angle=rand()*PI,w=.68+rand()*.35,h=.16+rand()*.24+.066*sin(x*.65+z*.5);
   const a=w*.5*cos(angle),b=w*.5*sin(angle);
   if(inBed(x-a,z+b)&&inBed(x+a,z-b)&&inBed(x-b,z-a)&&inBed(x+b,z+a))
    yield {x,z,angle,w,h}
  }
 }
}
export function plantMedians(kit,islands,crossings){
 const {painted,inst,q}=kit,rand=random(3645);
 const blades=painted(384,160,c=>{
  for(let j=0;j<270;j++){
   const x=rand()*384,y=12+rand()*76+15*sin(x*.1)+39*(x/192-1)**2,d=rand()*83-42;
   c.fillStyle=['#537029','#789039','#9caa51','#babb62','#52662c','#74934a'][j%6];
   c.beginPath();c.moveTo(x-4,160);c.quadraticCurveTo(x+d*.23,113,x+d,y);
   c.quadraticCurveTo(x+d*.23+5,110,x+4,160);c.fill()
  }
  const g=c.createLinearGradient(0,75,0,159);
  g.addColorStop(0,'#26381a00');g.addColorStop(1,'#22391bd0');
  c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,0,384,160);
 });
 const m=new T.MeshLambertMaterial({map:blades,side:T.DoubleSide,alphaTest:.46});
 for(const {x,z,angle,w,h} of grassPatches(islands,crossings,mobile)){
  const tint=rand()<.6?0xf2f4d8:0xdbe2b2;
  inst(q,x,.126+h*.5,z,w,h,1,tint,angle,m);
  if(!mobile)inst(q,x,.126+h*.46,z,w,h*.92,1,tint,angle+H,m)
 }
}

function hood(){
 // Sweep a partial cylinder around the upper half of the lens, tapering
 // the projection towards the lower corners. Open at the front and below.
 const pos=[],idx=[],steps=mobile?8:14;
 for(let i=0;i<=steps;i++){
  const t=PI*(1.24-1.48*i/steps),x=cos(t)*.184,y=sin(t)*.184;
  pos.push(x,y,0,x*.975,y*.975,.048+.14*(.5+.5*sin(t)));
  const k=2*i;if(i)idx.push(k-2,k-1,k,k-1,k+1,k)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
 g.computeVertexNormals();return g
}
export function trafficLights({inst,box,pole,cyl,painted,bulbs,baked}){
 const visor=hood(),finish=new T.MeshLambertMaterial({color:0x253039,side:T.DoubleSide});
 const lens=new T.CircleGeometry(.5,mobile?18:32);
 // CPU.capture() reads live lamp colours only for untextured materials.
 // Also omit this map on mobile. Both profiles retain the timed phases.
 const leds=!baked&&painted(160,160,c=>{
  c.fillStyle='#979797';c.fillRect(0,0,160,160);
  for(let row=0;row<28;row++)for(let col=0;col<26;col++){
   c.fillStyle='#fff';c.beginPath();c.arc(col*6.5+(row%2)*3.25,row*5.9,2.92,0,PI*2);c.fill()
  }
  const g=c.createRadialGradient(80,80,60,80,80,80);
  g.addColorStop(0,'#00000000');g.addColorStop(1,'#00000080');c.fillStyle=g;c.fillRect(0,0,160,160)
 });
 if(leds)for(const bulb of bulbs)bulb.map=leds;
 return ({ox,oz,tx,tz,u,v,ang})=>{
  const metal=0x39444a,dark=0x232b30;
  pole(ox,oz,6.28,.18,metal);
  for(const [height,diameter,y] of [[.35,.265,.28],[.068,.314,.175],[.16,.224,5.857],[.048,.208,6.26]])
   inst(cyl,ox,y,oz,diameter,height,diameter,metal);
  // Axis along the arm is (v,-u), the light shines towards (u,v).
  const part=(x,y,z,w,h,d,color)=>box(tx+x*v+z*u,y,tz-x*u+z*v,w,h,d,color,ang);
  part(-2.03,5.865,-.146,4.27,.12,.10,metal);
  part(-4.15,5.865,-.072,.225,.146,.23,metal);
  part(-.07,5.865,-.204,1.94,.108,.074,metal);
  part(0,5.855,0,1.47,.497,.103,0x69727e);
  part(0,5.855,.055,1.444,.476,.042,dark);
  for(const j of [-1,1]){
   part(j*.59,5.855,-.098,.07,.294,.15,metal);
   part(j*.59,5.855,-.055,.117,.35,.029,0x4d5964);
   part(j*.73,5.855,.008,.025,.445,.117,0x46515d)
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*.474;
   const front=(z,g,w,d,col,m,rx=0)=>inst(g,tx+x*v+u*z,5.855,tz-x*u+v*z,w,d,w,col,ang,m,rx);
   front(.092,cyl,.397,.048,0x48525a,undefined,H);
   front(.112,cyl,.348,.042,0x19242a,undefined,H);
   front(.136,lens,.312,.312,0xffffff,bulbs[(Math.abs(u)>Math.abs(v)?3:0)+j]);
   front(.111,visor,1,1,0xffffff,finish)
  }
 }
}

function text(c,s,x,y,size,w,color='#fff'){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
 c.font='bold '+size+'px Arial, "Noto Sans CJK JP", sans-serif';c.fillText(s,x,y,w)
}
function enamel(c,points,color,stroke,width=4){
 c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function guide(c,w,h){
 c.fillStyle='#00784b';c.fillRect(0,0,w,h);
 c.fillStyle='#e6eee8';c.fillRect(0,0,w,58);c.fillRect(510,0,4,h);
 for(const x of [0,512]){
  c.fillStyle='#8b4391';c.fillRect(x+9,66,117,106);
  text(c,'ETC',x+68,93,47,106);text(c,'専用',x+68,145,40,105);
  text(c,'首都高速',x+260,31,39,270,'#317654');
  text(c,'神田橋',x+323,105,72,324);text(c,'Kandabashi',x+322,158,33,318);
  c.strokeStyle='white';c.lineWidth=3;c.strokeRect(x+4,61,504,h-65);
  c.beginPath();c.arc(x+61,30,24,0,2*PI);c.lineWidth=3;c.strokeStyle='#317654';c.stroke();
  text(c,'C1',x+61,31,25,44,'#317654');
 }
 text(c,'600m',75,201,43,130);
 text(c,'北池袋方面',317,208,47,301);text(c,'Kita-Ikebukuro',317,253,30,308);
 text(c,'E20',199,316,38,87);c.strokeStyle='white';c.strokeRect(151,288,96,53);
 text(c,'中央道方面',372,298,42,232);text(c,'CHUO EXP',372,338,27,232);
 text(c,'羽田方面',689,215,47,282);text(c,'Haneda',689,257,30,240);
 text(c,'横浜方面',689,304,47,282);text(c,'Yokohama',689,344,30,240);
 text(c,'600m',922,216,43,158);
 enamel(c,[[61,353],[61,268],[34,268],[74,230],[114,268],[87,268],[87,353]],'#fff');
 enamel(c,[[863,281],[951,281],[951,253],[999,294],[951,335],[951,306],[863,306]],'#fff')
}
function routeBlade(c,isNational){
 const blue='#17529d',cream='#ecedea';
 enamel(c,[[8,42],[446,42],[496,100],[446,158],[8,158]],blue);
 enamel(c,[[15,51],[440,51],[482,100],[440,149],[15,149]],isNational?'#a55d5a':'#c58b33');
 const emblem=isNational?[[48,30],[71,18],[192,18],[214,31],[213,64],[187,119],[145,174],[128,182],[113,177],[64,107],[44,62]]:
  [[50,99],[109,10],[203,10],[260,99],[203,189],[109,189]];
 enamel(c,emblem,blue,cream,6);
 if(isNational){
  text(c,'1',130,80,102,98);
  text(c,'日比谷通り',325,85,41,214);text(c,'Hibiya-dori Ave.',325,125,22,216)
 }else text(c,'404',157,103,78,165);
}
export function roadSigns({box,pole,sign,signMat,block}){
 const gray=0x7c868e;
 // Northbound advance sign cantilevered from the centre strip. The
 // 600 m notice in the photograph is not the position of a ramp.
 const {x,z,yaw:a}=roadPosts.kandabashi;
 const span=(t,y,d,w,h,depth,color)=>box(x+t*cos(a)+d*sin(a),y,z-t*sin(a)+d*cos(a),w,h,depth,color,a);
 pole(x,z,7.64,.267,gray);block(x,z,.28,.28);
 span(0,.261,0,.613,.28,.611,0x888681);
 for(const y of [5.93,7.17]){
  span(-1.82,y,0,3.7,.1,.118,gray);
  span(0,y,0,.322,.179,.326,0x657078)
 }
 const m=signMat(1024,384,guide);
 span(-3.22,6.55,.13,5.09,1.938,.121,0x7c8889);
 sign(x-3.22*cos(a)+.194*sin(a),6.55,z+3.22*sin(a)+.194*cos(a),5.06,1.9,a,m);
 for(const t of [-5.49,-4.05,-2.6,-1.12])span(t,6.55,.044,.084,1.85,.075,gray);
 const {x:X,z:Z}=roadPosts.wadakura;
 pole(X,Z,3.54,.091,gray);block(X,Z,.1,.1);
 for(const [y,angle,national] of [[3.35,-H,true],[2.927,PI,false]]){
  const ink=signMat(512,200,c=>routeBlade(c,national));
  ink.alphaTest=.5;ink.side=T.FrontSide;
  for(const side of [1,-1]){
   const rot=side===1?angle:angle+PI;
   sign(X+.061*sin(rot),y,Z+.061*cos(rot),1.114,.434,rot,ink)
  }
  box(X,y,Z,.10,.166,.105,0x687379)
 }
}
