// Marunouchi Park Building, the narrow Daimyo-koji frontage only.
// https://www.mjd.co.jp/projects/28763/ (courtyard in 339_3.jpg)
// https://office.mec.co.jp/search/detail/011418/ (entrances 1–3)
// https://www.asahiglassplaza.net/gp-pro/column/designfiles/case5/gaiyo_sub.htm
// https://commons.wikimedia.org/wiki/File:Ground_floor_of_Marunouchi_Park_Building_2012-11-29.JPG
// PLATEAU supplies the tapered footprint and the overall height. The nine
// openings, their profiles, the upper glazing and the eaves are estimates.
// Every texture is drawn locally. No image from the reference sites is used.
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';

const {sin,cos,hypot,PI}=Math;
const white=0xffffff,bronze=0x423d31,steel=0x334548;

function komatsu(){
 return surface('park-east-stone',512,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#bdb7a9');
  const tones=['#aaa596','#c1baad','#b5b1a5','#aba99d','#c4beb5'];
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   const x=i*128,y=j*64;
   r(x,y,128,64,tones[Math.floor(R()*5)]);
   r(x,y,128,1.23,'#554f46');r(x,y+1.23,128,1.4,'#d6d0c2');
   r(x,y,1.5,64,'#514b40ca')
  }
  for(let i=0;i<23500;i++){
   const x=R()*w,y=R()*h;
   r(x,y,.81+R()*2.4,.77+R()*1.7,R()<.44?'#45423852':'#eee8d643')
  }
 },true)
}

function curtainWall(){
 const mat=surface('park-east-glass',1024,768,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#2d6572','#406c72','#4f7e83','#34565b','#193738'].forEach((c,k)=>t.addColorStop(k/4,c));
  r(0,0,w,h,t);
  for(let j=0;j<7;j++)for(let i=0;i<10;i++){
   const x=i*w/10,y=j*h/7,a=w/10,b=h/7;
   r(x,y,a,b,R()>.5?'#06191d35':'#c4e2d911');
   r(x,y,a,b*.255,'#182f34b7');
   r(x,y+b*.27,a,2,'#709396');
   if(R()<.28){
    const height=b*(.17+R()*.42);
    r(x,y+b*.31,a,height,'#a6c0b349');
    for(let v=2;v<height;v+=3)r(x,y+b*.31+v,a,1,'#78939255')
   }
   if(R()>.38)r(x+12,y+b*.29,a*.7,2,'#c3dcd097');
   r(x,y,3,b,'#192b2c');r(x+3,y,1,b,'#b5d3ca');
   r(x+a/2,y,2,b,'#1a2e309e');r(x+a/2+2,y,1,b,'#a4cfcf5c');
   r(x,y,a,2,'#254247');r(x,y+b-2,a,2,'#779795')
  }
  for(let i=0;i<5;i++){
   r(i*w/5,0,w*.022,h,'#142c31a3');
   r(i*w/5+w*.026,0,w*.015,h,'#ebf1d915')
  }
 });
 mat.name='Curtain walls';return mat
}

function lobby(){
 const mat=surface('park-east-lobby',1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#544339','#b99675','#d5b58a','#a47255','#675441','#a09180'].forEach((v,j)=>t.addColorStop(j/5,v));
  r(0,0,w,h,t);
  for(let i=0;i<6;i++){
   const x=i*w/6;
   r(x+7,186,159,241,i%3?'#654539':'#472e28');
   for(let j=0;j<28;j++)r(x+10+j*5.6,188,2,235,'#d99e7a77');
   r(x+9,190,155,4,'#ffdda8');
   r(x+23,232,132,193,i%3?'#a67451':'#312d26');
   if(i%3){
    r(x+36,261,105,106,'#493933');
    r(x+39,264,99,100,'#ab8c6f');
    r(x+43,268,91,92,'#574a3e')
   }else{
    for(let j=0;j<4;j++){
     r(x+27+j*31,239,29,183,'#80999c');
     r(x+29+j*31,254,25,159,'#607070')
    }
   }
   for(let j=0;j<3;j++)r(x+38+j*12,92+j*36,72-j*15,3,'#fff2d5');
   r(x+6,425,160,10,'#493a31');
   r(x,0,4,h,'#28221b');r(x+4,0,2,h,'#ddc5a888');
   r(x,43,170,422,R()>.48?'#bad6da19':'#4963611a')
  }
  for(let y of [63,153,257])r(0,y,w,5,'#47392d');
  r(0,375,w,2,'#f1e7d4aa');r(0,381,w,2,'#f1e7d48a');
  r(0,481,w,31,'#3b332d')
 });
 mat.name='Lobbies';return mat
}

// The intrados and the infill between arches are solid faces. The office
// windows sit several metres behind the reused stone, at the back of the walk.
function arcade(k,width,stone){
 const {box,quad,panel,beam,opal}=k;
 const count=9,span=(width-.84)/count,r=span*.5-.435;
 const rise=1.82,spring=4.39,crown=7.21,depth=.86;
 const glass=lobby();
 box(0,.135,-1.48,width,.12,2.94,0xb4aa99);
 box(0,7.36,-1.48,width,.33,2.96,0x655747);
 panel(0,3.69,-2.91,width,7.14,0,white,glass,3,1);
 // Warm, paper-like transoms and inset glass doors.
 for(let j=0;j<count;j++){
  const x=(j-4)*span,door=j===4||j===5;
  box(x,5.91,-2.854,span-.12,2.25,.073,0xd8bfa1);
  for(let i=-2;i<=2;i++)box(x+i*.745,5.86,-2.772,.025,2.31,.05,0xb49c76);
  box(x,4.69,-2.81,span,.18,.21,bronze);
  box(x,3.39,-2.78,span,.117,.27,bronze);
  for(const side of [-1,1]){
   box(x+side*.94,2.48,-2.82,.063,4.62,.13,bronze);
   if(door)box(x+side*.14,1.38,-2.63,.046,1.13,.053,0xae8c55)
  }
  if(!door)box(x,.42,-2.65,span,.48,.55,0x63584a);
  box(x,.227,-2.82,span,.13,.22,bronze);
  const at=(i,d,t=0)=>{
   const a=i*PI/14;
   return [x-(r+t)*cos(a),spring+(rise+t)*sin(a),d]
  };
  for(let i=0;i<14;i++){
   const a=at(i,0),b=at(i+1,0);
   // The lower edge of the stone wall follows the curve of the opening.
   quad(a,b,[b[0],crown,0],[a[0],crown,0],i%3?0xa5a08e:0xb0a996);
   quad(at(i,-depth),at(i+1,-depth),b,a,0x756c5d);
   const e=at(i,.028,.34),f=at(i+1,.028,.34);
   quad(at(i,.028),at(i+1,.028),f,e,i%3?0x9c9486:0xb0aa97);
   beam(at(i,.047),at(i,.047,.34),.017,0x635f54)
  }
  // Distinct keystone and small side joints.
  quad([x-.17,6.087,.074],[x+.17,6.087,.074],[x+.225,6.76,.074],[x-.225,6.76,.074],0xc4b9a5);
  for(const h of [6.84,7.08])box(x,h,.015,span,.019,.015,0x746d61)
 }
 for(let j=0;j<=count;j++){
  const x=(j-4.5)*span;
  box(x,3.7,-2.63,.24,7.01,.53,0x795341);
  box(x,crown/2,-depth/2,.877,crown,depth,0xebe8df,stone,3.56,2.98);
  for(const [h,w,t,c] of [[.38,1.11,.37,0x746f63],[.63,1.08,.104,0x968e7c],
    [.725,1.013,.096,0x797165],[4.19,.974,.097,0x837d71],
    [4.28,1.105,.094,0xaea794],[4.385,1.17,.114,0x756d5d]]){
   box(x,h,-.417,w,t,w-.02,c)
  }
  // Dark metal lanterns on alternate piers.
  if(j%2===1&&j<9){
   box(x,2.86,.025,.245,.71,.099,bronze);
   box(x,2.79,.22,.039,.046,.42,bronze);
   box(x,3.04,.35,.195,.47,.195,white,opal);
   for(let l of [-1,1])for(let m of [-1,1])box(x+l*.106,3.04,.35+m*.106,.032,.49,.032,bronze);
   for(let h of [2.78,3.3])box(x,h,.35,.292,.054,.29,bronze);
   k.lathe(x,.35,[[3.315,.19],[3.44,.04,bronze],[3.53,.023,bronze]],4)
  }
 }
 for(let [h,t,d,col] of [[7.22,.12,1.03,0x8a8477],[7.36,.16,1.16,0xb4a998],[7.5,.1,1.28,0x776f61],
  [7.78,.48,1.19,0xaba28f],[8.04,.11,1.36,0xc3b7a1],[8.13,.116,1.48,0x635945]]){
  box(0,h,-.42,width+.14,t,d,col)
 }
}

export function parkEast(scene,block,b){
 const [a,d,c,e]=b.p,x=(a[0]+d[0])/2,z=(a[1]+d[1])/2;
 const angle=Math.atan2(d[1]-a[1],a[0]-d[0]),w=hypot(d[1]-a[1],a[0]-d[0]);
 const local=([u,v])=>[(u-x)*cos(angle)-(v-z)*sin(angle),(u-x)*sin(angle)+(v-z)*cos(angle)];
 const tools=facadeTools(scene,block,'丸の内パークビルディング・大名小路側',x,z,angle);
 const k={...tools,...frontage(tools,surface)};
 const {quad,box,panel}=k,stone=komatsu(),glass=curtainWall();
 const height=b.h,left=local(c),right=local(e);
 const edge=(a,b,base,top,m,color,u=1,v=1)=>{
  const p=([x,z],y)=>[x,y,z];
  quad(p(a,base),p(b,base),p(b,top),p(a,top),color,m,u,v)
 };
 arcade(k,w,stone);
 const south=[-w/2,0],north=[w/2,0];
 // Follow the narrowing PLATEAU return walls. No openings are added towards
 // the tower or the small corner turret, which are separate source rings.
 for(const [a,b] of [[left,south],[north,right],[right,left]]){
  edge(a,b,0,8.13,stone,0xc1baae,hypot(a[0]-b[0],a[1]-b[1])/4.3,2.4);
  edge(a,b,8.12,height,glass,0x9caeb2,.25)
 }
 const roof=([u,v])=>[u,height,v];
 quad(roof(south),roof(north),roof(right),roof(left),0x637276);
 const base=8.1,top=height-3.1,h=top-base;
 panel(0,base+h/2,-.16,w,h,0,white,glass);
 panel(0,height-1.61,-.14,w,3.22,0,0x698584,glass,1,1/7);
 const n=20;
 for(let i=0;i<=n;i++){
  const a=(i/n-.5)*w,main=i%4===0;
  box(a,base+h/2,0,main?.23:.066,h,main?.48:.39,steel);
  box(a,base+h/2,main?.26:.207,main?.136:.034,h,.03,main?0x979382:0x718886);
  if(main){
   box(a,height-1.57,.072,.13,3.14,.44,steel);
   box(a,top-1.3,.62,.133,2.91,1.43,steel)
  }
 }
 for(let j=0;j<=7;j++){
  const y=base+h*j/7;
  box(0,y,0,w,.11,.4,steel);
  box(0,y+.047,.21,w,.05,.026,0x79908b)
 }
 // Shallow stepped eaves, set back from the outer edge of the pavement.
 for(const [y,thick,reach,color] of [[top-.21,.17,2.07,0x3c5254],[top-.097,.08,2.14,0x829595],
   [top+.035,.16,1.94,0x324c51],[height-.17,.35,.43,0x375052]]){
  box(0,y,(reach-.37)/2,w+.25,thick,reach+.37,color)
 }
 k.finish()
}
