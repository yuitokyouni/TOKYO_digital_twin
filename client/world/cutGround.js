import * as T from '../lib/three.js';

// Cut a vertical shaft through a fresh, world-space ground mesh. Split
// triangles at each side of the rectangle, saving only the outside pieces.
// The same operation works on the vertical curb faces and baked shadows.
export function cutGround(geometry,wells){
 const {position,uv,normal}=geometry.attributes;
 let pos=position.array,tex=uv?.array,indices=geometry.index?.array;
 for(const {x,z,width,length,sign,axis='z'} of wells){
  const end=(axis==='x'?x:z)+sign*length;
  const loX=axis==='x'?Math.min(x,end):x-width/2,hiX=axis==='x'?Math.max(x,end):x+width/2,
   loZ=axis==='x'?z-width/2:Math.min(z,end),hiZ=axis==='x'?z+width/2:Math.max(z,end);
  const sides=[[0,loX,1],[0,hiX,-1],[2,loZ,1],[2,hiZ,-1]];
  const count=indices?.length??position.count;
  let result;
  for(let i=0;i<count;i+=3){
   const a=indices?indices[i]:i,b=indices?indices[i+1]:i+1,c=indices?indices[i+2]:i+2;
   if(Math.max(pos[3*a],pos[3*b],pos[3*c])<=loX || Math.min(pos[3*a],pos[3*b],pos[3*c])>=hiX ||
      Math.max(pos[3*a+2],pos[3*b+2],pos[3*c+2])<=loZ || Math.min(pos[3*a+2],pos[3*b+2],pos[3*c+2])>=hiZ){
    if(result)result.push(a,b,c);
    continue
   }
   // Retain the original buffers when no triangle overlaps this well.
   if(!result){
    result=indices?Array.from(indices.slice(0,i)):Array.from({length:i},(_,j)=>j);
    if(pos===position.array){pos=Array.from(pos);if(tex)tex=Array.from(tex)}
   }
   let polygon=[a,b,c];
   for(const [axis,bound,direction] of sides){
    const outside=[],inside=[];
    for(let k=0;k<polygon.length;k++){
     const p=polygon[k],q=polygon[(k+1)%polygon.length];
     const u=(pos[3*p+axis]-bound)*direction,v=(pos[3*q+axis]-bound)*direction;
     if(u<=0)outside.push(p);
     if(u>=0)inside.push(p);
     if(u*v<0){
      const t=u/(u-v),index=pos.length/3;
      for(let j=0;j<3;j++)pos.push(j===axis?bound:pos[3*p+j]+t*(pos[3*q+j]-pos[3*p+j]));
      if(tex)for(let j=0;j<2;j++)tex.push(tex[2*p+j]+t*(tex[2*q+j]-tex[2*p+j]));
      outside.push(index);inside.push(index)
     }
    }
    for(let j=2;j<outside.length;j++)result.push(outside[0],outside[j-1],outside[j]);
    if(inside.length<3)break;
    polygon=inside
   }
  }
  if(result)indices=result
 }
 if(pos!==position.array){
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(tex)geometry.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geometry.setIndex(indices);
  if(normal){geometry.deleteAttribute('normal');geometry.computeVertexNormals()}
 }
 return geometry
}
