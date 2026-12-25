// Two Marunouchi street blocks. Local X follows the cross streets, Z points south.
// Public frontage and interiors are interpretations, kept independent of survey geometry.
import * as T from '../lib/three.js';
import {villageWest} from './villageWest.js';
import {villageFront} from './villageFront.js';
import {atrium} from './atrium.js';
import {villageHall} from './villageHall.js';
import {nakadori} from './nakadori.js';
import {villageStairs} from './villageStairs.js';
import {villageEntry} from './villageEntry.js';
import {frontage} from './frontage.js';
import {lobby as LB} from './villageLayout.js';
import {surface, masonry, glass, facadeTools} from './marunouchi.js';
const {cos,sin,abs,PI,round,min,max}=Math, H=PI/2;
const stone=0xe5decd, shadow=0xa69e8f, steel=0x585952, gold=0xc19b69, white=0xffffff;
const signs=[
 ['明治安田ヴィレッジ','MEIJI YASUDA VILLAGE','#18483c','#f2ebd7'],
 ['明 治 生 命 館','MEIJI SEIMEI KAN  •  1934','#403e36','#f5e1ae'],
 ['静嘉堂＠丸の内','SEIKADO BUNKO ART MUSEUM','#362f2d','#eedfb7'],
 ['明治安田生命ビル','MEIJI YASUDA LIFE BUILDING','#f7f2e7','#1f503d'],
 ['TIFFANY & CO.','','#b0e6e3','#182928'],
 ['Herman Miller','','#d93d2f','#ffffff'],
 ['USM','MODULAR FURNITURE','#2b2b2b','#f6f5f3'],
 ['Rose Bakery','','#f2ede0','#443425'],
 ['明治安田CAFE','','#4b4737','#f8f4da'],
 ['丸仲 WALK','MARUNAKA  WALK','#285442','#fffae9'],
 ['岸 本 ビ ル ヂ ン グ','KISHIMOTO  BUILDING','#332e29','#e7ca91'],
 ['丸の内仲通りビル','MARUNOUCHI  NAKA-DORI  BUILDING','#302f2b','#f3efdc'],
 ['PAGLIACCIO','TRATTORIA  &  BAR','#8c3122','#fef2d3'],
 ['G A R B','T O K Y O','#292a26','#fff7ea'],
 ['BEAMS PLUS','','#192a45','#fbefd4'],
 ['金 子 眼 鏡 店','','#272522','#ede0b9'],
 ['魚と酒 はなたれ','丸 の 内 本 店','#fcf5e4','#22201f'],
 ['アトリウム','A T R I U M','#245544','#eae5d6'],
 ['CABaN','','#f4f1e9','#101514'],
 ['TUMI','','#181717','#f5efeb']
];
function lettering(scene,x,z){
 const mat=surface('my-signs',2048,640,(g,w,h,r)=>{
  g.textAlign='center';g.textBaseline='middle';
  signs.forEach(([main,sub,bg,ink],i)=>{
   const X=i%4*512,Y=Math.floor(i/4)*128;r(X,Y,512,128,bg);
   g.fillStyle=ink;g.font='600 '+(sub?58:63)+'px "Yu Mincho", "Noto Serif CJK JP", "Noto Serif JP", Georgia, serif';
   if(i===19||i===14)g.font=(i===19?'bold 88':'bold 63')+'px Arial, sans-serif';
   g.fillText(main,X+256,Y+(sub?48:64),460);
   if(sub){g.font='24px Arial,sans-serif';g.fillText(sub,X+256,Y+99,443)}
  });
 });
 const pos=[],uv=[],idx=[];
 function label(i,X,Y,Z,w,h,a=0){
  const k=pos.length/3,u=(i%4+.014)/4,v=1-(Math.floor(i/4)+.94)/5;
  const dx=w*cos(a)*.5,dz=w*sin(a)*.5,l=Y-h*.5,r=Y+h*.5;
  pos.push(X-dx,l,Z+dz,X+dx,l,Z-dz,X+dx,r,Z-dz,X-dx,r,Z+dz);
  uv.push(u,v,u+.243,v,u+.243,v+.176,u,v+.176);idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 function bake(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1),3));
  g.setIndex(idx);g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat);mesh.position.set(x,0,z);scene.add(mesh)
 }
 return {label,bake}
}

// One continuous illustration per two-bay shop. The east elevation shares
// neither the village storefronts nor their repeating merchandise texture.
function nakaRetail(){
 return surface('nakadori-retail',2048,1536,(g,w,h,rect,R)=>{
  const dark='#272624',gold='#c09e6d';
  const line=(x,y,u,v,width,c)=>{
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=width;g.stroke()
  };
  const oval=(x,y,a,b,c,stroke=0)=>{
   g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);
   if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=c;g.fill()}
  };
  function light(x,y,radius,power='#fff6bb88'){
   const l=g.createRadialGradient(x,y,0,x,y,radius);l.addColorStop(0,power);l.addColorStop(1,'#ffe5b400');
   rect(x-radius,y-radius,2*radius,2*radius,l)
  }
  function pair(x,y,k){
   const frame=['#4a2513','#211f1c','#a26830','#262934','#784328'][k%5];
   g.save();g.translate(x,y);g.scale(.85+.18*R(),.85+.27*R());
   const lens=k%3===0?6.25:k%3===1?4.37:5.45;
   for(const s of [-1,1]){
    line(s*15,-2,s*6,2,1.2,frame);line(s*15,-2,s*16,-1,2,frame);
    oval(s*8,0,6.5,lens,k%7===0?'#26252afb':'#d8e9ec69');
    oval(s*8,0,6.5,lens,frame,k%4===0?1:1.66);
    line(s*8-3,-lens*.5,s*8,-lens*.7,1.3,'#fffbe9cd')
   }
   line(-2,-1,2,-1,1.88,frame);g.restore()
  }
  function luggage(x,y,w,h,c,carry){
   g.save();g.translate(x-w/2,y-h);
   if(carry)for(const s of [.34,.66])rect(w*s,-h*.21,2,h*.22,'#757471');
   rect(w*.34,carry?-h*.21:-5,w*.32+2,4,dark);
   if(!carry)for(const s of [.35,.65])rect(w*s,-5,2,6,dark);
   g.fillStyle=c;g.beginPath();g.roundRect(0,0,w,h,6);g.fill();
   rect(3,3,w-6,1,'#fff9ef77');rect(w-6,3,3,h-6,'#00000045');
   if(carry){
    for(let i=1;i<8;i++){
     rect(w*i/8,6,2,h-13,'#0000004f');rect(w*i/8-1,6,1.7,h-13,'#fbfaf545')
    }
    for(const s of [.15,.85])oval(w*s,h,4,3,dark);
   }else{
    rect(5,h*.45,w-10,h*.48,'#090a103f');
    rect(5,h*.45,w-10,1,'#f2eded82');
    rect(6,4,4,h*.75,'#ffffff11')
   }
   rect(w*.58,7,w*.21,5,'#908675');rect(w*.61,8,w*.14,3,'#292724');rect(w*.85,7,2,5,'#a43e24');g.restore()
  }
  function jacket(x,y,s,c,tie){
   g.save();g.translate(x,y);g.scale(s,s);
   const shape=(pts,fill)=>{
    g.beginPath();for(const [a,b] of pts)g.lineTo(a,b);g.closePath();g.fillStyle=fill;g.fill()
   };
   shape([[-13,0],[-37,10],[-50,99],[-35,101],[-28,62],[-28,112],[0,109],[28,112],[29,58],[35,100],[49,98],[38,11],[12,0]],c);
   shape([[-14,1],[0,57],[14,1]],tie?'#f5efe4':'#00000028');
   if(tie)shape([[-4,5],[1,4],[6,6],[2,12],[4,41],[0,54],[-4,41],[-1,12]],'#9f5a32');
   for(const k of [-1,1]){
    shape([[k*12,-2],[k*24,14],[k*15,16],[k*22,20],[0,58]],'#fffedc28');
    line(k*28,28,k*27,103,1.4,'#09081441');line(k*36,34,k*41,95,3,'#11111126')
   }
   for(let i=0;i<3;i++)oval(0,62+i*13,1.45,1.45,gold);
   if(tie)line(10,39,22,37,2,'#e6d9c6');g.restore()
  }
  for(let row=0;row<4;row++){
   const suit=row===0,white=row===1,bags=row===2,eyes=row===3;
   const wood=suit?'#543522':eyes?'#573522':white?'#c9b996':'#2b2a28';
   g.save();g.translate(0,row*384);g.beginPath();g.rect(0,0,w,384);g.clip();
   const wall=g.createLinearGradient(0,0,0,384);
   wall.addColorStop(0,wood);wall.addColorStop(.32,white?'#e4dfcd':bags?'#a59b89':'#a97f51');
   wall.addColorStop(.76,white?'#afa995':'#725646');wall.addColorStop(1,dark);
   rect(0,0,w,384,wall);
   for(let i=0;i<1200;i++)rect(R()*w,0,.6+R(),384,'#0a090918');
   for(let i=0;i<20;i++)line(1024,198,(i-3)*155,384,1.2,'#45383152');
   for(let j=0;j<10;j++){
    const x=25+j*204;
    light(x+75,75,151);oval(x+75,37,9,3,'#fffcdf');
    if(eyes||bags){
     const base=eyes?'#f0d695':'#d6cfbc';
     rect(x,76,196,215,wood);rect(x+6,85,184,201,base);
     const n=eyes?6:3;
     for(let k=0;k<n;k++){
      const y=85+(k+1)*198/n;
      rect(x+6,y-198/n,184,7,'#39211239');
      rect(x+6,y-198/n,184,2,'#fff5cb');rect(x,y,196,4,wood);
      if(eyes){
       const count=(j+k)%3===1?3:4;
       for(let i=0;i<count;i++){
        if(i===1&&(k+2*j)%7===0)continue;
        const u=x+5+(i+.5)*185/count;
        pair(u,y-10,(R()*39)|0);
        if((k+i+j)%3===2)rect(u-7,y-4,14,3,'#fff9de')
       }
      }else for(let i=0;i<3;i++)luggage(x+37+i*60,y-3,42+R()*12,25+R()*13,['#27303d','#333536','#715a42','#23292d'][Math.floor(R()*4)],false)
     }
     rect(x,287,196,49,wood);
     for(let i=0;i<3;i++)rect(x+5,291+i*15,186,1,'#20171180')
    }else{
     rect(x+12,109,175,3,gold);
     for(const a of [12,186])rect(x+a,99,3,174,white?gold:wood);
     const clothes=white?['#fff1da','#a17153','#597a88','#c39846','#dacbb9','#bccfb5']:['#4a433a','#364056','#6b695c','#282634','#b09a78'];
     for(let i=0;i<(white?3:5);i++){
      const u=x+34+i*(white?55:30);rect(u-1,110,2,14,dark);
      jacket(u,122,.72+R()*.28,clothes[Math.floor(R()*clothes.length)],suit)
     }
     rect(x+12,269,175,5,wood);
     for(let i=0;i<3;i++)for(let k=0;k<3;k++)rect(x+18+i*58,263-k*6,48,6,clothes[(j+k+i)%clothes.length]);
     if(suit){
      rect(x,0,7,337,'#4d301f');rect(x,275,196,57,wood);
      for(let k=0;k<2;k++){rect(x+6+k*95,281,88,47,'#806046');oval(x+52+k*95,291,4,3,gold)}
     }
    }
   }
   // Aisles interrupt the wall units at different positions.
   const aisle=[521,1546,1528,1538][row];
   rect(aisle-145,69,290,275,wood);rect(aisle-129,81,258,266,white?'#aea597':'#392d26');
   for(let k=0;k<2;k++)for(const s of [-1,1]){
    rect(aisle+s*(102-k*25),110+k*22,3,198-k*33,white?'#dbcbab':'#795736');
    for(let i=0;i<6;i++)rect(aisle+s*(102-k*25)-7,124+k*22+i*24,14,3,gold)
   }
   for(let k=0;k<9;k++)rect(aisle-80,255+k*4,160,3,white?'#dbcfb5':'#694d38');
   for(const d of [0,26,44])rect(aisle-96+d,85+d,192-2*d,3,'#fff4cf');
   light(aisle,98,122);
   // Bright local spotlights, a glazed display vitrine and a feature piece
   // distinguish the second shop window from the doorway at walking speed.
   const middle=suit?1536:512;
   g.save();g.translate(middle,0);
   rect(-182,39,364,309,wood);rect(-173,47,346,285,eyes?'#cbad77':white?'#ebe4cf':bags?'#333638':'#a17b51');
   for(let i=0;i<45;i++)rect(-162+7.4*i,47,1.5,283,'#1f1a1422');
   light(-55,105,180,'#fff6ccb9');
   if(eyes){
    rect(-144,96,288,146,'#dbca9d');rect(-138,102,276,134,'#eddfc0');
    g.save();g.translate(0,162);g.rotate(-.075);g.scale(6.6,6.4);
    pair(0,0,10);g.restore();
    rect(-143,280,286,4,'#ffedc6');
    for(let i=-2;i<=2;i++)pair(54*i,268,i+4)
   }else if(bags){
    rect(-127,303,254,38,'#a89c87');
    luggage(37,299,105,176,'#284540',true);
    luggage(-37,297,97,118,'#867f72',true)
   }else if(suit){
    for(let i=-3;i<=3;i++){
     g.save();g.translate(i*41,84);
     g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.lineTo(14,163);g.lineTo(0,175);g.lineTo(-14,163);
     g.closePath();g.clip();
     rect(-14,0,28,170,['#812127','#9b7b3a','#214462','#3e4730'][(i+3)%4]);
     for(let k=1;k<10;k++)line(-14,k*19,14,k*19-16,k%2?5:2,'#dfd9b3');
     g.restore()
    }
    rect(-172,79,344,5,gold)
   }else{
    oval(-40,205,97,97,'#ce9c68');oval(34,151,73,73,'#6b8677');
    rect(-99,277,198,61,'#dbceb3');jacket(0,99,1.61,'#e7e5de',false)
   }
   g.restore();
   for(const x of [217,831,1236,1819]){
    if(abs(x-middle)<305&&((x<1024&&eyes)||(x>1024&&suit)))continue;
    if(abs(x-aisle)<155)continue;
    const o=x+R()*69-37;
    if(eyes){
     rect(o-126,284,252,71,'#66432f');rect(o-126,220,252,67,'#f3ddba');
     rect(o-128,262,256,4,gold);
     for(let i=0;i<4;i++){
      const u=o-93+i*62,k=(R()*29)|0;
      rect(u-26,253,52,8,'#fff4db');rect(u-7,255,14,2,'#b9a57b');
      g.save();g.translate(u,242);g.scale(1.5,1.43);pair(0,0,k);g.restore()
     }
    }else if(bags){
     rect(o-107,314,219,34,'#7f7d75');rect(o-108,310,222,5,'#f9f2df');
     for(let i=0;i<3;i++)luggage(o-65+i*65,308,57,82+R()*32,['#1e2126','#365046','#c2bdb4','#5b6977'][(Math.floor(o)+i)%4],true)
    }else{
     oval(o,345,68,7,'#24141460');rect(o-40,341,80,4,gold);
     for(const k of [-1,1])line(o+k*13,232,o+k*18,339,27,suit?'#645749':'#a3795b');
     rect(o-9,126,18,31,'#bba687');
     jacket(o,138,1.23,suit?(o>900?'#27384c':'#8f7959'):o>900?'#b96537':'#eeece1',suit)
    }
    light(o,180,154,'#fff8dc50')
   }
   g.restore()
  }
 })
}

// options.indoor builds the same block inside the walkable village stack
// (villageLevels.js), where the escalator wells stay open and the walk
// masks replace the street collision.
export function meiji(scene,block,kind,x,z,w,d,{indoor=false}={}){
 const village=kind==='village';
 const {box,quad,beam,solid,panel,finish}=facadeTools(scene,block,village?'明治安田ヴィレッジ':'丸仲WALK',x,z,0);
 const {lathe,slab,display,arch,wallLamps,door,lantern,opal}=frontage({box,quad,beam,panel},surface);
 const {label,bake}=lettering(scene,x,z);
 const tile=masonry(false),bronze=glass('bronze'),sky=glass('sky');
 const wash=surface('my-shade',128,128,(g,w,h,r)=>{
  const t=g.createRadialGradient(64,64,5,64,64,64);t.addColorStop(0,'#15120fe0');t.addColorStop(.5,'#161922a0');t.addColorStop(1,'#18162200');
  r(0,0,128,128,t)
 });
 wash.transparent=true;wash.depthWrite=false;wash.opacity=.58;
 function shade(X,Z,w,d,h=.217){
  paving(X-w/2,Z-d/2,X+w/2,Z+d/2,h,white,wash,w,d)
 }
 const stoneFloor=surface('my-granite',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#897f71');
  for(let i=0;i<6;i++)for(let k=0;k<8;k++){
   const x=i*w/6,y=k*64,v=205+round(R()*21);
   r(x+1,y+1,w/6-1.55,62.9,'rgb('+v+','+(v-6)+','+(v-18)+')');
   r(x+2,y+2,w/6-3,1,'#ffeddc72')
  }
  for(let i=0;i<16500;i++)r(R()*w,R()*h,1+R()*4,1+R()*2,R()<.52?'#69564319':'#fffee11b');
  for(const n of [0,1])for(const t of [4,9]){
   r(n?w-t:t,0,t===4?3:1,h,'#6d624d');
  }
 },true);
 // Profiles fitted to Chiyoda PLATEAU blocks (87×120 and 89×104 m).
 // Extra space at podium level is reserved for pedestrian and follow-camera clearance.
 const west=-w*(village?.48:.49),east=w*.484,north=-d*.488,south=d*.485;
 const laneX=w*(village?2.7/87:3.8/89),half=min(5.2,w*.0545);
 const left=laneX-half,right=laneX+half;
 // Common plinth, paving, recessed shop frontages and projecting lintels.
 function paving(x1,z1,x2,z2,h,col,m=tile,u=5,v=5){
  quad([x1,h,z2],[x2,h,z2],[x2,h,z1],[x1,h,z1],col,m,(x2-x1)/u,(z2-z1)/v)
 }
 if(village){
  // The plinth leaves the escalator well open down to B1.
  const {end,start,front,back}=LB;
  paving(-w*.5,-d*.5,w*.5,front,.168,0xd6d2c8);paving(-w*.5,back,w*.5,d*.5,.168,0xd6d2c8);
  paving(-w*.5,front,end,back,.168,0xd6d2c8);paving(start,front,w*.5,back,.168,0xd6d2c8)
 }else paving(-w*.5,-d*.5,w*.5,d*.5,.168,0xbdbeb6);
 function planter(X,Z,r=.55){
  // Glazed tapering ceramic pots, radial fronds with a brighter central vein.
  shade(X,Z,3.8*r,3.8*r);
  lathe(X,Z,[[.2,.71*r],[.3,.79*r,steel],[.89,r,0x52665b],[.96,r,gold],[.99,.85*r,0x665844],[.97,.02,0x352f28]],9);
  for(let j=0;j<26;j++){
   const a=j*2.4,reach=r*(.38+(j%7)*.204),high=1.55+.24*cos(j*3.7);
   const point=(t,y,u)=>[X+reach*t*sin(a)+u*cos(a),y,Z+reach*t*cos(a)-u*sin(a)];
   const blade=[[.02,.956,.006],[.15,high*.38+.68,.051],[.48,high,.074],[.85,high-.09,.056],[1,high-.28+.16*cos(j),.002]];
   const c=j%3===0?0x436c46:j%3===1?0x6c913f:0x3c6546;
   for(let k=1;k<blade.length;k++){
    const [t,y,u]=blade[k-1],[v,h,f]=blade[k];
    const a0=point(t,y,u),b0=point(t,y,-u),a1=point(v,h,f),b1=point(v,h,-f);
    quad(a0,a1,b1,b0,c);quad(b0,b1,a1,a0,k<3?0x41603b:0x7e9c56)
   }
  }
 }
 function ground(a,b,c,e,sides=null){
  const X=(a+b)/2,Z=(c+e)/2,W=b-a,D=e-c;
  solid(X,Z,W,D);
  display(X,Z,W,D,4.97,(side,[u,,v],k)=>{
   if(side===1&&X>0){
    if(village)return v<-d*.3?7:v<0?7:v<d*.24?0:6;
    return v<-d*.31?3:v<0?2:v<d*.16?4:v<d*.314?0:3
   }
   if(village&&X>0){
    if(side===0&&Z<0)return 7;
    if(side===2&&Z>0)return u<.29*w?6:0;
    if(side===3)return v<0?7:v<.2*d?5:6
   }
   if(!village&&side===1&&X<0&&Math.abs(v-.165*d)<5)return 5;
   if(!village&&side===3&&X>0&&Math.abs(v)<6)return 5;
   return (side*3+k*2+(X<0?2:1)+(village?1:0))%5
  },sides);
  if(sides)return;
  slab(X,.32,Z,W+.32,.36,D+.32,.56,steel);
  slab(X,4.95,Z,W+.8,.32,D+.8,.65,steel);
  for(const s of [-1,1]){
   const n=round(W/6),m=round(D/6);
   for(let j=0;j<=n;j++)box(a+W*j/n,2.58,Z+s*D/2,.42,4.8,.53,shadow);
   for(let j=1;j<m;j++){
    const px=X+s*W/2,pz=c+D*j/m;
    if((s<0&&X>0)||(X<0&&s>0)){
     lathe(px,pz,[[.14,.34],[.5,.34,steel],[.59,.29,gold],[4.48,.254,stone],[4.63,.35,gold],[4.91,.37,steel]],7)
    }else box(px,2.58,pz,.53,4.8,.42,shadow)
   }
  }
 }
 function portal(X,Z,a,i,W=7){
  const nx=sin(a),nz=cos(a);
  slab(X+nx,3.85,Z+nz,abs(nx)*2.4+abs(nz)*(W+.65),.21,abs(nx)*(W+.65)+abs(nz)*2.4,.64,steel);
  slab(X+nx,3.74,Z+nz,abs(nx)*2.16+abs(nz)*(W+.53),.07,abs(nx)*(W+.53)+abs(nz)*2.16,.48,gold);
  label(i,X+nx*2.235,4.175,Z+nz*2.235,W,.92,a);
  if(i===1||i===2)panel(X+nx*.08,1.95,Z+nz*.08,3.74,3.35,a,white,glass('post'),.5,.42);
  door(X+nx*.11,Z+nz*.11,a,3.6,3.5);wallLamps(X,Z,a,W*.39);
  for(const j of [-1,1])box(X+nx*1.67+j*nz*W*.35,3.68,Z+nz*1.67-j*nx*W*.35,.33,.06,.33,white,opal)
 }
 function eastShop(i,Z,W,shade){
  // Cloth valance and curved metal ribs seen from Naka-dori.
  const R=1.29,canopy=(k,t)=>[east+.06+R*sin(k*H/7),3.06+.82*cos(k*H/7),Z-t];
  for(let j=0;j<7;j++){
   const a=canopy(j,-W/2),b=canopy(j,W/2),c=canopy(j+1,W/2),d=canopy(j+1,-W/2);
   quad(a,d,c,b,shade);quad(b,c,d,a,shade);
   for(let t of [-W/2,W/2])beam(canopy(j,t),canopy(j+1,t),.043,steel)
  }
  box(east+R+.05,3,Z,.062,.247,W,shade);
  box(east+R+.052,2.925,Z,.074,.043,W,0xf3ddae);
  label(i,east+.36,4.35,Z,min(7,W*.78),1.03,H);
  door(east+.02,Z,H,2.74,3.13)
 }
 function bench(X,Z){
  solid(X,Z,1.45,3.92);
  shade(X,Z,3.6,6.7);
  for(let t of [-1,1])slab(X,.424,Z+t*1.32,1.28,.41,.35,.12,0x61594b,undefined,5,1);
  for(let i=-2;i<=2;i++)box(X+i*.282,.676,Z,.262,.112,4.04,0x96613a);
  for(let t of [-1,1])beam([X-.66,.57,Z+t*1.32],[X+.66,.57,Z+t*1.32],.129,steel)
 }
 function monument(a,b,c,e){
  const W=b-a,D=e-c,X=(a+b)/2,Z=(c+e)/2;
  solid(X,Z,W+1.84,D+1.84);
  slab(X,2.91,Z,W,5.6,D,.75,white,tile,6.5);
  box(X,15.51,Z,W-.75,19.7,D-.75,white,glass('post'),6,7.88);
  box(X,28.35,Z,W,6.2,D,white,tile,8,4);
  // Stylobate, layered entablature, attic windows, and flat roof lantern.
  for(const [y,h,t,col] of [[.52,.6,.82,shadow],[5.25,.36,.81,shadow],[5.55,.24,1,stone],[25.34,.5,1,shadow],[25.76,.37,1.16,stone],[26.17,.26,1.39,shadow],[26.46,.34,1.68,stone],[30.68,.45,.56,shadow],[31.1,.44,1.1,stone]]){
   box(X,y,Z,W+t*2,h,D+t*2,col);
  }
  box(X,31.6,Z,W*.77,.6,D*.76,white,tile,6,5);
  box(X,32,Z,W*.78,.24,D*.77,shadow);
  box(X,33.96,Z,W*.52,3.96,D*.43,0xc7c3b7);
  box(X,35.93,Z,W*.53,.14,D*.44,0xa6a497);
  for(const a0 of [0,H]){
   const nx=sin(a0),nz=cos(a0),L=abs(nx)>.5?D:W;
   const n=max(5,round((L-5)/5.4)),step=(L-5)/n;
   const px=(o,t)=>X+nx*((abs(nx)>.5?W:D)/2+t)+nz*o;
   const pz=(o,t)=>Z+nz*((abs(nx)>.5?W:D)/2+t)-nx*o;
   for(let j=0;j<=n;j++){
    const o=step*(j-n*.5),U=px(o,.33),V=pz(o,.33);
    if(j===0||j===n){
     box(px(o,.01),15.4,pz(o,.01),abs(nx)*1.92+abs(nz)*4.97,19.5,abs(nz)*1.92+abs(nx)*4.97,white,tile,7,5)
    }else{
     const sides=16;
     for(let k=0;k<sides;k++){
      const r=k*2*PI/sides,s=(k+1)*2*PI/sides;
      const p=(a,h,r)=>[U+r*sin(a),h,V+r*cos(a)];
      quad(p(r,6.38,.86),p(s,6.38,.86),p(s,23.6,.68),p(r,23.6,.68),k%2?stone:0xdcd5c5)
     }
     // Rounded marble bases and flared, stepped capital profiles.
     lathe(U,V,[[5.68,1.03],[6.12,1.03,stone],[6.23,.89,shadow],[6.38,.95,stone],[6.48,.86,shadow]],9);
     lathe(U,V,[[23.59,.69],[23.77,.8,shadow],[24.24,.96,stone],[24.53,1.15,stone],[24.69,1.09,shadow],[24.8,1.18,stone]],9);
     box(U,24.99,V,2.5,.38,2.5,stone);
    }
    if(j===n)continue;
    const offset=o+step/2;
    panel(px(offset,.04),28.42,pz(offset,.04),step*.58,2.54,a0,white,glass('post'),.26,.48);
    panel(px(offset,.04),2.88,pz(offset,.04),step*.61,3.62,a0,white,glass('post'),.26,.5);
    for(let k=0;k<4;k++){
     const h=9.45+3.93*k;
     box(px(offset,-.27),h,pz(offset,-.27),abs(nz)*step+abs(nx)*.54,.64,abs(nx)*step+abs(nz)*.54,shadow)
    }
   }
  }
  portal(X,e,0,1,7.8)
 }
 const tools={box,beam,quad,panel,solid,lathe,slab,opal,surface,shade,paving,tile,stoneFloor,arch,door,display,label,glass,planter,wallLamps};
 const lot={west,east,north,south,left,right,laneX};
 function villageBlock(){
  const cross=-30.9,A=-37.548,B=-15.2;
  const southWing=d*.459;
  monument(west,left,B,south);
  // North side: a contained, glazed vestibule, not an open continuation
  // of the arcade. Keep the west shop display and escalator void clear.
  ground(west,-17.5,north,A,[0,3]);
  ground(right,east,north,A,[0,1]);
  ground(right,east,B,southWing);
  solid((left-17.5)/2,(north-46.3)/2,left+17.5,-46.3-north);
  const width=east-right, depth=southWing-north;
  // The front skin returns 2m into a glazed slot. Avoid running horizontal
  // floor bands across the door or through the inclined escalator enclosure.
  function podium(a,b,z0,z1,western=false){
   const X=(a+b)/2,Z=(z0+z1)/2,W=b-a,D=z1-z0;
   const base=western?10.31:5.11;
   box(X,(base+30.81)/2,Z,W,30.81-base,D,white,sky,12.15,17.1);
   if(western){
    box((a-17.5)/2,7.71,Z,-17.5-a,5.2,D,white,sky,12.15,17.1);
    box((-17.5+b)/2,7.71,z1-.138,b+17.5,5.2,.276,white,sky,12.15,17.1)
   }
   for(const h of [5.58,10.1,28.15,30.92]){
    box(X,h,z1,W+.9,.86,.96,stone);
    for(const k of [-1,1])if(!western||k<0)box(X+k*W/2,h,Z-1,.94,.86,D+2,stone)
   }
   const n=round(W/6.4),m=round(D/6.4);
   for(let j=0;j<n;j++)box(X+W*((j+.5)/n-.5),18,z1+.2,.95,25,.85,stone);
   for(let k of [-1,1])if(!western||k<0)for(let j=0;j<m;j++)box(X+k*(W/2+.2),18,Z+D*((j+.5)/m-.5),.85,25,.95,stone)
  }
  podium(west,right,north+2,A,true);
  // Leave the entire cross-street span open under the glass trusses.
  podium(right,east,north+2,A);
  podium(right,east,B,southWing);
  for(const edge of [east,west])box(edge,17.95,north+1,.8,25.7,2.32,stone);
  villageWest(tools,{...lot,A,B});
  villageFront(tools,lot);
  villageHall(tools,{...lot,A});
  villageEntry(tools,lot);
  villageStairs(tools,{left,A,indoor});
  // Deep blue curtain walls with a setback crown and emphatic corner piers.
  const X=(right+east)/2-2,Z=-d*.011,W=width*.9,D=d*.674;
  box(X,87.4,Z,W,112,D,white,glass('blue'),12.8,16);
  for(let s of [-1,1]){
   for(let j of [-1,1])box(X+s*(W/2-.6),88,Z+j*(D/2-.55),1.65,113.5,1.62,0xa7b4b6);
   for(let j=-1;j<=1;j++)box(X+s*(W/2+.12),87.45,Z+j*D*.25,.56,112,1.07,0xa0b1b4);
  }
  for(let j=1;j<=28;j++)box(X,31.4+j*4,Z,W+.37,j%7?.22:.65,D+.37,j%7?0x83989d:0xb6c2c1);
  box(X,145.1,Z,W*.86,3.4,D*.91,0xb6c3c1);
  // Western curtain wall viewed over the historic cornice. The alternating
  // width of the uprights is more visible than horizontal floor plates.
  const towerGlass=surface('village-tower-west',1024,1024,(g,w,h,r,R)=>{
   for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=i*128,y=j*128;
    const g1=g.createLinearGradient(x,y,x+8,y+128);
    const pale=R()>.42;
    const sky=pale?['#5175a0','#7293b4','#5f84aa','#436486']:['#405c81','#6486aa','#466892','#395678'];
    sky.forEach((c,k)=>g1.addColorStop([0,.39,.70,1][k],c));
    r(x,y,128,128,g1);r(x,y,128,5,'#243959');r(x,y+5,128,2,'#bbccdf');
    r(x,y+88,128,18,'#35517695');r(x,y+85,128,3,'#244264');
    r(x+62,y,4,128,'#334e6b');r(x+66,y,2,128,'#afc3d3');
    if(R()>.76)r(x+9,y+74,42,3,'#bfcdda94')
   }
  });
  const face=X-W/2,span=D-5.99;
  panel(face-1.01,87.35,Z,span,112,-H,white,towerGlass,2,3.5);
  for(let i=0;i<=16;i++){
   const z=Z+span*(i/16-.5),w=i%2===0?1.095:.30;
   box(face-1.14,87.45,z,.36,112.13,w,i%2?0xa2b8cd:0xe3e6ea);
   if(i%2===0)box(face-1.334,87.45,z-w*.46,.058,112.08,.069,0xb3c4d8)
  }
  box(face-1.04,143.67,Z,.94,.47,span+1.45,0xdee3e7);
  atrium(tools,{...lot,A,B,cross,southWing});
  for(let [i,z0,c] of [[5,-.384,0x823f2d],[6,-.061,steel],[4,.112,0x8ebcb8],[7,.347,0x645340]])eastShop(i,d*z0,min(13,.125*d),c);
 }
 function northBlock(){
  const seam=-d*(14/104);
  const brick=masonry(true);
  function office(a,b,c,e,style){
   const X=(a+b)/2,Z=(c+e)/2,W=b-a,D=e-c;
   const red=style===0,off=style===1,facade=red?brick:tile,color=off?0xb6b6b2:0xf6f2ed;
   const steps=red?10:9,h=red?38.27:off?37.27:32.27,dy=h/steps;
   ground(a,b,c,e);
   box(X,h*.5+5.1,Z,W,h,D,white,red?bronze:sky,11.5,dy*4);
   for(let j=0;j<=steps;j++){
    box(X,5.16+dy*j,Z,W+.43,j?1.04:1,D+.43,color,facade,3.9,3.2)
   }
   for(let k of [-1,1]){
    const n=round(W/(red?3.74:4.65)),m=round(D/(red?3.74:4.65));
    const t=red?1.18:.51;
    for(let j=0;j<=n;j++)box(a+W*j/n,h/2+5.17,Z+k*D/2,t,h,.68,color,facade,3.9,3.2);
    for(let j=1;j<m;j++)box(X+k*W/2,h/2+5.17,c+D*j/m,.65,h,t,color,facade,3.9,3.2);
   }
   box(X,h+5.86,Z,W+.93,.46,D+.93,off?0xa2a59d:0xded6c6);
   box(X,h+7.9,Z,W*.69,3.78,D*.67,color,facade,4,4);
   for(let k of [-1,1])box(X+k*W*.26,h+10.18,Z,W*.17,1.1,D*.63,0x848987);
  }
  office(west,left,seam+.52,south,0);
  office(west,left,north,seam-.52,1);
  nakadori(tools,lot);
  const mid=(seam+south)/2;
  portal(left,mid,H,10);portal(west,mid,-H,10);portal(right,0,-H,11);
  portal((west+left)/2,south,0,10);
  label(16,left+.33,3.6,d*.338,6,1.36,H);
  // The east wall has twelve masonry bays. Register every door, transom
  // and valance to a complete opening, not a fraction of the lot depth.
  const bay=(south-north)/12, opening=bay-1.04;
  const stock=nakaRetail();
  const sheen=surface('naka-frontage-glass',512,256,(g,w,h,r,R)=>{
   const grad=g.createLinearGradient(0,0,0,h);
   for(let [k,c] of [[0,'#19314397'],[.35,'#7ea0ac55'],[.69,'#49606472'],[1,'#233a43a4']])grad.addColorStop(k,c);
   r(0,0,w,h,grad);
   for(let i=0;i<8;i++)r(i*64,0,5,h*.47,'#e2eef844');
   for(const y of [42,81])r(0,y,w,5,'#2c444641');
   r(0,166,w,2,'#e5f1f060');r(0,172,w,1,'#e9f2fa60')
  });
  sheen.transparent=true;sheen.depthWrite=false;
  for(const [row,start,main,i,c] of [[-1,0,1,13,0x34342d],[0,2,3,14,0x463423],[1,4,4,18,0xe1d9c9],[2,6,6,19,0x2e2926],[3,8,8,15,0x392b20],[-1,10,10,12,0x9c3825]]){
   for(const k of [start,start+1]){
    const Z=north+(k+.5)*bay;
    if(row<0){
     if(k===main)eastShop(i,Z,opening-.05,c);
     continue
    }
    // A continuous pocket of light behind each window. Existing stock at
    // the back of the block is screened out, including at oblique angles.
    const x=east+.094,trim=row===1?0xc2b99d:row===2?0x262722:0x49382c;
    panel(x,2.059,Z,opening+.06,3.53,H,white,stock,.498,.248,(k===start?.501:.001),.751-row*.25);
    box(x+.083,.329,Z,.272,.139,opening+.02,trim);
    box(x+.119,4.197,Z,.29,.875,opening+.02,row===0?0x192a45:c);
    panel(x+.292,2.064,Z,opening,3.354,H,white,sheen,.98,1,.01);
    for(const s of [-1,1]){
     for(const u of [opening*.5-.039,1.24]){
      box(x+.21,2.069,Z+s*u,.273,3.457,.087,trim);
      box(x+.353,2.069,Z+s*u,.029,3.458,.018,0xbba980)
     }
     box(x+.203,2.07,Z+s*2.569,.167,3.398,.045,trim)
    }
    for(const y of [.453,3.36,3.767])box(x+.25,y,Z,.173,.079,opening,trim);
    if(main===k){
     const logoW=row===2?2.75:row===1?3.21:4.33;
     // Give the hanging lettering a full return, clear of the brow below.
     box(x+.32,4.257,Z,.17,.689,logoW+.045,trim);
     label(i,x+.419,4.257,Z,logoW,.679,H);
     door(x+.32,Z,H,2.425,3.251);
     box(x+.368,3.544,Z,.482,.107,2.708,trim);
     for(const s of [-1,1])box(x+.39,3.483,Z+s*.941,.177,.027,.181,white,opal)
    }
    if(row!==1){
     const dx=row===2?.42:row===3?.535:.572;
     box(x+dx*.48,3.739,Z,dx,.078,opening,trim);
     box(x+dx,3.725,Z,.05,.117,opening,trim);
     for(const s of [-1,1])beam([x+.122,3.991,Z+s*3.35],[x+dx,3.748,Z+s*3.35],.033,steel)
    }
   }
  }
  // Timber decking and trees at both sides of a continuous walkable path.
  const wood=surface('my-deck',256,256,(g,w,h,r,R)=>{
   for(let i=0;i<16;i++){
    r(0,16*i,w,16,'#47342a');r(0,16*i,w,14,R()<.6?'#aa825b':'#96704c');
    for(let j=0;j<16;j++)r(R()*w,16*i+R()*14,R()*90,1,'#ffe5ba29')
   }
  },true);
  const leaf=surface('my-foliage',512,512,(g,w,h,r,R)=>{
   for(let j=0;j<70;j++){
    const a=R()*2*PI,l=R()**.6*190,X=256+l*cos(a),Y=256+l*sin(a);
    for(let k=0;k<115;k++){
     const b=R()*2*PI,o=R()**.58*52;
     g.fillStyle=['#386632','#53803b','#718e3c','#8ba74c','#acc261'][Math.min(4,Math.floor(R()*2.8+(490-Y)/205))];
     g.beginPath();g.ellipse(X+cos(b)*o,Y+sin(b)*o,4+R()*6,3+R()*3,b,0,2*PI);g.fill()
    }
   }
  });
  leaf.alphaTest=.42;leaf.side=T.DoubleSide;
  function tree(X,Z,i){
   shade(X,Z,4.54,5.92);
   lathe(X,Z,[[.21,.81],[.29,.85,0x484339],[.69,.99,0x7f7360],[.78,.99,0x978573],[.82,.84,0xb8a992],[.81,.04,0x403930]],12);
   solid(X,Z,1.95,2.45);
   const top=4.22+(i%3)*.44;
   beam([X,.76,Z],[X,top,Z],.22,0x614637);
   for(let j=0;j<5;j++){
    const t=j*2.4+i*.86,n=X+1.16*sin(t),p=Z+1.16*cos(t);
    beam([X,2.24+j*.31,Z],[n,top+j*.21,p],.108,0x6e5041);
    panel(n,top+j*.37,p,3.2,3.38,t,white,leaf);
    panel(n,top+j*.37,p,3.3,3.32,t+H,j%2?0xcddbaf:0xe3e8ce,leaf);
    panel(X+.42*sin(t),1.09,Z+.7*cos(t),1.49,.88,t,0xb8cf8c,leaf)
   }
   panel(X,top+1.54,Z,4.4,3.6,H,white,leaf);panel(X,top+1.54,Z,4.4,3.6,0,white,leaf)
  }
  paving(left,north,right,south,.185,0xe7e6df,stoneFloor,half*2,6);
  for(const s of [-1,1]){
   const U=laneX+s*half*.63;
   planter(U,south-3.79,.55);solid(U,south-3.79,1.1,1.1);
   planter(U,north+3.79,.55);solid(U,north+3.79,1.1,1.1)
  }
  for(const s of [-1,1]){
   const X=laneX+s*half*.63,Z=s>0?south:north;
   paving(X-half*.27,north+2,X+half*.27,south-2,.202,white,wood,3.4,3.3);
   box(laneX+s*(half-.52),1.64,Z,.3,2.94,.26,steel);
   lantern(laneX+s*(half-.52),3.36,Z,.79);
   const U=laneX+s*(half-1.81);
   box(U,2.56,Z,2.68,.75,.14,0x284239);
   for(const k of [-1,1])label(9,U,2.56,Z+k*.09,2.62,.698,k===1?0:PI);
   for(let j=0;j<7;j++){
    const z0=d*(j-3)*.129;
    if((s===1&&j===3)||(s===-1&&j===4))continue;
    tree(X,z0,j+(s>0?1:0));
    if((j+(s>0?1:0))%2===1){
     const u=X+s*.59,v=z0-1.88;
     lathe(u,v,[[.2,.19],[.42,.19,steel],[.59,.088,steel],[3.16,.059,0x394039],[3.24,.18,gold]],7);
     lantern(u,3.57,v,.86)
    }
    if(j!==6&&d>76)bench(X,z0+d*.06)
   }
  }
 }
 if(village)villageBlock();else northBlock();
 finish();bake()
}
