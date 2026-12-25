// One surveyed feature contains the bank tower and the five-storey Kogyo
// Club. Keep the rear building and the PLATEAU roof. Fit the street elevations
// and portico in local metres, using the middle of the recessed south wall.
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';
const {sin,cos,PI}=Math,H=PI*.5;
const white=0xffffff,limestone=0xddd7cd,light=0xefe9db,shade=0x9c9589,
  buff=0xc58d60,black=0x252323,gold=0xc99451;
export const clubId='bldg_f3aeec04-0e48-41fa-a01e-ff6613d29879';
export function rearPodium(b){
 // The main hall occupies the south spur. Its east elevation returns
 // farther north than the west, as in the measured roof edge at 26.46 m.
 const p=b.p;
 return {...b,name:'',p:[p[0],p[1],p[2],[-6.89,-215.30],[-52.2,-216.24],p[11]]}
}
function surfaces(){
 const brick=surface('club-honey-tiles',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#a67857');
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){
   const x=j*32,y=i*16,c=Math.floor(R()*14);
   r(x+1,y+1,31,15,'rgb('+(200+c)+','+(143+c)+','+(97+c)+')');
   r(x+2,y+1,29,1,'#ffedbe48')
  }
  for(let i=0;i<32000;i++)r(R()*w,R()*h,R()*2,1,R()<.5?'#59240013':'#ffe0b51c')
 },true);
 const granite=surface('club-white-granite',512,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#f8f7f5');
  for(let i=0;i<24000;i++)r(R()*w,R()*h,R()*2.5,1.65,R()<.5?'#4642402d':'#c8ac7638');
  for(let i=0;i<32;i++)r(R()*w,0,R()*4,h,R()<.5?'#eee5d017':'#61646409')
 },true);
 // Deep grid sashes and angled reflections of Shin-Marunouchi across the road.
 const glass=surface('club-sashes',768,512,(g,w,h,r,R)=>{
  for(let i=0;i<3;i++){
   const x=256*i,t=g.createLinearGradient(x,0,x+95,h);
   const pal=[['#172129','#475862','#888c85','#364349'],['#100f15','#2f2928','#485053','#23242a'],['#282322','#50453d','#9b7043','#38251c']][i];
   for(let j=0;j<4;j++)t.addColorStop(j/3,pal[j]);
   r(x,0,256,h,t);g.save();g.translate(x,0);
   g.beginPath();g.rect(0,0,256,h);g.clip();g.transform(1,-.16,.02,1,-4,0);
   for(let row=0;row<8;row++)for(let j=0;j<4;j++){
    const v=row*83,u=64*j;
    r(u,v,64,12,'#0c141c37');r(u,v,5,83,'#13191e44');
    r(u+6,v,2,83,'#e3dac528');r(u+10,v+15,42,60,R()<.56?'#f7e8c510':'#0c213225')
   }
   g.restore();
   for(let j=0;j<5;j++){
    const u=x+j*62;r(u,0,7,h,'#161c1e');r(u+1,0,2,h,'#636261')
   }
   for(let j=0;j<=6;j++){
    const y=h*j/6;r(x,y-3,256,6,'#202225');r(x,y-1,256,1,'#818786')
   }
   const sh=g.createLinearGradient(0,0,0,105);
   sh.addColorStop(0,'#010412bf');sh.addColorStop(1,'#12111600');r(x,0,256,105,sh);
   r(x+3,h-5,250,4,'#867e68')
  }
 });
 const entry=surface('club-threshold',768,896,(g,w,h,r,R)=>{
  r(0,0,w,h,'#2d201c');
  const gold='#dbad6d',metal='#30231e';
  // Amber light from the interior, stained-glass transom and chandelier.
  const glow=g.createRadialGradient(344,212,5,380,263,670);
  glow.addColorStop(0,'#ffc77a');glow.addColorStop(.32,'#814420');glow.addColorStop(1,'#170f13');
  r(0,0,w,h,glow);
  for(let i=0;i<3;i++){
   const c=384,y=245+56*i;
   r(c-4,0,8,y,'#39221c');r(c-77,y,154,12,'#57351e');
   for(let j=-2;j<3;j++){
    r(c+32*j-7,y-22,15,24,'#fff3c8');r(c+32*j-10,y-27,20,29,'#ffb05562')
   }
  }
  r(0,428,w,314,'#121310ca');
  for(let x=17;x<w;x+=101)r(x,425,5,350,'#ab945a85');
  for(let y=0;y<16;y++)r(97,688+y*5,490,5,y%2?'#654535':'#3a3332');
  for(let x of [0,96,248,375,500,654,755])r(x,182,x===375?19:11,621,metal);
  for(let y of [203,362,496,637,762])r(0,y,w,7,metal);
  for(let x=0;x<w;x+=32)r(x,0,4,179,'#2d221e');
  for(let y=0;y<174;y+=37)r(0,y,w,4,'#211f24');
  for(let x of [0,273,495,744])r(x,0,20,183,'#40291b');
  r(0,161,w,42,metal);r(0,187,w,3,'#795333');
  const trim=g.createLinearGradient(0,0,w,0);
  for(let i=0;i<=8;i++)trim.addColorStop(i/8,i%2?'#dbab58':'#60411f');
  r(0,794,w,94,trim);for(const y of [802,877])for(let i=7;i<w;i+=24)r(i,y,5,5,'#5c3d20');
  for(let x of [90,382,667])r(x,792,6,100,metal);
  for(let i=0;i<4;i++){
   const x=[79,345,393,636][i];
   r(x,204,26,584,'#301f19');
   r(x,206,3,586,'#835f45')
  }
  r(0,200,767,587,'#0b101442');
  for(let j=0;j<3;j++){
   g.beginPath();g.ellipse(384,80,37-j*5,56-j*6,0,0,PI*2);g.fillStyle=j===1?'#1f4152':gold;g.fill()
  }
  g.fillStyle='#322519';g.font='bold 41px serif';g.textAlign='center';g.fillText('工',384,94);
  for(let i=0;i<7600;i++)r(R()*w,R()*h,1,1,'#f5d3961c')
 });
 const plate=surface('club-lettering',128,1024,(g,w,h,r)=>{
  r(0,0,w,h,'#e2ddd5');
  g.font='bold 98px "Yu Mincho","Noto Serif CJK JP",serif';
  g.fillStyle='#42331e';g.textAlign='center';g.textBaseline='middle';
  g.shadowColor='#1a171395';g.shadowOffsetX=3;g.shadowOffsetY=4;g.shadowBlur=4;
  Array.from('日本工業倶楽部').forEach((s,i)=>g.fillText(s,64,98+137*i))
 },true);
 return {glass,granite,brick,entry,plate}
}

export function industrialClub(scene,block){
 const kit=facadeTools(scene,block,'日本工業倶楽部会館',-28.965,-197.88,-.021);
 const {box,beam,quad,panel,solid,finish}=kit;
 const {opal,lathe}=frontage(kit,surface);
 const {glass,granite,brick,entry,plate}=surfaces();
 // Face-local façade tools for the south, east and west elevations.
 function wall(x0,z0,ang){
  const nx=sin(ang),nz=cos(ang);
  const pos=(x,y,d)=>[x0+x*nz+d*nx,y,z0-x*nx+d*nz];
  const sheet=(x,y,d,w,h,c,m,u=1,v=1,lo=0)=>panel(...pos(x,y,d),w,h,ang,c,m,u,v,lo);
  const strip=(x,y,d,w,h,e,c,m=granite,u=1,v=1)=>box(...pos(x,y,d),nx?e:w,h,nx?w:e,c,m,u,v);
  const clay=(x,y,d,w,h,e,c=white)=>strip(x,y,d,w,h,e,c,brick,2.61,2.61);
  function frame(x,Y,w,h,style=0,round=false,d=.117){
   const y=Y+h/2;
   sheet(x,y,d,w+.16,h+.23,0x46352c);
   sheet(x,y,d+.009,w,h,white,glass,.323,1,style/3+.005);
   strip(x,Y-.07,d+.035,w+.23,.118,.088,0xad8664);
   if(round){
    const R=w/2;
    for(let i=0;i<14;i++){
     const p=(j,r)=>pos(x+cos(j*PI/14)*r,Y+h+sin(j*PI/14)*r,d+.023);
     quad(p(i,0),p(i,R),p(i+1,R),p(i+1,0),0x253039);
     quad(p(i,R),p(i,R+.116),p(i+1,R+.116),p(i+1,R),i%2?0xab7451:0xb27b55)
    }
    for(let j=-1;j<=1;j++){
     const a=x+w*j*.25;
     beam(pos(a,Y+h,d+.058),pos(a,Y+h+R*(j?.86:1),d+.058),.039,black)
    }
   }
  }
  function field(w,center=false,west=false){
   // The original low-rise extends above the PLATEAU cut. Slight overlap
   // closes the joint without changing the roof footprint or bank tower.
   clay(0,14.99,-.152,w,21.54,.478);
   strip(0,2.242,-.114,w,4.46,.445,limestone,granite,1.35,.448);
   for(let i=0;i<10;i++)sheet(0,.39+.456*i,.111,w,.023,0x756e64);
   for(const [y,h,d,e,c] of [[.26,.20,.109,.15,shade],[.45,.114,.121,.172,limestone],[4.32,.344,.099,.31,light],[4.526,.085,.139,.39,shade],[8.94,.163,.138,.29,shade],[9.08,.153,.19,.36,limestone],[24.12,.53,.15,.32,0x896246],[24.655,.36,.285,.87,shade],[24.915,.175,.337,.976,light],[25.056,.142,.31,.986,shade]])strip(0,y,d,w+.17,h,e,c);
   const N=Math.round(w/.87);
   for(let i=0;i<N;i++)strip((i+.5-N*.5)*w/N,24.263,.48,.35,.406,.567,limestone);
   if(center)return;
   for(const x of [-3.19,0,3.19]){
    if(!west||x)frame(x,.988,1.41,2.76,1);
    frame(x,5.644,1.32,1.97,1,true)
   }
  }
  function spandrel(x,y){
   sheet(x,y,.116,.48,.48,0xb47f5c);
   sheet(x,y,.124,.197,.197,0x5b3927);
   for(const s of [-1,1])sheet(x+s*.541,y-.272,.131,.106,.106,0x866048)
  }
  function upper(x,assembly=false,w=1.56){
   frame(x,10.27,w,assembly?5.41:2.855,assembly?1:0);
   if(assembly){
    strip(x,13.98,.165,w+.012,.133,.125,black);
    sheet(x,18.238,.118,.333,.84,0x584234)
   }else{
    frame(x,15.33,w,2.95);
    spandrel(x,14.22)
   }
   frame(x,20.27,w,2.83);
   spandrel(x,19.287)
  }
  return {pos,strip,sheet,field,upper,frame,clay}
 }
 // Three tall auditorium windows on the west. The east has three floors of
 // office windows in the equivalent space. Both ends have a segmental crown.
 for(const s of [-1,1]){
  const cx=s*16.11,F=wall(cx,2.13,0);
  F.field(14.94,false,s<0);
  if(s<0){
   // Smaller west doorway beside the assembly hall.
   F.frame(0,.306,1.9,2.63,2,true,.174);
   F.strip(0,2.063,.214,.057,3.43,.064,black);
   for(const side of [-1,1]){
    F.strip(side*1.22,2.007,.201,.33,3.77,.309,limestone);
    F.strip(side*1.22,3.911,.263,.483,.264,.434,light);
    F.strip(side*.118,1.325,.276,.039,.445,.048,gold);
   }
   F.strip(0,4.117,.32,3.528,.19,.621,light);
   F.strip(0,.227,.406,3.454,.152,.859,shade);
   lantern(cx,3.998,2.87,.22)
  }
  for(const k of [-1,0,1])F.upper(k*3.074,s<0,1.43);
  for(const j of [-1.5,-.5,.5,1.5])F.clay(j*3.074,16.56,.184,.899,14.81,.176);
  F.frame(-s*5.29,5.96,.51,1.97,1);
  F.clay(0,25.408,.025,12,.623,.52);
  for(let j=0;j<24;j++){
   const x=-4.8+(j+.5)*.4,y=26.426-1.17*(x/4.8)**2;
   F.clay(x,(25.06+y)/2,.093,.402,y-25.06,.451,0xe8d7c6);
   F.strip(x,y,.145,.409,.15,.526,0xb68d6c);
   F.strip(x,y-.184,.355,.386,.076,.039,0x74482f)
  }
  for(let j of [-1,1])F.clay(j*1.838,25.73,.341,.264,1.2,.25);
  // Deep vertical returns framing the portico.
  const inner=wall(s*8.69,1.055,-s*H);
  inner.field(2.171,true);
  inner.frame(0,20.285,.78,2.77,0);
  const side=s>0?39.871:20.01,returnWall=wall(s>0?23.42:-23.62,2.126-side/2,s*H);
  returnWall.field(side,true);
  const n=s>0?11:5,pitch=side/(n+.5);
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*pitch;
   returnWall.frame(x,1.023,1.544,2.71,1);
   returnWall.frame(x,5.67,1.446,1.995,1,true);
   returnWall.upper(x,s<0,1.69);
   if(j) returnWall.clay(x-pitch/2,16.56,.193,.75,14.923,.209)
  }
  // Low granite planters and rounded shrubs at the side entrances.
  const x=s<0?-12.514:15.04,span=s<0?4.08:6.61;
  box(x,.399,2.927,span,.482,.82,limestone,granite,1,.6);
  box(x,.64,2.927,span+.135,.082,.834,shade);
  for(let i=s<0?-4:-7;i<=(s<0?4:7);i++){
   const r=.343+.038*cos(i*72);
   lathe(x+.411*i,2.927,[[.671,r],[.866+r*.16,r,0x43552c],[1.006+.08*sin(i*8),r*.67,i%3?0x617331:0x718343],[1.09,.042,0x84994e]],6)
  }
  solid(x,2.986,span+.19,.85)
 }
 const mid=wall(0,0,0);
 mid.field(17.46,true);
 for(let j=-1;j<=1;j++){
  for(let s of [-1,1])mid.upper(j*5.983+s*.952,false,1.177);
  glazedBay(j*5.871,j===0)
 }
 // One shallow segmental head over each group of three tall lights, set
 // behind the fluted shafts. The centre retains its recessed double door.
 // https://www.kogyoclub.or.jp/building/photograph/
 function glazedBay(x,door){
  const oak=0x915833,shadow=0x462e20;
  const head=t=>7.746-.524*(t/1.68)**2;
  mid.strip(x,6.12,.16,5.69,3.53,.14,0xb6aa9b);
  if(!door){
   box(x,2.49,.199,3.37,3.16,.151,oak);
   mid.strip(x,.85,.218,3.55,.121,.318,shade)
  }
  box(x,4.488,.32,3.365,.831,.157,oak);
  for(let i=-1;i<=1;i++){
   const u=x+i*1.069;
   if(!door){
    mid.sheet(u,2.501,.289,.926,2.961,shadow);
    mid.sheet(u,2.501,.296,.796,2.867,white,glass,.323,1,.339)
   }
   mid.sheet(u,4.512,.402,.305,.359,0x61361c);
   mid.sheet(u,4.512,.41,.208,.245,0x2c1b13);
   mid.sheet(u,4.336,.412,.307,.023,0xbb8052)
  }
  // Tessellate both the timber and the panes against the same curve so
  // even the outside sashes meet the springing rather than a square lintel.
  for(let k=0;k<18;k++){
   const u=(k-9)*.187,v=u+.187;
   quad([x+u,4.886,.29],[x+v,4.886,.29],[x+v,head(v),.29],[x+u,head(u),.29],oak);
   beam([x+u,head(u),.299],[x+v,head(v),.299],.094,shadow)
  }
  for(const i of [-1,0,1]){
   for(let k=0;k<5;k++){
    const u=i*1.069+(k-2.5)*.177,v=u+.177;
    quad([x+u,4.945,.299],[x+v,4.945,.299],[x+v,head(v)-.086,.299],[x+u,head(u)-.086,.299],
      white,glass,.064,1,(door&&!i?.673:.339)+.064*k)
   }
   for(let s of [-1,1]){
    const u=i*1.069+s*.437;
    beam([x+u,4.916,.317],[x+u,head(u)-.072,.317],.051,shadow)
   }
  }
  for(let y of [4.105,4.886])box(x,y,.407,3.394,.087,.091,0x704629)
 }
 for(const s of [-1,1])mid.clay(2.95*s,16.61,.201,.875,14.85,.276);
 portico();
 finish();
 function portico(){
  const stone=(x,y,z,w,h,d,c=limestone)=>box(x,y,z,w,h,d,c,granite,1.65,1.28);
  const brickwork=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,white,brick,2.61,2.61);
  // Main gate, three mullioned bays below a leaded fanlight and dark oak.
  stone(0,.226,1.819,17.72,.145,3.612,shade);
  stone(0,.332,1.622,17.58,.114,3.265,limestone);
  // The covered landing transitions from the dark door reveal to sunlit
  // granite on the last step. Keep the shading in software rendering too.
  const landing=surface('club-landing',512,128,(g,w,h,r,R)=>{
   const t=g.createLinearGradient(0,0,0,h);
   t.addColorStop(0,'#53504d');t.addColorStop(.73,'#979189');t.addColorStop(1,'#d0c7b5');
   r(0,0,w,h,t);
   for(let i=0;i<25;i++)r(i*w/25,0,1,h,'#49392444');
   for(let i=0;i<4;i++)r(0,h*i/4,w,1,'#49392444');
   for(let i=0;i<4300;i++)r(R()*w,R()*h,1,.8,'#66554436')
  });
  quad([-8.724,.392,3.265],[8.724,.392,3.265],[8.724,.392,.012],[-8.724,.392,.012],white,landing);
  box(0,.4,.827,2.88,.015,1.095,0x3f4143);
  box(0,2.34,.197,3.57,4.02,.184,black);
  panel(0,2.268,.301,3.296,3.737,0,white,entry);
  for(const s of [-1,1]){
   stone(2.19*s,4.051,.224,.82,7.447,.484);
   box(1.676*s,2.18,.317,.081,3.68,.144,0x52342a);
   box(.105*s,1.53,.363,.062,.555,.084,gold);
   // Square returns bracket the leaded-glass transom.
   for(let k=0;k<8;k++){
    const h=.161+.209*Math.sqrt(1-((7-k)/7)**2);
    stone((1.322+k*.053)*s,4.144-h/2,.337,.054,h,.174)
   }
   for(let k=1;k<9;k++)panel(2.193*s,1.084+k*.418,.476,.837,.014,0,shade);
   if(s>0)panel(2.187*s,2.513,.487,.242,1.088,0,white,plate);
   lantern(s*2.191,3.773,.734,.399);
   stone(8.147*s,4.169,2.566,1.106,7.51,1.071);
   stone(8.147*s,.446,2.566,1.28,.501,1.29);
   stone(8.147*s,7.77,2.566,1.261,.302,1.224,shade);
   // Four fluted shafts, grouped in pairs to each side of the doorway.
   for(let x of [2.353*s,3.678*s]){
    const z=2.717;
    stone(x,.878,z,1.372,.957,1.387);
    stone(x,1.306,z,1.386,.068,1.42,shade);
    lathe(x,z,[[1.316,.662],[1.413,.653,limestone],[1.481,.582,shade],[1.556,.565,limestone]],20);
    for(let i=0;i<20;i++){
     const at=(u,r,y)=>[x+sin((i+u)*PI/10)*r,y,z+cos((i+u)*PI/10)*r];
     for(const [a,b,r,t,c] of [[0,.39,1,.946,limestone],[.39,.78,.946,1,0xd3cfc5],[.78,1,1,1,light]]){
      quad(at(a,r*.569,1.51),at(b,t*.569,1.51),at(b,t*.483,7.399),at(a,r*.483,7.399),c,granite,.16,2)
     }
    }
    lathe(x,z,[[7.39,.486],[7.437,.524,shade],[7.453,.524,limestone],[7.466,.499,shade],[7.555,.553,light],[7.641,.636,limestone],[7.706,.654,light]],20);
    stone(x,7.79,z,1.336,.224,1.337)
   }
  }
  // Soffit, entablature, fluted metopes and the open balcony balustrade.
  stone(0,8.089,1.865,17.53,.439,3.588,shade);
  stone(0,8.45,1.853,17.646,.828,3.646);
  for(let j of [-8.12,-3.665,-2.331,2.331,3.665,8.12]){
   for(let k=-2;k<=2;k++)box(j+.154*k,8.412,3.685,.034,.825,.029,0x968b7e);
   stone(j,9.671,3.065,.783,1.167,.77);
   stone(j,10.253,3.065,.88,.129,.845,light);
   lathe(j,3.065,[[10.28,.299],[10.406,.31,shade],[10.53,.204,limestone],
    [10.86,.176,light],[11.157,.274,limestone],[11.283,.301,light],
    [11.36,.271,shade],[11.437,.304,limestone],[11.518,.183,light],
    [11.61,.133,shade],[11.711,.019,limestone]],12);
   for(let k=0;k<8;k++){
    const u=sin(k*PI/4),v=cos(k*PI/4);
    beam([j+.204*u,10.52,3.065+.204*v],[j+.268*u,11.258,3.065+.268*v],.052,light)
   }
  }
  for(const [y,h,w,d,c] of [[8.894,.12,18.07,3.886,shade],[9.079,.255,18.355,4.04,light],[9.234,.046,18.412,4.104,shade]]){
   stone(0,y,d/2,w,h,d,c)
  }
  for(let i=-17;i<=17;i++){
   const x=i*.455;
   if(Math.abs(Math.abs(x)-3)<1.055)continue;
   lathe(x,3.064,[[9.26,.144],[9.374,.145,shade],[9.552,.106,limestone],[9.817,.076,light],[9.972,.158,limestone]],6)
  }
  stone(0,10.029,3.064,16.38,.173,.426);stone(0,10.138,3.066,16.396,.06,.44,shade);
  for(const j of [-5.8,0,5.8]){
   box(j,7.782,1.585,3.214,.107,1.482,0x928478);
   box(j,7.719,1.585,2.931,.068,1.243,0x675d54);
   beam([j,7.672,1.581],[j,6.871,1.581],.053,black);
   if(!j)lantern(j,6.61,1.581,.366)
  }
  solid(0,1.763,17.44,3.635);
  // Sculptural ensemble at the roof, scaled to the 28.98 m survey cap.
  brickwork(0,25.619,.135,5.111,.791,.741);
  stone(0,26.218,.115,5.31,.469,.908);
  stone(0,26.523,.108,3.1,.147,1.033,shade);
  for(const s of [-1,1]){
   const x=s*.927,z=.094;
   lathe(x,z,[[26.488,.359],[26.799,.293,shade],[27.36,.235,limestone],[27.62,.318,limestone],[27.981,.238,light],[28.24,.315,limestone],[28.395,.173,shade],[28.508,.127,limestone],[28.566,.181,shade],[28.82,.175,limestone],[28.986,.041,light]],8);
   for(const t of [-1,1]){
    beam([x+.225*t,28.298,z],[x+t*.402,27.839,z+.068],.137,limestone);
    beam([x+t*.402,27.839,z+.068],[x+t*.284,27.565,z+.291],.138,light);
    beam([x+.173*t,27.46,z],[x+.199*t,26.591,z+.11],s<0?.215:.279,limestone)
   }
  }
  lathe(0,.037,[[26.51,.452],[27.063,.564,shade],[27.6,.401,limestone],[27.899,.584,light],[27.946,.501,limestone]],9);
  for(let k=0;k<22;k++){
   const p=(j,r)=>[sin(j*PI/11)*r,27.376+cos(j*PI/11)*r,.658];
   beam(p(k,.593),p(k+1,.593),.106,light);
   if(k%2===0)beam(p(k,.095),p(k,.564),.042,limestone)
  }
 }
 function lantern(x,y,z,r){
  const at=(j,f,h)=>[x+r*f*cos(j*H+PI*.25),y+r*h,z+r*f*sin(j*H+PI*.25)];
  for(let j=0;j<4;j++){
   quad(at(j+1,.57,-1.042),at(j,.57,-1.042),at(j,.951,.79),at(j+1,.951,.79),0xe1ceb1,opal);
   beam(at(j,.57,-1.042),at(j,.951,.79),.044,black);
   for(const [a,b] of [[.57,-1.042],[.951,.79],[.724,-.301]])beam(at(j,a,b),at(j+1,a,b),.036,black);
   beam(at(j,.951,.79),[x,y+r*1.368,z],.058,black);
   beam(at(j,.57,-1.042),[x,y-r*1.453,z],.051,black)
  }
  lathe(x,z,[[y+r*.808,r],[y+r*1.373,.078,black],[y+r*1.56,.039,0x534b37]],4)
 }
}
