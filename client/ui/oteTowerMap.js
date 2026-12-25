// B1 is a separate level. Do not superpose the B2 shop aisle or its IC gates.
// The three zooms keep grid north and the walker's real east/south position.
import {gardenBench,upperBoundary,upperWalk,plazaWalk,upperLanes} from '../sim/oteTower.js';
import {gridBearing} from '../sim/survey.js';
export function towerMap(c,x,z,zoom,{line,text,marker,ink,muted,paper,water,gold,localYaw}){
 const scale=[12.2,17,10.5][zoom],close=zoom===1;
 const cx=close?Math.max(-42,Math.min(-28,x)):-35;
 const cz=close?Math.max(-464,Math.min(-454,z)):-460;
 const xy=([a,b])=>[375+(a-cx)*scale,473+(b-cz)*scale];
 text('大手町タワー B1',30,48,32,paper,'left');
 text('OOTEMORI',352,48,25,muted,'left');
 text('推定',565,48,19,gold);
 const dx=-Math.sin(gridBearing),dz=-Math.cos(gridBearing);
 line(water,3,[652-16*dx,47-16*dz],[652+19*dx,47+19*dz]);
 line(water,3,[652+8*dx+8*dz,47+8*dz-8*dx],[652+19*dx,47+19*dz],[652+8*dx-8*dz,47+8*dz+8*dx]);
 text('北',695,47,23,water);
 line('#406170',2,[30,90],[720,90]);
 c.save();c.beginPath();c.rect(0,97,750,763);c.clip();
 c.beginPath();
 for(const point of upperBoundary)c.lineTo(...xy(point));
 c.closePath();c.fillStyle='#385665';c.fill();c.strokeStyle='#638796';c.lineWidth=2;c.stroke();
 const [a,b]=xy([-54,-476]);
 c.fillStyle='#234943';c.fillRect(a,b,18*scale,21*scale);
 const [l,r,n,s]=gardenBench;
 c.fillStyle='#91b596';c.fillRect(...xy([l,n]),(r-l)*scale,(s-n)*scale);
 text('大手町の森',...xy([-45,-465.5]),22,'#a0dab6');
 text('ファミリーマート',...xy([-21,-456]),18,muted);
 text('さくら薬局',...xy([-21,-447]),18,muted);
 text('森のプラザ',...xy([-27,-487]),22,paper);
 const [px,py]=xy([-19,-466]);
 text('B2 へ',px,py+12,19,gold);
 for(const lane of upperLanes)line('#527181',scale*1.58,...lane.map(xy));
 c.setLineDash([9,6]);
 for(const path of [plazaWalk,upperWalk,...upperLanes])line(gold,4,...path.map(xy));
 c.setLineDash([]);
 marker(...xy([x,z]),localYaw,.9);
 c.restore();line('#406170',2,[30,866],[720,866]);
 text('地下鉄 大手町駅へは森のプラザから B2 へ',30,909,21,paper,'left');
 line(muted,2.5,[716-5*scale,915],[716-5*scale,924],[716,924],[716,915]);
 text('約 5 m',716-2.5*scale,899,19,muted)
}
