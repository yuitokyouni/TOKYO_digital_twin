// node scripts/audit/north-network.mjs
// The baseline is frozen so a checkout without git history can regenerate the figure.
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {northRects,northPaths,northTies} from '../../client/sim/northPlan.js';
import {northExits} from '../../client/sim/northExits.js';
import {m12Cut} from '../../client/world/stationM12.js';

// PR #5, 8813e59. ground lip, old hall threshold, old shaft width,
// descent immediately before/after first switch, ascent step (continuity.mjs, 60 Hz).
const original=[
 [8,[29.4,-139.8],[29.4,-127.45],3.45,[29.4,-130.542447],[29.4,-126.28],3.709],
 [9,[-6.53,-163.5],[19.7,-93],3.28,[-6.53,-154.094947],[19.7,-91.83],67.025],
 [10,[24.45,-191.8],[38.4,-142.45],3.56,[24.45,-182.992447],[38.4,-141.28],43.421],
 [11,[55.6,-144],[58.4,-142.45],3.5,[44.639947,-144],[58.4,-141.28],13.297],
 [12,[116.3,-143],[104.3,-143],3.12,[105.237447,-143],[103,-143],1.457]
];
// client/world/stationRooms.js B1Rects and client/sim/northExits.js recesses.
const beforeRects=[
 ...original.slice(0,4).map(([,,[x,z],w])=>[x-w/2,x+w/2,z-2.65,z+1.11]),
 [27.3,35,-126.5,-120.5],[9,43.7,-92,-84],[34.7,43.7,-140.2,-8.8],
 [34.7,105,-141.5,-135.3],[96,105,-146.5,-135.3],[103.8,118,-144.55,-141.45]
];
// client/sim/undergroundAtlas.js stationNorthB1 polylines.
const beforePaths=[
 [[10.3,-88],[39.2,-88],[39.2,-10.1]],
 [[39.2,-88],[39.2,-138.4],[101,-138.4],[101,-143],[104.3,-143]],
 [[19.7,-88],[19.7,-93]],[[39.2,-124],[29.4,-124],[29.4,-127.45]],
 [[39.2,-138.4],[38.4,-138.4],[38.4,-142.45]],[[58.4,-138.4],[58.4,-142.45]]
];
const beforeTies={shin:[10.3,-88],central:[39.2,-10.1],oazo:[100.5,-145.9],east:[104.3,-138.2]};
const ink='#163047',muted='#456178',pale='#d1e1e8',teal='#006f6b',jump='#b72949';
const floor='#c5e8e3',outline='#81c2bc',paper='#f5f9fb';
const X=x=>+(120+x*4).toFixed(2),Y=z=>+(903+z*4).toFixed(2);
const pt=([x,z])=>X(x)+','+Y(z);
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text=(x,y,s,size=18,c=ink,bold=500,a='start')=>
 `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${bold}" text-anchor="${a}">${s}</text>`;
const path=(d,c,w,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const dot=(x,y,r,c,stroke='white',w=2)=>
 `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const dashed='stroke-dasharray="4 6" stroke-linecap="round"';

function table(current,links){
 const x=335,y=480,w=308,columns=current?['出口','x','z']:['出口','下り','上り'];
 const parts=[rect(x,y,w,276,'white',8),
  text(x+16,y+33,current?'B1 接続点の座標（m）':'切替時の水平移動（m）',20,current?teal:jump,700)];
 const row=(v,t,c,k)=>[0,1,2].map(i=>text(x+[16,173,290][i],t,v[i],18,c,k,i?'end':'start')).join('');
 parts.push(row(columns,y+70,muted,500));
 for(const [i,[n,,,,a,b,up]] of original.entries()){
  const down=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const values=current?links[n].map(v=>v.toFixed(2)):[down.toFixed(3),up.toFixed(3)];
  const top=y+83+i*37;
  parts.push(path(`M${x+15} ${top}h${w-30}`,pale,1),row(['M'+n,...values],top+26,!current&&n===9?jump:ink,n===9?700:500));
 }
 return parts.join('\n');
}

function panel(current){
 const ties=current?northTies:beforeTies;
 const links=current?Object.fromEntries([...northExits.map(({n,hall})=>[n,[hall.x,hall.z]]),[12,ties.m12]])
  :Object.fromEntries(original.map(([n,,threshold])=>[n,threshold]));
 const paths=current?northPaths:beforePaths;
 const parts=[`<g transform="translate(${current?732:32} 148)">`,
  rect(0,0,676,924,paper,10),rect(0,0,676,55,current?teal:ink,8),
  text(20,37,current?'変更後　階段と B1 を同じ座標で接続':'変更前　PR #5',24,'white',700),
  text(655,36,current?'推定配置':'8813e59',18,'white',500,'end'),
  rect(0,55,676,869,'url(#grid)'),
  path('M595 127V83m-5 7 5-7 5 7M595 127h46m-7-5 7 5-7 5',muted,2),
  text(595,79,'−z',16,muted,600,'middle'),text(653,132,'x',16,muted,600)];
 // Fill again above the outline so intersecting strips form one continuous floor.
 const tiles=(current?northRects:beforeRects).map(([a,b,c,d])=>
  `M${X(a)} ${Y(c)}H${X(b)}V${Y(d)}H${X(a)}Z`).join('');
 parts.push(`<path d="${tiles}" fill="${floor}" stroke="${outline}" stroke-width="2"/>`,
  `<path d="${tiles}" fill="${floor}"/>`,
  path(paths.map(r=>'M'+r.map(pt).join(' ')).join(''),teal,3.5,'stroke-linejoin="round"'));
 const labels={8:[-19,7,'end'],9:[-17,7,'end'],10:[18,-6],11:[19,7],12:[16,7]};
 for(const [n,oldLip,,,a,b] of original){
  const well=n===12?m12Cut:northExits.find(w=>w.n===n);
  const top=current?[well.x,well.z]:oldLip;
  if(top.some((v,i)=>v!==oldLip[i]))throw Error('Review changed surface location M'+n);
  const [x,y]=[X(top[0]),Y(top[1])], [dx,dy,anchor]=labels[n];
  const end=current?links[n]:a;
  parts.push(path(`M${pt(top)}L${pt(end)}`,muted,8),
   path(`M${pt(top)}L${pt(end)}`,'white',5,'stroke-dasharray="1.7 3.7"'),
   dot(x,y,8,ink),text(x+dx,y+dy,'M'+n,21,ink,700,anchor));
  if(!current){
   parts.push(path(`M${pt(a)}L${pt(b)}`,'white',6),path(`M${pt(a)}L${pt(b)}`,jump,3.6,dashed),
    dot(X(a[0]),Y(a[1]),3.5,jump,'none',0),dot(X(b[0]),Y(b[1]),4.5,jump,'white',1));
  }else parts.push(dot(X(end[0]),Y(end[1]),5.5,'white',teal,3));
 }
 for(const [key,name,cx,cy,tx,ty] of [
  ['shin','新丸ビル B1',82,590,27,616],['central','地下中央口方面',319,863,334,870],
  ['oazo','オアゾ B1',522,274,current?501:476,263],['east','JR 地下北口方面',584,391,476,417]
 ]){
  const [x,z]=ties[key];
  parts.push(path(`M${pt([x,z])}L${cx} ${cy}`,muted,1.5),
   rect(X(x)-4,Y(z)-4,8,8,ink),text(tx,ty,name,18,muted,600));
 }
 parts.push(table(current,links),path('M35 812v9h100v-9',ink,2.5),
  text(85,804,'25 m',18,ink,600,'middle'),'</g>');
 return parts.join('\n');
}

export function renderNetwork(){
 return [`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1162" viewBox="0 0 1440 1162" font-family="Noto Sans CJK JP, Yu Gothic, sans-serif">
<title>東京駅北側の地下通路と M8〜M12 階段の新旧比較</title>
<desc>左右とも同じ縮尺と模型座標。変更前の点線は下りの場面切替の前後を結ぶ。変更後の通路と出口番号の対応は推定。</desc>
<defs><pattern id="grid" x="20" y="3" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 100V0H100" stroke="#dce8ee" stroke-width="2" fill="none"/></pattern></defs>`,
 rect(0,0,1440,1162,'white'),text(32,58,'東京駅北側　地下通路と地上出口',34,ink,700),
 text(1408,55,'丸ノ内線 東京駅　／　改札外　B1',22,muted,500,'end'),
 dot(42,106,8,ink),text(62,113,'地上の階段上端（固定）',19),
 rect(310,96,39,20,floor),path('M310 106h39',teal,3.5),text(362,113,'床と歩行経路',19),
 rect(547,101,10,10,ink),text(570,113,'他の通路への接続',19),
 path('M784 106h47',jump,3.6,dashed),text(846,113,'変更前の下り切替',19),
 dot(1104,106,5.5,'white',teal,3),text(1123,113,'変更後の B1 接続点',19),
 panel(false),panel(true),
 text(32,1109,'左の点線は、場面が切り替わる前後の 1 フレーム（1/60 秒）の水平移動を示します。表の上り・下りは各方向の最初の切替です。',18,muted),
 text(32,1140,'両図とも模型の座標で、上は −z 方向です。地下の曲がり方・幅・出口との対応は推定です。高さは比較していません。',18,muted),
 '</svg>',''].join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 writeFileSync(new URL('./north-network.svg',import.meta.url),renderNetwork());
