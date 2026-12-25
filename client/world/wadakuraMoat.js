// The water line and planted banks are estimates from street-level views.
// The hotel and Garden Tower frontages keep a dry path north of z=-232.
import {wadakuraCut} from './realLayout.js';
export function wadakuraMoat(kit,surface,stone,water,tree,spray,rail){
 const {quad,box,solid,beam,panel}=kit;
 const {x,z,width,length}=wadakuraCut;
 const w=x-width/2,e=x+width/2,s=z+length;
 const white=0xffffff, bronze=0x514b42;
 quad([w,-1.11,s],[e,-1.11,s],[e,-1.11,z],[w,-1.11,z],white,water,5,1);
 solid(x,z+length/2,width,length);
 // Carry the same water around the bend, ending below the bridge deck.
 quad([-283,-1.108,-34],[e,-1.108,-34],[e,-1.108,s],[-283,-1.108,s],white,water,1.06,2.6,-.06,-2.6);
 box(x,-.52,z,width,1.58,.45,0xaeb199,stone,6.8,4);
 box(e,-.52,z+length/2,.45,1.58,length,0xaeb199,stone,6.8,4);
 box(w,-.52,z+length/2,.45,1.58,length,0xaeb199,stone,6.8,4);
 rail(w,z,e,z);rail(e,z,e,s+1);rail(w,z,w,s);
 box(e-.1,.855,s+.88,.35,1.32,.4,0x75756c);
 box(e-.1,1.524,s+.88,.41,.104,.46,0xb2b4a5);
 // Close the north face of the old rampart, leaving the east channel open.
 quad([-283,-1.21,s],[w,-1.21,s],[w,4.64,s+3],[-286,4.64,s+3],0xb1b6ac,stone,15,1);
 box(-350,4.48,s+14,128,.32,22,0x526837);
 function bush(a,b,h=1,d=2,y=.09){
  for(let j=0;j<4;j++)spray(a,y,b,d,h,.79*j,j%2?0x9cac77:0xc0c884,true)
 }
 for(let i=0;i<53;i++){
  const a=-287-i*2.41;
  bush(a,-171,2.3,5.3,4.34);
  if(i%3===0)tree(a,-166+(i%5),4.42,8+i%7,i%2===0)
 }
 // Trees on the return of the old earthwork mask the change in slope.
 for(let i=0;i<10;i++){
  const a=-290-3.5*i;
  tree(a,-173+(i%3),4.52,7+i%5,i%3===1);
  bush(a,-173.05,2.1,4.4,4.42)
 }
 for(let i=0;i<16;i++){
  const b=-171+i*2.66;
  bush(-286.6,b,1.55,3.91,4.44);
  if(i%2===0)tree(-290,b,4.4,9+i%6,true);
  tree(-297-i%4,b,4.4,11+i%5,false)
 }
 for(let i=0;i<16;i++){
  const b=-229+3.4*i;
  bush(-416,b,1.4,3.7);
  if(i%2===0){tree(-417,b,.1,9+i%6,i%3===1);solid(-417,b,.4,.4)}
 }
 // A planted apron follows the eastern edge. Leave the public footway,
 // the access to the crossing and the viewing gap clear.
 box(-242.9,.015,-182,9.36,.12,98,0x788458);
 box(-238.24,.111,-182,.22,.24,98,0xb2b1a5);
 for(const [a,b,h] of [[-241,-225,9],[-243,-216,11],[-241,-201,10],[-240,-195,7],[-242,-176,10],[-244,-164,8],[-241,-157,10],[-241,-148,11],[-242,-138,9]]){
  tree(a,b,.09,h,false);solid(a,b,.45,.45)
 }
 for(let i=0;i<45;i++){
  const a=-239.45-.4*Math.cos(i*2),b=-228+2.08*i;
  if(b> -194&&b< -178||b> -174&&b< -166||b> -214&&b< -205)continue;
  bush(a,b,.91+.41*Math.sin(i)+.29,2.69);
  solid(a,b,1.49,1.26)
 }
 for(const [a,b] of [[-245,-175.25],[-243,-177.5],[-241,-175],[-239.5,-165.6],[-244,-167.6],[-242.8,-163.4],[-241,-161.5],[-243,-160],[-240,-191.9],[-245,-196]]){
  bush(a,b,1.63,2.9);solid(a,b,1.66,1.67)
 }
 // 和田倉門外交番, Marunouchi 1-1-4. East-facing, set behind the
 // sidewalk. Model the hipped roof independently of the two flat wings.
 const k=-240.03,q=-185.61,f=k+3.56;
 const tile=surface('wadakura-brick',512,512,(g,W,H,r,R)=>{
  r(0,0,W,H,'#8f806e');
  for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
   const v=R()*14|0;
   r(64*i+32*(j%2),H*j/24,62,19.7,'rgb('+(191+v)+','+(170+v)+','+(141+v)+')')
  }
 },true);
 box(k,.105,q,8.2,.21,14.4,0x969289);
 box(k,1.97,q,7.12,3.54,13.7,white,tile,2,2);
 solid(k,q,7.14,13.74);
 box(k,3.78,q,7.24,.11,13.82,bronze);
 const roof=0x656462;
 for(const side of [-1,1]){
  const A=[k+side*3.99,3.95,q+side*4.43],B=[k+side*3.99,3.95,q-side*4.43];
  const C=[k,5.28,q-side*.78],D=[k,5.28,q+side*.78];
  quad(A,B,C,D,roof);quad(B,[k-side*3.99,3.95,q-side*4.43],C,C,roof);
  for(const p of [A,B])beam(p,p===A?D:C,.095,bronze);
  for(let i=0;i<8;i++){
   const t=i/8,at=(a,b)=>a.map((v,j)=>v+(b[j]-v)*t);
   beam(at(A,D),at(B,C),.049,bronze);
   beam(at(B,C),at([k-side*3.99,3.95,q-side*4.43],C),.049,bronze)
  }
 }
 box(k,3.88,q,7.99,.17,8.89,bronze);
 const frame=0x393732;
 function windowAt(center,W,Y,H){
  box(f+.03,Y,q+center,.09,H+.12,W+.13,frame);
  box(f+.087,Y,q+center,.05,H,W,0x3b5459);
  box(f+.129,Y+.29*H,q+center,.018,H*.39,W,0x657976);
  box(f+.146,Y-H/2,q+center,.23,.076,W+.22,0x908779);
  box(f+.15,Y,q+center,.075,H,.057,frame)
 }
 windowAt(-4.79,1.44,1.91,1.44);windowAt(5.15,1.67,1.91,1.44);
 windowAt(.25,4.53,1.79,1.78);windowAt(-1.44,1.11,1.45,2.47);
 // Entry frame, a side door, notice board and the short wing windows.
 for(const t of [-2.066,-.795])box(f+.186,1.46,q+t,.08,2.59,.09,frame);
 box(f+.23,1.27,q-1.05,.069,.43,.042,0xbab7ac);
 box(f+.193,.225,q-1.44,.54,.062,1.36,0x837c70);
 box(f+.08,1.44,q+2.97,.18,2.44,.86,0x897860);
 box(f+.186,1.94,q+2.97,.051,.54,.5,frame);
 box(f+.262,1.16,q+2.7,.11,.065,.12,0xc4bdab);
 box(f+.07,1.86,q-3.43,.18,1.25,1.07,0x5c554a);
 box(f+.17,1.86,q-3.43,.03,1.13,.91,0xe1d9be);
 for(let j=0;j<6;j++)box(f+.19,2.26-j*.11,q-3.43,.01,.041,.75,j===0?0x9c3338:0x637481);
 for(const side of [-1,1]){
  box(k+.94,1.84,q+side*6.87,2.31,1.31,.13,frame);
  box(k+.94,1.84,q+side*6.951,2.2,1.19,.052,0x546769);
  for(let j=-2;j<=2;j++)box(k+.94+j*.34,1.84,q+side*6.99,.043,1.27,.04,frame)
 }
 box(f+.17,.56,q-1.44,.077,.64,1.09,0x294961);
 box(f+.45,2.89,q,.98,.162,5.3,0x245f55);
 box(f+.15,3.14,q,.16,.31,5.2,0x604c34);
 const label=surface('wadakura-koban',1024,68,(g,W,H,r)=>{
  r(0,0,W,H,'#79241c');g.fillStyle='#fff6cd';g.textAlign='center';
  g.font='bold 48px sans-serif';g.fillText('丸の内警察署　和田倉門外交番　 KOBAN',W/2,53)
 });
 panel(f+.24,3.14,q,5.16,.304,Math.PI/2,white,label);
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5;
  beam([f+.12,3.54,q],[f+.12,3.54+.185*Math.cos(a),q+.185*Math.sin(a)],.069,0xd9aa46)
 }
 for(const t of [-3.6,-1.89,1.93,3.65]){
  box(-235.45,.55,q+t,.16,.86,.16,0x333634);
  box(-235.45,.84,q+t,.17,.061,.17,0xe7b948);
  solid(-235.45,q+t,.17,.17)
 }
}
