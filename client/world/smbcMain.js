// SMBC Head Office, Marunouchi. The PLATEAU LOD2 roof remains in skyline().
// 23 storeys and elevations: https://www.smbcbuilding.com/outline/index.html
// https://www.toshiba-elevator.co.jp/elv/case/pdf/115.pdf (p.2)
// Recess depths, lobby finishes and planting positions are visual estimates.
import {surface,facadeTools} from './marunouchi.js';
import {leaves,shadows} from './museumGarden.js';
const white=0xffffff,iron=0x333c40,rim=0x9fa6a3;
function windows(lobby){
 return surface(lobby?'smbc-jade':'smbc-curtain',1024,768,(g,w,h,r,R)=>{
  const rows=lobby?1:4,H=h/rows,W=w/8;
  for(let j=0;j<rows;j++){
   const y=j*H,t=g.createLinearGradient(0,y,0,y+H);
   const cols=lobby?['#243532','#45645e','#8fa9a2','#617a70','#405d53']:
                    ['#43525c','#688191','#a3b7c3','#8ba4b0','#516670'];
   cols.forEach((v,i)=>t.addColorStop(i/4,v));r(0,y,w,H,t);
   for(let i=0;i<8;i++){
    const x=i*W;
    r(x,y,W,H,R()<.52?'#17282a1b':'#ccdbdc17');
    if(lobby){
     for(let k=0;k<6;k++)r(x+7,57+31*k,W-14,3,'#fcdfb8a9');
     r(x+15,285,11,436,'#252d2d3b');r(x+67,321,41,375,'#ccdbc325');
     r(x,290,4,430,'#485956a5');
     if(i%3===1)for(let k=0;k<12;k++)r(x+k*10,280,4,478,'#bea88151')
    }else{
     if(R()>.35)for(let k=0;k<3;k++)r(x+13+k*35,y+36,17,2,'#f8f4de99');
     if(R()>.61){
      const n=Math.floor(R()*24)+8;r(x,y,W,n*3,'#ccd4d497');
      for(let k=0;k<n;k++)r(x,y+k*3,W,1,'#44505657')
     }
    }
    r(x,y,3,H,'#27373e');r(x+3,y,2,H,'#b7c6c5')
   }
   if(lobby){
    for(let i=0;i<5;i++){
     const x=R()*w,peak=390+R()*143;
     g.strokeStyle='#11262136';g.lineWidth=6;
     g.beginPath();g.moveTo(x,670);g.lineTo(x+15,555);g.lineTo(x-9,peak);g.stroke();
     for(let j=0;j<28;j++){
      const q=j*2.4,d=R()**.5;
      const a=x+145*d*Math.cos(q),b=peak+121*d*Math.sin(q);
      for(let k=0;k<44;k++){
       const t=R()*6.28,l=R()**.57;
       g.fillStyle=R()<.5?'#092d2451':'#5d7e4f49';
       g.beginPath();g.ellipse(a+41*l*Math.cos(t),b+36*l*Math.sin(t),3+R()*5,2+R()*3,q,0,6.29);g.fill()
      }
     }
    }
    for(const k of [252,560]){r(0,k,w,4,'#223230');r(0,k+4,w,2,'#aeb7b0')}
   }else{r(0,y+H-26,w,26,'#45545f');r(0,y+H-25,w,2,'#b6c3c7')}
  }
 })
}
export function smbcMain(scene,block,b){
 // Resolve all axes from the long north edge. The northeast return is
 // offset by about 5 m, where the stone end wall meets the glass screen.
 const [x,z]=b.p[5],angle=-Math.atan2(b.p[0][1]-z,b.p[0][0]-x);
 const c=Math.cos(angle),s=Math.sin(angle);
 const p=b.p.map(([a,d])=>[(a-x)*c-(d-z)*s,(a-x)*s+(d-z)*c]);
 const kit=facadeTools(scene,block,'三井住友銀行本店ビルディング',x,z,angle);
 const {box,quad,panel,solid,finish}=kit;
 const stone=surface('smbc-pale-stone',512,512,(g,w,h,r,R)=>{
  for(let j=0;j<6;j++){
   const y=j*h/6;
   r(0,y,w,h/6,'#c5bbaa');r(0,y,w,2,'#5a5651');r(0,y+2,w,2,'#ddd7ca')
  }
  for(let i=0;i<7500;i++)r(R()*w,R()*h,1+R()*3,1+R(),i%2?'#37392f27':'#f3f1dc40')
 },true);
 const bronze=surface('smbc-name',1024,112,(g,w,h,r)=>{
  r(0,0,w,h,'#2b3431');g.fillStyle='#efede3';g.font='bold 61px sans-serif';
  g.textAlign='center';g.fillText('三井住友銀行本店ビルディング',512,76)
 });
 const glass=windows(false),lobby=windows(true),head=9.25,top=106.94;
 for(let i=0;i<p.length;i++){
  const [x0,z0]=p[i],[x1,z1]=p[(i+1)%p.length];
  const w=Math.hypot(x1-x0,z1-z0),cx=(x0+x1)*.5,cz=(z0+z1)*.5;
  const u=Math.round((x0-x1)/w),v=Math.round((z1-z0)/w),yaw=Math.atan2(v,u);
  const at=(a,y,d)=>[cx+a*u+d*v,y,cz-a*v+d*u];
  const face=(a,y,d,l,h,col,m,...uv)=>panel(...at(a,y,d),l,h,yaw,col,m,...uv);
  const part=(a,y,d,l,h,t,col,m,...uv)=>box(...at(a,y,d),u?l:t,h,u?t:l,col,m,...uv);
  if(i===1){
   part(0,58.42,.04,w+.07,116.84,.27,white,stone,6,6);
   continue
  }
  const count=Math.max(3,Math.round(w/1.79));
  face(0,(top+head)*.5,.075,w+.116,top-head,white,glass,count/8,22/4);
  if(i===3||i===5){
   // Project the edges of the horizontal sunshades beyond the glazing.
   // The dark underside is visible looking up along Eitai-dori.
   for(let k=0;k<=66;k++){
    const y=head+k*(top-head)/66;
    part(0,y,.41,w+.25,k%3?.123:.265,.845,iron);
    face(0,y+.036,.843,w+.25,.049,rim)
   }
   for(let k=0;k<=count;k++){
    part(w*(k/count-.5),(head+top)/2,.22,.085,top-head,.31,iron)
   }
  }else if(i!==0){
   // Full-height blades terminate above the glazed office floor line.
   const n=i===2?11:12,cap=i===2?116.84:115.64;
   for(let k=0;k<=n;k++){
    const a=(w-.44)*(k/n-.5);
    part(a,(cap+head)/2,-.25,.39,cap-head,2.86,white,stone,3,6);
    part(a,(cap+head)/2,1.195,.084,cap-head,.066,rim);
    if((k%2===0||k===n)&&(i!==2||Math.abs(a-w*.23)>4.55))part(a,head/2,.084,.39,head,.52,white,stone,3,6)
   }
  }
  // Tall green-tinted panels above a jointed stone plinth.
  face(0,head/2,.026,w+.12,head,white,lobby,count/8);
  part(0,head-.22,.34,w+.09,.46,.75,iron);
  const door=i===2,mid=w*.23;
  for(let j=0;j<=count;j++){
   const a=w*(j/count-.5);
   if(door&&Math.abs(a-mid)<4.46)continue;
   part(a,head*.5,.104,.076,head,.134,iron);
   face(a,head*.5,.18,.025,head,rim)
  }
  for(const [a,d] of door?[[-w/2,mid-4.6],[mid+4.6,w/2]]:[[-w/2,w/2]]){
   part((a+d)/2,.676,.19,d-a,1.352,.44,white,stone,3.22,3.75);
   part((a+d)/2,1.368,.18,d-a,.083,.53,0xb7b3a7);
   const n=Math.ceil((d-a)/1.65);
   for(let j=1;j<n;j++)face(a+(d-a)*j/n,.674,.417,.017,1.35,0x615d54)
  }
  if(door){
   part(mid,4.17,1.08,10.59,.26,2.39,iron);
   for(let j=-3;j<=3;j++){
    part(mid+j*1.42,6.59,.206,.087,5.03,.18,iron);
    part(mid+j*1.42,4.023,1.31,.46,.04,.15,0xfff3d6)
   }
   for(const side of [-1,1])part(mid+4.46*side,2.05,.14,.316,4.1,.49,rim);
   face(mid,3.73,.37,8.58,.666,white,bronze);
   for(let j=-3;j<=3;j++)part(mid+j*1.42,1.77,.22,.151,3.53,.252,iron);
   for(let j of [-2,0,2])for(let a of [-1,1])
    part(mid+j*1.42+.155*a,1.48,.398,.044,1.23,.064,rim)
  }
 }
 // Recess the hedge behind the public pavement and keep both corners open.
 const plants=leaves(surface),shade=shadows(surface);
 for(const a of [6,17.85,30.6,42.45,54.8]){
  quad([a-5.96,.012,.25],[a+5.96,.012,.25],[a+5.96,.012,-2.51],[a-5.96,.012,-2.51],white,shade);
  box(a,.181,-1.42,10.71,.37,1.12,0x827e70);
  box(a,.378,-1.42,10.52,.051,1.01,0x46382d);solid(a,-1.42,10.71,1.12);
  for(let k=0;k<32;k++){
   for(const side of [-1,1])panel(a-5.08+k*.33,.633,-1.42+side*.26,.98,.865+.19*Math.sin(k*5.9),2.85+side*.7,side<0?0xacc7a8:0xdbe1b6,plants,.49,.49,.005,.505)
  }
 }
 finish()
}
