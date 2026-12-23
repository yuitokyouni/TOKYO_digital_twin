// Four playable first-floor interpretations. All vertices and graphics are
// generated locally. Walls, furniture and lettering share batched geometry.
import * as T from '../lib/three.js';
const {cos,sin,PI,abs}=Math,H=PI/2;
export function interior(scene,block,kind){
 const inn=kind==='hoshinoya',hotel=kind==='palace',post=kind==='kitte';
 const high=inn?6.4:hotel?8.4:post?23.4:14.3;
 let rng=2031;
 const random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const ebon=0x221f1d,brown=0x54372b,oak=0xb37a49,brass=0xbd9454,
 gold=0xfbdc91,milk=0xded6c7,bone=0xefece5,rail=0x323838,iron=0x636d70,glass=0x778c91;
 const wood=inn?0x805237:brown,wall=inn?0x432e23:hotel?0xb29d84:post?0xd7cfc0:0xaaa39b;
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
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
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
 const floor=canvas(1536,1280,(g,w,h)=>{
   g.fillStyle=inn?'#796038':hotel?'#a58b70':'#8d8881';g.fillRect(0,0,w,h);
   const u=w/(inn?14:24),v=h/(inn?24:20);
   for(let i=0;i<w-1;i+=u)for(let j=0;j<h-1;j+=v){
     const c=random();
     g.fillStyle=inn?'hsl('+(38+4*c)+',33%,'+(54+c*10)+'%)':'hsl('+(hotel?34:30)+','+(hotel?28:10)+'%,'+(70+c*7)+'%)';
     g.fillRect(i+1,j+1,u-1,v-1);
     if(inn){
       g.fillStyle='#33241826';for(let k=0;k<u;k+=2)g.fillRect(i+k,j,1,v);
       g.fillStyle='#352c23';g.fillRect(i,j,u,3);
     }else{
       for(let k=0;k<16;k++){g.fillStyle='#6b513405';g.fillRect(i+random()*u,j+random()*v,1+random()*17,.4+random()*2)}
     }
   }
   if(hotel||inn){
     g.fillStyle=inn?'#453529':'#644633';
     for(const x of [219,w-225,232,w-238])g.fillRect(x,0,7,h);
     g.fillRect(218,149,w-436,8);
     if(inn){g.fillStyle='#403932';g.fillRect(0,h-194,w,194);g.fillStyle='#241b12';for(let j=0;j<2;j++)for(let k=0;k<16;k++)g.fillRect(k*96,h-194,2,194)}
   }
   for(let k=0;k<24;k++){
     const x=(k%6+.5)*w/6,y=(.5+Math.floor(k/6))*h/4;
     const light=g.createRadialGradient(x,y,2,x,y,210);
     light.addColorStop(0,inn?'#fff1bc35':hotel?'#fff4d567':'#fffaff4c');light.addColorStop(1,'#fffaff00');
     g.fillStyle=light;g.fillRect(x-220,y-220,440,440)
   }
   if(!inn&&!hotel){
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
     box(x+cos(a)*t,y,z-sin(a)*t,.104,h,.19,inn?brown:rail,a)
   }
   for(let j=-1;j<=1;j++)box(x,y+j*(h/2-.04),z,w,.12,.19,rail,a)
 };
 plane(0,0,0,28.4,24.4,0,floor,white,-H);
 for(let s of [-1,1]){
  box(s*14.12,high/2,0,.23,high+1,24.4,wall);
  box(0,high/2,s*12.12,28.4,high+1,.23,wall);
  box(s*13.95,.12,0,.11,.24,24,wood);
  box(0,.12,s*11.95,28,.24,.11,wood)
 }
 box(0,high+.12,0,28.5,.25,24.5,inn?0x68422c:milk);
 // Doors are set into the south face. The illuminated exit mark is visible from the far end.
 framed(0,1.77,11.78,5.04,3.54,PI);
 for(let s of [-1,1]){
  box(s*.13,1.23,11.6,.065,1.3,.12,brass);
  box(s*2.62,1.84,11.77,.24,3.72,.4,wood);
  if(!inn)framed(s*8.34,2.11,11.8,10.6,4.05,PI)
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
  vase(x,y,z,k,inn?0x2d433c:0x455458);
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
 function light(x,z,y,d,c=0xffdea3){
  cyl(x,(high+y)/2,z,.035,high-y,rail);cyl(x,y,z,d,.36,c,lit);
  for(let s of [-1,1])cyl(x,y+s*.18,z,d+.033,.043,brass)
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
 function shop(s,z,sign,c){
   const a=-s*H;
   box(s*13.73,2.1,z,.43,4.2,7.28,rail);
   box(s*13.42,1.83,z,.22,3.45,6.78,0x564436);
   for(let j=0;j<3;j++){
    box(s*13.05,.56+j*.76,z,.68,.112,6.7,oak);
    for(let k=-6;k<=6;k++){
      const h=.23+.35*random();
      const tint=[milk,oak,gold,0xa96a46,glass,0x738d63][Math.floor(random()*6)];
      const x=s*13.05,y=.618+j*.76,v=z+k*.47;
      if(sign.includes('Floral')){
       if(k%2===0)flowers(x,y,v,.33,13,(j+k)%3===0)
      }else if(sign.includes('BURDIGALA')){
       add(orb,x,y+.114,v,.25,.256,.47,[0xc78542,0xde9d51,0xd99f6a][j],-H);
       for(let r=-1;r<=1;r++)box(x-s*.071,y+.199,v+r*.091,.125,.026,.019,gold,.21)
      }else{
       box(x,y+h/2,v,.29,h,.33,tint);
       if(sign.includes('豊岡')||sign.includes('DELSEY')){
        for(let r of [-1,1])box(x,y+h+.038,v+r*.084,.036,.09,.033,ebon);
        box(x,y+h+.085,v,.038,.032,.198,ebon);
        box(x-s*.151,y+h*.78,v,.017,.039,.084,brass)
       }else box(x-s*.16,y+h*.55,v,.045,.123,.234,0xe0d3ba)
      }
    }
   }
   for(let j=-1;j<=1;j++)box(s*12.68,1.86,z+3.42*j,.11,3.7,.11,brass);
   box(s*12.93,3.84,z,.62,.89,7.26,ebon);
   box(s*12.91,3.37,z,.49,.05,6.86,0xffefc1,0,lit);
   text(s*12.59,3.83,z,5.84,.81,sign,'#201d1b',c,a);
   block(s*13.27,z,1.39,7.25)
 }
 function kitteHall(){
   // Suspended galleries taper towards the post office at the far end.
   for(let s of [-1,1]){
    for(let j=0;j<3;j++)shop(s,(j-1)*7.62,(s<0?['サザコーヒー   SAZA COFFEE','豊岡鞄    TOYOOKA','DELSEY   PARIS']:['Floral Design Kate Rose','BURDIGALA  STAND','+S   Spiral Market'])[j],'#ffe9cd');
    for(let j=-1;j<=1;j++){
     cyl(s*10.87,11.66,j*8.34,.74,23.34,bone);
     cyl(s*10.87,.23,j*8.34,.82,.43,iron);block(s*10.87,j*8.34,.8,.8);
     shadow(s*10.87,j*8.34,3,2.3)
    }
    for(let q=0;q<5;q++){
     const y=4.68+3.82*q,xx=8.72+.21*q;
     box(s*13.72,y+1.76,0,.33,3.6,24,q%2?0x675749:0x3b3934);
     for(let j=-5;j<=5;j++){
      box(s*13.37,y+1.68,j*2,.27,2.37,1.75,j%3?0xae8556:0x684b37);
      box(s*13.12,y+2.71,j*2,.11,.13,1.53,0xffefc1,0,lit)
     }
     box(s*(xx+2.89),y,0,5.81,.73,25,0xe4d6c0,-s*.127);
     for(const [dx,dy,h,c] of [[.05,-.15,.1,0xffefc7],[0,.42,.13,rail],[.02,.88,.79,0x9aa6a4],[0,1.36,.092,rail]]){
      box(s*(xx+dx),y+dy,0,.17,h,24.6,c,-s*.127,dy<0?lit:null)
     }
     for(let j=-6;j<=6;j++)box(s*(xx+.253*j),y+.89,2*j,.18,.91,.11,bone)
    }
    for(let z of [-5,5]){sofa(s*7.38,z,3.66,-s*H,0x916339);plant(s*7.38,z+2.38,1.24)}
   }
   for(let q=0;q<5;q++){
    const y=4.68+3.82*q;
    box(0,y,-10.53,18,.78,3,bone);
    box(0,y+.94,-9.12,17.8,1,.17,glass);
    box(0,y+1.47,-9.12,17.85,.117,.19,rail);
    for(let j=-4;j<=4;j++){
      box(j*1.87,y+.93,-9,.087,1.02,.1,bone);
      box(j*1.87,y+1.82,-11.71,1.59,2.98,.37,j%2?0xa08464:0x584438)
    }
   }
   box(0,23.12,0,19,.12,23.9,0xe1f7ff,0,lit);
   for(let j=-6;j<=6;j++)box(j*1.49,22.84,0,.19,.43,24,bone);
   for(let j=-5;j<=5;j++)box(0,22.56,j*2.25,19.5,.35,.16,milk);
   box(0,2.05,-11.69,18,4.1,.61,0x483a2b);
   text(0,3.1,-11.33,10,.94,'〒  東京中央郵便局    JAPAN POST','#b72d20','#ffffff',0,'sans-serif');
   for(let j=-4;j<=4;j++){
    box(j*1.68,1.2,-11.26,1.51,2.4,.18,glass);
    box(j*1.68,1.72,-9.9,.45,.31,.14,rail)
   }
   block(0,-10.91,15.5,2.28);shadow(0,-9.99,18,2.3);
   box(0,.54,-10.1,15.5,1.08,.72,milk);
   box(0,1.13,-10.1,15.54,.135,.86,brown);
   for(let x of [-5.33,5.33]){
    shadow(x,-6.51,2.44,2.18);block(x,-6.51,.91,.84);
    cyl(x,.23,-6.51,.44,.43,rail);box(x,.992,-6.51,.93,1.24,.8,0xcc3324);
    for(let q of [-1,1])box(x+.216*q,1.42,-6.098,.37,.12,.036,ebon);
    text(x,1.05,-6.095,.74,.28,'〒  POST','#cc3324','#ffffff',0,'sans-serif')
   }
   box(0,7.96,-8.73,8.01,5.46,.47,0xede8d8);
   clock(0,8.91,-8.31,1.39);
   text(0,6.49,-8.48,7.74,1.63,'K I T T E','#eee9dd','#262721',0,'sans-serif')
 }
 function maruHall(){
   // West-side access to the B1 walk. The lift landing switches rooms.
   box(-12.96,1.7,-.3,.57,3.4,3.19,0x372e29);block(-12.96,-.3,.57,3.19);
   for(const k of [-1,1]){
    box(-12.61,1.29,-.3+k*.589,.12,2.58,1.139,0xb7ada0);
    box(-12.58,1.63,-.3+k*1.37,.21,3.26,.095,0xffe1aa,0,lit)
   }
   text(-12.49,2.961,-.3,2.51,.444,'B1　丸チカ　↓','#353332','#fff7df',H);
   text(-12.47,1.46,1.105,.202,.29,'▼','#191813','#fff6be',H);

   framed(0,9.21,-11.82,27.5,9.72,0);
   for(let s of [-1,1]){
    if(s<0)framed(s*13.77,6.96,0,23.71,13.83,-H*s);
    else {
     framed(s*13.77,9.44,0,23.71,9.48,-H*s);
     for(let j=0;j<3;j++)shop(s,(j-1)*7.62,['丸ビル  MARUNOUCHI','１Ｆ   丸 キューブ','総合案内  INFORMATION'][j],'#e3c58c')
    }
    for(let z of [-10,-4,2,8]){
     box(12*s,7,z,.66,14,.68,0x90816f);
     box(11.62*s,6.99,z,.1,13.83,.15,0xffecb0,0,lit);block(s*12,z,.85,.76)
    }
    for(let z of [-6.5,1.5,9.4])plant(s*10.26,z,1.63);
    for(let z of [-3,4.9]){
      const x=s*7.59;
      sofa(x,z-1.44,3.11,0,0x34625e);sofa(x,z+1.44,3.11,PI,0x34474c);
      block(x,z,2,.91);shadow(x,z,3.64,1.95);box(x,.43,z,1.68,.75,.42,ebon);
      box(x,.84,z,2.06,.116,.92,oak);
      for(let q of [-1,1]){cyl(x+q*.68,.924,z,.32,.033,bone);cyl(x+q*.68,1.01,z,.159,.161,bone);cyl(x+q*.68,1.094,z,.132,.014,0x613423)}
      flowers(x,.917,z,.29,16);
      light(x,z,3.81,1.24)
    }
   }
   box(0,4.94,-10.03,28,.59,3.91,0x736554);
   box(0,5.79,-8.16,28,1.11,.11,glass);box(0,6.41,-8.16,28,.11,.19,rail);
   for(let i=-8;i<=8;i++)box(i*1.65,5.78,-8.08,.1,1.14,.12,rail);
   box(0,2.36,-11.67,24,4.63,.66,0x302821);
   for(let i=-8;i<=8;i++){
    const x=i*1.29;
    for(let j=0;j<3;j++){
     box(x,.95+j*.68,-11.11,1.28,.087,.42,brass);
     for(let n=-2;n<=2;n++){
      const h=.21+.29*random();
      add(cone,x+n*.212,1+j*.68+h/2,-11.09,.143,h,.143,[0x50634c,0x996b3c,0xb89c75,milk][Math.floor(random()*4)])
     }
    }
    box(x,1.67,-10.86,.065,2.75,.104,oak);
    if(i%2===0){cyl(x,3.79,-9.63,.038,1.89,rail);add(cone,x,2.91,-9.63,.6,.49,.6,brass);cyl(x,2.631,-9.63,.42,.071,gold,lit)}
   }
   box(0,.64,-9.31,21,1.28,1.13,0x704e37);block(0,-10.35,21,3.13);
   for(let i=-49;i<=49;i++)box(i*.208,.64,-8.727,.058,1.27,.056,brass);
   box(0,1.33,-9.31,21.18,.13,1.27,ebon);shadow(0,-9.19,24.36,2.76);
   for(let x of [-7,-3,3,7]){box(x,1.713,-9.24,1.23,.63,.59,iron);box(x,1.65,-8.91,1.15,.33,.09,rail)}
   text(0,3.84,-11.32,11.5,1.28,'THE  FRONT  ROOM','#302821','#ffeac0');
   text(0,4.91,-8.055,6.6,.53,'丸ビル    MARUNOUCHI  BUILDING','#736554','#fff9e8');
   for(let i=0;i<4;i++){
    const r=1.93+i*.76,y=6.52+i*1.08;
    const g=new T.TorusGeometry(r,.089,5,54);add(g,0,y,-1.8,1,1,1,0xffdc98,0,lit,H+.16*cos(i),.11*i);g.dispose();
    for(let s of [-1,1])cyl(s*r,(high+y)/2,-1.8,.037,high-y,iron)
   }
 }
 function ryokan(){
   // Tatami and bamboo shoe cabinets, paper shades and a gilt screen painted in autumn colours.
   for(let s of [-1,1]){
    for(let j=-4;j<=4;j++){
     const z=j*2.58;
     box(s*13.12,2.91,z,1.14,5.82,2.55,ebon);
     if(s<0)for(let k=-1;k<=1;k++)for(let h=0;h<9;h++){
      const col=[0x905f3b,0x744827,0x7f5431][Math.floor(random()*3)];
      box(-12.41,.42+h*.52,z+.831*k,.28,.494,.796,col);
      box(-12.24,.42+h*.52,z+.831*k,.081,.093,.228,ebon);
      box(-12.19,.414+h*.52,z+.831*k,.03,.041,.13,brass)
     }
     else{
      box(12.52,2.58,z,.12,4.74,2.48,0xffdfa9,0,lit);
      for(let k=-2;k<=2;k++)box(12.42,2.61,z+k*.46,.073,4.78,.038,brown);
      for(let k=-4;k<=4;k++)box(12.42,2.61+.51*k,z,.071,.05,2.51,brown)
     }
     box(s*12.35,3.2,z+1.29,.51,6.4,.19,wood);
     box(0,6.24,z,26,.28,.22,brown)
    }
    block(s*13.06,0,1.92,24);
    box(s*11.81,5.44,0,1.13,1.9,24,wood);
    for(let z of [-8,-3,2,7]){
     const x=s*9.71;
     box(x,.86,z,.69,1.58,.69,0xffd58c,0,lit);
     for(let t of [-1,1])for(let q of [-1,1])box(x+t*.35,.86,z+q*.35,.06,1.67,.06,ebon);
     for(let y of [.084,1.67])box(x,y,z,.8,.11,.8,ebon);
     shadow(x,z,2.41,2.41);block(x,z,.81,.81)
    }
    for(let z of [-1.81,4.86])sofa(s*7.12,z,3.71,-H*s,0x393631);
    for(let x of [3.84,8.34])light(s*x,-5.78,3.31,1.71);
    box(s*9.47,3.19,-11.41,7.11,6.34,1.11,brown);
    for(let j=-7;j<=7;j++)box(s*9.5+.42*j,3.2,-10.81,.131,6.35,.15,oak);
    block(s*9.52,-11.4,7.28,1.24);
    plant(s*10.8,-9.75,1.63)
   }
   const screen=canvas(1536,640,(g,w,h)=>{
    for(let i=0;i<12;i++){
     const x=i*128,gold=g.createLinearGradient(x,0,x+128,0);
     gold.addColorStop(i%2,'#d3994d');gold.addColorStop(1-i%2,'#f5d599');
     g.fillStyle=gold;g.fillRect(x,0,127,h)
    }
    function twig(x,y,t,l,n){
      const u=x+cos(t)*l,v=y+sin(t)*l;
      g.lineWidth=n*n*.43;g.strokeStyle='#513026';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
      if(n>1)for(let s of [-1,1])twig(u,v,t+s*random()*.84,l*.816,n-1);
      else for(let j=0;j<8;j++){
        g.fillStyle=['#a23321','#c84018','#e0642e','#88371e','#722719'][Math.floor(5*random())];
        g.beginPath();g.ellipse(u+random()*82-41,v+random()*59-29,4,11,random()*PI,0,PI*2);g.fill()
      }
    }
    twig(-65,647,-.79,246,8);twig(1567,612,-2.27,215,8);
    for(let j=0;j<168;j++){
     g.fillStyle='#b53a1bcc';g.fillRect(random()*w,548+random()*121,15,7)
    }
    g.textAlign='center';g.fillStyle='#301c15';g.font='bold 82px serif';g.fillText('星のや東京',768,327);
    g.font='43px serif';g.fillText('H O S H I N O Y A',768,396)
   });
   plane(0,3,-11.28,11.81,4.92,0,screen);
   box(0,.24,-9.37,11.95,.48,4.79,ebon);block(0,-9.51,11.95,5.23);
   box(0,.5,-9.37,11.95,.066,4.79,oak);
   flowers(-3.82,.56,-8.34,1.51,106,true);
   box(2.81,.96,-7.79,4.51,.87,1.28,brown);box(2.81,1.432,-7.79,4.72,.11,1.49,oak);
   for(let i=-2;i<=2;i++)box(2.81+i*.68,1.523,-7.76,.59,.068,.65,milk)
 }
 if(hotel)hotelHall();else if(inn)ryokan();else if(post)kitteHall();else maruHall();
 finish()
}
