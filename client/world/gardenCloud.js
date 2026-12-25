import {surface} from './marunouchi.js';

// The cloud hangs just in front of the curtain wall on Hibiya-dori.
// Keep its silhouette cut out, including in the shadow pass.
export function salesforce(){
 const m=surface('garden-salesforce',512,360,paintCloud);
 m.alphaTest=.4;return m
}
// The indoor renderer disposes of its own texture after each visit.
export function paintCloud(g){
  const sky=g.createLinearGradient(110,345,391,0);
  sky.addColorStop(0,'#062546');sky.addColorStop(.62,'#005383');sky.addColorStop(1,'#00a2c7');
  const lobes=[[132,120,97],[272,113,79],[390,184,99],[310,243,64],[209,256,82],[101,216,82]];
  for(const [edge,color] of [[11,'#95a7a6'],[8,'#f4f5ea'],[0,sky]]){
   g.fillStyle=color;
   for(const [x,y,r] of lobes){g.beginPath();g.arc(x,y,r+edge,0,Math.PI*2);g.fill()}
  }
  g.textAlign='center';g.fillStyle='#f6ffff';
  g.font='500 78px "DejaVu Sans",Arial,sans-serif';g.fillText('salesforce',254,212,377)
}
