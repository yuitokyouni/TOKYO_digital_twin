// Gyoko-dori Underground Gallery, rising westward from Tokyo Station.
// https://www.sunskyroom.jp/akasaka/pdf/route_tokyo_to_nijubashimae.pdf
// The hall and stair dimensions fit the two existing underground scenes.
import * as T from '../lib/three.js';
const {sin,cos,PI}=Math,H=PI/2,S=[-1,1],white=0xffffff,black=0x21242a,bronze=0x574b3e,iron=0x767773;
export function drawGyokoEast({box,panel,beam,quad,block,slab,inked,paving,light,dots,wall,ceiling}){
 const z=-288,high=2.88,low=.64;
 const granite=inked(640,640,(g,r)=>{
  r(0,0,640,640,'#c2b7a3');
  let seed=68;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  for(let i=0;i<52000;i++)r(rand()*640,rand()*640,1+rand()*2,1+rand()*2,i%2?'#332a2159':'#fffce481');
  for(let j=0;j<6;j++){
   const y=j*640/6;
   r(0,y,640,2,'#584e42b0');r(0,y+2,640,1,'#ffffecd0');
   for(let i=0;i<3;i++)r(i*640/3+(j%2)*100,y,1.7,107,'#635a4bad')
  }
 });
 const bronzeArch=inked(192,896,(g,r)=>{
  r(0,0,192,896,'#413326');g.strokeStyle='#b8a47a';g.lineWidth=3;
  for(const a of [0,96,192]){
   g.beginPath();g.arc(a,184,78,PI,2*PI);g.stroke();
   for(const s of S)r(a+s*78,184,2,712,'#bba787')
  }
  for(const y of [53,250,651,832])r(0,y,192,2,'#bba787')
 });
 function banner(c){
  return inked(160,640,(g,r,t)=>{
   r(0,0,160,640,c);r(3,3,154,634,'#ffffff09');
   g.strokeStyle='#ffffff33';g.lineWidth=2;
   for(const a of [0,80,160]){g.beginPath();g.arc(a,123,48,PI,2*PI);g.stroke();r(a+48,123,2,493,'#ffffff33')}
   const name='行幸地下ギャラリー';
   for(let i=0;i<name.length;i++)t(name[i],105,158+i*49,42,46,'#fff4db','center');
   g.translate(42,598);g.rotate(-H);t('Gyoko-dori Underground Gallery',0,0,23,502,'#f1e7cf')
  })
 }
 const flags=[banner('#7b3729'),banner('#235567')];
 const directions=(jp,en,tag)=>inked(928,144,(g,r,t)=>{
  r(0,0,928,144,'#242729');r(6,6,126,132,'#eeb940');
  t('↑',69,72,82,81,'#1a2026','center');t(jp,163,47,54,585,'#fff9ec');
  t(en,165,109,30,590,'#ece8de');t(tag,839,71,62,138,'#efcb6f','center')
 });
 const tokyo=directions('東京駅・丸ノ内線','Tokyo Station / Marunouchi Line','M17');
 const gyoko=directions('行幸地下ギャラリー・二重橋前駅','Gyoko Gallery / Nijubashimae Sta.','C10');
 const collection=inked(416,544,(g,r,t)=>{
  r(0,0,416,544,'#e6dbc4');
  for(let i=0;i<7;i++){
   const x=[62,219,341,74,390,145,286][i],y=[115,26,130,352,316,495,445][i];
   for(let j=0;j<5;j++){
    g.beginPath();g.arc(x,y,(5-j)*15,0,2*PI);g.fillStyle=['#b0744f','#792c23','#dfbf87','#904338','#65342c'][(i+j)%5];g.fill()
   }
  }
  r(0,186,416,117,'#efe5d6');t('行幸地下ギャラリー',208,221,35,378,'#413029','center');
  t('GYOKO-DORI UNDERGROUND GALLERY',208,269,16,373,'#413029','center')
 });
 const name=inked(544,176,(g,r,t)=>{
  r(0,0,544,176,'#c7bca7');
  t('行幸地下ギャラリー',272,53,56,514,'#342a23','center');
  t('Gyoko-dori Underground Gallery',272,126,31,515,'#342a23','center')
 });
 // Each coffer has a warm rim diffusing into a neutral central panel.
 const luminous=inked(384,384,(g,r)=>{
  r(0,0,384,384,'#d9d3c7');
  for(let i=0;i<4;i++){
   g.save();g.translate(192,192);g.rotate(i*H);
   const q=g.createLinearGradient(0,-192,0,-56);q.addColorStop(0,'#fffce6');q.addColorStop(.23,'#fff4deda');q.addColorStop(1,'#ffefd600');
   r(-192,-192,384,136,q);g.restore()
  }
 });
 function floor(a,b,y,w){
  slab((a+b)/2,y,z,b-a,w,0xece1cd,paving,(b-a)/8,w/7.2);
  for(let x=a+1.19;x<b;x+=3)slab(x,y+.005,z,.107,w,0x817a6d,light)
 }
 floor(196,207,high,12.8);floor(212,224,low,12.8);
 slab(210,6,z,28,12.8,0xb4aa99,light,1,1,true);
 for(let i=0;i<7;i++)for(const j of [-1,0,1]){
  const x=198+4*i,w=j?3.28:4.28,v=z+4.27*j;
  for(const [p,h,c] of [[0,5.76,0x776e61],[.08,5.793,0xd2c7b7],[.17,5.83,0x998c78],[.25,5.89,0xfff5dc]]){
   const length=3.61-p,depth=w-p;
   for(const s of S){
    box(x+s*length/2,h,v,.09,.15,depth+.09,c,light);
    box(x,h,v+s*depth/2,length,.15,.09,c,light)
   }
  }
  slab(x,5.94,v,3.37,w-.24,white,luminous,1,1,true)
 }
 for(const s of S){
  const a=s<0?0:PI;
  panel(210,3.32,z+s*6.4,28,5.36,a,0xd4c6ad,granite,7,1.75);
  for(const [x,y,w] of [[201.5,high,11],[218,low,12]])
   box(x,y+.105,z+s*6.36,w,.21,.08,0x575248,light);
  for(const x of [198.8,201.9,215.6,219.1]){
   const y=x<207?4.41:2.23;
   box(x,y,z+6.35*s,2.87,2.68,.08,bronze,light);
   panel(x,y,z+6.30*s,2.76,2.56,a,0xd6ded1,wall);
   if(x===215.6||x===198.8)panel(x,y,z+6.29*s,1.48,1.98,a,white,collection);
   else {
    panel(x,y,z+6.29*s,1.82,.59,a,white,name);
    for(const t of S)box(x+t*1.31,y,z+6.28*s,.043,2.54,.047,0xaea08c,light)
   }
   panel(x,y+1.25,z+6.28*s,2.74,.057,a,0xffefd3,light)
  }
  // Side returns and lintel around the actual 4.9 m transfer to the station.
  panel(224,3.32,z+s*4.425,3.95,5.36,-H,white,granite,1,1.75);
  box(223.82,2.24,z+s*2.53,.42,3.2,.15,bronze,light)
 }
 panel(224,4.89,z,4.9,2.22,-H,white,granite,1.3,.76);
 box(223.79,4.04,z,.45,.55,5.07,0x5c5951,light);
 panel(223.55,4.04,z,4.23,.52,-H,white,tokyo);
 // The chrome studs on these landings are flush with the warm stone.
 const studs=inked(100,100,(g,r)=>{
  r(0,0,100,100,'#968b7c');
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
   r(5+i*20,6+j*20,13,13,'#615446');r(5+i*20,4+j*20,11,11,'#dbd0ae');r(5+i*20,4+j*20,11,4,'#fffadd')
  }
 });
 for(const [a,b,y] of [[196,206.33,high],[212.67,224,low]]){
  for(let j=0;j<4;j++){
   const d=.072*(j-1.5),v=z+d,turn=204.22-d;
   const strip=(x,t,w,l)=>{
    box(x,y+.014,t,w,.017,l,0x897457,light);
    box(x,y+.024,t,w-.01,.01,l-.01,0xffdfa1,light)
   };
   if(y===high){
    strip((a+turn)/2,v-1.75,turn-a,.033);
    strip(turn,v-.875,.033,1.75);
    strip((turn+b)/2,v,b-turn,.033)
   }else strip((a+b)/2,v,b-a,.033)
  }
  const x=y===high?b:a;
  slab(x,y+.012,z,.44,2.77,white,studs,1.4,8);
  for(const s of S)slab(x,y+.026,z+s*2.32,.4,1.29,white,studs,1.3,4)
 }
 // Full stone drums, moulded caps, bronze inserts and double-sided pennants.
 for(const s of S)for(const x of [199,205.65,213.55,219.85]){
  const y=x<207?high:low,v=z+s*(x===219.85?4.36:4.08),h=6-y,R=.68;
  block(x,v,2*R,2*R);
  const profile=[[0,.75],[.19,.75],[.23,R],[h-.58,R],[h-.55,.723],[h-.47,.723],[h-.44,R],[h-.26,R],[h-.18,.798],[h,.798]];
  for(let i=0;i<24;i++){
   const angle=i*PI/12;
   const at=(t,[alt,r])=>[x+sin(t)*r,y+alt,v+cos(t)*r];
   const shade=Math.round(205+28*cos(angle)+12*sin(2*angle))*0x010101;
   for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j],u=angle+PI/12;
    quad(at(angle,a),at(u,a),at(u,b),at(angle,b),shade,granite,1/24,(b[0]-a[0])/3.3,i/24,a[0]/3.3)
   }
  }
  panel(x,y+h/2,v-s*.69,.67,h-.46,s===1?PI:0,white,bronzeArch);
  if(x===205.65||x===213.55){
   if(x===213.55)panel(x,y+1.56,v-s*.697,.59,.83,s===1?PI:0,white,collection);
   const side=x===205.65?-1:1;
   panel(x+side*.693,y+1.53,v,.929,.3,H*side,white,name);
   box(x,5.48,v+s*.99,.046,.047,1.04,bronze);
   for(const f of S)panel(x+.018*f,4.49,v+s*1.136,.596,1.89,H*f,white,flags[s<0?0:1])
  }
  // Dark cast brackets visually link the round capitals to the soffit.
  if(x===213.55||x===205.65){
   const p=t=>[x,4.76+1.02*sin(t),v-s*(1.76-1.06*cos(t))];
   for(let l=0;l<8;l++)beam(p(l*PI/16),p((l+1)*PI/16),.04,bronze);
   for(let l of [2,4,6]){const q=p(l*PI/16);beam(q,[x,5.8,q[2]],.03,bronze)}
   beam(p(PI/2),[x,5.78,v],.045,bronze)
  }
 }
 const glass=new T.MeshBasicMaterial({transparent:true,opacity:.27,depthWrite:false,vertexColors:true,side:T.DoubleSide});
 const automatic=['','↓','↑'].map(ok=>inked(144,336,(g,r,t)=>{
  r(0,0,144,336,'#17201b');g.beginPath();g.arc(72,73,58,0,2*PI);
  g.fillStyle=ok?'#17201b':'#da281d';g.fill();
  if(ok)t(ok,72,70,126,115,'#96ff38','center');else r(26,61,92,23,'#fff');
  t('自動',72,193,57,130,'#9bff38','center');t('AUTO',72,281,44,123,'#95ff22','center')
 }));
 function stair(v,width,es){
  const n=es?16:14,d=5/n,h=2.24/n;
  for(let i=0;i<n;i++){
   const x=207+i*d,y=high-i*h;
   slab(x+d/2,y,v,d+.002,width,es?0x24292f:0x716b61,light);
   panel(x+d,y-h/2,v,width,h+.004,H,es?0x161b1f:0x393937,light);
   slab(x+d-.02,y+.006,v,.04,width,es?0x939ba2:0xaca595,light)
  }
 }
 stair(z,2.98,false);
 for(const s of S){
  stair(z+s*4.77,3.26,false);
  const v=z+s*2.32;
  stair(v,1.34,true);
  for(const side of S){
   const x=side<0?206.29:212.71,y=side<0?high:low;
   slab(x,y+.011,v,1.41,1.37,0x8b9297,light);
   const u=z+s*1.55;
   box(x,y+.73,u,.165,1.46,.18,0x77776e,light);
   panel(x+side*.09,y+1.16,u,.168,.42,side*H,white,automatic[side===s?(side<0?1:2):0]);
   block(x,u,.16,.18)
  }
  for(const offset of [1.57,3.08]){
   const u=z+s*offset;
   block(209.5,u,6.47,.175);
   const path=[[206.33,high],[207,high],[212,low],[212.67,low]];
   const p=(i,h)=>[path[i][0],path[i][1]+h,u];
   for(let j=0;j<3;j++){
    quad(p(j,.05),p(j+1,.05),p(j+1,.95),p(j,.95),0x81acb7,glass);
    beam(p(j,.045),p(j+1,.045),.165,iron);
    beam(p(j,.96),p(j+1,.96),.091,black);
    beam(p(j,.887),p(j+1,.887),.036,0xcbe9ff);
    if(offset<2)for(const height of [.63,.79]){
     const a=p(j,height),b=p(j+1,height);a[2]-=.12*s;b[2]-=.12*s;
     beam(a,b,.04,0xb0b9bc)
    }
   }
   for(const [i,side] of [[0,-1],[3,1]]){
    const curve=a=>[path[i][0]+side*.43*sin(a),path[i][1]+.53+.43*cos(a),u];
    for(let j=0;j<16;j++){
     const a=j*PI/16,b=(j+1)*PI/16;
     beam(curve(a-.016),curve(b+.016),.088,black);
     quad(curve(a),curve(b),[path[i][0],path[i][1]+.53,u],curve(a),0x81acb7,glass)
    }
   }
  }
  for(const h of [.72,.93])beam([207,high+h,z+s*6.26],[212,low+h,z+s*6.26],.062,iron)
 }
 // The view through the east portal continues beyond the scene transition.
 floor(224,248,low,6.4);
 slab(236,3.78,z,24,6.4,white,ceiling,9,2.6,true);
 slab(236,low+.013,z,24,.304,white,dots,75,1);
 for(const s of S){
  panel(236,2.21,z+s*3.2,24,3.14,s>0?PI:0,white,wall,5,1);
  slab(236,3.75,z+s*1.55,24,.218,0xfffae2,light,1,1,true);
  for(const x of [227,233,239,245])box(x,2.21,z+2.92*s,.6,3.14,.54,0xc6baa7,light)
 }
 panel(248,2.21,z,6.4,3.14,-H,0xc7bdb3,wall);
 for(const [x,y] of [[197.2,5.31],[231.4,3.21]]){
  box(x,y,z,.12,.624,3.91,black,light);
  panel(x-.067,y,z,3.87,.59,-H,white,tokyo);
  panel(x+.067,y,z,3.87,.59,H,white,gyoko);
  for(const s of S)box(x,y+.47,z+s*1.5,.035,.33,.035,iron)
 }
}
