// The holes in the slabs, the stairs, the guard rails, the collision volumes
// and the transitions are all derived from the same two endpoints.
import {decks,depth,beltSpeed} from './keiyoLayout.js';
const {abs,PI,min,max}=Math;
const directions=[-1,1],steel=0xb4b7b4,black=0x202b34;

// Station builders use (across, height, -along) in the rotated facade frame.
export function deckSlab(k,level,from,to,left,right,y,ceiling,mat,color=0xffffff){
 const holes=decks[level].wells.filter(w=>w.up===ceiling&&w.right>left&&w.left<right);
 const cuts=[left,...new Set(holes.flatMap(w=>[w.left,w.right]).filter(p=>p>left&&p<right)),right].sort((a,b)=>a-b);
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],b=cuts[j],u=ceiling?4.8:5;
  const fill=(lo,hi)=>{
   if(hi>lo)k.slab((a+b)/2,y,-(lo+hi)/2,b-a,hi-lo,mat,(b-a)/u,(hi-lo)/u,color,ceiling)
  };
  let cursor=from;
  for(const w of holes.filter(w=>w.left<b&&w.right>a).sort((l,r)=>l.mid-r.mid)){
   fill(cursor,min(w.mid-w.run/2,to));cursor=max(cursor,w.mid+w.run/2)
  }
  fill(cursor,to)
 }
}

export function flightsAt(k,level,h,way,from=-Infinity){
 const {litBox,quad,unlit,beam,tactile,sign}=k;
 const stairs=way('改札口・のりかえ','Gates & Transfers','B3','↑',true);
 const west=way('京葉地下丸の内口','Marunouchi Gate','B2','↑',true);
 const east=way('京葉地下八重洲口・のりかえ','Yaesu Gate & Transfers','B2','↑',true);
 const down=way('京葉線・武蔵野線','Keiyo & Musashino Lines','1–4','↓');
 for(const w of decks[level].wells){
  if(w.mid<from)continue;
  const {left,right,start,sign:dir}=w,mid=(left+right)/2,width=right-left;
  const z=-start;
  if(!w.up){
   const y=level===2?1.6:0;
   // Guard the three closed edges, leaving the approach entirely open.
   for(const x of [left,right]){
    litBox(x,y+.142,-w.mid,.124,.284,w.run,0x797a72);
    for(let j=0;j<=8;j++)litBox(x,y+.651,z-dir*j*w.run/8,.072,.89,.072,steel);
    for(const a of [.51,.81,1.09])litBox(x,y+a,-w.mid,.075,.071,w.run,0x868d93)
   }
   for(let j=0;j<=8;j++)litBox(left+j*width/8,y+.572,-w.end,.068,1.14,.085,steel);
   for(const a of [.18,.48,.78,1.09])litBox(mid,y+a,-w.end,width,.072,.09,0x71797a);
   if(level===2){
    const last=w.start>150;
    sign(mid,y+2.91,z+dir*1.73,4.79,down,last?way('連絡通路　出口・のりかえ','Passageway to Exit & Transfer','','←',true):w.start<50?west:east,dir>0?0:PI,last?.25:h-3.31)
   }
   tactile(mid,y,z+dir*1.56,width,.58);
   continue
  }
  const face=dir>0?0:PI;
  sign(mid,2.97,z+dir*1.34,min(width+.6,4.8),level===4?stairs:start<0?west:east,null,face,h-3.29);
  tactile(mid,0,z+dir*1.56,width,.6);
  // Close the underside and the two sides of the well. The head is open
  // to the actual hall above, including its signs and other flights.
  litBox(mid,w.rise/2,-w.end,width,w.rise,.12,0xb6b6ad);
  for(const x of [left,right]){
   litBox(x,w.rise/2-.058,-w.mid,.085,w.rise-.116,w.run,0xa6a696);
   litBox(x,h*.5,z,.164,h,.16,steel)
  }
  movingLanes(k,w.lanes,z,dir,w.rise,w.run)
 }
}
export function movingLanes(k,lanes,z,dir,rise=depth,run=9.6){
 const {litBox,quad,unlit,beam}=k,face=dir>0?0:PI;
 const at=(x,t,v)=>[x,t*rise/run+v,z-dir*t];
  for(const l of lanes){
   // Step count follows the rise, so the treads keep their height.
   const x=l.center,a=l.width/2-.08,e=!!l.belt,n=Math.round((e?24:30)*rise/depth),d=run/n,b=rise/n;
   // Vertical riser, tread, and a contrasting nosing. All are actual surfaces.
   // Keep the moving tread meshes separate from the fixed skirts. One
   // extra step emerges from under the bottom comb during each cycle.
   const step=e?unlit.clone():unlit;
   if(e)step.userData.belt={z,dir,travel:l.belt,pitch:d,rise,run};
   for(let j=e?-1:0;j<n;j++){
    const Y=(j+1)*b,Z=z-dir*(j+.5)*d;
    k.panel(x,Y-b/2,Z+dir*d/2,2*a,b,face,e?0x35393d:0x887f75,step);
    k.slab(x,Y,Z,2*a,d,step,1,1,e?0x606367:0xc7c1b4);
    k.slab(x,Y+.004,Z+dir*(d/2-.033),2*a,.055,step,1,1,e?0xfaca42:0x414540);
    if(e)for(const s of directions)k.slab(x+s*(a-.03),Y+.006,Z,.04,d,step,1,1,0xfacd38)
   }
   for(const s of directions){
    const u=x+s*a,post=e?0x273143:0xadaea4;
    // Brushed metal skirts, narrow rubber belts and rounded newels.
    const skin=(lo,hi,col)=>{
     const p=[at(u,0,lo),at(u,run,lo),at(u,run,hi),at(u,0,hi)];
     if(s*dir>0)p.reverse();
     quad(...p,col,unlit)
    };
    skin(-.15,e?.99:.33,e?0x97a4a8:0xc5bca9);
    if(e)skin(.32,.91,0xbecdc9);
    else for(let j=0;j<=8;j++)beam(at(u,j*run/8,.17),at(u,j*run/8,1.01),.046,steel);
    beam(at(u,0,1.01),at(u,run,1.01),e?.103:.068,post);
    beam(at(u,0,.28),at(u,run,.28),.061,0x454e56);
    for(const end of [0,1]){
     const v=end?1:-1,t=end*run;
     const pos=(d,y)=>[u,rise*end+y,z-dir*(t+d*v)];
     beam(pos(0,1.01),pos(.57,1.01),e?.103:.068,post);
     if(!e){beam(pos(.57,1.01),pos(.57,.02),.053,steel);continue}
     litBox(...pos(.28,.49),.152,.98,.57,0x9ca3a3);
     let p=pos(.57,1.01);
     for(let j=1;j<=10;j++){
      const angle=j*PI/10,q=pos(.57+Math.sin(angle)*.375,.635+Math.cos(angle)*.375);
      beam(p,q,.104,post);p=q
     }
     litBox(...pos(.62,.525),.159,.65,.34,0x838f92);
     const entry=(end===0)===(l.belt>0);
     litBox(...pos(.805,.61),.114,.107,.048,entry?0x169961:0xc62632);
     litBox(...pos(.832,.61),.081,.016,.012,0xffffff);
     if(entry)litBox(...pos(.833,.61),.014,.078,.012,0xffffff)
    }
   }
   if(e)for(const end of [0,1]){
    const z1=z-dir*(end?run+.54:-.54);
    k.slab(x,rise*end+.013,z1,2*a,1.08,unlit,1,1,0x878e90);
    for(let j=-6;j<=6;j++)k.slab(x+j*a/7,rise*end+.018,z1,.012,1.08,unlit,1,1,0x565b60)
   }
  }
}

// Clamp the partial steps at the combs. Compute every frame from the
// original vertices, so a long visit or a floor change cannot drift.
export function escalators(root){
 const lanes=[];
 root.traverse(o=>{
  const belt=o.material?.userData?.belt;
  if(!belt)return;
  const attr=o.geometry.attributes.position;
  lanes.push({...belt,attr,base:attr.array.slice()})
 });
 function update(t){
  for(const {z,dir,travel,pitch,rise,run,attr,base} of lanes){
   const cycle=travel*beltSpeed*t/pitch;
   const shift=(cycle-Math.floor(cycle))*pitch,vertices=attr.array;
   for(let j=0;j<base.length;j+=3){
    const u=(z-base[j+2])*dir+shift;
    vertices[j+1]=min(rise+.007,max(0,base[j+1]+shift*rise/run));
    vertices[j+2]=z-dir*min(run,max(0,u))
   }
   attr.needsUpdate=true
  }
 }
 update(0);
 return update
}
