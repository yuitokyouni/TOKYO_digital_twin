// From BRICK SQUARE B2F, west under Naka-dori, through Meiji Yasuda Village.
// Compare corridor details in 2022 photos 27–29:
// https://www.tannpouki.jp/東京駅から丸の内マイプラザmy-plaza旧明治安田生命ビ/
// https://www.meijiyasuda-v.jp/lp/foodhall/ (2024 refit, six counters)
// https://www.meijiyasuda-v.jp/shop/floor/99
// https://www.fgi.co.jp/ja/wp-content/uploads/2023/11/bead46a049e14a187b8d7f47f564440e.pdf#page=16
// https://note.com/kuroda0805/n/n0477258f8865 (walk from Exit 3)
// Relative sequence only. Lengths, storefront spacing, lift doors, lighting
// and wayfinding are interpretations. The street-facing elevators do not run.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,sin,cos,abs,max,min}=Math,H=PI/2,W=0xffffff,brass=0xc09965,carbon=0x282424,glow=0xfff8dc;
const both=[-1,1],floor=x=>min(.24,max(0,(-3.2-x)*.03));
// Align the end wall with the north handrail. Walkers can also turn left
// after walking all the way to the sign.
const front=-1.52, back=4.3;
const plan=(x,z)=>
 (x>=-3.2&&x<=3.2&&z>=front&&z<=back)||
 (x< -3.19&&x> -69&&abs(z)<1.67)||
 (x< -11.7&&x> -20.5&&abs(z)<1.92)||
 (x< -21.2&&x> -63.8&&abs(z)<3.14)||
 (x< -40&&x> -51&&z>3&&z<5.92)||
 (x< -23&&x> -61&&z< -3&&z> -7.85);
// B2 is an extension of the Park Building scene. Keep the original local
// metres for old saved walks and shared links, but never teleport at the bend.
export const yasudaWing={
 x:-90,z:-43.3,plan,floor,build,
 link:{x:-68,z:0,yaw:-H,width:3.31,to:'niju3',arrive:[1.55,-52.6,-H],label:'二重橋前駅　3番出口へ'}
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
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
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
 for(const x of [-51,-40])panel(x,1.76,4.56,2.865,3.046,x===-51?H:-H,W,pale,.83);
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
 // A floor-lit food hall, globe pendants and oak tables. Shop order
 // follows the venue's six-counter illustration, not a survey of bays.
 const green=surface(320,256,(g,r,t,R)=>{
  r(0,0,320,256,'#e9dccb');
  for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
   const x=64*i+(j%2)*32;
   r(x+.8,32*j+1,62,30,R()>.56?'#18483d':'#24554b');r(x+1,32*j+2,60,2,'#defffb55')
  }
 });
 const floorPattern=surface(256,256,(g,r,t)=>{
  r(0,0,256,256,'#eddbbf');
  for(let j=0;j<16;j++)for(let i=0;i<16;i++)r(i*16,j*16,3,3,'#745341');
  for(let j=0;j<3;j++){
   const a=14+j*9;g.lineWidth=3;g.strokeStyle='#9a785c';g.strokeRect(a,a,256-2*a,256-2*a)
  }
 });
 plane(-42,B,-6.069,38,5.86,floorPattern,W,13,2);
 plane(-42,roof,-6.069,38,5.86,lit,0xeee2d4);
 panel(-42,1.87,-9,38,3.29,0,W,oak,11);
 for(const x of [-61,-23])panel(x,1.875,-6.07,5.87,3.27,x===-61?H:-H,W,oak,2);
 for(const [a,b] of [[-63.8,-61],[-23,-21.2]])panel((a+b)/2,1.875,-3.14,b-a,3.28,0,W,pale);
 for(const x of [-61,-54.45,-48.32,-42.02,-35.58,-29.3,-23]){
  box(x,1.84,-3.264,.62,3.2,.618,W,oak,1,3);
  box(x,.31,-3.264,.69,.14,.68,0x775136);block(x,-3.264,.68,.68);
  plane(x,B+.021,-3.264,2.1,1.67,pool)
 }
 const stationRight=sign('千代田線　二重橋前駅','Chiyoda Line    Nijubashimae Sta.','→');
 const identity=sign('丸の内  FOOD HALL','MEIJI YASUDA VILLAGE','','#fff6de','#896342');
 box(-42,3.046,-3.12,38,.47,.244,0xf8ecd6,lit);
 box(-42,2.818,-3.113,38,.111,.268,0xb18960);
 for(const x of [-57.68,-45.17,-32.44]){
  panel(x,3.054,-2.974,2.49,.444,0,W,identity);
  panel(x,2.995,-3.319,2.16,.389,PI,W,stationRight)
 }
 function bulb(x,y,z,r){
  box(x,(roof+y)/2,z,.018,roof-y,.018,brass);
  const p=(a,b)=>[x+r*cos(a)*cos(b),y+r*sin(b),z+r*sin(a)*cos(b)];
  for(let i=0;i<8;i++)for(let j=-2;j<2;j++){
   const a=i*PI/4,b=j*PI/4;quad(p(a,b),p(a,b+PI/4),p(a+PI/4,b+PI/4),p(a+PI/4,b),j===-2?0xfce4a8:glow,lit)
  }
 }
 function table(x,z){
  const h=B+.745;
  plane(x,B+.013,z,3.6,1.57,pool);
  box(x,h,z,1.14,.061,.78,0xdfb77e);
  plane(x,h+.033,z,1.14,.78,oak,0xffefdb);
  box(x,B+.38,z,.104,.752,.102,carbon);
  box(x,B+.041,z,.64,.059,.487,carbon);
  for(const s of both){
   const u=x+s*.795;
   plane(u,B+.016,z,.961,.89,pool);
   box(u,B+.454,z,.415,.071,.504,s===1?0x8a4425:0x555963);
   beam([u+s*.192,B+.407,z],[u+s*.257,B+.832,z],.057,0x97754f);
   box(u+s*.246,B+.799,z,.067,.243,.491,0xc99458);
   for(const k of both)for(const j of both)
    beam([u+k*.195,B,z+j*.204],[u+k*.139,B+.429,z+j*.178],.031,0x483c34)
  }
  block(x,z,2.159,.942)
 }
 const menu=surface(160,96,(g,r,t,R)=>{
  r(0,0,160,96,'#26231d');r(6,6,148,5,'#ead1ae');
  for(let k=0;k<6;k++){
   r(10,k*12+18,36+R()*32,2.32,'#ffeac2');r(90,k*12+18,21+R()*39,2.32,'#ffeac2')
  }
 });
 const counters=[
  ['猿田彦珈琲','SARUTAHIKO COFFEE',0x3e4b59],['CRISP SALAD WORKS','CUSTOM SALAD',0x28453f],
  ['La PASTA BAR','PASTA  /  GELATO',0x914934],['有薫バル','YUKUN BAR',0x60432f],
  ['北新地とんかつ épais','KITASHINCHI',0x553029],['Bulls Tokyo','MARUNOUCHI',0x242523]
 ];
 for(let i=0;i<6;i++){
  const x=-57.68+6.336*i,[ja,en,c]=counters[i];
  const fascia=sign(ja,en,'','#fffaed','#362519');
  panel(x,1.916,-8.932,5.413,3.165,0,W,i===1?green:oak,2.2,1.5);
  for(const j of both)box(x+2.478*j,1.696,-8.022,.142,2.93,1.825,0x413833);
  box(x,2.846,-7.727,5.021,.651,2.46,0xe4c7a6,lit);
  panel(x,2.837,-6.461,3.469,.606,0,W,fascia);
  box(x,B+.567,-6.946,5.045,1.133,.832,c,lit);
  for(const h of [.05,.979])box(x,B+h,-6.522,5.042,.055,.041,0xbc975a,lit);
  if(i===1)panel(x,B+.505,-6.517,5,.89,0,W,green,4.44,.925);
  plane(x,B+.011,-6.473,6.25,2.42,pool);
  box(x,B+1.161,-6.923,5.158,.065,.98,0xffead3,lit);
  block(x,-7.937,5.161,3.039);
  for(let j=0;j<5;j++){
   const u=x-1.69+j*.811;
   box(u,B+1.477,-8.49,.883,1.138,.59,0x70645a);
   panel(u,B+1.703,-8.169,.788,.51,0,W,menu);
   box(u,B+1.232,-6.9,.568,.07,.38,0xb3aba3);
   for(let k=0;k<5;k++)box(u-.19+k*.091,B+1.295+(k%2)*.019,-6.82,.085,.059,.135,[0xba8041,0x809435,0x82412e,0xce8d4c,0x537039][k]);
   spot(u,roof,-5.92)
  }
  box(x+2,1.49,-6.895,.207,.328,.152,carbon);
  box(x+2,1.672,-6.772,.443,.274,.098,carbon);
  panel(x+2,1.672,-6.719,.395,.219,0,0x93b7bd,lit);
  for(const j of both)table(x+1.389*j,-4.433);
  // Frame the lettering from the aisle with pendants above the two tables.
  for(const j of both){
   box(x+j*1.71,2.958,-4.52,.581,.032,.03,brass);
   bulb(x+j*1.4,2.784,-4.515,.141);bulb(x+j*2.0,2.643,-4.515,.105)
  }
 }
 // Opposite the hall, individual frontages remain separate from its six counters.
 for(const [a,b,ja,en,bg] of [
  [-63.8,-51,'十割そば鳥料理 相馬庵','SOBA   /   YAKITORI','#2c3430'],
  [-40,-33,'丸亀製麺','MARUGAME SEIMEN','#893725'],
  [-33,-27,'TOKYO MIX CURRY','MARUNOUCHI','#252626'],
  [-27,-21.2,'おむすび権米衛','OMUSUBI GONBEI','#9e3827']
 ]){
  const w=b-a,x=(a+b)/2;
  const window=surface(768,384,(g,r,t,R)=>{
   const gradient=g.createLinearGradient(0,0,0,384);
   ['#29211e','#b69469','#201e19','#765339','#39332a'].forEach((c,i)=>gradient.addColorStop(i/4,c));
   r(0,0,768,384,gradient);
   for(let j=0;j<4;j++){
    const u=29+j*181;
    r(u,73,158,120,'#493025');r(u+3,77,152,112,'#1f201d');
    for(let k=0;k<6;k++){
     const y=95+k*13;
     r(u+21,y,R()*35+46,3,'#e5c79f');r(u+112,y,20,3,'#dbbf98')
    }
    r(u+4,56,146,3,'#ffedb9');r(u+21,20,111,3,'#fbeab7')
   }
   r(0,234,768,7,'#fbdbb3');r(0,245,768,96,'#613f26');
   for(let j=0;j<62;j++)r(12*j,246,6,95,'#2a191553');
   for(let j=0;j<32;j++){
    const u=12+j*24;
    r(u,217,18,13,R()>.5?'#b3b5a0':'#c3a164');r(u+7,210,4,14,'#fbe2be')
   }
   r(0,0,768,384,'#73838630');r(0,235,768,3,'#ffffff88');
   r(0,230,768,2,'#ffffff88');r(0,346,768,38,'#524436')
  });
  panel(x,1.667,3.14,w,2.86,PI,W,window,w>8?2:1);
  for(let j=0;j<=Math.round(w/1.31);j++){
   const u=a+j*w/Math.round(w/1.31);box(u,1.684,3.121,.087,2.888,.101,0x4c3b29)
  }
  box(x,2.988,3.131,w,.628,.221,0x362f27,lit);
  panel(x,2.996,3.008,3.076,.547,PI,W,sign(ja,en,'',bg,'#ffedd2'));
  box(x,.321,3.088,w,.177,.122,0x4c3b29);
  for(const s of both){
   const u=x+s*(w*.5-.25);box(u,1.877,3.024,.387,3.27,.232,W,oak,1.5,3.4);
   box(u,2.08,2.872,.235,.711,.123,glow,lit);
   block(u,3.038,.392,.232)
  }
 }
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
