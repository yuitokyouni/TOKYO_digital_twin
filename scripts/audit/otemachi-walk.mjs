// W-only test in game.js, including its real collision blocks and map transform.
// Checkpoints are independent of railPaths. Reposition once per whole return trip.
import assert from 'node:assert/strict';
import {runProbe} from './continuity.mjs';
function walkOtemachi(assert){
 // Deliberately independent of railPaths. Start on platform 1, not at
 // the public side of the fare line; end on the T09 platform.
 const m18=[[12,-582],[12,-557],[12,-556],[8.2,-556],[8.2,-549.9875],[2.5,-549.9875],[-.65,-549.9875],[-.65,-544]];
 const north=[[.15,-530],[.5,-524.25],[-1.15,-522.95],[-1.15,-511],[1.4,-504],[1.5,-500]];
 const mall=[[1,-480],[.55,-428],[.3,-417.4],[-3.1,-413.2],[-7.4,-413.2],[-7.4,-402],[-8.5,-389.2]];
 const west=[[-23.88,-389.4],[-23.88,-385],[-23.88,-382.255],[-23.88,-378.85]];
 const platform=[[-18.16,-378.85],[-14.16,-377.95],[-6.16,-377.95],[7,-377.95],[17,-377.95]];
 const routes=[
  ['M18 platform 1 → OOTEMORI → T09 platform 3/4 and back',[...m18,...north,...mall,...west,...platform]],
  ['M18 platform escalator',[[14.7,-582],[14.7,-558],[12,-556]]],
  ['ATM entrance and both side escalators',[[-13.62,-401.8],[-13.62,-413.2],[1.55,-413.2],[1.55,-411.3],[1.55,-413.2],[-3.38,-413.2],[-3.38,-401.8]]],
  ['M18 right escalator and back',[[1.5,-500],[.55,-512],[.55,-520.25],[-1.15,-520.8],[-1.15,-522.95],[.5,-524.25],[.15,-530],[-.65,-544]]],
  ['B1 bookmark → B2 and back',[[-23,-468],[0,-468]],true],
  ['I09 Otemachi → D6 and back',[[-213,-356.5],[-214.7,-339],[-215.45,-318],[-214.484,-272.92],[-241.484,-272.92],[-241.484,-274.41],[-242.05,-274.41]]],
  ['I09 Marunouchi → D6 and back',[[-214.7,-238],[-213.9,-253],[-214.4,-269],[-214.484,-272.92],[-241.484,-272.92],[-241.484,-274.41],[-242.05,-274.41]]],
  ['I09 Gyoko-dori → D6 and back',[[-209,-159],[-210,-178],[-214.7,-187],[-214.7,-232],[-213.9,-253],[-214.4,-269],[-214.484,-272.92],[-241.484,-272.92],[-241.484,-274.41],[-242.05,-274.41]]],
  ['D6 fork → slope → lift and back',[[-214.484,-272.92],[-241.484,-272.92],[-241.484,-271.92],[-243.484,-271.92],[-243.484,-271.27]]],
  ['T09 central → OOTEMORI → M18 → Z08',[[80,-393],[33,-393.5],[32.9,-388.4],[25,-388.4],[7,-389.1],[0,-389.1],...mall.slice(2).reverse(),[.3,-428],[-24,-428],[-24,-478],[1,-478],...north.slice().reverse(),[-.65,-544],[-.65,-551],[2.5,-552],[2.5,-564],[-2.45,-568],[-2.45,-573],[-16,-573],[-52,-572]]],
  ['M18 → T09 west → C11 → I09',[...north,...mall,west[0],[-66,-390],[-86,-390],[-98,-379.6],[-129,-377.5],[-176,-377.5],[-181,-376],[-213,-376],[-213,-355]]],
  ['B2 → OOTEMORI B1 south and back',[[0,-468],[-23,-468],[-32,-468],[-32,-438]],true],
  ['B2 → OOTEMORI B1 north and back',[[0,-470],[-23,-470],[-32,-470],[-32,-480],[-53,-480]],true],
  ['B2 plaza cross aisle',[[-23,-428],[-24,-442],[-24,-464],[1,-464],[1,-478],[-24,-478]]]
 ];
 return routes.map(([name,points,tower])=>{
  const [x,z]=points[0],hz=60;
  enter(tower&&x< -14.5?entrances.oteB1:entrances.tokyoOte,{x,z,yaw:0});key.clear();key.add('KeyW');
  const meshScene=scene;
  let frames=0,metres=0,maxStep=0,maxRise=0,changes=0;
  for(const [u,v] of [...points.slice(1),...points.slice(0,-1).reverse()]){
   const remaining=()=>Math.hypot(human.x-u,human.z-v);
   const limit=Math.ceil(remaining()*hz/pace)+50;
   camYaw=Math.atan2(u-human.x,human.z-v);updateCamera(0,true);
   for(let i=0;remaining()>pace/hz*.52;i++){
    const {x:a,z:b}=human,y=footY(a,b),previous=room.id;
    assert(i<limit,name+' blocked at '+[a,b]+' toward '+[u,v]);
    walk(1/hz);updateCamera(1/hz);updateUI();frames++;
    const {x,z}=human,step=Math.hypot(x-a,z-b),rise=Math.abs(footY(x,z)-y);
    if(previous!==room.id){
     changes++;
     assert.equal(scene,meshScene,'B1 and B2 should keep a shared scene');
     assert.equal(roomBlocks.length>0,room.id==='tokyoOte','wrong collision layer')
    }
    assert.equal(room.id,tower&&x< -14.5?'oteB1':'tokyoOte');assert(!isBlocked(x,z,.278));
    const point=mapPosition(room,human,camYaw);
    assert(Math.hypot(point.x-x,point.z-z)<.00001,'map mismatch');
    assert(step<=pace/hz+.00001&&rise<=.05,'jump '+[x,z,step,rise]);
    maxStep=Math.max(maxStep,step);maxRise=Math.max(maxRise,rise);metres+=step
   }
  }
  assert.equal(changes,tower?2:0);
  key.clear();
  const round=v=>+v.toFixed(4);
  return {name,frames,metres:round(metres),maxStep:round(maxStep),maxRise:round(maxRise)}
 })
}
console.log(await runProbe(walkOtemachi,null,assert))
