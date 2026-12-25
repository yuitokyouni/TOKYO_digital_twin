// Marunouchi Eiraku, southwest at Nakadori and Eiraku-koji. Local +x is
// along the lane, +z towards MUTB. PLATEAU fixes the footprint and roof.
// The design team's sections place the canopy at 31 m. Planting, shop bays
// and column diameters are visual estimates, not surveyed dimensions.
// https://www.mjd.co.jp/projects/28238
// https://www.biz-lixil.com/case/pdf/off_ke1206.pdf
import * as T from '../lib/three.js';
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
import {eirakuShops} from './eirakuShops.js';
import {eirakuTower} from './eirakuTower.js';

export const eirakuId='bldg_32ba8db3-4a5a-4eab-9b6a-a095bcdd165b';
const {sin,cos,PI}=Math,white=0xffffff,soffit=0x292932,rim=0x646975,ash=0xb8b7b1;
function finishes(){
 const granite=surface('eiraku-dressed-stone',256,192,(g,w,h,r,R)=>{
  r(0,0,w,h,'#e6e4e0');
  for(let i=0;i<7800;i++)r(R()*w,R()*h,1+R(),2,R()<.5?'#372e2c1e':'#fffbeb40');
  r(0,0,2,h,'#87867e');r(0,0,w,1.8,'#959491');r(3,0,2,h,'#faf9ee')
 },true);
 const curtain=surface('eiraku-galleria',512,384,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#16232c','#375461','#52757f','#24333b','#354043'].forEach((c,i)=>grad.addColorStop([0,.38,.67,.72,1][i],c));
  r(0,0,w,h,grad);
  for(let j=0;j<8;j++){
   const x=64*j;
   r(x,0,64,h,R()<.5?'#162e3b44':'#cce5ea14');
   if(j%3)r(x+5,226,52,2,'#fff1c197');
   r(x,0,3,h,'#141b21');r(x+3,0,1.5,h,'#b3c7c7');
   for(let i=0;i<18;i++)r(x,278+i*6,64,2,'#131920');
   for(const y of [4,104,266])r(x,y,64,3,'#101921')
  }
 });
 const entry=surface('eiraku-retail',512,256,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#222226','#927056','#473528','#1b191a'].forEach((c,i)=>grad.addColorStop(i/3,c));r(0,0,w,h,grad);
  for(let j=0;j<8;j++){
   const x=64*j;
   for(let y of [75,134,191]){
    for(let i=0;i<6;i++){
     const height=5+R()*20;
     r(x+6+i*9,y-height,7,height,['#f1ddba','#c3a580','#524033','#745543'][R()*4|0])
    }
    r(x,y,64,5,'#201d1b');r(x,y+6,64,1,'#ffe8ad')
   }
   r(x,0,64,h,j%3?'#28445469':'#678d943e');
   r(x+15,23,34,2,'#fff2cc');r(x,0,3,h,'#161d20');r(x+3,0,1,h,'#829595')
  }
 });
 const rail=surface('eiraku-rail',128,128,(g,w,h,r)=>{
  r(0,0,w,h,'#6c9fac');r(0,0,2,h,'#ccdbe3');r(0,12,w,2,'#d4eaee')
 });
 rail.transparent=true;rail.opacity=.39;rail.depthWrite=false;rail.side=T.DoubleSide;
 const ivy=surface('eiraku-climbing-green',384,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#182e1d');
  for(let i=0;i<6200;i++){
   const x=R()*w,y=R()*h,k=R()*2.2+.6*sin(x*.094)+.43*cos(y*.05)+.62*(1-y/h);
   g.fillStyle=['#1b3520','#22402b','#34552c','#506b34','#779142','#94a458'][Math.max(0,Math.min(5,Math.floor(1.5*k)))];
   g.beginPath();g.ellipse(x,y,2+R()*5,1.8+R()*2.1,R()*PI,0,PI*2);g.fill()
  }
 },true);
 return {curtain,granite,entry,rail,ivy,plants:leaves(surface)}
}

// Section coordinates (a,y,d) measure along the facade, up, and outward.
function wall({box,panel},x,z,u,v){
 const at=(a,y,d)=>[x+a*u+d*v,y,z-a*v+d*u];
 const slab=(a,y,d,w,h,e,c,m,...uv)=>box(...at(a,y,d),u?w:e,h,u?e:w,c,m,...uv);
 const face=(a,y,d,w,h,c,m,...uv)=>panel(...at(a,y,d),w,h,Math.atan2(v,u),c,m,...uv);
 return {slab,face,at}
}

function greenCorner(kit,mat){
 const {box,beam,panel}=kit,{curtain,rail,plants,ivy,granite}=mat;
 const {lathe}=frontage(kit,surface);
 // West and south fold around the same corner. The ivy edge steps back
 // from the first parapet, with a usable terrace behind the glass.
 for(const [west,len] of [[true,66.2],[false,31.17]]){
  const {face,slab,at}=west?wall(kit,0,-len,0,-1):wall(kit,0,0,1,0);
  const span=len-1.65,edge=west?span:1.65,mid=west?span/2:len-span/2;
  slab(len/2,5.52,-.97,len,1.28,2.22,0x717576,granite,1.7,1.28);
  for(const y of [4.91,6.14])slab(len/2,y,.05,len+.1,.097,.42,soffit);
  slab(mid,6.54,-1.74,span,.79,1.25,0x212427);
  slab(mid,9.84,-2.74,span,.35,2.66,soffit);
  slab(mid,9.97,-1.41,span,.11,.16,rim);
  // Visible horizontal terracotta blades behind the rail and the bamboo.
  const garden=west?21:23,center=west?edge-garden/2:edge+garden/2;
  slab(center,8.27,-2.32,garden,3.06,.32,0x11171b);
  for(let j=0;j<14;j++)slab(center,6.94+j*.208,-2.03,garden,.056,.32,0x4b5058);
  face(mid,7.56,-1.18,span,1.42,white,rail,span/1.48,1);
  for(const y of [6.92,7.36,7.77,8.27])slab(mid,y,-1.15,span,.042,.054,0xb4bbbc);
  for(let a=.12;a<span;a+=2.93)slab(mid-span/2+a,7.56,-1.15,.043,1.44,.06,0x999f9f);
  for(let a=.36;a<len;a+=.69)face(a,6.24+.08*sin(a*19),-.31,1.2,.83,0xc3ce94,plants,.49,.49,.005,.505);
  slab(center,11.12,-1.95,garden,2.18,.62,white,ivy,3.48,2.18);
  for(let i=0;i<garden;i++){
   const a=center-garden/2+i+.5;
   face(a,11.19+.31*cos(i*8),-1.58,1.77,2.63,0xadc488,plants,.49,.49,.005,.505);
   face(a,10.29+.11*sin(i*2),-1.55,1.43,1.04,0x879e73,plants,.49,.49,.005,.505);
   const h=2.32+1.24*cos(i*9.26);
   for(const j of [-.23,.18]){
    const t=a+j,y=12.15+h*.46,d=-2.29+.21*sin(i*3);
    beam(at(t,11.8,d),at(t+.23*j,y+h*.5,d),.043,0xa3af6d);
    face(t,y+.53,d,1.27,h+.43,0xb6ca82,plants,.49,.49,.505,.005)
   }
  }
  for(const y of [12.35,12.77,13.13])slab(center,y,-1.72,garden,.04,.05,ash);
  for(let a=0;a<garden;a+=1.75)slab(center-garden/2+a,12.62,-1.72,.043,1.11,.05,ash);
  if(west)for(const a of [len-5.93,len-14.5]){
   for(const k of [-.34,.34])slab(a+k,11.72,-1.29,.048,3.37,.051,0xbcc5cb);
   for(let j=0;j<10;j++)slab(a,10.17+.35*j,-1.29,.71,.039,.054,0xbcc5cb)
  }
  const w=len-3.7,m=west?w/2:len-w/2;
  face(m,18.22,-3.7,w,24.16,white,curtain,w/11,2.96);
  for(let i=0;i<=w;i+=1.64)slab(m-w/2+i,16.75,-3.58,.081,19.43,.15,0x899ba0);
  for(let i=0;i<=w;i+=8.2)slab(m-w/2+i,18.12,-3.35,.88,24.02,.61,ash,granite,1.14,2.21);
  if(west){
   slab(len-15.5,18.2,-3.01,16.55,5.32,.28,0xb1a290,granite,1.66,2.66);
   for(let j=0;j<9;j++)slab(len-15.5,13.36+.22*j,-2.67,16.55,.064,.56,0x35363d)
  }
  slab(m,26.9,-3.09,w,6.88,.49,0x21242b);
  for(let j=0;j<5;j++)slab(m,24.14+j*1.21,-2.8,w,.085,.18,0x37353a)
 }
 // Slender trunks and offset crowns on the return of the second-floor deck.
 for(const z of [-24,-29,-35,-40,-48,-59]){
  beam([1.27,6.05,z],[1.19,10.3,z+.16],.14,0x695240);
  for(let j=0;j<4;j++){
   const x=1.13+.63*sin(j*4+z),t=z+1.31*cos(j*2),y=10.56+sin(j*2+z);
   beam([1.19,8.43,z],[x,y,t],.077,0x66513f);
   panel(x,y+.86,t,3.79,4.81,j*1.2,0xc9d09c,plants,.49,.49,.505,.005)
  }
 }
 // Fluted metal column jackets in front of the recessed planting.
 for(let i=0;i<8;i++){
  const z=-2.97-8.53*i;
  lathe(.66,z,[[6,.68],[6.64,.68,0xb9babb],[6.71,.587,0x888993],[29.74,.587,0xb9babd],[29.91,.704,0x83848b],[30.22,.704,ash]],16);
  for(let j=0;j<16;j++){
   const a=j*PI/8;
   box(.66+.59*sin(a),18.25,z+.59*cos(a),.057,23.09,.057,j%2?0x8e929a:0xe2e0d9)
  }
  for(let j=0;j<5;j++)lathe(.66,z,[[8.15+j*4.86,.604],[8.187+j*4.86,.604,0x5d6069]],16)
 }
}

function podium(kit,mat){
 const {box}=kit,{granite,entry,curtain}=mat;
 // Keep the two southern wall alignments and the northwest notch. The
 // southwest shop windows have their own interiors, not a second skin.
 for(const [x,z,u,v,len,upper] of [
  [0,-66.2,0,-1,58.2,false],[24,0,1,0,7.17,false],
  [31.17,0,0,-1,5.31,true],[31.17,5.31,1,0,50.4,true],
  [81.57,5.31,0,1,83,true],[81.57,-77.69,-1,0,74.25,true],
  [7.32,-77.69,0,-1,11.49,true],[7.32,-66.2,-1,0,7.32,true]
 ]){
  const {slab,face}=wall(kit,x,z,u,v),m=len/2,n=Math.ceil(len/7.5);
  // The first return at the end of the cafe is a stone-clad pier with a
  // vertical slot of glazing. The public lane continues on its right.
  if(x===31.17&&z===0){
   slab(1.82,15.68,0,3.64,31.36,.15,0xccbaab,granite,1.21,1.72);
   face(4.05,15.68,-.045,.88,31.36,0x89959f,curtain,.088,4);
   slab(4.89,15.68,0,.86,31.36,.15,0xccbaab,granite,1.21,1.72);
   continue
  }
  const shops=!upper&&u===0;
  face(m,2.51,0,len,4.98,shops?0xe0dfdc:0x949da4,shops?entry:curtain,len/9.5,1);
  for(const y of [.29,3.51,4.86])slab(m,y,.034,len,y===.29?.58:.143,.14,soffit);
  for(let i=0;i<=n;i++){
   const a=.31+(len-.62)*i/n;
   slab(a,2.45,.01,.62,4.9,.42,ash,granite,1.3,1.22);
   if(i)slab(a-len/(2*n),2.46,.063,.095,4.9,.145,0x24252b)
  }
  if(!upper)continue;
  face(m,18.08,0,len,26.4,0xbfc7ca,curtain,len/12,5);
  for(let i=0;i<=n;i++)slab(.42+(len-.84)*i/n,18.15,.12,.8,26.1,.46,ash,granite,1.8,1.62);
  for(let i=0;i<=5;i++)slab(m,5.49+i*5.038,.17,len,.96,.54,0xbab6ab,granite,1.66,.96);
 }
 // Close the inner return above the glass corner.
 box(31.23,18.07,-1.83,.2,25.98,3.7,ash,granite,1.83,2.16);
 box(2,18.07,-66.14,4,25.98,.19,ash,granite,1.99,2.16);
 box(15.59,5.44,-33.1,31.18,1.02,66.2,0x45474d);
 box(44.44,30.82,-40.695,74.25,1.12,73.99,soffit);
 box(56.37,30.82,.805,50.4,1.12,9.01,soffit);
 box(5.53,30.82,-34.97,3.65,1.12,62.47,soffit);
 // Open slots between the beams keep the silver columns silhouetted
 // against daylight. A second narrow metal lip traces the outer eave.
 for(let i=0;i<=15;i++)box(2.79,30.63,-1.16-i*4.27,6.83,1.25,.42,soffit);
 box(.03,30.62,-32.12,3.57,1.51,68.27,soffit);
 box(15.97,30.63,.36,28.32,1.5,3.48,soffit);
 for(let i=0;i<6;i++)box(2.26+i*4.85,30.62,-2.58,.45,1.44,2.65,soffit);
 for(const [y,w,h,c] of [[29.88,1.71,.12,rim],[30.09,1.81,.14,0x40404b],[31.13,1.94,.15,rim],[31.34,2.02,.086,0x989aa2]]){
  box(-w,y,(-66.25+w)/2,.16,h,66.25+w,c);
  box((31.17-w)/2,y,w,31.17+w,h,.16,c)
 }
 box(15.45,30.64,1.65,31.55,1.43,.56,soffit);
 box(30.72,30.74,-1.35,1.02,1.28,5.53,soffit);
}

function passage(kit,{granite,ivy,plants}){
 const {box,solid,quad,panel,beam}=kit,{lathe}=frontage(kit,surface);
 const shade=shadows(surface);
 const shadow=(x,z,a,b)=>quad([x-a,.012,z+b],[x+a,.012,z+b],[x+a,.012,z-b],[x-a,.012,z-b],white,shade);
 // Low, domed stainless posts across the lane mouth. Each has its own
 // narrow collision, so the spaces between them stay passable.
 for(const z of [1.53,3.63,5.73,7.83]){
  const x=.08;
  lathe(x,z,[[0,.165],[.2,.165,0x565c60],[.23,.152,0x979fa1],[.68,.152,0xbbc0bf],
   [.71,.157,0x565955],[.774,.149,0xc7ccc9],[.838,.119,0xe7e7e0],[.883,.063,0x96989b],[.893,0,white]],12);
  for(const t of [0,1.7,3.59,4.12])panel(x+.153*sin(t),.46,z+.153*cos(t),.031,.438,t,0xf7faf9);
  solid(x,z,.304,.304);shadow(x,z,.45,.46)
 }
 // Leaf-covered arch in the planting pocket to the east. Its shape is
 // visible in the user's lane photo and the LIXIL eastward view. Its
 // name and exact position are unconfirmed. Do not put it across the path.
 const {slab}=frontage(kit,surface);
 slab(50.3,.26,6.56,9.83,.52,2.44,1.19,0xbab7ae,granite,1.27,5);
 slab(50.3,.51,6.56,9.91,.17,2.49,1.21,0xd9d8d2,granite,1.27,5);
 slab(50.3,.59,6.56,9.36,.05,2.03,.96,0x344128);
 solid(50.3,6.56,9.82,2.39);
 const flowers=surface('eiraku-blossoms',128,128,(g,w,h,r,R)=>{
  for(let i=0;i<124;i++){
   const a=R()*2*PI,d=53*Math.sqrt(R());
   g.fillStyle=['#e7e7d0','#b4bb92','#f7f9de','#d0d6b7','#829755'][i%5];
   g.beginPath();g.arc(w/2+sin(a)*d,h/2+cos(a)*d,2+R()*5,0,2*PI);g.fill()
  }
 },true);
 flowers.alphaTest=.5;flowers.side=T.DoubleSide;
 const stems=[[.59,-1.03],[1.43,-1.03]];
 for(let j=0;j<=14;j++)stems.push([2.68+1.16*sin(j*PI/14),-1.03*cos(j*PI/14)]);
 stems.push([1.43,1.03],[.59,1.03]);
 let last;
 for(const [y,t] of stems){
  const p=[50.3+t*.6,y,6.56+t*.8];
  if(last)beam(last,p,.28,0x394a32);
  last=p;
  for(let j=0;j<3;j++){
   const a=j*PI/3;
   panel(...p,.73+.14*sin(7*y),y<2.8?1.43:.78,a,0x89a369,plants,.49,.49,.005,.505)
  }
  if(y>1.43)for(let i=0;i<3;i++){
   const a=i*2.094;
   panel(p[0]+.235*sin(a),y+.054*i,p[2]+.235*cos(a),.49,.54,a,white,flowers)
  }
 }
 for(let i=0;i<19;i++){
  const x=46+.48*i;
  panel(x,.96,6.63+.49*cos(i*3),1.84,1.27,.63*sin(i*2),0xb6be85,plants,.49,.49,.005,.505);
  panel(x,1.28+.11*cos(i),6.53+.47*sin(i),.54,.39,i*1.37,white,flowers)
 }
 // The paved inset breaks up the long run of grey stone in front of the
 // bistro. All the public walking surfaces in the lane stay at lot level.
 const mosaic=surface('eiraku-mosaic',384,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#8a8480');
  for(let i=0;i<12;i++)for(let j=0;j<8;j++)
   r(i*32,j*32,31,31,['#9f928b','#c3bdb8','#b5aeab','#a9a3a0','#bcb3ad','#bbb6b4'][R()*6|0])
 },true);
 quad([4,.001,8],[9.84,.001,8],[9.84,.001,0],[4,.001,0],white,mosaic,2.1,4.33);
 // Ivy screen below a long dark cap on the bank side, followed by a
 // lower curved kerb around the terracotta exhaust louvres.
 box(5.79,.257,9.96,9.96,.514,4.13,0x948e82,granite,1.46,.54);
 box(5.78,1.676,10.15,9.84,2.36,3.09,0x617662,ivy,2.94,2.36);
 box(5.79,3.19,9.99,10.24,.149,4.02,0x302e2a);
 box(5.79,3.11,9.99,10.36,.057,4.18,0x605c52);
 for(const x of [1.26,10.45])box(x,1.79,10.52,.28,2.72,3.02,0x312e2b);
 solid(5.79,9.96,9.96,4.13);
 shadow(5.75,9.55,7.53,4.69);
 // Grass at the foot, trailing ivy above, and a lighter strip in between.
 for(let i=0;i<25;i++){
  const x=1.24+i*.376;
  panel(x,.61,8.24+.08*cos(7*i),1.32,.9,PI,0x798d73,plants,.49,.49,.005,.005);
  panel(x,2.23+.13*sin(i),8.59,1.59,1.38,PI,0x81936c,plants,.49,.49,.005,.505);
  if(i%4!==2)panel(x,1.65+.32*cos(i*1.6),8.39,1.24,1.44,PI+.42*sin(i),0x566f52,plants,.49,.49,.005,.505);
  if(i%5===1)panel(x,1.69,8.31,1.24,1.54,PI,0x677653,plants,.49,.49,.005,.005)
 }
 for(let i=0;i<8;i++)panel(.84,1.65,8.58+i*.39,1.55,2.16,-PI/2,0x849c77,plants,.49,.49,.005,.505);
 const curve=x=>8.38+.46*cos((x-11)*.295)+1.74*Math.min(1,Math.max(0,(x-23)/8));
 const end=43;
 for(let i=11;i<end;i++){
  const z=curve(i),t=curve(i+1),d=12.48-(z+t)/2;
  // One-metre courses follow the arc instead of blocking the whole curve
  // with a single rectangle. The path pinches near the projecting return.
  for(const [y,h,c] of [[0,.35,0x64615c],[.35,.225,0xd5d0c8]]){
   quad([i+1,y,t],[i,y,z],[i,y+h,z],[i+1,y+h,t],c,granite,.92,.82);
   quad([i,y+h,z+.48],[i+1,y+h,t+.48],[i+1,y+h,t],[i,y+h,z],c)
  }
  quad([i,.495,12.48],[i+1,.495,12.48],[i+1,.495,t+.44],[i,.495,z+.44],0x303829);
  solid(i+.5,12.48-d/2,1,d);
  for(const k of [.14,.58]){
   panel(i+k,.96+.18*sin(i*8),z+.62,1.721,1.58,PI-.29+k,0x94a87c,plants,.49,.49,.005,.505);
   panel(i+k,.74,z+.49,1.58,.85,PI,0x95a882,plants,.49,.49,.005,.005)
  }
 }
 for(const [x,z] of [[11,curve(11)],[end,curve(end)]])box(x,.283,(12.48+z)/2,.17,.566,12.48-z,ash,granite,1.02,.56);
 box(20.74,.94,11.39,15.7,1.86,1.94,0xb7aca1,granite,1.73,1.28);
 box(20.74,2.33,11.32,15.42,1.33,1.67,0x392c22);
 for(let j=0;j<8;j++)box(20.74,1.79+.157*j,11.29,15.79,.104,2.08,0x90684b);
 box(20.74,2.98,11.27,15.89,.096,2.11,0x503e33);
 for(const [x,z,h] of [[12.45,9.4,5.13],[15.74,9.4,5.82],[19.82,8.93,5.33],[24.11,8.91,5.51],[30,11.25,5.36],[40,11.42,6]]){
  for(let i=0;i<6;i++){
   const a=2.45*i,b=x+1.19*cos(a),d=z+.95*sin(a),y=h+.88*sin(i*1.9);
   beam([x,.49,z],[x+.44*cos(a),y*.59,z+.4*sin(a)],.079,0x59483c);
   beam([x+.44*cos(a),y*.59,z+.4*sin(a)],[b,y,d],.063,0x685449);
   panel(b,y,d,3.86,4.24,a,0xb9ce98,plants,.49,.49,.505,.005);
   panel(b,y,d,3.76,3.87,a+PI/2,0x99b878,plants,.49,.49,.505,.005)
  }
  shadow(x,z,3.11,4.48)
 }

}

export function eiraku(scene,block,feature){
 const [x,z]=feature.p[7],[x1,z1]=feature.p[6],angle=-Math.atan2(z1-z,x1-x);
 const kit=facadeTools(scene,block,'丸の内永楽ビルディング',x,z,angle),mat=finishes();
 podium(kit,mat);
 eirakuShops(kit);
 greenCorner(kit,mat);
 passage(kit,mat);
 kit.finish();
 eirakuTower(scene)
}
