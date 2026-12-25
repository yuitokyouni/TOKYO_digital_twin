// Two adjoining blocks in Otemachi 1-chome. PLATEAU 2025 coordinates are
// converted to each block's survey axes; all dimensions below are in metres.
// https://office.mec.co.jp/otemachi_park/gallery.html  images 15, 18–20
// https://www.marunouchi.com/building/yoimachi/ and https://www.ukai.co.jp/lepoulet/
// https://www.mitsuifudosan.co.jp/corporate/news/2020/0305/  heights and uses
// https://otemachi-one.com/conference/access/ and https://www.otemachi-one.com/access/  north carriage court, two lobbies
// https://www.mitsuifudosan.co.jp/corporate/news/2022/1025_01/  garden plan
// https://visit-chiyoda.tokyo/app/spot/detail/942  garden and glazing
// https://skyskysky.net/construction/202009-2.html  street direction check
// https://otemachi-one.com/up_docs/240131_01.pdf   south frontage and site plan
// https://visit-chiyoda.tokyo/app/spot/detail/65   glass wall behind the stele
// Window bays, materials, planting and furniture are visual estimates.
// Doors and courtyards are modelled from outside. No additional walk interiors.
import {facadeTools,surface} from './marunouchi.js';
import {parkEastEntrance} from './parkSigns.js';
import {hotoria} from './hotoria.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
const {PI,sin,cos,abs,round,min,max}=Math,half=PI*.5;
const silver=0xbcc4c6,basalt=0x33393a,ivory=0xe6e2d9,black=0x141a1e,brass=0xb8996c,bronze=0x625543,white=0xffffff;

function cladding(kind){
 return surface('otemachi-one-'+kind,768,512,(g,w,h,r,R)=>{
  if(kind==='travertine'){
   for(let j=0;j<8;j++)for(let i=0;i<5;i++){
    const x=i*w/5,y=j*64,t=round(215+17*R());
    r(x,y,w/5,64,'rgb('+t+','+(t-4)+','+(t-13)+')');
    r(x,y,w/5,2,'#736c634c');r(x,y,1.35,64,'#655e578a');
    for(let k=0;k<170;k++)r(x+148*R(),y+62*R(),1+R()*7,1.3,R()<.46?'#45280f1f':'#fffef33a')
   }
   return
  }
  if(kind==='screen'){
   r(0,0,w,h,'#77736c');
   for(let i=0;i<w;i+=8){
    r(i,0,3,h,'#99948d');r(i+6,0,2,h,'#514b47');
    for(let j=0;j<h;j+=8)r(i+1,j,5,2,'#48454256')
   }
   return
  }
  if(kind==='office'||kind==='hotel'){
   const hotel=kind==='hotel';
   for(let j=0;j<4;j++){
    const y=j*128,t=g.createLinearGradient(0,y,0,y+128);
    const pal=hotel?['#34404a','#4f626e','#8197a3','#5e6d76']:['#234053','#42657a','#7291a3','#3f586e'];
    pal.forEach((v,i)=>t.addColorStop([0,.12,.79,1][i],v));
    r(0,y,w,128,t);
    for(let i=0;i<12;i++){
     const x=i*64;
     r(x,y,64,128,R()>.5?'#8ec4eb1c':'#101d3321');
     if(hotel){
      r(x+6,y,7,103,'#edd8b53b');r(x+52,y,7,103,'#f7ecd139');
      for(let a=0;a<5;a++)r(x+5+12*a,y,2,103,'#d2d7d042')
     }else if(R()>.44){
      let end=y+12+77*R();
      for(let a=y+5;a<end;a+=3)r(x,a,64,2,'#d3cfc453')
     }else if(R()>.62)r(x+8,y+22,38,2,'#f3f2db85');
     r(x,y,2.8,128,'#16232c');r(x+3,y,1,128,'#e9f5fba7')
    }
    r(0,y+105,w,23,'#22344170');r(0,y+106,w,2,'#e5f1ef8c');
    r(0,y+124,w,4,'#172834')
   }
   return
  }
  const dining=kind==='restaurant',court=kind==='court',high=kind==='clerestory';
  const wash=g.createLinearGradient(0,0,0,h);
  const inks=court?['#201e1b','#242728','#24272b','#66665e']:
   high?['#29393f','#55717c','#829394','#565a5e']:
   dining?['#3a2017','#6c4d35','#4f3630','#66452d']:['#453f36','#988266','#66594b','#797368'];
  inks.forEach((v,i)=>wash.addColorStop(i/3,v));r(0,0,w,h,wash);
  if(court){
   for(let k=0;k<14;k++){
    const f=1/(1+.28*k),a=384*f;
    for(const q of [-1,1]){
     r(384+q*a*.78-33*f,260-215*f,66*f,8*f,'#ffeac3');
     r(384+q*a,260-143*f,38*f,245*f,'#343231')
    }
   }
   return
  }
  if(high){
   // Reflections of the neighbouring offices in a tall upper light.
   for(let i=-1;i<10;i++){
    const x=i*91,y=128-6*i;
    r(x,0,12,h,'#19273463');r(x+12,0,3,h,'#ffffff31');
    for(let j=0;j<6;j++){
     r(x,y+j*62,91,46,'#15242d66');r(x,y+j*62,91,2,'#e0f4fc42');
     for(let k=0;k<3;k++)r(x+28*k,y+j*62,3,46,'#16212b88')
    }
   }
   for(let k=0;k<11;k++)r(14+68*k,84,52,2,'#f2d1a188')
  }else if(dining){
   // Brass brasserie lighting, bentwood chairs and dark back bar.
   for(let i=0;i<6;i++){
    let x=i*128;
    r(x+5,134,118,226,i%3?'#342419':'#76513c');
    if(i%3===0){
     for(let j=0;j<18;j++)r(x+5+6.5*j,135,2,223,'#997358');
     r(x+23,166,81,98,'#3c2d23');r(x+26,170,75,91,'#b99061');r(x+33,178,61,74,'#684334')
    }else for(let j=0;j<3;j++){
     let y=207+j*55;
     for(let k=0;k<8;k++){
      const X=x+9+14*k,H=19+R()*15;
      r(X+3,y-H-8,4,10,'#705331');r(X,y-H,10,H,R()<.32?'#474032':'#9a6135');r(X,y-16,10,11,'#d4b281')
     }
     r(x+5,y,118,4,'#edbd76')
    }
    r(x+25,0,2,136,'#201c17');
    const light=g.createRadialGradient(x+27,148,2,x+27,148,60);
    light.addColorStop(0,'#ffdf99d6');light.addColorStop(1,'#df973300');r(x-33,88,120,120,light);
    g.fillStyle='#ffe6ac';g.beginPath();g.arc(x+26,143,15,0,2*PI);g.fill();
    r(x+3,362,121,11,'#a97944');r(x+55,373,11,70,'#211b18');
    for(let t of [13,80]){
     r(x+t,349,38,56,'#33271c');r(x+t+4,354,30,33,'#956044');
     r(x+t,403,5,54,'#26201b');r(x+t+33,403,5,54,'#26201b')
    }
   }
  }else{
   for(let i=0;i<4;i++){
    const x=i*192;
    r(x+3,132,184,262,i%2===0?'#c8b18c':'#4e4f4a');
    if(i%2===0){
     for(let k=0;k<27;k++)r(x+7*k,133,3,259,'#46362257');
     r(x+12,134,157,5,'#ffecca');
     r(x+38,334,144,63,'#806956');r(x+32,328,149,6,'#ebd4ae')
    }else{
     r(x+8,136,179,249,'#273135');r(x+15,145,164,188,'#44575f');
     r(x+90,133,8,260,'#15191b');r(x+8,275,176,4,'#bcc6ba80');
     r(x+139,266,34,93,'#bfa677');r(x+143,270,26,61,'#2c322e')
    }
    for(let j=0;j<3;j++)r(x+11+j*25,44+j*28,82,3,'#fff5d5');
    r(x-3,105,12,337,'#26282a')
   }
   r(0,421,w,6,'#332f2977');r(0,438,w,3,'#dad2bb77')
  }
  // A reflection layer in front of the illuminated interior.
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#8daebf88');t.addColorStop(.52,dining?'#6c57531f':'#2d52654a');t.addColorStop(.97,'#34445261');
  r(0,0,w,h,t);
  for(let i=0;i<9;i++){
   const x=i*w/9;r(x,5,3,h,'#202e3b47');
   for(let j=0;j<7;j++)r(x,43*j,85,3,'#dfede92c')
  }
  r(0,h-12,w,12,'#1e2427')
 },kind==='travertine')
}
// A single reflection across the full height of the glass link. Its actual
// glazing bars, spandrels and reveals are separate meshes in the court.
function courtGlass(){
 return surface('one-court-glass',512,1024,(g,w,h,r,R)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  for(const [v,color] of [[0,'#44616c'],[.32,'#739496'],[.66,'#476664'],[.84,'#879d9c'],[1,'#253b34']])sky.addColorStop(v,color);
  r(0,0,w,h,sky);
  // Receding reflection of the pale stone facade on the west side.
  for(let j=0;j<8;j++){
   const y=46+j*124;
   g.beginPath();g.moveTo(0,y-63);g.lineTo(194,y+29);
   g.lineTo(194,y+49);g.lineTo(0,y-24);g.fillStyle='#e1e6d838';g.fill()
  }
  for(let i=0;i<6;i++){
   const x=38*i;
   r(x,0,29,h,'#10262b50');r(x+31,0,2,h,'#e6eeeb47')
  }
  // Light curtains behind selected middle-storey panes.
  for(const [x,y,a,b] of [[5,273,117,216],[201,273,177,216],[67,514,118,213],[322,514,176,213]]){
   for(let k=0;k<a;k+=4){
    const t=round(165+47*R());
    r(x+k,y,4,b-4*R(),'rgba('+t+','+(t+7)+','+(t+1)+',.53)');
    r(x+k,y,1,b-5,'#2537314f')
   }
  }
  for(let i=0;i<8;i++)for(let j=0;j<12;j++){
   const x=i*w/8,y=j*h/12;
   r(x,y,w/8,h/12,R()>.5?'#b6d8d911':'#03202015');
   r(x,y,w/8,6,'#0a161d4d');r(x+2,y,1.5,h/12,'#ebfffa4a')
  }
  // Break up the lower reflection with the silhouettes of the grove.
  for(const [cx,cy] of [[24,918],[122,951],[205,904],[374,971],[478,928]]){
   for(let j=0;j<16;j++){
    const x=cx+94*(R()-.5),y=cy+80*(R()-.5);
    g.strokeStyle='#192f2b6b';g.lineWidth=1.4;
    g.beginPath();g.moveTo(cx,h);g.quadraticCurveTo(cx,cy+64,x,y);g.stroke();
    for(let k=0;k<70;k++){
     const a=2*PI*R(),t=R();
     g.fillStyle=R()>.28?'#15342e66':'#78906255';
     g.beginPath();g.ellipse(x+19*t*cos(a),y+32*t*sin(a),1+2*R(),2+4*R(),a,0,2*PI);g.fill()
    }
   }
  }
 })
}
const signs=['大手町パークビルディング','OTEMACHI PARK BUILDING','Le Poulet Brasserie Ukai','Otemachi One Tower','三井物産ビル','OTEMACHI ONE','大手町三井ホール','Otemachi One Garden'];
function lettering(){
 return surface('west-otemachi-letters',1024,768,(g,w,h,r)=>{
  signs.forEach((v,i)=>{
   const y=i*96;
   r(0,y,w,96,i===2?'#35241c':'#272e32');
   g.fillStyle='#f2e6cc';g.textAlign='center';g.textBaseline='middle';
   g.font=i===2?'italic 55px Georgia,serif':i===3?'53px Georgia,serif':'500 48px "Noto Sans CJK JP",sans-serif';
   g.fillText(v,w*.5,y+48,922)
  })
 })
}

function site(scene,block,b,park){
 const X=park?-305.5:-316.35,Z=park?-525.73:-640.1,a=park?.02966:.04372;
 const ring=b.p.map(([x,z])=>[(x-X)*cos(a)-(z-Z)*sin(a),(x-X)*sin(a)+(z-Z)*cos(a)]);
 const kit=facadeTools(scene,block,park?'大手町パークビルディング':'Otemachi One タワー・三井物産ビル',X,Z,a);
 const {quad,solid,box,beam,panel}=kit,{lathe,slab,opal}=frontage(kit,surface);
 const stone=cladding('travertine'),plant=leaves(surface),shade=shadows(surface);
 let seed=park?3403:1301;
 function rand(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 function side(x,z,q){
  const yaw=q*half,c=round(cos(yaw)),s=round(sin(yaw));
  const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
  const rect=(u,y,v,w,h,d,col,mat,rw,rh)=>box(...pt(u,y,v),abs(c)*w+abs(s)*d,h,abs(s)*w+abs(c)*d,col,mat,rw,rh);
  const print=(u,y,v,w,h,col,mat,r=1,t=1,v0=0)=>panel(...pt(u,y,v),w,h,yaw,col,mat,r,t,0,v0);
  const stop=(u,v,w,d)=>{const [X,,Z]=pt(u,0,v);solid(X,Z,abs(c)*w+abs(s)*d,abs(s)*w+abs(c)*d)};
  const label=(u,y,v,w,h,index)=>print(u,y,v,w,h,white,lettering(),1,.123,1-(index+1)*.125+.001);
  function mullions(u,y,v,w,h,count,col,d=.072){
   for(let k=0;k<=count;k++)rect(u+(w-d)*(k/count-.5),y,v,d,h,d*1.54,col)
  }
  function canopy(u,y,w,d,col,lip=.226){
   rect(u,y,d/2-.11,w,lip,d,col);
   rect(u,y-lip*.5-.024,(d-.06)/2,w-.07,.064,d-.267,basalt);
   const n=round(w/1.44);
   for(let j=0;j<n;j++)rect(u+w*((j+.5)/n-.5),y-lip*.5-.064,d*.67,.204,.029,.193,white,opal)
  }
  function door(u,w,head=3.37,v=.073,col=basalt){
   // Give the vestibule its own glazing, ahead of the curtain wall's
   // structural posts. The door frame and paired pulls then stay readable.
   print(u,head/2,v-.056,w,head,0xb4c6d0,cladding('lobby'),.5,1);
   rect(u,head+.075,v,w,.15,.19,col);
   mullions(u,head*.5,v,w,head,4,col);
   for(const a of [-1,1])rect(u+a*.119,1.32,v+.089,.044,.97,.045,silver);
   for(const y of [1.24,1.31])print(u,y,v+.093,w,.026,ivory)
  }
  function wall(w,h,frame,lower=4.89,pitch=2.04){
   print(0,lower/2,-.088,w,lower,white,cladding('lobby'),max(1,round(w/10.8)));
   if(h>lower)print(0,(h+lower)/2,-.112,w,h-lower,white,cladding('clerestory'),max(1,round(w/15)));
   mullions(0,h*.5,-.041,w,h,max(1,round(w/pitch)),frame,.095);
   for(let y=lower;y<h-.02;y+=2.82)rect(0,y,-.028,w,.122,.175,frame);
   rect(0,.154,0,w,.267,.22,basalt)
  }
  function column(u,h,w,d,col,v=0){
   rect(u,h/2,v,w,h,d,col,stone,5.58,5.07);
   rect(u,.24,v,w+.035,.51,d+.03,basalt);
   stop(u,v,w,d)
  }
  function table(u,v,umbrella=false){
   const [X,,Z]=pt(u,0,v);
   lathe(X,Z,[[.06,.29],[.17,.33,basalt],[.191,.066,basalt],[.724,.066,basalt],[.747,.488,bronze],[.797,.488,brass],[.8,0,0xd0ae77]],10);
   for(const i of [-1,1]){
    const t=u+.802*i;
    rect(t,.465,v,.484,.055,.5,bronze);rect(t+i*.204,.71,v,.077,.522,.488,0x46321f);
    for(let j of [-1,1])for(let a of [-1,1])rect(t+.189*j,.247,v+a*.217,.048,.484,.052,basalt)
   }
   if(umbrella){
    rect(u,1.68,v,.064,2.79,.064,bronze);
    lathe(X,Z,[[2.33,0],[2.31,1.57,0xc5bdb2],[2.48,1.57,0xe4d9bd],[2.86,.149,0xf2edda],[2.9,0,ivory]],10)
   }
   stop(u,v,2.22,.98)
  }
  return {rect,print,label,pt,door,canopy,stop,wall,mullions,column,table}
 }
 // The local axes preserve the small setbacks and corner returns at the base.
 function sides(l,r,t,b){
  return [[side((l+r)/2,b,0),r-l],[side(r,(t+b)/2,1),b-t],[side((l+r)/2,t,2),r-l],[side(l,(t+b)/2,-1),b-t]]
 }
 function cluster(x,z,s,mature=true){
  function spray(X,Y,Z,w,h,a,col,tile){
   const dx=w*.5*cos(a),dz=w*.5*sin(a);
   quad([X-dx,Y,Z-dz],[X+dx,Y,Z+dz],[X+dx,Y+h,Z+dz],[X-dx,Y+h,Z-dz],col,plant,.492,.492,.004+tile%2*.5,tile>1?.004:.504)
  }
  const d=s*(mature?4:1.73);
  quad([x-d,.081,z+d],[x+d,.081,z+d],[x+d,.081,z-d],[x-d,.081,z-d],white,shade);
  for(let i=0;i<9;i++){
   const a=i*2.4,r=rand()*s*1.12;
   spray(x+r*sin(a),.022,z+r*cos(a),1.57*s,(.7+rand())*s,a,white,i%7===4?2:0)
  }
  if(!mature)return;
  const H=(4.82+rand()*.76)*s;
  lathe(x,z,[[.013,.194*s],[2.3*s,.13*s,0x594735],[H,.071*s,0x69573a]],6);
  solid(x,z,.31*s,.31*s);
  for(let j=0;j<10;j++){
   const a=2.4*j,r=j<2?.46:1+1.52*rand(),Y=H+(j<2?2.42:rand()*1.32)*s,X=x+sin(a)*r*s,Z=z+cos(a)*r*s;
   beam([x,2.47*s+rand()*s,z],[X,Y,Z],.081*s,0x65523c);
   for(let k=0;k<2;k++)spray(X,Y-1.88*s,Z,4.07*s,3.78*s,a+k*half,j%3===1?0xb1c8b4:0xecf7dd,3)
  }
 }
 function island(x,z,w,d,trees){
  slab(x,.007,z,w,.108,d,min(w,d)*.471,0x638443);
  for(let k=0;k<trees;k++){
   const u=(k+.5)/trees-.5;
   cluster(x+w*(w>d?.89*u:.46*(rand()-.5)),z+d*(w>d?.53*(rand()-.5):.89*u),.76+.54*rand())
  }
  for(let k=0;k<(w+d)*.9;k++){
   const t=2*PI*rand(),r=.46*rand();
   cluster(x+r*w*cos(t),z+r*d*sin(t),.72+.4*rand(),false)
  }
 }
 return {...kit,side,sides,slab,lathe,stone,opal,ring,island,cluster}
}

// Only the portion below the shared LOD2 cut is replaced here.
export function parkBuilding(scene,block,b){
 const kit=site(scene,block,b,true);
 const {side,ring,stone,opal,box,slab,lathe,finish}=kit;
 const h=b.cutAt??19.5;
 function ribbon(f,w){
  f.print(0,h*.5,-.104,w,h,white,cladding('clerestory'),max(1,round(w/13)),1.5);
  const n=round(w/2.07);
  f.mullions(0,(h+10)*.5,-.01,w,h-10,n,basalt);
  for(let i=0;i<3;i++)f.rect(0,10.35+i*4.43,.01,w,.175,.22,basalt);
  for(let j=0;j<2;j++){
   const y=10.54+4.42*j;
   f.rect(0,y,.174,w,.51,.61,0x938a7a);
   f.rect(0,y+.215,.12,w,.277,.94,ivory,stone,6.7,5);
   f.rect(0,y-.39,.142,w,.187,.45,basalt)
  }
  f.rect(0,h-.18,.031,w,.36,.693,0xcbc5b6,stone,6,4)
 }
 // North and south, split around the two narrow central returns.
 for(const [i,j,q] of [[11,0,2],[3,4,2],[5,6,0],[9,10,0]]){
  const [x,z]=ring[i],[u,t]=ring[j],w=abs(u-x),f=side((x+u)/2,(z+t)/2,q);
  ribbon(f,w);f.wall(w,10.43,bronze,5.1,1.87);
  for(let k=0;k<=6;k++){
   const off=(w-.61)*(k/6-.5);
   f.column(off,10.28,.61,.564,ivory,.065);
   f.rect(off,(h+10)*.5,.108,.515,h-10,.79,0xe3ded3,stone,5.4,5.1);
   f.rect(off,9.6,.387,.329,1.14,.121,bronze);
   f.rect(off,9.58,.457,.126,.83,.052,white,opal)
  }
  f.canopy(0,4.711,w-.46,1.14,bronze,.173);
  if(q===0){
   f.door(4.28,5.14);
   f.print(-w*.218,2.333,.012,w*.351,4.619,0x887c72,cladding('screen'),1.5);
   for(let j=0;j<4;j++)f.rect(-w*.218,1+j*.94,.059,w*.35,.05,.095,bronze)
  }
 }
 for(const [a,b2,c,d,k] of [[0,1,2,3,2],[6,7,8,9,0]]){
  const A=ring[a],B=ring[b2],C=ring[c],D=ring[d],w=abs(C[0]-B[0]);
  side((B[0]+C[0])/2,B[1],k).wall(w,h,basalt,5.15,1.47);
  for(const [u,v] of [[A,B],[D,C]]){
   const length=abs(v[1]-u[1]);
   box(u[0],h*.5,(u[1]+v[1])/2,.201,h,length+.24,ivory,stone,5.72,5.1)
  }
 }
 // Hibiya-dori entrance at the northern end of the east frontage.
 const w=ring[5][1]-ring[4][1],east=side(ring[5][0],(ring[4][1]+ring[5][1])/2,1);
 parkEastEntrance(kit,east,w,h,cladding('clerestory'));
 // West terrace, overlooking Hotoria plaza.
 const d=ring[10][1]-ring[11][1],west=side(ring[10][0],(ring[10][1]+ring[11][1])/2,-1);
 ribbon(west,d);west.wall(d,10.43,0x342b20,4.541,1.72);
 for(let i=0;i<=6;i++){
  const u=(d-.883)*(i/6-.5),[x,,z]=west.pt(u,0,.139);
  lathe(x,z,[[.018,.458],[.516,.466,0x554d40],[.531,.402,brass],[9.812,.402,0x746244],[10.231,.523,0xa8946f]],14);
  west.stop(u,.14,.859,.859);
  west.rect(u,(h+10.1)*.5,.139,.722,h-10.1,.658,ivory,stone,6.1,5.1)
 }
 west.rect(0,5.74,.206,d,1.321,.744,0x706752,cladding('screen'),6.37,1.33);
 west.canopy(0,4.825,d,3.482,bronze,.221);
 const unit=(d-.883)/6;
 for(let i=0;i<3;i++){
  const u=unit*(i+.5);
  west.print(u,2.34,.019,unit-.76,4.62,white,cladding('restaurant'));
  west.mullions(u,2.39,.092,unit-.69,4.731,4,0x473524,.105);
  west.door(u,3.32,3.12,.206,bronze);
  west.table(u-2.32,3.59,true);west.table(u+1.533,3.81);
  west.rect(u,4.253,1.46,unit-.39,.238,3.16,0x6a5741);
  // Scrollwork rail above the brasserie, narrow brass mullions and
  // the sheltered terrace visible in the restaurateur's exterior photo.
  for(let k=0;k<21;k++){
   const m=u+unit*((k+.5)/21-.5);
   west.rect(m,6.65,.689,.037,1.21,.039,0x584327);
   west.rect(m,5.555,.696,.053,1.367,.057,0x947450)
  }
  west.rect(u,7.227,.695,unit,.084,.139,0x4b3722);
  for(const k of [-1,1]){
   west.rect(u+unit*.412*k,2.306,3.016,.109,4.079,.109,bronze);
   west.stop(u+unit*.412*k,3.016,.115,.115)
  }
 }
 west.label(unit*1.5,4.13,3.065,6.995,.732,2);
 west.door(-unit*.5,5.75);west.label(-unit*.5,4.037,.165,6.615,.681,1);
 hotoria(kit,surface);
 finish()
}

// LOD1 lumps both towers and a connecting podium together as a single
// 150.51 m feature. The owner's building section distinguishes the two
// roofs, so use the polygon for XY and published maximum heights for Y.
export function otemachiOne(scene,block,b){
 const {ring,side,sides,box,quad,solid,slab,opal,stone,island,cluster,finish}=site(scene,block,b,false);
 const oneL=ring[3][0],oneR=ring[8][0],oneN=ring[5][1],oneS=ring[12][1];
 const mitsuiL=ring[19][0],mitsuiR=ring[0][0],mitsuiN=ring[19][1],mitsuiS=ring[18][1];
 const base=29.44;
 function office(f,w,high,east,orientation){
  const n=round(w/(east?2.38:2.93)),h=high-base;
  const col=orientation===2?0xb9c6d4:orientation===0?white:0xe5ebeb;
  const top=east?158:high;
  f.print(0,(top+base)*.5,0,w,top-base,col,cladding('office'),n*.167,east?6.75:6.25);
  if(east)f.print(0,(high+top)*.5,0,w,high-top,0xe9e4d9,cladding('hotel'),n*.167,1.75);
  for(let k=0;k<=n;k++){
   const u=(w-.122)*(k/n-.5);
   f.rect(u,(high+base)*.5,.104,east?.155:.097,h,.27,east?0x9eb2c2:0x6e8d9c);
   if(east){
    f.rect(u,(high+base)*.5,.266,.094,h,.139,0xe2e3e3);
    if(k%3===1)f.rect(u,high-15.253,.227,.344,29.93,.253,0xa4b2bf)
   }
  }
  if(east){
   for(const y of [124.2,154.55,158,high-1.3]){
    f.rect(0,y,.207,w,.781,.48,basalt);
    f.rect(0,y+.416,.25,w,.157,.416,silver)
   }
  }else{
   for(let i=0;i<25;i++){
    const y=base+h*i/25;
    f.rect(0,y+.18,.19,w,.457,.71,0x7c929b);
    f.rect(0,y+.376,.25,w,.096,.729,0xc2c5bf);
    f.rect(0,y-.201,.14,w,.244,.399,0x334a53)
   }
  }
  f.rect(0,high-.162,.092,w,.331,.662,silver)
 }
 function roof(l,r,t,b,top,east){
  const x=(l+r)/2,z=(t+b)/2,w=r-l,d=b-t,high=east?191.6:152.4;
  box(x,high-.418,z,w,.836,d,0x5a646b);
  box(x,(top+high)/2,z,w-.832,top-high,d-.832,0x43505a);
  for(const [q,[f,len]] of sides(l+.405,r-.405,t+.405,b-.405).entries()){
   const k=round(len/2.51);
   f.rect(0,top-.24,.053,len,.48,.525,0xaebdc4);
   f.mullions(0,(high+top)/2,.036,len,top-high,k,0x9ba7ad,.177);
   if(!east||q===0||q===2)for(let j=1;j<12;j++)f.rect(0,high+(top-high)*j/12,.072,len,.118,.155,0x76848a)
  }
 }
 function podium(f,w,light,opening=null){
  const n=round(w/8.45);
  f.wall(w,base,0x40555b,5.565,1.912);
  for(let i=0;i<=n;i++){
   const u=(w-.62)*(i/n-.5);
   const start=opening&&abs(u-opening[0])<opening[1]/2?5.632:0;
   f.rect(u,(base+start)*.5,.077,.471,base-start,.52,light?0x78878a:0x3f4c4f);
   f.rect(u,(base+6.87)/2,.326,.119,base-6.87,.077,0xb2babc);
   if(!start)f.stop(u,.07,.475,.52)
  }
  for(const y of [6.22,14.19,21.76,28.962]){
   f.rect(0,y,.118,w,.641,.621,light?0xb3b8b2:0x4e5d63);
   f.rect(0,y+.361,.223,w,.14,.692,0xbac1c3);
   f.rect(0,y-.438,.138,w,.239,.454,basalt)
  }
  if(light)f.canopy(0,6.05,w,.846,0xe6ddca,.327)
 }
 function portico(f,u,width,heading,index){
  f.canopy(u,heading,width,4.481,0x6b7778,.384);
  const n=width>23?3:1;
  for(let i=0;i<n;i++){
   const x=u+width*(i-(n-1)/2)*.276;
   f.door(x,5.213,3.492,.411,0x394444);
   f.rect(x,3.704,.403,5.462,.293,.187,bronze)
  }
  if(index!==null)f.label(u,heading-.704,.478,8.25,.884,index);
  for(const j of [-1,1]){
   const k=u+j*(width/2-.81);
   f.column(k,heading,.671,.772,0xc3b8a6,3.72);
   f.rect(k,2.27,4.121,.094,2.12,.06,white,opal)
  }
 }
 function garage(f,u,w){
  f.rect(u,2.995,.442,w,5.99,.483,basalt);
  f.print(u,2.643,.695,w-.586,5.186,white,cladding('court'));
  for(const i of [-1,1])f.rect(u+(w-.322)*.5*i,2.76,.75,.34,5.57,.402,0x8d8b82,stone,6.2,4.32);
  f.rect(u,5.322,.71,w-.37,.156,.319,0xaba08f)
 }
 // The east tower's north/south ends project ~3.5 m beyond the corners.
 const left=ring[5][0],right=ring[6][0];
 const straight=sides(oneL,oneR,ring[8][1],ring[9][1]);
 for(const k of [1,3]){
  const [f,w]=straight[k];
  office(f,w,191.6,true,k);podium(f,w,false,k===1?[-1.2,24.4]:null);
  if(k===1){
   // The long glazed east front has a continuous dark return and a
   // low horizontal soffit, rather than two blank end walls.
   f.canopy(0,5.904,w+.323,2.54,0x40474a,.451);
   portico(f,-1.2,24.33,5.414,3);
   for(const a of [-1,1]){
    const u=a*w*.404;
    f.print(u,2.782,.043,15.73,5.543,0xaebecb,cladding('clerestory'));
    f.mullions(u,2.714,.167,15.73,5.376,8,0x58656b,.087);
    f.print(a*w*.273,2.741,.049,8.22,5.454,0x747871,cladding('screen'));
    f.rect(a*w*.273,5.414,.199,8.236,.169,.432,0x343b3c)
   }
  }
 }
 for(const [q,z,t] of [[2,oneN,ring[8][1]],[0,oneS,ring[14][1]]]){
  const f=side((left+right)/2,z,q);
  office(f,right-left,191.6,true,q);podium(f,right-left,false,q===0?[-11,16]:[7.45,15.32]);
  for(const [x,end,d] of [[left,oneL,-1],[right,oneR,1]]){
   const cheek=side(x,(z+t)/2,d);
   cheek.print(0,95.8,-.012,abs(t-z)+.17,191.6,0xc6d7de,cladding('office'),.224,10);
   cheek.mullions(0,95.8,.067,abs(t-z),191.6,2,0xafb7b8,.151);
   const edge=side((x+end)/2,t,q);
   edge.print(0,95.801,-.02,abs(x-end)+.14,191.602,0x94a4af,cladding('office'),.192,10);
   edge.rect(0,95.801,.058,.375,191.602,.38,0x9aa8ab)
  }
  if(q===0){
   // Main approach from C2a is offset west towards the shared lobby.
   f.canopy(0,6.049,right-left+.341,3.19,0x454842,.341);
   portico(f,-11,16,5.548,5);
   f.print(12,2.794,.115,15.939,5.544,0x916d59,stone,2,.97);
   f.rect(12,5.51,.089,16.143,.13,.464,0x503527)
  }
  else{garage(f,-9.41,12.67);portico(f,7.45,15.32,5.49,3)}
 }
 roof(oneL,oneR,ring[8][1],ring[9][1],200,true);
 for(let i of [oneN,oneS])box((left+right)/2,191.49,i+(i<0?1.8:-1.83),right-left,.224,3.71,silver);
 // On the south face the stone courses stand proud of continuous, dark
 // window strips. Keep the original column axes and the Mitsui entry clear.
 function mitsuiSouth(f,w){
  const bays=round(w/8.45),pitch=(w-.62)/bays;
  f.print(0,2.807,-.089,w,5.614,0xb9c1b9,cladding('lobby'),6);
  f.print(0,(base+5.61)/2,-.1,w,base-5.61,0x7a8885,cladding('clerestory'),5,2);
  f.mullions(0,base/2,.012,w,base,bays*4,0x303c3d,.089);
  for(let i=0;i<=bays;i++){
   const u=pitch*(i-bays/2),start=abs(u-4.01)<12.8?5.632:0;
   f.rect(u,(base+start)/2,.073,.59,base-start,.54,0xe2e0d8);
   if(!start)f.stop(u,.073,.59,.54);
   if(i===0||i===bays){
    const edge=u+(i?-1:1)*pitch*.27;
    f.rect(edge,(base+5.6)/2,.082,pitch*.52,base-5.6,.49,0xeceae3);
    f.rect(edge,(base+5.6)/2,.335,.027,base-5.6,.019,0x867f73)
   }
  }
  for(const [y,h] of [[6.44,1.53],[12.32,1.95],[18.17,1.84],[24.13,1.93],[28.8,1.15]]){
   f.rect(0,y-h/2-.075,.118,w,.157,.63,0x333a39);
   f.rect(0,y,.248,w,h,.875,0xf4f2eb,stone,9.5,h*8);
   f.rect(0,y+h/2,.268,w,.09,.939,0xf4f4ee)
  }
  f.rect(0,.187,.029,w,.34,.27,basalt)
 }
 // Lower, squarer Mitsui building. The garden sees deep white bands at
 // the third-floor hall, and finer horizontal sunshades on the floors above.
 for(const [q,[f,w]] of sides(mitsuiL,mitsuiR,mitsuiN,mitsuiS).entries()){
  office(f,w,152.4,false,q);
  if(q===0)mitsuiSouth(f,w);
  else podium(f,w,true,q===2?[-9,19.5]:null);
  if(q===3){
   f.canopy(0,6.117,w+.134,2.873,0xb4afa3,.412);
   for(let i=-3;i<=3;i++){
    const u=i*w/8;
    f.rect(u,3.04,.291,.72,6.016,.931,0x555852);
    f.stop(u,.291,.72,.931)
   }
   f.rect(0,13.729,.474,w,.939,.842,0xeae7dc,stone,7.38,5.71);
   f.rect(0,22.24,.369,w,1.183,1.182,0xf0eadd,stone,7.15,5.28);
   f.rect(0,23.35,.317,w,.9,.792,0xb1b2ac,cladding('screen'),4.3,1.22);
   f.print(-w*.249,2.77,.145,w*.488,5.421,white,cladding('restaurant'),3);
   f.mullions(-w*.249,2.798,.191,w*.488,5.531,16,basalt);
   for(let i=0;i<4;i++)f.table(-w/2+4.3+6.921*i,3.98,i%2===1);
   for(let i of [-.0625,.0625,.1875])f.door(i*w,5.29,3.718,.349);
   f.label(w*.1875,4.736,.441,7.732,.924,4);
   for(let j=0;j<6;j++){
    const u=-w/2+3.56+4.978*j;
    f.rect(u,3.172,2.38,.117,5.673,.117,basalt);
    f.stop(u,2.38,.128,.128)
   }
  }else if(q===0)portico(f,4.01,25.573,5.66,4);
  else if(q===2){garage(f,12.684,11.86);portico(f,-9.012,19.431,5.675,4)}
 }
 roof(mitsuiL,mitsuiR,mitsuiN,mitsuiS,160,false);
 // The glass-roofed neck is much lower than either main building.
 const linkN=ring[1][1],linkS=ring[16][1],gap=oneL-mitsuiR,cx=(oneL+mitsuiR)*.5;
 box(cx,base-.41,(linkN+linkS)/2,gap,.71,linkS-linkN,silver);
 for(let i=0;i<=9;i++)box(mitsuiR+i*gap/9,base-.048,(linkN+linkS)*.5,.163,.11,linkS-linkN,basalt);
 const north=side(cx,linkN,2);
 north.wall(gap,base-.241,0x535d5d,5.917,1.63);
 for(let i=0;i<5;i++)north.rect(0,5.823+i*5.692,.186,gap,.19,.556,0x8c999f);
 portico(north,0,gap,5.43,5);
 // Continuous curtain wall behind 将門塚. The sheltered entrance is on
 // the opposite face. Carry the same glazing into the tower's west return.
 const court=side(cx,linkS,0),frame=0x223234;
 court.print(0,base/2,-.062,gap,base,white,courtGlass());
 court.mullions(0,base/2,.026,gap,base,8,frame,.11);
 for(let i=0;i<=8;i++){
  const u=(gap-.114)*(i/8-.5);
  court.rect(u,base/2,.138,i%2?.047:.101,base,.111,i%2?0x455454:0xc7cecd)
 }
 for(let j=1;j<12;j++){
  const y=base*j/12;
  court.rect(0,y,.042,gap,.104,.168,frame);
  court.rect(0,y+.009,.14,gap,.046,.052,silver)
 }
 for(const y of [base/4,base*.75]){
  court.rect(0,y,.09,gap,.93,.325,0x283434);
  court.rect(0,y,.23,gap,.768,.37,0xe4e6e1);
  for(let i=-1;i<=1;i++)court.rect(i*gap/4,y,.424,.023,.774,.021,0x404949)
 }
 court.rect(0,.156,.07,gap,.325,.303,basalt);
 const end=ring[9][1],depth=end-linkS;
 side(oneL,(linkS+end)/2,3).print(0,base/2,-.062,depth,base,0x849896,courtGlass());
 side(mitsuiR,(mitsuiS+linkS)/2,3).wall(linkS-mitsuiS,base,basalt,5.89);
 // West garden. A constrained, tapered site, with two groups of shade
 // trees to the northwest, a central lawn, and a path to the south entrance.
 island(-106,-23.311,11.5,25.4,6);
 island(-91,-26.71,11.41,17.67,4);
 island(-79.14,-30.18,6.3,9.4,2);
 island(-78.221,9.81,6.42,9.8,3);
 island(-85.43,24.526,6.781,11.231,3);
 island(-59.717,46.326,19.393,7.921,4);
 island(-32.24,48.426,16.064,7.357,3);
 const lawn=surface('one-lawn',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#70924e');
  for(let i=0;i<27000;i++)r(w*R(),h*R(),1,2,R()<.5?'#d8eb7528':'#1a3f2841')
 });
 // Round off the lawn and border it with a low timber deck. It is
 // deliberately flush so the pedestrian path can continue across it.
 const deck=surface('one-deck',256,256,(g,w,h,r,R)=>{
  for(let i=0;i<16;i++){
   const f=round(131+18*R());
   r(0,16*i,w,16,'rgb('+f+','+(f-24)+','+(f-41)+')');
   r(0,16*i,w,1,'#5b4a39');
   for(let j=0;j<22;j++)r(220*R(),i*16+15*R(),37,1,'#3924151b')
  }
 });
 const center=[-98,.061,-2.33];
 const point=(i,r)=>[-98+15*r*cos(i*PI/20)-3.43*r*sin(i*PI/20),.061,-2.33+10.81*r*sin(i*PI/20)];
 for(let i=0;i<40;i++){
  const p=point(i,1),q=point(i+1,1),p1=point(i,1.13),q1=point(i+1,1.13);
  // Smaller inner quads limit the convergence of the grass texture.
  const a=point(i,.46),b2=point(i+1,.46);
  quad(a,b2,q,p,white,lawn,.63,.97);
  quad(center,center,b2,a,white,lawn,.37,1);
  quad(p,q,q1,p1,white,deck,.675,.71)
 }
 for(const [x,z] of [[-93,-34],[-102,-18],[-101,13],[-97,14.4],[-79.1,27],[-66.22,42.3],[-39,50]])cluster(x,z,.92,false);
 for(const [x,z,len] of [[-99.3,11.307,13.9],[-85.73,-9.81,6.108],[-63.876,40.831,8.613],[-32.85,45.422,9.46]]){
  slab(x,.192,z,len,.489,.754,.21,0x948977);
  for(let i=0;i<6;i++)box(x,.468,z+.114*(i-2.5),len-.016,.069,.1,0xa2835a);
  solid(x,z,len,.752)
 }
 finish()
}
