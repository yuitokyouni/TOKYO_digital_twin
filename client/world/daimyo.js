// PLATEAU LOD2 is retained. The long western TOKIA wall underneath its
// external fins has a different setback at the south. Do not move the lot.
// https://office.mec.co.jp/storage/buildings/011417/exterior/011417_exterior_01_org_a.jpg
// https://office.mec.co.jp/storage/buildings/011418/exterior/011418_exterior_01_org_a.jpg
import {surface,facadeTools} from './marunouchi.js';
import {tokyoRail} from './tokia.js';

export function officeSkin(name){
 return surface('daimyo-'+name,768,768,(g,w,h,r,R)=>{
  const rib=name==='terracotta',curved=name==='bay';
  for(let j=0;j<6;j++){
   const y=j*128,t=g.createLinearGradient(0,y,0,y+128);
   const colors=rib?['#202630','#354550','#64747d','#38444b','#242730']:
    curved?['#1f3037','#306474','#508da1','#266173','#1b343a']:
    ['#142932','#1f3e50','#336179','#2f5969','#11222d'];
   colors.forEach((c,i)=>t.addColorStop([0,.11,.74,.89,1][i],c));
   r(0,y,w,128,t);
   for(let i=0;i<6;i++){
    const x=i*128;
    r(x,y,128,128,R()<.48?'#c5ddea19':'#10273915');
    if(R()<.29){
     const end=R()*71+17;r(x+3,y+6,121,end,'#f4f1e649');
     for(let b=10;b<end;b+=3.5)r(x+3,y+b,122,1,'#3b4d582e')
    }
    for(let a of [0,64]){
     r(x+a,y,4,128,'#172730');r(x+a+4,y,1,128,'#a9bfc6')
    }
    if(R()<.67)r(x+17,y+91,82,1.8,'#fff4c483')
   }
   r(0,y,w,6,'#181f24');r(0,y+6,w,2.8,'#92a5ae');
   r(0,y+103,w,19,rib?'#313734':'#10243582');
   if(curved){r(0,y+107,w,9,'#aec0c2');r(0,y+114,w,2,'#f0e7d3')}
  }
  if(rib){
   for(let k=0;k<6;k++){
    const x=128*k;
    r(x,0,39,h,'#442a20');r(x,0,25,h,'#a27561');r(x,0,5,h,'#e5d0ac');
    r(x+24,0,6,h,'#684336');
    for(let y=0;y<h;y+=16){r(x+4,y,22,1,'#533626');r(x,y+3,22,1,'#ce8c69')}
    for(let y=0;y<h;y+=128){r(x,y+109,125,7,'#867261');r(x,y+109,128,3,'#ddd3c7')}
   }
  }
 })
}
export function tokiaFins(scene,block){
 tokyoRail(scene,block);
 const {box,finish}=facadeTools(scene,block,'東京ビル 西側ファサード',96.84,251.49,-.01524);
 const steel=0xe7e9df,shade=0x8899a0;
 // Looking east from Daimyo-koji. A recess with horizontal grilles
 // separates a shorter northern bank of fins from the taller southern one.
 for(const [low,high,count,top] of [[15.6,55.9,15,142.4],[65.4,89.1,10,165.6]]){
  for(let j=0;j<count;j++){
   const v=low+(high-low)*j/(count-1),h=top-19.5;
   box(-.49,19.5+h/2,v,.96,h,.286,shade);
   box(-.97,19.5+h/2,v,.286,h,.61,steel);
   box(-1.119,19.5+h/2,v,.04,h,.33,0xfcfdf6);
  }
  box(-.28,top-2.29,(low+high)/2,.52,.35,high-low,0xd3e0dd)
 }
 for(let i=0;i<23;i++){
  const y=23.4+i*4.13;
  box(-.29,y,60.65,.59,1.28,9.5,0x29383e);
  box(-.79,y+.71,60.65,.86,.35,9.5,0x9fadb2)
 }
 box(-1.19,120,60.65,2.5,1.48,11,steel);
 box(-.76,19.71,52,1.72,.63,76,0xb8c8ca);
 finish()
}

// MUFG broke ground 2026-04-01, with completion planned for 2030.
// Portray the closed worksite with indicative hoardings on the source rings.
// No attempt to infer foundation depth, tower crane count or progress.
// https://www.bk.mufg.jp/news/news2026/pdf/news0401_2.pdf
export function worksite(scene,block,b){
 const {quad,finish}=facadeTools(scene,block,'丸の内二丁目・建替工事',0,0,0);
 const fence=surface('construction-fence',768,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#c2c8c8','#e1e7e9','#c7d1d6','#a7b0b1'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let i=0;i<6;i++){
   const u=i*128;
   r(u,0,3,h,'#7e8c91');r(u+3,0,4,h,'#e6efec');
  }
  r(0,0,w,12,'#57646b');r(0,10,w,5,'#c5cbca');r(0,462,w,50,'#637782');
  r(0,442,w,11,'#47687a');r(0,474,w,38,'#505d63')
 });
 const board=surface('construction-caption',896,192,(g,w,h,r)=>{
  r(0,0,w,h,'#f6f6f4');r(0,0,12,h,'#a7282b');r(14,0,5,h,'#d6353d');
  g.fillStyle='#2e3436';g.textAlign='center';g.font='600 66px sans-serif';
  g.fillText('MUFG 本館 新築工事',446,94,790);
  g.font='500 34px sans-serif';g.fillText('丸の内二丁目',446,157,760)
 });
 b.p.forEach(([x,z],i)=>{
  const [u,v]=b.p[(i+1)%b.p.length],d=Math.hypot(u-x,v-z);
  const at=(t,y,p=0)=>[x+(u-x)*t+p*(v-z)/d,y,z+(v-z)*t-p*(u-x)/d];
  quad(at(1,0),at(0,0),at(0,3.29),at(1,3.29),0xffffff,fence,Math.max(1,Math.round(d/5)),1);
  if(d>24){
   const a=.5-1.67/d,c=1-a;
   quad(at(c,1.34,.017),at(a,1.34,.017),at(a,2.07,.017),at(c,2.07,.017),0xffffff,board)
  }
 });
 finish()
}
