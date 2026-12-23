// Local coordinates: west = Hibiya-dori; east = Naka-dori. The 1F plan and
// architecture follow https://www.meijiyasuda-v.jp/about/ . The north lobby
// has its own ceiling. The daylight span, mullions and finishes are estimates.
import {finishes} from './villageInterior.js';
import {atriumRoof} from './atriumRoof.js';
import {atriumExpress} from './atriumExpress.js';
const {PI,abs,cos,sin,round}=Math,H=PI/2;
const white=0xffffff,chrome=0x9aa7ac,steel=0x545f65,ink=0x25323b,bronze=0x846942;
function materials(surface){
 const chalk=surface('atrium-limestone',512,512,(g,w,h,r,R)=>{
  for(let i=0;i<8;i++)for(let j=-1;j<4;j++){
   const x=(j+(i%2)*.5)*128,y=i*64,c=208+round(R()*12);
   r(x,y,128,64,'rgb('+c+','+(c-9)+','+(c-25)+')');
   r(x,y,128,1.3,'#8a7c6f');r(x,y,1.3,64,'#857c6d');r(x,y+1.4,128,1.5,'#fff9ec')
  }
  for(let i=0;i<25000;i++)r(R()*w,R()*h,1+R()*3,.42+R()*1.4,R()<.5?'#46382513':'#fff8ed48')
 });
 const sash=surface('atrium-patinated-frames',256,512,(g,w,h,r,R)=>{
  const a=g.createLinearGradient(0,0,235,h);
  ['#14232c','#3c4140','#56595c','#312f2a','#4d5251','#1f282e'].forEach((c,i)=>a.addColorStop(i*.2,c));
  r(0,0,w,h,a);
  for(let i=0;i<65;i++)r(0,i*8,w,1.6,'#eae7ce17');
  for(let x of [0,84,169,247]){r(x,0,8,h,'#221f19');r(x+7,0,1.5,h,'#b3a381')}
  for(let y of [0,126,305,500]){r(0,y,w,12,'#191a1a');r(0,y+10,w,2,'#c6ae83')}
  for(let i=0;i<16;i++)r(i*16,419,4,93,'#27241d')
 });
 const curtain=surface('atrium-north-glass',1024,768,(g,w,h,r,R)=>{
  // Reflections in individual floor plates, including the piers opposite.
  for(let j=0;j<3;j++)for(let k=0;k<12;k++){
   const W=w/12,x=k*W,y=j*256;
   const t=g.createLinearGradient(x,y,x,y+256);
   ['#303e4d','#506371','#889697','#77868b','#374951','#283944'].forEach((c,i)=>t.addColorStop(i*.2,c));
   r(x,y,W+1,256,t);
   if(R()>.45)r(x+2,y+26,W-4,152,'#bed7df25');
   r(x+3,y+37,W-6,19,'#c9d4d52e');
   for(let i=0;i<4;i++){
    r(x+7,y+46+i*29,W-14,1.3,'#e5f6f553');
    r(x+9,y+49+i*29,W-18,2.2,'#252a2b42')
   }
   if(k%4===2)r(x+12,y+6,46,233,'#fff0d04d');
   if(R()>.45)r(x+11,y+41+R()*80,49,3.5,'#fff6cd');
   r(x,y,W,7,'#233441');r(x,y+7,W,2,'#c2c6c1');r(x,y,4,256,'#1a2833');r(x+4,y,2,256,'#889798');
   r(x,y+203,W,27,'#31404bad');r(x,y+230,W,3,'#aec3c3')
  }
 });
 const clear=surface('atrium-end-glass',256,512,(g,w,h,r)=>{
  const q=g.createLinearGradient(0,0,0,h);
  ['#95c7e2','#a7cbd6','#567485','#455457'].forEach((c,i)=>q.addColorStop(i/3,c));
  r(0,0,w,h,q);r(0,0,w,4,'#f6fcfe');r(0,0,5,h,'#263945');r(4,0,6,h,'#e8ffff');r(11,0,39,h,'#f5ffff29')
 });
 clear.transparent=true;clear.depthWrite=false;clear.opacity=.32;
 const floor=surface('atrium-checker-marble',768,768,(g,w,h,r,R)=>{
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=i*96,y=j*96,v=181+round(R()*22);
   r(x,y,96,96,'rgb('+v+','+(v-2)+','+(v-5)+')');
   r(x,y,96,1,'#878882');r(x,y,1,96,'#878882');r(x+1,y+1,94,1,'#f3f4f1')
  }
  for(let i=0;i<40000;i++)r(R()*w,R()*h,1+R()*2,1+R()*1.3,R()<.6?'#313a3c16':'#fffbf528');
  for(let i=0;i<8;i++){
   const x=i*96;r(x,0,96,26,'#fffdf718');r(0,x,48,62,'#fffcf415')
  }
 });
 const glow=surface('atrium-skylight-reflection',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [v,a] of [[0,0],[.27,.36],[.46,.63],[.65,.52],[.86,.16],[1,0]])t.addColorStop(v,'rgba(242,251,255,'+a+')');
  r(0,0,w,h,t);g.globalCompositeOperation='destination-out';
  for(let j=-7;j<15;j++){
   g.save();g.translate(85*j,0);g.transform(1,0,-.39,1,0,0);
   r(0,0,7,h,'#00000091');r(9,0,2,h,'#00000052');r(42,0,2,h,'#00000045');g.restore()
  }
  for(let i=0;i<8;i++)r(0,i*64,w,3,'#00000069');
  g.globalCompositeOperation='source-over'
 });
 glow.transparent=true;glow.depthWrite=false;glow.opacity=.62;
 return {chalk,sash,curtain,clear,floor,glow}
}
function historic({box,panel,lathe,slab,shade,solid,opal,wallLamps,surface},{west,left,B},{chalk,sash}){
 // The north elevation of Meiji Seimei Kan is inside the courtyard. Keep
 // the exterior colonnade on Hibiya-dori, with punched windows on this side.
 const a=west+.5,b=left-.52,W=b-a,m=(a+b)/2,z=B-1.13;
 const n=11,w=W/n;
 const cap=0xd5caba,beige=0xb5a993;
 box(m,15.47,z+.23,W,30.5,.48,white,chalk,5.16,5.16);
 box(m,1.78,z-.07,W,3.15,.24,0xbeb3a5,chalk,4.1,4.1);
 for(const [y,h,d,c] of [[.53,.6,.42,0x8c8273],[1.15,.15,.51,cap],[4.9,.28,.51,beige],[5.1,.13,.63,cap],[5.31,.17,.43,bronze],[5.56,.31,.67,cap],[6.04,.56,.38,beige],[6.4,.24,.51,cap],[24.4,.25,.51,cap],[24.66,.21,.69,beige],[25.17,.83,.56,cap],[25.69,.26,.88,beige],[26,.26,1.04,cap],[26.38,.26,1.26,cap],[30.05,.52,.91,cap]]){
  box(m,y,z-d*.5,W+.38,h,d,c)
 }
 for(let i=0;i<n;i++){
  const X=a+(i+.5)*w;
  if(i!==5){
   box(X,3.01,z-.27,2.24,3.08,.26,0x887a63);
   panel(X,3.01,z-.418,1.93,2.75,PI,white,sash);
   box(X,1.52,z-.267,2.28,.156,.64,cap)
  }
  for(let j=0;j<5;j++){
   const y=8.32+j*3.52;
   box(X,y,z-.08,1.81,2.71,.21,0x645a50);
   panel(X,y,z-.21,1.61,2.51,PI,white,sash);
   box(X,y-1.32,z-.223,2.03,.19,.44,cap);
   if(!j)box(X,y+1.405,z-.22,2.12,.16,.48,beige);
   if(j<4)box(X,y+1.76,z-.125,1.76,.41,.27,0xaa9a84)
  }
  panel(X,28.02,z-.08,1.5,2.09,PI,white,sash);
  if(i===n-1)continue;
  const u=X+w/2;
  box(u,15.41,z-.124,.89,17.92,.33,white,chalk,5.17,5.17);
  for(const s of [-1,1])box(u+s*.37,15.41,z-.298,.075,17.92,.10,cap);
  box(u,24,z-.26,1.19,.45,.52,cap);
  box(u,6.78,z-.22,1.04,.45,.45,beige)
 }
 const plate=surface('atrium-seikado',768,88,(g,w,h,r)=>{
  r(0,0,w,h,'#483824');g.font='600 46px "Noto Serif CJK JP",serif';g.fillStyle='#fff0c8';g.textAlign='center';g.fillText('静 嘉 堂 ＠ 丸 の 内',w/2,60,702)
 });
 box(m,2.34,z-.35,4.22,4.36,.58,0x6d5841);
 for(const s of [-1,1]){
  panel(m+s*.902,1.986,z-.672,1.75,3.35,PI,0xddc9a5,sash);
  box(m+s*.16,1.71,z-.768,.053,1.14,.1,0xddb366);
  box(m+s*2.06,2.37,z-.41,.43,4.41,.86,beige)
 }
 panel(m,4.032,z-.682,3.74,.54,PI,white,plate);
 wallLamps(m,z-.41,PI,2.61);
 slab(m,4.52,z-1.32,6.27,.19,2.99,.11,0x6a5238);
 for(const s of [-1,1])box(m+s*1.59,4.41,z-1.62,2.26,.025,.05,white,opal);
 solid(m,z-.36,4.56,.74);
 shade(m,z-1.6,7,5,.223)
}
function ends({box,panel,quad,beam,solid,opal,shade},{east,west,A,B,cross},{clear}){
 // Full-height glazed entrances. Slim mullions, tension rods and rows of
 // spider fittings keep the sight line to the street visible at head height.
 const D=B-A,mid=(B+A)/2;
 for(const side of [-1,1]){
  const x=side>0?east-.42:west+.42,facing=side*H,d=D/12;
  for(const normal of [-1,1])panel(x,17.22,mid,D,26.51,facing*normal,white,clear,12,7);
  for(let j=0;j<=12;j++){
   const z=A+j*d;
   box(x,17.18,z,j%3?.095:.245,26.64,j%3?.077:.14,steel);
   if(j%3===0){
    const p=x-side*.93;
    box(p,17.12,z,.092,26.61,.09,chrome);
    for(let k=0;k<7;k++){
     const y=4+k*3.78;
     beam([p,y,z],[x,y+1.87,z],.053,chrome);
     beam([p,y+3.78,z],[x,y+1.87,z],.053,chrome)
    }
   }
  }
  for(let j=0;j<=7;j++)box(x,4+j*3.78,mid,.15,.12,D,steel);
  box(x,3.81,mid,.66,.41,D,0x45525a);
  const gap=side<0?4.438:2.3;
  for(const [lo,hi] of [[A,cross-gap],[cross+gap,B]]){
   const c=(hi+lo)/2,w=hi-lo;
   for(const n of [-1,1])panel(x,1.92,c,w,3.42,n*facing,white,clear,w/1.4,1);
   for(let j=0;j<=round(w/1.5);j++)box(x,1.92,lo+w*j/round(w/1.5),.14,3.48,.083,ink);
   solid(x,c,.15,w);
   box(x,.32,c,.23,.24,w,steel);
   for(const y of [1.26,1.34])box(x,y,c,.184,.023,w,0xe3e8e9)
  }
  for(const n of [-1,1]){
   box(x,1.95,cross+n*2.34,.38,3.53,.26,steel);
   box(x-side*.19,1.92,cross+n*1.99,.104,3.43,.086,chrome)
  }
  box(x-side*.54,3.52,cross,2.39,.29,6.05,steel);
  box(x-side*1.51,3.36,cross,.09,.029,4.84,white,opal);
  box(x-side*.47,.218,cross,2.35,.035,5.65,0x575c5c)
 }
}
// Seen looking west, the old building returns around the south gallery.
// The triple lights and semicircular opening sit inside the existing plinth.
function returnBay({box,panel,quad,arch},{left,B},{sash,chalk}){
 const z=B+1.85,x=left+.84,cap=0xcfc5b0;
 box(x-.38,14.03,z,.92,27.48,6.02,white,chalk,4.46,4.95);
 for(const [y,h] of [[.67,.51],[1.17,.14],[4.99,.22],[5.36,.26],[5.65,.16],[24.5,.41],[25.53,.28],[26.06,.33]]){
  box(x+.125,y,z,.37,h,6.15,cap)
 }
 for(let i=0;i<5;i++){
  const y=7.68+3.57*i;
  box(x+.09,y,z,.085,2.53,4.22,0x655f55);
  for(let k=-1;k<=1;k++){
   const u=z+k*1.39;
   panel(x+.148,y,u,1.19,2.39,H,white,sash,.294,.756,.02,.21);
   box(x+.146,y,u+.657,.188,2.57,.176,cap)
  }
  box(x+.146,y,z-2.052,.188,2.57,.176,cap);
  box(x+.177,y-1.328,z,.25,.144,4.48,cap)
 }
 const y=2.75,r=1.57;
 panel(x+.129,2.016,z,r*2,1.48,H,0x857854,sash,1,.63);
 for(let k=0;k<16;k++){
  const p=t=>[x+.129,y+r*sin(t*PI/16),z+r*cos(t*PI/16)],c=[x+.129,y,z];
  quad(c,p(k+1),p(k),c,0x262421)
 }
 arch(x+.125,y,z,H,r,r,.195,.152,0xb2a693,16);
 for(let i=-2;i<=2;i++){
  const h=Math.sqrt(r*r-(i*.602)**2);
  box(x+.16,y+h/2,z+i*.602,.045,h,.042,bronze)
 }
 for(const s of [-1,1])box(x+.19,2,z+s*(r+.099),.183,1.55,.195,0xb2a693);
 box(x+.17,1.275,z,.308,.13,3.65,cap)
}

// Stationary leaves to either side of the existing 4.6 m western opening.
// The clear walking lane through the middle is unaltered.
function drums({box,beam,quad,panel,lathe,solid,shade},x,cross,clear){
 for(const s of [-1,1]){
  const z=cross+3.41*s,X=x+.32,r=1.056;
  const p=(a,y,v=r)=>[X+v*sin(a),y,z+v*cos(a)];
  lathe(X,z,[[.22,.001],[.222,r,ink],[.258,r,steel]],24);
  lathe(X,z,[[3.067,.001],[3.072,r+.045,steel],[3.118,r+.056,chrome],[3.474,r+.056,ink],[3.505,r+.037,chrome],[3.508,.001,steel]],24);
  box(X,1.654,z,.105,2.84,.105,chrome);
  for(let j=0;j<4;j++){
   const a=j*H+.57*s;
   beam([X,.28,z],p(a,.28),.079,steel);beam([X,3.04,z],p(a,3.04),.065,steel);
   beam(p(a,.271),p(a,3.072),.051,ink);
   beam([X,1.13,z],p(a,1.13),.033,chrome);
   const u=p(a,1.664,r/2);
   for(const t of [H,-H])panel(...u,r,2.78,a+t,white,clear)
  }
  for(const t of [0,PI])for(let j=-3;j<3;j++){
   const a=t+j*PI/12,b=a+PI/12;
   quad(p(a,.254),p(b,.254),p(b,3.06),p(a,3.06),white,clear);
   for(const y of [.28,1.21,3.04])beam(p(a,y),p(b,y),.032,steel);
   if(j===-3||j===2)beam(p(j===2?b:a,.278),p(j===2?b:a,3.04),.065,steel)
  }
  solid(X,z,1.87,2.171);shade(X,z,3.23,3.41,.224)
 }
}
function courtyardTree({lathe,solid,shade,beam,panel,surface},x,z){
 const leaf=surface('atr-leaf',256,384,(g,w,h,r,R)=>{
  for(let i=0;i<1700;i++){
   const a=R()*2*PI,t=R()**.61;
   g.fillStyle=['#324a35','#49643c','#627f46','#859256'][Math.floor(R()*4)];
   g.beginPath();g.ellipse(128+111*t*cos(a),193+172*t*sin(a),2+R()*4,5+R()*6,a,0,2*PI);g.fill()
  }
 });
 leaf.alphaTest=.52;leaf.side=2;
 lathe(x,z,[[.21,.51],[.36,.54,0x8b8376],[1.03,.69,0xe5dfcd],[1.087,.704,0xb5b09e],[1.098,.61,0xfaf5e5],[1.04,.002,0x413829]],16);
 solid(x,z,1.38,1.38);shade(x,z,4.73,4.12,.223);
 beam([x,.98,z],[x,4.7,z],.126,0x695543);
 for(let i=0;i<19;i++){
  const a=i*2.4,t=i/18,Y=2.18+t*3.76,X=x+cos(a)*(.76-.41*t),Z=z+sin(a)*(.76-.41*t);
  beam([x,Y-.87,z],[X,Y,Z],.049,0x695543);
  panel(X,Y,Z,1.31,2.04,a,white,leaf);panel(X,Y,Z,1.21,2.06,a+H,0xc9d9ac,leaf)
 }
}

export function atrium(tools,lot){
 const {box,panel,quad,beam,solid,lathe,slab,surface,opal,paving,shade}=tools;
 const {west,east,A,B,cross,laneX,left,right,south}=lot;
 const mat=materials(surface),{curtain,floor,glow}=mat;
 const {ceiling,metal}=finishes(surface);
 const liftEdge=-13.53;
 const W=east-west,X=(east+west)/2,mid=(A+B)/2,D=B-A;
 // A long gallery behind the historic building runs south of the atrium.
 paving(left,B,right,south,.207,white,floor,6,6);
 quad([left,5.02,B],[right,5.02,B],[right,5.02,south],[left,5.02,south],white,ceiling,1.7,18);
 box(laneX,5.19,(B+south)/2,right-left,.28,south-B,0x777770);
 // Recess the upper glass by one bay to expose the historic return.
 // The gallery and ground-floor ceiling keep their original footprint.
 panel(laneX,17.84,B+5.27,right-left,25.24,PI,white,curtain,1,2);
 box(laneX,30.49,B+2.635,right-left,.15,5.27,steel);
 // The east return still meets the express escalator landing and its braces.
 box(right-.87,17.84,B+2.586,1.77,25.24,5.348,0xc7c8c1);
 panel(right-.87,17.84,B-.101,1.77,25.24,PI,white,curtain,.17,2);
 panel(right-1.769,17.84,B+2.607,5.27,25.24,-H,white,curtain,.55,2);
 for(let i=0;i<7;i++)box(right-.91,5.29+4.16*i,B-.138,1.96,.147,.19,steel);
 for(const s of [-1,1]){
  const x=laneX+s*(right-left)/2;
  for(let j=1;j<8;j++)box(x,2.567,B+j*8.87,.49,4.84,.61,0xd6cebf);
  box(laneX+s*3.52,1.93,south-.26,2.44,3.56,.19,white,mat.clear);
  solid(laneX+s*3.52,south-.26,2.44,.19)
 }
 box(laneX,4.26,south-.27,right-left,1.7,.52,white,metal);
 paving(west,A,east,B,.207,white,floor,6,6);
 paving(west,A+.75,east,B-.75,.215,white,glow,19,D-1.5);
 for(const v of [A+1.11,A+1.27,B-1.97,B-2.12]){
  box(X,.212,v,W,.014,.089,0x807e79)
 }
 for(const x of [west+4,east-4,left-.6,right+.6]){
  box(x,.211,mid,.098,.012,D-.07,0x83827c)
 }
 historic(tools,lot,mat);
 returnBay(tools,lot,mat);
 drums(tools,west+.42,cross,mat.clear);
 courtyardTree(tools,west+7.56,cross+7.14);
 ends(tools,lot,mat);
 atriumRoof(tools,{x0:west,x1:east,z0:A,z1:B,h:30.37});
 const light=surface('atrium-fluorescent',16,16,(g,w,h,r)=>r(0,0,w,h,'#fffcf0'));
 const office=surface('atrium-colour',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#445060','#858885','#b1a484','#ceb68f','#656662','#243644'].forEach((c,i)=>t.addColorStop(.2*i,c));
  r(0,0,w,h,t);
  for(let i=0;i<8;i++){
   const x=i*96;
   r(x,0,14,h,'#22282dab');r(x,0,6,h,'#b5c6c653');
   r(x+12,38,76,5,'#fff7d9');r(x+37,64,49,4,'#fff7d9');
   r(x+25,298,62,48,'#77634d');r(x+20,343,64,14,'#534439');
   r(x+18,357,11,38,'#534439');r(x+67,357,11,38,'#534439');
   if(i%4===0)r(x+21,137,53,82,'#44382b')
  }
  for(let i=0;i<80;i++)r(R()*w,0,1+R()*6,h,'#b4d2ff0c');
  r(0,112,w,11,'#152131');r(0,392,w,4,'#f3f7ef94')
 });
 // Interior curtain wall. Faceted metal columns stand clear of the panes.
 for(const [x0,x1,z,n] of [[west,east,A,1],[right,east,B,-1]]){
  const m=(x0+x1)*.5,L=x1-x0,N=round(L/6.48),step=L/N,side=n>0?0:PI;
  panel(m,17.92,z+n*.72,L,25.43,side,white,curtain,N/3,2);
  for(let j=0;j<=6;j++){
   const y=5.25+4.18*j;
   box(m,y,z+n*.846,L,.322,.331,0x465158);
   box(m,y+.131,z+n*1.035,L,.06,.079,chrome);
   if(j<3)box(m,y-.223,z+n*.79,L,.051,.15,white,light)
  }
  for(let i=0;i<=N;i++){
   const x=x0+i*step,depth=n>0?1.29:1.03;
   box(x,17.76,z+n*depth,.236,25.52,.55,chrome);
   box(x-.085,17.78,z+n*(depth+.28),.045,25.28,.03,0xe0e4e1);
   if(i===N)continue;
   const u=x+step/2;
   for(let j=1;j<=3;j++)box(x+j*step/4,17.86,z+n*.778,.058,25.48,.095,steel);
   if(n===1&&x<right&&x+step>liftEdge)continue;
   solid(u,z+n*.105,step,.16);
   panel(u,2.72,z+n*.105,step,4.99,side,white,office,1,1);
   for(let j=0;j<4;j++)box(x+j*step/4,2.66,z+n*.158,.059,4.93,.093,steel);
   for(const y of [.25,3.61,4.84])box(u,y,z+n*.185,step,.108,.18,steel);
  }
  if(n>0){
   // Flush returns around the low north door. The ceiling is only over
   // the vestibule. The historic face is seen straight ahead from it.
   const l=x0+Math.floor((liftEdge-x0)/step)*step,r=x0+Math.ceil((right-x0)/step)*step;
   for(const [a,b] of [[l,liftEdge],[right,r]]){
    box((a+b)/2,2.64,z+.102,b-a,4.99,.35,white,metal,4,4);
    solid((a+b)/2,z+.06,b-a,.32)
   }
   const head=(liftEdge+right)/2;
   box(head,4.39,A+.13,right-liftEdge,1.84,.41,white,metal,4,3);
   box(head,3.45,A+.12,right-liftEdge,.081,.459,0x445562);
   box(head,3.42,A+.33,right-liftEdge-.53,.044,.13,white,light)
  }
  for(let j=0;j<=N;j++){
   const U=x0+j*step;
   if(n===1&&U>liftEdge-.6&&U<right+.6||n<0&&U<34)continue;
   const Z=z+n*.92;
   lathe(U,Z,[[.19,.375],[.54,.381,steel],[.61,.338,0xcacfce],[4.65,.336,0xbfc5c6],[4.93,.41,steel],[5.32,.464,chrome]],12);
   solid(U,Z,.74,.74);shade(U,Z,4.02,4.02,.222)
  }
 }
 // Slender metal column jackets, foot rings and shadow joints.
 for(const u of [-34.85,-22.14,-13.24,-1.72,7.19,19.6,32.64]){
  const v=A+1.54;
  lathe(u,v,[[.21,.35],[.45,.36,steel],[.51,.327,0xb3bdc1],[5.14,.324,0xc5cdd0],[5.23,.39,steel],[5.55,.36,chrome],[26.91,.288,0xd7dfe2],[27.44,.384,steel],[28.21,.36,chrome]],14);
  for(let i=0;i<5;i++){
   const y=5.25+4.18*i;
   box(u,y,v-.356,.32,.212,1.02,steel)
  }
  solid(u,v,.71,.71);shade(u,v,4.45,3.84,.222);
 }
 atriumExpress(tools);
}
