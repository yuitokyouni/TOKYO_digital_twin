import {makeCar,makePerson,gait} from '../world/models.js';
import {onRoad,onPaving,sidewalks,inside,spawn} from '../world/realLayout.js';

const {abs,min,max,hypot,sin,cos,atan2,sqrt}=Math;
const near2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const wrap=(s,len)=>(s%len+len)%len;
const palette=[0xe8e9ea,0x5c6a79,0x394f6e,0x9a3732,0xbdbdb9,0x233a51,0x23262d,0xffffff];

// Left-hand lanes picked on the PLATEAU road polygons. These are simulated
// circuits, not lane regulations. The final value denotes the stop-line
// distance before a crossing. The inside loops make left turns, and the
// outside loop runs in the opposite direction beyond the central reserves.
const circuits=[
 [9,[
  [-215,-568,14],[-213,-518],[-218,-451],[-217,-392,14],
  [-95,-391,11],[17,-390,16],[13,-461],[10,-523],[8,-579,15]
 ]],
 [12,[
  [-215,-379,14],[-214,-271],[-213,-184,12],[-212,-124],[-214,-59,14],
  [-103,-57,11],[4,-55,12],[6,-116],[7,-180,14],[9,-376,18],[-96,-378,11]
 ]],
 // Keep both centreline bends, but do not make north/south traffic
 // brake for side-street crossings at Marunouchi 2nd or 3rd.
 [14,[
  [-214,-6,14],[-215,44],[-218,119],[-220,239],[-225,385,19],
  [-110,387,11],[-3,388,14],[-2,243,12],[0,121,12],[3,57],[2,-3,14],[-105,-5,11]
 ]],
 [9,[
  [-228,522,12],[-232,636,12],[-116,638,11],[-9,640,12],
  [-7,526,12],[-116,524,10]
 ]],
 [28,[
  [-238,399,19],[-235,240],[-232,119],
  [-229,-9,14],[-229,-55,14],[-226,-185,12],[-229,-386,20],
  [-231,-450],[-226,-520],[-228,-574,19],[15,-585,18],[20,-511],
  [26,-416],[21,-385,20],[16,-343],[15,-181,15],[13,-114],[11,-51,14],
  [9,-5,14],[11,64],[6,119,13],[5,243,12],[3,403,20],
  [-111,401,11]
 ]]
];

// Round each bend with a quadratic Bézier and then resample by arc length,
// so a car neither changes speed nor jumps orientation at a polygon vertex.
function circuit(vertices) {
 const pts=[],stops=[];
 let L=0;
 function add(x,z) {
  const p=pts[pts.length-1];
  if(p)L+=hypot(p.x-x,p.z-z);
  pts.push({x,z,d:L});
 }
 for(let i=0;i<vertices.length;i++) {
  const [x,z,stop]=vertices[i], [ax,az]=vertices[(i+vertices.length-1)%vertices.length];
  const [bx,bz]=vertices[(i+1)%vertices.length];
  const s=hypot(x-ax,z-az),e=hypot(bx-x,bz-z);
  const cut=min(10.5,s*.4,e*.4);
  const dx=(x-ax)/s,dz=(z-az)/s,ux=(bx-x)/e,uz=(bz-z)/e;
  const turn=dx*ux+dz*uz<.85;
  for(let k=0;k<=14;k++) {
   const t=k/14,u=1-t;
   add(x+cut*(ux*t*t-dx*u*u),z+cut*(uz*t*t-dz*u*u));
   if(!k&&stop)stops.push({s:L+cut-stop,ns:abs(dz)>abs(dx),turn});
  }
 }
 L+=hypot(pts.at(-1).x-pts[0].x,pts.at(-1).z-pts[0].z);
 pts.push({...pts[0],d:L});
 for(const e of stops)e.s=wrap(e.s,L);
 stops.sort((a,b)=>a.s-b.s);
 function point(d,out) {
  d=wrap(d,L);
  let a=0,b=pts.length-1;
  while(b-a>1){const mid=(a+b)>>1;if(pts[mid].d<=d)a=mid;else b=mid}
  const p=pts[a],q=pts[b],t=(d-p.d)/(q.d-p.d);
  out.x=p.x+(q.x-p.x)*t;out.z=p.z+(q.z-p.z)*t;
 }
 const before={},after={};
 function sample(d,out,offset=0) {
  point(d,out);point(d-1.3,before);point(d+1.3,after);
  const dx=after.x-before.x,dz=after.z-before.z,len=hypot(dx,dz);
  out.fx=dx/len;out.fz=dz/len;out.yaw=atan2(out.fx,-out.fz);
  out.x+=offset*out.fz;out.z-=offset*out.fx;
  return out;
 }
 return {sample,L,stops};
}

// Test both local axes of each car. This also works on the curved approaches.
function overlap(a,b) {
 const dx=b.x-a.x,dz=b.z-a.z;
 if(dx*dx+dz*dz>30)return false;
 const p=abs(a.fx*b.fx+a.fz*b.fz),q=abs(a.fx*b.fz-a.fz*b.fx);
 const hl=2.4*(1+p)+1.06*q,hw=1.06*(1+p)+2.4*q;
 return abs(dx*a.fx+dz*a.fz)<hl&&abs(dx*a.fz-dz*a.fx)<hw&&
        abs(dx*b.fx+dz*b.fz)<hl&&abs(dx*b.fz-dz*b.fx)<hw;
}

// Find straight sections inside each surveyed sidewalk. Exclude doorways,
// buildings and street furniture before assigning a walking route.
function walkingRoutes(obstacles) {
 const paths=[];
 for(const {p} of sidewalks) {
  if(!p || p.length<3)continue;
  let area=0;
  for(let j=0;j<p.length;j++) {
   const [x,z]=p[j],[a,b]=p[(j+1)%p.length];
   area+=x*b-z*a;
  }
  const dir=area<0?-1:1;
  for(let j=0;j<p.length;j++) {
   const [x,z]=p[j],[a,b]=p[(j+1)%p.length];
   const length=hypot(a-x,b-z);
   if(length<15)continue;
   const dx=(a-x)/length,dz=(b-z)/length;
   // Allow for the row of street trees and planters near a curb.
   const setback=onRoad((x+a)*.5+dz*dir*.35,(z+b)*.5-dx*dir*.35)?2.89:1.52;
   const px=x-dz*dir*setback,pz=z+dx*dir*setback;
   const close=obstacles.filter(o=>abs(o.x-(x+a)*.5)<o.w+abs(x-a)*.5+setback+.8&&
                                   abs(o.z-(z+b)*.5)<o.d+abs(z-b)*.5+setback+.8);
   let start=null;
   for(let s=1.5;s<length;s+=1) {
    const u=px+s*dx,v=pz+s*dz;
    const clear=s<length-1.5&&onPaving(u,v)&&!inside(u,v)&&!onRoad(u,v)&&
      !close.some(o=>abs(o.x-u)<o.w+.72&&abs(o.z-v)<o.d+.72);
    if(clear){if(start===null)start=s;continue}
    if(start!==null&&s-start>12) {
     const n=Math.ceil((s-start)/54),len=(s-start-1)/n;
     for(let k=0;k<n;k++) {
      const q=start+k*len;
      paths.push({x:px+q*dx,z:pz+q*dz,dx,dz,len});
     }
    }
    start=null;
   }
  }
 }
 return paths;
}

function walkers(scene,obstacles,count=32) {
 const paths=walkingRoutes(obstacles),people=[];
 let seed=497;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<min(paths.length,count);i++) {
  const model=makePerson(1+i%7);
  model.visible=false;scene.add(model);
  people.push({model,path:null,step:random()*6.28,speed:1.13+random()*.56});
 }
 // Retain walkers through a wider exit radius. Reassign a body only after it
 // leaves view, so a change in nearest-neighbour rank cannot swap two people.
 let last={x:Infinity,z:Infinity};
 function assign(actor) {
  if(near2(last,actor)<6**2)return;
  last.x=actor.x;last.z=actor.z;
  for(const b of people)if(b.path&&near2(b,actor)>115**2) {
   b.path.used=false;b.path=null;b.model.visible=false;
  }
  const available=[];
  for(const p of paths)if(!p.used) {
   const d=(p.x+p.dx*p.len*.5-actor.x)**2+(p.z+p.dz*p.len*.5-actor.z)**2;
   if(d<98**2)available.push({p,d});
  }
  available.sort((a,b)=>b.d-a.d);
  for(const b of people)if(!b.path&&available.length) {
   const p=b.path=available.pop().p;p.used=true;
   b.dir=random()>.5?1:-1;b.wait=0;b.u=random()*p.len;
   b.heading=atan2(p.dx*b.dir,-p.dz*b.dir);
  }
 }
 function update(dt,actor) {
  assign(actor);
  for(const b of people) {
   const p=b.path;
   if(!p)continue;
   if(b.wait>0)b.wait-=dt;
   else {
    b.u+=dt*b.speed*b.dir;
    if(b.u>p.len||b.u<0){b.u=max(0,min(p.len,b.u));b.dir=-b.dir;b.wait=.5+random()*1.2}
   }
   b.x=p.x+b.u*p.dx;b.z=p.z+b.u*p.dz;
   const dist2=near2(b,actor),m=b.model,walking=b.wait<=0;
   m.visible=dist2<(m.visible?108:99)**2;
   if(!m.visible)continue;
   const yaw=atan2(b.dir*p.dx,-b.dir*p.dz);
   b.heading+=atan2(sin(yaw-b.heading),cos(yaw-b.heading))*min(dt*7,1);
   m.position.set(b.x,.15,b.z);m.rotation.y=-b.heading;
   if(walking)b.step+=dt*b.speed*4.78;
   gait(m,b.step,walking?1:0,sqrt(dist2));
  }
 }
 return {people,update};
}

export function traffic(scene,obstacles=[],{trafficScale=1,pedestrians=32}={}) {
 const cars=[],foot=walkers(scene,obstacles,pedestrians),start={...spawn};
 function place(car,d) {
  const {rt}=car,test={};
  for(let i=0;i<160;i++) {
   const s=wrap(d+i*17.12,rt.L);
   if(rt.stops.some(e=>wrap(s-e.s+5,rt.L)<(e.turn?29:21)))continue;
   rt.sample(s,test);
   if(near2(start,test)<144||cars.some(c=>c!==car&&near2(test,c)<96))continue;
   car.d=s;car.shift=car.aim=car.wait=car.speed=0;
   rt.sample(s,car);
   return true;
  }
  return false;
 }
 for(const [count,points] of circuits) {
  const n=Math.max(1,Math.round(count*trafficScale)),rt=circuit(points);
  for(let i=0;i<n;i++) {
   const id=cars.length,taxi=id%4===1;
   const b={id,rt,maxSpeed:8.35+(id*1.179)%2.9};
   if(!place(b,(i+.2+(id*.771%1)*.6)*rt.L/n))continue;
   const m=b.model=taxi?makeCar(undefined,'taxi',id%8===1?'go':'km'):makeCar(palette[id%palette.length],'sedan');
   m.traverse(o=>o.castShadow=false);
   b.speed=3.8;scene.add(m);cars.push(b);
  }
 }
 function clear(x,z) {
  start.x=x;start.z=z;
  for(const b of cars)if(near2(b,start)<9.1**2)place(b,b.d+b.rt.L*.43);
 }
 const candidate={},ahead={},player={x:0,z:0};
 let parked=0;
 function paved(q) {
  return onRoad(q.x,q.z)&&onRoad(q.x+q.fz,q.z-q.fx)&&onRoad(q.x-q.fz,q.z+q.fx)&&!inside(q.x,q.z);
 }
 // Overtake a stationary player only where a parallel path fits within the
 // actual road polygon. No sidestepping through median strips or sidewalks.
 function passingLane(b) {
  for(const lane of [2.82,-2.82,3.7,-3.7,4.6,-4.6,5.3,-5.3]) {
   let ok=true;
   for(let s=0;s<=19&&ok;s+=1.5) {
    b.rt.sample(b.d+s,ahead,lane);
    if(!paved(ahead)||overlap(ahead,player))ok=false;
    // Also leave enough lateral clearance for the following-distance rule.
    const dx=player.x-ahead.x,dz=player.z-ahead.z;
    if(abs(dx*ahead.fx+dz*ahead.fz)<7&&
      abs(dx*ahead.fz-dz*ahead.fx)<2.32+1.45*abs(player.fx*ahead.fz-player.fz*ahead.fx))ok=false;
   }
   if(ok)return lane;
  }
  return 0;
 }
 function tick(dt,time,actor,hero,driving) {
  if(hero){
   parked=near2(player,hero)<(.28*dt)**2?parked+dt:0;
   player.x=hero.x;player.z=hero.z;
   player.fx=sin(hero.yaw||0);player.fz=-cos(hero.yaw||0);
  }else parked=0;
  for(const b of cars) {
   const {rt}=b;
   let next=0;
   while(next<rt.stops.length&&rt.stops[next].s<=b.d)next++;
   const e=rt.stops[next%rt.stops.length],gap=wrap(e.s-b.d,rt.L);
   const prev=rt.stops[(next+rt.stops.length-1)%rt.stops.length];
   const turning=prev.turn&&wrap(b.d-prev.s,rt.L)<29;
   const phase=(time+(e.ns?0:9.5))%19;
   const amber=phase<9.5&&gap<b.speed*b.speed/9+.38*b.speed;
   let limit=phase<8||amber?Infinity:max(0,gap-.08);
   let target=turning?5.25:min(b.maxSpeed,e.turn?5.5+.18*gap:Infinity);
   // A lead vehicle is identified by arc distance, including around bends.
   for(const other of cars)if(b!==other&&rt===other.rt) {
    const dist=wrap(other.d-b.d,rt.L);
    if(dist<31) {
     const free=max(0,dist-6.25);
     limit=min(limit,free);
     target=min(target,free*.82+other.speed*.4);
    }
   }
   const dx=player.x-b.x,dz=player.z-b.z;
   const front=dx*b.fx+dz*b.fz;
   const span=2.28+1.45*abs(player.fx*b.fz-player.fz*b.fx);
   const blocked=!!hero&&front>0&&front<26&&abs(dx*b.fz-dz*b.fx)<span;
   if(blocked)limit=min(limit,max(0,front-6));
   if(!driving) {
    const x=actor.x-b.x,z=actor.z-b.z,along=x*b.fx+z*b.fz;
    if(along>0&&abs(x*b.fz-z*b.fx)<1.6)limit=min(limit,max(0,along-3.44));
   }
   if(front< -6||front>27||parked===0)b.aim=0;
   b.wait=blocked&&!b.aim&&b.speed<.35&&parked>1?b.wait+dt:0;
   if(b.wait>1&&front<9) {
    b.aim=passingLane(b);b.wait=0;
   }
   const rate=dt*1.85;
   const shift=b.shift+max(-rate,min(rate,b.aim-b.shift));
   target=min(target,sqrt(8*limit),limit*2.3);
   const v=max(0,b.speed+min(dt*2.7,max(-dt*6,target-b.speed)));
   let ds=min(limit,dt*v);
   if(ds>0||shift!==b.shift) {
    rt.sample(b.d+ds,candidate,shift);
    let safe=(!hero||!overlap(candidate,player))&&(driving||near2(candidate,actor)>2.9**2);
    if(safe&&shift!==0&&!paved(candidate)) {safe=false;b.aim=0}
    if(safe)for(const c of cars) {
     if(c!==b&&near2(candidate,c)<30&&overlap(candidate,c)){safe=false;break}
    }
    if(!safe)ds=0;
    else {
     b.d=wrap(b.d+ds,rt.L);b.shift=shift;
     b.x=candidate.x;b.z=candidate.z;b.fx=candidate.fx;b.fz=candidate.fz;b.yaw=candidate.yaw;
    }
   }
   b.braking=target<b.speed-.12||ds<.001;
   b.speed=ds/dt;
  }
 }
 function update(dt,time,actor,hero,driving) {
  const n=max(1,Math.ceil(dt/.05));
  for(let i=0;dt>0&&i<n;i++)tick(dt/n,time-(n-i-1)*dt/n,actor,hero,driving);
  for(const b of cars) {
   const m=b.model;
   m.visible=near2(b,actor)<(m.visible?171:161)**2;
   if(!m.visible)continue;
   m.position.set(b.x,.021,b.z);m.rotation.y=-b.yaw;
   m.userData.brake.emissiveIntensity=b.braking?2.28:.39;
   for(const w of m.userData.wheels)w.rotation.x-=dt*b.speed/(m.userData.taxi?.312:.35);
  }
  foot.update(dt,actor);
 }
 return {cars,update,clear,peds:foot.people};
}
