// Meter-scale, left handed coordinates. Positive Z points down the highway.
const $=s=>document.querySelector(s);
const {round,floor,cos,sin,PI,abs,sqrt,atan,atan2}=Math;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n];
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const palette=new Map();
function rgb(hex){
  if(Array.isArray(hex))return hex;
  if(!palette.has(hex))palette.set(hex,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
  return palette.get(hex);
}
const up=[0,1,0],zero=[0,0,0];
function basis(yaw=0,pitch=0,roll=0){
  const f=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const r=[cos(yaw),0,-sin(yaw)],u=cross(f,r);
  return [...add(mul(r,cos(roll)),mul(u,sin(roll))),...sub(mul(u,cos(roll)),mul(r,sin(roll))),...f];
}
const identity=basis();
class Mesh{
  constructor(){this.data=[]}
  vert(p,n,c,m){this.data.push(...p,...n,...c,m)}
  tri(a,b,c,color,m=0,n=unit(cross(sub(b,a),sub(c,a)))){
    color=rgb(color);
    this.vert(a,n,color,m);this.vert(b,n,color,m);this.vert(c,n,color,m);
  }
  quad(a,b,c,d,color,m=0){
    this.tri(a,b,c,color,m);this.tri(a,c,d,color,m);
  }
  // Join polygonal cross sections, with optional smooth vertex normals.
  strip(rows,c,m=0,smooth=false){
    let normals;
    if(smooth)normals=rows.map((row,i)=>row.map((v,j)=>unit(cross(
      sub(row[Math.min(j+1,row.length-1)],row[Math.max(j-1,0)]),
      sub(rows[Math.min(i+1,rows.length-1)][j],rows[Math.max(i-1,0)][j])
    ))));
    const col=rgb(c);
    for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
      if(!smooth)this.quad(rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1],col,m);
      else for(const [a,b] of [[i-1,j-1],[i-1,j],[i,j],[i-1,j-1],[i,j],[i,j-1]])this.vert(rows[a][b],normals[a][b],col,m);
    }
  }
  box(x,y,z,w,h,d,c,m=0,axes=identity){
    let p=[];
    for(let i=0;i<8;i++){
      const a=i&1?w/2:-w/2,b=i&2?h/2:-h/2,k=i&4?d/2:-d/2;
      p.push([x+a*axes[0]+b*axes[3]+k*axes[6],y+a*axes[1]+b*axes[4]+k*axes[7],z+a*axes[2]+b*axes[5]+k*axes[8]]);
    }
    for(let f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6]])this.quad(...f.map(i=>p[i]),c,m);
  }
  tube(a,b,r,R,c,m=0,n=10){
    let dir=unit(sub(b,a)),e=unit(cross(dir,abs(dir[1])>.96?[1,0,0]:up)),g=cross(dir,e);
    const color=rgb(c);
    for(let i=0;i<n;i++){
      let arc=j=>add(mul(e,cos(j*2*PI/n)),mul(g,sin(j*2*PI/n)));
      const p=arc(i),q=arc(i+1);
      const A=add(a,mul(p,r)),B=add(a,mul(q,r)),C=add(b,mul(q,R)),D=add(b,mul(p,R));
      for(let v of [A,B,C,A,C,D])this.vert(v,v===A||v===D?p:q,color,m);
      this.tri(a,A,B,color,m,dir);this.tri(b,C,D,color,m,dir);
    }
  }
  oval(x,y,z,a,b,d,c,m=0,n=12){
    const rows=[];
    for(let i=0;i<=n/2;i++){
      let t=PI*2*i/n,row=[];
      for(let j=0;j<=n;j++){
        const u=PI*2*j/n;
        row.push([x+a*cos(u)*sin(t),y+b*cos(t),z+d*sin(u)*sin(t)]);
      }
      rows.push(row);
    }
    this.strip(rows,c,m,true);
  }
  bake(){
    this.array=new Float32Array(this.data);this.data=null;return this;
  }
}
const vertexSource=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 color;
uniform vec3 origin,eye,projection;
uniform mat3 model,camera;
uniform vec4 state;
uniform vec3 pose;
out vec3 P,N,base;
out vec3 fabric;
flat out int mat;
void main(){
  mat=int(color.a+.5);base=color.rgb;
  vec3 p=position,n=normal;
  // Each swept section emits two triangles (left, right, right, left,
  // right, left). Interpolate across the lock to keep highlights attached.
  int corner=gl_VertexID%6;
  fabric=vec3((corner==1||corner==2||corner==4)?1.:0.,position.y,position.x+.37*position.z);
  if(mat==12||mat==13){
    float f=mat==12?clamp((1.68-p.y)*1.9,0.,1.):clamp((1.03-p.y)*1.4,0.,1.);
    p.x+=f*f*(pose.x+.035*sin(state.x*4.-6.*f+p.z*18.));
    p.z+=f*.022*cos(state.x*3.-7.*f+9.*p.x);
  }
  if(pose.z>.5&&mat!=9){
    // The driver preview supplies height scale in pose.y. Keep breathing,
    // blinking and subtle changes of gaze synchronized with the head.
    float time=state.x+(pose.y-1.)*30.;
    if(mat==18){
      float fall=clamp((1.59-p.y)*1.8,0.,1.);
      float freedom=mix(.38,.85,smoothstep(-.05,.1,p.z));
      p.x+=fall*fall*freedom*(pose.x+.018*sin(time*3.-fall*4.+p.z*12.));
      p.z+=fall*.009*cos(time*2.3-fall*5.+p.x*7.);
    }
    if(mat==16){
      float blink=1.-smoothstep(.006,.105,abs(mod(time,4.35)-3.9));
      float lid=pose.y*(pose.y>1.02?1.629:1.632);
      p.y=mix(p.y,lid,blink*.96);
    }
    float gaze=.077*sin(time*.81)*smoothstep(1.44,1.55,p.y/pose.y);
    mat2 turn=mat2(cos(gaze),-sin(gaze),sin(gaze),cos(gaze));
    p.xz=turn*p.xz;
    n.xz=turn*n.xz;
    float breath=smoothstep(1.07,1.43,p.y/pose.y)*sin(2.35*time);
    p.y+=breath*.004;
    p.z-=breath*.003;
  }
  P=model*p+origin;N=model*n;
  vec3 v=transpose(camera)*(P-eye);
  gl_Position=vec4(v.xy*projection.xy,v.z*1.00015-.14001,v.z);
  if(mat==9){
    gl_Position=vec4(p.xy,.999999,1.);
    P=eye+camera*vec3(p.xy/projection.xy,1.);
  }
}`;
const fragmentSource=`#version 300 es
precision highp float;
in vec3 P,N,base;
in vec3 fabric;
flat in int mat;
uniform vec3 eye,sun,projection,hero;
uniform mat3 camera;
uniform vec4 state;
uniform vec3 pose;
out vec4 frag;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){return .53*noise(p)+.27*noise(p*2.1)+.14*noise(p*4.3)+.06*noise(p*9.1);}
vec3 sky(vec3 v,float night){
  float altitude=max(0.,v.y);
  float s=max(dot(sun,v),0.);
  vec3 horizon=mix(vec3(1.,.78,.57),vec3(.39,.33,.56),night);
  vec3 zenith=mix(vec3(.07,.38,.64),vec3(.016,.035,.116),night);
  vec3 c=mix(horizon,zenith,1.-exp(-altitude*4.6));
  vec2 uv=v.xz/(altitude+.055);
  float cloud=smoothstep(.42,.84,fbm(uv*vec2(.81,2.05)+.003*state.x));
  c=mix(c,mix(vec3(1.,.87,.77),vec3(.17,.15,.27),night),cloud*smoothstep(.01,.18,altitude));
  c+=mix(vec3(.99,.59,.22),vec3(.16,.2,.46),night)*(.51*pow(s,8.)+.65*pow(s,190.));
  c+=vec3(1.,.98,.8)*smoothstep(.99962,.99969,s);
  // Layered mountain silhouettes beyond the mesh draw distance.
  vec2 q=v.xz*3.4;
  float peak=.29*fbm(q+3.1)-.045+.075*v.x;
  float coast=.19*fbm(q*1.8+6.)-.067+.052*v.x;
  if(v.y<peak)c=mix(vec3(.43,.46,.54),vec3(.16,.16,.31),night)+.21*s*vec3(1.,.66,.41);
  if(v.y<coast)c=mix(vec3(.25,.35,.42),vec3(.09,.108,.205),night)+.1*s;
  if(v.y<-.012){
    float rip=noise(v.xz*vec2(22.,225.)+state.x*.3);
    c=mix(vec3(.59,.70,.75),vec3(.05,.09,.24),night)+rip*.11+pow(s,28.)*rip*vec3(1.,.74,.48);
  }
  return c;
}
// Dusk on the waterfront behind the driver.
vec3 waterfront(vec2 uv){
  float y=uv.y;
  vec3 c=mix(vec3(1.,.51,.37),vec3(.18,.125,.37),smoothstep(.35,.95,y));
  c+=vec3(.18,.025,.085)*smoothstep(.78,1.,y);
  vec2 p=vec2((uv.x-.76)*projection.y/projection.x,y-.58);
  c+=vec3(.35,.18,.04)*exp(-length(p)*5.);
  c=mix(c,vec3(1.,.94,.69),1.-smoothstep(.095,.099,length(p)));
  float x=uv.x*24.;
  for(int i=0;i<2;i++){
    float a=float(i),q=x*(1.-a*.41)+7.*a;
    float h=.37+.19*hash(vec2(floor(q),a))-.09*a;
    h+=.022*step(.4,fract(q))*step(fract(q),.65);
    float coverage=smoothstep(-.003,.003,h-y)*smoothstep(.01,.07,fract(q));
    vec3 tower=mix(vec3(.62,.32,.42),vec3(.22,.15,.31),a);
    vec2 grid=vec2(q*5.,y*84.);
    float lit=step(.77,hash(floor(grid)))*step(.5,fract(grid.x))*step(.5,fract(grid.y));
    c=mix(c,tower+lit*vec3(.32,.21,.08),coverage);
  }
  if(y<.34){
    float shimmer=noise(vec2(uv.x*9.,y*395.)+state.x*.18);
    c=mix(vec3(.18,.18,.37),vec3(.96,.46,.43),.4*shimmer+.3*y);
    c+=vec3(.9,.6,.25)*shimmer*exp(-abs(p.x)*22.);
  }
  if(y<.22){
    float deck=smoothstep(.01,.25,y);
    c=mix(vec3(.059,.06,.14),vec3(.29,.24,.37),deck);
    c+=vec3(.86,.32,.18)*smoothstep(.211,.222,y);
    c*=1.-.86*exp(-length(vec2((uv.x-.5)*projection.y/projection.x*10.,(y-.056)*57.)));
  }
  c-=.24*dot(uv-.5,uv-.5);
  return c+.012*(hash(gl_FragCoord.xy)-.5);
}
void main(){
  vec3 dir=normalize(P-eye);
  float night=state.y;
  vec3 color;
  if(mat==9){
    vec2 uv=(transpose(camera)*(P-eye)).xy*projection.xy*.5+.5;
    color=pose.z>.5?waterfront(uv):sky(dir,night);
  }
  else{
    vec3 n=normalize(N);if(dot(n,dir)>0.)n=-n;
    vec3 refl=reflect(dir,n);
    float diff=max(dot(n,sun),0.),rim=pow(1.-abs(dot(dir,n)),3.);
    float spec=max(dot(refl,sun),0.);
    vec3 day=vec3(.63,.63,.69)+vec3(.72,.54,.38)*diff+n.y*.16;
    vec3 light=mix(day,vec3(.23,.3,.49)+.47*diff,night);
    color=base*light;
    if(mat==1||mat==2||mat==3){
      // Clear coat, glass, and machined steel.
      float h=refl.y-.07*noise(refl.xz*10.);
      vec3 env=mix(vec3(.055,.066,.09),mix(vec3(1.,.84,.69),vec3(.24,.49,.72),smoothstep(.0,.52,h)),smoothstep(-.04,.055,h));
      env*=mix(vec3(1.),vec3(.4,.53,.9),night);
      if(mat==1)color=base*(light*1.06+.29*env)+env*(.08+.45*rim)+.2*pow(spec,16.);
      if(mat==2)color=base*.52+env*(.22+.55*rim);
      if(mat==3)color=base*(env*.83+.34);
      color+=vec3(1.,.91,.74)*(pow(spec,190.)*1.55+pow(spec,24.)*.26);
    }
    if(mat==4)color=base*(1.08+state.z*.65);
    if(mat==5){
      vec2 coord=P.xz+vec2(0.,projection.z);
      float grit=hash(floor(coord*130.))-.5;
      color=base*(.82+noise(coord*.7)*.27+grit*.26)*mix(1.,.44,night);
      color+=vec3(.019,.016,.015)*noise(vec2(coord.x*5.,coord.y*.12));
      color+=vec3(1.,.78,.47)*pow(spec,30.)*(.17+grit*.12);
      float stripe=mod(coord.y+coord.x*.6,29.);
      color*=1.-.29*smoothstep(23.,25.,stripe)*(1.-smoothstep(26.,29.,stripe));
      vec2 shadow=P.xz-hero.xz;
      float ao=1.-smoothstep(.69,1.28,length(shadow/vec2(1.36,2.99)));
      color*=1.-.83*ao;
      color+=vec3(.71,.033,.016)*exp(-abs(abs(shadow.x)-.7)*5.-abs(shadow.y+2.5)*2.)*(.19+state.z*.4);
      color+=vec3(.95,.88,.7)*night*smoothstep(2.,5.,shadow.y)*exp(-abs(shadow.y)*.066-abs(shadow.x)*.31);
    }
    if(mat==6){
      vec2 uv=vec2(P.x+P.z+projection.z,P.y);
      vec2 win=fract(uv*vec2(.54,.34));
      float lit=step(.56,hash(floor(uv*vec2(.54,.34))));
      color+=float(win.x>.24&&win.y>.26)*mix(vec3(.08,.13,.19),mix(vec3(.15,.72,1.),vec3(1.,.68,.38),lit),night*lit);
    }
    if(mat==7)color=base;
    if(mat==8)color=mix(vec3(.09,.51,.59),vec3(.05,.11,.22),night)+.1*noise(P.xz*vec2(2.,9.)+state.x*.4)+pow(spec,28.)*vec3(.89,.51,.21);
    if(pose.z>.5){
      float edge=pow(max(0.,dot(n,normalize(vec3(.92,.26,.54)))),2.);
      float bounce=pow(max(0.,dot(n,normalize(vec3(-1.,.33,.35)))),3.);
      if(mat==15)color=base*(vec3(.61,.50,.52)+vec3(.55,.55,.52)*diff)+.06*pow(spec,14.);
      float strength=1.;
      if(pose.y<1.02){
        // Nia's materials. Keep the upper eyelid, nose and cheek gradients
        // visible in both direct and reflected light.
        strength=.65;
        if(mat==15||mat==17){
          float wrap=clamp((dot(n,sun)+.24)/1.24,0.,1.);
          float neck=1.-.25*exp(-pow(abs(P.y-1.502)*24.,2.));
          color=base*(vec3(.52,.43,.46)+vec3(.57,.57,.54)*wrap)*neck;
          color+=vec3(1.,.86,.8)*(.038*pow(spec,12.)+.028*pow(spec,49.));
          if(mat==17)color+=vec3(.24,.17,.17)*pow(spec,34.);
        }
        if(mat==16){
          color=base*(.79+.26*diff);
          strength=.12;
        }
        if(mat==18){
          vec3 tangent=dFdx(P)*dFdy(fabric.x)-dFdy(P)*dFdx(fabric.x);
          tangent*=inversesqrt(max(dot(tangent,tangent),1.e-16));
          float along=dot(tangent,normalize(sun-dir));
          float shine=pow(max(0.,1.-along*along),28.)*diff;
          float u=fabric.x*13.+.32*sin(fabric.y*34.+fabric.z*9.);
          float strand=(noise(vec2(u,fabric.y*4.))-.5)*(1.-smoothstep(.34,1.4,fwidth(u)));
          float lock=noise(vec2(fabric.x*3.,fabric.y*7.+fabric.z));
          color=base*light*(.82+.31*lock+.58*strand);
          color+=vec3(1.,.83,.71)*shine*(.103+.071*lock+.15*strand);
          strength=.46;
        }
        if(mat>=19&&mat<=21){
          // Knit, satin and denim. Fade the weave away at full-body scale.
          float thread=mat==21?fabric.y+fabric.z*.5:fabric.y;
          float weave=sin(thread*2300.)*(1.-smoothstep(.8,3.1,fwidth(thread)*2300.));
          color=base*(vec3(.49,.475,.51)+vec3(.51,.49,.45)*diff+.055*n.y+.036*weave);
          if(mat==20)color+=vec3(1.,.91,.88)*(.12*pow(spec,16.)+.077*rim);
          if(mat==21)color+=.043*rim;
          strength=.55;
        }
      }
      color+=strength*(edge*vec3(.72,.29,.17)+bounce*vec3(.23,.32,.55)+rim*vec3(.16,.08,.11));
      color*=.67+.33*smoothstep(.015,.18,P.y);
    }
    float fog=1.-exp(-max(0.,distance(eye,P)-14.)*.0042);
    color=mix(color,mix(vec3(.66,.73,.74),vec3(.23,.22,.39),night),fog);
  }
  color=pow(max(vec3(0.),color),vec3(.95));
  frag=vec4(color,1.);
}`;
class Renderer{
  constructor(canvas){
    this.canvas=canvas;
    const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
    if(!gl)return new SoftwareRenderer(canvas);
    const prog=this.prog=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
    this.loc={};
    for(let k of ['projection','eye','origin','state','sun','hero','pose','camera','model'])this.loc[k]=gl.getUniformLocation(prog,k);
    this.buffers=new Map();
    for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
  }
  begin(eye,target,fov,state,sun,hero,offset=0,pose=zero){
    const {gl,canvas,loc}=this;
    const d=unit(sub(target,eye)),r=unit(cross(up,d)),u=cross(d,r);
    const y=1/Math.tan(fov*PI/360);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(.055,.081,.125,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(loc.projection,y*canvas.height/canvas.width,y,offset);
    gl.uniformMatrix3fv(loc.camera,false,[...r,...u,...d]);
    gl.uniform4fv(loc.state,state);gl.uniform3fv(loc.eye,eye);
    gl.uniform3fv(loc.sun,unit(sun));gl.uniform3fv(loc.hero,hero);gl.uniform3fv(loc.pose,pose);
  }
  draw(mesh,pos=zero,axes=identity){
    const {gl,loc,buffers}=this;
    if(!mesh.array)mesh.bake();
    if(!buffers.has(mesh)){
      const buf=gl.createBuffer();buffers.set(mesh,buf);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,mesh.array,gl.STATIC_DRAW);
    }else gl.bindBuffer(gl.ARRAY_BUFFER,buffers.get(mesh));
    for(let i=0;i<3;i++)gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,12*i);
    gl.uniform3fv(loc.origin,pos);gl.uniformMatrix3fv(loc.model,false,axes);
    gl.drawArrays(gl.TRIANGLES,0,mesh.array.length/10);
  }
  release(mesh){
    if(this.buffers.has(mesh)){this.gl.deleteBuffer(this.buffers.get(mesh));this.buffers.delete(mesh)}
  }
}
