import {profile} from '../render/profile.js';
// World coordinates are local metres. The city sheet is true north up.
// Keep the inverse tap projection and both renderers on the same transform.
import {eastStart,eastLimit,eastContext,kkAxis} from '../world/yurakuchoLayout.js';
import {walkTrees} from '../world/marunakaWalk.js';
import {brickWalk} from '../world/brickLayout.js';
import {buildings,streets,doors,bearing,wadakuraCut} from '../world/realLayout.js';
const {cos,sin,hypot,min,max,abs,round,PI}=Math;
const W=750,H=950,scale=.474,cx=-194,cz=-120;
const paper='#11212e',ink='#10202b',snow='#eef6f9',gold='#ffe4a6',green='#a5f3ce',blue='#aadfef';
const family='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",Arial,sans-serif';
const tile={x:-646,z:-1076,w:1000,h:1910,ratio:profile.mapRatio};
const calloutAreas=[];
export function pickPoint(u,v){
 const hit=calloutAreas.find(t=>u*W>=t.left&&u*W<=t.right&&v*H>=t.top&&v*H<=t.bottom);
 if(hit){
  return {...hit.destination,label:hit.label}
 }
 const a=(u-.5)*W/scale,b=(v-.5)*H/scale;
 return {x:cx+cos(bearing)*a+sin(bearing)*b,z:cz-sin(bearing)*a+cos(bearing)*b}
}
function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()
}
function line(c,points,color,width){
 c.beginPath();for(const [a,b] of points)c.lineTo(a,b);
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
// Rasterize the real PLATEAU polygons once, including courtyard holes.
// The street scene is paused while the map is open.
let tiles;
function baseMap(){
 const image=document.createElement('canvas'),{x,z,w,h,ratio:r}=tile;
 image.width=round(w*r);image.height=round(h*r);
 const c=image.getContext('2d');c.scale(r,r);c.translate(-x,-z);c.lineJoin='round';
 const rect=(x,z,w,h,t)=>{c.fillStyle=t;c.fillRect(x,z,w,h)};
 function ring(p){
  if(!p?.length)return;
  c.moveTo(...p[0]);for(let j=1;j<p.length;j++)c.lineTo(...p[j]);c.closePath()
 }
 function fill({p,holes},color,border,width=2){
  c.beginPath();ring(p);if(holes)for(const h of holes)ring(h);
  c.fillStyle=color;c.fill('evenodd');
  if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
 }
 rect(x,z,w,h,'#223440');
 // Park and moat backdrop. The road mesh is layered above the water at crossings.
 const park='#245043',water='#215772';
 fill({p:[[x,-553],[-423,-553],[-423,-170],[-248,-170],[-248,775],[x,775]]},park);
 rect(-475,-545,50,379,water);rect(-283,-176,35,936,water);
 rect(wadakuraCut.x-wadakuraCut.width/2,wadakuraCut.z,wadakuraCut.width,wadakuraCut.length,water);
 rect(-247.58,-231,9.36,98,park);
 rect(-243.59,-192.46,7.12,13.7,'#c6ad8a'); // 和田倉門外交番
 rect(-383,-160,85,110,'#33634e');rect(-360,-144,36,53,'#33718a');
 rect(-94,-497,39,90,'#347a59');
 for(let i=0;i<20;i++)dot(c,-90+(i*11%34),-492+(i*37%81),4+i%5,i%2?'#488664':'#539973');
 for(const [kind,color] of [['S','#476171'],['D','#8ca5b1'],['I','#8ca5b1'],['M','#50806a']]){
  for(const s of streets)if(kind===s.kind)fill(s,color)
 }
 for(const b of eastContext)fill(b,'#354e61','#203542',1.45);
 const deck=[[kkAxis(550),550],[kkAxis(844),844]];
 line(c,deck,'#273947',23);line(c,deck,'#627481',18);
 // The crossing street and pavements stay open beneath the old KK deck.
 line(c,[[218,651],[245,651.5]],'#8ca5b1',11);
 const entry=new Set(Object.keys(doors));
 for(const b of buildings){
  const visit=entry.has(b.custom),station=b.custom==='station',featured=b.custom==='walk'||b.custom==='village';
  const color=visit?'#a98551':station?'#af6952':featured?'#427971':b.h>135?'#48677b':b.h>75?'#3e5a6e':'#354e61';
  c.save();c.translate(2.25,3.7);fill(b,'#142532');c.restore();
  fill(b,color,visit?'#efc875':station?'#e39b7f':featured?'#6ba895':'#203542',visit?1.8:1.45)
 }
 // Ground-level pedestrian links pass beneath some of the roof footprints.
 for(const ends of [brickWalk,[[-205.25,61.5],[-112,62.5]],[[-157.7,127],[-157.7,232.5]],[[-161.8,251],[-161.8,376]],[[-209,282.1],[-119,282.1]]]){
  line(c,ends,'#1e4943',8.2);line(c,ends,'#ace0bb',4)
 }
 // Recessed front door opposite the Village and its narrower 1F threshold.
 line(c,[[-141.3,229.5],[-141.3,235]],'#ace0bb',3.2);
 line(c,[[-165,255.62],[-158.6,255.62]],'#163038',2);
 line(c,[[-163.22,255.62],[-160.38,255.62]],'#fff1c2',2);
 for(const [dx,dz] of walkTrees)dot(c,-161.5+dx,182+dz,2.1,'#70c690');
 // Fade only the overscan outside the playable limits.
 for(const [x0,y0,x1,y1,from=z,to=z+h] of [[x,z,-575,z],[x+w,z,190,z,z,eastStart],
  [x+w,z,eastLimit,z,eastStart],[x,z,x,-1000],[x,z+h,x,760]]){
  const fade=c.createLinearGradient(x0,y0,x1,y1);
  fade.addColorStop(0,paper);fade.addColorStop(1,paper+'00');rect(x,from,w,to-from,fade)
 }
 return image
}
function print(c,txt,x,y,size,color=snow,align='center',weight=700,stroke=5){
 c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px '+family;
 c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=ink;
 if(stroke)c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y);
 return c.measureText(txt).width
}
function sheet(c,project){
 // Leaders keep the tiny, closely spaced blocks readable without covering the roads.
 calloutAreas.length=0;
 function callout(side,y,name,x,z,color=snow,size=22,destination,subtitle){
  const [u,v]=project({x,z}),left=side===1,edge=left?22:W-22;
  const width=print(c,name,edge,y,size,color,left?'left':'right',700,5);
  if(subtitle)print(c,subtitle,edge,y+26,18,'#bcdbcf',left?'left':'right',600);
  calloutAreas.push({
   left:left?edge-8:edge-width-8,right:left?edge+width+8:edge+8,
   top:y-size*.84,bottom:y+size*.84+(subtitle?23:0),
   label:name,destination:destination||{x,z}
  });
  const a=edge+side*(width+10),bend=u-side*min(58,max(0,(u-a)*side-4),max(13,abs(y-v)*.95));
  const points=[[a,y],[bend,y],[u,v]];
  line(c,points,ink+'bf',4.1);line(c,points,color+'be',1.65);
  dot(c,u,v,5.7,ink);dot(c,u,v,3.5,color)
 }
 function district(name,sub,x,y){
  print(c,name,x,y,33,snow,'left',800);
  print(c,sub,x+1,y+34,15,'#99b9c8','left',700,3)
 }
 district('大手町','O T E M A C H I',22,46);
 district('丸の内','M A R U N O U C H I',22,773);
 callout(1,137,'丸の内消防署',-437,-701,snow,20);
 callout(1,200,'星のや東京',-124,-688,gold,24,doors.hoshinoya);
 callout(1,254,'読売新聞',-153,-612);
 callout(1,301,'大手町ビル',-132,-539);
 callout(1,391,'パレスホテル東京',-367,-265,gold,22,doors.palace);
 callout(1,450,'日本工業倶楽部会館',-29,-208,snow,21);
 callout(1,507,'行幸通り',-68,-31,blue);
 callout(1,568,'丸の内仲通りビル',-141,215,green,21);
 callout(1,608,'丸仲 WALK',-157.7,184,green,24,{x:-157.7,z:237},'岸本ビルヂング');
 callout(1,678,'明治安田ヴィレッジ',-158,313,green,23,{x:-161.8,z:250},'明治生命館');
 callout(-1,251,'大手町プレイス',65,-641,snow,19);
 callout(-1,319,'大手町の森',-73,-453,green,23);
 callout(-1,391,'大手町駅',-105,-382,blue);
 callout(-1,473,'新丸ビル',-48,-120);
 callout(-1,537,'東京駅',132,-34,'#ffceb8',27);
 callout(-1,594,'丸ビル',-48,54,gold,22,doors.maru);
 callout(-1,650,'KITTE 丸の内',62,179,gold,22,doors.kitte);
 callout(-1,713,'三菱一号館美術館',-37,355,snow,20);
 callout(1,847,'東京會舘',-197,501,snow,21);
 callout(-1,799,'東京国際フォーラム',61,528,snow,20);
 callout(-1,845,'東京交通会館 北側',189.44,655.77,snow,20);
 callout(-1,893,'有楽町駅',63,715,blue,21);
 print(c,'皇居',208,469,22,'#a5d5b9');
 print(c,'和田倉濠',247,564,18,blue);
 const ruler=200*scale;
 line(c,[[24,902],[24,910],[24+ruler,910],[24+ruler,902]],snow,3);
 print(c,'200 m',24+ruler/2,885,18);
 print(c,'N',696,37,23);
 c.beginPath();c.moveTo(696,55);c.lineTo(707,89);c.lineTo(696,82);c.lineTo(685,89);c.closePath();c.fillStyle=snow;c.fill();
 c.beginPath();c.moveTo(696,55);c.lineTo(696,82);c.lineTo(707,89);c.fillStyle='#83cbe4';c.fill()
}
export function drawMap(canvas,user,yaw){
 const c=canvas.getContext('2d'),C=cos(bearing),S=sin(bearing);
 const project=p=>[W*.5+(C*(p.x-cx)-S*(p.z-cz))*scale,H*.5+(S*(p.x-cx)+C*(p.z-cz))*scale];
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.fillStyle=paper;c.fillRect(0,0,W,H);c.lineCap='round';c.lineJoin='round';c.save();
 c.translate(W/2,H/2);c.rotate(bearing);c.scale(scale,scale);c.translate(-cx,-cz);
 c.imageSmoothingQuality='high';c.drawImage(tiles??(tiles=baseMap()),tile.x,tile.z,tile.w,tile.h);
 c.restore();sheet(c,project);
 const [x,z]=project(user);
 c.save();c.translate(x,z);c.rotate(bearing+yaw);
 c.beginPath();c.moveTo(0,0);c.arc(0,0,42,-PI*.74,-PI*.26);c.fillStyle='#9ff8ef56';c.fill();
 dot(c,0,0,13,ink);dot(c,0,0,10,'#fff');dot(c,0,0,7,'#058c76');
 c.restore()
}
