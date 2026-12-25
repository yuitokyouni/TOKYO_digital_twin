// The PLATEAU feature for Yurakucho is a narrow roof, not an elevated
// office block. Carry a separate track bed out of the existing Tokyo south
// viaduct, over the measured carriageway and past the end of the walk area.
// Track spacing, spans and shop bays are visual estimates in model metres.
import * as T from '../lib/three.js';
import {facadeTools,surface,masonry} from './marunouchi.js';
const sections=[
 [353,177,192],[378,174,198],[417,171,202],[463,166,199],
 [507,157,190],[551,142,175],[595,121,154],[618,108,141],
 [635,98,131],[658,89.1,117],[683,74,102],[725,45,76],
 [736,37.9,68.75],[765,22.6,49],[808,-5,17]
];
export function railAxis(z){
 const i=sections.findIndex(p=>p[0]>=z);
 if(i<=0)return sections[i===0?0:sections.length-1].slice(1);
 const [a,l,r]=sections[i-1],[b,L,R]=sections[i],t=(z-a)/(b-a);
 return [l+(L-l)*t,r+(R-r)*t]
}
export const underRail=(x,z,margin=0)=>{
 if(z<353||z>808)return false;
 const [a,b]=railAxis(z);
 return x>=a-margin&&x<=b+margin
};
const dark=0x303b40,steel=0x616d72,grey=0x919699,rim=0xb6b9b5;
const {abs,round,ceil,PI}=Math;
function bays(){
 return surface('yurakucho-bays',1024,256,(g,w,h,r,R)=>{
  r(0,0,w,h,'#313536');
  for(let i=0;i<4;i++){
   const x=i*256;
   r(x,0,255,51,['#56473e','#584233','#364846','#713d35'][i]);
   r(x+2,57,249,193,i%2?'#524738':'#304047');
   for(let j=0;j<6;j++){
    r(x+8+j*41,70,30,4,'#fff1c1');
    for(let k=0;k<5;k++){
     r(x+7+j*41,101+k*23,37,2,'#231e1b');
     for(let m=0;m<4;m++)r(x+11+j*41+m*7,90+k*23+R()*2,5,10,['#a5936e','#a76a40','#ddc283','#736745'][R()*4|0])
    }
   }
   r(x+17,10,92,25,'#e0d1ae');r(x+25,15,77,15,'#483936');
   r(x+155,92,60,72,'#f7efe4');r(x+159,98,52,47,['#9c5a33','#cd9545','#556961','#833e28'][i]);
   r(x+158,151,50,3,'#534235');
   for(let k=0;k<=4;k++)r(x+k*64,50,5,191,'#232927');
   r(x,215,251,40,'#262827')
  }
 })
}
export function yurakuchoRail(scene,block,b){
 const {box,quad,panel,beam,solid,finish}=facadeTools(scene,block,'JR有楽町駅　高架',0,0,0);
 const stone=masonry(),shop=bays(),lit=new T.MeshBasicMaterial({vertexColors:true});
 const point=(z,s,h)=>{const [l,r]=railAxis(z);return [l+(r-l)*s,h,z]};
 const darken=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.42,side:T.DoubleSide});
 const run=(z0,z1,s,h,w,c)=>beam(point(z0,s,h),point(z1,s,h),w,c);
 const across=(z,h,w,c,from=0,to=1)=>beam(point(z,from,h),point(z,to,h),w,c);
 function face(p,q,low,high,color,mat,repeat=1,u=0){
  const pt=(a,y)=>[a[0],y,a[2]];
  quad(pt(p,low),pt(q,low),pt(q,high),pt(p,high),color,mat,repeat,1,u)
 }
 function plane(z0,z1,l,r,h,c,m){
  quad(point(z0,l,h),point(z0,r,h),point(z1,r,h),point(z1,l,h),c,m)
 }
 function bent(z){
  const [l,r]=railAxis(z);
  for(const f of [.065,.35,.65,.935]){
   const x=l+(r-l)*f;
   box(x,2.5,z,1.21,5,1.36,0x969088,stone,3.8,5.5);
   box(x,.43,z,1.32,.86,1.5,0x4a4e4d);
   box(x,4.35,z,1.61,.75,1.51,0xa4a498);
   box(x,4.72,z,2.85,.54,1.61,0x747a76);
   solid(x,z,1.32,1.5)
  }
  box((l+r)/2,5.25,z,r-l+.16,1.35,1.65,steel);
  box((l+r)/2,4.62,z,r-l+.2,.135,1.72,dark)
 }
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1][0],d=sections[i][0],n=ceil((d-a)/3.5);
  const span=a===378||a===635||a===736;
  const station=a>=618,top=6.56;
  plane(a,d,0,1,5.93,0x40474b);
  plane(d,a,0,1,top,0x676864);
  if(i===sections.length-1)face(point(d,0),point(d,1),5.93,top,grey);
  for(const side of [0,1]){
   const u=point(side?d:a,side),v=point(side?a:d,side);
   face(u,v,5.93,6.57,0x969b99);
   face(u,v,5.03,5.99,span?0x455059:steel);
   face(v,u,5.03,5.99,0x374043);
   run(a,d,side,5.04,.21,dark);
   run(a,d,side,5.94,.23,steel);
   run(a,d,side,6.54,.117,0x495458);
   // Open safety railing and low kick plate, with a higher acoustic screen
   // over the station side platform.
   const screen=station&&!span&&side===1;
   if(screen){face(u,v,6.55,7.92,0xaaa99e);face(v,u,6.55,7.92,grey)}
   for(const y of screen?[6.71,7.84,8.41]:[6.75,7.17,7.55])run(a,d,side,y,.064,dark);
   for(let j=0;j<n;j++){
    const z=a+(d-a)*j/n,[x]=point(z,side),end=screen?8.43:7.58;
    box(x,(end+6.48)/2,z,.094,end-6.48,.094,dark);
    box(x,5.51,z,.17,1.07,.12,0x555f63);
    if(screen)box(x,7.26,z,.142,1.57,.129,0x7b827e)
   }
  }
  // Underdeck longitudinal plate girders, flange returns, transverse
  // beams and lamps are visible to pedestrians from both pavement edges.
  for(let k=0;k<=8;k++){
   const f=.022+.956*k/8;
   run(a,d,f,5.68,.51,k%2?0x303d3f:0x394745);
   run(a,d,f,5.386,.128,0x1b272a)
  }
  for(let j=0;j<n;j++){
   const z=a+(d-a)*(j+.5)/n;
   across(z,5.256,.256,0x273638);
   if(span&&j%2===0)for(const f of [.16,.52,.86]){
    const [x]=point(z,f);box(x,5.089,z,1.58,.102,.204,0xfef2ca,lit)
   }
  }
  if(span){
   plane(a,d,0,1,.018,0x10181c,darken);
   plane(a,d,.11,.9,.019,0x18222a,darken);
   if(a===635){
    plane(637.65,641.74,0,1,.166,0x1d2426,darken);
    plane(651.05,654.74,0,1,.166,0x1d2426,darken)
   }
  }else{
   for(let j=1;j<Math.ceil((d-a)/14);j++)bent(a+(d-a)*j/Math.ceil((d-a)/14))
  }
  bent(a);
  // Rail pairs and wire supports follow the local curve instead of cutting
  // across the inside of it. The rail heads sit directly on the sleepers.
  for(let j=0;j<4;j++){
   const f=.132+j*.244;
   for(const s of [-1,1])run(a,d,f+.025*s,6.73,.114,0x3f4140);
   run(a,d,f,11.67,.035,0x373e40);
   run(a,d,f,12.88,.028,steel)
  }
  for(let j=0;j<n*3;j++)across(a+(d-a)*j/(n*3),6.604,.133,0x4b4239,.068,.932);
  for(let j=0;j<ceil((d-a)/29);j++){
   const z=a+(d-a)*j/ceil((d-a)/29);
   for(const f of [.026,.974]){
    const [x]=point(z,f);
    box(x,9.995,z,.162,6.89,.173,steel);
    beam([x,11.22,z],[x+(f<.5?2:-2),13.33,z],.104,dark);
    box(x,6.75,z,.365,.412,.35,dark)
   }
   across(z,13.37,.155,steel,.025,.975);
   for(let k=0;k<4;k++){
    const [x]=point(z,.132+k*.244);
    box(x,12.52,z,.048,1.72,.048,steel);
    box(x,13.018,z,.112,.445,.113,0x454340)
   }
  }
 }
 bent(808);
 // Station platform cover, anchored to the PLATEAU roof's longitudinal
 // extent. All uprights bear on the track slab, not on the carriageway.
 const from=Math.min(...b.p.map(p=>p[1])),to=Math.max(...b.p.map(p=>p[1]));
 const roof=b.h;
 const roofZ=[from,...sections.map(p=>p[0]).filter(z=>z>from&&z<to),to];
 for(let i=1;i<roofZ.length;i++){
  const p=roofZ[i-1],q=roofZ[i];
  for(const m of [.254,.742]){
   plane(p,q,m-.115,m+.115,roof-.18,0x6b706c);
   plane(q,p,m-.115,m+.115,roof,0xb1b3a9);
   for(const j of [-1,1])run(p,q,m+j*.115,roof-.08,.234,0x848882);
   for(let k=0;k<ceil((q-p)/10);k++){
    const z=p+k*(q-p)/ceil((q-p)/10),[x]=point(z,m);
    box(x,(roof+6.5)/2,z,.171,roof-6.5,.177,steel);
    for(const j of [-1,1])beam([x,roof-1.51,z],[x+j*2.43,roof-.23,z],.115,dark)
   }
  }
 }
 // Low bays under the tracks leave the whole cross-street open. A few
 // glazed intervals suggest shop windows without inferring current tenants.
 function frontage(a,d,start,end,c){
  const s=start,t=end;
  const n=ceil((d-a)/5.45);
  const pos=(l,f,y=0)=>point(a+(d-a)*l,f,y);
  face(pos(0,s),pos(1,s),0,5.33,0x8b7d72,stone,2);
  face(pos(0,t),pos(0,s),0,5.3,c);
  face(pos(1,s),pos(1,t),0,5.3,c);
  face(pos(1,t),pos(0,t),0,5.22,c);
  for(let i=0;i<n;i++){
   const f=i/n,g=(i+1)/n,V=t+.004;
   if(a===618){
    // The side facing the old sports square is a ribbed service wall.
    for(let j=0;j<11;j++){
     const [x,,z]=pos(f+j/(n*11),V);
     box(x,2.12,z,.086,4.24,.093,0x934439)
    }
    const [x,,z]=pos((f+g)/2,V+.005),yaw=Math.atan2(1,(railAxis(a)[1]-railAxis(d)[1])/(d-a));
    panel(x,2.83,z,1.68,.87,yaw,0xbbbcb6);
    for(let k=0;k<7;k++)panel(x+.064,2.54+k*.097,z+.039,1.49,.054,yaw,0x535453)
   }else face(pos(g,V),pos(f,V),.19,3.36,0xecece6,shop,.25,(i%4)*.25);
   run(a+(d-a)*f,a+(d-a)*g,t+.007,3.4,.21,slateTrim);
   const [X,,Z]=pos(f,V);box(X,1.76,Z,.244,3.52,.238,0x999588)
  }
  for(let z=a;z<d;z+=1.2){
   const length=Math.min(d-z,1.2),a0=point(z+length/2,s)[0],a1=point(z+length/2,t)[0];
   solid((a0+a1)*.5,z+length/2,a1-a0+.71,length)
  }
 }
 const slateTrim=0x3f4646;
 frontage(595,618,.57,.974,0xac5b47);
 frontage(618,634.94,.57,.974,0xad5949);
 frontage(658,683,.57,.974,0xd9cfba);
 frontage(683,725,.57,.974,0xc8bbae);
 frontage(725,736,.57,.974,0xbab1a5);
 // High fascia and ventilation slots on the northern abutment.
 const portal=(z,sign)=>{
  const [,r]=railAxis(z),x=r-6;
  box(x,2.47,z+sign*.96,12.23,5.14,.48,sign<0?0xd4cdb9:0x9c5045);
  box(x,.21,z+sign*1.26,12.27,.53,.42,0x524f4a);
  box(x,4.53,z+sign*1.24,12.23,.32,.79,0x494c49);
  solid(x,z+sign*1.08,12.27,.89);
  if(sign>0){
   const front=z+1.4;
   for(let k=-15;k<=15;k++)box(x+k*.38,2.27,front,.041,4.065,.044,0x863e35);
   for(let i=-1;i<=1;i++){
    const cx=x+i*3.71;
    if(i===0){
     box(cx,1.43,front,1.67,2.78,.13,0x743931);
     box(cx,1.36,front+.049,1.45,2.61,.076,0x616463);
     box(cx+.51,1.24,front+.109,.057,.33,.078,0xc2c1b6)
    }else{
     box(cx,2.78,front,1.78,.862,.174,0xc1c3bd);
     box(cx,2.78,front+.091,1.66,.729,.046,0x343b3a);
     for(let k=-8;k<=8;k++)box(cx+.092*k,2.78,front+.141,.04,.725,.05,0x999c9a)
    }
    box(cx,4.12,front+.151,1.42,.52,.49,0x515754);
    for(let k=-5;k<=5;k++)box(cx+k*.11,4.12,front+.404,.06,.32,.022,0x333e3d)
   }
   return
  }
  for(let k=0;k<3;k++){
   const a=x+(k-1)*3.56;
   box(a,2.03,z+sign*1.25,3.22,3.61,.27,dark);
   panel(a,1.96,z+sign*1.4,3.056,3.42,sign>0?0:PI,0xffffff,shop,.25,1,k*.25);
   box(a,3.965,z+sign*1.29,3.5,.33,.22,sign<0?0xe1ddcd:0x252f35)
  }
 };
 portal(635,1);portal(658,-1);
 // Curb rails end before the zebra and the two pedestrian approaches.
 for(const [x,z] of [[132.75,641.34],[119.26,651.28]]){
  for(let k=-2;k<=2;k++){
   box(x+1.68*k,.56,z+.057*k,.077,.855,.077,dark);
   solid(x+1.68*k,z+.057*k,.077,.077)
  }
  for(const y of [.48,.971])beam([x-3.36,y,z-.114],[x+3.36,y,z+.114],.055,0x747978)
 }
 finish()
}
