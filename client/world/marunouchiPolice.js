// Marunouchi police station, 2024. Only the outside is modelled.
// https://www.keishicho.metro.tokyo.lg.jp/about_mpd/shokai/ichiran/kankatsu/marunouchi/ps_info.html
// https://skyskysky.net/construction/202150.html (north and west elevations)
// https://pbs.twimg.com/media/GGSEBo-aAAAGlBt.png (Hibiya-dori entrance)
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';
import {ShapeUtils,Vector2} from '../lib/three.js';

const {PI,hypot,cos,sin,round}=Math;
const white=0xffffff,iron=0x38383b,bronze=0x584e42;
function facing(dark){
 return surface('mpd-panel-'+dark,384,512,(g,w,h,r,R)=>{
  const base=dark?'#4e4c4a':'#f6f6f4';
  r(0,0,w,h,base);
  for(let i=0;i<27000;i++)r(R()*w,R()*h,1+R()*2,1.5,R()<.49?'#2922211a':'#fffff62d');
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#1b1d2031');t.addColorStop(.08,'#27242600');
  t.addColorStop(.87,'#fffef811');t.addColorStop(1,'#72685814');r(0,0,w,h,t);
  const n=dark?4:1;
  for(let i=0;i<n;i++){r(0,i*h/n,w,3,dark?'#1e1d1d':'#828587');r(0,i*h/n+3,w,2,'#feeac04a')}
  r(0,0,3,h,dark?'#231f19':'#899296');r(3,0,1,h,'#fffffc3e')
 },true)
}
function ribbon(){
 return surface('mpd-ribbon',1024,256,(g,w,h,r,R)=>{
  for(let i=0;i<8;i++){
   const x=i*w/8,t=g.createLinearGradient(x,0,x+22,h);
   ['#162733','#687881','#859097','#3f4c58'].forEach((v,i)=>t.addColorStop(i/3,v));
   r(x,0,128,h,t);
   const end=R()>.3?223:42+R()*109;
   r(x+6,15,118,end,'#d0d0c54b');
   for(let k=0;k<end;k+=4)r(x+6,15+k,118,2,'#16293755');
   if(i%3===0)r(x+17,29,86,5,'#fff1cf84');
   r(x,0,128,h,R()>.43?'#b9d6ee1d':'#2133494f');
   r(x,0,5,h,'#212629');r(x+5,0,2,h,'#abb4b4')
  }
  r(0,0,w,15,'#161d23');r(0,h-7,w,7,'#2a3137')
 })
}
function lobby(){
 return surface('mpd-reflections',1024,640,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#2e3435','#647782','#323333','#ad9a74','#34424a','#818e93'].forEach((v,i)=>t.addColorStop(i/5,v));
  r(0,0,w,h,t);
  for(let j=0;j<15;j++){
   const x=j*w/15;
   r(x,10,62,h-10,R()<.49?'#25222146':'#d2dddf0c');
   r(x+5,264,59,147,'#161c213c');r(x+10,284,48,5,'#fff8d68c');
   r(x+3,483,60,25,'#22232665')
  }
  for(let j=0;j<3;j++){
   const x=120+j*387;
   for(let k=0;k<54;k++){
    const xx=x+(R()-.5)*339,y=28+R()*305;
    g.beginPath();g.moveTo(x,525);g.lineTo(x+(.25*(xx-x)),354);g.lineTo(xx,y);
    g.lineWidth=R()*1.8;g.strokeStyle='#1b24251c';g.stroke();
    for(let i=0;i<65;i++){
     g.fillStyle=R()<.6?'#1f262c7a':'#6279664a';
     g.beginPath();g.ellipse(xx+(R()-.5)*116,y+(R()-.5)*70,1.3+R()*5,1.1+R()*3,R()*PI,0,2*PI);g.fill()
    }
   }
  }
  r(0,0,w,342,'#2727233e');
  for(let j=0;j<10;j++){
   const x=j*w/10;
   r(x,165,4,211,'#332b27c4');r(x+4,165,2,211,'#d5b8a544');
   r(x+6,206,95,153,'#22252443');
   for(let k=0;k<5;k++)r(x+7+k*18,254,1,104,'#cdad895f')
  }
  r(0,502,w,44,'#262a2b48');
  for(let j=0;j<4;j++)r(0,545+9*j*j,w,2,'#323c486f')
 })
}
function names(vertical=false){
 return surface('mpd-name-'+vertical,vertical?144:1024,vertical?1024:180,(g,w,h,r,R)=>{
  r(0,0,w,h,vertical?'#272728':'#464542');
  for(let i=0;i<7000;i++)r(R()*w,R()*h,2,2,R()<.5?'#f0efe927':'#191c2033');
  g.textAlign='center';g.textBaseline='middle';
  const jp='警視庁丸の内警察署',en=vertical?'POLICE':'MARUNOUCHI POLICE STATION';
  g.font='bold '+(vertical?82:92)+'px "Yu Mincho","Noto Serif CJK JP",serif';
  Array.from(jp).forEach((c,i)=>{
   const x=vertical?72:512+(i-4)*108,y=vertical?66+i*106:61;
   g.fillStyle='#17191c';g.fillText(c,x+4,y+5);g.fillStyle='#e0ddcf';g.fillText(c,x,y);
  });
  g.font='bold '+(vertical?34:42)+'px Arial,sans-serif';
  g.fillText(en,w*.5,vertical?979:145,w-16)
 })
}
// A relief with fluted gold rays and a circular boss in the shade of the eave.
function crest(quad,x,y,z){
 const pt=(k,r,d)=>[x+r*sin(PI*k/30),y+r*cos(PI*k/30),z+d];
 for(let i=0;i<60;i++){
  const outer=j=>pt(j,.396+.117*cos(j*PI/6),j%2?.045:0);
  quad(pt(i+1,.13,.119),outer(i+1),outer(i),pt(i,.13,.119),i%2?0xcd8e26:0xfbdc80);
  quad(pt(i+1,.13,.118),pt(i,.13,.118),pt(i,.113,.152),pt(i+1,.113,.152),0xc78b24);
  quad(pt(i+1,.113,.152),pt(i,.113,.152),pt(i,0,.207),pt(i,0,.207),i<30?0xffdf84:0xe7ae33)
 }
}
function door(kit,stone){
 const {box,panel,quad,solid}=kit,{opal,lathe}=frontage(kit,surface);
 const center=1.16;
 // Reflected stone paving and the pair of bronze inner frames, visible
 // through the outer glass. Only the street-facing surface has collision.
 const entry=surface('mpd-vestibule',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#272927','#534838','#796c54','#3c4345','#6d7575'].forEach((c,j)=>t.addColorStop(j/4,c));
  r(0,0,w,h,t);
  for(let k=0;k<4;k++){
   const x=131+k*126;
   r(x+3,29,120,392,'#24364288');
   r(x,16,9,414,'#262626');r(x+8,16,2,419,'#8c8d85');
   r(x+13,81,108,166,'#182d397a');r(x+22,40,85,6,'#f4d699');
   r(x+47,54,23,5,'#f0d6af');r(x+6,256,115,7,'#ccccbb84')
  }
  r(0,397,w,31,'#262d31');
  for(let k=0;k<13;k++){
   const x=k*64;
   r(x,12,1,418,'#f5ebdb30');r(x,54,56,92,'#d6e0da1a');
   r(x,346,52,35,'#14222b50')
  }
  for(let i=0;i<4000;i++){
   const k=R(),x=(R()-.5)*1.31;
   g.beginPath();g.ellipse(w*(.5+x),256*(k+Math.abs(.6*x)),3+R()*9,2+R()*6,PI*R(),0,2*PI);
   g.fillStyle=R()<.55?'#131c203e':'#92956430';g.fill()
  }
  for(let i=0;i<8;i++)r(0,423+2*i*i,w,2,'#888f9349');
  r(0,236,w,7,'#c3c5bf37');r(0,243,w,3,'#282d34b3')
 });
 panel(center,1.381,.024,4.87,2.516,0,white,entry);
 panel(center,2.392,.229,.236,.041,0,iron);

 // Hibiya-dori elevation. Slender bronze mullions and the paired sliding doors.
 box(center,3.736,.966,7.11,.248,2.221,iron);
 box(center,3.89,1.001,7.27,.084,2.27,0x868073);
 box(center,3.74,2.07,7.199,.27,.131,0x373532);
 box(center,3.118,.062,5.47,.964,.305,white,stone,1.4,3.49);
 panel(center,3.091,.238,4.31,.766,0,white,names());
 for(let i=-2;i<=2;i++){
  const x=center+i*1.18;
  box(x,1.382,.129,.084,2.53,.145,0x383533);
  box(x+.025,1.382,.215,.021,2.51,.023,0xa8a99e);
  box(x,3.592,1.451,.124,.063,.124,white,opal)
 }
 for(const y of [.239,1.218,2.55]){
  box(center,y,.133,4.783,y===1.218?.046:.142,.133,y===1.218?0xccccbe:0x302e2b)
 }
 for(const k of [-1,1]){
  const x=center+k*2.672;
  box(x,1.936,.211,.528,3.818,.517,white,stone,.57,3.458);
  solid(x,.24,.53,.47);
  box(center+k*.154,1.203,.242,.041,.747,.091,0xb6b4ad)
 }
 // Fixed relief above the projecting eave, with a short return to the transom.
 box(center,4.192,.71,.146,.679,1.37,0x3d3630);
 crest(quad,center,4.723,1.408);
 const sign=center+3.6;
 box(sign,1.984,.34,.581,3.558,.504,0x262524);
 panel(sign,1.967,.604,.498,3.411,0,white,names(true));
 solid(sign,.293,.6,.62);
 // Small red police lantern and satin-finished forecourt posts.
 const red=surface('mpd-red-lamp',128,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,w,0);
  ['#890c12','#ff6950','#e81f1b','#9e0e18'].forEach((c,i)=>t.addColorStop(i/3,c));r(0,0,w,h,t)
 });
 const lamp=center+4.19;
 box(lamp,1.65,1.564,.149,3.24,.149,0x31302f);
 lathe(lamp,1.564,[[3.086,.145],[3.23,.146,iron],[3.263,.163,0x817b78],[3.771,.163,white,red],[3.816,.174,iron],[3.871,0,iron]],12);
 solid(lamp,1.564,.163,.163);
 for(const k of [-2,-1,1,2]){
  const x=center+k*1.35;
  lathe(x,1.81,[[.13,.074],[.898,.076,0xa8abad],[.939,.076,iron],[.968,.071,0xb6b6b2],[.976,0,0x868985]],10);
  solid(x,1.81,.152,.152)
 }
}
export function marunouchiPolice(scene,block,b){
 const {p,h}=b,stone=facing(true),porcelain=facing(false),windows=ribbon(),low=lobby();
 const kit=facadeTools(scene,block,b.name,0,0,0);
 const pts=p.map(([x,z])=>new Vector2(x,z)),pt=i=>[p[i][0],h,p[i][1]];
 for(const [a,b,c] of ShapeUtils.triangulateShape(pts,[]))kit.quad(pt(a),pt(c),pt(b),pt(b),0x888b8d);
 kit.finish();
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=hypot(u-x,v-z),l=-w/2,r=w/2;
  const side=facadeTools(scene,block,b.name,(x+u)/2,(z+v)/2,Math.atan2(v-z,x-u));
  const {box,panel,solid,finish}=side;
  const north=i===0,west=i===p.length-1;
  const wall=(x0,x1,y,a,d,color,mat,U=1,V=1)=>panel((x0+x1)/2,y+a/2,d,x1-x0,a,0,color,mat,U,V);
  const cap=h-5.83,base=8.35,storey=(cap-base)/14,span=Math.max(1,round(w/2.34));
  // The two tall strips above the central bands become narrower towards
  // the crown. PLATEAU supplies the outer ring and the overall top datum.
  wall(l,r,base,h-base,-.04,0xd9dad9,porcelain,span,31);
  if(!north&&!west){
   wall(l,r,0,base,0,0xaaa9a4,stone,span,2);
   if(w>4.2)for(let j=0;j<12;j++)wall(l+.59,r-.59,base+.3+j*storey,1.48,.038,0xc8cbd2,windows,w/11.6);
   finish();continue
  }
  for(let row=0;row<14;row++){
   const y=base+row*storey,blank=[6,11,13].includes(row);
   const win=blank?0:row===10||row>11?.824:1.624;
   const last=row===13;
   wall(l,r,y+win,storey-win,.098,white,porcelain,span,blank?2:1);
   box(0,y+.051,.095,w,.128,.266,0xc0c2c0);
   if(win){
    wall(l+.24,r-.24,y,win,.01,white,windows,north?2.5:1.75);
    for(const sign of [-1,1])box(sign*(w/2-.134),y+win/2,.073,.271,win,.125,0xc0c2bf);
    box(0,y+win-.058,.108,w,.111,.228,0x8d938e)
   }
   if(!last)box(0,y+storey/2,.117,.276,storey,.093,0x42484b)
  }
  wall(l,r,cap,h-cap,.124,0xcfd2cf,porcelain,span,2);
  box(0,h-.121,.139,w,.224,.267,0x9ba4a6);
  // Continuous dark piers, upper panes and a set-back base.
  wall(l,r,0,base,-.037,white,low,north?2:1.5);
  for(let j=1;j<(north?19:14);j++){
   const a=l+w*j/(north?19:14);
   box(a,6.207,.044,.078,4.28,.162,bronze);
   if(!west||Math.abs(a-1.16)>2.88)box(a,2.044,.007,.077,4.088,.079,bronze)
  }
  box(0,base-.18,.119,w,.38,.27,0x4a4139);
  box(0,4.013,.084,w,.135,.234,bronze);
  if(north){
   const shutter=surface('mpd-slats',256,256,(g,w,h,r)=>{
    r(0,0,w,h,'#46473f');
    for(let j=0;j<h;j+=10){r(0,j,w,2,'#252525');r(0,j+2,w,1,'#71736c')}
    for(let j=0;j<6;j++)r(j*43,0,1,h,'#39383670')
   });
   for(const a of [-8.87,-.22]){
    const width=7.02;
    wall(a-width/2,a+width/2,0,3.92,.095,white,shutter);
    for(const k of [-1,1])box(a+k*width*.5,2.041,.154,.194,4.011,.319,iron);
    box(a,.203,.123,width,.143,.16,iron);
    box(a,4.16,.193,width,.504,.353,white,stone,1.64,2.31)
   }
  }else{
   door(side,stone);
   // Crisp two-sided return at the corner with the avenue.
   box(l+.102,base/2,.092,.832,base,.682,white,stone,1.52,3.893);
   solid(l+.102,.092,.832,.682)
  }
  for(const a of north?[l+.855,-4.61,4.57,r-.84]:[l+.829,-3.04,5.991,r-.801]){
   box(a,base*.5,.129,1.541,base,.567,white,stone,1.54,3.893);
   box(a,.32,.166,1.571,.379,.565,0x393738);
   solid(a,.215,1.56,.448)
  }
  finish()
 }
}
