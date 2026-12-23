// North, street-facing vestibule. The coordinates here are relative to the
// building, except for the position of the moving pair in the outdoor scene.
import * as T from '../lib/three.js';
import {facadeTools} from './marunouchi.js';

const {PI,abs,min,max}=Math;
const metal=0x343940,edge=0xa9a9a0,frost=0xdee4dd,white=0xffffff;
const pane=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,opacity:.514,transparent:true,depthWrite:false});
const setback=1.18,leafWidth=1.5,travel=1.45;
export const threshold={x:-164.5+2.7,z:313-120*.488+setback};

function glazing({box,panel},x,z,width){
 for(const s of [-1,1]){
  box(x+s*(width/2-.025),1.577,z,.05,2.75,.075,metal);
  box(x+s*(width/2-.04),1.577,z-.04,.014,2.75,.009,edge)
 }
 box(x,.282,z,width,.151,.081,metal);
 box(x,.24,z-.045,width,.042,.009,edge);
 box(x,2.917,z,width,.075,.081,metal);
 for(const y of [1.139,1.225])box(x,y,z,width-.1,.022,.022,frost);
 for(let i=-4;i<=4;i++)box(x+i*.148,1.182,z,.035,.035,.02,frost);
 panel(x,1.62,z,width-.098,2.52,0,0x243f54,pane)
}
export function villageEntry(tools,{west,east,left,right,north,laneX:X}){
 const {box,panel,solid,surface,paving,stoneFloor,opal}=tools;
 const z=north+setback,half=(right-left)/2;
 const fascia=surface('north-vestibule',1024,128,(g,w,h,r)=>{
  r(0,0,w,h,'#272928');
  r(12,6,w-24,2,'#978669');r(12,h-8,w-24,2,'#978669');
  g.fillStyle='#f5ede0';g.textAlign='center';g.textBaseline='middle';
  g.font='500 61px "Yu Gothic",sans-serif';g.fillText('明 治 安 田 生 命 ビ ル',w/2,45);
  g.font='25px Arial,sans-serif';g.fillStyle='#dfcba7';
  g.fillText('M E I J I   Y A S U D A   L I F E   B U I L D I N G',w/2,96)
 });
 const mat=surface('north-vestibule-mat',128,64,(g,w,h,r)=>{
  r(0,0,w,h,'#383839');for(let j=0;j<h;j+=4)r(0,j,w,2,'#585755')
 });
 const glass=surface('north-vestibule-glass',256,128,(g,w,h,r)=>{
  const t=g.createLinearGradient(0,0,0,h);
  t.addColorStop(0,'#181f2a');t.addColorStop(.9,'#5b7180');t.addColorStop(1,'#272d37');r(0,0,w,h,t);
  for(let k=0;k<4;k++){
   r(11+62*k,0,5,h,'#171f32');r(16+62*k,0,1,h,'#f4f1dfaa');
   r(0,24+43*k,w,5,'#24292f');r(0,24+43*k,w,1,'#afbac6')
  }
  r(0,118,w,5,'#d5b681')
 });
 glass.transparent=true;glass.opacity=.53;glass.side=T.DoubleSide;glass.depthWrite=false;
 paving(X-3,north-1.1,X+3,z,.206,white,stoneFloor,4,4);
 paving(X-1.92,z-.38,X+1.92,z+1.31,.225,white,mat,2,2);
 box(X,.221,z,5.95,.025,.25,0x7f827d);
 // Side bays and stone returns prevent slipping past the closed leaves.
 for(const [a,b] of [[west,left],[right,east]])solid((a+b)/2,north-.39,b-a,.925);
 for(const s of [-1,1]){
  const end=X+s*(half+3)/2;
  box(end,2.602,z-.083,half-3,4.84,.28,0xc9c6bc);
  solid(end,north+.26,half-3,2.39);
  solid(X+s*2.25,z,1.5,.22);
  glazing(tools,X+s*2.215,z,1.48);
  box(X+s*1.49,2.61,z,.082,4.793,.105,metal);
  panel(X+s*1.48,4.081,z,2.92,1.86,0,white,glass);
  box(X+s*1.49,3.31,z-.08,.07,.03,.092,0x8e938e);
  box(X+s*1.49,4.412,z-.014,2.94,.06,.107,metal)
 }
 box(X,4.061,z,.074,2.012,.123,metal);
 box(X,3.091,z,5.99,.293,.34,metal);
 box(X,3.109,z-.152,3.034,.108,.16,0x131619);
 box(X,2.992,z-.256,.319,.054,.036,0x17191b);
 box(X,2.99,z-.276,.055,.014,.006,0x71d28b,opal);
 panel(X,3.165,z-.244,2.97,.33,PI,white,fascia);
 // A notice fixed to the left sidelight. Small print in the reference
 // is unresolved, so represent line weights without fabricating rules.
 const dir=surface('village-notice',384,768,(g,w,h,r,R)=>{
  const paper='#f2f2eb',slate='#394552',red='#a42f39';
  r(0,0,w,h,'#9e3037');r(0,0,w,197,'#809dab');
  for(const y of [0,196,379,573,764])r(0,y,w,4,'#e0dbd2');
  const dot=(x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,2*PI);g.fill()};
  for(let i=0;i<5;i++){
   const x=i<3?75+117*i:293,y=i<3?95:286+(i-3)*190,k=i<3?.72:1;
   g.save();g.translate(x,y);g.scale(k,k);
   dot(0,0,57,paper);dot(0,0,52,'#e1e6e6');
   if(i===0){r(-29,-17,58,35,slate);r(-16,-24,23,10,slate);dot(0,0,13,paper);dot(0,0,10,slate)}
   else if(i===1||i===4){
    dot(1,-24,9,slate);r(-7,-13,15,32,slate);r(-14,13,9,22,slate);r(5,13,9,22,slate);r(-22,-8,44,7,slate)
   }else if(i===2){
    r(-26,-10,43,22,slate);r(-28,-18,15,14,slate);dot(22,-14,13,slate);r(20,-32,8,11,slate);
    for(const u of [-24,9])r(u,8,8,19,slate)
   }else{
    r(-33,4,63,11,slate);r(18,4,4,11,paper);
    g.strokeStyle=slate;g.lineWidth=4;g.beginPath();g.moveTo(-28,-2);g.bezierCurveTo(-40,-20,-15,-16,-25,-32);g.stroke()
   }
   g.strokeStyle='#993242';g.lineWidth=6;g.beginPath();g.arc(0,0,54,0,2*PI);g.stroke();
   g.rotate(-PI/4);r(-4,-54,8,108,'#993242');g.restore()
  }
  let seed=121;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [x,y,n,scale] of [[43,258,4,33],[30,309,22,7],[24,444,6,26],[24,491,24,7],[26,643,12,25],[27,690,46,7]]){
   for(let j=0;j<n;j++){
    const left=x+j*scale*1.09;
    for(let v=0;v<4;v++)r(left+rand()*scale*.12,y+v*.219*scale,scale*(.5+rand()*.35),scale*.16,'#fae9d4bc')
   }
  }
 });
 box(X+2.39,.929,z-.115,.683,1.342,.018,edge);
 panel(X+2.39,.929,z-.131,.677,1.331,PI,white,dir);
 for(const s of [-1,1])solid(X+21+s*4.535,north-1.64,.8,.235)
}

// Attach after CPU capture so both renderers animate the leaves. Keep the
// doors open until the follow camera has passed through as well.
export function villageMotion(scene){
 const root=new T.Group();root.position.set(threshold.x,0,threshold.z);
 root.name='明治安田生命ビル 北側自動扉';scene.add(root);
 const leaves=[-1,1].map(side=>{
  const leaf=new T.Group();root.add(leaf);
  const kit=facadeTools(leaf,()=>{},'引き戸',0,-.111,0);
  glazing(kit,0,0,leafWidth);
  const x=-side*.46;
  kit.box(x,1.46,0,.266,.098,.024,0x246081);
  kit.box(x,1.46,0,.147,.015,.03,white);
  for(const s of [-1,1])kit.beam([x+side*.072,1.46,0],[x+side*.033,1.46+s*.029,0],.025,white);
  kit.finish();return {leaf,side}
 });
 let fraction=0,hold=0;
 function update(actor,camera,dt,snap=false){
  const x=actor?abs(actor.x-threshold.x):Infinity,z=actor?actor.z-threshold.z:Infinity;
  const near=x<2.92&&abs(z)<3.95;
  if(snap)hold=0;
  if(near)hold=.48;else hold=max(0,hold-dt);
  const crossing=x<4.71&&abs(z)<10.5&&camera&&z*(camera.z-threshold.z)<=0;
  const open=near||hold>0||crossing;
  fraction=snap?Number(!!open):open?min(1,fraction+dt/.395):max(0,fraction-dt/.62);
  const offset=travel*fraction*fraction*(3-2*fraction);
  for(const {leaf,side} of leaves)leaf.position.x=side*(leafWidth/2+offset)
 }
 update(null,null,0,true);
 return {update,blocked(x,z,r){
  return abs(z-threshold.z+.111)<r+.045&&abs(x-threshold.x)<3+r&&abs(x-threshold.x)+r>leaves[1].leaf.position.x-leafWidth/2
 }}
}
