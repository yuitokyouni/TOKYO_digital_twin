import {canvasTexture} from '../render/texture.js';
// First-floor interpretations. All vertices and graphics are
// generated locally. Walls, furniture and lettering share batched geometry.
import {genkan} from './hoshinoya.js';
export {hoshinoyaFloor} from './hoshinoya.js';
import {maruRooms} from './marucube.js';
import {kitteShops} from './kitteShops.js';
import {buildKitteFlight,flightRect} from './kitteFlight.js';
import * as T from '../lib/three.js';
const {cos,sin,PI,abs}=Math,H=PI/2;
export function interior(scene,block,kind){
 if(Object.hasOwn(maruRooms,kind))return maruRooms[kind].build(scene,block);
 const hotel=kind==='palace',post=kind==='kitte';
 const high=hotel?8.4:post?29:14.3;
 let rng=2031;
 const random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const ebon=0x221f1d,brown=0x54372b,oak=0xb37a49,brass=0xbd9454,
 gold=0xfbdc91,milk=0xded6c7,bone=0xefece5,rail=0x323838,iron=0x636d70,glass=0x778c91;
 const wood=brown,wall=hotel?0xb29d84:post?0xd7cfc0:0xaaa39b;
 const white=0xffffff,lit='light', batches=new Map(),mx=new T.Matrix4(),v=new T.Vector3(),col=new T.Color();
 const cube=new T.BoxGeometry(),panel=new T.PlaneGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),orb=new T.IcosahedronGeometry(.5,0),cone=new T.CylinderGeometry(.33,.5,1,10);
 const rot=new T.Euler(),quat=new T.Quaternion(),base=new T.Vector3(),size=new T.Vector3();
 function add(geo,x,y,z,w,h,d,c,a=0,m=null,tilt=0,roll=0){
   if(!batches.has(m))batches.set(m,{pos:[],tint:[],uv:[],ix:[]});
   const b=batches.get(m),{position:p,uv}=geo.attributes,n=b.pos.length/3;
   col.set(c);
   mx.compose(base.set(x,y,z),quat.setFromEuler(rot.set(tilt,a,roll,'YXZ')),size.set(w,h,d));
   for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(mx);
     b.pos.push(v.x,v.y,v.z);b.tint.push(col.r,col.g,col.b);
     if(m&&m!==lit)b.uv.push(uv.getX(j),uv.getY(j));
   }
   if(geo.index)for(const i of geo.index.array)b.ix.push(n+i);
   else for(let i=0;i<p.count;i++)b.ix.push(n+i)
 }
 const box=(...p)=>add(cube,...p),cyl=(x,y,z,w,h,c,m=null)=>add(round,x,y,z,w,h,w,c,0,m);
 const plane=(x,y,z,w,h,a,m,c=white,tilt=0)=>add(panel,x,y,z,w,h,1,c,a,m,tilt);
 function finish(){
   for(const [key,b] of batches){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.tint,3));g.setIndex(b.ix);
    if(!key)g.computeVertexNormals();
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const mat={vertexColors:true,side:T.DoubleSide};
    if(b.uv.length)mat.map=key;
    if(key===shadowMap){mat.depthWrite=false;mat.transparent=true;mat.opacity=.78}
    const mesh=new T.Mesh(g,key?new T.MeshBasicMaterial(mat):new T.MeshLambertMaterial(mat));
    mesh.name='1F / '+kind;scene.add(mesh)
   }
   for(const g of [cube,round,panel,orb,cone])g.dispose();
 }
 function canvas(w,h,paint){
   const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
   const t=canvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const shadowMap=canvas(96,96,g=>{
  const d=g.createRadialGradient(48,48,1,48,48,47);
  d.addColorStop(0,'#0e0802c0');d.addColorStop(.47,'#160d045e');d.addColorStop(1,'#190f0800');
  g.fillStyle=d;g.fillRect(0,0,96,96)
 });
 const shadow=(x,z,w,d,a=0,y=.026)=>plane(x,y,z,w,d,a,shadowMap,white,-H);
 const text=(x,y,z,w,h,s,bg,fg='#fff5dc',a=0,f='serif')=>{
   const image=canvas(768,128,(g,W,L)=>{
     g.fillStyle=bg;g.fillRect(0,0,W,L);
     g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
     g.font='600 78px '+f;g.fillText(s,W/2,65,717);
     g.fillStyle='#ffffff42';g.fillRect(5,2,W-10,2)
   });plane(x,y,z,w,h,a,image)
 };
 if(kind==='hoshinoya'){
  genkan({add,box,plane,canvas,cyl,shadow,random,block,orb});
  finish();
  return
 }
 const floor=canvas(1536,1280,(g,w,h)=>{
   g.fillStyle=hotel?'#a58b70':'#8d8881';g.fillRect(0,0,w,h);
   const u=w/24,v=h/20;
   for(let i=0;i<w-1;i+=u)for(let j=0;j<h-1;j+=v){
     const c=random();
     g.fillStyle='hsl('+(hotel?34:30)+','+(hotel?28:10)+'%,'+(70+c*7)+'%)';
     g.fillRect(i+1,j+1,u-1,v-1);
     for(let k=0;k<16;k++){g.fillStyle='#6b513405';g.fillRect(i+random()*u,j+random()*v,1+random()*17,.4+random()*2)}
   }
   if(hotel){
     g.fillStyle='#644633';
     for(const x of [219,w-225,232,w-238])g.fillRect(x,0,7,h);
     g.fillRect(218,149,w-436,8);
   }
   for(let k=0;k<24;k++){
     const x=(k%6+.5)*w/6,y=(.5+Math.floor(k/6))*h/4;
     const light=g.createRadialGradient(x,y,2,x,y,210);
     light.addColorStop(0,hotel?'#fff4d567':'#fffaff4c');light.addColorStop(1,'#fffaff00');
     g.fillStyle=light;g.fillRect(x-220,y-220,440,440)
   }
   if(!hotel){
    g.save();g.transform(1,.19,-.45,1,0,0);
    g.fillStyle='#fffff02a';for(let x=100;x<2100;x+=208)for(let y=-240;y<900;y+=212)g.fillRect(x,y,187,191);g.restore()
   }
   for(let k=0;k<82;k++){
    g.strokeStyle='#24130103';g.lineWidth=2;g.strokeRect(k,k,w-k*2,h-k*2)
   }
 });
 const outlook=canvas(896,512,(g,w,h)=>{
   const light=g.createLinearGradient(0,0,0,h);light.addColorStop(0,'#91b8cd');light.addColorStop(.67,'#f6f4de');light.addColorStop(1,'#696552');
   g.fillStyle=light;g.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=118){
     const y=random()*103;
     g.fillStyle='#bac5ca';g.fillRect(x,y,103,400);
     for(let a=0;a<6;a++)for(let b=0;b<15;b++){
       g.fillStyle=random()>.6?'#758c9970':'#506b7c65';g.fillRect(x+5+a*16,y+9+b*21,13,16)
     }
   }
   for(let x=-13;x<w+80;x+=111){
    g.fillStyle='#5a5441';g.fillRect(x,200,10,237);
    for(let n=0;n<350;n++){
     let a=2*PI*random(),r=Math.sqrt(random()),y=213+sin(a)*130*r;
     g.fillStyle=['#50673a','#2e532b','#46702a','#859544','#adc460'][Math.floor(random()*3+(y<228?2:0))];
     g.beginPath();g.arc(x+cos(a)*95*r,y,3+random()*10,0,2*PI);g.fill()
    }
   }
   g.fillStyle='#d7d6d1';g.fillRect(0,421,w,91);g.fillStyle='#676963';g.fillRect(0,433,w,9);
   g.fillStyle=hotel?'#c0e6e834':'#a9d4e331';g.fillRect(0,0,w,h);
   for(let k=0;k<11;k++){g.fillStyle='#ecf9fc27';g.fillRect(k*88,0,15,512)}
 });
 const framed=(x,y,z,w,h,a)=>{
   plane(x,y,z,w,h,a,outlook);const n=Math.round(w/1.92);
   for(let k=0;k<=n;k++){
     let t=w*(k/n-.5);
     box(x+cos(a)*t,y,z-sin(a)*t,.104,h,.19,rail,a)
   }
   for(let j=-1;j<=1;j++)box(x,y+j*(h/2-.04),z,w,.12,.19,rail,a)
 };
 if(post){
   // Keep the old tile scale on the four pieces of floor surrounding the
   // new B1 cut. Identical UVs prevent a patchwork seam at the opening.
   const [a,b,l,r]=flightRect;
   function slab(x1,x2,z1,z2){
    const x=(x1+x2)/2,z=(z1+z2)/2;
    const g=new T.PlaneGeometry(x2-x1,z2-z1),p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++)uv.setXY(i,(x+p.getX(i)+14.2)/28.4,(-z+p.getY(i)+12.2)/24.4);
    add(g,x,0,z,1,1,1,white,0,floor,-H);g.dispose();
   }
   slab(-14.2,a,-12.2,12.2);slab(b,14.2,-12.2,12.2);
   slab(a,b,-12.2,l);slab(a,b,r,12.2)
 }else plane(0,0,0,28.4,24.4,0,floor,white,-H);
 for(let s of [-1,1]){
  box(s*14.12,high/2,0,.23,high+1,24.4,wall);
  box(0,high/2,s*12.12,28.4,high+1,.23,wall);
  box(s*13.95,.12,0,.11,.24,24,wood);
  box(0,.12,s*11.95,28,.24,.11,wood)
 }
 box(0,high+.12,0,28.5,.25,24.5,milk);
 // Doors are set into the south face. The illuminated exit mark is visible from the far end.
 framed(0,1.77,11.78,5.04,3.54,PI);
 for(let s of [-1,1]){
  box(s*.13,1.23,11.6,.065,1.3,.12,brass);
  box(s*2.62,1.84,11.77,.24,3.72,.4,wood);
  framed(s*8.34,2.11,11.8,10.6,4.05,PI)
 }
 box(0,3.82,11.7,5.55,.38,.48,wood);
 text(0,3.81,11.449,2.8,.45,'出 口   /   EXIT','#057754','#fff',PI,'sans-serif');
 for(let x=-12;x<=12;x+=4)for(let z=-10;z<=10;z+=5){
  cyl(x,high-.06,z,.31,.058,brass);cyl(x,high-.1,z,.247,.048,0xfff2bc,lit)
 }
 const vase=(x,y,z,k,c)=>{
  cyl(x,y+.055*k,z,k*.78,.11*k,brass);
  add(cone,x,y+.35*k,z,.65*k,.75*k,.65*k,c);
  cyl(x,y+.68*k,z,k*.5,.068*k,brass)
 };
 function flowers(x,y,z,k,n=64,pink=false){
  vase(x,y,z,k,0x455458);
  for(let i=0;i<n;i++){
   let t=i*2.4,r=Math.sqrt(random()),u=x+cos(t)*r*k,v=z+sin(t)*r*k;
   let h=y+k*(1.2+.47*(1-r*r)+.27*random());
   const c=i%4===0?0x526337:pink?[0xa62b41,0xd55458,0x8c1828,0xffd5bd][i%5%4]:[0xf9ecce,0xfce6af,0xffeee9,0xb77642][i%5%4];
   add(orb,u,h,v,.35*k,.28*k,.32*k,c,t);
   if(i%3===0)box((x+u)/2,(h+y+.65*k)/2,(v+z)/2,.04*k,Math.hypot(h-y-.65*k,k*r),.04*k,0x4a5c37,-t,null,0,-Math.atan2(k*r,h-y-.65*k))
  }
 }
 function plant(x,z,k=1){
  shadow(x,z,2.7*k,2.3*k);vase(x,0,z,k,0x34383a);block(x,z,k*.7,k*.7);
  for(let j=0;j<22;j++){
   let t=j*2.4,r=.16+random()*.39;
   add(orb,x+r*k*cos(t),(.96+random()*.48)*k,z+r*k*sin(t),.46*k,(.78+random()*.98)*k,.29*k,[0x376033,0x5d783f,0x5e9952,0x334c28][j%4],-t,null,0,-r*2)
  }
 }
 function sofa(x,z,w,a,c){
  const side=abs(sin(a))>.5;
  block(x,z,side?.93:w,side?w:.93);shadow(x,z,w*1.46,1.84,a);
  const part=(u,y,v,b,h,d,col)=>box(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),b,h,d,col,a);
  part(0,.18,0,w-.17,.28,.72,wood);
  part(0,.39,0,w,.23,.88,c);part(0,.715,-.36,w,.55,.21,c);
  for(let t of [-1,1])part(t*(w/2-.094),.49,0,.18,.39,.92,c);
  if(w>1.5)for(let i=-1;i<=1;i++)part(i*(w-.41)/3,.532,.075,(w-.46)/3,.104,.68,0xe2c8a1)
 }
 function clock(x,y,z,r){
  add(round,x,y,z,r*2.17,.18,r*2.17,brass,0,null,H);
  add(round,x,y,z+.1,r*2,.07,r*2,0xfff7e0,0,lit,H);
  for(let j=0;j<12;j++){
   const t=j*PI/6;
   box(x+r*.81*sin(t),y+r*.81*cos(t),z+.16,r*.052,r*.19,.05,rail,0,null,0,-t)
  }
  for(const [t,len] of [[1.04,.68],[-.92,.48]])box(x+len*r*sin(t)/2,y+len*r*cos(t)/2,z+.18,r*.056,len*r,.04,ebon,0,null,0,-t)
 }
 function hotelHall(){
   const rug=canvas(512,512,(g,W,L)=>{
     g.fillStyle='#867067';g.fillRect(0,0,W,L);
     for(let i=0;i<9;i++){
       g.strokeStyle=i%2?'#ba9a71':'#b4937232';g.lineWidth=2.5;g.strokeRect(5+i*2.1,5+i*2.1,W-10-i*4.2,L-10-i*4.2)
     }
     for(let i=0;i<24;i++)for(let j=0;j<24;j++){
       g.save();g.translate(32+i*19.42,32+j*19.42);g.rotate(PI/4);
       g.strokeStyle=(i+j)%2?'#70584d':'#b2987552';g.lineWidth=1.8;g.strokeRect(-6.7,-6.7,13.4,13.4);g.restore()
     }
   });
  // Limestone reveals, brass inlays and bronze framed mirrors.
  for(let s of [-1,1]){
   for(let j=-2;j<=2;j++){
    let z=4.68*j;
    framed(s*13.84,3.2,z,4.4,6.04,-H*s);
    box(s*13.25,4.1,z+2.34,.94,8.2,.67,0xd8c8b3);
    box(s*12.77,3.25,z+2.34,.10,3.4,.26,brass);
    box(s*12.69,3.25,z+2.34,.11,2.88,.15,gold,0,lit)
   }
   box(s*12.85,7.38,0,2.25,1.99,24,0xcebb9f);block(s*13.31,0,1.14,24);
   for(const x of [3.05,3.25,11.5])box(s*x,8.31,0,.117,.22,23.95,brass);
   box(s*10.72,4,-11.74,5.99,8,.47,brown);
   plane(s*8.77,.013,s<0?6.91:5.95,6.24,5.92,0,rug,white,-H);
   if(s>0)plane(8.77,.013,0,6.24,5.92,0,rug,white,-H);
   for(let j=-3;j<=3;j++)box(s*10.72+.75*j,4,-11.46,.08,7.93,.14,brass);
   clock(s*10.72,4.19,-11.17,1.11)
  }
  for(let i=-8;i<=8;i++){
   box(i*.904,4.15,-11.82,.895,8.33,.37,[0x604b3d,0x624d40,0x5b4538][(i+9)%3]);
   box(i*.904,4.15,-11.612,.025,8.33,.048,brass)
  }
  text(0,4.91,-11.55,10.42,1.45,'P A L A C E   H O T E L','#554033');
  text(0,3.73,-11.55,3.9,.56,'T  O  K  Y  O','#554033');
  for(let s of [-1,1]){
   const x=s*4.23;block(x,-9.52,5.36,1.44);shadow(x,-9.57,7.52,2.48);
   box(x,.58,-9.5,5.19,1.15,1.42,0xd3c1a6);
   box(x,1.17,-9.5,5.36,.14,1.56,ebon);
   box(x,.29,-8.76,5.04,.055,.04,brass);
   box(x,.2,-9.47,5.18,.23,1.5,brown);
   for(let t of [-1,1]){
    box(x+t*1.38,1.53,-9.48,.83,.48,.09,rail);
    box(x+t*1.38,1.36,-9.48,.06,.31,.1,ebon)
   }
   flowers(x,1.27,-9.4,.49,19,true)
  }
  // Floral centrepiece. Open paths on both sides lead to the concierge.
  shadow(0,-5.85,5.61,5.61);block(0,-5.85,2.81,2.81);
  cyl(0,.077,-5.85,2.38,.14,brass);cyl(0,.52,-5.85,1.1,.93,ebon);
  cyl(0,1.022,-5.85,2.86,.144,brown);cyl(0,1.1,-5.85,2.9,.038,brass);flowers(0,1.14,-5.85,1.33,148,true);
  for(let s of [-1,1]){
   sofa(8.8,s*2.23,3.82,s===1?PI:0,0x8d4431);
   sofa(8.8,s*2.23+5.95,3.82,s===1?PI:0,0x866846);
   for(const z of [0,5.95])sofa(8.8+s*2.22,z,1.23,-H*s,0x936240);
   sofa(-8.7,6.9+s*1.68,3.86,s===1?PI:0,0x724638)
  }
  for(const [x,z] of [[8.8,0],[8.8,5.95],[-8.7,6.9]]){
    shadow(x,z,2.97,2.97);block(x,z,1.54,1.54);cyl(x,.25,z,1.19,.48,brass);cyl(x,.53,z,1.68,.12,0x3a3031);flowers(x,.61,z,.31,17)
  }
  for(let s of [-1,1])for(let z of [-7,9.75])plant(s*11.52,z,1.57);
  // The grand piano has a curved case, open lid, music stand and keyboard.
  const x=-7.39,z=-.94;
  shadow(x,z,5.34,5.51);block(x,z,3.57,3.91);
  for(let a of [-1,1])for(let t of [-1,1]){
   cyl(x+a,.407,z+t*.98,.12,.819,ebon);cyl(x+a,.084,z+t*.98,.145,.164,brass)
  }
  cyl(x-.27,.92,z-.48,2.43,.38,ebon);box(x,.92,z+.41,2.96,.38,1.72,ebon);
  cyl(x-.27,1.129,z-.48,2.12,.08,brass);box(x,1.128,z+.45,2.55,.087,1.22,brass);
  for(let i=0;i<21;i++)box(x-1+i*.094,1.176,z,.015,.017,1.85,milk);
  box(x-.29,1.86,z,2.89,.102,2.62,ebon,0,null,0,.48);box(x+.66,1.683,z+.72,.045,1.06,.045,ebon);
  box(x,.82,z+1.4,3,.17,.45,ebon);
  for(let i=0;i<52;i++){
   box(x+.054*(i-25.5),.94,z+1.43,.051,.09,.39,bone);
   if(i%7!==2&&i%7!==6)box(x+.054*(i-25),.994,z+1.37,.028,.076,.26,ebon)
  }
  sofa(x,z+2.62,1.29,PI,0x352c27);
  for(let ring=0;ring<3;ring++){
    const n=36+ring*16,r=1.18+ring*.89;
    const geometry=new T.TorusGeometry(r,.049,5,n);
    add(geometry,0,6.13+ring*.58,-1.71,1,1,1,brass,0,null,H);geometry.dispose();
    for(let j=0;j<n;j++){
      let t=j*PI*2/n,h=.68+.35*cos(t*6+ring)+.18*random();
      box(r*sin(t),6.19+ring*.58-h/2,-1.71+r*cos(t),.111,h,.109,j%4?0xffe9bf:0xc28c51,t,lit)
    }
  }
  for(let s of [-1,1])for(let t of [-1,1])cyl(1.2*s,7.14,-1.71+t*1.25,.045,2.51,brass)
 }
 function kitteHall(){
   // Ground plan registered topologically from the operator's 1F diagram.
   // Its station end maps to the existing local room entrance (+z); the
   // through passage runs straight ahead, with triangular atrium to the left.
   // The public hall remains a compressed local scene; the side-bank flight
   // now has a registered connection to B1. No working upper-floor access.
   // https://www.tokyocity-i.jp/wp-content/uploads/2024/10/fcfda07dc6f44b913c92e5cd4f88a885.pdf
   // https://www.tokyocity-i.jp/kitte_eventspace/atrium/
   const A=[-2.8,9.8],B=[-12.25,-10.3];
   const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
   const wallPoint=f=>[A[0]+dx*f,A[1]+dz*f];
   function display(item,x,z,w,a){
    const nx=sin(a),nz=cos(a),tx=cos(a),tz=-sin(a);
    const place=(u,y,d,b,h,l,c,m=null)=>box(x+tx*u+nx*d,y,z+tz*u+nz*d,b,h,l,c,a,m);
    const cafe=['coffee','bakery','restaurant'].includes(item.kind);
    const lightShop=['bags','luggage','gifts','scent'].includes(item.kind);
    const frame=item.kind==='bags'?0x43484a:0x363b38,back=lightShop?0xe4e1d8:cafe?0x9c8364:0x75604d;
    place(0,2.2,-1.15,w,4.4,.18,back);
    place(0,.08,-.47,w,.16,1.12,0x918e82);
    for(const sign of [-1,1]){
     place(sign*(w/2-.045),2.13,0,.09,4.27,.17,frame);
     place(sign*(w/2-.12),2.13,-.46,.19,4.27,.89,0xcac3b6);
    }
    if(cafe){
     place(0,.56,-.28,w-.28,1.12,.72,0x665749);
     place(0,1.14,-.27,w-.2,.08,.78,brown);
     // A category interpretation of the counters, not a store interior plan.
     for(let k=-1;k<=1;k++){
      const u=k*w*.26;
      place(u,1.25,-.13,.14,.17,.14,bone);
      place(u,2.63,-.48,.21,.13,.33,0xffd6a0,lit);
      place(u,3.08,-.48,.035,.79,.04,0x44413a);
      for(let j=0;j<2;j++){
       place(u,1.87+j*.46,-.99,w*.26,.07,.3,0xe8ddca);
       for(let b=-1;b<=1;b++)place(u+b*w*.06,2.01+j*.46,-.97,w*.041,.21,.19,item.kind==='bakery'?0xc19a6d:[0xb6a180,0xe5dfd3,0x6e5140][(b+1+j)%3]);
      }
      if(k===0&&item.kind==='coffee'){
       place(u,1.38,-.22,.43,.39,.52,0x42484b);place(u,1.5,.05,.37,.08,.04,0xd7d0c4);
      }else if(item.kind==='bakery'){
       place(u,1.39,-.21,w*.23,.42,.05,0x8a9a99);
       for(let j=0;j<3;j++)place(u+(j-1)*w*.058,1.27,-.31,w*.049,.14,.22,0xc08d49)
      }
     }
    }else if(item.kind==='tailor'){
     for(let i of [-1,1]){
      const u=i*w*.23;place(u,1.63,-.28,.58,.82,.25,i<0?0x363d46:0x7e7669);
      place(u,1.04,-.3,.37,.52,.21,0x3d3c3a)
     }
    }else if(item.kind==='flowers'){
     for(let i=-1;i<=1;i++)flowers(x+tx*i*w*.24-nx*.35,.34,z+tz*i*w*.24-nz*.35,.25,17,true);
    }else{
     for(let j=0;j<3;j++){
      const y=.61+j*.76;
      place(0,y,-.42,w-.24,.07,.65,bone);
      for(let k=0;k<4;k++){
       const h=item.kind==='luggage'?.38:.22+.12*random(),u=w*((k+.5)/4-.5),c=[0x504238,0xa56a40,0x2c3d47,0x9c8a6e][(j+k)%4];
       place(u,y+h/2+.04,-.41,w*.16,h,.30,c);
       if(item.kind==='bags'||item.kind==='luggage'){
        for(const sign of [-1,1])place(u+sign*w*.043,y+h+.08,-.41,.029,.09,.047,ebon);
        place(u,y+h+.12,-.41,w*.09,.033,.045,ebon);
       }
      }
     }
    }
    // Interior plaques only. The retailer's sign fits inside its own opening;
    // dimensions/materials elsewhere are schematic, not an invented street logo.
    place(0,3.97,.007,w-.17,.51,.13,frame);
    text(x+nx*.078,3.97,z+nz*.078,w-.27,.43,item.name,frame===0x43484a?'#43484a':'#363b38','#fffdf2',a,'sans-serif');
    place(0,3.67,.03,w-.19,.034,.14,0xffeccc,lit);
   }
   // Numbered 01–07 in south-to-north order; the user enters from 07.
   let last=0;
   for(const item of kitteShops.slice(0,7)){
    const f0=1-item.end,f1=1-last,[x,z]=wallPoint((f0+f1)/2);
    display(item,x,z,(f1-f0)*len-.055,a);
    last=item.end
   }
   // Fill the narrow strip beyond the diagonal without giving the walker an
   // invisible path into shops. Sample overlapping axis-aligned walk blocks.
   for(let z=-11.5;z<=11.6;z+=.36){
    const x=A[0]+dx*Math.max(0,Math.min(1,(z-A[1])/dz))+.06;
    const edge=-13.75;
    if(x>edge)block((edge+x)/2,z,x-edge,.4)
   }
   // South-facing terrace side: 13, 12, 11 from the rail-side corner.
   for(let j=0;j<3;j++){
    const x=-10.2+j*4.3;display(kitteShops[12-j],x,-10.85,4.1,0)
   }
   block(-5.9,-11.2,13,.9);
   // The south public passage continues toward the terrace in the diagram.
   // This version ends at the model boundary; show the daylight beyond, not
   // a fictional working door or shortcut.
   framed(4.3,2.65,-11.74,6.1,5.3,0);
   // Imperial Palace side of the through passage: 08 next to the north
   // lobby, then 09 and 10 near the Tokyo Building end of the throughway.
   for(const [n,z] of [[8,3.6],[9,-3.2],[10,-8.5]]){
    display(kitteShops[n-1],8.9,z,4.65,-H);block(10.4,z,3.1,4.7)
   }
   // On the operator plan the crosswise B1 escalator is alongside
   // BURDIGALA and in front of the post office, not inside the atrium.
   // Keep the post-office wall beyond the bank, clear of its opening.
   box(9.9,2.35,10.64,3.1,4.7,2.84,0xd8d5c9);
   text(8.31,2.94,10.64,2.65,.40,'東京中央郵便局 / ゆうちょ銀行','#5d665f','#ffffff',-H,'sans-serif');
   block(10,10.64,3.4,2.84);
   block(11.35,-2.85,4.8,17.8);
   block(11.35,10.7,4.8,2.84);
   box(7.20,2.65,7.5,.18,.51,2.34,0x353c3c);
   text(7.094,2.65,7.5,2.26,.46,'B1F 東京駅・東京シティアイ ↓','#353c3c','#ffffff',-H,'sans-serif');
   text(7.306,2.65,7.5,2.26,.46,'KITTE 1F　駅前広場','#353c3c','#ffffff',H,'sans-serif');
   box(7.20,4.00,6.43,.075,2.17,.075,rail);box(7.20,4.00,8.57,.075,2.17,.075,rail);
   // Existing heritage grid on the diagonal; the other two sides are the
   // newer balustraded galleries, with thin mirrored lines in the glass.
   for(let q=0;q<5;q++){
    const y=5.46+4.76*q;
    for(let j=0;j<=7;j++){
     const [x,z]=wallPoint(j/7);
     box(x,y+1.87,z,.21,4.67,.24,bone,a);
     if(j<7){
      const [xx,zz]=wallPoint((j+.5)/7);
      box(xx,y-.11,zz,len/7+.015,.55,.32,0xf0efe8,a);
      box(xx,y+2.03,zz,len/7-.35,3.66,.11,0x85939a,a)
     }
    }
    // Wood-coloured deck edges and glass rails on the straight passage and
    // terrace side frame a triangular void rather than two parallel aisles.
    box(10.15,y,-.5,9.33,.36,22.5,0xd8c7b1);
    box(-5.05,y,-10.95,16.55,.36,3.8,0xd8c7b1);
    for(const [x,z,w,aa] of [[5.51,-.16,21.78,-H],[-4.58,-9.03,19.66,0]]){
     box(x,y+.94,z,w,.92,.105,0x9aadaa,aa);
     box(x,y+1.44,z,w,.065,.14,0x4c5252,aa);
     for(let j=0;j<Math.floor(w/.34);j++){
      const t=-w/2+.2+.34*j,xx=x+cos(aa)*t,zz=z-sin(aa)*t;
      box(xx,y+.94,zz,.024,.91,.12,0xd9e2df,aa)
     }
     const n=Math.ceil(w/1.6);
     for(let j=0;j<n;j++){
      const t=w*((j+.5)/n-.5),xx=x+cos(aa)*t-sin(aa)*1.28,zz=z-sin(aa)*t-cos(aa)*1.28;
      box(xx,y+2.65,zz,w/n-.15,2.48,.18,j%4===0?0x767671:0xb4a38d,aa);
      box(xx,y+3.62,zz,w/n-.23,.065,.14,0xffecc6,aa,lit);
      box(xx,y+2.59,zz,w/n-.3,.87,.21,0x868f91,aa);
      // Recessed downlights on the visible fascia and underside.
      const bx=x+cos(aa)*t-sin(aa)*.42,bz=z-sin(aa)*t-cos(aa)*.42;
      cyl(bx,y-.205,bz,.16,.053,0xfff3cc,lit)
     }
    }
   }
   for(let q=0;q<5;q++)for(const [x,z] of [[5.5,-8.9],[5.5,5.4],[-5.6,-8.9]]){
    const y=5.46+q*4.76;
    box(x,y+1.98,z,.34,3.65,.34,0xecebdf);
   }
   // Pale glazed skylight and thin roof structure, 29m to the roof.
   box(-2.9,28.72,-1.5,17.7,.12,19.5,0xcde6ed,0,lit);
   for(let z=-11;z<=8;z+=1.46){
    const x=A[0]+dx*Math.max(0,Math.min(1,(z-A[1])/dz));
    if(x<5.5)box((x+5.5)/2,28.52,z,5.5-x,.24,.14,0xdce4e0)
   }
   for(let x=-10;x<=5.5;x+=1.46){
    const top=A[1]+dz*Math.max(0,Math.min(1,(x-A[0])/dx));
    if(top>-11.5)box(x,28.45,(top-11.5)/2,.18,.24,top+11.5,0xdce4e0)
   }
   // Keep the public path free. The diagram shows stairs/escalators on the
   // right of the route; represent the side bank as non-walkable in this
   // 1F-only scene rather than offering a false upper floor connection.
   // The public entrance is at +z; start low on that north side. Both
   // escalators are a schematic flight to the 2F gallery. The published
   // floor diagram locates the bank but does not give its pitch or direction.
   const rise=.144,run=.243,N=38,highStep=.07+(N-1)*rise,zCenter=5.93-(N-1)*run/2,
         stairAngle=Math.atan2(rise,run),length=N*Math.hypot(rise,run),
         mid=(.07+highStep)/2;
   for(const s of [-1,1]){
    const x=7.03+s*.48;
    for(let j=0;j<N;j++){
     box(x,.07+j*rise,5.93-j*run,.88,.24,.247,0x727a78);
     box(x,.197+j*rise,5.93-j*run+.085,.87,.02,.026,0xaeb4b0);
    }
    // Continuous undercarriage and sloped side balustrades. Their ends and
    // tilt are derived from the same flight as the steps, never from the floor.
    box(x,mid-.29,zCenter,.91,.47,length,0x646d6c,0,null,stairAngle);
    for(const k of [-1,1]){
     box(x+k*.425,mid+.56,zCenter,.06,.83,length,0x9aadaa,0,null,stairAngle);
     box(x+k*.425,mid+1.02,zCenter,.12,.11,length+.08,rail,0,null,stairAngle);
    }
   }
   block(7.03,1.48,2.14,9.85);
   // These escalators are visual-only. A low barrier closes the ground
   // approach before a walker can enter the unimplemented floor transition.
   box(7.03,.79,6.26,2.16,.12,.12,0x7e8583);
   for(const s of [-1,1])box(7.03+s*1.03,.45,6.26,.1,.9,.1,0x7e8583);
   for(const z of [5.8,-5.8]){
    box(8.05,2.28,z,.55,4.56,.55,0xd8c6ab);block(8.05,z,.55,.55)
   }
 }

 if(hotel)hotelHall();else if(post)kitteHall();
 finish();
 if(post)buildKitteFlight(scene,block)
}
