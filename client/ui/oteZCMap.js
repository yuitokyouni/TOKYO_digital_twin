import {zcOutline,zcTactile} from '../world/oteZC.js';
// Local metres only. Neither end is a portal to the station concourse.
export function zcMap(c,x,z,{line,text,dot,marker,ink,muted,paper,water,gold,localYaw}){
 const scale=16.5,xy=(a,b)=>[367+a*scale,342+b*scale];
 text('大手町駅　改札内のりかえ',30,48,32,paper,'left');
 text('部分再現',714,48,24,gold,'right');
 line('#406170',2,[30,90],[720,90]);
 c.beginPath();
 for(const p of zcOutline)c.lineTo(...xy(...p));
 c.closePath();c.fillStyle='#385665';c.fill();c.strokeStyle='#7c9eac';c.lineWidth=3;c.stroke();
 // Treads span the stairs. The narrower parallel strips are escalators.
 function treads(a,b,w,h,across){
  const [u,v]=xy(a,b);
  for(let s=.18;s<(across?w:h);s+=.42){
   const X=u+(across?s*scale:0),Y=v+(across?0:s*scale);
   line(muted,2,[X,Y],[X+(across?0:w*scale),Y+(across?h*scale:0)])
  }
 }
 treads(4,-.64,12,3.49,true);
 treads(-17.4,8,2.8,10,false);
 const belt=(p,q)=>line('#80c7c0',8,p,q);
 belt(xy(4,-1.75),xy(16,-1.75));
 for(const a of [-18.2,-13.8])belt(xy(a,8),xy(a,18));
 for(const [a,b,u,v] of zcTactile)line(gold,5,xy(a,b),xy(u,v));
 for(const [a,r] of [[-2.11,.09],[-8,.56]])dot(...xy(a,0),ink,Math.max(3,r*scale));
 function landing(id,name,u,v,color){
  dot(u,v,color,30);dot(u,v,ink,23);
  text(id,u,v,19,paper);text(name,u+44,v,27,paper,'left')
 }
 line('#bba2f2',3,[656,213],xy(18,-2.85));
 landing('Z08','半蔵門線側',515,180,'#bba2f2');
 line(water,3,xy(-13,20),[213,672]);
 landing('C11','千代田線側',245,672,water);
 text('乗換通路',185,230,25,muted);
 line(muted,2,[185,256],xy(-11,-3.4));
 marker(...xy(x,z),localYaw,.9);
 for(let i=0;i<6;i++)line(muted,2,[42+7*i,789],[42+7*i,812]);
 text('階段',92,801,22,paper,'left');
 belt([176,801],[212,801]);text('エスカレーター',229,801,22,paper,'left');
 line(gold,5,[420,801],[451,801]);text('点字ブロック',465,801,21,paper,'left');
 text('約 5 m',656,780,19,muted);
 line(muted,2,[615,801],[615,810],[615+5*scale,810],[615+5*scale,801]);
 line('#406170',2,[30,856],[720,856]);
 text('歩けるのは両側の踊り場までです。ホームと改札は未接続です。',30,903,21,muted,'left')
}
