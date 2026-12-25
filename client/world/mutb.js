// The bank and the Kogyo Club share one surveyed feature. The origin is
// its NW vertex and the x axis follows the 77.18 m north eave.
// https://office.mec.co.jp/search/detail/011411/ (mass and curtain wall)
// https://maps.tr.mufg.jp/b/tr_mufg_s/info/1100/ (Tokyo Station side)
// https://www.mutbsaiyo.com/graduate/company/vision.html (paired piers and bronze)
// https://skyskysky.net/building-japan/13tokyo/01/235.html (east louvers and tower)
// https://www.marunouchi.com/tenants/5009/ (SW corner cafe)
// See scripts/audit/streetscape.md for estimates and comparison viewpoints.
import * as T from '../lib/three.js';
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
import {drawMutbCourt} from './mutbCourt.js';

const {PI,sin,cos}=Math,H=PI/2,white=0xffffff,iron=0x353636,rim=0xc0bfb5;
function nameplate(bronze){
 const m=surface(bronze?'mutb-bronze':'mutb-upper-lettering',1024,bronze?324:125,(g,w,h,r)=>{
  if(bronze){
   r(0,0,w,h,'#352721');r(9,9,w-18,h-18,'#695043');r(14,14,w-28,h-28,'#49372d');
  }
  const t=g.createLinearGradient(0,0,0,h);
  ['#d5a162','#ffe7ac','#b88047','#f6cf85'].forEach((c,i)=>t.addColorStop(i/3,c));
  if(!bronze){g.translate(-9,-23);g.scale(1.04,1.04)}
  const y=bronze?122:79;
  g.shadowBlur=3;g.shadowOffsetX=4;g.shadowOffsetY=5;g.shadowColor='#100e0bde';
  g.fillStyle=t;g.textAlign='center';g.textBaseline='middle';
  g.beginPath();g.ellipse(84,y,58,48,0,0,2*PI);g.ellipse(84,y,41,41,0,0,2*PI);
  g.fill('evenodd');g.beginPath();g.arc(84,y,29,0,2*PI);g.fill();
  g.font='bold 81px "Noto Sans CJK JP",sans-serif';g.fillText('三菱UFJ信託銀行',566,y+5,786);
  if(bronze){
   g.font='bold 32px Arial';g.fillText('MUFG',85,y+83);
   g.font='36px Georgia,serif';g.fillText('Mitsubishi UFJ Trust and Banking Corporation',565,228,787);
  }
 });
 if(!bronze)m.alphaTest=.48;
 return m
}
function facadeGlass(kind){
 return surface('mutb-'+kind,768,512,(g,w,h,r,R)=>{
  const tower=kind==='tower',business=kind==='bank',shop=kind==='cafe';
  const n=tower?4:1,l=h/n;
  for(let j=0;j<n;j++){
   const y=j*l,grad=g.createLinearGradient(0,y,0,y+l);
   const tones=tower?['#3f545e','#879796','#97b1bd','#8ea6af','#586e73']:
    business?['#304138','#acac8f','#425954','#6a6e5b','#30342e']:
    shop?['#333029','#90704e','#e8bf88','#a27e54','#494335']:
    ['#50443b','#74675c','#738480','#839694','#494745'];
   tones.forEach((s,i)=>grad.addColorStop(i/4,s));r(0,y,w,l,grad);
   for(let k=0;k<8;k++){
    const x=k*96;
    r(x,y,96,l,R()>.5?'#121e2632':'#e3dbb31f');
    if(tower){
     if(R()>.54){
      const count=R()*23;
      for(let p=0;p<count;p++)r(x+2,y+p*3,92,2,'#d2d3c79d')
     }
     if(R()>.6)r(x+11,y+23,46,2,'#f9f7e7b0');
     r(x,y,4,l,'#506268');r(x+4,y,3,l,'#c7d1d1');
     r(x+48,y,2,l,'#606e71');r(x,y+95,96,25,'#4158667d')
    }else if(shop){
     r(x,281,69,129,'#473122');r(x+1,294,66,86,'#f1c88c');
     for(let i=0;i<12;i++)r(x+i*5,345+R()*12,4,24,'#986137');
     r(x+45,389,95,92,'#63422c');r(x+43,389,96,8,'#e2c8a0');
     r(x,298,17,186,'#46382c');r(x,253,17,36,'#302723')
    }else{
     if(k%2)r(x,0,12,h,'#2a302d48');
     for(let i=0;i<4;i++)r(x+13,33+23*i,67,4,'#f9f1c779');
     r(x,y+147,96,33,'#49544352');
     for(let i=0;i<15;i++)r(x+R()*96,275+R()*96,4+R()*34,4+R()*21,'#1e432921');
     r(x,y+430,96,49,'#263b3b88')
    }
   }
   if(tower){
    r(0,y,w,12,'#394d53');r(0,y+1,w,4,'#dee2db');r(0,y+9,w,2,'#becac8');
    r(0,y+121,w,3,'#b0b9b9')
   }
  }
 })
}
// Returns along the northern passage and the southern light well. Bay
// depth, privacy screens and internal planting are interpretive. Keep all
// fitting-out behind the glass and leave the public paving unobstructed.
function returnWindows(f,from,w,n,north,{pane,granite,plants,opal,lobby,kit}){
 const {slab,face,at}=f,len=w/n;
 const screens=surface('mutb-return',768,512,(g,W,h,r,R)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  ['#1f292a','#5d6860','#817867','#4b554f','#303b3c','#171f23'].forEach((s,i)=>sky.addColorStop(i/5,s));
  r(0,0,W,h,sky);
  for(let k=0;k<8;k++){
   const x=k*96;
   r(x,0,96,h,R()>.5?'#0f181c35':'#edebda0c');
   if(k===3||k===4||k===7){
    r(x,65,96,362,'#384443');
    for(let j=0;j<8;j++){
     r(x+j*12,65,6,362,'#a7916b');r(x+j*12,65,2,362,'#c2af8e')
    }
   }else{
    const low=152+R()*168;
    for(let y=0;y<low;y+=6)r(x,y,96,4,'#c1c0a997');
    r(x,low,96,5,'#17252799');r(x,low+6,96,2,'#aeada3')
   }
   r(x,0,5,h,'#24282a');r(x+5,0,1,h,'#b0b5af');
   r(x+4,425,94,6,'#928878');r(x,432,96,6,'#1d1d1c')
  }
  const shade=g.createLinearGradient(0,0,0,103);
  shade.addColorStop(0,'#071213ea');shade.addColorStop(1,'#07121300');r(0,0,W,103,shade)
 });
 // The first north bay looks right through the main lobby at the NE corner.
 const start=north?5.11:from,cen=(start+w)/2;
 if(north){
  face((len+start)/2,1.779,-2.376,len-start+.02,3.507,0xdbe4ea,screens,.113,1,.376);
  slab(start+.054,1.753,-1.241,.107,3.494,2.421,0xb9b1a4,granite,1.12,1.19)
 }
 face((from+w)/2,5.497,-.015,w-from+.04,4.134,north?0xc4d4da:0xe5e6e3,lobby,(w-from)*.111);
 face((from+w)/2,1.728,-.015,w-from,3.52,white,pane);
 slab(cen,3.497,-1.181,w-start,.13,2.44,0x827869);
 slab(cen,.046,-1.199,w-start,.088,2.42,0x998e79);
 for(let i=Math.round(from/len);i<n;i++){
  const a=(i+.5)*len;
  if(!north||i){
   const tone=north?[0xc2d6d8,0xf2e3d8,0xe2ecea][i%3]:0xfff7ec;
   face(a,1.779,-2.376,len+.004,3.507,tone,screens,.5,1,(i%2)*.5);
   // Split the rooms only every few bays so the windows share sight lines.
   slab(i*len,1.756,-1.278,.376,3.479,i%3===1||i*len===from?2.424:.683,0xb7b0a4,granite,1.121,1.173);
   for(const s of [-1,1]){
    slab(a+s*1.535,3.415,-1.343,1.118,.029,.133,white,opal);
    slab(a+s*1.535,1.753,-2.287,.047,3.408,.117,iron)
   }
   // Stagger the bays with interior planting instead of repeating a hedge.
   if((i+1)%3){
    const b=a+(i%2?1.32:-1.32);
    slab(b,.338,-1.129,1.963,.551,.745,0x554e43);
    slab(b,.601,-1.129,2.01,.057,.791,rim);
    for(let j=0;j<9;j++){
     const q=b+.186*(j-4),h=.861+.22*sin(j*2.8+i);
     kit.panel(...at(q,h,-1.129+.224*cos(j*2)),1.092,1.177,j*2.38,0xb9cd9e,plants,.49,.49,.005,.505)
    }
   }
  }
  slab(a,3.446,.04,len,.148,.273,0x48433c);
  slab(a,3.518,.171,len,.023,.041,rim);
  slab(a,.216,.049,len,.438,.261,0x9c978c,granite,1.061,.446);
  slab(a,.443,.047,len,.052,.283,0x373534);
  slab(a,.499,.041,len,.038,.193,0xb8b1a2);
  // Dark, recessed air grilles within the stone plinth.
  if(i%3===2){
   slab(a,.226,.189,1.845,.207,.031,0x292928);
   for(let j=0;j<4;j++)face(a,.164+j*.041,.208,1.795,.017,0x8f8a7d)
  }
  for(const s of [-1,1]){
   const q=a+s*(len*.5-.533);
   slab(q,3.71,.099,.094,7.42,.266,iron);
   slab(q,3.74,.212,.032,7.36,.052,rim)
  }
 }
 slab(w-.233,1.763,-1.278,.359,3.49,2.424,0xaaa59a,granite,1.121,1.173)
}
export function mutb(scene,block,feature){
 const [[x,z],[x1,z1]]=feature.p,angle=-Math.atan2(z1-z,x1-x);
 const kit=facadeTools(scene,block,'三菱UFJ信託銀行本店ビル',x,z,angle);
 const {box,panel,beam,quad,solid,finish}=kit,{lathe,opal}=frontage(kit,surface);
 const plants=leaves(surface),shade=shadows(surface);
 const granite=surface('mutb-granite',256,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#e9e7e1');
  for(let i=0;i<16000;i++)r(R()*w,R()*h,2,2,R()<.65?'#2525261c':'#eadab445');
  r(0,0,2,h,'#797368');r(0,0,w,2,'#797368')
 },true);
 const pane=surface('mutb-glass',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#79a3a7');r(0,94,w,54,'#e8f3f3');r(0,185,w,4,'#b3d1d0')
 });
 pane.transparent=true;pane.opacity=.22;pane.depthWrite=false;pane.side=T.DoubleSide;
 const curtain=facadeGlass('tower'),lobby=facadeGlass('bank'),shadeGlass=facadeGlass('shade');
 const letters=nameplate(false),bronze=nameplate(true);
 const wall=(x,z,u,v)=>{
  const at=(a,y,d)=>[x+a*u+d*v,y,z-a*v+d*u];
  const slab=(a,y,d,w,h,e,c,m,...uv)=>box(...at(a,y,d),u?w:e,h,u?e:w,c,m,...uv);
  const face=(a,y,d,w,h,c,m,...uv)=>panel(...at(a,y,d),w,h,Math.atan2(v,u),c,m,...uv);
  const stop=(a,d,w,e)=>{const [x,,z]=at(a,0,d);solid(x,z,u?w:e,u?e:w)};
  const post=(a,d)=>{
   const [x,,z]=at(a,0,d);
   lathe(x,z,[[0,.519],[.635,.519,0xa9a499],[.653,.48,0xc0bdb9],[.805,.463,0xadaea8],
    [.831,.429,0x797772],[7.188,.429,white,granite],[7.212,.46,0x8a8b82],[7.43,.478,0xd1cfc9]],12);
   for(let j=1;j<5;j++)lathe(x,z,[[.831+j*1.271,.432],[.854+j*1.271,.432,0x6c665a]],12);
   stop(a,d,1,1)
  };
  return {at,slab,face,stop,post}
 };
 // The tower sits back behind the louvered base. The south face drifts
 // 27 cm from west to east; follow this edge to avoid cutting the LOD2.
 for(const [ax,az,bx,bz,count] of [[0,53.13,70.79,53.40,22],[70.79,53.4,70.8,14.83,12],
  [70.8,14.83,0,14.81,22],[0,14.81,0,53.13,12]]){
  const w=Math.hypot(bx-ax,bz-az),u=(bx-ax)/w,v=-(bz-az)/w;
  const p=(a,y,d)=>[ax+a*u+d*v,y,az-a*v+d*u],westSide=ax===0&&bx===0;
  quad(p(-.079,34.52,.077),p(w+.079,34.52,.077),p(w+.079,153.08,.077),p(-.079,153.08,.077),white,curtain,count/8,26/4);
  for(let i=0;i<=count;i++){
   const a=w*i/count;
   beam(p(a,34.52,.137),p(a,153.06,.137),.099,0xc2cdca);
   if(i){
    const q=a-w*.5/count;
    beam(p(q,34.52,.12),p(q,153.06,.12),.065,westSide?0xbac8cc:0x768990)
   }
   if(!westSide)beam(p(a+.063,34.52,.115),p(a+.063,153.06,.115),.06,0x394954)
  }
  for(let i=1;i<26;i++){
   const y=153.08-118.56*i/26;
   beam(p(0,y,.133),p(w,y,.133),.085,0xb3c4c6)
  }
  for(const y of [34.64,36.29,37.4,38.49,145,149,153])
   beam(p(0,y,.132),p(w,y,.132),.14,0xb2bcb8)
 }
 const north=wall(77.17,0,-1,0),east=wall(77.17,33.3,0,1),south=wall(0,53.12,1,0),west=wall(0,0,0,-1);
 for(const [f,w,n] of [[east,33.3,5],[west,53.12,8],[south,31.88,5],[north,77.17,12]]){
  const {slab,face,post}=f;
  const from=f===south?2*w/n:0,to=f===west?w-2*w/n:w;
  if(f===east){
   // The front doors and the first five metres of glazing are separate
   // from the recessed lobby. Preserve the view through both vestibules.
   face(16.65,5.732,-.015,33.38,4.537,white,lobby,3.635);
   face(16.65,1.728,-.015,33.38,3.524,white,pane);
   face(16.65,1.728,-5.11,33.48,3.534,white,lobby,2.614);
   slab(16.65,3.532,-2.521,33.36,.147,5.27,0x685d51);
   slab(16.65,.016,-1.694,33.28,.052,6.837,0xa59980);
   slab(.098,1.75,-2.54,.22,3.5,5.354,0x8f7864);
   // The north return is glazed. Avoid a solid end cap across the lobby.
   slab(33.26,1.735,-5.12,.265,3.47,.217,iron);
   // Pair the corner piers with a continuous turn in the projecting eave.
   slab(33.3+.995,7.976,1.012,.773,1.178,.779,white,granite,1.55,1.24);
   slab(33.3+1.069,8.64,1.069,.839,.133,.839,0x5f544a);
   slab(33.3+.947,7.43,.97,.768,.105,.765,0xa59e91);
   for(let k=0;k<16;k++){
    const a=1.041+2.081*k;
    for(const d of [-4.71,-2.84,-.917])slab(a,3.431,d,.712,.024,.136,white,opal);
    slab(a,1.651,-5.029,.062,3.285,.096,iron)
   }
   for(const a of [4.13,13.267,20.033,28.217]){
    slab(a,1.737,-3.513,.957,3.496,.78,0xbab29e,granite,1.04,1.05);
    slab(a,.316,-1.431,.628,.63,.628,0x574c40);
    slab(a,.614,-1.431,.679,.065,.679,rim);
    for(let k=0;k<6;k++){
     const t=k*2.38,X=a+.348*sin(t),Z=-1.431+.316*cos(t);
     beam(f.at(a,.616,-1.431),f.at(X,1.199+k*.159,Z),.041,0x745539);
     panel(...f.at(X,1.257+k*.159,Z),1.233,1.046,t,0xc9ddb2,plants,.49,.49,.005,.505)
    }
   }
   slab(16.65,1.753,-4.28,4.738,3.468,.306,0x704d35);
   face(16.65,2.124,-4.106,3.818,.468,white,letters);
   slab(16.65,.53,-2.941,4.359,1.018,.81,0x765644);
   slab(16.65,1.082,-2.941,4.511,.087,.956,0xe1d7bd);
   for(const a of [15.384,17.916])slab(a,1.277,-2.869,.511,.317,.068,iron)
  }else if(f===north||f===south){
   returnWindows(f,from,w,n,f===north,{pane,granite,plants,opal,lobby,kit})
  }else face((from+to)/2,4.03,-.015,to-from+.08,8.16,white,lobby,(to-from)/w*n*.727);
  if(f===west)face(w/2,21.27,.041,w+.121,25.8,0xc3d3da,curtain,n/2,1.5);
  else face(w/2,21.27,.041,w+.121,25.8,white,shadeGlass,n*.67,4);
  slab(w/2,7.98,.407,w+1.28,1.19,1.96,white,granite,1.55,1.24);
  slab(w/2,8.64,.407,w+1.34,.135,2.18,0x5f544a);
  slab(w/2,34,.261,w+1.24,1.26,1.41,0xc5b2a2,granite,1.68,1.26);
  slab(w/2,34.61,.323,w+1.26,.116,1.47,iron);
  if(f!==west){
   slab(w/2,7.43,.596,w+1.17,.108,1.511,0xa59e91);
   slab(w/2,8.516,1.397,w+1.285,.038,.073,0x83786a);
   slab(w/2,33.419,.57,w+1.025,.087,1.246,0x5e554b)
  }
  for(let i=0;i<=n;i++){
   const a=w*i/n;
   if(f===east&&i>0&&i<n)for(const s of [-1,1])post(a+s*.594,.522);
   else if(f===east||f===north||f===south&&i===n)
    slab(a,3.765,.299,.991,7.53,.946,white,granite,.997,1.251);
   else if(i&&!(f===west&&i===n))post(a,.469);
   if(f===west)slab(a,21.02,.445,.465,24.85,.852,0xf2ede7,granite,1.2,1.46);
   else{
    // Let the pale piers run in front of the sunshades. The bronze
    // blades stop at each corner and meet a dark return behind the pier.
    slab(a,21.02,.569,.384,24.85,1.064,0xe0d8c9,granite,.977,1.461);
    slab(a,21.02,1.124,.294,24.85,.059,0xf8eddd,granite,.974,1.461);
    if(f===north||!i||i===n){
     slab(a,.293,.369,1.026,.593,.868,0x959187,granite,1.05,.607);
     slab(a,.614,.403,1.024,.047,.826,0x6e6a63);
     slab(a,7.269,.332,1.051,.165,.936,0xbdb5a5)
    }
    if(i){
     for(const y of [12.55,16.79,21.03,25.27,29.51])
      slab(a-w/n*.5,y,.159,w/n,.198,.266,0x463935);
     for(let k=0;k<3;k++)slab(a-w/n*(k+.5)/3,7.35,.766,.197,.037,.184,white,opal)
    }
   }
   if(!i)continue;
   for(let k=1;k<4;k++){
    const q=a-w/n*k/4;
    if(f===west)slab(q,21.02,.398,.044,24.85,.089,0xa59f98);
    else slab(q,21.02,.27,.059,24.85,.51,0x817569)
   }
   if(a<=from||a>to)continue;
   for(const y of [3.49,4.81,6.115])slab(a-w/n*.5,y,.087,w/n,.081,.164,iron);
   for(let k=0;k<3;k++)slab(a-w/n*(k+.5)/3,3.71,.06,.057,7.42,.146,0x716e62)
  }
  // Continuous shallow bronze blades project in front of the darker glass.
  for(let j=0;j<29;j++){
   const y=8.947+j*.851;
   if(f===west){
    // Shallow fins sit behind the stone piers so the windows remain
    // visible at a steep angle from Nakadori.
    slab(w/2,y,.367,w+.31,.048,.205,0x584c49);
    face(w/2,y+.011,.476,w+.31,.023,0xb8aaa1)
   }else{
    slab(w/2,y,.49,w+.313,.096,.765,0x5c4839);
    face(w/2,y+.017,.879,w+.309,.045,0xc4a985)
   }
  }
 }
 const doorNotice=surface('mutb-door-notice',256,320,(g,w,h,r)=>{
  r(0,0,w,h,'#e6e3d9');r(13,12,w-26,57,'#633830');
  g.fillStyle='#fffbea';g.textAlign='center';g.font='bold 27px sans-serif';g.fillText('三菱UFJ信託銀行',128,51,198);
  g.fillStyle='#362f2c';g.font='bold 37px sans-serif';g.fillText('本 店',128,127);
  g.font='18px Georgia,serif';g.fillText('HEAD OFFICE',128,154);
  r(28,178,200,1.8,'#b5a696');
  g.font='26px sans-serif';g.fillText('自 動 扉',128,236);
  g.font='16px sans-serif';g.fillText('AUTOMATIC DOOR',128,264)
 });
 const left=9.99,right=23.31;
 east.face(16.65,7.94,1.408,7.613,.925,white,letters);
 for(const a of [left,right]){
  const {slab,face,stop}=east;
  slab(a,3.37,1.403,4.89,.288,3.1,0xa5a39b);
  for(const y of [3.197,3.555])slab(a,y,1.429,4.978,.064,3.112,iron);
  face(a,3.376,2.973,2.123,.244,white,letters);
  // Panelled soffit and bronze perimeter, kept clear of the glass doors.
  slab(a,3.173,1.419,4.748,.032,3.035,0x897e6e);
  for(let k=-2;k<=2;k++)slab(a+1.056*k,3.153,1.413,.022,.021,3.034,0x433e34);
  for(const d of [.917,1.917,2.989])slab(a,3.151,d,4.784,.018,.021,0x433e34);
  for(const y of [3.249,3.493])slab(a,y,2.961,4.914,.029,.039,0xbbae98);
  for(const s of [-1,1]){
   const [px,,pz]=east.at(a+2.07*s,1.59,.927);
   panel(px,1.59,pz,1.78,3.15,s===1?PI:0,white,pane);
   for(let k=0;k<2;k++)slab(a+s*(.857+1.219*k),1.59,1.822,.091,3.23,.13,rim);
   const q=a+s*1.518;
   slab(q,.142,1.824,1.113,.193,.161,0x777269);
   slab(q,1.649,1.912,.364,.486,.024,0x685744);
   face(q,1.652,1.928,.336,.445,white,doorNotice);
   for(let k=0;k<3;k++)slab(a+1.34*s,3.153,.59+k*.922,.189,.039,.189,white,opal)
  }
  face(a,1.597,1.831,4.18,3.179,white,pane);
  slab(a,1.63,1.82,.071,3.22,.12,rim);
  for(const y of [.05,1.39,1.45,3.077])slab(a,y,1.827,4.18,y===1.45?.02:.038,.09,rim);
  const {at}=east;
  quad(at(a-3.22,.056,4.03),at(a+3.22,.056,4.03),at(a+3.22,.056,-.51),at(a-3.22,.056,-.51),white,shade);
  slab(a,.039,1.752,3.713,.063,1.439,0x4b4d48);
  // Bridge the 10 cm difference between the entrance mat and the
  // raised sidewalk. Continue the ribbed strip up to its through line.
  const curb=a===left?4.14:4.03,join=a===left?6.112:5.962;
  const strip=(q,w,y0,d0,y1,d1,c)=>quad(at(q-w/2,y1,d1),at(q+w/2,y1,d1),
   at(q+w/2,y0,d0),at(q-w/2,y0,d0),c);
  strip(a,3.735,.068,2.461,.146,curb,0xd7d1c5);
  strip(a,.307,.071,2.461,.152,curb,0xe1ad3f);
  strip(a,.307,.152,curb,.153,join-.121,0xe1ad3f);
  for(let j=-2;j<=2;j++){
   const q=a+j*.061;
   strip(q,.037,.076,2.461,.157,curb,0xffd673);
   strip(q,.037,.157,curb,.158,join-.121,0xffd673)
  }
  slab(a,.151,join,.313,.013,.316,0xe1ad3f);
  for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)
   slab(a+j*.064,.162,join+k*.064,.028,.01,.028,0xffd673);
  stop(a,.911,4.21,1.86)
 }
 function bed(f,a,d,w,tree=false){
  const {at,slab,stop}=f;
  slab(a,.147,d,w,.32,1.22,0xaea89e,granite,1.28,.358);
  slab(a,.31,d,w-.126,.034,1.06,0x473d2e);stop(a,d,w,1.22);
  quad(at(a-w/2-.37,.017,d+1.07),at(a+w/2+.37,.017,d+1.07),at(a+w/2+.37,.017,d-1.07),at(a-w/2-.37,.017,d-1.07),white,shade);
  for(let i=0;i<Math.floor(w/.158);i++)for(const s of [-1,1]){
   const q=a-w/2+.148+i*.158;
   panel(...at(q,.65,d+s*.28),.97,.891+.055*sin(i*5),.4+i*2.4,s>0?0xcae3b3:0xbdc29a,plants,.49,.49,.005,.505)
  }
  if(tree){
   const [x,,z]=at(a,0,d);
   beam([x,.299,z],[x,3.85,z],.187,0x534638);
   for(let k=0;k<6;k++){
    const t=2.4*k+a,X=x+1.02*sin(t),Z=z+1.02*cos(t),Y=4.17+sin(k*6.9);
    beam([x,1.63+k*.237,z],[X,Y,Z],.093,0x64503b);
    for(let j=0;j<3;j++)panel(X,Y+.4,Z,2.58,3.8,t+j*1.074,0xd3dfbc,plants,.49,.49,.505,.005)
   }
  }
 }
 bed(east,3.07,2.384,5.74);bed(east,30.27,2.384,5.5);
 east.slab(3.515,1.062,2.073,3.02,1.78,.456,white,granite,3.06,1.91);
 east.slab(3.515,1.441,2.331,2.677,.879,.087,0x624331);
 east.face(3.515,1.441,2.387,2.606,.826,white,bronze);
 for(const i of [4.43,15.44,24.1,33.95,51.76])bed(west,i,3.884,3.29,true);
 cafe(west,south,kit,pane,opal);
 finish();drawMutbCourt(scene,block,{granite,plants,pane,opal})
}

// The cafe wraps the southwest corner. The counter, lamps and furniture
// behind the two glazed fronts are shared when you walk around the bend.
function cafe(west,south,{box,panel,quad},pane,opal){
 const cloth=surface('mutb-cafe-sign',768,80,(g,w,h,r)=>{
  r(0,0,w,h,'#171820');g.font='bold 57px Arial,sans-serif';g.textAlign='center';g.fillStyle='#f0eeee';
  g.fillText('DEAN & DELUCA',384,61,556)
 });
 const blind=surface('mutb-cafe-blinds',768,512,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,w,0);['#a09e8f','#ded5bf','#c6b89d','#e4e0cb'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);for(let i=0;i<h;i+=6)r(0,i,w,1,'#5f564aa1');
  g.font='bold 53px Arial,sans-serif';g.textAlign='center';g.fillStyle='#363534';g.fillText('DEAN & DELUCA',384,325,494)
 });
 const backdrop=facadeGlass('cafe');
 panel(6.37,3.691,39.85,12.758,7.424,0,white,backdrop,1.7);
 panel(12.745,3.69,46.48,13.334,7.424,-H,white,backdrop,1.7);
 box(6.371,3.567,46.47,12.766,.185,13.302,0x655445);
 box(6.37,.013,46.48,12.724,.048,13.296,0x88745f);
 box(6.77,.583,43.71,10.32,1.079,1.051,0x71533d);
 box(6.77,1.16,43.71,10.441,.098,1.118,0xe2ceac);
 for(let i=0;i<9;i++){
  const x=2.44+i*1.059;
  box(x,.583,44.256,.035,1.079,.035,0x413228);
  box(x,1.273,43.9,.619,.155,.159,i%3?0xd8c29b:0x372d27);
  if(i%2){
   box(x,1.365,43.81,.691,.417,.735,0x312d24);
   panel(x,1.365,44.183,.611,.313,0,white,backdrop,.115,.153,.16,.234)
  }
  for(const z of [43.63,48.9]){
   box(x,2.988,z,.026,1.133,.026,iron);
   box(x,2.392,z,.287,.196,.287,white,opal)
  }
 }
 for(let k=0;k<5;k++){
  const x=1.361+2.54*k;
  for(const z of [47.323,51.174]){
   box(x,.41,z,.092,.781,.089,iron);
   box(x,.818,z,1.031,.071,.764,0xe3d9bb);
   for(const d of [-.726,.726]){
    box(x+d,.25,z,.33,.469,.345,0x433124);
    box(x+d,.504,z,.488,.098,.463,0x996745);
    box(x+1.23*d,.691,z,.094,.715,.465,0x694934)
   }
  }
 }
 box(0,3.695,53.12,.131,7.452,.143,iron);
 for(const [f,start,len] of [[south,0,31.88/5],[west,39.84,53.12/8]]){
  const {at,face,slab,stop}=f;
  for(let i=0;i<2;i++){
   const a=start+(i+.5)*len,w=len-.956,door=f===west&&!i;
   face(a,5.367,.002,len+.052,4.135,white,blind);
   face(a,1.646,.017,len,3.345,white,pane);
   for(let k=0;k<4;k++)slab(a-len/2+k*len/3,1.666,.046,.051,3.331,.091,iron);
   for(let k=0;k<4;k++)slab(a,3.369+1.013*k,.077,len,.073,.154,rim);
   if(door){
    for(const s of [-1,1]){
     slab(a+s*1.063,1.484,.137,.125,2.97,.252,rim);
     slab(a+s*.112,1.34,.19,.043,.793,.09,rim)
    }
    slab(a,2.945,.137,2.216,.164,.254,rim);
    slab(a,.029,.457,2.482,.055,.923,0x5b5952)
   }
   const deep=door?.613:1.685;
   const corners=[at(a-w/2,3.225,deep),at(a+w/2,3.225,deep),at(a+w/2,3.63,.096),at(a-w/2,3.63,.096)];
   quad(...corners,0x25242b);quad(...corners.reverse(),0x34333b);
   slab(a,3.103,deep,w,.256,.061,0x1a1b22);face(a,3.103,deep+.035,2.756,.254,white,cloth);
   if(!door)for(const s of [-1,1]){
    const t=a+s*1.279;
    slab(t,.764,1.288,.632,.052,.631,iron);
    slab(t,.391,1.288,.059,.742,.058,iron);slab(t,.05,1.288,.488,.053,.48,iron);
    for(const q of [-1,1]){
     const u=t+q*.586;
     slab(u,.47,1.288,.412,.049,.414,iron);
     for(const k of [-1,1])for(const l of [-1,1])slab(u+.159*k,.249,1.288+l*.159,.029,.484,.03,iron);
     for(let k=-2;k<=2;k++)slab(u+.194*q,.674,1.288+k*.079,.034,.433,.034,iron);
     slab(u+.194*q,.892,1.288,.034,.037,.397,iron)
    }
    stop(t,1.288,1.601,.632)
   }
  }
 }
}
