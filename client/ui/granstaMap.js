import * as G from '../world/granstaLayout.js';
import {bearing} from '../world/realLayout.js';
// Menu diagram for Gransta Tokyo B1. The floor silhouette is sampled from
// the walk mask; the gates, the Silver Bell and the escalator lanes come
// from granstaLayout.js. The frame follows the hall the walker is in: the
// floor is 230 m long and would not read as a whole.
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',gold='#ffd07b',water='#86e1cc',lane='#7dded1';
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
const frames={
 south:{title:'グランスタ東京 B1　デリゾーン・銀の鈴',u:[104,208],v:[52,100]},
 link:{title:'グランスタ東京 B1　スイーツ通路',u:[150,208],v:[-52,72]},
 north:{title:'グランスタ東京 B1　スクエア ゼロ・丸の内地下北口',u:[144,208],v:[-126,-20]}
};
const frameFor=(x,z)=>{const h=G.hallAt(x,z);return h==='link'?'link':['square','nwLink','nwHall'].includes(h)?'north':z>20?'south':'link'};
export const granstaPlan=id=>id==='granstaB1';
export function granstaMap(c,room,{x,z},yaw){
 const {level}=room;
 if(!level)return;
 const frame=frames[frameFor(x,z)],[u0,u1]=frame.u,[v0,v1]=frame.v;
 const scale=Math.min(640/(u1-u0),660/(v1-v0));
 const cu=(u0+u1)/2,cv=(v0+v1)/2;
 const xy=(u,v)=>[375+(u-cu)*scale,470+(v-cv)*scale];
 function text(s,px,py,n=22,color=paper,align='center'){
  c.font='600 '+n+'px '+font;c.textBaseline='middle';c.textAlign=align;
  c.lineWidth=5;c.strokeStyle=ink;c.strokeText(s,px,py);c.fillStyle=color;c.fillText(s,px,py)
 }
 function line(color,w,...points){c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(const p of points)c.lineTo(...p);c.stroke()}
 function rect(a,b,d,e,color){const [p,q]=xy(a,b),[r,s]=xy(d,e);c.fillStyle=color;c.fillRect(p,q,r-p,s-q)}
 c.setTransform(c.canvas.width/750,0,0,c.canvas.height/950,0,0);c.fillStyle=ink;c.fillRect(0,0,750,950);c.lineJoin='round';c.lineCap='round';
 text(frame.title,32,46,26,paper,'left');line('#406170',2,[31,90],[719,90]);
 c.save();c.beginPath();c.rect(31,96,688,722);c.clip();
 // Walkable floor from the mask. Rows merge adjacent samples.
 c.fillStyle='#466576';
 const step=.4;
 for(let v=v0;v<v1;v+=step){let first=null;
  for(let u=u0;u<=u1+step;u+=step){
   const visible=u<u1&&level.contains(u+step/2,v+step/2,0);
   if(visible){first??=u;continue}
   if(first===null)continue;
   const [a,b]=xy(first,v),[d,e]=xy(u,v+step);
   c.fillRect(a,b,d-a,e-b);first=null
  }
 }
 const label=(s,u,v,n=18,color=paper,align='center')=>{if(u>=u0&&u<=u1&&v>=v0&&v<=v1)text(s,...xy(u,v),n,color,align)};
 const arrowLane=(a,b,v,from,to,color=lane)=>{
  if(v<v0||v>v1||Math.max(a,b)<u0||Math.min(a,b)>u1)return;
  line(color,6,xy(a,v),xy(b,v));
  const [px,py]=xy(to,v),dir=Math.sign(to-from);
  c.fillStyle=color;c.beginPath();c.moveTo(px+dir*8,py);c.lineTo(px-dir*4,py-7);c.lineTo(px-dir*4,py+7);c.closePath();c.fill()
 };
 // Escalator pairs: the down lane arrives from 1F at the east comb.
 for(const [w,name] of [[G.wells.south,'1F 南通路'],[G.wells.central,'1F 中央通路']]){
  arrowLane(w.top,w.bottom,w.laneDown,w.top,w.bottom,gold);
  arrowLane(w.top,w.bottom,w.laneUp,w.bottom,w.top,water);
  label(name+' ↑',(w.top+w.bottom)/2,w.c+2.6,15,water);
 }
 // Gates: open lines in green, closed ones grey.
 for(const g of Object.values(G.gates)){
  rect(g.x-.5,g.z-g.half,g.x+.5,g.z+g.half,g.open?'#2fa36a':'#6b7478');
  // Closed gates are labelled clear of the hall names: below the plan for
  // the Yaesu gate, under the line for the IC-only gate.
  if(g.open)label(g.name,g.x+2.2,g.z-g.half-1.4,15,water,'left');
  else if(g.facing>0)label(g.name+'（閉鎖中）',g.x-1,g.z+g.half+8,15,muted,'right');
  else{label(g.name.replace(/（.*）/,''),g.x-1.2,g.z-1.4,13,muted,'right');label('（IC専用・閉鎖中）',g.x-1.2,g.z+1.2,13,muted,'right')}
 }
 rect(106.4,74.3,107.3,78.7,'#2fa36a');label('丸の内地下中央口',109,72.5,15,water,'left');
 // Zone names and the fixed points.
 const names={gate:[115.5,72],deli:[154,73],bell:[192,70],link:[195,20],square:[181,-29],nwLink:[153.5,-80]};
 for(const [id,[u,v]] of Object.entries(names))label(G.names[id],u,v,id==='link'||id==='nwLink'?15:19,muted);
 const bell=G.bell;
 if(bell){c.fillStyle='#d8dde2';const [bx,by]=xy(bell.x,bell.z);c.beginPath();c.arc(bx,by,7,0,2*Math.PI);c.fill();label('銀の鈴',bell.x,bell.z+2.2,15,paper)}
 label('THE CENTRAL',169,-43.5,14,muted);
 // Links as numbered markers, listed below the plan.
 // Links as numbered markers, listed below the plan; the two lanes of an
 // escalator pair share one number.
 let n=0;const names2=[],numbers=new Map();
 for(const p of level.links||[]){
  if(p.hidden||p.x<u0||p.x>u1||p.z<v0||p.z>v1)continue;
  const name=p.label||p.to;
  if(!numbers.has(name)){numbers.set(name,++n);names2.push([n,name])}
  const [px,py]=xy(p.x,p.z);
  c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(px,py,10.5,0,2*Math.PI);c.fill();c.stroke();
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px sans-serif';c.fillText(String(numbers.get(name)),px,py)
 }
 const [hx,hy]=xy(x,z);
 c.save();c.translate(hx,hy);c.rotate(yaw);c.beginPath();c.moveTo(0,-26);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();
 c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.strokeStyle=paper;c.lineWidth=3.5;c.stroke();c.fillStyle='#00ba91';c.fill();c.restore();
 c.restore();
 const dx=-Math.sin(bearing)*31,dy=-Math.cos(bearing)*31;
 line(muted,2,[655,145],[655+dx,145+dy]);text('北',692,126,20,muted);
 line('#406170',2,[31,824],[719,824]);
 for(let i=0;i<Math.min(names2.length,8);i++){
  const [k,name]=names2[i],a=i%2?388:38,b=849+Math.floor(i/2)*24;
  text(k+'  '+name,a,b,16,i%2?muted:paper,'left')
 }
 text('店の位置・通路の長さは推定',719,912,16,muted,'right')
}
