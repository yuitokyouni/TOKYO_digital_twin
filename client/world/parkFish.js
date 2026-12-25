// Brick Square B1, Yoshinari. The shop is seen from the corridor at z < -17.
// u increases to the viewer's right, d out into the hall. Recesses are estimated.
import {stores} from './southFrame.js';
export function parkFish({box,panel,quad,beam,solid,paint,lit,pane,top,tall}){
 const [x,z,name,w]=stores.fish,W=0xffffff,oak=0xc9a678,dark=0x463427,walnut=0x755337;
 const p=(u,y,d)=>[x-u,top+y,z-d];
 const b=(u,y,d,width,h,depth,c,m=lit)=>box(...p(u,y,d),width,h,depth,c,m);
 const f=(u,y,d,width,h,c,m=lit)=>panel(...p(u,y,d),width,h,Math.PI,c,m);
 const stop=(u,d,width,depth)=>solid(x-u,z-d,width,depth);
 const ash=paint(384,512,(g,r,t,l)=>{
  r(0,0,384,512,l(0,0,0,512,'#816142','#c29869','#d4b383','#c5a272','#98744e'));
  for(let i=0;i<860;i++)r((i*173.29)%384,(i*227)%630-140,.9,231,i%2?'#5f3f2315':'#fff2b51b');
  for(let i=1;i<6;i++)r(i*64,0,1,512,'#3f210f47')
 });
 const plaster=paint(384,512,(g,r,t,l)=>{
  r(0,0,384,512,l(0,0,0,512,'#40382a','#796245','#b19773','#988365','#726144'));
  for(let i=0;i<500;i++)r(0,i,(i*51)%385,1,i%3?'#281b1012':'#fff8db19')
 });
 const plaque=paint(256,224,(g,r,t,l)=>{
  r(0,0,256,224,l(0,0,256,0,'#9d5141','#d4835e','#a95f47'));
  t('魚料理',128,39,29,175,'#ffeacc');t('吉 成',128,110,77,192,'#ffefdf');
  t('渋谷  吉成本店',128,184,23,191,'#fff4da')
 });
 const menu=paint(384,512,(g,r,t,l)=>{
  r(0,0,384,512,l(0,0,384,512,'#e6d8b4','#fff7e5','#f0e1c7'));
  t(name,192,43,30,340,'#44251e');r(26,74,332,3,'#8a3922');
  for(let i=0;i<4;i++){
   const y=92+i*103;
   r(24,y,138,88,i%2?'#936942':'#442d18');
   g.beginPath();g.ellipse(93,y+44,58,36,0,0,2*Math.PI);g.fillStyle='#eae0b9';g.fill();
   for(let j=0;j<14;j++)r(47+((23*j+3*i)%75),y+20+(17*j)%41,21,13,['#846132','#8f3022','#5c792f','#ec8656'][j%4]);
   t(['お刺身','焼き魚','煮 魚','海鮮丼'][i],247,y+24,22,155,'#562e19');
   for(let j=0;j<3;j++)r(184,y+47+j*10,159-j*22,3,'#886851')
  }
 });
 const poster=paint(256,384,(g,r,t,l)=>{
  r(0,0,256,384,l(0,0,0,384,'#bca180','#ffedbe','#e5b46a','#6e3823'));
  r(48,99,112,218,'#f7eac5');r(56,139,96,169,'#de8c28');
  r(64,146,11,146,'#fffacc9f');r(106,121,13,164,'#ffec927c');
  r(158,154,58,95,'#ffecbf');r(159,167,43,69,'#d99442');
  t('生ビール',128,52,43,219,'#522315');t('吉成',128,349,26,153,'#fffada')
 });
 // Deep set plaster wall and pale timber piers.
 b(-2.66,tall/2,-.216,w/2-1.28,tall,.164,W,plaster);
 for(const y of [.018,tall-.018])b(-2.66,y,-.109,2.76,.036,.382,dark);
 b(-4.015,tall/2,-.094,.05,tall,.311,walnut);
 for(const [u,width] of [[-.64,1.28],[3.63,w/2-3.22]]){
  b(u,tall/2,-.068,width,tall,.415,W,ash);
  b(u,.044,.137,width,.088,.019,dark)
 }
 b(-2.66,2.715,-.09,2.76,.079,.085,dark);
 for(const [u,width] of [[-3.717,.567],[-3.075,.567],[-1.78,.844]]){
  b(u,1.123,-.091,width,2.226,.074,0xe3dcc4);
  for(const y of [.066,2.202])b(u,y,-.017,width,.074,.085,oak);
  const count=Math.round(width/.061);
  for(let j=0;j<=count;j++){
   const a=u+width*(j/count-.5);
   b(a,1.136,-.014,.026,2.119,.073,0xa38058);
   f(a,1.136,.024,.026,2.119,0xe7cda3)
  }
 }
 b(-2.475,1.956,-.052,.414,.405,.161,walnut);f(-2.475,1.956,.031,.394,.382,W,plaque);
 // Timber menu lectern, low waiting stool and its folded card.
 const M=(u,v)=>p(-2.477+u,1.141-.346*v,.343+v);
 for(const i of [-1,1]){
  b(-2.477+i*.272,.54,.416,.036,1.079,.037,dark);
  b(-2.477+i*.272,.027,.336,.049,.054,.449,dark);
  beam(M(-.349,i*.235),M(.349,i*.235),.039,oak);
  beam(M(i*.349,-.235),M(i*.349,.235),.042,oak)
 }
 quad(M(-.35,.234),M(.35,.234),M(.35,-.234),M(-.35,-.234),W,menu);
 stop(-2.477,.334,.718,.494);
 for(const a of [-1,1])for(const k of [-1,1])b(-3.39+a*.301,.219,.275+k*.172,.044,.439,.043,oak);
 b(-3.39,.457,.275,.71,.057,.433,0xe0c09b);b(-3.39,.593,.212,.273,.228,.035,0xfff9e9);
 f(-3.39,.593,.233,.268,.222,W,menu);stop(-3.39,.275,.71,.433);
 // Glazed dining bay with a high transom, milky lower panes and lit counter behind.
 b(1.61,tall*.5,-1.741,3.22,tall,.13,W,plaster);
 for(const i of [0,3.22])b(i,1.635,-.882,.038,3.27,1.624,walnut);
 b(1.61,.478,-.056,3.22,.956,.306,W,plaster);
 b(1.61,3.069,-.084,3.22,.402,.204,W,plaster);
 b(1.61,.041,.106,3.22,.082,.021,dark);
 b(1.61,1.222,-1.21,3.2,.108,.885,walnut);
 b(1.61,2.497,-1.241,3.2,.043,.623,0xffedbd);
 for(let i=0;i<7;i++){
  const u=.218+i*.465;
  b(u,2.47,-.825,.016,.65,.016,dark);b(u,2.108,-.825,.162,.134,.149,0xfff4cf);
  b(u,2.108,-.825,.119,.185,.123,0xffedb6)
 }
 f(1.61,1.914,-.035,3.22,1.948,0xd7d3b4,pane);
 f(1.61,1.206,-.052,3.22,.473,0xddcfb3);
 for(const u of [.039,.775,1.486,2.008,2.473,3.182])b(u,1.721,.019,.056,1.519,.088,walnut);
 for(const y of [.955,1.447,1.819,2.472,2.878])b(1.61,y,.025,3.22,.062,.151,walnut);
 for(let j=0;j<22;j++)b(.025+j*.151,2.667,.012,.023,.367,.071,walnut);
 // Cloths sag slightly in the window. Preserve a separate woven edge at each side.
 function cloth(u,y,width,h,label,ink){
  const m=paint(256,384,(g,r,t,l)=>{
   r(0,0,256,384,l(0,0,256,0,'#121417',ink,'#17191e',ink,'#171516'));
   for(let i=0;i<label.length;i++)t(label[i],128,192+(i-(label.length-1)*.5)*127,label.length>1?117:153,196,'#f0e8d5','700');
   r(17,337,24,24,'#9a5032')
  });
  const q=(i,s)=>p(u+width*(i/12-.5),y+s*h-.015*Math.sin(i*.26),.134+.016*Math.sin(i*1.3));
  for(let j=0;j<12;j++)quad(q(j,-.5),q(j+1,-.5),q(j+1,.5),q(j,.5),W,m,1/12,1,j/12)
 }
 cloth(1.12,1.855,.701,1.149,'鍋島','#333439');
 cloth(1.888,1.318,.456,.598,'貴','#343949');
 cloth(2.167,2.135,.393,.579,'酒','#292128');
 for(const [u,y,width,h] of [[-.63,2.27,.247,.354],[-.266,1.916,.252,.374],[-.62,1.62,.373,.225],[-.916,1.77,.197,.293],[-.998,1.414,.289,.193],[-.512,1.299,.234,.313],[-.23,1.461,.22,.295],[3.57,1.832,.297,.44],[3.849,1.758,.189,.335]])f(u,y,.144,width,h,y>1.8?W:0xe9ccaa,y>1.8||y===1.414?poster:menu);
 // Straw-bound sake cask beside the pier. Cylindrical hoops, lid and calligraphy.
 const cask=paint(768,256,(g,r,t,l)=>{
  r(0,0,768,256,l(0,0,0,256,'#a08d63','#efe2b9','#fff1ca','#ae9460'));
  for(let i=0;i<768;i+=3)r(i,0,1,256,'#96794848');
  for(const x of [108,384,660])t('貴',x,135,160,184,'#242119','900')
 });
 const rings=[[.006,.211],[.043,.228],[.442,.241],[.471,.232],[.523,.203],[.523,0]];
 const ring=(j,i)=>{const [y,r]=rings[j],a=(i/24-.5)*2*Math.PI;return p(.314+r*Math.sin(a),y,.366+r*Math.cos(a))};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<24;i++){
  const band=j===1;
  quad(ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i),band?W:0xb39d75,band?cask:lit,1/24,1,i/24)
 }
 stop(.314,.366,.484,.484)
}
