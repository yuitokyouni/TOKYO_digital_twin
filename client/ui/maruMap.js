// Same footprint and scale for every storey. Looking at another floor never
// moves the walker. The crosshair shows only the vertical projection.
import {maruFrame,outline} from '../sim/maruFrame.js';
import {maruRooms} from '../world/marucube.js';
import {rise,turn,rear,upper,beams,lower,sideSteps,food,maruLinks,naka,second} from '../sim/maruLinks.js';
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',mint='#86e1cc',gold='#ffd07b';
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
const P=({x,z})=>[375-(z-56)*6.25,460+(x+50)*6.25];
const floors=['maruB2','maruB1','maru','maruF2','maru3'];
export function floorButtons(bar,pose,select){
 bar.hidden=!pose;
 if(!pose)return;
 bar.replaceChildren();
 for(const level of floors){
  const b=document.createElement('button');
  b.textContent=maruFrame.frames.get(level).name;
  b.setAttribute('aria-pressed',String(level===pose.level));
  if(level===pose.level)b.setAttribute('aria-current','location');
  b.onclick=()=>{
   for(const other of bar.children)other.setAttribute('aria-pressed',String(b===other));
   select(level)
  };
  bar.append(b)
 }
}
export function maruMap(canvas,pose,level=pose.level){
 const f=maruFrame.frames.get(level),here=pose.level===level;
 const c=canvas.getContext('2d'),loc=(u,v)=>P(f.project(u,v));
 c.setTransform(canvas.width/750,0,0,canvas.height/950,0,0);
 c.fillStyle=ink;c.fillRect(0,0,750,950);c.lineCap='round';c.lineJoin='round';
 canvas.setAttribute?.('aria-label','丸ビル '+f.name+' 案内図　現在地は'+pose.floor);
 function path(points,color,width,fill){
  c.beginPath();for(const p of points)c.lineTo(...p);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 }
 function text(s,x,y,size=24,color=paper,align='center'){
  c.font='600 '+size+'px '+font;c.textBaseline='middle';c.textAlign=align;
  c.lineWidth=6;c.strokeStyle=ink;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
 }
 function dot([x,y],color,r=7){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function call(p,x,y,s,color=mint,align='left'){
  path([p,[x,y]],color,2);dot(p,color,7);
  text(s,x+(align==='left'?9:-9),y,23,color,align)
 }
 function run({k,a,b,across},color=gold){
  const ends=[a,b].map(d=>across?loc(d,k):loc(k,d));
  path(ends,ink,19);path(ends,color,11);
  for(const p of ends)dot(p,paper,6)
 }
 text('丸ビル　'+f.name,32,54,38,paper,'left');
 text(here?'現在地':'現在地は '+pose.floor,705,54,25,mint,'right');
 path([[30,99],[720,99]],'#47626e',2);
 path(outline.map(([x,z])=>P({x,z})),'#607a86',2,'#1d3440');
 // Paint adjacent strips from the collision footprint. Project all four
 // corners, so even a long oblique aisle has neither cracks nor step edges.
 const b1=level==='maruB1',b2=level==='maruB2';
 const [a,b,l,r]=b1?[132,175,-236,-224]:b2?[-6,6,-9,8]:[-14,46,-12,50.5];
 const inside=b1?(u,v)=>u<174.5&&v>=-234.95&&v<=-225.05:maruRooms[level].contains;
 const strip=.25;
 for(let v=l;v<r;v+=strip){
  let start=null;
  for(let u=a;u<=b;u+=strip){
   const on=u<b&&inside(u+strip/2,v+strip/2);
   if(on&&start===null)start=u;
   if(!on&&start!==null){
    const corners=[];
    for(let i=start;i<=u;i+=strip)corners.push(loc(i,v));
    for(let i=u;i>=start;i-=strip)corners.push(loc(i,v+strip));
    path(corners,'#405d69',.9,'#405d69');start=null
   }
  }
 }
 text('丸の内仲通り',377,144,24,muted);
 text('大名小路　·　東京駅側',375,773,24,muted);
 if(b1||level==='maru')for(const w of [naka,second]){
  const ends=[0,w.length].map(t=>P({x:w.x,z:w.z+w.sign*t}));
  // Draw at true width. Projecting a strip corner outside the narrow
  // flight would extrapolate the compressed passage into the street.
  if(b1)path([[-1,0],[1,0],[1,w.length],[-1,w.length]].map(([s,t])=>
   P({x:w.x+s*w.half,z:w.z+w.sign*t})),null,0,'#405d69');
  path(ends,ink,19);path(ends,mint,11);
  for(const p of ends)dot(p,paper,6);
  if(!b1){
   if(w===naka)call(ends[0],353,182,'← 丸チカ B1');
   else call(ends[0],31,306,'B1')
  }
 }
 if(b1){
  const mark=id=>{const q=maruLinks(level).find(p=>p.joint===id);return loc(q.x,q.z)};
  call(mark('westB1'),367,184,'仲通りへ');
  call(mark('lift'),94,258,'EV  1F',gold);
  call(mark('southB1'),44,452,'2nd側へ');
  call(mark('beams'),327,309,'階段　1F  ビームス横');
  call(mark('lower'),190,523,'階段　B2');
  call(loc(154,-234.95),344,414,'東京駅・丸ノ内線',gold);
  call(mark('east'),494,528,'階段　1F');
  call(mark('eastEsc-1'),499,684,'1F 昇り口',gold);
  text('丸チカ',237,623,30);
  text('二重橋前駅へ ↑',110,pose.x< -96?209:141,21,mint)
 }else if(b2){
  run(lower,mint);
  call(loc(0,-7.55),304,294,'B1 丸チカへ');
  call(loc(0,5.5),285,483,'B2 階段ホール',paper);
  text('この階は階段ホールまで再現',376,633,25,muted)
 }else{
  const one=level==='maru',two=level==='maruF2';
  if(one||two){run(rise);run(rear)}
  if(!one){run(turn);run(upper)}
  if(one){
   for(const p of maruLinks('maru').filter(p=>p.kind==='door')){
    const [x,y]=loc(p.x,p.z);
    path(p.joint==='south'?[[x,y-13],[x,y+13]]:[[x-16,y],[x+16,y]],mint,7)
   }
   run(beams,mint);run(sideSteps,mint);run(food,gold);
   text('ビームス ハウス',448,238,25);
   call(loc(9,6.95),348,292,'階段　B1・B2');
   call(loc(-12.14,-.3),62,386,'EV',gold,'right');
   text('マルキューブ',165,230,22);
   text('オフィスホール',525,441,23);
   text('2F',117,374,22,gold);
   call(loc(4.85,25.5),220,475,'2F',gold,'right');
   call(loc(15,36),509,617,'B1 丸チカ');
   text('2nd側',75,181,20,muted);
   text('東京駅側入口',375,733,22,mint)
  }else{
   text('吹き抜け',167,272,23,muted);
   if(two){
    path([loc(rise.k,rise.b),loc(rise.k,turn.k),loc(turn.a,turn.k)],gold,4);
    call(loc(turn.a,turn.k),312,271,'ここで横に乗り継ぎ',gold);
    text('1F',72,283,22,gold);text('3F',240,389,22,gold);
    text('化粧室',578,379,23,muted);
    call(loc(4.85,25),476,456,'1Fへ',gold)
   }else call(loc(1,turn.k),340,328,'2Fへ',gold);
   call(loc(-.8,25),243,622,two?'3Fへ':'2Fへ',gold,'right')
  }
 }
 path([[30,810],[720,810]],'#47626e',2);
 text(here?'現在地・視線':'同じ平面位置',83,855,22,mint,'left');
 text('昇降設備',337,855,22,gold,'left');
 text('階段・接続口',546,855,22,mint,'left');
 path([[293,855],[320,855]],gold,9);dot([527,855],mint);
 text('位置・形状は推定　｜　薄い輪郭は建物の外周',375,909,21,muted);
 function cursor(x,y,a){
  c.save();c.translate(x,y);c.rotate(a);
  if(here){
   path([[0,-25],[15,15],[0,8],[-15,15],[0,-25]],ink,10,'#00ba91');
   path([[0,-25],[15,15],[0,8],[-15,15],[0,-25]],paper,4)
  }else{
   dot([0,0],ink,14);dot([0,0],mint,11);dot([0,0],ink,8);
   for(const n of [-1,1]){path([[n*8,0],[n*19,0]],mint,3);path([[0,n*8],[0,n*19]],mint,3)}
  }
  c.restore()
 }
 cursor(55,855,0);
 cursor(...P(pose),pose.yaw+Math.PI/2)
}
