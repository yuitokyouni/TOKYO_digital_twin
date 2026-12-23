import {makeCar,makePerson,gait} from '../world/models.js';

const {abs,min,max,sin,cos,atan2,PI,sqrt,hypot}=Math;
const TAU=2*PI,STOP=18.4,CUT=11.35;
const near2=(a,b)=> (a.x-b.x)**2+(a.z-b.z)**2;
const wrap=(d,L)=>(d%L+L)%L;
const palette=[0xeceeea,0x596570,0x7096b7,0x942c27,0xc9c9c5,0x233a51,0x23262d,0xffffff];
const networks=[
 // W, N, E, S, turn direction (+ right, - left), distance to centre line, count.
 [-180,-180,  90,450, 1,2.26,10],
 [-180,   0, -90,180,-1,6.73, 3],
 [-180, 180,   0,450,-1,6.73, 5],
 [-180, -90,  90,  0,-1,6.73, 4],
 [ -90,-180,   0,270, 1,2.26, 6],
 [ -90, -90, 180, 90,-1,2.26, 5],
 [ -90,   0,  90,360,-1,6.73, 7],
 [ -90, 270, 180,540, 1,2.26, 7],
 [   0,-180, 180,  0, 1,2.26, 5],
 [   0, -90,  90,270,-1,2.26, 6],
 [   0, 360, 180,540,-1,6.73, 4],
 [  90, 270, 180,450,-1,2.26, 4],
 [  90,   0, 180, 90,-1,6.73, 3]
];
function circuit(x,z,u,v,turn,lane,junctions){
 const vertices=[[x,z],[u,z],[u,v],[x,v]],pieces=[],stops=[];
 if(turn<0)vertices.reverse();
 const radius=CUT+turn*lane;
 let L=0;
 for(let k=0;k<4;k++){
  const [ax,az]=vertices[k],[bx,bz]=vertices[(k+1)%4];
  const len=hypot(bx-ax,bz-az),dx=(bx-ax)/len,dz=(bz-az)/len;
  const X=ax+dx*CUT+dz*lane,Z=az+dz*CUT-dx*lane;
  const end=L+len-2*CUT, arc=PI/2*radius;
  pieces.push({s:L,end,X,Z,dx,dz});
  for(let j=90;j<=len;j+=90){
   const xi=ax+j*dx,zi=az+j*dz;
   // No signals at the missing intersections on the edge of the gardens.
   if(xi===-180&&[90,270,360].includes(zi))continue;
   const id=xi+','+zi;
   if(!junctions.has(id))junctions.set(id,[]);
   const junction=junctions.get(id);
   const s=L+j-CUT-STOP;
   const exit=s+STOP+(j===len?CUT+arc:3*CUT)+5;
   const event={s,exit,id,x:xi,z:zi,ns:dx===0,curve:j===len,turn:turn,lane,conflicts:new Set(),movement:dx+','+dz+','+lane+','+(j===len?turn:0)};
   stops.push(event);junction.push(event)
  }
  pieces.push({s:end,end:end+arc,X:bx-dx*CUT-dz*CUT*turn,Z:bz-dz*CUT+dx*CUT*turn,dx,dz,arc:true});
  L=end+arc;
 }
 function sample(distance,out){
  const d=wrap(distance,L);
  let i=0;while(i<7&&pieces[i].end<=d)i++;
  const p=pieces[i],s=d-p.s;
  if(!p.arc){
   out.x=p.X+p.dx*s;out.z=p.Z+p.dz*s;out.fx=p.dx;out.fz=p.dz;
  }else{
   const a=s*turn/radius,c=cos(a),r=sin(a);
   out.fx=p.dx*c-p.dz*r;out.fz=p.dz*c+p.dx*r;
   out.x=p.X+out.fz*turn*radius;out.z=p.Z-out.fx*turn*radius;
  }
  out.yaw=atan2(out.fx,-out.fz);return out
 }
 for(const e of stops){
   e.path=[];
   for(let d=e.s;d<e.exit;d+=1.35)e.path.push(sample(d,{}))
 }
 return {sample,L,stops}
}
function conflicts(junctions){
 // Reserve a crossing only against paths whose swept lanes overlap.
 for(const list of junctions.values()){
  for(let i=0;i<list.length;i++)for(let k=0;k<i;k++){
   const a=list[i],b=list[k];
   if(a.movement===b.movement)continue;
   if(a.path.some(p=>b.path.some(q=>near2(p,q)<3.41**2))){
     a.conflicts.add(b);b.conflicts.add(a)
   }
  }
 }
}
function setLocation(car,d){
 const {rt}=car;
 car.d=wrap(d,rt.L);rt.sample(car.d,car);
 car.next=rt.stops.findIndex(e=>e.s>car.d);if(car.next===-1)car.next=0;
 car.inside=null;car.speed=0;car.shift=0;car.bypass=0;
}
function lightAllows(e,time,b){
 const phase=(time+(e.ns?0:9.5))%19;
 return phase<8||(phase<9.5&&b.speed>3&&b.gap<b.speed*b.speed/9+.48*b.speed)
}
// Tight fallback for sudden events near the player's car. SAT for two
// oriented boxes. Each vehicle's local axes are forward and left.
function overlap(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 if(dx*dx+dz*dz>30)return false;
 const p=abs(a.fx*b.fx+a.fz*b.fz),q=abs(a.fx*b.fz-a.fz*b.fx);
 const hl=2.4*(1+p)+1.09*q,hw=1.09*(1+p)+2.4*q;
 return abs(dx*a.fx+dz*a.fz)<hl&&abs(dx*a.fz-dz*a.fx)<hw&&
        abs(dx*b.fx+dz*b.fz)<hl&&abs(dx*b.fz-dz*b.fx)<hw
}
function sidewalks(scene,obstacles){
 const paths=[],people=[];
 // Cut each sidewalk at the doors, entrance pavilions and street furniture.
 function path(x,z,dx,dz,len){
  const axis=dx?'x':'z',perp=dx?'z':'x';
  const x0=dx?x:z,z0=dx?z:x;
  const spans=[];
  for(const o of obstacles){
   if(abs(o[perp]-z0)>(dx?o.d:o.w)+.67)continue;
   const r=(dx?o.w:o.d)+.67,offset=o[axis]-x0;
   if(offset+r>=0&&offset-r<=len)spans.push([offset-r,offset+r])
  }
  const add=(a,b)=>{if(b-a>12)paths.push({x:x+a*dx,z:z+a*dz,dx,dz,len:b-a})};
  let along=0;
  spans.sort((a,b)=>a[0]-b[0]);
  for(let [l,h] of spans){add(along,l);along=max(along,h)}
  add(along,len)
 }
 for(let x=-135;x<=135;x+=90)for(let z=-135;z<=495;z+=90){
  if(x===-135&&z>0)continue;
  if(x===135&&(z===135||z===225)){
    path(103.75,z-35,0,1,70);
    path(118,z-35,0,1,70);
    continue;
  }
  for(let side of [-1,1]){
    path(x+side*31.25,z-30,0,1,60);
    path(x-30,z+side*31.25,1,0,60);
  }
 }
 let rnd=5364;
 const random=()=>((rnd=Math.imul(rnd,1664525)+1013904223>>>0)/4294967296);
 for(let i=paths.length-1;i>0;i--){const j=(random()*(i+1))|0;[paths[j],paths[i]]=[paths[i],paths[j]]}
 for(let i=0;i<min(103,paths.length);i++){
  const p=paths[i],model=makePerson(1+i%7),dir=i%2?1:-1;
  model.visible=false;scene.add(model);
  people.push({...p,model,dir,u:random()*p.len,speed:1.09+random()*.68,heading:atan2(dir*p.dx,-dir*p.dz),step:random()*TAU,wait:0})
 }
 function update(dt,actor,driving){
  for(const b of people){
   if(b.wait>0)b.wait-=dt;
   else{
    b.u+=dt*b.speed*b.dir;
    if(b.u>b.len||b.u<0){b.u=max(0,min(b.len,b.u));b.dir=-b.dir;b.wait=.38+random()*1.46}
   }
   const x=b.x+b.u*b.dx,z=b.z+b.u*b.dz,m=b.model;
   const dist2=(x-actor.x)**2+(z-actor.z)**2;
   m.visible=dist2<90*90;if(!m.visible)continue;
   const yaw=atan2(b.dir*b.dx,-b.dir*b.dz);
   b.heading+=atan2(sin(yaw-b.heading),cos(yaw-b.heading))*min(dt*9,1);
   const shift=driving?0:max(0,1.07-sqrt(dist2)*.52);
   m.position.set(x+b.dz*shift,.15,z-b.dx*shift);m.rotation.y=-b.heading;
   if(b.wait<=0)b.step+=dt*b.speed*4.78;
   gait(m,b.step,b.wait>0?0:1,sqrt(dist2))
  }
 }
 return {people,update}
}

export function traffic(scene,obstacles=[]){
 const cars=[],junctions=new Map(),foot=sidewalks(scene,obstacles);
 const routes=networks.map(([x,z,u,v,turn,lane,n])=>({rt:circuit(x,z,u,v,turn,lane,junctions),n}));
 conflicts(junctions);
 const start={x:0,z:177.6};
 function relocate(b,from){
  const {rt}=b,p={};
  for(let i=0;i<350;i++){
    const d=wrap(from+i*19.81,rt.L);
    if(rt.stops.some(e=>wrap(d-e.s+4,rt.L)<e.exit-e.s+3))continue;
    rt.sample(d,p);
    if(near2(p,start)<144||cars.some(c=>c!==b&&near2(p,c)<9.3*9.3))continue;
    setLocation(b,d);return true
  }
  return false
 }
 for(const {rt,n} of routes)for(let i=0;i<n;i++){
  const id=cars.length,taxi=id%4===1;
  const model=makeCar(taxi?0x19202a:palette[id%palette.length],taxi?'taxi':'sedan');
  model.traverse(o=>o.castShadow=false);
  const b={id,model,rt,maxSpeed:8.1+(id*1.13)%3.1,stopped:false};
  if(!relocate(b,(i+.19+(id*.773%1)*.63)*rt.L/n))continue;
  b.speed=3.4;scene.add(model);cars.push(b)
 }
 function clear(x,z){
  start.x=x;start.z=z;
  for(let b of cars)if(near2(b,start)<9.1**2)relocate(b,b.d+b.rt.L*.44)
 }
 const humanCar={},candidate={},ahead={};
 let parked=0;
 function offset(b,d,shift,p){
   b.rt.sample(d,p);
   if(shift>0)shift*=1+.78*abs(p.fx*p.fz);
   p.x+=shift*p.fz;p.z-=shift*p.fx;
 }
 // Vehicles on a blocked lane ease into the adjacent lane, with the
 // same collision test as normal travel before committing each step.
 function avoidParked(b,hero,dt){
   const e=b.rt.stops[b.next];
   if(parked>3&&near2(b,hero)<26**2){
     const alt=e.lane<4?4.47:-4.47;
     let blocked=false,safe=true;
     for(let s=0;s<25;s+=2){
       offset(b,b.d+s,0,ahead);
       if(overlap(ahead,hero))blocked=true;
       offset(b,b.d+s,alt,ahead);
       if(overlap(ahead,hero))safe=false
     }
     if(blocked&&safe)b.bypass=alt;
   }
   if(parked===0||near2(b,hero)>30**2||near2(b,hero)>17**2&&b.shift*b.bypass>0&&
       (hero.x-b.x)*b.fx+(hero.z-b.z)*b.fz<0)b.bypass=0;
   const rate=dt*min(2.5,1.52+b.speed*.12);
   return b.shift+min(rate,max(-rate,b.bypass-b.shift))
 }
 function step(dt,time,actor,hero,driving){
  parked=near2(humanCar,hero)<(.25*dt)**2?parked+dt:0;
  humanCar.x=hero.x;humanCar.z=hero.z;humanCar.fx=sin(hero.yaw||0);humanCar.fz=-cos(hero.yaw||0);
  for(const b of cars){
   const rt=b.rt,e=rt.stops[b.next];
   const gap=b.gap=wrap(e.s-b.d,rt.L);
   if(b.inside&&wrap(b.d-b.inside.s,rt.L)>b.inside.exit-b.inside.s)b.inside=null;
   const approaching=gap<25;
   let available=!approaching||lightAllows(e,time,b);
   if(available&&approaching)for(const c of cars){
    if(!c.inside||c.inside.id!==e.id||e.movement===c.inside.movement)continue;
    if(e.conflicts.has(c.inside)||(parked>3&&near2(e,humanCar)<25**2)){
      available=false;break
    }
   }
   let limit=available?Infinity:max(0,gap-.04),desired=b.maxSpeed;
   if(b.inside?.curve)desired=b.inside.turn<0?5.44:7.65;
   if(approaching&&e.curve)desired=min(desired,5.4+.21*gap);
   const follow=(p,radius,headway)=>{
    const dx=p.x-b.x,dz=p.z-b.z;
    const forward=dx*b.fx+dz*b.fz;
    if(forward<=0||forward>27||abs(dx*b.fz-dz*b.fx)>radius)return;
    const left=forward-headway;
    limit=min(limit,max(0,left));
    desired=min(desired,max(0,left*1.07))
   };
   follow(humanCar,2.22+1.56*abs(humanCar.fx*b.fz-humanCar.fz*b.fx),5.72);if(!driving)follow(actor,1.52,3.35);
   for(const c of cars)if(c!==b&&abs(c.x-b.x)<27&&abs(c.z-b.z)<27&&c.fx*b.fx+c.fz*b.fz>.69)follow(c,2.22,5.66);
   desired=min(desired,sqrt(8*limit),limit*2.6);
   const v=b.speed+min(dt*2.83,max(-dt*6.1,desired-b.speed));
   let dist=min(limit,dt*v);
   const shift=avoidParked(b,humanCar,dt);
   if(dist>0||shift!==b.shift){
    offset(b,b.d+dist,shift,candidate);
    if(shift!==b.shift&&overlap(candidate,humanCar)){dist=0;offset(b,b.d,shift,candidate)}
    let sidestep=shift!==b.shift;
    if(sidestep&&cars.some(c=>c!==b&&overlap(candidate,c))){
      offset(b,b.d+dist,b.shift,candidate);sidestep=false
    }
    if(overlap(candidate,humanCar)||(!driving&&near2(candidate,actor)<2.78**2)||
       cars.some(c=>c!==b&&overlap(candidate,c)))dist=0;
    else if(sidestep)b.shift=shift;
   }
   if(available&&dist>0&&gap<=dist){
    b.inside=e;b.next=(b.next+1)%rt.stops.length
   }
   b.braking=desired<b.speed-.12||dist<=.001;
   b.speed=dist>0?dist/dt:0;
   b.d=wrap(b.d+dist,rt.L);offset(b,b.d,b.shift,b);
  }
 }
 function update(dt,time,actor,hero,driving){
   const n=max(1,Math.ceil(dt/.05));
   for(let i=0;dt>0&&i<n;i++)step(dt/n,time-(n-1-i)*dt/n,actor,hero,driving);
   for(let b of cars){
    const m=b.model;m.visible=near2(b,actor)<144*144;
    if(!m.visible)continue;
    m.position.set(b.x,.021,b.z);m.rotation.y=-b.yaw;
    m.userData.brake.emissiveIntensity=b.braking?2.28:.39;
    for(const w of m.userData.wheels)w.rotation.x-=dt*b.speed/.35
   }
   foot.update(dt,actor,driving)
 }
 return {cars,update,clear,peds:foot.people}
}
