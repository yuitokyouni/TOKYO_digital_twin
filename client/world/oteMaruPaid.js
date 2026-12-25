// The walking mask and all inclined surfaces use the same stair endpoints.
import {maru,maruOutline,maruPosts} from '../sim/oteMaruPaid.js';
const {PI,cos,sin}=Math,H=PI/2,W=0xffffff,dark=0x24252c;
const {west,east,turn,front,bottom,top,divider,left,edge,end,high,low,gateZ,steps}=maru;
function finishes(surface){
 const floor=surface(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,'#656263');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)
   r(i*96+1,j*96+1,95,95,['#b2aea6','#bdb6a8','#b9b3ac','#b6b0a7'][(i*3+j+i*j)%4]);
  for(let i=0;i<4400;i++)r(i*47.39%384,i*i*15.91%384,1.7,1.2,i%2?'#25202323':'#ffffee3b');
  r(0,0,384,384,grad(0,0,384,0,['#2a212013','#f7e8c219','#fff3d822','#2a212013']))
 });
 const soffit=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,256,0,['#b2a99d','#d6d1c5','#b9b3a9']));
  for(let i=0;i<384;i+=96)r(0,i,256,1.4,'#7e7972');
  r(114,0,28,384,'#242326');
  for(let y=96;y<384;y+=192){
   const glow=g.createRadialGradient(128,y,7,128,y,99);
   glow.addColorStop(0,'#ffefd688');glow.addColorStop(1,'#ffe6c100');
   r(24,y-99,208,198,glow);
   g.fillStyle='#fffdeb';g.beginPath();g.arc(128,y,9,0,7);g.fill()
  }
 });
 const brick=surface(256,512,(g,r,t,grad)=>{
  r(0,0,256,512,'#393433');
  for(let j=0;j<29;j++)for(let i=0;i<2;i++)
   r(12+i*116,18*j+1,115,16.5,['#925733','#874829','#915335','#945734'][(i+j*3+i*j)%4]);
  r(12,0,232,512,grad(0,0,0,512,['#2c2026','#ffcc735e','#aa693000','#18151b8c']));
  const light=g.createRadialGradient(128,0,6,128,0,168);
  light.addColorStop(0,'#fff2a8c0');light.addColorStop(1,'#ffc57d00');
  r(12,0,232,180,light);
  for(const x of [1,244])r(x,0,10,512,grad(x,0,x+10,0,['#666361','#d2cec2','#807a74']));
  r(0,482,256,30,'#302c2f')
 });
 const ad=surface(256,464,(g,r,t,grad)=>{
  r(0,0,256,464,grad(0,0,256,464,['#610f39','#e11945','#ff5364','#9a002b']));
  g.save();g.translate(128,232);g.rotate(-.42);
  for(let j=-2;j<=2;j++)r(-230,j*62,460,j===0?26:10,j%2?'#f96e8d':'#fff0e5');
  g.restore();
  g.beginPath();g.arc(128,232,68,0,7);g.fillStyle='#8a002e';g.fill();
  t('東京散歩',128,96,41,218);t('TOKYO WALKS',128,137,21,208);
  t('丸の内',128,226,32,103);t('MARUNOUCHI',128,254,13,103);
  t('大手町から、街へ。',128,382,21,224);
  r(17,424,222,21,'#fff1f0')
 });
 const guide=surface(600,96,(g,r,t)=>{
  r(0,0,600,96,'#ffd12e');r(0,0,185,96,'#111f31');
  t('↖ 東西線',90,34,34,159);t('Tozai Line',90,70,20,148);
  t('大手町二丁目方面改札',380,29,34,388,'#292420');
  t('Otemachi 2-chome Gate',380,68,21,380,'#302929')
 });
 const route=surface(208,480,(g,r,t)=>{
  r(0,0,208,480,'#eeeeec');r(11,15,186,49,'#d92a37');
  t('丸ノ内線',104,40,28,165);
  t('1　東京・銀座・荻窪方面',104,85,16,191,'#231e1f');
  r(42,115,11,340,'#d92a37');
  for(let [i,n] of ['大手町','東京','銀座','霞ケ関','国会議事堂前','赤坂見附','四ツ谷','四谷三丁目'].entries()){
   const y=126+i*45;
   r(28,y-12,40,26,i?'#d92a37':'#222731');t('M'+(18-i),48,y,15,36);
   t(n,136,y,17,118,'#282627')
  }
 });
 const wrap=surface(256,512,(g,r,t,grad)=>{
  r(0,0,256,512,'#e9bc43');r(0,0,256,140,'#1c2c47');
  t('↖　東西線',128,77,39,191);
  t('大手町二丁目',128,182,33,223,'#251f1a');t('方面改札',128,228,35,201,'#251f1a');
  t('A4・A5',128,298,37,176,'#272322');
  r(0,0,256,512,grad(0,0,256,0,['#19141580','#ffffef15','#29181b85']));
  r(0,491,256,21,'#454045')
 });
 return {floor,soffit,brick,ad,guide,route,wrap}
}
export function drawMaruPaid({tools,surface,steel,flat,yellow,board}){
 const {quad,box,beam,panel,finish}=tools('大手町駅　丸ノ内線 1番線・大手町二丁目方面改札内');
 const {floor,soffit,brick,ad,guide,route,wrap}=finishes(surface);
 function plane(a,b,c,d,h,m,u=2.4,v=2.4,tint=W){
  quad([a,h,d],[b,h,d],[b,h,c],[a,h,c],tint,m,(b-a)/u,(d-c)/v)
 }
 function deck(a,b,c,d,h){
  plane(a,b,c,d,h+.012,floor);plane(a,b,c,d,h+3.03,soffit,2.7,4.15)
 }
 const tile=surface(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,0,384,['#575251','#a09a94','#bcb4aa','#c7c4bf','#7f7d78','#595754']));
  for(let x=0;x<256;x+=128)r(x,0,1.5,384,'#433d36');
  for(let y=0;y<384;y+=96)r(0,y,256,1.4,'#302c285d');
  r(0,352,256,32,'#433f41')
 });
 function wall(a,c,b,d,h,m=tile){
  quad([a,h,c],[b,h,d],[b,h+3.04,d],[a,h+3.04,c],W,m,Math.hypot(a-b,c-d)/(m===brick?1.04:2),1)
 }
 function sign(x,y,z,w,a,m,back){
  const h=w*.158,dx=sin(a)*.035,dz=cos(a)*.035;
  box(x,y,z,a? .065:w+.08,h+.075,a?w+.08:.065,dark);
  panel(x+dx,y,z+dz,w,h,a,W,m);
  if(back)panel(x-dx,y,z-dz,w,h,a+PI,W,back)
 }
 // Gently curved brick return, paid-side advert pylons and luminous exit band.
 deck(west,east,turn,front,high);deck(left,east,top,turn,high);
 wall(west,-554.32,west,turn,high);
 wall(5.8,-554.32,west,-554.32,high);
 wall(5.8,front,west,front,high);
 wall(west,turn,left,turn,high);
 wall(left,turn,left,top,high);
 wall(west,front,12.8,front,high,brick);
 for(let i=1;i<=3;i++)wall(...maruOutline[i],...maruOutline[i+1],high,brick);
 wall(east,-551.88,east,top,high,brick);
 for(let i=0;i<15;i++){
  const z=top+.53+i;
  box(east-.19,high+2.986,z,.35,.079,.99,0x332a28);
  box(east-.19,high+2.94,z,.103,.021,.115,0xfff4dd)
 }
 for(const z of [-560.9,-564.4]){
  box(east-.04,high+1.48,z,.08,1.89,.87,dark);
  panel(east-.085,high+1.48,z,.78,1.8,-H,W,route)
 }
 for(const [x,z,w,d] of maruPosts.slice(0,2)){
  box(x,high+1.51,z,w,3.02,d,dark);
  box(x,high+.07,z,w+.04,.14,d+.04,0x676360,steel);
  for(let i=0;i<4;i++){
   const a=i*H,r=w/2+.007;
   panel(x+r*sin(a),high+1.5,z+r*cos(a),1.01,2.04,a,W,ad)
  }
 }
 const info=surface(384,192,(g,r,t)=>{
  r(0,0,384,192,'#e8c75a');r(0,0,384,33,'#1b2532');t('周辺案内　 Area map',192,17,21,362);
  for(let i=0;i<9;i++)for(let j=0;j<5;j++)r(12+i*41,42+j*29,35,24,i===3?'#699770':'#ece6d9');
  r(6,83,372,7,'#da6641');r(204,41,7,142,'#4699cf')
 });
 box(west+.03,high+1.53,-557.26,.086,1.98,3.88,dark);
 panel(west+.078,high+1.53,-557.26,3.52,1.76,H,W,info);
 const platformSign=board('東京・銀座・荻窪方面','for Tokyo, Ginza, Ogikubo','M18','↓');
 sign(10.82,high+2.63,-555.5,3.48,H,guide,platformSign);

 sign(12.92,high+2.61,-564.9,3.4,0,platformSign,guide);
 // Tactile guide follows the open IC lane and turns around, not through, the pillars.
 function guideStrip(x,z,u,v,y){
  const l=Math.hypot(u-x,v-z),i=.156*(z-v)/l,j=.156*(u-x)/l,k=y+.021;
  quad([x-i,k,z-j],[x+i,k,z+j],[u+i,k,v+j],[u-i,k,v-j],W,yellow,1,l/.32)
 }
 guideStrip(12,top+.94,12,-556.35,high);
 guideStrip(11.65,-556,8.55,-556,high);
 guideStrip(8.2,-555.65,8.2,gateZ-.35,high);
 guideStrip(7.85,gateZ,6.2,gateZ,high);
 for(const [x,z] of [[12,-556],[8.2,-556],[8.2,gateZ]])plane(x-.35,x+.35,z-.35,z+.35,high+.019,yellow,.32,.32);
 // Platform doors, a short glimpse of the train, and the yellow wayfinding pier.
 deck(edge,east,end,bottom,low);
 wall(east,bottom,east,end,low,brick);wall(east,end,edge,end,low);
 wall(edge,bottom,left,bottom,low);
 for(let i=0;i<5;i++){
  const z=end+1.5+3*i;
  box(edge-.54,low+1.47,z,.18,2.96,3.01,0xb92d37);
  box(edge-.441,low+1.62,z,.033,1.06,2.42,0x212630);
  box(edge-.412,low+1.65,z,.04,1.11,.10,0x9a3540);
  box(edge-.41,low+.87,z,.04,.12,3.01,0xf4dcc6);
  box(edge,low+.64,z,.147,1.28,2.997,0xc3bfb9,steel);
  box(edge+.08,low+1.23,z,.025,.086,3,dark);
  box(edge+.083,low+.72,z,.036,.148,3,0xcc233b);
  box(edge+.086,low+.91,z,.038,.044,3,0x393835);
  box(edge+.133,low+.68,z+.87,.16,1.36,.73,0x555451);
  box(edge+.136,low+1.363,z+.87,.19,.047,.68,0xf8d369);
  box(edge-.04,low+2.85,z,.28,.36,3,0x37373c)
 }
 for(const [x,z,w] of maruPosts.slice(2)){
  const at=(j,h)=>[x+w*.5*sin(j*PI/12),low+h,z+w*.5*cos(j*PI/12)];
  for(let j=0;j<24;j++)
   quad(at(j,0),at(j+1,0),at(j+1,3.03),at(j,3.03),W,wrap,1/12,1,j/12-.26);
 }
 sign(12.3,low+2.59,end+1.1,3.9,0,board('大手町　1番線','Otemachi   /   Marunouchi Line','M18','↑'));
 sign(10,low+2.63,bottom-.87,3.18,0,platformSign,guide);
 guideStrip(10.33,end,10.33,bottom-1.44,low);
 guideStrip(10.33,bottom-1.44,12,bottom-1.44,low);
 guideStrip(12,bottom-1.44,12,bottom-.94,low);
 for(const [h,z] of [[low,bottom-.72],[high,top+.72]]){
  plane(left+.22,divider-.28,z-.21,z+.21,h+.019,yellow,.33,.33);
  plane(divider+.21,east-.21,z-.56,z+.56,h+.018,steel,.29,.34)
 }
 // No sloping filler surface behind the risers. Each tread owns its
 // nosing, and the inclines meet the two flat decks at the same levels.
 const run=(top-bottom)/steps,rise=(high-low)/steps;
 const tread=surface(128,96,(g,r)=>{
  r(0,0,128,96,'#393b3a');
  for(let j=0;j<128;j+=4)r(j,0,1.2,96,'#767875')
 });
 for(let i=0;i<steps;i++){
  const z=bottom+i*run,y=low+i*rise+.012;
  for(let [a,b,m,tint] of [[left,divider-.14,floor,0xd0cfcd],[divider+.16,east-.17,tread,W]]){
   quad([a,y,z],[b,y,z],[b,y+rise,z],[a,y+rise,z],a===left?0x94918e:0x303037,flat);
   const lip=y+rise-.028;
   quad([a,lip,z-.002],[b,lip,z-.002],[b,lip+.028,z-.002],[a,lip+.028,z-.002],a===left?0x484747:0xf2c441,flat);
   quad([a,y+rise,z],[b,y+rise,z],[b,y+rise,z+run],[a,y+rise,z+run],tint,m,(b-a)/2.4,run/2.4,0,i*run/2.4);
   plane(a,b,z+.006,z+.046,y+rise+.004,flat,1,1,a===left?0x403e40:0xf6ca3b)
  }
 }
 quad([left,low+3.03,bottom],[east,low+3.03,bottom],[east,high+3.03,top],[left,high+3.03,top],W,soffit,2,3);
 for(const x of [left,east])
  quad([x,low,bottom],[x,high,top],[x,high+3.03,top],[x,low+3.03,bottom],0xc7c3bc,x===left?tile:brick,10,1);
 for(const x of [divider,east-.12]){
  for(const s of [-.104,.104]){
   const a=x+s;
   quad([a,low,bottom],[a,high,top],[a,high+.82,top],[a,low+.82,bottom],0x999d9d,steel,7,1)
  }
  for(const [y,d,w,c] of [[.79,.005,.242,0xa7b1b3],[.91,0,.083,0x19191d]])
   beam([x+d,low+y,bottom],[x+d,high+y,top],w,c);
  for(const [z,y,s] of [[bottom,low,-1],[top,high,1]]){
   box(x,y+.41,z+s*.29,.215,.82,.61,0x9fa2a3,steel);
   beam([x,y+.91,z],[x,y+.91,z+s*.36],.083,0x18181a);
   for(let j=0;j<10;j++){
    const endPt=k=>[x,y+.6+.31*cos(k*PI/10),z+s*(.36+.31*sin(k*PI/10))];
    beam(endPt(j),endPt(j+1),.083,0x18181a)
   }
  }
 }
 for(const x of [left+.104,divider-.19]){
  beam([x,low+.83,bottom],[x,high+.83,top],.056,0x939398);
  for(const [z,y,s] of [[bottom,low,-1],[top,high,1]]){
   beam([x,y+.83,z],[x,y+.83,z+s*.41],.056,0x939398);
   beam([x,y+.83,z+s*.41],[x,y+.08,z+s*.41],.054,0x77797c)
  }
 }
 finish()
}
