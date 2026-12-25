// Paid Z08 ⇄ C11 passage beyond car 10. Distinct from the car 7 exit
// through the Imperial Palace District Gate. Photos and sequence:
// https://norikaemap.com/otemachi/0705/
// https://www.tokyometro.jp/station/yardmap_img/figure_yardmap_otemachi_all.jpg
// Local metres, +x east, +z south. Runs, landings and levels are approximate.
// The two platform edges themselves are outside this model.
import * as T from '../lib/three.js';
import {surface,facadeTools} from './marunouchi.js';
import {roundel} from './oteChiyodaWalk.js';
const {PI,sin,cos,abs,min,max}=Math,H=PI/2,W=0xffffff,ink=0x181b20,ceil=3.04;
export const zcOutline=[
 [-19,-3.4],[-2.8,-3.4],[-2.8,-4.2],[4,-4.2],[4,-2.85],[20,-2.85],
 [20,2.85],[4,2.85],[4,4.2],[-2.8,4.2],[-2.8,3.4],[-13,3.4],[-13,22],[-19,22]
];
export const zcTactile=[[19.55,.46,16.22,.46],[3.84,.46,-.95,.46],[-.95,.46,-.95,2.08],
  [-.95,2.08,-15.67,2.08],[-15.67,2.08,-15.67,7.84],[-15.67,18.16,-15.67,21.56]];
const floor=(x,z)=>.45*(max(0,min(10,z-8))-max(0,min(12,x-4)));
function inside(x,z){
 return x>=-19&&x<=20&&(
  abs(z)<=2.85||x<=4&&abs(z)<=3.4||x>=-2.8&&x<=4&&abs(z)<=4.2||x<=-13&&z>=0&&z<=22)
}
const contains=(x,z,r=0)=>[-r,r].every(i=>[-r,r].every(j=>inside(x+i,z+j)));
export const oteZCRoom={
 id:'oteZC',label:'大手町駅　半蔵門線・千代田線 改札内のりかえ（部分再現）',
 start:[1.55,.40,-H+.064,-.09],anchor:{x:-213,z:-572,yaw:-H},links:[],outline:zcOutline,contains,floor,build
};

function paint(name,w,h,draw){
 const m=surface('ote-zc-'+name,w,h,(g,w,h,r,R)=>{
  const t=(s,x,y,size,width,c='#fff')=>{
   g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;
   g.font='600 '+size+'px "Noto Sans CJK JP",sans-serif';g.fillText(s,x,y,width)
  };
  const grad=(x,y,u,v,...colors)=>{
   const l=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l
  };
  draw(g,r,t,grad,R)
 });
 m.side=T.DoubleSide;return m
}
function arrow(g,x,y,angle,color,hook=false){
 g.save();g.translate(x,y);g.rotate(angle);
 g.strokeStyle=color;g.lineWidth=10;g.beginPath();
 g.moveTo(-24,-4);g.lineTo(0,-27);g.lineTo(24,-4);g.moveTo(0,-27);
 if(hook){g.lineTo(0,9);g.quadraticCurveTo(0,28,-19,28);g.lineTo(-42,28)}
 else g.lineTo(0,30);
 g.stroke();g.restore()
}
function yellowSign(hook){
 return paint(hook?'fork':'lower',1344,112,(g,r,t,grad)=>{
  const dark='#211f23';
  r(0,0,1344,112,grad(0,0,0,112,'#111628','#24314b','#18203a'));
  r(0,0,746,112,grad(0,0,0,112,'#ffd548','#ffed91','#ffe16a'));
  arrow(g,48,55,hook?PI:0,dark,hook);
  t('皇居方面改札',245,33,35,275,dark);t('Imperial Palace District Gate',245,70,20,276,dark);
  t('皇居方向检票口   고쿄 방면 개찰구',245,94,13,260,dark);
  t('出口',414,38,19,42,dark);t('Exit',414,65,15,38,dark);
  t('C1-14・D1-7',531,51,36,176,dark);
  r(629,19,98,58,'#fffef3');
  for(const [x,c] of [[645,'#d73a58'],[675,'#2772b8']]){
   g.beginPath();g.arc(x,29,5,0,2*PI);g.fillStyle=c;g.fill();
   r(x-7,36,14,18,c);r(x-5,51,4,18,c);r(x+1,51,4,18,c)
  }
  // Draw the chair with strokes to avoid platform-dependent emoji glyphs.
  g.fillStyle=g.strokeStyle='#29456b';g.lineWidth=3;
  g.beginPath();g.arc(701,30,4,0,PI*2);g.fill();
  g.beginPath();g.moveTo(701,36);g.lineTo(703,49);g.lineTo(715,49);g.lineTo(720,61);
  g.moveTo(702,41);g.lineTo(712,41);g.stroke();
  g.beginPath();g.arc(703,55,10,0,4.1);g.stroke();
  t('65m',679,91,18,69,dark);
  arrow(g,807,54,0,'#fff');
  for(const [x,id,jp,en] of [[901,'C','千代田線','Chiyoda Line'],[1111,'I','都営三田線','Toei Mita Line']]){
   const mita=id==='I';
   r(x-36,20,72,72,'#fff');roundel(g,t,x,56,67,id);
   const u=x+(mita?127:101);
   t(jp,u,mita?55:38,31,mita?156:119);t(en,u,mita?86:75,17,mita?154:124)
  }
  r(1161,12,155,23,'#ffdd63');t('改札外のりかえ',1238,23,16,144,dark)
 })
}
function directions(line,jp,en,angle){
 return paint('to-'+line+'-'+angle,512,96,(g,r,t,grad)=>{
  r(0,0,512,96,grad(0,0,0,96,'#101527','#263146','#131727'));
  if(angle!==null)arrow(g,56,47,angle,'#fff');
  const shift=angle===null?-42:0;
  roundel(g,t,142+shift,48,78,line);
  t(jp,344+shift,30,35,291);t(en,344+shift,69,22,292)
 })
}
function finishes(){
 const panels=paint('wall',576,384,(g,r,t,grad,R)=>{
  r(0,0,576,384,grad(0,0,0,384,'#10131a','#282d36','#555661','#343441','#202025','#151519'));
  r(0,102,576,134,grad(0,102,0,236,'#d9efff00','#b8deff24','#fff5','#c0c6f100'));
  for(let x=0;x<576;x+=96){
   r(x,0,96,384,grad(x,0,x+96,0,'#1717183d','#cbdafa13','#1113211d'));
   r(x,0,96,384,R()<.5?'#0001':'#798ab111');
   r(x,0,1.9,384,'#0f0f15');r(x+2,0,1.15,384,'#878b95');
   r(x+13,117,68,70,grad(x+13,0,x+81,0,'#b9ddff00','#aaceff24','#b9ddff00'))
  }
  r(0,365,576,19,'#222227');r(0,366,576,2,'#77757a')
 });
 const roof=paint('soffit',384,384,(g,r,t,grad)=>{
  r(0,0,384,384,grad(0,0,384,0,'#9e9587','#dacdb9','#c5b8a5','#ddd7cc','#968f88'));
  for(let y=0;y<384;y+=24){r(0,y,384,2,'#776d62');r(0,y+2,384,1,'#f6e5c6')}
  r(0,0,2,384,'#534e48')
 });
 const tile=(dark)=>paint(dark?'stone':'cream',512,512,(g,r,t,grad,R)=>{
  const step=dark?128:64;
  r(0,0,512,512,dark?'#5e5651':'#9c9486');
  for(let i=0;i<512;i+=step)for(let j=0;j<512;j+=step){
   const c=Math.floor((dark?102:202)+14*R());
   r(i+1,j+1,step-1,step-1,'rgb('+c+','+(c-5)+','+(c-14)+')');
   r(i+1,j+1,step-1,1,'#fff5')
  }
  for(let i=0;i<18000;i++)r(512*R(),512*R(),1.4,1.3,R()<.5?'#231c181f':'#f3faef30');
  r(0,0,512,512,grad(0,0,512,0,'#46342427','#f0ead614','#fdfeff26','#7c716825'));
  if(dark)r(0,0,512,512,grad(0,0,0,512,'#16171a21','#cfced724','#eee8e409','#16171a21'))
 });
 const steel=paint('chrome',192,192,(g,r,t,grad)=>{
  r(0,0,192,192,grad(0,0,192,0,'#403d38','#8a8b85','#f7f4e6','#62605c','#474a47','#b3b5ac','#faf7e6','#565752'));
  r(0,0,192,192,grad(0,0,0,192,'#171a1c60','#fff0','#dddeec0f','#05050688'))
 });
 const bar=paint('ribbed',96,96,(g,r)=>{
  r(0,0,96,96,'#bb8a31');r(1,1,94,94,'#e6b13a');
  for(let i=0;i<4;i++){
   r(8,7+24*i,80,13,'#a4711c');r(7,6+24*i,80,10,'#f7c946');r(7,6+24*i,80,3,'#fff1a7')
  }
 });
 const dot=paint('dots',96,96,(g,r)=>{
  r(0,0,96,96,'#e6b13a');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(const dy of [2,-1]){
   g.fillStyle=dy===2?'#9f7726':'#ffda68';g.beginPath();g.arc(i*19+9,j*19+9+dy,5,0,2*PI);g.fill()
  }
 });
 return {panels,roof,steel,bar,dot,dark:tile(true),pale:tile(false)}
}

function build(scene,block){
 scene.background=new T.Color(0x696460);
 const kit=facadeTools(scene,block,'大手町駅　半蔵門線・千代田線 改札内連絡通路',0,0,0);
 const flat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const q=(a,b,c,d,color,m=flat,...uv)=>kit.quad(a,b,c,d,color,m,...uv);
 const box=(x,y,z,w,h,d,c,m=flat)=>kit.box(x,y,z,w,h,d,c,m);
 const {panel,solid,beam}=kit;
 const {panels,roof,steel,bar,dot,dark,pale}=finishes();
 const toC=directions('C','千代田線','Chiyoda Line',-H);
 const toZ=directions('Z','半蔵門線','Hanzomon Line',0);
 const horizontal=(x,z,X,Z,y,mat,tile=4,c=W)=>
  q([x,y,Z],[x,y,z],[X,y,z],[X,y,Z],c,mat,(Z-z)/tile,(X-x)/tile);
 function path(x,z,X,Z,mat=bar){
  const l=Math.hypot(X-x,Z-z),a=(Z-z)*.16/l,b=(x-X)*.16/l,h=floor(x,z)+(mat===dot ? .023 : .015);
  q([x+a,h,z+b],[X+a,h,Z+b],[X-a,h,Z-b],[x-a,h,z-b],W,mat,Math.round(l/.32),1)
 }
 // Clip the shell to the landings so its ceiling follows both flights.
 for(const [i,[x,z]] of zcOutline.entries()){
  const [X,Z]=zcOutline[(i+1)%zcOutline.length],dx=X-x,dz=Z-z;
  const cuts=[0,1];
  if(dx)cuts.push((16-x)/dx);
  if(dz)cuts.push((8-z)/dz,(18-z)/dz);
  cuts.sort((a,b)=>a-b);
  for(let j=1;j<cuts.length;j++){
   const u=cuts[j-1],v=cuts[j];
   if(u<0||v>1||u===v)continue;
   const a=x+u*dx,b=z+u*dz,c=x+v*dx,d=z+v*dz,l=floor(a,b),h=floor(c,d);
   q([a,l,b],[c,h,d],[c,h+ceil,d],[a,l+ceil,b],W,panels,Math.hypot(a-c,b-d)/5.2)
  }
 }
 for(const [x,z,X,Z,mat] of [[-2.8,-4.2,4,4.2,pale],[-19,-3.4,-2.8,3.4,dark],
  [-19,3.4,-13,8,dark],[-19,18,-13,22,pale],[16,-2.85,20,2.85,pale]]){
  const y=floor(x,z);
  horizontal(x,z,X,Z,y,mat);
  horizontal(x,z,X,Z,y+ceil,roof,2.8)
 }
 for(let j=0;j<9;j++){
  const x=3.51-j*2.62,w=x> -2.8?8.32:6.69;
  box(x,3.019,0,.153,.049,w,ink);
  for(const z of [-2.25,0,2.25])box(x,2.988,z,.115,.024,.198,0xfffef3)
 }
 for(const z of [4.57,6.87,18.72,20.92]){
  const y=floor(-16,z)+3;
  box(-16,y,z,5.91,.065,.17,ink);
  for(const x of [-17.7,-14.3])box(x,y-.036,z,.18,.009,.13,0xfffef2)
 }
 // A single ribbed route runs left of both posts, then turns south at C.
 for(const [x,z,X,Z] of zcTactile)path(x,z,X,Z);
 for(const z of [.46,2.08])path(-1.27,z,-.63,z,dot);
 path(-15.99,2.08,-15.35,2.08,dot);
 path(-15.99,21.49,-15.35,21.49,dot);
 path(19.49,.14,19.49,.78,dot);
 for(const x of [3.66,16.34])path(x,-2.67,x,2.67,dot);
 for(const z of [7.66,18.34])path(-18.86,z,-13.14,z,dot);

 // West-facing view from the top of the first staircase.
 function hanging(x,y,w,h,mat){
  box(x,y,0,.118,h+.056,w+.063,ink);
  panel(x+.063,y,0,w,h,H,W,mat);
  panel(x-.063,y,0,w*.55,h*.93,-H,W,toZ);
  for(const z of [-.43,-.22,.22,.43])box(x,(y+h*.5+ceil)/2,z*w,.041,ceil-y-h*.5,.049,ink)
 }
 hanging(-1.93,2.504,6.641,.558,yellowSign(true));
 hanging(16.17,-5.4+2.5,5.576,.493,yellowSign(false));
 const bands=paint('warning',96,160,(g,r)=>{
  r(0,0,96,160,'#ffca36');
  g.translate(48,80);g.rotate(.55);
  for(let j=-100;j<100;j+=40)r(-113,j,226,20,'#16171c')
 });
 for(const z of [0,-3.35]){
  const x=z?-2.74:-2.11;
  box(x,1.517,z,.158,3.034,.131,W,steel);
  box(x,1.555,z,.162,.572,.134,W,bands);
  box(x,.117,z,.185,.234,.159,0x707471);
  solid(x,z,.17,.15)
 }
 // Soft contact shadows beneath the posts and reflected panels in the stone.
 const shadow=paint('post-shadow',96,96,(g,r)=>{
  const a=g.createRadialGradient(48,48,6,48,48,48);
  a.addColorStop(0,'#160f1199');a.addColorStop(1,'#241a1900');r(0,0,96,96,a)
 });
 shadow.transparent=true;shadow.depthWrite=false;
 for(const [x,d] of [[-8,1.49],[-2.11,.49]])horizontal(x-d,-d,x+d,d,.005,shadow,d*2);
 const chart=paint('map',192,512,(g,r,t,grad)=>{
  r(0,0,192,512,grad(0,0,192,512,'#253756','#15233d','#1f3152'));
  arrow(g,94,55,0,'#fff');roundel(g,t,33,132,48,'C');
  t('千代田線',121,121,23,116);t('Chiyoda Line',121,145,14,114);
  r(12,180,168,2,'#8c9ec2');arrow(g,95,236,PI,'#fff');
  for(const [id,y,jp,en] of [['Z',319,'半蔵門線','Hanzomon Line'],['M',412,'丸ノ内線','Marunouchi Line']]){
   roundel(g,t,33,y,48,id);t(jp,121,y-12,21,116);t(en,121,y+12,13,114)
  }
 });
 box(-8,1.52,0,1.08,3.04,1.08,0x28292d);
 box(-8,.1,0,1.1,.2,1.1,W,steel);
 solid(-8,0,1.1,1.1);
 panel(-7.453,1.55,0,.702,1.88,H,W,chart);
 const light=paint('lightbox',640,256,(g,r,t,grad)=>{
  r(0,0,640,256,grad(0,0,640,256,'#f7fffe','#fff','#d7e8ff'));
  for(let i=0;i<2;i++){
   const x=320*i;
   r(x,0,3,256,'#878582');
   t(i?'綾瀬・北綾瀬方面':'代々木上原方面',x+158,42,24,245,'#424c54');
   r(x+30,114,263,7,'#009e73');
   for(let j=0;j<10;j++){
    r(x+40+26*j,110,12,14,'#249a70');
    r(x+42+26*j,112,8,10,'#fff');
    r(x+42+26*j,139,4,22+j%4*12,'#686c78')
   }
  }
 });
 panel(-8.547,1.73,0,.96,.23,-H,W,toZ);
 box(-18.94,1.65,.98,.112,1.59,4.06,ink);
 panel(-18.878,1.65,.98,3.96,1.49,H,W,light);
 box(-18.797,2.735,1.36,.33,.547,3.27,ink);
 panel(-18.624,2.735,1.36,3.214,.5,H,W,toC);
 const end=paint('limit',512,128,(g,r,t)=>{
  r(0,0,512,128,'#202b38');
  t('この先は再現範囲外です',256,40,32,455);
  t('End of the modelled passage',256,93,21,436,'#cbd8e2')
 });
 function boundary(x,z,a,label){
  const y=floor(x,z);
  panel(x,y+2.48,z,3.52,.622,a,W,label);
  panel(x,y+1.46,z,2.3,.57,a,W,end);
  for(let k=0;k<2;k++)box(x,y+.43+k*.52,z,a===PI?5.95:.07,.065,a===PI ? .07 : 5.69,W,steel);
  for(const s of [-2.58,-1,1,2.58])box(x+cos(a)*s,y+.48,z-sin(a)*s,.084,.975,.084,W,steel)
 }
 boundary(19.878,0,-H,directions('Z','半蔵門線','Hanzomon Line',null));
 boundary(-16,21.88,PI,directions('C','千代田線','Chiyoda Line',null));

 // Narrow framed wall vents and a brushed metal return flank the junction.
 for(const side of [-1,1]){
  box(-3.78,.465,side*3.375,.7,.49,.04,0x24262b);
  for(let i=0;i<10;i++)box(-3.78,.268+i*.042,side*3.349,.666,.016,.03,0x696865)
 }
 box(-2.766,1.517,-3.797,.059,3.033,.805,W,steel);

 // Shared flight coordinates (distance uphill, lateral offset, height).
 // The central staircase at the north end of the Chiyoda platform has
 // escalators on both sides. Operating hours and direction are unspecified.
 function flight(upper){
  const run=upper?10:12,w=upper?3:2.85,n=upper?30:36;
  const s=upper?[-w,-1.4,1.4,w]:[-w,-.64,w];
  const y=u=>(upper?0:-5.4)+u*.45;
  const p=(u,v,h)=>upper?[-16+v,h,8+u]:[16-u,h,v];
  const at=(u,v,h)=>p(u,v,y(u)+h);
  const rect=(u,v,U,V,h,c,m=flat)=>q(at(u,v,h),at(U,v,h),at(U,V,h),at(u,V,h),c,m);
  const rail=(u,v,U,V,h,size,color)=>beam(at(u,v,h),at(U,V,h),size,color);
  q(at(0,-w,ceil),at(0,w,ceil),at(run,w,ceil),at(run,-w,ceil),W,roof,w/1.4,run/2.8);
  for(const v of [-1.65,1.65])rect(0,v-.115,run,v+.115,3.012,0xfffce8);
  for(let i=1;i<s.length;i++){
   const escalator=i!==2,l=s[i-1],r=s[i],tread=escalator?0x4b4d4f:0xbdb8af;
   for(let j=0;j<n;j++){
    const a=run*j/n,b=run*(j+1)/n,h=y(b);
    q(p(a,l,y(a)),p(a,r,y(a)),p(a,r,h),p(a,l,h),escalator?0x29292e:0x97958e);
    q(p(a-.001,l,h-.023),p(a-.001,r,h-.023),p(a-.001,r,h),p(a-.001,l,h),escalator?0x777575:0x686863);
    q(p(a,l,h),p(a,r,h),p(b,r,h),p(b,l,h),tread);
    if(!escalator&&!upper){
     const mid=(l+r)*.5;
     q(p(a-.002,mid-.026,y(a)),p(a-.002,mid+.026,y(a)),p(a-.002,mid+.026,h),p(a-.002,mid-.026,h),0x384876);
     q(p(a,mid-.026,h+.005),p(a,mid+.026,h+.005),p(b,mid+.026,h+.005),p(b,mid-.026,h+.005),0x465585)
    }
    q(p(a,l,h+.003),p(a,r,h+.003),p(a+.034,r,h+.003),p(a+.034,l,h+.003),escalator?0xdca648:0x696969)
   }
  }
  for(const [i,v] of s.entries()){
   const end=i===0||i===s.length-1;
   const side=end?v-Math.sign(v)*.135:v;
   const edge=i!==s.length-1||upper;
   if(!edge){
    rail(0,side,run,side,.898,.069,0xb6b7ba);
    for(let u=0;u<=run;u+=1.5)beam(at(u,side,.898),at(u,w,.786),.037,0x777674);
    continue
   }
   for(const dv of [-.1,.1]){
    const a=side+dv;
    q(at(0,a,.005),at(run,a,.005),at(run,a,.886),at(0,a,.886),0x727780);
    rail(0,a,run,a,.813,.047,0xd0cdc6)
   }
   rail(0,side,run,side,.902,.192,0x171920);
   for(const u of [0,run]){
    const [x,h,z]=p(u,side,y(u)+.464);
    box(x,h,z,.206,.928,.206,W,steel);
    const sign=u===0?-1:1;
    // Rounded return at the comb. Join both sides to a central steel core.
    for(let j=0;j<9;j++){
     const a=j*PI/9,b=a+PI/9;
     const tip=(v,t,r=.26)=>p(u+sign*r*sin(t),side+v,y(u)+.635+r*cos(t));
     q(tip(-.106,a),tip(.106,a),tip(.106,b),tip(-.106,b),ink);
     for(const v of [-.106,.106]){
      q(tip(v,a),tip(v,b),tip(v,b,.195),tip(v,a,.195),0x282932);
      q(tip(v,a,.195),tip(v,b,.195),tip(v,b,.012),tip(v,a,.012),j%3?0xaaa9a2:0x92918e)
     }
    }
   }
   const [x,,z]=p(run/2,side,0);
   solid(x,z,upper ? .205 : run+.52,upper ? run+.52 : .205)
  }
 }
 flight(false);flight(true);
 kit.finish()
}
