// Local metres, +x east / +z south. Fit to walking accounts, NOT surveyed
// positions. Keep these planes and the stair endpoints common to 3D and map.
export const hib={forum:336,park:380,turn:450,elbow:11,h08:476,c09:526};
// Both ends of the public B1 passage are on the passenger's left when
// facing the respective gates. The bypass changes sides at the stairs.
export const y18={west:338,office:78,central:252,jr:284,east:341.5,lane:332,lower:347};
export const hibBounds=[
 [-3.25,3.25,330,465],[-10,10,330,342],[-7,-3.25,374,386],
 [10,19.6,330,334],[19.6,127,330,335],[69,86,335,345],
 [127,146,331,346],[155,195,331,346],[146,155,331,335],[146,155,338,346],
 [195,199.64,337.3,342.7],[199.64,226,333,348],[226,284,344.5,349.5],
 [252,261,338.5,344.5],[284,302,338.5,351],
 [3.25,13.25,448,452],[8.75,13.25,452,480],[5,8.75,472,480],
 [-2.25,2.25,465,489],[-6.5,3.25,489,501],[-6.5,-.5,501,526]
];
export const inHibiya=(x,z)=>hibBounds.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b);
export const flights=[
 // axis, start, run in .32 m treads, base, direction of height change, centre, width
 {axis:'x',start:4.2,n:7,y:0,s:1,at:450,w:4},
 {axis:'z',start:465,n:20,y:1.12,s:-1,at:11,w:4.5},
 {axis:'z',start:465,n:14,y:0,s:-1,at:0,w:4.5},
 {axis:'z',start:484.48,n:14,y:-2.24,s:1,at:0,w:4.5},
 {axis:'x',start:195,n:16,step:.29,y:0,s:-1,at:340,w:5.4}
];
const height=(f,u)=>f.y+f.s*.16*Math.min(f.n,Math.max(0,(u-f.start)/(f.step??.32)));
export function hibFloor(x,z){
 if(z<448)return x>155?height(flights[4],x):0;
 if(z<=452)return height(flights[0],x);
 if(x>=5)return height(flights[1],z);
 return z<484.48?height(flights[2],z):height(flights[3],z)
}
export const hibB2=-1;
export const hibLevel=(x,z)=>z>=448&&hibFloor(x,z)<hibB2?'B2':'B1';
export function hibName(x,z){
 const deck=hibLevel(x,z);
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
 if(z>=448)return z>=501?'千代田線　日比谷交差点方面改札 B1':'千代田線 連絡通路　'+deck;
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
