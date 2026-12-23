// The two staircases meet at one higher B1 landing. This is an interpretation
// of the publicly accessible passage, not an office floor or a surveyed plan.
import {forks,stairsRise as rise} from '../sim/access.js';
const {PI}=Math,H=PI/2,white=0xffffff,dark=0x313234;
export function buildingLink({box,panel,beam,block,horizontal,inked,direction,hang,paving,light,dots,tactile,wall}){
 const y=rise,z=-230;
 const stairSign=(n,back=false)=>direction(back?'千代田線　二重橋前駅':'三菱商事ビル・丸ビル',back?'Chiyoda Line  Nijubashimae':'Mitsubishi Corp. Bldg. / Marubiru',n,back?'↓':'↑');
 for(const {n,z:v} of forks){
  hang(3.21,v,-H,stairSign(n),3.57);
  horizontal(3.88,0,v,1.44,4.1,0xb6b8bb,paving,.26,.9);
  horizontal(3.95,3.12,v,1.54,4.1,0xd2d3d4,light,1,1,true);
  horizontal(2.48,.027,v,.62,.62,white,dots,2,2);
  horizontal(3.4,.018,v,1.84,.33,white,dots,6,1);
  horizontal(4.15,.025,v,.58,3.87,white,dots,2,12);
  for(let i=0;i<18;i++){
   const x=4.75+i*.3,h=(i+1)*.16;
   box(x,h-.107,v,.301,.214,4.1,0x797874,light);
   box(x-.125,h+.008,v,.047,.015,4.07,0xeee6c8,light);
   box(x,h+3.227,v,.302,.198,4.1,0xc8c8c8,light);
   if(i%6===3)box(x,h+3.01,v,.16,.075,3.64,0xfffffa,light)
  }
  horizontal(10.5,y,v,1,4.1,0xc8c8cb,paving,.2,.84);
  box(4.6,3.21,v,.09,.21,4.1,0xc8c8c8,light);
  horizontal(10.5,y+3.13,v,1,4.1,0xe5e2de,light,1,1,true);
  horizontal(10.58,y+.02,v,.56,3.6,white,dots,2,12);
  for(const k of [-1,1]){
   const side=v+k*2.05;
   panel(7.13,2.99,side,7.77,6.03,k>0?PI:0,white,wall,1.66,2);
   const rz=side-k*.139;
   beam([3.79,1,rz],[4.58,1,rz],.066,0xe5e2d8);
   beam([4.58,1,rz],[10,y+1,rz],.066,0xe5e2d8);
   beam([10,y+1,rz],[10.9,y+1,rz],.066,0xe5e2d8)
  }
  hang(11.24,v,H,stairSign(n,true),3.52,y+2.62)
 }
 horizontal(14.5,y,z,7,14.1,white,paving,1.4,2.82);
 horizontal(14.5,y+3.13,z,7,14.1,0xe8e7e5,light,1,1,true);
 panel(11,y+1.56,z,5.9,3.13,H,white,wall,1.23,1);
 for(const s of [-1,1]){
  panel(14.5,y+1.56,z+s*7.05,7,3.13,s>0?PI:0,white,wall,1.45,1);
  panel(18,y+1.56,z+s*4.85,4.4,3.13,-H,white,wall,1,1);
  box(14,y+3.09,z+4.9*s,5.46,.08,.24,white,light);
  horizontal(12.81,y+.016,z+s*2.56,.31,5.1,white,tactile,1,16);
  horizontal(11.78,y+.015,z+s*5,2.44,.32,white,dots,8,1);
  panel(17.964,y+1.75,z+s*4.85,3.62,.59,-H,white,direction('丸ビル　地下連絡通路','To Marubiru via Mitsubishi','',s>0?'←':'→'))
 }
 // Fine stone joints, back-lit translucent wall panels and shadow at the skirting.
 const ash=inked(768,512,(g,r)=>{
  const t=g.createLinearGradient(0,0,0,512);
  ['#826f60','#eee5d8','#d5cec4','#c2b8ab','#827769'].forEach((c,i)=>t.addColorStop(i/4,c));
  r(0,0,768,512,t);
  for(let i=0;i<4;i++)r(192*i,0,1.63,512,'#645f58');
  for(let i=0;i<3;i++)r(0,170*i,768,1.3,'#776e63');
  for(let i=0;i<6400;i++)r((i*217.29)%768,(i*411.52)%512,2.2,1,'#57504915')
 });
 const tiles=inked(768,768,(g,r)=>{
  r(0,0,768,768,'#7c7772');
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   const c=174+(a*3+b*17+a*b)%12;
   r(a*96+1,b*96+1,95,95,'rgb('+c+','+(c-3)+','+(c-9)+')')
  }
  const t=g.createLinearGradient(0,0,0,768);
  for(let i=0;i<=8;i++)t.addColorStop(i/8,i%4===1?'#fffdf63e':'#ffffff00');
  r(0,0,768,768,t)
 });
 // Illustrated shelves, without taking texture data from photographs.
 function storefront(kind){
  return inked(1200,540,(g,r,t)=>{
   const law=kind===0,food=kind===1;
   r(0,0,1200,540,law?'#dfedf3':food?'#46352a':'#372a25');
   for(let i=0;i<6;i++){
    let a=200*i;r(a+10,111,179,386,law?'#bbcacb':'#765137');
    for(let j=0;j<4;j++){
     const v=162+j*74;
     r(a+12,v+44,177,11,law?'#e9e7dd':'#39261b');
     r(a+11,v-11,177,5,law?'#f0ffff':'#ffe2a5');
     for(let k=0;k<8;k++){
      const h=13+(j*31+i*8+k*7)%29;
      const color=(law?['#2980b5','#c5502d','#457868','#ffefbf','#e0a348']:['#a9854d','#daaf69','#5c402b','#373127'])[(j+k*i+k)% (law?5:4)];
      r(a+18+21*k,v+43-h,17,h,color);
      r(a+18+21*k,v+44-h*.67,17,5,'#faf6d475')
     }
    }
    r(a,88,6,448,'#201d1c');r(a+7,100,185,406,'#a1bec832');
    r(a+17,95,24,400,'#ffffff18')
   }
   r(0,0,1200,99,law?'#0077c4':food?'#2c2b27':'#5b3421');
   if(law){r(0,8,1200,10,'#fff');r(0,82,1200,11,'#fff');r(0,85,1200,5,'#c13837')}
   t(['L A W S O N','OYSTER BAR   JACKPOT','M A R U C H I K A'][kind],600,49,53,990,'#fffef4','center');
   r(0,500,1200,40,'#302a25')
  })
 }
 const displays=[0,1,2].map(storefront);
 const nameplate=inked(1024,170,(g,r,t)=>{
  r(0,0,1024,170,'#484340');t('三 菱 商 事 ビ ル',510,53,67,920,'#fffefb','center');
  t('MITSUBISHI CORPORATION BUILDING',510,127,34,921,'#ece3cf','center')
 });
 function interiorWall(a,b,side,d,shop=-1){
  const len=b-a,c=(a+b)/2,sz=z+side*d,angle=side>0?PI:0;
  panel(c,y+1.56,sz,len,3.13,angle,white,ash,len/4.46,1);
  box(c,y+.103,sz-side*.047,len,.204,.1,0x403d3c,light);
  box(c,y+3.02,sz-side*.06,len,.22,.12,0x524d49,light);
  if(shop>=0){
   panel(c,y+1.56,sz-side*.127,len-.27,2.98,angle,white,displays[shop]);
   for(const k of [-1,1])box(c+k*(len/2-.077),y+1.56,sz-side*.081,.16,3.12,.28,0x403934)
  }
 }
 function passage(a,b,w,tint){
  const len=b-a,x=(a+b)/2;
  horizontal(x,y,z,len,w,tint,tiles,len/4.8,w/4.8);
  horizontal(x,y+3.13,z,len,w,0xe4e0d8,light,1,1,true);
  for(const s of [-1,1]){
   box(x,y+3.081,z+s*(w/2-.12),len,.069,.18,0xfff3cd,light);
   box(x,y+.015,z+s*(w/2-.38),len,.017,.275,0x6a625e,light);
   box(x,y+3.101,z+s*.96,len,.029,.037,0x5e5953,light)
  }
  for(let j=a+1;j<b;j+=2.77){
   box(j,y+3.05,z,.25,.057,.24,0x6a5f51,light);
   box(j,y+3.01,z,.18,.03,.18,0xfffbee,light)
  }
 }
 passage(18,106,5.3,white);passage(106,132,5.3,0xcfd1d5);passage(132,175,12,0xffead3);
 for(const s of [-1,1]){
  interiorWall(18,21,s,2.65);interiorWall(21,30,s,2.65,s>0?0:-1);
  interiorWall(30,95,s,2.65);interiorWall(95,105,s,2.65,s<0?1:-1);
  interiorWall(105,132,s,2.65);
  for(let i=0;i<5;i++)interiorWall(132+i*8.6,140.6+i*8.6,s,6,i%2?2:-1);
  for(let x=36;x<92;x+=14){
   const v=z+s*2.5;
   box(x,y+1.365,v,2.23,2.73,.26,0x554f49);block(x,v,2.23,.26);
   for(const k of [-1,1]){
    box(x+.534*k,y+1.33,v-s*.141,1.035,2.61,.035,0x766c62);
    box(x+.115*k,y+1.123,v-s*.18,.037,.76,.088,0xc9c3b8)
   }
  }
  panel(132,y+1.56,z+s*4.325,3.35,3.13,H,white,ash);
  for(const x of [135,147,159,171]){
   const v=z+s*3.33;
   box(x,y+1.57,v,.76,3.14,.76,0x856d5b);block(x,v,.76,.76);
   box(x,y+2.92,v,.95,.48,.95,0x674333);
   box(x,y+2.61,v,.92,.12,.92,0xffda98,light)
  }
 }
 for(const x of [18,105.5,132.2]){
  for(const s of [-1,1]){
   const v=z+s*1.98;
   box(x,y+1.44,v,.16,2.88,1.29,0x566063);
   box(x,y+1.43,v,.18,2.69,1.16,0x89a0a5);
   box(x,y+1.01,v,.24,.065,1.2,0xd6dcda);
   block(x,v,.24,1.29)
  }
  box(x,y+2.77,z,.23,.704,5.32,dark);
  panel(x-.121,y+2.77,z,4.22,.644,-H,white,x===18?nameplate:direction('丸ビル　地下連絡通路','Marubiru','B1'));
  panel(x+.121,y+2.77,z,4.22,.644,H,white,direction('二重橋前駅','Nijubashimae Station','C10','↑',true))
 }
 hang(58,z,-H,direction('丸ビル','Marubiru','B1'),3.51,y+2.59);
 panel(58.085,y+2.59,z,3.51,.56,H,white,direction('二重橋前駅','Nijubashimae','C10','↑',true));
 panel(175,y+1.56,z,12,3.13,-H,white,ash,2.8,1);
 hang(169.95,z,-H,direction('丸キューブ　東京駅側','Marucube / Tokyo Sta.','1F','↗'),3.75,y+2.64);
 for(let i=0;i<16;i++){
  box(170+i*.29,y+.075+i*.154,z,.3,.155,3.36,0x554e46);
  box(169.88+i*.29,y+.154+i*.154,z,.064,.014,3.35,0xe5ddd2)
 }
 for(const s of [-1,1]){
  const v=z+s*1.7;
  beam([169.71,y+.96,v],[174.47,y+3.45,v],.101,0x38302b);
  box(172.36,y+1.45,v,.1,2.87,.11,0x524d48);
 }
 block(172.5,z,5,3.62);
 horizontal(169.23,y+.017,z,.47,3.35,white,dots,2,11)
}
