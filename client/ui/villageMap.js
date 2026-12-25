import {origin,lot,lobby as LB,express as EX,b1,f3,toLocal,seamX,seamE,flightB,west} from '../world/villageLayout.js';
import {bearing} from '../world/realLayout.js';
// Menu diagrams for the Meiji Yasuda Village floors. The floor silhouette is
// sampled from the same walk mask as the walker; shop names, lifts and the
// escalator lanes are drawn from villageLayout.js. Building axes, north up
// to within the 14° of the street grid, shown by the arrow.
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',gold='#ffd07b',water='#86e1cc',lane='#7dded1';
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
const frames={
 village1:{title:'明治安田生命ビル　1F',u:[-20,45],v:[-48.5,-12]},
 villageB1:{title:'明治安田ヴィレッジ　B1F',u:[-37.5,38],v:[-48.5,-26]},
 village3:{title:'明治安田生命ビル　3F',u:[4,34],v:[-23,5]}
};
export const villagePlan=id=>Object.hasOwn(frames,id);
export function villageMap(c,room,{x,z},yaw){
 const {id,level}=room,frame=frames[id];
 if(!level||!frame)return;
 const [u0,u1]=frame.u,[v0,v1]=frame.v;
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
 text(frame.title,32,46,30,paper,'left');line('#406170',2,[31,90],[719,90]);
 // Surroundings not walked in this room: the atrium and the north passage.
 if(id==='village1'){rect(lot.west,lot.A,lot.east,lot.B,'#24404c');rect(lot.left,lot.north+1.18,lot.right,lot.A,'#24404c')}
 if(id==='village3')rect(lot.west,lot.A,lot.east,lot.B,'#24404c');
 // Walkable floor from the mask. Rows merge adjacent samples.
 c.fillStyle='#466576';c.strokeStyle='#466576';c.lineWidth=1;
 const step=.3;
 for(let v=v0;v<v1;v+=step){let first=null;
  for(let u=u0;u<=u1+step;u+=step){
   const visible=u<u1&&level.contains(origin.x+u+step/2,origin.z+v+step/2,0);
   if(visible){first??=u;continue}
   if(first===null)continue;
   const [a,b]=xy(first,v),[d,e]=xy(u,v+step);
   c.fillRect(a,b,d-a,e-b);first=null
  }
 }
 // Fixtures and names per floor.
 const label=(s,u,v,n=19,color=paper,align='center')=>text(s,...xy(u,v),n,color,align);
 const arrowLane=(a,b,v,from,to,color=lane)=>{
  line(color,6,xy(a,v),xy(b,v));
  const [px,py]=xy(to,v),dir=Math.sign(to-from);
  c.fillStyle=color;c.beginPath();c.moveTo(px+dir*8,py);c.lineTo(px-dir*4,py-7);c.lineTo(px-dir*4,py+7);c.closePath();c.fill()
 };
 if(id==='village1'||id==='villageB1'){
  const lifts=LB.bank;
  rect(lifts.center-lifts.width/2,LB.S-lifts.depth,lifts.center+lifts.width/2,LB.S,'#a5b6ba');
  label('低層棟エレベーター',lifts.center,LB.S-1.5,17,muted);
  arrowLane(LB.start,LB.end,LB.laneN,LB.start,LB.end,gold);
  arrowLane(LB.start,LB.end,LB.laneS,LB.start,LB.end,water);
  label(id==='village1'?'B1へ ↓':'1Fから ↓',(LB.start+LB.end)/2,LB.laneN-1.3,16,gold);
  label(id==='village1'?'B1から ↑':'1Fへ ↑',(LB.start+LB.end)/2,LB.laneS+1.4,16,water);
 }
 if(id==='village1'){
  label('北口通路',lot.laneX+.4,-46.9,18,muted);
  label('TOKYO創業ステーション',-6,-50.4,16,muted);
  label('アトリウム',12,-24,22,muted);
  arrowLane(EX.start,EX.end,EX.laneUp,EX.start,EX.end,water);
  arrowLane(EX.start,EX.end,EX.laneDown,EX.end,EX.start,gold);
  label('3F直通 ↑',(EX.start+EX.end)/2,EX.z-2,17,water);
  label('明治生命館',-22,-14.5,18,muted);
  label('仲通り →',42,-29,17,muted);
 }
 if(id==='villageB1'){
  for(const [name,side,a,b] of b1.shops){
   const v=side==='north'?b1.E.v0-.9:b1.E.v1+.9;
   rect(a+.1,side==='north'?b1.E.v0-4:b1.E.v1,b-.1,side==='north'?b1.E.v0:b1.E.v1+4,side==='north'?'#68573e':'#583d58');
   label(name,(a+b)/2,v,name.length>9?14:16,paper)
  }
  label('センチュリーコート丸の内',b1.court.u0+1.4,b1.court.v1+1.2,15,muted);
  arrowLane(flightB.end,flightB.start,flightB.laneUp,flightB.end,flightB.start,water);
  arrowLane(flightB.end,flightB.start,flightB.laneDown,flightB.start,flightB.end,gold);
  label('B2 FOOD HALL・二重橋前駅へ ↓',(flightB.start+flightB.end)/2,west.v0-1.2,15,gold);
  label('お手洗い・喫煙室',(b1.M.u0+b1.M.u1)/2,b1.M.v1+1.2,15,muted);
  label('B2 階段',(b1.stair.u0+b1.stair.u1)/2,b1.stair.v1+1.1,14,muted);
  label('仲通り 1F ↑',b1.E.u1+1,(b1.E.v0+b1.E.v1)/2,14,muted,'left');
 }
 if(id==='village3'){
  const r=f3.lobby;
  label('ラウンジ',(r.u0+r.u1)/2,-10,22,muted);
  label('受付・入館ゲート',(r.u0+r.u1)/2,f3.gate.v-1,17,muted);
  label('オフィスエレベーター',(r.u0+r.u1)/2,1.5,16,muted);
  for(const [name,a,b] of f3.shops)label(name.replace(/ .*/,''),r.u1+.6,(a+b)/2,15,paper,'left');
  for(const [name,a,b] of f3.doors)label(name.replace(/ /g,''),r.u0-.6,(a+b)/2,14,paper,'right');
  arrowLane(EX.end,EX.start,EX.laneUp,EX.start,EX.end,water);
  arrowLane(EX.end,EX.start,EX.laneDown,EX.end,EX.start,gold);
  label('1Fへ ↓',EX.end+3,EX.laneDown-1.6,16,gold);
  label('アトリウム（吹き抜け）',EX.landing.a-1,EX.landing.n-1.4,16,muted,'left');
 }
 // Links as numbered markers, listed below the plan.
 let n=0;const names=[];
 for(const p of level.links||[]){
  const {u,v}=toLocal(p.x,p.z);
  if(u<u0||u>u1||v<v0||v>v1)continue;
  const [px,py]=xy(u,v);n++;
  c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(px,py,10.5,0,2*Math.PI);c.fill();c.stroke();
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px sans-serif';c.fillText(String(n),px,py);
  names.push([n,p.label||p.to])
 }
 const here=toLocal(x,z),[hx,hy]=xy(here.u,here.v);
 c.save();c.translate(hx,hy);c.rotate(yaw);c.beginPath();c.moveTo(0,-26);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();
 c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.strokeStyle=paper;c.lineWidth=3.5;c.stroke();c.fillStyle='#00ba91';c.fill();c.restore();
 const dx=-Math.sin(bearing)*31,dy=-Math.cos(bearing)*31;
 line(muted,2,[655,145],[655+dx,145+dy]);text('北',692,126,20,muted);
 line('#406170',2,[31,824],[719,824]);
 for(let i=0;i<Math.min(names.length,8);i++){
  const [k,name]=names[i],a=i%2?388:38,b=849+Math.floor(i/2)*24;
  text(k+'  '+name,a,b,17,i%2?muted:paper,'left')
 }
 text('店の位置・階高は推定',719,912,16,muted,'right')
}
