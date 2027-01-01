// Original adult drivers. Mesh coordinates are metres, facing -Z.
const tones=['#ffd8b7','#f3ac84','#c87a56','#985035','#683934','#45272b'];
const dyes=['#271b3a','#744333','#cb4b2e','#ffc353','#fcf2df','#eb3970','#fb91c9','#903fd9','#476bec','#19bdd2','#139878','#a0a7c5'];
const cuts=['Buzz','Cropped','Bob','Shoulder','Long','Waist','Ponytail','Twin tails','Waves'];
const styles=['Race suit','Tank top','Street tee','Bomber','Track shorts','Bodysuit','Denim vest','Femboy','Crop top','Bikini','Bodycon dress','Bunny suit','Bralette','Wedding dress','Sailor uniform','Summer dress'];
const drivers=['Nia Vega','Roman Vale'];
const looks=[
  {body:0,skin:1,hair:8,dye:0,outfit:8,fabric:5,trim:4},
  {body:1,skin:2,hair:1,dye:0,outfit:1,fabric:8,trim:4}
];
// Each outfit keeps its own fabric and trim for each driver.
const outfitColors=[[2,4],[8,4],[4,0],[0,2],[9,4],[7,11],[8,4],[0,6],
  [5,4],[9,3],[5,0],[0,5],[7,6],[4,3],[8,4],[6,4]];
const closets=looks.map(()=>outfitColors.map(pair=>pair.slice()));
let look=looks[0];
function chooseOutfit(index){
  look.outfit=index;
  [look.fabric,look.trim]=closets[look.body][index];
}
function rememberFabric(){
  closets[look.body][look.outfit]=[look.fabric,look.trim];
}
function restoreDrivers(data){
  const fields={skin:tones,hair:cuts,dye:dyes,outfit:styles,fabric:dyes,trim:dyes};
  const active=data.look?.body===1?1:0;
  looks.forEach((profile,i)=>{
    const saved=i===active?data.look:data.looks?.[i];
    closets[i].forEach((pair,j)=>{
      const value=data.closets?.[i]?.[j];
      if(Array.isArray(value)&&value.length===2&&value.every(n=>Number.isInteger(n)&&n>=0&&n<dyes.length))
        closets[i][j]=value.slice();
    });
    for(const [key,choices] of Object.entries(fields)){
      const value=saved?.[key];
      if(Number.isInteger(value)&&value>=0&&value<choices.length)profile[key]=value;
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

function driverMesh(profile=look){
  const g=new Mesh();
  const {body:m,skin,hair,dye,outfit:o,fabric,trim}=profile;
  const skinC=tones[skin],cloth=dyes[fabric],accent=dyes[trim],ink='#181929';
  const pants=o===0?cloth:'#26334c',isPants=[0,1,2,3,6,8].includes(o);
  const dress=[7,10,13,14,15].includes(o),shorts=o===4||o===12;
  const sleeves=[0,3,7].includes(o),tee=[2,4,14].includes(o);
  const straps=[1,5,8,9,10,11,12,13,15].includes(o);
  const glossy=o===11?1:0;
  const flesh=[skinC,15],neck=m?.081:.048;
  const sides=[-1,1];
  driverFace(g,m,skinC,hair,dyes[dye]);
  loft(g,[[1.395,0,.007,neck+.036,.08],[1.47,0,.003,neck,.058],
    [1.525,0,.009,neck,.059],[1.593,0,.011,neck+.009,.064]],()=>flesh);
  // Paired measurements at the pelvis, waist, rib cage, chest and clavicle.
  // The front contours flow into the armholes and back of the same garment.
  const sections=[
    // height, half widths F/M, depths F/M, chest relief F/M
    [.847,.195,.183,.132,.121],[.876,.203,.184,.139,.124],
    [.911,.204,.18,.146,.126],[.946,.19,.175,.135,.126],
    [.98,.166,.17,.115,.121],[1.005,.15,.165,.107,.117],
    [1.022,.139,.161,.101,.114],[1.063,.123,.154,.092,.109],
    [1.094,.12,.154,.09,.109],[1.129,.124,.16,.094,.114],
    [1.163,.134,.175,.101,.124],[1.18,.142,.183,.105,.127,.004,.001],
    [1.198,.151,.194,.109,.129,.036,.004],
    [1.214,.157,.205,.113,.132,.071,.008],
    [1.235,.163,.215,.115,.132,.092,.025],
    [1.258,.171,.223,.117,.133,.103,.043],
    [1.28,.175,.232,.117,.133,.101,.05],
    [1.308,.178,.24,.117,.131,.087,.052],
    [1.334,.179,.245,.114,.129,.061,.047],
    [1.352,.182,.246,.11,.125,.04,.038],
    [1.377,.185,.244,.102,.119,.019,.024],
    [1.401,.179,.239,.086,.103,.006,.01],
    [1.419,.149,.201,.075,.093],[1.44,.08,.135,.064,.081],
    [1.457,neck,neck,.058,.069]
  ];
  const loose=[3,6,7,14].includes(o);
  const hem=[7,8].includes(o)?1.163:[9,12].includes(o)?1.198:.98;
  const jacket=o===3||o===6||o===7;
  const trunk=sections.map(row=>circle(56,t=>{
    const y=row[0],ease=loose&&y>hem?.018*bell((y-1.1)/.18):0;
    const padding=jacket&&y>=hem&&y<1.419?.013:0;
    const x=(row[1+m]+ease+padding)*sin(t),front=cos(t);
    const shape=m?.51+.55*bell((abs(x)-.108)/.077):.49+.54*bell((abs(x)-.086)/.066);
    const relief=(row[5+m]||0)*shape*Math.max(0,front)**.58;
    const seat=.019*bell((y-.91)/.104);
    const lats=m?.022*bell((y-1.302)/.105)*Math.max(0,-front):0;
    const absLine=m?.008*bell((abs(x)-.046)/.04)*bell((y-1.11)/.128)*(.7+.3*cos(y*100)):0;
    let curve=0;
    const line=bell((y-1.334)/.046);
    if(straps&&front>0){
      curve=.038*line*(abs(sin(t))-.42);
      if(o===11||o===13)curve=.025*line*bell((abs(x)-.072)/.045);
      if(o===10)curve=.029*line*sin(t);
      if(o===9||o===12)curve=.033*line*bell((abs(x)-.084)/.052);
    }
    // Raise the leg openings towards the hips on one-piece and swim suits.
    const lift=[9,11,5].includes(o)?.052*abs(sin(t))*clamp((.98-y)/.133):0;
    return [x,y+curve+lift,seat-(row[3+m]+ease+padding)*front-relief+lats-absLine*Math.max(0,front)];
  }));
  const chestPanel=(_,t,i)=>{
    const y=(sections[i-1][0]+sections[i][0])*.5;
    const side=abs(sin(t)),front=cos(t);
    if(y<.98){
      if(o===9&&y>.946)return flesh;
      if(o===9&&y>.911)return [accent];
      if(isPants)return [o===0&&side>.95?ink:pants];
      return [cloth,glossy];
    }
    if(y<1.005&&o===8)return [ink];
    if(y<hem)return flesh;
    if(y<1.005&&![5,10,11,13,15].includes(o))return [o===0?ink:accent];
    if(y<hem+.018&&hem>1)return [accent];
    if(straps&&y>1.334){
      const width=o===9||o===12?.12:.245;
      if(o===11||o===13||o===10&&sin(t)<0||abs(side-.65)>width||y>1.419)return flesh;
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
    if(o===2&&y>1.256&&y<1.31&&front>.25)return [accent];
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
  const below=trunk[0].map(([x,y,z],j)=>[x*.975,.79,z*(.76+.2*abs(sin(j*PI/28)))]);
  const hipNormals=drape(g,trunk,chestPanel,{before:below});
  // Raised trim follows the actual contour even on the two different
  // chest profiles. The surface underneath stays closed along every seam.
  const piping=(row,c,r=.0035,mat=0)=>{
    const points=row.map(([x,y,z])=>[x*1.017,y,z*1.022,r]);
    line(g,points,c,mat);
  };
  if(straps)piping(trunk.at(-7),accent,o===13?.005:.003);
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
    const i=o===9||o===12?1:2;
    const strap=trunk.slice(-6,-2).map(r=>r.slice(6-i,7+i).map(([x,y,z])=>[x*s,y+.002,z-.002]));
    const back=trunk.slice(-6,-2).reverse().map(r=>r.slice(22-i,23+i).reverse().map(([x,y,z])=>[x*s,y+.002,z+.002]));
    g.strip([...strap,strap.at(-1).map(([x,y])=>[x,y+.008,0]),...back],cloth,0,true);
  }
  if(sleeves||o===11||o===6){
    loft(g,[[1.423,0,0,neck+.034,.081],[1.463,0,0,neck+.011,.071],[1.475,0,0,neck+.009,.069],
      [1.475,0,0,neck,.057]],(y)=>[y>1.463||o===11?accent:ink]);
  }
  if([0,7].includes(o)){
    const seam=trunk.filter(row=>row[0][1]>=hem&&row[0][1]<=1.44)
      .map(row=>[0,row[0][1],row[0][2]-.003,.004]);
    line(g,seam,ink);
    g.box(0,1.401,-.098,.013,.029,.008,'#d1d4e1',3);
  }
  if([1,8,12].includes(o)){
    const metal=m?'#d6dfef':'#ffd682';
    // Chain rests on the collarbones.
    for(const s of sides)line(g,[[s*neck,1.461,0,.0035],[s*(neck+.006),1.438,-.06,.0035],
      [s*.052,1.415,-.098,.0035],[s*.028,1.391,-.119,.0035],[0,1.382,-.129,.0035]],metal,3);
    if(m)g.box(0,1.365,-.151,.021,.039,.007,metal,3,basis(.13,-.59,.18));
    else g.oval(0,1.373,-.135,.008,.012,.006,metal,3);
  }
  if([0,1,2,3,4,6,8].includes(o)){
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
        const a=radius*(m?1.02:1.05)+(o===3?.012:0);
        return [s*(x+a*v[0]),y+a*v[1],z+a*v[2]];
      });
    });
    drape(g,armRings,(_,t,i)=>{
      const y=(arm[i-1][0]+arm[i][0])/2-lift*clamp((i-12)/7);
      if(tee&&y>1.24)return [y<1.257?accent:cloth];
      if(o===11&&i>=17)return [accent,1];
      if(o===3&&i>=16)return [ink];
      if(i===18)return [accent,3];
      if(!sleeves)return flesh;
      if(y<.908)return [ink];
      return [y>1.377||y<.963?ink:y>1.257&&y<1.282||cos(t)>.96?accent:cloth];
    });
    const [,x,z]=arm.at(-1),hand=o===0?ink:skinC;
    const startHand=g.data.length;
    loft(g,[[.902,s*x,z,.024,.028],[.873,s*x,z-.003,.026,.038],
      [.837,s*x,z-.01,.022,.035],[.824,s*x,z-.01,.016,.031]],()=>[hand]);
    for(let i=0;i<4;i++){
      const l=.049-.006*(i-1)**2;
      line(g,[[s*x,.838,z-.036+i*.017,.01],[s*(x-.006),.813,z-.034+i*.017,.009],
        [s*(x-.016),.813-l*.57,z-.031+i*.017,.006]],hand);
    }
    line(g,[[s*x,.88,z-.023,.016],[s*(x-.018),.855,z-.05,.012],[s*(x-.024),.831,z-.056,.007]],hand);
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
    const above=opening.map(v=>[v[0],v[1]+.036,v[2]]);
    const rings=leg.map(([y,u,b,a,d])=>{
      const f=clamp((.94-y)/.85),extra=m?.01*bell((y-.63)/.18)+.006-.027*bell((y-.84)/.092):0;
      return circle(40,t=>{
        const angle=t-.2*PI;
        return [s*(u+(foot-.13)*f+Math.min(a+extra,u+(foot-.13)*f)*sin(angle)),y,b+forward*f-(d+extra)*cos(angle)];
      });
    });
    // Cull the fully enclosed parts of the thighs. Keep a small overlap
    // below the skirt to cover the leg when the hem lifts in the wind.
    const enclosed=({7:.75,10:.58,13:.14,14:.70,15:.55})[o];
    const visibleLeg=dress?rings.filter(row=>row[0][1]<=enclosed):[opening,...rings];
    drape(g,visibleLeg,(y,t)=>{
      const side=sin(t-.2*PI);
      if(isPants)return [o===0&&side>.87?ink:o===0&&abs(y-.506)<.02?accent:pants];
      if(shorts&&y>.712)return [y<.747||side>.93?accent:cloth];
      if(o===7&&y>.645&&y<.693)return [y>.677?accent:ink];
      if([7,11,14].includes(o)&&y<(o===14?.494:.693))
        return [y>.677||y>.635&&y<.648?accent:ink];
      return flesh;
    },dress?{}:{before:above,normals:s===1?hipNormals.map(v=>mul(v,-1)):hipNormals.slice().reverse()});
    const shoe=o===13?cloth:ink,startShoe=g.data.length;
    const dressShoe=[9,10,11,13,15].includes(o);
    if(dressShoe){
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
    const h=({7:.716,10:.52,13:.057,14:.652,15:.473})[o];
    const w=({7:.269,10:.215,13:.439,14:.272,15:.323})[o];
    const fit=o===10,bridal=o===13,summer=o===15;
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
      return [sin(t)*a*(1+pleat),y+wave,.006-cos(t)*d*(1+pleat)+sweep];
    }));
    const lining=rings.at(-1).map(([x,y,z])=>[x*.8,y+.027,z*.78]);
    g.strip([rings.at(-1),lining],shade(cloth,.45),fall,true);
    drape(g,rings,(y,t,i)=>{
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
  return g.bake();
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
