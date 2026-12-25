// Offline, registered [x,z,sourceH] metres. A contact is a measurement,
// never a traversable edge. Thresholds are search parameters, not regulations.
export const screen = Object.freeze({
  maxAngleDeg:2, maxGapM:.15, overlapToleranceM:.002, minTraceM:.1,
  maxHeightDeltaM:.05, minClearM:.9, probeDepthM:.2, lowM:.05, highM:1.9
});
const round=n=>+n.toFixed(4);
const lerp=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const eps=1e-8;

// Interior point test for an *open* ring. Used on both sides of a contact
// so an internal subdivision or a same-side overlap cannot count as a doorway.
function inside([x,z],ring){
  let hit=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [u,v]=ring[i],[s,t]=ring[j];
    if((v>z)!==(t>z) && x<(s-u)*(z-v)/(t-v)+u)hit=!hit;
  }
  return hit;
}
function boundaries(room){
  const holes=new Set(room.holes??[]);
  const rings=room.rings.map(r=>length(r[0],r.at(-1))<eps?r.slice(0,-1):r)
    .map((ring,k)=>{
      const area=ring.reduce((sum,p,i)=>{
        const q=ring[(i+1)%ring.length];
        return sum+p[0]*q[1]-p[1]*q[0];
      },0)/2;
      return {ring,k,area};
    }).filter(r=>Math.abs(r.area)>.002);
  const has=p=>rings.some(r=>!holes.has(r.k)&&inside(p,r.ring)) &&
    !rings.some(r=>holes.has(r.k)&&inside(p,r.ring));
  const edges=[];
  for(const {ring,k,area} of rings){
    // Traverse so the floor is always on the left, including around voids.
    const reverse=(area<0)!==holes.has(k);
    for(let i=0;i<ring.length;i++){
      let a=ring[i],b=ring[(i+1)%ring.length];
      if(reverse)[a,b]=[b,a];
      const len=length(a,b);
      if(len<screen.minTraceM)continue;
      edges.push({a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len,
        ref:{room:room.index,ring:k,edge:i},has});
    }
  }
  return edges;
}

// Clip 3-D obstacle face to one half-space. Bounds of the clipped outer
// polygon overestimate occlusion at holes, a conservative screen.
function clip(face,axis,cut,sign){
  const out=[];
  let p=face.at(-1);
  for(const q of face){
    const a=sign*(p[axis]-cut),b=sign*(q[axis]-cut);
    if((a<0)!==(b<0))out.push(lerp(p,q,a/(a-b)));
    if(b>=0)out.push(q);
    p=q;
  }
  return out;
}
function obstacle(f){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
  for(const p of f.vertices)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  return {lo,hi,f};
}

function aperture(obstacles,start,end,dx,dz,width,gap,heights){
  const margin=screen.probeDepthM+gap/2;
  const low=Math.min(...heights)+screen.lowM,high=Math.max(...heights)+screen.highM;
  const xmin=Math.min(start[0],end[0])-margin,xmax=Math.max(start[0],end[0])+margin;
  const zmin=Math.min(start[1],end[1])-margin,zmax=Math.max(start[1],end[1])+margin;
  const intervals=[],ids=new Set();
  for(const {lo,hi,f} of obstacles){
    if(hi[0]<xmin||lo[0]>xmax||hi[1]<zmin||lo[1]>zmax||hi[2]<low||lo[2]>high)continue;
    const uv=f.vertices.map(([x,z,h])=>[(x-start[0])*dx+(z-start[1])*dz,
      (z-start[1])*dx-(x-start[0])*dz,h]);
    f.faces.forEach(([outer],i)=>{
      if(f.degenerateFaces?.includes(i))return;
      let face=outer.map(k=>uv[k]);
      for(const [axis,a,b] of [[2,low,high],[1,-margin,margin],[0,0,width]]){
        face=clip(clip(face,axis,a,1),axis,b,-1);
        if(!face.length)return;
      }
      const along=face.map(p=>p[0]);
      intervals.push([Math.min(...along),Math.max(...along)]);
      ids.add(f.id);
    });
  }
  let right=0;
  const gaps=[];
  for(const [a,b] of intervals.sort((a,b)=>a[0]-b[0])){
    if(a>right+eps)gaps.push([right,a]);
    right=Math.max(right,b);
  }
  if(width>right+eps)gaps.push([right,width]);
  return {clear:Math.max(0,...gaps.map(([a,b])=>b-a)),
    intervalsM:gaps,obstacleIds:[...ids].sort()};
}

function measure(A,B,obstacles,shells){
  const {a,dx,dz,len}=A;
  const dot=dx*B.dx+dz*B.dz;
  if(dot>-Math.cos(screen.maxAngleDeg*Math.PI/180))return;
  const along=p=>(p[0]-a[0])*dx+(p[1]-a[1])*dz;
  const normal=p=>(p[1]-a[1])*dx-(p[0]-a[0])*dz;
  const r=along(B.a),l=along(B.b),from=Math.max(0,l),to=Math.min(len,r);
  const width=to-from;
  if(width<screen.minTraceM)return;
  const onA=s=>lerp(a,A.b,s/len),onB=s=>lerp(B.b,B.a,(s-l)/(r-l));
  const ps=[onA(from),onA(to)],qs=[onB(from),onB(to)];
  const gap=qs.map(p=>-normal(p));
  if(Math.min(...gap)<-screen.overlapToleranceM||Math.max(...gap)>screen.maxGapM)return;
  for(const t of [.1,.5,.9]){
    const s=from+t*width;
    for(const [F,p,d] of [[A,onA(s),.01],[B,onB(s),-.01]]){
      if(!F.has([p[0]-d*dz,p[1]+d*dx])||F.has([p[0]+d*dz,p[1]-d*dx]))return;
    }
  }
  const delta=Math.max(...ps.map((p,i)=>Math.abs(p[2]-qs[i][2])));
  const edge=ps.map((p,i)=>lerp(p,qs[i],.5).slice(0,2));
  const heights=[ps.map(p=>p[2]),qs.map(p=>p[2])];
  const gapM=Math.max(...gap.map(Math.abs));
  const hardware=aperture(obstacles,...edge,dx,dz,width,gapM,heights.flat());
  // Use the higher side at each end for the room shell. A riser below
  // it is reported via delta, not treated as a wall across the whole door.
  const shell=aperture(shells,...edge,dx,dz,width,gapM,ps.map((p,i)=>Math.max(p[2],qs[i][2])));
  const intervalsM=[];
  let clear=0;
  for(const [a,b] of hardware.intervalsM)for(const [c,d] of shell.intervalsM){
    const lo=Math.max(a,c),hi=Math.min(b,d);
    if(hi>lo+eps){
      intervalsM.push([round(lo),round(hi)]);
      clear=Math.max(clear,hi-lo);
    }
  }
  const status=width+eps<screen.minClearM?'narrow':hardware.clear+eps<screen.minClearM?'blocked':
    clear+eps<screen.minClearM?'shell-review':delta>screen.maxHeightDeltaM+eps?'height-review':'candidate';
  return {rooms:[A.ref.room,B.ref.room],floorEdges:[A.ref,B.ref],edge:edge.map(p=>p.map(round)),
    floorH:heights.map(row=>row.map(round)),heightDeltaM:round(delta),gapM:round(gapM),
    widthM:round(width),clearM:round(clear),intervalsM,obstacleIds:hardware.obstacleIds,
    shellIds:shell.obstacleIds,status,walkable:null};
}

export function contactsFor(rooms,features){
  const obstacles=features.filter(f=>!f.duplicateOf&&['wall','column'].includes(f.kind)).map(obstacle);
  const shells=features.filter(f=>f.kind==='shell').map(obstacle);
  const batches=[...rooms].sort((a,b)=>a.index-b.index).map(boundaries);
  const contacts=[];
  for(let i=0;i<batches.length;i++)for(let j=i+1;j<batches.length;j++){
    for(const a of batches[i])for(const b of batches[j]){
      const c=measure(a,b,obstacles,shells);
      if(c)contacts.push(c);
    }
  }
  return contacts;
}

// Includes isolated rooms. Closure-only and screened graphs must be evaluated
// separately so a rejected contact cannot re-enter via an untested shared face.
export function components(indices,edges){
  const todo=new Set([...indices].sort((a,b)=>a-b));
  const neighbors=new Map([...todo].map(i=>[i,new Set()]));
  for(const {rooms:[a,b]} of edges){
    if(!todo.has(a)||!todo.has(b))throw Error('Boundary outside selected group');
    neighbors.get(a).add(b);neighbors.get(b).add(a);
  }
  const groups=[];
  for(const seed of todo){
    const q=[seed];todo.delete(seed);
    for(const i of q)for(const j of neighbors.get(i))if(todo.delete(j))q.push(j);
    groups.push(q.sort((a,b)=>a-b));
  }
  return groups.sort((a,b)=>b.length-a.length||a[0]-b[0]);
}
