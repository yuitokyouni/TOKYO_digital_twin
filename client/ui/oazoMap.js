// Same floor rectangles, escalator endpoints and floor addresses as oazo.js.
// Orient the page with Tokyo Station at the foot of the plan. The B1
// passage is shown wider for legibility, including the transformed gaze.
import {floorFor,publicBounds,banks,oazoStationZ} from '../world/oazoLayout.js';
import {storeBounds} from '../world/maruzenLayout.js';
const blue='#9eceff',furniture='#476976';
const title=['地下連絡口','○○広場・丸善','丸善　文芸・絵本','丸善　専門書','丸善　洋書・文具'];
export function oazoMap(c,id,x,z,yaw,{line,text,dot,marker,water,ink,gold,paper,muted}){
 const n=floorFor[id],level=n?n+'F':'B1';
 const rects=[...publicBounds[n],...storeBounds[n]||[]];
 const lo=i=>Math.min(...rects.map(r=>r[i])),hi=i=>Math.max(...rects.map(r=>r[i]));
 const sx=n?664/(hi(2)-lo(0)):12,sz=Math.min(sx,660/(hi(3)-lo(1)));
 const u=x=>375+sx*(x-(lo(0)+hi(2))/2),v=z=>467+sz*(z-(lo(1)+hi(3))/2);
 const mx=u(x),my=v(z);
 function fill([a,b,e,f],col){c.fillStyle=col;c.fillRect(u(a),v(b),sx*(e-a),sz*(f-b))}
 function tag(s,x,z,col=paper,size=22){
  const a=u(x),b=v(z),dy=Math.abs(mx-a)<s.length*size*.5+25&&Math.abs(my-b)<32?(my<b?32:-32):0;
  text(s,a,b+dy,size,col)
 }
 text('オアゾ　'+level+'　'+title[n],31,48,31,paper,'left');
 dot(610,48,'#00ba91',9);text('現在地',712,48,24,water,'right');
 line('#406170',2,[30,92],[720,92]);
 for(const rect of publicBounds[n])fill(rect,'#284f57');
 for(const rect of storeBounds[n]||[])fill(rect,'#314c5c');
 if(!n){
  line(water,4,[u(0),v(-33.5)],[u(0),v(oazoStationZ)]);
  line(water,4,[u(-6),v(-6)],[u(0),v(-6)]);
  tag('地下広場',1.4,-26);
  text('東京駅　北側地下通路へ',375,832,24,water);
  text('↑  地下店舗街・大手町駅へ',375,113,21,water)
 }else{
  // Keep the long shelving runs and cross aisles visible under zone labels.
  function row(a,b,d){fill([a-d/2,b-.42,a+d/2,b+.42],furniture)}
  for(const a of [16.85,24.12,31.39,38.66])for(const b of [-33.64,-29.06])row(a,b,5.65);
  for(let j=0;j<(n===1?4:5);j++)for(const a of [20,30,40])row(a,-26.02+2.36*j,7.04);
  if(n===1){
   for(const a of [16.24,27.85,42.09])for(let j=0;j<3;j++)row(a,-44.91+2.73*j,a===16.24?5.28:9.7);
   fill([9.83,-46,10.17,-33.13],ink);fill([9.83,-26.87,10.17,-17],ink);
   line(water,6,[u(10),v(-33.1)],[u(10),v(-26.9)]);
   tag('丸善　正面入口',17.9,-30.9,water,21);
   tag('雑誌',29,-43.3);tag('政治・経済',24,-23);tag('ビジネス',43,-22);
   tag('レジ',47.8,-31.4,gold,20);
   tag('○○広場',0,-52.7,water,24);
   tag('壁画',-6.4,-48.6,muted,19);tag('スターバックス',7.9,-48.6,muted,19);
   tag('吹き抜け',.5,-24,muted);
   text('↓　東京駅 丸の内北口へ',175,822,23,water)
  }else{
   for(const b of [-47.59,-45.12])for(const a of [17.48,28.75,38.91])row(a,b,6.6);
   line(water,6,[u(10),v(-41.8)],[u(10),v(-38.2)]);
   tag('連絡橋',4,-40,water,20);tag('吹き抜け',4,-24,muted,20);
   if(n===2){
    tag('コミック',22,-46.8);tag('EHONS',46,-41.5,gold,23);
    tag('文芸・文庫',23,-23);tag('旅行・実用',43,-20.8)
   }else{
    for(const b of [15.96,23.39,26.01,28.46])for(const a of n===3?[16.44,26.84,37.67]:[26.33,37.67])row(a,b-30,n===3?6.9:3.56);
    tag(n===3?'cafe 1869':'M&C Café',46,-42,gold);
    if(n===3){
     tag('人文・教育',24,-24);tag('医学・理工',36,-6.5);
     tag('Personal Lounge',43,-2.7,gold,20)
    }else{
     tag('洋書',30,-23);tag('文具・時計',39,-6.4);
     tag('ギャラリー',17,-3.1,gold,20)
    }
   }
   text('東京駅側',375,816,22,muted)
  }
  tag('丸善　'+level,32,-31.25,paper,23)
 }
 for(const b of banks){
  if(n!==b.n&&n!==b.n+1)continue;
  const up=n===b.n,col=up?gold:blue,dir=up?1:-1;
  fill(b.rect,col);
  c.save();c.translate(u(b.mx),v(b.mz));
  if(b.dz)c.rotate(b.dz*Math.PI/2);
  const distance=(b.dx?sx:sz)*9.6;
  line(ink,3,[dir*distance*.35-4*dir,-6],[dir*distance*.35,0],[dir*distance*.35-4*dir,6]);
  c.font='bold 19px sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillStyle=ink;
  c.fillText(n+dir?n+dir+'F':'B1',-dir*6,0,distance*.5);
  c.restore()
 }
 line('#406170',2,[30,865],[720,865]);
 for(const [a,col,s] of [[31,gold,'上階へ'],[177,blue,'下階へ'],[321,water,'出入口・通路']]){
  line(col,7,[a,909],[a+23,909]);text(s,a+36,909,22,paper,'left')
 }
 text('配置は概略',715,909,20,muted,'right');
 marker(mx,my,Math.atan2(sx*Math.sin(yaw),sz*Math.cos(yaw)),.78)
}
