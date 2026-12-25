import assert from 'node:assert/strict';
import {toPlane,fromPlane,gridToPlane,planeToGrid,gridToGeo,geoToGrid,
 gridBearing,fitSimilarity,projectYaw} from '../client/sim/survey.js';
import {bearing} from '../client/world/realLayout.js';
import {geographic} from '../client/world/walkViews.js';

function near(a,b,tolerance=1e-8){
 assert.ok(Math.abs(a-b)<=tolerance,`${a} differs from ${b} by more than ${tolerance}`)
}
const toleranceMetres=1e-5,degrees=1e-10;
// pyproj.Transformer.from_crs(6668,6677,always_xy=True).transform(lon,lat)
// Independent reference positions, not round trips through the code under test.
const reference=[
 [35.68145,139.7645,-6230.507710773111,-35339.33282765237],
 [35.68070,139.76427,-6251.384859428069,-35422.52473772558],
 [35.679473,139.76153,-6499.500152225308,-35558.47275994077],
 [35.67530,139.76478,-6205.639393198866,-36021.64372879947],
 [35.68733,139.76530,-6157.643184368661,-34687.04378098691],
 [36,139+50/60,0,0],
 [29.31,138.4,-139237.37425984908,-740986.5827938248],
 [37.98,141.11,112154.28054505108,220482.4546000297]
];
for(const [lat,lon,east,north] of reference){
 const plane=toPlane(lat,lon),geo=fromPlane(east,north);
 near(plane.east,east,toleranceMetres);near(plane.north,north,toleranceMetres);
 near(geo.lat,lat,degrees);near(geo.lon,lon,degrees)
}
assert.equal(gridBearing,bearing);
const street=[
 [-7.2,56,-6251.077501491038,-35391.909362222636],
 [-90.25,80,-6337.465529111088,-35395.043464929906],
 [-80,104.5,-6333.465940472585,-35421.2963861527],
 [-207.78,277.9,-6499.493915443009,-35558.50326318239],
 [0,0,-6230.507710773111,-35339.33282765237],
 [-575,-1000,-6545.674564764165,-34229.78364887123],
 [190,760,-6230.561002259864,-36122.66640258539]
];
for(const [x,z,east,north] of street){
 const p=gridToPlane(x,z),q=planeToGrid(east,north);
 near(p.east,east,toleranceMetres);near(p.north,north,toleranceMetres);
 near(q.x,x,toleranceMetres);near(q.z,z,toleranceMetres);
 const {lat,lon}=gridToGeo(x,z),legacy=geographic(x,z),g=geoToGrid(lat,lon);
 near(lat,legacy.lat,degrees);near(lon,legacy.lon,degrees);
 near(g.x,x);near(g.z,z)
}
for(const invalid of [()=>toPlane(139.76,35.68),()=>toPlane(35,80),()=>toPlane('35',139),
 ()=>fromPlane(0,2e6),()=>fromPlane(Infinity,0),()=>geoToGrid(NaN,139),()=>gridToPlane(NaN,0)])
 assert.throws(invalid);

// Local +u north, +v east. Grid +x east, +z south. The fourth point is
// withheld, so a mistake in source order or a mirrored fit cannot hide.
const controls=[{u:0,v:0,x:-80,z:100},{u:30,v:0,x:-80,z:40},{u:0,v:35,x:-10,z:100}];
const probe={u:30,v:35,x:-10,z:40},fit=fitSimilarity(controls);
near(fit.scale,2);near(fit.rotation,-Math.PI/2);near(fit.rms,0);near(fit.maxError,0);
near(fit.check(probe).error,0);near(fit.check({...probe,z:41}).dz,-1);
for(const {u,v,x,z} of [...controls,probe]){
 const p=fit.forward(u,v),q=fit.inverse(x,z);
 near(p.x,x);near(p.z,z);near(q.u,u);near(q.v,v)
}
const noisy=fitSimilarity([...controls,{...probe,x:-9.6}]);
near(noisy.rms,Math.sqrt(.02));near(noisy.maxError,.2);
near(noisy.residuals[0].error,0);near(noisy.residuals[3].dx,-.2);
for(const yaw of [-3,-Math.PI/2,0,Math.PI/2,2.7]){
 const dir=projectYaw(fit.forward,7,16,yaw);
 near(Math.cos(dir),Math.cos(yaw+fit.rotation));near(Math.sin(dir),Math.sin(yaw+fit.rotation))
}
near(projectYaw((u,v)=>({x:2*u,z:v}),0,0,Math.PI/4),Math.atan2(2,1));
assert.throws(()=>projectYaw(()=>({x:1,z:1}),0,0,0),/Collapsed/);
assert.throws(()=>fitSimilarity(controls.slice(0,2)),/three/);
assert.throws(()=>fitSimilarity(controls.map(p=>({...p,u:NaN}))),/finite/);
assert.throws(()=>fitSimilarity(controls.map(p=>({...p,u:1}))),/area/);
assert.throws(()=>fitSimilarity(controls.map(p=>({...p,z:1}))),/area/);
assert.throws(()=>fitSimilarity(controls.map(p=>({...p,v:-p.v}))),/Mirrored/);
console.log('Survey passed: EPSG:6677 reference points, legacy grid, floor fit, holdout and heading.');
