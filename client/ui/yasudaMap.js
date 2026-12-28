import {vendors,aisle,hallBack,hallEast,hallWest} from '../world/yasudaFoodHall.js';
import {yasudaFlight} from '../world/yasudaLink.js';
// The visitor diagram is rotated with the station at the top. Use the same
// transform on the walking heading, including the different x/z scales.
export function yasudaMap(c,x,z,zoom,{line,marker,dot,text,ink,water,paper,gold,muted,localYaw}){
 const sx=zoom?20:9.47,sz=zoom?25.6:23.1;
 const offset=zoom?Math.max(-751,Math.min(0,476-147-(x+69)*sx)):0;
 const X=v=>388-v*sz,Z=u=>147+(u+69)*sx+offset;
 const box=(a,b,l,r,col)=>{
  c.fillStyle=col;c.fillRect(X(r),Z(a),sz*(r-l),sx*(b-a))
 };
 const cap=(name,u,v,w,size=20,color=paper,bg=ink)=>{
  if(v-size*.6<100||v+size*.6>870)return;
  c.font='600 '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
  c.textAlign='center';c.textBaseline='middle';
  if(bg){c.strokeStyle=bg;c.lineWidth=5;c.strokeText(name,u,v,w)}
  c.fillStyle=color;c.fillText(name,u,v,w)
 };
 text('明治安田ヴィレッジ　B2F',31,47,33,paper,'left');
 text('現在地',712,48,24,water,'right');dot(610,48,'#00ba91',9);
 line('#406170',2,[30,92],[720,92]);
 c.save();c.beginPath();c.rect(0,99,750,774);c.clip();
 const paving='#425d69',cafe='#b5834c',other='#966386';
 box(-69,-3.2,-1.67,1.67,paving);
 box(-3.2,3.2,-1.52,4.3,paving);
 box(-20.5,-11.7,-1.92,1.92,paving);
 box(hallWest,hallEast,hallBack,3.14,paving);
 box(-51,-30.5,3.14,5.92,paving);
 box(hallWest,-30.5,hallBack,aisle,'#68573e');
 box(-30.5,hallEast,hallBack,aisle,'#583d58');
 box(-40,-30.5,3.14,5.92,'#583d58');
 for(const [i,a,b,r,name] of vendors){
  const north=i<=8,v=Z((a+b)*.5);
  if(north){
   box(a+.04,b-.04,hallBack,r,i<=6?cafe:other);
   if(v<115||v>855)continue;
   // Leave room for the moving marker over an entrance or a counter.
   const near=Math.abs(Z(x)-v)<37;
   let u=X(aisle)+18;
   if(near&&X(z)>u-36&&X(z)<u+84)u=X(z)+37;
   dot(u,v,i<=6?gold:'#ecc2e1',zoom?17:14);
   cap(String(i).padStart(2,'0'),u,v,25,zoom?19:16,ink,null);
   const left=u+24,right=Math.min(730,X(hallBack)-6,near&&X(z)>left+52?X(z)-30:750);
   cap(name,(left+right)/2,v,right-left,zoom?23:20,paper,'#28231d')
  }else{
   box(a+.04,b-.04,r,5.92,other);
   if(v<115||v>855)continue;
   const u=Math.abs(Z(x)-v)<37&&z>3?X(5.92)-33:X(5.92)+20;dot(u,v,'#ecc2e1',14);cap(String(i).padStart(2,'0'),u,v,24,17,ink,null);
   cap(name,(u-4)/2,v,u-47,zoom?20:19,paper)
  }
 }
 // Four low-rise lift doors face the middle of the hall. They are not
 // connections to another floor. West of them the two escalators rise to B1.
 for(const u of [-49.35,-47.12,-43.88,-41.65])box(u-.872,u+.872,5.63,5.92,'#a5b6ba');
 {
  const f=yasudaFlight;
  box(f.x0,f.x1,f.z0,f.z1,paving);
  for(const [lane,color,up] of [[f.laneUp,water,true],[f.laneDown,gold,false]]){
   line(color,5,[X(lane),Z(f.end)],[X(lane),Z(f.start)]);
   const [tx,ty]=up?[X(lane),Z(f.start)]:[X(lane),Z(f.end)],dir=up?1:-1;
   c.fillStyle=color;c.beginPath();c.moveTo(tx,ty+dir*8);c.lineTo(tx-7,ty-dir*4);c.lineTo(tx+7,ty-dir*4);c.closePath();c.fill()
  }
  cap('B1 へ ↑',X(f.laneDown)-30,Z(f.end)-16,88,20,water)
 }
 for(const [u,name] of [[-57,'エスカレーター'],[-45.5,'低層棟 EV・お手洗い'],[-28.21,'階段']]){
  const edge=X(u===-45.5?5.92:3.14);
  cap(name,edge*.49,Z(u),edge-.22*edge,zoom?23:21,muted);
  line('#87a4ab',2,[edge*.82,Z(u)],[edge-2,Z(u)])
 }
 line(water,5,[X(0),Z(-68)],[X(0),Z(0)],[X(4.3),Z(0)]);
 cap('↑  二重橋前駅  3番出口',X(0),Z(-69)-23,368,24,water);
 cap('丸の内 FOOD HALL',Math.min(610,X(-8)),Z(hallWest)-22,246,22,gold);
 cap('仲通りの下',X(2.03)-81,Z(-15.91),146,21,muted);
 cap('B1 へ',X(4.3)-49,Z(0),88,22,water);
 cap('丸の内パークビル',X(-1.5)+120,Z(0),227,23,paper);
 cap('東京駅方面',X(-1.5)+120,Z(0)+29,183,20,muted);
 marker(X(z),Z(x),Math.atan2(sz*Math.cos(localYaw??0),-sx*Math.sin(localYaw??0)),.82);
 c.restore();
 line('#406170',2,[30,877],[720,877]);
 dot(43,912,gold,9);text('01–06  フードホール',63,912,20,paper,'left');
 dot(307,912,'#ecc2e1',9);text('07–10  飲食店',325,912,20,paper,'left');
 text('北 →',702,912,23,muted,'right')
}
