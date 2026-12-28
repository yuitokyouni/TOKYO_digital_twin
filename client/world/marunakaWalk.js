// Street furniture is deliberately one-sided. The continuous pale stripe
// follows the shop side and stays clear of the terrace and garden seating.
import {DoubleSide} from '../lib/three.js';
const W=0xffffff,iron=0x202627,{PI,cos,sin}=Math;
export const walkPosts=[[-49.34,4.44,5.93,7.42],[48.21,2.72,4.49,6.12]];
export const walkTrees=[[1.03,-15.8],[-.54,-1.35],[.02,24.24]];
export function marunakaWalk(k,{north:N,south:S}){
 const {surface,paving,box,lathe,beam,panel,solid,shade,opal}=k;
 const pavingTile=(key,tint,cols,rows)=>surface('mn-walk-'+key,512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#807873');
  const a=w/cols,b=h/rows;
  for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
   const offset=i*a+(j%2)*a/2,y=j*b;
   const v=R()*14-6;r(offset+1,y+1,a-1.9,b-1.8,'rgb('+tint.map(c=>Math.floor(c+v)).join(',')+')');
   r(offset+1,y+1,a-1.7,1.2,'#fffaef77');
  }
  for(let i=0;i<13000;i++)r(R()*w,R()*h,1+R()*2,1+R()*2,R()<.6?'#4143451c':'#ffffe727')
 },true);
 const ivory=pavingTile('light',[210,205,197],7,12),russet=pavingTile('clay',[174,125,104],10,19);
 paving(-4.36,N,10.85,S,.184,W,ivory,3.8,3.8);
 paving(-4.36,N,2.48,S,.189,W,russet,3.6,3.6);
 for(const x of [2.51,2.93])box(x,.194,0,.051,.009,S-N,0x47413b);
 // Circular stone insets, three dark bollards and a varying kerb line.
 const medallion=surface('mn-walk-medallion',384,384,(g,w,h,r,R)=>{
  g.save();g.translate(w/2,h/2);
  for(let j=0;j<7;j++)for(let i=0,n=6*(j+1);i<n;i++){
   const t=(i+j*.5)*PI*2/n;
   g.beginPath();g.arc(0,0,(j+1)*27,t,t+2*PI/n);g.arc(0,0,j*27,t+2*PI/n,t,true);g.closePath();
   const v=110+Math.floor(65*R());g.fillStyle='rgb('+v+','+(v+1)+','+(v+2)+')';g.fill();
   g.strokeStyle='#787471';g.lineWidth=1.6;g.stroke()
  }
  g.restore()
 });
 medallion.alphaTest=.44;
 for(const [z,...xs] of walkPosts){
  const u=xs[1],zz=z+Math.sign(z)*1.64;
  paving(u-.89,zz-.89,u+.89,zz+.89,.203,W,medallion,1.78,1.78);
  for(const x of xs){
   shade(x,z,.77,.77,.212);
   lathe(x,z,[[.18,.097],[.25,.105,iron],[.29,.081,iron],[.84,.074,iron],[.855,.083,0xb6ada0],[.896,.077,iron],[.94,.046,iron],[1,.065,iron],[1.05,.041,0x373a38],[1.06,0,iron]],10);
   solid(x,z,.196,.196)
  }
 }
 for(const [x,z] of [[1.65,-45],[1.37,-36.3],[1.46,-24.48],[1.56,-9.67],[.68,7.5],[.83,20.1],[.81,33],[.81,43.3]]){
  solid(x,z,.48,.48);shade(x,z,1.6,1.42);
  lathe(x,z,[[.183,.294],[.28,.282,iron],[.34,.192,0x343b39],[.98,.144,iron],[1.1,.093,iron],[1.14,.12,0x505455],[1.22,.08,iron],[3.87,.052,iron],[3.98,.125,iron],[4.09,.21,iron],[4.27,.284,W,opal],[4.45,.248,W,opal],[4.54,.31,iron],[4.65,.22,iron],[4.76,.08,0x454942],[4.82,.056,iron],[4.91,0,iron]],10);
  for(let j=0;j<4;j++){
   const a=j*PI/2,b=a+PI/2;
   const p=(t,r,h)=>[x+cos(t)*r,h,z+sin(t)*r];
   beam(p(a,.2,4.07),p(a,.31,4.54),.029,iron);
   beam(p(a,.3,4.28),p(b,.3,4.28),.03,iron)
  }
 }
 const info=surface('mn-directory',256,768,(g,w,h,r)=>{
  r(0,0,w,h,'#636866');g.fillStyle='#e7e4de';g.font='bold 31px sans-serif';g.fillText('丸仲 WALK',24,61);
  for(let j=0;j<6;j++){
   r(24,100+j*100,208,88,['#e6e7e4','#464143','#792626','#353330','#d5d2c4','#343538'][j]);
   r(35,112+j*100,59,59,['#777973','#b98d62','#debb78','#92736f','#66685e','#a56148'][j]);
   for(let i=0;i<4;i++)r(107,117+j*100+i*14,85-i*9,5,j%4?'#f0eadd':'#4c4545')
  }
 });
 box(-2.73,1.56,47.91,.939,2.78,.18,0x545852);
 panel(-2.73,1.56,48.012,.885,2.69,0,W,info);solid(-2.73,47.91,.94,.2);
 // Enclosed span over the southern end. The photo fixes the side and
 // general profile, not the exact height or the position of the abutments.
 const z=32.3,x=2.55;
 box(x,17.99,z,13.6,.7,3.66,0x59616a);
 box(x,18.99,z,13.6,1.34,3.6,0x83919e);
 for(const s of [-1,1]){
  for(let i=0;i<13;i++){
   const u=-3.65+i*1.03;
   box(u,19.65,z+s*1.748,.97,.78,.112,0x8296a2);
   box(u+.5,19.63,z+s*1.81,.058,.87,.14,0xb0b9bf)
  }
  for(const y of [17.7,18.31,19.24,20.09])box(x,y,z+s*1.83,13.6,.105,.142,y<18?0x3a404b:0xb4babe);
 }
 box(x,20.12,z,13.6,.16,3.93,0x9da6b1);
 for(let i=0;i<9;i++)box(-3.53+1.51*i,17.61,z,.116,.128,3.7,0x3d4149);
 shade(x,z,16.54,9.36);
 gardens(k);terrace(k)
}

// Layer a few cutout sprays over dark soil. This keeps even the low planting
// legible at eye height without a mesh or a draw call for each individual leaf.
function gardens({surface,panel,box,beam,quad,lathe,solid,shade,opal}){
 const leaf=surface('mn-foliage',384,320,(g,w,h,r,R)=>{
  for(let j=0;j<1500;j++){
   const a=R()*2*PI,t=Math.sqrt(R()),x=w*(.5+.47*t*cos(a)),y=h*(.5+.47*t*sin(a));
   g.beginPath();g.ellipse(x,y,2+R()*10,2+R()*5,a+R()*2,0,2*PI);
   const i=Math.min(5,Math.floor(3-3*y/h+3*R()));
   g.fillStyle=['#243d27','#304826','#40592c','#597332','#729140','#9ba752'][i];g.fill()
  }
 });
 leaf.alphaTest=.39;leaf.side=DoubleSide;
 function spray(x,y,z,w,h,t){
  for(let j=0;j<3;j++)panel(x,y,z,w,h,t+PI*j/3,j===1?0xdce5c5:W,leaf)
 }
 function bed(a,b,c,d,h){
  const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2;
  box(x,.284,z,w,.24,l,0x938e82);box(x,.413,z,w-.22,.03,l-.22,0x494934);
  solid(x,z,w,l);
  for(let i=0;i<Math.ceil(l/.52);i++)for(let j=0;j<Math.ceil(w/.6);j++){
   const t=i*8+j*5,v=h*(.95+.21*sin(t));
   spray(a+.29+j*.55,.388+v*.42,c+.25+i*.5,.81,v,t)
  }
 }
 bed(-3.88,-.28,40.23,49.95,.56);
 bed(-.31,1,-50.48,-40.46,.51);
 bed(-7.8,-2.8,-51.85,-50.83,.61);
 bed(-1.03,1.91,-19.4,-13.31,.45);
 bed(-3.08,1.02,22.67,27.18,.44);
 bed(-2.38,.11,-6.63,4.26,.63);
 for(const [x,z] of walkTrees){
  shade(x,z,6.4,7.31);
  beam([x,.23,z],[x+.09,3.54,z-.21],.138,0x554436);
  for(let i=0;i<11;i++){
   const a=i*2.4,r=.54+i*.106,y=6.38-i*.289,u=x+cos(a)*r,v=z+sin(a)*r;
   beam([x+.065,1.62+(y-3)*.57,z-.15],[u,y,v],.07,0x5b4c39);
   spray(u,y,v,2.42,2.04+.27*sin(i),a)
  }
 }
 // Curved timber seating at the pocket garden, facing the restaurant.
 const arc=(i,r,y)=>[-5.05+r*cos(i*.078),y,-1.31+r*sin(i*.078)];
 for(let i=-9;i<9;i++){
  for(let j=0;j<5;j++){
   const r=6.01+j*.105;
   quad(arc(i,r,.662),arc(i+1,r,.662),arc(i+1,r+.094,.662),arc(i,r+.094,.662),j%2?0x986647:0xab7956)
  }
  const [x,,z]=arc(i+.5,6.26,.5);
  solid(x,z,.67,.54);
  quad(arc(i,6.53,.66),arc(i+1,6.53,.66),arc(i+1,6.53,.45),arc(i,6.53,.45),0x76462f);
  if(i%2===0)beam(arc(i,6.27,.19),arc(i,6.27,.62),.21,iron);
  if(i%3===0)shade(x,z,1.78,2.61)
 }
 for(const [x,z] of [[.34,-5.83],[.29,3.29],[-2.78,42.78],[.41,-48.87]]){
  lathe(x,z,[[.36,.049],[.95,.045,iron],[1,.13,W,opal],[1.13,.17,W,opal],[1.25,.11,W,opal],[1.28,0,W,opal]],8)
 }
}

function terrace({surface,paving,door,box,lathe,beam,solid,shade}){
 const wood=surface('mn-deck',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#453931');
  for(let j=0;j<16;j++){
   const b=j*16;r(0,b,w,14,['#846045','#815945','#79533d'][j%3]);
   for(let i=0;i<56;i++)r(w*R(),b+14*R(),3+R()*56,.8,R()<.5?'#472e204d':'#e7a67b26')
  }
 },true);
 paving(6.46,-9.03,10.85,17.12,.225,W,wood,3,2.2);
 box(6.47,.213,4.04,.069,.056,26.15,0x655246);
 door(10.63,4.06,-PI/2,2.82,3.13);
 for(const z of [-6.53,-2.56,1.04,7.18,11.1,15.02]){
  const x=8.44+.24*cos(z);
  shade(x,z,3.33,3.37,.237);
  lathe(x,z,[[.225,.32],[.277,.26,iron],[.299,.06,iron],[.951,.06,iron],[.952,.5,iron],[1,.5,0x483325],[1,0,0xb88a63]],12);
  solid(x,z,1.16,2.12);
  for(const s of [-1,1]){
   const p=(u,y,v)=>[x+s*u,y,z+s*(.79+v)];
   for(const a of [-.207,.207]){
    beam(p(a,.235,-.25),p(a,.695,-.164),.042,iron);
    beam(p(a,.235,.21),p(a,1.125,.24),.042,iron)
   }
   for(let i=0;i<4;i++)box(...p(0,.704,i*.11-.16),.498,.048,.091,0xae714d);
   for(let i=0;i<3;i++)box(...p(0,.916+i*.103,.227),.51,.082,.048,0xa06b43)
  }
 }
 for(const [a,b] of [[-8.67,2.55],[5.62,16.77]]){
  for(let i=0;i<=7;i++)box(6.68,.654,a+(b-a)*i/7,.05,.87,.05,iron);
  for(const y of [.58,1.087])beam([6.68,y,a],[6.68,y,b],.044,iron);
  solid(6.68,(a+b)/2,.06,b-a)
 }
}
