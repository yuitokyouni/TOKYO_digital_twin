// Westbound view from Hibiya-dori, matched to the November 2026 street
// image. Geometry is inferred. Keep all placement in the local metric grid.
import {facadeTools,surface} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const {PI,sin,cos}=Math,iron=0x3b464f,edge=0x8d99a0,white=0xffffff;
export const gantry={x:-292.52,z:-385.48,span:27.8};
export const eitaiAxis=x=>-386.2+(x+390.8)*1.4/156;
const pairs=[
 [['赤羽橋','Akabanebashi'],['祝田橋','Iwaidabashi']],
 [['飯田橋','Iidabashi'],['九段下','Kudanshita']]
];
function destinations(i){
 return surface('eitai-directions-'+i,1024,240,(g,w,h,r)=>{
  r(0,0,w,h,'#164d9c');r(0,0,w,4,'#5184bd');g.fillStyle='#f6f7ee';
  g.textAlign='center';
  const x=i?910:114,y=116;
  g.beginPath();
  for(let n=0;n<6;n++){
   const a=n*PI/3;g[n?'lineTo':'moveTo'](x+96*cos(a),y+68*sin(a))
  }
  g.closePath();g.lineWidth=6;g.strokeStyle='#f6f7ee';g.stroke();
  g.font='bold 77px Arial,sans-serif';g.fillText('301',x,y+27);
  for(const [j,[jp,en]] of pairs[i].entries()){
   const x=(i?219:414)+j*391;
   g.font='bold 105px sans-serif';g.fillText(jp,x,119,371);
   g.font='57px Arial,sans-serif';g.fillText(en,x,196,363)
  }
 })
}
function turn(i,road=false){
 const m=surface('eitai-arrow-'+i+'-'+road,256,256,(g,w,h,r)=>{
  if(!road){r(0,0,w,h,'#164e9e');r(0,0,w,3,'#6291c6')}
  g.save();
  if(i){g.translate(w,0);g.scale(-1,1)}
  g.fillStyle=road?'#dadbda':'#faf9ee';g.beginPath();
  g.moveTo(190,218);g.lineTo(156,218);g.lineTo(156,134);
  g.quadraticCurveTo(156,97,112,97);g.lineTo(90,97);g.lineTo(90,134);
  g.lineTo(20,80);g.lineTo(90,26);g.lineTo(90,63);g.lineTo(113,63);
  g.quadraticCurveTo(190,63,190,134);g.closePath();g.fill();g.restore()
 });
 if(road)m.alphaTest=.45;
 return m
}
function overhead(scene,block){
 // Facing east, the westbound lanes occupy the left half of the span.
 const {x,z,span}=gantry;
 const {box,panel,solid,finish}=facadeTools(scene,block,'永代通り 大手門方面の案内',x,z,PI/2);
 for(const s of [-1,1]){
  const p=s*span/2;
  box(p,3.33,0,.38,6.56,.39,iron);solid(p,0,.49,.49);
  box(p,.43,0,.49,.58,.49,0x596063);
  box(p,5.97,0,.419,1.54,.429,0xbcc6c9);
  box(p,6.9,0,.474,.21,.492,iron)
 }
 box(0,6.78,0,span+.46,.435,.49,iron);
 for(const dy of [-.216,.216])box(0,6.78+dy,0,span+.6,.049,.58,0x4c5b64);
 for(let i=-6;i<=6;i++)box(i*2.07,6.78,0,.055,.48,.55,0x28323b);
 function plate(u,y,w,h,mat){
  const s=mat?1:-1;
  box(u,y,.345*s,w,h,.096,0x657280);
  if(mat)panel(u,y,.399,w,h,0,white,mat);
  for(let j of [-1,1]){
   box(u,y+j*h*.31,.25*s,w-.05,.063,.116,iron);
   box(u+j*w*.33,y,.258*s,.08,h,.11,iron)
  }
 }
 for(let i=0;i<2;i++){
  const d=-9.7+i*6.32;
  plate(d,7.71,5.29,1.22,destinations(i));
  plate(-d,7.71,5.29,1.22,null);
  for(let j of [-1,1]){
   const u=d+j*1.58;
   plate(u,6.12,1.61,1.58,turn(i));
   plate(-u,6.12,1.61,1.58,null);
   box(u,6.79,.146,.117,1.86,.215,iron);
   box(u,7.132,.248,.15,.62,.15,iron);
   box(-u,7.132,-.248,.15,.62,.15,iron);
   box(-u,6.79,-.146,.117,1.86,.215,iron)
  }
 }
 finish()
}

function lanePaint(scene,block){
 const {quad,finish}=facadeTools(scene,block,'永代通り 車線',0,0,0);
 // At grade, with the same fall as the existing road. U points north.
 function paint(x,t,w,l,c,m){
  const a=x-l/2,b=x+l/2,y=.035;
  quad([b,y,eitaiAxis(b)+t+w/2],[b,y,eitaiAxis(b)+t-w/2],
       [a,y,eitaiAxis(a)+t-w/2],[a,y,eitaiAxis(a)+t+w/2],c,m)
 }
 for(let i=1;i<4;i++)for(const s of [-1,1]){
  for(let j=0;j<14;j++)paint(-251-9*j,3.16*i*s,.122,4.65,0xe1e5e6);
  paint(-366.22,3.16*i*s,.127,13.56,0xe1e5e6)
 }
 for(let s of [-1,1])paint(-311.95,s*.115,.105,122.1,0xd29444);
 for(let j=0;j<4;j++){
  for(const x of [-312.8,-344.8,-365.9])paint(x,1.58+j*3.16,1.44,4.43,white,turn(j<2?1:0,true))
 }
 const num=surface('eitai-speed',192,320,(g,w,h,r)=>{
  g.fillStyle='#d99147';g.font='bold 241px Arial,sans-serif';g.textAlign='center';g.fillText('50',96,238,176)
 });
 num.alphaTest=.4;
 paint(-269,1.61,1.64,7.85,white,num);
 finish()
}
function planting(scene,block){
 const {quad,box,panel,solid,finish}=facadeTools(scene,block,'永代通りの緑道',0,0,0);
 const green=leaves(surface),shadow=shadows(surface);
 function hedge(x,z,length,fence=false){
  const w=length/2;
  box(x,.218,z,length,.17,1.08,0x666559);
  box(x,.47,z,length-.14,.45,.85,0x314729);
  solid(x,z,length,1.06);
  quad([x-w-.2,.155,z+1.32],[x+w+.2,.155,z+1.32],[x+w+.2,.155,z-1.32],[x-w-.2,.155,z-1.32],white,shadow,2,1);
  for(let i=-w+.28;i<w;i+=.375){
   for(const s of [-1,1]){
    const t=2.42*i+x;
    panel(x+i,.62+.046*sin(t),z+s*.335,1.21,.896,t, s>0?0xacc59c:0xc7ce9d,green,.49,.49,.005,.504)
   }
  }
  if(fence){
   for(const y of [.461,.84])box(x,y,z-.565,length,.038,.038,0x53594a);
   for(let i=-w;i<=w;i+=length/5)box(x+i,.503,z-.565,.053,.728,.053,0x464e42)
  }
 }
 for(let x of [-260.66,-274.9,-288.32,-305.9,-319.5,-336.8,-350.61,-366.1]){
  hedge(x,-371.41+(x+254)*.0053,x===-288.32?5.6:8.67,true)
 }
 for(let x of [-258,-270.2,-283.5,-301,-314,-331,-348,-367]){
  hedge(x,-366.7,5.83);
  for(let s of [-1,1]){
   box(x+s*3.43,.36,-366.7,.71,.75,.71,0xb4b4a7);solid(x+s*3.43,-366.7,.71,.71);
   box(x+s*3.43,.747,-366.7,.74,.043,.74,edge)
  }
 }
 for(let x of [-259,-273,-305,-335,-348])hedge(x,-399.19+(x+272)*.0057,5.91);
 // Backlit wayfinding pylon by the southern row, next to the pedestrian path.
 const directory=surface('eitai-directory',180,576,(g,w,h,r)=>{
  r(0,0,w,h,'#173648');r(0,0,w,74,'#245641');r(8,84,164,187,'#e8e9d9');
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)r(16+k*53,95+43*j,44,35,j===2&&k===1?'#d85b48':'#b4c6bb');
  g.textAlign='center';g.fillStyle='#fff';g.font='bold 32px sans-serif';g.fillText('丸の内',90,54);
  g.font='25px sans-serif';g.fillText('↑ 大手門',90,327);g.fillText('↓ 東京駅',90,394);
  for(let j=0;j<4;j++)r(17,444+21*j,142-j*9,5,'#82afbf')
 });
 box(-263.32,1.36,-365.07,.23,2.68,.83,iron);
 panel(-263.195,1.36,-365.07,.762,2.52,PI/2,white,directory);solid(-263.32,-365.07,.23,.83)
 finish()
}
export function eitai(scene,block){
 overhead(scene,block);lanePaint(scene,block);planting(scene,block)
}
