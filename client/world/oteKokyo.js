// Z08 皇居方面改札. The ticket windows and Natural Lawson are on the
// right when walking out of the gates. Local +Z points along this walk.
const H=Math.PI/2,W=0xffffff,graphite=0x21212a,cream=0xe9dcc6;
const lines=[['C','千代田線','Chiyoda Line','#009e73'],['T','東西線','Tozai Line','#019dcc'],['I','都営三田線','Toei Mita Line','#1761bc'],['Z','半蔵門線','Hanzomon Line','#8f78bb'],['M','丸ノ内線','Marunouchi Line','#e9544c']];
function badge(g,t,id,x,y,a){
 const [code,,,c]=lines[id];
 g.beginPath();g.arc(x,y,a*.82,0,Math.PI*2);g.fillStyle='white';g.fill();g.strokeStyle=c;g.lineWidth=a*.32;g.stroke();
 t(code,x,y+1,a,1.1*a,'#152131')
}
function displays(ink){
 // Advertisements are illustrations, not live promotions or timetables.
 const screens=ink(576,384,(g,r,t,grad)=>{
  const small=(x,y,s)=>t(s,x,y,10,142);
  r(0,0,192,384,grad(0,0,172,384,['#d89ce1','#f6baef','#f08fcf']));
  t('ま る の う ち',96,52,17,153);small(96,77,'ポイントアップ');
  t('10',81,182,150,139,'#ffe072');t('倍',151,203,40,54);
  t('キャンペーン',96,265,22,161);small(96,334,'TOKYO   •   OTEMACHI');
  r(192,0,192,384,grad(192,0,369,384,['#b6deff','#ffffff','#9cbfee']));
  t('街を歩こう',288,63,21,148,'#1c3b76');t('東京、大手町',288,94,16,146,'#1c3b76');
  for(let i=0;i<9;i++){
   const u=195+20*i,y=138+i*43%96;
   r(u,y,19,269-y,i%2?'#78ace1':'#3d74b6');
   for(let j=y+5;j<264;j+=10)r(u+3,j,13,3,'#b5e3f4')
  }
  small(288,341,'OTEMACHI   /   TOKYO');
  r(384,0,192,384,grad(384,0,555,384,['#effaff','#fff','#ffebc8']));
  r(384,64,192,97,'#f3ae56');t('COFFEE',480,114,32,168);
  r(449,210,62,91,'#5faec0');r(442,204,76,15,'#427884');
  t('CAFE',480,255,17,48);t('休憩しませんか',480,341,16,160,'#432c29')
 });
 const guide=ink(256,624,(g,r,t)=>{
  r(0,0,256,624,'#1c396f');
  t('↰',65,61,90,96);r(14,346,228,3,'#7b94b9');t('↷',191,391,83,103);
  for(let i=0;i<5;i++){
   const y=141+i*77+(i>=3?86:0);
   badge(g,t,i,42,y,30);t(lines[i][1],155,y-11,27,146);t(lines[i][2],155,y+16,15,146)
  }
 });
 const chart=ink(480,440,(g,r,t)=>{
  r(0,0,480,440,'#f4f3eb');
  for(let i=0;i<5;i++){
   const x=48+96*i,c=lines[i][3];
   r(x-43,0,86,440,'#fff');badge(g,t,i,x,32,22);t(lines[i][1],x,69,12,73,'#212536');
   r(x-27,95,6,322,c);
   for(let j=0;j<17;j++){
    const y=100+j*19;r(x-30,y,12,11,c);r(x-27,y+3,6,5,'#fff');
    r(x-8,y,22+17*j%24,4,'#3c4144');r(x-8,y+7,28,2,'#abb1b0')
   }
  }
 });
 return {screens,guide,chart}
}
function kioskMaps(ink){
 const fares=ink(640,244,(g,r,t)=>{
  r(0,0,640,244,'#f7feff');r(0,214,640,30,'#155489');
  t('東京メトロ　　きっぷ　/　Tickets',320,228,18,494);
  for(let j=0;j<5;j++){
   const y=21+j*37,c=lines[j][3];
   r(20,y,601,4,c);r(68+j*107,23,3,150,c);
   for(let i=0;i<25;i++){
    const x=22+24*i;
    r(x,y-2,8,8,c);r(x+2,y,4,4,'#fff');r(x-3,y-11,12+(i+j)%8,3,'#637078');
    r(x-3,y+8,11,3,'#93acb7')
   }
  }
  t('大手町',297,109,18,64,'#192440')
 });
 const terminal=ink(192,256,(g,r,t,grad)=>{
  r(0,0,192,256,grad(0,0,168,214,['#b2b2a6','#f8f9ee','#92958d']));
  r(13,18,166,111,'#343933');r(19,24,154,99,'#f2fcff');r(19,24,154,19,'#2d83b9');
  t('きっぷ  /  IC',96,34,10,126);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)r(27+i*36,52+j*22,31,18,['#91cadd','#7ab3ae','#ecbc76'][j]);
  r(16,146,79,24,'#535955');r(18,147,74,4,'#9effa5');r(131,139,40,48,'#64756f');
  r(141,143,19,40,'#17221d');r(27,195,102,39,'#445051');r(35,198,83,14,'#151e1d');
  t('きっぷ・おつり',78,223,11,86);t('IC',156,214,23,34,'#247585')
 });
 return {fares,terminal}
}
function ticketBank({b,p,q,solid,steel,ink},wall,start){
 const {fares,terminal}=kioskMaps(ink),z=start+2.92;
 b(wall+.12,1.49,z,.22,2.98,5.84,cream);
 b(wall+.26,1.477,z,.18,1.66,5.66,0x19264b);
 b(wall+.45,.404,z,.79,.785,5.67,0x9f875f);
 b(wall+.45,.776,z,.87,.07,5.74,W,steel);solid(wall+.44,z,.91,5.86);
 for(let i=0;i<5;i++){
  const a=z-2.23+i*1.115;
  b(wall+.85,.395,a,.021,.68,1.068,0xddd1ad);
  b(wall+.395,1.445,a,.11,1.254,1.057,i<4?0x254d96:0x366e83);
  b(wall+.557,1.138,a,.28,.666,.729,0xb1b2a8);
  // Slanted touch screen and return tray.
  const v=(y,d,u)=>[wall+d,y,a-u];
  q(v(.81,.785,-.346),v(.81,.785,.346),v(1.477,.704,.346),v(1.477,.704,-.346),W,terminal);
  b(wall+.803,.914,a+.051,.082,.047,.414,graphite);
  b(wall+.457,1.816,a,.057,.091,.397,0xffe9a2)
 }
 for(let i=0;i<2;i++){
  const a=z-1.41+i*2.82;
  b(wall+.55,2.456,a,.649,.823,2.823,0x333538);
  p(wall+.881,2.455,a,2.737,.744,H,W,fares);
  b(wall+.858,2.023,a,.086,.038,2.78,0xeefaff)
 }
 for(const d of [-1,1])b(wall+.337,1.49,z+2.94*d,.68,2.98,.172,0xb4a998)
}

function lawson({b,p,q,solid,steel,ink},wall,z){
 const goods=ink(384,384,(g,r,t,grad)=>{
  const bars=['#f5e7bd','#ad604a','#87a966','#f7eadd','#e7bc56','#f07a3d','#6caebe','#884334','#f7edd5'];
  let seed=164;
  const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  r(0,0,384,384,'#554133');
  for(let i=0;i<6;i++){
   const y=i*64;
   r(0,y,384,64,grad(0,y,0,y+64,['#645646','#f1e0bc','#ac9d89']));
   for(let j=0;j<16;j++){
    const x=24*j,h=24+R()*19,c=bars[Math.floor(R()*bars.length)];
    r(x+1,y+53-h,21,h,grad(x,0,x+22,0,['#493721',c,c,'#dbccc7']));
    r(x+4,y+57-h,14,h*.56,c);r(x+4,y+62-h,14,4,'#fff8e7');
    if(i%3===1)r(x+6,y+46-h,11,8,c);
    r(x+2,y+54,21,7,j%5?'#fff9d7':'#ffe15b');r(x+4,y+56,9,2,'#705e48')
   }
   r(0,y+62,384,2,'#50392f')
  }
 });
 const brand=ink(512,224,(g,r,t,grad)=>{
  r(0,0,512,224,grad(0,0,512,196,['#fff9e9','#fff2da','#faf0e0']));
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#55232a';
  g.font='bold 63px Georgia,serif';g.fillText('N A T U R A L',256,72,445);
  g.font='bold 99px Georgia,serif';g.fillText('LAWSON',256,151,469)
 });
 const flyer=ink(192,288,(g,r,t,grad)=>{
  r(0,0,192,288,grad(0,0,0,288,['#f8e2c6','#fff6e9','#fbe6d8']));
  t('NATURAL LAWSON',96,27,17,165,'#561c2a');t('朝のひととき',96,67,22,168,'#9e552e');
  for(let i=0;i<3;i++){
   g.beginPath();g.ellipse(71+i*23,154+(i===1?24:0),24,52,i*.3,0,Math.PI*2);
   g.fillStyle=i===1?'#cc7b37':'#ebac4f';g.fill()
  }
  r(20,238,152,2,'#b37841');t('BAKERY',96,259,17,155,'#743928')
 });
 const glass=ink(128,256,(g,r,t,grad)=>{
  r(0,0,128,256,grad(0,0,46,256,['#ecf9fa2e','#ccc7b819','#caf1de1d','#919b99e5','#9cabaeee']));
  r(0,0,128,256,grad(0,0,128,0,['#152e335e','#fff0','#fff1','#344a524f']));
  r(9,13,5,215,'#fff3')
 });
 glass.transparent=true;glass.opacity=.84;glass.depthWrite=false;
 // Optical depth behind a narrow shop line. Avoid extending into other lots.
 const front=wall+1.60,oak=0x5c3127;
 const slab=(x,y,u,d,l,w,c,m)=>b(front+x,y,z-u,d,l,w,c,m);
 const face=(x,y,u,w,l,m)=>p(front+x,y,z-u,w,l,H,W,m);
 slab(-1.55,1.46,0,.065,2.95,10.18,0xead3ae);
 solid(front-.78,z,1.62,10.24);
 for(let i=0;i<6;i++){
  const u=-4.22+1.68*i;
  slab(-1.288,1.189,u,.383,2.352,1.67,0x574739);
  face(-1.084,1.206,u,1.581,2.176,goods);
  for(let j=0;j<7;j++)slab(-1.047,.116+j*.362,u,.067,.021,1.62,0xf0ddbc);
  slab(-.95,2.352,u,.65,.081,1.674,0xfff6de);
  slab(-.86,2.52,u,.15,.047,1.49,0xfffee9)
 }
 for(const u of [-3,-1.13,.69]){
  slab(-.619,.728,u,.43,1.425,1.78,cream);
  face(-.396,.781,u,1.736,1.269,goods);
  for(let j=0;j<5;j++)slab(-.374,.141+j*.315,u,.11,.024,1.781,0xfef1d4)
 }
 slab(-.74,2.861,0,1.61,.428,10.277,0xfff6d9);
 slab(.066,2.945,0,.076,.08,10.31,oak);
 slab(.092,2.772,0,.048,.14,10.255,0xffffea);
 slab(-.75,.037,0,1.594,.062,10.13,cream);
 for(const sign of [-1,1])slab(-.784,1.334,4.66*sign,1.586,2.67,.902,0xf5e4cc);
 slab(-.723,1.36,3.97,1.479,2.684,.566,0xffedd4);
 const logoCorner=(u,y)=>[front+.027,y,z-4.387+u];
 q(logoCorner(.274,2.206),logoCorner(.274,.934),logoCorner(-.274,.934),logoCorner(-.274,2.206),W,brand);
 slab(.117,2.837,0,.094,.3,1.206,0xfff7e5);
 face(.172,2.84,0,.749,.292,brand);
 const bars=[-4.19,-3.06,-1.93,-.8,.32,1.42,3.67];
 for(const [i,u] of bars.entries()){
  slab(-.051,1.33,u,.138,2.603,.052,W,steel);
  if(i<5)face(-.059,1.33,(u+bars[i+1])*.5,bars[i+1]-u-.046,2.527,glass)
 }
 slab(-.091,1.309,3.477,.078,2.584,.416,0x946552);
 face(-.039,1.442,3.472,.368,.586,flyer);
 // Basket stack at the near corner and a free-standing bakery easel.
 for(let i=0;i<9;i++){
  slab(.267,.14+i*.066,3.985,.497,.059,.531,0x1c50a0);
  slab(.264,.166+i*.066,3.985,.512,.016,.543,0x2b73ce)
 }
 slab(.277,.87,-.294,.086,1.055,.752,oak);
 face(.329,.873,-.294,.678,.968,flyer);
 for(const s of [-1,1])slab(.271,.216,-.294+.341*s,.108,.421,.05,oak);
 solid(front+.276,z-3.985,.517,.559);
 solid(front+.285,z+.294,.126,.758)
}

function hallFinishes({ink,b,q},posts){
 // Deterministic stone joints and reflected light. Bake the narrow purple
 // pools into the finish itself so there is no transparent layer over tiles.
 function finish(upper,tail,start,extent,width){
  const junction=start===38,w=junction?896:416,d=junction?432:672;
  return ink(w,d,(g,r,t,grad)=>{
   const sx=w/width,sy=d/(extent-start);
   r(0,0,w,d,upper?'#c9c0ae':'#b7ac9a');
   for(let i=0;i<w;i+=sx*(upper?2.8:.696)){
    const h=sy*(upper?(tail?1.6:.206):.705);
    for(let j=0;j<d;j+=h){
     const c=Math.round((upper?(tail?191:169):180)+9*Math.sin(i*2+j));
     r(i,j,sx*(upper?2.8:.696)-.61,h-.72,'rgb('+c+','+(c-6)+','+(c-16)+')');
     r(i,j+h-.83,sx*(upper?2.8:.696),.66,upper?'#302a2245':'#36404a30')
    }
   }
   r(0,0,w,d,grad(0,0,w,0,['#31202460','#fff3ce60','#f3f3ff22','#3d304042','#ffffff47','#1f162345']));
   if(!upper&&junction){
    for(let j=.85;j<extent-start;j+=3.55)r(0,j*sy,w,.085*sy,'#695951bb')
   }else if(!upper){
    for(let j=.55;j<extent-start;j+=2.115)for(const i of [.76,3.546,7.722,9.812])
     r(i*sx,j*sy,sx*.685,.115*sy,'#665248')
   }
   function pool(x,z,rx,rz,colors){
    g.save();g.translate((x+3)*sx,(z-start)*sy);g.scale(rx*sx,rz*sy);
    const a=g.createRadialGradient(0,0,0,0,0,1);
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
    r(-1,-1,2,2,a);g.restore()
   }
   for(const [x,z,screen] of posts){
    if(z<start-3||z>extent+3)continue;
    pool(x,z,2.6,3.53,['#322341d1','#4e384857','#261e2800']);
    const light=screen===0?'#ff94eed1':screen===1?'#99cdffab':'#ffdca391';
    for(const side of [-1,1]){
     pool(x,z+side*.93,.85,1.78,[light,'#eedaff00']);
     pool(x+side*.83,z,1.46,1.20,[light,'#c8bdea00'])
    }
   }
   if(!tail)pool(-2.9,13,2.82,8.66,['#ffd998b8','#fff2cc00']);
   if(junction){
    for(const a of [1.2,5.6,9.7])pool(16,38+a,8.9,2.7,['#ffffeee6','#f5f4dc00']);
   }else if(upper)for(const i of [.944,3.55,7.43,10.01]){
    r((i-.722)*sx,0,1.444*sx,d,grad((i-.722)*sx,0,(i+.722)*sx,0,[tail?'#29201e00':'#fff8ea00',tail?'#45404a30':'#fff8dd87','#fff8ea00']))
   }
  })
 }
 function strip(x,y,z,w,d,c){
  q([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c)
 }
 const soffit=3.072;
 for(const [start,extent,left] of [[0,26,8.2],[26,38,9.55],[38,50.45,22.55]]){
  const tail=start>0;
  for(const upper of [false,true]){
   const y=upper?soffit:.012;
   q([-3,y,extent],[left,y,extent],[left,y,start],[-3,y,start],W,finish(upper,tail,start,extent,left+3))
  }
  if(start===38){
   for(let i=0;i<7;i++){
    const z=38.67+i*1.793;
    strip(9.77,3.054,z,25.51,.16,0x242326);
    for(let j=0;j<10;j++)strip(-1.7+j*2.54,3.044,z,.153,.136,0xffffee)
   }
   for(const x of [-2.98,22.53])b(x,3.171,44.23,.06,.22,12.4,0x9d9286);
   b(9.77,3.171,50.42,25.51,.22,.06,0x9d9286)
  }else if(tail){
   for(let i=0;i<7;i++){
    const z=26.76+i*1.741;
    strip(3.28,3.054,z,12.51,.164,0x2d2a2c);
    for(let j=0;j<9;j++){
     const x=-2.36+j*1.402;
     strip(x,3.044,z,.173,.129,0xffffee)
    }
   }
  }else{
   for(const x of [-2.04,.54,4.43,7.01])for(let j=0;j<4;j++){
    const z=3.275+j*6.47;
    b(x,3.046,z,.266,.068,6.413,0xb4b2ab);
    strip(x,3.006,z,.202,5.52,0xfffffb)
   }
   for(let i=0;i<3;i++){
    const z=5.48+8.73*i;
    strip(-.783,3.034,z,.6,.4,0x353035);
    for(let j=0;j<8;j++)strip(-.783,3.022,z-.182+j*.052,.58,.012,0x716a61)
   }
  }
 }
 for(const [z,left] of [[.018,8.2],[37.99,9.55]])b((left-3)/2,3.174,z,left+3,.218,.049,0x938977);
 b(-3,3.166,9.49,.051,.226,19,cream)
}
function routeSigns({ink,b,p}){
 const banner=ink(768,192,(g,r,t,grad)=>{
  r(0,0,768,192,grad(0,0,0,192,['#0d1c31','#26344a','#202637']));
  t('↑',39,55,69,66);
  for(let j=0;j<3;j++){
   const x=123+j*220;
   badge(g,t,j,x,56,39);t(lines[j][1],x+106,40,37,137);t(lines[j][2],x+106,79,19,135)
  }
  r(0,112,768,80,grad(0,112,0,192,['#ffe89a','#efbb38']));
  t('↑　出口　C1–14　　B　　D',385,154,51,658,'#31291a')
 });
 const returnSign=ink(640,88,(g,r,t)=>{
  r(0,0,640,88,'#1f2c42');
  t('↑',41,41,56,71);
  for(let i=0;i<2;i++){
   badge(g,t,3+i,113+273*i,43,35);t(lines[3+i][1],242+273*i,31,35,166);t(lines[3+i][2],243+273*i,65,18,162)
  }
 });
 const stop=ink(320,214,(g,r,t)=>{
  r(0,0,320,214,'#fffae6');r(0,0,320,82,'#16805b');
  t('大手町',160,31,32,234);t('Otemachi',160,63,18,176);
  r(14,120,155,77,'#ffc737');t('出口　Exit',90,101,21,140,'#181a1e');
  t('C2b',90,159,65,146,'#241b14');t('→',243,141,91,113,'#231d1c')
 });
 for(const [x,z,rise] of [[-.24,2.931,0],[.19,21.39,.12],[5.84,32.301,.03]]){
  const w=3.87,y=2.784+rise*.4;
  b(x,y,z,w+.067,.524,.147,graphite);
  p(x,y,z+.083,w,.47,0,W,returnSign);
  if(rise>.1)p(x,y,z-.083,w,.471,Math.PI,W,banner,1,78/192,0,0);
  else p(x,y,z-.083,w,.471,Math.PI,W,banner,1,110/192,0,82/192)
 }
 b(.2,1.641,35.276,1.034,.729,.054,0x98856b);
 p(.2,1.641,35.24,.985,.685,Math.PI,W,stop);
 // Last turn past the C2b column, seen as one leaves the shop behind.
 const left=ink(750,96,(g,r,t)=>{
  r(0,0,750,96,'#152238');t('←',52,44,87,92);
  for(let j=0;j<3;j++){
   const u=142+j*211;
   badge(g,t,j,u,47,36);t(lines[j][1],u+101,32,32,122);t(lines[j][2],u+101,69,17,127)
  }
 });
 b(-.32,2.784,30.81,4.43,.595,.154,graphite);
 p(-.32,2.784,30.725,4.35,.534,Math.PI,W,left);
 p(-.32,2.784,30.895,4.35,.534,0,W,returnSign);
 // The sight line turns south across the square. On the approach keep
 // the outgoing and return directions on opposite faces of both signs.
 for(const [x,z] of [[10.36,42.13],[19.64,47.76]]){
  b(x,2.787,z,.147,.526,4.11,graphite);
  p(x-.083,2.787,z,4.045,.477,-H,W,banner,1,110/192,0,82/192);
  p(x+.083,2.787,z,4.045,.477,H,W,returnSign)
 }
}

export function drawKokyo({tools,ink,flat,steel,h,originX,originZ,yaw}){
 const k=tools('半蔵門線 皇居方面改札から千代田線方面',originX,originZ,yaw);
 const {solid}=k;
 const b=(x,y,z,w,l,d,c,m=flat)=>k.box(x,h+y,z,w,l,d,c,m);
 const p=(x,y,z,w,l,a,c,m=flat,...uv)=>k.panel(x,h+y,z,w,l,a,c,m,...uv);
 const at=([x,y,z])=>[x,h+y,z];
 const q=(A,B,C,D,c,m=flat)=>k.quad(at(A),at(B),at(C),at(D),c,m);
 const util={ink,b,p,q,solid,steel};
 const {screens,guide,chart}=displays(ink);
 const posts=[[2.77,5.46,0],[2.77,10.99,0],[2.77,16.52,0],[2.77,22.05,1],[.2,36,-1],[8.23,34.05,2],
  [.2,40.04,1],[.2,46.15,2],[5.58,46.15,1],[11.34,46.15,2],[11.34,39.14,1],[17.26,39.14,2],[17.26,43.56,1]];
 hallFinishes(util,posts);
 const sideMetal=ink(192,320,(g,r,t,grad)=>{
  r(0,0,192,320,grad(0,0,192,0,['#19191b','#28272b','#323037','#242128','#151419']));
  r(0,0,192,320,grad(0,0,0,320,['#05030850','#2421330e','#a18a9615','#00000066']));
  r(3,1,1,319,'#666262');r(188,1,2,319,'#0e0d0d')
 });
 for(const [x,z,screen] of posts){
  b(x,1.571,z,1.348,3.068,1.345,W,sideMetal);
  b(x,.076,z,1.361,.141,1.358,0x9d938c,steel);
  solid(x,z,1.36,1.36);
  if(screen<0)continue;
  for(const a of [0,H,Math.PI,-H]){
   const pane=(d,w,l,c,m,...uv)=>p(x+Math.sin(a)*d,1.581,z+Math.cos(a)*d,w,l,a,c,m,...uv);
   pane(.686,1.085,2.092,0x131218);
   pane(.694,1.008,2.005,W,screens,1/3,1,screen/3,0)
  }
 }
 // Flank of the corridor: the station walls are supplied by railHall.
 const blackWall=ink(320,320,(g,r,t,grad)=>{
  r(0,0,320,320,grad(0,0,0,320,['#454645','#252936','#161624','#37313b','#1b1923']));
  for(let i=0;i<4;i++){r(i*80,0,1,320,'#090912');r(i*80+1,0,1,320,'#545355')}
  r(0,13,320,47,'#63747a');r(0,60,320,7,'#101318');r(0,301,320,19,'#1a191c')
 });
 for(const [x,z,w] of [[8.155,13,26],[9.505,32,12]]){
  p(x,1.553,z,w,3.103,-H,W,blackWall,w/4);
  for(let j=-1;j<=1;j++){
   const a=z+j*w/3;
   if(a>18&&a<27)continue;
   b(x-.048,1.603,a,.083,1.412,1.137,graphite);
   p(x-.097,1.603,a,1.037,1.318,-H,W,screens,1/3,1,(j+1)/3,0)
  }
 }
 b(8.091,1.594,23.127,.095,2.32,2.71,graphite);
 p(8.032,1.594,23.127,2.606,2.204,-H,W,chart);
 // The ticket and shop recesses share a flush front. Both remain visual
 // only; no thin slit behind the kiosks should admit the camera.
 solid(-5.402,9.5,4.802,19);
 b(-4.36,1.536,3.906,1.096,3.048,7.811,0x918873);
 ticketBank(util,-3.849,.903);
 for(const z of [.38,7.337,18.553])b(-3.657,1.536,z,1.302,3.069,z===7.337?.996:.923,0xd5c7b1);
 lawson(util,-4.6,12.962);
 for(let i=0;i<16;i++){
  const z=19.594+i*1.186;
  if(originX-z-.6< -211)break; // public C2 corridor beyond the guide column
  b(-2.986,1.535,z,.047,3.069,1.173,i%3?0x938977:0xa9a192)
 }
 // Stone return with a route guide mounted perpendicular to the walk.
 b(2.845,1.551,25.12,1.032,3.058,1.483,cream);
 for(let j=0;j<3;j++)b(2.845,.144+j*1.05,25.12,1.051,.059,1.506,0x8d8272);
 p(2.845,1.52,24.352,.728,1.835,Math.PI,W,guide);
 solid(2.845,25.12,1.049,1.512);
 routeSigns(util);
 k.finish()
}
