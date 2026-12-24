// Supplemental *approximate* streetscape beyond the PLATEAU clip (x=246).
// No new source IDs. The street ends at a T facing the Ginza shopfronts.
// See https://www.kotsukaikan.co.jp/data/access/map_car_marunouchi.pdf
// and https://www.kotsukaikan.co.jp/data/access/map_car_ginza.pdf
export const eastLimit=281,eastStart=610;
export const eastStreets=[];
const add=(kind,...p)=>eastStreets.push({kind,p});
add('S',[217.35,658.72],[246,659.19],[253.8,659.31],[252.6,663.63],[215.96,663.58]);
add('S',[246,641.19],[258.74,641.45],[257.75,645.01],[246,644.82]);
add('D',[246,644.82],[257.75,645.01],[253.8,659.31],[246,659.19]);
// Sotobori-dori runs diagonally past the original clipped roadway.
add('D',[285.4,545],[306.4,545],[241,782.2],[234,782.2],[246,776.63],[246,700.56],
 [253.8,659.31],[257.75,645.01]);
add('S',[279.8,545],[285.4,545],[258.74,641.45],[252.72,641.33]);
add('S',[245.56,663.62],[252.6,663.63],[246,700.56],[246,678.76],[243.86,678.2]);
add('S',[306.4,545],[313,545],[247.6,782.2],[241,782.2]);
// Visual overscan on the perpendicular street, beyond the walk limits.
// Terminate the vista against distant facades, away from both junctions.
add('D',[302,485],[323,485],[306.4,545],[285.4,545]);
add('S',[323,485],[333,485],[313,545],[306.4,545]);
add('S',[267,486],[302,485],[285.4,545],[266,545]);
add('D',[213.9,813],[234.24,813],[225,848],[204,848]);
add('D',[168.43,813],[174.31,813],[164.6,848],[158.8,848]);
add('S',[174.31,813],[213.9,813],[204,848],[164.6,848]);
add('S',[234.24,813],[241.05,813],[231.46,848],[225,848]);
// Buildings under the former KK elevated roadway stop short of both sidewalks.
// The deck itself has no ground-level collision across the carriageway.
export const kkAxis=z=>231.4-.278*(z-650);
const strip=(x1,x2,z1,z2,h,style)=>({h,style,p:[[kkAxis(z1)+x1,z1],[kkAxis(z1)+x2,z1],
 [kkAxis(z2)+x2,z2],[kkAxis(z2)+x1,z2]]});
export const eastContext=[
 strip(-10.5,10.5,550,639.25,5.4,'arcade'),strip(-10.5,10.5,664,750,5.4,'arcade'),
 strip(-10.5,10.5,778,844,5.4,'arcade'),
 strip(-8,26,430,486,43,1),strip(26,62,448,486,30,3),strip(49,80,487,529,32,0),
 strip(-9,30,846,881,34,2),strip(31,82,846,886,53,1),strip(51,79,803,845,24,3),
 ...[[530,560,45],[561,595,62],[597,619,32],[619,638,46],[638,652,28],[653,677,40],
  [677,693,25],[697,732,56],[734,771,31],[772,802,48]]
  .map(([a,b,h],i)=>strip(50.2+i%3,76+i%4*5,a,b,h,i%4)),
 ...[[520,576,62],[580,643,74],[645,681,47],[685,733,64],[737,792,58]]
  .map(([a,b,h],i)=>strip(95,145,a,b,h,(i+1)%4))
];
