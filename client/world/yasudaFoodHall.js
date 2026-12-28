// Meiji Yasuda Village B2. In the building diagram the station is at
// the top and north at right. In this local frame the station is west.
// The *separate* Food Hall drawing orients the six stalls west to east.
// https://www.meijiyasuda-v.jp/shop/floor/99
// https://www.meijiyasuda-v.jp/lp/foodhall/img/map.png
// Refit plotted between the existing two vestibules. Dimensions estimated.
const {PI,cos,sin}=Math,H=PI/2,W=0xffffff,both=[-1,1],espresso=0x38291e,black=0x292629,cream=0xfff5d8;
export const hallWest=-63.8,hallEast=-21.2,hallBack=-13.42,aisle=-3.14;
// [unit, west, east, service edge, name]. 01–06 share the dining hall,
// 07–08 have their own entrances, 09–10 face the other way.
export const vendors=[
 [1,-63.68,-57.8,-10.48,'猿田彦珈琲'],
 [2,-57.8,-54.32,-7.84,'CRISP SALAD WORKS'],
 [3,-53.16,-48.58,-9.04,'La PASTA BAR'],
 [4,-43.78,-40.40,-9.04,'有薫バル'],
 [5,-40.40,-37.52,-7.84,'北新地とんかつ épais'],
 [6,-36.32,-32.14,-9.04,'Bulls Tokyo'],
 [7,-30.5,-25.85,-8.58,'十割そば鳥料理 相馬庵'],
 [8,-25.85,-21.2,-8.58,'丸亀製麺'],
 [9,-36.58,-30.5,4.86,'TOKYO MIX CURRY'],
 [10,-40,-38,4.86,'おむすび権米衛']
];
export const diningPlan=(x,z)=>
 (x>hallWest&&x<hallEast&&z< -3&&z>hallBack)||
 (x> -40&&x< -30.5&&z>3&&z<5.92);
export function foodHall({box,panel,plane,block,beam,quad,disk,spot,surface,sign,pale,oak,steel,glazing,lit,pool,glowPool,B,roof}){
 const wood=0xc39971,silver=0xbdbdb6,light=0xffe9b8;
 const subway=surface(320,256,(g,r,t,R)=>{
  r(0,0,320,256,'#e9dccb');
  for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
   const x=64*i+(j%2)*32;
   r(x+.8,32*j+1,62,30,R()>.56?'#064235':'#1b6653');r(x+1,32*j+2,60,2,'#defffb66')
  }
 });
 const stone=surface(384,444,(g,r,t,R)=>{
  r(0,0,384,444,'#b7aa97');
  for(let i=-1;i<9;i++)for(let j=-1;j<=8;j++){
   const x=i*48,y=j*55.5+(i%2)*27.75;
   g.beginPath();for(let k=0;k<6;k++)g.lineTo(x+31*cos(k*PI/3),y+31*sin(k*PI/3));
   g.fillStyle=['#d2c2ad','#eee1cf','#ebe0d0','#8c705a','#ad9987','#f1ece0','#d8d0c4'][Math.floor(R()*7)];g.fill()
  }
 });
 const floorTile=surface(256,256,(g,r,t,R)=>{
  r(0,0,256,256,'#a59783');
  for(let i=0;i<32;i++)for(let j=0;j<32;j++)r(8*i,8*j,7.4,7.4,R()>.14?'#ece2d1':'#d5c9b3')
 });
 const leafWall=surface(240,320,(g,r,t,R)=>{
  r(0,0,240,320,'#20332c');
  for(let i=0;i<1950;i++){
   g.fillStyle=['#596743','#39543b','#6f854f','#314d31','#869459','#394429','#a1b974'][i%7];
   g.beginPath();g.ellipse(R()*240,R()*320,1.4+2*R(),4+9*R(),R()*PI,0,PI*2);g.fill()
  }
 });
 // Painted dish details and lit menu strips. Each counter has its own
 // palette; the six-screen directory reuses the same dish illustrations.
 const food=['COFFEE','SALAD','PASTA','九州料理','とんかつ','BISTRO','十割そば','釜揚げうどん','CURRY','おむすび'];
 const menu=surface(960,720,(g,r,t,R)=>{
  for(let k=0;k<10;k++)for(let version=0;version<3;version++){
   const u=k%5*192,v=(Math.floor(k/5)*3+version)*240;
   g.save();g.scale(1,.5);
   const circle=(x,y,R,c)=>{g.fillStyle=c;g.beginPath();g.arc(u+x,v+y,R,0,PI*2);g.fill()};
   r(u,v,192,240,['#4a3125','#25363b','#915431'][version]);
   for(let i=0;i<30;i++)r(u,v+i*8,192,R()*3,'#e1b17530');
   circle(97,103,84,'#24160e90');circle(95,99,83,'#fcf3d7');circle(95,99,75,'#ded3b6');
   circle(95,99,69,['#613116','#69843b','#d37f40','#efe0c5','#e4d69d','#9c5228','#aa8254','#dba759','#a46125','#ebe1cc'][k]);
   if(!k){circle(95,99,55-version*7,'#b16f3f');for(let j=0;j<5-version;j++){
    circle(95,86+5*j,27-j*3,'#eddaae');circle(95,81+5*j,24-j*3,'#b16f3f')
   }}else if(k===9){
    g.fillStyle='#fffdf0';g.beginPath();g.moveTo(u+96,v+34);g.lineTo(u+40,v+130);g.lineTo(u+150,v+130);g.fill();
    r(u+71,v+96,48,43,'#272b24');circle(96,75,10,'#a22e21')
   }else for(let j=0;j<94;j++){
    const a=R()*2*PI,b=R()*61;
    if(k===7||k===6||k===2){
     g.strokeStyle=k===6?'#d6b58c':k===7?'#ffedc6':'#eda343';g.lineWidth=3;
     g.beginPath();g.arc(u+95,v+99,b,a,a+1.43);g.stroke();
     if(j<80)continue
    }
    circle(95+b*sin(a),99+b*cos(a),2+7*R(),[k===1?'#98ad47':'#ab5a27','#ffe4ac','#6f873a','#882c19',k===1?'#3c683a':'#d98e37'][j%5])
   }
   r(u,v+190,192,50,'#281e18c0');t(food[k],u+96,v+214,25,170,'#fff8d4','bold');g.restore()
  }
 });
 function dish(x,y,z,i,yaw=0,w=.57,h=.713,version=0){
  panel(x,y,z,w,h,yaw,W,menu,.198,1/6-.002,(i-1)%5*.2+.001,(i<=5?.501:.001)+(2-version%3)/6)
 }
 const fascia=surface(896,128,(g,r,t)=>{
  const grad=g.createLinearGradient(0,0,0,128);
  ['#fffce9','#e8cba1','#fff7dc'].forEach((c,i)=>grad.addColorStop(i/2,c));
  r(0,0,896,128,grad);t('丸の内  F O O D  H A L L',448,65,77,796,'#755035','500');
  r(0,119,896,6,'#fffdeb')
 });
 const labels=vendors.map(([i,a,b,z,name])=>surface(768,128,(g,r,t)=>{
  const [bg,ink]=[['#5e4538','#fff8dc'],['#fff3de','#1c1c19'],['#fff3e9','#b52c26'],['#977aac','#fffff7'],
   ['#fffff3','#231711'],['#191816','#fbebd7'],['#303027','#fff5d4'],['#faf8e8','#1f1815'],['#d7de00','#12141b'],['#fffffa','#151411']][i-1];
  r(0,0,768,128,bg);
  if(i===8){r(0,0,132,128,'#a81723');t('讃岐',66,64,46,117,'white');t('釜揚げうどん 丸亀製麺',451,64,72,598,ink,'bold')}
  else if(i===10){
   g.fillStyle='#201b17';g.beginPath();g.arc(63,64,53,0,2*PI);g.fill();r(31,55,64,14,'#fff');
   g.fillStyle='#da481b';g.beginPath();g.arc(63,43,19,0,2*PI);g.fill();
   t('おむすび 権米衛',440,65,91,596,ink,'bold')
  }else t(['','猿田彦珈琲　SARUTAHIKO','CRISP SALAD WORKS','La PASTA BAR','九州　有薫バル','北新地とんかつ  épais','Bulls Tokyo','十割そば 鳥料理　相馬庵'][i]||name,
    384,65,i===6?95:77,712,ink,i===2||i===9?'bold':'600')
 }));
 const back=hallBack,mid=(back+aisle)/2,depth=aisle-back;
 plane(-42.5,B,mid,42.6,depth,pale,0xe5dbd2,9.5,2.31);
 plane(-56.22,B+.003,-6.08,4.17,5.87,floorTile,W,1.5,2);
 plane(-50.86,B+.004,-6.13,3.82,5.98,stone,W,1.8,2.43);
 plane(-42.5,roof,mid,42.6,depth,lit,0xf3e7d9);
 panel(-42.5,1.875,back,42.6,3.27,0,W,pale,10);
 for(const x of [hallWest,-30.5,-25.85,hallEast]){
  box(x,1.875,mid,.124,3.27,depth,W,x===-30.5?pale:oak,3.7,3.2);
  block(x,mid,.124,depth)
 }
 // Main portals. Shared seating flows past the screens and into a darker
 // central room with black suspended grid, fans and a planted recess.
 for(const [a,b] of [[hallWest,-30.5],[-30.5,hallEast]]){
  box((a+b)/2,3.015,aisle,b-a,.45,.344,a===hallWest?0xffecd2:0xf0eade,lit);
  box((a+b)/2,2.77,aisle,b-a,.087,.364,a===hallWest?0x946045:0x8b2d26);
  box((a+b)/2,2.734,-3.5,b-a,.068,.477,W,oak,1.6,.13)
 }
 for(const u of [-56,-50.87,-35.66])panel(u,3.013,-2.954,3.46,.426,0,W,fascia);
 const station=sign('千代田線　二重橋前駅','Chiyoda Line    Nijubashimae Sta.','→');
 for(const x of [-59,-47.5,-34.8])panel(x,3.013,-3.329,2.29,.416,PI,W,station);
 for(const [a,b] of [[-63.8,-63.45],[-58.3,-57.99],[-53.92,-52.72],[-48.8,-48.52],[-44.1,-43.75],[-38.22,-37.94],[-32.36,-30.5]]){
  const x=(a+b)/2;
  box(x,1.493,-3.287,b-a,2.507,.48,0xc2a589,oak,1.24,2.4);
  block(x,-3.287,b-a,.48)
 }
 for(const x of [-53.325,-31.4]){
  box(x,1.695,-3.034,.942,1.61,.078,black);
  for(let j=0;j<6;j++)dish(x+(j%2-.5)*.447,2.203-.513*Math.floor(j/2),-2.984,j+1,0,.43,.49)
 }
 for(const [a,b] of [[-48.6,-47.44],[-44.84,-43.9]]){
  for(let j=0;j<=4;j++)box(a+(b-a)*j/4,1.51,-3.162,.032,2.54,.039,espresso);
  for(let j=0;j<=6;j++)box((a+b)/2,.26+j*.393,-3.17,b-a,.029,.041,espresso);
  block((a+b)/2,-3.17,b-a,.047)
 }
 box(-46.17,3.373,-8.25,5.58,.256,9.94,black,lit);
 for(let i=0;i<=6;i++)box(-48.88+i*.898,3.197,-8.25,.029,.133,10.01,0x473e3b);
 for(let k=0;k<11;k++)box(-46.17,3.197,-13.2+k,.99*5.53,.133,.032,0x544c47);
 for(const x of [-47.59,-44.88])for(let k=0;k<5;k++)spot(x,3.239,-4.78-k*1.99);
 for(const z of [-6.82,-10.77]){
  box(-46.2,3.045,z,.106,.395,.106,black);
  for(let a=.22;a<PI;a+=PI/3)beam([-46.2+cos(a)*.816,2.874,z+sin(a)*.816],[-46.2-cos(a)*.816,2.874,z-sin(a)*.816],.087,espresso)
 }
 // A menu stand just outside the lattice leaves the entry clear.
 for(const x of [-47.936,-31.992]){
  box(x,.726,-2.896,.032,.952,.034,black);
  box(x,.281,-2.896,.423,.041,.286,black);
  box(x,1.284,-2.873,.498,.567,.041,espresso);
  dish(x,1.284,-2.845,x< -40?3:6,0,.474,.538);
  block(x,-2.896,.5,.289)
 }
 box(-46.18,1.74,-13.359,2.189,2.22,.104,espresso);
 panel(-46.18,1.737,-13.29,2.07,2.124,0,W,leafWall);
 panel(-46.18,2.72,-13.27,2.02,.04,0,light,lit);
 for(const x of [-63.14,-59.9,-56.4,-54.82,-52.48,-49.12,-43.38,-41,-38.61,-35.42,-32.37,-29.47,-27,-24.62,-22.38]){
  for(const z of [-4.03,-5.947,-8.42,-11.34])spot(x,roof,z);
  plane(x,B+.009,-5.22,2.72,4.1,glowPool)
 }
 // Open kitchens. The short returns beside 02 and 05 and the deeper
 // setbacks at 01, 03, 04, 06 leave a continuous cross aisle.
 for(const [i,a,b,z] of vendors.slice(0,8)){
  const x=(a+b)/2,w=b-a,y=1.282;
  const crisp=i===2,coffee=i===1,soba=i>=7;
  const base=[0,0x534032,0x45372c,0xa57143,0xb7aea5,0xddc8ac,0x2b2320,0x77593e,0xa35827][i];
  const h=soba?2.7:2.96;
  block(x,(back+z)/2,w,z-back);
  for(const u of [a+.06,b-.06])box(u,1.761,(back+z)/2,.117,3.04,z-back,crisp?silver:base);
  box(x,1.898,z-2.814,w,3.24,.144,W,crisp?subway:coffee||soba?oak:pale,w*.515,1.45);
  box(x,h+.049,z-1.435,w,.557,2.96,crisp?cream:coffee?0x513b31:base,lit);
  panel(x,h+.039,z+.053,w*.874,.375,0,W,labels[i-1]);
  box(x,h-.221,z-.41,w-.06,.043,.091,light,lit);
  box(x,.742,z-.491,w-.08,1.004,.895,base,lit);
  if(soba||coffee||i===3){
   panel(x,.723,z-.037,w-.09,.81,0,i===3?0xad875e:0xd9af81,oak,w*.95,.93);
   for(let j=0;j<w-.1;j+=.144)box(a+.081+j,.738,z-.019,.026,.924,.029,base)
  }
  box(x,.301,z-.04,w-.078,.125,.043,black);
  box(x,y,z-.468,w-.02,.094,.94,i===6?0x806c56:0xeee8d6,lit);
  plane(x,B+.014,z+.048,w+.07,1.39,pool);
  box(x,1.118,z-2.423,w-.17,.367,.59,0x847e73);
  box(x,1.389,z-2.366,w-.2,.079,.77,silver);
  if(!coffee&&!crisp){
   // Pale order pads and a brass menu rail with individual dish cards.
   const slots=Math.min(5,Math.floor(w-.3));
   for(let j=0;j<slots;j++){
    const u=a+.387+j*.465;
    box(u,1.479,z-.14,.203,.296,.021,i===4?0xcac1ae:0xc29b62);
    dish(u,1.481,z-.124,i,0,.174,.245,j);
    box(u,1.343,z-.12,.236,.034,.09,black)
   }
   for(const dx of [.169,.279,.389]){
    box(a+.283+dx,1.445,z-.563,.086,.231,.094,0x55442c);
    box(a+.283+dx,1.568,z-.563,.087,.027,.089,0xb5a88b)
   }
  }
  if(crisp||i===6){
   box(x+.579,1.938,z-2.605,1.706,1.123,.447,W,steel);
   for(let j=0;j<12;j++)box(x-.133+j*.134,2.248,z-2.363,.078,.285,.034,0x414443);
   for(let k=0;k<2;k++)box(x+.598,1.69+k*.274,z-2.317,1.5,.092,.264,0x474846);
   box(x,1.693,z-.009,w*.735,.704,.031,W,glazing);
   for(const u of [a+.45,b-.45])box(u,1.96,z-.012,.053,1.332,.051,silver);
   for(let j=0;j<3;j++)box(x+(j-1)*w*.214,1.359,z-.182,w*.183,.05,.27,[0x689046,0xd6a53c,0xa53319][j])
  }else{
   const n=Math.min(7,Math.floor(w/.68));
   box(x,2.198,z-2.548,w-.35,.832,.414,espresso);
   for(let j=1;j<=n;j++){
    const u=a+.19+(j-.5)*(w-.38)/n;
    dish(u,2.192,z-2.327,i,0,(w-.49)/n,.722,j);
    for(let k=0;k<3;k++)box(u-.13+k*.125,1.54,z-2.108,.086,.23+.043*k,.089,[0x4a5423,0x784327,0xbcad87][k])
   }
  }
  box(b-.402,1.492,z-.309,.097,.358,.101,black);
  box(b-.402,1.648,z-.189,.386,.293,.104,black);
  panel(b-.402,1.648,z-.132,.34,.247,0,0xbcd2d5,lit);
  if(coffee){
   box(x-.6,1.615,z-.502,1.23,.554,.583,silver);
   box(x-.6,1.652,z-.196,1.15,.401,.063,black);
   for(let j=0;j<8;j++)box(x-1.116+j*.141,1.983,z-.37,.086,.159,.112,cream);
   box(x+1.09,1.67,z-.316,1.586,.671,.465,W,glazing);
   for(let j=0;j<3;j++)box(x+1.09,1.35+j*.315,z-.297,1.62,.023,.425,0xc4b194)
  }
  if(crisp){
   for(let j=0;j<4;j++){
    const u=x-.905+j*.597,v=z+.387;
    disk(u,.97,v,.163,espresso);disk(u,.988,v,.166,wood);
    for(const s of both)beam([u+s*.143,B,v],[u+s*.112,.97,v],.034,black);
    box(u,.527,v,.298,.027,.031,silver);
    block(u,v,.339,.339)
   }
  }
  if(soba){
   const red=i===8;
   panel(x,3.007,-2.946,w-.48,.409,0,W,labels[i-1]);
   for(const s of both){
    const u=x+s*1.571;
    box(u,2.438,-3.209,1.45,.564,.052,W,glazing);
    box(u,2.165,-3.167,1.45,.071,.079,espresso);
    box(u,1.237,-3.203,1.45,1.816,.043,W,glazing);
    box(u,.459,-3.189,1.45,.421,.071,red?0x7e4c29:espresso);
    for(const j of [-1,0,1])box(u+.675*j,1.496,-3.165,.052,2.493,.07,red?0x825030:espresso);
    box(x+s*.963,1.353,-3.097,.031,.563,.041,silver);
    block(u,-3.176,1.45,.15)
   }
   for(let k=-2;k<=2;k++){
    box(x+k*.38,2.507,-3.478,.369,.476,.018,red?0xf9ecd3:0x4a4a38);
    if(k===0)panel(x,2.501,-3.465,.34,.385,0,W,surface(128,144,(g,r,t)=>{
     r(0,0,128,144,red?'#a42120':'#55513c');t(red?'丸亀':'相馬',64,71,54,114,'#fff9ee','bold')
    }))
   }
   box(x+1.709,1.387,-3.066,.714,1.098,.102,espresso);
   dish(x+1.71,1.389,-3.001,i,0,.638,1.024);
   for(const s of both){
    const u=x+s*1.71;
    box(u,1.037,-5.49,.611,.095,3.2,wood);
    for(let k=0;k<4;k++){
     const v=-6.746+k*.824;
     box(u,.621,v,.069,.763,.076,espresso);
     chair(x+s*1.188,v,-s,red?wood:espresso)
    }
    block(x+s*1.572,-5.49,1.252,3.2)
   }
  }
 }
 function chair(x,z,s,color){
  box(x,.707,z,.389,.074,.428,color);
  for(const d of both)for(const t of both)beam([x+d*.193,B,z+t*.211],[x+d*.146,.686,z+t*.156],.027,black);
  for(const t of both)beam([x+s*.16,.606,z+t*.172],[x+s*.227,1.106,z+t*.172],.034,color);
  box(x+s*.224,1.055,z,.043,.246,.419,color);
  plane(x,B+.018,z,.857,.904,pool)
 }
 function table(x,z,rows=1,color=wood,round=false){
  const d=rows*.722;
  plane(x,B+.016,z,2.31,d+.54,pool);
  if(round){for(const y of [.953,.971,.99,1.009])disk(x,y,z,.411,espresso,16)}
  else{box(x,.985,z,.737,.073,d,color);plane(x,1.023,z,.737,d,oak,color===wood?0xfff5eb:0x977755,1,d)}
  for(const delta of rows>1?[.32,-.32]:[0]){
   box(x,.63,z+delta*d,.083,.727,.086,black);
   box(x,.28,z+delta*d,.449,.065,.423,black)
  }
  for(let j=0;j<rows;j++)for(const s of both)
   chair(x+s*.611,z+(j-(rows-1)/2)*.722,s,color===wood?rows>2?black:wood:s===-1?0xd9d4cb:black);
  block(x,z,1.74,Math.max(.84,d+.02))
 }
 for(const x of [-62.31,-59.88])for(const z of [-5.45,-7.4])table(x,z,1,espresso,true);
 for(const x of [-57.16,-54.911])table(x,-5.027,2);
 table(-50.865,-5.766,4);
 for(const x of [-47.38,-44.961]){
  table(x,-5.072,2,espresso);
  table(x,-7.31,1,espresso,true);
  table(x,-10.684,2,espresso)
 }
 for(const x of [-42.395,-39.885,-36.54,-33.85,-31.842])table(x,-5.181,2,x< -37?espresso:wood);
 for(const x of [-60.2,-51.305,-35.33])for(const z of [-4.825,-5.67,-6.515]){
  const y=2.819+(z===-5.67?.116:0);
  box(x,(roof+y)/2,z,.021,roof-y,.021,0x896337);
  const p=(a,b)=>[x+.088*cos(a)*cos(b),y+.102*sin(b),z+.088*sin(a)*cos(b)];
  for(let j=0;j<8;j++)for(let k=-2;k<2;k++){
   const a=j*PI/4,b=k*PI/4;
   quad(p(a,b),p(a,b+PI/4),p(a+PI/4,b+PI/4),p(a+PI/4,b),k===-2?0xfad492:cream,lit)
  }
 }
 // Across from the dining room, 10 adjoins the EV lobby. 09 starts
 // beyond the break in the wall. Both have separate walk-up counters.
 // The escalator hall (yasudaLink.js) opens between -63.6 and -51.
 for(const [a,b] of [[hallWest,-63.6],[-30.5,hallEast]]){
  panel((a+b)/2,1.875,3.14,b-a,3.27,PI,W,pale,(b-a)/4);
  box((a+b)/2,.331,3.109,b-a,.18,.065,0x87735b)
 }
 for(const [x,ja,en] of [[-28.209,'階段','Stairs']]){
  box(x,1.462,3.107,1.992,2.446,.062,espresso);
  for(const s of both)panel(x+s*.446,1.412,3.059,.878,2.33,PI,W,oak);
  panel(x,2.891,3.053,2.179,.365,PI,W,sign(ja,en))
 }
 // Restrooms open off the west wall of the lift alcove.
 for(const [z,ja,en] of [[4.0,'お手洗い','Restrooms'],[5.22,'多目的トイレ','Accessible restroom']]){
  box(-50.96,1.462,z,.062,2.446,1.1,espresso);
  panel(-50.92,1.412,z,.98,2.33,H,W,oak);
  box(-50.9,1.05,z+.38,.04,.16,.06,0xbdbdb6);
  panel(-50.92,2.891,z,1.1,.365,H,W,sign(ja,en))
 }
 plane(-35.25,B,4.54,9.5,2.8,pale,W,2,.57);
 plane(-35.25,roof,4.54,9.5,2.8,lit,0xf0e3cf);
 panel(-35.25,1.875,5.935,9.5,3.27,PI,W,oak,4.2);
 box(-30.5,1.875,4.54,.12,3.27,2.8,W,pale);
 for(const [i,a,b,z] of vendors.slice(8)){
  const w=b-a,x=(a+b)/2,rice=i===10;
  for(const u of [a+.074,b-.074]){
   box(u,1.875,4.54,.148,3.27,2.8,W,rice?oak:steel,1.56,3.27);
   block(u,4.54,.148,2.8)
  }
  box(x,3.026,3.158,w,.557,.237,rice?0xfff9e7:0xd7de00,lit);
  panel(x,3.023,3.023,Math.min(w-.11,3.25),.445,PI,W,labels[i-1]);
  box(x,.723,z+.407,w-.11,.967,.818,rice?0x8d6644:0x222222);
  box(x,1.218,z+.413,w-.11,.069,.823,0xf2e6d4);
  block(x,5.39,w,1.12);
  for(let j=0;j<(rice?2:6);j++){
   const u=x+(.5+j-(rice?1:3))*.85;
   dish(u,2.136,5.884,i,PI,.718,.953,j);
   box(u,1.294,z+.225,.746,.077,.394,espresso);
   for(let k=0;k<4;k++){
    box(u+(k-1.5)*.179,1.413,z+.192,.136,.178,.132,rice?cream:0xdca951);
    box(u+(k-1.5)*.179,1.39,z+.162,.092,.109,.086,rice?0x221e1b:0x935c31)
   }
   spot(u,roof,3.787)
  }
  panel(x,1.526,z+.026,w-.226,.617,PI,W,glazing);
  box(x,1.841,z+.233,w-.17,.049,.483,silver)
 }
}
