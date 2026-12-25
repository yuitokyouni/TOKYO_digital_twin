import {CanvasTexture} from '../lib/three.js';
import {mobile,textureSize} from './profile.js';

// Existing painters use exact pixel coordinates (including getImageData and
// self-copying atlases). Paint once, downsample immediately, and release the
// large temporary backing store before constructing the next texture.
export function canvasTexture(canvas){
 if(!mobile)return new CanvasTexture(canvas);
 const [w,h]=textureSize(canvas.width,canvas.height);
 if(w===canvas.width&&h===canvas.height)return new CanvasTexture(canvas);
 const small=document.createElement('canvas');small.width=w;small.height=h;
 const ctx=small.getContext('2d');
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(canvas,0,0,w,h);
 canvas.width=canvas.height=1;
 return new CanvasTexture(small);
}
