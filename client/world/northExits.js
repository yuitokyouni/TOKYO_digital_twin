// The four public stairs around Marunouchi North intersection. Use the plaza
// photographs for the sections, not as textures. Unlabelled frosted enclosures
// are surface features only. The widths/risers are fitted to the city grid.
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';
import {northExits,exitHeight} from '../sim/northExits.js';
import {northRoutes} from '../sim/northPlan.js';
import {ashlar,shrubs} from './streetBays.js';
const white=0xffffff,iron=0x455258,nickel=0xa7b5b7;
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const glazing=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.205,side:T.DoubleSide,depthWrite:false});
function metro(){
 return surface('marunouchi-metro-cube',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#ecf1ed');r(6,6,244,244,'#0088b6');
  g.strokeStyle='#f6fcf6';g.lineWidth=18;g.lineCap='round';g.beginPath();
  g.moveTo(58,184);g.bezierCurveTo(-16,4,155,122,155,152);
  g.bezierCurveTo(155,180,101,180,101,152);
  g.bezierCurveTo(101,122,272,4,198,184);g.stroke()
 })
}
function sign(w,turn=0){
 return surface('marunouchi-stairs-'+w.n+'-'+turn,896,156,(g,W,H,r)=>{
  r(0,0,W,H,'#263c40');r(8,8,153,H-16,'#f3cb52');g.textAlign='center';g.fillStyle='#242d33';
  g.font='bold 73px sans-serif';g.fillText(turn?(turn>0?'←':'→'):'M'+w.n,85,105,139);
  g.fillStyle='#fffef7';g.font='bold 57px sans-serif';g.fillText('東京駅　丸ノ内線・JR線',525,73,651);
  g.font='34px sans-serif';g.fillText('Tokyo Sta.  /  Marunouchi Line  /  JR Lines',525,131,654)
 })
}
function stair(scene,block,w,indoor=false){
 const {n,x,z,width,length:L,yaw,top}=w;
 const {box,panel,beam,solid,finish}=facadeTools(scene,block,'東京駅 M'+n,x,z,Math.PI-yaw);
 const stone=n===10,dark=n!==9,frame=stone?0xceccc3:dark?0x3f5355:0xe3e3db;
 const H=width/2,bottom=top-3.8,plinth=stone?0xbab9b2:0x546058;
 const tile=ashlar(),h=top+3.22,at=d=>exitHeight(w,d);
 const slab=(a,b,y)=>box(0,y-.11,(a+b)/2,width+.005,.22,b-a+.004,0xb7b9b5,unlit);
 const [f1,f2]=w.flights;
 slab(0,f1.a,top);slab(f1.b,f2.a,top-1.9);slab(f2.b,w.seam,bottom);
 for(const f of w.flights){
  const pitch=(f.b-f.a)/12;
  for(let j=0;j<12;j++){
   const d=f.a+j*pitch,y=at(d+pitch);
   box(0,y-.161,d+pitch/2,width,.322,pitch+.002,j%2?0xb0b4b5:0xaab0b1,unlit);
   box(0,y+.006,d+pitch-.029,width-.02,.012,.05,0x344347,unlit);
   for(const s of [-1,1])box(s*(H-.13),y+.008,d+pitch-.029,.22,.017,.047,0xeee5c6,unlit)
  }
 }
 for(let i=-7;i<=7;i++)for(let j=0;j<3;j++)box(.184*i,top+.009,.11+j*.115,.144,.018,.081,0xdca941);
 for(const s of [-1,1]){
  const u=s*(H+.12);
  box(u,top-1.904,L/2,.24,3.82,L,0xb4b4aa,unlit);
  for(let i=1;i<7;i++)box(u,top-.53*i,L/2,.249,.014,L,0x878b87,unlit);
  box(u,top+.461,L/2,.36,.94,L,plinth,stone?tile:undefined,3.48,3.14);
  box(u,top+.935,L/2,.384,.058,L,0xb2b8b2);
  solid(u,L/2,.36,L);
  for(const [a,b] of [[.15,f1.a],[f1.a,f1.b],[f1.b,f2.a],[f2.a,f2.b],[f2.b,L-.04]]){
   const t=s*(H-.108);
   beam([t,at(a)+.805,a],[t,at(b)+.805,b],.063,iron);
   beam([t,at(a)+.85,a],[t,at(b)+.85,b],.045,nickel);
   beam([t,at(a)+.795,a],[u,at(a)+.695,a],.034,iron)
  }
  if(stone){
   for(let d of [.38,1.39,L-1.39,L-.38]){
    box(u,(h+top)/2+.2,d,.465,h-top+.4,.452,frame,tile,3.94,3.78);
    box(u,h+.29,d,.485,.2,.466,0xc6c6be)
   }
   for(let d=1;d<L;d+=1.44)box(u,top+1.12,d,.057,.42,.055,iron);
   box(u,top+1.32,L/2,.075,.074,L-.34,iron);
   box(u,h+.07,L/2,.382,.559,L+.46,frame,tile,5.12,4.25);
   box(u,h+.061,L/2,.396,.04,L+.46,iron)
  }else{
   panel(u,top+2.01,L/2,L,2.12,s*Math.PI/2,0x86ccd1,glazing);
   for(let j=0;j<=8;j++){
    const d=.092+(L-.184)*j/8,t=j===0||j===8?.154:.05;
    box(u,top+2,d,t,2.13,t,frame);
    for(const y of [1.12,2.845])box(u,top+y,d,.076,.034,.166,nickel)
   }
   box(u,top+3.016,L/2,.15,.154,L+.24,frame)
  }
 }
 box(0,h-.105,L/2,width+.93,.215,L+.48,frame);
 for(const s of [-1,1])box(0,h+.07,L/2+s*(L/2+.19),width+.93,.14,.108,frame);
 for(let i=0;i<6;i++){
  box(0,h-.218,.33+i*(L-.66)/5,width,.021,.026,iron);
  if(i%2===1)for(const s of [-1,1])box(.52*s,h-.233,.09+i*(L-.66)/5,.17,.017,.16,0xfff2cd,unlit)
 }
 // The back parapet is above the B1 opening. Keep it clear of the return
 // spawn and put the station sign in sight from the descent.
 box(0,top+.213,L+.126,width+.55,1.385,.29,plinth);solid(0,L+.126,width+.55,.29);
 // A view of the continuation below the lip. Do not cap the passage
 // immediately behind the sign. Real B1 takes over at w.seam.
 if(!indoor){
  // Look into the first real turn. Positive local x points to the left of
  // the descending walker. Only the B1 scene owns this strip for collision.
  const [,span,line]=northRoutes.find(([id])=>id==='M'+n);
  const [cx,cz]=line.at(-2),[px,pz]=line.at(-3);
  const side=Math.sign((px-cx)*Math.cos(Math.PI-yaw)-(pz-cz)*Math.sin(Math.PI-yaw));
  const turn=w.seam+Math.hypot(cx-w.hall.x,cz-w.hall.z),end=turn+(n===11?3.15:span/2);
  const a=w.seam,d=end-a;
  slab(a,end,bottom);
  box(0,bottom+1.62,end+.08,width+.44,3.35,.16,0xbfbfb8,unlit);
  box(0,bottom+3.42,a+d/2,width,.24,d,0x8b9290,unlit);
  for(const s of [-1,1]){
   const length=s===side?turn-a-1.85:d;
   box(s*(H+.06),bottom+1.65,a+length/2,.14,3.33,length,0xc3c6c3,unlit)
  }
  const tail=end-turn-1.85;
  box(side*(H+.06),bottom+1.65,end-tail/2,.14,3.33,tail,0xc3c6c3,unlit);
  box(0,bottom+.085,end-.012,width,.17,.04,0x5a6260,unlit);
  for(const s of [-1,1]){
   const length=s===side?turn-a-1.85:d;
   box(s*(H-.025),bottom+.085,a+length/2,.06,.17,length,0x5a6260,unlit);
   for(let y=.58;y<3.3;y+=.58)
    box(s*(H-.012),bottom+y,a+length/2,.016,.012,length,0xa2a6a2,unlit)
  }
  for(let y=.58;y<3.3;y+=.58)box(0,bottom+y,end-.009,width,.012,.02,0xa2a6a2,unlit);
  const reach=4.5;
  box(side*(H+reach/2),bottom-.11,turn,reach,.22,3.7,0xb7b9b5,unlit);
  box(side*(H+reach/2),bottom+3.42,turn,reach,.24,3.7,0x8b9290,unlit);
  for(const s of [-1,1])box(side*(H+reach/2),bottom+1.65,turn+1.85*s,reach,3.33,.1,0xc3c6c3,unlit);
  box(side*(H+reach),bottom+1.65,turn,.1,3.33,3.7,0xc3c6c3,unlit);
  box(0,bottom+.012,(a+turn)/2,.32,.018,turn-a,0xe5b73b,unlit);
  box(side*(H+reach)/2,bottom+.012,turn,H+reach,.018,.32,0xe5b73b,unlit);
  box(0,bottom+3.285,turn,2.7,.03,.26,white,unlit);
  box(0,bottom+2.49,L+.71,2.97,.54,.21,iron);
  panel(0,bottom+2.49,L+.595,2.95,.508,Math.PI,white,sign(w,side));
 }
 if(n!==9)panel(0,h-.099,-.257,2.77,.48,Math.PI,white,sign(w));
 else panel(0,top+.567,L-.033,2.04,.364,Math.PI,white,sign(w));
 if(n===8||n===10){
  const u=H-.045;
  box(u,h+.713,1.58,.11,1.47,.11,iron);
  box(u,h+1.263,1.58,.852,.852,.852,0xe0e2df);
  for(let i=0;i<4;i++){
   const a=Math.PI/2*i;
   panel(u+.43*Math.sin(a),h+1.263,1.58+.43*Math.cos(a),.85,.85,a,white,metro())
  }
 }
 finish()
}
// The lookout on B1 uses the very same flight as outdoors, translated
// vertically to the local floor origin. No second collision volume.
export function northStairViews(scene){
 for(const w of northExits)stair(scene,()=>{},{...w,top:3.8},true)
}
function screens(scene,block){
 const k=facadeTools(scene,block,'丸の内北口 採光部と植栽',0,0,0);
 const {box,beam,solid}=k;
 // Frosted panels are distinct from the clear stair canopies.
 const opal=surface('tokyo-opal-screen',384,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,w,h);
  ['#e6f5e9','#b2d6c8','#90b3a8','#b1c6be'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);r(0,0,w,7,'#e1faf1');r(w/2,0,3,h,'#699186')
 });
 for(const [x,z,w,d,h] of [[-1.99,-156.39,1.93,3.37,3.48],[48.22,-147.27,3.85,2.29,3.86],[61.74,-144.84,4.31,3.48,3.91]]){
  box(x,.49,z,w+.25,.98,d+.25,0x948c79);solid(x,z,w+.25,d+.25);
  box(x,h/2+.48,z,w,h-.96,d,white,opal);
  for(const side of [-1,1]){
   const a=z+side*(d/2+.018);
   box(x,h,a,w,.044,.055,0x889b94);
   box(x,1,a,w,.092,.075,iron);
   beam([x-w*.3,h-.35,a],[x+w*.3,h-1.47,a],.029,0x809d97);
   box(x+side*w/2,(h+1)/2,z,.055,h-1,d+.09,0x98a8a2)
  }
 }
 for(const [x,z,w] of [[46.83,-149.42,11.83],[62,-148.47,6.8],[-3.61,-172.6,3.44]]){
  shrubs({box,panel:(a,b,c,d,e,...args)=>k.panel(a,b,c,d,e,Math.PI,...args)},x,z,w);solid(x,z,w,.9)
 }
 // Low guard rail along the long edge, away from the crossing.
 for(const [a,b,z] of [[36.3,54.1,-150.36],[60,64.2,-149.4]]){
  for(let x=a;x<=b;x+=1.92)box(x,.431,z,.053,.867,.053,iron);
  for(const y of [.31,.82])box((a+b)/2,y,z,b-a,.045,.045,iron);
  solid((a+b)/2,z,b-a,.05)
 }
 k.finish()
}
export function buildNorthExits(scene,block){
 for(const w of northExits)stair(scene,block,w);
 screens(scene,block)
}
