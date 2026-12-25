import {CPU} from './render/cpu.js';
import * as T from './lib/three.js';
import {makePerson,gait} from './world/models.js';
import {traffic} from './sim/realTraffic.js';
import {avenue} from './world/avenue.js';
import {landmarks} from './world/landmark.js';
import * as town from './world/realLayout.js';
import {views,viewOrder,streetView,comparisonAt,mapAt,geographic,viewHash,parseView,sidewalkNear} from './world/walkViews.js';
import {realCity} from './world/realCity.js';
import {villageMotion} from './world/villageEntry.js';
import {realStreets,forestFloor} from './world/realStreets.js';
import {floorButtons,maruMap} from './ui/maruMap.js';
import {walkThrough,maruPose,maruLevel,maruFrame} from './sim/maruFrame.js';
import {maruRooms} from './world/marucube.js';
import {district as brickWay} from './world/southDistrict.js';
import {jr,art,fromSouth,toSouth,offset} from './world/southFrame.js';
import {routeViews} from './world/brickWay.js';
import {restoreYasuda,yasudaPosition} from './world/yasudaLink.js';
import {keiyoRooms} from './world/keiyo.js';
import {southRoom} from './world/southPassage.js';
import {jrSouthRoom} from './world/jrSouth.js';
import {domeRoom} from './world/southDome.js';
import {tokyoRooms} from './world/tokyoMetro.js';
import {streetLinks,passageLinks,streetReturn,nearbyLink} from './sim/links.js';
import {interior,hoshinoyaFloor} from './world/interiors.js';
import {metroExits} from './world/nijubashi.js';
import {concourse,disposeHall} from './world/underground.js';
import {platform} from './world/chiyoda.js';
import {roomStart,roomLimit,crossing,endId,b1Floor,actionAt,transfer,undergroundViews} from './sim/access.js';
import {saves} from './data/progress.js';
import {mapPosition,mapped} from './sim/undergroundAtlas.js';
import {hasPlan,indoorMap} from './ui/indoorMap.js';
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
let mode=2,camYaw=0,camPitch=0,camDist=0,openingTilt=0,easeView=false,inspect=false;
const chase=walkCamera(),tiltPref='otemachi.look.vertical';
const levels={brickWay,...maruRooms,...keiyoRooms,...tokyoRooms,tokyoSouth:southRoom,southDome:domeRoom,jrSouth:jrSouthRoom};
let vertical=-1,pace=3.45,wide=1;
const speeds=[2.24,3.45,5.6];
const restoreChoice=(id,options,fallback)=>{
 try{const pref=localStorage.getItem(id);if(pref!==null&&options.includes(Number(pref)))return Number(pref)}catch{}
 return fallback
};
pace=restoreChoice('tokyo.pace',speeds,pace);
wide=restoreChoice('tokyo.fov',[0,1,2],wide);
vertical=restoreChoice(tiltPref,[-1,0,1],-1);
let clock=0,last=0,paused=false,muted=true,noticeUntil=0;
const key=new Set(),joy={x:0,y:0,id:null},finger={id:null};
let outdoor=null,room=null,roomBlocks=[],atLimit=false;
const places=Object.values(doors);
const entrances={...doors,...Object.fromEntries(metroExits.map(p=>[p.id,{...p,metro:true}]))};
const surfaceIds=Object.keys(entrances);
entrances.nijuPlatform={...entrances.niju3,id:'nijuPlatform',platform:true};
for(const [id,level] of Object.entries(levels)){
 const anchor=id==='brickWay'?{x:-42,z:277,yaw:-PI/2}:level===jrSouthRoom||level===domeRoom||level===southRoom?{x:122,z:99,yaw:PI/2}:keiyoRooms[id]?{x:111,z:438,yaw:0}:tokyoRooms[id]?{x:51,z:0,yaw:PI/2}:doors.maru;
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
const nearbyDoor=()=>!room&&allDoors.find(p=>distance(actor,p)<(p.metro?3.65:p.id==='maru'?5.1:4.4));
const outdoorsAt=()=>room?.metro?entrances[endId(actor.z)]:room;
const b1Links=[...passageLinks,{x:222.8,z:-288,yaw:PI/2,width:5.8,to:'tokyoB1',arrive:[-8,-18,PI],label:'東京駅・丸ノ内線へ'}];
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
function manualLink(){
 const link=nearbyLink(linksHere(),actor);
 if(link&&['brickWay','yasudaB2','keiyoGate'].some(id=>room?.id===id||link.to===id)&&cos(link.yaw-camYaw)<-.1)return null;
 return link&&(link.joint||room&&Object.hasOwn(maruRooms,room.id))&&cos(camYaw-link.yaw)<.22?null:link
}
const coords=([x,z,yaw])=>({x,z,yaw});
function followLink(link,walking=false){
 const {to,arrive}=link;
 const preserveLanding=arrive&&['brickWay','yasudaB2','keiyoGate','tokyoSouth'].some(id=>room?.id===id||to===id);
 const returning=streetReturn(to);
 if(returning){
  if(walking&&link.joint){
   const p=walkThrough(link,actor,camYaw);
   if(!streetBlocked(p.x,p.z,.278))Object.assign(returning,p,{yaw:p.yaw-PI})
  }
  leave(returning);setLink(returning.id);return
 }
 const next=to==='maruB1'||to==='niju7'?'niju3':to;
 const target=walking&&link.joint?walkThrough(link,actor,camYaw):arrive?coords(arrive):null;
 enter(entrances[next],target);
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
 if(s.room){enter(entrances[s.room],s.walk);if(s.version===2)camPitch=-s.elevation;updateCamera(0,true);return}
 // Earlier versions stored a car and a separate pedestrian position. Restore
 // the nearest walkable point for old driving snapshots without deleting them.
 const p=s.driving?sidewalkNear(s.car,streetBlocked):s.walk;
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite))throw Error();
 visit({...p,elevation:s.elevation||0});
 cue('保存した場所から再開')
}
// Switching floors does not require a street render or traffic reset.
function releaseHall(){
 scene.remove(person);
 disposeHall(scene);
 scene=outdoor.scene;renderer=outdoor.renderer;outdoor=null;
 room=null;roomBlocks=[]
}
function enter(place,position=null){
 if(Object.hasOwn(offset,place.id)){
  position=toSouth(place.id,position||coords(place.level.start));
  place=entrances.brickWay
 }
 if(place===entrances.yasudaB2){
  position=restoreYasuda(position||{x:0,z:3,yaw:0});
  place=entrances.brickWay
 }
 // Reopening a local bookmark should not rebuild the district's meshes.
 if(place!==room){
  if(room)releaseHall();
  const hall=new T.Scene();roomBlocks=[];
  hall.add(new T.HemisphereLight(0xfff9f0,0xe6d4c1,2.08));
  const keyLight=new T.DirectionalLight(0xffefd5,1.68);keyLight.position.set(3,12,6);hall.add(keyLight);
  const record=(x,z,w,d)=>roomBlocks.push({x,z,w:w/2,d:d/2});
  if(place.level)place.level.build(hall,record);else if(place.platform)platform(hall,record);else if(place.metro)concourse(hall,record);else interior(hall,record,place.id);
  outdoor={scene,renderer};scene=hall;room=place;
  if(renderer instanceof CPU){renderer=new CPU(canvas,540000);renderer.capture(scene);onResize()}
  scene.add(person);
 }
 const start=place.level?coords(place.level.start):roomStart(place);
 Object.assign(human,{v:0},start,position||{});
 // A legacy save can coincide with one of the relocated B1 columns.
 // Recover on the same side of the same aisle, never at a distant station.
 if(isBlocked(human.x,human.z,.278)){
  if(maruLevel(place.id,human.x,human.z)==='maruB1'&&human.x<=175){
   human.x=Math.min(174.3,human.x);
   const z=human.z;
   for(let i=1;i<=60&&isBlocked(human.x,human.z,.278);i++)
    human.z=z+Math.sign(-230-z)*Math.min(i*.1,abs(z+230))
  }
  if(isBlocked(human.x,human.z,.278))Object.assign(human,start)
 }
 openingTilt=0;inspect=false;camYaw=human.yaw;mode=2;
 camPitch=place.id==='maru3' ? .45 : (place.metro||place.level&&place.id!=='maru') ? .02 : vertical?(place.id==='kitte'?-.26:-.12):-.052;
 clearUI();updateCamera(0,true);updateUI()
}
function leave(override){
 if(!room)return;
 const p=override||outdoorsAt();
 if(!life){loadStreet(()=>atSurfaceDoor(p));return}
 releaseHall();scene.add(person);atSurfaceDoor(p)
}
function atSurfaceDoor(p){
 life.clear(p.x,p.z);
 Object.assign(human,{x:p.x,z:p.z,yaw:p.yaw+PI,v:0});
 mode=2;camYaw=human.yaw;camPitch=0;openingTilt=0;inspect=false;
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
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});

 const ext=gl?.getExtension('WEBGL_debug_renderer_info');
 low=!gl||!!(ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)));
 renderer=!gl?new CPU(canvas,270000):new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setClearColor(0xc9e7f7);
 renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFShadowMap;
 scene=new T.Scene();scene.fog=new T.FogExp2(0xc3d9e6,.00255);
 camera=new T.PerspectiveCamera(57,1,.11,660);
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
  ||(id!=='maru'&&Object.hasOwn(levels,id))||(part==='lobby'&&Object.hasOwn(entrances,id))
  ||location.hash.startsWith('#in/');
 if(!direct)await buildCity();
 onResize();controls();saves($,snapshot,restore);
 viewFromLink();
 if(!streetLoading){
  if(!room)life.update(0,0,actor);
  updateCamera(.01,true);updateUI();renderer.render(scene,camera);
  $('loading').hidden=true
 }
 requestAnimationFrame(frame)
}
let streetLoading=false;
async function buildCity(){
 const root=new T.Group();realCity(root,block,low);root.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});scene.add(root);
 await loading('東京駅と皇居のお濠を描画中');
 landmarks(scene,block,true);
 streets=avenue(scene,block,low,realStreets);
 if(renderer instanceof CPU){await loading('端末用の描画データを準備中');renderer.capture(scene)}
 villageDoor=villageMotion(scene);
 await loading('車と歩行者を配置中');
 scene.add(person);
 life=traffic(scene,obstacles);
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
  $('loading').hidden=true
 }catch(e){loadError(e)}
}
function onResize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 renderer.setPixelRatio(min(devicePixelRatio,low?1.02:touch?1.7:1.6,Math.sqrt((low?1320000:2130000)/(w*h)))*detail);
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
const currentView=()=>Object.values(views).filter(v=>distance(actor,v)<(v.id==='club'?12:6.8)).sort((a,b)=>distance(actor,a)-distance(actor,b))[0];
function locationName(){
 if(room?.id==='maru'){
  if(actor.x>=18)return '丸ビル 1F オフィスホール';
  if(actor.z>=12)return actor.z<31?'丸ビル 1F 館内通路':'丸ビル 1F 東京駅側';
  if(actor.x>=7&&actor.z>-.5&&actor.z<8)return '丸ビル 1F ビームス ハウス横'
 }
 if(room?.id==='maruF2'&&actor.z>=12)return '丸ビル 2F ショップ';
 if(room?.id==='brickWay'){
  const {id,point}=fromSouth(actor);
  if(id==='keiyoGate')return point.z<=-14.8?'11　東京ビル方面　B1':point.z< -8?'11　東京ビル TOKIA方面':point.z>=8?'4　国際フォーラム方面':point.x>jr.gate?'京葉線　改札内':'京葉地下丸の内口　B2';
  if(id==='tokyoSouth')return abs(point.z-art.door)<6.3?'12番 丸の内パークビル':point.z>63.6?'大名小路　地下通路':southRoom.label;
  const b2=yasudaPosition(actor);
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
  if(actor.z<=-31)return 'ブリックスクエア　B1・B2';
  if(actor.x< -87&&actor.z> -14)return '新東京ビル・丸の内二重橋ビル方面';
  return '丸の内ブリックスクエア B1'
 }
 if(room?.level)return room.label;
 if(room?.platform)return '千代田線　二重橋前駅 B2';
 if(room?.metro){
  if(actor.z< -265){
   if(actor.x>3.25)return actor.x<10?'二重橋前駅　7番階段':'行幸地下通路';
   return actor.z< -304?'大手町駅　三田線方面':'二重橋前駅　7番・大手町方面'
  }
  if(actor.z>50){
   if(actor.x>3.25)return actor.x>105?'有楽町駅　日比谷方面改札':'日比谷・有楽町 連絡通路';
   return actor.z>276?'日比谷駅　三田線方面':'二重橋前・日比谷 地下通路'
  }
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
 toggle.hidden=!hasPlan(room);
 toggle.textContent=plan?'地上の地図を見る':'館内・地下の案内図に戻る';
 $('mapHint').hidden=plan;
 canvas.classList.toggle('plan',plan);
 canvas.setAttribute('aria-label',plan?locationName()+'　現在地と通路の概略図':'地名か地図上の地点を選んで移動');
 const {place,point}=localAddress();
 const current=registeredPose(),overview=current?.level==='maruB1'&&planZoom!==0;
 const zoom=$('mapZoom');
 zoom.hidden=!plan||!mapped(place?.id);
 zoom.textContent=current?(overview?'丸ビルの案内図':'地下全体を見る'):['周辺を拡大','地下全体を見る','標準に戻す'][planZoom];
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
  keiyoGate:'改札を出て左は4番・国際フォーラム、右に回り込むと11番・東京ビル方面。パークビルへは正面の通路を進み、大名小路で右折し、左手の12番へ。',
  tokyoSouth:'京葉線から丸の内南口へ向かう途中、左手の赤レンガの入口が丸の内パークビルの12番です。',
  brickWay:actor.z>3&&actor.x<=-123?'新東京ビル側から店の先を右へ。EVの手前で左に下りるとB5。地下通路に出て右は二重橋前、左は日比谷方面です。':
   actor.z>3&&actor.x<=-93?'新東京ビルから仲通りの下をくぐると丸の内二重橋ビルの地下1階です。':
   actor.z>3?'新東京ビルで右折し、エレベーター脇の階段を下り、仲通りの下をくぐって丸の内二重橋ビルへ。':
   actor.z>=-3&&actor.x> -27?'京葉線から西へ進み、12番・丸の内地下南口方面は右へ。直進すると別館と新東京ビルの分岐です。':
   actor.z>=-3&&actor.x> -87?'京葉地下丸の内口から進んで右はパークビル、左は新東京ビル経由で丸の内二重橋ビルへ。':
   actor.z>=-14?'パークビルから下りて直進すると新東京ビル、左折すると京葉地下丸の内口です。':
   actor.x< -87?'明治安田側から見て左は出口12経由で京葉線へ。正面の下りは新東京ビル経由で丸の内二重橋ビルへ。':'12番からスターバックスを右手に見て左、すぐ右へ。ローソンを過ぎ、まんてん鮨の角を右に進むとB2への下りです。',
  yasudaB2:'下りたら左へ。仲通りの下を通り、明治安田生命ビルへ。フードホールの向かいが低層用エレベーター、奥が二重橋前駅です。',
  maru:'ビームス ハウス横の階段はB1・B2へ。奥の店舗沿いにもエスカレーターがあります。',
  maruF2:'吹き抜け側は踊り場で横に曲がり、3Fへ。奥の店舗沿いでも乗り継げます。',
  maru3:'吹き抜けの回廊と奥の店舗側から2Fへ下りられます。',
  maruB2:'階段ホールまでの再現です。階段を上がるとB1 丸チカです。'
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
 for(const b of document.querySelectorAll('.grid button'))b.setAttribute('aria-current',String(b.id===selected));
 planZoom=0;menuMap(hasPlan(room))
}
function visit(p){
 if(!life){loadStreet(()=>visit(p));return}
 if(room)leave();
 villageDoor.update(p,null,0,true);
 if(streetBlocked(p.x,p.z,.278)){
  const near=sidewalkNear(p,streetBlocked);
  p=near?{...near,yaw:p.yaw}:views.club
 }
 Object.assign(actor,{x:p.x,z:p.z,yaw:p.yaw,v:0,walk:0});
 life.clear(p.x,p.z);gait(person,0,0,0,0);clearUI();
 mode=2;camYaw=p.yaw;camPitch=0;openingTilt=p.elevation||0;easeView=false;
 inspect=p.id==='person';if(inspect){mode=0;camYaw+=PI+.205}
 updateCamera(0,true);updateUI()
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
  enter(entrances[dest],{x,z,yaw});camPitch=-elevation;updateCamera(0,true)
 }
 else if(Object.hasOwn(maruViews,id))maruSpot(id);
 else if(Object.hasOwn(levels,id)&&id!=='maru')enter(entrances[id]);
 else if(Object.hasOwn(undergroundViews,id))undergroundSpot(id);
 else if(Object.hasOwn(entrances,id)&&part==='lobby')enter(entrances[id]);
 else visit(Object.hasOwn(views,id)?views[id]:views.club);
 if(id==='map')showMenu()
}
function controls(){
 for(const [id,label] of Object.entries({
  keiyoFront:'京葉地下丸の内口 正面',keiyoOut:'改札を出て歩く',parkTurn:'12番 パークビル入口',
  parkB1:'スターバックス前',parkLawson:'ローソン前',parkDown:'明治安田への下り',yasudaB2:'B2 左折・仲通り地下連絡口',yasudaDoor:'明治安田生命ビル B2',
  parkFork:'二重橋ビルへの下り',babasaki:'馬場先通りの分岐',shinTokyo:'新東京ビル B1',nijuLink:'仲通りの階段',nijuSquare:'丸の内二重橋ビル B1',nijuLift:'二重橋ビル EV前',nijuB5:'B5への下り',artRoad:'大名小路の分岐',tokiaLink:'東京ビル 11番方面'
 })){
  const button=document.createElement('button');button.id=id;button.textContent=label;
  button.onclick=()=>{setLink(id);viewFromLink()};
  $('parkRoute').append(button)
 }
 for(const [id,[label]] of Object.entries(maruViews)){
  const button=document.createElement('button');button.id=id;button.textContent=label;
  button.onclick=()=>{maruSpot(id);setLink(id)};
  $('rail').append(button)
 }
 for(const [id,level] of Object.entries(levels)){
  if(id==='maru'||id==='brickWay')continue;
  const button=document.createElement('button');button.id=id;button.textContent=level.label;
  button.onclick=()=>{enter(entrances[id]);setLink(id)};
  $('rail').append(button)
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
   if(e.code==='KeyH'){camPitch=openingTilt=0}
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
 camPitch=clamp(camPitch-openingTilt+angle,mode===2?-1.29:-.72,mode===2?1.26:.72);
 openingTilt=0
}
function nearCar(x,z,c,r){
 let dx=x-c.x,dz=z-c.z;
 return abs(dx*cos(c.yaw)+dz*sin(c.yaw))<1+r&&abs(dx*sin(c.yaw)-dz*cos(c.yaw))<2.24+r
}
function isBlocked(x,z,r){
 if(!room)return streetBlocked(x,z,r);
 return (room.level?!room.level.contains(x,z,r):roomLimit(room.metro,x,z,r,room.platform))||roomBlocks.some(b=>abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)
}
function streetBlocked(x,z,r){
  if(villageDoor?.blocked(x,z,r)||town.outside(x,z,r)||town.inside(x,z,r))return true;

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
  const link=nearbyLink(linksHere(),human,{x:nx,z:nz});
  if(link&&!link.manual){passDoor(link);return}
  const door=room?.level?null:crossing(room,human,nx,nz);
  if(door){passDoor(door);return}
  const hit=(x,z)=>isBlocked(x,z,.278)||(!room&&(life.cars.some(c=>nearCar(x,z,c,.34))));
  if(!hit(nx,human.z))human.x=nx;
  if(!hit(human.x,nz))human.z=nz;
 }
 human.walk+=dt*min(14,human.v*3.3);
 gait(person,human.walk,min(1,human.v*.5),0,human.v);sound.update(human.v,!!room)
}
function footY(x,z){
 if(room?.id==='hoshinoya')return hoshinoyaFloor(x,z);
 if(room?.level)return room.level.floor?.(x,z)??0;
 if(room)return room.metro&&!room.platform?b1Floor(x,z):0;
 if(onRoad(x,z,9.58))return .014;
 if(z>253.36&&z<371.2&&((x>-166.55&&x< -157.04)||(x>-206.26&&x< -122.4&&z>=275.45&&z<297.8)||(x>-178.1&&x<-166.4&&z>266.69&&z<275.46)))return .207;
 if(x>=-101&&x<=-65&&z>=340&&z<=376)return .144;
 const woodland=forestFloor(x,z);if(woodland!==null)return woodland;
 if(town.onPaving(x,z))return .152;
 if(x>-209&&x<-116&&((z>129&&z<235)||(z>252&&z<374)))return .189;
 return .005
}
function updateCamera(dt,snap=false){

 person.position.set(human.x,footY(human.x,human.z),human.z);person.rotation.y=-human.yaw;
 person.visible=mode!==2;
 if(easeView&&openingTilt)openingTilt=damp(openingTilt,0,4,dt);
 if(!inspect&&mode!==2&&finger.id===null)camYaw=chase.follow(camYaw,human.yaw,dt,mode===1);
 const h=footY(actor.x,actor.z),portrait=camera.aspect<1;
 let length=[4.72,7.75,0][mode]*(portrait?1.25:1);
 let high=[2.34,4.73,1.65][mode]*(portrait&&mode!==2?1.13:1)+h;
 const sn=sin(camYaw),cs=cos(camYaw);
 if(inspect){length=portrait?2.2:2.52;high=1.19+h}
 let desired=length;
 if(!room)for(let d=.25;d<length+.28;d+=.25){
  if(town.inside(actor.x-sn*d,actor.z+cs*d,.16)){desired=max(.24,d-.28);break}
 }
 if(length>0){
  if(room){
    const edge=room.metro||room.level?[]:[[actor.x,-sn,room.id==='hoshinoya'?1.46:13.67],[actor.z,cs,11.67]];
    if(room.level)for(let t=.1;t<desired;t+=.1){
     const x=actor.x-sn*t,z=actor.z+cs*t;
     if(!room.level.contains(x,z,.14)||abs(footY(x,z)-h)>.55){desired=max(0,t-.14);break}
    }
    if(room.metro)for(let t=.1;t<desired;t+=.1){
     if(roomLimit(true,actor.x-sn*t,actor.z+cs*t,.14,room.platform)||(!room.platform&&Math.abs(b1Floor(actor.x-sn*t,actor.z+cs*t)-h)>.52)){desired=max(0,t-.13);break}
    }
    for(let [u,v,b] of edge)if(abs(v)>.0001)desired=min(desired,max(0,(Math.sign(v)*b-u)/v));
    high=h+(mode===1?(room.metro||room.level&&room.id!=='maru'?2.41:3.3):2.01)
  }
  for(let o of room?roomBlocks:buildings){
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
 camera.position.set(actor.x-sn*delta,max(h+.77,high+camPitch*delta),actor.z+cs*delta);
 const basePitch=inspect?.071:mode===2?0:(mode===1?.303:.136);
 let pitch=basePitch+camPitch-openingTilt;
 if(room&&mode!==2&&(room.metro||room.level))camera.position.y=min(camera.position.y,h+(room.id==='maru'||room.id==='maru3'?4.3:2.67));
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
 const limit=room?.level?.edge?.(actor.x,actor.z)??false;
 if(limit&&!atLimit)cue('この先は未再現です。南口へ戻れます。',3.6);
 atLimit=limit;
 const name=locationName();
 if($('area').lastElementChild.textContent!==name)$('area').lastElementChild.textContent=name;
 if(clock>=noticeUntil)$('notice').classList.remove('show')
}
let perfT=0,nFrames=0,stand=0;
function frame(t){
 requestAnimationFrame(frame);
 if(paused||streetLoading)return;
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
 updateCamera(dt);updateUI();renderer.render(scene,camera)
}
function loadError(e){
 console.error(e);
 $('loadtext').textContent=e.message==='no-webgl'?'3D表示には WebGL 2 が必要です。ブラウザで開いてください。':'読み込みが止まりました。再読み込みしてください。';
 $('retryload').hidden=false;document.querySelector('.loadbar')?.remove()
}
init().catch(loadError)
