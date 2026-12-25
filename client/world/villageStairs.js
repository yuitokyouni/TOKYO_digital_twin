// Crossed escalators next to Startup Hub Tokyo. Local coordinates in metres.
// The northern lane of the X descends to B1 and the southern lane rises
// from B1; both 1F–2F flights above them are scenery. villageLayout.js holds
// the shared numbers for the walker, the maps and the audit.
import * as T from '../lib/three.js';
import {finishes} from './villageInterior.js';
import {lobby as LB,rise,floorB1} from './villageLayout.js';
const {PI,sin,cos,hypot}=Math,H=PI/2,white=0xffffff,ink=0x1b2024;
export function direction(surface,west){
 return surface('village-stair-guide-'+west,384,1024,(g,w,h,r)=>{
  const grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#464b54');grad.addColorStop(.5,'#61656b');grad.addColorStop(1,'#8b8a88');r(0,0,w,h,grad);
  g.textBaseline='middle';g.fillStyle='#f2f3f4';
  const line=(text,y,size)=>{g.font=size+'px "Yu Gothic",sans-serif';g.fillText(text,23,y,w-43)};
  line('←',89,70);r(21,130,342,2,'#d2d8e3');
  line(west?'エレベーター':'B1  レストラン',169,35);
  line(west?'Elevators':'B1  Restaurants',208,23);
  line(west?'4F  明治安田ホール':'エスカレーター',285,29);
  line(west?'Meiji Yasuda Hall':'Escalators',323,20);
  for(let j=0;j<8;j++)r(20,635+33*j,215+j*12,1,'#d3d6d866');
  line('明治安田生命ビル',954,22)
 })
}
export function treads(surface){
 return surface('village-steps',512,128,(g,w,h,r)=>{
  for(let k=0;k<2;k++){
   const y=64*k,steel=g.createLinearGradient(0,y,0,y+64);
   (k?['#a4a6a6','#686d73','#282d32']:['#494e56','#33363e','#161920']).forEach((c,i)=>steel.addColorStop(i/2,c));
   r(0,y,w,64,steel);
   for(let x=0;x<w;x+=5){
    r(x,y,2,64,'#090c12bc');r(x+2,y,1,64,'#fcffff85')
   }
   for(const x of [5,496])r(x,y,10,64,'#868983');
   r(0,y,w,4,k?'#22272a':'#928e72');r(0,y+59,w,5,k?'#807f76':'#13191c')
  }
 })
}
export function clearGlass(surface){
 const m=surface('village-stair-glass',256,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#244953','#72969b','#c4e7e7','#9fbcb9','#2e6c70'].forEach((c,i)=>t.addColorStop(i/4,c));r(0,0,w,h,t);
  for(const a of [28,34,123,210]){
   g.beginPath();g.moveTo(a+42,0);g.lineTo(a+50,0);g.lineTo(a-10,h);g.lineTo(a-18,h);g.fillStyle='#fff8dd90';g.fill()
  }
 });
 m.opacity=.31;m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide;
 return m
}
export function lifts(surface){
 const doors=surface('village-lift-doors',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#1c2531');
  for(let i=0;i<2;i++){
   const x=i*256;
   const t=g.createLinearGradient(x,0,x+240,h);
   ['#444d51','#777e7e','#46525a','#7e8584','#343f49'].forEach((v,j)=>t.addColorStop(j/4,v));
   r(x+3,1,250,h-3,t);
   for(let j=0;j<6;j++){
    const u=x+13+j*40;
    r(u,47,24,303,'#b4c9d329');r(u+24,101,9,249,'#1d303e35');
    r(u+4,81,19,3,'#fff6cd84')
   }
   r(x+3,298,250,18,'#b0bcb647');
   r(x+3,335,250,173,'#ced8cf49');
   r(x+3,347,250,3,'#c9cebe55');
   for(let j=0;j<4;j++)r(x+20+j*60,114,17,95,'#3937315e');
   r(x+4,1,2,h-3,'#e8f3ff');
   for(let j=0;j<4100;j++)r(x+R()*229,R()*h,23*R(),.64,R()>.5?'#e4e6ef20':'#11151f12')
  }
  const shadow=g.createLinearGradient(0,0,0,h);
  shadow.addColorStop(0,'#19222990');shadow.addColorStop(.12,'#151c2b00');
  shadow.addColorStop(.85,'#29354700');shadow.addColorStop(1,'#22263560');r(0,0,w,h,shadow)
 });
 const lcd=surface('village-lift-indicator',512,128,(g,w,h,r)=>{
  r(0,0,w,h,'#19232b');g.textBaseline='middle';
  g.font='bold 77px Arial,sans-serif';g.fillStyle='#f6ffdc';g.fillText('1',91,66);
  g.beginPath();g.moveTo(22,86);g.lineTo(49,36);g.lineTo(76,86);g.fill();
  g.font='39px "Yu Gothic",sans-serif';g.fillText('エレベーター',178,46,300);
  g.font='29px Arial,sans-serif';g.fillText('E L E V A T O R S',181,95,300)
 });
 return {doors,lcd}
}

// Westbound from the north passage, the lift doors run along the left
// (south) wall. Their plane is parallel to the long face of the escalators.
// 1F plan, p.16: https://www.fgi.co.jp/ja/wp-content/uploads/2026/11/2469b5cd5681bf8691c0462ad4625f4f.pdf
// Four doors in two pairs, as in the supplied photograph. Pitch is estimated.
export const liftBank={center:-8.65,pitch:2.09,gap:1.14,depth:.68,width:9.61};
export function liftWall(tools,S,doors,lcd,dy=0,floorLabel='1'){
 const {solid,surface}=tools;
 // The same bank serves B1. Lift every fixture by the storey offset.
 const box=(x,y,z,...a)=>tools.box(x,y+dy,z,...a);
 const panel=(x,y,z,...a)=>tools.panel(x,y+dy,z,...a);
 const shade=(x,z,w,d,h)=>tools.shade(x,z,w,d,h+dy);
 const {center:X,pitch,gap,depth,width:W}=liftBank;
 const z=S-depth,trim=0x77838b,edge=0x525e62;
 const plaster=surface('my-lift-wall',512,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#b6b8b6','#e9e9e6','#eeefed','#e5e7e5','#d4d6d3','#afb4b2'].forEach((c,i)=>t.addColorStop([0,.05,.17,.78,.96,1][i],c));
  r(0,0,w,h,t);
  for(let j=0;j<9800;j++)r(R()*w,R()*h,1+R(),1,R()>.5?'#ffffff28':'#7f796808');
  for(const y of [127,256,386]){r(0,y,w,1.16,'#b1b4b2');r(0,y+1.16,w,1,'#f9fbfa')}
  r(0,0,1.1,h,'#b1b3af')
 });
 const lit=surface('my-lift-strip',8,8,(g,w,h,r)=>r(0,0,w,h,'#fffdf3'));
 const button=surface('my-lift-call',128,384,(g,w,h,r)=>{
  r(0,0,w,h,'#acb2b2');r(2,2,124,380,'#343c40');
  for(const k of [-1,1]){
   const y=192+85*k;
   g.fillStyle='#25282a';g.beginPath();g.arc(64,y,47,0,2*PI);g.fill();
   g.strokeStyle='#c9cdca';g.lineWidth=3;g.stroke();
   g.beginPath();g.moveTo(40,y-10*k);g.lineTo(64,y+16*k);g.lineTo(88,y-10*k);
   g.strokeStyle=k===1?'#f2f2f1':'#fcdf9f';g.lineWidth=6;g.stroke()
  }
 });
 box(X,1.838,S-depth*.5,W,3.264,depth,white,plaster,1.35,3.27);
 solid(X,S-depth*.5-.058,W,depth+.142);
 // Narrow anodised return on the atrium side, continuous with its lintel.
 box(X,1.84,S+.025,W,3.27,.046,white,plaster,1.38,3.27);
 for(const s of [-1,1])box(X+s*(W/2-.032),1.84,S-depth*.5,.065,3.25,depth+.087,trim);
 for(const t of [z-.011,S+.058])box(X,.279,t,W,.141,.046,edge);
 box(X,3.44,z-.122,W,.052,.245,edge);
 box(X,3.405,z-.151,W-.073,.025,.092,white,lit);
 // Glazed transoms above the doors and slim, amber vertical indicators.
 const lamp=surface('my-lift-amber',64,256,(g,w,h,r)=>{
  const glow=g.createLinearGradient(0,0,w,0);
  ['#9a621d','#fbd577','#fff0ba','#ffd46a','#8b6326'].forEach((c,i)=>glow.addColorStop(i/4,c));
  r(0,0,w,h,glow);for(let j=0;j<=8;j++)r(0,32*j,w,2,'#88654363')
 });
 for(const k of [-1,1])for(const n of [.5,1.5]){
  const x=X+k*(gap/2+n*pitch);
  box(x,1.46,z-.024,1.91,2.52,.062,0x6b7476);
  box(x,1.433,z-.066,1.65,2.444,.043,0x253339);
  panel(x,1.441,z-.090,1.57,2.377,PI,white,doors);
  for(const s of [-1,1]){
   box(x+s*.877,1.452,z-.087,.132,2.487,.163,trim);
   box(x+s*.81,1.452,z-.13,.028,2.444,.111,0xd6d9da);
   box(x+s*.93,1.452,z-.172,.012,2.484,.018,0xe1e4e3);
  }
  box(x,2.68,z-.098,1.925,.145,.168,trim);
  box(x,2.759,z-.129,1.965,.022,.146,0xe5e8e8);
  box(x,2.62,z-.144,1.583,.024,.04,white,lit);
  box(x,3.086,z-.062,1.9,.637,.105,0x444f56);
  panel(x,3.085,z-.12,1.803,.562,PI,0x979e9e,doors,1,.31);
  box(x,2.744,z-.169,1.86,.05,.048,white,lit);
  const post=x+k*(n===.5?.878:-.878);
  panel(post,2.258,z-.174,.086,.498,PI,white,lamp);
  panel(post,1.941,z-.175,.112,.047,PI,white,lcd);
  box(x,.219,z-.154,1.884,.029,.313,trim);
  for(let j=0;j<3;j++)box(x,.237,z-.164-j*.044,1.69,.009,.011,edge);
  shade(x,z-.25,2.45,1.9,.225)
 }
 for(const k of [-1,1]){
  const x=X+k*(gap*.5-.113);
  box(x,1.28,z-.031,.162,.41,.066,trim);
  panel(x,1.28,z-.068,.115,.345,PI,white,button);
  box(x,1.28,z-.072,.119,.007,.012,edge)
 }
}

export function villageStairs(tools, {left,A,indoor=false}){
 const {box,quad,panel,beam,paving,opal,surface,shade,solid}=tools;
 // From 3rd Street the stairs follow the shop, to the right. Seen from
 // the passage, -Z is the closed right wall and +Z the wider lift lobby.
 const {N,S,C,far,lip,start,end,top,base,high,front,back,face}=LB;
 const L=left-far,mid=(far+left)/2;
 const step=treads(surface),glass=clearGlass(surface),{doors,lcd}=lifts(surface);
 const {floor,stone,metal,ceiling}=finishes(surface);
 const alloy=0xa2abb9,edge=0x414855;
 function roof(x1,x2,z1,z2){
  quad([x1,3.47,z1],[x2,3.47,z1],[x2,3.47,z2],[x1,3.47,z2],white,ceiling,(x2-x1)/5.95,(z2-z1)/3.98)
 }
 function wall(x1,x2,z1,z2,material=metal){
  const x=(x1+x2)/2,v=(z1+z2)/2,w=x2-x1,d=z2-z1;
  box(x,1.844,v,w,3.27,d,white,material,3.7,3.29);
  box(x,.244,v,w+.026,.099,d+.013,edge);solid(x,v,w,d)
 }
 // The stone floor leaves both escalator wells open between the combs.
 paving(far,N,left,front,.207,white,floor,4.2,4.2);
 paving(far,back,left,S,.207,white,floor,4.2,4.2);
 paving(far,front,end,back,.207,white,floor,4.2,4.2);
 paving(start,front,left,back,.207,white,floor,4.2,4.2);
 // The flat office ceiling continues over the lobby. A narrow bevel
 // returns to the glazing above the two inclined trusses.
 const soffit=back+1.79,Hg=5.68;
 roof(lip,left,N,S);roof(far,lip,soffit,S);roof(far,lip,N,front);
 roof(far,face,back,soffit);
 quad([face,Hg,back],[lip,Hg,back],[lip,3.47,soffit],[face,3.47,soffit],white,stone,2.5,1);
 for(const x of [face,lip]){
  const corners=[[x,3.47,back],[x,3.47,soffit],[x,Hg,back]];
  quad(...corners,corners[2],white,metal);
  quad(...corners.reverse(),corners[2],white,metal)
 }
 beam([face,3.468,soffit],[lip,3.468,soffit],.041,edge);
 box(far,5.22,C,.11,10.19,back-front,0x343b46);
 box(mid,10.21,C,L,.162,back-front,0x656779);
 // Opposite landings around a shared well. The near upper return comes
 // back over the right-hand 1F landing, not across the low lobby ceiling.
 box((far+top)/2,5.03,C+.75,top-far,.552,1.63,0xe1dacc);
 box(top+.021,5.015,C+.75,.12,.382,1.64,edge);
 const east=lip+.49;
 box((east+left)/2,5.03,C-.75,left-east,.552,1.63,0xc1c9d2);
 box(east,5.03,C-.75,.09,.548,1.64,edge);
 box((far+lip)/2,5.21,front,lip-far,10.23,.095,0xa4adae);
 wall(far,left,N,front,stone);
 box((far+lip)/2,(10.32+Hg)/2,back,lip-far,10.32-Hg,.095,0xb3bcbd);
 box((far+face)/2,(3.47+Hg)/2,back,face-far,Hg-3.47,.088,edge);
 for(let j=0;j<=6;j++){
  const x=lip-(lip-far)*j/6;
  box(x,3.04,front+.061,.029,5.72,.044,0x394759);
  if(j>0&&j<6)box(x,1.374,front+.089,.177,.075,.073,white,opal)
 }
 for(const z of [front,back])box(lip,1.836,z,.129,3.26,.095,alloy);
 for(let j=0;j<6;j++){
  const q=j/5;
  box(start-8.5*q,1.49+(1-q)*4.96,front+.093,.133,.096,.082,white,opal)
 }
 for(const s of [-1,1]){
  panel(lip-.019,3.23,C+s*.813,1.63,.475,H,white,glass);
  box(lip+.036,2.998,C+s*.813,.066,.053,1.637,alloy)
 }
 // A glazed screen exposes both crossing trusses from the elevator side.
 const span=lip-far;
 for(let j=0;j<6;j++){
  const x=lip-(j+.5)*span/6;
  panel(x,(Hg+.21)/2,back,span/6-.012,Hg-.21,0,white,glass);
  box(x-span/12,(Hg+.21)/2,back,.041,Hg-.21,.068,edge)
 }
 for(const y of [.268,Hg-.06])box((lip+far)/2,y,back,span,.118,.106,edge);
 box((lip+far)/2,1.118,back+.051,span,.061,.065,alloy);
 box(lip+.17,1.497,front-.146,.041,.264,.137,ink);
 box(lip+.206,1.552,front-.146,.03,.051,.044,white,opal);
 // The west end is open: riders arriving from B1 leave through the lift
 // lobby. A stone wall closes the pocket on the street and the hall sides.
 wall(far,liftBank.center-liftBank.width/2,S-liftBank.depth,S,stone);
 box(far-.05,1.844,(back+S)/2,.1,3.27,S-back+.1,white,stone,2,3.29);
 solid(far-.05,(back+S)/2,.1,S-back+.1);
 liftWall(tools,S,doors,lcd);
 // Shallow white reveals either side of the escalator glazing.
 for(const x of [face+.105,lip-.117]){
  box(x,1.831,back+.02,.234,3.28,.195,white,stone,1.18,3.29);
  box(x,.275,back+.023,.243,.131,.208,edge)
 }
 // Keep the entrance to the lift bank wide and the main north/south axis clear.
 const from=-45.694,to=-39.375,x=.675;
 for(const [s,z] of [[-1,from],[1,to]]){
  wall(x-.435,x+.435,z-.547,z+.547,stone);
  panel(x+.444,1.852,z+s*.155,.696,3.235,H,white,direction(surface,s>0));
  for(let k of [-1,1])box(x+.455,1.841,z+s*.155+k*.358,.039,3.244,.026,edge);
  shade(x,z,3.01,2.82,.214)
 }
 for(const x of [.23,.69,1.11])box(x,.219,(from+to)/2,.026,.014,to-from-1.065,0x616675);
 const config={start,end,lip,top,base,high,glass,step,C,alloy,edge};
 // Two scenery flights to 2F form the X. Below them the northern lane
 // descends to B1 and the southern lane returns, both driven when walked.
 flight(tools,config,C+.73,false,0);
 flight(tools,config,C-.73,true,0);
 flight(tools,config,C-.73,true,base-high,-1);
 flight(tools,config,C+.73,false,base-high,1);
 // Decks between and beside the lanes, the slab edge of the well between
 // the two floors, and the comb-plate grilles.
 const cover=(x1,x2,z1,z2)=>quad([x1,.213,z2],[x2,.213,z2],[x2,.213,z1],[x1,.213,z1],white,floor,(x2-x1)/4.2,(z2-z1)/4.2);
 cover(end,start,front,C-.73-.605);cover(end,start,C-.73+.605,C+.73-.605);cover(end,start,C+.73+.605,back);
 const rim=(x1,x2,z1,z2)=>box((x1+x2)/2,-.2,(z1+z2)/2,x2-x1,.84,z2-z1,white,stone,2,.84);
 rim(end-.12,end,front-.12,back+.12);rim(start,start+.12,front-.12,back+.12);rim(end,start,front-.12,front);rim(end,start,back,back+.12);
 for(const x of [lip+.57,top-.57])for(let i=0;i<64;i++)box(x-i*.013,.225,C,.013,.012,2.881,i%2?0x333942:0x4e5258);
 if(!indoor){
  // On the street the wells and the glazed screen are closed; indoors the
  // walk masks in villageLayout.js take over.
  solid((end+start)/2,C,start-end,back-front);
  solid((face+lip)/2,back,lip-face,.14);
  pit(tools,{far,left,N,S,front,back,floor:stone})
 }
}
// Street scene only: a plain shaft around the lower flights, so a glance
// down a comb plate meets dark walls rather than the open city below.
function pit({box,quad},{far,left,N,S,front,back,floor}){
 const y=floorB1,h=.2-y,dark=0x2a2d31;
 quad([far,y,S],[left,y,S],[left,y,N],[far,y,N],0x3a3d41,floor,4,2);
 box((far+left)/2,y+h/2,N,left-far,h,.1,dark);
 box((far+left)/2,y+h/2,S,left-far,h,.1,dark);
 box(far,y+h/2,(N+S)/2,.1,h,S-N,dark);
 box(left,y+h/2,(N+S)/2,.1,h,S-N,dark);
 box((far+left)/2,.02,(S+back)/2,left-far,.1,S-back,0x3a3d41);
 box((far+left)/2,.02,(N+front)/2,left-far,.1,front-N,0x3a3d41)
}
function flight(tools,config,z,reverse,dy,travel=0){
 const {start,end,lip,top,base,high,glass,step,C,alloy,edge}=config;
 // A driven flight gets its own tread material, so the animator can move
 // just those vertices. travel is +1 towards the upper comb, -1 downwards.
 const moving=travel&&typeof step.clone==='function'?step.clone():step;
 if(moving!==step)moving.userData.escalator={x0:reverse?end:start,y0:base+dy,x1:reverse?start:end,y1:high+dy,pitch:(start-end)/25,travel};
 // Mirror a complete flight, including the normals, about its midspan.
 const along=x=>reverse?start+end-x:x;
 const at=([x,y,z])=>[along(x),y+dy,z];
 const beam=(a,b,...args)=>tools.beam(at(a),at(b),...args);
 const panel=(x,y,z,w,h,a,...args)=>tools.panel(along(x),y+dy,z,w,h,reverse?-a:a,...args);
 const box=(x,y,z,...args)=>tools.box(along(x),y+dy,z,...args);
 const quad=(a,b,c,d,...args)=>tools.quad(...(reverse?[b,a,d,c]:[a,b,c,d]).map(at),...args);
 // The rail cross section follows the changing tangent through both
 // semicircular ends, the lower flat, the incline and the upper flat.
 function rail(z){
  const p=[],radius=.385,lo=lip-.505,hi=top+.461;
  function turn(x,y,k){
   for(let i=0;i<=10;i++){
    const a=i*PI/10;p.push([x+k*radius*sin(a),y-k*radius*cos(a)])
   }
  }
  turn(lo,base+.65,1);
  const points=[[lo,base],[start+.45,base],[start,base+.046],[start-.49,base+.245],
   [end+.49,high-.245],[end,high-.046],[end-.46,high],[hi,high]];
  for(const [x,y] of points.slice(1,-1))p.push([x,y+1.035]);
  turn(hi,high+.65,-1);
  const leftSide=z<C?-1:1;
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],[u,v]=points[j];
   const side=(a,b)=>[[x,y+a,z],[u,v+a,z],[u,v+b,z],[x,y+b,z]];
   quad(...side(.136,1.014),white,glass,Math.max(.24,(x-u)/1.69),1);
   if(j===4){
    for(let k=1;k<6;k++)beam([x+(u-x)*k/6,y+(v-y)*k/6+.117,z],[x+(u-x)*k/6,y+(v-y)*k/6+1.023,z],.022,0x657979)
   }
   for(const [off,w,col] of [[-.17,.195,edge],[.006,.203,alloy],[.117,.156,0xd6d7d3],[.969,.054,0x627e7d]]){
    beam([x,y+off,z],[u,v+off,z],w,col)
   }
   const h=.151;
   beam([x,y+h,z+leftSide*.078],[u,v+h,z+leftSide*.078],.024,0xf4f3d8)
  }
  for(const sign of [1,-1]){
   const a=sign>0?lo:hi,b=sign>0?base:high;
   const center=[a,b+.65,z];
   for(let i=0;i<10;i++){
    const j=sign>0?i:p.length-11+i;
    quad([...p[j],z],[...p[j+1],z],center,center,white,glass)
   }
   box(a,b+.199,z,.32,.374,.198,alloy)
  }
  let past;
  for(let i=0;i<p.length;i++){
   const [a,b]=p[Math.max(0,i-1)],[c,d]=p[Math.min(p.length-1,i+1)];
   const n=hypot(a-c,b-d),ring=[];
   for(let k=0;k<6;k++){
    const t=2*PI*k/6,m=.053*cos(t)/n;
    ring.push([p[i][0]+m*(d-b),p[i][1]+m*(a-c),z+.076*sin(t)])
   }
   if(past)for(let k=0;k<6;k++){
    const j=(k+1)%6;
    quad(past[k],ring[k],ring[j],past[j],k===0?0x34393c:0x191e23)
   }
   past=ring
  }
 }
 const count=25,run=(start-end)/count,rise=(high-base)/count;
 {
  const half=.498;
  if(!dy)tools.shade(along(start-.65),z,5.29,2.67,.212);
  for(const t of [-1,1]){
   const v=z+t*(half+.107);
   rail(v);
   // Inset truss casing behind the stainless-steel skirt.
   const skin=[[start,base-.046,v],[end,high-.046,v],[end,high-.69,v],[start,base-.69,v]];
   quad(...(t>0?skin:skin.reverse()),0x58636c)
  }
  quad([start,base-.69,z+.605],[end,high-.69,z+.605],[end,high-.69,z-.605],[start,base-.69,z-.605],edge);
  for(const k of [-1,1])beam([start,base-.656,z+k*.604],[end,high-.656,z+k*.604],.067,alloy);
  function tread(a,b,h,v,m=step){
   quad([b,h,z+half],[b,h,z-half],[a,h,z-half],[a,h,z+half],white,m,1,v)
  }
  tread(start,lip,.232,.45);
  tread(top,end,high+.008,.45);
  // One spare step at each comb lets the animator wrap the band.
  for(let j=travel?-1:0;j<count+(travel?1:0);j++){
   const x=start-j*run,u=x-run,y=base+j*rise,v=y+rise;
   panel(x,(v+y)*.5,z,half*2,rise,H,white,moving,1,.498,0,.501);
   tread(u,x,v,.498,moving)
  }
  box(lip-.19,.236,z,.058,.014,1.05,0x626369);
  box(start,.238,z,.035,.017,1.05,0x787865);
 }
}
// Shared with the B2 escalator hall in yasudaLink.js and the B1 side in villageFloors.js.
export {flight as escalatorFlight};
