// East side of the glazed link. Local +z runs toward the south exit.
// The three displays represent different periods of occupancy, hence no tenant signs.
export function galleryShops(tools,lot){
 const {box,quad,panel,beam,solid,lathe,opal,tile,surface,shade,paving}=tools;
 const {B=-15.2,southWing=55.08}=lot,span=(southWing-B)/10,at=i=>B+i*span;
 const white=0xffffff,metal=0xaba898,ink=0x3a322b,oak=0xaf7141,H=-Math.PI/2;
 const sheet=surface('yasuda-chair',8,8,(g,w,h,r)=>r(0,0,w,h,'#fff'));
 sheet.side=2;
 const pane=surface('yasuda-shop-pane',128,256,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,35,h);
  for(const [k,col] of [[0,'#c4e1ee'],[.3,'#b5dcf2'],[.64,'#53575b'],[1,'#b8c6ca']])grad.addColorStop(k,col);
  r(0,0,w,h,grad);r(1,0,2,h,'#fcfff9');r(3,0,3,h,'#222');
 });
 pane.transparent=true;pane.opacity=.135;pane.depthWrite=false;
 const clerestory=surface('yasuda-shop-upper',512,512,(g,w,h,r)=>{
  r(0,0,w,h,'#605e55');
  for(let i=0;i<4;i++){
   const x=i*128;
   r(x+1,0,127,h-2,'#ddd9cc');r(x+2,1,124,6,'#e4e1d3');
   r(x+3,107,124,312,'#817e72');r(x+9,118,116,300,'#474d4f');
   const t=g.createLinearGradient(0,124,0,413);
   t.addColorStop(0,'#526365');t.addColorStop(.65,'#919e9a');t.addColorStop(1,'#626862');
   r(x+14,127,108,279,t);r(x+15,130,3,272,'#e1eeea95');r(x+14,287,108,8,'#66665f');
   for(let j=0;j<125;j+=18)r(x+14,140+j,105,4,'#cee3ed2c');
  }
 });
 const rooms=surface('yasuda-shop-room',1024,1024,(g,w,h,r,R)=>{
  for(let i=0;i<2;i++){
   const y=i*512;
   r(0,y,w,512,i?'#8c5836':'#ceb38a');
   for(let k=0;k<8;k++){
    const x=k*128;
    r(x,y,128,440,i?'#6b4028':'#ebdcc1');
    r(x,y+3,126,84,'#89765f');r(x,y+87,128,6,'#ffdf8a');
    if(i){
     if(k===2||k===3||k===7){
      r(x+1,y+95,126,285,'#9b5626');
      r(x+3,y+103,117,267,'#bc7338');
      for(let t=0;t<60;t++)r(x+3+R()*112,y+103,1,267,'#78361524');
      r(x+16,y+153,89,119,'#81412a');r(x+22,y+159,77,107,'#efe2ba');
      r(x+26,y+162,69,69,'#a59065');
      for(let a=0;a<3;a++)r(x+33,y+238+a*7,54,3,'#7c6148')
     }else{
      r(x+3,y+102,122,269,'#563624');
      for(let j=0;j<4;j++){
       const v=y+169+63*j;
       r(x+4,v,121,8,'#c3834c');r(x+6,v+9,115,4,'#ffe293');
       for(let f=0;f<9;f++){
        const height=10+R()*32;
        r(x+8+f*12,v-height,10,height,['#d1a669','#f4edc2','#502516','#eab467','#968165'][Math.floor(R()*5)]);
       }
      }
     }
    }else{
     r(x+6,y+140,115,164,'#684439');r(x+12,y+146,102,152,'#faf2da');
     g.beginPath();g.arc(x+64,y+208,41,0,7);g.fillStyle=['#be5e34','#c2995b','#566869','#717c60'][k%4];g.fill();
     r(x+33,y+261,66,5,'#5f4633');r(x+39,y+273,54,2,'#766754')
    }
    const light=g.createRadialGradient(x+49,y+122,0,x+49,y+122,202);
    light.addColorStop(0,'#fff9bf8f');light.addColorStop(1,'#ffeabd00');
    r(x-166,y,410,403,light);
   }
   if(i){r(0,y+376,w,10,'#362319');r(0,y+388,w,6,'#ffe697')}
   for(let j=0;j<10;j++)r(j*104,y+436,1,76,'#47290e58');
  }
 });
 const boards=surface('yasuda-shop-boards',768,384,(g,w,h,r,R)=>{
  for(let j=0;j<3;j++){
   const x=j*256,c=j===0?'#fff9e1':'#40372b';
   r(x,0,256,h,j===0?'#27342d':'#f9f4e6');
   g.fillStyle=c;g.font='bold 27px Georgia, serif';g.textAlign='center';g.fillText(['MENU','LUNCH','EXHIBITION'][j],x+128,45);
   for(let k=0;k<4;k++){
    const y=65+78*k;
    r(x+18,y,220,1,c);r(x+20,y+10,78,56,['#ddc6a4','#b4926e','#955f30','#b4ad87'][k]);
    if(j!==2){
     g.fillStyle='#fff4d6';g.beginPath();g.ellipse(x+59,y+38,36,25,0,0,7);g.fill();
     for(let l=0;l<21;l++){
      const a=R()*6.28,f=R()*21;
      g.fillStyle=['#836027','#71903b','#db9630','#ad5727'][l%4];
      g.beginPath();g.arc(x+59+Math.cos(a)*f,y+38+Math.sin(a)*f*.63,3+R()*6,0,7);g.fill();
     }
    }
    r(x+111,y+13,106,6,c);
    for(let l=0;l<4;l++)r(x+111,y+29+l*8,55+R()*73,2,c)
   }
  }
 });
 const glow=surface('yasuda-chair-light',128,256,(g,w,h,r)=>{
  const t=g.createRadialGradient(64,16,0,64,25,168);
  t.addColorStop(0,'#fffde4');t.addColorStop(.6,'#e5c591');t.addColorStop(1,'#baa57d');
  r(0,0,w,h,t);
  for(let i=0;i<22;i++)r(0,200+i*3,w,1,'#39291912')
 });
 const face=(x,y,z,w,h,c,m,u,v,u0,v0)=>panel(x,y,z,w,h,H,c,m,u,v,u0,v0);
 function stand(x,z,k){
  // Turn the menu boards towards the incoming pedestrian.
  const angle=x<4.33?H-.54:H;
  const point=(a,y,b=0)=>[x+a*Math.cos(angle)-b*Math.sin(angle),y,z-a*Math.sin(angle)-b*Math.cos(angle)];
  panel(x,1.06,z,.65,.94,angle,k===0?ink:oak);
  panel(x,1.06,z,.65,.94,angle+Math.PI,oak);
  const [u,y,v]=point(0,1.06,-.007);
  panel(u,y,v,.592,.88,angle,white,boards,.33,.99,k/3+.001,.005);
  for(const s of [-1,1]){
   const a=s*.307;
   beam(point(a,.21),point(a,1.55),.033,ink);
   beam(point(a,.21,.35),point(a,1.42),.028,metal)
  }
  if(x<4.33){solid(x+.154,z-.073,.65,.76);shade(x+.14,z-.073,.98,.98)}
 }
 function plant(x,y,z,k,size=1){
  for(let i=0;i<22;i++){
   const a=i*2.4+k,dx=Math.cos(a),dz=Math.sin(a),r=.125+(i%5)*.037,h=.077+(i%7)*.023;
   const pt=(u,v,t)=>[x+(dx*u-dz*t)*size,y+v*size,z+(dz*u+dx*t)*size];
   quad(pt(0,0,0),pt(.61*r,h,.055),pt(r,h*.47,0),pt(.68*r,h,-.06),[0x5e843a,0xb0ba57,0x668d45,0x8ba74c][i%4],sheet)
  }
 }
 // Molded shell and a separate wire base, visible in profile when passing the window.
 function chair(x,y,z,col,theta){
  const c=Math.cos(theta),s=Math.sin(theta);
  const pt=(a,b,d)=>[x+a*c-d*s,y+b,z+a*s+d*c];
  const rings=[[-.27,.46,.21],[-.23,.495,.248],[.12,.436,.24],[.204,.52,.187],[.238,.76,.228],[.26,.835,.204],[.267,.85,.165]];
  for(let i=1;i<rings.length;i++){
   const [a,b,d]=rings[i-1],[e,f,j]=rings[i];
   quad(pt(a,b,d),pt(e,f,j),pt(e,f,-j),pt(a,b,-d),col,sheet)
  }
  for(const k of [-1,1])for(const t of [-1,1]){
   const foot=pt(k*.204,0,t*.192);
   beam(foot,pt(k*.113,.452,t*.115),.023,ink);
   beam(foot,pt(-k*.13,.415,t*.1),.012,ink)
  }
 }
 for(let i=0;i<10;i++){
  const z=at(i+.5),cafe=i<3,show=i===3;
  face(4.34,18,z,span,26,white,clerestory,1,5);
  box(4.41,4.45,z,.46,1.13,span,0xded7c8,tile,6,4.5);
  box(4.405,3.851,z,.52,.07,span,0x988e79);
  if([0,3,5].includes(i))box(5.55,2.02,at(i)+.05,2.46,3.64,.1,0x928978);
  if(i===4){
   box(5.54,2.05,z,2.42,3.69,span,0xe2dccc,tile,8,8);
   continue
  }
  paving(4.33,at(i),6.76,at(i+1),.223,cafe?0xb08659:0xe8d6b7,tile);
  box(5.58,3.84,z,2.37,.09,span,cafe?0x80694e:0xf1e3cb);
  if(show)box(6.72,2,z,.08,3.65,span,0xeee8d8);
  else face(6.718,2,z,span,3.64,white,rooms,1,.495,0,cafe?.001:.502);
  face(4.33,2.02,z,span,3.59,white,pane,4);
  for(let j=0;j<4;j++){
   const a=at(i+j/4);
   box(4.35,2,a+.034,.14,3.615,.068,cafe?0x796043:metal);
   box(4.275,2,a+.013,.017,3.615,.014,0xd9d5c5);
   box(4.8,3.787,a+.85,.132,.024,.14,white,opal)
  }
  box(4.353,.26,z,.1,.1,span,ink);
  if(cafe){
   box(6.18,.772,z,.68,1.09,span,oak);
   box(6.17,1.344,z,.77,.068,span,0x684633);
   box(5.785,1.28,z,.028,.033,span,white,opal);
   for(const s of [-1,1]){
    const a=z+s*1.66;
    beam([5.33,3.78,a],[5.33,2.48,a],.018,ink);
    lathe(5.33,a,[[2.227,.01],[2.32,.247,white,opal],[2.376,.253,0xb78443],[2.515,.06,0xd3ad67]],10);
    box(5.19,1.017,a,.82,.064,1.28,0xdab17a);
    box(5.19,.59,a,.095,.77,.1,ink);
    for(const k of [-1,1])chair(5.1,.228,a+k*.883,0xa76d3c,k*1.43)
   }
   if(i<2){
    for(let j=0;j<3;j++){
     const a=z+(j-1)*2.2;
     box(4.704,.63,a,.446,.836,1.73,j===1?0x455032:0xd1af79);
     box(4.704,.988,a,.466,.036,1.78,0x825b3c);
     box(4.704,1.062,a,.48,.034,1.758,0x684d25);
     for(let k=-1;k<=1;k++)plant(4.711,1.082,a+.537*k,k+j,1.52+.22*Math.sin(a+k));
    }
    lathe(5.28,z,[[.22,.04],[1.69,.04,oak],[1.633,.325,0xe9b865],[2.471,.141,0xffe2a1],[2.583,.019,0xe6bf80]],9);
    for(let j=0;j<9;j++){
     const a=j*2*Math.PI/9;
     beam([5.28+.33*Math.cos(a),1.626,z+.33*Math.sin(a)],[5.28+.139*Math.cos(a),2.484,z+.139*Math.sin(a)],.023,0xbd8e49)
    }
   }else{
    for(const k of [-1,1])box(4.3,2,z+k*1.787,.26,3.61,.19,0x69402c);
    box(4.281,2.942,z,.18,.128,3.58,0x70503b);
    for(const k of [-1,1])box(4.236,1.542,z+.895+k*.113,.075,.89,.037,metal);
    for(let j=0;j<3;j++)stand(3.747,z-2.62+j*.798,j%2)
   }
  }else if(show){
   box(4.42,.423,z,.216,.432,span,0x423e34);
   box(4.399,.659,z,.259,.046,span,metal);
   for(let j=0;j<7;j++){
    const a=z-3+j;
    stand(5.69,a,2);
    lathe(4.031,a,[[.207,.139],[.254,.155,0x5d615d],[.626,.17,0xb2b5ae],[.677,.165,0x91948f],[.68,.01,ink]],10);
    shade(4.031,a,.682,.73);plant(4.031,.681,a,j);solid(4.031,a,.348,.348)
   }
  }else{
   box(4.937,1.603,z,1.031,.035,span,0xa0b9aa);
   box(4.948,.277,z,1.09,.101,span,0xffeed1);
   for(let j=0;j<4;j++){
    const a=z+(j-1.5)*span/4;
    box(5.287,2,a-.846,.473,3.615,.056,0xe5d5b7);
    if((j+i)%3)face(5.524,2,a,span/4,3.59,white,glow);
    else{
     beam([5.736,3.78,a],[5.736,2.738,a],.018,ink);
     lathe(5.736,a,[[2.449,.003],[2.569,.255,white,opal],[2.62,.251,white,opal],[2.742,.014,white,opal]],8)
    }
    const colors=[0xc55d36,0x8c7257,0x474644,0xd5ae60,0xf0ebd9,0x4a6768,0xa43f2b];
    chair(4.963,1.628,a,colors[(i*4+j)%7],Math.sin(a)*1.06);
    if((i+j)%2)chair(4.965,.331,a,colors[(i+j)%7],-Math.cos(a));
    else{
     box(4.948,.441,a,.635,.205,.731,0xe2d4be);
     lathe(4.971,a,[[.55,.2],[.695,.247,colors[(i*3+j)%7]],[.801,.119,colors[(i*3+j)%7]],[.856,.12,ink],[.853,.003,ink]],8)
    }
   }
  }
 }
 for(let j=1;j<=5;j++)box(4.283,5+5.193*j,at(5),.19,.108,10*span,0xbdb9ad)
}
