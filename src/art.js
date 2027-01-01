// Pixel tools. One world pixel is 1/400 of the viewport height.
const $ = s => document.querySelector(s);
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const {sin,cos,floor,round,abs,PI} = Math;
function random(seed) {
  return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function surface(w,h) {
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el.getContext('2d');
}
const world=$('#world'),screen2d=world.getContext('2d',{alpha:false});
let ctx=screen2d,W,H=400;
function box(c,x,y,w,h) {
  ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h));
}
function line(c,x,y,X,Y,t=1) {
  let n=Math.ceil(Math.max(abs(X-x),abs(Y-y)));
  for(let i=0;i<=n;i++)box(c,x+(X-x)*i/(n||1),y+(Y-y)*i/(n||1),t,t);
}
function disc(c,x,y,w,h=w) {
  for(let i=-floor(h);i<=h;i++){
    const r=round(w*Math.sqrt(1-(i/h)**2));
    box(c,x-r,y+i,2*r+1,1);
  }
}
function poly(c,...p) {
  let y0=Infinity,y1=-Infinity;
  for(let i=1;i<p.length;i+=2){y0=Math.min(y0,p[i]);y1=Math.max(y1,p[i])}
  for(let y=Math.ceil(y0);y<y1;y++){
    let xs=[];
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      let a=p[j+1],b=p[i+1];
      if((a>y)!=(b>y))xs.push(round(p[j]+(y-a)*(p[i]-p[j])/(b-a)));
    }
    xs.sort((a,b)=>a-b);
    for(let j=0;j<xs.length;j+=2)box(c,xs[j],y,xs[j+1]-xs[j],1);
  }
}
function gradient(y,h,...colors) {
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function glow(x,y,r,c) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
  box(g,x-r,y-r,r*2,r*2);
}
function sparkle(c,x,y,n) {
  box(c,x-n,y,2*n+1,1);box(c,x,y-n,1,2*n+1);
  if(n>2)box(c,x-1,y-1,3,3);
}

function logo(){
  const letters={
    S:[127,255,224,224,254,127,7,7,255,254],
    U:[231,231,231,231,231,231,231,231,255,126],
    N:[231,247,247,255,255,255,239,239,231,231],
    E:[255,255,224,224,254,254,224,224,255,255],
    T:[255,255,28,28,28,28,28,28,28,28],
    R:[254,255,231,231,255,254,252,238,231,231],
    H:[231,231,231,231,255,255,231,231,231,231]
  };
  const el=$('#title');el.width=338;el.height=57;ctx=el.getContext('2d');
  function word(dy,dx,solid){
    let offset=36;
    for(const [i,k] of [...'SUNSETRUSH'].entries()){
      if(i===6)offset+=7;
      for(let y=0;y<30;y++){
        const color=i<6?['#fffde9','#fff5b1','#ffe16b','#ffbf35','#ff982b','#ff732b']:['#ffdfed','#ff97bc','#ff639a','#ff3878','#ff236a','#ee145a'];
        for(let x=0;x<8;x++)if(letters[k][floor(y/3)]&(128>>x)){
          box(solid||color[y===0?0:floor(y/5)],offset+dx+x*3-floor(y/3),5+y+dy,3,1);
        }
      }
      offset+=27;
    }
  }
  // Extruded ink outline with a thin coloured bevel.
  for(let i=-2;i<=2;i++)for(let j=-2;j<=8;j++)word(j,i,'#211035');
  for(let j=5;j>0;j--)word(j,0,j===5?'#a22156':'#751441');
  word(1,0,'#ff4b41');word(0,0);
  for(let i=0;i<3;i++){
    const c=['#fff3b8','#ffcd4f','#ff8b29'][i];
    box('#261237',4+i*4,8+i*9,27-i*7,9);
    box(c,4+i*4,8+i*9,26-i*7,5);
    box('#261237',314-i*3,8+i*9,27-i*6,9);
    box(['#ff9bbb','#ff477d','#ff2362'][i],314-i*3,8+i*9,26-i*6,5);
  }
  sparkle('white',86,5,5);sparkle('white',234,32,4);
  sparkle('#fff9c5',302,7,3);
  ctx=screen2d;
}

let dusk,night,stars;
const horizon=187;
function landscape(dark) {
  const w=W+500,mid=w/2,r=random(136);
  ctx=surface(w,280);
  box(dark?gradient(0,190,'#0b1033','#231c56','#41469a','#b4529e'):gradient(0,188,'#39227c','#8339aa','#d74f9e','#ff7666','#ffca60'),0,0,w,200);
  glow(mid,161,162,dark?'#799dfa61':'#ffb734db');
  glow(mid,160,83,dark?'#a0d5ff69':'#ffdf6599');
  const sun=dark?'#fffce0':gradient(111,75,'#fffec7','#fff77b','#ffcf45','#ff8a44');
  for(let i=-42;i<=42;i++){
    let dx=round(Math.sqrt(42**2-i**2));
    if(dark||i<3||i%7>floor(i/12))box(sun,mid-dx,154+i,2*dx,1);
  }
  if(dark)for(let j=0;j<27;j++)disc('#ced3ff',mid-24+r()*44,131+r()*49,1+r()*4);
  // Horizontal banks of clouds edged in sunset light.
  for(let j=0;j<w/9;j++){
    let x=floor(r()*w),y=round(27+r()*145),s=.35+r()*.8;
    if(abs(x-mid)<68)continue;
    const a=(dark?['#483a8e','#633d91','#9253a3']:['#ae4ba6','#f76091','#ff9361'])[floor(y/60)];
    const b=(dark?['#29246b','#3a2d79','#68408a']:['#7939a0','#c1469b','#ff716b'])[floor(y/60)];
    for(let i=0;i<7;i++){
      let len=round(s*(14+r()*42)),u=x+round(r()*40*s),v=y-round(r()*6*s);
      box(a,u-len,v,len+13,2);
      box(b,u-len+5,v-2,len,3);
      box(b,u-len+11,v-4,len*.54,2);
    }
    box(dark?'#9660b8':'#ffbb83',x-31*s,y+2,48*s,1);
  }
  for(let layer=0;layer<3;layer++){
    const c=(dark?['#633c89','#43316f','#292356']:['#dc5c7b','#a34183','#682e79'])[layer];
    let noise=0;
    for(let x=0;x<w;x++) {
      noise=clamp(noise*.95+(r()-.5)*2,-5,5);
      const d=x-mid,dist=clamp((abs(d)-12-layer*54)/160);
      const peak=dist*(42-layer*8+13*sin(x*.037+2*layer)+9*sin(x*.068)+noise);
      const y=189-round(peak);
      box(c,x,y,1,Math.max(0,190-y));
    }
  }
  // A waterfront skyline on the right and a distant harbour on the left.
  for(let layer=0;layer<3;layer++){
    for(let x=mid+27+layer*28;x<w;){
      const width=round(4+r()*(6+layer*3));
      const h=round((12+r()*55)*clamp((x-mid-18)/152)*(1+sin((x-mid)*.04)*.37));
      const y=189-h;
      const c=(dark?['#453171','#302765','#161741']:['#a6427f','#662b72','#351e56'])[layer];
      const edge=dark?'#7857b7':'#f67979';
      box(c,x,y,width,h);
      if(r()<.6){box(c,x+2,y-3,width-4,3);box(c,x+3,y-6,1,6)}
      if(r()<.22) {box(c,x+3,y-12,1,12);box('#ff466c',x+3,y-12,1,1)}
      box(edge,x,y,1,h);
      for(let i=2;i<width-1;i+=3)for(let k=y+2;k<187;k+=3){
        if(r()<.35)box(r()<.34?'#ffc579':dark?'#69bef3':'#ff6990',x+i,k,2,1);
      }
      x+=width+floor(r()*4);
    }
  }
  box(gradient(187,69,...(dark?['#8168c9','#372f82','#151742']:['#f67a89','#893e91','#352265'])),0,187,w,95);
  for(let i=0;i<w*2;i++){
    const y=r()**2*66,x=r()*w;
    box(abs(x-mid)<20+y*1.5?(dark?'#ddcafa':'#ffdc72'):r()<.5?'#f374a875':'#34196844',x,188+y,2+r()*(6+y*.4),1);
  }
  const canvas=ctx.canvas;ctx=screen2d;return canvas;
}
function skyInit(){
  dusk=landscape(false);night=landscape(true);
  const r=random(1234);
  stars=Array.from({length:round(W/4)},()=>[r()*(W+500),r()*118,r()]);
}
function sky(shift,pitch,mix,t){
  const x=round(shift)-250,y=round(pitch);
  if(y>0)ctx.drawImage(dusk,0,0,W,1,0,0,W,y);ctx.drawImage(dusk,x,y);
  if(mix>0){ctx.globalAlpha=mix;ctx.drawImage(night,x,y);ctx.globalAlpha=1}
  for(const [u,v,b] of stars){
    if(v>74&&mix<.1)continue;
    ctx.globalAlpha=clamp((.6+.35*sin(3*t+u))*(.65+mix));
    sparkle('#fff9db',x+u,y+v,b>.94?2:0);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<6;i++){
    const u=W/2+shift-112+i*7+(t*3%200),v=129+y+sin(i*8)*4+sin(t+i);
    const a=sin(t*6+i)>.2?1:0;
    box('#642659',u-1,v-a,1,1);box('#642659',u,v,1,1);box('#642659',u+1,v-a,1,1);
  }
}

// Small hand drawn pixel icons.
const icons={
 cup:'M3 1h10v2h3v5h-2v2h-3v1H9v2h4v2H3v-2h4v-2H5v-1H2V8H0V3h3zm0 4H2v3h2V7H3zm10 0v2h-1v1h2V5zM5 3v4h1V3z',
 left:'M10 1h4v2h-2v2h-2v2H8v2h2v2h2v2h2v2h-4v-2H8v-2H6V9H4V7h2V5h2V3h2z',
 right:'M2 1h4v2h2v2h2v2h2v2h-2v2H8v2H6v2H2v-2h2v-2h2V9h2V7H6V5H4V3H2z',
 sound:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v6h-2zm2-3h2v2h-2zm2 2h2v8h-2zm-2 8h2v2h-2z',
 mute:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v2h-2zm4 0h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2z',
 keys:'M0 3h16v10H0zm2 2v1h2V5zm3 0v1h2V5zm3 0v1h2V5zm3 0v1h3V5zM2 7v1h1V7zm2 0v1h2V7zm3 0v1h2V7zm3 0v1h2V7zm3 0v1h1V7zm-9 3v1h8v-1z',
 full:'M1 1h5v2H3v3H1zm9 0h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3z',
 pause:'M3 2h4v12H3zm6 0h4v12H9z',
 close:'M2 2h2v2H2zm2 2h2v2H4zm2 2h4v4H6zm4 4h2v2h-2zm2 2h2v2h-2zM2 12h2v2H2zm2-2h2v2H4zm6-6h2v2h-2zm2-2h2v2h-2z',
 car:'M0 6h2V4h2V2h8v2h2v2h2v2h-1v6h-3v-2H4v2H1V8H0zm4-2v3h8V4zM2 9v1h3V9zm9 0v1h3V9z',
 play:'M3 1h2v1h2v1h2v2h2v1h2v1h2v2h-2v1h-2v1H9v2H7v1H5v1H3z',
 flag:'M1 1h2v14H1zm2 0h12v9H3zm3 0v3h3V1zm6 0v3h3V1zM3 4v3h3V4zm6 0v3h3V4zM6 7v3h3V7zm6 0v3h3V7z',
 bolt:'M7 0h6L9 6h5L4 16l2-7H2z',brake:'M2 4h12v8H2zm2 2v4h1V6zm3 0v4h2V6zm4 0v4h1V6z',
 gas:'M4 1h8v14H4zm2 2v10h1V3zm3 0v10h1V3z'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 16 16"><path fill-rule="evenodd" d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
logo();
