// Shin-Marunouchi: the standard floor is drawn with north to the right.
// https://office.mec.co.jp/storage/buildings/011402/figure/011402_std_plan_01_org_a.jpg
// https://commons.wikimedia.org/wiki/File:Shin-Marunouchi_Building_2018%E2%85%A1.jpg
function office(surface){
 const m=surface('shin-office',768,1024,(g,w,h,r,R)=>{
  // Six bays of paired lights. Keep the glass reflective but mask the
  // oxidised spandrels, blind tracks and gaskets from the skyline reflection.
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
   const x=i*128,y=j*128;
   r(x,y,128,128,'#1b2733');
   for(let k=0;k<2;k++){
    const a=x+4+61*k;
    const grad=g.createLinearGradient(a,y,a+31,y+104);
    ['#142039','#2d415c','#657f97','#2c4051'].forEach((c,l)=>grad.addColorStop([0,.31,.8,1][l],c));
    r(a,y+3,59,99,grad);
    r(a,y+3,58,98,R()<.38?'#afcad827':'#0e1b3227');
    if(R()<.3){
     const b=8+R()*60;
     r(a,y+4,58,b,'#a6acac75');
     for(let t=5;t<b+4;t+=4)r(a,y+t,58,1,'#333f515c')
    }
    r(a+1,y+6,2,93,'#c1daef6c');
    if(R()<.38)r(a+6,y+9,43,1.7,R()<.6?'#c5d8e8':'#f9ecca')
   }
   r(x+4,y+105,120,20,'#475765');
   r(x+4,y+105,120,2,'#94a7b5');
   r(x+4,y+122,120,3,'#273443');
   r(x+63,y,2,128,'#26313c');
   r(x+2,y,2,128,'#99a9b9');
   g.globalCompositeOperation='destination-out';
   r(x,y,128,102,'#0003');
   r(x,y+102,128,26,'#000c');
   g.globalCompositeOperation='source-over'
  }
 });
 m.name='Curtain walls';return m
}
export function shinTower({box,panel,surface},low){
 // The lot scales are anisotropic. Work in metres along north and east
 // before applying the same transformation as the podium in realCity.
 const N=1.94,E=1.48,Y=1.49,offset=-3.4,base=low*Y,soffit=39.8;
 const roof=177.8,crown=196.5,steel=0x788798,edge=0xb3bfc7,shade=0x354151;
 const glass=office(surface);
 const block=(n,y,e,w,h,d,c)=>box(n/N,y/Y,(offset+e)/E,w/N,h/Y,d/E,c);
 const flutes=surface('shin-crown-screen',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#717e8b');
  for(let i=0;i<32;i++){
   r(8*i,0,3,h,'#455363');r(8*i+3,0,1,h,'#b0bdc7')
  }
  r(0,0,w,2,'#3e4956')
 },true);
 // Add a face between full-size bounds, with its own projecting paired
 // mullions. The narrow returns remain glazed even at the inner corners.
 function face(side,a,b,out,bays,raised=false){
  const along=side%2===0,sign=side<2?1:-1,len=b-a,top=raised?crown:roof;
  function plate(u,y,f,w,h,c,m,rx,ry){
   panel((along?u:f)/N,y/Y,(offset+(along?f:u))/E,w/(along?N:E),h/Y,side*Math.PI/2,c,m,rx,ry)
  }
  function strip(u,y,f,w,h,d,c){
   block(along?u:f,y,along?f:u,along?w:d,h,along?d:w,c)
  }
  const mid=(a+b)/2;
  plate(mid,(roof+soffit)/2,out,len,roof-soffit,0xffffff,glass,bays/6,28/8);
  if(raised)plate(mid,(crown+roof)/2,out,len,crown-roof,0xe9e9ed,flutes,bays,(crown-roof)/5);
  const height=top-soffit;
  for(let j=0;j<=bays;j++){
   const p=a+len*j/bays,corner=j===0||j===bays,w=corner?.56:.32,d=corner?.69:.45;
   strip(p,soffit+height/2,out+sign*d/2,w,height+.46,d,corner?steel:shade);
   strip(p,soffit+height/2,out+sign*(d+.045),w+.036,height+.56,.10,edge);
   if(corner)strip(p,soffit+height/2,out+sign*(d+.11),.108,height+.66,.06,steel)
  }
  for(let i=1;i<bays;i++)
   strip(a+i*len/bays,soffit-.47,out-sign*1.8,.22,.15,4.3,steel);
  strip(mid,soffit+.12,out+sign*.12,len,.36,.35,shade);
  strip(mid,top-.24,out+sign*.13,len,.48,.37,shade);
  strip(mid,top+.04,out+sign*.21,len,.13,.56,edge)
 }
 // The shadow gap and the cantilevered soffit separate the glass tower
 // from the occupied terrace. No additional street-level collision boxes.
 const middle=(base+soffit)/2,h=soffit-base;
 box(-1/N,middle/Y,offset/E,61/N,h/Y,54/E,0x717883,glass,21.6/N,h*4/Y);
 for(const s of [-1,1]){
  for(const n of [-32.3,-14.9,-7.7,10.2,29.8]){
   block(n,middle,s*27.85,1.66,h,1.66,0x434552);
   block(n,middle,s*28.72,1.8,h,.13,steel)
  }
  for(const e of [-27.7,-10.6,10.6,27.7])block(s*31.1-1,middle,e,1.6,h,1.6,shade)
 }
 // The long side is split into two projecting bays by the same notch
 // on each flank. All four corners turn back twice. The northern mast
 // rises another four storeys above the southern roofline.
 function mass(a,b,depth,high){
  for(const y of [soffit-.21,high?crown-.18:roof-.18])
   block((a+b)/2,y,0,b-a,.4,2*depth,shade)
 }
 mass(-35.6,-33,28.4,false);mass(-33,-13.3,31,false);
 mass(-13.3,-7.6,28.4,false);mass(-7.6,30.2,31,true);
 mass(30.2,32.8,28.4,true);
 face(3,-28.4,28.4,-35.6,16);
 for(const s of [-1,1]){
  const side=s===1?0:2;
  face(side,-35.6,-33,s*28.4,1);
  face(side,-33,-13.3,s*31,5);
  face(side,-13.3,-7.6,s*28.4,2);
  face(side,-7.6,30.2,s*31,10,true);
  face(side,30.2,32.8,s*28.4,1,true);
  const lo=s>0?28.4:-31,hi=lo+2.6;
  face(3,lo,hi,-33,1);face(1,lo,hi,-13.3,1);
  face(3,lo,hi,-7.6,1,true);face(1,lo,hi,30.2,1,true);
  face(1,s>0?15:-28.4,s>0?28.4:-15,32.8,4,true)
 }
 panel(-7.6/N,(roof+crown)/2/Y,offset/E,56.8/E,(crown-roof)/Y,-Math.PI/2,0xe9e9ed,flutes,16,4);
 for(let i=-8;i<=8;i++)block(-7.88,(roof+crown)/2,i*3.55,.59,crown-roof,.35,edge);
 // Service spine on the north face stands proud of both office wings.
 block(36.44,(base+roof)/2,0,7.4,roof-base,30,0x273140);
 block(32.7,(roof+crown)/2,0,.21,crown-roof,30,steel);
 for(let j=0;j<=12;j++)block(40.17,(base+roof)/2,j*2.45-14.7,.12,roof-base,.13,0x4b5969);
 for(const s of [-1,1])block(40.2,(base+roof)/2,s*14.92,.18,roof-base,.22,steel)
}
