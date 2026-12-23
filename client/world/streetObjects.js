import * as T from '../lib/three.js';

const {abs,cos,sin,PI}=Math,H=PI/2;
export function streetObjects({painted,inst,q,noise,shade,block,sign,signMat}){
 // The timber grain and flowers have their own seed.
 let seed=40819;
 const rf=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ink=(w,h,f,alpha=0)=>new T.MeshLambertMaterial({map:painted(w,h,f),side:T.DoubleSide,alphaTest:alpha});
 function band(c,w,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [v,u] of stops)g.addColorStop(v,u);
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 const cedar=ink(512,64,(c,w,h)=>{
  band(c,w,h,[[0,'#754027'],[.04,'#e9b572'],[.15,'#b67840'],[.86,'#9c5d36'],[.98,'#5b3723']]);
  for(let i=0;i<390;i++){
   const x=rf()*w,y=rf()*h;
   c.strokeStyle=i%2?'#ffe2b42d':'#50180a33';c.lineWidth=.5+rf();c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x+78,y+rf()*4-2,x+133*rf(),y+rf());c.stroke()
  }
  for(const x of [61,451]){
   c.fillStyle='#674b34';c.beginPath();c.arc(x,34,3,0,2*PI);c.fill();
   c.fillStyle='#bfb9a4';c.beginPath();c.arc(x,32,2.3,0,2*PI);c.fill();
  }
 });
 const alloy=ink(64,256,(c,w,h)=>{
  band(c,w,h,[[0,'#707675'],[.1,'#42494a'],[.28,'#353c40'],[.7,'#3e4747'],[.84,'#525655'],[.85,'#202629'],[.86,'#686b69'],[.98,'#313c40'],[1,'#171e21']]);
  noise(c,14)
 });
 const tube=new T.CylinderGeometry(.5,.5,1,6,1,true);
 const taper=new T.CylinderGeometry(.37,.65,1,8,1,true);
 function pipe(points,r,steps=8,n=5){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  return new T.TubeGeometry(path,steps,r,n,false);
 }
 const arm=pipe([[0,.39,.205],[0,.657,.208],[0,.725,.172],[0,.758,.02],[0,.75,-.19],[0,.646,-.22],[0,.391,-.22]],.024,11);
 const leg=pipe([[0,.15,-.229],[0,.384,-.136],[0,.537,-.086],[0,.509,.124],[0,.152,.193]],.034,7);
 const back=pipe([[0,.516,.22],[0,.51,-.056],[0,.565,-.239],[0,.752,-.29],[0,1.014,-.357]],.028,6);
 const wood=new T.BoxGeometry();
 function bench(x,z,a){
  const u=cos(a),v=-sin(a),metal=0x353c3b;
  for(let s of [-1,1]){
   const px=x+u*s*.769,pz=z+v*s*.769;
   for(const g of [arm,leg,back])inst(g,px,0,pz,1,1,1,metal,a);
   for(const t of [-.23,.193])inst(tube,px-v*t,.168,pz+u*t,.124,.05,.124,0x313332);
   shade(px,pz,.41,.94,.167,a);
  }
  for(let i=0;i<8;i++){
   const t=i<5?i*.105-.222:-.231-(i-5)*.03,y=i<5?.571+.005*(i-2)**2:.687+(i-5)*.135;
   inst(wood,x-v*t,y,z+u*t,2.02,i<5?.052:.109,i<5?.093:.051,0xfff7e8,a,cedar,i<5?-.04*(i-2):-.24)
  }
  shade(x-.15,z-.19,2.84,1.43,.168,a);
  block(x,z,abs(u)*1.55+.52,abs(v)*1.55+.52)
 }
 // Jointed granite cladding and a thin metal reveal on a chamfered planter.
 const granite=ink(384,64,(c,w,h)=>{
  band(c,w,h,[[0,'#c2beb4'],[.05,'#a8a597'],[.12,'#918b7f'],[.14,'#3c3d39'],[.18,'#6f726a'],[.80,'#81837e'],[.86,'#64665f'],[.89,'#313b39'],[1,'#242d2e']]);
  for(let i=0;i<w;i+=96){c.fillStyle='#40423e';c.fillRect(i,10,1,47)}
  noise(c,29)
 });
 const plantBody=(()=>{
  const p=[],uv=[],walls=[[-.43,-.5],[-.5,-.31],[-.5,.31],[-.43,.5],[.43,.5],[.5,.31],[.5,-.31],[.43,-.5]];
  for(let k=0;k<8;k++){
   const [x,z]=walls[k],[u,v]=walls[(k+1)%8],w=abs(x-u)+abs(z-v);
   p.push(x,0,z,u,0,v,u,1,v,x,0,z,u,1,v,x,1,z,x,1,z,u,1,v,0,1,0);
   uv.push(0,0,w,0,w,1,0,0,w,1,0,1,0,.32,w,.32,.5,.62);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
 })();
 function planter(x,z,w,d,a,y=.14,h=.39){
  inst(plantBody,x,y,z,w,h,d,0xf5f4ee,a,granite);
  shade(x-.06,z-.12,w*1.48,d*1.85,y+.019,a)
 }
 // Curved lamp neck, teardrop luminaire and hanging local shopping street pennant.
 const arch=pipe([[0,7.48,0],[0,7.78,.033],[0,8.032,.14],[0,8.199,.39],[0,8.271,.78],[0,8.276,1.294]],.062,6,5);
 // CPU renderer reserves SphereGeometry exclusively for the sky dome.
 const cap=new T.BufferGeometry().copy(new T.SphereGeometry(.5,7,4));
 const lantern=new T.MeshLambertMaterial({color:0xfff4d6,emissive:0x77674c});
 const flags=['MARUNOUCHI','OTEMACHI'].map((name,j)=>signMat(128,384,(c,w,h)=>{
  band(c,w,h,[[0,j?'#142e46':'#184042'],[.56,j?'#386687':'#267165'],[1,j?'#6993b3':'#77ab81']]);
  c.strokeStyle='#e8cd94';c.lineWidth=2;
  for(let i=0;i<10;i++){c.beginPath();c.arc(153,184,45+7*i,0,2*PI);c.stroke()}
  c.fillStyle='#fcf8e9';c.font='bold 41px Georgia';c.textAlign='center';c.fillText(j?'O':'M',64,60);
  c.translate(42,211);c.rotate(H);c.font='bold 19px Georgia';c.fillText(name,0,0,178);
 }));
 const limit=ink(128,128,(c,w,h)=>{
  for(let [r,t] of [[63,'#d7dade'],[59,'#c62c31'],[46,'#fffdf8']]){
   c.fillStyle=t;c.beginPath();c.arc(64,64,r,0,PI*2);c.fill()
  }
  c.font='bold 61px sans-serif';c.textAlign='center';c.fillStyle='#194174';c.fillText('40',64,85,79)
 },.35);
 const restriction=ink(128,128,(c,w,h)=>{
  for(let [r,t] of [[63,'#f9f9f2'],[59,'#c62c31'],[47,'#1653a1']]){
   c.fillStyle=t;c.beginPath();c.arc(64,64,r,0,PI*2);c.fill()
  }
  c.strokeStyle='#c62c31';c.lineWidth=11;c.beginPath();c.moveTo(28,28);c.lineTo(100,100);c.stroke()
 },.35);
 function lamp(x,z,a,i){
  const u=cos(a),v=-sin(a);
  inst(taper,x,3.94,z,.172,7.76,.172,0xffffff,a,alloy);
  inst(arch,x,0,z,1,1,1,0x404848,a);
  inst(cap,x-v*1.44,8.248,z+u*1.44,.533,.204,1.018,0x485757,a);
  inst(cap,x-v*1.44,8.198,z+u*1.44,.427,.181,.94,0xffffff,a,lantern);
  inst(taper,x,.522,z,.23,.88,.23,0xffffff,a,alloy);
  shade(x,z,1,1,.166);
  if(i%4===0){
   sign(x+u*.114,3.33,z+v*.114,.694,.694,a+H,limit);
   sign(x+u*.114,2.6,z+v*.114,.61,.61,a+H,restriction);
   sign(x-u*.114,3.33,z-v*.114,.694,.694,a-H,limit);
   sign(x-u*.114,2.6,z-v*.114,.61,.61,a-H,restriction)
  }else if(abs(x+106)<60||abs(z+38)<100||i%5===1){
   for(let y of [3.024,5.35])inst(tube,x+v*.432,y,z-u*.432,.039,.94,.039,0x424940,a,undefined,H);
   const m=flags[z< -310?1:0];
   sign(x+v*.52,4.185,z-u*.52,.736,2.304,a+H,m);
   sign(x+v*.52-u*.005,4.185,z-u*.52-v*.005,.736,2.304,a-H,m)
  }
 }
 const shrubs=ink(256,128,(g,w,h)=>{
  for(let i=0;i<270;i++){
   const x=rf()*w,y=rf()**.53*96+21;
   g.strokeStyle=i%2?'#76813a':'#3f631f';
   g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+rf()*6,103,x+7,y);g.stroke();
   const petal=rf()<.6?'#ffecde':'#f7a7ac';
   for(let j=0;j<6;j++){
    g.beginPath();g.fillStyle=j===5?'#fec34b':petal;
    g.arc(x+7+cos(j*1.257)*2.7,y+sin(j*1.257)*2.7,2.5,0,PI*2);g.fill()
   }
  }
 },.45);
 function verge(x,z,a,w=2){
  for(const s of [-1,1])inst(q,x+sin(a)*.36*s,.676,z+cos(a)*.36*s,w,.48,1,0xfffde6,a,shrubs,s*.43)
 }
 // Round bistro tables and bentwood chairs occupy a narrow strip by shopfronts,
 // leaving the tactile path and building approaches clear.
 const disc=new T.CylinderGeometry(.5,.5,1,13);
 const backrest=pipe([[-.195,.515,-.152],[-.21,.813,-.16],[-.149,.936,-.2],[0,.969,-.24],[.149,.936,-.2],[.21,.813,-.16],[.195,.515,-.152]],.019,9);
 const canopy=(()=>{
  const pos=[],rgb=[];
  for(let i=0;i<10;i++){
   const a=i*PI/5,b=a+PI/5;
   const A=[cos(a),0,sin(a)],B=[cos(b),0,sin(b)];
   const c=[cos(a)*.35,.268,sin(a)*.35],d=[cos(b)*.35,.268,sin(b)*.35];
   const low=[cos(a),-.126,sin(a)],middle=[.96*cos((a+b)*.5),-.168,.96*sin((a+b)*.5)],high=[cos(b),-.126,sin(b)];
   pos.push(0,.434,0,...d,...c,...A,...c,...d,...A,...d,...B,...A,...B,...middle,...A,...middle,...low,...B,...high,...middle);
   for(let j=0;j<18;j++)rgb.push(...Array(3).fill((i%2?.88:1)*(j<9?1:.81)))
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();return g;
 })();
 const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const chalk=signMat(192,288,(c,w,h)=>{
  c.fillStyle='#905939';c.fillRect(0,0,w,h);c.fillStyle='#1e3835';c.fillRect(7,7,w-14,h-14);
  c.strokeStyle='#ded7b7';c.lineWidth=2;c.strokeRect(15,15,w-30,h-30);
  c.fillStyle='#fff5cf';c.textAlign='center';
  c.font='italic bold 39px Georgia';c.fillText('Café',96,69);
  c.font='23px Georgia';c.fillText('TERRACE',96,98);c.fillText('OPEN',96,245);
  c.beginPath();c.moveTo(56,151);c.lineTo(124,151);c.bezierCurveTo(124,206,56,206,56,151);c.stroke();
  c.beginPath();c.arc(127,163,11,-1.6,1.6);c.stroke();c.fillRect(51,196,91,3);
  for(const x of [75,90,105]){c.beginPath();c.moveTo(x,144);c.bezierCurveTo(x-8,131,x+14,128,x+3,117);c.stroke()}
 });
 function café(x,z,i){
  const metal=0x3f443f,steam=0xe7dfd6,honey=0xb57643;
  shade(x,z,2.32,3.24,.175);shade(x-.84,z-1.08,3.34,3.13,.167);
  inst(disc,x,.874,z,.838,.049,.838,0xbb915c);
  inst(disc,x,.177,z,.524,.077,.524,metal);
  inst(tube,x,1.454,z,.077,2.62,.077,metal);
  inst(canopy,x,2.38,z,1.16,.93,1.16,i<3?0xf6dfad:0x26625b,.16,fabric);
  inst(cap,x,2.8,z,.092,.09,.092,metal);
  for(const s of [-1,1]){
   const a=(s>0?PI:0)+s*.112,px=x+.081*s,pz=z+.793*s;
   inst(disc,px,.579,pz,.462,.053,.462,honey);
   inst(backrest,px,0,pz,1,1,1,honey,a);
   for(let side of [-1,1])for(let t of [-1,1])inst(tube,px+side*.14,.364,pz+t*.14,.03,.464,.03,metal,a,undefined,-.115*t,.112*side);
   inst(disc,x+s*.063,.905,z+.231*s,.183,.019,.183,steam);
   inst(taper,x+s*.063,.957,z+.231*s,.114,.09,.114,steam,0,undefined,PI);
   inst(disc,x+s*.063,1.003,z+.231*s,.112,.007,.112,0x60381e)
  }
  if(i===0||i===3){
   const offset=z-1.57;
   inst(q,x,.702,offset,.57,.867,1,0xffffff,PI-.29,chalk,.134);
   inst(q,x-.01,.702,offset+.033,.57,.867,1,0xffffff,-.29,chalk,-.134);
   for(let d of [-1,1]){
    inst(tube,x+d*.225,.594,offset+d*.071+.007,.036,1.05,.036,0xa97443,PI-.29,undefined,.136);
    inst(tube,x+d*.225,.594,offset+d*.071+.173,.036,1.05,.036,0xa97443,PI-.29,undefined,.4)
   }
   shade(x,offset,.86,.89,.175);
   block(x,offset,.61,.32)
  }
  block(x,z,1.03,2.16)
 }
 function bollard(x,z){
  inst(taper,x,.497,z,.176,.88,.176,0xffffff,0,alloy);
  inst(tube,x,.822,z,.161,.058,.161,0xecc96b);
  inst(cap,x,.925,z,.14,.095,.14,0x697575);
  shade(x-.079,z-.092,.71,.76,.177)
 }
 return {bench,planter,lamp,verge,café,bollard}
}
