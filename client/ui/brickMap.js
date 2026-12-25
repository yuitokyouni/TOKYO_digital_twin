// The two mall diagrams both put west at the top. Rotate the marker too.
// Keep the turn at Starbucks and the cross aisle in their actual local metres.
import {stores,parkLift} from '../world/southFrame.js';
import {parkSeat,parkRails,cafeLine,parkPier} from '../world/parkCafe.js';
import {drum} from '../world/parkDining.js';
export const inBrickPlan=(id,x,z)=>id==='brickWay'&&x>=-93&&x<=-34&&z<=-7&&(x> -80||z>=-39);
export function brickMap(c,x,z,{line,text,dot,marker,water,ink,paper,gold,muted,localYaw}){
 const sx=10.4,sz=15.8,X=b=>349-(b+20)*sz,Y=a=>207+(a+93)*sx;
 const p=([a,b])=>[X(b),Y(a)];
 const floor='#425d69',unit='#674d42',es='#82bee7';
 const poly=(col,...points)=>{
  c.beginPath();for(const pair of points)c.lineTo(...p(pair));
  c.closePath();c.fillStyle=col;c.fill()
 };
 const box=(a,b,l,r,col=floor)=>poly(col,[a,l],[a,r],[b,r],[b,l]);
 const label=(s,u,v,w,size=22,color=paper)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.font='600 '+size+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';c.fillText(s,u,v,w)
 };
 text('丸の内ブリックスクエア　B1F',31,47,32,paper,'left');
 text('現在地',712,48,24,water,'right');dot(610,48,'#00ba91',9);
 line('#406170',2,[30,92],[720,92]);
 box(-93,-87,-39,-7);box(-87,-53,-23,-17);
 const {x:mouth,z:axis,half,run,landing}=parkLift;
 box(mouth,-53,-25,-20);box(mouth,-34,-31,-25);
 box(mouth-run-landing,mouth,axis-half,axis+half);
 poly(floor,...parkSeat,[-61,-23],[mouth,-23]);
 box(-93,-87,-39,-32,'#375060');box(-93,-87,-14,-7,'#375060');
 for(const b of [-35.5,-10.5]){
  for(let j=-4;j<=4;j++)line(es,2,p([-92.5,b+j*.68]),p([-87.5,b+j*.68]));
 }
 label('新東京ビル方面',152,157,184,22,water);
 label('B2  明治安田へ',629,157,176,22,water);
 for(const key of ['akira','ten','sugimoto']){
  const [a,b,name,w]=stores[key],u=X(b);
  box(a-8.6,a-.3,b-w/2+.09,b+w/2-.09,unit);
  const words=name.split(' '),middle=key==='ten';
  label(middle?'焼肉 天':words[0],u,146,w*sz-10,21);label(words.at(-1),u,177,w*sz-10,21)
 }
 for(const key of ['tama','fish','pork','sio','law','sushi']){
  const [a,b,name,w]=stores[key],left=b> -20,d=left?1:-1,edge=left?-5:key==='law'?-27.28:-35;
  box(a-w/2+.15,a+w/2-.15,b+d*.18,edge,unit);
  const u=X((b+edge)/2),v=Y(a);
  if(key==='fish'){
   label('魚料理',u,v-13,166,20);label('渋谷 吉成本店',u,v+13,166)
  }else label(name,u,v,key==='law'?59:166,key==='law'?19:22)
 }
 const [a,b,name]=stores.suage;
 box(a,-46,-24.32,-10,unit);dot(...p(drum),unit,drum[2]*sz);
 label(name,X(-17),Y(-49.5),150,25);
 const [l,r]=cafeLine;
 poly(floor,l,r,[-49.32,r[1]],[-49.32,-31],[mouth,-31]);
 poly(unit,[mouth-run,-31.1],[mouth-run,-42.7],[r[0],-42.7],r,l,[mouth,-31.1]);
 label(stores.coffee[2],X(-36.87),Y(-59.37),162,21);
 line(gold,8,...parkSeat.map(p));
 dot(...p(parkPier),'#d5a775',parkPier[2]*13);
 label('ベンチ',348,504,77,19,gold);
 line(gold,2,[384,504],[404,504],p(parkSeat[16]));
 for(const rail of parkRails)line(es,6,...rail.map(p));
 label('1F  一号館広場側',X(-36.9),Y(-68),183,21,water);
 label('出口12',X(-28)+98,Y(-37.5),144,22,water);
 label('↓  JR東京駅方面',X(-28),849,230,24,water);
 marker(X(z),Y(x),Math.atan2(sz*Math.cos(localYaw),-sx*Math.sin(localYaw)),.81);
 line('#406170',2,[30,877],[720,877]);
 dot(43,912,gold,8);text('ベンチ',63,912,21,paper,'left');
 dot(171,912,'#d5a775',9);text('円柱',191,912,21,paper,'left');
 dot(279,912,es,8);text('階段・エスカレーター',299,912,21,paper,'left');
 text('北 →',702,912,23,muted,'right')
}
