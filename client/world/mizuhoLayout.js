// Main composite PLATEAU 2025 feature and the roofs above Wadakura Koji
// and the south porte-cochere. Only the columns are solid at street level.
export const mizuhoId='bldg_82614497-68fa-406f-bdb3-57122df77ceb';
export const mizuhoCanopies=new Set([
 'bldg_f9793478-c291-4f69-a399-16a7bdbe7787',
 'bldg_355ac406-459e-4d80-be5b-df41e5c0cfd0',
 'bldg_427ef32b-2757-4820-ab86-757d3aafdb4d',
 'bldg_75c6b861-3cb3-45f7-a66e-fbf953e31076'
]);
export function mizuhoFrame(b){
 const [[x,z],[x2,z2]]=b.p;
 const angle=-Math.atan2(z2-z,x2-x),c=Math.cos(angle),s=Math.sin(angle);
 const at=(a,d)=>[x+a*c+d*s,z-a*s+d*c];
 const local=([u,v])=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c];
 return {x,z,angle,at,local}
}
// Entry recesses only: glass doors at their back stop walking, and
// the original LOD1 ring is retained for the map and upper storeys.
export const jamb=4.14,doorBack=1.84;
export function mizuhoFootprint(b){
 const {at}=mizuhoFrame(b),p=b.p.slice();
 function recess(X,Z,tx,tz){
  return [[-jamb,0],[-jamb,doorBack],[jamb,doorBack],[jamb,0]]
   .map(([a,d])=>at(X+tx*a-tz*d,Z+tz*a+tx*d))
 }
 p.splice(8,0,...recess(0,23.55,0,-1));
 p.splice(3,0,...recess(41.97,74.19,-1,0));
 p.splice(2,0,...recess(89.46,6.435,0,1),...recess(89.46,63.475,0,1));
 return [{p}]
}
