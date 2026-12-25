// B2 plan: shop 23 terminates the long retail aisle. Both stair-side
// escalators are west of it. The 3.11 m difference is from floors
// 328/636; these horizontal dimensions and eighteen risers are estimates.
export const atmBay={x:1.55,width:6.8,south:-410,north:-416};
export const southBank={axis:-8.5,west:-14.8,east:-2.2,entry:-401,top:-408.5,bottom:-403,
  landing:-416,span:5.12,steps:18,rise:3.11};
const {axis,west,east,entry,top,bottom,landing,span}=southBank;
// Replace the straight join from the old station extraction. Its triangles
// are omitted from the renderer too; no floor remains behind the ATM.
export function southOutline(x,z){
 if(z===entry&&x===3.5)return [[x,z],[east,z],[east,-410]];
 if(z===-410&&x===-4)return [[x,landing],[west,landing],[west,entry]];
 if(z===-410&&Math.abs(x)===3.5||z===entry&&x===-3.5)return [];
}
export const southWalk=[[axis,-389.22],[axis+1.1,-402],[axis+1.1,-413.2],[-3.1,-413.2],[.3,-417.4],[.55,-428],[1,-480],[1.5,-500]];
export const southLanes=[axis-span,axis+span].map(x=>[[x,-401.6],[x,-411.5]]);
export const southPiers=[axis-3.23,axis+3.23];
// Wide masonry separators continue a little way beyond the sloping zone.
export function southBlocked(x,z,r){
 if(z>bottom+.89+r||z<top-.89-r||x<west||x>east)return false;
 if(southPiers.some(a=>Math.abs(x-a)<.87+r))return true;
 if(z<top-.59-r||z>bottom+.59+r)return false;
 return Math.abs(x-axis)>span+.79-r||Math.abs(x-axis)<.046+r||
  Math.abs(Math.abs(x-axis)-(span-.81))<.12+r
}
export const rebuiltFace=pts=>
 pts.every(([x,z])=>x>=-2&&x<=4&&z>=-530&&z<=-501)||
 pts.every(([x,z])=>Math.abs(x)<=3.5&&z>=-410&&z<=-401);
