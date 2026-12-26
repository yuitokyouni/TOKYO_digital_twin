import {canvasTexture} from '../render/texture.js';
// Tokyo Station, western concourse and Marunouchi Line island. Distances
// compressed. Sources for the circulation, not textures or surveyed dimensions:
// https://www.tokyometro.jp/station/toppdf/tokyo.pdf#page=3
// https://www.metropro-sc.jp/photo/705-2400.jpg
// https://www.jreast.co.jp/estation/stations/1039.html
// https://www.jreast.co.jp/estation/stations/img/floormap/1039_b1.png
// UC23-05 has tentative levels and shifted coordinates. It informs the
// separation of concourse and platform, not a raw placement in this scene.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';

const {abs,PI,cos,sin}=Math,H=PI/2,S=[-1,1];
const white=0xffffff,steel=0xaab0b1,dark=0x242930,red=0xbd1c31;
const level=s=>-12+4.5*s;
const southAxis=33.75, southHalf=2.45;
// The paid island's east wall opens into Gransta Tokyo B1 (its own
// scene, street-grid metres): a short stub carries the walker to the seam.
const inside=(x,z)=>x>=-41&&x<=53&&abs(z)<=3.4||x>53&&x<=53.7&&abs(z)<=2.4||
  abs(x)<=12&&z>=-26&&z<=16||x>=28&&x<=53&&abs(z)<=9||
  abs(x-southAxis)<=southHalf&&z>=9&&z<=15.6||abs(x-7)<2.3&&z>=-30&&z<=-26;
export const tokyoRooms={
 tokyoB1:{label:'東京駅　丸の内地下中央口',start:[30,0,H],build:concourse,
  contains:(x,z,r=0)=>S.every(i=>S.every(j=>inside(x+i*r,z+j*r))),
  floor:(x,z)=>abs(x)<1.8&&abs(z+12)<5.2?-Math.max(0,abs(z+12)-3.7)*.5:0,
  links:[{x:7,z:-25.4,yaw:0,width:4.6,to:'stationNorthB1',arrive:[39.2,-13,0],label:'丸の内地下北口・新丸ビルへ'},
   {x:53.3,z:0,yaw:H,width:4.5,to:'granstaB1',seam:true,seamless:true,remote:true,arrive:[107.7,76.5,H],label:'グランスタ東京 B1・デリゾーンへ'},
   {x:-11.45,z:-18,yaw:-H,width:5.6,to:'niju7',arrive:[220.4,-288,-H],label:'行幸地下通路・大手町へ'},
   {x:-40,z:0,yaw:-H,width:5,to:'maruB1',arrive:[154,-232.3,PI],label:'丸ビル B1へ'},
   {x:southAxis,z:14.5,yaw:PI,width:4.1,to:'tokyoSouth',arrive:[0,3,PI],label:'丸の内地下南口・京葉線へ'},
   ...S.map(s=>({x:0,z:level(s),yaw:s<0?0:PI,width:3.2,to:'tokyoMetro',
     arrive:[0,s*17.25,s<0?0:PI],label:'丸ノ内線 B2ホームへ'}))]},
 tokyoMetro:{label:'丸ノ内線　東京駅 B2',start:[3.2,18,0],build:island,
  contains:(x,z,r=0)=>abs(x)+r<4.73&&abs(z)+r<57,
  links:S.map(s=>({x:0,z:15*s,yaw:s<0?PI:0,width:3.2,to:'tokyoB1',
   arrive:[0,-12+2.5*s,s<0?PI:0],label:'東京駅 B1改札へ'}))}
};

function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const type=(s,x,y,size,max,c='#1a2638',align='center')=>{
  g.font='bold '+size+'px Arial,"Noto Sans CJK JP","Yu Gothic",sans-serif';
  g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)
 };
 const wash=(x,y,X,Y,...colors)=>{
  const f=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
 };
 draw(g,rect,type,wash);
 const map=canvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true})
}
function roundel(g,t,x,y,r,n=17){
 g.fillStyle='#fff';g.strokeStyle='#de2033';g.lineWidth=r*.23;
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();g.stroke();
 t('M',x,y-.37*r,.72*r,1.22*r);t(n+'',x,y+.32*r,.87*r,1.42*r)
}
function sign(jp,en,ico='',bg='#182337',fg='#fff'){
 return texture(1024,176,(g,r,t)=>{
  r(0,0,1024,176,bg);
  if(ico==='M')roundel(g,t,88,88,68);
  else if(ico==='JR')t(ico,90,84,114,147,'#67cc78');
  else if(ico)t(ico,88,84,139,136,fg);
  t(jp,ico?582:512,60,66,ico?812:978,fg);t(en,ico?582:512,130,38,ico?824:956,fg)
 })
}
function kit(scene,block,title){
 const {box,quad,beam,panel,finish}=facadeTools(scene,block,title,0,0,0);
 const mat=new T.MeshBasicMaterial({vertexColors:true});
 let seed=1039;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pave=texture(768,768,(g,r,t,w)=>{
  r(0,0,768,768,'#8f9292');
  for(let j=0;j<12;j++)for(let i=0;i<12;i++){
   const k=170+(R()*15|0);
   r(64*i+.6,64*j+.6,63,63,'rgb('+k+','+k+','+(k-3)+')');
   r(64*i+1,64*j+1,62,1,'#fff8e475')
  }
  for(let k=0;k<25000;k++)r(768*R(),768*R(),1,1,k%2?'#4645362c':'#fffeea39');
  for(const y of [112,370,632])r(0,y-70,768,140,w(0,y-70,0,y+70,'#fff0','#fffa','#fff0'));
  r(0,0,768,768,w(0,0,768,0,'#1a253428','#ffffff12','#1d253100','#ffffff2b','#1a253428'));
  for(const x of [95,646])r(x-49,0,98,768,w(x-49,0,x+49,0,'#0000','#fcfbf54a','#0000'))
 });
 const soffit=texture(512,512,(g,r,t,w)=>{
  r(0,0,512,512,w(0,0,512,0,'#acada7','#f4f1e7','#d2d1cb','#fcfbf5','#acada7'));
  for(let i=0;i<16;i++)r(0,32*i,512,1,'#70716d');
  r(0,0,2,512,'#757970');r(210,41,96,77,'#878a88');
  for(let i=0;i<10;i++)r(212,42+i*7.5,92,3,'#d4d7d1');
  r(0,0,512,512,w(0,0,0,512,'#0002','#fff0','#fff2','#0002'))
 });
 const wall=texture(512,384,(g,r,t,w)=>{
  r(0,0,512,384,w(0,0,0,384,'#72716d','#eceae1','#deded8','#c0bcb6','#908e88'));
  for(let i=0;i<6;i++){
   r(85.33*i,0,1.5,384,'#525355');r(85.33*i+2,0,1,384,'#fff9');
   r(0,64*i,512,1,'#878781')
  }
  r(0,360,512,24,'#3d3937');r(0,361,512,2,'#918c89')
 });
 const granite=texture(384,448,(g,r,t,w)=>{
  r(0,0,384,448,w(0,0,0,448,'#6d726e','#aeb3ae','#c3cac7','#999f9f','#858e8d'));
  for(let i=0;i<49000;i++)r(384*R(),448*R(),1+R()*2,1+R()*2,i%2?'#3c434863':'#fffff98a');
  for(let i=0;i<4;i++)r(96*i,0,96,448,w(96*i,0,96*i+96,0,'#fff0','#ffffff7c','#fff0'));
  r(0,422,384,26,'#36383b');r(0,421,384,2,'#f8fcfc')
 });
 const shade=texture(192,192,(g,r)=>{
  const a=g.createRadialGradient(96,96,10,96,96,94);
  a.addColorStop(0,'#0e1622aa');a.addColorStop(.55,'#12192650');a.addColorStop(1,'#17192800');r(0,0,192,192,a)
 });shade.transparent=true;shade.depthWrite=false;
 const studs=texture(128,128,(g,r)=>{
  r(0,0,128,128,'#bc8123');r(1,1,126,126,'#e8b540');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(const d of [2,0]){
   g.beginPath();g.arc(13+25*i+d,13+25*j+d,7,0,PI*2);g.fillStyle=d?'#a97226':'#ffe063';g.fill()
  }
 });
 function slab(x,y,z,w,d,m=mat,c=white,u=1,v=1,down=false){
  const a=w/2,b=(down?-d:d)/2;
  quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],c,m,u,v)
 }
 const cube=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,mat);
 function tactile(x,z,w,d){slab(x,.008,z,w,d,studs,white,w/.3,d/.3)}
 function strip(x,z,w,d,y=3.09){
  cube(x,y,z,w+.055,.051,d+.055,0x828385);
  slab(x,y-.028,z,w,d,mat,0xfffff8,1,1,true)
 }
 function hang(x,z,n,w,h,front,back,y=2.58){
  const side=Math.abs(n)===H;
  cube(x,y,z,side?.14:w+.06,h+.055,side?w+.06:.14,dark);
  for(const s of S){
   const a=3.12-y-h/2;
   cube(x+s*cos(n)*w*.42,3.12-a/2,z-s*sin(n)*w*.42,.037,a,.037,0x53585c);
   if(s>0||back)panel(x+sin(n)*s*.072,y,z+cos(n)*s*.072,w,h,n+(s<0?PI:0),white,s>0?front:back)
  }
 }
 function pier(x,z,r=.418,m=granite,plate){
  block(x,z,2*r,2*r);slab(x,.013,z,2.2,2.2,shade);
  function wrap(n,origin,a0,a1,y0,y1,radius,m){
   for(let j=0;j<n;j++){
    const a=origin+a0+(a1-a0)*j/n,b=a+(a1-a0)/n;
    const point=(u,y)=>[x+radius*sin(u),y,z+radius*cos(u)];
    const v=.84+.156*cos(3*a+1.3);
    quad(point(a,y0),point(b,y0),point(b,y1),point(a,y1),
     m===plate?white:new T.Color(v,v,v),m,1/n,1,j/n,0)
   }
  }
  wrap(24,0,0,PI*2,0,3.13,r,m);
  if(plate)for(const s of S)wrap(8,s*H,-.74,.74,1.02,2.04,r+.01,plate)
 }
 function landscape(n){
  return texture(384,576,(g,r,t,w)=>{
   r(0,0,384,576,w(0,0,0,576,...(n?['#18355e','#5ab2aa','#edda93']:['#f1d1a9','#ef9578','#b24d54'])));
   g.fillStyle=n?'#ffefd2':'#f9eddf';g.beginPath();g.arc(240,248,92,0,2*PI);g.fill();
   for(let i=0;i<6;i++){
    const y=340+43*i;
    g.fillStyle=['#546585','#364154','#284354','#1d374a','#15273c','#111c32'][i];
    g.beginPath();g.moveTo(0,576);
    for(let j=0;j<=400;j+=10)g.lineTo(j,y+32*sin(j*.013+i*2)+11*sin(j*.035+i*2));
    g.lineTo(384,576);g.fill()
   }
   t(n?'海のそばへ。':'旅に出よう。',192,68,46,333,'#fff');
   t(n?'PACIFIC COAST':'JAPAN BY RAIL',192,524,22,305,'#fff')
  })
 }
 const mapArt=texture(384,576,(g,r,t,w)=>{
  r(0,0,384,576,'#fbf9f1');r(0,0,384,84,'#1b2839');
  t('丸ノ内線',146,32,31,224,'#fff');t('Marunouchi Line',144,64,22,236,'#fff');
  roundel(g,t,318,42,34);
  const stations=['池袋','新大塚','茗荷谷','後楽園','本郷三丁目','御茶ノ水','淡路町','大手町','東京','銀座','霞ケ関','国会議事堂前','赤坂見附','四ツ谷','四谷三丁目','新宿御苑前','新宿三丁目','新宿','西新宿','中野坂上','新中野','東高円寺','新高円寺','南阿佐ケ谷','荻窪'];
  r(44,108,10,432,'#d2192e');r(44,535,191,9,'#d2192e');r(225,144,10,394,'#d2192e');
  stations.forEach((name,i)=>{
   const x=i<13?49:230,y=i<13?108+i*36:540-(i-13)*36;
   if(i===8)r(12,y-17,172,35,'#ffe18a');
   g.beginPath();g.arc(x,y,10,0,PI*2);g.fillStyle='#fafdf7';g.fill();
   g.strokeStyle='#d2192e';g.lineWidth=3;g.stroke();t(name,x+18,y+1,20,131,'#1a2837','left')
  })
 });
 const ads=[landscape(0),landscape(1),mapArt];
 function poster(x,z,n,k,w=.98,h=1.42){
  const side=Math.abs(n)===H;
  cube(x,1.573,z,side?.09:w+.072,h+.072,side?w+.072:.09,0x39434b);
  panel(x+.047*sin(n),1.573,z+.047*cos(n),w,h,n,white,ads[k%ads.length])
 }
 return {cube,slab,tactile,strip,hang,pier,poster,panel,quad,beam,finish,shade,pave,mat,wall,soffit,granite,mapArt,studs}
}

// Both JR and Metro rows leave a slightly wider through lane at the axis
// for thumbstick use. The gates are scenery, no ticket interaction.
function gates(k,block,x,z,count,jr){
 const {slab,shade,cube,panel,mat}=k;
 const shell=texture(448,192,(g,r,t,w)=>{
  r(0,0,448,192,w(0,0,0,192,'#4b535b','#c0c7c8','#929fa4','#c1c6c8','#454c50'));
  r(0,26,448,26,jr?'#62b546':'#5a334f');r(0,171,448,21,'#2c3135');
  for(let i=0;i<4;i++)r(69+111*i,57,1,105,'#5d6266');
  for(let i=0;i<9;i++)r(181,122+i*3,52,1,'#535b62')
 });
 const face=texture(160,480,(g,r,t,w)=>{
  r(0,0,160,480,w(0,0,160,0,'#353d41','#8d999a','#c9ced0','#69787b','#34383a'));
  r(0,0,160,156,'#20272d');r(0,13,160,30,jr?'#6aba4b':'#d887b3');
  t('↑',80,92,103,116,'#7bff7a');r(23,171,113,27,'#293438');r(21,174,116,6,'#ffde4e');
  r(0,383,160,23,jr?'#75b85f':'#c5a4c2');r(0,448,160,32,'#313733')
 });
 const ic=texture(192,192,(g,r,t)=>{
  r(0,0,192,192,'#192836');
  for(const [rad,c] of [[86,'#1e364f'],[78,'#39d5fc'],[63,'#1775bc']]){
   g.beginPath();g.arc(96,96,rad,0,2*PI);g.fillStyle=c;g.fill()
  }
  t('IC',96,97,68,126,'#fff')
 });
 for(const s of S)for(let i=0;i<count;i++){
  const a=z+(i*1.26+.89)*s;
  block(x,a,1.86,.33);slab(x,.014,a,3.32,.93,shade);
  cube(x,.476,a,1.76,.929,.309,0x747f84);
  cube(x,.977,a,1.843,.075,.314,0x26303b);
  cube(x,.405,a,.82,.77,.347,0x717b81);
  for(const d of S){
   const f=x+d*.925;
   cube(f,.535,a,.085,.946,.25,steel);
   cube(f,.146,a,.085,.131,.286,0x31383e);
   cube(f+d*.051,.724,a,.024,.055,.214,dark);
   cube(f+d*.066,.734,a,.011,.01,.194,0xf7c549)
  }
  for(const d of S){
   panel(x,.467,a+d*.175,1.756,.929,d>0?0:PI,white,shell);
   cube(x+d*.897,.489,a,.094,.946,.284,0x79878c);
   panel(x+d*.968,.484,a,.279,.918,d*H,white,face);
   slab(x+.675*d,1.016,a,.237,.246,ic);
   slab(x+.355*d,1.017,a,.242,.17,mat,0x469c75);
   cube(x+d*.837,1.017,a,.029,.019,.301,0xeed557)
  }
 }
}
// Concourse ticket machines. No prices or live departure times are invented.
function tickets(k,block){
 const {cube,panel,slab,shade,strip}=k;
 const screen=texture(400,320,(g,r,t,w)=>{
  r(0,0,400,320,w(0,0,0,320,'#102b4d','#5cacc8','#749eac'));
  t('きっぷ   Tickets',200,55,43,344,'#fff');
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const x=17+i*188,y=101+j*69;
   r(x,y,172,55,i?'#f4fcf9':'#fff6bc');
   t(['普通券','一日券','乗換案内','チャージ','ICカード','English'][i*3+j],x+86,y+27,25,159)
  }
 });
 const ticket=sign('きっぷ　チャージ','Tickets    /    IC card recharge','M');
 const route=texture(896,324,(g,r,t)=>{
  r(0,0,896,324,'#eeeeda');r(0,0,896,49,'#202c42');
  t('丸ノ内線　主な駅',240,25,30,398,'#fff');t('Marunouchi Line',694,24,26,282,'#fff');
  const names=['荻窪','新宿','赤坂見附','霞ケ関','銀座','東京','大手町','御茶ノ水','後楽園','池袋'];
  r(42,161,800,12,'#e21d3a');
  names.forEach((v,i)=>{
   const x=46+i*89;
   if(v==='東京')r(x-36,63,72,242,'#ffdc48');
   roundel(g,t,x,166,31,[1,8,13,15,16,17,18,20,22,25][i].toString().padStart(2,'0'));
   t(v,x,238,28,83);if(i===5)t('現在地',x,87,20,69)
  })
 });
 const x=-4.65,z=-25.6;
 block(x,z,5.36,.81);slab(x,.013,z,7.87,2.9,shade);
 cube(x,1.52,z,5.46,3.04,.72,0x242b34);
 panel(x,2.069,z+.37,4.92,.95,0,white,route);
 panel(x,2.822,z+.372,2.54,.398,0,white,ticket);
 strip(x,z+.68,4.79,.122,2.613);
 for(let i=-2;i<=2;i++){
  const a=x+i;
  cube(a,.772,z+.17,.977,1.545,.452,0xb7bcbd);
  cube(a,.636,z+.31,.973,1.24,.478,0x929596);
  cube(a,.481,z+.398,.783,.938,.336,0xadb3b3);
  cube(a,1.236,z+.543,.655,.544,.047,0x293849);
  panel(a,1.236,z+.568,.607,.492,0,white,screen);
  cube(a,.785,z+.564,.736,.224,.07,0x232831);
  cube(a,.765,z+.605,.438,.059,.035,0x7ed1ad);
  cube(a-.239,.488,z+.596,.235,.138,.059,0x3c4346);
  cube(a-.239,.489,z+.627,.191,.073,.008,0x579bb2);
  cube(a,.154,z+.586,.846,.19,.06,0x393c40)
 }
}
function concourse(scene,block){
 const k=kit(scene,block,'東京　B1　丸の内地下中央口・丸ノ内線中央改札');
 const {cube,slab,tactile,strip,hang,pier,poster,panel,quad,beam,finish,shade,pave,mat,wall,soffit}=k;
 tickets(k,block);
 const west=sign('丸ビル・二重橋前駅方面','Marunouchi Bldg. / Nijubashimae','↑','#ffdc4b','#20232b');
 const east=sign('JR線　丸の内地下中央口','JR Lines   Marunouchi Underground Central Entrance','↑');
 const metro=sign('丸ノ内線　東京駅','Marunouchi Line     Tokyo','M');
 const toMetro=sign('丸ノ内線　中央改札','Marunouchi Line    Central Gate','M');
 const store=sign('Echika fit    TOKYO','エチカフィット東京','','#211f22','#fffcf8');
 const metroPlate=texture(296,512,(g,r,t)=>{
  r(0,0,296,512,'#fafaf8');r(0,254,296,258,'#da2837');
  r(67,22,162,62,'#039abd');t('東京メトロ',147,54,27,149,'#fff');
  t('丸ノ内線',148,144,57,262);t('Marunouchi Line',148,211,29,260);
  t('東京駅',148,302,48,245,'#fff');roundel(g,t,148,414,74)
 });
 const maruGlass=texture(640,384,(g,r,t,w)=>{
  r(0,0,640,384,w(0,0,0,384,'#25272c','#c89b70','#2d2a2a','#1a1a22'));
  for(let i=0;i<10;i++){
   r(i*64+4,22,34,4,'#ffebcd');r(i*64+28,46,22,3,'#fff1d8');
   for(let j=0;j<5;j++){
    for(let y=0;y<9;y++)r(64*i+8+5*y,118+35*j,5,28,['#e2dbce','#9e9c9a','#c76b53','#38526a','#96512d','#bcc3c1'][(i+y*j)%6]);
    r(i*64,148+35*j,64,4,'#28282c')
   }
   r(64*i,293,63,31,'#67442d')
  }
  r(0,0,640,384,w(0,0,640,260,'#86aab54c','#e0ebeb1f','#fff4','#3a5d7066'));
  for(let i=0;i<5;i++){r(i*128,0,6,384,'#292f37');r(i*128+6,0,2,384,'#bdcad4')}
  r(0,207,640,5,'#f6f6e86e');r(0,217,640,2,'#f6f6e86e');r(0,366,640,18,'#252830')
 });
 const departures=texture(1024,224,(g,r,t)=>{
  r(0,0,1024,224,'#14191e');
  let rows=[['東海道線','小田原・熱海方面','#ff9d31'],['山手線','品川・渋谷方面','#9fc959'],['中央線','新宿・高尾方面','#e96533'],['京浜東北線','上野・大宮方面','#64b8e5']];
  rows.forEach(([name,dest,c],i)=>{
   const y=56*i;
   r(0,y+4,15,46,c);r(19,y+4,228,46,'#2b3139');
   t(name,133,y+28,34,200,'#fff');t(dest,428,y+28,33,342,'#fdcc80');
   t('JR EAST',904,y+28,23,178,'#e3ecea');r(756,y+8,2,40,'#444');
   r(0,y+55,1024,1,'#434543')
  })
 });
 function wing(x,z,w,d,bright=white){
  slab(x,0,z,w,d,pave,bright,w/6,d/6);
  slab(x,3.12,z,w,d,soffit,bright,w/4.8,d/4.8,true)
 }
 function flank(x,z,len,a){
  const side=abs(a)===H;
  panel(x,1.56,z,len,3.12,a,white,wall,len/4.8);
  cube(x,3.01,z,side?.19:len,.22,side?len:.19,0x4c4c4d);
  cube(x,.077,z,side?.11:len,.154,side?len:.11,dark);
  slab(x+.11*sin(a),.005,z+.11*cos(a),side?.23:len,side?len:.23,pave,0x606269,side?.032:len/6,side?len/6:.032)
 }
 // A free east-west path skirts the paid island. Cut the floor at
 // both stairs to show the first descending flight from the mezzanine.
 for(const s of S){
  wing(s*6.9,-5,10.2,42);
  flank(s*12,9.7,12.6,-s*H);
  if(s===1)flank(12,-14.7,22.6,-H);
  else{
   flank(-12,-23.5,5,H);flank(-12,-9.2,11.6,H);
   wing(-33,-18,42,6);
   for(const q of S){
    flank(-33,-18+q*3,42,q>0?PI:0);strip(-33,-18+q*1.55,41.8,.2);
    for(let i=0;i<8;i++)poster(-15-i*5,-18+q*2.91,q>0?PI:0,i%2,3.44,1.55)
   }
   panel(-54,1.56,-18,6,3.12,H,0xe8e0d5,wall);
   const gyoko=sign('行幸地下通路・大手町駅','Gyoko Gallery  /  Otemachi','↑','#ffda36','#142235');
   hang(-11.32,-18,H,4.5,.65,gyoko,east);
   hang(-8,-14.25,0,3.48,.55,sign('行幸地下通路・二重橋前','Gyoko Gallery  /  Nijubashimae','←'),sign('JR東京駅・丸ビル','JR Tokyo Station  /  Marubiru','↑'));
   tactile(-30.9,-18,46.2,.31);
  }
  for(let i=0;i<8;i++){
   const z=12.5-i*5;
   for(const x of [4.25,9.7])strip(s*x,z,.27,4.67)
  }
  for(let i=0;i<4;i++)if(s===1||i>1)poster(s*11.911,-22+i*4.7,-s*H,i);
  for(let i=0;i<2;i++)poster(s*11.911,6.1+i*3.6,-s*H,1-i);
 }
 wing(0,-12,3.6,7.4);wing(0,-23.6,3.6,4.8);wing(0,6.4,3.6,19.2);
 flank(0,16,24,PI);
 // The Metro's northern concourse continues past the central mezzanine
 // towards M9 and M11–14; do not cap this with a false wall.
 flank(-3.65,-26,16.7,0);flank(10.65,-26,2.7,0);
 wing(7,-34.25,4.6,16.5);
 flank(4.7,-34.25,16.5,H);flank(9.3,-34.25,16.5,-H);
 flank(7,-42.5,4.6,0);
 for(let z=-30;z>=-40;z-=5)strip(7,z,2.4,.18);
 tactile(7,-25.5,.31,9);
 strip(7,-28.1,2.4,.18);
 hang(7,-24.4,0,4.8,.64,sign('M9–14 新丸ビル・丸の内北口','Shin-Marunouchi Bldg. / North Exit','↑','#ffdb45','#182337'),east);

 for(const [x,w] of [[-26.5,29],[20,16]]){
  wing(x,0,w,6.8);
  for(const s of S){
   flank(x,s*3.4,w,s>0?PI:0);
   strip(x,s*1.48,w-.09,.192);
   for(let j=0;j<Math.floor(w/4.81);j++){
    const p=x-w/2+3+j*4.8;
    cube(p,1.54,s*3.292,.114,3.08,.186,steel);
    if(j%3===1){
     poster(p+1.22*s,s*3.302,s>0?PI:0,2);
     cube(p-1.21*s,1.27,s*3.316,1.68,2.53,.119,0x737675);
     for(const d of S){
      const a=p-1.21*s+.403*d;
      cube(a,1.25,s*3.24,.79,2.449,.036,0xaba9a1);
      cube(a-.301*d,.988,s*3.2,.079,.27,.055,dark);
      for(let i=0;i<8;i++)cube(a,.14+.029*i,s*3.207,.452,.011,.04,0x63666b)
     }
    }else if(j%3===2)poster(p+1.41,s*3.302,s>0?PI:0,(s>0?0:1));
    else for(const d of S)poster(p+1.26*d,s*3.302,s>0?PI:0,(j+(d>0?1:0)+(s>0?1:0))%3);
    cube(p-1.12,3.051,0,.164,.12,6.8,0xb2b0aa)
   }
  }
 }
 // Recessed glazed end on the building side, before the room transition.
 panel(-41,1.56,0,6.8,3.12,H,0xacb8b9,maruGlass);
 for(const z of [-3.07,-2.39,2.39,3.07])cube(-40.43,1.55,z,1.27,3.10,.115,0x424b55);
 hang(-39.62,0,H,4,.64,west,east);
 hang(-26.1,0,-H,3.72,.64,east,west);
 const turn=sign('丸ノ内線　東京駅','Marunouchi Line    Tokyo','←');
 hang(-14.1,0,-H,3.31,.585,turn,west);
 hang(9.79,0,-H,3.4,.595,east,sign('丸ノ内線　東京駅','Marunouchi Line    Tokyo','→'));
 hang(18.65,0,-H,4.03,.65,east,toMetro);
 tactile(-.6,0,77.6,.31);
 for(const s of S){
  tactile(7.8*s,-10.5,.312,21);
  tactile(5.6*s,-12,4.4,.315);
  for(const z of [0,-12])tactile(7.8*s,z,.56,.56);
  pier(s*5.9,2.62);pier(s*5.9,-3.18);pier(s*5.9,-21.3);
  hang(s*4.81,-12,s*H,3.82,.63,toMetro,s>0?east:west);
  gates(k,block,s*3.42,-12,3,false)
 }
 const toJR=sign('JR線のりかえ','Transfer to JR Lines','↑','#ffde49','#161f25');
 const lower=sign('1・2　丸ノ内線のりば','B2    Marunouchi Line    Platforms','↓');
 const transfer=sign('JR線のりかえ','Transfer to JR Lines','←','#ffda36','#142235');
 const building=sign('丸ビル・二重橋前駅','Marunouchi Bldg. / Nijubashimae','→','#ffda36','#142235');
 const landingWall=texture(672,480,(g,r,t,w)=>{
  r(0,0,672,480,w(0,0,0,480,'#393b3f','#7e8081','#b4b4b2','#dcddd7','#aaaaa3'));
  for(let i=0;i<7;i++)r(96*i,0,1.5,480,'#34373a6f');
  for(let i=0;i<5;i++)r(0,96*i,672,1.5,'#34373a6f');
  r(0,195,672,42,'#ae1228');
  r(177,139,318,150,'#323838');r(180,142,312,144,'#faf8f1');
  roundel(g,t,237,212,41);
  t('東　京',382,193,53,179);t('Tokyo',382,248,32,158)
 });
 const brand=sign('UNIQLO','ユニクロ','','#b71f24');
 for(const s of S){
  // Rounded light wells over the fare gates.
  const face=s>0?0:PI;
  const c=level(s)+s*.06;
  const o=c+s*1.961;
  for(const d of S){
   const x=d*1.86;
   cube(x,.07,o,.13,6.09,5.58,0x909497);
   cube(x,1.85,c+s*2.18,.15,2.51,4.46,0xd1d2ce);
   cube(d*2.55,1.52,c+s*1.998,1.31,3.04,4.08,0xd6d8d4);
   block(d*2.55,c+s*1.998,1.41,4.08);
   beam([d*1.66,.92,c-s*.84],[d*1.66,-1.63,c+s*4.24],.062,0x79818a);
   for(let i=0;i<6;i++)cube(d*1.733,.81-i*.441,c+s*(-.64+i*.882),.151,.051,.043,0x384248);
   panel(x-d*.085,.08,o,5.61,5.92,-d*H,0xadacaa,wall);
   pier(d*2.77,level(s)-s*.348,.364,undefined,metroPlate);
   panel(d*3.22,1.54,c+s*2.1,3.98,3.01,d*H,0xb7bcbd,wall);
   panel(d*3.235,1.986,c+s*2.1,2.99,.551,d*H,white,d>0?store:metro);
   panel(d*3.235,1.2,c+s*2.1,2.73,.468,d*H,white,d>0?transfer:building);
   for(const v of [.18,3.89])cube(d*3.225,1.56,c+s*v,.082,3.12,.094,steel)
  }
  // Tiled outside wall of the stair enclosure. The route stays outside
  // these walls, between the central gate and Echika fit.
  const endZ=-12+s*9.03;
  block(0,endZ,6.37,.147);
  panel(0,1.555,endZ+s*.089,6.42,3.11,face,0xc9cbca,wall,1.26);
  panel(0,1.97,endZ+s*.101,3.25,.548,face,white,metro);
  for(const d of S){
   cube(d*3.17,1.55,endZ,.092,3.11,.226,0x727572);
   cube(d*2.391,1.427,endZ+s*.112,.968,1.79,.062,0x31394a);
   panel(d*2.391,1.427,endZ+s*.144,.906,1.704,face,white,k.mapArt)
  }
  cube(0,.123,endZ+s*.12,6.395,.246,.043,0x3d4149);
  // Large white light disks within red trim.
  for(let j=0;j<32;j++){
   const a=j*PI/16,b=a+PI/16;
   const p=(u,y,r)=>[sin(u)*r,y,c+cos(u)*r];
   quad([0,3.03,c],p(b,3.03,2.26),p(a,3.03,2.26),[0,3.03,c],0xfffef8,mat);
   quad(p(a,3.03,2.26),p(b,3.03,2.26),p(b,3.13,2.26),p(a,3.13,2.26),red,mat)
  }
  const z0=-12+3.7*s;
  block(0,c+s*2.86,3.72,4.37);
  for(let i=0;i<19;i++){
   const z=z0+(i+.5)*s*.278,y=-(i+1)*.139;
   slab(0,y,z,3.68,.28,mat,new T.Color(.49-i*.015,.5-i*.015,.5-i*.015));
   slab(0,y+.003,z+.116*s,3.65,.039,mat,0xc4bd96);
   panel(0,y+.075,z-.139*s,3.65,.15,face+PI,0x686a69,mat)
  }
  cube(0,.1,z0+5.037*s,3.81,6.2,.165,0x282f35);
  panel(0,-1.188,z0+4.93*s,3.62,2.768,face+PI,white,landingWall);
  panel(0,1.44,z0+4.936*s,3.66,3.375,face+PI,0xabafb6,wall);
  slab(0,3.12,z0+2.51*s,3.66,5.08,soffit,white,1,1,true);
  strip(0,z0+3.86*s,2.6,.198);
  for(const d of S)cube(d*1.77,1.52,z0+.021*s,.08,3.04,.121,steel);
  tactile(0,z0-s*.42,3.46,.56);
  hang(0,c,face+PI,3.3,.568,lower,metro);
  hang(7.8*s,-4.21,0,3.32,.56,s===-1?sign('行幸地下通路・丸ノ内線','Gyoko Gallery / Marunouchi Line','↑'):toMetro,s>0?toJR:west)
 }
 // A small wrap-around tenant frontage, south of the central gate.
 block(0,9.75,6.2,10.1);
 cube(0,1.56,9.75,6.2,3.12,10.1,0x302627);
 for(const s of S)panel(s*3.11,1.24,9.75,10.07,2.47,s*H,white,maruGlass,1.6,1);
 panel(0,1.24,4.688,6.2,2.47,PI,white,maruGlass);
 panel(-1.31,2.776,4.687,2.34,.471,PI,white,brand);
 panel(1.48,2.776,4.687,2.79,.471,PI,white,store);
 for(const x of [-2.2,2.2])strip(x,2.19,.28,3);
 // JR hall, glazed piers, black bilingual wayfinding and green validators.
 wing(40.5,0,25,18);
 for(const s of S){
  if(s<0)flank(40.5,-9,25,0);
  else{
   const a=southAxis-southHalf,b=southAxis+southHalf;
   flank((28+a)/2,9,a-28,PI);flank((53+b)/2,9,53-b,PI)
  }
  flank(28,s*6.2,5.6,H);
  for(let i=s>0?1:0;i<4;i++)poster(32+i*5,s*8.91,s>0?PI:0,i);
  for(const z of [2,6])strip(40.45,s*z,24.9,.24);
  for(const x of [30,39,46,51])pier(x,s*7.05,.53);
  for(const x of [31,45])pier(x,3.64*s,.467);
  cube(39,1.547,s*7.76,.61,3.095,2.48,0x34312f);
  block(39,s*7.76,.61,2.48);
  for(let i=0;i<11;i++)cube(38.67,1.53,s*(6.65+i*.208),.05,3.05,.083,0x897970);
  tactile(33.75,s*4.05,.32,8.1)
 }
 // Stay west of the JR validators. The north-south concourse is
 // accessible without passing through either operator's fare gates.
 const southGuide=arrow=>texture(1136,176,(g,r,t)=>{
  r(0,0,1136,176,'#252325');r(0,0,143,176,'#ffd943');
  t(arrow,71,80,131,117,'#15191d');
  t('丸の内地下南口',409,56,61,485,'#fff');
  t('Marunouchi Underground South Exit',411,129,29,484,'#fff');
  r(676,19,2,138,'#929092');r(724,44,76,76,'#c92257');
  t('JE',762,84,39,62,'#fff');t('京葉線',949,57,62,260,'#fff');
  t('Keiyo Line',949,125,34,255,'#fff')
 });
 const south=southGuide('↑');
 const north=sign('丸の内地下中央口','Marunouchi Underground Central Entrance','→');
 wing(southAxis,16.5,southHalf*2,15);
 flank(southAxis,24,southHalf*2,PI);
 for(const s of S){
  const x=southAxis+s*southHalf;
  flank(x,16.5,15,-s*H);
  strip(southAxis+s*1.27,16.44,.19,14.86);
  for(const z of [9.08,14.72,20.46]){
   cube(x-s*.098,1.56,z,.22,3.11,.27,0x595756);
   cube(x-s*.221,1.54,z,.04,3.07,.08,0xfff2cd)
  }
  for(const z of [11.3,17.1,21.9])poster(x-s*.086,z,-s*H,(z===17.1?0:1)+(s>0?1:0),1.13,1.66)
 }
 tactile(southAxis,15.68,.32,15.16);
 slab(southAxis,.012,0,.6,.6,k.studs,white,2,2);
 hang(southAxis,8.87,PI,3.98,.615,south,north,2.632);
 hang(southAxis,18.86,PI,3.67,.567,south,north,2.632);
 panel(southAxis,1.45,23.89,4.57,2.71,PI,white,maruGlass,.93);
 hang(28.5,2.12,-H,2.45,.404,southGuide('→'),west,2.533);
 tactile(40.73,0,5,.31);
 // East wall with the opening into Gransta B1 and its preview stub.
 flank(53,-5.725,6.55,-H);flank(53,5.725,6.55,-H);
 panel(53,2.86,0,4.9,.52,-H,white,wall,1);cube(53,2.6,0,.19,.08,4.9,0x4c4c4d);
 wing(56.5,0,7,4.9);
 panel(56.5,1.56,-2.45,7,3.12,0,white,wall,7/4.8);panel(56.5,1.56,2.45,7,3.12,PI,white,wall,7/4.8);
 panel(60,1.56,0,4.9,3.12,-H,white,wall,1);
 hang(55.2,0,-H,3.9,.62,sign('グランスタ東京 B1　デリゾーン・銀の鈴','Gransta Tokyo B1    Deli Zone / Silver Bell','→'),sign('丸の内地下中央口・丸ノ内線','Marunouchi Underground Central Exit / Marunouchi Line','↑','#ffdb47','#15191d'),2.58);
 gates(k,block,39,0,5,true);
 const entrance=sign('東京駅　丸の内地下中央口','Tokyo Station    Marunouchi Underground Central Entrance','JR','#1e1b1c');
 const exit=sign('丸の内地下中央口','Marunouchi Underground Central Exit','↑','#ffdb47','#15191d');
 hang(38.43,0,-H,5.07,.83,entrance,exit,2.634);
 const jj=sign('JR線　のりば','JR Lines','JR','#1e1b1c');
 const backWest=sign('丸ビル・二重橋前駅','Marunouchi Bldg. / Nijubashimae','↑','#ffdb47','#15191d');
 const backMetro=sign('丸ノ内線のりかえ','Marunouchi Line','M','#ffdb47','#15191d');
 for(const s of S){
  hang(38.43,4.512*s,-H,3.91,.83,jj,s<0?backMetro:backWest,2.634);
  hang(44.25,2.303*s,-H,4.12,.832,departures,entrance,2.627);
  // Gransta showcases either side of the opening into the B1 deli zone.
  panel(52.87,1.26,5.1675*s,5.435,2.48,-H,white,maruGlass,.93);
  panel(52.84,2.76,5.1675*s,4.71,.56,-H,white,sign('GRANSTA     TOKYO','グランスタ東京','','#463831'));
  cube(52.74,1.28,s*2.45,.17,2.56,.067,0x453b36);
  for(let i=2;i<6;i++)cube(52.74,1.28,s*(.53+1.41*i),.17,2.56,.067,0x453b36);
  block(52.88,5.275*s,.35,5.65)
 }
 finish()
}

function island(scene,block){
 const k=kit(scene,block,'M17 東京　丸ノ内線 B2');
 const {cube,slab,tactile,strip,hang,pier,poster,panel,quad,beam,finish,shade,pave,mat,wall,soffit}=k;
 const station=texture(984,256,(g,r,t)=>{
  r(0,0,984,256,'#fffef8');roundel(g,t,103,107,77);
  t('東　京',560,64,95,585);t('とうきょう',560,140,41,600);
  t('Tokyo',560,196,49,555);r(0,239,984,17,'#dd2037')
 });
 const badge=texture(272,440,(g,r,t)=>{
  r(0,0,272,440,'#fffefa');r(0,229,272,211,'#dc1b32');
  t('東京',136,76,88,246);t('とうきょう',136,145,34,256);t('Tokyo',136,196,38,205);
  roundel(g,t,136,332,79)
 });
 const line=texture(768,512,(g,r,t,w)=>{
  r(0,0,768,512,w(0,0,0,512,'#0c1220','#7c8185','#f5f6f1','#b0b7b7','#51555c','#191d22'));
  for(let i=0;i<9;i++)r(85.33*i,0,1.75,512,'#35384599');
  for(let i=0;i<5;i++)r(0,102.4*i,768,1.58,'#464b5399');
  r(0,109,768,136,'#dde1df');r(0,210,768,35,'#b71c2b');
  for(let i=0;i<18;i++)r(42.66*i,108,1.3,138,'#47465180')
 });
 const door=texture(416,264,(g,r,t,w)=>{
  r(0,0,416,264,w(0,0,0,264,'#e8e7de','#c8c8c0','#c4c5bd','#878984'));
  for(const x of [0,391])r(x,0,25,264,'#d42035');
  r(0,0,416,7,'#fffdf8');r(0,7,416,3,'#4d4d50');r(25,218,366,39,'#b4b6b4');
  r(190,24,36,34,'#ba942d');r(63,64,295,124,'#818489');
  r(65,66,291,119,w(0,66,0,187,'#d3d3c9','#c0c1bc'));r(112,135,186,3,'#cbd0cf')
 });
 const sliding=texture(392,240,(g,r,t,w)=>{
  r(0,0,392,240,w(0,0,0,240,'#bbbcb6','#e0e1de','#c0bfbb','#a1a4a1'));
  r(0,0,392,8,'#888884');r(0,8,392,5,'#babcbf');r(193,0,6,240,'#58575a');
  for(const x of [20,239])r(x,25,128,1,'#a5a8a5')
 });
 const mark=texture(360,128,(g,r,t)=>{
  r(0,0,360,128,'#25364c');t('↑   乗 車 口   ↑',180,66,48,318,'#fff')
 });
 const exit=sign('中央改札　JR線のりかえ','Central Gate   /   JR Lines','↑','#ffdc48','#192434');
 const direct=[
  sign('大手町・後楽園・池袋方面','Otemachi, Korakuen, Ikebukuro','2'),
  sign('銀座・新宿・荻窪方面','Ginza, Shinjuku, Ogikubo','1')
 ];
 const ends=texture(768,512,(g,r,t,w)=>{
  r(0,0,768,512,w(0,0,0,512,'#171b23','#646a70','#414544','#161c22'));
  for(let i=0;i<12;i++)r(64*i,0,3,512,'#2b2e32');
  for(let i=0;i<11;i++)r(0,48*i,768,1,'#676c69')
 });
 for(let i=0;i<20;i++){
  const z=-57+i*6;
  slab(0,0,z,10,6,pave,white,1.6,1);
  if(abs(z)>15||abs(z)<6){
   slab(0,3.12,z,4,6,soffit,white,1,1.25,true);
   strip(0,z,.415,5.83)
  }
  for(const s of S){
   const a=-s*H;
   slab(s*3.5,3.12,z,3,6,soffit,white,.62,1.25,true);
   strip(s*4.27,z,.33,5.89);
   slab(s*6.9,3.17,z,3.8,6,mat,0x171c26,1,1,true);
   slab(s*6.9,-1.08,z,3.8,6,mat,0x1b2025);
   panel(s*8.8,1.04,z,6,4.27,a,white,line);
   panel(s*5,-.54,z,6,1.08,-a,dark,mat);
   tactile(s*4.05,z,.343,6);
   // Segmented red jambs and the pale double-leaf screen doors.
   cube(s*4.93,.64,z,.197,1.28,3.85,0xb8bab9);
   panel(s*4.82,.643,z,3.855,1.278,a,white,door);
   for(const d of S){
    cube(s*4.942,.563,z+d*2.455,.087,1.126,1.087,0xb4b7b1);
    panel(s*4.887,.562,z+d*2.455,1.091,1.124,a,white,sliding,.5,1,d>0?.5:0);
    cube(s*4.877,1.241,z+d*1.847,.137,.102,.113,0xf22839)
   }
   const a1=s*3.466;
   quad([a1-.185*s,.011,z-3-.61*s],[a1-.185*s,.011,z-3+.61*s],
    [a1+.185*s,.011,z-3+.61*s],[a1+.185*s,.011,z-3-.61*s],white,mark);
   if(i%3===0){
    cube(s*8.732,1.34,z,.135,.996,3.815,0x40454b);
    panel(s*8.659,1.34,z,3.789,.96,a,white,station)
   }
   if(i%3===1&&abs(z)!==33&&abs(z)!==51)poster(s*8.73,z,a,i);
   if(abs(z)>15||abs(z)<=3) pier(s*1.73,z,.405,undefined,badge)
  }
 }
 // Red stripe and bilingual next-stop labels are read from the island.
 for(const s of S){
  const right=s<0?18:16,left=s<0?16:18;
  const stops=texture(1024,198,(g,r,t)=>{
   r(0,0,1024,198,'#f8f8f5');r(0,152,1024,29,'#dc2038');
   for(const [j,n] of [left,17,right].entries()){
    const x=[108,512,916][j],idx=n-16;
    roundel(g,t,x,150,41,n);
    t(['銀座','東京','大手町'][idx],x,37,44,205);
    t(['Ginza','Tokyo','Otemachi'][idx],x,82,26,191)
   }
  });
  for(const z of [-48,-30,30,48]){
   // Place the directional bands between station panels.
   panel(8.698*s,2.48,z,4.72,.92,-s*H,white,stops);
   hang(3.34*s,z+1,0,2.81,.483,direct[s>0?1:0],direct[s>0?1:0])
  }
  for(const x of [-6.9,6.9]){
   cube(x,1.06,s*60,3.8,4.28,.18,0x11151c);
   for(const d of S)cube(x+d*.714,-.887,0,.084,.153,120,0x667078)
  }
  panel(0,1.565,60*s,10,3.15,s>0?PI:0,white,ends);
  panel(0,1.565,59.975*s,3.12,.787,s>0?PI:0,white,station);
  for(let i=0;i<18;i++)cube(-4.59+i*.54,.56,s*57.22,.037,1.11,.036,steel);
  for(const y of [.34,1.116])cube(0,y,s*57.23,9.66,.043,.046,steel)
 }
 for(const s of S)for(const z of [-41,-21,21,41]){
  const x=s*.43;
  block(x,z,.77,2.98);slab(x,.01,z,1.54,3.98,shade);
  for(let i=-2;i<=2;i++){
   const a=z+i*.57;
   cube(x,.421,a,.545,.078,.53,0x282f38);
   cube(x-.228*s,.659,a,.091,.435,.53,0x313944);
   cube(x-.236*s,.901,a,.093,.047,.53,steel);
   cube(x,.213,a,.166,.414,.08,0x585b5e);
   cube(x,.041,a,.512,.064,.126,0x242626)
  }
  cube(x,.313,z,.124,.103,2.84,steel)
 }
 for(const s of S){
  const face=s>0?0:PI;
  const roofZ=12*s, z0=s*14.3;
  // Lower flight, bounded by actual ceiling openings, with wall rails.
  block(0,10.03*s,3.86,8.46);
  slab(0,6.87,roofZ,4.04,12,soffit,white,1,2,true);
  for(const d of S){
   cube(1.913*d,1.58,10.11*s,.17,3.163,8.43,0x8a8d89);
   panel(2.004*d,1.57,10.11*s,8.45,3.14,H*d,white,wall,1.5);
   panel(1.822*d,3.403,roofZ,12.12,6.91,-H*d,white,wall,2,2);
   panel(0,4.98,roofZ+6.01*d,4.04,3.813,d>0?PI:0,white,wall);
   beam([d*1.635,.92,z0+s*.1],[d*1.635,4.84,z0-s*8.36],.065,steel);
   cube(1.909*d,1.53,z0+.023*s,.204,3.06,.119,steel)
  }
  panel(0,3.47,5.91*s,3.81,6.94,face,0xbcc5c6,wall);
  panel(0,1.56,5.89*s,3.86,3.16,face+PI,white,wall);
  panel(0,1.58,5.86*s,3.446,.846,face+PI,white,station);
  for(let j=0;j<25;j++){
   const z=z0-s*(j+.5)*.337,y=(j+1)*.157;
   slab(0,y,z,3.68,.339,mat,0xc3c4bd);
   panel(0,y-.078,z+s*.1685,3.68,.158,face,0x7b7d78,mat);
   slab(0,y+.003,z+s*.136,3.65,.053,mat,j?steel:0xf6d03b)
  }
  hang(0,s*18.16,face,3.18,.55,exit,station);
  tactile(0,s*15.13,3.42,.61);
  strip(0,s*12,2.6,.245,6.84)
 }
 finish()
}
