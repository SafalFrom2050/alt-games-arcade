import {motors} from './motors.js'
import {radio} from './radio.js'
import {stones} from './stones.js'
import {clamp} from './island.js'
// Playback only. The radio spots, recordings and adaptations are credited in credits.txt.
export function recordings(){
 let ctx,bus,voice,waiting=null,active=false,sound=true,samples={},loops={},muted=true
 function fire(name,level,rate=1,repeat=false){
   if(!ctx||!samples[name])return
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=samples[name];src.playbackRate.value=rate;src.loop=repeat
   gain.gain.value=level;src.connect(gain);gain.connect(bus);src.start()
   if(repeat)loops[name]={src,gain}
 }
 function unlock(){
   if(!sound)return
   try{
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)()
      bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
      for(let [name,b64] of Object.entries({...motors,...stones,radio})){
        const data=Uint8Array.from(atob(b64),x=>x.charCodeAt(0))
        ctx.decodeAudioData(data.buffer).then(buf=>{
          samples[name]=buf
          if(name==='radio'&&waiting!==null)broadcast(waiting)
          if(['engine0','gravel','slip'].includes(name))fire(name,0,1,true)
        }).catch(()=>{})
      }
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{}
 }
 function broadcast(id){
   if(muted)return
   if(!samples.radio){waiting=id;return}
   waiting=null
   voice?.stop()
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   voice=src
   src.buffer=samples.radio
   gain.gain.value=.91;src.connect(gain);gain.connect(bus)
   src.onended=()=>{if(voice===src)voice=null}
   src.start(0,id*5,5)
 }
 function on(value){
  active=value;muted=!active||!sound
  if(muted){voice?.stop();voice=null;waiting=null}
  if(bus){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(muted?0:.71,ctx.currentTime,.018)}
 }
 function control(id,gain,pitch){
   let loop=loops[id];if(!loop)return
   loop.src.playbackRate.setTargetAtTime(pitch,ctx.currentTime,.058)
   loop.gain.gain.setTargetAtTime(gain,ctx.currentTime,.043)
 }
 function update(g,gas){
  if(ctx&&!muted){
    let replay=g.finale>0&&g.finale<2.36?g.highlight[Math.min(g.highlight.length-1,Math.floor(g.finale/2.36*g.highlight.length))]:null
    const a=replay||g
    control('engine0',replay?.165:g.finale?.038:(.077+.087*g.rpm+.105*Math.abs(gas))*(voice?.39:1),.64+a.rpm*2.38)
    control('gravel',!a.air&&(!g.finale||replay)?clamp(a.speed/17)*(a.kind?.46:.13*g.climate.rain)*(voice?.51:1):0,.62+clamp(a.speed/21)*.71)
    control('slip',g.finale&&!replay?0:a.skid*(a.kind?.154:.34),.77+clamp(a.speed/38)*.38)
    for(let [name,v] of g.events){
      if(name==='radio')broadcast(v)
      else if(name==='land')fire('hit',v,.62)
      else fire(name,v,name==='hit'?1.22-v*.49:name==='boom'?.77:1.21)
    }
  }
  g.events.length=0
 }
 return {unlock,on,update,toggle(value){sound=value;if(sound)unlock();on(active)}}
}
