const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const noop=()=>{};
const canvas={getContext:()=>({canvas,save:noop,restore:noop,translate:noop,scale:noop,
  rotate:noop,fillRect:noop,createRadialGradient:()=>({addColorStop:noop})})};
const document={querySelector:()=>canvas,querySelectorAll:()=>[],createElement:()=>canvas};
const context=vm.createContext({document});
const run=s=>vm.runInContext(s,context);
const source=scripts.map(read).join('\n');
new vm.Script(source);
scripts.slice(0,-1).forEach(s=>run(read(s)));
const {cars,routes,newRun,tick}=run('({cars,routes,newRun,tick})');
function drive(r,seconds,control={gas:true},effect=noop){
  for(let i=0;i<120*seconds&&!r.done;i++)tick(r,control,1/120,effect);
}

test('launch paths, font and three audio assets',()=>{
  assert.equal(scripts.length,7);
  assert.ok(read('src/style.css').includes('../assets/fonts/rush.woff'));
  assert.ok(fs.statSync(path.join(root,'assets/fonts/rush.woff')).size>1000);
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
