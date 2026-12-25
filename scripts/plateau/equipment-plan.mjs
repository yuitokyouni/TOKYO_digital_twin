// node scripts/plateau/equipment-plan.mjs > data/plateau/equipment/north.svg
// Offline comparison in the street grid. Do not assign exit IDs to PLATEAU features.
import assert from 'node:assert/strict';
import {northExits} from '../../client/sim/northExits.js';
import {m12Cut} from '../../client/world/stationM12.js';
import {streetLinks} from '../../client/sim/links.js';
import {grid} from '../../client/sim/undergroundAtlas.js';
import {equipment, rooms} from './equipment.mjs';

const scale=6, left=88, top=200, width=960, height=720;
const x=u=>left+(u+20)*scale, y=v=>top+(v+200)*scale;
const project=([u,v])=>[x(u),y(v)];
const visible=p=>p.some(([u])=>u>=-20)&&p.some(([u])=>u<=140)
  &&p.some(([,v])=>v>=-200)&&p.some(([,v])=>v<=-80);
const exits=[...northExits,{...m12Cut,n:12}].map(({n,x,z})=>{
  const {to,x:s,z:t,arrive:[u,v]}=streetLinks.find(p=>p.key==='stationM'+n);
  assert.equal(to,'stationNorthB1');
  return {n,points:[[x,z],[s,t],grid(to,u,v)]};
});
const floors=rooms(2023);
const focus=[117,143,503,506];
const c={ink:'#112f46',muted:'#4d6677',paper:'#fff',blue:'#114fbc',rose:'#ad2551',
  room:'#0a515b',stairs:'#00857f',landing:'#86b04a',es:'#dc7004',floor:'#e2eaef',candidate:'#b0e4de'};
const svg=[];
const add=s=>svg.push(s);
const n=t=>+t.toFixed(2);
function text(x,y,value,size=18,fill=c.ink,weight=400,anchor='start',halo=false){
  const stroke=halo?' stroke="white" stroke-width="5" paint-order="stroke" stroke-linejoin="round"':'';
  add(`<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="${anchor}"${stroke}>${value}</text>`);
}
function line(a,b,color,w=1,extra=''){
  add(`<path d="M${a.map(n)}L${b.map(n)}" stroke="${color}" stroke-width="${w}" ${extra}/>`);
}
function point(i,u,v){
  if(i===2)add(`<path d="M${n(u)},${n(v-9)}l9 9-9 9-9-9Z" stroke="white" stroke-width="2" fill="${c.rose}"/>`);
  else add(`<circle cx="${n(u)}" cy="${n(v)}" r="${i?5:7.5}" fill="${i?c.paper:c.blue}" stroke="${i?c.blue:c.paper}" stroke-width="${i?3:2}"/>`);
}

// Union the 2D projections of the source faces by scanline. Keep all the rings
// (even-odd fill) and never connect parts by a bounding box or convex hull.
function layer(kinds){
  const step=.5; // half SVG unit, i.e. 1/12 m. Display only.
  const rows=new Map();
  return {
    ingest(item){
      if(!kinds.includes(item.kind)||!visible(item.vertices))return;
      const p=item.vertices.map(project);
      for(const [index,face] of item.faces.entries()){
        if(item.degenerateFaces?.includes(index))continue;
        const rings=face.map(r=>r.map(i=>p[i]));
        const ys=rings[0].map(([,v])=>v);
        const end=Math.min(top+height,Math.max(...ys));
        const start=Math.max(top,step*Math.floor(Math.min(...ys)/step));
        for(let j=start;j<end;j+=step){
          const hits=[],v=j+step/2;
          for(const ring of rings)ring.forEach(([a,b],i)=>{
            const [d,e]=ring[(i+1)%ring.length];
            if((b>v)!==(e>v))hits.push(a+(d-a)*(v-b)/(e-b));
          });
          hits.sort((a,b)=>a-b);
          assert.equal(hits.length%2,0);
          if(!rows.has(j))rows.set(j,[]);
          for(let i=0;i<hits.length;i+=2)rows.get(j).push([hits[i],hits[i+1]]);
        }
      }
    },
    draw(fill){
      let path='';
      for(const [v,hits] of rows){
        let lo,hi;
        function span(){if(lo!==undefined)path+=`M${n(lo)},${v+step/2}H${n(hi)}`}
        for(const [a,b] of hits.sort((s,t)=>s[0]-t[0])){
          if(n(b)<=n(a)||b<=hi)continue;
          if(hi===undefined||n(a)>n(hi)){span();lo=a}
          hi=b;
        }
        span();
      }
      assert(path,'no projected equipment for '+kinds);
      add(`<path d="${path}" stroke="${fill}" stroke-width="${step}" shape-rendering="crispEdges" fill="none"/>`);
    }
  };
}
const stairs=layer(['run','stair']), landings=layer(['landing','landingSurface']), es=layer(['escalator']);
let esTip;
for(const item of equipment(2023,{filter:item=>!item.duplicateOf})){
  stairs.ingest(item);landings.ingest(item);es.ingest(item);
  if(item.kind==='escalator'&&item.name.endsWith(':2245085')){
    for(const p of item.vertices)if(!esTip||p[1]<esTip[1])esTip=p;
  }
}

add(`<svg xmlns="http://www.w3.org/2000/svg" width="1520" height="1050" viewBox="0 0 1520 1050" lang="ja" font-family="'Noto Sans CJK JP','Hiragino Sans',Meiryo,sans-serif">
<title>東京駅丸の内北側　模型の階段とPLATEAU設備の平面比較</title>
<desc>地上の階段上端、切替点、地下到着点を、2023年度の地下街の床面と設備に重ねて表示。出口と原典の対応は未確認。</desc>
<defs><clipPath id="map"><rect x="${left}" y="${top}" width="${width}" height="${height}"/></clipPath></defs>
<rect width="1520" height="1050" fill="white"/>`);
text(42,55,'東京駅 丸の内北側　階段と地下到着点の照合',34,c.ink,700);
text(1478,53,'DIGITAL TWIN TOKYO   /   M8 – M12',19,c.muted,700,'end');
text(42,94,'模型の下り方向を表示。破線はシーン切替時の座標差を示し、実際の通路を表しません。',21);
line([42,116],[1478,116],'#b7c8d2');
for(const [u,fill,label] of [[44,c.floor,'床面'],[143,c.candidate,'照合候補の床'],[316,c.stairs,'階段'],[416,c.landing,'踊り場'],[540,c.es,'エスカレーター']]){
  add(`<rect x="${u}" y="140" width="24" height="16" fill="${fill}"/>`);
  text(u+35,155,label);
}
for(const [i,u] of [801,1006,1214].entries()){
  point(i,u,148);
  text(u+20,155,['模型の階段上端','模型の切替点','模型のB1到着点'][i]);
}

add('<g clip-path="url(#map)">');
add(`<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="#f8fafb"/>`);
for(const selected of [false,true]){
  for(const {index,rings} of floors){
    if(focus.includes(index)!==selected)continue;
    for(const ring of rings.filter(visible)){
      const path=ring.map(p=>project(p).map(n).join(',')).join('L');
      add(`<path d="M${path}Z" fill="${selected?c.candidate:c.floor}" stroke="${selected?c.room:'#bac9d3'}" stroke-width="${selected?1.5:.85}"/>`);
    }
  }
}
for(let u=0;u<width;u+=60)line([left+u,top],[left+u,top+height],'#bac9d3',.8,'stroke-dasharray="3 4"');
for(let v=0;v<height;v+=60)line([left,top+v],[left+width,top+v],'#bac9d3',.8,'stroke-dasharray="3 4"');
stairs.draw(c.stairs);landings.draw(c.landing);es.draw(c.es);
for(const {points} of exits){
  const [a,b,d]=points.map(project);
  line(b,d,'white',4.5);
  line(b,d,c.rose,2.8,'stroke-dasharray="6 4"');
  line(a,b,'white',5.5);
  line(a,b,c.blue,3);
  [a,b,d].forEach(([u,v],i)=>point(i,u,v));
}
add('</g>');
add(`<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="none" stroke="#92a9ba"/>`);
for(let u=-20;u<=140;u+=20)text(x(u),946,u,17,c.muted,400,'middle');
for(let v=-200;v<=-80;v+=20)text(74,y(v)+6,v,17,c.muted,400,'end');
text(1074,946,'+x',17,c.muted,700);
text(32,946,'+z',17,c.muted,700);
// Only label offsets are hand-placed. The target coordinates come from the model.
const labels={
  8:[[-16,4],[-16,9]], 9:[[17,6],[17,6]], 10:[[16,6],[16,11]],
  11:[[20,-5],[15,16]], 12:[[25,-9],[-16,-8]]
};
for(const {n:id,points} of exits)for(const i of [0,2]){
  const [u,v]=project(points[i]),[dx,dy]=labels[id][i/2];
  text(u+dx,v+dy,'M'+id,19,i?c.rose:c.blue,700,dx<0?'end':'start',true);
}
for(const [index,dx,dy] of [[117,35,39],[143,0,-38],[503,78,-34],[506,60,30]]){
  const p=floors.find(r=>r.index===index).rings.flat().map(project);
  const [u,v]=[0,1].map(i=>{const a=p.map(q=>q[i]);return (Math.min(...a)+Math.max(...a))/2});
  const end=dx?[u+dx-7,v+dy-6]:[u,v+dy+5];
  const d=([a,b])=>Math.hypot(a-end[0],b-end[1]);
  line(p.reduce((a,b)=>d(a)<d(b)?a:b),end,c.room,1.1);
  text(u+dx,v+dy,'室 '+index,18,c.room,700,dx?'start':'middle',true);
}
const [u,v]=project(esTip);
line([u-23,v-21],[u-2,v+1],c.es,1.6);
text(u-28,v-20,'ES 2245085',17,'#984100',700,'end',true);
line([123,886],[243,886],c.ink,3);
for(const u of [123,183,243])line([u,878],[u,890],c.ink,2);
text(183,868,'20 m',18,c.ink,700,'middle');

text(1104,220,'模型の座標',24,c.ink,700);
text(1478,219,'x, z  （m）',18,c.muted,400,'end');
const names=['階段上端','切替点','B1到着点'];
exits.forEach(({n:id,points},i)=>{
  const v=246+i*117;
  line([1104,v],[1478,v],'#c3d1db');
  text(1104,v+62,'M'+id,22,c.ink,700);
  points.forEach(([u,z],j)=>{
    const ty=v+31+j*29;
    text(1173,ty,names[j],17,j===2?c.rose:c.blue,500);
    text(1478,ty,u.toFixed(2)+',  '+z.toFixed(2),18,c.ink,500,'end');
  });
});
line([1104,831],[1478,831],c.ink,1.5);
text(1104,868,'照合時の注意',20,c.ink,700);
text(1104,902,'室番号は2023年度の抽出順です。',18);
text(1104,932,'各室と出口番号の対応は未確定です。',18);
line([42,968],[1478,968],'#b7c8d2');
text(42,1001,'国土交通省 Project PLATEAU 地下街モデル（2023年度、CC BY 4.0）を加工。高さの異なる面も重ねて表示しています。',17,c.muted);
text(42,1029,'街区座標は右が +x、下が +z。設備は水平投影の概形です。通行可否や地上からの経路はこの図では判定できません。',17,c.muted);
add('</svg>');
console.log(svg.join('\n'));
