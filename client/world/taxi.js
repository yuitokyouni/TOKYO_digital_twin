import {canvasTexture} from '../render/texture.js';
// Bespoke road traffic. Toyota NTP10 body dimensions (m, excluding mirrors
// and lamp), with two illustrated Tokyo fleet liveries. All fleet and plate
// numbers are made up. Artwork is rendered locally, never fetched at runtime.
import * as T from '../lib/three.js';
export const taxiAxles=[-1.365,1.385];
const sides=[-1,1],ink=0x0d1420,alloy=0xb4c0c9,chrome=0xd9e4e8;
const {cos,sin,PI,abs,sqrt,max,min}=Math;
const atlas=new Map();
function lettering(km){
 if(atlas.has(km))return atlas.get(km);
 let map=null;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d');
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()};
  const white='#f8f9ec',gold='#ebd9a5',green='#23654c',id=km?'2864':'6138';
  const label=(x,y,t,px,col=white,w=600,font='bold')=>{
   g.textAlign='center';g.textBaseline='middle';g.font=font+' '+px+'px Arial,"Yu Gothic",sans-serif';
   g.fillStyle=col;g.fillText(t,x,y,w)
  };
  const cherry=(x,y,R,col)=>{
   for(let i=0;i<5;i++){
    const a=i*PI*.4;
    circle(x+sin(a)*R*.51,y-cos(a)*R*.51,R*.484,col);
   }
   label(x,y+1,'N',R*1.19,'#242c44',R*1.06,'bold italic');
  };
  // Door artwork, 2.04 × .55m. The second scheme leaves the paint exposed.
  if(km){
   // km JPN Taxi in the operator's vehicle guide. Keep the doors unwrapped.
   label(182,104,'km',131,'#f1f4fa',254,'500');rect(68,165,218,9,'#f1f4fa');
   label(535,104,'TAXI',90,white,274);
   label(852,102,id,101,'#164493',298);

  }else{
   label(175,126,'TAXI',89,white,259);
   const grad=g.createLinearGradient(340,185,579,64);grad.addColorStop(0,'#0757fb');grad.addColorStop(1,'#22eacf');
   circle(426,130,86,grad);circle(426,130,45,'#10223d');
   rect(424,97,90,32,'#10223d');rect(432,125,84,35,grad);
   circle(610,130,86,white);circle(610,130,45,'#10223d');
   label(837,114,'日本交通',46);label(837,169,'で GO !',44);
   label(265,239,'NIHONKOTSU',25,gold,268);
  }
  // Recessed green front/rear plates, brushed rims, fastening bolts.
  rect(2,282,322,162,'#7b9c90');rect(6,286,314,154,'#0e503e');
  label(163,320,km?'足立  530':'品川  530',39);label(34,387,km?'い':'あ',33);
  label(186,390,id.slice(0,2)+'-'+id.slice(2),86,white,240);
  for(const x of [37,286])circle(x,309,5,'#c6d0c0');
  // White roof lamp, side serial, service LED, priority and access marks.
  // Separate contours are baked into the sign as well as the roof shell.
  g.beginPath();g.moveTo(343,401);
  if(km){
   g.bezierCurveTo(362,372,367,282,500,282);
   g.bezierCurveTo(645,282,642,368,668,401)
  }else{
   g.lineTo(343,314);g.quadraticCurveTo(343,282,377,282);
   g.lineTo(634,282);g.quadraticCurveTo(668,282,668,314);g.lineTo(668,401)
  }
  g.fillStyle='#fffeef';g.fill();
  if(km){
   label(505,352,'km',89,'#123686',217,'600');rect(408,388,201,5,'#123686');
  }else{
   cherry(397,343,47,'#e6ada8');label(551,345,'TAXI',78,'#111729',195);
  }
  if(!km)label(839,314,'日本交通',32,gold,276);
  label(839,369,'無線 '+id,42,white,278);
  rect(343,419,228,84,'#21181e');label(457,462,'空 車',59,'#ff4a32',208);
  for(let j=0;j<8;j++)rect(344,421+10*j,226,2,'#1b121789');
  rect(607,415,89,89,'#284e9a');circle(643,432,8,white);
  g.lineWidth=6;g.strokeStyle=white;g.beginPath();g.arc(641,469,19,-.24,PI*1.36);g.stroke();
  g.beginPath();g.moveTo(643,440);g.lineTo(646,462);g.lineTo(665,462);g.lineTo(677,481);g.lineTo(684,478);g.stroke();
  if(km){
   rect(734,418,86,85,'#ed2983');circle(762,431,5,white);
   // A pink stroller pictogram near the rear lamp and front wheel arch.
   rect(750,460,51,11,white);circle(757,455,9,white);circle(795,444,12,white);
   rect(785,446,21,18,white);circle(762,480,6,white);circle(795,480,6,white);
  }else{
   circle(777,461,44,'#ef92b6');circle(777,450,19,white);circle(775,436,5,white);
   circle(771,451,2,'#cd5c8c');circle(783,451,2,'#cd5c8c');
   label(777,482,'BABY',12)
  }
  label(926,455,id,57);
  // Diffuse shapes behind tinted glass, streaks reflected from the curb.
  for(let j=0;j<2;j++){
   g.save();g.beginPath();g.rect(0,512+j*256,1024,256);g.clip();g.translate(0,512+j*256);
   const sky=g.createLinearGradient(0,0,0,256);
   ['#496882','#345069','#1c3043','#172631'].forEach((c,i)=>sky.addColorStop(i/3,c));
   rect(0,0,1024,256,sky);
   for(let t=0;t<(km&&j===0?2:3);t++){
    const x=km&&j===0?115+533*t:87+369*t;
    rect(x,190,161,100,'#101b27');rect(x+24,113,124,93,'#243342');
    rect(x+24,113,124,8,'#51606a');
   }
   const dx=j?277:246;
   circle(dx,115,39,'#17212e');circle(dx+8,123,34,'#34424d');
   rect(dx-32,108,74,17,'#182733');rect(dx-19,139,37,40,'#273443');
   circle(dx,239,83,'#172330');
   for(let i=-1;i<8;i++){
    g.save();g.translate(i*152,0);g.transform(1,-.08,-.145,1,0,0);
    rect(0,27,140,135,'#779abb20');rect(0,27,15,135,'#b8ceec24');
    rect(0,48,153,10,'#b3cee21f');rect(0,112,153,7,'#c8e6fc21');g.restore();
   }
   rect(0,0,1024,15,'#0d182f80');rect(0,244,1024,12,'#0f1b29');
   g.restore()
  }
  map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 }
 const m=new T.MeshBasicMaterial({map,color:map?0xffffff:0x344457,alphaTest:.48,side:T.DoubleSide});
 atlas.set(km,m);return m
}
export function taxiBody(Batch,style){
 const km=style==='km';
 const paint=km?0x171e2b:0x15253f,sun=km?0x303e4c:0x304664;
 const body=new Batch(),brake=new Batch(),p=[],uv=[];
 // Textured quads are combined in a single extra draw per car.
 function decal(a,b,c,d,x,y,w,h){
  p.push(...a,...b,...c,...a,...c,...d);
  const l=(x+.75)/1024,r=(x+w-.75)/1024,t=1-(y+.75)/1024,u=1-(y+h-.75)/1024;
  uv.push(l,u,r,u,r,t,l,u,r,t,l,t)
 }
 const front=(x,y,z,w,h,src,side=-1)=>{
  const f=(dx,dy)=>[x+side*dx*w/2,y+dy*h/2,z];
  decal(f(-1,-1),f(1,-1),f(1,1),f(-1,1),...src)
 };
 const serial=[693,284,306,117],access=[607,415,89,89],baby=[730,416,95,91],plate=[2,282,322,162];
 // A short nose, long parallel flanks, and upright tail. Each longitudinal
 // slice meets the wheel arches rather than clipping a rectangular hull.
 const hull=[[-2.186,.655,.805],[-2.132,.743,.85],[-1.968,.819,.89],[-1.72,.845,.917],[-1.38,.8475,.93],[-1.06,.847,.952],[.968,.847,.952],[1.4,.8475,.965],[1.868,.842,.976],[2.093,.805,.97],[2.162,.737,.938]];
 const section=z=>{
  let j=1;while(j<hull.length-1&&z>hull[j][0])j++;
  const a=hull[j-1],b=hull[j];
  return a.map((v,i)=>v+(b[i]-v)*(z-a[0])/(b[0]-a[0]))
 };
 const R=.357,stations=hull.map(k=>k[0]);
 for(const z of taxiAxles){
  for(let i=0;i<=11;i++)stations.push(z-R*cos(PI*i/11));
  stations.push(z-R-.007,z+R+.007)
 }
 stations.sort((a,b)=>a-b);
 for(const s of sides){
  const rows=stations.map(z=>{
   const [,width,h]=section(z),w=width*s,dist=min(...taxiAxles.map(u=>abs(u-z)));
   const y=dist<=R+.0001?.312+sqrt(max(0,R*R-dist*dist)):.157+max(0,abs(z)-1.82)*.137;
   return [[0,h+.004,z],[w*.707,h+.004,z],[w*.916,h-.012,z],[w*.978,h-.025,z],[w,h-.089,z],[w,h-.153,z],[w*.994,y+(h-.16-y)*.21,z],[w*.954,y,z]]
  });
  body.surface(rows,paint);
  // Faceted sky reflection on the pressed bonnet and a slim shoulder
  // highlight. Taper these into the actual cross-sections at both ends.
  for(let j=1;j<6;j++){
   const edgePoint=(i,u,v)=>{
    const [z,w,y]=hull[i];return [s*w*u,y+v,z]
   };
   body.quad(edgePoint(j-1,0,.007),edgePoint(j-1,.69,.007),edgePoint(j,.69,.007),edgePoint(j,0,.007),km?0x2b3440:0x263b57);
   body.quad(edgePoint(j-1,.69,.007),edgePoint(j-1,.897,-.005),edgePoint(j,.897,-.005),edgePoint(j,.69,.007),sun)
  }
  for(const z of taxiAxles){
   const inner=[],rim=[],edge=[];
   for(let i=0;i<=12;i++){
    const y=.312+R*sin(PI*i/12),v=z-R*cos(PI*i/12),w=section(v)[1];
    rim.push([s*(w-.014),y,v]);inner.push([s*.611,y-.014,v]);edge.push([s*w,y+.019,v])
   }
   body.strip(rim,inner,ink);body.strip(edge,rim,sun)
  }
  body.box(s*.822,.183,0,.03,.062,2.02,ink);
  if(!km)body.box(s*.842,.233,0,.014,.018,1.992,alloy);
  // Window sill, rising A pillar, satin roof rails, rear hatch frames.
  const profile=[[-1.157,.941,.798],[-.951,1.158,.761],[-.696,1.441,.725],[-.504,1.63,.691],[-.363,1.712,.68],[-.135,1.744,.682],[.98,1.75,.683],[1.77,1.729,.687],[1.966,1.698,.701],[2.025,1.584,.715],[2.082,1.065,.775],[2.124,.95,.786]];
  const cap=profile.map(([z,h,w])=>[[0,h,z],[s*w*.87,h-.013,z],[s*w,h-.042,z]]);
  body.surface(cap.slice(3,10),paint);
  body.surface(cap.slice(9),ink);
  const f=(x,y,z)=>[s*x,y,z];
  for(let j=0;j<profile.length-1;j++){
   const [a,b]=[cap[j][2],cap[j+1][2]];
   body.quad(a,b,f(.816,.927,b[2]),f(.816,.927,a[2]),ink);
   if(j<4)body.line(a,b,.039,paint,6);
   if(j>=4&&j<=8)body.line(a,b,.029,paint,5);
  }
  const side=(z,y,dx=0)=>f(.822-(y-.935)*.179+dx,y,z);
  const sidePanel=(z,y,w,h,t,dx=.004)=>{
   const at=(a,b)=>side(z-s*a*w/2,y+b*h/2,dx);
   decal(at(-1,-1),at(1,-1),at(1,1),at(-1,1),...t)
  };
  // The km fleet photo shows an undivided short quarter light, with
  // the vent divider in the sliding window just forward of the C pillar.
  const panels=km?[[-1.062,.025,-.46,.025],[.145,1.223,.145,1.223],[1.378,1.904,1.378,1.832]]:[[-1.062,.025,-.46,.025],[.145,1.143,.145,1.143],[1.247,1.913,1.247,1.887]];
  for(const [a,b,c,d] of panels){
   const v0=side(a,.979),v1=side(b,.979),v2=side(d,1.6),v3=side(c,1.6);
   if(km)decal(v0,v1,v2,v3,a<0?0:a<1?510:839,512,a<1?500:184,256);
   else decal(v0,v1,v2,v3,a<0?0:419,512,a<0?768:596,256);
   body.line(v3,v2,.013,alloy,5)
  }
  for(const z of [-.59,km?1.023:1.565])body.line(side(z,.977,.005),side(z,z<0?1.49:1.6,.005),.012,ink,4);
  body.line(side(-1.122,.959),side(1.963,.959),.014,km?ink:alloy,5);
  body.line(side(-1.115,.943),side(1.97,.943),.02,ink,5);
  body.line(side(1.941,.934),side(1.933,1.633),.056,paint,6);
  // Door seams, handles and sliding door track on the passenger side.
  for(const z of [-1,.083,1.016])body.line(f(.849,z>1?.695:.258,z),f(.849,.914,z),.006,ink,4);
  for(const z of [-.074,s<0?.294:.895]){
   body.box(s*.85,.84,z,.018,.06,.199,ink);
   body.box(s*.866,.845,z,.026,.033,.172,chrome)
  }
  if(s<0){
   const track=km?.776:.858;
   body.line(f(.849,track,1.061),f(.842,track,1.925),.017,ink)
  }
  const print=(z,y,w,h,t,x=.851)=>{
   const a=(i,j)=>f(x,y+j*h/2,z-s*i*w/2);
   decal(a(-1,-1),a(1,-1),a(1,1),a(-1,1),...t)
  };
  if(km){
   print(-.41,.835,.209,.105,[16,6,332,187]);
   print(-1.102,.671,.218,.109,[369,9,327,185]);
   print(1.297,.873,.145,.145,baby,.863);
   print(1.425,.732,.35,.065,[692,339,304,59]);

   body.line(f(.853,.242,.136),f(.852,.242,1.018),.012,alloy,5)
  }else{
   print(.001,.518,1.962,.52,[0,0,1024,277]);
   print(-1.347,.783,.384,.15,serial);print(1.37,.801,.128,.128,access);
   print(1.73,.797,.127,.127,baby);
   sidePanel(1.734,1.103,.195,.086,[832,424,174,70])
  }
  // Front fender-mounted mirrors: white/silver or the km green caps.
  const mirror=km?0xe4ff79:0xe3e7e9;
  body.line(f(.737,.88,-1.722),f(.858,1.065,-1.689),.029,ink,6);
  const shell=(scale,z)=>[[.069,.072],[.103,.046],[.103,-.048],[.073,-.074],[-.079,-.074],[-.103,-.046],[-.103,.044],[-.072,.072],[.069,.072]]
    .map(([u,v])=>f(.858+u*scale,1.087+v*scale,z+.18*u));
  const lip=shell(.83,-1.774),cowl=shell(1,-1.697),back=shell(1,-1.67);
  if(km){
   const split=(p,i)=>[p[i][0],1.078,p[i][2]];
   const top=p=>[split(p,6),p[6],p[7],p[0],p[1],split(p,1)];
   const bottom=p=>[split(p,1),p[2],p[3],p[4],p[5],split(p,6)];
   for(const [part,color] of [[top,mirror],[bottom,ink]]){
    body.plate(part(lip),color);body.strip(part(lip),part(cowl),color)
   }
  }else{
   body.plate(lip,mirror);body.strip(lip,cowl,mirror)
  }
  body.strip(cowl,back,ink);
  body.plate(back,ink);body.plate(shell(.87,-1.663),0x90abba);
  body.line(f(.559,.832,-2.112),f(.639,.944,-1.202),.011,sun,4)
 }
 body.box(0,.26,0,1.336,.19,4.16,ink);
 // Sloped windshield, dashboard LED behind the glass and high rear wiper.
 decal([.784,.95,-1.164],[-.784,.95,-1.164],[-.675,1.622,-.509],[.675,1.622,-.509],0,768,1024,256);
 for(const s of sides){
  body.line([s*.795,.929,-1.158],[s*.682,1.608,-.51],.043,paint,6);
  body.line([s*.765,.963,-1.16],[s*.013,.968,-1.153],.019,ink,5);
  body.line([s*.64,1.686,-.322],[s*.64,1.705,1.81],.013,sun,4)
 }
 body.box(0,1.627,-.48,1.338,.06,.091,paint,.52);
 front(-.377,1.044,-1.131,.34,.122,[343,419,228,84]);
 body.box(-.377,1.044,-1.084,.36,.133,.087,ink);
 // Chrome-edged grille and wraparound, two-part headlamps.
 body.box(0,.52,-2.128,1.355,.603,.119,paint);
 body.box(0,.548,-2.19,.934,.473,.016,alloy);
 body.box(0,.55,-2.201,.902,.438,.011,ink);
 for(let i=km?3:0;i<7;i++)body.box(0,.392+i*.054,-2.21,.894,.014,.012,i%2?0x7d8588:0xafb8bc);
 body.box(0,.275,-2.177,1.35,.079,.051,ink);
 body.tube([0,.62,-2.209],[0,.62,-2.226],.066,.064,alloy,10);
 body.tube([0,.62,-2.225],[0,.62,-2.23],.049,.049,0x153d60,10);
 for(const s of sides){
  const lo=.462,mid=.651,hi=.788;
  const lamp=(x,y,d=0)=>[x*s,y+(x-lo)*.22,-2.197+(x-lo)*.014+max(0,x-mid)*.46+max(0,x-.728)*.8+d];
  for(const [a,b] of [[lo,mid],[mid,hi]]){
   const band=(y,h,d,c)=>body.quad(lamp(a,y,d),lamp(b,y,d),lamp(b,y+h,d),lamp(a,y+h,d),c);
   band(.535,.211,0,ink);band(.558,.167,-.008,alloy);band(.601,.091,-.013,0x526879);
   band(.566,.025,-.016,chrome);band(.65,.036,-.016,0xe6f3f8);
   if(b===hi)band(.56,.05,-.019,0xe49d37)
  }
  body.tube(lamp(.553,.638,-.019),lamp(.553,.638,-.027),.057,.054,0xf5fbff,10);
  if(km){
   // Front bumper badge and stroller icon follow the wrap around the corner.
   const corner=(u,h,d=0)=>[s*u,h,-2.233+max(0,u-.61)*.72-d];
   const shape=h=>[corner(.46,h),corner(.61,h),corner(.768,h),[s*.807,h,-1.979]];
   body.strip(shape(.241),shape(.547),paint);
   body.strip(shape(.239),shape(.28),ink);
   front(s*.536,.451,-2.237,.136,.081,[16,6,332,187]);
   const pt=(u,v)=>corner(.687-s*u*.064,.448+v*.074,.006);
   decal(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),...baby);
   continue
  }
  body.box(s*.611,.386,-2.184,.221,.181,.033,ink,0,-s*.10);
  body.box(s*.606,.315,-2.203,.193,.022,.021,chrome,0,-s*.094);
  body.box(s*.611,.398,-2.204,.143,.038,.022,0xedf2ed,0,-s*.09);
  // Chrome surround on the lower lights and the grille cheeks.
  const point=(x,y)=>[s*x,y,-2.213];
  for(const [a,b] of [[[.491,.478],[.507,.31]],[[.507,.31],[.69,.317]],[[.69,.317],[.728,.417]],[[.465,.334],[.475,.773]]])
   body.line(point(...a),point(...b),.013,alloy,5);
  body.line(point(.474,.777),point(.23,.791),.012,chrome,4);
  body.line([s*.012,.787,-2.202],[s*.466,.78,-2.208],.014,chrome,5);
 }
 front(0,.419,-2.228,.333,.165,plate);
 // Hatch panel and vertical corner lamps.
 body.box(0,.596,2.108,1.427,.696,.135,paint);
 body.box(0,.306,2.146,1.463,.124,.071,ink);
 body.box(0,.876,2.181,1.239,.038,.023,chrome);
 body.box(0,.673,2.179,.471,.236,.019,ink);
 front(0,.669,2.192,.331,.166,plate,1);
 decal([-.658,1.026,2.142],[.658,1.026,2.142],[.647,1.606,2.052],[-.647,1.606,2.052],389,512,628,256);
 body.box(0,1.634,2.025,1.418,.046,.128,paint);
 body.line([0,1.051,2.15],[.557,1.118,2.139],.014,ink,5);
 front(-.521,1.156,2.131,.124,.124,access,1);if(!km)front(.491,1.15,2.132,.13,.13,baby,1);
 if(km)front(.53,.438,2.175,.16,.084,[16,6,332,187],1);
 else front(.49,.758,2.185,.256,.101,serial,1);
 for(const s of sides){
  const light=(y,w,h,c,b=body,z=2.135)=>b.box(s*.724,y,z,w,h,.083,c,-.095,s*.208);
  light(1.158,.133,.844,0x561523,body,2.103);
  light(1.004,.123,.298,0xd51c2a,brake,2.141);
  light(1.229,.105,.13,0xe4e4dc,body,2.115);
  light(1.389,.085,.176,0xcd1722,brake,2.098);
  light(.812,.129,.047,0xeacfb1,body,2.148);
  light(.495,.165,.041,0xa50d19,body,2.145)
 }
 brake.box(0,1.623,2.093,.362,.023,.01,0xe5112e);
 // The lamp sits over the front seats. The lower black moulding
 // follows the roof, then a separate white lens tapers at the ends.
 const zLamp=-.181,base=1.761,height=.128,w=.51;
 if(km){
  const center=1.857,R=.105;
  body.tube([0,1.72,zLamp],[0,1.777,zLamp],.096,.073,ink,12);
  for(let j=0;j<9;j++){
   const point=i=>[0,center-R*cos(PI*i/9),zLamp],r=i=>max(.011,R*sin(PI*i/9));
   body.tube(point(j),point(j+1),r(j),r(j+1),0xfbfaf6,16)
  }
  const logo=[352,306,305,92];
  front(0,center,zLamp-.106,.143,.074,logo);
  front(0,center,zLamp+.106,.143,.074,logo,1);
  for(const s of sides){
   const pt=(i,j)=>[s*.106,center+j*.03,zLamp-s*i*.068];
   decal(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),700,8,317,186)
  }
 }else{
  body.box(0,1.746,zLamp,w+.04,.033,.179,ink);
  const profile=[[ -.5,0],[-.5,.72],[-.48,.88],[-.44,.98],[-.40,1],[.40,1],[.44,.98],[.48,.88],[.5,.72],[.5,0]];
 const lens=side=>profile.map(([a,b])=>[a*w,base+b*height,zLamp+side*(.079-.014*b)]);
 const back=lens(1),face=lens(-1);
 body.strip(face,back,0xf8f8ed);
 for(const dir of sides){
  const at=(a,b)=>[a*w*.5,base+b*height,zLamp+dir*(.08-.014*b)];
  decal(at(-dir,0),at(dir,0),at(dir,1),at(-dir,1),342,282,327,120)
 }
 }
 const marks=new T.BufferGeometry();
 marks.setAttribute('position',new T.Float32BufferAttribute(p,3));
 marks.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 marks.computeVertexNormals();
 return {body:body.geometry(),brake:brake.geometry(),marks,lettering:lettering(km)}
}
