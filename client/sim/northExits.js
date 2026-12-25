// M8–M11. A single local coordinate runs from the lip on the street to
// the underground landing. The B1 hall is compressed in the game.
// https://www.tokyometro.jp/station/toppdf/tokyo.pdf#page=3
// https://www.ekimeguri.com/lines/jr-e/sobu/2.html
const rise=3.8;
function well(n,x,z,axis,sign,width,length,top,bx,bz,label){
 const key='stationM'+n,yaw=axis==='x'?sign*Math.PI/2:sign===1?Math.PI:0;
 const foot=length-1.52,run=(foot-.61-1.04)/2;
 const flights=[.61,foot-run].map((a,j)=>({a,b:a+run,start:j*rise/2}));
 const at=d=>axis==='x'?[x+sign*d,z]:[x,z+sign*d];
 const [tx,tz]=at(length-.49);
 const half=width/2;
 const street={x:tx,z:tz,yaw,width:width-.29,to:'stationNorthB1',arrive:[bx,bz+1.17,Math.PI],inset:.57,key,label:'M'+n+'　東京駅 地下北通路へ'};
 const hall={x:bx,z:bz,yaw:0,width:width-.18,to:key,label:'M'+n+'　'+label+'へ'};
 return {n,x,z,axis,sign,width,length,top,key,yaw,flights,at,foot,street,hall,label,
  recess:[bx-half,bx+half,bz-2.65,bz+1.11]}
}
export const northExits=[
 well(8,29.4,-139.8,'z',1,3.45,9.75,.005,29.4,-127.45,'丸の内駅前広場'),
 well(9,-6.53,-163.5,'z',1,3.28,9.93,.005,19.7,-93,'新丸ビル前'),
 well(10,24.45,-191.8,'z',1,3.56,9.34,.152,38.4,-142.45,'丸の内オアゾ前'),
 well(11,55.6,-144,'x',-1,3.5,11.46,.005,58.4,-142.45,'丸の内北口広場')
];
export function exitHeight(w,d){
 for(const {a,b,start} of w.flights){
  if(d<=a)return w.top-start;
  if(d<b)return w.top-start-rise*.5*(d-a)/(b-a)
 }
 return w.top-rise
}
export function northExitFloor(x,z){
 for(const w of northExits){
  const across=w.axis==='x',d=((across?x:z)-(across?w.x:w.z))*w.sign;
  if(d>=0&&d<=w.length&&Math.abs(across?z-w.z:x-w.x)<=w.width/2)return exitHeight(w,d)
 }
 return null
}
