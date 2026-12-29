import first from './first.mp3'
import dawn from './dawn.mp3'
import relay from './relay.mp3'
const masters=[dawn,first,relay],loops=[78.69785,98.45652,67.60365]
const {min,max,abs}=Math
// Decode only the current cue. One short overlap while the old cue fades.
export class Radio{
 constructor(prefs){this.prefs=prefs;this.target=0;this.level=.24;this.active=true}
 unlock(){
   if(!this.prefs.sfx&&!this.prefs.music)return
   try{
     if(!this.c){
       const AC=window.AudioContext||window.webkitAudioContext
       const c=this.c=new AC({latencyHint:'interactive'})
       this.bus=c.createGain();this.bus.gain.value=.82;this.bus.connect(c.destination)
       this.score=c.createGain();this.score.connect(this.bus)
       this.foley=c.createGain();this.foley.connect(this.bus)
       this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
       let seed=3673
       let row=this.noise.getChannelData(0)
       for(let i=0;i<row.length;i++){seed=seed*16807%2147483647;row[i]=seed/1073741824-1}
       this.wind=this.loop('bandpass',510,.65)
       this.wire=this.loop('bandpass',910,4.2)
     }
     if(this.c.state!=='running')this.c.resume().catch(()=>{})
     this.active=true;this.mix()
   }catch{}
 }
 loop(type,hz,q){
   const c=this.c,g=c.createGain(),src=c.createBufferSource(),f=c.createBiquadFilter()
   f.type=type;f.frequency.value=hz;f.Q.value=q
   src.buffer=this.noise;src.loop=true;g.gain.value=0
   src.connect(f);f.connect(g);g.connect(this.foley);src.start()
   return {g:g.gain,f:f.frequency}
 }
 mix(){
   if(!this.c)return
   const now=this.c.currentTime
   this.foley.gain.setTargetAtTime(this.prefs.sfx?1:0,now,.018)
   this.score.gain.cancelScheduledValues(now)
   this.score.gain.setTargetAtTime(this.prefs.music?this.level:0,now,.07)
   if(this.prefs.music&&this.active&&this.which!==this.target&&this.loading!==this.target)this.change(this.target)
 }
 cue(track,volume=.31){this.target=track;this.level=volume;this.mix()}
 async change(n){
   const c=this.c
   this.loading=n
   try{
     const data=atob(masters[n].split(',')[1])
     const bytes=new Uint8Array(data.length)
     for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
     const buffer=await c.decodeAudioData(bytes.buffer)
     if(n!==this.target||!this.prefs.music||!this.active)return
     const lim=Math.min(buffer.duration,loops[n])
     for(let k=0;k<buffer.numberOfChannels;k++){
        const a=buffer.getChannelData(k),end=Math.floor(lim*buffer.sampleRate),len=Math.floor(buffer.sampleRate*.008)
        for(let i=0;i<len;i++){a[end-i-1]*=i/len;a[i]*=i/len}
     }
     const source=c.createBufferSource(),gain=c.createGain(),t=c.currentTime
     source.buffer=buffer;source.loop=true;source.loopEnd=lim
     source.connect(gain);gain.connect(this.score)
     gain.gain.value=0;gain.gain.linearRampToValueAtTime(1,t+.52)
     if(this.song){
       const old=this.song
       old.gain.gain.setTargetAtTime(0,t,.17)
       old.source.stop(t+.88)
     }
     source.start();this.song={source,gain};this.which=n
   }catch{this.unavailable=true}
   finally{if(this.loading===n)this.loading=-1}
 }
 sleep(){
   this.active=false;this.hush()
   this.c?.suspend().catch(()=>{})
 }
 hush(){
   if(!this.c)return
   this.wind.g.setTargetAtTime(0,this.c.currentTime,.038)
   this.wire.g.setTargetAtTime(0,this.c.currentTime,.031)
 }
 update(p){
   if(!this.c||!this.active||!this.prefs.sfx)return
   const t=this.c.currentTime,k=min(1,p.speed/24)
   this.wind.g.setTargetAtTime(.022+k*k*.128+(p.glide?.054:0),t,.076)
   this.wind.f.setTargetAtTime(390+850*k+abs(p.vy)*47,t,.084)
   this.wire.g.setTargetAtTime(p.rope?.145:p.wall?.12:0,t,.035)
   this.wire.f.setTargetAtTime(p.wall?244:910+abs(p.vy)*66,t,.065)
 }
 // Procedural effects use timed sweeps, filtered noise, transients and envelopes.
 play(name){
   const strong=['snap','finish','fall','land','kick','catch'].includes(name)
   if(this.prefs.buzz&&strong&&navigator.vibrate&&performance.now()-(this.lastPulse||-400)>90){
     this.lastPulse=performance.now()
     try{navigator.vibrate(name==='finish'?[20,48,36]:name==='fall'?35:14)}catch{}
   }
   if(!this.c||!this.active||!this.prefs.sfx)return
   const c=this.c,t=c.currentTime
   const blip=(type,a,b,len,v,delay=0,q=1)=>{
     const now=t+delay,gain=c.createGain()
     const noise=type==='air'
     const s=noise?c.createBufferSource():c.createOscillator()
     let f=s.frequency
     if(noise){
       s.buffer=this.noise
       const node=c.createBiquadFilter();node.type='bandpass';node.Q.value=q
       s.connect(node);node.connect(gain);f=node.frequency
     }else{s.type=type;s.connect(gain)}
     f.setValueAtTime(a,now);f.exponentialRampToValueAtTime(b,now+len)
     gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(v,now+.006)
     gain.gain.exponentialRampToValueAtTime(.0001,now+len)
     gain.connect(this.foley);s.start(now);s.stop(now+len+.01)
   }
   const air=(...a)=>blip('air',...a),ping=(...a)=>blip('sine',...a),knock=(...a)=>blip('triangle',...a)
   if(name==='step'){air(960,140,.107,.17);knock(137,57,.074,.107)}
   if(name==='jump'||name==='kick'){air(194,2340,.36,.34);knock(189,429,.16,.14)}
   if(name==='catch'){air(5700,440,.3,.41);knock(2740,221,.22,.19);air(910,4300,.41,.31,.085,7)}
   if(name==='snap'||name==='swing'||name==='slack'){
     air(2570,180,.4,.49);knock(name==='slack'?182:490,name==='snap'?1620:88,.29,.21)
     if(name==='snap')ping(1870,1690,.39,.094,.06)
   }
   if(name==='open'){air(221,2360,.51,.43);air(3040,475,.38,.25,.06);knock(136,62,.38,.14)}
   if(name==='wall'||name==='skim'||name==='brush'||name==='vault'){air(2070,230,.54,.51);knock(274,134,.27,.18)}
   if(name==='stumble')air(3500,530,.217,.28)
   if(name==='land'){knock(159,46,.28,.32);air(1430,130,.24,.29)}
   if(name==='stamp'){ping(1190,1540,.27,.13);ping(2050,2150,.18,.1,.059)}
   if(name==='roll'){air(3330,620,.44,.38);air(470,2660,.3,.18,.1)}
   if(name==='trick'||name==='thread'||name==='thermal')ping(570,1250,.34,.17)
   if(name==='fall'){air(1100,72,.71,.46);knock(324,45,.74,.29)}
   if(name==='finish'){ping(700,1380,.53,.21);air(400,3610,.6,.24);ping(2100,1830,.84,.13,.14)}
   if(name==='tap')knock(547,810,.11,.12)
   if(strong&&this.prefs.music){
      const a=this.score.gain
      a.cancelScheduledValues(t);a.setTargetAtTime(this.level*.57,t,.026);a.setTargetAtTime(this.level,t+.128,.126)
   }
 }
}
