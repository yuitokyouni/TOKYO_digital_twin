// The crossing on Naka-dori, looking south along Shin-Marunouchi's west
// elevation. The kerbs follow the vertices of the existing D street polygon.
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
const white=0xffffff;
function signs(){
 const m=surface('naka-pedestrian-signs',512,512,(g,w,h,r)=>{
  function disk(x,y,r,c){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  const blue='#0652ac',red='#e52437';
  disk(128,128,124,'#d2d9de');disk(128,128,119,red);disk(128,128,99,blue);
  g.save();g.translate(128,128);g.rotate(Math.PI/4);r(-107,-11,214,22,red);g.restore();
  g.translate(0,256);g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(14,232);g.lineTo(14,174);g.lineTo(128,20);g.lineTo(242,174);g.lineTo(242,232);g.closePath();
  g.strokeStyle='#ebf3ff';g.lineWidth=20;g.stroke();g.fillStyle=blue;g.fill();g.lineWidth=10;g.strokeStyle=blue;g.stroke();
  g.strokeStyle='#fff';g.lineWidth=14;disk(144,95,13,'#fff');
  for(const [a,b,c,d,e,f] of [[136,119,116,152,157,200],[116,153,106,181,83,200],
    [134,119,152,146,173,143],[134,119,105,123,85,143]]){
   g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.lineTo(e,f);g.stroke()
  }
  for(let i=0;i<5;i++)r(35+i*39,215,30,8,'#fff');
  // Copy the silhouettes to the right half for the blank metal backs.
  g.drawImage(g.canvas,0,0,256,512,256,-256,256,512);
  g.globalCompositeOperation='source-atop';
  r(256,-256,256,512,'#90999e')
 });
 m.alphaTest=.43;return m
}

export function wadakuraStreet(scene,block){
 if(typeof document==='undefined')return;
 const kit=facadeTools(scene,block,'丸の内仲通り・新丸ビル北西角',0,0,0);
 const {quad,box,panel,solid,finish}=kit,{lathe}=frontage(kit,surface);
 const aggregate=surface('naka-road',256,1024,(g,w,h,r,R)=>{
  const fade=g.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,0],[.055,1],[.94,1],[1,0]])fade.addColorStop(t,'rgba(106,117,132,'+c+')');
  r(0,0,w,h,fade);g.globalCompositeOperation='source-atop';
  for(let i=0;i<41000;i++)r(w*R(),h*R(),1+R(),1+2*R(),i%2?'#f8faf91a':'#181a211a')
 });
 aggregate.transparent=true;aggregate.depthWrite=false;aggregate.opacity=.51;
 const paint=surface('naka-crossing',96,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#eef1f2');
  for(let i=0;i<1960;i++)r(w*R(),h*R(),1+2*R(),1+2*R(),'#292c3855');
  for(let j=0;j<h;j++)for(let k of [0,w])r(k-3*R(),j,3,1,'#484d59aa')
 },true);
 const paving=surface('naka-guide',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#777981');r(2,2,252,252,'#c4c4c4');
  for(let i=0;i<4;i++){
   r(21+i*64,16,22,228,'#777a82');r(18+i*64,12,20,228,'#e1e3e3')
  }
 },true);
 const dots=surface('naka-warning',160,160,(g,w,h,r)=>{
  r(0,0,w,h,'#7c7d81');r(2,2,156,156,'#bfc2c4');
  for(let i=16;i<w;i+=32)for(let j=16;j<h;j+=32)
   for(let d of [2,0]){
    g.fillStyle=d?'#51535b':'#f2f3f4';g.beginPath();g.arc(i+d,j+d,6,0,2*Math.PI);g.fill()
   }
 },true);
 function strip(a,b,x1,x2,w,y,c,m,u=1,v=1){
  quad([x2,y,b],[x2+w,y,b],[x1+w,y,a],[x1,y,a],c,m,u,v)
 }
 // Ten white bars over the full 8.7 m carriageway, with clear gutters.
 for(let k=0;k<10;k++){
  const x=-104.98+.833*k,z=-172.52-.022*k;
  strip(z,z+3.26,x,x-.015,.438,.033,0xbccccf,paint)
 }
 for(const [a,b,ea,eb,wa,wb] of [[-172.6,-130.18,-96.66,-96.79,-105.37,-105.95],[-130.18,-67.26,-96.79,-97.79,-105.95,-106.99]]){
  quad([wb,.01,b],[eb,.01,b],[ea,.01,a],[wa,.01,a],white,aggregate,1,(b-a)/105.34,0,(-67.26-b)/105.34);
  for(const [x1,x2] of [[ea-.24,eb-.24],[wa,wb]]){
   strip(a,b,x1,x2,.24,.014,0x787c80);
   strip(a,b,x1+.078,x2+.078,.018,.017,0x454b50)
  }
  strip(a,b,ea+2.42,eb+2.42,.3,.154,white,paving,1,Math.round((b-a)/.3))
 }
 const z=-171.31;
 quad([-96.19,.158,z-.15],[-96.19,.158,z+.15],[-94.39,.158,z+.15],[-94.39,.158,z-.15],white,paving,1,6);
 for(const x of [-96.49,-94.39])strip(z-.3,z+.3,x,x,.6,.161,white,dots,2,2);
 // The two signs share a narrow post inside the planted strip.
 const sx=-96.27,sz=-162,m=signs();
 lathe(sx,sz,[[.14,.08],[.25,.08,0x54585e],[.27,.042,0x757b81],[3.58,.042,0x868c91]],10);
 solid(sx,sz,.12,.12);
 for(const [y,v] of [[3.38,.5],[2.72,0]]){
  panel(sx,y,sz-.075,.64,.64,Math.PI,white,m,.5,.5,0,v);
  panel(sx,y,sz-.064,.64,.64,0,white,m,.5,.5,.5,v);
  for(const d of [-.105,.105])box(sx,y+d,sz-.014,.343,.042,.095,0x818d93)
 }
 finish()
}
