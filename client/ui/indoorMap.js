import {mapPosition} from '../sim/undergroundAtlas.js';
import {parkMap,parkPlan} from './parkMap.js';
// Menu-only walking diagrams. The mall silhouettes use the same floor mask
// as the walker. The station diagram compresses long uninterrupted passages.
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',water='#86e1cc',gold='#ffd07b',floor='#365360';
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
export function hasPlan(room){
 return !!room&&(parkPlan(room.id)||['maru','maruF2','maru3'].includes(room.id))
}
export function indoorMap(canvas,room,{x,z},yaw,zoom=0){
 const c=canvas.getContext('2d');
 yaw=mapPosition(room,{x,z},yaw)?.yaw??yaw;
 c.setTransform(canvas.width/750,0,0,canvas.height/950,0,0);
 c.fillStyle=ink;c.fillRect(0,0,750,950);c.lineCap='round';c.lineJoin='round';
 function line(color,w,...points){
  c.beginPath();for(const p of points)c.lineTo(...p);
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function text(s,u,v,size=26,color=paper,align='center'){
  c.font='600 '+size+'px '+font;c.textBaseline='middle';c.textAlign=align;
  c.lineWidth=6;c.strokeStyle=ink;c.strokeText(s,u,v);c.fillStyle=color;c.fillText(s,u,v)
 }
 function dot(u,v,color,r=10){
  c.beginPath();c.arc(u,v,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function marker(u,v){
  c.save();c.translate(u,v);c.rotate(yaw);
  c.beginPath();c.moveTo(0,-34);c.lineTo(18,16);c.lineTo(0,9);c.lineTo(-18,16);c.closePath();
  c.lineWidth=9;c.strokeStyle=ink;c.stroke();c.lineWidth=5;c.strokeStyle=paper;c.stroke();
  c.fillStyle='#00ba91';c.fill();c.restore()
 }
 if(parkPlan(room.id))return parkMap(c,room.id,x,z,zoom,{line,text,dot,marker,water,ink,gold,paper,muted});
 const title='丸ビル　'+({maru:'1F',maruF2:'2F',maru3:'3F'})[room.id];
 text(title,34,52,37,paper,'left');text('現在地',707,53,24,water,'right');marker(590,56);
 line('#47626e',2,[32,101],[718,101]);
 {
  const X=t=>192+t*10.8,Y=t=>294+t*10.8;
  const one=room.id==='maru',two=room.id==='maruF2';
  // Sample only when the menu is opened. The lighter surface represents
  // the floor, including fixtures and stairs, not store interiors.
  c.fillStyle=floor;
  for(let v=-12;v<=50.5;v+=.25)for(let u=-14;u<=46;u+=.25)
   if(room.level.contains(u,v))c.fillRect(X(u),Y(v),3.3,3.3);
  function run(u,v,q,w,color){
   line(color,12,[X(u),Y(v)],[X(q),Y(w)]);
   for(const [i,j] of [[u,v],[q,w]])dot(X(i),Y(j),paper,7)
  }
  text('丸の内仲通り側',198,132,23,muted);
  text('東京駅側',212,884,24,muted);
  text('マルキューブ',207,one&&Math.abs(z+5)<3?313:238,25);
  if(one||two){
   run(-9,-4.35,-9,4.3,gold);
   text('1F・2F',two?163:108,two?308:370,22,gold)
  }
  if(!one){
   run(-5,7.45,2.25,7.45,gold);text('2F・3F',220,411,22,gold);
   if(two)line(gold,5,[X(-9),Y(4.3)],[X(-9),Y(7.45)],[X(-5),Y(7.45)])
  }
  if(one){
   run(9,0,9,7.2,water);text('ビームス ハウス',371,231,26,paper,'left');
   text('階段　B1・B2',371,282,24,water,'left');
   line(water,3,[X(9)+9,Y(2)],[352,282]);
   text('オフィス',536,463,30);text('エントランス',536,503,27);
   text('THE FRONT',88,494,20);text('ROOM',88,521,20);
   run(7,36,15,36,water);text('B1  丸チカ',457,685,25,water,'left');
   text('conte',340,797,24);
   text('仲通り',269,183,22,muted)
  }else if(two){
   text('ビューティー＆ユース',507,301,24);
   text('化粧室',627,404,22,muted);
   text('STUDIOUS',71,544,21);
   text('Chaos',327,513,24,paper,'left');
   text('吹き抜け側は2Fで',502,732,26);text('横に乗り継ぎ',502,772,26,gold)
  }else text('回廊',304,270,23,muted);
  if(one||two)run(4.85,21.5,4.85,29.5,gold);
  if(!one)run(-.8,21.5,-.8,29.5,gold);
  text(one?'1F・2F':two?'1F・2F・3F':'2F・3F',324,595,25,gold,'left');
  text('黄　エスカレーター',375,924,22,gold);
  marker(X(x),Y(z))
 }
}
