// Lower-resolution renderer for browsers that cannot create a WebGL 2
// context. Reuse the game's mesh buffers, material IDs and camera transforms.
class SoftwareRenderer{
  constructor(canvas){
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    this.software=true;
    this.points=Array.from({length:3},()=>new Float64Array(6));
  }
  begin(eye,target,fov,state,sun,hero,offset=0,pose=zero){
    const {width:w,height:h}=this.canvas;
    this.eye=eye;this.state=state;this.sun=unit(sun);this.pose=pose;
    const d=unit(sub(target,eye)),r=unit(cross(up,d));
    this.axes=[r,cross(d,r),d];this.f=h/(2*Math.tan(fov*PI/360));
    if(this.w!==w||this.h!==h){
      this.w=w;this.h=h;this.depth=new Float32Array(w*h);
      this.frame=this.ctx.createImageData(w,h);
    }
    this.frame.data.fill(0);this.depth.fill(0);
  }
  background(){
    const {ctx:c,w,h}=this,studio=this.pose[2]>0,night=this.state[1]>.51;
    const sky=c.createLinearGradient(0,0,0,h);
    const colors=studio?['#391954','#fb776c','#f6ac87','#10142d']:
      night?['#060d27','#544576','#49345a','#12142f']:['#17659c','#ffc48d','#aaaac4','#587699'];
    [0,.43,.62,1].forEach((stop,i)=>sky.addColorStop(stop,colors[i]));
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle=night?'#dceeff':'#fff4b3';c.beginPath();
    c.arc(w*.76,h*(studio?.424:.287),h*(studio?.092:.046),0,PI*2);c.fill();
    if(studio){
      const rand=random(165);
      for(let row=0;row<2;row++)for(let x=0;x<w;){
        const top=h*(.43+.18*rand()+.08*row),width=9+rand()*w*.085;
        c.fillStyle=row?'#3f2849':'#984f66';c.fillRect(x,top,width,h*.67-top);
        c.fillStyle='#ffbe8b';
        for(let y=top+5;y<h*.65;y+=7)for(let k=3;k<width-4;k+=6)if(rand()<.23)c.fillRect(x+k,y,2,2);
        x+=width+rand()*2;
      }
      for(let i=0;i<80;i++){
        c.fillStyle='rgba(255,199,137,'+rand()*.62+')';
        c.fillRect(w*(.64+rand()*.16),h*(.67+rand()*.1),rand()*w*.22,1);
      }
      c.fillStyle='#241d39';c.fillRect(0,h*.78,w,h*.22);
      c.fillStyle='#0e0d21';c.beginPath();c.ellipse(w/2,h*.947,h*.17,h*.023,0,0,2*PI);c.fill();
    }
    this.frame.data.set(c.getImageData(0,0,w,h).data);
  }
  draw(mesh,pos=zero,model=identity){
    if(!mesh.array)mesh.bake();
    const v=mesh.array;
    if(v[9]===9){this.background();return}
    const [r,u,d]=this.axes,[sx,sy,sz]=this.sun,[wind,scale,studio]=this.pose;
    const [time,night,brake]=this.state,delta=sub(pos,this.eye),t=time+(scale-1)*30;
    const [a,b,c]=this.points;
    for(let j=0;j<v.length;j+=30){
      const mat=v[j+9];
      for(let k=0;k<3;k++){
        const i=j+k*10,out=this.points[k];
        let x=v[i],y=v[i+1],z=v[i+2];
        if(studio){
          if(mat===12||mat===13){
            const f=mat===12?clamp((1.68-y)*1.9):clamp((1.03-y)*1.4);
            x+=f*f*(wind+.035*sin(time*4-6*f+z*18));z+=f*.022*cos(time*3-7*f+9*x);
          }
          if(mat===18){
            const fall=clamp((1.59-y)*1.8),freedom=.38+.47*clamp((z+.05)/.15);
            x+=fall*fall*freedom*(wind+.018*sin(t*3-fall*4+z*12));
            z+=fall*.009*cos(t*2.3-fall*5+x*7);
          }
          if(mat===16)y+=(scale*(scale>1.02?1.629:1.632)-y)*clamp(1-abs(t%4.35-3.9)*10);
          const yaw=.077*sin(t*.81)*clamp((y/scale-1.44)/.11);
          const oldX=x;x=x*cos(yaw)+z*sin(yaw);z=z*cos(yaw)-oldX*sin(yaw);
          y+=.004*clamp((y/scale-1.07)/.36)*sin(2.35*t);
        }
        const X=model[0]*x+model[3]*y+model[6]*z+delta[0];
        const Y=model[1]*x+model[4]*y+model[7]*z+delta[1];
        const Z=model[2]*x+model[5]*y+model[8]*z+delta[2];
        out[0]=X*r[0]+Y*r[1]+Z*r[2];out[1]=X*u[0]+Y*u[1]+Z*u[2];out[2]=X*d[0]+Y*d[1]+Z*d[2];
        let nx=model[0]*v[i+3]+model[3]*v[i+4]+model[6]*v[i+5];
        let ny=model[1]*v[i+3]+model[4]*v[i+4]+model[7]*v[i+5];
        let nz=model[2]*v[i+3]+model[5]*v[i+4]+model[8]*v[i+5];
        if(nx*X+ny*Y+nz*Z>0){nx=-nx;ny=-ny;nz=-nz}
        const diff=Math.max(0,nx*sx+ny*sy+nz*sz),shine=mat===1||mat===2||mat===3;
        let light=.59+.59*diff+.13*ny;
        if(shine)light+=.25+.16*ny;
        if(mat===4||mat===7)light=1.14+brake*.37;
        else light*=1-night*.52;
        let edge=studio?Math.max(0,nx*.92+ny*.26+nz*.54)**2:0;
        const fog=clamp((out[2]-25)*.004,0,.88);
        let spec=shine?.42*Math.max(0,ny)**6:0;
        if(studio&&scale<1.02){
          edge*=mat===16?.12:.62;
          if(mat===15||mat===17)light=.56+.52*diff+.043*ny;
          if(mat===16)light=.79+.23*diff;
          if(mat>=19&&mat<=21)light=.48+.48*diff+.052*ny;
          if(mat===17||mat===18||mat===20)spec=.095*diff**9;
        }
        out[3]=255*((v[i+6]*light+spec+edge*.5)*(1-fog)+fog*(.72-night*.51));
        out[4]=255*((v[i+7]*light+spec+edge*.2)*(1-fog)+fog*(.72-night*.49));
        out[5]=255*((v[i+8]*(light+.056)+spec+edge*.13)*(1-fog)+fog*(.85-night*.5));
      }
      if(a[2]>=.07&&b[2]>=.07&&c[2]>=.07)this.triangle(a,b,c);
      else if(a[2]>=.07||b[2]>=.07||c[2]>=.07)this.clip();
    }
  }
  // Clip in camera space to avoid projecting negative depths.
  clip(){
    const polygon=[];
    let a=this.points[2];
    for(const b of this.points){
      if((a[2]>=.07)!==(b[2]>=.07)){
        const f=(.07-a[2])/(b[2]-a[2]);
        polygon.push(a.map((v,i)=>v+f*(b[i]-v)));
      }
      if(b[2]>=.07)polygon.push(b);
      a=b;
    }
    for(let i=2;i<polygon.length;i++)this.triangle(polygon[0],polygon[i-1],polygon[i]);
  }
  triangle(a,b,c){
    const {w,h,f,depth}=this,pixels=this.frame.data;
    const az=1/a[2],bz=1/b[2],cz=1/c[2];
    const x=w*.5+a[0]*az*f,y=h*.5-a[1]*az*f;
    const X=w*.5+b[0]*bz*f,Y=h*.5-b[1]*bz*f;
    const u=w*.5+c[0]*cz*f,v=h*.5-c[1]*cz*f;
    const x0=Math.max(0,Math.ceil(Math.min(x,X,u))),x1=Math.min(w-1,floor(Math.max(x,X,u)));
    const y0=Math.max(0,Math.ceil(Math.min(y,Y,v))),y1=Math.min(h-1,floor(Math.max(y,Y,v)));
    if(x1<x0||y1<y0)return;
    const area=(Y-v)*(x-u)+(u-X)*(y-v);
    if(abs(area)<.00001)return;
    const dx=(Y-v)/area,dy=(u-X)/area,ex=(v-y)/area,ey=(x-u)/area;
    for(let row=y0;row<=y1;row++){
      let A=dx*(x0-u)+dy*(row-v),B=ex*(x0-u)+ey*(row-v);
      for(let col=x0;col<=x1;col++,A+=dx,B+=ex){
        const C=1-A-B;
        if(A<-.000001||B<-.000001||C<-.000001)continue;
        const z=A*az+B*bz+C*cz,i=row*w+col;
        if(z<=depth[i])continue;
        depth[i]=z;
        const p=i*4;
        pixels[p]=A*a[3]+B*b[3]+C*c[3];
        pixels[p+1]=A*a[4]+B*b[4]+C*c[4];
        pixels[p+2]=A*a[5]+B*b[5]+C*c[5];
        pixels[p+3]=255;
      }
    }
  }
  finish(){this.ctx.putImageData(this.frame,0,0)}
  release(){}
}
