// West garden, between Uchibori-dori and the two Hotoria buildings.
// https://www.mjd.co.jp/projects/27691/ (garden, terrace and seating)
// https://www.mec.co.jp/news/mec231006_hotoria/mec231006_hotoria.pdf
// Reconstructed paths and stream banks, not surveyed. Local axes of Park Bldg.
const {sin,cos,min,max}=Math;
export function center(z){
 const t=min(1,max(0,(z-12)/31));
 return -71+1.61*sin(.197*z)-6.3*t*t*(3-2*t)
}
export function hotoria({solid,cluster,quad,beam,lathe,box},surface){
 let seed=3233;
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paving=surface('hotoria-pavers',512,512,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#796f63');
  for(let j=0;j<16;j++){
   for(let i=-1;i<8;i++){
    const x=64*i+32*(j%2),y=32*j,c=151+Math.round(53*rand());
    r(x+1,y+1,62,30,'rgb('+c+','+(c-15)+','+(c-30)+')');
    r(x+1,y+1,62,1,'#ffedd391');
    for(let k=0;k<80;k++)r(x+rand()*61,y+rand()*30,2,1.5,'#462b1733')
   }
  }
 });
 const water=surface('hotoria-water',512,256,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#365751');
  for(let i=0;i<1900;i++){
   const x=rand()*w,y=rand()*h;
   r(x,y,2+rand()*31,1+rand()*6,rand()<.48?'#15291d33':'#9dc1d843');
   if(i%5===0)r(x,y,rand()*15,.96,'#fffcd9aa')
  }
  for(const y of [0,h])for(let j=0;j<16;j++)r(0,y-j*2,w,4*j,'#16211912')
 });
 const grass=surface('hotoria-banks',256,256,(g,w,h,r,rand)=>{
  r(0,0,w,h,'#536331');
  for(let i=0;i<6900;i++)r(w*rand(),h*rand(),1+rand()*6,rand()*5,rand()<.53?'#c7d46054':'#24301c88')
 });
 function banks(z){
  const p=center(z),a=p+2.15+.41*sin(z*.53);
  return [p-1.65,p+1.65,a,a+1.58+.35*sin(z*.91),z<=30?-61.13:-71.7]
 }
 // Each band shares vertices at the turn, so no daylight between the banks.
 for(let z=-24;z<87;z++){
  const [l,r,a,b,e]=banks(z),[L,D,A,B,E]=banks(z+1);
  function strip(x,X,y,Y,h,mat,col=0xffffff){
   quad([x,h,z],[X,h,z+1],[Y,h,z+1],[y,h,z],col,mat,.25,1,z*.25,0)
  }
  strip(l,L,r,D,.056,paving);
  for(const [x,X] of [[l,L],[r,D]])strip(x-.077,X-.077,x+.077,X+.077,.063,undefined,0x91877a);
  if((z>=-3&&z<3)||(z>=26&&z<39)||z>=80)continue;
  strip(-81.2,-81.2,l,L,.053,grass);
  strip(r,D,a,A,.053,grass);
  strip(a,A,b,B,.058,water);
  strip(b,B,e,E,.053,grass);
  solid((a+b+A+B)/4,z+.5,(b+B-a-A)/2,1);
  for(const [x,X,side] of [[a,A,-1],[b,B,1]]){
   for(let i=0;i<3;i++){
    const t=(i+R())/3,rad=.11+R()*.22,h=.09+R()*.23;
    const c=[0x79776c,0x5e6059,0x929185,0x4f554f][Math.floor(R()*4)];
    lathe(x+(X-x)*t+.17*(R()-.5),z+t,[[.046,rad],[.72*h,rad*.88,c],[h,rad*.51,c],[h+.013,0,0xa09e8d]],6)
   }
   if(side===1||z%4===0)cluster(x+.43*side,z+.35,.25+R()*.37,false)
  }
  if(z%2===0)cluster(l-1.67-R()*1.82,z,.59+.45*R(),false);
  if(z%3===1||z%3===-1){
   const x=b+.39*R(),rad=.32+R()*.34;
   lathe(x,z+.42,[[.046,rad],[.42*rad,.95*rad,0x555247],[.71*rad,.65*rad,0x888470],[.77*rad,0,0xada68c]],7);
   cluster(x+.29,z,.52+R()*.15,false)
  }
  if(z%3===0&&z<26)cluster(-62.9-R()*1.28,z,.73+R()*.35,false);
  if(z%8===0)cluster(l-(z===-8?4.49:2.46),z,.88+.35*R());
  if(z<26&&z%9===0)cluster(-62.91,z,1.04+R()*.29);
 }
 // Bowed timber seats with a narrow stack of stone courses underneath.
 for(const z of [-16,-8,10,19,45,63,75]){
  const east=z<24,x=east?-61.73:center(z)-2.4,sg=east?1:-1;
  const pt=(i,h,u)=>[x+sg*(u+.27*(1-cos(i*.155))),h,z+i*.29];
  for(let i=-6;i<6;i++){
   for(let k=0;k<3;k++)beam(pt(i,.133+k*.09,-.25),pt(i+1,.133+k*.09,-.25),.098,0x655f54);
   for(let k=-3;k<=3;k++)beam(pt(i,.462,k*.083),pt(i+1,.462,k*.083),.072,k%2?0xc38a54:0xb87e4c);
   if(i%3===0)box(...pt(i,.243,0),.49,.4,.115,0x4b4236)
  }
  solid(x+.04*sg,z,.75,3.59)
 }
}
