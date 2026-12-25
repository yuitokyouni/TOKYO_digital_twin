// Per-frame (1/60 s) continuity probe for a ground<->underground transition.
// Drives the REAL game loop (same movement, link and camera code as the
// browser) through an exit and back, and records the walker's shared-grid
// position, foot height and gaze each step. A continuous space shows ~6 cm of
// travel per frame; a scene teleport shows a metre-scale spike. This measures;
// it never edits a coordinate. Run: node --expose-gc scripts/audit/continuity.mjs stationM9 [blocks.json]
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const cwd=process.cwd();
// No pixels are produced here, so a stub canvas replaces @napi-rs/canvas.
function stubCanvas(w=1,h=1){
 const canvas={width:w,height:h,clientWidth:w,clientHeight:h};
 const pixels=(a,b)=>({data:new Uint8ClampedArray(4*a*b),width:a,height:b});
 const gradient=()=>({addColorStop(){}});
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText:s=>({width:s.length*12}),getImageData:(x,y,a,b)=>pixels(a,b),createImageData:pixels},
  {get:(g,k)=>k in g?g[k]:()=>{}});
 canvas.getContext=()=>ctx;return canvas;
}
const elements={screen:stubCanvas(320,180)};
globalThis.document={createElement:()=>stubCanvas(),getElementById:id=>(elements[id]??={classList:{add(){},remove(){}},style:{},lastElementChild:{}})};
globalThis.HTMLElement=class{};
globalThis.matchMedia=()=>({matches:false});
globalThis.devicePixelRatio=1;
globalThis.location=new URL('https://example.com/#club');
globalThis.history={replaceState(o,t,url){globalThis.location=url}};

// Evaluated in game.js scope below. Only the renderer, moving traffic and
// unrelated village door are stubbed. The indoor meshes build their own blocks.
function prepareGame(blocks){
 scene=new T.Scene();camera=new T.PerspectiveCamera(57,1,.11,660);
 sun=new T.DirectionalLight(0xfff1d4,2.1);
 streets={update(){}};
 renderer={setSize(){},setPixelRatio(){}};
 life={cars:[],clear(){},update(){}};
 person=makePerson(0);scene.add(person);
 villageDoor={blocked(){return false},update(){}};
 if(blocks)for(const b of blocks)obstacles.push(b); // already half-extents

}
function probe(exit,obstacleCount){
 const well=northExits.find(w=>w.key===exit);
 const link=well?.street||streetLinks.find(s=>s.key===exit);
 const lip=well||m12Cut;
 const along=()=>(human[lip.axis]-lip[lip.axis])*lip.sign;
 const hz=60,cap=10*hz,hold=1.5*hz;
 const round=n=>+n.toFixed(3);
 const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
 function sample(){
  // Use exactly the projection and heading of the current-location arrow.
  const point=mapPosition(room,human,camYaw);
  if(room&&!point)throw Error('Missing map transform for '+room.id);
  const {x,z,yaw}=point||{x:human.x,z:human.z,yaw:camYaw};
  const inStair=!room&&(northExitFloor(x,z)!==null||m12StreetY(x,z)!==null);
  return {room:room?.id||'street',floor:room?room.level?.label:(inStair?'stair':'ground'),
   x,z,y:footY(human.x,human.z),datum:!room,yaw:angle(yaw),cameraYaw:angle(camYaw),
   pitch:camera.rotation.x,speedMps:human.v,blocked:isBlocked(human.x,human.z,.278)};
 }
 function tick(){
  walk(1/hz);updateCamera(1/hz);updateUI();
  return sample();
 }
 // Frame 0 is the initial pose. Switching frames are counted from 1.
 function delta(a,b){
  const step=Math.hypot(b.x-a.x,b.z-a.z);
  return {stepM:round(step),apparentSpeedMps:round(step*hz),
   yawStepDeg:round(Math.abs(angle(b.cameraYaw-a.cameraYaw))*180/Math.PI),
   arrowStepDeg:round(Math.abs(angle(b.yaw-a.yaw))*180/Math.PI),
   pitchStepDeg:round(Math.abs(b.pitch-a.pitch)*180/Math.PI),
   rawHeightStepM:round(Math.abs(b.y-a.y)),heightVerified:a.room===b.room};
 }
 function leg(name,targetRoom,settleFrames=hold){
  const start=sample(),startRoom=start.room,transitions=[];
  let previous=start,firstCrossing=null,peak=null,maxHeightStepM=0,maxYawStepDeg=0;
  let maxWalkStepM=0,stationaryFrames=0,settleMaxStepM=0,frame=0;
  key.clear();key.add('KeyW');
  // The 10 s cap applies ONLY to approach. At the first crossing we switch
  // to counting exactly 90 subsequent ticks, even if we bounce immediately.
  while(frame<(firstCrossing?firstCrossing.frame+settleFrames:cap)){
   frame++;
   const now=tick(),d=delta(previous,now);
   if(previous.room!==now.room){
    transitions.push({frame,from:previous.room,to:now.room,...d});
    firstCrossing??={frame,from:previous,to:now,...d};
   }else{
    maxWalkStepM=Math.max(maxWalkStepM,d.stepM);
    if(d.stepM===0)stationaryFrames++;
   }
   if(firstCrossing&&frame>firstCrossing.frame)settleMaxStepM=Math.max(settleMaxStepM,d.stepM);
   if(!peak||d.stepM>peak.stepM)peak={frame,from:previous,to:now,...d};
   maxHeightStepM=Math.max(maxHeightStepM,d.rawHeightStepM);
   maxYawStepDeg=Math.max(maxYawStepDeg,d.yawStepDeg);
   previous=now;
  }
  key.clear();
  const back=transitions.find(t=>t.to===startRoom);
  const reached=firstCrossing?.to.room===targetRoom;
  return {name,startRoom,targetRoom,start,afterRoom:previous.room,end:previous,
   crossed:!!firstCrossing,firstCrossing,transitions,reached,
   settled:reached&&transitions.length===1&&previous.room===targetRoom,
   settleFrames:firstCrossing?frame-firstCrossing.frame:0,settleMaxStepM,
   reenteredPreviousScene:!!back,reentryAfterFrames:back?back.frame-firstCrossing.frame:null,
   frames:frame,maxWalkStepM,stationaryFrames,maxStepM:peak.stepM,maxHeightStepM,
   heightVerified:false,maxYawStepDeg,spike:peak};
 }
 function outside(){
  location.hash='#'+exit;viewFromLink();
  camYaw=human.yaw=link.yaw;updateCamera(0,true);updateUI();
  if(room||along()>=0||Math.abs(human.x-views[exit].x)+Math.abs(human.z-views[exit].z)>.01)
   throw Error('Street bookmark obstructed or beyond lip: '+exit);
 }
 outside();
 const descend=leg('descend',link.to);
 // Repeat the bookmark walk and turn at the FIRST B1 landing. This keeps
 // the reverse approach independent of obstructions during the 90-frame hold.
 outside();
 const setup=leg('approach',link.to,0);
 const reverse=room?.level?.links.find(s=>s.to===exit);
 let ascend=null,topReached=false,finish=null;
 if(setup.reached&&reverse){
  camYaw=human.yaw=reverse.yaw;updateCamera(0,true);updateUI();
  ascend=leg('ascend','street');
  // Crossing into the outdoor scene still leaves the walker at the bottom
  // of the well. Report reaching the actual lip separately from the 90 ticks.
  if(ascend.settled){
   let frames=0;
   key.add('KeyW');
   while(!room&&frames<cap&&along()>=0){tick();frames++}
   key.clear();
   const across=lip.axis==='x'?'z':'x';
   topReached=!room&&along()<0&&Math.abs(human[across]-lip[across])<lip.width/2;
   finish={extraFrames:frames,end:sample()};
  }
 }
 const report={exit,hz,paceMps:pace,nominalStepM:pace/hz,obstacleCount,
  lip:{x:lip.x,z:lip.z},heightVerified:false,
  note:'W only. Angles in radians except *Deg. y and maxHeightStepM use scene-local origins. Cross-scene heights are unverified.',
  descend,ascend,topReached,finish};
 if(!ascend)report.ascendUnavailable=setup.reached?'missing reverse link':'B1 not reached';
 return report;
}

// Each audit runs in the same game.js scope as the browser, with one isolated
// game instance per invocation. External paths and arguments stay outside the
// generated module. Only the local probe and scene setup are evaluated in it.
let run=0;
export async function runProbe(test,path,...args){
 const blocks=path?JSON.parse(readFileSync(path,'utf8')):null;
 if(path&&(!Array.isArray(blocks)||!blocks.length||blocks.some(b=>![b.x,b.z,b.w,b.d].every(Number.isFinite))))
  throw Error('Expected an array of {x,z,w,d} street blocks');
 let app=readFileSync('client/game.js','utf8').split('\ninit().catch')[0]
  .replaceAll("from './","from '"+pathToFileURL(cwd+'/client/')+'');
 app=app.replace('disposeHall(scene);','disposeHall(scene);globalThis.gc?.();');
 app+="\nimport {m12Cut} from '"+pathToFileURL(cwd+'/client/world/stationM12.js')+"';\n";
 app+='export '+prepareGame.toString()+'\nexport default '+test.toString();
 try{
  const game=await import('data:text/javascript;base64,'+Buffer.from(app).toString('base64')+'#'+(++run));
  game.prepareGame(blocks);
  return game.default(...args,blocks?.length??null);
 }catch(e){
  e.stack=String(e.stack).replace(/data:text\/javascript;base64,[\w+/=]+/g,'game.js');
  throw e;
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [exit='stationM9',path]=process.argv.slice(2);
 if(!/^stationM(8|9|10|11|12)$/.test(exit))throw Error('Expected stationM8 through stationM12');
 globalThis.__continuity=await runProbe(probe,path,exit);
 console.log(JSON.stringify(globalThis.__continuity,null,2));
}
