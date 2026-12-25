import {mobile,profile} from '../render/profile.js';
import {canvasTexture} from '../render/texture.js';
import {nodes} from './layout.js';
import * as T from '../lib/three.js';
import {SKY_THETA,SKY_WIDTH,SKY_HEIGHT,skyPixels} from './sky.js';

const PI=Math.PI, abs=Math.abs, sin=Math.sin, cos=Math.cos;
let seed=49273;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function makeCanvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function canvasMap(c,n=1){let t=canvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=n;return t}
function painted(w,h,paint){let c=makeCanvas(w,h);paint(c.getContext('2d'),w,h);return canvasMap(c,4)}
function mat(c){return new T.MeshLambertMaterial({color:c})}
function repeatMap(tex,n){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(n,n);return tex}
function noise(c,sigma=10){
 let w=c.canvas.width,h=c.canvas.height,img=c.getImageData(0,0,w,h),a=img.data;
 for(let i=0;i<a.length;i+=4){const f=(rand()-.5)*sigma;a[i]+=f;a[i+1]+=f;a[i+2]+=f;} c.putImageData(img,0,0)
}
function roadTexture(){
 const S=2048;
 return painted(S,S,(ctx,w)=>{
   ctx.fillStyle='#515760';ctx.fillRect(0,0,S,S);ctx.save();ctx.scale(w/90,w/90);ctx.translate(45,45);
   for(let j=0;j<4;j++){
     let g=ctx.createLinearGradient(-9.62,0,9.62,0);g.addColorStop(0,'#363b40');g.addColorStop(.045,'#555860');g.addColorStop(.44,'#525860');g.addColorStop(.52,'#4d515a');g.addColorStop(.94,'#565c62');g.addColorStop(1,'#393e44');
     ctx.fillStyle=g;ctx.fillRect(-9.62,9.6,19.24,36);
     for(let i=-2;i<2;i++)for(let wheel of [-1,1]){
       const x=i*4.45+2.225+wheel*.79;
       const shadow=ctx.createLinearGradient(x-.59,0,x+.59,0);shadow.addColorStop(0,'rgba(16,23,29,0)');shadow.addColorStop(.5,'rgba(16,23,29,.13)');shadow.addColorStop(1,'rgba(16,23,29,0)');ctx.fillStyle=shadow;ctx.fillRect(x-.59,9.63,1.18,36)
     }
     for(let side of [-1,1]){
       ctx.fillStyle='#ecebe1';ctx.fillRect(8.85*side-.083,10,.166,36);
       for(let y=16;y<45;y+=6)ctx.fillRect(4.52*side-.09,y,.18,3.0);
       ctx.fillStyle='#efae43';ctx.fillRect(.153*side-.068,10,.136,36);
       ctx.fillStyle='#838687';ctx.fillRect(9.36*side-.236,9.55,.472,36);
       for(let y=15;y<44;y+=16){
        ctx.fillStyle='#242932';ctx.fillRect(9.36*side-.158,y,.316,.69);
        ctx.fillStyle='#7a7d76';for(let b=0;b<10;b++)ctx.fillRect(9.36*side-.158,y+b*.068,.316,.023)
       }
     }
     ctx.fillStyle='#f5f3df';ctx.fillRect(-8.98,15.14,8.9,.42);
     for(let x=-8.75;x<9;x+=.93)ctx.fillRect(x,10.55,.47,3.6);
     for(let s=0;s<2;s++){
       ctx.save();ctx.translate(-6.8+s*4.52,23);
       ctx.fillRect(-.134,-1.12,.268,3.44);
       ctx.beginPath();ctx.moveTo(-.60,-.7);ctx.lineTo(0,-2.32);ctx.lineTo(.60,-.7);ctx.lineTo(0,-1.08);ctx.fill();
       if(s===0){ctx.fillRect(-.85,.36,.87,.26);ctx.beginPath();ctx.moveTo(-1.29,.49);ctx.lineTo(-.58,-.28);ctx.lineTo(-.69,.49);ctx.lineTo(-.6,1.24);ctx.fill()}
       ctx.restore();
     }
     ctx.fillStyle='#f3b64f';ctx.save();ctx.translate(-6.77,36.6);ctx.scale(1,2.17);ctx.font='bold 1.76px sans-serif';ctx.textAlign='center';ctx.fillText('40',0,0);ctx.restore();
     // Blue bicycle chevrons set into the kerbside lane.
     for(let i=0;i<3;i++){
       const x=-8.13,y=18+i*10.52;
       ctx.beginPath();ctx.moveTo(x-.42,y+.3);ctx.lineTo(x,y-.62);ctx.lineTo(x+.42,y+.3);ctx.lineTo(x+.42,y+1.1);ctx.lineTo(x,y+.38);ctx.lineTo(x-.42,y+1.1);ctx.fillStyle='#5385b4';ctx.fill()
     }
     ctx.save();ctx.translate(7.72,20.6);ctx.beginPath();ctx.arc(0,0,.408,0,PI*2);ctx.fillStyle='#323738';ctx.fill();ctx.strokeStyle='#787a76';ctx.lineWidth=.024;for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(0,0,.097+i*.055,0,PI*2);ctx.stroke()}ctx.restore();
     ctx.rotate(PI/2);
   }
   ctx.restore();noise(ctx,15)
 })
}
function sky(scene){
 // Preserve the original random consumption so the rest of the summer
 // streetscape stays in its existing position.
 const data=new Float32Array(256*256);for(let i=0;i<data.length;i++)data[i]=rand();
 const c=makeCanvas(mobile?profile.skyWidth:SKY_WIDTH,mobile?profile.skyHeight:SKY_HEIGHT);skyPixels(c,data);
 const t=mobile?new T.CanvasTexture(c):canvasMap(c,4);t.colorSpace=T.SRGBColorSpace;t.anisotropy=mobile?1:4;t.wrapS=T.RepeatWrapping;
 const geo=new T.SphereGeometry(profile.skyRadius,mobile?48:96,mobile?24:48,0,PI*2,0,SKY_THETA);
 const skyMesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));
 skyMesh.renderOrder=-2;scene.add(skyMesh);return skyMesh
}
export function avenue(scene,block,baked,realStreets=null,obstacles=[]){
 const skyMesh=sky(scene),segments=[-180,-90,0,90,180];
 function plane(tex,x,z,w,h,y=0,lit=true){const m=new T.Mesh(new T.PlaneGeometry(w,h),lit?new T.MeshLambertMaterial({map:tex}):new T.MeshBasicMaterial({map:tex}));m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m}
 if(!realStreets){
 const road=repeatMap(roadTexture(),9);
 const ground=plane(road,14.5,180,421,810);
 road.repeat.x=421/90;road.offset.x=29/90;
 }
 const pavement=painted(512,512,(c,w)=>{
  c.fillStyle='#929696';c.fillRect(0,0,w,w);
  for(let j=0;j<16;j++)for(let i=0;i<12;i++){
   let a=163+rand()*23|0;
   const x=(i-(j%2)/2)*(realStreets?512/11:48)+1;
   c.fillStyle='rgb('+(a+2)+','+a+','+(a-3)+')';c.fillRect(x,j*32+1,realStreets?512/11-1:47,31);
   if(realStreets){
    c.fillStyle='#eee9db55';c.fillRect(x,j*32+1,45,1);
    c.fillStyle='#4f4f4925';c.fillRect(x,j*32+31,45,1)
   }
  }noise(c,14)
 })
 const sidewalk=new T.MeshLambertMaterial({map:repeatMap(pavement,9)}),texStone=repeatMap(pavement.clone(),17)
 const library=new Map(), colors=new Map();
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,8),q=new T.PlaneGeometry(),trs=new T.Object3D(),matte=new T.MeshLambertMaterial({flatShading:true}),baseCol=new T.Color();
 function inst(g,x,y,z,w,h,d,col=0xffffff,ry=0,m=matte,rx=0,rz=0){
   const key=g.id+','+m.id+(mobile?','+Math.floor(x/profile.streetTile)+','+Math.floor(z/profile.streetTile):'');
   if(!library.has(key))library.set(key,{g,m,a:[],c:[]});
   const b=library.get(key);trs.position.set(x,y,z);trs.rotation.set(rx,ry,rz,'YXZ');trs.scale.set(w,h,d);trs.updateMatrix();
   b.a.push(...trs.matrix.elements);baseCol.set(col);b.c.push(baseCol.r,baseCol.g,baseCol.b)
 }
 function box(x,y,z,w,h,d,col,ry=0,m=matte){inst(cube,x,y,z,w,h,d,col,ry,m)}
 function pole(x,z,h,d=.118,c=0x525a60){inst(cyl,x,h/2,z,d,h,d,c)}
 function slab(x,z,w,d,top=.144){box(x,top-.104,z,w,.208,d,0x999b98);inst(q,x,top+.002,z,w,d,1,0xffffff,0,sidewalk,-PI/2)}
 const texGrass=painted(256,256,(c,w)=>{c.fillStyle='#627e3b';c.fillRect(0,0,w,w);noise(c,50)}),grassMat=new T.MeshLambertMaterial({map:repeatMap(texGrass,6)});
 const shadowMap=painted(256,256,c=>{
   const g=c.createRadialGradient(127,127,1,127,127,127);g.addColorStop(0,'rgba(8,25,49,.78)');g.addColorStop(.58,'rgba(8,25,49,.65)');g.addColorStop(1,'rgba(8,25,49,0)');c.fillStyle=g;c.fillRect(0,0,256,256);
 })
 const shadow=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:.62});
 function shade(x,z,w,d,y=.157,rot=0){inst(q,x,y,z,w,d,1,0xffffff,rot,shadow,-PI/2)}
 function signMat(w,h,draw){return new T.MeshBasicMaterial({map:painted(w,h,draw),side:T.DoubleSide})}
 function sign(x,y,z,w,h,angle,m){inst(q,x,y,z,w,h,1,0xffffff,angle,m)}
 // Build reusable sprays of leaves. Alternating exposed and shaded leaflets
 // create depth, while the alpha-tested edges retain real gaps in the crown.
 let leafSeed=93825;
 const pr=()=>((leafSeed=(Math.imul(1664525,leafSeed)+1013904223)>>>0)/4294967296);
 function spray(variant){
  const map=painted(384,384,(g,n)=>{
   const lobes=[];
   for(let k=0;k<75;k++){
    const a=2.40*k+pr()*.58,r=Math.sqrt(pr())*(.68+.24*pr());
    const x=190+164*cos(a)*r,y=189+148*sin(a)*r+17*cos(3*a);
    const reach=18+pr()*19,brightness=pr()*.36+.55*(1-y/n);
    g.lineCap='round';g.strokeStyle=k%2?'#41432a':'#2d3823';
    g.lineWidth=1.3+1.3*pr();g.beginPath();g.moveTo(193,294);
    g.quadraticCurveTo(186+pr()*12+(x-190)*.7,y+(292-y)*.68,x,y);g.stroke();
    lobes.push({x,y,reach,brightness});
   }
   lobes.sort((a,b)=>a.brightness-b.brightness);
   for(let t of lobes){
    const count=31+(pr()*19|0);
    for(let i=0;i<count;i++){
     const a=pr()*PI*2,r=t.reach*Math.sqrt(pr());
     const x=t.x+cos(a)*r*1.13,y=t.y+sin(a)*r*.83;
     const v=Math.max(0,Math.min(1,t.brightness*1.23+.34*pr()+.16*(t.y-y)/t.reach-.31));
     const r0=14+108*v+53*v*v+variant*3,g0=47+114*v+36*v*v,b0=35+30*v+11*v*v;
     const len=3.1+pr()*5.5,wid=len*(.34+pr()*.39);
     g.fillStyle='rgb('+(r0|0)+','+(g0|0)+','+(b0|0)+')';
     g.beginPath();g.ellipse(x,y,len,wid,a*.5+pr(),0,PI*2);g.fill()
    }
   }
  });
  return new T.MeshBasicMaterial({map,alphaTest:.39,side:T.DoubleSide})
 }
 const foliage=[spray(-1),spray(0),spray(1)];
 if(!realStreets){
 // Set off the eaves and the stone signs against the sunlit pavement.
 shade(-151.4,45,21,36,.177);shade(-25.5,-135,15.2,32,.176);
 for(let side of [-1,1]){
   shade(-158.7,45+side*10.55,3.53,3.82,.176);
   shade(-19.72,-135-14*side,8.98,2.7,.174,PI/2+side*.15);
   shade(-21.2,-135-6.61*side,2.14,2.43,.175)
 }
 // Pine sprays along the imperial gardens, beyond the moat.
 for(let k=-62;k<=62;k++){
   const dz=180+k*6.36+pr()*.61,h=6+pr()*6.7;
   if(abs(dz+5)<15)continue;
   for(let m=0;m<7;m++){
    const x=-235.95-pr()*2.64,z=dz+(pr()-.5)*6.7;
    inst(q,x,5.2+h*(.41+.055*m),z,8+pr()*5,4.9+pr()*3,1,m<3?0x7eaeae:0xbbd3b1,-PI/2+pr()-.5,foliage[m%3],pr()-.6,pr()-.5)
   }
 }
 }
 const bark=new T.MeshLambertMaterial({map:painted(128,256,(g,w,h)=>{
  g.fillStyle='#7b6c59';g.fillRect(0,0,w,h);
  for(let k=0;k<480;k++){
   g.fillStyle=k%2?'#96856c71':'#3c362f81';g.fillRect(pr()*w,pr()*h,pr()*3+.6,pr()*36+3)
  }
 })});
 // Extra peripheral branches are painted onto alpha-cut planes at the forks.
 // The branch origin is always aligned to the 3D limb underneath.
 function branchSpray(variant){
  let seed=379+variant*468;
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const map=painted(512,384,(g,w,h)=>{
   g.lineCap='round';
   function twig(x,y,len,a,size,order){
    const dx=cos(a)*len,dy=sin(a)*len;
    g.beginPath();g.moveTo(x,y);
    g.quadraticCurveTo(x+dx*.39-(r()-.5)*len*.34,y+dy*.37,x+dx,y+dy);
    g.strokeStyle=order>2?'#554132':'#534834';
    g.lineWidth=size;g.stroke();
    if(order>0){
     for(let k=0;k<2;k++)twig(x+dx,y+dy,len*(.53+r()*.27),minAngle(a+(k-.46)*(.69+r()*.55)),size*.62,order-1);
    }else{
     for(let k=0;k<46;k++){
      const q=r()*2*PI,d=32*Math.sqrt(r());
      const px=x+dx+d*cos(q),py=y+dy+d*.68*sin(q),t=r()*.42+.37*(1-py/h);
      const R=18+101*t,G=53+125*t,B=26+37*t;
      g.fillStyle='rgb('+(R|0)+','+(G|0)+','+(B|0)+')';
      g.beginPath();g.ellipse(px,py,2.6+r()*5,1.5+r()*1.4,q*.76+r(),0,2*PI);g.fill()
     }
    }
   }
   function minAngle(a){return Math.max(-3.38,Math.min(.13,a))}
   for(let k=0;k<3;k++)twig(256,379,88+26*r(),-2.27+k*.69+.21*r(),5.1,4)
  });
  return new T.MeshBasicMaterial({map,alphaTest:.36,side:T.DoubleSide})
 }
 const branchMaps=realStreets?[branchSpray(0),branchSpray(1)]:[];
 const trunk=new T.CylinderGeometry(.33,.55,1,8,1,true);
 const limb=new T.CylinderGeometry(.15,.49,1,realStreets?4:5,1,true);
 const leafShadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:baked ? .48 : .19,map:painted(256,256,(g,w)=>{
   for(let j=0;j<280;j++){
    const angle=pr()*2*PI,r=102*Math.sqrt(pr()),x=128+r*cos(angle),y=128+r*sin(angle);
    g.fillStyle='rgba(14,33,55,'+(.13+.28*(1-r/110))+')';
    for(let l=0;l<16;l++){
      g.beginPath();g.ellipse(x+pr()*27-14,y+pr()*27-14,3+pr()*9,2+pr()*4,pr()*PI,0,PI*2);g.fill()
    }
   }
 })});
 const grate=new T.MeshLambertMaterial({map:painted(192,192,g=>{
   g.fillStyle='#5a5c56';g.fillRect(0,0,192,192);g.fillStyle='#1e2522';g.fillRect(5,5,182,182);
   for(let i=0;i<30;i++){g.fillStyle='#666a61';g.fillRect(7+6*i,6,2.8,180)}
   for(let i=1;i<4;i++)g.fillRect(6,48*i-2,180,4);
   g.beginPath();g.arc(96,96,37,0,2*PI);g.fillStyle='#2d251e';g.fill()
 })});
 function bush(x,z,size,h,angle,bright,park=false){
   const c=bright?0xf7f8d4:0xa3c6c1;
   for(let a=0;a<3;a++){
    const tilt=a===2?-1.06:(a-.5)*.71;
    inst(q,x,.17+h*(park ? .47 : .63),z,size*1.25,1.6*h,1,a===2?0xfffee5:c,angle+a*1.97,foliage[a],tilt,pr()*.2-.1)
   }
 }
 // Advance the foliage seed for an omitted street slot, without
 // moving trees or changing silhouettes on other blocks.
 function reserveTree(bed){
  const calls=5+6*10+3*3+(bed?3*3:0);
  for(let i=0;i<calls;i++)pr()
 }
 function tree(x,z,y=.146,sc=1){
  const park=y>.155,slim=pr()<.31;
  const scale=sc*(.91+pr()*.22),h=scale*(slim?9.9:8.52)*(park?1.24:1),w=scale*(slim?3.06:4.09)*(park?1.12:1);
  const trunkH=h*.61,tw=scale*(.33+pr()*.13),base=pr()*PI*2;
  const tint=[0xfffee4,0xe7f5ee,0xe3f4cc,0xf6ffd5,0xceefe5][pr()*5|0];
  inst(trunk,x,y+trunkH/2,z,tw,trunkH,tw,0xe0dacf,base,bark);
  if(!park)inst(q,x,y+.011,z,1.47,1.47,1,0xffffff,0,grate,-PI/2);
  shade(x,z,2.9,2.9,y+.018);
  const sx=x-h*.35,sz=z-h*.48;
  inst(q,sx,y+.022,sz,w*2.05,w*2.58,1,0xffffff,.60,leafShadow,-PI/2);
  if(baked&&!park)shade(sx,sz,w*1.7,w*1.92,y+.015,.6);
  for(let k=0;k<(realStreets?6:7);k++){
   const a=base+2.4*k+pr()*.55;
   const reach=w*(.38+pr()*.23)*(1-k*.058),rise=h*(.187+pr()*.069);
   const start=y+h*(.292+.032*k+pr()*.043),end=start+rise;
   const dx=cos(a)*reach,dz=-sin(a)*reach;
   const diameter=tw*(.32+pr()*.13);
   inst(limb,x+dx*.5,start+rise*.5,z+dz*.5,diameter,Math.hypot(reach,rise),diameter,0xcfc6b6,a,bark,0,-Math.atan2(reach,rise));
   const wide=w*(1.21+pr()*.26),tall=h*(.38+pr()*.11);
   const col=k<2?0xabc3c2:k<4?0xd9e8c9:tint;
   if(realStreets&&k<3){
    const t=k===0?.54:.69,dh=tall*(k===0?.65:.71);
    inst(q,x+dx*t,start+rise*t+dh*.48,z+dz*t,wide*.771,dh,1,k===1?0xe7f5df:tint,a-.91+k*.65,branchMaps[k%2])
   }
   inst(q,x+dx,end+tall*.17,z+dz,wide,tall,1,col,a+PI/2+(pr()-.5)*2.24,foliage[k%3],-.18-pr()*.65,pr()*.65-.325)
  }
  for(let k=0;k<3;k++){
   const a=base+k*PI/3;
   inst(q,x,h*(.79+.03*k),z,w*(1.42+pr()*.28),h*.45,1,tint,a,foliage[k],-.32+pr()*.84,pr()*.44-.22)
  }
  if(park){
   for(let k=0;k<4;k++){
    const a=k*1.58+base,r=pr()*1.94+.69;
    bush(x+cos(a)*r,z+sin(a)*r,1.3+pr()*1.1,.68+pr()*.8,a,k%2,true)
   }
  }
  block(x,z,.39,.39)
 }
 function bench(x,z,ry){
  function p(u,v,y,w,d,h,c){box(x+u*cos(ry)+v*sin(ry),y,z-u*sin(ry)+v*cos(ry),w,h,d,c,ry)}
  for(let s of [-1,1])p(s*.774,0,.356,.116,.5,.42,0x4c5558);
  for(let i=-1;i<=1;i++)p(0,.169*i,.596,2.06,.141,.107,0xaf6d3d);
  for(let i=0;i<2;i++)p(0,-.21,.781+i*.18,2.06,.082,.14,0x956139);
  block(x,z,abs(cos(ry))*1.55+.52,abs(sin(ry))*1.55+.52)
 }
 const fakeDark=new T.MeshBasicMaterial({color:0x0c1e38,transparent:true,depthWrite:false,opacity:.33,side:T.DoubleSide});
 function cast(x,z,width,depth,h){
   const p=new T.Vector3(x,0,z),dx=-.51*h,dz=-.7*h,w=width/2,d=depth/2;
   const v=[[x-w,z+d],[x-w+dx,z+d+dz],[x-w+dx,z-d+dz],[x+w+dx,z-d+dz],[x+w,z-d],[x+w,z+d]];
   const coords=[];
   for(let i=2;i<6;i++)for(let j of [0,i-1,i])coords.push(v[j][0],.009,v[j][1]);
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));let obj=new T.Mesh(g,fakeDark);scene.add(obj);return obj
 }
 const bulbs=[];
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)bulbs.push(new T.MeshBasicMaterial({color:0x354043}));
 function board(jp,en,num,jp2){
  return signMat(1024,352,(c,w,h)=>{
   c.fillStyle='#124895';c.fillRect(0,0,w,h);c.strokeStyle='#ecf6ff';c.lineWidth=8;c.strokeRect(7,7,w-14,h-14);
   c.fillStyle='white';c.textAlign='center';c.font='bold 85px sans-serif';c.fillText(jp,415,122,490);c.font='bold 44px sans-serif';c.fillText(en,414,185);
   c.font='bold 57px sans-serif';c.fillText(jp2,797,269,346);c.font='bold 34px sans-serif';c.fillText(num,797,313);
   c.beginPath();c.moveTo(104,275);c.lineTo(104,51);c.lineTo(68,91);c.moveTo(104,51);c.lineTo(141,91);c.lineWidth=17;c.stroke();
   c.beginPath();c.moveTo(104,275);c.lineTo(564,275);c.lineTo(527,238);c.moveTo(564,275);c.lineTo(527,311);c.stroke();
   c.fillStyle='#099552';c.fillRect(694,37,276,108);c.strokeRect(694,37,276,108);c.fillStyle='#fff';c.font='bold 52px sans-serif';c.fillText('首都高',832,107)
  })
 }
 const boards=realStreets?[]:[board('東京駅','Tokyo Sta.','Hibiya','日比谷'),board('神 田','Kanda','Nihombashi','日本橋'),board('皇 居','Imperial Palace','Kanda','神 田'),board('日本橋','Nihombashi','Tokyo Sta.','東京駅')];
 function way(x,z,a,id){
  if(baked)inst(q,x+cos(a)*3.47-3.7,.015,z-sin(a)*3.47-5.1,5.98,1.09,1,0xc5c9d7,a,fakeDark,-PI/2);
  const X=cos(a),Z=-sin(a);pole(x,z,8.33,.195,0x58626a);
  for(let y of [6.641,7.93])box(x+X*2.8,y,z+Z*2.8,5.86,.123,.139,0x62696b,a);
  box(x+X*3.47,7.303,z+Z*3.47,5.96,2.075,.15,0x717979,a);
  sign(x+X*3.47+sin(a)*.08,7.303,z+Z*3.47+cos(a)*.08,5.92,2.036,a,boards[id])
 }
 if(realStreets){
  realStreets(scene,{inst,obstacles,block,box,pole,sign,signMat,tree,reserveTree,bush,shade,bench,cast,way,baked,bulbs,pavement,cyl,q,plane,painted,repeatMap,noise,rand,grassMat,limb,bark,branchMaps,foliage})
 }else{
 for(let x of [-135,-45,45,135])for(let z of [-135,-45,45,135,225,315,405,495]){
  if(x===135&&(z===135||z===225)||x===-135&&z>45)continue;
  slab(x,z,70.8,70.8);
  const park=x===-45&&z===-45;
  if(!park&&baked)cast(x,z,54,55,35+((x+z+360)/90%3)*8);
  for(let r of [-1,1]){
    for(let s of [-1,1]){
     const px=x+r*32.8,pz=z+s*32.8;
     pole(px,pz,1.07,.19,0x6a6d6c);inst(cyl,px,1.0,pz,.195,.114,.195,0xffc338);
    }
    for(let k=-2;k<=2;k++){
      let off=k*12.7;
      const hotelFront=x===-135&&z===45&&r===-1,ryokan=x===-45&&z===-135&&r===1;
      const driveway=k===0;
      if(!driveway)tree(x+off,z+r*33.77);
      if(!driveway)tree(x+r*33.77,z+off);

      if(k%2===0){
       for(let axis=0;axis<2;axis++){
        if(k===0)continue;
        let h=axis?4.45:1,b=axis?1:4.45,bx=axis?x+r*33.76:x+off+4.13,bz=axis?z+off+4.13:z+r*33.76;
        box(bx,.30,bz,b,.33,h,0x838989);
        box(bx,.49,bz,b-.18,.27,h-.18,0x28432b);
        shade(bx,bz,b+.95,h+1.1,.162);
        for(let a=0;a<6;a++)bush(bx+(axis?0:(a-2.5)*.70),bz+(axis?(a-2.5)*.70:0),1.36,.85+pr()*.16,axis?PI/2:0,a%3)
       }
      }
    }
    for(let u of [-28,27]){
     let a=x+r*34.7,b=z+u;
     pole(a,b,7.29,.13,0x4a5661);pole(a,b,1.44,.23,0x323b42);
     box(a+r*1.19,7.29,b,2.51,.105,.113,0x515860);
     box(a+r*2.185,7.2,b,.94,.15,.34,0x5e6a73);
     box(a+r*2.185,7.112,b,.791,.043,.294,0xf5f3de);
    }
    box(x+31.9*r,.157,z,.294,.014,68,0xdfb74c);box(x,.158,z+31.9*r,68,.014,.294,0xdfb74c);
    for(let k=-3;k<=3;k++){
     let a=x+34.99*r,b=z+k*8.6;if(k===0)continue;pole(a,b,.997,.079,0x535a5e);
     if(k<3&&k!==-1)for(let y of [.58,.94])box(a,y,b+4.30,.06,.067,8.63,0x535a5e)
    }
  }
  if(park){
   const x=-62;
   for(let a of [-1,1])for(let b of [-1,1]){
    inst(q,x+a*9.5,.16,z+b*16,13.1,25.9,1,0xffffff,0,grassMat,-PI/2);
    for(let k=0;k<7;k++)tree(x+a*(4.2+rand()*10),z+b*(5.3+rand()*21),.16,.75+rand()*.46);
    bench(x+a*9,z+b*2.77,b===1?PI:0);
   }
   inst(cyl,x,.182,z,7.42,.063,7.42,0xa3a8a7,0);
   inst(cyl,x,.216,z,6.9,.044,6.9,0x67767a,0)
  }
 }
 // Station forecourt, radiating strips of granite and avenues of trees.
 slab(162.3,180,125.4,160.8);
 for(const side of [-1,1]){
  for(let k=-1;k<=1;k++){
   const z=180+side*(39+17*k);
   inst(q,117,.16,z,22,11,1,0xffffff,0,grassMat,-PI/2);
   for(let x of [108,117,126])tree(x,z,.165,.89);
   bench(118,z-side*6.1,side===1?PI:0)
  }
  if(side===1)for(let i=0;i<7;i++){
   let x=102+i*5.8;
   box(x,.155,180,1.15,.013,28,0xc6c4bb);
   pole(x,180+side*12,5.02,.10,0x38424a);box(x,5.28,180+side*12,.21,.52,.21,0xffedc1)
  }
  for(let i=0;i<24;i++)pole(100.5,180+side*(2.5+i*3.13),.91,.15,0x666869);
 }
 // Continuous green space on the imperial side of Hibiya-dori.
 slab(-135,135,70.8,70.8);slab(-135,90,70.8,19.2);slab(-135,315,70.8,250.8);
 slab(-135,515,70.8,110.8);slab(-180,515,20,110.8);
 for(const z of [135,225,315,405,495]){
  for(let a of [-1,1])for(let b of [-1,1]){
   inst(q,-135+16*a,.164,z+16*b,26,26,1,0xffffff,0,grassMat,-PI/2);
   for(let i=0;i<6;i++)tree(-135+a*(5+pr()*23),z+b*(6+pr()*19),.17,.86+pr()*.41);
   bench(-135+a*16,z+b*2.8,b===1?PI:0)
  }
  if(z===135){
    for(const [r,y,h,c] of [[22,.32,.33,0xb5b7b5],[20,.5,.12,0x549dba],[5,.77,.45,0x919b9e],[2.2,1.18,.77,0x6b797d]])inst(cyl,-135,y,z,r,h,r,c);
    for(let i=0;i<23;i++){
     let a=i*PI*2/23;inst(cyl,-135+6*cos(a),1.31,z+6*sin(a),.11,1.55,.11,0xceeeff)
    }
    block(-135,z,20.7,20.7);
  }
 }
 slab(0,-206,392,32.8);slab(0,565,392,30.8);
 slab(-192.7,180,6.54,740);slab(205,180,30.8,739.2,.14);
 for(let k=-9;k<=9;k++){
  if(k%5!==0){tree(k*19.5,-195,.145,1.26);tree(k*19.5,554.1)}
  if(k%2)bench(k*19.5,-192.33,0)
 }
 for(let k=-18;k<=18;k++)if(k%5!==0)tree(-193,180+k*19.5);
 // Stone signs at the two main approaches to the forest.
 const forest=signMat(896,256,(g,w,h)=>{
   g.fillStyle='#252823';g.fillRect(0,0,w,h);g.fillStyle='#f4edda';g.textAlign='center';g.font='94px "Hiragino Mincho ProN",serif';g.fillText('大 手 町 の 森',w/2,128);g.font='40px Georgia, serif';g.fillText('O T E M A C H I    F O R E S T',w/2,205)
 });
 for(const t of [-1,1]){
   const a=t*PI/2,x=-62+t*15.3,z=-45+6.4*t;
   box(x,.87,z,5.76,1.5,.51,0x595752,a);box(x,1.657,z,5.89,.11,.56,0x958d7b,a);sign(x+.26*t,.93,z,4.84,1.27,a,forest);block(x,z,.54,5.8)
 }
 // Direction signs and wayfinding, facing each street
 for(let v of [-90,0,90]){
   way(v-10.16,26,0,1);way(v+10.16,-26,PI,0);
   way(v-10.16,386,0,1);
 }
 for(let n of [-90,0,180,450]){
  way(-64,n+10.16,PI/2,2);
  way(64,n-10.16,-PI/2,n===180?0:3)
 }
 // Eitai-dori, looking west to Otemon. Individual panels hang below a steel gantry.
 const plates=[['赤羽橋  祝田橋','Akabanebashi    Iwaidabashi','301'],['飯田橋  九段下','Iidabashi    Kudanshita','402']].map(([a,b,d],i)=>signMat(896,225,(g,w,h)=>{
   g.fillStyle='#154ba0';g.fillRect(0,0,w,h);g.strokeStyle='#e7f3ff';g.lineWidth=8;g.strokeRect(5,5,w-10,h-10);
   g.fillStyle='#fff';g.textAlign='center';g.font='600 104px Arial, sans-serif';g.fillText(a,i?365:530,117,630);g.font='500 51px Arial, sans-serif';g.fillText(b,i?365:530,187,638);
   const px=i?785:110;g.lineWidth=6;g.beginPath();g.arc(px,109,78,0,2*PI);g.stroke();g.font='bold 61px Arial,sans-serif';g.fillText(d,px,132)
 }));
 const turns=[-1,1].map(d=>signMat(224,224,(g,w,h)=>{
   g.fillStyle='#154ba0';g.fillRect(0,0,w,h);g.fillStyle='#fbfdff';g.translate(w/2,0);g.scale(d,1);g.beginPath();g.moveTo(-65,195);g.lineTo(-65,134);g.quadraticCurveTo(-65,62,8,62);g.lineTo(18,62);g.lineTo(16,24);g.lineTo(89,82);g.lineTo(16,141);g.lineTo(18,102);g.lineTo(-1,102);g.quadraticCurveTo(-27,102,-27,137);g.lineTo(-27,195);g.fill()
 }));
 const ga= -PI/2;
 for(const z of [-10.21,10.21])pole(118,z,7.9,.236,0x404951);
 for(let i=0;i<2;i++){
  box(118,7.03+i*.47,0,.24,.21,20.72,0x404951);
  const z=-6.78+4.48*i;
  box(118,7.77,z,.14,1.09,4.18,0x45525d);
  sign(117.918,7.77,z,4.14,1.052,ga,plates[i]);
  for(const d of [-1,1]){
   box(118,6.44,z+d*1.42,.14,1.30,1.3,0x45525d);
   sign(117.919,6.44,z+d*1.42,1.26,1.26,ga,turns[i]);
   box(118.104,7.17,z+d*1.42,.04,2.32,.084,0x37434b)
  }
 }
 const gateSign=signMat(256,624,(g,w,h)=>{
  g.fillStyle='#174d99';g.fillRect(0,0,w,h);g.strokeStyle='#b2d1e6';g.lineWidth=5;g.strokeRect(7,7,w-14,h-14);
  g.font='600 132px sans-serif';g.fillStyle='#fff';g.textAlign='center';[...'大手門'].forEach((k,i)=>g.fillText(k,98,160+195*i));
  g.translate(192,313);g.rotate(PI/2);g.font='58px Arial,sans-serif';g.fillText('Otemon',0,0)
 });
 for(let [x,z] of [[-168,10.1],[-190,-10.7]]){
  pole(x,z,3.34,.095,0x485259);box(x,2.43,z,.59,1.72,.59,0x384966);
  for(let k=0;k<4;k++)sign(x+sin(k*PI/2)*.3,2.43,z+cos(k*PI/2)*.3,.58,1.67,k*PI/2,gateSign);
 }
 const intersections=new Map();
 function streetName(x,z){
 const key=x+','+z;
 const label=({
  '-180,0':'大手門|Otemon','-90,0':'大手町|Otemachi','0,0':'大手町駅前|Otemachi Sta.',
  '90,0':'大手町二丁目|Otemachi 2','180,0':'呉服橋|Gofukubashi',
  '-180,180':'和田倉門|Wadakuramon','-90,180':'和田倉噴水公園|Wadakura Fountain Park',
  '90,90':'丸の内北口|Marunouchi North','90,180':'東京駅丸の内口|Tokyo Sta. Marunouchi',
  '90,270':'丸の内南口|Marunouchi South','0,180':'行幸通り|Gyoko-dori',
  '0,450':'三菱一号館|Mitsubishi Ichigokan','90,450':'国際フォーラム|International Forum',
  '0,-90':'大手町仲通り|Otemachi Naka-dori','-90,270':'二重橋前|Nijubashimae',
  '0,270':'丸の内仲通り|Marunouchi Naka-dori','-90,450':'馬場先門|Babasakimon',
 })[key]||(z<0?(x>0?'大手町二丁目|Otemachi 2':'大手町一丁目|Otemachi 1'):z<180?'丸の内一丁目|Marunouchi 1':z<450?'丸の内二丁目|Marunouchi 2':'丸の内三丁目|Marunouchi 3');
 if(intersections.has(label))return intersections.get(label);
 const [jp,en]=label.split('|');
 const inter=signMat(384,108,(c,w,h)=>{
  c.fillStyle='#fafafa';c.fillRect(0,0,w,h);c.fillStyle='#184174';c.textAlign='center';c.font='bold 57px sans-serif';c.fillText(jp,192,60,358);c.font='bold 30px Arial,sans-serif';c.fillText(en,192,95,356)
 })
 intersections.set(label,inter);return inter
 }
 for(let {x,z,next} of nodes)for(let i=0;i<4;i++){
   if(!next.some(p=>Math.abs(p.x-x-90*sin(i*PI/2))<.1&&Math.abs(p.z-z-90*cos(i*PI/2))<.1))continue;
   const inter=streetName(x,z);
   const a=i*PI/2,X=cos(a),Z=-sin(a),ox=x-10.335*X-10.335*sin(a),oz=z-10.335*Z-10.335*cos(a);
   pole(ox,oz,6.012,.173,0x565f61);box(ox+2.372*X,5.704,oz+2.372*Z,4.95,.124,.146,0x414952,a);
   const tx=ox+4.84*X,tz=oz+4.84*Z;
   box(tx,5.585,tz,1.691,.644,.359,0x273841,a);
   sign(ox+1.443*X,5.224,oz+1.443*Z,1.904,.521,a,inter);
   for(let j=0;j<3;j++){
    inst(cyl,tx+(j-1)*.511*X+.199*sin(a),5.59,tz+(j-1)*.511*Z+.199*cos(a),.402,.074,.402,0xffffff,a,bulbs[i%2*3+j],PI/2)
   }
 }
 for(const [x,z,w,d] of [[0,-190,380,.44],[45,550,290,.44],[190,-45,.44,289],[190,405,.44,289],[-135,460,88,.44],[-100,505,.44,90]]){
   box(x,.45,z,w,.84,d,0x919998);
   const n=Math.floor(Math.max(w,d)/5.2);
   for(let k=0;k<n;k++)box(x+(w>1?(k-n/2+.5)*5.21:0),.73,z+(d>1?(k-n/2+.5)*5.21:0),w>1?2.55:.49,.24,d>1?2.55:.49,k%2?0xf39d13:0xfbf8ec)
 }
 }
 for(let {g,m,a,c} of library.values()){
  const b=new T.InstancedMesh(g,m,a.length/16);b.instanceMatrix.array.set(a);b.instanceColor=new T.InstancedBufferAttribute(new Float32Array(c),3);
  b.receiveShadow=true;
  b.castShadow=(m===matte&&g!==q)||m===bark||foliage.includes(m);
  b.frustumCulled=mobile;if(mobile)b.computeBoundingSphere();scene.add(b)
 }
 return {update(t,camera){
  skyMesh.position.copy(camera.position);
  let p=t%19;
  for(let i=0;i<2;i++){
    let a=(p+i*9.5)%19;
    bulbs[3*i].color.set(a<8?0x35ffc3:0x213c3a);
    bulbs[3*i+1].color.set(a>=8&&a<9.5?0xffb938:0x473d30);
    bulbs[3*i+2].color.set(a>=9.5?0xff403b:0x512d32)
  }
 }}
}
