// 1-6-1, the buff-coloured Centre Building, west of Shin-Marunouchi Centre.
// https://www.chuo-nittochi.co.jp/business/rent/office/C101.html
// PLATEAU roof lines: 21.5m on Eitai-dori, 75.9m on the main block.
// The reveal depths and door positions are estimates, not surveyed entrances.
import {surface} from './marunouchi.js';
import {frontage,curtain,entry,nameplate,shrubs,white,metal} from './streetBays.js';

function buff(){
 return surface('marunouchi-center-buff',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#887157');
  for(let j=0;j<24;j++)for(let i=0;i<9;i++){
   const x=i*w/9,y=j*h/24,t=Math.round(R()*15);
   r(x+.76,y+.94,w/9-.9,h/24-1,'rgb('+(184+t)+','+(154+t)+','+(116+t)+')');
   r(x+1,y+1,w/9-2,.96,'#ffe4be77')
  }
  for(let i=0;i<7200;i++)r(R()*w,R()*h,1.35,1.35,i%2?'#623d252a':'#fff1c42b')
 },true)
}

export function maruCenter(scene,block,b){
 const k=frontage(scene,block,'丸の内センタービルディング',29.55,-254.76,-.0217);
 const tile=buff(),slate=curtain('slate'),lobby=curtain('hall');
 const sign=nameplate('丸の内センタービルディング','MARUNOUCHI CENTER BUILDING','#463a31');
 function wing(x,z,w,d,h,count,small){
  const lintel=5.24,pitch=(h-lintel)/count;
  k.box(x+w/2,h/2,z-d/2,w-1.94,h,d-1.94,0x494037);
  k.box(x+w/2,h-.31,z-d/2,w,.62,d,white,tile,3.62,2.74);
  for(const f of k.sides(x,z,w,d)){
   const {w:span,side,panel,box}=f;
   if((!small&&side===2)||(small&&side===0)){
    // The annex joins only part of the north elevation.
    box(0,lintel/2,-.51,span-.02,lintel,.88,white,tile,3.6,2.75)
   }
   const n=small?(side%2?6:8):(side%2?21:9),step=span/n;
   const pier=small?1.09:1.035;
   const a=small?.72:.43,seat=h-lintel;
   panel(0,lintel+seat*.5,-a,span,seat,white,slate,n/8,count/4);
   // Wide spandrels. Each sill protrudes beyond the glass but stops short
   // of the face of the piers. Ground-floor piers carry the same centres.
   for(let j=0;j<count;j++){
    const y=lintel+j*pitch,band=small?1.46:1.42;
    box(0,y+.07,-a*.55,span,band,a,white,tile,3.58,2.88);
    box(0,y+.09+band/2,-a*.43,span+.02,.104,a+.09,0x72614e);
    box(0,y-band/2,-a*.57,span,.124,a-.048,0x594532);
    if(small){
     box(0,y-.27,-.04,span+.04,.09,.18,0xae987c);
     box(0,y-.45,-.04,span+.04,.055,.18,0xa08969)
    }
   }
   for(let i=0;i<=n;i++){
    const edge=i===0||i===n;
    const u=edge?Math.sign(i-n/2)*(span/2-pier*.452):step*(i-n/2);
    // End posts wrap the corner; inset strips pick up shadow at an angle.
    const width=pier*(edge?.905:1);
    box(u,h/2,-.39,width,h,.91,white,tile,3.58,2.88);
    for(const t of [-1,1])box(u+t*(width*.5-.073),h/2,.073,.068,h,.071,0xcdaf87);
    box(u,.54,-.305,width+.037,1.08,.766,0x746350);
    if(!edge)panel(u,h/2,.07,.019,h,0x9a8266);
    if(i<n){
     const v=step*(i+.5-n/2);
     if(small)box(v,lintel+seat*.5,-a+.023,.079,seat,.112,metal);
     panel(v,2.48,-.85,step+.01,4.96,white,lobby,.37,1,(i%3)*.36);
     for(let l=-1;l<=1;l++)box(v+l*step*.265,2.45,-.785,.066,4.9,.083,metal);
     box(v,3.24,-.78,step,.1,.142,0x767063);
     box(v,.289,-.72,step,.56,.34,0x464441);
     box(v,4.55,-.55,.51,.045,.31,0xffebbf)
    }
   }
   // The long west face has a sheltered door and a shallow stone portal.
   if((!small&&(side===3||side===0))||(small&&(side===3||side===2))){
    const u=(small?-.5:side===3?2:0)*step;
    entry(f,u,-.7,step-pier-.045,sign,0xa69479);
    if(!small){
     box(u,4.79,.38,step*3.14,.29,1.92,0x6c5945);
     box(u,4.96,.32,step*3.18,.12,2.11,0xc6b390);
     box(u,4.39,.111,step*1.76,.72,.18,metal);
     panel(u,4.39,.21,step*1.76,.72,white,sign);
     for(const t of [-1,1])shrubs(f,u+step*t*3,-.427,step-1.32)
    }
   }
  }
 }
 wing(0,0,31.36,72.5,75.9,17,false);
 wing(5.7,-72.46,36.05,27.38,21.5,4,true);
 // East stair and return follow the two small offsets on the OAZO side.
 k.box(34.68,10.73,-61.29,6.95,21.46,22.41,white,tile,3.58,2.88);
 k.box(37.97,10.73,-52.46,7.68,21.46,5.24,white,tile,3.58,2.88);
 for(const x of [34,36.1,38.2,40.3])k.panel(x,10.57,-49.826,1.13,17.27,0,white,slate,.15,1);
 k.box(23,79.98,-38,15.85,8.3,38.41,white,tile,3.58,2.88);
 k.box(21.3,85.08,-38,12,2.44,22.1,0x69675e);
 for(let y=77;y<83.4;y+=.57)k.box(30.93,y,-38,.14,.22,36.4,metal);
 k.finish()
}
