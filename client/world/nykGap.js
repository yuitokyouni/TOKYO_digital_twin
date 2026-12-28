// Hibiya-dori to Nakadori, looking east between NYK (left) and MC (right).
// The two local coordinate systems follow the respective PLATEAU edges.
// The glazing, service equipment and planting are estimates from street level.
import {surface} from './marunouchi.js';
import {DoubleSide} from '../lib/three.js';

const {PI,sin,cos}=Math,west=-PI/2,white=0xffffff,iron=0x25313a;
function granite(){
 return surface('nyk-silver-granite',384,384,(g,w,h,r,R)=>{
  r(0,0,w,h,'#c4cbd3');
  for(let i=0;i<24000;i++)r(R()*w,R()*h,1.4,1.3,R()<.54?'#27303f28':'#ffffff4a');
  for(let i=0;i<4;i++){
   r(0,96*i,w,1.1,'#747984');r(0,96*i+1.1,w,.82,'#e2e9ed');
   r(i*96,0,.95,h,'#79808d')
  }
 },true)
}
export function mcPassage(k){
 const stone=granite();
 // Tall solid west return, then the service windows set back from the corner.
 k.box(-41.16,4,-16.48,2.04,8,4.32,white,stone,3.4,3.8);
 k.box(-41.16,18.87,-16.46,2.09,21.74,4.4,white,stone,3.4,3.8);
 k.box(-40.08,4,-11.48,1.66,8,6,0xbcc3c8,stone,3.4,3.8);
 for(let z of [-13.75,-12.45,-11.15,-9.85]){
  k.box(-40.923,2.77,z,.049,1.19,.73,0x424f55);
  k.panel(-40.955,2.76,z,.66,1.06,west,0x141f27);
  k.box(-41,2.16,z,.21,.06,.76,0x727a84)
 }
 // Granite under a continuous line of dark clerestory panes. Keep the original
 // double doors in a recess at the centre of the north elevation.
 for(const side of [-1,1]){
  k.box(side*22.88,2.65,-18,38.44,5.3,1.29,0xe7ecef,stone,3.4,3.8);
  k.box(side*3.74,2.5,-18.03,.22,5,.99,0x858e93);
  for(const y of [2.04,4.56])k.box(side*22.88,y,-18.654,38.42,.03,.04,0x5c6268)
 }
 k.box(0,4.57,-17.74,7.32,1.45,1.79,white,stone,3.4,3.8);
 k.box(0,6.32,-17.98,84.22,2.26,.84,0x1e323b);
 k.box(0,7.69,-17.98,84.22,.63,1.33,white,stone,3.4,3.8);
 for(let i=-21;i<=21;i++)k.box(1.995*i,6.32,-18.51,.104,2.12,.26,0x60676c);
 for(const x of [-39.73,-13.5,18.2,34.9]){
  k.box(x,1.51,-18.68,1.34,2.78,.086,iron);
  k.panel(x,1.5,-18.73,1.22,2.64,PI,0x535e65);
  k.box(x-.41,1.12,-18.763,.21,.044,.072,0xaaaeb2)
 }
}
function nykGlass(k){
 const panes=surface('nyk-lane-glass',512,512,(g,w,h,r,R)=>{
  const glass=g.createLinearGradient(0,0,0,h);
  ['#29414e','#6b94ab','#8eacc0','#415a6b','#395469','#80a3b4','#aac3cd'].forEach((c,i)=>glass.addColorStop(i/6,c));
  r(0,0,w,h,glass);
  for(let i=0;i<24;i++)r(i*22,0,5+R()*12,h,'#cee4ed19');
  for(let j=0;j<2;j++)for(let i=0;i<550;i++){
   const x=R()*w,y=j*256+Math.sin(x*.021)*48+R()*99+82;
   r(x,y,R()*11,R()*7,R()>.55?'#e6ffe020':'#1b462a17')
  }
  r(0,203,w,86,'#28333b');
  for(let x=0;x<w;x+=5)r(x,210,1.55,76,'#4b5158');
  for(let x=0;x<w;x+=128)r(x,0,6,h,'#1b2a35')
 });
 const stone=granite();
 // Carry two tiers of windows and their dark ventilation strip round the corner.
 for(const side of [false,true]){
  const span=side?10.3:80.56,n=side?3:19;
  function box(u,y,d,w,h,t,c,m){
   if(side)k.box(-42.52-d,y,13.65+u,t,h,w,c,m,4.5,4.2);
   else k.box(-42.52+u,y,23.95+d,w,h,t,c,m,4.5,4.2)
  }
  if(side)k.panel(-42.365,3.55,18.8,span,6.51,west,white,panes,n*.5,1);
  else k.panel(-2.24,3.55,23.795,span,6.51,0,white,panes,n*.5,1);
  for(let j=0;j<n;j++)box(span*(j+.5)/n,3.49,-.262,.65,6.78,.63,white,stone);
  for(const y of [.39,3.14,4.24,6.76])box(span/2,y,-.087,span,.102,.22,iron);
  box(span/2,.22,-.18,span,.27,.42,0x8f9497);
  box(span/2,7.4,.013,span,1.06,.19,white,stone);
  box(span/2,7.94,.04,span,.079,.26,0x6d767c)
 }
 k.box(-42.36,3.47,23.82,.11,6.69,.11,iron)
}
export function nykPassage(k){
 nykGlass(k);planting(k);serviceScreen(k)
}

function planting(k){
 const leaves=surface('nyk-leaf-clusters',384,384,(g,w,h,r,R)=>{
  for(let j=0;j<310;j++){
   const a=R()*2*PI,d=Math.sqrt(R())*.418,x=w*(.5+d*cos(a)),y=h*(.5+d*sin(a));
   for(let i=0;i<39;i++){
    const b=R()*2*PI,size=Math.sqrt(R())*26;
    const shade=.55*R()+.46*(1-y/h);
    g.fillStyle='rgb('+(16+76*shade|0)+','+(39+120*shade|0)+','+(26+36*shade|0)+')';
    g.beginPath();g.ellipse(x+size*cos(b),y+size*sin(b),1.5+R()*3.5,2.6,b,0,2*PI);g.fill()
   }
  }
 });
 leaves.alphaTest=.47;leaves.side=DoubleSide;
 function shrub(x,y,z,w,h,tint){
  for(let a of [.12,1.4,2.3])k.panel(x,y,z,w,h,a+x,tint,leaves)
 }
 function hedge(x,z,w,d,h){
  const n=Math.ceil(Math.max(w,d)/.63);
  k.box(x,.31*h+.155,z,w-.38,.62*h,d-.38,0x455634);
  for(const side of [-1,1])for(const f of [-.25,0,.25]){
   shrub(x+(w>d?side*(w*.5-.18):w*f),h*.61+.11,z+(w>d?d*f:side*(d*.5-.18)),1.36,h*.95,0xdceaca)
  }
  for(let j=0;j<n;j++)for(let side of [-1,1]){
   const t=(j+.5)/n-.5;
   const X=x+(w>d?t*w:side*w*.42),Z=z+(w>d?side*d*.42:t*d);
   const tint=side===1?0xbdd4bc:0xeaf0db;
   k.panel(X,h*.61+.12,Z,1.55,h*1.12,w>d?0:west,tint,leaves);
   k.panel(X,h*.63+.1,Z,1.64,h*1.04,.55+X*.42+Z*.17,tint,leaves)
  }
  k.solid(x,z,w,d)
 }
 function tree(x,z,h){
  k.lathe(x,z,[[.2,.031*h],[h*.5,h*.018,0x695748]],7);
  for(let i=0;i<7;i++){
   const a=i*2.4+x,t=h*(.49+.047*i+.04*cos(a)),u=x+h*.165*cos(a),v=z+h*.165*sin(a);
   k.beam([x,h*(.34+.02*i),z],[u,t,v],.018*h,0x5d4d3d);
   shrub(u,t+.06*h,v,h*(.39+.09*sin(a)),h*(.34+.078*cos(a)),i<3?0x99bcae:0xccdac2)
  }
  shrub(x,h*.818,z,h*.454,h*.389,0xdfe9cb)
 }
 // Planting starts behind the glass screen. Interrupt the beds at doorways.
 for(const [x,l] of [[-27,26],[2,20],[24.5,20]]){
  k.box(x,.38,26.78,l,.48,2.53,0x81878a);
  hedge(x,26.78,l,2.32,1.17);
  for(const j of [-1,0,1])tree(x+j*l*.348,26.8,5.42+sin(x+j))
 }
 // Raised planting at both corners, plus a taller kerbside tree. Keep the
 // north-south tactile strip and the existing lamp by the kerb unobstructed.
 for(const [z,w] of [[20.57,5.96],[37.72,5.27]]){
  k.box(-43.08,.28,z,1.45,.285,w+.12,0xa0a5a4);
  hedge(-43.08,z,1.38,w,.81)
 }
 hedge(-49.74,37.97,1.46,10.8,1.07);
 tree(-49.62,39.17,8.78);
 for(let z=12;z<22;z++)shrub(-41.97,8.08,z,1.63,.41,0xbbc9ae);
 // Preserve an accessible gap in the alternating row of posts and planters.
 for(const z of [28.58,29.96,31.96,33.94]){
  k.lathe(-42.87,z,[[.15,.168],[.2,.168,0x596266],[.62,.165,0xaab6bb],[.65,.16,0x65717b],
   [.69,.16,0xc3cacf],[.766,.14,0xd6dee2],[.816,.082,0xdde5eb],[.834,0,0xf0f2f0]],10);
  k.solid(-42.87,z,.336,.336)
 }
 for(const z of [29.28,32.55,33.32]){
  k.lathe(-42.68,z,[[.15,.137],[.53,.213,0x353d45],[.56,.215,0x788084],[.56,0,0x524735]],8);
  k.beam([-42.68,.56,z],[-42.68,1.06,z],.033,0x49382c);
  shrub(-42.68,1.07,z,.47,.426,0xabc5a9);shrub(-42.68,.58,z,.56,.229,white);
  k.solid(-42.68,z,.42,.42)
 }
}

function serviceScreen(k){
 const screen=surface('nyk-tinted-screen',128,256,(g,w,h,r)=>{
  const tint=g.createLinearGradient(0,0,w,h);
  ['#85bbc8','#588992','#437985'].forEach((c,i)=>tint.addColorStop(i/2,c));
  r(0,0,w,h,tint);r(0,0,w,4,'#416168');r(2,0,3,h,'#cfe7ed')
 });
 screen.transparent=true;screen.depthWrite=false;screen.opacity=.78;
 screen.side=DoubleSide;screen.name='Lobbies';
 const stone=granite();
 k.box(-41.49,.74,26.24,2.07,1.2,3.78,0xe5edef,stone,3.6,2.3);
 k.solid(-41.49,26.24,2.07,3.78);
 for(let i=0;i<=4;i++){
  const x=-42.4+i*.94;
  k.box(x,2.05,24.51,.036,1.47,.05,0xa8c2c4);
  if(i<4)k.panel(x+.47,2.05,24.51,.938,1.47,0,white,screen)
 }
 k.box(-40.52,2.8,24.51,3.91,.043,.097,iron);
 k.box(-39.695,.7,24.51,2.25,1.13,.25,0xa2aaac);
 k.solid(-39.695,24.51,2.25,.25);
 k.panel(-42.534,.714,26.42,2.13,.745,west,0xe4e4dd);
 for(const z of [25.68,26.22,26.76])for(const y of [.65,.94]){
  k.box(-42.55,y-.139,z,.054,.084,.34,0xa32426);
  for(const dz of [-.092,.092])k.box(-42.601,y,z+dz,.13,.121,.128,0x737b7f)
 }
 // Small, red-edged roundel above the service cabinet.
 const roundel=surface('nyk-roundel',128,128,(g)=>{
  for(const [radius,c] of [[62,'#f6f4eb'],[58,'#ca3039'],[48,'#205395']]){
   g.fillStyle=c;g.beginPath();g.arc(64,64,radius,0,PI*2);g.fill()
  }
  g.strokeStyle='#cb3337';g.lineWidth=12;g.beginPath();g.moveTo(27,25);g.lineTo(101,103);g.stroke()
 });
 roundel.alphaTest=.5;roundel.side=DoubleSide;
 k.box(-41.92,1.67,26.49,.053,.83,.052,0x919da1);
 k.panel(-41.97,2.03,26.49,.541,.541,west,white,roundel);
 // A short row of linked cones alongside the service entrance.
 for(let j=0;j<9;j++){
  const x=-41.25+j*1.44,z=34+j*.012;
  k.box(x,.186,z,.38,.066,.38,0x353639);
  k.lathe(x,z,[[.22,.157],[.66,.076,0xed5326],[.745,.059,0xf2e3d3],[.878,.034,0xe14417],[.878,0,0x772b16]],7);
  if(j)for(let i=0;i<6;i++){
   const p=t=>[x-.24*t,.84-.12*sin(t*PI/6),z-.002*t];
   k.beam(p(i),p(i+1),.032,i%2?0xe6c557:0x353331)
  }
 }
 k.solid(-35.49,34.05,11.9,.45);
 // Small dark setts between the guardrail and the smooth walking surface.
 const setts=surface('nyk-kerb',192,192,(g,w,h,r,R)=>{
  r(0,0,w,h,'#53595d');
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
   const v=89+Math.round(R()*39);
   r(x+1,y+1,14,14,'rgb('+v+','+(v+4)+','+(v+6)+')');
   r(x+1,y+1,14,1,'#d7dce56e')
  }
 },true);
 k.quad([-50.49,.15,32.65],[-48.96,.15,32.65],[-48.96,.15,24],[-50.49,.15,24],white,setts,1,6);
 // Low stainless guards on the Hibiya-dori kerb.
 for(const z of [25.32,28.13,30.94]){
  const p=t=>[-50.08,t[0],z+t[1]],arc=[[.155,-1.31],[.761,-1.31],[.856,-1.26],[.9,-1.15],[.9,1.15],[.856,1.26],[.761,1.31],[.155,1.31]];
  for(let i=1;i<arc.length;i++)k.beam(p(arc[i-1]),p(arc[i]),.057,0xa4b2b7);
  k.solid(-50.08,z,.06,2.69)
 }
 k.box(-49.29,1.81,32.91,.065,3.34,.065,0x78838a);
 k.panel(-49.29,3.38,32.84,.67,.67,PI,white,roundel)
}
