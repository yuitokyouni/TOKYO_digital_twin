// A shared, unrotated walking frame. These are model metres, not GIS fixes.
// The 12 doorway meets the west wall of Art Road, 28 m before Babasaki.
// At the station the unpaid hall starts at x=32, with its west opening at z=0.
export const art={x:-13.75,z:-133.5,half:4.25,end:130.5,door:105.5};
export const jr={x:51,z:0,west:32,y:1.6,gate:-4,axis:-14};
export const offset={keiyoGate:jr,tokyoSouth:art};
export function toSouth(id,p){
 const origin=offset[id];
 if(!origin)return p;
 // v20 bookmarks on the superseded crossbar. Keep their side of the junction.
 if(id==='tokyoSouth'&&p.z>art.end)return {...p,x:art.x+p.x,z:0};
 return {...p,x:p.x+origin.x,z:p.z+origin.z}
}
export function fromSouth(p){
 const id=p.x>=jr.west?'keiyoGate':p.x>=art.x-7.5&&p.x<=art.x+7.5&&p.z< -3&&
  (p.z< -76.5||p.x>=art.x-art.half)?'tokyoSouth':'brickWay';
 const origin=offset[id];
 return {id,point:origin?{x:p.x-origin.x,z:p.z-origin.z}:p}
}
// Physical shop fronts, facing south. The map and scenery share this order.
export const stores={
 coffee:[-49.5,-31,'スターバックス'],law:[-65,-23,'ローソン'],sushi:[-82,-22.95,'まんてん鮨']
};
