// Direct 1F–3F office escalators on the left of the Naka-dori approach.
// The two end levels are local to the model. villageLayout.js carries the
// same numbers to the walker: the northern lane rises, the southern lane
// comes down, and the 3F door opens into the south-east wing.
import * as T from '../lib/three.js';
import {express as EX} from './villageLayout.js';
const {sin,cos,PI}=Math;
const steel=0xb8c2ca,trim=0x535e66,rubber=0x22272a,white=0xffffff;

function finishes(surface){
 const steps=surface('atrium-combs',256,128,(g,w,h,r)=>{
  for(let i=0;i<2;i++){
   const y=i*64;
   r(0,y,w,64,i?'#919595':'#484f51');
   for(let u=0;u<w;u+=4){
    r(u,y,2,64,i?'#363837':'#151c22');
    r(u+2,y,1,64,i?'#e1e5e1':'#697071')
   }
   for(const u of [4,247])r(u,y,5,64,'#cbbb73');
   r(0,y+59,w,5,'#292f31');r(0,y,w,i?4:2,i?'#c9c297':'#cdd0c9')
  }
 });
 const glazing=surface('atrium-express-glass',256,128,(g,w,h,r)=>{
  const f=g.createLinearGradient(0,0,0,h);
  for(const [j,c] of ['#52838c','#d7efee','#a6c2c9','#54818b'].entries())f.addColorStop(j/3,c);
  r(0,0,w,h,f);r(0,0,3,h,'#53717c');
  for(const a of [75,81,132]){
   g.beginPath();g.moveTo(a,0);g.lineTo(a+12,0);g.lineTo(a-34,h);g.lineTo(a-46,h);
   g.fillStyle='#ffffff7a';g.fill()
  }
 });
 glazing.transparent=true;glazing.opacity=.33;glazing.depthWrite=false;glazing.side=T.DoubleSide;
 const fascia=surface('atrium-express-skirt',512,128,(g,w,h,r,R)=>{
  const f=g.createLinearGradient(0,0,0,h);
  for(const [j,c] of ['#3b474f','#859398','#d7dbdb','#acb9c1','#75838f'].entries())f.addColorStop(j/4,c);
  r(0,0,w,h,f);
  for(let i=0;i<2000;i++)r(w*R(),R()*h,41*R(),.72,R()<.5?'#25283113':'#ffffff19');
  r(0,0,2,h,'#48505b');r(2,0,1,h,'#f8fff8')
 });
 const guide=surface('atrium-office-lobby',1024,160,(g,w,h,r)=>{
  r(0,0,w,h,'#283238');r(0,6,w,2,'#91a3a0');r(0,h-8,w,2,'#91a3a0');
  g.fillStyle='#f7faf1';g.textBaseline='middle';
  g.font='bold 108px Arial,sans-serif';g.fillText('3F',62,87);
  r(249,29,2,103,'#bdcec9');
  g.font='bold 68px "Yu Gothic",sans-serif';g.fillText('オフィスロビー',321,62,650);
  g.font='33px Arial,sans-serif';g.fillText('O F F I C E   L O B B Y',325,123)
 });
 const portal=surface('atrium-office-door',512,512,(g,w,h,r)=>{
  const f=g.createLinearGradient(0,0,0,h);
  for(const [j,c] of ['#192730','#454c4c','#a2886d','#536068','#25323c'].entries())f.addColorStop(j/4,c);
  r(0,0,w,h,f);
  for(const x of [0,128,256,384]){
   r(x+5,0,79,h,'#85abbd25');r(x+69,0,21,h,'#d2eafd17');
   r(x+30,42,68,5,'#fff5c4');r(x+54,100,37,3,'#fdf3c5');
   r(x+97,81,9,341,'#252b3198')
  }
  for(const y of [296,308])r(0,y,w,4,'#ecf2f3aa')
 });
 return {steps,glazing,fascia,guide,portal}
}

export function atriumExpress({box,quad,panel,solid,beam,surface,opal,shade,lathe,slab}){
 const {steps,glazing,fascia,guide,portal}=finishes(surface);
 const {base,high,foot,start,end,head,z,span}=EX,run=start-end,rise=high-base;
 const slope=x=>base+(start-x)*rise/run;
 // Smooth transitions on either side of a constant pitch, and curved
 // newels on each landing. The rubber rail wraps continuously around them.
 const path=[[foot-.43,base],[start+.39,base],[start,base+.073],
  [start-.4,slope(start-.4)],[end+.4,slope(end+.4)],
  [end,high-.073],[end-.4,high],[head+.43,high]];
 function rail(v){
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,h]=path[i];
   quad([x,y+.135,v],[u,h+.135,v],[u,h+.99,v],[x,y+.99,v],white,glazing,i===4?12:1,1);
   for(const [dy,t,c] of [[.002,.21,steel],[.128,.125,trim],[.18,.043,0xdbe5e3],[.98,.055,steel],[1.03,.087,rubber]]){
    beam([x,y+dy,v],[u,h+dy,v],t,c)
   }
  }
  for(const sign of [1,-1]){
   const [x,y]=sign===1?path[0]:path.at(-1),pivot=[x,y+.64,v];
   let last=[x,y+1.03,v];
   for(let i=1;i<=12;i++){
    const a=i*PI/12,next=[x+sign*.39*sin(a),y+.64+.39*cos(a),v];
    quad(last,next,pivot,pivot,white,glazing);
    beam(last,next,.088,rubber);last=next
   }
   box(x,y+.176,v,.41,.34,.213,steel);
   box(x+.187*sign,y+.242,v,.059,.146,.154,trim)
  }
 }
 for(const s of [-1,1]){
  const c=z+s*span/2,L=c-.516,R=c+.516;
  const tread=(a,b,y,m=steps)=>quad([b,y,R],[b,y,L],[a,y,L],[a,y,R],white,m,1,.49);
  for(const v of [c-.625,c+.625])rail(v);
  const count=51;
  // Each lane owns its tread material; the animator moves those vertices.
  const moving=typeof steps.clone==='function'?steps.clone():steps;
  if(moving!==steps)moving.userData.escalator={x0:start,y0:base,x1:end,y1:high,pitch:run/count,travel:s};
  for(let j=-1;j<=count;j++){
   const x=start-j*run/count,u=x-run/count,y=base+j*rise/count,h=y+rise/count;
   panel(x,(h+y)/2,c,R-L,h-y,PI/2,white,moving,1,.494,0,.502);
   tread(u,x,h,moving)
  }
  for(let j=0;j<3;j++){
   tread(start+j*(foot-start)/3,start+(j+1)*(foot-start)/3,base);
   tread(head+j*(end-head)/3,head+(j+1)*(end-head)/3,high)
  }
  // Raised landing plates and directional indicators.
  box(foot+.369,.216,c,.749,.018,1.448,steel);
  for(let j=0;j<5;j++)box(foot+.09+j*.123,.226,c,.012,.005,1.423,trim);
  const v=c+s*.625;
  box(foot-.181,.628,v,.106,.159,.173,rubber);
  box(foot-.113,.63,v,.036,.05,.091,s<0?0xb83935:0x48cf9b)
 }
 // A continuous metal truss housing. The underside is visible from below.
 const north=z-span,south=z+span;
 for(const [x,y,u,h] of [[head,high,end,high],[end,high,start,base]]){
  for(const side of [-1,1]){
   const v=z+side*span,skin=[[x,y-.966,v],[u,h-.966,v],[u,h+.064,v],[x,y+.064,v]];
   quad(...(side<0?skin.reverse():skin),white,fascia,(u-x)/2.22,1);
   for(const [off,t,col] of [[-.951,.095,trim],[-.863,.055,steel],[.04,.119,steel]]){
    beam([x,y+off,v],[u,h+off,v],t,col)
   }
  }
  quad([x,y-.965,north],[u,h-.965,north],[u,h-.965,south],[x,y-.965,south],0x7c858a);
  for(const k of [-1,0,1])beam([x,y-.985,z+k],[u,h-.985,z+k],.053,trim)
 }
 // Directory next to the comb plates, at eye height approaching from the east.
 const info=surface('atrium-office-guide',384,768,(g,w,h,r)=>{
  const bg=g.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#242e33');bg.addColorStop(1,'#526067');r(0,0,w,h,bg);
  g.fillStyle='#fcfcf4';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 180px Arial,sans-serif';g.fillText('3F',w/2,157);
  r(29,270,w-58,2,'#9ca7ab');
  g.font='bold 44px "Yu Gothic",sans-serif';g.fillText('オフィスロビー',w/2,340,334);
  g.font='31px Arial,sans-serif';g.fillText('OFFICE LOBBY',w/2,401,334);
  g.font='39px "Yu Gothic",sans-serif';g.fillText('直通',w/2,549);
  g.font='90px Arial,sans-serif';g.fillText('↑',w/2,643)
 });
 const infoZ=south+.544;
 box(foot,.264,infoZ,.412,.099,.944,trim);
 box(foot,1.158,infoZ,.12,1.738,.88,steel);
 panel(foot+.067,1.158,infoZ,.843,1.694,PI/2,white,info);
 solid(foot,infoZ,.37,.901);
 // The flights themselves are closed on the street by villageStreetBlocked.
 shade(27.46,z,7.64,4.65,.214);
 lathe(20.4,z,[[.21,.444],[.43,.444,trim],[.465,.361,steel],[3.116,.315,steel],[3.276,.386,trim]],16);
 for(const s of [-1,1]){
  beam([20.4,3.113,z],[20.4,4.46,z+s*1.17],.258,steel);
  box(20.4,4.52,z+s*1.17,.51,.135,.52,trim)
 }
 solid(20.4,z,.759,.759);shade(20.4,z,3.1,3.1,.215);
 // A shallow cantilever with glazed balustrade around the stair opening.
 const a=6.18,b=head,n=-21.23,m=-15.24,k=(a+b)/2;
 slab(k,high-.424,(n+m)/2,b-a,.848,m-n,.119,0xd1d1c9);
 box(k,high-.75,n,b-a,.102,.056,trim);
 box(k,high-.094,n,b-a,.09,.074,steel);
 for(const x of [a+.244,b-.244]){
  box(x,high-.941,(n+m)/2,.148,.189,m-n-.12,trim);
  beam([x,high-1.06,n+.61],[x,high-3.724,m-.184],.193,steel)
 }
 for(let i=0;i<3;i++)box(k,high-.864,n+1.058+1.815*i,2.232,.042,.097,white,opal);
 function balustrade(x,v,u,w,count){
  const p=(t,h)=>[x+(u-x)*t,high+h,v+(w-v)*t];
  quad(p(0,.052),p(1,.052),p(1,1.084),p(0,1.084),white,glazing,count,1);
  for(const y of [.049,1.092])beam(p(0,y),p(1,y),.084,steel);
  for(let i=0;i<=count;i++)beam(p(i/count,.035),p(i/count,1.08),.047,trim)
 }
 balustrade(a,n,b,n,3);balustrade(a,n,a,m,5);
 balustrade(b,n,b,north,1);balustrade(b,south,b,m,1);
 // Third-floor lobby doorway inside a projecting metal reveal. The leaves
 // stand open against the jambs, so the landing walks straight through.
 const d=EX.door.z,dw=EX.door.x1-EX.door.x0,dk=(EX.door.x0+EX.door.x1)/2;
 for(const s of [-1,1]){
  box(dk+s*(dw/2+.26),high+1.65,d+.395,.52,3.3,.77,trim);
  box(dk+s*(dw/2-.03),high+1.341,d-.069,.079,2.695,.102,steel);
  panel(dk+s*(dw/2+.26),high+1.335,d-.012,.5,2.67,PI,white,portal);
  // Open leaf, folded back along the reveal.
  panel(dk+s*(dw/2-.07),high+1.3,d+.16,.42,2.6,s>0?-PI/2:PI/2,white,portal);
  box(dk+s*(dw/2-.07),high+2.62,d+.16,.06,.05,.42,steel)
 }
 box((a+dk-dw/2-.52)/2,high+1.65,d+.395,dk-dw/2-.52-a,3.3,.77,trim);
 box(dk,high+3.3,d+.395,dw+1.04,.4,.77,trim);
 box(dk,high+2.685,d-.089,dw+.6,.099,.197,trim);
 panel(dk,high+3.005,d-.036,Math.min(3.55,dw+.4),.552,PI,white,guide);
 box(dk,high+3.34,d-.305,dw+.9,.127,1.455,steel);
 for(let i=-1;i<=1;i++)box(dk+.812*i,high+3.27,d-.667,.256,.047,.174,white,opal);
 panel(b+.025,high-.395,z,3.52,.55,PI/2,white,guide);
 panel(k,high-.395,n-.033,3.52,.55,PI,white,guide)
}
