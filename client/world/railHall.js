import {jaPath,jaOutline,c2Cut,c6Cut,oazoPath,oazoTip,oazoJamb} from '../sim/northPassages.js';
import {yoiOutline,yoiPaths} from '../sim/yoimachi.js';
import {drawYoi} from './yoimachi.js';
import {drawNorth} from './northPassages.js';
import {oldGateFace,gateWalls,trimSpur} from '../sim/oteGateJoin.js';
import {drawWestConcourse,westExitBoard} from './oteWestConcourse.js';
import {drawMaruPaid} from './oteMaruPaid.js';
import {drawWestPaid} from './oteWestPaid.js';
import {maruWalk,maruEscWalk} from '../sim/oteMaruPaid.js';
import {westPaidWalk} from '../sim/oteWestPaid.js';
import {mzOpening,northEscWalk} from '../sim/oteNorthBank.js';
import {southBank,southLanes,rebuiltFace} from '../sim/oteSouthBank.js';
import {drawNorthBank} from './oteNorthBank.js';
import {mita,mitaDZ,mitaSouth} from '../sim/mitaSeam.js';
import {districtFinishes} from './districtFinishes.js';
import {extendPassages} from './districtPassages.js';
import {d6,d6Walk,d6Stairs,d6Cuts,d6Wall} from '../sim/rail.js';
import {loft,hallCut,nichoWalk,nichoStair} from '../sim/rail.js';
import {drawNicho} from './oteNicho.js';
import {drawD6} from './gardenPassage.js';
import {canvasTexture} from '../render/texture.js';
// Station concourse and selected paid transfers. Floor, wall, movement and plan share one XY registration.
// Station furniture and finishes are original, approximate geometry.
import * as T from '../lib/three.js';
import {drawKokyo} from './oteKokyo.js';
import {drawChiyodaWalk} from './oteChiyodaWalk.js';
import {drawTozaiLanding} from './oteTozaiLanding.js';
import {drawOtemon} from './oteOtemon.js';
import {drawCoffee} from './oteCoffee.js';
import {towerLinks,upperContains,upperFloor} from '../sim/oteTower.js';
import {drawForest,forestSplit} from './oteForest.js';
import {drawMinit} from './oteMinit.js';
import {facadeTools} from './marunouchi.js';
import {railFloor as Y,railContains,railPaths,railGates,oteShops,forestOpenings} from '../sim/rail.js';
import {railWalls as baseWalls,railVertices as baseVertices,railFaces} from '../data/rail.js';
const railWalls=baseWalls.map(gateWalls),railVertices=baseVertices.map(trimSpur);
const {sin,cos,abs,max,min,PI,ceil,hypot,atan2}=Math,H=PI/2,W=0xffffff,B=0x26323a;
const height=3.28;
const colors={T09:'#00a5d9',JR:'#2a9143',M18:'#e43b3f',Z08:'#8d77bb',C10:'#03a577',C11:'#03a577',I09:'#2670b7'};
const lines={T09:'東西線',JR:'JR 線',M18:'丸ノ内線',Z08:'半蔵門線',C11:'千代田線',I09:'都営三田線'};
function surface(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const g=el.getContext('2d');
 const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const t=(s,x,y,size,width,c='#fafaf7')=>{
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
  g.font='600 '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(s,x,y,width)
 };
 const grad=(x,y,u,v,colors)=>{
  const m=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,i)=>m.addColorStop(i/(colors.length-1),c));return m
 };
 draw(g,r,t,grad);
 const map=canvasTexture(el);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}
function tiles(type){
 let seed=23144;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 return surface(512,512,(g,r,t,grad)=>{
  if(type==='roof'){
   r(0,0,512,512,'#d4d1c9');
   for(let y=0;y<512;y+=16){r(0,y,512,2,'#9a9994');r(0,y+2,512,1,'#eeeae3')}
   for(let x=0;x<512;x+=256)r(x,0,2,512,'#a19f96');
   r(0,0,512,512,grad(0,0,512,0,['#42382925','#fffdeb25','#42382925']));return
  }
  const wall=type!=='floor';
  r(0,0,512,512,wall?'#898b89':'#a29d92');
  for(let j=0;j<8;j++)for(let i=0;i<(wall?4:8);i++){
   const c=wall?214+R()*6|0:190+R()*13|0;
   const w=wall?128:64;
   r(i*w+1,j*64+1,w-1.3,62.7,'rgb('+c+','+(c-3)+','+(c-10)+')');
   r(i*w+1,j*64+1,w-2,1,'#fff7dd70')
  }
  for(let i=0;i<11500;i++)r(R()*512,R()*512,.8+R()*1.6,1.1,R()>.5?'#6653431c':'#fffdf438');
  if(wall){
   r(0,0,512,512,grad(0,0,0,512,['#302e2875','#fffce523','#7779850a','#4938311d','#231d175f']));
   r(0,0,512,13,'#494a4a');r(0,484,512,28,'#49494a');
   if(type==='link'){
    r(0,115,512,14,'#197392');r(0,132,512,4,'#59b1c1');
    r(0,345,512,7,'#568c98')
   }
  }
 })
}
function board(jp,en,icon,arrow='↑',gate=false){
 return surface(1024,154,(g,r,t,grad)=>{
  const dark='#202d38',ink=gate?dark:'#fff',c=colors[icon]||'#57999a';
  r(0,0,1024,154,gate?'#f7f6eb':grad(0,0,0,154,['#17232c','#303d45','#17232c']));
  r(0,145,1024,9,c);
  if(!gate)t(arrow,66,72,86,104,ink);
  const u=gate?83:180;
  g.fillStyle='#fff';g.beginPath();g.arc(u,73,58,0,PI*2);g.fill();g.lineWidth=15;g.strokeStyle=c;g.stroke();
  t(icon,u,75,icon==='JR'?45:36,94,icon==='JR'?c:dark);
  if(gate){t(lines[icon],226,72,38,124,ink);r(310,22,2,98,'#667174')}
  const x=gate?660:630,w=gate?650:735;
  t(jp,x,48,53,w,ink);t(en,x,110,31,w,ink)
 })
}
// Each side draws the same adjoining geometry outside its own walk mask.
// Only the active simulation owns collisions. No closed backdrop at the link.
export function mitaView(scene){
 scene.background=new T.Color(0xaba9a2);
 const g=new T.Group();
 g.position.set(-mita.x,-Y(mita.x,mita.z),-mitaDZ);
 scene.add(g);
 build(g,()=>{},true)
}
const beyondMita=([x,z])=>x< -200&&z>mita.edge;
const nearMita=([x,z])=>x< -195&&z> -210;
function build(scene,block,mitaOnly=false){
 if(!mitaOnly)scene.background=new T.Color(0xaba9a2);
 const tools=(label,x=0,z=0,yaw=0)=>facadeTools(scene,block,label,x,z,yaw);
 const q=tools('東京・大手町 地下連絡通路'),{quad,box,panel,beam}=q;
 const flat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const floor=tiles('floor'),roof=tiles('roof'),wall=tiles('wall'),link=tiles('link');
 const yellow=surface(128,128,(g,r)=>{
  r(0,0,128,128,'#b39439');r(1,1,126,126,'#e4b643');
  for(let k=0;k<4;k++){r(k*32+9,8,16,112,'#ab7d33');r(k*32+9,8,13,110,'#f7ce63');r(k*32+9,8,3,110,'#ffe999')}
 });
 // Floor and soffit UVs are in metres, independent of triangle scale.
 // Discard both triangles of the former blind spur, including its soffit.
 const faces=[],ceilings=[];
 for(let i=0;i<railFaces.length;i+=3){
  const tri=railFaces.slice(i,i+3),points=tri.map(k=>railVertices[k]);
  if(points.some(oazoTip)||points.some(beyondMita)||(mitaOnly&&!points.some(nearMita)))continue;
  if(rebuiltFace(points)||oldGateFace(points))continue;
  faces.push(...tri);
  // Replace the low station ceiling across the full B2 shopping aisle.
  // All six original triangles end on the two station thresholds.
  if(!points.every(([x,z])=>x>=-4&&x<=6&&z>=-501&&z<=-410))ceilings.push(...tri)
 }
 for(const upper of [false,true]){
  const pos=[],uv=[],rgb=[];
  for(const [x,z] of railVertices){
   pos.push(x,Y(x,z)+(upper?height:0),z);
   uv.push(x/(upper?3:4),-z/(upper?3:4));rgb.push(1,1,1)
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(upper?ceilings:faces);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,upper?roof:floor);mesh.receiveShadow=true;scene.add(mesh)
 }
 // Segmented wall skirts under the inclined passages. The cuts match the vertical profile.
 for(const loop of railWalls)for(let i=0;i<loop.length;i++){
  const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length],dx=u-x,dz=v-z;
  if(oazoJamb(x,z)||oazoTip([x,z]))continue;
  if(x===104&&u===104)continue;
  // Remove the old end walls at the two paid extensions.
  if(x===-25.82&&u===-20.32&&z===-382.31||x===-20.38&&u===-6.98)continue;
  if(x>=5.8&&u>=5.8&&(x===11.2||u===11.2)&&z>=-554.32&&z<=-548.88&&v>=-554.32&&v<=-548.88)continue;
  if(beyondMita([x,z])||beyondMita([u,v]))continue;
  if(mitaOnly&&!nearMita([x,z])&&!nearMita([u,v]))continue;
  const len=hypot(dx,dz),n=ceil(len/3.2);
  const cuts=Array.from({length:n+1},(_,j)=>j/n);
  for(const [start,d,marks] of [[x,dx,[-207,-205,-202,-197,-192,-184,-181,-143,-135,-128,-122,-103,-90,-65,-16,southBank.west,-7,8.7,13.6,25.4,30.4]],[z,dz,[loft.north,loft.south,-540,-501,...forestOpenings.flat(),southBank.landing,-410,-401,-362,-349,-180,-168]]]){
   for(const m of marks){const f=(m-start)/d;if(f>0&&f<1)cuts.push(f)}
  }
  const c2=c2Cut(z,v,u),c6=c6Cut(x,u,z);
  if(c2)for(const [edge] of [jaOutline[0],jaOutline.at(-1)])cuts.push((edge-x)/dx);
  if(c6)for(const [,edge] of [yoiOutline[0],yoiOutline.at(-1)])cuts.push((edge-z)/dz);
  const portal=d6Wall(x,z,u,v);
  if(portal)for(const edge of d6Cuts)cuts.push((edge-z)/dz);
  cuts.sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const a=x+dx*cuts[j-1],b=z+dz*cuts[j-1],c=x+dx*cuts[j],d=z+dz*cuts[j];
   if(c2&&(a+c)/2<jaOutline[0][0]&&(a+c)/2>jaOutline.at(-1)[0])continue;
   if(c6&&(b+d)/2>yoiOutline[0][1]&&(b+d)/2<yoiOutline.at(-1)[1])continue;
   if(mzOpening((a+c)/2,(b+d)/2))continue;
   const midZ=(b+d)/2;
   if(midZ>-410&&midZ< -401&&abs(a)===3.5&&a===c)continue;
   if(b===-401&&d===b&&(a+c)/2>southBank.west&&(a+c)/2<=-3.5)continue;
   if(b===-410&&d===b&&a>=-4&&c>=-4)continue;
   if(a===-4&&c===-4&&midZ>southBank.landing&&midZ< -410)continue;
   if(hallCut((a+c)/2,(b+d)/2))continue;
   if(portal&&abs((b+d)/2-d6.z)<d6.half)continue;
   const p=Y(a,b),h=Y(c,d),w=hypot(a-c,b-d);
   if(w<.001||a===-4&&c===-4&&forestOpenings.some(([lo,hi])=>(b+d)/2>lo&&(b+d)/2<hi))continue;
   const passage=b< -181&&b> -345&&a>120;
   quad([a,p-.07,b],[c,h-.07,d],[c,h+height+.07,d],[a,p+height+.07,b],W,passage?link:wall,w/3.6,1,cuts[j-1]*len/3.6);
   for(const side of [-1,1]){
    const k=.12*side/w;
    quad([a,p+.012,b],[c,h+.012,d],[c+(b-d)*k,h+.012,d+(c-a)*k],[a+(b-d)*k,p+.012,b+(c-a)*k],0x777570)
   }
  }
 }
 // Preview the adjoining B1 hall behind its walk-through threshold.
 box(98.95,-.1,-138.15,10.1,.2,4.9,0xbebaae);
 box(98.95,height+.05,-138.15,10.1,.1,4.9,0xdbd9d1);
 for(const z of [-140.6,-135.7])panel(99,1.62,z,10,3.3,0,W,wall,3);
 panel(94,1.62,-138.15,4.9,3.3,H,W,wall,1.5);
 function hang(x,z,a,w,jp,en,icon,arrow,back){
  if(mitaOnly&&!nearMita([x,z]))return;
  w=min(w,x< -195&&z> -373?2.7:3.95);
  const y=Y(x,z)+2.68,ex=sin(a),ez=cos(a),h=min(.73,w*.158);
  for(const sign of [-1,1]){
   const X=x+sign*w*.39*ez,Z=z-sign*w*.39*ex;
   box(X,y+.42,Z,.034,.5,.034,B)
  }
  panel(x,y,z,w+.09,h+.085,a,B);
  panel(x+ex*.014,y,z+ez*.014,w,h,a,W,board(jp,en,icon,arrow));
  panel(x-ex*.014,y,z-ez*.014,w,h,a+PI,W,back.isMaterial?back:board(...back))
 }
 const tokyo=['JR 東京駅','Tokyo Station','JR'],east=['東西線　大手町駅','Otemachi Sta. / Tozai Line','T09'];
 hang(109,-138.2,-H,4.25,'丸の内地下北口・東西線','Marunouchi North Gate / Tozai Line','JR','↑',['丸ノ内線・オアゾ・M12','Marunouchi Line / OAZO / M12','M18']);
 hang(122.8,-146,.47,4.5,...east,'↑',['丸の内地下北口','Underground North Gate','JR','↖']);
 hang(137.6,-178,.45,4.6,...east,'↑',tokyo);
 hang(162,-241,.34,4.2,...east,'↑',tokyo);
 hang(181,-305,.25,4.1,...east,'↑',tokyo);
 hang(192,-345,.17,5,'東西線　東改札','Tozai Line / East Gate','T09','↘',tokyo);
 hang(196,-367,.1,5.1,'中央改札・丸ノ内線','Central Gate / Marunouchi Line','T09','↖',tokyo);
 hang(179.3,-382.3,-.45,3.4,'中央改札・西改札','Central / West Gate','T09','↖',['JR 東京駅・東改札','Tokyo Sta. / East Gate','JR','↖']);
 hang(147,-389.8,H-.035,4.12,'東西線　中央改札','Tozai Line / Central Gate','T09','↑',['東改札・JR東京駅','East Gate / Tokyo Sta.','JR']);
 hang(46,-393.2,H-.035,3.85,'西改札・丸ノ内線','West Gate / Marunouchi Line','T09','↖',['中央改札・東改札','Central / East Gate','T09']);
 hang(5,-389,H,4.8,'丸ノ内線・半蔵門線','Marunouchi / Hanzomon Line','M18','→',['中央改札・JR東京駅','Central Gate / Tokyo Sta.','T09']);
 hang(-18,-390,H,5.3,'西改札・千代田線・三田線','West Gate / Chiyoda / Mita Line','C11','↑',['丸ノ内線・半蔵門線','Marunouchi / Hanzomon Line','M18','←']);
 hang(-8.5,-394,0,6.36,'丸ノ内線・半蔵門線・オーテモリ','Marunouchi / Hanzomon / OOTEMORI','M18','↑',forestSplit(surface));
 hang(2.55,-560,0,3.63,'半蔵門線','Hanzomon Line','Z08','↖',['丸ノ内線・東西線','Marunouchi / Tozai Line','M18']);
 hang(-26,-573.3,H+.04,3.3,'半蔵門線','Hanzomon Line','Z08','↑',['丸ノ内線','Marunouchi Line','M18']);
 hang(-104,-379.3,H+.06,3.7,'千代田線・都営三田線','Chiyoda / Toei Mita Line','C11','↑',east);
 hang(-168,-377.5,H,3.38,'千代田線・都営三田線','Chiyoda / Toei Mita Line','C11','↑',east);
 hang(-205,-376,H,6.2,'都営三田線　千代田線 →','Mita Line     /     Chiyoda Line','I09','←',east);
 hang(-146,-568.5,H,3.55,'皇居方面改札・千代田線','Imperial Palace Gate / Chiyoda Line','Z08','↑',['サンケイ前交差点方面改札','Sankei-mae Intersection Gate','Z08','↑']);
 hang(-84,-571,H,3.44,'皇居方面改札・千代田線','Imperial Palace Gate / Chiyoda Line','Z08','↑',['サンケイ前交差点方面改札','Sankei-mae Intersection Gate','Z08','↑']);
 hang(-187,-392.8,-H+.525,4.03,'東西線　のりかえ','Tozai Line','T09','↑',['千代田線　のりかえ','Chiyoda Line','C11','↑']);
 hang(-151,-387,-H,4,'東西線　のりかえ','Tozai Line','T09','↑',['千代田線　のりかえ','Chiyoda Line','C11','↑']);
 const mitaNorth=['大手町方面・千代田線','Otemachi Gate / Chiyoda Line','I09'];
 const niju=['二重橋前駅・行幸地下通路','Nijubashimae / Gyoko Gallery','C10'];
 hang(-209,-136,PI,2.55,...niju,'↑',mitaNorth);
 hang(-210,-168,PI,5.5,'行幸通り方面改札','Gyoko-dori Gate','I09','→',mitaNorth);
 hang(-214.7,-223,0,4.2,'丸の内方面改札','Marunouchi Gate','I09','←',niju);
 hang(-215.2,-299,0,4.1,...mitaNorth,'↑',niju);
 hang(-215,-338,0,4.6,'大手町方面改札','Otemachi Gate','I09','←',niju);
 hang(-213,-370,0,5.9,'千代田線・東西線','Chiyoda / Tozai Line','C11','↗',['三田線・二重橋前駅','Mita Line / Nijubashimae','I09']);
 // Tactile lines and lighting follow the bends, with the floor height
 // sampled at both ends. Leave each change in gradient to the stair builder.
 function stripe(X,Z,U,V,w,h,c,m=flat,v=1){
  const l=hypot(U-X,V-Z),a=(Z-V)*w/(2*l),b=(U-X)*w/(2*l),p=Y(X,Z)+h,r=Y(U,V)+h;
  quad([X-a,p,Z-b],[X+a,p,Z+b],[U+a,r,V+b],[U-a,r,V-b],c,m,1,v)
 }
 const silver=surface(128,128,(g,r,t,grad)=>{
  r(0,0,128,128,'#a39884');
  for(let i=0;i<4;i++)r(i*32+3,0,22,122,grad(i*32+3,0,i*32+25,0,['#3d3731','#fffcea','#aca990','#3e3d39']));
 });
 const flights=[
  [194,-349,196.3,-362,5.52,41],[30.4,-388.36,25.4,-388.45,4.22,17],
  [13.6,-388.9,8.7,-389,4.2,17],
  [-7,-573.12,-16,-572.83,2.86,32],[-181,-375.65,-184,-375.65,8.37,9],
  [-192,-375.65,-197,-375.65,8.37,9],[-202,-375.65,-207,-375.65,8.37,9],
  [-205,-395.7,-197,-395.7,5.52,19],[-143,-387,-135,-387,5.52,21],[-128,-387,-122,-387,5.52,15]
 ];
 function onFlight(x,z){
  return flights.some(([a,b,c,d])=>x>=min(a,c)-.25&&x<=max(a,c)+.25&&z>=min(b,d)-.25&&z<=max(b,d)+.25)
 }
 const light=(x,z,dx,dz,len)=>{
  const a=x-dx*len*.5,b=z-dz*len*.5,u=x+dx*len*.5,v=z+dz*len*.5;
  stripe(a,b,u,v,.39,height-.035,0x737472);
  stripe(a+.07*dx,b+.07*dz,u-.07*dx,v-.07*dz,.302,height-.048,0xfffef4)
 };
 const styled=(x,z)=>(x>=-15&&x<=6&&z>=-417&&z<=-400.7)||(z<-500&&z>-540&&x>=-3&&x<=6)||(x>=-25&&x<=8&&z>=loft.north&&z<=loft.south)||(x< -217&&abs(z-d6.z)<d6.half+3.1)||(x>=-27&&x<=6&&z< -410&&z> -501)||(x< -182.3&&z< -561)||(x< -220&&z<=-381)||(x< -206&&z< -381&&z>-410)||(x>=-121&&x<=-105&&z< -382.5&&z> -393);
 for(const points of railPaths)for(let j=1;j<points.length;j++){
  const [x,z]=points[j-1],[u,v]=points[j],l=hypot(x-u,z-v),dx=(u-x)/l,dz=(v-z)/l;
  if(mitaOnly&&!nearMita([x,z])&&!nearMita([u,v]))continue;
  // Walking directions (2017) explicitly describe no tactile strip on the D6 slope.
  if(points===jaPath||points===oazoPath||yoiPaths.includes(points)||
     points===nichoStair||points===nichoWalk||points===maruWalk||points===maruEscWalk||
     points===westPaidWalk||points===northEscWalk||southLanes.includes(points))continue;
  if(points===d6Walk&&x===d6.top&&u===d6.bottom)continue;
  const n=ceil(l/.44);
  for(let k=0;k<n;k++){
   const a=x+(u-x)*k/n,b=z+(v-z)*k/n;
   if(!onFlight(a,b)&&!(b< -501&&b> -540&&a> -5&&a<5)&&!(b< -400.7&&b> -417.4&&a> -15&&a<6)){
    const tower=b<=-409.8&&b> -518&&a>=-27&&a<6;
    // The metal guides track the left side of the tiled aisle.
    const across=(x,z)=>tower&&abs(dz)>.95&&x>=-1&&z<=-412
     ?x+(-1.67-x)*max(0,min(1,(-412-z)/3,(z+500)/5)):x;
    const next=b+dz*l/n,ax=a+dx*l/n;
    stripe(across(a,b),b,across(ax,next),next,.305,.024,0xfff9eb,tower?silver:yellow,l/n/.32)
   }
  }
  if(points===d6Walk||points===d6Stairs)continue; // Own recessed lights, clear of the I09 strip lights.
  for(let k=1.65;k<l;k+=4.6){
   const X=x+dx*k,Z=z+dz*k;
   if(onFlight(X,Z)||styled(X,Z))continue;
   for(const i of l>9?[-1,1]:[0])light(X+i*dz*1.15,Z-i*dx*1.15,dx,dz,2.92)
  }
 }
 // Step fronts, textured treads, landing warning blocks, handrails.
 if(!mitaOnly)for(const [x,z,u,v,w,n] of flights){
  const l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,dh=(Y(u,v)-Y(x,z))/n;
  const at=(d,s,h)=>[x+dx*d-(abs(dz)>abs(dx)?Math.sign(dz)*s:0),h,z+dz*d+(abs(dx)>abs(dz)?Math.sign(dx)*s:0)],low=Y(x,z);
  for(let j=0;j<n;j++){
   const t=l*j/n,b=l*(j+1)/n,h=low+dh*j+max(dh,0)+.016;
   const edge=dh>0?t:b,border=edge+(dh>0?.049:-.049);
   const across=(p,f,r)=>[at(p,-w/2,f),at(p,w/2,f),at(r,w/2,f),at(r,-w/2,f)];
   quad(...across(t,h,b),j%2?0xbab7ad:0xbdbab2,flat);
   quad(...across(edge,h+.004,border),0x504f4b,flat);
   quad(at(edge,-w/2,h),at(edge,w/2,h),at(edge,w/2,h-abs(dh)),at(edge,-w/2,h-abs(dh)),0x85827a,flat)
  }
  for(const a of [-1,1]){
   const s=a*(w*.5-.14),l1=at(-.21,s,low+.91),l2=at(l+.21,s,low+n*dh+.91);
   beam(l1,l2,.078,z===-403||z===-518?0xb6a487:0x255679);beam(at(0,s,low+.67),at(l,s,low+n*dh+.67),.045,0xb6bec0);
   const count=ceil(l/1.8);
   for(let j=0;j<=count;j++){
    const v=l*j/count,h=low+dh*n*j/count;
    beam(at(v,s,h),at(v,s,h+.91),.049,0x818b90)
   }
   const t=a<0?-.4:l+.4,b=a<0?low:low+dh*n;
   quad(at(t-.18,-w*.44,b+.025),at(t-.18,w*.44,b+.025),at(t+.18,w*.44,b+.025),at(t+.18,-w*.44,b+.025),W,yellow,Math.round(w/.32),1)
  }
  for(let i=1;i<l;i+=2.9)light(x+i*dx,z+i*dz,-dz,dx,w*.56)
 }
 // Stainless cladding with vertical reflected light, shaded edge and foot.
 const steel=surface(128,192,(g,r,t,grad)=>{
  r(0,0,128,192,grad(0,0,128,0,['#757b7b','#dad9ca','#9f9d96','#afafad','#787b7a']));
  r(0,0,128,192,grad(0,0,0,192,['#12171a57','#fffef406','#2d2c285e']))
 });
 const ic=surface(96,192,(g,r,t)=>{
  r(0,0,96,192,'#131f25');r(0,0,96,82,'#c32965');t('IC',48,42,53,82);t('↑',48,127,65,79,'#5cffb4');t('入場',48,174,16,68)
 });
 const chart=surface(512,384,(g,r,t)=>{
  r(0,0,512,384,'#edece2');r(0,0,512,59,'#153540');t('大手町駅　構内ご案内',248,28,28,485);
  const line=(a,b,c,d,col)=>{g.strokeStyle=col;g.lineWidth=9;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
  for(const [i,ax,az,bx,bz] of [['I09',66,342,63,219],['C11',66,219,65,80],['T09',152,244,484,247],['M18',265,67,265,152],['Z08',64,107,318,107]]){
   line(ax,az,bx,bz,colors[i]);t(lines[i],(ax+bx)/2+((ax===bx||i==='I09'||i==='C11')?53:0),(az+bz)/2-20,19,110,'#243943')
  }
  line(66,243,148,244,'#929e9b');line(265,149,265,238,'#929e9b');line(461,247,400,319,'#929e9b');t('東京駅',400,349,22,96,'#234337')
 });
 function pier(x,z,r=.4){
  const h=Y(x,z);
  block(x,z,r*1.96,r*1.96);
  for(let j=0;j<12;j++){
   const a=j*PI/6,X=x+r*cos(a),Z=z+r*sin(a),u=x+r*cos(a+PI/6),v=z+r*sin(a+PI/6);
   quad([X,h,Z],[u,h,v],[u,h+height,v],[X,h+height,Z],W,steel,.26,1,j*.26);
   quad([X,h,Z],[u,h,v],[u,h+.17,v],[X,h+.17,Z],B);
   const d=.05;
   quad([X,h+height-.32,Z],[u,h+height-.32,v],[u+(u-x)*d,h+height,v+(v-z)*d],[X+(X-x)*d,h+height,Z+(Z-z)*d],0xa8a9a3)
  }
 }
 if(!mitaOnly)for(const p of [[-10.8,-398.13],[119,-132],[126,-159],[135.45,-169],[192.8,-374.9],[202,-373],[4,-396],[-5,-396],[-25,-385],[-39,-385],[-54,-385],[-77,-385],[-29,-397],[-43,-397],[-57,-397],[-71,-397],[-84,-397]])pier(...p);
 // Fare banks have depth, angled card readers and closed paddles.
 for(const [X,Z,a,w,id,jp,en] of railGates){
  if(id==='C11'||(mitaOnly&&(id!=='I09'||!nearMita([X,Z]))))continue;
  if(id==='M18'){
   drawNicho({tools,surface,flat,steel,yellow,h:Y(X,Z),X,Z,a});
   drawMaruPaid({tools,surface,steel,flat,yellow,board});
   continue
  }
  const palace=id==='Z08'&&X< -150,westGate=id==='T09'&&X<0;
  const cross=tools(jp,X,Z,a),{box,panel,beam}=cross;
  const h=Y(X,Z),ww=min(5.72,w-.35),n=palace?2:westGate?4:Math.floor((w-1.7)/1.08);
  box(0,h+2.68,.36,ww+.1,.85,.2,B);
  panel(0,h+2.68,.468,ww,.758,0,W,board(jp,en,id,'',true));
  box(0,h+.001,0,w,.031,2.17,0x817d75);
  for(const side of [-1,1]){
   const x=side*(w/2-.21);
   box(x,h+1.62,0,.39,3.3,.77,0xbcb9b1,steel);
   box(x,h+.13,0,.405,.26,.8,B);
   box(side*ww*.4,h+3.12,.35,.044,.4,.05,B);
   for(let j=0;j<5;j++)box(side*(n*.54+.18+.1*j),h+.52,.31,.031,1.04,.031,0xc7c6bd);
   box(side*(n*.54+.45),h+1.04,.31,.75,.055,.053,0xcccdc4)
  }
  for(let i=0;i<=n;i++){
   const x=westGate?[-2.12,-1.18,0,1.44,2.18][i]:(i-n/2)*(palace?1.44:1.08);
   box(x,h+.45,0,.32,.81,1.86,0xc0beb7,steel);
   box(x,h+.13,0,.35,.17,1.9,B);
   box(x,h+.83,.02,.34,.15,1.95,0x212c32);
   box(x,h+.904,.63,.26,.038,.31,0x608fd2);
   box(x,h+.93,.61,.2,.021,.2,0xadd8f2);
   box(x,h+.77,1,.3,.25,.09,id==='JR'?0x71bd30:0xc74970);
   panel(x,h+.64,1.06,.246,.49,0,W,ic);
   if(palace||westGate){
    box(x,h+.91,-.61,.27,.059,.31,0x7dafdb);
    box(x,h+.94,-.61,.18,.015,.18,0xbedff2);
    panel(x,h+.61,-.944,.23,.47,PI,W,ic);
    if(palace&&i===0)box(-.72,h+.62,.08,1.14,.35,.05,0xb53d69);
    if(westGate&&i!==2&&i<n){
     const span=[.94,1.18,1.44,.74][i];box(x+span/2,h+.62,.08,span-.32,.35,.05,0xb53d69)
    }
   }else if(i<n){
    box(x+.35,h+.62,.08,.37,.35,.055,id==='JR'?0x4d9321:0xb53d69);
    box(x+.73,h+.62,.08,.34,.35,.055,id==='JR'?0x518e22:0xb8446f)
   }
  }
  if(westGate){
   panel(0,h+2.68,.247,ww,.758,PI,W,westExitBoard(surface));
   cross.finish();drawWestConcourse({tools,surface,flat,steel,board,h});drawWestPaid({tools,surface,flat,steel,floor,wall,roof,yellow,board,h});continue
  }
  // Light wells, fare-area information boards and railings at real depth.
  const brand=parseInt(colors[id].slice(1),16),end=-5.95;
  const direction={JR:'JR 線 のりば',T09:'中野　　西船橋',I09:'目黒　　西高島平',C11:'代々木上原　　綾瀬',M18:'荻窪　　池袋',Z08:'渋谷　　押上'}[id];
  const strip=surface(512,112,(g,r,t)=>{
   r(0,0,512,112,'#1e292f');r(0,98,512,14,colors[id]);
   t(direction,256,46,39,471)
  });
  box(0,h+1.61,end,w-.43,3.27,.11,0x656a6a);
  box(0,h+1.63,end+.12,w-.46,2.57,.13,id==='JR'?0xc1b6a1:0x9fa5a3);
  box(0,h+1.81,end+.24,w-.5,.18,.08,brand);
  for(let i=-1;i<=1;i++){
   box(i*1.26,h+1.42,end+.36,1.05,1.41,.08,B);
   panel(i*1.26,h+1.42,end+.414,.97,1.34,0,W,chart)
  }
  for(const side of [-1,1]){
   const u=side*(w*.5-.57);
   box(u,h+1.62,-3.3,.46,3.29,.48,0xcecdc5,steel);
   box(u,h+1.64,-3.3,.49,.28,.5,brand);
   box(u,h+.51,-1.9,.055,.97,3.5,0x849290);
   box(u,h+1,-1.9,.094,.07,3.5,0xc6cbc5);
   box(side*1.61,h+3.18,-3.32,.39,.16,4.6,0x918c85);
   box(side*1.61,h+3.082,-3.32,.29,.04,4.5,0xfffff4,flat)
  }
  box(0,h+2.54,-2.35,3.62,.63,.1,B);
  panel(0,h+2.54,-2.29,3.55,.56,0,W,strip);
  if(palace){
   // Enclose the apron on the side adjacent to the unpaid east-west path.
   box(2.496,h+1.615,-2.327, .288,3.23,4.75,0x596b77);
   box(2.496,h+1.61,-2.327, .30,1.21,4.75,0xb4ceca);
   for(let j=0;j<=4;j++)box(2.496,h+1.616,-.08-j*1.134,.312,3.23,.067,B);
   box(1.84,h+1.615,-4.52,1.57,3.23,.35,0x68777f);
   box(0,h+2.68,-.04,ww+.1,.85,.2,B);
   panel(0,h+2.68,-.146,ww,.758,PI,W,board('都営三田線・千代田線','Toei Mita Line / Chiyoda Line','I09','↑'));
  }
  for(const j of [-1,1])box(1.4*j,h+3,-2.35,.038,.44,.038,B);
  for(const z of [1.58,3.56]){
   box(0,h+3.19,z,w-.2,.14,.38,0x696e6e);
   box(0,h+3.11,z,w-.39,.028,.284,0xffffee,flat)
  }
  cross.finish()
 }
 // The last 70 cm lie south of the logical boundary on floor 725.
 stripe(mita.x,mita.z,mita.x,mita.edge,.305,.024,0xfff9eb,yellow,(mita.edge-mita.z)/.32);
 const h=Y(mita.x,mita.z);
 box(mita.x,h+3.15,mita.edge,6.52,.3,.42,B);
 for(const side of [-1,1])box(mita.x+side*3.125,h+1.54,mita.edge,.25,3.08,.4,0xc4c1b9);
 if(mitaOnly){q.finish();return}
 const view=new T.Group();
 view.position.set(mita.x,h,mitaDZ);scene.add(view);
 const approach=districtFinishes(view,()=>{},true);
 extendPassages(approach,true);approach.finish();
 // Recessed, illuminated information cases along the wall, not billboard fare gates.
 for(const loop of railWalls)for(let i=0;i<loop.length;i++){
  const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length],l=hypot(u-x,v-z);
  if(l<10||oazoTip([x,z]))continue;
  for(let s=6;s<l-3;s+=16.8){
   const a=x+(u-x)*s/l,b=z+(v-z)*s/l,dx=(z-v)/l,dz=(u-x)/l;
   if(b> -190||styled(a,b)||onFlight(a,b)||!railContains(a+dx*.6,b+dz*.6)&&!railContains(a-dx*.6,b-dz*.6))continue;
   const sign=railContains(a+dx*.6,b+dz*.6)?1:-1,rot=atan2(dx*sign,dz*sign),y=Y(a,b)+1.58;
   panel(a+dx*.047*sign,y,b+dz*.047*sign,2.08,1.55,rot,B);
   panel(a+dx*.06*sign,y,b+dz*.06*sign,1.99,1.47,rot,W,chart)
  }
 }
 drawD6(q,surface,flat,height);
 drawNorthBank({tools,surface,flat,steel});
 drawForest({tools,ink:surface,flat,steel,floor,roof,h:Y(0,-475)});
 const west={tools,ink:surface,flat,steel,h:-4.028};
 drawYoi(west);
 drawNorth({...west,yellow,chart});
 drawKokyo({...west,originX:-182.35,originZ:-572.55,yaw:-H});
 const finishes=drawChiyodaWalk(west);
 drawOtemon({...west,...finishes});
 drawTozaiLanding({...west,h:Y(-110,-387)});
 // Shops A and F, outside the Mita line fare gates.
 drawCoffee(tools,surface,flat,steel,Y(...oteShops.cafe),oteShops.cafe);
 drawMinit(tools,surface,flat,steel,Y(...oteShops.minit),oteShops.minit);
 q.finish()
}
export const railRoom={
 label:'東京駅 B1・大手町駅　地下連絡通路',anchor:{x:117.3,z:-143,yaw:0},
 start:[117,-138.2,.59],contains:railContains,floor:Y,build,
 links:[mitaSouth,
 {oazoRail:true,x:118,z:-250.5,width:5.8,yaw:PI,to:'oazoB1',arrive:[0,-32.6,PI],label:'丸の内オアゾ 地下広場・東京駅'},
 {x:104.7,z:-138.2,yaw:-H,width:4.35,to:'stationNorthB1',arrive:[102,-138.2,-H],label:'M12・オアゾ・丸ノ内線方面'},...towerLinks(true)]
};

export const towerRoom={
 label:'大手町タワー B1　OOTEMORI 森のプラザ（推定）',anchor:{x:-23,z:-469,yaw:-H},
 start:[-23,-468,-H],contains:upperContains,floor:upperFloor,
 // B1 solids are part of upperContains. B2 shop blocks exist directly underneath.
 build(scene){build(scene,()=>{})},
 links:towerLinks(false)
};
