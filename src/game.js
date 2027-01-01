const dialog=$('dialog'),content=$('#content');
let chosen=0,course=0,mode=0,best=0,fastest=0,run=null,panel='',page=0;
let keys=new Set(),touches=new Map(),last=0,accum=0,lastPaint=-1,clock=0;
const all=s=>[...document.querySelectorAll(s)];
const km=z=>(z/1000).toFixed(2)+' km';
const elapsed=t=>floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const storageKey='sunset-rush-v1';
function save(){
  try{
    const {music,sfx,muted,track}=radio;
    localStorage.setItem(storageKey,JSON.stringify({chosen,course,mode,best,fastest,look,looks,closets,music,sfx,muted,track,view,autoGas}));
  }catch{} // A drive still works with browser storage disabled.
}
try{
  const data=JSON.parse(localStorage.getItem(storageKey))||{};
  const valid=(x,length)=>Number.isInteger(x)&&x>=0&&x<length?x:0;
  chosen=valid(data.chosen,cars.length);course=valid(data.course,routes.length);mode=valid(data.mode,3);
  best=Math.max(0,+data.best||0);fastest=Math.max(0,+data.fastest||0);
  restoreDrivers(data);
  for(const key of ['music','sfx','track'])if(Number.isInteger(data[key]))radio[key]=valid(data[key],key==='track'?2:101);
  radio.muted=!!data.muted;view=valid(data.view,3);
  if(typeof data.autoGas==='boolean')autoGas=data.autoGas;
}catch{}
function resize(){
  const budget=(worldRenderer.software?270000:touchDevice?840000:2050000)*quality;
  const ratio=Math.min(window.devicePixelRatio||1,Math.sqrt(budget/Math.max(1,innerWidth*innerHeight)));
  world.width=Math.max(1,round(innerWidth*ratio));world.height=Math.max(1,round(innerHeight*ratio));
  lastPaint=-1;
}
function menu(){
  $('#position').textContent='Garage   /   '+String(chosen+1).padStart(2,'0')+'   —   24';
  $('#spec').textContent=cars[chosen].max+' km/h   •   '+routes[course][0];
  $('#camera').hidden=!run;syncControls();
  $('#model').textContent=cars[chosen].name;
  $('#modes span').textContent=modeNames[mode];
  $('#modes').title='Mode and location / '+routes[course][0];
  $('#record').textContent=mode===1&&fastest?elapsed(fastest):km(best);
  $('#audio').innerHTML=icon(radio.muted?'mute':'sound');
  $('#home').hidden=!!run;$('#hud').hidden=!run;
  $('#pause').hidden=!run;$('#driver').hidden=$('#help').hidden=!!run;
  lastPaint=-1;
}
function cycle(n){
  chosen=(chosen+n+cars.length)%cars.length;menu();save();
}
function clearKeys(){
  touches.clear();keys.clear();all('#touch button').forEach(el=>el.classList.remove('on'));
}
function openPanel(name,title,html,wide=false){
  clearKeys();panel=name;radio.stop();
  dialog.classList.toggle('wide',wide);
  dialog.classList.toggle('casting',name==='studio');
  $('#heading').textContent=title;content.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$('#back').focus({preventScroll:true});
}
function closePanel(){
  if(panel==='audio')radio.stop();
  if(panel==='finish'){home();return}
  if(panel==='help'&&run){pauseGame();return}
  panel='';dialog.close();save();menu();clearKeys();
  if(run)radio.play();
}
function home(){
  radio.stop();run=null;panel='';dialog.close();menu();save();clearKeys();
}
const btn=(id,label,primary=false)=>'<button id="'+id+'" class="btn '+(primary?'primary':'')+'">'+label+'</button>';
function options(list,index){
  return list.map((v,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+v+'</option>').join('');
}
function garage(){
  const car=cars[chosen];
  const meter=(name,n)=>'<div class="stat">'+name+'<div class="track"><div style="width:'+round(n)+'%"></div></div></div>';
  openPanel('garage','Garage / '+(page+1)+' of 3',
    '<div class="showcase"><canvas width="600" height="212"></canvas><small>Steel rims</small></div>'+
    '<div class="grid">'+cars.slice(page*8,page*8+8).map((c,i)=>'<button data-id="'+(page*8+i)+'" class="tile '+(chosen===page*8+i?'selected':'')+'"><i style="background:'+c.p[2]+'"></i>'+c.name+'</button>').join('')+'</div>'+
    '<div class="stat"><button id="older" aria-label="Previous page">'+icon('left')+'</button>'+car.name+' / '+car.max+' km/h<button id="newer" aria-label="Next page">'+icon('right')+'</button></div>'+
    meter('Acceleration',car.acc*6.2)+meter('Handling',car.grip*10)+btn('use','Use car',true),true);
  all('.tile').forEach(el=>{
    const id=Number(el.dataset.id);

    el.onclick=()=>{chosen=id;menu();garage()};
  });
  $('#older').onclick=()=>{page=(page+2)%3;cycle(-8);garage()};
  $('#newer').onclick=()=>{page=(page+1)%3;cycle(8);garage()};
  $('#use').onclick=closePanel;
}
function modes(){
  openPanel('modes','Choose a drive',
    ['Dodge traffic and count overtakes. New scenery every 2.2 km.','Beat five rivals to the 5 km finish.','Just you and the endless open road. No traffic or timer.']
      .map((v,i)=>'<button class="row '+(mode===i?'selected':'')+'">'+icon(['bolt','flag','car'][i])+'<span>'+modeNames[i]+'<small>'+v+'</small></span></button>').join('')+
    '<label>Location<select id="location">'+options(routes.map(r=>r[0]),course)+'</select></label>'+btn('apply','Done',true));
  all('.row').forEach((el,i)=>el.onclick=()=>{mode=i;menu();modes()});
  $('#location').onchange=e=>{course=Number(e.target.value);menu()};
  $('#apply').onclick=closePanel;
}
function studio(){
  const names=['Onyx','Cocoa','Copper','Gold','Ivory','Cherry','Rose','Violet','Cobalt','Aqua','Jade','Silver'];
  const tonesList=['Porcelain','Peach','Amber','Bronze','Umber','Espresso'];
  const lipNames=['Natural','Rosewood','Coral','Scarlet','Berry','Plum'];
  const tabs=(id,labels)=>'<div class="switch" id="'+id+'">'+labels.map((v,i)=>
    '<button aria-pressed="'+(i===0)+'">'+v+'</button>').join('')+'</div>';
  const leads=drivers.map((name,i)=>'<button class="lead" aria-pressed="'+(look.body===i)+'">'+
    '<canvas width="104" height="104"></canvas><span>'+name+'<small>'+(i?'Male':'Female')+'</small></span></button>').join('');
  const swatches=(key,label,colors=dyes,labels=names)=>'<div class="color-set"><div>'+label+
    '<output id="'+key+'-name"></output></div><div class="palette">'+colors.map((c,i)=>
      '<button style="--color:'+c+'" data-field="'+key+'" data-value="'+i+'" title="'+labels[i]+
      '" aria-label="'+label+' / '+labels[i]+'"></button>').join('')+'</div></div>';
  fitting.shot=0;fitting.angle=-.31;
  openPanel('studio','Choose your driver',
    '<div class="studio"><div class="stage"><canvas id="avatar" width="480" height="680" aria-label="3D driver. Drag to rotate."></canvas>'+
    '<div class="orbit"><button aria-label="Rotate left">'+icon('left')+'</button><button aria-label="Rotate right">'+icon('right')+'</button></div>'+
    tabs('shots',['Full body','Torso','Face'])+'</div>'+
    '<div class="custom"><div class="leads">'+leads+'</div>'+
    tabs('edits',['Wardrobe','Appearance'])+
    '<div id="wardrobe"><div id="outfit-picker"></div>'+swatches('fabric','Fabric')+swatches('trim','Accent')+'</div>'+
    '<div id="features" hidden><div id="hair-picker"></div>'+swatches('dye','Hair colour')+swatches('skin','Skin tone',tones,tonesList)+
    '<div id="makeup">'+swatches('lip','Lipstick',lipColours,lipNames)+'</div></div>'+
    btn('ready','Select driver',true)+'</div></div>',true);
  const canvas=$('#avatar');
  const mark=(selector,i)=>all(selector).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  let displayedBody;
  const label=key=>key==='hair'?'Hairstyle':'Outfit';
  function closeGallery(){
    const trigger=$('.browse[aria-expanded="true"]');
    if(!trigger)return;
    trigger.setAttribute('aria-expanded','false');
    $('#'+trigger.id+'-choices').hidden=true;
    trigger.closest('.browsing').classList.remove('browsing');
  }
  function mountPicker(key){
    const list=driverOptions(look.body,key),name=label(key);
    const slot=$('#'+key+'-picker');
    slot.classList.toggle('illustrated',look.body===0);
    const control=look.body?
      '<select id="'+key+'" aria-label="'+name+'">'+options(list,look[key])+'</select>':
      '<button class="browse" id="'+key+'" aria-expanded="false" aria-controls="'+key+'-choices"></button>';
    slot.innerHTML='<div class="stepper"><button aria-label="Previous '+name+'">'+icon('left')+'</button>'+
      control+'<button aria-label="Next '+name+'">'+icon('right')+'</button></div>';
    const trigger=$('#'+key);
    const choose=i=>{
      closeGallery();
      if(key==='outfit')chooseOutfit(i);
      else look.hair=i;
      refresh();
    };
    trigger.previousElementSibling.onclick=()=>choose((look[key]+list.length-1)%list.length);
    trigger.nextElementSibling.onclick=()=>choose((look[key]+1)%list.length);
    if(look.body){
      trigger.onchange=()=>choose(Number(trigger.value));
      return;
    }
    const gallery=document.createElement('div');
    gallery.id=key+'-choices';gallery.className='lookbook';gallery.hidden=true;
    gallery.setAttribute('role','group');gallery.setAttribute('aria-label',name+' choices');
    slot.append(gallery);
    trigger.onclick=()=>{
      if(!gallery.hidden){closeGallery();return}
      slot.parentElement.classList.add('browsing');
      trigger.setAttribute('aria-expanded','true');
      gallery.innerHTML=list.map((v,i)=>'<button data-choice="'+i+'" aria-pressed="'+(i===look[key])+'">'+
        niaArtwork(key,i)+'<span>'+v+'</span></button>').join('');
      gallery.hidden=false;
      const current=gallery.children[look[key]];
      current.focus({preventScroll:true});
      current.scrollIntoView({block:'nearest'});
    };
    trigger.onkeydown=e=>{
      if(e.key==='ArrowDown'){e.preventDefault();trigger.click()}
    };
    gallery.onclick=e=>{
      const item=e.target.closest('[data-choice]');
      if(!item)return;
      choose(Number(item.dataset.choice));
      trigger.focus({preventScroll:true});
    };
    gallery.onkeydown=e=>{
      const i=Number(e.target.dataset.choice);
      const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-3,ArrowDown:i+3,Home:0,End:list.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      gallery.children[clamp(next,0,list.length-1)].focus();
    };
  }
  function refresh(){
    mark('.lead',look.body);
    $('#makeup').hidden=look.body!==0;
    $('#ready').textContent='Select '+drivers[look.body].split(' ')[0];
    if(displayedBody!==look.body){
      closeGallery();displayedBody=look.body;
      mountPicker('outfit');mountPicker('hair');
    }
    for(const key of ['outfit','hair']){
      const list=driverOptions(look.body,key),control=$('#'+key),i=look[key];
      if(look.body){control.value=i;continue}
      control.innerHTML=niaArtwork(key,i)+'<span><small>'+label(key)+' &nbsp; '+String(i+1).padStart(2,'0')+
        ' / '+list.length+'</small><b>'+list[i]+'</b></span><i aria-hidden="true"></i>';
    }
    all('[data-field]').forEach(el=>{
      const key=el.dataset.field;
      el.setAttribute('aria-pressed',String(look[key]===Number(el.dataset.value)));
      if(look[key]===Number(el.dataset.value))$('#'+key+'-name').textContent=el.title;
    });
    save();
  }
  all('.lead').forEach((el,i)=>{
    el.onclick=()=>{look=looks[i];refresh()};
  });
  all('#shots button').forEach((el,i)=>el.onclick=()=>{fitting.shot=i;mark('#shots button',i)});
  all('#edits button').forEach((el,i)=>el.onclick=()=>{
    closeGallery();
    $('#wardrobe').hidden=!!i;$('#features').hidden=!i;mark('#edits button',i);
  });
  all('[data-field]').forEach(el=>el.onclick=()=>{
    const field=el.dataset.field;
    look[field]=Number(el.dataset.value);
    if(field==='lip'){fitting.shot=2;mark('#shots button',2)}
    if(field==='fabric'||field==='trim')rememberFabric();
    refresh();
  });
  let pointer;
  canvas.onpointerdown=e=>{
    if(pointer)return;
    canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX};
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==pointer?.id)return;
    fitting.angle-=(e.clientX-pointer.x)*2*PI/canvas.clientWidth;
    pointer.x=e.clientX;
  };
  canvas.onlostpointercapture=()=>{pointer=null};
  all('.orbit button').forEach((el,i)=>el.onclick=()=>{fitting.angle+=(i?-.5:.5)});
  $('#ready').onclick=closePanel;
  refresh();
  all('.lead canvas').forEach((el,i)=>driverPortrait(el,i));
}
function help(){
  openPanel('help','Controls',
    [['Accelerate','W / Up'],['Brake','S / Down'],['Steer','A D / Left Right'],['Nitro','Shift / Space'],['Camera','C'],['Auto acceleration','F'],['Pause','P / Esc'],['Mute','M']].map(([a,b])=>'<div class="stat">'+a+'<span>'+b+'</span></div>').join('')+
    '<small>Auto accelerates for you on touchscreens. Turn it off to drive with the pedals. Hold the bolt for nitro. Close passes refill it faster.</small><small>Use the flag to change mode and location. Select your portrait to change driver.</small>'+btn('ok','Got it',true));
  $('#ok').onclick=closePanel;
}
function audioSettings(){
  radio.init();radio.levels();
  openPanel('audio','Sound',
    [['music','Music'],['sfx','Engine / FX']].map(([k,label])=>'<label>'+label+'<input type="range" min="0" max="100" id="'+k+'" value="'+radio[k]+'"></label>').join('')+
    '<button class="row" id="station">'+icon('play')+'Track / '+radio.songs[radio.track]+'</button>'+btn('toggle',radio.muted?'Unmute':'Mute all')+btn('done','Done',true));
  for(const k of ['music','sfx'])$('#'+k).oninput=e=>{radio[k]=Number(e.target.value);radio.levels()};
  $('#station').onclick=()=>{radio.next();$('#station').innerHTML=icon('play')+'Track / '+radio.songs[radio.track];radio.song.play().catch(()=>{})};
  $('#toggle').onclick=()=>{radio.muted=!radio.muted;radio.levels();audioSettings()};
  $('#done').onclick=closePanel;
}
function start(){
  clearKeys();panel='';dialog.close();document.activeElement?.blur();
  run=newRun(mode,course,chosen);radio.squeal=-1;radio.play();radio.motor.playbackRate=.45;menu();
  $('#progress').hidden=mode!==1;
  $('#progress').innerHTML='<i></i>'.repeat(6);
  $('#tip').textContent='W  Accelerate     /     A D  Steer     /     Shift  Nitro     /     C  Camera';
  accum=0;save();
}
function pauseGame(){
  if(!run||run.done)return;
  openPanel('pause','Paused',btn('resume','Resume',true)+btn('retry','Restart')+btn('keys','Controls')+btn('end','End drive'));
  $('#resume').onclick=closePanel;$('#retry').onclick=start;$('#keys').onclick=help;$('#end').onclick=()=>results(false);
}
function results(sprint){
  const r=run;
  if(sprint&&(!fastest||r.time<fastest))fastest=r.time;
  save();
  openPanel('finish',sprint?(r.rank===1?'Winner!':'Place '+r.rank+' / 6'):'Drive complete',
    '<canvas class="podium" width="356" height="548"></canvas><div>'+drivers[look.body]+' · '+cars[chosen].name+'</div>'+
    '<div class="stat">Distance<span>'+km(r.z)+'</span></div>'+
    '<div class="stat">Top speed<span>'+round(r.peak*3.6)+' km/h</span></div>'+
    (sprint?'<div class="stat">Time<span>'+elapsed(r.time)+'</span></div>':r.mode===0?'<div class="stat">Overtakes<span>'+r.passed+'</span></div>':'')+
    btn('again','Drive again',true)+btn('exit','Main menu'));
  $('#again').onclick=start;$('#exit').onclick=home;
}
function inputs(){
  const down=(...codes)=>codes.some(k=>keys.has(k)||[...touches.values()].includes(k));
  return {gas:autoGas||down('KeyW','ArrowUp'),brake:down('KeyS','ArrowDown'),left:down('KeyA','ArrowLeft'),
    right:down('KeyD','ArrowRight'),nitro:down('Space','ShiftLeft','ShiftRight')};
}
function hud(r){
  $('#mode').textContent=modeNames[mode]+' / '+routes[(course+r.sector)%routes.length][0];
  $('#distance').textContent=mode===1?r.rank+' / 6':km(r.z);
  $('#extra').textContent=mode===0?r.passed+' passes':mode===1?elapsed(Math.max(0,r.time))+' / '+km(finish-r.z)+' left':'';
  $('#speed').textContent=round(r.speed*3.6);
  $('#fuel').style.width=r.fuel+'%';
  $('#notice').textContent=r.time<0?Math.ceil(-r.time):r.ttl>0?r.banner:'';
  $('#tip').hidden=r.time>5;
  if(mode===1)all('#progress i').forEach((el,i)=>el.style.left=(clamp((r.traffic[i]||r).z/finish)*100)+'%');
}
let slow=0,lastPortrait=-1;
function frame(now){
  const dt=clamp((now-last)/1000,0,.1);last=now;
  if(!panel)clock+=dt;
  if(run&&!panel){
    // Back off resolution when a phone repeatedly misses its frame budget.
    slow=dt>.038?slow+1:Math.max(0,slow-1);
    if(slow>34&&quality>.52){quality*=.74;resize();slow=0}
    const k=inputs();accum+=dt;
    while(accum>=1/120&&!run.done){
      tick(run,k,1/120,s=>radio.effect(s));accum-=1/120;
    }
    if(run.mode===0&&run.z>best)best=run.z;
    hud(run);radio.update(run);
    if(run.done)results(true);
  }
  if(lastPaint<0||!panel&&(run||now-lastPaint>65)){
    lastPaint=now;road(run,clock);worldRenderer.finish?.();
  }
  if(now-lastPortrait>42){
    lastPortrait=now;
    if(panel==='garage')profile($('.showcase canvas'),cars[chosen],now/1000);
    else if(panel==='studio'||panel==='finish'||!run&&!panel){
      animateDriver(now/1000,.045,run);
      if(panel==='studio'){
        paintAvatar($('#avatar'),true,now/1000,fitting);
        driverPortrait(all('.lead canvas')[look.body],look.body);
      }else if(panel)paintAvatar($('#content canvas'),true,now/1000);
      else if(preview.software)driverPortrait($('#driver canvas'),look.body);
      else paintAvatar($('#driver canvas'),false,now/1000);
    }
  }
  requestAnimationFrame(frame);
}
$('#camera').onclick=()=>{view=(view+1)%3;syncControls();save()};
$('#auto').onclick=toggleAuto;
$('#back').onclick=closePanel;
dialog.oncancel=e=>{
  e.preventDefault();
  const trigger=$('.browse[aria-expanded="true"]');
  if(trigger){trigger.click();trigger.focus({preventScroll:true});return}
  closePanel();
};
$('#prev').onclick=()=>cycle(-1);$('#next').onclick=()=>cycle(1);
$('#garage').onclick=()=>{page=floor(chosen/8);garage()};
$('#modes').onclick=modes;$('#driver').onclick=studio;
$('#audio').onclick=audioSettings;$('#help').onclick=help;
$('#start').onclick=start;$('#pause').onclick=pauseGame;
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('#app').requestFullscreen()}catch{}
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(panel){if(panel==='pause'&&e.code==='KeyP'&&!e.repeat)closePanel();return}
  const k=e.code;
  if(k==='KeyM'&&!e.repeat){radio.muted=!radio.muted;radio.levels();menu();save();return}
  if(!run){
    if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();cycle(k==='ArrowLeft'?-1:1)}
    if(k==='Enter'&&document.activeElement===document.body&&!e.repeat)start();
    return;
  }
  if(k==='KeyC'&&!e.repeat)$('#camera').click();
  if(k==='KeyF'&&!e.repeat)toggleAuto();
  if(k==='Escape'||k==='KeyP'){if(!e.repeat)pauseGame();return}
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
  keys.add(k);
});
document.addEventListener('keyup',e=>keys.delete(e.code));
all('[data-code]').forEach(el=>{
  el.onpointerdown=e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId);touches.set(e.pointerId,el.dataset.code);el.classList.add('on');
  };
  el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{touches.delete(e.pointerId);el.classList.remove('on')};
});
function loseFocus(){clearKeys();save();if(run&&!panel)pauseGame()}
window.addEventListener('blur',loseFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
window.addEventListener('pagehide',save);
window.addEventListener('resize',resize);
resize();menu();requestAnimationFrame(frame);
