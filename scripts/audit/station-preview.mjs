// Render six in-game cameras directly from game geometry, without any
// reference images or online tiles. See scripts/audit/README.md for setup.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {Scene,PerspectiveCamera} from '../../client/lib/three.js';
import {CPU} from '../../client/render/cpu.js';
import {concourse,disposeHall} from '../../client/world/underground.js';
import {hibRender} from '../../client/sim/hibiyaFrame.js';
import {b1Floor} from '../../client/sim/access.js';
import {railRoom} from '../../client/world/railHall.js';
import {jrSouthRoom} from '../../client/world/jrSouth.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement(){
 const c=createCanvas(1,1),g=c.getContext('2d'),text=g.fillText.bind(g);
 g.fillText=(s,...args)=>{
  const original=g.font;
  if(/[一-龥ぁ-んァ-ヶー〒０-９]/.test(s))g.font=original.replace(/px .+$/,'px "Noto Sans CJK JP"');
  text(s,...args);g.font=original
 };
 return c
}};
const {PI}=Math;
const rows=[
 [railRoom,'大手町駅',[
  ['森のプラザ',-5.6,-473.6,-PI/2-.22,.24],
  ['東西線の分岐',0,-399,PI,.11]]],
 [jrSouthRoom,'東京駅',[
  ['八重洲南口手前',125,-16,PI/2,0],
  ['京葉線連絡通路',138,43,PI,0]]],
 [{build:concourse,floor:b1Floor},'日比谷駅',[
  ['千代田線の改札前',-3.5,511,PI+.37,0],
  ['日比谷線への下り',11,462,PI,-.33]]]
];
const W=512,H=288,margin=20,canvas=createCanvas(W*2+3*margin,3*(H+66)+margin);
const ctx=canvas.getContext('2d');ctx.fillStyle='#12242f';ctx.fillRect(0,0,canvas.width,canvas.height);
for(const [i,[room,label,poses]] of rows.entries()){
 const scene=new Scene(),view=createCanvas(W,H),ren=new CPU(view,W*H),cam=new PerspectiveCamera(70,W/H,.11,660);
 room.build(scene,()=>{});ren.setPixelRatio(1);ren.setSize(W,H);ren.capture(scene);
 for(const [j,[name,x,z,yaw,pitch]] of poses.entries()){
  const a=margin+j*(W+margin),b=i*(H+66);
  const [u,v]=room.build===concourse?hibRender(x,z):[x,z];
  cam.position.set(u,1.65+(room.floor?.(x,z)||0),v);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();
  ren.render(scene,cam);
  ctx.font='bold 21px "Noto Sans CJK JP", sans-serif';ctx.fillStyle=['#69dacd','#ff9d96','#ffc465'][i];
  ctx.fillText(label,a,b+43);ctx.fillStyle='#f7fafb';ctx.fillText(name,a+104,b+43);
  ctx.drawImage(view,a,b+66);
 }
 disposeHall(scene);globalThis.gc?.()
}
writeFileSync(process.argv[2]||'/tmp/station-preview.jpg',canvas.toBuffer('image/jpeg',82));
