import {maruMap} from './maruMap.js';
import {maruPose} from '../sim/maruFrame.js';
import {mapPosition} from '../sim/undergroundAtlas.js';
import {parkMap,parkPlan} from './parkMap.js';
// Menu-only walking diagrams. The mall silhouettes use the same floor mask
// as the walker. The station diagram compresses long uninterrupted passages.
const ink='#122732',paper='#f5f5ed',muted='#adc8cd',water='#86e1cc',gold='#ffd07b',floor='#365360';
const font='"Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
export function hasPlan(room){
 return !!room&&(parkPlan(room.id)||['maru','maruF2','maru3','maruB2'].includes(room.id))
}
export function indoorMap(canvas,room,{x,z},yaw,zoom=0){
 if(!parkPlan(room.id)){
  const pose=maruPose(room.id,{x,z},yaw,room.level?.floor?.(x,z)??0);
  if(pose)return maruMap(canvas,pose)
 }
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
}
