import {bendHall} from './hibiyaMesh.js';
import {canvasTexture} from '../render/texture.js';
// C10 — B1 free passage, gates and the two rising links to Mitsubishi B1.
import * as T from '../lib/three.js';
import {facadeTools,plain} from './marunouchi.js';
import {halfWidth as A,gates,forks,turnAt,exitX} from '../sim/access.js';
import {extendPassages} from './districtPassages.js';
import {buildingLink} from './maruPassage.js';
const {PI,abs}=Math,H=PI/2,white=0xffffff,ink=0x293139,steel=0x849099;
const L=50,glow=0xfffef3,ash=0xb9bec0;
export function concourse(scene,block){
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
 const glazing=inked(640,640,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,640);
  ['#333c40','#8caba8','#107888','#2c8e9b','#a3cbd0','#838887'].forEach((c,i)=>t.addColorStop(i*.2,c));
  r(0,0,640,640,t);r(0,151,640,13,'#ffe898ad');r(0,173,640,6,'#fff1bda3');
  for(let j=0;j<8;j++){
   r(j*80,0,4,640,'#211e1c');r(j*80+4,0,2,640,'#788381');
   r(j*80+6,0,10,640,'#e9fff617')
  }
 });
 const oak=inked(512,256,(g,r)=>{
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
 // Reflections and shadows are baked into the surface colours so the walk
 // also works on devices without WebGL.
 for(let i=-53;i<10;i++){
  const z=i*5+2.5;
  const feature=z>=-190&&z<-170||z>=-115&&z<-95;
  horizontal(0,0,z,2*A,5,0xf0efed,paving,1.13,.69);
  if(i%4===0)for(let k=0;k<12;k++){
   horizontal((k-5.5)*A/6,.006,z,A/6,.62,[0xcacac9,0xaaaaab,0xb9b6b2,0xdededd][(k*3+52+i)%4],paving,.083,.083)
  }
  horizontal(0,3.12,z,2*A,5,feature?white:0xd8d8d6,feature?oak:light,1,1,true);
  const beamColor=feature?0x242024:0x393636;
  for(let k=0;k<2;k++){
   const t=z-1.25+k*2.5;
   if(feature||k===0)box(0,3.071,t,2*A,.1,.146,beamColor,light);
   for(const x of [-2.4,-.83,.83,2.4]){
    box(x,3.034,t,.166,.057,.164,beamColor,light);
    box(x,3,t,.131,.018,.129,glow,light)
   }
  }
  if(!feature){
   for(const x of [-2.86,2.86])box(x,3.09,z,.081,.064,4.996,0x4b4b4b,light);
   if(i%3===0)for(let k=0;k<5;k++)box(-1.56+k*.035,3.086,z+.62,.02,.04,1.39,0x646263,light)
  }
  horizontal(2.48,.015,z,.32,5,white,tactile,1,16)
 }
 // The architect's post-renovation photographs show translucent glass
 // above the platform void, framed in bronze on the concourse side.
 for(const z of [-180,-105]){
  for(const s of [-1,1]){
   const frame=0x362c29;
   for(let k=-1;k<=1;k++){
    const t=z+k*6.5;
    panel(s*(A-.065),1.553,t,6.39,2.84,-s*H,white,glazing,1.33,1);
    box(s*(A-.077),1.56,t+3.2,.154,3.12,.175,frame)
   }
   box(s*(A-.077),1.56,z-9.67,.154,3.12,.19,frame);
   if(s<0){
    for(let j=0;j<=50;j++)box(-2.99,.58,z+(j-25)*.38,.048,1.135,.04,frame);
    for(const y of [.17,.92,1.14])box(-2.99,y,z,.077,.074,19.1,frame)
   }
  }
 }
 function flank(s,start,end){
  const z=(start+end)/2,d=end-start;
  panel(s*A,1.56,z,d,3.12,-s*H,white,wall,d/4.8,1);
  box(s*(A-.03),.109,z,.073,.218,d,0x1d2024,light);
  box(s*(A-.052),.22,z,.088,.026,d,0x66686b,light);
  box(s*(A-.04),2.979,z,.095,.234,d,0x24272d,light);
  horizontal(s*(A-.125),.012,z,.25,d,0x373333,paving,.055,d/5)
 }
 flank(-1,-265,-253);flank(-1,-239,-50);flank(-1,-36,50);
 flank(1,-265,-237.05);flank(1,-232.95,-227.05);flank(1,-222.95,-54.55);flank(1,-50.65,-50);
 // Connection by exit 3. The stairs up to the street stay separate.
 horizontal(6.2,0,-52.6,6,3.9,white,paving,1.4,1);
 horizontal(6.2,3.12,-52.6,6,3.9,white,light,1,1,true);
 for(const side of [-1,1]){
  box(6.22,1.54,-52.6+side*1.95,6.02,3.12,.08,0xbdae97);
  box(6.22,.88,-52.6+side*1.83,6.02,.065,.07,steel,light);
  box(6.22,2.985,-52.6+side*1.21,6.02,.065,.18,glow,light);
  box(3.29,1.49,-52.6+side*1.866,.25,2.98,.16,ink)
 }
 panel(9.14,1.56,-52.6,3.91,3.12,-H,white,glazing);
 flank(1,-turnAt,turnAt);

 // Wayfinding, drawn for the model. The signs lead only to modelled routes.
 const cache=new Map();
 hang(3.28,-52.6,-H,direction('明治安田生命ビル','Meiji Yasuda Seimei Bldg.'),3.83);
 function direction(ja,en,n='',arrow='↑',green=false){
  const key=ja+en+n+arrow+green;
  if(!cache.has(key))cache.set(key,inked(1200,192,(g,r,t)=>{
   const exit=/^[135]/.test(n);
   r(0,0,1200,192,exit?'#ffdc56':'#202326');r(0,0,1200,7,'#757778');
   const a=exit?'#282726':green?'#5de5bd':'#ffdb48';
   const span=n?690:952;
   t(arrow,74,94,128,132,a,'center');
   t(ja,172,71,75,span,exit?'#1a1c1d':'#fffef9');t(en,176,147,39,span,exit?'#393428':'#e0e2e4');
   if(n){r(910,23,261,148,a);t(n,1040,100,96,238,exit?'#ffdc56':'#171b20','center')}
  }));
  return cache.get(key)
 }
 function hang(x,z,angle,m,w=3.55,y=2.62){
  const h=w*.16;
  box(x,y,z,abs(angle)===H?.156:w+.07,h+.06,abs(angle)===H?w+.07:.156,0x292a2e,light);
  panel(x+Math.sin(angle)*.081,y,z+Math.cos(angle)*.081,w,h,angle,white,m)
 }
 for(const z of [-255,-211,-163,-104,-64,-18,26]){
  for(const a of [0,PI]){
   const north=a===0;
   const deep=z<-50;
   const m=north?(z===-255?direction('大手町駅・行幸地下通路','Otemachi / Gyoko Gallery','7','↑'):direction('三菱商事ビル・丸ビル','Mitsubishi Corp. Bldg. / Marubiru','5a・b',z===-211?'↗':'↑')):
     deep?direction('明治安田生命ビル','Meiji Yasuda Seimei Bldg.','3'):direction('馬場先通り','Babasaki-dori Ave.','1');
   if(a===0)hang(0,z,0,m);
   else panel(0,2.62,z-.081,3.55,.568,PI,white,m)
  }
 }
 const gateLanes=[-5.25,-3.5,-1.75,0,1.75,3.5,5.25];
 for(const {z,ja,en,step,side:s} of gates){
  horizontal(-11.125,0,z,15.75,14,0xf6f6f6,paving,3,3);
  horizontal(-11.125,3.12,z,15.75,14,0xe3e3e1,light,1,1,true);
  panel(-19,1.56,z,14,3.12,H,white,wall,3,1);
  for(let i=-3;i<=3;i++)box(-11.15,3.067,z+i*2,15.65,.06,.19,glow,light);
  for(let i=-1;i<=1;i++)box(-10+i*3,.012,z,1.82,.015,14,0x818388,light);
  for(const k of [-1,1]){
   const edge=z+7*k,a=k>0?PI:0;
   if(k===s){
    panel(-17,1.56,edge,4,3.12,a,white,wall,1,1);
    panel(-7.125,1.56,edge,7.75,3.12,a,white,wall,1.6,1)
   }else panel(-11.125,1.56,edge,15.75,3.12,a,white,wall,3,1);
   for(const i of [-1,1]){
    box(-6+i*.7,1.46,z+k*6.62,1.4,2.93,.72,0x36383b);
    block(-6+i*.7,z+k*6.62,1.4,.72)
   }
  }
  box(-5.82,2.76,z,1.28,.72,14,0x212327,light);
  panel(-5.16,2.758,z,4.3,.677,H,white,direction(ja,en,'C10','↓',true));
  panel(-6.48,2.758,z,4.24,.674,-H,white,direction('出口・改札外','Way out',s>0?'5a・b':'1・3'));
  for(const d of gateLanes){
   const v=z+d;
   block(-5.87,v,2.49,.49);
   box(-5.87,.444,v,2.49,.888,.49,0x9caaaf);
   box(-5.87,.193,v,2.535,.36,.504,0x596167);
   box(-5.87,.886,v,2.54,.11,.495,0x272d31);
   for(const k of [-1,1]){
    box(-5.87+1.26*k,.686,v,.079,.604,.49,0x30aace,light);
    box(-5.87+1.306*k,.812,v,.026,.203,.38,0x121f22,light);
    box(-5.87+1.325*k,.806,v,.02,.059,.18,0x8cffb2,light);
    box(-5.87+k*.93,.959,v,.323,.041,.31,0x5dbde7,light);
    box(-5.87+k*.53,.908,v,.224,.155,.401,0x111b20)
   }
  }
  const a=z+s*7,len=Math.abs(step-a),mid=(step+a)/2;
  horizontal(-13,0,mid,4,len,white,paving,1,len/5);
  horizontal(-13,3.12,mid,4,len,0xe1e1dd,light,1,1,true);
  box(-13,3.04,mid,.34,.09,len,glow,light);
  for(const k of [-1,1]){
   panel(-13+k*2,1.56,mid,len,3.12,-k*H,white,wall,len/5,1);
   box(-13+k*1.92,.93,mid,.085,.1,len,0xb3b2b3);
   box(-13+k*1.96,.21,mid,.07,.41,len,0x27282c);
   box(-13+k*1.99,-.69,step+2.54*s,.17,7.69,5.15,0x45474b);
   beam([-13+k*1.78,1,step],[-13+k*1.78,-1.65,step+s*4.8],.09,0xb8bec3)
  }
  for(let j=0;j<16;j++){
   box(-13,-.16*j-.13,step+s*(j+.5)*.3,4,.24,.3,0x72757c);
   box(-13,-.16*j,step+s*(j+.1)*.3,4,.023,.039,0xe7e6d9)
  }
  panel(-13,-.3,step+s*4.82,4,7.12,s>0?PI:0,white,wall,1,2);
  horizontal(-13,3.12,step+s*2.46,4,4.92,0x7a7a7a,light,1,1,true);
  const towards=s>0?PI:0;
  for(const d of [z+s*5.61,step-s*2.16])
   hang(-13,d,towards,direction('千代田線 ホーム','Chiyoda Line platforms','B2','↓',true),3.63);
  horizontal(-13,.019,step-s*.66,3.68,.55,white,dots,11,2);
  horizontal(-13,.019,mid,.31,len,white,tactile,1,len*3);
  horizontal(-5.26,.016,z+.875,15.48,.318,white,dots,48,1);
  horizontal(2.48,.021,z+.875,.62,.62,white,dots,2,2)
 }
 buildingLink({scene,box,panel,beam,quad,block,horizontal,inked,direction,hang,paving,light,dots,tactile,wall});
 const c10=(g,t,x,y,size)=>{
  g.beginPath();g.fillStyle='white';g.strokeStyle='#00a77b';g.lineWidth=size*.14;
  g.arc(x,y,size*.47,0,PI*2);g.fill();g.stroke();
  t('C',x,y-size*.164,size*.34,size*.58,'#232d38','center');
  t('10',x,y+size*.158,size*.334,size*.59,'#232d38','center')
 };
 const station=inked(1024,240,(g,r,t)=>{
  r(0,0,1024,240,'#f5f6f4');r(0,205,1024,35,'#00a477');
  c10(g,t,120,106,160);
  t('二重橋前〈丸の内〉',236,79,87,730);
  t('Nijubashimae 〈Marunouchi〉',239,159,43,709)
 });
 const line=side=>inked(768,320,(g,r,t)=>{
  r(0,0,768,320,'#f5f4f0');r(0,0,768,11,'#00a378');
  t('千代田線',35,55,51,300);t('Chiyoda Line',305,56,31,341);
  r(0,88,768,2,'#c7c7c3');r(0,209,768,12,'#009b75');
  for(let i=0;i<3;i++){
   const x=384-side*240*(i-1);
   t(['日比谷','二重橋前','大手町'][i],x,139,34,216,'#2a3941','center');
   t(['Hibiya','Nijubashimae','Otemachi'][i],x,175,20,230,'#464d58','center');
   g.beginPath();g.fillStyle=i===1?'#222d39':'#fafcfb';g.strokeStyle='#00a072';g.lineWidth=7;
   g.arc(x,215,14,0,2*PI);g.fill();g.stroke();
   t(['C 09','C 10','C 11'][i],x,270,29,180,'#242e36','center')
  }
 });
 // Fabricated line diagrams and destination boards. No map image or photo.
 const boards=new Map();
 function sign(n,arrow){
  const key=n+arrow;
  if(boards.has(key))return boards.get(key);
  const mat=inked(1024,196,(g,r,t)=>{
  r(0,0,1024,196,'#f8f7f2');r(0,0,438,196,'#ffcf24');
  t(arrow,17,90,145,147);t('出口',186,74,58,121);t('Exit',193,141,41,102);
  t(String(n),367,106,154,91,'#20272b','center');
  t(n===3?'明治安田生命ビル':'馬場先通り',469,72,66,524);
  t(n===3?'Meiji Yasuda Seimei Bldg.':'Babasaki-dori Ave.',472,146,36,521)
 });
  boards.set(key,mat);return mat
 }
 for(const s of [-1,1]){
  const dest=s<0?3:1,against=s<0?0:PI;
  const straight=sign(dest,'↑'),turn=sign(dest,s<0?'→':'←');
  // End return with the short stair flight on the east side.
  const z=s*47.9;
  if(s>0)panel((exitX+A)/2,1.56,L,exitX-A,3.12,against,white,wall,1,1);
  else panel((exitX+A)/2,1.56,-L,exitX-A,3.12,0,white,wall,1,1);
  panel((A+exitX)/2,1.56,s*turnAt,exitX-A,3.12,against+PI,white,wall,1,1);
  horizontal((exitX+A)/2,0,z,exitX-A,L-turnAt,white,paving,1,1);
  horizontal((exitX+A)/2,3.12,z,exitX-A,L-turnAt,0xd1d5d2,light,1,1,true);
  box(5.3,3.08,z,3.89,.12,.28,glow,light);
  box(7.75,2.655,z,.297,.92,4.21,0x343c40);
  panel(7.59,2.65,z,3.59,.685,-H,white,straight);
  panel(10.53,2.83,z,4.2,5.74,-H,0xd7e7ee,light);
  for(const side of [-1,1]){
   box(9.11,2.019,z+side*1.93,3.31,4,.365,ash);
   beam([7.18,.91,z+side*1.57],[10.4,2.67,z+side*1.57],.066,steel);
   for(let k=0;k<3;k++)box(7.39+k*1.34,.51+k*.735,z+side*1.57,.048,.98,.052,steel)
  }
  for(let j=0;j<10;j++){
   const x=7.665+.3*j,y=.168*(j+1);
   box(x,y/2,z,.302,y,3.58,0x7a8285);box(x-.131,y,z,.047,.02,3.55,0xe2e2d6,light)
  }
  horizontal(4.71,.025,z,4.63,.32,white,dots,14,1);
  horizontal(2.48,.027,z,.635,.635,white,dots,2,2);
  horizontal(6.99,.026,z,.59,2.96,white,dots,2,9);
  hang(2.8,z,-H,straight,3.06);
  hang(0,z-s*4.8,against,turn,3.06);
  for(let j=0;j<2;j++){
   const pos=s*(17.63+j*21.87),side=j?-s:s;if(s===-1&&j===1)continue;
   box(side*(A-.055),1.57,pos,.117,1.048,4.03,0x5c6468);
   panel(side*(A-.122),1.57,pos,3.97,.933,-side*H,white,station);
   box(-side*(A-.061),1.49,pos,.14,1.33,3.01,0x788787);
   panel(-side*(A-.14),1.49,pos,2.941,1.23,side*H,white,line(-side))
  }
 }
 // Recessed maintenance panels, corner guards and ventilation slots.
 for(const [s,z] of [[-1,26],[1,-7],[-1,-30],[1,31],[-1,4]]){
  const x=s*(A-.09);
  box(x,1.24,z,.19,2.48,2.096,0x56616c);
  block(x,z,.19,2.096);
  for(const k of [-1,1]){
   box(x-.109*s,1.218,z+k*.499,.063,2.368,.971,0x9da6a7,light);
   box(x-.166*s,1.065,z+k*.117,.103,.31,.048,ink);
   for(let j=0;j<13;j++)box(x-.158*s,.266+j*.033,z+k*.495,.038,.014,.717,0x444c51)
  }
 }
 for(const z of [-78,-116,-157,-199]){
  for(const s of [-1,1]){
   const zz=z+3*s;
   const m=s>0?station:line(1);
   box(s*3.194,1.56,zz,.117,1.01,3.35,0x2f3235);
   panel(s*3.125,1.56,zz,3.25,s>0?.762:.95,-s*H,white,m)
  }
 }
 extendPassages({box,panel,beam,quad,block,horizontal,inked,paving,light,dots,tactile,wall,oak});
 finish()
}
// Only geometry, per-visit panels and their maps belong to this room.
export function disposeHall(scene){
 const used=new Set();
 scene.traverse(o=>{
  if(!o.isMesh)return;
  o.geometry.dispose();
  if(o.material!==plain&&!used.has(o.material)){
   used.add(o.material);o.material.map?.dispose();o.material.dispose()
  }
 })
}
