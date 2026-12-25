// Brick Square B1. Store order from the B1F guide, dimensions fitted to
// the connected hall. All shop fronts open onto the same level, not B2.
import {stores} from './southFrame.js';
const {PI,sin,cos}=Math,H=PI/2,W=0xffffff,black=0x211d1a;
export const drum=[-52.81,-23.86,1.23];
export function parkDiningContains(x,z){
 if(x> -54.1&&x< -51.5&&z> -25.2&&z< -22.5&&Math.hypot(x-drum[0],z-drum[1])<drum[2])return false;
 if(x> -53&&x< -46&&z> -24.32&&z< -22.4)return false
}
export function parkDining({box,panel,quad,beam,plane,solid,paint,wood,brick,lit,pane,top,tall}){
 const linen=paint(128,128,(g,r,t,l)=>{
  r(0,0,128,128,l(0,0,126,9,'#cfb99e','#fff6dd','#eadbc3','#fcf2df','#dfc7a4'));
  for(let i=1;i<128;i+=3)r(i,0,1,128,'#fff6dc2a')
 });
 const tenTile=paint(256,256,(g,r,t,l)=>{
  r(0,0,256,256,l(0,0,0,256,'#622f20','#a45133','#8f4430','#592515'));
  for(let i=0;i<256;i+=16)r(i,0,1.3,256,'#df956188');
  for(let i=0;i<256;i+=64)r(0,i,256,1.5,'#bb714fa8')
 });
 // A small illuminated bowl illustration for the ticket screen and boards.
 const bowl=paint(384,384,(g,r,t,l)=>{
  r(0,0,384,384,l(0,0,384,384,'#0e1619','#25312b','#161317'));
  function arc(x,y,a,b,theta,col){
   g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,theta,0,2*PI);g.fill()
  }
  for(const [a,k] of [[173,'#c1b299'],[168,'#f6ebd9'],[142,'#bb833e'],[134,'#8d5029']])arc(193,200,a,a,0,k);
  for(let i=0;i<18;i++)arc(228,195,78-i*2,53-i*2,.94,i%2?'#f6cf82':'#bc813b');
  for(const x of [138,198]){
   arc(x,254,58,46,.51,'#d9a87d');arc(x,254,48,35,.56,'#ca7959')
  }
  arc(124,137,42,49,.4,'#f9e9cf');arc(124,136,26,27,.34,'#f4a219');
  for(let i=0;i<36;i++)arc(215+61*sin(i*11),115+31*sin(i*.83),7,4,i*.44,i%2?'#708334':'#a5ad5b')
 });
 function front([x,z,name,w],a){
  const f=cos(a),s=sin(a),cross=Math.abs(s)>.5;
  const p=(u,y,d)=>[x+u*f+d*s,top+y,z-u*s+d*f];
  const face=(u,y,d,b,h,col,m=lit,rx=1,ry=1)=>panel(...p(u,y,d),b,h,a,col,m,rx,ry);
  const block=(u,y,d,b,h,q,col,m=lit,r=0,v=0)=>box(...p(u,y,d),cross?q:b,h,cross?b:q,col,m,r,v);
  const deck=(u,y,d,b,q,col,m=lit)=>plane(...p(u,y,d),cross?q:b,cross?b:q,col,m);
  const stop=(u,d,b,q)=>{const [i,,j]=p(u,0,d);solid(i,j,cross?q:b,cross?b:q)};
  const room=(len,col,m=lit,sides=[-1,1])=>{
   face(0,1.64,-len,w,3.3,col,m,w/4);
   deck(0,.01,-len/2,w,len,0x986743);
   deck(0,tall-.004,-len/2,w,len,0x4b3524);
   for(const side of sides)block(w/2*side,tall/2,-len/2,.042,tall,len,col,m);
   for(let i=-2;i<=2;i++)block(i*w/5,tall-.076,-.7,.126,.11,.135,0xfff4d7)
  };
  const stool=(u,d,col=0x37281e,h=.485,back=false)=>{
   block(u,h,d,.386,.083,.339,col);
   for(const side of [-1,1])for(const t of [-1,1])block(u+side*.139,h*.5,d+t*.116,.032,h,.032,black);
   if(back){
    block(u,h+.267,d+.164,.382,.427,.065,col);
    block(u,h+.481,d+.164,.303,.055,.061,col)
   }
  };
  const counter=(u,d,b,col,m=wood)=>{
   block(u,.487,d,b,.927,.59,col,m,1.51,1.2);
   block(u,.997,d,b+.074,.093,.735,0x633a24);
   deck(u,1.045,d,b+.082,.749,0xd5995d);
   block(u,.921,d+.31,b,.022,.04,0xffd994)
  };
  const bottles=(v,d,y,n)=>{
   block(v,y-.024,d,n*.158,.05,.187,0x463029);
   for(let i=0;i<n;i++){
    const u=v+(i-(n-1)/2)*.151,h=.2+.046*sin(i*5),col=[0x654424,0x4e5e35,0xdbb15e,0x3c422f][i%4];
    block(u,y+h*.5,d,.111,h,.116,col);block(u,y+h+.042,d,.041,.085,.049,col);
    face(u,y+.085,d+.061,.085,.082,i%2?0xe5cba3:0xc55431)
   }
  };
  const curtains=(u,d,width,bottom,h,n,col,m=lit)=>{
   block(u,bottom+h+.042,d,width+.083,.034,.048,black);
   for(let i=0;i<n;i++){
    const b=width/n,v=u-width*.5+(i+.5)*b;
    block(v,bottom+h+.024,d,.041,.09,.05,col);
    face(v,bottom+h*.5,d+.015,b-.011,h,col,m)
   }
  };
  return {p,w,name,face,block,deck,stop,room,stool,counter,bottles,curtains}
 }
 // 01 at the Annex end. Timber grille, paper lanterns and a low counter.
 {
  const {w,room,face,block,stool,counter,bottles,curtains}=front(stores.akira,H);
  room(2.96,W,wood);counter(0,-1.11,w-.6,W);
  for(let i=-3;i<=3;i++)stool(.638*i,-.46,0x67412b);
  bottles(0,-2.76,1.29,21);bottles(0,-2.76,1.7,21);
  for(let i=-1;i<=1;i++)block(i*1.17,2.42,-.74,.29,.477,.265,0xffd595);
  block(0,2.91,0,w,.73,.26,W,wood);
  for(let i=0;i<10;i++)for(const k of [-1,1])block(k*(w/2-i*.092),1.288,0,.042,2.57,.09,0x412716);
  curtains(0,.04,w-1.78,1.997,.46,7,0x572323);
  const sign=paint(768,156,(g,r,t)=>{
   r(0,0,768,156,'#352019');t('焼鶏　あきら',384,79,112,672,'#fff7d5')
  });
  face(0,2.894,.147,2.83,.54,W,sign)
 }
 // 02: a tiled central spine between two softly rounded openings.
 {
  const {w,room,face,p,block,deck,stool,counter,curtains,bottles}=front(stores.ten,H);
  room(3.6,W,tenTile);
  block(0,2.719,-.03,w,1.097,.38,W,tenTile,1.08,.96);
  block(0,2.954,.171,w,.061,.031,0xffc58f);block(0,2.194,.171,w,.059,.031,0xffc58f);
  block(0,1.625,.089,1.145,3.25,.345,W,tenTile,1.08,.96);
  const logo=paint(320,512,(g,r,t,l)=>{
   r(0,0,320,512,l(0,0,0,512,'#9e5138','#733722'));
   for(let i=0;i<320;i+=21)r(i,0,2,512,'#f4996469');
   for(let i=0;i<512;i+=83)r(0,i,320,2,'#ce7b4c99');
   g.shadowColor='#ffedd1';g.shadowBlur=17;
   t('焼　肉',160,103,102,266,'#fffcec');t('天',160,237,114,196,'#fffcec');t('がむしゃら',160,364,53,259,'#fffcec')
  });
  face(0,2.136,.273,1.125,1.79,W,logo);
  for(const k of [-1,1]){
   block(k*3.225,1.087,.035,.15,2.175,.24,W,tenTile,1,.96);
   curtains(1.853*k,-.035,2.528,1.832,.32,8,0x863820);
   face(1.853*k,1.99,.016,2.406,.269,W,paint(768,86,(g,r,t)=>{
    r(0,0,768,86,'#803820');t('焼肉　 天　 が む し ゃ ら',384,44,55,673,'#ffdbad')
   }));
   for(const side of [-1,1]){
    const edge=j=>p(k*1.86+side*(.982+.309*cos(H*j/10)),1.855+.309*sin(H*j/10),.154);
    for(let j=0;j<10;j++){
     const A=edge(j),B=edge(j+1);
     quad(A,B,[B[0],top+2.173,B[2]],[A[0],top+2.173,A[2]],0xa25a38,lit);
     beam(A,B,.022,0xffc58f)
    }
    block(k*1.86+side*1.286,.926,.159,.022,1.856,.033,0xffc897)
   }
  }
  counter(-1.855,-1.58,2.5,W,tenTile);bottles(-1.89,-3.28,1.44,14);
  for(let i=0;i<4;i++)stool(-2.75+.584*i,-.73,0x24435a);
  for(let i=0;i<2;i++){
   const d=-.99-1.71*i;
   for(const k of [-1,1]){
    block(1.85+k*.886,.407,d,.458,.81,1.35,0x294763);
    block(1.85+k*.886,.841,d,.418,.077,1.32,0x314762)
   }
   block(1.85,.363,d,.38,.716,.594,black);
   block(1.85,.786,d,1.156,.135,1.156,0xaa6b3a);deck(1.85,.86,d,.438,.546,black)
  }
 }
 // 03: open counter, illuminated model-food case, folded noren and queue seats.
 {
  const {p,w,room,face,block,deck,stop,stool,counter,bottles,curtains}=front(stores.sugimoto,H);
  room(3.19,0xbc9f79);counter(.48,-1.64,2.91,W);bottles(.42,-3.03,1.36,17);
  block(.43,2.043,-2.888,2.85,.107,.41,0x734227);
  for(let i=0;i<4;i++){
   stool(-.465+i*.593,-.886,0x27221d,.642);
   block(-.46+i*.609,1.225,-1.663,.135,.31,.126,0x382a23)
  }
  block(0,2.812,.015,w,.921,.336,0x342720);
  block(-1.736,1.18,-.046,1.562,2.36,.297,0x33231a);
  block(2.026,1.18,-.046,.996,2.36,.297,0x33231a);
  const sign=paint(1024,208,(g,r,t,l)=>{
   r(0,0,1024,208,l(0,0,1024,208,'#291f1a','#392b22','#2c221d'));g.shadowBlur=10;g.shadowColor='#ffead9';
   t('らぁ麺',189,103,83,222,'#fffcf7');t('すぎ本',535,84,139,441,'#fffcf7');
   t('S U G I M O T O',535,175,33,371,'#fffcf7');r(814,58,85,85,'#ae301c');t('杉',856,100,63,74,'#fff')
  });
  face(-.05,2.83,.191,3.962,.804,W,sign);
  curtains(.311,.113,2.548,1.837,.466,7,W,linen);
  for(const u of [-.918,1.211])block(u,1.167,.014,.093,2.327,.235,0x301f16);
  deck(.184,.016,.29,1.935,.61,0x756c62);
  face(-1.73,1.947,.126,1.318,.633,W,bowl);
  face(-1.73,1.023,.116,1.343,1.124,0xf4d4a0);
  for(let j=0;j<3;j++){
   const y=.446+j*.378;
   block(-1.733,y,.195,1.313,.035,.375,0x564438);
   for(let k=0;k<4;k++){
    const u=-2.21+.314*k;
    const rim=(i,r,h)=>p(u+r*cos(i*PI/6),y+h,.215+r*sin(i*PI/6));
    for(let i=0;i<12;i++){
     quad(rim(i,.061,.018),rim(i+1,.061,.018),rim(i+1,.126,.137),rim(i,.126,.137),i%4?0xe8dbcc:0xfef4df,lit);
     quad(rim(i,.126,.137),rim(i+1,.126,.137),rim(i+1,.106,.137),rim(i,.106,.137),W,lit);
     quad(rim(i,.106,.137),rim(i+1,.106,.137),rim(i+1,0,.137),rim(i,0,.137),j%2?0xa2683c:0xca995e,lit)
    }
    const tag=(a,h)=>p(u+a,y+h,.388-h*.43);
    quad(tag(-.058,.018),tag(.058,.018),tag(.058,.103),tag(-.058,.103),j===2?0xa43f1e:0xffedc4,lit)
   }
  }
  face(-1.733,1.024,.393,1.324,1.154,0xe7f7fa,pane);
  face(2.043,1.45,.131,.771,1.015,W,bowl);
  for(let i=0;i<2;i++)stool(1.78+.444*i,.369,0x967661,.451,true);
  block(1.341,.565,.619,.048,1.13,.048,black);block(1.341,.037,.619,.36,.073,.415,black);
  quad(p(1.095,.998,.83),p(1.587,.998,.83),p(1.587,1.281,.483),p(1.095,1.281,.483),W,bowl);
  stop(1.806,.478,1.398,.76);stop(-1.736,.222,1.56,.39)
 }
 // 09: two glazed elevations, rebated at the entrance, wrap a round pier.
 const badge=(g,r,t,x,y,q)=>{
  g.save();g.translate(x,y);g.scale(q,q);
  g.fillStyle='#b93424';g.beginPath();g.moveTo(-192,0);
  g.bezierCurveTo(-180,-129,-70,-77,0,-77);g.bezierCurveTo(70,-77,180,-129,192,0);
  g.bezierCurveTo(182,132,72,75,0,75);g.bezierCurveTo(-72,75,-182,132,-192,0);g.fill();
  g.font='bold 97px "DejaVu Sans", Arial, sans-serif';g.fillStyle='#fff6dd';
  g.textAlign='center';g.textBaseline='middle';g.fillText('Suage',0,-4,317);
  t('H O K K A I D O',0,131,36,312,'#403026');t('THE  SOUP  CURRY',0,-128,29,302,'#a33727');
  g.restore()
 };
 const band=paint(1024,128,(g,r,t,l)=>{
  r(0,0,1024,128,'#644330');
  for(let j=0;j<9;j++)for(let i=-1;i<19;i++)r(56*(i+.5*(j%2)),j*14.4,55,13.2,['#7d4e38','#98694d','#976147','#714632','#704937'][(i+32+3*j)%5]);
  r(0,0,1024,128,l(0,0,0,128,'#191616b8','#38200a0d','#291a060f','#ffcb7466'));badge(g,r,t,512,66,.39)
 });
 const graphic=paint(1024,512,(g,r,t,l)=>{
  r(0,0,1024,512,l(0,0,0,512,'#b5906d','#fff6df','#f1ddc0','#b28b61'));
  g.translate(539,257);g.rotate(-.16);g.fillStyle='#352620';g.textAlign='center';g.font='italic 142px "Playfair Display", Georgia, serif';
  g.fillText('You are what',-35,-19,845);g.fillText('you eat.',66,138,778)
 });
 const food=paint(256,432,(g,r,t)=>{
  r(0,0,256,432,'#bf3022');t('Suage',128,40,44,226,'#fff6e0');
  t('北海道スープカレー',128,348,26,232,'#fff3e4');t('HOKKAIDO',128,392,19,168,'#ffe7d8')
 });
 {
  const {p,w,room,face,block,stool,stop,deck,counter}=front(stores.suage,-H);
  room(3.97,0xf3e7d4,lit,[1]);face(0,1.637,-3.932,5.99,2.85,W,graphic);
  block(0,2.903,-.033,w,.765,.231,0x553627);face(0,2.91,.094,w,.68,W,band);
  block(0,2.538,.085,w,.043,.048,0xffdd93);
  counter(.697,-1.93,4.176,0x76563c);
  block(.688,.436,-.043,4.842,.874,.164,0x312722);
  for(let i=0;i<75;i++)block(-1.685+.064*i,.432,.047,.018,.863,.018,0x493d35);
  face(.688,1.673,.013,4.861,1.69,0xb5b5bd,pane);
  for(let i=0;i<5;i++)block(-1.727+1.2*i,1.69,.053,.046,1.713,.075,black);
  for(const h of [.874,1.271,2.501])block(.687,h,.061,4.84,.049,.078,black);
  for(let i=0;i<6;i++){
   stool(-1.273+.638*i,.297,0x88603c,.462);
   stool(-1.187+.673*i,-1.302,0x32211d,.619);
   block(-1.165+.703*i,2.86,-1.88,.018,.719,.018,black);
   block(-1.165+.703*i,2.423,-1.88,.128,.159,.128,0xfff7df)
  }
  face(-.926,1.507,.144,.694,1.368,W,food);face(-.926,1.574,.151,.625,.649,W,bowl);
  deck(-2.024,.015,.185,.934,.376,0x713328);
  for(const u of [-1.35,.41,2.22]){
   block(u,.427,.982,.043,.857,.043,black);block(u,.027,.982,.342,.052,.293,black)
  }
  block(.434,.764,.982,3.563,.062,.027,0xb91e18);stop(.433,.644,3.88,.974)
 }
 {
  const {room,face,block,counter,stool}=front([-49.487,-24.32,null,5.6],PI);
  room(1.732,W,brick,[-1]);counter(-.22,-1.011,3.91,0x443129);
  block(0,2.842,-.042,5.52,.714,.178,0x694433);
  face(0,2.858,.071,5.45,.654,W,band);
  face(-.397,1.929,-1.702,1.34,.787,black);
  for(let i=0;i<5;i++)stool(-1.858+.764*i,-.465,black,.612);
  for(const u of [-2.713,1.691])block(u,1.258,0,.082,2.51,.094,black)
 }
 const stone=paint(2048,768,(g,r,t,l)=>{
  r(0,0,2048,768,l(0,0,0,768,'#8e7b62','#d7c7aa','#ead4b8','#ceb494','#a79580'));
  r(0,0,2048,768,l(0,0,2048,0,'#251c188f','#3229141c','#fff2be26','#352c2213','#251c188f'));
  for(let i=0;i<64;i++)r(i*32,0,13+(i%4),768,i%3?'#fff6da09':'#32221a0a');
  badge(g,r,t,1024,390,1.07)
 });
 const [x,z,r]=drum,n=64;
 const pt=(j,h,rad=r)=>[x+rad*sin(-2.365+2*PI*(j/n-.5)),top+h,z+rad*cos(-2.365+2*PI*(j/n-.5))];
 for(let i=0;i<n;i++){
  quad(pt(i,.087),pt(i+1,.087),pt(i+1,tall),pt(i,tall),W,stone,1/n,1,i/n,0);
  quad(pt(i,0,r+.017),pt(i+1,0,r+.017),pt(i+1,.087,r+.017),pt(i,.087,r+.017),0x645340,lit);
  quad(pt(i,.004,r),pt(i+1,.004,r),pt(i+1,.004,r+.217),pt(i,.004,r+.217),0x6d5542,lit)
 }
}
