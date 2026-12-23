// Third-generation Tokyo Kaikan, the south-west part of the shared podium.
// Entrances: https://ap.tokyokaikan.jp/en/images/TokyoKaikanMAP_2502.pdf
// Detail reference: https://ap.tokyokaikan.jp/special/100th/images/fourseasons.jpg
// Entrance offsets, bay sizes, trim and the view behind glass are estimates.
import {surface,facadeTools,masonry,glass} from './marunouchi.js';

function granite(){
 return surface('kaikan-granite',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#96826c');
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
   const x=i*w/3,y=j*h/5,t=204+16*R();
   r(x+1,y+1,w/3-1,h/5-1.7,'rgb('+t+','+(t-10)+','+(t-28)+')');
   r(x+1,y+2,w/3-1,1,'#fff6dc')
  }
  for(let i=0;i<40000;i++)r(R()*w,R()*h,R()*3+1,R()*1.6+.8,R()<.44?'#5f45281c':'#fffee735')
 },true)
}
function salon(high){
 return surface('kaikan-lights-'+high,512,768,(g,w,h,r,R)=>{
  const f=g.createLinearGradient(0,0,0,h);
  const stops=high?['#203242','#6a8291','#425566','#263943']:['#413123','#b49068','#704928','#271f19'];
  stops.forEach((v,i)=>f.addColorStop(i/3,v));r(0,0,w,h,f);
  for(let i=0;i<100;i++){
   const x=5.12*i,a=R();
   if(i<17||i>82||high)r(x,0,4,h,a<.5?'#1b0f0538':'#e1d0aa25');
   if(!high&&i<11)r(i*48,80,26,6,'#ffce7a')
  }
  if(!high){
   // Crystal pendants and tables beyond the bronze window frames.
   for(const x of [134,378]){
    r(x-1,0,2,215,'#5c4a37');
    const glow=g.createRadialGradient(x,220,1,x,220,122);
    glow.addColorStop(0,'#ffdfa5');glow.addColorStop(1,'#ffb95100');r(x-122,98,244,244,glow);
    for(let i=-8;i<=8;i++){
     const len=64-5*Math.abs(i);
     r(x+i*6,201,2,len,'#e9ba65');r(x+i*6,201+len,3,6,'#fffabe')
    }
   }
   for(let j=0;j<3;j++){
    const x=68+182*j;
    r(x-55,588,109,92,'#c0ab87');r(x-64,579,128,13,'#ead9b7');
    for(const k of [-1,1]){r(x+k*61-22,563,43,67,'#4a3120');r(x+k*61-22,626,7,73,'#352115')}
    r(x-10,547,20,32,'#967d4f');r(x-18,531,37,18,'#fdd19b')
   }
   r(0,0,w,h,'#28455647')
  }
  // Broken reflections from a pale stone office front across the street.
  for(let i=0;i<6;i++){
   r(i*91,0,17,h,'#bdccdd19');
   for(let j=0;j<4;j++){
    r(i*91+17,192*j+31,73,123,'#23384925');
    r(i*91+17,192*j+157,73,33,'#bcdaef23')
   }
  }
  if(!high){
   const sky=g.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,'#263d4e80');sky.addColorStop(.8,'#97adae02');sky.addColorStop(1,'#1b2324aa');r(0,0,w,h,sky)
  }
  for(let j=0;j<4;j++){
   const y=191*j;
   r(0,y,w,10,'#242222');r(0,y+10,w,2,'#9f907b');
   for(let i=0;i<4;i++){r(i*128,y,8,192,'#211f1d');r(i*128+8,y,2,191,'#927d63')}
  }
  r(0,751,w,17,'#1d1c19')
 })
}
function plate(text){
 return surface('kaikan-sign-'+text,1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#292220');r(0,0,w,4,'#af8a58');r(0,h-4,w,4,'#947449');
  g.font='600 86px "Times New Roman",serif';g.textAlign='center';g.fillStyle='#f6dc99';
  g.fillText(text,512,94,905)
 })
}
function crest(){
 return surface('kaikan-iron',384,128,(g,w,h,r)=>{
  r(0,0,w,h,'#78654c');g.lineWidth=7;g.strokeStyle='#241f1b';
  for(let i=0;i<6;i++){
   const x=i*64;
   r(x,0,6,h,'#281e16');
   g.beginPath();g.moveTo(x+32,3);g.lineTo(x+61,63);g.lineTo(x+32,125);g.lineTo(x+3,63);g.closePath();g.stroke();
   g.beginPath();g.arc(x+32,64,16,0,Math.PI*2);g.stroke();r(x+27,59,10,10,'#ead69a')
  }
 })
}
export function tokyoKaikan(scene,block,b){
 const [podium,tower]=b.sections[0],stone=granite(),lounge=salon(false),windows=salon(true),office=glass('blue'),retail=glass('retail'),tiles=masonry(false);
 const light=0xffffff,bronze=0x302821,gold=0xb09157,sill=0x75614a;
 // Each rectangular PLATEAU tier has its own orientation.
 for(const [p,bottom,top] of [[b.p,0,podium],[tower,podium,b.h]]){
  const center=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2];
  const {box,finish}=facadeTools(scene,block,'丸の内二重橋ビル',...center,Math.atan2(p[0][1]-p[1][1],p[1][0]-p[0][0]));
  box(0,top-.16,0,Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),.32,Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),0x827b70);
  finish();
  for(let i=0;i<4;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%4],w=Math.hypot(X-x,Z-z),l=-w/2,r=w/2;
   const {panel,box,beam,finish}=facadeTools(scene,block,'東京會舘',(x+X)/2,(z+Z)/2,Math.atan2(Z-z,x-X));
   // Local +X points right when looking at the facade from the pavement.
   const wall=(a,c,y,h,d,col,mat,u=1,v=1)=>panel((a+c)*.5,y+h*.5,d,c-a,h,0,col,mat,u,v);
   const band=(a,c,y,h,d,col,m)=>box((a+c)/2,y+h/2,d*.5,c-a,h,d,col,m,3.3,3.5);
   if(bottom){
    wall(l,r,bottom,top-bottom,0,0xc3cbd2,office,w/13.6,(top-bottom)/16.5);
    const n=Math.round(w/3.4);
    for(let j=0;j<=n;j++)box(l+j*w/n,(top+bottom)/2,.08,.16,top-bottom,.21,0x889295);
    for(let k=bottom+3.95;k<top;k+=4.02)band(l,r,k,.18,.21,0x3b5059);
    band(l,r,top-1.26,1.26,.29,0x849099);finish();continue
   }
   const west=i===3,south=i===2;
   const a=west?r-49.4:l,c=south?l+39.7:r;
   function offices(left,right){
    const n=Math.max(1,Math.round((right-left)/5.1)),pitch=(right-left)/n;
    wall(left,right,0,5.8,0,0xb2bdbe,retail,n*.64);
    wall(left,right,5.8,top-5.8,0,0xc9d3d5,office,n*.4,2);
    for(let k=0;k<=n;k++){
     const u=left+pitch*k;
     band(u-.34,u+.34,0,top,.42,0xb6b4af,tiles)
    }
    for(let k=0;k<8;k++)band(left,right,5.46+k*4.27,.67,.31,0xb0aaa1,tiles);
    band(left,right,36,.97,.48,0xc2bfb7)
   }
   if(west)offices(l,a);
   else if(south)offices(c,r);
   else {offices(l,r);finish();continue}
   const n=west?9:7,step=(c-a)/n;
   function lantern(u){
    box(u,2.86,1.00,.1,.11,.64,bronze);
    box(u,2.35,1.2,.36,.89,.34,0xffdf99);
    for(const y of [1.89,2.8])box(u,y,1.2,.49,.09,.48,bronze);
    for(const t of [-1,1]){
     box(u+t*.169,2.35,1.39,.04,.9,.05,bronze);
     beam([u,1.99,1.405],[u+t*.14,2.35,1.405],.017,sill);
     beam([u,2.71,1.405],[u+t*.14,2.35,1.405],.017,sill)
    }
    box(u,1.82,1.2,.12,.12,.12,gold)
   }
   function doorway(u,main){
    const span=step*.5-.58,d=main?3.88:1.95;
    wall(u-span,u+span,.13,3.76,.072,0xd9cbbd,lounge);
    for(let j=-2;j<=2;j++){
     const q=u+j*span/2;
     box(q,1.8,.18,.09,3.6,.15,bronze);
     if(!j)for(let k of [-1,1])box(q+k*.14,1.22,.32,.054,1,.07,gold)
    }
    band(u-span,u+span,2.82,.13,.23,bronze);
    const sign=main?6.51:3.06;
    band(u-span,u+span,sign-.018,.56,.25,bronze);
    wall(u-span+.07,u+span-.07,sign,.52,.263,light,plate('TOKYO KAIKAN'));
    const radius=span+.49;
    band(u-radius,u+radius,3.78,.19,d,bronze);
    band(u-radius-.09,u+radius+.09,4.36,.095,d+.07,bronze);
    wall(u-radius,u+radius,3.97,.4,d-.04,light,crest(),4);
    for(let k=-4;k<=4;k++){
     const q=u+k*radius*.24;
     box(q,3.75,d/2,.065,.11,d,bronze);
     box(q,4.16,d,.052,.48,.055,bronze)
    }
    for(const t of [-1,1]){
     const q=u+t*(radius-.19);
     panel(u+t*(radius-.03),4.17,d/2,d,.39,t*Math.PI/2,light,crest(),main?3:1.5);
     for(const delta of [.15,.27])beam([q,4.38,d-delta],[q,4.38,d-.02],.061,gold);
     for(const dd of [.34,.68,.96]){
      beam([q,6.54,.58],[q,4.37,dd*d],.07,bronze);
      box(q,4.39,dd*d,.15,.22,.16,gold)
     }
     for(let j=0;j<7;j++){
      const x=q-t*.52,z=.44+j*d*.12;
      box(x,3.75,z,.19,.06,.14,0xffe4b1);
      box(q,4.16,z,.045,.45,.06,bronze)
     }
     lantern(u+t*step/2)
    }
   }
   band(a,c,0,top,.014,light,stone);
   for(let j=0;j<n;j++){
    const q=a+(j+.5)*step,s=step/2-.63;
    const entry=west?j===0:j===2;
    wall(q-s,q+s,.32,4.55,.036,j%3?light:0xd8e1e4,lounge);
    wall(q-s,q+s,4.87,4.96,.036,j%2?0xf1e0d2:0xd9d3be,windows);
    for(let k=-1;k<2;k++)box(q+k*s/2,7.33,.089,.08,4.9,.12,bronze);
    for(const t of [-1,1])box(q+t*(s-.07),5,.18,.14,9.7,.32,bronze);
    for(const y of [.28,4.79,9.67])band(q-s,q+s,y,.24,.37,bronze);
    if(entry)doorway(q,south);
    else{
     band(q-s,q+s,.13,.62,.39,sill);
     band(q-s,q+s,.75,.12,.43,bronze);
     if(j%3===1){
      band(q-s,q+s,3.9,.21,.68,bronze);
      for(let k=-3;k<=3;k++)box(q+k*s/4,3.875,.56,.12,.04,.075,0xffebad)
     }
    }
    // Recessed upper openings between the tall projecting piers.
    for(const [y,h] of [[11.1,6.5],[18.64,5.76],[25.64,4.88],[31.9,3.9]]){
     const win=y===18.64||y===25.64?s*.65:s-.07;
     wall(q-win,q+win,y,h,.045,y>30?0xb0bbc3:light,windows);
     for(const t of [-1,1])box(q+t*win,y+h/2,.16,.115,h,.27,bronze);
     band(q-win-.11,q+win+.11,y-.22,.23,.46,0x967f64)
    }
   }
   for(let j=0;j<=n;j++){
    const q=a+j*step;
    band(q-.63,q+.63,0,top-.7,.65,light,stone);
    band(q-.49,q+.49,.24,top-1.5,.73,0xeeeae1,stone);
    band(q-.7,q+.7,0,.75,.81,0x938474,stone);
    for(const y of [9.72,10.09,30.56,35.85])band(q-.72,q+.72,y,.23,.84,light,stone)
   }
   for(const y of [10.37,30.89,36.22])band(a,c,y,.29,.93,light,stone);
   band(a,c,36.54,.43,.99,0xa18a70);
   finish()
  }
 }
}
