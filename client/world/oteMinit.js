// Otemachi, concourse side of the repair counter. The inside is a display only.
const white=0xffffff,half=Math.PI/2,navy=0x153347,edge=0x101e29,brass=0xb8a589;
function dot(g,x,y,r,color){
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
}
function minitSign(ink){
 return ink(1024,144,(g,r,t,grad)=>{
  r(0,0,1024,144,grad(0,0,0,144,['#057d9f','#05bdeb','#02b4df','#008cb8']));
  for(const x of [97,920]){r(x,0,4,144,'#0085a7');r(x+4,0,2,144,'#58d2df')}
  dot(g,226,72,71,'#943849');dot(g,226,72,63,'#fffbed');
  // Cap, profile, overalls and the hands of the clock in the roundel.
  const blue='#00698f';
  dot(g,221,42,16,blue);dot(g,226,46,10,'#f5c9a3');r(204,32,36,6,blue);
  g.fillStyle=blue;g.beginPath();g.moveTo(210,55);g.lineTo(235,63);g.lineTo(242,131);g.lineTo(211,131);g.fill();
  g.strokeStyle=blue;g.lineWidth=8;g.beginPath();g.moveTo(221,64);g.lineTo(245,78);
  g.lineTo(267,67);g.moveTo(215,62);g.lineTo(195,96);g.stroke();
  t('MISTER MINIT',570,73,82,505,'#f2fcfc')
 })
}
// The same service artwork appears on the return and the battery display.
function services(ink){
 return ink(1024,640,(g,r,t,grad)=>{
  const brown='#492a20',red='#831e20',rim='#3c211b';
  const titles=['くつ','時計','バッグ','合かぎ'],sub=['修理・磨き','サービス','修理','作製'];
  const lists=[['かかと','つま先','靴みがき'],['電池交換','バンド交換','サイズ調整'],['持ち手','ファスナー','ほつれ縫い'],['住宅の鍵','ロッカー','自転車']];
  for(let i=0;i<4;i++){
   g.save();g.translate(256*i,0);
   r(0,0,256,640,'#151c20');r(5,4,246,628,grad(0,0,0,640,['#e2d0bb','#fff8e8','#d2c3ae']));
   t(titles[i],128,63,78,218,brown);t(sub[i],128,128,34,202,rim);
   g.save();g.translate(128,256);
   if(i===0){
    for(const y of [-24,28]){
     g.save();g.translate(0,y);g.rotate(.23);
     g.fillStyle=y<0?'#a66647':'#633426';g.strokeStyle=rim;g.lineWidth=4;
     g.beginPath();g.moveTo(-94,-42);g.quadraticCurveTo(-32,17,41,-12);
     g.bezierCurveTo(100,1,121,21,62,26);g.lineTo(4,26);g.lineTo(-71,-7);
     g.lineTo(-81,24);g.lineTo(-88,24);g.closePath();g.fill();g.stroke();g.restore()
    }
   }else if(i===1){
    r(-29,-95,58,190,'#382f2a');r(-24,-94,48,188,'#624435');
    dot(g,0,0,71,'#463831');dot(g,0,0,64,'#968474');dot(g,0,0,55,'#fff7de');
    for(let j=0;j<12;j++){g.rotate(Math.PI/6);r(-2,-50,4,8,brown)}
    g.rotate(-.9);r(-3,-27,6,31,brown);g.rotate(2.1);r(-3,-40,6,42,brown)
   }else if(i===2){
    g.strokeStyle=brown;g.lineWidth=10;g.beginPath();g.arc(0,-21,48,Math.PI,2*Math.PI);g.stroke();
    g.fillStyle='#ae4b2b';g.beginPath();g.moveTo(-76,-26);g.lineTo(76,-26);
    g.lineTo(99,69);g.lineTo(-99,69);g.closePath();g.fill();g.stroke();
    for(const x of [-48,48]){r(x-6,-36,12,95,'#653222');dot(g,x,-9,5,'#f9c956')}
   }else{
    g.rotate(-.73);r(-15,-23,30,112,'#736d66');r(-11,1,7,83,'#c8bdb4');
    for(let j=0;j<4;j++)r(11,27+j*15,8+j%2*9,8,'#736d66');
    dot(g,0,-42,49,'#494137');dot(g,0,-42,41,'#948e85');dot(g,0,-52,15,'#fff5e7')
   }
   g.restore();r(16,369,224,34,red);t('S E R V I C E',128,386,20,187);
   lists[i].forEach((s,j)=>{
    const y=432+j*61;t(s,128,y,27,185,rim);
    r(32,y+22,192,2,'#baaa92')
   });t('MISTER MINIT',128,608,20,162,red);g.restore()
  }
 })
}
function labels(ink){
 return ink(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,'#60282c');
  r(4,4,504,88,grad(0,0,0,96,['#eeae83','#fffee8','#fffbd6','#e79969']));
  t('S h o e  &  F o o t  C a r e',256,49,38,436,'#63443a');
  r(0,96,512,128,'#f7f3de');t('合 か ぎ',256,160,84,362,'#43372c');
  r(0,224,192,288,grad(0,224,0,512,['#bddbff','#79b4e2']));
  t('電池交換',96,256,38,165,'#165588');
  r(72,301,48,158,'#146097');dot(g,96,382,53,'#124874');dot(g,96,382,45,'#cbf2ff');
  g.strokeStyle='#235782';g.lineWidth=5;g.beginPath();g.moveTo(73,366);g.lineTo(96,382);g.lineTo(121,357);g.stroke();
  t('時計サービス',96,486,23,158,'#0e4978');
  r(192,224,320,288,'#fff6dc');r(198,230,308,72,'#a82c29');t('キャスター交換',352,266,37,272);
  dot(g,352,384,70,'#35312c');dot(g,352,384,47,'#bcb092');dot(g,352,384,19,'#564640');
  t('バッグ修理',352,480,36,222,'#5d301c')
 })
}
export function drawMinit(tools,ink,flat,steel,h,origin){
 const shop=tools('ミスターミニット',...origin,-Math.PI/2);
 shop.solid(0,-.92,2.14,1.94);
 const b=(x,y,z,w,l,d,c,m)=>shop.box(x,h+y,z,w,l,d,c,m);
 const p=(x,y,z,w,l,m,angle=0,u=1,v=1,left=0,top=0)=>shop.panel(x,h+y,z,w,l,angle,white,m,u,v,left,1-top-v);
 const sign=minitSign(ink),poster=services(ink),tags=labels(ink);
 sign.map.name='ote-minit-sign';
 // A swept corner joins the two visible faces of the light box and toe kick.
 function wrap(y,l,z,radius,color,m=flat){
  const left=-1.07+radius,back=z-radius;
  const point=(i,dy)=>[left-radius*Math.sin(i*half/8),h+y+dy,back+radius*Math.cos(i*half/8)];
  for(let i=0;i<8;i++){
   shop.quad(point(i+1,-l/2),point(i,-l/2),point(i,l/2),point(i+1,l/2),color,m);
   shop.quad([left,h+y+l/2,back],point(i+1,l/2),point(i,l/2),[left,h+y+l/2,back],color,m)
  }
  b((left+1.07)/2,y,z-.035,1.07-left,l,.07,color,m);
  b(-1.035,y,(back-1.97)/2,.07,l,1.97+back,color,m)
 }
 b(0,1.64,-1.942,2.116,3.28,.064,0xd2d0c3);
 b(1.043,1.64,-.944,.054,3.28,1.90,navy);
 b(0,2.957,-1.015,2.128,.646,1.903,0xbab5a6,flat);
 b(0,2.268,-1.025,2.03,.056,1.83,0xded8c5);
 for(const z of [-1.62,-.59])b(.01,2.228,z,1.65,.023,.161,0xfff9e6,flat);
 wrap(2.455,.388,.028,.119,edge);
 wrap(2.455,.294,.034,.112,0x04acd7);
 b(.014,2.455,-1.034,2.024,.336,1.819,edge);
 p(.059,2.455,.04,2.017,.294,sign);
 p(-1.075,2.455,-.487,.78,.215,sign,-half);
 for(const x of [-.93,1.017])b(x,1.618,-.036,.029,1.292,.037,0x892e34);
 wrap(.06,.12,.016,.114,0xc4b7a7,steel);
 wrap(.14,.044,.022,.114,edge);
 // Repair bench and the side wall of hanging key blanks.
 b(-1.027,1.135,-1.546,.075,2.27,.724,0xf0ead7,flat);
 b(-1.033,1.65,-1.17,.046,1.241,.047,0x65524c);
 b(-1.032,.547,-1.552,.067,.813,.701,navy);
 // Narrow rack angled out of the left corner. The rear half of
 // this side is screened by the stone pier at the room boundary.
 for(let j=0;j<3;j++){
  const x=-.892+j*.072,y=1.312+j*.196;
  b(x,y,-.462,.16,.026,.529,0xb5aea1,steel);
  for(let i=0;i<7;i++){
   const z=-.69+i*.074;
   b(x-.035,y+.088,z,.107,.099,.05,i%3?0xb4b4a8:0xc49b5e,steel);
   b(x-.035,y+.148,z,.071,.022,.048,0xeaddbc);
   b(x-.035,y+.083,z+.026,.051,.037,.01,0x473d2c);
   b(x-.035,y+.019,z+.026,.021,.085,.016,i%3?0xbcb8a8:0xa37a42)
  }
 }
 b(-1.027,.55,-.698,.078,1.02,1.16,navy);
 p(-1.069,.57,-.498,.571,.72,poster,-half,.5);
 b(-1.004,1.022,-.664,.125,.068,1.08,navy);
 b(-.845,1.083,-.816,.356,.054,.71,0xcfddd7,flat);
 for(let i=0;i<7;i++){
  const z=-1.084+i*.09;
  b(-.857,1.21,z,.171,.191,.064,i%2?0x846849:0x786451,steel);
  b(-.87,1.294,z,.206,.043,.067,0xe8ddcf);
  b(-.974,1.294,z,.011,.028,.041,0x6b7e89)
 }
 b(-.51,2.095,-.832,.735,.209,.091,0xf4e8d8);
 p(-.51,2.095,-.782,.706,.173,tags,0,1,.25,0,.1875);
 b(.014,.51,-1.635,1.965,1.02,.509,0x5e544c);
 b(.014,1.041,-1.612,1.963,.046,.57,0xaea28f,steel);
 for(let j=0;j<4;j++){
  const y=1.18+j*.23;
  b(-.913,y+.105,-1.544,.142,.027,.666,0x737478);
  for(let i=0;i<9;i++){
   const z=-1.834+i*.071;
   b(-.836,y+.041,z,.053,.069,.052,i%3===0?brass:0xc2c3b7);
   b(-.831,y-.047,z,.043,.113,.028,i%3===0?0xb59c6f:0x9b9c99,steel)
  }
 }
 // Finishing machine, twin spindles and belt housing.
 b(-.023,1.448,-1.724,1.114,.741,.278,0x67696a,steel);
 for(let j=0;j<2;j++){
  const y=1.27+j*.319;
  b(-.023,y,-1.539,1.073,.245,.148,0x303338);
  b(-.023,y,-1.388,.987,.053,.08,0xaaafb2,steel);
  for(const x of [-.336,.061,.315]){
   b(x,y,-1.439,.168,.17,.16,0x191919);
   b(x,y+.072,-1.444,.169,.022,.189,0x53504c);
   b(x+.084,y,-1.418,.021,.124,.115,0xbcc4c1,steel)
  }
 }
 b(.32,1.956,-1.719,1.022,.061,.35,0x7c7a75,steel);
 for(let i=0;i<8;i++)b(-.09+i*.12,2.063,-1.744,.109,.153,.245,[brass,0xb19b7c,0x684338][i%3]);
 // Counter, glass lip, four narrow service panels and the small till.
 b(-.528,.568,-.321,1.057,.858,.601,navy);
 b(-.523,.999,-.313,1.069,.074,.677,edge);
 b(-.52,1.044,-.308,1.079,.02,.677,0xcddddd,flat);
 p(-.475,.568,-.014,.897,.778,poster);
 b(-.355,1.136,-.311,.255,.157,.164,0x27262a);
 b(-.355,1.159,-.222,.22,.065,.021,0x044cb5,flat);
 for(const x of [-.41,-.261,-.122]){
  b(x,1.108,-.066,.129,.093,.027,0xe9d8b9,flat);
  b(x,1.132,-.048,.104,.018,.015,0x993830);
  b(x,1.102,-.048,.083,.012,.013,0x725b47)
 }
 b(-.702,1.417,-.065,.214,.292,.032,0x47413c);
 b(-.702,1.195,-.077,.018,.285,.019,brass);
 p(-.702,1.417,-.042,.2,.27,tags,0,.625,.5625,.375,.4375);
 for(let i=0;i<5;i++){
  const x=-.917+i*.074;
  b(x,1.122,-.129,.066,.116,.038,0xedead7);
  b(x,1.153,-.106,.06,.025,.009,i%2?0x326593:0x6999b4)
 }
 // The two lighted showcases. Products sit back from the bronze lip.
 const colors=[0xf7ede0,0xc28b75,0xe8c5af,0x7a8995,0xb9b8b2,0x465e78,0xdf8f7f];
 for(let i=0;i<2;i++){
  const x=.253+i*.51;
  b(x,.568,-.333,.509,.852,.309,navy);
  b(x,.503,-.17,.475,.652,.018,0xfff4d9,flat);
  b(x,.899,-.079,.493,.116,.163,edge);
  p(x,.903,.008,.473,.089,tags,0,1,.1875);
  for(let j=0;j<2+i;j++){
   const y=.197+j*(i?.217:.319);
   b(x,y,-.08,.474,.018,.174,0xfff0d7,flat);
   for(let k=0;k<6;k++){
    const a=x-.19+.076*k;
    if(!i){
     b(a,y+.15,-.089,.068,.266,.047,0xf1e3cb,flat);
     b(a,y+.174,-.061,.047,.178,.013,colors[(k+j)%7]);
     b(a,y+.244,-.05,.063,.028,.012,k===3?0x87382f:0xfef0d6);
    }else{
     const l=.095+.015*((k+3*j)%4);
     b(a,y+l/2+.012,-.078,.055,l,.058,colors[(k+j)%7]);
     b(a,y+l+.022,-.077,.041,.024,.046,k%2?0x362927:0x9b825c);
     b(a,y+l*.45,-.045,.05,.043,.009,0xfff4d7,flat)
    }
   }
  }
 }
 for(const x of [0,.506,1.013])b(x,.547,-.076,.028,.782,.191,edge);
 b(.509,.986,-.232,1.037,.055,.488,navy);
 // Tiered leather care and replacement parts. The top row hangs on hooks.
 b(.359,1.427,-.311,.659,.843,.06,0xbab7ae);
 for(let j=0;j<5;j++){
  const x=.105+j*.124,top=2.239;
  b(x,top-.067,-.243,.014,.134,.018,brass,steel);
  b(x,top-.22,-.243,.104,.233,.061,[0xbe9d7f,0x7c3c34,0xb9b2a3,0x956440,0x261e1b][j]);
  b(x,top-.127,-.203,.075,.038,.014,0xfeebc6,flat)
 }
 b(.36,1.906,-.283,.674,.024,.077,0x737274,steel);
 b(.355,1.023,-.326,.71,.026,.142,0x4c3b35);
 for(const x of [.049,.669])b(x,1.913,-.297,.035,.662,.031,0x7e6958,steel);
 for(let j=0;j<3;j++){
  const y=1.058+j*.226,z=-.111-j*.06;
  b(.357,y,z-.045,.674,.022,.15,edge);
  for(let k=0;k<7;k++){
   const x=.081+k*.092;
   b(x,y+.105,z,.084,.176,.045,colors[(k+2*j)%7]);
   b(x,y+.161,z+.028,.081,.051,.015,0xeee4d3,flat);
   b(x,y+.161,z+.038,.051,.014,.01,j===1?0x346481:0xa35f45);
   b(x,y+.066,z+.026,.057,.021,.007,0xeadfcf,flat);
   if(j===2)b(x,y+.239,z,.049,.106,.034,k%2?0x84503a:0x352827)
  }
 }
 b(.857,1.439,-.236,.283,.811,.084,edge);
 b(.883,1.862,-.319,.239,.051,.192,0xc5bda8,steel);
 b(.96,2.051,-.296,.03,.383,.03,0x7f7c71,steel);
 p(.855,1.438,-.19,.25,.652,tags,0,.375,.5625,0,.4375);
 shop.finish()
}
