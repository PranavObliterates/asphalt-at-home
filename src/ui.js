const paths={
  cup:'M6 3h12v5c0 6-3 8-6 8s-6-2-6-8V3M6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-5 0h10',
  left:'M16 4l-8 8 8 8',right:'M8 4l8 8-8 8',
  play:'M6 3l14 9-14 9Z',pause:'M8 5v14m8-14v14',
  close:'M5 5l14 14M19 5L5 19',
  sound:'M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q6 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zm13 0l6 6m0-6l-6 6',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  keys:'M2 5h20v14H2zm4 4h.2M10 9h.2M14 9h.2M18 9h.2M7 14h10',
  full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  car:'M3 17v-6l3-6h12l3 6v6H3zm0-6h18M6 14h2m8 0h2M5 17v2m14-2v2',
  flag:'M5 21V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
  bolt:'M14 2L4 14h7l-1 8 10-12h-7z',
  brake:'M3 7h18v11H3zm5 4v3m4-3v3m4-3v3',gas:'M7 2h10v20H7zm5 5v10',
  driver:'M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0M3 22q0-7 9-7t9 7'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','bolt'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const world=$('#world'),worldRenderer=new Renderer(world),preview=new Renderer(document.createElement('canvas'));
const touchDevice=window.matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touchDevice);
let autoGas=touchDevice,quality=1;
function profile(canvas,car,t){
  const a=preview.canvas;
  if(a.width!==600||a.height!==212){a.width=600;a.height=212}
  const angle=t*.41;
  preview.begin([6.02*sin(angle),1.63,-6.02*cos(angle)],[0,.6,0],21,[t,0,0,0],[-.5,1,-.6],zero);
  vehicle(preview,cars.indexOf(car),zero,identity,t*.54);
  preview.finish?.();
  canvas.getContext('2d').drawImage(a,0,0,canvas.width,canvas.height);
}
function toggleAuto(){
  autoGas=!autoGas;syncControls();save();
}
function syncControls(){
  $('#auto').textContent=autoGas?'Auto on':'Auto off';
  $('#auto').classList.toggle('active',autoGas);
  $('#camera').title=['Chase','Far chase','Hood'][view]+' camera · C';
}
let drag;
$('#home').addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))return;
  drag={x:e.clientX,id:e.pointerId};$('#home').setPointerCapture(e.pointerId);
});
$('#home').addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  orbit+=(e.clientX-drag.x)*5/innerWidth;drag.x=e.clientX;lastPaint=-1;
});
$('#home').onlostpointercapture=()=>drag=null;
