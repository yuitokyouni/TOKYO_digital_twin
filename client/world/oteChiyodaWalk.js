// Chiyoda line public concourse. The finishes follow the photographed
// station; bay lengths and the extent of the glass screen are estimates.
const {PI,cos,sin}=Math,H=PI/2,W=0xffffff;
const palette={
 C:['#04a474','千代田線','Chiyoda Line'],
 Z:['#8b74bb','半蔵門線','Hanzomon Line'],
 M:['#e74233','丸ノ内線','Marunouchi Line'],
 T:['#08a4d5','東西線','Tozai Line'],
 I:['#176bb6','都営三田線','Toei Mita Line']
};
export function roundel(g,t,x,y,d,id){
 g.beginPath();g.arc(x,y,d*.435,0,PI*2);g.fillStyle='#fcfffb';g.fill();
 g.strokeStyle=palette[id[0]][0];g.lineWidth=.13*d;g.stroke();
 const c='#171e23';
 if(id.length===1)t(id,x,y+1,d*.52,d*.51,c);
 else{
  t(id[0],x,y-.14*d,.30*d,.41*d,c);
  t(id.slice(1),x,y+.15*d,.26*d,.48*d,c)
 }
}
function directions(ink,ids){
 return ink(1024,128,(g,r,t,grad)=>{
  r(0,0,1024,128,grad(0,0,0,128,['#252632','#161927','#101321']));
  t('↑',61,61,112,91);
  for(const [i,s] of [...ids].entries()){
   const x=168+295*i,[,jp,en]=palette[s];
   roundel(g,t,x,64,87,s);
   t(jp,x+143,46,39,175);t(en,x+143,92,22,169);
   if(i<2)r(x+235,31,2,66,'#898b91')
  }
 })
}
function glow(g,r,x,y,w,h,color){
 g.save();g.translate(x,y);g.scale(w,h);
 const light=g.createRadialGradient(0,0,0,0,0,1);
 light.addColorStop(0,color);light.addColorStop(1,'#fff0');
 r(-1,-1,2,2,light);g.restore()
}
// Distinct slabs of grey marble. Rotate the mineral folds independently
// on each slab, with alternating pale courses and a thin dark stone inlay.
function marble(ink){
 return ink(672,672,(g,r,t,grad)=>{
  let seed=71663;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pixels=g.createImageData(672,672);
  if(!pixels?.data)return;
  for(let j=0;j<8;j++)for(let i=0;i<4;i++){
   const base=183+22*rand(),angle=rand()*PI,dx=cos(angle),dy=sin(angle),phase=rand()*6.28;
   for(let y=0;y<84;y++)for(let x=0;x<168;x++){
    const l=(x*dx+y*dy)/26+phase,m=(x*dy-y*dx)/23;
    const a=m+sin(l+1.7*sin(m*.87))+sin(3*l+m+phase)*.23;
    const wave=6*cos(4*a+phase)+4*cos(a*11)+3*cos(a*21.2+2*sin(l*6));
    const grain=(rand()-.5)*13;
    let v=base+grain+wave+6*sin(.5*l+m);
    if(y<15)v=216+.3*grain+.25*wave;
    if(!(j%2)&&y<7)v=139+grain+wave*.6;
    if(x===0||y===0)v*=.84;
    const k=((j*84+y)*672+i*168+x)*4;
    pixels.data[k]=v+2;pixels.data[k+1]=v+1;pixels.data[k+2]=v;pixels.data[k+3]=255
   }
  }
  g.putImageData(pixels,0,0);
  r(0,0,672,672,grad(0,0,672,0,['#15162266','#11162305','#fff2','#11162305','#15162266']));
  for(const y of [168,504])for(const x of [114,343,561])glow(g,r,x,y,127,142,'#fffcf649')
 })
}
// Painted ceiling modules with recessed tracks and spotlight spill.
function ceiling(ink){
 return ink(768,320,(g,r,t,grad)=>{
  r(0,0,768,320,grad(0,0,768,0,['#a8a7a8','#d2cebf','#e3e1d5','#d7d4c9','#b9b9b6']));
  for(const x of [0,384,766])r(x,0,2,320,'#524f48');
  r(0,0,768,2,'#484647');r(0,160,768,1,'#625f59');
  r(77,149,614,22,'#a9a59f');r(79,151,610,18,'#0d0f16');
  r(80,151,608,3,'#393638');
  for(const x of [120,302,466,648]){
   glow(g,r,x,160,108,119,'#fffce14b');glow(g,r,x,160,27,27,'#ffffffe2');
   g.fillStyle='#fffffc';g.beginPath();g.arc(x,160,7,0,2*PI);g.fill()
  }
  for(const x of [28,740])glow(g,r,x,160,71,158,'#fffae460')
 })
}
function finishes(ink){
 const station=ink(176,512,(g,r,t,grad)=>{
  r(0,0,176,512,grad(0,0,0,512,['#60665c','#373f38','#43493c','#283127']));
  roundel(g,t,88,137,64,'C');t('千代田線',88,208,28,133);t('Chiyoda Line',88,237,17,125);
  r(144,0,32,512,grad(144,0,176,0,['#ffdeb600','#ffefc78c','#fff9dd']))
 });
 const passage=ink(288,512,(g,r,t,grad)=>{
  r(0,0,288,512,grad(0,0,0,512,['#a19c92','#d7d2c8','#ccc8bd','#b3b0a6','#7d7d78']));
  glow(g,r,144,174,170,214,'#fffef76b');
  r(0,0,2,512,'#595a5b');r(2,0,2,512,'#e4dfd9');r(0,486,288,26,'#666660')
 });
 const cladding=ink(224,512,(g,r,t,grad)=>{
  r(0,0,224,512,grad(0,0,224,0,['#1a1c21','#252831','#34373a','#1f2228']));
  for(const y of [42,189,325])glow(g,r,116,y,139,110,y===189?'#ead4a714':'#bfcfee31');
  r(0,0,3,512,'#11151b');r(3,0,1,512,'#7e8894');r(0,488,224,24,'#16171a');
  r(0,73,224,4,'#171819');r(0,79,224,1,'#676a6b')
 });
 const pier=ink(160,384,(g,r,t,grad)=>{
  r(0,0,160,384,grad(0,0,0,384,['#7e9381','#4d6052','#3b4b3e','#374439','#485745']));
  r(0,0,160,384,grad(0,0,160,0,['#181e1858','#b8c5ae19','#292b230a']));
  r(22,0,2,384,'#1b2a208a');r(24,0,1,384,'#acb5a56a');
  glow(g,r,81,-14,72,125,'#ffffdd80')
 });
 const grille=ink(160,112,(g,r,t,grad)=>{
  r(0,0,160,112,'#17191c');
  for(let i=4;i<108;i+=6)r(4,i,152,4,grad(0,i,0,i+4,['#c1bcb1','#7f7b73','#605f5b']))
 });
 const frosted=ink(224,240,(g,r,t,grad)=>{
  r(0,0,224,240,grad(0,0,0,240,['#b5d6ceaa','#cae4e0ce','#86b4b5ef','#a6cfcbe0']));
  for(let i=0;i<224;i+=4){r(i,0,1,240,'#3366694a');r(i+2,0,1,240,'#fff9e944')}
  r(0,1,224,3,'#fff8dd6e');r(0,233,224,7,'#426057')
 });
 frosted.transparent=true;frosted.opacity=.94;frosted.depthWrite=false;
 const round=ink(224,400,(g,r,t,grad)=>{
  r(0,0,224,400,grad(0,0,224,0,['#85857e','#bcbeb8','#e8e6dd','#c7c7c3','#8b8c8b']));
  for(const x of [24,118,198])r(x,0,1,400,'#777b78');
  r(0,0,224,400,grad(0,0,0,400,['#33271741','#fff3','#2d302f13','#1b1b1951']));
  r(0,376,224,24,'#51524f')
 });
 const lightbox=ink(256,400,(g,r,t,grad)=>{
  r(0,0,256,400,grad(0,0,0,400,['#e3ebf2','#fff','#fff','#f4f4f4','#eef2f8']));
  r(0,0,256,400,grad(0,0,256,0,['#5476943f','#fff0','#fff2','#fff0','#56748033']));
  r(0,0,3,400,'#9ba2ab');r(252,0,4,400,'#898d8d')
 });
 return {station,passage,cladding,pier,grille,frosted,round,lightbox}
}

function fareHall({tools,ink,h,steel,flat},m){
 // The central gate opens to the west. The visible interior is scenery.
 const k=tools('日比谷通り方面改札',-221,-478,-H);
 const b=(x,y,z,w,l,d,c,s=flat)=>k.box(x,h+y,z,w,l,d,c,s);
 const p=(x,y,z,w,l,s,c=W)=>k.panel(x,h+y,z,w,l,0,c,s);
 const gate=ink(1560,104,(g,r,t,grad)=>{
  r(0,0,1560,104,grad(0,0,0,104,['#cbc8c3','#fffef6','#f2f0ec']));
  const dark='#16252a';
  r(14,10,218,84,'#006a80');t('東京メトロ',123,36,30,203);t('Tokyo Metro',123,71,26,203);
  t('日比谷通り方面改札',573,32,47,615,dark);t('Hibiya-dori Gate',573,78,29,512,dark);
  r(906,13,2,78,'#bdbcb7');t('千代田線',1119,32,47,279,dark);t('Chiyoda Line',1119,78,29,279,dark);
  roundel(g,t,1340,52,86,'C11')
 });
 const depth=ink(512,128,(g,r,t)=>{
  r(0,0,512,128,'#151b22');r(0,116,512,12,'#079879');
  t('← 代々木上原　　綾瀬 →',256,46,39,479);
  t('Yoyogi-uehara                 Ayase',256,89,21,450)
 });
 const ic=ink(88,136,(g,r,t)=>{
  r(0,0,88,136,'#10202b');r(0,0,88,49,'#be4078');
  t('IC',44,23,38,78);t('↑',44,91,61,67,'#65ff96')
 });
 const board=ink(228,312,(g,r,t)=>{
  r(0,0,228,312,'#f8f2e6');r(0,0,228,46,'#354049');t('お知らせ',114,23,25,180);
  for(let j=0;j<3;j++){
   const y=62+81*j;
   r(10,y,207,19,j?'#b74d3e':'#08795e');
   for(let i=0;i<5;i++)r(14,y+28+i*9,191-(i*49+j*12)%42,4,'#80847b')
  }
 });
 p(-2,1.52,-6.6,39.97,3.04,m.passage,0xbfbfbf);
 for(let i=-2;i<=2;i++)p(i*1.86,1.54,-6.49,1.73,1.48,m.lightbox,0xb8c0bd);
 for(const side of [-1,1]){
  b(4.31*side,1.55,-2.66,.28,3.1,5.96,0x535653);
  b(2.73*side,1.57,-3.78,.78,3.14,.77,W,m.round);
  b(2.13*side,3.056,-3.11,.22,.031,5.82,0xfffaed);
  b(5.93*side,1.53,-.21,3.72,3.08,.37,0x2d3230);
  b(5.97*side,1.44,.015,3.23,1.91,.12,0x111b22);
  for(let j=-1;j<=1;j++)p(5.97*side+j,1.44,.086,.92,1.68,board);
  const end=side<0?22:18;
  for(const [x,d] of [[8.51,1.47],[(10.6+end)/2,end-10.6]]){
   b(x*side,1.57,-.23,d,3.16,.415,0x313937);
   k.panel(x*side,h+1.57,.009,d,3.14,0,W,m.cladding,Math.round(d/1.5))
  }
  b(9.8*side,1.58,-.29,1.6,3.15,.53,0x363935);
  p(9.8*side,1.57,.009,1.62,3.14,m.passage);
 }
 b(0,2.68,-4.41,4.71,.53,.166,0x293230);
 p(0,2.68,-4.319,4.63,.48,depth);
 b(0,2.74,.37,8.42,.62,.19,0x253233);
 p(0,2.74,.477,8.35,.55,gate);
 for(let i=-3;i<=3;i++){
  const x=i*1.12;
  b(x,.497,.13,.34,.89,1.98,W,steel);
  b(x,.923,.13,.35,.131,2.02,0x282931);
  b(x,.965,.8,.346,.08,.493,0x3582a1);
  b(x,1.016,.788,.204,.033,.215,0xa3dcf1);
  b(x,.627,1.117,.327,.672,.068,i<0?0x435968:0xc4427f);
  p(x,.685,1.157,.26,.514,ic);
  b(x,.139,.126,.381,.213,2.03,0x3e454d);
  if(i===3)continue;
  for(const side of [-1,1])b(x+.56+side*.205,.66,.31,.372,.414,.042,0x364645)
 }
 for(const x of [-3.925,3.925])b(x,.57,.57,.29,1.112,1.41,0x7b8485,steel);
 b(0,.036,.08,8.07,.068,2.18,0x666862);
 k.solid(0,0,8.3,2.32);
 k.finish();
 return board
}

export function drawChiyodaWalk({tools,ink,flat,steel,h}){
 const m=finishes(ink),paving=marble(ink),roof=ceiling(ink);
 const notices=fareHall({tools,ink,flat,steel,h},m);
 const k=tools('千代田線　改札外コンコース');
 const b=(x,y,z,w,l,d,c,s=flat,u,v)=>k.box(x,h+y,z,w,l,d,c,s,u,v);
 const side=(x,z,y,d,l,s,dir=-1,c=W,u=1)=>k.panel(x,h+y,z,d,l,H*dir,c,s,u);
 const horizontal=(x,a,X,A,y,s,c=W,u=1,v=1)=>{
  k.quad([x,h+y,A],[X,h+y,A],[X,h+y,a],[x,h+y,a],c,s,u,v)
 };
 const west=-232.8,east=-224.8;
 const height=3.063;
 const whiteStone=ink(320,320,(g,r,t,grad)=>{
  r(0,0,320,320,grad(0,0,320,0,['#e5e2d9','#eeeae1','#dbd7ce','#d0cdc3']));
  for(let i=0;i<4;i++){
   r(i*80,0,1,320,'#a7a399');r(0,i*80,320,1,'#a7a399')
  }
 });
 // The service wall on the west alternates glass-fronted display cases
 // with solid service doors and small clerestory panels above them.
 for(let j=0;j<55;j++){
  const z=-548.7+j*2.6,light=j>=17&&j%9<5;
  side(west+.025,z,1.55,2.6,3.10,m.cladding,1,W,2);
  if(light){
   b(west+.06,1.53,z,.12,2.735,2.535,0x151a1f);
   for(const i of [-1,1]){
    side(west+.132,z+.591*i,1.54,1.115,2.557,m.lightbox,1);
    b(west+.14,1.54,z+1.185*i,.05,2.65,.043,0x515962)
   }
  }else{
   side(west+.049,z,2.822,2.49,.33,m.passage,1,j<17?0x43464b:0x859295);
   if(j%4===1){
    b(west+.053,1.66,z,.08,1.34,2.14,0x14171d);
    for(const i of [-1,0,1])side(west+.104,z+i*.686,1.66,.632,1.241,m.cladding,1,0xcecdcb);
    side(west+.117,z,2.474,1.84,.14,m.grille,1,0x6c6964)
   }
   if(j%9===7){
    for(const i of [-1,1])side(west+.087,z+.49*i,1.57,.862,1.317,notices,1,0xd5d3ce)
   }
  }
 }
 b(west+.085,.074,-478.5,.142,.145,143,0x272627);
 // Large panels without muntins on the north section; the line-name
 // plaque and its adjacent warm reveals are separate from the wayboards.
 side(east-.02,-525,1.55,50,3.1,m.passage,-1,W,32);
 for(const z of [-544,-534.5,-521.7,-509.1]){
  b(east-.1,1.58,z,.177,3.161,1.188,0x2d342d);
  side(east-.203,z,1.555,1.185,3.11,m.station);
  b(east-.213,1.543,z+.557,.069,3.08,.07,0xffefd7);
  for(const y of [.441,2.631]){
   b(east-.089,y,z-2.04,.105,.57,.925,0x66635c);
   side(east-.155,z-2.04,y,.901,.541,m.grille)
  }
 }
 // Segmented floor and ceiling keep the spatial index local even in
 // the software renderer. Long seams are continuous across material changes.
 for(let i=0;i<22;i++){
  const a=-550+6.5*i,A=a+6.5;
  horizontal(west,a,east,A,.013,paving);
  horizontal(west,a,east,A,height,roof,W,1,2);
  horizontal(east,a,-214,A,.011,whiteStone,0xe9e8e2,3,2);
  horizontal(east,a,-214,A,height,roof,0xecebea,1.35,2)
 }
 // Behind the half-height glass there is a second row of round piers,
 // a back wall and a shadowed light rail, not a reflection photograph.
 side(-214.13,-433.5,1.55,53,3.1,m.passage,-1,0xb2b8b7,31);
 for(const z of [-407.055,-459.945,-499.95,-549.95]){
  b(-219.4,1.53,z,10.82,3.1,.097,0xbab9ad,m.passage,1.55,3.08)
 }
 const step=52.9/35;
 for(let i=0;i<=35;i++){
  const z=-459.95+i*step;
  b(east,1.57,z,.114,3.13,.083,0x343638);
  b(east-.06,1.56,z-.024,.021,3.057,.015,0x919391);
  if(i===35)break;
  side(east,z+step*.5,.773,step-.076,1.391,m.frosted);
  b(east,1.475,z+step*.5,.074,.036,step,0x555b58);
  if(i%4===1){
   const x=-219.15;
   for(let j=0;j<16;j++){
    const q=PI*j/8,r=q+PI/8;
    const at=(a,y)=>[x+.68*cos(a),h+y,z+.68*sin(a)];
    k.quad(at(q,0),at(r,0),at(r,3.091),at(q,3.091),W,m.round,1/16,1,j/16)
   }
   b(x,3.036,z,.155,.052,2.976,0xfff9de)
  }
 }
 for(const [a,A] of [[-550,-500],[-460,-407]])k.solid((east-214)*.5,(a+A)*.5,-214-east,A-a);
 k.solid(-217.5,-480,7,40);
 k.solid(west+.065,-478.5,.13,143);
 b(east,.048,-433.5,.119,.095,53,0x44403b);
 // A shallow strip of reflected warm light separates the gate hall
 // and the line of frosted screens from the through aisle.
 const trim=ink(96,96,(g,r,t,grad)=>{
  r(0,0,96,96,grad(0,0,96,0,['#cecabd','#e8e2cf','#fff3d5','#fffdf9','#fff7eb','#e8dfc8','#d2cdbc']))
 });
 horizontal(east-.636,-500,east+.12,-407,height-.021,trim);
 b(east-.292,height-.034,-453.5,.068,.031,93,0xfffef7);
 const shadow=ink(128,128,(g,r)=>glow(g,r,64,64,64,64,'#222519ae'));
 shadow.transparent=true;shadow.opacity=.8;shadow.depthWrite=false;
 for(const z of [-496,-490,-484,-472,-466]){
  const x=-225.1;
  horizontal(x-1.7,z-1.7,x+1.7,z+1.7,.019,shadow);
  b(x,1.548,z,1.242,3.076,1.282,W,m.pier);
  b(x,.107,z,1.263,.184,1.302,0xcccbc1,steel);
  k.solid(x,z,1.264,1.305);
  side(x-.632,z,1.697,.21,.245,notices);
  side(x-.625,z-.55,1.63,.025,2.865,m.cladding)
 }
 // Tactile branch into the fare bank. The unbroken longitudinal line
 // belongs to the shared station path.
 const bar=ink(96,96,(g,r)=>{
  r(0,0,96,96,'#dba930');
  for(let i=0;i<4;i++){
   r(3,6+i*24,90,12,'#b68625');r(3,5+i*24,90,8,'#f5cb54')
  }
 });
 horizontal(-230.5,-478.16,-222.57,-477.84,.026,bar,W,24);
 const warning=ink(96,96,(g,r)=>{
  r(0,0,96,96,'#eab942');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const x=10+i*19,y=10+j*19;
   for(const [dy,c] of [[1,'#bc8d24'],[-1,'#ffdb65']]){
    g.beginPath();g.arc(x,y+dy,5,0,2*PI);g.fillStyle=c;g.fill()
   }
  }
 });
 for(const x of [-230.5,-222.68])horizontal(x-.32,-478.32,x+.32,-477.68,.029,warning,W,2,2);
 // Overhead directions face both ways. Through to the south are the
 // Chiyoda, Tozai and Mita lines; the north end leads to Z and M.
 const north=directions(ink,'CZM'),south=directions(ink,'CTI');
 for(const z of [-536,-512,-465,-426]){
  b(-229.205,2.803,z,4.173,.514,.144,0x191d21);
  for(const d of [-1,1])k.panel(-229.205,h+2.803,z+d*.083,4.121,.476,d>0?0:PI,W,d>0?north:south)
 }
 k.finish();
 return {paving,roof}
}
