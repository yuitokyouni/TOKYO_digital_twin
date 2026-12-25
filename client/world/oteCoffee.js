// B1, Mita line. The sign, print, food and finishes are drawn locally.
// The two light boxes share one stencil, turned 90 degrees on the pier.
const W=0xffffff,H=Math.PI/2;
function stencil(g,r,x,y,scale,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 for(const [i,s] of [...'DOUTOR'].entries()){
  g.save();g.translate((i-2.5)*101,s==='O'&&i===4?-14:0);
  const bean=i===4;
  if(bean)g.rotate(.27);
  const c=bean?'#ffd51b':'#e9f1ff';
  g.shadowColor=bean?'#f6b7006b':'#bedbff75';g.shadowBlur=6;
  const piece=(x,y,w,h,radii)=>{
   g.beginPath();g.roundRect(x,y,w,h,radii);g.fillStyle=c;g.fill()
  };
  if(s==='T'){
   piece(-51,-62,102,35,19);piece(-34,-42,68,104,[0,0,33,33])
  }else if(s==='R'){
   piece(-39,-62,46,124,[14,0,0,14]);piece(-11,-62,49,61,[0,28,28,0]);piece(-11,-5,50,67,[0,30,15,0])
  }else piece(-40,-62,80,124,s==='D'?[12,40,40,12]:s==='U'?[10,10,40,40]:40);
  g.shadowBlur=0;r(-3,-64,6,129,'#11151b');g.restore()
 }
 g.restore()
}
function foodPrint(g,r,grad){
 let seed=777;
 const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
 function oval(x,y,w,h,color,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fillStyle=color;g.fill()
 }
 function toast(x,y,size,kind){
  g.save();g.translate(x,y);g.scale(size,size);g.rotate(kind===1?-.21:.15);
  oval(4,30,131,64,'#58201652');
  function slice(y,top){
   function loaf(shift,color,inset=1){
    g.save();g.translate(0,y+shift);g.scale(inset,inset);
    g.beginPath();g.moveTo(-114,-26);
    g.bezierCurveTo(-94,-40,-29,-49,63,-54);g.bezierCurveTo(102,-56,114,-33,118,-9);
    g.lineTo(103,22);g.quadraticCurveTo(30,49,-71,48);g.quadraticCurveTo(-120,36,-114,-26);
    g.fillStyle=color;g.fill();g.restore()
   }
   loaf(22,grad(0,y+4,0,y+74,['#95411b','#eb9c46','#a34d1a']));
   loaf(13,'#f5bc6e',1);loaf(6,'#c27932',1);
   loaf(3,grad(0,y-50,0,y+52,['#edb464','#fff3cc','#f9d598','#ffe7ad']),.96);
   if(!top)return;
   for(let i=0;i<230;i++){
    const a=random()*6.28,d=Math.sqrt(random()),u=93*Math.sin(a)*d,v=40*Math.cos(a)*d;
    oval(u,y+v-u*.09,random()*6,.6+random()*2,i%4?'#d17b213f':'#fffbe382')
   }
  }
  slice(26,false);
  if(kind===0)for(let j=0;j<48;j++){
   const a=j*2.4;
   oval(100*Math.cos(a),40+42*Math.sin(a),14+random()*9,9,['#70a020','#95b82d','#517718','#b4d347'][j%4],a)
  }
  for(let j=0;j<3;j++){
   const y=32-j*11;
   oval(0,y+5,107,47,['#c5492b','#a83822','#d78045'][kind]);
   oval(0,y,107,46,['#f17f64','#ffb2a0','#f6d46d'][kind]);
   for(let k=0;k<10;k++)oval(-89+19*k,y+24+Math.sin(.38*k)*10,16,10+random()*7,j%2?'#e98871':'#ffbea1',random()-.6)
  }
  if(kind!==1){
   for(let i=0;i<42;i++)oval((random()-.5)*155,random()*29+6,20,13,i%4?'#fff4c9':'#ffca45');
   for(let i=0;i<90;i++)oval((random()-.5)*157,random()*42+7,1+random(),1.7,'#78352b')
  }
  slice(-54,true);g.restore()
 }
 function cup(x,y,size){
  g.save();g.translate(x,y);g.scale(size,size);
  oval(5,25,70,29,'#55281861');oval(0,20,70,26,'#fff9e9');
  oval(40,0,20,19,'#fff');oval(40,0,13,12,'#9a805f');
  oval(0,0,44,38,grad(-44,0,44,0,['#e4d8bb','#fff','#bda68a']));
  oval(0,-18,44,21,'#fff');oval(0,-18,39,16,'#622f17');oval(-2,-16,36,14,'#29170e');oval(-20,-22,10,3,'#a48263',-.2);
  g.restore()
 }
 return {cup,toast}
}
function prints(ink){
 const breakfast=ink(320,768,(g,r,t,grad)=>{
  const {toast,cup}=foodPrint(g,r,grad);
  r(0,0,320,768,'#f5f6ef');
  for(let i=0;i<3;i++){
   const y=8+i*251;
   g.save();g.beginPath();g.rect(84,y,236,247);g.clip();
   r(84,y,236,247,grad(84,y,285,y+255,['#ebe3d1','#fff9db',['#65881e','#b9472b','#a03219'][i]]));
   ovalPlate(g,240,y+112,152,115);
   toast(228,y+111,1.04,i);g.restore();
   t('ABC'[i],101,y+218,30,30,'#342d22');t(['ハムタマゴサラダ','パストラミポーク','ホットモーニング'][i],206,y+219,16,165,'#221b19')
  }
  r(10,42,62,7,'#eeb123');r(16,32,48,7,'#f6c34f');
  for(const [i,s] of [...'モーニングセット'].entries()){
   if(s==='ー')r(39,105,5,39,'#1c1b18');else t(s,41,79+i*45,43,53,'#1c1b18')
  }
  t('¥480〜',42,456,24,74,'#201d18');t('ドリンク付',42,479,13,69,'#201d18');
  cup(42,564,.54);stencil(g,r,41,721,.11);
  r(0,0,320,768,grad(0,0,320,0,['#38241924','#fff1','#fff2','#311a0e1a']))
 });
 const menus=ink(512,400,(g,r,t,grad)=>{
  const {toast,cup}=foodPrint(g,r,grad);
  r(0,0,512,400,'#f5f3e6');
  r(0,0,254,40,'#182526');t('テイクアウトできます',127,21,21,235);
  t('モーニング・セット',127,69,27,238,'#372624');
  r(9,91,236,160,'#d4ae6e');toast(128,173,.76,0);
  toast(69,312,.45,1);toast(185,312,.43,2);
  r(8,371,238,20,'#934723');stencil(g,r,383,28,.2);
  for(let j=0;j<4;j++){
   const y=58+j*77;t(['COFFEE','ESPRESSO','TEA','FOOD'][j],389,y,13,128,'#692c12');
   for(let i=0;i<3;i++)for(let k=0;k<2;k++){
    const x=269+k*121;r(x,y+12+i*15,58+8*((j+k+i)%4),3,'#786556');r(x+87,y+12+i*15,17,4,'#37291d')
   }
  }
  cup(303,363,.43);toast(392,364,.28,2);toast(467,364,.26,0)
 });
 const transom=ink(864,192,(g,r,t,grad)=>{
  const {toast,cup}=foodPrint(g,r,grad);
  for(let i=0;i<4;i++){
   let x=i*216;
   r(x,0,216,192,grad(x,0,x+130,185,['#ffda91',['#572519','#852310','#482e20','#154065'][i]]));
   t(['ブレンドコーヒー','ミラノサンド','モーニングセット','カフェ・ラテ'][i],x+108,25,20,192);
   if(i===0||i===3)cup(x+110,111,1.12);else toast(x+110,112,.67,i-1);
   r(x,0,7,192,'#29150f')
  }
 });
 return {breakfast,menus,transom}
}
function ovalPlate(g,x,y,w,h){
 g.beginPath();g.ellipse(x,y,w,h,-.1,0,Math.PI*2);g.fillStyle='#faf9ef';g.fill()
}

function finishes(ink){
 const mark=ink(768,224,(g,r)=>{
  r(0,0,768,224,'#101114');stencil(g,r,384,118,1.22)
 });
 mark.map.name='ote-coffee-sign';
 const blade=ink(192,672,(g,r)=>{
  r(0,0,192,672,'#101114');stencil(g,r,96,336,1,H)
 });
 const brick=ink(640,320,(g,r,t,grad)=>{
  r(0,0,640,320,'#a28067');
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
   const y=j*32,x=i*80;
   r(x+1,y,78,31,grad(x,y,x,y+30,['#fffced','#f5dbc2','#fffbea','#bea086']));
   r(x+6,y+5,68,21,'#efdacc')
  }
  r(0,0,640,320,grad(0,0,0,320,['#74462f8a','#fff2cb8c','#bc704929','#36201888']))
 });
 const joinery=ink(320,224,(g,r,t,grad)=>{
  r(0,0,320,224,grad(0,0,0,224,['#29130b','#512d21','#6f4330','#331b14']));
  for(let k=0;k<80;k++)r((k*169)%320,0,2,224,k%3?'#24060015':'#e88d4d0f');
  for(let k=0;k<5;k++){r(k*64,0,4,224,'#2a1411');r(k*64+4,0,2,224,'#9f5e39')}
 });
 const terracotta=ink(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,'#351d17');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=64*i,y=64*j;
   r(x,y,62,62,['#8e5640','#844838','#7d4335','#703c2d'][(j*7+i*3+i*j)%4]);
   r(x,y,62,1,'#ca8667');r(x,y+1,1,61,'#cc8d71')
  }
  r(0,0,512,512,grad(0,0,0,512,['#210d0be8','#15080929','#f5c68229','#1d0b09b0','#16030016']))
 });
 const haze=ink(192,320,(g,r,t,grad)=>{
  r(0,0,192,320,grad(0,0,0,320,['#c2dfdb14','#e5efe223','#b0a48339','#9a9b90e5','#706f66fa']));
  r(0,0,192,320,grad(0,0,192,0,['#280e08aa','#48372700','#2f100980']));
  r(4,3,5,314,'#fffbf51a')
 });
 haze.transparent=true;haze.depthWrite=false;haze.opacity=.88;
 const merci=ink(256,72,(g,r)=>{
  g.font='italic 61px Georgia,serif';g.textAlign='center';g.fillStyle='#338151';g.fillText('Merci',127,55,216);
  r(212,22,6,6,'#df6477')
 });
 merci.alphaTest=.38;
 return {mark,blade,brick,joinery,terracotta,haze,merci}
}

// Along local +X, from the repair kiosk to the angled cafe windows.
// Local +Z faces out towards the Otemachi ticket gates across the aisle.
export function drawCoffee(tools,ink,flat,steel,h,origin){
 const k=tools('都営大手町店',...origin,-H);
 const {panel,box,beam,quad}=k;
 const b=(x,y,z,w,l,d,c,m=flat)=>box(x,h+y,z,w,l,d,c,m);
 const face=(x,y,z,w,l,c,m=flat)=>panel(x,h+y,z,w,l,0,c,m);
 const {mark,blade,brick,joinery,terracotta,haze,merci}=finishes(ink);
 const {breakfast,menus,transom}=prints(ink);
 const dark=0x271516,metal=0xc9beb2,black=0x101114;
 // Continuous shell to the neighbouring kiosk, including the deep return.
 b(-2.93,1.624,-2.14,.105,3.248,4.30,0x573932,joinery);
 b(-2.96,2.965,-1.05,.104,.63,2.16,black);
 b(-3.02,2.63,-1.05,.03,.035,2.14,0xd5992b);
 b(0,3.14,-2.12,5.94,.22,4.28,0x785944);
 b(0,.017,-2.15,5.91,.034,4.30,dark);
 quad([-2.96,h+.042,.105],[2.97,h+.042,.105],[2.97,h+.042,-4.30],[-2.96,h+.042,-4.30],W,terracotta,1.6,1);
 b(0,1.615,-4.37,5.95,3.23,.09,dark);
 panel(0,h+1.57,-4.30,5.86,2.89,0,W,brick,2.6,1.85);
 // The counter sits well behind the sliding doors. Lightboxes, espresso
 // machines, stacked paper cups and the bakery have their own depth.
 b(.08,2.58,-4.09,4.97,1,.24,0x351d18);
 for(const x of [-1.07,1.19])face(x,2.53,-3.95,2.23,.76,W,transom);
 b(0,2.04,-4.01,4.73,.036,.19,0xffefcb);
 b(-.11,.48,-3.91,5.33,.96,.57,0x99928a,steel);
 for(const [i,x] of [-2.3,-1.62,-.9,-.15,.6,1.36,2.04].entries()){
  const pale=i%3===0;
  b(x,1.29,-3.94,.61,.75,.53,pale?0x98817b:0x292225);
  b(x,1.24,-3.66,.54,.42,.024,0x161012);
  b(x,1.49,-3.61,.59,.156,.16,pale?0xe6c8ac:0x5f4c42,steel);
  for(let j=-1;j<=1;j++){
   b(x+j*.14,1.51,-3.521,.064,.046,.017,j?0xffe69b:0x92342b);
   b(x+j*.145,1.34,-3.57,.056,.16,.052,0x7b7166);
   b(x+j*.135,1.703,-3.9,.1,.11,.113,0xffefdc);
   b(x+j*.135,1.684,-3.83,.113,.021,.032,0xc9b59c)
  }
  b(x,1.05,-3.59,.54,.048,.22,metal)
 }
 b(.06,.52,-2.68,5.58,.94,.69,0x402820);
 panel(.06,h+.55,-2.322,5.5,.89,0,W,joinery,3.4,1);
 b(.06,.139,-2.30,5.58,.165,.05,0x625953,steel);
 b(.06,1,-2.68,5.65,.087,.82,0xf3c799);
 // Side shelving and tableware continue behind the glass.
 for(let j=0;j<3;j++){
  const y=1.18+j*.34;
  b(3.53,y,-3.963,1.746,.061,.409,0x452619);
  b(3.53,y-.035,-3.941,1.64,.017,.05,0xffd192);
  for(let i=0;i<8;i++){
   const x=2.829+.20*i;
   b(x,y+.115,-3.955,.141,.167,.155,[0xd4c4ae,0x91593c,0xf2d6a6,0x705334][(i+j)%4]);
   b(x,y+.205,-3.956,.143,.028,.16,0x392321)
  }
 }
 b(.06,.945,-2.29,5.61,.039,.06,0x9f694b);
 for(const x of [.38,1.62]){
  b(x,1.17,-2.59,.19,.28,.19,0x241b1a);
  b(x,1.38,-2.65,.475,.33,.105,0x2d1c1b);
  face(x,1.39,-2.589,.36,.19,0x776b56);
  face(x,1.42,-2.58,.31,.095,0x211f21);
  for(let i=0;i<5;i++)face(x-.11+.053*i,1.42,-2.57,.038,.012,0xd9ffbb);
  b(x+.32,1.17,-2.5,.095,.24,.124,0xf6eedb);
  for(let j=0;j<9;j++)b(x+.32,1.15+.02*j,-2.5,.11,.006,.132,0xc49f85)
 }
 for(const x of [-1.77,-.45])b(x,1.43,-2.52,.055,.8,.046,metal,steel);
 for(let i=0;i<3;i++){
  const y=1.062+.24*i;
  b(-1.11,y,-2.63,1.36,.035,.4,0xffdfad);
  for(let j=0;j<7;j++){
   const x=-1.663+j*.185;
   b(x,y+.088,-2.61,.149,.134,.26,[0xda975b,0xa45836,0xeac78e][(j+i)%3]);
   b(x,y+.104,-2.47,.087,.08,.023,0xfff3d5)
  }
 }
 b(-1.11,1.8,-2.63,1.36,.057,.4,0xfff6d9);
 for(const x of [-2,-.65,.65,2]){
  b(x,2.98,-1.63,.79,.085,.56,0x493326);
  b(x,2.925,-1.63,.71,.04,.46,0xfff0ce)
 }
 // Glazed seating runs along the chamfer of the PLATEAU room.
 b(5.61,1.62,-4.26,5.4,3.24,.09,W,joinery);
 for(const [y,c] of [[.046,0x715541],[3.04,0x9a7755]]){
  quad([2.95,h+y,-.05],[8.33,h+y,-4.24],[2.95,h+y,-4.24],[2.95,h+y,-.05],c,flat)
 }
 const angle=Math.atan2(.839,1.071);
 panel(5.6575,h+2.91,-2.1475,6.81,.748,angle,0xc1b6a3,flat);
 for(let i=0;i<=5;i++){
  const x=2.98+1.071*i,z=-.05-.839*i;
  b(x,1.29,z,.104,2.52,.104,dark);
  if(!i)continue;
  for(const [y,d] of [[2.51,.116],[.10,.15]])beam([x,h+y,z],[x-1.071,h+y,z+.839],d,dark);
  panel(x-.5355,h+1.3,z+.4195,1.36,2.37,angle,W,haze);
  if(i<4){
   b(x-.46,2.965,z-1.01,.37,.09,.37,0xffe8ad);
   b(x-.65,.235,z-.73,.105,.41,.11,0x302521);
   b(x-.65,.084,z-.73,.39,.05,.36,0x302521);
   b(x-.46,.71,z-1.01,.64,.052,.6,0xc59e71);
   b(x-.46,.365,z-1.01,.064,.73,.064,dark);
   b(x-.65,.46,z-.73,.39,.08,.39,0x64412b);
   b(x-.65,.64,z-.54,.4,.45,.066,0x624230)
  }
 }
 panel(3.548,h+2.328,-.42,.99,.255,angle,W,merci);
 // One face-mounted sign and a much deeper left pier with the same lettering.
 b(0,2.925,-.017,5.98,.702,.235,black);
 b(.402,2.622,.108,5.15,.031,.03,0xffcd17);
 face(.397,2.956,.109,1.872,.52,W,mark);
 b(-2.584,1.326,-.093,.817,2.625,.385,black);
 face(-2.584,1.538,.109,.742,2.08,W,blade);
 b(-2.584,.063,.05,.826,.069,.13,0x897e6b,steel);
 b(-1.624,1.31,-.24,1.099,2.523,.574,0xb6af9e);
 face(-1.624,1.38,.064,.993,2.215,0xc8c4b5);
 face(-1.624,1.38,.085,.902,2.12,0xf8eedd,breakfast);
 for(const y of [.311,2.45])b(-1.624,y,.092,.94,.027,.038,metal,steel);
 b(.948,2.526,-.25,4.07,.10,.69,dark);
 b(-.997,1.27,-.408,.165,2.46,.958,dark);
 for(const x of [-.918,-.258,1.254,2.01,2.93])b(x,1.267,-.475,.098,2.46,.13,0x301915);
 b(1.262,1.19,-.38,.041,.36,.069,metal,steel);
 b(.971,.072,-.405,3.95,.036,.136,metal,steel);
 for(const [x,w] of [[-.595,.595],[1.635,.693],[2.472,.82]]){
  face(x,1.28,-.464,w,2.38,W,haze);
  b(x,.135,-.468,w,.139,.108,dark)
 }
 panel(-.613,h+1.84,-.395,.444,.66,0,0xc4bdaa,menus,.5,1,.5);
 // Two sloping, framed menu boards on castors, just outside the doorway.
 for(let i=0;i<2;i++){
  const x=-.68+.585*i,z=.238-i*.12;
  const p=(u,y,d)=>[x+u,h+y,z+d-u*.19];
  for(const side of [-1,1]){
   const u=side*.282;
   beam(p(u,.066,.08),p(u,1.744,-.191),.036,metal);
   beam(p(u,.063,-.337),p(u,1.713,-.191),.028,metal);
   beam(p(u,.065,-.341),p(u,.065,.099),.03,metal);
   b(x+u,.057,z+.082-u*.19,.061,.079,.078,0x221c19)
  }
  for(const [y,d] of [[.714,.003],[1.751,-.188]])beam(p(-.286,y,d),p(.286,y,d),.05,metal);
  quad(p(-.282,.73,.01),p(.282,.73,.01),p(.282,1.736,-.174),p(-.282,1.736,-.174),W,menus,.5,1,.5*i)
 }
 k.solid(-.413,.168,1.215,.471);
 const bx=2.383;
 for(const y of [.247,2.223])b(bx,y,y<1?.164:.058,.902,.022,.061,metal,steel);
 for(let i=0;i<6;i++){
  const x=bx-.444+i*.148,a=.156+Math.sin(i*2.13)*.014;
  const v=.156+Math.sin((i+1)*2.13)*.014;
  quad([x,h+.25,a],[x+.148,h+.25,v],[x+.148,h+2.228,v-.113],[x,h+2.228,a-.113],i===1||i===4?0xf3f0eb:W,breakfast,1/6,1,i/6)
 }
 for(const s of [-1,1]){
  b(bx+.26*s,.078,.12,.166,.089,.413,0x514f4a,steel);
  b(bx+.26*s,.195,.093,.068,.227,.07,metal)
 }
 k.solid(bx,.106,.905,.416);
 drawSoffit(k,b,face,ink,flat,h);
 contactShadows(k,ink,h);
 k.finish()
}

// Brushed metal strips and a soft reflection of the two lightboxes. The
// lowered lining ends before the existing pair of aisle light tracks.
function drawSoffit(k,b,face,ink,flat,h){
 const liner=ink(960,320,(g,r,t,grad)=>{
  r(0,0,960,320,grad(0,0,0,320,['#afa99b','#7f776c','#615c55','#474344','#272425']));
  for(const [x,y,w,v,c] of [[171,310,145,64,'#27dcffe8'],[559,224,142,53,'#b5dfffaa'],[585,223,22,48,'#ffcc00dd'],[635,104,302,60,'#ffffffae']]){
   g.save();g.translate(x,y);g.scale(w,v);
   const glow=g.createRadialGradient(0,0,0,0,0,1);
   glow.addColorStop(0,c);glow.addColorStop(1,'#fff0');r(-1,-1,2,2,glow);g.restore()
  }
  for(let i=0;i<60;i++){
   const x=i*16;
   r(x,0,1,320,'#211e1b');r(x+1,0,1,320,'#f8f8ee6b');
   r(x+2,0,14,320,['#ffffee08','#27231813','#504c330c','#c7bfa916'][i%4])
  }
 });
 k.quad([-6,h+3.201,-1.35],[5,h+3.201,-1.35],[5,h+3.201,2.81],[-6,h+3.201,2.81],W,liner);
 b(-.5,3.234,2.804,11,.091,.043,0x888177);
 for(const x of [-3.94,.614,1.903,4.12]){
  b(x,3.156,1.36,1.288,.077,.221,0x959187);
  k.quad([x-.62,h+3.106,1.25],[x+.62,h+3.106,1.25],[x+.62,h+3.106,1.47],[x-.62,h+3.106,1.47],W,flat)
 }
 b(-1.75,3.185,1.355,1.34,.037,.425,0x242324);
 for(let j=0;j<11;j++)b(-1.75,3.161,1.169+j*.037,1.34,.019,.012,0x5b5953);
 b(1.635,3.101,.818,.04,.187,.039,0x675f54);
 b(1.635,3.012,.818,.31,.294,.184,0xe5f3e8);
 const exit=ink(96,88,(g,r,t)=>{
  r(0,0,96,88,'#f3fcfa');t('↔',48,26,44,80,'#12b79f');r(36,45,24,35,'#119e88');t('人',49,63,19,19)
 });
 face(1.635,3.012,.915,.302,.282,W,exit)
}

// Leave the concourse tile joints visible below the footprint shadows.
function contactShadows(k,ink,h){
 const mat=ink(768,256,(g,r,t,grad)=>{
  r(208,115,457,101,grad(0,115,0,216,['#37180800','#37180881','#4b291926','#26150300']));
  g.globalCompositeOperation='destination-in';
  r(0,0,768,256,grad(208,0,665,0,['#fff0','#fff','#fff','#fff','#fff0']));
  g.globalCompositeOperation='source-over';
  function pool(x,y,w,d,a){
   g.save();g.translate(x,y);g.scale(w,d);
   const m=g.createRadialGradient(0,0,0,0,0,1);
   m.addColorStop(0,a);m.addColorStop(1,'#170c0800');r(-1,-1,2,2,m);g.restore()
  }
  pool(147,56,120,74,'#341507a8');pool(367,148,170,42,'#25120db0');
  for(const x of [375,419,463,633,671])pool(x,162,22,25,'#170b0778')
 });
 mat.transparent=true;mat.depthWrite=false;mat.opacity=.99;
 const y=h+.016;
 k.quad([-6,y,1.55],[4,y,1.55],[4,y,-1.85],[-6,y,-1.85],W,mat)
}
