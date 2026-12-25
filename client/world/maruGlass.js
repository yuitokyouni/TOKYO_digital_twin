const {PI,cos,sin}=Math;
// Naka-dori. One opaque layer encodes the room, frit band and reflected street
// so the stairs' overlapping transparent balustrades still sort correctly.
export function avenueGlass(surface){
 return surface('maru-naka-glass',768,320,(g,w,h,r,R)=>{
  function fade(y,Y,...colors){
   const grad=g.createLinearGradient(0,y,0,Y);
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
   r(0,y,w,Y-y,grad)
  }
  fade(0,77,'#0b1b22','#203838','#39575b');
  fade(77,149,'#709a96','#8db3ad','#74a2a2');
  fade(149,320,'#17282b','#2c3937','#705f4b','#302d28','#718887');
  for(let i=0;i<12;i++){
   const x=64*i;
   r(x,10,2,66,'#10171799');r(x+5,46,52,1,'#8aa39760');
   r(x,149,64,4,'#111a19');r(x+14,158,33,1.5,'#ebdfba75');
   // Successive shop lights, bronze partitions and garment rails.
   r(x,169,4,119,'#272123');r(x+4,185,1,91,'#cebda8');
   r(x+8,193,52,83,'#96725970');r(x+8,193,52,2,'#ead099');
   for(let k=0;k<3;k++)r(x+9+k*19,172,5,1.6,'#fff5c9');
   if(i%3===1){
    for(let j=0;j<4;j++){
     const y=211+20*j;
     r(x+8,y,52,2,'#3d2f2a');r(x+8,y+2,52,.8,'#e5c997');
     for(let k=0;k<3;k++){
      const u=x+11+k*16;
      for(let l=0;l<2+R()*2;l++)r(u,y-2.6*l-2.6,13,2,['#efccaf','#2a2522','#42556b'][(j+k)%3])
     }
    }
   }else for(let j=0;j<7;j++){
    const u=x+9+j*7;
    r(u,223,7,1,'#d2ac7f');
    r(u+2,224,1,5,'#c4b4a0');
    r(u,229+R()*2,6,27+R()*13,['#453930','#242329','#253742','#d9c8ac','#9f8568'][Math.floor(R()*5)])
   }
   r(x,280,64,5,'#171d20');r(x,287,64,1,'#faefcf62')
  }
  // Facade opposite, dark under the canopy. Keep the transfer to the
  // pale backing soft below the tops of the trees.
  g.save();g.transform(1,-.044,.05,1,-20,13);
  for(let i=0;i<16;i++)for(let j=0;j<5;j++){
   r(i*54,j*60,52,57,'#87b4b525');r(i*54,j*60+51,52,6,'#10253429')
  }
  g.restore();
  for(const [x,top] of [[120,86],[404,56],[633,121]]){
   const limb=(u,v,U,V,t)=>{
    g.beginPath();g.moveTo(u,v);g.lineTo(U,V);
    g.lineWidth=t;g.strokeStyle='#0c20255a';g.stroke()
   };
   limb(x+8,h,x,top,4);
   for(let i=0;i<16;i++){
    const u=x+(R()-.5)*221,v=top-103+R()*79;
    const fork=top+R()*49;
    limb(x+.03*(fork-top),fork,u,v,1+1.8*R());
    for(let j=0;j<142;j++){
     const a=R()*2*PI,d=Math.sqrt(R());
     r(u+cos(a)*d*45,v+sin(a)*d*33,1+R()*5,1+R()*3,['#19352ea3','#72845a65','#0c282e90','#44705a75'][j%4])
    }
   }
  }
  fade(0,320,'#08192368','#38747b36','#113c4352','#214d5572','#4a828763');
  for(let j=0;j<12;j++){
   const x=j*64;
   r(x,0,63,h,j%3?'#cefffb09':'#06253619');r(x+3,0,2,h,'#cbf9fb19');
   r(x+6,0,7+R()*6,h,'#caeafd0a');r(x+59,0,4,h,'#081d281f')
  }
 })
}
