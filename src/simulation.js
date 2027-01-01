// The simulation runs at 120 Hz independent of the rendering rate.
const lanes=[-4,0,4],chunk=2200;
const modeNames=['Endless','Sprint','Cruise'];
const finish=5000;
function newRun(mode,route,id){
  const traffic=[];
  const run={mode,route,id,z:0,x:0,speed:0,turn:0,fuel:100,boost:false,brake:false,
    traffic,time:mode===1?-3:0,passed:0,near:0,cool:0,banner:'',ttl:0,rank:6,
    peak:0,sector:0,done:false,spawn:45,rng:random(774+route*41)};
  if(mode===1){
    for(let i=0;i<5;i++)traffic.push({
      id:(id+i*5+2)%cars.length,z:9+i*10,x:lanes[i%3],speed:0,vmax:70+i*4.7,acc:10+i*.52
    });
  }
  return run;
}
function announce(run,label,seconds=1){
  run.banner=label;run.ttl=seconds;
}
function tick(r,keys,dt,effect){
  if(r.done)return;
  const oldTime=r.time;
  r.time+=dt;
  if(oldTime<0&&Math.ceil(-oldTime)!==Math.ceil(-r.time))effect('count');
  if(r.time<0)return;
  if(oldTime<0)announce(r,'Go!');
  const c=cars[r.id],max=c.max/3.6;
  const steer=Number(!!keys.right)-Number(!!keys.left);
  r.cool=Math.max(0,r.cool-dt);r.ttl-=dt;
  r.brake=keys.brake;
  if(!keys.nitro||r.fuel>20)r.empty=false;
  const boost=keys.nitro&&!r.empty&&!keys.brake&&r.fuel>0;
  if(boost&&!r.boost)effect('boost');
  r.boost=boost;
  r.fuel=clamp(r.fuel+dt*(boost?-29:r.speed>5?4.3:0),0,100);
  if(!r.fuel)r.empty=true;
  let a=keys.brake?-32:boost?22:keys.gas?c.acc*(1-.63*r.speed/max):-5-r.speed*.047;
  if(r.speed>max&&!boost)a=Math.min(a,-12);
  r.speed=clamp(r.speed+a*dt,0,boost||r.speed>max?max+19:max);
  r.peak=Math.max(r.peak,r.speed);
  r.turn+=(steer-r.turn)*dt*11;
  const push=curve(r.z)*r.speed*r.speed*.14;
  r.x+=dt*(r.turn*(c.grip+r.speed*.032)*clamp(r.speed/11)-push);
  if(abs(r.x)>5.25){
    if(r.cool<=0&&r.speed>10){effect('hit');r.cool=.68;r.speed*=.77;announce(r,'Guardrail',.65)}
    r.x=clamp(r.x,-5.21,5.21);
    r.speed=Math.max(0,r.speed-28*dt);
  }
  const old=r.z;
  r.z+=r.speed*dt;
  if(r.mode===0){
    // Spawn in the moving traffic frame. Equal speeds preserve the separation
    // between rows, even during a long stop or a very long session.
    r.traffic=r.traffic.filter(v=>v.z>r.z-12&&v.z<r.z+650);
    if(!r.traffic.length&&r.spawn>r.z+480)r.spawn=r.z+100;
    r.spawn+=28*dt;
    while(r.spawn<r.z+480){
      r.traffic.push({id:floor(r.rng()*cars.length),x:lanes[floor(r.rng()*3)],z:r.spawn,speed:28});
      r.spawn+=66+r.rng()*75;
    }
  }
  for(const v of r.traffic){
    const before=v.z-old;
    if(r.mode===1)v.speed=Math.min(v.vmax,v.speed+v.acc*(1-.56*v.speed/v.vmax)*dt);
    v.z+=v.speed*dt;
    const gap=v.z-r.z,dx=abs(v.x-r.x);
    if(abs(gap)<4.3&&dx<1.99&&before>=0&&r.speed>v.speed&&!r.cool){
      r.speed=Math.max(0,v.speed*.78);
      r.cool=.85;effect('hit');announce(r,'Impact',.65);
      r.x=clamp(r.x+(r.x>v.x?.35:-.35),-5.2,5.2);
    }
    if(before>0&&gap<=0&&!v.passed){
      v.passed=true;r.passed++;
      if(dx>=1.99&&dx<2.85){r.near++;r.fuel=Math.min(100,r.fuel+19);announce(r,'Close pass +19')}
      effect('pass');
    }
  }
  if(r.mode===1){
    r.rank=1+r.traffic.filter(v=>v.z>r.z).length;
    if(r.z>=finish){
      r.time-=(r.z-finish)/r.speed;r.z=finish;r.done=true;
      effect('finish');
    }
  }else if(floor(r.z/chunk)!==r.sector){
    r.sector=floor(r.z/chunk);
    announce(r,routes[(r.route+r.sector)%routes.length][0],2);
  }
}
