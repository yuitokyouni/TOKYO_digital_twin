// The two white towers and the darker railway-side tower have different
// structures. The local axes follow surveyed edges. See docs/oazo-skyline.md.
import {surface,glass} from './marunouchi.js';
import {ashlar,curtain,entry,frontage,nameplate,white} from './streetBays.js';
import {shadows} from './museumGarden.js';
import {arcadeDepth} from './oazoExteriorLayout.js';

const {PI,sin,cos,atan2,hypot,round}=Math;
const dark=0x202c34,trim=0x72828a,stone=0xf1ece8,pink=0xe3cfce;
function deck(kit,x,z,y,w,d){
 const mat=surface('oazo-helipad',512,512,(g,w,h,r)=>{
  r(0,0,w,h,'#376963');r(9,9,494,494,'#478776');
  g.strokeStyle='#e6a05f';g.lineWidth=6;
  g.strokeRect(33,36,446,440);
  g.beginPath();g.arc(256,256,105,0,2*PI);g.stroke();
  for(const x of [207,285])r(x,194,20,124,'#efa260');
  r(217,246,78,20,'#efa260');
  for(const x of [15,453])for(const y of [15,469])r(x,y,44,28,'#d28e58')
 });
 const a=x-w/2,b=x+w/2,l=z-d/2,s=z+d/2;
 kit.quad([a,y,s],[b,y,s],[b,y,l],[a,y,l],white,mat)
}
function kitaguchiRoof(k){
 // The southern landing deck and north screen are at different heights.
 // Leave the middle open to the surveyed roof plant.
 const {box,beam}=k;
 deck(k,-16.28,-6.69,140.91,22.38,18.08);
 for(let i=0;i<11;i++){
  const z=-1.4-i*4.37;
  box(-2.1,134.87,z,.42,11.05,.45,dark);
  box(-2.1,140.28,z,3.65,.31,.34,trim)
 }
 for(let i=0;i<8;i++)box(-2.1,130.6+1.21*i,-23.2,.37,.38,44.4,i%2?0x536165:0x30383a);
 for(let i=0;i<4;i++){
  const z=-18.71-i*6.43;
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   k.panel(-10+2.54*sin(a),140.36,z+2.54*cos(a),1.37,1.83,a,j%2?0x89999d:0x65747b);
  }
  for(let j=-2;j<=2;j++)box(-10,141.38,z+j*.89,5.33-.38*j*j,.16,.25,trim)
 }
 for(const x of [-2,-6.1,-10.2,-14.3,-18.4,-22.5]){
  box(x,137.04,-46,.44,15.51,.44,dark);
  box(x,144.62,-55.6,.38,.41,19.97,trim);
  for(let j=0;j<5;j++){
   const z=-46-j*4;
   box(x,144.63,z,4.45,.33,.32,trim);
   beam([x,144.55,z],[x-4.1,144.55,z-4],.12,trim)
  }
 }
 for(const y of [132,138,144.68])box(-12.3,y,-46,21.01,.35,.46,trim);
 // Narrow antenna frame on the rail-side shoulder.
 for(const x of [-3.25,-2.57]){
  box(x,140.21,-47.02,.13,21.74,.16,trim);
  for(let j=0;j<6;j++)beam([x,138+1.7*j,-47.02],[x,139.7+1.7*j,-47.93],.1,trim)
 }
 box(-2.91,143.2,-47.93,.14,15.77,.14,dark);
 box(-2.91,149.8,-47.36,.14,2.56,.14,trim)
}
function revolvingDoor(k,f,u){
 // Half-round glazed drum abutting the flat lobby wall. One open segment
 // shows the inner leaves, with railings kept behind the front glass.
 const {at,box,panel}=f,r=2.21,v=-arcadeDepth+.1;
 const atR=(a,y,dr=0)=>at(u+sin(a)*(r+dr),y,v+cos(a)*(r+dr));
 box(u,3.36,v+.08,.09,6.6,.09,trim);
 for(const s of [-1,1]){
  box(u+s*.99,1.73,v+.92,.055,3.44,.19,0xd9dbd4);
  panel(u+s*.99,1.69,v+.92,1.94,3.26,0xc1d4d8,curtain('hall'),.13,.62,s<0?.02:.3)
 }
 for(let i=-8;i<8;i++){
  const a=i*PI/16,b=a+PI/16;
  const arc=(lo,hi,d,c,m)=>k.quad(atR(a,lo,d),atR(b,lo,d),atR(b,hi,d),atR(a,hi,d),c,m,1/16,(hi-lo)/6.7,(i+8)/16,lo/6.7);
  arc(i>=-2&&i<2?3.2:.11,6.72,0,0xe2f8ff,curtain('hall'));
  for(const [y,h] of [[.12,.13],[3.17,.37],[6.71,.22]])arc(y,y+h,.064,0xd5d4c8);
  if(i%2===0)k.beam(atR(a,3.38,.04),atR(a,6.84,.04),.058,0x9aa9a7);
  if(i%2===0&&(i<=-2||i>=2))k.beam(atR(a,.12,.04),atR(a,3.38,.04),.069,0xbcc4c4)
 }
 const sign=nameplate('丸の内北口ビルディング','MARUNOUCHI KITAGUCHI BUILDING');
 box(u+6.45,2.07,v+.12,4.78,.72,.2,dark);
 panel(u+6.45,2.07,v+.223,4.72,.66,white,sign);
 // Envelope of the glass drum. The lobby is not a scene transfer.
 for(const [width,d] of [[4.4,.89],[3.9,1.49],[3,1.95],[1.84,2.22]]){
  const [x,,z]=at(u,0,v+d/2);
  k.solid(x,z,d,width)
 }
}
function arcadeFloor(){
 return surface('kitaguchi-arcade',768,768,(g,w,h,r,R)=>{
  r(0,0,w,h,'#726e6c');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const v=198+round(R()*8),x=i*96,y=j*96;
   r(x+1,y+1,95,95,'rgb('+v+','+(v-2)+','+(v-6)+')');
   r(x+1,y+1,95,1,'#edeae1')
  }
  for(let i=0;i<9100;i++)r(R()*w,R()*h,R()*3,2,i%2?'#8786782d':'#afaea11d');
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#1518219f');shade.addColorStop(.35,'#20232e5b');
  shade.addColorStop(.89,'#1b212716');shade.addColorStop(1,'#16171902');
  r(0,0,w,h,shade)
 })
}
function pilotis(k,east){
 const {box,panel,w,at}=east;
 const v=-arcadeDepth,span=(w-1.52)/10;
 // Continuous walkable arcade with dark slatted soffit and a recessed lobby.
 box(0,7.86,v/2,w,.32,-v,0x303435);
 panel(0,3.87,v,w,7.73,0xb0c2c6,curtain('hall'),5,1);
 box(0,8.25,-.54,w,.48,1.12,stone,ashlar(),6,6);
 panel(0,11.53,-.42,w,6.05,0xe0f0ff,curtain('day'),2.5,.25);
 const floor=(u,r,front,back,h,m)=>k.quad(at(u-r,h,front),at(u+r,h,front),at(u+r,h,back),at(u-r,h,back),white,m);
 for(let j=1;j<=10;j++)floor((j-5.5)*w/10,w/20,.85,v,.024,arcadeFloor());
 box(0,.029,.61,w,.008,.082,0x9a9b99);
 for(let i=0;i<13;i++)box(0,7.68,v+.14+.415*i,w,.11,.11,0x66625b);
 for(let i=0;i<=10;i++){
  const u=(i-5)*span;
  box(u,7.29,-.52,1.41,14.58,1.82,stone,ashlar(),5.64,6.4);
  box(u,.25,-.52,1.45,.47,1.86,0x898884);
  box(u,7.31,.403,1.32,14.41,.054,white,ashlar(),5.3,6.4);
  const [x,,z]=at(u,0,-.52);
  k.solid(x,z,1.86,1.45);
  floor(u,1.84,1.36,-2.68,.036,shadows(surface));
  if(i===10)continue;
  const m=u+span/2;
  for(const h of [8.62,11.39,14.32])box(m,h,-.29,span-1.3,.14,.26,dark);
  box(m,11.45,-.31,.14,5.84,.23,trim);
  for(let j=0;j<4;j++)box(u+span*j/4,3.89,v+.035,.079,7.75,.093,trim);
  for(const y of [.22,3.41,5.6])box(m,y,v+.043,span,.091,.14,trim);
  for(const d of [-1.95,-4.43])box(m,7.585,d,2.26,.09,.28,0xffeabc);
  box(m,.029,v+.34,span,.01,.13,0x84807c)
 }
 revolvingDoor(k,east,1.5*span)
}
function officeScreen(f){
 const {w,box,panel,side}=f,rail=side===1,north=side===2;
 const n=rail||side===3?10:5,lo=14.5,top=129.46,h=top-lo,step=h/26;
 const glassBays=rail||north?2:0,bay=w/n;
 const start=north?glassBays*bay:0,len=w-glassBays*bay;
 const c=-w/2+start+len/2;
 panel(0,lo+h/2,0,w,h,side===3?0x9aaab8:0xb8ced7,curtain('day'),n*.5,6.5);
 for(let i=0;i<26;i++){
  const y=lo+i*step;
  box(c,y+.83,.075,len,1.55,.27,pink,ashlar(),bay,14.96);
  box(c,y+1.68,.23,len,.16,.42,trim);
  box(0,y+.04,.155,w,.25,.39,dark);
  if(glassBays)box((north?-1:1)*(w/2-bay),y+1.65,.065,2*bay,.14,.2,trim)
 }
 for(let i=0;i<=n;i++){
  const u=bay*(i-n/2);
  box(u,lo+h/2,.19,.59,h,.72,dark);
  box(u-.16,lo+h/2,.57,.093,h,.086,trim);
  if(i<n)box(u+bay*.5,lo+h/2,.049,.12,h,.12,dark)
 }
 if(side===3||north)box((north?1:-1)*(w/2-2.8),78.5,.38,5.6,128,1.31,stone,ashlar(),5.6,8)
}
export function kitaguchi(scene,block,b,tree){
 const [,ne,[x,z]]=b.p,w=33.94,d=hypot(ne[0]-x,ne[1]-z);
 const k=frontage(scene,block,'丸の内北口ビルディング',x,z,atan2(x-ne[0],z-ne[1]));
 const sides=k.sides(-w,0,w,d);
 for(const f of sides){
  officeScreen(f);
  if(f.side===1){pilotis(k,f);continue}
  const width=f.side===3?d:w-arcadeDepth,offset=(f.side-1)*arcadeDepth/2;
  const u=f.side===3?0:offset,n=round(width/6.55);
  f.panel(u,7.28,0,width,14.56,white,curtain('hall'),n*.5,2);
  for(let i=0;i<n;i++)f.box(u+width*(i/n-.5)+.68,7.2,0,1.33,14.4,.5,stone,ashlar(),5.34,6);
  for(const y of [3.73,7.83,14.1])f.box(u,y,.09,width,.44,.32,trim);
  if(f.side!==3){
   // Glass returns close the end bays above the open arcade.
   const end=(1-f.side)*(w-arcadeDepth)/2;
   f.panel(end,11.36,.02,arcadeDepth,6.42,white,curtain('day'),.32,.25);
   for(const y of [8.14,11.4,14.43])f.box(end,y,.05,arcadeDepth,.19,.32,dark)
  }
 }
 // Surveyed southern service riser, tucked into the gap before the hotel.
 k.box(-16.45,67.92,1,22.49,135.84,2.64,stone,ashlar(),6.41,6.5);
 k.box(-17,125.24,-33,33.9,.35,65.95,dark);
 kitaguchiRoof(k);
 for(const [i,z] of [-6,-15,-24,-33,-52,-61].entries())tree(k,5.22,z,i);
 k.finish()
}

function stoneHall(f,isFront,sign){
 const {w,box,panel}=f,n=round(w/6.6),l=w/n;
 const granite=ashlar();
 panel(0,15.75,0,w,31.5,white,granite,w/5.8,4.5);
 panel(0,4.18,.032,w-.1,8.28,0xe4ebe7,glass('bronze'),n*.5,.5);
 for(let j=0;j<=n;j++)box(j*l-w/2,4.24,.066,.62,8.48,.19,white,granite,5.19,6.07);
 for(const y of [.3,8.44,9.04,24.32,30.91])box(0,y,.14,w,.3,.3,0xd7d7d5);
 // Slit windows above the granite plinth, with a wider triplet in the attic.
 for(let i=0;i<n;i++){
  const u=(i+.5)*l-w/2;
  if(w<11)continue;
  for(const s of [-1,1]){
   panel(u+s*l*.24,16.73,.062,l*.35,12.72,dark);
   panel(u+s*l*.24,16.73,.09,l*.31,12.12,0xcfe0d9,glass('blue'),.125,.75)
  }
  panel(u,27.51,.093,l*.86,4.99,0xb5bfc2,curtain('slate'),.375,.25);
  for(const y of [14.72,18.73])box(u,y,.12,l*.92,.11,.17,trim)
 }
 if(isFront)entry(f,0,.22,5.07,sign)
}
export function nissay(scene,block,b){
 const [,ne,[x,z]]=b.p,[a,c]=b.p.at(-1);
 const k=frontage(scene,block,'日本生命丸の内ビル',a,c,atan2(x-ne[0],z-ne[1]));
 const w=hypot(x-a,z-c),d=hypot(x-ne[0],z-ne[1]),faces=k.sides(0,0,w,d);
 const sign=nameplate('日本生命丸の内ビル','NISSAY MARUNOUCHI BUILDING');
 // The front low wing is wider than the tower entrance but does not reach
 // either end of the site. Use the same setbacks as the street footprint.
 const wing=k.sides(8.98,10.2,58.21,10.2);
 for(const f of [...faces,...wing.slice(0,2),wing[3]])stoneHall(f,f===wing[0],sign);
 k.box(38.09,31.36,5.17,58.27,.42,10.42,0x989fa0);
 for(const f of faces){
  const {w,side,panel,box}=f;
  const n=side%2===0?24:12,dx=(w-4.48)/n;
  const lo=31.5,top=136.18,h=top-lo,hall=148.36;
  panel(0,lo+h/2,0,w-4.48,h,0xcdd9ed,curtain('slate'),n/4,6);
  panel(0,(hall+top)/2,0,w,hall-top,0x63696e);
  for(let i=0;i<24;i++){
   const y=lo+i*h/24;
   box(0,y+.47,.065,w,.96,.24,0xe2e2df);
   box(0,y+.981,.061,w,.08,.46,trim)
  }
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*dx;
   box(x,89.93,.26,.59,116.89,.82,white,ashlar(),5.31,8.83);
   box(x+.26,89.93,.7,.14,116.89,.21,white);
   box(x+dx*.33,142.17,.22,.17,12.14,.5,0xc6c7c7);
   box(x+dx*.67,142.17,.22,.17,12.14,.5,0xc6c7c7)
  }
  for(const s of [-1,1])box(s*(w/2-1.04),89.92,.07,2.24,116.95,.79,white,ashlar(),5.18,8.83);
  box(0,hall,.18,w+.75,.38,.84,0xdfe0db)
 }
 k.box(w/2,127.74,-d/2,w,.14,d,trim);
 k.finish()
}

export function shinCenter(scene,block,b){
 const [,ne,[x,z],[a,c]]=b.p;
 const w=hypot(x-a,z-c),d=hypot(x-ne[0],z-ne[1]);
 const k=frontage(scene,block,'新丸の内センタービルディング',a,c,atan2(x-ne[0],z-ne[1]));
 const top=b.h,lo=11.32;
 for(const f of k.sides(0,0,w,d)){
  const {w,side,panel,box}=f,n=side%2?16:8;
  panel(0,(top+lo)/2,0,w,top-lo,white,curtain('slate'),n/4,6);
  panel(0,lo/2,0,w,lo,white,curtain('hall'),n/4,1);
  for(let i=0;i<=n;i++){
   const x=w*(i/n-.5);
   box(x,(top+lo)/2,.22,.81,top-lo,.86,white,ashlar(),5,7.2);
   if(i%2===0)box(x,lo/2,.01,1.04,lo,.85,stone,ashlar(),4.16,6.2)
  }
  for(let i=0;i<=24;i++){
   const y=lo+i*(top-lo)/24;
   const band=i===0||i===4 ? 1.63 : i<4||i>=20 ? .19 : .84;
   box(0,y,.11,w,band,.56,i>0&&i<4?trim:0xe0dfd9)
  }
  if(side===2)entry(f,0,.15,5.35,nameplate('新丸の内センタービルディング','SHIN-MARUNOUCHI CENTER BUILDING'))
 }
 k.box(w/2,top-.16,-d/2,w,.34,d,trim);
 k.box(w/2,top+.19,-d*.74,18,.42,18,stone);
 deck(k,w/2,-d*.74,top+.45,16.57,16.57);
 for(let i=0;i<4;i++){
  const z=-6-7.8*i;
  k.box(13.51,top+.8,z,16.81,1.49,5.98,0x626866);
  for(let j=-2;j<=2;j++)k.box(13.51,top+1.59,z+j*1.18,17,.21,.21,trim)
 }
 k.finish()
}
