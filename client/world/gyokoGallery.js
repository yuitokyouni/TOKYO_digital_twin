// The glass display cases line the public route, with an aisle on each
// side of the colonnade. The images here are original seasonal studies.
// https://tokyo-marunouchi.jp/ja/facilities/225
import {shinGyoko} from './interiorConnections.js';
const {sin,cos,PI}=Math,H=PI/2,Y=2.88,Z=-288,white=0xffffff;
export function drawGyokoGallery({box,panel,quad,block,slab,inked,light,wall,prints}){
 const start=9.76,end=196,center=shinGyoko.x;
 const shoe=inked(256,256,(g,r)=>{
  const shade=g.createRadialGradient(128,128,12,128,128,126);
  shade.addColorStop(0,'#372c20cc');shade.addColorStop(.33,'#44311f80');shade.addColorStop(.6,'#453d311f');shade.addColorStop(1,'#4d413300');
  r(0,0,256,256,shade)
 });
 shoe.transparent=true;shoe.depthWrite=false;
 const tile=inked(640,640,(g,r)=>{
  r(0,0,640,640,'#978978');
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const x=i*640/6,y=j*640/6;
   r(x,y,106.7,106.7,'#766959');r(x+1,y+1,105.7,105.7,['#a09281','#a19483','#a39584','#a19481'][(i*7+j*j)%4]);
   r(x+1,y+1,105.7,.9,'#e3d8bd59')
  }
  for(let i=0;i<7000;i++)r(i*91%640,i*i*541%641,1,1,'#51463a11')
 });
 const sky=inked(640,512,(g,r)=>{
  r(0,0,640,512,'#fffefa');
  for(let i=0;i<18;i++)r(i,i,640-2*i,512-2*i,'#faf2e310');
  const grad=g.createRadialGradient(316,266,10,320,256,280);
  grad.addColorStop(0,'#b8a68878');grad.addColorStop(1,'#fffbed00');r(0,0,640,512,grad)
 });
 const flags=['#833f36','#19506a'].map(c=>inked(160,660,(g,r,t)=>{
  r(0,0,160,660,c);
  [...'行幸地下ギャラリー'].forEach((v,j)=>t(v,91,65+j*63,44,54,'#f3ebdf','center'));
  g.save();g.translate(37,330);g.rotate(-H);t('Gyoko-dori Underground Gallery',0,0,20,555,'#f6ede1','center');g.restore()
 }));
 const banners=['#467f74','#425787'].map(c=>inked(512,640,(g,r,t)=>{
  r(0,0,512,640,c);t('丸の内',256,129,41,208,'#f6e8cf','center');
  t('Marunouchi',256,210,59,478,'#fff','center');t('四 季 の 記 憶',256,303,32,400,'#ffffea','center');
  r(180,386,152,2,'#e1d8b7');t('TOKYO     /     JAPAN',256,562,19,421,'#fff','center')
 }));
 const pierSign=inked(300,692,(g,r,t)=>{
  r(0,0,300,692,'#e2dfd6');r(117,0,184,692,'#4a4a42');
  for(let j=0;j<5;j++)r(124+37*j,0,2,692,'#958f80');
  t('Gyoko-dori',55,73,17,106,'#2b302d','center');t('Underground',55,98,16,104,'#2b302d','center');
  t('Gallery',55,123,17,100,'#2b302d','center');r(1,146,109,2,'#383934');
  [...'行幸地下ギャラリー'].forEach((v,j)=>t(v,56,180+j*43,34,43,'#2e3030','center'));
  r(126,170,162,360,'#fbf8ea');t('MARUNOUCHI',207,487,15,149,'#484a4b','center');
  for(const [x,y,a,c] of [[193,234,43,'#59816e'],[222,371,59,'#456b72'],[187,347,25,'#bd8a69']]){
   g.fillStyle=c;g.beginPath();g.arc(x,y,a,0,PI*2);g.fill()
  }
 });
 // Bronze guidance studs on the north side of the main aisle.
 slab((start+end)/2,Y,Z,end-start,12.8,white,tile,(end-start)/5.4,12.8/5.4);
 slab((start+end)/2,Y+3.15,Z,end-start,12.8,0x998e7e,light,1,1,true);
 for(let x=10.12;x<end;x+=.52){
  for(let j=-1.5;j<2;j++)slab(x,Y+.014,Z-1.75+j*.068,.482,.026,j%1<0?0xe7ce94:0xf1dbac,light)
 }
 for(const s of [-1,1]){
  slab((start+end)/2,Y+.002,Z+s*4.78,end-start,3.22,0xeee7d9,tile,(end-start)/5.4,.6);
  panel(start,Y+1.56,Z+s*4.8,3.2,3.12,H,0xe2dace,wall);
  for(let j=0;j<4;j++)slab(center+(j-1.5)*.069,Y+.018,Z+s*3.2,.027,6.4,0xe3c997,light);
  // A full-width break in each display run at the two building entrances.
  for(const [a,b] of [[start,center-3],[center+3,end]]){
   const n=Math.ceil((b-a)/5.1),w=(b-a)/n,v=Z+6.4*s,A=s<0?0:PI;
   for(let i=0;i<n;i++){
    const x=a+(i+.5)*w;
    panel(x,Y+1.58,v,w,3.16,A,0xc6c4bd,light);
    panel(x,Y+1.51,v-s*.05,w-.052,2.27,A,0xf3f1e9,light);
    panel(x,Y+1.47,v-s*.061,w-.16,2.06,A,0xc4c8c8,light);
    for(const j of [-1,0,1])panel(x+j*w*.31,Y+1.49,v-s*.083,w*.30,1.32,A,0xf7f7ef,prints[(i*3+j+(s>0?3:1))%4]);
    for(const h of [.34,2.63])panel(x,Y+h,v-s*.103,w,.045,A,0x888781,light);
    panel(x,Y+2.57,v-s*.113,w-.07,.103,A,0xfffef6,light);
    panel(x,Y+1.96,v-s*.115,w-.06,.015,A,0xeff5f8,light);
    panel(x,Y+.081,v-s*.126,w,.162,A,0x6d665d,light)
   }
  }
 }
 // Both display aisles run clear of the recessed north threshold.
 for(const s of [-1,1]){
  const x=center+2.23*s;


  box(x,Y+1.56,Z-6.36,.24,3.12,.24,0x665d54,light);
  panel(center+2.6*s,Y+1.58,Z-6.4,.8,3.16,0,white,wall)
 }
 // Preview the continued approach to the shinmaruB1 room.
 slab(center,Y,Z-10.4,4.5,8,0xffeed9,tile,1,1.6);
 slab(center,Y+3.09,Z-10.4,4.5,8,0xccbdab,light,1,1,true);
 for(const s of [-1,1]){
  panel(center+s*2.23,Y+1.55,Z-10.4,8.05,3.1,-s*H,0xc3b49c,wall);
  for(let j=0;j<4;j++){
   const x=center+s*2.15,z=Z-7.4-2*j;
   panel(x,Y+1.59,z,1.26,1.8,-s*H,0x493f34,light);
   panel(x-.01*s,Y+1.59,z,1.14,1.66,-s*H,white,prints[j]);
   slab(center+1.8*s,Y+3.08,z,.23,1.94,0xfff7df,light,1,1,true)
  }
  panel(center+s*1.76,Y+1.44,Z-6.61,.85,2.88,0,0xc6c5bd,light);
  panel(center+s*1.76,Y+1.46,Z-6.59,.77,2.55,0,0x9ca69f,light);
  for(const y of [.9,1.03])panel(center+s*1.76,Y+y,Z-6.57,.78,.042,0,white,light)
 }
 panel(center,Y+1.55,Z-14.4,4.49,3.10,0,0x534639,light);
 for(let j=0;j<6;j++)panel(center+(j-2.5)*.68,Y+1.38,Z-14.35,.59,2.69,0,j%2?0xbfb697:0xf5e5c5,light);
 const count=30,d=(end-start)/count;
 for(let i=0;i<count;i++){
  const x=start+(i+.5)*d;
  slab(x,Y+3.145,Z,d-.63,5.32,white,sky,1,1,true);
  for(const s of [-1,1]){
   const a=x+s*(d-.62)/2;
   slab(a,Y+3.08,Z,.58,6.42,0x988d81,light,1,1,true);
   slab(x,Y+3.09,Z+s*2.72,d-.52,.145,0xd3c4af,light,1,1,true);
   slab(x,Y+3.04,Z+s*4.66,d,3.48,0xb5aea0,light,1,1,true);
   slab(x,Y+3.018,Z+s*5.23,1.27,.086,0xfff6df,light,1,1,true)
  }
  slab(x,Y+.004,Z,.104,6.39,0x786855,light);
  slab(x+d/2,Y+.004,Z,.104,6.39,0x786855,light)
 }
 // Face the two approach pillars toward each arrival, leave both side
 // aisles open for a continuous walk along the display cases.
 for(let i=0;i<=count;i++){
  const x=start+i*d;
  if(Math.abs(x-center)<3.6)continue;
  for(const s of [-1,1]){
   const z=Z+3.12*s,rect=i===0||i===count||i===22||Math.abs(x-center)<6;
   slab(x,Y+.009,z,3.23,3.23,white,shoe);
   if(rect){
    box(x,Y+1.53,z,1.12,3.06,1.24,0xe2ded3,light);
    for(const k of [-1,1])panel(x+.566*k,Y+1.53,z,1.21,3.03,k*H,white,pierSign);
    box(x,Y+.066,z,1.184,.132,1.29,0x79766d,light);
    block(x,z,1.12,1.24)
   }else{
    const r=.571,N=16;
    for(let j=0;j<N;j++){
     const a=j*PI*2/N,b=(j+1)*PI*2/N;
     const p=(t,y,R=r)=>[x+R*sin(t),Y+y,z+R*cos(t)];
     const shade=Math.floor(187+30*cos(a+.55));
     quad(p(a,.11),p(b,.11),p(b,3.04),p(a,3.04),(shade+6)*65536+(shade+1)*256+shade-12,light);
     for(const h of [0,.72,1.48,2.28])quad(p(a,h,.575),p(b,h,.575),p(b,h+(h?.011:.114),.575),p(a,h+(h?.011:.114),.575),h?0x89867c:0x807769,light)
    }
    if(i%4===1)for(const k of [-1,1])panel(x+k*.575,Y+1.61,z,.95,1.67,k*H,white,banners[s<0?0:1]);
    block(x,z,1.04,1.04)
   }
   if(i%2===0)for(const k of [-1,1])panel(x+k*.005,Y+2.49,z+s*.94,.272,1.06,k*H,white,flags[s<0?0:1]);
  }
 }
}
