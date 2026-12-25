// PLATEAU local-grid ring. Public pilotis in the north-west corner is
// evidenced by MEC's July 2024 renewal release; cut dimensions estimated
// from the operator's 1F plan, not a measured architectural drawing.
export const shinTokyoId='bldg_dc9a2856-a179-4795-9ce5-f9169aa59cbd';
export const notchU=.115,notchV=.073;
export function shinTokyoAt(p,u,v){
 const [a,b,c,d]=p;
 return [0,1].map(i=>(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v)
}
export function shinTokyoFootprint(b){
 const p=b.p,at=(u,v)=>shinTokyoAt(p,u,v);
 return [{...b,p:[at(notchU,0),p[1],p[2],p[3],at(0,notchV),at(notchU,notchV)]}]
}
