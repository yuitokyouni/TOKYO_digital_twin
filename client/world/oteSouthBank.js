import {southBank,southPiers,atmBay} from '../sim/oteSouthBank.js';
import {railFloor} from '../sim/rail.js';
const {PI}=Math,H=PI/2,W=0xffffff;
// 23 faces the artwork's axis; looking south, turn right into the bank.
// The columns separate the centre stair from the two moving-stair lanes.
export function drawSouthBank({tools,ink,flat,steel,h,stone,ceiling,tile,sign}){
 const {box,beam,quad,panel,solid,finish}=tools('OOTEMORI B2　西改札方面');
 const {axis,west,east,entry,top,bottom,landing,span,rise,steps}=southBank;
 const y=z=>railFloor(axis,z);
 const b=(x,Y,z,w,d,l,c,m=flat,...uv)=>box(x,h+Y,z,w,d,l,c,m,...uv);
 const front=(x,Y,z,w,d,a,m,c=W,u=1,v=1)=>panel(x,h+Y,z,w,d,a,c,m,u,v);
 const deck=(a,d,n,s,dy,m,c=W,u=1,v=1)=>quad([a,y(s)+dy,s],[d,y(s)+dy,s],[d,y(n)+dy,n],[a,y(n)+dy,n],c,m,u,v);
 const wall=(x,n,s)=>quad([x,y(n),n],[x,y(s),s],[x,y(s)+3.28,s],[x,y(n)+3.28,n],0xd6c4ab,stone,(s-n)/2.9,1);
 deck(west,-4,landing,-410,0,tile,W,1.08,1);
 deck(west,-4,landing,-410,3.28,ceiling,W,2.4,1.33);
 wall(west,landing,-410);
 front((west-4)/2,1.64,landing,-4-west,3.28,0,stone,0xb6a690,3.6);
 front((east+6)/2,1.64,-410,6-east,3.28,PI,stone,0xd3c3ab,2.75);
 for(const [n,s] of [[-410,top],[top,bottom],[bottom,entry]]){
  wall(west,n,s);wall(east,n,s);
  if(n!==top)deck(west,east,n,s,0,tile,W,1.25,(s-n)/6);
  deck(west,east,n,s,3.27,ceiling,W,3,(s-n)/4)
 }
 for(const x of southPiers){
  for(const [n,s] of [[top-.89,top],[top,bottom],[bottom,bottom+.89]]){
   for(const a of [-.87,.87])wall(x+a,n,s)
  }
  for(const [z,a] of [[top-.89,PI],[bottom+.89,0]])
   front(x,1.64+y(z)-h,z,1.74,3.28,a,stone,0xcebaa5,.62)
 }
 b(axis,2.86,-408.83,4.71,.75,.24,0x736251);
 front(axis,2.86,-408.69,4.36,.63,0,sign);
 const tread=ink(192,128,(g,r,t,grad)=>{
  r(0,0,192,128,grad(0,0,0,128,['#18191b','#53575a','#343535']));
  for(let i=0;i<192;i+=6){r(i,0,2,128,'#1f2223');r(i+2,0,1,128,'#afb1a8')}
  r(0,114,192,10,'#ffdd68')
 });
 const nosing=ink(384,96,(g,r,t,grad)=>{
  r(0,0,384,96,grad(0,0,384,16,['#655c50','#c1b8a6','#bfb3a1','#988b74','#bab3a9','#776b56']));
  for(let j=0;j<3200;j++)r(j*7.75%384,j*j*36.47%96,1,1,j%2?'#fffcf63c':'#31221b34');
  for(let j=0;j<384;j+=96)r(j,0,1,96,'#3c3430');
  r(0,2,384,7,'#201f1f');r(0,9,384,2,'#fff6d8')
 });
 const glass=ink(64,128,(g,r,t,grad)=>{
  r(0,0,64,128,grad(0,0,0,128,['#81b7b4','#fafff0','#91b4a7','#b8cdc7']));
  r(0,1,64,3,'#faffff')
 });
 glass.transparent=true;glass.opacity=.35;glass.depthWrite=false;
 const comb=ink(128,128,(g,r,t,grad)=>{
  r(0,0,128,128,grad(0,0,128,18,['#89857e','#dad4bc','#837e70']));
  for(let j=0;j<128;j+=4)r(j,0,1,128,'#535150')
 });
 const run=(bottom-top)/steps,dh=rise/steps;
 for(const offset of [-span,0,span]){
  const x=axis+offset,w=offset?.806:2.36;
  for(let j=0;j<steps;j++){
   const n=top+run*j,s=n+run,Y=h-j*dh-dh/2+.01;
   quad([x-w,Y,s],[x+w,Y,s],[x+w,Y,n],[x-w,Y,n],W,offset?tread:nosing);
   quad([x-w,Y,s],[x+w,Y,s],[x+w,Y-dh,s],[x-w,Y-dh,s],offset?0x282b2b:0x837868,flat)
  }
  // Half-riser returns at the ends keep every tread within 9 cm of the walking plane.
  quad([x-w,h,top],[x+w,h,top],[x+w,h-dh/2,top],[x-w,h-dh/2,top],0x63594f,flat);
  for(const [z,q] of [[top,-1],[bottom,1]]){
   const dz=offset?.73:.52,a=z+q*dz;
   deck(x-w,x+w,Math.min(z,a),Math.max(z,a),.012,offset?comb:steel,W,offset?2:4,1)
  }
  if(!offset)continue;
  for(const side of [-1,1]){
   const a=x+side*.84;
   const pt=(t,d)=>[a,y(t)+d,t];
   quad(pt(top,.08),pt(bottom,.08),pt(bottom,.91),pt(top,.91),W,glass);
   for(const [d,w,c] of [[.08,.16,0x555454],[.22,.064,0xb9b9aa],[.845,.043,0xd2d4c3],[.91,.084,0x201e20]])
    beam(pt(top,d),pt(bottom,d),w,c);
   for(const [z,q] of [[top,-1],[bottom,1]]){
    const pt=i=>[a,y(z)+.54+.37*Math.cos(PI*i/12),z+q*(.14+.37*Math.sin(PI*i/12))];
    beam([a,y(z)+.91,z],pt(0),.085,0x201e20);
    for(let i=0;i<12;i++){
     beam(pt(i),pt(i+1),.082,0x201e20);
     quad(pt(i),pt(i+1),[a,y(z)+.54,z],[a,y(z)+.54,z+q*.14],W,glass)
    }
    box(a,y(z)+.108,z+q*.168,.176,.215,.423,0x413e3a,steel)
   }
  }
 }
 for(const x of [axis-2.22,axis,axis+2.22]){
  for(const ht of [.69,.925]){
   const rail=z=>[x,y(z)+ht,z];
   beam(rail(top-.34),rail(top),.054,0xc9c3b3);beam(rail(top),rail(bottom),.054,0xb6b09e);
   beam(rail(bottom),rail(bottom+.34),.054,0xc9c3b3)
  }
  for(let i=0;i<=4;i++){
   const z=top+run*i*4.5;box(x,y(z)+.378,z,.059,1.045,.059,0xa79d8b,steel)
  }
 }
 const promotion=ink(256,322,(g,r,t,grad)=>{
  r(0,0,256,322,grad(0,0,0,322,['#faab32','#ffe96c','#fff4d2','#dd8d28']));
  r(12,18,232,36,'#a61912');t('お買い物　＆　お食事',128,36,22,222);
  t('ポイントが貯まる！',128,87,32,232,'#862311');
  for(const [x,c,s] of [[73,'#cf321d','CAFE'],[181,'#308072','DINING']]){
   g.fillStyle=c;g.beginPath();g.arc(x,171,46,0,2*PI);g.fill();t(s,x,171,19,83)
  }
  t('OOTEMORI',128,263,35,228,'#272324');t('大手町タワー',128,295,17,228,'#42342c')
 });
 for(const x of southPiers){
  front(x,1.59-rise,bottom+.9,1.29,1.62,0,promotion);
  front(x,1.52,top-.898,1.38,2.98,PI,stone,0xcaad8c,.48,1)
 }
 // Recessed directory and freestanding restaurant poster at the upper turn.
 const display=ink(512,304,(g,r,t,grad)=>{
  r(0,0,512,304,'#17181b');r(42,21,428,221,grad(0,0,0,240,['#9ee5ff','#0f78b6','#094280','#1d4a44']));
  for(let i=0;i<36;i++){
   const x=42+11.9*i,y=80+i*i*7%83;
   r(x,y,11,208-y,i%2?'#344d72':'#15779f');for(let j=0;j<5;j++)r(x+3,y+j*9,5,3,'#cffff9')
  }
  t('OTEMACHI',255,118,44,361);t('MIZUHO',405,271,23,125)
 });
 front(-6.08,1.67,landing+.014,3.32,1.97,0,display);
 const poster=ink(176,280,(g,r,t)=>{
  r(0,0,176,280,'#8c180d');r(5,5,166,45,'#fff6d8');t('ランチメニュー',88,26,22,158,'#801907');
  for(let j=0;j<4;j++){
   const x=49+j%2*78,a=97+Math.floor(j/2)*77;
   for(const [q,c] of [[35,'#ffefcd'],[26,'#673411'],[16,'#e9bf64']]){g.fillStyle=c;g.beginPath();g.arc(x,a,q,0,2*PI);g.fill()}
  }
  t('B2　レストラン',88,244,21,158)
 });
 b(-11.4,.61,-415.4,.85,1.26,.13,0x222326);
 front(-11.4,.63,-415.323,.78,1.19,0,poster);
 b(-11.4,.054,-415.4,.86,.107,.42,0x383634);
 solid(-11.4,-415.4,.86,.42);
 // Cold blue reflections on polished graphite in front of the machines.
 const stoneFloor=ink(640,256,(g,r,t,grad)=>{
  r(0,0,640,256,grad(0,0,640,0,['#342e2a','#494440','#353531','#3c3a37','#272624']));
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)r(i*64,j*64,63.2,63.2,grad(0,0,0,256,['#1315238a','#c1c0b922','#c5b38324']));
  for(let i=0;i<7;i++){
   const x=18+i*100;r(x,0,12,256,grad(x,0,x,256,['#5a8af380','#4870fe44','#4b66f200']))
  }
 });
 deck(atmBay.x-3.53,atmBay.x+3.53,-413.26,-410,.017,stoneFloor);
 const guide=ink(960,112,(g,r,t)=>{
  r(0,0,960,112,'#191b1b');t('↑',54,57,63,84);
  for(const [x,c,id,l] of [[153,'#06a5dc','T','東西線'],[379,'#05a179','C','千代田線'],[627,'#2584b9','I','都営三田線']]){
   g.beginPath();g.arc(x,56,29,0,PI*2);g.fillStyle=c;g.fill();t(id,x,56,37,48);t(l,x+118,56,31,158)
  }
  t('→',907,55,54,74)
 });
 b(-5,2.86,-411.25,4.87,.62,.128,0x181a1a);
 front(-5,2.86,-411.324,4.81,.56,PI,guide);
 for(const z of [-411,-414]){
  b((west-4)/2,3.24,z,-4-west,.079,.158,0x242223);
  for(let x=west+.6;x< -4;x+=1.7)b(x,3.19,z,.098,.02,.076,0xfffce0)
 }
 for(const z of [-409.3,-407.33,-405,-402.4]){
  for(const x of [axis-span,axis-1.4,axis+1.4,axis+span])
   box(x,y(z)+3.22,z,.175,.079,.169,0xfffce7,flat)
 }
 // Inlaid metallic guides follow the turn, yellow paving resumes at the station.
 for(let i=0;i<4;i++){
  const offset=i*.066;
  deck(-7.55+offset,-7.514+offset,-413.72,-409.23,.022,steel);
  deck(-7.55,-1.48,-413.77+offset,-413.735+offset,.021,steel);
  deck(-1.78+offset,-1.745+offset,-417.63,-413.56,.022,steel)
 }
 finish()
}
