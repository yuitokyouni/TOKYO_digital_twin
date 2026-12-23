// North elevation seen from Marunouchi 3rd Street. The viewer is facing
// south, so the car park is east (positive X) of the glazed lobby.
const {PI}=Math,white=0xffffff,iron=0x172431;
function painter(g){
 function grad(y,h,...stops){
  const t=g.createLinearGradient(0,y,0,y+h);
  stops.forEach((c,i)=>t.addColorStop(i/(stops.length-1),c));return t
 }
 function text(s,x,y,px,c,w,font='sans-serif',weight='600'){
  g.font=weight+' '+px+'px '+font;g.fillStyle=c;g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y,w)
 }
 function poly(c,...p){
  g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()
 }
 return {grad,text,poly}
}

// The first sloped bay is built in 3D. Grade cannot be cut out of the
// district pavement, so the descending section recedes into a perspective
// backdrop at the far end of the bay.
function tunnel({box,panel,quad,surface,opal},cx,north){
 const lip=north-.96,back=north+4.87,D=back-lip,Z=(back+lip)/2;
 const pit=surface('village-down',1024,448,(g,w,h,r)=>{
  const {grad,poly}=painter(g);
  r(0,0,w,h,grad(0,h,'#242323','#17161a','#0a0b0f'));
  for(const s of [-1,1]){
   const x=s>0?w:0,inner=512+134*s;
   poly(grad(0,h,'#443b35','#372b26','#141213'),x,0,inner,277,inner,409,x,h);
   poly('#0f1014',x,357,inner,398,inner,409,x,h);
   poly('#867258',x,356,inner,393,inner,399,x,367);
   for(let j=1;j<10;j++){
    const t=1/(1+j*.28);
    r(512+512*s*t,381-381*t,t*2,384*t,'#111013af')
   }
  }
  poly(grad(350,99,'#111116','#231e21','#323136'),0,394,385,398,640,398,w,394,w,h,0,h);
  for(let i=0;i<13;i++){
   const t=1/(1+i*.21),y=400-370*t;
   for(const off of [-350,-117,117,350]){
    const x=512+off*t,rad=39*t;
    const glow=g.createRadialGradient(x,y,0,x,y,rad);
    glow.addColorStop(0,'#ffba5a68');glow.addColorStop(1,'#ffad4700');
    r(x-rad,y-rad,2*rad,2*rad,glow);
    r(x-15*t,y-3*t,30*t,6*t,'#f9cc85');r(x-10*t,y-1*t,20*t,2*t,'#fffdeb')
   }
  }
  for(const s of [-1,1]){
   r(514+s*39,391,13,3,'#b6331e');r(514+s*19,369,3,8,'#eff0a9');
   poly('#b19d6a',512+118*s,h,512+78*s,402,512+83*s,402,512+128*s,h)
  }
 });
 const sign=surface('village-garage-sign',1024,64,(g,w,h,r)=>{
  const {text}=painter(g);
  r(0,0,w,h,'#222830');r(0,h-5,w,4,'#121719');
  r(57,7,47,47,'#1e5a85');text('P',81,32,38,'white',34);
  text('地下駐車場 入口',256,33,31,'#f3f1e9',260);
  text('↓    IN',925,34,32,'#b6ecd2',130)
 });
 const ground=surface('garage-deck',256,256,(g,w,h,r,R)=>{
  const {grad}=painter(g);r(0,0,w,h,grad(0,h,'#333235','#434040','#505054'));
  for(let i=0;i<2000;i++)r(R()*w,R()*h,2,1,'#0000003b');
  for(let i=0;i<7;i++)r(0,14+36*i,w,1,'#1e211f');
  for(let x of [11,242])r(x,0,2,h,'#bcb39e')
 });
 panel(cx,1.964,back,8.45,3.622,PI,white,pit);
 panel(cx,3.78,lip-.045,8.27,.416,PI,white,sign);
 box(cx,3.78,lip+.18,8.32,.45,.42,0x232633);
 box(cx,3.762,Z,8.48,.165,D,0x3f3e40);
 quad([cx-4.18,.289,back],[cx+4.18,.289,back],[cx+4.18,.338,lip],[cx-4.18,.338,lip],white,ground);
 for(const s of [-1,1]){
  box(cx+s*4.24,1.98,Z,.22,3.63,D,0x837368);
  box(cx+s*4.08,.341,Z,.22,.298,D,0x49444a);
  box(cx+s*4.08,.50,Z,.223,.026,D,0xdbc995);
  for(let k=0;k<5;k++)box(cx+s*4.125,1.98,lip+.65+k*1.144,.016,3.46,.023,0x3c3231)
 }
 for(const z of [lip+.8,lip+2.74,lip+4.66]){
  for(const x of [-2.88,-.96,.96,2.88]){
   box(cx+x,3.65,z,.37,.073,.28,0x29262a);
   box(cx+x,3.603,z,.303,.031,.218,0xffdf9f,opal)
  }
 }
 for(let i=0;i<7;i++)box(cx,.342,lip+i*.042,8.25,.022,.021,0x1c2026);
}

function windows(surface){
 // Individual window displays are painted as a deep layer and a separate
 // pane, behind projecting mullions. The shop sequence follows the reference.
 return surface('village-display',2048,384,(g,w,h,r,R)=>{
  const {grad,text,poly}=painter(g);
  for(let j=0;j<4;j++){
   g.save();g.translate(512*j,0);g.beginPath();g.rect(0,0,512,384);g.clip();
   const club=j===0,hub=j===1;
   r(0,0,512,h,grad(0,h,club?'#161c22':'#614831',club?'#3a3034':'#cf995f',club?'#312e32':'#946041','#5d4942'));
   r(0,347,512,37,grad(347,37,'#5c4d44','#b19a7e'));
   poly('#261f2390',0,0,64,33,64,339,0,383);
   for(let i=0;i<7;i++){
    const x=28+76*i,y=10+R()*13;
    r(x,y,11,6,'#fffde0');const halo=g.createRadialGradient(x,y,0,x,y,68);
    halo.addColorStop(0,'#ffd49472');halo.addColorStop(1,'#ffbc5400');r(x-68,y-68,136,136,halo)
   }
   if(club||j===3){
    r(53,32,143,311,club?'#922530':'#dfbd8f');
    r(62,318,136,24,'#e3dace');
    const palette=['#711b25','#efede1','#a52129','#364862','#d6d9dc','#273848','#e2ded3'];
    function polo(x,y,d,c){
     g.save();g.translate(x,y);g.scale(d,d);
     poly(c,-18,-43,-48,-33,-62,9,-37,18,-34,5,-34,64,34,64,34,5,37,18,62,9,48,-33,18,-43,0,-32);
     poly('#ffffff5e',-19,-43,0,-32,-9,-18,-22,-34);
     poly('#14191d6e',19,-43,0,-32,10,-18,22,-34);
     r(-1,-30,2,22,'#111a2060');r(16,-10,9,3,'#eae8cd');
     poly('#0f193029',26,-12,32,-17,32,57,22,64);
     g.restore()
    }
    polo(125,138,.87,'#ece9e1');polo(127,241,.71,'#192631');
    r(211,193,292,4,'#b4ada4');r(220,190,5,151,'#29292c');r(487,190,5,151,'#29292c');
    for(let k=0;k<21;k++){
     const x=226+k*13;
     r(x,198,2,16,'#cfb590');
     poly(palette[(R()*7)|0],x,210,x+7,210,x+19,295,x-3,306,x-7,230);
     r(x+2,214,4,84,'#11121a45')
    }
    if(club)text('SALE',358,116,65,'#ee292c',209,'serif');
   }else{
    for(let i=0;i<4;i++){
     const x=15+i*124;
     r(x,52,121,281,'#513525');
     for(let k=0;k<6;k++){
      const y=55+k*46;
      r(x+5,y,111,40,grad(y,40,'#feca76','#926039','#553821'));
      r(x+5,y,111,2,'#ffdb8c');
      for(let u=x+8;u<x+103;){
       const a=4+R()*7,b=17+R()*16;
       r(u,y+40-b,a,b,['#e3ccaa','#94604a','#342b28','#ae614a','#f4e5c1','#6d8981'][R()*6|0]);
       r(u,y+43-b,a,2,'#f8ddaf85');u+=a+1+R()*4
      }
     }
    }
    r(70,244,380,14,'#c9a474');
    for(const x of [85,413])r(x,258,7,88,'#282427');
    for(const x of [133,253,371]){
     r(x-32,234,64,53,'#373635');r(x-32,285,64,6,'#8c765a');
     for(const s of [-26,23])r(x+s,291,5,55,'#3d3127')
    }
    if(hub){
     r(22,24,130,152,'#e2d8bf');
     text('Startup',87,75,25,'#253833',104);text('Hub Tokyo',87,103,19,'#253833',104);
     text('MARUNOUCHI',87,132,12,'#6b604a',98);
     r(0,250,512,58,'#426257d4');text('Startup Hub Tokyo',287,280,21,'#dcdac9',220)
    }
   }
   r(0,0,512,h,grad(0,h,'#09131feb','#293f5626','#25374839','#2437446f'));
   for(let i=0;i<8;i++){const x=R()*485;r(x,0,2+R()*19,h,'#e3edff0e')}
   poly('#819bb621',0,0,428,0,381,121,0,187);
   g.restore()
  }
 })
}

function fascia(surface){
 return surface('village-fascia',1024,512,(g,w,h,r)=>{
  const {text,poly,grad}=painter(g);
  for(let i=0;i<4;i++){
   const y=i*128;
   r(0,y,w,128,i===1?'#e2e1d9':grad(y,128,'#0d1723','#233042','#111c26'))
  }
  text('Callaway',512,48,67,'#f6f5ef',400,'Georgia,serif');
  poly('#eeeef1',468,76,512,100,556,76,524,117,500,117);
  text('TOKYO創業ステーション',512,205,56,'#1d292e',818);
  poly('#172f36',478,166,512,135,546,166,533,166,512,149,491,166);
  r(505,153,14,20,'#223f36');
  text('M C S',201,322,61,'#ede5d8',303,'serif');
  text('ALBION',549,298,33,'#e7e1da',229,'serif');
  text('DECORTÉ',549,345,33,'#e7e1da',229,'serif');
  r(799,256,225,128,'#a33436');text('薬',910,323,95,'#f3ece2',136);
  text('C O S M E T I C S      &      D R U G S T O R E',512,451,42,'#fff2ce',940,'serif')
 })
}
function reflection(surface){
 return surface('village-north-reflections',768,512,(g,w,h,r,R)=>{
  const {grad,poly}=painter(g);
  r(0,0,w,h,grad(0,h,'#39567a','#6e9dc8','#a6c3d3','#283c53'));
  for(let j=0;j<4;j++){
   const x=j*193,p=92+R()*165;
   r(x,p,191,415,['#3b4959','#3b4f65','#687584','#484e54'][j]);
   for(let k=0;k<10;k++)for(let i=0;i<7;i++){
    r(x+i*27+3,p+k*37+6,21,27,R()>.46?'#192d48a9':'#11233d5e');
    r(x+i*27+3,p+k*37+7,21,2,'#adc7d279')
   }
  }
  poly('#3e537541',0,92,w,197,w,500,0,h);
  for(let j=0;j<6;j++){
   const x=j*128;
   for(let k=0;k<4;k++){
    const y=k*128;r(x,y,128,128,R()>.5?'#233b5f1d':'#aac9ec12');
    r(x,y,128,23,'#081a3055');r(x,y,128,4,'#061727cc');r(x,y+4,128,2,'#cbd0d043');
    if(R()>.56)r(x+6,y+18,71,2,'#fff8cd82')
   }
   r(x,0,4,h,'#101d30');r(x+4,0,2,h,'#b9c5cf5c')
  }
 })
}

export function villageFront(tools, {west,east,north,laneX}){
 const {box,panel,lathe,opal,surface}=tools;
 const lettering=fascia(surface),display=windows(surface),glass=reflection(surface);
 const granite=surface('village-limestone',128,256,(g,w,h,r,R)=>{
   r(0,0,w,h,'#c5c8cc');r(0,0,w,2,'#727b89');r(0,2,w,2,'#dddfe6');
   r(0,h*.5,w,2,'#697284');r(0,h*.5+2,w,1,'#d4d7dc');
   for(let i=0;i<5400;i++)r(R()*w,R()*h,R()*2,1,R()>.56?'#07152618':'#ffffff30')
 },true);
 const face=(x,y,d,w,h,m,c=white,u=1,v=1,a=0,b=0)=>panel(x,y,north-d,w,h,PI,c,m,u,v,a,b);
 const sign=(x,y,d,w,h,i)=>face(x,y,d,w,h,lettering,white,.995,.238,.0025,.756-i*.25);
 const pane=surface('village-store-reflections',256,128,(g,w,h,r)=>{
   const {poly,grad}=painter(g);r(0,0,w,h,grad(0,h,'#263653','#8799a6','#344356'));
   poly('#f0eae03b',0,25,w,0,w,15,0,40);
   for(let i=0;i<3;i++){r(85*i+1,0,4,h,'#111d31');r(85*i+5,0,2,h,'#fffbfa82')}
 });
 pane.name='Lobbies';pane.transparent=true;pane.depthWrite=false;pane.opacity=.26;
 const pier=(x,y,height,dz,width,depth)=>box(x,y,north+dz,width,height,depth,white,granite,1.1,2.5);
 const cx=laneX+21;
 // Structural bay rhythm shared by both floors of the retail podium.
 const limits=[west,-35.8,-28.8,-21.8,-14.8,-7.8,-.8,6.2,13.2,20.2,27.2,34.2,east];
 for(let i=0;i<limits.length;i++){
  const u=limits[i];
  pier(u,17.99,25.92,.44,1,2.61);
  if(i!==9&&i!==10)pier(u,2.61,4.95,-.323,1,1.106);
  if(!i)continue;
  const v=limits[i-1],x=(u+v)/2,width=u-v-.92;
  const entry=i===7,base=entry?15.75:5.04,H=30.95-base;
  face(x,base+H/2,.505,width,H,glass,white,.493,H/15.68,i%2?.004:.504,0);
  for(let s of [-1,1])box(x+s*width/6,base+H/2,north-.56,.054,H,.082,iron);
  for(let y=base;y<30.94;y+=1.945)box(x,y,north-.553,width,.064,.082,iron);
  if(entry)continue;
  box(x,5.25,north-.612,width,.44,.3,white,granite,1.2,2.5);
  if(i===10){
   sign(x,9.95,.615,width,1.37,2);
   sign(x,10.97,.615,width,.65,3)
  }
  if(i===10)continue;
  const a=i===11?cx+4.94:v+.48,b=i===9?cx-4.94:u-.48;
  const sx=(a+b)*.5,span=b-a,style=i===8||i===9?0:i===6?1:i>10||i===4?3:2;
  if(i===9)face(sx,1.989,.41,span,3.52,display,0xc1ccdc,-.248,1,.999,0);
  else face(sx,1.989,.41,span,3.52,display,white,.248,1,style*.25+.001,0);
  face(sx,4.39,.421,span,1.36,glass,0x676c7b,.503,.22,.01,.15);
  if(style===0||style===1)sign(sx,4.38,.63,span,1.16,style);
  for(let k=0;k<=3;k++){
   box(a+k*span/3,2,north-.61,.076,3.54,.085,iron)
  }
  face(sx,2,.585,span,3.56,pane);
  for(const y of [.25,3.77,4.99])box(sx,y,north-.61,span,.108,.148,iron);
  if(style===0){
   box(sx,2,north-.68,.058,3.55,.096,iron);
   for(const side of [-1,1])box(sx+side*.11,1.355,north-.746,.032,.817,.042,0xbfc2bf)
  }
 }
 // The high glass entrance is set behind the line of the stone-clad piers.
 for(let s of [-1,1]){
  pier(laneX+s*3.5,7.99,15.62,.71,1,1.973);
  box(laneX+s*2.949,7.93,north+1.132,.104,15.54,.12,iron)
 }
 box(laneX,15.64,north+.47,6.02,.23,2.23,iron);
 const lobby=surface('village-high-window',256,384,(g,w,h,r)=>{
  const {grad,poly}=painter(g);
  r(0,0,w,h,grad(0,h,'#131d2a','#726154','#a77c57','#384153','#233442'));
  for(let k=0;k<3;k++){
   const y=k*128;
   poly('#d39856a1',0,y+8,165,y+56,165,y+96,0,y+92);
   r(0,y+95,w,26,'#756b64');r(0,y+92,w,3,'#c1af8b');
   for(let i=0;i<4;i++)r(18+i*36,y+28+i*9,10,3,'#fff3c3')
  }
  r(164,0,92,h,'#17273986');r(175,0,2,h,'#d1e0dc64')
 });
 face(laneX,10.35,-1.17,5.93,10.68,lobby);
 face(laneX,10.35,-1.12,5.92,10.66,pane);
 for(let t=0;t<=6;t++)box(laneX,5.055+1.754*t,north+1.06,5.92,.096,.117,iron);
 box(laneX,10.35,north+1.044,.071,10.59,.11,iron);
 // Stone-framed parking portal, with threshold studs and stainless guards.
 tunnel(tools,cx,north);
 for(let s of [-1,1]){
  pier(cx+s*4.68,2.24,4.28,-.395,1,1.18);
  box(cx+s*4.174,2.145,north-.71,.105,3.97,.54,0x454a54);
  for(let j=0;j<2;j++){
   const x=cx+s*(4.28+j*.51);
   lathe(x,north-1.64,[[.135,.13],[.205,.13,0x555e63],[.234,.109,0xabb6bc],[.85,.109,0xccd1ce],[.89,.106,0xc34132],[.968,.108,0xa2b1bc],[.98,.003,0xeff3f0]],12)
  }
 }
 box(cx,4.58,north-.416,9.97,.982,1.141,white,granite,1.1,2.5);
 box(cx,4.04,north-.717,8.32,.109,.541,0x3a404c);
 box(cx,.258,north-.96,8.29,.171,.068,0x39383a);
 for(let j=-2;j<=2;j++)box(cx+j*1.53,3.977,north-.73,.168,.038,.155,white,opal);

}
