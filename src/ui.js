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
// Flat drawings for Nia's wardrobe. Keep thumbnails independent of the 3D
// renderer so opening the gallery never builds another set of driver meshes.
// Each outline has a second path in the outfit's saved accent colour.
const niaPatterns=[
  ['M25 4H39L41 8L49 11L57 34L50 37L43 21L45 32V60H34L32 39L30 60H19V32L21 21L14 37L7 34L15 11L23 8Z',
   'M18 10L31 19V8H33V19L46 10L48 14L33 24V30H44V34H20V30H31V24L16 14ZM19 45H30V48H19ZM34 45H45V48H34Z'],
  ['M19 8L26 6Q32 28 38 6L45 8Q41 20 47 24L43 39L48 56H16L21 39L17 24Q23 20 19 8Z',
   'M21 8L26 6Q32 28 38 6L43 8L39 10Q32 32 25 10ZM17 24L21 26L24 40L19 54H16L21 39ZM47 24L43 26L40 40L45 54H48L43 39Z'],
  ['M21 9Q32 16 43 9L51 12L61 25L50 33L45 28V55H19V28L14 33L3 25L13 12Z',
   'M23 10Q32 23 41 10Q32 15 23 10ZM24 30Q32 17 40 30ZM23 32H41V35H23ZM21 37H43V39H21Z'],
  ['M25 5H39L41 10L49 13Q56 15 59 46L51 50L45 31L47 54H17L19 31L13 50L5 46Q8 15 15 13L23 10Z',
   'M24 6H40L33 16V48H47V54H17V48H31V16ZM20 41L26 36L27 38L21 43ZM44 41L38 36L37 38L43 43ZM6 43L14 46L12 51L4 48ZM58 43L50 46L52 51L60 48Z'],
  ['M15 14H49L57 48L36 52L32 37L28 52L7 48Z',
   'M15 14H49L50 21H14ZM14 23L18 24L12 45L28 48V52L7 48ZM50 23L46 24L52 45L36 48V52L57 48Z'],
  ['M18 8L26 6Q32 18 38 6L46 8V21L43 34L48 43Q39 45 36 57H28Q25 45 16 43L21 34L18 21Z',
   'M18 14L25 24L24 35L29 49L17 42L21 34ZM46 14L39 24L40 35L35 49L47 42L43 34Z'],
  ['M20 9L26 5L32 15L38 5L44 9L45 20L50 25L46 54H18L14 25L19 20Z',
   'M20 9L26 5L32 15L38 5L44 9L33 25V54H31V25ZM18 26H28L27 33L23 35L19 33ZM36 26H46L45 33L41 35L37 33Z'],
  ['M22 6H42L52 11L58 35L51 38L43 19L45 29H19L21 19L13 38L6 35L12 11ZM19 33H45L54 56H10Z',
   'M22 6H42L32 17ZM19 25H45V29H19ZM12 51H52L54 56H10ZM21 35H24L21 50H18ZM40 35H43L46 50H43Z'],
  ['M18 13H25L27 22L32 25L37 22L39 13H46V25L49 32L44 48H20L15 32L18 25Z',
   'M18 24L32 29L46 24L47 27L32 32L17 27ZM19 43H45L44 48H20Z'],
  ['M17 7H20L22 14L32 27L42 14L44 7H47L45 15Q57 32 34 31L32 29L30 31Q7 32 19 15ZM12 38Q32 45 52 38L35 56H29Z',
   'M13 38Q32 44 51 38L47 43Q32 48 17 43ZM28 24L36 26V31L29 30Z'],
  ['M35 5H44L48 22L43 33Q49 44 46 59H18Q15 44 21 33L16 21Q33 16 35 5Z',
   'M40 5H44L48 22L43 33Q49 44 46 59H42Q45 44 39 33L43 22ZM20 36L40 21L39 26L19 40Z'],
  ['M27 23Q13 3 24 3Q31 7 31 22H33Q33 7 40 3Q51 3 37 23ZM17 31Q20 22 32 29Q44 22 47 31L43 41L46 48Q37 51 35 60H29Q27 51 18 48L21 41Z',
   'M26 24L32 27L38 24V31L32 28L26 31ZM21 40H43V44H21Z'],
  ['M16 10H20L23 25L32 31L41 25L44 10H48L47 27Q54 34 47 46H17Q10 34 17 27Z',
   'M15 39Q32 44 49 39L47 46H17ZM17 26L32 32L47 26L32 36Z'],
  ['M21 10Q24 5 32 10Q40 5 43 10L40 24Q52 36 60 57Q32 63 4 57Q12 36 24 24Z',
   'M23 20H41V25H23ZM25 25L17 54L22 52L28 25ZM39 25L47 54L42 52L36 25ZM7 52Q32 58 57 52L60 57Q32 63 4 57Z'],
  ['M22 6H42L57 19L49 27L44 22V32H20V22L15 27L7 19ZM20 33H44L54 56H10Z',
   'M22 6L32 17L42 6L47 10L35 21L38 28H26L29 21L17 10ZM12 50H52V53H12Z'],
  ['M20 5H23L24 14L32 18L40 14L41 5H44L46 20L41 29Q50 36 56 54Q32 62 8 54Q14 36 23 29L18 20Z',
   'M23 25H41V30H23ZM11 48Q32 55 53 48L55 52Q32 59 9 52ZM24 36H28V40H24ZM36 41H40V45H36Z'],
  ['M20 7H22L24 20L32 24L40 20L42 7H44L47 26Q42 39 49 55H15Q22 39 17 26Z',
   'M20 7H22L24 20L32 24L40 20L42 7H44L42 23L37 24L32 28L27 24L22 23ZM16 51H48L49 55H15Z'],
  ['M23 6V16H41V6L50 9L57 42L51 44L43 23L42 32Q49 44 47 58H17Q15 44 22 32L21 23L13 44L7 42L14 9Z',
   'M26 15L32 17L38 15V20L32 18L26 20ZM21 33L44 37L44 39L20 35ZM19 39L45 42L45 44L19 41Z']
];
const niaHairIcons=[
  'M13 28Q9 3 32 4Q55 3 51 28L46 19Q32 10 18 19Z',
  'M12 34Q4 7 25 5Q51 -2 53 21L50 33L43 18Q30 26 20 19Z',
  'M12 48Q1 4 32 4Q63 4 52 48L43 52L45 24Q35 25 27 16L18 26L21 52Z',
  'M5 55Q12 42 10 25Q9 4 32 4Q55 4 54 25Q52 42 59 55H42L46 25Q38 21 31 12Q26 21 18 25L22 55Z',
  'M9 61L10 25Q10 4 32 4Q54 4 54 25L55 61L41 55L46 26Q35 20 32 11Q29 20 18 26L23 55Z',
  'M5 62L10 20Q11 3 32 3Q53 3 54 20L59 62L45 60L44 25L32 11L20 25L19 60Z',
  'M40 13Q63 -1 58 29Q54 46 60 57Q41 51 49 19ZM13 32Q7 7 31 6Q53 3 51 32L45 24Q32 21 23 14L17 26Z',
  'M15 16Q3 6 4 28Q7 45 2 55Q15 55 14 32L18 23Q31 21 32 12Q33 21 46 23L50 32Q49 55 62 55Q57 45 60 28Q61 6 49 16Q32 -6 15 16Z',
  'M22 5Q5 6 10 27Q1 37 10 45L5 58Q20 65 22 49Q14 38 20 24L27 13Q37 25 44 25Q50 42 43 47Q38 61 56 60L53 48Q63 41 54 28Q58 0 22 5Z',
  'M22 10Q18 0 32 1Q46 0 42 10Q57 15 52 33L57 57L43 55L46 29Q39 26 32 13Q25 26 18 29L21 55L7 57L12 33Q7 15 22 10Z',
  'M12 36Q4 4 32 4Q60 4 52 36Q59 40 53 46Q58 51 51 55L49 62L45 54Q41 49 46 45Q41 39 46 35V23L38 25L34 18L30 25L26 20L18 25V35Q23 39 18 45Q23 49 19 54L15 62L13 55Q6 51 11 46Q5 40 12 36Z'
];
function niaArtwork(key,index){
  const path=(shape,fill)=>'<path d="'+shape+'" fill="'+fill+'" stroke="#080d1f" stroke-opacity=".32" stroke-width="1.25" stroke-linejoin="round"/>';
  let art;
  if(key==='outfit'){
    const [fabric,trim]=closets[0][index],[body,detail]=niaPatterns[index];
    art=path(body,garmentColour(index,fabric))+path(detail,dyes[trim]);
  }else{
    const skin=tones[looks[0].skin],hair=niaTint(dyes[looks[0].dye]);
    art=path('M26 44H38V51L49 58L32 62L15 58L26 51Z',skin)+
      path('M15 26Q15 9 32 9Q49 9 49 26Q48 45 32 50Q16 45 15 26Z',skin)+
      path(niaHairIcons[index],hair)+
      '<path stroke="#2c1524" stroke-width="2.2" d="M21 30l7 1m8 0l7-1"/><path d="M27 39Q32 42 37 39" fill="none" stroke="#b14258" stroke-width="2"/>';
  }
  return '<svg viewBox="0 0 64 64" aria-hidden="true">'+art+'</svg>';
}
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
