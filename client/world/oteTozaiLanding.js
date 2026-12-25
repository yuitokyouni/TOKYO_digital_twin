// T09 western landing. A short section of the island platform, seen
// heading east from the C11 transfer stairs. Door spacing is illustrative.
const W=0xffffff,H=Math.PI/2,blue=0x049fd6,dark=0x17202a;
const tracks=[
 {side:-1,n:3,jp:'日本橋・西船橋方面',en:'Nihombashi, Nishi-funabashi',next:'日本橋',code:'10'},
 {side: 1,n:4,jp:'飯田橋・中野方面',en:'Iidabashi, Nakano',next:'竹橋',code:'08'}
];
function mark(g,t,x,y,d,code){
 g.beginPath();g.arc(x,y,d*.415,0,2*Math.PI);g.fillStyle='#fff';g.fill();
 g.strokeStyle='#019ccf';g.lineWidth=.16*d;g.stroke();
 t('T',x,y-d*.14,d*.28,d*.36,'#13212c');
 t(code,x,y+d*.15,d*.27,d*.48,'#13212c')
}
function signs(ink){
 const station=ink(704,212,(g,r,t,grad)=>{
  const k='#121619';
  r(0,0,704,212,grad(0,0,0,212,['#dfebe9','#fff','#f8faf5']));
  mark(g,t,170,76,98,'09');
  t('大手町',358,57,68,260,k);t('Otemachi',358,116,39,238,k);
  r(0,150,704,62,'#009bd6');t('竹橋　Takebashi',137,181,28,222);
  t('日本橋　Nihombashi',547,181,28,266);
 });
 const way=ink(1280,160,(g,r,t,grad)=>{
  r(0,0,1280,160,grad(0,0,0,160,['#39424b','#1a2230','#141a20']));
  r(639,20,2,120,'#7a838a');
  for(const {n,side,jp,en} of tracks){
   const a=side<0?0:640;
   r(a+15,15,119,130,'#009fd7');
   t(String(n),a+74,81,111,110);
   t(jp,a+380,53,49,447);t(en,a+380,111,28,440)
  }
 });
 const led=ink(960,114,(g,r,t)=>{
  r(0,0,960,114,'#101718');
  for(const {side,next,code,n} of tracks){
   const a=side<0?0:480;
   t(String(n),a+39,58,63,70,'#e5f6ff');
   t('次は',a+139,58,37,92,'#76eabb');
   t(next,a+274,57,56,163,'#ffb150');mark(g,t,a+414,57,79,code)
  }
  for(let y=0;y<114;y+=4)r(0,y,960,1,'#1118');
  for(let x=0;x<960;x+=4)r(x,0,1,114,'#1115')
 });
 const line=ink(1408,318,(g,r,t,grad)=>{
  r(0,0,1408,318,grad(0,0,0,318,['#e1e9e7','#ffffff','#edf2f2']));
  const names=['中野','落合','高田馬場','早稲田','神楽坂','飯田橋','九段下','竹橋','大手町','日本橋','茅場町','門前仲町','木場','東陽町','南砂町','西葛西','葛西','浦安','南行徳','行徳','妙典','原木中山','西船橋'];
  r(0,0,1408,58,'#192436');
  t('東西線　Tozai Line',187,30,30,336);
  t('大手町   Otemachi',1218,30,30,335);
  r(44,105,1320,15,'#079dcc');
  names.forEach((name,i)=>{
   const x=44+i*60;
   if(i===8)r(x-26,72,52,231,'#15628c');
   mark(g,t,x,112,47,String(i+1).padStart(2,'0'));
   [...name].forEach((c,j)=>t(c,x,166+j*37,31,39,i===8?'#fff':'#171b21'))
  })
 });
 return {station,way,led,line}
}
function finishes(ink){
 const lining=ink(384,512,(g,r,t,grad)=>{
  r(0,0,384,512,grad(0,0,0,512,['#141b21','#171b1d','#62686b','#abaeb0','#b8b8ba','#85898c','#43474b','#202527']));
  for(let y=104;y<495;y+=66){
   r(0,y,384,2,'#343b4088');r(0,y+2,384,2,'#f0f3f461')
  }
  r(0,0,2,512,'#35394288');
  r(0,83,384,9,'#2b3034');r(0,85,384,1,'#555e61')
 });
 const body=ink(400,256,(g,r,t,grad)=>{
  r(0,0,400,256,grad(0,0,400,0,['#8b9598','#c2c9ca','#e6e7e2','#c1c5c6','#939c9e']));
  for(let i=0;i<256;i+=3)r(0,i,400,1,'#2630330a');
  r(0,0,400,16,'#e4e5df');r(0,17,400,6,'#3c4952');r(0,25,400,14,'#05a3dd');
  r(0,238,400,18,'#475154');r(199,25,2,212,'#61696d');
  for(const x of [182,212])r(x,108,6,7,'#495158');
  for(let i=0;i<3;i++){
   const x=24+22*i;g.beginPath();g.arc(x,62,9,0,Math.PI*2);g.strokeStyle='#c3362f';g.lineWidth=3;g.stroke();
   t(['!','×','!'][i],x,62,12,13,'#273538')
  }
  r(334,51,48,25,'#2d3640');t('10 号車',358,64,11,42)
 });
 const paving=ink(384,120,(g,r,t,grad)=>{
  r(0,0,384,120,grad(0,0,0,120,['#272a2d','#a7a39b','#dbd9cb']));
  for(let x=0;x<384;x+=48){
   r(x,0,47,42,x%96?'#963c38':'#e8e6dc');r(x,42,47,76,'#d7a936');
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const a=x+5+i*9,b=50+j*10;
    r(a,b,5,6,'#9f7a26');r(a,b,5,4,'#ffdc6a')
   }
   r(x+2,106,43,5,'#9e772a');r(x+2,105,43,4,'#fbd060')
  }
 });
 const glass=ink(224,114,(g,r,t,grad)=>{
  r(0,0,224,114,grad(0,0,0,114,['#4e646e','#81999d','#3b515b','#182933']));
  r(0,0,224,114,grad(0,0,224,62,['#26323b85','#b2c8c833','#28364571','#d1eaf131','#39474c26']));
  for(const y of [26,71])r(0,y,224,2,'#27313673');
  r(0,8,224,1,'#f2f5e78f')
 });
 return {lining,body,paving,glass}
}
export function drawTozaiLanding({tools,ink,flat,steel,h}){
 const k=tools('東西線　大手町駅　3・4番線'),z=-387;
 const b=(x,y,Z,w,l,d,c,m=flat)=>k.box(x,h+y,Z,w,l,d,c,m);
 const face=(x,y,Z,w,l,m)=>k.panel(x,h+y,Z,w,l,-H,W,m);
 const {station,way,led,line}=signs(ink),{lining,body,paving,glass}=finishes(ink);
 for(const {side:s} of tracks){
  // Distance measured inward from the tunnel wall.
  const at=d=>z+s*(3.93-d),a=s===-1?0:Math.PI;
  k.solid(-113,at(.28),16,.78);
  k.panel(-113,h+1.55,at(.012),15.96,3.1,a,W,lining,8);
  b(-113,2.817,at(.165),15.96,.514,.32,dark);
  b(-113,2.621,at(.362),15.96,.028,.107,0xfffcee);
  for(const x of [-118.5,-108.55]){
   b(x,1.85,at(.05),2.46,.779,.065,0x242d32);
   k.panel(x,h+1.85,at(.09),2.36,.71,a,W,station)
  }
  // A small shadow gap reveals the track below the closed sliding leaves.
  b(-113,.037,at(.242),15.95,.068,.475,0x22272b);
  b(-113,.074,at(.491),15.95,.08,.095,0x495054);
  for(let i=0;i<3;i++){
   const x=-118.33+i*5.31;
   for(const j of [-1,1]){
    const u=x+1.043*j;
    b(u,.637,at(.462),2.073,1.123,.094,0x3f484b);
    b(u,.643,at(.525),1.972,.94,.052,W,glass);
    for(const v of [-.992,.992])b(u+v,.637,at(.554),.065,1.128,.064,dark);
    for(const y of [.135,1.16]){
     b(u,y,at(.566),2.065,.092,.073,0x142027);
     b(u,y+.025,at(.61),2.054,.024,.02,blue)
    }
   }
   b(x,1.21,at(.468),4.175,.041,.11,0x515a5f);
   for(const [i1,i2] of [[-1,1],[1,-1]]){
    const u=x+2.363*i1;
    b(u,.668,at(.492),.558,1.314,.278,W,steel);
    k.panel(u,h+.668,at(.638),.556,1.30,a,W,body);
    b(u+i2*.18,1.334,at(.493),.085,.019,.095,0x9ed774)
   }
  }
  const near=at(.651),far=at(1.33);
  k.quad([-120.98,h+.023,far],[-105.13,h+.023,far],[-105.13,h+.023,near],[-120.98,h+.023,near],W,paving,7);
 }
 // The first sign is read from the stairs, the second at the landing.
 for(const [x,y,w,l,mat] of [[-119.55,2.538,4.47,.56,way],[-112.39,2.571,3.98,.47,led]]){
  b(x,y,z,.198,l+.068,w+.086,dark);
  face(x-.105,y,z,w,l,mat);
  for(const s of [-1,1])b(x,3.018,z+s*w*.389,.047,.603,.055,0x545f64)
 }
 // An opaque, ribbed screen closes the modeled section at the east end.
 k.solid(-105.15,z,.37,6.6);
 b(-105.111,1.542,z,.103,3.08,6.5,0x4e575e);
 for(let i=-24;i<=24;i++)b(-105.18,1.553,z+i*.13,.045,3.059,.078,0x758187);
 b(-105.22,.097,z,.093,.191,6.5,0x323b43);
 b(-105.25,1.43,z,.124,1.125,4.64,dark);
 face(-105.317,1.43,z,4.53,1.022,line);
 b(-105.24,2.47,z,.115,.778,2.43,dark);
 face(-105.304,2.47,z,2.34,.705,station);
 k.finish()
}
