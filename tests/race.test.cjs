const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const noop=()=>{};
const context=vm.createContext();
const run=s=>vm.runInContext(s,context);
const source=scripts.map(read).join('\n');
new vm.Script(source);
scripts.slice(0,-2).forEach(s=>run(read(s)));
const {cars,routes,newRun,tick}=run('({cars,routes,newRun,tick})');
function drive(r,seconds,control={gas:true},effect=noop){
  for(let i=0;i<120*seconds&&!r.done;i++)tick(r,control,1/120,effect);
}

test('launch paths, shaders and three audio assets',()=>{
  assert.equal(scripts.length,8);
  assert.ok(read('src/engine.js').includes("getContext('webgl2'"));
  assert.ok(read('src/style.css').includes('.touch #touch'));
  for(const name of ['skyline','neon','motor'])
    assert.ok(fs.statSync(path.join(root,'assets/audio',name+'.mp3')).size>25000);
});

test('24 selectable car configurations and 12 starting locations',()=>{
  assert.equal(new Set(cars.map(c=>c.name)).size,24);
  assert.equal(new Set(routes.map(r=>r[0])).size,12);
  for(let i=0;i<24;i++){
    const r=newRun(2,i%12,i);
    drive(r,14);
    assert.ok(r.speed>50&&r.speed<=cars[i].max/3.6);
    assert.ok(Number.isFinite(r.x)&&Math.abs(r.x)<=5.25);
  }
});

test('sprint countdown, opponents, finish and clock stop',()=>{
  const r=newRun(1,3,0);
  assert.equal(r.traffic.length,5);
  drive(r,2);assert.equal(r.z,0);
  drive(r,130,{gas:true,nitro:true});
  assert.ok(r.done);assert.equal(r.z,5000);assert.ok(r.rank>=1&&r.rank<=6);
  const t=r.time;tick(r,{},1/120,noop);assert.equal(r.time,t);
});

test('cruise covers a full scenery cycle with no opponents',()=>{
  const r=newRun(2,11,0);
  drive(r,420);
  assert.ok(r.sector>=12);assert.equal(r.done,false);assert.equal(r.traffic.length,0);
});

test('endless traffic is bounded, spaced, and continues after idling',()=>{
  const r=newRun(0,0,4);
  drive(r,120,{});
  for(let i=0;i<300;i++){
    drive(r,1,{gas:true,left:i%4===0,right:i%4===2});
    assert.ok(r.traffic.length<=12);
    for(let j=1;j<r.traffic.length;j++)assert.ok(r.traffic[j].z-r.traffic[j-1].z>65);
  }
  assert.ok(r.z>5000&&r.passed>0&&!r.done);
});

test('steering, boost consumption, braking and recharge',()=>{
  const r=newRun(2,0,0);
  drive(r,1,{nitro:true,right:true});
  assert.ok(r.x>0&&r.fuel<100&&r.boost);
  const fuel=r.fuel;
  drive(r,2,{brake:true});
  assert.equal(r.speed,0);assert.ok(r.fuel>fuel&&!r.boost);
});

test('impacts cost speed, close passes award fuel',()=>{
  const events=[];
  for(const x of [0,2.45]){
    const r=newRun(0,0,0);r.speed=75;r.fuel=40;
    r.traffic.push({z:5,x,speed:28});
    drive(r,.15,{gas:true},e=>events.push(e));
    if(x===0)assert.ok(r.speed<28);
    else assert.ok(r.near===1&&r.fuel>58);
  }
  assert.deepEqual(events,['hit','pass']);
});

test('3D bodywork, wheel meshes and driver presets have finite vertices',()=>{
  const check=mesh=>{
    assert.ok(mesh.array.length>3000);
    assert.equal(mesh.array.length%30,0);
    assert.ok(mesh.array.every(Number.isFinite));
  };
  check(run('buildWheel()'));
  for(let i=0;i<24;i++)check(run('buildBody(cars['+i+'])'));
  for(let i=0;i<32;i++)check(run('look.body='+i+'%2; look.outfit='+Math.floor(i/2)+';driverMesh()'));
});

test('all routes produce bounded 3D segments and mobile camera frames',()=>{
  const geometry=run('({buildSegment,road,terrain})');
  for(let i=0;i<12;i++){
    const g=geometry.buildSegment(i,i);
    assert.ok(g.array.every(Number.isFinite));
    assert.ok(g.array.byteLength<4500000);
  }
  run('let chosen=0,course=0;');
  let frames=0;
  const renderer={canvas:{},release:noop,draw:noop,begin(eye,target,fov){
    assert.ok([...eye,...target,fov].every(Number.isFinite));
    assert.ok(fov>10&&fov<150);frames++;
  }};
  for(const [width,height] of [[360,800],[844,390],[1920,1080]]){
    renderer.canvas={width,height};
    geometry.road(null,1,renderer);
    for(let i=0;i<3;i++){
      run('view='+i);
      const r=newRun(1,0,0);r.z=4888+i*95;r.speed=96;
      geometry.road(r,2,renderer);
      assert.ok(geometry.terrain.size<=7);
    }
  }
  assert.equal(frames,12);
});
