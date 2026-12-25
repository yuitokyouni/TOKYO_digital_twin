// Marunouchi Brick Square B1. u grows to the right when looking into
// the shop, d projects into the hall. The directory gives the bay width.
import {stores} from './southFrame.js';
const {sin,cos,PI}=Math;
export function parkOsio({box,panel,quad,beam,plane,solid,paint,wood,lit,pane,top,tall}){
 const [x,z,name,w]=stores.sio,W=0xffffff,oak=0xbc8c5c,iron=0x282422,brass=0xc19c61;
 const pt=(u,y,d)=>[x-u,top+y,z-d];
 const block=(u,y,d,b,h,r,col,m=lit)=>box(...pt(u,y,d),b,h,r,col,m);
 const face=(u,y,d,b,h,col,m=lit)=>panel(...pt(u,y,d),b,h,PI,col,m);
 const deck=(u,y,d,b,h,col,m=lit)=>plane(...pt(u,y,d),b,h,col,m);
 const rod=(a,b,r,col)=>beam(pt(...a),pt(...b),r,col);
 const stop=(u,d,b,r)=>solid(x-u,z-d,b,r);
 // Open rings for the spun lamp shades, cups and table legs.
 function lathe(u,d,bands,n=12){
  const p=([y,r],i)=>pt(u+r*sin(i*2*PI/n),y,d+r*cos(i*2*PI/n));
  for(let i=0;i<n;i++)for(let k=1;k<bands.length;k++){
   const a=bands[k-1],b=bands[k];
   quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),b[2],lit)
  }
 }
 const trim=0x182a31,blue=0x223641,light=0x334957;
 const plaster=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,512,16,'#ad9984','#ddc9ae','#e7dbcc','#b29e86'));
  for(let i=0;i<6000;i++)r(254*(1+sin(713*i)),254*(1+cos(61*i)),4,3,i%2?'#5a514616':'#fffced14');
  t(name,116,268,31,146,'#654c3a','400')
 });
 const card=paint(384,640,(g,r,t,l)=>{
  r(0,0,384,640,'#282729');
  for(let i=0;i<27;i++){
   const a=i<9?i*43%320:i%2?5:314,b=i<9?(i%2)*46:91+(i-9)*28;
   r(a,b,60,49,['#dfcfaa','#d98e55','#eaded3','#92774e'][i%4]);
   r(a+3,b+4,53,6,'#542821');r(a+5,b+19,25,21,'#fff3d5')
  }
  t('o / s i o',192,161,63,224,'#fff');
  for(let j=0;j<3;j++){
   t(['Lunch','Dinner','Wine'][j],192,231+117*j,32,163,'#ffeece');
   for(let k=0;k<4;k++)r(101,263+117*j+k*14,178-k*11,3,'#d8cbaa')
  }
 });
 // Dining room and a lit service counter.
 const bar=paint(768,384,(g,r,t,l)=>{
  r(0,0,768,384,l(0,0,0,384,'#32281f','#9e7c56','#dcc49b','#503838'));
  for(let k=0;k<3;k++)for(let i=0;i<29;i++){
   const j=(i+k*3)%5;
   const x=9+26*i,y=113+126*k,h=53+j*7;
   r(x,y-h,19,h,['#61442e','#857248','#34412d','#422514','#937448'][j]);
   r(x+6,y-h-16,6,16,'#3b2416');r(x+1,y-41,17,23,j%2?'#f1edda':'#eab55d');
   r(x+3,y-h+1,2,11,'#ffffe2ad');r(x-8,y,26,9,'#1b1311')
  }
 });
 const room=paint(512,512,(g,r,t,l)=>{
  r(0,0,512,512,l(0,0,0,512,'#a47754','#f6d9b2','#ddba9d','#a58664','#53392c'));
  r(0,0,512,512,l(0,0,512,0,'#2e1d16ad','#412a1800','#45331800','#2c211c9f'))
 });
 deck(0,.009,-2.16,w,4.32,0x514646);deck(0,tall-.015,-2.16,w,4.32,0xdbc4a3);
 face(0,1.64,-4.309,w,3.28,W,room);
 for(const side of [-1,1])block(side*w/2,1.64,-2.16,.04,3.28,4.32,0xc1a681);
 for(let j=0;j<5;j++)block(-1.68+.571*j,1.665,-4.25,.532,1.363,.051,0x78533b,wood);
 face(1.604,1.597,-4.216,2.39,.965,W,bar);
 for(let i=0;i<4;i++){
  block(1.604,1.12+.318*i,-4.08,2.39,.062,.41,iron);
  block(1.604,1.071+.318*i,-4.055,2.34,.022,.351,0xffddb1)
 }
 block(1.472,.528,-2.14,.788,1.052,3.01,W,wood);
 block(1.472,1.087,-2.14,.893,.087,3.14,iron);
 block(1.032,.947,-2.14,.081,.055,2.96,0xffebc3);
 block(1.479,1.151,-.627,.798,.468,.086,iron);face(1.479,1.165,-.581,.697,.353,0x889fb2);
 for(let j=0;j<9;j++){
  block(1.27,1.242,-1.19-j*.196,.095,.214,.092,0x41392b);
  block(1.27,1.386,-1.19-j*.196,.041,.084,.038,0x382821)
 }
 function chair(u,d){
  for(const a of [-1,1])for(const b of [-1,1])rod([u+a*.214,.014,d+b*.195],[u+a*.173,.425,d+b*.141],.041,oak);
  block(u,.436,d,.469,.057,.413,oak);
  for(let i=-3;i<=3;i++)rod([u+i*.061,.45,d-.153],[u+i*.076,.896,d-.226],.023,oak);
  block(u,.91,d-.223,.486,.075,.039,oak);
  block(u,.198,d,.351,.028,.025,oak)
 }
 for(const u of [-2.36,-1.009])for(const d of [-3.32,-1.52]){
  chair(u-.232,d+.546);chair(u+.239,d+.546);
  block(u,.744,d,1.162,.066,.785,0xd3aa79);block(u,.361,d,.129,.722,.147,iron);
  lathe(u,d,[[.774,.028],[.85,.05,0xbd7334],[.87,0,0xffd78c]],8);
  for(const i of [-1,1])deck(u+.272*i,.778,d+.156,.279,.214,0xf1e3cd)
 }
 for(const d of [-3.05,-1.14])for(const u of [-2.1,-.914,.345,1.58]){
  const h=u<0?1.94:2.21;
  block(u,(tall+h)/2,d,.013,tall-h,.013,iron);
  lathe(u,d,[[h-.154,.012],[h-.123,.069,0xffe4b9],[h-.043,.086,0xfff5d3],[h,.046,0xffe7ba],[h,.173,brass],[h+.065,.051,iron],[h+.118,.023,iron]])
 }
 // Blue-green paneled timber, upper transoms and an open door.
 block(-2.765,1.635,0,1.41,3.27,.175,blue);
 block(.181,3.072,0,4.561,.397,.191,trim);
 for(const [u,b] of [[-1.332,1.442],[1.728,1.359]]){
  block(u,.398,0,b,.796,.181,blue);
  for(const h of [.087,.691,.804])block(u,h,.103,b,.048,.029,light);
  face(u,1.567,.025,b,1.554,0x8aa2ab,pane)
 }
 for(const u of [-2.064,-.567,1.012,2.417])block(u,1.461,.049,.12,2.922,.186,trim);
 block(.176,2.332,.047,4.552,.118,.17,trim);
 face(.181,2.629,.005,4.438,.506,0xb9987a,pane);
 for(const y of [.22,1.16,2.173])block(.942,y,.152,.067,.139,.058,brass);
 block(.918,1.13,-.543,.071,2.259,.076,trim);
 block(.918,1.13,-.277,.028,2.26,.54,0x88abba,pane);
 block(.882,1.13,-.505,.084,.344,.044,brass);
 deck(.238,.013,.3,1.56,.605,0x776957);
 for(const u of [-3.322,-2.206])block(u,1.174,.093,.014,2.337,.011,trim);
 block(-2.764,2.338,.093,1.116,.014,.011,trim);
 block(-2.308,1.068,.127,.075,.075,.074,brass);
 // Bottle shelves in the right bay. Colored glass and paper labels.
 for(let i=0;i<4;i++){
  const y=.833+i*.497;
  block(1.725,y,-.186,1.308,.033,.381,0x7b6440);
  for(let j=0;j<10;j++){
   const u=1.157+j*.124,h=.232+.026*cos(i*8+j*11),d=-.108-.033*sin(j);
   const col=[0x563220,0x3a4125,0xa06427,0x2a2421,0x1a2726][(i+j)%5];
   block(u,y+h/2+.017,d,.093,h,.097,col);block(u,y+h+.079,d,.041,.128,.05,col);
   block(u,y+h+.133,d,.045,.047,.051,j%3?brass:0x883122);
   face(u,y+.112,d+.051,.084,.105,[0xd5a768,0xffeddb,0x922f23,0xfff6cd][(i+j)%4]);
   face(u,y+.13,d+.053,.066,.009,0x694d3a)
  }
 }
 // Turn the plaster reveal away from the aisle, with the little o/sio mark.
 const arc=(i,h)=>pt(2.447+1.019*sin(i*PI/48),h,.129-1.019*(1-cos(i*PI/48)));
 for(let i=0;i<24;i++)quad(arc(i,0),arc(i+1,0),arc(i+1,tall),arc(i,tall),W,plaster,1/24,1,i/24);
 block(w/2,1.635,-.449,.045,3.27,.904,0xc7b192);
 deck(2.962,tall-.003,-.448,1.013,.898,0xebd8c5);
 block(-2.433,.447,.328,1.592,.057,.347,oak);
 deck(-2.433,.476,.328,1.594,.348,0xf3d9bf,wood);
 for(const i of [-1,1])block(-2.43+.614*i,.213,.327,.096,.425,.291,0x82522d);
 stop(-2.433,.328,1.592,.347);
 chair(1.681,.442);stop(1.681,.442,.48,.438);
 const A=(u,h)=>pt(.867+u,h,.791-.234*h);
 for(const k of [-.303,.303]){
  beam(A(k,0),A(k,1.179),.047,iron);
  rod([.867+k,.01,.246],[.867+k,1.153,.526],.036,iron)
 }
 for(const h of [.146,1.174])beam(A(-.314,h),A(.314,h),.047,iron);
 quad(A(-.29,.14),A(.29,.14),A(.29,1.164),A(-.29,1.164),W,card);
 stop(.867,.516,.653,.591)
}
