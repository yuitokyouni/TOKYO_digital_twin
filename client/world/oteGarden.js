// West side of the B1 landing. The courtyard and outside escalator are
// sightlines through fixed glazing. Their dimensions are photo estimates.
const H=Math.PI/2,W=0xffffff;
export function drawGarden({tools,ink,flat,steel,h,rise}){
 const {box,panel,quad,beam,finish}=tools('大手町の森　B1 ガラス回廊');
 const y=h+rise,block=(x,b,z,w,height,d,c,m=flat)=>box(x,y+b,z,w,height,d,c,m);
 let seed=549;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const glass=ink(128,256,(g,r,t,grad)=>{
  r(0,0,128,256,grad(0,0,0,256,['#132c43a0','#91c7d849','#b0d1d627','#f2f8eb45']));
  r(0,0,128,256,grad(0,0,128,0,['#def7ff68','#eefcff03','#fcfff406','#5b7c9230']));
  r(2,0,1,256,'#ebfdffaa');r(124,0,2,256,'#12181b9a')
 });
 glass.transparent=true;glass.opacity=.32;glass.depthWrite=false;
 const frames=[-477,-475.6,-473.1,-470.5,-467.5,-465,-462.5,-460,-457.5,-455];
 for(const [i,z] of frames.entries()){
  const next=frames[i+1];
  if(next)panel(-35,y+1.79,(z+next)/2,next-z,3.58,H,W,glass);
  block(-34.98,1.79,z,.155,3.58,.082,0x252d30);
  block(-34.899,1.79,z+.022,.012,3.58,.025,0x829194);
  block(-35.066,1.79,z,.03,3.58,.116,0x344142)
 }
 for(const b of [.052,3.52])block(-34.982,b,-466,.136,.11,22,0x293234);
 // A sunlit canopy above shaded understory. The back and side faces close
 // the court even from close, oblique views down the glazed wall.
 const grove=ink(1024,512,(g,r,t,grad)=>{
  r(0,0,1024,512,grad(0,0,0,512,['#effbff','#e0f6c8','#809b54','#2b5834','#132c21']));
  for(let j=0;j<16;j++){
   const x=rand()*1024,w=2+rand()*7;
   r(x,0,w,512,'#394432a0');r(x,0,w*.25,512,'#dfdbad75');
   for(let i=0;i<6;i++){
    const v=rand()*425+58;
    g.strokeStyle='#3e5037a6';g.lineWidth=w*.34;g.beginPath();
    g.moveTo(x+w*.5,v);g.lineTo(x+(rand()-.5)*124,v-86);g.stroke()
   }
  }
  for(let i=0;i<400;i++){
   const x=rand()*1024,b=rand()*520,l=12+rand()*47;
   const cols=b<162?['#5f904e87','#a1c851ac','#fbffd787','#7eb84491']:
    b<320?['#527b34af','#8cb341a4','#325e36a2','#33905270']:
    ['#3e7834ba','#112e22ba','#325930aa','#77a34f83'];
   for(let j=0;j<72;j++){
    const a=rand()*6.28,s=rand()*l;
    r(x+s*Math.sin(a),b+s*.75*Math.cos(a),1+rand()*6,1+rand()*4,cols[j%4])
   }
  }
 });
 panel(-53,y+6,-466,22,12,H,W,grove);
 for(const z of [-476.99,-455.01]){
  panel(-44,y+6,z,18,12,0,W,grove);
  // Stepped retaining wall hides the lower, shaded ends of the planting.
  for(let i=0;i<7;i++)for(let j=0;j<2+Math.floor(i*.7);j++)
   block(-36.25-i*2.5,.303+.6*j,z+(z<-466?.125:-.125),2.49,.588,.25,i%2?0xbab7aa:0xc3c0b4)
 }
 quad([-53,y+12,-455],[-35,y+12,-455],[-35,y+12,-477],[-53,y+12,-477],W,grove,1,1,0,0);
 panel(-35.02,y+7.79,-466,22,8.42,H,W,grove);
 const deck=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#b9c2bd','#efeee7','#fff9ed','#e8e6da','#a8b1ab']));
  for(let i=0;i<256;i+=32){r(i,0,.48,256,'#6f746d85');r(0,i,.48,256,'#535c5766')}
 });
 quad([-35,y,-455],[-35,y,-477],[-53,y,-477],[-53,y,-455],W,deck,3,2);
 // Two external lanes and three handrails. Only exposed tread surfaces
 // are drawn. The strip of daylight at the top separates them from the trees.
 const X=-40.5,Z=-469,run=9.6,n=30;
 const riser=ink(128,64,(g,r,t,grad)=>{
  r(0,0,128,64,grad(0,0,0,64,['#515d61','#21282a','#141918']));
  for(let i=0;i<128;i+=4)r(i,0,1.8,64,'#080e1566');
  r(0,0,128,6,'#e6c468')
 });
 for(let i=0;i<n;i++){
  const a=X-i*run/n,b=a-run/n,p=y+(i?rise*i/n:.012),q=p+rise/n;
  quad([a,p,Z+1.48],[a,p,Z-1.48],[b,p,Z-1.48],[b,p,Z+1.48],0x697272,flat);
  quad([b,p,Z+1.48],[b,p,Z-1.48],[b,q,Z-1.48],[b,q,Z+1.48],W,riser,4)
 }
 block(-51.55,rise/2,Z,2.9,rise,3,0x7b8377);
 for(const z of [Z-1.45,Z,Z+1.45]){
  const p=(u,b)=>[X-run*u,y+rise*u+b,z];
  if(z!==Z)quad(p(0,-.05),p(1,-rise-.05),p(1,0),p(0,0),0x334041,flat);
  quad(p(0,0),p(1,0),p(1,.87),p(0,.87),0xbbd4d2,steel,5,1);
  for(const b of [.12,.84,.94])beam(p(0,b),p(1,b),b===.12?.22:.09,b===.94?0x161c1c:0xe1e5de);
  block(X,.45,z,.34,.91,.18,0x99a7a3,steel);
  block(X+.174,.65,z,.01,.09,.10,0xaffedb)
 }
 // Stone edge of the garden with a recessed lobby to the right.
 block(-46,5.9,-473.86,8,5.4,6.2,0xaca598);
 for(let i=0;i<9;i++)block(-41.99,3.5+i*.6,-473.86,.06,.587,6.2,i%3?0xc3bbae:0xbeb6a8);
 block(-44.5,1.6,-471.32,5,3.2,1.14,0x767164);
 block(-46,1.6,-474,1,3.2,5,0x5c5041);
 for(let i=0;i<5;i++){
  block(-45.47,1.52,-472.42-i*.88,.08,3.04,.83,i%3?0x393936:0xbc9862);
  block(-43.05,3.16,-472.42-i*.88,.21,.08,.21,0xfff9d2)
 }
 // Alpha-tested sprays on several planes give parallax and irregular tops
 // without instancing a mesh for each leaf.
 const leaves=ink(256,256,(g,r,t,grad)=>{
  for(let i=0;i<23;i++){
   const x=rand()*226+15,v=rand()*124+8,s=72+rand()*100;
   g.beginPath();g.moveTo(s,256);g.lineTo(x,v);g.strokeStyle='#526336';g.lineWidth=2;g.stroke();
   for(let j=0;j<20;j++){
    const f=j/20,px=x*(1-f)+s*f,py=v*(1-f)+256*f;
    const dx=(j%2?1:-1)*(12+rand()*22),dy=rand()*32-17-f*22;
    const c=j>11?'#18482b':i%2?'#398338':'#70a946';
    g.fillStyle=grad(px,py,px+dx,py-dy,[j>9?'#122d25':'#296039',c,i%3?'#81b55c':'#456a36']);
    g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+dx*.72,py-dy-10,px+dx,py-dy);
    g.quadraticCurveTo(px+dx*.52,py+9,px,py);g.fill()
   }
  }
 });
 leaves.alphaTest=.43;
 function bush(x,b,z,w,d,c){
  panel(x,y+b+d/2,z,w,d,H+rand()*.7-.35,c,leaves);
  panel(x,y+b+d*.43,z,w*.79,d*.87,rand()*.6-.3,c,leaves,-1,1)
 }
 for(let row=0;row<6;row++){
  const b=row*.84,x=-40-row*2;
  block(x-1,b/2,-461.26,2,b+.12,12.45,0x435a35);
  for(let j=0;j<12;j++)bush(x-rand(),b,-456-j*.96,2+rand(),1+rand()*1.58,row%2?W:0xabd1bf);
 }
 for(const sign of [-1,1]){
  const z=-466+sign*10.1;
  block(-38.25,.168,z,6.5,.335,1.12,0x797b67);
  for(let i=0;i<7;i++){
   bush(-35.7-i*.91,.25,z,1.35,.6+rand()*.8,0xa3bf8d);
   const x=-35.7-i*.91,b=1.2+Math.floor((Math.abs(x)-35)/2.5)*.6;
   block(x,b/2-.03,z+.47*sign,.914,b-.06,.41,0xb0ad9a);
   bush(x,b-.18,z+.36*sign,1.02,.92+rand()*.4,0xc9e193)
  }
 }
 for(let j=0;j<8;j++){
  const x=-40.5-rand()*6,z=-457-j*1.26;
  beam([x,y,z],[x-.8,y+8,z+.6],.107,0x584f41);
  for(let f=0;f<3;f++)bush(x-.7,3+f,z,3.04,2.5,0xcfeaab)
 }
 // Wavy sage bench, recessed plinth and stepped planters. All
 // furniture stays inside the bench footprint used for B1 collision.
 const oak=ink(128,128,(g,r,t,grad)=>{
  for(let i=0;i<4;i++){
   r(i*32,0,32,128,grad(i*32,0,i*32+32,0,['#5f3a23','#c9915a',i%2?'#dfb788':'#ad7445','#ecbd91']));
   for(let j=0;j<100;j++)r(i*32+rand()*32,rand()*128,rand()*1.3,3+rand()*66,j%2?'#40220e27':'#ffe4b81f')
  }
 });
 // Soft contact shadows under loose stools and the recessed base.
 const shadow=ink(64,64,(g,r)=>{
  const m=g.createRadialGradient(32,32,10,32,32,32);
  m.addColorStop(0,'#281e18d4');m.addColorStop(1,'#281e1800');r(0,0,64,64,m)
 });
 shadow.transparent=true;shadow.depthWrite=false;
 const shadeAt=(x,z,w,d)=>quad([x-w,y+.009,z+d],[x+w,y+.009,z+d],[x+w,y+.009,z-d],[x-w,y+.009,z-d],W,shadow);
 for(let i=0;i<7;i++)shadeAt(-34.42,-465+i,.69,.88);
 // A shared rim gives the cushion and plinth the same outline.
 function seat(x,z,rx,rz,b,top,front,shade,lid,curve=false){
  const N=curve?60:16;
  function point(i,v){
   const a=i*2*Math.PI/N,u=Math.cos(a),w=Math.sin(a);
   const dx=curve?Math.sign(u)*Math.pow(Math.abs(u),.55)*(.88+.12*Math.cos(11*w)):u;
   return [x+rx*dx,y+v,z+rz*w]
  }
  for(let i=0;i<N;i++){
   const a=point(i,b),d=point(i,top),c=point(i+1,top),p=[x,y+top,z];
   const lit=c[2]-d[2]>.47*(c[0]-d[0]);
   quad(a,point(i+1,b),c,d,lit?front:shade,flat);
   if(i%2===0)quad(p,d,c,point(i+2,top),lid,flat)
  }
 }
 seat(-34.43,-462,.409,3.35,.007,.122,0x494237,0x362f28,0x5f5545,true);
 seat(-34.43,-462,.496,3.47,.12,.415,0x879376,0x687358,0xb3be9e,true);
 for(let i=0;i<7;i++){
  const z=-464.55+i*.84,b=.64+(.25*Math.sin(i*.58));
  seat(-34.54,z,.297,.402,.415,b,0x3e554b,0x24382f,0x2e3929);
  bush(-34.55,b-.045,z,.99,.48+rand()*.71,i%2?0xbdccb0:0x8fbe9b);
  if(i%3===1)seat(-34.1,z+.42,.23,.23,.415,.54,0xa9693e,0x915435,0xd69f6d)
 }
 for(const z of [-464.32,-461.32,-460.64,-459.61]){
  shadeAt(-33.84,z,.43,.41);
  block(-33.84,.013,z,.376,.026,.366,0x5e483a);
  block(-33.84,.208,z,.393,.39,.384,0xffeddc,oak);
  for(let i=0;i<4;i++)block(-33.84,.404,z-.144+i*.096,.391,.008,.091,i%2?0xe5b684:0xd9a575)
 }
 finish()
}
