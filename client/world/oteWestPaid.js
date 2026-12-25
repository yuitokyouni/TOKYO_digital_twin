import {westPaid,westPaidFloor,westObstacles,westPaidWalk} from '../sim/oteWestPaid.js';
import {drawTozaiLanding} from './oteTozaiLanding.js';

const W=0xffffff,navy=0x192532,H=Math.PI/2;
const {axis,top,first,second,bottom,lower,half,deck,north,south}=westPaid;

export function drawWestPaid({tools,surface,flat,steel,floor,wall,roof,yellow,board,h}){
 const {quad,box,beam,panel,finish}=tools('東西線 西改札からホームへの通路');
 const height=3.28,level=x=>westPaidFloor(x,axis);
 const stripe=(a,b,y,z,w,m,c=W)=>{
  quad([a,y,z-w/2],[a,y,z+w/2],[b,y,z+w/2],[b,y,z-w/2],c,m,w/.32,(b-a)/.32)
 };
 const hang=(x,y,z,w,m,back)=>{
  box(x,y,z,.124,.646,w+.07,navy,flat);
  panel(x-.066,y,z,w,.593,-H,W,m);
  panel(x+.066,y,z,w,.593,H,W,back);
  for(const s of [-1,1])box(x,y+.49,z+s*w*.41,.043,.44,.04,navy,flat)
 };
 const lamp=(x,y,z,d)=>{
  box(x,y-.038,z,d,.065,.34,0x65696b,flat);
  box(x,y-.077,z,d-.09,.022,.25,0xfffef4,flat)
 };
 const slab=(a,b,y1,y2,n,s,m)=>{
  quad([a,y1,s],[b,y2,s],[b,y2,n],[a,y1,n],W,m,(b-a)/4,(s-n)/4)
 };
 const side=(x,y,z,u,v,d,m=wall)=>{
  quad([x,y,z],[u,v,d],[u,v+height,d],[x,y+height,z],W,m,Math.hypot(x-u,z-d)/3.6,1)
 };
 const cross=(x,y,z,width)=>panel(x,y+height/2,z,width,height,-H,W,wall,width/3.6);
 const goOut=board('出口　西改札','Exit / West Gate','T09');
 // Meet both ends of the former wall at room 328 and enclose the
 // paid area beyond. The short return creates the turn towards the lift.
 for(const y of [h,h+height]){
  const m=y===h?floor:roof;
  quad([-25.82,y,north],[-20.52,y,north],[-20.32,y,-382.12],[-25.82,y,-382.31],W,m,1.36,.54);
  slab(-25.82,top,y,y,north,south,m);
  quad([-20.52,y,north],[-6.98,y,north],[-6.98,y,-380.33],[-20.38,y,-380.57],W,m,3.4,.12)
 }
 side(-25.82,h,-382.31,-25.82,h,south);
 side(-25.82,h,south,top,h,south);
 side(-20.32,h,-382.12,-20.52,h,north);
 side(-6.98,h,north,-6.98,h,-380.33);
 side(-6.98,h,north,top,h,north);
 cross(top,h,(north+axis-half)/2,axis-half-north);
 // Low frosted glass, with the unpaid concourse visible above it.
 const glass=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,43,256,['#68817e','#93a6a5','#c1d3c8','#b4c9c5']));
  for(let j=0;j<256;j+=9)r(j,0,1,256,'#fafef815');
  r(0,16,256,2,'#f0f9f8a0')
 });
 const shaft=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,256,0,['#111918','#536359','#2c3636','#1d2726','#586258']));
  for(let j=0;j<256;j+=63)r(j,0,4,384,'#1c252555');
  for(let j=0;j<4;j++)r(91+j*35,0,8,384,'#efffdb10');
  r(0,117,256,4,'#080d0c9c');r(0,315,256,69,'#90968836')
 });
 for(let i=0;i<10;i++){
  const x=-20.52+1.354*i;
  box(x,h+1.64,north,.095,height,.12,0x535a59,steel);
  panel(x+.677,h+.675,north,1.354,1.35,0,W,glass)
 }
 for(const y of [.07,1.35,3.22])box(-13.75,h+y,north,13.54,.115,.107,0x3f4949,flat);
 // Suspended lighting, yellow guide from the gate, elevator and piers.
 for(let x=-24;x<top;x+=3.4){
  box(x,h+3.247,-378.35,.235,.06,3.61,0x323735,flat);
  for(const s of [-1,1])box(x,h+3.203,-378.35+s*1.29,.15,.034,.15,0xfffef6,flat)
 }
 for(let i=1;i<westPaidWalk.length;i++){
  const [a,z]=westPaidWalk[i-1],[b,v]=westPaidWalk[i];
  if(a>=top)break;
  quad([a,h+.026,z-.153],[a,h+.026,z+.153],[b,h+.026,v+.153],[b,h+.026,v-.153],W,yellow,1,(b-a)/.32)
 }
 const lift=surface(256,512,(g,r,t)=>{
  r(0,0,256,512,'#fafafa');r(0,0,256,21,'#1377a9');r(0,423,256,89,'#13346b');
  r(55,91,146,132,'#173665');t('↓',126,115,55,60);for(const x of [91,128,165]){
   g.fillStyle='#fff';g.beginPath();g.arc(x,152,8,0,Math.PI*2);g.fill();
   r(x-12,163,24,24,'#fff');for(const d of [-6,6])r(x+d-4,187,8,24,'#fff')
  }
  t('↗',190,57,59,81,'#141b21');
  g.fillStyle='#00a5d9';g.beginPath();g.arc(128,286,51,0,Math.PI*2);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(128,286,39,0,Math.PI*2);g.fill();
  t('T',128,286,57,62,'#151821');t('東西線ホームゆき',128,360,24,218,'#172131');
  t('エレベーター',128,389,24,208,'#172131');t('Elevator to Tozai Line',128,411,14,176,'#172131')
 });
 // Recessed information bay opposite the fare gates.
 const rear=(x,y,w,l,m,c=W,offset=.032)=>panel(x,h+y,south-offset,w,l,Math.PI,c,m);
 const casing=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#514f4a','#9f9d93','#e4ded2','#6f6e67','#454440']));
  for(let j=0;j<256;j+=16){r(j,0,2,256,'#14141472');r(j+2,0,2,256,'#efffff6f')}
  for(const x of [44,126,210])r(x-29,0,58,256,grad(x-29,0,x+29,0,['#eeeeee00','#fffddd67','#eeeeee00']))
 });
 rear(-22.85,1.71,4.1,2.64,flat,0x3e4445);
 rear(-22.85,1.71,3.85,2.39,casing,W,.046);
 rear(-22.85,.65,3.85,.49,flat,0x626967,.064);
 rear(-22.85,2.84,3.76,.065,flat,0xfffbea,.065);
 rear(-19.74,1.54,1.1,2.22,lift);
 rear(-22.85,2.07,2.95,.44,board('東西線　3・4番線','Tozai Line','T09','←'),W,.071);
 const notice=surface(224,300,(g,r,t)=>{
  r(0,0,224,300,'#e9d149');r(14,39,196,130,'#364f68');t('足元にご注意',112,20,25,187,'#313640');
  t('!',112,103,103,99,'#ebd069');t('Watch your step',112,198,24,195,'#323939');
  for(let y=227;y<275;y+=12)r(18,y,y%5?185:138,4,'#715a35')
 });
 for(const [i,[x,z,w,d]] of westObstacles.entries()){
  const y=level(x);
  box(x,y+height/2,z,w,height,d,i===2?W:0xe7e4dc,i===2?shaft:flat);
  box(x,y+.065,z,w+.022,.13,d+.026,0x868c87,steel);
  if(i===0)panel(x-w/2-.01,y+1.61,z,.785,1.11,-H,W,notice);
  if(i===1)panel(x-w/2-.01,y+1.37,z,.889,2.47,-H,W,lift);
  if(i===2){
   for(let j=0;j<=3;j++)box(x-w/2+j*w/3,y+1.64,z-d/2,.064,height,.081,0x656c6b,steel);
   for(const s of [-1,1])box(x-w/2,y+1.64,z+s*d/2,.071,height,.072,0x777d7b,steel)
  }
  if(i>=3)for(const h0 of [.24,2.89])box(x,y+h0,z,w+.025,h0<1?.25:.093,d+.03,0x008ac4,flat)
 }
 hang(-17.46,h+2.75,-378.23,3.51,board('東西線　のりば','Tozai Line','T09'),board('出口　西改札','Exit / West Gate','T09','↗'));
 hang(top-.42,h+2.715,axis,3.21,board('東西線　3・4番線','Tozai Line','T09','↓'),goOut);
 for(const x of [top-.5,bottom+.5])stripe(x-.178,x+.178,level(x)+.031,axis,half*1.95,yellow);
 // Two flights share their exact breakpoints and level with the walking
 // surface. A tread top follows its midpoint; there is no overlapping ramp.
 for(const [a,b] of [[top,first],[first,second],[second,bottom]]){
  const A=level(a),B=level(b);
  slab(a,b,A+height,B+height,axis-half,axis+half,roof);
  if(A===B)slab(a,b,A,B,axis-half,axis+half,floor);
  else{
   const rise=(A-B)/17,run=(b-a)/17;
   for(let i=0;i<17;i++){
    const x=a+run*i,y=A-(i+.5)*rise;
    const front=(u,p,q)=>quad([u,p,axis-half],[u,p,axis+half],[u,q,axis+half],[u,q,axis-half],0x7b766f,flat);
    front(x,y,i===0?A:y+rise);
    if(i===16)front(b,B,y);
    slab(x,x+run,y,y,axis-half,axis+half,floor);
    stripe(x+run-.052,x+run-.007,y+.004,axis,half*2,flat,0x4f5355)
   }
  }
  for(const s of [-1,1]){
   const z=axis+s*half,r=axis+s*(half-.115);
   side(a,A,z,b,B,z);
   for(const l of [.64,.9])beam([a,A+l,r],[b,B+l,r],.049,0x838d90);
   for(let i=0;i<(A===B?1:3);i++){
    const x=a+(b-a)*i/3;
    beam([x,level(x),r],[x,level(x)+.913,r],.055,0x969e9e)
   }
   const x=(a+b)/2;
   box(x,level(x)+3.16,axis+s*.95,.12,.067,1.39,0xfffef3,flat)
  }
 }
 // Same door spacing, station signs and height datum as the C11 end.
 // The excerpt is intentionally closed off from the unmodelled midsection.
 for(const y of [lower,lower+height])slab(bottom,23,y,y,axis-deck,axis+deck,y===lower?floor:roof);
 for(const s of [-1,1]){
  const z=axis+s*deck;
  side(bottom,lower,z,23,lower,z);
  cross(bottom,lower,axis+s*(deck+half)/2,deck-half);
  for(let x=8.8;x<23;x+=3.8)lamp(x,lower+height,axis+s*1.87,2.88);
 }
 cross(23,lower,axis,deck*2);
 // Back of the existing platform 3 / 4 board below. Keep the forward
 // sightline clear from the final steps and point back to the exit.
 panel(8.562,lower+2.538,axis,4.43,.56,H,W,goOut);
 finish();
 drawTozaiLanding({tools:label=>tools(label,bottom+121,axis+387),ink:surface,flat,steel,h:lower})
}
