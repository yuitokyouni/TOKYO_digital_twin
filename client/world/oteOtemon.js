// C11 south entrance. The tactile intersection on the paid side extends
// east towards T09. All signs are newly drawn, without live departure data.
import {roundel} from './oteChiyodaWalk.js';
const {PI,cos,sin}=Math,H=PI/2,W=0xffffff,dark=0x1b222a,black='#131d26';
function signage(ink){
 const gateway=ink(2048,144,(g,r,t,grad)=>{
  r(0,0,2048,144,grad(0,0,0,144,['#dddacc','#fffef2','#f4f2e4']));
  r(12,13,103,115,'#168296');r(120,13,217,115,'#152633');
  g.beginPath();g.moveTo(44,92);g.bezierCurveTo(3,10,50,34,69,68);g.bezierCurveTo(94,14,117,38,88,94);
  g.moveTo(53,90);g.lineTo(65,69);g.lineTo(78,90);g.closePath();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();
  t('東京メトロ',228,49,33,172);t('Tokyo Metro',228,94,24,163);
  for(const [i,[id,jp,en]] of [['C11','千代田線','Chiyoda Line'],['T09','東西線','Tozai Line'],['Z08','半蔵門線','Hanzomon Line'],['M18','丸ノ内線','Marunouchi Line']].entries()){
   const x=484+342*i;t(jp,x,45,47,204,black);t(en,x,99,33,208,black);roundel(g,t,x+169,72,98,id)
  }
  t('大手町駅',1884,45,48,232,black);t('Otemachi Sta.',1884,99,35,250,black)
 });
 const exit=ink(1472,126,(g,r,t,grad)=>{
  r(0,0,1472,126,grad(0,0,0,126,['#232938','#0c121b']));
  for(const [x,a,id,jp,en] of [[0,'←','T','東西線','Tozai Line'],[378,'↑','I','都営三田線','Toei Mita Line']]){
   t(a,x+59,58,108,101);roundel(g,t,x+166,63,90,id);
   t(jp,x+292,44,43,151);t(en,x+292,91,24,148)
  }
  r(374,9,4,108,'#fff');r(764,0,708,126,grad(762,0,1460,0,['#fff4ab','#ffdf54','#ffe78a']));
  t('出口',832,43,38,104,black);t('Exit',832,91,26,96,black);
  t('C1〜C10・C13',1118,61,70,467,black);t('→',1404,59,111,121,black)
 });
 const gate=ink(1200,117,(g,r,t)=>{
  r(0,0,1200,117,'#f9f8ee');r(16,12,99,93,'#007e99');t('M',65,56,61,71);
  t('大手門方面改札',340,39,41,411,black);t('Ote-mon Gate',340,85,23,386,black);
  t('東京メトロ 千代田線',824,39,40,420,black);t('Tokyo Metro  Chiyoda Line',824,86,24,420,black);
  roundel(g,t,1110,59,89,'C')
 });
 const arrow=ink(156,244,(g,r,t)=>{
  r(0,0,156,244,'#0c1823');t('↑',78,73,120,129,'#59f798');r(0,135,156,4,'#415252');
  t('IC',78,182,52,123,'#ffdee9');r(14,222,128,7,'#de4475')
 });
 const notice=ink(408,448,(g,r,t)=>{
  r(0,0,408,448,'#c1a979');r(6,6,396,436,'#f9f6ed');r(9,15,390,53,'#2c5486');
  t('お知らせ   Information',203,40,30,379);
  for(const [i,id,name,a,b] of [[0,'C','千代田線','代々木上原','綾 瀬'],[1,'T','東西線','中 野','西 船 橋']]){
   const y=108+i*178;roundel(g,t,55,y,54,id);t(name,185,y,29,154,black);
   r(291,y-17,97,34,i?'#119bc6':'#088865');t('方面',338,y,21,84);
   for(const [j,label] of [a,b].entries()){
    t(label,134,y+58+j*47,25,191,black);t(i?'←':'↓',321,y+58+j*47,29,56,black);
    r(30,y+82+j*47,348,1,'#989693')
   }
  }
 });
 const ad=ink(290,540,(g,r,t,grad)=>{
  r(0,0,290,540,grad(0,0,16,540,['#b1cdeb','#fffef5','#f9f8f2','#adc4db']));
  t('O T E M A C H I',145,31,18,242,black);t('コーヒーと、ひと休み。',145,106,21,253,black);
  for(const [x,y,c] of [[114,215,'#ba7542'],[172,376,'#87ae76']]){
   for(const [a,b,rad,col] of [[6,7,64,'#b3a8a2'],[0,0,62,'#fff'],[0,0,51,c],[0,0,33,'#fbebc9']]){
    g.beginPath();g.arc(x+a,y+b,rad,0,2*PI);g.fillStyle=col;g.fill()
   }
  }
  t('MARUNOUCHI  •  TOKYO',145,507,15,260,black)
 });
 const back=ink(1000,115,(g,r,t)=>{
  r(0,0,1000,115,'#151e2e');t('↑',51,55,86,84);
  for(const [i,[id,jp,en]] of [['C','千代田線','Chiyoda Line'],['Z','半蔵門線','Hanzomon Line'],['M','丸ノ内線','Marunouchi Line']].entries()){
   const x=155+289*i;roundel(g,t,x,57,81,id);t(jp,x+143,39,39,186);t(en,x+143,84,22,181)
  }
 });
 const c11=ink(1000,115,(g,r,t)=>{
  r(0,0,1000,115,'#131e29');t('←',55,56,89,89);roundel(g,t,146,57,79,'C');
  t('千代田線',294,40,41,193);t('Chiyoda Line',294,83,23,184);r(424,11,3,90,'#fff');
  t('↑',501,56,87,83);roundel(g,t,604,57,79,'I');t('都営三田線',812,41,45,270);t('Toei Mita Line',807,86,23,269)
 });
 const turn=ink(1000,115,(g,r,t)=>{
  r(0,0,1000,115,'#15202c');t('←',58,52,93,95);
  for(const [i,[id,jp,en]] of [['C','千代田線','Chiyoda Line'],['T','東西線','Tozai Line'],['I','都営三田線','Toei Mita Line']].entries()){
   const x=165+286*i;roundel(g,t,x,57,79,id);t(jp,x+140,41,36,174);t(en,x+140,82,22,175)
  }
 });
 gateway.map.name='ote-c11-entrance';exit.map.name='ote-c11-transfer';
 return {gateway,gate,exit,arrow,notice,ad,c11,turn,back}
}
export function drawOtemon({tools,ink,flat,steel,h,paving,roof}){
 const k=tools('千代田線　大手門方面改札'),s=signage(ink);
 const b=(x,y,z,w,l,d,c,m=flat)=>k.box(x,h+y,z,w,l,d,c,m);
 const p=(x,y,z,w,l,a,m,c=W)=>k.panel(x,h+y,z,w,l,a,c,m);
 const tile=(x,z,X,Z,y,m,u,v,c=W)=>k.quad([x,h+y,Z],[X,h+y,Z],[X,h+y,z],[x,h+y,z],c,m,u,v);
 const hang=(x,y,z,w,l,a,m)=>{
  b(x,y,z,a===H?.132:w+.062,l+.059,a===H?w+.062:.132,dark);
  p(x+sin(a)*.069,y,z+cos(a)*.069,w,l,a,m);
  for(const i of [-1,1])b(x+cos(a)*w*.4*i,(y+l/2+3.23)/2,z-sin(a)*w*.4*i,.032,3.23-y-l/2,.032,dark)
 };
 const wall=ink(384,640,(g,r,t,grad)=>{
  r(0,0,384,640,grad(0,0,384,30,['#a49d8c','#dfdbce','#e3ded5','#c4bdaf']));
  for(let i=0;i<5;i++)r(0,128*i,384,2,'#7c796f');
  r(0,0,2,640,'#8b8478');r(0,604,384,36,'#605e57')
 });
 // Continue the marble courses around the corner, then change to plain
 // tile behind the gates. Keep the full through-aisle clear of pillars.
 for(const [x,z,X,Z] of [[-232.8,-407,-224.8,-392],[-232.8,-392,-207.42,-381]]){
  tile(x,z,X,Z,.013,paving,(X-x)/8,(Z-z)/6.5);
  tile(x,z,X,Z,3.063,roof,(X-x)/7.9,(Z-z)/3.25)
 }
 for(const [x,z,a,n] of [[-232.75,-394,H,26],[-224.85,-399.5,-H,15],[-223,-381.04,PI,6]]){
  k.panel(x,h+1.54,z,n,3.08,a,W,wall,n/1.98)
 }
 for(const [x,z] of [[-217.24,-388.08],[-209.24,-388.08]]){
  b(x,1.54,z,1.12,3.08,1.22,0x181d26);b(x,.048,z,1.15,.096,1.25,0x72736e,steel);
  for(const a of [0,PI,H,-H])p(x+.619*sin(a),1.58,z+.619*cos(a),.82,1.58,a,s.ad);
  k.solid(x,z,1.18,1.26)
 }
 for(const x of [-217.54,-208.02]){
  b(x,1.51,-383.94,1.01,3.02,.84,0xc6c2ba,wall);
  b(x,.082,-383.94,1.036,.164,.86,0x77746d,steel);
  k.solid(x,-383.94,1.01,.84)
 }
 hang(-212.78,2.683,-383.94,8.76,.615,0,s.gateway);
 hang(-228.87,2.693,-397.1,5.03,.575,PI,s.turn);
 // Sign on approach from the west faces the oncoming pedestrian.
 b(-219.9,2.68,-386.17,.15,.608,4.9,dark);p(-219.982,2.68,-386.17,4.83,.553,-H,s.c11);
 hang(-212.65,2.68,-390.94,5.54,.534,0,s.gate);
 hang(-212.98,2.725,-394,7.12,.61,PI,s.exit);
 // Light spill and contact shadows under the column feet and machines.
 const shade=ink(96,96,(g,r)=>{
  const a=g.createRadialGradient(48,48,8,48,48,48);
  a.addColorStop(0,'#302a25cc');a.addColorStop(.56,'#29241f6d');a.addColorStop(1,'#29241f00');
  r(0,0,96,96,a)
 });
 shade.transparent=true;shade.depthWrite=false;
 for(const [x,z,w,d] of [[-210.05,-397.47,1.48,1.48],[-210.01,-392.66,1.02,1.04],
   [-209.24,-388.08,1.46,1.78],[-217.24,-388.08,1.46,1.78],[-214.15,-392,4.58,1.85]]){
  tile(x-w,z-d,x+w,z+d,.018,shade,1,1)
 }
 // Reverse faces are visible from the adjacent hall.
 p(-212.78,2.683,-384.011,8.74,.612,PI,s.exit);
 p(-219.816,2.68,-386.17,4.83,.553,H,s.back);
 p(-228.87,2.693,-397.029,5.03,.575,0,s.back);
 const paidCeil=ink(768,480,(g,r,t,grad)=>{
  r(0,0,768,480,grad(0,0,768,0,['#a6a095','#d2cbbd','#d6d0c2','#c7c2b9','#97958b']));
  for(let i=0;i<4;i++)r(i*192,0,2,480,'#4a4641');
  for(let i=0;i<6;i++)r(0,i*80,768,i===2?12:2,'#37373a');
  r(60,308,648,23,'#88867d');r(64,310,640,18,'#fffdec')
 });
 tile(-217,-405,-207.4,-392,3.115,paidCeil,1,2);
 b(-212.14,3.1,-392,9.69,.106,.16,0x56504c);
 // Illuminated stainless steel IC wickets. The wide aisle is 1.31 m
 // between the two cabinets, at X=-213.55 in both mesh and collision.
 for(const [i,x] of [-216.72,-215.51,-214.41,-212.69,-211.58].entries()){
  const rose=i===2||i===3;
  tile(x-.69,-393.6,x+.69,-390.4,.019,shade,1,1);
  b(x,.49,-392,.382,.91,1.96,0xc7c6c0,steel);
  b(x,.119,-392,.4,.19,2.01,0x424344);
  b(x,.853,-392,.392,.178,2.025,0x172332);
  for(const a of [-1,1]){
   const z=-392+a*1.02;
   b(x,.548,z,.389,.792,.05,rose?0xca5480:0x818d97);
   p(x,.607,z+a*.029,.25,.407,a===1?0:PI,s.arrow);
   b(x,.949,z-a*.38,.304,.04,.45,0x75a0ce);b(x,.974,z-a*.38,.217,.016,.218,0xbee4fc);
   b(x,.955,z-a*.12,.27,.062,.064,rose?0xffb5d0:0xa7dfae)
  }
  if(i&&i!==3)b(x-.565,.59,-392,.781,.38,.086,0x9f3a65)
 }
 for(const [x,w] of [[-209.48,3.82],[-216.976,.152]]){
  b(x,.714,-392,w,1.42,.082,0x9fb4b6);b(x,1.43,-392,w,.06,.105,0x465051);
  for(let i=-1;i<2;i++)b(x+i*w*.492,.72,-392,.055,1.44,.105,dark)
 }
 // Timetable mast, steel toe ring, curved printed notices, mirror.
 const wrap=(x,z,r,y,l,m,c,theta=-PI,sweep=PI*2)=>{
  const n=Math.ceil(15*sweep/PI),point=(a,b)=>[x+r*sin(a),h+b,z+r*cos(a)];
  for(let i=0;i<n;i++){
   const a=theta+sweep*i/n,d=theta+sweep*(i+1)/n;
   k.quad(point(a,y),point(d,y),point(d,y+l),point(a,y+l),c,m,1/n,1,i/n)
  }
 };
 const enamel=ink(512,384,(g,r,t,grad)=>{
  r(0,0,512,384,grad(0,0,512,0,['#cac9c2','#dad5cf','#f8f6e8','#baafa9','#c5c0be','#edece6','#c6c1b6']));
  for(let i=0;i<8;i++)r(i*64,0,1,384,'#bbb6ae');r(0,0,512,27,'#93918925')
 });
 for(const [x,z,r,c] of [[-209.96,-397.47,.671,0xfffefa],[-210.01,-392.66,.545,0x585755]]){
  wrap(x,z,r,0,3.12,enamel,c);wrap(x,z,r+.015,0,.155,steel,0xc9c9c9);
  k.solid(x,z,1.98*r,1.98*r)
 }
 for(const a of [PI-.85,PI+.04,PI+.93])wrap(-209.96,-397.47,.68,1.068,.85,s.notice,W,a-.427,.85);
 const mirror=ink(180,180,(g,r,t,grad)=>{
  g.beginPath();g.arc(90,90,89,0,2*PI);g.fillStyle=grad(5,35,170,168,['#181e2a','#bac1cf','#677480','#273140','#c7d9ed']);g.fill();
  g.strokeStyle='#252c32';g.lineWidth=10;g.stroke();
  for(let i=0;i<3;i++){g.fillStyle='#fffeee';g.fillRect(37+i*11,46+i*5,42,3)}
 });
 mirror.transparent=true;mirror.alphaTest=.3;
 p(-209.45,2.226,-397.948,.477,.563,PI+.68,mirror);
 b(-208.475,1.47,-392.17,1.415,2.91,.221,0x1c324a);
 p(-208.475,1.563,-392.292,1,.98,PI,s.notice);
 // Warning strips before the crossing and a shallow wall map case.
 for(const z of [-393.44,-390.55])for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)
  b(-213.55+i*.058,.031,z+j*.061,.035,.027,.035,0xffce4d);
 b(-212.21,1.59,-404.88,9.42,3.166,.156,0x36404c);
 b(-212.21,2.03,-404.79,9.43,.245,.033,0x089267);
 for(const x of [-215.2,-213.9,-210.48,-209.18])p(x,1.53,-404.76,.96,1.22,0,s.notice);
 k.finish()
}
