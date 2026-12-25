// Entrance proportions and sill (5.5 m high, width and run estimated):
// https://jp.toto.com/tsushin/2017_newyear/mizumawari.htm
// Bamboo/chestnut shoe cabinets, seasonal display, tatami:
// https://hoshinoresorts.com/ja/hotels/hoshinoyatokyo/sp/story5/
import * as T from '../lib/three.js';
const {PI,sin,cos,min,max}=Math,H=PI/2;
const raised=.20,half=1.65,top=5.5,seam=3.94;
const edge=x=>4.35+.06*cos(x*4)-.085*sin(x*2.3)+.12*Math.exp(-((x+1.12)**2)/.044);
// Match the live edge of the timber, easing the camera over the single step.
export function hoshinoyaFloor(x,z){
 return raised*min(1,max(0,.5+(edge(x)-z)*3.6))
}
export function genkan({add,box,plane,canvas,cyl,shadow,random,block,orb}){
 const dark=0x251c17,oak=0x86583c,lit='light',trim=0xa07b52;
 const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const ramp=(g,x,y,u,v,...tones)=>{
  const t=g.createLinearGradient(x,y,u,v);
  tones.forEach((c,i)=>t.addColorStop(i/(tones.length-1),c));return t
 };
 const wool=canvas(512,768,(g,w,h)=>{
  fill(g,ramp(g,0,0,0,h,'#c9bfae','#948e82','#776f66','#493d31'),0,0,w,h);
  for(let i=0;i<23000;i++)fill(g,random()<.5?'#4c472e0e':'#e1d8cc1a',w*random(),h*random(),2.1,3)
 });
 for(let s of [-1,1]){
  block(s*(half+6.5),0,13,25);
  box(s*(half+.16),top/2,0,.3,top,24,dark);
  box(s*half,.17,0,.06,.34,24,dark);
  box(s*half,top-.13,0,.16,.26,24,dark)
 }
 // Pale plaster with a narrow wash from above. Deep reveals in the right wall.
 for(let i=-3;i<=3;i++)plane(half,top/2,i*3.5,3.5,top,-H,wool);
 for(let z of [-7.69,-3.06,1.57,8.54]){
  const w=z>2?.98:1.64;
  for(let s of [-1,1])box(half-.032,1.46,z+s*w/2,.09,2.92,.042,dark);
  box(half-.038,2.91,z,.13,.087,w+.13,z>2?dark:trim);
  box(half-.015,1.46,z,.032,2.87,w-.045,0x5d554d,0,lit);
  box(half-.055,1.3,z+.34*w,.1,.21,.027,trim);
  if(w>1)box(half-.037,1.46,z,.024,2.88,.017,dark)
 }
 // Generous individual compartments with woven hexagonal infill in a timber surround.
 const screen=canvas(384,320,(g,w,h)=>{
  fill(g,'#302117',0,0,w,h);
  fill(g,ramp(g,0,0,w,h,'#925c36','#613f2a','#b68354'),5,5,w-10,h-10);
  fill(g,'#291606',19,19,w-38,h-38);
  fill(g,ramp(g,0,0,w,h,'#673b1a','#30211b','#a1662c'),26,26,w-52,h-52);
  g.save();g.beginPath();g.rect(26,26,w-52,h-52);g.clip();
  g.translate(w/2,h/2);
  for(let k=0;k<3;k++){
   for(let i=-9;i<=9;i++){
    const x=35*i;
    fill(g,'#1d130bdd',x-8,-300,16,600);
    fill(g,'#bd8e60',x-6,-300,12,600);
    fill(g,'#65472c',x-5,-300,2,600);
    fill(g,'#edc989',x+2,-300,2,600)
   }
   g.rotate(PI/3)
  }
  g.restore();
  fill(g,'#fbd59b',18,h-21,w-36,3);
  fill(g,ramp(g,0,0,0,h,'#1007027f','#21130111','#fff4e21a'),0,0,w,h)
 });
 for(let b=0;b<6;b++){
  const z=9.85-3.94*b;
  box(-half+.01,top/2,z+1.97,.127,top,.166,0x463a31);
  for(let i=0;i<6;i++)for(let j=0;j<10;j++){
   const u=z+(i-2.5)*.625;
   const glow=.52+.47*(j/9)+.065*random();
   const c=new T.Color(glow,glow*.945,glow*.89);
   plane(-half+.02,.575+j*.493,u,.625,.493,H,screen,c);
   if(j===0)box(-half+.02,.292,u,.068,.07,.627,trim)
  }
 }
 // Blackened timber coffers and warm recessed panels, three across the passage.
 const panel=canvas(192,192,(g,w,h)=>{
  const s=g.createRadialGradient(w/2,h/2,0,w/2,h/2,128);
  s.addColorStop(0,'#a18458');s.addColorStop(.72,'#705238');s.addColorStop(1,'#1e1613');
  fill(g,s,0,0,w,h);
  for(let k=0;k<w;k+=3)fill(g,'#281b1930',k,0,1,h)
 });
 box(0,top+.04,0,3.4,.08,24,dark);
 for(let j=0;j<24;j++){
  box(0,top-.058,j-12,3.3,.116,.091,dark);
  for(let i=-1;i<=1;i++){
   plane(i*1.08,top-.011,j-11.5,1.08,1,0,panel,0xffffff,H);
   if(j%4===0&&i)cyl(i*1.08,top-.036,j-11.5,.082,.02,0xfff3c5,lit)
  }
 }
 for(let x of [-.54,.54])box(x,top-.055,0,.085,.11,24,dark);
 // Shaded stone doma, continuous tatami and a single rough-edged slab.
 const stone=canvas(512,1024,(g,w,h)=>{
  fill(g,ramp(g,0,0,w,0,'#241e17','#786a5c','#53473f','#403730','#211f1a'),0,0,w,h);
  for(let i=0;i<24000;i++)fill(g,random()<.5?'#14191715':'#f8edc716',random()*w,random()*h,2,1);
  for(let i=0;i<4;i++)fill(g,'#1b161559',i*128,0,1,h);
  for(let i=0;i<10;i++)fill(g,'#14120e69',0,i*h/10,w,1.5);
  fill(g,ramp(g,0,0,0,h,'#110a05ad','#170f0512','#fff3d423'),0,0,w,h)
 });
 plane(0,0,8,3.34,8.08,0,stone,0xffffff,-H);
 const tatami=canvas(512,512,(g,w,h)=>{
  fill(g,ramp(g,0,0,w,0,'#65503b','#c4a575','#dfc798','#d7b888','#957857','#5b4a33'),0,0,w,h);
  for(let j=0;j<h;j+=3)fill(g,'#40231636',0,j,w,.85);
  for(let i=0;i<4500;i++)fill(g,'#fffbd32a',random()*w,random()*h,11,.67);
  for(let j=0;j<4;j++)fill(g,'#432f269e',0,128*j,w,1.5);
  for(let x of [19,493])fill(g,'#482f1f',x-4,0,8,h);
  fill(g,ramp(g,0,0,0,h,'#211c1742','#fff7db38','#211c1742'),0,0,w,h)
 });
 for(let j=0;j<4;j++)plane(0,raised,seam-(j+.5)*4,3.33,4,0,tatami,0xffffff,-H);
 const v=[],uv=[],ix=[];
 for(let i=0;i<=48;i++){
  const x=half*(i/24-1),z=edge(x),n=i*4;
  v.push(x,raised,seam,x,raised,z,x,.151,z+.015,x,0,z-.059);
  uv.push(i/48,1,i/48,.6,i/48,.5,i/48,0);
  if(i)for(let k=n;k<n+3;k++)ix.push(k-4,k-3,k,k,k-3,k+1)
 }
 const slab=new T.BufferGeometry();
 slab.setAttribute('position',new T.Float32BufferAttribute(v,3));
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2));slab.setIndex(ix);
 const grain=canvas(512,128,(g,w,h)=>{
  fill(g,ramp(g,0,0,0,h,'#ae8055','#e5c18c','#d4a16e','#714529','#302018'),0,0,w,h);
  for(let i=0;i<1100;i++)fill(g,random()<.5?'#3015031d':'#fffbd023',random()*w,random()*h,random()*136,1)
 });
 add(slab,0,0,0,1,1,1,0xffffff,0,grain);slab.dispose();
 box(1.34,.219,5.29,.485,.436,1.26,dark);
 box(1.34,.444,5.29,.517,.06,1.297,0x523d2c);
 block(1.34,5.29,.54,1.32);shadow(1.34,5.29,1.3,2.43,0,.009);
 // Small seasonal display at the end of the corridor. Reception is upstairs.
 box(0,top/2,-11.92,3.48,top,.3,0xf7ddb4,0,lit);
 for(let x of [-1.4,-.7,0,.7,1.4])box(x,top/2,-11.735,.038,top,.04,trim);
 for(let i=0;i<7;i++)box(0,.3+i*.8,-11.732,3.4,.035,.045,trim);
 box(0,.58,-11.05,1.92,.76,1.15,dark);box(0,.98,-11.05,2.01,.1,1.22,oak);
 block(0,-11.3,3.5,1.82);
 cyl(0,1.22,-11.05,.38,.38,0x262d2c);
 for(let j=0;j<7;j++){
  const a=.83*sin(j*3.97),t=1.02+.67*cos(j*1.9);
  box(-sin(a)*t*.5,1.36+cos(a)*t*.5,-11.05,.018,t,.018,0x3b291f,0,null,0,a);
  for(let n=0;n<7;n++){
   const r=t*(.73+.3*random());
   add(orb,-sin(a)*r+.1*random(),1.36+cos(a)*r,-11.05+.1*random(),.144,.058,.13,n%2?0xb33e1a:0x723a1d,a)
  }
 }
 box(0,top/2,11.92,3.4,top,.22,0xac7248);
 for(let x=-1.6;x<=1.6;x+=.08)box(x,top/2,11.78,.032,top,.069,oak);
 for(let s of [-1,1])box(s*.135,1.14,11.69,.044,.83,.14,dark);
 block(0,11.98,3.4,.54)
}
