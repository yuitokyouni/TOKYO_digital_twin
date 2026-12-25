// Brick Square B1, facing south. The open bay, fanlights, small crest,
// timber grilles, menu stands and frosted leaves follow the entrance photo.
import {stores} from './southFrame.js';
const {cos,sin,PI}=Math;
export function parkShimizu({box,panel,quad,beam,plane,solid,paint,lit,pane,top,tall}){
 const [x,z,name,w]=stores.pork,W=0xffffff,iron=0x19191b,soot=0x252326,brass=0xc6ac7d;
 const p=(u,h,d)=>[x-u,top+h,z-d];
 const body=(u,h,d,a,b,c,col,m=lit)=>box(...p(u,h,d),a,b,c,col,m);
 const face=(u,h,d,a,b,col,m=lit)=>panel(...p(u,h,d),a,b,PI,col,m);
 const rod=(a,b,k,col)=>beam(p(...a),p(...b),k,col);
 const stop=(u,d,a,b)=>solid(x-u,z-d,a,b);
 const both=[-1,1];
 let state=361;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const grain=paint(448,256,(g,r,t,l)=>{
  r(0,0,448,256,l(0,0,0,256,'#53301a','#835433','#966440','#85603d','#775033'));
  for(let i=0;i<2400;i++)r(rand()*590-142,rand()*256,rand()*128,rand()*1.8,rand()>.46?'#16070128':'#f8b97524')
 });
 const upright=paint(128,384,(g,r,t,l)=>{
  r(0,0,128,384,l(0,0,128,0,'#523520','#946640','#825536','#9b6a44','#53351c'));
  for(let i=0;i<1200;i++)r(rand()*128,rand()*470-120,.8,rand()*176,rand()>.5?'#edaf7e28':'#41180d29')
 });
 const frost=paint(256,448,(g,r,t,l)=>{
  r(0,0,256,448,l(0,0,240,416,'#29343b','#536066','#807260','#463e38','#242732'));
  for(const [x,y,c] of [[148,175,'#e0a572a1'],[204,76,'#5b89ba85'],[44,295,'#130d167e']]){
   const a=g.createRadialGradient(x,y,0,x,y,104);a.addColorStop(0,c);a.addColorStop(1,'#00000000');r(0,0,256,448,a)
  }
  for(let i=0;i<31700;i++)r(rand()*256,rand()*448,1.46,1.43,rand()>.5?'#fffbd72d':'#0a0a123b')
 });
 const crest=paint(256,256,(g,r,t,l)=>{
  r(0,0,256,256,'#765031');
  g.lineWidth=11;g.beginPath();g.arc(128,128,115,0,2*PI);g.strokeStyle='#cbaa77';g.stroke();
  t('清',128,132,183,183,'#eaddc4','700')
 });
 const wall=paint(256,384,(g,r,t,l)=>{
  r(0,0,256,384,l(0,0,0,384,'#221c18','#392924','#574233','#382820','#231e1d'))
 });
 const frame=(u,h,d,a,b)=>body(u,h,d,a,b,.114,W,b>a?upright:grain);
 // Deep room in muted colours. Lanterns, bottles and counter should still
 // register when looking across the hall from the opposite shop front.
 plane(...p(0,.002,-1.94),w,3.88,0x221e1d);
 plane(...p(0,tall,-1.94),w,3.88,0x2a211e);
 face(0,tall/2,-3.871,w,tall,W,wall);
 for(const k of both)panel(...p(k*2.874,tall/2,-1.94),3.88,tall,k*PI/2,W,wall);
 for(let i=0;i<33;i++)body(-1.73+i*.109,1.455,-3.829,.035,2.91,.046,0x1a1718);
 for(let i=0;i<4;i++){
  const h=1.008+i*.385;
  body(.51,h,-3.497,1.648,.038,.47,0x845434);
  body(.51,h-.021,-3.294,1.62,.021,.029,0xc69155);
  for(let k=0;k<11&&i<3;k++){
   const u=-.181+k*.131,b=.163+.061*rand(),c=[0x67351e,0x4c4932,0x533929,0x8f4f28][k%4];
   body(u,h+.021+b/2,-3.441,.095,b,.093,c);body(u,h+.069+b,-3.44,.048,.106,.049,c);
   face(u,h+.112,-3.39,.076,.088,[0xcea780,0xecd5bc,0x803730][(k+i)%3])
  }
 }
 for(const u of [-.295,1.315])body(u,1.568,-3.46,.059,1.326,.421,iron);
 body(0,.497,-2.794,4.22,.99,.688,0x2d2e30);
 body(0,1.009,-2.794,4.36,.074,.747,0x524033);
 body(0,.962,-2.391,4.3,.026,.028,0x171616);
 for(const u of [-1.225,.918]){
  body(u,.728,-1.38,1.063,.063,1.289,0x714c33);
  body(u,.35,-1.38,.128,.699,.119,iron);
  body(u,.819,-1.835,.195,.132,.159,0xe5d9c7);
  for(const k of both){
   const a=u+k*.328;
   for(const i of both)for(const j of both)rod([a+.161*i,.017,-.535+.166*j],[a+.146*i,.447,-.535+.155*j],.038,iron);
   body(a,.447,-.535,.413,.062,.388,soot);
   for(const i of both)body(a+.18*i,.62,-.346,.043,.562,.041,iron);
   body(a,.884,-.346,.418,.081,.039,0x362e27)
  }
 }
 function round(u,d,bands,n=16){
  const pos=([h,r],i)=>p(u+r*cos(i*2*PI/n),h,d+r*sin(i*2*PI/n));
  for(let k=1;k<bands.length;k++)for(let i=0;i<n;i++){
   const a=bands[k-1],b=bands[k];
   quad(pos(a,i),pos(b,i),pos(b,i+1),pos(a,i+1),b[2],lit)
  }
 }
 for(const u of [-1.34,-.514,.277,1.128]){
  const h=1.82+.08*rand(),d=-1.83-.271*cos(u*7);
  body(u,(tall+h)/2,d,.011,tall-h,.011,iron);
  round(u,d,[[h-.101,0],[h-.091,.06,0xe5ad6e],[h-.035,.102,0xffdfae],[h+.035,.102,0xfff0be],[h+.088,.056,0xffe4ab],[h+.118,.036,0x965827]])
 }
 // The four upper lights sit over small lattice vents and two sliding
 // screens. Leave the central sightline open all the way to the rear bar.
 for(const k of both){
  body(k*2.604,tall/2,-.013,.572,tall,.277,soot);
  body(k*2.327,tall/2,.021,.104,tall,.345,iron);
  if(k<0){
   for(let i=0;i<5;i++)body(k*2.42-i*.097,1.625,.162,.024,3.25,.102,0x101012);
   for(let i=0;i<25;i++)body(k*2.622,.144+i*.125,.165,.466,.033,.104,0x101012)
  }else{
   body(2.618,1.194,.159,.495,2.388,.085,0x131214);
   body(2.475,1.082,.224,.053,.11,.045,brass)
  }
  frame(k*2.239,1.64,.077,.115,3.28);frame(k*1.158,1.104,.089,.126,2.208);
  frame(k*1.703,.142,.074,1.021,.294);
  face(k*1.703,.256,.138,1.021,.11,0x745031);
  frame(k*1.703,2.086,.072,1.021,.149);
  face(k*1.703,1.141,.022,.979,1.751,k<0?0xddd0b6:W,frost);
  for(const u of [1.242,2.158])frame(k*u,1.154,.065,.051,1.771);
  body(k*1.302,1.065,.125,.031,.141,.013,0x4c3426);
  stop(k*1.979,.063,1.799,.211)
 }
 frame(0,3.184,.071,4.505,.173);
 frame(0,2.548,.089,4.48,.197);
 frame(0,2.142,.096,4.494,.096);
 frame(0,2.319,.001,4.55,.34);
 for(let j=0;j<4;j++){
  const u=(j-1.5)*1.108;
  face(u,2.867,-.031,1.084,.487,0x554b3f);
  face(u,2.867,.002,1.079,.481,0xa89a83,pane);
  if(j)frame(u-.554,2.879,.078,.08,.509);
  const a=(j-1.5)*1.008;
  body(a,2.335,.075,.816,.173,.027,0x241713);
  for(let i=0;i<16;i++)body(a-.383+i*.051,2.335,.105,.011,.168,.022,0x5a3824);
  for(let i=0;i<2;i++)body(a,2.309+i*.058,.116,.809,.012,.018,0x734734);
  frame(a,2.425,.112,.924,.044);frame(a,2.234,.112,.924,.041)
 }
 for(const u of [-2.03,-1.009,-.201,.201,1.009,2.03])frame(u,2.305,.142,.057,.399);
 frame(0,2.321,.141,.366,.29);
 for(let j=0;j<15;j++){
  const a=j*2*PI/15,b=(j+1)*2*PI/15;
  rod([.091*cos(a),2.321+.091*sin(a),.215],[.091*cos(b),2.321+.091*sin(b),.215],.013,brass)
 }
 face(0,2.317,.208,.193,.193,W,crest);
 frame(0,2.728,.117,.359,.247);
 const badge=paint(256,256,(g,r,t,l)=>{
  r(0,0,256,256,l(0,0,256,64,'#604322','#97704c','#714d31'));
  g.fillStyle='#211916';g.beginPath();g.ellipse(128,136,99,107,0,0,PI*2);g.fill();
  t('豚',126,142,165,182,'#c4b597','bold')
 });
 face(0,2.736,.191,.239,.238,W,badge);
 for(const s of both)rod([0,2.913,.174],[s*.244,2.819,.174],.054,0xab7b4b);
 plane(...p(0,.015,.186),4.696,.368,0x43372c);
 // Two distinct menu stands. The bright A-frame faces the Lawson end
 // of the approach. The small lectern carries a printed menu.
 const board=paint(448,696,(g,r,t,l)=>{
  r(0,0,448,696,l(0,0,228,694,'#e8f4f4','#fff6e2','#b8e1ed'));
  const oval=(u,v,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(u,v,a,b,.12,0,2*PI);g.fill()};
  function dish(u,v,s){
   oval(u,v,s,s*.7,'#bac3cc');oval(u,v-4,s*.966,s*.678,'#fff8e7');
   oval(u,v-3,.79*s,.527*s,'#edad37');oval(u,v-9,.63*s,.406*s,'#b27421');
   for(let i=0;i<110;i++){
    const a=rand()*6.28,b=rand()*.366*s;
    oval(u+b*cos(a),v+b*sin(a)*.725-.121*s,.052*s,.022*s,i%3?'#7a9a38':'#c1cf61')
   }
  }
  dish(224,148,202);t(name,224,318,45,378,'#382322','bold');
  for(let j=0;j<4;j++){
   const u=18+j%2*214,v=362+Math.floor(j/2)*159;
   r(u,v,193,105,'#755139');dish(u+65,v+54,56);
   oval(u+147,v+29,32,24,'#f6ecd8');oval(u+146,v+79,31,22,'#341e16');
   oval(u+145,v+78,26,17,'#764825');
   for(let k=0;k<3;k++)r(u+5,v+114+10*k,153-24*k,3,'#3e444b')
  }
 });
 const a=1.591,theta=.923;
 const stand=(u,h,v)=>p(a+u*cos(theta)+v*sin(theta),h,.809-u*sin(theta)+v*cos(theta));
 for(const s of both){
  const u=s*.419;
  for(const k of both)beam(stand(u,.011,k*.384),stand(u,1.692,0),.032,iron);
  beam(stand(-.414,.143,s*.354),stand(.414,.143,s*.354),.03,iron);
  beam(stand(u,.548,-.257),stand(u,.548,.267),.026,iron)
 }
 const q=(u,h,k,offset=0)=>stand(u,h,k*((1.708-h)*.229+offset));
 for(const k of both){
  quad(q(-.42,.312,k),q(.42,.312,k),q(.42,1.686,k),q(-.42,1.686,k),iron,lit);
  quad(q(-k*.382,.351,k,.006),q(k*.382,.351,k,.006),q(k*.382,1.647,k,.006),q(-k*.382,1.647,k,.006),W,board);
  quad(q(-.386,.354,k,-.006),q(.386,.354,k,-.006),q(.386,1.644,k,-.006),q(-.386,1.644,k,-.006),0x98b7e1,lit)
 }
 stop(a,.816,1.125,1.132);
 const notice=paint(384,268,(g,r,t)=>{
  r(0,0,384,268,'#f6eee2');t('お し な が き',192,36,29,248,'#4e3021');
  for(let j=0;j<8;j++){r(19,65+j*23,257-j%4*29,5,'#7c7468');r(311,65+j*23,49,5,'#756456')}
 });
 for(const s of both)for(const k of both)body(-1.647+s*.279,.562,.633+.189*k,.026,1.125,.026,iron);
 body(-1.647,.626,.646,.553,.027,.427,iron);
 body(-1.647,.879,.818,.528,.424,.036,iron);face(-1.647,.879,.842,.489,.384,W,notice);
 body(-1.647,1.135,.636,.655,.072,.469,iron);
 quad(p(-1.957,1.137,.895),p(-1.337,1.137,.895),p(-1.337,1.334,.404),p(-1.957,1.334,.404),W,board);
 stop(-1.647,.634,.651,.512)
}
