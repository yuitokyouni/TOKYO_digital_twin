// An interpretation of the layered planting, variable stand density and
// woodland floor. https://www.taisei-sx.jp/np/project/2
// Preserve the two through paths and the southern approach to the sign.
import * as T from '../lib/three.js';
import {inside} from './realLayout.js';
const {abs,sin,cos,hypot,min,max,PI}=Math;
const west=-92,east=-56,north=-496,south=-412,across=-453;
function ease(t){t=min(1,max(0,t));return t*t*(3-2*t)}
// The low building at (-67,-475) extends west of the old straight walk.
// Bend around its west wall, leaving a continuous passage to the north.
const axis=z=>-73+.51*sin((z+424)*.263)-4.59*ease((15-abs(z+475))/9);
const verge=z=>1.36+.13*cos((z+423)*.32)+.4*ease((z+420)/8);
const pathGap=(x,z)=>min(abs(x-axis(z))-verge(z),abs(z-across)-1.4);
const seats=[[-428,-1],[-437,1],[-446,-1],[-462,1],[-475,-1],[-489,1]].map(
 ([z,s])=>({x:axis(z)+s*(verge(z)+.27),z,s}));
function margin(x,z){
 let gap=pathGap(x,z);
 for(const b of seats)gap=min(gap,max(abs(x-b.x)-.89,abs(z-b.z)-1.52));
 return gap
}
export function forestFloor(x,z){
 if(x<west||x>east||z<north||z>south)return null;
 const border=ease(min(x-west,east-x,z-north,south-z)/1.88);
 const mound=.35+.14*sin(.4*x+.28*z)+.092*cos(.81*x-.17*z)+.048*cos(.96*z);
 return .005+border*(.149+mound*ease(margin(x,z)/2.3))
}
export function grove(scene,{painted,inst,q,tree,repeatMap,block,limb,bark,branchMaps,foliage},bench){
 let seed=7365;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const soil=painted(512,512,(g,w,h)=>{
  g.fillStyle='#465133';g.fillRect(0,0,w,h);
  for(let j=0;j<110;j++){
   const x=w*R(),y=h*R(),r=22+R()*91;
   const spot=g.createRadialGradient(x,y,0,x,y,r);
   spot.addColorStop(0,j%2?'#86733f98':'#182814a3');spot.addColorStop(1,'#39471e00');
   g.fillStyle=spot;g.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let j=0;j<7700;j++){
   g.fillStyle=['#879841af','#58441cbd','#afa24a82','#97713896','#25341ba1'][j%5];
   g.beginPath();g.ellipse(w*R(),h*R(),1+R()*2.7,R()*1.7,R()*PI,0,2*PI);g.fill()
  }
 });
 const paving=painted(512,512,(g,w,h)=>{
  g.fillStyle='#726b61';g.fillRect(0,0,w,h);
  for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
   const c=142+R()*14;
   g.fillStyle='rgb('+(c+9)+','+(c+5)+','+(c-5)+')';
   g.fillRect(128*j+64*(i%2),64*i,127,63)
  }
  for(let k=0;k<25000;k++){
   g.fillStyle=R()<.5?'#3c362931':'#decdbf59';g.fillRect(w*R(),h*R(),1+R()*2,1)
  }
 });
 // Two continuous surfaces share the same boundary vertices. Absolute UVs
 // preserve joint spacing on the cross path and around the bend.
 const banks={p:[],uv:[]},walk={p:[],uv:[]},rows=[];
 for(let z=north;z<=south;z++){
  if(z===across-1)rows.push(across-1.4);
  if(z===across+2)rows.push(across+1.4);
  rows.push(z)
 }
 const edges=z=>{
  const c=axis(z),r=verge(z),line=[];
  for(let i=0;i<=14;i++)line.push(west+(c-r-west)*i/14);
  for(let i=0;i<=14;i++)line.push(c+r+(east-c-r)*i/14);
  return line.map(x=>[x,forestFloor(x,z),z])
 };
 let line=edges(north);
 for(let k=1;k<rows.length;k++){
  const next=edges(rows[k]);
  for(let j=0;j<line.length-1;j++){
   const trail=j===14||abs((rows[k]+rows[k-1])*.5-across)<1.4;
   const dest=trail?walk:banks,scale=trail?4:5;
   for(const p of [line[j],next[j],line[j+1],line[j+1],next[j],next[j+1]]){
    dest.p.push(...p);dest.uv.push(p[0]/scale,-p[2]/scale)
   }
  }
  line=next
 }
 for(const [data,map] of [[walk,paving],[banks,soil]]){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:repeatMap(map,1)}));
  mesh.name='大手町の森 / '+(data===walk?'園路':'林床');mesh.receiveShadow=true;scene.add(mesh)
 }
 for(const {x,z,s} of seats)bench(x,z,-s*PI/2);
 const stems=[];
 for(let i=0;i<320&&stems.length<62;i++){
  const x=west+2.2+R()*31.6,z=north+2.55+R()*78.3;
  if(margin(x,z)<3.27||inside(x,z,2.05)||abs(x+80)<4&&z> -416)continue;
  if(stems.some(([u,v])=>hypot(x-u,z-v)<2.37))continue;
  stems.push([x,z]);
  // Existing canopy assets bake their shadows onto a constant datum.
  // Let trunk bases run into the slope instead of lifting the shadows.
  tree(x,z,.16,.63+R()*.66)
 }
 // Ferns on the near slopes. An arching rachis carries paired tapering
 // leaflets; crossed fronds give volume from the side as well as the path.
 const fern=painted(384,256,g=>{
  for(let j=0;j<18;j++){
   const span=(j%2?-1:1)*(62+R()*124),rise=55+R()*152;
   const base=191+(R()-.5)*76;
   const point=t=>[base+span*t,251-rise*(1.03*t+.29*sin(t*PI))];
   g.strokeStyle=j<11?'#759647':'#adc85a';g.lineWidth=2.2;g.beginPath();
   for(let i=0;i<=17;i++)g.lineTo(...point(i/17));
   g.stroke();
   for(let i=3;i<=22;i++){
    const t=i/23,[x,y]=point(t),[u,v]=point(t+.01);
    g.fillStyle=['#497529','#859f3b','#6d982a','#bed55a','#577d32'][j%5];
    for(const s of [-1,1]){
     g.save();g.translate(x,y);g.rotate(Math.atan2(v-y,u-x)+s*.96);
     const length=(13+R()*16)*(1.14-t**2);
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(length*.42,-9,length,0);
     g.quadraticCurveTo(length*.42,6,0,0);g.fill();g.restore()
    }
   }
  }
 });
 const fronds=new T.MeshLambertMaterial({map:fern,alphaTest:.42,side:T.DoubleSide});
 for(let j=0;j<1400;j++){
  const z=north+1.34+R()*81.27;
  const x=j%3?west+1.3+R()*33.4:axis(z)+(R()<.5?-1:1)*(verge(z)+.45+3.7*R());
  const gap=margin(x,z);
  if(gap<.36||inside(x,z,.45)||z> -414&&abs(x+80)<4.4)continue;
  const y=forestFloor(x,z),w=.65+R()*min(1.38,gap),h=w*(.32+R()*.33),a=R()*PI;
  const c=[0xf2f4c4,0xa6cda5,0x87a67a,0xf8eea9][j%4];
  for(let i=0;i<2;i++)inst(q,x,y+h*.39,z,w,h,1,c,a+PI*i/2,fronds,-.16-R()*.3,.23*(R()-.5))
 }
 // Multi-stem understory trees at the margins of the walk. Stems share
 // roots, but branch at different heights and lean out over the path.
 for(let j=0;j<92;j++){
  const z=north+2.3+R()*79,s=R()<.5?-1:1;
  const x=axis(z)+s*(verge(z)+1.1+R()*2.3);
  if(margin(x,z)<1.02||inside(x,z,1.44)||stems.some(([u,v])=>hypot(u-x,v-z)<1.72))continue;
  const base=forestFloor(x,z)-.21,angle=R()*PI;
  const n=2+(R()<.36?1:0);
  for(let i=0;i<n;i++){
   const a=angle+2*PI*i/n,r=.51+1.25*R(),h=3.17+R()*3.38;
   const d=.095+.137*R(),dx=r*cos(a),dz=-r*sin(a);
   inst(limb,x+dx*.5,base+h*.5,z+dz*.5,d,hypot(h,r),d,0xbfb7a5,a,bark,0,-Math.atan2(r,h));
   for(let k=0;k<2;k++){
    const t=k?.96:.65,w=2.27+.28*h,u=x+dx*t,y=base+h*t,v=z+dz*t;
    inst(q,u,y+.245*w,v,w,.54*w,1,0xe6efc8,a+k*PI*.5,branchMaps[k],-.177);
    inst(q,u,y+.412*w,v,w,.62*w,1,i?0xc0dfa0:0xe7efce,a+.7+k*PI*.5,foliage[i],-.48-R()*.39)
   }
  }
  stems.push([x,z]);block(x,z,.36,.36)
 }
}
