// Unpaid concourse at the south end of Keiyo Art Road, looking south.
// West is screen right here. The sign names the two adjacent buildings.
// Nijubashi is reached later, on the Shin-Tokyo branch of the NEXT fork.
import {art} from './southFrame.js';
export function artJunction({paint,box,panel,plane,lit,slats,solid,tall}){
 const x=art.x,W=0xffffff,PI=Math.PI;
 const sign=paint(2048,256,(g,r,t,l)=>{
  const dark='#181513',pale='#fffef6';
  r(0,0,2048,256,'#12100f');
  r(3,3,1008,250,l(0,0,1024,142,'#0b381e','#215b3e','#18472e'));
  r(1017,3,625,250,l(0,0,0,256,'#d5cec5','#fffdf3','#eceadf'));
  r(1648,3,397,250,l(0,0,0,256,'#e19724','#ffbf43','#eba930'));
  const arrow=(x,y,reverse)=>{
   g.save();g.translate(x,y);if(reverse)g.rotate(PI*.75);
   g.beginPath();
   for(const [a,b] of [[-74,0],[-4,-70],[20,-70],[-34,-12],[75,-12],[75,12],[-34,12],[20,70],[-4,70]])g.lineTo(a,b);
   g.closePath();g.fillStyle=x<1000?pale:dark;g.fill();g.restore()
  };
  arrow(98,124);arrow(1112,124);arrow(1970,122,true);
  t('JR',290,98,132,185,pale,'900');t('JR東日本',290,187,27,185,pale);
  t('京葉地下丸の内口',601,86,55,393,pale);
  t('Keiyo Underground Marunouchi Gate',601,159,26,389,pale,'500');
  for(const [i,key] of ['JC','JK','JT','JY','JO','JE'].entries()){
   const a=830+53*(i%3),b=i<3?47:116;
   r(a,b,48,57,['#df721e','#36aada','#d88521','#7aa641','#26589a','#bc2b40'][i]);
   r(a+4,b+4,40,49,pale);t(key,a+24,b+29,22,39,dark)
  }
  r(1212,38,46,181,'#ae1e35');t('JE',1235,67,23,40,pale);
  t('京葉線',1370,92,66,197,dark);t('Keiyo Line',1370,166,32,183,dark);
  t('（舞浜方面）',1551,72,32,157,dark);t('for Maihama',1551,106,20,148,dark);
  t('（武蔵野線）',1551,161,32,157,dark);t('Musashino Line',1551,196,20,151,dark);
  t('新東京ビル',1817,63,38,161,dark);t('Shin-Tokyo Bldg.',1817,101,20,166,dark);
  t('丸の内パークビルディング',1776,155,30,239,dark);
  t('Marunouchi Park Building',1776,195,17,231,dark,'500')
 });
 const cx=x-.485,z=-3.36;
 box(cx,2.82,z,5.65,.714,.156,0x1b1a17,lit);
 panel(cx,2.82,z-.082,5.58,.656,PI,W,sign);
 for(const u of [-2.42,2.42])box(cx+u,3.21,z,.035,.12,.055,0x37322e,lit);
 // Octagonal medallion and hairline marble joints in the photograph.
 const floor=paint(1024,512,(g,r,t,l)=>{
  r(0,0,1024,512,l(0,0,0,512,'#e3ddd4','#c1b5a7','#aaa195','#dedbd1'));
  r(242,27,540,455,'#a8a093');r(245,30,534,449,'#c5b9a6');
  function oct(rad,c){
   g.beginPath();
   for(let i=0;i<8;i++)g.lineTo(512+rad*Math.cos((i+.5)*PI/4),256+rad*Math.sin((i+.5)*PI/4));
   g.closePath();g.fillStyle=c;g.fill()
  }
  oct(246,'#efe8db');oct(165,'#afa898');oct(153,'#e1dbca');oct(47,'#aaa499');
  for(let m=1;m<16;m++)r(m*64,0,1,512,'#58514733');
  for(let m=1;m<8;m++)r(0,m*64,1024,1,'#58514733');
  for(let i=0;i<6300;i++)r((i*37.636)%1024,(i*254.232)%512,1.9,1,'#58361917')
 });
 plane(x+.54,.005,0,12,6,W,floor);
 const wall=paint(768,512,(g,r,t,l)=>{
  r(0,0,768,512,l(0,0,0,512,'#696661','#a29e95','#b7b3a9','#928d83','#b1a699'));
  for(let i=0;i<2;i++){
   const u=190+i*384,light=g.createRadialGradient(u,203,0,u,203,210);
   light.addColorStop(0,'#fffbeaa8');light.addColorStop(1,'#fffbea00');r(u-210,0,420,417,light)
  }
  for(let i=0;i<6;i++)r(i*128,0,1,512,'#5a554f46')
 });
 panel(x,1.635,2.997,16.5,3.27,PI,W,wall,3);
 box(x,.063,2.977,16.5,.126,.05,0x777068,lit);
 for(const u of [-7.8,-2.68,2.68,7.8]){
  box(x+u,1.634,2.925,.435,3.268,.15,0xaba496,lit);
  for(const d of [-.213,.213])box(x+u+d,1.634,2.913,.052,3.268,.19,0x534739,lit);
  for(const d of [-.78,.78])box(x+u+d,.087,2.935,.12,.037,.055,0xfffbe7,lit)
 }
 plane(x,tall-.016,0,14,6,W,slats,4,1);
 box(x,3.236,-3,8.5,.079,.108,0x4a443a,lit);
 for(const u of [-5.3,-2.5,0,2.5,5.3]){
  for(const v of [-2.43,.25,2.52]){
   box(x+u,tall-.043,v,.29,.05,.218,0x65615b,lit);
   plane(x+u,tall-.071,v,.169,.134,0xfffeeb,lit)
  }
 }
 for(const s of [-1,1]){
  const u=x+s*(art.half-.16);
  box(u,1.63,-3.15,.39,3.26,.54,0x958e82,lit);solid(u,-3.15,.39,.54);
  for(const d of [-.153,.153])box(u+d,1.63,-3.15,.034,3.26,.56,0x594737,lit)
 }
 // The tactile line turns before the centre medallion. The westward
 // branch bends around it. Keep the two routes outside the ticket gates.
 function path(a,b,u,v){
  const depth=a===u,w=depth?.32:Math.abs(u-a),d=depth?Math.abs(b-v):.32;
  const mid=(a+u)*.5,n=(b+v)*.5;
  plane(mid,.019,n,w,d,0xdbad2c);
  for(const k of [-.119,-.04,.04,.119])plane(mid+(depth?k:0),.022,n+(depth?0:k),depth?.037:w,depth?d:.037,0xf4ca52)
 }
 const a=x-2.75,b=x+3.59;
 path(a,-3.68,b,-3.68);path(a,-3.68,a,0);path(b,-3.68,b,0);
 path(a,0,x-7.34,0);path(b,0,x+5.24,0);
 for(const [u,v] of [[x,-3.68],[a,-3.68],[a,0],[b,-3.68],[b,0]]){
  plane(u,.024,v,.51,.51,0xe3b42e);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)plane(u+.066*i,.027,v+.066*j,.032,.032,0xffdb65)
 }
}
