// The station, paths and actor share the same metre grid. True north
// is 14 degrees west of the top edge of this sheet.
import {lowerWalk} from '../sim/oteTower.js';
import {railLoops,railGates,railName,atmBay,railPaths,paidWalk,oteShops,d6,loft} from '../sim/rail.js';
import {gridBearing} from '../sim/survey.js';

const metro='#81d4ff',jr='#a9df93',maru='#ffafa2';
// The last two numbers are preferred *label* centres for the overview.
// The pins themselves always use the same coordinates as the walk.
const stops=[
 [-325.9,-722,'JAビル B1','C2b 経由',null,'n',114,144],
 [-251.8,-542.6,'C6a よいまち','大手町パークビル',null,'w',104,330],
 [118,-251,'オアゾ B1','東京駅へ',null,'w',439,662],
 [104,-138,'地下北口','新丸ビルへ',null,'w',413,739],
 [-209,-122,'二重橋前駅へ','','#86e1cc','s',230,820],
 ...railGates.map(([x,z,,,code,gate])=>[x,z,...gateLabel(code,gate)]),
 [-221,-478,'C11 千代田線','日比谷通り方面改札','#9ee2b1','w',106,418],
 [-12,-475,'OOTEMORI B2','森のプラザ（推定）',null,'e',598,461]
];

function gateLabel(code,gate){
 switch(code){
  case 'JR':return ['JR 東京駅',gate,jr,'s',623,819];
  case 'T09':return ['T09 東西線',gate,metro,...({
   '東改札':['s',645,603],'中央改札':['s',466,593],'西改札':['s',310,592]
  })[gate]];
  case 'M18':return ['丸ノ内線・半蔵門線',gate,maru,'e',590,392];
  case 'Z08':return ['Z08 半蔵門線',gate,'#c8b8ff',...(gate==='皇居方面改札'?['n',295,280]:['n',360,145])];
  case 'I09':return ['I09 都営三田線',gate,'#9dbdff','w',105,({
   '大手町方面改札':581,'丸の内方面改札':670,'行幸通り方面改札':748
  })[gate]];
  case 'C11':return ['C11 千代田線',gate,'#9ee2b1','w',103,498]
 }
}
// Context only. M18 extends from the southern transfer at room 654
// towards room 28 (Kamakurabashi end). Only the short M18 platform
// section by the 2-chome entrance is walkable.
const mAxis=[[7,-681],[12,-553]],zAxis=[[-48,-583],[35,-587]];
const limits=[Infinity,-694,-Infinity,-Infinity];
for(const loop of railLoops)for(const [x,z] of loop){
 limits[0]=Math.min(limits[0],x);limits[1]=Math.min(limits[1],z);
 limits[2]=Math.max(limits[2],x);limits[3]=Math.max(limits[3],z)
}

export function railSheet(x,z,zoom){
 const [w,n,e,s]=limits,all=zoom===2;
 const scale=all?Math.min(580/(e-w),590/(s-n)):zoom===1?7:2.35;
 // Follow the player, using the space beyond a terminal to show more of
 // the approach. Keep the marker on the registered point at every zoom.
 const center=(p,min,max)=>{
  const mid=(min+max)/2,pad=Math.min(170/scale,(max-min)/2);
  return all?mid:Math.min(max-pad,Math.max(min+pad,p))
 };
 const cx=center(x,w,e),cz=center(z,n,s);
 const xy=([u,v])=>[375+(u-cx)*scale,480+(v-cz)*scale];
 return {xy,scale,here:xy([x,z])}
}

export function railMap(c,x,z,zoom,{line,text,dot,marker,ink,paper,muted,water,gold,localYaw,font}){
 const {xy,scale,here}=railSheet(x,z,zoom),[u,v]=here;
 const all=zoom===2,detail=zoom===1;
 const width=(s,size)=>{
  c.font='600 '+size+'px '+font;
  return c.measureText(s).width
 };
 text('東京駅・大手町駅',30,47,34,paper,'left');
 text(all?'地下全体図':detail?'現在地周辺':'地下連絡通路',330,48,23,muted,'left');
 c.save();c.setLineDash([8,5]);line(gold,4,[490,48],[524,48]);c.restore();
 text('推定',535,48,21,gold,'left');
 line('#f3a4c3',4,[34,78],[70,78]);text('改札内のりかえ（推定）',84,77,18,'#f3a4c3','left');
 const dx=-Math.sin(gridBearing),dy=-Math.cos(gridBearing);
 line(water,3,[652-16*dx,47-16*dy],[652+19*dx,47+19*dy]);
 line(water,3,[652+8*dx+8*dy,47+8*dy-8*dx],[652+19*dx,47+19*dy],[652+8*dx-8*dy,47+8*dy+8*dx]);
 text('北',695,47,23,water);
 line('#406170',2,[30,92],[720,92]);
 if(all||z< -510){
  text('点線は線路方向の目安',376,77,18,muted,'left');
  text('Z08  B4',595,77,18,'#c8b8ff','left')
 }
 c.save();c.beginPath();c.rect(0,98,750,762);c.clip();
 c.beginPath();
 for(const loop of railLoops){
  c.moveTo(...xy(loop[0]));
  for(let i=1;i<loop.length;i++)c.lineTo(...xy(loop[i]));
  c.closePath()
 }
 c.fillStyle='#385665';c.fill('evenodd');c.strokeStyle='#638796';c.lineWidth=1.6;c.stroke();
 c.save();c.clip('evenodd');
 const avoid=[];
 const planPaths=[...railPaths,...lowerWalk];
 for(const path of planPaths){
  const points=path.map(xy);
  line(water,detail?8:all?4:6,...points);
  if(path===paidWalk)line('#f3a4c3',detail?8:all?4:6,xy([-213.55,-392]),...points.slice(1));
  // Sample long straight segments too. Text must not mask a junction
  // just because the next vertex is off screen.
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[p,q]=points[i];
   const count=Math.ceil(Math.hypot(p-a,q-b)/8);
   for(let j=0;j<count;j++)avoid.push([a+(p-a)*j/count,b+(q-b)*j/count])
  }
 }
 // Mark the estimated joins at the tower and both ends of the C11 walk.
 // Clip each to the actual floor outline.
 c.beginPath();
 for(const [x0,z0,w,h] of [[114,-377,11,127],[-335,-745,126,170],[-330,-575,98,64],[loft.limit,loft.north,-1-loft.limit,loft.south-loft.north],[d6.west,d6.north,d6.door-d6.west,d6.z+d6.half-d6.north],[-27,-530,33,129],[5.8,-593,10.1,44.2],[-25.82,-382.3,48.7,8.4],[-220,-380,13,10],[-233,-576,25,26],[-233,-406,15,25]]){
  const [l,t]=xy([x0,z0]);
  c.rect(l,t,w*scale,h*scale)
 }
 c.clip();c.fillStyle='#584d3b';c.fillRect(0,98,750,762);
 c.setLineDash([11,7]);
 for(const path of planPaths)line(gold,detail?8:all?4:6,...path.map(xy));
 c.restore();
 // At the smaller scales the doorway overlaps the adjacent I09 fare line.
 const cafe=[...oteShops.cafe,'ドトール 都営大手町店（推定）','',gold,'e'];
 const coffee=[loft.base,loft.left+1.15,'スターバックス','大手町ビル店（推定）',gold,'w'];
 const minit=[...oteShops.minit,'ミスターミニット（推定）','','#5bd7fa','e'];
 const platform=[-110,-387,'T09 東西線','ホーム西端（推定）','#f3a4c3','n'];
 const garden=[d6.door,d6.z,'D6 ガーデンタワー','',gold,'w'];
 const shops=[[atmBay.x,atmBay.south-.4,'みずほ銀行 ATM（推定）'],[6,-419.2,'COSTA COFFEE'],[6,-425.6,'bivaco mio mio'],[6,-478.5,'tameals']].map(p=>[...p,'',gold,'e']);
 const ends=[[12,-584,'丸ノ内線 1番線','荻窪方面（推定）',maru,'e'],[15,-378,'東西線 3・4番線','西改札側（推定）',metro,'s']];
 const pins=(detail?[...stops,garden,cafe,minit,coffee,platform,...ends,...shops]:all?stops:[...stops,garden]).map(([a,b,name,gate,color,dir,col,row])=>({
  at:xy([a,b]),name,gate,col,row,shop:shops.some(p=>p[2]===name)||name===coffee[2]||name===cafe[2]||name===minit[2],color:color||gold,dir,d:Math.hypot(a-x,b-z)
 })).filter(({at:[a,b]})=>a>9&&a<741&&b>109&&b<849).sort((a,b)=>a.shop-b.shop||a.d-b.d);
 const busy=[[u,v,all?25:35,all?31:38],...pins.map(({at})=>[...at,13,13])];
 // In the close view the entire fare line, including its rotation,
 // is visible. Reserve the endpoints as well as the centre.
 if(detail)for(const [a,b,yaw,w,code,gate] of railGates){
  const [, ,color]=gateLabel(code,gate),[i,j]=xy([a,b]);
  const dx=Math.cos(yaw)*w*scale/2,dy=-Math.sin(yaw)*w*scale/2;
  busy.push([i,j,Math.abs(dx)+6,Math.abs(dy)+6]);
  for(const [col,r] of [[ink,10],[color,6]])line(col,r,[i-dx,j-dy],[i+dx,j+dy])
 }
 const labels=[];
 if(all||z< -510){
  c.save();
  // Show the line axes as broken, slender strokes, never as a passage.
  c.setLineDash([5,6]);
  for(const [pts,color] of [[mAxis,maru],[zAxis,'#c8b8ff']]){
   line(color,3,...pts.map(xy));
   const [[i,j],[a,b]]=pts.map(xy);
   for(let k=0;k<=12;k++)avoid.push([i+(a-i)*k/12,j+(b-j)*k/12])
  }
  c.restore();
  const [i,j]=xy(mAxis[0]),row=Math.max(142,j+22);
  if(i>=-5&&i<725&&row<768){
   const col=i+154<612?i+154:i-154;
   if(!busy.some(([p,q,r,t])=>Math.abs(col-p)<125+r&&Math.abs(row-q)<37+t)){
    labels.push(['M18 丸ノ内線 B2',col,row-14,21,maru],['鎌倉橋方面改札側',col,row+13,19,paper]);
    busy.push([col,row,123,34]);
    line(maru,2,[i,Math.max(j,112)],[col+(col>i?-103:103),row])
   }
  }

 }

 for(const {at:[a,b],name,gate,dir,color,col,row,shop} of pins){
  const size=shop?21:all?21:24,sub=shop?18:all?19:23;
  const w=Math.max(width(name,size),width(gate,sub))/2+8,h=gate?(all?29:33):19;
  // Try a short leader on the preferred side first. Reserve the entire
  // block in one step so a gate can never be separated from its line.
  const order=new Set([dir,'n','s','e','w']);
  place:for(const gap of [0,24,45,60,76,108,142,180])
  for(const side of gap?order:all?[dir]:[])
  for(const shift of (shop||name.startsWith('D6')||gate==='大手町二丁目方面改札'&&gap)?[0,72,-72]:!gap||side==='e'||side==='w'?[0]:[0,-72,72]){
   const sx=side==='e'?1:side==='w'?-1:0,sy=side==='s'?1:side==='n'?-1:0;
   const i=!gap?col:sx?a+sx*(w+gap):Math.max(w+14,Math.min(736-w,a+shift));
   const j=!gap?row:sy?b+sy*(h+gap):Math.max(h+109,Math.min(849-h,b+shift));
   if(i-w<13||i+w>737||j-h<107||j+h>851)continue;
   if(busy.some(([p,q,r,t])=>Math.abs(i-p)<w+r+4&&Math.abs(j-q)<h+t+4))continue;
   if(avoid.some(([p,q])=>Math.abs(i-p)<w+6&&Math.abs(j-q)<h+6))continue;
   busy.push([i,j,w,h]);
   line('#8daeba',2,[a,b],[i-sx*w,j-sy*h]);
   labels.push([name,i,gate?j-14:j,size,color]);
   if(gate)labels.push([gate,i,j+14,sub,paper]);
   break place
  }
 }
 for(const {at,color,shop} of pins){
  dot(...at,ink,shop?8:11);dot(...at,color,shop?5.5:8);
  if(!shop)dot(...at,ink,3.5)
 }
 // Off-screen wayfinding for the long north-south links. These
 // directions run alongside the passage and never mark extra exits.
 if(!all){
  // The tower fork sits between the two T09 gates. At the nearest zoom
  // both can be outside the viewport, leaving the three arms unlabelled.
  if(detail&&x>=-28&&x<=42&&z>=-442&&z< -375){
   const [,junctionY]=xy([0,-389]);
   for(const [a,b,label,side] of [
    [-213,-386,'← 西改札・千代田線・三田線',-1],
    [80,-393,'中央改札・東改札 →',1]
   ]){
    const [p,q]=xy([a,b]);
    if(p>9&&p<741&&q>109&&q<849)continue;
    const w=width(label,20)/2+7;
    const i=side<0?20+w:730-w;
    const candidates=[junctionY+78,junctionY-88,junctionY+121,junctionY-128];
    for(const j of candidates){
     if(j<122||j>834||busy.some(([u,v,s,t])=>Math.abs(i-u)<w+s+5&&Math.abs(j-v)<20+t))continue;
     if(avoid.some(([u,v])=>Math.abs(i-u)<w+5&&Math.abs(j-v)<20))continue;
     labels.push([label,i,j,20,muted]);busy.push([i,j,w,18]);break
    }
   }
  }
  const ja=x< -207&&z< -575.55,arcade=x>=114.84&&x<=124.57&&z<=-250&&z>=-376.79;
  const tokyo=x>80&&z> -350&&z< -155,marunouchi=z< -384&&z> -539&&Math.abs(x)<45;
  const mita=x< -195&&z> -378;
  const chiyoda=x< -220&&x>=-232.8&&z< -390&&z> -560;
  if(ja||arcade||tokyo||marunouchi||mita||chiyoda){
   const ends=ja?[[-320,-737,'C2b・JAビル'],[-213,-567,'半蔵門線・C6a']]:arcade?[[117,-391,'東西線　大手町駅'],[118,-251,'オアゾ・東京駅']]:chiyoda?[[-182,-572,'半蔵門線　皇居方面改札'],[-218,-356,'都営三田線']]:mita?[[-213,-392,'千代田線 大手町駅'],[-209,-122,'二重橋前駅']]:tokyo?[[195,-377,'東西線　東改札'],[131,-125,'東京駅']]:
    [[5,-551.6,'丸ノ内線・半蔵門線'],[-23.16,-382.23,'東西線・千代田線・三田線']];
   for(const [a,b,title] of ends){
    const [,y]=xy([a,b]);
    if(y>109&&y<849)continue;
    const top=y<=109,j=top?137:823,label=(top?'↑　':'↓　')+title+'方面';
    const w=width(label,21)/2+8;
    for(const i of [726-w,24+w]){
     if(busy.some(([p,q,r,t])=>Math.abs(i-p)<w+r+5&&Math.abs(j-q)<20+t))continue;
     if(avoid.some(([p,q])=>Math.abs(i-p)<w+6&&Math.abs(j-q)<20))continue;
     labels.push([label,i,j,21,muted]);
     break
    }
   }
  }
 }
 for(const label of labels)text(...label);
 marker(u,v,localYaw,all?.8:1);
 c.restore();
 line('#406170',2,[30,866],[720,866]);
 dot(40,909,'#00ba91',8);text('現在地',60,909,22,water,'left');
 const name=railName(x,z);
 text(name,150,909,Math.min(24,400*24/Math.max(1,width(name,24))),paper,'left');
 const metres=[100,50,25,10,5].find(m=>m*scale<=124)??5;
 const end=716,start=end-metres*scale;
 line(muted,2.5,[start,915],[start,924],[end,924],[end,915]);
 text('約 '+metres+' m',(end+start)/2,899,20,muted)
}
