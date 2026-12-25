// Marunouchi south approach. The west edge follows the bend outside the
// PLATEAU carriageway, then parallels the street toward Yurakucho. Track
// heights and bay spacing are visual estimates, not surveyed dimensions.
import {facadeTools,surface} from './marunouchi.js';
const W=0xffffff,H=Math.PI/2,iron=0x364048,al=0x899391;
function brickwork(){
 return surface('marunouchi-viaduct-brick',768,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#827264');
  for(let j=0;j<64;j++)for(let i=-1;i<32;i++){
   const n=Math.floor(R()*33),x=(i+(j%2)*.5)*24,y=j*8;
   r(x,y,23,7,'rgb('+(113+n)+','+(67+n*.6)+','+(52+n*.45)+')');
   r(x,y,23,1,'#e3bf942d');r(x,y+6,23,1,'#20191a37')
  }
  for(let i=0;i<4200;i++)r(R()*w,R()*h,2,1,'#18080319')
 },true)
}
function ticketOffice({box,panel,quad,beam}){
 // https://www.hatobus.co.jp/departure/shop/tokyo
 const door=surface('hatobus-booth',896,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);t.addColorStop(0,'#14201f');t.addColorStop(.38,'#be9964');t.addColorStop(.76,'#503f31');t.addColorStop(1,'#171d22');r(0,0,w,h,t);
  for(let i=0;i<6;i++){
   r(i*152+25,92,80,5,'#fff6db');r(i*152,219,147,110,'#4b3a31');
   for(let j=0;j<6;j++)r(i*152+R()*100,225+R()*55,17,25,R()>.3?'#ede6d7':'#eeb750')
  }
  r(0,330,w,159,'#8d9a9d');r(0,316,w,14,'#ffd22a');r(0,326,w,5,'#b42e1a');
  for(let i=0;i<5;i++){r(i*224-7,0,14,h,'#1d2425');r(i*224+6,0,2,h,'#939b97')}
  for(let i of [270,555]){r(i,206,67,81,'#f6efdc');for(let j=0;j<6;j++)r(i+6,215+j*10,51,3,j?'#525456':'#c85840')}
  g.fillStyle='white';g.font='bold 38px sans-serif';g.fillText('受付窓口',32,184);
  r(0,76,w,9,'#232c2e');r(0,492,w,20,'#273333')
 });
 const name=surface('hatobus-office-mark',1024,272,(g,w,h,r)=>{
  r(0,0,w,h,'#ffda20');g.fillStyle='#202022';g.font='italic 900 112px sans-serif';g.textAlign='center';g.fillText('HATO BUS',w/2,216,w*.63);
  for(let j=-1;j<=1;j++)r(w/2+j*21-8,29,16,65,j?'#bb2631':'#101214')
 });
 box(176.87,1.69,210,.33,3.38,5.98,iron);
 panel(176.69,1.67,210,5.73,3.13,-H,W,door);
 for(let s of [-1,1])box(176.63,1.41,210+s*.105,.09,.79,.039,al);
 box(176.62,3.45,210,.78,.13,6.34,0x393731);
 box(176.29,3.35,210,.07,.038,5.76,0xffe4ad);
 // Segmental illuminated head and recessed metal rim.
 const pt=(u,v)=>[176.52,3.5+v*1.56,207.09+u*5.82];
 for(let i=0;i<40;i++){
  const a=Math.PI*i/40,b=Math.PI*(i+1)/40;
  const u=.5-.5*Math.cos(a),v=.5-.5*Math.cos(b),h=Math.sin(a),k=Math.sin(b),m=Math.min(h,k);
  // The illuminated face shares one continuous UV field across the arched rim.
  if(m>.0001)quad(pt(u,0),pt(v,0),pt(v,m),pt(u,m),W,name,v-u,m,u,0);
  const A=pt(u,h),B=pt(v,k),C=[176.98,B[1],B[2]],D=[176.98,A[1],A[2]];
  quad(pt(u,m),pt(v,m),B,A,W,name,v-u,Math.abs(h-k),u,m);
  quad(A,B,C,D,0x745338);
  beam(A,B,.083,0x44362c)
 }
 const shutter=surface('hatobus-service',384,256,(g,w,h,r)=>{
  r(0,0,w,h,'#b4b9b4');for(let j=5;j<256;j+=6)r(0,j,w,2,'#797e7e');
  r(18,86,w-36,72,'#e4e3d7');g.fillStyle='#bd2527';g.font='italic 900 45px sans-serif';g.fillText('HATO BUS',60,138)
 });
 panel(176.945,1.7,218,5.8,3.26,-H,W,shutter);
 for(let s of [-1,1])box(176.91,1.7,218+s*2.9,.14,3.32,.09,al);
}
export function stationViaduct(world,register){
 const tools=facadeTools(world,register,'東京駅 南側高架',0,0,0);
 const {box,solid,beam,panel,quad,finish}=tools,brick=brickwork();
 // Retain the platform roofs above a continuous elevated track bed.
 // Leave clearance under the track deck for views through the two
 // ground-floor halls. The continuous outdoor collision boundary remains.
 solid(170,-35,44,270);
 // Recess the deck behind the octagonal dome wall at the north end.
 for(const [a,b] of [[-170,-128.3],[-105.46,100]])
  box(170,5.43,(a+b)/2,44,2.26,b-a,W,brick,8,5.4);
 box(172,5.43,-116.88,40,2.26,22.84,W,brick,8,5.4);
 for(const [a,b] of [[-170,-122.2],[-111.56,-41.1],[-31.42,100]]){
  box(172,2.15,(a+b)/2,40,4.3,b-a,W,brick,8,5.4);
  const l=a===-111.56?-105.46:a,r=b===-122.2?-128.3:b;
  box(150,2.15,(l+r)/2,4,4.3,r-l,W,brick,8,5.4)
 }
 for(const z of [-116.88,-36.26])box(179,2.15,z,26,4.3,10.7,W,brick,8,5.4);
 for(let x=154;x<=190;x+=9){
  box(x,11.96,-35,8.71,.36,268,al);
  for(let z=-162;z<100;z+=14){
   box(x,9.3,z,.24,5.4,.26,iron);
   for(const d of [-1,1])beam([x,10,z],[x+3.6*d,11.84,z],.13,iron)
  }
 }
 // Tapered, solid return. Axis-aligned collision slices keep the bend clear.
 const xAt=z=>148+(z-100)*29/65;
 for(let z=100;z<165;z++){
  const x=xAt(z+.5);solid((x+192)/2,z+.5,192-x,1)
 }
 quad([148,0,100],[177,0,165],[177,6.56,165],[148,6.56,100],W,brick,9,1.2);
 quad([148,6.56,100],[177,6.56,165],[192,6.56,165],[192,6.56,100],0x636562);
 box(184.5,3.28,259,15,6.56,188,W,brick,8,5.4);solid(184.5,259,15,188);
 for(let [y,t,c] of [[.32,.58,0x605e54],[5.52,.18,iron],[6.12,.99,0x778580],[6.65,.22,0x484f51],[7.46,.079,iron]]){
  beam([148,y,100],[177,y,165],t,c);box(177,y,259,t,t,188,c)
 }
 for(let z=102;z<352;z+=4){
  const x=z<165?xAt(z):177;
  box(x,7,z,.055,.97,.055,iron);
  if(z%8===6)box(x,3,z,.25,5.16,.33,0x744635)
 }
 const grille=surface('marunouchi-shutter',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#383b3b');for(let j=0;j<256;j+=7){r(0,j,w,3,'#606560');r(0,j+3,w,1,'#848579')}
  r(0,0,w,34,'#0000003f');r(126,0,5,h,'#2c3230')
 });
 for(let z=170;z<350;z+=8){
  if(z===210||z===218)continue;
  panel(176.973,1.94,z,5.21,3.84,-H,W,grille);
  box(176.9,3.93,z,.27,.22,5.55,iron);
  for(let s of [-1,1])box(176.94,1.95,z+s*2.61,.19,3.89,.12,iron)
 }
 for(let z=112;z<350;z+=23){
  const x=z<165?xAt(z)+1:178;
  box(x,10.24,z,.21,7.65,.22,iron);box((x+196)/2,13.86,z,196-x,.21,.19,iron);
  beam([x,11.7,z],[x+3.74,13.86,z],.11,iron);
  for(let pos of [181,185,189]){
   box(pos,13.09,z,.055,1.57,.05,iron);
   if(z<340)beam([pos,12.31,z],[pos,12.31,z+23],.039,iron)
  }
 }
 ticketOffice(tools);solid(176.83,210,.42,6);
 coach(tools,167.45,192.2);
 finish()
}

// A parked coach for orientation. The position in the kerb lane is illustrative.
// Active traffic circuits are west of the station. Keep the footway clear.
function coach({box,quad,panel,beam,solid},x,z){
 const yellow=0xffd831,glass=0x162628;
 const paint=surface('coach-paint',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#ffd831');g.font='italic 900 100px sans-serif';g.fillStyle='#bd2b26';g.textAlign='center';g.fillText('H A T O   B U S',512,102,967)
 },true);
 const window=surface('coach-side-glass',256,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,36,h);
  ['#091619','#2b444d','#516f76','#102528','#152122'].forEach((c,i)=>t.addColorStop(i/4,c));r(0,0,w,h,t);
  for(let i=0;i<5;i++){
   g.fillStyle=i%2?'#487566':'#749685';g.beginPath();g.moveTo(i*12,0);g.lineTo(i*12+13,0);g.lineTo(26,185);g.lineTo(i*9+11,256);g.lineTo(i*9,256);g.lineTo(15,185);g.fill()
  }
  r(0,6,w,8,'#00000077');r(w-6,0,6,h,'#172226');r(0,36,w,3,'#eefcff39')
 });
 box(x,.24,z,2.39,.034,11.57,0x222427);
 box(x,.98,z,2.46,1.27,11.78,yellow);box(x,2.34,z,2.43,1.46,11.78,glass);
 box(x,3.14,z,2.41,.18,11.75,yellow);box(x,3.29,z,2.06,.16,6.21,0xe9e8da);
 for(let d of [-1,1]){
  panel(x+1.225*d,2.38,z-.35,10.82,1.24,d*H,W,window,8);
  panel(x+1.234*d,1.18,z,5.46,.705,d*H,W,paint);
  box(x+1.223*d,.54,z,.05,.07,11.67,0x8a5942);
  for(let j of [-2,-.22,1.56])box(x+1.238*d,.63,z+j,.012,.024,.31,iron);
  for(let a of [-3.6,3.52]){
   for(let [r,c,off] of [[.51,0x1e2125,1.255],[.317,0x8c979a,1.27],[.215,0xd0d6d1,1.285],[.105,0x444a4d,1.3]]){
    const p=(i,R)=>[x+d*off,.565+Math.sin(i*Math.PI/10)*R,z+a+Math.cos(i*Math.PI/10)*R*d];
    for(let i=0;i<20;i++)quad(p(i,r),p(i,0),p(i+1,0),p(i+1,r),c)
   }
  }
  box(x+d*.86,.654,z+5.91,.56,.13,.06,0xf2f4e7);box(x+d*.95,.845,z-5.917,.28,.78,.07,0xc23522);
  beam([x+d*1.15,2.97,z+5.66],[x+d*1.43,2.85,z+6.15],.083,iron);
  box(x+d*1.43,2.57,z+6.15,.15,.52,.24,iron)
 }
 box(x,1.52,z+5.902,2.405,.93,.035,glass);box(x,.544,z+5.906,.35,.175,.04,0x1b443c);
 solid(x,z,2.53,11.85)
}
