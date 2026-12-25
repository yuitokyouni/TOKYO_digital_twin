// West edge of the PLATEAU polygon. Only the three central bays
// are open at grade. The office approach in the 2024 plan is separate.
export const firstId='bldg_c18c40a7-fd39-40f9-a503-09e3a56215ff';
export const pitch=5.91,pier=1.98,depth=5.42;
export function hibiyaAxis(p){
 const [ax,az]=p[0],[bx,bz]=p.at(-1),width=Math.hypot(bx-ax,bz-az);
 const x=(ax+bx)/2,z=(az+bz)/2,ux=(bx-ax)/width,uz=(bz-az)/width;
 return {x,z,width,rotation:Math.atan2(-uz,ux),
  point:(s,d)=>[x+s*ux+d*uz,z+s*uz-d*ux]}
}
// BELCA B196 p.5. Fit the public N/S passage between the window
// axes. Coordinates are estimates relative to the west colonnade.
export const axis=52.2,half=2.62,porch=27.7;
export function hibiyaFootprint({p}){
 const {point}=hibiyaAxis(p),edge=pitch*1.5-pier/2;
 // Clockwise from SW to NW. The two central piers remain solid below.
 const w=axis-half,e=axis+half;
 const at=points=>points.map(([s,d])=>point(s,d));
 const north=point(-33.89,e),south=point(33.89,e);
 return [{p:[p[0],...at([[-33.89,36],[-porch,36],[-porch,w],[porch,w],[porch,36],[33.89,36]]),
    p.at(-1),point(edge,0),point(edge,depth),point(-edge,depth),point(-edge,0)]},
  {p:[north,...p.slice(1,-1),south,...at([[7.5,e],[7.5,63.3],[-7.5,63.3],[-7.5,e]])]},
  ...[-pitch/2,pitch/2].map(u=>({p:[point(u-pier/2,0),point(u+pier/2,0),
   point(u+pier/2,3.1),point(u-pier/2,3.1)]}))]
}
