// November 2026 reference looking across the street from the Industrial Club.
// In street metres, +Z goes INTO the portico. The inset is six model
// units (11.64 m) in marunouchi.js. This is a facade, not a garage simulator.
import {facadeTools,surface,masonry} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
import {frontage} from './frontage.js';
const {sin,cos,PI}=Math;
const bronze=0x635a50,trim=0x968979,black=0x252521,white=0xffffff;
function paving(){
 return surface('shin-portico-stone',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#746f6b');
  for(let i=0;i<14;i++)for(let j=0;j<7;j++){
   const a=i*w/14,b=j*h/7,v=143+Math.round(15*R());
   r(a+1,b+1,w/14-1,h/7-1,'rgb('+v+','+(v-1)+','+(v-4)+')');
   r(a+1,b+1,w/14-1,1,'#ccc8c1')
  }
  for(let k=0;k<7000;k++)r(R()*w,R()*h,1+R(),1,k%2?'#f0ecef21':'#1510191a')
 },true)
}
function glazing(){
 return surface('shin-portico-glass',1024,512,(g,w,h,r,R)=>{
  const grad=g.createLinearGradient(0,0,117,512);
  ['#1f312f','#354c49','#739184','#303f40','#273837','#495553'].forEach((c,i)=>grad.addColorStop(i/5,c));
  r(0,0,w,h,grad);
  for(let i=0;i<8;i++){
   const x=i*128;
   r(x,10,2,h,'#171d1d9c');r(x+15,143,35,h,'#121b1c39');
   for(let j=0;j<4;j++)r(x+46,105+20*j,33,2,'#faf4cda6');
   r(x,385,45,35,'#a593784d');r(x,421,79,4,'#152125');r(x,425,5,15,'#152125')
  }
  for(let j=0;j<7;j++){
   const x=R()*w,y=70+R()*250;
   for(let i=0;i<430;i++){
    const a=R()*6.28,b=R()**.7;
    r(x+111*cos(a)*b,y+141*sin(a)*b,5+R()*12,4+6*R(),['#233a3073','#7390644f','#c2cbad31'][i%3])
   }
  }
  for(let i=0;i<12;i++)r(112*R()*i,0,6+R()*26,512,'#bcd6d411');
  r(0,470,w,42,'#242826a6');r(0,387,w,3,'#f7f3e4aa')
 })
}
function parkingMark(){
 return surface('shin-garage-marker',256,384,(g,w,h,r)=>{
  r(0,0,w,h,'#393b38');r(0,0,w,239,'#ad2330');
  g.textAlign='center';g.fillStyle='white';g.font='bold 200px Arial,sans-serif';g.fillText('P',128,183);
  g.font='bold 26px sans-serif';g.fillText('PARK-IN',128,222);
  g.font='bold 48px sans-serif';g.fillText('新丸ビル',128,305);
  g.font='bold 26px sans-serif';g.fillText('丸の内パークイン',128,355,240)
 })
}
export const northPaving=(x,z)=>x>=-85.28&&x<=-10.38&&z>=-173.06&&z<=-156.13;
export function shinNorth(scene,block){
 const tools=facadeTools(scene,block,'新丸ビル 北側ピロティ',0,-168,0);
 const {box,panel,quad,beam,solid,finish}=tools;
 const {lathe}=frontage(tools,surface);
 const stone=masonry(false),glassDoor=glazing(),plants=leaves(surface),shade=shadows(surface);
 corner(tools,glassDoor);
 const floor=(x,z,y,w,d,c,m,u=1,v=1)=>quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,m,u,v);
 const wall=(x,z,w,d,h,c,m)=>{
  box(x,h/2,z,w,h,d,c,m,5.1,6.4);solid(x,z,w,d)
 };
 const post=(x,z,w,d)=>{
  wall(x,z,w,d,8.29,bronze);
  box(x,.29,z,w+.1,.46,d+.1,black);
  for(const s of [-1,1]){
   box(x+s*(w/2-.058),4.17,z-d/2-.042,.054,8.12,.14,trim);
   box(x+w/2+.04,4.17,z+s*(d/2-.058),.113,8.12,.047,trim)
  }
  for(const y of [3.93,7.72])box(x,y,z,w+.113,.042,d+.1,0x443e38)
 };
 box(-47.83,.07,3.405,74.9,.164,16.93,0x8c8378);
 floor(-47.83,3.405,.1565,74.9,16.93,white,paving(),19,4.3);
 // Exposed underside of the corner. The square opening to Daimyo-koji
 // remains traversable, including the strip behind the outer columns.
 box(-47.82,8.17,5.42,74.7,.18,11.88,0x999181);
 for(let i=0;i<21;i++)box(-10.64-i*3.72,8.071,5.45,.034,.024,11.82,0x4d4942);
 for(const z of [1,4.5,8]){
  box(-47.83,8.071,z,74.71,.023,.026,0x4f4a41);
  for(let i=0;i<7;i++){
   box(-13.5-i*3.07,8.03,z+.73,.229,.08,.228,black);
   box(-13.5-i*3.07,7.983,z+.73,.134,.022,.134,0xffefc0)
  }
 }
 function doors(x,z,width,n,depth){
  wall(x,z+depth/2,width,depth,8.22,0x353936);
  panel(x,4.09,z-.011,width,7.88,PI,white,glassDoor,n/6,1);
  for(let j=0;j<=n;j++){
   const u=x-width/2+j*width/n;
   box(u,4.12,z-.09,.126,8.05,.165,black);
   box(u+.038,4.12,z-.19,.023,8.05,.043,trim);
   if(j%3===1)for(const sign of [-1,1])box(u+sign*.13,1.41,z-.202,.036,1.47,.088,0xbab3a6)
  }
  for(const y of [.25,3.17,5.82,7.96])box(x,y,z-.095,width,.119,.157,bronze)
 }
 doors(-22.26,10.13,22.68,12,1.68);
 doors(-66.93,1.4,34.65,18,10.4);
 for(const [x,z] of [[-13.9,.3],[-23.8,1.72],[-33.69,1.72],[-13.9,8.79],[-22.7,8.79],[-33.69,8.79],
  [-53.62,.22],[-60.25,.22],[-66.89,.22],[-73.52,.22],[-80.16,.22]])post(x,z,1.05,1.38);
 // The low retaining wall turns into the ribbed bronze service core.
 wall(-33.43,7.55,1.64,8.53,8.27,0x8f8777,stone);
 box(-33.43,5.57,3.73,1.72,4.61,1.04,0x493f31);
 for(let i=0;i<45;i++)box(-33.43,3.4+i*.1,3.17,1.71,.043,.113,0x988461);
 // Garage mouth is a real deep recess with side walls and a ceiling.
 // Stop at the pedestrian boundary. No fictitious connection to B1.
 const gx=-38.32;
 wall(-33.92,6.55,1.08,9.92,4.23,0x737066,stone);
 wall(-46.82,6.55,8.44,9.92,4.23,0x252827);
 for(let j=0;j<5;j++){
  const z=2.57+j*1.88;
  for(const [x,n] of [[-34.475,-1],[-42.588,1]]){
   const c=[0x625d53,0x514d43,0x443f3a,0x302e29,0x201f1d][j];
   box(x,1.93,z,.038,3.46,1.871,c,stone,8.1,8.1);
   box(x+n*.03,.54,z,.054,.12,1.88,0x837564);
   if(j<4)box(x+n*.06,2.78,z,.07,.081,.53,0xe7d6ae)
  }
 }
 box(-42.22,6.13,6.45,17.71,4.19,10.19,0xb6aa97,stone,13.6,12.8);
 for(let j=0;j<6;j++)box(-34.17-3.31*j,6.15,1.345,.024,4.12,.032,0x847f78);
 box(gx,3.87,6.29,8.14,.4,10.11,0x393933);
 box(gx,2,10.86,8.32,4,.56,0x131616);
 floor(gx,5.49,.164,8.07,11,0x3b3a35);
 for(let j=0;j<6;j++){
  const z=.21+1.93*j;
  for(const t of [-1,1]){
   if(j)box(gx+t*3.89,.31,z+.48,.23,.36,1.96,0x807967);
   if(!j)continue;
   box(gx+t*2.94,3.629,z,.36,.137,.14,0x231f1a);
   box(gx+t*2.94,3.554,z,.28,.021,.085,0xeee1b7)
  }
  floor(gx,z,.172,.083,1.22,0xaaa498)
 }
 box(gx,3.57,1.93,8.35,.436,.38,0x742636);
 panel(gx,3.57,1.722,7.65,.38,PI,white,surface('shin-garage-lintel',1536,80,(g,w,h,r)=>{
  r(0,0,w,h,'#712733');g.textAlign='center';g.fillStyle='#f8ede8';g.font='bold 49px sans-serif';
  g.fillText('↓　丸の内パークイン　　新丸ビル　　　　　　　P A R K I N G',768,58,1450)
 }));
 // The red lintel and parking marker are set inside the canopy.
 solid(gx,1.62,8.2,.26);
 for(let j=0;j<3;j++)floor(gx,1.5+j*.066,.175,8.07,.035,0x171b1b);
 box(-43.685,7.31,.59,1.02,.21,1.98,bronze);
 for(const x of [-34.76,-41.99]){
  lathe(x,1.69,[[.17,.135],[.34,.125,0xd55936],[.45,.116,white],[.75,.104,0xd55936]],10)
 }
 box(-42.49,1.72,.43,.115,3.28,.133,0x353739);
 box(-42.49,2.64,.42,1.01,1.493,.184,0x4c4740);
 panel(-42.49,2.64,.321,.97,1.451,PI,white,parkingMark());solid(-42.49,.43,.27,.32);
 // Strip planting on a louvred frame, with space between the rails.
 for(let k=0;k<7;k++){
  const y=.42+.489*k;
  box(-46.96,y,1.22,7.97,.21,.705,0x363e3a);
  box(-46.96,y+.086,.857,8.03,.057,.084,0x888982);
  for(let i=0;i<23;i++)panel(-50.79+.349*i,y+.346,.944,.61,.627,PI, [0x91ab69,0xb2c486,0x849872][(i+2*k)%3],plants,.49,.49,.003,.504)
 }
 solid(-46.96,1.21,8.03,.79);
 for(const x of [-51,-47,-42.93])box(x,1.97,.935,.147,3.71,.24,0x978a73);
 // The drive stops at the public footway.
 floor(gx,-1.5,.162,8.08,3,0x827e78);
 for(let i=0;i<9;i++)floor(gx-3.43+i*.86,-2.145,.168,.382,1.76,0xd6d0b8);
 // Preserve the bronze bay spacing of the podium. Shade fins outside the
 // glass, perforated screens above the service side, and return edges.
 for(let i=0;i<10;i++){
  const x=-47+(i-4.5)*6.6304;
  for(let level=0;level<4;level++){
   const y=11.384+5.617*level;
   box(x,y-2.18,-.675,5.88,.108,1.27,bronze);
   for(let j=0;j<7;j++)box(x-2.82+.94*j,y-2.176,-1.247,.034,.208,.09,trim);
   for(const t of [-1,1]){
    box(x+2.82*t,y,-.72,.108,4.45,1.054,0xa39c8e);
    box(x+1.08*t,y,-.521,.071,4.48,.725,0x9e9688)
   }
   if(i===6||i===0||i===4){
    box(x,y,-.242,5.45,4.23,.127,0x393932);
    for(let l=0;l<25;l++)box(x,y-2.03+l*.169,-.39,5.44,.073,.236,0x847b6e)
   }
  }
 }
 // The back-lit trees use several separate limbs and crowns. Keep the
 // hedge out of the continuous east-west path along the north kerb.
 function tree(x,z,h,s,k){
  floor(x,z,.187,4.8*s,3.74*s,white,shade);
  const bark=k?0x635242:0xa88866;
  if(!k){
   const plane=surface('shin-plane-bark',160,512,(g,w,h,r,R)=>{
    r(0,0,w,h,'#a69176');
    for(let i=0;i<1600;i++){
     const a=R()*w,b=R()*h;
     g.beginPath();g.ellipse(a,b,.8+R()*6,5+R()*32,R()*.14-.07,0,2*PI);
     g.fillStyle=['#ebd5b42b','#5039292d','#ab9e7e45','#d6c6a446'][i%4];g.fill()
    }
   },true);
   lathe(x,z,[[.15,.184],[.52,.134],[1.87,.108],[2.71,.113],[3.56,.082],[4.96,.051]],10,plane)
  }
  for(let i=0;i<9;i++){
   const a=i*2.4+.32*k,u=cos(a)*s,v=sin(a)*s;
   const y=h*(.52+i*.041),p=[x+u*1.29,y,z+v*1.18];
   const b=[x+(k?.38:0)*u,k?h*(.1+i*.012):2.73+i*.233,z+(k?.37:0)*v];
   if(k)beam([x+u*.08,.21,z+v*.08],b,.092,bark);
   beam(b,[x+u*.77,y-.84,z+v*.66],.082,bark);
   beam([x+u*.77,y-.84,z+v*.66],p,.071,bark);
   for(let j=0;j<4;j++){
    const r=a+2.06*j,xc=p[0]+.525*cos(r),zc=p[2]+.52*sin(r),w=s*1.09;
    beam(p,[xc,y+.53,zc],.033,bark);
    panel(xc,y+.53+j*.087,zc,w*2.03,s*2.14,r,[0xb6c9a6,0x93ae91,0xa9c685,0xc6d4b2][(j+i)%4],plants,.493,.493,.503,.003)
   }
  }
  solid(x,z,.38,.38)
 }
 function bed(x,z,w,d){
  box(x,.253,z,w,.22,d,0x6f675c);
  box(x,.364,z,w-.18,.045,d-.16,0x473c30);
  for(let j=0;j<w*3;j++){
   const u=x-w/2+.23+j*.331;
   for(const t of [-1,1])panel(u,.539,z+t*(d/2-.1),1.02,.795,PI+.24*sin(j*3.7),j%3?0xb3b487:0x85a678,plants,.49,.49,.003,.504)
  }
  for(let i=0;i<Math.round(3*w);i++)
   panel(x-w/2+.21+i*.33,.56,z,.88,.781,PI/2+.28*cos(i),0xb5bf9d,plants,.49,.49,.003,.504);
  solid(x,z,w,d)
 }
 bed(-29.04,1.22,7.72,1.69);tree(-26.37,1.21,6.85,1.15,1);
 bed(-29.04,3.12,7.72,1.12);
 box(-29.04,.489,2.36,7.7,.64,.64,0xa79985,stone,3.1,3.2);solid(-29.04,2.36,7.7,.64);
 tree(-31.55,3.17,4.55,.83,2);
 bed(-49.32,.15,4.73,1.16);tree(-49.7,.14,6.64,1.07,3);
 bed(-31.37,-1.85,4.44,.91);tree(-32.03,-1.85,9.28,1.26,0);
 // Rectangular lantern just outside the bamboo edging.
 const lx=-28.87,lz=-1.86;
 lathe(lx,lz,[[.15,.109],[.41,.098,black],[.48,.069,bronze],[4.54,.056,0x524d47]],10);
 box(lx,4.62,lz-.14,.443,.109,.654,0x353837);
 box(lx,4.559,lz-.19,.382,.023,.479,0xe2e3d9);
 beam([lx,3.33,lz],[lx-.51,3.86,lz],.051,black);solid(lx,lz,.178,.178);
 for(const x of [-33.43,-32.42,-31.41,-30.4,-29.39])box(x,.392,-2.368,.048,.599,.043,0xaf9268);
 for(const y of [.4,.618])box(-31.39,y,-2.38,4.19,.044,.042,0xbd9e6b);
 finish()
}

// Street photograph, station side. The corner is swept around a common
// radius for the glazing, railings, soffit seams and the vent below it.
// Dimensions interpolate between the existing bronze frame and the photo.
function corner(tools,glassDoor){
 const {quad,beam,box,panel}=tools,{lathe,opal}=frontage(tools,surface);
 const dark=0x393638,edge=0x998f83,frame=0x50494a,steel=0xb4b7ae;
 const sky=surface('shin-arc-reflection',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,88,h);
  ['#203443','#516e89','#98b6d0','#bad4de','#738e94','#2c444d'].forEach((c,i)=>t.addColorStop(i/5,c));
  r(0,0,w,h,t);
  for(let k=0;k<8;k++){
   const x=96*k;
   r(x,0,96,h,k%3?'#c0d6dd31':'#1723362b');
   if(k===2||k===6){
    r(x,0,96,h,'#abb7afae');
    for(let j=0;j<80;j++)r(x,j*6,96,2,'#f7e8c840')
   }
   for(const y of [79,179,238,278])if(R()>.35)r(x+9,y,78,4,'#fffce9b1');
   r(x,0,3,h,'#152934');r(x+4,0,2,h,'#d7dedb')
  }
  r(0,0,w,63,'#17273555');r(0,446,w,45,'#2d3d4466')
 });
 const ribs=surface('shin-arc-ribs',256,256,(g,w,h,r)=>{
  r(0,0,w,h,'#0f1517');
  for(let k=0;k<16;k++){
   r(16*k,0,8,h,'#2d3232');r(16*k,0,2,h,'#4e504a')
  }
  r(0,0,w,2,'#161819')
 });
 const grille=surface('shin-arc-grille',256,128,(g,w,h,r)=>{
  for(let k=0;k<12;k++){
   r(k*w/12,0,6,h,'#586269');r(k*w/12,0,2,h,'#b3bdb9')
  }
  for(const y of [0,60,122])r(0,y,w,6,'#485558')
 });
 grille.alphaTest=.45;
 function light(x,z,y){
  lathe(x,z,[[y-.041,0],[y-.041,.127,white,opal],[y-.033,.145,0x837d6b],[y-.029,.178,0x292925],[y+.019,.178,0x383938]],12)
 }
 // Use the real underside (including its radial seams) for nearby views.
 // Tangent direction follows the building clockwise from the north face.
 const R=7.63,turn=R*PI/2;
 function point(u,y,d=0){
  const s=Math.min(turn,Math.max(0,u)),a=s/R;
  return [-15.23+(R+d)*sin(a)+Math.min(u,0),y,4.56-(R+d)*cos(a)+Math.max(0,u-turn)]
 }
 const steps=[...Array.from({length:8},(_,i)=>(i-8)*1.646),...Array.from({length:13},(_,i)=>i*turn/12),
  ...Array.from({length:15},(_,i)=>turn+(i+1)*1.786)];
 for(let k=1;k<steps.length;k++){
  const a=steps[k-1],b=steps[k],u=(a+b)/2;
  const A=(y,d)=>point(a,y,d),B=(y,d)=>point(b,y,d);
  const front=(y,Y,d,c,m)=>quad(B(y,d),A(y,d),A(Y,d),B(Y,d),c,m,.25,1,k*.25);
  const band=(y,d,w,c)=>beam(A(y,d),B(y,d),w,c);
  const under=(y,d,e,c,m)=>quad(A(y,d),B(y,d),B(y,e),A(y,e),c,m);
  // An outer folded hem, a dark louvre and an inset row of circular lamps.
  front(7.86,8.36,-.196,0x202426);
  for(let l=0;l<7;l++)band(7.889+l*.067,-.158,.033,0x5b5b50);
  under(8.34,.104,-.207,0x4c4643);
  front(8.335,9.221,.093,frame);
  for(const y of [7.859,8.338,8.682,9.207])band(y,y<8?-.137:.14,.067,edge);
  beam(A(8.337,.148),A(9.239,.148),.044,black);
  under(7.841,-.146,-4.15,0x82857e);
  beam(A(7.835,-.149),A(7.835,-4.12),.012,0x383a39);
  for(const d of [-1.3,-2.59,-3.85])band(7.833,d,.011,0x3c403f);
  if(k%2){
   const [x,,z]=point(u,0,-1.305);light(x,z,7.829)
  }
  for(let l=0;l<4;l++){
   const y=9.22+5.515*l;
   front(y,y+4.57,0,l===0?white:0xd6e3e8,sky);
   front(y+4.57,y+5.515,.023,frame);
   band(y+4.69,.09,.059,edge);
   band(y+5.358,.061,.078,black);
   // Projected slatted walkways and bronze uprights in front of blue glass.
   under(y+.087,.793,.026,white,grille);
   band(y+.089,.797,.072,dark);band(y+.135,.792,.028,steel);
   beam(A(y+.089,.791),A(y+.089,.02),.082,frame);
   beam(A(y+.058,.072),A(y+4.63,.072),.091,0x565d5e);
   beam(A(y+.11,.133),A(y+4.591,.133),.024,steel);
   if(k%3===1){
    beam(A(y+.091,.772),A(y+4.621,.772),.046,0x758485);
    for(let p=1;p<=4;p++)beam(A(y+p*.92,.062),A(y+p*.92,.776),.039,0x747c79)
   }
  }
  under(31.31,.549,-2.72,frame);front(31.252,31.544,.46,dark);band(31.521,.491,.045,edge)
 }
 roofTerrace(tools,point,steps,R,glassDoor);
 // End returns against the original rectangular podium.
 for(const u of [steps[0],steps.at(-1)]){
  const p=(y,d)=>point(u,y,d),d=-3.947;
  const q=[p(7.841,d),p(7.841,.123),p(31.46,.123),p(31.46,d)];
  quad(...q,frame);quad(...q.reverse(),frame)
 }
 // Lower inner ceiling in shadow. Retain the route behind the piers.
 quad([-34,7.93,.74],[-11.485,7.93,.74],[-11.485,7.93,10.22],[-34,7.93,10.22],white,ribs,7,2);
 for(const x of [-15.42,-18.81,-22.2,-25.59,-28.98,-32.37])
  for(const z of [3.92,7.71])light(x,z,7.92);
 // Align mullions to the older 4.48-unit module, including the return of
 // each folded bronze cover. All ground-level additions are inside the lot.
 box(-11.099,4.007,10.754,.325,7.815,.934,0x343639);
 for(const z of [13.735,22.426,31.117]){
  const h=30.84,x=-10.95;
  box(x,h*.5,z,1.173,h,1.015,frame);
  box(-10.32,h*.5,z,.184,h,.822,0x554f4d);
  for(const s of [-1,1]){
   box(-10.209,h*.5,z+s*.481,.269,h,.058,edge);
   box(-10.849,h*.5,z+s*.529,.992,h,.05,dark)
  }
  for(const y of [.366,3.91,4.73,7.82])box(-10.94,y,z,1.697,.053,1.121,0x766d65);
  box(-9.68,7.747,z,4.068,.237,1.167,dark);
  box(-9.68,7.614,z,4.092,.052,1.196,edge);
  for(const t of [-1,1])box(-8.911,7.345,z+t*.484,2.665,.512,.059,frame);
  box(-9.02,19.42,z,3.122,23.409,1.132,dark);
  box(-7.41,19.42,z,.17,23.409,.887,frame);
  for(const s of [-1,1])box(-7.347,19.42,z+s*.559,.32,23.409,.052,edge);
  for(let k=0;k<5;k++)box(-7.439,8.48+5.515*k,z,.451,.07,1.151,trim)
 }
 panel(-10.831,4.074,12.21,3.051,7.85,PI/2,0xa1b8ce,glassDoor,.24,1,.47);
 for(let k=0;k<2;k++){
  const z=18.081+k*8.691;
  panel(-10.831,4.074,z,8.691,7.85,PI/2,k?0x9eb3d0:0xa2b6be,glassDoor,.5,1,.5*k);
  for(let j=-2;j<=2;j++){
   box(-10.765,4.044,z+j*1.721,.135,7.784,.071,0x2f3c42);
   box(-10.689,4.044,z+j*1.721,.032,7.784,.034,0x7a8d8c)
  }
 }
 // Frameless canopy with projecting rods over the central east bay.
 const glass=surface('shin-arc-awning',128,128,(g,w,h,r)=>{
  r(0,0,w,h,'#afd2d7');r(0,0,w,6,'#648690');r(0,0,3,h,'#ffffff')
 });
 glass.transparent=true;glass.opacity=.57;glass.depthWrite=false;
 for(let i=0;i<6;i++){
  const z=23.201+i*1.193;
  box(-9.264,4.886,z,3.02,.029,1.173,white,glass);
  if(i%2===0){
   box(-9.264,4.791,z-.55,3.052,.133,.09,steel);
   beam([-10.751,6.086,z-.55],[-8.004,4.872,z-.55],.043,steel)
  }
 }
 box(-7.75,4.886,26.186,.073,.09,7.183,steel);
 // The station-side photograph shows a pair of small Japanese flags.
 const flag=surface('shin-arc-flag',128,192,(g,w,h,r)=>{
  r(0,0,w,h,'#f4f3ec');g.fillStyle='#ad1b3b';
  g.beginPath();g.arc(64,96,38,0,PI*2);g.fill()
 });
 for(const z of [22.888,29.68]){
  beam([-10.653,4.69,z],[-8.654,4.127,z],.047,steel);
  for(let k=0;k<6;k++){
   const b=i=>[-8.659-i*.189,4.109+.053*i,z+.069*sin(1.18*i)];
   const t=i=>[-8.908-i*.15,2.41+.048*i,z+.117*sin(1.38*i)];
   quad(t(k),t(k+1),b(k+1),b(k),k%3===0?0xd9d7d4:white,flag,1/6,1,k/6);
   quad(t(k+1),t(k),b(k),b(k+1),k%3===0?0xd9d7d4:white,flag,-1/6,1,(k+1)/6)
  }
 }
}

// Shin-Maru 7F, not the 5F terrace across Gyoko-dori.
// https://www.marunouchi.com/pickup/topics/6506/
// https://tpod.design/works/commercial-facility/2430/
// Interpretive seat layout. These are exterior views, not new ground obstacles.
function roofTerrace(tools,point,steps,R,windows){
 const {box,quad,beam,panel}=tools,{lathe,opal}=frontage(tools,surface);
 const y=31.55,rim=0x494442,oak=0x9c6843,steel=0x878b88;
 const leaf=leaves(surface),shade=shadows(surface);
 const stone=surface('shin-house-deck',512,512,(g,w,h,r,R)=>{
  for(let j=0;j<6;j++)for(let k=0;k<6;k++){
   const x=k*w/6,z=j*h/6,c=138+Math.floor(29*R());
   r(x,z,86,86,'#6b665f');r(x+1,z+1,84,84,'rgb('+(c+12)+','+c+','+(c-10)+')')
  }
  for(let k=0;k<9500;k++)r(w*R(),h*R(),2,2,k%2?'#fff7db0f':'#21170a13')
 },true);
 const guard=surface('shin-house-glass',64,128,(g,w,h,r)=>{
  r(0,0,w,h,'#91b3bf');r(0,91,w,3,'#dde7e6')
 });
 guard.transparent=true;guard.opacity=.31;guard.depthWrite=false;
 const ground=(x,z,w,d,h,c,m,u=1,v=1)=>quad([x-w/2,h,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2],[x-w/2,h,z-d/2],c,m,u,v);
 box(-47.58,y-.22,48.463,74.69,.421,98.36,rim);
 ground(-47.58,48.463,74.69,98.36,y,white,stone,20,26);
 // A continuous return where the curved projection joins the straight roof.
 const rimPath=steps.map(u=>({p:point(u,y,.448),u}));
 for(let k=0;k<=32;k++){
  const z=33.46+2*k;
  rimPath.push({p:[-10.135,y,z],u:null})
 }
 for(let k=1;k<rimPath.length;k++){
  const a=rimPath[k-1],b=rimPath[k];
  const A=(d,h)=>a.u==null?[a.p[0]+d,y+h,a.p[2]]:point(a.u,y+h,.448+d);
  const B=(d,h)=>b.u==null?[b.p[0]+d,y+h,b.p[2]]:point(b.u,y+h,.448+d);
  const w=Math.hypot(a.p[0]-b.p[0],a.p[2]-b.p[2]);
  // Straight deck tiles follow the edge. At the radius use concentric
  // paving courses to avoid stretching a rectangular texture into a fan.
  if(a.u>=0&&b.u!=null&&b.u<=R*PI/2){
   for(let i=0;i<12;i++){
    const d=i*(-R-.448)/12,e=(i+1)*(-R-.448)/12;
    quad(A(d,.018),A(e,.018),B(e,.018),B(d,.018),[0xb7aaa0,0xaba297,0xb4a99c,0xc2b7a9][(i+3*k)%4]);
    beam(A(d,.02),B(d,.02),.008,0x706963)
   }
   beam(A(0,.02),A(-R-.448,.02),.008,0x706963)
  }else{
   const da=a.u==null?-5.1:-R-.448,db=b.u==null?-5.1:-R-.448;
   quad(A(0,.018),A(da,.018),B(db,.018),B(0,.018),white,stone,-da/4,w/4)
  }
  quad(B(.012,-.316),A(.012,-.316),A(.012,.068),B(.012,.068),rim);
  quad(A(-.16,.119),B(-.16,.119),B(-.16,1.11),A(-.16,1.11),white,guard);
  quad(B(-.16,.119),A(-.16,.119),A(-.16,1.11),B(-.16,1.11),white,guard);
  beam(A(-.16,0),A(-.16,1.16),.071,rim);
  for(const h of [.095,1.148])beam(A(-.16,h),B(-.16,h),.085,rim);
  beam(A(-.16,1.186),B(-.16,1.186),.049,steel);
  // Outer ring, open outriggers and solid canopy set back from its tip.
  beam(A(1.118,3.749),B(1.118,3.749),.178,rim);
  beam(A(1.118,3.736),A(-1.988,3.736),.143,rim);
  beam(A(.118,3.693),B(.118,3.693),.222,0x403d3c);
  quad(A(.117,3.71),B(.117,3.71),B(-4.53,3.71),A(-4.53,3.71),0x706b5e);
  quad(A(-4.53,3.81),B(-4.53,3.81),B(.117,3.81),A(.117,3.81),rim);
  if(k%4===1)beam(A(-.419,0),A(-.419,3.763),.174,rim)
 }
 // Set the glazed restaurant wall back behind a clear strip of paving.
 box(-16.715,y+1.996,48.2,.38,4.151,89.55,0x37393b);
 panel(-16.499,y+1.937,48.2,89.5,3.886,PI/2,0xc5c6bd,windows,7.3);
 for(let k=0;k<=44;k++){
  const z=3.5+2.029*k;
  box(-16.455,y+1.935,z,.157,3.87,.09,rim);
  if(k%3===0)box(-16.315,y+2.58,z,.115,.486,.106,white,opal)
 }
 box(-15.746,y+3.855,48.2,3.813,.3,89.6,rim);
 function tree(x,z,h,k){
  const base=y+.48;
  beam([x,base,z],[x+.032,base+h*.85,z],.074,0x605341);
  lathe(x-.268,z+.165,[[base+.165,.097],[base+.207,.083,black],[base+.208,0,white,opal]],10);
  for(let j=0;j<7;j++){
   const a=j*2.4+k,X=x+.386*sin(a),Z=z+.39*cos(a),Y=base+h*(.499+.069*j);
   beam([x,base+.5+j*.108,z],[X,Y,Z],.041,0x675643);
   for(let t=0;t<2;t++)panel(X,Y+.17,Z,1.123,1.612,a+t*1.571,(j+k)%3?0xb6c99c:0xe4dd93,leaf,.49,.49,.504,.005)
  }
 }
 function chair(x,z,a){
  const at=(u,h,d)=>[x+u*cos(a)+d*sin(a),y+h,z-u*sin(a)+d*cos(a)];
  for(const s of [-1,1])for(const t of [-1,1])beam(at(.219*s,.02,.208*t),at(.168*s,.482,.157*t),.035,black);
  quad(at(-.237,.479,.233),at(.237,.479,.233),at(.237,.479,-.233),at(-.237,.479,-.233),0x50423b);
  for(let j=-3;j<=3;j++){
   const u=j*.078,d=.252-.77*u*u;
   beam(at(u,.464,d),at(u*1.09,.862,d+.07),.035,0x322f2b);
   if(j<3)beam(at(u*1.09,.862,d+.07),at((u+.078)*1.09,.862,.322-.77*(u+.078)**2),.043,black)
  }
 }
 function cafe(x,z,k){
  ground(x,z,2.177,2.315,y+.034,white,shade);
  const radius=k%3?.495:.579;
  lathe(x,z,[[y+.019,.321],[y+.056,.321,black],[y+.083,.059,rim],[y+.711,.054,rim],
   [y+.713,radius,black],[y+.767,radius,0x695946],[y+.768,0,k%2?0xe1d8c6:oak]],20);
  for(const s of [-1,1])chair(x,z+.871*s,s===1?0:PI)
 }
 for(let j=0;j<7;j++){
  const z=8.51+j*8.882,x=j<3?-8.65:-11.36;
  box(x,y+.32,z,.951,.604,3.859,0x674936);
  box(x,y+.631,z,.886,.036,3.789,0x413027);
  for(let l=-4;l<=4;l++)panel(x,y+.83,z+l*.397,.908,.768,l*2.4,0xc9dd9c,leaf,.49,.49,.005,.505);
  tree(x,z,2.06+.319*sin(j),j);
  cafe(x-2.065,z-1.262,j);cafe(x-2.065,z+1.262,j+1);
  for(let l=-5;l<5;l++){
   const at=(i,h,d)=>[x-.817-.009*i*i+d,y+h,z+i*.37];
   const face=(h,hh,d,dd,c,m)=>quad(at(l,h,d),at(l,hh,dd),at(l+1,hh,dd),at(l+1,h,d),c,m);
   face(.412,.027,-.227,-.227,0x49332a);
   face(.387,.361,-.232,-.232,white,opal);
   face(.51,.406,-.32,-.32,0x74472a);
   for(let j=0;j<5;j++)face(.51,.51,-.195+j*.125,-.32+j*.125,j%2?0x9d6d44:oak);
   face(.824,.51,.234,.222,0x815034);
   face(.824,.824,.305,.234,oak);
   if(l===-5||l===4){
    const i=l===4?5:-5;
    const q=[at(i,.032,-.23),at(i,.486,-.23),at(i,.486,.28),at(i,.032,.28)];
    quad(...(l===4?q.reverse():q),0x503c30)
   }
  }
 }
 // Circular table around a tree near the curved corner.
 const cx=-12.184,cz=2.48;
 ground(cx,cz,5.123,5.08,y+.033,white,shade);
 lathe(cx,cz,[[y+.017,.74],[y+.703,.74,0x55402f],[y+.756,1.46,0x7a5034],[y+.813,1.46,oak],
  [y+.816,.827,0x945f3e],[y+.817,.748,white,opal],[y+.643,.742,0x534c40],[y+.644,0,0x392d1b]],40);
 tree(cx,cz,2.44,3);
 for(let j=0;j<9;j++)chair(cx+1.814*sin(j*2*PI/9),cz+1.814*cos(j*2*PI/9),j*2*PI/9)
}
