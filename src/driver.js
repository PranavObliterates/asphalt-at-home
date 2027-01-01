// Original adult drivers. Mesh coordinates are metres, facing -Z.
const tones=['#ffd8b7','#f3ac84','#c87a56','#985035','#683934','#45272b'];
const dyes=['#271b3a','#744333','#cb4b2e','#ffc353','#fcf2df','#eb3970','#fb91c9','#903fd9','#476bec','#19bdd2','#139878','#a0a7c5'];
const lipColours=['#bd766c','#bc5369','#ed6852','#d11c32','#a8184c','#6a2543'];
const cuts=['Buzz','Cropped','Bob','Shoulder','Long','Waist','Ponytail','Twin tails','Waves'];
const niaCuts=[...cuts,'Half-up','Twin braids'];
const styles=['Race suit','Tank top','Street tee','Bomber','Track shorts','Bodysuit','Denim vest','Femboy','Crop top','Bikini','Bodycon dress','Bunny suit','Bralette','Wedding dress','Sailor uniform','Summer dress'];
const niaStyles=[...styles,'Camisole','Snowman'];
const driverOptions=(body,key)=>key==='hair'?(body?cuts:niaCuts):(body?styles:niaStyles);
const garmentColour=(outfit,fabric)=>outfit===17&&fabric===4?'#f9f8ff':dyes[fabric];
const niaTint=dye=>dye===dyes[0]?'#39252a':dye;
const drivers=['Nia Vega','Roman Vale'];
const looks=[
  {body:0,skin:1,hair:8,dye:0,lip:1,outfit:8,fabric:5,trim:4},
  {body:1,skin:2,hair:1,dye:0,outfit:1,fabric:8,trim:4}
];
// Each outfit keeps its own fabric and trim for each driver.
const outfitColors=[[2,4],[8,4],[4,0],[0,2],[9,4],[7,11],[8,4],[0,6],
  [5,4],[9,3],[5,0],[0,5],[7,6],[4,3],[8,4],[6,4]];
const closets=looks.map((_,i)=>(i?outfitColors:[...outfitColors,[4,0],[4,11]]).map(pair=>pair.slice()));
let look=looks[0];
function chooseOutfit(index){
  look.outfit=index;
  [look.fabric,look.trim]=closets[look.body][index];
}
function rememberFabric(){
  closets[look.body][look.outfit]=[look.fabric,look.trim];
}
function restoreDrivers(data){
  const fields={skin:tones,hair:cuts,dye:dyes,outfit:styles,fabric:dyes,trim:dyes,lip:lipColours};
  const active=data.look?.body===1?1:0;
  looks.forEach((profile,i)=>{
    const saved=i===active?data.look:data.looks?.[i];
    closets[i].forEach((pair,j)=>{
      const value=data.closets?.[i]?.[j];
      if(Array.isArray(value)&&value.length===2&&value.every(n=>Number.isInteger(n)&&n>=0&&n<dyes.length))
        closets[i][j]=value.slice();
    });
    for(const [key,choices] of Object.entries(fields)){
      if(key==='lip'&&i!==0)continue;
      const value=saved?.[key];
      const list=key==='hair'||key==='outfit'?driverOptions(i,key):choices;
      if(Number.isInteger(value)&&value>=0&&value<list.length)profile[key]=value;
    }
    closets[i][profile.outfit]=[profile.fabric,profile.trim];
  });
  look=looks[active];
}
const circle=(n,point)=>Array.from({length:n+1},(_,i)=>point(i*2*PI/n,i));
const bell=x=>Math.exp(-x*x);
const shade=(c,f)=>mul(rgb(c),f);
const blend=(a,b,f)=>add(shade(a,1-f),shade(b,f));

// A single continuous surface carries seams, hems and fabric panels. Adjacent
// panels share normals even when their materials differ.
function drape(g,rows,paint,edge={}){
  const end=rows[0].length-1;
  const normals=rows.map((row,i)=>row.map((p,j)=>unit(cross(
    sub(row[(j+1)%end],row[(j+end-1)%end]),
    sub((rows[i+1]||edge.after||row)[j],(rows[i-1]||edge.before||row)[j])
  ))));
  if(edge.normals)for(let j=0;j<=28;j++)normals[0][j]=edge.normals[j];
  for(let i=1;i<rows.length;i++)for(let j=1;j<=end;j++){
    const [color,mat=0]=paint((rows[i][j][1]+rows[i-1][j][1])/2,(j-.5)*2*PI/end,i);
    const c=rgb(color);
    for(const [a,b] of [[i-1,j-1],[i-1,j],[i,j],[i-1,j-1],[i,j],[i,j-1]])
      g.vert(rows[a][b],normals[a][b],c,mat);
  }
  return normals[0];
}
function loft(g,profile,paint,n=20){
  drape(g,profile.map(([y,x,z,w,d])=>circle(n,t=>[x+w*sin(t),y,z-d*cos(t)])),paint);
}
function line(g,path,c,m=0){
  for(let i=1;i<path.length;i++)g.tube(path[i-1].slice(0,3),path[i].slice(0,3),path[i-1][3],path[i][3],c,m,8);
}

// Smooth patches with a separate tint at each vertex. Closed rings repeat
// their first point, including its normal, at the join.
function shadedPatch(g,rows,mat,closed=false){
  const last=rows[0].length-1;
  const vertices=rows.map((row,i)=>row.map(([p,c],j)=>{
    const left=closed?(j+last-1)%last:Math.max(0,j-1);
    const right=closed?(j+1)%last:Math.min(last,j+1);
    const across=sub(row[right][0],row[left][0]);
    const along=sub((rows[i+1]||row)[j][0],(rows[i-1]||row)[j][0]);
    return [p,unit(cross(across,along)),rgb(c),mat];
  }));
  for(let i=1;i<rows.length;i++)for(let j=1;j<=last;j++){
    const a=vertices[i-1],b=vertices[i];
    g.vert(...a[j-1]);g.vert(...a[j]);g.vert(...b[j]);
    g.vert(...a[j-1]);g.vert(...b[j]);g.vert(...b[j-1]);
  }
}

// Nia's portrait uses millimetres relative to the line through her pupils.
// The skull profile is shared with the hairline and the ears.
const niaPoint=(x,y,z)=>[x*.001,1.632+y*.001,z*.001];
const niaSkull=[
  // elevation, half width, face depth, ear plane, back
  [-119,4,67,-62,-56],[-116,20,81,-46,-32],[-110,33,88,-31,-7],
  [-102,43,91,-17,15],[-93,51,90,-8,33],[-84,57,89,-3,46],
  [-72,63,92,-1,60],[-58,68,94,0,73],[-44,73,94,1,83],
  [-30,78,94,2,93],[-17,81,94,3,101],[-4,82,94,4,107],
  [8,82,96,4,111],[22,82,100,4,114],[39,83,100,5,116],
  [56,84,97,6,114],[72,83,92,8,111],[91,77,81,9,102],
  [110,65,64,10,86],[126,45,41,11,63],[135,24,16,11,39],[138,1,-10,11,12]
];
function niaSection(y){
  let i=1;
  while(i<niaSkull.length-1&&niaSkull[i][0]<y)i++;
  const a=niaSkull[i-1],b=niaSkull[i],t=clamp((y-a[0])/(b[0]-a[0]));
  return [1,2,3,4].map(k=>a[k]+(b[k]-a[k])*t);
}

function niaFace(g,skin,dye,lip=1){
  const ink='#1d101c',brow=blend(dye,ink,.78);
  const paint=lip===0?blend(skin,'#872737',.42):blend(skin,lipColours[lip],.88);
  const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
  // Displace the actual facial surface. The bridge, alae, cheeks, philtrum,
  // eye sockets and chin stay connected in profile and at grazing angles.
  function front(x,y,section=niaSection(y)){
    const [w,d,c]=section,u=abs(x),side=clamp(u/w);
    const z=c-(d+c)*sqrt(1-side*side)*(1+.245*side*side);
    const socket=6.8*bell((u-35)/22)*bell((y-2)/14);
    const browBone=3.6*bell((u-36)/27)*bell((y-18)/10);
    const cheek=6.6*bell((u-49)/23)*bell((y+22)/18);
    const hollow=3*bell((u-56)/18)*bell((y+53)/20);
    const bridge=(7*bell((y+6)/18)+16*bell((y+26)/16))*bell(x/9.2);
    const tip=19*bell(x/10.3)*bell((y+38)/8.1);
    const wing=10.6*bell((u-12)/5.8)*bell((y+42)/5.3);
    const column=6*bell(x/4.1)*bell((y+46)/5.3);
    const mouth=4.8*bell(x/29)*bell((y+67)/16);
    const smile=1.7*bell((u-30)/4.6)*bell((y+64)/6);
    const groove=1.45*bell(x/3.3)*bell((y+54)/6);
    return z+(socket-browBone-cheek+hollow-bridge-tip-wing-column-mouth+smile+groove)*(1-side**8);
  }
  const levels=[-119,-117,-114,-110,-106,-102,-97,-93,-88,-84,-80,-76,-72,-68,-64,
    -60,-57,-54,-51,-49,-47,-45,-43,-41,-39,-37,-35,-32,-29,-26,-22,-18,-14,-11,
    -8,-5,-2,1,4,7,10,13,16,19,22,26,31,37,45,55,64,72,82,91,101,110,118,126,131,135,138];
  // Tighter spacing near the centre gives the nose and lips more samples.
  const arc=steps(26,f=>PI*.5*f*(.48+.52*f));
  const angles=[...arc,...steps(20,f=>PI*(.5+f)).slice(1),...arc.slice(0,-1).reverse().map(t=>2*PI-t)];
  shadedPatch(g,levels.map(y=>{
    const section=niaSection(y),[w,,c,back]=section;
    return angles.map(t=>{
      const x=w*sin(t),u=abs(x),f=cos(t);
      const z=f>0?front(x,y,section):c-(back-c)*f;
      let colour=shade(skin,.82+.18*clamp((y+119)/29));
      if(f>0){
        const blush=bell((u-48)/24)*bell((y+28)/18);
        const shadow=bell((u-36)/22)*bell((y-5)/12);
        const nose=bell((u-11)/8)*bell((y+46)/4.6);
        const lip=bell(x/21)*bell((y+80)/4);
        const high=bell((u-52)/16)*bell((y+18)/8);
        colour=blend(colour,'#c04441',.19*blush+.11*bell(x/16)*bell((y+39)/10));
        colour=blend(colour,'#502033',.42*shadow+.23*nose+.16*lip);
        colour=shade(colour,1+.07*high-.083*bell((u-67)/14)*bell((y+44)/25));
      }
      return [niaPoint(x,y,z),colour];
    });
  }),15,true);

  for(const side of [-1,1]){
    const at=(x,y,offset=0)=>niaPoint(side*x,y,front(x,y)-offset);
    // Sculpted ear rims and a small, tapered gold hoop below each lobe.
    g.oval(...niaPoint(side*82,-24,1),.012,.028,.015,skin,15,16);
    g.oval(...niaPoint(side*89,-23,-5),.006,.018,.009,shade(skin,.69),15);
    g.oval(...niaPoint(side*86,-46,-7),.004,.004,.004,'#ffe4a8',3);
    const hoop=steps(24,t=>[...niaPoint(side*(87+13*sin(2*PI*t)),-65+19*cos(2*PI*t),-8+6*sin(t*2*PI)),.00155]);
    line(g,hoop,'#efb75b',3);
    const nostril=steps(10,t=>{
      const x=6.5+8*t,y=-46.4+1.6*t+1.8*sin(PI*t);
      return [at(x,y,.54),at(x,y-1.7*sin(PI*t),.5)];
    });
    g.strip(nostril,blend(skin,'#32141c',.81),15,true);

    // Almond-shaped opening with a domed cornea. The limbal ring, pupil
    // and reflections are clipped to the lids, including in profile.
    const xEye=u=>34.6+18.5*u;
    const upper=u=>2.15*u+(7.9-.85*u)*clamp(1-u*u)**.8;
    const lower=u=>2.15*u-(5.75+.34*u)*clamp(1-u*u)**.79;
    const depth=(u,y)=>1+6.65*(1-u*u)-.03*(y-2.15*u)**2;
    const eye=(u,y,bias=0)=>at(xEye(u),y,depth(u,y)+bias);
    const samples=steps(24,t=>2*t-1);
    shadedPatch(g,steps(7,v=>samples.map(u=>{
      const y=lower(u)*(1-v)+upper(u)*v;
      const white=blend('#fff4e6','#976e72',.31*u*u+.33*v**4);
      return [eye(u,y),white];
    })),16);
    const iris=[[.08,'#130f18'],[2.9,'#160f18'],[3.2,'#583722'],[4.3,'#946331'],
      [5.5,'#537067'],[6.1,'#244643'],[6.55,'#13272c'],[6.91,'#221e27']];
    shadedPatch(g,iris.map(([radius,colour])=>steps(32,t=>{
      const a=2*PI*t,u=(radius*cos(a)-.8)/18.5;
      const y=clamp(.64+radius*sin(a),lower(u)+.08,upper(u)-.08);
      const glint=radius>3&&radius<6?.15*sin(a*13)+.09*cos(a*7):0;
      return [eye(u,y,.47),shade(colour,1+glint-.25*sin(a))];
    })),16,true);
    for(const [x,y,r] of [[-2.3,3.2,1.22],[2.6,-1.4,.51]]){
      g.oval(...eye((side*x-.8)/18.5,y,1),r*.001,r*.001,.00063,'#ffffff',16,8);
    }
    for(const top of [false,true]){
      const edge=top?upper:lower;
      const lid=top?blend(skin,'#632c44',.39):blend(skin,'#b34e4b',.21);
      shadedPatch(g,steps(4,t=>samples.map(u=>{
        const h=edge(u),v=clamp(1-u*u);
        const y=h+(top?6.6:-4.6)*t*sqrt(v);
        const rise=(depth(u,h)+.25)*(1-t)+1.4*sin(PI*t)*v+.13;
        return [at(xEye(u),y,rise),blend(lid,skin,t*t)];
      })),16);
    }
    // Eyeliner narrows at the tear duct and flicks out beyond the corner.
    const liner=samples.map(u=>{
      const y=upper(u),r=.72+.73*(1+u);
      return [eye(u,y-.36,.81),at(xEye(u),y+r,depth(u,y)+.92)];
    });
    liner.push([at(57,4.4,.88),at(57,6.1,.95)],[at(61,9.4,.31),at(61,9.6,.3)]);
    g.strip(liner,ink,16,true);
    // Individual curved lashes fan outwards and taper to a point.
    for(let j=0;j<17;j++){
      const u=-.7+1.64*j/16,y=upper(u),x=xEye(u),d=depth(u,y);
      const len=3.8+2.4*u+.56*sin(4*j),lean=.24+.65*u;
      const lash=steps(3,t=>{
        const a=x+lean*len*t,b=y+.58+len*(.34*t+.66*t*t),w=.47*(1-t)+.045;
        const z=front(x,y)-d-1.15-len*(1.4*t-.54*t*t);
        return [niaPoint(side*(a-w),b,z),niaPoint(side*(a+w),b,z)];
      });
      g.strip(lash,ink,16,true);
    }
    const crease=steps(19,t=>{
      const u=-.84+1.78*t,y=upper(u)+4.9*sqrt(1-u*u);
      return [at(xEye(u),y,depth(u,upper(u))*.33+1.25),
        at(xEye(u),y+.68*sin(t*PI),depth(u,upper(u))*.33+1.3)];
    });
    g.strip(crease,blend(skin,ink,.45),16,true);
    // Arched brows, with a soft lower edge and fine individual brow hairs.
    const browY=t=>17.6+7.6*sin(PI*t**1.33)-1.8*t;
    const weight=t=>(2.1+1.4*sin(PI*t))*(1-t**3.8);
    shadedPatch(g,steps(3,v=>steps(24,t=>{
      const x=13.8+50.5*t,y=browY(t)+(2*v-1)*weight(t);
      return [at(x,y,.74),blend(brow,skin,.18*(1-v)+.23*(1-t)**8)];
    })),15);
    for(let j=0;j<21;j++){
      const t=j/22,x=14.2+50*t,y=browY(t),w=weight(t);
      g.tri(at(x,y-w,.94),at(x+.82,y-w,1.01),at(x+2.2+4*t,y+w+.41,1.1),brow,15);
    }
  }
  // Cupid's bow, shaded lip seam and rounded lower lip. Both borders fade
  // back into the same face, without tubes around the mouth.
  const mouth=steps(36,t=>2*t-1);
  const seam=u=>-67+3.3*u*u+1.35*u**3-.91*bell((abs(u)-.42)/.21);
  for(const upper of [false,true]){
    shadedPatch(g,steps(6,t=>mouth.map(u=>{
      const v=clamp(1-u*u)**.78,x=29*u;
      const h=upper?6.5+2.65*bell((abs(u)-.27)/.17):-10.2;
      const y=seam(u)+v*h*t;
      const roundness=v*(3.2*(1-t)+(upper?3.05:3.7)*sin(PI*t));
      const sheen=upper?0:.27*bell((t-.48)/.18)*bell((u+.17)/.52);
      const colour=blend(shade(paint,(upper?.85:1.08)-.23*abs(u)),skin,sheen+.17*t**6);
      return [niaPoint(x,y,front(x,y)-roundness-.38),colour];
    })),17);
  }
  g.strip(mouth.map(u=>{
    const x=29*u,v=clamp(1-u*u)**.78,y=seam(u),z=front(x,y)-3.2*v-1.1;
    return [niaPoint(x,y-.88*v,z),niaPoint(x,y+.54*v,z)];
  }),blend(paint,ink,.74),15,true);
  g.oval(...niaPoint(-47,-36,front(-47,-36)-.55),.00115,.0011,.00085,brow,15,8);
}

function niaHair(g,cut,dye,skin){
  const tint=niaTint(dye),root=blend(tint,'#20121a',.34);
  const waves=cut===8,half=cut===9,braids=cut===10,tied=cut===6||cut===7;
  const part=waves?-17:cut===2?-10:-3;
  const hairline=[[0,65],[.26,69],[.55,63],[.83,53],[1.06,33],[1.21,21],
    [1.34,-22],[1.43,-5],[1.58,5],[1.73,2],[1.84,-32],[2.2,-61],[2.73,-81],[PI,-86]];
  // Follow the temples, leave room above each ear, then taper at the nape.
  function scalp(t,f){
    const a=abs(atan2(sin(t),cos(t)));
    let i=1;
    while(i<hairline.length-1&&hairline[i][0]<a)i++;
    const [u,h]=hairline[i-1],[v,k]=hairline[i];
    const edge=h+(k-h)*(a-u)/(v-u)+1.45*sin(11*t)+.82*cos(21*t);
    const arc=Math.acos(clamp((edge-9)/129,-1,1))*(1-f);
    const y=9+129*cos(arc),[w,d,c,back]=niaSection(y);
    const volume=cut===0?2.2:cut===1?6:tied||braids?6.5:11;
    const lift=1.2+volume*clamp(f*8)*(.94+.056*sin(t*17+f*5));
    const r=lift*sin(arc),s=sin(t),z=cos(t);
    return [(w+r)*s,y+lift*cos(arc),c-z*(r+(z>0?(d+c)*(1+.245*s*s):back-c))];
  }
  const cap=[0,.019,.045,.09,.15,.22,.3,.38,.46,.54,.62,.7,.78,.86,.93,.98,1];
  shadedPatch(g,cap.map(f=>circle(76,t=>{
    const p=scalp(t,f);
    const colour=blend(root,tint,.36+f*.4+.1*cos(t*19+f*3));
    return [niaPoint(...p),blend(colour,skin,cut===0?.22*(1-f):.13*clamp(1-f*28))];
  })),18,true);
  if(!cut)return;

  // Each lock is a flattened, tapered section swept along a cubic curve.
  // The long edges give the shader the direction in which the fibres run.
  // Knots are [x, y, z, half width, thickness] in portrait coordinates.
  function lock(knots,facing,seed,subdivisions=2){
    const length=(knots.length-1)*subdivisions;
    const path=Array.from({length:length+1},(_,j)=>{
      const i=Math.min(knots.length-2,floor(j/subdivisions)),t=j/subdivisions-i;
      const a=knots[i-1]||knots[i],b=knots[i],c=knots[i+1],d=knots[i+2]||c;
      return b.map((p,k)=>p+.5*t*(c[k]-a[k]+t*(2*a[k]-5*p+4*c[k]-d[k]+t*(3*(p-c[k])+d[k]-a[k]))));
    });
    const fine=knots.every(p=>p[3]<=4);
    const section=fine?[[-1,0],[0,1],[1,0],[0,-.7],[-1,0]]:
      [[-1,0],[-.83,.62],[-.45,.94],[-.1,1],[.36,.88],[.78,.57],[1,0],[.61,-.68],[0,-.85],[-.65,-.67],[-1,0]];
    const shadeShift=.98+.12*sin(seed*3.17);
    const rings=path.map((p,i)=>{
      const along=unit(sub(path[i+1]||p,path[i-1]||p));
      const across=unit(cross(along,facing)),out=cross(across,along);
      const f=i/length,w=Math.max(.19,p[3]),depth=Math.max(.19,p[4]);
      const colour=blend(root,tint,clamp(.18+f*3.6));
      return section.map(([u,v])=>{
        const pos=add(p,add(mul(across,w*u),mul(out,depth*v)));
        const highlight=.094*cos(u*9+seed+f)+.145*v-.15*u*u;
        return [niaPoint(...pos),shade(colour,shadeShift+highlight)];
      });
    });
    shadedPatch(g,rings,18,true);
  }
  const sides=[-1,1];
  if(cut===1){
    // A short, side-swept pixie with a close nape and tapered temples.
    for(let j=0;j<9;j++){
      const f=j/8,z=94*f;
      lock([[-69,58,-46+z,3,3],[-48,94,-69+z,15,8],[-14,112+30*f,-73+z,21,11],
        [29,100+30*f,-86+z,22,12],[68,69+21*f,-75+z*.86,19,9],
        [86,34+22*f,-49+z*.73,12,6],[84,-6+42*f,-27+z*.68,.6,.5]],[.22,.35,-1],j);
    }
    for(const s of sides)lock([[s*64,75,-44,6,4],[s*84,40,-41,11,6],
      [s*86,6,-31,8,5],[s*81,-26,-27,.4,.3]],[s,0,-.5],5*s);
    return;
  }

  if(!tied&&!braids){
    // Overlapping layers down the back. A bob turns under at the jaw, while
    // longer styles settle on the far side of the shoulders.
    const end=({2:119,3:237,4:387,5:572,8:449,9:317})[cut];
    for(let j=-7;j<=7;j++){
      const a=j*1.51/7,c=cos(a),s=sin(a),r=abs(s);
      const drop=end*(1+.039*sin(4*j)-.074*r);
      const path=[[26*s,137,11+25*c,13,7],[66*s,108,13+74*c,23,12],
        [92*s,57,14+105*c,24,15],[100*s,-5,15+109*c,23,16],[102*s,-57,19+102*c,22,14]];
      const count=cut===2?4:cut===5?13:9;
      for(let k=1;k<=count;k++){
        const f=k/count,y=57+(drop-57)*f;
        const rest=clamp((y-98)/140),phase=y*.032+a*2.6;
        const curl=waves?16*sin(phase):cut===2?-13*s*f**2:4*sin(phase);
        const x=s*(102+31*rest)+curl*f**.48;
        const z=19+99*c+(49+33*r)*rest+(waves?11:5)*sin(phase+1.2)*f;
        const width=(23+5*rest)*(1-(cut===2?.84:.975)*f**3.8);
        path.push([x,-y,z,width,width*.59]);
      }
      lock(path,[s,.18,c],j+.71);
    }
  }

  // Swept sections start either side of a short part and flow around the
  // temples. Loose layers travel forward over the collarbone, not through it.
  for(const s of sides){
    for(let j=0;j<5;j++){
      const f=j/4,z=103*f,top=72+65*f;
      const path=[[part+s*2,top,-93+z,3,2],[part+s*20,top+20-10*f,-94+z,12,8],
        [s*56,88+37*f,-83+z,19,12],[s*82,55+32*f,-62+z*.96,19,12],
        [s*94,10+25*f,-34+z*.95,16,10]];
      if(tied||braids||half&&j>=2){
        const x=cut===7?s*77:0;
        if(braids)path.push([s*89,-18,21,15,10],[s*81,-52,10,9,7],[s*88,-71,-4,2,1]);
        else path.push([s*87,17+18*f,62,14,11],[s*72,44+18*f,88,15,9],
          [x,cut===7?56:78,cut===7?76:109,5,4]);
      }else if(j>=2||cut===2){
        const y=cut===2?112:185+40*f;
        path.push([s*(98+4*f),-45,-27+z,16,10],[s*(cut===2?92:106),-y*.8,-18+z,14,9],
          [s*(cut===2?75:111),-y-5*sin(s+j),-25+z,.64,.4]);
      }else{
        const flow=waves?15:4,x=93+13*j;
        path.push([s*(x-flow),-44,-51+j*24,14,10],[s*(x+flow),-102,-46+15*j,15,10],
          [s*(x+6),-159,-78+12*j,17,12],[s*(x+13-flow),-208,-113+9*j,17,11]);
        if(cut===3)path.push([s*(x+28),-239-17*j,-142,.6,.45]);
        else{
          path.push([s*(x+15+flow),-253,-163+6*j,17,12],[s*(x+10),-292,-215+6*j,16,10]);
          if(half)path.push([s*(x-11),-324-19*j,-249,.52,.4]);
          else{
            path.push([s*(x-flow),-339,-251+6*j,16,10],[s*(x+3),-384,-252+6*j,13,9]);
            if(cut===5)path.push([s*(x+12),-454,-222,11,7],[s*(x-8),-510,-192,8,5],[s*x,-571+19*j,-173,.5,.4]);
            else path.push([s*(x+12+flow),-420+9*j,-227,9,6],[s*(x+8),-(waves?464:437)+18*j,-205,.48,.4]);
          }
        }
      }
      lock(path,[s*.57,.16,-1],j+2.3*s,3);
    }
    // Wisps at different depths soften the edge of the main locks.
    for(let j=0;j<5;j++){
      const a=4*j;
      lock([[part+s*(8+a),76+2*j,-94,1,1],[s*(45+a),69+j,-96+a,2.9,1.7],
        [s*(68+a),26,-75+a,2.4,1.3],[s*(72+a),-16,-61+a,1.9,1.1],
        [s*(66+a),-56-a,-52+a,1.3,.75],[s*(76+a),-97-13*j,-57+a,.18,.16]],
        [s*.55,.06,-1],j*1.61+s,3);
    }
  }

  if(half){
    // Pinned crown over a loose lower layer.
    for(let j=-4;j<=4;j++){
      const x=j*9;
      lock([[x*.54,111,22,9,5],[x,149-abs(j)*3,43,14,11],[x,155-abs(j)*3,84,13,13],
        [x*.84,124,117,14,12],[x*.44,79,122,6,4],[x*.8,35,131,2,1]],[.1,1,.54],j,3);
    }
    g.oval(...niaPoint(0,82,127),.032,.009,.011,'#e1aa65',3);
  }
  if(tied){
    for(const s of cut===7?sides:[0]){
      const x=77*s,y=s?56:78,z=s?76:110;
      const spread=s?69:0;
      g.oval(...niaPoint(x,y,z),.032,.032,.024,'#261827',0,16);
      g.oval(...niaPoint(x,y,z+9),.032,.032,.012,'#d99c50',3,16);
      for(let j=-3;j<=3;j++){
        const f=j/3,k=x+spread*s+f*32;
        lock([[x+f*12,y,z,9,8],[x+s*28+f*29,y+32,z+32,16,14],
          [k,y+12,z+68-16*f*f,20,16],[k+7,y-68,z+88,19,14],
          [k-7,-101,z+84,19,15],[k+12,-185,z+86,18,13],
          [k+17,-267,z+106,15,11],[k-4,-351+17*f,z+92,10,7],
          [k-11,-408+21*sin(5*j),z+92,.42,.32]],[s*.3,.16,1],j+2*s,3);
      }
    }
  }
  if(braids){
    // Three distinct sections pass over and under each other on each side.
    for(const s of sides){
      for(let j=0;j<3;j++){
        const path=Array.from({length:51},(_,k)=>{
          const f=k/50,a=PI*(8*f+2*j/3),r=1-.59*f;
          const x=s*(87+20*sin(PI*f)+14*r*sin(a));
          const z=-8-244*f*f*(3-2*f)+7*r*cos(2*a);
          return [x,-44-334*f,z,11*r,9*r];
        });
        lock(path,[s*.35,0,-1],s*2+j,1);
      }
      g.oval(...niaPoint(87*s,-378,-252),.012,.008,.011,'#b48347',18);
      for(let j=-1;j<=1;j++)lock([[s*87,-381,-252,5,4],[s*88+j*6,-403,-250,6,4],
        [s*83+j*8,-440-7*j,-230,.34,.28]],[0,0,-1],j);
    }
    for(let j=-6;j<=6;j++){
      const x=7.6*j;
      lock([[x*.45,97,-78,3,3],[x*.71,76,-99,4,3],[x,46,-107+abs(j)*1.6,4,2],
        [x+6,25+abs(j)*2+4*sin(j*4),-107+abs(j)*1.8,.23,.2]],[0,0,-1],j);
    }
  }
}

function driverFace(g,m,skin,hair,dye){
  const ink='#211822',brow=blend(dye,ink,.63),gold='#f9c571';
  // The chin, jaw, cheekbones and temples have independent profiles.
  const profile=[
    [1.506,.017,.026,-.047],[1.514,m?.051:.033,.05,-.038],
    [1.533,m?.078:.056,.072,-.021],[1.556,m?.09:.072,.086,-.011],
    [1.584,m?.095:.083,.095,-.002],[1.612,m?.1:.091,.102,.004],
    [1.64,m?.101:.092,.105,.007],[1.663,m?.101:.091,.106,.005],
    [1.7,m?.1:.092,.102,.008],[1.735,.084,.087,.012],
    [1.761,.054,.062,.013],[1.77,.002,.002,.013]
  ];
  function front(x,y){
    const i=Math.max(1,profile.findIndex(p=>p[0]>=y)),a=profile[i-1],b=profile[i];
    const f=clamp((y-a[0])/(b[0]-a[0])),at=k=>a[k]+(b[k]-a[k])*f;
    const z=sqrt(Math.max(0,1-(x/at(1))**2));
    const socket=bell((abs(x)-.039)/.022)*bell((y-1.63)/.017);
    const cheek=bell((abs(x)-.05)/.027)*bell((y-1.605)/.022);
    return at(3)-at(2)*z*(1+.26*(1-z*z))+.004*socket-.006*cheek;
  }
  const rows=profile.map(([y,w,d,z])=>circle(48,t=>{
    const x=w*sin(t);return [x,y,cos(t)>0?front(x,y):z-d*cos(t)];
  }));
  drape(g,rows,()=>[skin,15]);
  // Fade stubble along the cheek line instead of a hard polygon edge.
  if(m)for(let i=0;i<g.data.length;i+=10){
    const x=abs(g.data[i]),y=g.data[i+1];
    const f=clamp((1.537+.062*(x/.1)**3-y)*46);
    const col=blend(skin,ink,.76*f);
    for(let j=0;j<3;j++)g.data[i+6+j]=col[j];
  }
  // Nose bridge fades into the brow, with a separate tip and nostrils.
  loft(g,[[1.582,0,-.097,.007,.006],[1.59,0,-.104,.016,.014],
    [1.598,0,-.108,.013,m?.021:.016],[1.62,0,-.099,.01,.014],
    [1.646,0,-.091,.012,.011],[1.661,0,-.087,.012,.01]],()=>[skin,15],16);
  const lip=m?blend(skin,'#762f26',.54):blend(skin,'#a51948',.76);
  for(const s of [-1,1]){
    const ear=m?.099:.092;
    g.oval(s*ear,1.608,.003,.015,.028,.016,skin,15);
    g.oval(s*(ear+.009),1.608,-.006,.007,.017,.009,shade(skin,.68));
    if(!m){
      const hoop=circle(14,t=>[s*(ear+.004+.016*sin(t)),1.572+.021*cos(t),-.011,.0026]);
      line(g,hoop,gold,3);
    }else g.oval(s*.107,1.589,-.007,.005,.005,.005,gold,3);
    g.oval(.011*s,1.589,-.11,.006,.004,.005,shade(skin,.72));
    const trace=(pts,c,offset=.004)=>line(g,pts.map(([x,y,r])=>[x*s,y,front(x,y)-offset,r]),c);
    const ey=m?1.629:1.632,ex=m?.04:.037;
    const point=(u,h,depth)=>{
      const x=ex+u*(m?.021:.022),y=ey+u*(m?.001:.004)+h;
      return [s*x,y,front(x,y)-depth];
    };
    const eye=[[],[],[]],lash=[];
    for(let j=0;j<=12;j++){
      const u=j/6-1,v=1-u*u;
      const top=point(u,v*(m?.007:.009),.004);
      eye[0].push(point(u,-v*.005,.004));eye[1].push(point(u,0,.005));eye[2].push(top);
      lash.push([...top,m?.0016:.0024]);
    }
    const eyeStart=g.data.length;
    g.strip(eye,'#ffefdf',0,true);
    const iris=point(-.04,0,.0055);
    g.oval(...iris,.007,.007,.0025,m?'#4a3121':'#254745');
    g.oval(...add(iris,[0,0,-.002]),.0047,.005,.001,ink);
    g.oval(...add(iris,[-.002,.002,-.003]),.0018,.0018,.0015,'#ffffff',7,8);
    if(!m)lash.push([...point(1.26,.006,.003),.0004]);
    line(g,lash,ink);
    for(let j=eyeStart;j<g.data.length;j+=10)g.data[j+9]=16;
    trace([[.015,ey+.019,.003],[.033,ey+(m?.021:.023),m?.006:.004],
      [.052,ey+(m?.022:.027),m?.005:.003],[.068,ey+.019,.001]],brow,.003);
    trace([[0,1.558,.0025],[.008,1.56,m?.0025:.004],[.017,1.558,.0025],[.027,1.56,.0008]],lip);
    trace([[0,1.552,m?.0025:.004],[.014,1.553,.0035],[.027,1.56,.0006]],shade(lip,1.18));
    trace([[0,1.556,.001],[.016,1.556,.001],[.026,1.56,.0005]],shade(lip,.54),.008);
    if(m)trace([[0,1.571,.004],[.019,1.568,.005],[.033,1.554,.003]],blend(skin,ink,.66),.003);
  }
  // Tapered hairline, swept part and individually curved locks.
  const cap=Array.from({length:13},(_,i)=>circle(40,t=>{
    const front=Math.max(cos(t),0);
    const a=(2.54-.54*front-.75*front**2-.49*sin(t)**2+.046*sin(5*t))*i/12;
    return [(m?.113:.106)*sin(t)*sin(a),1.645+(.154+(hair?.009:0))*cos(a),.008-.133*cos(t)*sin(a)];
  }));
  g.strip(cap,dye,0,true);
  if(!hair)return;
  function lock(path,c,mat=12){
    const rings=path.map(([x,y,z,r],i)=>{
      const dir=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]));
      const a=unit(cross(dir,[0,0,1])),b=cross(dir,a);
      return circle(9,t=>add([x,y,z],add(mul(a,r*sin(t)),mul(b,r*.76*cos(t)))));
    });
    g.strip(rings,c,mat,true);
  }
  for(let j=0;j<8;j++){
    const f=j/7,z=f*.105;
    lock([[-.084,1.702,-.05+z,.005],[-.072,1.736,-.067+z,.022],
      [-.037,1.757,-.079+z,.026],[.004,1.754+.024*f,-.088+z,.032],
      [.048,1.737+.024*f,-.083+z,.031],[.079,1.716+.01*f,-.065+z,.027],
      [.092,1.689,-.043+z,.017],[.097,1.654,-.02+z,.002]],shade(dye,.91+.14*(j%3)),0);
  }
  if(hair===1)return;
  for(const s of [-1,1])for(let j=0;j<5;j++){
    const z=j*.022;
    lock([[s*.03,1.767,-.066+z,.018],[s*.063,1.748,-.073+z,.033],
      [s*.091,1.71,-.049+z,.031],[s*.104,1.641,-.024+z,.021],
      [s*.106,1.575,.008+z,.005]],shade(dye,.94+.11*(j%3)));
  }
  const length=[0,0,.21,.31,.49,.72,.57,.54,.56][hair];
  for(let j=-9;j<=9;j++){
    if(hair===7&&!j)continue;
    const u=j/9,s=Math.sign(u),a=abs(u),wave=hair===8;
    const path=[];
    for(let i=0;i<=14;i++){
      const f=i/14,L=length*(1+.057*cos(j*3)+.036*sin(j)),drop=f*L;
      const spread=clamp(drop/.11),tail=clamp((drop-.17)/.18);
      let x=.124*sin(u*1.65)*(.62+.38*spread),z=.128-.132*a*a;
      if(hair===6){
        x=.046*u*(1-.22*f);z=.109+.086*sin(2.1*f);
      }else if(hair===7){
        x=s*(.066+.089*spread)+u*.024;z=.064+.042*spread;
      }else if(a>.84){
        // Locks sweep around the cheeks and over the clavicle.
        const fall=hair===2?.03:clamp((drop-.1)/.19);
        z=-.01-.156*fall*fall*(3-2*fall)-.042*tail;
        x+=s*(.008*sin(PI*spread)-.018+.024*tail);
      }else{
        z+=(.056+.062*a*a)*tail;
      }
      if(wave)x+=.015*sin(f*13+u*2)*spread;
      const radius=.037*(hair===2?1-.63*f**5:1-.96*f**3);
      path.push([x,1.728-drop,z*(.43+.57*spread),radius]);
    }
    lock(path,shade(dye,.85+.115*((j+9)%4)));
    if(a>.84&&hair!==6&&hair!==7){
      const streak=path.map(([x,y,z,r])=>[x+r*.22,y,z-r*.72,r*.085]);
      lock(streak,blend(dye,'#e7b2bc',.21));
    }
  }
}

// Patterns refer to the rows and columns of the fitted garment. Sample the
// two triangles of a panel so even a narrow seam follows the underlying fit.
function niaWardrobe(g,outfit,rows,cloth,accent,ink,skin){
  const gold='#f4c477',metal='#d8d8df',shadow=shade(cloth,.6),sides=[-1,1];
  function point(level,column,lift=.003){
    const i=Math.min(rows.length-2,floor(level)),v=level-i;
    const k=(column%56+56)%56,j=floor(k),u=k-j,t=column*PI/28;
    const a=rows[i],b=rows[i+1];
    const p=u>=v?add(mul(a[j],1-u),add(mul(a[j+1],u-v),mul(b[j+1],v))):
      add(mul(a[j],1-v),add(mul(b[j],v-u),mul(b[j+1],u)));
    return add(p,[lift*sin(t),0,-lift*cos(t)]);
  }
  function panel(pattern,colour,side=1,mat=19,lift=.003){
    const count=Math.max(2,Math.ceil(Math.max(...pattern.map(([,a,b])=>abs(b-a)))));
    const fabric=[];
    function row([i,a,b]){
      fabric.push(Array.from({length:count+1},(_,j)=>point(i,side*(a+(b-a)*j/count),lift)));
    }
    row(pattern[0]);
    for(let i=1;i<pattern.length;i++){
      const prev=pattern[i-1],next=pattern[i];
      const steps=Math.max(1,Math.ceil(abs(next[0]-prev[0])*2));
      for(let j=1;j<=steps;j++)row(prev.map((v,k)=>v+(next[k]-v)*j/steps));
    }
    g.strip(fabric,colour,mat,true);
  }
  const stripe=(a,b,c,finish=19)=>panel([[a,-28,28],[b,-28,28]],c,1,finish);
  const seam=(path,width,c,s=1,finish=19)=>panel(path.map(([i,j])=>[i,j-width,j+width]),c,s,finish,.005);
  function stud(level,column,c,r=.005){
    g.oval(...point(level,column,.008),r,r,r*.65,c,3,8);
  }
  function badge(level,column,c){
    for(let i=-1;i<=1;i++){
      const j=column+.54*i;
      panel([[level,j-.32,j],[level+.79,j+.09,j+.41]],c,1,20,.007);
    }
  }
  if([0,1,2,3,4,6,8,16].includes(outfit)){
    stripe(3.92,4.88,ink,20);
    const [x,y,z]=point(4.4,0,.009);
    g.box(x,y,z,.052,.026,.007,outfit===0?accent:gold,3);
    g.box(x,y,z-.005,.038,.014,.004,ink);
    g.box(x+.012,y,z-.009,.004,.015,.005,metal,3);
    for(const s of sides){
      for(const j of [3,10,20,25])seam([[3.8,j],[5,j]],.33,shade(ink,1.6),s,20);
      if([2,6,8,16].includes(outfit)){
        // Curved pocket openings and double topstitching on the jeans.
        const thread=blend('#58657f',accent,.36);
        for(const d of [0,.26]){
          seam([[3.95,4+d],[3.25,5+d],[2.91,7+d],[2.8,9+d]],.062,thread,s);
          seam([[3.54,20+d],[2.17,20.4+d],[1.06,21+d],[.64+d,23],[1.13,25-d],
            [2.16,25.5-d],[3.54,25.6-d]],.065,thread,s);
        }
        panel([[3.38,20,25.6],[3.58,20,25.6]],thread,s);
        stud(3.73,s*4.3,gold,.0038);
      }
    }
  }
  if([4,7,8,9,12].includes(outfit)){
    g.oval(...point(6.63,0,.0002),.0036,.006,.0019,shade(skin,.56),15,8);
  }
  if([1,8,12,16].includes(outfit)){
    for(const s of sides){
      const chain=[[22.55,4.6],[22,4.1],[21.5,3.2],[21,2],[20.5,0]];
      line(g,[[s*.049,1.461,.003,.0019],[s*.053,1.442,-.046,.0019],
        ...chain.map(([i,j])=>[...point(i,s*j,.006),.0019])],gold,3);
    }
    stud(20.45,0,gold,.005);
    const p=point(20,0,.009);
    g.oval(...p,.008,.011,.005,gold,3);
    g.oval(...add(p,[0,0,-.004]),.0048,.0063,.003,'#487e79',3,10);
  }
  for(const s of sides)switch(outfit){
    case 0: // Technical race suit
      panel([[5,8,11],[9,6,10],[13,8,11],[17,9,12],[20,7,11],[22,5,8]],ink,s,20);
      seam([[5,8],[9,6],[13,8],[17,9],[20,7],[22,5]],.23,accent,s,20);
      panel([[18.7,.3,1.1],[19.4,1.8,4.5],[21.2,6.5,9.2]],accent,s);
      break;
    case 1: // Ribbed tank
      for(let j=1;j<10;j++)seam([[5.2,j],[10,j],[14,j],[17.91,j]],.046,shade(cloth,.83),s);
      seam([[5,11],[12,10],[16,10],[18,9]],.29,accent,s);
      break;
    case 2: // Sunset print
      for(let j=0;j<5;j++){
        const width=sqrt(1-((j-1)/4)**2)*3.72;
        panel([[14.7+j*.67,0,width],[15.15+j*.67,0,width-.18]],blend(accent,cloth,.09*j),s);
      }
      panel([[14.06,.2,4],[14.4,.6,5.6]],accent,s);
      break;
    case 3: // Bomber zip, facing and slanted welt pockets
      seam([[5,.2],[12,.2],[18,.2],[22,.2]],.09,metal,s,3);
      seam([[6,4.6],[7,6.1],[8,7.6]],.41,ink,s);
      seam([[6,4.6],[7,6.1],[8,7.6]],.09,accent,s,20);
      panel([[19,3.7,6.8],[21,4.9,8.7],[23,5.8,8.4]],shadow,s);
      break;
    case 4: // Track set
      panel([[9,6,11],[12,7.5,10],[17,8.4,9.5],[21,5,7]],accent,s);
      seam([[9,5.4],[12,6.9],[17,7.8],[21,4.4]],.12,accent,s);
      break;
    case 5: // Continuous stretch panels
      panel([[1,9,13],[5,7,11],[8,5,10],[12,6,9],[17,8,10],[18,9,11]],shadow,s,20);
      seam([[1,9],[5,7],[8,5],[12,6],[17,8],[18,9]],.2,accent,s,20);
      break;
    case 6: // Faded denim with snaps and pocket flaps
      panel([[14,3,6.3],[16.8,2.8,6.6]],blend(cloth,'#abbad4',.23),s,21);
      panel([[16,3.9,5.6],[16.4,2.8,6.6],[17.3,2.8,6.6]],shadow,s,21,.006);
      stud(16.65,s*4.7,gold);
      panel([[17.8,.4,.6],[20,2.1,5.7],[22,2.6,4.3]],shade(cloth,1.35),s,21,.008);
      break;
    case 7: // Cropped varsity jacket
      panel([[11.5,9,11],[17,8,10],[20,6,9],[21,5,7]],accent,s);
      seam([[11.5,8.3],[17,7.3],[20,5.3]],.12,accent,s);
      break;
    case 8: // Fitted crop with curved seams
      seam([[11.8,4.7],[13,5.5],[15,6.6],[17,6.4],[18,5.9]],.095,shadow,s);
      seam([[11.8,5],[13,5.8],[15,6.9],[17,6.7],[18,6.2]],.055,accent,s);
      break;
    case 9: // Contrast ties sitting on the raised hip band
      for(const dir of [-1,1]){
        const p=point(2.47,s*12,.005);
        line(g,[[...p,.0045],[...add(p,[s*.021,.019,dir*.019]),.004],
          [...add(p,[s*.035,.011,dir*.033]),.003],[...p,.003]],accent);
        line(g,[[...p,.004],[...add(p,[s*.017,-.037,dir*.013]),.0035],
          [...add(p,[s*.027,-.076,dir*.026]),.0028]],accent);
      }
      seam([[12.5,.8],[14.7,1.8],[17,3.6],[18,5.6]],.11,accent,s,20);
      break;
    case 10: // One-shoulder sheath
      seam([[6,8],[9,6.5],[12,6.7],[16,8.7],[18,9]],.2,accent,s,20);
      break;
    case 11: case 13: // Boning and sweetheart bodice
      for(const j of [2,6])seam([[6,j],[9,j*.9],[12,j],[16,j*1.14],[18,j]],
        .094,outfit===11?shade(cloth,1.55):blend(cloth,accent,.49),s,20);
      if(outfit===13)for(let j=1;j<=14;j++)stud(17.86,s*j*.65,'#fff3e1',.0038);
      break;
    case 12: // Underband and edged panels
      seam([[13.9,3.6],[15.4,5.3],[18,5.7]],.16,blend(cloth,accent,.7),s);
      panel([[14,8,11],[16,9,11],[18,7,10]],accent,s);
      break;
    case 14: // Double sailor stripe
      for(const d of [0,.48])seam([[17,1+d],[19,3.8+d],[21,6.9+d],[22,8.5+d]],.13,cloth,s);
      break;
    case 15: // Gathered sundress
      for(let j=0;j<3;j++)seam([[6,1+j*1.2],[10,2+j*1.9],[13,2.1+j*2.3],[18,4.6+j*.65]],
        .101,blend(cloth,accent,.32),s);
      break;
    case 16: { // Satin camisole with narrow straps and scalloped lace
      const strap=(i,j)=>[-.29,.29].map(d=>point(i,s*(j+d),.004));
      const front=[18,19,20,21,22].map(i=>strap(i,6.25));
      const back=[22,21,20,19,18].map(i=>strap(i,21.75).reverse());
      const top=front[4].map(([x,y])=>[x,y+.023,0]);
      g.strip([...front,top,...back],accent,20,true);
      stud(18.17,s*6.25,gold,.0042);
      const lace=Array.from({length:65},(_,j)=>{
        const col=s*j*14/64;
        return [point(18,col,.005),point(17.77-.23*sin(j*PI/8)**2,col,.005)];
      });
      g.strip(lace,accent,19,true);
      seam([[5,3],[8,3.4],[11,4.1],[13,5.8]],.09,shade(cloth,.88),s,20);
      break;
    }
    case 17: { // Snowman: square binding, a folded shoulder and ribbon bow
      const binding=blend(cloth,accent,.43);
      panel([[18.75,0,6.4],[19,0,6.4]],binding,s,20);
      seam([[19,6.12],[20,6.12],[21,6.12],[22,6.12]],.16,binding,s,20);
      panel([[19,7.1,8],[21,6.5,7.5],[22,6.4,7]],shade(cloth,.92),s,20);
      const p=point(18.87,0,.009);
      const loop=Array.from({length:11},(_,i)=>{
        const a=i*PI/5;
        return [...add(p,[s*.014*(1-cos(a)),.008*sin(a)+.004*(1-cos(a)),-.003*sin(a)]),.0021];
      });
      line(g,loop,accent,20);
      line(g,[[...p,.0027],[...point(18.16,.49*s,.008),.0024],[...point(17.92,1.16*s,.007),.0018]],accent,20);
      break;
    }
  }
  if([0,1,4,7,8].includes(outfit))badge(outfit===8?15.93:17.3,-3.9,accent);
  if(outfit===3)stripe(5,6.1,ink);
  if(outfit===7||outfit===8)stripe(10.38,11.33,accent);
  if(outfit===10)panel([[5,-4,-2.9],[8,-2,-1],[11,1,2],[14,3.1,4],[18,5.3,6.7]],shade(cloth,1.16),1,20);
  if(outfit===13)for(let i=7;i<=16;i++)stud(i,28,'#fff7df',.005);
  if(outfit===17)stud(18.87,0,metal,.0046);
}

// Retain only Nia's current face and hair. A wardrobe change reuses both
// layers and a lipstick change reuses the hair, even for the braided style.
const niaLayers=[];
function niaLayer(index,key,build){
  if(niaLayers[index]?.key!==key){
    const layer=new Mesh();
    build(layer);
    poseDriver(layer,0);
    niaLayers[index]={key,vertices:layer.bake().array};
  }
  return niaLayers[index].vertices;
}

function niaHand(g,s,x,z,colour,gloved){
  const material=gloved?19:15;
  const palm=[[.902,0,.023,.025],[.886,-.001,.024,.029],[.865,-.003,.024,.036],
    [.846,-.005,.021,.039],[.829,-.005,.016,.036],[.819,-.005,.011,.031]];
  loft(g,palm.map(([y,d,w,r])=>[y,s*x,z+d,w,r]),()=>[colour,material],16);
  for(let j=0;j<4;j++){
    const length=[.056,.061,.055,.041][j],start=.833-.003*(j-1)**2;
    const finger=[[0,.009,0],[.25,.0092,.001],[.53,.0082,-.001],
      [.76,.0069,-.005],[.94,.006,-.009],[1,.002,-.011]];
    const shape=finger.map(([t,r,dx])=>[start-t*length,s*(x+dx),z-.033+j*.018+(j-1.5)*.002*t,r,r*1.05]);
    loft(g,shape,()=>[colour,material],10);
    if(!gloved){
      const [y,a,b]=shape[3];
      g.oval(a+s*.0062,y-.0035,b,.0019,.0067,.0046,blend(colour,'#d98482',.54),17,8);
    }
  }
  loft(g,[[.883,s*x,z-.02,.011,.013],[.866,s*(x-.007),z-.033,.014,.015],
    [.851,s*(x-.017),z-.044,.012,.012],[.832,s*(x-.021),z-.05,.009,.01],
    [.824,s*(x-.021),z-.051,.003,.004]],()=>[colour,material],12);
}

function driverMesh(profile=look){
  const g=new Mesh();
  const {body:m,skin,hair,dye,outfit:o,fabric,trim}=profile;
  const skinC=tones[skin],cloth=garmentColour(o,fabric),accent=dyes[trim],ink='#181929';
  const pants=o===0?cloth:'#26334c',isPants=[0,1,2,3,6,8,16].includes(o);
  const dress=[7,10,13,14,15,17].includes(o),shorts=o===4||o===12;
  const sleeves=[0,3,7,17].includes(o),tee=[2,4,14].includes(o);
  const straps=[1,5,8,9,10,11,12,13,15,16].includes(o);
  const glossy=o===11?(m?1:20):0;
  const textile=[20,19,19,20,19,20,21,19,19,20,20,20,19,20,19,19,20,19][o];
  const material=(paint,kind=textile)=>m?paint:(...args)=>{
    const [colour,finish]=paint(...args);
    return [colour,finish||kind];
  };
  const flesh=[skinC,15],neck=m?.081:.048;
  const sides=[-1,1];
  if(m)driverFace(g,m,skinC,hair,dyes[dye]);
  loft(g,[[1.395,0,.007,neck+.036,.08],[1.47,0,.003,neck,.058],
    [1.525,0,.009,neck,.059],[1.593,0,.011,neck+.009,.064]],()=>flesh);
  // Paired measurements at the pelvis, waist, rib cage, chest and clavicle.
  // The front contours flow into the armholes and back of the same garment.
  const sections=[
    // height, half widths F/M, depths F/M, chest relief F/M
    [.847,.207,.183,.132,.121],[.876,.212,.184,.139,.124],
    [.911,.211,.18,.144,.126],[.946,.197,.175,.134,.126],
    [.98,.171,.17,.117,.121],[1.005,.151,.165,.107,.117],
    [1.022,.138,.161,.101,.114],[1.063,.119,.154,.092,.109],
    [1.094,.117,.154,.09,.109],[1.129,.123,.16,.094,.114],
    [1.163,.134,.175,.101,.124],[1.18,.143,.183,.105,.127,.007,.001],
    [1.198,.154,.194,.109,.129,.044,.004],
    [1.214,.163,.205,.113,.132,.083,.008],
    [1.235,.172,.215,.115,.132,.111,.025],
    [1.258,.18,.223,.117,.133,.128,.043],
    [1.28,.185,.232,.117,.133,.132,.05],
    [1.308,.187,.24,.117,.131,.12,.052],
    [1.334,.186,.245,.114,.129,.093,.047],
    [1.352,.185,.246,.11,.125,.071,.038],
    [1.377,.184,.244,.102,.119,.038,.024],
    [1.401,.179,.239,.086,.103,.014,.01],
    [1.419,.149,.201,.075,.093],[1.44,.08,.135,.064,.081],
    [1.457,neck,neck,.058,.069]
  ];
  const loose=[3,6,7,14].includes(o);
  const hem=[7,8].includes(o)?1.163:[9,12].includes(o)?1.198:!m&&o===4?1.129:.98;
  const jacket=o===3||o===6||o===7;
  const trunk=sections.map(row=>circle(56,t=>{
    const y=row[0],ease=loose&&y>hem?.018*bell((y-1.1)/.18):
      !m&&o===2&&y>=hem?.019*bell((y-1.1)/.135):
      o===16&&y>=hem?.013*bell((y-1.09)/.12):0;
    const padding=jacket&&y>=hem&&y<1.419?.013:0;
    const x=(row[1+m]+ease+padding)*sin(t),front=cos(t);
    // Tailored panels follow the bust. Jackets and tees bridge the centre
    // more gently, as one piece of fabric stretched across the chest.
    const fullness=bell((abs(x)-.092)/.077);
    const shape=m?.51+.55*bell((abs(x)-.108)/.077):
      loose||tee||o===16?.71+.33*fullness:.44+.63*fullness;
    const relief=(row[5+m]||0)*shape*Math.max(0,front)**(m?.58:.68);
    const back=Math.max(0,-front);
    const seat=m?.019*bell((y-.91)/.104):.017*bell((y-.907)/.105)+
      bell((y-.873)/.098)*back**.72*(.073*bell((abs(x)-.089)/.092)-.009*bell(x/.022));
    const lats=m?.022*bell((y-1.302)/.105)*Math.max(0,-front):0;
    const absLine=m?.008*bell((abs(x)-.046)/.04)*bell((y-1.11)/.128)*(.7+.3*cos(y*100)):
      .005*bell((abs(x)-.036)/.032)*bell((y-1.088)/.092)+
      .005*bell((y-1.414-.05*abs(x))/.011)*bell((abs(x)-.083)/.056);
    let curve=0;
    const line=bell((y-1.334)/.046);
    if(straps&&front>0){
      curve=.038*line*(abs(sin(t))-.42);
      if(o===11||o===13)curve=.025*line*bell((abs(x)-.072)/.045);
      if(o===10)curve=.029*line*sin(t);
      if(o===9||o===12)curve=.033*line*bell((abs(x)-.084)/.052);
      if(!m){
        const cup=bell((abs(x)-.089)/.066);
        if([1,5,8,15].includes(o))curve=line*(.027*abs(sin(t))-.018+.009*cup);
        if([9,11,12,13].includes(o))curve=line*(.037*cup-.012);
        if(o===10)curve=.048*line*sin(t);
        if(o===16)curve=.043*line*(abs(sin(t))-.46)+.009*cup*line;
      }
    }
    // Raise the leg openings towards the hips on one-piece and swim suits.
    const lift=[9,11,5].includes(o)?.052*abs(sin(t))*clamp((.98-y)/.133):0;
    return [x,y+curve+lift,seat-(row[3+m]+ease+padding)*front-relief+lats-absLine*Math.max(0,front)];
  }));
  const chestPanel=(_,t,i)=>{
    const y=(sections[i-1][0]+sections[i][0])*.5;
    const side=abs(sin(t)),front=cos(t);
    if(o===17){
      if(y>1.419||y>1.352&&front>0&&side<.635||y>1.377&&front<0&&side<.56)return flesh;
      return [cloth];
    }
    if(y<.98){
      if(o===9&&y>.946)return flesh;
      if(o===9&&y>.911)return [accent];
      if(isPants)return [o===0&&side>.95?ink:pants,!m&&o!==0?21:0];
      return [cloth,glossy];
    }
    if(y<1.005&&(o===8||!m&&o===4))return [ink];
    if(y<hem)return flesh;
    if(y<1.005&&![5,10,11,13,15].includes(o))return [o===0?ink:accent];
    if(y<hem+.018&&hem>1)return [accent];
    if(straps&&y>1.334){
      if(o===16)return flesh;
      const width=m?(o===9||o===12?.12:.245):({1:.19,5:.18,8:.135,9:.079,10:.19,12:.09,15:.083,16:.062})[o];
      if(o===11||o===13||o===10&&sin(t)<0||abs(side-.65)>width||y>1.419)return flesh;
      if(!m&&[1,8,9,12,15].includes(o)&&abs(side-.65)>width-.034)return [accent];
      if(o===1&&side>.79)return [accent];
    }
    if(y>1.44&&!sleeves&&o!==6)return flesh;
    if(tee&&y>1.419)return [shade(cloth,.62)];
    if(o===0){
      const cut=.73+.1*sin(11*y);
      if(side>cut+.09)return [ink];
      if(side>cut||y>1.401||front<-.99)return [accent];
    }
    if(o===1&&side>.965)return [accent];
    if(m&&o===2&&y>1.256&&y<1.31&&front>.25)return [accent];
    if(o===3&&front>.82)return [ink];
    if(o===3&&front>.74)return [accent];
    if(o===4&&side>.9)return [accent];
    if(o===5&&side>.87+.07*sin(16*y))return [accent];
    if(o===7&&(y<1.198||front>.947))return [accent];
    if(o===8&&side>.93)return [shade(cloth,.66)];
    if(o===10&&side>.97)return [accent];
    if(o===11&&y<1.028&&y>.979)return [accent,1];
    if(o===12&&y<1.235)return [accent];
    if(o===13&&side>.79)return [shade(cloth,.91)];
    if(o===6&&front>.84)return [accent];
    if(o===14&&y>1.29+.134*side)return [accent];
    return [cloth,glossy];
  };
  const below=trunk[0].map(([x,y,z],j)=>m?[x*.975,.79,z*(.76+.2*abs(sin(j*PI/28)))]:
    sub(mul(trunk[0][j],2),trunk[1][j]));
  const hipNormals=drape(g,trunk,material(chestPanel),{before:below});
  if(!m)niaWardrobe(g,o,trunk,cloth,accent,ink,skinC);
  // Raised trim follows the actual contour even on the two different
  // chest profiles. The surface underneath stays closed along every seam.
  const piping=(row,c,r=.0035,mat=0)=>{
    const points=row.map(([x,y,z])=>[x*1.017,y,z*1.022,r]);
    line(g,points,c,mat);
  };
  if(straps&&o!==16)piping(trunk.at(-7),accent,o===13?.005:.003);
  if(o===6||o===3){
    for(const side of sides){
      const dart=trunk.slice(5,22).map(row=>{
        const [x,y,z]=row[6];return [side*x,y,z-.006,.003];
      });
      line(g,dart,accent);
      if(o===6)for(const j of [7,10,13,16,19]){
        const [x,y,z]=trunk[j][6];g.oval(side*x,y,z-.01,.007,.007,.005,'#e3cc8d',3,8);
      }
    }
  }
  if(straps&&o!==11&&o!==13)for(const s of sides){
    if(o===10&&s<0)continue;
    const i=m?(o===9||o===12?1:2):[1,5,10].includes(o)?2:1;
    if(o===16)continue; // Narrow satin straps are cut separately in niaWardrobe.
    const strap=trunk.slice(-6,-2).map(r=>r.slice(6-i,7+i).map(([x,y,z])=>[x*s,y+.002,z-.002]));
    const back=trunk.slice(-6,-2).reverse().map(r=>r.slice(22-i,23+i).reverse().map(([x,y,z])=>[x*s,y+.002,z+.002]));
    g.strip([...strap,strap.at(-1).map(([x,y])=>[x,y+.008,0]),...back],cloth,0,true);
  }
  if(sleeves&&o!==17||o===11||o===6){
    loft(g,[[1.423,0,0,neck+.034,.081],[1.463,0,0,neck+.011,.071],[1.475,0,0,neck+.009,.069],
      [1.475,0,0,neck,.057]],(y)=>[y>1.463||o===11?accent:ink]);
  }
  if([0,7].includes(o)){
    const seam=trunk.filter(row=>row[0][1]>=hem&&row[0][1]<=1.44)
      .map(row=>[0,row[0][1],row[0][2]-.003,.004]);
    line(g,seam,ink);
    g.box(0,1.401,-.098,.013,.029,.008,'#d1d4e1',3);
  }
  if(m&&[1,8,12].includes(o)){
    const metal='#d6dfef';
    // Chain rests on the collarbones.
    for(const s of sides)line(g,[[s*neck,1.461,0,.0035],[s*(neck+.006),1.438,-.06,.0035],
      [s*.052,1.415,-.098,.0035],[s*.028,1.391,-.119,.0035],[0,1.382,-.129,.0035]],metal,3);
    g.box(0,1.365,-.151,.021,.039,.007,metal,3,basis(.13,-.59,.18));
  }
  if(m&&[0,1,2,3,4,6,8].includes(o)){
    g.box(0,.993,-.112,.061,.024,.01,ink);
    g.box(0,.993,-.118,.04,.014,.006,accent,3);
  }
  if(o===7||o===9||o===12){
    const row=trunk[o===7?20:17];
    const [,y,z]=row[0];
    for(const s of sides)g.tube([0,y,z-.011],[.031*s,y+.008,z-.017],.004,.013,accent,0,8);
    g.oval(0,y,z-.018,.009,.01,.009,accent,3,8);
  }
  if(o===11||o===14){
    for(const s of sides)g.tube([0,1.435,-.087],[s*.05,1.435,-.078],.009,.026,cloth,0,8);
    g.oval(0,1.435,-.089,.013,.016,.01,accent);
  }
  if(o===14){
    for(const s of sides){
      const collar=trunk.slice(17,24).map((row,i)=>row.slice(1+i,3+i)
        .map(([x,y,z])=>[s*x,y,z-.005]));
      g.strip(collar,accent,0,true);
    }
    const tie=trunk.slice(13,20).reverse().map(r=>[0,r[0][1],r[0][2]-.012,.013]);
    g.oval(...tie[0].slice(0,3),.022,.016,.014,'#ac1e3e');
    line(g,tie,'#ac1e3e');
  }
  if(o===11)for(const s of sides){
    loft(g,[[1.75,s*.042,0,.017,.017],[1.86,s*.068,.002,.036,.021],
      [1.954,s*.082,.02,.028,.014],[2.011,s*.091,.025,.002,.002]],
      (_,t)=>[cos(t)>.7?accent:cloth,1]);
  }
  if(o===11)g.oval(0,.89,.176,.069,.068,.069,accent,0,16);
  if(o===13){
    for(let i=-4;i<=4;i++){
      const a=i*.27;
      g.oval(.099*sin(a),1.762+.026*cos(a),-.099*cos(a),.015,.014,.017,cloth,0,10);
      g.oval(.103*sin(a),1.767+.022*cos(a),-.109*cos(a),.008,.009,.009,accent,3,8);
    }
    g.oval(0,1.763,.057,.129,.058,.101,accent);
    loft(g,[[1.736,0,.112,.124,.056],[1.5,0,.206,.181,.071],[1.077,0,.274,.224,.05]],()=>['#eee9ff',12]);
  }
  for(const s of sides){
    // Rounded deltoids, tapered forearms and a relaxed bend through the wrist.
    const w=m?.235:.179,r=m?.094:.059;
    const bend=s===1?(m?.056:.094):.011;
    const elbow=s===1?(m?.021:.078):.002;
    const lift=s===1?(m?.038:.145):0;
    const arm=[
      [1.411,w-.037,.005,.004],[1.403,w-.019,.005,r*.63],
      [1.384,w+.002,.005,r*.88],[1.356,w+.012,.005,r],
      [1.323,w+.022,.006,r*1.025],[1.291,w+.033,.007,r*.955],
      [1.268,w+.042,.009,r*.89],[1.257,w+.046,.01,r*.87],
      [1.24,w+.052,.01,r*.875],[1.208,w+.056,.009,r*.89],
      [1.169,w+.067,.014,r*.82],[1.126,w+.072,.02,r*.72],
      [1.093,w+.077,.024,r*.67],[1.064,w+.079,.015,r*.68],
      [1.032,w+.078,-.004,r*.72],[1.004,w+.076,-.024,r*.715],
      [.963,w+.072,-.056,r*.565],[.932,w+.068,-.074,r*.492],
      [.908,w+.066,-.081,r*.426],[.889,w+.063,-.088,r*.415]
    ].map(([y,x,z,a])=>{
      const f=clamp((1.11-y)/.221),flex=bell((y-1.095)/.161);
      return [y+lift*f,x+elbow*flex-bend*f,z-.039*f*(s>0?1:.37)-.012*bell((y-1.209)/.082),a];
    });
    // Sweep a section perpendicular to the arm, including the elbow.
    // Horizontal rings would collapse a flexed forearm to a ribbon.
    const armRings=arm.map(([y,x,z,radius],j)=>{
      const prev=arm[Math.max(j-2,0)],next=arm[Math.min(j+2,arm.length-1)];
      const turn=clamp((j-2)/5)*(s===1&&!m?.72:.51);
      const along=unit([(next[1]-prev[1])*turn,next[0]-prev[0],(next[2]-prev[2])*turn]);
      const right=unit(cross([0,0,1],along)),back=cross(along,right);
      return circle(20,t=>{
        const v=add(mul(right,sin(t)),mul(back,-cos(t)*(1.03+.13*bell((y-1.2)/.064))));
        const a=radius*(m?1.02:1.05)+(o===3?.012:o===17?.003+.008*bell((y-1.378)/.034):0);
        return [s*(x+a*v[0]),y+a*v[1],z+a*v[2]];
      });
    });
    drape(g,armRings,material((_,t,i)=>{
      const y=(arm[i-1][0]+arm[i][0])/2-lift*clamp((i-12)/7);
      if(!m){
        if(o===17){
          if(i===19)return flesh;
          return [i===18?blend(cloth,accent,.42):cloth];
        }
        if(o===13&&i>11)return [i===12||i===18?accent:cloth,20];
        if(o===14&&y>1.24)return [i===6||i===8?accent:cloth];
        if(o===4&&y>1.29)return [i===5||cos(t)>.95?accent:cloth];
        if(o===4&&y>1.24)return flesh;
        if(o===7&&i>=16)return [i===17||i===19?accent:ink];
        if(o===3&&i===6)return [accent];
        if(o===0&&cos(t)>.81&&cos(t)<.96)return [ink];
      }
      if(tee&&y>1.24)return [y<1.257?accent:cloth];
      if(o===11&&i>=17)return [accent,1];
      if(o===3&&i>=16)return [ink];
      if(i===18)return [accent,3];
      if(!sleeves)return flesh;
      if(y<.908)return [ink];
      return [y>1.377||y<.963?ink:y>1.257&&y<1.282||cos(t)>.96?accent:cloth];
    }));
    const [,x,z]=arm.at(-1),hand=o===0?ink:!m&&o===13?cloth:skinC;
    const startHand=g.data.length;
    if(!m)niaHand(g,s,x,z,hand,o===0||o===13);
    else{
      loft(g,[[.902,s*x,z,.024,.028],[.873,s*x,z-.003,.026,.038],
        [.837,s*x,z-.01,.022,.035],[.824,s*x,z-.01,.016,.031]],()=>[hand]);
      for(let i=0;i<4;i++){
        const l=.049-.006*(i-1)**2;
        line(g,[[s*x,.838,z-.036+i*.017,.01],[s*(x-.006),.813,z-.034+i*.017,.009],
          [s*(x-.016),.813-l*.57,z-.031+i*.017,.006]],hand);
      }
      line(g,[[s*x,.88,z-.023,.016],[s*(x-.018),.855,z-.05,.012],[s*(x-.024),.831,z-.056,.007]],hand);
    }
    // Palm follows the forearm instead of hanging straight down.
    const turn=s===1?(m?.31:.97):.13;
    for(let i=startHand;i<g.data.length;i+=10){
      const a=(g.data[i]*s-x)*(m?1.36:1.07),b=(g.data[i+1]-.89)*(m?1.38:1.11);
      g.data[i+2]=z+(g.data[i+2]-z)*(m?1.21:1);
      const nx=g.data[i+3]*s,ny=g.data[i+4];
      g.data[i+3]=s*(nx*cos(turn)+ny*sin(turn));
      g.data[i+4]=-nx*sin(turn)+ny*cos(turn);
      g.data[i]=s*(x+a*cos(turn)+b*sin(turn));
      g.data[i+1]=.89+lift-a*sin(turn)+b*cos(turn);
    }
    const foot=m?(s>0?.187:.174):(s>0?.157:.105);
    const forward=s>0?.045:-.073;
    // Hip to knee to ankle. Stockings follow the same calf profile.
    const leg=[
      [.796,.099,.008,.1,.118],
      [.747,.102,-.006,.097,.109],[.712,.102,-.013,.089,.099],
      [.693,.102,-.016,.085,.095],[.677,.103,-.018,.081,.09],
      [.648,.103,-.021,.075,.082],[.635,.103,-.023,.074,.081],
      [.57,.106,-.032,.063,.068],[.523,.108,-.036,.058,.063],
      [.494,.109,-.037,.057,.064],[.462,.112,-.031,.054,.057],
      [.411,.114,-.015,.058,.065],[.367,.115,-.001,.059,.066],
      [.305,.118,.008,.053,.059],[.21,.122,.007,.038,.043],
      [.137,.127,0,.032,.036],[.093,.13,.001,.034,.036]
    ];
    // Split the bottom hip ring into two leg openings, stitching the
    // inside edges together along the inseam. No overlapping hip shell.
    const hip=trunk[0],opening=circle(40,(_,j)=>{
      if(j<=28)return hip[s===1?j:56-j];
      const f=(j-28)/12;
      return [0,.847-.026*sin(f*PI),hip[28][2]*(1-f)+hip[0][2]*f];
    });
    const above=opening.map((v,j)=>!m&&(j<=28||j===40)?trunk[1][s===1?j%40:56-j%40]:[v[0],v[1]+.036,v[2]]);
    const rings=leg.map(([y,u,b,a,d])=>{
      const f=clamp((.94-y)/.85),extra=m?.01*bell((y-.63)/.18)+.006-.027*bell((y-.84)/.092):
        .008*bell((y-.725)/.119)+.0025*bell((y-.366)/.073);
      return circle(40,t=>{
        const angle=t-.2*PI;
        return [s*(u+(foot-.13)*f+Math.min(a+extra,u+(foot-.13)*f)*sin(angle)),y,b+forward*f-(d+extra)*cos(angle)];
      });
    });
    // Round the underside of Nia's hips into each thigh. The two halves
    // share the inseam. Match the slope of the pelvis and leg at each end.
    if(!m&&!dress){
      const upper=rings[1],lower=rings[2];
      const transition=[.14,.3,.48,.66,.84].map(t=>opening.map((v,j)=>{
        const h=t*t*(3-2*t),p=upper[j];
        const q=add(mul(v,1-h),mul(p,h));
        const top=sub(v,above[j]),bottom=sub(lower[j],p);
        for(const axis of [0,2]){
          q[axis]+=clamp(top[axis]*3.45,-.055,.055)*t*(1-t)**2
            -bottom[axis]*2.86*t*t*(1-t);
        }
        q[1]=v[1]+(p[1]-v[1])*t;
        return q;
      }));
      rings.splice(0,1,...transition);
    }
    // Cull the fully enclosed parts of the thighs. Keep a small overlap
    // below the skirt to cover the leg when the hem lifts in the wind.
    const enclosed=({7:.75,10:.58,13:.14,14:.70,15:.55,17:.72})[o];
    const visibleLeg=dress?rings.filter(row=>row[0][1]<=enclosed):[opening,...rings];
    drape(g,visibleLeg,material((y,t)=>{
      const side=sin(t-.2*PI);
      if(!m){
        if(o===0&&side>.69)return [side>.86?ink:accent];
        if(o===1&&side>.91)return [side>.985?accent:ink];
        if([2,6,8].includes(o)){
          const wash=bell((y-.652)/.113)*Math.max(0,cos(t-.2*PI));
          const seam=side>.99||side<-.997;
          return [seam?blend(pants,accent,.38):shade(pants,1+wash*.33),21];
        }
        if(o===5&&y<.462)return [y>.411?accent:ink,20];
        if(o===12&&y>.693)return [side>.85||y<.712?accent:cloth];
        if(o===11&&y<.693)return [y>.677?accent:blend(skinC,ink,.77),19];
        if(o===14&&y>.411&&y<.494)return [y>.462?accent:cloth];
      }
      if(isPants)return [o===0&&side>.87?ink:o===0&&abs(y-.506)<.02?accent:pants];
      if(shorts&&y>.712)return [y<.747||side>.93?accent:cloth];
      if(o===7&&y>.645&&y<.693)return [y>.677?accent:ink];
      if([7,11,14].includes(o)&&y<(o===14?.494:.693))
        return [y>.677||y>.635&&y<.648?accent:ink];
      return flesh;
    }),dress?{}:{before:above,normals:s===1?hipNormals.map(v=>mul(v,-1)):hipNormals.slice().reverse()});
    const shoe=o===13?cloth:ink,startShoe=g.data.length;
    const dressShoe=[9,10,11,13,15].includes(o);
    if(!m&&[10,11,13,17].includes(o)){
      // Pointed pumps with a raised heel, curved sole and open instep.
      const pump=o===13?cloth:'#16131f';
      const sole=[[-.189,.021,.003,.004],[-.16,.007,.035,.036],[-.119,.004,.049,.05],
        [-.088,.009,.048,.06],[-.061,.025,.041,.068],[-.028,.059,.035,.067],
        [.002,.077,.038,.048],[.032,.078,.035,.042],[.045,.089,.004,.007]];
      const rings=sole.map(([pos,bottom,width,height])=>circle(20,t=>
        [s*foot+width*sin(t),bottom+height*(1-cos(t))*.5,forward+pos]));
      drape(g,rings,(_,t,i)=>i>=4&&i<7&&cos(t)<-.18?flesh:[pump,20]);
      g.tube([s*foot,.004,forward+.019],[s*foot,.084,forward+.014],.006,.014,pump,20,12);
      g.tube([s*foot,.004,forward+.019],[s*foot,.011,forward+.019],.006,.0065,'#b69161',3,10);
    }else if(dressShoe){
      const leather=o===9||o===15?accent:shoe;
      loft(g,[[.005,s*foot,forward-.063,.051,.105],[.022,s*foot,forward-.065,.058,.109],
        [.044,s*foot,forward-.059,.056,.108],[.068,s*foot,forward-.025,.05,.071],
        [.093,s*foot,forward,.045,.047],[.118,s*foot,forward,.044,.043],
        [.123,s*foot,forward,.03,.031]],(y,t)=>{
        if(y<.022)return [leather];
        if(y>.093)return [accent];
        if((o===9||o===15)&&y>.044)return flesh;
        return [leather,1];
      });
      g.box(s*foot,.025,forward+.018,.067,.044,.048,leather);
      g.oval(s*foot,.103,forward-.045,.009,.01,.006,'#e6ca78',3,8);
    }else loft(g,[[.004,s*foot,forward-.048,.058,.119],[.024,s*foot,forward-.048,.061,.124],
      [.051,s*foot,forward-.049,.059,.119],[.078,s*foot,forward-.024,.054,.094],
      [.115,s*foot,forward,.048,.054],[.136,s*foot,forward,.047,.051],
      [.137,s*foot,forward,.029,.031]],(y,t)=>[y<.024||y>.115||cos(t)>.95?accent:shoe]);
    const open=s*(m?.23:.15);
    for(let i=startShoe;i<g.data.length;i+=10){
      const u=g.data[i]-s*foot,v=g.data[i+2]-forward;
      g.data[i]=s*foot+u*cos(open)-v*sin(open);
      g.data[i+2]=forward+u*sin(open)+v*cos(open);
    }
  }
  if(dress){
    const h=({7:.716,10:.52,13:.057,14:.652,15:.473,17:.683})[o];
    const w=({7:.269,10:.215,13:.439,14:.272,15:.323,17:.222})[o];
    const fit=o===10||o===17,bridal=o===13,summer=o===15;
    const pleats=fit?0:bridal?12:summer?10:18;
    const fall=fit?0:13;
    const skirt=[[1.039,.14+.026*m,.112],[1.008,.157+.021*m,.122],[.984,.172+.012*m,.137],
      [.943,.202+.005*m,.158],[.9,.215+.003*m,.173],[.849,.219+.005*m,.171]];
    for(let i=1;i<=12;i++){
      const t=i/12;
      skirt.push([.849+(h-.849)*t,.219+.005*m+(w-.219-.005*m)*t,
        .171+((fit?.18:w*.82)-.171)*t]);
    }
    const rings=skirt.map(([y,a,d])=>circle(72,t=>{
      const f=clamp((.96-y)/(.96-h));
      const pleat=fit?0:.047*cos(pleats*t)*Math.sqrt(f);
      const sweep=bridal?.135*f*Math.max(0,-cos(t)):0;
      const wave=summer?.025*sin(5*t)*f*f:0;
      // Ease the back of the skirt over the same hip profile, then let the
      // fabric hang away from the leg. Keep the front hem level.
      const ease=m?0:bell((y-.881)/.114);
      const fold=o===17?.0045*bell((y-.915)/.124)*sin(107*y+2.9*sin(t)+.65*sin(3*t)):0;
      const x=sin(t)*(a+.012*ease+fold)*(1+pleat);
      const seat=ease*Math.max(0,-cos(t))**.68*(.039+.034*bell((abs(x)-.091)/.077));
      return [x,y+wave,.006-cos(t)*(d+fold)*(1+pleat)+sweep+seat];
    }));
    const lining=rings.at(-1).map(([x,y,z])=>[x*.8,y+.027,z*.78]);
    g.strip([rings.at(-1),lining],shade(cloth,.45),fall,true);
    drape(g,rings,(y,t,i)=>{
      if(o===17)return [i===17?blend(cloth,accent,.21):cloth,19];
      if(i<=2||i===17||o===14&&i===15)return [accent,fall];
      if(o===7&&i===16)return [ink,fall];
      if(summer&&i===14)return [blend(cloth,accent,.63),fall];
      if(fit&&abs(sin(t))>.97)return [accent,fall];
      return [shade(cloth,1-.065*cos(pleats*t)),fall];
    });
    if(bridal||summer){
      // Embroidered flowers are anchored to moving pleats.
      for(let i=0;i<72;i+=6){
        const [x,y,z]=rings[bridal?15:12][i];
        const a=i*PI/36;
        for(let j=0;j<5;j++){
          const t=j*PI*.4;
          g.oval(x*1.009+.014*cos(t)*cos(a),y+.014*sin(t),z*1.009+.014*cos(t)*sin(a),
            .011,.011,.011,accent,13,6);
        }
        g.oval(x*1.021,y,z*1.021,.008,.008,.008,'#ffbb5e',13,6);
      }
    }
    if(o===7||bridal){
      for(const s of sides)g.tube([0,1.016,-.129],[s*.054,1.018,-.124],.009,.028,accent);
      g.oval(0,1.016,-.136,.014,.017,.01,cloth);
    }
  }
  poseDriver(g,m);
  if(m)return g.bake();
  const face=niaLayer(0,[skin,dye,profile.lip].join('/'),layer=>niaFace(layer,skinC,dyes[dye],profile.lip));
  const locks=niaLayer(1,[skin,dye,hair].join('/'),layer=>niaHair(layer,hair,dyes[dye],skinC));
  // Keep the renderer's single-buffer draw for both preview and portrait.
  g.array=new Float32Array(face.length+locks.length+g.data.length);
  g.array.set(face);
  g.array.set(locks,face.length);
  g.array.set(g.data,face.length+locks.length);
  g.data=null;
  return g;
}
function poseDriver(g,m){
  // Balance the upper body over the supporting leg. Offset the shoulders
  // against the hips and turn the face back slightly towards the lens.
  for(let i=0;i<g.data.length;i+=10){
    const x=g.data[i],y=g.data[i+1],z=g.data[i+2];
    const a=(m?.043:-.07)*clamp((y-1.04)*3)-(m?.12:-.16)*clamp((y-1.46)*12);
    g.data[i]=x*cos(a)+z*sin(a)+(m?-.017:.049)*bell((y-.934)/.31)-(m?0:.023)*bell((y-1.39)/.215);
    g.data[i+1]=(y+x*(m?.049:-.061)*bell((y-1.38)/.19)+x*(m?0:.085)*bell((y-.933)/.22))*(m?1.047:1);
    g.data[i+2]=z*cos(a)-x*sin(a);
    const nx=g.data[i+3],nz=g.data[i+5];
    g.data[i+3]=nx*cos(a)+nz*sin(a);g.data[i+5]=nz*cos(a)-nx*sin(a);
  }
}
let driverBody,driverKey,wind=0,windVelocity=0;
function animateDriver(t,dt,drive){
  const key=JSON.stringify(look);
  if(key!==driverKey){
    if(driverBody)preview.release(driverBody);
    driverBody=driverMesh();driverKey=key;
  }
  const target=.057*sin(t*2)+.021*sin(t*4.5)+(drive?drive.speed*.00075-drive.turn*.092:0);
  while(dt>0){
    const step=Math.min(dt,.01);dt-=step;
    windVelocity+=((target-wind)*84-windVelocity*10)*step;
    wind+=windVelocity*step;
  }
}

const fitting={angle:-.31,shot:0};
function paintAvatar(canvas,full=false,t=0,viewpoint=null,profile=look,mesh=driverBody){
  const a=preview.canvas;
  if(viewpoint&&canvas.clientHeight&&canvas.clientWidth){
    const ratio=Math.min(2,Math.sqrt(680000/(canvas.clientWidth*canvas.clientHeight)));
    const w=round(canvas.clientWidth*ratio),h=round(canvas.clientHeight*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  if(a.width!==canvas.width||a.height!==canvas.height){a.width=canvas.width;a.height=canvas.height}
  const shot=full?viewpoint?.shot||0:2,scale=profile.body?1.047:1;
  const ears=profile.outfit===11&&shot!==2;
  const y=([.899,1.37,1.605][shot]+(ears?.109:0))*scale;
  const height=([2.03,1.046,.49][shot]+(ears?.211:0))*scale;
  const span=Math.max(height,[.99,.94,.45][shot]*a.height/a.width);
  const dist=span/(2*Math.tan(PI/12)),yaw=(viewpoint?.angle??-.23)+.018*sin(t);
  preview.begin([0,y+.044,-dist],[0,y,0],30,[t,0,0,0],[-.69,.71,-.93],zero,0,[wind,scale,1]);
  preview.draw(skyMesh);
  preview.draw(mesh,zero,basis(yaw));
  preview.finish?.();
  canvas.getContext('2d').drawImage(a,0,0,canvas.width,canvas.height);
}

// Keep only two small snapshots. The live model uses a single GPU buffer.
const portraits=[];
function driverPortrait(canvas,i){
  const key=JSON.stringify(looks[i]);
  if(canvas.dataset.preview===key)return;
  if(portraits[i]?.key!==key){
    const image=document.createElement('canvas');
    image.width=image.height=104;
    const mesh=driverKey===key?driverBody:driverMesh(looks[i]);
    paintAvatar(image,false,1,null,looks[i],mesh);
    if(mesh!==driverBody)preview.release(mesh);
    portraits[i]={key,image};
  }
  canvas.getContext('2d').drawImage(portraits[i].image,0,0,canvas.width,canvas.height);
  canvas.dataset.preview=key;
}
