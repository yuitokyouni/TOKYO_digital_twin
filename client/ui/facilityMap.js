import {facilityGrid,mapPosition} from '../sim/undergroundAtlas.js';
import {southEnd,walkways,walkLength,walkwayOffset,descents} from '../world/keiyoTransfer.js';
import {bearing} from '../world/realLayout.js';
// Ground-floor diagrams derived from the same local collision mask as the
// simulation. Building registration is approximate, not a survey of interiors.
const ranges={kitte:[-14,14,-12,12],shinmaru:[-90,-7,-172,-68],
 stationNorth:[-16,32,-17,13],stationCentral:[-13,15,-6,6],stationConcourse:[145,207,-132,64],southDome:[-16,12,-12,12],jrSouth:[0,151,-41,281]};
export const facilityPlan=id=>Object.hasOwn(ranges,id);
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',gold='#ffd07b';
export function facilityMap(c,room,{x,z},yaw){
 const id=room.id,level=room.level;
 if(!level||!ranges[id])return;
 const [x0,x1,z0,z1]=level.bounds||ranges[id];
 const corners=[[x0,z0],[x0,z1],[x1,z0],[x1,z1]].map(p=>facilityGrid(id,...p));
 const lo=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1]))];
 const hi=[Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
 const scale=Math.min(610/Math.max(1,hi[0]-lo[0]),638/Math.max(1,hi[1]-lo[1]));
 const cx=(hi[0]+lo[0])/2,cz=(hi[1]+lo[1])/2;
 const xy=(u,v)=>[375+(u-cx)*scale,480+(v-cz)*scale];
 const project=(u,v)=>xy(...facilityGrid(id,u,v));
 const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
 function text(s,u,v,n=24,color=paper,align='center'){
  c.font='600 '+n+'px '+font;c.textBaseline='middle';c.textAlign=align;
  c.lineWidth=5;c.strokeStyle=ink;c.strokeText(s,u,v);c.fillStyle=color;c.fillText(s,u,v);
 }
 function line(s,a,b,w=2){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 function poly(points){c.beginPath();for(const [a,b] of points)c.lineTo(a,b);c.closePath();c.fill();c.stroke()}
 c.setTransform(c.canvas.width/750,0,0,c.canvas.height/950,0,0);c.fillStyle=ink;c.fillRect(0,0,750,950);c.lineJoin='round';
 text(room.label||level.label,32,46,30,paper,'left');line('#406170',[31,90],[719,90]);
 // Sample the exact room bounds, rather than drawing an independent route.
 // Merge adjacent samples on each row to remove rounding seams.
 c.fillStyle='#466576';c.strokeStyle='#466576';c.lineWidth=1;
 const step=id==='jrSouth'?.7:.36;
 for(let v=z0;v<z1;v+=step){let first=null;
  for(let u=x0;u<=x1+step;u+=step){
   const visible=u<x1&&level.contains(u+step/2,v+step/2,0);
   if(visible){first??=u;continue}
   if(first===null)continue;
   poly([[first,v],[u,v],[u,v+step],[first,v+step]].map(p=>project(...p)));first=null;
  }
 }
 // Links are taken from the room, so moving an entrance moves its marker.
 // Numbered markers and a compact legend avoid illegible overlapping words.
 let index=0;const names=[];
 for(const p of level.links||[]){
  const [u,v]=project(p.x,p.z);const n=++index;
  c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(u,v,10.5,0,2*Math.PI);c.fill();c.stroke();
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px sans-serif';c.fillText(String(n),u,v);
  names.push([n,p.label||p.to]);
 }
 if(id==='jrSouth'){
  const X=southEnd.x+walkwayOffset;
  function mark(z,label,c=muted,x=southEnd.x){
   const [a,b]=project(x,z);
   line(c,[a-16,b],[a-41,b],2);text(label,a-49,b,19,c,'right')
  }
  text('南通路　→　八重洲南口手前で右折',...project(82,-38),17,muted);
  for(const [i,z] of walkways.entries()){
   line('#7dded1',project(X,z),project(X,z+walkLength),7);
   mark(z+walkLength/2,'動く歩道 '+(i+1),muted,X)
  }
  mark(0,'グランスタ東京 京葉ストリートエリア');
  mark(descents[0]+5,'連絡通路へ下る',gold);
  mark(descents[1]+5,'B2 京葉線のりばへ下る',gold)
 }
 if(id==='stationNorth'){
  const [u,v]=project(20,-13);
  text('北自由通路　八重洲方面 →',u,v-46,18,muted);
  text('一部のみ再現',u,v+48,16,muted)
 }
 const here=mapPosition(room,{x,z},yaw),[u,v]=xy(here.x,here.z);
 c.save();c.translate(u,v);c.rotate(here.yaw);c.beginPath();c.moveTo(0,-26);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();
 c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.strokeStyle=paper;c.lineWidth=3.5;c.stroke();c.fillStyle='#00ba91';c.fill();c.restore();
 const dx=-Math.sin(bearing)*31,dy=-Math.cos(bearing)*31;
 line(muted,[655,145],[655+dx,145+dy],2);text('北',692,126,20,muted);
 line('#406170',[31,824],[719,824]);
 for(let i=0;i<Math.min(names.length,8);i++){
  const [n,name]=names[i],a=i%2?388:38,b=849+Math.floor(i/2)*24;
  text(n+'  '+name,a,b,17,i%2?muted:paper,'left');
 }
 text('現在地 ▲　位置・距離は推定',710,937,17,muted,'right');
}
