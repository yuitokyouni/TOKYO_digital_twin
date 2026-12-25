// At the north end of the shopping aisle the Metro corridor narrows.
// The side lane follows the existing walk gradient, including its skew.
import {railFloor,mzBank,mzEdge} from '../sim/rail.js';
export function drawNorthBank({tools,surface,flat,steel}){
 const {box,quad,beam,panel,finish}=tools('OOTEMORI　丸ノ内線側の上り口');
 const {south,north,top,bottom,width}=mzBank;
 const at=(z,x,y)=>[mzEdge(z)+x,railFloor(0,z)+y,z];
 const stone=surface(384,320,(g,r,t,grad)=>{
  r(0,0,384,320,grad(0,0,260,320,['#87705d','#c6b39d','#eddfc6','#a09180','#7b6958']));
  for(let i=0;i<213;i++)r(0,i*37.23%320,384,1.4,i%3?'#48352b15':'#fff5c628');
  for(let x=0;x<384;x+=128)r(x,0,384/300,320,'#483321');
  for(let y=0;y<320;y+=80)r(0,y,384,1,'#352e27')
 });
 const brick=surface(384,320,(g,r,t,grad)=>{
  r(0,0,384,320,'#513c25');
  for(let i=0;i<16;i++)for(let j=0;j<16;j++)
   r(i*24,j*20,23,19,['#9d8b68','#7f6e4d','#665538','#b3a382','#8a784f'][(j*29+i*18+j*i)%5]);
  r(0,0,384,320,grad(0,0,384,320,['#fff6db0f','#fffff06d','#dbdeb504','#30220139']))
 });
 const cap=surface(256,256,(g,r,t,grad)=>{
  r(0,0,256,256,grad(0,0,256,0,['#968479','#d9c5ae','#baaa9a']));
  for(let i=0;i<256;i+=85){r(i,0,1,256,'#524a44');r(0,i,256,1,'#54433d')}
 });
 for(const [z,v,l,w] of [[-501,south,-4,0],[south,bottom,-4,width],[bottom,top,-4,width],[top,north,-4,width],[north,-540,-4,0]]){
  if(w){
   if(z!==bottom)quad(at(z,0,0),at(z,w,0),at(v,w,0),at(v,0,0),0xb9ada0,stone,.7,(z-v)/3);
   quad(at(z,0,3.28),at(z,w,3.28),at(v,w,3.28),at(v,0,3.28),0xcbbba8)
  }
  for(const x of [l+.036,w-.025])
   quad(at(z,x,0),at(v,x,0),at(v,x,3.28),at(z,x,3.28),0xebdfd3,z<=top?brick:stone,(z-v)/3,1);
  quad(at(z,l,3.205),at(z,w,3.205),at(v,w,3.205),at(v,l,3.205),0xf5e6d5,cap,(w-l)/3,(z-v)/3);
  for(let d=z-.58;d>v;d-=1.82)for(const x of (w?[-3.46,-1.08,1.4]:[-3.46,-.62]))
   box(...at(d,x,3.15),.13,.052,.12,0xfffeda,flat)
 }
 for(const z of [south,north])
  quad(at(z,0,0),at(z,width,0),at(z,width,3.28),at(z,0,3.28),0xdacdb8,stone,.72,1);
 const count=32,dz=(bottom-top)/count;
 for(let i=0;i<count;i++){
  const z=bottom-dz*(i+.5),[x,y]=at(z,width/2,0);
  box(x,y-.0805,z,width-.318,.19,dz+.001,0x393a39,flat);
  box(x,y+.015,z+dz*.5-.018,width-.405,.012,.032,0xf5ce68,flat)
 }
 for(const [x,w] of [[0,.34],[width-.115,.14]]){
  for(const d of [-w/2,w/2])
   quad(at(bottom,x+d,-.012),at(top,x+d,-.012),at(top,x+d,.812),at(bottom,x+d,.812),0xdedbd1,x?steel:stone,3,.25);
  quad(at(bottom,x-w/2,.813),at(top,x-w/2,.813),at(top,x+w/2,.813),at(bottom,x+w/2,.813),0xd5caba);
  for(const z of [bottom+.16,top-.12])box(...at(z,x,.407),w,.813,.34,0xd9cdbd,stone);
  const dx=x===0?.176:-.06;
  beam(at(bottom,x+dx,.934),at(top,x+dx,.934),.078,0x191819);
  for(const [z,s] of [[bottom,1],[top,-1]]){
   const end=at(z,x+dx,.934);
   let prev=end;
   for(let j=1;j<=9;j++){
    const a=j*Math.PI/9,next=[end[0],end[1]+.31*(Math.cos(a)-1),z+s*.31*Math.sin(a)];
    beam(prev,next,.075,0x211f20);prev=next
   }
  }
 }
 // The upper transfer still has a shallow rise to the fare concourse.
 // Keep the modeled 46 cm difference and the existing end station datum.
 for(let j=0;j<4;j++){
  const z=top-(j+.5)*.75,[x,y]=at(z,-2,.009);
  box(x,y-.003,z,3.91,.12,.75,0xb8b1a4,flat);
  box(x,y+.064,z+.352,3.91,.013,.044,0x4c453a,flat)
 }
 const board=surface(640,112,(g,r,t)=>{
  r(0,0,640,112,'#25292a');
  for(const [x,k,j,c] of [[66,'M','丸ノ内線','#e44a2c'],[323,'Z','半蔵門線','#876fbc']]){
   g.beginPath();g.arc(x,56,39,0,Math.PI*2);g.fillStyle=c;g.fill();
   t(k,x,55,48,54);t(j,x+137,55,38,165)
  }
  t('↑',584,55,58,79)
 });
 panel(...at(-530,-2,2.72),3.46,.594,.048,0xffffff,board);
 finish()
}
