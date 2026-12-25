// The map uses the model's walkable floor plan. Project the routes, POIs
// and camera with the same registered transform. Never clamp the actor.
import {grid,paths,samples,mapped} from '../sim/undergroundAtlas.js';
import {buildings,bearing} from '../world/realLayout.js';
import {stores} from '../world/southFrame.js';
import {district} from '../world/southDistrict.js';
import {keiyoRooms} from '../world/keiyo.js';
import {tokyoRooms} from '../world/tokyoMetro.js';
import {roomLimit} from '../sim/access.js';
export const parkPlan=mapped;
const outlines=buildings.filter(b=>b.p.some(([x,z])=>x>=-410&&x<=350&&z>=-360&&z<=890)&&!b.far);
const routes=paths.map(path=>[path[1],Array.from(samples(path),p=>grid(path[0],...p))]);
let spans;
function floorMask(){
 // The floor mask, like the walking model, includes fixtures. Rasterise
 // only once, on opening this map. Adjacent rows share their edges.
 const out=[];
 for(const [id,x0,x1,z0,z1,inside] of [
  ['brickWay',-171,65,-134,43,district.contains],
  ['niju3',-20,225,-400,353,(x,z)=>!roomLimit(true,x,z,0)],
  ['tokyoB1',-42,54,-27,17,tokyoRooms.tokyoB1.contains],
  ['forumB1',-7,7,-7,12,keiyoRooms.forumB1.contains]
 ]){
  for(let z=z0;z<z1;z+=.5){
   let start=null;
   for(let x=x0;x<=x1;x+=.5){
    if(inside(x+.25,z+.25)){if(start===null)start=x;continue}
    if(start===null)continue;
    out.push([grid(id,start,z),grid(id,x,z),grid(id,x,z+.5),grid(id,start,z+.5)]);
    start=null
   }
  }
 }
 return out
}
const B='brickWay',M='niju3',T='tokyoB1',F='forumB1';
const stops=[
 [B,47,0,'京葉地下丸の内口','e',1],[B,-13.75,-28,'12  パークビル','e',1],
 [B,-90,0,'馬場先通り','e',1],[B,-125,-43.3,'明治安田生命','n',1],
 [M,0,-52.6,'二重橋前駅  3','n',1],[M,0,100,'B5','w',1],
 [B,-137,26,'丸の内二重橋ビル','s',1],[B,-90,26,'新東京ビル','e',1],
 [F,0,5,'4  国際フォーラム','s',1],[B,37,-19.6,'11  TOKIA','n',1],
 [B,-13.75,0,'大名小路','n',2],[B,-13.75,-109.5,'丸の内地下南口','n',1],
 [B,-6.79,-109.5,'南口ドーム','s',2],[B,-13.75,-73,'京葉アートロード','w',2],
 [T,33.75,0,'東京駅','n',1],[M,146,-230,'丸ビル','s',1],
 [M,0,-288,'7  行幸地下通路','n',1],[M,0,-230,'5a・5b','w',2],
 [M,0,-398,'大手町駅','e',1],[M,0,349,'日比谷駅','w',1],[M,149,336,'有楽町駅','e',1],
 [M,0,47.9,'1','w',2],[M,14,-230,'三菱商事','s',2],[M,96,-230,'ジャックポット','n',2],
 ...Object.values(stores).map(([x,z,name])=>[B,x,z,name,'n',3]),
 [B,-151.5,19,'EV前','n',3],[B,-151.5,41,'クリニック側','s',3],[B,-90,-12,'別館','w',3],
 [B,-111.5,26,'仲通り下','s',3],[B,-30.5,-28,'B2 / B1','s',3],[B,-90,-36,'B1 / B2','w',3],
 [B,61,0,'のりばへ','s',3],[B,-90,-43.3,'連絡口','n',3],[T,0,-13,'丸ノ内線','n',2]
].map(([id,x,z,name,side,rank])=>({p:grid(id,x,z),name,side,rank}));
export function sheet(id,x,z,zoom){
 const [a,b]=grid(id,x,z);
 const whole=zoom===2,detail=zoom===1;
 // Smoothly follow the walk. A fixed north/south threshold made the
 // same marker jump 200 px in a single step around the station ramp.
 const scale=whole?.824:detail?4.3:1.64;
 const cx=detail?a:whole?-47:-32;
 const cy=detail?b:whole?282:Math.max(b-193,Math.min(275,b+193));
 const xy=([u,v])=>[375+(u-cx)*scale,493+(v-cy)*scale];
 return {xy,scale,here:xy([a,b])}
}
export function parkMap(c,id,x,z,zoom,{line,text,dot,marker,water,ink,gold,paper,muted}){
 const {xy,here}=sheet(id,x,z,zoom),[u,v]=here;
 const blue='#8cc9fa',grey='#89a3ae';
 const colors=[water,gold,blue,grey];
 const whole=zoom===2,detail=zoom===1;
 text(whole?'丸の内　地下全体図':detail?'現在地周辺　地下通路':'丸の内　地下連絡通路',31,47,34,paper,'left');
 text('現在地',712,48,24,water,'right');
 dot(610,48,'#00ba91',9);
 line('#406170',2,[30,92],[720,92]);
 c.save();c.beginPath();c.rect(0,98,750,766);c.clip();
 function shape(p,fill,border,w){
  c.beginPath();for(const a of p)c.lineTo(...xy(a));
  c.closePath();c.fillStyle=fill;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
 }
 for(const b of outlines)shape(b.p,'#1d3642','#2f4853',1.4);
 spans??=floorMask();
 for(const p of spans)shape(p,'#466576','#466576',1);
 for(const [level,p] of routes)line(colors[level],whole?6:detail?10:8,...p.map(xy));
 // Guide labels stay clear of the arrow. Leaders attach only to real nodes.
 const busy=[[u-33,v-33,u+33,v+33]];
 // Don't hide a turn or put the name of one stop over another route.
 const avoid=[];
 for(const [,route] of routes)for(let k=0;k<route.length;k+=2){
  const [i,j]=xy(route[k]);if(i>0&&i<750&&j>96&&j<865)avoid.push([i,j])
 }
 const collides=(a,b,c,d)=>a<14||b<111||c>736||d>852||busy.some(([l,t,r,h])=>a<r+5&&c>l-5&&d>t-4&&b<h+4);
 const labels=[];
 const shopNames=Object.values(stores).map(v=>v[2]);
 const shown=stops.filter(s=>s.rank<=(whole?1:detail?3:2)).map(s=>({...s,screen:xy(s.p)}))
  .filter(({screen:[a,b]})=>a>=7&&a<=743&&b>109&&b<851);
 const distance=s=>Math.hypot(u-s.screen[0],v-s.screen[1]);
 shown.sort((a,b)=>(detail?0:a.rank-b.rank)||distance(a)-distance(b));
 for(const {screen:[a,b],name,side,rank} of shown){
  const shop=shopNames.includes(name);
  const size=whole?22:rank===1?25:22;
  c.font='600 '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
  const w=c.measureText(name).width*.5+5,h=size*.57+4;
  let placed=false;
  for(const g of [17,39,66,90,-17,-38,-65])for(const dir of shop?['n','w','e']:[side,'e','w','n','s']){
   const gap=Math.abs(g);
   if(placed)break;
   const dx=dir==='e'?1:dir==='w'?-1:0,dy=dir==='s'?1:dir==='n'?-1:0;
   const i=dx?a+dx*(w+gap):Math.max(w+17,Math.min(733-w,a));
   const j=b+dy*(h+gap);
   if(collides(i-w,j-h,i+w,j+h))continue;
   if(g>0&&avoid.some(([p,q])=>Math.abs(i-p)<w+4&&Math.abs(j-q)<h+4))continue;
   busy.push([i-w,j-h,i+w,j+h]);
   labels.push([name,i,j,size,rank===1?paper:muted]);
   if(gap>17||shop)line('#7397a3',2,[a,b],[i-dx*w,j-dy*h]);
   placed=true
  }
  if(placed&&shop){dot(a,b,gold,6);continue}
  if(placed||rank===1){dot(a,b,paper,whole?7:9);dot(a,b,ink,whole?4:5)}
 }
 for(const args of labels)text(...args);
 c.restore();
 // Grid north differs from geographic north, as on the surface sheet.
 const dx=-Math.sin(bearing)*36,dy=-Math.cos(bearing)*36;
 line(muted,3,[483,64],[483+dx,64+dy]);text('北',511,47,22,muted);
 dot(483+dx,64+dy,muted,4);
 line('#406170',2,[30,866],[720,866]);
 for(const [a,color,str] of [[32,gold,'B1'],[146,blue,'B2'],[265,water,'駅通路'],[408,grey,'改札内']]){
  line(color,7,[a,909],[a+26,909]);text(str,a+38,909,21,paper,'left')
 }
 text('位置・距離は推定',721,909,20,muted,'right');
 marker(...here)
}
