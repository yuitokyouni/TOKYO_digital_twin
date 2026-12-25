// The crosswise escalator bank is to the right of the main atrium bank on
// both operator plans. Dimensions are model metres, not a measured survey.
// https://marunouchi.jp-kitte.jp/shop/floor/floor-1f.jsp
// https://marunouchi.jp-kitte.jp/shop/floor/floor-b1f.jsp
import * as T from '../lib/three.js';
import {facadeTools,surface} from './marunouchi.js';

export const kitteDepth=3.6;
// In both scenes the flight is registered at the same horizontal x,z.
// 1F -> B1 is across the hall, towards the former post-office side (+x).
export const flight={first:5.20,last:12.45,portal:13.40,far:13.95,z:7.5,half:1.36,lanes:[6.85,8.15]};
const {first,last,portal,far,z,half,lanes}=flight;
export const kitte1Floor=(x,v)=>x>=first&&x<=far&&Math.abs(v-z)<half
 ?-kitteDepth*Math.min(1,(x-first)/(last-first)):0;
export const flightRect=[first,far,z-half,z+half];

const opal=new T.MeshBasicMaterial({vertexColors:true});
const glass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.38,depthWrite:false});
export function buildKitteFlight(scene,block,b1=false){
 const {box,quad,beam,panel,finish}=facadeTools(scene,block,'KITTE B1 – 1F escalators',0,0,0);
 const yOffset=b1?kitteDepth:0,y=x=>yOffset+kitte1Floor(x,z);
 const steel=0xa1a5a3,edge=0x6e7676,rubber=0x292d2e,N=24,step=(last-first)/N;
 for(const lane of lanes){
  // Treads, silver comb plates and grooved risers. Foot height is
  // interpolated on the same slope; there are no flat invisible steps.
  for(let j=0;j<N;j++){
   const x=first+(j+.5)*step,h=y(x);
   box(x,h-.13,lane,step+.012,.26,1.19,0x777d7e);
   box(x+.117,h+.006,lane,.023,.021,1.18,0xd3d4bf);
   for(let i=0;i<17;i++)box(x,h+.005,lane+(i-8)*.066,step-.03,.008,.014,0x586162)
  }
  for(const [x,w] of [[first-.18,.35],[last+.23,.47]]){
   box(x,x<first?yOffset-.012:y(last)-.012,lane,w,.024,1.23,steel);
   for(let j=0;j<18;j++)box(x,x<first?yOffset+.001:y(last)+.001,lane+(j-8.5)*.063,w-.025,.008,.012,edge)
  }
 }
 // Continuous lower steel truss. Three rails separate the up/down lanes.
 for(const v of [z-half,z,z+half]){
  const lo=first-.44,hi=last+.43,A=[first,y(first),v],B=[last,y(last),v];
  quad([A[0],A[1]-.39,v],[B[0],B[1]-.39,v],[B[0],B[1]+.085,v],[A[0],A[1]+.085,v],steel);
  quad([A[0],A[1]+.1,v],[B[0],B[1]+.1,v],[B[0],B[1]+.79,v],[A[0],A[1]+.79,v],0xabc8c8,glass);
  beam([first,y(first)+.85,v],[last,y(last)+.85,v],.106,rubber);
  for(const x of [lo,hi]){
   const h=x<first?y(first):y(last);
   box(x,h+.43,v,.30,.82,.15,edge);
   box(x,h+.85,v,.35,.09,.15,rubber)
  }
  if(!b1)block((first+last)/2,z===v?z:v,(last-first)+.88,.10);
 }
 // 1F landing has an open cut down to B1. Keep both side walls and floor
 // edges, and a short preview of the lower concourse. B1 reverses it.
 if(!b1){
  box((last+far)/2,-kitteDepth-.08,z,far-last,.16,2*half,0xc7c3b9);
  for(const v of [-1,1]){
   box((first+far)/2,-kitteDepth/2-.11,z+v*(half+.065),far-first,kitteDepth,.13,0xd8d5c9);
   block((last+far)/2,z+v*(half+.045),far-last,.14);
   box(last+.34,-kitteDepth+1.62,z+v*(half+.11),.68,3.24,.16,0xe4e1d8)
  }
  // Render a lit ceiling above the lower landing and a little beyond the
  // transition plane; no void through the former exterior wall below zero.
  box((last+far)/2,-.37,z,far-last,.24,half*2,0xe0ddd0);
  box(last+.49,-.52,z,.88,.035,.38,0xfff9e7,opal);
  // At the transition the walker can see the perpendicular B1 aisle,
  // rather than facing an advertisement on a sealed dead-end wall.
  box(15.11,-kitteDepth-.08,8.5,5.12,.16,6.6,0xc7c3b9);
  box(17.67,-kitteDepth+1.63,8.45,.18,3.26,6.65,0xd8d5c9);
  box(15.11,-.37,8.5,5.12,.24,6.6,0xe0ddd0);
  for(const v of [6.5,9.56,11.4])box(16.2,-.51,v,1.08,.055,1.3,0xfff9e7,opal);
  for(const v of [-1,1])box(15.1,-kitteDepth+1.62,8.5+3.35*v,5.13,3.24,.13,0xd8d5c9);
  const sign=surface('kitte-stair-b1-wayfinding',768,128,(g,w,h,r)=>{
   r(0,0,w,h,'#333c3c');g.fillStyle='#fffdfa';g.font='600 79px "Noto Sans CJK JP",sans-serif';
   g.textAlign='center';g.textBaseline='middle';g.fillText('東京駅・B1 通路　→',w/2,h/2,w-28)
  });
  panel(17.55,-1.11,8.78,2.65,.43,-Math.PI/2,0xffffff,sign)
 }else{
  // The matching upper flight is visible, but its pedestrian surface is
  // reached by the reciprocal landing portal, never by walking under it.
  block((first+last)/2,z,last-first+.15,2*half);
  for(const v of [-1,1]){
   box((first+last)/2,1.62,z+v*(half+.065),last-first,3.24,.13,0xd8d5c9);
  }
  // At the head, 1F's lit wall and edge of the atrium can be seen above
  // the flight. No outdoor sky or empty black void is exposed.
  // A portion of 1F around the cut is shown above the B1 ceiling.
  // Extend the walls and ceiling to close the sky behind the handrails.
  box(7.8,kitteDepth+3.7,z,16.2,.18,7.6,0xe5e0d6);
  box(first-3.7,kitteDepth+1.8,z,.15,3.6,7.6,0xd7cfc0);
  box(far+.4,kitteDepth+1.8,z,.15,3.6,7.6,0xd7cfc0);
  for(const v of [-1,1]){
   box(7.8,kitteDepth+1.8,z+v*3.8,16.2,3.6,.16,0xd9d3c7);
   box(7.8,kitteDepth-.09,z+v*2.6,16.2,.18,2.47,0xd2cec3)
  }
  box(first-1.87,kitteDepth-.07,z,3.75,.14,half*2,0xd2cec3);
  for(const x of [first-1,first+2,last-.3])box(x,kitteDepth+3.59,z,1.16,.04,1.5,0xfff8e8,opal)
 }
 finish()
}
