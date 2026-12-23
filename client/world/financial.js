// Otemachi Financial City. Metres on the PLATEAU LOD1 rings; the two small
// features between/along the towers are the atrium and terrace, not offices.
// https://www.otemachi-financialcity.jp/floor_guide/ (north is up, Grand Cube is west)
// https://www.dbj-r.jp/conferencecenter/access.html
// https://www.ntt-f.co.jp/architect/building/otemachi-financial.html
// https://office.mec.co.jp/search/detail/011514/ and /011515/
// https://office.mec.co.jp/grand_cube/gallery.html
// https://www.mec.co.jp/news/archives/mec160427_grancube.pdf
// Shop widths, mullion counts and depths are estimates. The glass atrium
// and the lobbies have visible interiors, but the doors mark the walk limit.
import {facadeTools,surface,masonry} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const {PI,sin,cos,round,abs,max,min}=Math,H=PI/2;
const silver=0xd3d8d6,shadow=0x273338,trim=0x6c7b7f,black=0x19242a,white=0xffffff;

function towerGlass(kind){
 return surface('ofc-glass-'+kind,768,768,(g,w,h,r,R)=>{
  const cube=kind==='cube',north=kind==='north';
  for(let y=0;y<h;y+=128){
   const t=g.createLinearGradient(0,y,0,y+128);
   const tones=cube?['#34434c','#456073','#7692a3','#86a5b6','#2f4351']:
    north?['#3e4546','#596869','#697b82','#819698','#303b46']:
    ['#2a3741','#384f62','#637f95','#89a2ae','#25303d'];
   tones.forEach((c,j)=>t.addColorStop([0,.1,.66,.92,1][j],c));
   r(0,y,w,128,t);
   for(let x=0;x<w;x+=96){
    r(x,y,96,128,R()<.5?'#ffd89d12':'#00091b1d');
    if(R()<.43){
     const end=9+R()*79;r(x,y,96,end,'#e6dfcc40');
     for(let j=5;j<end;j+=4)r(x,y+j,96,1,'#29334444')
    }else if(R()<.64){
     r(x+14,y+26,57,2,'#fff6d688');r(x+26,y+29,57,1,'#fff9ce52')
    }
    r(x,y,4,128,'#213444');r(x+4,y,1,128,'#b1babb');
    if(!cube){r(x,y+103,96,25,'#1a293970');r(x,y+104,96,1,'#bcceda66')}
    if(north){r(x,y+114,96,14,'#827c71');r(x,y+114,96,2,'#bfbcb2')}
   }
   r(0,y,768,6,'#1b2d34');r(0,y+125,768,3,'#bac8c8')
  }
 })
}
function interiors(style){
 return surface('ofc-hall-'+style,1024,512,(g,w,h,r,R)=>{
  const cafe=style==='cafe',salon=style==='salon',glass=style==='light',garage=style==='drive',shop=style==='food'||cafe||salon;
  const t=g.createLinearGradient(0,0,0,h);
  const colors=salon?['#c1d1d1','#c5bfb1','#e5e3d9','#8da0ad','#61676b']:
   cafe?['#181c21','#543728','#9f6e38','#705035','#413831']:
   shop?['#1e2021','#774127','#b48550','#764934','#533c2c']:
   garage?['#171e21','#383b3d','#181b20','#101617','#69686a']:
   glass?['#424c51','#8d9b9d','#a5b3b3','#82705a','#b1ada1']:
   ['#1e2a31','#3e473f','#666658','#8c8473','#6c6a61'];
  colors.forEach((c,j)=>t.addColorStop(j*.25,c));r(0,0,w,h,t);
  if(garage){
   for(let i=0;i<12;i++)for(const a of [-1,1]){
    const p=1/(1+i*.22);r(512+330*p*a-40*p,360-304*p,80*p,6*p,'#fff5c7')
   }
   for(const a of [-1,1]){
    g.beginPath();g.moveTo(512+200*a,435);g.lineTo(512+310*a,512);g.strokeStyle='#f1e8cc';g.lineWidth=6;g.stroke()
   }
   return
  }
  for(let x=0;x<w;x+=128){
   if(glass){
    // Lobby clerestory. Reflections of neighbouring offices fade into the
    // warm interior on the lower panes of the double-height curtain wall.
    r(x+2,106,123,313,x%384===0?'#998570':'#516674');
    for(let j=0;j<9;j++){
     r(x+5,115+j*30,117,6,'#13192557');
     r(x+7,121+j*30,109,2,'#cadbde54')
    }
    for(let i=0;i<3;i++)r(x+41*i+8,107,4,311,'#26333968');
    if(x%256===0)r(x+22,61,55,3,'#fffee894');
    for(let j=0;j<8;j++)r(x+16*j,21,3,67,'#65584984');
    continue
   }
   if(cafe){
    r(x+1,155,126,224,x%384===0?'#705541':'#31281e');
    for(let j=0;j<13;j++)r(x+10*j,156,3.5,231,'#a683594a');
    if(x%256===0){
     r(x+15,190,94,98,'#d1b18f');r(x+19,194,86,90,'#242523');
     for(let i=0;i<7;i++)r(x+26,211+9*i,34+R()*37,2,'#dbbe95')
    }else{
     for(let i=0;i<47;i++){
      g.fillStyle=R()<.5?'#505534':'#7b814a';
      g.beginPath();g.ellipse(x+61+(R()-.5)*87,320-(R()-.2)*111,6,9,5*R(),0,PI*2);g.fill()
     }
    }
    r(x+3,351,117,15,'#ce9157');r(x+50,366,13,73,'#342d27');
    for(const i of [8,91]){
     r(x+i,362,27,33,'#322c28');r(x+i,395,4,46,'#251d1b');r(x+i+23,395,4,46,'#251d1b')
    }
   }else if(salon){
    r(x+2,147,124,304,'#554b45');
    for(let j=0;j<8;j++)r(x+j*16,146,9,303,'#584b41');
    r(x+18,165,92,149,'#1b1c20');r(x+21,168,86,143,'#829599');
    for(const j of [23,102])r(x+j,171,2,135,'#fff5da');
    r(x+9,308,110,8,'#281d19');
    r(x+31,423,66,6,'#bfb8b1');r(x+57,358,14,65,'#777372');
    r(x+18,342,92,27,'#171819');r(x+26,290,76,59,'#242224');
    r(x+47,271,34,18,'#161619')
   }else if(shop){
    r(x+3,172,122,215,'#231f1d');
    for(let j=0;j<4;j++){
     const y=228+49*j;
     for(let u=0;u<10;u++){
      const k=16+R()*17,b=x+7+u*11;r(b,y-k,8,k,R()>.42?'#844623':'#414333');r(b,y-k-6,4,7,'#614435');
      r(b,y-13,8,8,'#d6c49f')
     }
     r(x+4,y,120,4,'#fde0a8');r(x+5,y+4,118,5,'#60422f')
    }
    r(x+1,376,128,64,'#453127');
    for(let u=0;u<20;u++)r(x+2+6.35*u,376,2,64,'#694a31');
    r(x+2,370,125,6,'#b99e79')
   }else{
    r(x+2,165,124,240,x%384===0?'#7c786d':'#35484a');
    if(x%384===0){
     for(let j=0;j<26;j++)r(x+5*j,168,2.5,235,'#514f467f')
    }else{
     r(x+8,179,112,186,'#222d3399');r(x+61,170,7,233,'#131e2385');
     r(x+10,279,105,3,'#b8c5bd66')
    }
    if(x%384===0){
     r(x+19,320,12,98,'#746f5d');
     for(let j=0;j<83;j++){
      g.fillStyle=R()>.45?'#334a37':'#536b46';
      g.beginPath();g.ellipse(x+25+96*(R()-.5),337-130*R(),7,12,3*R(),0,PI*2);g.fill()
     }
     r(x+4,385,46,44,'#898a83')
    }
   }
   if(shop&&!salon){
    r(x+64,0,2,157,'#221712');g.fillStyle='#ffe1aa';
    g.beginPath();g.arc(x+65,162,11,0,2*PI);g.fill()
   }else{r(x+16,98,80,4,'#fff3d1');r(x+44,135,44,2,'#fffcda')}
  }
  for(let j=0;j<14;j++){
   const x=j*82;r(x,0,7,470,'#151d2560');
   for(let i=0;i<12;i++)r(x+7,20+i*24,76,4,'#d8f1ff19')
  }
  const reflected=g.createLinearGradient(0,0,0,h);
  reflected.addColorStop(0,glass?'#99bfdfac':'#769fbd64');reflected.addColorStop(.52,shop?'#29334412':'#2e566030');reflected.addColorStop(1,'#8d9ba451');
  r(0,0,w,h,reflected);r(0,377,w,5,'#f8f5de55');r(0,386,w,2,'#ffffff66');
  for(let j=0;j<5;j++){
   const x=j*w/5;r(x,0,7,h,'#2a333a');r(x+7,0,1,h,'#aeb7bd')
  }
  r(0,462,w,5,'#454749');r(0,505,w,7,'#202932')
 })
}
// One lettering atlas for all five features.
const names=[
 '大手町フィナンシャルシティ','SOUTH TOWER','NORTH TOWER','GRAND CUBE','日本政策投資銀行',
 'BRUSSELS','GARB Cheers','FALAFEL BROTHERS','GREEN BROTHERS','SIAM BBQ',
 'CRAFT BEER MARKET','CLARKE QUAY','Bonne qúela','CARNESIO','鳩乃湯','Looking Good','P   駐車場入口','T-SHIPS','Mother India','上島珈琲店'
];
function letters(){
 return surface('ofc-names',1024,1280,(g,w,h,r)=>{
  names.forEach((name,i)=>{
   const x=(i%2)*512,y=Math.floor(i/2)*128;
   const ink={5:'#5a2c29',6:'#302720',7:'#2d482d',8:'#243d2e',9:'#464234',10:'#231e16',11:'#343434',12:'#843222',13:'#45382f',14:'#202a4a',15:'#473634',16:'#173855',17:'#fafafa',18:'#702524',19:'#312820'};
   r(x,y,512,128,ink[i]||'#25343b');
   g.font='500 '+(i===0?34:i===17?54:46)+'px "Noto Sans CJK JP",Arial,sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=i===17?'#171717':'#f3eee0';
   g.fillText(name,x+256,y+64,471);
  })
 })
}
export function financial(scene,block,b){
 const id=b.id.slice(5,13);
 const cube=id==='1902e359',north=id==='90f04ac4',south=id==='71e4dcdd',atrium=id==='97e17e9d';
 const title=cube?'グランキューブ':north?'ノースタワー':south?'サウスタワー':atrium?'アトリウム':'仲通り側テラス';
 const angle=cube?.09319:.1275;
 const {box,panel,beam,quad,finish,solid}=facadeTools(scene,block,'大手町フィナンシャルシティ '+title,-91.23,-723.75,angle);
 const silverGlass=towerGlass(cube?'cube':north?'north':'south'),stone=masonry(false);
 const local=([x,z])=>[(x+91.23)*cos(angle)-(z+723.75)*sin(angle),(x+91.23)*sin(angle)+(z+723.75)*cos(angle)];
 const ring=b.p.map(local);
 const bound=(p,i)=>[min(...p.map(t=>t[i])),max(...p.map(t=>t[i]))];
 const [x0,x1]=bound(ring,0),[z0,z1]=bound(ring,1);
 // Local horizontal axis follows the viewer's right, v projects outwards.
 function side(x,z,q){
  const a=q*H,c=round(cos(a)),s=round(sin(a));
  const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
  const rect=(u,y,v,w,h,d,col,m,ru,rv)=>box(...pt(u,y,v),abs(c)*w+abs(s)*d,h,abs(s)*w+abs(c)*d,col,m,ru,rv);
  const face=(u,y,v,w,h,col,m,ru,rv,sx,sy)=>panel(...pt(u,y,v),w,h,a,col,m,ru,rv,sx,sy);
  const stop=(u,v,w,d)=>{
   const [X,,Z]=pt(u,0,v);solid(X,Z,abs(c)*w+abs(s)*d,abs(s)*w+abs(c)*d)
  };
  function label(u,y,v,width,h,n){face(u,y,v,width,h,white,letters(),.497,.099,n%2*.5+.0015,1-(Math.floor(n/2)+1)*.1+.0005)}
  function door(u,w,v=.04,head=3.3){
   rect(u,head+.09,v,w,.18,.21,shadow);
   for(let k=-2;k<=2;k++){
    rect(u+k*w/4,head/2,v,.067,head,.098,trim);
    if(k===0)for(const n of [-1,1])rect(u+.134*n,1.28,v+.072,.042,.95,.048,silver)
   }
   for(const y of [1.21,1.28])face(u,y,v+.057,w,.022,silver)
  }
  function canopy(u,y,w,d,col,depth=.27){
   rect(u,y,d/2-.08,w,depth,d,col);rect(u,y-depth/2-.03,d*.49,w-.25,.067,d-.28,shadow);
   const n=round(w/1.6);
   for(let i=0;i<n;i++)rect(u+w*((i+.5)/n-.5),y-depth/2-.076,d*.65,.164,.023,.171,0xffedc8)
  }
  function piers(w,h,n,breadth=.83,offset=0){
   for(let i=0;i<=n;i++){
    const u=offset+(w-breadth)*(i/n-.5);
    rect(u,h*.5,.01,breadth,h,.61,white,stone,breadth,3.8);
    rect(u,.26,.014,breadth+.008,.49,.63,trim);
    stop(u,.15,breadth,.31)
   }
  }
  function storefront(lo,hi,i,y=5.5){
   const u=(lo+hi)/2,w=hi-lo;
   const style=i===17?'salon':[6,7,8,9,12,15,19].includes(i)?'cafe':'food';
   face(u,2.34,.026,w,4.68,white,interiors(style),max(1,round(w/12)));
   rect(u,4.94,.046,w,.68,.25,black);
   const unit=min(3.5,w*.41);
   door(u+w*.2,unit,.108);
   rect(u,3.48,.09,w,.105,.186,shadow);
   const awning=cube?0xb23d21:i===8?0x233e2c:i===5?0x73372a:0x474744;
   canopy(u,3.83,w-.18,cube?2.12:1.26,awning,.16);
   // Mount signs on the outer lip so the canopy cannot clip the name
   // at pedestrian eye level.
   const span=min(w-.66,4.65),v=cube?2.06:1.2;
   rect(u,3.992,v,span+.08,.678,.106,shadow);
   label(u,3.992,v+.06,span,.601,i);
   rect(lo+.125,y*.5,.05,.28,y,.35,shadow);
   rect(hi-.125,y*.5,.05,.28,y,.35,shadow)
  }
  // Naka-dori, planted seating edge and outdoor tables. The centre of
  // the pedestrian way and all of the shop thresholds stay clear.
  function garden(u,d,seed){
   const plants=leaves(surface);
   let value=seed*1079253+937;
   function rng(){value=Math.imul(value,1664525)+1013904223>>>0;return value/4294967296}
   function spray(U,Y,V,W,E,A,tile,col){
    const X=cos(A)*W*.5,Z=sin(A)*W*.5;
    quad(pt(U-X,Y,V-Z),pt(U+X,Y,V+Z),pt(U+X,Y+E,V+Z),pt(U-X,Y+E,V-Z),col,plants,.492,.492,.004+.5*(tile%2),tile<2?.504:.004)
   }
   const w=4.32;
   stop(u,d+.18,w,1.81);
   rect(u,.247,d,w-.14,.379,1.249,0x63615e);
   rect(u,.484,d,w,.213,1.36,0xbebbb0);
   rect(u,.594,d,w-.17,.022,1.15,0x33281e);
   quad(pt(u-4,.149,d+3),pt(u+4,.149,d+3),pt(u+4,.149,d-3),pt(u-4,.149,d-3),white,shadows(surface));
   for(let i=0;i<15;i++)spray(u+(i/14-.5)*3.12,.56,d+rng()-.5,1.31,.7+rng()*.5,i*.96,i%7===0?1:0,white);
   for(let j=0;j<4;j++)rect(u,.576,d+.712+j*.119,w-.15,.077,.106,0x9a7856);
   for(const du of [-1.52,1.52])rect(u+du,.292,d+.87,.1,.529,.445,shadow);
   const h=4.16+.81*rng();
   beam(pt(u,.41,d),pt(u,h,d),.186,0x554536);
   for(let i=0;i<9;i++){
    const a=i*2.4+seed,r=i===0?0:1+rng()*.51,U=u+cos(a)*r,V=d+sin(a)*r,Y=h+(i===0?2.36:.5+rng()*1.05);
    beam(pt(u,h-1.68,d),pt(U,Y,V),.082,0x5c4d3e);
    for(let j=0;j<2;j++)spray(U,Y-1.5,V,3.51,3.15,a+j*H,3,i%3===0?0xb7cebb:0xefeddd)
   }
  }
  function table(u,d){
   stop(u,d,2.16,.91);
   quad(pt(u-1.8,.15,d+1.2),pt(u+1.8,.15,d+1.2),pt(u+1.8,.15,d-1.2),pt(u-1.8,.15,d-1.2),white,shadows(surface));
   rect(u,.883,d,.877,.081,.742,0x947051);
   rect(u,.475,d,.081,.774,.081,shadow);rect(u,.162,d,.528,.12,.528,shadow);
   for(const i of [-1,1]){
    const X=u+i*.766;
    rect(X,.598,d,.467,.052,.44,0xa07856);
    rect(X+i*.221,.817,d,.054,.447,.44,0x76553d);
    for(const j of [-1,1])for(const k of [-1,1])rect(X+j*.2,.328,d+k*.183,.039,.526,.039,shadow)
   }
  }
  // Silver fins on the twins; broader articulated, time-of-day tinted
  // double-skin panels on Grand Cube. Heights of the main roofs are LOD1.
  function tower(w,lo,hi,rows){
   const h=hi-lo,m=(hi+lo)*.5,n=max(4,round(w/(cube?8.24:north?4.12:3.42)));
   const width=w/n;
   const col=q===1?0xeff7ff:q===2?0xcedbe1:q===0?white:0xf5f4f1;
   face(0,m,0,w,h,col,silverGlass,n*(cube?5:2)/8,rows/6);
   for(let i=0;i<=n;i++){
    const u=(w-.18)*(i/n-.5),thick=cube?.28:north?.35:i%3===0?.279:.17;
    rect(u,m,.13,thick,h,.31,north?0xd1cbc4:0xccd5d9);
    face(u,m,.289,thick*.72,h,north?0xd0ccc6:0xe0e3e0);
    if(cube){
     const first=(i%2===0?1:3);
     for(let k=first;k<rows-1;k+=6){
      const y=lo+(k+min(3,rows-k)/2)*h/rows;
      rect(u,y,.28,.34,min(3,rows-k)*h/rows,.228,silver)
     }
    }
   }
   if(cube){
    for(let k=0;k<rows;k++){
     const z=lo+k*h/rows;
     rect(0,z,.052,w,.17,.225,0xa7b5bc)
    }
   }
   rect(0,hi-.165,.036,w,.33,.32,0xd7dcd9);
   rect(0,lo+.105,.051,w,.21,.265,trim)
  }
  return {rect,face,stop,label,door,canopy,piers,storefront,tower,garden,table,pt}
 }
 function rectangle(left,right,top,bottom){
  const x=(left+right)/2,z=(top+bottom)/2,W=right-left,D=bottom-top;
  return [[side(x,bottom,0),W],[side(right,z,1),D],[side(x,top,2),W],[side(left,z,-1),D]]
 }
 function roof(left,right,top,bottom,height,cap){
  const w=right-left,d=bottom-top,u=(left+right)*.5,v=(top+bottom)*.5;
  box(u,height-.225,v,w,.45,d,trim);
  const W=w*.72,D=d*.66;
  box(u,(cap+height)*.5,v,W,cap-height,D,shadow);
  for(const [f,L] of rectangle(u-W*.5,u+W*.5,v-D*.5,v+D*.5)){
   for(let i=0;i<9;i++)f.rect(0,height+(cap-height)*(i+.5)/9,.041,L,.21,.125,trim);
   f.rect(0,cap-.055,.025,L,.11,.23,silver)
  }
 }
 if(south||north){
  const main=south?b.sections[0][1].map(local):ring;
  const [l,full]=bound(main,0),[t,bot]=bound(main,1),ri=north?ring[0][0]:full;
  const fronts=rectangle(l,ri,t,bot),H0=north?13.6:14.9,base=30;
  for(const [k,[f,w]] of fronts.entries()){
   f.tower(w,base+.43,b.h,north?24:28);
   // The two towers have the same full-height vertical cornice and datum.
   f.face(0,(base+H0)/2,-.016,w,base-H0,0xd7dfe5,silverGlass,round(w/1.7)/8,.67);
   f.rect(0,base-.15,0,w,.94,.72,trim);
   f.rect(0,base+.297,.11,w,.233,.91,silver);
   f.rect(0,base-.65,.015,w,.19,.73,shadow);
   const nn=round(w/3.28);
   for(let i=0;i<=nn;i++){
    const x=(w-.28)*(i/nn-.5);
    f.rect(x,(base+H0)/2,.039,.267,base-H0,.47,north?0xbab7ae:0xaeafb0)
   }
   f.rect(0,H0-.13,.035,w,.44,.42,north?0x928e81:0x738088);
   f.rect(0,H0-.44,.039,w,.19,.36,shadow);
   const entrance=north?k===1:k===0;
   const count=round(w/8);
   f.face(0,H0/2,-.104,w,H0,white,interiors('light'),max(1,round(w/15)),1);
   f.face(0,2.394,-.051,w,4.81,white,interiors('hall'),max(1,round(w/10)),1);
   for(let j=0;j<4;j++)f.rect(0,4.65+j*(H0-4.75)/4,-.019,w,.086,.139,0x415056);
   for(let j=0;j<2*count;j++)f.rect((w-.12)*(j/(2*count)-.5),H0/2,-.038,.087,H0,.14,0x4a5961);
   f.rect(0,.19,-.02,w,.38,.15,0x53575b);
   if(!entrance){
    if(south&&k===3){
     // 05 is on the recessed street frontage. 04 is inside to its east.
     const split=ring[5][1]-t;
     f.piers(split,H0,1,.66,(split-w)/2);
     f.storefront(-w/2+.69,-w/2+split-.69,9)
    }else f.piers(w,H0,count,north?.79:.66);
    if(k===1&&south){
     f.canopy(-w*.12,4.677,w*.72,2.9,0xa5b0b4);
     f.door(-w*.108,6.13,.075);
     f.label(-w*.108,4.153,.125,7.36,.74,1)
    }
   }
  }
  if(north){
   // Projecting glazed bay on the east face of the North Tower.
   const [east,w]=fronts[1],z=(ring[2][1]+ring[3][1])/2,center=(t+bot)/2-z,W=ring[3][1]-ring[2][1],depth=full-ri;
   const f=side(full,z,1);
   f.face(0,5.18,0,W,10.36,white,interiors('light'),1.5);
   f.face(0,2.248,.013,W,4.496,white,interiors('hall'),2);
   f.rect(0,10.33,-depth/2,W+.08,.16,depth+.15,0x6c787c);
   f.rect(0,10.61,-depth/2,W+.68,.463,depth+.72,0xbbbbb8);
   f.rect(0,8.17,0,W,.1,.2,trim);
   f.rect(0,5.93,0,W,.1,.2,trim);
   for(const a of [-1,1]){
    const R=side((ri+full)/2,z+a*W/2,a===1?0:2);
    R.face(0,5.21,0,depth,10.42,white,interiors('light'),.6);
    R.rect(0,4.33,0,depth,.24,.15,trim);
    R.piers(depth,10.42,1,.64)
   }
   f.piers(W,10.38,3,.83);
   f.canopy(0,4.49,W+.41,2.33,0x817d72,.394);
   f.door(0,5.71,.02);
   f.label(0,3.828,.12,5.14,.63,2);
   for(const a of [-1,1]){
    const long=w/2-W/2-a*center;
    east.piers(long,H0,max(1,round(long/7)),.82,a*(w/2-long/2))
   }
  }else{
   // South vehicle court, with the garage at the west end and a shallow
   // shelter at the east (entrance plaza) corner.
   const [f,w]=fronts[0];
   f.canopy(1.4,5.14,46.92,4.6,0x969e9f,.39);
   for(const k of [-1,1]){
    f.rect(1.4+k*20.7,2.53,3.92,.84,5.06,.84,white,stone,.84,5);
    f.stop(1.4+k*20.7,3.92,.84,.84)
   }
   f.piers(w,H0,7,.79);
   for(let i=-1;i<=1;i++)f.door(i*(w-.79)/7,5.48,.059,3.58);
   f.label(0,4.21,.14,6.88,.71,4);
   f.label(w/7,4.21,.14,6.1,.71,1);
   const edge=side((x0+l)/2,bot,0),extra=l-x0,deep=bot-ring[5][1];
   edge.face(0,4.01,0,extra,8.02,0xb1a994,stone,2,2);
   edge.face(0,2.42,.01,extra-1.3,4.84,white,interiors('drive'));
   edge.rect(0,4.81,.083,extra,.46,.33,trim);
   edge.label(0,5.55,.096,3.72,.83,16);
   box((x0+l)/2,7.86,bot-deep/2,extra,.32,deep,trim);
   const wf=side(x0,bot-deep/2,-1);
   wf.face(0,4.01,0,deep,8.02,0xa4a4a3,stone,deep/5.5,1.4);
   wf.face(0,6.21,.01,deep,3.65,0x637581,towerGlass('south'),2,.17);
   // Facing east, south is to the right. 03, 02 and 01.
   const shops=[7,6,5];
   shops.forEach((id,i)=>wf.storefront(deep*(i/3-.5),deep*((i+1)/3-.5),id));
   for(const u of [-15.2,-3.6,8.9])wf.table(u,2.24);
   side((x0+l)/2,bot-deep,2).face(0,3.91,0,extra,7.82,0xa9b0b3,stone,1,1)
  }
  roof(l,ri,t,bot,b.h,south?177:154)
 }else if(cube){
  const bottom=(ring[1][1]+ring[4][1])/2,half=(z0+bottom)*.5;
  const faces=rectangle(x0,x1,z0,bottom);
  // Deep glazed entrance on Hibiya-dori, shops on the opposite avenue.
  for(const [q,[f,l]] of faces.entries()){
   f.tower(l,21.01,b.h,27);
   f.rect(0,20.69,-.19,l,.61,.77,silver);
   f.rect(0,20.29,-.27,l,.28,.94,shadow);
   if(q===3)continue;
   f.face(0,10.11,-.086,l,20.22,0xc8d6df,silverGlass,round(l/1.82)/8,.67);
   f.face(0,2.73,-.037,l,5.43,white,interiors('hall'),round(l/12));
   f.rect(0,5.435,.037,l,.263,.317,shadow);
   if(q===1){
    // 11–15 face east. 16 is around the corner, on the northern edge.
    const pos=[-.332*l,-.177*l,-.019*l,.14*l,.307*l,l/2];
    for(let i=0;i<5;i++){
     f.storefront(pos[i],pos[i+1],10+i);
     f.table(pos[i]+2.55,2.48);f.table(pos[i]+5.32,2.51)
    }
    for(let i=0;i<6;i++)f.garden(l*(i/6-.5)+5,6.92,14+i);
    for(let i=1;i<9;i++){
     f.rect(l*(i/9-.5),12.97,.135,.575,14.84,.4,silver)
    }
    f.rect(0,5.53,.62,l,.22,1.61,0xc33824);
    f.rect(0,5.69,.59,l,.105,1.83,shadow)
   }else{
    f.piers(l,20.27,10,.653);
    if(q===2)f.storefront(-.1*(l-.653)+.34,-.34,15);
    for(let k=0;k<3;k++)f.rect(0,8.16+4.06*k,-.018,l,.127,.214,trim)
   }
  }
  // Use full-height piers in a setback reveal. The shadow of the overhang
  // and reflected low buildings are drawn in the glass, independent of GPU.
  const [west,L]=faces[3];
  const main=side(x0+.46,half,-1);
  main.face(0,10.125,0,L,20.25,0xfaf6e5,interiors('light'),5);
  main.face(0,2.46,.064,L,4.92,0xfcfdff,interiors('hall'),6);
  for(let k=0;k<10;k++){
   const u=L*(k/9-.5);
   west.rect(u,10.15,-.119,.892,20.3,.987,white,stone,.89,5.7);
   west.stop(u,.184,.891,.38)
  }
  for(let k=0;k<7;k++)west.rect(0,4.79+k*2.404,-.196,L,.107,.16,0x3f535e);
  for(let k=0;k<=36;k++)west.rect(L*(k/36-.5),10.1,-.269,.082,20.2,.14,0x3b4f56);
  west.canopy(.51,5.32,41,4.06,0xcad3d6,.32);
  for(const a of [-1,1])west.door(a*L/9,5.74,-.151,3.62);
  west.rect(0,4.086,-.141,6.93,.946,.117,black);
  west.label(0,4.09,-.071,6.74,.836,3);
  west.door(0,5.86,-.152,3.47);
  west.face(-L/3,2.458,-.088,L/9-.89,4.916,white,interiors('drive'));
  west.label(-L/3,5.385,-.051,4.02,.741,16);
  for(const i of [-1,1]){
   const end=side(x0+.167,half+i*(L-.06)/2,i===1?0:2);
   end.face(0,10,0,.629,20,white,stone)
  }
  roof(x0,x1,z0,bottom,b.h,170)
 }else if(atrium){
  // High glass slot between towers: a closed curtain wall, framed lobby
  // stair and steel roof trusses visible behind deliberately faint glass.
  const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
  const shell=surface('ofc-light-wash',64,256,(g,W,D,r)=>{
   const t=g.createLinearGradient(0,0,0,D);t.addColorStop(0,'#7196ba');t.addColorStop(.59,'#72929b');t.addColorStop(1,'#3e4a50');r(0,0,W,D,t)
  });
  shell.transparent=true;shell.opacity=.265;shell.depthWrite=false;
  for(const [f,l] of [[side(x1,z,1),d],[side(x0,z,-1),d]]){
   f.face(0,b.h/2,0,l,b.h,white,shell);
   f.face(0,2.01,-.087,l,4.02,white,interiors('hall'),1.7);
   for(let i=0;i<=9;i++)f.rect(l*(i/9-.5),b.h/2,0,.098,b.h,.19,trim);
   for(let i=0;i<10;i++)f.rect(0,4.23+2.69*i,.051,l,.073,.189,trim);
   f.rect(0,4.122,.199,l,.38,.928,shadow);
   f.door(0,5.97,.086);
   f.canopy(0,4.41,l-.52,2.31,0xadb9b6,.29);
   f.label(0,3.6,.155,5.51,.647,0);
   f.rect(0,b.h-.25,.083,l+.35,.52,.29,silver)
  }
  box(x,.019,z,w,.27,d,0xaea599);
  for(let i=0;i<=13;i++){
   const X=x0+w*i/13;
   box(X,b.h-.404,z,.178,.876,d,silver);
   for(const j of [-1,1])beam([X,b.h-.711,z+j*d*.499],[X,b.h-3.34,z],.119,silver)
  }
  for(let i=0;i<9;i++)box(x,b.h-.068,z+d*(i/8-.5),w,.116,.097,silver);
  box(x,b.h-.102,z,w,.053,d,white,shell);
  for(const j of [-1,1]){
   const sidewall=side(x,z+j*d/2,j===1?2:0);
   sidewall.face(0,b.h/2,0,w,b.h,0xb7b3a2,stone,w/8,b.h/7);
   for(let i=0;i<5;i++){
    sidewall.face(0,2.38+i*5.38,.035,w,3.66,0xafb4b1,interiors('hall'),4);
    sidewall.rect(0,4.27+i*5.38,.24,w,.292,.54,0x997b56)
   }
   for(let k=1;k<8;k++)sidewall.rect(w*(k/8-.5),b.h/2,.115,.49,b.h,.61,silver);
   box(x+9.91,10.55,z+j*4.43,3.47,.41,9.31,trim);
   beam([x+27.45,.34,z+2.15*j],[x+11.5,10.48,z+2.15*j],1.32,0x7e8889);
   for(const k of [-.62,.62])beam([x+27.45,1.86,z+2.15*j+k],[x+11.5,12,z+2.15*j+k],.076,shadow)
  }
 }else{
  // The narrow L-shaped low-rise wing covers only the lower west and north
  // facades of the North Tower. Its centre opens onto the atrium.
  const f=side(x0,(z0+z1)*.5,-1),l=z1-z0;
  f.face(0,b.h*.5,-.091,l,b.h,0xebede4,silverGlass,l/13,.49);
  f.rect(0,b.h-.267,0,l,.532,.47,0x989a97);
  f.rect(0,6.03,.196,l,.46,.67,0x595b55);
  for(let j=0;j<3;j++)f.rect(0,8.48+2.49*j,-.02,l,.091,.118,trim);
  for(let k=0;k<=10;k++){
   const u=l*(k/10-.5);
   f.rect(u,11.51,.116,.479,10.08,.47,0xb9b9ac)
  }
  const westDoor= -10.18-(z0+z1)*.5;
  f.face(westDoor,2.88,0,19.42,5.76,white,interiors('hall'),2);
  f.canopy(westDoor,4.77,18.98,2.49,0x999c90,.25);
  f.door(westDoor,7.53,.085,3.88);f.label(westDoor,4.218,.161,7.02,.664,0);
  // North to south: 10, 09, 08, 07. Shop 06 faces the atrium inside.
  const shops=[17,8,18,19],start=-l/2+7.9,span=westDoor-10.02-start;
  shops.forEach((id,i)=>f.storefront(start+span*i/4,start+span*(i+1)/4,id));
  for(const u of [-30,-18,-6,6,17])f.garden(u,5.95,34+u);
  for(const u of [-15.7,-13.1,8.6,11.2])f.table(u,2.29);
  f.face(-l/2+3.95,2.74,0,7.9,5.48,white,interiors('hall'),1.12);
  f.canopy(-12.6,6.439,49.93,2.86,0xbfc5bf,.212);
  const u=ring[3][0],v=ring[2][1];
  box((x0+u)/2,b.h-.163,(z0+z1)/2,u-x0,.326,l,trim);
  box((u+x1)/2,b.h-.163,(z0+v)/2,x1-u,.326,v-z0,trim);
  const back=side((x0+x1)/2,z0,2);
  back.face(0,b.h*.5,0,x1-x0,b.h,0x91a3ae,silverGlass,3.9,.5);
  back.rect(0,b.h-.233,0,x1-x0,.46,.415,trim);
  side((x0+u)/2,z1,0).face(0,b.h*.5,0,u-x0,b.h,0x9fa7a9,stone,1,b.h/6);
  side(x1,(z0+v)/2,1).face(0,b.h*.5,0,v-z0,b.h,0x9fa7a9,stone,1,b.h/6)
 }
 finish()
}
