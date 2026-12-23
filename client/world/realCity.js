import * as T from '../lib/three.js';
import {marunouchi} from './marunouchi.js';
import {hotel} from './hotels.js';
import {nijubashi} from './nijubashi.js';
import {meiji} from './meiji.js';
import {industrialClub,clubId,rearPodium} from './industrialClub.js';
import {plateauTowers} from './plateauTowers.js';
import {streetBase,skyline} from './skyline.js';
import {fireStation} from './fireStation.js';
import {otemachiBuilding} from './otemachiBuilding.js';
import {marunouchiPolice} from './marunouchiPolice.js';
import {maru2} from './maru2.js';
import {brickSquare} from './brickSquare.js';
import {brickId} from './brickLayout.js';
import {parkBuilding,otemachiOne} from './otemachiOne.js';
import {jaKeidanren} from './jaKeidanren.js';
import {otemon} from './otemon.js';
import {parkEast} from './parkEast.js';
import {tokiaFins,worksite} from './daimyo.js';
import {mitsubishi,yusen} from './hibiyaEast.js';
import {financial} from './financial.js';
import {sankei} from './sankei.js';
import {yomiuri} from './yomiuri.js';
import {tokyoKaikan} from './tokyoKaikan.js';
import {buildings,forumBridgeIds} from './realLayout.js';

// The walkable landmarks retain their hand-modelled entrances. Align each
// local facade with its measured parcel. The source rings remain on the map.
export function realCity(scene,block,low){
 const exteriors=new Map([
  [brickId,brickSquare],
  ['bldg_29ca007f-3bd3-47e3-b095-01327f59a843',jaKeidanren],
  ['bldg_1e9efa0d-2c7c-482b-875c-9f78eb9b52d9',parkEast],
  ['bldg_2990b54b-2ad4-4cd5-b928-5527bc049def',worksite],
  ['bldg_ec99485a-a1f8-4ab5-b48f-1019c2e10719',worksite],
  ['bldg_1adfa46d-3feb-43f0-8a3c-2bfaa870eff7',otemachiOne],
  ['bldg_e910fbe9-acc8-4f69-8366-bee646e919e4',mitsubishi],
  ['bldg_7a92e54b-cdea-47c4-9683-142a236630a9',yusen],
  ['bldg_90f04ac4-df4e-4503-a665-40079e85be0d',financial],
  ['bldg_71e4dcdd-bbe2-48b3-a99c-b86d3e947d04',financial],
  ['bldg_1902e359-929f-4304-a0f6-a4de2199a601',financial],
  ['bldg_97e17e9d-01c5-41bb-8bad-6f966fdc4ffa',financial],
  ['bldg_533de33e-2ae6-44e7-92ee-7942addcc7cc',financial],
  ['bldg_9f3020a1-7680-40f3-ac8f-1e6784e5cde7',marunouchiPolice],
  ['bldg_85342bfb-6e90-45f2-8d90-5020dbf30d87',fireStation],
  ['bldg_093a46c0-d34a-4466-954e-28c568a748c0',otemachiBuilding],
  ['bldg_39bebf14-baf1-44d3-a45a-f83f590af963',tokyoKaikan],
  ['bldg_227112bf-63cf-4577-b366-57149d10316b',sankei],
  ['bldg_cf6b60c2-d011-4a24-ba10-60e9dea14cf7',yomiuri]
 ]);
 // Hand-built towers already cover all floors. Do not draw the automatic
 // storefront or a second PLATEAU mesh on top of those walls.
 for(const [id,draw] of exteriors){
  const feature=buildings.find(b=>b.id===id);
  if(feature)draw(scene,block,feature)
 }
 const base=buildings.filter(b=>!b.custom&&!exteriors.has(b.id)&&!forumBridgeIds.has(b.id)&&b.id!=='bldg_8549e3e7-9619-49c2-9d3c-88d63fab4629').map(streetBase);
 const park=base.find(b=>b.id==='bldg_884a45d1-dbd4-405f-9cdf-b7e04ad964f5');
 if(park)parkBuilding(scene,block,park);
 const gate=base.find(b=>b.id==='bldg_768ebcc0-2ca0-4148-a614-00d29b3449db');
 if(gate)otemon(scene,block,gate);
 const two=base.find(b=>b.id==='bldg_40c858e0-1b52-460b-87e7-30595af73a6b');
 if(two)maru2(scene,block,two);
 const materials=plateauTowers(scene,base.filter(b=>b!==two&&b!==park&&b!==gate).map(b=>b.id===clubId?rearPodium(b):b),low);
 industrialClub(scene,block);
 skyline(scene,base,materials);
 tokiaFins(scene,block);
 // A long roof crosses the street over the railway. Keep the road open underneath.
 const bridge=new T.Group();bridge.position.y=6;
 plateauTowers(bridge,buildings.filter(b=>b.custom==='overpass').map(b=>({...b,h:b.h-6,far:true})),low,materials);
 scene.add(bridge);
 for(const [id,x,z,sx,sz,turn,sy] of [
  ['maru',-49,56,1.53,1.84,1,1.49],
  ['shin',-47,-119.5,1.48,1.94,1,1.49],
  ['kitte',66,174,1.91,1.64,2,1.71],
  ['museum',-36.5,353,.89,.84,0,1],
  ['forum',114,524,1.34,3.89,1,1.28],
  ['palace',-374,-268,1.61,1.13,-1,1.37],
  ['hoshinoya',-124,-689,.541,1.14,1,1.16]
 ]){
  const group=new T.Group();group.scale.set(sx,sy,sz);group.position.set(x,0,z);
  const register=(u,v,w,h)=>block(x+u*sx,z+v*sz,w*sx,h*sz);
  const build=id==='palace'||id==='hoshinoya'?hotel:marunouchi;
  build(group,register,id,0,0,turn*Math.PI/2,-.009);scene.add(group)
 }
 meiji(scene,block,'village',-164.5,313,87,120);
 meiji(scene,block,'walk',-161.5,182,89,104);
 nijubashi(scene,block)
}
