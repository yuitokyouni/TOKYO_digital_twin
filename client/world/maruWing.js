// Tokyo Station end of the retail arcade. Coordinates follow marucube.js.
// The 1F and 2F shop order and branching follow the two supplied guide maps.
// Service areas, closed doors and the ends of the B2 stairs are schematic.
const {PI,ceil,abs}=Math,H=PI/2,white=0xffffff,oak=0x614d3a,steel=0xb4b5b0,iron=0x353736;
export function wing(level,x,z){
 if(z<12&&x<18)return false;
 if(level===0){
  return x>=-2.68&&x<=6.8&&z<=50.35||
   x>=6.8&&x<=18&&z>=12&&z<=18.8||
   x>=18&&x<=46&&z>=5.9&&z<=31.35||
   x>=6.8&&x<=16.15&&z>=31.5&&z<=38.65||
   x>=6.8&&x<=42&&z>=38.65&&z<=43
 }
 if(level===1){
  return (x>=-10.65&&x<=6.8&&z<=49.95&&
   !(x>-6.23&&x< -3.18&&z>16.4&&z<38.8)&&
   !(x>3.03&&x<6.67&&z>21.5&&z<29.5))||
   x>=6.8&&x<=38&&z>=12.9&&z<=16.12||
   x>=38&&x<=41.5&&z>=7&&z<=24.55
 }
 return x>=-3.1&&x<=6.8&&z<=40.6&&!(x> -2.62&&x<1.02&&z>21.5&&z<29.5)
}
function surfaces({canvas,rnd}){
 const tile=canvas(512,512,(g,r,f)=>{
  r(0,0,512,512,'#92877c');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const p=188+Math.floor(rnd()*13);
   r(i*64+.5,j*64+.5,63,63,'rgb('+p+','+(p-8)+','+(p-18)+')');
   r(i*64+.5,j*64+.5,63,1,'#fffcef63')
  }
  for(let i=0;i<5200;i++)r(rnd()*512,rnd()*512,rnd()*4+.6,.74,'#684d3d18');
  r(0,0,512,512,f(0,0,512,0,'#6d5d522b','#fff5ee4f','#6d5d522b'))
 });
 const lights=canvas(512,256,(g,r,f)=>{
  r(0,0,512,256,f(0,0,0,256,'#938470','#e5dac6','#c9bbaa','#e5dac6','#938470'));
  for(let j=0;j<9;j++)r(j*64,0,1,256,'#807465');
  for(const y of [43,212]){
   r(0,y-6,512,12,'#655c50');
   r(1,y-3,510,6,'#fffde6');
   for(const x of [64,192,320,448]){
    const a=g.createRadialGradient(x,y,3,x,y,48);
    a.addColorStop(0,'#fff9db');a.addColorStop(1,'#fff5dd00');
    r(x-48,y-48,96,96,a);r(x-3,y-4,6,8,'#fff')
   }
  }
 });
 const stone=canvas(384,384,(g,r,f)=>{
  r(0,0,384,384,'#998772');
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
   const p=193+Math.floor(12*rnd());
   r(i*128+.64,j*64+.64,126.7,62.7,'rgb('+p+','+(p-12)+','+(p-30)+')')
  }
  for(let j=0;j<3700;j++)r(rnd()*384,rnd()*384,rnd()*18+.3,.43,'#462d1d24');
  r(0,0,384,384,f(0,0,0,384,'#4a433c3d','#fff2d633','#47382e54'))
 });
 return {tile,lights,stone}
}
export function mall(t,h,{boutique,bar},level){
 const {ground,panel,box,plaque,light,clear,quad,block,drum,contact}=t;
 const {tile,lights,stone}=surfaces(t);
 const accessories=t.canvas(896,384,(g,r,f)=>{
  r(0,0,896,384,f(0,0,0,384,'#473733','#aa8c6d','#604335'));
  for(let i=0;i<7;i++){
   for(let j=0;j<3;j++){
    const x=128*i,y=128+j*87;
    r(x,y-83,128,82,f(0,y-83,0,y,'#fff0c8','#d2b58b','#986e4b'));
    r(x,y-83,128,3,'#fff3d9');
    for(const s of [0,1]){
     const a=x+10+s*57,b=y-28-t.rnd()*14,col=['#9d5439','#323534','#624637','#d6c0a4','#77362a','#7a7b68'][Math.floor(t.rnd()*6)];
     g.lineWidth=2;g.strokeStyle=col;g.beginPath();g.arc(a+21,b,12,PI,PI*2);g.stroke();
     r(a,b,41,y-b,col);r(a,b+2,41,5,'#f5d69a49');r(a+18,b+5,5,5,'#c4ab7d')
    }
    r(x,y,128,5,'#6e5342')
   }
   r(i*128,32,6,318,'#634a36');r(i*128+1,32,1,318,'#ffebcb')
  }
  r(0,303,896,81,f(0,303,0,384,'#795d49','#3d352d'));
  r(0,0,896,384,f(0,290,96,0,'#d6f5ff28','#ffffff00','#d6f2ff4a'))
 });
 const glazing=t.canvas(768,384,(g,r,f)=>{
  r(0,0,768,384,f(0,0,0,384,'#849499','#d5dedf','#b2bdbf','#7a827d'));
  for(let j=0;j<4;j++)for(let i=0;i<9;i++){
   const x=i*86,y=j*69;
   r(x,y,3,69,'#848782');r(x+4,y+3,81,51,f(0,y+3,0,y+54,'#49616a','#a8bbbd'));
   r(x+9,y+8,28,3,'#f4efe6');r(x+42,y+7,1,48,'#707d81')
  }
  for(let i=0;i<70;i++){
   g.fillStyle=i%2?'#52664c':'#374d41';g.beginPath();g.arc(t.rnd()*768,230+t.rnd()*41,18+t.rnd()*13,0,PI*2);g.fill()
  }
  r(0,283,768,9,'#787a71');r(0,292,768,27,'#c4c3b9');
  r(0,0,768,384,f(0,0,340,0,'#f7faf357','#edf7fd13','#f4efde57'))
 });
 const ceiling=(a,b,l,r,y)=>{
  quad([a,y,l],[b,y,l],[b,y,r],[a,y,r],white,lights,(b-a)/5,(r-l)/3.7)
 };
 function slab(a,b,l,r,n){
  const y=n*h,w=b-a,d=r-l;
  ground((a+b)/2,(l+r)/2,w,d,y,tile,white,w/5.6,d/5.6);
  if(!n)return;
  ceiling(a,b,l,r,y-.34);
  for(const side of [-1,1]){
   panel((a+b)/2,y-.17,side>0?r:l,w,.34,side>0?0:PI,oak);
   panel(side>0?b:a,y-.17,(l+r)/2,d,.34,side*H,oak)
  }
 }
 function wall(x1,z1,x2,z2,n,colour=white){
  const w=abs(x2-x1),d=abs(z2-z1),x=(x1+x2)/2,z=(z1+z2)/2;
  box(x,n*h+(h-.33)/2,z,w||.11,h-.32,d||.11,colour,stone,4.2,3.44);
  box(x,n*h+.11,z,w||.18,.22,d||.18,oak);
  box(x,n*h+h-.45,z,w||.22,.235,d||.22,0x9d8361)
 }
 function rail(a,l,b,r,n){
  const x=(a+b)/2,z=(l+r)/2,y=n*h,w=abs(a-b),d=abs(l-r);
  box(x,y+.5,z,w||.046,.97,d||.046,0x7ca4af,clear);
  box(x,y+1.04,z,w||.1,.066,d||.1,oak);
  box(x,y+.047,z,w||.13,.093,d||.13,steel);
  box(x,y-.29,z,w||.066,.034,d||.066,0xffdb95,light);
  const posts=ceil((w+d)/1.5);
  for(let i=0;i<=posts;i++)box(a+(b-a)*i/posts,y+.53,l+(r-l)*i/posts,.047,1.02,.047,steel)
 }
 function shop(x,l,r,n,face,name,trim=0x493a30,tint=white,display=boutique){
  const z=(l+r)/2,w=r-l,y=n*h;
  panel(x-face*.29,y+1.57,z,w,3.13,face*H,tint,display,w/10);
  // Close the reveals between the shop glass and its recessed display.
  for(const side of [-1,1])box(x-face*.13,y+1.42,z+side*(w-.03)/2,.46,2.86,.037,trim);
  box(x,y+.104,z,.49,.21,w,trim);
  box(x,y+3.136,z,.47,.61,w,trim);
  box(x,y+2.828,z,.51,.045,w-.25,0xffe0ab,light);
  panel(x+face*.059,y+1.46,z,w,2.77,face*H,0xb3c9c6,clear);
  for(let i=0;i<=ceil(w/1.72);i++){
   const p=l+i*w/ceil(w/1.72);
   box(x+face*.09,y+1.48,p,.08,2.76,.062,0x6b6456)
  }
  for(const s of [-1,1])box(x+face*.16,y+1.23,z+.144*s,.088,.73,.046,0xb99a70);
  if(name)plaque(x+face*.24,y+3.136,z,Math.min(w-.42,name.length*.21+1.82),.44,face*H,name,'#373430')
 }
 function sign(x,z,n,forward,back,w=4.5){
  const y=n*h+2.815;
  box(x,y,z,w,.47,.12,iron);
  plaque(x,y,z-.067,w-.04,.442,PI,forward);
  plaque(x,y,z+.067,w-.04,.442,0,back);
  for(const s of [-1,1])box(x+s*w*.42,y+.41,z,.03,.45,.03,steel)
 }
 // Ground floor. A central shopping street extends far past the escalators
 // to the station entrance. A broad cross passage leads to the office lobby.
 slab(-2.72,6.8,12,50.5,0);
 slab(6.8,18,12,18.8,0);
 slab(18,46,5.9,31.35,0);
 slab(6.8,16.24,31.5,31.58,0);
 slab(6.8,7,31.58,38.65,0);
 slab(6.8,42,38.65,43,0);
 shop(-2.83,12,26.5,0,1,'THE FRONT ROOM',0x604532,0xf1e2ce,bar);
 shop(-2.83,26.5,34.8,0,1,'H.P.FRANCE BIJOUX',0x383636,0xbed1d6,accessories);
 shop(-2.83,34.8,50.46,0,1,'MUSE de Deuxième Classe',0x3e4242,0xf7eee6);
 shop(6.98,18.8,31.5,0,-1,'DES PRÉS',0x413d39,0xe3dcd1);
 shop(6.98,43,50.46,0,-1,'conte',0x5a4f47);
 wall(6.8,18.8,18,18.8,0);wall(6.8,31.5,16.24,31.5,0);
 wall(6.8,12,18,12,0);

 wall(16.25,31.5,16.25,38.65,0);
 wall(16.25,38.65,42,38.65,0);wall(6.8,43,42,43,0);wall(42,38.65,42,43,0);
 ceiling(6.8,16.25,31.5,43,h-.34);
 ceiling(16.25,42,38.65,43,h-.34);
 // Glass in the real exit bay, at the far end of the retail street.
 panel(2,1.77,50.63,9.65,3.52,PI,0xe5ecef,glazing);
 panel(2,1.77,50.47,9.65,3.52,PI,0x99adb1,clear);
 for(let j=-2;j<=5;j++){
  const x=j*1.24;
  box(x,1.6,50.43,.052,3.25,.137,steel);
  box(x+.61,.37,50.38,1.18,.74,.083,0xada999);
  box(x+.61,1.35,50.38,1.18,.094,.071,0xd8d2c9)
 }
 box(.02,.012,49.57,5.24,.023,1.49,0x544a43);
 sign(0,48.7,0,'東京駅方面　Tokyo Station　↑','丸ビル　1F',4.85);
 sign(.6,12.7,0,'←　オフィス　　↑　ショップ・東京駅方面','↑　マルキューブ　・　丸の内仲通り',5.43);
 sign(4.58,20.65,0,'↗　2F　ショップ','オフィスエントランス　→',3.37);
 sign(4.58,30.4,0,'B1　丸チカ　↖','↖　2F　ショップ',3.37);
 plaque(12.65,2.63,18.72,5.18,.55,PI,'オフィスエントランスホール　←');
 plaque(12.65,2.64,12.08,5.3,.49,0,'←　マルキューブ　　オフィス　→');
 // The band in the lobby floor and the doors face the public entrance.
 for(const s of [-1,1]){
  ground(31.8,15.5+s*2.62,28,.23,.007,light,0x967f68);
  ground(31.8,15.5+s*2.44,28,.054,.009,light,0xb59264);
  ground(12.3,15.5+s*2.62,11,.23,.007,light,0x967f68);
  ground(12.3,15.5+s*2.44,11,.054,.009,light,0xb59264)
 }
 box(18.63,2.84,15.5,.126,.49,5.58,iron);
 plaque(18.56,2.84,15.5,5.52,.46,-H,'オフィスエントランス　　OFFICE LOBBY');
 plaque(18.7,2.84,15.5,5.52,.46,H,'↑　マルキューブ　・　東京駅方面');
 for(const z of [13.23,17.77])box(18.63,3.25,z,.038,.4,.038,steel);
 // Outer wall of the stairwell down to Marunouchika.
 box(16.14,-1.91,36.85,.1,3.88,3.54,0x81776c);
 plaque(16.075,-1.25,36.85,2.7,.43,-H,'B1　丸チカ');
 box(15.56,-h-.05,36.85,1.12,.1,3.55,0xc1b3a4);
 for(const s of [-1,1]){
  const z=36.85+s*1.77;
  box(11.51,-1.91,z,9.04,3.83,.094,0xa09685);
  rail(7,z,16.16,z,0)
 }
 rail(16.16,35.08,16.16,38.62,0);
 // Seal the slender strip over the shop reveals beside each escalator.
 ceiling(6.8,7.36,18.8,31.5,h-.34);
 ceiling(6.8,7.36,16.12,50.1,2*h-.34);
 ceiling(-3.56,7.36,12,40.6,3*h-.22);
 // The office elevators face an open hall on the Gyoko-dori side.
 ceiling(18,46,5.9,31.35,h-.34);
 ceiling(6.8,18,12,18.8,h-.34);
 wall(18,5.9,46,5.9,0);wall(18,5.9,18,12,0);
 wall(18,18.8,18,31.35,0);wall(18,31.35,46,31.35,0);
 wall(46,5.9,46,31.35,0);
 plaque(30,2.53,31.25,9.2,.74,PI,'オフィスエントランスホール　　OFFICE LOBBY','#584b41');
 plaque(45.91,2.64,15.5,5.8,.51,-H,'行幸通り側　　Gyoko-dori Ave.');
 for(const x of [22,26,30,34]){
  box(x,1.31,6.04,2.61,2.62,.31,0x494340);
  for(const s of [-1,1])box(x+s*.535,1.17,6.22,1.05,2.34,.054,0xb4aa98);
  box(x,2.48,6.22,.63,.12,.067,0xffdeb6,light);
  box(x+1.53,1.18,6.04,.195,.36,.1,iron);
  for(const y of [1.10,1.24])box(x+1.53,y,6.102,.082,.064,.063,0xffe2ac,light)
 }
 plaque(28,2.99,6.02,9.56,.409,0,'B1 ・ 1F ・ 5F ・ 6F ・ 35F ・ 36F');
 for(const z of [11,15.5,20,24.5,29]){
  panel(45.91,1.38,z,4.23,2.76,-H,white,glazing);
  panel(45.87,1.38,z,4.23,2.76,-H,0x7c979c,clear);
  for(let j=-2;j<=2;j++)box(45.82,1.38,z+j*.99,.14,2.78,.097,iron);
  box(45.83,1.19,z,.165,.058,4.19,steel)
 }
 for(const x of [21,30,39])for(const z of [10.4,21.3,28.65]){
  contact(x,z,2.68,2.64);
  drum(x,.01,z,.59,.59,h-.33,0xc9b99f,12);
  drum(x,.01,z,.603,.603,.23,oak,12);
  drum(x,h-.57,z,.674,.674,.21,0x8c7560,12);
  drum(x,h-.63,z,.632,.632,.057,0xffdfae,12);
  for(const offset of [-.5,.5])box(x+offset,3.37,z,1.53,.05,.104,0xffefcf,light);
  if(!level)block(x,z,1.18,1.18)
 }
 for(const z of [24.48,26.4]){
  box(29,.23,z,6.76,.43,.77,0x534031);box(29,.454,z,6.84,.095,.83,0x987553);
  if(!level)block(29,z,6.84,.83)
 }
 // Second floor wraps a narrow atrium; the crosswalk to the washrooms
 // passes behind the small shop at the escalator on the Tokyo Station side.
 // The small void overlooks a display area behind the ground floor shop
 // windows. Its lower floor is inside the shops, outside the public aisle.
 slab(-6.26,-3.15,16.38,38.82,0);
 wall(-6.26,16.38,-6.26,38.82,0);
 wall(-6.26,16.38,-3.15,16.38,0);wall(-6.26,38.82,-3.15,38.82,0);
 panel(-3.16,1.72,27.6,22.49,3.46,-H,white,bar,2.35);
 panel(-6.19,1.72,27.6,22.49,3.46,H,white,boutique,2.25);
 for(let i=0;i<6;i++){
  const z=18.25+i*3.7;
  contact(-4.61,z,2.44,2.02);
  box(-4.61,.36,z,.88,.72,1.69,oak);box(-4.61,.75,z,1.07,.079,1.82,0xd0af88);
  for(const s of [-1,1])box(-4.61+s*.88,.29,z,.49,.58,.79,0x6c4c36)
 }
 slab(-14,12.3,4.3,12,1);rail(-14,4.3,-10.86,4.3,1);rail(-7.24,4.3,12.3,4.3,1);
 slab(-10.8,6.8,12,16.4,1);slab(-10.8,-6.23,16.4,38.8,1);
 slab(-3.18,6.8,16.4,21.5,1);slab(-3.18,3.03,21.5,29.5,1);
 slab(-3.18,6.8,29.5,38.8,1);slab(-10.8,6.8,38.8,50.5,1);
 rail(-6.23,16.4,-6.23,38.8,1);rail(-3.18,16.4,-3.18,38.8,1);
 rail(-6.23,16.4,-3.18,16.4,1);rail(-6.23,38.8,-3.18,38.8,1);
 rail(3.03,21.5,3.03,29.5,1);rail(3.03,21.5,6.8,21.5,1);
 wall(-13.94,12,-10.8,12,1);
 wall(-10.8,12,-10.8,16.4,1);wall(-10.8,50.1,6.8,50.1,1);
 shop(12.42,4.3,12,1,-1,'BEAUTY & YOUTH',0x3f3b3b);
 wall(6.8,12.08,12.4,12.08,1);wall(6.8,12,6.8,12.9,1);
 shop(-10.88,16.4,26.6,1,1,'STUDIOUS',0x272929,0xada6a4);
 shop(-10.88,26.6,36.9,1,1,'BONAVENTURA',0x956247,0xf4d9d8,accessories);
 shop(-10.88,36.9,50.1,1,1,'GALLARDAGALANTE',0x7a7065);
 shop(6.96,16.12,32.4,1,-1,'Chaos',0x564944);
 shop(6.96,32.4,50.1,1,-1,"JOURNAL STANDARD　L’ESSAGE",0x4a4641,0xbec6c4);
 // This extension sits above the 1F office ceiling.
 ground(22.4,14.51,31.2,3.22,h,tile,white,5.6,.59);
 ground(39.75,15.775,3.5,17.55,h,tile,white,.63,3.1);
 wall(6.8,12.9,38,12.9,1);wall(6.8,16.12,38,16.12,1);
 wall(38,7,38,12.9,1);wall(38,16.12,38,24.55,1);
 wall(38,7,41.5,7,1);wall(38,24.55,41.5,24.55,1);wall(41.5,7,41.5,24.55,1);
 ceiling(6.8,38,12.9,16.12,h*2-.34);ceiling(38,41.5,7,24.55,h*2-.34);
 plaque(41.4,h+2.26,14.55,4.06,.5,-H,'化粧室　　RESTROOMS');
 plaque(9.9,h+2.52,12.99,4.2,.46,0,'化粧室　・　ベビー休憩室　←');
 for(const z of [8.93,11.32,17.5,19.94,22.27])box(41.37,h+1.13,z,.18,2.24,1.78,0x7c7165);
 // Keep the sightline to 3F open from the short 2F landing.
 box(-5.94,h+2.94,7.46,.105,.345,2.49,iron);
 plaque(-6,h+2.94,7.46,2.46,.329,-H,'↑ 3F 回廊　 2F 店舗 →');
 plaque(-5.88,h+2.94,7.46,2.46,.329,H,'1F マルキューブ ↗');
 for(const z of [6.44,8.48])box(-5.94,h+3.265,z,.034,.305,.034,steel);
 sign(-.82,20.89,1,'↑　3F　ショップ','マルキューブ　↑',3.29);
 sign(4.85,30.43,1,'2F　ショップ','↓　1F　東京駅側',3.34);
 sign(1.98,28.76,1,'2F','↑　3F 乗り継ぎ',1.88);
 sign(3.51,36.36,1,'3F 乗り継ぎ　右後方','↑　マルキューブ',4.13);
 // Third floor, with separate openings above both systems of escalators.
 slab(-3.18,6.8,12,21.5,2);slab(-3.18,-2.62,21.5,29.5,2);
 slab(1.02,6.8,21.5,29.5,2);slab(-3.18,6.8,29.5,40.6,2);
 ceiling(-10.8,-3.18,12,50.1,h*2-.34);ceiling(-3.18,6.8,40.6,50.1,h*2-.34);
 rail(-2.62,21.5,-2.62,29.5,2);rail(1.02,21.5,1.02,29.5,2);rail(-2.62,21.5,1.02,21.5,2);
 shop(-3.31,12,40.6,2,1,'',0x5a4e44,0xd5c6b7);
 shop(6.97,12,40.6,2,-1,'',0x554538,0xa6a49c);
 wall(-3.1,40.6,6.8,40.6,2);
 ceiling(-3.18,6.8,12,40.6,h*3-.34);
 sign(2,13.26,2,'3F　ショップ','マルキューブ　↑');
 // Guards below the two switchbacks border the sides, never the boarding edge.
 rail(-5,5.7,2.25,5.7,1);rail(-5,9.2,2.25,9.2,1);
 // A bearing wall hides the underside of the lateral flight at the landing.
 wall(2.95,5.76,2.95,9.14,1);
 wall(3.08,29.5,6.78,29.5,0);wall(-2.58,29.5,.97,29.5,1);
}
export function basement(t,h){
 const {ground,panel,box,plaque,light,quad}=t,{tile,lights,stone}=surfaces(t);
 ground(0,-7.16,3.55,3.42,h,tile);
 ground(0,4.8,11.71,6.1,0,tile,white,2.2,1.15);
 for(const s of [-1,1]){
  box(1.82*s,3.17,-3.55,.11,6.37,10.65,white,stone,4,3.3);
  box(3.86*s,1.8,1.73,4.13,3.61,.135,white,stone,4,3.3);
  box(5.89*s,1.8,4.83,.124,3.61,6.24,white,stone,4,3.3);
  box(5.77*s,1.23,4.92,.12,2.46,3.06,iron);
  for(const k of [-1,1])box(5.68*s,1.19,4.92+.726*k,.08,2.37,1.43,0x8c8880);
  box(5.64*s,1.04,4.92,.059,.079,2.79,steel);
  plaque(5.66*s,2.77,4.92,2.1,.39,-H*s,'B2　丸ビル');
  box(s*1.47,3.33,5.2,.099,.053,4.7,0xffedcd,light)
 }
 box(0,1.8,7.93,11.93,3.61,.22,white,stone,4,3.3);
 box(0,h+1.55,-8.83,3.71,3.12,.144,white,stone);
 box(0,4.91,1.75,3.66,2.85,.13,white,stone,4,3.3);
 plaque(0,4.75,1.66,2.27,.64,PI,'B2　↓');
 quad([-5.91,3.51,1.74],[5.91,3.51,1.74],[5.91,3.51,8],[-5.91,3.51,8],white,lights,2.3,1.46);
 quad([-1.9,6.33,-8.83],[1.9,6.33,-8.83],[1.9,6.33,1.76],[-1.9,6.33,1.76],white,lights,1,2.8);
 plaque(0,1.88,7.8,4.78,.83,PI,'B2　　丸ビル　　Marunouchi Building');
 plaque(0,3.17,1.86,3.44,.422,0,'↑　B1 丸チカ　・　1F');
 panel(0,h+1.2,-8.75,3.48,2.36,0,0x776e62);
 plaque(0,h+1.84,-8.73,2.53,.64,0,'B1　丸チカ')
}
