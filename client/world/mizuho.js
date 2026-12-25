// Marunouchi 1-3. Keep PLATEAU LOD2 rooftop plant and setbacks; project the
// two curtain walls separately. Sources for orientation and door positions:
// https://www.mizuhobank.co.jp/company/info/profile/map/marunouchi.html
// https://www.obayashi.co.jp/works/detail/work_2505.html
// https://skyskysky.net/construction/202037.html (December 2020 survey)
// https://www.mizuho-fg.co.jp/journal/articles/archives/carrerstory12/index.html
// Glazing modules, lighting, furniture and planting positions are estimates.
import {surface,facadeTools} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
import {mizuhoFrame,doorBack,jamb} from './mizuhoLayout.js';
const H=Math.PI/2,white=0xffffff,black=0x192126,slate=0x32373c,steel=0x7a8589,silver=0xd2d5d2;
const {sin,cos,round}=Math;

function glazing(kind){
 return surface('mizuho-'+kind,768,768,(g,w,h,r,R)=>{
  const office=kind==='office',hall=kind==='hall',screen=kind==='screen';
  const rows=office?4:1,cols=office||hall?8:4,B=h/rows,A=w/cols;
  for(let j=0;j<rows;j++){
   const Y=B*j,t=g.createLinearGradient(0,Y,0,Y+B);
   const tones=office?['#203344','#415a72','#617e98','#65829a','#2c4155']:
    hall?['#151f24','#314443','#526263','#416064','#293337']:
    screen?['#162531','#2a383e','#182728','#2b3d40','#203232']:
    ['#17232c','#364954','#586973','#485763','#293740'];
   tones.forEach((c,k)=>t.addColorStop(k/4,c));r(0,Y,w,B,t);
   for(let i=0;i<cols;i++){
    const X=i*A;
    r(X,Y,A,B,R()<.55?'#000d2024':'#eaf4ff12');
    if(office||hall){
     const n=round(2+R()*13);
     if(R()<.43){
      r(X,Y,A,B*n/21,'#a8aaac63');
      for(let k=0;k<n;k++)r(X,Y+k*B/21,A,1,'#24344648')
     }else{
      for(let k=0;k<3;k++)r(X+7+k*31,Y+.18*B,20,2,R()>.7?'#fff2d399':'#b9cecc4a')
     }
     r(X,Y+B*.78,A,B*.22,hall?'#243439b2':'#25303c9c');
     r(X,Y+B*.78,A,3,'#151f27');r(X,Y,A,4,'#212a30')
    }else{
     for(let k=0;k<6;k++){
      r(X,Y+13+107*k,A,8,'#28363f');r(X,Y+22+107*k,A,2,'#ced6d540');
      r(X+11,Y+13+107*k,64,3,'#e8cf9844')
     }
     r(X+11,310,169,401,'#16202458');
     r(X+39,376,7,322,'#b2b08c39');r(X,709,A,59,'#30312b4f');
     if(screen){
      // Woven copper screens visible behind the east windows.
      r(X+19,201,A-38,454,'#231d1acc');
      g.save();g.beginPath();g.rect(X+19,201,A-38,454);g.clip();
      for(let k=-14;k<7;k++)for(const s of [-1,1]){
       g.beginPath();
       for(let l=0;l<460;l+=5){
        const a=X+(s<0?A:0)+s*(k*31+l*.52+3*sin(l*.1));
        g.lineTo(a,201+l)
       }
       g.strokeStyle=s>0?'#c59465':'#996e4e';g.lineWidth=3;g.stroke()
      }
      g.restore();r(X,0,A,B,'#45666923')
     }
    }
    r(X,Y,4,B,'#101e28');r(X+4,Y,2,B,'#b0bec372')
   }
  }
 })
}
function plaque(key,jp,en,lines=false){
 return surface('mizuho-name-'+key,1024,320,(g,w,h,r)=>{
  r(0,0,w,h,lines?'#4a4847':'#28292a');
  if(lines)for(let i=0;i<5;i++)r(0,43+i*65,w,4,'#92918a');
  g.textAlign='center';g.font='bold '+(jp.length<=4?134:72)+'px sans-serif';
  g.fillStyle='#fff8e9';g.fillText(jp,512,153,916);
  g.font='44px sans-serif';g.fillText(en,512,242,900)
 })
}
function nameplate(key,label,wave=false){
 const mat=surface('mizuho-cut-'+key,1024,192,(g,w,h,r)=>{
  g.textAlign='center';g.font=wave?'bold 156px sans-serif':'bold 158px sans-serif';
  g.fillStyle='#f7f4ec';g.fillText(label,w/2,wave?135:153,1000);
  if(wave){
   g.beginPath();g.moveTo(198,174);g.quadraticCurveTo(590,115,954,183);
   g.quadraticCurveTo(550,146,198,174);g.fill()
  }
 });
 mat.alphaTest=.46;return mat
}

export function mizuho(scene,block,b){
 const {x,z,angle}=mizuhoFrame(b);
 const {box,solid,panel,quad,beam,finish}=facadeTools(scene,block,'みずほ丸の内タワー・銀行会館',x,z,angle);
 const tower=glazing('office'),hall=glazing('hall'),atrium=glazing('atrium'),woven=glazing('screen');
 tower.name=hall.name='Curtain walls';atrium.name='Lobbies';
 const stone=surface('mizuho-strip-stone',512,512,(g,w,h,r,R)=>{
  for(let j=0;j<10;j++){
   const n=58+round(9*R());
   r(0,j*51.2,w,52,'rgb('+n+','+n+','+(n-1)+')');
   r(0,j*51.2,w,2,'#848482');r(0,j*51.2+2,w,2,'#302f2f')
  }
  for(let i=0;i<9000;i++)r(R()*w,R()*h,2.5,1,R()<.5?'#ffffff18':'#0000001d')
 },true);
 const mizuhoName=plaque('tower','みずほ丸の内タワー','Mizuho Marunouchi Tower');
 const jbaName=plaque('jba','銀行会館','全国銀行協会   Japanese Bankers Association',true);
 const mark=nameplate('mark','MIZUHO',true),jba=nameplate('association','全国銀行協会');
 const glassFront=surface('mizuho-vestibule',768,512,(g,w,h,r,R)=>{
  const t=g.createLinearGradient(0,0,0,h);
  ['#273238','#b6aba0','#867b68','#8d8c76','#534c45','#c0b5a7'].forEach((c,i)=>t.addColorStop(i/5,c));
  r(0,0,w,h,t);r(0,152,w,263,'#28373b');
  for(let j=0;j<18;j++){
   r(3+j*43,153,28,252,R()<.45?'#8a795e':'#554f43');
   r(5+j*43,154,4,252,'#c8ac7a')
  }
  for(let j=0;j<3;j++){
   r(110+200*j,121,42,295,'#433f3c');r(119+200*j,124,3,288,'#cbb78b')
  }
  for(let j=0;j<9;j++)r(29+j*85,81+j%2*19,42,3,'#fff5c8');
  r(0,0,w,h,'#1f424834')
 });
 // Local axis d increases toward the outside. E/W span the street in
 // opposite directions so lettering stays readable on all four faces.
 function elevation(X,Z,dir,w,low){
  const v=round(sin(dir)),u=round(cos(dir));
  const at=(a,y,d)=>[X+u*a+v*d,y,Z-v*a+u*d];
  const part=(a,y,d,l,h,t,...args)=>box(...at(a,y,d),u?l:t,h,u?t:l,...args);
  const skin=(a,y,d,l,h,...args)=>panel(...at(a,y,d),l,h,dir,...args);
  const top=low?30.1:146.28,head=low?10.68:29.7;
  const count=round(w/(low?1.935:1.81));
  const rise=low?4.27:4.29;
  skin(0,(head+top)/2,.094,w+.202,top-head,white,low?hall:tower,count/8,(top-head)/(rise*(low?1:4)));
  if(low){
   // Bank Hall has four projecting brise-soleils and a short upper fascia.
   for(const h of [10.68,14.94,19.2,23.46,27.73,30.08]){
    part(0,h,.535,w+1.79,.144,1.13,steel);
    part(0,h,.985,w+2.04,.26,.19,silver);
    part(0,h-.143,.49,w+1.73,.067,.85,black)
   }
  }else{
   part(0,34,.126,w+.22,8.05,.095,slate);
   for(let j=0;j<=6;j++)part(0,29.8+17.14*j,.32,w+.8,.24,.56,silver);
   part(0,146.16,.25,w+.56,.22,.41,steel)
  }
  for(let i=0;i<=count;i++){
   const a=w*(i/count-.5);
   part(a,(top+head)/2,.29,low?.16:.12,top-head,low?.58:.41,low?black:steel);
   if(!low&&i%2===0)skin(a,(top+head)/2,.498,.098,top-head,silver)
  }
  if(!low){
   // Two-storey entrance, then a second tier of tall dark glazing.
   skin(0,20.16,.058,w+.15,19.02,white,atrium,w/12.8,1);
   part(0,29.56,.19,w+.61,.38,.49,black);
   for(let i=0,n=round(w/3.34);i<=n;i++){
    const a=w*(i/n-.5);
    part(a,20.17,.227,.183,19.12,.415,black);
    part(a,20.17,.431,.109,19.12,.046,silver)
   }
   part(0,10.74,.26,w+.79,.43,.66,silver)
  }
  const doors=dir===H&&!low?[-26.38,30.66]:dir===-H&&low?[-7]:dir===0&&!low?[-17.4]:[];
  const N=Math.max(1,round(w/7.1)),bay=w/N;
  const clear=a=>doors.every(c=>Math.abs(c-a)>jamb+.15);
  function panes(a,l,bottom,h,material){
   const y=bottom+h/2;
   skin(a,y,.056,l,h,white,material,l/bay,h/10.76,0,bottom/10.76);
   if(bottom)part(a,5.81,.119,l,.15,.14,black)
  }
  for(let k=0;k<N;k++){
   const L=k*bay-w/2,R=L+bay;
   const mat=dir===H&&!low&&k>=4&&k<8?woven:atrium;
   panes((L+R)/2,bay+.006,4.36,6.4,mat);
   let start=L;
   for(const center of doors){
    const l=center-jamb,r=center+jamb;
    if(l>=R||r<=L)continue;
    if(l>start)panes((start+l)/2,l-start,0,4.36,mat);
    start=r
   }
   if(start<R)panes((start+R)/2,R-start,0,4.36,mat);
   for(let j=1;j<4;j++){
    const a=L+bay*j/4,inset=clear(a)?0:4.35;
    part(a,5.32+inset/2,.128,.07,10.64-inset,.132,black)
   }
  }
  for(let i=0;i<=N;i++){
   const a=w*(i/N-.5),inset=clear(a)?0:4.35;
   part(a,5.31+inset/2,.093,.51,10.62-inset,.56,white,stone,1.52,1.5)
  }
  function door(a){
   // The threshold starts on the street. Position the metal-framed doors
   // at the real collision limit; a deeper vestibule is visible behind them.
   const back=-doorBack;
   part(a,4.32,-.59,jamb*2+.52,.19,3.96,slate);
   part(a,.013,-.93,2*jamb,.05,1.95,0x8c8a85);
   part(a,.041,-1.09,5.27,.02,1.31,0x424746);
   skin(a,2.15,back-2.1,2*jamb+.11,4.3,white,glassFront);
   part(a,4.28,back-.82,2*jamb,.183,2.75,0x9d9489);
   part(a,.031,back-.9,2*jamb,.068,2.53,0x867d70);
   // Interior lamp rows, display lattice, desk and mullions occupy
   // distinct planes behind the closed doors.
   part(a-.42,.515,back-1.64,3.48,1.04,.64,0x80735e);
   part(a-.42,1.054,back-1.64,3.52,.062,.67,0xeadac1);
   part(a-.69,1.246,back-1.73,.54,.326,.06,black);
   for(let s of [-1,1]){
    part(a+s*3.11,2.04,back-1.32,.19,4.08,.19,black);
    skin(a+s*2.352,2.1,back-1.24,1.272,4.2,white,woven,.25,.99)
   }
   for(let j=-3;j<=3;j++){
    part(a+j*1.236,2.11,back,.074,4.22,.119,slate);
    part(a+j*1.236,4.209,-.45,.27,.04,.114,0xfff0cc);
    part(a+j*1.236,4.181,back-1.13,.45,.04,.094,0xffefca);
    if(j===-1||j===1)for(const s of [-1,1])part(a+j*1.236+s*.123,1.4,back+.133,.054,1.12,.079,silver)
   }
   for(const y of [.143,1.14,3.12,4.15])part(a,y,back,2*jamb,y===1.14?.041:.08,.144,y===1.14?0xb4b7ae:black);
   for(const s of [-1,1]){
    part(a+s*(jamb+.101),2.125,-1.886,.225,4.26,4.32,white,stone,2.22,1.72);
    part(a+s*(jamb+.083),2.14,.29,.281,4.29,.19,steel);
    part(a+s*(jamb-.052),2.09,.166,.036,4.18,.025,0xffebc8)
   }
   part(a,4.412,.664,8.84,.235,1.473,black)
  }
  doors.forEach(door);
  if(dir===H&&!low){

   part(-32.21,5.29,.36,2.42,10.58,1.16,white,stone,2,1.85);
   skin(-32.21,1.69,.955,1.94,.69,white,mizuhoName);
   skin(-32.21,2.29,.957,1.95,.38,white,mark);
   for(const a of [-36.58,-12.68])part(a,5.31,.32,.53,10.64,.813,silver);
   const [sx,,sz]=at(-32.21,0,.51);solid(sx,sz,.96,2.42)
  }

  if(dir===0&&low)skin(-5.77,28.87,.615,9.66,1.68,white,jba);

 }
 elevation(59.37,74.19,0,60.17,false);
 elevation(89.46,37.095,H,74.19,false);
 elevation(59.37,0,Math.PI,60.17,false);
 elevation(29.29,37.095,-H,74.19,false);
 elevation(12.5,61.1,0,25,true);
 elevation(0,30.55,-H,61.1,true);
 elevation(14.65,0,Math.PI,29.3,true);
 elevation(25,59.15,H,3.9,true);
 elevation(27.145,57.2,0,4.29,true);

 // Marunouchi 1st Street. Preserve the two widths of the surveyed canopy
 // and the deep, open drive under it. No wall across the sidewalk.
 for(const [l,r,n,s] of [[5.57,29.3,61.1,80.51],[29.3,67,74.16,80.51],[67,90.08,74.16,76.62]]){
  const X=(l+r)/2,Z=(n+s)/2;
  box(X,10.33,Z,r-l,1.09,s-n,0x878789);
  box(X,10.35,s,r-l,1.11,.162,silver);
  for(let i=l+1.45;i<r;i+=2.93)box(i,9.744,Z,.079,.071,s-n-.66,0xffe8bf)
 }
 for(const [i,X] of [8.8,19.47,23.26,27.05].entries()){
  box(X,4.92,77.44,1.8,9.84,2.44,white,stone,1.8,2.2);solid(X,77.44,1.8,2.44);
  box(X,4.93,78.68,1.46,7.01,.072,i%2?0x798e88:0x484950)
 }
 for(const X of [34.8,61]){
  box(X,4.96,78.26,.8,9.92,.8,white,stone,1.5,2);solid(X,78.26,.8,.8)
 }
 // The south garage closes at the threshold, below the tall office glass.
 box(14.42,2.23,61.645,7.36,4.46,.38,black);solid(14.42,61.645,7.36,.38);
 for(let i=0;i<36;i++)box(14.42,.12+i*.106,61.85,6.73,.062,.03,0x323a3d);
 box(14.42,4.26,61.98,7.51,.77,.42,slate);
 panel(14.42,4.28,62.201,3.48,.574,0,white,nameplate('parking','P  駐車場'));
 for(const X of [11,17.9]){
  box(X,1.1,62.9,.254,2.2,.25,steel);solid(X,62.9,.254,.25);
  box(X,1.46,62.9,.354,.46,.32,black);
  box(X,1.49,63.08,.203,.146,.083,0x982e16)
 }
 box(14.42,.89,63,6.86,.108,.114,white);solid(14.42,63,6.86,.114);
 for(let i=0;i<12;i++)box(11.21+i*.559,.89,63,.214,.109,.132,0xcd5a3f);
 box(4.86,.602,66.72,.444,1.24,9.62,white,stone,1.8,1.5);solid(4.86,66.72,.444,9.62);
 panel(4.63,.838,65.43,2.61,.76,-H,white,jbaName);
 box(4.86,1.227,66.72,.54,.065,9.67,steel);
 // Preserved west balcony handrail and tile sample at the former site.
 box(4.85,.19,72.08,5.56,.38,.93,0xd5cec4);solid(4.85,72.08,5.56,.93);
 for(let i=0;i<24;i++){
  const X=2.44+.21*i;
  box(X,.79,72.08,i%8?.112:.35,.93,.315,0xede4d6);
  box(X,1.17,72.08,.172,.13,.38,0xdcd6c9)
 }
 box(4.85,1.32,72.08,5.59,.206,.58,0xf4ead9);
 box(8.49,.54,72.08,1.09,1.08,.61,0xe5ded4);solid(8.49,72.08,1.09,.61);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)panel(8.19+.194*i,.34+j*.118,72.392,.175,.101,0,0x743d2f);
 panel(8.49,.91,72.4,1,.235,0,white,nameplate('history','東京銀行集会所'));
 // Glazed roofs span the pedestrian cut-through. Open sky between spans.
 for(const [l,r,height] of [[49.96,60.14,10.38],[72.8,88.82,10.78]]){
  box((l+r)/2,height,-4.72,r-l,.135,9.42,0x96bfc9);
  for(let i=0,N=round((r-l)/1.26);i<=N;i++){
   const X=l+(r-l)*i/N;
   box(X,height-.116,-4.72,.154,.219,9.42,steel)
  }
  for(let j=0;j<4;j++)box((r+l)/2,height-.29,-.42-j*2.85,r-l,.34,.19,slate);
  for(const X of [l+.43,r-.43])for(const Z of [-2.67,-8.75]){
   box(X,(height-.41)*.5,Z,.305,height-.41,.305,slate);solid(X,Z,.305,.305)
  }
 }
 box(43.36,10.36,-1.056,13.2,.29,2.12,steel);
 // Small paving units follow the long axis of the lane. Keep both
 // linear drains flush so the route remains level under the roofs.
 const stonework=surface('mizuho-paving',512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,'#888888');
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const n=174+round(12*R());
   r(j*128,i*64,127.1,63.1,'rgb('+n+','+(n+1)+','+(n+2)+')')
  }
 },true);
 quad([0,.01,0],[89.6,.01,0],[89.6,.01,-9.36],[0,.01,-9.36],white,stonework,16,1.66);
 for(const z of [-4.46,-5.1])box(44.8,.015,z,89.6,.012,.061,0x595b5a);
 quad([10,.012,81.61],[39,.012,81.61],[39,.012,61.16],[10,.012,61.16],0x77767a,stonework,6,4);
 for(const X of [11.73,17.11])box(X,.013,71.46,.114,.023,19.14,0xd2cca9);
 for(const X of [11.01,17.98,29.75,33.12]){
  box(X,.44,77.22,.104,.89,.104,steel);solid(X,77.22,.104,.104);
  box(X,.844,77.22,.122,.062,.122,0xeedbc2)
 }
 const plants=leaves(surface),shade=shadows(surface);
 function bed(X,Z,w,d,height,lit=false){
  const a=w+.82,b=d+.82;
  quad([X-a/2,.013,Z+b/2],[X+a/2,.013,Z+b/2],[X+a/2,.013,Z-b/2],[X-a/2,.013,Z-b/2],white,shade);
  box(X,.141,Z,w,.29,d,lit?0xc5bbae:0x626260);solid(X,Z,w,d);
  if(lit)box(X,.097,Z,w+.035,.085,d+.035,0xffde9b);
  box(X,.29,Z,w-.14,.03,d-.14,0x413630);
  for(let i=.22;i<w;i+=.46)for(let j=.26;j<d;j+=.54){
   const t=sin(i*4+j*15+Z),h=height*(1+t*.16);
   if(height<.3){
    for(let k=0;k<4;k++)panel(X-w/2+i+.16*sin(k*2),.417,Z-d/2+j+.135*cos(k*1.6),.59,.398,t+k*.86,0x9fb689,plants,.49,.49,.005,.005);
    continue
   }
   for(let k=0;k<2;k++)panel(X-w/2+i,.29+h*.43,Z-d/2+j,.95,h,t+H*k,
     t>.1?0xddedca:0xb8cca5,plants,.491,.491,.005,.505)
  }
 }
 function tree(X,Z,h){
  const fork=[X+.12,1.47,Z+.05];beam([X,.26,Z],fork,h*.027,0x55473e);
  for(let i=0;i<7;i++){
   const a=i*2.39+X,y=h*(.935-i*.058),r=h*(.04+i*.02);
   const end=[X+cos(a)*r,y-.31,Z+sin(a)*r];
   const bend=[X+cos(a)*r*.44,(y+1.1)*.53,Z+sin(a)*r*.42];
   beam(fork,bend,h*.014,0x524639);beam(bend,end,h*.009,0x665648);
   for(let k=0;k<5;k++){
    const q=a+2.14*k;
    panel(end[0]+.28*cos(q),y+.28*sin(q),end[2]+.29*sin(q),h*.32,h*.423,q,
     i<3?0xe2f2b7:0xb7d4b5,plants,.49,.49,.505,.004)
   }
  }
 }
 for(const [X,w,h] of [[9,13,5.6],[23,10,4.1],[42,7,3.3],[68,8,3.8],[79,9,4.9]]){
  bed(X,-1.11,w,1.69,.69,true);tree(X+.76,-1.36,h);
  box(X,.493,-2.143,3.9,.113,.54,0x987358);solid(X,-2.143,3.9,.54);
  for(const s of [-1,1])box(X+s*1.49,.23,-2.143,.12,.46,.42,black)
 }
 for(const j of [5.37,14.48,32.25,42.09,53.48]){
  bed(-1.01,j,1.18,7.13,.72);tree(-1.01,j+.82,3.38+.89*cos(j))
 }
 bed(3.754,66.06,1.26,9.77,.195);
 bed(5.03,73.39,7.18,1.27,.44);
 bed(2.94,78.84,4,3.01,.42);tree(2.5,78.86,9.35);
 for(const X of [19,25,53.4]){
  bed(X,79.94,3.97,1.63,.55);tree(X-.64,79.86,3.2+sin(X))
 }
 for(const X of [71.22,80.43]){
  bed(X,79.43,7.79,1.91,.645);tree(X-.44,79.53,5.3+cos(X))
 }
 finish()
}
