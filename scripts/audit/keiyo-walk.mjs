// node --expose-gc scripts/audit/keiyo-walk.mjs [--json]
// Start inside the gates (walk.mjs covers the gate crossings). Only turn
// the camera at waypoints. Travel all the way out and back with W held.
import assert from 'node:assert/strict';
import {runProbe} from './continuity.mjs';

function keiyoWalk(assert){
 const south='jrSouth',b2='brickWay',b3='keiyoB3',b4='keiyoB4';
 const east=Math.PI/2,west=-east,north=0,southward=Math.PI,hz=60;
 // Independent route fixtures. Physical lane offsets are in local metres,
 // whereas the B2 overview uses a compressed plan.
 const end={x:137.9822485207101,z:279.12},door={x:211,z:-8};
 const results=[];
 function checkOpening(){
  // Check the rendered tile faces and trim too. The walk mask alone
  // cannot detect a panel drawn across the mouth on either side.
  scene.updateMatrixWorld(true);
  const hall=scene.children.filter(o=>o!==person);
  for(const dx of [-2.25,-1,0,1,2.25,5.5,6.25])for(const sign of [-1,1]){
   const x=door.x+dx,z=door.z-sign*5;
   const eye=new T.Vector3(x,1.65,z);
   const ray=new T.Raycaster(eye,new T.Vector3(0,0,sign),.01,10);
   assert.equal(ray.intersectObjects(hall,true).length,0,'occluded B2 opening at '+x);
   assert.ok(!isBlocked(x,door.z,.278),'blocked B2 opening at '+x);
  }
 }
 for(const [approach,lane,side] of [['south',-.4,-1],['south',.4,1],['central',0,1],['north',0,-1]]){
  const fromSouth=approach==='south',tracks=side>0?'1・2':'3・4';
  const mall='stationConcourse';
  const start=fromSouth?{x:2.5,z:0,yaw:east}:
    {x:150.5,z:approach==='north'?-116.88:-36.26,yaw:east};
  const name=approach+' → '+tracks+' ('+lane+' m)';
  enter(entrances[fromSouth?south:mall],start);
  assert.equal(room.id,fromSouth?south:mall);
  assert.ok(distance(start,human)<1e-6,name+' wrong starting point');
  const changes=[],crossings=[],labels=new Set();
  let frames=0;
  function sample(){
   return {id:room.id,x:human.x,z:human.z,yaw:camYaw,v:human.v,map:mapPosition(room,human,camYaw)};
  }
  function go(to,heading,target){
   const axis=heading===north||heading===southward?'z':'x';
   const sign=heading===east||heading===southward?1:-1;
   camYaw=heading;updateCamera(0,true);
   let p=sample(),count=0;
   while(p.id!==to||sign*(target-p[axis])>pace/(2*hz)+1e-6){
    walk(1/hz);updateCamera(1/hz);frames++;count++;
    const q=sample();
    if(count>8500||!key.has('KeyW')||isBlocked(q.x,q.z,.278)||
     (q.id===p.id&&sign*(q[axis]-p[axis])<1e-6))
     assert.fail(name+' stopped at '+[q.id,q.x,q.z]+' towards '+[to,axis,target]);
    if(q.id===south&&q.z>5)labels.add(locationName());
    if(p.id!==q.id){
     changes.push(q.id);
     assert.equal(q.id,to,name+' unexpected scene');
     if(p.id===mall||q.id===mall){
      assert.ok(Math.abs(distance(p.map,q.map)-q.v/hz)<1e-6,name+' jumped between 1F passages');
      assert.ok(Math.abs(angleDiff(p.yaw,q.yaw))<1e-6,name+' reversed at south turn');
     }else if(p.id===south||q.id===south){
      const [a,b]=p.id===south?[end,door]:[door,end];
      const before=p.x-a.x,after=q.x-b.x;
      const stride=sign*((q.z-b.z)-(p.z-a.z));
      const mapStep=distance(p.map,q.map);
      assert.ok(Math.abs(before-lane)<.031&&Math.abs(after-before)<1e-6,name+' changed lanes');
      assert.ok(Math.abs(stride-q.v/hz)<1e-6&&Math.abs(p.v-q.v)<1e-6,name+' lost stride');
      assert.ok(Math.abs(angleDiff(p.yaw,q.yaw))<1e-6,name+' camera reversed');
      assert.ok(Math.abs(angleDiff(p.map.yaw,q.map.yaw))<.001,name+' map reversed');
      assert.ok(mapStep<.16,name+' map marker jumped '+mapStep);
      crossings.push({frame:frames,from:p.id,to:q.id,before,after,stride,mapStep});
     }
    }
    p=q;
   }
   updateUI();
   assert.ok(Math.abs(target-p[axis])<.031,name+' missed '+[to,axis,target]);
  }
  key.clear();key.add('KeyW');
  if(fromSouth){go(south,east,10);go(south,north,-15.2)}
  else{
   go(mall,east,158);go(mall,southward,51.5);go(mall,west,149.5);
   go(south,southward,-15.2);go(south,east,10)
  }
  go(south,east,end.x+lane);
  go(b2,southward,0);
  if(!results.length)checkOpening();
  assert.match(locationName(),/改札内.*B2/);
  go(b3,west,114.36);
  go(b3,side>0?southward:north,side*9.6);
  go(b4,east,54);
  assert.ok(locationName().includes(tracks+'番線 B4'),name+' wrong platform');
  go(b3,west,114.36);
  go(b3,side>0?north:southward,0);
  go(b2,east,door.x+lane);
  go(south,north,-15.2);
  go(south,west,10);
  if(fromSouth){go(south,southward,0);go(south,west,start.x)}
  else{
   go(south,west,5.5);go(mall,north,51.5);go(mall,east,158);
   go(mall,north,start.z);go(mall,west,start.x)
  }
  key.clear();
  assert.ok(distance(start,human)<.043,name+' failed to return');
  const sequence=[b2,b3,b4,b3,b2,south];
  assert.deepEqual(changes,fromSouth?sequence:[south,...sequence,mall],name);
  for(const marker of ['1F','B1','1/3','2/3','3/3','B2'])
   assert.ok([...labels].some(s=>s.includes(marker)),name+' missed '+marker);
  results.push({name,frames,changes,crossings,labels:[...labels]});
 }
 // At rest: two forward lanes, one reverse lane and an ordinary side aisle.
 for(const z of [60,120,190])for(const [dx,speed] of [[-1.84,-.86],[0,.86],[1.84,.86],[3.44,0]]){
  enter(entrances[south],{x:end.x+dx,z,yaw:0});
  for(let i=0;i<hz;i++)walk(1/hz);
  assert.ok(Math.abs(human.z-z-speed)<1e-6,'unexpected belt speed '+[z,dx,human.z-z]);
 }
 return {hz,results};
}

const report=await runProbe(keiyoWalk,null,assert);
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else for(const r of report.results)console.log('Keiyo paid round trip:',r.name,r.frames,'frames,',
 r.changes.length,'scene changes, max transfer map step',Math.max(...r.crossings.map(c=>c.mapStep)).toFixed(3),'m');
