// Public 1F guide and the operator's 1F atrium/terrace plan:
// https://marunouchi.jp-kitte.jp/shop/floor/floor-1f.jsp
// https://www.tokyocity-i.jp/wp-content/uploads/2024/10/fcfda07dc6f44b913c92e5cd4f88a885.pdf
// The station-facing diagonal (01..07) is mapped from the plan: south to
// north, towards the JR entrance. Allocation to the retained window bays is
// approximate. In particular a window does NOT imply a street-facing door.
import {surface} from './marunouchi.js';
export const kitteShops=[
 {n:1,name:'サザコーヒー',en:'SAZA COFFEE',kind:'coffee',end:.13},
 {n:2,name:'豊岡鞄',en:'TOYOOKA',kind:'bags',end:.24},
 {n:3,name:'DELSEY PARIS',en:'',kind:'luggage',end:.34},
 {n:4,name:'DIFFERENCE',en:'',kind:'tailor',end:.45},
 {n:5,name:'SHOLAYERED',en:'',kind:'scent',end:.57},
 {n:6,name:'+S Spiral Market',en:'',kind:'gifts',end:.84},
 {n:7,name:'Floral Design Kate Rose',en:'',kind:'flowers',end:1},
 {n:8,name:'BURDIGALA STAND',en:'',kind:'bakery'},
 {n:9,name:'Beer&Spice',en:'',kind:'restaurant'},
 {n:10,name:'スターバックス',en:'STARBUCKS',kind:'coffee'},
 {n:11,name:'治一郎',en:'',kind:'bakery'},
 {n:12,name:'千疋屋総本店',en:'フルーツパーラー',kind:'restaurant'},
 {n:13,name:'タリーズコーヒー＆TEA',en:"TULLY'S COFFEE & TEA",kind:'coffee'}
];
export function diagonalShop(s){
 return kitteShops.find(v=>v.end!==undefined&&s<=v.end)||kitteShops[6]
}
function bag(g,x,y,w,h,c,backpack=false){
 g.fillStyle=c;
 g.beginPath();g.roundRect(x,y,w,h,backpack?Math.min(12,w/2):3);g.fill();
 g.strokeStyle=c;g.lineWidth=3.7;g.beginPath();g.arc(x+w/2,y+2,w*.27,Math.PI,2*Math.PI);g.stroke();
 g.fillStyle='#ffffff39';g.fillRect(x+3,y+4,w-6,2);
 g.fillStyle='#201f1d50';g.fillRect(x+5,y+h*.38,w-10,2);
 if(backpack){g.fillStyle='#ffffff24';g.fillRect(x+6,y+h*.57,w-12,h*.29)}
}
// Recollection of the objects visible THROUGH the preserved windows,
// not a replica of an unverified logo/sign or invented outside entrance.
// 02's light shelves and bags confirmed in the retailer's 2026 photographs:
// https://toyooka-kaban.jp/shop/marunouchi/
export function shopWindow(shop,variant=0){
 return surface('kitte-diagonal-'+shop.n+'-'+variant,768,768,(g,w,h,r,R)=>{
  for(let i=0;i<variant;i++)R();
  const bg=g.createLinearGradient(0,0,0,h);
  ['#4e5556','#dddcd5','#aaa9a2','#4b4d49'].forEach((c,i)=>bg.addColorStop(i/3,c));
  r(0,0,w,h,bg);
  const tint=['#443b31','#132832','#b77b3c','#753c36','#81827a','#553e2f'];
  for(let j=0;j<3;j++){
   const y=249+j*91;
   r(25,y+4,w-50,73,'#bbbbb3');r(25,y+53,w-50,9,'#eae6db');
   r(25,y+62,w-50,5,'#8e8d83');
   for(let k=0;k<8;k++){
    if((j+k+variant)%7===0)continue;
    const x=47+k*90+10*R(),backpack=(k+j+variant)%4===0;
    const ww=(backpack?41:43)+24*R(),hh=(backpack?52:25)+19*R();
    bag(g,x,y+53-hh,ww,hh,tint[(k+j+variant)%6],backpack);
   }
  }
  // Temper display detail behind reflected summer daylight. No readable brand
  // mark was confirmed on this street face; fixed mullions are retained.
  const glare=g.createLinearGradient(0,0,w,h);
  glare.addColorStop(0,'#30526568');glare.addColorStop(.42,'#6d899b70');glare.addColorStop(1,'#37566b48');
  r(0,0,w,h,glare);r(0,0,w,166,'#243c4a39');
  for(let i=0;i<21;i++)r(i*38,93+R()*154,5+R()*30,210,'#e0e6df18');
  for(let i=0;i<=4;i++){r(i*w/4-4,0,8,h,'#151f24');r(i*w/4+4,0,2,h,'#88928f')}
  for(const y of [0,173,759])r(0,y,w,6,'#18252a');
 })
}
