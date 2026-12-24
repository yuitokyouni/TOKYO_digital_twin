// Marucube. Local X points north along Naka-dori, Z towards Tokyo Station.
// Atrium: https://www.marunouchispacemedia.jp/e/pdf/spaces/1/maru_bill-floor.pdf
// Retail and office circulation follows the supplied 1F and 2F floor plans.
// Extents, heights and B1/B2 stairs are approximate, not survey coordinates.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {mall,wing,basement} from './maruWing.js';
const {PI,abs,cos,sin}=Math,H=PI/2,deck=7.55,step=deck/2,roof=17.4;
const white=0xffffff,iron=0x37414a,chrome=0xc7cbca,cream=0xe9e3db;
// Use one definition for the mesh, slope underfoot, side barriers and end
// transitions. An X run is perpendicular to the Z run that precedes it.
const rise={k:-9.05,a:-4.35,b:4.3,y:0};
const turn={k:7.45,a:-5,b:2.25,y:step,across:true};
const rear={k:4.85,a:21.5,b:29.5,y:0};
const upper={...rear,k:-.8,y:step};
const beams={k:9,a:0,b:7.2,y:0,down:true,fixed:true};
const food={k:36.85,a:7,b:15,y:0,down:true,across:true};
const sideSteps={...food,k:33.3,fixed:true};
const lower={k:0,a:-5.45,b:1.75,y:step,down:true,fixed:true};
const runs=[[rise,rear,beams,food,sideSteps],[turn,upper],[],[lower]];
function height(level,x,z){
 for(const {k,a,b,y,across,down,fixed} of runs[level]){
  const u=across?x:z,v=across?z:x;
  if(abs(v-k)<1.8&&u>=a&&u<b+1.3){
   const t=u-a,l=b-a;
   const flat=fixed?Math.max(0,Math.min(.9,t-l/2+.45)):0;
   return y+(down?-step:step)*Math.min(1,(t-flat)/(l-(fixed?.9:0)))
  }
 }
 return level===3?(z<lower.a?step:0):level*step
}
const room=(level,inside)=>({
 contains:(x,z,r=0)=>inside(x-r,z-r)&&inside(x+r,z-r)&&inside(x-r,z+r)&&inside(x+r,z+r),
 floor:(x,z)=>height(level,x,z),build:(scene,block)=>build(scene,block,level)
});
function gates({k,b,across},back,to,label,arrive){
 const yaw=across?(back?-H:H):(back?0:PI);
 return [-.85,.85].map(lane=>{
  const u=b+.44,v=k+lane;
  return {x:across?u:v,z:across?v:u,yaw,width:1.68,to,arrive:arrive(lane),label}
 })
}
export const maruRooms={
 maru:{
  ...room(0,(x,z)=>(abs(x)<=13.82&&z>=-11.82&&z<=12)||wing(0,x,z)),
  label:'丸ビル 1F マルキューブ',start:[0,47,0],
  links:[
   {x:0,z:49.5,yaw:PI,width:4.8,to:'maruFront',label:'東京駅側へ'},
   {x:-12.14,z:-.3,yaw:-H,width:2.38,to:'maruB1',arrive:[167.7,-230,-H],label:'B1 丸チカへ'},
   {x:7,z:-11.1,yaw:0,width:5,to:'maruWest',label:'丸の内仲通りへ'},
   {x:-13.05,z:-8.45,yaw:-H,width:2.75,to:'maruSouth',label:'丸の内2ndへ'},
   ...gates(rise,false,'maruF2','2F 乗り継ぎへ',lane=>[rise.k+lane,6.6,H]),
   ...gates(rear,false,'maruF2','2F ショップへ',lane=>[rear.k+lane,32.2,PI]),
   {x:9,z:7.65,yaw:PI,width:3.4,to:'maruB1',arrive:[164,-232.5,PI],label:'B1 丸チカ・B2 階段へ'},
   ...gates(food,false,'maruB1','B1 丸チカへ',()=>[155,-227.5,0]),
   {x:15.44,z:33.3,yaw:H,width:3.4,to:'maruB1',arrive:[153,-227.5,0],label:'B1 丸チカへ'}
  ]
 },
 maruF2:{
  ...room(1,(x,z)=>(x>=-13.75&&x<=12.12&&z>=4.3&&z<=12)||wing(1,x,z)),
  label:'丸ビル 2F 乗り継ぎ・店舗',start:[-8.2,6.6,H],
  links:[
   ...gates(rise,true,'maru','1F マルキューブへ',lane=>[rise.k+lane,4.18,0]),
   ...gates(turn,false,'maru3','3F 回廊へ',lane=>[4.96,turn.k+lane,H]),
   ...gates(rear,true,'maru','1F 館内通路へ',lane=>[rear.k+lane,29.38,0]),
   ...gates(upper,false,'maru3','3F ショップへ',lane=>[upper.k+lane,32.2,PI])
  ]
 },
 maru3:{
  ...room(2,(x,z)=>(abs(x)<=13.82&&z>=-11.82&&z<=12&&(
   x<=-10.09||x>=10.45||z<=-8.75||z>=9.3||z>=5.6&&(x<=-5.2||x>=2.25)))||wing(2,x,z)),
  label:'丸ビル 3F 回廊',start:[4,6.24,-.17],
  links:[
   ...gates(turn,true,'maruF2','2F 乗り継ぎへ',lane=>[2.13,turn.k+lane,-H]),
   ...gates(upper,true,'maruF2','2F ショップへ',lane=>[upper.k+lane,29.38,0])
  ]
 },
 maruB2:{
  ...room(3,(x,z)=>abs(x)<=(z<1.9?1.72:5.72)&&z>=-8.65&&z<=7.65),
  label:'丸ビル B2 階段ホール',start:[0,5.5,0],
  links:[{x:0,z:-7.55,yaw:0,width:3.4,to:'maruB1',arrive:[164,-227.5,0],label:'B1 丸チカ・1F 階段へ'}]
 }
};
// Create textures per visit as the CPU renderer releases their source canvases.
function canvas(w,h,fn,opts={}){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const rect=(x,y,s,d,col)=>{g.fillStyle=col;g.fillRect(x,y,s,d)};
 const grad=(x,y,u,v,...cols)=>{
  const f=g.createLinearGradient(x,y,u,v);
  cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f
 };
 const txt=(s,x,y,sz,max,col='#fff',face='600',family='Arial,sans-serif')=>{
  g.font=face+' '+sz+'px '+family;g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=col;g.fillText(s,x,y,max)
 };
 fn(g,rect,grad,txt);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({vertexColors:true,map,...opts})
}
function build(scene,block,level){
 const {box,panel,quad,beam,finish}=facadeTools(scene,block,'丸ビル マルキューブ',0,0,0);
 const light=new T.MeshBasicMaterial({vertexColors:true});
 const clear=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,opacity:.22,transparent:true,depthWrite:false});
 const ground=(x,z,w,d,y,mat,c=white,u=1,v=1,u0=0,v0=0)=>quad(
  [x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,mat,u,v,u0,v0);
 let seed=4148;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const shadow=canvas(128,128,(g,r)=>{
  const f=g.createRadialGradient(64,64,1,64,64,63);
  f.addColorStop(0,'#120f0fb3');f.addColorStop(.48,'#1b14183e');f.addColorStop(1,'#2b181200');
  r(0,0,128,128,f)
 },{transparent:true,opacity:.8,depthWrite:false});
 const contact=(x,z,w,d,y=.012)=>ground(x,z,w,d,y,shadow);
 const plaque=(x,y,z,w,h,a,str,bg='#303234',fg='#fff6e1')=>{
  panel(x,y,z,w,h,a,white,canvas(640,96,(g,r,f,t)=>{
   r(0,0,640,96,bg);t(str,320,49,65,586,fg)
  }))
 };
 function drum(x,y,z,b,t,h,c,n=14){
  for(let i=0;i<n;i++){
   const p=i*PI*2/n,q=(i+1)*PI*2/n;
   const pt=(a,r,l)=>[x+r*cos(a),l,z+r*sin(a)];
   quad(pt(q,b,y),pt(p,b,y),pt(p,t,y+h),pt(q,t,y+h),c);
   quad(pt(q,t,y+h),pt(p,t,y+h),[x,y+h,z],[x,y+h,z],c)
  }
 }
 const tools={box,panel,beam,quad,light,clear,ground,contact,drum,rnd,plaque,canvas,block};
 if(level===3){
  basement(tools,step);
  stairs(tools,lower);
  finish();return
 }
 pavement(tools);
 street(tools);
 shell(tools);
 const displays=shops(tools);
 balcony(tools);
 mall(tools,step,displays,level);
 for(const run of [...runs[0],...runs[1]])stairs(tools,run);
 // The top of each flight is a real landing. Guard the full length,
 // including the rounded rail ends and the space below the upper deck.
 for(const {k,a,b,across,fixed} of runs[level]){
  const barrier=(v,u,w,d)=>across?block(u,v,d,w):block(v,u,w,d);
  for(const offset of fixed?[-1.74,1.74]:[-1.74,0,1.74])barrier(k+offset,(a+b)/2+.27,.112,b-a+1.66);
  barrier(k,b+1.07,3.6,.18)
 }
 if(!level){
  block(-13.26,-.3,1,3.55);
  block(13.25,0,1.54,23.96);
  block(-7.43,10.4,9.32,3.2)
 }
 for(const [x,z,k] of [[-11.6,-10.73,1.2],[-10.26,-10.84,1.06],[2.25,-10.84,1.04],[-1.63,1.4,1.06],[11.58,-9.68,.91],[-2.58,8.96,.72],[16.77,17.78,.91],[16.77,12.99,.91],[24.15,25.4,.84],[33.87,25.4,.84],[40.56,8.6,.92],[5.58,44.79,.9]]){
  if(!level)block(x,z,k*.84,k*.84);
  tree(tools,x,z,k)
 }
 finish()
}
function pavement({ground,rnd}){
 const mat=canvas(1880,1600,(g,r,f)=>{
  r(0,0,1880,1600,'#a69e97');
  for(let i=0;i<47;i++)for(let j=0;j<40;j++){
   const p=Math.floor(188+rnd()*11);
   r(i*40+.38,j*40+.38,39.28,39.28,'rgb('+p+','+(p-6)+','+(p-13)+')');
   r(i*40+1,j*40+1,38,.65,'#faf5ea80')
  }
  for(let i=0;i<44000;i++)r(rnd()*1880,rnd()*1600,1+rnd()*2,rnd()*1.6,rnd()>.5?'#443b3821':'#ffffff38');
  r(0,0,1880,1600,f(70,20,1520,1250,'#ddfaff60','#efe5d712','#7d615f37'));
  // Inlaid glass rods are flush with the stone.
  for(const [x,z,len,a,c] of [[68,895,367,-.9,'#6c91a4'],[105,0,570,.96,'#97897a'],[376,750,740,-.54,'#92adb5'],
   [384,190,392,1.29,'#9e6553'],[571,1268,437,-.31,'#337c96'],[1220,170,464,.95,'#804131'],
   [796,992,606,.69,'#977667'],[1485,957,374,-.74,'#35535f'],[1054,1322,495,-1.37,'#917e74']]){
   g.save();g.translate(x,z);g.rotate(a);
   r(0,0,len,12,'#756960');r(1,1,len-2,9,c);r(2,1,len-3,2,'#dbebe787');r(3,6,len-6,2,'#fff6dd34');
   for(let i=5;i<len;i+=55)r(i,1,1,10,'#504a42aa');g.restore()
  }
  // Inlaid brass guiding strips from the Naka-dori vestibule.
  for(let j=0;j<4;j++)r(1398+j*5,0,2,1600,'#e5dccc');
  for(let y=0;y<4;y++)for(let x=0;x<6;x++)r(1392+x*6,94+y*6,3,3,'#fff0df');
  for(let k=0;k<2;k++){
   g.save();if(k)g.transform(0,1,1,0,0,0);
   g.transform(1,0,.39,1,-110,0);
   for(let i=0;i<14;i++)for(let j=0;j<2;j++){
    const x=i*155,y=57+j*214;
    r(x,y,148,207,f(0,y,0,y+210,'#fffef651','#ffffe92d','#fcffea0f'))
   }
   g.restore()
  }
  const shade=(x,z,w,h,c)=>{
   g.save();g.translate(x,z);g.scale(w,h);
   const a=g.createRadialGradient(0,0,.05,0,0,1);
   a.addColorStop(0,c);a.addColorStop(1,'#14182200');r(-1,-1,2,2,a);g.restore()
  };
  shade(427,943,215,590,'#1718208c');shade(1980,800,350,1450,'#4f2a0c7a');
  shade(400,1640,618,260,'#42291a7d');shade(1340,157,329,241,'#4148564b');
  for(let i=0;i<6;i++)shade(1728,190+222*i,90,130,'#fff0b76b');
  for(let i=0;i<64;i++){g.strokeStyle='#21181005';g.strokeRect(i,i,1880-2*i,1600-2*i)}
 });
 // Cut out the BEAMS HOUSE stairwell, keeping the inlaid floor continuous.
 for(const [a,b,l,r] of [[-14.1,7.2,-12,12],[10.8,14.1,-12,12],[7.2,10.8,-12,0],[7.2,10.8,8.25,12]]){
  ground((a+b)/2,(l+r)/2,b-a,r-l,0,mat,white,(b-a)/28.2,(r-l)/24,(a+14.1)/28.2,(12-r)/24)
 }
}
// A small piece of streetscape beyond the glass gives near and far parallax
// even from the upper gallery. No map tiles or photographic textures.
function street({ground,box,panel,beam,drum,rnd,contact,quad}){
 const outside=canvas(512,512,(g,r)=>{
  r(0,0,512,512,'#a5a69f');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const p=176+Math.floor(rnd()*15);
   r(i*64+.8,j*64+.8,63,63,'rgb('+p+','+p+','+(p-2)+')')
  }
 });
 ground(-8,-26.25,65,28.5,-.065,outside,0xf7fbfe,11,5);
 ground(-27.25,6.25,26.5,36.5,-.065,outside,0xf7fbfe,4.5,6);
 for(const [x,z,w,d] of [[-6,-25.15,60,6.3],[-26,-6,7.2,60]]){
  box(x,-.086,z,w,.09,d,0x797d7e)
 }
 function streetWall(west){
  const standard=west?'#b3b6be':'#deded7';
  const mat=canvas(1280,1024,(g,r,f)=>{
   r(0,0,1280,1024,standard);
   for(let i=0;i<10;i++){
    const x=128*i;
    for(let j=0;j<7;j++){
     const y=j*124-9;
     r(x+9,y,110,114,'#697985');r(x+12,y+7,104,105,f(0,y,0,y+115,'#637686','#90a7b2','#afc1c6'));
     for(let h=1;h<4;h++)r(x+9+h*27,y,3,113,'#505e68');
     if(rnd()<.6){
      const t=rnd()*58+28;r(x+12,y+7,104,t,'#dee3dfb2');
      for(let h=0;h<t;h+=6)r(x+12,y+7+h,104,1,'#71777183')
     }
     r(x+12,y+89,104,19,'#697987bb');r(x+12,y+86,104,4,'#465962');
     r(x+5,y+114,119,3,'#f5f4de');r(x+5,y+117,119,4,'#7c8589');
     r(x,y,3,124,'#848c8e');r(x+4,y,2,124,'#f0f4eb');
    }
    r(x,861,128,163,'#474945');
    r(x+6,895,116,126,f(0,895,0,1021,'#594b3f',i%2?'#be9b73':'#a9b1a9','#67767d'));
    for(let j=0;j<3;j++)r(x+16+j*40,901,15,4,'#fff8c4');
    for(let j=0;j<3;j++){r(x+15+j*36,924+rnd()*19,20,58,['#526171','#dedad6','#625246'][j]);r(x+7+j*40,891,4,133,'#2a404c')}
    r(x,861,9,163,'#91928e');r(x+9,881,119,9,'#303b40');r(x+9,880,119,2,'#f0e4cb');
   }
   r(0,0,1280,1024,f(0,0,0,1024,'#b5d9fb8e','#d3eaf13f','#aae6ee2b'))
  });
  if(west)panel(-7,15.35,-33,120,31,0,white,mat,3);
  else panel(-34,15.35,-7,120,31,H,white,mat,3)
 }
 streetWall(true);streetWall(false);
 // Thin shadowed twigs and a translucent fringe around the leaf masses.
 const canopy=canvas(512,512,(g,r,f)=>{
  for(let i=0;i<230;i++){
   const t=rnd()*2*PI,a=Math.sqrt(rnd()),x=256+207*a*cos(t),y=266+192*a*sin(t);
   const q=Math.floor(rnd()*3+(y<230?2:0));
   g.fillStyle=['#244931','#447336','#618d3f','#76a944','#acc55d'][q];
   g.beginPath();g.ellipse(x,y,25+rnd()*19,14+rnd()*22,rnd()*PI,0,2*PI);g.fill();
   for(let j=0;j<65;j++){
    const p=rnd()*PI*2,d=rnd()*37;
    g.fillStyle=['#16321469','#f4ff857a','#8dd46167','#3446277b'][j%4];
    g.beginPath();g.ellipse(x+cos(p)*d,y+sin(p)*d,1+rnd()*4,2+rnd()*6,rnd()*PI,0,2*PI);g.fill()
   }
  }
  g.globalCompositeOperation='source-atop';r(0,0,512,512,f(0,0,0,512,'#ccf68d67','#72816a0a','#1638446c'))
 },{side:T.DoubleSide,alphaTest:.4});
 for(let j=0;j<2;j++)for(let k=0;k<7;k++){
  let x=-17.9+k*6.4,z=-18.65-rnd()*.7;
  if(j)[x,z]=[z-1.13,x+4];
  const h=4.75+rnd()*2;
  contact(x,z,6,3,-.026);
  drum(x,-.05,z,.204,.119,h-1.43,0x655244,8);
  for(let s=0;s<7;s++){
   const t=2.4*s,u=x+1.67*cos(t),v=z+1.67*sin(t),l=h+rnd()*2;
   beam([x,h-2.93,z],[u,l,v],.11,0x5b4837);
   panel(u,l+.14,v,4.36+rnd(),3.42+rnd(),(j?H:0)-.86+rnd()*1.65,white,canopy)
  }
  if(k%3!==1){
   box(x,.17,z,3.13-j*2,.39,1.13+j*2,0xada79c);
   for(let a=-2;a<=2;a++)panel(x+.49*(1-j)*a,.54,z+.48*j*a,1.07,.74,j?H:0,0xadd697,canopy)
  }
 }
 for(const [x,z] of [[-4,-18.95],[9,-18.95],[-20,.24]]){
  const a=x< -19;
  box(x,.52,z,a?.46:2.1,.29,a?2.1:.46,0x574339);
  for(let j=0;j<4;j++)box(x+(a?.11*(j-1.5):0),.681,z+(a?0:.11*(j-1.5)),a?.104:2.18,.038,a?2.18:.104,0xd3a670);
  for(let s of [-1,1])box(x+(a?0:s*.81),.195,z+(a?s*.81:0),.21,.44,.21,iron)
 }
 // Glass-covered access to the basement outside the Naka-dori doors.
 box(15,-.03,-15,10.1,.19,3.53,iron);
 const cover=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,opacity:.35,transparent:true,depthWrite:false});
 for(const side of [-1,1]){
  const z=-15+side*1.74;
  panel(14.78,.598,z,9.55,1.15,side===1?0:PI,0x88b1be,cover);
  beam([10,2.6,z],[19.5,1.16,z],.105,chrome);
  for(let j=0;j<=5;j++)box(10+j*1.9,1.3-.144*j,z,.08,2.6-.288*j,.08,iron)
 }
 quad([10,2.6,-13.26],[19.5,1.16,-13.26],[19.5,1.16,-16.74],[10,2.6,-16.74],0x99bcc2,cover)
}
function tree({drum,beam,panel,rnd,contact},x,z,k){
 contact(x,z,2.6*k,2.15*k);contact(x,z,1.31*k,1.29*k);
 drum(x,.02,z,.327*k,.515*k,k*.661,0xf2ece0,18);
 drum(x,.65*k,z,.55*k,.547*k,.07*k,0xfef6e8,18);
 drum(x,.722*k,z,.488*k,.488*k,.04*k,0x644932);
 drum(x,.75*k,z,.073*k,.051*k,1.25*k,0x664934,7);
 // Broad leaves on a branched crown. One cutout rather than a solid dome.
 const leaves=canvas(256,256,(g)=>{
  for(let i=0;i<670;i++){
   const t=rnd()*PI*2,r=Math.sqrt(rnd()),a=128+r*cos(t)*112,b=126+r*sin(t)*111;
   g.fillStyle=['#183c2d','#2f592c','#498247','#87ac53','#b2cf67'][Math.floor(3*rnd()+(b<96?2:b<178?1:0))];
   g.beginPath();g.ellipse(a,b,4+rnd()*5,6+9*rnd(),t,0,2*PI);g.fill()
  }
 },{side:T.DoubleSide,alphaTest:.37});
 for(let j=0;j<9;j++){
  const t=j*2.404,h=k*(1.65+.12*j),u=x+.39*k*sin(t),v=z+.38*k*cos(t);
  beam([x,1.1*k,z],[u,h,v],.034*k,0x684c32);panel(u,h,v,k*(1.15-.037*j),.94*k,t,white,leaves)
 }
}
function shell({box,panel,ground,quad,drum,clear,light,plaque,rnd}){
 const glass=canvas(256,512,(g,r,f)=>{
  r(0,0,256,512,f(0,0,0,512,'#638a9997','#cbf1fe36','#95c5d732','#64889547'));
  r(0,0,256,512,f(0,0,256,0,'#defff943','#ffffff00','#ffffff02','#94bac229'));
  for(const x of [8,12,224])r(x,0,x===8?4:1.5,512,'#feffff48')
 },{transparent:true,opacity:.66,depthWrite:false});
 // A broad, two-storey clear opening below the 3F walkway. Narrow steel fins
 // and pressure plates rather than floor plates between the two windows.
 for(const west of [true,false]){
  const span=west?28:24,a=west?0:H;
  const post=(u,y,w,h,d,c,m)=>{
   if(west)box(u,y,-11.94,w,h,d,c,m);
   else box(-13.94,y,u,d,h,w,c,m)
  };
  for(const [y,h] of [[0,6.85],[7.55,roof-deck]]){
   const n=west?14:12;
   panel(west?0:-13.98,y+h/2,west?-11.98:0,span,h,a,white,glass,n);
   for(let i=0;i<=n;i++){
    const k=2*i-span/2;
    if(!y&&(west?abs(k-7)<3.6:abs(k+8.45)<1.89))continue;
    post(k,y+h/2,.057,h,.168,iron);post(k+.041,y+h/2,.036,h,.193,chrome);
    for(let t of [.09,.94])post(k,y+t*h,.126,.134,.21,0x989f9f)
   }
   post(0,y+h,span,.16,.17,iron);
   if(y)post(0,y+4.9,span,.063,.12,0x91999a)
  }
  post(0,.075,span,.15,.19,0x929b9c);
  // The corner piers anchor the steel support above.
  for(const u of west?[-13,0,13]:[-11,3.3,11]){
   const x=west?u:-13.97,z=west?-11.99:u;
   drum(x,deck,z,.16,.16,roof-deck,0xa6a6a0,10)
  }
 }
 // Side entry off Marunouchi 2nd, beside the lower end of the escalator.
 const south=-8.45;
 for(const s of [-1,1]){
  box(-13.88,1.72,south+s*1.725,.2,3.44,.118,iron);
  box(-13.95,1.6,south+s*.79,.048,3.2,.051,chrome);
  box(-13.86,1.22,south+s*.33,.082,.89,.043,chrome)
 }
 box(-13.82,3.34,south,.34,.22,3.68,iron);
 box(-13.84,.016,south,.63,.027,3.54,0x454c4f);
 plaque(-13.635,3.35,south,1.91,.23,H,'丸の内2nd　出口');
 // Naka-dori portal and Marunouchi Vision. Original artwork and wayfinding.
 const info=canvas(960,400,(g,r,f,t)=>{
  r(0,0,960,400,'#f8f6ee');
  r(35,34,890,6,'#b82840');t('MARUNOUCHI   VISION',225,68,27,342,'#a62736');
  t('丸ビル',194,194,68,270,'#583a32','500','serif');
  t('MARUNOUCHI  BUILDING',194,258,18,304,'#785a4f');
  r(361,105,1.5,204,'#967869');r(415,105,465,1,'#9e988e');
  for(let j=0;j<3;j++){
   const y=145+j*72,c=['#58433d','#ab3a46','#34485a'][j];
   t(['3F','1F','B1'][j],466,y,38,83,c);
   t(['回廊　 Gallery','マルキューブ　 Marucube','丸チカ　 Maruchika'][j],710,y,24,311,c);
   r(415,y+32,465,1,'#bbb5a8')
  }
  r(35,354,890,6,'#b82840')
 });
 box(7,4.74,-11.86,6.48,3.17,.46,0x282729);
 panel(7,4.76,-11.621,6.15,2.81,0,white,info);
 box(7,3.09,-11.64,7.84,.39,.67,0x302e2c);
 for(const s of [-1,1]){
  box(7+s*3.73,1.52,-11.66,.38,3.04,.58,0x322f2d);
  for(let j=0;j<=3;j++){
   const x=7+s*(.574+j*.95);
   box(x,1.44,-11.63,.036,2.88,.072,0xb4b5b2);
   if(j===3)continue;
   panel(x+s*.475,1.41,-11.69,.94,2.81,0,0x7e9a97,clear);
   for(let k=0;k<5;k++)box(x+s*(.15+k*.162),1.28,-11.584,.067,.067,.017,0xece6d6,light)
  }
 }
 box(7,.014,-11.21,7.12,.025,1.45,0x55504c);
 // Basement landing on the retained walking axis. Side glass stays visible
 // above its jambs and across the full height of the corner.
 box(-13.35,1.84,-.3,1.11,3.68,3.49,iron);
 const stainless=canvas(384,640,(g,r,f)=>{
  r(0,0,384,640,f(0,0,384,0,'#74726e','#a4a29e','#c7c8c2','#888a85','#b1ada6'));
  for(let i=0;i<840;i++)r(rnd()*384,0,.3,640,rnd()<.5?'#5d5d5d13':'#f7f7f71c');
  r(0,0,384,640,f(0,0,0,640,'#24231f67','#d2ae8440','#f0e7db17','#14120f3a'))
 });
 for(const s of [-1,1]){
  panel(-12.706,1.37,-.3+s*.598,1.173,2.73,H,white,stainless);
  box(-12.765,1.37,-.3+s*.598,.104,2.74,1.178,0xbab9b6);
  box(-12.712,1.57,-.3+s*1.4,.13,3.14,.064,0xffe6b3,light);
  box(-12.793,1.38,-.3+s*1.71,.47,2.76,.15,0x969994)
 }
 plaque(-12.76,3.12,-.3,2.86,.465,H,'B1   丸チカ   ↓');
 plaque(-12.64,1.38,1.1,.23,.23,H,'▼');
 // Travertine and amber ribbons on the inner two sides of the atrium.
 const display=canvas(1280,512,(g,r,f)=>{
  r(0,0,1280,512,f(0,0,0,512,'#5d4a40','#b59673','#675044','#443729','#ad9678'));
  for(let i=0;i<10;i++){
   const a=i*128;
   r(a+5,38,118,7,'#fff5d2');
   r(a,77,6,370,'#432f21');
   for(let j=0;j<6;j++){
    const y=132+j*59;
    r(a+6,y-54,122,55,f(0,y-54,0,y,'#e9be80','#654632','#3a2b20'));
    r(a+6,y,122,6,'#ab8159');r(a+7,y+6,120,3,'#ffde9d');
    let x=a+9;
    while(x<a+117){
     const w=rnd()<.2?21:5+rnd()*7,h=26+rnd()*15;
     const c=['#dbd6be','#8d5443','#4d6866','#c1b095','#4b4840','#ece8d1'][Math.floor(6*rnd())];
     r(x,y-h,w-1,h,c);r(x+1,y-h+4,w-2,2,'#281f1875');r(x+1,y-h+8,w-2,1,'#4835295a');r(x,y-3,w-1,1,'#fffac677');
     x+=w
    }
   }
   r(a+2,484,118,5,'#694e38');
  }
  r(0,0,1280,512,f(0,0,0,512,'#442d185c','#9fd5e220','#dbe3e437','#efdab331','#392f2d30'));
  for(let i=0;i<15;i++)r(84*i,0,14+rnd()*19,512,'#dbf8ff19')
 });
 const suites=canvas(512,384,(g,r,f)=>{
  r(0,0,512,384,f(0,0,0,384,'#3d4c51','#9caaad','#85949c','#606c74'));
  for(let j=0;j<6;j++){
   const x=j*86;
   r(x,0,3,384,'#38424c');r(x+3,0,2,384,'#c7d4ce');
   r(x+14,37,56,6,'#fef6ce');r(x+6,67,78,4,'#727876');
   if(j%3===1)for(let k=0;k<26;k++)r(x+5,70+k*9,79,7,'#c6c8c89a');
   r(x+5,279,81,6,'#495153');r(x+5,285,81,55,'#6a797b');
   r(x+5,335,81,3,'#acacaa');
  }
  r(0,0,512,384,f(0,0,421,384,'#fffef34d','#aec3ce04','#536d7754'))
 });
 const wall=canvas(768,384,(g,r,f)=>{
  r(0,0,768,384,'#92877c');
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
   const a=Math.floor(195+18*rnd());
   r(192*i+.8,64*j+.8,190.6,62.6,'rgb('+a+','+(a-12)+','+(a-30)+')')
  }
  for(let i=0;i<4400;i++)r(rnd()*768,rnd()*384,1+rnd()*19,.9,'#7d584918');
  r(0,0,768,384,f(0,0,0,384,'#48271875','#ffe7ae38','#ebbf7e1f','#694c2c52'))
 });
 for(const back of [true,false]){
  const span=back?28:24,a=back?PI:-H;
  for(let j=0;j<3;j++){
   const h=[2.65,4.3,5.62][j],y=[4.26,7.55,11.85][j]+h/2;
   // The upper mall continues through this side, behind the atrium.
   if(back&&j===0)continue;
   if(back&&j===1){
    panel(-8.54,y,11.95,10.92,h,PI,white,wall,2,1);
    panel(10.38,y,11.95,7.24,h,PI,white,wall,1,1)
   }else panel(back?0:13.96,y,back?11.95:0,span,h,a,white,wall,4,1);
   for(let i=0;i<(back?7:6);i++){
    const u=i*4-span/2+2;
    if(back&&j===1&&i>=3&&i<=5)continue;
    if(j>0){
     panel(back?u:13.84,y,back?11.84:u,3.5,h-.55,a,0x625e55,light);
     if(j===1&&back&&i>1&&i<6){
      panel(u,y,11.81,3.39,h-.75,a,white,display,.5,1,(i%2)*.5);
      for(const k of [-1,1])box(u+.58*k,y,11.774,.034,h-.75,.053,iron)
     }else{
      panel(back?u:13.81,y,back?11.81:u,3.39,h-.75,a,white,suites)
     }
    }
   }
  }
 }
 // Warm perimeter cove surrounding a softly patterned ceiling.
 const ceiling=canvas(512,512,(g,r,f)=>{
  r(0,0,512,512,f(0,0,512,512,'#b79f84','#e2d4bf','#c8b6a0'));
  for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
   r(x,0,.8,512,'#8e795a');r(0,y,512,1,'#8e795a');
   if(x%256===0&&y%256===0){
    const a=g.createRadialGradient(x+32,y+32,2,x+32,y+32,32);
    a.addColorStop(0,'#fff8d7');a.addColorStop(1,'#ffdbad00');r(x,y,64,64,a);r(x+28,y+28,8,8,'#fffbef')
   }
  }
 });
 quad([-14,roof,-12],[14,roof,-12],[14,roof,12],[-14,roof,12],white,ceiling,3,3);
 for(const s of [-1,1]){
  for(const [l,h,c,m] of [[.2,.43,0xbcb19c],[.4,.09,0xffebbf,light],[.65,.07,0x805e40]]){
   box(0,roof-l,s*11.51,28,h,1.02,c,m);
   box(s*13.51,roof-l,0,1.02,h,24,c,m)
  }
 }
}
function shops({box,panel,light,clear,drum,contact,rnd,beam,plaque}){
 const wood=0x865535,brass=0xb49768;
 // North wall. A lit row of linen and navy tailoring behind the glass.
 const boutique=canvas(1536,512,(g,r,f,t)=>{
  r(0,0,1536,512,f(0,0,0,512,'#5e4c37','#f2d2a2','#ba8763','#d4aa74','#705143'));
  for(let j=0;j<8;j++){
   const x=j*192;
   r(x,0,6,512,'#5e4031');r(x,143,192,6,'#836039');
   const a=g.createRadialGradient(x+90,76,4,x+90,76,112);
   a.addColorStop(0,'#fff4ac97');a.addColorStop(1,'#fff4ac00');
   r(x-20,0,225,220,a);r(x+76,62,35,5,'#fffae4');
   if(j%3!==1){
    r(x+15,215,167,4,'#513522');
    for(let i=0;i<7;i++){
     const u=x+17+i*22,y=227+rnd()*7; r(u+6,216,3,18,'#876748');
     const col=['#2d3744','#54525d','#525450','#626055','#ede9df','#cdbdb1','#484137'][i];
     r(u,y,23,108+rnd()*30,col);r(u,y+9,4,95,'#19130d25');r(u+7,y+6,1,88,'#ffedc446')
    }
   }else{
    for(let i=0;i<4;i++){
     const y=211+i*52;
     r(x+15,y,165,5,'#805733');r(x+18,y+5,161,3,'#ffcb77');
     for(let k=0;k<3;k++)for(let q=0;q<4;q++)r(x+22+k*51,y-q*7-6,43,6,['#4f5259','#ebd6b8','#9c623a'][k])
    }
   }
   r(x+11,401,170,18,'#a57252')
  }
  r(0,0,1536,512,f(0,0,0,512,'#12131c78','#ffffff00','#61423016'))
 });
 panel(14,2.18,0,24,4.36,-H,white,boutique,2);
 for(let j=0;j<8;j++){
  const z=-10.5+j*3;
  box(13.31,.145,z,1.46,.3,2.99,wood);
  box(13.25,.31,z,1.44,.055,2.99,0xc5a777);
  if(j!==1&&j!==4){
   for(const s of [-1,1]){
    const u=z+s*.55;
    const c=[0x27334a,0xdbcab2,0xc9bdad,0x42474c][(j+s+1)%4];
    drum(13.1,.37,u,.143,.143,.036,brass,8);
    box(13.1,.77,u,.024,.81,.024,iron);
    box(13.1,1.42,u,.218,.619,.402,c);
    box(12.98,1.61,u,.075,.26,.19,cream);
    for(const k of [-1,1]){
     beam([12.96,1.39,u],[12.94,1.76,u+.138*k],.054,c);
     beam([13.1,1.67,u+.21*k],[13.1,1.144,u+.28*k],.106,c)
    }
    drum(13.1,1.73,u,.068,.062,.102,0xe6c69d,8)
   }
  }
  panel(12.41,1.91,z,2.99,3.8,-H,0xd4e6e8,clear);
  box(12.416,1.92,z-1.5,.094,3.84,.067,iron);
  box(12.42,.096,z,.112,.19,3.02,brass);
  if(j===2||j===4){
   for(let s of [-1,1]){
    box(12.378,1.59,z+s*.92,.117,3.18,.077,brass);
    box(12.348,1.27,z+s*.094,.063,.89,.054,brass);
    box(12.385,.134,z+s*.46,.133,.194,.884,0x635244)
   }
   box(12.35,3.16,z,.146,.08,1.92,brass)
  }
  box(12.46,3.84,z,.42,.86,3,0x473b31);
  box(12.483,3.43,z,.338,.041,2.74,0xffde9c,light);
  box(12.46,1.1,z,.048,.026,2.97,0xd0d1cb,light)
 }
 panel(12.239,3.827,-4.7,4.05,.81,-H,white,canvas(720,144,(g,r,f,t)=>{
  r(0,0,720,144,'#332f28');t('B E A M S',360,58,72,606,'#fff7ea');t('H  O  U  S  E',360,117,27,292,'#fff7ea')
 }));
 // On the east side of the event floor, the open café frontage leaves an
 // unobstructed passage to the Tokyo Station end of the mall.
 const bar=canvas(896,384,(g,r,f,t)=>{
  r(0,0,896,384,f(0,0,0,384,'#37271c','#ba7a42','#74421f','#4c3020'));
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const x=i*149,y=j*67+117;
   r(x,y,149,6,'#583919');r(x+4,y+5,143,3,'#ffe48d');
   r(x+4,y-65,142,65,f(0,y-65,0,y,'#ffdc8cdd','#af875d00'));
   for(let l=0;l<9;l++){
    const c=['#746736','#986343','#271f1b','#b39369','#cfa46e'][Math.floor(rnd()*5)];
    const b=x+15*l+9,h=14+18*rnd();
    r(b+4,y-h-11,5,14,c);r(b,y-h,12,h,c);r(b+1,y-h*.71,10,h*.5,'#ece0bd89')
   }
  }
  for(let i=0;i<=6;i++)r(149*i,44,5,278,'#39221b')
 });
 panel(-7.4,1.68,11.87,9.36,3.37,PI,white,bar);
 box(-7.4,3.15,10.2,9.36,.57,3.55,0x514135);
 box(-7.4,2.855,10.2,9.32,.044,3.47,0xd59863);
 box(-7.4,2.818,8.51,9.32,.052,.084,0xffe0a4,light);
 plaque(-7.4,3.15,8.41,4.15,.48,PI,'T H E   F R O N T   R O O M','#43352d');
 for(let i=0;i<7;i++){
  const x=-11.55+i*1.39;
  box(x,2.676,9.98,.025,.42,.025,brass);
  drum(x,2.35,9.98,.214,.13,.28,0xf9d092,10);
  box(x,2.344,9.97,.34,.046,.28,0xffe7aa,light)
 }
 box(-7.4,.531,10.93,9.18,1.06,.84,wood);
 box(-7.4,1.08,10.93,9.23,.082,.98,0xd6c5b4);
 for(let i=0;i<52;i++)box(-11.87+.176*i,.539,10.481,.076,1.02,.051,0xae7f58);
 for(let x of [-10,-6.7]){
  box(x,1.38,10.92,.93,.53,.52,chrome);
  box(x,1.39,10.638,.83,.22,.11,iron);
  for(let k=-2;k<=2;k++)drum(x+.137*k,1.665,10.96,.052,.044,.064,cream,8)
 }
 for(const x of [-11,-8.8,-6.6,-4.3]){
  contact(x,9.47,1.95,1.3);
  drum(x,.022,9.54,.275,.275,.043,iron,10);drum(x,.058,9.54,.057,.057,.681,iron,8);
  drum(x,.73,9.54,.449,.458,.058,0xd4ae84);
  for(const s of [-1,1]){
   drum(x+.58*s,.045,9.43,.105,.088,.355,iron,7);drum(x+.58*s,.39,9.43,.212,.218,.092,0x804d36,10);
   box(x+.731*s,.651,9.43,.065,.36,.39,0x956947);
   drum(x+.168*s,.794,9.5,.041,.056,.101,cream,8)
  }
 }
 return {boutique,bar}
}
function stairs(t,run){
 const {k,a,b,y,down,across,fixed}=run;
 const dir=down?-1:1,base=y+(down?-step:0),angle=(across?H:0)+(down?PI:0);
 const lo=0,hi=b-a,x=0,deck=step;
 const pt=([u,h,v])=>{
  const l=(down?b:a)+dir*v;
  return across?[l,base+h,k-dir*u]:[k+dir*u,base+h,l]
 };
 const box=(u,h,v,w,l,d,...args)=>t.box(...pt([u,h,v]),across?d:w,l,across?w:d,...args);
 const beam=(p,q,...args)=>t.beam(pt(p),pt(q),...args);
 const quad=(p,q,r,s,...args)=>t.quad(pt(p),pt(q),pt(r),pt(s),...args);
 const plaque=(u,h,v,w,l,face,...args)=>t.plaque(...pt([u,h,v]),w,l,face+angle,...args);
 const ground=(u,v,w,d,h,mat,c)=>quad([u-w/2,h,v+d/2],[u+w/2,h,v+d/2],[u+w/2,h,v-d/2],[u-w/2,h,v-d/2],c,mat);
 const {light,clear}=t;
 if(fixed){
  const pitch=(hi-.9)/22;
  for(let i=0;i<22;i++){
   const v=i*pitch+(i>=11?.9:0),h=step*(i+1)/22;
   box(0,h-.11,v+pitch/2,3.55,.22,pitch,0xafa79a);
   ground(0,v+.034,3.41,.052,h+.002,light,0xe9d6a9)
  }
  box(0,step/2-.105,hi/2,3.55,.21,.9,0xb8b1a2);
  for(const s of [-1,1]){
   box(1.79*s,step/2-.17,hi/2-.48,.105,step+.33,hi+1.05,0xb3aa99);
   for(const [u,h,v,l] of [[-.62,0,0,0],[0,0,hi/2-.45,step/2],[hi/2-.45,step/2,hi/2+.45,step/2],[hi/2+.45,step/2,hi,step],[hi,step,hi+.6,step]]){
    for(const d of [.71,.94])beam([1.56*s,h+d,u],[1.56*s,l+d,v],.049,0x8d8071);
    if(v>0)box(1.56*s,l+.47,v,.041,.94,.041,chrome)
   }
  }
  // Only the upper storey is open to the concourse. A low glass guard
  // returns around the stairwell; the lower opening stays clear.
  if(run!==lower){
   for(const s of [-1,1]){
    box(1.74*s,step+.52,hi/2-.38,.045,.96,hi+.9,0x80afbb,clear);
    box(1.74*s,step+1.02,hi/2-.38,.093,.065,hi+.9,0x68513c);
    for(let i=0;i<7;i++)box(1.74*s,step+.51,-.82+i*(hi+.84)/6,.048,1.02,.052,chrome)
   }
   box(0,step+.52,-.84,3.53,.96,.062,0x9abcc4,clear);
   box(0,step+1.02,-.84,3.57,.065,.093,0x68513c);
   box(0,step/2,-1.06,3.64,step+.02,.16,0x7f776d);
   box(0,-.05,-.51,3.54,.1,1.02,0xaea798);
   box(0,step+2.83,hi+.1,3.64,.48,.105,iron);
   plaque(0,step+2.83,hi+.04,3.49,.433,PI,run===beams?'↑　1F　マルキューブ':'↑　1F　東京駅方面');
   plaque(0,step+2.83,hi+.16,3.49,.433,0,run===beams?'↓　B1 丸チカ　・　B2':'↓　B1 丸チカ');
   for(const s of [-1,1]){
    if(run===beams){
     box(s*1.53,step+3.22,hi+.1,.044,.42,.044,chrome);
     box(s*1.53,step+3.42,hi-2.13,.044,.048,4.51,chrome)
    }else box(s*1.53,step+3.23,hi+.1,.044,.418,.044,chrome)
   }
   plaque(0,2.28,-.963,2.35,.39,0,'B1　丸チカ')
  }
  return
 }
 const count=21,dz=(hi-lo)/count,dy=deck/count,metal=0x747f82;
 const tread=canvas(256,128,(g,r,f)=>{
  r(0,0,256,128,f(0,0,0,128,'#6e6b65','#272e31','#22282a'));
  for(let i=0;i<64;i++)r(i*4,0,1,128,'#969d9f59');
  r(0,0,256,7,'#b5a067')
 });
 quad([x-1.76,-.51,lo],[x+1.76,-.51,lo],[x+1.76,deck-.51,hi],[x-1.76,deck-.51,hi],0x838c8c);
 for(let s of [-1,1]){
  const u=x+s*.86;
  ground(u,lo-.37,1.58,.74,.021,light,0x6c7170);
  ground(u,hi+.36,1.58,.72,deck+.02,light,0x696f70);
  for(let i=0;i<count;i++){
   const a=lo+dz*i,y=(i+1)*dy;
   ground(u,a+dz/2,1.56,dz,y,light,0x42494a);
   quad([u+.78,y-dy,a],[u-.78,y-dy,a],[u-.78,y,a],[u+.78,y,a],white,tread);
   ground(u,a+.029,1.56,.052,y+.002,light,0xe1ac41);
   for(let k of [-1,1])ground(u+k*.76,a+dz/2,.033,dz,y+.003,light,0xe7b457)
  }
 }
 for(let j=0;j<4;j++){
  const u=x+[-1.69,-.067,.067,1.69][j];
  for(const [a,b,c,m] of [[-.59,.231,metal,light],[.224,1.062,0x94c1c7,clear]]){
   const X=u+(j===0?-.005:.005);
   quad([X,a,lo],[X,b,lo],[X,b+deck,hi],[X,a+deck,hi],c,m);
   if(j===0&&a<0)quad([X,a+deck,hi],[X,b+deck,hi],[X,b,lo],[X,a,lo],0xa7aba9,light)
  }
  for(const [y,w,c] of [[-.54,.076,iron],[.194,.12,chrome],[.29,.034,iron],[1.073,.096,0x303332],[1.126,.021,chrome]]){
   beam([u,y,lo],[u,deck+y,hi],w,c)
  }
  for(let i=1;i<9;i++){
   const z=lo+(hi-lo)*i/9;
   box(u,deck*i/9+.636,z,.026,.862,.029,metal)
  }
  for(const s of [-1,1]){
   const z=s>0?hi:lo,y=s>0?deck:0;
   const outside=z+s*.32;
   box(u,y+.15,z+s*.23,.128,.282,.5,chrome);
   box(u,y+1.073,z+s*.16,.092,.091,.321,0x303332);
   for(let k=0;k<9;k++){
    const arc=t=>[u,y+.668+.405*cos(t*PI/9),outside+s*.405*sin(t*PI/9)];
    beam(arc(k-.12),arc(k+1.12),.093,0x2c3030)
   }
   box(u,y+.683,z+s*.21,.033,.793,.416,0x828f91,clear)
  }
 }
 const [low,high]=down?['B1','1F']:base?['2F','3F']:['1F','2F'];
 for(const [s,y,z,a,label] of [[-1,0,lo,PI,high+'　↑'],[1,deck,hi,0,low+'　↓']]){
  const k=x+1.96;
  box(k,y+.57,z+s*.32,.54,1.14,.117,0x48443f);
  plaque(k,y+.96,z+s*.385,.517,.143,a,label);
  box(k,y+.033,z+s*.36,.47,.066,.36,0x41413d)
 }
}
function balcony({ground,box,panel,quad,drum,light,clear,rnd}){
 const tile=canvas(512,512,(g,r,f)=>{
  r(0,0,512,512,'#aba5a0');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const p=186+Math.floor(rnd()*12);
   r(i*64+1,j*64+1,63.3,63.3,'rgb('+p+','+(p-8)+','+(p-18)+')')
  }
  for(let i=0;i<3000;i++)r(rnd()*512,rnd()*512,2+rnd()*6,1,'#61584a15');
  r(0,0,512,512,f(0,0,0,512,'#faffff38','#ffffff01','#faffff3b'))
 });
 const fins=canvas(512,128,(g,r,f)=>{
  r(0,0,512,128,f(0,0,0,128,'#493429','#9f7051','#be8858','#49332c'));
  for(let i=0;i<64;i++){r(i*8,0,2,128,'#3f2c29');r(i*8+2,0,1,128,'#e0b18c')}
 });
 const soffit=canvas(512,256,(g,r,f)=>{
  r(0,0,512,256,f(0,0,0,256,'#766c5a','#c4b7a4','#dfcab2','#958065'));
  for(let i=0;i<6;i++){
   const x=42+85*i;
   r(x,0,1,256,'#8f7b66');r(x+2,0,1,256,'#eee5ce');
   const a=g.createRadialGradient(x+42,118,2,x+42,118,48);
   a.addColorStop(0,'#fff5ccfa');a.addColorStop(1,'#ffe8bb00');
   r(x-8,68,100,100,a);r(x+37,113,12,9,'#fffadd')
  }
 });
 // Split the deck to leave two real voids, one over the flight. The taller
 // frame to the north sits behind the glazed parapet.
 function slab(a,b,c,d){
  const w=b-a,l=d-c,x=(a+b)/2,z=(c+d)/2;
  box(x,deck-.334,z,w,.649,l,0xb68465);
  ground(x,z,w,l,deck,tile,white,w/4.8,l/4.8);
  const y=deck-.67;
  panel(x,deck-.35,c-.001,w,.61,PI,white,fins,w/4.4);
  panel(x,deck-.35,d+.001,w,.61,0,white,fins,w/4.4);
  panel(a-.001,deck-.35,z,l,.61,-H,white,fins,l/4.4);
  panel(b+.001,deck-.35,z,l,.61,H,white,fins,l/4.4);
  if(w>=l)quadS([a,y,c],[b,y,c],[b,y,d],[a,y,d],w,l);
  else quadS([a,y,d],[a,y,c],[b,y,c],[b,y,d],l,w)
 }
 function quadS(a,b,c,d,w,h){quad(a,b,c,d,white,soffit,w/6,h/3.8)}
 slab(-14,14,-12,-8.75);slab(-14,14,9.3,12);
 slab(-14,-10.09,-8.75,5.6);slab(10.45,14,-8.75,5.6);
 slab(-14,-5.2,5.6,9.3);slab(2.25,14,5.6,9.3);
 function rail(x,z,endX,endZ){
  const dx=endX-x,dz=endZ-z,w=Math.hypot(dx,dz),a=dx===0?H:0;
  const run=(y,l,b,c,m)=>box(x+dx/2,y,z+dz/2,dx?abs(dx):b,l,dz?abs(dz):b,c,m);
  run(deck-.041,.115,.16,iron);
  run(deck-.565,.037,.147,0xffdfa8,light);
  run(deck+.064,.128,.106,chrome);
  panel(x+dx/2,deck+.573,z+dz/2,w,.974,a,0x73aaba,clear);
  run(deck+1.08,.075,.106,0x42372e);run(deck+1.119,.018,.097,0xdfc5a6);
  const n=Math.ceil(w/1.5);
  for(let i=0;i<=n;i++){
   const px=x+dx*i/n,pz=z+dz*i/n;
   box(px,deck+.551,pz,.032,1.051,.032,chrome);
   if(i<n&&i%2===0){
    box(px,deck-.654,pz,.095,.174,.116,0x3d3836);
    drum(px,deck-.789,pz,.085,.065,.125,0x282826,8);
    box(px,deck-.788,pz,.107,.02,.107,0xffedc8,light)
   }
  }
 }
 rail(-10.09,-8.75,10.45,-8.75);rail(10.45,-8.75,10.45,5.6);
 rail(-10.09,-8.75,-10.09,5.6);rail(-10.09,5.6,-5.2,5.6);
 rail(2.25,5.6,10.45,5.6);rail(-5.2,5.6,-5.2,9.3);
 rail(-5.2,9.3,2.25,9.3)
}
