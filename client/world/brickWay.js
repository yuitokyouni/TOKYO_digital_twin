import {art,jr,stores} from './southFrame.js';
// Local metres, east +x, south +z. Shortened connections between mapped
// decision points. No photo textures. See scripts/audit/issues.json for sources.
import {yasudaWing,fromYasuda} from './yasudaLink.js';
import {southLink} from './southLink.js';
import {b5,b5Exit} from '../sim/links.js';
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,abs,min,max,sin,cos}=Math,H=PI/2,W=0xffffff,top=3.36,ink=0x302d29;
const rise=t=>top*min(1,max(0,t/7));
const floor=(x,z)=>z>3 ? southLink.floor(x,z,top,rise) : x< -93.2 ? yasudaWing.floor(x-yasudaWing.x) : x< -80 ? rise(-z-7)-rise(-z-32) : z>=-3 ? 0 : rise(-x-27);
function inside(x,z){
 if(z>3)return southLink.inside(x,z);
 return (x<=jr.west&&x>=-93&&abs(z)<=3) ||
  (abs(x+90)<=3&&z>=-17&&z<=-3) ||
  (x<=-18&&x>=-59&&abs(z+28)<=3) ||
  (abs(x+56)<=3&&z>=-25&&z<=-20) ||
  (x>=-93&&x<=-53&&abs(z+20)<=3) ||
  (abs(x+90)<=3&&z<=-23&&z>=-39) ||
  yasudaWing.plan(x-yasudaWing.x,z-yasudaWing.z)
}
export const brickWay={
 label:'丸の内パークビル 地下連絡路',start:[-42,-28,-H],
 floor,contains:(x,z,r=0)=>[-r,r].every(i=>[-r,r].every(j=>inside(x+i,z+j))),
 links:[
  fromYasuda(yasudaWing.link), b5Exit
 ],build
};
export const routeViews={
 artRoad:['brickWay',art.x+10.8,0,-1.4,.06],
 artReturn:['brickWay',art.x,-6.4,PI,.01],
 tokiaLink:['keiyoGate',-14,-2,0,.04],
 keiyoOut:['keiyoGate',-5.7,0,-H,.03],keiyoFront:['keiyoGate',-17.45,0,H,.1],
 parkRise:['brickWay',-20.2,-28,-H,.06],parkTurn:['tokyoSouth',-.3,110.8,-.68,.015],parkB1:['brickWay',-43,-28,-H,.02],
 parkCoffee:['brickWay',-46.85,-26.36,-.64,.02],parkLawson:['brickWay',-59.91,-20,-H,.01],parkDown:['brickWay',-90,-26.12,0,-.23],
 parkFork:['brickWay',-91.17,-24.91,2.70,.045],
 babasaki:['brickWay',-90,-4.5,PI,-.04],
 shinTokyo:['brickWay',-90,20,-PI+.34,.015],
 nijuLink:['brickWay',-100,26,-H,-.135],
 nijuSquare:['brickWay',-123.5,26,-H,.03],
 nijuLift:['brickWay',-151.5,26,0,.025],
 nijuB5:['brickWay',b5.head+5,b5.building.z,-H,-.18],
 nijuB5Return:['brickWay',b5.building.x+1.2,b5.building.z,H,.23],
 parkLanding:['brickWay',-89.7,-40,-.36,-.19],
 yasudaB2:['brickWay',-89.7,-41.6,-.91,-.055],
 yasudaDoor:['brickWay',yasudaWing.x-14,yasudaWing.z,-H]
};
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
 const text=(str,x,y,size,maxWidth,color,font='600')=>{
  g.fillStyle=color;g.font=font+' '+size+'px Arial, "Hiragino Kaku Gothic ProN", sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,maxWidth)
 };
 const grad=(x,y,u,v,...colors)=>{
  const l=g.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>l.addColorStop(i/(colors.length-1),s));return l
 };
 draw(g,rect,text,grad);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function build(scene,block){
 const {panel,box,quad,beam,solid,finish}=facadeTools(scene,block,'丸の内パークビルディング',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const pane=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false});
 let seed=49;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function grain(rect,n=6000){for(let i=0;i<n;i++)rect(R()*512,R()*512,R()*2.6+.4,R()+.6,R()>.5?'#fffdeb29':'#352e1d1b')}
 // Honed stone, two kinds of joints and the small hexagons of the dining hall.
 const stone=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,0,512,'#847f74','#cbc5b6','#ddd9ce','#c3bdae','#898376'));
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   r(i*128,j*64,128,64,R()>.45?'#ffffff10':'#3128190e');
   r(i*128,j*64,128,1.4,'#52473965');r(i*128,j*64,1.2,64,'#52473953')
  }
  grain(r);
 });
 const striped=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,0,512,'#88755d','#cdb89e','#c2aa8f','#ad967b','#78624b'));
  for(const y of [96,269,442])r(0,y,512,24,'#fff0d3c8');
  for(let k=0;k<4;k++)r(k*128,0,1.9,512,'#55473377');
  for(let k=0;k<13;k++)r(0,k*43,512,1.2,'#49372350');grain(r)
 });
 const tiles=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,'#736c5d');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const c=['#b8ad98','#9f9b8e','#c3b8a5','#958d7e','#aba492'][Math.floor(R()*5)];
   r(i*64,j*64,63.2,63.3,c);r(i*64,j*64,63.2,1,'#f8f5df62')
  }
  r(0,0,512,512,l(0,0,512,0,'#271d164c','#fff3d81a','#fff6e22d','#352e2124','#fff8e63a','#ffffff10','#271d164c'));grain(r,12000)
 });
 const honey=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,'#82715d');
  for(let i=-1;i<=16;i++)for(let j=-1;j<=14;j++){
   g.beginPath();for(let k=0;k<6;k++)g.lineTo(32*i+20.8*cos(k*PI/3),512/14*(j+(i%2)*.5)+17.62*sin(k*PI/3));
   g.closePath();g.fillStyle=['#c19369','#cbb59c','#b49f87','#b69e7c','#c6b396','#b1a18c','#958274','#dec6a1','#b9b1a3'][Math.floor(R()*9)];g.fill()
  }
  grain(r,13500);r(0,0,512,512,l(0,0,0,512,'#2a1a0f66','#fff8dd0a','#fff1d12e','#fff8dd0a','#2a1a0f66'))
 });
 const ceiling=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,512,0,'#c0b6a2','#ddd6c8','#e5ded3','#ded7c7','#c0b6a2'));
  for(let k=0;k<8;k++){r(0,k*64,512,1,'#655e5939');r(k*64,0,1,512,'#655e5927')}
  for(const x of [112,400])for(const y of [130,386]){
   const f=g.createRadialGradient(x,y,0,x,y,108);f.addColorStop(0,'#ffffeec4');f.addColorStop(1,'#fff4db00');r(x-108,y-108,216,216,f);
   for(const [s,c] of [[8,'#756958'],[6,'#fffef4']]){g.beginPath();g.arc(x,y,s,0,2*PI);g.fillStyle=c;g.fill()}
  }
 });
 const wood=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,0,512,'#281c16','#77503a','#92613f','#6e4530','#231c16'));
  for(let i=0;i<1650;i++)r(R()*512,R()*512-60,R()*2,40+R()*250,R()<.5?'#311b153b':'#efb48531');
  for(let i=0;i<6;i++)r(i*512/6,0,2,512,'#1c171473')
 });
 const brick=paint(512,512,(g,r)=>{
  r(0,0,512,512,'#ad9179');for(let i=0;i<24;i++)for(let j=-1;j<8;j++)r(j*64+i%2*32+1,i*512/24+1,62,19.5,['#873f2b','#8c4936','#773a2e','#97523a'][Math.floor(R()*4)]);grain(r)
 });
 function plane(x,y,z,w,d,c,m=lit,u=1,v=1){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v)
 }
 const tall=3.27;
 function span(x,z,w,d,y=0,m=tiles){
  plane(x,y,z,w,d,W,m,w/6,d/6);plane(x,y+tall,z,w,d,W,ceiling,w/6,d/6)
 }
 function wall(x,z,w,a,y=0,m=stone,bar=false){
  panel(x,y+tall/2,z,w,tall,a,W,m,w/4.2);
  const edge=abs(a)===H;
  for(const [b,h,depth,c] of [[.072,.144,.07,0x413d39],[3.224,.09,.065,0x71695f]])
   box(x,y+b,z,edge?depth:w,h,edge?w:depth,c,lit);
  if(bar)for(const h of [.71,.93]){
   const u=x+sin(a)*.145,v=z+cos(a)*.145;
   box(u,y+h,v,edge?.06:w,.054,edge?w:.06,0x62594d,lit);
   box(u,y+h+.013,v,edge?.064:w,.017,edge?w:.064,0xf2e7ce,lit);
   for(let t=1;t<w;t+=1.55)box(x+(t-w/2)*cos(a)+sin(a)*.08,y+h-.034,z-(t-w/2)*sin(a)+cos(a)*.08,edge?.14:.04,.052,edge?.04:.14,0x726655)
  }
 }
 function board(x,z,a,y,jp,en,arrow='↑',yellow=false,w=3.9){
  const h=.55,face=paint(1024,160,(g,r,t,l)=>{
   const c=yellow?'#28221b':'#f9f8eb';
   r(0,0,1024,160,yellow?'#ffd649':l(0,0,0,160,'#232728','#3d4343','#222729'));
   const right=arrow==='→',o=right?437:587;
   t(jp,o,56,63,825,c);t(en,o,119,33,820,yellow?'#433928':'#cbdfdf','500');
   t(arrow,right?942:79,78,105,139,yellow?c:'#ffdf94')
  });
  const edge=abs(a)===H,j=y+2.68;
  box(x,j,z,edge?.095:w+.088,h+.074,edge?w+.088:.095,0x201f1d,lit);
  panel(x+.05*sin(a),j,z+.05*cos(a),w,h,a,W,face);
  for(const s of [-1,1])box(x+cos(a)*s*w*.425,y+3.12,z-sin(a)*s*w*.425,.029,.32,.029,ink,lit)
 }
 // East-west public concourse running from the gates to the turn for Park.
 const west=art.x-art.half,east=art.x+art.half;
 span((jr.west-93)/2,0,93+jr.west,6);
 wall((jr.west-87)/2,3,87+jr.west,PI,0,stone,true);
 for(const [l,r] of [[-87,west],[east,jr.west]])wall((l+r)/2,-3,r-l,0,0,stone,true);
 wall(-93,0,6,H,0,stone);wall(-93,-5,4,H,0,stone,true);wall(-87,-5,4,-H,0,stone,true);
 span(-90,-5,6,4);
 for(let x=1;x<jr.west;x+=4)for(const s of [-1,1]){
  box(x,3.24,s*1.73,2.6,.037,.12,0xfff4ce,lit);
  box(x,1.65,s*2.955,.22,3.3,.09,0xb5a99d,lit);
 }
 for(const x of [22,-40,-66,-82.8]){
  if(x!==-82.8)board(x,0,H,0,'馬場先通り・丸の内二重橋ビル','Babasaki-dori  /  Nijubashi Bldg.','↑',true,4.5);
  board(x-.12,0,-H,0,'京葉線・東京国際フォーラム','Keiyo Line  /  Tokyo International Forum')
 }
 // The Art Road T is west of the unpaid hall. No virtual turn on arrival.
 for(const s of [-1,1]){
  board(art.x+5.8*s,0,s*H,0,'出口12　丸の内パークビル','Exit 12   /   Marunouchi Park Bldg.',s>0?'→':'←',true,4.32);
  if(s<0)board(art.x-5.68,0,H,0,'馬場先通り・新東京ビル','Babasaki-dori  /  Shin-Tokyo Bldg.','↑',false,4.32);
  else board(art.x+5.68,0,-H,0,'京葉線・東京国際フォーラム','Keiyo Line  /  Tokyo International Forum','↑',false,4.32)
 }
 board(art.x+2.12,2.83,PI,0,'京葉地下丸の内口','Keiyo Underground Marunouchi','←',false,4.02);
 board(art.x-2.12,2.83,PI,0,'新東京・二重橋ビル','Shin-Tokyo  /  Nijubashi','→',false,4.02);
 board(-90,-4.7,0,0,'丸の内ブリックスクエア　B1','Marunouchi Brick Square');
 board(-90,-4.82,PI,0,'新東京ビル・丸の内二重橋ビル','Shin-Tokyo Bldg.  /  Nijubashi Bldg.','↑',false,4.37);
 const line=(x,z,w,d)=>plane(x,.012,z,w,d,0xe0b52e);
 line((jr.west+art.x)/2,0,jr.west-art.x,.29);
 line(art.x,-1.5,.32,3);line(art.x,0,.62,.62);
 for(const k of [-1,1])for(let i=0;i<3;i++){
  const x=-17-25*i+k*3,z=2.934*k;if(k<0&&!i)continue;
  const poster=paint(512,256,(g,r,t,l)=>{
   r(0,0,512,256,l(0,0,500,256,...[['#193f3c','#618071'],['#c38466','#823f36'],['#526574','#274359']][i]));
   for(let j=0;j<10;j++){g.strokeStyle='#fffbe67d';g.lineWidth=2;g.beginPath();g.arc(432,65,20+11*j,0,2*PI);g.stroke()}
   t(['MARUNOUCHI','BRICK SQUARE','丸の内'][i],204,120,39,344,'#fffbe6','500');r(40,163,223,2,'#fff3da')
  });
  box(x,1.78,z,2.61,1.31,.095,0x3f3934,lit);panel(x,1.78,z-.054*k,2.53,1.23,k>0?PI:0,W,poster)
 }
 // Both B2 entrances meet on B1. x increases eastwards. u is right of the
 // ascending pedestrian. Build horizontal treads, but let shoes/camera follow
 // a continuous incline, including across the parallel stair lane.
 function flight(x,z,west,down){
  const p=(u,t,y)=>[x+(west?-t:u),y,z+(west?-u:-t)];
  const h=t=>down?top-rise(t):rise(t);
  const stripe=(u1,u2,t1,t2,y1,y2,c,m=lit)=>quad(p(u1,t1,y1),p(u2,t1,y1),p(u2,t2,y2),p(u1,t2,y2),c,m);
  const side=(u,a,b,dh,dH,c,m=lit)=>quad(p(u,a,h(a)+dh),p(u,b,h(b)+dh),p(u,b,h(b)+dH),p(u,a,h(a)+dH),c,m);
  for(const u of [-3,3])for(let j=0;j<5;j++){
   const t=j*1.4,k=t+1.4;
   side(u,t,k,-.18,tall+.08,W,striped);
   beam(p(u*.967,t,h(t)+.91),p(u*.967,k,h(k)+.91),.057,0xf3ece0);
  }
  stripe(-3,3,0,7,h(0)+tall,h(7)+tall,0xe1d6bf);
  for(const u of [-1.47,1.47])stripe(u-.052,u+.052,0,7,h(0)+3.26,h(7)+3.26,0xfff9d9);
  for(let i=0;i<21;i++){
   const t=i/3,k=t+1/3,y=h(t+1/6);
   for(const [l,r,c] of [[-3,-.95,0xa59d8d],[-.89,.66,0x434442],[.74,2.36,0x434442],[2.36,3,0xa69984]]){
    if(!west&&!down&&l===-3)continue;
    stripe(l,r,t,k,y,y,c);
    stripe(l,r,t,t,y+(down?.16:-.16),y,l===-3?0x746c60:0x242629);
    stripe(l,r,t,t+.026,y+.003,y+.003,l===-3?0xc6bba5:0xe3b230)
   }
  }
  for(const u of [-.91,.7,2.37]){
   const mid=p(u,3.5,0);solid(mid[0],mid[2],west?7.54:.145,west?.145:7.54);
   for(const [a,b] of [[-.24,0],[0,7],[7,7.24]]){
    side(u,a,b,.08,.94,0x84bec6,pane);side(u,a,b,-.08,.2,0x757a78);
    for(const [dh,d,c] of [[.22,.051,0xb5bab1],[.92,.045,0xf7f5ed],[.99,.081,0x24211e]])beam(p(u,a,h(a)+dh),p(u,b,h(b)+dh),d,c)
   }
   for(const [t,s] of [[-.24,-1],[7.24,1]]){
    for(let j=0;j<8;j++){
     const point=a=>p(u,t+.375*s*sin(a),h(t)+.615+.375*cos(a));
     beam(point(j*PI/8),point((j+1)*PI/8),.081,0x292622)
    }
   }
  }
  for(const t of [-.73,7.73]){
   stripe(-.92,2.48,t-.61,t+.61,h(t)+.012,h(t)+.012,0x727471);
   stripe(-2.91,-.93,t-.25,t+.25,h(t)+.013,h(t)+.013,0xe0b431)
  }
 }
 // The Babasaki-dori link joins the Annex, not the east end at Exit 12.
 flight(-90,-7,false,false);
 span(-90,-15.5,6,3,top,honey);
 for(const s of [-1,1])wall(-90+s*3,-15.5,3,-s*H,top,striped);
 board(-89.03,-15,0,top,'明治安田生命ビル・二重橋前駅','Meiji Yasuda Seimei Bldg.  /  Nijubashimae','↑',false,3.59);
 board(-89.58,-15.14,PI,top,'丸の内二重橋ビル（新東京ビル経由）','Nijubashi Building  via  Shin-Tokyo Bldg.','↑',false,4.48);
 // Red brick portal on the Art Road, west-facing ascent.
 span(-22.5,-28,9,6);
 for(const s of [-1,1])wall(-22.5,-28+3*s,9,s>0?PI:0,0,brick);
 board(-24.4,-28,H,0,'丸の内パークビル　B1','Marunouchi Park Building');
 board(-20,-28,-H,0,'丸の内地下南口　　京葉線 →','Marunouchi South    /    Keiyo Line','←',true);
 flight(-27,-28,true,false);
 span(-46.5,-28,25,6,top,honey);
 wall(-42,-25,16,PI,top,striped);
 wall(-51.5,-25,3,PI,top,wood);
 wall(-40,-31,12,0,top,striped);
 board(-35.67,-28,-H,top,'出口12　丸の内地下南口方面','Exit 12   /  Marunouchi South','↑',true);
 board(-45,-28,H,top,'ブリックスクエア・明治安田','Brick Square  /  Meiji Yasuda');
 board(-45.13,-28,-H,top,'出口12　丸の内南口・京葉線','Exit 12  /  Keiyo Line','↑',true);
 const brass=paint(512,384,(g,r,t,l)=>{
  r(0,0,512,384,l(0,0,512,332,'#302a23','#745c42','#392f24'));
  for(const [i,name] of ['丸の内パークビルディング','丸の内ブリックスクエア','三菱一号館美術館'].entries()){
   t(name,256,65+i*126,34,462,'#f9ebce');r(25,124+i*126,462,2,'#a98e6d')
  }
 });
 box(-39.7,top+1.635,-30.45,2.23,3.27,1.1,W,brick,2.31,2.31);solid(-39.7,-30.45,2.23,1.1);
 panel(-39.7,top+1.64,-29.89,1.82,1.36,0,W,brass);
 // Two shopfronts on the right going west. A short dogleg separates them.
 function doors(x,z,w,a){
  for(const d of [-1,1]){
   const offset=(w+2.9)/4,half=(w-2.9)/2;
   const [u,v]=[x+cos(a)*d*offset,z-sin(a)*d*offset];
   panel(u,top+1.37,v,half,2.74,a,0xb8e8ec,pane);
   const edge=a===H;
   for(const h of [.09,1.1,1.15,2.66])box(u,top+h,v,edge?.071:half,h<1||h>2?.09:.021,edge?half:.071,h>1&&h<2?0xeeeada:ink,lit);
   for(const t of [1.45,w/2])box(x+cos(a)*t*d,top+1.34,z-sin(a)*d*t,.085,2.68,.085,ink);
   solid(u,v,edge?.09:half,edge?half:.09)
  }
  box(x,top+2.91,z,a===H?.21:w,.72,a===H?w:.21,0x35332e,lit);
  box(x,top+.014,z,a===H?.83:w,.028,a===H?w:.83,0x64594e,lit)
 }
 doors(-46,-28,6,H);
 span(-56,-24,6,2,top,honey);
 wall(-53,-24,2,-H,top,striped);wall(-59,-24,2,H,top,striped);
 wall(-56,-31,6,0,top,striped);wall(-59,-28,6,H,top,wood);
 board(-57.5,-28,H,top,'飲食店・明治安田生命ビル','Dining  /  Meiji Yasuda Seimei Bldg.','←');
 board(-56,-23.84,PI,top,'明治安田生命ビル・二重橋前駅','Meiji Yasuda  /  Nijubashimae Sta.','→');
 board(-56,-23.72,0,top,'京葉線・東京駅','Keiyo Line  /  Tokyo Sta.','↑');
 span(-73,-20,40,6,top,honey);
 wall(-53,-20,6,-H,top,wood);wall(-93,-20,6,H,top,wood);
 doors(-59.2,-20,6,H);
 board(-59.85,-20,-H,top,'京葉線・東京駅','Keiyo Line  /  Tokyo Sta.','←');
 board(-59.73,-20,H,top,'飲食店・明治安田生命ビル','Restaurants  /  Meiji Yasuda');
 wall(-56.6325,-17,7.265,PI,top,wood);wall(-86.09,-17,1.82,PI,top,wood);
 wall(-73.5,-23,9,0,top,wood);wall(-86.5,-23,1,0,top,wood);wall(-60,-23,2,0,top,striped);
 span(-90,-27.5,6,9,top,honey);
 wall(-87,-27.5,9,-H,top,striped);wall(-93,-27.5,9,H,top,striped);
 board(-86.34,-20,H,top,'明治安田生命ビル　B2','Meiji Yasuda Seimei Bldg.','→');
 board(-86.46,-20,-H,top,'出口12　東京駅・京葉線','Exit 12  /  Tokyo Sta.  /  Keiyo Line');
 board(-90,-24.7,0,top,'明治安田生命ビル・二重橋前駅','Meiji Yasuda  /  Nijubashimae Sta.');
 board(-90,-24.85,PI,top,'出口12　東京駅・京葉線','Exit 12  /  Tokyo Sta.  /  Keiyo Line','←');
 flight(-90,-32,false,true);
 // The escalator and the adjacent stairway lead into the same B2 geometry.
 // No placeholder end wall or scene switch before the left turn.
 yasudaWing.build(scene,block);
 // Shop interiors extend behind the glass. Shelves use small procedural
 // canvases and actual projecting sills, columns, handles and mullions.
 function shop(x,z,w,s,kind,jp,en){
  const cafe=kind==='coffee',law=kind==='law',angle=s===1?0:PI,y=top;
  const sushi=jp==='まんてん鮨',french=jp==='o / sio',pork=jp.includes('清水');
  const tint=sushi?0xffefd3:french?0xdce4dc:pork?0x965951:0xd0ba96;
  const X=u=>x+u*s,Z=d=>z+d*s;
  const body=(u,h,d,l,k,b,c,m=lit)=>box(X(u),y+h,Z(d),l,k,b,c,m);
  const face=(u,h,d,l,k,c,m=lit)=>panel(X(u),y+h,Z(d),l,k,angle,c,m);
  const counter=paint(768,384,(g,r,t,l)=>{
   const lights=law?'#fffef7':'#ffe7bc';
   r(0,0,768,384,l(0,0,0,384,...(law?['#9f9b90','#ffffff','#c0c3b4','#5d6461']:['#2a211c','#745037','#bd8754','#463325'])));
   for(let j=0;j<7;j++){
    r(16+j*111,12,law?88:18,7,lights);
    r(j*111,45,2,339,'#110a0a4a')
   }
   if(cafe){
    for(let j=0;j<4;j++){
     const px=62+164*j;r(px,49,152,109,'#242923');
     for(let k=0;k<9;k++){r(px+15,77+7*k,R()*42+47,1.7,'#b7bdb6');r(px+122,77+7*k,16,1.7,'#dcd5be')}
     t(['ESPRESSO','BREWED COFFEE','TEA','FRAPPUCCINO'][j],px+75,63,12,112,'#fff1d7')
    }
    for(const i of [135,288,558]){r(i,185,100,59,'#392f2a');r(i+4,196,92,5,'#d6cca9');r(i+32,168,39,25,'#7a6960')}
   }else if(law){
    for(let k=0;k<5;k++){
     for(let j=0;j<39;j++){
      const h=17+R()*19,px=8+j*19.45,py=143+k*48-h;
      r(px,py,16,h,['#eee7c6','#936449','#c9513b','#375783','#fede8a','#8d9c5c','#dedddb'][Math.floor(R()*7)]);
      r(px+1,py+h*.33,15,6,'#fffcf693');r(px+1,py-2,14,2,'#f4f4e7')
     }
     r(0,143+k*48,768,8,'#f7f5f3');r(0,151+k*48,768,4,'#504e48')
    }
    for(let j=0;j<5;j++){r(4+154*j,60,5,321,'#5e5d59');r(6+154*j,60,2,321,'#eeeae5')}
   }else{
    for(let i=0;i<6;i++){
     const x=17+126*i;r(x,65,104,78,'#291e19');r(x+4,70,96,68,i%2?'#f4ddae':'#c7a167');
     for(let j=0;j<4;j++)r(x+13+j*24,79,2.3,R()*25+18,'#714031');
     for(let j=0;j<4;j++){
      const h=R()*34+23;r(x+j*24,215-h,16,h,'#422d1b');r(x+j*24+5,202-h,6,15,'#271e16');r(x+j*24,192,15,14,'#ead7ad')
     }
     r(x,214,109,7,'#392519')
    }
    for(const a of [110,360,635]){r(a,0,3,58,'#160e0b');g.fillStyle='#fff1bf';g.beginPath();g.arc(a,68,17,0,PI*2);g.fill()}
   }
   r(0,364,768,20,'#392820');r(0,0,768,384,l(0,0,768,0,'#16141182','#0000','#0000','#15110964'))
  });
  const title=paint(1024,128,(g,r,t,l)=>{
   const bg=cafe?'#20241f':law?'#494b4a':'#312720';
   r(0,0,1024,128,l(0,0,0,128,'#181916',bg,bg));g.shadowBlur=7;g.shadowColor='#fffae67a';
   t(jp,512,en?48:65,law?85:cafe?69:55,886,law?'#ecefea':'#fff8e0');if(en)t(en,512,100,24,810,'#d3c2aa','500')
  });
  const d=cafe||law?1.9:1.18;
  face(0,1.321,-d,w,2.65,W,counter);
  for(const side of [-1,1])panel(X(side*w/2),y+1.32,Z(-d/2),d,2.64,H,W,wood);
  for(const a of [-1,1]){
   body(a*(w*.5-.22),1.62,-d*.5,.43,3.24,d+.3,0xeddcd1,wood);
   body(a*(w*.5-.5),1.37,.049,.08,2.74,.18,0x352e27);
   body(a*(w*.5-.41),2.68,.13,.06,.5,.09,0xfff6d6);
  }
  plane(x,y+.006,Z(-d*.5),w,d,0x827264);plane(x,y+2.62,Z(-d*.5),w,d,law?0xeae8e3:0x594b3e);
  body(0,2.9,0,w-.73,.74,.4,0x342d25);
  if(sushi||french||pork){
   const fabric=paint(320,240,(g,r,t,l)=>{
    r(0,0,320,240,l(0,0,320,0,'#e5dcd3','#fefcf0','#dcd4c2'));
    for(let j=0;j<300;j++)r(R()*320,0,.7,240,'#45331e17');
    t(sushi?'鮨':pork?'清 水':'o / sio',160,128,55,250,pork?'#fff5d8':'#2e2824')
   });
   for(const s of [-1,1]){
    const u=s*(w*.5-1.13);
    body(u,2.37,.187,1.31,.044,.045,0x271e19);
    face(u,1.95,.19,1.25,.798,tint,fabric)
   }
  }
  face(0,2.9,.212,w-.79,.676,W,title);
  for(let k=-2;k<=2;k++)body(k*(w-1.5)/5,2.6,-.4,law?.78:.14,.04,.13,0xfffde4);
  if(!cafe&&!law){
   // Recessed entry and menu display. Keep the walking aisle clear.
   for(const a of [-1,1])body(a*.87,1.259,.12,.067,2.52,.13,0x37271e);
   for(const u of [-.24,.24])body(u,1.06,.16,.03,.51,.07,0xdbc49d);
   const card=paint(256,384,(g,r,t,l)=>{
    r(0,0,256,384,'#fdeed6');t(jp,128,32,22,213,'#30231b');
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
     const x=16+117*i,y=57+107*j;
     r(x,y,107,71,l(x,y,x+107,y+71,'#42382f','#785c3c','#352a1e'));
     g.beginPath();g.ellipse(x+53,y+36,42,27,0,0,PI*2);g.fillStyle='#e5dfcc';g.fill();
     for(let k=0;k<22;k++){g.fillStyle=['#4b3525','#c1874d','#ad4827','#75814d'][k%4];g.beginPath();g.arc(x+32+R()*45,y+26+R()*19,3+R()*7,0,PI*2);g.fill()}
     r(x+5,y+81,73,3,'#5c4938');r(x+5,y+88,82,2,'#745e47')
    }
   });
   const u=french?-1.56:1.56;
   body(u,.05,.39,.72,.09,.5,0x292925);body(u,.71,.39,.067,1.36,.075,0x4c473e);
   body(u,1.11,.39,.677,.96,.09,0x211e1a);face(u,1.11,.442,.59,.86,W,card);
   solid(X(u),Z(.39),.72,.5)
  }
  if(!law){
   body(0,.54,-.37,w-1,.96,.52,tint,wood);
   body(0,1.045,-.37,w-1,.09,.65,0x332c25);body(0,.986,-.109,w-1,.026,.032,0xffdb93);
   for(const t of [-1,1]){
    body(t*w*.239,1.226,-.38,.41,.27,.18,0x232322);face(t*w*.239,1.23,-.281,.35,.21,0x5d6a65)
   }
  }
  if(cafe){
   for(let j=0;j<26;j++)body(-2.68+j*.215,.53,-.088,.032,.82,.05,0xbd9160);
   for(let i=0;i<9;i++)body(.4+.13*i,1.17,-.31,.09,.16,.114,i%2?0xfff2dc:0x31563e);
   const round=paint(192,192,(g,r,t)=>{
    r(0,0,192,192,'#006747');g.lineWidth=4;g.strokeStyle='#f1ead7';g.beginPath();g.arc(96,96,82,0,2*PI);g.stroke();
    t('★',96,47,37,70,'#fffbe6');t('COFFEE',96,102,34,140,'#fffbe6');t('★',96,146,26,80,'#fffbe6')
   });
   const u=X(w/2-.22),v=Z(.57);
   for(const a of [-H,H])for(let j=0;j<16;j++){
    const point=i=>[u+.013*sin(a),y+2.42+.365*sin(i*PI/16),v-.365*cos(i*PI/16)*sin(a)];
    const A=point(j),B=point(j+1);
    const uv=i=>.5+cos(i*PI/16)*.5;
    // A small projecting roundel seen edge-on from across the corridor.
    quad(point(-j),point(-j-1),B,A,W,round,uv(j+1)-uv(j),sin(j*PI/16),uv(j),.5-.5*sin(j*PI/16))
   }
   body(w/2-.22,2.42,.29,.09,.067,.53,0x193728);
   body(2.67,.54,.27,.56,1.08,.12,0x58452c);
   face(2.67,.56,.34,.47,.90,W,paint(192,320,(g,r,t)=>{
    r(0,0,192,320,'#222824');t('TODAY',96,47,34,169,'#f4eed2');t('COFFEE',96,87,29,169,'#eee3bf');
    r(64,144,64,82,'#fff6dd');r(58,132,76,12,'#fff6dd');r(64,171,64,34,'#325d46')
   }));
   solid(X(2.67),Z(.27),.56,.12)
  }else{
   for(let j=0;j<=4;j++)body((w-1)*(j*.25-.5),1.28,.03,.058,2.54,.072,law?0x64635b:0x2b2520);
   face(0,1.298,.045,w-1,2.55,0x94b3be,pane);
   for(const h of (law?[.085,1.13,1.196,2.51]:[.085,2.51]))body(0,h,.07,w-1,h<.1?.17:.025,.027,h<.1?ink:0xe8e9df);
   if(law)for(const s of [-1,1]){
    body(s*.11,.982,.136,.041,.52,.087,0xd9ddd9);
    body(s*2.35,1.15,-.61,1.83,1.41,.43,0xc6c4b8);face(s*2.35,1.14,-.38,1.8,1.4,W,counter)
   }
  }
 }
 shop(...stores.coffee.slice(0,2),7,1,'coffee','STARBUCKS COFFEE');
 shop(...stores.law.slice(0,2),8,1,'law','L A W S O N');
 shop(...stores.sushi.slice(0,2),8,1,'food','まんてん鮨','MANTEN SUSHI');
 for(const [i,name] of ['o / sio','豚専門　清水','魚料理　渋谷 吉成本店','T A M A'].entries())
  shop(-63.55-i*6.57,-17.045,6.55,-1,'food',name,'MARUNOUCHI   BRICK   SQUARE');
 // The western corner is the cue to turn north. Keep small locators
 // separate from the suspended direction signs at the preceding bays.
 function wayfinder(x,z,a,lines){
  const mat=paint(420,568,(g,r,t,l)=>{
   r(0,0,420,568,l(0,0,420,568,'#343633','#201d1c','#332a25'));r(18,20,384,2,'#ddb57e');
   t('MARUNOUCHI',210,65,19,340,'#dfc397','500');t('BRICK SQUARE',210,99,26,350,'#faebd1','500');
   lines.forEach(([ar,ja,en],i)=>{
    const y=150+i*130;r(28,y,364,1,'#9f8d72');t(ar,68,y+58,46,69,'#ffcb86');
    t(ja,241,y+43,31,278,'#fffefa');t(en,241,y+86,18,278,'#dfd8ce','500')
   })
  });
  box(x,top+1.53,z,a===H?.088:1.45,1.91,a===H?1.45:.088,0x1b1614,lit);
  panel(x+.049*sin(a),top+1.53,z+.049*cos(a),1.34,1.82,a,W,mat)
 }
 wayfinder(-92.697,-19,H,[['→','明治安田生命ビル','Meiji Yasuda Seimei Bldg.'],['→','二重橋前駅','Nijubashimae Sta.'],['←','丸の内二重橋ビル','via Shin-Tokyo Bldg.']]);
 wayfinder(-58.904,-28,H,[['←','飲食店','Restaurants'],['←','明治安田生命ビル','Meiji Yasuda Seimei Bldg.'],['←','二重橋前駅','Nijubashimae Sta.']]);
 wayfinder(-56,-30.91,0,[['→','京葉線・東京駅','Keiyo Line  /  Tokyo Sta.'],['→','スターバックス','Starbucks Coffee'],['→','出口 12','Exit 12']]);
 // The escalator alcove has a shallow illuminated cove and polished rails.
 for(const s of [-1,1])for(const z of [-25.55,-30.84]){
  box(-90+s*2.855,top+1.645,z,.29,3.26,.27,0x352c26,lit);
  box(-90+s*2.688,top+2.23,z,.105,.59,.37,0x32291f,lit);
  box(-90+s*2.67,top+2.23,z,.146,.496,.29,0xfff2cc,lit)
 }
 for(let j=0;j<36;j++){
  const arc=(i,r,y)=>[-90+r*cos(i*PI/18),top+y,-28.76+r*sin(i*PI/18)];
  quad(arc(j,2,3.15),arc(j+1,2,3.15),arc(j+1,1.97,3.27),arc(j,1.97,3.27),0xfff8dd,lit);
  quad(arc(j,2,3.15),arc(j+1,2,3.15),arc(j+1,2.21,3.15),arc(j,2.21,3.15),0xb8a58d,lit)
 }
 // The south link has a lift on the left, unlike the stairs at Exit 12.
 // The lift is a landmark only. Keep both uphill/downhill lanes clear.
 solid(-91.96,-10.5,2.05,7.55);
 box(-91.966,3.29,-10.5,2.043,6.61,7.48,W,stone,4,3.27);
 const lift=paint(384,512,(g,r,t,l)=>{
  r(0,0,384,512,l(0,0,384,0,'#544d44','#c4b9a9','#686558','#dfd2b6','#514d41'));
  r(23,75,338,437,'#38352e');
  for(let i=0;i<2;i++)r(27+i*166,82,163,430,l(27+i*166,82,190+i*166,376,'#827d6c','#c8beaa','#9a9081'));
  r(137,12,112,48,'#2a2823');t('↑  EV',192,38,32,94,'#ffcd7d')
 });
 for(const [z,y,a] of [[-6.749,0,0],[-14.251,top,PI]]){
  panel(-91.98,y+1.281,z,1.73,2.562,a,W,lift);
  box(-91.04,y+1.1,z,.11,.3,.061,0x4c4439,lit);
  box(-91.04,y+1.13,z,.067,.067,.074,0xffcd76,lit)
 }
 // Distinctive landmarks at the west T and along the turn to the down escalator.
 function sideShop(x,z,a,w,ja,en,color){
  const image=paint(640,384,(g,r,t,l)=>{
   r(0,0,640,384,l(0,0,0,384,'#211714','#583f2e','#ae8b66','#32251c'));
   r(34,14,572,82,color);t(ja,320,47,43,522,'#fff5d3');t(en,320,82,16,497,'#ffedbe');
   for(let i=0;i<5;i++){
    const x=i*116+30;
    r(x,106,116,248,l(x,106,x+75,354,'#261d1b','#8c6545','#433126'));
    for(let j=0;j<7;j++)r(x+5+j*16,108,4,242,'#36261c');
    r(x,109,111,68,'#e5d4b7');t(ja[i%ja.length],x+55,144,30,72,'#392920');
    r(x,286,116,17,'#c19461');r(x,305,116,49,'#241918');
    for(let j=0;j<4;j++)r(x+10+j*22,251+R()*14,12,26,'#b69362')
   }
   r(0,354,640,30,'#16130e')
  });
  panel(x,top+1.53,z,w,3.06,a,W,image);
  for(const k of [-1,1]){
   const Z=z+k*w*.496;
   box(x,top+1.54,Z,.17,3.1,.13,0x241b18);
   box(x+.089*sin(a),top+2.116,Z,.085,.61,.074,0xffe0a3,lit)
  }
  box(x,top+2.29,z,.34,.08,w,0x422c1c,lit)
 }
 sideShop(-92.93,-26.38,H,5.97,'らぁ麺 すぎ本','SUGIMOTO','#33251d');
 sideShop(-92.93,-16.48,H,4.19,'焼鶏 あきら','AKIRA','#4b231f');
 sideShop(-92.93,-21.51,H,4.87,'焼肉 天 がむしゃら','YAKINIKU TEN','#242220');
 sideShop(-53.125,-21.12,-H,6.41,'Suage','HOKKAIDO SOUP CURRY','#9b3f25');
 // Bronze inlays in the small, warm-coloured tiled floor.
 const rose=paint(384,384,(g,r,t,l)=>{
  r(0,0,384,384,'#a9916b');g.translate(192,192);
  for(const [d,col] of [[192,'#473526'],[186,'#c69f6b'],[179,'#584634'],[165,'#c2b292'],[140,'#735337'],[135,'#e7d4ad']]){
   g.beginPath();g.arc(0,0,d,0,2*PI);g.fillStyle=col;g.fill()
  }
  for(let i=0;i<16;i++){
   g.rotate(PI/8);for(const k of [-1,1]){
    g.beginPath();g.moveTo(0,-132);g.lineTo(k*24,-35);g.lineTo(0,0);g.fillStyle=k===1?'#634022':'#ab7e46';g.fill()
   }
  }
 });
 for(const x of [-69,-80])for(let i=-16;i<16;i++){
  const d=i=>Math.sqrt(max(0,1-i*i/256));
  const a=d(i),b=d(i+1),v=i/16;
  quad([x-a,top+.01,-20+v],[x+a,top+.01,-20+v],[x+b,top+.01,-20+v+.0625],[x-b,top+.01,-20+v+.0625],W,rose,(a+b)/2,.03125,.5-(a+b)/4,.5-v/2)
 }
 // Warm patterned glass pendants centred along a series of timber coffers.
 const glass=paint(384,128,(g,r,t,l)=>{
  r(0,0,384,128,l(0,0,0,128,'#796546','#fffced','#fff8da','#c39e64'));
  for(let i=0;i<28;i++){r(i*384/28,0,1.9,128,'#9b793e');r(i*384/28+3,0,2,128,'#ffffffc9')}
  for(let j=0;j<9;j++)r(0,14*j,384,1,'#edce9988')
 });
 for(const x of [-62.8,-68.3,-73.8,-79.3,-84.8]){
  for(const s of [-1,1]){
   box(x,top+3.13,-20+1.46*s,5.49,.21,.175,0x3f3024,lit);
   box(x,top+3.06,-20+1.317*s,5.49,.036,.067,0xc39861,lit)
  }
  box(x-2.68,top+3.11,-20,.21,.28,3.16,0x403127,lit);
  plane(x,top+3.19,-20,5.31,2.74,0xffeacc,ceiling);
  if(x===-84.8)continue;
  const profile=[[3.18,.23],[3.04,.51],[2.96,.53],[2.7,.464],[2.54,.312],[2.49,.132],[2.41,.05]];
  for(let j=0;j<6;j++)for(let k=0;k<20;k++){
   const vertex=(i,n)=>[x+profile[i][1]*cos(n*PI/10),top+profile[i][0],-20+profile[i][1]*sin(n*PI/10)];
   quad(vertex(j+1,k),vertex(j+1,k+1),vertex(j,k+1),vertex(j,k),W,j<2||j===5?wood:glass,.25,1)
  }
 }
 southLink.build(scene,block,{panel,box,quad,beam,solid,lit,pane,stone,tiles,ceiling,wood,lift,paint,plane,span,wall,board,flight,doors,top,tall});
 finish()
}
