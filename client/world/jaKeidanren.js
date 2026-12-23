// PLATEAU 29ca007f groups two towers. Local X follows the long south edge.
// The two notches on the north side give the approximate limits of the towers.
// https://office.mec.co.jp/search/detail/011511/ exterior + gallery 02, 03
// https://office.mec.co.jp/search/detail/011512/ exterior + gallery 01, 02
// https://skyscraperclub.com/?p=5825 (secondary source, 122.2 m)
// https://tokyotaximap.com/keidanren/ shared drop-off, south
// Podium profile, portico widths, door locations and bay spacing interpreted.
import {facadeTools,surface,masonry} from './marunouchi.js';
const H=Math.PI/2,white=0xffffff,metal=0xc3cbce,black=0x263439;

function office(ja){
 return surface('occ-office-'+ja,768,768,(g,w,h,r,R)=>{
  for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=128){
   const patch=(x<384&&y>=384);
   r(x,y,128,128,ja?(patch?'#aa9c95':'#dfd5ca'):'#1d3243');
   r(x,y,128,1,'#6c747a');r(x,y,1,128,'#818486');
   const u=x+(ja?24:3),v=y+(ja?28:4),a=ja?80:122,b=ja?72:119;
   r(u-3,v-3,a+6,b+5,ja?'#756b64':'#536778');
   r(u-1,v-2,a+3,b+3,'#172331');
   const t=g.createLinearGradient(u,v,u+12,v+b);
   (ja?['#172e39','#345364','#5e7a85']:['#203548','#365575','#527293'])
    .forEach((c,i)=>t.addColorStop(i*.5,c));
   r(u+2,v+4,a-4,b-6,t);r(u+2,v+4,a-4,b-6,R()<.52?'#111d2b44':'#b3d5dd15');
   if(R()<.32){
    const drop=10+R()*47;r(u+2,v+4,a-4,drop,'#d1cec645');
    for(let j=6;j<drop;j+=3)r(u+2,v+j,a-4,1,'#14283333')
   }
   if(!ja){
    r(x+62,y,4,128,'#172837');r(x+66,y,2,128,'#94a6b4');
    r(x,y+90,128,38,'#192d4077');r(x,y+92,128,2,'#8e9fad');
    r(x,y+124,128,4,'#a4b4bf')
   }
  }
 })
}

function hall(ja){
 return surface('occ-lobby-'+ja,1024,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#152125','#60605e','#c5bbab','#473e38','#ada99e'].forEach((c,i)=>t.addColorStop(i*.25,c));
  r(0,0,w,h,t);
  for(let i=0;i<w;i+=64){
   r(i,225,64,204,ja?'#805439':'#4a5e68');
   r(i,225,1,204,'#302720');r(i,232,64,197,R()<.5?'#19100525':'#ccac8720');
   for(let j=0;j<4;j++)r(i+16*j,0,1,212,'#12192244');
   r(i,156,61,59,'#fffbe0');r(i,213,64,8,'#46372c');
   if(i%256===0)r(i+22,45,37,9,'#fffceb')
  }
  r(200,389,300,37,'#c3b19c');r(190,383,320,6,'#fff1d8');
  for(let i=0;i<10;i++)r(201,390+i*4,300,1,'#605543');
  // Glazing reflects the street behind the viewer, across the reception desk.
  for(const x of [78,595,900]){
   r(x,220,42,213,ja?'#54382d':'#243538');r(x+2,220,5,211,'#d9daae44');
   r(x+5,274,12,36,'#ffe9ab');r(x+6,275,6,34,'#fff5e6')
  }
  for(let i=0;i<7;i++){
   const x=643+i*32;r(x,375,15,56,'#303137');r(x,371,14,4,'#b4e1d0')
  }
  for(let i=0;i<4;i++){
   const x=i*256+R()*90;
   r(x,136,17,352,'#17272340');
   for(let j=0;j<170;j++){
    g.beginPath();g.ellipse(x+(R()-.5)*220,216+(R()-.5)*174,8+R()*21,10+R()*21,R()*4,0,Math.PI*2);
    g.fillStyle=R()>.56?'#1d342612':'#99b3600b';g.fill()
   }
  }
  for(let x=0;x<w;x+=128){
   r(x,0,128,512,ja?'#14293255':'#082a4177');r(x,0,4,512,'#172a33');
   r(x+4,0,2,512,'#aec7ce');r(x,220,128,3,'#16252d');
   if(ja){r(x+1,0,14,286,'#a7b4bc');r(x+4,0,6,286,'#e0dfd5')}
   r(x+7,0,108,512,R()<.5?'#97b8d416':'#0c172124')
  }
  for(let x=0;x<w;x+=16)r(x,0,2,136,'#3a555933');
  r(0,441,w,5,'#cedae666');r(0,451,w,3,'#cedae655');r(0,504,w,8,'#19232a');
 })
}
function lobby({box,panel},x,z,w,d,ja){
 const h=8.4,mat=hall(ja),front=z+d/2;
 box(x,h/2,z,w,h,d,white,mat,17,h);
 for(let i=-2;i<=2;i++)box(x+i*1.4,1.5,front+.08,.085,3,.15,black);
 box(x,3.03,front+.08,5.76,.18,.23,black);
 box(x,3.13,front+.08,5.8,.04,.26,metal);
 for(const a of [-1,1])box(x+a*.14,1.26,front+.23,.04,.91,.06,metal);
 // Freestanding illuminated directory pair beside the Keidanren entrance.
 if(!ja){
  const guide=surface('occ-guide',192,320,(g,w,h,r)=>{
   r(0,0,w,h,'#e7efe9');r(19,62,154,3,'#6c8388');
   for(let i=0;i<6;i++){
    r(20,83+i*34,31,9,'#758189');r(66,84+i*34,86-i%3*17,6,'#758189')
   }
   g.font='500 25px "Noto Sans CJK JP",sans-serif';g.fillStyle='#253239';g.fillText('経団連会館',20,43)
  });
  for(const X of [x-6.1,x-5]){
   box(X,1.15,front+1.22,.97,2.29,.22,black);
   panel(X,1.33,front+1.35,.88,1.71,0,white,guide)
  }
  return
 }
 const label=surface('occ-ja-label',512,128,(g,W,B,r)=>{
  r(0,0,W,B,'#293337');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#eeeae1';
  g.font='500 65px "Noto Sans CJK JP",sans-serif';g.fillText('JAビル',256,64)
 });
 box(x-4.4,1.26,front+.26,1.58,.45,.24,black);
 box(x-4.4,.62,front+.26,1.56,1.2,.21,black);
 panel(x-4.4,1.26,front+.39,1.54,.4,0,white,label)
}
function west(k){
 const {box,panel}=k;
 lobby(k,18.45,-30.1,35.9,57.5,true);
 for(let i=0;i<=5;i++)box(.62+7.13*i,4.2,-.52,.81,8.4,.85,0x363838);
 box(18.45,8.39,-30,36.9,.2,59.95,0x706d67);
 // 1 lobby, 36 floors in a punched stone grid, two screened rooftop levels
 const mat=office(true);
 box(18.45,89.45,-30,36.9,161.9,59.95,white,mat,18.45,161.9/6);
 box(18.45,175.1,-30,36.9,9.4,59.95,0xc9c1ba,mat,18.45,28.2);
 for(const sign of [-1,1]){
  for(let i=0;i<12;i++)if(i%5!==1)panel((i+.5)*3.075,177.2,-30+sign*30,2.17,3.34,sign>0?0:2*H,0x18212a);
  for(let i=0;i<20;i++)if(i%5!==1)panel(18.45+sign*18.47,177.2,-58.5+3*i,2.1,3.34,sign*H,0x18212a)
 }
 box(18.45,179.9,-30,36.93,.2,59.99,0xdad3c8)
}
// Northeast photograph, p.2. Large glazed corner on the upper west end
// of JA's north wall and paired rows of dark openings below Keidanren's
// rooftop screen. Extents estimated against the adjacent repeated bays.
// https://finance.stockweather.co.jp/contents/dispPDF.aspx?disclosure=20261016552093#page=2
function northDetails({panel,box}){
 const glazing=surface('occ-ja-north',512,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,w,h);t.addColorStop(0,'#8ba4b2');t.addColorStop(1,'#456071');
  r(0,0,w,h,t);
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=128){
   r(x,y,64,128,R()<.5?'#d6ecff16':'#2437431a');
   r(x,y,2,128,'#364b58');r(x,y,64,4,'#4d6575')
  }
 });
 box(7.88,168.25,-60.06,15.23,22.4,.12,0x47515a);
 panel(7.88,168.25,-60.14,14.91,22.05,2*H,white,glazing);
 const step=46.7/32;
 for(let i=0;i<6;i++){
  const y=106.92-i*78.1/18;
  for(const j of [17,19]){
   const x=63.05+(j+1)*step;
   panel(x,y,-60.16,step*1.91,4.04,2*H,0x101c27);
   box(x,y-2,-60.23,step*1.96,.15,.28,0x85939d)
  }
 }
}
function east(k){
 const {box,quad}=k,stone=masonry(false),mat=office(false);
 lobby(k,81.1,-30.8,34.2,53.6,false);
 // The south face steps back at the SE corner. On the east side the
 // colonnade continues along the street, below an overhanging office floor.
 box(101.7,4.18,-33.6,7.2,8.36,46.5,0xc9d4e0,hall(false),15,8.36);
 box(86.4,8.42,-33.4,46.7,.18,53.4,metal);
 box(81,8.42,-3.44,36,.18,6.62,metal);
 box(81,15.3,-3.44,36,13.6,6.62,white,mat,18,27.2);
 for(let i=0;i<=20;i++){
  box(63.2+i*1.78,15.25,-.13,.21,13.5,.25,metal);
 }
 const soffit=surface('occ-ceiling',256,256,(g,W,B,r)=>{
  r(0,0,W,B,'#cac4b8');
  for(let i=0;i<4;i++){
   r(8+i*9,0,6,B,'#343232');r(7+i*9,0,1,B,'#ffffff')
  }
  r(0,0,W,1,'#6a6560');r(110,95,9,12,'#fffceb')
 });
 quad([105.3,8.31,-59],[109.8,8.31,-59],[109.8,8.31,-7],[105.3,8.31,-7],white,soffit,6,21);
 quad([63,8.31,-4],[99,8.31,-4],[99,8.31,-.12],[63,8.31,-.12],white,soffit,48,2);
 for(let i=0;i<6;i++){
  box(63.8+i*6.98,4.18,-.95,1.12,8.36,1.12,white,stone,9,6);
  box(108.95,4.18,-9.4-i*8,1.22,8.36,1.22,white,stone,9,6)
 }
 box(105.8,4.2,-56.9,7.85,8.4,6.6,white,stone,9,6);
 // First-floor lobby, four deeper conference floors, 18 office floors,
 // then a dark screened crown. Continue fins uninterrupted to the parapet.
 box(86.4,19.75,-33.4,46.7,22.5,53.4,white,mat,17.51,33.75);
 box(86.4,70.05,-33.4,46.7,78.1,53.4,white,mat,17.51,78.1/3);
 box(86.4,115.55,-33.4,46.7,12.9,53.4,0x233347);
 box(86.4,122.1,-33.4,46.78,.2,53.47,metal);
 for(let j=0;j<4;j++){
  const side=j%2,n=side?36:32,sign=j<2?1:-1;
  for(let i=0;i<=n;i++){
   const x=86.4+46.7*(side?.5*sign:i/n-.5),z=-33.4+53.4*(side?i/n-.5:.5*sign);
   box(x,76.52,z,side?.52:.13,91.04,side?.13:.52,i%4===0?white:metal);
   box(x,19.75,z,side?.62:.26,22.5,side?.26:.62,i%3===0?white:metal)
  }
 }
}
// https://www.keidanren.or.jp/announce/2014/0909_chirashi.pdf p.2
// Only the shallow south link extends across the gap at 22 m in the section.
// Retain the original PLATEAU footprint as the external walking boundary.
function court({box,panel}){
 box(49.95,15.05,-4.09,26.08,13.9,7.97,0xb6c9cf,office(false),19.56,27.8);
 box(49.95,7.94,-4.09,26.08,.32,8,0x606d74);
 box(49.95,21.91,-4.09,26.1,.21,8,metal);
 for(let i=0;i<13;i++){
  box(38+i*2,15.02,-.11,.105,13.63,.18,metal);
  for(const z of [-1.8,-4.1,-6.4])box(38+i*2,7.77,z,.35,.05,.32,0xfff3c6)
 }
 box(49.95,4.5,-43,26.08,9,21.4,0xc7d5de,hall(false),13,9);
 box(49.95,9,-43,26.08,.24,21.4,metal);
 box(49.95,.03,-16.17,12.1,.15,32.18,0x4a4c4c);
 for(let side of [-1,1]){
  const x=49.95+side*9.55;
  box(x,.075,-16.17,7,.2,32.18,0xaaa9a7,masonry(false),6,6);
  box(x-side*3.55,.09,-16.17,.22,.23,32.18,0x888988);
  box(x-side*3.84,.108,-16.17,.1,.01,32.18,0xebe8d9);
  for(const z of [-1,-7.2,-17.3,-27.4])box(x,3.96,z,.95,7.75,1.08,white,masonry(false),8,6);
  box(x,7.78,-19.71,7,.32,24.3,metal);
  for(let j=0;j<12;j++)box(x,7.6,-8.5-2*j,4,.045,.16,0xffedbc);
  for(const z of [-1.5,-3,-4.5,-6])box(x-side*3.15,.5,z,.11,.72,.11,metal)
 }
 // Labels on the two sides of the vehicle court, kept clear of the columns.
 const names=surface('occ-court',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#303638');g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f2efe6';g.font='500 64px "Noto Sans CJK JP",sans-serif';
  g.fillText('JAビル',240,64);g.fillText('経団連会館',750,64)
 });
 for(const side of [-1,1]){
  const x=49.95+side*9.55;
  box(x,1.54,-.41,.92,.26,.13,black);
  panel(x,1.54,-.33,.89,.235,0,white,names,.5,1,side>0?.5:0)
 }
}

export function jaKeidanren(scene,block,b){
 const [x,z]=b.p[14],a=Math.atan2(z-b.p[13][1],b.p[13][0]-x);
 const k=facadeTools(scene,block,'JAビル・経団連会館',x,z,a);
 west(k);east(k);court(k);northDetails(k);
 // Stone paving turns darker underneath the two porticoes.
 const tiles=surface('occ-floor',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#646764');
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   const v=Math.floor(142+13*R());r(x+1,y+1,63,63,'rgb('+v+','+v+','+(v+1)+')')
  }
 });
 for(const [x,z,w,d] of [[18.45,-.74,36.85,1.39],[81,-2.06,36.13,4.04],[107.5,-33.6,4.7,52.4],[40.4,-16.2,7,32.1],[59.5,-16.2,7,32.1]]){
  const [a,b,l,r]=[x-w/2,x+w/2,z+d/2,z-d/2];
  k.quad([a,.19,l],[b,.19,l],[b,.19,r],[a,.19,r],0xd4d8dc,tiles,w/6,d/6)
 }
 k.finish()
}
