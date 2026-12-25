// Local x spans the stairs. Local -z points down, with y=0 at the pavement.
// The concourse and city each draw this mesh at their own registered origin.
import * as T from '../lib/three.js';
import {wellHeight,wellDrop} from '../sim/streetWells.js';
import {facadeTools} from './marunouchi.js';
const {PI,sin,cos}=Math;
const light=new T.MeshBasicMaterial({vertexColors:true});
export function streetFlight(scene,w,y,indoor,sign){
 const {length,width,flights}=w;
 const group=new T.Group();
 group.position.y=y;scene.add(group);
 const {box,quad,beam,panel,finish}=facadeTools(group,()=>{},'丸チカ　階段',indoor?w.u:w.x,indoor?w.v:w.z,w.sign>0?PI:0);
 const a=width/2,b=-wellHeight,wall=length-1.05;
 const deck=(x,h,d,s,l,c,m)=>quad([x-s/2,h,-d],[x+s/2,h,-d],[x+s/2,h,-d-l],[x-s/2,h,-d-l],c,m);
 // Solid limestone steps. Place each vertical riser midway between two
 // adjacent heights on the smooth camera path. Only horizontal slabs meet
 // the pavement, intermediate landing and B1 floor.
 const breaks=flights.flatMap(f=>Array.from({length:f.n},(_,i)=>f.start+(i+.5)*f.tread));
 const n=breaks.length,rise=wellHeight/n;
 for(let i=0;i<=n;i++){
  const start=breaks[i-1]??0,end=breaks[i]??wall+.015;
  const h=-i*rise,depth=end-start,landing=i===n/2;
  const c=new T.Color(0xa3a39c).lerp(new T.Color(0x797b76),i/n).getHex();
  box(0,h-.112,-(end+start)/2,width,.224,depth,c);
  if(i>0){
   // Vertical stone face and a shadow line under the projecting metal lip.
   panel(0,h+rise*.5,-start-.002,width,rise,PI,0x66665f);
   panel(0,h+rise-.025,-start-.004,width,.047,PI,0x343938)
  }
  const count=landing?4:i===0||i===n?2:1;
  for(let j=1;j<count;j++)deck(0,h+.002,start+depth*j/count,width,.009,0x585b57);
  for(let j=-1;j<=1;j++)deck(j*width/4,h+.002,start,.007,depth,0x61655f);
  if(i===n)break;
  const caution=!i||landing;
  deck(0,h+.003,end-.085,width-.15,.075,0x313633);
  deck(0,h+.004,end-.059,width-.15,.007,0x92958e);
  box(0,h-.008,-end+.008,width-.1,.023,.032,caution?0xf9cb58:0xe1dbc3);
  for(const k of [-1,1]){
   deck(k*(a-.121),h+.005,end-.085,.082,.082,0xe5b956,light);
   deck(k*(a-.046),h+.003,start,.092,depth,0x454c4a)
  }
 }
 // Retaining walls, stone panel joints and lights along the actual flights.
 // On 2nd the rear half of the flight continues under the building.
 const cover=w.sign>0?wall:4.48;
 for(const k of [-1,1]){
  const edge=k*a;
  box(edge+k*.075,b/2,-wall/2,.15,-b,wall,0x615f59);
  const cols=Math.ceil(wall/1.3);
  for(let i=0;i<cols;i++)for(let j=0;j<7;j++){
   const d=(i+.5)*wall/cols,h=-(j+.5)*wellHeight/7;
   if(h+.29< -wellDrop(w,(i+1)*wall/cols))continue;
   panel(edge-k*.008,h,-d,wall/cols-.014,wellHeight/7-.012,-k*PI/2,[0xc0b9a6,0xbdb6a5,0xbab3a3,0xb8b19e][(i*3+j)%4])
  }
  const rail=k*(a-.192);
  const nodes=[.035,...flights.flatMap(f=>[f.start,f.end]),wall-.035];
  // Rounded brushed steel rails with brackets fixed into the wall.
  const tube=(d0,d1,h,r)=>{
   const p=(d,t)=>[rail+r*cos(t),h-wellDrop(w,d)+r*sin(t),-d];
   for(let j=0;j<10;j++){
    const t=j*PI/5,u=t+PI/5;
    quad(p(d0,t),p(d1,t),p(d1,u),p(d0,u),j<4?0xcdd5d2:j<7?0x687677:0x899591)
   }
  };
  for(let i=1;i<nodes.length;i++){
   const d0=nodes[i-1],d1=nodes[i];
   tube(d0,d1,.935,.039);tube(d0,d1,.69,.026);
   const p=(d,h)=>[edge-k*.048,h-wellDrop(w,d),-d];
   beam(p(d0,.105),p(d1,.105),.094,0x474f4f);
   beam(p(d0,.17),p(d1,.17),.045,0xb0af9e)
  }
  for(const d of [.18,...flights.flatMap(f=>[f.start+.26,(f.start+f.end)*.5,f.end-.26]),wall-.19]){
   const h=-wellDrop(w,d);
   box(rail,h+.456,-d,.044,.917,.056,0x819092);
   for(const y of [.68,.9])box((edge+rail)/2,h+y,-d,.193,.032,.038,0x9fa9a4);
   if(h>-.4)continue;
   box(edge-.022*k,h+.34,-d,.045,.164,.395,0x625f55);
   box(edge-.048*k,h+.346,-d,.019,.08,.326,0xffedc0,light)
  }
  for(const d of [nodes[0],nodes.at(-1)]){
   const h=-wellDrop(w,d);
   box(rail,h+.819,-d,.07,.287,.07,0x899697)
  }
 }
 // Concrete parapet over the far end. Leave the entire lower portal clear.
 const hood=w.sign>0?-.645:-.02;
 if(cover<wall){
  box(0,hood/2,-(cover+wall)/2,width,-hood,wall-cover,0x8c8b82);
  for(let i=0;i<3;i++)box(0,hood-.015,-cover-.42-i*1.36,width-.7,.031,.085,0xfff3d7,light)
 }
 box(0,-.322,-wall-.525,width,.645,1.05,0x938e80);
 box(0,-.56,-wall+.01,width,.036,.09,0xfff1cb,light);
 box(0,b+2.79,-wall-.045,width-.06,.596,.134,0x202f32);
 panel(0,b+2.79,-wall+.028,width-.11,.554,0,0xffffff,sign);
 for(const k of [-1,1]){
  box(k*(a-.037),b+1.55,-wall,.092,3.11,.15,0x5b5e58);
  box(k*(a-.039),b+1.55,-wall+.08,.034,3.02,.02,0xffedc9,light)
 }
 if(!indoor){
  // The short visible continuation below street level. On the stairs the
  // full B1 passage is used, with the actual shopfronts and branching aisles.
  box(0,b-.065,-wall-3.6,width+6,.13,7.2,0xb6aba0);
  for(let i=-7;i<=7;i++)deck(i*.6,b+.002,wall,.01,7.2,0x887f74);
  deck(0,b+.01,wall+.2425,width+.74,.275,0x776d65);
  deck(0,b+.021,wall,width*.075,3.01,0xe7af38,light);
  deck(0,b+.023,wall+1.1,width-.3,.36,0xf0c24d,light);
  for(let i=-1;i<=1;i++)deck(i*.08,b+.024,wall,.03,3.01,0xffda68,light);
  for(let j=0;j<3;j++)deck(0,b+.027,wall+1.17+j*.094,width-.36,.034,0xffdf73,light);
  box(0,b+3.22,-wall-3.6,width+6,.18,7.2,0xcac5b6);
  for(let j=1;j<8;j++){
   box(0,b+.003,-wall-j*.9,width+6,.006,.012,0x72746f);
   box(0,b+3.10,-wall-j*.9,width+4,.04,.068,0xfff5d7,light)
  }
  for(const k of [-1,1])box(k*(a+3),b+1.55,-wall-3.6,.18,3.14,7.2,0xb6b1a0);
  box(0,b+1.55,-wall-7,width+6,3.15,.2,0x92765e);
  for(let i=-30;i<=30;i++)box(i*.157,b+1.52,-wall-6.87,.072,3.08,.07,0xbd9875)
 }
 finish()
}
