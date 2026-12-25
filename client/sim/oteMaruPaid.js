// M18 • south end of platform 1. The gate abuts the B1 dogleg of
// PLATEAU 2023 room 654. The bay spans the approximate X/Z limits of
// room 433; those records establish neither the gate line nor a B2 stair.
// Reconstruct only the turn and the first platform section in photos 1–3
// (norikaemap.com/otemachi/0103/). Dimensions and level drop are estimates.
export const maru={
 west:6.2,east:15.8,turn:-560,front:-548.88,
 bottom:-578,top:-567,divider:13.7,left:10,edge:7.65,end:-593,
 high:1.65,low:-3.93,steps:32,gateZ:-549.9875
};
const {west,east,turn,front,bottom,top,divider,left,edge,end,high,low,gateZ}=maru;
export const maruOutline=[
 [5.8,front],[12.8,front],[14.3,-549.28],[15.4,-550.38],[east,-551.88],
 [east,end],[edge,end],[edge,bottom],[left,bottom],[left,turn],[west,turn],
 [west,-554.32],[5.8,-554.32]
];
export const maruPosts=[[10.1,-553.85,1.19,1.19],[13.25,-553.85,1.19,1.19],
 [9.18,-580.83,.92,.92],[9.18,-589.2,.92,.92]];
export function maruFloor(x,z){
 if(x<5.8||x>east||z<end||z>front)return null;
 return low+(high-low)*Math.max(0,Math.min(1,(z-bottom)/(top-bottom)))
}
export function maruBlocked(x,z,r=0){
 if(x<5.8||x>east||z<end||z>front)return false;
 if(z>=bottom-.77-r&&z<=top+.77+r&&
   (Math.abs(x-divider)<.21+r||x>east-.25-r||x<left+.14+r))return true;
 return maruPosts.some(([a,b,w,d])=>Math.abs(x-a)<w*.5+r&&Math.abs(z-b)<d*.5+r)
}
export function maruName(x,z){
 if(x<=5||x>east||z<end||z>front||(x<west&&z< -554.32))return null;
 const station='大手町駅 M18　丸ノ内線 ';
 if(z<bottom)return station+'1番線 荻窪方面（部分再現）';
 if(z<top)return station+(x>divider?'エスカレーター':'階段')+'（推定）';
 return station+'大手町二丁目方面改札内（推定）'
}
const approach=x=>[[x,-582],[x,bottom],[x,top],[x,-557],[12,-556]];
export const maruWalk=[...approach(12),[8.2,-556],[8.2,gateZ],[2.5,gateZ]];
export const maruEscWalk=approach(14.7);
const view=(...p)=>['tokyoOte',...p];
export const maruViews={
 oteM18Platform:view(12.29,-584.1,Math.PI+.04,.04),
 oteM18Brick:view(13.2,-562.2,Math.PI+.07),
 oteM18Ads:view(14.8,-555.96,-1.71),
 oteM18Exit:view(9.6,-550.27,-1.36)
};
