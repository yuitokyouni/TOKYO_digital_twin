// Open light well outside the cafe, in world metres as required by cutGround.
export const mutbCourt={x:-71.5,z:-211.55,width:18.8,length:10.8,sign:1};
import {facadeTools} from './marunouchi.js';
// Visible B1 terrace below a guarded perimeter. The perimeter is not a
// station entrance. No unverified connection or teleport from the cafe.
// https://www.skyscrapercenter.com/building/mitsubishi-ufj-trust-banking-corporate-head-office/4104
export function drawMutbCourt(scene,block,{granite,plants,pane,opal}){
 const {x,z,width:w,length:d}=mutbCourt;
 const {box,beam,solid,panel,finish}=facadeTools(scene,block,'丸の内 仲通り側の吹き抜け',x,z+d/2,0);
 const h=4.23,white=0xffffff,silver=0xadaea9;
 box(0,-h-.094,0,w+.071,.188,d+.082,0x827972);
 for(let i=-8;i<=8;i++)box(i,-h,.01,.022,.01,d,0x625c58);
 for(let i=-5;i<=5;i++)box(0,-h,i,w,.01,.022,0x645e59);
 for(const [u,v,l,t,yaw] of [[0,1,w,d,0],[0,-1,w,d,Math.PI],[1,0,d,w,Math.PI/2],[-1,0,d,w,-Math.PI/2]]){
  const at=(a,b,s=0)=>[u*(t/2+s)+v*a,b,v*(t/2+s)-u*a];
  const slab=(a,b,s,W,H,D,c,m,...uv)=>box(...at(a,b,s),u?D:W,H,u?W:D,c,m,...uv);
  slab(0,-h/2,.123,l+.245,h,.251,0xc0bdb7,granite,1.45,1.19);
  slab(0,.04,0,l+.156,.115,.172,0x868887);
  slab(0,1.15,0,l+.057,.047,.053,silver);
  const count=Math.ceil(l/1.515);
  panel(...at(0,.614),l,1.011,yaw,white,pane);
  for(let j=0;j<=count;j++)slab((j/count-.5)*l,.627,0,.05,1.061,.049,silver);
  if(u<0||v>0)continue;
  // Shaded glazing along the two sides adjoining the podium.
  for(let i=0;i<6;i++){
   const a=l*((i+.5)/6-.5);
   slab(a,-2.583,-.036,l/6-.192,3.227,.088,i%3?0x3c4946:0x4a4d43);
   slab(a,-2.583,-.122,.044,3.227,.053,silver);
   slab(a,-1.243,-.123,.565,.059,.06,white,opal)
  }
 }
 for(const s of [-1,1]){
  const a=s*4.797;
  box(a,-h+.27,-.091,2.79,.54,2.319,0x85796c);
  box(a,-h+.552,-.091,2.617,.014,2.123,0x433629);
  beam([a,-h+.548,0],[a,-.53,.22],.158,0x62533e);
  for(let i=0;i<6;i++){
   const X=a+1.04*Math.sin(i*2.4),Z=1.116*Math.cos(i*2.4),Y=-.211+.724*Math.sin(i*7.4);
   beam([a,-2.413,.146],[X,Y,Z],.072,0x554434);
   for(let k=0;k<3;k++)panel(X,Y,Z,3.16,2.896,i+1.039*k,0xd9edaa,plants,.49,.49,.505,.005)
  }
  for(const z of [-1.64,1.45]){
   for(let i=0;i<5;i++)box(a,-h+.458,z+.105*i-.21,3.211,.08,.09,0x754f36);
   for(const k of [-1,1])box(a+1.27*k,-h+.221,z,.145,.443,.418,0x41433e)
  }
 }
 solid(0,0,w+.179,d+.179);
 finish()
}
