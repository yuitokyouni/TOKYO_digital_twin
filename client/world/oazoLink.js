// Tokyo Station, north unpaid gallery → Marunouchi oazo.
// Sketch, not a surveyed floor plan. See docs/oazo-link.md for the views
// of the lift, shops, light tracks and directory that informed this scene.
import {paint} from './oazoCourt.js';
import {northTies} from '../sim/northPlan.js';
import {oazoStationZ} from './oazoLayout.js';
const {PI,abs,sin,cos}=Math,H=PI/2,W=0xffffff;
const [east,seam]=northTies.oazo,door=seam-oazoStationZ;
const steel=0x827f77,bronze=0x463e39,teal=0x449493;
const sides=[-1,1];

function shadow(light){
 const m=paint(128,128,(g,r)=>{
  const a=g.createRadialGradient(64,64,0,64,64,63);
  a.addColorStop(0,light?'#fff7d39c':'#241911a0');
  a.addColorStop(.5,light?'#fff0cd48':'#2117113d');
  a.addColorStop(1,light?'#ffefc400':'#21171100');
  r(0,0,128,128,a)
 });
 m.transparent=true;m.depthWrite=false;m.opacity=.88;
 return m
}
function mineral(floor){
 return paint(768,768,(g,r,t,R)=>{
  r(0,0,768,768,'#706964');
  const w=floor?96:256,h=floor?96:128;
  for(let i=0;i<768;i+=w)for(let j=0;j<768;j+=h){
   const l=(floor?115:148)+R()*(floor?25:10)|0;
   r(i+1,j+1,w-1.2,h-1.2,'rgb('+[l+5,l,l-7]+')');
   r(i+1,j+1,w-1,.85,'#fff5de69')
  }
  for(let i=0;i<48000;i++)r(R()*768,R()*768,1+R()*2,2,R()<.55?'#3b33301e':'#fffbe234');
  if(!floor){
   const a=g.createLinearGradient(0,0,0,768);
   for(const [v,c] of [[0,'#18130fbb'],[.06,'#1b171544'],[.33,'#fff3d41c'],[.83,'#7b6f620b'],[1,'#29221e75']])a.addColorStop(v,c);
   r(0,0,768,768,a);
   for(const x of [192,576]){
    const b=g.createRadialGradient(x,122,0,x,122,204);
    b.addColorStop(0,'#fff8dac1');b.addColorStop(1,'#ffedc100');
    r(x-192,0,384,340,b)
   }
  }
 })
}
function lid(){
 return paint(512,512,(g,r)=>{
  const a=g.createLinearGradient(0,0,512,0);
  for(const [v,c] of [[0,'#b0aca4'],[.37,'#c4bfb8'],[.76,'#d8d2c8'],[1,'#b0aca4']])a.addColorStop(v,c);
  r(0,0,512,512,a);
  for(let i=0;i<4;i++){
   r(i*128,0,1.4,512,'#77736c');r(0,i*128,512,1.5,'#67635e')
  }
  for(let i=0;i<11;i++)r(183,55+i*3,70,1.5,'#777068')
 })
}
// Custom district posters. Neither photos nor advertising art are embedded.
function exhibits(){
 return paint(2048,512,(g,r,t,R)=>{
  for(let i=0;i<4;i++){
   const x=i*512;
   const [bg,ink,jp,en]=[
    ['#a3293b','#fffaf1','丸の内へ。','MARUNOUCHI    TOKYO'],
    ['#225459','#f6ecca','本と、街と。','BOOKS  /  MARUNOUCHI'],
    ['#e6dbc4','#382a27','東京駅　丸の内','TOKYO STATION'],
    ['#293e5d','#fff7d2','街の灯り','TOKYO   AFTER   DARK']
   ][i];
   r(x,0,512,512,bg);r(x+21,24,470,2,ink);
   t(en,x+256,57,20,425,ink);t(jp,x+256,137,52,421,ink);
   if(i===2||i===0){
    // Three domes and the red-brick facade.
    const wall=i?'#aa604b':'#d06060',sky=i?'#89acbc':'#a3293b';
    r(x+23,199,466,215,sky);
    r(x+23,307,466,103,wall);
    for(const cx of [100,256,412]){
     r(x+cx-42,285,84,125,wall);
     g.fillStyle=i?'#495863':'#f3d4ac';
     g.beginPath();g.arc(x+cx,283,41,PI,2*PI);g.fill();
     r(x+cx-40,279,80,7,ink);r(x+cx-8,222,16,25,ink);r(x+cx-1,209,2,26,ink);
     for(let k=-1;k<=1;k++)r(x+cx+20*k-4,296,9,17,ink)
    }
    for(let row=0;row<3;row++)for(let k=0;k<22;k++){
     r(x+32+k*21,328+row*27,13,21,'#f3cfb5');r(x+34+k*21,331+row*27,9,17,'#443439')
    }
    r(x+22,410,468,6,ink)
   }else if(i===1){
    for(let j=0;j<9;j++){
     const a=x+60+44*j,y=210+R()*53;
     r(a,y,39,397-y,['#e5b664','#a34737','#e4dcc6','#528d86'][j%4]);
     for(const p of [y+17,y+22,377])r(a+5,p,29,3,'#fff5d7')
    }
    r(x+37,399,438,6,ink)
   }else{
    for(let j=0;j<13;j++){
     const a=x+22+j*36,b=211+R()*104;
     r(a,b,36,410-b,j%2?'#172540':'#1e314a');
     for(let l=b+8;l<398;l+=14)for(let k=0;k<3;k++)if(R()<.58)r(a+5+k*10,l,5,8,R()<.7?'#ffdf98':'#cddee1')
    }
   }
   r(x+21,457,470,2,ink);t('MARUNOUCHI   •   OAZO',x+256,482,16,370,ink)
  }
 })
}
// One texture for the glass-fronted shops. The window frames and cases
// stand forward of the shelves, so they parallax when walking past.
function shelves(){
 return paint(1024,512,(g,r,t,R)=>{
  r(0,0,1024,512,'#7c5942');r(0,0,1024,121,'#fee8ba');
  const palette=['#933845','#f6be5c','#f3ede2','#e4b88a','#90c8b9','#3f6178','#f5d99a'];
  for(let j=0;j<4;j++){
   const y=176+95*j;
   for(let i=0;i<40;i++){
    const x=i*25.6,h=39+R()*34;
    r(x+1,y-h,24,h,palette[7*R()|0]);r(x+4,y-h+8,17,11,'#fff3d3');
    r(x+6,y-h+24,13,3,'#3f2e25');r(x+3,y-h,2,h,'#fffded5c')
   }
   r(0,y,1024,22,'#533729');r(0,y+17,1024,5,'#ffda8d');
   for(let i=0;i<8;i++)r(i*128+22,y+3,51,11,'#f6f0d5')
  }
  for(let i=0;i<4;i++){
   r(i*256+3,0,13,512,'#493932');
   r(i*256+68,25,138,44,'#8d4232');
   t(['TOKYO','SWEETS','GIFT','MARUNOUCHI'][i],i*256+137,47,17,125,'#ffecc7')
  }
 })
}
const destinations={
 jr:['JR','丸の内地下北口','JR Lines   North Underground Gate','#298056'],
 metro:['M','丸ノ内線','Marunouchi Line','#cb3040'],
 m12:['M12','丸の内北口 地上','Marunouchi North Exit','#ffd248'],
 oazo:['oazo','丸の内オアゾ','Marunouchi oazo','#337e82'],
 hotel:['oazo','丸ノ内ホテル・丸善','Marunouchi Hotel  /  Maruzen','#337e82'],
 station:['JR','東京駅','Tokyo Station','#298056'],
 shin:['M9','新丸ビル','Shin-Marunouchi Building','#ffd248']
};
function wayfinding(parts){
 return paint(650*parts.length,128,(g,r,t)=>{
  r(0,0,650*parts.length,128,'#292929');
  parts.forEach(([id,arrow],i)=>{
   const [mark,jp,en,color]=destinations[id],x=650*i;
   r(x+1,9,2,110,'#88847c');
   t(arrow,x+56,64,87,90,'#fffff5');
   if(id==='metro'){
    g.fillStyle=color;g.beginPath();g.arc(x+159,64,47,0,PI*2);g.fill();
    g.fillStyle='white';g.beginPath();g.arc(x+159,64,32,0,PI*2);g.fill()
   }else r(x+103,21,110,86,color);
   t(mark,x+158,65,mark.length>2?36:48,101,id==='metro'||color==='#ffd248'?'#2b2722':'#fffdf2');
   t(jp,x+424,43,44,381,'#fffef8');t(en,x+424,92,25,378,'#e5e4dc')
  })
 })
}
export function linkMaterials(){
 const signs=new Map();
 return {
  floor:mineral(true),wall:mineral(false),ceiling:lid(),ad:exhibits(),case:shelves(),
  glow:shadow(true),shade:shadow(false),
  sign(parts){
   const id=parts.join('|');
   if(!signs.has(id))signs.set(id,wayfinding(parts));
   return signs.get(id)
  }
 }
}

// Local x=0 follows the central aisle. Positive z points back towards JR.
// Both rooms draw the same geometry across the threshold; only the owner
// records obstacles. In particular, there is no end wall at the scene cut.
function fittings(k,plain,m,station){
 const ox=station?east:0,oz=station?door:0;
 const box=(x,y,z,w,h,d,c,mat=plain,...uv)=>k.box(x+ox,y,z+oz,w,h,d,c,mat,...uv);
 const panel=(x,y,z,...p)=>k.panel(x+ox,y,z+oz,...p);
 function solid(x,z,w,d){
  if((z>=oazoStationZ)===station)k.solid(x+ox,z+oz,w,d)
 }
 function plane(x,y,z,w,d,c,mat=plain,u=1,v=1,u0=0,v0=0){
  const a=ox+x-w/2,b=a+w,p=oz+z-d/2,q=p+d;
  k.quad([a,y,q],[b,y,q],[b,y,p],[a,y,p],c,mat,u,v,u0,v0)
 }
 const wash=(x,z,w,d,light=true)=>plane(x,light?.008:.009,z,w,d,W,light?m.glow:m.shade);
 function board(x,z,a,front,back){
  const w=front.length===2?4.37:2.61,b=.49,y=2.75,s=sin(a),c=cos(a);
  box(x,y,z,abs(c*w)+abs(s*.16),b,abs(s*w)+abs(c*.16),0x171716);
  for(const i of sides){
   panel(x+i*.083*s,y,z+i*.083*c,w-.046,b-.028,a+(i<0?PI:0),W,m.sign(i===1?front:back));
   box(x+i*w*.37*c,3.17,z-i*w*.37*s,.03,.35,.03,bronze)
  }
 }
 function ad(x,z,a,index,w=2,h=1.43){
  const s=sin(a),c=cos(a);
  box(x,1.58,z,abs(c*w)+abs(s*.106),h,abs(s*w)+abs(c*.106),bronze);
  panel(x+s*.056,1.58,z+c*.056,w-.05,h-.05,a,0xfef9e8,plain);
  panel(x+s*.061,1.58,z+c*.061,w-.117,h-.117,a,W,m.ad,.249,1,index*.25+.0005,0);
  wash(x+s*.65,z+c*.65,abs(c*w*1.6)+abs(s*2.15),abs(s*w*1.6)+abs(c*2.15))
 }
 function pier(x,z,i){
  box(x,1.67,z,1.21,3.34,1.21,0xeadfce,m.wall,2.45,3.34);
  box(x,.1,z,1.24,.2,1.24,bronze);
  box(x,3.2,z,1.29,.27,1.29,steel);
  box(x,3.08,z,1.3,.02,1.3,0xffefbb);
  wash(x,z,4.5,4.5,false);
  ad(x+.655,z,H,i,1.01,1.48);
  ad(x-.655,z,-H,(i+2)%4,1.01,1.48);
  solid(x,z,1.44,1.26)
 }
 // Aluminium channels inset in the soffit, with a strip lamp on one
 // side and paired round downlights on the other.
 function track(x,z,w,turn=false){
  const rect=(a,b,d,c,y=3.32)=>plane(x+(turn?0:a),y,z+(turn?a:0),turn?d:b,turn?b:d,c);
  rect(0,w,.08,0x574f49);rect(w*.29,1.52,.078,0x1d1e1b,3.318);
  rect(-w*.31,2.12,.115,0xfffef5,3.314);
  for(const n of [.06,.36]){
   const u=x+(turn?0:w*.23+n),v=z+(turn?w*.23+n:0)+.25;
   const p=a=>[u+ox+.078*cos(a),3.311,v+oz+.078*sin(a)];
   for(let j=0;j<4;j++)k.quad(p(0),p((2*j+1)*PI/5),p((2*j+2)*PI/5),p((2*j+3)*PI/5),0xfffce5,plain)
  }
  wash(x+(turn?0:-w*.29),z+(turn?-w*.29:0),turn?3.7:6,turn?6:3.7);
  wash(x+(turn?0:w*.28),z+(turn?w*.28:0),turn?3.4:4,turn?4:3.4)
 }
 function display(x,z,side,w){
  // Recess the windows inside the boundary, protecting the through path.
  const a=-side*H;
  panel(x-.035*side,1.52,z,w,2.92,a,W,m.case,Math.max(1,Math.round(w/5)));
  for(const s of sides)box(x-.286*side,1.5,z+s*w/2,.58,3,.17,bronze);
  box(x-.306*side,2.94,z,.61,.28,w,bronze);
  box(x-.62*side,2.82,z,.035,.061,w,0xffecbd);
  box(x-.27*side,.18,z,.52,.36,w,0x72513d);
  panel(x-.377*side,.82,z,w,.96,a,0xffe0b8,m.case,w/3.6,.72);
  for(let i=0;i<=4;i++){
   box(x-.473*side,.38+i*.235,z,.29,.032,w,bronze);
   box(x-.54*side,.406+i*.235,z,.102,.018,w,0xffdb98)
  }
  for(let i=0;i<5;i++)box(x-.544*side,1.45,z+w*(i/5-.4),.094,2.9,.057,0x362a25);
  for(const s of sides)wash(x-1.08*side,z+s*w*.22,3.5,w*.93);
  solid(x-.28*side,z,.68,w+.18)
 }
 return {box,panel,solid,plane,wash,ad,board,pier,track,display}
}

function passage(f,m,station){
 const {box,panel,plane,ad,track,display,board,wash}=f,l=oazoStationZ;
 // Match the stone, ceiling height and rib spacing on both sides.
 plane(0,.005,l/2,9,l,W,m.floor,9/4.8,l/4.8,(east-4.5)/4.8,-seam/4.8);
 plane(0,3.34,l/2,9,l,W,m.ceiling,9/4.8,l/4.8,(east-4.5)/4.8,-seam/4.8);
 for(const s of sides){
  for(const [a,b] of s<0?[[0,l]]:[[0,22.56],[28.94,l]]){
   panel(4.5*s,1.67,(a+b)/2,b-a,3.34,-s*H,W,m.wall,(b-a)/4.8)
  }
  box(4.46*s,.087,l/2,.08,.174,l,0x544e49);
  box(4.46*s,3.25,l/2,.08,.18,l,bronze);
  for(const z of [7.6,19.6,31.6]){
   box(4.39*s,1.67,z,.22,3.34,.57,0xe5e2d7,m.wall,1.59,3.34);
   box(4.37*s,.084,z,.25,.168,.62,steel)
  }
 }
 for(let i=0;i<18;i++)track(0,1.9+i*2.4,8.96);
 // Single brass guidance strip, east of the directory and door panel.
 for(let i=0;i<4;i++){
  box(2.59+.074*i,.019,(l-8.1)/2,.036,.018,l+8.1,0xc7ad77);
  box(1.29,.019,l-.224+.074*i,2.61,.018,.036,0xc7ad77)
 }
 ad(4.42,36.2,-H,0,2.7,1.87);
 ad(4.42,14.2,-H,1,2.45,1.79);
 ad(-4.42,5,H,2,2.6,1.76);
 display(-4.5,26.6,-1,9.3);
 display(-4.5,15.15,-1,6.44);
 display(4.5,6.15,1,4.94);
 // The stair seen beyond the poster is a side view behind a rail.
 // Its destination is unknown, so it does not create a named exit.
 const z=25.75;
 plane(6.68,0,z,4.38,6.5,W,m.floor);
 plane(6.68,3.34,z,4.38,6.5,bronze);
 panel(8.86,1.67,z,6.5,3.34,-H,0x44382e,m.wall);
 for(let i=0;i<13;i++){
  const x=5.03+.29*i,y=.164*i;
  box(x,y+.084,z,.3,.168,6.31,0x76665a);
  plane(x,y+.17,z,.3,6.31,0xb1a18c);
  plane(x-.108,y+.174,z,.038,6.31,0xe1d7bd)
 }
 for(const s of sides){
  panel(6.68,1.67,z+3.18*s,4.38,3.34,s>0?PI:0,0x856e59,m.wall);
  box(4.03,1.62,z+3.18*s,.94,3.24,.65,0xbeb6aa,m.wall,1.71,3.34);
  box(3.94,.58,z+s*1.6,.08,.04,3.15,steel);
  box(3.94,1.19,z+s*1.6,.08,.04,3.15,steel)
 }
 box(3.91,.61,z,.068,1.22,.068,steel);
 box(4.05,2.94,z,.9,.52,6.27,bronze);
 plane(4.05,2.67,z,.18,5.62,0xffebbb);
 f.solid(4.04,z,.96,7.55);
 wash(4,z,4.8,7.65,false);
 board(-.32,32.4,0,[['oazo','↑']],[['station','↑']]);
 board(-.32,10.8,0,[['hotel','↑']],[['station','↑']]);
 // The header closes the step between the low corridor and the taller
 // Oazo shopping hall. Its glass screen and directory are at z=-7.96.
 box(0,3.92,0,9,1.16,.14,0x817e72);
 box(0,3.365,0,9,.066,.2,steel);
 if(station){
  // View into the hall from 43+ metres away. No collision beyond the seam.
  plane(0,0,-6,20,12,W,m.floor,4.2,2.5);
  plane(0,4.5,-6,20,12,W,m.ceiling,4.2,2.5);
  panel(0,2.25,-12,20,4.5,0,0xffdfac,m.case,4);
  for(const s of sides){
   panel(s*7.25,2.25,0,5.5,4.5,PI,W,m.wall);
   panel(10*s,2.25,-6,12,4.5,-s*H,W,m.wall,2);
   box(s*1.75,1.77,-8,.06,3.54,.11,steel)
  }
  box(0,1.7,-8,3.48,3.4,.09,0x88a09a);box(0,1.64,-7.88,3.47,.41,.068,teal);
  box(.29,.72,-6.8,2.42,1.44,.67,0xd9ece9)
 }
}

function hall(f,m,station){
 const {box,panel,solid,plane,wash,ad,board,pier,track,display}=f;
 // This vista continues south to the same central piers when looking
 // back through the threshold from Oazo. It does not create another exit.
 if(!station){
  const floor=(x,z,w,d)=>{
   plane(x,0,z,w,d,W,m.floor,w/4.8,d/4.8,(x+east-w/2)/4.8,-(z+door+d/2)/4.8);
   plane(x,3.34,z,w,d,W,m.ceiling,w/4.8,d/4.8,(x+east-w/2)/4.8,-(z+door+d/2)/4.8)
  };
  floor(0,44.15,9,2.3);
  floor(-4.85,63.9,18.7,37.2);
  floor(-22.1,49,15.8,7.4);
  panel(-4.85,1.67,82.5,18.7,3.34,PI,W,m.wall,3.9);
  panel(4.5,1.67,62.75,39.5,3.34,-H,W,m.wall,8.2);
  panel(-14.2,1.67,67.6,29.8,3.34,H,W,m.wall,6.2);
  panel(-17.25,1.67,45.3,25.5,3.34,0,W,m.wall,5.3);
  panel(-22.1,1.67,52.7,15.8,3.34,PI,W,m.wall,3.3);
  panel(-30,1.67,49,7.4,3.34,H,W,m.wall,1.54);
  for(const x of [-22,-17])track(x,49,7.4,true);
  plane(0,.012,62, .32,38,0xc79c3a);
  plane(-15,.012,49,30,.32,0xc79c3a)
 }
 // A green sill, recessed liner and logo on the gate pier distinguish the
 // branch from the dark glazed transfer passage. No wall across the aisle.
 box(0,3.145,44.46,9,.37,.35,bronze);
 box(0,3.03,44.65,8.94,.087,.042,0x92d8c9);
 for(const s of sides)box(4.36*s,1.53,44.44,.26,3.06,.39,steel);
 pier(-3.12,44.9,1);
 const mark=paint(384,460,(g,r,t)=>{
  r(0,0,384,460,'#f8f7ec');r(0,0,384,158,'#136073');
  t('↑',192,75,129,184,'white');t('丸の内',166,238,44,300,'#526963');
  t('oazo',192,331,115,350,'#436662');r(0,425,384,35,'#439790')
 });
 panel(-3.12,1.7,45.533,.95,1.19,0,W,mark);
 board(-.05,47.08,0,[['oazo','↑']],[['station','↑']]);
 // The former U-turn is open. Stone piers carry advertisements and
 // integral lighting between independent north-south movement lanes.
 for(const [i,z] of [53,60.8,68.6,76.4].entries())pier(-5.46,z,i);
 for(let i=0;i<15;i++){
  const z=46.4+2.4*i;
  track(-9.36,z,9.63);track(0,z,9.01)
 }
 for(const x of [-11.94,-3.79,3.76]){
  box(x,3.277,63.9,.243,.122,37.17,0x4d4440);
  plane(x,3.213,63.9,.15,37.14,0x262220)
 }
 ad(-14.12,56.3,H,2,3.32,1.67);
 ad(-14.12,72.8,H,1,2.95,1.85);
 ad(4.42,52.1,-H,0,2.18,1.67);
 ad(4.42,67.4,-H,3,2.36,1.73);
 ad(.24,83.22,PI,2,2.58,1.68);
 // A recessed information bay on the station side, opposite the shops.
 box(-14,1.67,64,.33,3.34,10.32,0x433a35);
 box(-13.76,2.8,64,.158,.095,10.1,0xffdfab);
 box(-13.8,.43,64,.14,.13,10.1,steel);
 for(let i=0;i<3;i++)ad(-13.781,60.83+3.18*i,H,(i+3)%4,2.88,1.85);
 solid(-13.95,64,.575,10.32);
 display(4.5,59.76,1,9.26);
 // A dark reveal with violet lighting frames the eastward JR connection.
 for(const z of [76.37,81.48]){
  box(4.11,1.65,z,.54,3.3,.24,0x282333);
  box(3.83,1.68,z,.037,2.9,.045,0xc3a9ff);
  solid(4.11,z,.54,.24)
 }
 box(4.11,3.06,78.925,.57,.54,5.34,0x262231);
 box(3.81,2.81,78.925,.041,.036,5.12,0xae97e0);
 wash(3.86,78.91,5.8,5.9);
 if(station){
  // Continuation visible behind the purple frame towards the JR gates.
  for(let i=0;i<3;i++){
   box(7.37+3.21*i,1.67,81.02,.78,3.34,.59,0xf5f4ef,m.wall,1.7,3.34);
   panel(7.37+3.21*i,1.44,80.711,.67,1.55,PI,W,m.ad,.249,1,i*.25,0)
  }
  display(21.48,78.32,1,5.13);
  ad(10.43,76.49,0,2,3.48,1.74)
 }
 board(-.15,55,0,[['metro','←'],['oazo','↑']],[['jr','↑'],['m12','↑']]);
 board(-.15,72,0,[['metro','↑'],['oazo','↑']],[['jr','↑'],['m12','←']]);
 board(-10.5,54.9,PI,[['jr','↖'],['m12','↖']],[['metro','←'],['oazo','→']]);
 board(-10.5,75.51,PI,[['jr','←'],['m12','←']],[['metro','↑'],['oazo','↑']]);
 board(-12.26,49,-H,[['jr','→'],['oazo','←']],[['metro','↑'],['shin','↑']]);
 board(-2.23,78.8,-H,[['jr','↑']],[['metro','→']]);
}

function gallery(f){
 const {track,ad,box,board,pier,plane}=f;
 // The transverse gallery is estimated. Keep the M11 and JR centre
 // lines unobstructed, even at the inside edge of the west turn.
 for(let i=0;i<20;i++)track(-61.28+i*2.4,49,7.34,true);
 for(const s of sides){
  box(-37.7,3.212,49+s*2.93,46.81,.251,.63,0x625b51);
  plane(-37.7,3.076,49+s*2.68,46.81,.083,0xfff8d9);
  for(let i=0;i<4;i++){
   const x=-54.18+i*10.54;
   ad(x+(s>0?3:0),49+s*3.62,s>0?PI:0,(i+(s>0?2:0))%4,3.21,1.81);
   box(x-3.05,1.65,49+s*3.55,.32,3.3,.3,steel)
  }
 }
 pier(-16.93,51.38,1);
 board(-33,49,-H,[['jr','↑'],['oazo','↑']],[['metro','↑'],['shin','↑']]);
 board(-53.69,49,-H,[['jr','↑'],['oazo','↑']],[['metro','←'],['shin','←']]);
 ad(-59.3,45.38,0,2,3.42,1.72)
}
export function buildLink(k,plain,m,station=false){
 const f=fittings(k,plain,m,station);
 passage(f,m,station);
 hall(f,m,station);
 if(station)gallery(f)
}
