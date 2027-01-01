// Local media elements also work when launched directly from the filesystem.
const radio={
  music:48,sfx:65,track:0,muted:false,
  songs:['Skyline','Neon'],ctx:null,live:false,
  init(){
    if(this.motor)return;
    this.motor=new Audio('assets/audio/motor.mp3');
    this.motor.loop=true;this.motor.preservesPitch=false;
    this.song=new Audio('assets/audio/'+this.songs[this.track].toLowerCase()+'.mp3');
    this.song.onended=()=>this.next();
    if(!window.AudioContext)return;
    const a=this.ctx=new AudioContext();
    this.volume=a.createGain();this.volume.connect(a.destination);
    this.noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
    const data=this.noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const air=a.createBufferSource();air.buffer=this.noise;air.loop=true;
    const filter=a.createBiquadFilter();filter.frequency.value=1400;
    this.air=a.createGain();this.air.gain.value=0;
    air.connect(filter).connect(this.air).connect(this.volume);air.start();
  },
  next(){
    this.track=1-this.track;
    this.song.src='assets/audio/'+this.songs[this.track].toLowerCase()+'.mp3';
    if(this.live)this.play();
  },
  levels(){
    if(!this.motor)return;
    this.song.volume=this.muted?0:this.music/100;
    this.motor.volume=this.muted?0:this.sfx/100*.58;
    if(this.ctx)this.volume.gain.value=this.muted?0:this.sfx/100;
  },
  play(){
    this.init();this.live=true;this.levels();
    this.ctx?.resume().catch(()=>{});
    for(const a of [this.song,this.motor])a.play().catch(()=>{});
  },
  stop(){
    if(!this.motor)return;
    this.live=false;this.motor.pause();this.song.pause();
    if(this.air)this.air.gain.value=0;
  },
  update(r){
    if(!this.live)return;
    const v=r.speed*3.6,gear=Math.min(6,floor(v/52));
    const rate=.45+Math.min(1.48,(gear?.59:0)+(v-gear*52)/(gear?82:39));
    this.motor.playbackRate+=.15*(rate*(.95+r.id%5*.027)-this.motor.playbackRate);
    if(this.air)this.air.gain.value=r.speed*.00165+(r.boost?.13:0);
    if(r.brake&&v>100&&r.time>(this.squeal||-1)){this.effect('brake');this.squeal=r.time+.28}
  },
  effect(kind){
    if(!this.ctx||this.muted)return;
    const a=this.ctx,now=a.currentTime;
    const [f,end,d,vol,noise]={
      hit:[480,48,.37,1,1],boost:[440,3800,.65,.41,1],pass:[1500,145,.29,.32,1],
      brake:[1690,1220,.25,.15,1],count:[570,570,.17,.2,0],finish:[450,1350,.6,.2,0],click:[650,930,.08,.12,0]
    }[kind];
    const gain=a.createGain();
    gain.gain.setValueAtTime(vol,now);gain.gain.exponentialRampToValueAtTime(.0001,now+d);
    gain.connect(this.volume);
    const src=noise?a.createBufferSource():a.createOscillator();
    let node=src;
    if(noise){
      src.buffer=this.noise;node=a.createBiquadFilter();node.type='bandpass';node.Q.value=kind==='brake'?10:1;src.connect(node);
    }
    node.frequency.setValueAtTime(f,now);node.frequency.exponentialRampToValueAtTime(end,now+d);
    node.connect(gain);src.start();src.stop(now+d);
  }
};
