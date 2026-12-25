// Street-side grove between the office nameplates and the first bakery bay.
// The long edge comes from the TOKIA footprint, bldg_5d5dd52d. Reconstruct
// the paving, groups of trees, low lighting and back-to-back wood seats from
// the supplied 2019 view, compressed to preserve the surveyed roadside path.
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
const {sin,cos,PI}=Math,white=0xffffff,metal=0x333c3d;

function granite(){
 return surface('tokia-garden-stone',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#575954');
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*64,k=135+Math.round(R()*12);
   r(x+1,y+1,63,63,'rgb('+k+','+(k+1)+','+(k-3)+')');
   r(x+1,y+1,62,1,'#ffffff37')
  }
  for(let i=0;i<14500;i++)r(R()*w,R()*h,1+R()*2,1+R(),i%2?'#2721191b':'#f9faf822')
 },true)
}
function windows(){
 return surface('tokia-garden-glass',1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,63,h);
  for(const [u,c] of [[0,'#335a56'],[.24,'#508078'],[.35,'#253736'],[.7,'#182523'],[1,'#50605c']])t.addColorStop(u,c);
  r(0,0,w,h,t);
  // Interior ceiling lights and distant furniture visible through the glass.
  for(let i=0;i<12;i++){
   const x=87*i;
   r(x,164,52,3,'#f9ecba99');
   r(x,217,4,295,'#141c18');r(x+4,217,3,295,'#c2ad835d');
   r(x,383,56,8,'#93847180');r(x+6,390,4,41,'#1b2821');r(x+43,390,4,41,'#1b2821');
   if(i%3===1)r(x+15,115,34,381,'#13151488');
   r(x+23,42,17,195,'#e2fafa0f')
  }
  for(let n=0;n<3;n++){
   const x=146+338*n,y=147+48*R();
   r(x-6,y,10,h-y,'#182e2b61');
   for(let j=0;j<51;j++){
    const a=R()*2*PI,d=Math.sqrt(R()),u=x+cos(a)*d*152,v=y+sin(a)*d*158;
    g.strokeStyle='#16282068';g.lineWidth=2.6;
    g.beginPath();g.moveTo(x,y+109);g.quadraticCurveTo((x+u)/2,y+96,u,v);g.stroke();
    for(let k=0;k<52;k++){
     const b=R()*2*PI,l=R()*53;
     g.fillStyle=['#0e261e6c','#526a6261','#95b8b037','#384d4349'][k%4];
     g.beginPath();g.ellipse(u+l*cos(b),v+l*sin(b),2+9*R(),1+4*R(),b,0,2*PI);g.fill()
    }
   }
  }
  for(let i=0;i<7;i++)r(i*149,0,54,512,'#ccefff09');
  r(0,452,w,60,'#16272a91');
  r(0,432,w,2,'#81958b');
  for(let i=0;i<16;i++)r(4+i*64,465,3,48,'#172525');
  r(0,0,w,9,'#192d29');r(0,101,w,3,'#213b36')
 })
}
function grain(){
 return surface('tokia-pale-wood',512,128,(g,w,h,r,R)=>{
  r(0,0,w,h,'#f4e4cd');
  for(let j=0;j<350;j++){
   const x=R()*w,y=R()*h;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+60,y+4*R()-2,x+90+R()*145,y-1);
   g.strokeStyle=j%2?'#7042272b':'#ffeed43d';g.stroke()
  }
 })
}
function bark(){
 return surface('tokia-planes-bark',128,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#997d62');
  for(let j=0;j<500;j++){
   const x=R()*w,y=R()*h;
   r(x,y,1.5+R()*5,12+R()*62,['#544b394b','#bcaf996f','#67584474','#c2a99166'][j%4])
  }
 },true)
}

export function tokiaGarden(scene,block){
 if(typeof document==='undefined')return;
 const shop=facadeTools(scene,block,'東京ビル TOKIA 線路側広場',140.597,261.25,-.0539);
 const {quad,panel,box,beam,solid,finish}=shop;
 const {slab,lathe}=frontage(shop,surface);
 const paving=granite(),green=leaves(surface),shadow=shadows(surface),glass=windows(),wood=grain(),trunk=bark();
 const floor=(x,z,y,w,d,c,m,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 const shade=(x,z,w,d,y=.163)=>floor(x,z,y,w,d,white,shadow);
 // The north gate and restaurant bays at the ends remain unobstructed.
 box(2.89,.075,11.86,4.97,.154,23.72,0x787873);
 floor(2.89,11.86,.1545,4.97,23.72,0xe0e0dd,paving,1.5,7.25);
 for(let j=0;j<9;j++)for(let i=0;i<3;i++){
  const x=1.206+1.615*i,z=1.14+1.57*j;
  if(i!==1&&(j===1||j===4||j===7))continue;
  floor(x,z,.159,.81,.805,0xe1e0d7)
 }
 for(let j=0;j<4;j++)floor(2.85,2.7+j*5,.158,4.92,.023,0x616764);
 // Green glass at the three bays behind the trees. Fold the ends back to
 // the original wall and keep the service return out of the walking path.
 const end=23.64;
 panel(.447,2.904,end/2,end,5.53,PI/2,white,glass,3,1);
 for(const z of [0,end])box(.216,2.88,z,.476,5.58,.08,metal);
 for(let j=0;j<=15;j++){
  const z=j*end/15;
  box(.47,2.88,z,.085,5.48,.062,metal);
  box(.515,2.9,z,.018,5.48,.016,0x72807c)
 }
 for(let i=0;i<12;i++)solid(.258,end*(i+.5)/12,.511,end/12);
 for(const y of [.28,3.43,5.55])box(.5,y,end/2,.135,.132,end,metal);
 box(.503,.197,end/2,.23,.177,end,0xa2a7a0);
 for(const z of [1.5,6.2,10.91,17.22,22.39])box(.645,.261,z,.29,.216,.58,0x58605c);

 // Separate silhouettes for each branch. Crossed leaf sprays fill the crowns
 // from street and building sides and allow light through at eye level.
 function spray(x,y,z,w,h,a,bush,tint){
  const u=cos(a)*w*.5,v=sin(a)*w*.5,s=bush?0:.32;
  quad([x-u,y,z-v],[x+u,y,z+v],[x+u-v*s,y+h,z+v+u*s],[x-u-v*s,y+h,z-v+u*s],
   tint,green,.493,.493,bush?.003:.503,bush?.503:.003)
 }
 function tree(x,z,height,i){
  shade(x-.38,z-.83,4.27,5.42);
  shade(x,z,1.57,1.52,.167);
  slab(x,.169,z,.873,.034,.873,.08,0x48473b);
  lathe(x,z,[[.175,.164],[.624,.112,0xbbb5a3],[2.2,.098,0xe6e6d7],[height*.71,.053,0xd1ccc3]],9,trunk);
  solid(x,z,.39,.39);
  for(let j=0;j<8;j++){
   const a=j*2.395+1.85*i,b=height*(.361+j*.029);
   const dx=cos(a)*(1.11-.044*j),dz=sin(a)*(1.31-.041*j);
   const e=height*(.53+j*.044),xm=x+dx*.637,zm=z+dz*.637;
   beam([x,b,z],[xm,(e+b)*.5,zm],.081,0x645344);
   beam([xm,(e+b)*.5,zm],[x+dx,e,z+dz],.049,0x76634f);
   const t=j<3?0x91a7b3:j<6?0xb7c8b8:0xd2dfc9;
   for(let k=0;k<3;k++){
    const alpha=a+k*2.38+i*.9,x1=x+dx+.39*cos(alpha),z1=z+dz+.34*sin(alpha);
    beam([x+dx,e,z+dz],[x1,e+.315,z1],.024,0x615848);
    spray(x1,e-.698+k*.166,z1,2.19,2.44,alpha,false,t)
   }
   spray(x+dx*.51,e-.86,z+dz*.59,2.74,2.94,a+1.41,false,t);
   spray(x+.37*cos(a),.18,z+.336*sin(a),.66,.336,a+1.44,true,0xbfd6bd)
  }
 }
 for(const [j,n] of [1,4,7].entries())for(let k=0;k<2;k++)
  tree(1.206+k*3.23,1.14+1.57*n,7.51+.77*sin(n*1.31+.79*k),j+k*3);

 // The long seats are two-sided and have a recessed shadow gap at the base.
 // The timber slats, cap and slightly raked back are separate solids.
 function seat(z){
  // Leave the north-south approach to VIRON free at world X=143.6.
  const x=2.15,w=2.46;
  shade(x,z,3.91,2.57);
  box(x,.281,z,w-.24,.262,.89,0x574638);
  box(x,.421,z,w,.206,1.047,0xdab983,wood,3.1,.4);
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)box(x,.564,z+s*(.121+j*.096),w,.081,.089,0xe3ca9b,wood,3.55,.29);
   box(x,.804,z+s*.036,w,.425,.056,0x886e44);
   for(let j=0;j<5;j++)box(x,.645+j*.082,z+s*(.096-j*.01),w,.076,.087,0xd5bd9a,wood,3.47,.51);
   for(const a of [-1,1])box(x+s*(w/2-.11),.771,z+a*.025,.084,.455,.08,0xa3835f)
  }
  box(x,1.033,z,w,.048,.2,0xe3c89b,wood,3.43,.38);
  solid(x,z,w,1.11)
 }
 seat(15.27);seat(18.39);
 // Low borders and fine stem lights leave the roadside tactile line intact.
 for(const z of [2.29,20.71]){
  lathe(4.919,z,[[.14,.093],[.35,.081,metal],[.37,.057,metal],[3.94,.051,metal],[4.02,.11,metal],[4.19,.121,0xf4f2de],[4.23,.128,metal],[4.26,.01,metal]],8);
  solid(4.919,z,.148,.148);shade(4.919,z,.72,.96)
 }
 for(const z of [3.71,11.31,17.88]){
  // Narrow planted boxes on the rail side of the promenade. Leave the
  // existing street tree and its grate between the first two.
  const x=7.118,d=3.25;
  shade(x,z,1.67,d+.94,.159);
  slab(x,.346,z,.824,.407,d,.221,0xbab9b1);
  slab(x,.559,z,.692,.04,d-.152,.202,0x463727);
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)
   spray(x+(j-1)*.175,.549,z+(i-4.5)*.267,.941,.72+.15*sin(i*1.58),1.87*i+j,true,j%2?0xe3f3c4:0xc4e5cd);
  solid(x,z,.837,d)
 }
 finish()
}
