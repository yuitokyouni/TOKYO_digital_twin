import * as T from '../lib/three.js';
import {streetObjects} from './streetObjects.js';
import {streets,buildings,links,inside,onRoad,onPaving,doors} from './realLayout.js';
const {PI,abs,hypot,sin,cos,atan2,floor,min,max}=Math, H=PI/2;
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
  g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;scene.add(o)
 }
 add(v,material,true);
 if(curb)add(walls,new T.MeshLambertMaterial({color:0x938a7c,side:T.DoubleSide}),false)
}
// The T junction at Marunouchi 3rd has a crossing over the side street
// only. Do not paint either half of Hibiya-dori up to the median.
export function crossableArm(node,dz){
 return node.next.length>=3 && !(hypot(node.x+219.2,node.z-239.2)<.5 && abs(dz)>.98)
}
export function realStreets(scene,kit){
 const {inst,box,block,pole,sign,signMat,tree,bush,shade,cast,way,baked,bulbs,pavement,cyl,q,plane,painted,repeatMap,noise,rand,grassMat}=kit;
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
 surface(scene,streets.filter(r=>r.kind==='M'),new T.MeshLambertMaterial({color:0x879276}),.132,7,true);
 const lot=repeatMap(pavement.clone(),1);lot.repeat.set(126,124);
 plane(lot,253,304,1002,960,-.015);
 const north=lot.clone();north.repeat.set(188,156);plane(north,-1,-800,1500,1248,-.015);
 // The two open stretches along the palace grounds have different shorelines.
 const water=painted(256,256,(c,w,h)=>{
  c.fillStyle='#416b72';c.fillRect(0,0,w,h);noise(c,19);
  for(let i=0;i<1800;i++){c.fillStyle=i%2?'#cae6e24a':'#38586360';c.fillRect(rand()*w,rand()*h,rand()*10,rand()*1.3)}
 });
 const w=repeatMap(water,16);w.repeat.x=2;plane(w,-480,-300,53,221,.013);
 box(-527,.31,-302,42,.62,226,0x597248);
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
 const white=0xe3e1d9, yellow=0xe6ac40, steel=0x46535a;
 const stripe=(x,z,l,d,a,col=white,y=.023)=>inst(q,x,y,z,l,d,1,col,a,undefined,-H);
 const nameCache=new Map();
 function plate(jp,en){
  if(!nameCache.has(jp))nameCache.set(jp,signMat(512,144,(c,w,h)=>{
   c.fillStyle='#fafafa';c.fillRect(0,0,w,h);c.fillStyle='#16477a';c.textAlign='center';c.font='bold 74px sans-serif';c.fillText(jp,256,79,490);c.font='bold 38px sans-serif';c.fillText(en,256,128,476)
  }));
  return nameCache.get(jp)
 }
 function street(x,z){
  if(z<-550)return ['大手町一丁目','Otemachi 1'];
  if(z<-365)return x<-305?['大手門','Otemon']:['大手町','Otemachi'];
  if(z<-100)return x<-100?['和田倉橋','Wadakurabashi']:['丸の内北口','Marunouchi North'];
  if(z<8)return x<-150?['和田倉門','Wadakuramon']:x<-70?['行幸通り','Gyoko-dori']:['東京駅丸の内口','Tokyo Sta.'];
  if(z<146)return x>0?['東京駅南口','Marunouchi South']:['丸の内二丁目','Marunouchi 2'];
  if(z<350)return x<-160?['二重橋前','Nijubashimae']:['丸の内仲通り','Marunouchi Naka-dori'];
  return x<-140?['馬場先門','Babasakimon']:['丸の内三丁目','Marunouchi 3']
 }
 // Lane paint follows the axis inferred from each carriageway. Stop before
 // intersections, including the separate arms of divided avenues.
 const crossings=[],lens=new T.CircleGeometry(.5,11);
 for(const {a,b,len} of links){
  if(len<17)continue;
  const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len,angle=atan2(-dz,dx);
  const cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
  let radius=1;
  while(radius<15&&onRoad(cx-radius*dz,cz+radius*dx)&&onRoad(cx+radius*dz,cz-radius*dx))radius+=.5;
  const divided=radius>8.5||abs(cz+32)<34&&cx<-5&&cx>-230||abs(cx+223)<22;
  const start=a.next.length>2?min(15,len*.21):.3,finish=b.next.length>2?min(15,len*.21):.3;
  if(radius>=3.4){
   const length=len-start-finish, n=Math.max(1,Math.round(length/9));
   for(let i=0;i<n;i++){
    const t=start+length*(i+.5)/n;
    for(const s of radius>=8?[-3.4,0,3.4]:[0]){
     stripe(a.x+dx*t-dz*s,a.z+dz*t+dx*s,length/n*(divided?.48:.94),.138,angle,!divided&&radius>=4.5?yellow:white)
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
     if(!divided&&onRoad(px,pz))inst(q,px,.029,pz,1.24,4.32,1,0xffffff,angle+side*H,arrow,-H);
    }
   }
   const px=cx-dz*radius*.69,pz=cz+dx*radius*.69;
   if(onRoad(px,pz))inst(q,px,.029,pz,.71,.71,1,0xffffff,angle,cover,-H)
  }
  if(len<36||radius<3.4||cx< -465||cz< -880)continue;
  for(const [node,dir] of [[a,1],[b,-1]]){
   if(!crossableArm(node,dz))continue;
   const x=node.x+dir*dx*min(14,len*.26),z=node.z+dir*dz*min(14,len*.26);
   if(crossings.some(c=>hypot(c.x-x,c.z-z)<11))continue;
   crossings.push({x,z});
   const u=dir*dx,v=dir*dz,ang=atan2(u,v);
   let stops=0;
   for(let j=-floor((radius-.52)/.88);j<=floor((radius-.52)/.88);j++){
    const px=x+v*.88*j,pz=z-u*.88*j;
    if(onRoad(px+u*1.5,pz+v*1.5)&&onRoad(px-u*1.5,pz-v*1.5)){stripe(px,pz,3.66,.44,angle,white,.033);stops++}
   }
   if(stops<5)continue;
   stripe(x+u*3.38-v*radius*.47,z+v*3.38+u*radius*.47,radius*.88,.32,ang);
   let offset=radius-.7;
   while(offset<radius+4&&onRoad(x-v*offset,z+u*offset))offset+=.36;
   const ox=x-v*(offset+.46),oz=z+u*(offset+.46);
   if(onRoad(ox,oz)||inside(ox,oz))continue;
   pole(ox,oz,6.45,.18,steel);box(ox+v*2.1,6.03,oz-u*2.1,4.38,.125,.15,steel,ang);
   const tx=ox+v*4.15,tz=oz-u*4.15;
   box(tx,5.86,tz,1.7,.64,.36,0x273841,ang);
   // A sign carries a second, outward-facing print on its reverse.
   const label=plate(...street(x,z));
   for(const side of [-1,1])sign(ox+1.49*v+.027*side*u,5.48,oz-u*1.49+.027*side*v,2.4,.68,side===1?ang:ang+PI,label);
   for(let j=0;j<3;j++)inst(lens,tx+(j-1)*.505*v+.195*u,5.85,tz-(j-1)*.505*u+.195*v,.405,.405,1,0xffffff,ang,bulbs[(abs(u)>abs(v)?3:0)+j])
  }
 }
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
   if(kind==='D'){
    stripe(cx-v*.44,cz+u*.44,len,.125,a);
    stripe(cx-v*.151,cz+u*.151,len,.274,a,0x717574,.014);
    if(len>16){
     inst(q,cx-v*.163,.026,cz+u*.163,.63,.266,1,0xffffff,a,drain,-H);
     if(len>33&&abs(cx+106)>11)for(let k=8;k<len-4;k+=13){
      const bx=x+u*k-v*1.06,bz=z+v*k+u*1.06;
      if(onRoad(bx,bz))inst(q,bx,.03,bz,.69,1.19,1,0xffffff,a-H,cycle,-H)
     }
    }
   }
   if(len<9||cx< -461||cz>742||cz< -838||cx>180||!onPaving(cx+v*.87,cz-u*.87))continue;
   if(len>12&&onPaving(cx+v*2.88,cz-u*2.88)){
    const bands=Math.round(len/4.8),dist=len/bands;
    for(let m=0;m<bands;m++){
     const ix=x+u*(m+.5)*dist+v*2.57,iz=z+v*(m+.5)*dist-u*2.57;
     if(onPaving(ix,iz))inst(q,ix,.155,iz,dist,.307,1,0xffffff,a,tactile,-H)
    }
   }
   const n=max(1,floor(len/(abs(cx+106)<20?10:15)));
   for(let k=0;k<n;k++){
    const t=len*(k+.5)/n;
    let px=x+u*t+v*1.07,pz=z+v*t-u*1.07;
    if(!onPaving(px,pz)||!safe(px,pz))continue;
    planted.push({x:px,z:pz});
    if(k%4===3){
     // Leave the three bays of the Japan Industrial Club unobstructed.
     if(hypot(px+29.4,pz+189.9)<.8){px+=9.15;pz+=.205}
     lamp(px,pz,a,planted.length);
    }else{
     // Keep the original planting slot reserved, but move the foreground tree
     // half a bay along the curb so the Hoshinoya camera can see the entrance.
     if(hypot(px+105.26,pz+651.14)<.6){px+=5.17;pz-=.60}
     // Align street trees with the piers, keeping both the driveway and
     // the walk-up view to the two entrances clear on 3rd Street.
     if(hypot(px+144.89,pz-234.29)<.55){px=-152.22;pz-=.15}
     if(hypot(px+145.84,pz-247.4)<.55){px=-149.42;pz-=.073}
     if(hypot(px+163.55,pz-247.04)<.55){px=-169.88;pz-=.128}
     if(hypot(px+30.63,pz+175.68)<.62){px-=9.13;pz-=.207}
     if(hypot(px+440.332,pz+692.309)<.55){px=-451.1;pz=-690.8}
     if(hypot(px+424.187,pz+694.669)<.55){px=-420.2;pz=-695.45}
     tree(px,pz,.145,.81+rand()*.21);
     if(rand()<.53){
      planter(px,pz,3.38,1.26,a);
      if(abs(px+108)<45||planted.length%9===0)verge(px,pz,a,2.89);
      for(let r=-1;r<=1;r++)bush(px+r*u,pz+r*v,1.24,.88,a,r%2)
     }
    }
   }
  }
 }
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
  for(let i=0;i<6;i++){
   const x=30+i*14,z=-29+s*16;
   if(onRoad(x,z)||inside(x,z))continue;
   rect(x,z,11,6,grassMat,.076);
   tree(x,z,.148,1.05);bench(x+3,z,s<0?0:PI)
  }
 }
 for(let i=0;i<12;i++){
  const x=26+i*8;stripe(x,-28,7.99,.22,0,0x737879,.058);
  for(let s of [-1,1])if(!onRoad(x,-28+s*9))bollard(x,-28+s*9)
 }
 for(let s of [-1,1]){
  rect(-73+s*10.84,-454,17.4,84,grassMat,.119);
  for(let i=0;i<11;i++){
   const x=-73+s*(6+rand()*10),z=-491+i*7.44;
   if(abs(z+453)>3.4&&!inside(x,z))tree(x,z,.17,1.14)
  }
  for(let i=0;i<4;i++)bench(-73+s*3.6,-428-i*16,-s*H);
  for(let i=0;i<84;i++){
   const z=-494+i*.95;
   if(abs(z+453)<3.1||abs((z+428+160)%16-8)>6)continue;
   const x=-73+s*(3.2+rand()*3);
   bush(x,z,.85+rand(),.53+rand()*.57,rand()*PI,i%3,true);
   shade(x,z,1.7,1.7,.138)
  }
 }
 const forest=signMat(640,156,(c,w,h)=>{
  c.fillStyle='#3e463f';c.fillRect(0,0,w,h);c.fillStyle='#f1e9cc';c.textAlign='center';
  c.font='58px serif';c.fillText('大 手 町 の 森',320,69);c.font='32px Georgia';c.fillText('OTEMACHI FOREST',320,126)
 });
 box(-80,1.01,-412,7.26,1.72,.5,0x525754);sign(-80,1.01,-411.73,6.97,1.61,0,forest);block(-80,-412,7,.5);
 way(-136,-18.5,-H,0);way(-241,76,0,1);way(-205,-120,PI,0);way(-119,-408,-H,3);way(-5,72,0,1);
 // Tokyo International Forum plaza. Keep the main axis and crosswalks clear.
 for(const [x,z] of [[107,431],[108,443],[107,455],[106,467],[104,477],[115,431],[116,443],[115,455],[93,501],[88,513],[85,524],[82,535],[76,556],[73,570],[70,582],[66,601],[66,614]]){
  if(!inside(x,z,.4)){tree(x,z,.13,1.19);if(z%2&&!inside(x,z+2.6,.4))bench(x,z+2.6,H)}
 }
 if(baked)for(const {p,h,far} of buildings){
  if(far||h<28)continue;
  const X=p.map(t=>t[0]),Z=p.map(t=>t[1]),a=min(...X),b=max(...X),c=min(...Z),d=max(...Z);
  cast((a+b)/2,(c+d)/2,(b-a)*.96,(d-c)*.96,min(42,h*.48))
 }
}
