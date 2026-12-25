// Keep the original quality settings on desktop. iPadOS sometimes advertises
// a desktop UA, so touch points and Mac platform are checked as well.
export function isMobileProfile({userAgent='',platform='',maxTouchPoints=0,coarse=false,width=Infinity,height=Infinity,quality=''}={}){
 if(quality==='desktop')return false;
 if(quality==='mobile')return true;
 return /iPhone|iPad|iPod|Android/i.test(userAgent)||
  (/Mac/i.test(platform)&&maxTouchPoints>1)||(coarse&&Math.min(width,height)<=900);
}
const nav=globalThis.navigator;
export const mobile=isMobileProfile({
 userAgent:nav?.userAgent,platform:nav?.platform,maxTouchPoints:nav?.maxTouchPoints,
 coarse:globalThis.matchMedia?.('(pointer:coarse)').matches,
 width:globalThis.screen?.width,height:globalThis.screen?.height,
 quality:globalThis.location?new URLSearchParams(location.search).get('quality'):''
});
export const profile=Object.freeze(mobile?{
 maxTextureEdge:1024,textureScale:.375,framePixels:520000,pixelRatio:1.25,
 antialias:false,shadows:false,far:420,skyRadius:365,skyWidth:1024,skyHeight:512,
 trafficScale:.35,pedestrians:12,mapRatio:.75,streetTile:120
}:{
 maxTextureEdge:Infinity,textureScale:1,antialias:true,shadows:true,far:660,skyRadius:555,
 skyWidth:2048,skyHeight:1024,trafficScale:1,pedestrians:32,mapRatio:1.5,streetTile:0
});
export function textureSize(width,height,p=profile){
 if(p.textureScale===1)return [width,height];
 // Keep short sign strips and small icons legible. Scale uniformly so atlas
 // UVs and repeat coordinates remain valid.
 const edge=Math.max(width,height);
 const scale=Math.min(1,p.maxTextureEdge/edge,Math.max(p.textureScale,(Math.min(width,height)*3<edge?256:192)/edge));
 return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}
export function frameRatio(w,h,dpr,p=profile){
 return Math.min(dpr,p.pixelRatio,Math.sqrt(p.framePixels/Math.max(1,w*h)));
}
