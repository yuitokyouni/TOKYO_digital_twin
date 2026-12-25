// 大手町駅前交差点。旧日清生命館の時計と旧外壁、北側のガラスホール。
// https://www.city.chiyoda.lg.jp/documents/4200/2-otemachinomurabiru-r405_1.pdf
// https://modern-archigraph.com/archives/307
import {surface} from './marunouchi.js';
import {frontage,ashlar,curtain,entry,nameplate,metal,white} from './streetBays.js';

function dial(){
 return surface('nissei-roman-dial',512,512,(g,w,h,r)=>{
  r(0,0,w,h,'#cccac4');g.translate(256,256);
  for(const [radius,fill] of [[246,'#444650'],[238,'#171f2c'],[230,'#ebeae2'],[154,'#202433'],[143,'#cdd1cf'],[128,'#3e4142'],[124,'#e0d9d2']]){
   g.fillStyle=fill;g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.fill()
  }
  for(let i=0;i<60;i++){r(-2,-228,4,i%5?8:15,'#161c26');g.rotate(Math.PI/30)}
  g.textAlign='center';g.fillStyle='#1d2331';g.font='bold 70px Georgia,serif';
  for(const t of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
   g.fillText(t,0,-160,88);g.rotate(Math.PI/6)
  }
  for(const [a,l] of [[-1,122],[1.27,191]]){
   g.save();g.rotate(a);r(-7,-l,14,l+42,'#1c2029');g.rotate(.785);
   r(-l*.5-14,-l*.5-14,28,28,'#28252a');g.restore()
  }
  g.beginPath();g.arc(0,0,16,0,2*Math.PI);g.fill()
 })
}
function tracery(){
 return surface('nisshin-relief',512,128,(g,w,h,r)=>{
  r(0,0,w,h,'#9c9486');
  for(const [y,c] of [[6,'#595044'],[0,'#e6daca']]){
   g.lineWidth=6;g.strokeStyle=c;
   for(let i=0;i<8;i++){
    const x=i*64;g.beginPath();g.moveTo(x,y+109);
    g.bezierCurveTo(x+3,y+54,x+21,y+48,x+32,y+13);
    g.bezierCurveTo(x+43,y+48,x+61,y+54,x+64,y+109);
    g.stroke();g.beginPath();g.arc(x+32,y+83,14,0,2*Math.PI);g.stroke()
   }
   r(0,y,w,6,c);r(0,y+113,w,6,c)
  }
 },true)
}
function clockPier({box,panel,w,side},stone){
 const u=side===0?2.48-w/2:w/2-2.48;
 box(u,17.88,.16,5.05,35.76,.96,white,stone,5.05,4.16);
 for(let j=0;j<7;j++){
  const y=j*4.13+3.03;
  for(let k of j===6?[-1,0,1]:[-.61,.61]){
   const x=u+k*1.3;
   box(x,y,.671,1.13,2.76,.095,0x756f65);
   panel(x,y,.723,.89,2.58,0x9c9fa3,curtain('slate'),.122,.25);
   box(x,y-1.44,.71,1.36,.17,.31,0xc9c3b5);
   box(x,y,.74,.054,2.65,.08,metal)
  }
 }
 for(const [y,h,d] of [[.59,.53,.82],[5.21,.35,.91],[5.6,.18,.98],[25.3,.18,.9],[29,.37,1.03],[29.39,.18,.88],[34.13,.28,.92],[35.43,.37,1.08]]){
  box(u,y,d-.59,5.23+(d-.8)*2,h,1.18,0xd3cbbe,stone,5.3,4)
 }
 for(const y of [5.96,28.54,34.75])panel(u,y,.711,4.99,.57,white,tracery(),1.45);
 for(const dx of [-2.27,2.27])box(u+dx,32.21,.68,.22,6.35,.39,0xbfb7ac);
 panel(u,31.74,.677,4.14,4.14,white,dial())
}
export function taisei(scene,block,b){
 // Surveyed SW corner. The two historic elevations meet here.
 const k=frontage(scene,block,'大成大手町ビル',34.65,-402.69,.057);
 const stone=ashlar(),dark=curtain('slate'),sign=nameplate('大成大手町ビル','TAISEI OTEMACHI BUILDING');
 const w=30.92,d=59.3;
 k.box(w/2,15.27,-d/2,w-.24,30.54,d-.24,0xb8b2a6,stone,5.5,4);
 // Short service wing on the east return.
 k.box(32.31,15.28,-7.71,4.11,30.56,15.42,0xb2aca1,stone,5,4);
 const walls=k.sides(0,0,w,d);
 for(const f of walls){
  const {panel,box,w:W,side}=f;
  if(side===2||side===1){
   const x=side===1?7.69:0,span=side===1?W-15.38:W;
   panel(x,16,.018,span,26,white,dark,span/13.1,1.5);
   for(let i=0;i<=8;i++)box(x+span*(i/8-.5),15.24,.067,.34,30.48,.44,0xb2ad9f);
   for(let j=0;j<7;j++)box(x,4.14*j+3.8,.097,span,.6,.41,0xb9b2a8);
   continue
  }
  const front=side===0,span=front?34.18:W,q=span-8.8;
  const u=front?5.09+q/2-W/2:W/2-5.09-q/2;
  // Upper and lower arcades frame four continuous ribbons of mirror glass.
  box(u,15.48,-.113,q+7.22,30.96,.251,white,stone,5.26,4.14);
  panel(u,17.59,.052,q,15.93,white,dark,Math.round(q/1.08)/8,1);
  const posts=Math.round(q/1.08);
  for(let i=0;i<=posts;i++)box(u+q*(i/posts-.5),17.6,.126,.056,16,.168,0x475159);
  for(let j=0;j<=4;j++){
   const y=9.62+j*3.99;
   box(u,y,.153,q+.29,.38,.44,0xc7c4b8);
   box(u,y-.24,.209,q+.33,.099,.48,0x575856);
   panel(u,y-.066,.38,q,.083,0x857d76)
  }
  for(const y of [7.67,27.78]){
   const bays=Math.round(q/2.63);
   panel(u,y,.047,q,2.63,0xbcbcb6,dark,bays/8,.25);
   for(let j=0;j<=bays;j++){
    const a=u+q*(j/bays-.5);
    box(a,y,.217,.68,3.23,.497,white,stone,5.2,4.14);
    box(a,y+1.27,.21,.94,.29,.66,0xc6beb3);
    box(a,y-1.18,.21,.85,.2,.58,0xd6cfc4)
   }
  }
  for(const y of [5.81,9.28,26,29.57,30.86]){
   box(u,y,.205,q+.4,.27,.75,0xccc4b9);box(u,y-.21,.145,q+.4,.13,.52,0x9d9388)
  }
  for(const y of [5.22,30.15])panel(u,y,.139,q,.74,white,tracery(),q/3.54);
  for(let sign of [-1,1])box(u+sign*(q*.5+.24),15.58,.18,.62,31.16,.73,white,stone,5.2,4.14);
  const n=front?5:9,dx=q/n;
  for(let i=0;i<n;i++){
   const x=u+dx*(i-(n-1)/2);
   panel(x,2.43,.054,dx-.3,4.83,0xcaccca,curtain('hall'),.47,1,(i%2)*.5);
   if(i!==Math.floor(n/2))for(const s of [-1,0,1])box(x+s*dx*.237,2.48,.134,.083,4.89,.134,metal)
  }
  for(let j=0;j<=n;j++){
   const x=u+q*(j/n-.5);
   box(x,2.54,.168,.88,5.08,.77,white,stone,5.7,4.18);
   box(x,.46,.172,1.09,.92,.89,0x827d73);box(x,4.83,.17,1.25,.32,1,0xcec6b7)
  }
  entry(f,u,.08,dx-.93,sign,0xb6aa91);
  const far=u+(front?1:-1)*(q/2+1.98);
  box(far,15.76,.13,3.6,31.52,.69,white,stone,5.5,4.14);
  for(let i=0;i<7;i++)panel(far,2.95+i*4.13,.499,1.32,2.54,white,dark,.25,.25);
  box(far,31.84,.18,2.21,.66,.92,0xbab1a0);
  clockPier(f,stone)
 }
 // A narrower slab with solid shoulders, horizontal spandrels and a recessed crown.
 const low=30.57,high=b.h-4.85;
 k.box(15.3,(low+high)/2,-30,29.8,high-low,55,0xbfb9af,stone,6.6,5.38);
 for(const {w,side,panel,box} of k.sides(.4,-2.5,29.8,55)){
  const span=w-(side%2?6.15:10.7),h=high-low,div=h/20;
  panel(0,low+h/2,.037,span,h,white,curtain('blue'),Math.round(span/1.6)/8,5);
  for(let j=0;j<=20;j++)box(0,low+j*div,.062,span+.08,.83,.25,j%5?0x969697:0xbcb8b0);
  for(let s of [-1,1]){
   box(s*(span/2+.12),low+h/2,.128,.42,h,.58,0xd4cec3);
   box(s*(w/2-.94),low+h/2,.07,.29,h,.16,0x696962)
  }
 }
 k.box(15.3,high+2.4,-30,28.3,4.8,51.5,0x676e74);
 for(let i=0;i<8;i++)k.box(15.3,high+.52+i*.58,-30,28.6,.105,51.8,0xa29f96);
 k.finish()
}

export function northHall(scene,block,b){
 const k=frontage(scene,block,'大成大手町ビル・北側ホール',36.39,-462.27,.05);
 const h=b.h,w=20.88,d=26.08;
 k.box(w/2,h/2,-d/2,w-.13,h,d-.13,0x8c9b96);
 for(const f of k.sides(0,0,w,d)){
  if(!f.side)continue;
  const {w:W,panel,box,beam}=f,n=f.side===2?8:10;
  panel(0,h/2,0,W,h,0xb1c7bf,curtain('blue'),n/4,1.55);
  panel(0,3,.017,W,6,white,curtain('hall'),n/4,1);
  for(let a=0;a<=n;a++){
   const x=W*(a/n-.5);
   box(x,h/2,.174,.107,h,.47,0x748989);
   if(a<n)for(let j=0;j<3;j++)beam([x,6+j*6,.26],[x+W/n,12+j*6,.26],.062,0x99aaa8)
  }
  for(let j=1;j<=12;j++)box(0,1+1.98*j,.256,W+.64,j%3?.083:.24,.54,0x778481);
  if(f.side===3)entry(f,0,.39,5.47,nameplate('大成大手町ビル','TAISEI OTEMACHI BUILDING'))
 }
 k.finish()
}
