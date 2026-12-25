// 三井住友銀行東館, the west end of Eitai-dori and the adjacent Marunouchi
// Terrace. Both upper envelopes and the stepped roofs come from skyline().
// https://www.rising-square.jp/access.html
// https://www.skyscrapercenter.com/building/sumitomo-mitsui-banking-corporation-east-tower/26426
// https://www.mjpm.co.jp/business/result/marunouchiterrace.html
// The pier pitch, setbacks, planting beds and signs are visual estimates.
import {surface,facadeTools} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const white=0xffffff,graphite=0x323738,bronze=0x55483d,silver=0xaaa999;
const H=Math.PI/2;
function finishes(){
 const stone=surface('east-granite',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#cbbca2');
  for(let k=0;k<11000;k++)r(R()*w,R()*h,1+R()*3,R()*2,k%2?'#5c474035':'#f8ead84d');
  for(let y=0;y<h;y+=128){r(0,y,w,2,'#756d5e');r(0,y+2,w,1,'#ebdeca')}
 },true);
 const office=surface('east-ribbon',768,512,(g,w,h,r,R)=>{
  for(let y=0;y<h;y+=128){
   const grad=g.createLinearGradient(0,y,0,y+128);
   ['#24343d','#708898','#9cb7c8','#708795'].forEach((c,i)=>grad.addColorStop(i/3,c));
   r(0,y,w,128,grad);
   for(let x=0;x<w;x+=96){
    r(x,y,96,128,R()<.45?'#d7dfd914':'#1c292e21');
    if(R()<.5)for(let j=0,n=R()*18;j<n;j++)r(x,y+j*4,96,3,'#cecdc589');
    if(R()<.6)r(x+12,y+26,54,1.5,'#faebca98');
    r(x,y,3,128,'#263132');r(x+3,y,1,128,'#9e9e9a')
   }
   r(0,y+99,w,29,'#3c4950');r(0,y+98,w,2,'#96a2a3');r(0,y+118,w,4,'#2a3137')
  }
 });
 const lobby=surface('east-atrium',1024,768,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#202828','#536764','#74948f','#263c38','#485c56','#30403c'].forEach((c,i)=>grad.addColorStop(i/5,c));
  r(0,0,w,h,grad);
  for(let x=0;x<w;x+=128){
   r(x,0,128,h,R()<.55?'#11212426':'#d5e2d815');
   for(let j=0;j<9;j++)r(x+17,29+21*j,90,3,'#ffedc58a');
   for(let j=0;j<4;j++)r(x+30*j,475,13,244,j%2?'#d9c39547':'#bba57334');
   r(x+22,479,63,3,'#fff0cbad');r(x+13,626,95,82,'#13232055');
   r(x,0,6,h,'#222e2b');r(x+6,0,2,h,'#abafa2')
  }
  for(let j=0;j<32;j++){
   const x=R()*w,y=R()*260+264;
   g.fillStyle='#16372a22';
   for(let k=0;k<50;k++){
    g.beginPath();g.ellipse(x+R()*102,y+R()*82,2+R()*20,3+R()*19,k,0,6.29);g.fill()
   }
  }
  for(const y of [224,456,733]){r(0,y,w,6,'#223430');r(0,y+6,w,2,'#b5bfb0')}
 });
 return {stone,lobby,office}
}
function nameplate(text){
 return surface('east-sign-'+text,1024,112,(g,w,h,r)=>{
  r(0,0,w,h,'#282a26');g.textAlign='center';
  g.font='bold 63px sans-serif';g.fillStyle='#070907';g.fillText(text,516,85);
  g.fillStyle=text==='三井住友銀行東館'?'#f1d299':'#fff8dc';g.fillText(text,512,81)
 })
}
// Positive distance from the measured clockwise ring is the street side.
// Re-use each edge's actual angle, including the skewed terrace returns.
function edge(kit,p,i){
 const [a,b]=p[i],[x,z]=p[(i+1)%p.length];
 const w=Math.hypot(a-x,z-b),u=(a-x)/w,v=(z-b)/w,yaw=Math.atan2(v,u);
 const at=(s,y,d)=>[(x+a)/2+u*s+v*d,y,(z+b)/2-v*s+u*d];
 const face=(s,y,d,l,h,c,m,...uv)=>kit.panel(...at(s,y,d),l,h,yaw,c,m,...uv);
 function part(s,y,d,l,h,t,c,m,repeat=4){
  if(Math.abs(y-h/2)<.001){y-=.01;h+=.02}
  const top=y+h/2,base=y-h/2,L=s-l/2,R=s+l/2,F=d+t/2,B=d-t/2;
  const lf=at(L,top,F),rf=at(R,top,F),lb=at(L,top,B),rb=at(R,top,B);
  face(s,y,F,l,h,c,m,1,h/repeat);
  kit.panel(...at(s,y,B),l,h,yaw+Math.PI,c,m,1,h/repeat);
  for(const side of [-1,1])kit.panel(...at(s+side*l/2,y,d),t,h,yaw+side*H,c,m,1,h/repeat);
  kit.quad(lf,rf,rb,lb,c);
  kit.quad(at(L,base,B),at(R,base,B),at(R,base,F),at(L,base,F),c)
 }
 function solid(s,d,l,t){
  const [X,,Z]=at(s,0,d);
  kit.solid(X,Z,Math.abs(u)*l+Math.abs(v)*t,Math.abs(u)*t+Math.abs(v)*l)
 }
 return {w,face,part,solid}
}
function doors({face,part},mid,span,text){
 // Vestibule with receding ceiling lights, reflection band, and glass
 // safety dots. Keep the shop display or lobby mullions out of the doors.
 const vestibule=surface('east-vestibule',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#1b1d19','#625540','#526662','#293333','#394441','#968d78'].forEach((c,i)=>t.addColorStop(i/5,c));
  r(0,0,w,h,t);
  for(let i=0;i<12;i++){
   const x=i*64;
   r(x,0,64,412,R()<.5?'#1d2b261f':'#eeead91b');
   r(x,155,5,250,'#1c271ed6');
   r(x+4,86,24,4,'#fff1bf');
   r(x+9,286,12,4,'#efeddb')
  }
  for(const side of [-1,1]){
   for(let i=1;i<=6;i++)r(384+side*510/(i+1)-48/i,154-143/i,96/i,9/i,'#ffebbc');
   for(let i=0;i<3;i++)r(369+side*(135+i*88),110-36*i,22+3*i,334+47*i,'#aa8c6370');
   r(376+side*104,136,14,267,'#1b2829')
  }
  r(291,176,187,178,'#28373794');r(306,182,158,51,'#b5ccb263');
  for(let x=4;x<w;x+=16)r(x,272,5,5,'#ebf1dfb9')
 });
 face(mid,1.62,.219,span,3.23,white,vestibule);
 part(mid,3.51,.38,span,.6,.54,graphite);
 if(text)face(mid,3.51,.66,span-.1,.585,white,nameplate(text));
 for(let k=-2;k<=2;k++)part(mid+k*span/4,1.61,.257,.086,3.22,.154,bronze);
 for(const sign of [-1,1]){
  part(mid+sign*.115,1.37,.38,.045,1.18,.072,silver);
  part(mid+sign*span*.49,1.5,.356,.033,2.86,.038,0xffe1aa)
 }
 if(text==='MARUNOUCHI TERRACE'){
  part(mid,3.89,1.07,span+.4,.15,2.02,bronze);
  part(mid,3.803,1.61,span-.23,.024,.09,0xffeabc)
 }
 part(mid,.139,.26,span,.32,.16,graphite)
}
function shade(kit,x,z,w,d){
 kit.quad([x-w,.01,z+d],[x+w,.01,z+d],[x+w,.01,z-d],[x-w,.01,z-d],white,shadows(surface))
}
function planting(kit){
 const {box,panel,solid,beam}=kit,plants=leaves(surface);
 function bed(x,z,w,d,h,trees=[]){
  const ew=w>d,len=Math.max(w,d);
  shade(kit,x,z,w*.64+.65,d*.64+.65);
  box(x,.15,z,w,.35,d,0x89877c);box(x,.33,z,w-.09,.036,d-.09,0x493d33);
  solid(x,z,w,d);
  for(let i=0;i<len/.4;i++){
   const a=.4*i+.2-len/2;
   for(const side of [-1,1]){
    const b=side*.24;
    panel(x+(ew?a:b),.28+h*.46,z+(ew?b:a),1.02,h+.09*Math.cos(i*4),(ew?0:H)+side*.65,side<0?0xc5d0b4:0xa3bd9a,plants,.49,.49,.005,.505)
   }
  }
  for(const [offset,height] of trees){
   const X=x+(ew?offset:0),Z=z+(ew?0:offset);
   shade(kit,X,Z,height*.47,height*.44);
   beam([X,.29,Z],[X-.13,height*.64,Z+.09],height*.03,0x584739);
   for(let i=0;i<6;i++){
    const theta=i*2.4+X,rad=height*(i<4?.19:.09);
    const x1=X+rad*Math.cos(theta),z1=Z+rad*Math.sin(theta),y1=height*(.52+i*.058);
    beam([X-.06,height*(.24+i*.052),Z+.05],[x1,y1,z1],height*.014,0x594738);
    for(const a of [theta,theta+H])
     panel(x1,y1+.28,z1,.49*height,height*.54,a,i<3?0x96b69f:0xc1cbab,plants,.49,.49,.505,.005)
   }
  }
 }
 return bed
}
function forecourt(kit){
 const bed=planting(kit);
 bed(-199.36,-349.88,1.95,6.98,.86,[[-2.05,8.7],[1.87,9.8]]);
 bed(-199.39,-343.03,1.79,1.05,.53);
 bed(-200.35,-345,.74,3.8,.29);
 bed(-199.02,-317.27,1.84,19.1,.82,[[-5.98,8.3],[.24,7.7],[7.2,8.62]]);
 bed(-182.7,-362.51,11.1,1.52,.73,[[-3,7.4],[2.6,9.3]]);
 bed(-163.47,-362.85,18.46,1.52,.78,[[-7,9],[.2,8.4],[6.9,7.8]]);
 bed(-139.46,-362.85,5.41,1.52,.74,[[.42,8.2]]);
 const marker=surface('east-directory',1024,544,(g,w,h,r)=>{
  r(0,0,w,h,'#3c403e');r(46,171,932,3,'#bbbdb5');
  for(const [s,y,size] of [['三井住友銀行東館',127,92],['三井住友銀行',266,62],['三井住友フィナンシャルグループ',360,62],['SMBC信託銀行',451,62]]){
   g.font='bold '+size+'px sans-serif';g.fillStyle='#171b19';g.fillText(s,61,y+5,900);
   g.fillStyle='#e5e6dc';g.fillText(s,57,y,900)
  }
 });
 const {box,panel,solid}=kit;
 box(-199.42,.21,-344.96,1.18,.46,2.98,0x686d64);
 box(-199.42,1.117,-344.96,.68,1.4,2.66,graphite);
 panel(-199.769,1.117,-344.96,2.62,1.377,-H,white,marker);
 solid(-199.42,-344.96,1.18,2.98);
 for(const z of [-345.95,-343.91,-341.48,-339.59,-336.44,-334.56,-332.82,-329.74,-327.75]){
  shade(kit,-201.33,z,.63,.61);
  box(-201.33,.417,z,.38,.90,.38,0x484b4a);
  box(-201.33,.838,z,.389,.037,.389,silver);
  solid(-201.33,z,.38,.38)
 }
 // Keep the route through the glass canopy and on to the east-west
 // pedestrian passage clear. The benches face each other across the walk.
 // The open steel grid by Naka-dori is separate from the covered
 // passage to the west. Preserve the path on its south side.
 bed(-117.07,-352.7,5.38,1.63,.37,[[-1.32,4.18],[1.95,3.67]]);
 for(const z of [-359.12,-350.51]){
  box(-113.37,5.16,z,15.98,.265,.21,graphite);
  for(const x of [-121.26,-113.37,-105.48]){
   box(x,2.515,z,.208,5.07,.208,graphite);
   solid(x,z,.208,.208)
  }
 }
 for(const x of [-121.26,-117.32,-113.37,-109.42,-105.48])
  box(x,5.16,-354.81,.21,.265,8.55,graphite);
 for(const z of [-356.16,-353.5])box(-113.37,5.121,z,15.98,.17,.154,graphite);
 const sail=surface('terrace-sail',512,512,(g,w,h,r)=>{
  r(0,0,w,h,'#d37c3f');g.fillStyle='#fff3e7';g.font='bold 26px sans-serif';g.fillText('MARUNOUCHI',212,112);g.fillText('TERRACE',285,145)
 });
 // Duplicate the reverse of the corner banner without mirroring lettering.
 for(const sign of [-1,1]){
  const x=-105.48+sign*.014;
  const A=[x,2.36,-359],B=[x,4.99,-356.3],C=[x,5.01,-356.3],D=[x,5.01,-359];
  if(sign<0)kit.quad(A,B,C,D,white,sail);
  else kit.quad(B,A,D,C,0xde8844)
 }
 bed(-133.73,-343.12,1.37,11.64,.7,[[-3.4,7.4],[3.75,8.05]]);
 bed(-138.48,-323.66,1.44,13.3,.59,[[-3.8,6.5],[4.37,7.2]]);
 for(const [x,z] of [[-117.1,-351.53],[-117.1,-353.88],[-108.37,-356.68],[-132.64,-343.18],[-127.38,-320.47]]){
  const ew=x>-120;
  shade(kit,x,z,ew?2.83:1.05,ew?1.05:2.83);
  if(ew){
   box(x,.25,z,3.7,.56,.52,0x66422f);
   box(x,.51,z,4.31,.154,.95,0xf3f2e9);
   if(x>-110)box(x,.687,z,3.71,.55,.26,0x74462f);
   solid(x,z,4.31,.95);continue
  }
  box(x,.22,z,.51,.52,3.75,0x8b8070);
  for(let i=-2;i<=2;i++)box(x+.114*i,.496,z,.1,.055,3.95,0xa57952);
  solid(x,z,.56,3.95)
 }
}
export function smbcEast(scene,block,b){
 const kit=facadeTools(scene,block,'三井住友銀行東館',0,0,0);
 const {stone,office,lobby}=finishes();
 for(let i=0;i<b.p.length;i++){
  const e=edge(kit,b.p,i),{w,face,part,solid}=e;
  const top=i<4?136.78:149.14,head=31.2,span=top-head,center=head+span/2;
  const n=i===8?9:Math.max(1,Math.round(w/6.55)),bay=(w-1.27)/n;
  face(0,center,.112,w+.04,span,white,office,n*.5,i<4?5.5:6.25);
  if(i===1||i===5||i===7){
   for(let j=0;j<=(i===1?66:75);j++){
    const y=head+1.568*j;
    part(0,y,.43,w+.1,j%3?.132:.29,.81,graphite);
    face(0,y+.042,.846,w+.1,.038,0x9e9381)
   }
  }else{
   for(let j=0;j<=n*2;j++){
    const a=(w-.38)*(j/(n*2)-.5);
    part(a,center,.451,.37,span,1.013,white,stone);
    face(a,center,.963,.065,span,0xb4a78e)
   }
  }
  face(0,5.654,.111,w+.05,11.372,white,lobby,n*.5);
  face(0,21.1,.112,w+.05,19.8,0xc0bdb1,office,n*.5,1);
  // A taller two-tier stone base surrounds the glazed hall. Free-standing
  // columns on the west and north create depth from pavement level.
  const front=i===8||i===1||i===2;
  const depth=front?1.78:.58;
  for(let k=0;k<=n;k++){
   const a=(k-n/2)*bay;
   part(a,11.56,depth/2,1.26,23.12,depth,white,stone);
   solid(a,depth/2,1.26,depth);
   part(a,26.95,.67,1.05,8.25,1.35,white,stone);
   if(k===n)continue;
   part(a+bay/2,26.94,.64,.65,8.22,1.29,white,stone);
   for(let j=1;j<=3;j++)part(a+j*bay/4,5.63,.156,.065,11.26,.085,graphite);
   if(front)part(a+bay/2,11.01,1.16,2.32,.08,.15,0xffecc3)
  }
  for(const [y,h,t] of [[11.58,1.04,depth+.12],[22.97,.87,depth+.15],[30.74,.94,1.57]]){
   part(0,y,t*.5,w+.08,h,t,white,stone);
   part(0,y-h*.5,t*.5,w+.09,.106,t+.03,bronze)
  }
  // Rising Square's 1F plan shows two doors on Hibiya-dori and
  // the Earth Garden entrance towards the east end of Eitai-dori.
  if(i===8){
   doors(e,-2*bay,bay-1.4,'三井住友銀行東館');
   doors(e,-bay,bay-1.4,null)
  }
  if(i===1)doors(e,-2.5*bay,bay-1.4,'SMBC  RISING  SQUARE')
 }
 forecourt(kit);kit.finish()
}
function terrace(kit,b){
 const {office}=finishes();
 const shop=surface('terrace-brass-store',1024,768,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#21272e','#5d7680','#293a3e','#473427','#936d4d','#272925'].forEach((c,i)=>t.addColorStop(i/5,c));
  r(0,0,w,h,t);
  for(let i=0;i<8;i++){
   const x=i*128;
   if(i%3===1){
    r(x+8,413,112,260,'#312922');r(x+15,421,98,245,'#cbac78');
    for(let j=0;j<7;j++)r(x+14,486+j*15,99,4,'#a07c50')
   }else{
    for(let j=0;j<4;j++){
     const y=440+j*68;
     for(let k=0;k<12;k++)r(x+6+k*9,y+R()*16,5,37,k%2?'#a57246':'#6a4229');
     r(x,y+43,128,4,'#2d201d');r(x,y+47,128,2,'#e7b369')
    }
   }
   r(x+56,0,3,335,'#282621');r(x+36,330,44,17,'#be945b');r(x+38,347,40,5,'#ffefb0');
   r(x,0,7,h,'#1c2225');r(x+7,0,2,h,'#968573')
  }
  for(const y of [199,369,691])r(0,y,w,9,'#24201b')
 });
 for(let i=0;i<b.p.length;i++){
  const e=edge(kit,b.p,i),{w,face,part,solid}=e;
  const n=Math.max(1,Math.round(w/1.68));
  // Leave the upper setbacks to LOD2. Continue the slender bronze fins
  // above the lower skin without filling in the roof terraces.
  face(0,4.28,.097,w+.03,8.60,white,shop,n/8);
  face(0,13.97,.105,w+.03,11.02,0xe1cdb2,office,n/8,.5);
  const cap=i===4?40.7:i===5?41:19.5;
  for(let j=0;j<=n;j++){
   const a=(w-.17)*(j/n-.5),full=(j%4===0||j===n)&&!(i===5&&Math.abs(a-w*.3)<3);
   const low=full?0:8.6;
   part(a,(cap+low)/2,.33,full?.281:.143,cap-low,.66,graphite);
   face(a,(cap+low)/2,.67,full?.201:.114,cap-low,0x966c4a);
   if(full)solid(a,.33,.281,.66);
   else if(i!==5||Math.abs(a-w*.3)>=3)part(a,4.31,.153,.073,8.62,.21,bronze)
  }
  for(const y of [8.65,19.42])part(0,y,.423,w+.03,.247,.876,bronze);
  if(i===5)doors(e,w*.3,5.62,'MARUNOUCHI TERRACE')
 }
}
export function smbcEastAnnex(scene,block,b){
 const id=b.id.slice(5,13);
 const kit=facadeTools(scene,block,id==='2247a8b1'?'丸の内テラス':'東館附属部',0,0,0);
 if(id==='2247a8b1')terrace(kit,b);
 else if(id==='af522b82'){
  // Span the plaza at 5 m, with a clear centre at street level.
  const {box,solid}=kit;
  box(-129.1,5.29,-356.04,15.21,.32,6.18,0x819594);
  for(let j=0;j<=10;j++)box(-136.46+j*1.47,5.067,-356.04,.107,.24,6.18,graphite);
  for(const z of [-358.86,-353.21]){
   box(-129.12,5.05,z,15.33,.42,.237,graphite);
   box(-129.12,4.813,z,14.37,.035,.065,0xf9ecc5);
   for(const x of [-135.54,-122.38]){
    box(x,2.41,z,.31,4.86,.31,graphite);
    solid(x,z,.31,.31)
   }
  }
 }else{
  const {stone}=finishes();
  // A screened return by the west entrance and the low service wing.
  for(let i=0;i<4;i++){
   const {w,face,part}=edge(kit,b.p,i);
   face(0,b.h/2,.018,w+.045,b.h,graphite);
   for(let j=0;j<=Math.floor(b.h/.46);j++)part(0,.14+j*.46,.069,w,.197,.19,bronze);
   for(let j=0,n=Math.ceil(w/3.4);j<=n;j++)
    part((w-.35)*(j/n-.5),b.h/2,.048,.35,b.h,.297,white,stone)
  }
  kit.quad(...b.p.map(([x,z])=>[x,b.h,z]).reverse(),0x696760)
 }
 kit.finish()
}
