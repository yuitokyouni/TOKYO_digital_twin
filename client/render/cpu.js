// Perspective-correct, depth-buffered Canvas renderer for devices without WebGL 2.
// It shares the scene, geometry, material maps, gameplay and camera with the GPU path.
import * as T from '../lib/three.js';
import {SKY_THETA} from '../world/sky.js';
const {abs,min,max,ceil,floor,hypot,sqrt}=Math;
const pack=(r,g,b)=>0xff000000|min(255,r)|(min(255,g)<<8)|(min(255,b)<<16);
function mipmap(map,limit){
 if(!map?.image?.getContext)return null;
 // Read the canvas once. Downsample directly into packed RGBA levels,
 // without creating and reading back a new drawing surface for every mip.
 let {width:w,height:h}=map.image;
 let px=new Uint32Array(map.image.getContext('2d').getImageData(0,0,w,h).data.buffer);
 const levels=[];
 while(w>=32&&h>=32){
  if(w*h<=limit||w<64||h<64)levels.push({w,h,px});
  if(w<64||h<64)break;
  const u=w>>1,v=h>>1,next=new Uint32Array(u*v);
  for(let y=0;y<v;y++){
   let i=y*2*w,j=y*u;
   for(let x=0;x<u;x++,i+=2){
    const a=px[i],b=px[i+1],c=px[i+w],d=px[i+w+1];
    const rb=(a&0xff00ff)+(b&0xff00ff)+(c&0xff00ff)+(d&0xff00ff);
    const ag=(a>>>8&0xff00ff)+(b>>>8&0xff00ff)+(c>>>8&0xff00ff)+(d>>>8&0xff00ff);
    next[j++]=((rb>>>2)&0xff00ff)|((ag<<6)&0xff00ff00)
   }
  }
  px=next;w=u;h=v
 }
 return levels.length?levels:null
}
export class CPU{
 constructor(canvas,maxTexels=3600000){
  this.maxTexels=maxTexels;
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.shadowMap={};
  this.images=new WeakMap();this.mips=new Map();this.mat=new Map();this.objects=[];this.static=new Set();this.frustum=new T.Frustum();this.vp=new T.Matrix4();this.mv=new T.Matrix4();
  this.vec=new T.Vector3();this.test=new T.Sphere();this.matrix=new T.Matrix4();
  this.cacheKey='';this.sky=null;
 }
 setPixelRatio(s){this.s=s}
 setSize(w,h){
  const width=roundSize(w*this.s),height=roundSize(h*this.s);
  if(this.w===width&&this.h===height&&this.canvas.width===width&&this.canvas.height===height){
   this.cacheKey='';return
  }
  this.w=this.canvas.width=width;this.h=this.canvas.height=height;
  this.image=this.ctx.createImageData(this.w,this.h);this.rgba=new Uint32Array(this.image.data.buffer);
  this.depth=new Float32Array(this.w*this.h);this.savedZ=new Float32Array(this.depth.length);
  this.saved=new Uint32Array(this.depth.length);this.cacheKey=''
 }
 setClearColor(){}
 // A texture clone can reuse its canvas with different UV transforms.
 // Pack pixels once per source, releasing the full-size backing canvas
 // immediately instead of holding every source until the city is complete.
 pixels(map){
  const image=map?.image;
  if(!image?.getContext)return null;
  if(!this.images.has(image)){
   this.images.set(image,mipmap(map,this.maxTexels));
   if(this.capturing){image.width=1;image.height=1}
  }
  return this.images.get(image)
 }
 surface(m){
  let t=this.mat.get(m);
  if(!t){
   if(m.map&&!this.mips.has(m.map))this.mips.set(m.map,this.pixels(m.map));
   const tex=this.mips.get(m.map)||null;
   t={m,tex,cut:m.alphaTest*255,reflect:m.name==='Curtain walls'||m.name==='Lobbies',shade:!m.isMeshBasicMaterial,alpha:m.transparent?m.opacity:1,face:m.side===T.FrontSide};
   this.mat.set(m,t)
  }
  return t
 }
 // A station floor switch translates one root. Keep the decoded mipmaps:
 // capture has already released the original canvases.
 recapture(scene){
  this.cacheKey='';this.objects.length=0;this.capture(scene)
 }
 capture(scene){
  this.capturing=true;scene.updateMatrixWorld(true);
  // Respect the indoor clear colour when a distant corridor ends outside
  // the current set of drawn rooms. Keep the city sky on outdoor scenes.
  const bg=scene.background?.isColor?scene.background.getHex():0x98ccea;
  this.clearPixel=pack(bg>>>16,(bg>>>8)&255,bg&255);
  const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),mx=new T.Matrix4(),N=new T.Vector3(),E=new T.Vector3(),C=new T.Color();
  this.static=new Set(scene.children);
  scene.traverse(o=>{
   if(!o.isMesh)return;
   if(o.geometry.type==='SphereGeometry'){
    // Sky has a dedicated texture; the compact material mip limit would blur
    // it excessively when looking overhead. No duplicate retained canvas.
    this.sky=mipmap(o.material.map,2097152)?.[0];
    if(o.material.map?.image?.getContext){o.material.map.image.width=1;o.material.map.image.height=1}
    return
   }
   if(o.material.userData?.skyline&&!this.skyline)this.skyline=this.pixels(o.material.userData.skyline)?.[0];
   const s=this.surface(o.material),g=o.geometry,idx=g.index?.array,attr=g.attributes,pos=attr.position,uv=attr.uv,col=attr.color,n=idx?idx.length:pos.count,m=o.material,tex=m.map;
   let mats=new Map();
   const instances=o.isInstancedMesh?o.count:1;
   for(let inst=0;inst<instances;inst++){
    if(o.isInstancedMesh){o.getMatrixAt(inst,mx);mx.premultiply(o.matrixWorld);o.getColorAt(inst,C)}else {mx.copy(o.matrixWorld);C.set(0xffffff)}
    for(let j=0;j<n;j+=3){
     const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2;
     p0.fromBufferAttribute(pos,a).applyMatrix4(mx);p1.fromBufferAttribute(pos,b).applyMatrix4(mx);p2.fromBufferAttribute(pos,c).applyMatrix4(mx);
     const gx=(p0.x+p1.x+p2.x)/3,gy=(p0.y+p1.y+p2.y)/3,gz=(p0.z+p1.z+p2.z)/3;
     const key=floor(gx/23)*65536+floor(gy/28)*256+floor(gz/23);
     let set=mats.get(key);
     if(!set){set={s,geo:[],box:new T.Box3(),id:o.id};mats.set(key,set)}
     set.box.expandByPoint(p0);set.box.expandByPoint(p1);set.box.expandByPoint(p2);
     N.subVectors(p1,p0).cross(E.subVectors(p2,p0));
     const scale=N.length();if(scale<1e-8)continue;N.multiplyScalar(1/scale);
     const sun=max(0,N.x*.398+N.y*.754+N.z*.526);
     let light=s.shade?.485+.078*N.y+.81*sun:1;
     if(gy<.19&&N.y>.93)light=1.09;
     let R=sqrt(C.r*(col?col.getX(a):1)*light),G=sqrt(C.g*(col?col.getY(a):1)*light),B=sqrt(C.b*(col?col.getZ(a):1)*light);
     if(s.reflect){R=.93;G=.99;B=1.04}
     if(!o.isInstancedMesh){R*=sqrt(m.color.r);G*=sqrt(m.color.g);B*=sqrt(m.color.b)}
     if(s.reflect&&m.name==='Curtain walls'){
      const mod=.89+.19*Math.min(1,gy/80)+N.z*.084+N.x*.145;
      R*=mod;G*=mod;B*=mod;
     }
     const v=set.geo;
     for(let k=0;k<3;k++){
      const p=k===0?p0:k===1?p1:p2,ii=k===0?a:k===1?b:c;
      v.push(p.x,p.y,p.z,tex&&uv?uv.getX(ii)*tex.repeat.x+tex.offset.x:0,tex&&uv?1-uv.getY(ii)*tex.repeat.y-tex.offset.y:0)
     }
     v.push(R,G,B)
    }
   }
   for(let set of mats.values()){
    set.sphere=set.box.getBoundingSphere(new T.Sphere());set.geo=new Float32Array(set.geo);set.street=o.isInstancedMesh;set.light=o.isInstancedMesh&&m.isMeshBasicMaterial&&!m.map;
    this.objects.push(set)
   }
  })
  this.capturing=false;
  this.objects.sort((a,b)=>(a.s.m.transparent?1:0)-(b.s.m.transparent?1:0));
 }
 skyFill(cam){
  const {w,h,rgba,sky}=this;
  if(!sky){rgba.fill(this.clearPixel);return}
  // Perspective rays in world coordinates. In particular a ray that passes
  // the zenith changes azimuth by 180°, so independent row/column angles
  // cannot correctly describe an overhead view.
  const m=cam.matrixWorld.elements,f=this.focus,sw=sky.w,sh=sky.h,px=sky.px;
  const tau=2*Math.PI,polarScale=sh/SKY_THETA,azimuthScale=sw/tau;
  // A smooth sky needs fewer samples than the geometry. Use a two-pixel
  // grid on large CPU frames, interpolated in screen space, to avoid making
  // slow devices pay for full-resolution spherical projection every move.
  const step=w*h>350000?2:1,nx=Math.ceil(w/step),ny=Math.ceil(h/step);
  const sample=step===1?rgba:new Uint32Array(nx*ny);
  const ax=new Float64Array(nx),ay=new Float64Array(nx),az=new Float64Array(nx);
  for(let x=0;x<nx;x++){
   const u=(x*step+.5-w*.5)/f;
   ax[x]=m[0]*u;ay[x]=m[1]*u;az[x]=m[2]*u;
  }
  for(let y=0;y<ny;y++){
   const v=(h*.5-y*step-.5)/f,bx=m[4]*v-m[8],by=m[5]*v-m[9],bz=m[6]*v-m[10];let j=y*nx;
   for(let x=0;x<nx;x++,j++){
    const dx=ax[x]+bx,dy=ay[x]+by,dz=az[x]+bz;
    const theta=Math.atan2(sqrt(dx*dx+dz*dz),dy);
    if(theta>SKY_THETA){sample[j]=0xffe7d8c1;continue}
    // Same UV convention as three.js SphereGeometry. Wrap at its longitude
    // seam and interpolate in texel-centred coordinates.
    const s=Math.atan2(dz,-dx)*azimuthScale-.5, t=Math.max(0,Math.min(sh-1,theta*polarScale-.5));
    const l=Math.floor(s),u=s-l,k=Math.floor(t),v=t-k;
    const x0=(l+sw)%sw,x1=(x0+1)%sw,y0=k*sw,y1=Math.min(k+1,sh-1)*sw;
    const a=px[y0+x0],b=px[y0+x1],c=px[y1+x0],d=px[y1+x1];
    const A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v;
    sample[j]=pack(Math.round((a&255)*A+(b&255)*B+(c&255)*C+(d&255)*D),
      Math.round((a>>>8&255)*A+(b>>>8&255)*B+(c>>>8&255)*C+(d>>>8&255)*D),
      Math.round((a>>>16&255)*A+(b>>>16&255)*B+(c>>>16&255)*C+(d>>>16&255)*D));
   }
  }
  if(step===2){
   const avg=(a,b)=>0xff000000|((a&b&0xffffff)+(((a^b)&0xfefefe)>>>1));
   for(let y=0;y<h;y+=2){
    const si=(y>>1)*nx,next=Math.min(si+nx,(ny-1)*nx);
    for(let x=0;x<w;x+=2){
     const k=x>>1,k1=Math.min(k+1,nx-1),j=y*w+x;
     const a=sample[si+k],b=sample[si+k1],c=sample[next+k],d=sample[next+k1];
     rgba[j]=a;
     if(x+1<w)rgba[j+1]=avg(a,b);
     if(y+1<h){rgba[j+w]=avg(a,c);if(x+1<w)rgba[j+w+1]=avg(avg(a,b),avg(c,d))}
    }
   }
  }
 }
 render(scene,cam){
  scene.updateMatrixWorld();cam.updateMatrixWorld();const e=cam.matrixWorldInverse.elements;this.viewMatrix=cam.matrixWorldInverse;
  this.focus=this.h*.5*cam.projectionMatrix.elements[5];
  this.frustum.setFromProjectionMatrix(this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const key=e.map(v=>round4(v)).join(',')+round4(this.focus);
  if(this.cacheKey!==key){
   this.depth.fill(0);this.skyFill(cam);
   // Reuse one azimuth and elevation table per frame for the vertical panes.
   if(this.skyline){
    const {w,h}=this.skyline,yaw=-cam.rotation.y,f=this.focus;
    this.reflX=new Int32Array(this.w);this.reflZ=new Int32Array(this.w);
    this.reflRow=new Int32Array(this.h);
    for(let i=0;i<this.w;i++){
      const u=(yaw+Math.atan((i-this.w*.5)/f))/(2*Math.PI);
      this.reflX[i]=Math.floor(w*((.5-u)-Math.floor(.5-u)));
      this.reflZ[i]=Math.floor(w*(1-u-Math.floor(1-u)))
    }
    for(let j=0;j<this.h;j++){
      const v=Math.atan((this.h*.5-j)/f)+cam.rotation.x;
      this.reflRow[j]=floor(h*max(.03,min(.95,.65-.81*Math.sin(v))))*w
    }
   }
   const f=this.frustum;let chosen=[];
   for(let s of this.objects){
    if(!f.intersectsSphere(s.sphere))continue;
    s.d=max(0,s.sphere.center.distanceTo(cam.position)-s.sphere.radius);
    if(s.d>(s.sphere.radius<4?76:s.street?156:355))continue;
    chosen.push(s)
   }
   chosen.sort((a,b)=>(a.s.alpha<1?1:0)-(b.s.alpha<1?1:0)||a.d-b.d);
   for(let item of chosen)if(!item.light)this.draw(item,e);
   this.saved.set(this.rgba);this.savedZ.set(this.depth);this.chosen=chosen;this.cacheKey=key
  }else{this.rgba.set(this.saved);this.depth.set(this.savedZ)}
  for(let item of this.chosen)if(item.light)this.draw(item,e);
  for(let a of scene.children){
   if(!a.visible||this.static.has(a))continue;
   a.traverseVisible(o=>{
    if(!o.isMesh||!this.frustum.intersectsObject(o))return;
    const eye=o.matrixWorld.elements;let dx=cam.position.x-eye[12],dz=cam.position.z-eye[14],dist=dx*dx+dz*dz;
    if(dist>2600&&o.isSkinnedMesh)return;
    if(dist>3000&&o.parent?.parent?.userData?.wheels)return;
    this.mv.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
    this.dynamic(o,this.mv.elements)
   })
  }
  this.ctx.putImageData(this.image,0,0)
 }
 draw(item,e){
  const d=item.geo,s=item.s;
  let r=1,g=1,b=1;if(item.light){const c=s.m.color;r=sqrt(c.r);g=sqrt(c.g);b=sqrt(c.b)}
  for(let i=0;i<d.length;i+=18){
   const ax=d[i],ay=d[i+1],az=d[i+2],bx=d[i+5],by=d[i+6],bz=d[i+7],cx=d[i+10],cy=d[i+11],cz=d[i+12];
   const z=-ax*e[2]-ay*e[6]-az*e[10]-e[14],q=-bx*e[2]-by*e[6]-bz*e[10]-e[14],t=-cx*e[2]-cy*e[6]-cz*e[10]-e[14];
   if(z<.1&&q<.1&&t<.1)continue;
   if(s.reflect)s.refl=abs(ax-bx)+abs(ax-cx)<.001?this.reflX:this.reflZ;
   this.face(s,ax*e[0]+ay*e[4]+az*e[8]+e[12],ax*e[1]+ay*e[5]+az*e[9]+e[13],z,d[i+3],d[i+4],
    bx*e[0]+by*e[4]+bz*e[8]+e[12],bx*e[1]+by*e[5]+bz*e[9]+e[13],q,d[i+8],d[i+9],
    cx*e[0]+cy*e[4]+cz*e[8]+e[12],cx*e[1]+cy*e[5]+cz*e[9]+e[13],t,d[i+13],d[i+14],r*d[i+15],g*d[i+16],b*d[i+17])
  }
 }
 dynamic(o,e){
  const geo=o.geometry,A=geo.attributes,ids=geo.index?.array,p=A.position,uv=A.uv,col=A.color,m=o.material,s=this.surface(m);
  const n=ids?ids.length:p.count;
  if(!o.userData.cpuPos)o.userData.cpuPos=new Float32Array(p.count*3);
  const a=o.userData.cpuPos,pt=this.vec;
  let useBones=o.isSkinnedMesh;
  if(useBones){
    if(!o.userData.sp){o.userData.sp=o.skeleton.bones.map(()=>new T.Matrix4())}
    for(let b=0;b<o.skeleton.bones.length;b++){
      const m=o.userData.sp[b];m.multiplyMatrices(this.viewMatrix,o.skeleton.bones[b].matrixWorld);m.multiply(o.skeleton.boneInverses[b]);
    }
  }
  for(let i=0,j=0;i<p.count;i++,j+=3){
    pt.fromBufferAttribute(p,i).applyMatrix4(useBones?o.userData.sp[A.skinIndex.array[i*4]]:this.mv);
    a[j]=pt.x;a[j+1]=pt.y;a[j+2]=-pt.z
  }
  const l=this.light||new T.Vector3();this.light=l;
  l.set(.398,.754,.526).transformDirection(this.viewMatrix);
  for(let i=0;i<n;i+=3){
   const va=ids?ids[i]:i,vb=ids?ids[i+1]:i+1,vc=ids?ids[i+2]:i+2;
   let ia=va*3,ib=vb*3,ic=vc*3;
   let ax=a[ia],ay=a[ia+1],az=a[ia+2],bx=a[ib],by=a[ib+1],bz=a[ib+2],cx=a[ic],cy=a[ic+1],cz=a[ic+2];
   if(max(az,bz,cz)<.1)continue;
   const dx=bx-ax,dy=by-ay,dz=az-bz,jx=cx-ax,jy=cy-ay,jz=az-cz;
   let nx=dy*jz-dz*jy,ny=dz*jx-dx*jz,nz=dx*jy-dy*jx;
   if(nx*ax+ny*ay-nz*az>0){nx=-nx;ny=-ny;nz=-nz}
   const sun=max(0,(nx*l.x+ny*l.y+nz*l.z)/sqrt(nx*nx+ny*ny+nz*nz+1e-21));
   let light=s.shade?.52+sun*.86:1;
   const boost=m.emissiveIntensity&&m.emissive?.r?m.emissiveIntensity*.26:0;
   let r=sqrt(m.color.r*(col?col.getX(va):1)*light+boost),g=sqrt(m.color.g*(col?col.getY(va):1)*light),b=sqrt(m.color.b*(col?col.getZ(va):1)*light);
   if(m.envMap){
    const rise=max(0,ny/sqrt(nx*nx+ny*ny+nz*nz+1e-20));
    const shine=m.reflectivity>.25?.055+rise*.375:rise*.115;
    r+=shine*.6;g+=shine*.76;b+=shine
   }
   this.face(s,ax,ay,az,uv?uv.getX(va):0,uv?1-uv.getY(va):0,
    bx,by,bz,uv?uv.getX(vb):0,uv?1-uv.getY(vb):0,cx,cy,cz,uv?uv.getX(vc):0,uv?1-uv.getY(vc):0,r,g,b)
  }
 }
 face(s,x,y,z,u,v,X,Y,Z,U,V,p,q,t,a,b,R,G,B){
  const W=this.w,H=this.h,f=this.focus;
  if(min(z,Z,t)<.1){
    let vin=[[x,y,z,u,v],[X,Y,Z,U,V],[p,q,t,a,b]],poly=[];
    for(let i=0;i<3;i++){
      let u=vin[i],v=vin[(i+1)%3];
      if(u[2]>=.1)poly.push(u);
      if((u[2]>=.1)!==(v[2]>=.1)){
       const k=(.101-u[2])/(v[2]-u[2]);
       poly.push([u[0]+k*(v[0]-u[0]),u[1]+k*(v[1]-u[1]),.101,u[3]+k*(v[3]-u[3]),u[4]+k*(v[4]-u[4])])
      }
    }
    for(let i=1;i<poly.length-1;i++)this.face(s,...poly[0],...poly[i],...poly[i+1],R,G,B);
    return
  }
  z=1/z;Z=1/Z;t=1/t;
  x=x*f*z+W*.5;y=H*.5-y*f*z;
  X=X*f*Z+W*.5;Y=H*.5-Y*f*Z;
  p=p*f*t+W*.5;q=H*.5-q*f*t;
  if(min(x,X,p)>=W||max(x,X,p)<0||min(y,Y,q)>=H||max(y,Y,q)<0)return;
  const dx=X-x,dy=Y-y,ex=p-x,ey=q-y,det=dx*ey-ex*dy;
  if((s.face&&det>=0)||abs(det)<.16)return;
  const iz=1/det;
  let tex=null;
  if(s.tex){
    let tw=s.tex[0].w,th=s.tex[0].h,area=abs(((U-u)*(b-v)-(a-u)*(V-v))*tw*th*iz);
    let level=0;while(area>5&&level<s.tex.length-1){area*=.25;level++}
    tex=s.tex[level];
  }
  const dZx=((Z-z)*ey-(t-z)*dy)*iz,dZy=(dx*(t-z)-ex*(Z-z))*iz;
  u*=z;v*=z;U*=Z;V*=Z;a*=t;b*=t;
  const dUx=((U-u)*ey-(a-u)*dy)*iz,dUy=(dx*(a-u)-ex*(U-u))*iz;
  const dVx=((V-v)*ey-(b-v)*dy)*iz,dVy=(dx*(b-v)-ex*(V-v))*iz;
  let x0=x,x1=X,x2=p,y0=y,y1=Y,y2=q,tmp;
  if(y0>y1){tmp=x0;x0=x1;x1=tmp;tmp=y0;y0=y1;y1=tmp}
  if(y0>y2){tmp=x0;x0=x2;x2=tmp;tmp=y0;y0=y2;y2=tmp}
  if(y1>y2){tmp=x2;x2=x1;x1=tmp;tmp=y2;y2=y1;y1=tmp}
  let lo=max(ceil(y0),0),hi=min(H,ceil(y2)),s1=(x1-x0)/(y1-y0||1),s2=(x2-x1)/(y2-y1||1),s3=(x2-x0)/(y2-y0||1);
  const out=this.rgba,depth=this.depth;
  const solid=pack(R*255,G*255,B*255);
  const mirror=s.reflect&&this.skyline?s.refl:null,amount=s.m.name==='Lobbies'?.38:.55;
  const windows=s.m.envMap&&s.m.reflectivity>.3&&this.skyline;
  for(let j=lo;j<hi;j++){
    let xA=x0+(j-y0)*s3,xB=j<y1?x0+(j-y0)*s1:x1+(j-y1)*s2;
    let l=max(0,ceil(min(xA,xB))),r=min(W,ceil(max(xA,xB)));if(l>=r)continue;
    let zz=z+(l-x)*dZx+(j-y)*dZy,uu=u+(l-x)*dUx+(j-y)*dUy,vv=v+(l-x)*dVx+(j-y)*dVy;
    for(let i=j*W+l,end=j*W+r;i<end;i++,zz+=dZx,uu+=dUx,vv+=dVx){
      if(zz<=depth[i])continue;
      let rgb=solid,alpha=s.alpha;
      if(tex){
       let h=uu/zz,k=vv/zz,ux=((h-floor(h))*tex.w)|0,vy=((k-floor(k))*tex.h)|0;
       let c=tex.px[vy*tex.w+ux];
       if((c>>>24)<s.cut)continue;
       rgb=pack((c&255)*R,((c>>8)&255)*G,((c>>16)&255)*B);
       if(mirror){
        const refl=this.skyline.px[this.reflRow[j]+mirror[i-j*W]];
        rgb=blend(rgb,refl,(c>>>24)*amount/255)
       }
       if(alpha<1||s.m.transparent)alpha*=(c>>>24)/255
      }
      if(windows){
       const yy=max(0,min(this.skyline.h-1,Math.floor(this.skyline.h*(.38+2.8*(j/H-.59)))));
       rgb=blend(rgb,this.skyline.px[yy*this.skyline.w+this.reflX[i-j*W]],.43)
      }
      if(zz<.028){
        const g=min(.72,.0000062/(zz*zz+.000004));
        rgb=blend(rgb,0xffe8d8bd,g)
      }
      if(alpha<1)rgb=blend(out[i],rgb,alpha);else depth[i]=zz;
      out[i]=rgb
    }
  }
 }
}
function blend(a,b,k){
 const q=256*k|0,p=256-q;
 return 0xff000000|((((a&0xff00ff)*p+(b&0xff00ff)*q)>>>8)&0xff00ff)|((((a&0xff00)*p+(b&0xff00)*q)>>>8)&0xff00)
}
function roundSize(d){return max(4,round4(d)/10000|0)}
function round4(d){return Math.round(d*10000)}
