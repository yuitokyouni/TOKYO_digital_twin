// 大手門タワー・ENEOSビル. Retain the PLATEAU LOD2 mass and roof equipment.
// West elevation, 17 bays (3+1+3+3+3+1+3) and paired vertical ribs:
// https://office.mec.co.jp/storage/buildings/011520/exterior/011520_exterior_01_org_a.jpg
// https://www.mjd.co.jp/projects/27873/  moat view, stone portals, lattice glazing.
// https://www.33lab-future.jp/images/access_map2007.png  west up, lab on north.
// https://www.33lab-future.jp/images/space_photo_1.jpg  salon finishes.
// Dimensions of the reveals, finishes, office door positions and the repeat
// on less visible sides are estimates. The glazing is an exterior backdrop.
import {facadeTools,surface} from './marunouchi.js';
import {otemonCourt} from './otemonCourt.js';
const white=0xffffff,trim=0x364248,shadow=0x1b262c,stone=0xede9de;

function windows(){
 return surface('otemon-office',768,768,(g,w,h,r,R)=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*192,y=j*192,t=g.createLinearGradient(x,y,x+5,y+152);
   t.addColorStop(0,'#141c26');t.addColorStop(.29,'#344958');
   t.addColorStop(.8,'#728b97');t.addColorStop(1,'#465c66');
   r(x,y,192,192,'#20292e');r(x+3,y+6,186,122,t);
   for(let p=0;p<2;p++){
    const u=x+4+p*93;
    for(let k=0;k<3;k++)r(u+13+k*25,y+21,16,3,'#f1f4de96');
    if(R()>.61){
     const n=Math.floor(6+R()*26);
     r(u,y+6,91,n*3,'#899da8b0');
     for(let k=0;k<n;k++)r(u,y+6+3*k,91,1,'#cbd5da72')
    }
    r(u,y+6,90,122,R()>.44?'#47647e20':'#b8ccd425');
   }
   r(x+95,y+6,2,122,'#22323a');r(x,y+136,192,48,'#adaea6');
   for(let k=0;k<10;k++)r(x,y+136+5*k,192,2,'#787e7c');
   r(x,y+184,192,5,'#e0dfd4');r(x,y+134,192,2,'#e6e2da')
  }
 })
}
function lobby(lab){
 return surface('otemon-foyer-'+lab,1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#172328'],[.28,'#48595c'],[.62,'#937d59'],[.88,'#554e40'],[1,'#16222a']])t.addColorStop(p,c);
  r(0,0,w,h,t);
  // Deep tiled reveals, glowing ceiling grid, wood and translucent blinds.
  for(let i=0;i<16;i++){
   const x=i*64;
   r(x,0,2,456,'#19252a99');
   if(!lab&&i%4!==1){
    for(let k=0;k<9;k++)r(x+3,168+k*28,59,26,'#ddbd8b54')
   }else{
    for(let k=0;k<6;k++)r(x+9*k+2,198,5,225,'#3b291b55');
   }
   for(let k=0;k<5;k++)r(x+2,50+k*22,59,18,lab?'#d6cfb439':'#f8ecc181');
   r(x+5,157,54,3,'#ffeecc');
   r(x,425,64,12,'#263336')
  }
  if(lab){
   r(0,237,w,h-237,'#d6d2bd');
   r(100,239,120,h-239,'#354e2f');
   for(let j=0;j<2000;j++){
    const x=101+R()*110,y=239+R()*271;
    r(x,y,2+R()*6,4+R()*7,R()>.52?'#697f40':'#496438')
   }
   r(245,276,370,171,'#ebe8d8');r(248,279,365,165,'#f4f1e9');
   r(629,305,190,8,'#a88e66');r(629,308,190,2,'#765c40');
   r(842,237,182,275,'#735e4d');
   for(let i=0;i<17;i++)for(let j=0;j<25;j++){
    const col=['#69524e','#957853','#7a837e','#975340','#41453f'];
    r(842+i*11,237+j*11,10,10,col[Math.floor(R()*5)])
   }
   r(0,494,w,18,'#8b704a')
  }else{
   const y=425;
   r(0,y,w,h-y,'#ab977b');r(0,494,w,18,'#3f403b');
   for(const x of [72,670]){
    r(x,317,195,183,'#223335');r(x+4,321,187,173,'#526260');
    for(let j=0;j<2;j++)r(x+7+j*93,325,88,166,'#384445');
    r(x+57,301,81,5,'#fff3c5')
   }
  }
 })
}
function curtain(){
 const m=surface('otemon-vitre',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#232d35'],[.4,'#9cbccb'],[.86,'#354048'],[1,'#151d29']])t.addColorStop(p,c);
  r(0,0,w,h,t);
  // Summer street reflected in the glass. No photographic textures.
  for(let k=0;k<12;k++){
   const x=R()*w,y=170+R()*110;
   r(x,y,5,445-y,'#20343465');
   for(let i=0;i<130;i++){
    const a=R()*6.283,b=R()*72;
    r(x+Math.cos(a)*b,y+Math.sin(a)*b*1.4,4+R()*9,4+R()*11,R()>.45?'#62826445':'#203d3548')
   }
  }
  for(let i=0;i<8;i++)r(i*128,0,123,h,i%3===0?'#25465c6a':'#30475547');
  r(0,437,w,2,'#f5f9f4c3');r(0,440,w,1,'#f5f9f4ad')
 });
 m.name='Lobbies';m.transparent=true;m.depthWrite=false;m.opacity=.4;
 return m
}
function labName(){
 return surface('otemon-lab',512,156,(g,w,h,r)=>{
  r(0,0,w,h,'#eeeae1');g.fillStyle='#253b37';
  g.font='bold 79px sans-serif';g.textBaseline='middle';g.textAlign='center';
  g.fillText('3×3 Lab',w/2,54);g.font='bold 38px sans-serif';g.fillText('F U T U R E',w/2,119)
 })
}
export function otemon(scene,block,b){
 // Fit the twelve edges (including four inset corners) to the local axes.
 const [x,z]=b.p[0],angle=Math.atan2(b.p[5][0]-b.p[4][0],b.p[5][1]-b.p[4][1]);
 const kit=facadeTools(scene,block,'大手門タワー・ENEOSビル',x,z,angle);
 const c=Math.cos(angle),s=Math.sin(angle);
 const outline=b.p.map(([X,Z])=>[(X-x)*c-(Z-z)*s,(Z-z)*c+(X-x)*s]);
 const tile=surface('otemon-limestone',256,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#dbd8cf');
  for(let j=0;j<6;j++){
   r(0,j*h/6,w,1.6,'#7b797278');r(0,j*h/6+2,w,1,'#ffffff70')
  }
  for(let k=0;k<5800;k++)r(R()*w,R()*h,1+R()*3,1+R(),R()>.5?'#40372819':'#fffff659')
 },true);
 const grille=surface('otemon-screen',256,128,(g,w,h,r)=>{
  r(0,0,w,h,'#3b4347');
  for(let k=0;k<w;k+=8){r(k,0,3,h,'#697377');r(k,0,1,h,'#a7acac')}
  for(let k=0;k<h;k+=8)r(0,k,w,1,'#222933')
 },true);
 const pane=curtain();
 const corner=surface('otemon-reveal',192,256,(g,w,h,r)=>{
  r(0,0,w,h,'#24333d');
  for(let j=0;j<4;j++){
   r(0,j*64,w,47,'#344854');r(0,j*64,w,4,'#1e282f');
   r(0,j*64+40,w,1,'#849197')
  }
 });
 const light=surface('otemon-light',64,64,(g,w,h,r)=>r(0,0,w,h,'#fff4d1'));
 const base=8.6,cap=b.h-13,top=b.h-1.64;
 for(let i=0;i<outline.length;i++){
  const [x0,z0]=outline[i],[x1,z1]=outline[(i+1)%outline.length];
  const w=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;
  const C=Math.round((x0-x1)/w),S=Math.round((z1-z0)/w),a=Math.atan2(S,C);
  const pos=(u,y,d)=>[cx+C*u+S*d,y,cz-S*u+C*d];
  const panel=(u,y,d,l,h,col,m,...uv)=>kit.panel(...pos(u,y,d),l,h,a,col,m,...uv);
  const slab=(u,y,d,l,h,t,col,m,...uv)=>kit.box(...pos(u,y,d),C?l:t,h,C?t:l,col,m,...uv);
  if(w<8){
   // On the southeast return only a narrow strip of glass wraps the
   // corner. Deep, solid end walls shelter it on both sides of the slot.
   if(i===5||i===6){
    const sign=i===5?1:-1,slot=1.25;
    panel(0,top/2,.09,w+.2,top,white,corner,1,6);
    slab(sign*slot/2,top/2,.146,w-slot,top,.27,white,tile,2,5);
    for(const n of [0,.17])slab(sign*(w/2-n),top/2,.36,.08,top,.36,stone);
    const glazing=-sign*(w-slot)/2;
    for(const n of [-.56,.56])slab(glazing+n,top/2,.141,.081,top,.207,trim);
    for(let k=0;k<=21;k++)slab(glazing,base+k*(cap-base)/21,.16,slot,.146,.107,trim);
    continue
   }
   // Inside corners step back to narrow, dark curtain walls.
   panel(0,top/2,.08,w+.2,top,white,corner,1,6);
   for(const k of [-1,0,1])slab(k*w*.42,top/2,.12,.075,top,.15,trim);
   continue
  }
  const north=i===1,west=i===10,south=i===7,east=i===4;
  const bays=C?14:17,pitch=(w-.9)/bays;
  const piers=C?[0,3,4,7,10,11,14]:[0,3,4,7,10,13,14,17];
  const line=k=>(k-bays/2)*pitch;
  // LOD2 continues behind the screen above 19.5 m. Its stepped roof and
  // equipment remain visible. Fit 21 office courses below the metal crown.
  panel(0,(base+cap)/2,.11,w+.18,cap-base,south||east?0x8999a4:white,windows(),bays/4,21/4);
  panel(0,(cap+top)/2,.12,w+.18,top-cap,white,grille,bays,3);
  slab(0,cap,.28,w,.28,.61,stone);
  slab(0,top,.29,w,.21,.7,trim);
  slab(0,base,-.64,w,.32,2.75,stone);
  for(let j=0;j<=bays;j++){
   const u=line(j),edge=!j||j===bays,major=piers.includes(j);
   const h=edge?top:cap,l=edge?1.08:major?1.14:.49;
   // The broader supports extend to the pavement. A central reveal
   // separates each pair of stone blades above the entrance.
   if(major)slab(u,base/2,-.52,l,base,1.32,white,tile,1.2,4.8);
   if(south||east){
    // A deep pair of limestone blades around a dark vertical reveal.
    const width=major?l:.66,blade=(width-.075)/2;
    slab(u,(base+h)/2,.318,width,h-base,.787,0xc3c3ba,tile,1.2,5.2);
    for(const side of [-1,1])slab(u+side*(blade+.075)/2,(base+h)/2,.978,blade,h-base,.725,white,tile,.81,4.73);
    panel(u,(base+h)/2,.719,.079,h-base,0x54564e);
   }else{
    slab(u,(base+h)/2,.35,l,h-base,.8,white,tile,1.2,5.2);
    if(major)panel(u,(base+h)/2,.77,.085,h-base,0x7a7871)
   }
   if(!edge)slab(u,(cap+top)/2,.3,.11,top-cap,.42,trim)
  }
  const court=(south||east)&&otemonCourt(kit,{pos,slab,panel,tile,light,grille,pane,south,w,base,cap,line});
  // Low recessed windows behind the colonnade. The north entrance to
  // 3×3Lab Future is towards Uchibori-dori, i.e. viewer's right.
  for(let j=1;j<piers.length;j++){
   const l=line(piers[j-1]),r=line(piers[j]),u=(l+r)/2,span=r-l;
   if(court&&court(j,u,span))continue;
   const lab=north||(west&&j===1),door=north&&j===piers.length-1;
   const n=span<5?2:6;
   // Build the lobby behind the glass. Keep the return walls inside
   // the corner recess and stop the sill short of the supporting posts.
   const depth=door?6:3.2,back=-1.23-depth;
   panel(u,base/2,back,span,base,white,lobby(lab),span/11,1,.15*j);
   slab(l+.1,base/2,back+depth/2,.14,base,depth,0xd1b78d,tile,1,4);
   slab(r-.1,base/2,back+depth/2,.14,base,depth,0xd1b78d,tile,1,4);
   slab(u,.1,back/2,span-.06,.19,-back,0xa49b88);
   slab(u,base-.26,back+depth/2,span-.11,.25,depth,0xe8e4d1);
   for(let k=0;k<Math.floor(depth);k++){
    const d=back+k+.45,y=lab?4.92:base-.48;
    const width=span/2-.42;
    kit.quad(pos(u-width,y,d-.38),pos(u+width,y,d-.38),pos(u+width,y,d+.38),pos(u-width,y,d+.38),white,light);
    if(lab)slab(u,y+.13,d,span-.2,.2,.97,0xddd8c9)
   }
   if(lab&&span>5){
    // Bamboo work table and stools, set back from the lab entrance.
    const table=u+(door?3.2:1.4);
    slab(table,1.01,-2.9,3.01,.09,1,0xce9a61);
    for(const sign of [-1,1])slab(table+sign*1.29,.59,-2.9,.1,.8,.88,0x996a41);
    for(let k=-1;k<2;k++){
     slab(table+k*.93,.68,-2.24,.47,.065,.39,0xba8d57);
     slab(table+k*.93,.42,-2.24,.28,.45,.22,0x5a4233)
    }
   }else if(!lab&&span>5&&j%2===0){
    slab(u, .76,-3.3,4.6,1.12,.88,0x403632);
    slab(u,1.34,-3.3,4.78,.065,1,0xccc7b0)
   }
   panel(u,base/2,-1.23,span-.4,base,white,pane,span/11,1,j*.38);
   slab(u,.28,-1.19,span-.9,.18,.19,trim);
   for(let k=0;k<=n;k++)slab(l+k*span/n,base/2,-1.18,.077,base,.16,shadow);
   for(const y of [3.04,5.84,7.67])slab(u,y,-1.15,span,.081,.15,trim);
   slab(u,base-.23,-.69,span-.9,.09,.14,0xffedbe);
   if(door){
    for(const sign of [-1,1]){
     slab(u+sign*1.95,1.62,-1.01,.095,2.85,.31,shadow);
     slab(u+sign*.18,1.45,-.9,.045,1.26,.075,0xb9bdaf)
    }
    slab(u,3.06,-1.01,4.08,.17,.35,shadow);
    if(lab)panel(u-2.68,1.81,-1.04,1.34,.41,white,labName())
   }
  }
 }
 kit.finish()
}
