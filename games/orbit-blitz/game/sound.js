import {clamp,decode} from './gl.js'
// Original Sound recordings. The transient layer is driven directly by contacts.
const volumes={lift:.402,comets:.376,rally:.324,perigee:.258}
export class Sound{
 constructor(prefs){
  this.prefs=prefs;this.loaded=new Map();this.wanted='lift';this.count=0;this.live=false;this.held=false
 }
 unlock(){
  if(!this.c){
   try{
    const AC=window.AudioContext||window.webkitAudioContext
    const c=this.c=new AC({latencyHint:'interactive'})
    this.main=c.createGain();this.bus=c.createGain();this.fx=c.createGain()
    this.fx.connect(this.main);this.bus.connect(this.main)
    const limit=c.createDynamicsCompressor()
    limit.threshold.value=-8;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.131
    this.main.connect(limit);limit.connect(c.destination)
    const noise=this.noise=c.createBuffer(1,c.sampleRate*.67,c.sampleRate)
    let stream=noise.getChannelData(0)
    for(let i=0;i<stream.length;i++)stream[i]=Math.random()*2-1
    this.mix()
   }catch{this.c=null;return}
  }
  if(this.c.state!=='running')this.c.resume().catch(()=>{})
  if(!this.prefs.mute){
   if(this.prefs.fx)this.get('stands')
   if(this.prefs.music)this.song(this.wanted)
  }
 }
 get(name){
  if(!this.loaded.has(name))this.loaded.set(name,this.c.decodeAudioData(decode(window.disc[name]).buffer).then(b=>{
   if(name==='stands')this.roar=b
   return b
  }).catch(()=>null))
  return this.loaded.get(name)
 }
 async song(name){
  this.wanted=name
  const c=this.c
  if(!c||this.prefs.mute||!this.prefs.music||this.current===name)return
  this.current=name
  const buffer=await this.get(name)
  if(!buffer||this.current!==name)return
  let old=this.track,now=c.currentTime
  if(old){
   old.g.gain.cancelScheduledValues(now)
   old.g.gain.setValueAtTime(old.g.gain.value,now)
   old.g.gain.linearRampToValueAtTime(0,now+.46)
   old.src.stop(now+.5)
  }
  const src=c.createBufferSource(),g=c.createGain()
  this.track={src,g}
  src.buffer=buffer;src.loop=true
  const [a,b]={lift:[.7978958,27.4639375],comets:[6.6103958,51.6108125],rally:[6.0533125,47.1961042],perigee:[11.7652917,50.1646042]}[name]
  src.loopStart=a;src.loopEnd=b;src.connect(g);g.connect(this.bus)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(volumes[name],now+.49)
  src.start(now)
  for(const k of this.loaded.keys())if(![name,'stands'].includes(k))this.loaded.delete(k)
 }
 mix(){
  const c=this.c;if(!c)return
  const a=this.prefs,t=c.currentTime
  for(const [node,v] of [[this.main,a.mute?0:.91],[this.bus,a.music?(this.held?.26:1):0],[this.fx,a.fx?1:0]]){
   node.gain.cancelScheduledValues(t);node.gain.setTargetAtTime(v,t,.016)
  }
 }
 pause(value){
  this.held=value;this.mix()
 }
 visibility(hidden){
  if(hidden)this.c?.suspend().catch(()=>{})
  else this.c?.resume().catch(()=>{})
 }
 play(kind,x=0){
  const p=this.prefs
  if(p.rumble&&navigator.vibrate){
   const ms={shot:19,dash:9,goal:[22,49,32],save:15,bank:10,steal:14,well:13,pad:8,post:18}[kind]
   if(ms)navigator.vibrate(ms)
  }
  const c=this.c
  if(!c||p.mute||!p.fx)return
  this.count++
  const t=c.currentTime
  const route=c.createStereoPanner?.()||c.createGain()
  if(route.pan)route.pan.value=clamp(x/14,-.66,.66)
  route.connect(this.fx)
  const pulse=(from,to,sec,amp,delay=0,type='sine')=>{
   const n=c.createOscillator(),g=c.createGain(),start=t+delay
   n.type=type;n.frequency.setValueAtTime(from,start);n.frequency.exponentialRampToValueAtTime(to,start+sec)
   g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(amp,start+.005);g.gain.exponentialRampToValueAtTime(.0001,start+sec)
   n.connect(g);g.connect(route);n.start(start);n.stop(start+sec+.01)
  }
  const rush=(hi,lo,sec,amp,delay=0)=>{
   const n=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),start=t+delay
   n.buffer=this.noise;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(hi,start);f.frequency.exponentialRampToValueAtTime(lo,start+sec)
   g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(amp,start+.01);g.gain.exponentialRampToValueAtTime(.0001,start+sec)
   n.connect(f);f.connect(g);g.connect(route);n.start(start);n.stop(start+sec+.02)
  }
  switch(kind){
   case 'tap':pulse(540,1010,.083,.095);break
   case 'whistle':pulse(1260,1770,.27,.082);pulse(1534,1883,.23,.07,.029);rush(9400,1200,.22,.11);break
   case 'shot':pulse(222,43,.29,.61);rush(4300,530,.11,.68);pulse(810,89,.16,.149,.012,'triangle');rush(670,3200,.37,.32,.044);break
   case 'pass':pulse(198,76,.17,.32);rush(3700,450,.18,.37);break
   case 'receive':pulse(170,540,.094,.16);pulse(691,816,.13,.078,.03);break
   case 'touch':pulse(192,83,.08,.175);rush(1460,400,.079,.165);break
   case 'stride':rush(1600,260,.073,.089);break
   case 'bounce':pulse(174,77,.13,.236);rush(1120,630,.084,.23);break
   case 'tackle':rush(4300,283,.31,.52);break
   case 'dash':rush(566,5260,.32,.47);pulse(108,390,.24,.17);break
   case 'steal':case 'cut':case 'block':pulse(172,33,.226,.51);rush(3600,304,.18,.59);break
   case 'bank':case 'board':case 'post':pulse(497,130,.17,.25);pulse(1380,1211,.28,.082);rush(2902,288,.095,.256);break
   case 'well':pulse(241,1978,.43,.31,0,'triangle');pulse(1190,364,.29,.123,.108);rush(670,5000,.38,.384);break
   case 'switch':pulse(404,740,.073,.09);break
   case 'save':pulse(271,51,.16,.391);rush(1944,820,.244,.46);pulse(729,1646,.28,.16,.071);break
   case 'pad':pulse(422,1210,.26,.156);rush(328,2200,.21,.27);break
   case 'replay':rush(433,4901,.57,.38);pulse(1421,147,.46,.102);break
   case 'overtime':case 'win':case 'goal':{
    pulse(131,42,.56,.54);pulse(476,728,.49,.19,.039,'triangle');rush(5980,410,.43,.57)
    if(this.roar){
     const src=c.createBufferSource(),gain=c.createGain();src.buffer=this.roar;src.connect(gain);gain.connect(this.fx)
     const d=kind==='win'?4.5:2.43
     gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1.135,t+.089);gain.gain.setTargetAtTime(.001,t+d-.78,.297)
     src.start(t,1.708,d)
    }
    this.bus.gain.setTargetAtTime(p.music?.36:0,t,.04);this.bus.gain.setTargetAtTime(p.music?1:0,t+.69,.423)
    break
   }
  }
 }
}
