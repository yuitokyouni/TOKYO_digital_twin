// Tokyo Kotsu Kaikan, its north garage and the crossing under the former KK.
// The PLATEAU outline/height are retained. Curve, garage depth, deck and
// adjoining Ginza buildings are visual approximations, not a survey.
// https://www.kotsukaikan.co.jp/data/access/map_car_marunouchi.pdf (entrance photo)
// https://www.kotsukaikan.co.jp/faq/26040/ (garage faces SusHi Tech Square)
// https://www.tokyo-kousoku.jp/expressway/ (no traffic on top of this span)
import * as T from '../lib/three.js';
import {facadeTools,surface,glass,masonry,plain} from './marunouchi.js';
import {eastContext,kkAxis} from './yurakuchoLayout.js';
const {PI,sin,cos,hypot,round,max}=Math;
const white=0xffffff,aluminium=0xbec3c2,slate=0x394348,ivory=0xebebdf;
const v=([x,z],y)=>[x,y,z];
function facade({quad},a,b,lo,hi,c,m=plain,u=1,repeats=1,offset=0){
 quad(v(b,lo),v(a,lo),v(a,hi),v(b,hi),c,m,u,repeats,offset)
}
function slab({quad},p,h,color,under=false){
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
  const start=v(p[a],h);
  quad(start,v(p[under?b:c],h),v(p[under?c:b],h),start,color)
 }
}
function sides(p,draw){
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  draw(a,b,hypot(b[0]-a[0],b[1]-a[1]),i)
 }
}
function placard(id,text,bg,ink='#fff',w=640){
 return surface('yuraku-'+id,w,144,(g,w,h,r)=>{
  r(0,0,w,h,bg);r(3,3,w-6,h-6,'#ffffff46');r(6,6,w-12,h-12,bg);
  g.fillStyle=ink;g.textBaseline='middle';g.textAlign='center';g.font='bold 100px sans-serif';
  g.fillText(text,w/2,76,w-29)
 })
}
function ribbons(){
 return surface('kotsu-floors',768,512,(g,w,h,r,rand)=>{
  for(let j=0;j<4;j++){
   const y=j*128;
   r(0,y,w,128,'#e1e1d9');
   for(let i=0;i<12;i++){
    const x=i*64,shade=rand()>.4;
    r(x,y,63,81,'#596b71');r(x+2,y+3,58,75,shade?'#738890':'#a3aeb1');
    for(let k=0;k<12;k++)r(x+2,y+4+k*6,57,2,'#e6e7da55');
    r(x+4,y+2,57,9,'#16263050');r(x+4,y+44,57,1,'#fffcec89');
    r(x+61,y,3,128,'#c3c4bd')
   }
   r(0,y+79,w,3,'#a5a9a9');r(0,y+84,w,2,'#f8f7eb');r(0,y+118,w,8,'#d5d6d2');r(0,y+126,w,2,'#a9aaab')
  }
 })
}
// Six different display bays, with their own glazing, light and panel detail.
// They imply street activity without assigning tenants to the approximate lots.
function displays(){
 return surface('yuraku-displays',1536,256,(g,w,h,r,R)=>{
  for(let n=0;n<6;n++){
   const x=n*256,warm=n%2;
   const t=g.createLinearGradient(x,0,x+28,h);
   for(const [offset,c] of [[0,'#252c2f'],[.3,warm?'#af8762':'#758688'],[1,'#1d2a30']])t.addColorStop(offset,c);
   r(x,0,256,h,t);
   for(let j=0;j<3;j++)r(x+30+j*82,31+j%2*8,28,3,warm?'#fff0ba':'#e2eef2');
   if(n===0||n===3){
    r(x+12,57,232,161,warm?'#6c5241':'#313637');
    for(let i=0;i<6;i++){
     for(let k=0;k<18;k++){
      const hue=['#7e9191','#ad6949','#dcc792','#6a594c','#b7b9a3','#666c65'][R()*6|0];
      const ht=9+R()*10;
      r(x+17+k*12.5,78+i*25-ht,6+R()*5,ht,hue)
     }
     r(x+14,78+i*25,228,4,'#392e2a')
    }
   }else if(n===1||n===4){
    for(const [i,c] of [[0,'#b5563b'],[1,'#476759'],[2,'#997842']]){
     r(x+13+80*i,62,69,116,'#322e2c');
     r(x+16+80*i,65,63,110,'#f2ead5');
     r(x+22+80*i,72,51,69,c);r(x+22+80*i,148,39,5,'#626462');
     for(let k=0;k<3;k++)r(x+22+80*i,158+k*3,42,1,'#626462')
    }
    r(x+12,190,232,43,warm?'#674939':'#607677')
   }else{
    for(let j=0;j<4;j++){
     r(x+10+j*61,44,53,188,warm?'#422e29':'#24323b');
     for(let k=0;k<10;k++)r(x+13+j*61,48+k*10,46,1,'#ececec48')
    }
    r(x+119,125,4,35,'#ded8c4');r(x+133,125,4,35,'#ded8c4')
   }
   r(x,183,256,13,'#d9e4e52a');r(x,192,256,2,'#d9e4e552');
   for(let j=0;j<4;j++){
    r(x+j*64,0,61,256,R()>.4?'#accbd117':'#21343b2f');
    r(x+j*64,0,4,256,'#242d32');r(x+4+j*64,0,1,256,'#a3aaab')
   }
   r(x,0,256,16,'#1c2223b5');r(x,235,256,22,'#2c3638')
  }
 })
}
function garage(t){
 const {box,panel,beam,quad}=t;
 // Recess the dark portal behind the sidewalk. No public driving route
 // into the basement and no live occupancy indication.
 box(196.7,1.97,665.5,10,4,.3,0x172126);
 box(196.7,3.54,662.1,10,.29,7,0x515859);
 const depth=surface('yuraku-ramp',768,256,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [y,c] of [[0,'#111a1c'],[.35,'#3f4848'],[.84,'#111719'],[1,'#2d3130']])t.addColorStop(y,c);
  r(0,0,w,h,t);
  for(let j=0;j<6;j++){
   const k=.72**j;
   for(const sign of [-1,1]){
    const x=w/2*(1+sign*k);
    r(x-25*k,201-175*k,50*k,189*k,'#363d3e');
    r(x-25*k,201-52*k,50*k,17*k,'#ac8439');
    r(w/2+sign*k*221-43*k,193-155*k,86*k,6*k,'#e7f0da')
   }
  }
 });
 panel(196.7,1.76,665.27,8.78,3.46,PI,white,depth);
 for(const x of [192.26,201.15]){
  box(x,1.96,661.99,.45,3.9,7,0x797d7b);
  for(const y of [.74,.95])box(x,y,662,.49,.14,6.98,y>.8?0xd99327:0xe6e2ce);
  box(x,1.99,658.33,.56,4,.55,0xa39c8b,masonry(),2,3);
 }
 for(const x of [194.6,198.9]){
  box(x,3.32,660.4,2.1,.11,.18,0xfff7d1);
  box(x,3.28,663.5,1.8,.08,.18,0xffe3aa)
 }
 for(const z of [659.8,662.6,664.1])beam([192.5,3.32,z],[200.9,3.32,z],.12,0x363f42);
 // A recessed slate apron and down-ramp disappearing into shadow.
 quad([192.5,.145,665.45],[200.92,.145,665.45],[200.92,.152,657.34],[192.5,.152,657.34],0x444946);
 box(196.73,.235,661.84,.28,.22,6.9,0xc4c0b3);
 box(196.73,.72,659.1,.25,1.1,.25,0xe18e25);box(196.73,.96,659.1,.27,.23,.27,ivory);
 for(let i=0;i<36;i++){
  const x=192.65+i*.23;
  box(x,.153,657.84,.162,.017,.34,0x424647)
 }
 for(const x of [194.55,198.95]){
  box(x,3.42,658.21,4.25,.74,.4,slate);
  panel(x,3.42,657.985,4.11,.65,PI,white,x<196?
   placard('entry','P　東京交通会館　入口','#16644d'):placard('limit','駐車場　高さ制限 2.1m','#424a4b'))
 }
 const pole=192.05;
 t.solid(pole,657.69,.96,.61);
 box(pole,1.01,657.73,.18,1.86,.25,slate);
 for(const y of [2.07,3.15])box(pole,y,658.08,.23,.13,.72,slate);
 box(pole,2.59,657.69,.96,2.06,.61,0x273234);
 panel(pole,3.05,657.36,.89,.92,PI,white,placard('p','P','#14624a','#fff',135));
 panel(pole,2.08,657.36,.89,.85,PI,white,placard('in','入口','#26383a','#fff',219));
 for(const x of [192.2,201.18])for(let i=0;i<7;i++)box(x,1.27+i*.197,658.015,.53,.184,.084,i%2?0x3c3835:0xe6ac38)
}
export function kotsuKaikan(scene,block,{p,h}){
 const t=facadeTools(scene,block,'東京交通会館',0,0,0),{beam,box,panel,finish}=t;
 const north=x=>[x,657.39+(x-164.25)*1.23/39.69];
 const arc=Array.from({length:11},(_,i)=>{
  const a=i*PI/20;
  return [201.15+7.38*sin(a),667.32-8.786*cos(a)]
 });
 const ring=[...p.slice(0,3),north(192.26),...arc,...p.slice(5)];
 const display=displays();
 const glass2=surface('kotsu-ribbon',512,256,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,65,h);
  for(const [y,c] of [[0,'#4a606a'],[.44,'#a7bdc3'],[.7,'#93b1bd'],[1,'#809fa6']])grad.addColorStop(y,c);
  r(0,0,w,h,grad);
  for(let i=0;i<4;i++){
   const x=i*128;r(x,0,126,h,R()<.45?'#e2efec31':'#464e5426');
   r(x,0,5,h,'#586865');r(x+5,0,3,h,'#d3d4ce');r(x+11,0,2,h,'#ffffff34')
  }
  r(0,0,w,17,'#03060432');r(0,172,w,8,'#697572');r(0,173,w,2,'#e9eeef')
 });
 sides(ring,(a,b,L,i)=>{
  const face=(lo,hi,c,m,u=1)=>facade(t,a,b,lo,hi,c,m,u);
  if(i!==3){
   facade(t,a,b,0,3.74,0xd0cabc,display,max(.25,round(L/1.5)/4)/6,1,i>=4&&i<14?(13-i)/24:i/6);
   face(.08,.52,0x777772);
   if(L>3){
    for(let j=0,n=round(L/5.3);j<n;j++){
     const k=j/n;
     box(a[0]+(b[0]-a[0])*k,2,a[1]+(b[1]-a[1])*k,.43,4,.43,0xc2bdb1,masonry(),2,3)
    }
   }
  }
  face(3.74,4.02,slate);face(4.02,5.23,white,masonry(),L/5);
  face(5.23,7.48,white,glass2,max(.25,round(L/1.5)/4));
  face(7.48,8,0xd0d0c9);
  for(const [y,c,w] of [[4.05,aluminium,.15],[5.14,0xb5c4c0,.11],[7.5,aluminium,.15],[7.98,ivory,.1]])beam(v(a,y),v(b,y),w,c)
 });
 slab(t,ring,8,0xafa89e);
 garage(t);
 // Set back the white office slab from the two-storey curved podium.
 const tower=[[157.3,664.2],[199.5,675.58],[185.1,728.65],[143,717.3]];
 sides(tower,(a,b,L)=>{
  facade(t,a,b,8,9.8,0xc0c0b5);
  facade(t,a,b,9.8,43.3,white,ribbons(),round(L/1.6)/12,2.5);
  facade(t,a,b,43.3,45.2,ivory);
  for(let i=0;i<=10;i++)beam(v(a,9.8+i*3.35),v(b,9.8+i*3.35),.12,0xeeeeeb)
 });
 slab(t,tower,45.2,0xb1aea4);
 const circle=r=>Array.from({length:40},(_,i)=>[174+r*cos(i*PI/20),691+r*sin(i*PI/20)]);
 for(const [r,y0,y1,col] of [[12.75,45.2,48.1,aluminium],[17.4,48.1,49.9,ivory],[16.8,49.9,54.2,0x79949c],[18,54.2,h,ivory]]){
  const p=circle(r);slab(t,p,y0,0x969c9a,true);slab(t,p,y1,0xc9c9bd);
  sides(p,(a,b)=>{facade(t,a,b,y0,y1,col);if(r===16.8)beam(v(a,y0),v(a,y1),.15,aluminium)})
 }
 finish()
}
function formerKK(t){
 const {beam,box,panel,solid,quad}=t;
 const axis=(z,off)=>[kkAxis(z)+off,z];
 // The structure spans both pavements. Columns stay behind the curb.
 const deck=[axis(550,-11),axis(550,11),axis(844,11),axis(844,-11)];
 slab(t,deck,5.42,0x434b4f,true);slab(t,deck,6.55,0x65696b);
 sides(deck,(a,b)=>{
  facade(t,a,b,5.42,6.42,0x909997);facade(t,a,b,6.42,7.6,0xc7c8bf);
  beam(v(a,6.47),v(b,6.47),.2,slate);beam(v(a,7.59),v(b,7.59),.15,0x858d8b)
 });
 for(const offset of [-11,11]){
  for(let z=553;z<=844;z+=4.7)beam(v(axis(z,offset),6.57),v(axis(z,offset),7.54),.045,0x747974);
  for(let j=0;j<16;j++){
   const z=639+j*1.59,zz=z+1.59;
   const soffit=z=>4.7+.48*sin(PI*(z-639)/25.44),a=axis(z,offset),b=axis(zz,offset);
   const p=v(a,soffit(z)),q=v(b,soffit(zz));
   if(offset>0)quad(q,p,v(a,6.4),v(b,6.4),0x939997);
   else quad(p,q,v(b,6.4),v(a,6.4),0x8a9596);
   beam(p,q,.19,slate)
  }
 }
 for(const [start,end] of [[639,664],[750,778]]){
  for(let i=-9;i<=9;i+=3){
   const a=axis(start,i),b=axis(end,i);
   beam(v(a,5.21),v(b,5.21),.42,0x293439);
   beam(v(a,4.97),v(b,4.97),.11,0x505c5d)
  }
  for(let z=start+1;z<end;z+=3.74)beam(v(axis(z,-10.9),4.96),v(axis(z,10.9),4.96),.18,0x2d3a41)
 }
 for(const z of [639.84,663.42,749.8,778.4]){
  for(const off of [-9.95,-3.27,3.27,9.95]){
   const x=kkAxis(z)+off;
   box(x,2.55,z,1.14,5.1,1.28,0xaaa9a1,masonry(),4.8,4);
   box(x,.48,z,1.21,.96,1.36,0x646863);
   box(x,4.66,z,1.74,.72,1.65,0x8b8b85);
   solid(x,z,1.23,1.35);
   if(off< -9&&z<700)panel(x-.62,3.31,z,1.18,1.52,-PI/2,white,placard('blue','P','#305892','#fff',126))
  }
  const side=z<650||z===749.8?1:-1;
  for(const off of [-6.5,0,6.5]){
   const x=kkAxis(z)+off;
   box(x,4.07,z+side*.6,2.3,.11,.24,0xfff2c8)
  }
 }
}
function shopfronts(t){
 const {beam,box,panel,solid}=t;
 const dark=glass('bronze'),blue=glass('blue'),shops=displays(),office=ribbons();
 for(const {p,h,style} of eastContext){
  slab(t,p,h,0x888986);
  sides(p,(a,b,L)=>{
   const arcade=style==='arcade';
   facade(t,a,b,0,3.85,arcade?0xaaaaa7:0xeae7e0,shops,max(1,round(L/5.3))/6,1,round(a[1])%6/6);
   if(!arcade&&a[0]<300){
    const shade=[0x425a56,0x9a4437,0x5d4534,0xd7c6a3][style];
    beam(v(a,3.52),v(b,3.52),.71,shade)
   }
   facade(t,a,b,3.85,4.18,slate);
   facade(t,a,b,4.18,5.4,arcade?0x777e7d:[0x805c4b,0xb3aa99,0x43494c,0x766357][style]);
   if(!arcade){
    const mat=[blue,office,dark,office][style],tint=[0xbbc9c8,white,0xe1dfd8,0xd0b9ac][style];
    facade(t,a,b,5.4,h-1,tint,mat,L/(style%2?16:12),round((h-6)/3.45)/4);
    facade(t,a,b,h-1,h,0xb0afa6);
    if(style===0||style===2)for(let i=5.4;i<h-1;i+=3.45)beam(v(a,i),v(b,i),.18,0xaaa89f)
   }
   if(a[0]>315||b[0]>315)return;
   const n=max(1,round(L/4.8));
   for(let i=0;i<n;i++){
    const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;
    box(x,2.6,z,.42,5.33,.42,arcade?0x6f7471:0x9e9d93);
    if(style===0||style===2)box(x,h/2,z,.3,h,.3,style?0x909598:0xc6c8bc)
   }
  })
 }
 // Low awning facing the garage. Follow the oblique southern wall of
 // SusHi Tech Square, clear of the original pedestrian aisle.
 const z=x=>625.8+(x-169.05)*12.72/46.02;
 for(const x of [173,180,187,194,201,208]){
  const d=z(x)+2.03;
  box(x,1.92,d,.18,3.83,.18,0x454a4b);solid(x,d,.18,.18);
  beam([x,3.67,z(x)],[x,3.67,d+.31],.12,slate)
 }
 const canopy=[[170,z(170)-.1],[211,z(211)-.1],[211,z(211)+2.67],[170,z(170)+2.67]];
 slab(t,canopy,4,0x763e38);slab(t,canopy,3.68,0x686261,true);
 sides(canopy,(a,b)=>facade(t,a,b,3.68,4,0xb23c2d));
 const sx=196;
 panel(sx,3.37,z(sx)+2.78,5.8,.71,-.27,white,placard('tech','SusHi Tech Square','#272e33'))
}
export function yurakucho(scene,block){
 const t=facadeTools(scene,block,'有楽町・旧東京高速道路下',0,0,0);
 formerKK(t);shopfronts(t);t.finish()
}
export function yurakuchoStreets({tree,bush,shade,box,block},stripe){
 const roadZ=x=>648.2+(x-185)*.036;
 // Continue dashed lane paint beyond the original last graph link. The
 // arcade is not part of the automobile graph above or below the deck.
 for(let x=186.9;x<248;x+=8.8)stripe(x,roadZ(x),4,.13,-.036,0xe9e7df);
 for(let i=0;i<14;i++)stripe(251.37-i*.25,645.61+i*.93,3.45,.44,0,0xd5d6cf);
 for(const z of [550,561,572,583,594,605,616,627,638,669,680,691,702,713,724,735,746,757,781,792,803,814,825]){
  for(const off of [31,37,43])stripe(kkAxis(z)+off,z,6,.14,1.299,off===37?0xe3af48:0xece9dd)
 }
 for(const side of [-1,1]){
  const curb=x=>roadZ(x)+side*5.38;
  for(const x of side<0?[181,192,202,212]:[181,188,206.4]){
   const z=curb(x);
   tree(x,z,.146,.84+.072*(x%3))
  }
  for(const [lo,hi] of side<0?[[177,190],[193,204],[206,211]]:[[175,190],[203,208]]){
   const x=(hi+lo)/2,z=curb(x);
   box(x,.19,z,hi-lo,.18,.96,0x74766b,-.036);block(x,z,hi-lo,.98);
   shade(x,z,hi-lo+1,2.02,.154,-.036);
   for(let i=lo+.48;i<hi;i+=.83)bush(i,curb(i),1.05,.69+.037*(round(i)%4),i*.67,i%3>2)
  }
 }
 for(const z of [559,572,585,598,611,625,641,655,667,680,694,708,722,736,748,761,789,802,816,830])tree(kkAxis(z)+47,z,.146,.88);
 for(const z of [651,764]){
  shade(kkAxis(z),z,36,37,.013,-.27);shade(kkAxis(z),z,30,35,.016,-.27)
 }
 for(const [x,z] of [[235,642.69],[229,661.45]])shade(x,z,33,7,.157);
}
