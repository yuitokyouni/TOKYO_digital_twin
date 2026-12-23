// Street-scale interpretations of five Marunouchi buildings.
// Origin is the centre of each lot. Public door faces +Z and sits at z=26.
import * as T from '../lib/three.js';
import {forum} from './forum.js';
import {museumGarden} from './museumGarden.js';
import {frontage} from './frontage.js';
const {sin,cos,PI,abs,hypot,round}=Math, H=PI/2;
const materials=new Map();
function surface(name,w,h,draw,lit=false){
 if(materials.has(name))return materials.get(name);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');let seed=395;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,l,b,col)=>{g.fillStyle=col;g.fillRect(x,y,l,b)};
 draw(g,w,h,rect,rand);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const mat=new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map,vertexColors:true});
 materials.set(name,mat);return mat;
}
const plain=new T.MeshLambertMaterial({vertexColors:true});
function masonry(brick){
 return surface(brick?'red-brick':'tile',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,brick?'#704539':'#bab9b3');
  const n=brick?26:16,m=brick?12:8,a=w/m,b=h/n;
  for(let j=0;j<n;j++)for(let i=-1;i<m;i++){
   const k=round((R()-.5)*(brick?38:10)),x=(i+.5*(j%2))*a,y=j*b;
   r(x+1,y+1,a-1.65,b-1.75,brick?'rgb('+(159+k)+','+(70+k*.5)+','+(49+k*.5)+')':'rgb('+(233+k)+','+(230+k)+','+(220+k)+')');
   r(x+1,y+1,a-3,1.2,'#fff8d120');
  }
  for(let i=0;i<6600;i++)r(R()*w,R()*h,1+R()*3,1.1,R()<.5?'#1311111c':'#ffeed921')
 },true)
}
function glass(type){
 return surface('glass-'+type,512,512,(g,w,h,r,R)=>{
  const shop=type==='retail',rail=type==='post',forum=type==='blue',bronze=type==='bronze';
  const n=shop||rail?4:8,m=shop?1:rail?2:4;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=w/n,b=h/m,x=a*i,y=b*j;
   const t=g.createLinearGradient(x,y,x+.1*a,y+b);
   const colors=shop?['#2e3536','#c4a87b','#454d4d','#19292e']:rail?['#162122','#304046','#657780','#2b393d']:forum?['#1f4c61','#427d8d','#a9c3c6','#376882']:bronze?['#262d30','#534e47','#809191','#3b403e']:['#1a374b','#4d7186','#869faa','#304459'];
   colors.forEach((col,k)=>t.addColorStop([0,.27,.78,1][k],col));
   r(x,y,a,b,t);r(x,y,a,b,R()>.44?'#111e2725':'#ddf1ff0c');
   if(shop){
    r(x+8,y+46,98,8,'#fff2b6');r(x+31,y+88,70,4,'#ffeab2');r(x+45,114,45,3,'#ffebb2');
    if(i%2){r(x+22,152,81,228,'#806452');for(let k=0;k<11;k++)r(x+22+k*7,152,4,227,'#c5b181')}
    else {r(x+9,187,73,130,'#292f32');r(x+14,193,63,116,'#9b8064');r(x+16,194,59,92,'#e5dcc0')}
    r(x,351,a,9,'#e8e7e76d');r(x,366,a,3,'#ffffff77');r(x,472,a,36,'#142529');
   }else if(rail){
    for(let k=1;k<4;k++){r(x+a*k/4,y,4,b,'#131c20');r(x,y+b*k/4,a,4,'#11191b')}
    r(x+3,y+3,a-6,13,'#0b1119dd');
   }else{
    if(R()<.35&&!forum){let low=b*(.2+.42*R());r(x,y,a,low,'#bdc7c25a');for(let l=4;l<low;l+=4)r(x,y+l,a,1,'#17232441')}
    // Slender split mullions, recessed spandrels and top-edge shadows.
    if(!forum){
     r(x,y+b*.81,a,b*.16,bronze?'#4a443f':'#374e5a');
     r(x,y+b*.81,a,3,'#0f1d24aa');r(x,y+b*.86,a,1.8,'#fff3cc52');
     r(x+a*.5,y,1.8,b*.82,'#10161998');r(x+a*.5+2,y,1,b*.82,'#d1eeea91')
    }
    r(x+5,y+6,2,b-8,'#000b1541');r(x+8,y+6,a-8,6,'#0d1b2139');
    if(R()>.35){r(x+a*.63,y+12,a*.22,b*.62,'#efffff0b');r(x+a*.63,y+12,1,b*.62,'#fffefc21')}
    if(R()>.58)r(x+6,y+12,a-11,2,R()>.5?'#ffefbd':'#b9d5e2');
    r(x,y+2,a,5,'#17222e77');
   }
   r(x,y,shop?6:3,b,rail?'#10181b':'#17292f');r(x+3,y,2,b,'#d5e4e86a');r(x,y,a,3,'#122129');r(x,y+b-3,a,2,'#8a9699');
  }
 })
}
const titles={
 kitte:['KITTE','丸 の 内','#313536','#fff8e8'],post:['JP　東京中央郵便局','TOKYO CENTRAL POST OFFICE','#faf8ef','#2e3337'],
 museum:['三菱一号館美術館','MITSUBISHI ICHIGOKAN MUSEUM, TOKYO','#2a2927','#f3e9d0'],
 forum:['東京国際フォーラム','TOKYO INTERNATIONAL FORUM','#193642','#f9feff'],
 maru:['丸 ビ ル','MARUNOUCHI BUILDING','#514239','#ffedcb'],
 shin:['新 丸 ビ ル','SHIN-MARUNOUCHI BUILDING','#302c28','#efd8b6']
};
function plaque(kind){
 return surface('plate-'+kind,768,160,(g,w,h,r)=>{
  const [jp,en,bg,ink]=titles[kind];r(0,0,w,h,bg);g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=ink;g.font=(kind==='kitte'?'bold 108px Arial':'600 77px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif');g.fillText(jp,w/2,59,w-56);
  g.font='30px Georgia,serif';g.fillText(en,w/2,132,w-56);
  if(kind==='post'){r(28,24,127,76,bg);g.fillStyle='#ce3119';g.font='italic bold 76px Arial';g.fillText('JP',91,64)}
  else if(kind!=='forum'){r(0,2,w,2,'#b49b68');r(0,155,w,2,'#b49b68')}
 })
}
function stationClock(){
 return surface('jp-clock',384,384,(g,w,h,r)=>{
  r(0,0,w,h,'#f2f1eb');g.translate(192,192);
  for(const [d,col] of [[184,'#4a5055'],[175,'#23272a'],[165,'#e0e1dc']]){
   g.fillStyle=col;g.beginPath();g.arc(0,0,d,0,2*PI);g.fill()
  }
  for(let i=0;i<60;i++){g.rotate(PI/30);r(i%5?-1.7:-5,-156,i%5?3.4:10,i%5?8:23,'#242528')}
  for(let [a,b] of [[-.924,103],[1.05,135]]){g.save();g.rotate(a);r(-6,-b,12,b+19,'#11181d');g.restore()}
  g.fillStyle='#302e29';g.beginPath();g.arc(0,0,13,0,2*PI);g.fill()
 })
}
function museumWindow(){
 return surface('arch',256,512,(g,w,h,r)=>{
  r(0,0,w,h,'#a04e3a');r(2,87,252,421,'#d9c9ac');r(15,95,226,413,'#302e2b');
  for(let j=0;j<2;j++){g.fillStyle=j?'#2e3031':'#e1ceb4';g.beginPath();g.arc(128,125,j?109:126,PI,2*PI);g.fill()}
  const t=g.createLinearGradient(0,32,0,493);t.addColorStop(0,'#1b252b');t.addColorStop(.47,'#3c505b');t.addColorStop(1,'#17232c');
  r(28,125,200,366,t);g.fillStyle=t;g.beginPath();g.arc(128,125,100,PI,2*PI);g.fill();
  for(let i=0;i<4;i++)r(26,123+i*94,206,7,'#b8aa93');
  for(let i=0;i<3;i++)r(74+50*i,126,6,365,'#a39581');
  for(let i=-2;i<=2;i++){g.save();g.translate(128,126);g.rotate(i*PI/6);r(-3,-100,6,100,'#bdae94');g.restore()}
  r(22,466,208,27,'#242b2a');r(5,496,246,13,'#cec6b8')
 })
}
// Station-side public entrance, looking west. The office entrance facing
// Gyoko-dori and its historic bronze doors are a different part of the building.
// https://office.mec.co.jp/storage/buildings/011401/gallery/011401_gallery_12_org_a.jpg
// https://happyfull.net/seikatsubouei/maru-buil-access.pdf p.1, steps 3–4
// https://www.tannpouki.jp/wp-content/uploads/2022/04/image-139.jpg
function stationEntrance({box,beam,quad,panel,solid,arch}){
 const white=0xffffff,pale=0xe8dac7,edge=0xbaa994,bronze=0x423935;
 // The public passage continues behind the doors. Recessed lighting and
 // the narrower ceiling bays recede into the arcade, above a free aisle.
 const passage=surface('maru-station-passage',1024,512,(g,w,h,r,R)=>{
  const grad=(y,H,palette)=>{
   const t=g.createLinearGradient(0,y,0,y+H);
   palette.forEach((c,i)=>t.addColorStop(i/(palette.length-1),c));r(0,y,w,H,t)
  };
  grad(0,384,['#1c1b1a','#5f5547','#877c6c','#ad9b7d','#5c5345']);
  grad(384,128,['#83745c','#c2b89f','#7c7369']);
  for(const s of [-1,1])for(let i=0;i<7;i++){
   const x=512+s*(106+62*i);
   r(x-30,180,60,239,i%2?'#44392f':'#211d19');
   r(x-27,210,54,193,i%2?'#66584b':'#786e61');
   r(x-27,387,54,20,'#4d493e');
   for(let j=0;j<9;j++)r(x-28+j*6,227,2,127,'#302d2a72');
   r(x-27,206,54,3,'#fff2c4');
   for(let j=0;j<2;j++)r(x-16+j*29,233,6,5,'#f5dfb0');
   r(x-11,302,23,58,R()>.5?'#958b7a':'#47413d');r(x-9,306,19,52,'#e5e2d551')
  }
  for(let j=0;j<=5;j++){
   const t=.765**j,L=round(512-136*t),U=1024-L,T=round(365-267*t),B=round(365+86*t);
   r(L,T,U-L,B-T,'#524637');
   r(L+6,T+8,U-L-12,B-T-15,'#877454');
   r(L+8,T+13,U-L-16,B-T-20,'#40392f');
   if(j<5){
    for(let i=0;i<4;i++){
     const y=T+37+25*i;
     for(const x of [L+17,U-34])r(x,y,17,20,'#8c7655')
    }
    for(let i=0;i<3;i++)r(L+(i+1)*(U-L)/4-3*t,T+18,6*t,3*t,'#fffadc')
   }
   for(let i=1;i<=5;i++)r(L+(U-L)*i/6-5*t,T+4,10*t,5*t,'#fff2ce');
   for(const x of [L,U-13]){
    r(x,T+9,13,B-T-8,'#b4a187');r(x,T+8,2,B-T-6,'#ffeac9');
    r(x+8,T+12,5,B-T-13,'#766857')
   }
  }
  const ramp=g.createLinearGradient(0,368,0,463);
  ramp.addColorStop(0,'#958774');ramp.addColorStop(1,'#c0b9a4');
  g.fillStyle=ramp;g.beginPath();g.moveTo(488,380);g.lineTo(536,380);g.lineTo(655,459);g.lineTo(369,459);g.fill();
  for(let j=0;j<6;j++){
   const x=488+j*8;
   r(x,311,8,71,'#aea78e');r(x,311,1,71,'#494f4e');r(x+1,338,6,28,'#ddd1b9');
   r(x,321,8,1,'#534e46');r(x,354,8,1,'#534e46');r(x,376,8,1,'#534e46')
  }
  for(let j=0;j<6;j++){
   const d=8*1.54**j;
   r(512-1.5*d,377+d,3*d,.92,'#514a402e')
  }
  for(const k of [-2,-1,1,2]){
   g.strokeStyle='#302d2740';g.beginPath();g.moveTo(512+7*k,382);g.lineTo(512+69*k,460);g.stroke()
  }
  for(const x of [72,267,754,942]){
   r(x-21,0,46,430,'#a59b89');r(x-14,0,23,431,'#c5b396');r(x+23,0,8,430,'#655745');
   r(x-19,423,48,21,'#665447')
  }
  for(let i=0;i<17;i++)r(i*64,113,18,5,'#fff1c7');
  for(const x of [137,249,789,917]){
   r(x,0,2,183,'#27221e');r(x-12,182,25,28,'#815c36');r(x-9,186,19,26,'#f5d298');r(x-7,190,15,19,'#fffadc')
  }
  for(let i=0;i<40;i++)r(i*26,465,2,46,'#3f3a3529');
  for(const x of [325,704]){r(x-15,312,31,110,'#403b35');r(x-12,317,25,64,'#bdb3a6');r(x-12,317,25,9,'#57463d')}
 });
 const reflection=surface('maru-station-reflection',512,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#17272d','#45616c','#72919c','#484641','#899192'].forEach((c,i)=>t.addColorStop([0,.42,.6,.78,1][i],c));r(0,0,w,h,t);
  for(let i=0;i<22;i++){
   const x=i*24;
   r(x,238,20,152,'#393b3d92');r(x+5,264,12,112,'#767a7d87');r(x,320,20,5,'#e2e2dc73')
  }
  for(const x of [6,195,446])r(x,0,4,h,'#e7f0ee77')
 });
 reflection.transparent=true;reflection.opacity=.292;reflection.depthWrite=false;
 const pitch=4.82,base=3.09,rx=2.03,ry=2.16;
 // Local coordinates inherit the building's nonuniform scale. Keep the
 // stone piers behind the existing pedestrian collision boundary.
 panel(0,2.866,24.172,14.42,5.667,0,white,passage);
 box(0,.075,24.89,14.67,.065,1.475,edge);
 box(0,5.611,24.921,15.16,.246,1.358,pale);
 box(0,5.697,24.99,15.32,.115,1.32,edge);
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=pitch*i;
  box(x,1.565,24.893,.758,3.096,1.493,pale);
  box(x,.231,24.918,.813,.36,1.503,edge);
  box(x,.442,24.921,.791,.072,1.47,pale);
  for(let j=1;j<7;j++)panel(x,.41+j*.392,25.651,.756,.012,0,edge);
  box(x,3.057,24.89,.803,.104,1.519,edge);
  box(x,4.331,24.92,.777,2.502,1.414,pale);
  for(let j=1;j<=5;j++){
   const h=.407*j,run=rx*(1-Math.sqrt(1-(h/ry)**2));
   const outer=Math.abs(i)>1;
   panel(x-(outer?Math.sign(i)*run*.5:0),3.12+h,25.649,.773+run*(outer?1:2),.011,0,edge)
  }
 }
 for(const k of [-1,0,1]){
  const x=k*pitch,N=20;
  // A continuous stone spandrel over deep curved reveals.
  const rim=i=>[x-rx*cos(PI*i/N),base+ry*sin(PI*i/N),25.633];
  for(let j=0;j<N;j++){
   const a=rim(j),b=rim(j+1);
   quad(a,b,[b[0],5.57,b[2]],[a[0],5.57,a[2]],pale)
  }
  arch(x,base,24.804,0,rx,ry,.076,.854,edge,N);
  arch(x,base,24.803,0,rx+.079,ry+.079,.127,.864,pale,N);
  arch(x,base,24.752,0,rx-.077,ry-.072,.086,.092,bronze,N);
  for(let j=1;j<N;j+=2){
   const a=PI*j/N;
   beam([x-rx*cos(a),base+ry*sin(a),25.672],[x-(rx+.215)*cos(a),base+(ry+.215)*sin(a),25.672],.011,edge)
  }
  panel(x,2.789,24.717,4.085,5.487,0,white,reflection);
  // Dark, narrow window framing continues above the glazed door set.
  for(let j=-4;j<=4;j++){
   const u=j*.494,Y=base+ry*Math.sqrt(1-(u/rx)**2);
   const y=j%2===0||k!==0?.09:2.04;
   beam([x+u,y,24.817],[x+u,Y,24.817],j%2===0?.067:.036,bronze)
  }
  for(const y of [.163,2.089,3.092,4.193]){
   const d=y<=base?rx:rx*Math.sqrt(1-((y-base)/ry)**2);
   beam([x-d,y,24.828],[x+d,y,24.828],.068,bronze)
  }
 }
 // The commercial entrance has a shallow bronze transom, not the large
 // two-line plaque used on the other sides.
 for(const u of [-1.948,-.977,0,.977,1.948]){
  beam([u,.127,24.915],[u,2.053,24.915],.055,0x726254)
 }
 for(const y of [.166,2.048])beam([-1.989,y,24.91],[1.989,y,24.91],.083,bronze);
 for(const u of [-.977,.977])for(const s of [-1,1]){
  const x=u+.078*s;
  beam([x,.568,25.055],[x,1.314,25.055],.039,0xc6ad84);
  for(const y of [.612,1.27])beam([x,y,24.929],[x,y,25.064],.029,0x998061)
 }
 for(const y of [.943,.977]){
  for(let j=-31;j<=31;j++)panel(j*.061,y,24.979,.037,.013,0,0xf1eedf)
 }
 box(0,2.29,25.113,4.047,.32,.934,0x362e27);
 box(0,2.46,25.121,4.079,.056,1.006,0x786551);
 const mark=surface('maru-station-mark',512,96,(g,w,h,r)=>{
  g.textAlign='center';g.textBaseline='middle';
  g.font='600 69px "Noto Serif CJK JP",serif';g.fillStyle='#ece4cf';g.fillText('丸 ビ ル',256,46,435)
 });
 mark.alphaTest=.33;
 panel(0,2.29,25.59,1.297,.274,0,white,mark);
 solid(0,25.04,9.82,1.28)
}
function facadeTools(scene,block,kind,x,z,rotation){
 const root=new T.Group();root.name=titles[kind]?.[0]??kind;root.position.set(x,0,z);root.rotation.y=rotation;scene.add(root);
 const bins=new Map(),color=new T.Color(),co=cos(rotation),si=sin(rotation);
 function solid(a,b,w,d){block(x+a*co+b*si,z-a*si+b*co,abs(co)*w+abs(si)*d,abs(si)*w+abs(co)*d)}
 function quad(A,B,C,D,c,m=plain,u=1,v=1,u0=0,v0=0){
  if(!bins.has(m))bins.set(m,{p:[],c:[],uv:[],i:[]});
  const b=bins.get(m),k=b.p.length/3;color.set(c);
  for(const p of [A,B,C,D]){b.p.push(...p);b.c.push(color.r,color.g,color.b)}
  b.uv.push(u0,v0,u0+u,v0,u0+u,v0+v,u0,v0+v);b.i.push(k,k+1,k+2,k,k+2,k+3)
 }
 function panel(X,Y,Z,w,h,a,c,m=plain,u=1,v=1,u0=0,v0=0){
  const i=w*cos(a)/2,j=w*sin(a)/2,l=Y-h/2,r=Y+h/2;
  quad([X-i,l,Z+j],[X+i,l,Z-j],[X+i,r,Z-j],[X-i,r,Z+j],c,m,u,v,u0,v0)
 }
 function box(X,Y,Z,w,h,d,c,m=plain,u=0,v=0){
  const a=X-w/2,b=X+w/2,l=Z-d/2,r=Z+d/2,top=Y+h/2,base=Y-h/2;
  const f=v?h/v:1;
  for(const k of [-1,1]){
   panel(X,Y,Z+k*d/2,w,h,k>0?0:PI,c,m,u?w/u:1,f);
   panel(X+k*w/2,Y,Z,d,h,k*H,c,m,u?d/u:1,f)
  }
  quad([a,top,r],[b,top,r],[b,top,l],[a,top,l],c);
  quad([a,base,l],[b,base,l],[b,base,r],[a,base,r],c)
 }
 function beam(A,B,w,c){
  const start=new T.Vector3(...A),end=new T.Vector3(...B),dir=end.clone().sub(start).normalize();
  const dx=new T.Vector3(0,1,0);if(abs(dir.y)>.96)dx.set(1,0,0);
  dx.cross(dir).normalize().multiplyScalar(w*.5);
  const dy=dir.clone().cross(dx);let a=[],b=[];
  for(let [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
   const p=dx.clone().multiplyScalar(i).addScaledVector(dy,j);
   a.push(start.clone().add(p).toArray());b.push(end.clone().add(p).toArray())
  }
  for(let k=0;k<4;k++)quad(a[k],a[(k+1)%4],b[(k+1)%4],b[k],c)
 }
 function finish(){
  for(let [m,b] of bins){
   const g=new T.BufferGeometry();
   for(let [n,v,l] of [['position',b.p,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(n,new T.Float32BufferAttribute(v,l));
   g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,m);mesh.castShadow=!m.transparent;mesh.receiveShadow=true;root.add(mesh)
  }
 }
 return {box,quad,beam,solid,panel,finish}
}
export function marunouchi(scene,block,kind,x,z,rotation=0,ground=.155){
 if(kind==='forum')return forum(scene,block,{facadeTools,surface,glass});
 const {box,quad,beam,solid,panel,finish}=facadeTools(scene,block,kind,x,z,rotation);
 const {slab,lathe,arch,display,wallLamps,door,opal}=frontage({box,quad,beam,panel},surface);
 const kit=kind==='kitte',shin=kind==='shin',dark=0x25323a,cream=0xe4dfd3,edge=0xaaa89e,gold=0xb49667,white=0xffffff;
 const face=(n,a,y,d,w,h,c,m=plain,u=1,v=1)=>panel(a*cos(n*H)+d*sin(n*H),y,d*cos(n*H)-a*sin(n*H),w,h,n*H,c,m,u,v);
 const pier=(n,a,y,d,w,h,t,c)=>box(a*cos(n*H)+d*sin(n*H),y,d*cos(n*H)-a*sin(n*H),n%2?t:w,h,n%2?w:t,c);
 function portal(top,trim,cap,style=kind){
  const h=top-1.7,classic=kind==='museum',metal=kit?0x72848b:0x58432e;
  // Recessed vestibule with projecting fascia, lit soffit and glazed double doors.
  if(classic)panel(0,h/2+.1,24.98,8.86,h,0,white,glass('post'),.75,.5);
  for(const t of [-1,1]){
   const x=4.73*t;
   if(kit){
    slab(x,top*.5,25.08,.68,top,1.25,.21,white,masonry(false),3.5,2);
   }else{
    lathe(x,25.12,[[.12,.48],[.45,.48,metal],[.53,.39,gold],[.67,.33,trim],[top-.54,.28,trim],[top-.44,.36,gold],[top-.24,.43,trim],[top,.43,metal]],10);
   }
   for(let j=0;j<3;j++)beam([x+t*(.15+j*.13),.46,25.58],[x+t*(.15+j*.13),h,25.58],.063,metal)
  }
  door(0,25.29,0,8.64,h);
  wallLamps(0,25.29,0,4.23,h*.69);
  slab(0,top-.82,25.1,9.84,1.7,1.06,.41,cap);
  panel(0,top-.82,25.645,8.34,1.54,0,white,plaque(style));
  slab(0,top+.08,25.09,11.24,.24,2.13,.59,trim);
  slab(0,h+.05,25.54,10.57,.12,1.57,.48,metal);
  box(0,h-.03,25.97,9.26,.042,.13,white,opal);
  for(let n=-4;n<=4;n++){
   beam([n*1.06,h-.024,24.31],[n*1.06,h-.024,26.22],.076,metal);
   if(n%2)box(n*1.06,h-.053,25.52,.27,.041,.25,white,opal)
  }
  for(const d of [24.6,25,25.4,25.8])beam([-5,d===24.6?h+.22:h+.13,d],[5,d===24.6?h+.22:h+.13,d],.07,trim);
  if(classic)arch(0,top+.06,24.64,0,5.07,1.33,.24,.56,trim,16);
  solid(0,25.04,9.82,1.28)
 }
 if(kind==='museum'){
  // L-shaped three-storey brick frontage and a steep hipped slate roof.
  const red=0x964632,stone=0xe1cdb0,slate=0x344149;
  function wing(X,Z,w,d){
   const a=X-w/2,b=X+w/2,l=Z-d/2,r=Z+d/2;
   solid(X,Z,w+.42,d+.42);
   box(X,7.36,Z,w,14.52,d,white,masonry(true),6.5,4.45);
   for(let y of [.62,5.06,9.58,14.36])box(X,y,Z,w+.41,y<1?1:.23,d+.41,stone);
   box(X,14.62,Z,w+.78,.32,d+.78,slate);
   const W=w>d?4:5.2,D=w>d?5.2:4;
   const A=[a,14.77,r],B=[b,14.77,r],C=[b,14.77,l],E=[a,14.77,l],F=[a+W,19,r-D],G=[b-W,19,r-D],I=[b-W,19,l+D],J=[a+W,19,l+D];
   quad(A,B,G,F,slate);quad(B,C,I,G,slate);quad(C,E,J,I,slate);quad(E,A,F,J,slate);quad(F,G,I,J,0x1d272e);
   for(let i of [-1,1])for(let j of [-1,1]){
    box(X+i*(w/2-.19),7.48,Z+j*(d/2-.19),.78,14.48,.78,red);
    for(let n=0;n<15;n++)box(X+i*(w/2-.19),.98+n*.91,Z+j*(d/2-.19),.88,.32,.93,stone)
   }
   for(let n=0;n<4;n++){
    const width=n%2?d:w,depth=(n%2?w:d)/2,nx=sin(n*H),nz=cos(n*H),N=Math.floor(width/3.55);
    for(let j=0;j<N;j++){
     const u=(j-(N-1)/2)*width/N,cx=X+nx*(depth+.044)+nz*u,cz=Z+nz*(depth+.044)-nx*u;
     for(let k=0;k<3;k++){
      if(k===0&&n===0&&X===0&&abs(u)<5.65)continue;
      const y=2.88+k*4.43;
      panel(cx,y,cz,1.87,3.23,n*H,white,museumWindow());
      if(k===0&&(n===0||n===1)){
       arch(cx,y+.824,cz,n*H,.759,.71,.15,.14,stone,8);
       for(let t of [-1,1]){
        const ux=cx+t*.835*nz,uz=cz-t*.835*nx;
        beam([ux,y-1.51,uz],[ux,y+.85,uz],.137,stone)
       }
      }
      box(cx,y-1.59,cz,n%2?.52:2.17,.163,n%2?2.17:.52,stone)
     }
    }
   }
  }
  // The vertical limb of the L runs along the east (station) side.
  // Its counterpart to the west is the open garden, facing the clock.
  wing(15.8,-17.04,17.8,54.66);wing(0,17.45,49.8,14.32);
  for(let t of [-1,1]){
   for(let j=0;j<3;j++){
     const u=t*(5.2+j*7.1);
     box(u,16,21.67,2.05,2.24,2.42,slate);
     panel(u,16.08,22.9,1.33,1.89,0,white,museumWindow());
     for(let s of [-1,1])beam([u+s*1.23,16.72,22.86],[u,17.83,22.86],.22,stone);
     box(u+1.45,18.44,15.9,1.3,5.3,1.68,red);
     box(u+1.45,21.05,15.9,1.67,.38,1.97,stone)
   }
   beam([t*5.3,14.83,24.86],[0,18.67,24.86],.36,stone)
  }
  quad([-5.1,14.73,24.69],[5.1,14.73,24.69],[.01,18.44,24.69],[-.01,18.44,24.69],white,masonry(true),1.72,.74);
  panel(0,16.21,24.72,1.6,2.11,0,white,museumWindow());
  portal(4.94,stone,0x462e21);
  museumGarden({quad,solid},surface,ground);
 }else{
  const stone=kit?0xe9e7dd:shin?0x6c5d50:0xc8a586;
  const trim=kit?0xbfc1bc:shin?0x302e29:0x967758;
  const low=kit?23.82:shin?30.62:28.92;
  const top=kit?113:shin?127:114;
  const mat=glass(shin?'bronze':'sky');
  solid(0,-.56,50.66,50.46);
  display(0,-.56,49.58,49.26,5.8,kit?1:shin?2:0);
  slab(0,.33,-.56,50.12,.43,49.7,.56,trim);
  const floors=kit?4:6,step=(low-5.76)/floors;
  slab(0,(5.76+low)*.5,-.56,50,low-5.76,49.62,.69,kit?white:stone,masonry(false),6.25);
  for(let n=0;n<4;n++){
   const centre=n%2?25:n===0?24.25:25.37;
   for(let i=-5;i<=5;i++){
    const u=i*4.48;
    if(abs(i)>0||n!==0){
     const X=u*cos(n*H)+(centre-.096)*sin(n*H),Z=(centre-.096)*cos(n*H)-u*sin(n*H);
     if(n===0&&abs(i)===1)continue;
     if(kit||n!==0){
      pier(n,u,2.97,centre-.096,kit?.58:.77,5.82,.76,stone);
      pier(n,u,.57,centre-.096,kit?.71:.92,.88,.9,trim);
      if(n===0)for(let h of [1.03,2.34,3.71,5.04])pier(n,u,h,centre-.096,.6,.039,.78,trim)
     }else{
      lathe(X,Z,[[.14,.53],[.53,.53,trim],[.64,.45,gold],[.74,.38,trim],[4.43,.345,stone],[4.58,.47,trim],[5.72,.51,stone]],8);
     }
    }
    if(!kit)pier(n,u,(low+5.7)*.5,centre+.18,shin?.49:.94,low-5.58,.61,stone)
   }
   for(let i=0;i<floors;i++){
    let y=5.76+step*(i+.5);
    if(kit){
     for(let j=-6;j<=6;j++){
      if(n===0&&i===3&&j===0)continue;
      face(n,j*3.8,y,centre+.035,3.19,2.88,white,glass('post'),.25,.5);
      pier(n,j*3.8,y-1.47,centre+.095,3.49,.115,.19,0x949696)
     }
    }else{
     face(n,0,y,centre+.052,48.72,step*.82,white,mat,3.125,.25);
     pier(n,0,y-step*.43,centre+.11,49,.31,.35,trim)
    }
   }
   if(!kit&&n===0)for(let k=-5;k<5;k++){
    if(k===-1||k===0||(kind==='maru'&&(k===-2||k===1)))continue;
    const U=(k+.5)*4.48;
    if(shin){for(let t of [-1,1])beam([U+t*1.83,3.24,centre+.12],[U+t*1.11,4.5,centre+1.04],.094,gold)}
    else arch(U,3.46,centre-.22,0,2,1.53,.36,.68,stone,11);
   }
   if(n%2){
    pier(n,0,5.43,centre+.12,9.82,1.91,.69,trim);
    face(n,0,5.43,centre+.483,9.45,1.88,white,plaque(kind))
   }
  }
  for(let h of [5.69,low-.15])slab(0,h,-.56,51.08,.41,50.62,.91,stone);
  if(kit){
   panel(0,low-step*.5,24.33,3.57,3.57,0,white,stationClock());
   panel(0,low+1.15,24.37,9.18,1.92,0,white,plaque('post'));
   box(0,low+1.15,24.16,9.36,2,.36,stone);
   for(let t of [-1,1]){
    box(15.75*t,4.18,24.15,9.54,1.92,.48,0x2a3031);
    panel(15.75*t,4.18,24.618,8.96,1.72,0,white,plaque(t<0?'post':'kitte'))
   }
  }else{
   // Set-back terrace parapets on the bronze building; lintel arcade on the ochre one.
   for(let i=0;i<(shin?3:1);i++){
    box(0,low+.55+i*1.48,-.68,49.83-i*2.2,1.31,49-i*2,0x354047);
    box(0,low+1.21+i*1.48,-.68,50.03-i*2.2,.17,49.3-i*2,stone)
   }
   for(let t of [-1,1])for(let j=0;j<4;j++){
    const q=t*(6.72+4.48*j);
    if(shin){
     slab(q,4.86,24.42,3.83,.31,2.28,.43,trim,plain,5,1);
     box(q,4.69,24.58,3.36,.063,1.67,white,opal)
    }else{
     if(kind!=="maru"||j>0)box(q,5.49,24.52,4.1,.16,.79,gold)
    }
   }
  }
  if(kind==='maru')stationEntrance({box,beam,quad,panel,solid,arch});
  else portal(5.47,kit?0xb4bab9:gold,trim);
  const W=kit?42:shin?37.55:39.4,D=kit?36:shin?40:34,dz=kit?-5.7:-2.8;
  const pitch=(top-low)/round((top-low)/3.81);
  box(0,(low+top)/2,dz,W,top-low,D,white,mat,W/2.88,pitch*4);
  for(let t of [-1,1]){
   const count=kit?17:shin?19:13;
   for(let i=0;i<=count;i++){
    const u=i/count-.5;
    box(W*u,(top+low)/2,dz+t*D*.5,kit?.14:shin?.34:.61,top-low,.51,kit?edge:stone);
    box(t*W*.5,(top+low)/2,dz+D*u,.51,top-low,kit?.15:shin?.33:.58,kit?edge:stone)
   }
  }
  for(let y=low+pitch;y<top-.5;y+=pitch)box(0,y,dz,W+.29,kit?.17:shin?.36:.58,D+.29,trim);
  box(0,top,dz,W+.58,.68,D+.58,stone);box(0,top+1.94,dz,W-3,3.29,D-3,dark);
  for(let j=0;j<7;j++)box(0,top+.5+j*.49,dz,W-2.75,.132,D-2.75,edge)
 }
 finish()
}
export {surface, plain, masonry, glass, facadeTools};
