// Body profiles specify glass width, roof, rear fascia, lamps and aero.
// The last three performance fields are km/h, launch acceleration and grip.
const cars=[
  ['Veloce GT',334,13.8,8.5, 42,22,0,1, 'ffedb5 ff8762 ff352e db102a 920e39 500f39'],
  ['Strada R',347,13,7.7, 38,24,1,1, 'fff9ca fff57e ffbe1f e5741a 9f3927 542039'],
  ['Nova S',321,15,9.2, 44,26,2,2, 'efffff 88fffb 1cdbed 1785c9 304394 241960'],
  ['Tempesta',359,12.2,7.3, 35,20,3,3, 'fffeef ffdcff e578ff a13af8 6223b0 3b146d'],
  ['Cometa 88',312,15.7,9.6, 45,28,1,2, 'ffffff fff8f1 cfd5fa 9290c2 5e518b 37265a'],
  ['Vortex X',342,13.2,8.2, 36,21,0,1, 'f9ffc8 dcff60 8fe711 32ab33 167058 143959'],
  ['Solara',327,14.5,8.9, 41,25,2,0, 'fff5be ffbb86 ff668f f32380 a81769 610f56'],
  ['Inferna',354,12.8,7.5, 40,23,3,1, 'fffcac ffb338 ff6a19 ea3621 98213b 581139']
  ,['Apex RS',338,13.6,8.4, 46,25,4,3, 'fcfbff e7f8ff 8fc0ff 4d76e3 2d3897 151559'],
  ['Orion',318,15.2,9.7, 42,25,5,0, 'ffffed e8fff2 75ffc5 32cfa7 2585a2 114466'],
  ['Spectra',362,12.1,7, 34,19,6,1, 'ffffff bba7d8 524863 2e2847 1c132f 120c1b'],
  ['Lyra GT',326,14.3,9.1, 44,27,7,2, 'fff2ef ffe7b5 db9a54 b2602e 883732 461937'],
  ['Cyclone',351,12.9,7.9, 39,21,5,3, 'f6ffcb fcff91 d6f037 96ac07 576516 2b3623'],
  ['Mirage',336,13.5,8.6, 42,25,1,0, 'fffffd f6ceff c9a1fa 8856de 4e2c82 30205a'],
  ['Ardent',331,14.1,8.8, 43,24,6,2, 'fffbef ffbaa2 fe6244 fc3c39 9b1530 491127'],
  ['Kestrel',345,13.3,8.1, 36,21,4,1, 'ffffff f9ffff 32aaff 2253e9 16279e 22135b'],
  ['Pulse Z',324,14.7,9.4, 40,28,3,2, 'fff6f4 ffbdee fd448a cd0c4b 820e3d 351029'],
  ['Sable',357,12.5,7.6, 37,19,7,0, 'eeffff afd4d8 536479 383d50 302547 12152a'],
  ['Ember',341,13.7,8.3, 39,22,2,3, 'fffceb ffdca6 fa8525 c65312 8e232b 591b36'],
  ['Radian',329,14.6,9, 46,27,4,2, 'ffffe3 fff571 ecb331 99663c 7c3034 431739'],
  ['Ion 7',366,11.9,7.1, 33,19,5,1, 'ffffff ecc8ff a947ff 751eff 4e13bc 271166'],
  ['Falco',348,13.1,8, 39,22,0,3, 'faffff c8ffff 61f2de 13a2b3 126f83 173651'],
  ['Lumen',317,15.4,9.8, 42,28,7,2, 'ffffff fffff9 fff4e1 d8ad90 815877 4a2745'],
  ['Blitz V',355,12.6,7.8, 36,20,6,3, 'fff8fd ffaffa ff51da d81695 921554 441346']
].map(([name,max,acc,grip,cabin,roof,lights,wing,colors])=>({name,max,acc,grip,cabin,roof,lights,wing,p:colors.split(' ').map(v=>'#'+v)}));

const carbon='#12161e',rubber='#191b21',steel='#c7cdd4',glass='#0b1723',led='#fff5dc';
const axle=1.39;
function buildWheel(){
  const g=new Mesh();
  const disc=(r,x,w,c,m=0,n=44)=>g.tube([x,0,0],[x+w,0,0],r,r,c,m,n);
  disc(.363,-.14,.28,rubber);
  disc(.347,.14,.017,'#0d1013');
  disc(.316,.157,.005,'#26262c');
  disc(.292,.162,.004,steel,3);
  disc(.27,.166,.002,'#0c1016');
  disc(.225,.168,.004,'#585961',3);
  disc(.193,.172,.002,'#34363b');
  g.box(.176,.025,-.18,.014,.21,.063,'#ef4322');
  for(let i=0;i<10;i++){
    let a=i*PI/5,y=cos(a),z=sin(a);
    g.box(.182,y*.165,z*.165,.024,.217,.032,steel,3,basis(0,-a));
    g.box(.196,y*.178,z*.178,.004,.174,.011,'#626c7a',3,basis(0,-a));
  }
  disc(.078,.184,.02,'#878b94',3);disc(.043,.205,.003,carbon);
  for(let j=0;j<5;j++){
    const a=2*PI*j/5;
    g.box(.207,cos(a)*.058,sin(a)*.058,.012,.015,.015,steel,3);
  }
  return g.bake();
}
let wheelMesh;
function buildBody(car){
  const {p,wing,lights,cabin,roof}=car;
  const family=lights%4,g=new Mesh(),paint=p[2],black='#080a0f';
  const height=1.16+(roof-19)*.017,width=.60+(cabin-33)*.011;
  const tail=[.81,.84,.94,.78][family];
  const profile=[
    [-2.32,.91,tail-.055,tail],[-2.22,1.02,tail,tail+.024],
    [-1.99,1.072,tail-.01,tail+.025],[-1.68,1.094,.81,.896],[-1.39,1.10,.8,.91],[-1.1,1.084,.774,.88],
    [-.91,1.04,.77,.82],[-.59,1.005,.75,.782],[.12,.98,.72,.753],[.59,1.004,.69,.752],
    [.94,1.03,.68,.774],[1.14,1.046,.654,.848],[1.39,1.051,.625,.881],[1.62,1.045,.574,.843],
    [1.86,1.02,.527,.70],[2.12,.965,.487,.566],[2.32,.77,.444,.456]
  ];
  for(let j=profile.length-1;j>0;j--){
    const a=profile[j-1],b=profile[j];
    const list=[];
    for(let k=1;k<6;k++)list.push(a.map((v,i)=>v+(b[i]-v)*k/6));
    profile.splice(j,0,...list);
  }
  for(let s of [-1,1]){
    const rows=profile.map(([z,w,h,b])=>[[0,h,z],[s*w*.42,h+.016,z],[s*w*.68,b-.044,z],[s*w*.86,b,z],[s*w*.966,b-.032,z],[s*w,b-.066,z]]);
    g.strip(rows,paint,1,true);
    const sides=profile.map(([z,w,h,b])=>{
      const edge=Math.max(.175,Math.abs(abs(z)-axle)<.41?.354+sqrt(Math.max(0,.409**2-(abs(z)-axle)**2)):.175);
      return [[s*w,b-.066,z],[s*w*1.003,Math.max(edge,(b-.085+edge)*.61),z],[s*w*.986,edge,z]];
    });
    g.strip(sides,paint,1,true);
    for(let a of [-axle,axle]){
      const arc=[];
      for(let i=0;i<=32;i++){
        let t=PI*i/32;
        const u=a+.405*cos(t),w=profile.reduce((best,p)=>abs(p[0]-u)<abs(best[0]-u)?p:best)[1];
        arc.push([[s*w,.354+.41*sin(t),u],[s*(w+.009),.354+.381*sin(t),a+.382*cos(t)]]);
      }
      g.strip(arc,paint,1,true);
    }
    for(let i=1;i<profile.length;i++){
      let a=sides[i-1][2],b=sides[i][2];
      g.quad(a,b,[s*.78,b[1],b[2]],[s*.78,a[1],a[2]],carbon);
    }
    g.box(s*.93,.149,0,.19,.085,1.96,carbon);
    g.box(s*1.025,.178,0,.025,.041,1.86,p[3],1);
    // Flank intakes and door shut lines.
    const cut=family===2?.69:-.89,sign=family===2?-1:1;
    g.quad([s*1.045,.65,cut],[s*1.01,.544,cut+sign*.67],[s*1.014,.204,cut+sign*.21],[s*1.046,.215,cut],carbon);
    g.tube([s*1.045,.65,cut],[s*1.005,.54,cut+sign*.74],.023,.01,paint,1);
    g.box(s*1.01,.66,-.34,.025,.02,.154,carbon);
    // LED front lights and intakes


    g.box(s*.586,.274,2.348,.351,.141,.037,black);
    g.tube([s*.849,.76,.53],[s*1.063,.88,.46],.032,.024,carbon);
    g.oval(s*1.1,.88,.45,.119,.053,.105,paint,1);
    g.box(s*1.102,.874,.367,.17,.054,.024,glass,2);
  }
  g.box(0,.284,0,1.59,.23,4.48,black);
  // Close the nose below the bonnet and follow the contour of each intake.
  for(let s of [-1,1]){

    g.strip([[[0,.44,2.32],[s*.325,.46,2.32],[s*.65,.456,2.32],[s*.77,.39,2.32]],
             [[0,.33,2.362],[s*.325,.33,2.362],[s*.65,.33,2.362],[s*.77,.3,2.362]]],paint,1);
    g.quad([s*.77,.39,2.32],[s*.97,.49,2.12],[s*.957,.153,2.12],[s*.77,.175,2.32],paint,1);
    g.tube([s*.485,.49,2.257],[s*.905,.59,2.114],.037,.045,carbon,0,9);
    g.tube([s*.484,.502,2.288],[s*.9,.6,2.153],.014,.016,led,4,10);
    g.tube([s*.9,.60,2.153],[s*.937,.669,1.954],.015,.006,led,4);
    for(let j=0;j<3;j++)g.box(s*.58,.228+j*.049,2.353,.308,.014,.015,'#3c4650');
    g.tube([s*.19,.67,1.391],[s*.42,.543,2.014],.021,.011,p[3],1);
  }
  // Shaped greenhouse, raked windshield, quarter windows, pillars and roof.
  const cab=[
    [-1.76,.734,tail+.017,.757],[-1.41,.726,.933,.78],
    [-.65-(family===2?.2:0),width,height-.044,.79],[-.36,width,height,.766],
    [.09+(family===1?.14:0),width-.006,height-.015,.743],[.33,width+.021,height-.072,.717],
    [1.17+(family===3?.19:0),.808,.702,.672]
  ];
  for(let s of [-1,1]){
    const glassRows=cab.map(([z,w,h,base])=>[[0,h,z],[s*w*.74,h-.021,z],[s*w,h-.068,z],[s*.867,base,z]]);
    g.strip(glassRows,glass,2);
    g.strip(glassRows.slice(2,6).map(r=>r.slice(0,3).map(v=>add(v,[0,.013,0]))),family===3?carbon:paint,1,true);
    for(let i=1;i<cab.length;i++){
      const a=glassRows[i-1],b=glassRows[i];
      g.tube(a[2],b[2],.032,.032,paint,1,7);
      g.tube(a[3],b[3],.022,.023,carbon,0,7);
      if(i<3)g.quad(a[2],b[2],b[3],a[3],paint,1);
    }
    g.tube(glassRows[2][2],glassRows[3][3],.062,.06,paint,1);
    g.tube(glassRows[5][2],glassRows[6][3],.034,.035,carbon);
    if(family!==2)g.quad([s*.48,.858,-1.86],[s*.79,.857,-1.88],glassRows[2][2],[s*.56,height-.11,-.76],paint,1);
  }
  for(let j=0;j<6;j++)g.box(0,tail+.03+j*(1.035-tail)*.122,-1.96+.13*j,1.11-j*.034,.036,.082,carbon,0,basis(0,.12));
  g.box(0,.251,2.286,1.59,.182,.13,paint,1);
  g.box(0,.255,2.344,.732,.174,.058,carbon);
  g.box(0,.139,2.16,1.815,.065,.476,carbon);
  // Transom, recessed grille and diffuser.
  g.box(0,.461,-2.288,1.848,tail-.175,.086,paint,1);
  g.box(0,tail-.134,-2.342,1.817,.193,.037,black);
  g.box(0,.403,-2.34,1.786,.131,.044,paint,1);
  g.box(0,.228,-2.334,1.849,.186,.108,carbon);
  for(let i=-4;i<=4;i++)g.box(i*.14,.204,-2.399,.033,.155,.134,black);
  for(let i=-7;i<=7;i++)g.box(i*.052,.66,-2.364,.021,.096,.008,'#262831');
  g.box(0,.421,-2.373,.493,.127,.019,carbon);
  g.box(0,.421,-2.387,.426,.081,.01,'#e1e0d9');
  for(let i=0;i<6;i++)g.box(-.159+i*.063,.42,-2.395,.027,.06,.01,carbon);
  for(let s of [-1,1]){
    const Y=tail-.124;
    const point=(x,y)=>[s*x,Y+y,-2.379];
    const lamp=(x,y,a,b)=>{
      g.tube(point(x,y),point(a,b),.029,.029,'#f50914',4,8);
      g.tube(add(point(x,y),[0,0,-.027]),add(point(a,b),[0,0,-.027]),.009,.009,'#ffb384',4,6);
    };
    if(lights===1||lights===4){
      for(let x of [.486,.739]){
        g.tube(point(x,0),[s*x,Y,-2.395],.102,.102,'#ff1723',4,28);
        g.tube(point(x,0),[s*x,Y,-2.4],.064,.064,'#6c0714',0,24);
      }
    }else if(lights===3||lights===6){
      for(let j=0;j<3;j++)lamp(.36+.17*j,-.05,.476+.17*j,.053);
    }else if(lights===2||lights===5){
      lamp(0,.013,.854,.013);lamp(.76,-.05,.86,.013);
    }else{
      lamp(.86,.048,.313,.028);lamp(.313,.028,.48,-.052);lamp(.48,-.052,.805,-.052);
    }
    for(let x of [.698,.855]){
      g.tube([x*s,.245,-2.305],[x*s,.245,-2.453],.076,.076,steel,3,20);
      g.tube([x*s,.245,-2.445],[x*s,.245,-2.46],.059,.059,black,0,20);
    }
    if(wing===1||wing===3){
      g.box(s*.54,tail+.122,-2.062,.046,.255,.134,carbon);
      g.box(s*1.059,tail+.258,-2.127,.038,.125,.31,paint,1);
    }
  }
  g.box(0,tail+.008,-2.283,1.87,.046,.176,wing===2?carbon:paint,1);
  if(wing===1||wing===3)g.box(0,tail+.238,-2.14,2.13,.054,.29,carbon,2,basis(0,-.075));
  return g.bake();
}
function orient(mat,[x,y,z]){
  return [0,1,2].map(i=>mat[i]*x+mat[3+i]*y+mat[6+i]*z);
}
function vehicle(renderer,id,pos,rot,travel,turn=0,boost=0){
  const car=cars[id];
  // Distant cars occupy just a few pixels on the software renderer.
  if(renderer.software&&travel&&pos[2]>13){
    if(!car.distant){
      const g=new Mesh();
      g.box(0,.45,0,2,.59,4.55,car.p[2],1);
      g.box(0,.88,-.18,1.6,.42,2.16,glass,2);
      for(const s of [-1,1]){
        g.box(s*.67,.58,-2.31,.47,.09,.08,'#ff1936',4);
        for(const z of [-1,1])g.box(s*.94,.315,z*axle,.245,.63,.68,rubber);
      }
      car.distant=g.bake();
    }
    renderer.draw(car.distant,pos,rot);return;
  }
  if(!car.mesh)car.mesh=buildBody(car);
  if(!wheelMesh)wheelMesh=buildWheel();
  renderer.draw(car.mesh,pos,rot);
  for(const x of [-1,1])for(const z of [-1,1]){
    const local=basis((x<0?PI:0)+(z>0?turn*.18:0),-travel/.363*x);
    let axes=[];
    for(let i=0;i<9;i+=3)axes.push(...orient(rot,local.slice(i,i+3)));
    renderer.draw(wheelMesh,add(pos,orient(rot,[x*.916,.364,z*axle])),axes);
  }
  if(boost){
    if(!car.flame){
      const jet=new Mesh();
      for(let s of [-1,1])for(let a of [.698,.855]){
        jet.tube([s*a,.245,-2.46],[s*a,.29,-3.39],.074,.002,'#1eb3ff',4);
        jet.tube([s*a,.245,-2.46],[s*a,.25,-2.9],.079,.001,'#9cffff',4);
      }
      car.flame=jet.bake();
    }
    renderer.draw(car.flame,pos,rot);
  }
}
