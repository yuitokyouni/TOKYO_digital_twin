// The open corner linking Naka-dori to the museum garden. Dimensions are
// estimated from the surveyed arc and the two frontages, not the upper tower.
import {surface,facadeTools} from './marunouchi.js';
import {leaves} from './museumGarden.js';
import {frontage} from './frontage.js';
const {cos,sin,PI}=Math,black=0x202326,iron=0x353737,tin=0x5e625e,cream=0xe4e0cd;
function dial(){
 const mat=surface('brick-clock',512,512,(c,w,h,rect,R)=>{
  const color=c.createRadialGradient(181,153,28,256,261,259);
  ['#fff5ce','#f2d799','#c88f50','#88562b'].forEach((v,i)=>color.addColorStop([0,.79,.93,1][i],v));
  c.translate(256,256);
  c.beginPath();c.arc(0,0,254,0,2*PI);c.fillStyle=color;c.fill();
  function ring(d,s,col){
   c.beginPath();c.arc(0,0,d,0,2*PI);c.lineWidth=s;c.strokeStyle=col;c.stroke()
  }
  for(const [d,s,t] of [[246,13,'#70512e'],[239,4,'#f9db90'],[230,3,'#4e341b'],[217,3,'#f9df98'],[159,2,'#93683f'],[140,4,'#efd9ad']])ring(d,s,t);
  const brown='#352d25';
  c.fillStyle=brown;c.textAlign='center';c.textBaseline='middle';c.font='bold 44px "Times New Roman",serif';
  for(let k=0;k<60;k++){
   c.save();c.rotate(k*PI/30);
   if(k%5===0){
    c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][k/5],0,-187,82);
    rect(-4,-228,8,14,brown)
   }else rect(-1.7,-228,3.4,10,brown);
   c.restore()
  }
  // Stable hands for deterministic street-level comparisons.
  for(const [a,l,d] of [[-.89,124,11],[.53,183,7]]){
   c.save();c.rotate(a);c.beginPath();c.moveTo(-d,34);c.lineTo(-d,-l*.65);
   c.lineTo(-1.7*d,-l*.67);c.lineTo(0,-l);c.lineTo(1.7*d,-l*.67);
   c.lineTo(d,-l*.65);c.lineTo(d,34);c.fillStyle='#201e1b';c.fill();c.restore()
  }
  ring(10,16,'#5f4228');ring(7,6,'#f4d48e')
 });
 mat.alphaTest=.45;
 return mat
}
function tracery(){
 return surface('brick-forged-band',1024,256,(c,w,h,r,R)=>{
  const bg=c.createLinearGradient(0,0,0,h);
  ['#101a1d','#353d3e','#555f5a','#2f383a','#161d1f'].forEach((v,i)=>bg.addColorStop(i/4,v));
  r(0,0,w,h,bg);
  // Repeating wrought sprigs, with a sunlit edge on each raised leaf.
  for(let k=0;k<4;k++){
   c.save();c.translate(128+256*k,128);
   for(const s of [-1,1])for(const t of [-1,1]){
    c.save();c.scale(s,t);
    for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(15,19+j*40,103,122-j*19,106,51);
     c.bezierCurveTo(114,2,59,12,83,42);
     c.strokeStyle='#11191a';c.lineWidth=6;c.stroke();
     c.lineWidth=1.2;c.strokeStyle='#9c9e8d';c.stroke()
    }
    for(let j=0;j<18;j++){
     const a=j*2.4,u=55+Math.sqrt(j)*13*cos(a),v=54+Math.sqrt(j)*12*sin(a);
     c.beginPath();c.ellipse(u,v,6+R()*12,3+R()*3,a+.3,0,PI*2);
     c.fillStyle=j%3?'#172022':'#283131';c.fill();c.strokeStyle='#93988e';c.lineWidth=1.4;c.stroke()
    }
    c.restore()
   }
   c.restore()
  }
 })
}
export function brickClock(scene,block){
 const kit=facadeTools(scene,block,'一号館広場 時計の渡り廊下',-87.15,362.70,-PI/4);
 const {quad,box,beam,panel,finish}=kit,{lathe,opal}=frontage(kit,surface);
 const r=7.54,n=40,col=0xaaa9a0,tr=tracery(),a0=-PI*.247,a1=PI*.216;
 const point=(a,d,y)=>[sin(a)*d,y,cos(a)*d];
 function arc(from,to,y,t,c,m,U=1){
  for(let j=0;j<n;j++){
   const a=a0+(a1-a0)*j/n,b=a0+(a1-a0)*(j+1)/n;
   quad(point(a,from,y),point(b,from,y),point(b,to,t),point(a,to,t),c,m,U/n,1,U*j/n)
  }
 }
 function lip(radius,y,h,c){
  arc(radius,radius,y,y+h,c);
  arc(radius-.22,radius,y+h,y+h,tin);
  arc(radius,radius-.22,y,y,black)
 }
 function collar(inner,y,h){
  // The annular soffit surrounds a real open core. The back of each
  // slab is supported by the two shop wings, clear at pedestrian level.
  const m=32;
  for(let j=0;j<m;j++){
   const a=2*PI*j/m,b=2*PI*(j+1)/m;
   const P=(a,y)=>point(a,inner,y);
   const outer=a=>{
    const s=Math.abs(sin(a)),c=Math.max(.001,Math.abs(cos(a)));
    return Math.min(r,5.8/(s+.001),6.98/c+(cos(a)>0?.57:0))
   };
   const Q=(a,y)=>point(a,outer(a),y);
   quad(Q(a,y),Q(b,y),P(b,y),P(a,y),0xcac7b7);
   quad(P(a,y),P(b,y),P(b,y+h),P(a,y+h),cream);
   quad(Q(b,y+h),Q(a,y+h),P(a,y+h),P(b,y+h),tin);
   quad(Q(b,y),Q(a,y),Q(a,y+h),Q(b,y+h),iron);
   if(j%2===0){
    const v=Q(a,y-.01),u=P(a,y-.01);
    beam(u,v,.017,0x969785);
    const x=(u[0]+v[0])/2,z=(u[2]+v[2])/2;
    box(x,y-.012,z,.127,.028,.127,0x5e5c4e);
    box(x,y-.03,z,.081,.015,.081,0xffffff,opal)
   }
  }
 }
 collar(3.89,5.39,.43);collar(4.49,10.8,.29);
 // Front face and framed black ironwork. A matching return on the
 // courtyard side keeps the underside consistent seen from the garden.
 arc(r+.018,r+.018,5.69,7.67,0xffffff,tr,2.05);
 for(const [y,h,d,c] of [[5.36,.12,.08,iron],[5.47,.18,.12,black],[5.65,.06,.15,tin],[5.69,.16,.09,iron],[5.84,.06,.16,black],[7.49,.14,.12,black],[7.62,.052,.18,tin],[7.671,.116,.14,black],[10.76,.27,.074,iron],[11,.31,.145,black],[11.31,.065,.21,tin],[11.36,.106,.18,iron]])lip(r+d,y,h,c);
 lip(r+.197,11.313,.055,0x997859);
 // Inner bronze parapet supporting the planting, also seen from below.
 arc(6.53,6.53,7.52,5.75,iron);
 arc(6.53,7.38,7.52,7.52,0x665640);
 arc(6.53,6.53,7.57,7.49,0x9b8460);
 const plant=leaves(surface);
 for(let j=0;j<24;j++){
  const a=a0+(a1-a0)*(j+.5)/24;
  const height=8.58+.21*sin(j*1.54)+.17*cos(j*.46);
  const d=7.14+.125*sin(j);
  quad(point(a-.115,d,7.23),point(a+.115,d,7.23),point(a+.115,d+.08,height),point(a-.115,d+.08,height),0xb9d598,plant,.496,.496,.002,.502)
 }
 for(const side of [-1,1]){
  const l=side>0?5.11:5.32;
  for(const z of [-4.77,-1.98,1.1,4.38]){
   box(l*side,9.22,z,.124,3.27,.132,iron);
   box((l-.076)*side,9.22,z,.035,3.23,.049,col)
  }
  for(const y of [6.01,7.38,10.98])box(l*side,y,.08,.238,.15,11.05,black);
  beam([side*.27,7.69,-6.81],[side*5.22,7.69,-5.02],.11,iron);
  for(const u of [1.92,4.25]){
   const x=side*u,z=Math.sqrt((r-.43)**2-u*u);
   lathe(x,z,[[7.65,.16],[7.86,.16,iron],[7.905,.107,tin],[10.63,.107,col],[10.76,.148,iron]],12);
   box(x+.02,9.25,z+.105,.027,2.903,.033,iron)
  }
 }
 for(let i=-8;i<=8;i++){
  const x=i*.602,z=-6.81+Math.abs(x)*.342;
  box(x,6.74,z,.057,1.61,.064,black)
 }
 box(0,6.745,r+.122,.23,1.68,.377,black);
 // Raised brass clock rim with a transparent, circular dial.
 for(let j=0;j<56;j++){
  const t=2*PI*j/56,u=t+2*PI/56;
  const P=(a,d,z)=>[sin(a)*d,6.73+cos(a)*d,r+z];
  quad(P(u,.79,.041),P(t,.79,.041),P(t,.79,.41),P(u,.79,.41),0x594731);
  quad(P(u,.753,.416),P(u,.79,.414),P(t,.79,.414),P(t,.753,.416),0xbdaa7b)
 }
 panel(0,6.73,r+.425,1.573,1.573,0,0xffffff,dial());
 finish()
}
