// Examples in data/plateau/equipment/README.md. JSON on stdout.
import {bounds, closurePairs, equipment, rooms} from './equipment.mjs';

const [source,mode,...args] = process.argv.slice(2);
const year = Number(source);
const geometry = args.at(-1) === '--geometry';
if (geometry) args.pop();
const [term] = args;
const number = s => s?.trim() && Number.isFinite(Number(s));
const usage = () => {
  throw Error('YEAR (room INDEX | name TEXT | id GML_ID | kind CODE | near X Z R | pairs) [--geometry]');
};
if (![2023,2025].includes(year)) usage();
const print = data => console.log(JSON.stringify(data,null,2));

if (mode === 'pairs') {
  if (args.length || geometry) usage();
  // Stable, line-oriented JSON for reviewing changes one room pair at a time.
  const entries = closurePairs(year).map(item=>JSON.stringify(item));
  console.log('[\n'+entries.join(',\n')+'\n]');
} else {
  const result = {year, axes:['gridX_m','gridZ_m','sourceH_m'], heightVerified:false,
    exitAssignment:null, features:[]};
  const roomData = rooms(year);
  const roomIndex = new Map(roomData.map(r => [r.id, r.index]));
  let filter, spatial = ()=>true;
  if (mode === 'near') {
    if (args.length !== 3 || !args.every(number) || Number(args[2]) < 0) usage();
    const [x,z,radius] = args.map(Number);
    result.selection = 'nearest horizontal vertex within radius, any height';
    spatial = ({vertices}) => vertices.some(([u,v])=>Math.hypot(x-u,z-v)<=radius);
  } else {
    if (args.length !== 1 || !term) usage();
    if (mode === 'room') {
      const room = roomData[Number(term)];
      if (!/^\d+$/.test(term) || !room) usage();
      const {rings,...meta} = room;
      const range = bounds(rings.flat());
      result.room = {...meta, bounds:range, ringCount:rings.length, ...(geometry && {rings})};
      result.sharedBoundaries = closurePairs(year).filter(p=>p.rooms.includes(room.index));
      result.selection = 'XML ownership or intersecting XYZ bounding boxes only';
      spatial = ({owner,vertices}) => {
        if (owner === room.id) return true;
        if (!range) return false;
        return bounds(vertices).every(([lo,hi],i)=>lo<=range[i][1] && hi>=range[i][0]);
      };
    } else if (['name','id','kind'].includes(mode)) {
      filter = row => mode === 'name' ? row.name.includes(term) : row[mode] === term;
    } else usage();
  }
  for (const feature of equipment(year,{filter})) {
    if (!spatial(feature)) continue;
    const {vertices,faces,...meta} = feature;
    result.features.push({...meta,ownerIndex:roomIndex.get(feature.owner)??null,
      bounds:bounds(vertices),faceCount:faces.length,...(geometry && {vertices,faces})});
  }
  if (mode === 'id' && !result.features.length) throw Error('Unknown feature ID: '+term);
  print(result);
}
