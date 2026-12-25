import {drawAtm} from './oteAtm.js';
// Photo-guided, unmeasured section of the B2 transfer. Station landings
// and the two plaza escalator lanes remain in the station coordinate frame.
import {drawSouthBank} from './oteSouthBank.js';
const H=Math.PI/2,P=Math.PI,W=0xffffff;
export function wordmark(ink,name){
 const m=ink(1024,144,(g,r,t,grad)=>{
  r(0,0,1024,144,grad(0,0,0,144,['#63523f','#9a8570','#6c5a46']));
  for(let j=0;j<5;j++){
   g.beginPath();g.moveTo(276,72);
   g.arc(276,72,54,-H+j*P*.4+.021,-H+(j+1)*P*.4-.021);
   g.fillStyle=['#fcf979','#46ffe5','#ff9534','#16efd7','#edff95'][j];g.fill()
  }
  g.shadowColor='#b5deff';g.shadowBlur=15;
  t('OOTEMORI',551,72,79,418,'#f6fcff');g.shadowBlur=0
 });
 m.map.name=name;return m
}
function vision(ink){
 const m=ink(768,368,(g,r,t,grad)=>{
  r(0,0,768,368,grad(0,0,740,380,['#8db328','#12381d','#061a0b','#497125']));
  let seed=11;
  function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
  for(let i=0;i<34;i++){
   const x=rand()*768,dx=rand()*170-85;
   g.beginPath();g.moveTo(x,368);g.lineTo(x+dx,0);
   g.lineWidth=2+rand()*14;g.strokeStyle=i%4?'#111f16':'#92b851';g.stroke();
   for(let j=0;j<131;j++){
    const y=rand()*368;
    r(x+dx*(1-y/368)+rand()*130-65,y,rand()*13+1,rand()*8+1,
     ['#90c92888','#afd53d74','#3c9313a3','#0c2e1edd','#b0e5737a'][j%5])
   }
  }
  r(0,0,768,368,grad(0,0,768,0,['#001d1515','#06271aea','#0616099c','#001e0c20']));
  t('OTEMACHI',382,149,45,433);t('TOWER VISION',382,205,46,445);
  for(const x of [46,717])r(x,36,6,296,'#18efa8')
 });
 m.map.name='ote-tower-vision';return m
}
export function drawAtrium({tools,ink,flat,steel,h,rise,stone,pillars,plaza}){
 const {box,panel,quad,solid,finish}=tools('OOTEMORI B2　東西線から丸ノ内線へ');
 const slab=(x,y,z,w,t,d,c,m=flat,...args)=>box(x,h+y,z,w,t,d,c,m,...args);
 const face=(x,y,z,w,t,a,m,c=W,u=1,v=1)=>panel(x,h+y,z,w,t,a,c,m,u,v);
 const floor=(a,b,n,s,m,u,v,y=.009)=>quad([a,h+y,s],[b,h+y,s],[b,h+y,n],[a,h+y,n],W,m,u,v);
 const graphite=ink(192,384,(g,r,t,grad)=>{
  r(0,0,192,384,grad(0,0,192,0,['#1b191b','#3f3934','#39332f','#292624','#171617']));
  for(let i=0;i<240;i++)r(i*29.3%192,i*23.2%384,30,1.4,i%2?'#ddddea14':'#00000027');
  for(let j=0;j<384;j+=96){r(0,j,192,1,'#15110e');r(0,j+1,192,1,'#6a6663')}
 });
 const glass=ink(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,0,384,['#435965','#a6cada','#bfdbdc','#e9f1d3','#829260']));
  for(let x=0;x<256;x+=51){
   r(x,0,4,384,'#425054');r(x+5,0,1,384,'#e4fbff');
   for(let j=0;j<31;j++)r(x+j*7%50,378-j*23%47,7,11,['#42734f','#699355','#c1da8a'][j%3])
  }
  for(const y of [86,345])r(0,y,256,4,'#555954')
 });
 const tile=ink(640,400,(g,r,t,grad)=>{
  r(0,0,640,400,'#756451');
  for(let j=0;j<10;j++)for(let i=0;i<16;i++){
   const value=(j===0||j===1||i<3||i>12?40:164)+(i*19+j*7)%12;
   r(40*i,40*j,39.45,39.45,'rgb('+value+','+(value-7)+','+(value-20)+')')
  }
  for(let i=0;i<3600;i++)r(i*89.7%640,i*27.73%400,2,1,i%3?'#0000000e':'#fffeea1e');
  r(0,0,640,400,grad(0,0,640,0,['#0a070768','#ffda7b14','#ffdfbb12','#fffeeb30','#ffedbe3d','#07020152']));
  for(const x of [101,458,534]){
   const spot=g.createRadialGradient(x,225,8,x,225,181);
   spot.addColorStop(0,'#fff6d952');spot.addColorStop(1,'#ffffe300');r(x-181,44,362,362,spot)
  }
 });
 const ceiling=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,384,384,['#746859','#b4a993','#a99989','#796f60']));
  for(let i=0;i<384;i+=128){r(i,0,1,384,'#372f27');r(0,i,384,1,'#473c31')}
  for(const x of [64,320])for(const y of [64,320]){
   g.beginPath();g.arc(x,y,5,0,2*P);g.fillStyle='#fffce1';g.fill()
  }
 });
 const high=11.86;
 drawAtm({tools,ink,flat,steel,h});
 drawSouthBank({tools,ink,flat,steel,h,stone,ceiling,tile,sign:wordmark(ink,'ote-stair-entry')});
 // The soffit is low at the ATM and the far station exit, open over the
 // high shop windows. The dark outer margins meet the plaza bands.
 floor(-4,6,-483,-410,tile,1,12);
 floor(-4,6,-501,-483,tile,1,3);
 for(const [x,a] of [[-3.973,H],[5.973,-H]])
  face(x,1.64,-492,18,3.28,a,stone,0xd2c4b5,6,1);
 face(4.79,1.64,-500.973,2.42,3.28,0,stone,0xcbb9ac);
 face(-2.215,1.64,-500.973,3.57,3.28,0,stone,0xcbb9ac);
 // Dark stone return between the florist and the optician. A row of
 // recessed lights grazes the lower panels below the double-height pier.
 const wash=ink(640,320,(g,r,t,grad)=>{
  r(0,0,640,320,grad(0,0,0,320,['#35291e','#716351','#61594e','#514c45','#29241f']));
  for(let i=0;i<3;i++){
   const x=106+i*214;
   const spot=g.createRadialGradient(x,61,3,x,108,139);
   spot.addColorStop(0,'#ffdf9dbb');spot.addColorStop(.43,'#ffe8b754');spot.addColorStop(1,'#fff5dc00');
   r(x-139,-20,278,281,spot)
  }
  for(let j=0;j<680;j++)r(j*21.227%640,j*12.017%320,66,1,j%2?'#ece7bc0e':'#231b1218');
  for(let i=0;i<8;i++)r(i*80,0,1.05,320,'#312d29');
  for(let j=0;j<5;j++)r(0,j*64,640,1.05,'#312d29')
 });
 face(-3.974,1.64,-445.12,7.7,3.28,H,wash);
 slab(-3.94,.096,-445.12,.114,.18,7.77,0x211f1b);
 slab(-3.71,3.22,-445.12,.58,.12,7.77,0x211d19);
 for(const z of [-447.69,-445.12,-442.55])slab(-3.57,3.152,z,.118,.017,.13,0xffeabe);
 for(const z of [-449.02,-441.21])slab(-3.91,5.94,z,.20,11.86,.21,W,graphite,1,4);
 solid(-3.95,-445.12,.18,7.98);
 // Lit directory on the return at the foot of the station passage.
 const screen=ink(384,224,(g,r,t,grad)=>{
  r(0,0,384,224,'#191a1a');
  r(21,20,342,156,grad(0,0,0,185,['#bfe4f1','#58bdf5','#058acb','#08448c']));
  for(let j=0;j<32;j++){
   const a=16+j*17%72;
   r(26+j*10,176-a,9,a,j%2?'#16477e':'#2871aa')
  }
  t('大手町',192,73,41,200);t('MIZUHO',309,197,18,93)
 });
 face(-2.22,1.68,-500.944,3.02,1.75,0,screen);
 for(const [x,u,z,v,y] of [[-4,6,-501,-483,3.28],[-4,6,-435,-410,3.28],
   [-4,6,-483,-435,high],[-27,-4,-483,-461,high]]){
  quad([x,h+y,z],[u,h+y,z],[u,h+y,v],[x,h+y,v],W,ceiling,(u-x)/4.5,(v-z)/4.5)
 }
 for(const z of [-411,-414,-417,-420,-423,-426,-429,-432,-434.9,-485,-488,-491,-494,-497,-500]){
  const end=6;
  slab((end-4)/2,3.24,z,end+4,.078,.158,0x211f1e);
  for(let x=-3.2;x<end;x+=1.7)slab(x,3.192,z,.086,.016,.075,0xfffee1)
 }
 face(-3.978,1.64,-420.5,9,3.28,H,stone,0xb4a393,3,1);
 face(5.978,1.64,-413,6,3.28,-H,stone,0xb4a393,2,1);
 // End wall above the low ceiling. Two irregular fields of colour mark the
 // return to Tozai. These are original colour blocks, not the artwork.
 const art=ink(320,512,(g,r,t,grad)=>{
  r(0,0,320,512,'#6e4f39');
  for(const [x,y,w,d,c] of [[0,0,152,86,'#eedb91'],[0,93,152,31,'#ab8d45'],[0,131,152,161,'#e6a13a'],
    [0,298,152,116,'#bd4534'],[0,421,152,91,'#6e3144'],[159,0,161,95,'#dfc578'],[159,102,161,38,'#685640'],
    [159,147,161,233,'#dbc6ab'],[159,388,161,45,'#e1d6b4'],[159,441,161,71,'#503d32']])r(x,y,w,d,c);
  r(0,0,320,512,grad(0,0,320,90,['#5a2a2429','#fff69a38','#fff4d411','#2b14122b']))
 });
 art.map.name='ote-south-art';
 face(1,7.57,-435,10,8.58,P,stone,0xe3d4bf,3,2.75);
 slab(1.55,7.35,-435.12,4,6.37,.20,0x4d3b30);
 face(1.55,7.35,-435.24,3.96,6.32,P,art);
 face(1,7.57,-483,10,8.58,0,stone,0xb9ae9b,3,2.75);
 face(-15.5,6,-483,23,12,0,stone,0xb0a595,7,4);
 face(-3.985,7.57,-448,26,8.58,H,stone,0xbbac99,8,2.75);
 // Deep reveals between the dark piers and the clerestory. The shop
 // fronts are below these spandrels; no new route to grade is implied.
 face(6,4.68,-459,48,2.8,-H,stone,0xdfcaa9,16,1);
 face(6,9,-459,48,5.84,-H,glass,0xc6d6df,6,1);
 for(const z of [-422.4,-428.75,-435.4,-441.65,-447.85,-454.1,-460.35,-466.5,-472.1,-482.65]){
  const y=z> -435?3.24:high,x=5.29;
  slab(x,y/2,z,1.38,y,.89,W,graphite,1.4,3.6);
  solid(x,z,1.38,.89);
  if(y>4)slab(4.59,y/2,z,.044,y,.61,0x332c26)
 }
 for(const [x,z] of pillars){
  slab(x,5.95,z,1.12,11.9,1.26,W,graphite,1.2,3.6);
  slab(x,.128,z,1.17,.25,1.31,0x211d1a);solid(x,z,1.17,1.31)
 }
 for(const [x,d,c] of [[-3.28,1.45,0x292320],[5.2,1.64,0x302a25]]){
  slab(x,11.63,-459,d,.42,48,c);
  slab(x+(x<0?.72:-.82),11.39,-459,.085,.05,47.9,0xfff2c5)
 }
 for(const z of [-428,-475])for(const side of [-1,1])
  slab(-3.96,z===-475?7.5:3.14,z+side*(z===-475?2.02:1.82),.021,z===-475?8.81:.17,.021,0x352f2c);
 // The screen is on the upper facing of the opening, not a solid wall
 // spanning the route. A narrow light cove outlines the gallery.
 slab(-4,9.96,-475,.64,3.7,14.5,0x28201c);
 slab(-4.23,6.01,-475,.32,4.36,9.06,0x171615);
 face(-4.402,6.01,-475,8.76,4.15,-H,vision(ink));
 slab(-4.22,3.68,-475,.78,.21,9.4,0xe3cfad);
 slab(-4.62,3.63,-475,.067,.073,9.34,0xfff7cb);
 for(const z of [-479.76,-470.24]){
  slab(-4.23,6,z,.78,4.7,.29,0x252321);
  slab(-4.64,6,z,.048,4.7,.066,0xfff5c6)
 }
 slab(-5.6,7.72,-465.72,3.19,.65,9.39,0x53473b);
 slab(-7.22,7.47,-465.72,.067,.083,9.39,0xfff5cb);
 slab(-5.63,7.46,-470.42,3.21,.072,.058,0xfff6d2);
 // B1 bridge over the public stair, with a backlit fascia and four vents.
 slab(-20.09,rise-.26,-472,.20,.55,21.95,0x443b32);
 slab(-19.97,rise-.506,-472,.042,.056,21.9,0xfff2c7);
 for(const [a,b] of [[-467,-461],[-478,-471],[-483,-478]]){
  slab(-20.035,rise+.166,(a+b)/2,.09,.32,b-a,0x221c18)
 }
 face(-26.98,10.02,-472,21.98,3.68,H,glass,0xe4eee4,4,1);
 for(let j=0;j<8;j++)slab(-26.91,10.1,-462-j*2.84,.17,3.66,.09,0x302e2e);
 const vents=ink(512,64,(g,r)=>{
  r(0,0,512,64,'#aea18e');
  for(let i=0;i<4;i++)for(const [radius,color] of [[20,'#6e604e'],[16,'#2c2624'],[12,'#0c0d0b']]){
   g.beginPath();g.arc(64+i*128,32,radius,0,2*P);g.fillStyle=color;g.fill()
  }
 });
 face(-20.001,3.75,-476,6.4,.8,H,vents);
 slab(-20.12,3.32,-476,.16,1.60,7.07,0xad9f8d);
 face(-19.979,2.91,-476,4.18,.588,H,plaza);
 // Back of the display faces the mall. Keep the station signs on the
 // lower soffits and leave the middle of the atrium unobstructed.
 face(-4.055,6.01,-475,8.95,4.34,H,stone,0xf0e3ce,3,1.45);
 const route=ink(1024,130,(g,r,t)=>{
  r(0,0,1024,130,'#19191a');t('←',51,66,70,82);
  t('B1',136,66,42,87);
  for(const [x,color,code,line] of [[428,'#db4120','M','丸ノ内線'],[685,'#826bd2','Z','半蔵門線']]){
   g.beginPath();g.arc(x,65,36,0,2*P);g.fillStyle=color;g.fill();
   t(code,x,65,44,64);t('東京メトロ',x+125,45,25,146);t(line,x+125,85,33,153)
  }
  t('↑',966,64,70,80)
 });
 const wordBack=plazaTurn=>ink(756,96,(g,r,t)=>{
  r(0,0,756,96,'#1e1b19');t('↑',48,47,56,60);
  for(const [x,c,id,jp,en] of [[114,'#009fd9','T','東西線','Tozai Line'],
   [297,'#009f75','C','千代田線','Chiyoda Line'],[488,'#167caf','I','都営三田線','Toei Mita Line']]){
   g.beginPath();g.arc(x,48,25,0,2*P);g.fillStyle=c;g.fill();
   t(id,x,48,29,35);t(jp,x+94,32,24,129);t(en,x+94,66,16,122)
  }
  if(plazaTurn)t('B1 →',692,48,32,94)
 });
 route.map.name='ote-mz-route';
 for(const z of [-433.4]){
  slab(1,2.9,z,4.78,.66,.16,0x211e1c);
  face(1,2.90,z+.084,4.75,.605,0,route);
  face(1,2.90,z-.084,4.75,.605,P,wordBack(false))
 }
 const metro=ink(768,97,(g,r,t)=>{
  r(0,0,768,97,'#1f2022');t('↑   丸ノ内線・半蔵門線',384,48,46,667)
 });
 slab(1,2.9,-484.6,4.42,.63,.16,0x211e1c);
 face(1,2.9,-484.51,4.38,.575,0,metro);
 face(1,2.9,-484.69,4.38,.575,P,wordBack(true));
 finish()
}
