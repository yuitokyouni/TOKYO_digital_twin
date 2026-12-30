// Route planning for the walking guide. Pure: no DOM, no three.js, no game
// state. Two layers:
//  - sceneRoute: Dijkstra over scenes (walkable spaces) joined by their links.
//  - gridPath: A* inside one scene on an implicit grid, asking the caller's
//    blocked(x,z,r) oracle lazily, then line-of-sight simplification.
// The game decides what a scene's links lead to (resolve) and how a point
// is blocked; this module only searches.
const {abs,hypot,ceil,floor,min,max,SQRT2}=Math;

// Binary min-heap keyed on f-score. Cells are integers; scores in a Float32Array.
class Heap{
 constructor(score){this.score=score;this.items=[]}
 get size(){return this.items.length}
 push(i){
  const a=this.items,s=this.score;a.push(i);
  let k=a.length-1;
  while(k>0){const p=(k-1)>>1;if(s[a[p]]<=s[a[k]])break;[a[p],a[k]]=[a[k],a[p]];k=p}
 }
 pop(){
  const a=this.items,s=this.score,top=a[0],last=a.pop();
  if(!a.length)return top;
  a[0]=last;
  let k=0;
  for(;;){
   const l=2*k+1,r=l+1;let m=k;
   if(l<a.length&&s[a[l]]<s[a[m]])m=l;
   if(r<a.length&&s[a[r]]<s[a[m]])m=r;
   if(m===k)break;
   [a[m],a[k]]=[a[k],a[m]];k=m
  }
  return top
 }
}

// Straight segment test: every sample along a→b is free.
export function clear(blocked,a,b,radius,step=.2){
 const d=hypot(b.x-a.x,b.z-a.z),n=max(1,ceil(d/step));
 for(let i=1;i<n;i++){
  const t=i/n;
  if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,radius))return false
 }
 return !blocked(b.x,b.z,radius)
}

// Greedy string pulling: keep a vertex only when the next one is not
// directly visible from the last kept vertex.
export function simplify(blocked,points,radius,step=.2){
 if(points.length<3)return points;
 const out=[points[0]];
 let anchor=0;
 for(let i=2;i<=points.length;i++){
  if(i===points.length||!clear(blocked,points[anchor],points[i],radius,step)){
   out.push(points[i-1]);anchor=i-1
  }
 }
 return out
}

// A* from `from` to `to` on a grid of `step` metres. The search box is the
// bounding box of both ends padded by `margin`, capped at `limit` cells.
// Returns {points, length, expanded} or null when no path exists.
export function gridPath(blocked,from,to,{step=.5,radius=.278,margin=28,limit=400000,snap=2.4,weight=1.25}={}){
 const x0=min(from.x,to.x)-margin,z0=min(from.z,to.z)-margin;
 const W=ceil((max(from.x,to.x)+margin-x0)/step)+1,H=ceil((max(from.z,to.z)+margin-z0)/step)+1;
 if(W*H>limit)return null;
 const N=W*H,state=new Uint8Array(N),g=new Float32Array(N).fill(Infinity),f=new Float32Array(N),came=new Int32Array(N).fill(-1);
 const closed=new Uint8Array(N);
 const px=i=>x0+(i%W)*step,pz=i=>z0+floor(i/W)*step;
 const free=i=>{
  if(!state[i])state[i]=blocked(px(i),pz(i),radius)?2:1;
  return state[i]===1
 };
 const cell=p=>{
  const ix=max(0,min(W-1,Math.round((p.x-x0)/step))),iz=max(0,min(H-1,Math.round((p.z-z0)/step)));
  return ix+iz*W
 };
 // Start or goal under a pillar: use the nearest free cell within `snap`.
 const nearestFree=i=>{
  if(free(i))return i;
  const r=ceil(snap/step),ix=i%W,iz=floor(i/W);
  let best=-1,bd=Infinity;
  for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
   const x=ix+dx,z=iz+dz;if(x<0||z<0||x>=W||z>=H)continue;
   const d=dx*dx+dz*dz;if(d>=bd||d>r*r)continue;
   const j=x+z*W;if(free(j)){best=j;bd=d}
  }
  return best
 };
 const start=nearestFree(cell(from)),goal=nearestFree(cell(to));
 if(start<0||goal<0)return null;
 const gx=goal%W,gz=floor(goal/W);
 // Weighted A*: a slightly greedy heuristic expands far fewer cells in open
 // halls, and a guide line need not be the exact shortest path.
 const h=i=>{const dx=abs(i%W-gx),dz=abs(floor(i/W)-gz);return (dx+dz+(SQRT2-2)*min(dx,dz))*step*weight};
 const open=new Heap(f);
 g[start]=0;f[start]=h(start);open.push(start);
 let expanded=0,found=false;
 const moves=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,SQRT2],[1,-1,SQRT2],[-1,1,SQRT2],[-1,-1,SQRT2]];
 while(open.size){
  const i=open.pop();
  if(closed[i])continue;
  closed[i]=1;expanded++;
  if(i===goal){found=true;break}
  const ix=i%W,iz=floor(i/W);
  for(const [dx,dz,cost] of moves){
   const x=ix+dx,z=iz+dz;
   if(x<0||z<0||x>=W||z>=H)continue;
   const j=x+z*W;
   if(closed[j]||!free(j))continue;
   // No corner cutting past a blocked orthogonal neighbour.
   if(dx&&dz&&(!free(ix+dx+iz*W)||!free(ix+(iz+dz)*W)))continue;
   const t=g[i]+cost*step;
   if(t<g[j]){g[j]=t;f[j]=t+h(j);came[j]=i;open.push(j)}
  }
 }
 if(!found)return null;
 const cells=[];
 for(let i=goal;i>=0;i=came[i])cells.push({x:px(i),z:pz(i)});
 cells.reverse();
 const raw=[{x:from.x,z:from.z},...cells,{x:to.x,z:to.z}];
 // The true ends may sit inside the snapped cell's wall; keep them only
 // when the segment to them is clear.
 if(!clear(blocked,raw[0],raw[1],radius))raw.shift();
 if(!clear(blocked,raw[raw.length-2],raw[raw.length-1],radius))raw.pop();
 const points=simplify(blocked,raw,radius);
 return {points,length:pathLength(points),expanded}
}

export function pathLength(points){
 let d=0;
 for(let i=1;i<points.length;i++)d+=hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
 return d
}

// Nearest point on the polyline to p: {index (segment), t, x, z, distance, ahead}
// where `ahead` is the path length still to walk from that point.
export function nearestOnPath(points,p){
 let best=null;
 const totals=[0];
 for(let i=1;i<points.length;i++)totals.push(totals[i-1]+hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
  const t=len?max(0,min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/len)):0;
  const x=a.x+dx*t,z=a.z+dz*t,distance=hypot(p.x-x,p.z-z);
  if(!best||distance<best.distance)best={index:i-1,t,x,z,distance,ahead:totals[totals.length-1]-(totals[i-1]+Math.sqrt(len)*t)}
 }
 return best
}

// Dijkstra over scenes. `edges(sceneId, entry)` returns [{to, point, link, cost}]
// for the scene entered at `entry` ({x,z}); `cost` is the walk inside the
// scene to that link. Returns [{scene, entry, link}] from start to goal, where
// the last element's link is null, or null when unreachable.
export function sceneRoute(edges,start,goal,limit=400){
 const best=new Map([[start.scene,{cost:0,entry:start.point,prev:null,link:null}]]);
 const open=[[0,start.scene]];
 const done=new Set();
 let steps=0;
 while(open.length&&steps++<limit){
  open.sort((a,b)=>a[0]-b[0]);
  const [cost,id]=open.shift();
  if(done.has(id))continue;
  done.add(id);
  if(id===goal.scene)break;
  const here=best.get(id);
  for(const e of edges(id,here.entry)){
   if(!e||done.has(e.to))continue;
   const total=cost+e.cost;
   if(total<(best.get(e.to)?.cost??Infinity)){
    best.set(e.to,{cost:total,entry:e.point,prev:id,link:e.link});
    open.push([total,e.to])
   }
  }
 }
 if(!best.has(goal.scene))return null;
 const path=[];
 for(let id=goal.scene;id;id=best.get(id).prev){
  const b=best.get(id);
  path.unshift({scene:id,entry:b.entry,via:b.link})
 }
 // `via` is the link that led INTO the scene; expose the link to take OUT.
 return path.map((s,i)=>({scene:s.scene,entry:s.entry,link:path[i+1]?.via??null}))
}

// The point to aim for before a link: a little short of its line, on the
// walker's side, so nearbyLink fires on the next step through it.
export function approach(link,back=.35){
 return {x:link.x-back*Math.sin(link.yaw),z:link.z+back*Math.cos(link.yaw)}
}
// A point past the link line, in the next scene's doorway, so the drawn line
// and the walker both go through instead of stopping at the threshold.
export function beyond(link,ahead=.8){
 return approach(link,-ahead)
}

// Bias long indoor runs toward the middle of a continuous free lane.
// Skip broad halls, openings and changing widths. Keep both endpoints,
// including gate approaches, fixed. Never smooth across a partition.
export function centerRuns(blocked,points){
 const out=[points[0]],radius=.32;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz);
  if(len>=14){
   const at=(d,s)=>({x:a.x+(dx*d-dz*s)/len,z:a.z+(dz*d+dx*s)/len});
   const span=(d,k)=>{
    for(let r=.25;r<=8;r+=.25){
     const p=at(d,k*r);
     if(blocked(p.x,p.z,radius))return r
    }
    return Infinity
   };
   const samples=[];
   for(const d of [4,len/2,len-4]){
    const l=span(d,-1),r=span(d,1);
    samples.push({width:l+r,offset:(r-l)/2,d})
   }
   const widths=samples.map(s=>s.width);
   if(max(...widths)<12&&max(...widths)-min(...widths)<1&&samples.some(s=>abs(s.offset)>.45)){
    const run=[a,...samples.map(s=>at(s.d,s.offset)),b];
    if(run.every((p,j)=>!j||clear(blocked,run[j-1],p,radius,.12)))out.push(...run.slice(1,-1))
   }
  }
  out.push(b)
 }
 return out
}
