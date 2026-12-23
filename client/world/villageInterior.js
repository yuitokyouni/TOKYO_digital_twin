// Stone, ceiling and metal finishes of the north office wing.
const PI=Math.PI;
export function finishes(surface){
 const floor=surface('my-village-marble',768,768,(g,w,h,r,R)=>{
  // Pale diagonal veins and aggregate, with the stone rotated slab by slab.
  r(0,0,w,h,'#999b9a');
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   g.save();g.translate(128*i,128*j);
   const v=205+Math.floor(R()*11);
   r(.6,.6,126.8,126.8,'rgb('+v+','+(v+2)+','+(v+3)+')');
   g.beginPath();g.rect(.6,.6,126.8,126.8);g.clip();
   for(let m=0;m<185;m++){
    const u=R()*188-45,b=R()*150,l=4+29*R();
    g.beginPath();g.moveTo(u,b);
    for(let t=0;t<l;t+=2)g.lineTo(u+t,b-t*.74+R()*3);
    g.strokeStyle=R()<.67?'#4956640f':'#ffffff38';
    g.lineWidth=.52+R()*3;g.stroke()
   }
   for(let t=0;t<2600;t++)r(R()*128,R()*128,R()*3,.4+R(),R()<.57?'#59616b28':'#fcffff56');
   g.restore()
  }
 });
 const ceiling=surface('my-village-office-ceiling',768,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#dadede');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=128+i*256,y=128+j*256;
   const light=g.createRadialGradient(x,y,0,x,y,156);
   light.addColorStop(0,'#ffffffad');light.addColorStop(.27,'#f0f4ff5c');light.addColorStop(1,'#ffffff00');
   r(x-156,y-156,312,312,light);
   for(const [n,c] of [[11,'#414b59'],[9,'#8f9eaa'],[7,'#455360'],[4.7,'#fafcff']]){
    g.beginPath();g.arc(x,y,n,0,2*PI);g.fillStyle=c;g.fill()
   }
  }
  r(0,0,w,1,'#a4afbe');r(0,0,1,h,'#adb5be');
  for(let t=0;t<2;t++)r(20+t*7,32,3,451,'#7f8b99');
  for(let n=0;n<12;n++)r(371+n*4,223,2,61,'#7d8896')
 });
 const metal=surface('my-village-office-metal',512,256,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,w,0);
  for(let [i,c] of ['#535c6c','#6e798a','#616d80','#657487','#5a6372'].entries())t.addColorStop(i/4,c);
  r(0,0,w,h,t);
  for(let i=0;i<4;i++){r(i*128,0,2,h,'#323e4c');r(i*128+2,0,1.2,h,'#939a9e')}
  for(let i=0;i<1900;i++)r(R()*w,R()*h,1,R()*30,'#eeeeff08')
 });
 const stone=surface('my-village-pale-returns',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#edece8');r(0,0,1,h,'#928b84');r(0,0,w,1,'#938d88');
  for(let i=0;i<7500;i++)r(R()*w,R()*h,R()*3,1,R()>.5?'#43394a0c':'#ffffff11')
 });
 return {floor,ceiling,metal,stone}
}
