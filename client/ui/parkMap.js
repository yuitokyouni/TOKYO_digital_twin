import {northBounds,northTies} from '../sim/northPlan.js';
import {northExits} from '../sim/northExits.js';
import {inBrickPlan,brickMap} from './brickMap.js';
// The map uses the model's walkable floor plan. Project the routes, POIs
// and camera with the same registered transform. Never clamp the actor.
import {yasudaMap} from './yasudaMap.js';
import {grid,paths,samples,mapped} from '../sim/undergroundAtlas.js';
import {buildings,bearing} from '../world/realLayout.js';
import {yaesu,northEnd,passage,islands} from '../world/keiyoLayout.js';
import {parkSeat,parkRails} from '../world/parkCafe.js';
import {jr,stores} from '../world/southFrame.js';
import {district} from '../world/southDistrict.js';
import {keiyoRooms} from '../world/keiyo.js';
import {tokyoRooms} from '../world/tokyoMetro.js';
import {kitteRooms} from '../world/kitteFloors.js';
import {shinmaruRooms} from '../world/shinmaruRooms.js';
import {stationRooms} from '../world/stationRooms.js';
import {kitteStation as kLink,shinGyoko} from '../world/interiorConnections.js';
import {sections} from '../sim/hibiyaFrame.js';
import {hib,y18,hibLevel,flights,hibSpurs,hibBounds} from '../sim/hibiya.js';
import {roomLimit} from '../sim/access.js';
export const parkPlan=mapped;
const outlines=buildings.filter(b=>b.p.some(([x,z])=>x>=-410&&x<=350&&z>=-360&&z<=890)&&!b.far);
const routes=paths.map(path=>[path[1],Array.from(samples(path),p=>grid(path[0],...p))]);
// Fit the full route from Oazo through Hibiya. The top/bottom padding
// includes the direction arrow, not just its centre.
const bounds=routes.flatMap(([,route])=>route.map(p=>p[1]));
const northZ=Math.min(...bounds),southZ=Math.max(...bounds);
const overview={scale:654/(southZ-northZ),cz:(northZ+southZ)/2};
export function hibiyaPolygons(){
 const out=[];
 for(const [l,r,a,b] of hibBounds){
  const cuts=[a,...sections.map(p=>p[0]).filter(z=>z>a&&z<b),b];
  for(let i=1;i<cuts.length;i++){
   const u=cuts[i-1],v=cuts[i];
   out.push([grid(M,l,u),grid(M,r,u),grid(M,r,v),grid(M,l,v)])
  }
 }
 return out
}
let spans;
function floorMask(){
 // The floor mask, like the walking model, includes fixtures. Rasterise
 // only once, on opening this map. Adjacent rows share their edges.
 // Use exact edges of the Hibiya bays. Rounding x=3.25 to the other
 // side of the wall selects the parallel H08 flight at the C09 turn.
 const out=hibiyaPolygons();
 for(const [id,x0,x1,z0,z1,inside] of [
  ['brickWay',-171,65,-134,43,district.contains],
  ['brickWay',65,jr.x+195,-15,15,district.contains],
  ['niju3',-20,225,-400,100,(x,z)=>!roomLimit(true,x,z,0)],
  ['niju3',-16,26,100,330,(x,z)=>!roomLimit(true,x,z,0)],
  ['tokyoB1',-42,54,-27,17,tokyoRooms.tokyoB1.contains],
  ['forumB1',-7,7,-7,12,keiyoRooms.forumB1.contains],
  ['kitteB1',-14,18,-12,13,kitteRooms.kitteB1.contains],
  ['shinmaruB1',-90,11,-173,2,shinmaruRooms.shinmaruB1.contains],
  ['stationNorthB1',...northBounds,stationRooms.stationNorthB1.contains]
 ]){
  for(let z=z0;z<z1;z+=.5){
   let start=null;
   for(let x=x0;x<=x1;x+=.5){
    if(x<x1&&inside(x+.25,z+.25)){if(start===null)start=x;continue}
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
 [B,-67.8,-29.24,'1F 踊り場','n',3],[B,...parkSeat[16],'ベンチ','w',3],
 [B,jr.x+yaesu.x,yaesu.z,'京葉地下八重洲口','e',1],[B,jr.x+northEnd,-passage,'3  丸の内三丁目方面','n',2],
 [B,47,0,'京葉地下丸の内口','e',1],[B,-13.75,-28,'12  パークビル','e',1],
 [B,-90,0,'馬場先通り','e',1],[B,-125,-43.3,'明治安田生命','n',1],
 [M,0,-52.6,'二重橋前駅  3','n',1],[M,0,100,'B5','w',1],
 [B,-137,26,'丸の内二重橋ビル','s',1],[B,-90,26,'新東京ビル','e',1],
 [F,0,5,'4  国際フォーラム','s',1],[B,37,-19.6,'11  TOKIA','n',1],
 [B,-13.75,0,'大名小路','n',2],[B,kLink.x-13.75,kLink.z-133.5,'KITTE B1','s',1],
 ['shinmaruB1',-23,-48,'新丸ビル B1','w',1],['stationNorthB1',7.6,-88,'丸の内地下北口方面','e',1],['stationNorthB1',...northTies.oazo,'オアゾ方面','n',1],['stationNorthB1',105.2,-143,'M12','e',2],
 [B,-13.75,-109.5,'丸の内地下南口','n',1],
 [B,-6.79,-109.5,'南口ドーム','s',2],[B,-13.75,-73,'京葉アートロード','w',2],
 [T,33.75,0,'東京駅','n',1],[M,146,-230,'丸ビル','s',1],
 ...northExits.map(w=>['stationNorthB1',w.hall.x,w.hall.z,'M'+w.n,w.n===11?'e':'n',2]),
 [M,139,-288,'行幸地下ギャラリー','n',2],
 [M,0,-288,'7  行幸地下通路','n',1],[M,0,-230,'5a・5b','w',2],
 [M,0,-398,'大手町駅','e',1],
 [M,-9.4,hib.forum,'I08  三田線','w',1,'東京国際フォーラム方面改札'],
 [M,9.4,y18.west,'Y18  有楽町線','e',1,'日比谷方面改札'],
 [M,y18.office,344.5,'EV専用改札','s',3],
 [M,y18.central+.55,y18.east,'中央改札','n',2],
 [M,y18.jr+.55,y18.east,'JR有楽町駅方面改札','n',2],
 [M,-6.5,hib.park,'I08  三田線','w',2,'日比谷公園方面改札'],
 [M,5.7,hib.h08,'H08  日比谷線','w',1,'日比谷公園方面改札'],
 [M,-6,hib.c09,'C09  千代田線','w',1,'日比谷交差点方面改札'],
 ...hibSpurs.map(({points,label,dir})=>[M,...points.at(-1),label,dir,3]),
 [M,0,47.9,'1','w',2],[M,14,-230,'三菱商事','s',2],[M,96,-230,'ジャックポット','n',2],
 ...Object.values(stores).map(([x,z,name])=>[B,x,z,name,'n',3]),
 [B,-151.5,19,'EV前','n',3],[B,-151.5,41,'クリニック側','s',3],[B,-90,-12,'別館','w',3],
 [B,-111.5,26,'仲通り下','s',3],[B,-30.5,-28,'B2 / B1','s',3],[B,-90,-36,'B1 / B2','w',3],
 [B,61,0,'のりばへ','s',3],[B,-90,-43.3,'連絡口','n',3],[T,0,-13,'丸ノ内線','n',2]
].map(([id,x,z,name,side,rank,gate])=>({p:grid(id,x,z),name,side,rank,gate}));
const onMetro=id=>id===M||id==='niju1';
export function sheet(id,x,z,zoom){
 const [a,b]=grid(id,x,z);
 const whole=zoom===2,detail=zoom===1;
 // Smoothly follow the walk. A fixed north/south threshold made the
 // same marker jump 200 px in a single step around the station ramp.
 const south=onMetro(id)&&!whole?Math.max(0,Math.min(1,(z-120)/150)):0;
 const scale=whole?overview.scale:detail?4.3+3.7*south:1.64+1.98*south;
 const north=['stationNorthB1','shinmaruB1'].includes(id);
 // Keep both facing gates on screen even as the walker crosses the hall.
 const center=(initial,focused)=>initial+(focused-initial)*south;
 const cx=whole?-47:center(detail?a:north?0:Math.max(-32,a-180),a-Math.max(-hib.elbow,Math.min(hib.elbow,x)));
 const cy=whole?overview.cz:center(detail?b:north?Math.max(b-193,Math.min(80,b+70)):Math.max(b-193,Math.min(275,b+193)),b);
 const xy=([u,v])=>[375+(u-cx)*scale,(whole?480:493)+(v-cy)*scale];
 return {xy,scale,here:xy([a,b])}
}
export function parkMap(c,id,x,z,zoom,paint){
 if(!zoom&&inBrickPlan(id,x,z))return brickMap(c,x,z,paint);
 if(id==='yasudaB2'&&zoom!==2)return yasudaMap(c,x,z,zoom,paint);
 const {line,text,dot,marker,water,ink,gold,paper,muted}=paint;
 const {xy,here,scale}=sheet(id,x,z,zoom),[u,v]=here;
 const blue='#8cc9fa',grey='#89a3ae';
 const colors=[water,gold,blue,grey];
 const whole=zoom===2,detail=zoom===1;
 const hibiya=onMetro(id)&&z>270;
 text(whole?'丸の内・日比谷　地下全体図':hibiya?'日比谷・有楽町　地下通路':detail?'現在地周辺　地下通路':'丸の内　地下連絡通路',31,47,whole?31:34,paper,'left');
 const deck=hibiya?hibLevel(x,z):id==='keiyoB3'?'B3':id==='keiyoB4'?'B4':id==='keiyoGate'?'B2':'';
 text(deck?deck+'  現在地':'現在地',712,48,24,water,'right');
 dot(deck?574:610,48,'#00ba91',9);
 line('#406170',2,[30,92],[720,92]);
 c.save();c.beginPath();c.rect(0,98,750,766);c.clip();
 function shape(p,fill,border,w){
  c.beginPath();for(const a of p)c.lineTo(...xy(a));
  c.closePath();c.fillStyle=fill;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
 }
 for(const b of outlines)shape(b.p,'#1d3642','#2f4853',1.4);
 // The lower decks run past the eastern end of B2. Keep the actor on
 // the footprint of the current floor even on the underground overview.
 if(id==='keiyoB3'||id==='keiyoB4'){
  const aprons=id==='keiyoB3'?[[-23,185,-16,16]]:islands.map(z=>[-102,102,z-4.84,z+4.84]);
  for(const [w,e,l,r] of aprons){
   const deck=[[w,l],[e,l],[e,r],[w,r]].map(([x,z])=>grid(id,x,z));
   shape(deck,'#334f60','#658293',1.5)
  }
 }
 spans??=floorMask();
 for(const p of spans)shape(p,'#466576','#466576',1);
 for(const [level,p] of routes)line(colors[level],whole?6:detail?10:8,...p.map(xy));
 if(hibiya&&!whole){
  // A short flight across the junction stays on B1, so changing colour
  // alone cannot show it. Mark every flight in the same room metres.
  for(const f of flights){
   const alongX=f.axis==='x';
   const n=Math.ceil(f.n*(f.step??.32)*scale/5);
   for(let k=0;k<n;k++){
    const t=f.start+f.n*(f.step??.32)*(k+.5)/n;
    const ends=[-1,1].map(s=>f.at+s*Math.min(1.3,f.w/2));
    line(ink,2,...ends.map(u=>xy(grid(M,alongX?t:u,alongX?u:t))))
   }
  }
 }
 if(detail){
  line('#eec084',3,...parkSeat.map(p=>xy(grid(B,...p))));
  for(const rail of parkRails)line('#a2b4bf',3,...rail.map(p=>xy(grid(B,...p))))
 }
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
 for(const {screen:[a,b],name,side,rank,gate} of shown){
  const shop=shopNames.includes(name);
  const size=whole?22:rank===1?25:22;
  c.font='600 '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
  const width=c.measureText(name).width*.5+5;
  let placed=false;
  // In the local view, label the station and the exact gate on its own
  // side. Drop the subtitle at the edge instead of swapping east and west.
  const subSize=detail?18:21;
  for(const subtitle of gate&&!whole?[gate,null]:[null]){
   if(placed)break;
   if(subtitle)c.font='600 '+subSize+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
   const w=subtitle?Math.max(width,c.measureText(subtitle).width*.5+5):width,h=subtitle?31:size*.57+4;
   for(const g of [17,39,66,90,120,-17,-38,-65])for(const dir of gate?[side]:shop?['n','w','e']:[side,'e','w','n','s']){
    const gap=Math.abs(g);
    if(placed)break;
    const dx=dir==='e'?1:dir==='w'?-1:0,dy=dir==='s'?1:dir==='n'?-1:0;
    const i=dx?a+dx*(w+gap):Math.max(w+17,Math.min(733-w,a));
    const j=b+dy*(h+gap);
    if(collides(i-w,j-h,i+w,j+h))continue;
    if(g>0&&avoid.some(([p,q])=>Math.abs(i-p)<w+4&&Math.abs(j-q)<h+4))continue;
    busy.push([i-w,j-h,i+w,j+h]);
    labels.push([name,i,subtitle?j-13:j,size,rank===1?paper:muted]);
    if(subtitle)labels.push([subtitle,i,j+14,subSize,muted]);
    if(gap>17||shop)line('#7397a3',2,[a,b],[i-dx*w,j-dy*h]);
    placed=true
   }
  }
  if(placed&&shop){dot(a,b,gold,6);continue}
  if(placed||rank===1){dot(a,b,paper,whole?7:9);dot(a,b,ink,whole?4:5)}
 }
 if(hibiya&&!whole){
  // Keep off-screen destinations at the through passage's edges.
  // These are directions, not extra POIs on the registered plan.
  const top=xy(grid(M,0,hib.forum))[1],bottom=xy(grid(M,0,hib.h08))[1];
  if(x>45&&z<=351){
   if(!collides(20,116,370,146))text('←  三田線・日比谷線・千代田線',26,131,22,water,'left')
  }else if(!collides(425,116,719,146))text(top<100?'↑  三田線・有楽町線':'↑  B5・二重橋前駅',432,131,23,water,'left');
  if(x<=45&&bottom>864&&!collides(410,808,734,845))text('↓  日比谷線・千代田線',426,826,23,gold,'left');
  else if(x<=45&&xy(grid(M,-3.5,526))[1]>864&&!collides(90,808,294,845))text('↓  千代田線',286,826,23,gold,'right')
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
 marker(...here,undefined,hibiya&&!detail?.7:1)
}
