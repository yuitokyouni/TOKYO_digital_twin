// 日本生命丸の内ガーデンタワー。南は和田倉濠、東は日比谷通り。
// https://www.nikken.jp/ja/news/press_release/fjr5te00000017oj-att/HP150630.pdf
// https://www.city.chiyoda.lg.jp/documents/4204/manual_1_1.pdf#page=29
import {frontage,ashlar,curtain,entry,nameplate,shrubs,metal,white} from './streetBays.js';

export function gardenTower(scene,block,b){
 const k=frontage(scene,block,'日本生命丸の内ガーデンタワー',-310.53,-258.33,.02034);
 const w=65.18,d=36.73,h=b.h,rim=0x939ea2,porcelain=0xd0d4cf;
 const stone=ashlar(),office=curtain('blue'),hall=curtain('hall');
 const sign=nameplate('日本生命丸の内ガーデンタワー','NISSAY MARUNOUCHI GARDEN TOWER','#21302e');
 const base=14.1,cap=99.1,step=(cap-base)/20;
 k.box(w/2,base/2,-d/2,w-3.3,base,d-3.3,0x222b2b);
 k.box(w/2,(base+cap)/2,-d/2,w-1.41,cap-base,d-1.41,0x54616b);
 k.box(w/2,(cap+h)/2,-d/2,w-2.36,h-cap,d-2.36,0x313e45);
 // Horizontal shelves wrap the corner. The return projects a little less
 // than the long garden front; each floor has a dark recessed drip edge.
 for(let j=0;j<=20;j++){
  const y=base+step*j;
  k.box(w/2,y-.27,-d/2,w+.19,j?.19:.65,d+.86,0x52616a);
  k.box(w/2,y,-d/2,w+.29,j?.31:1.05,d+1.05,porcelain);
  k.box(w/2,y+.183,-d/2,w+.37,.079,d+1.13,0xe3e5e1)
 }
 for(const f of k.sides(0,0,w,d)){
  const {box,panel,w:span,side}=f;
  const bays=side%2?4:7,pitch=(span-1.62)/bays,glassWidth=span-1.23;
  const officeHeight=cap-base;
  panel(0,base+officeHeight/2,-.61,glassWidth,officeHeight,white,office,bays*6/8,5);
  for(let j=0;j<=bays*2;j++){
   const u=pitch*(j-bays)/2;
   // Vertical brise-soleil continue past the uppermost windows.
   box(u,cap+(h-cap)/2,-.51,.39,h-cap,1.42,rim);
   box(u,cap+(h-cap)/2,.228,.24,h-cap,.094,porcelain);
   box(u,base+officeHeight/2,-.42,.31,officeHeight,.71,0xbac5c3);
   if(j%2===1)box(u,base+officeHeight/2,-.11,.146,officeHeight,.38,0xe0ded7)
  }
  // Dark blades between the light crown posts.
  for(let j=0;j<bays*2;j++)for(let n=1;n<=6;n++)
   box((j-bays+n/7)*pitch/2,cap+(h-cap)/2,-1.07,.113,h-cap,.28,0x51585b);
  for(let j=0;j<=bays;j++){
   const x=(j-bays/2)*pitch;
   for(const s of [-1,1]){
    const u=x+s*.42;
    box(u,base/2,-.53,.53,base,1.43,white,stone,4.92,4.58);
    box(u,.54,-.52,.56,1.07,1.49,0x9c9f9c);
    box(u,base+officeHeight/2,-.18,.236,officeHeight,.45,porcelain);
    panel(u,base/2,.19,.025,base,rim)
   }
  }
  for(let j=0;j<bays;j++){
   const x=(j-(bays-1)/2)*pitch,door=(side===1&&j===1)||(side===0&&j===3);
   panel(x,2.57,-1.54,pitch,5.1,white,hall,.73,1,(j%3)*.29);
   panel(x,9.49,-1.54,pitch,8.82,0xd6e2dc,office,.75,.5);
   for(let l=-3;l<=3;l++){
    const u=x+l*pitch/6;
    box(u,6.81,-1.463,.102,13.62,.182,metal);
    panel(u,6.81,-1.37,.028,13.62,0xbec7be)
   }
   for(let y of [3.56,5.11,9.5]){
    box(x,y,-1.4,pitch,.16,.43,metal);
    box(x,y+.091,-1.366,pitch,.049,.56,rim)
   }
   box(x,13.4,-.67,pitch,.19,2.19,0x414843);
   for(let s of [-1,0,1])box(x+s*2.31,13.277,-.31,.44,.085,.37,0xffefcb);
   if(door){
    entry(f,x,-1.28,pitch-2.34,sign,0xb5b6aa);
    box(x,4.63,.046,pitch-.54,.197,3.37,0x637679);
    box(x,4.739,.076,pitch-.52,.036,3.46,0xb9cccc);
    for(let s of [-1,1])f.beam([x+s*2.65,6.31,-1.14],[x+s*2.65,4.69,1.47],.059,metal)
   }else if(side!==2)shrubs(f,x,-.617,pitch-1.95)
  }
 }
 k.box(w/2,h-.258,-d/2,w+.39,.516,d+.58,porcelain);
 k.finish()
}
