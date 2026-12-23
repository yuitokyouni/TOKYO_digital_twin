// The Hibiya-dori elevation only. The northern glass facade and the
// colonnade stop on opposite sides of the existing atrium opening.
// https://www.meijiyasuda-v.jp/theme/village/assets/img/meijiseimeikan/photo-meijiseimeikan.jpg
const {cos,sin,PI}=Math,H=PI/2,white=0xffffff;
function westGlass(surface){
 return surface('my-west-glazed',768,1024,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#45658a','#83a2bd','#b7ccdb','#86a2b5','#284156'].forEach((c,j)=>t.addColorStop(j/4,c));
  r(0,0,w,h,t);
  for(let i=0;i<9;i++){
   const x=i*w/9,d=w/9;
   for(let j=0;j<10;j++){
    const y=j*h/10,b=h/10;
    r(x,y,d,b,R()>.4?'#19395929':'#f7faf526');
    for(let k=0;k<10;k++)r(x+k*d/10,y,2,b,'#24364e11');
    if((j%2===0&&j>=2)||i===5||i===6){
     r(x+2,y+7,d-4,15,'#3049664f');r(x+2,y+24,d-4,4,'#dfecf8ae');
     if(R()>.42)r(x+23,y+30,47,5,'#fffde8c0')
    }
    r(x,y,d,5,'#273f5b');r(x,y+6,d,2,'#e6f1ff89');r(x,y,3,b,'#2c455b')
   }
   for(let k=0;k<60;k++)r(x+R()*d,930+R()*94,2+R()*16,2+R()*8,'#1f394834')
  }
 })
}
function arcade(surface){
 const mat=surface('my-west-arches',512,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#192229');t.addColorStop(.63,'#46575c');t.addColorStop(1,'#212727');
  g.beginPath();g.arc(256,249,237,PI,2*PI);g.lineTo(493,512);g.lineTo(19,512);g.fillStyle=t;g.fill();g.clip();
  for(const x of [46,144,252,360,459]){
   r(x,0,10,h,'#191d1e');r(x+10,0,3,h,'#7d7467')
  }
  for(const y of [238,407]){r(0,y,w,13,'#171d20');r(0,y,w,2,'#977d5d')}
  for(let k=0;k<6;k++)r(57+82*k,350,37,43,'#e0b57a32')
 })
 mat.alphaTest=.4;return mat
}
export function villageWest(tools,{west,north,south,A=-37.548,B=-15.2}){
 const {surface,box,beam,panel,quad,lathe,wallLamps,door}=tools;
 const pale=0xdddcd5,edge=0xaba99f,lead=0x31445a;
 const plane=(u,y,z,w,h,c,mat,U=1,V=1)=>panel(west-u,y,z,w,h,-H,c,mat,U,V);
 const band=(u,y,z,d,h,w,c)=>box(west-u,y,z,d,h,w,c);
 const wall=surface('my-west-stone',512,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#d1cfc7');
  for(let i=0;i<6;i++){
   r(0,i*64,w,1.6,'#b5b2a9');r(0,i*64+2,w,1.5,'#e7e5dd');
   for(let j=0;j<4;j++)r(128*j+64*(i%2),i*64,1.4,64,'#bab6ad')
  }
  for(let i=0;i<26000;i++)r(R()*w,R()*h,1+R()*3,2,R()>.47?'#5a514712':'#fffff328')
 });
 const window=surface('my-west-sash',128,256,(g,w,h,r)=>{
  r(0,0,w,h,'#a19f95');r(5,6,120,245,'#494b4c');
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#1d2a33');t.addColorStop(.67,'#66737a');t.addColorStop(1,'#384550');
  r(15,18,100,223,t);r(14,89,103,9,'#2e302d');r(14,88,103,2,'#aaac9b');
  r(15,18,10,224,'#161f2280');r(18,19,98,22,'#15202877')
 });
 // Narrow blue glazing with nine vertical lights and continuous dark rails.
 // No projecting geometry at ground level, where the Metro entrance runs.
 const len=A-north,mid=(north+A)/2;
 plane(.694,17.804,mid,len,26.51,white,westGlass(surface));
 for(let j=0;j<=9;j++)band(.72,17.795,north+j*len/9,.128,26.54,.084,lead);
 for(let j=0;j<=10;j++)band(.73,4.55+j*2.65,mid,.14,.104,len,lead);
 for(const z of [north,A])band(.343,17.8,z,.696,26.49,.092,lead);
 // The windows are paired on the wings and in threes behind the
 // colonnade. Carry each group up to the shallow attic row.
 const span=south-B,Z=(B+south)/2,step=span/11;
 const arches=arcade(surface);
 const ashlar=surface('my-west-ashlar',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#cbc9c0');
  for(let j=0;j<8;j++){
   r(0,j*64,w,3,'#83837f');r(0,j*64+3,w,2,'#e7e6df');
   r(j%2===0?32:288,j*64,1.3,64,'#b1afa3')
  }
  for(let k=0;k<19000;k++)r(R()*w,R()*h,2,1.5,R()>.5?'#625f5714':'#fffdef21')
 });
 band(.14,15.406,Z,.52,19.503,span-.04,pale);
 plane(.433,15.406,Z,span-.04,19.504,white,wall,9,4.91);
 plane(.091,2.836,Z,span-.24,4.52,white,ashlar,17,1);
 for(let i=0;i<=11;i++){
  const z=B+step*i;
  if(i>=2&&i<=9){
   // Entasis, a stepped foot and a flaring capital with two rings of leaves.
   const x=west-.94;
   lathe(x,z,[[5.65,1.18],[5.91,1.18,edge],[6.08,1.04,pale],[6.22,1.085,edge],[6.36,.94,pale],[11.73,.935,pale],[23.22,.755,pale],[23.36,.849,edge],[23.85,.956,pale],[24.49,1.25,edge],[24.59,1.23,pale],[24.71,1.28,edge]],18);
   for(let j=0;j<12;j++){
    const angle=2*PI*j/12;
    const p=(a,r,h)=>[x+r*cos(a),h,z+r*sin(a)];
    const a=p(angle-.205,.85,23.37),b=p(angle+.205,.85,23.37),d=p(angle-.159,1.28,24.454),c=p(angle+.159,1.28,24.454);
    quad(b,a,d,c,pale);beam(p(angle,.904,23.59),p(angle,1.32,24.49),.119,pale)
   }
   box(x,24.941,z,2.64,.449,2.64,pale)
  }
  if(i===11)break;
  const u=z+step/2,wing=i<2||i>8;
  if(wing){
   const depth=i===1||i===9?.96:.51;
   band(.447,15.426,u,depth,19.467,step,pale);
   plane(.458+depth/2,15.426,u,step,19.47,white,wall,.784,4.963)
  }
  const depth=wing?(i===1||i===9?.96:.744):.51;
  for(let k=0;k<6;k++){
   const y=k===5?28.38:7.487+3.76*k;
   for(const j of wing?[-.5,.5]:[-1,0,1]){
    const v=u+j*1.475;
    plane(depth,y,v,1.161,k===5?2.12:2.44,white,window);
    band(depth,y-(k===5?1.105:1.264),v,.26,.126,1.41,edge)
   }
  }
  const entry=i===5||i===1||i===9,h=entry?4.38:3.35;
  plane(.142,4.701-h/2,u,3.42,h,white,arches);
  const spring=4.701-h*.49;
  tools.arch(west-.104,spring,u,-H,1.57,h*.46,.073,.098,0xaaa79b,13);
  for(const sign of [-1,1])band(.169,spring-h*.25,u+sign*1.589,.079,h*.515,.086,0x8a897f);
  band(.18,4.632-h,u,.43,.138,3.55,edge);
  if(entry){
   door(west-.157,u,-H,2.91,2.58);
   wallLamps(west-.16,u,-H,2.174,3.023)
  }
 }
 // Small modillions below the projecting top cornice.
 for(let i=0;i<90;i++)band(1.272,25.811,B+(i+.5)*span/90,.723,.48,.361,0xc1bcae);
 band(.35,30.25,Z,.862,.126,span,edge);
 band(.319,30.059,Z,.784,.105,span,pale)
}
