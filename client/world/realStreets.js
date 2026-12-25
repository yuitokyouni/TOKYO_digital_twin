import {northExits} from '../sim/northExits.js';
import {mutbCourt} from './mutbCourt.js';
import {underRail} from './yurakuchoRail.js';
import {masakado} from './masakado.js';
import {yurakuchoStreets} from './yurakucho.js';
import * as T from '../lib/three.js';
import {streetWells} from '../sim/streetWells.js';
import {m12Cut} from './stationM12.js';
import {oteShaft} from './oteC10.js';
import {cutGround} from './cutGround.js';
import {grove} from './otemachiForest.js';
export {forestFloor} from './otemachiForest.js';
import {medianLawn,plantMedians,trafficLights,roadSigns} from './roadFurniture.js';
import {streetObjects} from './streetObjects.js';
import {streets,buildings,links,inside,onRoad,onMedian,onPaving,doors,wadakuraCut} from './realLayout.js';
const {PI,abs,hypot,sin,cos,atan2,floor,min,max}=Math, H=PI/2;
const groundWells=[...streetWells,...northExits,m12Cut,oteShaft,mutbCourt,wadakuraCut];
// Triangulate the clipped ground rings directly, preserving islands and holes.
// Absolute UV coordinates keep the asphalt and paving continuous across tiles.
function surface(scene,list,material,y,size,curb=false){
 const v=[],uv=[],walls=[],tri=[];
 for(const {p,holes=[]} of list){
  const vec=r=>r.map(([x,z])=>new T.Vector2(x,z));
  const faces=T.ShapeUtils.triangulateShape(vec(p),holes.map(vec)),base=v.length/3;
  for(const ring of [p,...holes])for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
   v.push(x,y,z);uv.push(x/size,-z/size);
   if(curb)walls.push(x,.001,z,x,y,z,a,y,b,x,.001,z,a,y,b,a,.001,b)
  }
  for(const [a,b,c] of faces)tri.push(a+base,c+base,b+base)
 }
 function add(pos,m,top){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(top){g.setIndex(tri);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}
  cutGround(g,groundWells);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o)
 }
 add(v,material,true);
 if(curb)add(walls,new T.MeshLambertMaterial({color:0x938a7c,side:T.DoubleSide}),false)
}
import {roadSection,crossings,signalSites,crossableArm} from './signalLayout.js';
export {crossableArm};
export function realStreets(scene,kit){
 const {inst,box,block,pole,sign,signMat,tree,bush,shade,cast,baked,pavement,q,painted,repeatMap,noise,rand,grassMat}=kit;
 const {lamp,bench,planter,verge,café,bollard}=streetObjects(kit);
 const asphalt=painted(512,512,(c,w,h)=>{
  c.fillStyle='#515861';c.fillRect(0,0,w,h);for(let j=0;j<430;j++){
   const x=rand()*w,y=rand()*h,r=rand()*68+6;
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,j%2?'#25272c28':'#958d821a');g.addColorStop(1,'#292d3200');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  noise(c,31);
  for(let i=0;i<750;i++){c.fillStyle=i%2?'#e9dcbc37':'#171d273c';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*1.5)}
 });
 const road=new T.MeshLambertMaterial({map:repeatMap(asphalt,1)});
 const tile=new T.MeshLambertMaterial({map:repeatMap(pavement.clone(),1),color:0xf7f6f5});
 const mayDrive=streets.filter(r=>r.kind==='D'||r.kind==='I');
 surface(scene,mayDrive,road,.003,7);
 surface(scene,streets.filter(r=>r.kind==='S'),tile,.141,8,true);
 const islands=streets.filter(r=>r.kind==='M');
 surface(scene,islands,medianLawn(kit),.132,2.5,true);
 const lot=repeatMap(pavement.clone(),1);lot.repeat.set(126,124);
 // Cut the underlying lot too, even where a raised sidewalk covers it.
 const base=new T.PlaneGeometry(1002,960).rotateX(-H).translate(253,-.015,304);
 const ground=new T.Mesh(cutGround(base,groundWells),new T.MeshLambertMaterial({map:lot}));
 ground.receiveShadow=true;scene.add(ground);
 const north=lot.clone();north.repeat.set(188,156);
 const northBase=new T.PlaneGeometry(1500,1248).rotateX(-H).translate(-1,-.015,-800);
 const northGround=new T.Mesh(cutGround(northBase,groundWells),new T.MeshLambertMaterial({map:north}));
 northGround.receiveShadow=true;scene.add(northGround);
 // Reserve the previous water shader’s random samples to avoid shifting
 // unrelated trees when building the new moat in palaceGrove.js.
 for(let i=0;i<256*256+1800*4;i++)rand();
 box(-330,-.056,-32,170,.1,31,0x948d80);
 function rect(x,z,s,t,m,y=.046){inst(q,x,y,z,s,t,1,0xffffff,0,m,-H)}
 const floorMat=(w,h,draw,alpha=.45)=>new T.MeshLambertMaterial({map:painted(w,h,draw),alphaTest:alpha});
 const tactile=floorMat(512,64,(c,w,h)=>{
  c.fillStyle='#ac8535';c.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){
   c.fillStyle='#e1ad3f';c.fillRect(i*64+1,1,63,62);
   for(let j=0;j<4;j++){
    const y=j*15+7;
    c.fillStyle='#9b692d';c.fillRect(i*64+5,y+2,57,7);c.fillStyle='#ffdc7c';c.fillRect(i*64+4,y,57,6);
    c.fillStyle='#f8c457';c.fillRect(i*64+4,y+2,57,4)
   }
  }noise(c,14)
 });
 // The photo at the red-brick corner shows dark grey guidance blocks,
 // including a row of warning studs before the narrow crossing.
 const slate=floorMat(512,64,(c,w,h)=>{
  c.fillStyle='#575861';c.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=64)for(let j=7;j<h;j+=15){
   c.fillStyle='#343640';c.fillRect(i+4,j+1,58,8);
   c.fillStyle='#85858a';c.fillRect(i+3,j,58,6);
   c.fillStyle='#67686d';c.fillRect(i+3,j+2,58,4)
  }
 });
 const studs=floorMat(64,64,(c,w,h)=>{
  c.fillStyle='#5c5d63';c.fillRect(0,0,w,h);
  for(let x=8;x<w;x+=12)for(let y=8;y<h;y+=12){
   c.fillStyle='#33343b';c.beginPath();c.arc(x,y+1,4,0,2*PI);c.fill();
   c.fillStyle='#8c8d90';c.beginPath();c.arc(x,y,3,0,2*PI);c.fill()
  }
 });
 const cover=floorMat(192,192,c=>{
  c.fillStyle='#303334';c.beginPath();c.arc(96,96,95,0,PI*2);c.fill();
  for(let i=0;i<10;i++){
   c.lineWidth=i===9?5:2;c.strokeStyle=i%2?'#74736e':'#505153';c.beginPath();c.arc(96,96,12+i*8.6,0,PI*2);c.stroke();
   for(let j=0;j<24;j++){c.save();c.translate(96,96);c.rotate((j+i*.5)*PI/12);c.fillStyle='#737673';c.fillRect(14+i*8,0,6,2);c.restore()}
  }
 });
 const drain=floorMat(128,64,c=>{
  c.fillStyle='#7e7d76';c.fillRect(0,0,128,64);
  for(let i=0;i<13;i++){
   c.fillStyle='#232729';c.fillRect(4+i*9.4,5,6,54);c.fillStyle='#4b4c49';c.fillRect(4+i*9.4,5,2,54)
  }
  c.fillStyle='#7b7d79';c.fillRect(1,30,126,4)
 });
 // Utility cover between the guide tiles and the north street lamp.
 inst(q,-94.87,.156,-169.52,.71,.71,1,0xffffff,0,cover,-H);
 const arrow=floorMat(128,256,c=>{
  c.fillStyle='#f6f4e8';c.fillRect(52,50,24,201);
  c.beginPath();c.moveTo(6,96);c.lineTo(64,5);c.lineTo(122,96);c.lineTo(64,75);c.fill()
 });
 const cycle=floorMat(64,128,c=>{
  c.fillStyle='#578aba';c.beginPath();c.moveTo(1,126);c.lineTo(1,61);c.lineTo(32,1);c.lineTo(63,61);c.lineTo(63,126);c.lineTo(32,82);c.fill()
 });
 const wear=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.28,map:painted(64,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(12,24,37,0)');g.addColorStop(.25,'rgba(12,24,37,.37)');g.addColorStop(.5,'rgba(12,24,37,.84)');g.addColorStop(1,'rgba(12,24,37,0)');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })});
 const white=0xe3e1d9, yellow=0xe6ac40;
 const stripe=(x,z,l,d,a,col=white,y=.023)=>inst(q,x,y,z,l,d,1,col,a,undefined,-H);
 // Oazo / Marunouchi North: two carriageways separated by a median.
 // Keep paint off the island and stop before the pavement at each end.
 for(let j=0;j<29;j++){
  const x=118+j*.615,z=x-310;
  if([-1.6,0,1.6].every(t=>onRoad(x+t,z-t)&&!onMedian(x+t,z-t)))
   stripe(x,z,4.52,.441,PI/4,white,.029)
 }
 const nameCache=new Map();
 function plate(jp,en){
  if(!nameCache.has(jp))nameCache.set(jp,signMat(512,144,(c,w,h)=>{
   c.fillStyle='#fafafa';c.fillRect(0,0,w,h);c.fillStyle='#16477a';c.textAlign='center';c.font='bold 74px sans-serif';c.fillText(jp,256,79,490);c.font='bold 38px sans-serif';c.fillText(en,256,128,476)
  }));
  return nameCache.get(jp)
 }
 // Only name a known junction. District-wide labels used to repeat
 // 大手町 on unrelated crossings, including the back of the signal.
 function street(x,z){
  if(hypot(x+224,z+385)<26)return ['大手町','Otemachi'];
  if(hypot(x+402,z+386)<29)return ['大手門','Otemon'];
  if(hypot(x+220,z+32)<56)return ['和田倉門','Wadakuramon'];
  if(hypot(x+227,z-388)<44)return ['馬場先門','Babasakimon'];
  return null
 }
 // Lane paint follows the axis inferred from each carriageway. Stop before
 // intersections, including the separate arms of divided avenues.
 const zebras=crossings(),signal=trafficLights(kit);
 plantMedians(kit,islands,zebras);
 const stationZebras=zebras.filter(c=>c.arm);
 // Short links can end inside the same junction. Keep dashes, lane
 // arrows and bike markings clear of the full width of the crossing.
 const paintClear=(x,z,margin)=>stationZebras.every(c=>{
  const a=x-c.x,b=z-c.z;
  return abs(a*c.u+b*c.v)>c.width/2+margin||abs(a*c.v-b*c.u)>c.radius+margin
 });
 for(const {a,b,len} of links){
  if(len<17)continue;
  const {dx,dz,cx,cz,radius,shinBlock}=roadSection({a,b,len}),angle=atan2(-dz,dx);
  if(cx< -425&&abs(cz+388.5)<6)continue; // Otemon bridge
  // A routing link wholly inside the staggered north junction. Its
  // three centre lines otherwise run straight through the open square.
  if(hypot(cx,cz+181.8)<.1)continue;
  const divided=radius>8.5||abs(cz+32)<34&&cx<-5&&cx>-230||abs(cx+223)<22;
  const start=crossableArm(a,dz)?min(15,len*.21):.3,finish=crossableArm(b,dz)?min(15,len*.21):.3;
  // The unmarked block by Shin-Marunouchi has a pedestrian crossing
  // with a roadside sign at its north end. See wadakuraStreet.js.
  if(radius>=3.4&&!shinBlock&&!(abs(cx+312.8)<1&&abs(cz+385.5)<1)){
   const length=len-start-finish, n=Math.max(1,Math.round(length/9));
   for(let i=0;i<n;i++){
    const t=start+length*(i+.5)/n;
    // Hibiya-dori, facing south from the D3 crossing. Three lanes.
    // The divided-road centreline by itself bisected the middle lane.
    const d3=abs(cx+213)<.5&&abs(cz+121.8)<.5;
    const marunouchi=abs(dz)>.98&&abs(cx+224)<11&&cz>0&&cz<360;
    for(const s of d3?[-1.87,1.87]:marunouchi?[-2.04,2.04]:radius>=8?[-3.4,0,3.4]:[0]){
     const x=a.x+dx*t-dz*s,z=a.z+dz*t+dx*s,width=length/n*(divided?.48:.94);
     if(paintClear(x,z,width/2+.15))stripe(x,z,width,.138,angle,!divided&&radius>=4.5?yellow:white)
    }
   }
  }
  if(len>33&&radius>3.1){
   for(const side of [-1,1]){
    const off=side*min(2.04,radius*.51);
    if(!divided||abs(cx+222)<23){
     for(const tire of [-.84,.84]){
      const p=off+tire;
      inst(q,cx-dz*p,.024,cz+dx*p,len*.92,1.05,1,0xffffff,angle,wear,-H)
     }
    }
    if(radius>5.7&&len>47&&abs(cx+222)>24){
     const t=.255*len*side,px=cx+dx*t-dz*off,pz=cz+dz*t+dx*off;
     if(!divided&&onRoad(px,pz)&&paintClear(px,pz,2.4))inst(q,px,.029,pz,1.24,4.32,1,0xffffff,angle+side*H,arrow,-H);
    }
   }
   const px=cx-dz*radius*.69,pz=cz+dx*radius*.69;
   if(onRoad(px,pz)&&paintClear(px,pz,.52))inst(q,px,.029,pz,.71,.71,1,0xffffff,angle,cover,-H)
  }
 }
 for(const {stripes,ang,width=3.66} of zebras)for(const [px,pz] of stripes)stripe(px,pz,width,.44,ang-H,white,.033);
 const planted=[],keep=[...Object.values(doors),{x:-113.6,z:183}];
 function safe(x,z){
  return !inside(x,z)&&!onRoad(x,z)&&!keep.some(p=>hypot(x-p.x,z-p.z)<5.3)&&!planted.some(p=>(p.x-x)**2+(p.z-z)**2<63)
 }
 for(const {p,kind} of streets){
  if(kind!=='D'&&kind!=='I')continue;
  for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[xx,zz]=p[(j+1)%p.length],len=hypot(xx-x,zz-z);
   if(len<3)continue;
   const a=atan2(z-zz,xx-x),u=cos(a),v=-sin(a),cx=(x+xx)*.5,cz=(z+zz)*.5;
   if(onRoad(cx+v*.45,cz-u*.45))continue;
   const bridge=cx< -429&&abs(cz+388.5)<6;
   const shinEdge=kind==='D'&&abs(v)>.9&&cx> -108&&cx< -95&&cz> -173&&cz< -67;
   if(kind==='D'&&!shinEdge&&!bridge){
    stripe(cx-v*.44,cz+u*.44,len,.125,a);
    stripe(cx-v*.151,cz+u*.151,len,.274,a,0x717574,.014);
    if(len>16){
     inst(q,cx-v*.163,.026,cz+u*.163,.63,.266,1,0xffffff,a,drain,-H);
     if(len>33&&abs(cx+106)>11)for(let k=8;k<len-4;k+=13){
      const bx=x+u*k-v*1.06,bz=z+v*k+u*1.06;
      // No blue paint on the stop line or at the D3 stair landing.
      if(bx< -205&&bx> -208&&abs(bz+169.54)<9)continue;
      if(onRoad(bx,bz)&&paintClear(bx,bz,.78))inst(q,bx,.03,bz,.69,1.19,1,0xffffff,a-H,cycle,-H)
     }
    }
   }
   if(len<9||cx< -461||cz>742||cz< -838||cx>180||!onPaving(cx+v*.87,cz-u*.87))continue;
   if(len>12&&!shinEdge&&!bridge&&onPaving(cx+v*2.88,cz-u*2.88)){
    // The graphite strip beside Kishimoto turns towards the side streets
    // before reaching either kerb. Leave space for the angled returns below.
    const kishimoto=abs(cx+211.68)<.1&&abs(cz-180.66)<.1;
    const nyk=abs(cx+208.645)<.1&&abs(cz-59.435)<.1;
    const trim=kishimoto?4.2:0,bands=Math.round((len-2*trim)/4.8),dist=(len-2*trim)/bands;
    for(let m=0;m<bands;m++){
     const t=trim+(m+.5)*dist,ix=x+u*t+v*2.57,iz=z+v*t-u*2.57;
     if(onPaving(ix,iz))inst(q,ix,.155,iz,dist,.307,1,0xffffff,a,kishimoto||nyk?slate:tactile,-H)
    }
   }
   const n=max(1,floor(len/(abs(cx+106)<20?10:15)));
   for(let k=0;k<n;k++){
    const t=len*(k+.5)/n;
    let px=x+u*t+v*1.07,pz=z+v*t-u*1.07;
    if(!onPaving(px,pz)||!safe(px,pz))continue;
    planted.push({x:px,z:pz});
    // Keep this curb slot and the seeded sequence. Under the viaduct
    // the lamps hang from beams and tall planting cannot clear the deck.
    // The north block of Naka-dori has its own kerb, lamps and canopy.
    const shinRow=px> -97.2&&px< -95&&pz> -171&&pz< -70;
    const d3Landing=hypot(px+204.84,pz+167.58)<.6;
    if(bridge||shinRow||d3Landing||hypot(px+364.22,pz+399.73)<.5||underRail(px,pz,pz>636&&pz<655?8.6:5.2)){
     if(k%4!==3){rand();kit.reserveTree(rand()<.53)}
     continue
    }
    if(k%4===3){
     // Leave the three bays of the Japan Industrial Club unobstructed.
     if(hypot(px+29.4,pz+189.9)<.8){px+=9.15;pz+=.205}
     // The stone approach has a young tree and its own curb beds.
     // Shift this pole to the next clear bay to the west.
     if(hypot(px+320.92,pz+575.42)<.6){px-=10.25;pz+=.49}
     lamp(px,pz,a,planted.length);block(px,pz,.23,.23);
    }else{
     // Keep the original planting slot reserved, but move the foreground tree
     // half a bay along the curb so the Hoshinoya camera can see the entrance.
     // Place the street tree beside the police box, clear of its entry bay.
     if(hypot(px+233.73,pz+184.59)<.41)pz-=5.57;
     if(hypot(px+105.26,pz+651.14)<.6){px+=5.17;pz-=.60}
     // Align street trees with the piers, keeping both the driveway and
     // the walk-up view to the two entrances clear on 3rd Street.
     // The south-west garage exit now occupies the old planter position.
     if(hypot(px+144.89,pz-234.29)<.55){px=-163.83;pz+=.35}
     if(hypot(px+145.84,pz-247.4)<.55){px=-149.42;pz-=.073}
     if(hypot(px+163.55,pz-247.04)<.55){px=-169.88;pz-=.128}
     if(hypot(px+30.63,pz+175.68)<.62){px-=9.13;pz-=.207}
     if(hypot(px+440.332,pz+692.309)<.55){px=-451.1;pz=-690.8}
     if(hypot(px+424.187,pz+694.669)<.55){px=-420.2;pz=-695.45}
     if(hypot(px+304.34,pz+576.22)<.6){px+=7.62;pz-=.37}
     // Same curb and spacing; move the crown away from the line of
     // sight from the station-side crossing to the Oazo entrance.
     if(hypot(px-125.04,pz+200.20)<.45){px=129.3;pz=-204.2}
     // Keep the opposite curb ramp clear as well.
     if(hypot(px+233.59,pz+168.48)<.55)pz=-162.37;
     const southRow=px< -246&&px> -380&&abs(pz+371.6)<1;
     tree(px,pz,.145,(.81+rand()*.21)*(southRow?1.44+.17*cos(px):1));
     if(rand()<.53){
      planter(px,pz,3.38,1.26,a);
      if(abs(px+108)<45||planted.length%9===0)verge(px,pz,a,2.89);
      for(let r=-1;r<=1;r++)bush(px+r*u,pz+r*v,1.24,.88,a,r%2)
     }
    }
   }
  }
 }
 // Lead to the surviving bars across 2nd and 3rd, never to the median.
 // Align each last bend to the actual PLATEAU kerb and centre of the paint.
 function landing(points,material=tactile){
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[a,b]=points[j];
   inst(q,(x+a)/2,.157+j*.001,(z+b)/2,hypot(a-x,b-z)+.025,.307,1,0xffffff,atan2(z-b,a-x),material,-H)
  }
 }
 landing([[-207.32,109.51],[-204.44,111.24]],slate);
 landing([[-202.69,111.29],[-202.75,113.73]],slate);
 landing([[-207.93,133.63],[-207.86,130.82],[-204.80,125.59]],slate);
 landing([[-202.97,125.65],[-202.91,123.18]],slate);
 landing([[-210.30,227.82],[-210.37,230.78],[-208.65,232.51],[-208.71,233.95]],slate);
 landing([[-210.77,247.00],[-209.19,246.70],[-209.13,245.14]]);
 for(const [x,z] of [[-202.91,123.37],[-208.71,233.79]]){
  for(let k=-2;k<=2;k++)inst(q,x+.307*k,.162,z+.008*k,.305,.307,1,0xffffff,-.026,studs,-H)
 }
 // Short tactile branch across the landing to the D3 crossing.
 inst(q,-204.5,.157,-169.54,2.45,.307,1,0xffffff,0,tactile,-H);
 // Tie the paving and plant beds to the avenue at the corner of Naka-dori.
 for(const [x,z,a] of [[-112.94,190,-H],[-101.61,167,H],[-113.17,158,-H]]){
  if(onPaving(x,z)&&safe(x,z)){
   planted.push({x,z});tree(x,z,.145,.98);planter(x,z,4.14,1.29,a);
   for(let k=-2;k<=2;k++)bush(x,z+k*.8,1.25,.81,a,k%2);
   verge(x,z,a,3.54)
  }
 }
 for(const [i,[x,z]] of [[-115.91,135.8],[-115.95,139.13],[-116.04,225.52],[-98.09,162],[-98.15,165.44]].entries()){
  if(onPaving(x,z)&&!inside(x,z,1.14))café(x,z,i)
 }
 // Gyoko-dori pedestrian median, station forecourt and the Otemachi grove.
 for(let s of [-1,1]){
  for(let i=0;i<13;i++){
   const x=-198+i*14.7,z=-32+s*10.9+(x+100)*.015;
   if(onRoad(x,z))continue;
   tree(x,z,.15,.93);if(i%3===1)bench(x+5,z,s<0?0:PI);
   planter(x,z,6.7,2,0,.08,.36);verge(x,z,0,5.96);
   for(let j=-2;j<=2;j++)bush(x+j*1.18,z,1.61,.94,0,j%2)
  }
  // Frame the central carriage porch with two lawns. No benches or
  // planted islands on the central walking axis or in front of the JR door.
  // Reference https://media.jreast.co.jp/articles/1151
  const mid=-9+s*17.6;
  for(let i=0;i<6;i++){
   const x=37+i*11,z=s>0?11.6:-48;
   rect(x,mid,10.999,7.4,grassMat,.061);
   if(!onRoad(x,z)&&!inside(x,z)){
    tree(x,z,.148,1.05);bench(x+3,z,s<0?0:PI)
   }
  }
  for(const dz of [-3.77,3.77])stripe(64.5,mid+dz,66,.14,0,0xb5b1a7,.068);
  for(const x of [31.5,97.5])stripe(x,mid,.16,7.66,0,0xb5b1a7,.068);
 }
 grove(scene,kit,bench);
 masakado(scene,block);
 // Mature trees frame the recessed arcade while the central approach
 // from both sides of the street stays clear.
 tree(-40.91,-190.28,.145,1.13);
 tree(-17.39,-189.95,.145,1.18);
 const forest=signMat(640,156,(c,w,h)=>{
  c.fillStyle='#3e463f';c.fillRect(0,0,w,h);c.fillStyle='#f1e9cc';c.textAlign='center';
  c.font='58px serif';c.fillText('大 手 町 の 森',320,69);c.font='32px Georgia';c.fillText('OTEMACHI FOREST',320,126)
 });
 box(-80,.061,-412,7.36,.182,.58,0x44423f);
 box(-80,1.01,-412,7.26,1.72,.5,0x525754);sign(-80,1.01,-411.73,6.97,1.61,0,forest);block(-80,-412,7.36,.58);
 // Retire the four generic overhead boards with unverified destinations.
 roadSigns(kit);
 // Tokyo International Forum plaza. Keep the main axis and crosswalks clear.
 for(const [x,z] of [[107,431],[108,443],[107,455],[106,467],[104,477],[115,431],[116,443],[115,455],[93,501],[88,513],[85,524],[82,535],[76,556],[73,570],[70,582],[66,601],[66,614]]){
  if(!inside(x,z,.4)){tree(x,z,.13,1.19);if(z%2&&!inside(x,z+2.6,.4))bench(x,z+2.6,H)}
 }
 yurakuchoStreets(kit,stripe);
 // Additional crowns beyond the tactile paving. Keep the central opening
 // clear of branches and keep the original seeded positions elsewhere.
 for(const [x,size] of [[-258,1.23],[-270,1.47],[-283,1.29],[-302,1.42],[-314,1.11],[-331,1.46],[-348,1.14],[-367,1.41]])
  tree(x,-366.7,.145,size);
 // Shorter trees in the planted islands, away from both crossing ramps.
 // Use the existing summer crowns. Draw this row after the seeded streets.
 for(const [x,z] of [[-220.4,-136],[-220.5,-124],[-220.5,-112],[-221.4,-100],[-222.05,-88]]){
  tree(x,z,.145,.91);
  for(let k=-4;k<=4;k++)bush(x,z+k*1.07,1.01,.49,H,k%2)
 }
 for(const [x,z] of [[-204.8,-157.5],[-204.7,-142.6],[-204.68,-126.8],[-204.67,-109.55],[-204.66,-94.5]]){
  tree(x,z,.145,1.14);
  for(let k=-3;k<=3;k++)bush(x,z+k*1.05,1.14,.79,H,k%2)
 }
 // Low clipped planting follows the avenue side of the stone pavement.
 // Keep breaks for the existing trees and for both crossing approaches.
 for(const [a,b] of [[129.8,135.7],[140.2,152.8],[208.6,221.2],[225.7,231.4]]){
  const z=(a+b)/2,x=-209.32-(z-129.37)*.02515;
  planter(x,z,b-a,1.09,-H-.025,.14,.12);
  for(let p=a+.4;p<b;p+=.69)bush(x-(p-z)*.02515,p,1,.52,-H,0);
  block(x,z,1.09+(b-a)*.02515,b-a)
 }
 for(const [x,z] of [[-208.55,128.24],[-211.69,232.21]])
  inst(q,x,.156,z,.78,.78,1,0xffffff,0,cover,-H);
 // Site poles last, after the furniture and actual tree positions are known.
 for(const {arm,x,z,u,v,radius,ang,ox,oz,tx,tz,width=3.66} of signalSites(zebras,kit.obstacles)){
   const stop=width/2+1.55;
   stripe(x+u*stop-v*radius*.47,z+v*stop+u*radius*.47,radius*.88,.32,ang);
   signal({ox,oz,tx,tz,u,v,ang});
   block(ox,oz,.19,.19);
   if(arm==='wadakuraD3'&&v<0){
    // Two separate light standards and the high lamp seen above the signal.
    box(ox,8.14,oz,.128,3.84,.128,0x8a9297);
    box(ox-1.37,9.99,oz,2.89,.103,.108,0x778186);
    box(ox-2.79,10.04,oz,.79,.16,.51,0x84898d);
    pole(ox+.61,oz-1.51,5.93,.115,0x343b40);
    box(ox+.61,5.81,oz-1.51,.167,.39,.159,0x3f4344);
    block(ox+.61,oz-1.51,.126,.126)
   }
   // A sign carries a second, outward-facing print on its reverse.
   const name=street(x,z);
   if(name){
    const label=plate(...name);
    for(const side of [-1,1])sign(ox+1.49*v+.027*side*u,5.48,oz-u*1.49+.027*side*v,2.4,.68,side===1?ang:ang+PI,label)
   }
 }
 if(baked)for(const {p,h,far} of buildings){
  if(far||h<28)continue;
  const X=p.map(t=>t[0]),Z=p.map(t=>t[1]),a=min(...X),b=max(...X),c=min(...Z),d=max(...Z);
  const shadow=cast((a+b)/2,(c+d)/2,(b-a)*.96,(d-c)*.96,min(42,h*.48));
  cutGround(shadow.geometry,groundWells)
 }
}
