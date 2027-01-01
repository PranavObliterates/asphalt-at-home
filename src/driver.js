// Original adult driver avatars. Coordinates are in a 104 x 164 sprite.
const tones=['#ffd8b7','#f3ac84','#c87a56','#985035','#683934','#45272b'];
const dyes=['#271b3a','#744333','#cb4b2e','#ffc353','#fcf2df','#eb3970','#fb91c9','#903fd9','#476bec','#19bdd2','#139878','#a0a7c5'];
const cuts=['Buzz','Cropped','Bob','Shoulder','Long','Waist','Ponytail','Twin tails','Waves'];
const styles=['Race suit','Tank top','Street tee','Bomber','Track shorts','Bodysuit','Denim vest','Femboy','Crop top','Bikini','Bodycon dress','Bunny suit','Bralette','Wedding dress','Sailor uniform','Summer dress'];
let look={body:0,skin:1,hair:4,dye:0,outfit:0,fabric:5,trim:4};

function driverMesh(){
  const g=new Mesh();
  const {body:m,skin,hair,dye,outfit:o,fabric,trim}=look;
  const skinC=tones[skin],hairC=dyes[dye],cloth=dyes[fabric],accent=dyes[trim];
  const leg=[0,1,2,3,5,6,8].includes(o);
  const suit=[0,3,5,7].includes(o),shorts=o===4||o===12;
  const pants=[0,5].includes(o)?cloth:'#283951';
  const dress=[7,10,13,14,15].includes(o),k='#151720';
  const neck=.055+m*.009,shoulder=.186+m*.04;
  function tailor(rows,col,mat=0){
    const rings=rows.map(([y,a,b])=>Array.from({length:25},(_,i)=>{
      const t=PI*i/12;
      return [cos(t)*a,y,b*sin(t)];
    }));
    g.strip(rings,col,mat,true);
  }
  // Face, ears, jaw and short fringe. The avatar faces -Z in the studio.
  g.tube([0,1.4,0],[0,1.59,0],neck,neck,skinC);
  g.oval(0,1.646,0,.108,.138,.112,skinC,0,24);
  g.oval(0,1.588,-.012,.083+m*.006,.077,.09,skinC);
  g.oval(0,1.61,-.107,.011,.022,.015,skinC);
  g.oval(0,1.574,-.103,.028,.006,.005,m?'#844831':'#b14a5a');
  for(const s of [-1,1]){
    g.oval(s*.101,1.618,0,.021,.033,.018,skinC);
    g.oval(s*.042,1.641,-.104,.022,.009,.008,'#fff9e8');
    g.oval(s*.042,1.641,-.112,.009,.01,.004,'#331e28');
    g.tube([s*.02,1.663,-.111],[s*.069,1.67,-.087],.006,.004,k);
    g.oval(s*.108,1.584,-.008,.006,.013,.007,accent,3);
  }
  g.oval(0,1.717,.013,.116,.083,.115,hairC,0,20);
  g.oval(0,1.655,.067,.109,.126,.073,hairC);
  if(hair>0){
    for(let i=-3;i<4;i++)g.tube([i*.021,1.754,-.063],[i*.026-.025,1.675+.01*sin(i),-.105],.034,.006,hairC);
    const length=[0,.098,.19,.315,.486,.723,.56,.54,.615][hair];
    for(let j=-6;j<=6;j++){
      let u=j/6,L=length*(.96+.07*cos(j));
      const x=hair===6?u*.049:hair===7?Math.sign(j)*.15+.03*u:u*.129;
      const z=hair===6?.157:.119-.13*u*u;
      if(hair===7&&j===0)continue;
      let p=[u*.094,1.724,.042];
      for(let i=1;i<=6;i++){
        const f=i/6;
        const q=[x+(hair===8?.026*sin(14*f):.013*sin(5*f))*u,1.724-L*f,z+.043*f];
        g.tube(p,q,.043-.024*f,i===6?.004:.042-.024*f,hairC,12,7);p=q;
      }
    }
  }
  if(o===11)for(let s of [-1,1]){
    g.oval(s*.066,1.866,0,.032,.131,.026,cloth,2);
    g.oval(s*.066,1.877,-.013,.018,.097,.018,accent,1);
  }
  if(o===13){
    g.oval(0,1.748,.048,.131,.072,.107,accent);
    g.oval(0,1.47,.2,.185,.32,.054,'#e4dfda',12);
  }
  const waist=.117+.037*m;
  const torso=[[.88,.165,.121],[.967,.17,.114],[1.067,waist,.096],[1.28,.177+.02*m,.128],[1.405,shoulder,.1],[1.45,.067,.068]];
  const hem=o===8||o===7?1.174:o===9||o===12?1.218:.962;
  tailor(torso.slice(0,3).concat([[1.265,.17,.115],[1.405,shoulder-.014,.086],[1.456,neck,neck]]),skinC);
  const top=[[hem,hem>1?.167: .176,hem>1?.124:.125],...torso.slice(2).filter(row=>row[0]>hem)];
  if([1,5,8,9,10,11,12,13,15].includes(o))top.splice(-2,2,[1.332,.17+.018*m,.122]);
  tailor(top,cloth,o===11?1:0);
  if(hem>1)tailor([[hem,.169,.126],[hem+.021,.173,.13]],accent);
  if([0,3,6,7].includes(o))g.tube([0,hem,-.13],[0,1.419,-.119],.009,.009,accent);
  if(o===14||o===11){
    for(let s of [-1,1])g.tri([s*.137,1.421,-.103],[0,1.29,-.142],[0,1.358,-.135],accent);
    g.tube([0,1.343,-.144],[0,1.246,-.139],.026,.009,'#d62a44');
  }
  for(let s of [-1,1]){
    const arm=[s*shoulder,1.345,0],elbow=[s*(.245+m*.027),1.11,.025],wrist=[s*.217,.891,-.072];
    const shortSleeve=[2,4,14].includes(o),sleeve=shortSleeve||suit;
    g.oval(...arm,.071,.076,.078,sleeve?cloth:skinC);
    g.tube(arm,elbow,.064,.044,suit?cloth:skinC);
    if(shortSleeve)g.tube(arm,add(mul(arm,.43),mul(elbow,.57)),.072,.066,cloth);
    g.oval(...elbow,.045,.045,.045,suit?cloth:skinC);
    g.tube(elbow,wrist,.047,.03,suit?cloth:skinC);
    g.oval(...wrist,.038,.072,.047,skinC);
    g.tube(wrist,add(wrist,[0,.035,0]),.043,.043,accent);
    if(top.at(-1)[0]<1.4&&o!==11)g.tube([s*.117,1.279,-.097],[s*.094,1.431,-.052],.017,.019,cloth);
    const hip=[s*.083,.911,0],knee=[s*.109,.534,-.05],ankle=[s*.133,.094,.008];
    const lc=leg?pants:skinC;
    g.tube(hip,knee,.089,.056,lc);
    g.oval(...knee,.057,.068,.056,lc);
    g.tube(knee,ankle,.061,.033,lc);
    if(shorts)g.tube(hip,[s*.094,.715,-.026],.094,.088,cloth);
    if([14,11,7].includes(o)){
      g.tube(ankle,knee,.041,.064,k);
      const p=o===14?.505:.68;
      if(o!==14)g.tube(knee,[s*.101,p,-.039],.063,.079,k);
      for(let j=0;j<2;j++)g.tube([s*.103,p-.043*j,-.043],[s*.103,p-.043*j-.018,-.043],.081,.081,accent);
    }
    g.oval(s*.133,.062,-.049,.062,.064,.123,k);
    g.box(s*.133,.03,-.05,.114,.021,.222,o===14?k:accent);
  }
  tailor([[.865,.174,.124],[.993,.175,.124]],leg?pants:cloth);
  if(dress){
    const h=({7:.71,10:.556,13:.079,14:.68,15:.515})[o],w=o===13?.41:o===10?.172:.254;
    const skirt=[[h,w,w*.86],[.93,.186,.144],[1.04,waist+.031,.117]];
    tailor(skirt,cloth,13);
    tailor([[h,w+.007,w*.86+.004],[h+.02,w+.005,w*.86+.003]],accent,13);
    if(o!==10)for(let j=0;j<16;j++){
      const a=j*PI/8;
      g.tube([.183*sin(a),.942,.141*cos(a)],[w*sin(a),h,w*.86*cos(a)],.003,.008,cloth,13,5);
    }
  }
  tailor([[.972,.181,.131],[1.004,.169,.12]],accent);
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
function paintAvatar(canvas,full=false,t=0){
  const a=preview.canvas;
  const w=full?356:128,h=full?548:128;
  if(a.width!==w||a.height!==h){a.width=w;a.height=h}
  const y=full?1:1.57;
  preview.begin([.22,y+.048,full?-3.15:-.91],[0,y,0],full?37:32,[t,0,0,0],[-.6,1,-1],zero,0,[wind,0,0]);
  preview.draw(driverBody,zero,basis(.09*sin(t)));
  canvas.getContext('2d').drawImage(a,0,0,canvas.width,canvas.height);
}
