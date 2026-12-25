// Ote Center Building, Otemachi 1-1-3. The compact dark-stone tower
// in front of Otemon Tower, not its much deeper white sunbreaks.
// https://offisite.jp/office/16723 (square punched windows, two piers and vestibule)
// https://office.mecyes.co.jp/office/detail/13/13101/a2510000000QRGBAA4
// Keep the 2025 PLATEAU crown. Bay widths and planting are estimates.
import {facadeTools,surface} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const white=0xffffff,metal=0x262b2f,trim=0x9a9b93,H=Math.PI/2;
const top=96.66,base=6.11,dy=4;
function stone(){
 return surface('ote-polished-stone',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#93837c');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const x=i*w/3,y=j*128;
   r(x,y,w/3,128,R()<.45?'#988d85':'#a0948b');
   r(x,y,1.6,128,'#514a47');r(x,y,w/3,1.5,'#58504b');
   r(x,y+2,w/3,1,'#cabfb4');
  }
  for(let i=0;i<43600;i++)r(R()*w,R()*h,1+2*R(),1+R(),i%3?'#281e1a2d':'#fffcf341')
 },true)
}
function windows(){
 return surface('ote-reveals',768,768,(g,w,h,r,R)=>{
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*192,y=j*192;
   let sky=g.createLinearGradient(x,y,x+16,y+192);
   ['#19262b','#29353b','#5d7578','#a7b9b7'].forEach((c,i)=>sky.addColorStop(i/3,c));
   r(x,y,192,192,sky);
   if(R()<.6){
    const n=3+Math.floor(R()*31);
    r(x,y,192,n*5,'#d4d4bd77');
    for(let k=0;k<n;k++)r(x,y+5*k,192,2,'#4a514d8c')
   }else{
    for(let k=0;k<3;k++)r(x+21+52*k,y+32,6,24,'#ffedc47d');
    r(x,y+142,192,7,'#20333849')
   }
   r(x,y,192,9,'#182127');r(x+2,y,7,192,'#33383b');r(x+9,y,2,192,'#b2b2a7');
   r(x+184,y,8,192,'#202126');r(x+180,y,3,192,'#aab1ae');
   r(x,y+180,192,12,'#171e20');r(x,y+179,192,2,'#d0cfbd');
   r(x+114,y+11,12,160,'#cfeffa0d')
  }
 })
}
function entrance(k){
 const {box,panel,solid}=k;
 const hall=surface('ote-lobby-light',1024,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#b29563','#fff5c5','#e2cda7','#f9eac2','#aaa083'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<23;i++)r(46*i,116,2,314,'#8169432b');
  for(let i=0;i<6;i++){
   r(0,i*20,w,4,'#b39d76');r(0,i*20+4,w,3,'#fff4cd')
  }
  for(let i=0;i<11;i++)r(110*i,0,9,117,'#c7ab75');
  r(357,234,266,177,'#393429');
  for(let i=0;i<16;i++)for(let j=0;j<3;j++)r(370+84*j,247+9*i,44+j*7,2,'#dcc69a');
  r(0,418,w,5,'#73644f')
 });
 const title=surface('ote-masthead',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#292b29');g.fillStyle='#ded7c1';g.font='55px Georgia,serif';g.textAlign='center';g.fillText('O T E   C E N T E R   B U I L D I N G',512,82,949)
 });
 // The outer piers and the glazed doors sit on separate planes.
 panel(0,2.54,-3.56,12.15,5.09,0,white,hall);
 box(0,4.92,-1.56,12.2,.23,4.05,0xd2c2a2);
 for(let i=-5;i<=5;i++)box(i,4.794,-1.58,.019,.024,4,0x605c4e);
 for(const s of [-1,1]){
  box(s*6.11,2.43,-1.58,.22,4.87,4.06,white,stone(),3,4);
  box(s*3.21,2.41,-.17,.87,4.82,1.03,white,stone(),4,4);
  solid(s*3.21,-.17,.87,1.03);
  box(s*3.21,.06,-.17,.92,.12,1.06,metal);
  box(s*3.21,4.767,0,.72,.05,.47,0xfff6bc);
  box(s*1.39,1.43,-2.99,.06,2.71,.1,metal);
  box(s*.143,1.28,-2.877,.035,.49,.1,metal);
  box(s*7.82,.93,1.64,.49,1.86,.37,metal);solid(s*7.82,1.64,.49,.37);
  box(s*7.82,1.34,1.835,.32,.027,.017,0xe0dfd1)
 }
 for(let i=-4;i<=4;i++)box(i*1.48,2.42,-3.1,.081,4.84,.16,metal);
 for(let y of [.097,3.04,4.65])box(0,y,-3.03,12.08,.106,.17,metal);
 box(0,2.88,-3.03,5.94,.39,.24,metal);
 panel(0,2.88,-2.902,4.42,.36,0,white,title);
 box(0,.003,-1.28,12.11,.04,4.07,0xb6afa0);
 // Mat is outside the door and the full central span is walkable.
 box(0,.04,-2.17,5.75,.035,1.12,0x524c47)
}
export function oteCenter(scene,block,b){
 const quartz=stone(),glass=windows(),green=leaves(surface),shade=shadows(surface);
 const p=b.sections[0][1];
 for(let i=0;i<4;i++){
  const a=p[i],e=p[(i+1)%4],dx=a[0]-e[0],dz=a[1]-e[1],w=Math.hypot(dx,dz),n=i%2?20:9,step=w/n;
  const k=facadeTools(scene,block,'大手センタービル',(e[0]+a[0])/2,(e[1]+a[1])/2,Math.atan2(-dz,dx));
  const {box,panel,quad,solid,finish}=k;
  // Extend the reveal grid past the LOD2 glass, leave the roof equipment exposed.
  const y0=base+.8,y1=y0+21*dy+2.24;
  for(const [bottom,end] of [[4.86,y0],[y1,top]]){
   box(0,(bottom+end)/2,.15,w+.68,end-bottom,.56,white,quartz,4.2,4)
  }
  for(let j=0;j<21;j++)box(0,y0+dy*j+3.12,.15,w+.66,1.76,.56,white,quartz,4.2,4);
  for(let j=0;j<=n;j++){
   const s=!j||j===n;
   box((j-n/2)*step+(s?(j===0?1:-1)*((step-1.83)*.25-.17):0),(y0+y1)/2,.152,s?(step-1.83)*.5+.34:step-1.83,y1-y0,.56,white,quartz,4.2,4)
  }
  for(let j=0;j<22;j++)for(let a=0;a<n;a++){
   const x=(a+.5-n/2)*step,y=y0+j*dy;
   panel(x,y+1.12,.11,1.85,2.25,0,white,glass,.25,.25,((a+j)%4)/4,((3*a+j)%4)/4);
   if(j<7){
    box(x,y+.04,.342,1.91,.087,.45,metal);
    box(x,y+.12,.396,1.85,.083,.237,trim);
    box(x,y+2.2,.286,1.83,.08,.33,0x474341)
   }
  }
  if(i!==1)box(0,2.42,.15,w+.64,4.9,.57,white,quartz,4.2,4);
  else{
   for(const s of [-1,1]){
    const len=w/2-6;
    box(s*(6+len/2),2.42,.15,len+.06,4.9,.57,white,quartz,4.2,4);
    box(s*9.13,4.96,.44,5.62,.045,.045,metal)
   }
   entrance(k);
   const garden=surface('ote-pavers',384,384,(g,w,h,r,R)=>{
    r(0,0,w,h,'#918d84');
    for(let j=0;j<32;j++)for(let i=0;i<16;i++){
     const b=156+Math.floor(R()*31);r(i*24,j*12,23,11,'rgb('+b+','+b+','+(b-5)+')')
    }
   });
   quad([-35,.003,19],[35,.003,19],[35,.003,.38],[-35,.003,.38],white,garden,13,3);
   for(let i=-30;i<=30;i+=5)box(i,.012,9.6,.11,.021,18.43,0x84817c);
   for(const s of [-1,1])for(const x of [6.9,13,19.3,25.4,31.72]){
    const v=15.8;
    box(s*x,.277,v,1.81,.56,.9,0x484942);solid(s*x,v,1.81,.9);
    box(s*x,.56,v,1.72,.04,.81,0x413d2a);
    for(let i=-2;i<=2;i++)for(let h=0;h<3;h++)
     panel(s*x+i*.33,.78+.055*Math.cos(i*2),v+.168*Math.sin(h+i),.95,.73,h*1.137,0xc3d6a1,green,.49,.49,.004,.504);
    quad([s*x-1.78,.02,v+1],[s*x+1.78,.02,v+1],[s*x+1.78,.02,v-1],[s*x-1.78,.02,v-1],white,shade)
   }
  }
  finish()
 }
 // Lower service wing to the west, with its two indented returns.
 const {box,finish}=facadeTools(scene,block,'大手センター 西棟',-291.12,-448.6,0);
 box(-7.5,7.47,.46,5.55,15.06,44.77,white,quartz,5,4);
 box(-2.42,7.47,.17,5.6,15.06,17.2,white,quartz,5,4);
 for(const z of [-14,-6,6,14])box(-10.34,3.24,z,.11,6.4,5.74,0x373d3d);
 finish()
}
