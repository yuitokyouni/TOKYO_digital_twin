// Same-viewpoint renders of the Keiyo route's station scenes, for comparison
// with photographs taken from the same spots. Poses live in station-views.json.
//   node --expose-gc scripts/audit/station-views.mjs /tmp/station-loop
// Writes <out>/<id>.jpg per pose, contact.jpg, and index.html, which shows
// each render beside <out>/photos/<id>.jpg when such a photo exists.
// Photographs stay in the work directory; never add them to the repository.
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadLedger,viewReferenceSummary,writeReviewTemplate} from './visual-quality.mjs';
import * as T from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {domeRoom} from '../../client/world/southDome.js';
import {district,stackStation} from '../../client/world/southDistrict.js';
import {keiyoRooms} from '../../client/world/keiyo.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>{
 const c=createCanvas(1,1),g=c.getContext('2d'),original=g.fillText.bind(g);
 g.fillText=(s,...rest)=>{const f=g.font;if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=f.replace(/px .+$/,'px "Noto Sans CJK JP"');original(s,...rest);g.font=f};return c
}};
const out=process.argv[2]||'/tmp/station-loop';
mkdirSync(join(out,'photos'),{recursive:true});
const manifest=JSON.parse(readFileSync(new URL('./station-views.json',import.meta.url),'utf8'));
const W=1120,H=630;
const can=createCanvas(W,H),cam=new T.PerspectiveCamera(70,W/H,.11,660);
// One CPU renderer per scene: capture() keeps the captured meshes, so a
// shared renderer would draw the dome into the station and vice versa.
const renderers=new Map();
function rendererFor(world){
 if(!renderers.has(world)){const r=new CPU(can,540000);r.setPixelRatio(1);r.setSize(W,H);r.capture(world);renderers.set(world,r)}
 return renderers.get(world)
}

// Two sources of geometry: the South Dome room and the stacked Keiyo levels,
// where each level is translated by its stationOffsets.
const rooms={southDome:domeRoom,brickWay:district,keiyoB3:keiyoRooms.keiyoB3,keiyoB4:keiyoRooms.keiyoB4};
const dome=new T.Scene();domeRoom.build(dome,()=>{});
// stackStation builds the three Keiyo levels once; focus(id) translates the
// root so the chosen level's local coordinates are the world's, exactly as
// the game does when the walker changes level. Re-capture after each move.
const stack=new T.Scene();const focus=stackStation(stack);
const scenes={southDome:dome,brickWay:stack,keiyoB3:stack,keiyoB4:stack};
let focused=null,masks=[];
const rows=[],ledger=loadLedger();
for(const pose of manifest.poses){
 const {id,scene,x,z,yaw,pitch=0,label}=pose,room=rooms[scene],world=scenes[scene];
 if(world===stack&&focused!==scene){
  masks=focus(scene);focused=scene;stack.updateMatrixWorld(true);
  if(renderers.has(stack))renderers.get(stack).recapture(stack)
 }
 const clear=room.contains(x,z,.278)&&!(world===stack?masks:[]).some(b=>Math.abs(x-b.x)<b.w+.278&&Math.abs(z-b.z)<b.d+.278);
 const ren=rendererFor(world);
 cam.position.set(x,(room.floor?.(x,z)||0)+1.6,z);
 cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();
 ren.render(world,cam);
 writeFileSync(join(out,id+'.jpg'),can.toBuffer('image/jpeg',90));
 const hash='#in/'+scene+'/'+[x,z,yaw,pitch].map((n,i)=>n.toFixed(i<2?2:4)).join('/');
 rows.push({...pose,hash,clear,photo:existsSync(join(out,'photos',id+'.jpg'))});
 console.log((clear?'ok   ':'WALL ')+id.padEnd(14)+scene.padEnd(10)+label+'  '+hash)
}
// Contact sheet: two columns, label above each render.
const cols=2,cw=560,ch=315,pad=14,rowsN=Math.ceil(rows.length/cols);
const sheet=createCanvas(cols*(cw+pad)+pad,rowsN*(ch+44)+pad),g=sheet.getContext('2d');
g.fillStyle='#12242f';g.fillRect(0,0,sheet.width,sheet.height);
const {loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
for(const [i,r] of rows.entries()){
 const img=await loadImage(join(out,r.id+'.jpg')),cx=pad+(i%cols)*(cw+pad),cy=pad+Math.floor(i/cols)*(ch+44);
 g.font='bold 17px "Noto Sans CJK JP", sans-serif';g.fillStyle='#9defcc';g.fillText(r.id,cx,cy+20);
 g.fillStyle='#f7fafb';g.fillText(r.label,cx+150,cy+20);
 g.drawImage(img,cx,cy+30,cw,ch)
}
writeFileSync(join(out,'contact.jpg'),sheet.toBuffer('image/jpeg',84));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const html=`<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><title>駅構内の比較視点</title>
<style>body{font:14px/1.6 sans-serif;margin:20px;color:#142e30}h1{font-size:20px}section{margin:28px 0;border-top:1px solid #dde}figure{display:inline-block;margin:0 12px 8px 0;vertical-align:top}img{width:540px;display:block;border-radius:6px}figcaption{font-size:12px;color:#567}ul{margin:4px 0 0 18px}code{background:#eef}</style>
<h1>京葉線ルート　駅構内の比較視点（${rows.length}）</h1>
<p>左が模型の描画、右が同じ位置の現地写真（<code>photos/&lt;id&gt;.jpg</code> があれば表示）。差分は観察できる言葉で issues.json に残す。視覚品質の判定は visual-review.template.json を複製・記入する。修正前と同一カメラで比較するまで合格にはしない。</p>
${rows.map(r=>`<section><h2>${esc(r.id)}　${esc(r.label)}</h2><p>${esc(manifest.scenes[r.scene])}　<code>${esc(r.hash)}</code>${r.clear?'':'　<b style="color:#c00">視点が壁の中</b>'}</p>
<p>${esc(viewReferenceSummary(r.id,ledger))}（写真ファイルの存在だけでは確認済みとしない）</p><p>撮り方：${esc(r.shoot)}</p><ul>${r.check.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
<figure><img src="${esc(r.id)}.jpg" alt=""><figcaption>模型</figcaption></figure>${r.photo?`<figure><img src="photos/${esc(r.id)}.jpg" alt=""><figcaption>現地</figcaption></figure>`:'<figure><figcaption>現地写真なし</figcaption></figure>'}</section>`).join('\n')}
</html>`;
writeFileSync(join(out,'index.html'),html);
writeReviewTemplate(out,rows.map(r=>r.id),{ledger,baselineAvailable:false});
console.log(rows.length+' views rendered to '+out+'; photos found: '+rows.filter(r=>r.photo).length);
if(rows.some(r=>!r.clear))process.exitCode=1;
