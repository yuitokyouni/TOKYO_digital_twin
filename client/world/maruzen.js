import {canvasTexture} from '../render/texture.js';
// MARUZEN Marunouchi. The bays, stock and display typography are drawn
// here. Compare the lit columns, open frame and central aisle with
// https://visit-chiyoda.tokyo/app/spot/detail/323
// https://www.enjoytokyo.jp/spot/l_00002146/
// https://book.asahi.com/jinbun/article/14497178
import * as T from '../lib/three.js';
import {storeBounds} from './maruzenLayout.js';
import {facadeTools} from './marunouchi.js';

const {PI,ceil,floor,abs,min,max}=Math,H=PI/2;
const white=0xffffff,warm=0xfff9e6,dark=0x222227,oak=0xb69065,smoke=0x413933;
const sans='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
const serif='"Yu Mincho","Noto Serif CJK JP",Georgia,serif';
const paper=['#f9f6ef','#ede2cf','#fcf7ec','#fffffb','#d5dcd8','#c4d9de','#ffdbb9'];
const colors=['#187171','#d9a533','#284052','#af3139','#eb6240','#7e8e7a','#5f537c','#86bfce','#3963a0','#b38156','#241e20','#6b232f'];
const subjects=['景観','数学','小説','庭と家','旅人','ことば','地図','夕映え','日本史','時間','光学','夜と星','空を読む','短編集','美術','創造','思考','統計','知の形','宇宙','文庫','科学','東京','人間'];
const foreign=['City','NATURE','Origins','ART','Design','JAPAN','Space','Inside','SKY','Poems','WAVES','Logic'];
const choose=(a,r)=>a[floor(r()*a.length)];
// No module-global canvas cache. On the CPU path capture consumes canvases
// and a return visit needs fresh sources.
function texture(name,w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');let seed=19;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const r=(x,y,u,v,col)=>{g.fillStyle=col;g.fillRect(x,y,u,v)};
 const print=(s,x,y,size,w,col,font=sans)=>{
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px '+font;g.fillText(s,x,y,w)
 };
 const grade=(x,y,a,b,...list)=>{
  const grad=g.createLinearGradient(x,y,a,b);
  list.forEach((col,i)=>grad.addColorStop(i/(list.length-1),col));return grad
 };
 paint({g,R,r,print,grade});
 const map=canvasTexture(c);map.name='丸善 '+name;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;
 return new T.MeshBasicMaterial({vertexColors:true,map})
}
function cover({g,r,R,print},x,y,w,h,i,en){
 const pale=i%3===0,base=choose(paper,R),tone=choose(colors,R),fg=pale?tone:base;
 r(x,y,w,h,pale?base:tone);
 if(i%4===0){
  g.fillStyle=fg;g.beginPath();g.arc(x+.51*w,y+h*.55,w*.31,0,2*PI);g.fill();
  r(x+w*.22,y+h*.58,w*.6,h*.08,pale?base:tone)
 }else if(i%4===1){
  r(x+w*.1,y+h*.29,w*.8,h*.43,base);
  for(let j=0;j<9;j++){
   const k=.05+R()*.25;
   r(x+w*(.1+j*.089),y+h*(.72-k),w*.09,h*k,choose(colors,R))
  }
 }else if(i%4===2){
  for(let j=0;j<6;j++)r(x+w*.12,y+h*(.36+j*.058),w*(.38+R()*.36),h*.024,fg)
 }else{
  r(x+w*.29,y+h*.35,w*.57,h*.35,choose(colors,R));
  r(x+w*.14,y+h*.45,w*.39,h*.19,fg)
 }
 print(choose(en?foreign:subjects,R),x+w/2,y+h*.16,h*.144,w*.84,fg,serif);
 r(x,y+h*.79,w,h*.155,base);
 r(x+w*.14,y+h*.827,w*.72,h*.022,tone);r(x+w*.24,y+h*.87,w*.52,h*.019,tone);
 r(x,y,w*.034,h,'#130e1b3d');r(x+w*.05,y,w*.026,h,'#ffffff55')
}
function stock(key,en,showcase){
 return texture(key,768,704,p=>{
  const {g,r,R,grade,print}=p;
  r(0,0,768,704,'#594e46');
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const y=i*117+113,x0=j*256+4,right=x0+248;
   r(x0,y-111,248,111,grade(0,y-111,0,y,'#403a34','#9e907e','#716359'));
   let x=x0;
   while(x<right-5){
    const display=(showcase||R()<.08)&&right-x>62;
    const h=display?92:68+R()*30,w=display?58:min(right-x,6+R()*9);
    if(display)cover(p,x,y-h,w,h,i+j+floor(R()*12),en);
    else{
     const pale=R()<(en?.43:.71),accent=choose(colors,R),bg=pale?choose(paper,R):accent,fg=pale?accent:'#f5f4f2';
     r(x,y-h,w,h,bg);
     r(x,y-h,w*.14,h,'#1e1b3166');r(x+2,y-h,1,h,'#ffffff5a');
     r(x,y-h+3,w,h*.064,fg);r(x,y-9,w,3,fg);
     if(en){
      g.save();g.translate(x+w*.55,y-h*.54);g.rotate(H);
      print(choose(foreign,R),0,0,9,h*.63,fg);g.restore()
     }else{
      for(let k=0;k<5;k++)r(x+w*.3,y-h+13+k*h*.091,w*(k%2?.36:.52),2+R()*2,fg);
      r(x+w*.36,y-17,w*.32,4,fg)
     }
     if(R()<.37)r(x,y-24,w,12,choose(colors,R))
    }
    x+=w+.64
   }
   r(x0,y-110,248,39,grade(0,y-110,0,y-70,'#24191893','#24191800'));
   r(x0,y-6,248,6,'#2118173c');r(x0-4,y-112,5,117,'#f1ebe2');
   r(x0-4,y,256,5,'#d2c8b7');r(x0-4,y,256,2,'#fffaf0')
  }
 })
}
function furnishings(scene,block,n){
 const k=facadeTools(scene,block,'MARUZEN '+n+'F',10,-30,-H);
 const {panel,quad,box,solid,finish}=k;
 const plain=new T.MeshBasicMaterial({vertexColors:true});
 const signs=new Map(),en=n===4;
 const stock1=stock('書架',en,false),stock2=stock('面陳',en,true);
 const covers=texture('平台',512,640,p=>{
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)cover(p,128*j,128*i,128,128,4*i+j,en)
 });
 const pages=texture('小口',128,128,({r,R})=>{
  r(0,0,128,128,'#f0e9d9');
  for(let i=0;i<128;i++)r(0,i,128,1,'rgba(65,50,38,'+(R()*.16)+')');
  for(let i=0;i<5;i++)r(0,i*25.6,128,2,choose(colors,R))
 });
 const fade=texture('足元',128,128,({r,grade})=>{
  r(0,0,128,128,grade(0,0,0,128,'#00000000','#201912b8'))
 });fade.transparent=true;fade.opacity=.43;fade.depthWrite=false;
 function top(x,y,z,w,d,color,mat=plain,u=1,v=1,i=0,j=0){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color,mat,u,v,i,j)
 }
 function shade(x,z,w,d){
  for(const s of [-1,1]){
   const a=x-s*w/2,b=x+s*w/2,l=z-s*d/2,r=z+s*d/2;
   quad([a,.018,l],[b,.018,l],[b+s*.25,.018,l-s*.25],[a-s*.25,.018,l-s*.25],white,fade);
   quad([b,.018,l],[b,.018,r],[b+s*.25,.018,r+s*.25],[b+s*.25,.018,l-s*.25],white,fade)
  }
 }
 function sign(label,bg='#242525',ink='#fffefa',ratio=5,font=sans){
  const key=[label,bg,ink,ratio,font].join('/');
  if(!signs.has(key)){
   const w=max(128,min(512,ceil(ratio*72)));
   signs.set(key,texture(label,w,72,({print,r})=>{
    r(0,0,w,72,bg);print(label,w/2,35,52,w*.92,ink,font)
   }))
  }
  return signs.get(key)
 }
 const faces=[-1,1];
 let serial=0;
 function stack(x,y,z,w,d,i=serial++){
  const h=.057+.017*(i%6);
  for(const s of faces){
   panel(x,y+h/2,z+s*d/2,w,h,s>0?0:PI,white,pages,1,h/.14);
   panel(x+w/2*s,y+h/2,z,d,h,H*s,0xe1dace,pages,1,h/.14)
  }
  top(x,y+h,z,w,d,white,covers,.249,.199,(i*7%4)*.25,(i*3%5)*.2)
 }
 function table(x,z,w,d,h=.75,tint=0xddd5c8){
  solid(x,z,w,d);shade(x,z,w,d);
  box(x,.064,z,w-.12,.12,d-.12,0x585353);
  box(x,(h+.12)/2,z,w,h-.12,d,tint,plain);
  box(x,h,z,w+.05,.038,d+.05,0xf2ede2,plain);
  const N=max(1,floor(w/.24)),M=max(1,floor(d/.31));
  for(let i=0;i<N;i++)for(let j=0;j<M;j++)
   stack(x-w/2+w*(i+.5)/N,h+.021,z-d/2+d*(j+.5)/M,w/N-.015,d/M-.014)
 }
 function rack(x,z,d,label,mode='case',number=''){
  const e=mode==='museum',show=e||mode==='feature',low=mode==='low';
  const tone=e?0x3b3432:low?0xcba67b:0xece8df;
  const h=low?1.34:2.21,b=.36;
  solid(x,z,b*2+.08,d);shade(x,z,b*2,d);
  box(x,h/2,z,b*2,h,d,tone,plain);
  const bays=max(1,Math.round(d/1.04)),v=low?.5:1;
  for(const s of faces){
   panel(x+s*(b+.002),h*.474,z,d-.038,h-.224,s*H,white,show?stock2:stock1,bays/3,v,(serial++%3)/3);
   for(let j=0;j<=bays;j++)box(x+s*(b+.025),h*.49,z-d/2+j*d/bays,.066,h-.04,.032,tone,plain);
   for(let j=0;j<=(low?3:6);j++)box(x+s*(b+.04),.064+(h-.224)*j/(low?3:6),z,.09,.028,d,tone,plain);
   if(!low){
    panel(x+s*(b+.009),h-.082,z,min(d-.1,1.44),.15,s*H,white,
     sign(label,e?'#3b3432':'#ece8df',e?'#ffffff':'#423c36',9));
    box(x+s*.396,h-.147,z,.089,.016,d,warm,plain)
   }
   const end=z+s*(d/2+.006),angle=s===1?0:PI;
   panel(x,h*.455,end,.657,h*.765,angle,white,stock2,.29,v,(serial++%3)/3+serial*.071);
   panel(x,h-.16,end,.7,.25,angle,white,sign(label,e?'#272524':'#5d5248','#fff7df',3));
   if(number)panel(x,h+.067,end,.702,.198,angle,white,sign(number,'#332e2b','#fffbed',3.6));
   if(number)box(x,h+.06,z+s*(d/2-.018),.7,.21,.04,0x332e2b,plain)
  }
 }
 return {...k,plain,faces,shade,top,sign,stack,table,rack,finish}
}

// Black double portal, ribbed spandrel, poster easels and luminous columns.
// https://bookplus.nikkei.com/atcl/column/072200105/063000009/?FD=1421851125&SS=imgview
function entrance(k,x,z,head,pillars){
 const {box,panel,solid,plain,sign,faces,top,shade}=k;
 const logo=texture('M',384,384,({g})=>{
  for(const [r,c] of [[190,'#1b1919'],[174,'#fffef2']]){
   g.beginPath();g.arc(192,192,r,0,2*PI);g.fillStyle=c;g.fill()
  }
  const pts=[[44,76],[137,76],[192,199],[249,76],[335,76],[335,95],[316,98],[316,286],[334,289],[334,306],[227,306],[227,289],[247,286],[247,155],[180,307],[116,307],[116,292],[152,290],[77,134],[77,286],[99,289],[99,306],[44,306],[44,289],[59,286],[59,97],[44,95]];
  g.fillStyle='#171718';g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();g.fill()
 });logo.alphaTest=.4;
 const whiteGlass=texture('光柱',144,144,({r,grade})=>{
  r(0,0,144,144,grade(0,0,144,0,'#cfdbdf','#f6fcff','#fefefe','#eaf5fc','#bacad2'));
  r(0,0,144,1,'#7a8489');
  for(const y of [6,136])for(const x of [5,136])r(x,y,3,3,'#6e7780')
 });
 const rib=texture('幕板',128,128,({r})=>{
  r(0,0,128,128,'#bdb6ae');for(let y=0;y<128;y+=4)r(0,y,128,1,'#847e76')
 });
 const event=texture('催事',192,264,({r,print,grade})=>{
  r(0,0,192,264,'#fff7e9');
  r(8,12,176,159,grade(8,12,181,145,'#324451','#457981','#e3b481'));
  print('本 と 旅',96,90,34,150,'#fffbef',serif);
  print('BOOK FAIR',96,208,28,160,'#35312b');print('MARUZEN',96,241,13,159,'#77594c')
 });
 const signboard=sign('MARUZEN','#1d1d20','#fffefe',5.8,'sans-serif');
 const transom=3.29;
 box(x,(head+transom)/2,z,11.2,head-transom,.26,white,rib,1.15,1.15);
 box(x,transom-.011,z+.124,11.2,.056,.088,0x403f3e,plain);
 for(let i=-3;i<=3;i++)box(x+i*1.58,(head+transom)/2,z+.144,.225,.21,.048,0x867f77,plain);
 for(const i of [-1,0,1]){
  box(x+3.13*i,transom/2,z,i?.122:.242,transom,.246,dark,plain);
  solid(x+3.13*i,z,i?.122:.242,.246)
 }
 for(const s of faces){
  const a=x+s*1.565;
  box(a,2.36,z,3.14,.332,.184,0x1d1d20,plain);
  panel(a,2.36,z+.099,1.93,.326,0,white,signboard);
  panel(a,2.36,z-.099,1.93,.326,PI,white,signboard);
  top(a,.024,z-.89,2.57,1.15,white,sign('MARUZEN','#be4642','#222227',3.9));
  for(const j of [0,1]){
   const u=x+s*(3-.076*j);
   box(u,1.1,z+.455,.046,2.2,.943,dark,plain);
   box(u,1.03,z+.91,.052,.59,.036,0xc3b8a0);
   solid(u,z+.455,.046,.943)
  }
  const p=x+s*4.19,b=z+1.82;
  box(p,pillars/2,b,1.03,pillars,1.01,white,whiteGlass,1.03,1.025);
  box(p,.043,b,1.12,.086,1.09,0x757475,plain);
  solid(p,b,1.09,1.09);shade(p,b,1.12,1.09);
  const a1=p+s*1.09;
  for(const c of faces)box(a1+c*.235,.63,b,.034,1.26,.04,oak);
  box(a1,.986,b+.046,.7,.926,.069,0x5c4739);
  panel(a1,.986,b+.083,.67,.9,0,white,event);solid(a1,b,.7,.3)
 }
 panel(x,3.26,z+.196,1.46,1.46,0,white,logo)
}

// The hall faces the station passage. Shop coordinates run right (+x)
// and out (+z) from the centre of the double doors, rotated once above.
function enclosure(k,n,L,R,D){
 const {box,panel,solid,plain,sign}=k;
 const glazing=new T.MeshBasicMaterial({transparent:true,opacity:.147,depthWrite:false,vertexColors:true});
 const head=4.8,wall=0xf0eee9;
 function partition(a,b){
  const w=b-a,x=(a+b)/2;
  box(x,head/2,-.058,w,head,.15,wall,plain);
  box(x,.09,.021,w,.18,.085,0x877e70,plain);
  box(x,.081,-.147,w,.162,.043,0x847e75,plain);
  solid(x,-.058,w,.193)
 }
 if(n===1){
  partition(L,-3.13);partition(3.13,R);entrance(k,0,0,head,8.91);
  panel(-7,2.2,.032,2.79,.58,0,white,sign('MARUZEN','#efede8','#252423'));
  panel(-7,1.62,.033,2.4,.31,0,white,sign('BOOKS & STATIONERY','#efede8','#252423',8))
 }else{
  for(const [a,b] of [[L,-11.8],[-8.2,R]]){
  const span=b-a,count=ceil(span/2.24);
  for(let i=0;i<=count;i++){
   const x=a+i*span/count;
   if(x===-11.8||x===-8.2)continue;
   box(x,2.4,-.03,.082,4.8,.13,0x858077);
   if(i%4===0)box(x,2.4,-.23,.52,4.8,.38,wall,plain)
  }
  for(const y of [.06,3.64,4.69])box((b+a)/2,y,-.02,span,.12,.14,0x695e52);
  box((b+a)/2,4.16,-.03,span,.92,.104,0xb7aea7,plain);
  box((b+a)/2,1.82,-.015,span,3.64,.038,0xcbe4e5,glazing);
  solid((b+a)/2,-.03,span,.145)
  }
  for(const u of [-11.86,-8.14])box(u,1.82,-.03,.12,3.64,.13,dark,plain);
  box(-10,3.99,-.03,3.6,1.62,.14,0xb7aea7,plain);
  box(-10,2.972,-.03,3.6,.43,.14,dark,plain);
  panel(-10,2.97,.043,3.55,.42,0,white,sign('MARUZEN     '+n+'F','#222227','#fffefe',8,'Arial,sans-serif'));
  for(const x of [-6,5]){
   box(x,.47,-.84,3.9,.94,1.22,0xece8e2,plain);solid(x,-.84,3.9,1.22);
   panel(x,.59,-.222,1.87,.32,0,white,sign('MARUZEN','#ece8e2','#242424',5.8,'Arial,sans-serif'))
  }
 }
 // Perimeter. Daylight from the southern cafe glazing and the till.
 box(L,2.4,-D/2,.18,4.8,D,wall,plain);
 if(n<3)box(R,2.4,-D/2,.18,4.8,D,wall,plain);
 if(n===1){
  box((L-6)/2,2.4,-D,-6-L,4.8,.2,wall,plain);
  box((R+5)/2,2.4,-D,R-5,4.8,.2,wall,plain);
  const trees=texture('通り',512,256,({r,g,R,grade})=>{
   r(0,0,512,256,grade(0,0,0,256,'#e0f6ff','#f6ffff','#c5dfdb','#9f9e8f'));
   for(const x of [60,340]){
    r(x,0,13,232,'#4d493d');
    for(let i=0;i<780;i++){
     g.fillStyle=choose(['#346452da','#98b56acf','#66986edc','#b4ce81c9'],R);
     g.beginPath();g.arc(x+(R()-.5)*280,136*(R()-.3),R()*9,0,2*PI);g.fill()
    }
   }
   r(0,196,512,26,'#667763')
  });
  panel(-.5,2.4,-D,11,4.8,0,white,trees);
  for(let i=0;i<7;i++)box(-6+i*11/6,2.4,-D+.067,.085,4.8,.12,smoke)
 }else if(n===2)box((L+R)/2,2.4,-D,R-L,4.8,.2,wall,plain);
 if(n>=3)outlook(k,L,R,D);
 // Lights are staggered to avoid the mall escalator envelopes.
 for(let z=-2.6;z>-D;z-=3.05)for(let x=L+1.85;x<R-1;x+=3.54){
  if((abs(x+7)<2.2||n>1&&n<4&&abs(x+11.5)<2.2)&&z< -13&&z> -25||n>=3&&abs(x-20)<2.1&&z< -11&&z> -23)continue;
  box(x,4.382,z,.33,.068,1.23,0xb5b3a9,plain);
  box(x,4.345,z,.298,.028,1.19,white,plain)
 }
 for(const side of [-3.37,1.72]){
  box(side,4.28,-D/2,.086,.134,D-.4,0x86796c);
  box(side,4.198,-D/2,.081,.029,D-.4,warm,plain)
 }
}
function outlook({box,panel,plain},L,R,D){
 // A drawn panorama, not an additional playable exterior. The tracks are
 // below the sightline of the seated readers and the dome is to the east.
 const view=texture('駅側',1024,384,({g,r,R,grade})=>{
  r(0,0,1024,384,grade(0,0,0,300,'#b1d9f8','#f2f6f7','#a7b9cc'));
  for(let i=0;i<13;i++){
   const h=70+R()*215;
   r(i*83,260-h,77,h,'#9baeb8');
   for(let y=269-h;y<=255;y+=9){
    r(83*i,y,77,6,'#7f98a6');
    for(let x=0;x<77;x+=8)r(83*i+x,y,1,6,'#d2dcdf')
   }
  }
  r(0,189,1024,192,'#ac6552');
  for(let j=0;j<3;j++)for(let i=0;i<35;i++){
   const x=i*30,y=j*51+191;
   r(x,y,30,6,'#f1e7d9');r(x+6,y+12,18,32,'#ebdfd0');r(x+8,y+14,14,28,'#43494a');
   r(x+14,y+14,2,28,'#929e9e')
  }
  r(0,167,1024,21,'#505d63');
  for(const [x,scale] of [[712,1],[105,.57]]){
   g.save();g.translate(x,183);g.scale(scale,scale);
   r(-110,-60,220,232,'#c27a61');
   g.fillStyle='#525b5d';g.beginPath();g.arc(0,-64,106,PI,2*PI);g.fill();
   for(let i=-2;i<=2;i++){
    r(i*39-5,-68,10,234,'#f6eee0');
    r(i*39-11,-54,22,44,'#3b4649');r(i*39-10,21,20,42,'#46555d');
    g.beginPath();g.arc(i*38,-86,11,0,2*PI);g.fillStyle='#b3c3c5';g.fill()
   }
   r(-114,-67,228,6,'#eee1d1');r(-114,0,228,7,'#eee1d1');r(-114,69,228,7,'#eee1d1');
   r(-10,-187,20,18,'#343941');g.restore()
  }
  r(0,321,1024,63,'#454c52');
  for(let i=0;i<9;i++)r(0,322+i*8,1024,2,'#a4abb1');
  for(let i=0;i<4;i++){
   r(453+i*130,303,126,47,'#e3e6e8');r(453+i*130,308,126,6,'#95a849');r(453+i*130,339,126,4,'#95a849');
   for(let j=0;j<7;j++)r(459+i*130+17*j,316,13,16,'#37444c')
  }
  r(0,0,1024,384,'#ebfaff36')
 });

 panel(R,2.4,-D/2,D,4.8,-H,white,view);
 panel((R+L)/2,2.4,-D,R-L,4.8,0,white,view,2);
 for(let i=0;i<=22;i++){
  box(R-.06,2.4,-D*i/22,.16,4.8,.077,smoke);
  box(L+(R-L)*i/22,2.4,-D+.06,.077,4.8,.16,smoke)
 }
 for(const y of [.38,3.65]){
  box(R-.042,y,-D/2,.14,.09,D,0x746858);
  box((R+L)/2,y,-D+.042,R-L,.09,.14,0x746858)
 }
 box(R-.09,.17,-D/2,.21,.34,D,0x554b3e,plain);
 box((R+L)/2,.17,-D+.09,R-L,.34,.21,0x554b3e,plain)
}

function counter(k,x,z,label,style='till'){
 const {solid,box,panel,sign,plain,shade}=k;
 const cafe=style==='coffee',kids=style==='kids',bg=cafe?'#d7ac74':kids?'#e6d8c5':'#372f2b',color=cafe||kids?'#342725':'#fffdf4';
 const w=kids?2.7:5.4;
 solid(x,z,w,.83);shade(x,z,w,.88);
 box(x,.54,z,w,1.04,.825,cafe?0xc89e71:0xece7e0,plain);
 box(x,.09,z,w+.01,.18,.842,0x5d554d);
 box(x,1.09,z,w+.08,.064,.94,cafe?oak:0xeeeadc,plain);
 box(x,1.81,z-1.54,w,3.62,.13,cafe?0x554537:0x4b423c,plain);
 solid(x,z-1.54,w,.12);
 for(const s of [-1,1]){
  box(x+s*(w/2-.06),1.51,z,.095,3.02,.115,kids?oak:smoke,plain);
  box(x+s*(w/2-.06),3.04,z-.78,.095,.082,1.66,kids?oak:smoke,plain)
 }
 for(const y of [.57,1.02,1.53,1.99]){
  box(x,y,z-1.3,w,.058,.42,cafe?oak:0xeae3d6);
  for(let j=0;j<w*3-1;j++){
   const a=x-w*.5+.18+j*.333;
   box(a,y+.146,z-1.28,.241,.232,.272,(j%3)?0xdccfc0:0x9a7755)
  }
 }
 box(x,2.83,z-.24,w,.63,.16,cafe?0xd7ac74:kids?0xe6d8c5:0x372f2b,plain);
 panel(x,2.83,z-.152,w*.8,.58,0,white,sign(label,bg,color,kids?3.8:7,cafe?serif:'Arial,sans-serif'));
 for(let i=0;i<(kids?1:3);i++){
  const a=x+(kids?0:(i-1)*1.58);
  box(a,1.26,z,.058,.34,.071,smoke);
  box(a,1.47,z,.452,.26,.12,dark,plain);
  box(a,1.47,z+.066,.394,.214,.02,0xb9cddb,plain);
  box(a+.47,1.224,z,.21,.218,.23,0x3f3c39,plain)
 }
}
function overhead(k,x,z,label,w=2.54,style='dark'){
 const {box,panel,sign,plain}=k,bg=style==='dark'?'#372f2c':style==='cream'?'#ece6da':'#957752';
 const mat=sign(label,bg,style==='cream'?'#271a15':'#fffef3',w/.44);
 for(const s of [-1,1]){
  box(x+s*w*.4,3.53,z,.022,1.72,.022,0x70665c);
  panel(x,2.8,z+.044*s,w,.437,s>0?0:PI,white,mat)
 }
 box(x,2.8,z,w,.435,.082,dark,plain)
}
// Stationery and fountain pens, displayed in glass-topped vitrines.
function pens(k,x,z,label){
 const {box,panel,solid,plain,sign,shade}=k;
 const glass=new T.MeshBasicMaterial({transparent:true,opacity:.18,depthWrite:false,vertexColors:true});
 solid(x,z,1.1,3.56);shade(x,z,1.1,3.56);
 box(x,.46,z,1.06,.89,3.55,0xd2bda4,plain);
 box(x,.905,z,1.095,.074,3.55,0x48382d,plain);
 box(x,1.088,z,1.09,.275,3.54,0xabc9d8,glass);
 for(const s of [-1,1]){
  for(const t of [-1,1])box(x+s*.534,1.082,z+t*1.769,.042,.27,.041,0x6d685d);
  box(x+s*.53,1.222,z,.035,.039,3.55,0xa29278);
  panel(x,.67,z+s*1.781,.94,.238,s>0?0:PI,white,sign(label,'#473933','#ffecc7',4))
 }
 for(let i=0;i<3;i++)for(let j=0;j<7;j++){
  const u=x+(i-1)*.29,v=z+(j-3)*.473;
  box(u,.964,v,.248,.049,.392,0x211d20,plain);
  box(u,1.007,v,.054,.044,.273,[0xbeb6a4,0xdcb769,0x9a4a42][j%3],plain);
  box(u,1.022,v+.027,.058,.026,.026,0xfde6a4,plain)
 }
}
function cafe(k,n){
 const {box,panel,solid,sign,plain,shade}=k;
 const name=n===3?'cafe 1869':'M&C Café';
 counter(k,-11.9,-39,name,'coffee');
 for(let i=0;i<2;i++){
  const x=-14.25+i*4.82;
  box(x,3.562,-37.65,.038,1.86,.038,dark);
  box(x,2.712,-37.65,.69,.37,.69,0xfff8e2,plain);
  box(x,2.526,-37.65,.684,.028,.684,white,plain)
 }
 function seat(x,z,s,lounge=false){
  const w=lounge?.85:.53,d=lounge?.83:.52;
  solid(x,z,w,d);shade(x,z,w,d);
  const color=lounge?0x785b4b:0xb6a18a;
  box(x,.45,z,w,.128,d,color,plain);
  box(x,.726,z+s*(d/2-.05),w,.49,.112,color);
  for(const a of [-1,1]){
   for(const b of [-1,1])box(x+a*(w/2-.063),.205,z+b*(d/2-.062),.072,.41,.071,smoke);
   if(lounge)box(x+a*.412,.534,z,.129,.34,.827,color)
  }
 }
 for(let j=0;j<5;j++){
  const x=-14.95+2.35*j;
  box(x,.76,-42.96,2.34,.086,.73,oak);solid(x,-42.96,2.36,.73);
  for(const s of [-1,1])box(x+.96*s,.367,-42.96,.06,.734,.62,smoke);
  seat(x,-42.2,1)
 }
 for(let i=0;i<3;i++){
  const x=-15+i*3.13;
  box(x,.737,-35.52,.95,.077,.84,oak);
  box(x,.35,-35.52,.11,.71,.11,smoke);box(x,.044,-35.52,.59,.08,.58,smoke);
  solid(x,-35.52,.95,.84);
  for(const side of [-1,1])seat(x,-35.52+side*.79,side)
 }
 overhead(k,-10.83,-33.8,name,2.88,'cream');
 if(n!==3)return;
 overhead(k,19.9,-33.8,'Personal Lounge　丸善の三階',5.52,'wood');
 for(let j=0;j<5;j++){
  const x=14+j*3.05;
  seat(x,-40.89,1,true);
  box(x,.7,-42,1.28,.071,.88,0x504036);solid(x,-42,1.28,.88);
  for(const a of [-1,1])box(x+.53*a,.342,-42,.059,.69,.62,smoke);
  box(x+.27,.873,-42,.137,.27,.12,0xe2a644,plain);
  box(x,3.61,-42,.023,1.57,.023,dark);
  box(x,2.867,-42,.33,.29,.33,warm,plain)
 }
 for(const j of [0,1]){
  const x=17+j*7.81;
  box(x,.74,-34,2.1,1.48,.43,smoke,plain);solid(x,-34,2.1,.43);
  panel(x,.839,-33.773,1.92,.346,0,white,sign('丸善の三階'))
 }
}

// Keep the central museum aisle continuous, with cross aisles both sides
// of every landing. Stacks stand proud of the plinths on both faces.
export function maruzen(scene,block,n){
 const [[x1,z1,x2,z2]]=storeBounds[n],L=z1+30,R=z2+30,D=x2-x1;
 const k=furnishings(scene,block,n);
 const {box,panel,plain,solid,sign,rack,table,finish}=k;
 enclosure(k,n,L,R,D);
 const zones={
  1:['雑誌','政治','法律','経済','経営','ビジネス','資格','金融'],
  2:['コミック','文芸','小説','文庫','文学','旅行','地図','趣味','実用'],
  3:['芸術','人文','教育','医学','心理学','歴史','社会','工学','理学','情報'],
  4:['Magazines','Art','Fiction','Japan','Academic','Design','Life Style','ELT']
 }[n];
 let count=0;
 const row=(x,z,d,label,mode)=>{
  const id=String.fromCharCode(65+(n-1)*3+floor(count/20))+' '+String(++count).padStart(2,'0');
  rack(x,z,d,label,mode,id)
 };
 // Museum zone. A low continuous counter under the illuminated white
 // columns, and dark face-out shelving across the main walk.
 for(let i=0;i<4;i++){
  const z=-6.85-i*7.27;
  row(-3.64,z,5.65,zones[i],'feature');
  row(.94,z,5.65,zones[1+i],'museum');
  for(const x of [-2.94,.24])table(x,z,.52,5.47,.735,x>0?smoke:0xe7e4dd);
  box(-3.64,3.39,z,.72,2.48,5.72,0xf6f5ef,plain);
  box(-3.28,4.177,z,.16,.13,5.59,white,plain);
  for(const s of [-1,1]){
   box(-3.55,2.244,z+2.83*s,.79,4.48,.14,0xf8f7f5,plain);
   box(.94,3.288,z+2.47*s,.017,2.126,.022,smoke)
  }
  box(.94,2.273,z,.94,.103,5.75,smoke,plain);
  box(.498,2.216,z,.067,.029,5.71,warm,plain)
 }
 for(const z of [-10.53,-25.14])overhead(k,-1.42,z,n+'F   MUSEUM ZONE',2.45,'cream');
 if(n===1)counter(k,-1.37,-38.65,'MARUZEN');
 else if(n===2)counter(k,1.46,-39.45,'MARUZEN');
 else counter(k,-.69,-36.76,'MARUZEN');
 const title=n===1?'ビジネス・経済':n===2?'文学・文庫':n===3?'人文・専門書':'洋書  FOREIGN BOOKS';
 overhead(k,6.75,-3.7,title,3.84);
 // Main reading stacks. Islands divide the long runs, preserving clear
 // access across the store and to both escalator mouths.
 for(let j=0;j<(n===1?4:5);j++){
  const x=3.98+j*2.36;
  for(const [i,z] of [-10,-20,-30].entries()){
   row(x,z,7.04,zones[(j+i+2)%zones.length]);
   if(!j||j===3)table(x+.592,z,.371,6.58,.302)
  }
 }
 for(let j=0;j<3;j++)table(5.32+j*2.62,-4.656,1.53,1.42);
 if(n===1){
  for(let j=0;j<3;j++){
   row(-14.91+j*2.73,-17.85,12.24,'雑誌','feature');
   row(-14.91+j*2.73,-32.09,9.73,j===1?'資格':'就職');
   row(-14.91+j*2.73,-6.24,5.28,'話題書','low')
  }
  for(let j=0;j<4;j++)row(4.17+j*2.47,-37.94,4.91,zones[3+j]);
  overhead(k,-7.02,-12.41,'↑ 2F　文芸・実用',2.85);
  table(-5.56,-6.68,.94,4.19);
  table(-7.62,-6.68,1.4,4.19)
 }else{
  // The 2F to 3F escalator occupies the bay next to the 1F to 2F pair.
  for(const x of [-17.59,-15.12]){
   row(x,-7.48,6.6,zones[0],'feature');row(x,-18.75,9.7,zones[0]);
   row(x,-28.91,5.51,zones[1])
  }
  for(const x of [-5.93,-12.65])table(x,-6.75,1.05,4.9);
  const entries=n===2?['↓ 1F　正面入口','↑ 3F　専門書']:n===3?['↑ 4F　洋書','↓ 2F　文芸']:['↓ 3F　和書'];
  entries.forEach((label,i)=>overhead(k,-7-4.5*i,label.startsWith('↓')?-25.36:-12.45,label,3.16));
  if(n===2){
   for(let i=0;i<4;i++)row(5+i*2.48,-39.278,6.58,zones[5+i]);
   // EHONS. Suspended white letters, pale wood, low face-out stands.
   // https://prtimes.jp/main/html/rd/p/000000026.000027516.html
   overhead(k,-11.97,-32.88,'EHONS',3.05,'wood');
   counter(k,-7.51,-38.31,'EHONS','kids');
   for(const x of [-16.31,-13.16,-10.31]){
    rack(x,-37,4.6,'絵本','low');
    table(x,-33.87,1.46,.9,.612,0xefe4d3)
   }
   for(const x of [-17.65,-14.56,-11.61,-8.26])box(x,3.09,-37,.079,.103,7.67,white,plain)
  }
 }
 if(n>=3){
  cafe(k,n);
  overhead(k,20,n===3?-10.35:-23.31,n===3?'↑ 4F　文具・ギャラリー':'↓ 3F　理工・医学',3.9);
  for(const x of [15.96,23.39,26.01,28.46]){
   if(n===3){
    row(x,-6.443,6.9,x<20?'科学':'コンピュータ');
    row(x,-16.84,8.24,x<20?'建築':'工学');
    row(x,-27.67,7.43,'医学')
   }else{
    if(x<26)pens(k,x,-6.827,x<20?'万年筆':'メガネ');
    pens(k,x,-16.33,x<26?'筆記具':'時計');
    pens(k,x,-27.67,'カード')
   }
  }
  if(n===3){
   for(const x of [5.27,8.16,11.04])row(x,-38.17,5.78,'語学');
   overhead(k,25.42,-2.58,'理工・医学・情報',3.33)
  }else{
   for(const x of [5.27,8.16,11.04,14.4,17.7,21.22,24.5,27.85])row(x,-38.48,6.63,x<14?'Japan':'ELT');
   for(const z of [-15.24,-20.83])rack(-11.62,z,3.42,'ART','feature');
   overhead(k,19.84,-2.81,'文具・万年筆',3.15);
   overhead(k,26.69,-3.27,'ギャラリー',2.77,'cream');
   for(const side of [-1,1]){
    const x=27.18+side*1.81;
    box(x,1.27,-7.37,.115,2.54,5.94,white,plain);solid(x,-7.37,.115,5.94);
    for(let j=0;j<3;j++){
     const z=-5.44-j*1.86;
     box(x-.085*side,1.515,z,.063,1.286,1.02,oak);
     box(x-.12*side,1.515,z,.014,1.224,.96,white,plain);
     box(x-.13*side,1.515,z,.014,.865,.702,[0x314854,0xa24433,0xab8b52][j],plain);
     box(x-.141*side,1.566,z-.081,.014,.297,.379,0xe6cc98,plain)
    }
   }
  }
 }
 finish()
}
