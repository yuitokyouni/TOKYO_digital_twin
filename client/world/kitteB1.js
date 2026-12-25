// B1 tenant numbering/order from the KITTE operator's map and 2026 directory:
// https://marunouchi.jp-kitte.jp/shop/floor/floor-b1f.jsp
// Station entry: https://www.jtbcom.co.jp/article/chiiki/948.html (photo)
// Tourist information interior: https://www.jnto.go.jp/projects/regional-support/casestudy/3858.html
// Approximate model spans and frontage details. Only station connection and
// 1F flight are walkable; retail interior, service rooms and unverified
// Tokyo Building/upper-level continuations are not routable.
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';
import {flight,flightRect,buildKitteFlight} from './kitteFlight.js';

const PI=Math.PI,H=PI/2,{sin,cos,abs,hypot}=Math;
const ink=0x373b3a,pale=0xe2ded4,frame=0xa3a49e,wood=0x947354,cream=0xf0ece2,white=0xffffff;
const lit=new T.MeshBasicMaterial({vertexColors:true});
const clear=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.15,depthWrite:false});
export const kitteB1Shops=[
 [1,'だし茶漬け＋肉うどん えん'],[2,'中華そば 福味'],[3,'松戸富田麺絆'],
 [4,'みそらーめん ど・みそ'],[5,'鶏soba座銀'],[6,'かね田'],
 [7,'CRAFT&FARMERS'],[8,'鶏おでん 清水'],[9,'點心飲茶酒館 祥門'],[10,'本家あべや'],
 [11,'牛たん炭焼 利久'],[12,'THE BIFTEKI'],[13,'一夜干しと海鮮丼 できたて屋'],[14,'MEN’S TBC'],
 [18,'Tokyo City i CAFE'],[19,'ローソン']
];
const name=n=>kitteB1Shops.find(e=>e[0]===n)[1];
export const kitteB1Contains=(x,z,r=0)=>x-r>=-13.75&&z-r>=-11.75&&z+r<=12.2&&
 (x+r<=14.4||x+r<=17.35&&z-r>=5.15);
export function kitteB1(scene,block){
 const {panel,box,beam,quad,solid,finish}=facadeTools(scene,block,'KITTE 丸の内 B1F',0,0,0);
 const tile=surface('kitte-b1-paving',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#a9a59b');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const v=214+Math.floor(R()*7);
   r(i*64+1,j*64+1,62.3,62.3,'rgb('+v+','+(v-3)+','+(v-10)+')');r(i*64+2,j*64+2,60,1,'#fffefa62')
  }
  for(let j=0;j<6000;j++)r(R()*w,R()*h,1+R()*1.5,.8,'#786c5920')
 });
 const ceiling=surface('kitte-b1-soffit',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#dfded5');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)r(i*64+.6,j*64+.6,63,63,'#f3f1e6');
  for(let i=0;i<6;i++)r(12+i*84.4,230,58,3,'#aaa8a1')
 });
 const stone=surface('kitte-b1-wall',256,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#beb8ac');
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=128)r(x+.5,y+.6,63,127,'#e5e1d5');
  for(let j=0;j<2700;j++)r(R()*w,R()*h,2,.7,'#7465560f')
 },true);
 const plaque=(x,y,z,w,h,a,s,back='#343b3a',fg='#fffdfa')=>{
  const sign=surface('kitte-b1-sign-'+s,768,160,(g,W,L,r)=>{
   r(0,0,W,L,back);g.fillStyle=fg;g.font='600 86px "Noto Sans CJK JP","Yu Gothic", sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillText(s,W/2,L*.52,W-22)
  });
  panel(x,y,z,w,h,a,white,sign)
 };
 const floor=(a,b,l,r,y,c=white,m=tile)=>{
  if(b<=a||r<=l)return;
  quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],c,m,(b-a)/5,(r-l)/5)
 };
 const soffit=(a,b,l,r)=>{
  quad([a,3.23,l],[b,3.23,l],[b,3.23,r],[a,3.23,r],white,ceiling,(b-a)/5,(r-l)/5)
 };
 floor(-14.1,14.7,-12.1,13.6,0);
 floor(14.7,17.65,5.05,12.25,0);
 // The shared stair opening cuts through the soffit, so looking up from
 // B1 sees the same steps and handrails as looking down from 1F.
 const [a,b,l,r]=flightRect;
 soffit(-14.1,a,-12.1,12.25);soffit(b,14.7,-12.1,12.25);
 soffit(a,b,-12.1,l);soffit(a,b,r,12.25);soffit(14.7,17.65,5.05,12.25);
 // Soft, broad luminous tiles at the station vestibule, then downlights.
 for(let x=-13;x<14;x+=1.8)for(let z=-11;z<12;z+=2.5){
  if(x>a-.55&&x<b+.55&&z>l-.55&&z<r+.55)continue;
  if(z>3&&x>=1.7&&x<7.2){
   box(x,3.188,z,1.57,.036,2.3,0xfffcf0,lit)
  }else{
   box(x,3.16,z,.34,.047,.34,0xffffff,lit)
  }
 }
 function wall(x1,z1,x2,z2){
  const w=abs(x2-x1),d=abs(z2-z1),x=(x1+x2)/2,z=(z1+z2)/2;
  box(x,1.62,z,w||.13,3.24,d||.13,white,stone,1.32,3.24);
  box(x,.085,z,w||.16,.17,d||.16,0x94908a);
 }
 wall(-14, -12,-14,13.6);wall(14.6,-12,14.6,5.05);
 wall(14.6,5.05,17.65,5.05);wall(17.65,5.05,17.65,12.25);wall(14.6,12.25,17.65,12.25);
 for(const z of [6.3,9.2,11.3])box(16.1,3.17,z,.91,.055,.57,0xfffbeb,lit);
 wall(-14,-12,14.6,-12);
 // Front opening is an actual slot with clear jambs. The reciprocal scene
 // draws the outer connection; this room only extends a short vestibule.
 wall(-14,11.9,2.16,11.9);wall(6.44,11.9,14.6,11.9);
 for(const x of [2.08,6.52]){
  box(x,1.67,11.66,.14,3.34,.36,frame);
  box(x,1.15,11.61,.05,2.3,.53,0x92a5a6,clear)
 }
 box(4.3,2.88,11.65,4.30,.53,.47,0xd9d9d0);
 plaque(4.3,2.88,11.39,4.1,.47,PI,'東京駅　JR・丸ノ内線','#343b3a');
 plaque(4.3,2.88,11.91,4.1,.47,0,'KITTE 丸の内 B1','#343b3a');
 floor(2.14,6.46,11.84,13.6,.001);
 box(2.07,1.55,12.78,.13,3.1,1.75,pale);box(6.52,1.55,12.78,.13,3.1,1.75,pale);
 box(4.3,3.115,12.8,4.30,.12,1.75,pale);
 box(4.3,3.045,12.6,3.8,.035,1.1,cream,lit);
 // The station approach continues into an interior T-junction rather than
 // opening onto the blue background. Geometry is a short visual preview;
 // movement crosses at z=11.6 into the independently built station room.
 floor(2.14,6.46,13.59,17.7,.001);floor(-2.4,11,17.7,21.6,.001);
 wall(2.07,13.6,2.07,17.65);wall(6.52,13.6,6.52,17.65);
 wall(-2.4,21.6,11,21.6);wall(-2.4,17.7,2.07,17.7);
 wall(6.52,17.7,11,17.7);
 soffit(2.1,6.5,12.25,17.7);soffit(-2.4,11,17.7,21.6);
 for(const z of [14.35,16.15,19.4])box(4.3,3.17,z,3.1,.055,1.23,0xfffcee,lit);
 plaque(4.3,2.83,21.51,4.1,.49,PI,'丸の内地下南口・丸ノ内線','#343b3a');
 for(const x of [2.4,6.2])box(x,1.55,20.4,.42,3.1,.42,pale);
 // An angled façade spans the diagonal retail lane; no billboards or
 // full-photo textures. Each frontage has its own lintel and back wall.
 function shop(x,z,w,a,n,{back=2.05,bg='#4d4539',fg='#fff7e2',style='food'}={}){
  const nx=sin(a),nz=cos(a),tx=cos(a),tz=-sin(a);
  const p=(u,y,d)=>[x+tx*u+nx*d,y,z+tz*u+nz*d];
  const face=(u,y,d,W,L,col,mat)=>panel(...p(u,y,d),W,L,a,col,mat);
  const line=(u1,y1,d1,u2,y2,d2,width,col)=>beam(p(u1,y1,d1),p(u2,y2,d2),width,col);
  face(0,1.31,-back,w,2.65,style==='service'?0xd8d3c8:0x94826e);
  for(const t of [-1,1])quad(p(t*w/2,0,0),p(t*w/2,0,-back),p(t*w/2,3.2,-back),p(t*w/2,3.2,0),pale);
  face(0,2.98,.015,w,.45,0xc5c1b5);
  face(0,2.64,.028,w-.2,.65,style==='food'?0x514638:ink);
  plaque(...p(0,2.64,.064),w-.22,.56,a,name(n),bg,fg);
  line(-w/2,2.3,.05,w/2,2.3,.05,.054,frame);
  line(-w/2,2.27,-.11,w/2,2.27,-.11,.045,0xffefd2);
  for(const u of [-w/2+.06,w/2-.06])line(u,0,.055,u,2.31,.055,.12,frame);
  for(const u of [-w*.28,w*.28]){
   line(u,.04,-.02,u,2.3,-.02,.033,frame);
   face(u,1.14,.005,w*.44,2.2,0xc9d6d4,clear);
  }
  // Counter with stools and menu; B1 restaurant interiors are illustrative,
  // while the operator guide constrains the tenant name and number only.
  if(style==='food'){
   face(0,.54,-.66,w-.23,1.08,wood);
   quad(p(-w/2+.1,1.11,-.6),p(w/2-.1,1.11,-.6),p(w/2-.1,1.11,-1.15),p(-w/2+.1,1.11,-1.15),0xe0c194);
   for(let i=0;i<3;i++){
    const u=(i-1)*w*.29;
    face(u,1.74,-back+.04,w*.25,.44,i%2?0xe4dabc:0xd2c2a2);
    line(u,.33,-.29,u,.66,-.29,.06,ink);
    line(u-.20,.66,-.29,u+.20,.66,-.29,.27,ink);
    if(n>=2&&n<=6){
     const cloth=[0xece5d5,0xe9d6b6,0x45484a,0x7c3e34,0xe5dfcb][n-2];
     face(u,2.10,-.17,w*.275,.43,cloth)
    }
   }
   if(n>=2&&n<=6){
    const m=surface('kitte-b1-ramen-menu-'+n,192,384,(g,W,L,r)=>{
     r(0,0,W,L,'#292624');r(5,5,W-10,L-10,'#e5dabf');
     for(let j=0;j<3;j++){
      const Y=64+j*111;g.fillStyle='#74533c';g.beginPath();g.ellipse(96,Y,67,37,0,0,PI*2);g.fill();
      g.fillStyle='#d4b774';g.beginPath();g.ellipse(96,Y,58,30,0,0,PI*2);g.fill();
      for(let k=0;k<9;k++)r(72+k*6,Y-11+k%3*4,10,3,['#78593f','#c7794c','#6e805c'][k%3]);
      r(31,Y+44,130,4,'#5a5147')
     }
    });
    face(w*.39,1.31,.049,.43,.93,white,m)
   }
  }else{
   for(let j=0;j<3;j++){
    face(0,.8+j*.56,-back+.05,w-.16,.09,cream);
    for(let i=0;i<7;i++)face(((i+.5)/7-.5)*(w-.15),.62+j*.56,-back+.1,w*.105,.31,[0xcbb1a1,0xa5bdb4,0xbeb288,0x777c8a][(i+j)%4]);
   }
  }
  // Physical collision: each short interval has its own rearward block;
  // don't use a wide enclosing AABB on angled fronts.
  const count=Math.ceil(w/.24);
  for(let j=0;j<count;j++){
   const u=-w/2+w*(j+.5)/count;
   for(let d=-.15;d>-back-.07;d-=.23){
    const [X,,Z]=p(u,.4,d);
    solid(X,Z,.26,.26)
   }
  }
 }
 // Station-side left is the open glazed Tokyo City i reception with the
 // characteristic dark grid ceiling and a rounded white information desk
 // shown in operator and JNTO photos. Stop at its visual entrance for now.
 {
  const x=1.1,z=8.35,w=6.65,a=H;
  // Real front of Tokyo City i is open glazing, not a flat shop board.
  // Retain the reception's floor, dark ceiling and a rounded desk.
  box(-5.95,1.58,z,.16,3.16,w,0xbdb8ae);
  for(const d of [-1,1])box(-2.46,1.58,z+d*w/2,6.98,3.16,.15,0xd7d0c4);
  box(-2.47,.013,z,6.8,.026,w-.16,0xa89785);
  box(-2.45,2.97,z,6.89,.13,w-.12,0x474744);
  for(let j=0;j<6;j++){box(-4.9,2.82,z-2.6+j*1.02,.95,.065,.24,0xffedc7,lit)}
  box(-5.74,1.86,z-1.1,.13,1.05,1.9,0x243b53);
  for(let j=0;j<4;j++)box(-5.65,1.46+j*.21,z-1.1,.022,.025,1.67,0x9da9b4);

  box(.86,3.01,z,.32,.47,w,0xe5e3db);
  plaque(1.037,3.02,z,w-.3,.40,H,'Tokyo City i　ⓘ','#eee9db','#50395b');
  // Front left/right glazing, unobscured central bay; visible brochure racks.
  for(const d of [-1,1]){
   box(.97,1.37,z+d*2.61,.09,2.75,1.43,0xa2c4c1,clear);
   box(1.024,1.37,z+d*3.29,.11,2.75,.11,frame)
  }
  const D=[-2.0,z-.75],radius=1.35;
  for(let k=0;k<22;k++){
   const q1=-PI/2+k*PI/22,q2=-PI/2+(k+1)*PI/22,
      P=(q,y,R)=>[D[0]+R*cos(q),y,D[1]+R*sin(q)];
   quad(P(q2,.06,radius),P(q1,.06,radius),P(q1,1.04,radius),P(q2,1.04,radius),0xf1ece1);
   quad(P(q2,1.08,radius+.08),P(q1,1.08,radius+.08),P(q1,1.08,radius-.45),P(q2,1.08,radius-.45),0xe0cfb6);
  }
  for(const k of [-1,1]){
   box(-1.44,1.215,z-.75+k*.6,.16,.28,.36,0x585b59);
   box(-1.32,1.242,z-.75+k*.6,.018,.21,.29,0x99c3d5,lit)
  }
  for(let j=0;j<6;j++){
   box(-.54,.42+j*.21,z+2.55,.66,.07,1.1,0x695744);
   for(let k=0;k<5;k++)box(-.2,.53+j*.21,z+2.11+k*.21,.03,.15,.17,[0xede2c5,0xbcc7ce,0xe9c08e][(k+j)%3])
  }
  for(let j=0;j<13;j++)box(-2.8,2.93,z-3.05+j*.5,6,.04,.051,ink);
  for(let j=0;j<11;j++)box(-5+j*.55,2.927,z,.051,.04,6,ink);
  solid(-6.05,z,14.2,w);
 }
 shop(10.4,11.48,7.8,PI,19,{style:'service',bg:'#1378a6',fg:'#ffffff',back:.38});
 box(6.65,2.79,11.10,.13,.48,.56,0x177dae);
 plaque(6.573,2.79,11.10,.54,.44,-H,'L','#1378a6');
 // 18 lies in the diagonal wing on the way to the restaurant district.
 const A=[-12.5,-8.7],B=[-2.7,2.4],ang=Math.atan2(B[1]-A[1],A[0]-B[0]),n=hypot(B[0]-A[0],B[1]-A[1]);
 for(let j=0;j<5;j++){
  const t=(j+.5)/5,x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t;
  shop(x,z,n/5-.04,ang,2+j,{bg:['#775639','#3e3530','#343838','#413a32','#483529'][j]})
 }
 // Non-public space behind the diagonal. Leave the entire slanted lane
 // clear and connect to the main hall beside the café.
 for(let z=-11.75;z<4.9;z+=.27){
  const edge=A[0]+(B[0]-A[0])*Math.max(0,Math.min(1,(z-A[1])/(B[1]-A[1])))-.04;
  if(edge>-13.8)solid((edge-13.8)/2,z,edge+13.8,.28);
 }
 shop(-1.82,3.72,3.15,ang,18,{bg:'#574942'});
 shop(-12.7,-10.4,2.9,H,1,{bg:'#514a40',back:1.1});
 // A rectangular branch and triangular central island match the plan's
 // restaurant distribution: 13 and services beside the Tokyo Building end,
 // then 12–09 on a transverse face.
 for(const [i,x] of [[12,-4.1],[11,-.8],[10,2.5],[9,5.8]])shop(x,-8.65,3.19,0,i,{back:3.2});
 shop(-9.05,-10.91,3.55,0,13,{back:.87});
 shop(-5.01,-11.15,4.1,0,14,{style:'service',back:.58,bg:'#353d43'});
 shop(8.78,-2.6,3.75,-H,8,{back:3.3,bg:'#685137'});
 // Triangular 07 unit on the inner side of the diagonal passage.
 const C=[-4.4,-4.55],D=[2.35,1.15],E=[2.35,-4.55];
 for(let j=0;j<3;j++){
  const t=(j+.5)/3,x=C[0]+(D[0]-C[0])*t,z=C[1]+(D[1]-C[1])*t;
  const angled=Math.atan2(D[1]-C[1],C[0]-D[0])-PI;
  if(j===1){
   // Its single nameboard faces the ramen walk, not across the escalator.
   shop(x,z,hypot(D[0]-C[0],D[1]-C[1])/3,angled,7,{back:1.28,bg:'#e1c59b',fg:'#322b23'})
  }else{
   panel(x,1.59,z,hypot(D[0]-C[0],D[1]-C[1])/3,3.18,angled,0x987b61)
  }
 }
 for(let v=-4.55;v<=1.15;v+=.24){
  const edge=C[0]+(D[0]-C[0])*(v-C[1])/(D[1]-C[1]);
  if(E[0]>edge)solid((edge+E[0])/2,v,E[0]-edge,.25)
 }
 wall(C[0],C[1],E[0],E[1]);wall(D[0],D[1],E[0],E[1]);
 // Main vertical circulation bank is visible, while the east-west B1/F1
 // flight is the only modelled vertical path at this time.
 for(const side of [-1,1]){
  const x=6.25+side*.48;
  for(let j=0;j<19;j++)box(x,.08+j*.145,.85-j*.24,.88,.21,.245,0x777d7c);
  beam([x-.44,.92,1.25],[x-.44,3.63,-3.47],.10,ink);
  beam([x+.44,.92,1.25],[x+.44,3.63,-3.47],.10,ink)
 }
 solid(6.25,-1.18,2.10,5.0);
 box(6.25,.91,1.42,2.16,.13,.1,frame);
 // Direction signs only for routes that can actually be followed here.
 plaque(4.45,2.95,4.9,3.1,.48,0,'← ラーメン激戦区','#343b3a');
 plaque(4.45,2.95,4.88,3.1,.48,PI,'東京駅　↑','#343b3a');
 plaque(15.95,2.53,11.99,2.65,.43,PI,'1F エスカレーター','#333c3c');
 plaque(17.55,2.49,8.78,2.65,.43,-H,'東京駅・B1 通路　→','#333c3c');
 // Continuous stainless tactile lines along the station-side hall.
 for(let i=-1;i<=1;i++){
  box(4.3+.085*i,.013,7.8,.04,.009,7.12,0x969995);
  box(4.3+.085*i,.013,3.26,.04,.009,1.86,0x969995)
 }
 // Compact pillar by service wall; no pillar within the two circulation
 // branches or the stair landing.
 for(const z of [-7.1,3.18]){box(11.8,1.62,z,.53,3.25,.53,pale);solid(11.8,z,.53,.53)}
 finish();
 buildKitteFlight(scene,block,true)
}
