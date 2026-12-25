// Otemachi One, south court. Centre of the first riser is the origin.
// Planning reference https://otemachi-one.com/up_docs/240131_01.pdf
// Stair count and planting pattern interpreted from the user's Oct 2023
// street view. Heights and dimensions are estimates in walking metres.
import {facadeTools,surface} from './marunouchi.js';
import {frontage} from './frontage.js';
import {leaves,shadows} from './museumGarden.js';
const {sin,cos,PI,abs,min,max}=Math;
export const masakadoSite={x:-311,z:-579.1,rotation:.047};
const {x:X,z:Z,rotation}=masakadoSite,c=cos(rotation),s=sin(rotation);
const grade=.152,count=7,rise=.15,tread=.34,run=tread*count,upper=grade+count*rise;
const half=1.77,west=-5.34,edge=7.08,back=14.18;
const low=-18.43,high=-6.15,near=-2.68,far=-4.61;
const ramp=u=>grade+(upper-grade)*min(1,max(0,(u-low)/(high-low)));
export function masakadoFloor(x,z){
 if(abs(x-X)>20||abs(z-Z)>16)return null;
 const u=c*(x-X)-s*(z-Z),v=s*(x-X)+c*(z-Z);
 if(v>2.05||v< -back||u<low-1||u>edge)return null;
 // The outer edge of the ramp apron meets the open public square.
 if(u<low&&v<0){
  if(v<far)return null;
  return .005+(grade-.005)*min(1,u-low+1+max(0,1+v/(-near)),(v-far)/.54)
 }
 if(v>=0)return abs(u)<=half?grade+rise*max(0,.5-v/tread):grade;
 if(u<high){
  if(v<far)return null;
  return v<=near?ramp(u):grade
 }
 if(v<=-run)return upper;
 // Interpolate between the centres of the stone treads to avoid camera bob.
 if(abs(u)<=half)return min(upper,grade+rise*(.5-v/tread));
 return grade
}
function aggregate(kind){
 const paving=kind==='paving',gravel=kind==='gravel';
 return surface('masakado-'+kind,512,512,(g,w,h,r,R)=>{
  r(0,0,w,h,paving?'#bebfbd':gravel?'#b9b6ac':'#969791');
  if(kind==='granite')for(let i=0;i<4100;i++){
   const u=w*R(),v=h*R();
   r(u,v,2+R()*16,3+R()*11,R()<.48?'#3d3d3c35':'#e4e5dd45')
  }
  if(paving)for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
   const x=i*128+j%2*64,y=j*h/6;
   r(x,y,127,h/6-1.5,['#dcdcd8','#d6d6d1','#d6d5d3','#dbdad7'][R()*4|0]);
   r(x,y,126,1,'#f0efeb')
  }
  for(let j=0;j<(gravel?25000:14000);j++){
   const x=w*R(),y=h*R(),a=gravel?1.6+4*R():.6+1.7*R();
   if(gravel){r(x+1,y+1,a,a*.76,'#473e335c');r(x,y,a,a*.76,['#e8e5dd','#cecac3','#ddd9cf','#a19e92'][R()*4|0])}
   else r(x,y,a,1+R(),R()<.48?'#3b36322e':'#ffffff49')
  }
 },true)
}
export function masakado(scene,block){
 const kit=facadeTools(scene,block,'大手町　将門塚前',X,Z,rotation);
 const {box,beam,quad,solid,finish}=kit,{lathe}=frontage(kit,surface);
 const paving=aggregate('paving'),stone=aggregate('granite'),gravel=aggregate('gravel');
 const leaf=leaves(surface),shadow=shadows(surface);
 const pale=0xe7e6e1,grit=0xb8b9b6,deep=0x76766f,green=0x364628,grey=0x85827a;
 let seed=724;
 function R(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 function floor(x,z,y,w,d,color,mat,span=2){
  quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],color,mat,w/span,d/span)
 }
 function deck(l,r,a,b,y,t,color,mat,span){
  box((l+r)/2,y-t*.5-.005,(a+b)/2,r-l,t,b-a,grit,stone,1.5,1.5);
  floor((l+r)/2,(a+b)/2,y,r-l,b-a,color,mat,span)
 }
 function shade(x,z,y,w,d){
  quad([x-w/2,y+.011,z+d/2],[x+w/2,y+.011,z+d/2],[x+w/2,y+.011,z-d/2],[x-w/2,y+.011,z-d/2],0xffffff,shadow)
 }
 // Lay the approach flush with the existing raised sidewalk. Each stone
 // tread has its own vertical riser, bevel and offset bed joints.
 deck(low,edge,-run,2.05,grade,.176,0xd8d9da,paving,2.14);
 deck(low-1,low,0,2.05,grade,.176,0xd8d9da,paving,2.14);
 quad([low-1,grade,0],[low,grade,0],[low,grade,near],[low-1,.005,near],0xd8d9da,paving,.47,1.25);
 deck(low,low+.41,near,-run,grade,.176,0xd8d9da,paving,2.14);
 deck(high,edge,-back,-run,upper,upper+.016,0xf8f8f4,gravel,2.07);
 floor((high+edge)*.5,-run-.867,upper+.004,edge-high,1.734,0xf9f9fc,paving,3.32);
 for(let j=0;j<count;j++){
  const h=grade+(j+1)*rise,z=-(j+.5)*tread;
  box(0,h-.092,z,2*half,.184,tread,0xe1e0dc,stone,2,1.3);
  floor(0,z,h+.002,2*half,tread,0xf9f9f9,stone,1.54);
  box(0,h-.012,z+tread/2,2*half,.023,.026,0xcbcbc5);
  for(let i=1;i<5;i++)box(i*half*.4-half,h-.075,z,.006,.152,tread+.004,grey)
 }
 // Canted granite cheeks rise from a rough stone plinth into a coping.
 for(const side of [-1,1]){
  const left=side<0?west:half,right=side<0?-half:edge,w=right-left;
  const height=t=>grade+.425+t*(upper-grade-.375);
  box((left+right)/2,grade+.203,-run/2,w,.421,run,0xd0cfce,stone,1.17,.86);
  // Split faces into uneven top and bottom ridges with individually
  // pitched facets, leaving finer joints on the sawn cap above.
  const num=Math.round(w/.57);
  for(let i=0;i<num;i++){
   const a=left+w*i/num+.004,b=a+w/num-.008;
   const pt=(u,j)=>[u,grade+.417*j,0];
   const u=[pt(a,0),pt(b,0),pt(b,1),pt(a,1)],m=[(a+b)*.5,grade+.21,.032+.033*R()];
   for(let j=0;j<4;j++){
    const q=u[j],r=u[(j+1)%4],s=[(q[0]+r[0])/2,(q[1]+r[1])/2,.012+.041*R()];
    for(const [A,B] of [[q,s],[s,r]])quad(A,B,m,m,[0xdecdc5,0xc1c2c3,0xd4d5d3,0xe2e1dd][4*R()|0],stone,.47,.4)
   }
  }
  const pt=(x,t)=>[x,height(t),-t*run];
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const l=left+w*i/4+.006,r=left+w*(i+1)/4-.006,u=j/3+.002,v=(j+1)/3-.002;
   quad(pt(l,u),pt(r,u),pt(r,v),pt(l,v),[0xe7e8ea,0xe1e2e4,0xe4e4e6][(i+j)%3],paving,.23,.125,.011,.018)
  }
  quad([left,height(0)-.007,0],[right,height(0)-.007,0],[right,height(1)-.007,-run],[left,height(1)-.007,-run],grey);
  for(const x of [left,right]){
   const points=[[x,grade,0],[x,grade,-run],pt(x,1),pt(x,0)];
   if(x===left)points.reverse();
   quad(...points,grit,stone,1.44,.86)
  }
  // Keep the AABB of each side clear of the entrance.
  solid((left+right)/2,-run*.5,w-.08,run-.11);
  box((left+right)/2,upper+.014,-run-.071,w,.07,.143,pale)
 }
 // The shallow ramp on the left joins the same pavement and landing as
 // the stair, with a continuous handrail, curb and translucent wind screen.

 quad([low,grade,near],[high,upper,near],[high,upper,far],[low,grade,far],0xe7e5e1,paving,4.8,.76);
 // Flush apron where the ramp begins on the lower square.
 for(const [a,b,h0,h1] of [[far,far+.54,.005,grade],[far+.54,near,grade,grade]]){
  quad([low-1,.005,b],[low,h1,b],[low,h0,a],[low-1,.005,a],0xe7e5e1,paving,.42,(b-a)/2.38)
 }
 for(const z of [near,far]){
  const face=[[low,-.01,z],[high,-.01,z],[high,upper,z],[low,grade,z]];
  if(z===far)face.reverse();
  quad(...face,0xf1e7d8,stone,8,.72);
  const p=(u,y)=>[u,ramp(u)+y,z];
  beam(p(low,.095),p(high,.095),.19,0xb8aea0);
  for(const h of [.63,.876])beam(p(low,h),p(high,h),.041,0x9d9f97);
  for(let i=0;i<=10;i++){
   const u=low+(high-low)*i/10;
   box(u,ramp(u)+.456,z,.039,.865,.039,0x9d9e98);
   if(i&&z===far){
    const v=low+(high-low)*(i-1)/10+.023;
    const pts=[p(v,.19),p(u-.022,.19),p(u-.022,1.34),p(v,1.34)];
    quad(...pts,0x8daaa3);quad(...pts.reverse(),0x829995);
    box(u,ramp(u)+.72,z,.05,1.38,.05,0x566966)
   }
  }
  for(let j=0;j<4;j++)solid(low+(j+.5)*(high-low)/4,z,(high-low)/4,.108)
 }
 // Surround the pale gravel court with a low timber screen. Leave the
 // west entrance open where the ramp reaches the landing.
 function screen(x,z,n,turn){
  for(let i=0;i<=n;i++){
   const u=x+(turn?0:i*1.24),v=z-(turn?i*1.24:0);
   box(u,upper+.589,v,.09,1.18,.094,0x926635);
   box(u,upper+.114,v,.112,.23,.11,0x3f413b);
   if(i===n)break;
   for(let j=0;j<7;j++){
    box(u+(turn?.069:.62),upper+.229+j*.134,v+(turn?-.62:.066),
     turn?.056:1.242,.085,turn?1.242:.056,[0xc29761,0xe3c08f,0xcba370][j%3])
   }
  }
  solid(x+(turn?0:n*.62),z-(turn?n*.62:0),turn?.13:n*1.24,turn?n*1.24:.13)
 }
 screen(-4.96,-11.31,8,false);
 for(const k of [-1,1])screen(k*4.96,-5.11,5,true);
 // Block side approaches at the retaining wall. The two ways in are the
 // open centre stairs and the top landing of the ramp.
 solid(edge-.36,-(back+run)/2,.72,back-run);
 solid(high+.21,-(back-far)/2,.42,back+far);
 solid(.36,-12.73,13.3,2.8);
 // A modest stepped stone marker and a garden lantern. No inscription.
 function stoneBase(x,z,w,d){
  for(let i=0;i<3;i++)deck(x-w/2+i*.14,x+w/2-i*.14,z-d/2+i*.14,z+d/2-i*.14,upper+.118*(i+1),.121,0xe5e3da,stone,1.23);
  solid(x,z,w,d)
 }
 shade(.48,-9.19,upper,3.72,2.68);
 shade(5.784,-3.597,upper,1.37,1.31);
 stoneBase(.48,-9.19,2.26,1.67);
 box(.48,upper+.799,-9.35,.73,.89,.321,0xbcbab4,stone,1.4,1.4);
 box(.48,upper+.389,-8.899,1.097,.066,.318,deep);
 box(5.784,upper+.95,-3.597,.46,1.9,.32,0xa6a6a0,stone,.79,.79);
 solid(5.784,-3.597,.46,.32);
 function lantern(x,z){
  const profile=[[-.01,.316],[.096,.316],[.14,.25],[.21,.157],[.33,.126],[.37,.154],[.414,.112],[.856,.119],[.91,.182],[1,.243],[1.053,.237],[1.102,.19],[1.112,.01]];
  lathe(x,z,profile.map(([h,r])=>[upper+h,r,grit,stone]),8);
  box(x,upper+1.257,z,.234,.314,.234,0x38392f);
  for(const u of [-1,1])for(const v of [-1,1])box(x+u*.147,upper+1.26,z+v*.147,.054,.326,.054,grey);
  const roof=[[1.41,.19],[1.456,.431],[1.491,.395],[1.59,.164],[1.657,.114],[1.728,.135],[1.854,0]];
  lathe(x,z,roof.map(([h,r])=>[upper+h,r,grit,stone]),6);
  shade(x,z,upper,1.24,1.24);solid(x,z,.613,.613)
 }
 lantern(-4.21,-4.618);
 // Layered leaves on pitched planes, supported by tapering forked limbs.
 function spray(x,y,z,w,h,a,k,tint,lean){
  const dx=w*cos(a)/2,dz=w*sin(a)/2,sx=sin(a)*lean,sz=-cos(a)*lean;
  quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx+sx,y+h,z+dz+sz],[x-dx+sx,y+h,z-dz+sz],
   tint,leaf,.492,.492,.004+k%2*.5,k>1?.004:.504)
 }
 function bed(x,z,y,w,d,h,n){
  floor(x,z,y+.002,w,d,green);
  for(let j=0;j<n;j++){
   const u=x+(R()-.5)*w,v=z+(R()-.5)*d,b=h*(.83+.24*R()),a=R()*PI;
   for(let k=0;k<3;k++)spray(u,y,v,1.27*b,b,a+k*PI*.649,j%6?0:2,
    [0xdfeab8,0xe0efcd,0x9fb5a1,0xb8cba0][j%4],b*.19)
  }
 }
 function trunk(p,q,r,t,col){
  const n=r>.082?7:4;
  const at=([x,h,z],radius,i)=>[x+radius*sin(i*PI*2/n),h,z+radius*cos(i*PI*2/n)];
  for(let j=0;j<n;j++)quad(at(p,r,j),at(p,r,j+1),at(q,t,j+1),at(q,t,j),col)
 }
 function tree(x,z,y,h,w,young=false){
  const wood=young?0x685744:0x48382b,th=young?.049:.021*h;
  const root=[x,y,z],bend=[x+h*.022,y+h*.174,z+h*.01],fork=[x+h*.008,y+h*.314,z-h*.018];
  trunk(root,bend,th,th*.847,wood);trunk(bend,fork,th*.847,th*.59,wood);
  trunk(fork,[fork[0]+.029,fork[1]+.123,fork[2]],th*.59,.008,wood);
  solid(x,z,th*2.15,th*2.15);
  const count=young?6:9;
  for(let i=0;i<count;i++){
   const a=i*2.399+R()*.29;
   const radius=w*(.19+.64*(i/count))*(.7+.56*R());
   const point=(r,k,b)=>[x+r*cos(b),y+k*h,z+r*sin(b)];
   const branch=point(.45*radius,.424+R()*.142,a-.23);
   const tip=point(.7*radius,.593+.216*(1-i/count),a+.1);
   trunk(fork,branch,th*.35,th*.25,wood);
   trunk(branch,tip,th*.251,th*.142,wood);
   for(let j=0;j<3;j++){
    const b=a+(j-1)*(.35+R()*.41);
    const apex=point(radius*(.89+R()*.34),.938-.289*i/count+R()*.045-.081*j,b);
    const start=j===0?tip:branch;
    const knuckle=[(apex[0]+start[0])/2+.083*cos(2*b),start[1]+(apex[1]-start[1])*.46,(apex[2]+start[2])/2+.141*sin(3*b)];
    trunk(start,knuckle,th*.133,th*.087,wood);trunk(knuckle,apex,th*.087,.008,wood);
    const size=w*(young?.554:.785)*(.692+.519*R());
    for(let m=0;m<2;m++)spray(apex[0],apex[1]-.46*size,apex[2],size,.934*size,b+1.37*m,3,
     [0x9cac9e,0xa9b897,0xc0c6b5,0xb6c6aa][(i+j)%4],(.5-R())*size)
   }
  }
 }
 // The taller tree stands left of the granite cheeks. Its surrounding low
 // planting runs under the ramp railing, not across the approach.
 const L=low+.4;
 deck(L,west,near+.12,-.12,grade+.048,.249,green,stone,1.7);
 for(let j=0;j<6;j++)solid(L+(west-L)*(j+.5)/6,near/2,(west-L)/6,-near-.24);
 bed((L+west)/2,-1.342,grade+.049,west-L-.13,2.26,.681,119);
 for(let i=0;i<6;i++)bed(west-.95-i*1.86,-1.867,grade+.051,1.78,1.16,.903+.231*R(),10);
 tree(-6.16,-.948,grade+.05,7.14,2.35);
 tree(-12.21,-1.09,grade+.05,9.56,3.6);
 for(let k=0;k<2;k++){
  const l=k?half:west,r=k?edge:-half;
  bed((l+r)/2,.091,grade+.003,r-l-.215,.176,.213,51);
  const a=k?5.994:-5.381;
  bed(a,-8.16,upper+.002,k?1.61:.92,7.18,1.17,66);
  for(let j=0;j<4;j++)tree(a+.23*R(),-5.37-j*1.93,upper,3.18+R()*2.24,1.163+.447*R())
 }
 bed(0,-12.844,upper+.003,11.9,1.812,1.336,89);
 for(let i=0;i<7;i++)bed(i*1.64-4.92,-12.323,upper+.005,1.54,.79,1.526+.394*R(),8);
 for(let j=0;j<6;j++)tree(j*2.04-5.01+R()*.57,-13.24+R()*.51,upper,2.07+R()*1.77,1.126);
 // Street-edge planting strip and staked young tree to the right.
 for(const [x,w] of [[3.21,2.49],[-8.14,4.2]]){
  const z=3.582;
  box(x,grade+.073,z,w,.174,1.09,0xe0deda,stone,.52,.72);
  solid(x,z,w,1.09);
  bed(x,z,grade+.17,w-.187,.889,.363,48)
 }
 const t=3.02,v=3.579;
 tree(t,v,grade+.17,5.106,.958,true);
 for(const k of [-1,1]){
  const x=t+k*.249;
  lathe(x,v,[[grade+.12,.036],[1.43,.032,0x91745a],[1.438,0,0xbeab7d]],6);
  beam([x,.42,v+k*.18],[x,1.294,v],.043,0x927258)
 }
 box(t,1.239,v,.67,.062,.083,0xa08769);
 box(t+.079,1.245,v,.137,.089,.147,0x423c2e);
 finish()
}
