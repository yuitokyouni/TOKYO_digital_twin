// Otemachi Building B2, main cafe. The roundel sits against the stair cheek.
// https://store.starbucks.co.jp/detail-432/
// https://medcare-tora.com/access/ (Otemachi route, photos 1–2)
// https://stabatrip.work/tokyo/otemachi-bill/ (main entrance, not the annex)
const {PI,cos,sin}=Math,W=0xffffff,black=0x171619;
function circle(g,x,y,a,b,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fill()
}
function roundel(g,r,t,grad){
 // An illuminated green disc, crown and alternating bands of glass.
 const pale=grad(0,0,0,512,['#f5ffff','#d8fffa','#c1e0fa']);
 const green=grad(0,0,0,512,['#007e54','#009565','#005744']);
 circle(g,256,256,253,253,'#0e171a');
 g.translate(256,256);g.beginPath();g.arc(0,0,242,0,PI*2);g.clip();g.fillStyle=green;g.fill();
 const poly=points=>{
  g.fillStyle=pale;g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fill()
 };
 const star=[];
 for(let i=0;i<10;i++){
  const rad=i%2?20:45;
  star.push([rad*sin(PI*i/5),-179-rad*cos(PI*i/5)])
 }
 poly(star);
 poly([[-136,-128],[-73,-109],[-94,-154],[-30,-112],[0,-136],[30,-112],[94,-154],[73,-109],[136,-128],[88,-73],[0,-92],[-88,-73]]);
 circle(g,0,-28,47,61,pale);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  circle(g,22,-43,19,7,green);circle(g,22,-40,15,4,pale);
  circle(g,21,-32,10,3,green);
  g.fillStyle=pale;g.beginPath();g.moveTo(0,43);g.lineTo(33,40);
  g.bezierCurveTo(31,70,80,89,47,136);g.quadraticCurveTo(20,180,38,254);g.lineTo(-1,255);g.lineTo(-1,43);g.fill();
  for(let j=0;j<3;j++){
   g.beginPath();g.lineWidth=16;g.strokeStyle=pale;
   const x=55+33*j;
   g.moveTo(x,-77);g.bezierCurveTo(x+44,-37,x-44,3,x+9,71);
   g.bezierCurveTo(x+52,128,x-21,151,x+12,246);g.stroke()
  }
  for(let j=0;j<6;j++){
   const y=-16+36*j;
   g.lineWidth=15;g.strokeStyle=pale;g.beginPath();g.moveTo(151+10*sin(j),y);
   g.bezierCurveTo(182,y-28,211,y+21,259,y-15);g.stroke()
  }
  g.beginPath();g.moveTo(115,-68);g.quadraticCurveTo(166,-92,187,-153);
  g.quadraticCurveTo(195,-82,251,-48);g.quadraticCurveTo(178,-77,143,-43);g.fill();
  g.restore()
 }
 circle(g,0,7,15,4,green);
}
function upholstery(surface){
 return surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,'#38221e');
  for(let j=-1;j<6;j++)for(let i=-1;i<4;i++){
   const x=i*128+(j%2)*64,y=j*64;
   const m=g.createRadialGradient(x-16,y-19,1,x,y,58);
   m.addColorStop(0,'#744f40');m.addColorStop(.7,'#4a3029');m.addColorStop(1,'#33201b');
   g.fillStyle=m;g.beginPath();g.moveTo(x-63,y);g.lineTo(x,y-63);g.lineTo(x+63,y);g.lineTo(x,y+63);g.fill();
   circle(g,x,y+63,6,6,'#1f1514');circle(g,x-1,y+61,3,2,'#ae8771')
  }
 })
}
function finishes(surface){
 const ribs=surface(384,768,(g,r,t,grad)=>{
  r(0,0,384,768,grad(0,0,0,768,['#373639','#5d5954','#716760','#655953']));
  for(let x=0;x<384;x+=16){r(x,0,1.5,768,'#1e212063');r(x+2,0,1.5,768,'#f0dbc636')}
  for(let y=0;y<768;y+=85){r(0,y,384,1.5,'#13121347');r(0,y+2,384,1,'#c9aca436')}
  const halo=g.createRadialGradient(192,216,92,192,216,144);
  halo.addColorStop(0,'#001814e5');halo.addColorStop(.35,'#0010077b');halo.addColorStop(1,'#00181400');r(0,0,384,768,halo)
 });
 const disc=surface(512,512,roundel);disc.alphaTest=.5;disc.map.name='ote-starbucks-roundel';
 const label=surface(1024,128,(g,r,t,grad)=>{
  r(0,0,1024,128,grad(0,0,0,128,['#100f12','#201d1d','#110e11']));
  g.shadowBlur=15;g.shadowColor='#a6f5ff9c';g.fillStyle='#edfffd';
  g.font='900 85px "DejaVu Sans","Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('STARBUCKS COFFEE',512,67,943)
 });
 const safety=surface(256,256,(g,r,t)=>{
  r(0,0,256,256,'#f1eae2');r(4,4,248,92,'#c5242d');t('消 火 器',128,35,57,219);t('FIRE EXTINGUISHER',128,79,21,229);
  for(let j=0;j<3;j++){
   const x=5+84*j;r(x,114,77,75,'#c7bebb');r(x+3,117,71,69,'#fffff8');
   r(x+30,133,19,44,'#c31d1f');r(x+31,128,33,6,'#232326');
   for(let i=0;i<3;i++)r(x,197+i*14,66-i*6,6,'#828078')
  }
 });
 const wood=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#492e1e','#83522e','#aa7546','#e2ad64']));
  for(let i=0;i<256;i++){
   const dx=1.23*sin(i*8.79);r(i,0,1,256,dx>0?'#e7b47219':'#4e221220')
  }
  for(const [d,c] of [[15,'#4c301c'],[17,'#e8b277'],[22,'#785233'],[26,'#452f1e'],[28,'#bd9362']]){
   g.strokeStyle=c;g.lineWidth=2;g.strokeRect(d,d,256-2*d,256-2*d)
  }
 });
 const pool=surface(128,128,(g,r)=>{
  const glow=g.createRadialGradient(64,64,4,64,64,64);
  glow.addColorStop(0,'#fff1be');glow.addColorStop(1,'#ffba5c00');r(0,0,128,128,glow)
 });pool.transparent=true;pool.opacity=.36;pool.depthWrite=false;
 const pane=surface(256,512,(g,r,t,grad)=>{
  r(0,0,256,512,grad(0,0,67,512,['#829193','#ead9c1','#374146','#acb4b9']));
  r(0,411,256,41,'#f7fbeb64');r(15,0,5,512,'#fbfad27f');r(188,0,13,512,'#ffffff43');
  r(0,164,256,5,'#f2fcff8e')
 });pane.transparent=true;pane.opacity=.16;pane.depthWrite=false;
 const menu=surface(512,128,(g,r,t)=>{
  r(0,0,512,128,'#292727');
  for(let j=0;j<4;j++){
   const x=128*j;r(x,0,5,128,'#161413');
   t(['COFFEE','ESPRESSO','TEA','FOOD'][j],x+65,18,11,100);
   for(let i=0;i<7;i++){r(x+13,32+i*12,45+8*(i*j%5),3,'#cec1ac');r(x+98,32+i*12,14,3,'#e9e5d7')}
  }
 });
 return {disc,ribs,safety,pane,label,menu,pool,wood,leather:upholstery(surface)}
}
// The entrance, curved glass and counter scale along the wall. Keep the
// stair reveal, mounted sign and extinguisher at a fixed size.
export function drawStarbucks({tools,surface,flat,steel,originX,originZ,h,width=6}){
 const {quad,box,panel,beam,finish}=tools('スターバックス コーヒー 大手町ビル店',originX,originZ,PI/2);
 const {disc,ribs,safety,pane,label,menu,pool,wood,leather}=finishes(surface);
 const b=(x,y,z,w,l,d,c,m=flat)=>box(x,h+y,z,w,l,d,c,m);
 const face=(x,y,z,w,l,c,m=flat,...uv)=>panel(x,h+y,z,w,l,0,c,m,...uv);
 const at=(x,y,z)=>[x,h+y,z];
 function lathe(x,z,sides,rings){
  for(let i=0;i<sides;i++){
   const pt=([y,r],a)=>at(x+r*sin(a),y,z+r*cos(a));
   const a=i*PI*2/sides,d=(i+1)*PI*2/sides;
   for(let j=1;j<rings.length;j++){
    const lo=rings[j-1],hi=rings[j];
    quad(pt(lo,a),pt(lo,d),pt(hi,d),pt(hi,a),hi[2],flat)
   }
  }
 }
 b(-.825,1.595,-1.19,1.65,3.19,2.22,0x403d38);
 face(-.825,1.66,-.079,1.65,2.96,W,ribs);
 b(-.825,.092,-.08,1.65,.184,.042,0x2d2524);
 b(-.825,3.151,-.084,1.65,.078,.077,black);
 b(-.57,.43,-.066,.144,.207,.03,0x242022);
 face(-.57,.482,-.05,.071,.011,0xadaea8);
 const edge=(i,z)=>at(-.825+.451*sin(i*PI/20),2.26+.451*cos(i*PI/20),z);
 for(let i=0;i<40;i++)quad(edge(i,-.078),edge(i+1,-.078),edge(i+1,.026),edge(i,.026),i<9?0x353337:black,flat);
 face(-.825,2.26,.028,.92,.92,W,disc);
 // Red free-standing extinguisher on a shallow tray, with placard, valve
 // and black hose. The assembly remains on the shop side of the passage.
 const ex=-1.31;
 b(ex,.521,-.049,.028,.914,.026,0xad1922);
 b(ex,.889,-.03,.326,.297,.022,0x70141a);
 face(ex,.889,-.017,.315,.284,W,safety);
 lathe(ex,.037,14,[[0,.107],[.036,.107,0xc52126],[.047,.085,0xf12d32],[.437,.085,0xb1181c],[.483,.063,0xd32028],[.498,.022,0x862026],[.545,.022,0xc2ad82]]);
 b(ex+.017,.565,.029,.118,.019,.026,0x722021);
 face(ex,.251,.124,.108,.24,0xefe7d4);
 face(ex,.341,.126,.103,.051,0x13554f);
 for(let i=0;i<5;i++)face(ex,.285-i*.027,.126,.077,.009,i===0?0xb12421:0x77706b);
 const hose=[[0,.53],[-.072,.526],[-.105,.494],[-.12,.43],[-.118,.325]];
 for(let i=1;i<hose.length;i++)beam(at(ex+hose[i-1][0],hose[i-1][1],.05),at(ex+hose[i][0],hose[i][1],.05),.019,black);
 // The scale origin is at the south return of the main shop.
 const scale=(width-1.65)/7.85,X=u=>-width+scale*u;
 const slab=(u,y,z,w,l,d,c,m)=>b(X(u),y,z,w*scale,l,d,c,m);
 const front=(u,y,z,w,l,c,m,...uv)=>face(X(u),y,z,w*scale,l,c,m,...uv);
 const P=(u,y,z)=>at(X(u),y,z);
 slab(3.925,1.595,-2.26,7.85,3.19,.08,0x1d2129);
 slab(.033,1.537,-1.589,.066,2.949,1.42,0x2d2725);
 slab(4.375,3.101,-1.16,6.95,.176,2.26,0x634634);
 slab(4.375,.031,-1.16,6.95,.062,2.26,0x987557);
 slab(.48,.031,-1.59,.96,.062,1.3,0x987557);
 slab(.48,3.101,-1.59,.96,.176,1.3,0x654934);
 for(const u of [1.22,3.35,6.57]){
  quad(P(u-1.12,.072,-.08),P(u+1.12,.072,-.08),P(u+1.12,.072,-2.18),P(u-1.12,.072,-2.18),W,pool)
 }
 // Dark stiles sit in front of the clear door leaves. A narrow brass pull
 // on each leaf keeps the shop visually closed at the walk boundary.
 for(const u of [.9,1.25,2.36,3.4,4.44,5.58,7.79])slab(u,1.585,-.067,.086,3.17,.116,black);
 for(const u of [3.31,3.49])slab(u,1.042,.021,.026,.492,.039,0xe3ca97,steel);
 front(4.355,1.56,-.087,6.86,2.862,W,pane,4,1);
 slab(4.375,.104,-.075,6.95,.16,.128,black);
 slab(4.375,3.083,-.061,6.95,.169,.119,black);
 slab(3.416,2.829,-.08,4.332,.528,.16,black);
 front(3.416,2.829,.003,4.219,.496*scale,W,label);
 // Tangent return into the southern wall, with continuous dark skirting.
 for(let i=0;i<9;i++){
  const corner=(j,y,r)=>P(.9-r*cos(j*PI/18),y,-.96+r*sin(j*PI/18));
  for(const [lo,hi,r,c,m] of [[.024,.18,.897,black,flat],[.18,3,.875,W,pane],[3,3.175,.9,black,flat]]){
   quad(corner(i,lo,r),corner(i+1,lo,r),corner(i+1,hi,r),corner(i,hi,r),c,m,1/9,1,i/9,0)
  }
  for(const [y,c] of [[.064,0x987557],[3.012,0x634634]])
   quad(P(.9,y,-.969),corner(i,y,.887),corner(i+1,y,.887),P(.9,y,-.96),c,flat)
 }
 // A low timber ledge and opal globe mark the curved window.
 slab(.66,1.12,-1.161,.914,.062,.418,0xc99458);
 slab(.51,.577,-1.279,.086,1.044,.122,0x38231d);
 b(X(.694),2.72,-1.014,.013,.593,.013,black);
 lathe(X(.694),-1.014,12,[[2.158,.012],[2.192,.09,0xf6dfb2],[2.273,.134,0xfff4da],[2.344,.13,W],[2.424,.072,0xfff7e1],[2.439,.043,0xe3cd9c],[2.483,.034,black]]);
 face(X(.694),2.315,-.872,.566,.566,W,pool);
 // Raised timber panels and a lit rail above a continuous tufted bench.
 for(let j=0;j<2;j++){
  const x=6.106+j*1.13;
  front(x,2.377,-2.175,1.141,1.35,W,wood);
  slab(x,.465,-1.866,1.129,.149,.646,0x543124)
 }
 slab(6.68,1.697,-2.111,2.31,.106,.188,0x53301c);
 slab(6.68,1.647,-2.009,2.31,.03,.036,0xffdd92);
 front(6.68,1.074,-2.013,2.306,1.109,W,leather,3.46,1.48);
 front(6.68,1.665,-1.981,2.272,.308,W,pool);
 slab(6.68,.258,-1.889,2.281,.391,.551,0x422b22);
 slab(7.773,1.54,-1.126,.102,2.979,2.049,0xaf8c64);
 // Black menu boards behind the espresso bar. The cream paper cups
 // occupy a ledge between the brushed steel machines and timber front.
 slab(3.163,2.724,-2.136,4.72,.232,.158,0x483627);
 slab(3.163,2.58,-2.071,4.71,.036,.066,0xffdfa3);
 front(3.36,2.097,-2.13,4.049,.806,W,menu);
 front(3.23,2.583,-2.024,4.55,.482,W,pool);
 slab(3.226,.535,-1.841,4.511,.941,.71,0x452a1c);
 slab(3.226,1.025,-1.8,4.595,.096,.889,0x9f7f61);
 for(let j=0;j<5;j++)front(1.433+.899*j,.558,-1.481,.89,.845,0xb39a83,wood);
 for(const u of [2.48,4.367]){
  slab(u,1.29,-1.847,.84,.438,.487,0xa4a6a4,steel);
  slab(u,1.33,-1.586,.752,.235,.045,0x302e2e);
  for(const d of [-.22,0,.22]){
   slab(u+d,1.39,-1.55,.103,.058,.058,0xbdb9ae);
   slab(u+d,1.576,-1.956,.136,.128,.134,0xf3e2c8)
  }
 }
 function cup(u,y,z){
  lathe(X(u),z,9,[[y,.038],[y+.129,.049,0xe7d7bc],[y+.135,.054,0x473529],[y+.147,.046,0x231e1d],[y+.147,0,0x493c34]]);
  face(X(u),y+.065,z+.05,.044,.044,W,disc)
 }
 for(let i=0;i<4;i++)cup(2.976+i*.221,1.078,-1.474);
 for(const u of [6.07,7.224]){
  slab(u,.403,-1.352,.073,.687,.073,black);
  slab(u,.754,-1.352,.745,.068,.488,0xc18a56);
  slab(u,.412,-.732,.482,.082,.448,0x533327);
  for(const s of [-1,1])for(const q of [-1,1]){
   const x=u+s*.18;
   beam(P(x,.063,-.738+.184*q),P(x,q<0?.403:.831,-.737+.163*q),.033,black)
  }
  slab(u,.811,-.566,.462,.101,.049,0x362220)
 }
 cup(6.173,.789,-1.329);
 for(const u of [1.2,2.242,3.509,4.805,6.13,7.29]){
  lathe(X(u),-1.157,10,[[2.976,.001],[2.976,.076,0xfff3d1],[2.993,.104,0xefe1b7],[3.021,.104,black]])
 }
 finish()
}
