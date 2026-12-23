// Camera axes and the motion reference must stay independent. With a fresh
// camera-relative vector every frame a held left/right key would orbit forever.
const {abs,atan2,sin,cos,hypot,exp,min,max}=Math;
const arc=a=>atan2(sin(a),cos(a));
const dead=.1;

export function walkCamera(){
 let basis=null,target=null,previous=0,manual=0,held=0;
 function reset(){basis=null;target=null;previous=manual=held=0}
 function orbit(){
  // Let a stationary player look around until they move again. While walking,
  // leave the heading alone during a drag, then ease behind the player.
  target=null;manual=basis===null?0:.7
 }
 function turn(angle){
  if(basis!==null)basis+=angle;
  target=null;manual=0
 }
 function intent(dt,x,forward,view,firstPerson,dragging){
  manual=max(0,manual-dt);
  if(hypot(x,forward)<=dead){
   basis=null;held=0;manual=0;
   if(firstPerson||dragging)target=null;
   return null
  }
  const angle=atan2(x,forward);
  if(firstPerson){
   reset();
   return view+angle
  }
  // Rebase after releasing the stick, or when returning to forward after
  // completing a turn. Tiny stick noise must never accumulate as steering.
  if(basis===null)basis=view;
  else if(abs(angle)<.09&&abs(previous)>=.09&&held>.22){
   basis=view;held=0
  }
  previous=angle;held+=dt;
  const heading=basis+angle;
  if(!dragging&&manual<=0)target=heading;
  return heading
 }
 function follow(view,body,dt,wide){
  if(target===null)return view;
  // Continue the last turn after a short tap, even after movement stops.
  const delta=arc(body-view);
  if(basis===null&&abs(delta)<.002){target=null;return view+delta}
  const step=delta*(1-exp(-(wide?5.3:7.2)*dt));
  const cap=(wide?4.5:5.8)*dt;
  return view+max(-cap,min(cap,step))
 }
 return {intent,follow,reset,orbit,turn}
}

// Input shared by mouse, pen and touchscreen. Vertical motion is opt-in.
// Ignore small horizontal wobble on an otherwise vertical swipe.
export function lookDrag(dx,dy,vertical){
 if(!vertical&&abs(dx)<abs(dy)*.55)return null;
 const yaw=-dx*.0059,pitch=vertical?vertical*dy*.004:0;
 return yaw||pitch?{yaw,pitch}:null
}
export function stickVector(dx,dy,radius){
 const length=max(radius,hypot(dx,dy),.001);
 return {x:dx/length,y:dy/length}
}
