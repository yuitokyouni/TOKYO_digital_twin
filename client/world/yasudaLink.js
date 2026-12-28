import {canvasTexture} from '../render/texture.js';
// From BRICK SQUARE B2F, west under Naka-dori, through Meiji Yasuda Village.
// Compare corridor details in 2022 photos 27–29:
// https://www.tannpouki.jp/東京駅から丸の内マイプラザmy-plaza旧明治安田生命ビ/
// https://www.meijiyasuda-v.jp/lp/foodhall/ (2024 refit, six counters)
// https://www.meijiyasuda-v.jp/shop/floor/99
// https://www.fgi.co.jp/ja/wp-content/uploads/2023/11/bead46a049e14a187b8d7f47f564440e.pdf#page=16
// https://note.com/kuroda0805/n/n0477258f8865 (walk from Exit 3)
// Relative sequence only. Lengths, storefront spacing, lift doors, lighting
// and wayfinding are interpretations. The street-facing elevators do not run.
import {foodHall,diningPlan} from './yasudaFoodHall.js';
import * as T from '../lib/three.js';
import {facadeTools,surface as atlas} from './marunouchi.js';
import {escalatorFlight,treads,clearGlass} from './villageStairs.js';
const {PI,sin,cos,abs,max,min}=Math,H=PI/2,W=0xffffff,brass=0xc09965,carbon=0x282424,glow=0xfff8dc;
const both=[-1,1],ramp=x=>min(.24,max(0,(-3.2-x)*.03));
// Escalator hall west of the low-rise lifts: an up and a down flight to the
// B1 restaurant floor, 5.095 m above. The northern lane rises. Only the lower
// half of each flight is walked here; the B1 room (villageLevels.js) owns the
// upper half, and the two meet at the collision seam in the middle.
const rise=5.095,overlap=.45;
export const yasudaFlight={x0:-63.6,x1:-51,z0:3.14,z1:6.34,end:-61.3,start:-52.43,laneUp:4.1,laneDown:5.56,laneHalf:.52,base:.24,rise,speed:.61};
yasudaFlight.seam=(yasudaFlight.start+yasudaFlight.end)/2;
const onLane=z=>abs(z-yasudaFlight.laneUp)<yasudaFlight.laneHalf||abs(z-yasudaFlight.laneDown)<yasudaFlight.laneHalf;
function escalatorPlan(x,z){
 const f=yasudaFlight;
 if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)return false;
 if(x<=f.end)return true;
 return onLane(z)&&x<=f.seam+overlap
}
const floor=(x,z=0)=>{
 const f=yasudaFlight;
 if(onLane(z)&&x>f.end&&x<f.start&&z>f.z0)return f.base+(x-f.end)/(f.start-f.end)*rise;
 return ramp(x)
};
const belt=(x,z)=>{
 const f=yasudaFlight;
 if(z<f.z0||x<f.end-.4||x>f.start+.4)return null;
 if(abs(z-f.laneUp)<f.laneHalf)return [f.speed,0];
 if(abs(z-f.laneDown)<f.laneHalf)return [-f.speed,0];
 return null
};
export const onYasudaFlight=(x,z)=>onLane(z)&&z>yasudaFlight.z0&&x>yasudaFlight.end-.4&&x<yasudaFlight.start+.4;
// Align the end wall with the north handrail. Walkers can also turn left
// after walking all the way to the sign.
const front=-1.52, back=4.3;
const plan=(x,z)=>
 (x>=-3.2&&x<=3.2&&z>=front&&z<=back)||
 (x< -3.19&&x> -69&&abs(z)<1.67)||
 (x< -11.7&&x> -20.5&&abs(z)<1.92)||
 (x< -21.2&&x> -63.8&&abs(z)<3.14)||
 (x< -40&&x> -51&&z>3&&z<5.92)||
 escalatorPlan(x,z)||
 diningPlan(x,z);
// Seams to the B1 room, in local metres; arrive is in street-grid metres.
// The B1 side of the same flight is at the atlas projection of these points
// (tests/villageFloors.mjs checks the closure).
const b1={x:-164.5-28.505,up:313-34.15,down:313-32.69};
const seam=(lane,arriveZ)=>({x:yasudaFlight.seam,z:lane,yaw:H,width:1.04,to:'villageB1',village:true,seam:true,remote:true,
 arrive:[b1.x,arriveZ,H],label:'B1 レストランフロアへ'});
// B2 is an extension of the Park Building scene. Keep the original local
// metres for old saved walks and shared links, but never teleport at the bend.
export const yasudaWing={
 x:-90,z:-43.3,plan,floor,belt,build,
 link:{x:-68,z:0,yaw:-H,width:3.31,to:'niju3',arrive:[1.55,-52.6,-H],label:'二重橋前駅　3番出口へ'},
 seams:[seam(yasudaFlight.laneUp,b1.up),seam(yasudaFlight.laneDown,b1.down)]
};
export function fromYasuda({x,z,...pose}){
 return {...pose,x:x+yasudaWing.x,z:z+yasudaWing.z}
}
export function yasudaPosition({x,z}){
 const u=x-yasudaWing.x,v=z-yasudaWing.z;
 return plan(u,v)?{x:u,z:v}:null
}
// Older saved positions may lie in the former recess behind the sign or
// on the short placeholder flight that led back to B1.
export function restoreYasuda(p){
 if(abs(p.x)<=3.2&&((p.z>=-3.3&&p.z<front+.278)||(p.z>back&&p.z<=5.15)))
  return fromYasuda({...p,z:min(back-.35,max(front+.35,p.z))});
 return fromYasuda(p)
}
function surface(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),r=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
 const text=(str,x,y,size,width,ink='#231e1b',font='500')=>{
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  g.font=font+' '+size+'px "Noto Sans CJK JP","Hiragino Sans",sans-serif';g.fillText(str,x,y,width)
 };
 let seed=619;
 const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 paint(g,r,text,R);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function sign(ja,en,arrow='',bg='#28221c',ink='#fffce7'){
 return surface(896,160,(g,r,t)=>{
  r(0,0,896,160,bg);
  r(10,10,876,140,'#b99763');r(12,12,872,136,bg);
  if(arrow)t(arrow,75,80,96,92,ink,'bold');
  t(ja,arrow?498:448,54,57,arrow?706:813,ink,'bold');
  t(en,arrow?498:448,115,28,arrow?711:823,ink)
 })
}
function tile(base,walls=false){
 return surface(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#908277');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   let x=i*64,y=j*64;
   r(x+.46,y+.46,63,63,base);
   r(x+.46,y+.46,63,63,R()>.47?'#5538170a':'#ffffff10');
   if(walls&&j%2===1)r(x+.46,y+.46,63,21,'#fff1d7bf')
  }
  for(let i=0;i<26000;i++)r(R()*512,R()*512,1.2,.84,R()>.44?'#fffcf22c':'#65351918');
  const tint=g.createLinearGradient(0,0,0,512);
  tint.addColorStop(0,'#39190040');tint.addColorStop(.18,'#fff6de07');tint.addColorStop(.65,'#fff4dd16');tint.addColorStop(1,'#40240c4c');r(0,0,512,512,tint)
 })
}
function build(scene,record){
 const {x,z}=yasudaWing;
 const block=(u,v,w,d)=>record(x+u,z+v,w,d);

 const {box,panel,beam,quad,finish}=facadeTools(scene,record,'丸の内仲通り　地下連絡口',x,z,0);
 const lit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const stone=tile('#b49c80',true),pale=tile('#e0d3bc'),light=tile('#ded9cd'),warm=tile('#c58b66');
 // Transparent pools soften the transitions between stone, metal and oak.
 function overlay(material){
  material.transparent=true;material.opacity=.96;material.depthWrite=false;return material
 }
 const pool=overlay(surface(128,128,(g,r)=>{
  const tint=g.createRadialGradient(64,64,5,64,64,64);
  tint.addColorStop(0,'#200f027a');tint.addColorStop(.55,'#25120340');tint.addColorStop(1,'#160a0000');
  r(0,0,128,128,tint)
 }));
 const glowPool=overlay(surface(128,128,(g,r)=>{
  const tint=g.createRadialGradient(64,64,3,64,64,64);
  tint.addColorStop(0,'#fffadb84');tint.addColorStop(.44,'#fff1c535');tint.addColorStop(1,'#ffedc300');
  r(0,0,128,128,tint)
 }));
 const bevel=overlay(surface(64,128,(g,r)=>{
  const tint=g.createLinearGradient(0,0,0,128);
  tint.addColorStop(0,'#23120066');tint.addColorStop(.24,'#14070000');tint.addColorStop(.79,'#16080000');tint.addColorStop(1,'#180b0059');
  r(0,0,64,128,tint);
 }));
 const glazing=overlay(surface(128,256,(g,r)=>{
  const tint=g.createLinearGradient(0,0,73,256);
  ['#1f272694','#659aaacc','#e3ece06b','#7c9a9565','#8cb8b959','#3b4849a0'].forEach((c,i)=>tint.addColorStop(i/5,c));
  r(0,0,128,256,tint);
  for(const x of [5,12,57,63,111])r(x,0,2,256,'#ffffff32')
 }));
 const steel=surface(256,512,(g,r,t,R)=>{
  const grad=g.createLinearGradient(0,0,256,59);
  ['#958f88','#d5cec4','#b4b1ab','#878783','#ada9a2'].forEach((c,i)=>grad.addColorStop(i/4,c));
  r(0,0,256,512,grad);for(let i=0;i<512;i++)r(0,i,256,.73,R()>.5?'#71686117':'#fffadc17')
 });
 const oak=surface(256,512,(g,r,t,R)=>{
  r(0,0,256,512,'#bc9569');
  for(let i=0;i<1300;i++)r(R()*256,R()*640-200,.2+R()*1.8,100+R()*400,R()>.46?'#6d310917':'#fff8e917');
  for(let i=0;i<4;i++)r(i*64,0,.8,512,'#64422160')
 });
 const hex=surface(512,592,(g,r,t,R)=>{
  r(0,0,512,592,'#685141');
  for(let i=-1;i<13;i++)for(let j=-1;j<10;j++){
   const x=i*42.667,y=j*74+(i%2)*37;
   g.beginPath();
   for(let k=0;k<6;k++)g.lineTo(x+27.9*cos(k*PI/3),y+41.9*sin(k*PI/3));
   g.closePath();g.fillStyle=['#b99470','#debe8f','#d7c2a7','#ccab8e','#b8a288','#cf986b','#c4b19e'][Math.floor(R()*7)];g.fill();
   g.strokeStyle='#e6cfab';g.lineWidth=.88;g.stroke()
  }
  for(let i=0;i<20000;i++)r(R()*512,R()*592,1,1,R()>.44?'#fff5dc25':'#3c212016')
 });
 const medallion=surface(512,512,(g,r)=>{
  g.translate(256,256);
  for(const [radius,fill] of [[255,'#392619'],[244,'#f3dcb8'],[228,'#593c24'],[204,'#f5ddba']]){
   g.fillStyle=fill;g.beginPath();g.arc(0,0,radius,0,PI*2);g.fill()
  }
  for(let j=0;j<8;j++){g.rotate(PI/4);g.fillStyle='#483022';g.beginPath();g.moveTo(0,0);g.lineTo(64,-37);g.lineTo(0,-203);g.lineTo(-63,-39);g.fill();g.fillStyle='#b68859';g.beginPath();g.moveTo(0,0);g.lineTo(64,-37);g.lineTo(0,-203);g.fill()}
 });
 medallion.alphaTest=.5;
 function plane(x,y,z,w,d,m=lit,c=W,u=1,v=1){
  const a=w/2,b=d/2;
  quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],c,m,u,v)
 }
 function disk(x,y,z,r,c,n=12){
  for(let i=0;i<n;i++){
   const vertex=j=>[x+r*cos(j*PI*2/n),y,z+r*sin(j*PI*2/n)];
   quad([x,y,z],vertex(i),vertex(i+1),[x,y,z],c,lit)
  }
 }
 function spot(x,y,z){disk(x,y-.009,z,.094,0x928679);disk(x,y-.012,z,.075,glow)}
 function rail(a,b,z,ya,yb){
  for(const h of [.62,.91]){
   beam([a,ya+h,z],[b,yb+h,z],.048,0x76523b);
   beam([a,ya+h+.021,z],[b,yb+h+.021,z],.014,0xe8dac4);
   for(let i=0;i<=4;i++){
    const t=i/4;beam([a+(b-a)*t,ya+h+t*(yb-ya),z],[a+(b-a)*t,ya+h+t*(yb-ya)-.057,z*1.1],.025,brass)
   }
  }
 }
 // Stone landing at the foot of the escalator. The floor strips bend west.
 const mid=(back+front)/2,depth=back-front;
 plane(0,0,mid,6.4,depth,hex,W,3.3,2.52);
 plane(0,.008,0,2.94,2.94,medallion);
 plane(0,.018,mid,6.4,depth,bevel);
 plane(-2.3,.02,-.2,2.92,3.2,glowPool);
 plane(0,3.3,mid,6.42,depth+.02,lit,0xe5d6c3);
 panel(0,1.65,front,6.4,3.3,0,W,stone);
 panel(3.2,1.65,mid,depth,3.3,-H,W,stone);
 panel(-3.2,1.65,(1.67+back)/2,back-1.67,3.3,H,W,stone);
 panel(-3.2,1.65,(front-1.67)/2,front+1.67,3.3,-H,W,stone);
 for(const s of both){
  panel(s*3.1,1.65,4.3,.2,3.3,PI,W,stone);
  box(s*3.126,1.63,front+.08,.13,3.26,.16,carbon);
  box(s*3.07,2.31,front+.16,.17,.39,.19,glow,lit);
  for(const z of [-.81,1.16,3.13])spot(s*2.31,3.3,z)
 }
 for(const [r,c] of [[1.86,0xaf9680],[1.8,0xf3e9d4],[1.66,0xc6a07d],[1.61,glow]])disk(0,3.29+(r-1.86)*.18,0,r*.77,c,44);
 for(let i=0;i<8;i++){
  const x=cos(i*PI/4),z=sin(i*PI/4);
  beam([0,3.22,0],[x*.88,3.028,z*.88],.052,0x4b3427);
  box(x*.88,3.099,z*.88,.083,.179,.083,brass);
  disk(x*.88,3.012,z*.88,.126,glow)
 }
 box(0,2.314,front+.064,3.65,.695,.103,carbon);
 panel(0,2.314,front+.126,3.57,.636,0,W,sign('明治安田生命ビル','Meiji Yasuda Seimei Building','←'));
 panel(0,1.537,front+.012,3.57,.636,0,W,sign('千代田線　二重橋前駅','Chiyoda Line   Nijubashimae Sta.','←','#f7f3e5','#2d2e29'));
 box(0,2.847,4.275,3.95,.74,.34,carbon);
 panel(0,2.846,4.088,3.79,.674,PI,W,sign('丸の内ブリックスクエア','Marunouchi BRICK SQUARE    B1F','↑'));
 // The real walking flight begins here, occupying the full six-metre bay.
 panel(0,3.285,4.3,6.02,.04,PI,0xd7c4ab,lit);
 // Gentle rise, double handrails and black portal below Naka-dori.
 quad([-11.2,.24,1.67],[-3.2,0,1.67],[-3.2,0,-1.67],[-11.2,.24,-1.67],W,warm,1.75,.83);
 quad([-11.2,.256,1.67],[-3.2,.016,1.67],[-3.2,.016,-1.67],[-11.2,.256,-1.67],W,bevel);
 for(const x of [-4.536,-6.95,-9.782])quad([x-1.31,floor(x-1.31)+.019,1.24],[x+1.31,floor(x+1.31)+.019,1.24],[x+1.31,floor(x+1.31)+.019,-1.24],[x-1.31,floor(x-1.31)+.019,-1.24],W,glowPool);
 plane(-7.2,3.12,0,8,3.36,lit,0xd7c4ab);
 panel(-3.2,3.182,0,3.36,.259,H,0xcdbba8,lit);
 for(const s of both){
  panel(-7.2,1.56,1.67*s,8,3.12,-s*H+H,W,stone,1.7);
  rail(-3.38,-10.86,s*1.51,.005,.231);
  box(-3.239,.55,1.677*s,.31,1.1,.267,0xe0c8aa);
  for(const x of [-4.1,-6.95,-9.8])spot(x,3.12,s*.57)
 }
 for(let j=0;j<4;j++){
  const z=-.44+j*.065;
  quad([-11.2,.252,z],[-3.2,.012,z],[-3.2,.012,z-.028],[-11.2,.252,z-.028],0x5a5048,lit);
  plane(-1.586,.012,z,3.23,.028,lit,0x5a5048);
  plane(j*.065,.012,(4.3+z)/2,.029,4.3-z+.025,lit,0x5a5048)
 }
 function suspended(x,y,z,width,facing,front,back,h=width/5.6){
  const depth=.148;
  box(x,y,z,depth,h+.052,width+.053,carbon);
  panel(x+facing*.081,y,z,width,h,facing*H,W,front);
  if(back)panel(x-facing*.081,y,z,width,h,-facing*H,W,back)
 }
 const station=sign('千代田線　二重橋前駅','Chiyoda Line    Nijubashimae Sta.','↑');
 const village=sign('明治安田ヴィレッジ 丸の内','MEIJI YASUDA VILLAGE   Marunouchi','↑');
 const brick=sign('丸の内ブリックスクエア','Marunouchi BRICK SQUARE','↑');
 box(-3.22,2.79,.074,.14,.65,3.19,carbon);
 suspended(-3.18,2.79,.142,2.91,1,sign('明治安田生命ビル  連絡通路','Meiji Yasuda Seimei Bldg.    B2F','↑'),sign('丸の内ブリックスクエア B1','Marunouchi BRICK SQUARE','→'));
 const B=.24,roof=3.51;
 function door(x){
  for(const s of both){
   const z=s*1.278;
   panel(x,B+1.216,z,.675,2.43,H,W,glazing);
   for(const k of [.93,1.63])box(x,B+1.24,s*k,.193,2.49,.063,carbon);
   for(const y of [.11,1.09,1.15,2.42])box(x,B+y,z,.171,.041,.673,0xdedecd,lit);
   box(x+.146,B+1.16,s*1.032,.041,1.067,.043,brass);
   block(x,z,.25,.816)
  }
  box(x,B+2.486,0,.146,.119,3.39,carbon);
  box(x,B+.009,0,.433,.022,3.3,0x837e79);
  box(x,B+2.71,0,.131,.428,3.38,carbon)
 }
 door(-11.2);door(-20.78);
 plane(-16.2,B,0,10,3.84,light,W,2.12,.87);
 plane(-16.2,B+.018,0,10,3.84,bevel);
 plane(-16.2,3.14,0,10,3.84,lit,0xe7e4df);
 for(const x of [-11.4,-20.94])for(const s of both)box(x,1.68,1.766*s,.84,2.91,.351,0x797065);
 for(const s of both){
  panel(-16.2,1.688,s*1.92,10,2.91,s===1?PI:0,W,light,2.2);
  rail(-12,-20,s*1.746,B,B);
  for(const x of [-12.6,-16,-19.6])spot(x,3.14,s*.68);
  box(-16,1.76,s*1.861,2.21,1.159,.066,carbon);
  panel(-16,1.76,s*1.818,2.14,1.09,s===1?PI:0,W,surface(640,320,(g,r,t)=>{
   r(0,0,640,320,'#efe8d8');r(0,0,640,74,'#0d4b45');t('丸の内仲通り 地下連絡通路',320,35,39,570,'#fffdf3');
   t(s>0?'丸の内パークビル':'明治安田生命ビル',172,133,33,288);t(s>0?'明治安田生命ビル':'丸の内パークビル',475,133,33,288);
   r(52,176,536,26,'#b89e75');r(43,154,22,70,'#b89e75');r(580,154,22,70,'#b89e75');
   g.beginPath();g.arc(320,189,18,0,2*PI);g.fillStyle='#c55639';g.fill();t('現在地',320,249,28,117,'#c55639')
  }))
 }
 for(let i=0;i<4;i++)plane(-16.2,B+.015,-.44+i*.065,10,.028,lit,0x555151);
 suspended(-11.2,2.899,0,3.34,1,station,brick,.41);
 suspended(-20.78,2.909,0,3.34,1,village,brick,.41);
 for(const [x,h] of [[-21.2,3.14],[-63.8,3.179]])panel(x,(roof+h)/2,0,3.38,roof-h+.01,x<-30?H:-H,0xbdac90,lit);
 // The food hall is on the north side of the through passage, opposite
 // the elevator lobby (north to the right in the B2 visitor diagram).
 plane(-42.5,B,0,42.6,6.28,light,W,8.875,1.31);
 plane(-42.5,roof,0,42.6,6.29,lit,0xe4dcd0);
 plane(-42.5,B+.008,0,42.6,6.28,bevel);
 for(let i=0;i<17;i++)plane(-22.5-i*2.49,B+.011,-.275,2.6,4.35,glowPool);
 for(const x of [-21.2,-63.8])for(const s of both){
  panel(x,1.873,s*2.407,1.47,3.28,x<-30?H:-H,W,pale,.34);
  box(x,1.873,s*1.708,.08,3.28,.1,brass)
 }
 for(const s of both){
  box(-42.5,3.327,s*2.91,42.6,.29,.47,0xb59d84);
  panel(-42.5,3.402,s*2.654,42.6,.081,s===1?PI:0,glow,lit);
  for(let j=0;j<26;j++){
   const x=-22.3-1.62*j;
   spot(x,roof,s*.98);
   if(j%3===1){for(let k=0;k<9;k++)plane(x,roof-.022,s*1.97+k*.039,.71,.018,lit,0x79736a)}
  }
 }
 for(const x of [-32.75,-53.57]){
  suspended(x,3.08,0,3.43,1,station,brick);
  for(const s of both)box(x,3.454,s*1.38,.03,.134,.03,0x42413b)
 }
 // Foot of the low-rise bank. Stainless doors are closed scenic objects.
 plane(-45.5,B,4.56,11,2.84,pale,W,2.3,.59);
 plane(-45.5,3.28,4.56,11,2.84,lit,0xeee3d1);
 // Inset from the shop wall at -40 and the escalator hall at -51: a shared
 // plane fights in WebGL and the oak shows through the tile.
 for(const x of [-50.988,-40.012])panel(x,1.76,4.56,2.865,3.046,x< -45?H:-H,W,pale,.83);
 panel(-45.5,1.755,5.981,11,3.03,PI,W,pale,2.9);
 box(-45.5,3.092,3.129,11.08,.532,.27,0xbcac94);
 panel(-45.5,3.092,2.964,2.46,.45,PI,W,sign('低層棟エレベーター','Low-rise elevators','','#e9ded0','#42362d'));
 for(const x of [-49.35,-47.12,-43.88,-41.65]){
  box(x,B+1.216,5.927,1.744,2.43,.168,0x3e4345,lit);
  for(const s of both){
   panel(x+s*.341,B+1.083,5.797,.669,2.164,PI,W,steel);
   box(x+s*.787,B+1.203,5.85,.098,2.4,.16,0x787a76);
   box(x+s*.786,B+1.75,5.744,.049,.52,.057,0xffce68,lit)
  }
  panel(x,B+2.277,5.793,.481,.151,PI,W,surface(128,64,(g,r,t)=>{r(0,0,128,64,'#191918');t('B2',64,31,48,86,'#fff3c5')}));
  spot(x,3.28,4.73);
  plane(x,B+.007,5.687,1.81,.243,lit,0xb5b5ad);
  block(x,5.9,1.74,.28)
 }
 panel(-45.5,1.754,5.95,.865,1.152,PI,W,surface(320,440,(g,r,t)=>{
  r(0,0,320,440,'#313432');t('B2F',160,93,89,274,'#ffefd1');
  t('明治安田生命ビル',160,173,35,286,'white');r(21,235,278,2,'#ab9a7f');
  t('4F　明治安田ホール',160,286,26,293,'white');t('1F　アトリウム',160,351,26,293,'white')
 }));
 escalatorHall({box,panel,plane,beam,quad,spot,sign,suspended,pale,light,lit,pool,B,roof});
 foodHall({box,panel,plane,block,beam,quad,disk,spot,surface,sign,pale,oak,steel,glazing,lit,pool,glowPool,B,roof});
 // West vestibule ends beside the Metro stairs, not on the street.
 plane(-67,B,0,6.4,3.34,light,W,1.34,.693);
 plane(-67,3.179,0,6.4,3.34,lit,0xd5d6cc);
 for(const s of both)panel(-67,1.708,s*1.67,6.4,2.95,s===1?PI:0,W,pale,1.4);
 door(-64.41);
 suspended(-64.41,2.948,0,3.31,1,sign('千代田線 二重橋前駅　3','Nijubashimae Station    C10','↑','#007b60','#ffffff'),village,.418);
 for(const x of [-65.5,-67.33,-69.19])spot(x,3.179,0);
 // Keep the cross-passage visible through the opening before the scene
 // handoff. Match the 6.4 m transverse hall, dark plinth and tactile strip
 // at station x=2.48 in underground.js. The real station owns the crossing.
 const grey=tile('#92979a');
 const metro=sign('二重橋前〈丸の内〉駅','Nijubashimae 〈Marunouchi〉   C10','↑','#086d54','#ffffff');
 suspended(-67.79,2.912,0,3.26,1,metro,village,.445);
 plane(-73.4,B,0,6.4,22,light,0xe4e4e6,1.45,4.8);
 plane(-73.4,B+3.12,0,6.4,22,lit,0xd8d8d6);
 panel(-76.6,B+1.56,0,22,3.12,H,W,grey,4.6);
 box(-76.55,B+.109,0,.1,.218,22,0x1d2024,lit);
 box(-76.55,B+3,0,.1,.234,22,0x24272d,lit);
 plane(-70.92,B+.015,0,.32,22,lit,0xf1be32);
 for(const s of both){
  panel(-70.2,B+1.56,s*6.335,9.33,3.12,-H,W,grey,1.95);
  box(-70.19,B+1.47,s*1.63,.17,2.94,.09,0x33383c);
  panel(-73.4,B+1.56,s*11,6.4,3.12,s>0?PI:0,W,grey)
 }
 panel(-70.2,3.263,0,3.34,.198,H,0x36383a,lit);
 for(let i=-4;i<=4;i++){
  if(i%2===0)box(-73.4,B+3.071,i*2.5,6.4,.1,.146,0x393636,lit);
  for(const a of [-2.4,-.83,.83,2.4])box(-73.4+a,B+3,i*2.5,.13,.026,.13,glow,lit)
 }
 finish()
}

// Escalator hall at B2. The B2 ceiling opens above the upper half of the
// flights; a pale shaft and a short landing stand in for the B1 floor, which
// is walked in its own scene after the seam.
function escalatorHall({box,panel,plane,beam,quad,spot,sign,suspended,pale,light,lit,pool,B,roof}){
 const f=yasudaFlight,{x0,x1,z0,z1,start,end,laneUp,laneDown}=f;
 const high=f.base+f.rise,top=roof+5.8,well=-58.2;
 const step=treads(atlas),glass=clearGlass(atlas);
 plane((x0+x1)/2,B,(z0+z1)/2,x1-x0,z1-z0,pale,W,2.6,.67);
 plane((x0+x1)/2,B+.018,(z0+z1)/2,x1-x0,z1-z0,pool);
 plane((x0+well)/2,roof,(z0+z1)/2,well-x0,z1-z0,lit,0xe7e4df);
 for(const x of [x0+1.5,x0+4])for(const z of [z0+.9,z1-.9])spot(x,roof,z);
 // Walls of the hall; the east wall doubles as the shaft wall up to the top.
 panel(x0+.012,(B+roof)/2,(z0+z1)/2,z1-z0,roof-B,H,W,pale,.7);
 panel((x0+x1)/2,(B+roof)/2,z1-.012,x1-x0,roof-B,PI,W,pale,2.6);
 panel(x1-.012,(B+top)/2,(z0+z1)/2,z1-z0,top-B,-H,W,pale,.7,1.9);
 // Shaft above the opening, lit from a soffit at the B1 ceiling height.
 for(const z of [z0+.012,z1-.012])panel((well+x1)/2,(roof+top)/2,z,x1-well,top-roof,z<4?0:PI,W,pale,1.6,1.3);
 panel(well+.012,(roof+top)/2,(z0+z1)/2,z1-z0,top-roof,H,W,pale,.7,1.3);
 plane((well+x1)/2,top,(z0+z1)/2,x1-well,z1-z0,lit,0xece7dc);
 box((well+x1)/2,roof-.1,z0-.01,x1-well,.2,.14,0xbdb19e);
 for(const z of [laneUp,laneDown])box(start+.44,top-.03,z,1.4,.05,.9,0xfff6dc,lit);
 // Landing beyond the top combs, with a glimpse of the B1 floor finish.
 plane((start+x1)/2,high+.008,(z0+z1)/2,x1-start,z1-z0,pale,0xe5dbd2,.4,.7);
 box(x1-.3,high+1.5,(z0+z1)/2,.1,.62,2.2,carbon);
 panel(x1-.36,high+1.5,(z0+z1)/2,2.1,.56,-H,W,sign('B1  レストラン','B1  Restaurants','↑'));
 // The two flights. Lane centre C decides the side of the tread light.
 const config={start,end,lip:start+1.25,top:end-.87,base:f.base,high,glass,step,C:(laneUp+laneDown)/2,alloy:0xa2abb9,edge:0x414855};
 const tools={box,panel,beam,quad,shade:(x,z,w,d,h)=>plane(x,h,z,w,d,pool)};
 escalatorFlight(tools,config,laneUp,true,0,1);
 escalatorFlight(tools,config,laneDown,true,0,-1);
 // Deck between the lanes and dark rim under the open ceiling.
 quad([end,B+.006,laneUp+.6],[start,B+.006,laneUp+.6],[start,B+.006,laneDown-.6],[end,B+.006,laneDown-.6],0xd7cfc2,lit);
 for(const [a,b] of [[z0,laneUp-.6],[laneDown+.6,z1]])quad([end,B+.006,a],[start,B+.006,a],[start,B+.006,b],[end,B+.006,b],0xd7cfc2,lit);
 // Wayfinding: a hanging sign at the hall mouth and a floor-level plate.
 box((x0+end)/2,roof-.42,z0+.25,.14,.56,2.6,carbon);
 panel((x0+end)/2+.08,roof-.42,z0+.25,2.5,.5,H,W,sign('B1  レストラン','B1  Restaurants  ·  Escalator','↑','#28221c','#fffce7'));
 suspended(-57.3,2.96,-.6,2.4,1,sign('B1  レストラン','B1  Restaurants   →','','#28221c','#fffce7'),null,.42);
 spot(x0+1.3,roof,(z0+z1)/2)
}
