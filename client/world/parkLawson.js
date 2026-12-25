// Marunouchi Park Building B1. The bronze sign and joinery are specific to
// this branch. Distances behind the glass are compressed to this shop bay.
import {stores} from './southFrame.js';
export function parkLawson({box,panel,quad,beam,plane,solid,paint,wood,lit,pane,stone,top,tall}){
 const [x,z,,w]=stores.law,W=0xffffff,ash=0x292322,brass=0x998670,cream=0xfff8e9,blue=0x0b6ab0,H=Math.PI/2;
 const body=(u,y,v,a,h,d,c,m=lit)=>box(x+u,top+y,z+v,a,h,d,c,m);
 const face=(u,y,v,a,h,m,c=W)=>panel(x+u,top+y,z+v,a,h,0,c,m);
 const fix=(u,v,a,d)=>solid(x+u,z+v,a,d);
 const metal=paint(384,128,(g,r,t,l)=>{
  r(0,0,384,128,l(0,0,17,128,'#c0b7a1','#817560','#a49a84','#696151'));
  for(let j=0;j<128;j+=2)r(0,j,384,.55,j%4?'#ffffff27':'#271b1455')
 });
 const merchandise=paint(896,512,(g,r,t,l)=>{
  r(0,0,896,512,'#655c52');
  let seed=751;const R=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const tones=['#497ab5','#288984','#faf3c5','#fdd988','#da462e','#76331b','#e42932','#ef772f','#6b8831','#e7e3d3','#fffdf6'];
  for(let k=0;k<5;k++){
   const y=102*k;
   r(0,y,896,102,l(0,y,0,y+102,'#5c544a','#ece5d6','#8d8179'));
   for(let j=0;j<32;j++){
    const u=j*28,h=49+R()*28,col=tones[Math.floor(tones.length*R())];
    r(u+4,y+87-h,22,h,l(u+4,0,u+26,0,col,'#e7d6ba',col));r(u+6,y+96-h,18,h*.53,col);
    r(u+10,y+80-h,11,8,col);r(u+3,y+112-h,18,6,'#fffef9');
    r(u+5,y+89,17,9,j%7?'#fffdfa':'#fff594');r(u+6,y+92,12,3,'#693c29')
   }
   r(0,y+99,896,3,'#ded8d1')
  }
 });
 const wall=paint(512,256,(g,r,t,l)=>{
  r(0,0,512,256,l(0,0,0,256,'#fafaf3','#d2c9ab','#faf9eb','#dbd3bf'));
  for(let i=0;i<6;i++)r(i*85.3,0,1,256,'#544a4130')
 });
 plane(x,top+.003,z-1.87,w,3.74,0xeee9df);
 plane(x,top+2.68,z-1.87,w,3.74,0xeeeeea);
 face(0,1.35,-3.739,w,2.7,wall);
 for(const s of [-1,1])panel(x+s*5.47,top+1.35,z-1.87,3.74,2.7,-s*H,W,wall);
 for(let k=0;k<7;k++){
  const u=-4.675+1.556*k;
  for(const v of [-.87,-2.58]){
   body(u,2.635,v,1.39,.07,.161,0xb5b3a4);
   plane(x+u,top+2.593,z+v,1.339,.145,W)
  }
  body(u,1.103,-3.505,1.54,2.206,.42,0xbab6a9);
  face(u,1.184,-3.283,1.487,1.941,merchandise);
  for(let j=0;j<6;j++)body(u,.211+.391*j,-3.225,1.54,.024,.201,cream);
  body(u,2.193,-3.203,1.54,.057,.068,W)
 }
 function shelf(u,v,width){
  body(u,.725,v,width,1.45,.581,0xd9d6ca);
  face(u,.784,v+.299,width-.044,1.272,merchandise,u>0?0xffdbbf:0xc9f1fd);
  for(let k=0;k<6;k++)body(u,.147+k*.256,v+.335,width,.024,.117,cream);
  for(const s of [-1,1])body(u+s*(width/2-.029),.724,v+.304,.042,1.447,.127,0xa39f91);
  body(u,.092,v+.298,width,.087,.048,ash)
 }
 shelf(-3.56,-1.587,2.37);shelf(.496,-1.817,2.688);shelf(4.397,-2.163,1.029);
 // Cherry veneer, flush service panels and a narrow continuous bronze head.
 const cherry=paint(256,512,(g,r,t,l)=>{
  r(0,0,256,512,l(0,0,256,0,'#632c20','#99462a','#83311f','#843620'));
  for(let i=0;i<240;i++)r(i*43%256,(i*37)%500-110,.91,310,i%2?'#ed9e4e1e':'#3209071c')
 });
 for(const s of [-1,1]){
  body(5.074*s,tall/2,0,.852,tall,.509,W,cherry);
  body(4.663*s,1.281,.106,.064,2.562,.15,ash);
  body(5.074*s,.046,.253,.85,.093,.032,brass);
  body(5.074*s,2.42,.261,.844,.009,.009,ash);
  fix(5.074*s,0,.852,.509)
 }
 face(5.073,1.71,.262,.832,1.074,metal);
 body(0,2.899,-.091,9.35,.742,.449,0x4d3728);
 face(0,2.879,.158,9.36,.674,metal);
 for(const y of [2.573,3.218])body(0,y,.179,9.405,.039,.121,brass);
 body(0,2.53,.105,9.391,.081,.141,0x4e4037);
 body(1.87,2.472,.063,5.434,.039,.162,0x392819);
 // Actual raised metal letters. Each outline has a shallow return, dark
 // edge and a lighter face, giving the same relief from oblique approaches.
 const letters=[
  [[[0,1],[0,0],[.84,0],[.84,.27]],[[0,1],[.16,1]]],
  [[[0,0],[.493,1],[1,0]],[[.21,.407],[.797,.407]],[[0,0],[.17,0]],[[.835,0],[1.04,0]]],
  [[[0,1],[.32,0],[.65,.66],[.98,0],[1.3,1]],[[0,1],[.21,1]],[[1.08,1],[1.3,1]]],
  [[[.84,.795],[.84,.978],[.113,.978],[.018,.865],[.018,.566],[.116,.501],[.741,.501],[.843,.397],[.843,.113],[.755,.024],[.03,.024],[.03,.246]]],
  [[[.104,.02],[.749,.02],[.866,.144],[.866,.871],[.748,.975],[.109,.975],[0,.854],[0,.126],[.104,.02]]],
  [[[0,0],[0,1],[.906,0],[.906,1]],[[0,1],[.18,1]],[[.74,1],[1.05,1]],[[0,0],[.195,0]]]
 ];
 let base=.531;
 for(const strokes of letters){
  for(const path of strokes)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dy=d-b,len=Math.hypot(dx,dy);
   for(const [v,size,color] of [[.185,.075,0x35251a],[.226,.064,0x5a3925],[.251,.055,0xb59e83]]){
    const end=(u,h,s)=>[x+base+.344*u+s*dx/len*.014,top+2.705+.343*h+s*dy/len*.014,z+v];
    beam(end(a,b,-1),end(c,d,1),size,color)
   }
  }
  base+=.344*Math.max(...strokes.flat().map(p=>p[0]))+.114
 }
 const frost=paint(256,384,(g,r,t,l)=>{
  r(0,0,256,384,l(0,0,0,384,'#90b1b1','#cdcfc5','#87979a','#9d9a87'));
  for(const j of [23,49,58,163,185])r(j,0,10,384,'#fffaed28')
 });
 frost.transparent=true;frost.opacity=.79;frost.depthWrite=false;
 const promotion=paint(384,368,(g,r,t,l)=>{
  r(0,0,384,368,'#fdf9e6');r(2,2,380,57,'#ce4320');t('おいしい！ おトク！',192,32,41,360,'white');
  for(let j=0;j<3;j++){
   r(7+125*j,65,119,84,['#ee963b','#e2cb8a','#80b347'][j]);
   t(['お弁当','新発売','おにぎり'][j],66+j*125,111,28,106,'#61211a')
  }
  r(0,158,384,41,'#143c7e');t('L A W S O N',192,180,28,348,'white');
  r(0,199,384,169,l(0,199,0,368,'#cf3611','#e37840','#fdca31'));
  t('盛りすぎ！',192,240,65,325,'#fff8d0','900');t('47%',197,312,94,302,'#ffeb00','bold')
 });
 const leaflet=paint(256,256,(g,r,t)=>{
  r(0,0,256,256,'#f9f7ed');r(4,2,248,41,'#ce371d');t('夕方情報',128,24,36,221,'white');
  for(let j=0;j<5;j++){
   r(9,56+j*39,95,34,['#358196','#f0ad27','#dc6322','#ae261a','#315b9c'][j]);
   for(let k=0;k<4;k++)r(112,57+j*39+k*8,123-k*7,3,'#70604d')
  }
 });
 const edge=-.791;
 for(let j=0;j<3;j++){
  const u=-4.647+(j+.5)*1.285,v=j===2?.089:.019;
  face(u,1.277,v,1.277,2.44,pane,0xb8caca);
  face(u,.659,v+.009,1.273,1.27,frost);
  for(const k of [-1,1])body(u+k*.637,1.25,v+.024,.051,2.5,.069,0x756558);
  body(u,.072,v+.034,1.284,.144,.071,0x594534);
  if(j!==1)face(u,1.067,v+.058,.986,.775,promotion);
  if(j===2)face(u,1.661,v+.062,1.113,.369,leaflet)
 }
 body(edge,1.243,.107,.071,2.485,.166,brass);
 fix(-2.72,.061,3.86,.207);
 plane(x,top+.012,z+.168,9.32,.383,0x61554f);
 plane(x,top+.016,z+.128,9.28,.05,0xf9e7cc);
 plane(x+2.44,top+.016,z-.415,2.04,.772,0x565d60);
 // Tall racks, open till and stacked blue delivery baskets.
 face(0,2.357,-3.732,10.9,.436,wood);
 for(const u of [-.913,.096,1.533,3.268]){
  body(u,1.093,-2.876,.583,2.173,.277,cream);
  face(u,1.112,-2.731,.554,1.982,merchandise)
 }
 // Slim endcaps break up the white gondolas, with return shelves and
 // strips of printed shelf tickets visible through the opening.
 for(const [u,v] of [[-.443,-1.389],[1.61,-1.374],[3.62,-1.807]]){
  body(u,.927,v,.423,1.854,.41,0x887a59);
  face(u,.957,v+.215,.386,1.713,merchandise,0xfacaa0);
  for(let j=0;j<5;j++){
   body(u,.257+j*.342,v+.24,.408,.032,.123,cream);
   body(u,.234+j*.342,v+.307,.341,.042,.018,j%2?0xc74326:0x355586)
  }
  face(u,1.691,v+.236,.395,.281,leaflet)
 }
 body(4.234,.505,-.555,.827,1.011,1.257,W,cherry);
 body(4.224,1.044,-.555,.846,.06,1.276,cream);
 body(4.219,1.277,-.546,.413,.343,.177,ash);
 body(3.633,.332,-.538,.577,.664,.912,0x825a49);
 fix(4.234,-.555,.827,1.257);
 for(let j=0;j<9;j++){
  const v=.615,u=4.91,y=.133+.109*j;
  body(u,y,v,.672,.104,.484,j%3===1?0x004485:blue);
  body(u,y+.041,v,.724,.032,.531,0x164c96);
  for(let k=0;k<7;k++)body(u-.283+k*.095,y-.013,v+.245,.066,.034,.013,0x05335c);
  body(u,y+.012,v+.263,.197,.041,.013,cream)
 }
 body(4.91,.052,.615,.644,.104,.444,ash);fix(4.91,.615,.723,.536);
 // Paired A-boards and the narrow entry to the right of the sliders.
 for(const [u,m] of [[-1.835,leaflet],[-1.195,promotion]]){
  for(const s of [-1,1]){
   const a=x+u+s*.269;
   for(const k of [-1,1])beam([a,top+.991,z+.331],[a,top+.009,z+.331+k*.215],.043,ash)
  }
  const p=(a,h)=>[x+u+a,top+h,z+.56-.216*h];
  quad(p(-.27,.282),p(.27,.282),p(.27,.945),p(-.27,.945),W,m);
  body(u,.957,.348,.587,.063,.076,ash);
  body(u,.275,.505,.554,.037,.039,ash);
  fix(u,.35,.564,.411)
 }
}
