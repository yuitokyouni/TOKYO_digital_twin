// Station-side gallery and the timber lobby are two distinct spaces.
// Photo angles, distance references and limits in scripts/audit/otemachi-station.md.
import {d6,d6Cuts,d6Rails,railFloor} from '../sim/rail.js';
import {roundel} from './oteChiyodaWalk.js';
import {gardenPosters} from './gardenPosters.js';
const W=0xffffff,H=Math.PI/2;
function wayfinding(ink,fromSouth){
 const m=ink(896,112,(g,r,t)=>{
  const dark='#191e21';
  r(0,0,896,112,dark);
  if(fromSouth){
   r(0,0,280,112,'#ffe367');t('←',55,58,86,86,dark);t('出口',128,44,24,49,dark);
   t('Exit',128,75,17,48,dark);t('D6',212,57,74,105,dark);
   t('↑',330,56,80,75);roundel(g,t,418,56,87,'C');
   t('千代田線',542,40,35,145);t('Chiyoda Line',542,80,20,145);
   roundel(g,t,679,56,87,'T');t('東西線',793,40,35,141);t('Tozai Line',793,80,20,143)
  }else{
   r(0,0,896,112,'#fff5cf');
   t('↑',54,55,89,88,dark);t('D1–D4',239,56,68,254,dark);
   r(488,10,2,92,dark);t('出口',561,42,24,57,dark);t('Exit',561,75,18,57,dark);
   t('D6',683,56,77,132,dark);t('→',825,56,91,89,dark)
  }
 });
 m.map.name=fromSouth?'d6-northbound':'d6-southbound';return m
}
export function drawD6({quad,box,panel,beam},ink,flat,height){
 const {z,door,top,bottom,north,end,west,lift,fork,junction}=d6,[lo,hi]=d6Cuts;
 const y=x=>railFloor(x,z),h=y(door),l=y(bottom);
 // The signs hang across the public passage and read in opposite directions.
 const cy=h+2.75;
 box(fork,cy,z,3.38,.46,.112,0x24272a);
 for(const i of [-1,1]){
  box(fork+i*1.33,h+3.12,z,.033,.32,.033,0x373e41);
  panel(fork,cy,z+i*.06,3.31,.41,i>0?0:Math.PI,W,wayfinding(ink,i>0))
 }
 // Slatted gallery. Warm pools and reflections are baked into the materials
 // so that CPU rendering and WebGL share the same indirect light.
 const flutes=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,0,384,['#171818','#323130','#343331','#252524','#403931','#996638']));
  for(let x=0;x<384;x+=12){
   r(x,0,4,384,'#080b0daf');r(x+4,0,1.5,384,'#d6c7a934');r(x+10,0,2,384,'#080b0d40')
  }
  r(0,0,384,384,grad(0,0,0,384,['#05071130','#16151300','#e8a54900','#ffbe6c38']))
 });
 const slate=ink(512,512,(g,r,t,grad)=>{
  r(0,0,512,512,grad(0,0,0,512,['#e19b53','#765334','#494038','#383737','#3d3e40','#484647','#383837','#484039','#765334','#e19b53']));
  for(let i=0;i<8;i++){
   r(64*i,0,1.3,512,'#0e101440');r(64*i+1.6,0,1,512,'#ffffff16');
   r(0,64*i,512,1.2,'#1617194d')
  }
  r(0,0,512,512,grad(0,0,512,0,['#ffffff00','#ffe4bd08','#fffffa16','#fff9ed08','#ffffff00']))
 });
 slate.map.name='d6-slate';
 const metal=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,['#272729','#4b4842','#5b554f','#343332','#272729']));
  for(let x=0;x<256;x+=16){r(x,0,1,256,'#101013');r(x+1,0,1,256,'#c2b89952')}
  r(0,0,256,2,'#242424')
 });
 const oak=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#603f2f','#ac784a','#a07049','#81573d','#573623']));
  for(let x=0;x<256;x++)r(x,0,1,256,(x*73%37)<18?'#4527100b':'#fad0970c');
  r(0,0,2,256,'#3e291e93');r(2,0,1,256,'#ffdeb352')
 });
 function slab(a,b,c,d,mat,ceilMat){
  const p=y(a),q=y(b);
  for(const [dy,m] of [[0,mat],[height,ceilMat]]){
   quad([a,p+dy,c],[b,q+dy,c],[b,q+dy,d],[a,p+dy,d],W,m,(a-b)/(dy?2.4:4.4),dy?(d-c)/2.4:1)
  }
 }
 function wall(a,b,k,side,mat){
  const p=y(a),q=y(b),s=side*.015;
  const edge=(h0,h1,c,m=flat)=>quad([a,p+h0,k+s],[b,q+h0,k+s],[b,q+h1,k+s],[a,p+h1,k+s],c,m,(a-b)/(mat===oak?1.2:2.4),1);
  edge(.099,height+.004,W,mat);edge(0,.10,0x262323);
  beam([a,p+.10,k+s*2],[b,q+.10,k+s*2],.037,mat===oak?0x51382a:0xffce87);
  if(mat===flutes)beam([a,p+.134,k+s*2],[b,q+.134,k+s*2],.028,0xffe5a9)
 }
 // The existing station wall steps in by 55 cm on the north jamb.
 for(const [a,b] of [[door,top],[top,bottom]]){
  slab(a,b,lo,hi,slate,metal);
  wall(a,b,lo,1,flutes);wall(a,b,hi,-1,flutes)
 }
 for(const [x,k,span] of [[door+.035,hi+.91,1.86],[-217.84,lo-.95,1.95]]){
  panel(x,h+height/2,k,span,height,H,W,flutes,span/2.4);
  box(x+.003,h+.05,k,.04,.10,span,0x242324)
 }
 // Wrap the corner return between the gallery and the narrower station wall.
 panel(-218.157,h+height/2,lo+.003,.59,height,0,W,flutes,.246);
 const plaque=ink(512,82,(g,r,t)=>{
  r(0,0,512,82,'#bebbb3');r(3,3,506,76,'#ede9df');
  t('日本生命丸の内ガーデンタワー',256,28,23,442,'#3c3932');
  t('NISSAY MARUNOUCHI GARDEN TOWER',256,59,14,402,'#56544f')
 });
 panel(door+.05,h+1.49,hi+.88,1.42,.23,H,W,plaque);
 const art=gardenPosters(ink);
 for(let i=0;i<10;i++){
  const x=door-1.17-1.24*i-1.12*Math.floor(i/5),p=y(x);
  box(x,p+1.51,lo+.045,.76,1.119,.082,0x19191b);
  panel(x,p+1.51,lo+.094,.723,1.084,0,W,art[i%5])
 }
 const menu=ink(384,256,(g,r,t)=>{
  r(0,0,384,256,'#fffdf5');t('丸の内ガーデンタワー',192,27,19,315,'#373535');
  for(let i=0;i<5;i++)g.drawImage(art[i].map.image,8+74*i,53,71,107);
  r(20,174,344,2,'#bc9959');t('B1    DINING    &    CAFÉ',192,211,21,340,'#4a382c')
 });
 panel(-217.822,h+1.52,lo-.94,1.23,.82,H,W,menu);
 for(const x of [door-.52,door-4.22,door-7.92,top,top-3.5,bottom+.08]){
  box(x,y(x)+height-.032,z,.118,.059,4.34,0x242322);
  box(x,y(x)+height-.066,z,.063,.017,4.24,0xfff0cf,flat)
 }
 // Ramp rails, with a break in the guidance tiles from 15 to 22 metres.
 for(const [k,s] of [[lo,1],[hi,-1]]){
  const v=k+s*.155;
  beam([top,h+.857,v],[bottom,l+.857,v],.056,0xbab5ab);
  for(let j=0;j<=5;j++){
   const x=top+(bottom-top)*j/5;
   beam([x,y(x)+.835,v],[x,y(x)+.75,k+s*.02],.031,0x8d8072)
  }
 }
 const stud=ink(96,96,(g,r)=>{
  r(0,0,96,96,'#dea835');
  for(let j=9;j<96;j+=19)for(let i=9;i<96;i+=19){
   r(i-4,j-4,9,9,'#ac7621');r(i-4,j-5,8,8,'#ffda61')
  }
 });
 for(const [x,k,count] of [[fork,z,2],[top+.32,z,2],[bottom-.32,z,2],[junction,z,2],[lift,z+1.78,1],[end+.43,z-1.49,1]]){
  const r=count*.15,p=y(x)+.028;
  quad([x-r,p,k-r],[x+r,p,k-r],[x+r,p,k+r],[x-r,p,k+r],W,stud,count,count)
 }
 // The tactile T splits toward a ground lift on the left and the B1
 // ascent on the right. Both are destinations, not new street portals.
 const stone=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#514a42','#7a7164','#615d57','#484340']));
  for(let i=0;i<256;i+=32){r(0,i,256,1,'#38363387');r(i,0,1,256,'#38363387')}
 });
 const returnZ=z+.32;
 slab(bottom,end,north,hi,stone,oak);
 slab(end,west,returnZ,hi,stone,oak);
 wall(bottom,end,north,1,oak);wall(bottom,west,hi,-1,oak);wall(end,west,returnZ,1,oak);
 const upright=(x,a,b,rot)=>panel(x,l+height/2,(a+b)/2,b-a,height,rot,W,oak,(b-a)/1.2);
 upright(bottom,north,lo,-H);upright(west,returnZ,hi,H);
 upright(end,d6.stairEdge,returnZ,H);
 for(const x of [bottom-1.36,bottom-3.68,end+.24]){
  for(const k of [z-3.32,z-1.43,z+.98]){
   box(x,l+height-.017,k,.26,.03,.26,0x553929);
   box(x,l+height-.036,k,.174,.014,.174,0xfff5d2,flat)
  }
 }
 const sign=ink(256,416,(g,r,t)=>{
  r(0,0,256,416,'#ffda58');const c='#2b271b';
  t('D6 ↑',128,65,79,222,c);t('ガーデンタワー',128,144,27,222,c);
  t('B1　店舗フロア',128,196,26,226,c);r(21,244,214,2,c);
  t('地上へ',128,292,32,206,c);t('← エレベーター',128,355,27,224,c)
 });
 sign.map.name='d6-hall';
 panel(end+.024,l+1.58,z-.09,.745,1.23,H,W,sign);
 const steel=ink(128,128,(g,r,t,grad)=>r(0,0,128,128,grad(0,0,128,0,['#615e58','#aaa59e','#d2cfc2','#85837f','#646364'])));
 const ex=lift+.99;
 box(ex,l+1.14,hi-.043,1.78,2.28,.083,0x38332e);
 for(const i of [-1,1])panel(ex+i*.376,l+1.07,hi-.09,.746,2.14,Math.PI,W,steel);
 box(lift,l+1.12,hi-.066,.17,.45,.13,0x373432);
 box(lift,l+1.14,hi-.137,.084,.084,.018,0xffd873,flat);
 const ev=ink(512,96,(g,r,t)=>{
  r(0,0,512,96,'#282825');r(0,0,117,96,'#ffe077');
  t('D6',59,49,61,107,'#1a1916');t('地上行き エレベーター',309,31,31,342);
  t('Elevator to Street Level',309,72,20,327)
 });
 panel(ex,l+2.44,hi-.066,1.7,.32,Math.PI,W,ev);
 const back=end-4.35,edge=d6.stairEdge,mid=d6Rails[1];
 upright(back,north,edge,H);
 for(const [k,s] of [[north,1],[edge,-1]])wall(end,back,k,s,oak);
 // Recess the upper run under a lit opening. The walk mask ends at the comb.
 box(end-2.15,l+height,mid,4.4,.10,edge-north,0x50382d);
 panel(back+.04,l+2.68,mid,edge-north-.12,1.12,H,0x6b5745,flat);
 box(back+.1,l+3.09,mid,.13,.046,edge-north-.28,0xffdfab,flat);
 box(back+.11,l+2.81,mid,.15,.23,edge-north-.35,0x3a3630);
 const grooves=ink(128,64,(g,r)=>{
  r(0,0,128,64,'#343535');
  for(let i=0;i<128;i+=4)r(i,0,1.5,64,'#71716b')
 });
 box(end+.13,l+.009,(north+mid)/2,.26,.016,mid-north-.14,0x8a8982,flat);
 for(let i=0;i<15;i++){
  const x=end-.145-i*.29;
  for(const [a,b,steps] of [[north,mid,false],[mid,edge,true]]){
   const rise=steps ? .146 : .151,p=l+(i+1)*rise;
   box(x,p-rise/2,(a+b)/2,.291,rise,b-a,steps?0x77746c:0x262729);
   if(!steps){
    panel(x+.147,p-rise*.5,(a+b)/2,b-a-.17,rise,H,W,grooves,3);
    for(const k of [a+.126,b-.126])box(x,p+.005,k,.284,.01,.023,0xf1c455,flat)
   }
   box(x+.131,p+.004,(a+b)/2,.03,.013,b-a-.06,steps?0xe4d9c1:0xf5ca55,flat)
  }
 }
 for(const k of d6Rails){
  const a=[end,l+.91,k],b=[back,l+3.115,k];
  quad([end,l,k],[back,l+2.2,k],b,a,0x768888,flat);
  beam(a,b,.082,0x171a1c);
  beam([end,l+.26,k],[back,l+2.46,k],.11,0x4c5352);
  if(k<=mid){
   // Rounded handrail return with a steel skirt at the foot of the moving steps.
   box(end+.216,l+.248,k,.454,.453,.14,0x676f71);
   box(end+.216,l+.061,k,.48,.117,.18,0x303234);
   box(end+.216,l+.51,k,.39,.53,.078,0x98a7a2);
   let prev=a;
   for(let j=1;j<=12;j++){
    const angle=j*Math.PI/12,next=[end+.46*Math.sin(angle),l+.58+.33*Math.cos(angle),k];
    beam(prev,next,.081,0x191b1c);prev=next
   }
   panel(end+.45,l+.59,k,.122,.137,H,0x282d2a,flat);
   box(end+.46,l+.59,k,.022,.05,.052,0x85db8c,flat)
  }
  beam([end,l+.79,k],[back,l+2.995,k],.04,0xc8cec9)
 }
 box(end-.56,l+3.06,mid,1.12,.46,edge-north,0x51382c);
 box(end-.55,l+2.82,mid,.072,.03,edge-north-.22,0xffe8aa,flat)
}
