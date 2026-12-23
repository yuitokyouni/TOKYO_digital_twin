// C10. The south-facing stair along the Village and east-facing stair at
// Babasakimon are separate street structures. Only the landings are walkable.
// Positions are fitted to the walkable block, not measured door coordinates.
import {facadeTools,surface,masonry,glass} from './marunouchi.js';
const H=Math.PI/2,white=0xffffff,ink=0x293338,steel=0x929d9f,chrome=0xd0d6d5;
export const metroExits=[
 {id:'niju3',label:'二重橋前駅 3番出口',x:-207.78,z:277.9,yaw:0},
 {id:'niju1',label:'二重橋前駅 1番出口',x:-190.4,z:374.1,yaw:-H}
];

// One shared self-lit enamel, lettering and tread atlas. Independent drawings,
// using the silhouettes of the two canopies and the C10 wayfinding colours.
function artwork(){
 return surface('c10-wayfinding',1536,1024,(g,w,h,r,R)=>{
  const cyan='#009abc',navy='#152c3c',light='#f2f7f7',green='#009b71';
  function text(s,x,y,size,c=navy,width=w){
   g.fillStyle=c;g.font='bold '+size+'px Arial, "Hiragino Sans", "Yu Gothic", sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,width)
  }
  function dot(x,y,r,c){
   g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function mark(x,y,size){
   g.save();g.translate(x,y);g.scale(size/100,size/100);r(0,0,100,100,cyan);
   g.beginPath();g.moveTo(6,73);
   g.bezierCurveTo(12,62,13,28,28,28);g.bezierCurveTo(42,28,62,72,50,72);
   g.bezierCurveTo(38,72,58,28,72,28);g.bezierCurveTo(87,28,88,62,94,73);
   g.lineWidth=7;g.strokeStyle=light;g.stroke();g.restore()
  }
  r(0,0,w,h,'#161e23');
  for(const n of [1,3]){
   const y=n===1?0:208;
   r(0,y,1190,196,light);mark(15,y+13,170);
   text('二重橋前〈丸の内〉駅',526,y+71,86,navy,623);
   text('Nijubashimae (Marunouchi) Sta.',526,y+150,42,navy,620);
   dot(946,y+97,81,green);dot(946,y+97,64,light);
   text('C',946,y+77,65);text('10',946,y+128,43);
   r(1039,y,151,196,'#ffd335');
   text('出 口',1113,y+39,41);text(String(n),1113,y+123,124)
  }
  mark(1210,0,326);text('Tokyo Metro',1371,286,44,light,290);
  r(1210,344,326,140,cyan);text('エレベーター',1373,388,45,light);
  text('Elevator',1373,448,46,light);
  // The concourse is loaded separately. The upper flight tapers into an
  // indirect-lit stairwell so the street surface need not be excavated.
  const fade=g.createLinearGradient(0,448,0,h);
  for(const [t,c] of [[0,'#1a2226'],[.42,'#393b3b'],[1,'#999992']])fade.addColorStop(t,c);
  r(0,435,738,589,fade);
  for(let i=0;i<18;i++){
   const y=440+586*(i/18)**1.55;
   r(0,y,738,5,'#080d11d0');r(0,y+6,738,2,'#fff5e95c');
   for(const k of [18,708])r(k,y+3,11,3,'#e6b74f');
   for(let k=0;k<3;k++)r(21,y+9+k*2.8,694,1.2,'#1e222555')
  }
  const shade=g.createLinearGradient(0,0,738,0);
  for(const [p,c] of [[0,'#09111de6'],[.17,'#16191f62'],[.45,'#191b1e14'],[.85,'#11151b59'],[1,'#09111de6']])shade.addColorStop(p,c);
  r(0,435,738,589,shade);
  for(let k=0;k<4800;k++)r(R()*738,442+R()*580,2.8,1.4,R()>.55?'#14161c31':'#ffe4d81c');
  const depth=g.createLinearGradient(0,442,0,1024);
  depth.addColorStop(0,'#6d7374');depth.addColorStop(.08,'#303d42');
  depth.addColorStop(.4,'#53534d');depth.addColorStop(.76,'#222929');depth.addColorStop(1,'#0f161a');
  r(754,435,435,590,depth);
  for(let i=0;i<16;i++)r(754,448+35*i,435,2,'#03091140');
  for(let i=-3;i<=3;i++)r(969+i*66,440,2,570,'#0b171b55');
  r(794,646,351,54,'#263132');r(799,650,341,46,light);
  text('千代田線    Chiyoda Line',972,674,31,navy,312);r(799,688,341,9,green);
  for(const [a,b] of [[731,8],[909,3]])r(881,a,175,b,'#f9efc3');
  for(let i=0;i<14;i++){
   r(756,796+i*14,432,8,'#060f16');r(756,794+i*14,432,3,'#f4ddaf29')
  }
  r(756,980,432,44,'#151d21');
  // Tactile warning and guidance tiles.
  for(const y of [504,764]){
   r(1213,y,260,260,'#a57821');r(1216,y+3,255,255,'#deb64d');
   for(let i=0;i<5;i++){
    const x=1241+51*i;
    if(y===504)for(let j=0;j<5;j++){
     const v=y+26+j*51;dot(x,v+4,14,'#ae832f');dot(x,v,13,'#f4cc5c');dot(x,v-1,10,'#ffda67')
    }
    else{r(x-11,y+10,27,246,'#b48a35');r(x-13,y+6,23,243,'#f4ca52');r(x-13,y+6,4,241,'#ffe692')}
   }
  }
 })
}
function pavilion(scene,block,exit,atlas){
 const village=exit.id==='niju3',a=-exit.yaw,reach=2.7;
 const {box,panel,quad,beam,solid,finish}=facadeTools(scene,block,exit.label,
    exit.x-reach*Math.sin(a),exit.z-reach*Math.cos(a),a);
 const skin=masonry(false),frame=glass('post'),W=village?2.96:3.29,F=W/2,depth=village?6.12:6.88;
 const stone=village?0xcbd0cb:0xe0d5c1;
 const coord=(x,y,w,h)=>[(w-4)/1536,(h-4)/1024,(x+2)/1536,1-(y+h-2)/1024];
 const mark=coord(1210,0,326,326),name=coord(0,village?208:0,1190,196);
 function mat(x,y,z,w,d,uv,count=1,rows=1,across=false){
  for(let i=0;i<count;i++)for(let k=0;k<rows;k++){
   const l=x+w*(i/count-.5),b=l+w/count,s=z+d*(k/rows-.5),t=s+d/rows;
   if(across)quad([b,y,t],[b,y,s],[l,y,s],[l,y,t],white,atlas,...uv);
   else quad([l,y,t],[b,y,t],[b,y,s],[l,y,s],white,atlas,...uv)
  }
 }
 solid(0,-depth/2,W,depth);
 // Seat the stair on a granite apron across the seam of parcel and sidewalk.
 // The surveyed public paving does not reach the edge of the orthogonal
 // village model. Cover the gutter below both paved surfaces along the wall.
 const [l,r,b,t]=village?[-1.45,.03,-10.2,12.54]:[-.36,1.31,-12.74,12.6];
 quad([l,.134,t],[r,.134,t],[r,.134,b],[l,.134,b],0xc4c5c3,skin,(r-l)/4,(t-b)/6);
 box(0,.064,-depth*.5+.26,W+.07,.207,depth+.68,0xa09c8d);
 box(0,.237,.038,W-.12,.139,.67,0xaaa294);
 box(0,.319,-.25,W-.2,.22,.61,0x807e78);
 for(const [y,z] of [[.294,.38],[.415,.061]])box(0,y,z,W-.14,.026,.055,ink);
 mat(0,.435,-.13,W-.45,.31,coord(1213,504,260,260),8);
 mat(0,.174,.68,W-.35,.31,coord(1213,504,260,260),9);
 // Tie both warning strips into the pavement's existing linear tiles.
 const turn=village?3.76:2.97,guide=coord(1213,764,260,260),dots=coord(1213,504,260,260);
 mat(0,.173,1.59,.302,1.52,guide,1,5);
 mat(-turn/2,.173,2.5,turn-.3,.302,guide,Math.round(turn/.31)-1,1,true);
 for(const x of [-turn,0])mat(x,.176,2.5,.305,.305,dots);
 // Raised threshold, leading treads and angled nosings.
 for(let k=0;k<3;k++){
  const y=.405-k*.079,z=-.702-k*.29;
  box(0,y-.057,z,W-.38,.114,.29,[0x84817a,0x706e67,0x5b5954][k]);
  box(0,y,z-.135,W-.4,.015,.022,ink)
 }
 mat(0,.18,-(depth+1.36)/2,W-.31,depth-1.36,coord(0,442,738,582));
 box(0,1.574,-depth+.095,W-.036,2.85,.177,ink);
 panel(0,1.46,-depth+.193,W-.22,2.58,0,white,atlas,...coord(754,442,435,582));
 box(0,2.975,-depth/2,W,.19,depth+.04,village?ink:0x9e9c92);
 for(let j=0;j<5;j++)box(0,2.87,-.69-j*1.18,W-.13,.05,.032,steel);
 for(const side of [-1,1]){
  const x=side*(F-.11),u=side*(F-.336);
  // Panelled parapet with thin polished cap, handrails and returned ends.
  box(x,.677,-depth/2,.22,1.07,depth,stone,skin,5,5);
  box(x,1.23,-depth/2,.237,.072,depth,chrome);
  box(x,.255,-depth/2,.254,.192,depth+.024,ink);
  for(const d of [0,.205]){
   const y=1.288-d;
   beam([u,y,.36],[u,y,-.544],.048,steel);
   beam([u,y,-.544],[u,.19,-2.78+2*d],.049,steel);
   beam([u,y,.36],[u,y-.07,.42],.05,steel)
  }
  for(const z of [.396,-.52,-1.68])box(u,z<-1?.4:.737,z,.043,z<-1?.41:1.085,.049,steel);
  for(let j=0;j<=4;j++){
   const z=-(depth-.21)*j/4-.106;
   box(x,2.016,z,.141,1.635,.126,village?ink:0x867c6b);
   box(x+side*.073,2.018,z,.019,1.645,.091,steel)
  }
  box(x,2.71,-depth/2,.173,.34,depth,village?ink:0xa49985);
  box(x,1.628,-depth/2,.073,.04,depth,steel);
  // Open railings face the street. Far side abuts the host building.
  if(side>0){
   panel(x,1.925,-depth*.5,depth,1.35,-H,0xb6c5c6,frame,1,.5)
  }
  const t=side*.82;
  box(t,2.837,-depth*.5,.121,.056,depth-.69,steel);
  quad([t-.042,2.803,-depth+.36],[t+.042,2.803,-depth+.36],[t+.042,2.803,-.36],[t-.042,2.803,-.36],white,atlas,...coord(226,5,94,21))
 }
 // The village has a thin glazed canopy over a metal housing. Gate 1 has
 // a pale, deep parapet and only the modest backlit fascia.
 if(village){
  box(0,3.101,-depth*.5,W+.12,.102,depth+.36,steel);
  for(let j=0;j<6;j++)box(0,3.186,.084-j*1.21,W+.16,.07,.064,chrome);
  const visor=surface('c10-glazed',32,32,(g,w,h,r)=>r(0,0,w,h,'#9ecddd'));
  visor.transparent=true;visor.opacity=.48;visor.depthWrite=false;
  const edge=F+.1;
  for(const d of [edge,-edge])quad([-d,3.214,-.06],[d,3.214,-.06],[d,3.214,.756],[-d,3.214,.756],white,visor);
  for(let k=-1;k<=1;k++)box(k*(F+.056),3.217,.35,.057,.069,.807,chrome);
  box(0,3.216,.75,W+.21,.058,.046,0x708697);
  box(0,3.262,.756,W+.28,.064,.063,steel);
  for(const s of [-1,1])beam([s*(F-.09),2.92,-.22],[s*(F-.09),3.25,.74],.056,chrome)
 }else{
  box(0,3.136,-depth/2,W+.12,.441,depth+.21,stone,skin,4.9,4.9);
  box(0,3.389,-depth/2,W+.2,.073,depth+.25,0x928676);
  box(0,3.467,-depth/2,W+.15,.096,depth+.21,0xe3d7bd);
  box(0,2.955,-depth/2,W+.04,.095,depth+.15,0x655c50);
  for(let i=-1;i<=1;i++)box(i*.94,2.74,-.157,.056,.393,.048,ink)
 }
 const y=village?2.77:2.68,z0=village?.063:.155;
 box(0,y,z0-.137,W-.04,.585,.25,ink);
 panel(0,y,z0,W-.135,.503,0,white,atlas,...name);
 if(village){
  // Compact Metro blade on the street side of the glass canopy.
  const x=-F-.251,z=-.258;
  box(x,2.055,z,.089,3.79,.087,0x475258);
  box(x,.329,z,.168,.339,.169,steel);
  box(x,3.871,z,.754,.773,.245,ink);
  for(const s of [-1,1])panel(x,3.871,z+s*.13,.718,.731,s===1?0:Math.PI,white,atlas,...mark);
  solid(x,z,.13,.13);
  lift({box,panel,solid,coord},atlas,depth,F,frame,mark)
 }
 finish()
}

// Exit 3 has lift access. The street doorway and its setback are an estimate.
function lift({box,panel,solid,coord},atlas,depth,F,frame,mark){
 const z=-depth-1.393,X=-F-.012;
 solid(0,z,F*2,2.786);
 box(0,1.736,z,F*2,3.214,2.785,0x959fa0);
 box(0,3.353,z,F*2+.13,.114,2.873,steel);
 box(0,3.425,z,F*2+.09,.066,2.818,chrome);
 box(0,.244,z,F*2+.04,.26,2.801,ink);
 box(X,1.366,z,.079,2.458,1.748,ink);
 for(const s of [-1,1]){
  const u=z+s*.366;
  box(X-.048,1.339,u,.036,2.31,.725,chrome);
  panel(X-.073,1.449,u,.503,1.615,-H,0xc4d4d7,frame,.216,.402,.015,.036);
  box(X-.089,1.243,u,.017,.039,.493,steel);
  box(X-.037,1.391,z+s*.841,.137,2.5,.146,chrome);
  box(X-.023,1.768,z+s*1.242,.059,3.105,.056,steel)
 }
 box(X-.057,2.55,z,.12,.14,1.89,chrome);
 box(X-.079,2.55,z,.092,.089,.254,ink);
 box(X-.135,2.552,z,.018,.044,.048,0xe8bf63);
 box(X-.05,1.297,z+.999,.065,.437,.159,ink);
 box(X-.106,1.27,z+.999,.054,.068,.068,chrome);
 box(X-.076,2.935,z,.179,.518,1.548,ink);
 panel(X-.172,2.935,z-.531,.441,.441,-H,white,atlas,...mark);
 panel(X-.172,2.935,z+.227,.986,.441,-H,white,atlas,...coord(1210,344,326,140));
 box(X-.111,.133,z,.36,.085,1.89,steel)
}

export function nijubashi(scene,block){
 const atlas=artwork();
 for(const exit of metroExits)pavilion(scene,block,exit,atlas)
}
