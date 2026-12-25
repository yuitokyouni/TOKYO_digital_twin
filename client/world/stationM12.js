import {canvasTexture} from '../render/texture.js';
// M12, Marunouchi North, public station stair from the canopy-side plaza.
// Reference: https://www.ejrcf.or.jp/gallery/common/img/access/img_access02.jpg
// https://www.tokyometro.jp/station/toppdf/tokyo.pdf#page=3
// The source establishes the north-side connection, not measurements, steps or
// handedness: all geometry below (3.8m rise; 11.3m run; 3.12m shaft) is approximate.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';
const H=Math.PI/2,S=[-1,1],a=105,b=116.3,z=-143,w=3.12,top=.005,drop=3.8;
const bottom=top-drop;
export const m12Cut={axis:'x',x:b,z,width:w,length:b-a,sign:-1};
export const m12Flights=[
 {a:106.05,b:110.32,h:0,n:12,rise:drop/24},
 {a:111.52,b:115.66,h:drop/2,n:12,rise:drop/24}
];
// Smooth eye height follows the same rise and landings as the rendered treads.
export function m12Rise(x){
 for(const f of m12Flights){if(x<=f.a)return f.h;if(x<f.b)return f.h+(x-f.a)/(f.b-f.a)*f.n*f.rise}
 return drop
}
export function m12StreetY(x,Z){
 return x>=a&&x<=b&&Math.abs(Z-z)<=w/2?bottom+m12Rise(x):null
}
export function m12StreetBlocked(x,Z,r=.28){
 const d=Math.abs(Z-z);
 // A person cannot enter sideways at a flight or cross the closed back rail.
 // The open east edge and the center of the lower landing remain walkable.
 return (x>a-r&&x<b+r&&Math.abs(d-w/2)<.095+r)||
  (Math.abs(x-(a-.35))<.08+r&&d<w/2+r)
}
function sign(topText,sub,arrow){
 const c=document.createElement('canvas');c.width=896;c.height=176;const g=c.getContext('2d');
 g.fillStyle='#1f3037';g.fillRect(0,0,896,176);g.fillStyle='#ffd940';g.fillRect(8,8,147,160);
 g.textAlign='center';g.textBaseline='middle';g.font='bold 91px "Noto Sans CJK JP",sans-serif';g.fillStyle='#1f3037';g.fillText(arrow,81,91);
 g.fillStyle='#f8f8ee';g.font='bold 57px "Noto Sans CJK JP",sans-serif';g.fillText(topText,520,55,695);
 g.font='34px "Noto Sans CJK JP",sans-serif';g.fillText(sub,520,125,691);
 const map=canvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide})
}
// The shallow straight paving image was replaced by an excavated shaft:
// retaining walls reach the true lower landing; a short lit passage on the
// west end provides a view into B1 just before transferring to the B1 scene.
export function buildM12Street(scene,block){
 const {box,panel,beam,solid,finish}=facadeTools(scene,block,'M12 地上階段',0,0,0);
 const plain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const stone=0xb6b8b2,step=0xb6b8b9,tread=0x35474f,rail=0x94a4aa,frame=0x465760;
 function slab(A,B,y,c){box((A+B)/2,y-.115,z,B-A,.23,w-.035,c,plain)}
 slab(a,106.05,bottom,stone);slab(110.32,111.52,bottom+drop/2,stone);slab(115.66,b,top,stone);
 for(const f of m12Flights)for(let j=0;j<f.n;j++){
  const run=(f.b-f.a)/f.n,x=f.a+(j+.5)*run,y=bottom+f.h+(j+1)*f.rise;
  box(x,y-.2,z,run+.007,.4,w-.025,step,plain);
  box(x-run/2+.025,y+.005,z,.045,.01,w-.045,tread,plain);
 }
 // Terracotta-grey stone retaining walls with horizontal joints; a dark
 // solid plinth and metal rails are above grade and cannot be walked through.
 for(const s of S){
  let Z=z+s*(w/2+.095);
  box((a+b)/2,(bottom+top)/2,Z,b-a,drop,.19,0x979e9e,plain);
  for(let y=bottom+.48;y<top;y+=.65)box((a+b)/2,y,Z-s*.10,b-a,.012,.013,0x707a79,plain);
  box((a+b)/2,.33,Z,b-a,.65,.195,0x545f62);
  solid((a+b)/2,Z,b-a,.195);
  beam([a,.96,Z],[b,.96,Z],.06,rail);
  for(let x=a+.12;x<=b;x+=1.06)beam([x,.65,Z],[x,.96,Z],.045,rail);
  Z=z+s*(w/2-.10);
  for(const f of m12Flights)beam([f.a,bottom+f.h+.84,Z],[f.b,bottom+f.h+f.n*f.rise+.84,Z],.065,rail);
  for(const [A,B] of [[a,106.05],[110.32,111.52],[115.66,b]]){
   const y=bottom+m12Rise((A+B)/2)+.84;beam([A,y,Z],[B,y,Z],.065,rail)
  }
  for(let x=a+.12;x<b;x+=1.45){const y=bottom+m12Rise(x);beam([x,y+.15,Z],[x,y+.84,Z],.045,rail)}
 }
 // Back guard lies outside the cut, above its covered lower B1 portal.
 box(a-.35,.32,z,.16,.65,w+.36,0x545f62);solid(a-.35,z,.16,w+.36);
 beam([a-.35,.96,z-w/2-.18],[a-.35,.96,z+w/2+.18],.065,rail);
 for(const Z of [z-.9,z,z+.9])beam([a-.35,.65,Z],[a-.35,.96,Z],.044,rail);
 // Preview the exact adjoining B1 landing geometry below the intact plaza.
 // Unlike a blank end wall, this widened hall has an opening at the
 // southern side leading west (same B1Rects coordinates as stationNorthB1).
 const ht=3.34,cy=bottom+ht,wall=0xc0c3c2,light=0xfff7e1;
 const tile=(a,b,c,d)=>{
  box((a+b)/2,bottom-.1,(c+d)/2,b-a,.2,d-c,0xb9bab5,plain);
  for(let X=Math.ceil(a/.55)*.55;X<b;X+=.55)box(X,bottom+.001,(c+d)/2,.011,.002,d-c,0x959e9a,plain);
  for(let Z=Math.ceil(c/.55)*.55;Z<d;Z+=.55)box((a+b)/2,bottom+.001,Z,b-a,.002,.011,0x959e9a,plain);
  box((a+b)/2,cy+.16,(c+d)/2,b-a,.32,d-c,0xcaced0,plain)
 };
 function westEast(A,B,Z){
  box((A+B)/2,bottom+ht/2,Z,B-A,ht,.12,wall,plain);
  for(let y=bottom+.55;y<cy;y+=.55)box((A+B)/2,y,Z,B-A,.010,.132,0x9a9f9e,plain);
  box((A+B)/2,bottom+.08,Z,B-A,.16,.14,0x666c6a,plain)
 }
 function northSouth(X,C,D){
  box(X,bottom+ht/2,(C+D)/2,.12,ht,D-C,wall,plain);
  for(let y=bottom+.55;y<cy;y+=.55)box(X,y,(C+D)/2,.132,.010,D-C,0x9a9f9e,plain);
  box(X,bottom+.08,(C+D)/2,.14,.16,D-C,0x666c6a,plain)
 }
 tile(96,a,-146.5,-135.3);tile(80,96,-141.5,-135.3);
 westEast(96,a,-146.5);westEast(80,a,-135.3);westEast(80,96,-141.5);
 northSouth(96,-146.5,-141.5);northSouth(a,-146.5,z-w/2);northSouth(a,z+w/2,-135.3);
 northSouth(80,-141.5,-135.3);
 // Fill the above-ceiling space immediately west of the open flight.
 box(a-.16,cy+(top-cy)/2,z,.32,top-cy,w+.04,0xb5b9b8,plain);
 for(const X of [84.5,91.3,97.2,102.3])box(X,cy-.035,-138.5,3.3,.045,.24,light,plain);
 box(101,cy-.035,z,3.3,.045,.24,light,plain);
 box(101,bottom+.012,-140.7,.32,.022,5.0,0xe5b73b,plain);
 box(90.5,bottom+.012,-138.4,20,.022,.32,0xe5b73b,plain);
 box(99.2,bottom+2.72,z,.11,.58,2.72,0x243239,plain);
 panel(99.263,bottom+2.72,z,2.66,.53,H,0xffffff,sign('丸ノ内線・JR線','Metro / JR Lines','←'));
 // Sign faces both travel directions and remains readable from the top landing.
 for(const s of S)box(b+.05,1.35,z+s*(w/2+.12),.11,2.71,.11,frame);
 box(b+.05,2.45,z,.12,.64,w+.36,0x243239);
 panel(b+.115,2.45,z,w+.22,.57,H,0xffffff,sign('M12 東京メトロ','Tokyo Metro','↓'));
 panel(b-.015,2.45,z,w+.22,.57,-H,0xffffff,sign('M12 丸の内北口','Marunouchi North Exit','↑'));
 // The plaza base here is .005m, not a raised curb.
 box(b+.34,top+.008,z,.51,.016,w-.04,0xc2aa53,plain);
 for(let X=b+.15;X<b+.56;X+=.105)for(let Z=z-w/2+.12;Z<z+w/2;Z+=.105)
  box(X,top+.029,Z,.045,.025,.045,0xe4cb74,plain);
 finish()
}
