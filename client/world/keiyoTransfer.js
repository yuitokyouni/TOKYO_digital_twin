// Paid route. JR 1F and Keiyo B2 plans and photo sequence in
// scripts/audit/keiyo-transfer.md. Model distances and levels are estimates.
import {transferDoor,depth,run} from './keiyoLayout.js';
const {PI,abs}=Math,H=PI/2;
export const southEnd={x:137.9822485207101,z:279.12};
const {x:X,z:end}=southEnd;
export const descents=[21,254],walkways=[49,112,175];
export const walkLength=53;
const length=walkLength,width=4.8;
const banks=[...descents.map(a=>[a,a+run,true]),...walkways.map(a=>[a,a+length,false])];
const lanes=[{offset:0,speed:1},{offset:-1.84,speed:-1},{offset:1.84,speed:1}];
const railOffsets=[-2.76,-.92,.92];
export const connection={x:X,z:end,yaw:PI,width:4.95,to:'keiyoGate',transfer:true,
 arrive:[transferDoor.x,transferDoor.z+.82,PI],label:'京葉線のりば　B2'};
export function transferContains(x,z){
 return x>=53&&x<150&&z<=-9&&z>=-27||
  z>=-9&&z<=end+1&&abs(x-X)<=(z<end-6?width:transferDoor.half)
}
export function transferFloor(x,z){
 if(abs(x-X)>width)return 0;
 return -descents.reduce((h,a)=>h+depth*Math.min(1,Math.max(0,(z-a)/run)),0)
}
export function transferBelt(x,z){
 const bank=banks.find(([a,b])=>z>=a&&z<b);
 if(!bank)return null;
 const lane=lanes.find(l=>(!bank[2]||l.offset<=0)&&abs(x-X-l.offset)<.84);
 return lane?[0,lane.speed*(bank[2]?.61:.86)]:null
}
export function routeName(x,z){
 if(x<14&&z>=-4)return '東京駅　丸の内南口（改札内）';
 if(z< -9||x<X-width)return '東京駅　南通路（改札内）';
 if(z<descents[0]+run/2)return '京葉ストリート　1F';
 if(z>descents[1]+run/2)return '京葉線のりば　B2';
 const i=walkways.findIndex(a=>z>=a&&z<a+length);
 return i<0?'京葉線連絡通路　B1':'京葉線連絡通路　動く歩道 '+(i+1)+'/3'
}

// Reuse the marble, floor, ceiling, paving and signs of the adjoining passage.
export function transferHall(scene,{box,block,quad,beam,side,ink,board,wall,post,hang,
 horizontal,shell,lamp,tactile,pad,floor,ceiling,greyTile,lit,white,black,steel}){
 const red=0xc92139,way='#cc173b',up=board('在来線のりかえ　南通路','JR Lines   /   South Passage','↑',false,'#288651');
 const onward=board('京葉線　武蔵野線','Keiyō Line   /   Musashino Line','↑',false,way);
 const mai=board('京葉線　舞浜・蘇我方面','Keiyō Line   for Maihama & Soga','↑',false,way);
 const down=board('京葉線のりば　武蔵野線','Keiyō Line   /   Musashino Line','↘',false,way);
 const right=board('京葉線　1〜4番線','Keiyō Line   Tracks 1–4','→',false,way);
 const turn=board('京葉線　舞浜方面','Keiyō Line   for Maihama','→',false,way);
 const west=board('丸の内南口・中央通路','Marunouchi South / Central Passage','↑',true);
 const T=transferDoor.half;
 shell(87,151,-27,-9);
 wall(87,-27,151,-27);wall(87,-9,X-width,-9);wall(X+width,-9,151,-9);wall(151,-27,151,-9);
 for(let x=84.44;x<150;x+=2.78)for(let z=-11;z> -27;z-=3.35)lamp(x,z);
 for(let x=83.4;x<149;x+=6.74)box(x,3.464,-18,.26,.245,17.99,0xb6b6b1);
 for(let x=89;x<134;x+=9)for(const z of [-22.5,-11.1])post(x,z,.46);
 for(const [x,num,jp,en] of [[63,'7・8','上野東京ライン','Ueno-Tokyo Line'],[79,'9・10','東海道線','Tokaido Line']]){
  hang(x,-23,0,4.25,2.72,board(num+'　'+jp,en,'',false,'#ef8721'))
 }
 tactile(84,-15.2,X+2.46,-15.2);pad(X+2.46,-15.2);
 horizontal(15.3,X+2,-16.73,-16.54,.013,red);
 horizontal(X+1.84,X+2.03,-16.54,-9,.013,red);
 tactile(X+2.46,-15.2,X+2.46,-9);
 for(const x of [31,52,75,95,116,132]){
  hang(x,-17.65,-H,4.7,2.8,x===132?turn:onward);
  side(x+.07,2.8,-17.65,4.7,.895,H,white,west)
 }
 // The Yaesu gate line is the eastern limit, not a shortcut to B2.
 const yaesu=board('八重洲南口','Yaesu South Exit','↑',true);
 hang(148,-17.9,-H,5.25,2.8,yaesu);
 for(let n=-4;n<=4;n++){
  const z=-18+n*1.39;
  box(150.2,.49,z,1.54,.98,.34,steel);
  box(150.2,.99,z,1.57,.095,.36,black);
  box(149.42,.56,z,.09,.91,.34,0x759d42);
  box(149.72,1.05,z,.25,.023,.21,0x58b6e1);
  if(n<4)box(150,.6,z+.7,.09,.39,1.1,0x334039)
 }
 // Wide tiled gallery, two down flights, three independent moving walks.
 const y=z=>transferFloor(X,z);
 function span(a,b,w){
  const A=y(a),B=y(b),d=b-a;
  function strip(l,r,h,col,mat=lit,u=1,v=1){
   quad([X+l,B+h,b],[X+r,B+h,b],[X+r,A+h,a],[X+l,A+h,a],col,mat,u,v)
  }
  if(A===B)strip(-w,w,0,white,floor,2*w/5.6,d/5.6);
  strip(-w,w,3.57,white,ceiling,2*w/3.6,d/3.6);
  for(const s of [-1,1]){
   const u=X+w*s;
   quad([u,A,a],[u,B,b],[u,B+3.57,b],[u,A+3.57,a],white,greyTile,d/4,1);
   for(const [h,c,t] of [[.12,black,.21],[2.52,red,.105],[2.4,0xe79434,.041],[3.2,steel,.07]]){
    const p=u-s*.018;
    quad([p,A+h,a],[p,B+h,b],[p,B+h+t,b],[p,A+h+t,a],c,lit)
   }
   strip(s*w-.32*s,s*w-.62*s,3.53,0x868781);
   for(let i=0;i<d-.3;i+=3.15){
    const z=a+i+.12,q=Math.min(z+2.8,b-.04);
    const ax=X+2.1*s;
    quad([ax-.15,y(z)+3.51,z],[ax+.15,y(z)+3.51,z],[ax+.15,y(q)+3.51,q],[ax-.15,y(q)+3.51,q],0xfffeef,lit);
   }
  }
  if(A===B){
   if(b===end-6){
    strip(1.84,2.03,.021,red);
    tactile(X+2.46,a,X+2.46,b-5,.32,A+.012);
    tactile(X+2.46,b-5,X,b-2,.32,A+.012);
    tactile(X,b-2,X,b,.32,A+.012)
   }else if(a===descents[0]+run){
    const t=(u,v,l,r)=>tactile(X+u,v,X+l,r,.32,A+.012);
    t(2.46,a,3.44,a+3);t(3.44,a+3,3.44,b-3);t(3.44,b-3,2.46,b)
   }else{
    const u=b===end?0:2.46;
    if(u)strip(1.84,2.03,.021,red);
    tactile(X+u,a,X+u,b,.32,A+.012)
   }
  }
 }
 const breaks=[-9,...descents.flatMap(a=>[a,a+run]),end-6,end];
 for(let i=1;i<breaks.length;i++)span(breaks[i-1],breaks[i],i===breaks.length-1?T:width);
 for(const s of [-1,1])side(X+s*(T+width)/2,y(end)+1.78,end-6,width-T,3.58,PI,white,greyTile);
 const info=(z,sign,back=up,w=4.68)=>{
  const h=y(z)+2.83;
  box(X,h,z,w+.08,.19*w+.06,.12,black);
  for(const s of [-1,1]){
   side(X,h,z+s*.074,w,.19*w,s<0?PI:0,white,s<0?sign:back);
   box(X+s*w*.4,h+.45,z,.036,.57,.035,steel)
  }
 };
 for(const z of [-4,16,42,106,169,242,268])info(z,z===-4?mai:z===268?right:z===242?down:onward);
 const street=ink(768,144,(g,r,t)=>{
  r(0,0,768,144,'#232d38');t('KEIYO STREET',384,54,66,690,'#f5ebdb');
  t('京 葉 ス ト リ ー ト',384,114,22,460,'#ffc37e')
 });
 // Ecute's wood portal, metallic round columns and lit stand-alone displays.
 const ad=ink(300,416,(g,r,t)=>{
  r(0,0,300,416,'#f6f0d9');t('京葉ストリート',150,56,29,261);
  for(let j=0;j<4;j++){
   r(16,101+j*72,90,61,['#81aaba','#a79173','#68484b','#947670'][j]);
   for(let i=0;i<3;i++)r(128,106+j*72+14*i,145-i*26,8,'#787672')
  }
 });
 for(const s of [-1,1]){
  const a=X+s*(width-.15);
  for(const z of [-4,7,15]){
   side(a,1.72,z,7.9,3.44,-H*s,0xae936f);
   for(let j=-12;j<=12;j++)side(a-.018*s,1.63,z+.31*j,.026,3.24,-H*s,0x827258);
   side(a-.03*s,2.83,z,5.5,.73,-H*s,white,street);
   if(z===-4)continue;
   for(let j=-2;j<=2;j++){
    side(a-.05*s,1.25,z+j*1.49,1.39,2.32,-H*s,j%2?0x756657:0x392f2b);
    for(const h of [.53,1.07,1.61,2.15]){
     box(a-.08*s,h,z+j*1.49,.13,.065,1.4,0xe5cda7);
     for(let k=-2;k<=2;k++)box(a-.07*s,h+.18,z+j*1.49+.254*k,.082,.27,.19,[0xb49571,0xebb771,0xf9e4ca][(j+k+4)%3])
    }
   }
  }
  for(const z of [.45,10.92,18.85]){
   const x=X+s*3.74;
   post(x,z,.43);
   if(z===18.85)continue;
   box(x,1.52,z,1.03,3.04,1.03,black);block(x,z,1.03,1.03);
   for(const k of [-1,1])side(x,1.41,z+.523*k,.88,1.37,k===1?0:PI,white,ad)
  }
 }
 // Backlit poster cases, pilasters and close-spaced soffit lamps.
 const posters=['舞浜','海浜幕張','東京','蘇我'].map((name,i)=>ink(448,256,(g,r,t)=>{
  r(0,0,448,256,['#427783','#537fa2','#326667','#856355'][i]);
  for(let k=0;k<28;k++){
   const h=8+(k*29+i*37)%69;
   r(k*16,228-h,14,h,'#26384a');r(k*16+3,234-h,7,4,'#e8c993')
  }
  r(0,228,448,28,'#cadad3');t(name,224,78,61,322,'#fff');t('KEIYŌ LINE',224,135,19,300,'#eee');
 }));
 for(let j=0;j<35;j++){
  const z=36+j*6.18;
  for(const s of [-1,1]){
   const x=X+s*4.52;
   box(x,y(z)+1.76,z,.55,3.52,.53,0xc9bb9e);block(x,z,.55,.53);
   box(x+s*.12,y(z)+1.64,z+3,.19,1.55,2.59,0x393732);
   side(x+s*.017,y(z)+1.64,z+3,2.39,1.33,-s*H,white,posters[(j+s+1)%4]);
   box(x,y(z)+2.46,z+3,.24,.075,2.58,0xfff8dd,lit);
   box(x-s*1.2,y(z)+3.5,z,.23,.07,.23,0xffffee,lit)
  }
 }
 const rib=lanes.map(()=>ink(128,128,(g,r)=>{
  r(0,0,128,128,'#454847');
  for(let i=0;i<128;i+=4)r(i,0,1,128,'#727679');
  r(0,0,128,4,'#191d1e');r(0,4,128,2,'#b8b8a7');
  for(const i of [1,123])r(i,0,4,128,'#e7bb46')
 }));
 scene.userData.moveWalks=t=>rib.forEach((m,i)=>{m.map.offset.y=t*lanes[i].speed*.86/.4%1});
 const signals=['↑',''].map((mark,i)=>ink(144,80,(g,r,t)=>{
  r(0,0,144,80,'#191c20');
  if(i){g.fillStyle='#ed4a31';g.beginPath();g.arc(72,40,31,0,2*PI);g.fill();r(49,35,46,10,'#fff')}
  else t(mark,72,42,71,116,'#d4f343')
 }));
 for(const [a,b,stairs] of banks){
  for(const off of stairs?railOffsets:[...railOffsets,2.76]){
   const x=X+off;
   block(x,(a+b)/2,.15,b-a+.52);
   for(const s of [-1,1]){
    const u=x+s*.07;
    quad([u,y(a)+.08,a],[u,y(b)+.08,b],[u,y(b)+.92,b],[u,y(a)+.92,a],0x515860,lit);
    for(const v of [.24,.78,.91])beam([u,y(a)+v,a],[u,y(b)+v,b],.014,steel)
   }
   for(const [h,size,col] of [[.13,.17,steel],[.928,.154,0xb6c3c5],[1,.11,0x1b3a7e]]){
    beam([x,y(a)+h,a-.21],[x,y(b)+h,b+.21],size,col)
   }
   for(const z of [a,b]){
    box(x,y(z)+.47,z,.19,.92,.41,steel);
    box(x,y(z)+.63,z,.205,.23,.413,0x252f33);
    box(x,y(z)+.68,z,.09,.065,.428,0x67e78e)
   }
  }
  if(stairs){
   for(let i=0;i<32;i++){
    const z=a+(i+.5)*run/32,h=y(z);
    box(X,h-.102,z,width*2,.202,run/32+.003,0xaaa29a);
    for(const {offset} of lanes.slice(0,2))box(X+offset,h-.081,z,1.78,.172,run/32+.004,0x373d40);
    horizontal(X-width,X+width,z+.12,z+.15,h+.01,0xe3bd54)
   }
   for(const z of [a-.55,b+.55])horizontal(X+1.15,X+4.5,z-.29,z+.29,y(z)+.025,0xedd06a,lit);
   for(const s of [-1,1]){
    const x=X+s*4.61;beam([x,y(a)+.92,a],[x,y(b)+.92,b],.08,steel)
   }
  }else{
   for(const z of [a-.72,b+.72])horizontal(X-2.85,X+2.85,z-.17,z+.17,y(a)+.018,0xebc541);
   for(let i=0;i<3;i++){
    const x=X+lanes[i].offset;
    horizontal(x-.86,x+.86,a,b,y(a)+.035,white,rib[i],1,length/.4);
    for(const s of [-1,1]){
     const z=s===1?b+.62:a-.62;
     box(x,y(z)+2.69,z,.98,.53,.138,black);
     for(const d of [-1,1])box(x+d*.34,y(z)+3.25,z,.026,.65,.026,steel);
     side(x,y(z)+2.69,z+s*.077,.91,.45,s>0?0:PI,white,signals[Number(lanes[i].speed===s)])
    }
    for(const p of [a,b])horizontal(x-.86,x+.86,p-.36,p+.36,y(p)+.052,steel)
   }
  }
 }
 // A shallow view across the B2 concourse beyond the collision switch.
 const h=y(end);
 horizontal(X-20,X+20,end,end+16,h,white,floor,8,3);
 horizontal(X-20,X+20,end,end+16,h+3.57,white,ceiling,8,3);
 side(X,h+1.78,end+16,40,3.58,PI,white,greyTile);
 for(const s of [-1,1]){
  side(X+s*20,h+1.78,end+8,16,3.58,-s*H,white,greyTile);
  box(X+s*4.6,h+1.77,end+7,.79,3.54,.79,steel)
 }
 info(end+4,right);
}
