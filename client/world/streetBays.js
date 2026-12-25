// Wall coordinates in metres, left to right when seen from the pavement.
// The parcel itself may be rotated. Keep projecting trim on its local axes.
import {surface,facadeTools} from './marunouchi.js';
import {leaves} from './museumGarden.js';
export const white=0xffffff, metal=0x3c4346;
export function frontage(scene,block,name,x,z,yaw){
 const tools=facadeTools(scene,block,name,x,z,yaw);
 function wall(x,z,side,w){
  const a=side*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
  const at=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c];
  const panel=(u,y,v,W,H,...args)=>tools.panel(...at(u,y,v),W,H,a,...args);
  const box=(u,y,v,W,H,D,...args)=>tools.box(...at(u,y,v),s?D:W,H,s?W:D,...args);
  const beam=(l,r,d,color)=>tools.beam(at(...l),at(...r),d,color);
  return {panel,box,beam,w,side,at}
 }
 // S, E, N, W. Datum is the southwest corner.
 function sides(x,z,w,d){
  return [wall(x+w/2,z,0,w),wall(x+w,z-d/2,1,d),wall(x+w/2,z-d,2,w),wall(x,z-d/2,3,d)]
 }
 return {...tools,wall,sides}
}

export function ashlar(){
 return surface('sawn-granite',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#998f85');
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const k=Math.round(244-11*R());
   r(i*128+1,j*64+1,127,63,'rgb('+k+','+(k-3)+','+(k-9)+')');
   r(i*128+1,j*64+1,127,1,'#fff')
  }
  for(let i=0;i<9000;i++)r(R()*w,R()*h,R()*2.4,1,i%2?'#65493421':'#fffeeede')
 },true)
}

// A continuous reflection across bays. The lit rooms, blinds and silhouettes
// sit behind the transom, so adjacent lights don't repeat every window.
export function curtain(type){
 return surface('facade-glass-'+type,1024,768,(g,w,h,r,R)=>{
  const hall=type==='hall',dark=type==='slate',rows=hall?1:4,H=h/rows;
  for(let j=0;j<rows;j++){
   const y=H*j,grad=g.createLinearGradient(0,y,0,y+H);
   const t=hall?['#19282d','#425155','#718080','#3e4745','#202c30']:
    dark?['#1b2731','#3d5062','#5a7283','#324455','#18252f']:['#29404e','#628298','#9cbbc6','#748b96','#3c5361'];
   t.forEach((v,i)=>grad.addColorStop(i*.25,v));r(0,y,w,H,grad);
   if(hall){
    for(let i=0;i<16;i++){
     const x=i*64;
     r(x,220,62,459,i%4===0?'#655646':'#403d38');
     r(x,230,2,425,'#ffe1ae4e');
     for(let k=0;k<11;k++)r(x+4+k*5,252,2,360,'#c2a9904a');
     r(x,212,64,6,'#fedea3');r(x,220,64,28,'#ffdea32a');
     r(x+5,89,24,6,'#fff7df');r(x+20,156,15,4,'#ffc47d');
     if(i%3===2){r(x+1,374,99,220,'#141a19');r(x+6,380,89,189,'#b5a484');r(x+11,386,78,124,'#ddd5bc')}
     r(x,580,64,112,'#292f30aa');r(x,620,64,2,'#f9d9ad')
    }
   }
   for(let i=0;i<8;i++){
    const x=i*128;
    if(!hall&&R()<.56){
     const b=21+Math.floor(R()*89);r(x,y+3,128,b,'#d8d8d329');
     for(let l=0;l<b;l+=4)r(x,y+l,128,1,'#14283c61')
    }
    if(!hall&&R()<.51)r(x+15,y+25,67,2,'#fef8d994');
    // Opposite elevation and treetops reflected in the glazing.
    const base=y+H*(.31+.09*Math.sin(i*1.5)+R()*.18);
    r(x,base,128,y+H-base,'#152f4240');
    for(let k=0;k<6;k++)r(x+7+k*20,base,4,y+H-base,'#bbe1ff20');
    if(hall)for(let k=0;k<60;k++){
     g.fillStyle=k%4?'#1c38343b':'#a4c6802b';
     g.beginPath();g.arc(x+R()*128,350+R()*166+65*Math.cos(i),R()*26,0,Math.PI*2);g.fill()
    }
    r(x,y,128,H*.14,'#040a123b');r(x,y,128,7,'#0715228f');
    r(x,y,5,H,'#192830');r(x+5,y,2,H,'#ced1c8');
    r(x+9,y,5,H,'#0d141a30');r(x,y+H-9,128,9,'#24313a');
    r(x,y+H-11,128,2,'#b8bdb9')
   }
  }
 })
}

export function nameplate(jp,en,bg='#252d30',ink='#ece5cd'){
 return surface('street-name-'+jp,1024,142,(g,w,h,r)=>{
  r(0,0,w,h,bg);g.textAlign='center';g.fillStyle=ink;
  g.font='600 66px "Yu Mincho",serif';g.fillText(jp,w/2,77,w-55);
  g.font='30px Georgia,serif';g.fillText(en,w/2,123,w-66);
  r(0,3,w,2,ink);r(0,h-5,w,2,ink)
 })
}

export function entry({box,panel},u,v,width,sign,accent=0xb4ac9d){
 box(u,1.98,v,width,3.96,.14,metal);
 panel(u,1.82,v+.078,width-.17,3.33,white,curtain('hall'),.6,1,.17);
 for(let j=-2;j<=2;j++){
  const x=u+j*(width-.2)/4;
  box(x,1.8,v+.102,.085,3.4,.122,accent);
  if(j%2)for(let k of [-1,1])box(x+k*.143,1.31,v+.205,.034,1.16,.068,0xd7c7a7)
 }
 for(const y of [.23,1.23,3.02,3.42])box(u,y,v+.117,width,.058,.1,y===1.23?0xd9dbd5:accent);
 box(u,3.81,v+.14,width+.2,.81,.31,metal);
 panel(u,3.81,v+.302,width,.795,white,sign);
 box(u,4.28,v+.64,width+.42,.14,1.46,accent);
 for(let i=-2;i<=2;i++)box(u+i*width*.19,4.2,v+1.07,.2,.018,.17,0xffeac3)
}

// Beds sit in the setback, with their outer lip on the existing collision line.
export function shrubs({box,panel},u,v,w){
 const plants=leaves(surface);
 box(u,.305,v,w,.59,.89,0x89877e);box(u,.615,v,w+.045,.058,.92,0xcac4b7);
 box(u,.659,v,w-.1,.034,.79,0x3b3a32);
 for(let i=0;i<w*3;i++){
  const x=u-w*.5+.18+i/3;
  panel(x,.82,v+.15*Math.cos(i*1.7),.82,.84+.17*Math.sin(7*i),i%3?0xafc997:0x829c79,plants,.49,.49,.005,.505);
  if(i%2)panel(x+.1,.84,v+.243,.69,.7,0xe0dea1,plants,.49,.49,.505,.505)
 }
}
