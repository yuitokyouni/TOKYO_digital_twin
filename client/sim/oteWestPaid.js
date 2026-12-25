// West Gate to a short section of the T09 island platform. The upper hall
// follows the south side of PLATEAU 2023 room 328 and fits inside 327
// (both -10.58 m in source). The stair, intermediate landing and platform
// footprint are estimated from norikaemap.com/otemachi/0103/ steps 7–8.
// The C11 landing shares this level but the intervening deck isn't modelled.
const axis=-377.95,upper=-7.46,lower=-13.368;
const top=-4.5,first=.6,second=1.9,bottom=7;
const half=1.57,deck=3.93,north=-380.08,south=-376.38;
export const westPaid={axis,upper,lower,top,first,second,bottom,half,deck,north,south};
export const westPaidOutline=[
 [-25.82,-382.31],[-25.82,south],[bottom,south],[bottom,axis+deck],
 [22.88,axis+deck],[22.88,axis-deck],[bottom,axis-deck],[bottom,axis-half],
 [top,axis-half],[top,north],[-20.52,north],[-20.32,-382.12]
];
export const westPaidWalk=[[-23.88,-378.85],[-18.16,-378.85],[-14.16,axis],[-6.16,axis],[top,axis],[bottom,axis],[17,axis]];
export const westPaidViews={
 oteWestGlass:['tokyoOte',-23.88,-378.85,Math.PI/2+.098,.025],
 oteWestLift:['tokyoOte',-13.31,axis,Math.PI/2,-.06],
 oteWestDown:['tokyoOte',-7.95,axis,Math.PI/2,-.147],
 oteWestPlatform:['tokyoOte',5.97,axis,Math.PI/2,-.069]
};
export const westObstacles=[
 // Two sign piers and the glass elevator shaft.
 [-15.16,-376.87,.93,.98],[-10.76,-379.41,.91,.94],[-8.7,-376.81,2.56,.86],
 // Platform columns are paired to leave the middle clear.
 [12.2,axis-1.73,.77,.77],[12.2,axis+1.73,.77,.77],
 [18.45,axis-1.73,.77,.77],[18.45,axis+1.73,.77,.77]
];
function inWest(x,z){
 if(x< -25.82||x>23)return false;
 if(x>=bottom)return Math.abs(z-axis)<=deck;
 if(x>top)return Math.abs(z-axis)<=half;
 return z<=south&&z>=(x< -20.52?-382.23+.035*(x+23.16):north)
}
export function westPaidFloor(x,z){
 if(!inWest(x,z))return;
 const ramp=(a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
 return upper+(lower-upper)*(ramp(top,first)+ramp(second,bottom))*.5
}
export function westPaidName(x,z){
 if(!inWest(x,z))return;
 return '大手町駅 T09　東西線 '+(x<top?'西改札内（推定）':x<bottom?'ホームへの階段（推定）':'3・4番線（部分再現・推定）')
}
export function westPaidBlocked(x,z,r=0){
 if(!inWest(x,z))return false;
 if(x>=bottom&&(Math.abs(z-axis)>deck-.73-r||x>22.6-r))return true;
 if(x>=top-.25-r&&x<=bottom+.25+r&&Math.abs(z-axis)>half-.19-r&&Math.abs(z-axis)<half+.24+r)return true;
 return westObstacles.some(([u,v,w,d])=>Math.abs(u-x)<w/2+r&&Math.abs(v-z)<d/2+r)
}
