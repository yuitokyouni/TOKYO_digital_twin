// The saved room coordinates predate these estimated bends. Keep them as
// construction coordinates for the floor mask and fixtures. One deformation
// drives the mesh, physical stride, follow camera, map and comparison tool.
// [local station, street x, street z, transverse x, transverse z] in metres.
// FloorSurface 258, 55, 599 and 383 (2023). Interpolation, exit identities
// and the continuation south of the stairs remain estimates.
export const sections=[
 [280,-222,582],[330,-227,632],[342,-227,644],[351,-228.1,653],[362,-229.33,664],[364,-229.40,666],
 [367.6,-229.45,669.615],[371,-231.60,673],[395,-233.3,697],
 [404,-230.32,706],[413,-230.20,715],[418.8,-229.85,720.88],
 [420.215,-230.25,722.28],[427,-233.70,735],[439,-237.75,750],
 [448,-239.72,763.93,.991,.137],[450,-239.99,765.914,.991,.137],[452,-240.26,767.898,.991,.137],
 // C09 goes southwest, turns left into the stair lobby, then right.
 [456,-247.75,780],[458,-249.2,784.5],[459.25,-249.15,786.8],
 [462,-243.65,789.28],[463,-244.36,790.9,.96,.25],
 [465,-246.204,795.374,.931,.367],[466.76,-247.268,798.071,.931,.367],
 [467.72,-247.817,799.466,.931,.367],[469.48,-248.794,801.941,.931,.367],
 [474,-252.25,807.72,.59,.233],[484.48,-256.855,819.51,.567,.224],
 [486.24,-257.825,821.965,.567,.224],[487.2,-258.375,823.36,.567,.224],
 [488.96,-259.315,825.755,.567,.224],[489,-259.33,825.795,.567,.224],
 [493,-261,830],[501,-264,837.5],[526,-273.2,860.8]
];
function axis(x,z){
 let i=1;
 while(i<sections.length-1&&sections[i][0]<z)i++;
 const [a,u,v,ux=1,uz=0]=sections[i-1],[b,s,t,sx=1,sz=0]=sections[i],k=(z-a)/(b-a);
 return [u+(s-u)*k+x*(ux+(sx-ux)*k),v+(t-v)*k+x*(uz+(sz-uz)*k)]
}
export function hibRender(x,z){
 if(z<=280)return [x,z];
 let [a,b]=axis(x,z);
 // Detached flights keep their own bearings instead of inheriting bends
 // in the parallel through corridor. The branch mouth is shared.
 // The H08 gate bay extends 2.64 m behind its fare line (x=5).
 // Its back stays east of the C09 wall (x=2.25), in the H08 chart.
 // Tolerate floating-point drift on panels exactly at the dividing wall.
 if(x>3.25001||(z>=471.5&&z<=481&&x>2.30)){
  // Y18 keeps its original dimensions east of the facing gates.
  if(x>12&&z>=342&&z<=352)return [x-5,z];
  if(z>367.6&&z<377){
   a=-229.45+x-.030*(z-367.6);b=669.615+(z-367.6)
  }else if(z>416&&z<422){
   b-=.0197*(x-3.25)
  }else if(z>=438&&z<=481){
   a=-239.99+.991*x-.135*(z-450);
   b=765.914+.992*(z-450)+.137*x
  }
 }
 return [a+222,b-302]
}
// Solve in the walker's chart only. Searching for the nearest axis would
// jump to a parallel staircase or bypass a wall on a hairpin.
export function hibMove(x,z,dx,dz){
 const [a,b]=hibRender(x,z),eps=.0001;
 let u=x,v=z;
 for(let i=0;i<6;i++){
  const [p,q]=hibRender(u,v),ex=a+dx-p,ez=b+dz-q;
  if(Math.abs(ex)+Math.abs(ez)<1e-7)break;
  const [l,m]=hibRender(u+eps,v),[r,s]=hibRender(u,v+eps);
  const det=(l-p)*(s-q)-(m-q)*(r-p);
  if(det<1e-10)return [x,z];
  u+=eps*(ex*(s-q)-ez*(r-p))/det;
  v+=eps*(ez*(l-p)-ex*(m-q))/det
 }
 const [j,k]=hibRender(u,v);
 return Math.hypot(j-a-dx,k-b-dz)<.001?[u,v]:[x,z]
}
