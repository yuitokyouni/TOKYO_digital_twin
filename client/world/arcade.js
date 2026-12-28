// Original repeating materials. The glass, mullions, overhang, shopfront
// and displays occupy separate planes. No photographs are bundled.
import {paint,lettering} from './oazoCourt.js';
const {PI}=Math,H=PI/2,W=0xffffff;
export function stoneFinish(upper=false){
 return paint(384,384,(g,r,t,R)=>{
  const n=upper?4:6,d=384/n;
  r(0,0,384,384,upper?'#373737':'#817b6e');
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const c=(upper?161:179)+Math.floor(9*R());
   r(d*i,d*j,d-1,d-.91,'rgb('+c+','+(c-6)+','+(c-16)+')');
   r(d*i,d*j+1,d-1,1,'#ffffe859')
  }
  if(!upper)for(let i=0;i<27000;i++)r(384*R(),384*R(),R()*1.7,1,R()>.54?'#45382d32':'#fffffa4b');
  const l=g.createLinearGradient(0,0,384,0);
  ['#0802024d','#fffdde39','#f2eee83b','#18100840'].forEach((v,j)=>l.addColorStop(j/3,v));
  r(0,0,384,384,l)
 })
}
export function displayWindows(){
 return paint(768,768,(g,r,t,R)=>{
  for(let n=0;n<3;n++){
   const y=n*256,c=['#ac6935','#795635','#363b34'][n];
   r(0,y,768,256,c);
   const a=g.createLinearGradient(0,y,0,y+256);
   ['#1e1513','#ffd69396','#100f105f','#38241e'].forEach((k,j)=>a.addColorStop(j/3,k));
   r(0,y,768,256,a);
   for(let i=0;i<5;i++){
    const x=5+i*153;
    r(x,y+35,147,170,i===3?'#201d18':'#392a208a');
    for(let j=0;j<(n===1?3:4);j++){
     r(x,y+179-32*j,146,5,'#271c16');r(x,y+181-32*j,146,1.5,'#ffdd96');
     for(let k=0;k<10;k++){
      const h=7+R()*21;
      r(x+2+14*k,y+179-32*j-h,8+R()*5,h,['#c68e58','#8e3f27','#dbc6a7','#f3cd8b','#483b29','#887451'][Math.floor(R()*6)])
     }
    }
    r(x,y+41,148,3,'#fff8ce');
    if(n&&i<3){r(x,y+53,136,64,'#252827');for(let j=0;j<7;j++)r(x+11,y+61+j*7,42+R()*62,1.8,'#f1e9d6')}
   }
   for(let i=0;i<8;i++){
    const x=i*98+35;
    r(x,y,2,30,'#181818');r(x-13,y+29,28,10,'#694a38');r(x-11,y+39,24,4,'#fffed8');
    const m=g.createRadialGradient(x,y+43,1,x,y+43,48);
    m.addColorStop(0,'#fff8cebf');m.addColorStop(1,'#ffe39000');r(x-48,y,96,93,m)
   }
   r(24,y+154,443,88,'#5b422c');r(24,y+156,443,54,'#ffe7bd');
   for(let i=0;i<2;i++)for(let j=0;j<15;j++){
    const x=30+29*j,b=y+176+26*i;
    r(x,b-12,25,13,['#ad6d38','#eac477','#985031','#a6784e','#657943'][Math.floor(R()*5)]);
    r(x+6,b+2,15,3,'#fffcdd')
   }
   for(let i=0;i<4;i++){
    const x=145*i+72;
    r(x,y+153,5,76,'#49322a');r(x-5,y+226,15,5,'#c9b79b')
   }
   for(let i=0;i<3;i++){
    const x=505+82*i;
    r(x,y+153,2,85,'#251f1a');r(x-22,y+178,45,40,'#402b1c');r(x-22,y+176,45,6,'#ba8555')
   }
   for(let i=0;i<13;i++)r(R()*745,y,7+R()*17,255,'#e5faf719');
   r(0,y,768,6,'#302b2a');r(0,y+247,768,9,'#211a15')
  }
 })
}
// Draw one bay in a local frame with the shop behind the glass (-z).
export function bay(k,x,h,z,yaw,w,flat,glass,i,sign){
 const {box,panel}=k,c=Math.cos(yaw),s=Math.sin(yaw),upright=Math.abs(s)>.5;
 const bar=(u,y,v,a,b,d,col)=>box(x+c*u+s*v,h+y,z-s*u+c*v,upright?d:a,b,upright?a:d,col,flat);
 const pane=(y,v,a,b,col,m,...uv)=>panel(x+s*v,h+y,z+c*v,a,b,yaw,col,m,...uv);
 const frame=[0x60432f,0x252d2c,0x6e4430,0x43443c,0x8c6d45,0x294644][i%6];
 pane(1.39,.025,w,2.78,W,glass,1,1/3,0,(i%3)/3);
 bar(0,.091,.208,w,.182,.39,frame);
 for(const u of [-.495,-.28,-.07,.22,.493])bar(w*u,1.42,.24,.061,2.84,.095,frame);
 bar(0,2.61,.23,w,.072,.094,frame);
 bar(0,2.96,.257,w,.51,.54,frame);
 bar(0,2.703,.506,w-.18,.038,.05,0xffedb9);
 for(const u of [-.49,.49])bar(w*u,1.58,.299,.18,3.16,.6,i%2?0xb8a58e:0x837263);
 if(sign)pane(2.96,.534,Math.min(4,w-.8),.49,W,sign);
 if(i%3===2){
  // Vertical timber grille and a split entrance curtain. Alternate the
  // exposed length of glazing instead of mirroring the same retail window.
  for(let j=0;j<15;j++)bar(w*(.19+.02*j),1.35,.35,.056,2.7,.125,0x745231);
  for(let j=0;j<4;j++){
   const u=w*(-.25+.083*j);
   bar(u,2.335,.398,w*.08,.545+(j%2)*.037,.034,i%2?0x27394a:0x904839);
   bar(u,2.13,.423,w*.079,.035,.011,0xe6d6af)
  }
 }else if(i%3===0){
  for(let j=0;j<4;j++)bar(w*(-.315+.21*j),2.26,.344,.39,.48,.07,0xefddae);
  for(const u of [-.28,-.07])bar(w*u+.03,1.14,.33,.048,.58,.084,0xd2baa0)
 }
 if(i%2){
  bar(-.24*w,.48,.44,.8,.96,.31,0x373431);
  for(let j=0;j<3;j++)bar(-.24*w,.29+j*.24,.603,.65,.164,.018,[0xf2d6a2,0xce8050,0xfff4c8][j])
 }
}
// Absolute station coordinates, translated as a unit in the OAZO scene.
// Both scenes see through the same open portal before/after a walking step.
export function arcade(k,flat,y,preview=false){
 const {quad,box,panel,solid}=k,floor=stoneFinish(),soffit=stoneFinish(true),glass=displayWindows();
 const sign=(jp,en)=>lettering(jp,en,'#282525','#fff5dd');
 const names=['COFFEE MACHINE','Soup Stock Tokyo','STARBUCKS COFFEE'].map(v=>sign(v,''));
 const toMetro=sign('↑　大手町駅　 東西線','Otemachi Sta.   /   Tozai Line'),toJr=sign('↑　JR 東京駅　 丸ノ内線','Tokyo Station   /   Marunouchi Line');
 const roof=y+3.37,depth=preview?54:108,west=114.84,east=124.57,xc=(west+east)/2;
 const slab=(a,b,h,l,r,c,m,u,v)=>quad([a,h,r],[b,h,r],[b,h,l],[a,h,l],c,m,u,v);
 slab(west,east,y,-251-depth,-251,W,floor,2.5,depth/3.6);
 slab(west,east,roof,-251-depth,-251,0xfffefa,soffit,2.5,depth/3.6);
 const edge=0x4d4942;
 for(const s of [-1,1]){
  const x=xc+s*3.9;
  slab(x-.36,x+.36,y+.005,-251-depth,-251,0x908577,floor,.2,depth/3.6);
  slab(x-.046,x+.046,y+.009,-251-depth,-251,0xcdbeaa,flat)
 }
 for(const s of [-1,1]){
  const x=s===-1?west:east;
  panel(x,y+1.68,-251-depth/2,depth,3.4,-s*H,0xd4c8b6,floor,depth/3.6);
  for(let i=0;i<depth/9;i++){
   const z=-255.5-9*i,j=i+(s>0?2:0);
   if(i!==4&&i!==9&&i<10&&!(s<0&&i===1)){
    bay(k,x-s*.03,y,z,-s*H,8.48,flat,glass,j,s>0?names[i-1]:null);
    solid(x-s*.33,z,.65,8.86)
   }else{
    box(x-s*.28,y+1.66,z,.55,3.32,8.85,0xdfd4c1,floor,3,3);
    if(i===4||i===10){
     panel(x-s*.57,y+1.87,z,4.8,.89,-s*H,W,i===4?sign('丸の内　o a z o','Marunouchi oazo'):s>0?sign('丸の内北口ビル','Marunouchi Kitaguchi Bldg.'):sign('新丸の内センタービル','Shin-Marunouchi Center Bldg.'))
    }else{
     for(const d of [-2.47,0,2.47]){
      box(x-s*.535,y+1.49,z+d,.14,2.73,2.39,0x594e41,flat);
      box(x-s*.619,y+1.51,z+d,.08,2.57,2.24,0x526465,flat);
      for(const k of [-1,1])box(x-s*.67,y+1.44,z+d+.18*k,.043,.68,.048,0xdecdb9,flat)
     }
    }
    solid(x-s*.28,z,.56,8.86)
   }
   box(x-s*.32,y+1.67,z-4.5,.72,3.34,.57,0x96897c,flat);
   box(x-s*.64,y+1.67,z-4.5,.062,3.34,.27,0xf8f0d7,flat);
   for(let j=-1;j<=1;j++){
    const p=z+j*3;
    slab(xc+s*2-.6,xc+s*2+.6,roof-.039,p-.17,p+.17,edge,flat);
    slab(xc+s*2-.55,xc+s*2+.55,roof-.044,p-.125,p+.125,0xffffe9,flat)
   }
  }
 }
 for(let i=0;i<depth/1.5;i++){
  const z=-251-i*1.5;
  slab(west,east,roof-.006,z-.027,z,edge,flat)
 }
 for(const [x,z] of [[122.5,-264],[115.39,-291],[122.5,-312],[115.39,-332],[122.5,-345]]){
  if(-z>251+depth)continue;
  box(x,y+1.685,z,1.06,3.37,1.1,0xd1c7b7,floor,3,3);
  box(x,y+.12,z,1.09,.24,1.12,0x665e53,flat);
  for(const d of [-1,1]){
   const face=z+d*.556;
   box(x,y+1.72,face,.82,1.86,.06,0x368a90,flat);
   panel(x,y+1.93,face+.04*d,.81,.4,d===1?0:PI,W,lettering('o a z o','','#368a90'));
   box(x,y+1.39,face+d*.035,.82,.46,.02,0xe0dbd4,flat)
  }
  solid(x,z,1.09,1.12)
 }
 for(let i=0;i<depth/27;i++){
  const z=-253-i*27;
  box(119.13,y+2.954,z,4.35,.737,1.52,0x23262a,flat);
  slab(117.02,121.24,y+2.58,z-.72,z+.72,0xffebbe,flat);
  panel(119.13,y+2.958,z+.77,4.22,.693,0,W,toMetro);
  panel(119.13,y+2.958,z-.77,4.22,.693,PI,W,toJr)
 }
 // Projecting stone fascia between the wider lobby and the narrower retail run.
 for(const [a,b] of [[108,115.1],[120.9,128]]){
  box((a+b)/2,y+2.24,-251,b-a,4.48,.17,0xdbcdb6,floor,3.6,3.6);
  solid((a+b)/2,-251,b-a,.17)
 }
 box(118,y+3.9,-251,5.8,1.1,.17,0xc0b8a9,flat);
 if(preview)return;
 // South sightline continues into the B1 hall. Its real collision layer takes
 // over half a metre beyond the return, in the adjacent scene.
 slab(108,128,y,-251,-217,W,floor,5,9);
 slab(108,128,y+4.5,-251,-217,W,soffit,5,9);
 for(const x of [108,128])panel(x,y+2.25,-234,34,4.5,x===108?H:-H,0xddd6c6,floor,8);
 panel(118,y+2.25,-217,20,4.5,PI,0x9d9485,flat);
 for(const z of [-246,-241,-236,-231,-226,-221]){
  for(const s of [-1,1])slab(118+s*3-.6,118+s*3+.6,y+4.45,z-.18,z+.18,0xfffcea,flat)
 }
 panel(118,y+1.8,-225,3.46,3.6,PI,0x7b9696,flat);
 panel(118,y+2.2,-225.04,3.39,.83,PI,W,lettering('丸の内　o a z o','','#518986'));
 panel(118,y+3.7,-217.2,4.6,.85,PI,W,toJr)
}
