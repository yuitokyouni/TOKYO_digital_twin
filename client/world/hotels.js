import {canvasTexture} from '../render/texture.js';
// Street hotels. All dimensions are scaled for the playable blocks.
// The wall, glass, joinery, lattice and signage are generated here from scratch.
import * as T from '../lib/three.js';
const {PI,sin,cos,abs}=Math;
const H=PI/2,cache=new Map();
function surface(name,w,h,draw){
 if(cache.has(name))return cache.get(name);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');let state=123;
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 draw(g,w,h,rand);
 const m=canvasTexture(c);m.colorSpace=T.SRGBColorSpace;
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;cache.set(name,m);return m
}
function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function text(g,s,x,y,px,c,tracking=0,font='Georgia, "Times New Roman", serif'){
 g.fillStyle=c;g.textBaseline='middle';g.font=px+'px '+font;g.textAlign='center';
 const widths=Array.from(s,t=>g.measureText(t).width+tracking);
 let p=x-widths.reduce((a,b)=>a+b,0)*.5+tracking*.5;
 Array.from(s).forEach((t,i)=>{g.fillText(t,p+(widths[i]-tracking)/2,y);p+=widths[i]})
}
function vertical(g,w,h,colors){
 const a=g.createLinearGradient(0,0,0,h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));fill(g,a,0,0,w,h)
}
function crest(g,x,y,r){
 g.save();g.translate(x,y);g.fillStyle='#f5eddb';
 for(let k=0;k<8;k++){
  g.rotate(PI/4);g.beginPath();g.moveTo(0,-r*.08);g.lineTo(-r*.18,-r*.48);
  g.lineTo(0,-r*(k%2?.72:1));g.lineTo(r*.18,-r*.48);g.fill()
 }g.restore()
}
function hotelSign(palace){
 return surface(palace?'palace-letters':'hoshinoya-sign',1024,192,(g,w,h)=>{
   vertical(g,w,h,palace?['#4b4237','#29231d','#413629']:['#333336','#242426','#141314']);
   const gold=palace?'#ffe4ae':'#f6f2e5';
   if(palace){
    fill(g,'#af9062',0,3,w,2);fill(g,'#c5a877',0,185,w,2);
    text(g,'PALACE HOTEL',w/2,73,90,gold,9);
    text(g,'TOKYO',w/2,145,38,gold,19)
   }else{
    crest(g,131,94,75);g.textAlign='center';g.textBaseline='middle';g.font='bold 99px "Hiragino Mincho ProN","Noto Serif CJK JP","Noto Sans CJK JP",serif';g.fillStyle=gold;g.fillText('星 の や 東 京',559,68,675);
    text(g,'HOSHINOYA TOKYO',548,144,36,gold,10);
   }
 })
}
function room(palace){
 return surface(palace?'palace-room':'hoshinoya-room',768,512,(g,w,h,r)=>{
  vertical(g,w,h,palace?['#52646a','#74939b','#687d87','#384045']:['#23252a','#495760','#26272d','#1a1a20']);
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    let x=i*256,y=j*256;g.save();g.translate(x,y);
    g.globalAlpha=.23+r()*.32;
    fill(g,r()<.24?'#d8bb83':'#172833',0,0,256,256);
    for(let a of [-1,1]){
      let width=20+r()*58;
      for(let s=0;s<width;s+=6)fill(g,s%12?'#dbcdb2':'#bcafa1',a<0?s:250-s,1,6,254)
    }
    g.globalAlpha=1;
    fill(g,'#1b2324',0,0,256,12);fill(g,'#222522',0,0,7,256);fill(g,'#273231',125,0,6,256);
    fill(g,'#ffffff21',8,13,3,220);
    if(palace){
      fill(g,'#43606e8a',0,168,256,68);fill(g,'#b7c2bd',0,167,256,4);fill(g,'#263437',0,171,256,3);
      fill(g,'#363a3c',0,232,256,24);
      for(let p=0;p<256;p+=64)fill(g,'#999e97',p,169,2,63)
    }
    g.restore()
  }
  if(!palace){
   // Edo komon-inspired openwork screen over the recessed windows.
   for(let j=0;j<=16;j++)for(let i=-1;i<=24;i++){
    g.save();g.translate(32*i+16*(j%2),32*j);
    for(let k=0;k<6;k++){
      g.rotate(PI/3);g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-8,-7,-5,-15,0,-20);g.bezierCurveTo(5,-15,8,-7,0,0);
      g.lineWidth=3;g.strokeStyle='#101014';g.stroke();
      g.lineWidth=.7;g.strokeStyle='#736963';g.stroke()
    }g.restore()
   }
  }
 })
}
function lobby(){
 return surface('hotel-lobby',1024,512,(g,w,h,r)=>{
  vertical(g,w,h,['#171e22','#313439','#776c55','#283333','#4c5755']);
  for(let i=0;i<24;i++){
    let x=44*i;
    fill(g,i%3===0?'#e3b27642':'#e1bd821c',x,104,20,280);
    fill(g,'#292822a1',x+21,104,4,292)
  }
  for(let k=0;k<9;k++){
    const x=k*128,y=126+r()*83;
    fill(g,'#1d1f20',x-1,0,3,y);fill(g,'#ffeac0',x-19,y,38,24);
    let a=g.createRadialGradient(x,y,3,x,y,105);a.addColorStop(0,'#ffcb79a1');a.addColorStop(1,'#ffbc6500');
    fill(g,a,x-104,y-104,210,210)
  }
  for(let p=0;p<130;p++){
    let x=r()*1024;fill(g,'#132d315e',x,242+r()*62,3+r()*25,89)
  }
  fill(g,'#7da1b32a',0,0,w,h);fill(g,'#151619',0,0,w,31);
  fill(g,'#292423',0,417,w,7);fill(g,'#988055',0,425,w,3);
  for(let i=0;i<6;i++){fill(g,'#161c22',i*w/6,0,9,h);fill(g,'#8c8679',i*w/6+9,0,2,h)}
 })
}
function mineral(wood=false){
 return surface(wood?'cypress':'granite',512,512,(g,w,h,r)=>{
  fill(g,wood?'#c6935c':'#d5d1cb',0,0,w,h);
  for(let i=0;i<(wood?640:18000);i++){
   const x=r()*512,y=r()*512;
   fill(g,r()<.5?'#241d1919':'#fff5da35',x,y,wood? .65:2.3,wood?40+r()*390:2)
  }
  if(!wood){
   for(let i=0;i<6;i++){
    let y=i*h/6;fill(g,'#958e86',0,y,w,1.5);fill(g,'#f2eee9',0,y+1.5,w,1);
    fill(g,'#988e88',i%2?180:334,y,1.25,h/6)
   }
  }
 })
}
export function hotel(scene,block,kind,x,z,face=0){
 const palace=kind==='palace',root=new T.Group();root.position.set(x,0,z);root.rotation.y=face;
 root.name=palace?'Palace Hotel Tokyo':'HOSHINOYA Tokyo';scene.add(root);
 const groups=new Map(),color=new T.Color(),glass=room(palace),windowMap=lobby(),sign=hotelSign(palace),stone=mineral();
 function solid(cx,cz,w,d){
   const a=cos(face),b=sin(face);
   block(x+a*cx+b*cz,z-b*cx+a*cz,abs(a)*w+abs(b)*d,abs(b)*w+abs(a)*d);
 }
 function panel(cx,y,cz,w,h,a,c,map=null,u=1,v=1,b=0){
   let q=groups.get(map);if(!q){q={p:[],n:[],uv:[],c:[],i:[]};groups.set(map,q)}
   let idx=q.p.length/3;
   color.set(c);const co=cos(a),si=sin(a),cb=cos(b),sb=sin(b);
   for(let k=0;k<4;k++){
    const l=k===1||k===2?1:0,t=k<2?0:1,px=(l-.5)*w,py=(t-.5)*h;
    q.p.push(cx+co*px+si*sb*py,y+cb*py,cz-si*px+co*sb*py);
    q.n.push(si*cb,-sb,co*cb);q.uv.push(l*u,t*v);q.c.push(color.r,color.g,color.b);
   }
   q.i.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
 }
 function box(X,Y,Z,W,B,D,C,a=0){
  const co=cos(a),si=sin(a);
  panel(X+si*D/2,Y,Z+co*D/2,W,B,a,C);
  panel(X-si*D/2,Y,Z-co*D/2,W,B,a+PI,C);
  panel(X+co*W/2,Y,Z-si*W/2,D,B,a+H,C);
  panel(X-co*W/2,Y,Z+si*W/2,D,B,a-H,C);
  panel(X,Y+B/2,Z,W,D,a,C,null,1,1,-H);panel(X,Y-B/2,Z,W,D,a,C,null,1,1,H)
 }
 function skin(cx,y,cz,w,h,d,c,map,uw,vh){
   for(let t of [-1,1]){
    panel(cx,y,cz+t*d/2,w,h,t>0?0:PI,c,map,w/uw,h/vh);
    panel(cx+t*w/2,y,cz,d,h,H*t,c,map,d/uw,h/vh)
   }
 }
 const brass=0xba955d,black=0x222226,cream=0xe6dfd0,slate=0x48525b;
 // Revolve a meridian into a single joined profile. Rings also form the
 // turned bases, collars and tapered caps of the entrance metalwork.
 function turned(x,z,profile,n=14){
   const data=groups.get(null);
   const angle=2*PI/n;
   for(let j=1;j<profile.length;j++){
     const [y0,r0]=profile[j-1],[y1,r1,c]=profile[j];
     const m=Math.hypot(y1-y0,r1-r0)||1,k=data.p.length/3;
     color.set(c);
     for(let i=0;i<=n;i++){
       const sn=sin(i*angle),cs=cos(i*angle);
       for(const [y,r] of [[y0,r0],[y1,r1]]){
         data.p.push(x+sn*r,y,z+cs*r);
         data.n.push(sn*(y1-y0)/m,(r0-r1)/m,cs*(y1-y0)/m);
         data.c.push(color.r,color.g,color.b);
         data.uv.push(0,0)
       }
       if(i){
         const a=k+2*i;
         if(r0)data.i.push(a-2,a,a-1);
         if(r1)data.i.push(a-1,a,a+1)
       }
     }
   }
 }
 function light(X,Y,Z,r,h){
   const a=Y-h*.5,b=Y+h*.5;
   turned(X,Z,[[a-.08,0],[a-.08,.4*r,black],[a-.02,.61*r,brass],[a+.04,.54*r,black],
     [a+.10,.47*r,0xffd498],[b-.1,.47*r,0xffedbd],[b-.04,.56*r,0xedd0a7],
     [b+.03,.6*r,black],[b+.05,.51*r,brass],[b+.14,0,black]],12);
   for(let i=0;i<4;i++)box(X+.5*r*sin(i*H+.4),Y,Z+.5*r*cos(i*H+.4),.022,h,.022,black)
 }
 function paving(cx,cz,w,d){
   const pavers=surface('pavers',512,512,(g,w,h,r)=>{
    fill(g,'#67635f',0,0,w,h);
    for(let i=0;i<8;i++)for(let k=-1;k<4;k++){
      let a=148+r()*28;fill(g,'rgb('+a+','+(a-3)+','+(a-9)+')',k*128+64*(i%2),64*i,126,62)
    }
   });
   panel(cx,.164,cz,w,d,0,0xffffff,pavers,w/5,d/5,-H)
 }
 // Small, pruned cloud trees arranged in distinct tiers.
 const canopy=new T.PlaneGeometry(2.76,3.28), mats=[];
 function puff(x,y,z,w,h,d,a){
   const m=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
   mats.push([m,0xbcd5bc,0xd0e9b4,0xffffff,0xe6ecba]);
 }
 function hedge(X,Z,w,d,n){
   box(X,.44,Z,w,.55,d,0x494a47);box(X,.735,Z,w+.08,.09,d+.08,0xb3afa5);
   const leaves=surface('hedge',256,128,(g,w,h,r)=>{
     fill(g,'#213c26',0,0,w,h);
     for(let k=0;k<3800;k++){
       const x=r()*w,y=r()*h;
       fill(g,['#365331','#4e743a','#7d9b47','#254624','#597333'][Math.floor(r()*(y<59?5:4))],x,y,r()*7+1,r()*5+1)
     }
   });
   skin(X,1.09,Z,w-.22,.75,d-.22,0xffffff,leaves,1.7,1.2);
   panel(X,1.465,Z,w-.22,d-.22,0,0xe4ffb7,leaves,w/2,d/2,-H);
   solid(X,Z,w,d);
   for(let i=0;i<n;i++){
    let cx=X+((i+.5)/n-.5)*w,cy=1.7+.3*sin(i);
    box(cx,cy,Z,.12,1.8,.12,0x4f3c31);
    for(let j=0;j<3;j++){
      let Xo=cx+.32*cos(j*2.1),Yo=cy+.57+j*.35,Zo=Z+.23*sin(j*2.1);
      for(let l=0;l<5;l++){
       const a=l*2.67+i+j*12.41;
       puff(Xo+.32*cos(a),Yo+.105*sin(a*5),Zo+.28*sin(a),.45+.091*sin(a),.22+.032*cos(a),.47,a)
      }
    }
   }
 }
 function plaque(X,Z,W,angle=0){
   const depth=.53;
   box(X,1.09,Z,W,.20+W*.24,depth,black,angle);
   box(X,.48,Z,W+.13,.57,depth+.16,slate,angle);
   panel(X+sin(angle)*.271,1.13,Z+cos(angle)*.271,W-.07,W*.1875,angle,0xffffff,sign);
   solid(X,Z,abs(cos(angle))*W+abs(sin(angle))*depth,abs(sin(angle))*W+abs(cos(angle))*depth)
 }
 if(palace){
   // A shallow bow in plan, with projecting balcony fascias and set-back glazing.
   const base=20,ht=60,zc=-6.5;
   box(0,base+ht/2,zc,42,ht,25,slate);
   skin(0,base+ht/2,zc,42.1,ht,25.1,0xffffff,glass,10.5,7.5);
   for(let k=-2;k<=2;k++){
     const a=k*.068,X=8.4*k,Z=7.5-.284*k*k;
     panel(X,base+ht/2,Z,8.45,ht,a,0xffffff,glass,1,7.5);
     for(let i=0;i<=16;i++)box(X,base+3.75*i,Z,8.54,.48,2.75,cream,a);
     for(let t of [-1,1])box(X+t*4.2,50,Z-t*.285*k,.18,60,1.36,0xc0c0b6,a)
   }
   for(let t of [-1,1]){
    box(t*21.25,50,6.34,1.05,60,4.8,cream);
    box(t*18.45,50,-19.25,5.35,60,1.21,0xe2ddd3);
    for(let i=0;i<=16;i++)box(0,base+3.75*i,zc+t*6.65,42.93,.45,12.99,cream);
    for(let j=0;j<6;j++)box(t*21.25,50,-18.6+j*4.13,.51,60,.44,0xbab4a7)
   }
   // The entrance faces west. Return the balconies around the south
   // corner and follow the long reverse curve above the moat. Each bay
   // has its own recessed room glass, outside rail and projecting slab.
   const sweep=[[18,7.34],[20.9,7.34],[22.5,6.84],[23.55,5.61],
    [23.91,3.83],[23.8,1.45],[23.15,-1.75],[22.54,-4.95],
    [22.38,-8.15],[22.77,-11.35],[23.49,-14.55],[23.85,-17.75],
    [23.64,-19.35],[22.52,-20.53],[21,-20.92],[18.2,-20.92]];
   for(let j=1;j<sweep.length;j++){
    const [x,z]=sweep[j-1],[u,v]=sweep[j],a=Math.atan2(z-v,u-x);
    const w=Math.hypot(x-u,z-v),X=(x+u)/2,Z=(z+v)/2;
    panel(X,50,Z,w+.022,60,a,0xb4c5d8,glass,1/3,8);
    if(j>4&&j<=12)box(x,50,z,.3,60,.34,0xe0dfda,a);
    for(let k=0;k<=16;k++){
     const y=base+k*3.75;
     box(X+.43*sin(a),y,Z+.43*cos(a),w+.65,.49,2.06,0xecebe2,a);
     if(k<16){
      panel(X+1.33*sin(a),y+.66,Z+1.33*cos(a),w+.58,.92,a,0x4c6474);
      panel(X+1.35*sin(a),y+1.15,Z+1.35*cos(a),w+.58,.085,a,0xe5e4d9)
     }
    }
   }
   box(0,80.61,-6.5,43.13,1.08,26.8,cream);box(0,81.65,-7,38,1.02,24,slate);
   box(-6.9,83.65,-6.5,22,3.1,23,0xc3c4bc);
   for(let i=0;i<6;i++)box(-6.9,82.4+i*.47,-6.5,22.4,.137,23.25,0xe3e3dd);
   solid(0,-6,51.55,38.9);
   box(0,6.5,-6,50,12.7,37.73,black);
   skin(0,3.54,-6,50.1,6.74,37.8,0xffffff,windowMap,9.5,6.74);
   skin(0,10.08,-6,50.2,6.35,37.89,0xf0f7ff,glass,12,6.35);
   skin(0,16.49,-6,50.2,6.65,37.89,0xffffff,stone,9.5,6.65);
   for(let i of [6.73,13.08,19.8]){
    box(0,i,-6,51.9,.68,39.41,cream);box(0,i-.41,-6,51.32,.17,39.18,slate)
   }
   for(let t of [-1,1]){
     for(let n=0;n<5;n++){
       let Z=12.08-n*9.01;
       box(t*25.1,6.65,Z,1.4,13.08,1.81,0xdad7d3);
       panel(t*25.82,6.65,Z,1.81,13.08,t*H,0xffffff,stone,.45,1.9)
     }
     for(let i=1;i<=3;i++){
       let X=t*(i*8.05);
       box(X,6.67,13.28,2.75,13.03,1.21,0xd4d4cf);
       panel(X,6.67,13.896,2.75,13.03,0,0xffffff,stone,.52,1.98);
       box(X,1.46,13.9,.36,2.3,.33,black);light(X,2.55,13.93,.38,1)
     }
     box(t*25.18,4.43,-1.35,.55,1.9,9.71,black);
     panel(t*25.57,4.43,-1.35,9.66,1.81,t*H,0xffffff,sign)
   }
   paving(0,19.81,50,12.67);
   // Metal-trimmed porte cochère with an illuminated timber soffit.
   box(0,5.83,19.59,23.9,.68,12.63,0x383637);
   box(0,5.38,19.53,23.57,.28,12.38,0x9a7953);
   box(0,6.21,19.59,24.09,.11,12.79,0xaca89f);
   for(let i=-10;i<=10;i++){
     box(i*1.11,5.20,19.52,.074,.105,12.16,0x4b3826);
     if(i%2===0)for(let j=0;j<4;j++)box(i*1.11+.29,5.212,15.2+j*2.98,.31,.09,.31,0xfff0ba)
   }
   for(let t of [-1,1]){
    let X=t*10.55;
    turned(X,23.74,[[.15,.55],[.7,.55,black],[.73,.52,brass],[.92,.52,black],
      [.99,.45,slate],[1.06,.42,brass],[4.76,.385,0x766854],[4.82,.41,brass],
      [4.95,.54,0x4d473c],[5.19,.86,0x776245],[5.31,.96,brass]],24);
    for(let i=0;i<12;i++) {
      const a=i*PI/6;
      panel(X+.42*sin(a),2.9,23.74+.42*cos(a),.028,3.67,a,0xbf9f73)
    }
    solid(X,23.74,1.02,1.02);
    light(X,2.65,24.28,.36,1.27);
    hedge(t*18.4,16.36,10.5,2.58,4);
    plaque(t*17.72,23.78,6.44,t*.27);
    for(let n=0;n<4;n++){
      turned(t*(3+n*1.9),18.34,[[.15,.12],[.24,.12,black],[.28,.075,slate],
        [.97,.075,black],[1.01,.081,brass],[1.045,.073,black],[1.1,0,brass]],10)
    }
   }
   box(0,5.86,25.9,10.4,1.96,.16,black);
   panel(0,5.86,26.01,10.4,1.95,0,0xffffff,sign);
   panel(0,1.97,13.02,9,3.63,0,0xe0d7b9,windowMap);
   for(let i=-3;i<=3;i++)box(i*1.49,1.94,13.1,.086,3.6,.23,brass);
   box(0,3.76,13.24,9.4,.18,.5,brass);
   box(0,.196,14.85,7.8,.05,3.2,0x775244);
   // Paired curved bronze vestibules frame the clear central entry.
   for(const t of [-1,1]){
    const cx=t*3.52;
    turned(cx,13.58,[[3.07,0],[3.07,1.39,0xffecc9],[3.11,1.45,brass],
      [3.37,1.45,0x584132],[3.41,1.47,brass],[3.45,0,0x473b32]],30);
    turned(cx,13.58,[[.22,0],[.22,1.42,black],[.25,1.44,brass],[.28,0,0x4e3e30]],30);
    for(let i=-3;i<=3;i++){
      const a=i*.464;
      turned(cx+1.34*sin(a),13.58+1.34*cos(a),[[.28,.037],[3.08,.037,brass]],8);
      if(i!==3){
        const u=a+.232;
        for(const y of [.44,1.41,2.93])panel(cx+1.335*sin(u),y,13.58+1.335*cos(u),.644,.044,u,brass)
      }
    }
   }
 }else{
   const wood=mineral(true),bottom=8.9,h=61;
   solid(0,-1,37,40);
   skin(0,bottom+h/2,-1,37.9,h,40.55,0xffffff,glass,11.37,7.625);
   for(let s of [-1,1]){
     for(let j=0;j<=10;j++){
       box(-18.95+3.79*j,39.4,s*20.3-1,.14,h,.4,black);
       box(s*18.95,39.4,4.05*j-21.25,.4,h,.14,black)
     }
     for(let i of [-1,1])box(s*18.98,39.4,i*20.29-1,.51,h,.56,0x16161a);
   }
   for(let k=0;k<=16;k++)box(0,8.9+3.8125*k,-1,38.35,.162,40.9,0x262528);
   box(0,70.44,-1,38.54,1.37,41.1,black);box(0,71.46,-1,34,1.12,37,0x474645);
   box(0,8.72,-1,39.25,.69,41.52,0x1b1a1e);
   box(0,4.42,-1,36.92,8.64,40,0x333134);
   skin(0,4.29,-1,36.97,8.21,40.04,0x716966,stone,6.45,8.21);
   paving(0,22.65,36.87,7.05);
   for(let t of [-1,1]){
     for(let i=0;i<26;i++){
       box(t*(6.4+.465*i),4.2,19.21,.18,8.16,.38,0x282324);
       box(t*18.73,4.2,-20.41+i*1.53,.48,8.16,.12,0x302d29);
     }
     box(t*18.96,4.08,-1,.11,1.92,9.92,black);panel(t*19.034,4.08,-1,9.8,1.84,t*H,0xffffff,sign);
     hedge(t*14,22.10,8.67,2.53,4);
     plaque(t*14,25.28,6.45,t*.15);
     turned(t*6.61,23.8,[[.16,.43],[.24,.43,black],[.32,.36,slate],[.68,.31,black],
       [.72,.365,slate],[.81,.365,black],[.82,0,brass]]);
     light(t*6.61,1.48,23.8,.44,1.36);
     solid(t*6.61,23.8,.62,.62)
   }
   // Two full-height hinoki leaves frame the hanging split indigo curtain.
   box(0,4.28,19.34,12.28,8.34,.54,0x161518);
   for(let s of [-1,1]){
     box(s*4.18,4.25,19.85,3.15,8.21,.48,0xab784a);
     panel(s*4.18,4.25,20.106,3.14,8.21,0,0xffffff,wood,1,1);
     box(s*2.93,2.07,20.16,.13,2.39,.19,0x403128)
   }
   panel(0,2.157,19.643,5.17,3.93,0,0xc49860,windowMap);
   const curtain=surface('hoshinoya-noren',512,256,(g,w,h)=>{
      vertical(g,w,h,['#171a23','#302d37','#22232f']);
      for(let j=0;j<5;j++){
        for(let i=0;i<9;i++)fill(g,i%2?'#fffaf708':'#04091a1a',j*103+i*11,0,9,256);
        fill(g,'#121321',j*103,0,3,256)
      }crest(g,256,109,86)
   });
   box(0,4.14,19.94,5.45,.13,.11,brass);
   // Five separate, softly pleated cloth drops share one continuous crest.
   for(let i=0;i<5;i++)for(let k=0;k<9;k++){
     const u=(i+k/9)/5,v=u+1/45;
     const x=5.1*(u-.5)+.008,d=5.1/45-.002;
     const z=20.046+.057*cos(k*PI*4/9),q=20.046+.057*cos((k+1)*PI*4/9);
     panel(x+d/2,3.04+.019*sin(i*4),(z+q)/2,Math.hypot(d,q-z),2.19,Math.atan2(z-q,d),0xffffff,curtain);
     const uv=groups.get(curtain).uv;
     uv.splice(uv.length-8,8,u,0,v,0,v,1,u,1)
   }
   panel(0,5.39,19.706,5.34,1.04,0,0xffffff,sign);
   box(0,.191,22.68,4.3,.04,5.35,0x393634)
 }
 if(mats.length){
   const leaves=surface('pine',192,128,(g,w,h,r)=>{
     for(let i=0;i<5600;i++){
       const a=r()*PI*2,d=Math.sqrt(r()),x=96+85*cos(a)*d,y=64+55*sin(a)*d;
       g.fillStyle=(y+r()*47<72?['#537b3d','#5f8a40','#74984f','#a3ab57']:['#254930','#396238','#345631','#4c7229'])[r()*4|0];
       g.fillRect(x,y,1+r()*4,1+r()*3)
     }
   });
   const mesh=new T.InstancedMesh(canopy,new T.MeshBasicMaterial({map:leaves,side:T.DoubleSide,alphaTest:.45}),mats.length);
   mats.forEach((entry,i)=>{mesh.setMatrixAt(i,entry[0]);mesh.setColorAt(i,color.set(entry[i%4+1]))});
   mesh.receiveShadow=mesh.castShadow=true;root.add(mesh)
 }
 for(let [map,data] of groups){
   const g=new T.BufferGeometry();
   for(let [name,src,n] of [['position',data.p,3],['normal',data.n,3],['color',data.c,3],['uv',data.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(src,n));
   g.setIndex(data.i);g.computeBoundingSphere();
   const mat=(map===sign||map===windowMap||map===glass)?new T.MeshBasicMaterial({vertexColors:true,map}):new T.MeshLambertMaterial({vertexColors:true,map});
   const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=true;root.add(mesh)
 }
}
