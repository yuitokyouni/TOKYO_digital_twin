import {canvasTexture} from '../render/texture.js';
// Station-side galleria and 〇〇広場. Procedural materials, no web images.
import * as T from '../lib/three.js';
const {sin,cos,PI,max,round}=Math,H=PI/2,W=0xffffff,pale=0xe6e3d9,metal=0x838885;
export function paint(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 let seed=93321;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 const text=(s,x,y,size,maxw,c)=>{g.font='600 '+size+'px "Helvetica Neue",Arial,"Noto Sans CJK JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y,maxw)};
 draw(g,rect,text,rand);
 const map=canvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
const solid=()=>new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
function paving(type){
 return paint(512,512,(g,r,t,R)=>{
  const [n,m,base,delta,grain]={
   pavers:[28,40,[125,123,117],25,10],stone:[8,8,[208,204,196],12,23],
   carpet:[8,8,[98,98,94],9,46],oak:[4,22,[195,157,111],25,17],
   ceiling:[8,8,[247,245,238],4,3],wall:[4,8,[199,193,184],11,14]
  }[type],w=512/n,h=512/m;
  r(0,0,512,512,type==='ceiling'?'#ccc9bf':type==='pavers'?'#514c48':'#9b9890');
  for(let i=-1;i<n;i++)for(let j=0;j<m;j++){
   const k=delta*(R()-.5),tone=base.map(c=>round(c+k)),x=(i+(type==='oak'?j%3/3:0))*w,y=j*h;
   const a=type==='oak'?.67:1;
   r(x,y,w-a,h-a,'rgb('+tone.join(',')+')');r(x,y,w-a,.9,'#fffffa3d');
   if(type==='oak')for(let z=0;z<16;z++)r(x+R()*4,y+h*R(),w*(.1+.86*R()),1,R()<.5?'#4b251013':'#ffffec21')
  }
  for(let i=0;i<grain*1000;i++)r(512*R(),512*R(),2,1.6,i%2?'#181a1a19':'#fffff328')
 })
}
export function lettering(s,sub,bg='#262c30',fg='#fffef5'){
 return paint(768,144,(g,r,t)=>{
  r(0,0,768,144,bg);t(s,384,sub?49:76,sub?63:79,726,fg);
  if(sub)t(sub,384,109,31,713,fg)
 })
}
export function materials(){
 const m={solid:solid(),glass:solid()};
 m.glass.transparent=true;m.glass.opacity=.23;m.glass.depthWrite=false;
 for(const s of ['pavers','stone','carpet','oak','ceiling','wall'])m[s]=paving(s);
 m.sky=paint(256,512,(g,r)=>{
  const grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#abd6ee');grad.addColorStop(1,'#fffde9');r(0,0,256,512,grad)
 });
 m.town=paint(512,512,(g,r,t,R)=>{
  r(0,0,512,512,'#e3e7e5');
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
   const x=i*64,y=j*85.34;
   r(x+4,y+2,56,56,'#a0b2b7');r(x+8,y+5,51,48,R()>.5?'#c5d4db':'#b9cad1');
   r(x+33,y+5,2,50,'#e1e5e4');r(x,y+64,64,2,'#b8baba')
  }
 });
 m.direction=lettering('↑  丸の内オアゾ     丸 善','Marunouchi oazo    /    MARUZEN','#1d3534');
 m.back=lettering('↑  JR線   東京駅    丸ノ内線','Tokyo Station    /    Marunouchi Line','#f3c84b','#1e2221');
 m.oazo=paint(576,280,(g,r,t)=>{
  r(0,0,576,280,'#59757a');t('丸 の 内',288,62,37,450,'#fff');
  g.font='165px Arial';g.textAlign='center';g.fillText('o a z o',288,160,470);r(50,250,476,2,'#9ad8e4')
 });
 m.directory=paint(512,370,(g,r,t,R)=>{
  r(0,0,512,370,'#fffef7');r(0,0,512,47,'#68858b');t('o a z o      F L O O R   G U I D E',256,24,22,472,'white');
  ['レストラン','丸善   MARUZEN','〇〇広場    ・    丸善','東京駅    /    地下通路'].forEach((line,j)=>{
   const y=54+78*j;
   t(['5–6','2–4','1','B1'][j],36,y+32,26,58,'#314851');t(line,179,y+16,18,219,'#283639');
   for(let i=0;i<9;i++)r(80+i*23,y+34,16,18+R()*10,['#85adb9','#d7af87','#b6c3ae'][i%3]);
   for(let i=0;i<4;i++){r(303+49*i,y+9,45,39,['#abb3b6','#aabecd','#eecdb1','#8aa5a1'][(i+j)%4]);r(303+49*i,y+52,39,4,'#999')}
   r(14,y+70,485,1,'#8faca9')
  })
 });
 return m
}
function post(k,m,x,z,y,r,h,col){
 const at=(a,b)=>[x+sin(a)*r,y+b,z+cos(a)*r];
 for(let j=0;j<16;j++){
  const a=j*PI/8,b=a+PI/8;
  k.quad(at(a,0),at(b,0),at(b,h),at(a,h),new T.Color(col).multiplyScalar(.77+.2*sin(a)),m.solid);
  k.quad(at(a,h),at(b,h),[x,y+h,z],[x,y+h,z],col,m.solid)
 }
}
function rail(k,m,a,b,y,z){
 const w=b-a,x=(a+b)/2;
 k.box(x,y-.15,z,w,.31,.13,0xb8b6ae,m.solid);
 k.box(x,y+1.115,z,w,.071,.076,0x464841,m.solid);
 k.panel(x,y+.54,z,w,1.06,0,0xa4d5de,m.glass);
 const n=Math.ceil(w/1.8);
 for(let i=0;i<=n;i++)k.box(a+w*i/n,y+.55,z,.045,1.1,.062,metal)
}
export function upper(k,m,n){
 const {box,panel}=k;
 for(const z of [-42,-38])rail(k,m,-1.5,10,0,z);
 for(const z of [-45,-15])rail(k,m,-10,-1.5,0,z);
 for(const [a,b] of [[-45,-42],[-38,-15]]){
  box(-1.5,-.15,(a+b)/2,.1,.31,b-a,metal);
  panel(-1.5,.55,(a+b)/2,b-a,1.1,H,0xc0e1eb,m.glass);
  box(-1.5,1.13,(a+b)/2,.09,.072,b-a,0x484b48);
  for(let z=a;z<b;z+=1.6)box(-1.5,.55,z,.06,1.1,.05,metal)
 }
 // The overhead bridge carries the floor number across the sight line.
 box(4.45,3.01,-40,4.65,.89,.12,0x353330,m.solid);
 const sign=lettering('→   MARUZEN   '+n+'F',['','','書籍    /    Humanities','専門書    /    Business & Science','洋書・文具    /    Café'][n]);
 for(const s of [-1,1]){
  box(4.45+s*1.91,4.06,-40,.031,1.24,.041,metal);
  panel(4.45,3.01,-40+s*.067,4.62,.86,s<0?PI:0,W,s>0?sign:lettering(n+'F   ←    アトリウム','Atrium'))
 }
 for(let z=-43;z<-16;z+=6){
  box(-9.86,1.72,z,.14,2.8,1.28,0x473f3c);
  panel(-9.776,1.74,z,1.19,2.53,H,W,m.directory)
 }
}
function facade(k,m,x,z,w,bottom,h,face=0){
 const {box,panel}=k;
 panel(x,bottom+h*.5,z,w,h,face,W,m.town,w/18,h/19);
 const count=Math.round(w/1.65);
 for(let i=0;i<=count;i++){
  const t=w*(i/count-.5);
  box(x+cos(face)*t,bottom+h*.5,z-sin(face)*t,.103,h,.13,0x8e9e9b)
 }
 for(let i=0;i<h;i+=3.5)box(x,bottom+i,z,Math.abs(cos(face))*w+.12,.092,Math.abs(sin(face))*w+.12,0xb0b5b2)
}
function cafe(k,m){
 const {box,panel,solid}=k;
 const span=11.95,z=-52.18;
 box(9.92,2.42,z,.12,4.85,span,0xddb77e,m.solid);
 box(8.5,3.76,z,2.9,.15,span,0xd7b37b,m.solid);
 for(let i=0;i<23;i++)box(8.54,3.64,z+(i-11)*.52,2.76,.07,.094,0xb18f5b);
 box(7.25,3.61,z,.22,.97,span,0x302e2d,m.solid);
 panel(7.12,3.59,z,4.08,.7,-H,W,lettering('STARBUCKS','', '#302e2d'));
 for(const t of [-58.15,-54,-50.36,-46.23])box(7.32,1.57,t,.23,3.14,.19,0xbd9365);
 for(const t of [-56,-52,-48]){
  box(8.44,.5,t,.94,1,3.65,0xa37850);box(8.44,1.03,t,1.12,.096,3.74,0xe6c99a);
  box(8.44,1.24,t,.38,.36,.5,0x383630);
  for(let i=0;i<3;i++){
   box(9.77,2.38,t+(i-1)*1.06,.08,.99,1,0x393c37);
   for(let j=0;j<6;j++)box(9.714,2.67-j*.103,t+(i-1)*1.06,.04,.02,.66-j%2*.18,0xe4daba,m.solid)
  }
 }
 box(7.9,1.65,z,.04,3.29,span,0xe5b674,m.glass);
 for(const [x,v] of [[3.8,-55.1],[4,-51.83],[3.7,-48.14]]){
  post(k,m,x,v,0,.067,.69,0x514b43);post(k,m,x,v,.68,.49,.064,0xbb9670);solid(x,v,.91,.91);
  for(const s of [-1,1]){
   post(k,m,x+s*.75,v,0,.067,.44,metal);post(k,m,x+s*.75,v,.44,.295,.074,0x5f5147);
   solid(x+s*.75,v,.55,.55)
  }
 }
}
function square(k,m){
 const {box,panel,solid,quad}=k;
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)post(k,m,(i-2)*2.8,-46-j*2.8,.002,.265,.005,i%2===j%2?0xb5b6ad:0x979790);
 // West wall and independently drawn monochrome study in the ceramic panel bay.
 panel(-7.265,5,-52.215,12.44,10,H,W,m.wall,3,2);
 const art=paint(768,360,(g,r,t,R)=>{
  r(0,0,768,360,'#343434');
  for(let i=0;i<54;i++){
   const x=R()*768,y=R()*360;
   g.fillStyle=['#575758','#d1cfc8','#848485','#afaeaa','#292929','#deded7'][i%6];
   g.beginPath();g.moveTo(x,y);g.lineTo(x-40+R()*235,y-130+R()*60);
   g.lineTo(x+R()*114,y+R()*141);g.lineTo(x-39-R()*41,y+14);g.closePath();g.fill()
  }
  for(let i=0;i<5;i++){
   const u=i*154+62,v=98+70*R();g.strokeStyle='#272726';g.lineWidth=6;
   g.beginPath();g.ellipse(u,v,46,18,i*.92,0,2*PI);g.stroke()
  }
  for(let x=0;x<768;x+=32)r(x,0,1,360,'#1716152a');
  for(let y=0;y<360;y+=32)r(0,y,768,1,'#1515142a')
 });
 box(-7.135,2.76,-52.2,.25,3.77,7.99,0x2c2e2b);
 panel(-7,2.76,-52.2,7.8,3.57,H,W,art);
 for(const z of [-49.73,-54.5]){
  for(const t of [-1,1])box(-4.83,.2,z+t*1,.72,.4,.14,0x595652);
  for(let i=0;i<9;i++)box(-5.31+i*.12,.439,z,.111,.124,2.8,0xc29966);
  solid(-4.83,z,1.08,2.8)
 }
 for(const z of [-57,-47.36]){
  post(k,m,-6.33,z,0,.39,.47,0x696158);solid(-6.33,z,.78,.78);
  for(let i=0;i<24;i++){
   const a=2.4*i,d=.43-.01*i;
   k.beam([-6.33,.39,z],[-6.33+sin(a)*d,.92+i*.044,z+cos(a)*d],.102,[0x5b7246,0x82945b,0x4d6a4e][i%3])
  }
 }
 cafe(k,m);
 facade(k,m,0,-58.52,14.44,0,11.2);
 box(0,3.82,-58.19,14.49,1.09,.36,0xafc1bf,m.solid);
 panel(0,3.85,-57.99,3.84,.87,0,W,lettering('〇〇広場','O O   P L A Z A','#afc1bf','#34454c'));
 quad([-7.3,10.8,-46],[7.3,10.8,-46],[7.3,10.8,-58.55],[-7.3,10.8,-58.55],0xc4bfb3,m.ceiling,3,3);
 for(const s of [-1,1]){
  facade(k,m,s*7.29,-52.22,12.44,s<0?10:4.11,s<0?1:7,H);
  box(s*8.61,5.5,-46.04,2.8,11,.13,0xb1aaa1,m.wall,4,4)
 }
 box(0,20.05,-46.17,20,18.6,.35,0xbab6ae,m.wall,4,4);
 box(0,10.91,-46,20,.43,.74,0xe4e1db);
}
function spine(k,m){
 const {box,panel,quad,beam}=k;
 for(let i=0;i<10;i++){
  const x=i*2-10,Y=x=>28.7-x*x*.019;
  quad([x,Y(x),0],[x+2,Y(x+2),0],[x+2,Y(x+2),-46],[x,Y(x),-46],W,m.sky,1,1);
  beam([x,Y(x)-.2,0],[x,Y(x)-.2,-46],.126,0xdfe9e8)
 }
 // Exposed tied steel trusses under the skylight.
 for(let z=0;z>=-46;z-=4.6){
  beam([-10,25.6,z],[10,25.6,z],.18,0xc0c6c5);
  for(let i=-10;i<10;i+=2){
   const y=x=>28.4-.019*x*x;
   beam([i,y(i),z],[i+2,y(i+2),z],.172,0xb1bdbb);
   for(const j of [i,i+2])beam([i+1,25.6,z],[j,y(j),z],.111,0xf1f1e9)
  }
 }
 for(const side of [-1,1]){
  const x=side*10.22,base=side>0?19.2:0;
  panel(x,(base+29)*.5,-23,46,29-base,H,0xdad4c9,m.wall,10,(29-base)/4.6);
  for(let y=19.2;y<=24.1;y+=4.8)for(let j=0;j<12;j++){
   const z=-2-j*3.82;
   box(10*side,y+1.88,z,.26,3.66,3.57,0x464c50,m.solid);
   panel(9.852*side,y+1.88,z,3.36,3.49,H,0xb5c4c8,m.town,.26,.21);
   box(9.79*side,y+.19,z,.7,.26,3.72,0xc6c2b9)
  }
 }
}
export function court(k,m){
 const {box,panel,quad,solid,beam}=k;
 square(k,m);spine(k,m);
 // Vestibule, glazed entrance and multiple-height hotel return.
 facade(k,m,0,.35,20,0,29,PI);
 for(const s of [-1,1]){
  box(s*3.67,1.78,0,.15,3.56,.38,metal);
  box(s*6.63,1.61,-.17,5.79,3.22,.053,0x94b7b9,m.glass)
 }
 box(0,3.56,-.27,8,.29,1.64,0x646761);
 panel(0,3.58,-1.115,4.8,.64,PI,W,lettering('東京駅   丸の内北口','Tokyo Station   /   North Exit'));
 for(const [b,y,w] of [[-8.5,2.4,17],[-7.45,7.2,15]]){
  panel(10.05,y,b,w,4.8,-H,0xdad7ce,m.wall,w/4,1);
  for(let i=0;i<5;i++){
   const v=-1.69-i*2.85;
   box(9.95,y-.22,v,.2,4.02,2.65,0x3c4749,m.solid);
   panel(9.835,y-.22,v,2.44,3.8,-H,0xb2b3a0,m.town,.21,.32);
   box(9.81,y-1.87,v,.31,.41,2.69,0x5d635f)
  }
 }
 // Broad bands of daylight through the louvres. Keep the paving joints
 // underneath continuous and the diagonal lattice shadows independent.
 const shaft=m.solid.clone(),shade=m.solid.clone();
 Object.assign(shaft,{transparent:true,opacity:.29,depthWrite:false});
 Object.assign(shade,{transparent:true,opacity:.16,depthWrite:false});
 function band(a,b,z,u,v,color,material,y){
  quad([a,y,z],[b,y,z+u],[b,y,z+u-v],[a,y,z-v],color,material)
 }
 band(-10,-1.3,-15.7,0,29.6,0x142232,shade,.003);
 for(let i=0;i<6;i++){
  const z=-2.8-i*6.05;
  for(let j=0;j<5;j++){
   const x=-2.48+j*1.93;
   for(let a=0;a<2;a++)band(x,x+1.82,z-j*.54-a*2.61,-.51,2.52,0xfffbed,shaft,.007)
  }
 }
 // Recessed display vitrines opposite the atrium and hanging exhibition
 // banners across the bookstore's double-height entrance.
 for(let i=0;i<3;i++){
  const v=-32.1+i*2.1;
  const poster=paint(224,320,(g,r,t)=>{
   const c=['#632b31','#f6f0dd','#275361'][i],fg=i===1?'#173c48':'#fff9ea';
   r(0,0,224,320,c);
   for(let j=0;j<7;j++){
    g.fillStyle=['#a54836','#f0c482','#7b9f93','#f4e7d1','#b08967'][(i+j)%5];
    g.beginPath();g.arc(116+sin(j*2)*52,132+cos(3*j)*55,23+j,0,PI*2);g.fill()
   }
   t('MARUZEN',112,23,18,174,fg);t(['洋 書 展','本 と 旅','絵 本 の 世 界'][i],112,245,25,208,fg);
   t(['WORLD BOOKS','TRAVEL','EHONS'][i],112,286,16,190,fg)
  });
  box(10.48,6.85,v,.055,2.86,1.97,0x554c43);
  panel(10.44,6.85,v,1.94,2.83,-H,W,poster);
  for(const s of [-1,1])box(10.44,8.66,v+s*.83,.015,.93,.015,0x615950)
 }
 const flag=paint(270,384,(g,r,t)=>{
  r(0,0,270,384,'#f6f4ec');r(12,12,246,360,'#171716');r(15,15,240,354,'#f6f4ec');
  g.fillStyle='#1e2020';g.beginPath();g.arc(135,137,96,0,2*PI);g.fill();
  g.fillStyle='#f7f7f3';g.beginPath();g.arc(135,137,89,0,2*PI);g.fill();
  g.textAlign='center';g.font='bold 146px Georgia,serif';g.textBaseline='middle';g.fillStyle='#151818';g.fillText('M',135,139,165);
  t('MARUZEN',135,290,40,211,'#1d2123');t('B O O K S    1 – 4 F',135,335,15,202,'#343132')
 });
 box(8.92,5.59,-21.24,2.1,2.94,.129,0x696965);
 for(const s of [-1,1])panel(8.92,5.6,-21.24+.076*s,2.04,2.89,s>0?0:PI,W,flag);
 for(const h of [4.17,7.02])beam([8,h,-21.24],[10.11,h,-21.24],.086,0x594f40);
 // Lattice screen above the shop fronts, bridge soffits, and a return
 // over the lift shafts high above the public fourth floor.
 for(let j=0;j<22;j++){
  const z=-1.25-j*2.06;
  box(-10,11,z,.26,22,.078,0x747472);
  if(j%2)for(let f=0;f<4;f++)box(-9.82,f*4.8+3.77,z,.33,.13,4.12,0xbdb6a5);
 }
 for(let f=1;f<=4;f++){
  const h=4.8*f;
  box(-5.75,h-.24,-15.135,8.55,.52,.39,0xb5b2a9);
  if(f===4){
   box(-5.76,h-.12,-30,8.48,.29,30,0xbfbfb7);
   box(4.25,h-.15,-40,11.5,.29,4,0xbfbfb7)
  }
  for(let j=0;j<6;j++)box(-9+j*1.4,h-.515,-15.2,.49,.038,.062,0xfff8dc,m.solid)
 }
 for(const x of [-1.08,-.88,1.08,1.28])box(x,.012,-22.9,.043,.014,45.75,0xbabcb4,m.solid);
 for(const z of [-4.7,-18.18,-43.9]){
  for(const x of [-8.84,8.88]){
   if(x<0&&z===-18.18)continue;
   post(k,m,x,z,0,.53,25.66,0xcdc9c2);solid(x,z,1.02,1.02);
   post(k,m,x,z,0,.565,.28,0x686c68);
   band(x-.57,x+.56,z+.5,-.05,1.08,0x192029,shade,.013)
  }
 }
 for(let z=-10;z>-44;z-=6.4){
  box(-9.91,2.2,z,.23,4.4,6.19,0x4c5351,m.solid);
  panel(-9.78,2.03,z,5.93,3.82,H,0x819393,m.town,.6,.2);
  for(let i=0;i<5;i++)box(-9.76,2.25,z-3.1+i*1.55,.12,4.4,.091,0x46433b)
 }
 // Suspended luminous fins at the Tokyo Station end.
 for(let i=0;i<7;i++){
  const z=-4.6-i*2.45;
  for(let j=0;j<4;j++){
   const x=-1.98-j*1.95;
   beam([x,12.9,z],[x,25.73,z],.022,metal);
   box(x,12.94,z,1.89,.096,2.4,0x97958a,m.solid);
   for(let l=0;l<11;l++)box(x+sin(l*12.42)*.85,12.88,z+cos(l*4.5+i)*1.08,.096,.031,.11,0xfffce7,m.solid)
  }
 }
 box(9.36,3.75,-15.93,.31,2.51,2.12,0x1e282a);
 panel(9.192,3.77,-15.93,2.04,2.39,-H,W,m.oazo);
 // Wayfinding from both directions before the B1 ramp.
 for(const [z,y,w,l] of [[-7.8,3.45,3.9,lettering('↓  B1   東京駅','Tokyo Station    /    Underground')],[-24.25,3.1,4.41,lettering('↑  2F  3F  4F','Shops    /    MARUZEN')]]){
  const x=z< -10?-7.16:-6;
  box(x,y,z,w,.74,.094,0x232b30);
  panel(x,y,z+.054,w,.71,0,W,l);panel(x,y,z-.054,w,.71,PI,W,l);
  const h=z<-10?4.5:12.94;
  for(const s of [-1,1])box(x+s*w*.45,(h+y)*.5,z,.038,h-y,.04,metal)
 }
}
