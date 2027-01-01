// Local co-ordinates avoid accumulating geometry as the odometer grows.
const routes=[
  ['Sunset Bay','palm',0,'#ffbd6d','#292044'],
  ['Neon Heights','tower',1,'#ff52e1','#151438'],
  ['Redrock Pass','mesa',0,'#ff8945','#45213e'],
  ['Alpine Run','pine',.33,'#d3dbfd','#252c51'],
  ['Moonlit Keys','palm',1,'#82baff','#141634'],
  ['Sakura Ridge','blossom',.22,'#ffb6ce','#392149'],
  ['Solar Valley','cactus',0,'#ffcc45','#51273b'],
  ['Starfall Peak','pine',1,'#70ebff','#111b39'],
  ['Gold Coast','tower',.12,'#ffba49','#342344'],
  ['Windmill Way','mill',.36,'#ff9991','#312143'],
  ['Violet Dunes','mesa',.78,'#df8bfd','#241a42'],
  ['Crystal Lake','snow',.63,'#c0e9ff','#243550']
];
const half=6.15;
const heightAt=z=>4.5*sin(z*.011)+2.3*sin(z*.018+1)+1.2*sin(z*.027);
const slopeAt=z=>.0495*cos(z*.011)+.0414*cos(z*.018+1)+.0324*cos(z*.027);
const bendAt=z=>24*sin(z*.007)+9*sin(z*.013+1)+3*sin(z*.021);
const heading=z=>.168*cos(z*.007)+.117*cos(z*.013+1)+.063*cos(z*.021);
const curve=z=>-.001176*sin(z*.007)-.001521*sin(z*.013+1)-.001323*sin(z*.021);
function tree(type,seed) {
  ctx=surface(160,205);
  const r=random(seed),ink='#191238',a='#322054',rim='#ad416e';
  if(type==='palm'){
    // Bent trunk with purple notches and a fan of curved fronds.
    for(let i=0;i<145;i++){
      const w=5+floor(i*.038),x=79+floor(18*(i/145)**2);
      box(ink,x-w,60+i,w*2,1);box(i%8<2?'#452054':a,x-w,60+i,2,1);
      if(i%7<2)box('#21113b',x-w+2,60+i,w,1);
    }
    for(let side of [-1,1]){
      for(let j=0;j<7;j++){
        let dx=side*[24,51,70,77,63,47,26][j],dy=[-44,-32,-11,15,33,47,58][j]+r()*12;
        let h=20+r()*15;
        for(let i=0;i<43;i++){
          let f=i/43,x=80+dx*f,y=61+dy*f-h*4*f*(1-f)*.7;
          const n=(3+sin(f*PI)*14)*(r()*.6+.5);
          line(j%2===0?a:ink,x,y,x-side*n*.38,y+n,2);
          line(ink,x+side,y+2,x-side*n*.36,y+n);
          if(i<38&&i%4!==0)box(ink,x,y,3,3);
          if(side===-1&&j<4&&i%3===0)box(rim,x,y,2,1);
        }
      }
    }
  }else if(type==='pine'||type==='snow'){
    box(ink,74,138,12,68);
    for(let i=7;i>=0;i--){
      let y=9+i*18,n=14+i*6;
      poly(ink,80,y,80-n,y+55,80+n,y+55);
      poly(type==='snow'?'#b4b2e5':a,80,y,80-n,y+47,80,y+31,80+n,y+47);
    }
  }else if(type==='tower'){
    const n=25+floor(r()*31);
    box(ink,80-n,22,n*2,185);box(a,80-n,22,n*.46,185);box(a,65,14,28,9);
    box(ink,75,2,2,13);box('#ff386e',74,1,4,3);
    for(let i=82-n;i<78+n;i+=6)for(let j=29;j<204;j+=8){
      box(r()<.6?'#432671':r()<.5?'#5cc5fa':'#ff80ac',i,j,4,4);
    }
    for(let i=0;i<3;i++)box('#fa5cba',80-n,23+i*3,n*2,1);
  }else if(type==='mesa'){
    poly('#54204c',0,205,26,113,29,40,46,32,54,20,109,20,134,35,139,149,160,205);
    poly('#8e3555',0,205,26,113,29,40,46,32,54,20,86,20,65,51,56,151,47,205);
    for(let i=0;i<9;i++)box('#b04a59',35+r()*19,49+r()*90,3,30);
  }else if(type==='cactus'){
    box(ink,71,23,18,185);box(ink,32,65,14,64);box(ink,35,117,52,14);
    box(ink,116,42,13,61);box(ink,81,92,44,14);
    box(rim,71,23,3,185);box(rim,32,66,2,54);
  }else if(type==='blossom'){
    line(ink,74,191,74,52,14);
    for(let i=0;i<40;i++){
      const x=20+r()*118,y=42+r()*76;
      line(ink,80,150,x,y,4);
    }
    for(let i=0;i<140;i++){
      const x=r()*120-60,y=r()*62;
      disc(['#7d2866','#be4182','#ff78aa','#ffadc9'][floor(i/35)],80+x,y+abs(x)*.5+51-i*.23,8+r()*12,9+r()*10);
    }
  }else{
    poly(ink,75,60,85,60,92,205,68,205);
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(80,69);ctx.rotate(i*PI*2/3+.2);
      poly('#ffbd9b',0,0,-5,-52,-2,-67,6,-25,2,0);ctx.restore();
    }
    disc(ink,80,69,7);
  }
  const canvas=ctx.canvas;ctx=screen2d;return canvas;
}
const props={};
routes.forEach(([,type])=>props[type]??=[tree(type,56),tree(type,158)]);
function lamp(){
  ctx=surface(64,155);
  box('#241336',53,13,4,142);box('#ae4761',53,15,1,140);
  line('#241336',31,6,53,15,3);box('#241336',14,5,20,4);
  box('#ffe999',15,9,15,2);glow(23,10,26,'#ffcd648a');box('#fffbd4',17,9,12,2);
  const el=ctx.canvas;ctx=screen2d;return el;
}
const streetlight=lamp();
function sign(){
  ctx=surface(88,27);
  box('#1b1235',0,0,88,27);
  for(let i=0;i<22;i++)for(let j=0;j<6;j++)if((i+j)%2)box('#fff6da',i*4,j*4,4,4);
  box('#ffd544',0,24,88,3);
  const el=ctx.canvas;ctx=screen2d;return el;
}
const goal=sign();
const grain=Array.from({length:2048},random(827));
function road(state,t){
  const menu=state===null;
  const {z,x,speed,traffic,boost,mode,route}=state||{z:0,x:0,speed:0,traffic:[],route:course};
  const sector=mode===1?0:floor(z/chunk);
  const idx=(route+sector)%routes.length;
  const [,type,dark,light,ink]=routes[idx];
  const prev=routes[(idx+routes.length-1)%routes.length];
  const mix=sector?prev[2]+(dark-prev[2])*clamp((z%chunk)/160):dark;
  const angle=menu?0:heading(z);
  const scale=clamp(W/520,.57,1);
  const f=(menu?238:250-speed*.31-(boost?15:0))*scale;
  const height=menu?2.25/scale:2.65;
  const shift=menu?0:-angle*255;
  const pitch=menu?0:slopeAt(z)*f*.6;
  const hy=horizon+pitch;
  const baseX=bendAt(z),baseY=heightAt(z);
  const eye=menu?0:x*.8;
  function project(d) {
    const a=menu?0:bendAt(z+d)-baseX-angle*d;
    const b=menu?0:heightAt(z+d)-baseY;
    const s=f/d;
    return {s,u:W/2+(a-eye)*s,v:hy+(height-b)*s};
  }
  sky(shift,pitch,mix,t);
  // Mask distant city with rolling banks in inland zones.
  if(!['palm','tower','snow'].includes(type)){
    for(let i=0;i<W;i+=2){
      const u=i-W/2-shift;
      const h=clamp((abs(u)-30)/100)*(53+19*sin(u*.031)+8*sin(u*.076));
      box(type==='mesa'?'#803253':ink,i,hy-h,2,h+76);
    }
  }
  // Project from near to far, recording the upper envelope for hill occlusion.
  const edges=[],objects=[];
  let clip=H+1;
  for(let d=.8;d<605;d+=Math.max(.05,d*.038)){
    const a=project(d);
    a.d=d;a.clip=clip;
    clip=Math.min(clip,a.v);
    edges.push(a);
  }
  const far=Math.max(0,floor(clip));
  const asphalt=gradient(far,H-far,light,ink,ink,'#16112e','#100f24');
  const shoulder=gradient(far,110,dark>.6?'#483977':'#b55075',ink,'#190f2b');
  const marks=gradient(far,H-far,'#fff9bd','#ffcd99','#db9aaa','#694678');
  const near=menu?0:z;
  let n=0;
  for(let y=H-1;y>=far;y--){
    while(n<edges.length-2&&edges[n+1].v>y)n++;
    const a=edges[n],b=edges[n+1];
    const k=clamp((a.v-y)/(a.v-b.v||.001));
    const s=a.s+(b.s-a.s)*k,u=a.u+(b.u-a.u)*k;
    const d=near+f/s;
    const hw=half*s,L=round(u-hw),R=round(u+hw);
    const hash=floor(d*30)&2047;
    if(!['palm','snow'].includes(type))box(shoulder,0,y,W,1);else box(shoulder,u-12*s,y,24*s,1);
    box(asphalt,L,y,R-L,1);
    if(!['palm','snow'].includes(type)&&floor(d/6)%2===0){
      box('#140f331c',0,y,Math.max(0,L),1);box('#140f331c',R,y,Math.max(0,W-R),1);
    }
    if(floor(d/4)%2)box('#140f3320',L,y,R-L,1);
    if(y<hy+70&&mix<.85){
      const w=(.7+grain[hash])*s*1.9;
      box('#ff84512f',u-w/2,y,w,1);
    }
    // Broken specular streaks and road grain, anchored to longitudinal distance.
    for(let i=0;i<14;i++){
      let h=grain[(hash+i*13)&2047];
      box(i%2?'#ffbbbd13':'#0d062726',L+h*hw*1.8,y,1+grain[(hash+i)&2047]*s*.25,1);
    }
    for(let side of [-1,1]){
      const edge=u+side*hw;
      const stripe=(center,w,c)=>box(c,center-w*s/2,y,Math.max(1,w*s),1);
      stripe(edge+side*s*.26,.56,floor(d/3)%2?'#f84c67':'#ffcf9c');
      stripe(edge-side*s*.14,.12,marks);
      if(d%10<4.9)stripe(u+side*2*s,.15,marks);
      if(d%19<1)stripe(edge-side*s*.37,.07,'#ffb533');
      if(mode===1&&d>=5000&&d<5002){
        for(let i=0;i<12;i++)stripe(u+side*(i+.5)*s*.5,.51,(floor(d*2)+i+(side>0?1:0))%2?'#eee6da':'#25183b');
      }
    }
  }
  function add(d,kind,side=0,id=0,lane=0){
    if(kind==='rail'&&d<.85){if(d+4<.85)return;d=.85}
    if(d<.85||d>540)return;
    const a=project(d);
    let lo=0,hi=edges.length-1;
    while(hi-lo>1){let m=(hi+lo)>>1;if(edges[m].d<d)lo=m;else hi=m}
    objects.push({...a,clip:edges[lo].clip,d,kind,side,id,lane});
  }
  for(let side of [-1,1]){
    const spacing=type==='pine'||type==='snow'?8:16;
    const offset=menu?f*8.9/(W*.411):6+side*2;
    for(let i=Math.ceil((z-offset)/spacing);i*spacing+offset-z<420;i++){
      const d=i*spacing+offset-z;
      add(d,'tree',side,i&1,menu?0:grain[i&2047]*4);
    }
    const start=menu?f*7.2/(W*.276):10;
    for(let i=Math.ceil((z-start)/28);i*28+start-z<400;i++){
      add(i*28+start-z,'lamp',side);
    }
    for(let i=floor(z/4);i*4-z<180;i++)add(i*4-z,'rail',side,i);
  }
  const cam=f*height/((menu?295:310)-hy);
  if(mode===1)add(5000-z+cam,'goal');
  for(const car of traffic)if(car.z<z+540)add(car.z-z+cam,'auto',0,car.id,car.x);
  objects.sort((a,b)=>b.d-a.d);
  for(const {u,v,d,s,side,kind,id,lane,clip} of objects){
    const px=u+side*7*s;
    if(kind==='rail'){
      if(v-1.1*s>clip+2)continue;
      const b=project(Math.max(d+.01,(id+1)*4-z)),X=b.u+side*7*b.s;
      if(Math.min(px,X)>W+10||Math.max(px,X)<-10)continue;
      box('#241537',px,v-.95*s,Math.max(1,s*.14),s*.95);
      for(const [h,c] of [[.63,'#1b1032'],[.9,'#6d4167'],[.98,light]]){
        const thick=Math.max(1,s*(h===.98?.055:.25));
        const Y=v-h*s,T=b.v-h*b.s;
        ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(px,Y);ctx.lineTo(X,T);ctx.lineTo(X,T+Math.max(1,thick*d/(d+4)));ctx.lineTo(px,Y+thick);ctx.fill();
      }
      if(id%3===0)box('#ffce6a',px,v-s*1.1,Math.max(1,s*.12),Math.max(1,s*.2));
      continue;
    }
    ctx.save();
    if(clip<v-1){ctx.beginPath();ctx.rect(0,0,W,clip+1);ctx.clip()}
    if(kind==='auto'){
      drawCar(id,u+lane*s,v,s*2.22);
    }else if(kind==='goal'){
      box('#1c112e',u-s*6.3,v-6*s,.28*s,s*6);box('#1c112e',u+s*6,v-6*s,.28*s,s*6);
      ctx.drawImage(goal,round(u-6.3*s),round(v-7*s),round(s*12.6),round(3*s));
    }else{
      ctx.translate(round(u),round(v));ctx.scale(side,1);
      if(kind==='tree'){
        const h=s*(type==='cactus'?4.2:type==='tower'?14:8.1);
        ctx.drawImage(props[type][id],round(Math.max((type==='palm'||type==='blossom'||type==='pine'||type==='snow'?4:7.4)*s,(8.9+lane)*s-h*.44)),-round(h),round(h*.78),round(h));
      }else ctx.drawImage(streetlight,round(5.15*s),-round(5.8*s),round(2.4*s),round(5.8*s));
    }
    ctx.restore();
  }
  if(type==='blossom'||type==='snow'){
    for(let i=0;i<90;i++)box(type==='snow'?'#ffffffba':'#ff9cc7',((grain[i]*W+sin(t+i)*8+t*21)%W+W)%W,(grain[i+100]*400+t*40+z*.44)%400,2,1);
  }
  if(boost||speed>80){
    for(let i=0;i<35;i++){
      const a=grain[i]*6.28,w=(t*2+grain[i+32])%1;
      const dx=cos(a)*W*.76,dy=sin(a)*300;
      line(boost?'#cafdff87':'#ffeed937',W/2+dx*(w+.5),hy+dy*(w+.5),W/2+dx*(w+.6),hy+dy*(w+.6));
    }
  }
  const w=menu?Math.min(182,W*.57):Math.min(116,W*.4);
  drawCar(chosen,W/2+(menu?0:x*.2*f/cam),menu?295-(1-scale)*20:310,w,state?.brake,boost,t,state?.turn,z);
}
