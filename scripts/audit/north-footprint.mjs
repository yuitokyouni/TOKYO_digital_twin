// Horizontal overlap only. No navigation or coordinate edits.
// node scripts/audit/north-footprint.mjs
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {rooms,b1Shell} from '../plateau/equipment.mjs';
import {northRoutes} from '../../client/sim/northPlan.js';

// Apply parity to all closed rings within each room (including floor holes),
// then union rooms. Never cancel adjacent rooms by global parity.
function contains({rings}){
 const edges=[];
 for(const ring of rings){
  assert.deepEqual(ring[0],ring.at(-1));
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[u,v]=ring[i];
   if(z!==v)edges.push([x,z,v,(u-x)/(v-z)]);
  }
 }
 return (x,z)=>{
  let inside=false;
  for(const [u,v,w,slope] of edges)
   if((v>z)!==(w>z)&&x<u+(z-v)*slope)inside=!inside;
  return inside;
 };
}
const measure=()=>({lengthM:0,insideM:0,outsideM:0,tempOnlyM:0,neitherM:0});
const round=m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,+v.toFixed(4)]));

export function northFootprint(routes=northRoutes,stepM=.25,paint=null){
 assert(Number.isFinite(stepM)&&stepM>0);
 const source=rooms(2023),{group,floors}=b1Shell(source);
 assert.equal(floors.length,123);
 const shell=floors.map(contains);
 // Auxiliary comparison at the eastern end only. No shell classification or
 // confirmed exit number for these two candidate JR-side Temp rooms.
 const tempIds=[363,503];
 const temp=tempIds.map(i=>{
  assert.equal(source[i].group.name,'Temp');
  return contains(source[i]);
 });
 const total=measure();
 const perRoute=routes.map(([id,,line])=>{
  const m=measure();
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],length=Math.hypot(u-x,v-z);
   assert(Number.isFinite(length));
   const n=Math.max(1,Math.ceil(length/stepM)),weight=length/n;
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t;
    m.lengthM+=weight;
    const inside=shell.some(hit=>hit(a,b));
    if(paint)paint([x+(u-x)*j/n,z+(v-z)*j/n],[x+(u-x)*(j+1)/n,z+(v-z)*(j+1)/n],inside);
    if(inside)m.insideM+=weight;
    else{
     m.outsideM+=weight;
     if(temp.some(hit=>hit(a,b)))m.tempOnlyM+=weight;
     else m.neitherM+=weight;
    }
   }
  }
  for(const k of Object.keys(total))total[k]+=m[k];
  return {id,...round(m)};
 });
 return {year:2023,group,rooms:shell.length,tempIds,stepM,
  scope:'Length-weighted segment midpoints, all heights projected onto the registered grid. Width, height, walls, paid areas and passage rights are not tested. Overlapping levels in a room may cancel by parity.',
  outside:'Outside the 123-room projection. tempOnlyM and neitherM split this length; Temp does not extend shell coverage.',
  applied:false,total:round(total),perRoute};
}

// node scripts/audit/north-footprint.mjs --svg > scripts/audit/north-footprint.svg
export function renderFootprint(){
 const point=([x,z])=>[+(115+x*4.7).toFixed(1),+(1005+z*4.7).toFixed(1)];
 const strokes=[];
 const {total,perRoute}=northFootprint(northRoutes,.25,(a,b,inside)=>{
  const last=strokes.at(-1);
  if(last&&inside===last.inside&&last.b[0]===a[0]&&last.b[1]===a[1]&&
     (last.a[0]===b[0]||last.a[1]===b[1]))last.b=b;
  else strokes.push({a,b,inside});
 });
 const ink='#142e45',muted='#455f76',red='#bf3b24',green='#00736d';
 const label=(x,y,text,size=17,fill=ink,weight=500,anchor='start')=>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${text}</text>`;
 const out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1010 1080" width="1010" height="1080" font-family="Noto Sans CJK JP,Yu Gothic,sans-serif">',
  '<title>東京駅北側の推定通路と PLATEAU 2023 地下床の平面比較</title>',
  '<rect width="1010" height="1080" fill="white"/>',label(31,44,'東京駅北側　通路中心線と地下床の重なり',30,ink,700),
  label(32,80,'模型の座標（上が −z）　　縦横同縮尺　　地上の階段は除外',17,muted),
  '<clipPath id="region"><rect x="28" y="103" width="626" height="896"/></clipPath>',
  '<g clip-path="url(#region)"><rect x="28" y="103" width="626" height="896" fill="#f3f6f9"/>'];
 for(const {rings} of b1Shell(rooms(2023)).floors){
  if(!rings.some(r=>r.some(([x,z])=>z<5&&x>=-35&&x<=135)))continue;
  const path=rings.map(r=>'M'+r.map(p=>point(p).join(',')).join(' ')+'Z').join('');
  out.push(`<path d="${path}" fill-rule="evenodd" fill="#c9dee4" stroke="#8eafb9" stroke-width=".8"/>`);
 }
 for(const {a,b,inside} of strokes)
  out.push(`<path d="M${point(a)}L${point(b)}" stroke="${inside?green:red}" stroke-width="4"/>`);
 for(const [id,,pts] of northRoutes)if(/^M\d/.test(id)){
  const [x,y]=point(pts.at(-1));
  const [dx,dy]=({M8:[9,0],M9:[-39,-10],M10:[11,-9],M11:[9,6],M12:[-8,-19]})[id];
  out.push(`<circle cx="${x}" cy="${y}" r="5" fill="white" stroke="${ink}" stroke-width="2"/>`,label(x+dx,y+dy,id,18,ink,700));
 }
 out.push('<path d="M476 961v8h117.5v-8" stroke="#142e45" stroke-width="2" fill="none"/>',label(514,954,'25 m'),'</g>',
  label(681,136,'PLATEAU 2023 年度',21,ink,700),label(681,168,'丸ノ内線東京駅の対象 123 室',17,muted),
  label(681,228,(100*total.insideM/total.lengthM).toFixed(1)+'%',44,green,700),
  label(681,264,'対象床と重なる　'+total.insideM.toFixed(1)+' m',18,green,700),
  label(681,296,'対象床の外　　　'+total.outsideM.toFixed(1)+' m',18,red,700),
  label(681,328,'中心線の全長　　'+total.lengthM.toFixed(1)+' m',18,ink,700),
  label(681,394,'区間',17,muted),label(967,394,'対象床の外',17,muted,500,'end'));
 const names={central:'地下中央口方面',shin:'新丸ビル連絡口',metro:'北改札方面',gallery:'ギャラリー方面',east:'JR地下北口方面',oazo:'オアゾ方面'};
 perRoute.forEach(({id,outsideM},i)=>out.push(label(681,431+33*i,names[id]||id),
   label(967,431+33*i,outsideM.toFixed(1)+' m',17,ink,500,'end')));
 out.push(label(681,838,'読み方',18,ink,700),
  ...['平面上で重なるかを、中心線に沿い','25 cm 以下の間隔で調べた。','高さ・壁・改札は判定していない。','赤い部分にも対象外の室や別施設の','床がある可能性がある。'].map((s,i)=>label(681,872+i*28,s,16,muted)),
  label(30,1047,'国土交通省 Project PLATEAU 地下街モデルを加工。通路・出口番号は模型上の推定。現地の案内には使用できません。',15,muted),'</svg>');
 return out.join('\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 console.log(process.argv.includes('--svg')?renderFootprint():JSON.stringify(northFootprint(),null,2));
