// One unbroken illuminated screen behind the curved seat. Parametrise the
// room by the same centre as the seat so that neither wall nor floor plan drifts.
const {PI,cos,sin}=Math,W=0xffffff;
export function parkLounge({paint,quad,lit,top,tall,curve,divs,pier}){
 const [x,z,R]=pier;
 // Four bands of light between warm, tessellated stone courses.
 const mosaic=paint(768,512,(g,r,t,l)=>{
  let state=10207;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  r(0,0,768,512,'#715336');
  for(let i=0;i<192;i++)for(let j=0;j<128;j++){
   const a=i*4,b=j*4,seed=rand();
   r(a,b,3.73,3.66,['#a07c56','#c3a67f','#b89567','#d4b78a','#876546','#cda97d'][Math.floor(seed*6)]);
   r(a,b,3.48,.61,'#ffebc170')
  }
  r(0,0,768,512,l(0,0,0,512,'#ffefbcba','#fff4ce22','#392a1618','#3722143c','#23150689'));
  for(const h of [.94,1.4,1.86,2.32]){
   const y=(tall-h)*512/tall;
   r(0,y-12,768,24,l(0,y-12,0,y+12,'#ffdd8d00','#ffdf9480','#ffdd8d00'))
  }
 });
 const plaster=paint(256,256,(g,r,t,l)=>{
  r(0,0,256,256,l(0,0,0,256,'#fffbdc','#dbb683','#ddba90','#ffeac0'));
  g.translate(128,128);
  for(const [size,col] of [[5,'#86604280'],[2.5,'#fff2ce']]){
   g.strokeStyle=col;g.lineWidth=size;
   for(let k=0;k<4;k++){
    g.rotate(PI/2);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-2,-26,-45,-67,0,-120);g.bezierCurveTo(45,-67,2,-26,0,0);g.stroke();
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-43,-71,-95,-31,-123,-123);g.bezierCurveTo(-31,-95,-71,-43,0,0);g.stroke()
   }
  }
 });
 const N=64,P=(i,d,h)=>[x+d*cos(2*PI*i/N),top+h,z+d*sin(2*PI*i/N)];
 for(let i=0;i<N;i++){
  const sweep=(d,h,b,y,col,m=lit,u=1,v=1,u0=0,v0=0)=>quad(P(i,d,h),P(i+1,d,h),P(i+1,b,y),P(i,b,y),col,m,u,v,u0,v0);
  const f=.85+.14*cos(2*PI*(i+.5)/N+.66);
  const tint=Math.round(255*f)*0x10101;
  sweep(R,.107,R,tall-.075,tint,mosaic,2/N,1-.182/tall,i*2/N,.107/tall);
  sweep(R+.012,.009,R+.012,.118,0x251a15);
  sweep(R+.012,.118,R,.125,0x986736);
  sweep(1.246,.005,R,.005,0x674838);sweep(1.23,.006,R,.006,0x513622);
  for(const h of [.94,1.4,1.86,2.32]){
   sweep(R+.004,h-.023,R+.004,h+.023,0xfff7c8);
   sweep(R+.005,h+.023,R+.005,h+.03,0xd4a566)
  }
  // Concentric rebated ceiling with inner and outer baffled light.
  const lip=(a,b,c,d,col)=>sweep(a,tall-b,c,tall-d,col);
  lip(R+.005,.115,R+.005,.052,0xffefac);
  lip(R+.005,.052,R+.162,.028,0xfffce0);
  sweep(R+.16,tall-.028,2.42,tall-.031,0xfff6df,plaster,16/N,1,16*i/N,0);
  lip(2.42,.031,2.5,.035,0xefbe7c);
  lip(2.5,.035,2.667,.041,0xfffadc);
  lip(2.667,.041,2.7,.085,0xffd58a);
  lip(2.7,.085,2.77,.078,0x785336);
  lip(2.77,.078,2.82,.05,0xb49674);
  lip(2.82,.05,2.919,.015,0xe6cfaa);
  lip(2.919,.015,2.938,.013,0x6a4b2b)
 }
 // Pale gold glass panels, long black scrolls and two connected quatrefoils.
 const glass=paint(1280,640,(g,r,t,l)=>{
  r(0,0,1280,640,l(0,0,0,640,'#af9163','#e5cfa2','#e9d4a6','#f5e7b7','#fff9c6'));
  for(let i=0;i<8;i++){
   r(i*160,0,1.9,640,'#57411c91');r(1+i*160,0,2,640,'#fffad346')
  }
  g.strokeStyle='#201b14';g.lineCap='round';g.lineJoin='round';
  const scroll=(x,y,a,b,rev=1)=>{
   g.save();g.translate(x,y);g.scale(a*rev,b);
   g.lineWidth=29;g.beginPath();g.moveTo(-314,-324);
   g.bezierCurveTo(-312,-110,-160,291,49,255);g.bezierCurveTo(225,222,97,-63,0,47);
   g.bezierCurveTo(-51,102,14,159,40,108);g.stroke();
   g.lineWidth=15;g.beginPath();g.moveTo(-80,233);g.bezierCurveTo(-10,298,94,346,161,264);g.bezierCurveTo(203,211,139,151,122,211);g.stroke();g.restore()
  };
  g.lineWidth=29;g.beginPath();g.arc(307,325,283,0,PI*2);g.stroke();
  g.save();g.translate(307,325);
  for(let k=0;k<4;k++){
   g.rotate(PI/2);g.beginPath();g.moveTo(-273,0);g.bezierCurveTo(-150,-10,-15,-156,0,-272);g.stroke()
  }
  g.restore();
  for(const s of [1,-1])scroll(650,324,.386,.38*s);
  scroll(994,261,.99,1.08);scroll(1235,266,.84,-.87);scroll(1262,280,.59,.8,-1);
  r(0,610,1280,30,'#67482e');
  for(let j=0;j<340;j++){
   const a=j*1280/340;
   g.strokeStyle=['#64572c','#9a9756','#d1c67f','#4b5128'][j%4];g.lineWidth=2.4;
   g.beginPath();g.moveTo(a,617);g.quadraticCurveTo(a+4,596,a+19*sin(4*j),570-36*cos(j*41));g.stroke()
  }
 });
 for(let i=0;i<divs;i++){
  const at=(j,d,h)=>{const [a,b]=curve(j,d);return [a,top+h,b]};
  const A=(d,h)=>at(i,d,h),B=(d,h)=>at(i+1,d,h);
  const strip=(d,h,d1,h1,col,m=lit)=>quad(A(d,h),B(d,h),B(d1,h1),A(d1,h1),col,m,1/divs,1,i/divs,0);
  strip(0,.78,0,tall,0x30281e);
  strip(.011,.81,.011,tall-.097,W,glass);
  strip(.029,tall-.097,.029,tall-.072,0x665336);
  strip(.412,0,.412,.302,0x413023);
  strip(.418,.29,.418,.34,0x644329);
  strip(.548,.325,.548,.432,0x996039);
  strip(0,.325,.548,.325,0x684424);
  strip(0,.435,.548,.435,0x54361f);
  for(let j=0;j<6;j++)strip(.091*j,.438,.091*j+.087,.438,0xbf8550);
  strip(.065,.438,.065,.803,0x704329);
  strip(.069,.452,.069,.775,0xab7545);
  strip(.07,.802,0,.802,0xffd28b);
  if(i%7===3){
   strip(.071,.509,.071,.659,0x2a201b);
   strip(.072,.54,.072,.62,0x5b4730)
  }
  if(i===0||i===divs-1){
   const p=i?B:A;
   quad(p(0,0),p(.549,0),p(.549,.444),p(0,.444),0x94633e,lit);
   quad(p(0,.438),p(.07,.438),p(.07,.806),p(0,.806),0x704326,lit)
  }
 }
}
