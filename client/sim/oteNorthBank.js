// Project PLATEAU 2023, 2345095 Run 1 has 30 rises of 0.20 m from
// -7.47 to -1.47. It is one continuous flight. Preserve that total
// and midpoint, but allow two intervening landings per the transfer
// photographs (0103/0301). The split and lane widths are estimates.
export const northFlights=[
 {top:-530,bottom:-527,count:10},
 {top:-525.7,bottom:-524.5,count:4},
 {top:-519.3,bottom:-514.5,count:16}
];
export function northRise(z){
 let n=0;
 for(const {top,bottom,count} of northFlights)
  n+=count*Math.min(1,Math.max(0,(bottom-z)/(bottom-top)));
 return n*.2
}
export const mzBank={...northFlights[2],north:-524.5,south:-504,width:3};
export const mzEdge=()=>-.2;
export const mzOpening=(x,z)=>z> -540&&z< -501&&x> -5&&x<5;
// Registered edges at the station. The wider western side of the tower
// landing leaves space for the stair, to the right going south.
export const northLeft=z=>-2.98+2.55*(z+553.73)/52.73;
export const northRight=z=>3.58+2.29*(z+501)/47.2;
export const northWest=[[northLeft(-524.5),-524.5],[-4,-524.5],[-4,-504]];
export const northEast=[[3,-504],[3,-524.5],[northRight(-524.5),-524.5]];
export const northPillar=[[-.36,-522.8],[1.24,-522.8],[1.24,-521.61],[2.99,-521.61],[2.99,-521.2],[-.36,-521.2]];
export const northWalk=[[1.5,-500],[1.4,-504],[-1.15,-511],[-1.15,-522.95],[.5,-524.25],[.15,-530],[-.65,-544]];
export const northEscWalk=[[1.5,-500],[.55,-512],[.55,-520.25],[-1.15,-520.8],[-1.15,-522.95],[.5,-524.25],[.15,-530],[-.65,-544]];
export function northBlocked(x,z,r=0){
 if(x< -5||x>5||z< -539||z> -503)return false;
 if(z< -521.2+r&&z> -522.8-r&&x>-.36-r&&(z> -521.61-r||x<1.24+r))return true;
 if(z>mzBank.top-.5-r&&z<mzBank.bottom+.5+r){
  if(Math.abs(x+2.1)<.046+r||x< -3.88+r||x>2.69-r)return true;
  if(Math.abs(x+.2)<.18+r||Math.abs(x-1.3)<.11+r)return true
 }
 return z< -524.5+r&&z> -530-r&&(x<northLeft(z)+.12+r||x>northRight(z)-.12-r)
}
