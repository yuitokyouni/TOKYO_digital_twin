// 3rd Street vestibule. Looking south from the doors, the west side is on
// the player's right. The office fit-out is a street-level interpretation.
import {finishes} from './villageInterior.js';
const {PI,sin,cos}=Math, H=PI/2,white=0xffffff,ink=0x26282a,brass=0xb3976d;
function signs(surface){
 return surface('startup-hub-signs',1024,512,(g,w,h,r)=>{
  g.textAlign='center';g.textBaseline='middle';
  function type(text,x,y,s,c,max,weight=600){
   g.fillStyle=c;g.font=weight+' '+s+'px Arial,"Yu Gothic","Noto Sans CJK JP",sans-serif';g.fillText(text,x,y,max)
  }
  r(0,0,w,h,'#f7f5ee');
  const navy='#142935';
  type('TOKYO創業ステーション',512,74,77,navy,932,700);
  type('S t a r t u p   H u b   T o k y o    丸 の 内',512,155,32,'#43585c',844);
  r(0,212,w,152,'#244344');r(14,222,4,131,'#dfb983');
  type('TOKYO創業ステーション',412,267,54,'#fff9eb',727);
  type('Startup Hub Tokyo   MARUNOUCHI',414,323,32,'#ddd9c7',722,500);
  type('1F',912,292,80,'#e7d6b7',152);
  r(0,364,w,148,'#263532');
  type('明治安田ヴィレッジ',503,411,54,'#f3e9d4',848);
  type('M E I J I   Y A S U D A   V I L L A G E',506,471,26,'#d1bc93',894);
 })
}
function stacks(surface){
 return surface('startup-hub-library',1024,512,(g,w,h,r,R)=>{
  const colours=['#d5d3c1','#f2eddf','#336066','#3e3934','#846456','#374857','#c9ae6c','#965446','#e7d5b5'];
  r(0,0,w,h,'#c59c6d');
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
   const a=w/6,b=h/5,x=i*a,y=j*b;
   const t=g.createLinearGradient(x,y,x,y+b);
   ['#593619','#a36a3f','#b3875c','#75533d'].forEach((c,k)=>t.addColorStop(k/3,c));
   r(x+4,y+3,a-6,b-7,t);r(x+4,y+4,a-6,4,'#ffedab');
   const base=y+b-6;
   const start=R()*46;
   for(let l=x+start+5;l<x+a-17;){
    const W=6+R()*8,D=42+27*R();
    r(l,base-D,W-1,D,colours[R()*colours.length|0]);
    r(l+1,base-D+2,1,D-3,'#ffffff66');r(l+2,base-12,W-4,7,'#c6bd99');
    r(l+2,base-D+5,W-4,2,'#45342566');
    for(let k=0;k<6;k++)r(l+W*.45,base-D+10+k*2.9,2,2,'#27202476');
    l+=W;if(R()<.075)break
   }
   r(x+2,y+b-4,a-1,3,'#f6cc93');r(x,y+1,3,b,'#ffda9c')
  }
 })
}
function oak(surface){
 return surface('village-oak',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#b38559');
  for(let i=0;i<2600;i++)r(R()*256,R()*255,1+R(),4+89*R(),R()>.6?'#40231114':'#f9daaf13');
  for(let x=0;x<w;x+=32){r(x,0,3,h,'#523f34');r(x+3,0,2,h,'#d9ac80')}
 },true)
}
function stone(surface){
 return surface('village-ashlar',512,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#898577','#fff3dc','#e7e2d4','#d1caba','#c2baa9','#857e71'].forEach((c,k)=>t.addColorStop([0,.05,.25,.61,.93,1][k],c));
  r(0,0,w,h,t);
  for(let i=0;i<3600;i++)r(R()*w,R()*h,2+22*R(),1+R(),R()>.7?'#74635012':'#ffffeb1c');
  for(let i=0;i<5;i++){r(0,i*h/5,w,1,'#6f695f');r(0,i*h/5+1,w,1,'#ffffff77')}
  r(0,0,2,h,'#403d3a');r(2,0,2,h,'#fffef1')
 })
}
function lightWell(surface){
 return surface('village-soffit',512,256,(g,w,h,r)=>{
  r(0,0,w,h,'#ccbdab');
  for(let k=0;k<2;k++){
   const x=128+256*k,y=128,t=g.createRadialGradient(x,y,0,x,y,125);
   t.addColorStop(0,'#ffffd6');t.addColorStop(.47,'#ffe6b577');t.addColorStop(1,'#fff8de00');
   r(x-125,y-125,250,250,t);
   for(let [radius,c] of [[12,'#6d6357'],[10,'#332e28'],[8,'#ffefa2'],[7,'#fffef2']]){
    g.beginPath();g.arc(x,y,radius,0,2*PI);g.fillStyle=c;g.fill()
   }
  }
  r(0,0,2,h,'#9c948b');r(0,0,w,2,'#9c948b');
  for(let y of [13,238])r(0,y,w,5,'#fff1ca')
 })
}
function reflections(surface){
 const m=surface('startup-hub-glazing',256,256,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#233343','#9ebfc0','#ebf6ef','#7c9b9b','#28373d'].forEach((c,i)=>grad.addColorStop(i*.25,c));
  r(0,0,w,h,grad);r(6,0,4,h,'#f4ffffc9');r(66,0,53,h,'#ffffff36');
  for(let j=0;j<4;j++){
   g.fillStyle='#ffffff60';g.beginPath();g.moveTo(0,93+j*7);g.lineTo(w,50+j*7);g.lineTo(w,52+j*7);g.lineTo(0,95+j*7);g.fill()
  }
 });
 m.transparent=true;m.opacity=.2;m.depthWrite=false;return m
}
export function villageHall({box,quad,beam,panel,lathe,slab,opal,surface,shade,paving,stoneFloor,planter}, {north,left,right,laneX,A}){
 const start=north+1.18, end=A, L=end-start, Z=(start+end)*.5,W=right-left;
 const hubStart=-56.85,hubEnd=-46.3,span=hubEnd-hubStart,hubZ=(hubStart+hubEnd)/2;
 const info=signs(surface),book=stacks(surface),wood=oak(surface),rock=stone(surface);
 const pane=reflections(surface),light=lightWell(surface);
 const {floor,ceiling:ceilingMat}=finishes(surface);
 function ceiling(x,z,w,d,y,m,u,v){
  quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],white,m,u,v)
 }
 const header=hubStart+.2;
 ceiling(laneX,(start+header)*.5,W,header-start,5.02,ceilingMat,1.5,.34);
 box(laneX,4.26,header,W,1.564,.13,0xcad0d6);
 ceiling(laneX,(header+end)*.5,W,end-header,3.47,ceilingMat,W/5.95,(end-header)/3.98);
 paving(left,start,right,end,.207,white,floor,4.2,4.2);
 // Polished stone, a band of vertical oak, and an inset building name on the east side.
 panel(right-.013,2.56,Z,L,4.82,-H,white,rock,13,1);
 box(right-.04,.32,Z,.075,.25,L,0x4a4540);
 box(right-.08,.476,Z,.054,.032,L,brass);
 for(let v of [start+1.05,end-1.11]){
  panel(right-.097,2.65,v,1.8,4.32,-H,white,wood,1.5,1);
  for(let t of [-1,1])box(right-.105,2.65,v+t*.918,.14,4.33,.047,brass)
 }
 box(right-.101,2.58,Z-1.3,.162,.797,4.9,brass);
 panel(right-.19,2.58,Z-1.3,4.78,.71,-H,white,info,1,.272,0,.01);
 for(let v of [-53.43,-44.14,-41.31]){
  box(right-.09,2.4,v,.15,1.9,.21,0x564833);
  box(right-.19,2.4,v,.08,1.58,.125,white,opal)
 }

 // Coworking lounge on the west side behind a deeply recessed strip of glazing.
 const B=left-9.96,C=left-4.98;
 box(left,.5*(5.02+.18),(start+hubStart)/2,.185,4.84,hubStart-start+.03,0xd8d0bd,rock,1.5,4.84);
 paving(B,hubStart,left,hubEnd,.211,0xedd8bc,stoneFloor,4,4);
 ceiling(C,hubZ,9.96,span,4.5,light,2,5);
 panel(B+.01,2.39,hubZ,span,4.41,H,white,wood,4,1);
 panel(C,2.39,hubEnd-.032,9.96,4.41,PI,white,wood,5,1);
 panel(C,2.39,hubStart+.02,9.96,4.41,0,white,wood,5,1);
 panel(B+.17,2.02,hubZ,span-.42,3.18,H,white,book,1.35,1);
 panel(C-1.25,2.02,hubEnd-.12,6.46,3.18,PI,white,book,1,1);
 for(let j=0;j<6;j++){
  const y=.433+j*.636;
  box(B+.32,y,hubZ,.37,.06,span-.4,0xbb8c5a);
  box(C-1.25,y,hubEnd-.29,6.49,.06,.36,0xbb8c5a)
 }
 for(let j=0;j<=8;j++)box(B+.29,2,hubZ+(j-4)*(span-.44)/8,.37,3.19,.066,0xc49c6d);
 // The office entry, a luminous header and slim bronze pull handles.
 box(left-.155,4.433,hubZ,.39,1.19,span,0x554d42);
 panel(left+.048,4.39,hubZ,span,1.11,H,white,wood,7,.63);
 box(left-.047,3.06,hubZ,.24,.81,span,ink);
 panel(left+.087,3.06,hubZ,4.31,.736,H,white,info,.998,.402,0,.591);
 for(const t of [-1,1]){
  panel(left+.089,3.06,hubZ+t*3.71,3.09,.806,H,0x776755,wood,2,1);
  box(left+.087,3.06,hubZ+t*2.15,.09,.813,.058,brass);
 }
 panel(left+.01,1.464,hubZ,span,2.49,H,white,pane,4,1);
 for(let j=0;j<=8;j++){
  const v=hubStart+j*span/8;
  box(left+.026,1.468,v,.101,2.497,j%2?.078:.057,ink)
 }
 for(let y of [.275,2.645])box(left+.05,y,hubZ,.106,.104,span,ink);
 for(let t of [-1,1]){
  const v=hubZ+t*.141;
  beam([left+.185,.925,v],[left+.185,1.94,v],.046,brass);
  for(let y of [.972,1.89])beam([left+.05,y,v],[left+.185,y,v],.041,brass);
  panel(left+.087,1.28,hubZ+t*(span/4+.66),span*.368,.112,H,0x42786b,opal)
 }
 // Curved ribbed reception desk, monitors, communal tables and shaded pendant lamps.
 const X=left-2.06;
 slab(X,.742,hubZ,1.18,1.066,3.42,.22,0x987247,wood,1.08);
 slab(X,1.31,hubZ,1.245,.085,3.481,.24,0xf2dfbd);
 shade(X,hubZ,3.06,5,.226);
 for(let t of [-1,1]){
  const v=hubZ+t*.88;
  box(X,1.552,v,.071,.37,.562,ink);box(X-.061,1.408,v,.084,.13,.08,ink);
  box(X+.044,1.571,v,.028,.068,.07,0xa09d92)
 }
 for(const [x,v] of [[left-5.45,hubZ-2.74],[left-6.42,hubZ+1.51]]){
  shade(x,v,6.31,3.25,.225);
  slab(x,.998,v,3.25,.091,1.17,.26,0xb38553);
  for(let s of [-1,1])for(let t of [-1,1]){
   const a=x+s*.876,z=v+t*.94;
   box(x+s*1.33,.58,v+t*.36,.07,.74,.07,ink);
   slab(a,.67,z,.523,.081,.51,.111,0x628375,undefined,1,1);
   box(a,.43,z,.083,.43,.083,ink);
   box(a,.233,z,.42,.045,.418,ink);
   box(a,.932,z+t*.221,.51,.449,.066,0x527160)
  }
 }
 for(const [x,v] of [[X,hubZ-.99],[X,hubZ+.99],[left-5,hubZ-2.74],[left-6.3,hubZ+1.5]]){
  box(x,3.823,v,.022,1.435,.022,ink);
  lathe(x,v,[[2.792,.025],[2.89,.28,white,opal],[2.938,.303,brass],[3.122,.13,ink],[3.16,.02,ink]],10)
 }
 // Two upholstered reading nooks with coffee tables, magazines and
 // individual task lighting occupy the shallow front corners.
 for(const t of [-1,1]){
  const px=left-2.6,pz=hubZ+t*3.32;
  planter(left-.92,hubZ+t*4.26,.343);
  shade(px,pz,3.96,2.91,.221);
  for(const s of [-1,1]){
   const x=px-.8,z=pz+s*.47;
   slab(x,.423,z,.81,.318,.914,.116,0x613222);
   slab(x,.639,z,.83,.18,.91,.102,0xb86643);
   slab(x-.334,.862,z,.194,.641,.914,.093,0xad5737);
   slab(x,.698,z+s*.417,.884,.349,.119,.055,0x9c4a33);
   slab(x-.163,.867,z+s*.176,.211,.36,.32,.098,0xe5aa70);
  }
  lathe(px+.28,pz,[[.212,.24],[.254,.198,ink],[.26,.058,ink],[.741,.042,brass],[.739,.48,brass],[.795,.48,0xc8b894],[.796,.001,0xf1e6cb]],12);
  box(px+.32,.81,pz,.211,.022,.312,0x236250);
  box(px+.356,.835,pz+.053,.244,.024,.288,0xd09559);
  box(px+.352,.85,pz+.027,.157,.009,.173,0xf7ead7)
 }
}
