// Brick Square B1. Registered to the existing glass doors and dogleg.
// Approximate metric dimensions from the two corridor views, not a survey.
import {parkLounge} from './parkLounge.js';
import {stores,parkLift} from './southFrame.js';
const {PI,cos,sin,abs,min,max}=Math,H=PI/2,W=0xffffff,black=0x181716;
const {x:start,z:lift,half,run,rise,landing}=parkLift;
const [cx,cz]=stores.coffee,angle=PI/4,c=cos(angle),s=sin(angle);
const height=t=>rise*min(1,max(0,t/run));
// u increases to the right of a walker facing west. t runs up the flight.
const at=(u,t)=>[start-t,lift-u];
export function parkBelt(x,z){
 const u=lift-z,t=start-x;
 return t>=-.56&&t<=run+.56&&abs(u)<1.625&&abs(u)>.14?Math.sign(u)*.61:0
}
export function parkRise(x,z){
 if(abs(z-lift)<=half&&x<=start&&x>=start-run-landing)return height(start-x)
}
export const parkLanding=(x,z)=>parkRise(x,z)===rise;
const divs=32,ox=start,radius=ox+61,oz=lift+half+radius;
function curve(i,d=0){
 const a=i*H/divs;
 return [ox-(radius-d)*sin(a),oz-(radius-d)*cos(a)]
}
export const parkRails=[-.88,.88].map(u=>[at(u,0),at(u,run)]);
export const parkPier=[ox+.11,oz,.99];
export const parkSeat=Array.from({length:divs+1},(_,i)=>curve(i,.27));
export const cafeLine=[-3.38,3.38].map(u=>[cx+c*u,cz-s*u]);
const returnX=-49.32;
export function parkContains(x,z){
 if(abs(x-parkPier[0])<parkPier[2]&&Math.hypot(x-parkPier[0],z-parkPier[1])<=parkPier[2])return false;
 if(x<start&&z< -23&&x> -80){
  if(abs(z-lift)<=half)return x>=start-run-landing;
  if(x<ox-radius||z<lift+half)return false;
  return Math.hypot(x-ox,min(0,z-oz))<=radius-(z<=oz?.548:0)
 }
 if(z< -31&&x>=start&&x<=returnX)return z>=max(cafeLine[1][1],cz-(x-cx)*s/c);
 if(x>=-52.96&&x<=-46.05&&z> -25&&z<=-22.5)return true
}
export function parkTiles(paint){
 return paint(1024,1024,(g,r,t,l)=>{
  const palette=['#b99580','#c5ab98','#debeaa','#ceac91','#cba891','#b2a08c','#997d6c','#e5ccae','#c2b4a3'];
  r(0,0,1024,1024,'#886855');
  for(let i=0;i<=32;i++)for(let j=-1;j<=28;j++){
   const a=i%32,b=(j+28)%28;
   g.beginPath();for(let k=0;k<6;k++)g.lineTo(32*i+20.88*cos(k*PI/3),1024/28*(j+(i%2)*.5)+20.76*sin(k*PI/3));
   g.closePath();g.fillStyle=palette[Math.floor(abs(sin(a*97+b*17)*6235))%9];g.fill();
   g.strokeStyle='#f2e0c75d';g.stroke()
  }
  r(0,0,1024,1024,l(0,0,0,1024,'#30231866','#fff3d220','#fff8e92e','#42281f19','#fff5da50','#30231866'))
 })
}
export function parkCafe({box,panel,quad,beam,solid,paint,plane,lit,pane,stone,wood,striped,brick,ceiling,tiles,top,tall}){
 // Shared local frame for the shop, its fascia, and its freestanding fixtures.
 const P=(u,h,d)=>[cx+c*u+s*d,top+h,cz-s*u+c*d];
 const face=(u,h,d,w,k,col,m=lit)=>panel(...P(u,h,d),w,k,angle,col,m);
 const body=(u,h,d,w,k,f,col,m=lit)=>{
  const a=u-w/2,b=u+w/2,l=h-k/2,r=h+k/2,y=d-f/2,z=d+f/2;
  face(u,h,z,w,k,col,m);face(u,h,y,w,k,col,m);
  for(const i of [a,b])quad(P(i,l,y),P(i,l,z),P(i,r,z),P(i,r,y),col,m);
  for(const i of [l,r])quad(P(a,i,z),P(b,i,z),P(b,i,y),P(a,i,y),col,m)
 };
 const gloss=paint(128,128,(g,r,t,l)=>r(0,0,128,128,l(0,0,128,88,'#080709','#202025','#111013','#17181b','#08080b')));
 const sign=paint(1536,192,(g,r,t,l)=>{
  r(0,0,1536,192,l(0,0,1536,192,'#101014','#1c1b20','#090a0e','#151419','#0c0b0d'));
  g.shadowColor='#fffcee8e';g.shadowBlur=8;
  g.font='900 138px "DejaVu Sans", Arial, sans-serif';g.fillStyle='#fffef9';
  g.textAlign='center';g.textBaseline='middle';g.fillText('STARBUCKS COFFEE',768,100,1464)
 });
 const poster=paint(256,384,(g,r,t,l)=>{
  r(0,0,256,384,l(0,0,220,384,'#2f2822','#111c19','#18342d'));
  t('STARBUCKS',128,38,27,222,'#f8e8cb','800');t('Frappuccino',128,76,26,205,'#fffbe9','500');
  g.fillStyle=l(65,200,185,200,'#b48258','#fff4d9','#d5b481');g.beginPath();
  for(const [x,y] of [[65,159],[85,301],[171,301],[191,159]])g.lineTo(x,y);g.fill();
  for(const [x,y,w,col] of [[114,151,37,'#fff2cc'],[152,151,29,'#fcf0d8'],[129,128,25,'#fffae8'],[128,225,28,'#116648']]){
   g.fillStyle=col;g.beginPath();g.arc(x,y,w,0,2*PI);g.fill()
  }
  t('★',128,226,24,50,'#ffffef');t('COFFEE   &   CREAM',128,344,18,219,'#e0c69f')
 });
 const menu=paint(1024,192,(g,r,t,l)=>{
  r(0,0,1024,192,'#1b1714');
  for(const [i,a] of ['#fef5e2','#ffe69a','#fffbe9','#262425','#e68d9b','#f9c78e'].entries()){
   const x=171*i+5,b=i===3?'#fcf2df':'#45352f';
   r(x,5,160,179,l(x,5,x+42,184,a,a,'#fff7df'));
   t(['ESPRESSO','TEA','COFFEE','BEVERAGES','SEASONAL','FOOD'][i],x+80,26,18,138,b);
   if(i===1||i===4||i===5){
    r(x+53,72,55,85,i===4?'#ac445e':'#a96d44');r(x+47,61,67,20,'#fffceb');r(x+53,96,55,28,'#ebbb78');
   }else for(let j=0;j<9;j++){r(x+12,46+14*j,62+(5*j%4)*11,3,b+'96');r(x+126,46+14*j,21,3,b+'96')}
  }
 });
 // Counter recessed behind the angled threshold. Under-shelf lighting,
 // glazed pastry case, two register displays and retail shelves.
 body(0,1.53,-3.69,6.76,3.06,.1,0xe8d8b7);
 for(const u of [-3.35,3.35])body(u,1.6,-1.86,.11,3.2,3.74,0xe3d4b8);
 body(0,3.01,-1.89,6.74,.14,3.78,0xfff1d6);
 body(0,-.03,-1.87,6.74,.07,3.8,0xd6c8b3,stone);
 for(let i=0;i<9;i++)body(-2.8+.7*i,2.927,-.9,.13,.02,.12,0xfffff1);
 for(let j=0;j<9;j++)for(let i=0;i<19;i++)face(-2.92+i*.324,1.03+j*.115,-3.63,.32,.11,[0x798162,0xa9ac81,0x777957,0x90925f][(i+3*j)%4]);
 body(0,2.49,-3.4,5.82,.95,.36,0x322a23);face(0,2.5,-3.209,5.72,.92,W,menu);
 body(0,1.978,-3.48,5.75,.05,.31,0xfffed7);
 body(0,.49,-2.94,6,.98,.61,0x584632,wood);
 body(0,.52,-1.83,5.2,1.04,.75,0x8f795d,wood);body(0,1.057,-1.83,5.3,.084,.84,0x2f231e);
 body(0,1.005,-1.443,5.1,.027,.03,0xf4d088);
 for(const u of [-.35,.63,1.63]){
  body(u,1.24,-1.84,.114,.28,.11,0x27211e);
  body(u,1.37,-1.81,.42,.29,.12,0x292326);face(u,1.37,-1.74,.37,.23,0x788aab);
  body(u,1.33,-3.03,.66,.64,.52,0x564c42);face(u,1.32,-2.76,.49,.32,0x222529)
 }
 for(const u of [-.93,.11,1.11,2.12]){
  body(u,1.211,-1.67,.124,.201,.128,0xefe6ca);
  body(u,1.313,-1.67,.143,.025,.143,0x372f2b);
  face(u,1.212,-1.6,.076,.07,0x31654f)
 }
 for(let j=0;j<3;j++){
  body(-1.76,1.113+j*.236,-1.83,1.45,.034,.65,0x372b1d);
  for(let k=0;k<5;k++)body(-2.28+.26*k,1.18+j*.236,-1.74,.196,.09,.23,j===1?0xbc773e:0xedd199);
  body(2.73,.18+j*.36,-.65,.87,.045,.47,0x3d2a1e);
  for(let k=0;k<5;k++)body(2.42+k*.15,.31+j*.36,-.65,.117,.21,.14,[0x466753,0xa87f52,0xf1ddbc][(j+k)%3])
 }
 body(-1.76,1.82,-1.83,1.49,.084,.65,0x292522);face(-1.76,1.43,-1.495,1.44,.72,0x9ccabc,pane);
 body(0,2.788,0,6.76,.99,.39,W,gloss);face(0,2.793,.198,5.94,.762,W,sign);
 body(0,.013,.19,6.76,.021,.57,0x4a3e34);
 for(const k of [-1,1]){
  body(k*3.18,1.23,0,.394,2.46,.36,W,gloss);
  body(k*1.4,1.16,.071,.093,2.32,.122,W,gloss);
  body(k*2.21,.078,.087,1.59,.107,.126,W,gloss);
  face(k*2.21,1.176,.084,1.59,2.22,0x45545b,pane);
  body(k*2.21,.28,-.157,1.55,.45,.39,0x332823);
 }
 for(const k of [-1,1]){
  body(-2.16+k*.34,.63,.467,.047,1.26,.064,black);
  beam(P(-2.16+k*.34,1.2,.467),P(-2.16+k*.34,0,.09),.043,black)
 }
 body(-2.16,.793,.48,.695,1.02,.073,black);face(-2.16,.793,.518,.626,.95,W,poster);
 const [sx,,sz]=P(-2.16,0,.48);solid(sx,sz,.75,.26);
 body(2.62,1.18,.163,.76,1.12,.05,black);face(2.62,1.18,.191,.706,1.06,W,poster);
 // The coffee shop turns back towards Exit 12. The light stone pier
 // between the shop and the escalator starts at the same westward line.
 const [left,right]=cafeLine,edge=lift-half;
 const wall=(x,z,w,a,m)=>panel(x,top+tall/2,z,w,tall,a,W,m);
 const space=(x1,x2,z1,z2)=>{
  for(const [y,m] of [[top,stone],[top+tall,ceiling]])
   plane((x1+x2)/2,y,(z1+z2)/2,x2-x1,z2-z1,W,m,(x2-x1)/6,(z2-z1)/6)
 };
 space(start,returnX,right[1],edge);
 wall((right[0]+returnX)/2,right[1],returnX-right[0],0,wood);
 wall(returnX,(right[1]+edge)/2,edge-right[1],-H,striped);
 wall((returnX-46)/2,edge,-46-returnX,0,striped);
 for(const [x,z] of [[start,(left[1]+edge)/2],[returnX,edge-.21]]){
  box(x,top+tall/2,z,.46,tall,.86,0xf0dfc6,lit);
  box(x,top+.08,z,.48,.16,.88,0x504537,lit);
  solid(x,z,.46,.86)
 }
 for(let i=0;i<5;i++){
  const z=right[1]+.6+1.02*i;
  box(returnX-.038,top+1.47,z,.074,2.94,.064,0xb89e79,lit)
 }
 // Pair of separate runs. The closed glass wall caps the upper landing.
 const E=(u,t,h=0)=>[start-t,top+height(t)+h,lift-u];
 const casing=([x,y,z],w,h,d,...m)=>box(x,y,z,d,h,w,...m);
 const span=(a,b,j,k,h,col,m=lit)=>quad(E(a,j,h),E(b,j,h),E(b,k,h),E(a,k,h),col,m);
 const side=(a,j,k,h,v,col,m=lit)=>quad(E(a,j,h),E(a,k,h),E(a,k,v),E(a,j,v),col,m);
 const accent=paint(512,128,(g,r,t,l)=>{
  r(0,0,512,128,l(0,0,0,128,'#3b3228','#16191b'));
  t('1F　 一号館広場',256,43,50,450,'#fff6da');t('Ichigokan Square',256,94,26,442,'#fff5de')
 });
 const end=run+landing;
 for(const [j,k] of [[0,run],[run,end]]){
  span(-half,half,j,k,tall,W,ceiling);
  for(const a of [-half,half]){
   side(a,j,k,-.22,tall,0xebd8bd);side(a*.996,j,k,1.03,1.13,0xb7a17d);
   side(a*.994,j,k,2.64,2.74,0xffffd8)
  }
 }
 span(-half,half,run,end,0,W,stone);
 for(const a of [-half,half]){
  const edge=q=>E(a,end+3.1,q),near=q=>E(a,end,q);
  quad(near(0),edge(0),edge(tall),near(tall),0xc0aa94,lit)
 }
 panel(...E(0,end,1.64),half*2,tall,H,0xa7c0b3,pane);
 panel(...E(0,end+3,1.46),11,7,H,0xffebd9,brick);
 plane(start-end-1.6,top+rise-.03,lift,3.3,9,0xaba392);
 plane(start-end-1.6,top+rise+tall,lift,3.3,9,0xfffee8);
 for(const x of [-2.4,2.4])casing(E(x,end+1.8,.6),3,1.2,1,0x6c8053,lit);
 for(let i=-2;i<=2;i++)casing(E(i*.88,end,1.63),.067,tall,.12,0x443b36,lit);
 for(const y of [.09,1.13,1.18,2.88])casing(E(0,end-.02,y),half*2,.057,.1,0x514a42,lit);
 panel(...E(0,end-.106,2.55),2.1,.51,H,W,accent);
 for(const t of [-.645,run+.645]){
  span(-half,half,t-.635,t+.635,.011,0x969283);
  for(let i=-47;i<=47;i++)span(i*.036,i*.036+.013,t-.621,t+.621,.015,0x68645c)
 }
 for(const a of [-1.58,0,1.58]){
  for(const [j,k] of [[-.64,0],[0,run],[run,run+.64]]){
   span(a-.146,a+.146,j,k,.974,0xbfb4a1);
   span(a-.146,a+.146,j,k,.34,0xaca593);
   span(a-.064,a+.064,j,k,1.014,0x231f1c);
   for(const sign of [-1,1]){
    const u=a+sign*.147;
    side(u,j,k,-.18,.34,0x8f826b);side(u,j,k,.34,.92,0xdbcdb3,lit);
    side(u,j,k,.92,.979,0xe3c494);side(u,j,k,.281,.312,0xffebc0);
    side(a+sign*.064,j,k,.974,1.014,black)
   }
  }
  for(const sign of [-1,1]){
   const t=sign<0?-.64:run+.64;
   casing(E(a,t,.45),.293,.899,.127,0x5a5044,lit);
   casing(E(a,t+.07*sign,.71),.165,.136,.035,black,lit);
   casing(E(a,t+.093*sign,.71),.099,.068,.024,a*sign>0?0x73ecb3:0xff8069,lit);
   for(let i=0;i<10;i++){
    const f=n=>E(a,t+sign*.362*sin(n*PI/10),.634+.362*cos(n*PI/10));
    beam(f(i),f(i+1),.094,0x27221c)
   }
  }
  solid(...at(a,run/2),run+1.52,.29)
 }
 for(const a of [-.79,.79])for(let i=0;i<24;i++){
  const j=i*run/24,k=(i+1)*run/24,p=(u,t,v)=>[start-t,top+height(v),lift-a-u];
  quad(p(-.65,j,j),p(.65,j,j),p(.65,j,k),p(-.65,j,k),0x312e2a,lit);
  quad(p(-.65,j,k),p(.65,j,k),p(.65,k,k),p(-.65,k,k),0x666159,lit);
  const edge=(u,t)=>[start-t,top+height(k)+.003,lift-a-u];
  quad(edge(-.65,j),edge(.65,j),edge(.65,j+.026),edge(-.65,j+.026),0xc9b691,lit);
  quad(p(-.65,j-.001,k-.085),p(.65,j-.001,k-.085),p(.65,j-.001,k),p(-.65,j-.001,k),0xc9b691,lit)
 }
 // Slender two-sided ceiling sign, perpendicular to the through aisle.
 const way=paint(1536,192,(g,r,t)=>{
  r(0,0,1536,192,'#14151b');r(12,12,1512,168,'#22232a');r(14,14,1508,164,'#12141b');
  for(const [x,y,w,jp,en] of [[259,43,355,'アネックス','Annex'],[259,121,360,'三菱一号館美術館','Mitsubishi Ichigokan Museum'],[780,43,540,'千代田線 二重橋前駅','Chiyoda Line   Nijubashimae Sta.'],[780,121,540,'丸の内 ＭＹ ＰＬＡＺＡ','Marunouchi MY PLAZA'],[1332,82,279,'一号館広場','Ichigokan Square']]){
   t(jp,x,y,38,w,'#fffef8');t(en,x,y+32,21,w,'#efece4')
  }
  t('←',54,100,58,69,'#fff');t('↑',1145,100,58,69,'#fff')
 });
 box(-47.66,top+2.992,-26.895,.15,.549,3.692,0x181616,lit);
 panel(-47.578,top+2.992,-26.895,3.632,.49,H,W,way);
 const ret=paint(1024,128,(g,r,t)=>{
  r(0,0,1024,128,'#101218');t('↑　出口 12　丸の内地下南口 ・ 京葉線',512,40,50,920,'#fffeec');
  t('Exit 12     Marunouchi South     /     Keiyo Line',512,94,32,825,'#efece4')
 });
 panel(-47.742,top+2.992,-26.895,3.632,.49,-H,W,ret);
 for(let i=0;i<4;i++){
  plane(-50.98,top+.008,-27.49+i*.063,9.1,.024,0x615242);
  plane(-55.54-i*.063,top+.008,-25.4,.024,4.18,0x615242)
 }
 // Quarter-circle seating belongs on the Lawson side, following the same
 // arc as the plan mask. Dark stone plinth, recessed light, timber seat.
 for(const [y,m] of [[top,tiles],[top+tall,ceiling]])plane(ox-radius/2,y,(lift+half-23)/2,radius,-23-lift-half,W,m,radius/6,(-23-lift-half)/6);
 parkLounge({paint,quad,lit,top,tall,curve,divs,pier:parkPier});
 wall(ox-radius,(oz-23)/2,-23-oz,H,wood);
 // Illuminated arch opposite the shop. No seat here.
 plane(-49.5,top,-23.75,7,2.5,W,stone);
 plane(-49.5,top+tall,-23.75,7,2.5,W,ceiling);
 panel(-49.5,top+tall/2,-22.5,7,tall,PI,W,striped,1.7);
 for(const k of [-1,1]){
  const x=-49.5+k*3.14;
  if(k===1)panel(-49.5+k*3.5,top+tall/2,-23.75,2.5,tall,-k*H,W,wood);
  if(k<0)continue;
  box(x,top+tall/2,-24.95,.72,tall,.53,0xeadbc7,lit);solid(x,-24.95,.72,.53);
  box(x,top+2.05,-25.25,.625,.34,.126,0x715a40,lit);
  box(x,top+2.05,-25.278,.594,.277,.132,0xfffee8,lit);
  box(x,top+.1,-25.21,.736,.2,.05,0x584c40,lit);
  const a=i=>[x-k*(.36+.93*(1-cos(i*H/12))),top+2.24+.88*sin(i*H/12)];
  for(let i=0;i<12;i++){
   const [u,y]=a(i),[v,h]=a(i+1);
   quad([u,y,-25.21],[v,h,-25.21],[v,top+tall,-25.21],[u,top+tall,-25.21],0xeee0d2,lit);
   quad([u,y,-25.21],[v,h,-25.21],[v,h,-24.72],[u,y,-24.72],0xdac7b1,lit)
  }
 }
 box(-50.455,top+tall-.075,-24.975,5.65,.15,.49,0xeee0d2,lit);
}
