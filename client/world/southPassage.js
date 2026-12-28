import {canvasTexture} from '../render/texture.js';
import {art} from './southFrame.js';
import {kitteStation as kLink} from './interiorConnections.js';
// Outside the gates. Based on JR's station plans, JRE Media's C62 exhibit
// photo and the Marunouchi Line transfer walk at 1rankup.jp/tokyoeki/keiyo-line.html.
// Distances are compressed. The much longer paid moving walk is on the other side.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,abs,sin,cos}=Math,H=PI/2,top=3.3,white=0xffffff,grey=0x797978,ink=0x25282a;
// The Daimyo-koji passage climbs towards the Marunouchi South Exit on a
// gentle ramp (walked and reported in December 2026), not a flight of
// steps. Length and gradient are model estimates: 3.3 m over 46 m, 1:14.
export const ramp={top:54,foot:100};
const height=z=>top*Math.min(1,Math.max(0,(ramp.foot-z)/(ramp.foot-ramp.top)));
function inRoom(x,z){
 if(z<0||z>art.end)return false;
 if(x>=kLink.wall&&x<=kLink.end&&abs(z-kLink.z)<=kLink.width/2+.16)return true;
 return abs(x)<=(z<30?7.5:z<ramp.top?5:art.half)
}
export const southRoom={
 label:'動輪の広場・京葉線連絡通路',start:[-.6,10.2,2.47],floor:(x,z)=>height(z)+(abs(z-24)<1.76?Math.max(0,x-5.12)*.445:0),
 contains:(x,z,r=0)=>[-r,r].every(i=>[-r,r].every(j=>inRoom(x+i,z+j))),
 links:[
  {x:0,z:.7,yaw:0,width:4.4,to:'tokyoB1',arrive:[33.75,11.7,0],label:'丸の内地下中央口へ'},
  {x:6.96,z:24,yaw:H,width:3.18,to:'southDome',arrive:[-12.45,0,H],label:'丸の内南口 1Fへ'},
  {x:kLink.x,z:kLink.z,yaw:H,width:kLink.width,to:'kitteB1',arrive:[4.3,10.3,0],label:'KITTE・JPタワー B1へ'},
 ],build
};
function material(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 const txt=(s,x,y,n,max,col)=>{g.font='600 '+n+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,max)};
 draw(g,rect,txt);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function build(scene,block){
 const {quad,box,beam,panel,solid,finish}=facadeTools(scene,block,'丸の内地下南口',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const floor=material(512,512,(g,r)=>{
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const a=(i*3+j*7)%5+186;
   r(64*i,j*64,64,64,'#94928d');r(64*i+.7,j*64+.7,63.3,63.3,'rgb('+a+','+(a-2)+','+(a-8)+')')
  }
  for(let j=0;j<13500;j++)r((j*147.013)%512,(j*132.41)%512,1.6,1.3,j%2?'#5650461f':'#ffffff31')
 });
 const ceiling=material(512,512,(g,r)=>{
  r(0,0,512,512,'#504e49');
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)r(i*128,j*85.33,126,84.2,'#d3d1c8')
 });
 const brick=material(512,512,(g,r)=>{
  r(0,0,512,512,'#4f4842');
  for(let i=0;i<20;i++)for(let j=-1;j<7;j++)r((j+(i%2)/2)*512/7,i*25.6,71,23.5,['#704e3e','#5b4840','#64463b','#6f5347','#584f49'][(i*13+j*3+5)%5])
 });
 const light=material(256,256,(g,r)=>{
  let f=g.createRadialGradient(128,128,0,128,128,128);
  f.addColorStop(0,'#ffffe9ae');f.addColorStop(.5,'#fffbe551');f.addColorStop(1,'#fffaca00');r(0,0,256,256,f)
 });light.transparent=true;light.depthWrite=false;light.opacity=.54;
 const ground=(x,y,z,w,d,c,m=lit,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 function board(x,y,z,a,jp,en,symbol,bg='#1a2126',w=3.45){
  const fg=bg==='#ffdb46'?'#24272b':'#fff';
  const tex=material(1000,166,(g,r,t)=>{
   r(0,0,1000,166,bg);t(symbol,94,79,114,155,fg);t(jp,562,56,67,776,fg);t(en,562,125,35,765,fg)
  });
  box(x,y,z,a===0||a===PI?w+.04:.125,.596,a===0||a===PI?.125:w+.04,ink);
  panel(x+.068*sin(a),y,z+.068*cos(a),w,.55,a,white,tex)
 }
 function pillar(x,y,z,rad=.5){
  solid(x,z,rad*2,rad*2);
  for(let j=0;j<18;j++){
   let a=(j+.5)*PI/9;
   for(const [h,d,c] of [[1.64,3.28,0xd8d7ce],[.12,.24,grey],[1.35,.025,grey],[2.8,.023,grey]])
    panel(x+rad*sin(a),y+h,z+rad*cos(a),rad*.354,d,a,c)
  }
 }
 const yellow=0xe3b735;
 function tactile(x,y,z,w,d){
  ground(x,y+.012,z,w,d,yellow);
  for(const k of [-.12,-.04,.04,.12])ground(x+(w<d?k:0),y+.015,z+(w<d?0:k),w<d?.036:w,w<d?d:.036,0xf7cc4e)
 }
 // Floors, ceilings, walls and guide strips follow height(z), so one loop
 // draws the level halls at both ends and the ramp between them.
 const run=(x,a,b,w,dy,c,m=lit,u=1,v=1)=>quad([x-w/2,height(b)+dy,b],[x+w/2,height(b)+dy,b],[x+w/2,height(a)+dy,a],[x-w/2,height(a)+dy,a],c,m,u,v);
 function wall(side,a,b,w,isBrick=false){
  const x=w*side,ya=height(a),yb=height(b),flat=ya===yb,mid=(a+b)/2;
  const lo=[[x,ya,a],[x,yb,b]],hi=[[x,yb+3.32,b],[x,ya+3.32,a]];
  if(side<0){lo.reverse();hi.reverse()}
  quad(...lo,...hi,isBrick?white:0xbcb7ac,isBrick?brick:lit,(b-a)/2,1.56);
  if(flat){
   box(x,ya+.064,mid,.08,.128,b-a,ink);
   box(x,ya+3.12,mid,.2,.36,b-a,0xf2f1e6);
   if(isBrick)box(x-.08*side,ya+2.89,mid,.14,.10,b-a,0xfff5c2,lit)
  }else{
   beam([x,ya+.064,a],[x,yb+.064,b],.11,ink);
   beam([x,ya+3.12,a],[x,yb+3.12,b],.3,0xf2f1e6);
   if(isBrick)beam([x-.08*side,ya+2.89,a],[x-.08*side,yb+2.89,b],.12,0xfff5c2)
  }
  for(let i=a+.66;i<b-.08;i+=isBrick?6:1.45)box(x,height(i)+1.51,i,.023,2.91,.018,grey)
 }
 const door=art.door;
 for(const [a,b,w] of [[0,30,7.5],[30,ramp.top,5],[ramp.top,ramp.foot,art.half],[ramp.foot,art.end,art.half]]){
  const d=b-a,toTurn=b===art.end?.68:0;
  run(0,a,b,w*2,0,white,floor,w/2,d/4);
  run(0,a,b,w*2,3.28,white,ceiling,w/2,d/4);
  run(0,a,b-toTurn,.32,.012,yellow);
  for(const k of [-.12,-.04,.04,.12])run(k,a,b-toTurn,.036,.015,0xf7cc4e);
  for(let s of [-1,1]){
   if(!a&&s>0){wall(s,0,22.21,w);wall(s,25.79,30,w)}
   else if(a===30&&s>0){wall(s,a,kLink.z-kLink.width/2-.16,w);wall(s,kLink.z+kLink.width/2+.16,b,w)}
   else if(a===ramp.foot&&s<0){wall(s,a,door-4,w,true);wall(s,door+4,door+8.5,w,true);wall(s,door+8.5,b,w)}
   else wall(s,a,b,w,a>=ramp.top&&s>0);
   for(let i=a+1.1;i<b;i+=3.4){
    const x=s*w*.55,y=height(i);
    box(x,y+3.246,i,.21,.041,.21,ink);
    ground(x,y+3.223,i,.16,.161,0xffffef);
    run(x,Math.max(a,i-2.41),Math.min(b,i+2.41),4.45,.004,white,light)
   }
  }
 }
 // The north-south unpaid passage has a real-sized opening and a short
 // vestibule towards the KITTE B1 gate. No shop placard across the aperture.
 {
  const {x,z,width,wall,end}=kLink,w=width+.32,visibleEnd=end+6.5,d=visibleEnd-wall,mid=(wall+visibleEnd)/2;
  ground(mid,top,z,d,w,white,floor,d/4,w/4);
  ground(mid,top+3.28,z,d,w,white,ceiling,d/4,w/4);
  for(const q of [-1,1]){
   const v=z+q*w/2;
   panel(mid,top+1.64,v,d,3.28,q>0?PI:0,0xcfcbc1,lit);
   box(mid,top+.064,v,d,.128,.08,ink);
   box(mid,top+3.11,v,d,.34,.10,0xe5e1d8);
   box(wall+.14,top+1.64,v,.28,3.28,.27,0x777e7e);
   box(mid,top+3.22,z+q*.96,d-.17,.05,.17,0xfffcf0,lit);
  }
  // The end is beyond the walk transition; the return end is rendered in KITTE.
  // Lit continuation visible through the threshold, with a wider hall ahead.
  ground(visibleEnd+1.6,top,z,3.2,w+3.4,white,floor,1,1);
  ground(visibleEnd+1.6,top+3.28,z,3.2,w+3.4,white,ceiling,1,1);
  for(const q of [-1,1])panel(visibleEnd+1.6,top+1.64,z+q*(w+3.4)/2,3.2,3.28,q>0?PI:0,0xcfcbc1,lit);
  panel(visibleEnd+3.2,top+1.64,z,w+3.4,3.28,-H,0xc7c3b8,lit);
  board(visibleEnd+.15,top+2.9,z,-H,'東京シティアイ・館内店舗','Tokyo City i / KITTE shops','↑','#ffdb46',3.96);
  tactile(mid,top,z,d,.32);
  board(wall+.28,top+2.90,z,-H,'KITTE・JPタワー','KITTE  /  JP TOWER','↑','#ffdb46',4.03);
  board(0,top+2.90,z-2.9,PI,'KITTE・JPタワー','KITTE  /  JP TOWER','←','#ffdb46',3.9);
 }
 for(const [z,start,w] of [[30,5,2.5],[ramp.top,art.half,.75]])for(const s of [-1,1])
  box(s*(start+w/2),height(z)+1.64,z,w,3.28,.12,0xabaaa3);
 for(const s of [-1,1]){
  box(4.88*s,top+1.64,0,5.32,3.28,.12,0xd7d2c5);
  for(const z of [6,15,24])if(z===6||s<0) pillar(4.45*s,top,z,.483);
  for(const z of [34.9,43.9,53])pillar(s*2.94,top,z,.44)
 }
 board(0,top+2.91,.55,0,'丸の内地下中央口　丸ノ内線','Marunouchi Underground Central Exit   /   Subway','↑');
 panel(0,top+1.64,-1,4.65,3.28,0,0x616461,lit);
 ground(0,top,-.5,5,1,white,floor,1,.25);
 // C62-15, wheel flanges, connecting rods and stone frame.
 const wheel=material(768,768,(g,r)=>{
  const circle=(x,y,R,col)=>{g.beginPath();g.arc(x,y,R,0,PI*2);g.fillStyle=col;g.fill()};
  const metal=g.createLinearGradient(102,15,690,765);
  ['#c9cccb','#6a6c6b','#e0e1df','#777979','#b3b0a9'].forEach((v,i)=>metal.addColorStop(i/4,v));
  // Bright machined rim, dark cast-iron web and spokes.
  circle(384,384,383,metal);circle(384,384,350,'#111212');circle(384,384,340,'#232322');
  for(let i=0;i<8;i++){
   let a=i*PI/4,x=384+238*cos(a),y=384+238*sin(a),k=i%2?81:28;
   circle(x,y,k+14,'#1a1917');circle(x,y,k+7,metal);circle(x,y-3,k,'#101012')
  }
  circle(384,384,109,metal);circle(384,384,99,'#736f69');circle(384,384,22,'#4b4943');
  for(let i=0;i<6900;i++)r((i*171.4)%768,(i*237.6)%768,2,3,'#ffeed922')
 });wheel.alphaTest=.6;
 box(3.85,top+1.48,15,.47,2.91,8.65,0x2a211c);
 for(const s of [-1,1])box(3.49,top+1.51,15+s*3.77,1.32,3.02,1.04,0xb5915f);
 // Black plaque on the marble flank nearest the stairs.
 panel(2.82,top+1.95,11.23,.74,.5,-H,0x1b1b19,lit);
 box(3.36,top+.22,15,1.9,.44,8.58,0x8a8b86);
 box(3.48,top+2.79,15,1.37,.38,8.63,0x2a211c);
 box(3.49,top+.61,15,.91,.43,6.64,0xc9cac4);
 const plate=material(512,120,(g,r,t)=>{r(0,0,512,120,'#1b1b19');t('C 62 15',256,62,84,470,'#e9e2c8')});
 panel(3.6,top+2.97,15,1.1,.26,-H,white,plate);
 box(3.58,top+3.1,15,.3,.08,8.4,0x2a2a28);
 for(let i=-3;i<=3;i++)box(3.5,top+3.02,15+i*1.3,.1,.1,.1,0xfff5d0,lit);
 solid(3.28,15,2.02,8.62);
 for(let i=-1;i<=1;i++){
  const z=15+i*2.06;
  panel(3.18,top+1.698,z,1.76,1.76,-H,white,wheel);
  for(let n=0;n<48;n++){
   const a=PI*n/24,b=PI*(n+1)/24,P=(x,t)=>[x,top+1.698+.872*sin(t),z+.872*cos(t)];
   quad(P(3.18,a),P(3.56,a),P(3.56,b),P(3.18,b),0x807f78,lit)
  }
  box(3.09,top+1.34,z,.21,.21,.21,0x938b7a)
 }
 beam([3.04,top+1.35,12.93],[3.04,top+1.35,17.07],.09,0xaaa8a1);
 beam([3,top+1.84,11.82],[3,top+1.35,15],.095,0xbcb9ae);
 for(let i=-5;i<=5;i++)box(2.38,top+.73,15+i*.81,.034,.66,.036,ink);
 box(2.38,top+1.07,15,.036,.041,8.18,ink);
 // Link to the stairs of the Marunouchi South Exit.
 tactile(3.6,top,24,7.2,.32);
 board(6.8,top+2.83,24,-H,'丸の内南口　1F','Marunouchi South Exit','↑','#ffdb46');
 for(let i=0;i<9;i++)box(5.28+i*.328,top+i*.146-.063,24,.33,.148,3.52,0x979692);
 for(const s of [-1,1])beam([5.04,top+.83,24+s*1.61],[7.9,top+2.14,24+s*1.61],.061,grey);
 panel(8,top+1.64,24,3.72,3.28,-H,0x716c65,lit);
 board(0,top+2.83,20.4,PI,'京葉線　　丸の内南口 1F','Keiyo Line   ↑        South Exit   ←','↑');
 board(0,top+2.83,20.4,0,'動輪の広場　地下中央口','C62 Wheels   /   Central Exit','↑');
 const locker=material(576,512,(g,r,t)=>{
  r(0,0,576,512,'#312f2b');
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const x=i*96,y=j*128;
   r(x+1,y+1,93,125,i===3?'#504c46':'#938775');
   r(x+4,y+2,89,2,'#c7bdab');r(x+77,y+32,11,52,'#28251e');r(x+77,y+67,11,8,'#9ad69b');
   t(String(i*4+j+101),x+31,y+23,13,55,'#eeece3')
  }
  r(291,156,86,137,'#242a2d');r(297,169,73,79,'#8db9c1')
 });
 for(let j=0;j<5;j++){
  box(-4.61,top+1.08,33+j*4,.74,2.16,3.89,ink);
  panel(-4.22,top+1.1,33+j*4,3.86,1.98,H,white,locker);
  solid(-4.62,33+j*4,.8,3.98)
 }
 board(0,top+2.83,30.34,PI,'有楽町方面　京葉線','Yurakucho    /    JR Keiyo Line','↑');
 board(0,top+2.83,30.34,0,'動輪の広場　丸の内南口','C62 Wheels   /   Marunouchi South Exit','↑','#ffdb46');
 // Handrails on both sides of the ramp, and the level change readable
 // from either end as a change in the skirting rather than steps.
 for(const s of [-1,1]){
  const x=s*(art.half-.14);
  for(let i=0;i<=8;i++){
   const z=ramp.top+2+i*5.25;
   box(x,height(z)+.44,z,.047,.88,.047,ink)
  }
  beam([x,height(ramp.top+2)+.88,ramp.top+2],[x,height(ramp.foot)+.88,ramp.foot],.081,0x755536)
 }
 // Service doors on the west wall, except where the brick of Exit 12 is.
 for(let j=0;j<8;j++){
  const z=68+j*8.35,y=height(z);
  if(z>door-8&&z<door+10)continue;
  box(-4.20,y+1.14,z,.1,2.28,1.97,ink);
  for(const s of [-1,1]){
   box(-4.132,y+1.13,z+.46*s,.052,2.16,.895,0x787a79);
   box(-4.09,y+1.05,z+.16*s,.06,.28,.036,0xd3d5d3)
  }
  run(2,z-2.25,z+2.25,3,.009,white,light)
 }
 for(const z of [69.6,107.5]){
  board(0,height(z)+2.84,z,PI,'京葉線　京葉地下丸の内口','JR Keiyo Line  /  Keiyo Underground Marunouchi','↑');
  board(0,height(z)+2.84,z,0,'丸の内南口　丸ノ内線','Marunouchi South Exit   /   Subway','↑','#ffdb46')
 }
 board(4.08,1.87,120,-H,'京葉線　東京国際フォーラム','Keiyo Line  /  Tokyo International Forum','→','#ffdb46',3.85);
 // Entrance from Art Road. See https://mimt.jp/wp-content/themes/mimt/assets/pdf/access/mimt_access_B.pdf
 // Photographed walking south in December 2026: a wide, warmly lit mouth
 // between brick piers under a dark fascia, with a lantern on the brick
 // beyond it. The reveals splay 1 m each side, so the opening grows from
 // the 6 m vestibule to 8 m at the passage. No glazed leaves or narrow
 // piers; the inclined section beyond continues in brickWay.
 {
  const z=door;
  const warm=material(64,256,(g,r)=>{
   const f=g.createLinearGradient(0,0,0,256);
   f.addColorStop(0,'#fff6dc');f.addColorStop(.5,'#ffe3a3');f.addColorStop(1,'#ffd27a');r(0,0,64,256,f);
   for(let i=0;i<7;i++)r(8+i*7,0,1.4,256,'#b48a3c55')
  });
  tactile(-2.12,.004,z,4.24,.32);
  ground(0,.025,z,.53,.53,yellow);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)ground(i*.083-.207,.028,z+j*.083-.207,.035,.035,0xffdb61);
  const x=-art.half;
  for(const k of [-1,1]){
   const near=z+k*4,far=z+k*3;
   const p=[[x,0,near],[x-1,0,far],[x-1,3.28,far],[x,3.28,near]];
   if(k>0)p.reverse();
   quad(...p,white,brick,1.9,2);
   // Floor and ceiling of the splayed wedge, matching the passage finishes.
   for(const [y,m] of [[0,floor],[3.28,ceiling]]){
    const q=[[x,y,near],[x,y,far],[x-1,y,far],[x-1,y,far]];
    if((k>0)!==(y>0))q.reverse();
    quad(...q,white,m,.12,.12)
   }
   beam([x-.07,.2,near-k*.14],[x-.07,3.05,near-k*.14],.06,0xfff1c6);
   beam([x-.5,3.27,near],[x-.5,3.27,far],.05,0xfff1c6)
  }
  box(x-.42,2.99,z,.84,.58,8.5,0x1f1c19,lit);
  board(x+.5,2.98,z,H,'丸の内パークビルディング','Marunouchi Park Building   /   Brick Square','12','#ffdb46',4.1);
  // Lantern: dark frame, warm glass on three sides, bracket below.
  const lamp=z+6.2;
  box(x+.17,2.32,lamp,.34,1.06,.5,0x2b2521,lit);
  panel(x+.345,2.32,lamp,.4,.9,H,white,warm);
  for(const k of [-1,1])panel(x+.17,2.32,lamp+k*.251,.3,.9,k>0?0:PI,white,warm);
  box(x+.17,1.74,lamp,.12,.1,.3,0x2b2521,lit);
  board(0,2.84,126,0,'出口12　丸の内パークビル','Exit 12   Marunouchi Park Building','↑','#ffdb46',3.9);

  board(-2.763,2.84,107.5,0,'出口12　パークビル','Exit 12   Park Bldg.','←','#ffdb46',1.94);
  board(-2.763,2.84,103.5,PI,'出口12　パークビル','Exit 12   Park Bldg.','→','#ffdb46',1.94)
 }
 finish()
}
