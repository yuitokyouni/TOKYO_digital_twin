// Marunouchi / Hanzomon, Otemachi 2-chome. Two views of the same
// unpaid landing. The short paid-side pocket is scenery, not a platform.
import {drawStarbucks} from './oteStarbucks.js';
import {loft} from '../sim/rail.js';
const {PI,sin,cos}=Math,H=PI/2,W=0xffffff,ink=0x171a22;
const lines={M:'#dd1737',Z:'#8b72ba',I:'#0c62b7',C:'#00a579',T:'#16a4dc'};
function roundel(g,t,id,x,y,R){
 g.beginPath();g.arc(x,y,R*.81,0,2*PI);g.fillStyle='#fff';g.fill();
 g.strokeStyle=lines[id];g.lineWidth=.38*R;g.stroke();
 t(id,x,y+1,R,R*1.12,'#161e2d')
}
function signs(surface){
 const name=wide=>surface(1536,128,(g,r,t,grad)=>{
  const fg='#161825';
  r(0,0,1536,128,grad(0,0,0,128,['#c9cddd','#fff','#f8f8ff','#e9eafa']));
  r(0,116,770,12,lines.M);r(770,116,766,12,lines.Z);
  if(wide){
   r(12,14,92,88,'#009ac2');t('∞',58,49,93,90);
   t('大手町二丁目方面改札',350,39,47,464,fg);
   t('Otemachi 2-chome Gate',350,86,28,438,fg)
  }
  const x=wide?763:543;
  for(const [k,id,jp,en] of [[0,'M','丸ノ内線','Marunouchi Line'],[1,'Z','半蔵門線','Hanzomon Line']]){
   const u=x+348*k;
   t(jp,u,39,54,221,fg);t(en,u,88,28,237,fg);roundel(g,t,id,u+164,57,47)
  }
  for(const [i,c] of ['#bf2440','#1767ab'].entries()){
   const u=1399+i*38;
   g.beginPath();g.arc(u,31,9,0,7);g.fillStyle=c;g.fill();r(u-11,43,22,28,c);
   for(const d of [-1,1])r(u+d*6-4,69,8,23,c)
  }
  g.beginPath();g.arc(1486,72,19,.41,4.1);g.strokeStyle=fg;g.lineWidth=6;g.stroke();
  g.beginPath();g.arc(1482,32,7,0,2*PI);g.fillStyle=fg;g.fill();
  g.beginPath();g.moveTo(1482,41);g.lineTo(1486,63);g.lineTo(1504,63);g.lineTo(1513,83);g.lineTo(1520,81);g.stroke()
 });
 const guide=surface(416,986,(g,r,t)=>{
  r(0,0,416,986,'#455431');r(9,18,398,742,'#192944');
  t('ご案内  Information',208,55,36,374);t('こちらの改札口は',208,113,31,328);
  roundel(g,t,'M',81,211,61);t('丸ノ内線',266,183,55,227);t('(Marunouchi Line)',266,241,24,228);
  for(const [k,id,jp,en] of [[0,'C','千代田線','Chiyoda Line'],[1,'I','都営三田線','Toei Mita Line'],[2,'T','東西線','Tozai Line']]){
   const y=385+104*k+(k===2?51:0);
   roundel(g,t,id,62,y,33);t(jp,188,y-14,31,161);t(en,188,y+23,18,154)
  }
  for(const y of [300,560,742])r(9,y,398,6,'#c3d0d2');
  t('←',330,430,133,125);g.beginPath();g.moveTo(299,586);g.lineTo(299,620);g.quadraticCurveTo(299,658,335,658);g.lineTo(369,658);g.strokeStyle='#fafaf7';g.lineWidth=18;g.stroke();
  g.beginPath();g.moveTo(351,622);g.lineTo(388,658);g.lineTo(351,694);g.fillStyle='#fafaf7';g.fill();
  r(22,766,372,211,'#f3c728');
  for(const [k,a,b] of [[0,'A4','フィナンシャルシティ'],[1,'A5','アーバンネット大手町ビル']]){
   t(a,85,811+k*77,63,105,'#1f1b1e');t(b,264,811+k*77,25,222,'#1f1b1e')
  }
  t('⬅　⬅',210,946,47,301,'#201a19')
 });
 const screen=surface(256,528,(g,r,t,grad)=>{
  r(0,0,256,528,grad(0,0,0,528,['#1235db','#0084ed','#253ca5','#0d205b']));
  t('東京を、歩こう。',128,91,28,217);t('TOKYO  /  MARUNOUCHI',128,132,13,210);
  for(let j=0;j<12;j++){
   const y=231+82*sin(j*2);
   r(j*23,y,22,522-y,j%3?'#5076ca':'#abc7fa');
   for(let v=y+10;v<418;v+=13)r(j*23+5,v,11,5,'#c2e8ff')
  }
  r(16,436,223,67,'white');t('大手町　駅周辺案内',128,472,21,199,'#182a68')
 });
 const ic=surface(128,260,(g,r,t)=>{
  r(0,0,128,260,'#14141e');t('↑',64,60,128,99,'#aaff63');
  r(7,145,114,111,'#edcb32');t('IC',64,185,65,100,'#231d2a');t('専用',64,233,36,103,'#231d2a')
 });
 const exit=surface(864,102,(g,r,t)=>{
  r(0,0,864,102,'#ffda30');t('↑　大手町二丁目方面改札　 A5',432,38,44,828,'#201d18');
  t('Otemachi 2-chome Gate',432,80,25,675,'#272125')
 });
 const left=name(true),right=name(false);
 for(const [key,mat] of Object.entries({left,right,guide}))mat.map.name='ote-nicho-'+key;
 return {left,right,guide,screen,ic,exit}
}
function tiles(surface,light){
 return surface(384,384,(g,r,t,grad)=>{
  const tones=light?['#b6afa0','#c0b8a9','#b8b1a5','#c1b9ad']:['#656262','#777677','#706f71','#6e6c6a'];
  r(0,0,384,384,light?'#7c7773':'#414146');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)r(i*96+1,j*96+1,95,95,tones[(i*5+j*3+i*j)%4]);
  for(let k=0;k<16000;k++)r((k*127.45)%384,(k*127.98+k*k*.001)%384,1.6,1.5,k%2?'#efe9e51d':'#060a1827');
  if(light){
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    r(96+i*192,48+j*192,95,11,'#534940');
    r(96+i*192,59+j*192,95,11,'#945e47')
   }
   r(0,0,384,384,grad(0,0,384,384,['#ffe8b700','#ffeab736','#ffc66c00']))
  }
 })
}
function gate({tools,surface,flat,steel,h,X,Z,a}){
 const {panel,box,quad,finish,solid}=tools('大手町二丁目方面改札',X,Z,a);
 const b=(x,y,z,w,l,d,c,m=flat)=>box(x,h+y,z,w,l,d,c,m);
 const p=(x,y,z,w,l,m,ang=0)=>panel(x,h+y,z,w,l,ang,W,m);
 const s=signs(surface),floor=tiles(surface,false);
 const clad=surface(256,512,(g,r,t,grad)=>{
  r(0,0,256,512,grad(0,0,256,0,['#181b20','#24222b','#423b3f','#2c2b32','#14171c','#34303a','#1d2028']));
  r(0,0,256,512,grad(0,0,0,512,['#0505138f','#53494c40','#24253007','#0a0a1480']))
 });
 // The modelled wall opposite the bank includes the next row of gates.
 quad([-3,h+.012,4],[3,h+.012,4],[3,h+.012,-6.1],[-3,h+.012,-6.1],W,floor,3,5);
 b(0,1.57,-6,5.44,3.2,.13,0x343237);b(0,2.36,-5.78,4.03,.39,.14,ink);p(0,2.36,-5.70,3.92,.325,s.exit);
 for(const x of [-1.58,1.58]){
  b(x,1.32,-5.86,1.34,1.26,.09,ink);p(x,1.32,-5.79,1.19,1.14,s.screen);
  b(x,1.5,-3.21,.34,3.03,.45,0x8d8994,steel)
 }
 for(let i=-2;i<=2;i++){
  b(i*.94,.5,-4.48,.28,1,1.55,0x877f7e,steel);b(i*.94,.97,-4.48,.29,.13,1.5,ink);b(i*.94,1.03,-3.96,.18,.06,.24,0x207493)
 }
 for(const k of [-1,1]){
  b(k*2.646,1.55,-2.69,.105,3.1,6.04,0x232329);
  b(k*2.735,1.53,.57,.2,3.08,1.17,0x272530);
  for(let i=0;i<2;i++){
   const z=-1.23-i*1.4;
   b(k*2.52,1.52,z,.19,2.42,1.27,ink);
   p(k*2.416,1.52,z,1.16,2.27,s.screen,-k*H)
  }
  b(k*1.57,2.4,1.37,2.91,.308,.19,ink);
  p(k*1.57,2.4,1.471,2.833,.237,k<0?s.left:s.right);
  for(const x of [.48,2.4])b(k*x,2.77,1.37,.053,.56,.068,ink)
 }
 // Staff booth and the freestanding digital panels on the concourse side.
 b(-3.03,1.55,.1,.74,3.1,2.48,0x29262e);
 solid(-3.03,.1,.74,2.48);
 const window=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(22,0,219,84,['#d9d4bf','#948e88','#5c6263','#535a63']));
  r(9,0,12,384,'#48484c');r(129,0,12,384,'#282934');r(0,269,256,18,'#191822');r(12,80,72,165,'#8d9592');
  r(155,203,87,156,'#d9d9d2');r(155,203,87,24,'#a43136');for(let k=0;k<8;k++)r(163,238+k*13,63,4,'#414755')
 });
 p(-3,1.47,1.365,.67,1.02,window);b(-3,.936,1.41,.77,.072,.285,0xaea697);
 for(let i=0;i<2;i++){
  const x=2.32+i*.69;
  b(x,1.68,-.53,.686,1.84,.23,ink);p(x,1.68,-.405,.575,1.61,s.screen)
 }
 // Curved blue and raspberry IC reader covers on brushed steel.
 for(const i of [-2,-1,0,1,2]){
  const x=i*1.075,c=i>0?0xcc2463:0x1c44a0;
  b(x,.456,0,.324,.828,1.96,0xadacb4,steel);
  b(x,.104,0,.338,.15,1.97,0x23232b);
  b(x,.857,0,.341,.178,1.925,ink);
  b(x,.955,-.057,.348,.134,1.772,c);
  b(x,1.023,-.05,.221,.024,1.712,0x101726);
  for(let j=0;j<8;j++){
   const point=(k,q)=>[x+k*.173,h+.85+.171*cos(q*PI/16),.822+.17*sin(q*PI/16)];
   quad(point(-1,j),point(1,j),point(1,j+1),point(-1,j+1),c,flat)
  }
  b(x,1.042,.587,.192,.016,.22,0x00ccff);
  b(x,.83,.999,.297,.087,.02,c);b(x,.773,.997,.271,.032,.014,0xf2c329);
  p(x,.554,1.004,.177,.38,s.ic);
  if(i<2)b(x+.537,.601,-.18,.756,.275,.044,i>0?0xb93469:0x1c202b)
 }
 // Direction cylinder is in front of the fare line, with a separate foot.
 const cx=-.18,cz=1.23;
 for(let j=0;j<28;j++){
  const pt=(q,y,r)=>[cx+r*sin(q*PI/14),h+y,cz+r*cos(q*PI/14)];
  for(const [lo,hi,r,mat] of [[0,.15,.466,steel],[.15,3,.46,clad],[2.96,3.03,.485,clad]])
   quad(pt(j,lo,r),pt(j+1,lo,r),pt(j+1,hi,r),pt(j,hi,r),W,mat,1/28,1,j/28)
 }
 solid(cx,cz,.87,.87);
 p(cx,1.73,cz+.466,.634,1.48,s.guide);
 // Diffuse shadows at the turnstile plinths, clear of the tactile path.
 const shade=surface(96,192,(g,r)=>{
  const grad=g.createRadialGradient(48,96,17,48,96,52);
  grad.addColorStop(0,'#17122396');grad.addColorStop(1,'#17131d00');
  g.scale(1,2);g.translate(0,-48);r(0,48,96,96,grad)
 });
 shade.transparent=true;shade.depthWrite=false;
 for(const i of [-2,-1,0,1,2]){
  const a=i*1.075,l=h+.017;
  quad([a-.51,l,1.54],[a+.51,l,1.54],[a+.51,l,-1.54],[a-.51,l,-1.54],W,shade)
 }
 const lid=surface(384,256,(g,r,t,grad)=>{
  r(0,0,384,256,grad(0,0,0,256,['#999590','#b3afa7','#aba9a3','#989490']));
  r(0,0,384,2,'#34343a');r(0,0,2,256,'#444349');
  const m=g.createRadialGradient(192,116,8,192,116,71);
  m.addColorStop(0,'#fffbd7ad');m.addColorStop(1,'#fffade00');r(0,0,384,256,m);
  g.fillStyle='#fff';g.beginPath();g.arc(192,116,10,0,7);g.fill()
 });
 quad([-3.33,h+3.03,4.26],[3.33,h+3.03,4.26],[3.33,h+3.03,-5.99],[-3.33,h+3.03,-5.99],W,lid,3,7);
 b(0,2.815,.735,6.69,.442,.32,0x272631);
 // Vertical seams and a brushed sill at the kiosk.
 for(const z of [.02,.36,.69,1.04])b(-2.643,1.3,z,.014,2.48,.017,0x45434c);
 for(const k of [-1,1]){
  b(k*2.594,.126,-1.33,.035,.221,3.96,0x94928a,steel);
  b(k*2.621,1.49,.69,.02,1.71,.82,0x323342)
 }
 b(0,2.99,2.93,6.58,.051,.096,0xfffbe5);
 finish()
}
// Local positive X points to the right when exiting towards the shops,
// and negative Z runs into the building. Keep level and rising floors separate.
function west({tools,surface,steel,flat,h,yellow}){
 const {base,head,rise,north,south,left,aisle,right}=loft;
 const {box,beam,quad,panel,finish}=tools('大手町ビル B2',base,left,H);
 const wall=left-north,side=left-south,bay=left-aisle,w=left-right,L=base-head;
 const b=(x,y,z,u,v,d,c,m=flat)=>box(x,y+h,z,u,v,d,c,m);
 const deck=(x1,x2,z1,z2,y,col,m=flat,u=1,v=1)=>{
  const at=(x,z)=>[x,h+y,z];
  quad(at(x1,z2),at(x2,z2),at(x2,z1),at(x1,z1),col,m,(x2-x1)/u,(z2-z1)/v)
 };
 const stone=tiles(surface,true);
 const lid=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,['#c4bdb3','#ded6ca','#c5bdb4']));
  r(0,0,256,2,'#82786b');r(0,0,1,256,'#82786b');
  const halo=g.createRadialGradient(128,128,3,128,128,99);
  halo.addColorStop(0,'#fff');halo.addColorStop(.15,'#fff4d0b0');halo.addColorStop(1,'#fff6eb00');
  r(0,0,256,256,halo);g.fillStyle='#fffdf8';g.beginPath();g.arc(128,128,8,0,7);g.fill()
 });
 deck(side,wall,0,7.5,.009,W,stone,2.4,2.4);
 // The photo from the arcade faces back into the station. Keep the entire
 // existing mouth walkable. The timber lining sits on the side returns.
 const oak=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,256,0,['#714026','#c38b54','#af713d','#d99856','#724329']));
  for(let i=0;i<180;i++)r(i*67%256,0,1+i%3,384,i%3?'#54240119':'#ffda8a28');
  for(let i=0;i<256;i+=64)r(i,0,1,384,'#45220f46');
  r(0,0,256,384,grad(0,0,0,384,['#160a0388','#fff2c545','#49200555']))
 });
 const plaster=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,0,384,['#6c6055','#a69883','#c0af98','#9a8979']));
  for(let j=0;j<340;j++){
   const w=32+j*.78;
   r(128-w,j,2*w,1,grad(128-w,0,128+w,0,['#ffe7a900','#fff0bf64','#ffe7a900']))
  }
  r(0,0,1,384,'#5d4f4544')
 });
 const mat=surface(128,128,(g,r)=>{
  r(0,0,128,128,'#4a3328');
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const x=i*16+8*(j%2);
   r(x,j*8,14,6,'#92765b');r(x+1,j*8,12,2,'#d4b693')
  }
 });
 deck(-1.72,4.92,3.77,5.4,.014,0x392d27);
 deck(-1.68,4.88,3.82,5.35,.018,W,mat,.48,.48);
 // Two deep ceiling bays, with a lit ledge below each recess.
 deck(side,wall,-.025,7.5,3.182,0xffefd4);
 for(const [a,d] of [[side,-8.1],[-3.28,-2.4],[2.42,wall]]){
  b((a+d)/2,3.05,3.25,d-a,.236,6.5,0xd8c9b4)
 }
 for(const z of [.54,5.965])b(-2.84,3.05,z,10.52,.236,1.08,0xd8c9b4);
 for(const x of [-5.69,.01]){
  for(const k of [-1,1]){
   b(x+2.32*k,2.963,3.25,.20,.065,4.35,0xbfa989);
   b(x+2.32*k,3.037,3.25,.185,.045,4.29,0xffebaf);
   b(x,2.963,3.25+2.08*k,4.49,.065,.21,0xbfa989);
   b(x,3.037,3.25+2.08*k,4.49,.045,.192,0xffebaf)
  }
 }
 b(side-.047,1.6,3,.1,3.26,6.1,0x907c6d);
 b(wall+.049,1.6,3.675,.1,3.26,7.45,0xa4998c);
 for(const x of [wall-.025,side+.025])b(x,.105,x>0?3.7:3,.06,.21,x>0?7.45:6.02,0x413634);
 // A recessed display case on the right on the way into the building.
 for(const x of [wall-.062,side+.063]){
  const k=x>0?1:-1;
  panel(x,h+1.53,2.34,4.68,2.75,-k*H,W,plaster,4,1);
  panel(x,h+1.53,5.34,1.32,2.75,-k*H,W,oak);
  b(x-k*.14,2.913,3,.35,.055,6,0x251e1b);
  for(let j=0;j<5;j++)b(x-k*.15,2.881,.57+j*1.17,.092,.012,.092,0xfff9da)
 }
 const display=surface(640,192,(g,r,t,grad)=>{
  r(0,0,640,192,'#292420');
  for(let i=0;i<8;i++){
   const x=i*80+5;
   r(x,22,70,154,['#c56b3a','#174848','#8c3327','#283947'][i%4]);
   t(['EXHIBITION','TOKYO','ART','OTEMACHI'][i%4],x+35,39,12,62);
   g.fillStyle=i%2?'#dfb783':'#293b32';g.beginPath();g.arc(x+35,92,29,0,PI*2);g.fill();
   if(i%2){
    // A row of office towers at dusk.
    for(let j=0;j<7;j++){
     const y=78+(j*13+i*7)%28;
     r(x+4+j*9,y,8,123-y,'#15242c');
     for(let k=y+4;k<120;k+=5)r(x+6+j*9,k,4,1,'#ffd592')
    }
   }else{
    g.save();g.translate(x+35,92);
    for(let j=0;j<21;j++){
     g.rotate(2*PI/21);r(3,3,12+(i+6*j)%19,2,j%3?'#fbcc84':'#faefe4')
    }
    g.restore()
   }
   for(let j=0;j<6;j++)r(x+6,130+5*j,31+j*11%29,2,'#fff6e7');
   t('0'+(i+1),x+53,165,14,24,'#fff6e7');
   r(x,20,70,155,grad(x,20,x+70,175,['#fff5c35e','#ffe7b500','#291c1361']))
  }
  r(0,0,640,192,grad(0,0,0,192,['#170e0ad1','#fff2d22e','#38251911']))
 });
 const X=wall-.1;
 for(const y of [1.045,2.125])b(X,y,2.55,.22,.104,3.86,W,oak);
 for(const z of [.66,4.44])b(X,1.585,z,.22,1.02,.085,W,oak);
 quad([X-.078,h+1.082,.69],[X-.078,h+1.082,4.41],[X+.018,h+2.082,4.41],[X+.018,h+2.082,.69],W,display);
 b(X-.073,2.067,2.55,.052,.014,3.67,0xffeccc);
 b(X-.064,1.59,2.55,.045,.99,.031,ink);
 const directoryBand=surface(768,88,(g,r,t)=>{
  r(0,0,768,88,'#f5fcff');
  roundel(g,t,'M',83,44,27);roundel(g,t,'T',539,44,27);
  t('↑',26,44,46,50,'#262e32');t('丸ノ内線',186,36,29,135,'#282d30');
  t('Marunouchi Line',186,65,16,135,'#43494b');
  t('→',482,44,46,50,'#262e32');t('東西線',638,36,29,117,'#282d30');
  t('Tozai Line',638,65,16,117,'#43494b')
 });
 const span=wall-side,middle=(wall+side)/2;
 b(middle,2.828,5.788,span,.222,.688,0x9a693e);
 b(middle,2.911,5.428,span,.037,.042,0x241e1d);
 b(middle,2.826,5.446,span,.16,.038,W,oak);
 b(middle,2.706,5.813,span,.026,.046,0x3e3027);
 for(let i=0;i<11;i++)b(side+.81+i*1.62,2.706,5.619,.099,.026,.104,0xfff6d2);
 b(1.6,2.72,5.358,3.21,.388,.092,0x574839);
 panel(1.6,h+2.72,5.304,3.18,.36,PI,W,directoryBand);
 const arcName=surface(512,64,(g,r,t)=>{
  r(0,0,512,64,'#332a25');t('大手町ビル    OTEMACHI BLDG.',256,32,28,448,'#fff5dc')
 });
 panel(1.6,h+2.72,5.414,3.18,.36,0,W,arcName);
 const lettering=surface(96,640,(g,r,t)=>{
  g.drawImage(oak.map.image,0,0,96,640);
  g.translate(48,320);g.rotate(H);t('SHOPS & RESTAURANTS',0,0,42,553,'#382313')
 });
 panel(wall-.073,h+1.58,5.3,.427,2.64,-H,W,lettering);
 // A visual stop at the first landing. The B1 gallery is out of scope.
 for(const x of [-.041,w+.041]){
  b(x,3.1,-4,.08,6.3,8.08,0xa69b90);
  for(let j=0;j<5;j++)b(x,3.45,-j*1.5,.096,5.8,.019,0x746b5e)
 }
 const n=18;
 for(let j=0;j<n;j++){
  b(w/2,rise*(j+.5)/n,-L*(j+.5)/n,w,rise/n,L/n+.004,0x7b7066);
  b(w/2,rise*(j+1)/n,-L*(j+.51)/n,w,.013,L/n,0xc3b8a5);
  b(w/2,rise*(j+1)/n+.011,-L*(j+.1)/n,w,.013,.052,0x514439)
 }
 for(const x of [.15,w-.15]){
  const point=(z,y)=>[x,h+y,z];
  beam(point(0,.87),point(-L,rise+.87),.066,0x655c53);
  for(const [z,y] of [[0,.87],[-L,rise+.87]]){
   beam(point(z,y),point(z+(z<0?-.45:.45),y),.066,0x655c53);
   beam(point(z,y),point(z,y-.82),.046,0x897b6b)
  }
  for(let i=1;i<4;i++){
   const z=-L*i/4,y=.87+rise*i/4;
   beam(point(z,y),[x<w/2?0:w,h+y,z],.04,0x514945)
  }
 }
 b(w/2,rise-.064,-L-1.15,w,.13,2.3,0xb8ac9e);
 b(w/2,rise+1.6,-L-2.18,w,3.24,.11,0x988879);
 for(let j=0;j<3;j++)b(w/2,5.99,-.97-j*2.47,1.26,.08,.13,0xfff9df);
 b(w/2,6.18,-3.96,w,.21,8,0xd1c8bc);b(w/2,4.69,-.081,w,3.01,.15,0xc8bfb5);
 for(let j=0;j<5;j++)b(w/2,rise+.29+.59*j,-L-2.12,w,.021,.017,0x7f7368);
 b(w/2,3.2,-.05,w,.13,.16,0x897b72);
 deck(.14,w-.14,.38,.7,.019,W,yellow,.34,.32);
 // Backlit directory in the pier shared by the stair and the B2 passage.
 const directory=surface(360,700,(g,r,t)=>{
  r(0,0,360,700,'#c6d5eb');r(0,0,360,65,'#162037');
  t('大手町ビル　 B2',180,33,31,320);
  for(let j=0;j<8;j++)for(let i=0;i<3;i++){
   const x=15+i*112,y=82+j*51;
   r(x,y,106,46,['#794839','#16725c','#5c5299','#234975','#b1463f','#815c2a','#6a746b'][(i+3*j)%7]);
   t(['FOOD','CAFE','TABLE','SHOP'][((i+j)%4)],x+53,y+24,17,95)
  }
  for(const x of [16,181]){
   r(x,526,156,128,'#fff');
   for(let i=0;i<11;i++)r(x+6,535+i*10,84+i%4*14,4,'#76869a')
  }
 });
 b((bay+w)/2,1.57,-.49,bay-w,3.2,1.05,0x806e5a);
 b((bay+w)/2,1.65,.067,bay-w-.14,3.05,.096,0x5f5650);
 b((bay+w)/2,1.63,.137,.93,1.83,.114,ink);
 panel((bay+w)/2,h+1.63,.197,.82,1.68,0,W,directory);
 for(const x of [w+.037,bay-.037])b(x,1.59,.071,.081,3.16,.087,0xceb087);
 // First run of the level arcade, with recession beyond the walk limit.
 deck(bay,wall,-23,0,.009,W,stone,2.4,2.4);
 deck(bay,wall,-23,0,3.182,W,lid,2.25,2.25);
 for(const x of [wall,bay]){
  const d=x===wall?1:-1;
  b(x+d*.14,1.57,-11.5,.2,3.28,23,0x322c2d);
  for(let i=0;i<7;i++){
   const z=-1.64-3.24*i;
   b(x,1.53,z,.125,3.06,3.2,i%3===1?0x514240:0x805c47);
   b(x-d*.055,1.64,z,.034,2.6,2.92,i%3===1?0x303539:0x51413b);
   b(x-d*.071,2.665,z,.02,.114,2.78,0xffdfaf);
   for(let j=-1;j<=1;j++)b(x-d*.094,1.365,z+j*.91,.038,2.56,.051,0x231e21);
   const col=i%2?0xc68556:0xd2b685;
   for(let j=-1;j<=1;j++){
    b(x-d*.091,.74,z+j*.92,.03,.08,.84,0x966a44);
    b(x-d*.083,.39,z+j*.92,.04,.63,.84,0x392f2a);
    b(x-d*.09,1.84,z+j*.92,.025,.75,.021,0x2e2523);
    b(x-d*.115,1.465,z+j*.92,.078,.141,.213,col);
    b(x-d*.118,1.39,z+j*.92,.087,.032,.231,0xffecc3)
   }
   b(x-d*.084,1.53,z+1.5,.12,3.12,.22,0xc9ad90)
  }
 }
 b((bay+wall)/2,1.59,-22.92,wall-bay,3.22,.15,0x5e5145);
 finish()
}
export function drawNicho(opts){
 gate(opts);west(opts);
 drawStarbucks({...opts,originX:loft.base,originZ:loft.left,width:loft.south-loft.left})
}
