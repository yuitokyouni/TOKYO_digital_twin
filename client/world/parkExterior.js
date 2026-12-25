// Marunouchi Park Building. Measured PLATEAU footprint, high rise and cut plane.
// Corner https://officee.jp/detail/40193/414831/ and https://www.office-navi.jp/floor/O-02025572-027/
// Garden https://co-trip.jp/article/717043 and https://mira47.livedoor.blog/archives/960168.html
// Bay spacing, retail interiors and portal positions are visual estimates.
import {surface,facadeTools,masonry} from './marunouchi.js';
import {frontage} from './frontage.js';
import {arcade,komatsu,curtainWall,lobby} from './parkEast.js';
const {hypot,PI,round}=Math,ink=0x2e3030,cream=0xe2d9ca,steel=0x435657,white=0xffffff;

// Share the material batches between all facets of the garden curve.
function frame(t,a,b){
 const w=hypot(a[0]-b[0],a[1]-b[1]),c=(a[0]-b[0])/w,s=(b[1]-a[1])/w;
 const point=([u,y,v])=>[(a[0]+b[0])/2+c*u+s*v,y,(a[1]+b[1])/2-s*u+c*v];
 const quad=(a,b,c,d,...p)=>t.quad(point(a),point(b),point(c),point(d),...p);
 const panel=(x,y,z,W,H,r,...p)=>t.panel(...point([x,y,z]),W,H,r+Math.atan2(s,c),...p);
 function box(x,y,z,W,H,D,col,m,U,V){
  const l=x-W/2,r=x+W/2,h=y+H/2,b=y-H/2,d=z-D/2,f=z+D/2;
  const face=(A,B,C,E,L)=>quad(A,B,C,E,col,m,U?L/U:1,V?H/V:1);
  face([l,b,f],[r,b,f],[r,h,f],[l,h,f],W);
  face([r,b,d],[l,b,d],[l,h,d],[r,h,d],W);
  face([l,b,d],[l,b,f],[l,h,f],[l,h,d],D);
  face([r,b,f],[r,b,d],[r,h,d],[r,h,f],D);
  quad([l,h,f],[r,h,f],[r,h,d],[l,h,d],col);
  quad([l,b,d],[r,b,d],[r,b,f],[l,b,f],col)
 }
 const beam=(a,b,...p)=>t.beam(point(a),point(b),...p);
 const k={quad,box,panel,beam,w};
 return {...k,...frontage(k,surface)}
}

function plaque(k,x,y,z,w,h,label,dark='#292822',light='#fff2d5'){
 const m=surface('park-sign-'+label,768,96,(g,W,H,r)=>{
  r(0,0,W,H,dark);g.fillStyle=light;g.font='bold 53px sans-serif';g.textAlign='center';
  g.fillText(label,384,67,690)
 });
 k.box(x,y,z,w+.11,h+.08,.085,0x77644b);
 k.panel(x,y,z+.046,w,h,0,white,m)
}

function lanternTower(k,visible){
 const {box,w,panel}=k;
 if(visible)arcade(k,w,komatsu(),1,0,false);
 else box(0,4.15,-.16,w,8.36,.32,white,komatsu(),4,3);
 box(0,19.93,-.09,w,23.2,.35,white,masonry(false),11,12);
 for(const y of [8.5,24.86,25.14,30.95,31.48])box(0,y,.075,w+.28,.17,.48,0xc4bcac);
 for(const s of [-1,1])box(s*(w/2-.18),19.95,.083,.36,23.05,.19,cream);
 if(!visible)return;
 const arch=surface('park-corner-arch',256,448,(g,W,H,r)=>{
  r(0,0,W,H,'#dbd6cc');g.beginPath();g.arc(128,128,119,PI,2*PI);
  g.lineTo(247,H);g.lineTo(9,H);g.closePath();g.clip();
  const a=g.createLinearGradient(0,0,W,H);a.addColorStop(0,'#81adb1');a.addColorStop(1,'#32494b');
  r(0,0,W,H,a);g.strokeStyle='#242e2b';g.lineWidth=20;g.stroke();
  for(let x of [65,128,191])r(x,0,5,H,'#263537');
  for(let y of [128,246,360])r(0,y,W,6,'#263537')
 });
 box(0,17.44,.091,2.64,14.18,.115,ink);
 panel(0,17.44,.158,2.39,13.88,0,white,curtainWall(),.15,.44);
 for(let x of [-.63,0,.63])box(x,17.44,.174,.048,13.97,.048,ink);
 for(let y of [13.8,17.4,21])box(0,y,.178,2.41,.085,.06,ink);
 panel(0,28.06,.093,2.64,4.84,0,white,arch);
 box(0,25.59,.28,3.12,.17,.79,cream);
 box(0,26.21,.55,2.96,.071,.096,ink);
 for(let i=-8;i<=8;i++)box(i*.18,25.93,.55,.042,.59,.046,ink)
}

function glass(k,x,w,base,top,glass=curtainWall()){
 const {panel,box}=k,n=Math.max(1,round(w/1.72)),h=top-base;
 panel(x,(base+top)/2,.04,w,h,0,white,glass,n/20,h/29);
 for(let i=0;i<=n;i++){
  const u=x+(i/n-.5)*w;
  box(u,(base+top)/2,.103,i%4?.066:.16,h,.17,steel);
  if(!(i%4))box(u,(base+top)/2,.209,.061,h,.06,0x908978)
 }
 for(let y=base;y<top;y+=4.15)box(x,y,.083,w,.101,.129,steel)
}

function streets(k,north){
 const {w,box,panel}=k,L=north?20.5:0,W=w-L,X=L/2;
 if(north)arcade(k,L,komatsu(),5,(L-w)/2,false);
 glass(k,0,w,8.4,25.13);
 box(0,25.22,.03,w+.28,.44,.92,steel);
 box(0,25.48,.06,w+.23,.11,1.11,0x988c7c);
 box(0,8.23,0,w,.37,.67,ink);
 box(X,4.3,-1.37,W,8.5,.3,ink);
 panel(X,4.06,-1.18,W,7.92,0,white,lobby(),W/12);
 const n=round(W/5.6);
 if(!north){
  // Glazing spans several stone bays. Only the lobby interrupts the displays.
  const first=Math.ceil(n/2-.8),last=Math.floor(n/2+.8)+1;
  for(const [a,b] of [[0,first],[last,n]]){
   const x=(a+b-n)*W/(2*n),span=(b-a)*W/n;
   k.display(x,-1.85,span,3.72,4.68,(_,p,i)=>[4,2,0,6,7,1][i%6],[0]);
   for(let v of [-1,1])box(x+v*(span/2-.88),2.4,-.94,1.76,4.61,1.8,0x363737)
  }
 }
 for(let i=0;i<=n;i++){
  const u=X+(i/n-.5)*W;
  box(u,4.1,-.61,.74,8.25,1.51,white,masonry(false),9,7.5);
  box(u,.64,-.59,.81,1.06,1.61,0x918271);
  if(i<n){
   const c=u+W/n/2;
   if(!north&&Math.abs(i-n/2)>.8){
    box(c,6.49,-.48,W/n-.68,3.13,.58,0x454539);
    panel(c,6.43,-.173,W/n-.72,2.72,0,white,curtainWall(),.18,.136);
    box(c,4.89,-.4,W/n-.68,.46,1.31,0x3d3934);
    for(let s of [-1,1])box(c+s*1.18,6.43,-.071,.08,2.79,.26,ink)
   }else if(north&&i<3){
    box(c,3.97,-.61,W/n-.72,7.85,.29,0x272926);
    for(let j=1;j<29;j++)box(c,j*.27,-.43,W/n-.74,.072,.11,0x515145)
   }else{
    k.door(c,-1.1,0,W/n-.8,4.34);
    box(c,4.33,-.5,W/n-.71,.17,1.36,ink)
   }
  }
 }
 box(X,8,-.36,W,.21,2.22,0x88745a);
 box(X,.117,-.56,W,.1,1.72,0xaaa197);
 const sign=X+.5*W/n;
 box(sign,4.68,-.2,2*W/n-.71,.31,2.7,ink);
 plaque(k,sign,4.58,1.19,6.55,.54,'丸の内パークビルディング')
}

function courtyard(k,i){
 const {w,box,panel}=k,arc=i<5;
 if(arc){
  glass(k,0,w,0,19.5);
  if(i===1){
   // South end of the arcade turns back into the recessed glazed hall.
   const u=6.08-w/2;
   k.lathe(u,.088,[[0,.73],[.81,.73,0x4b4843],[1.05,.61,0x847061],[24.6,.61,0xc3a481],[25.18,.79,0x5a5146]],20);
   box(u,25.24,.84,12.22,.58,2.11,0x4f5553);
   box(u,25.62,.84,12.22,.23,2.24,0x938672);
   glass(k,u,12.16,19.5,25.05);
   k.door(u-2.73,.046,0,3.76,4.07);
   box(u-2.73,4.35,.37,4.48,.18,1.35,ink)
  }
  if(i===2||i===3){
   k.lathe(0,.077,[[0,.72],[1.12,.72,0x544739],[1.24,.64,0x9e7e59],[18.8,.64,0xc2a272],[19.43,.81,0x675544]],20);
   box(0,19.35,.42,w+.14,.52,1.58,0x574e44)
  }
  return
 }
 const n=Math.max(1,round(w/5.2));
 glass(k,0,w,5.03,19.5);
 if(w>4.6){
  k.display(0,-1.8,w,3.63,5.08,(_,p,j)=>i===8?7:(i+j)%4,[0]);
  for(let s of [-1,1])box(s*(w/2-.88),2.55,-.93,1.79,5.08,1.84,0x363635)
 }else panel(0,2.55,0,w,5.1,0,white,lobby(),w/10);
 for(let y of [5.23,9.48,13.64,17.76]){
  box(0,y,.06,w,.96,.49,0x323737);
  box(0,y-.45,.22,w,.11,.45,ink);
  box(0,y+.48,.22,w,.095,.36,0x635d51)
 }
 for(let j=0;j<=n;j++){
  const x=(j/n-.5)*w;
  box(x,9.76,.11,.49,19.5,.49,white,masonry(false),10,8);
  for(let y of [1,5.62,9.85,14.02])box(x,y,.13,.59,.135,.575,0x958773);
  if(j<n){
   box(x,3.1,.393,.267,.95,.215,ink);
   box(x,3.1,.462,.192,.79,.17,white,k.opal)
  }
 }
 if(i===8){
  plaque(k,-w/(2*n),4.31,.23,1.62,.49,'A 16','#225340');
  for(let s of [-1,1]){
   k.lathe(s*1.4,-.36,[[.27,.24],[.32,.24,ink],[.39,.07,ink],[.86,.07,ink],[.94,.52,cream],[.96,.01,cream]],12);
   k.beam([s*1.4,3.1,-.36],[s*1.4,4.9,-.36],.035,ink);
   k.lantern(s*1.4,3,-.36,.68)
  }
 }
 if(i===9)plaque(k,0,5.2,.34,6.8,.54,'MARUNOUCHI  BRICK  SQUARE')
}

export function parkExterior(scene,block,b){
 const t=facadeTools(scene,block,'丸の内パークビルディング・低層外周',0,0,0);
 b.p.forEach((p,i)=>{
  const k=frame(t,p,b.p[(i+1)%b.p.length]);
  if(b.p.length===4)lanternTower(k,i<2);
  else if(i===0||i===12)streets(k,i===0);
  else courtyard(k,i)
 });
 t.finish()
}
