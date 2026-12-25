// B2, inside the Keiyo Yaesu gates, on the right when arriving from JR.
// https://toilet-pedia.com/jt01/ (B2F 八重洲口前)
// The two rows of capsule machines, wood fins and vending bay follow
// the reference views. Spans and the depth of the vestibules are estimates.
const white=0xffffff,ink='#26323a',red='#b12535',blue='#104783';
const H=Math.PI/2;

// Original pictograms. Draw the symbols too, so they survive missing fonts.
function wcIcons(r,d,c){
 function person(x,y,s,women){
  const col=women?red:blue;
  d(x,y-15*s,4.7*s,col);
  r(x-6*s,y-9*s,12*s,14*s,col);
  for(const k of [-1,1]){
   r(x+(k*8-1.2)*s,y-8*s,2.4*s,15*s,col);
   r(x+(k*3-2)*s,y+4*s,4*s,16*s,col)
  }
  if(women)for(let i=0;i<8;i++)r(x-(6+i/2)*s,y+i*s,(12+i)*s,1.08*s,col)
 }
 function access(x,y,s,col){
  d(x-5*s,y-16*s,4.4*s,col);
  c.beginPath();c.arc(x-6*s,y+6*s,12*s,.31,4.53);
  c.lineWidth=3.5*s;c.strokeStyle=col;c.stroke();
  r(x-7*s,y-10*s,4*s,13*s,col);r(x-6*s,y-7*s,13*s,3*s,col);
  r(x-6*s,y,15*s,3.5*s,col);
  for(let i=0;i<11;i++)r(x+(5+i/2)*s,y+(i+2)*s,4*s,1.1*s,col);
  r(x+11*s,y+11*s,7*s,3*s,col)
 }
 return {person,access}
}
function restroomArt(texture){
 const directions=texture(512,224,(r,t,g,d,c)=>{
  r(0,0,512,224,'#fffcf3');
  const {person,access}=wcIcons(r,d,c);
  for(const y of [56,168]){
   const sign=y===56?1:-1;
   r(17,y-3,58,7,ink);
   for(let i=0;i<26;i++)for(const k of [-1,1])r(42+sign*(i-25),y-3+k*i,9,7,ink);
   person(118,y,1.86,true);person(175,y,1.86,false);access(251,y,1.83,ink);
   t('お手洗',402,y-19,43,172);t('Toilets',402,y+25,27,153)
  }
 });
 const fascia=texture(512,128,(r,t,g,d,c)=>{
  r(0,0,512,128,g(0,0,0,128,'#aba9a1','#f2f0ea','#e8e8df'));
  for(const x of [65,438]){
   const q=c.createRadialGradient(x,28,10,x,28,100);
   q.addColorStop(0,'#fffffffc');q.addColorStop(1,'#fff0');r(x-100,0,200,128,q)
  }
 });
 const notice=texture(192,320,(r,t,g,d,c)=>{
  r(0,0,192,320,'#fffefa');r(6,18,180,48,blue);
  t('お手洗い',96,43,29,168,'#fff');t('Toilets',96,88,21,164);
  const {person,access}=wcIcons(r,d,c);
  person(40,152,1.5,true);person(88,152,1.5,false);access(147,152,1.4,ink);
  r(16,204,160,2,blue);t('多機能トイレ',96,232,24,174);t('Accessible toilet',96,267,19,175)
 });
 const door=texture(384,448,(r,t,g,d,c)=>{
  r(0,0,384,448,g(0,0,0,448,'#a8a79d','#eeeeea','#ebece5','#cdcfc6'));
  r(3,12,244,436,'#f5f4ec');r(232,164,6,125,'#757774');r(241,164,3,125,'#525650');
  const {access}=wcIcons(r,d,c);access(122,241,3.67,ink);
  t('多機能トイレ',119,129,21,182);t('Accessible toilet',119,154,13,218);
  r(267,100,90,90,ink);access(311,145,1.83,'#fff');
  r(266,208,92,96,'#d1d2ce');r(276,218,72,32,'#007962');r(276,262,72,32,'#7e4947');
  t('あける',312,234,16,64,'#fff');t('しめる',312,278,16,64,'#fff')
 });
 const machines=texture(1024,512,(r,t,g,d)=>{
  const colors=['#4a87ae','#b1554a','#e3b14c','#7c8b53','#6e509c','#b55686'];
  for(let i=0;i<16;i++){
   const x=i%8*128,y=i<8?0:256;
   r(x,y,128,256,'#7f8281');r(x+2,y+2,124,251,'#ebeae6');
   r(x+2,y+5,124,118,g(0,y,0,y+118,'#3c4146','#96a4a7','#e1eeee'));
   for(let j=0;j<8;j++){
    const a=x+10+(i*24+j*33)%105,b=y+80-(j*17)%64;
    d(a,b,15,colors[(i+j)%6]);d(a-3,b-5,6,'#ffffff70')
   }
   r(x+16,y+36,96,74,'#fffbea');r(x+16,y+36,96,25,colors[(5*i)%6]);
   t('CAPSULE',x+64,y+48,17,91,'#fff');
   for(let j=0;j<3;j++)d(x+31+32*j,y+81,13,colors[(i+11*j)%6]);
   r(x+6,y+6,9,108,'#ffffff44');
   d(x+47,y+155,25,'#666969');d(x+47,y+153,20,'#d1d4d7');
   r(x+27,y+148,40,9,'#fafafa');r(x+91,y+135,6,28,ink);
   r(x+27,y+192,74,46,'#a4a7a9');r(x+31,y+195,66,39,'#25303c');
   r(x+43,y+199,41,3,'#52606b')
  }
 });
 const drinks=texture(256,448,(r,t,g,d)=>{
  r(0,0,256,448,'#eff1ed');r(10,18,236,227,'#8fa7b5');
  for(let j=0;j<3;j++){
   const y=j*74+24;
   r(12,y,232,71,g(0,y,0,y+71,'#8bafcd','#f4ffff','#fff','#415975'));
   for(let i=0;i<11;i++){
    const x=i*21+13;
    r(x+5,y+4,8,7,'#257d9c');r(x+1,y+11,16,39,'#e1eeee');
    r(x+1,y+17,16,26,['#429ac3','#d4603c','#71af58','#336694','#c69e45'][(i+j*3)%5]);
    r(x+3,y+13,3,34,'#ffffff68');d(x+9,y+61,4,'#58e0ff')
   }
  }
  t('DRINKS',78,285,28,118,'#2783ac');r(168,255,73,84,ink);
  r(177,265,54,14,'#52a498');d(201,305,12,'#75bcfe');
  r(27,363,202,45,'#353a40');r(32,370,192,31,'#5b6770')
 });
 return {directions,door,machines,drinks,fascia,notice}
}

export function keiyoRestroom(k,texture,F,h){
 const {directions,door,machines,drinks,fascia,notice}=restroomArt(texture);
 // Local x follows the north wall towards Yaesu. Positive z faces the hall.
 const box=(x,y,z,w,b,d,c)=>k.litBox(z,F+y,-x,d,b,w,c);
 const face=(x,y,z,w,b,m)=>k.panel(z,F+y,-x,w,b,H,white,m);
 const solid=(x,z,w,d)=>k.solid(z,-x,d,w);
 const center=143.1,left=135.6,right=148,top=h-.16;
 const full=(left+right)/2,width=right-left;
 box(full,h-.08,-7.28,width,.16,1.32,0x242325);
 for(const x of [140.74,142.15,143.95,145.46])k.spot(-6.8,F+top,-x);
 // Vertical fins have deep reveals visible from either end of the concourse.
 for(const [a,b] of [[left,center-2.46],[center+2.46,right]]){
  const w=b-a,x=(a+b)/2,n=Math.round(w/.097);
  box(x,top/2,-7.56,w,top,.74,0xe3dfda);
  box(x,top/2,-7.145,w,top,.09,0x543c2c);
  solid(x,-7.455,w,.95);
  box(x,.045,-7.047,w,.09,.134,0xa19889);
  for(let i=0;i<n;i++){
   const X=a+(i+.5)*w/n;
   box(X,(top+.09)/2,-7.04,.052,top-.09,.12,0x805b39);
   k.panel(-6.978,F+(top+.09)/2,-X,.052,top-.09,H,i%3===0?0xbb8d60:0xc39764,k.unlit)
  }
  box(x,2.16,-6.99,w,.052,.036,0xcf9d66)
 }
 // A privacy return is the walkable limit of each recess. No hidden route
 // through the doors. Leave a continuous aisle clear of the round columns.
 box(center,(2.16+top)/2,-7.475,4.92,top-2.16,.91,0xf1f0e8);
 face(center,(2.16+top)/2,-7.014,4.92,top-2.16,fascia);
 box(center,1.08,-7.48,1.8,2.16,.9,0xd4d4ce);
 face(center,1.08,-7.025,1.8,2.16,door);solid(center,-7.48,1.8,.9);
 for(const side of [-1,1]){
  const x=center+side*1.68;
  box(x,1.08,-7.86,1.16,2.16,.14,0xeee9e6);solid(x,-7.86,1.16,.14);
  box(x,.045,-7.78,1.16,.09,.03,0x787777);
  for(const offset of [1,2.36]){
   const X=center+side*offset;
   box(X,1.08,-7.48,.2,2.16,.9,0xdcd9d4);solid(X,-7.45,.2,.96);
   box(X,1.08,-7.014,.2,2.16,.06,side<0?0x86162a:0x10284e);
   for(let i=-1;i<=1;i++)box(X+i*.064,1.08,-6.978,.039,2.16,.045,side<0?0xc02839:0x164585)
  }
  k.panel(-6.95,F+1.64,-center-side*2.36,.171,.254,H,white,directions,54/512,.44,(side<0?91:148)/512,.53);
  k.spot(-7.42,F+2.16,-x)
 }
 // Freestanding placard just before the entrance.
 const px=140.15;
 box(px,.64,-6.805,.476,.76,.047,0x9c9e98);
 face(px,.64,-6.777,.446,.73,notice);
 for(const side of [-1,1]){
  box(px+side*.2,.14,-6.81,.024,.28,.024,0x888687);
  box(px+side*.2,.035,-6.81,.048,.07,.26,0x504e4b)
 }
 solid(px,-6.81,.476,.26);k.shadow(-6.78,F,-px,.61,.92);
 const sx=147.76;
 box(sx,2.58,-6.04,.108,.435,1.89,0x26292d);
 box(sx,(h+2.79)/2,-6.04,.039,h-2.79,.039,0x4a4742);
 // Face west with a left arrow, east with a right arrow.
 k.panel(-6.04,F+2.58,-sx+.057,1.84,.402,0,white,directions,1,.5,0,.5);
 k.panel(-6.04,F+2.58,-sx-.057,1.84,.402,Math.PI,white,directions,1,.5,0,0);
 k.tactile(-5.31,F,-center,1.98,.32,false);
 k.tactile(-6.57,F,-center,.54,.62);
 // Two stacked banks, eight machines each, outside the western return.
 box(134,.081,-7.65,2.77,.162,.54,0x373940);
 box(134,.84,-7.66,2.8,1.36,.53,0xd8d7d3);
 face(134,.84,-7.39,2.8,1.36,machines);solid(134,-7.66,2.8,.54);
 k.shadow(-7.55,F,-134,1.16,3.8);
 for(const x of [149.87,150.95]){
  box(x,.96,-7.56,1.055,1.92,.74,0xd6d6d0);
  face(x,1,-7.183,1.025,1.8,drinks);solid(x,-7.56,1.055,.74)
 }
 k.shadow(-7.28,F,-150.41,1.04,3.16)
}
