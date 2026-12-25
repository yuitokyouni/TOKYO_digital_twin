// Local metres, +x east / +z south. Fit to walking accounts, NOT surveyed
// positions. Keep these planes and the stair endpoints common to 3D and map.
export const hib={forum:336,park:380,turn:450,elbow:11,h08:476,c09:517};
// Both ends of the public B1 passage are on the passenger's left when
// facing the respective gates. The bypass changes sides at the stairs.
export const y18={west:338,office:78,central:252,jr:284,east:341.5,lane:332,lower:347};
// Local, rectified branches. Stop short of any unsurveyed surface tie.
// B1/B2 here are exit numbers on the Toei concourse, not levels.
export const hibSpurs=[
 {id:'B2',level:1,points:[[0,366],[5.5,366],[5.5,375]],label:'出口 B2',dir:'e'},
 {id:'B1',level:1,points:[[0,418.8],[14.5,418.8]],label:'出口 B1',dir:'e'},
 {id:'A8',level:1,points:[[11,450],[11,440.8]],label:'A8 方面',dir:'n'},
 {id:'A7',level:1,points:[[11,456.5],[18.7,456.5]],label:'A7 方面',dir:'e'},
 {id:'A6',level:2,points:[[11,476],[22,476],[22,470.6]],label:'A6 地上行EV',dir:'e'},
 {id:'A10',level:1,points:[[-3.5,496],[-14.6,496]],label:'A10 方面',dir:'w'}
];
export const hibBounds=[
 [-3.25,3.25,330,465],[-10,10,330,342],[-7,-3.25,374,386],
 [10,19.6,330,334],[19.6,127,330,335],[69,86,335,345],
 [127,146,331,346],[155,195,331,346],[146,155,331,335],[146,155,338,346],
 [195,199.64,337.3,342.7],[199.64,226,333,348],[226,284,344.5,349.5],
 [252,261,338.5,344.5],[284,302,338.5,351],
 [3.25,13.25,448,452],[8.75,13.25,452,480],[5,8.75,472,480],
 [-2.25,2.25,465,489],[-6.5,3.25,489,501],[-6.5,-.5,501,526],
 [3.25,6.4,364.4,367.6],[4.6,6.4,367.6,375.8],
 [3.25,15.3,417.385,420.215],
 [9.5,12.5,440,448],[13.25,19.45,455,458],
 [13.25,24,474,478],[20,24,469.8,474],[-15.4,-6.5,494,498]
];
export const inHibiya=(x,z)=>hibBounds.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b);
export const flights=[
 // axis, start, run in .32 m treads, base, direction of height change, centre, width
 {axis:'x',start:4.2,n:8,step:2.24/8,rise:1.11/8,y:0,s:1,at:450,w:4},
 // The first three z flights cross the map's B1/B2 threshold. The upper
 // half of the H08 descent (below) ends at a 1.50 m level landing.
 {axis:'z',start:468.2,n:10,y:-.49,s:-1,at:11,w:4.5},
 {axis:'z',start:465,n:11,step:1.76/11,rise:1.91/11,y:0,s:-1,at:0,w:4.5},
 {axis:'z',start:487.2,n:9,step:1.76/9,rise:1.62/9,y:-2.02,s:1,at:0,w:4.5},
 {axis:'x',start:195,n:16,step:.29,y:0,s:-1,at:340,w:5.4},
 {axis:'z',start:463.5,n:10,y:1.11,s:-1,at:11,w:4.5},
 // PLATEAU 2023 stair envelopes (rooms 136 and 89). Widths, rises and
 // intermediate flats follow the source, placement and tread counts are estimates.
 {axis:'x',start:4.5,n:17,step:4.66/17,rise:2.79/17,y:0,s:1,at:418.8,w:2.83},
 {axis:'x',start:10.66,n:12,step:3.23/12,rise:1.94/12,y:2.79,s:1,at:418.8,w:2.83},
 {axis:'z',start:367.6,n:11,step:2.87/11,rise:1.8/11,y:0,s:1,at:5.5,w:1.8},
 {axis:'z',start:371.47,n:12,step:3.02/12,rise:1.99/12,y:1.8,s:1,at:5.5,w:1.8},
 // C09 landing heights use relative floor differences. The 22cm slab
 // offsets at either end are distributed over the terminal flights.
 {axis:'z',start:467.72,n:9,step:1.76/9,rise:1.55/9,y:-1.91,s:-1,at:0,w:4.5},
 {axis:'z',start:484.48,n:9,step:1.76/9,rise:1.44/9,y:-3.46,s:1,at:0,w:4.5}
];
const height=(f,u)=>f.y+f.s*(f.rise??.16)*Math.min(f.n,Math.max(0,(u-f.start)/(f.step??.32)));
export function hibFloor(x,z){
 if(x>3.25&&z>=364.4&&z<=375.8)return height(z<371.47?flights[8]:flights[9],z);
 if(x>3.25&&z>=417.385&&z<=420.215)return height(x<10.66?flights[6]:flights[7],x);
 if(x>=9.5&&z>=440&&z<448)return 1.11;
 if(z<448)return x>155?height(flights[4],x):0;
 if(z<=452)return height(flights[0],x);
 if(x>13.25&&z>=469.8)return height(flights[1],hib.h08);
 if(x>=5)return height(z<468.2?flights[5]:flights[1],z);
 return height(flights[z<467.72?2:z<484.48?10:z<487.2?11:3],z)
}
export const hibB2=-1;
export const hibLevel=(x,z)=>z>=448&&hibFloor(x,z)<hibB2?'B2':'B1';
export function hibName(x,z){
 const deck=hibLevel(x,z);
 if(x>3.25&&z>=364.4&&z<=375.8)return '三田線　出口 B2 連絡階段';
 if(x>3.25&&z>=417.385&&z<=420.215)return '三田線　出口 B1 連絡階段';
 if(x>=9.5&&z>=440&&z<448)return '日比谷駅　A8 方面 B1';
 if(x>13.25&&z>=455&&z<=458)return '日比谷駅　A7 方面 B1';
 if(x>13.25&&z>=469.8&&z<=478)return '日比谷駅　A6 地上行エレベーター前 B2';
 if(x< -6.5&&z>=494&&z<=498)return '千代田線　A10 方面 B1';
 if(x>3.25&&z<=351){
  if(x>=y18.jr)return '有楽町線　JR有楽町駅方面改札 B1';
  if(x>=y18.central&&x<=261)return '有楽町線　中央改札 B1';
  if(x>214)return '有楽町駅　JR有楽町駅方面 B1';
  if(x>=175)return '有楽町駅　連絡階段 B1';
  if(x>=69&&x<86)return '有楽町線　エレベーター専用改札 B1';
  if(x>10||z<334)return '有楽町駅　改札外通路 B1'
 }
 if(z>=448&&z<=452&&x<=3.25)return '日比谷線・千代田線　分岐 B1';
 if(z>=448&&x>3.25)return z>=472?'日比谷線　日比谷公園方面改札 B2':'日比谷線 連絡通路　'+deck;
 if(z>=448)return z>=521?'千代田線　改札前通路 B1':z>=501?'千代田線　日比谷交差点方面改札 B1':'千代田線 連絡通路　'+deck;
 if(z>=386)return '日比谷線・千代田線方面　B1';
 if(z>=374)return '三田線　日比谷公園方面改札 B1';
 if(z>342)return '日比谷駅　改札外通路 B1';
 if(z>=330){
  if(x<-2.1)return '三田線　東京国際フォーラム方面改札 B1';
  if(x>2.1)return '有楽町線　日比谷方面改札 B1';
  return '日比谷・有楽町　乗換通路 B1'
 }
 return '日比谷駅　三田線方面 B1'
}
