// Local axes follow Marunouchi Naka-dori, 14° east of north. Distances
// describe the playable diorama, not cadastral or surveying data.
export const bearing=14*Math.PI/180;
export const xs=[-180,-90,0,90,180], zs=[-180,-90,0,90,180,270,360,450,540];
export const nodes=[],links=[];
for(const z of zs)for(const x of xs){
 if(x===180&&z===180||x===-180&&z===540)continue;
 nodes.push({x,z,next:[]});
}
for(const a of nodes)for(const b of nodes){
 const horizontal=b.x-a.x===90&&a.z===b.z;
 if(!horizontal&&!(b.z-a.z===90&&a.x===b.x))continue;
 if(horizontal&&a.x===-180&&[90,270,360].includes(a.z))continue;
 links.push({a,b,horizontal});a.next.push(b);b.next.push(a);
}
export function onRoad(x,z,r=8.58){
 for(const {a,b} of links)if(x>=a.x-r&&x<=b.x+r&&z>=a.z-r&&z<=b.z+r)return true;
 return false
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function roadAt(p){
 let best=Infinity,point;
 for(const link of links){
  const {a,b}=link, q={x:Math.max(a.x,Math.min(b.x,p.x)),z:Math.max(a.z,Math.min(b.z,p.z)),link};
  const d=gap(q,p);if(d<best){best=d;point=q}
 }
 return point
}
export function directions(user,target){
 const s=roadAt(user),e=roadAt(target);
 if(s.link===e.link)return [user,s,e,target];
 const cost=new Map(),before=new Map(),queue=new Set(nodes);
 for(const a of [s.link.a,s.link.b])cost.set(a,gap(s,a));
 while(queue.size){
  let a=null,small=Infinity;
  for(const b of queue)if(cost.get(b)<small){a=b;small=cost.get(b)}
  if(!a)break;
  queue.delete(a);
  for(const b of a.next)if(small+90<(cost.get(b)??Infinity)){cost.set(b,small+90);before.set(b,a)}
 }
 const {a,b}=e.link;
 let p=cost.get(a)+gap(e,a)<cost.get(b)+gap(e,b)?a:b;
 const path=[];while(p){path.push(p);p=before.get(p)}
 return [user,s,...path.reverse(),e,target]
}
// [x,z,top,cladding,sign or custom exterior,rotation in quarter turns]
export const lots=[
 [-135,-135,134,4,10],[-45,-135,82,6,'hoshinoya',1],[45,-135,110,5,7],[135,-135,87,1,0],
 [-135,-45,120,5,9],[-26,-45,145,6,5],[45,-45,58,0,8],[135,-45,110,3,26],
 [-135,45,82,2,'palace',-1],[-45,45,92,3,3],[45,45,82,5,32],[135,45,113,1,1],
 [-45,135,89,6,33],[45,135,130,1,'shin',1],
 [-45,225,65,7,34],[45,225,122,2,'maru',1],
 [-45,315,92,0,35],[45,315,81,4,36],[135,315,124,0,'kitte',2],
 [-45,405,86,1,37],[45,405,24,2,'museum',0],[135,405,94,3,38],
 [-45,495,83,4,39],[45,495,42,1,'forum',1],[135,495,68,6,40]
].map(([x,z,top,skin,id,turn=0])=>({x,z,top,skin,id,turn,w:id===5?25:id==='hoshinoya'?40:52,d:id==='hoshinoya'?37:52}));
const names={kitte:'KITTE 丸の内',maru:'丸ビル',palace:'パレスホテル東京',hoshinoya:'星のや東京'};
export const doors={};
for(const lot of lots){
 const {id,x,z,turn}=lot;if(!names[id])continue;
 const d=id==='palace'?16:id==='hoshinoya'?21:28, yaw=turn*Math.PI/2;
 const door={id,label:names[id],x:x+Math.sin(yaw)*d,z:z+Math.cos(yaw)*d,yaw:-yaw};
 const {x:rx,z:rz}=roadAt(door);
 door.curb={x:rx,z:rz};doors[id]=door;
}
export const goals=[
 {x:90,z:180,label:'東京駅 丸の内口',r:14},
 {x:135,z:270,label:'KITTE 丸の内',r:15},
 {x:-164,z:180,label:'和田倉濠',r:16},
 {x:-62,z:-45,label:'大手町の森',r:6,foot:true}
];
export const parking={x:-88,z:-45,label:'森の入口で降りる',r:15};
export const viewTarget=(dest,driving)=>dest?.foot&&driving?parking:dest;
