import {atmBay} from '../sim/oteSouthBank.js';
// Six units across the south wall of the ATM recess. Dimensions estimated
// from the reference. All desks sit behind the tips of the privacy screens.
export function drawAtm({tools,ink,flat,steel,h}){
 const {box,panel,solid,quad,finish}=tools('みずほ銀行　大手町タワー ATM',atmBay.x,atmBay.south,Math.PI);
 const block=(x,y,z,w,height,depth,c,m=flat)=>box(x,h+y,z,w,height,depth,c,m);
 const face=(x,y,z,w,height,m)=>panel(x,h+y,z,w,height,0,0xffffff,m);
 const sign=ink(1280,224,(g,r,t,grad)=>{
  r(0,0,1280,224,grad(0,0,0,224,['#060922','#10256d','#18245b','#101538']));
  for(let i=0;i<10;i++){
   const x=64+128*i;
   const m=g.createRadialGradient(x,32,1,x,32,94);
   m.addColorStop(0,'#537bff72');m.addColorStop(1,'#6788ff00');
   r(x-94,0,188,126,m);r(x-6,12,12,3,'#fffdeba3')
  }
  for(let i=0;i<5;i++){
   r(i*256,0,2,224,'#111940c9');r(i*256+2,0,1,224,'#8292df54');
   r(i*256+45,180,106,44,'#78769c13');r(i*256+62,195,80,29,'#10173570')
  }
  g.textAlign='center';g.textBaseline='middle';g.font='bold 62px Georgia, serif';
  g.fillStyle='#fffdf5';g.fillText('MIZUHO',436,106,260);
  g.beginPath();g.moveTo(319,151);g.quadraticCurveTo(434,131,551,151);
  g.quadraticCurveTo(434,116,319,151);g.fillStyle='#ef3636';g.fill();
  t('みずほ銀行',798,104,74,390,'#fffdf4')
 });
 sign.map.name='ote-mizuho';
 // Back-light, brushed reveal, acoustic grille and poster behind each unit.
 const bay=ink(192,384,(g,r,t,grad)=>{
  r(0,0,192,384,grad(0,0,192,0,['#e2dece','#fffbed','#eeeae1','#d7d2cb']));
  r(0,0,192,384,grad(0,0,0,384,['#826a4a4f','#fffdea1f','#5b595375']));
  r(49,8,98,85,'#737777');r(51,10,94,81,'#e8e2d9');
  r(55,13,30,74,grad(55,13,85,87,['#11224d','#35478e','#ebc799']));
  r(89,16,52,11,'#ae3133');r(89,33,52,2,'#6e7378');
  for(let j=0;j<6;j++)r(89,43+j*6,j%2?46:52,2,'#857977');
  r(10,9,20,11,'#d4a037');t('ATM',20,15,7,19);
  for(let i=0;i<12;i++)for(const x of [11,162])r(x,268+i*6,19,3,'#66645e');
  r(0,363,192,21,'#5e5955')
 });
 const cabinet=ink(96,128,(g,r,t,grad)=>{
  r(0,0,96,128,grad(0,0,0,128,['#393a3c','#9e9f9f','#cdd0d1','#c2c3c3','#b5b4b3']));
  r(0,0,96,128,grad(0,0,96,0,['#5a545532','#fffded18','#fffdec12','#4547503a']));
  r(0,2,96,8,'#77787b');r(8,6,5,1,'#151515');r(65,5,22,2,'#44474a')
 });
 const fascia=ink(256,160,(g,r,t,grad)=>{
  r(0,0,256,160,grad(0,0,0,160,['#191e20','#48494b','#13191a','#282933']));
  r(34,12,178,27,'#124433');t('お取扱いできます',123,26,15,152,'#b3f3ba');
  r(12,10,17,31,'#efc44e');r(219,12,20,27,'#74e2aa');
  for(let i=0;i<2;i++){
   const x=14+i*120;
   r(x,68,104,42,'#bbbdb9');r(x+2,71,100,12,'#363b42');
   r(x+8,74,88,5,'#131719');r(x+18,61,68,5,'#8cf2be');
   t(i?'カード':'通帳',x+51,97,16,85,'#28303d')
  }
  r(49,124,155,23,'#737471');r(55,125,142,9,'#191b1b')
 });
 const consoleTop=ink(256,192,(g,r,t)=>{
  r(0,0,256,192,'#d7d5d0');r(24,18,152,110,'#262a30');r(33,29,134,89,'#bbd6e4');
  r(33,29,134,19,'#28406a');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)r(38+j*65,52+i*21,59,17,i===2?'#e4adc2':'#f3fcf6');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)r(193+j*14,64+i*15,12,12,'#656862');
  r(57,145,150,21,'#474748');r(64,149,135,9,'#1c1b1a')
 });
 block(0,2.624,.197,6.8,1.212,.39,0x15234c);
 face(0,2.624,.395,6.795,1.205,sign);
 block(0,2.014,.223,6.8,.018,.366,0xfff6db);
 block(0,1.006,.079,6.8,2.012,.156,0xf3f0e8);
 const spacing=1.12;
 for(let i=0;i<7;i++){
  const a=(i-3)*spacing;
  block(a,1.044,.456,.046,1.941,.642,0xf9f6eb);
  block(a,.095,.755,.046,.125,.047,0xaba8fb);
  block(a,1.044,.778,.044,1.773,.002,0xfffff5);
  if(i===6)continue;
  const x=a+spacing/2;
  face(x,1.005,.159,spacing-.047,2,bay);
  block(x,.064,.439,.659,.122,.514,0x272629);
  block(x,.513,.439,.699,.815,.562,0xc7c9c9);
  block(x-.13,.467,.724,.131,.193,.012,0x8a8b8d);
  block(x-.13,.432,.733,.087,.071,.014,0x313236);
  face(x,.513,.721,.699,.815,cabinet);
  block(x,.924,.467,.714,.052,.588,0xe4e2de);
  block(x,1.174,.279,.66,.477,.228,0x6d6b69,steel);
  face(x,1.175,.399,.637,.433,fascia);
  quad([x-.327,h+.955,.747],[x+.327,h+.955,.747],[x+.327,h+1.058,.401],[x-.327,h+1.058,.401],0xffffff,consoleTop);
  for(const s of [-1,1])block(x+s*.343,.997,.55,.034,.097,.357,0xe4e4dc);
  block(x+.413,1.917,.192,.093,.088,.061,0x353537);
  block(x+.413,1.917,.229,.047,.051,.022,0x101320)
 }
 solid(0,.39,6.8,.78);
 finish()
}
