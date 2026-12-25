// The same runs drive the 3D meshes, height sampling, map and landings.
import {connect} from './registration.js';
import {streetWells,wellDrop,wellHeight} from './streetWells.js';
const {PI}=Math,H=PI/2;
export const step=wellHeight;
// Both exterior staircases retain their full metric runs in the B1 frame.
// The street threshold is distance zero, with .55 m clearance for turning.
export const [naka,second]=streetWells.map(w=>({...w,half:w.width/2}));
function onFlight(w,u,v){
 const d=w.sign*(v-w.v);
 return Math.abs(u-w.u)<=w.half&&d>=-.55&&d<=w.length
}
export const onNaka=(u,v)=>onFlight(naka,u,v);
export const onSecond=(u,v)=>onFlight(second,u,v);
export const nakaRise=v=>step-wellDrop(naka,naka.sign*(v-naka.v));
export const secondRise=v=>step-wellDrop(second,second.sign*(v-second.v));
export const rise={k:-9.05,a:-4.35,b:4.3,y:0};
export const turn={k:7.45,a:-5,b:2.25,y:step,across:true};
export const rear={k:4.85,a:21.5,b:29.5,y:0};
export const upper={...rear,k:-.8,y:step};
export const beams={k:9,a:0,b:7.2,y:0,down:true,fixed:true};
export const food={k:36.85,a:7,b:15,y:0,down:true,across:true};
export const sideSteps={...food,k:33.3,fixed:true};
export const lower={k:0,a:-5.45,b:1.75,y:step,down:true,fixed:true};
export const runs=[[rise,rear,beams,food,sideSteps],[turn,upper],[],[lower]];
const at=(room,x,z,yaw,width,label,extra)=>({room,x,z,yaw,width,label,...extra});
const street=(key,x,z,yaw,width,label,leaf,inset=.04)=>at(key,x,z,yaw,width,label,{key,leaf,inset});
const inside=(...args)=>at('maru',...args);
const below=(x,north,width,label)=>at('maruB1',x,north?-234.95:-225.05,north?0:PI,width,label);
function flights(id,{k,b,across},bottom,top,descend,ascend){
 return [-.85,.85].map((lane,i)=>{
  const v=k+lane,u=b+.44,x=across?u:v,z=across?v:u;
  return connect(id+'-'+i,at(bottom,x,z,across?H:PI,1.68,descend),at(top,x,z,across?-H:0,1.68,ascend),'escalator')
 })
}
export const connections=[
 connect('front',street('maruFront',-8.72,56,-H,4.8,'東京駅側へ',[-10.87546,56]),
   inside(0,49.5,PI,4.8,'東京駅側から丸ビルへ')),
 connect('west',street('maruWest',-90.25,80,H,5,'丸の内仲通りへ',[-89.567,80]),
   inside(7,-11.1,0,5,'仲通りからマルキューブへ')),
 connect('south',street('maruSouth',-80,104.5,0,2.75,'丸の内2ndへ',[-80,103.897]),
   inside(-13.05,-8.45,-H,2.75,'丸の内2ndからマルキューブへ')),
 connect('westB1',street('maruDown',naka.x,naka.z,PI,3.55,'丸の内仲通りへ'),
   at('maruB1',naka.u,naka.v,0,3.55,'丸チカ B1 へ'),'outside-stairs'),
 connect('southB1',street('maruStairs',second.x,second.z,0,3.45,'丸の内2ndへ'),
   at('maruB1',second.u,second.v,PI,3.45,'丸チカ B1 へ'),'outside-stairs'),
 connect('lift',inside(-12.14,-.3,-H,2.38,'エレベーターで1Fへ'),below(141.5,false,2.38,'エレベーターでB1 丸チカへ'),'lift'),
 connect('beams',inside(beams.k,beams.b+.45,PI,3.4,'1F ビームス ハウス横へ'),below(149.5,true,3.4,'B1 丸チカ・B2 階段へ'),'stairs'),
 connect('lower',below(149.5,false,3.4,'B1 丸チカ・1F 階段へ'),at('maruB2',0,-7.55,0,3.4,'B2 階段ホールへ'),'stairs'),
 connect('east',inside(sideSteps.b+.44,sideSteps.k,H,2.28,'階段で1F 東京駅側へ'),below(162,false,1.68,'B1 丸チカへ'),'stairs'),
 ...[-.85,.85].map((lane,i)=>connect('eastEsc-'+i,
   inside(food.b+.44,food.k+lane,H,1.68,'エスカレーターで1F 東京駅側へ'),
   below(164.45+lane*.91,false,1.54,'B1 丸チカへ'),'escalator')),
 ...flights('cube',rise,'maru','maruF2','1F マルキューブへ','2F 乗り継ぎへ'),
 ...flights('turn',turn,'maruF2','maru3','2F 乗り継ぎへ','3F 回廊へ'),
 ...flights('rear',rear,'maru','maruF2','1F 館内通路へ','2F ショップへ'),
 ...flights('upper',upper,'maruF2','maru3','2F ショップへ','3F 回廊へ')
];
export const maruLinks=id=>connections.flat().filter(p=>p.room===id);
export const maruStreet=connections.flat().filter(p=>p.key);
