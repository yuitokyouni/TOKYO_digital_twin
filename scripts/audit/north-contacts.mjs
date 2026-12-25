// node scripts/audit/north-contacts.mjs  —  regenerate the adjacent SVG.
// Only the text anchors are manually positioned. All plan geometry uses the
// registered 2023 floor rings, reconstructed edges, and current model lips.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {northExits} from '../../client/sim/northExits.js';
import {rooms} from '../plateau/equipment.mjs';
import {reconstruct} from './underground-reconstruct.mjs';
import {profile143} from './stair-profile.mjs';

const ink='#162f43',muted='#486074',model='#a52c69',flight='#075d60';
const status={
  candidate:['#196a9d','隣接候補'], 'height-review':['#b8520b','高さ要確認'],
  'shell-review':['#684097','内壁面あり'], blocked:['#ac3131','障害物'], narrow:['#976627','狭幅']
};
// Five boundaries in the detail view. Offsets place the letter beside the edge.
const selection=[[74,117,42,7],[143,670,42,-13],[174,670,31,18],
  [174,505,-36,-18],[505,506,36,-20]];
const X=x=>+(182+10*x).toFixed(2),Y=z=>+(2070+10*z).toFixed(2);
const point=([x,z])=>X(x)+','+Y(z);
const path=ring=>'M'+ring.map(point).join(' ')+'Z';
const line=(x,y,u,v,c,w)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`;
const text=(x,y,s,size=18,c=ink,weight=500,anchor='start')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const badge=(x,y,c,s)=>circle(x,y,14,c)+text(x,y+5.5,s,16,'white',700,'middle');

export function renderNorth({contacts}=reconstruct()){
  const rm=rooms(2023), profile=profile143({floorRooms:rm});
  const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="1340" height="930" viewBox="0 0 1340 930" font-family="Noto Sans CJK JP, Yu Gothic, sans-serif">
<title>東京駅北側の地下床と模型の階段上端</title>
<desc>PLATEAU 2023の床形状と5つの接触箇所。出口番号との対応や通行可否は未確認。</desc>
<defs>
<clipPath id="plan"><rect x="32" y="90" width="830" height="770"/></clipPath>
<marker id="tip" orient="auto" markerWidth="6" markerHeight="8" markerUnits="userSpaceOnUse" refX="6" refY="4"><path d="M0 0 6 4 0 8Z" fill="${flight}"/></marker>
</defs>
<rect width="1340" height="930" fill="white"/>
<rect x="32" y="90" width="830" height="770" fill="#f4f8fa"/>
<rect x="885" y="90" width="425" height="770" fill="#f4f8fa"/>`,
    text(32,58,'東京駅北側　地下の床と地上の階段',33,ink,700),
    text(1310,55,'PLATEAU 2023　／　模型の街路グリッドに重ねて表示',19,muted,500,'end'),
    '<g clip-path="url(#plan)">'];
  for(let x=-10;x<=60;x+=10)svg.push(line(X(x),90,X(x),860,'#dce6ec',1));
  for(let z=-190;z<=-130;z+=10)svg.push(line(32,Y(z),862,Y(z),'#dce6ec',1));
  for(const [id,fill] of [[174,'#d2e2ef'],[670,'#adcde5'],[505,'#d0e4ed'],
    [74,'#d0e4ed'],[143,'#91d5cb'],[117,'#91d5cb'],[506,'#91d5cb']]){
    svg.push(`<path fill="${fill}" stroke="#577b8b" stroke-width="1.2" fill-rule="evenodd" d="${rm[id].rings.map(path).join('')}"><title>室 ${id}</title></path>`);
  }
  for(const [id,x,z] of [[174,8,-151],[670,54,-168],[505,44.2,-182.3],
    [506,16,-188],[143,48,-139.8],[117,30.7,-135.5],[74,43,-126.6]])
    svg.push(text(X(x),Y(z),'室 '+id,18,ink,700,'middle'));
  svg.push(line(X(42.5),Y(-181.5),X(40.7),Y(-176.3),muted,1.3),
    circle(X(40.7),Y(-176.3),2.6,muted));
  for(const r of profile.runs){
    svg.push(`<path d="M${point(r.top)}L${point(r.bottom)}" stroke="${flight}" stroke-width="2.5" marker-end="url(#tip)"/>`);
  }
  for(const {x,z,n} of northExits){
    const dx=n===11?16:n===9?-15:0,dy=n===11?16:n===9?-16:-20;
    svg.push(circle(X(x),Y(z),10,'white'),circle(X(x),Y(z),7,model),
      text(X(x)+dx,Y(z)+dy,'M'+n,21,model,700,n===11?'start':'middle'));
  }
  svg.push(text(X(-8),Y(-160.4),'未割当',17,model,700,'middle'),
    '<rect x="622" y="122" width="23" height="17" fill="#91d5cb" stroke="#577b8b"/>',
    text(656,137,'階段・斜路の床',17,muted),
    '<rect x="622" y="154" width="23" height="17" fill="#d2e2ef" stroke="#577b8b"/>',
    text(656,169,'周辺の床',17,muted),
    line(72,158,72,115,ink,2),`<path d="M72 107 65 123 72 120 79 123Z" fill="${ink}"/>`,
    text(89,133,'−z',18),text(89,155,'グリッド上方',15,muted),
    line(676,812,776,812,ink,4),line(676,805,676,819,ink,2),line(776,805,776,819,ink,2),
    text(790,818,'10 m',17),'</g>',
    text(910,134,'境界における床の高低差',24,ink,700),
    text(910,171,'室番号の組',17,muted),text(1164,171,'絶対値',17,muted,500,'end'),
    text(1197,171,'要確認点',17,muted));
  selection.forEach(([a,b,dx,dy],i)=>{
    const hits=contacts.filter(c=>c.rooms[0]===a && c.rooms[1]===b);
    assert(hits.length,`Expected contact for ${a}–${b}`);
    // An edge can be split into several segments. The table and the map
    // both show the longest observed contact, never a line across gaps.
    hits.sort((p,q)=>q.widthM-p.widthM);
    const [{edge:[[x,z],[u,v]],heightDeltaM:h,status:key}]=hits;
    assert(Number.isFinite(h)&&h>=0);
    const [color,label]=status[key],letter='ABCDE'[i],y=208+49*i;
    const cx=X((x+u)/2),cy=Y((z+v)/2);
    svg.push(line(X(x),Y(z),X(u),Y(v),'white',9),line(X(x),Y(z),X(u),Y(v),color,5),
      line(cx,cy,cx+dx,cy+dy,color,1.6),badge(cx+dx,cy+dy,color,letter),
      line(910,y-24,1286,y-24,'#d2dee6',1),badge(925,y,color,letter),
      text(954,y+7,a+' – '+b,20,ink,700),text(1164,y+7,h.toFixed(3)+' m',18,ink,500,'end'),
      text(1197,y+7,label,17,color,700));
  });
  svg.push(text(910,458,'全5か所とも通行可否は未判定です。',19,ink,700),
    text(910,489,'内壁面のある境界では開口も未確認です。',17,muted),
    line(910,516,1286,516,'#ccdae3',1),
    text(910,559,'室 143　階段の下り方向',23,ink,700),
    text(910,600,'Run  '+profile.runs.map(r=>r.part.split(' ')[1]).join(' → '),25,flight,700),
    text(910,637,`右折 ${profile.turnDeg.toFixed(1)}°　落差 ${profile.dropM.toFixed(3)} m　踊り場 ${profile.landings.length} 面`,18,muted),
    line(910,670,1286,670,'#ccdae3',1),
    circle(920,710,7,model),text(940,717,'模型の地上階段上端',21,model,700),
    text(910,755,'M9 に対応する室は未割当です。',18,ink),
    text(910,789,'M8・M10・M11 も出口番号との対応は',18,ink),
    text(910,821,'候補に留まります。',18,ink),
    text(32,901,'出典　国土交通省 PLATEAU 2023 年度 地下街モデルを加工　｜　対象 7 室を抜粋。分割された境界は最長の辺を表示。',17,muted),
    '</svg>','');
  return svg.join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  writeFileSync(new URL('./north-contacts.svg',import.meta.url),renderNorth());
