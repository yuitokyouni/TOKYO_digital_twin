// Horizontal registration only. Floor labels and gravity-related heights are
// separate from horizontal projections. Never add an ellipsoid height here.
const {PI,cos,sin,cosh,sinh,asinh,atanh,atan,atan2,hypot,sqrt,abs}=Math;
const rad=PI/180;
export const gridBearing=14*rad;
const co=cos(gridBearing),si=sin(gridBearing);
function finite(...values){
 if(!values.every(Number.isFinite))throw new TypeError('Coordinates must be finite numbers')
}

// Keep the existing PLATEAU street positions and bookmarks in the frame
// defined by scripts/plateau/geo.py. +z points towards the south of the grid.
export function gridToGeo(x,z){
 finite(x,z);
 return {lat:35.68145+(-si*x-co*z)/110950,lon:139.7645+(co*x-si*z)/90520}
}
export function geoToGrid(lat,lon){
 finite(lat,lon);
 const e=(lon-139.7645)*90520,n=(lat-35.68145)*110950;
 return {x:co*e-si*n,z:-si*e-co*n}
}

// JGD2011 / Japan Plane Rectangular CS IX (EPSG:6677), GRS80.
// Official Japanese X is north, Y is east. Use named fields at the boundary.
// Krüger series in the third flattening through n^4, for this local zone.
// https://proj.org/en/stable/operations/projections/tmerc.html
const lon0=139+50/60,f=1/298.257222101,e=sqrt(f*(2-f)),n=f/(2-f);
const factor=.9999*6378137/(1+n)*(1+n**2/4+n**4/64);
const alpha=[
 n/2-2*n**2/3+5*n**3/16+41*n**4/180,
 13*n**2/48-3*n**3/5+557*n**4/1440,
 61*n**3/240-103*n**4/140,
 49561*n**4/161280
];
function correction(xi,eta){
 let dn=0,de=0;
 for(let j=1;j<=alpha.length;j++){
  const u=2*j*xi,v=2*j*eta;
  dn+=alpha[j-1]*sin(u)*cosh(v);
  de+=alpha[j-1]*cos(u)*sinh(v)
 }
 return {dn,de}
}
function project(phi,lambda){
 const t=sinh(asinh(Math.tan(phi))-e*atanh(e*sin(phi)));
 const xi=atan2(t,cos(lambda)),eta=asinh(sin(lambda)/hypot(t,cos(lambda)));
 const {dn,de}=correction(xi,eta);
 return {east:factor*(eta+de),north:factor*(xi+dn)}
}
const originNorth=project(36*rad,0).north;
function inZone(lat,lon){
 // EPSG area of use, including the zone origin. Catches swapped axes.
 if(!(lat>=29.31-1e-9&&lat<=37.98+1e-9&&lon>=138.4-1e-9&&lon<=141.11+1e-9))
  throw new RangeError('Outside EPSG:6677 area of use')
}
export function toPlane(lat,lon){
 finite(lat,lon);inZone(lat,lon);
 const {east,north}=project(lat*rad,(lon-lon0)*rad);
 return {east,north:north-originNorth}
}
export function fromPlane(east,north){
 finite(east,north);
 const a=(north+originNorth)/factor,b=east/factor;
 // In this zone both inverse iterations are contractions. Invert the same
 // series used above, then invert conformal latitude on the ellipsoid.
 let xi=a,eta=b;
 for(let i=0;i<7;i++){
  const {dn,de}=correction(xi,eta);
  xi=a-dn;eta=b-de
 }
 const psi=asinh(sin(xi)/hypot(sinh(eta),cos(xi)));
 let phi=atan(sinh(psi));
 for(let i=0;i<7;i++)phi=atan(sinh(psi+e*atanh(e*sin(phi))));
 const lat=phi/rad,lon=lon0+atan2(sinh(eta),cos(xi))/rad;
 inZone(lat,lon);
 return {lat,lon}
}
export function gridToPlane(x,z){
 const {lat,lon}=gridToGeo(x,z);
 return toPlane(lat,lon)
}
export function planeToGrid(east,north){
 const {lat,lon}=fromPlane(east,north);
 return geoToGrid(lat,lon)
}

// Rotate the sight line too. An oblique ramp or a local nonlinear registration
// can change its heading. For an unbounded similarity, yaw + rotation suffices.
export function projectYaw(project,u,v,yaw){
 finite(u,v,yaw);
 const du=.1*sin(yaw),dv=-.1*cos(yaw);
 const p=project(u-du,v-dv),q=project(u+du,v+dv);
 const dx=q.x-p.x,dz=q.z-p.z;
 finite(dx,dz);
 if(!dx&&!dz)throw new RangeError('Collapsed sight line');
 return atan2(dx,-dz)
}

// Least-squares rotation, uniform scale and translation. Source (u,v) and
// destination (x,z) must use the same handedness. Snapped appearance points
// and safety offsets are not threshold control points.
export function fitSimilarity(controls){
 if(!Array.isArray(controls)||controls.length<3)throw new RangeError('At least three control points required');
 let U=0,V=0,X=0,Z=0;
 for(const {u,v,x,z} of controls){
  finite(u,v,x,z);
  U+=u;V+=v;X+=x;Z+=z
 }
 const count=controls.length;
 U/=count;V/=count;X/=count;Z/=count;
 let uu=0,vv=0,uv=0,xx=0,zz=0,xz=0,ux=0,uz=0,vx=0,vz=0;
 for(const p of controls){
  const u=p.u-U,v=p.v-V,x=p.x-X,z=p.z-Z;
  uu+=u*u;vv+=v*v;uv+=u*v;
  xx+=x*x;zz+=z*z;xz+=x*z;
  ux+=u*x;uz+=u*z;vx+=v*x;vz+=v*z
 }
 const spread=(aa,bb,ab)=>aa*bb-ab*ab>1e-10*(aa+bb)**2;
 if(!spread(uu,vv,uv)||!spread(xx,zz,xz))throw new RangeError('Control points must span an area in both frames');
 if(ux*vz-uz*vx<=0)throw new RangeError('Mirrored or degenerate control pairing');
 const a=(ux+vz)/(uu+vv),b=(uz-vx)/(uu+vv);
 const scale=hypot(a,b),rotation=atan2(b,a);
 function forward(u,v){
  finite(u,v);
  return {x:X+a*(u-U)-b*(v-V),z:Z+b*(u-U)+a*(v-V)}
 }
 function inverse(x,z){
  finite(x,z);
  return {u:U+(a*(x-X)+b*(z-Z))/scale**2,v:V+(a*(z-Z)-b*(x-X))/scale**2}
 }
 function check({u,v,x,z}){
  finite(x,z);
  const pred=forward(u,v),dx=pred.x-x,dz=pred.z-z;
  return {dx,dz,error:hypot(dx,dz)}
 }
 const residuals=controls.map(check);
 const rms=sqrt(residuals.reduce((sum,p)=>sum+p.error**2,0)/count);
 const maxError=residuals.reduce((mx,p)=>Math.max(mx,p.error),0);
 return {forward,inverse,scale,rotation,check,residuals,rms,maxError}
}
