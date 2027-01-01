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
  assert.equal(scripts.length,9);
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
  for(let i=0;i<32;i++)check(run('driverMesh({...looks['+i+'%2],outfit:'+Math.floor(i/2)+'})'));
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

test('driver saves migrate and restore independent wardrobe and hair choices',()=>{
  const check=vm.createContext();
  vm.runInContext(read('src/engine.js')+'\n'+read('src/driver.js'),check);
  const inspect=code=>vm.runInContext(code,check);
  inspect('restoreDrivers({look:{body:1,hair:6,dye:3,skin:4,outfit:7,fabric:0,trim:6}})');
  assert.ok(inspect('look===looks[1]&&look.hair===6&&look.outfit===7&&looks[0].hair!==6'));
  inspect('restoreDrivers({look:{body:0,hair:4,outfit:9,dye:999},looks:[{}, {body:0, hair:1,outfit:11,skin:-1}]})');
  assert.ok(inspect('look===looks[0]&&look.outfit===9&&look.dye===0&&looks[1].body===1&&looks[1].skin===4'));
  assert.ok(inspect('looks[1].hair===1&&looks[1].outfit===11'));
});

test('the two figures retain distinct chest, waist and leg profiles in matching outfits',()=>{
  const [nia,roman]=run('looks.map(p=>driverMesh({...p,hair:0,outfit:0}).array)');
  function extent(verts,y,scale){
    let depth=0,min=Infinity,max=-Infinity;
    // Exclude arms and account for the sideways shift in the standing pose.
    const limit=y===1.09?.18:.25;
    for(let i=0;i<verts.length;i+=10){
      if(Math.abs(verts[i+1]/scale-y)>.014||Math.abs(verts[i])>limit)continue;
      depth=Math.max(depth,-verts[i+2]);min=Math.min(min,verts[i]);max=Math.max(max,verts[i]);
    }
    assert.ok(max>min);
    return {depth,width:max-min};
  }
  assert.ok(extent(nia,1.26,1).depth>extent(roman,1.26,1.047).depth+.015);
  assert.ok(extent(nia,1.09,1).width<extent(roman,1.09,1.047).width);
  assert.ok(extent(roman,.4,1.047).width>extent(nia,.4,1).width);
});

test('studio renders current body and all three views at mobile aspect ratios',()=>{
  let begins=0,draws=0;
  context.preview={canvas:{},release:noop,draw(){draws++},begin(eye,target,fov,state,sun,hero,offset,pose){
    assert.ok([...eye,...target,fov,...pose].every(Number.isFinite));
    assert.ok(eye[2]<0&&pose[2]===1);begins++;
  }};
  for(const [width,height] of [[390,381],[338,266],[465,680]]){
    context.surface={clientWidth:width,clientHeight:height,getContext:()=>({drawImage:noop})};
    run('for(let shot=0;shot<3;shot++) paintAvatar(surface,true,1,{shot,angle:Math.PI/3},look,skyMesh)');
    assert.ok(context.surface.width*context.surface.height<682000);
    assert.ok(Math.abs(context.surface.width/context.surface.height-width/height)<.005);
  }
  assert.equal(begins,9);assert.equal(draws,18);
});

test('each driver keeps colours for each outfit after switching and reloading',()=>{
  const boot=()=>{
    const context=vm.createContext();
    vm.runInContext(read('src/engine.js')+'\n'+read('src/driver.js'),context);
    return code=>vm.runInContext(code,context);
  };
  const before=boot();
  const saved=before(`
    chooseOutfit(13);look.fabric=2;look.trim=8;rememberFabric();
    chooseOutfit(15);look.fabric=3;look.trim=9;rememberFabric();
    look=looks[1];chooseOutfit(13);look.fabric=6;rememberFabric();
    JSON.stringify({looks,look,closets})
  `);
  const after=boot();
  after('restoreDrivers('+saved+')');
  assert.ok(after('look===looks[1]&&look.fabric===6'));
  assert.ok(after('look=looks[0];chooseOutfit(13);look.fabric===2&&look.trim===8'));
  assert.ok(after('chooseOutfit(15);look.fabric===3&&look.trim===9'));
});

test('software fallback draws 3D meshes and clips triangles crossing the camera plane',()=>{
  const {Renderer,Mesh}=run('({Renderer,Mesh})');
  const width=170,height=244;
  let result;
  const ctx={
    createImageData:()=>({data:new Uint8ClampedArray(width*height*4)}),
    putImageData(frame){result=frame.data}
  };
  const renderer=new Renderer({width,height,getContext:type=>type==='2d'?ctx:null});
  assert.ok(renderer.software);
  const start=()=>renderer.begin([0,1,-3],[0,1,0],38,[1,0,0,0],[.5,1,-1],[0,0,0],0,[0,1,1]);
  start();renderer.draw(run('driverMesh({...looks[0],outfit:13})'));renderer.finish();
  assert.ok(result.filter((v,i)=>i%4===3&&v===255).length>1400);
  assert.ok(renderer.depth.every(isFinite));
  start();
  const triangle=new Mesh();
  triangle.tri([-.5,1,-1],[.5,1,-1],[0,1.3,-3.1],'#ff0033');
  renderer.draw(triangle);renderer.finish();
  assert.ok(result.some(v=>v>0));
  assert.ok(renderer.depth.every(n=>n>=0&&n<15));
});
