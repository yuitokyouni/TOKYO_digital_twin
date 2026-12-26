import {mitaStep} from './sim/mitaSeam.js';
import {walkEye} from './sim/perspective.js';
import {northRecovery,northTies} from './sim/northPlan.js';
import {mobile,profile,frameRatio} from './render/profile.js';
import {northExitFloor,northExits} from './sim/northExits.js';
import {oteFloor,oteCamera,oteLanding} from './world/oteC10.js';
import {northPaving} from './world/shinNorth.js';
import {squareFloor} from './world/firstSquareLayout.js';
import {masakadoFloor} from './world/masakado.js';
import {CPU} from './render/cpu.js';
import * as T from './lib/three.js';
import {makePerson,gait} from './world/models.js';
import {traffic} from './sim/realTraffic.js';
import {avenue} from './world/avenue.js';
import {landmarks} from './world/landmark.js';
import * as town from './world/realLayout.js';
import {views,viewOrder,streetView,comparisonAt,mapAt,geographic,viewHash,parseView,sidewalkNear} from './world/walkViews.js';
import {realCity,realCitySteps} from './world/realCity.js';
import {villageMotion} from './world/villageEntry.js';
import {realStreets,forestFloor} from './world/realStreets.js';
import {floorButtons,maruMap} from './ui/maruMap.js';
import {walkThrough,maruPose,maruLevel,maruFrame} from './sim/maruFrame.js';
import {maruRooms} from './world/marucube.js';
import {beltAt,stationOffsets,gateZone,decks,run,northEnd} from './world/keiyoLayout.js';
import {district as brickWay,stackStation} from './world/southDistrict.js';
import {jr,art,fromSouth,toSouth,offset} from './world/southFrame.js';
import {routeViews as parkViews} from './world/brickWay.js';
import {parkBelt,parkRise,parkLanding,parkPier} from './world/parkCafe.js';
import {oazoRooms,stackOazo} from './world/oazo.js';
import {oazoViews,oazoStationZ} from './world/oazoLayout.js';
import {railViews,railName} from './sim/rail.js';
import {villageViews,villageLabels,villageInfo,villageName,villageIds} from './world/villageLevels.js';
import {granstaViews,granstaLabels,granstaInfo,granstaName,granstaIds} from './world/granstaLevels.js';
import {villageStreetBlocked,toLocal as villageLocal,beltSpeed as villageBelt} from './world/villageLayout.js';
import {escalatorMotion} from './world/villageFloors.js';
const routeViews={...parkViews,...oazoViews,...railViews,...villageViews,...granstaViews};
import {restoreYasuda,yasudaPosition,yasudaWing,onYasudaFlight,yasudaFlight} from './world/yasudaLink.js';
import {keiyoRooms} from './world/keiyo.js';
import {southRoom} from './world/southPassage.js';
import {descents,routeName,clearWalkwayRail} from './world/keiyoTransfer.js';
import {jrSouthRoom} from './world/jrSouth.js';
import {domeRoom} from './world/southDome.js';
import {tokyoRooms} from './world/tokyoMetro.js';
import {kitteRooms} from './world/kitteFloors.js';
import {shinmaruRooms} from './world/shinmaruRooms.js';
import {stationRooms} from './world/stationRooms.js';
import {m12StreetY,m12StreetBlocked,m12Flights} from './world/stationM12.js';
import {streetLinks,passageLinks,streetReturn,nearbyLink} from './sim/links.js';
import {interior,hoshinoyaFloor} from './world/interiors.js';
import {streetWells,wellHeight} from './sim/streetWells.js';
import {metroExits} from './world/nijubashi.js';
import {concourse,disposeHall} from './world/underground.js';
import {platform} from './world/chiyoda.js';
import {hibRender,hibMove} from './sim/hibiyaFrame.js';
import {hibName,flights as hibFlights} from './sim/hibiya.js';
import {stairsRise,roomStart,roomLimit,crossing,endId,b1Floor,actionAt,transfer,undergroundViews} from './sim/access.js';
import {saves} from './data/progress.js';
import {grid,mapPosition,mapped} from './sim/undergroundAtlas.js';
import * as scenes from './sim/scenes.js';
import {hasPlan,indoorMap} from './ui/indoorMap.js';
import {inBrickPlan} from './ui/brickMap.js';
import {drawMap,pickPoint} from './ui/realnav.js';
import {soundscape} from './audio.js';
import {walkCamera,lookDrag,stickVector} from './sim/walkCamera.js';

const $=id=>document.getElementById(id);
const {doors,onRoad}=town;
const {sin,cos,abs,min,max,round,hypot,atan2,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const distance=(p,q)=>hypot(q.x-p.x,q.z-p.z);
const angleDiff=(a,b)=>atan2(sin(b-a),cos(b-a));
const damp=(x,t,r,dt)=>lerp(x,t,1-Math.exp(-r*dt));
const dampA=(x,t,r,dt)=>x+angleDiff(x,t)*(1-Math.exp(-r*dt));
const touch=matchMedia('(pointer:coarse)').matches;
const canvas=$('screen'),sound=soundscape();
let renderer,scene,camera,sun,streets,life,person,villageDoor;
let low=false,detail=1;
const buildings=[],obstacles=[];
const block=(x,z,w,d)=>{const b={x,z,w:w/2,d:d/2};obstacles.push(b);if(w>4&&d>3)buildings.push(b)};
const human={x:0,z:0,yaw:0,v:0,walk:0},actor=human;
let terraceView=null;
let mode=2,camYaw=0,camPitch=0,camDist=0,openingTilt=0,easeView=false,inspect=false;
const chase=walkCamera(),tiltPref='otemachi.look.vertical';
// Scene map and extra B1 links come from the shared registry (client/sim/scenes.js).
const {levels,b1Links}=scenes;
let vertical=-1,pace=3.45,wide=1;
const speeds=[2.24,3.45,5.6];
const restoreChoice=(id,options,fallback)=>{
 try{const pref=localStorage.getItem(id);if(pref!==null&&options.includes(Number(pref)))return Number(pref)}catch{}
 return fallback
};
pace=restoreChoice('tokyo.pace',speeds,pace);
wide=restoreChoice('tokyo.fov',[0,1,2],wide);
vertical=restoreChoice(tiltPref,[-1,0,1],-1);
let clock=0,last=0,paused=false,contextLost=false,muted=true,noticeUntil=0;
const key=new Set(),joy={x:0,y:0,id:null},finger={id:null};
let autoStairs=true,stairTilt=0;
let stationLayer=null,oazoLayer=null;
let outdoor=null,room=null,roomBlocks=[],atLimit=false;
const places=Object.values(doors);
const entrances={...doors,...Object.fromEntries(metroExits.map(p=>[p.id,{...p,metro:true}]))};
const surfaceIds=Object.keys(entrances);
entrances.nijuPlatform={...entrances.niju3,id:'nijuPlatform',platform:true};
for(const [id,level] of Object.entries(levels)){
 const anchor=id==='kitte'?doors.kitte:level.anchor|| (kitteRooms[id]?doors.kitte:shinmaruRooms[id]?{x:-10,z:-102.1176,yaw:-PI/2}:stationRooms[id]?{x:123.38,z:-116.88,yaw:PI/2}:id==='brickWay'?{x:-42,z:277,yaw:-PI/2}:level===jrSouthRoom||level===domeRoom||level===southRoom?{x:122,z:99,yaw:PI/2}:keiyoRooms[id]?{x:111,z:438,yaw:0}:tokyoRooms[id]?{x:51,z:0,yaw:PI/2}:doors.maru);
 entrances[id]={...anchor,id,label:level.label,level}
}
// Keep the B2 address space for old bookmarks, station arrivals, and saved
// journeys. Only the address changes at the landing, not the scene or camera.
entrances.yasudaB2={x:-165,z:277,yaw:-PI/2,id:'yasudaB2',label:'明治安田生命ビル　B2'};
function localAddress(){
 const b2=room?.id==='brickWay'&&yasudaPosition(actor);
 if(b2)return {place:entrances.yasudaB2,point:b2};
 if(room?.id==='brickWay'){
  const {id,point}=fromSouth(actor);
  return {place:entrances[id],point}
 }
 return {place:room,point:actor}
}
const allDoors=surfaceIds.map(id=>entrances[id]);
function registeredPose(){
 return room&&maruPose(room.id,actor,camYaw,footY(actor.x,actor.z))
}
const nearbyDoor=()=>!room&&allDoors.find(p=>distance(actor,p)<(p.metro?3.65:p.id==='maru'?5.1:p.id==='kitte'?1.75:4.4));
const outdoorsAt=()=>room?.metro?entrances[endId(actor.z)]:room;
const maruViews={
 maruCube:['丸ビル 1F 吹き抜け',-8.2,-8.45,PI],
 maruBeams:['ビームス ハウスと階段',0,-4.5,1.98],
 maruSteps:['丸ビル B2への階段前',9,-3,PI],
 maruInner:['丸ビル 1F 館内通路',0,13,2.95],
 maruOffice:['オフィスエントランス',9,15.5,PI/2],
 maruEscalator:['丸ビル 1F 奥のエスカレーター',4,19,PI]
};
function maruSpot(id){
 enter(entrances.maru,coords(maruViews[id].slice(1)));
 camPitch=id==='maruSteps'? .28:id==='maruCube'?-.31:id==='maruBeams'?-.035:-.095;
 updateCamera(0,true)
}
const linksHere=()=>!room?streetLinks:room.level?.links||(room.metro&&!room.platform?b1Links:[]);
// Do not offer the escalator behind the player as the next destination.
const paidConnection=link=>link?.transfer||
 (room?.id==='stationConcourse'&&link?.to==='jrSouth')||
 (room?.id==='jrSouth'&&link?.to==='stationConcourse');
function manualLink(){
 const link=nearbyLink(linksHere(),actor);
 if(link?.keiyo||link?.oazoRail||link?.oazo||link?.tower||link?.mita||link?.seam||paidConnection(link))return null;
 if(link&&['brickWay','yasudaB2','keiyoGate'].some(id=>room?.id===id||link.to===id)&&cos(link.yaw-camYaw)<-.1)return null;
 return link&&(link.joint||room&&Object.hasOwn(maruRooms,room.id))&&cos(camYaw-link.yaw)<.22?null:link
}
const coords=([x,z,yaw])=>({x,z,yaw});
// The two sides of each north B1 opening have parallel, unit-scale grid
// axes near the threshold. Carry the proposed step (including its lateral
// offset) through the matching reverse door. 'arrive' is for manual visits.
function crossThreshold(link,x,z){
 const north='stationNorthB1',from=room?.id;
 // Meiji Yasuda Village: the lobby threshold, the express foot and the
 // escalator seams keep street-grid metres on both sides. Keep walking.
 if(link.village||link.seamless){
  const dest=entrances[link.to];
  if(!dest){
   if(!streetBlocked(x,z,.278)){leave({id:link.to,x,z},true);setLink(link.to)}
   return true
  }
  let p=dest.level.snap?.(x,z)??{x,z};
  if(link.remote){
   // The far side is another scene in its own metres. Keep the lateral
   // position in the lane and continue one short step past the seam.
   const [ax,az]=link.arrive,c=cos(link.yaw),s=sin(link.yaw);
   const d=(x-link.x)*c+(z-link.z)*s;
   p={x:ax+d*c+.04*s,z:az+d*s-.04*c}
  }
  if(dest.level.contains(p.x,p.z,.278)&&enter(dest,p,null,true))setLink(shareHash().slice(1));
  return true
 }
 // Carry the attempted step through the opening, never the bookmark
 // inset. A diagonal step near a jamb can land outside the next mask.
 if(link.mita||link.tower){
  const dest=entrances[link.to];
  const p=link.mita?mitaStep(link,x,z):{x,z};
  const inside=dest.level?dest.level.contains(p.x,p.z,.278):!roomLimit(true,p.x,p.z,.278);
  if(inside&&enter(dest,p,null,true))setLink(shareHash().slice(1));
  return true
 }
 // The B2 overview is compressed. Preserve physical lane and stride in
 // local metres around its door, rather than scaling a step via the map.
 if(paidConnection(link)){
  const dest=entrances[link.to==='keiyoGate'?'brickWay':link.to];
  const door=dest.level.links.find(p=>link.transfer?p.transfer:p.to===from);
  const target={x:door.x+x-link.x,z:door.z+z-link.z};
  if(dest.level.contains(target.x,target.z,.278)&&enter(dest,target,null,true))
   setLink(shareHash().slice(1));
  return true
 }
 if(!link.oazoRail&&from!==north&&link.to!==north)return false;
 const [gx,gz]=from?grid(from,x,z):[x,z];
 const to=entrances[link.to];
 if(!to){
  const door=streetLinks.find(d=>d.key===link.to&&d.to===north);
  if(!door)return false;
  if(!streetBlocked(gx,gz,.278)){
   leave({id:door.key,x:gx,z:gz},true);
   setLink(door.key)
  }
  return true
 }
 const reverse=to.level.links.find(d=>d.to===(from||link.key));
 if(!reverse)return false;
 const [u,v]=grid(to.id,reverse.x,reverse.z);
 const target={x:reverse.x+(gx-u),z:reverse.z+(gz-v)};
 // Crossing is not a bookmark restore. If a jamb blocks this lane, stay on
 // this side instead of letting the save-recovery logic pick a room spawn.
 if(to.level.contains(target.x,target.z,.278)&&enter(to,target,null,true))
  setLink(shareHash().slice(1));
 return true
}
function followLink(link,walking=false){
 const {to,arrive}=link;
 // Switch only the collision mask at mid-flight, without teleporting to the
 // centre of a stair, resetting input/zoom or disposing adjacent geometry.
 if(link.oazo){
  const axis=Math.abs(sin(link.yaw))>.5?'x':'z';
  human[axis]=link[axis]+.034*(axis==='x'?sin(link.yaw):-cos(link.yaw));
  room=entrances[to];roomBlocks=oazoLayer(to);
  if(renderer instanceof CPU){scene.remove(person);renderer.recapture(scene);scene.add(person)}
  updateCamera(0,true);setLink(shareHash().slice(1));return
 }
 if(link.keiyo){
  const next=to==='keiyoGate'?'brickWay':to;
  human.x=link.x+stationOffsets[room.id][0]-stationOffsets[next][0]+.034*sin(link.yaw);
  room=entrances[next];roomBlocks=stationLayer(next);
  if(renderer instanceof CPU){
   scene.remove(person);renderer.recapture(scene);scene.add(person)
  }
  updateCamera(0,true);setLink(shareHash().slice(1));
  return
 }
 const stair=link.kind==='outside-stairs',look=camPitch,opening=openingTilt,tilt=stairTilt,auto=autoStairs;
 const preserveLanding=arrive&&['tokyoOte','brickWay','yasudaB2','keiyoGate','tokyoSouth','kitteB1','shinmaru','shinmaruB1','stationNorth','stationCentral','stationNorthB1','stationConcourse'].some(id=>room?.id===id||to===id);
 const returning=streetReturn(to);
 if(returning){
  if(walking&&link.joint){
   const p=walkThrough(link,actor,camYaw);
   if(!streetBlocked(p.x,p.z,.278))Object.assign(returning,p,{yaw:p.yaw-PI})
  }
  leave(returning);
  if(stair&&walking){camPitch=look;openingTilt=opening;stairTilt=tilt;autoStairs=auto}
  setLink(returning.id);return
 }
 const next=to==='maruB1'||to==='niju7'?'niju3':to;
 const target=walking&&link.joint?walkThrough(link,actor,camYaw):arrive?coords(arrive):null;
 // Keep the selected IC lane when crossing in either direction.
 if(target&&link.manual&&(room?.id==='stationCentral'||to==='stationCentral')){
  const relative=actor.z-link.z;
  target.z+=1.24*(1+Math.round(relative/1.24))
 }
 if(target&&((room?.id==='southDome'&&to==='jrSouth')||(room?.id==='jrSouth'&&to==='southDome'))){
  target.z=1.26*Math.max(-2,Math.min(2,Math.round(actor.z/1.26)))
 }
 enter(entrances[next],target);
 if(stair){
  camPitch=walking?look:0;openingTilt=walking?opening:0;
  stairTilt=walking?tilt:.48;autoStairs=walking?auto:true;easeView=true
 }
 if(link.joint?.startsWith('cube-')&&next==='maruF2')cue('2F　踊り場で左へ曲がると3Fです',3);
 if(link.joint?.startsWith('turn-')&&next==='maruF2')cue('2F　踊り場で右へ曲がると1Fです',3);
 setLink(preserveLanding?shareHash().slice(1):to==='maru'||to==='kitte'?to+'-lobby':to)
}
function setLink(id){
 const url=new URL(location.href);url.hash=id;history.replaceState(null,'',url)
}
function portal(id){
 const link=!id&&manualLink();
 if(link){followLink(link);return}
 if(room?.level)return;
 if(room){
  const action=id||actionAt(room,human);
  if(!action)return;
  if(action!=='out'){
   const [to,position]=transfer(action,human);
   enter(entrances[to],position);
   setLink(to==='nijuPlatform'?to:position.z< -140?'nijuGate':'nijuSouthGate');return
  }
  const target=outdoorsAt();leave();setLink(target.id)
 }else{
  const door=id?entrances[id]:nearbyDoor();
  if(door){enter(door);setLink(door.id+'-lobby')}
 }
}
const view=()=>({x:actor.x,z:actor.z,yaw:atan2(sin(camYaw),cos(camYaw)),elevation:camera.rotation.x});
function snapshot(){
 const {place,point:{x,z}}=localAddress();
 return {version:2,room:place?.id||null,walk:{x,z,yaw:view().yaw},elevation:clamp(view().elevation,-1.3,1.3)}
}
function restore(s){
 if(!s||!s.walk||s.room&&!Object.hasOwn(entrances,s.room))throw Error();
 // The station scene now owns the southern end of the old Oazo link.
 // Carry legacy bookmarks across the seam without losing their heading.
 if(s.room==='oazoB1'&&s.walk.z>oazoStationZ&&s.walk.z<=71.7&&abs(s.walk.x)<=4.5){
  const [x,z]=northTies.oazo;
  enter(entrances.stationNorthB1,{...s.walk,x:x+s.walk.x,z:z+s.walk.z-oazoStationZ},s.version===2?s.elevation:null);return
 }
 // A section of the former Shin-Maru east corridor moved into the
 // station scene. Its old saves already have the right grid coordinates.
 if(s.room==='shinmaruB1'&&s.walk.x>northTies.shin[0]&&s.walk.x<=10&&
    abs(s.walk.z-northTies.shin[1])<=2.25){
  enter(entrances.stationNorthB1,s.walk,s.version===2?s.elevation:null);return
 }
 if(s.room){enter(entrances[s.room],s.walk,s.version===2?s.elevation:null);return}
 // Earlier versions stored a car and a separate pedestrian position. Restore
 // the nearest walkable point for old driving snapshots without deleting them.
 const p=s.driving?sidewalkNear(s.car,streetBlocked):s.walk;
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite))throw Error();
 visit({...p,elevation:s.elevation||0});
 cue('保存した場所から再開')
}
// On mobile, release the GPU residency of the closed-off street scene before
// building an interior. Its geometry and low-resolution canvases stay available
// for a seamless return; Three uploads them again only when rendered.
function releaseGpu(root){
 const geometry=new Set(),materials=new Set(),textures=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  geometry.add(o.geometry);
  if(o.isInstancedMesh)o.dispose();
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   materials.add(m);
   for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
   if(m.userData?.skyline)textures.add(m.userData.skyline);
  }
 });
 for(const g of geometry)g.dispose();
 for(const m of materials)m.dispose();
 for(const t of textures)t.dispose();
}
// Switching floors does not require a street render or traffic reset.
function releaseHall(){
 scene.remove(person);
 disposeHall(scene);
 scene=outdoor.scene;renderer=outdoor.renderer;outdoor=null;
 room=null;roomBlocks=[];stationLayer=null;oazoLayer=null
}
function enter(place,position=null,elevation=null,continuous=false){
 if(Object.hasOwn(offset,place.id)){
  position=toSouth(place.id,position||coords(place.level.start));
  place=entrances.brickWay
 }
 if(place===entrances.yasudaB2){
  position=restoreYasuda(position||{x:0,z:3,yaw:0});
  place=entrances.brickWay
 }
 // Reopening a local bookmark should not rebuild the district's meshes.
 // Both OOTEMORI floors are in the same mesh. Keep the live scene and
 // swap collision layers, including when the initial bookmark was on B1.
 const layers=scene.userData.layerBlocks;
 if(place!==room&&scene.userData.railBlocks&&scenes.sceneGroups.rail.has(place.id)){
  const blocks=scene.userData.railBlocks[place.id];
  if(continuous&&hitsBlock(blocks,position.x,position.z,.278))return false;
  room=place;roomBlocks=blocks
 }else if(place!==room&&layers&&Object.hasOwn(layers,place.id)){
  // The village floors are one mesh. Only the walk mask changes.
  const blocks=layers[place.id];
  if(continuous&&hitsBlock(blocks,position.x,position.z,.278))return false;
  room=place;roomBlocks=blocks
 }else if(place!==room){
  if(room&&!continuous)releaseHall();
  const hall=new T.Scene();
  let blocks=[],nextOazo=null,nextStation=null;
  hall.add(new T.HemisphereLight(0xfff9f0,0xe6d4c1,2.08));
  const keyLight=new T.DirectionalLight(0xffefd5,1.68);keyLight.position.set(3,12,6);hall.add(keyLight);
  const record=(x,z,w,d)=>blocks.push({x,z,w:w/2,d:d/2});
  if(Object.hasOwn(oazoRooms,place.id)){
   nextOazo=stackOazo(hall);blocks=nextOazo(place.id)
  }else if(Object.hasOwn(stationOffsets,place.id)){
   nextStation=stackStation(hall);blocks=nextStation(place.id)
  }else if(scenes.sceneGroups.rail.has(place.id)){
   entrances.tokyoOte.level.build(hall,record);
   hall.userData.railBlocks={tokyoOte:blocks,oteB1:[]};
   blocks=hall.userData.railBlocks[place.id]
  }else if(place.level)place.level.build(hall,record);else if(place.platform)platform(hall,record);else if(place.metro)concourse(hall,record);else interior(hall,record,place.id);
  if(continuous&&hitsBlock(blocks,position.x,position.z,.278)){disposeHall(hall);return false}
  // Driven treads in any hall, including the B2 pair in the Park Building scene.
  hall.userData.animate??=escalatorMotion(hall,villageBelt);
  if(room)releaseHall();
  if(mobile&&!place.metro&&life&&!(renderer instanceof CPU))releaseGpu(scene);
  roomBlocks=blocks;oazoLayer=nextOazo;stationLayer=nextStation;
  outdoor={scene,renderer};scene=hall;room=place;
  if(renderer instanceof CPU){renderer=new CPU(canvas,540000);renderer.capture(scene);onResize()}
  scene.add(person);
 }
 if(continuous){
  Object.assign(human,position);
  updateCamera(0,true);updateUI();
  if(renderer instanceof CPU)drawWalk();
  return true
 }
 const start=place.level?coords(place.level.start):roomStart(place);
 Object.assign(human,{v:0},start,position||{});
 // A legacy save can coincide with relocated B1 fixtures.
 // Recover on the same side of the same aisle, never at a distant station.
 if(isBlocked(human.x,human.z,.278)){
  if(place.id==='jrSouth')human.x=clearWalkwayRail(human.x,human.z);
  if(place.id==='stationNorthB1')Object.assign(human,northRecovery(human));
  // Old bookmarks under a menu stand or the projecting repair counter
  // should stay here, facing the same shop, instead of restarting at JR.
  if(place.id==='tokyoOte'&&human.x> -211.4&&human.x< -208.3&&human.z> -359&&human.z< -350.5){
   for(let i=0;i<15&&isBlocked(human.x,human.z,.278);i++)human.x-=.1
  }
  // v34 positions in the removed northbound shaft return to the same B1 corner.
  if(place.id==='brickWay'&&abs(human.x+56.02)<=1.76&&human.z>=-42.4&&human.z<=-31){
   human.x=-55.6;human.z=-28.36
  }
  // Newly modelled lounge column. Return to its JR-facing side.
  if(place.id==='brickWay'&&Math.hypot(human.x-parkPier[0],human.z-parkPier[1])<1.45){
   human.x=-55.7;human.z=parkPier[1]
  }
  if(place.metro&&!place.platform&&human.z>=330){
   // Old east link was 150 m long. Recover old saves by the same entrance.
   if(human.x>10&&human.x<=150&&abs(human.z-336)<=3.2){
    human.x=4+4*human.x/150;human.z=336
   }else if(human.z<=352&&abs(human.x)<=3.25)human.x=0
  }
  // Bookmarks in the former B2 alcove can now land on a table.
  // Keep the same frontage and move towards its public aisle.
  const b2=place.id==='brickWay'&&yasudaPosition(human);
  if(b2&&b2.z< -2){
   const z=human.z;
   for(let i=1;i<=Math.ceil(-b2.z*10)&&isBlocked(human.x,human.z,.278);i++)
    human.z=z+min(i*.1,-b2.z)
  }
  if(maruLevel(place.id,human.x,human.z)==='maruB1'&&human.x<=175){
   human.x=Math.min(174.3,human.x);
   const z=human.z;
   for(let i=1;i<=60&&isBlocked(human.x,human.z,.278);i++)
    human.z=z+Math.sign(-230-z)*Math.min(i*.1,abs(z+230))
  }
  if(isBlocked(human.x,human.z,.278))Object.assign(human,start)
 }
 autoStairs=true;stairTilt=0;openingTilt=0;inspect=false;camYaw=human.yaw;mode=2;
 camPitch=place.id==='maru3' ? .45 : (place.metro||place.level&&place.id!=='maru') ? .02 : vertical?(place.id==='kitte'?-.26:-.12):-.052;
 if(!position&&Number.isFinite(place.level?.start?.[3]))camPitch=-place.level.start[3];
 if(Number.isFinite(elevation))camPitch=-elevation;
 clearUI();updateCamera(0,true);updateUI()
 // Resizing the CPU canvas clears the previous view. Paint the first indoor view
 // in the same frame, even if the browser throttles animation callbacks.
 if(renderer instanceof CPU)drawWalk()
}
function leave(override,continuous=false){
 if(!room)return;
 const p=override||outdoorsAt();
 if(!life){loadStreet(()=>atSurfaceDoor(p,continuous));return}
 releaseHall();scene.add(person);atSurfaceDoor(p,continuous)
}
function atSurfaceDoor(p,continuous=false){
 life.clear(p.x,p.z);
 if(continuous){
  human.x=p.x;human.z=p.z;paused=false;
  onResize();updateCamera(0,true);updateUI();return
 }
 Object.assign(human,{x:p.x,z:p.z,yaw:p.yaw+PI,v:0});
 autoStairs=true;stairTilt=0;mode=2;camYaw=human.yaw;camPitch=0;openingTilt=0;inspect=false;
 clearUI();onResize();updateCamera(0,true);updateUI()
}

function cue(text,duration=2.3){
 $('notice').textContent=text;$('notice').classList.add('show');noticeUntil=clock+duration;
}
function icon(id,name){$(id).setAttribute('href','#'+name)}
async function loading(message){
 $('loadtext').textContent=message;
 await new Promise(resolve=>setTimeout(resolve,20))
}
async function init(){
 await loading('大手町・丸の内の街区を準備中');
 const gl=canvas.getContext('webgl2',{antialias:profile.antialias,alpha:false,powerPreference:mobile?'low-power':'high-performance'});

 const ext=gl?.getExtension('WEBGL_debug_renderer_info');
 low=!gl||!!(ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
 renderer=!gl?new CPU(canvas,270000):new T.WebGLRenderer({canvas,context:gl,antialias:profile.antialias,alpha:false,powerPreference:mobile?'low-power':'high-performance'});
 if(gl){
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();contextLost=true;$('loading').hidden=false;
   $('loadtext').textContent='3D描画が中断されました。復旧を待っています。';$('retryload').hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
   contextLost=false;last=performance.now()-16;onResize();
   if(!streetLoading){$('loading').hidden=true;drawWalk()}
  });
 }
 renderer.setClearColor(0xc9e7f7);
 renderer.shadowMap.enabled=!low&&profile.shadows;renderer.shadowMap.type=T.PCFShadowMap;
 scene=new T.Scene();scene.fog=new T.FogExp2(0xc3d9e6,mobile?.0045:.00255);
 camera=new T.PerspectiveCamera(57,1,.11,profile.far);
 scene.add(new T.HemisphereLight(0xe2f1ff,0xe6d8c5,1.86));
 sun=new T.DirectionalLight(0xfff1d4,2.16);
 sun.castShadow=true;
 sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.037;
 Object.assign(sun.shadow.camera,{left:-36,right:36,bottom:-36,top:36,near:1,far:194});sun.shadow.camera.updateProjectionMatrix();
 scene.add(sun,sun.target);
 person=makePerson(0);
 // A direct interior link should not allocate any outdoor meshes, traffic
 // or city textures until the first real trip out to the street.
 const [id,part]=location.hash.slice(1).split('-');
 const direct=Object.hasOwn(routeViews,id)||Object.hasOwn(maruViews,id)||Object.hasOwn(undergroundViews,id)
  ||(!['maru','kitte'].includes(id)&&Object.hasOwn(levels,id))||(part==='lobby'&&Object.hasOwn(entrances,id))
  ||location.hash.startsWith('#in/');
 if(!direct)await buildCity();
 if(mobile){$('bigmap').width=750;$('bigmap').height=950}
 onResize();controls();saves($,snapshot,restore);
 viewFromLink();
 if(!streetLoading){
  if(!room)life.update(0,0,actor);
  updateCamera(.01,true);updateUI();drawWalk();
  if(!contextLost)$('loading').hidden=true
 }
 requestAnimationFrame(frame)
}
let streetLoading=false;
async function buildCity(){
 const root=new T.Group();
 if(mobile){
  let start=performance.now();
  for(const _ of realCitySteps(root,block,true)){
   if(performance.now()-start>16){await new Promise(resolve=>setTimeout(resolve,0));start=performance.now()}
  }
 }else realCity(root,block,low);
 root.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});scene.add(root);
 await loading('東京駅と皇居のお濠を描画中');
 landmarks(scene,block,true);
 streets=avenue(scene,block,low||mobile,realStreets,obstacles);
 scene.userData.animate=escalatorMotion(root,villageBelt);
 if(renderer instanceof CPU){await loading('端末用の描画データを準備中');renderer.capture(scene)}
 villageDoor=villageMotion(scene);
 await loading('車と歩行者を配置中');
 scene.add(person);
 life=traffic(scene,obstacles,profile);
}
async function loadStreet(arrive){
 if(streetLoading)return;
 streetLoading=true;
 clearUI();paused=true;$('loading').hidden=false;$('retryload').hidden=true;
 if(room)releaseHall();
 const initialHash=location.hash;
 try{
  await loading('地上の街区を準備中');
  await buildCity();
  streetLoading=false;onResize();arrive();
  if(initialHash!==location.hash&&location.hash.startsWith('#in/'))viewFromLink();
  if(!room)life.update(0,clock,actor);
  if(!contextLost)$('loading').hidden=true
 }catch(e){loadError(e)}
}
function onResize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setPixelRatio((mobile?frameRatio(w,h,devicePixelRatio):min(devicePixelRatio,low?1.02:touch?1.7:1.6,Math.sqrt((low?1320000:2130000)/(w*h))))*detail);
 renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix()
}
function setSound(on){
 muted=!on;sound.set(on);icon('sndico',on?'speaker':'mute');$('sound').classList.toggle('on',on);
 $('sound').setAttribute('aria-pressed',String(on))
}

function resetControls(){
 chase.reset();key.clear();joy.id=finger.id=null;joy.x=joy.y=0;human.v=0;
 $('thumb').style.transform=''
}
function clearUI(){
 paused=false;
 if($('overlay').open)$('overlay').close();
 sound.pause(false);last=performance.now();resetControls();
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
}
// At the starting point the club and Shin-Maru share the same pavement.
// Resolve equidistant views by gaze, including after a free turn or URL load.
const outdoorViews=Object.values(views);
function currentView(){
 let pick,nearest=Infinity;
 for(const v of outdoorViews){
  const d=distance(actor,v);
  if(d>=(v.id==='club'?12:6.8))continue;
  if(d<nearest||d===nearest&&cos(camYaw-v.yaw)>cos(camYaw-pick.yaw)){
   pick=v;nearest=d
  }
 }
 return pick
}
function locationName(){
 if(room?.id==='tokyoOte')return railName(actor.x,actor.z);
 if(!room&&oteFloor(actor.x,actor.z)!==null)return '大手町駅 C10　永代通り';
 if(!room&&town.firstFloor(actor.x,actor.z)!==null){
  if(actor.z<658)return '日比谷ファースト 北口';
  if(actor.z>710)return '日比谷ファースト 南口';
  return abs(actor.z-684)<6.7?'日比谷ファースト オフィス入口':'日比谷ファースト 1F 貫通通路'
 }
 if(room?.id==='maru'){
  if(actor.x>=18)return '丸ビル 1F オフィスホール';
  if(actor.z>=12)return actor.z<31?'丸ビル 1F 館内通路':'丸ビル 1F 東京駅側';
  if(actor.x>=7&&actor.z>-.5&&actor.z<8)return '丸ビル 1F ビームス ハウス横'
 }
 if(room?.id==='jrSouth')return routeName(actor.x,actor.z);
 if(room?.id==='maruF2'&&actor.z>=12)return '丸ビル 2F ショップ';
 if(room?.id==='brickWay'){
  const {id,point}=fromSouth(actor);
  if(id==='keiyoGate')return gateZone(point.x,point.z);
  if(id==='tokyoSouth'&&point.z>123)return '京葉アートロード　突き当たり';
  if(id==='tokyoSouth')return abs(point.z-art.door)<6.3?'12番 丸の内パークビル':point.z>63.6?'大名小路　地下通路':southRoom.label;
  const b2=yasudaPosition(actor);
  if(b2&&onYasudaFlight(b2.x,b2.z))return '明治安田 B2　B1へのエスカレーター';
  if(b2&&b2.x<yasudaFlight.x1&&b2.x>yasudaFlight.x0&&b2.z>yasudaFlight.z0)return '明治安田 B2　エスカレーターホール';
  if(b2&&b2.x< -30.5&&b2.x> -63.8&&b2.z< -3.14)return '明治安田 B2　丸の内 FOOD HALL';
  if(b2)return b2.x> -3.2?'ブリックスクエア　B2連絡口':b2.x> -20.78?'仲通り 地下連絡口':entrances.yasudaB2.label;
  if(actor.z>3){
   if(actor.x<=-157)return 'B5　日比谷通り連絡口';
   if(actor.x<=-126)return '丸の内二重橋ビル B1';
   if(actor.x<=-123)return '丸の内二重橋ビル　接続口';
   if(actor.x<=-103)return '仲通り地下連絡通路';
   if(actor.z>=14)return '新東京ビル B1';
   return '新東京ビル方面　馬場先通り'
  }
  if(actor.z>=-3)return '馬場先通り 地下通路';
  if(actor.x> -34)return '出口12　パークビル方面';
  if(parkLanding(actor.x,actor.z))return '一号館広場側　1F踊り場';
  if(parkRise(actor.x,actor.z)!==undefined)return '一号館広場側　エスカレーター';
  if(actor.x< -80&&actor.z<=-31)return 'ブリックスクエア　B1・B2';
  if(actor.x< -87&&actor.z> -14)return '新東京ビル・丸の内二重橋ビル方面';
  return '丸の内ブリックスクエア B1'
 }
 if(oazoLayer){
  const n=room.level.n;
  if(!n)return actor.z>0?'東京駅・オアゾ　地下連絡通路':room.label;
  if(actor.x>=10)return '丸善 丸の内本店　'+n+'F';
  if(n===1)return actor.z< -46?'丸の内オアゾ　〇〇広場':room.label;
  return '丸の内オアゾ　'+(actor.x> -1.5?'空中通路':'吹き抜け')+' '+n+'F'
 }
 if(room?.id==='keiyoB4')return '京葉線　'+(human.z>0?'1・2':'3・4')+'番線 B4';
 if(room&&villageIds.has(room.id))return villageName(room.id,actor.x,actor.z);
 if(room&&granstaIds.has(room.id))return granstaName(actor.x,actor.z);
 if(room?.level)return room.label;
 if(room?.platform)return '千代田線　二重橋前駅 B2';
 if(room?.metro){
  if(actor.z< -265){
   if(actor.x>3.25)return actor.x<10?'二重橋前駅　7番階段':'行幸地下通路';
   return actor.z< -304?'大手町駅　三田線方面':'二重橋前駅　7番・大手町方面'
  }
  if(actor.z>276)return hibName(actor.x,actor.z);
  if(actor.z>50)return '二重橋前・日比谷 地下通路';
  if(actor.x>=131)return '丸ビル　B1';
  if(actor.x>105)return '丸の内仲通り 地下連絡通路';
  if(actor.x>=95&&actor.x<=105)return 'ジャックポット 丸の内';
  if(actor.x>=11)return '三菱商事ビル前　B1';
  if(actor.x>3.2&&actor.z< -200)return actor.z<-230?'二重橋前駅　5b':'二重橋前駅　5a';
  if(actor.x<-4)return actor.z<-140?'東京駅方面改札':'皇居・二重橋方面改札';
  return '二重橋前駅　B1 地下通路'
 }
 return room?room.label+' 1F':currentView()?.label||town.district(actor)}
let showingPlan=false,planZoom=0;
function menuMap(plan){
 showingPlan=plan;
 const canvas=$('bigmap'),toggle=$('mapSwitch');
 // This isolated landing has a local plan only, with no street registration.
 toggle.hidden=!hasPlan(room)||room?.id==='oteZC';
 toggle.textContent=plan?'地上の地図を見る':'館内・地下の案内図に戻る';
 $('mapHint').hidden=plan;
 canvas.classList.toggle('plan',plan);
 canvas.setAttribute('aria-label',plan?locationName()+'　現在地と通路の概略図':'地名か地図上の地点を選んで移動');
 const {place,point}=localAddress();
 const current=registeredPose(),overview=current?.level==='maruB1'&&planZoom!==0;
 const zoom=$('mapZoom');
 zoom.hidden=!plan||!mapped(place?.id);
 zoom.textContent=current?(overview?'丸ビルの案内図':'地下全体を見る'):[inBrickPlan(place?.id,point.x,point.z)?'周辺の通路を見る':'周辺を拡大','地下全体を見る','標準に戻す'][planZoom];
 floorButtons($('floorSelect'),plan&&!overview&&current,level=>maruMap(canvas,current,level));
 if(plan&&current&&!overview)maruMap(canvas,current);
 else if(plan)indoorMap(canvas,place,point,camYaw,planZoom);
 else{
  const p=current||mapPosition(place,point,camYaw)||place||view();
  drawMap(canvas,p,p.yaw)
 }
}
function showMenu(){
 paused=true;resetControls();sound.pause(true);
 const dlg=$('overlay');if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 $('place').textContent=locationName();
 $('copyurl').hidden=$('feedback').hidden=true;
 const p=localAddress().place||view(),{lat,lon}=geographic(p.x,p.z);
 const floorInfo={
  oteZC:'半蔵門線側から階段を上がり、通路の先で左へ。千代田線側の踊り場まで歩けます。ホームや改札にはまだ接続していません。',
  oteB1:'森のプラザ東側のエスカレーターでB2の大手町駅へ。階高と通路の寸法は推定です。',
  jrSouth:'南通路の赤い案内を八重洲側へ進み、八重洲南口の手前を右へ。動く歩道を3本通った先でB2に下り、右の階段からB3・B4へ。',
  oazoB1:'東京駅から地下を北へ。案内板手前の左にあるエスカレーターでアトリウムへ。',
  oazo1:'東京駅側から見て、右が丸善、正面奥が〇〇広場。上階では空中通路を渡って書店に入れます。',
  keiyoGate:'丸の内口の改札を正面に見て右は国際フォーラムと八重洲口、左は東京ビルと3番方面。左右の通路は改札外です。',
  keiyoB3:'改札内の中間階。中央はB2改札階、両脇はB4ホームへ。エスカレーターは緑のランプ側から乗ると自動で進みます。',
  keiyoB4:'ホームの階段とエスカレーターでB3へ。中間階で反対側のホームへ渡れます。',
  tokyoSouth:'丸の内地下南口から京葉線方面へ。途中のKITTE B1連絡口と赤レンガのパークビル12番へ進めます。',
  kitte:'1F アトリウム・店舗通路。地下階からJR方面へ接続します。',
  kitteB1:'JR東京駅側の連絡口と1Fへの昇降設備。正確な寸法は未測量です。',
  shinmaru:'東西の地上入口を結ぶ1F通路。B1への昇降設備へ歩けます。',
  shinmaruB1:'東京駅地下・行幸地下通路に接続。通路の距離は概略です。',
  stationNorthB1:'M9は新丸ビル前の地上へ。M12の手前でオアゾ方面へ分岐。東はJR丸の内地下北口・大手町方面。通路の形と距離は推定です。',
  tokyoOte:'皇居方面改札から三田線へ。千代田線から東西線へは大手門方面改札の手前で左折。床はPLATEAUを加工し、連絡部・改札位置・内装は推定。',
  stationConcourse:'JR改札内の北・中央・南口連絡通路。乗車、料金処理は再現対象外。',
  brickWay:parkRise(actor.x,actor.z)!==undefined?'一号館広場側は1F踊り場までです。上で隣の列に移ると地下に戻れます。':
   actor.z< -3&&actor.z>=-10.5&&abs(actor.x-art.x)<art.half?'アートロードから来ると左が京葉線。右折すると次の分岐で右がパークビル、左が新東京ビル・丸の内二重橋ビル方面です。':
   actor.z>3&&actor.x<=-123?'新東京ビル側から店の先を右へ。EVの手前で左に下りるとB5。地下通路に出て右は二重橋前、左は日比谷方面です。':
   actor.z>3&&actor.x<=-93?'新東京ビルから仲通りの下をくぐると丸の内二重橋ビルの地下1階です。':
   actor.z>3?'新東京ビルで右折し、エレベーター脇の階段を下り、仲通りの下をくぐって丸の内二重橋ビルへ。':
   actor.z>=-3&&actor.x> -27?'京葉線から西へ進み、12番・丸の内地下南口方面は右へ。直進すると別館と新東京ビルの分岐です。':
   actor.z>=-3?'京葉線を背に進むと突き当たりの右がパークビル、左が新東京ビルです。丸の内二重橋ビルへは左へ進み、新東京ビル側で右折します。':
   actor.z>=-14?'パークビルから下りて直進すると新東京ビル、左折すると京葉地下丸の内口です。':
   actor.x< -87?'明治安田側から見て左は出口12経由で京葉線へ。正面の下りは新東京ビル経由で丸の内二重橋ビルへ。':'12番からスターバックスを右手に見て左、すぐ右へ。ローソンを過ぎ、まんてん鮨の角を右に進むとB2への下りです。',
  yasudaB2:'仲通りの下を通って明治安田へ。右に丸亀製麺、相馬庵、丸の内 FOOD HALLの順に並び、奥で二重橋前駅につながります。低層棟エレベーターの西隣のエスカレーターでB1のレストランフロアへ上がれます。',
  maru:'ビームス ハウス横の階段はB1・B2へ。奥の店舗沿いにもエスカレーターがあります。',
  maruF2:'吹き抜け側は踊り場で横に曲がり、3Fへ。奥の店舗沿いでも乗り継げます。',
  maru3:'吹き抜けの回廊と奥の店舗側から2Fへ下りられます。',
  maruB2:'階段ホールまでの再現です。階段を上がるとB1 丸チカです。',
  ...villageInfo,
  ...granstaInfo
 };
 $('position').textContent=floorInfo[p.id]||(room?.level?'構内図を参考にした概略再現　｜　階段や改札に向かって歩けます':room?.platform?'階段から B1 改札へ':room?.metro?'北は大手町、南は日比谷・有楽町。東京駅へは7番の行幸地下通路、または5a・5bから丸ビル経由。':lat.toFixed(5)+'° N　'+lon.toFixed(5)+'° E');
 const pose=registeredPose();
 if(pose){
  const h=Math.abs(pose.relative)<.05?'±0.0':(pose.relative>0?'+':'')+pose.relative.toFixed(1);
  $('position').textContent=(pose.level==='maruB1'?'ビームス ハウス側の階段は1FとB2へ。東京駅側にも階段とエスカレーターがあります。':floorInfo[pose.level])+'　'+pose.floor+' ｜ 1F基準 '+h+' m（推定）'
 }
 $('street').hidden=!!room;
 const ref=!room&&comparisonAt(p);
 $('streetInfo').hidden=!ref;
 if(ref){
  $('streetRef').textContent=views[ref.id].label+'　'+ref.date+'撮影・方位'+ref.heading+'°（固定視点）';
  $('streetMap').href=mapAt(p)
 }
 if(!room){
  const fov=360/PI*Math.atan(camera.aspect*Math.tan(PI*camera.fov/360));
  $('streetLabel').textContent=ref?'屋外のストリートビュー':'ストリートビューで開く';
  $('street').href=streetView(p,fov)
 }
 const point=location.hash.slice(1);
 const selected=room&&Object.hasOwn(routeViews,point)?point:room?.id==='maru'&&Object.hasOwn(maruViews,location.hash.slice(1))?location.hash.slice(1):room?.level?p.id:room&&Object.hasOwn(undergroundViews,location.hash.slice(1))?location.hash.slice(1):outdoorsAt()?.id||currentView()?.id;
 for(const b of document.querySelectorAll('.grid button'))b.setAttribute('aria-current',String(b.id===selected||b.id==='nav-'+selected));
 planZoom=0;menuMap(hasPlan(room))
}
function visit(p){
 if(!life){loadStreet(()=>visit(p));return}
 if(room)leave();
 terraceView=p.eye>20?p:null;
 villageDoor.update(p,null,0,true);
 if(streetBlocked(p.x,p.z,.278)){
  const near=sidewalkNear(p,streetBlocked);
  p=near?{...near,yaw:p.yaw}:views.club
 }
 Object.assign(actor,{x:p.x,z:p.z,yaw:p.yaw,v:0,walk:0});
 life.clear(p.x,p.z);gait(person,0,0,0,0);clearUI();
 autoStairs=true;stairTilt=0;mode=2;camYaw=p.yaw;camPitch=0;openingTilt=p.elevation||0;easeView=false;
 inspect=p.id==='person';if(inspect){mode=0;camYaw+=PI+.205}
 updateCamera(0,true);updateUI();
 if(terraceView)cue("7階テラスの眺め　移動すると地上に戻ります",4)
}
function go(id,lobby=false){
 if(lobby&&Object.hasOwn(entrances,id))enter(entrances[id]);
 else visit(Object.hasOwn(views,id)?views[id]:views.club);
 setLink(id+(lobby?'-lobby':''))
}
function undergroundSpot(id){
 const [,x,z,yaw]=undergroundViews[id];
 enter(entrances[id==='nijuPlatform'?id:'niju3'],{x,z,yaw});
}
// Share a recognisable turn or an entrance with the floor and viewing angle.
function shareHash(){
 if(terraceView&&!room)return "#"+terraceView.id;
 if(!room)return viewHash(view());
 const {place,point:{x,z}}=localAddress(),{yaw,elevation}=view();
 return '#in/'+place.id+'/'+[x,z,yaw,elevation].map((n,i)=>n.toFixed(i<2?2:4)).join('/')
}
function viewFromLink(){
 if(streetLoading)return;
 if(location.hash.startsWith('#in/')){
  const [id,...values]=location.hash.slice(4).split('/');
  if(Object.hasOwn(entrances,id)&&values.length===4&&values.every(n=>n.trim()&&Number.isFinite(+n))){
   const [x,z,yaw,elevation]=values.map(Number);
   if(abs(x)<2000&&abs(z)<2000&&abs(yaw)<=PI+.001&&abs(elevation)<=1.4){
    restore({version:2,room:id,walk:{x,z,yaw},elevation});return
   }
  }
 }
 const [id,part]=location.hash.slice(1).split('-');
 const p=parseView(location.hash);
 if(p)visit(p);
 else if(Object.hasOwn(routeViews,id)){
  const [dest,x,z,yaw,elevation=0]=routeViews[id];
  enter(entrances[dest],{x,z,yaw},elevation)
 }
 else if(Object.hasOwn(maruViews,id))maruSpot(id);
 else if(Object.hasOwn(levels,id)&&!['maru','kitte'].includes(id))enter(entrances[id]);
 else if(Object.hasOwn(undergroundViews,id))undergroundSpot(id);
 else if(Object.hasOwn(entrances,id)&&part==='lobby')enter(entrances[id]);
 else visit(Object.hasOwn(views,id)?views[id]:views.club);
 if(id==='map')showMenu()
}
function controls(){
 for(const [id,label] of Object.entries({
  oazoDoor:'東京駅側の正面',oazoHall:'1F　アトリウム',maruzenGate:'丸善　正面入口',maruzenMain:'1F　メイン通路',
  maruzenBooks:'1F　書棚の間',maruzenEhons:'2F　EHONS',maruzenLounge:'3F　窓辺のラウンジ',maruzenGallery:'4F　ギャラリー',
  oazoBridge:'3F　空中通路',oazoSquare:'〇〇広場',oazoLink:'B1　地下入口',oazoNorth:'東京駅から地下へ'
 })){
  const b=document.createElement('button');b.id='nav-'+id;b.textContent=label;
  b.onclick=()=>{setLink(id);viewFromLink()};$('oazoRoute').append(b)
 }
 for(const [id,label] of Object.entries({
  keiyoTurn:'京葉線の上り口から店舗前へ',keiyoTransfer:'京葉線からの連絡通路',keiyoGlass:'ステンドグラス横の下り',keiyoWc:'京葉地下八重洲口 トイレ前',keiyoStreetUp:'グランスタ東京 京葉ストリートエリアへの上り',
  keiyoFront:'京葉地下丸の内口 正面',keiyoLeft:'改札外　3番方面',keiyoRight:'改札外　八重洲口方面',keiyoYaesu:'京葉地下八重洲口',keiyoMezz:'B3　1・2番線の階段脇',keiyoUp:'B3　改札階への上り',keiyoForum:'国際フォーラム前',keiyoArch:'丸の内方面の自由通路',keiyoIsland:'B4　1・2番線',keiyoOut:'改札を出て歩く',parkTurn:'12番 パークビル入口',
  parkB1:'パークビル B1',parkSuage:'Suage　丸柱の角',parkCoffee:'スターバックス前',parkPillar:'光の帯の円柱',parkBench:'曲線ベンチの前',parkGallery:'斜めの店先',parkUp:'一号館広場への上り',parkUpper:'1F 踊り場',parkLawson:'ローソン前',parkOsio:'o/sio',parkShimizu:'豚専門 清水',parkFish:'魚料理 渋谷 吉成本店',
  parkDining:'ブリックスクエア 店舗通路',parkAkira:'焼鶏 あきら',parkTen:'焼肉 天 がむしゃら',parkSugimoto:'らぁ麺 すぎ本',
  yasudaFood:'丸の内 FOOD HALL',yasudaCrisp:'CRISP SALAD WORKS',yasudaMarugame:'相馬庵・丸亀製麺',
  parkDown:'明治安田への下り',yasudaB2:'B2 左折・仲通り地下連絡口',yasudaDoor:'明治安田生命ビル B2',...villageLabels,...granstaLabels,
  parkFork:'二重橋ビルへの下り',babasaki:'馬場先通りの分岐',shinTokyo:'新東京ビル B1',nijuLink:'仲通りの階段',nijuSquare:'丸の内二重橋ビル B1',nijuLift:'二重橋ビル EV前',nijuB5:'B5への下り',artRoad:'大名小路の分岐',artReturn:'京葉線への突き当たり',artWest:'右折して新東京ビル方面',parkSplit:'パークビルと新東京ビルの分岐',tokiaLink:'東京ビル 11番方面'
 })){
  const button=document.createElement('button');button.id=id;button.textContent=label;
  button.onclick=()=>{setLink(id);viewFromLink()};
  $(/^(gransta|ginnosuzu|squareZero)/.test(id)?'granstaRoute':/^(park|yasuda)/.test(id)?'diningRoute':'parkRoute').append(button)
 }
 for(const [id,[label]] of Object.entries(maruViews)){
  const button=document.createElement('button');button.id=id;button.textContent=label;
  button.onclick=()=>{maruSpot(id);setLink(id)};
  $('rail').append(button)
 }
 const viewLabels={
  oteM18Platform:'丸ノ内線 1番線から東西線へ',oteM18Brick:'丸ノ内線 階段上の曲がり角',
  oteM18Ads:'丸ノ内線 改札内の広告柱',oteM18Exit:'大手町二丁目方面改札から出る',
  oteLanding:'OOTEMORI入口　柱を回り込む踊り場',oteTozaiHall:'吹き抜けから東西線へ',
  oteAtmTurn:'みずほ銀行前から右の下り口へ',oteSouthDown:'東西線方面の下り階段',
  oteWestGlass:'東西線 西改札内の通路',oteWestLift:'東西線 ホーム行きエレベーター前',
  oteWestDown:'東西線 3・4番線への階段',oteWestPlatform:'東西線 3・4番線 西改札側',
  oteMarunouchi:'丸ノ内線・半蔵門線　大手町二丁目方面改札',
  oteNicho:'大手町二丁目方面改札　中央の案内柱',
  oteStarbucks:'大手町二丁目方面改札前　スターバックス',
  oteCoffeeFront:'スターバックス 大手町ビル店と階段',
  oteBuilding:'大手町ビル　地下2階通路',
  oteKokyo:'半蔵門線 皇居方面改札から三田線へ',
  oteLawson:'皇居方面改札　ナチュラルローソン前',
  oazoArcade:'オアゾ B1　地下店舗街から大手町へ',oazoMetro:'オアゾ　東西線への下り階段',oazoReturn:'大手町駅からオアゾへ',
  oteC2North:'大手町駅　C2 出口方面',oteC2Turn:'C2b への左折',oteC2Passage:'C2b・C2c　地下通路',
  oteC2Rise:'C2b　経団連会館への上り',oteConference:'大手町カンファレンスセンター B1',oteJA:'JAビル B1　入口',
  oteC6a:'C6a　大手町パークビル方面',oteParkB1:'大手町パークビル B1',oteYoimachi:'よいまち',oteTullys:'タリーズコーヒー　大手町パークビル店',
  oteC2bSign:'半蔵門線　C2b 案内柱の手前',
  oteC2b:'C2b 分岐から千代田線・三田線へ',
  oteHibiyaDori:'千代田線 日比谷通り方面改札前',
  oteGlass:'千代田線 ガラス沿いの通路',
  oteChiyoda:'千代田線 大手門方面改札の外から',
  oteChiyodaInside:'千代田線 大手門方面改札の内側',
  oteTransfer:'改札内のりかえ　千代田線から東西線へ',
  oteTozaiTip:'東西線 ホーム西端の階段',
  oteNorthFlight:'丸ノ内線方面　階段とエスカレーター',oteThreshold:'大手町ビルから丸ノ内線改札へ',
  oteBoulevard:'東西線から丸ノ内線へ　吹き抜けの手前',
  oteEntryStairs:'東西線から OOTEMORI への階段',oteMizuho:'みずほ銀行 ATM　東西線側',
  oteCosta:'COSTA COFFEE',oteBivaco:'bivaco mio mio',oteTameals:'tameals 大手町',
  oteArt:'連絡通路から東西線方面を見る',oteVision:'森のプラザ　タワービジョン',
  oteDining:'OOTEMORI B2　店舗通路',oteGarden:'大手町タワー B1　森を望むベンチ',
  oteBStairs:'OOTEMORI B2　大手町タワーB1へ上がる',
  oteToNiju:'三田線 大手町駅から二重橋前駅へ',
  oteD6:'大手町駅 I09　D6 方面の分岐',
  oteD6Side:'D6　駅の通路から入口を見る',
  oteD6Passage:'D6　ガーデンタワーへのスロープ',
  oteD6Landing:'D6　ガーデンタワーの上り口',
  oteD6Lift:'D6　地上行きエレベーター前',
  oteD6Return:'D6　三田線へ戻る',
  oteMitaD1:'大手町駅 I09　行幸通り方面改札',
  oteMita:'大手町駅 I09　三田線 大手町方面改札',
  oteMitaExit:'大手町方面改札からドトールを見る',
  oteShops:'大手町駅　ミスターミニットとドトール'
 };
 for(const [id,[,x,z]] of Object.entries(railViews)){
  const button=document.createElement('button');button.id=id;
  button.textContent=viewLabels[id]||railName(x,z);
  button.onclick=()=>{setLink(id);viewFromLink()};$('oteRoute').append(button)
 }
 for(const [id,level] of Object.entries(levels)){
  if(oazoRooms[id]||id==='maru'||id==='brickWay'||id==='kitte'||villageIds.has(id)||granstaIds.has(id))continue;
  const button=document.createElement('button');button.id=id;button.textContent=level.label;
  button.onclick=()=>{enter(entrances[id]);setLink(id)};
  $(id==='oteZC'?'oteRoute':'rail').append(button)
 }
 for(const [id,name,initial,change] of [['pace','tokyo.pace',pace,n=>pace=n],['fov','tokyo.fov',wide,n=>wide=n]]){
  const select=$(id);select.value=String(initial);
  select.onchange=()=>{change(Number(select.value));try{localStorage.setItem(name,select.value)}catch{}}
 }
 const tilt=$('pitchmode');tilt.value=String(vertical);
 tilt.onchange=()=>{
  vertical=Number(tilt.value);camPitch=openingTilt=0;
  try{localStorage.setItem(tiltPref,tilt.value)}catch{}
 };
 for(const [id,[name]] of Object.entries(undergroundViews)){
  const b=document.createElement('button');b.id=id;b.textContent=name;b.onclick=()=>{undergroundSpot(id);setLink(id)};
  $('underground').append(b)
 }
 for(const id of viewOrder){
  const b=document.createElement('button');b.id=id;b.textContent=views[id].label;b.onclick=()=>go(id);
  $('spots').append(b)
 }
 for(const {id} of places)$(id).onclick=()=>go(id,true);
 $('copy').onclick=async()=>{
  const url=new URL(location.pathname,location.origin);url.hash=shareHash();
  try{
   await navigator.clipboard.writeText(url.href);
   $('feedback').textContent='この場所と向きのリンクをコピーしました';$('feedback').hidden=false
  }catch{$('copyurl').hidden=false;$('copyurl').value=url.href;$('copyurl').select()}
 };
 addEventListener('hashchange',viewFromLink);
 addEventListener('resize',onResize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('loading').hidden=false;$('loadtext').textContent='描画を復旧中…'});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 addEventListener('blur',resetControls);

 document.addEventListener('visibilitychange',()=>{resetControls();last=0;sound.pause(document.hidden||paused)});
 const changeView=()=>{
  chase.reset();inspect=false;openingTilt=0;mode=(mode+1)%3;camPitch=0;
  if(mode!==2)human.yaw=camYaw;
  cue(['後方からの視点','遠景','歩行者の目線'][mode],1.18)
 };
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||paused)return;
  if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return;
  if(['Escape','KeyP','Tab'].includes(e.code)){e.preventDefault();if(!e.repeat)showMenu();return}
  if(!e.repeat){
   if(e.code==='KeyF'||e.code==='Enter')portal();
   if(e.code==='KeyM')setSound(muted);
   if(e.code==='KeyC')changeView();
   if(e.code==='KeyH'){autoStairs=false;stairTilt=camPitch=openingTilt=0}
  }
  if(!e.repeat)key.add(e.code)
 });
 addEventListener('keyup',e=>key.delete(e.code));
 $('menu').onclick=$('area').onclick=showMenu;
 $('sound').onclick=()=>setSound(muted);
 $('camera').onclick=changeView;
 $('doorAction').onclick=()=>portal();
 $('closemenu').onclick=$('resume').onclick=clearUI;
 $('overlay').oncancel=e=>{e.preventDefault();clearUI()};
 $('mapZoom').onclick=()=>{planZoom=registeredPose()?(planZoom?0:2):(planZoom+1)%3;menuMap(true)};
 $('mapSwitch').onclick=()=>menuMap(!showingPlan);
 $('bigmap').onclick=e=>{
  if(showingPlan)return;
  const r=$('bigmap').getBoundingClientRect(),p=pickPoint((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
  const id=Object.keys(views).find(id=>views[id].label===p.label)
   ||({'東京會舘':'kaikan','東京駅':'station','丸仲 WALK':'walk','明治安田ヴィレッジ':'meiji','三菱一号館美術館':'garden'})[p.label];
  if(id){go(id);return}
  const q=sidewalkNear(p,streetBlocked);
  if(!q){$('feedback').textContent='近くに歩道が見つかりませんでした';$('feedback').hidden=false;return}
  visit(q);history.replaceState(null,'',viewHash(streetLoading?q:view()))
 };
 const st=$('steer');
 function moveJoy(e){
  if(joy.id!==e.pointerId)return;
  const r=st.getBoundingClientRect(),v=stickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.35);
  joy.x=v.x;joy.y=v.y;
  $('thumb').style.transform='translate('+joy.x*r.width*.267+'px,'+(joy.y*r.height*.267)+'px)';
 }
 st.onpointerdown=e=>{if(joy.id!==null)return;e.preventDefault();st.setPointerCapture(e.pointerId);joy.id=e.pointerId;moveJoy(e)};
 st.onpointermove=moveJoy;st.onlostpointercapture=st.onpointerup=st.onpointercancel=e=>{if(joy.id===e.pointerId){joy.x=joy.y=0;joy.id=null;$('thumb').style.transform=''}};
 canvas.onpointerdown=e=>{if(finger.id!==null)return;canvas.setPointerCapture(e.pointerId);finger.id=e.pointerId;finger.x=e.clientX;finger.y=e.clientY};
 canvas.onpointermove=e=>{
  if(finger.id!==e.pointerId)return;
  const move=lookDrag(e.clientX-finger.x,e.clientY-finger.y,vertical);
  finger.x=e.clientX;finger.y=e.clientY;
  if(!move)return;
  if(move.pitch)tiltBy(move.pitch)
  chase.orbit();
  camYaw+=move.yaw;
 };
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(finger.id===e.pointerId)finger.id=null};
}
function tiltBy(angle){
 if(stairTilt){camPitch+=stairTilt;stairTilt=0;autoStairs=false}
 camPitch=clamp(camPitch-openingTilt+angle,mode===2?-1.29:-.72,mode===2?1.26:.72);
 openingTilt=0
}
function nearCar(x,z,c,r){
 let dx=x-c.x,dz=z-c.z;
 return abs(dx*cos(c.yaw)+dz*sin(c.yaw))<1+r&&abs(dx*sin(c.yaw)-dz*cos(c.yaw))<2.24+r
}
function hitsBlock(blocks,x,z,r){
 return blocks.some(b=>abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)
}
function isBlocked(x,z,r){
 if(!room)return streetBlocked(x,z,r);
 return (room.level?!room.level.contains(x,z,r):roomLimit(room.metro,x,z,r,room.platform))||hitsBlock(roomBlocks,x,z,r)
}
function streetBlocked(x,z,r){
  if(m12StreetBlocked(x,z,r)||villageDoor?.blocked(x,z,r)||town.outside(x,z,r)||town.inside(x,z,r))return true;
  if(x> -200&&x< -128&&z>262&&z<300){const {u,v}=villageLocal(x,z);if(villageStreetBlocked(u,v,r))return true}

 for(const b of obstacles)if(abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)return true;
 return false
}
function passDoor(action){
 const stick={...joy},held=[...key],transform=$('thumb').style.transform;
 if(typeof action==='string')portal(action);else followLink(action,true);
 if(stick.y<-.2&&abs(stick.y)>abs(stick.x)){
  Object.assign(joy,stick);$('thumb').style.transform=transform
 }
 for(const name of held)if(['KeyW','ArrowUp','ShiftLeft','ShiftRight'].includes(name))key.add(name)
}
function walk(dt){
 if(streetLoading)return;
 const k={up:key.has('KeyW')||key.has('ArrowUp'),down:key.has('KeyS')||key.has('ArrowDown'),left:key.has('KeyA')||key.has('ArrowLeft'),right:key.has('KeyD')||key.has('ArrowRight')};
 const turn=(+key.has("KeyE")-Number(key.has("KeyQ")))*dt*1.88;
 if(turn){camYaw+=turn;chase.turn(turn)}
 let rx=+k.right-Number(k.left)+joy.x,f=+k.up-Number(k.down)-joy.y;
 const yaw=chase.intent(dt,rx,f,camYaw,mode===2,finger.id!==null);
 const power=yaw===null?0:hypot(rx,f);
 const tilt=(+key.has('KeyK')-Number(key.has('KeyI')))*dt*1.24;
 if(tilt)tiltBy(tilt);
 const maxSpeed=key.has('ShiftLeft')||key.has('ShiftRight')?6.4:pace;
 human.v=damp(human.v,min(1,power)*maxSpeed,15,dt);
 if(yaw!==null){
  inspect=false;
  easeView=true;
  human.yaw=dampA(human.yaw,yaw,17,dt);
  let stride=human.v*dt;
  const level=maruLevel(room?.id,human.x,human.z);
  if(level){
   const project=maruFrame.frames.get(level).project;
   const a=project(human.x,human.z),b=project(human.x+.05*sin(yaw),human.z-.05*cos(yaw));
   stride*=.05/Math.max(.05,hypot(a.x-b.x,a.z-b.z))
  }
  let nx=human.x+sin(yaw)*stride,nz=human.z-cos(yaw)*stride;
  if(room?.metro&&!room.platform&&human.z>279)
   [nx,nz]=hibMove(human.x,human.z,nx-human.x,nz-human.z);
  const link=nearbyLink(linksHere(),human,{x:nx,z:nz});
  if(link&&!link.manual){if(!crossThreshold(link,nx,nz))passDoor(link);return}
  const door=room?.level?null:crossing(room,human,nx,nz);
  if(door){passDoor(door);return}
  const hit=(x,z)=>isBlocked(x,z,.278)||(!room&&(life.cars.some(c=>nearCar(x,z,c,.34))));
  if(!hit(nx,human.z))human.x=nx;
  if(!hit(human.x,nz))human.z=nz;
 }
 // Keep carrying the player when they release the controls on an escalator.
 const dx=(room?.id==='brickWay'&&parkBelt(human.x,human.z))||(stationLayer&&beltAt(room.id,human.x,human.z));
 const ride=room?.level?.belt?.(human.x,human.z)||(dx?[dx,0]:null);
 if(ride){
  const x=human.x+ride[0]*dt,z=human.z+ride[1]*dt;
  const seam=nearbyLink(linksHere(),human,{x,z});
  if(seam?.village||seam?.seamless){crossThreshold(seam,x,z);return}
  if(seam?.keiyo||seam?.oazo){passDoor(seam);return}
  if(!isBlocked(x,z,.278)){human.x=x;human.z=z}
 }
 human.walk+=dt*min(14,human.v*3.3);
 gait(person,human.walk,min(1,human.v*.5),0,human.v);sound.update(human.v,!!room)
}
function footY(x,z){
 if(room?.id==='hoshinoya')return hoshinoyaFloor(x,z);
 if(room?.level)return room.level.floor?.(x,z)??0;
 if(room)return room.metro&&!room.platform?b1Floor(x,z):0;
 const northY=northExitFloor(x,z);if(northY!==null)return northY;
 const m12Y=m12StreetY(x,z);if(m12Y!==null)return m12Y;
 const oteY=oteFloor(x,z);if(oteY!==null)return oteY;
 const firstY=town.firstFloor(x,z);if(firstY!==null)return firstY;
 const plaza=squareFloor(x,z);if(plaza!==null)return plaza;
 if(northPaving(x,z))return .1565;
 if(z>261.2&&z<285.1&&x>=141.12-.05395*(z-251.55)&&x<146)return .152;
 const court=masakadoFloor(x,z);if(court!==null)return court;
 if(onRoad(x,z,9.58))return .014;
 if(z>253.36&&z<371.2&&((x>-166.55&&x< -157.04)||(x>-206.26&&x< -122.4&&z>=275.45&&z<297.8)||(x>-182.05&&x<-166.4&&z>266.69&&z<275.46)))return .207;
 if(x>=-101&&x<=-65&&z>=340&&z<=376)return .144;
 const woodland=forestFloor(x,z);if(woodland!==null)return woodland;
 if(town.onPaving(x,z))return .152;
 if(x>-209&&x<-116&&((z>129&&z<235)||(z>252&&z<374)))return .189;
 return .005
}
function updateCamera(dt,snap=false){

 const bent=room?.metro&&!room.platform&&actor.z>270;
 const [ax,az]=bent?hibRender(actor.x,actor.z):[actor.x,actor.z];
 person.position.set(ax,footY(human.x,human.z),az);person.rotation.y=-human.yaw;
 person.visible=mode!==2;
 if(easeView&&openingTilt)openingTilt=damp(openingTilt,0,4,dt);
 if(!inspect&&mode!==2&&finger.id===null)camYaw=chase.follow(camYaw,human.yaw,dt,mode===1);
 const h=footY(actor.x,actor.z),portrait=camera.aspect<1;
 let length=[4.72,7.75,0][mode]*(portrait?1.25:1);
 let high=[2.34,4.73,walkEye][mode]*(portrait&&mode!==2?1.13:1)+h;
 const sn=sin(camYaw),cs=cos(camYaw);
 if(inspect){length=portrait?2.2:2.52;high=1.19+h}
 let desired=length;
 if(!room)for(let d=.25;d<length+.28;d+=.25){
  if(town.inside(actor.x-sn*d,actor.z+cs*d,.16)){desired=max(.24,d-.28);break}
 }
 if(length>0){
  if(!room){
   const limit=oteCamera(actor.x,actor.z,sn,cs,desired);
   if(limit!==null){desired=limit;high=min(high,h+2.01)}
  }
  if(room){
    const edge=room.metro||room.level?[]:[[actor.x,-sn,room.id==='hoshinoya'?1.46:13.67],[actor.z,cs,11.67]];
    if(room.level)for(let t=.1;t<desired;t+=.1){
     const x=actor.x-sn*t,z=actor.z+cs*t;
     if(!room.level.contains(x,z,.14)||abs(footY(x,z)-h)>.55){desired=max(0,t-.14);break}
    }
    if(room.metro)for(let t=.1;t<desired;t+=.1){
     const [x,z]=bent?hibMove(actor.x,actor.z,-sn*t,cs*t):[actor.x-sn*t,actor.z+cs*t];
     if(roomLimit(true,x,z,.14,room.platform)||(!room.platform&&Math.abs(b1Floor(x,z)-h)>.52)||
        bent&&((x===actor.x&&z===actor.z)||hitsBlock(roomBlocks,x,z,.14))){desired=max(0,t-.13);break}
    }
    for(let [u,v,b] of edge)if(abs(v)>.0001)desired=min(desired,max(0,(Math.sign(v)*b-u)/v));
    high=h+(mode===1?(room.metro||room.level&&room.id!=='maru'?2.41:3.3):2.01)
  }
  // Within the passage, thin piers and the drums of the doors matter
  // for the follow camera as well as for the pedestrian.
  const inPassage=!room&&town.firstFloor(actor.x,actor.z)!==null;
  if(!bent)for(let o of room?roomBlocks:inPassage?obstacles:buildings){
    if(abs(o.x-actor.x)>o.w+length||abs(o.z-actor.z)>o.d+length)continue;
    let t1=(o.x-o.w-actor.x)/(-sn||.000001),t2=(o.x+o.w-actor.x)/(-sn||.000001),t3=(o.z-o.d-actor.z)/(cs||.000001),t4=(o.z+o.d-actor.z)/(cs||.000001);
    const lo=max(min(t1,t2),min(t3,t4)),hi=min(max(t1,t2),max(t3,t4));
    if(lo<=hi&&lo>0)desired=min(desired,max(.34,lo-.32))
  }
 }
 camDist=snap||camDist>desired?desired:damp(camDist,desired,9,dt);
 if(camDist<.81)person.visible=false;
 const delta=camDist;
 if(mode!==2&&camDist<3.8)high=min(high,1.64+.16*camDist+h);
 camera.position.set(ax-sn*delta,max(h+.77,high+camPitch*delta),az+cs*delta);
 // The 7F lookouts share the ordinary street controls. Leave the panorama
 // before the first step, so there is no unsupported elevated walk.
 if(terraceView&&(room||mode!==2||abs(actor.v)>.01||abs(terraceView.x-actor.x)+abs(terraceView.z-actor.z)>.05))terraceView=null;
 if(terraceView)camera.position.set(terraceView.x,terraceView.eye,terraceView.z);
 const basePitch=inspect?.071:mode===2?0:(mode===1?.303:.136);
 // Ease towards the visible flight as the walker approaches the lip.
 // A manual vertical look takes priority, as does a saved camera angle.
 let aim=0,nearStairs=false;
 if(mode===2&&!room)for(const w of northExits){
  const across=w.axis==='x',d=(across?actor.x-w.x:actor.z-w.z)*w.sign;
  if(abs(across?actor.z-w.z:actor.x-w.x)>w.width/2||d< -2||d>w.length)continue;
  nearStairs=true;
  const face=(across?sn:-cs)*w.sign;
  if(autoStairs&&easeView&&abs(camPitch)<.12)aim=(face>0?.47:.22)*face*clamp((d+2)/2,0,1)*clamp((w.foot-d)/2,0,1)
 }
 if(mode===2&&room?.metro&&abs(actor.z+288)<6.4&&actor.x>204&&actor.x<215){
  nearStairs=true;
  if(autoStairs&&easeView&&abs(camPitch)<.12)aim=sn*(sn>0?.41:.21)*clamp((actor.x-204)/3,0,1)*clamp((215-actor.x)/3,0,1)
 }
 if(mode===2&&(!room||room.metro&&!room.platform))for(const w of streetWells){
  const d=((actor.z-(room?w.v:w.z))*w.sign);
  if(abs(actor.x-(room?w.u:w.x))>w.width/2||d< -4.5||d>w.length+.1)continue;
  nearStairs=true;
  const facing=-cs*w.sign;
  if(autoStairs&&easeView&&abs(camPitch)<.12)
   aim=(facing>0?.54:.195)*facing*clamp((d+4.5)/4.2,0,1)*clamp((w.length-d)/2.9,0,1)
 }
 if(mode===2&&!room&&abs(actor.z+143)<1.55&&actor.x>105.2&&actor.x<121){
  nearStairs=true;
  if(autoStairs&&easeView&&abs(camPitch)<.12)
   aim=(sn<0?.44:-.19)*abs(sn)*clamp((actor.x-m12Flights[0].a)/2,0,1);
 }
 if(mode===2&&!room&&oteFloor(actor.x,actor.z)!==null){
  nearStairs=true;
  if(autoStairs&&easeView&&abs(camPitch)<.12&&!oteLanding(actor.x,actor.z))aim=sn*(sn>0?.46:.28)
 }
 if(mode===2&&room&&stationLayer){
  const x=actor.x-(room.id==='brickWay'?jr.x:0);
  const w=decks[room.id==='brickWay'?2:room.id==='keiyoB3'?3:4].wells.find(w=>
   actor.z>=w.left&&actor.z<=w.right&&(x-w.start)*w.sign> -3&&(x-w.start)*w.sign<run);
  if(w){
   nearStairs=true;
   const descent=sn*w.sign*(w.up?-1:1);
   if(autoStairs&&easeView&&abs(camPitch)<.12)aim=descent*(descent>0?.49:.28)
  }
 }
 if(mode===2&&room?.id==='jrSouth'&&descents.some(a=>actor.z>=a-1.5&&actor.z<=a+11)){
  nearStairs=true;
  if(autoStairs&&easeView&&abs(camPitch)<.12)aim=-cs*(cs<0?.46:.25)
 }
 if(mode===2&&room?.id==='brickWay'&&(parkBelt(actor.x,actor.z)||onYasudaFlight(actor.x-yasudaWing.x,actor.z-yasudaWing.z))){
  nearStairs=true;
  if(autoStairs&&easeView&&abs(camPitch)<.12)aim=sn*(sn>0?.46:.24)
 }
 if(mode===2&&oazoLayer){
  const w=room.level.wells.find(b=>abs(b.across(actor.x,actor.z))<1.8&&b.along(actor.x,actor.z)>-1.5&&b.along(actor.x,actor.z)<run+1.5);
  if(w){
   nearStairs=true;
   const down=cs*w.dz-sn*w.dx;
   if(autoStairs&&easeView&&abs(camPitch)<.12)aim=down*(down>0?.49:.28)
  }
 }
 if(mode===2&&room?.metro&&!room.platform&&actor.z>=330)for(const f of hibFlights){
  const along=actor[f.axis]-f.start,across=actor[f.axis==='x'?'z':'x']-f.at;
  if(abs(across)>f.w/2||along< -2.4||along>f.n*(f.step??.32)+2.4)continue;
  nearStairs=true;
  const end=f.start+f.n*(f.step??.32);
  const [a,b]=f.axis==='x'?hibRender(f.start,f.at):hibRender(f.at,f.start);
  const [u,v]=f.axis==='x'?hibRender(end,f.at):hibRender(f.at,end);
  const down=((v-b)*cs-(u-a)*sn)*f.s/hypot(u-a,v-b);
  if(autoStairs&&easeView&&abs(camPitch)<.12)
   aim=down*(down>0?.45:.25)*clamp(Math.min(along+2.4,f.n*(f.step??.32)+2.4-along)/2.4,0,1)
 }
 if(mode===2&&(room?.id==='tokyoOte'||room?.id==='oteB1'||room?.id==='oteZC'||room?.level?.sloped)){
  const {x,z}=actor;
  const drop=room.level.floor(x-sn*1.5,z+cs*1.5)-room.level.floor(x+sn*1.5,z-cs*1.5);
  if(abs(drop)>.18){
   nearStairs=true;
   if(autoStairs&&easeView&&abs(camPitch)<.12)aim=clamp(drop/1.55,-1,1)*(drop>0?.44:.25)
  }
 }
 if(!nearStairs)autoStairs=true;
 if(aim>0&&openingTilt<0)aim=max(0,aim+openingTilt);
 stairTilt=damp(stairTilt,aim,7,dt);
 let pitch=basePitch+camPitch-openingTilt+(mode===2?stairTilt:0);
 if(room&&mode!==2&&(room.metro||room.level))camera.position.y=min(camera.position.y,h+(bent?2.13:room.id==='maru'||room.id==='maru3'?4.3:2.67));
 if(!room&&mode!==2&&abs(actor.x+161.8)<6&&actor.z>249&&actor.z<281){
  // Avoid intersecting the lintel even when using the high follow camera.
  const dist=abs(camera.position.z-255.62);
  const cap=2.46+min(1,max(0,(dist-.65)/3.4))*(mode===1?1.64:.38);
  const drop=max(0,camera.position.y-cap);
  camera.position.y-=drop;
  pitch-=Math.atan2(drop,max(3.7,camDist))*.83
 }
 if(!room&&mode!==2){
  const {x,z}=camera.position;
  if(oteFloor(x,z)!==null)camera.position.y=min(camera.position.y,h+2.12);
  if(town.firstFloor(x,z)!==null||town.firstFloor(actor.x,actor.z)!==null){
   // Keep the line of sight below the suspended ceiling and door heads.
   const drop=max(0,camera.position.y-3.05);
   camera.position.y-=drop;pitch-=atan2(drop,max(3.7,camDist))*.86
  }
  const northLobby=z>253.6&&z<276.15&&x> -180&&x< -156.5;
  const gallery=z>296&&z<371.7&&abs(x+161.8)<5.32;
  if(northLobby||gallery){
   const drop=max(0,camera.position.y-(northLobby?2.82:4.32));
   camera.position.y-=drop;pitch-=atan2(drop,max(3.7,camDist))*.86
  }
 }
 if(mode!==2&&!room)pitch+=min(.12,(length-camDist)*.081);
 camera.rotation.order='YXZ';camera.rotation.set(-pitch,-camYaw,0,'YXZ');
 const fov=mode===2?(portrait?[70,88,98]:[57,70,80])[wide]:portrait?70:57;
 camera.fov=fov+min(1,abs(actor.v)*.16);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(room)return;
 villageDoor?.update(actor,camera.position,dt,snap);
 const sx=round(actor.x/2)*2,sz=round(actor.z/2)*2;
 sun.target.position.set(sx,0,sz);sun.position.set(sx+46,90,sz+63);
 streets.update(clock,camera);
}

function updateUI(){
 const entry=nearbyDoor();
 const link=manualLink();
 const action=room&&!room.level&&actionAt(room,actor);
 $('doorAction').hidden=!link&&(room?!action:!entry);
 const label=link?.label??(room?(
  action==='up'?'改札階 B1 へ':action==='down'?'千代田線 B2 へ':
  room.metro?(actor.z<0?'3':'1')+'番出口から地上へ':'外に出る'
 ):entry?.metro?'地下通路へ':entry?.id==='maru'?'丸ビル 1F に入る':entry?.label+' に入る');
 if((room||entry||link)&&$('doorAction').textContent!==label)$('doorAction').textContent=label;
 const landing=!room&&oteLanding(actor.x,actor.z);
 const edge=room?.id==='brickWay'&&(actor.x>jr.x+192||actor.z< -8&&actor.x>jr.x+northEnd-2&&actor.x<jr.x+northEnd+1);
 const limit=landing||edge||room?.level?.edge?.(actor.x,actor.z);
 atLimit=!!limit;
 const name=locationName();
 if($('area').lastElementChild.textContent!==name)$('area').lastElementChild.textContent=name;
 if(clock>=noticeUntil)$('notice').classList.remove('show')
}
// At an open-air flight the actor already walks in B1 coordinates. Keep
// rendering the street while the eye is above the retaining wall, or
// looking back uphill. Both copies of the steps have identical geometry.
function drawWalk(){
 if(contextLost)return;
 if(life&&outdoor&&room?.metro&&!room.platform&&mode===2){
  for(const w of streetWells){
   const d=(actor.z-w.v)*w.sign;
   if(d<-.55||d>w.length-1.1||abs(actor.x-w.u)>w.width/2)continue;
   if(d>w.flights[0].end&&cos(camYaw)*w.sign<.12)break;
   const dx=w.x-w.u,dy=.152-stairsRise-wellHeight,dz=w.z-w.v;
   const {renderer:city}=outdoor;
   if(city instanceof CPU&&(city.w!==renderer.w||city.h!==renderer.h)){
    city.setPixelRatio(renderer.s);city.setSize(canvas.clientWidth,canvas.clientHeight)
   }
   camera.position.set(actor.x+dx,camera.position.y+dy,actor.z+dz);
   try{
    camera.updateMatrixWorld();streets.update(clock,camera);
    city.render(outdoor.scene,camera)
   }finally{
    camera.position.set(actor.x,camera.position.y-dy,actor.z);camera.updateMatrixWorld()
   }
   return
  }
 }
 renderer.render(scene,camera)
}
let perfT=0,nFrames=0,stand=0;
function frame(t){
 requestAnimationFrame(frame);
 if(paused||streetLoading||contextLost||document.hidden){last=t;return;}
 let rawDt=last?max(0,(t-last)/1000):0,dt=min(.16,rawDt);last=t;
 if(rawDt<.5&&rawDt>0) {perfT+=rawDt;nFrames++}
 if(low){
  if(abs(actor.v)<.15&&finger.id===null)stand+=dt;else stand=0;
  if(stand>.45&&detail<1){detail=1;onResize()}
  else if(stand===0&&detail>.84){detail=.72;onResize()}
 }
 if(perfT>2.6){
  if(!low&&nFrames/perfT<29&&detail>.68){detail*=.82;onResize()}
  perfT=0;nFrames=0;
 }

 const n=max(1,Math.ceil(dt/.0167));
 for(let i=0;i<n;i++){clock+=dt/n;walk(dt/n);if(streetLoading)return}
 if(!room)life.update(dt,clock,actor);
 else if(room?.id==='jrSouth'&&!(renderer instanceof CPU))scene.userData.moveWalks?.(clock);
 else if((stationLayer||oazoLayer)&&!(renderer instanceof CPU))(stationLayer||oazoLayer).animate(clock);
 if(scene.userData.animate&&!(renderer instanceof CPU))scene.userData.animate(clock);
 updateCamera(dt);updateUI();drawWalk()
}
function loadError(e){
 console.error(e);
 $('loadtext').textContent=e.message==='no-webgl'?'3D表示には WebGL 2 が必要です。ブラウザで開いてください。':'読み込みが止まりました。再読み込みしてください。';
 $('retryload').hidden=false;document.querySelector('.loadbar')?.remove()
}
init().catch(loadError)
