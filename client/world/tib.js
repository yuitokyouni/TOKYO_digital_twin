// Tokyo Innovation Base, looking from the Kotsu Kaikan garage.
// https://tib.metro.tokyo.lg.jp/posts/H5C9gmtz (1F expansion in May 2025)
// The low roof, setback of the upper volume and door bays are estimates.
// Use the PLATEAU south edge as the local X axis and retain the parcel outline.
import * as T from '../lib/three.js';
import {surface,facadeTools,glass} from './marunouchi.js';

function tibSign(){
 return surface('tib-entry',1024,160,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#f6f7f5');
  const inks=['#6ae2f6','#928ff2','#ffc24b','#ef9ed3','#66e7b3'];
  for(let i=0;i<47;i++){
   g.fillStyle=inks[i%inks.length]+'90';
   g.beginPath();g.arc(505+rand()*520,rand()*h,5+rand()*36,0,Math.PI*2);g.fill()
  }
  g.fillStyle='#131418';g.font='900 148px "DejaVu Sans",Arial,sans-serif';g.fillText('TiB',21,132,231);
  g.font='bold 39px "DejaVu Sans",Arial,sans-serif';
  ['Tokyo','Innovation','Base'].forEach((line,i)=>g.fillText(line,266,52+i*39,210))
 })
}
export function tib(scene,block,b){
 const [x1,z1]=b.p[5],[x2,z2]=b.p[4],x=(x1+x2)/2,z=(z1+z2)/2;
 const yaw=-Math.atan2(z2-z1,x2-x1),c=Math.cos(yaw),s=Math.sin(yaw);
 const p=b.p.map(([a,d])=>[c*(a-x)-s*(d-z),s*(a-x)+c*(d-z)]);
 const {box,panel,quad,solid,beam,finish}=facadeTools(scene,block,'Tokyo Innovation Base',x,z,yaw);
 const white=0xffffff,metal=0xadb2b2,black=0x292e31,red=0xc13a37;
 const ribs=surface('tib-ribbed-sheet',128,32,(g,w,h,r)=>{
  r(0,0,w,h,'#c6c9c8');
  for(let i=0;i<w;i+=16){r(i,0,4,h,'#999fa1');r(i+4,0,3,h,'#e1e2de')}
 },true);
 const v=([a,d],h)=>[a,h,d],wallH=5.85;
 p.forEach((a,i)=>{
  const d=p[(i+1)%p.length],n=Math.hypot(d[0]-a[0],d[1]-a[1]);
  quad(v(d,0),v(a,0),v(a,wallH),v(d,wallH),i===4?0xbfc0c2:white,ribs,n/1.15)
 });
 for(const [i,j,k] of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
  quad(v(p[i],wallH),v(p[k],wallH),v(p[j],wallH),v(p[i],wallH),0x999896)
 }
 // Keep the highest point behind the lower street-facing hall.
 box(.4,(b.h+wallH)/2,-50,46,b.h-wallH,55,0xe0dfdb);
 for(const y of [10,15.4,20.8]){
  panel(.4,y,-22.46,45.8,3.95,0,white,glass('bronze'),4,1);
  box(.4,y-2,-22.36,46,.21,.46,metal)
 }
 // Diffuse glazing on the west bays, dark entrance glass at the centre.
 const frosted=surface('tib-diffuse',256,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,17,h);
  t.addColorStop(0,'#738788');t.addColorStop(.7,'#b5c0b5');t.addColorStop(1,'#96a39e');
  r(0,0,w,h,t);r(0,0,w,5,'#29323140');r(60,0,68,h,'#fffaed22')
 });
 const doors=surface('tib-glass',512,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,12,h);
  t.addColorStop(0,'#232e31');t.addColorStop(.5,'#60797d');t.addColorStop(.79,'#344448');t.addColorStop(1,'#797a71');
  r(0,0,w,h,t);
  for(let i=0;i<4;i++){
   const x=i*128;r(x+4,0,116,h,i%2?'#e9f7ff0d':'#15232419');
   r(x+10,20,107,5,'#ffeabe');r(x+22,44,80,3,'#fff0ce');
   r(x+9,76,106,119,'#2032375e');r(x+13,80,96,110,'#ceedee20');
   r(x+2,134,123,6,'#ffffff90');r(x,245,128,11,'#172429')
  }
 });
 const half=p[4][0],width=2*half,bay=width/8;
 // Folded roof, projecting eave and visible soffit.
 quad([-half,5.42,2.9],[half,5.42,2.9],[half,9.05,-22.5],[-half,9.05,-22.5],0xe9938b,ribs,32);
 for(const a of [-half,half]){
  const lo=[a,wallH,-22.5],hi=[a,9.05,-22.5],eave=[a,wallH,0];
  quad(eave,a>0?lo:hi,a>0?hi:lo,eave,metal)
 }
 box(0,5.28,1.39,width,.26,2.94,0x737779);
 box(0,5.34,2.88,width,.26,.17,red);
 box(0,5.18,2.89,width,.07,.16,metal);
 box(0,.27,.075,width,.5,.15,0x585b5a);
 for(let i=0;i<=8;i++){
  const a=(i-4)*bay;
  box(a,2.6,.18,.19,5.2,.26,metal);
  box(a,5.02,1.4,.18,.25,2.85,black);
  if(i>0&&i<8&&i!==4){
   box(a,2.56,2.03,.15,5.1,.17,0x41494c);solid(a,2.03,.15,.17);
   if(Math.abs(i-4)>1)beam([a,4.1,2.03],[a,5,.78],.1,metal)
  }
  if(i===8)continue;
  const mid=a+bay/2,entry=i===3||i===4;
  const h=entry?3.32:3.02,base=entry?.12:.48;
  panel(mid,base+h/2,.17,bay,h,0,white,entry?doors:i<3||i===7?frosted:glass('retail'));
  for(let j=1;j<4;j++)box(a+j*bay/4,base+h/2,.22,.073,h,.095,entry?black:metal);
  box(mid,base+h,.22,bay,.12,.12,entry?black:metal);
  if(entry){
   box(mid,1.18,.29,bay,.044,.05,metal);
   box(mid,1.3,.315,.05,.64,.06,metal)
  }
 }
 // Projecting sign, recessed door lintel and overhead lighting.
 box(0,4.25,.63,12.2,1.75,1.26,black);
 panel(0,4.25,1.27,12.08,1.68,0,white,tibSign());
 for(let i=-3;i<=3;i++)box(i*bay,5.11,1.51,3.1,.05,.13,0xfff2cc);
 finish()
}
