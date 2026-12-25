// Look in from Marunouchi: east along +x is up. This leaves the TOKIA
// branch on the left and the Forum branch on the right. Only the length
// of the station is compressed. Use the same projection for the gaze.
import {transferDoor,decks,eastGate,northEnd,islands,paidWidth,sideWidth,passage} from '../world/keiyoLayout.js';
import {jr} from '../world/southFrame.js';
export const keiyoLevel={keiyoGate:2,keiyoB3:3,keiyoB4:4};
const bounds={2:[-19,194,'改札階'],3:[-23,185,'中間階'],4:[-102,102,'ホーム']};
const blue='#94cbff',paid='#334f60',outside='#225d63',rose='#ff9c94';
export function keiyoMap(c,n,x,z,yaw,zoom,{line,text,dot,marker,water,ink,gold,paper,muted}){
 const [west,east,title]=bounds[n];
 const top=156,bottom=786,width=11.5,height=zoom?11:(bottom-top)/(east-west);
 const high=Math.min(east,Math.max(west+(bottom-top)/height,x+(bottom-top)/height/2));
 const u=z=>375+z*width,v=x=>top+(high-x)*height;
 const angle=Math.atan2(-width*Math.cos(yaw),height*Math.sin(yaw));
 function band(a,b,l,r,col){
  c.fillStyle=col;c.fillRect(u(l),v(b),u(r)-u(l),v(a)-v(b))
 }
 function stroke(a,b,z,col,w=3){line(col,w,[u(z),v(a)],[u(z),v(b)])}
 function across(x,l,r,col,w=3){line(col,w,[u(l),v(x)],[u(r),v(x)])}
 function label(a,z,title,subtitle,col=paper,offset=0){
  const y=v(a);
  if(y<top-1||y>bottom+1)return;
  const left=z<0,b=left?(z< -18?68:102):648,h=Math.max(176,Math.min(770,y+offset));
  const end=left?b+52:589;
  line(col,2,[u(z),y],[end,h+15]);dot(u(z),y,col,4.5);
  text(title,b,h-13,23,col);text(subtitle,b,h+18,20,muted)
 }
 text('京葉線　B'+n+' '+title,31,46,34,paper,'left');
 dot(610,48,'#00ba91',9);text('現在地',712,48,24,water,'right');
 line('#406170',2,[30,92],[720,92]);
 text('↑　八重洲側',375,122,23,muted);
 text('↓　丸の内側'+(n===2?'・馬場先通り':''),375,829,23,muted);
 c.save();c.beginPath();c.rect(0,145,750,660);c.clip();
 if(n===2){
  band(west,east,-paidWidth,paidWidth,outside);
  band(-16.25,-11.75,-20.5,14.5,outside);
  band(-11.75,northEnd,-sideWidth,-paidWidth,outside);
  band(-11.75,east,paidWidth,sideWidth,outside);
  band(jr.gate,eastGate,-paidWidth,paidWidth,paid);
  for(const s of [-1,1]){
   stroke(jr.gate,eastGate,paidWidth*s,ink,5);
   stroke(-10,s<0?northEnd-2:east-5,passage*s,water,4);
   across(-10,0,passage*s,water,4)
  }
  const {x:join,z:lip,half}=transferDoor;
  band(join-half,join+half,lip-3,lip+1,paid);
  across(join,lip-3,lip+1,gold,5);
  label(join,lip-3,'南通路','在来線のりかえ',gold,43);
  across(jr.axis,-19.6,13.6,water,4);
  stroke(west,-10,0,water,4);
  across(east-5,.63,passage,water,4);
  stroke(eastGate,east-5,.63,water,4);
  for(const a of [jr.gate,eastGate]){
   // The six western machines leave z=0 open. On the Yaesu end
   // one of the five machines occupies the centre of the ticket line.
   const westGate=a===jr.gate;
   const gates=westGate?[-1.5,-.5,.5,1.5,2.5,3.5].map(i=>i*1.41):[-2.52,-1.26,0,1.26,2.52];
   across(a,-paidWidth,paidWidth,ink,7);across(a,gates[0],gates[gates.length-1],rose,9);
   for(const z of gates)stroke(a-1,a+1,z,paper,3);
   label(a,gates[0],westGate?'丸の内口':'八重洲口',westGate?'中央改札':'改札',rose,westGate?-63:17)
  }
  label(northEnd,-passage,'改札外通路','③ 丸の内三丁目方面',water,-20);
  label(jr.axis,-19.6,'⑪ 東京ビル','TOKIA',water,-4);
  label(jr.axis,13.6,'④ 東京国際','フォーラム B1',water);
  // Keep route names in view while panning through a long stretch.
  const mid=high-(bottom-top)/height/2;
  label(mid,passage,'改札外通路','八重洲口へ',water);
  if(v(northEnd)<top-1)label(mid,-passage,'改札外通路','③ 方面',water);
  label(east-5,passage,'①・② 方面','八重洲・鍛冶橋',water,18)
 }else{
  if(n===3)band(west,east,-16,16,paid);
  if(n===4){
   // Track order matches the overhead blades on the two islands.
   for(const [i,rail] of [-17.1,-2.1,2.1,17.1].entries()){
    for(const side of [-.54,.54])stroke(west,east,rail+side,'#2c4451',3);
    for(const y of [221,709])text(String(4-i),u(rail),y,25,muted)
   }
  }
  for(const z of islands){
   if(n===4){
    band(west,east,z-4.84,z+4.84,paid);
    band(-3.25,3.25,z-2.82,z+2.82,ink);
    for(const d of [-4.48,4.48])stroke(west,east,z+d,gold)
   }
   label(high-(bottom-top)/height*.46,z+Math.sign(z)*4.4,
    z<0?'3・4 番線':'1・2 番線',n===3?'B4 ホームへ':'B3 中間階へ',n===3?blue:gold)
  }
 }
 // Match the plan of each flight, including banks with no escalator.
 for(const w of decks[n].wells){
  const col=w.up?gold:blue,a=Math.min(w.start,w.end),b=Math.max(w.start,w.end);
  for(const l of w.lanes){
   const left=l.center-l.width/2+.12,right=l.center+l.width/2-.12;
   band(a,b,left,right,col);
   if(!l.belt){
    const count=zoom?12:4;
    for(let i=1;i<count;i++)across(a+(b-a)*i/count,left,right,ink,2)
   }else{
    const X=u(l.center),Y=v(w.mid),dir=w.bottom.sign*l.belt;
    line(ink,2.6,[X-4,Y+dir*3],[X,Y-dir*3],[X+4,Y+dir*3])
   }
  }
 }
 c.restore();
 line('#406170',2,[30,866],[720,866]);
 const key=n===2?[[water,'改札外'],[rose,'改札'],[blue,'B3 中間階へ']]:
  n===3?[[gold,'中央　B2 改札へ'],[blue,'両側　B4 ホームへ']]:
  [[gold,'B3 中間階へ']];
 let cursor=32;
 for(const [color,str] of key){
  line(color,7,[cursor,909],[cursor+24,909]);text(str,cursor+37,909,22,paper,'left');
  cursor+=c.measureText(str).width+66
 }
 text('模式図',715,909,20,muted,'right');
 marker(u(z),v(x),angle,zoom?.95:.76)
}
