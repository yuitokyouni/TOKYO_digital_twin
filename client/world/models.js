import {canvasTexture} from '../render/texture.js';
// Original vehicles and pedestrians. Local forward is -Z.
import * as T from '../lib/three.js';
import {mergeGeometries} from '../lib/merge.js';
import {taxiBody,taxiAxles} from "./taxi.js";
import {commuter,gait} from "./people.js";

const pi=Math.PI, sign=[-1,1], black=0x111923, tire=0x171a20, steel=0x839198, bright=0xd5dce0;
const rgb=new Map(), cache=new Map();
function col(c){
 if(c instanceof T.Color)return c;
 if(!rgb.has(c))rgb.set(c,new T.Color(c));
 return rgb.get(c);
}
const tint=(c,f)=>col(c).clone().multiplyScalar(f);
const v=a=>new T.Vector3(...a);
const blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const plus=(a,b)=>a.map((x,i)=>x+b[i]);

// Geometry batches are flattened to a single, vertex-painted draw per material.
class Batch{
 constructor(){this.pos=[];this.colors=[];this.parts=[];}
 tri(a,b,c,co){
  const q=col(co);
  this.pos.push(...a,...b,...c);
  for(let i=0;i<3;i++)this.colors.push(q.r,q.g,q.b);
 }
 quad(a,b,c,d,co){this.tri(a,b,c,co);this.tri(a,c,d,co);}
 strip(a,b,co){for(let i=1;i<a.length;i++)this.quad(a[i-1],a[i],b[i],b[i-1],Array.isArray(co)?co[i-1]:co);}
 plate(points,co){for(let i=2;i<points.length;i++)this.tri(points[0], points[i-1],points[i],co);}
 box(x,y,z,w,h,d,co,ax=0,ay=0,az=0){
  const e=new T.Euler(ax,ay,az), o=new T.Vector3(x,y,z), p=[];
  for(let i=0;i<8;i++)p.push(new T.Vector3(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2).applyEuler(e).add(o).toArray());
  for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3]])this.quad(p[a],p[b],p[c],p[d],co);
 }
 tube(a,b,r,s,c,k=8,caps=true){
  const A=v(a), B=v(b), n=B.clone().sub(A).normalize(), x=new T.Vector3(1,0,0);
  if(Math.abs(n.x)>.96)x.set(0,1,0);
  x.cross(n).normalize();
  const y=x.clone().cross(n);
  let pa=[],pb=[];
  for(let j=0;j<=k;j++){
   const q=(j%k)*2*pi/k, u=x.clone().multiplyScalar(Math.cos(q)).addScaledVector(y,Math.sin(q));
   pa.push(A.clone().addScaledVector(u,r).toArray());pb.push(B.clone().addScaledVector(u,s).toArray());
  }
  this.strip(pa,pb,c);
  if(caps){this.plate(pa.slice(0,-1),c);this.plate(pb.slice(0,-1),c);}
 }
 line(a,b,r,c,k=5){this.tube(a,b,r,r,c,k,false);}
 // A continuous network of quads for the low-curvature panels
 surface(rows,c){
  const g=new T.BufferGeometry(), pts=rows.flat(2), indices=[], W=rows[0].length;
  for(let i=1;i<rows.length;i++)for(let j=1;j<W;j++){
   const a=i*W+j;
   indices.push(a-W-1,a-W,a, a-W-1,a,a-1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(indices);g.computeVertexNormals();
  const nx=g.toNonIndexed();g.dispose();
  const co=col(c), colors=new Float32Array(nx.attributes.position.count*3);
  for(let j=0;j<colors.length;j+=3)co.toArray(colors,j);
  nx.setAttribute('color',new T.BufferAttribute(colors,3));
  this.parts.push(nx);
 }
 geometry(){
  if(this.pos.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
   g.computeVertexNormals(); this.parts.push(g);
  }
  if(this.parts.length===1)return this.parts[0];
  const g=mergeGeometries(this.parts,false);
  for(const part of this.parts)part.dispose();
  return g;
 }
}

let reflection,shadowMat,heroPlate;
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function glassSky(){
 if(reflection)return reflection;
 if(typeof document==='undefined')return null;
 // Reflect the city skyline from six different directions, even without a costly live probe.
 const faces=[];
 for(let i=0;i<6;i++){
  const c=makeCanvas(128,128),x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,128);
  g.addColorStop(0,'#76bceb');g.addColorStop(.4,'#e3f6ff');g.addColorStop(.5,'#678da3');g.addColorStop(.56,'#273948');g.addColorStop(1,'#465769');
  x.fillStyle=i===2?'#72b6ec':i===3?'#303e49':g;x.fillRect(0,0,128,128);
  if(i!==2&&i!==3)for(let j=0;j<9;j++){
   const y=12+36*(Math.sin(j*61+i*33)*.5+.5);
   x.fillStyle=['#4f7185','#345067','#7192a2','#2b4151'][(j+i)%4];
   x.fillRect(j*15,y,13,68-y);
   x.fillStyle='rgba(218,243,255,.26)'; x.fillRect(j*15,y,2,64-y);
   for(let k=y+4;k<62;k+=5)x.fillRect(j*15,k,13,.8);
  }
  faces.push(c);
 }
 reflection=new T.CubeTexture(faces);
 reflection.colorSpace=T.SRGBColorSpace;reflection.needsUpdate=true;
 return reflection;
}
function shadow(w,d,person=false){
 if(!shadowMat){
  let map=null;
  if(typeof document!=='undefined'){
   const c=makeCanvas(96,96),x=c.getContext('2d'),img=x.createImageData(96,96);
   for(let i=0;i<96;i++)for(let j=0;j<96;j++){
    const X=i/48-1,Y=j/48-1,r=Math.pow(X**4+Y**4,.25);
    img.data[(j*96+i)*4+3]=Math.round(Math.min(1,Math.max(0,(1-r)*2.8))**2*181);
   }
   x.putImageData(img,0,0);map=canvasTexture(c);
  }
  shadowMat=new T.MeshBasicMaterial({color:0x0d1320,transparent:true,map,depthWrite:false,opacity:map?1:.42,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 }
 const m=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);
 m.rotation.x=-pi/2;m.position.set(.053,person?.022:.03,.046);return m;
}
function numberPlate(){
 if(!heroPlate){
  let texture=null;
  if(typeof document!=='undefined'){
   const c=makeCanvas(384,192),x=c.getContext('2d');
   x.fillStyle='#f7f6e9';x.fillRect(0,0,384,192);
   x.strokeStyle='#aeb7b4'; x.lineWidth=5;x.strokeRect(2,2,380,188);
   x.fillStyle='#184537';x.textAlign='center';x.textBaseline='middle';
   x.font='bold 42px sans-serif'; x.fillText('品川  330',192,44);
   x.font='bold 44px sans-serif';x.fillText('と',42,121);
   x.font='bold 104px sans-serif';x.fillText('10-05',220,127,290);
   for(const X of [51,333]){x.beginPath();x.arc(X,36,8,0,pi*2);x.fillStyle='#87968f';x.fill();}
   texture=canvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  }
  heroPlate=new T.MeshBasicMaterial({map:texture,color:0xfdfdf3});
 }
 return new T.Mesh(new T.PlaneGeometry(.448,.224),heroPlate);
}

function buildRim(batch,s,x,z,detailed,taxi=false){
 const pos=u=>[x+s*u,0,z],N=detailed?26:taxi?20:12;
 const drum=(a,b,r,R,c,n=N)=>batch.tube(pos(a),pos(b),r,R,c,n,true);
 drum(-.119,.09,.346,.347,tire);drum(.091,.125,.347,.312,0x1d2025);
 if(taxi){
  // NTP10 full wheel cover. Draw inset cut-outs in the annulus,
  // instead of showing the open spokes of the ordinary sedan.
  drum(.126,.133,.244,.235,0x606970);
  drum(.133,.14,.233,.221,0xced1d3);
  drum(.14,.149,.22,.137,0xa0a8ae);
  drum(.149,.154,.134,.09,0xd0d5d7,15);
  drum(.154,.161,.074,.068,0x717b83,10);
  drum(.161,.164,.042,.038,0xbcc2c6,10);
  for(let i=0;i<15;i++){
   const a=2*pi*i/15;
   const at=(r,j)=>[x+s*(.165-.108*r),r*Math.cos(a+j),z+r*Math.sin(a+j)];
   batch.quad(at(.161,-.082),at(.21,-.123),at(.21,.123),at(.161,.082),0x283039)
  }
  return
 }
 drum(.126,.133,.268,.26,detailed?0xb9c1c9:0x82909a);
 drum(.134,.136,.242,.236,black);
 if(detailed){
  drum(.137,.14,.203,.198,0x52585b);
  drum(.141,.144,.156,.161,0x353d47);
  batch.box(x+s*.147,0,z+.153,.028,.184,.061,0xe64021);
 }
 const spokes=detailed?5:6;
 for(let i=0;i<spokes;i++){
  const a=2*pi*i/spokes;
  for(let d of (detailed?sign:[0])){
   const p=(r,dt)=>[x+s*.159,Math.cos(a+dt)*r,z+Math.sin(a+dt)*r];
   const G=d*.168;
   batch.quad(p(.05,-.26),p(.228,G-.08),p(.25,G+.065),p(.048,.26),d>0?0xcbd3dd:steel);
   if(detailed)batch.line(p(.058,0),p(.245,G),.009,0xaab6bd,4);
  }
 }
 drum(.152,.169,.071,.058,0x33404b,detailed?12:6);
 if(detailed)drum(.17,.175,.028,.028,0xc2c8ca,8);
}
const wheels=new Map();
function rimGeom(s,hero,taxi){
 const key=hero?s:taxi?'cab':0;
 if(!wheels.has(key)){
  const batch=new Batch();
  if(hero)buildRim(batch,s,0,0,true);
  else for(const side of sign)buildRim(batch,side,side*.779,0,false,taxi);
  wheels.set(key,batch.geometry());
 }
 return wheels.get(key);
}
function bodyGeometry(color,type){
 const hero=type==='sport',high=hero?0:.163;
 const coat=new Batch(),trim=new Batch(),glass=new Batch(),brake=new Batch();
 const dark=tint(color,.48), light=tint(color,1.15), window=0x142a3d;
 const arc=.382, axle=1.405;
 // Lower body. Quads follow the wheel arch around each tire.
 const knots=[[-2.225,.695,.775],[-2.15,.827,.832],[-1.98,.915,.889],[-1.73,.982,.921],[-1.40,.995,.934],[-.98,.971,.913],[-.72,.95,.919],[0,.936,.916],[.6,.954,.948],[1.06,.987,.992],[1.49,.997,1.016],[1.79,.972,.979],[2.03,.925,.965],[2.18,.889,.963],[2.232,.8,.962]];
 const cross=z=>{
  let i=1;while(i<knots.length-1&&knots[i][0]<z)i++;
  const l=knots[i-1],r=knots[i];
  const f=(z-l[0])/(r[0]-l[0]);return blend(l,r,f);
 };
 const stations=knots.map(k=>k[0]);
 for(const side of sign){
  const N=hero?16:9;
  for(let j=0;j<=N;j++)stations.push(side*axle+arc*Math.cos(pi*j/N));
  for(const e of sign)stations.push(side*axle+e*(arc+.007));
 }
 stations.sort((a,b)=>a-b);
 for(const s of sign){
  const rows=[];
  for(const z of stations){
   const [,ww,hh]=cross(z), w=ww*s,h=hh+high*.278;
   const dz=Math.abs(Math.abs(z)-axle),low=dz<=arc+.00001?.349+Math.sqrt(Math.max(0,arc*arc-dz*dz)):.143+Math.max(0,Math.abs(z)-1.85)*.10;
   const ring=[[0,h-.023,z],[w*.51,h-.008,z],[w*.795,h+.008,z],[w*.903,h+.017,z],[w*.967,h-.003,z],[w,h-.071,z],[w*.999,h-.106,z],[w*.99,low+.74*(h-.106-low),z],[w*.976,low+.17*(h-.106-low),z],[w*.951,low,z]];
   rows.push(ring);
  }
  coat.surface(rows,color);
  // Wheel wells, fender trim, and sculpted rocker.
  for(const e of sign){
   const N=hero?17:9;
   const points=[[-arc-.003,.157]];
   for(let j=0;j<=N;j++)points.push([-arc*Math.cos(pi*j/N),.349+arc*Math.sin(pi*j/N)]);
   points.push([arc+.003,.157]);
   const inner=[],outer=[],under=[];
   for(let j=0;j<points.length;j++){
    const [p,y]=points[j],z=e*axle+p,[,w]=cross(z);
    inner.push([s*w*.95,y,z]);under.push([s*.68,y-.015,z]);
    outer.push([s*w*.978,y+.016,z]);
   }
   trim.strip(inner,under,black);coat.strip(inner,outer,dark);
  }
  trim.box(s*.913,.14,0,.095,.077,2.058,black);
  coat.box(s*.935,.20,-.035,.055,.051,1.961,dark);
  if(hero){
   // The section below the window varies in width, so follow the skin closely.
   const sidePanel=(z,y)=>[s*(cross(z)[1]+.004),y,z];
   const p=[sidePanel(-.855,.867),sidePanel(-.840,.503),sidePanel(-.731,.292),sidePanel(.684,.292),sidePanel(.832,.56),sidePanel(.845,.899)];
   for(let i=1;i<p.length;i++)trim.line(p[i-1],p[i],.005,0x5c3922,4);
   trim.plate([sidePanel(.603,.279),sidePanel(.999,.609),sidePanel(.977,.258)],0x252831);
   trim.line(sidePanel(.61,.276),sidePanel(.986,.452),.014,black);
  }
  trim.box(s*.968,.786,.546,.03,.038,.197,0x414748);
  coat.box(s*.985,.799,.546,.014,.019,.185,light);
  if(!hero)trim.box(s*.974,.799,-.449,.036,.036,.169,steel);
 }
 trim.box(0,.218,0,1.62,.145,4.35,black);
 trim.box(0,.49,0,1.54,.49,3.8,black);
 // Rear fascia and diffuser. Width contracts toward the cut-off tail.
 
 const rear=[[.138,2.142,.768],[.231,2.244,.854],[.356,2.269,.889],[.435,2.264,.897],[.535,2.229,.899],[.681,2.227,.898],[.812,2.233,.876],[.929,2.236,.852],[.966+high*.31,2.182,.827]];
 for(const s of sign){
  const rows=rear.map(([y,z,w])=>[[0,y,z],[s*w*.62,y,z-.002],[s*w*.89,y,z-.016],[s*w,y,z-.061],[s*(w+.03),y+.005,z-.171]]);
  coat.surface(rows,color);
 }
 // Front fascia.
 const front=[[.143,-2.217,.787],[.264,-2.258,.832],[.359,-2.27,.868],[.52,-2.249,.854],[.691,-2.227,.832],[.773+high*.28,-2.21,.711]];
 for(const s of sign)coat.surface(front.map(([y,z,w])=>[[0,y,z],[s*w*.71,y,z+.008],[s*w,y,z+.086],[s*(w+.058),y,z+.184]]),color);
 trim.box(0,.374,-2.262,1.003,.314,.043,0x101720);
 trim.box(0,.179,-2.225,1.677,.072,.146,black);
 trim.box(0,.577,-2.249,1.065,.065,.04,0x36424d);
 if(hero)for(let j=-8;j<=8;j++)trim.box(j*.057,.38,-2.288,.014,.269,.008,0x3f474e);
 for(const s of sign){
  trim.box(s*.698,.372,-2.198,.277,.25,.115,black,0,-s*.22);
  // Taper the lamp surround to meet the rounded front fender.
  const lamp=(x,y,offset=0)=>[s*x,y,-2.266+Math.max(x-.459,0)*.102+Math.max(x-.701,0)*.689+offset];
  for(const [a,b] of [[.428,.701],[.701,.90]]){
   const segments=(y,h,d)=>[lamp(a,y,d),lamp(a,y+h,d),lamp(b,y+h+(b-.7)*.20,d),lamp(b,y+(b-.7)*.20,d)];
   trim.plate(segments(.609,.12,.005),0x26333c);
   trim.plate(segments(.645,.03,-.005),0xf1fcff);
   trim.quad(lamp(a,.729,.005),lamp(a,.729,.095),lamp(b,.729+(b-.7)*.20,.096),lamp(b,.729+(b-.7)*.20,.005),0x202832);
   trim.quad(lamp(a,.609,.005),lamp(a,.609,.099),lamp(b,.609+(b-.7)*.20,.099),lamp(b,.609+(b-.7)*.20,.005),black);
  }
  trim.box(s*.581,.697,-2.258,.214,.036,.021,0xe1f5ff,0,-s*.10);
  if(hero)for(let j=0;j<4;j++)trim.box(s*.690,.309+j*.043,-2.262,.228,.013,.023,0x37434b,0,-s*.22);
 }
 // Rear lights sweeping from the trunk across the corners.
 const back=(s,x,y,d=0)=>[s*x,y,2.248-Math.max(x-.494,0)*.105-Math.max(x-.768,0)*1.83+d];
 for(const s of sign){
  const p=(x,y,d)=>back(s,x,y,d);
  for(const [x0,x1] of [[0,.497],[.497,.77],[.77,.936]]){
   const lift=x=>Math.max(x-.41,0)*.125;
   const band=(y0,y1,d)=>[p(x0,y0+lift(x0),d),p(x0,y1+lift(x0),d),p(x1,y1+lift(x1),d),p(x1,y0+lift(x1),d)];
   trim.plate(band(.686,.846,.008),0x191822);
   brake.plate(band(.789,.813,.016),0xe52526);
   if(x0>0){
    brake.plate(band(.722,.754,.016),0xec161e);
    const b=p(x0,.722+lift(x0),.017);
    brake.quad(b,p(x0,.79+lift(x0),.017),p(x0+.028,.79+lift(x0),.017),p(x0+.028,.724+lift(x0),.017),0xff3126);
    trim.plate(band(.764,.778,.017),0xd7bba3);
   }
  }
  // Side black valance, shaped bumper and inset exhaust tip.
  trim.box(s*.733,.475,2.203,.174,.177,.061,black,.02,s*.18);
  for(let j=0;j<3;j++)trim.box(s*.733,.422+j*.044,2.245,.157,.015,.021,0x434850,0,s*.18);
  trim.box(s*.698,.354,2.263,.247,.028,.027,0xa91324,0,s*.08);
  trim.box(s*.605,.217,2.228,.476,.148,.118,black,0,s*.057);
  const tip=s*.625;
  for(const offset of (hero?sign:[0])){
   const x=tip+offset*.093;
   trim.tube([x,.228,2.22],[x,.228,2.301],.076,.078,steel,hero?14:8);
   trim.tube([x,.228,2.291],[x,.228,2.306],.061,.062,0x0b0e12,hero?14:8);
  }
 }
 trim.box(0,.224,2.245,.892,.156,.095,0x1c232b);
 if(hero){
  for(let i=-2;i<=2;i++)trim.box(i*.144,.184,2.217,.024,.107,.193,0x363a3d,-.21);
  trim.box(0,.53,2.267,.526,.265,.027,0x24262a);
  // Recessed rear deck lip and a central alloy emblem.
  trim.box(0,.981,2.14,1.674,.032,.154,black,-.137);
  coat.box(0,1.002,2.132,1.707,.033,.171,color,-.134);
  for(const s of sign)trim.box(s*.031,.747,2.271,.063,.016,.012,bright,0,0,.48*s);
 }else{
  trim.box(0,.531,2.27,.416,.207,.016,0xedece0);
 }
 // Canopy cross-sections. The shoulder line forms a continuous dark belt.
 const profile=[
  [-1.202,.855,.815,.891],[-1.029,.981,.795,.888],[-.683,1.172+high*.68,.736,.873],[-.442,1.288+high*.9,.698,.862],
  [-.293,1.332+high,.669,.86],[-.063,1.356+high,.657,.864],[.347,1.365+high,.672,.871],
  [.713,1.347+high,.678,.876],[.878,1.329+high,.692,.883],[1.103,1.259+high*.78,.719,.884],
  [1.494,1.078+high*.32,.773,.878],[1.761,.954+high*.25,.82,.85]
 ];
 if(!hero)for(const row of profile)if(row[0]>.76)row[0]-=.109;
 const pane=(i,s)=>{
  const [z,h,w]=profile[i];
  return [[0,h,z],[s*w*.72,h-.003,z],[s*w*.945,h-.023,z],[s*w,h-.047,z]];
 };
 const sill=(i,s)=>{
  const [z,,,w]=profile[i];
  return [s*w,cross(z)[2]+.011+high*.277,z];
 };
 for(const s of sign){
  const rows=profile.map((_,i)=>pane(i,s));
  glass.surface(rows.slice(0,5),window);
  coat.surface(rows.slice(4,9),color);
  glass.surface(rows.slice(8),window);
  for(let i=0;i<profile.length-1;i++){
   const a=rows[i][3],b=rows[i+1][3],c=sill(i+1,s),d=sill(i,s);
   const pillar=i<2||i===6||i>=9;
   if(i===6){
    const u=blend(a,b,.224),r=blend(d,c,.224);
    trim.quad(a,u,r,d,black);glass.quad(u,b,c,r,window);
   }else if(pillar)coat.quad(a,b,c,d,color);
   else glass.quad(a,b,c,d,window);
   trim.line(d,c,.015,black,5);
   (i<4?coat:trim).line(a,b,i<4?.032:.018,i<4?color:black,6);
   if(i>3&&i<9)coat.line(plus(a,[0,.015,0]),plus(b,[0,.015,0]),.017,light,6);
  }
  // Quarterlight frame, door mirrors, hood creases.
  trim.line(rows[9][3],sill(9,s),.023,black,5);
  trim.line(sill(2,s),[s*.994,1.001,-.644],.032,black,6);
  coat.box(s*1.007,1.046,-.652,.211,.094,.134,color,.107,-.24*s,.091*s);
  trim.box(s*1.004,.997,-.652,.217,.034,.138,black,.107,-.24*s,.091*s);
  trim.box(s*1.013,1.041,-.581,.186,.082,.017,0x4d6a79,.107,-.24*s,.091*s);
  if(hero){
   for(let i=0;i<3;i++){
    const z=-2.063+i*.306,z2=z+.306;
    const a=[s*(.457+i*.038),cross(z)[2]-.004,z],b=[s*(.457+(i+1)*.038),cross(z2)[2]-.003,z2];
    coat.line(a,b,.016,dark);
   }
  }
 }
 for(const s of sign){
  const r=pane(8,s);
  for(let i=1;i<r.length;i++)trim.line(r[i-1],r[i],.012,black,5);
 }
 if(hero){
  // Brake light above the rear screen. Trapezoid aerial fin.
  brake.box(0,1.332,.911,.406,.019,.026,0xf12c28);
  coat.plate([[-.027,1.35,.648],[.027,1.35,.648],[0,1.438,.729]],dark);
  for(const s of sign)coat.plate([[s*.027,1.35,.648],[0,1.35,.79],[0,1.438,.729]],color);
 }
 // Traffic combines all opaque surfaces. Four wheels share two axle rotations.
 if(!hero){
  const body=mergeGeometries([coat.geometry(),trim.geometry(),glass.geometry()],false);
  return {body,brake:brake.geometry()};
 }
 return {body:coat.geometry(),trim:trim.geometry(),glass:glass.geometry(),brake:brake.geometry()};
}
const meshFlags={vertexColors:true,side:T.DoubleSide};
let materials;
function matSet(){
 if(!materials){
  const envMap=glassSky(), shell=reflectivity=>new T.MeshPhongMaterial({...meshFlags,envMap,combine:T.MixOperation,reflectivity,specular:0x5a6064,shininess:40});
  materials={body:shell(.13),glass:shell(.48),traffic:new T.MeshLambertMaterial(meshFlags),trim:new T.MeshPhongMaterial({...meshFlags,specular:0x33383a,shininess:18})};
 }
 return materials;
}
function append(parent,geo,mat,cast=false){
 const m=new T.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
}
export function makeCar(color=0xffae26,type='sport',style='go'){
 const taxi=type==='taxi',key=type+':'+(taxi?style:col(color).getHexString());
 if(!cache.has(key))cache.set(key,taxi?taxiBody(Batch,style):bodyGeometry(color,type));
 const g=cache.get(key),car=new T.Group(),m=matSet(),hero=type==='sport';
 append(car,g.body,hero?m.body:m.traffic,true);
 if(taxi){
  car.userData.taxi=style;
  append(car,g.marks,g.lettering);
 }
 if(hero){
  append(car,g.glass,m.glass,true);append(car,g.trim,m.trim);
  const plate=numberPlate();plate.position.set(0,.532,2.283);car.add(plate);
 }
 car.userData.wheels=[];
 for(const end of sign)for(const s of (hero?sign:[0])){
  const axle=new T.Group();
  if(taxi){
   axle.position.set(0,.312,taxiAxles[end<0?0:1]);
   axle.scale.set(.912,.893,.893);
  }else axle.position.set(s*.809,.349,end*1.405);
  append(axle,rimGeom(s,hero,taxi),hero?m.trim:m.traffic);
  car.add(axle);car.userData.wheels.push(axle);
 }
 const brake=new T.MeshLambertMaterial({...meshFlags,emissive:0xff0b00,emissiveIntensity:.65});
 car.userData.brake=brake;
 append(car,g.brake,brake);
 car.add(taxi?shadow(2.49,5.3):shadow(2.96,5.67));
 return car;
}

export function makePerson(index=0){return commuter(index,shadow)}
export {gait};
