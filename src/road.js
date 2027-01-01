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

const skyMesh=new Mesh();
skyMesh.tri([-1,-1,0],[3,-1,0],[-1,3,0],'#000000',9);
const blockLength=96,terrain=new Map();
function palm(g,x,y,z,size,rng){
  const top=[x+.55*size,y+6.9*size,z];
  g.tube([x,y-.55,z],top,.208*size,.122*size,'#685142',0,7);
  for(let j=0;j<14;j++){
    const a=j*2.4,r=size*(2+rng()*1.65),height=size*(.52+rng()*2.62);
    const at=(t,u)=>add(top,[cos(a)*t*r-sin(a)*u,height*t*(1.9-2.18*t)-abs(u)*.68,sin(a)*t*r+cos(a)*u]);
    const col=j%3===0?'#40632b':j%2?'#284f2c':'#3e6c39';
    for(let k=0;k<9;k++){
      const f=k/9,d=(k+1)/9,w=size*.43*sin(f*PI);
      for(let s of [-1,1])g.quad(at(f,0),at(d,0),at(d+.05,w*s*.88),at(f+.09,w*s),col);
    }
  }
}
function scenery(g,type,x,y,z,s,rng,side){
  if(type==='palm')palm(g,x,y,z,s,rng);
  else if(type==='pine'||type==='snow'){
    g.tube([x,y-1,z],[x,y+4*s,z],.19,.117,'#4c4144',0,6);
    for(let i=0;i<4;i++){
      const a=y+(.7+i*1.36)*s;
      g.tube([x,a,z],[x,a+4*s,z],(2.12-i*.32)*s,.014,type==='snow'?'#c1d5ed':'#24473e',0,8);
    }
  }else if(type==='tower'){
    const h=(6+rng()*48)*s;
    g.box(x+side*6,y+h/2-1,z,11,h+2,10,'#344554',6);
    g.box(x+side*6,y+h,z,11.1,.22,10.1,side===1?'#d31d7b':'#00c6ed',4);
    g.box(x+side*6,y+h+1,z,6,2,5,'#314356',6);
  }else if(type==='mesa'){
    for(let i=0;i<4;i++){
      const xx=x+side*6,yy=y+i*3.8*s;
      g.tube([xx,yy-2,z],[xx,yy+s*3.9,z],(7-i)*s,(6-i)*s,i%2?'#b6623c':'#ce784f',0,7);
    }
  }else if(type==='blossom'){
    g.tube([x,y-.6,z],[x,y+4*s,z],.24,.13,'#5d403b');
    for(let j=0;j<7;j++){
      const dx=cos(j*2.4)*s,dz=sin(j*2.4)*s;
      g.tube([x,y+2*s,z],[x+dx,y+4*s,z+dz],.13,.087,'#603a3b',0,6);
      g.oval(x+dx,y+(4+rng())*s,z+dz,1.73*s,1.32*s,1.88*s,j%2?'#ff9cb8':'#fddddc',0,8);
    }
  }else if(type==='cactus'){
    for(let a of [-1,0,1]){
      let h=s*(2.5+.5*a);
      if(a)g.tube([x,y+h*.56,z],[x+a*.64,y+h*.56,z],.16,.146,'#548149');
      g.tube([x+a*.64,y+(a?h*.56:-1),z],[x+a*.64,y+(a?h:4*s),z],.17,.17,'#4f8049');
    }
  }else if(type==='mill'){
    const X=x+side*15,Y=y+s*21;
    g.tube([X,y-2,z],[X,Y,z],1.03,.34,led);
    for(let a=0;a<3;a++){
      const b=2.0944*a+s;
      g.tube([X,Y,z-.46],[X+cos(b)*11,Y+sin(b)*11,z-.46],.46,.052,led);
    }
  }
}
function buildSegment(index,location){
  const g=new Mesh(),start=index*blockLength,rand=random(index+9872);
  const [,type,dark,accent]=routes[location];
  const coast=type==='palm'||type==='snow';
  const dirt=({mesa:'#b47d57',cactus:'#daac72',snow:'#e3ecf4',tower:'#696977',palm:'#bf9e7e'})[type]||'#60914a';
  const at=(d,x,h=0)=>[bendAt(start+d)+x,heightAt(start+d)+h,d];
  function band(a,b,x,X,h,c,m=0){
    g.quad(at(a,x,h),at(a,X,h),at(b,X,h),at(b,x,h),c,m);
  }
  const step=2;
  for(let d=0;d<blockLength;d+=step){
    const e=d+step;
    band(d,e,-7.1,7.1,0,'#42454a',5);
    for(const s of [-1,1]){
      band(d,e,s*6.03,s*6.21,.016,'#ffffff');
      if(d%12<4)band(d,e,s*1.927,s*2.073,.017,'#fffdfa');
      band(d,e,s*6.48,s*6.78,.012,d%8<4?'#d53f29':led);
      band(d,e,s*7.1,s*13,-.03,dirt);
      if(coast&&s<0){
        g.quad(at(d,-13),at(e,-13),at(e,-22,-15),at(d,-22,-15),'#8e7560');
      }else{
        const edge=t=>at(t,46*s,1.2+5*sin((start+t)*.048+s));
        g.quad(at(d,13*s,-.03),at(e,13*s,-.03),edge(e),edge(d),dirt);
        g.quad(edge(d),edge(e),at(e,320*s,-5),at(d,320*s,-5),dirt);
      }
      const rail=(h)=>at(d,s*7.06,h);
      g.quad(rail(.408),rail(.682),at(e,s*7.06,.682),at(e,s*7.06,.408),'#858990',3);
      band(d,e,s*6.99,s*7.17,.682,'#afbbc2',3);
      if(d%4===0){
        g.box(...at(d,7.16*s,.355),.14,.78,.14,'#454852');
        g.box(...at(d,7.16*s,.776),.15,.08,.12,s>0?'#ff7444':led,4);
      }
    }
  }
  for(let s of [-1,1]){
    for(let d=0;d<blockLength;d+=type==='mill'?48:type==='pine'?8:16){
      const p=at(d+rand()*3, s*(type==='mesa'?14:9.6+rand()*2.1));
      scenery(g,type,...p,.74+rand()*.58,rand,s);
    }
    for(let d=0;d<blockLength;d+=32){
      const a=at(d,7.7*s),b=at(d,7.7*s,7.2),end=at(d,5.37*s,7.92);
      g.tube(a,b,.104,.063,'#434b54',0,7);
      g.tube(b,end,.063,.04,'#404450',0,6);
      g.box(...end,1.26,.10,.33,'#373f4b');
      g.box(...add(end,[0,-.062,0]),1.19,.04,.31,dark>.7?accent:led,4);
    }
    if(type!=='tower'&&(!coast||s>0))for(let j=0;j<9;j++){
      let p=at(rand()*96,s*(16+rand()*11),1.2);
      g.oval(...p,2+rand()*6,1+rand()*5,4+rand()*7,type==='snow'?'#bed3ee':type==='mesa'?'#a64d32':'#686d64',0,8);
    }
  }
  return g.bake();
}
function arch(){
  const g=new Mesh();
  for(let s of [-1,1])g.box(6.66*s,3,0,.31,6,.47,carbon);
  g.box(0,5.83,0,13.7,1.45,.45,carbon);
  for(let i=0;i<36;i++)for(let j=0;j<3;j++)if((i+j)%2)g.box((i-17.5)*.37,5.46+j*.37,-.235,.37,.37,.03,led,4);
  return g.bake();
}
const finishLine=arch(),sea=new Mesh();
sea.quad([-650,-13,-650],[650,-13,-650],[650,-13,650],[-650,-13,650],'#117498',8);
const shadow=new Mesh();
shadow.oval(0,.023,0,1.17,.014,2.32,'#141619',7,16);
let orbit=.81,view=0;
function road(run,t,renderer=worldRenderer){
  const {canvas}=renderer,aspect=canvas.width/canvas.height;
  const {z,x,speed,turn,boost,traffic,sector}=run||{z:46,x:0,speed:0,turn:0,traffic:[],sector:0};
  const idx=(course+sector)%routes.length,style=routes[idx];
  const at=(d,a,h)=>[bendAt(z+d)+a,heightAt(z+d)+h,d];
  const pos=at(0,x,.01),pitch=atan(slopeAt(z)),yaw=atan(heading(z));
  const forward=basis(yaw,pitch);
  const along=(a,b,c)=>add(pos,orient(forward,[a,b,c]));
  const transform=basis(yaw+turn*clamp(speed*.03)*.14,pitch,-turn*.042*clamp(speed*.033));
  let eye,target,fov;
  if(run){
    const narrow=clamp((1-aspect)*2);
    const back=view===1?9.6:view===2?-.56:5.97+speed*.009+1.13*narrow;
    eye=along(-turn*.38,view===2?1.31:view===1?3.45:2.16+1.22*narrow,-back);
    if(view===2)eye=along(0,1.31,.56);
    target=along(turn*.46,view===2?.89:view===1?.9:1.07+.52*narrow,view===2?12:3.25);
    fov=(view===1?52:56)+speed*.075+(boost?8:0)+Math.max(0,1-aspect)*26;
  }else{
    const a=orbit+.048*sin(t*.43);
    const dist=7.05;
    eye=along(sin(a)*dist,1.43+.09*sin(t*.55)+.078*(dist-6),-cos(a)*dist);
    target=along(-.38,.61,0);fov=2*atan(Math.max(.314,.501/aspect))*180/PI;
  }
  const night=style[2];
  renderer.begin(eye,target,fov,[t,night,+!!run?.brake,0],run?[-.48,.34,1]:[-.97,.31,.84],pos,z);
  renderer.draw(skyMesh);renderer.draw(sea);
  const first=floor(z/blockLength);
  const keep=new Set();
  for(let i=first-1;i<=first+(renderer.software?(run?2:1):run?5:3);i++){
    const location=run&&run.mode!==1?(course+floor(Math.max(0,i*blockLength+48)/chunk))%routes.length:idx;
    const key=location+':'+i;
    if(!terrain.has(key))terrain.set(key,buildSegment(i,location));
    keep.add(key);renderer.draw(terrain.get(key),[0,0,i*blockLength-z]);
  }
  for(let [key,mesh] of terrain)if(!keep.has(key)){
    renderer.release(mesh);terrain.delete(key);
  }
  if(run?.mode===1&&finish-z<500)renderer.draw(finishLine,at(finish-z,0,0),basis(atan(heading(finish))));
  for(const opponent of traffic){
    if(opponent.z-z< -4||opponent.z-z>(renderer.software?185:390))continue;
    const p=at(opponent.z-z,opponent.x,.01),rot=basis(atan(heading(opponent.z)),atan(slopeAt(opponent.z)));
    renderer.draw(shadow,p,rot);vehicle(renderer,opponent.id,p,rot,opponent.z);
  }
  renderer.draw(shadow,pos,forward);
  vehicle(renderer,chosen,pos,transform,run?z:0,turn,boost);
}
