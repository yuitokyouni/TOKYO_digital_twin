// 日本生命丸の内ガーデンタワー。南は和田倉濠、東は日比谷通り。
// https://www.nikken.jp/ja/news/press_release/fjr5te00000017oj-att/HP150630.pdf
// https://www.city.chiyoda.lg.jp/documents/4204/manual_1_1.pdf#page=29
import {frontage,ashlar,curtain,entry,nameplate,shrubs,metal,white} from './streetBays.js';

import {surface} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';

import {salesforce} from './gardenCloud.js';

function lobby({box,panel},x,pitch,stone){
 const w=pitch-1.32,steel=0xbfc5bf;
 const lobbyGlass=surface('garden-double-lobby',768,1024,(g,w,h,r,R)=>{
  const tint=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#051213'],[.19,'#17292d'],[.49,'#536052'],[.78,'#213c3b'],[1,'#0a1519']])tint.addColorStop(t,c);
  r(0,0,w,h,tint);
  for(let i=0;i<23;i++){
   r(40+i*31,265,2,620,'#d5ba793d');
   if(i%6===1){r(37+i*31,260,18,669,'#c5b79592');r(42+i*31,261,3,664,'#fff0c7')}
  }
  for(let i=0;i<8;i++){
   r(0,75+i*47,w,3,'#daba912f');
   for(let j=0;j<7;j++)r(9+j*112+R()*38,75+i*47,5,4,'#ffeab6')
  }
  // Broken horizontal reflections from the street across the lobby.
  for(let i=0;i<3;i++){
   const x=i*254,y=120+R()*338;
   r(x,y,253,h-y,'#84b2cd47');
   for(let j=y;j<h;j+=26){r(x,j,253,16,'#14292f64');r(x,j+2,253,2,'#eaf9ff2d')}
   for(let j=0;j<11;j++)r(x+j*23,y,3,h-y,'#080d1160')
  }
  for(let i=0;i<1150;i++){
   const x=R()*w;g.fillStyle=i%8?'#0c29232c':'#91b27740';g.beginPath();
   g.arc(x,809+62*Math.cos(x*.018)+R()*97,R()*30,0,7);g.fill()
  }
  r(0,924,w,100,'#7b898859')
 });
 panel(x,5.25,-1.53,w,10.5,white,lobbyGlass);
 for(let l=-3;l<=3;l++){
  const u=x+l*w/6;
  box(u,5.15,-1.45,.053,10.3,.14,0x101d21);
  panel(u,5.15,-1.374,.013,10.3,0x769191)
 }
 // Deep stone lintel, recessed timber soffit and downlights.
 box(x,11.95,-.68,pitch-1.34,3.2,1.72,0xc8ccce,stone,4.92,4.58);
 box(x,10.18,-.64,w,.32,1.66,0xbbc1c4,stone,4.92,4.58);
 box(x,9.92,-.86,w,.21,1.39,0x17191c);
 for(let i=0;i<9;i++)box(x,9.77,-.21-.15*i,w,.103,.07,0xae865d);
 for(let a=-1;a<=1;a++)for(let i=-1;i<=1;i++)
  box(x+2.38*a+.21*i,9.707,-.51,.087,.051,.087,0xfff9df);
 for(const s of [-1,1]){
  box(x+s*(w/2-.13),5,-.67,.26,10,1.63,0xb4bdc2,stone,4.92,4.58);
  for(let j=0;j<=2;j++)box(x+s*(.08+j*1.07),1.44,-1.21,.069,2.86,.22,steel);
  for(let j=0;j<7;j++)panel(x+s*(.24+j*.277),1.12,-1.13,.058,.155,0xe3e7df);
  box(x+s*.51,2.94,-1.08,.062,1.02,.071,steel)
 }
 for(const y of [.17,2.69])box(x,y,-1.23,4.58,.148,.27,steel);
 for(const y of [4.84,8.18])box(x,y,-1.43,w,.075,.13,0x1a2629);
 panel(x,3.58,-1.027,2.24,1.575,white,salesforce())
}

// Closely spaced round columns on the garden and street elevations.
// https://www.tomoe-corporation.co.jp/steel-structure/works/details/01-02.html
function mullion(k,f,u,lo,hi){
 const p=(i,y)=>f.at(u+.196*Math.sin(i*Math.PI/5),y,-.11+.196*Math.cos(i*Math.PI/5));
 for(let i=0;i<10;i++)k.quad(p(i,lo),p(i+1,lo),p(i+1,hi),p(i,hi),0xe2e5e1)
}

export function gardenTower(scene,block,b){
 const k=frontage(scene,block,'日本生命丸の内ガーデンタワー',-310.53,-258.33,.02034);
 const w=65.18,d=36.73,h=b.h,rim=0x939ea2,porcelain=0xc4c9ca;
 const stone=ashlar(),office=curtain('blue'),hall=curtain('hall');
 const sign=nameplate('日本生命丸の内ガーデンタワー','NISSAY MARUNOUCHI GARDEN TOWER','#21302e');
 const base=14.1,cap=99.1,step=(cap-base)/20;
 k.box(w/2,base/2,-d/2,w-3.3,base,d-3.3,0x222b2b);
 k.box(w/2,(base+cap)/2,-d/2,w-1.41,cap-base,d-1.41,0x54616b);
 k.box(w/2,(cap+h)/2,-d/2,w-2.36,h-cap,d-2.36,0x313e45);
 // Horizontal shelves wrap the corner. The return projects a little less
 // than the long garden front; each floor has a dark recessed drip edge.
 for(let j=0;j<=20;j++){
  const y=base+step*j;
  k.box(w/2,y-.27,-d/2,w+.19,j?.21:.65,d+.86,0x242d35);
  k.box(w/2,y,-d/2,w+.29,j?.365:1.05,d+1.05,porcelain);
  k.box(w/2,y+.183,-d/2,w+.37,.079,d+1.13,0xe3e5e1)
 }
 for(const f of k.sides(0,0,w,d)){
  const {box,panel,w:span,side}=f;
  const bays=side%2?4:7,pitch=(span-1.62)/bays,glassWidth=span-1.23;
  const officeHeight=cap-base;
  panel(0,base+officeHeight/2,-.61,glassWidth,officeHeight,0xc3cde0,office,bays*6/8,5);
  for(let j=1;j<bays*2;j++){
   const u=pitch*(j-bays)/2;
   for(const offset of (side===2?[0]:[-.319,.319])){
    mullion(k,f,u+offset,base,cap);
    box(u+offset,cap+(h-cap)/2,-.506,.211,h-cap,1.23,0x9ba9b0);
    box(u+offset,cap+(h-cap)/2,.115,.221,h-cap,.082,0xeceeea)
   }
  }
  // Dark blades between the light crown posts.
  for(let j=0;j<bays*2;j++)for(let n=1;n<=6;n++)
   box((j-bays+n/7)*pitch/2,cap+(h-cap)/2,-1.07,.113,h-cap,.28,0x51585b);
  for(let j=0;j<=bays;j++){
   const x=(j-bays/2)*pitch;
   for(const s of [-1,1]){
    const u=x+s*.42;
    box(u,base/2,-.53,.53,base,1.43,0xc9cfd4,stone,4.92,4.58);
    box(u,.54,-.52,.56,1.07,1.49,0x9c9f9c);
    panel(u,base/2,.19,.025,base,rim)
   }
  }
  for(let j=0;j<bays;j++){
   const x=(j-(bays-1)/2)*pitch,door=side===0&&j===3;
   if(side===1&&j===1){lobby(f,x,pitch,stone);continue}
   panel(x,2.57,-1.54,pitch,5.1,white,hall,.73,1,(j%3)*.29);
   panel(x,9.49,-1.54,pitch,8.82,0xd6e2dc,office,.75,.5);
   for(let l=-3;l<=3;l++){
    const u=x+l*pitch/6;
    box(u,6.81,-1.463,.102,13.62,.182,metal);
    panel(u,6.81,-1.37,.028,13.62,0xbec7be)
   }
   for(let y of [3.56,5.11,9.5]){
    box(x,y,-1.4,pitch,.16,.43,metal);
    box(x,y+.091,-1.366,pitch,.049,.56,rim)
   }
   box(x,13.4,-.67,pitch,.19,2.19,0x414843);
   for(let s of [-1,0,1])box(x+s*2.31,13.277,-.31,.44,.085,.37,0xffefcb);
   if(door){
    entry(f,x,-1.28,pitch-2.34,sign,0xb5b6aa);
    box(x,4.63,.046,pitch-.54,.197,3.37,0x637679);
    box(x,4.739,.076,pitch-.52,.036,3.46,0xb9cccc);
    for(let s of [-1,1])f.beam([x+s*2.65,6.31,-1.14],[x+s*2.65,4.69,1.47],.059,metal)
   }else if(side!==2)shrubs(f,x,-.617,pitch-1.95)
  }
 }
 k.box(w/2,h-.258,-d/2,w+.39,.516,d+.58,porcelain);
 waterside(k);
 k.finish()
}

// Planted walks to the moat. The rows are staggered to keep a view across
// the water from both entrances. The layout between photos is approximate.
function waterside({box,beam,quad,solid,panel}){
 const leaf=leaves(surface),shade=shadows(surface);
 const path=surface('garden-boardwalk',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#827f76');
  for(let x=0;x<8;x++)for(let y=0;y<4;y++){
   const n=Math.floor(R()*19+206);r(x*64+1,y*128+1,63,127,'rgb('+n+','+(n-2)+','+(n-7)+')')
  }
  for(let j=0;j<5700;j++)r(R()*w,R()*h,R()*5,1,'#5a554824')
 },true);
 quad([0,.152,25],[60,.152,25],[60,.152,1.5],[0,.152,1.5],0xdddedd,path,14,5);
 let state=199;
 const R=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 function tree(x,z){
  const h=4.54+R()*2.6;
  quad([x-4,.161,z+3],[x+4,.161,z+3],[x+4,.161,z-3],[x-4,.161,z-3],white,shade);
  beam([x,.22,z],[x+.17,h*.69,z],.223,0x57483b);
  for(let j=0;j<7;j++){
   const a=j*2.4,l=j*.294,X=x+l*Math.cos(a),Z=z+l*Math.sin(a),Y=h-j*.253;
   beam([x+.06,h*.42,z],[X,Y,Z],.099,0x645340);
   for(const phi of [a,a+1.57])panel(X,Y,Z,3.8,3.86,phi,j%2?0x96b890:0xccde9b,leaf,.49,.49,.505,.005)
  }
 }
 for(const [x,z,w,d] of [[7,9,11,7],[22,9,13,7],[41,9,11,7],[54,9,9,7],[13,19,22,4.5],[43,19,16,4.5],[56,19,5,4.5]]){
  solid(x,z,w,d);
  box(x,.233,z,w,.266,d,0x828278);
  box(x,.332,z,w+.052,.088,d+.052,0xb6b6af);
  box(x,.388,z,w-.33,.062,d-.33,0x425233);
  for(let i=0;i<w*d*1.1;i++){
   const X=x+(R()-.5)*(w-.8),Z=z+(R()-.5)*(d-.8),H=.62+R()*.89;
   panel(X,.34+H*.42,Z,1.8,H,R()*3.14,0xb4cf91,leaf,.49,.49,i%7?.005:.505,.505)
  }
  for(let j=0;j<Math.round(w/5);j++)tree(x-w/2+(.5+j)*w/Math.round(w/5),z+(R()-.5)*d*.6)
 }
}
