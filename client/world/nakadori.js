// South elevation on Marunouchi 3rd Street. Local +X runs towards Naka-dori.
// Garage exit and timber showroom share the western bay at ground level.
import {garageEnds,walkFront} from './marunakaFront.js';
export function nakadori({box,beam,quad,panel,solid,surface,shade,paving,stoneFloor,door,display,opal,planter},
 {right:L,east:R,north:N,south:S}){
 const X=(L+R)/2,Z=(N+S)/2,W=R-L,D=S-N,B=W/4,F=S-4.05;
 const white=0xffffff,alum=0x626667,ink=0x303335,trim=0xbab4a9,pi=Math.PI;
 const face=surface('naka-limestone',512,256,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#aba8a1');
  for(let i=0;i<4;i++){
   r(128*i+1,1,126,254,['#e4e1db','#e6e3dc','#e0dfd9','#e5e0d9'][i]);
   r(128*i+1,1,1,h,'#ffffff99')
  }
  for(let i=0;i<6400;i++)r(rand()*w,rand()*h,rand()*2+1,1.5,rand()<.5?'#241e1018':'#ffffff34')
 },true);
 const windows=surface('naka-offices',1536,512,(g,w,h,r,rand)=>{
  // Bowed reflections of the opposite offices and partially closed blinds.
  for(let i=0;i<24;i++){
   const x=i*64;
   for(let j=0;j<2;j++){
    const y=j*256,t=g.createLinearGradient(0,y,0,y+256);
    ['#343c42','#69838d','#91a9b1','#51636a'].forEach((c,k)=>t.addColorStop(k/3,c));
    r(x,y,64,256,t);
    const blind=rand()<.6;
    if(blind)for(let v=0,n=60+rand()*180;v<n;v+=3)r(x,y+v,64,1.91,'#d5caae80');
    if(rand()<.35){
     r(x+10,y+88,44,5,'#fffadbaa');
     r(x+15,y+107,34,3,'#fffada73')
    }
    const dy=(i%8)*6+rand()*5;
    for(let k=0;k<3;k++){
     r(x,y+dy+k*66,64,12,'#28324059');
     r(x+4,y+dy+k*66+12,51,38,'#18273648');
     r(x+2,y+dy+k*66,5,66,'#eee4de40');
    }
    r(x,y,64,256,rand()<.42?'#28313739':'#cbe5fc0c');
    r(x,y,3,256,'#383c3e');r(x+3,y,1.5,256,'#a4acad');
    r(x,y,64,13,'#16222a99');r(x,y+250,64,6,'#414549');
    r(x,y+159,64,4,'#34393c');r(x,y+163,64,2,'#a8b4b8')
   }
  }
 });
 const flutes=surface('naka-spandrels',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#a3998e');
  for(let i=0;i<256;i+=8){r(i,0,5,h,'#cbc6bf');r(i,0,2,h,'#e0dcd8')}
  r(0,0,w,7,'#18192038')
 },true);
 // First storey, except the deeper recesses along 3rd Street.
 const back=(N+F)/2;
 // Leave both short ends of the lane free of the repeated shop artwork.
 // The light wells beside the restaurant are set back from the upper piers.
 const inset=2.18;
 solid(X+inset/2,back,W-inset,F-N);
 // display() emits a full floor as well as its selected facades. Confine
 // the shop floor to the east strip, clear of the ramp and café deck.
 display(R-1.2,back,2.4,F-N,4.97,(side,[,,v])=>v<-D*.31?3:v<0?2:v<D*.16?4:v<D*.314?0:3,[1]);
 display(X+B/2,N+2,W-B,4,4.97,3,[2]);
 const kit={box,panel,quad,beam,solid,surface,paving,opal,face,windows,flutes};
 garageEnds(kit,L,N,S);
 walkFront(kit,L,N,S,inset);
 // Windows run in continuous horizontal bands between stone piers.
 const pitch=3.59;
 box(X,4.84+pitch*4.5,Z,W-.23,pitch*9,D-.23,white,windows,W*3/4,pitch*2);
 box(X,4.81,Z,W+.27,.34,D+.27,alum);
 for(let j=2;j<=9;j++){
  const y=4.84+pitch*j;
  box(X,y,Z,W+.36,1.14,D+.36,0xf3f1ed,face,B/2,1.14);
  box(X,y-.58,Z,W+.4,.066,D+.4,0x827a70);
  box(X,y+.58,Z,W+.46,.083,D+.46,trim)
 }
 box(X,37.96,Z,W+.55,.53,D+.55,0xd6d2c9);
 box(X,39.76,Z,W*.69,3.39,D*.68,0xd8d4cc,face,6,1.7);
 for(const t of [-1,1])box(X+t*W*.26,41.71,Z,W*.17,1.11,D*.63,0x848987);
 // The 2F lintels are segmental, with a solid soffit and raised moulding.
 // Use face-local coordinates so the curves continue around both corners.
 for(let side=0;side<4;side++){
  const a=side*pi/2,nx=Math.round(Math.sin(a)),nz=Math.round(Math.cos(a));
  const n=nx?12:4,span=(nx?D:W)/n,off=(nx?W:D)/2;
  const p=(u,y,v)=>[X+nx*(off+v)+nz*u,y,Z+nz*(off+v)-nx*u];
  for(let j=0;j<n;j++){
   const u=(j+.5-n/2)*span,b=span-.88;

   const at=(k,v,h=0)=>{const t=k/6-1;return p(u+t*b/2,7.27+.56*(1-t*t)+h,v)};
   for(let k=0;k<12;k++){
    quad(at(k,.096,.54),at(k+1,.096,.54),p(u+((k+1)/6-1)*b/2,8.76,.096),p(u+(k/6-1)*b/2,8.76,.096),0xe8e4df,flutes,.28,1);
    quad(at(k,.18),at(k+1,.18),at(k+1,.18,.54),at(k,.18,.54),0xc5beb1);
    quad(at(k,-.125),at(k+1,-.125),at(k+1,.18),at(k,.18),0x948e86);
    quad(at(k,.215,.54),at(k+1,.215,.54),at(k+1,.215,.60),at(k,.215,.60),0x847d74);
    if(k%3===0)panel(...at(k,.182,.27),.019,.54,a,0x847c74)
   }
   const q=u-span/2;
   const stone=(y,w,h,d,c)=>box(...p(q,y,0),nx?d:w,h,nx?w:d,c,face,(nx?d:w)*4,1.34);
   stone(23.38,.64,28.73,.67,0xf8f6f3);
   if(side===0&&j===0)continue; // Upper return over the garage is offset west.
   stone(8.04,1.01,2.11,.82,white);
   if(side===3&&j>=3&&j<=9)continue;
   stone(2.61,1.01,4.8,.84,white);
   box(...p(q,.375,0),nx?.9:1.04,.36,nx?1.04:.9,0x918e8b);
   box(...p(q,5.94,0),nx?.84:1.02,2,nx?1.02:.84,0x534937);
   for(let k=0;k<13;k++){
    box(...p(q,5.03+k*.15,.446),nx?.14:1.04,.076,nx?1.04:.14,0xb59a7c)
   }
  }
 }
 const entry=L+B*1.5,shop=R-B*.5;
 const left=entry-B/2+.51,right=entry+1.06;
 solid((left+L)/2,S-1.96,left-L,4.23);
 solid((R+right)/2,S-1.96,R-right,4.23);
 solid((right+left)/2,F+.21,right-left,.48);
 // A separately lit recessed vestibule. Door glass is set back from the public path.
 const crown=surface('naka-door-lettering',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#c3bbae');
  for(const i of [1,3])r(256*i,0,2,h,'#746e63');
  g.fillStyle='#362e29';g.textBaseline='middle';g.textAlign='center';
  g.font='600 45px "Yu Mincho","Noto Serif CJK JP",serif';
  g.shadowColor='#564b3e66';g.shadowOffsetY=3;g.shadowBlur=2;
  g.fillText('丸の内仲通りビル',512,66)
 });
 const vestibule=(left+right)/2;
 paving(left,F,right,S+.35,.188,0xcac6c1,stoneFloor,4.1,4);
 shade(vestibule,F+.24,8.6,6.1,.196);
 box(vestibule,1.94,F,4.99,3.62,.2,ink);
 panel(vestibule,1.79,F+.12,4.92,3.36,0,0x966745,windows,.35,.49);
 door(vestibule,F+.2,0,4.65,3.17);
 box(left-.49,1.9,S-2.05,.98,3.54,4.1,0xb9aaa1,face,4,1.13);
 const pierEnd=entry+B/2-.4;
 box((pierEnd+right)/2,1.89,S-2.09,pierEnd-right,3.49,4.09,0x98918e,face,4.6,.75);
 box(entry,3.58,S-1.92,B-.83,.27,4.35,0x6b5946);
 for(const t of [-1,1])for(const z of [.36,1.86,3.36]){
  box(vestibule+t*1.24,3.435,S-z,.42,.035,.39,white,opal)
 }
 box(entry,3.96,S-.27,B-.84,.84,1.19,0xbeb5a7);
 panel(entry,3.96,S+.331,B-.9,.83,0,white,crown);
 box(entry,4.45,S+.49,B-.88,.17,2.49,0x594f45);
 box(entry,4.64,S+.52,B-.91,.29,2.54,0xc1b9ae);
 box(entry,4.807,S+.6,B-.88,.06,2.48,alum);
 // Framed illustration on the granite wall, the second layer is in front of the glazing.
 const poster=surface('naka-poster',256,384,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#833c36');r(0,198,w,186,'#ebdfbb');
  g.font='italic 29px serif';g.fillStyle='#ead3a1';g.fillText('Marunouchi',19,48);
  for(const [x,y,size] of [[57,116,45],[187,181,67],[40,222,37]]){
   for(const [scale,c] of [[1,'#f0eddf'],[.81,'#70381b']]){
    g.fillStyle=c;g.beginPath();g.arc(x,y,size*scale,0,pi*2);g.fill()
   }
   for(let i=0;i<48;i++)r(x+(rand()-.5)*size,y+(rand()-.5)*size,7,6,['#da9b37','#813a20','#688331'][i%3])
  }
  for(let i=0;i<8;i++)r(19,280+i*10,rand()*80+125,4,'#8b765d')
 });
 const ad=(right+pierEnd)/2;
 const plaque=surface('naka-plaque',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#95816b');g.fillStyle='#352e27';
  g.font='600 22px serif';g.textAlign='center';g.fillText('丸の内仲通りビル',128,66);
  g.font='13px serif';g.fillText('MARUNOUCHI NAKADORI BLDG.',128,90)
 });
 box(ad,1.88,S+.016,1.64,2.41,.18,0x605b55);
 panel(ad,1.88,S+.11,1.46,2.2,0,white,poster);
 // Timber showroom, as seen in the February 2021 street view.
 const blue=surface('naka-furukawa',1024,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);t.addColorStop(0,'#072977');t.addColorStop(1,'#163bab');
  r(0,0,w,h,t);g.fillStyle='#dae1d9';g.textBaseline='middle';
  g.font='600 25px serif';g.fillText('FURUKAWA HOUSE',90,64);
  g.font='500 42px "Yu Mincho","Noto Serif CJK JP",serif';
  [...'古河林業の家'].forEach((c,i)=>g.fillText(c,423+87*i,65))
 });
 const x=L+5.72,gw=5.48;
 box(x,4.27,S-.07,gw-.84,1.14,.46,alum);
 panel(x,4.28,S+.17,gw-1.03,.96,0,white,blue);
 for(const y of [3.73,4.85])box(x,y,S+.165,gw-.94,.083,.13,0xb2b5b4);
 box(x,3.69,S-2,gw-.8,.14,4.27,0xc2986e);
 box(x,.266,S-2,gw-.9,.15,4.1,0x9c744e);
 box(x,2,F+.19,gw-.96,3.61,.18,0xc39566);
 for(const z of [.51,1.85,3.13])for(const u of [-1.71,0,1.71])
  box(x+u,3.61,S-z,.51,.035,.47,white,opal);
 const bookcase=surface('naka-wood-interior',768,384,(g,w,h,r,rand)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#ffc56e');t.addColorStop(1,'#874723');r(0,0,w,h,t);
  for(let i=0;i<80;i++)r(i*10,0,2,h,'#592e1326');
  for(let i=0;i<4;i++){
   const y=138+i*59;r(299,y-55,413,57,'#573822');r(292,y,424,7,'#d99a57');
   for(let j=27;j<71;j++){
    const b=18+rand()*34;
    r(52+j*9.3,y-b,7+rand()*3,b,['#dfcea5','#ab6944','#cdc5b7','#716f5d','#cec096'][Math.floor(rand()*5)])
   }
  }
  for(const u of [52,166]){
   r(u,142,96,122,'#73421f');r(u+5,147,86,112,'#f1dbc0');
   r(u+12,155,72,96,'#98adbb');r(u+12,199,72,52,'#839158');
   r(u+19,193,54,29,'#ece5cd');r(u+16,184,62,11,'#53402b');
   r(u+28,200,29,14,'#63482e')
  }
 });
 panel(x,1.98,F+.29,gw-1,3.29,0,white,bookcase);
 for(const t of [-1,1]){
  const u=x+t*1.19;
  box(u,.72,S-1.31,1.98,.76,.74,0xb78659);
  box(u,1.14,S-1.31,2.08,.08,.8,0xe1b277);
  for(const v of [-.51,.51]){
   box(u+v,.65,S-2.2,.57,.62,.55,0x71452d);
   box(u+v,1.18,S-2.43,.58,.51,.095,0x87553e);
   box(u+v,1.31,S-1.47,.48,.29,.05,0x524d46)
  }
 }
 if(planter)planter(x+1.8,S-2.23,.42);
 door(x,S-.1,0,gw-.88,3.61);
 for(const y of [.26,2.85,3.67])box(x,y,S+.09,gw-.92,.06,.078,alum);
 for(const t of [-1,1])box(x+t*.134,1.38,S+.182,.043,.91,.044,0xe4e3e0);
 const notice=surface('naka-brochure',128,192,(g,w,h,r)=>{
  r(0,0,w,h,'#faf7ed');r(12,13,103,9,'#37548a');r(12,35,103,76,'#b1956c');
  r(18,48,62,52,'#543423');r(23,68,50,32,'#e6b265');
  for(let k=0;k<6;k++)r(14,121+k*10,92,4,'#625f5b')
 });
 for(const t of [-1,1])panel(x+t*1.08,1.82,S+.065,.62,.92,0,white,notice);
 // Service doors with high level vents, then the sloping fabric awning.
 const service=X+B/2;
 box(service,2.48,S-2.19,B-.91,4.69,4.09,0xa49f95,face,4.76,1.26);
 box(service+.86,1.88,S-.116,3.1,3.44,.13,0x333539);
 for(let i=0;i<13;i++)box(service+.86,3.34+i*.088,S-.065,3.17,.054,.14,alum);
 box(service+.86,1.68,S-.013,.058,2.99,.072,alum);
 box(service-2.4,1.74,S-.083,1.09,.57,.16,0x99795b);
 panel(service-2.4,1.74,S,1.04,.54,0,white,plaque);
 display(shop,S-2.025,B,4.05,4.79,2,[0,1]);
 box(shop,2.38,F+.071,B-.13,4.44,.13,0x846f5d);
 box(shop-B*.5,2.38,S-2.025,.12,4.44,4.05,0x856a54);
 const a=shop-B/2+.46,b=shop+B/2-.44;
 const awning=[[a,3.17,S+1.37],[b,3.17,S+1.37],[b,4.38,S+.025],[a,4.38,S+.025]];
 quad(...awning,0xb8aa99);quad(...awning.reverse(),0x81705f);
 box(shop,3.06,S+1.37,b-a,.24,.05,0xb8aa99);
 for(const u of [a,b])beam([u,3.17,S+1.38],[u,4.38,S],.064,alum)
}
