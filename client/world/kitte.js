// The white post office wraps around the diagonal by the south wing.
// The ring from PLATEAU is also the footprint used in realLayout.inside.
// JP overview, p.3 https://www.post.japanpost.jp/notification/pressrelease/2012/00_honsha/1023_01_02.pdf
// https://www.intermediatheque.jp/ja/rescolumn/view/year/2018/id/RC0057
// Window counts, commercial setbacks, lights and tower footprint are approximations.
import {surface,plain,masonry,glass,facadeTools,stationClock,plaque} from './marunouchi.js';
const {PI,sin,cos,atan2,hypot,round,abs}=Math,white=0xffffff,iron=0x263238;
function groundPane(){
 return surface('jp-reveal',768,512,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  ['#08141b','#455153','#ab9876','#72664e','#263031'].forEach((c,i)=>grad.addColorStop(i/4,c));
  r(0,0,w,h,grad);
  for(let i=0;i<4;i++){
   const x=15+i*199;r(x,80,151,6,'#fff5d8');r(x+8,113,133,3,'#ffeabd');
   r(x+30,165,108,176,'#4b433a');
   for(let j=0;j<4;j++){
    r(x+34,169+42*j,100,2,'#ffdb87');
    for(let k=0;k<7;k++)r(x+35+k*14,j*42+182+R()*10,10,18,R()>.5?'#ac8a6b':'#f3dfbe')
   }
   r(x+21,340,134,61,'#b8966a');r(x+21,340,134,6,'#f1d494')
  }
  for(let j=0;j<36;j++)r(j*22,102+R()*191,R()*69,148,'#6494a31b');
  r(0,0,768,308,'#22405648');r(0,315,768,3,'#f4f9f79f');
  for(let i=0;i<5;i++){r(i*191,0,8,512,'#16242a');r(i*191+8,0,3,512,'#7a8280')}
  for(let j of [0,115,498])r(0,j,768,12,'#172325')
 })
}
function entryPane(){
 return surface('jp-vestibule',1024,512,(g,w,h,r,R)=>{
  const G=g.createLinearGradient(0,0,0,h);
  ['#142735','#55534b','#b8925e','#615644','#464e4e'].forEach((c,i)=>G.addColorStop(i/4,c));
  r(0,0,w,h,G);
  for(let i=0;i<16;i++)r(46+i*63,70,5,92,'#dabb85');
  r(155,144,714,232,'#262d2f');
  for(let i=0;i<8;i++){
   const x=169+i*86;r(x,159,78,205,'#887555');r(x,209,78,156,'#363e3c');r(x,214,78,61,'#836e50');
   r(x,215,78,5,'#ffdf9b');r(x+53,226,7,121,'#313737')
  }
  for(let i=0;i<5;i++){
   r(i*216+48,36,59,4,'#fff5c9');r(i*160+159,109,33,3,'#e8bea1');
   r(i*256-9,0,17,512,'#2b3032');r(i*256-6,0,4,512,'#afbdbd')
  }
  for(let i=0;i<800;i++)r(R()*w,R()*198+21,2+R()*20,R()*14,'#8aaa9813');
  r(0,0,w,h,'#21475b46');r(0,87,w,12,'#141b20');r(0,472,w,37,'#161e22');
  for(let i=0;i<4;i++){
   let x=i*256;
   r(x+96,218,62,87,'#e0ddd2');r(x+100,225,54,9,'#993926');
   for(let n=0;n<6;n++)r(x+104,243+7*n,46,2,'#736f6b');
   r(x+10,334,236,4,'#e2ebe7ab')
  }
 })
}
export function kitte(scene,block,{p,h}){
 const {panel,box,quad,finish}=facadeTools(scene,block,'KITTE / JP TOWER',0,0,0);
 const tile=masonry(false),pane=glass('post'),tower=glass('sky'),store=groundPane(),cap=27.6;
 // The roof is fan-triangulated from an interior point with repeated last vertices.
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length],width=hypot(u-x,v-z),a=atan2(v-z,x-u);
  const X=(x+u)/2,Z=(z+v)/2,c=cos(a),s=sin(a);
  const pt=(t,y,d)=>[X+t*c+s*d,y,Z-t*s+c*d];
  const face=(t,y,d,w,b,col,m=plain,U=1,V=1)=>{
   const [xx,,zz]=pt(t,y,d);panel(xx,y,zz,w,b,a,col,m,U,V)
  };
  function trim(t,y,d,w,b,l,col){
   const L=t-w/2,R=t+w/2,B=y-b/2,T=y+b/2;
   face(t,y,d,w,b,col);
   quad(pt(L,T,d),pt(R,T,d),pt(R,T,d-l),pt(L,T,d-l),col);
   quad(pt(L,B,d-l),pt(R,B,d-l),pt(R,B,d),pt(L,B,d),0x878885);
   for(const side of [L,R])quad(pt(side,B,d),pt(side,B,d-l),pt(side,T,d-l),pt(side,T,d),col)
  }
  quad([x,cap,z],[74,cap,172],[u,cap,v],[u,cap,v],0x8a9494);
  const historical=i<4||i===p.length-1;
  if(!historical){
   face(0,cap/2,0,width,cap,white,tower,Math.max(1,round(width/14)),1.75);
   for(let y=6;y<cap;y+=5.3)trim(0,y,.14,width,.23,.21,0xb9bdbb);
   continue
  }
  face(0,cap/2,0,width,cap,white,tile,width/3,cap/1.47);
  const n=Math.max(1,round(width/6.19)),pitch=width/n;
  for(const [y,b,d] of [[.41,.55,.18],[6,.36,.33],[21.85,.36,.42],[27.2,.38,.37],[27.55,.15,.45]])
   trim(0,y,d,width+.04,b,d+.03,y<1?0x959693:0xe6e5de);
  for(let j=0;j<n;j++){
   const t=-width/2+pitch*(j+.5);
   // A wide glazed opening on the north side, narrower bays on the diagonal.
   const entry=i===0&&abs(pt(t,0,0)[0]-66)<6;
   if(!entry){
    face(t,3.16,.035,pitch-1.13,5.11,j%4===0?0xd1d6cb:white,i===3&&j%3!==1?pane:store,1,1);
    for(const k of [-1,1])trim(t+k*(pitch-1.1)/2,3.21,.18,.14,5.24,.17,iron);
    trim(t,5.68,.29,pitch-.88,.19,.29,0x85847f);
   }
   trim(t-pitch/2+.14,3.13,.26,.59,5.35,.3,0xe3e4de);
   if(width<2.7)continue;
   for(const [y,b,rows] of [[9.13,4.19,2],[14.59,4.05,2],[19.52,3.56,1.5],[24.36,2.74,1.5]]){
    const w=pitch*(y>22?.62:.74);
    if(i===0&&j===(n-1)/2&&y>22){
     face(t,y,.062,3.72,3.72,white,stationClock());continue
    }
    face(t,y,.041,w+.23,b+.19,iron);
    face(t,y,.068,w,b,white,pane,1,rows);
    for(const k of [-1,1])trim(t+k*(w+.25)/2,y,.144,.14,b+.34,.14,0xd0cfc9);
    trim(t,y-b/2-.13,.26,w+.52,.18,.28,0xa7a8a4);
    trim(t,y+b/2+.16,.15,w+.39,.16,.16,0xd4d3ce)
   }
  }
  if(i===0){
   const t=(66-X)/c;
   face(t,2.57,.37,10.42,4.72,white,entryPane());
   for(const k of [-5,-2.56,0,2.56,5])trim(t+k,2.57,.49,.13,4.72,.15,iron);
   for(const k of [-.24,.24])trim(t+k,1.62,.58,.07,.94,.14,0xd4d4c7);
   trim(t,4.69,.99,11.32,.2,1.08,0x373e40);
   trim(t,5.39,.47,11.21,1.23,.48,0x313536);
   face(t,5.35,.5,5.91,1.12,white,plaque('kitte'));
   face(0,26.4,.12,9,1.16,white,plaque('post'));
   for(const k of [-1,1])trim(t+k*5.56,2.35,.61,.74,4.62,.64,0xd4d3ce)
  }
 }
 // Set back the glazed tower from both the station square and the bus street.
 const X=62,Z=179,W=75,D=47,top=h-5;
 box(X,(top+cap)/2,Z,W,top-cap,D,white,tower,12.5,(top-cap)/40);
 for(let i=0;i<39;i++)box(X,cap+(top-cap)*i/39,Z,W+.38,.21,D+.38,0x768792);
 for(const k of [-1,1]){
  for(let j=-12;j<=12;j++)box(X+j*W/24,(top+cap)/2,Z+k*D/2,.118,top-cap,.61,0x95a7b5);
  for(let j=-7;j<=7;j++)box(X+k*W/2,(top+cap)/2,Z+j*D/14,.56,top-cap,.11,0x8796a0)
 }
 box(X,top+2.5,Z,W-.36,5,D-.36,0x758591);
 finish()
}
