import {canvasTexture} from '../render/texture.js';
import {art} from './southFrame.js';
import {kitteStation as kLink} from './interiorConnections.js';
// Outside the gates. Based on JR's station plans, JRE Media's C62 exhibit
// photo and the Marunouchi Line transfer walk at 1rankup.jp/tokyoeki/keiyo-line.html.
// Distances are compressed. The much longer paid moving walk is on the other side.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,abs,sin,cos}=Math,H=PI/2,top=3.3,white=0xffffff,grey=0x797978,ink=0x25282a;
const height=z=>Math.min(top,Math.max(0,(63.6-z)*.5));
function inRoom(x,z){
 if(z<0||z>art.end)return false;
 if(x>=kLink.wall&&x<=kLink.end&&abs(z-kLink.z)<=kLink.width/2+.16)return true;
 return abs(x)<=(z<30?7.5:z<56.99?5:z<=63.65?3.1:art.half)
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
 function wall(side,a,b,w,y,isBrick=false){
  const x=w*side,z=(a+b)/2;
  panel(x,y+1.66,z,b-a,3.32,-side*H,isBrick?white:0xbcb7ac,isBrick?brick:lit,(b-a)/2,1.56);
  box(x,y+.064,z,.08,.128,b-a,ink);
  box(x,y+3.12,z,.2,.36,b-a,0xf2f1e6);
  if(isBrick)box(x-.08*side,y+2.89,z,.14,.10,b-a,0xfff5c2,lit);
  for(let i=a+.66;i<b-.08;i+=isBrick?6:1.45)box(x,y+1.51,i,.023,2.91,.018,grey)
 }
 for(const [a,b,w,y] of [[0,30,7.5,top],[30,57,5,top],[63.6,art.end,art.half,0]]){
  const z=(a+b)/2,d=b-a;
  ground(0,y,z,w*2,d,white,floor,w/2,d/4);
  ground(0,y+3.28,z,w*2,d,white,ceiling,w/2,d/4);
  const toTurn=a===63.6?.68:0;
  tactile(0,y,z-toTurn/2,.32,d-toTurn);
  for(let s of [-1,1]){
   if(!a&&s>0){wall(s,0,22.21,w,y);wall(s,25.79,30,w,y)}
   else if(a===30&&s>0){wall(s,a,kLink.z-kLink.width/2-.16,w,y);wall(s,kLink.z+kLink.width/2+.16,b,w,y)}
   else if(a===63.6&&s<0){wall(s,a,102.5,w,y);wall(s,108.5,b,w,y)}
   else wall(s,a,b,w,y,a===63.6&&s>0);
   for(let i=a+1.1;i<b;i+=3.4){
    let x=s*w*.55;
    box(x,y+3.246,i,.21,.041,.21,ink);
    ground(x,y+3.223,i,.16,.161,0xffffef);
    ground(x,y+.004,i,4.45,4.82,white,light)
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
 for(const [z,start,w] of [[30,5,2.5],[57,3.1,1.9],[63.6,3.1,1.15]])for(const s of [-1,1])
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
 // Short change of level in the *unpaid* passage. The eye follows a smooth
 // ramp just above the treads, keeping both landings on their respective floors.
 for(let j=0;j<22;j++){
  const z=57.15+j*.30,y=top-.15*j;
  box(0,y-.08,z,6.2,.16,.30,0x97948d);
  box(0,y-.009,z+.13,6.2,.021,.04,0x373531);
  for(const s of [-1,1])box(s*2.6,y+.004,z+.126,.43,.011,.046,yellow)
 }
 for(const s of [-1,1]){
  const x=s*3.1;
  quad([x,top-.14,57],[x,-.14,63.6],[x,3.3,63.6],[x,top+3.3,57],0xbcb8aa,lit);
  for(let i=0;i<=4;i++)box(x*.944,top+.41-.825*i,57+1.65*i,.047,.89,.047,ink);
  beam([x*.944,top+.88,57],[x*.944,.88,63.6],.081,0x755536);
  beam([x*.94,top+2.91,57],[x*.94,2.91,63.6],.11,0xfff5d3)
 }
 quad([-3.1,6.58,57],[3.1,6.58,57],[3.1,3.28,63.6],[-3.1,3.28,63.6],white,ceiling,1.6,1.9);
 for(const z of [56.56,64.03])ground(0,height(z)+.018,z,5.72,.43,yellow);
 for(let j=0;j<8;j++){
  const z=68+j*8.35;
  box(-4.20,1.14,z,.1,2.28,1.97,ink);
  for(const s of [-1,1]){
   box(-4.132,1.13,z+.46*s,.052,2.16,.895,0x787a79);
   box(-4.09,1.05,z+.16*s,.06,.28,.036,0xd3d5d3)
  }
  ground(2,.009,z,3,4.5,white,light)
 }
 for(const z of [69.6,107.5]){
  board(0,2.84,z,PI,'京葉線　京葉地下丸の内口','JR Keiyo Line  /  Keiyo Underground Marunouchi','↑');
  board(0,2.84,z,0,'丸の内南口　丸ノ内線','Marunouchi South Exit   /   Subway','↑','#ffdb46')
 }
 board(4.08,1.87,120,-H,'京葉線　東京国際フォーラム','Keiyo Line  /  Tokyo International Forum','→','#ffdb46',3.85);
 // Entrance from Art Road. See https://mimt.jp/wp-content/themes/mimt/assets/pdf/access/mimt_access_B.pdf
 // The inclined section visible through the doors continues in brickWay.
 {
  const z=art.door;
  const facing=material(512,512,(g,r)=>{
   r(0,0,512,512,'#695449');
   for(let row=0;row<16;row++)for(let j=-1;j<6;j++){
    const x=(j+(row%2)/2)*512/6,y=row*32;
    r(x+1,y+1,83,30,['#914e37','#883e2f','#814131','#994934','#9b5235','#703c33','#84472e'][(row*13+j*3+7)%7]);
    r(x+2,y+1,81,1.7,'#ffcab942');r(x+2,y+29,81,2,'#21191563')
   }
  });
  const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false});
  tactile(-2.12,.004,z,4.24,.32);
  ground(0,.025,z,.53,.53,yellow);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)ground(i*.083-.207,.028,z+j*.083-.207,.035,.035,0xffdb61);
  for(const k of [-1,1]){
   // Brick reveals, linear inset lights and the paired glass leaves slid open.
   solid(-4.25,z+k*2.42,.55,1.16);solid(-3.80,z+k*2.13,.2,.87);
   box(-4.25,1.64,z+k*2.42,.55,3.28,1.16,white,facing,.69,1.99);
   box(-3.94,1.64,z+k*2.774,.089,3.28,.236,0x423126,lit);
   box(-3.889,1.64,z+k*2.774,.03,3.15,.152,0xfff4cf,lit);
   box(-3.866,1.64,z+k*2.774,.02,3.15,.085,0xfffcf3,lit);
   box(-3.929,1.239,z+k*2.244,.098,2.478,.85,ink,lit);
   panel(-3.864,1.248,z+k*2.244,.797,2.33,H,0x5f706d,lit);
   panel(-3.753,1.271,z+k*2.13,.81,2.384,H,0xbadfea,glass);
   for(const t of [1.71,2.55])box(-3.751,1.265,z+k*t,.061,2.426,.047,0x323637,lit);
   for(const y of [.084,1.139,1.179,2.46])box(-3.748,y,z+k*2.13,.069,y<1||y>2?.09:.014,.87,y<1||y>2?0x343335:0xd4d3c7,lit);
   ground(-4.65,.002,z+k*1.9,.71,1.54,0x775c47);
  }
  for(const x of [-4.04,-3.78])ground(x,.011,z,.045,5.15,0x737170);
  box(-4.25,2.88,z,.55,.8,3.71,white,facing,2.26,.5);
  box(-3.835,2.481,z,.342,.145,5.33,0x312d28,lit);
  box(-3.632,2.471,z,.084,.067,.254,0x171615,lit);
  board(-3.887,2.886,z,H,'丸の内パークビルディング','Marunouchi Park Building   /   Brick Square','12','#ffdb46',4.1);
  board(0,2.84,126,0,'出口12　丸の内パークビル','Exit 12   Marunouchi Park Building','↑','#ffdb46',3.9);

  board(-2.763,2.84,107.5,0,'出口12　パークビル','Exit 12   Park Bldg.','←','#ffdb46',1.94);
  board(-2.763,2.84,103.5,PI,'出口12　パークビル','Exit 12   Park Bldg.','→','#ffdb46',1.94)
 }
 finish()
}
