import {angle,kittePoint} from './kitteLayout.js';
import {diagonalShop,shopWindow} from './kitteShops.js';
// The white post office wraps around the diagonal by the south wing.
// The footprint opens under the projecting corner, up to the doors.
// JP overview, p.3 https://www.post.japanpost.jp/notification/pressrelease/2012/00_honsha/1023_01_02.pdf
// https://www.intermediatheque.jp/ja/rescolumn/view/year/2018/id/RC0057
// Window counts, commercial setbacks, lights and tower footprint are approximations.
import {surface,plain,masonry,glass,facadeTools,stationClock} from './marunouchi.js';
const {PI,sin,cos,atan2,hypot,round,abs}=Math,white=0xffffff,iron=0x263238;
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
// Station plaza side, not the commercial bays around the bus street.
// Japan Post, 17 July 2012, the restored lobby and its frosted writing desks.
// https://www.post.japanpost.jp/notification/pressrelease/2012/document/3001_00_05_1412071701.pdf
function postalGlass(door=false,desks=true){
 return surface(door?'jp-automatic':desks?'jp-counters':'jp-hall',768,768,(g,w,h,r,R)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  ['#101e26','#425762','#867c6d','#c4b395','#445054'].forEach((k,i)=>bg.addColorStop(i/4,k));
  r(0,0,w,h,bg);
  for(let j=0;j<3;j++){
   const x=43+j*251;
   for(let k=0;k<3;k++)r(x+k*12,172+63*k,165-k*26,7,'#fff3d5');
   r(x-31,376,252,202,'#746958');r(x-13,391,202,159,'#383734');
   r(x-6,398,188,28,desks?'#a14334':'#607755');r(x+11,410,67,4,'#f9e8df');
   r(x-8,448,184,100,'#978a72');r(x+90,476,68,41,'#212324');
   r(x-24,519,230,13,'#f8e8c5');r(x-24,532,230,82,'#b9a27f')
  }
  for(const x of [135,530]){
   r(x,232,76,408,'#202222');r(x+10,232,6,408,'#6a6558');r(x+50,232,9,408,'#3d3939')
  }
  if(!door&&desks){
   for(let x=20;x<w;x+=345){
    r(x,502,222,99,'#d4e7dfb9');r(x,584,219,13,'#efdcb5');
    for(const k of [8,206])r(x+k,597,8,72,'#4f453e')
   }
  }
  if(!door&&!desks){
   for(const x of [48,422]){
    r(x,192,204,457,'#3d4144');r(x+8,194,189,451,'#525453');
    r(x+23,445,159,174,'#383b3e');r(x+32,454,141,151,'#e3dfcc');
    for(let j=0;j<5;j++)r(x+42,517+10*j,96,4,'#888a88');
    r(x+39,468,126,30,'#817460')
   }
  }
  for(let i=0;i<28;i++)r(R()*w,95+R()*155,23+R()*65,230,'#7a96a318');
  for(let j=0;j<6;j++){
   const x=j*128;
   for(let y=240;y<380;y+=39){
    r(x+3,y,116,30,'#1c303722');r(x,y,124,3,'#abc0c731')
   }
   r(x+4,180,4,230,'#d5e9ef33')
  }
  r(0,0,w,h,door?'#15293581':'#16394b69');
  for(let j=0;j<=4;j++){
   r(j*192-6,0,13,h,'#111d23');r(j*192-4,0,3,h,'#617076');
   r(0,j*192-6,w,12,'#172630')
  }
  if(!door){
   for(let i=1;i<8;i++)if(i%2){
    r(i*96,0,6,768,'#17242b');r(0,i*96,w,5,'#17242b')
   }
  }
  if(door){
   r(0,286,w,110,'#13191d');r(0,388,w,5,'#cdcec3');r(0,398,w,345,'#12232b33');
   r(0,592,w,12,'#d3e1dfbf');r(0,610,w,3,'#dde6e1a6');
   r(0,577,w,8,'#38515a');
   for(const x of [0,92,384,676,764]){r(x-6,395,12,373,'#131718');r(x-1,395,3,373,'#848e91')}
   for(const x of [188,510]){
    r(x,491,68,84,'#e3e5df');r(x,491,68,13,'#ab3829');
    for(let j=0;j<5;j++)r(x+7,519+7*j,52,2,'#7d888b')
   }
   r(0,745,w,23,'#202c2d')
  }
 })
}
function entryText(post=false){
 return surface(post?'jp-letters':'kitte-letters',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,post?'#23282b':'#1c2426');
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fffdf4';
  if(post){
   g.font='600 73px "Noto Sans CJK JP",sans-serif';g.fillText('東京中央郵便局',564,63);
   g.fillStyle='#ed5444';g.font='bold italic 78px Arial';g.fillText('JP',207,65)
  }else{
   g.font='bold 105px Arial,sans-serif';g.fillText('K I T T E',512,65)
  }
 })
}
export function kitte(scene,block,{p,h}){
 const {panel,box,quad,finish}=facadeTools(scene,block,'KITTE / JP TOWER',0,0,0);
 const tile=masonry(false),pane=glass('post'),tower=glass('sky'),cap=27.6;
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
  const corner=i===1||i===2,base=corner?5.82:0;
  face(0,(cap+base)/2,0,width,cap-base,white,tile,width/3,(cap-base)/1.47);
  const n=Math.max(1,round(width/6.19)),pitch=width/n;
  for(const [y,b,d] of [[.41,.55,.18],[6,.36,.33],[21.85,.36,.42],[27.2,.38,.37],[27.55,.15,.45]])
   if(!corner||y>1)trim(0,y,d,width+.04,b,d+.03,y<1?0x959693:0xe6e5de);
  for(let j=0;j<n;j++){
   const t=-width/2+pitch*(j+.5);
   // The circular post office vestibule under the clock stays separate from KITTE.
   const entry=i===0&&abs(t)<pitch*.5;
   if(entry){
    const label=entryText(true);
    // A shallow drum ahead of the old wall, also solid in the walk simulation.
    block(X,Z-.4,4.43,.99);
    for(let k=-3;k<=3;k++){
     const a=k*.18,b=(k+1)*.18;
     const point=(q,Y)=>pt(3.6*sin(q-.09),Y,.2+3.6*(cos(q-.09)-.809));
     quad(point(a,.19),point(b,.19),point(b,5.56),point(a,5.56),white,postalGlass(true),1/7,1,(k+3)/7,0)
    }
    for(const k of [-1,1])trim(t+k*2.46,2.96,.44,.7,5.76,.46,0xd9d8cf);
    trim(0,3.22,1.15,4.22,.65,.94,iron);
    face(0,3.22,1.16,4.2,.55,white,label);
    trim(0,3.62,1.31,4.47,.17,1.33,0x697176)
   }else if(!corner){
    face(t,3.16,.035,pitch-1.13,5.11,j%4===0?0xd1d6cb:white,i===0?postalGlass(false,j%3!==0):i===3&&diagonalShop((j+.5)/n).n===2?shopWindow(diagonalShop((j+.5)/n),j):pane,1,1);
    for(const k of [-1,1])trim(t+k*(pitch-1.1)/2,3.21,.18,.14,5.24,.17,iron);
    trim(t,5.68,.29,pitch-.88,.19,.29,0x85847f);
   }
   if(!corner&&!entry)trim(t-pitch/2+.14,3.13,.26,.59,5.35,.3,0xe3e4de);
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
 }
 // The station-side doors straddle the two short PLATEAU edges. Keep their
 // columns on the original outline, then set the glazing back under the slab.
 // https://s-f-mist.com/kantou/20240309_18th/program.pdf#page=3
 // https://marunouchi.jp-kitte.jp/shop/floor/floor-1f.jsp
 {
  const a=angle;
  const at=(t,y,d)=>{const [X,Z]=kittePoint(t,d);return [X,y,Z]};
  function sheet(t,y,d,w,b,color,m=plain){
   const [X,,Z]=at(t,y,d);panel(X,y,Z,w,b,a,color,m)
  }
  const end=(i,h)=>[p[i][0],h,p[i][1]];
  for(const [i,k] of [[1,1],[3,-1]]){
   const u=5.9*k;
   const ceiling=[end(i,5.82),end(2,5.82),at(0,5.82,-2.5),at(u,5.82,-2.5)];
   const jamb=[end(i,0),at(u,0,-2.5),at(u,5.82,-2.5),end(i,5.82)];
   // The two halves wrap in opposite directions. Keep the lit faces inward.
   quad(...(k<0?ceiling.reverse():ceiling),0xa49f91);
   quad(...(k>0?jamb.reverse():jamb),0x4a4c49);
   for(const t of [3.32,5.31]){
    const [X,,Z]=at(k*t,0,-(t*.2+.33));
    block(X,Z,.9,.92);
    box(X,2.96,Z,.84,5.8,.86,0xe4e2d8);
    box(X,.33,Z,.9,.54,.92,0x818582);
    box(X,5.66,Z,.91,.22,.94,0xc0bfba)
   }
  }
  sheet(0,2.91,-2.5,11.8,5.82,white,entryPane());
  for(let j=-5;j<=5;j++)sheet(j*1.16,2.95,-2.42,.093,5.7,iron);
  for(const H of [.25,3.11,4.45,5.58])sheet(0,H,-2.4,11.8,.12,iron);
  for(const k of [-1,1]){
   sheet(k*.15,1.56,-2.35,.046,.86,0xd7d3c5);
   sheet(k*1.14,1.34,-2.39,2.13,.032,0xb4c1c2)
  }
  // Suspend the lettering just inside the soffit, ahead of the inner piers.
  sheet(0,4.16,-.61,5.08,.68,white,entryText());
  quad(at(-2.54,3.82,-.61),at(-2.54,3.82,-.78),at(2.54,3.82,-.78),at(2.54,3.82,-.61),0x21282a);
  for(const k of [-1,1]){
   const [X,,Z]=at(k*2.11,0,-.675);
   box(X,5.16,Z,.051,1.35,.051,iron);
   const edge=(d,h)=>at(k*2.54,h,d),side=[edge(-.61,3.82),edge(-.78,3.82),edge(-.78,4.5),edge(-.61,4.5)];
   quad(...(k<0?side.reverse():side),iron)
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
