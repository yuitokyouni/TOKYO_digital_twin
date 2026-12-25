// The inner elevation of Meiji Seimei Kan. Arcade mouths face +X, so screen
// right on this wall is -Z. Sizes and spacing are estimates from corridor views.
const {PI,sin,cos}=Math,H=PI/2,W=0xffffff;
function finishes(surface){
 const granite=surface('gallery-bush-hammered',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#d1c6b2');
  for(let j=0;j<48000;j++){
   const x=R()*w,y=R()*h;
   r(x,y,1+R()*3,1+R()*2,R()>.5?'#67584925':'#fffff84c');
   if(j%6===0)r(x,y+2,2,.9,'#fff7e649')
  }
 });
 const ashlar=surface('gallery-courses',768,768,(g,w,h,r,R)=>{
  for(let i=0;i<8;i++)for(let j=-1;j<3;j++){
   const x=(j+.5*(i%2))*256,y=i*96,v=201+Math.round(R()*9);
   r(x,y,256,96,'rgb('+v+','+(v-10)+','+(v-25)+')');
   r(x,y,256,2,'#716457');r(x,y+2,256,1,'#ffedd4');r(x,y,1.6,96,'#887969')
  }
  for(let i=0;i<55000;i++)r(R()*w,R()*h,2,2,R()>.5?'#493f3522':'#fff7df5a')
 });
 const light=surface('gallery-amber',512,512,(g,w,h,r,R)=>{
  const a=g.createLinearGradient(0,0,0,h);
  ['#453422','#a07947','#ffdb81','#d09f54','#49351e','#968059','#e4bb6c','#3e2e21'].forEach((c,i)=>a.addColorStop(i/7,c));
  r(0,0,w,h,a);r(0,138,w,8,'#fff6ba');r(0,147,w,25,'#66502d');
  for(let i=0;i<16;i++)r(i*32,0,21,h,R()>.5?'#fffeda11':'#20180814');
  for(let i=0;i<3;i++){
   r(i*170,0,18,h,'#201c176e');r(i*170+19,0,4,h,'#fbfbda4d');
   r(i*170+28,95,114,15,'#fff8d359');r(i*170+24,111,114,2,'#ffefd5');
   r(i*170+58,241,77,121,'#180f0d4e')
  }
 });
 const sash=surface('gallery-high-sash',320,512,(g,w,h,r,R)=>{
  const a=g.createLinearGradient(0,0,20,h);
  ['#282c2e','#76736a','#4b5050','#797e77','#41403a'].forEach((c,i)=>a.addColorStop(i/4,c));
  r(0,0,w,h,a);
  for(let j=0;j<33;j++)r(0,j*16,w,1.5,'#f9f2d724');
  for(const x of [0,69,154,239,307]){r(x,0,13,h,'#373831');r(x,0,3,h,'#a49c87')}
  for(const y of [0,108,296,450,497]){r(0,y,w,14,'#282823');r(0,y,w,3,'#ae9976')}
 });
 // A cut-out casting stands clear of the pane. Draw the raised edges,
 // recess and highlight in three passes rather than tessellating each curl.
 function filigree(g,x,y,s,ink){
  g.save();g.translate(x,y);g.scale(s,s);
  const stroke=(a,b,c,d,e,f,m,n)=>{g.beginPath();g.moveTo(a,b);g.bezierCurveTo(c,d,e,f,m,n);g.stroke()};
  const curl=(x,y,r,a,dir)=>{
   g.beginPath();
   for(let j=0;j<=50;j++){
    const q=r*(1-j/55),t=a+dir*j*.18;
    g.lineTo(x+q*cos(t),y+q*sin(t))
   }
   g.stroke()
  };
  g.lineJoin='round';g.lineCap='round';
  for(const [off,width,color] of [[3,11,'#29231a'],[0,9,ink],[-2,2,'#f9deb1']]){
   g.save();g.translate(off,off);g.strokeStyle=g.fillStyle=color;g.lineWidth=width;
   for(const side of [-1,1]){
    g.save();g.scale(side,1);
    stroke(0,145,13,85,171,65,130,-74);
    stroke(2,-117,38,-54,131,-63,130,-74);
    curl(84,-92,49,.39,-1);curl(84,97,48,-.88,1);curl(69,3,44,.76,-1);
    stroke(26,121,99,47,132,39,146,93);
    stroke(7,-77,96,-42,106,63,16,30);
    stroke(4,-117,68,-152,56,-73,14,-94);
    for(let i=0;i<4;i++)stroke(8,-136,25+21*i,-161,35+i*18,-139,9,-130);
    stroke(0,-55,46,-67,7,92,0,104);
    g.restore()
   }
   g.beginPath();g.ellipse(0,-83,16,19,0,0,2*PI);g.fill();
   g.beginPath();g.ellipse(0,131,18,12,0,0,2*PI);g.fill();g.restore()
  }
  g.restore()
 }
 const grille=surface('gallery-antique-grille',512,612,(g,w,h,r)=>{
  filigree(g,256,358,1.18,'#b8a482');
  g.save();g.translate(256,358);
  for(let s=0;s<4;s++){
   r(-233,-233,466,46,'#4f422f');r(-235,-234,470,6,'#cbb89e');r(-235,-193,470,7,'#cbb89e');
   for(let j=-5;j<5;j++){
    g.beginPath();
    for(const [x,y] of [[0,8],[40,8],[40,33],[11,33],[11,19],[29,19],[29,24]])g.lineTo(j*46+x,-231+y);
    g.lineWidth=6;g.strokeStyle='#e0d3b6';g.stroke()
   }
   g.rotate(H)
  }
  g.restore();
  for(const k of [-1,1]){
   g.save();g.translate(256,120);g.scale(k,1);
   for(let i=0;i<6;i++){
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(28+i*24,-135+i*21,33+i*32,0);g.lineWidth=9;g.strokeStyle='#ad9777';g.stroke()
   }
   g.restore()
  }
 });
 grille.alphaTest=.42;
 const fan=surface('gallery-fanlight',768,384,(g,w,h,r)=>{
  filigree(g,384,252,.81,'#715033');
  for(const k of [-1,1]){
   g.save();g.translate(384,384);g.scale(k,1);
   for(const [v,c] of [[21,'#241a12'],[8,'#806143']]){
    g.lineWidth=v;g.strokeStyle=c;g.beginPath();g.moveTo(0,-365);g.lineTo(0,0);
    g.quadraticCurveTo(135,-16,146,-164);g.bezierCurveTo(168,-287,263,-287,263,-162);g.quadraticCurveTo(263,-61,339,-38);g.lineTo(373,-38);g.stroke()
   }
   for(let i=0;i<3;i++){
    const x=[121,242,198][i],y=[-76,-70,-204][i],a=[77,66,67][i];
    for(const [v,c] of [[17,'#241a12'],[6,'#806143']]){
     g.lineWidth=v;g.strokeStyle=c;g.beginPath();
     for(let j=0;j<60;j++)g.lineTo(x+(a-j)*cos(j*.15),y+(a-j)*sin(j*.15));g.stroke()
    }
   }
   g.restore()
  }
 });
 fan.alphaTest=.43;
 const directory=surface('gallery-century-court',448,768,(g,w,h,r,R)=>{
  r(0,0,w,h,'#8a724c');r(6,6,436,756,'#c2a778');r(10,10,428,748,'#967d53');
  g.fillStyle='#211d18';g.textAlign='center';g.font='bold 58px Georgia,serif';
  g.fillText('CENTURY',224,80);g.fillText('COURT',224,130);
  g.font='22px Georgia,serif';g.fillText('M A R U N O U C H I',224,164);
  r(53,200,342,492,'#251e19');
  for(let j=0;j<6;j++)for(let k=0;k<2;k++){
   const x=61+k*168,y=208+j*80;
   r(x,y,64,73,j%2?'#804725':'#5b3830');r(x+67,y,94,73,'#ede6db');
   for(let i=0;i<21;i++)r(x+R()*46,y+R()*52,12,11,['#753d24','#b19a69','#383129','#964432'][i%4]);
   for(let i=0;i<6;i++)r(x+77,y+13+i*9,48+R()*25,2,'#574c42')
  }
 });
 const flame=surface('gallery-lantern',128,256,(g,w,h,r)=>{
  const l=g.createRadialGradient(62,140,13,64,137,122);
  ['#fffdea','#ffe6a8','#e0a94d','#71543a','#392919'].forEach((v,i)=>l.addColorStop(i/4,v));
  r(0,0,w,h,l);r(49,190,30,65,'#6b4c26');r(53,166,22,31,'#e7bb68');
  g.fillStyle='#fffef1';g.beginPath();g.ellipse(64,138,24,38,0,0,2*PI);g.fill()
 });
 return {granite,ashlar,light,sash,grille,fan,directory,flame}
}
export function galleryStone({box,beam,quad,panel,surface,solid,lathe,shade},{B,south}){
 const {granite,ashlar,light,sash,grille,fan,directory,flame}=finishes(surface);
 const court=south-7.1,end=B+5.1,step=(court-end)/12,mid=(B+south)/2,D=south-B;
 const C=0xe1d5bd,iron=0x4a382a,gold=0xb59a71,frame=0x998668;
 const face=(x,y,z,w,h,c,m)=>panel(x,y,z,w,h,H,c,m);
 // The upper courses and recessed office windows turn the corner from the atrium.
 panel(1.003,18.1,mid,D,25.8,H,W,ashlar,D/4.72,25.8/4.72);
 for(const [y,h,x,col] of [[5.27,.15,1.17,C],[5.42,.13,1.22,0xaca18b],[5.62,.23,1.25,C],[6.3,.16,1.17,C],[24.33,.18,1.17,C],[25.1,.38,1.19,C],[25.55,.24,1.22,0xaca18b],[26,.47,1.25,C],[30.64,.44,1.17,C]]){
  box(.97,y,mid,2*(x-.97),h,D,col)
 }
 for(let i=0;i<21;i++){
  const z=B+(i+.5)*D/21;
  for(let k=0;k<=5;k++){
   const y=k===5?28.18:8.24+k*3.53;
   face(1.018,y,z,2.03,2.81,0x514738);face(1.033,y,z,1.77,2.57,W,sash);
   box(1.063,y-1.369,z,.24,.151,2.138,C);
   if(!k)box(1.046,y+1.413,z,.16,.183,2.126,C)
  }
  if(i)box(1.036,15.39,z-D/42,.173,17.8,.646,W,ashlar,4.72,4.72)
 }
 // Rusticated granite courses with a real setback at each bed joint.
 const floor=.207,spring=2.81,radius=1.387,outer=radius+.484;
 function pier(a,b){
  const z=(a+b)/2,d=b-a;
  box(.753,2.74,z,.51,5.074,d,0x857a66);
  for(let j=0;j<11;j++){
   const y=floor+(j+.5)*.452;
   panel(1.07,y,z,d,.432,H,W,granite,d/1.32,.323,j*.27,.1*j);
   box(1.03,y-.208,z,.079,.019,d,0xafa492);
   const offset=(j%2?.28:.68)*d;
   if(d>1.1)face(1.073,y,a+offset,.008,.427,0x817866)
  }
  for(const [y,h,x,c] of [[.433,.45,1.213,C],[.682,.066,1.239,0xb5a992],[.753,.084,1.199,C],[.822,.054,1.159,0xb5a992],[.869,.057,1.123,C]])
   box((x+.85)/2,y,z,x-.85,h,d,c)
 }
 function lantern(z){
  const y=2.55,x=1.366;
  box(1.103,y-.366,z,.099,.261,.194,iron);
  beam([1.09,y-.478,z],[x,y-.321,z],.082,frame);
  box(1.234,y-.302,z,.325,.078,.112,iron);
  lathe(x,z,[[y-.424,.015],[y-.37,.047,gold],[y-.303,.025,iron],[y-.225,.088,iron],[y-.189,.165,frame],[y-.166,.138,iron],[y+.162,.141,W,flame],[y+.199,.169,iron],[y+.278,.051,frame],[y+.342,.019,iron]],6);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   box(x+.138*sin(a),y,z+.138*cos(a),.022,.378,.022,iron);
   beam([x+.138*sin(a),y-.185,z+.138*cos(a)],[x+.041*sin(a),y-.302,z+.041*cos(a)],.026,gold)
  }
 }
 function opening(z,door){
  const c=door?iron:frame,base=door?floor:1.244;
  const p=(x,r,t)=>[x,spring+r*sin(t),z-r*cos(t)];
  const frameDepth=.592,back=.423;
  // Intrados, wedge joints and upper fillets. Each bay is hollow down to its sill.
  for(let i=0;i<18;i++){
   const a=i*PI/18,b=(i+1)*PI/18;
   const A=p(1.07,outer,a),E=p(1.07,outer,b);
   quad(E,A,[1.07,5.24,A[2]],[1.07,5.24,E[2]],W,granite,(E[2]-A[2])/1.32,(5.24-A[1])/1.32,-E[2]/1.32);
   quad(p(1.07,radius,a),A,E,p(1.07,radius,b),i%3?W:0xf8f6f3,granite,.38,.218);
   quad(p(1.074,radius,a),p(1.074,outer,a),p(1.074,outer,a+.006),p(1.074,radius,a+.006),0x908472);
   quad(p(back,radius,a),p(1.07,radius,a),p(1.07,radius,b),p(back,radius,b),0xcac1af,granite,.53,.18);
   quad(p(frameDepth,radius-.089,a),p(frameDepth,radius,a),p(frameDepth,radius,b),p(frameDepth,radius-.089,b),c);
   if(door){
    quad(p(.61,1.022,a),p(.61,1.107,a),p(.61,1.107,b),p(.61,1.022,b),iron);
    if(i%2===0)beam(p(.61,1.07,a),p(.61,radius,a),.037,iron)
   }
  }
  for(let i=6;i<=10;i++){
   const y=floor+i*.452;
   const edge=Math.sqrt(Math.max(0,outer*outer-(y-spring)**2));
   if(!edge)face(1.074,y,z,2*outer,.028,0x988976);
   else for(const s of [-1,1])face(1.074,y,z+s*(edge+outer)/2,outer-edge,.028,0x988976)
  }
  // Opaque glazing behind the arch masks the old shell even at a grazing angle.
  const top=spring+radius,h=top-base;
  face(back,base+h/2,z,2*radius+.025,h+.01,W,light);
  for(const s of [-1,1])box(.738,spring,z+s*(radius+.242),.658,.018,.484,0xaa9b84);
  for(const s of [-1,1]){
   const edge=z+s*radius;
   box(.745,(spring+floor)/2,edge+s*.242,.64,spring-floor,.484,W,granite,1.32,1.32);
   for(let k=0;k<6;k++){
    face(1.069,floor+k*.452,edge+s*.242,.483,.029,0x8c806f);
    panel(.752,floor+k*.452,edge-s*.003,.63,.026,s>0?PI:0,0x8c806f)
   }
   box(.526,(base+spring)/2,edge-s*.046,.208,spring-base,.096,c);
   if(!door)box(.55,(base+spring+1.274)/2,z+s*.448,.172,spring-base+1.274,.109,frame)
  }
  if(door){
   face(.638,spring+.511,z,2.044,1.022,W,fan);
   box(.611,spring,z,.133,.139,radius*2,iron);
   for(const s of [-1,1]){
    const u=z+s*.541;
    box(.521,1.518,u,.236,2.624,1.059,iron);
    face(.642,1.65,u,.682,1.909,0x966d55,light);
    for(const k of [-1,1]){
     box(.65,1.65,u+k*.355,.047,1.951,.042,0x705034);
     box(.573,1.501,z+s*(1.131+.09*k),.233,2.579,.112,iron)
    }
    for(const y of [1.257,1.485])box(.713,y,u,.048,.031,.878,gold);
    box(.681,1.53,z+s*1.198,.154,2.689,.092,0x372820)
   }
   box(.805,.214,z,.906,.023,2.774,0xb3a999);
   return
  }
  box(.743,(base+floor)/2,z,.666,base-floor,2.778,W,granite,1.32,1.32);
  for(const [y,h,d,c] of [[.429,.442,.44,C],[.681,.063,.338,0xbaad94],[.753,.084,.389,C],[.824,.059,.317,C],[1.146,.141,.49,C],[1.238,.073,.523,0xe7dacc]])
   box(.784,y,z,.423+d,h,2*outer,c);
  for(let k=-1;k<=1;k++){
   const u=z+k*.888;
   face(.755,1.851,u,.861,1.102,W,grille);
   box(.696,1.332,u,.143,.051,.887,c);box(.69,2.17,u,.129,.034,.874,c)
  }
  for(const k of [-1,1]){
   box(.666,1.787,z+k*.444,.206,1.031,.071,0xcbbda2);
   box(.643,3.136,z+k*.439,.089,1.761,.056,0xcabd9f)
  }
  box(.583,2.732,z,.116,.068,2.667,c);
  for(const side of [-1,1])panel(.606,1.844,z+side*1.274,.313,1.135,side>0?PI:0,W,grille)
 }
 let cursor=B;
 for(let i=0;i<=12;i++){
  const z=i===12?court:end+i*step;
  pier(cursor,z-outer);
  if(i&&i%2===1)lantern((cursor+z-outer)/2);
  opening(z,i===12);cursor=z+outer
 }
 pier(cursor,south);
 const x=1.75,z=court-1.43;
 box(x,.231,z,.63,.048,.4,0x7a623d);
 box(x,.943,z,.59,1.399,.063,0x71593e);
 for(const a of [PI,0])panel(x,.966,z+(a?-.034:.034),.572,1.332,a,W,directory);
 shade(x,z,.975,.626,.217);
 solid(x,z,.63,.4)
}
