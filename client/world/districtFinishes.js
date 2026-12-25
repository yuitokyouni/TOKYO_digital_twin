import {bendHall} from './hibiyaMesh.js';
import {canvasTexture} from '../render/texture.js';
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const {PI}=Math;
export function districtFinishes(scene,block,partial=false){
 const {box,panel,beam,quad,finish}=facadeTools(scene,block,'二重橋前〈丸の内〉駅　地下通路',0,0,0,bendHall);
 // Textures belong to this visit. CPU capture recycles the source canvases.
 const light=new T.MeshBasicMaterial({vertexColors:true});
 function inked(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),r=(x,y,a,b,k)=>{g.fillStyle=k;g.fillRect(x,y,a,b)};
  const text=(s,x,y,size,max,c='#20303a',align='left')=>{
   g.font='600 '+size+'px Arial, "Yu Gothic", sans-serif';
   g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,max)
  };
  paint(g,r,text);
  const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return new T.MeshBasicMaterial({vertexColors:true,map})
 }
 let seed=108;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paving=inked(768,768,(g,r)=>{
  r(0,0,768,768,'#535456');
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   const n=165+Math.floor(16*R());
   r(i*64+1,j*64+1,63.4,63.4,'rgb('+n+','+n+','+(n-3)+')');
   r(i*64+1,j*64+1,63,1,'#fbfaf561')
  }
  for(let i=0;i<39000;i++)r(R()*768,R()*768,1.4,1.6,i%2?'#1a25321d':'#fffefa28');
  for(const x of [111,657]){
   const t=g.createLinearGradient(x-97,0,x+97,0);
   t.addColorStop(0,'#ffffff00');t.addColorStop(.5,'#fffcf859');t.addColorStop(1,'#ffffff00');
   r(x-97,0,194,768,t)
  }
 });
 const wall=inked(960,640,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,640);
  ['#454443','#989591','#b7b4b0','#aaa8a6','#908d8b','#494848'].forEach((c,i)=>t.addColorStop(i*.2,c));r(0,0,960,640,t);
  for(let i=0;i<48;i++){
   const x=20*i;
   r(x,0,1.5,640,'#3635318c');r(x+2,0,1.6,640,'#eeeae866');
   for(let y=-210+R()*210;y<640;){
    const d=96+R()*120;
    r(x,y,20,d,R()>.5?'#372e2412':'#ffffff0d');r(x,y,20,1.1,'#23232180');y+=d
   }
  }
  for(let i=0;i<34000;i++)r(R()*960,R()*640,.95,1+R()*7,'#82786d26')
 });
 const glazing=partial?null:inked(640,640,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,640);
  ['#333c40','#8caba8','#107888','#2c8e9b','#a3cbd0','#838887'].forEach((c,i)=>t.addColorStop(i*.2,c));
  r(0,0,640,640,t);r(0,151,640,13,'#ffe898ad');r(0,173,640,6,'#fff1bda3');
  for(let j=0;j<8;j++){
   r(j*80,0,4,640,'#211e1c');r(j*80+4,0,2,640,'#788381');
   r(j*80+6,0,10,640,'#e9fff617')
  }
 });
 const oak=partial?null:inked(512,256,(g,r)=>{
  r(0,0,512,256,'#ad8565');
  for(let i=0;i<900;i++)r(R()*512,R()*256,12+R()*80,1,i%2?'#533f3126':'#ffefe31c')
 });
 const tactile=inked(128,128,(g,r)=>{
  r(0,0,128,128,'#bc8730');r(1,1,126,126,'#eeb339');
  for(let i=0;i<4;i++){
   const x=9+i*31;r(x+2,10,14,111,'#9e6c24');r(x,8,13,111,'#ffd65f');r(x+2,8,4,111,'#ffe685')
  }
 });
 const dots=inked(128,128,(g,r)=>{
  r(0,0,128,128,'#eabb41');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   for(let k of [2,0]){g.fillStyle=k?'#965d21':'#ffde6c';g.beginPath();g.arc(14+25*i+k,14+25*j+k,7,0,2*PI);g.fill()}
  }
 });
 function horizontal(x,y,z,w,d,c,m=light,u=1,v=1,down=false){
  const p=w/2,q=down?-d/2:d/2;
  quad([x-p,y,z+q],[x+p,y,z+q],[x+p,y,z-q],[x-p,y,z-q],c,m,u,v)
 }
 return {box,panel,beam,quad,finish,light,inked,paving,wall,glazing,oak,tactile,dots,horizontal,block}
}
