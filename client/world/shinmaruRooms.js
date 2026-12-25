import {canvasTexture} from '../render/texture.js';
// Public passage construction, hand-modelled. Layout sources:
// https://www.marunouchi-h-c.jp/_res/pdf/s3/access/floormap_j.pdf
// https://www.marunouchi.com/building/shinmaru/information-access/
// Material / arch / pendant / western doors:
// https://www.kikukawa.com/product/shinmarunouchi-building/
// https://www.kikukawa.com/wordpress/wp-content/uploads/2007/04/interia_shinmaru.jpg
// B1 tenant confirmation: https://www.marunouchi.com/tenants/4008/
// No image assets from the source pages enter this model.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
import {shinCeiling,stoneInlay} from './shinmaruCeiling.js';
import {shinRetail} from './shinmaruRetail.js';
import {upperFlight,shinCenterZ,shin1Rects,shinB1Rects,shinEsc,shinWell,shinGroundY,shinB1Y,shin1Links,shinB1Links,shinContains,shinFloor,shinCells,shinStationGate,shinStationEnd,shinPassageHalf} from './shinmaruLayout.js';
import {northArcade} from '../sim/northPlan.js';
const {PI,sin,cos,abs}=Math,H=PI/2,S=[-1,1],white=0xffffff;
const bronze=0x302c26,iron=0x272626,brass=0x9b8763;
const room=id=>({contains:(x,z,r=0)=>shinContains(id,x,z,r),floor:(x,z)=>shinFloor(id,x,z),build:(scene,block)=>build(scene,id)});
export const shinmaruRooms={
 shinmaru:{...room(1),label:'新丸ビル 1F 貫通通路',start:[-14.4,shinCenterZ,-H],links:shin1Links},
 shinmaruB1:{...room(0),label:'新丸ビル B1 地下商業通路',start:[-15,-88,H],links:shinB1Links}
};
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const txt=(s,x,y,size,colour='#f1e7d1',max=1000,weight='600')=>{g.textAlign='center';g.textBaseline='middle';g.font=`${weight} ${size}px Arial,"Noto Sans CJK JP","Yu Gothic",sans-serif`;g.fillStyle=colour;g.fillText(s,x,y,max)};
 draw(g,r,txt);const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
function build(scene,id){
 const {box,quad,beam,panel,finish}=facadeTools(scene,()=>{},'新丸ビル 公開部分',0,0,0);
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.15,depthWrite:false});
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 scene.background=new T.Color(id===1?0xc9dbe2:0x303136);
 let seed=7114;const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const floor1=texture(768,768,(g,r)=>stoneInlay(g,r,R));
 const floorB=texture(512,512,(g,r)=>{
  r(0,0,512,512,'#a5a39d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const c=197+((R()*17)|0);r(i*64+.7,j*64+.7,62.6,62.6,`rgb(${c},${c-5},${c-12})`);r(i*64+1,j*64+1,61,.8,'#fff7df')
  }
  for(let k=0;k<15000;k++)r(512*R(),512*R(),1,1,k%2?'#36343117':'#fff7df33')
 });
 const ash=texture(512,512,(g,r)=>{
  r(0,0,512,512,'#cebfad');
  for(let i=0;i<8;i++)r(i*64,0,1,512,'#88847b');
  for(let i=0;i<4;i++){r(0,i*128,512,1.3,'#8d867d');r(0,i*128+1.3,512,1,'#fff4dd')}
  for(let i=0;i<22000;i++)r(512*R(),512*R(),1,1,i%2?'#54483d1a':'#ffe5bf39')
 });
 const frosted=texture(384,384,(g,r)=>{
  const t=g.createLinearGradient(0,0,384,384);['#968b78','#f9efd6','#c7bda6','#e4d9c4'].forEach((c,i)=>t.addColorStop(i/3,c));r(0,0,384,384,t);
  for(let i=0;i<24;i++)r(i*16,0,.9,384,'#a69b8960')
 });
 const metal=texture(384,256,(g,r)=>{
  const t=g.createLinearGradient(0,0,384,0);['#302c29','#51453a','#403930','#594e40','#39332e'].forEach((c,i)=>t.addColorStop(i/4,c));r(0,0,384,256,t);
  for(let i=0;i<600;i++)r(R()*384,R()*256,.75,4,'#d8bc9120');r(0,0,384,2,'#a38f72');r(0,0,2,256,'#9b7d5c')
 });
 const shop=texture(512,384,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,384);['#6e5238','#e5c89b','#c2a27b','#44382d'].forEach((c,i)=>t.addColorStop(i/3,c));r(0,0,512,384,t);
  r(16,44,480,273,'#272a26');r(22,50,468,261,'#c6ad89');
  for(let i=0;i<6;i++){
   const x=34+i*78;r(x,62,60,168,'#a08664');r(x+2,65,56,163,'#ebd6b1');
   for(let j=0;j<5;j++){
    const y=78+j*32;r(x+1,y+19,59,2,'#846e51');
    for(let k=0;k<6;k++)r(x+5+k*8,y+19-R()*14,6,4+R()*12,['#5a655a','#a5855f','#6f5140','#cab89c'][k%4]);
   }
  }
  r(0,307,512,77,'#534330');r(0,307,512,5,'#c6ae89');
  r(0,0,512,7,'#ffefc6');
 });
 const food=texture(512,384,(g,r)=>{
  r(0,0,512,384,'#4e453a');r(12,18,488,335,'#b2a18b');
  for(let j=0;j<5;j++){
   const x=20+j*98;r(x,62,84,190,'#363735');r(x+4,66,76,182,'#e4d2b4');
   for(let a=0;a<4;a++){
    const y=87+a*36;r(x+4,y+25,76,2,'#8c7356');
    for(let f=0;f<4;f++){g.fillStyle=['#ad7241','#b5a87d','#bb8d56','#7d8a62'][f];g.beginPath();g.ellipse(x+14+f*19,y+17,8+R()*4,7,0,0,2*PI);g.fill()}
   }
  }
  r(0,282,512,78,'#6d5239');r(0,277,512,6,'#ad997a');r(0,0,512,6,'#fff0c3')
 });
 const retailGlass=texture(512,384,(g,r)=>{
  const f=g.createLinearGradient(0,0,0,384);f.addColorStop(0,'#62594b');f.addColorStop(.45,'#b7afa1');f.addColorStop(.8,'#eee5d2');f.addColorStop(1,'#6c6357');r(0,0,512,384,f);
  for(let i=0;i<8;i++){r(64*i,0,5,384,'#413d36');r(64*i+7,0,2,384,'#ece7d88a');r(64*i+18,40,32,3,'#fff0bc')}
  r(0,270,512,45,'#393a36');r(0,269,512,3,'#ddcba4')
 });
 const signs=new Map();
 function sign(jp,en,bg='#312e2a',fg='#ffefd8'){
  const key=jp+'\n'+en+bg;if(signs.has(key))return signs.get(key);
  const m=texture(1024,220,(g,r,t)=>{r(0,0,1024,220,bg);r(0,0,1024,3,'#cbb99a');r(0,217,1024,3,'#948468');t(jp,512,79,74,fg,973);t(en,512,169,36,fg,978)});
  signs.set(key,m);return m
 }
 // Rect tiles share their UV origin even around the main passage and stairs.
 function slab(a,b,c,d,y,m,col=white,down=false){
  let q=[[a,y,d],[b,y,d],[b,y,c],[a,y,c]];if(down)q=q.reverse();
  quad(...q,col,m,(b-a)/4,(d-c)/4,a/4,m===floor1?-d/4:c/4)
 }
 const tile=(r,y,m,col,down)=>slab(...r,y,m,col,down);
 function plaque(x,z,y,angle,w,jp,en,bg){
  const side=abs(cos(angle))<.5;box(x,y,z,side?.105:w+.055,.65,side?w+.055:.105,bronze,lit);
  panel(x+sin(angle)*.057,y,z+cos(angle)*.057,w,.61,angle,white,sign(jp,en,bg))
 }
 function hang(x,z,y,angle,w,front,back,ceilingY){
  const side=abs(cos(angle))<.5;box(x,y,z,side?.11:w+.045,.65,side?w+.045:.11,iron,lit);
  for(const s of S){
   if(s<0&&!back)continue;
   const [jp,en]=s>0?front:back;panel(x+s*.058*sin(angle),y,z+s*.058*cos(angle),w,.61,angle+(s<0?PI:0),white,sign(jp,en))
  }
  for(const s of S)beam([x+s*w*.4*cos(angle),y+.33,z-s*w*.4*sin(angle)],[x+s*w*.4*cos(angle),ceilingY,z-s*w*.4*sin(angle)],.043,iron)
 }
 function along(e,u){return [e.x+u*cos(e.yaw),e.z-u*sin(e.yaw)]}
 function wall(e,a,b,y,h,is1){
  if(b-a<.015)return;const u=(a+b)/2,w=b-a,[x,z]=along(e,u),n=e.yaw;
  const inset=(i)=>[x+sin(n)*i,z+cos(n)*i];
  const p=(yy,ww,hh,c,m=lit,depth=0)=>{const [X,Z]=inset(depth);panel(X,yy,Z,ww,hh,n,c,m,ww/2,hh/2)};
  const k=(yy,ww,hh,depth,c,m=lit)=>{const [X,Z]=inset(depth/2),side=abs(cos(n))<.5;box(X,yy,Z,side?depth:ww,hh,side?ww:depth,c,m)};
  p(y+h/2,w,h,white,is1?metal:ash);
  k(y+.12,w,.24,.14,is1?0x504334:0x59554e);
  // The long 1F arcade uses visual retail glazing under its two storey
  // bronzed frame. The 1F plan-specific shop windows are fitted separately.
  const retail=is1&&(abs(z-shinCenterZ-3.75)<.03||abs(z-shinCenterZ+3.75)<.03)&&x>=-75&&x<=-35&&h>4;
  if(retail){
   const count=Math.max(1,Math.floor(w/4.4)),s=w/count;
   for(let j=0;j<count;j++){
    const v=a+s*(j+.5),[X,Z]=along(e,v),d=.025;
    panel(X+sin(n)*d,y+1.79,Z+cos(n)*d,s-.18,3.18,n,white,shop);
    panel(X+sin(n)*.064,y+1.79,Z+cos(n)*.064,s-.18,3.18,n,0xc0baba,glass);
    for(const f of S){const [P,Q]=along(e,v+f*(s/2-.08));beam([P,y+.15,Q],[P,y+3.88,Q],.14,bronze)}
    panel(X+sin(n)*.021,y+5.82,Z+cos(n)*.021,s-.21,3.15,n,white,frosted)
   }
   k(y+3.72,w,.41,.22,bronze);k(y+7.53,w,.2,.25,bronze);
  }else if(is1){
   // Bronze-framed glazed vestibules and entrances.
   const nbay=Math.max(1,Math.ceil(w/3.25));for(let j=0;j<nbay;j++){
    const [X,Z]=along(e,a+(j+.5)*w/nbay),span=w/nbay;
    if(span<.54)continue;panel(X+sin(n)*.022,y+1.98,Z+cos(n)*.022,span-.2,3.18,n,white,frosted);
    for(const f of S){const [P,Q]=along(e,a+(j+.5+f*.5)*w/nbay);beam([P,y+.18,Q],[P,y+3.9,Q],.095,bronze)}
   }
   k(y+3.42,w,.18,.10,bronze);k(y+.33,w,.16,.11,bronze);
  }else{
   // Interior cafés and retail are set into the public hall, no fictitious
   // branded storefronts. The long connecting tunnels are simply stone.
   if(x< -10.5&&z< -70&&w>2.5&&!(x>-26&&z> -76)){
    const nbay=Math.max(1,Math.floor(w/4.6));for(let j=0;j<nbay;j++){
     const v=a+(j+.5)*w/nbay,[X,Z]=along(e,v);const span=w/nbay-.28;
     panel(X+sin(n)*.018,y+1.58,Z+cos(n)*.018,span,2.61,n,white,[shop,food,retailGlass][((Math.round(abs(X)*.51+abs(Z)*.62)+j)%3)]);
     panel(X+sin(n)*.05,y+1.58,Z+cos(n)*.05,span,2.61,n,0xc5d5cf,glass);
    }
    k(y+3.05,w,.32,.13,bronze)
   }
  }
 }
 const exits1=[{x:-85.92,z:shinCenterZ,yaw:H,width:6.5},{x:-9.98,z:shinCenterZ,yaw:-H,width:6.5}];
 const stationDoor={x:shinStationEnd,z:shinStationGate.z,yaw:-H,width:shinPassageHalf*2};
 const exitsB=[stationDoor,{x:-23,z:1.14,yaw:PI,width:4},{x:-18.2,z:-109.5,yaw:-H,width:7.1}];
 function edges(rects,doors,y,is1){
  const {edges}=shinCells(rects);
  for(const e of edges){
   const high=is1&&e.x>=-76.1&&e.x<=-34.99&&abs(e.z-shinCenterZ)<=3.8;
   const h=is1?(high?8.6:4.0):3.48;
   let seg=[[-e.w/2,e.w/2]];
   for(const d of doors){
    if(abs(e.yaw-d.yaw)>.01||abs((e.x-d.x)*sin(e.yaw)+(e.z-d.z)*cos(e.yaw))>.08)continue;
    const u=(d.x-e.x)*cos(e.yaw)-(d.z-e.z)*sin(e.yaw);
    seg=seg.flatMap(([a,b])=>{if(u-d.width/2>=b||u+d.width/2<=a)return [[a,b]];return [[a,Math.min(b,u-d.width/2)],[Math.max(a,u+d.width/2),b]]});
   }
   for(const [a,b] of seg)wall(e,a,b,y,h,is1)
  }
 }
 function door1(x,n){
  const y=shinGroundY,w=6.5,z=shinCenterZ;
  // Clear centre through automatic sliding doors, bronze frames and transom.
  for(const s of S){
   const t=z+s*(w/2-.05);box(x,y+1.91,t,.17,3.82,.18,bronze,lit);
   for(let j=0;j<2;j++){
    const v=z+s*(1.39+j*.96);panel(x,y+1.45,v,1.02,2.76,n,0x87939a,glass);
    box(x,y+1.43,v+s*.49,.07,2.86,.07,bronze,lit);
   }
  }
  box(x,y+2.91,z,.16,.13,w,bronze,lit);
  panel(x,y+3.40,z,w-.21,.85,n,0xb9c9cc,glass);
  box(x,y+3.92,z,.21,.18,w,bronze);
  // An exterior reveal enough to show the threshold rather than a fake shop.
  const a=n>0?x-16:x,b=n>0?x:x+16;
  slab(a,b,z-13,z+13,y-.02,floorB);
  // Only a short unwalkable daylight pavement reveal; outdoor mode holds
  // the surveyed streets and full context.
  const kerb=n>0?x-12:x+12;box(kerb,y-.065,z,.28,.10,26,0xa49f94,lit);
  plaque(x+sin(n)*.55,z,y+3.48,n,5.6,'新丸ビル','SHIN-MARUNOUCHI BUILDING');
 }
 // Repeated steel arches, including their vertical jambs. A high recessed
 // cream ceiling with hanging cylinders is visible from both through doors.
 function arcade(){
  const y=shinGroundY,z=shinCenterZ,half=3.52,top=8.6;
  for(let x=-74.2;x<=-36.3;x+=6.3){
   for(const s of S){box(x,y+2.47,z+s*half,.43,4.94,.45,bronze,lit);box(x,y+.29,z+s*half,.54,.56,.57,0x5b5144);}
   for(let i=0;i<28;i++){
    const a=PI*i/28,b=PI*(i+1)/28;
    beam([x,y+4.85+2.7*sin(a),z+half*cos(a)],[x,y+4.85+2.7*sin(b),z+half*cos(b)],.23,bronze);
   }
   box(x,y+8.06,z,.35,.2,7.41,bronze);
   for(const s of S){
    const zz=z+s*2.1;
    beam([x+.5,y+top-.12,zz],[x+.5,y+6.23,zz],.033,iron);
    cylinder(x+.5,y+5.56,zz,.22,.67,0xffedc3);
   }
   beam([x+3.15,y+top-.12,z],[x+3.15,y+7.16,z],.041,iron);cylinder(x+3.15,y+6.37,z,.24,.79,0xffedc3);
  }
  for(const x of [-76,-35]){
   const n=x<-55?H:-H;
   panel(x,y+6.27,z,7.49,4.55,n,white,frosted);box(x,y+4.07,z,.32,.21,7.5,bronze,lit);
   for(let i=-3;i<=3;i++)box(x,y+6.3,z+i*.97,.16,4.33,.11,bronze,lit)
  }
 }
 function cylinder(x,y,z,r,h,col){
  const N=12;for(let j=0;j<N;j++){
   const a=j*2*PI/N,b=(j+1)*2*PI/N;const p=(i,Y)=>[x+r*cos(i),Y,z+r*sin(i)];
   quad(p(a,y-h/2),p(b,y-h/2),p(b,y+h/2),p(a,y+h/2),col,light);
   for(const s of S)quad(p(a,y+s*h/2),p(b,y+s*h/2),[x,y+s*h/2,z],[x,y+s*h/2,z],bronze,lit);
   beam(p(a,y-h/2),p(a,y+h/2),.016,brass);
  }
  for(const s of S)box(x,y+s*(h/2+.045),z,2*r+.045,.09,2*r+.045,iron,lit)
 }
 // Floors, ceilings and the shared stair cut use the same well. Its long
 // edges prevent walking onto the stair except from the actual landings.
 const floorCells=shinCells(shin1Rects,[shinWell]).cells;
 for(const r of floorCells)tile(r,shinGroundY,floor1);
 for(const r of shinCells(shin1Rects,[upperFlight]).cells){const high=r[0]>=-76.001&&r[1]<=-34.999&&r[2]>=shinCenterZ-3.76&&r[3]<=shinCenterZ+3.76;tile(r,shinGroundY+(high?8.61:4),lit,high?0xf7e6c8:0xf3e1b9,true)}
 // Close the higher recess above the second escalator, without adding an
 // upper-floor destination. Neither this opening nor the stair reaches B1.
 tile(upperFlight,shinGroundY+6.25,lit,0xeae0d1,true);
 for(const e of shinCells([upperFlight]).edges)
  panel(e.x,shinGroundY+5.125,e.z,e.w,2.25,e.yaw,white,metal,e.w/2,1);
 // Close the vertical bands between low retail wings and high arcade,
 // while leaving their ground-level branches completely open.
 for(const s of S){
  panel(-55.5,shinGroundY+6.30,shinCenterZ+s*3.76,41.01,4.61,s>0?PI:0,white,frosted);
  for(let x=-75.9;x<=-35;x+=3.15)box(x,shinGroundY+6.31,shinCenterZ+s*3.73,.15,4.63,.18,bronze,lit);
 }
 // The floor deck is opaque between storeys. The B1 flight shaft is only
 // the exact escalator opening, never a hole into the external sky.
 for(const r of shinCells([[-86,-10,-166,-72]],[shinWell]).cells)tile(r,shinGroundY-.035,lit,0xb7a58e,true);
 for(const z of [shinEsc.z0,shinEsc.z1])box((shinEsc.top+shinEsc.bottom)/2,-.49,z,shinEsc.top-shinEsc.bottom,1.27,.14,0x897966,lit);
 for(const x of [shinEsc.bottom,shinEsc.top])box(x,-.49,(shinEsc.z0+shinEsc.z1)/2,.12,1.27,shinEsc.z1-shinEsc.z0,0x897966,lit);
 // Solid outer perimeter beneath the street floor hides areas outside the
 // public corridors without adding any walkable fictional rooms.
 box(-86,-2.4,-119,.18,5.08,94,0x7a7065,lit);
 for(const [a,b] of [[-166,-90.25],[-85.75,-72]])box(-10,-2.4,(a+b)/2,.18,5.08,b-a,0x7a7065,lit);
 for(const z of [-166,-72])for(const [a,b] of [[-86,-25.5],[-20.5,-10]])box((a+b)/2,-2.4,z,b-a,5.08,.18,0x7a7065,lit);
 // The raw high span crosses a rect subdivision; a continuous slab at the
 // intended roof height remains above the arcade, not across its viewpoint.
 // Floor subdivision is supplied by the west and east vestibules.
 edges(shin1Rects,exits1,shinGroundY,true);door1(-85.92,H);door1(-9.98,-H);arcade();
 shinCeiling({box,beam,quad,cylinder,lit,light,bronze,brass});
 shinRetail({box,panel,beam,quad,texture,hang,lit,glass,light,bronze,brass});
 // Office lobby approach only; beyond the public directory a closed glazed
 // screen delineates the access-controlled zone.
 plaque(-14.8,-142.7,shinGroundY+2.65,0,5.6,'オフィスエントランス','OFFICE ENTRANCE');
 for(let i=-2;i<=2;i++){
  box(-14.8+i*1.65,shinGroundY+1.35,-142.8,.10,2.7,.13,bronze,lit);
  if(i<2)panel(-14.8+(i+.5)*1.65,shinGroundY+1.4,-142.79,1.55,2.8,0,0x98aaa7,glass)
 }
 hang(-77.6,shinCenterZ,shinGroundY+3.06,H,5.35,['丸の内仲通り 出口','Naka-dori exit'],['東京駅側・B1へ','Tokyo Station / B1'],shinGroundY+4);
 hang(-39,shinCenterZ,shinGroundY+5.02,H,5.6,['丸の内仲通り 出口','Naka-dori exit'],['東京駅側 出口','Tokyo Station exit'],shinGroundY+8.6);
 hang(-19.2,-104.5,shinGroundY+2.85,-H,4.65,['→ B1  エスカレーター','Escalators to B1'],['← B1  エスカレーター','Escalators to B1'],shinGroundY+4);
 for(const r of shinCells(shinB1Rects).cells)tile(r,shinB1Y,floorB);
 for(const r of shinCells(shinB1Rects,[shinWell]).cells)tile(r,shinB1Y+3.48,lit,0xe6dfd3,true);
 edges(shinB1Rects,exitsB,shinB1Y,false);
 // The station owns the crossing and M9 spur. Keep the same line of sight
 // from the building without adding this preview to its collision or map.
 const {westX:mx,spineX:axis}=northArcade,cz=stationDoor.z;
 const view=shinCells([[shinStationEnd,axis+4.5,cz-shinPassageHalf,cz+shinPassageHalf],
  [mx-2.1,mx+2.1,cz-15,cz],[axis-4.5,axis+4.5,cz-12,cz+12]]);
 for(const r of view.cells){
  tile(r,shinB1Y,floorB);tile(r,shinB1Y+3.34,lit,0xdddeda,true)
 }
 for(const e of view.edges){
  if(e.x===shinStationEnd&&e.yaw===H)continue;
  wall(e,-e.w/2,e.w/2,shinB1Y,3.34,false)
 }
 panel(shinStationEnd,shinB1Y+3.41,cz,stationDoor.width,.14,-H,0x747975,lit);
 for(let x=mx;x<axis;x+=5.4)box(x,shinB1Y+3.21,cz,.19,.04,3.29,0xfff9e1,light);
 slab(shinStationGate.x,axis,cz-.16,cz+.16,shinB1Y+.012,lit,0xe5b73b);
 slab(mx-.16,mx+.16,cz-15,cz-.16,shinB1Y+.012,lit,0xe5b73b);
 const southView=[-25,-21,1.14,6.3];
 tile(southView,shinB1Y,floorB);tile(southView,shinB1Y+3.48,lit,0xe6dfd3,true);
 for(const x of [-25,-21])panel(x,shinB1Y+1.74,3.77,5.26,3.48,x< -23?H:-H,white,ash,2,2);
 panel(-23,shinB1Y+1.74,6.31,4.03,3.48,PI,white,ash);
 // Confirmed B1 tenant on the east, adjacent to the entrance area on the
 // official conference map. The actual fit-out and shop width are estimates.
 const caféY=shinB1Y;
 // Individual coffee-shop recess: a real counter, menu boards, shelves,
 // tables and coffee equipment are visible through the entrance glazing.
 slab(-18.22,-13.3,-113.05,-105.95,caféY,floorB);
 slab(-18.22,-13.3,-113.05,-105.95,caféY+3.45,lit,0xd9c6a9,true);
 box(-13.3,caféY+1.73,-109.5,.17,3.46,7.1,0x6b513b,lit);
 for(const z of [-113.055,-105.945])box(-15.76,caféY+1.73,z,4.93,3.46,.14,0x9d8667,lit);
 const barX=-14.65;
 box(barX,caféY+.58,-109.65,1.10,1.16,4.15,0x5b4030,lit);
 box(barX,caféY+1.19,-109.65,1.16,.062,4.22,0x363632,lit);
 box(barX,caféY+1.48,-110.4,.62,.51,.96,0xb6b5ac,lit);
 for(let j=0;j<5;j++){
  box(-13.52,caféY+1.66,-111.6+j*.94,.27,.055,.87,0x362c28,lit);
  for(let i=0;i<4;i++)box(-13.52,caféY+1.81,-111.9+j*.94+i*.16,.15,.20,.13,i%3?0xf3e6c9:0x36614a,lit)
 }
 const menu=texture(768,256,(g,r,t)=>{r(0,0,768,256,'#302f2a');for(let j=0;j<3;j++){t(['COFFEE','ESPRESSO','TEA'][j],128+j*256,38,34,'#eee9d8',238);for(let i=0;i<5;i++){r(35+j*256,74+i*30,145,2,'#e4d9c0');r(196+j*256,74+i*30,22,2,'#e4d9c0')}}});
 panel(-13.41,caféY+2.66,-109.54,4.7,.64,-H,white,menu);
 for(const z of [-112.02,-107.4]){
  box(-16.8,caféY+.79,z,.92,.052,.84,0x9d7650,lit);
  box(-16.8,caféY+.40,z,.08,.77,.08,iron,lit);
  for(const s of S){box(-16.8+s*.76,caféY+.43,z,.45,.10,.44,0x73543c,lit);box(-16.8+s*.93,caféY+.66,z,.09,.45,.43,0x6f523d,lit)}
 }
 for(const z of [-113,-111.27,-109.52,-107.77,-106])box(-18.23,caféY+1.36,z,.10,2.73,.075,bronze,lit);
 panel(-18.24,caféY+1.37,-109.5,7.05,2.72,-H,0xb2c5b7,glass);
 box(-18.23,caféY+2.79,-109.5,.15,.11,7.1,bronze,lit);
 plaque(-18.29,-109.5,caféY+3.02,-H,6.6,'STARBUCKS COFFEE','スターバックス コーヒー','#263a31');

 // Continuous junctions extending toward neighbouring buildings are marked
 // as reconstruction boundaries, rather than navigable imaginary portals.
 plaque(-74,-164.9,shinB1Y+2.56,0,6.4,'隣接ビル方面　再現範囲外','MODEL LIMIT — north');
 plaque(-84.42,-120.5,shinB1Y+2.56,H,6.0,'大手町駅方面　再現範囲外','MODEL LIMIT — Otemachi');
 hang(shinStationGate.x-1.25,cz,shinB1Y+2.80,-H,4.1,['← M9　　JR東京駅 丸の内北口 ↑','M9 / Marunouchi North Entrance'],['新丸ビル B1','Shin-Marunouchi B1'],shinB1Y+3.48);
 hang(-23,-70.5,shinB1Y+2.8,PI,4.3,['行幸地下通路・丸ビル','Gyoko Gallery / Marubiru'],['新丸ビル B1','Shin-Marunouchi B1'],shinB1Y+3.48);
 hang(-23,-38,shinB1Y+2.8,PI,4.3,['↑　行幸地下通路','Gyoko Underground Gallery'],['↑　新丸ビル','Shin-Marunouchi Building'],shinB1Y+3.48);
 hang(-44.2,-93.5,shinB1Y+2.8,H,5.1,['B1 商業通路','Shopping Passage'],['東京駅・1Fへ','Tokyo Station / 1F'],shinB1Y+3.48);
 // B1 regular strips and baffle lights, with an open stair void.
 const {cells:bc}=shinCells(shinB1Rects,[shinWell]);
 for(const [a,b,c,d] of bc){
  if(b-a<.6||d-c<.6)continue;
  const X=(a+b)/2,Z=(c+d)/2;
  if(b-a>d-c){for(let x=a+1.1;x<b-.25;x+=3.4)box(x,shinB1Y+3.43,Z,.7,.045,Math.min(d-c-.08,1.75),0xfff8e6,light)}
  else for(let z=c+.9;z<d-.25;z+=3.4)box(X,shinB1Y+3.43,z,Math.min(b-a-.08,1.75),.045,.7,0xfff8e6,light)
 }
 // Stair treads move west-to-east uphill on both lanes; visual and walker
 // slope are tied to the same source values, including the mid-flight switch.
 const e=shinEsc,run=e.top-e.bottom,rise=shinGroundY-shinB1Y,N=30;
 for(const z of e.lanes){
  for(let i=0;i<N;i++){
   const x=e.bottom+(i+.5)*run/N,y=shinB1Y+(i+1)*rise/N;
   box(x,y-.105,z,run/N+.007,.21,1.99,0x515658,lit);
   box(x-run/N*.43,y+.005,z,.05,.018,1.97,0xd5b747,lit);
   for(let j=0;j<16;j++)box(x+.03,y+.012,z-.93+j*.125,run/N-.09,.015,.022,0x282b2c,lit)
  }
  for(const s of S){
   const zz=z+s*1.05;
   quad([e.bottom,shinB1Y-.08,zz],[e.top,shinGroundY-.08,zz],[e.top,shinGroundY+.88,zz],[e.bottom,shinB1Y+.88,zz],0x97a3a2,lit);
   beam([e.bottom-.42,shinB1Y+.89,zz],[e.bottom,shinB1Y+.89,zz],.13,iron);
   beam([e.bottom,shinB1Y+.89,zz],[e.top,shinGroundY+.89,zz],.13,iron);
   beam([e.top,shinGroundY+.89,zz],[e.top+.42,shinGroundY+.89,zz],.13,iron);
  }
 }
 for(const z of [e.z0,e.z1]){
  beam([e.bottom,shinGroundY+.96,z],[e.top,shinGroundY+.96,z],.09,bronze);
  for(let x=e.bottom;x<e.top;x+=1.9)beam([x,shinGroundY+.04,z],[x,shinGroundY+.97,z],.058,bronze);
  panel((e.bottom+e.top)/2,shinGroundY+.45,z,run,.78,0,0xb7d1ce,glass)
 }
 hang(e.top+2.4,(e.z0+e.z1)/2,shinGroundY+2.7,H,4.3,['B1　地下連絡通路','B1 Underground'],null,shinGroundY+4);
 hang(e.bottom-2.1,(e.z0+e.z1)/2,shinB1Y+2.73,-H,4.3,['1F　商業施設','1F Shopping'],null,shinB1Y+3.48);
 finish()
}
