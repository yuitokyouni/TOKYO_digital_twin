// OOTEMORI B2, schematic fit in the unmeasured tower link.
// The transit aisle remains open. Escalator B and upper gallery are scenery.
import {forestFloors,forestEscalator} from '../sim/rail.js';
const W=0xffffff,H=Math.PI/2,dark=0x342d28,bronze=0x655446;
// Facing south from the stair. The central gate is east (left); the
// interchange to C11 and I09 is west (right), via the west gate side.
export function forestSplit(ink){
 const sign=ink(1344,160,(g,r,t)=>{
  r(0,0,1344,160,'#1d2c35');r(0,150,1344,10,'#009fc7');
  r(602,12,2,126,'#7a8e94');
  t('←',62,69,86,97);t('中央改札・東改札',339,46,48,465);
  t('Central / East Gate',339,108,32,450);
  t('西改札・千代田線・都営三田線',922,46,46,577);
  t('West Gate / Chiyoda / Toei Mita Line',922,108,29,573);
  t('→',1271,69,86,97)
 });
 sign.map.name='ote-tower-split';return sign
}
export function drawForest({tools,ink,flat,steel,floor,roof,h}){
 const k=tools('大手町タワー B2　森のプラザ'),{box,panel,beam,quad,solid}=k;
 const slab=(x,y,z,w,t,d,c,m=flat)=>box(x,h+y,z,w,t,d,c,m);
 const wall=(x,z,w,a,base,top,m,c=W)=>panel(x,h+(base+top)/2,z,w,top-base,a,c,m,w/3,(top-base)/3.25);
 const stone=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,0,384,['#a48c76','#e2ceb4','#ccb59d','#ac9888']));
  for(let i=0;i<160;i++)r(0,(i*117.7)%384,384,(i%6)*.47,i%3?'#8c644e16':'#fff9cb28');
  for(let j=0;j<384;j+=128){
   r(j,0,1,384,'#755c4b');r(0,j,384,1,'#705544')
  }
 });
 const wood=ink(256,384,(g,r,t,grad)=>{
  r(0,0,256,384,grad(0,0,256,0,['#2c2223','#5e4237','#402921','#201918']));
  for(let i=0;i<114;i++)r((i*61.3)%256,0,i%5,384,i%3?'#4a211517':'#ffe2ac12');
  for(let y=0;y<384;y+=48)r(0,y,256,1,'#211a17')
 });
 const aqua=ink(384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,0,384,['#458a95','#426e6c','#264849','#1a3533']));
  for(let i=0;i<384;i+=96){
   r(i,0,3,384,'#193234');r(i+3,0,2,384,'#bbe5e763');
   r(i+8,0,76,384,grad(0,0,384,384,['#c7fbf649','#ebd8a702']))
  }
  r(0,0,384,3,'#132e32')
 });
 const skylight=ink(768,384,(g,r,t,grad)=>{
  r(0,0,768,384,grad(0,0,0,384,['#b1d4ee','#fbfefc','#fff6d9','#d5dfbe']));
  // Trees visible through street-level glazing. Deterministic stippled crowns.
  let seed=2129;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<5;j++){
   const x=83+j*161,y=131+82*random();
   r(x-2,y,5,320,'#71674e');
   for(let i=0;i<620;i++){
    const a=i*2.4,d=random()*111;
    r(x+Math.cos(a)*d,y+Math.sin(a)*d,4+random()*16,4+random()*11,
      ['#64835568','#a7bd6279','#61835552','#f7ffdeaf'][i%4])
   }
  }
  for(let j=0;j<768;j+=96)r(j,0,5,384,'#3f5252');
  for(let j=0;j<384;j+=128)r(0,j,768,4,'#536361')
 });
 const lightbox=(name,label,sub,bg,fg='#fffce7')=>{
  const mat=ink(768,126,(g,r,t,grad)=>{
   r(0,0,768,126,bg);
   r(0,0,768,126,grad(0,0,0,126,['#00000036','#fff7de0d','#00000021']));
   t(label,384,sub?40:62,sub?48:62,720,fg);
   if(sub)t(sub,384,94,27,709,fg)
  });
  mat.map.name=name;return mat
 };
 const plaza=lightbox('ote-forest-sign','OOTEMORI    森のプラザ','B2     /     Forest Plaza','#123631');
 const back=lightbox('ote-forest-return','← 丸ノ内線・半蔵門線　　東西線 →','Marunouchi · Hanzomon     /     Tozai Line','#212d37');
 const shops=lightbox('ote-arcade-sign','OOTEMORI    オーテモリ','B2     /     Shops & Restaurants','#123631');
 const towardPlaza=lightbox('ote-arcade-north','↑ 森のプラザ・丸ノ内線方面','Forest Plaza / Marunouchi Line','#173c36');
 const towardTozai=lightbox('ote-arcade-south','↑ 東西線・千代田線・都営三田線','Tozai / Chiyoda / Toei Mita Line','#212d37');
 slab(-24,2.69,-440,4.3,.71,.115,dark);
 for(const dx of [-1.7,1.7])slab(-24+dx,3.1,-440,.03,.42,.03,dark);
 panel(-24,h+2.69,-439.93,4.19,.62,0,W,towardPlaza);
 panel(-24,h+2.69,-440.07,4.19,.62,Math.PI,W,towardTozai);
 const corner=lightbox('ote-arcade-turn','森のプラザ →','Forest Plaza','#173c36');
 panel(-26.95,h+1.71,-428,3.88,.65,H,W,corner);
 for(const [z,w,front] of [[-428,4.55,shops],[-475,5.05,plaza]]){
  for(const d of [-1,1])slab(-3.96,3.05,z+d*w*.4,.033,.47,.033,dark);
  slab(-3.96,2.66,z,.12,.78,w+.1,dark);
  panel(-3.891,h+2.66,z,w,.704,H,W,front);
  panel(-4.029,h+2.66,z,w,.704,-H,W,back)
 }
 // Polished stone under the daylight well. Bake contact shadows and the
 // skylight reflection into this one tile sheet for both rendering backends.
 const pillars=[[-7,-462],[-20.8,-462],[-7,-482],[-20.8,-482]];
 const plazaTile=ink(768,768,(g,r,t,grad)=>{
  const size=768/24;
  r(0,0,768,768,'#a39483');
  for(let i=0;i<24;i++)for(let j=0;j<24;j++){
   const c=200+(i*17+j*31+i*j*7)%13;
   r(i*size,j*size,size-.8,size-.8,'rgb('+c+','+(c-7)+','+(c-21)+')')
  }
  r(0,0,768,768,grad(0,0,768,0,['#412e235e','#5947382b','#fff4d428','#fff5dd38','#70625120']));
  r(0,0,768,768,grad(0,0,0,768,['#2b241f4a','#fff9df12','#ffffff19','#496c681f','#17343b63']));
  for(const [x,z] of pillars){
   const a=(x+27)*768/23,b=(z+483)*768/22;
   const shade=g.createRadialGradient(a,b,6,a,b,63);
   shade.addColorStop(0,'#281b12b0');shade.addColorStop(1,'#36291a00');
   r(a-63,b-63,126,126,shade)
  }
  r(230,363,380,236,grad(0,363,0,599,['#27242300','#1f1d1999','#23211b9e','#201d1700']));
  for(let i=0;i<7;i++)r(262,167+i*41,500,37,grad(262,0,762,0,['#fff9ed00','#fffef44b','#fffdf020']))
 });
 // Retain the same walk elevation and tile alignment at the south turn.
 for(const [x,u,z,v] of forestFloors){
  const open=z===-483,y=h+(open?11.9:3.28);
  const tiles=open?[plazaTile,1,1,0,0]:[floor,(u-x)/4,(v-z)/4,x/4,-v/4];
  quad([x,h,v],[u,h,v],[u,h,z],[x,h,z],W,...tiles);
  quad([x,y,z],[u,y,z],[u,y,v],[x,y,v],W,open?flat:roof,(u-x)/3,(v-z)/3);
 }
 // The east opening is beneath a suspended gallery. Its left side is green glass.
 wall(-4,-472,22,-H,3.28,12,stone);
 wall(-15.5,-483,23,0,0,12,stone);
 wall(-12.5,-461,17,Math.PI,0,12,aqua);
 wall(-24,-461,6,Math.PI,3.28,12,wood);
 wall(-27,-472,22,H,0,12,stone);
 wall(-27,-443,36,H,0,3.28,stone);
 wall(-21,-446,30,-H,0,3.28,stone);
 wall(-12.5,-431,17,0,0,3.28,wood);
 wall(-15.5,-425,23,Math.PI,0,3.28,stone);
 panel(-26.94,h+8.11,-472,17,6.9,H,W,skylight);
 for(let i=0;i<7;i++){
  const z=-462.58-i*3.14;
  slab(-27+1.1,3.29,z,2.2,.17,.13,bronze);
  slab(-27+1.1,3.193,z,2,.025,.095,0xffefd1)
 }
 // Upper balcony with transparent spaces between handrail and uprights.
 function balcony(x,z,w,d,alongZ){
  slab(x,4.44,z,w,.47,d,0xf8eee0);
  slab(x,4.72,z,w+.04,.15,d+.04,0x493b33);
  const dx=alongZ?0:w,dz=alongZ?d:0,edge=alongZ?x+w/2:x,front=alongZ?z:z+d/2;
  slab(edge,5.85,front,dx||.079,.071,dz||.079,dark);
  const n=Math.ceil((dx+dz)/1.23);
  for(let j=0;j<=n;j++)slab(edge+dx*(j/n-.5),5.3,front+dz*(j/n-.5),.03,1.1,.03,bronze);
  for(let j=0;j<n;j+=2)slab(x+dx*((j+.5)/n-.5),4.196,z+dz*((j+.5)/n-.5),.21,.016,.21,0xfffdf1)
 }
 balcony(-23.4,-472,7.2,22,true);
 balcony(-11.9,-481.5,15.8,3,false);
 slab(-15.5,11.82,-472,22.9,.1,21.9,0xf7f7ee);
 for(let i=0;i<11;i++)slab(-26+i*2,11.73,-472,.05,.045,22,0x697372);
 for(let i=0;i<7;i++)slab(-15.5,11.72,-481+i*3,23,.08,.06,0x5e5b55);
 for(const [x,z] of pillars){
  box(x,h+5.99,z,1.12,12,1.26,0xfff8ed,wood,1.1,3.25);
  slab(x,.128,z,1.17,.25,1.31,dark);solid(x,z,1.17,1.31)
 }
 // A pair of inclined moving-stair previews with steel skirts, rubber handrails
 // and individual risers. No fabricated connection to another station level.
 const [west,east,north,south]=forestEscalator,dz=(south-north)/2,run=east-west,rise=4.79;
 const stair=(x,z,y)=>[x,h+y,z];
 for(const z of [north+dz*.5,north+dz*1.5]){
  const n=29;
  for(let i=0;i<n;i++){
   const x=east-(i+.5)*run/n,y=(i+1)*rise/n;
   slab(x,y-.093,z,run/n+.004,.18,dz-.42,0x464648);
   slab(x+run/n*.5-.017,y+.004,z,.036,.012,dz-.48,0xd6bd75)
  }
  for(const side of [-1,1]){
   const a=z+side*(dz/2-.11);
   quad(stair(east,a,-.04),stair(west,a,-.04),stair(west,a,rise+.19),stair(east,a,.19),0xafada6,steel,8,1);
   quad(stair(east,a,.19),stair(west,a,rise+.19),stair(west,a,rise+.843),stair(east,a,.843),0x92b3b8,steel,6,1);
   for(const y of [.12,.88]){
    beam(stair(east,a,y),stair(west,a,rise+y),.095,y>.5?0x272827:0xd3d6ce)
   }
   slab(east-.125,.46,a,.245,.92,.145,0x888b86);
   slab(east-.125,.919,a,.245,.064,.145,dark);
   slab(east-.001,.69,a,.015,.14,.122,0xffc451)
  }
 }
 const limit=lightbox('ote-b-preview','B1 へのエスカレーター','この先は未再現','#45342d');
 slab(east+.06,.91,-469,.065,.067,4,0x55473a);
 panel(east+.101,h+.894,-469,2.33,.39,H,W,limit);
 // Warm, recessed bays are display-only. Unit numbers refer to the official
 // B2 directory. Their widths, interior fixtures and frontage are conjectural.
 function windowDisplay(type){
  return ink(512,384,(g,r,t,grad)=>{
  r(0,0,512,384,grad(0,0,0,384,['#ffe7ad','#936e47','#5c4330','#251f1b']));
  if(type==='cafe'){
   r(0,0,512,384,grad(0,0,0,384,['#301f18','#b37945','#ffa556','#37231b']));
   for(let x=64;x<512;x+=192){
    r(x,0,4,105,'#35261e');
    g.beginPath();g.arc(x,105,32,Math.PI,2*Math.PI);g.fillStyle='#4a3020';g.fill();
    r(x-30,105,60,6,'#fff9c7');
    r(x-74,260,148,12,'#472e26');r(x-4,270,8,110,'#442520');
    for(const side of [-1,1]){
     r(x+side*91,216,14,163,'#432d23');r(x+side*91-(side>0?34:0),290,46,13,'#543225')
    }
   }
  }else if(type==='flowers'){
   r(0,0,512,384,grad(0,0,0,384,['#ded0ad','#688165','#22362a']));
   for(let i=0;i<9;i++){
    const x=i*62,y=95+i*61%114;
    r(x-21,260,42,77,'#85745c');
    for(let j=0;j<25;j++){
     const u=x+Math.cos(4*j)*j*2,v=y+Math.sin(j*4)*j*2.8;
     r(u,v,3,260-v,'#49633f');g.beginPath();g.arc(u,v,9,0,Math.PI*2);
     g.fillStyle=['#425632','#43614b','#f6efe4','#af6f82','#779351'][(i*4+j)%5];g.fill()
    }
   }
  }else for(let i=0;i<3;i++){
   const y=132+i*77;
   for(let j=0;j<19;j++){
    const dy=(i+j*13)%33+17;
    r(j*27+5,y-dy,18,dy,['#845449','#c69d5a','#567063','#f4ddae','#8f793d'][(i+j*3)%5])
   }
   r(0,y,512,12,'#483021');r(0,y+8,512,3,'#ffde90')
  }
  r(0,0,512,384,grad(0,0,350,300,['#d9efff4b','#b7d6eb0b','#c2cace3c','#a7aece00']))
  })
 }
 const shelves=windowDisplay('shelves'),cafe=windowDisplay('cafe'),flowers=windowDisplay('flowers');
 function bay(x,z,w,a,label,bg,display=shelves){
  const f=tools(label,x,z,a),m=lightbox('ote-bay-'+label,label,'',bg);
  f.panel(0,h+1.31,.017,w,2.62,0,W,display,w/3.23,1);
  f.box(0,h+2.925,.135,w,.698,.27,0x433329);
  f.panel(0,h+2.91,.289,Math.min(w-.35,4.2),.566,0,W,m);
  f.box(0,h+.207,.14,w,.412,.28,0x483c36);
  f.box(0,h+.425,.16,w,.04,.32,0xc4aa7a);
  const n=Math.ceil(w/1.58);
  for(let i=0;i<=n;i++)f.box(w*(i/n-.5),h+1.316,.123,.063,2.63,.24,0x373333);
  for(let i=0;i<n;i++)f.box(w*((i+.5)/n-.5),h+2.53,.11,.51,.06,.21,0xffe9ae,flat);
  f.solid(0,.15,w,.30);f.finish()
 }
 bay(-15.5,-425,12,Math.PI,'成城石井','#79282b');
 bay(-21,-449,14,-H,'Belgian Brasserie Court Gent','#473326',cafe);
 bay(-27,-434,7,H,'鳥勘助','#4b3231',cafe);
 bay(-27,-454,15,H,'La Patisserie by Aman Tokyo','#443a34');
 bay(-27,-470,7,H,'CRISP SALAD WORKS','#25433c',cafe);
 bay(-27,-477,6.9,H,'BLOSSOM & BOUQUET','#3d5533');
 bay(-4,-436,9.8,H,'OWNDAYS','#202933');
 bay(-4,-455,11.8,H,'les mille feuilles de liberté','#304139',flowers);
 bay(6,-439.5,12.8,-H,'COSTA COFFEE','#892034',cafe);
 bay(6,-465.5,12.8,-H,'Smith','#343535');
 bay(6,-478.5,12.8,-H,'tameals otemachi','#524235',cafe);
 // Warm linear lighting along both aisles and the south turn.
 for(let i=0;i<15;i++){
  const z=-413-6*i;
  for(const x of [-1,3]){
   slab(x,3.212,z,.117,.12,5.86,0x665b4a);
   slab(x,3.143,z,.084,.026,5.8,0xfff5d9)
  }
  if(i>=2&&i<=7)for(const x of [-25.6,-22.4]){
   slab(x,3.21,z-1,.185,.09,4.03,bronze);
   slab(x,3.149,z-1,.129,.043,4,0xfff1d5)
  }
 }
 for(let x=-25;x< -4;x+=3)slab(x,3.16,-428,.29,.061,1.26,0xfff6df);
 k.finish()
}
