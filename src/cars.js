// Body profiles specify glass width, roof, rear fascia, lamps and aero.
// The last three performance fields are km/h, launch acceleration and grip.
const cars=[
  ['Veloce GT',334,13.8,8.5, 42,22,0,0, 'ffedb5 ff8762 ff352e db102a 920e39 500f39'],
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

function makeCar({p,cabin:b,roof,lights,wing}){
  ctx=surface(180,80);
  const k='#0d0b20',carbon='#221634',slate='#49305a',steel='#917291';
  const [white,shine,paint,mid,low,deep]=p;
  const y=30-roof;
  for(let side=0;side<2;side++){
    ctx.save();
    if(side){ctx.translate(180,0);ctx.scale(-1,1)}
    // Tyres and suspension
    box(k,12,43,24,36);box(k,15,78,18,2);
    for(let u=14;u<34;u+=4)box('#1e142c',u,64,2,14);
    box(carbon,9,73,5,3);
    // Roof and wraparound glass
    poly(k,22,36,48-b*.22,y+5,90-b,y+2,104-b,y,90,y,90,37);
    poly(paint,25,33,88-b,y+5,94-b,y+3,108-b,y+1,90,y+1,90,34);
    line(shine,94-b,y+3,108-b,y+1);box(white,108-b,y+1,b-18,1);
    poly(low,27,30,93-b,y+5,100-b,y+5,52,32);
    poly(k,34,29,96-b,y+5,108-b,y+3,90,y+3,90,34);
    poly('#392653',37,28,98-b,y+6,108-b,y+4,90,y+4,90,24);
    poly('#745085',98-b,y+6,108-b,y+4,90,y+4,90,y+6,108-b,y+7,45,y+13);
    poly('#a56289',101-b,y+6,113-b,y+4,127-b,y+4,78-b,y+14);
    for(let i=0;i<(wing===2?2:4);i++){
      const a=y+10+i*4;
      box(k,52-i*3,a,38+i*3,3);box(slate,53-i*3,a,37+i*3,1);
    }
    line(white,27,26,89-b,y+5,2);
    line(shine,32,23,89-b,y+6);
    // Wing mirrors and wheel arches
    poly(k,10,21,24,23,31,31,24,31,20,27,7,26,5,23,6,21);
    box(paint,7,21,13,3);box(shine,9,21,9,1);box(mid,20,22,3,3);
    poly(k,9,38,15,30,23,27,40,25,54,29,90,29,90,74,26,74,10,67);
    poly(paint,11,38,16,31,24,28,39,26,53,30,90,30,90,70,26,70,12,65);
    poly(mid,12,38,38,32,90,32,90,68,24,69,11,65);
    poly(shine,14,36,19,31,27,28,38,27,51,30,90,30,90,31,43,32,26,32);
    line(white,20,31,36,27);
    box(shine,14,35,8,1);
    if(wing===1||wing===3){
      box(k,29,21,5,11);box(slate,30,21,1,9);
      poly(k,3,16,16,15,90,19,90,23,16,20,5,22);
      line(wing===3?slate:paint,5,17,89,20,2);line(shine,9,16,89,19);
      box(k,3,14,6,10);box(low,4,15,3,7);
    }
    if(wing===2){box(k,12,29,78,4);box(paint,13,29,77,2);box(shine,14,29,76,1)}
    // Recessed tail panel
    poly(deep,11,38,34,34,90,35,90,51,27,51,11,47);
    poly(k,13,39,32,35,90,36,90,49,26,49,13,45);
    for(let j=0;j<3;j++)box(carbon,31,39+3*j,59,1);
    if(lights===0){
      poly('#c70d39',15,39,34,36,71,39,59,47,25,47,15,44);
      poly('#ff364d',16,39,34,37,67,39,57,45,27,45,16,43);
      poly('#fff6bc',18,40,33,38,64,40,58,42,33,40,18,42);
      poly(deep,29,42,37,41,54,43,52,44,36,44);
      line('#ffaca1',31,45,54,45);
    }else if(lights===1){
      for(let u of [28,46]){
        disc(low,u,42,8,7);disc('#ff395a',u,42,7,6);disc('#ffd690',u,42,6,5);disc('#ed1240',u,42,5,4);disc(deep,u,42,3);
      }
    }else if(lights===2){
      box('#ff2446',17,38,73,6);box('#ffefbc',18,39,70,2);
      for(let u=20;u<55;u+=6)box('#ff9b7c',u,43,4,3);
    }else if(lights===4){
      for(let u of [22,36,50]){
        box('#ee123f',u,37,10,10);box('#fff5b6',u+1,38,8,8);box(low,u+2,39,6,6);
      }
    }else if(lights===5){
      poly('#ff255f',15,36,50,44,90,44,90,47,46,47,20,42);
      line('#fffcbb',19,38,49,44,2);box('#ffb887',49,44,41,1);
    }else if(lights===6){
      for(let j of [0,4]){
        line('#ff1f32',18,38+j,69,40+j,3);line('#fffaa6',19,38+j,69,40+j);
      }
    }else if(lights===7){
      disc('#ff182d',31,42,11,7);disc('#ffecbb',31,42,9,5);disc('#c40d41',31,42,7,4);
      box('#ff2b58',48,39,21,5);box('#ffcc9c',48,40,20,1);
    }else{
      for(let u=21;u<58;u+=12){
        line('#ff1535',u,39,u+7,45,4);line('#fff8d6',u,39,u+7,45,2);
      }
    }
    // Bumper facets
    poly(paint,12,48,27,51,90,50,90,54,34,55,15,53);
    line(shine,15,49,35,52);line(shine,35,52,67,51);
    poly(low,12,51,21,63,46,65,63,56,90,56,90,69,27,71,12,65);
    poly(deep,12,59,25,67,49,67,67,58,90,58,90,71,27,71,12,66);
    poly(k,17,54,38,56,47,62,27,62);
    for(let i=0;i<3;i++)box(slate,22+3*i,56+i*2,13,1);
    line(paint,14,64,24,68,2);
    // Diffuser and titanium pipes
    poly(k,9,67,27,69,47,67,63,60,90,60,90,75,18,74,9,72);
    line(slate,11,69,31,71);
    for(let i=0;i<3;i++)line(carbon,62+i*10,67,58+i*11,74,3);
    box(shine,16,65,7,1);
    const u=wing===3?70:43;
    disc(slate,u,67,9,5);disc(steel,u,66,8,4);disc(k,u,67,7,4);disc('#511534',u,67,4,2);
    ctx.restore();
  }
  box(k,75,52,30,12);box('#ffdb99',77,53,26,9);
  ['111010101111101','101010101000101','111010101110111','110010100010101','101011101110101'].forEach((row,j)=>{
    [...row].forEach((v,i)=>{if(+v)box(carbon,79+i*1.5,55+j,1.5,1)});
  });
  poly('#fff1b0',85,40,90,42,95,40,90,46);
  if(lights===1||lights===5){
    box(k,69,36,42,3);box(shine,70,36,40,1);
    for(let x of [24,143])for(let i=0;i<3;i++)box(carbon,x-i,53+i*3,14,2);
  }
  if(lights===2||lights===6){
    box(paint,73,y+3,34,26-y);box(shine,77,y+3,26,23-y);
    for(let i=0;i<3;i++)box(k,80,12+i*5,20,3);
    box(k,25,60,130,3);box(shine,24,60,132,1);
  }
  if(lights===3||lights===7){
    for(let x of [49,120]){
      line(k,x,11,x+(x<90?-10:10),27,7);
      line(shine,x,11,x+(x<90?-10:10),27,2);
    }
  }
  if(lights>=4){
    // Central spine, contrast stripe and aero extensions for the second series.
    for(let i of [29,50,64])box(lights%2?white:carbon,86,i,8,3);
    box(carbon,7,62,5,11);box(carbon,168,62,5,11);
    if(lights===4||lights===7)for(let x of [12,143])box(paint,x,73,25,2);
  }
  const result=ctx.canvas;ctx=screen2d;return result;
}
cars.forEach(c=>c.sprite=makeCar(c));
function drawCar(id,x,y,w,brake=false,boost=false,t=0,turn=0,travel=0){
  const c=cars[id],h=round(w*80/180);
  w=round(w);x=round(x);y=round(y);
  ctx.save();
  ctx.translate(x,y);
  if(w>24){
    ctx.globalAlpha=.68;disc('#0b0820',0,-1,w*.53,w*.052);
    ctx.globalAlpha=1;
    if(brake)glow(0,0,w*.48,'#ff204267');
    for(let s of [-1,1]){
      glow(w*.29*s,-h*.16,w*.26,brake?'#ff284890':'#ff123324');
    }
  }
  ctx.transform(1,turn*.028,-turn*.09,1,0,0);
  if(abs(turn)>.12&&w>=50){
    const side=turn>0?-1:1;
    wheel(side*w*.43,-h*.20,w*.09,travel*2.9*side,.21+.5*abs(turn));
  }
  ctx.drawImage(c.sprite,-floor(w/2),-h,w,h);
  if(w>40){
    for(let s of [-1,1]){
      glow(s*w*.29,-h*.48,w*.14,brake?'#ff3939ed':'#ff303052');
      if(boost){
        let a=round(w*s*(c.wing===3?.11:.26)),b=-round(h*.16),n=w*.04;
        const len=round(n*(3+sin(t*45+s)));
        glow(a,b,n*3,'#4affff');
        poly('#385dff',a-n,b,a+n,b,a+s*n,b+len);
        poly('#59ebff',a-n,b,a+n,b,a+s*n*.5,b+len*.75);
        disc('#ffffff',a,b+1,n*.7,n*.54);
      }
    }
  }
  ctx.restore();
}

// Steel dish, ventilation holes, machined lip, hub and five lug nuts.
function wheel(x,y,r,angle,squash=1){
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(squash,1);
  const metal=gradient(-r,2*r,'#fcfeff','#8797ae','#e9f4fc','#5b607a','#dcdfee');
  disc('#0b0a1d',0,0,r);
  disc('#2b223e',0,0,r*.91);
  disc('#0e0a1b',0,0,r*.84);
  disc(metal,0,0,r*.75);
  disc('#343346',0,0,r*.67);
  disc(metal,0,0,r*.59);
  for(let i=0;i<10;i++){
    const a=angle+i*PI/5;
    disc('#171429',cos(a)*r*.46,sin(a)*r*.46,r*.097);
    if(i%2===0)disc('#36354d',cos(a)*r*.22,sin(a)*r*.22,r*.054);
  }
  disc('#1e182e',0,0,r*.14);disc('#adb8d0',0,0,r*.09);ctx.restore();
}
function profile(canvas,car,time){
  ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,340,96);
  const [p0,p1,p2,p3,p4,p5]=car.p,k='#120d24';
  const family=car.lights%4;
  const roof=35-car.roof,front=car.cabin+90+(family===2?-22:family===3?15:0);
  const pillar=[115,89,71,125][family];
  const nose=[240,226,201,263][family];
  const tip=[54,49,48,62][family];
  disc('#120c27',170,86,153,6);
  if(car.wing===1||car.wing===3){
    box(k,39,22,6,23);box(p4,16,20,53,5);box(p1,16,20,53,1);
  }
  poly(k,14,42,70,34,pillar,roof+3,front+20,roof,front+45,roof+2,nose,37,296,45,320,tip,327,77,305,82,30,82,12,65);
  poly(p2,16,43,69,36,pillar+1,roof+5,front+20,roof+2,front+45,roof+4,nose,39,296,47,318,tip+1,320,76,26,76,15,65);
  poly(p3,16,56,116,44,197,45,269,39,307,51,321,75,29,76);
  poly(p5,98,63,226,57,203,72,103,76);
  poly(p1,47,41,110,35,222,41,146,42);
  poly(k,Math.min(81,pillar-8),36,pillar+6,roof+6,front+19,roof+4,front+43,roof+6,nose-8,39);
  poly('#54406c',pillar+8,roof+8,front+17,roof+5,front+38,roof+7,nose-36,25,pillar-13,34);
  line('#97728e',front+40,roof+7,nose-11,38,2);line(p0,front+42,roof+5,nose-5,38);
  line(k,134,roof+5,122,38,3);
  line(p1,Math.min(73,pillar-13),35,pillar+2,roof+5,2);line(p0,pillar+2,roof+4,front+15,roof+2);
  poly(p1,233,39,274,42,309,51,276,46);
  poly('#fffdd7',287,48,313,53,320,58,303,55);
  poly('#ff2349',15,44,46,42,32,53,15,54);line('#ffdeb7',16,46,39,44,2);
  if(family===0){
    poly(p4,84,42,138,45,106,68);poly(k,87,44,128,47,104,65);
  }else if(family===1){
    poly(p5,91,42,188,56,122,66);
    for(let i=0;i<4;i++)box(p1,105+i*5,47+4*i,56-i*4,1);
  }else if(family===2){
    box(p1,100,42,126,2);box(p5,111,66,99,4);
    for(let i=0;i<3;i++)line(k,201+i*8,48,196+i*8,61,3);
  }else{
    poly(k,186,49,237,42,222,68,101,70);
    poly(p2,99,70,215,55,187,66);
  }
  line(p1,99,72,213,51,2);
  box(k,nose-36,33,13,6);box(p2,nose-36,32,15,4);box(k,141,46,11,2);
  for(let x of [69,264]){
    disc(p4,x,62,28,26);disc(k,x,64,26);
    wheel(x,65,23,time*1.7);
  }
  ctx=screen2d;
}
