// Southbound sequence: Otemachi Building, Metro brick passage, OOTEMORI
// lobby with an offset stair and two escalators. See sim/oteNorthBank.js.
import {northRise,northFlights,northLeft,northRight,mzBank} from '../sim/oteNorthBank.js';
const {PI,sin,cos}=Math,H=PI/2,W=0xffffff;
const y=z=>northRise(z)-4.35;
export function drawNorthBank({tools,surface,flat,steel}){
 const {box,quad,beam,panel,finish}=tools('OOTEMORI　丸ノ内線側の上り口');
 const finishStone=surface(512,384,(g,r,t,grad)=>{
  r(0,0,512,384,grad(0,0,0,384,['#584631','#907c63','#af967c','#90806c','#72604d']));
  for(let i=0;i<570;i++){
   const v=i*52.425%384;
   r(0,v,512,1.4,grad(0,v,512,v,[i%2?'#37342b19':'#fce2b900','#ffefcf20','#392b1d12']))
  }
  const spot=g.createRadialGradient(253,105,0,255,154,168);
  spot.addColorStop(0,'#ffe2b5b0');spot.addColorStop(1,'#ffe2b500');r(0,0,512,384,spot);
  for(let x=0;x<512;x+=128)r(x,0,1.3,384,'#332e27');
  for(let j=0;j<384;j+=96)r(0,j,512,1.1,'#463d35');
  r(0,375,512,9,'#4e4339')
 });
 const brick=surface(384,320,(g,r,t,grad)=>{
  r(0,0,384,320,'#5c4e36');
  for(let j=0;j<22;j++)for(let i=-1;i<16;i++){
   const x=i*24+(j%2)*12;
   r(x,j*14.6,23.1,13.9,['#9d8b68','#7f6e4d','#807452','#b3a382','#8a784f'][(j*29+i*18+j*i+120)%5]);
   r(x,j*14.6,23,1,'#fff7df52')
  }
  r(0,0,384,320,grad(0,0,0,320,['#fffbbb80','#fffdef15','#3327125c','#30261a83']))
 });
 const cap=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,['#af9e89','#efe3d2','#ecdecb','#bcaa96']));
  for(let i=0;i<256;i+=128){r(i,0,1,256,'#4a4338');r(0,i,256,1,'#464137')}
 });
 const tile=surface(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,384,0,['#978570','#dfcaa9','#f7eace','#dbccb6','#978570']));
  for(let i=0;i<384;i+=64){r(i,0,1,384,'#56483489');r(0,i,384,1,'#56483489')}
  for(let i=0;i<4200;i++)r(i*187.47%384,i*234.22%384,1,1,i%2?'#99643e35':'#fff4df77')
 });
 const slate=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,['#756a5c','#c8bda9','#d3c3aa','#ad9b84','#8c7e6d']));
  for(let i=0;i<256;i+=64){r(i,0,1,256,'#473a2c94');r(0,i,256,1,'#473a2c94');r(i,0,5,32,'#4b4035');r(i+5,0,4,32,'#8e583c')}
 });
 const tread=surface(256,128,(g,r,t,grad)=>{
  r(0,0,256,128,'#15191b');
  for(let i=0;i<256;i+=4)r(i+1,0,2,128,'#4d5355');
  r(0,0,256,128,grad(0,0,256,0,['#c1def74a','#0003','#b4c6ce34','#0003','#c1def74a']));
  r(0,116,256,12,'#f1c95c')
 });
 const glass=surface(256,160,(g,r,t,grad)=>{
  r(0,0,256,160,grad(0,0,116,160,['#819593','#e1f9f8','#8cacae','#e5f4f7']));
  for(let i=-10;i<256;i+=122){r(i,0,1,160,'#113537');r(i+2,0,2,160,'#fcfdff')}
 });
 glass.transparent=true;glass.opacity=.31;glass.depthWrite=false;
 const stepStone=surface(512,64,(g,r,t,grad)=>{
  r(0,0,512,64,grad(0,0,512,0,['#776859','#c4b8a8','#d4cbbc','#c1b7a8','#837666']));
  for(let i=0;i<512;i+=128)r(i,0,1,64,'#514432');
  for(let i=0;i<2800;i++)r(i*167.54%512,i*101.4%64,1.5,1.2,i%2?'#5b4d3d50':'#fff9df5c');
  r(0,56,512,8,'#443d33')
 });
 const strip=(x,u,z,v,h,c,m=flat,s=1,d=1)=>quad([x,h,v],[u,h,v],[u,h,z],[x,h,z],c,m,s,d);
 // Define each floor, wall and soffit from the same thresholds. No base
 // ramp is rendered through the treads. End faces close the lobby returns.
 function span(z,v,a,b,c,d,mat,ground=tile){
  const p=y(z),q=y(v),raise=z< -530?.014:0,ceiling=z< -530?3.22:3.28;
  for(const [x,u] of [[a,c],[b,d]])quad([x,p-.025,z],[u,q-.025,v],[u,q+3.3,v],[x,p+3.3,z],W,mat,(v-z)/3.7,1);
  quad([a,p+ceiling,z],[b,p+ceiling,z],[d,q+ceiling,v],[c,q+ceiling,v],z< -530?0xbba58c:0xe0d2bf,cap,(b-a)/3.5,(v-z)/3.2);
  if(ground)quad([c,q+raise,v],[d,q+raise,v],[b,p+raise,z],[a,p+raise,z],W,ground,1,(v-z)/3.9);
  for(let k=z+.88;k<v;k+=1.68)for(const x of [(a+c)/2+.61,(b+d)/2-.61]){
   box(x,y(k)+ceiling-.034,k,.148,.055,.148,0x675f52,flat);
   box(x,y(k)+ceiling-.07,k,.105,.033,.105,0xfffee2,flat)
  }
 }
 for(const [z,v] of [[-540,-530],[-530,-527],[-527,-525.7],[-525.7,-524.5]]){
  span(z,v,northLeft(z),northRight(z),northLeft(v),northRight(v),z< -530?finishStone:brick,z< -530?slate:z===-527?tile:null)
 }
 for(const [z,v] of [[-524.5,-519.3],[-519.3,-514.5],[-514.5,-504]])
  span(z,v,-4,3,-4,3,finishStone,z===mzBank.top?null:tile);
 span(-504,-501,-4,3,-.43,3.58,finishStone);
 const head=(northLeft(-530)+northRight(-530))/2;
 panel(head,y(-530)+3.24,-530,4.01,.086,0,0x705f4d,flat);
 for(const [a,b] of [[-4,northLeft(-524.5)],[northRight(-524.5),3]])
  panel((a+b)/2,y(-524.5)+1.64,-524.5,b-a,3.28,0,W,finishStone,(b-a)/3.6);
 // Two limestone flights at the station threshold and a broader divided
 // stair at the tower end. Each solid extends down to the next tread.
 for(const {top,bottom,count} of northFlights){
  const tower=top===mzBank.top,dz=(bottom-top)/count;
  for(let i=0;i<count;i++){
   const z=top+i*dz,v=z+dz,h=y((z+v)/2);
   const a=tower?-4:northLeft(z),b=tower?-.2:northRight(v);
   quad([a,h,v],[b,h,v],[b,h,z],[a,h,z],W,stepStone);
   quad([a,h-.207,v],[b,h-.207,v],[b,h,v],[a,h,v],tower?0xa39887:0x8e7d64,flat);
   panel((a+b)/2,h-.021,v+.003,b-a,.032,0,0x4b4338,flat);
   if(i===0)panel((a+b)/2,h+.055,z,b-a,.114,0,0x948777,flat);
   if(tower)for(const [l,r] of [[-.2,1.3],[1.3,3]]){
    strip(l,r,z,v,h,W,tread);
    quad([l,h-.207,v],[r,h-.207,v],[r,h,v],[l,h,v],0x282a28,flat);
    if(!i)panel((l+r)/2,h+.055,z,r-l,.114,0,0x262627,flat)
   }
  }
  const rails=tower?[-3.87,-2.1,-.43]:[northLeft(top)+.16,northRight(top)-.16];
  for(const x of rails){
   const u=tower?x:x+(bottom-top)*.0484;
   for(const h of [.68,.92])beam([x,y(top)+h,top],[u,y(bottom)+h,bottom],.045,0xd1cdc1);
   for(let j=0;j<=2;j++){
    const z=top+j*(bottom-top)/2,a=(x*(2-j)+j*u)/2;
    box(a,y(z)+.398,z,.044,1.04,.044,0xbfb5a8,steel)
   }
  }
  for(const z of [top-.285,bottom+.285]){
   const l=tower?-3.8:northLeft(z)+.1,r=tower?-.51:northRight(z)-.1;
   for(let i=0;i<5;i++)strip(l,r,z+i*.048-.12,z+i*.048-.097,y(z)+.009,tower?0xe8dfcc:0xe2b642)
  }
 }
 // The return curve sits outside the incline; landing plates and both
 // glass balustrades are separate from the moving tread surfaces.
 const {top,bottom}=mzBank;
 for(const z of [top-.36,bottom+.36])strip(-.2,2.98,z-.36,z+.36,y(z)+.008,0xbcbab1,steel);
 for(const x of [-.2,1.3,2.8]){
  const w=x<0?.333:.15;
  for(const side of [-1,1]){
   const a=x+side*w/2,b=x+side*.037;
   quad([a,y(top)-.13,top],[a,y(bottom)-.13,bottom],[a,y(bottom)+.145,bottom],[a,y(top)+.145,top],0x444341,flat);
   quad([b,y(top)+.096,top],[b,y(bottom)+.096,bottom],[b,y(bottom)+.92,bottom],[b,y(top)+.92,top],W,glass,2,1)
  }
  for(const [h,c,size] of [[.14,0xc6c6ba,w],[.84,0xb2bbb0,.06],[.92,0x191c1f,.082]])
   beam([x,y(top)+h,top],[x,y(bottom)+h,bottom],size,c);
  for(const [z,s] of [[top,-1],[bottom,1]]){
   const h=y(z);
   box(x,h+.084,z+s*.145,w,.199,.35,0x43413d,steel);
   let prev=[x,h+.92,z];
   for(let i=1;i<=10;i++){
    const a=PI*i/10,next=[x,h+.54+.38*cos(a),z+s*.38*sin(a)];
    // Slightly overlap the ends of the rail segments at each bend.
    beam([x,prev[1]+.06*(prev[1]-next[1]),prev[2]+.06*(prev[2]-next[2])],
     [x,next[1]+.06*(next[1]-prev[1]),next[2]+.06*(next[2]-prev[2])],.081,0x191c1f);
    if(i<=5){
     const low=a=>[x,h+.54-(a[1]-h-.54),a[2]];
     quad(prev,next,low(next),low(prev),W,glass)
    }
    prev=next
   }
  }
 }
 for(let j=0;j<=4;j++){
  const z=top+j*1.18;
  box(-.5,y(z)+2.99,z,7,.46,.19,0x282624,flat);
  box(-.5,y(z)+2.753,z,6.98,.014,.124,0x49453f,flat)
 }
 // The broad lobby and its freestanding advertising pier interrupt the
 // direct line between the brick station corridor and the escalators.
 const h=y(-521.8);
 box(.44,h+1.64,-522,1.6,3.28,1.6,W,finishStone,1.6,3.28);
 for(const x of [-.352,1.232])box(x,h+1.64,-522.799,.027,3.27,.018,0x40372c,flat);
 box(.44,h+.041,-522,1.625,.082,1.625,0x564636,flat);
 box(2.12,h+1.64,-521.405,1.76,3.28,.41,W,finishStone,3.2,3.28);
 const notice=surface(256,296,(g,r,t,grad)=>{
  r(0,0,256,296,grad(0,0,0,296,['#ffd955','#ffec88','#ffedc4']));
  r(0,16,256,31,'#be3525');t('お買い物・お食事で',128,31,21,242);
  t('ポイントが貯まる！',128,76,31,242,'#a12811');
  for(let j=0;j<3;j++){
   const x=46+j*82;
   g.fillStyle=['#ed783b','#a82324','#308758'][j];g.beginPath();g.arc(x,171,37,0,PI*2);g.fill();
   t(['CAFE','LUNCH','SHOP'][j],x,171,15,62)
  }
  t('OOTEMORI',128,254,27,212,'#38241c');r(0,279,256,17,'#af482d')
 });
 panel(.44,h+1.7,-522.815,1.18,1.28,PI,W,notice);
 panel(-.375,h+1.7,-522,1.29,1.52,-H,W,notice);
 const logo=surface(384,96,(g,r,t)=>{
  r(0,0,384,96,'#bbab91');
  for(let i=0;i<5;i++){
   g.beginPath();g.moveTo(50,48);g.arc(50,48,36,i*PI*.4,(i+1)*PI*.4);g.fillStyle=['#e67e23','#11967e','#f8f4e9','#b4ca4d','#257b67'][i];g.fill()
  }
  t('OOTEMORI',235,46,39,267,'#2e2925')
 });
 panel(2.12,h+1.75,-521.624,1.64,.41,PI,W,logo);
 panel(-3.983,h+1.84,-522.2,2.1,.525,H,W,logo);
 panel(-3.983,h+1.66,-520.3,1.14,1.35,H,W,notice);
 const directory=surface(256,512,(g,r,t)=>{
  r(0,0,256,512,'#202326');t('B2F',57,45,38,93);t('FLOOR GUIDE',167,45,18,139);
  r(15,81,226,224,'#e1dccd');
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(i!==1||j!==1)
   r(32+40*i,102+62*j,32,j===1?38:52,['#be8355','#ba9858','#8ca18a','#65788f'][(i+j)%4]);
  t('大手町駅　丸ノ内線 →',125,363,19,231);
  t('← 東西線　都営三田線',125,416,19,231);
  t('OOTEMORI',129,475,22,217,'#ddc99f')
 });
 panel(-3.98,y(-511)+1.4,-511.5,.96,1.92,H,W,directory);
 // The shop shutters and framed advertising recess distinguish the
 // Otemachi Building approach from the brick station stair.
 const doors=surface(512,320,(g,r,t,grad)=>{
  r(0,0,512,320,grad(0,0,512,170,['#5b443b','#c2b197','#564c40','#c9bdad','#9e8c77']));
  for(let i=0;i<6;i++){
   const a=i*84;
   r(a+9,24,69,272,'#372f29');
   r(a+13,26,61,254,grad(0,24,0,301,['#1d2323','#3a322c','#696353','#393735','#262427']));
   for(let k=0;k<7;k++)r(a+13,35+35*k,61,3,'#a6987b5f');
   r(a+13,123,61,58,'#bfb6ad');r(a+13,171,61,10,'#8b382b');
   if(i===4||i===0)t('薬',a+42,147,36,42,'#95342d')
  }
  r(0,274,512,30,'#6e2b20');r(0,304,512,16,'#382f28')
 });
 panel(northLeft(-535.9)+.032,3.09,-535.9,7.94,2.87,H+.0483,W,doors,1.4);
 for(const z of [-538,-535.4,-532.8]){
  const x=northRight(z)-.067;
  panel(x,2.207,z,2.6,.1,-H+.0485,0x6d4b31,flat)
 }
 for(const [a,b] of [[-530,-527],[-527,-525.7],[-525.7,-524.5]]){
  for(const side of [1,-1]){
   const edge=side>0?northRight:northLeft;
   beam([edge(a)-side*.093,y(a)+2.89,a],[edge(b)-side*.093,y(b)+2.89,b],.176,0xfff4c7)
  }
 }
 const ad=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,256,384,['#1f3c78','#39659e','#7eacdb','#e0f6f7']));
  r(12,12,232,360,'#2439665a');t('GALLERY',128,97,38,218);t('大手町の風景',128,152,29,228);
  for(let j=0;j<15;j++)r(j*17,235+j*57%87,15,143,'#203960');
  t('OTEMACHI',128,340,24,208)
 });
 for(const z of [-538.2,-535.75,-533.3]){
  const x=northRight(z)-.029;
  panel(x,3.28,z,1.31,1.85,-H+.0485,0x211d1c,flat);
  panel(x-.02,3.28,z,1.2,1.74,-H+.0485,W,ad)
 }
 const sign=(text,sub,color,arrow)=>surface(512,96,(g,r,t)=>{
  r(0,0,512,96,'#1a2023');t(arrow,44,48,50,67);r(88,14,8,68,color);
  t(text,300,34,32,377);t(sub,300,73,18,380,'#d2d3cd')
 });
 const tozai=sign('東西線　千代田線　都営三田線','Tozai / Chiyoda / Toei Mita Line','#039dd2','↑');
 const maru=sign('丸ノ内線　半蔵門線','Marunouchi / Hanzomon Line','#e84f36','↑');
 for(const [x,z] of [[-.05,-537],[.42,-525.87],[.08,-506]]){
  const a=y(z)+2.73;
  box(x,a,z,3.13,.6,.14,0x262523,flat);
  panel(x,a,z-.08,3.06,.55,PI,W,tozai);
  panel(x,a,z+.08,3.06,.55,0,W,maru)
 }
 panel(.43,h+2.74,-521.185,1.54,.295,0,W,sign('丸ノ内線　半蔵門線','Marunouchi / Hanzomon Line','#eb4d38','←'));
 panel(.44,h+2.744,-522.823,1.47,.293,PI,W,sign('東西線　千代田線','Tozai / Chiyoda Line','#039dd2','→'));
 for(let i=0;i<4;i++){
  const v=i*.05;
  strip(-1.18+v,-1.156+v,-524.09,-519.59,h+.011,0x968b7b);
  strip(-1.24,.5,-524.095+v,-524.069+v,h+.013,0x8f877a);
  strip(.35+v,.376+v,-524.5,-524.09,h+.008,0x8f877a);
  strip(-1.18+v,-1.156+v,-514.2,-504.04,y(-504)+.012,0x968b7b);
  strip(-1.175,.82,-504.19+v,-504.164+v,y(-504)+.014,0x8f877a);
  strip(.66+v,.686+v,-504.04,-501,y(-504)+.012,0x968b7b)
 }
 finish()
}
