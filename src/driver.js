// Original adult driver avatars. Coordinates are in a 104 x 164 sprite.
const tones=['#ffd8b7','#f3ac84','#c87a56','#985035','#683934','#45272b'];
const dyes=['#271b3a','#744333','#cb4b2e','#ffc353','#fcf2df','#eb3970','#fb91c9','#903fd9','#476bec','#19bdd2','#139878','#a0a7c5'];
const cuts=['Buzz','Cropped','Bob','Shoulder','Long','Waist','Ponytail','Twin tails','Waves'];
const styles=['Race suit','Tank top','Street tee','Bomber','Track shorts','Bodysuit','Denim vest','Femboy','Crop top','Bikini','Bodycon dress','Bunny suit','Bralette','Wedding dress','Sailor uniform','Summer dress'];
let look={body:0,skin:1,hair:4,dye:0,outfit:0,fabric:5,trim:4};
const avatar=surface(104,164);
const tint=(hex,n)=>'#'+[1,3,5].map(i=>clamp(parseInt(hex.slice(i,i+2),16)+n,0,255).toString(16).padStart(2,'0')).join('');
const strands=Array.from({length:14},()=>({x:0,v:0}));
function animateDriver(t,dt,drive){
  const wind=4+sin(t*2)*3+sin(t*4.1)*1.5+(drive?drive.speed*.075-drive.turn*6:0);
  // Each link follows its neighbour with damping, delaying motion at the tips.
  while(dt>0){
    const step=Math.min(dt,1/90);dt-=step;
    strands.forEach((q,i)=>{
      const target=(i?strands[i-1].x:0)+wind*.13+sin(t*5-i*.34)*.75;
      q.v+=((target-q.x)*190-q.v*22)*step;
      q.x+=q.v*step;
    });
  }
  const {body:m,skin,hair,dye,outfit:o,fabric,trim}=look;
  const S=tones[skin],B=tint(S,-35),F=tint(S,18),C=dyes[fabric],D=tint(C,-37),E=tint(C,50),A=dyes[trim];
  const k='#1a1029',h=dyes[dye],hh=tint(h,48),sh=tint(h,-24);
  const breath=round(sin(t*2)),length=[0,4,11,24,44,67,60,55,59][hair],tails=hair===6||hair===7;
  ctx=avatar;ctx.clearRect(0,0,104,164);ctx.translate(52,0);
  // Back layers and loose locks
  for(let side of [-1,1]){
    if(hair===6&&side<0)continue;
    for(let i=0;i<length;i++){
      const f=i/length,x=side*(tails?17:9)+strands[floor(i/5)].x+(hair===8?sin(i*.39)*3:cos(i*.2));
      const w=round((tails?6:9)*(1-f**4*.94));
      const y=(tails?26:33)+breath+i;
      box(k,x-w-1,y,w*2+2,1);box(sh,x-w,y,w*2,1);box(h,x-w*.8,y,w,1);
      if(i%17<12)box(hh,x-w*.72,y,1,1);
    }
  }
  const vest=[0,3,6,7].includes(o),dress=[7,10,13,14,15].includes(o);
  const pants=[0,1,2,3,5,6,8].includes(o),pantsC=[1,2,6,8].includes(o)?'#384476':C;
  const waist=m?14:10,shoulder=16+m*3;
  for(let side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    // Legs, socks and shoes
    const knee=8+(side>0?3:0),foot=knee+(side>0?5:2);
    const lc=pants?pantsC:S;
    poly(k,0,84,14,84,knee+6,116,foot+4,153,foot-4,153,knee-5,122,0,98);
    poly(lc,0,84,13,84,knee+5,116,foot+3,153,foot-3,153,knee-4,122,0,96);
    line(tint(lc,-34),1,94,knee-4,118,2);line(tint(lc,-33),knee-4,118,foot-3,149,2);
    if(o===7||o===11||o===14){
      const from=o===14?120:107;
      poly(k,knee-5,from,knee+6,from,foot+4,152,foot-4,152);
      for(let j=0;j<2;j++)box(A,knee-4,from+j*4,10,2);
    }
    poly(k,foot-4,147,foot+4,147,foot+6,153,foot+11,155,foot+11,160,foot-4,160);
    box(o===14?D:A,foot-3,148,7,3);box(o===14?k:'#f8dece',foot-4,157,15,2);
    if(o===0)line(A,12,94,knee+3,120,2);
    // Arms
    const sleeve=vest||o===5||o===14||o===2||o===4;
    poly(k,shoulder-5,51,shoulder+2,52,shoulder+7,77,20,99,14,97,shoulder,75,shoulder-5,65);
    poly(sleeve?C:S,shoulder-4,52,shoulder+1,53,shoulder+6,77,19,97,15,96,shoulder+1,75,shoulder-4,65);
    if([2,4,6,14].includes(o))poly(S,shoulder-1,65,shoulder+3,65,shoulder+6,77,19,97,15,96,shoulder+1,75);
    if(sleeve)line(A,shoulder-3,55,shoulder+3,65,2);
    box(k,14,94,6,8);box(S,15,95,4,6);box(vest?A:B,15,92,6,3);
    ctx.restore();
  }
  // Waist, top, shorts, jacket and dress panels
  box(B,-5,40,10,14);
  for(let i=0;i<2;i++){
    ctx.save();if(i)ctx.scale(-1,1);
    poly(k,0,49,6,47,shoulder,51,waist+2,74,15,86,14,95,0,94);
    poly(S,0,50,6,48,shoulder-1,52,waist+1,74,14,86,13,94,0,94);
    const hem=[8,7].includes(o)?69:[9,12].includes(o)?65:83;
    const strap=[1,5,8,9,12,15].includes(o);
    poly(C,0,strap?58:53,strap?9:6,48,strap?11:shoulder,51,waist+1,hem,0,hem);
    poly(D,waist+1,hem,waist-2,hem,shoulder-4,55);
    box(A,0,hem-2,waist+1,2);
    if(vest){
      poly(D,1,51,7,48,12,51,7,60,4,hem,1,hem);
      line(A,3,52,1,hem);box(A,6,60,6,3);
    }
    if([9,11,5].includes(o))poly(C,0,80,13,80,14,87,3,96,0,96);
    if([4,12].includes(o)||pants) {
      const col=pants?pantsC:C;
      poly(col,0,79,13,79,15,99,2,99,0,95);box(A,0,80,13,2);
      if(!pants)box(A,2,97,13,2);
    }
    if(o===11){
      poly(C,0,58,8,53,14,57,12,80,0,84);
      line(E,9,60,7,73,2);box(k,0,47,6,3);poly(A,0,49,6,46,6,52);
    }
    if(o===14){
      poly(A,0,59,7,48,15,51,0,65);
      poly('#f54257',0,60,5,60,2,65,4,73,0,70);
    }
    ctx.restore();
  }
  if(dress){
    const len=({7:26,10:38,13:77,14:31,15:45})[o],spread=({7:10,10:2,13:27,14:11,15:18})[o];
    for(let i=0;i<len;i++){
      let f=i/len,w=round(12+spread*f+sin(f*3)*2),x=round(strands[floor(f*13)].x*f*spread/24);
      box(k,x-w-1,79+i,w*2+2,1);box(C,x-w,79+i,w*2,1);
      for(let j=-3;j<4;j++)box(j%2?D:E,x+w*j/4,79+i,1+round(f*2),1);
      if(i<3||i===len-4||i===len-2)box(A,x-w,79+i,w*2,1);
    }
  }
  // Face and fringe
  ctx.translate(0,breath);
  disc(k,0,32,13,15);disc(h,0,31,13,14);
  poly(B,-11,26,11,26,10,40,5,45,-4,45,-10,40);
  poly(S,-10,27,9,27,8,40,4,44,-4,44,-9,39);
  box(F,-3,37,3,1);box(m?B:'#bc4852',-2,41,5,1);
  for(let sign of [-1,1]){
    const x=sign*5;
    line(k,x-2,32-sign,x+2,32+sign);
    box(k,x-2,34,5,1);
    if(t%4.25>.16){box('#fff4ea',x-2,35,5,2);box(k,x-1,34,3,4);box('#8ddfe7',x,36,1,1)}
    box(A,sign*11,39,2,3);
  }
  if(hair!==0){
    poly(h,-13,31,-10,22,2,19,13,25,10,36,5,26,-3,32,0,28,-12,34);
    line(hh,-11,26,-3,22,2);line(hh,3,22,7,23);
    if(hair>1)line(h,-12,29,-13+strands[4].x,48,2);
  }
  if(o===11){
    for(let s of [-1,1]){
      poly(k,3*s,21,7*s,3,11*s,1,12*s,12,7*s,21);
      line(E,6*s,18,10*s,5,2);
    }
  }else if(o===13){
    line(A,-10,21,10,21,2);for(let j=-1;j<=1;j++)sparkle('#fffcef',j*6,20,2);
  }
  ctx.resetTransform();ctx=screen2d;
}
function paintAvatar(el,full=false){
  const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);c.imageSmoothingEnabled=false;
  if(full)c.drawImage(avatar.canvas,0,0);
  else c.drawImage(avatar.canvas,52-el.width/2,12,el.width,el.height,0,0,el.width,el.height);
}
