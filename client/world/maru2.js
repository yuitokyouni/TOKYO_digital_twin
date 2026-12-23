// Mitsubishi Estate, Marunouchi 2-chome Building, 1964. Looking east across
// Naka-dori, the north end is on the left. Entrance and cladding references:
// https://office.mec.co.jp/search/detail/011408/ (entrance + exterior)
// https://www.marunouchi.com/building/roadsidestoremap/ (M32 to M37)
// Shop order follows the guide; widths and sightlines through glass are estimates.
import {surface,facadeTools} from './marunouchi.js';
import {frontage} from './frontage.js';
const {abs,PI,hypot}=Math;
const floor=4.5,storey=3.225,ink=0x231e1d,bronze=0x4c3930,light=0xffffff;
// Share the texture origin with the PLATEAU LOD2 walls above the 15.6m cut.
export function maru2UV(x,y,z,nx,nz){
 const long=abs(nx)>abs(nz);
 const u=long?(z-133.59)/100.5*39:(x+95.82)/35.4*14;
 return [u/8,(y-floor)/(4*storey)]
}
export function maru2Grid(){
 return surface('maru-2-spandrels',1024,640,(g,w,h,r,R)=>{
  r(0,0,w,h,'#402f29');
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=i*128,y=j*160;
   const grad=g.createLinearGradient(x,y,x+.4,y+160);
   ['#45322b','#654337','#95674e','#75513d','#372824'].forEach((c,k)=>grad.addColorStop(k/4,c));
   r(x,y,128,160,grad);
   // Bronze reveals with inset, slightly faceted cladding strips.
   r(x,y,128,3,'#231a1b');r(x,y+153,128,4,'#ad876e');r(x,y+157,128,3,'#715343');
   for(let k=0;k<5;k++){
    r(x+23*k+11,y+127,1.8,25,'#55352d');r(x+23*k+13,y+127,.9,25,'#a5765e')
   }
   r(x+1,y+3,8,151,'#815d4c');r(x+8,y+3,2,151,'#af8162');r(x+10,y+3,108,128,'#392b29');
   r(x+12,y+6,103,114,'#161a1d');r(x+12,y+122,104,5,'#886655');
   const glass=g.createLinearGradient(x,y+14,x+7,y+119);
   ['#1d2225','#33404b','#566068','#6b7270'].forEach((c,k)=>glass.addColorStop(k/3,c));
   r(x+16,y+12,95,103,glass);
   if(R()>.41){
    const end=15+R()*86;
    r(x+16,y+12,95,end,'#b8ab9363');
    for(let z=13;z<end+12;z+=4)r(x+16,y+z,95,1,'#25313883')
   }
   r(x+16,y+40,95,3,'#252422');
   if(R()>.45)r(x+29,y+22,68,2,'#f8eccbba');
   r(x+17,y+13,4,102,'#8594a144');r(x+18,y+103,89,12,'#3a343444');
   r(x+16,y+12,95,8,'#13151470');r(x+114,y+7,2,117,'#a28263');
   r(x+119,y+3,8,153,'#593e33');r(x+126,y+3,2,151,'#2e201b')
  }
 })
}

function nameplate(){
 return surface('maru2-sign',128,768,(g,w,h,r)=>{
  const f=g.createLinearGradient(0,0,w,0);
  ['#041616','#103632','#24483e','#12332f','#07191b'].forEach((c,i)=>f.addColorStop(i*.25,c));
  r(0,0,w,h,f);g.textAlign='center';g.textBaseline='middle';
  g.font='bold 74px "Yu Mincho",serif';
  [...'丸の内二丁目ビル'].forEach((s,i)=>{
   g.fillStyle='#151b1b';g.fillText(s,67,94+i*83);g.fillStyle='#edc779';g.fillText(s,64,90+i*83)
  })
 })
}
function lobby(){
 // A sequence of shrinking ceiling coffers and granite piers behind the
 // closed doors. No walkable interior is implied by this vestibule.
 return surface('maru2-hall',1024,512,(g,w,h,r)=>{
  const floor=g.createLinearGradient(0,0,0,h);
  ['#331e16','#815e42','#cdb695','#897768','#ded3c3'].forEach((c,i)=>floor.addColorStop(i*.25,c));
  r(0,0,w,h,floor);
  for(let i=0;i<10;i++){
   const d=1/(1+.59*i),l=512-500*d,y=258-258*d;
   r(l,y,1000*d,430*d,'#59483d');r(l+16*d,y+18*d,968*d,378*d,'#ddc9a8');
   r(l+20*d,y+22*d,960*d,370*d,'#524136');r(l+d*31,y+d*27,937*d,58*d,'#a27b5c');
   for(let k=1;k<16;k++){
    r(l+980*k*d/16,y+28*d,5*d,56*d,'#412d20');r(l+(4+980*k/16)*d,y+28*d,6*d,56*d,'#d7b892')
   }
   for(const s of [-1,1]){
    r(512+d*(265*s-81),y+46*d,162*d,11*d,'#fff7d0');
    r(512+d*(425*s-38),y+84*d,76*d,305*d,'#c5ad90');
    r(512+d*(425*s-38),y+105*d,76*d,12*d,'#fae3b5');
    r(512+d*(425*s-23),y+150*d,46*d,143*d,'#714f3d');
    r(512+d*(425*s-19),y+155*d,38*d,129*d,'#a8846e')
   }
   r(512-462*d,y+393*d,924*d,48*d,i%2?'#aa957c':'#cdbaa3');
   r(512-436*d,y+395*d,872*d,3*d,'#454444')
  }
  r(0,0,w,h,'#131b1e32');r(0,445,w,67,'#332f2cb0')
 })
}
function reflections(){
 const m=surface('maru2-glass',512,256,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#283d4f','#73858c','#223232','#bbbdad'].forEach((c,i)=>t.addColorStop(i/3,c));
  r(0,0,w,h,t);
  for(let i=0;i<8;i++){
   r(64*i,0,7,160,'#dbc6b783');r(64*i+7,0,55,160,'#2a313b78');
   for(let j=0;j<3;j++)r(64*i+7,j*62+5,55,12,'#dfdad2a1')
  }
  for(const x of [70,380]){
   r(x,69,7,114,'#342324');
   for(let i=0;i<470;i++){
    g.beginPath();g.fillStyle=['#111e17','#5b7735','#314327','#455e30'][i%4];
    g.ellipse(x+(R()-.5)*103,75+(R()-.5)*83,3,6,R()*3,0,PI*2);g.fill()
   }
  }
  r(0,188,w,5,'#f5f3e19d')
 });
 m.name='Lobbies';m.transparent=true;m.opacity=.345;m.depthWrite=false;return m
}
function entrance({panel,box,beam},span){
 const width=span-.99,step=width/4;
 panel(0,2.04,-1.64,width+.4,4.27,0,light,lobby());
 box(0,.075,-.78,width,.18,1.94,0x887b6a);
 box(0,.175,-.46,width,.028,1.08,0x403833);
 for(const side of [-1,1])box(side*width/2,2.04,-.797,.081,4.1,1.82,bronze);
 box(0,3.79,-.77,width,.19,2.04,bronze);
 panel(0,2.01,.042,width,3.84,0,light,reflections());
 for(let k=-2;k<=2;k++){
  const x=k*step;
  box(x,1.98,.056,.119,3.88,.155,ink);
  box(x-.046,1.98,.139,.012,3.87,.016,0x76614d);
  if(k<2){
   const q=x+step*.5;
   box(q,.385,.093,step-.085,.413,.07,0x211e1c);
   for(let j=0;j<4;j++)box(q,.217+j*.091,.138,step-.117,.014,.035,0x594438);
   for(const s of [-1,1]){
    const u=q+s*(step*.5-.182);
    box(u,1.33,.234,.057,1.36,.061,0xa48558);
    for(const y of [.73,1.91])beam([u,y,.075],[u,y,.249],.056,0x9d855c)
   }
  }
 }
 for(const y of [2.89,3.11,3.854])box(0,y,.114,width,.094,.224,ink);
 box(0,2.54,.096,width,.024,.017,0x967f58);
 for(let k=0;k<5;k++)box(0,.168,.066+k*.04,width,.008,.023,0x574a3d);
 const x=span/2-.071;
 box(x,1.988,.38,.64,3.824,.25,0x17312e);
 panel(x,1.99,.513,.6,3.78,0,light,nameplate());
 for(const y of [.261,3.709])box(x,y,.546,.627,.037,.052,0xa98445);
}
const shops={
 1:'TOMORROWLAND',5:'Marunouchi Happ.',7:'LE LABO',8:'LARDINI',9:'SLOWEAR',11:'Baccarat'
};
// Street-level glimpses, not walkable premises. They use independent glazing,
// interior and lighting layers; no photographs or logos are shipped.
// https://www.marunouchi.com/tenants/9745/ • 10393 • 7118
function windowInterior(index){
 return surface('maru2-inside-'+index,768,384,(g,w,h,r,R)=>{
  const oval=(x,y,a,b,c,angle=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,angle,0,2*PI);g.fill()};
  function grad(y,d,colors){
   const f=g.createLinearGradient(0,y,0,y+d);
   colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));r(0,y,w,d,f)
  }
  function glow(x,y,a){
   const t=g.createRadialGradient(x,y,1,x,y,a);
   t.addColorStop(0,'#fff0bb9c');t.addColorStop(1,'#ffcc7700');r(x-a,y-a,a*2,a*2,t)
  }
  function leaves(x,y,s){
   r(x-12*s,y-34*s,24*s,34*s,'#675545');r(x-15*s,y-37*s,30*s,5*s,'#b09674');
   r(x-2*s,y-126*s,3*s,99*s,'#6a5139');
   for(let i=0;i<85;i++){
    const a=R()*6.28,d=R()**.5;
    oval(x+36*s*d*Math.cos(a),y-112*s+51*s*d*Math.sin(a),10*s,4*s,['#26311f','#59713b','#798c54','#456139'][i%4],a)
   }
  }
  if(index===5){
   // Light timber café. White pendant lights, espresso machine and counter.
   grad(0,h,['#9c7650','#f3d6a3','#e1c69b','#b08457']);
   for(let k=0;k<112;k++)r(k*7,0,2,287,'#5c321933');
   r(12,93,228,185,'#c9baa2');r(259,94,441,157,'#675540');
   for(let j=0;j<2;j++){
    const y=122+j*42;
    for(let i=0;i<28;i++){
     const x=269+i*15,d=13+R()*14;
     r(x,y-d,12,d,i%4===1?'#65412f':'#dfd7bd');r(x,y-d,12,2,'#392e21')
    }
    r(259,y,443,6,'#4a3622');r(263,y+6,435,2,'#ffe9b3')
   }
   for(const x of [44,72,103,137,167,198])r(x,124,4,134,'#eee6d5');
   r(262,219,463,77,'#b58d6b');r(264,223,459,7,'#573826');
   for(let i=0;i<63;i++)r(265+i*7.25,230,2,68,'#5c402f');
   for(const x of [285,587]){
    r(x,182,99,37,'#2e3032');r(x+4,198,91,17,'#abaaaa');
    for(let i=0;i<5;i++){r(x+8+17*i,175,12,7,'#efebdd');r(x+12+17*i,188,4,14,'#161919')}
   }
   for(const x of [300,457,614]){
    r(x-1,0,2,96,'#3e392c');glow(x,116,68);
    oval(x,105,26,22,'#f1e9dc');r(x-26,108,52,15,'#faf6ec');oval(x,123,26,3,'#fffeda');
   }
   grad(299,85,['#90816e','#e8d8be']);
   for(const x of [70,172,521,610]){
    r(x,285,5,64,'#49301f');r(x+39,285,5,64,'#49301f');r(x,286,45,11,'#926a3c');
    r(x,248,45,18,'#ad7044');r(x,248,4,52,'#7b4c28');r(x+40,248,4,52,'#7b4c28')
   }
   for(const x of [141,585]){
    r(x-4,275,8,79,'#5b4531');r(x-27,350,54,5,'#49301f');r(x-62,274,124,9,'#b9966c');r(x-62,274,124,3,'#ebcca1')
   }
   leaves(239,330,.88);leaves(717,360,1.3)
  }else if(index===7){
   // Amber flacons, handwritten-sized paper labels and a lit laboratory bench.
   grad(0,h,['#5e493b','#dfc99f','#e2cda8','#695441']);
   for(let y=40;y<274;y+=9)for(let x=-12;x<w;x+=25)r(x+(y%2)*12,y,24,8,'#fff8dc66');
   for(let k=0;k<3;k++){
    const y=113+47*k;
    for(let i=0;i<32;i++){
     const x=34+22*i,d=10+R()*13;
     r(x,y-d,12,d,'#5c2e15');r(x,y-d*.8,12,d*.6,'#fff2d4');r(x+2,y-d-6,8,6,'#241f1b')
    }
    r(25,y,714,5,'#604632');r(25,y+5,714,2,'#fff1c7');
   }
   for(const x of [17,250,484,734])r(x,41,6,187,'#473529');
   grad(249,135,['#665345','#4d4038','#967a5d']);
   for(const x of [140,373,606]){
    r(x-1,0,2,97,'#312f25');glow(x,100,55);oval(x,93,31,13,'#302f26');oval(x,100,30,4,'#ffecaf')
   }
   for(const x of [49,491]){
    r(x,249,228,89,'#976845');r(x-6,235,240,15,'#e0ccb1');
    for(let i=0;i<6;i++)r(x+8+i*37,258,28,20,'#714127');
    for(let i=0;i<9;i++){
     r(x+5+i*25,219,15,16,'#442310');r(x+5+i*25,222,15,8,'#e6decb');r(x+8+i*25,214,9,5,'#251d18')
    }
   }
   leaves(427,305,.77)
  }else{
   // Crystal on bronze stands with a red backdrop.
   grad(0,h,['#4a281f','#ba6e54','#a71921','#561820','#b28468']);
   for(let i=0;i<120;i++)r(i*6.4,0,2+R(),310,i%2?'#57222226':'#edc19824');
   for(const x of [99,289,479,669]){
    glow(x,93,129);
    r(x-71,255,142,71,'#681e21');r(x-73,252,146,5,'#d8b480');
    for(let j=0;j<11;j++){
     const a=(j-5)*.52,d=39+63*Math.cos(a)**2;
     r(x+53*Math.sin(a),26,1,d,'#ddba9d');
     oval(x+53*Math.sin(a),27+d,4,10,'#fff2df',a*.09)
    }
    for(let j=-2;j<=2;j++){
     const u=x+j*25,h=15+R()*21;
     r(u-1,250-h,2,h,'#eee6d5');oval(u,252,8,1.2,'#fff3dd');
     oval(u,240-h,10,12,'#efdeda72');oval(u-6,238-h,1.7,8,'#fff7ea',-.2)
    }
   }
  }
  for(let j=0;j<7000;j++)r(R()*w,R()*h,1.5,1,R()<.5?'#35200812':'#f8f6e216');
 })
}
function showcase({panel,box},x,w,k){
 const pale=k===5,tone=pale?0xd8d0be:ink;
 panel(x,2.012,-1.635,w,3.845,0,light,windowInterior(k));
 box(x,.161,-.84,w,.094,1.9,0x5f4b39);
 box(x,3.83,-.84,w,.116,1.9,tone);
 panel(x,1.998,.032,w,3.762,0,light,reflections());
 const panes=pale?7:4;
 for(let j=0;j<=panes;j++){
  const u=x+w*(j/panes-.5);
  box(u,2.012,.092,.067,3.821,.112,tone);
  if(!pale&&j===2)for(const s of [-1,1])box(u+.14*s,1.34,.183,.032,.84,.065,0xac8865)
 }
 for(const y of [.315,2.928,3.627])box(x,y,.097,w,.083,.11,tone);
 if(pale){
  box(x-1.09,1.094,.095,4.22,.104,.497,0xa98358);
  for(let j=0;j<6;j++)box(x-2.6+j*.58,1.47,-.41,.105,.219,.114,0xd4b894)
 }
}

function storefront({panel,box},x,index){
 const text=shops[index];
 if(!text)return;
 const red=index===11,lightBox=index===7||index===5;
 const sign=surface('maru2-label-'+index,512,80,(g,W,H,r)=>{
  r(0,0,W,H,red?'#741d25':lightBox?'#d4cfbc':'#201e1b');g.fillStyle=lightBox?'#201e19':'#f4e6d3';
  g.font=(red?'italic 60px Georgia':lightBox?'bold 49px monospace':'49px Georgia');
  g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,42,460)
 });
 const l=red||index===7?2.87:3.68;
 box(x,3.271,.104,l+.12,.58,.261,ink);
 panel(x,3.271,.24,l,.538,0,light,sign)
}

export function maru2(scene,block,b){
 const grid=maru2Grid();
 const type=[4,2,0,2,4,6,5,1,2,2,5,0,5];
 for(let i=0;i<4;i++){
  const [x,z]=b.p[i],[u,v]=b.p[(i+1)%4],length=hypot(x-u,z-v);
  const kit=facadeTools(scene,block,b.name,(x+u)/2,(z+v)/2,Math.atan2(v-z,x-u));
  const {panel,box,solid,finish}=kit,{opal}=frontage(kit,surface);
  const west=i===3,count=i%2?13:5,pitch=length/count,l=-length/2;
  const [a,t]=maru2UV(u,floor,v,v-z,x-u),[c,h]=maru2UV(x,b.cutAt,z,v-z,x-u);
  panel(0,(floor+b.cutAt)/2,0,length,b.cutAt-floor,0,light,grid,c-a,h-t,a,t);
  box(0,b.cutAt-.028,-.05,length,.068,.11,0x543b2e);
  box(0,4.38,.105,length,.238,.38,0x382821);
  box(0,4.24,.164,length,.084,.485,0x7e5a3f);
  box(0,4.033,.036,length,.345,.24,ink);
  for(let k=0;k<=count;k++){
   const pos=l+k*pitch,sign=west&&k===7;
   const center=k===0?pos+.207:k===count?pos-.207:pos;
   const width=(k===0||k===count) ? .51 : .843;
   box(center,1.94,-.62,width,4.09,1.81,0x26211e);
   // Opal lanterns run almost the full height of the dark pilasters.
   if(!sign&&west){
    box(center,2.006,.32,.323,3.57,.169,ink);
    box(center,2.006,.42,.228,3.437,.087,light,opal);
    for(const s of [-1,1])box(center+s*.135,2.006,.447,.018,3.475,.046,0x8f7051);
    for(let j=0;j<4;j++)box(center,.328+j*1.119,.47,.242,.035,.019,ink)
   }
   solid(center,sign ? .27 : .176,width,sign ? .55 : .413);
   if(k===count)continue;
   const X=pos+pitch/2;
   if(west&&k===6){entrance(kit,pitch);continue}
   const code=west?type[k]:[0,4,7,1,3][(k+i)%5];
   // Only the front face is glazed. The shared helper leaves two 1.77m
   // end bays on a full building, so trim its end caps back to each pier.
   const opening=pitch-.784;
   if(west&&[5,7,11].includes(k))showcase(kit,X,opening,k);
   else {
    const window=frontage({
     ...kit,
     panel(x,y,z,w,...args){panel(x,y,z,Math.min(opening,w),...args)},
     box(x,y,z,w,...args){box(x,y,z,Math.min(opening,w),...args)},
     beam(a,b,...args){
      if(abs(a[0]-X)>opening/2+.03||abs(b[0]-X)>opening/2+.03)return;
      kit.beam(a,b,...args)
     }
    },surface);
    window.display(X,-.87,opening+3.54,1.884,3.952,()=>code,[0]);
   }
   for(const s of [-1,1])box(X+s*(pitch*.5-.401),1.971,-.845,.174,3.99,1.936,bronze);
   if(west)storefront(kit,X,k)
  }
  finish()
 }
}
