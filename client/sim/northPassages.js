// Coordinates share the station grid. These outlines approximate public circulation,
// not lease lines. The station floor datum differs from the local OAZO room datum.
const {PI,min,max}=Math;
const ramp=(v,a,b)=>min(1,max(0,(v-a)/(b-a)));
export const jaOutline=[
 [-211,-575.55],[-211,-616],[-216,-616],[-216,-656.4],
 [-222,-656.4],[-222.8,-656.4],[-227,-656.4],[-227,-743],[-246.2,-743],[-246.2,-740.2],
 [-250.8,-740.2],[-250.8,-742],[-324,-742],[-324,-726],
 [-331,-726],[-331,-718],[-316,-718],[-316,-733],
 [-250.8,-733],[-250.8,-735],[-246.2,-735],[-246.2,-735.4],
 [-233,-735.4],[-233,-650],[-222,-650],[-222,-610],[-220.2,-610],[-220.2,-575.55]
];
export const c2Cut=(z,v,u)=>z===-575.55&&v===z&&u===-232.8;
export const c6Cut=(x,u,z)=>x===-232.8&&x===u&&z===-575.55;
export const jaFloor=(x,z)=>-4.028+.30*ramp(x,-222,-222.8)+3*ramp(x,-246.2,-250.8);
export const jaPath=[[-213.35,-566.7],[-213.35,-579],[-214.3,-603],[-218.5,-613],[-218.5,-653],
 [-222,-653],[-222.8,-653],[-229,-653],[-229,-736.35],[-246.2,-736.35],[-250.8,-736.35],
 [-320,-736.35],[-320,-722],[-325.9,-722]];
export const jaName=(x,z)=>x< -316&&z> -733?'JAビル B1　入口・1階方面（推定）':
 x< -250.8?'大手町カンファレンスセンター B1　店舗通路（推定）':
 x< -246.2?'C2b　経団連会館への上り':z< -656?'大手町駅　C2b・C2c 連絡通路':
 '大手町駅　千代田線・C2 出口方面';
export const oazoDoorway={west:114.84,east:124.57,north:-376.79,south:-251,edge:-250.5};
// Replace only the blind tip in the original T09 triangulation. The new strip
// uses the two surviving jambs and the same cut on the map, wall and floor.
export const oazoTip=([x,z])=>x>=114.77&&x<=124.74&&z>=-374.32&&z<=-362;
export const oazoJamb=(x,z)=>x===oazoDoorway.west&&z===oazoDoorway.north;
export const oazoFloor=z=>-4.7683-2.6917*ramp(z,-365.6,-370.3);
export const oazoPath=[[118,-250.5],[118,-264],[116.5,-282],[116.5,-365.6],[116.5,-370.3],[116.5,-382],[117,-390.9]];
export const oazoName=z=>z< -370.3?'大手町駅 T09　丸の内オアゾ連絡口':
 z< -365.6?'丸の内オアゾ　大手町駅への下り':'丸の内オアゾ B1　大手町駅連絡通路（推定）';
export const northViews={
 oazoArcade:['tokyoOte',118,-257.3,.17,-.018],oazoMetro:['tokyoOte',117.3,-356.4,.19,-.07],
 oazoReturn:['tokyoOte',116.48,-375.7,PI-.21,.18],
 oteC2North:['tokyoOte',-214,-575,-.13],oteC2Turn:['tokyoOte',-219,-649,-1.02],
 oteC2Passage:['tokyoOte',-229,-663,-.048],oteC2Rise:['tokyoOte',-237,-737.4,-PI/2,.12],
 oteConference:['tokyoOte',-258,-737.1,-PI/2,-.034],oteJA:['tokyoOte',-319.56,-727.52,-2.48]
};
