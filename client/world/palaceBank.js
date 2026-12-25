// Wadakura moat side of the Palace Hotel. Site coordinates keep the
// pedestrian passage independent of the hotel tower's nonuniform scale.
// The terrace, planting and bicycle bays are estimated from street views.
import {facadeTools,surface,glass,masonry} from './marunouchi.js';
import {leaves} from './museumGarden.js';
const {sin,cos,PI}=Math;
export function palaceBank(scene,block){
 const {box,panel,quad,beam,solid,finish}=facadeTools(scene,block,'パレスホテル東京 濠側テラスと小径',0,0,0);
 const limestone=0xe4e2d8,sill=0xbabdb9,steel=0x697076,shade=0x252c34;
 const foliage=leaves(surface),tiles=masonry(false);
 const hall=glass('retail'),panes=glass('blue');
 const crown=(x,y,z,w,h,a,c=0xd1e4bd)=>panel(x,y,z,w,h,a,c,foliage,.496,.496,.502,.002);
 // Lower wing with long horizontal louvers along the hotel service wall.
 box(-328.3,11.2,-265.5,14.3,22.4,44.6,0x9fa6a5);
 solid(-328.45,-265.5,15.1,44.6);
 for(let j=0;j<51;j++)box(-321.05,2.14+j*.4,-265.5,.49,.105,44.6,0xc9c9c4);
 box(-328.3,22.5,-265.5,15.4,.36,45.1,limestone);
 // Colonnade to the west of the ballroom. The podium floor heights
 // continue onto the older drive elevation around the corner.
 box(-371.5,13.58,-238.39,46.3,27.2,1.44,shade);
 solid(-371.5,-238.25,46.3,1.8);
 for(let k=0;k<4;k++){
  panel(-371.5,3.48+k*6.7,-237.65,45.7,6.5,0,0x8ca5ba,panes,2,.25);
  box(-371.5,6.77+k*6.7,-237.39,46.3,.72,.97,limestone)
 }
 for(let k=0;k<=11;k++)box(-394+4.1*k,13.59,-237.43,.92,27.02,.72,0xd5d4cd);
 // Projecting glass rooms; the rooftop room steps back from the two
 // terraces below. End glazing is also visible from the public path.
 function bay(x,z,w,h,d,y,mat,tint){
  box(x,y+h/2,z-d/2,w,h,d,shade);
  panel(x,y+h/2,z+.026,w,h,0,tint,mat,w/16,mat===hall?1:.25);
  panel(x+w/2+.026,y+h/2,z-d/2,d,h,PI/2,tint,mat,d/16,mat===hall?1:.25);
  for(let s of [-1,1])box(x+s*(w/2-.36),y+h/2,z,.72,h,.86,limestone);
  box(x,y+h,z-d/2+.15,w+.83,.64,d+1.3,limestone);
  box(x,y+h-.43,z+.38,w,.19,.45,steel)
 }
 bay(-335.8,-238.8,27.4,5.76,6.7,0,hall,0xbebcb3);
 bay(-335.8,-237.94,27.4,8.28,7,5.76,panes,0x98b0cb);
 bay(-336,-239.1,26.86,3.77,6.5,14.04,panes,0x8d9fae);
 bay(-337.5,-239.14,20.89,8.99,8,17.81,panes,0xb6c6dc);
 box(-325.17,23.09,-242.88,4.22,13.02,7.8,0x7f9991);
 for(let k=0;k<7;k++)box(-327.28+k*.7,23.08,-238.94,.18,13.07,.22,0xaec1bc);
 box(-325.17,29.66,-242.88,4.44,.3,8.1,sill);
 solid(-335.8,-240.81,27.4,5.86);
 for(let k=0;k<25;k++)crown(-348+k,18.19,-238.35,1.9,1.1,0);
 box(-335.8,5.12,-237.31,28.24,.44,4.13,limestone);
 for(let i=0;i<=5;i++){
  const x=-349.15+i*5.34;
  box(x,2.48,-236.14,.53,4.96,.56,sill);
  solid(x,-236.14,.53,.56)
 }
 // Parasols and tables by the water. Leave a clear walk at the edge.
 for(let i=0;i<5;i++){
  const x=-346.5+5.34*i,z=-235.5;
  box(x,1.48,z,.078,2.8,.078,shade);
  box(x,.84,z,1.02,.08,.95,0x6e5540);solid(x,z,2.46,1.04);
  for(const a of [-1,1]){
   box(x+.84*a,.35,z,.47,.48,.52,0x54473b);
   box(x+1.05*a,.76,z,.068,.64,.54,0x625343)
  }
  const edge=(j,r,y)=>[x+r*cos(PI*j/4),y,z+r*sin(PI*j/4)];
  for(let j=0;j<8;j++)quad(edge(j,1.57,2.23),edge(j,.13,2.79),edge(j+1,.13,2.79),edge(j+1,1.57,2.23),j%2?0xc1bfb4:0xe5e1d8);
 }
 // The light paved path leads south between the two buildings. Keep
 // furniture and collision rectangles behind the low granite curbs.
 quad([-317.96,.169,-241],[-315.04,.169,-241],[-315.04,.169,-293],[-317.96,.169,-293],0xe1e5e6,tiles,1,5.5);
 function bed(x,z,w,d,h){
  box(x,.206,z,w,.32,d,0x878780);
  box(x,.372,z,w-.18,.065,d-.22,0x5c594b);
  solid(x,z,w,d);
  for(let i=0;i<d;i++){
   const p=z-d/2+i+.55;
   for(let j=0;j<3;j++){
    const y=.34+h*(.35+.095*cos(i*3+j));
    crown(x+(j-1)*w*.252,y,p,1.88,h,PI/2+sin(i+2*j)*.45,j===1?0xa8bd91:0xe6eabf);
    crown(x,y,p,w*.92,h*.99,sin(i*2)*.27);
   }
  }
 }
 bed(-319.38,-261,2.84,32.5,1.75);
 bed(-313.5,-270,3.06,41.6,.83);
 bed(-319.38,-289,2.84,5.4,1.25);
 for(let i=0;i<8;i++){
  const x=-313.52+.19*cos(i*1.8),z=-287.85+5.14*i;
  box(x,1.87,z,.135,3.33,.14,0x675a47);
  for(let j=0;j<3;j++){
   const a=j*2.094;
   beam([x+.74*cos(a),.32,z+.74*sin(a)],[x,2.35,z],.065,0xb89e70)
  }
  for(let j=0;j<10;j++){
   const dx=1.27*cos(j*2.4+i),dz=1.42*sin(j*2.4+i),y=3.62+.74*sin(j*1.37)+.17*i;
   beam([x,1.83,z],[x+dx,y,z+dz],.056,0x655844);
   crown(x+dx,y,z+dz,3.49,3.06,j*.69,0xd9edd1)
  }
 }
 for(let i=0;i<5;i++){
  const z=-284.25+7.5*i;
  box(-314.85,.86,z,.29,1.18,.29,0x29272a);
  box(-314.85,1.08,z,.37,.75,.37,0xf6ead1);
  for(let j=0;j<5;j++)box(-314.85,.73+j*.181,z,.51,.07,.51,0x212024)
 }
 // Open, two-level bicycle storage facing the passage.
 const rack=-281.96;
 box(-319.51,2.68,rack,2.8,.16,8.25,steel);
 box(-319.51,2.58,rack,2.56,.067,8.11,0x744330);
 box(-320.76,1.33,rack,.1,2.58,8.11,shade);
 solid(-319.51,rack,2.8,8.25);
 for(let j=0;j<5;j++)box(-318.19,1.38,rack-4.05+j*2.025,.119,2.59,.12,0x8f9699);
 for(let j=0;j<15;j++)box(-320.65,.33+.15*j,rack,.15,.056,8.03,steel);
 for(let j=0;j<4;j++){
  const z=rack-3.04+j*2.025;
  box(-319.5,1.34,z,2.55,.1,.165,sill);
  for(let k=0;k<2;k++){
   const x=-319.83+.31*k,y=.56+1.135*k;
   const point=(u,v)=>[x,y+v,z+u],tint=[0x419995,0xbca648,0x8f4231,0xc9c7bd][(j+2*k)%4];
   for(let t of [-.55,.55]){
    const rim=i=>point(t+.323*cos(i*PI/7),.323*sin(i*PI/7));
    for(let i=0;i<14;i++)beam(rim(i),rim(i+1),.032,0x242327);
    for(let i=0;i<7;i++)beam(rim(i),rim(i+7),.008,sill)
   }
   for(const [a,b,c,d] of [[-.55,0,-.2,.46],[-.55,0,-.07,.01],[-.07,.01,-.2,.46],[-.2,.46,.37,.42],[.37,.42,-.07,.01],[.55,0,.34,.58]])beam(point(a,b),point(c,d),.041,tint);
   box(x,y+.504,z-.2,.133,.057,.24,shade);
   box(x,y+.583,z+.34,.47,.035,.036,sill)
  }
 }
 finish()
}
