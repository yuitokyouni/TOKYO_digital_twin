// D6 photo sequence: https://www.creia.jp/wp-content/uploads/2023/10/f61131c475219b976ab45b19d792bd05.pdf
// B1 is higher than the passage. Only the approach is open here.
import {paintCloud} from './gardenCloud.js';
import {d6,d6Cuts} from '../sim/rail.js';
export function drawD6({quad,box,panel,beam},ink,flat,floor,roof,h,height){
 const {z,end,half}=d6,[lo,hi]=d6Cuts,pi=Math.PI,H=pi/2,W=0xffffff;
 const door=-217.91,back=end-3.78,wood=ink(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,0,256,['#694936','#ae805a','#91684e','#6a5040']));
  for(let i=0;i<256;i++)r(i,0,1,256,i%7?'#38281a12':'#ffe6c91b');
  r(0,0,2,256,'#493b2d');r(2,0,2,256,'#ecd0ac61')
 });
 for(const [y,surface] of [[h,floor],[h+height,roof]]){
  quad([back,y,hi],[door,y,hi],[door,y,lo],[back,y,lo],W,surface,4,1.4)
 }
 for(const side of [-1,1]){
  const b=z+side*half;
  panel((door+back)/2,h+height/2,b,door-back,height,side>0?pi:0,W,wood,12);
  box((door+back)/2,h+.09,b-side*.028,door-back,.18,.066,0x483c32);
  box(door+.01,h+1.54,b,.22,3.08,.12,0x514536);
  box((door+end)/2,h+3.18,z+side*1.89,door-end,.09,.11,0xfff7d3,flat)
 }
 for(let x=door-1.6;x>end;x-=2.2)for(const k of [-1,1]){
  box(x,h+height-.04,z+k*.97,.24,.055,.22,0xfffcef,flat)
 }
 // Separate the official exit information from the tenant landmark.
 const label=ink(1024,128,(g,r,t)=>{
  r(0,0,1024,128,'#fffdf2');r(0,0,211,128,'#ffcf25');
  t('D6',105,67,94,186,'#171d1f');
  t('日本生命丸の内ガーデンタワー',615,43,55,762,'#192129');
  t('Nissay Marunouchi Garden Tower',615,97,33,762,'#192129')
 });
 box(door,h+2.98,z,.24,.60,5.16,0x333638);
 panel(door+.126,h+2.98,z,4.93,.54,H,W,label);
 const dest=ink(256,448,(g,r,t)=>{
  r(0,0,256,448,'#ffdc60');
  t('D6 ↑',128,73,80,216,'#262322');t('B1',128,173,68,162,'#262322');
  t('ガーデンタワー',128,255,30,231,'#262322');t('Garden Tower',128,304,25,231,'#262322');
  t('エスカレーター',128,383,28,218,'#262322')
 });
 panel(back+.02,h+height/2,z,half*2,height,H,W,wood,5);
 box(end-.09,h+height/2,z+1.51,.18,height,2.08,0x654c37,wood,1.12,height);
 panel(end+.01,h+1.48,z+1.48,.83,1.5,H,W,dest);
 // The logo is visible obliquely from the station side, ahead of the stairs.
 const logo=ink(512,360,paintCloud);
 logo.map.name='garden-salesforce';logo.alphaTest=.4;
 box(door-1.39,h+1.5,z+1.915,.22,3,1.27,0x493526);
 box(door-1.39,h+.12,z+1.915,.25,.24,1.27,0x9d9489);
 box(door-1.39,h+3.13,z+1.915,.22,.30,1.27,0x493526);
 panel(door-1.27,h+1.64,z+1.913,1.04,.73,H,W,logo);
 for(let k=0;k<13;k++){
  const y=h+.10+k*.148,x=end-.15-k*.29;
  box(x,y-.05,z-1.03,.295,.10,2.88,0x343639);
  box(x+.145,y,z-1.03,.024,.018,2.86,0xf5ce74,flat);
  box(x+.15,y-.084,z-1.03,.022,.14,2.86,0x1f2224);
 }
 for(const dz of [-2.39,-.91,.32]){
  const p=z+dz;
  const a=[end+.035,h+.91,p],b=[back,h+2.73,p];
  quad([end,h,p],[back,h+1.82,p],b,a,0x7d9091,flat);
  beam(a,b,.084,0x171b1f);
  beam([end,h+.79,p],[back,h+2.61,p],.035,0xe5f2e8)
 }
 box(end-.68,h+2.94,z-1.04,1.3,.23,2.88,0x40362d);
 box(end-.014,h+2.816,z-1.04,.12,.024,2.64,0xffefb1,flat)
}
