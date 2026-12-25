// The sky texture is painted from a continuous horizontal cloud field. Every
// texel refers to the actual direction of the ray; all azimuths meet at zenith.
// Dimensions are powers of two for both the GL and software renderer.
export const SKY_THETA=Math.PI*.525;
export const SKY_WIDTH=2048, SKY_HEIGHT=1024;
const TAU=2*Math.PI;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)};
export function skyPixels(canvas,noise){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),a=img.data;
 function value(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz;
  const s=u*u*(3-2*u),t=v*v*(3-2*v);
  const x0=ix&255,x1=(ix+1)&255,z0=(iz&255)*256,z1=((iz+1)&255)*256;
  return mix(mix(noise[z0+x0],noise[z0+x1],s),mix(noise[z1+x0],noise[z1+x1],s),t);
 }
 // Large connected banks of summer cumulus, with irregular small lobes
 // along their edges. Domain warping removes the grid pattern of value noise.
 function density(x,z){
  const dx=(value(x*.49+8.1,z*.49+21.4)-.5)*1.18;
  const dz=(value(x*.49+42.3,z*.49-17.6)-.5)*1.18;
  x+=dx;z+=dz;
  return value(x,z)*.58+value(x*2.08+31.7,z*2.08-19.4)*.247+
   value(x*4.17-8.4,z*4.17+35.5)*.112+value(x*8.31+17.1,z*8.31+63.8)*.045+
   value(x*16.7+73.2,z*16.7-24.1)*.016;
 }
 const cos=new Float64Array(w),sin=new Float64Array(w);
 for(let x=0;x<w;x++){const p=TAU*(x+.5)/w;cos[x]=-Math.cos(p);sin[x]=Math.sin(p)}
 for(let y=0;y<h;y++){
  const theta=(y+.5)*SKY_THETA/h,el=Math.cos(theta),horizontal=Math.sin(theta);
  // Start the sky gradient at the hazy horizon; blue increases gradually.
  const bl=Math.pow(Math.max(0,el),.56);
  const R=mix(205,53,bl),G=mix(228,128,bl),B=mix(243,207,bl);
  // Angularly distant clouds become lighter and disappear into haze.
  // Clamping the sampled distance at the horizon prevents aliasing.
  const clarity=smooth(.09,.48,el),dist=horizontal/Math.max(el,.07)*4.3;
  for(let x=0;x<w;x++){
   const i=4*(y*w+x);
   const px=51.6+cos[x]*dist,pz=126.7+sin[x]*dist;
   let alpha=0,lit=1;
   if(clarity>0){
    const f=density(px,pz),shape=smooth(.527,.632,f);
    if(shape>0){
     // Estimate the lit rim and the rounded underside from the density field.
     const toward=density(px+.10,pz+.135);
     const edge=clamp((f-toward)*8+.52);
     const thick=smooth(.556,.718,f);
     lit=clamp(.85+.23*edge-.35*thick,.48,1);
     alpha=shape*clarity*.98;
    }
   }
   const cloudR=mix(150,255,lit),cloudG=mix(173,255,lit),cloudB=mix(197,255,lit);
   a[i]=mix(R,cloudR,alpha);a[i+1]=mix(G,cloudG,alpha);a[i+2]=mix(B,cloudB,alpha);a[i+3]=255;
  }
 }
 // A sphere's north pole is one point, including its UV seam.
 for(let x=1;x<w;x++)for(let k=0;k<4;k++)a[x*4+k]=a[k];
 ctx.putImageData(img,0,0);
}
