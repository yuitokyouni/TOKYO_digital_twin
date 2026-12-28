import {canvasTexture} from '../render/texture.js';
import {stationOutlook} from './stationOutlook.js';
import {inNorthFree,northFree} from './northFree.js';
// Marunouchi South, outside the JR fare gates. The eight bays, restored
// clerestory and central paving follow Kajima's completion photos 01 and 02.
// https://www.kajima.co.jp/tech/tokyo_station/album/dome.html
// https://rekichiri.com/tokyo-station-dorin-square-access/ photos 1–4
// The apron and stairs are compressed. No paid-area or hotel access here.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI,sin,cos,tan,abs,max,min}=Math,H=PI/2,Q=PI/4,TAN=tan(Q/2);
const white=0xffffff,dark=0x2b2420,ivory=0xfff2d1,bronze=0x6b5544,steel=0xb0aba1;
// Brushed stainless columns and the dark green painted ironwork of the
// galleries, as in the hall photographs supplied for the comparison loop.
const iron=0x355242,ironDark=0x22352a;
const footprint=(x,z)=>max(abs(x),abs(z))<11.12&&abs(x)+abs(z)<15.71||
  x< -10&&(x> -13.63&&abs(z)<3.74||x> -15.6&&abs(z)<1.96);
export const domeRoom={
 label:'東京駅　丸の内南口',start:[-9,0,H],build,
 contains:(x,z,r=0)=>[-r,r].every(a=>[-r,r].every(b=>footprint(x+a,z+b))),
 floor:x=>min(0,(x+13.6)*.5),
 links:[
  {x:9.22,z:0,yaw:H,width:6.75,to:'jrSouth',arrive:[2.5,0,H],manual:true,label:'改札内の南通路へ'},
  {x:-14.8,z:0,yaw:-H,width:3.74,to:'tokyoSouth',arrive:[5,24,-H],label:'B1 動輪の広場へ'},
  ...[-1,1].map(k=>({x:-12.4,z:3.14*k,yaw:k<0?0:PI,width:2.47,to:'stationDoor',label:'丸の内駅前広場へ'}))
 ]
};

function paint(w,h,draw,cut=0){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,u,v,col)=>{g.fillStyle=col;g.fillRect(x,y,u,v)};
 const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
 const txt=(s,x,y,size,width,col='#ffffff')=>{
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='600 '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(s,x,y,width)
 };
 draw(g,rect,disc,txt);
 const m=canvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
 const mat=new T.MeshBasicMaterial({map:m,side:T.DoubleSide,vertexColors:true});
 if(cut)mat.alphaTest=cut;
 return mat
}
// The restored plaster is kept behind a fine protective net, which reads as
// a faint lattice over the white and yellow surfaces in every photograph.
function net(g,w,h,alpha=.1){
 g.save();g.globalAlpha=alpha;g.fillStyle='#7a674a';
 for(let x=0;x<w;x+=18)g.fillRect(x,0,1,h);
 for(let y=0;y<h;y+=18)g.fillRect(0,y,w,1);
 g.restore()
}
const yellow='#e4cd91',plaster='#f4f0e4',edge='#d3cbb8',green='#5b6f69',glass='#3d4f54',glow='#7f9793';
// Each face of the drum: one plaster arch with egg-and-dart over three
// tall windows, garlands and a sunburst keystone in the yellow lunette.
// The zodiac medallions sit across the corners (separate panels).
function clerestory(){
 return paint(1024,1280,(g,r,c)=>{
  const X=u=>512+u*152,Y=y=>1280-(y-9.03)*156.5,cx=512,cy=Y(13.68);
  r(0,0,1024,1280,yellow);
  c(cx,cy,512,plaster);c(cx,cy,470,edge);c(cx,cy,458,plaster);c(cx,cy,444,yellow);
  for(let i=0;i<=40;i++){
   const a=PI+PI*i/40;c(cx+490*cos(a),cy+490*sin(a),7,edge);
   if(i<40){
    const b=PI+PI*(i+.5)/40;
    g.save();g.translate(cx+464*cos(b),cy+464*sin(b));g.rotate(b+H);g.fillStyle=edge;
    g.beginPath();g.ellipse(0,0,5,9,0,0,2*PI);g.fill();g.restore()
   }
  }
  r(0,cy,1024,1280-cy,plaster);
  r(0,cy-5,1024,10,edge);
  for(let x=6;x<1024;x+=24)r(x,cy+9,12,10,edge);
  r(0,Y(9.62),1024,Y(9.03)-Y(9.62),'#e9e3d3');r(0,Y(9.66),1024,7,edge);
  for(const [u,w] of [[-2.05,1.04],[0,1.53],[2.05,1.04]]){
   const x0=X(u-w/2),x1=X(u+w/2),y0=Y(13.5),y1=Y(9.85);
   r(x0-14,y0-14,x1-x0+28,y1-y0+14,edge);r(x0-9,y0-9,x1-x0+18,y1-y0+9,'#fbf8ef');
   r(x0,y0,x1-x0,y1-y0,green);
   const cw=(x1-x0-18)/2,top=.62*156.5;
   const rows=[[y0+6,top-8]];const yy=y0+6+top,rh=(y1-6-yy-12)/3;
   for(let k=0;k<3;k++)rows.push([yy+k*(rh+6),rh]);
   for(const [py,ph] of rows)for(let k=0;k<2;k++){
    const px=x0+6+k*(cw+6);
    const f=g.createLinearGradient(0,py,0,py+ph);f.addColorStop(0,glow);f.addColorStop(.5,glass);f.addColorStop(1,'#2f3d41');
    r(px,py,cw,ph,f);r(px+2,py+2,cw-4,3,'#a9bdb8');
    if(py===y0+6){c(px+cw/2,py+ph/2,31,'#7d5f43');c(px+cw/2,py+ph/2,25,'#9a7a56');c(px+cw/2,py+ph/2,6,'#7d5f43');
     for(let s=0;s<6;s++){g.strokeStyle='#7d5f43';g.lineWidth=3;g.beginPath();g.moveTo(px+cw/2,py+ph/2);g.lineTo(px+cw/2+25*cos(s*PI/3),py+ph/2+25*sin(s*PI/3));g.stroke()}}
   }
  }
  for(const u of [-1.3,1.3,-3.2,3.2]){
   const x=X(u);
   r(x-34,cy+19,4,Y(9.66)-cy-19,edge);r(x+30,cy+19,4,Y(9.66)-cy-19,edge);
   r(x-44,cy+8,88,24,edge);r(x-40,cy+10,80,8,plaster);r(x-42,Y(9.66)-20,84,20,edge)
  }
  g.lineCap='round';
  for(const s of [-1,1]){
   const q=t=>[(1-t)*(1-t)*X(s*.45)+2*(1-t)*t*X(s*1.5)+t*t*X(s*2.75),(1-t)*(1-t)*Y(16.35)+2*(1-t)*t*Y(14.6)+t*t*Y(15.45)];
   for(const [col,w,dy] of [[edge,26,7],[plaster,20,0]]){
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(X(s*.45),Y(16.35)+dy);g.quadraticCurveTo(X(s*1.5),Y(14.6)+dy,X(s*2.75),Y(15.45)+dy);g.stroke()
   }
   for(let k=1;k<9;k++){const [px,py]=q(k/9);c(px,py+9,14,edge);c(px,py+6,12,plaster)}
   g.strokeStyle=plaster;g.lineWidth=5;g.beginPath();g.moveTo(X(s*2.75),Y(15.45));g.lineTo(X(s*2.95),Y(14.95));g.stroke();
   c(X(s*1.55),Y(14.78),24,edge);c(X(s*1.55),Y(14.75),21,plaster);c(X(s*1.55),Y(14.75),11,yellow);c(X(s*1.55),Y(14.75),5,plaster)
  }
  g.fillStyle=plaster;g.beginPath();g.moveTo(X(-.38),0);g.lineTo(X(.38),0);g.lineTo(X(.3),Y(16.12));g.lineTo(X(-.3),Y(16.12));g.closePath();g.fill();
  g.strokeStyle=edge;g.lineWidth=4;g.stroke();
  for(let k=0;k<=8;k++){
   const a=PI+PI*k/8;g.strokeStyle=edge;g.lineWidth=5;g.beginPath();g.moveTo(X(0),Y(16.3));g.lineTo(X(0)+42*cos(a),Y(16.3)+42*sin(a));g.stroke()
  }
  c(X(0),Y(16.3),8,edge);
  r(0,0,1024,16,plaster);r(0,0,14,cy,plaster);r(1010,0,14,cy,plaster);
  for(const ex of [0,1024])for(let k=0;k<=6;k++){
   const a=PI+PI*k/6;g.strokeStyle=plaster;g.lineWidth=8;g.beginPath();g.moveTo(ex,Y(14.95));g.lineTo(ex+74*cos(a),Y(14.95)+74*sin(a));g.stroke()
  }
  net(g,1024,1280)
 })
}
// Gallery wall below the arches: paired windows with wheel reliefs in the
// transoms, pilasters with capitals, floral swags and a phoenix at the corner.
function gallery(){
 return paint(1024,352,(g,r,c)=>{
  const X=u=>512+u*113,Y=y=>352-(y-5.4)*119;
  r(0,0,1024,352,plaster);
  r(0,0,1024,Y(8.05),'#faf7ee');r(0,Y(8.05),1024,6,edge);
  for(let x=4;x<1024;x+=22)r(x,Y(8.05)+6,11,9,edge);
  r(0,Y(5.58),1024,352-Y(5.58),'#ddd5c3');
  for(const [u0,u1] of [[-.95,.95],[-4.6,-3.35],[3.35,4.6]]){
   r(X(u0),Y(7.92),X(u1)-X(u0),Y(5.62)-Y(7.92),edge);
   r(X(u0)+5,Y(7.92)+5,X(u1)-X(u0)-10,Y(5.62)-Y(7.92)-10,yellow)
  }
  for(const u of [-2.15,2.15]){
   const x0=X(u-.75),x1=X(u+.75),y0=Y(7.75),y1=Y(5.65);
   r(x0-10,y0-10,x1-x0+20,y1-y0+10,edge);r(x0-6,y0-6,x1-x0+12,y1-y0+6,'#fbf8ef');
   r(x0,y0,x1-x0,y1-y0,green);
   const cw=(x1-x0-15)/2,rh=(y1-y0-20)/3;
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const px=x0+5+k*(cw+5),py=y0+5+j*(rh+5);
    const f=g.createLinearGradient(0,py,0,py+rh);f.addColorStop(0,glow);f.addColorStop(.6,glass);f.addColorStop(1,'#2f3d41');
    r(px,py,cw,rh,f);
    if(!j){c(px+cw/2,py+rh/2,19,'#7d5f43');c(px+cw/2,py+rh/2,15,'#9a7a56');c(px+cw/2,py+rh/2,4,'#7d5f43')}
   }
  }
  for(const u of [-1.15,1.15,-3.18,3.18]){
   const x=X(u);
   r(x-22,Y(7.92),3,Y(5.62)-Y(7.92),edge);r(x+19,Y(7.92),3,Y(5.62)-Y(7.92),edge);
   r(x-30,Y(8.05)+15,60,16,edge);r(x-27,Y(8.05)+17,54,6,plaster);
   for(const d of [-12,0,12])c(x+d,Y(7.86)+8,8,edge)
  }
  g.lineCap='round';
  for(const [col,w,dy] of [[edge,16,5],[plaster,12,0]]){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(X(-.8),Y(7.7)+dy);g.quadraticCurveTo(X(0),Y(7.05)+dy,X(.8),Y(7.7)+dy);g.stroke()
  }
  c(X(0),Y(7.32),15,edge);c(X(0),Y(7.3),12,plaster);c(X(0),Y(7.3),5,yellow);
  for(const s of [-1,1]){
   const bx=X(s*3.97),by=Y(7.25);
   g.fillStyle=plaster;
   for(const k of [-1,1]){g.beginPath();g.moveTo(bx+k*6,by-4);g.quadraticCurveTo(bx+k*40,by-46,bx+k*62,by-14);g.quadraticCurveTo(bx+k*40,by-8,bx+k*8,by+8);g.closePath();g.fill()}
   g.beginPath();g.ellipse(bx,by+4,10,18,0,0,2*PI);g.fill();c(bx-2,by-18,7,plaster);
   for(const k of [-8,0,8]){g.strokeStyle=plaster;g.lineWidth=4;g.beginPath();g.moveTo(bx,by+18);g.lineTo(bx+k,by+44);g.stroke()}
   g.strokeStyle=edge;g.lineWidth=10;g.beginPath();g.moveTo(bx-46,by+52);g.quadraticCurveTo(bx,by+78,bx+46,by+52);g.stroke();
   g.strokeStyle=plaster;g.lineWidth=7;g.beginPath();g.moveTo(bx-46,by+50);g.quadraticCurveTo(bx,by+74,bx+46,by+50);g.stroke()
  }
  net(g,1024,352)
 })
}
// Vault panels: pale yellow with a white plaster lattice and border.
function vault(){
 return paint(512,512,(g,r)=>{
  r(0,0,512,512,'#e2c98a');
  g.save();g.translate(256,256);g.rotate(Q);
  for(let k=-14;k<=14;k++){r(k*26-1,-400,2.6,800,'#fbf4e2');r(-400,k*26-1,800,2.6,'#fbf4e2')}
  g.restore();
  for(const [x,y,w,h] of [[0,0,512,20],[0,492,512,20],[0,0,20,512],[492,0,20,512],[26,26,460,3],[26,483,460,3],[26,26,3,460],[483,26,3,460]])r(x,y,w,h,'#f5efe0')
 })
}
// One of the eight plaster eagles (wingspan about 2.1 m, all facing left).
// https://www.tokyostationcity.com/learning/station_building/
function eagle(){
 return paint(512,350,(g,r,c)=>{
  const W='#f5f3ec',S='#d9d4c5';
  g.lineJoin='round';
  for(const s of [-1,1]){
   g.save();g.translate(256,0);g.scale(s,1);g.fillStyle=W;
   g.beginPath();g.moveTo(22,150);g.quadraticCurveTo(80,60,236,40);g.quadraticCurveTo(232,70,214,92);
   const pts=[[214,92],[184,124],[154,150],[124,172],[96,190],[70,204],[46,212],[24,214]];
   for(let k=1;k<pts.length;k++){const [x0,y0]=pts[k-1],[x1,y1]=pts[k];g.quadraticCurveTo((x0+x1)/2-8,(y0+y1)/2+18,x1,y1)}
   g.closePath();g.fill();
   g.strokeStyle=S;g.lineWidth=3;
   for(let k=0;k<6;k++){g.beginPath();g.moveTo(40+k*8,150-k*12);g.lineTo(90+k*26,110-k*4);g.stroke()}
   g.restore()
  }
  g.fillStyle=W;g.beginPath();g.ellipse(256,190,44,72,0,0,2*PI);g.fill();
  for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(256+k*14,240);g.lineTo(256+k*30-6,318);g.lineTo(256+k*30+6,318);g.closePath();g.fill()}
  g.beginPath();g.ellipse(236,112,30,28,0,0,2*PI);g.fill();
  g.beginPath();g.moveTo(208,108);g.lineTo(182,122);g.lineTo(210,126);g.closePath();g.fill();
  c(230,106,4,S);
  g.strokeStyle=S;g.lineWidth=6;g.lineCap='round';
  for(const x of [240,272]){g.beginPath();g.moveTo(x,250);g.lineTo(x-4,282);g.stroke()}
 },.5)
}
// Stylised silhouettes of the eight zodiac animals kept at Tokyo Station
// (the rat, hare, horse and cockerel of the cardinal points are omitted).
function silhouette(g,kind,W,D){
 const E=(x,y,rx,ry)=>{g.fillStyle=W;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*PI);g.fill()};
 const R=(x,y,w,h)=>{g.fillStyle=W;g.fillRect(x,y,w,h)};
 const S=(pts,w,col=W)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.stroke()};
 const legs=(y,h,xs,w=11)=>{for(const x of xs)R(x,y,w,h)};
 switch(kind){
  case '丑':E(102,108,54,30);E(50,94,22,19);E(46,84,6,8);S([[40,80],[26,66],[34,54]],6);S([[58,80],[70,66],[64,54]],6);legs(128,32,[62,80,116,134]);S([[154,100],[168,112],[162,132]],5);break;
  case '寅':E(102,106,58,25);E(42,96,23,20);E(30,80,7,8);E(52,80,7,8);legs(124,32,[54,70,120,136]);S([[158,98],[176,84],[170,66]],7);for(const x of [84,100,116])S([[x,86],[x+4,120]],4,D);break;
  case '辰':S([[36,122],[62,84],[100,132],[142,92],[172,66]],16);E(36,124,19,15);S([[30,112],[20,96]],5);S([[44,112],[52,94]],5);S([[76,108],[64,128]],7);S([[136,110],[148,130]],7);S([[20,126],[6,134]],2);S([[20,120],[6,118]],2);break;
  case '巳':g.strokeStyle=W;g.lineWidth=15;g.lineCap='round';g.beginPath();g.arc(104,116,30,0,2*PI);g.stroke();g.beginPath();g.arc(104,116,54,PI*.15,PI*1.35);g.stroke();S([[70,78],[56,62]],14);E(52,56,17,12);break;
  case '未':E(102,108,50,27);E(52,88,19,16);S([[58,74],[74,56],[64,42]],6);S([[42,100],[40,112]],5);legs(128,30,[64,80,116,132],10);S([[150,100],[160,108]],5);break;
  case '申':E(100,122,34,32);E(96,74,23,22);E(74,74,7,8);E(118,74,7,8);S([[72,110],[56,142]],10);S([[128,110],[144,142]],10);E(78,148,16,10);E(122,148,16,10);S([[130,136],[162,120],[170,96],[156,80]],6);break;
  case '戌':E(100,118,30,36);E(92,70,22,20);E(72,78,11,7);E(110,60,8,14);legs(138,28,[84,100],9);S([[128,142],[150,130],[158,110]],6);break;
  case '亥':E(100,112,56,30);E(50,114,25,19);E(28,120,10,7);S([[34,126],[26,134]],3);E(56,96,7,9);legs(130,26,[64,80,114,130]);S([[154,104],[166,94]],4);for(let k=0;k<6;k++)R(60+k*14,80,8,10);break
 }
}
// A zodiac medallion: white relief on the grey-green ground, with the bead
// and egg-and-dart rings, an acanthus crest and the fan of rays below it.
function medallion(kind){
 return paint(320,320,(g,r,c)=>{
  const W='#f3f0e6',S='#d8d2c1',gold='#d2b876',sea='#6e8075',cx=160,cy=150;
  g.lineCap='round';
  for(let k=0;k<=8;k++){
   const a=PI*.15+PI*.7*k/8;g.strokeStyle=W;g.lineWidth=7;g.beginPath();g.moveTo(cx,cy+70);g.lineTo(cx+120*cos(a),cy+70+120*sin(a));g.stroke()
  }
  for(const [dx,dy] of [[-28,-130],[0,-146],[28,-130],[-14,-140],[14,-140]])c(cx+dx,cy+dy,13,W);
  c(cx,cy,126,S);c(cx,cy,120,W);c(cx,cy,112,gold);c(cx,cy,104,W);
  for(let k=0;k<36;k++){const a=2*PI*k/36;c(cx+100*cos(a),cy+100*sin(a),4,S)}
  c(cx,cy,94,sea);c(cx,cy,90,'#75877c');
  g.save();g.translate(cx-100,cy-100);silhouette(g,kind,W,sea);g.restore()
 },.5)
}
// Corner i lies between faces i and i+1; its bearing picks the animal.
const zodiacByCorner=['巳','辰','寅','丑','亥','戌','申','未'];
function pavement(south){
 return paint(1536,1536,(g,r,c)=>{
  g.translate(768,768);
  r(-768,-768,1536,1536,'#b29e85');
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
   r(i*80+.6,j*80+.6,79,79,(i+j)%2?'#d6c7b3':'#e6d9c9');
   g.save();g.translate(i*80,j*80);g.rotate(Q);r(-8,-8,16,16,south?'#242324':'#574b41');g.restore()
  }
  for(const [a,col] of [[475,'#65554a'],[468,'#ede3d1'],[442,'#514236'],[423,'#d9cbbb'],[409,'#625148']])c(0,0,a,col);
  for(let j=0;j<48;j++){
   g.rotate(PI/24);r(-13,154,26,251,'#d9c8b2');r(-11,349,22,38,'#f4ebd3')
  }
  for(const [a,col] of [[333,'#dccab3'],[327,'#695747'],[315,'#54473e'],[200,'#e7d4b8'],[185,'#494039'],[156,'#fff3d8']])c(0,0,a,col);
  for(let j=0;j<24;j++){g.rotate(PI/12);r(-24,210,48,90,'#cebda3');r(-22,220,44,70,'#e6d8c7')}
  for(let i=-10;i<10;i++){r(i*54,-483,1.1,966,'#705e503d');r(-483,i*54,966,1.1,'#705e503d')}
  for(const x of [-605,-344,-297,-202,-84,-60,72,198,257,292,515]){
   const f=g.createLinearGradient(x-30,0,x+30,0);
   f.addColorStop(0,'#fff0');f.addColorStop(.47,'#fff5d955');f.addColorStop(1,'#fff0');r(x-30,-750,60,1500,f)
  }
  let seed=1193;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<98000;i++)r(1536*rand()-768,1536*rand()-768,2,2,i%2?'#1c1b1910':'#fff2');
  const vignette=g.createRadialGradient(0,0,180,0,0,890);
  vignette.addColorStop(0,'#fff1');vignette.addColorStop(1,'#3e2d207e');r(-768,-768,1536,1536,vignette)
 })
}
const sign=(jp,en,exit=false)=>{
 const m=paint(1024,154,(g,r,c,t)=>{
 r(0,0,1024,154,'#1e2227');
 if(exit){r(0,0,273,154,'#ffdb59');t('↑ 出口',136,77,66,254,'#202022')}
 t(jp,exit?648:512,51,67,exit?686:982);t(en,exit?648:512,117,35,exit?715:976)
 });
 m.side=T.FrontSide;return m
};
// North and south share the restored octagonal dome and palette. The
// north ground floor has a gallery on the left, no invented stair to B1:
// https://www.ejrcf.or.jp/gallery/access.html
export const northDomeRoom={
 label:'東京駅　丸の内北口', start:[-9,0,H],
 edge:(x,z)=>x>27&&z< -10,
 contains:(x,z,r=0)=>[-r,r].every(a=>[-r,r].every(b=>
    max(abs(x+a),abs(z+b))<11.12&&abs(x+a)+abs(z+b)<15.71||
    inNorthFree(x+a,z+b)||
    x+a>-14.6&&x+a<-10.1&&abs(z+b)<4.1)),
 build:(scene,block)=>build(scene,block,true),
 links:[
   {x:9.22,z:0,yaw:H,width:6.75,to:'stationConcourse',arrive:[151,-116.88,H],manual:true,label:'丸の内北口改札を入る'},
   {x:-10.62,z:0,yaw:-H,width:3.12,to:'stationNorthDoor',label:'丸の内駅前広場へ'}
 ]
};
export const northThreshold=scene=>build(scene,()=>{},true,'street');
// Put the seven existing machines on the same axis as the paid-side
// barrier. The concourse owns the floor east of x=147 and all collisions.
export const northGateX=10.51;
export const northPaidThreshold=scene=>build(scene,()=>{},true,'paid');
// facilityGrid registers the south dome at street x=134 and the paid
// room at 144. Keep the same 10 m transform for the readers and floor.
export const southOffset=10;
export const southApron=11.2-southOffset;
export function southPaidThreshold(scene){
 const dome=new T.Group();dome.position.x=-southOffset;scene.add(dome);
 build(dome,()=>{},false,'paid')
}
function build(scene,block,north=false,view='room'){
 const paid=view==='paid',street=view==='street';
 const {box,quad,beam,panel,finish}=facadeTools(scene,block,north?'Marunouchi North Dome':'Marunouchi South Dome',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const arch=clerestory(),upper=gallery(),lattice=vault(),bird=eagle();
 const zodiac=zodiacByCorner.map(medallion);
 const shadow=paint(96,96,(g,r)=>{
  const f=g.createRadialGradient(48,48,8,48,48,48);
  f.addColorStop(0,'#2b1d1188');f.addColorStop(.5,'#34201037');f.addColorStop(1,'#34201000');r(0,0,96,96,f)
 });
 shadow.transparent=true;shadow.depthWrite=false;
 const slab=(a,b,c,d,y,col,m=lit)=>quad([a,y,d],[b,y,d],[b,y,c],[a,y,c],col,m);
 const end=north?northGateX-.5:11.2,tiles=pavement(!north);
 function pave(a,b,c,d){
  quad([a,0,d],[b,0,d],[b,0,c],[a,0,c],white,tiles,(b-a)/22.4,(d-c)/22.4,(11.2+a)/22.4,(11.2-d)/22.4)
 }
 pave(-11.2,end,-11.2,11.2);
 if(north){pave(end,11.2,-11.2,-5.3);pave(end,11.2,5.3,11.2)}
 const point=(a,d,y,u=0)=>[d*sin(a)+u*cos(a),y,d*cos(a)-u*sin(a)];
 function cylinder(x,z,y,Y,r,R,c,n=24){
  for(let i=0;i<n;i++){
   const p=(j,t,h)=>[x+t*sin(PI*2*j/n),h,z+t*cos(PI*2*j/n)];
   quad(p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y),c)
  }
 }
 // Fluted stainless cladding on the eight columns. The facets alternate
 // ridge and hollow and carry two baked highlights for a metallic sheen.
 function fluted(x,z,y,Y,r,R,n=32){
  for(let i=0;i<n;i++){
   const t=PI*2*(i+.5)/n;
   const v=min(1,.34+.42*max(0,cos(t+2.35))+.2*max(0,cos(t-.55))**3+(i%2?.07:-.07));
   const col=(Math.round(226*v)<<16)|(Math.round(229*v)<<8)|Math.round(236*v);
   const p=(j,rr,h)=>[x+rr*sin(PI*2*j/n),h,z+rr*cos(PI*2*j/n)];
   quad(p(i,r,y),p(i+1,r,y),p(i+1,R,Y),p(i,R,Y),col)
  }
 }
 const tint=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
 for(let i=0;i<8;i++){
  const a=i*Q, P=(u,y,d)=>point(a,d,y,u);
  function wall(d,y,h,c,mat=lit,w=2*d*TAN+.005,u=0){
   panel(...P(u,y,d),w,h,a+PI,c,mat)
  }
  function band(d,y,D,Y,c,mat=lit){
   quad(P(-d*TAN,y,d),P(-D*TAN,Y,D),P(D*TAN,Y,D),P(d*TAN,y,d),c,mat)
  }
  // A box aligned with this face. Its front (toward the room) reads a
  // texture left to right, like the panels.
  function prism(u,y,d,w,h,t,c,m=lit){
   const q=(du,dy,dd)=>P(u+du,y+dy,d+dd),l=-w/2,r=w/2,b=-h/2,T=h/2,f=-t/2,k=t/2;
   quad(q(r,b,f),q(l,b,f),q(l,T,f),q(r,T,f),c,m);
   quad(q(l,b,k),q(r,b,k),q(r,T,k),q(l,T,k),tint(c,.82));
   quad(q(l,T,f),q(r,T,f),q(r,T,k),q(l,T,k),tint(c,1.08));
   quad(q(l,b,f),q(l,b,k),q(l,T,k),q(l,T,f),tint(c,.9));
   quad(q(r,b,k),q(r,b,f),q(r,T,f),q(r,T,k),tint(c,.9));
   quad(q(l,b,k),q(l,b,f),q(r,b,f),q(r,b,k),tint(c,.7))
  }
  // A continuous recessed wall behind the stepped cornices keeps daylight
  // from leaking between their separate mouldings at oblique angles.
  wall(11.23,6.57,3.93,0xb29976);
  // Street doors are west, JR gates east. The centre line is kept open.
  if(i===6||i===2){
   for(const side of [-1,1])wall(11.16,2.39,4.8,dark,lit,.98,4.15*side);
   wall(11.17,4.07,1.44,0x322720);
  }else if(north&&i===3){
   northFree({quad,panel,box,lit,paint,block,street});
  }else{
   wall(11.16,2.44,4.89,0xcbb99d);
   wall(11.13,.27,.53,bronze);wall(11.12,4.19,1.13,dark);
   for(let j=-4;j<=4;j++)wall(11.13,2.1,3.1,0xb49c84,lit,.018,j);
   if(north&&i===4){
    // Gallery on the north side, as viewed from Marunouchi Square.
    const gallery=paint(960,400,(g,r,c,t)=>{
      r(0,0,960,400,'#454849');
      for(let j=0;j<8;j++){
        const x=j*120;r(x+4,4,112,387,j%2?'#475956':'#65706b');
        r(x+6,8,108,58,'#a8afaa');r(x+20,81,79,51,'#c7d0c4');
        r(x+15,168,88,94,'#243b47');r(x+11,281,98,99,'#868d86');
        r(x+31,176,52,76,j%2?'#ded8c5':'#c69e77')
      }
      r(182,8,596,86,'#202e31');t('東京ステーションギャラリー',480,36,36,570);
      t('TOKYO STATION GALLERY',480,68,22,538)
    });
    wall(11.065,1.67,3.34,white,gallery,7.8);
    for(let j=-3;j<=3;j++)wall(11.005,1.56,3.10,dark,lit,.08,j*1.075)
   }else if(i!==3&&i!==1){
    for(let j=-1;j<=1;j++){
     wall(11.11,1.59,3.16,0x41372d,lit,2.11,2.27*j);
     wall(11.07,1.65,2.72,0x4c5352,lit,1.84,2.27*j);
     wall(11.06,2.67,.15,0x8d9084,lit,1.83,2.27*j);
     for(const k of [-1,1])wall(11.02,1.5,2.94,0xaca088,lit,.047,2.27*j+k*.46)
    }
   }else if(i===3){
    // Ticket office on the north-east face, outside the gates: staffed
    // counters on the left, the reserved-seat machines on the right with
    // queue belts, and the Hara Takashi memorial (plate on the wall pier,
    // hexagon-in-circle stud in the floor in front of the machines).
    // https://travel.watch.impress.co.jp/docs/series/inoue/2121117.html
    // https://zatsuneta.com/archives/004884.html — exact spot estimated.
    const jr='#1f9b4f';
    const counter=paint(1024,1138,(g,r,c,t)=>{
     r(0,0,1024,1138,'#2c3133');
     r(0,0,1024,208,jr);t('みどりの窓口',512,78,78,860);t('Ticket Office',512,156,46,700);
     for(let k=0;k<3;k++){
      const x=18+k*336;
      r(x,226,316,560,'#1b1f21');
      const f=g.createLinearGradient(x,226,x+316,786);f.addColorStop(0,'#aebcbc');f.addColorStop(.45,'#7d8f91');f.addColorStop(1,'#5f6f72');
      r(x+10,236,296,540,f);r(x+40,262,236,170,'#e9e6dc');r(x+60,300,196,30,'#c9c4b6');
      r(x+10,700,296,76,'#d9d2c4');r(x+10,776,296,10,'#8e8578');
      c(x+158,300,26,'#2b3335');t(String(k+1),x+158,302,34,40);
     }
     r(0,786,1024,352,'#45484a');r(0,786,1024,16,'#9a9b96');
     for(let k=0;k<3;k++)r(44+k*336,840,264,260,'#3a3c3e');
     t('お手続きはこちら　Please wait behind the line',512,1100,30,900,'#d9d9d2')
    });
    wall(11.08,1.95,3.0,white,counter,2.7,1.9);
    prism(1.9,.98,10.95,2.62,.08,.34,0xd9d0c0);prism(1.9,.3,10.98,2.7,.6,.3,0x3a3a3a);
    const plate=paint(256,352,(g,r,c,t)=>{
     r(0,0,256,352,'#3b3229');r(6,6,244,340,'#8d7a4c');r(10,10,236,332,'#3b3229');
     t('原首相遭難現場',128,44,30,220,'#f1e7cf');
     r(28,66,200,2,'#8d7a4c');
     const lines=['大正10年(1921年)11月4日','第19代内閣総理大臣 原 敬は','東京駅乗車口 (現 丸の内南口)','のこの場所で刺され、','65歳で亡くなった。','','Site of the assassination of','Prime Minister Hara Takashi,','4 November 1921'];
     lines.forEach((s,k)=>t(s,128,92+k*26,16,224,'#e9e2d2'));
     c(128,326,12,'#b89a52');for(let k=0;k<6;k++){const a=k*PI/3;g.strokeStyle='#3b3229';g.lineWidth=2;g.beginPath();g.moveTo(128+9*cos(a),326+9*sin(a));g.lineTo(128+9*cos(a+PI/3),326+9*sin(a+PI/3));g.stroke()}
    });
    wall(11.1,1.92,.72,white,plate,.52,.15);
    const header=paint(1024,140,(g,r,c,t)=>{
     r(0,0,1024,140,jr);
     for(let k=0;k<5;k++){const x=k*205;r(x+6,6,193,128,'#157f40');r(x+6,88,193,46,'#f3d64a');
      r(x+12,14,36,36,'#ffffff');t(String(k+1),x+30,33,30,30,'#157f40');
      t('指定席券売機',x+124,40,27,140);t('Reserved Seats',x+102,111,19,170,'#2a2a1e')}
    });
    prism(-1.99,3.22,10.88,3.7,.5,.54,0x1f9b4f);wall(10.6,3.22,.5,white,header,3.7,-1.99);
    prism(-1.99,.05,10.84,3.74,.1,.64,0x2a2c2e);
    for(let k=0;k<5;k++){
     const u=-.55-k*.72;
     prism(u,1.0,10.82,.68,2.0,.64,0x44484b);
     wall(10.49,1.42,.32,0xd7ecf5,lit,.48,u);wall(10.49,1.72,.1,0xf3d64a,lit,.46,u);
     wall(10.49,1.05,.2,0x8f9596,lit,.5,u);wall(10.49,.78,.05,0x1e2022,lit,.3,u);
     const [x,,z]=P(u,0,10.82);block(x,z,.95,.95)
    }
    wall(11.1,4.15,.62,white,sign('きっぷうりば','Tickets'),3.4,-1.6);
    const map=paint(512,384,(g,r,c,t)=>{
     r(0,0,512,384,'#f4f1e8');r(0,0,512,54,'#263238');t('東京駅 構内図　Station Map',256,27,28,480);
     r(170,90,172,250,'#d8d3c6');r(190,110,132,210,'#e8e3d6');
     for(const [y,col] of [[130,'#f28e1f'],[150,'#8bc34a'],[170,'#36a0d4'],[190,'#ef7f3b'],[210,'#e2c530'],[230,'#2a9c8a'],[250,'#1a6fb7'],[270,'#b2297a']]){r(200,y,112,8,col)}
     r(350,96,110,240,'#9fb6d0');r(60,96,100,240,'#cfd9d5');c(110,216,30,'#f0efe6');c(402,216,30,'#f0efe6');
     t('丸の内',110,330,20,90,'#333');t('八重洲',405,330,20,90,'#333');t('現在地',110,170,16,90,'#c62828');c(110,190,8,'#c62828')
    });
    wall(11.1,1.9,1.0,white,map,1.35,4.0);
    const aboard=paint(256,512,(g,r,c,t)=>{r(0,0,256,512,'#f2f2ee');r(10,10,236,492,'#ffffff');t('入口',128,200,86,220,'#1f9b4f');t('←',128,330,110,200,'#1f9b4f');t('ENTER',128,440,40,200,'#1f9b4f')});
    prism(.35,.45,9.42,.44,.9,.3,0xe4e4de);wall(9.26,.45,.86,white,aboard,.4,.35);
    const posts=[-3.75,-2.55,-1.35,-.15];
    for(const [k,u] of posts.entries()){
     const [x,,z]=P(u,0,9.5);
     beam([x,.02,z],[x,.96,z],.07,0xc9cccd);prism(u,.015,9.5,.32,.03,.32,0x8c9091);prism(u,.98,9.5,.09,.05,.09,0xa7aaab);
     block(x,z,.3,.3);
     if(k){
      const mid=(u+posts[k-1])/2,[mx,,mz]=P(mid,0,9.5);
      prism(mid,.86,9.5,u-posts[k-1]-.07,.05,.02,0xc8232a);block(mx,mz,.4,.4)
     }
    }
    const stud=paint(128,128,(g,r,c)=>{
     c(64,64,60,'#8a6a2c');c(64,64,54,'#c9a04a');
     g.strokeStyle='#6f5220';g.lineWidth=6;g.beginPath();for(let k=0;k<6;k++){const a=k*PI/3-H;g[k?'lineTo':'moveTo'](64+40*cos(a),64+40*sin(a))}g.closePath();g.stroke();
     c(64,64,8,'#6f5220')
    },.5);
    const [sx,,sz]=P(-2.3,0,8.1);
    quad(P(-2.1,.009,7.9),P(-2.5,.009,7.9),P(-2.5,.009,8.3),P(-2.1,.009,8.3),white,stud);
    slab(sx-.45,sx+.45,sz-.45,sz+.45,.007,white,shadow);
   }else{
    wall(11.07,1.46,2.9,0x362f2a,lit,3.88);
    wall(11.04,1.32,2.63,0x94252c,lit,1.24);
    wall(11.02,2.98,.54,0xfffee9,lit,3.64)
   }
  }
  for(const [d,y,h,c] of [[11.12,4.8,.2,0xfff7da],[11.05,5.06,.31,ivory],[10.99,6.72,3.06,0xe8d6b0],[10.96,8.3,.16,0xfffbea]])wall(d,y,h,c);
  // Gallery wall: paired windows, pilasters and the floral reliefs.
  wall(10.93,6.88,2.96,white,upper);
  band(11.2,5.15,9.64,5.15,ivory);
  wall(9.64,5.33,.37,0xc3ae8e);
  // Open iron railing in front of the gallery, painted the dark green of
  // the hall's ironwork in the photographs, with a timber handrail.
  for(let j=-19;j<=19;j++)wall(9.6,5.91,.9,iron,lit,.035,j*.2);
  wall(9.59,5.52,.05,ironDark);wall(9.57,6.4,.085,0x5a3d2b);
  if(!north){
   wall(9.56,5.43,.044,0xffe0a6);
   band(11.12,5.136,10.54,5.136,0xffedbd)
  }
  band(11.18,8.38,6.72,8.38,ivory);
  for(let j=-4;j<=4;j++)beam(P(j*.75,8.36,11),P(j*.62,8.36,6.69),.043,bronze);
  for(const d of [7,8,9,10])wall(d,8.36,.075,bronze);
  const [x,,z]=P(6.84*TAN,0,6.84);
  slab(x-1.02,x+1.02,z-1.02,z+1.02,.008,white,shadow);
  // Diameter is an estimate read from the photographs; the shaft is the
  // brushed fluted stainless of fluted(), without the gold bands.
  fluted(x,z,.49,7.35,.41,.37);
  block(x,z,.86,.86);
  for(const [y,Y,r,R] of [[0,.18,.55,.5],[.18,.49,.5,.42],[7.35,8.13,.38,.7],[8.13,8.36,.69,.74]])cylinder(x,z,y,Y,r,R,steel);
  wall(6.67,8.69,.78,0xac9671);
  for(let j=-9;j<=9;j++)wall(6.65,8.7,.56,ivory,lit,.12,j*.28);
  band(6.64,9.04,8.15,9.04,0xebd2a6);
  wall(8.14,13.12,8.18,white,arch);
  for(const y of [9.07,9.88])wall(6.65,y,.071,0x2f2a26);
  wall(6.64,9.92,.07,0x5a3d2b);
  for(let j=-17;j<=17;j++)wall(6.62,9.47,.81,0x2f2a26,lit,.028,j*.16);
  for(const [d,y,h,c] of [[8.1,17.22,.34,ivory],[7.94,17.46,.21,0xcbb294],[7.84,17.66,.28,ivory]])wall(d,y,h,c);
  band(8.14,17.17,7.51,17.89,ivory);
  // Corner i (between this face and the next) carries the zodiac medallion
  // in the spandrel where the two arches meet, and the eagle above it on
  // the corner ribs at the foot of the vault. Both are flat panels set
  // across the corner. Bearings assign the animals.
  const cc=a+Q/2,crest=(d,y,u)=>point(cc,d,y,u);
  quad(crest(8.5,15.35,.7),crest(8.5,15.35,-.7),crest(8.5,16.75,-.7),crest(8.5,16.75,.7),white,zodiac[i]);
  // Vault: dentilled base ring, two sloped lattice panels with paired ribs
  // at the corners and a centre rib, then the lantern and the skylight.
  wall(7.5,18.05,.5,ivory);
  for(let j=-11;j<=11;j++)wall(7.48,17.98,.17,0xcfc3a3,lit,.09,j*.27);
  const slope=[[7.5,18.3],[5.6,19.95],[3.5,21.65]];
  for(let k=0;k<2;k++){
   const [d,y]=slope[k],[D,Y]=slope[k+1];
   band(d,y,D,Y,white,lattice);
   beam(P(-d*TAN,y+.03,d-.02),P(d*TAN,y+.03,d-.02),.2,0x4c291e);
   for(const t of [-1,1])beam(P(t*(d*TAN-.2),y,d-.05),P(t*(D*TAN-.2),Y,D-.05),.15,0x4c291e);
   beam(P(0,y,d-.04),P(0,Y,D-.04),.11,0x5a3626)
  }
  quad(crest(7.5,18.36,1.2),crest(7.5,18.36,-1.2),crest(6.3,19.39,-1.2),crest(6.3,19.39,1.2),white,bird);
  beam(P(-3.5*TAN,21.66,3.48),P(3.5*TAN,21.66,3.48),.2,0x4c291e);
  wall(3.5,22.3,1.3,0xf4ecd8);
  for(const j of [-1,1]){
   wall(3.49,22.28,1.02,0xfffbe6,lit,1.12,j*.72);
   wall(3.48,22.28,.92,0xfff1b8,lit,1.02,j*.72);
   wall(3.47,22.28,.92,0x7a6a50,lit,.03,j*.72);wall(3.47,22.5,.03,0x7a6a50,lit,1.02,j*.72)
  }
  band(3.5,22.95,3.3,23.1,ivory);
  band(3.3,23.1,1.1,23.3,0xe8c468);
  band(1.1,23.3,0,23.32,0x5a3a28);
  beam(P(3.3*TAN,23.08,3.3),P(1.1*TAN,23.28,1.1),.12,0x4c291e);
  beam(P(0,23.09,3.3),P(0,23.29,1.1),.08,0x4c291e)
 }
 // The paid view already owns the low concourse beyond the readers.
 const face=(x,y,z,w,h,m,c=white)=>panel(x,y,z,w,h,-H,c,m);
 let rear;
 if(!north){
  // This last painted view belongs only to the remote B1 stair landing.
  rear=paint(768,352,(g,r,c)=>{
   r(0,0,768,352,'#d6d9d0');r(0,234,768,118,'#adafa7');
   for(let j=0;j<10;j++){
    const x=80*j;r(x,76,69,152,'#818d94');r(x+4,79,61,120,'#adc7cf');
    r(x+6,116,59,26,'#d8e3dc');r(x+6,124,22,15,'#648976');
    r(x+30,213,6,24,'#465254')
   }
   for(const x of [81,522]){
    r(x,60,26,184,'#bdbbb4');r(x+19,64,9,180,'#a5a096');
    r(x-12,191,54,44,'#b8b6ab');r(x-12,177,54,9,'#747772');
    r(x-8,43,217,36,'#2e3435');r(x,49,34,23,'#e4bf45');r(x+52,53,108,9,'#f3f4e1')
   }
   for(let i=0;i<4;i++)r(0,4+i*15,768,7,'#fffef5')
  });
  if(!paid){
   // South Passage preview at the real turn. Looking in from the
   // public hall the route to the platforms turns left (+x to -z).
   slab(11.2,29,-3.72,3.72,0,0xb4b2ac);
   slab(11.16,29,-3.72,3.72,3.57,0xd7d6cc);
   for(const [a,b,z] of [[11.16,13,-3.72],[11.16,15,3.72],[15,24,5.72],[24,29,2.98]]){
    box((a+b)/2,1.79,z,b-a,3.58,.045,0x292a2a,lit);
    for(const y of [.18,2.8,3.19])box((a+b)/2,y,z,b-a,.045,.065,0x837b72)
   }
   for(const [a,b,c,d] of [[13,29,-14,-3.72],[15,24,3.72,5.72]]){
    slab(a,b,c,d,0,0xadaba8);slab(a,b,c,d,3.57,0xd7d6cc)
   }
   for(const [x,a,b] of [[13,-14,-3.72],[15,3.72,5.72],[24,2.98,5.72],[29,-14,2.98]])
    box(x,1.78,(a+b)/2,.06,3.56,b-a,0xb7b8b5,lit);
   box(21,1.78,-14,16,3.56,.05,0xb7b8b5,lit);
   for(let x=13.65;x<29;x+=2.65)for(const z of [-1.82,1.07])box(x,3.51,z,.25,.14,.25,0xfff9df);
   slab(11.2,20,-.16,.16,.011,0xe7c43e);
   slab(19.84,20.16,-12,-.16,.011,0xe7c43e);
   face(20.01,2.83,0,4.38,.84,sign('← 南通路　1〜10 番線','South Passage    Tracks 1–10'));
   for(const z of [-1.64,1.64])box(20.08,3.41,z,.04,.35,.04,steel);
   for(const x of [25.1,27.5])box(x,1.58,2.86,1.69,2.77,.26,steel);
   box(28.9,1.6,-1.88,.18,2.04,3.15,0x263137);
   for(let j=0;j<5;j++)box(28.79,2.14-j*.3,-1.88,.04,.24,2.95,0xefeee7)
  }
 }
 if(paid&&north){
  box(10.54,3.21,0,1.12,1.02,7.36,0x3a3731,lit);
  panel(11.12,3.11,0,5.13,.69,H,white,sign('丸の内北口','Marunouchi North Exit',true));
 }else if(!paid){
  const trains=paint(1024,212,(g,r,c,t)=>{
   r(0,0,1024,212,'#191d22');
   for(let i=0;i<2;i++){
    const x=i*512;
    t(i?'新幹線　Shinkansen':'在来線　JR Lines',x+256,24,29,430);
    for(let j=0;j<5;j++){
     const y=52+j*30;
     r(x+22,y,29,20,['#65b750','#349cce','#f08e21','#e8cd36','#33828b'][j]);
     for(let k=0;k<39;k++)if((k+4*j)%9)r(x+69+11*k,y+1,6+(k*j)%4,13-j%3,k%12<4?'#a9e6ac':'#ece6de')
    }
   }
  });
  face(11.03,4.2,0,5.92,.84,sign(north?'丸の内北口':'丸の内南口',north?'Marunouchi North Gate':'Marunouchi South Gate'));
  face(11.01,3.23,0,5.16,1.07,trains);
  const clock=paint(256,256,(g,r,c)=>{
   r(0,0,256,256,'#252420');c(128,128,117,'#423a2c');
   g.translate(128,128);
   for(let i=0;i<60;i++){g.rotate(PI/30);r(-2,-108,4,i%5?9:22,'#e1d896')}
   g.rotate(.87);r(-5,-94,10,107,'#fff2ab');g.rotate(-1.9);r(-7,-67,14,74,'#fff2ab')
  });
  face(11,3.24,-3.07,.86,.86,clock);
 }
 if(!north){
  // Five clear lanes are an estimate from the supplied paid-side view.
  // One set of double-ended IC cabinets is seen from both rooms.
  const x=10.18;
  for(let j=0;j<6;j++){
   const z=(j-2.5)*1.26;
   slab(x-.86,x+.86,z-.6,z+.6,.006,white,shadow);
   box(x,.075,z,1.21,.15,.31,0x303638);
   box(x,.48,z,1.24,.75,.325,0xb9c0bf,lit);
   box(x,.84,z,1.29,.17,.34,0x9ac62d,lit);
   box(x,.963,z,1.29,.086,.345,0x282e2c);
   for(const side of [-1,1]){
    box(x, .48,z+.165*side,1.16,.018,.01,0x7b898e);
    box(x+.45*side,1.01,z,.24,.032,.235,0xe4fff9,lit);
    box(x+.45*side,1.03,z,.18,.025,.186,0x329ce5,lit);
    box(x+.63*side,.493,z,.036,.53,.277,0x7bbd33,lit);
    box(x+.654*side,.817,z,.035,.225,.286,0x24332d,lit);
    // Illuminated arrow on the end cap. Keep the sign legible from either side.
    const p=(y,d)=>[x+.673*side,y,z+d];
    const green=0x89fa51;
    panel(x+.673*side,.79,z,.036,.082,side*H,green,lit);
    for(const d of [-1,1])quad(p(.841,0),p(.775,d*.071),p(.822,d*.071),p(.885,0),green,lit);
    if(j<5)box(x,.445,z+.63+side*.24,.084,.58,.463,0x609f40,lit)
   }
  }
  // Silver railings close the narrow strips between outer cabinets and walls.
  for(const s of [-1,1]){
   for(const z of [3.34,3.46,3.58,3.69])box(x,.51,s*z,.038,1.02,.033,0xadb6b4);
   for(const y of [.08,.92,1.02])box(x,y,s*3.50,.072,.044,.39,0xc7cbcc)
  }
  // Open ring girder between the two fluted columns facing the gate.
  // Pattern from the supplied photo; exact member count and spacing estimated.
  const X=6.84;
  for(const y of [3.12,3.56]){
   box(X,y,0,.125,.056,5.42,iron);
   box(X,y-.033,0,.137,.017,5.42,ironDark)
  }
  for(let i=-5;i<=5;i++){
   const z=i*.453;
   const point=t=>[X,3.34+.19*cos(t),z+.19*sin(t)];
   for(let t=0;t<16;t++)beam(point(t*PI/8),point((t+1)*PI/8),.029,iron);
   if(i<5)for(const k of [-1,1])beam([X,3.34,z+.2265],[X,3.34+.19*k,z+.145],.019,ironDark)
  }
 }else for(let j=-3;j<=3;j++){
  const z=j*1.05;
  slab(9.21,11.61,z-.62,z+.62,.006,white,shadow);
  box(northGateX,.48,z,1.44,.91,.28,0x534f48);
  box(10.48,.69,z,1.48,.49,.31,steel);
  box(10.48,.94,z,1.56,.14,.32,0x323535);
  box(9.88,1.03,z,.29,.04,.24,0x64bae4);
  face(9.686,.8,z,.21,.13,lit,0xa2ec70);
  if(north){
   box(11.04,1.03,z,.29,.04,.24,0x64bae4);
   panel(11.268,.8,z,.21,.13,H,0x9ee672,lit)
  }
  if(j!==3)box(10.76,.4,z+.53,.064,.53,.75,0x344348)
 }
 block(10.72,0,2.03,7.43);
 for(const k of [-1,1]){
  box(10.5,1.76,3.91*k,1.58,3.53,.48,0x4c443d);
  block(10.5,3.91*k,1.58,.48)
 }
 // Emperor's Palace side. Straight ahead from the ticket gates is the
 // descending flight. The two sides of the covered landing open to the plaza.
 if(street){finish();return}
 const west=(x,y,z,w,h,m,c=white)=>panel(x,y,z,w,h,H,c,m);
 west(-10.78,3.66,0,7.14,.93,sign('皇居方面　丸の内駅前広場','Imperial Palace  /  Marunouchi Square',true));
 if(north){
  slab(-14.7,-11.2,-4.1,4.1,0,0xcac5b6);
  slab(-14.7,-11.12,-4.1,4.1,4.27,ivory);
  for(const k of [-1,1]){
   box(-12.95,2.02,4.0*k,3.55,4.06,.22,0xb5aa97);
   for(const z of [2.0,3.75])box(-11.05,2.11,z*k,.28,4.2,.23,0x483a30);
  }
  // In the paid scene the central door already supplies the full square and sky.
  if(!paid)stationOutlook(scene,true);
  finish();return;
 }
 slab(-13.61,-11.13,-3.86,3.86,0,0xcac5b6);
 slab(-13.61,-11.12,-3.88,3.88,4.27,ivory);
 // The stair head is a glass pavilion with a flat dark roof on the square
 // (Street View, 2026-11). Its distance from the dome door is compressed.
 slab(-18.7,-13.61,-3.88,3.88,4.27,0x3b3e40);
 box(-16.15,4.37,0,5.1,.2,7.9,0x2c2f31);
 for(const k of [-1,1]){
  for(let i=0;i<4;i++)box(-11.04,1.56,k*(2.2+.44*i),.28,3.11,.42,0x483a30);
  box(-11,1.54,k*2.27,.06,2.87,.06,steel);
  block(-11,2.89*k,.28,1.78);
  slab(-13.61,-13.16,2*k,3.69*k,.021,0xc49d46);
 }
 const outside=paint(768,384,(g,r,c)=>{
  const grad=g.createLinearGradient(0,0,0,384);
  grad.addColorStop(0,'#ade1ff');grad.addColorStop(.6,'#f1fbff');grad.addColorStop(.61,'#d5d1c5');grad.addColorStop(1,'#afa99c');
  r(0,0,768,384,grad);
  for(let i=0;i<10;i++){
   const y=107+67*cos(i*8.67);
   r(i*85,y,83,198-y,'#879cac');
   for(let j=0;j<6;j++)r(i*85+14*j,y,3,198-y,'#bfccc8');
   for(let j=y;j<198;j+=8)r(i*85,j,83,1.6,'#d3ded9')
  }
  let seed=313;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  r(0,188,768,47,'#a7bba8');
  for(let i=0;i<8;i++){
   const x=i*113+17;
   r(x-4,145,8,100,'#635c45');r(x-4,145,2.5,100,'#a99b78');
   for(let b=-1;b<=1;b++){
    g.fillStyle='#5d5846';g.beginPath();g.moveTo(x-2,206);g.lineTo(x+28*b,151);g.lineTo(x+3,200);g.fill();
    for(let k=0;k<10;k++){
     const u=x+b*27+rand()*24-12,v=121+18*abs(b)+rand()*27;
     for(let j=0;j<93;j++){
      const theta=2*PI*rand(),d=rand()*24;
      c(u+d*cos(theta),v+d*sin(theta),1+rand()*4,['#659049','#7ea04f','#50763f','#90a95c','#a9c473','#6d944b'][j%6])
     }
    }
   }
   r(x-38,236,76,8,'#918675');r(x-38,233,76,3,'#ded4bd');
   for(let j=0;j<99;j++)c(x-35+rand()*70,231-6*rand(),3,rand()>.4?'#809458':'#56673f');
   r(x-52,224,5,30,'#767976');r(x-51,224,1,30,'#d6d8ce');
  }
  for(const y of [252,263,278,299,334])r(0,y,768,1,'#77716144');
  for(let i=-12;i<=12;i++){
   g.strokeStyle='#66564433';g.beginPath();g.moveTo(384+i*35,246);g.lineTo(384+i*128,384);g.stroke()
  }
 });
 west(-18.42,2,0,8.1,4.66,outside);
 for(const z of [-2.02,2.02])slab(-18.45,-13.59,z<0?-3.88:z,z<0?z:3.88,-.002,0xcac5b6);
 for(const k of [-1,1]){
  box(-12.38,3.76,k*3.54,.045,1.15,.043,bronze);
  box(-12.42,2.94,k*3.5,2.36,.43,.14,dark)
 }
 const plaza=sign('丸の内駅前広場','Marunouchi Square',true);
 for(const k of [-1,1]){
  panel(-14.8,2,3.8*k,7.45,4.66,k<0?0:PI,white,outside);
  panel(-12.42,2.94,3.42*k,2.34,.39,k<0?0:PI,white,plaza);
  box(-16.05,-.91,2.12*k,5.11,3.84,.27,0x504945);
  for(let i=0;i<7;i++)box(-13.62-.76*i,2.4,2.12*k,.067,3,.067,steel);
  beam([-13.55,.91,1.79*k],[-18.09,-1.36,1.79*k],.07,steel)
 }
 for(let i=0;i<16;i++){
  const x=-13.745-i*.29,y=-.145*i;
  box(x,y-.11,0,.29,.22,3.99,0x6d5444);
  box(x-.124,y+.007,0,.04,.014,3.98,0xd7cdb0)
 }
 for(let i=0;i<3;i++)for(let j=-19;j<=19;j++)box(-13.14-.12*i,.007,j*.095,.06,.014,.06,0xe1c16e);
 // The landing continues beyond the transfer plane. From the top,
 // the last risers and the far concourse are visible under the sign.
 slab(-24,-18.19,-2.01,2.01,-2.32,0x9c948b);
 slab(-24,-18.2,-2.01,2.01,.29,0xe5d4b8);
 for(const k of [-1,1])box(-21,-1.13,2.03*k,6,3,.1,0x81786e);
 for(let j=0;j<5;j++){
  const x=-18.63-j*1.16;
  slab(x-.12,x+.15,-2,2,.28,0xfffeed)
 }
 west(-23.88,-.99,0,4.05,2.73,rear);
 // Central handrail of the two-lane flight.
 for(const x of [-13.9,-15.9,-17.9])box(x,.5-.145*(-13.745-x)/.29,0,.04,1,.04,steel);
 beam([-13.55,1.02,0],[-18.3,-1.3,0],.045,steel);
 box(-18.29,.72,0,.21,.86,4.13,dark);
 west(-18.18,1.42,0,4,.61,sign('↓ 団体集合場所','Group Waiting Area'));
 west(-18.18,.71,0,4,.61,sign('↓ JR 京葉線　丸ノ内線　東西線','Keiyo Line  /  Marunouchi Line  /  Tozai Line'));
 box(-18.05,.31,0,.76,.048,3.85,ivory,lit);
 finish()
}
