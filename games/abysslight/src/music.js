import shelf from '../audio/shelf.mp3'
import hymn from '../audio/hymn.mp3'
import chase from '../audio/chase.mp3'
import returnSong from '../audio/return.mp3'
import cry from '../audio/cry.mp3'
import {clamp} from './math.js'
const scores={shelf,hymn,chase,return:returnSong,cry}
const levels={shelf:.41,hymn:.73,chase:.54,return:.45}
const rumble={ping:14,hit:[36,40,68],rescue:[17,47,29],line:13,gate:32,pass:17,jet:25,alert:26,warn:[14,33,24],arrive:[26,46,44],switch:8}
export function mixer(options){
 let ac,out,music,fx,noise,prop,hum,surf,muted=true,cue='',song=null,start=0,edge=0,stamp=0,cryTime=-99,lock=0,latest=0
 const cache=new Map(),offsets={},times={}
 let flight,alarm=-10,duck
 const volume=(destination,value=1)=>{
   const gain=ac.createGain();gain.gain.value=value;gain.connect(destination);return gain
 }
 const slew=(param,v,seconds=.08,at=ac.currentTime)=>param.setTargetAtTime(v,at,seconds)
 const read=key=>{
   if(cache.has(key))return cache.get(key)
   // The current track and its crossfade partner can overlap. Do not retain old buffers.
   for(const k of cache.keys())if(k!=='cry'&&k!==song?.key)cache.delete(k)
   const data=atob(scores[key]),a=new Uint8Array(data.length)
   for(let i=0;i<data.length;i++)a[i]=data.charCodeAt(i)
   const job=ac.decodeAudioData(a.buffer).then(b=>{
     if(key!=='cry'){
       const n=Math.round(b.sampleRate*.036)
       for(let ch=0;ch<b.numberOfChannels;ch++){
         const wave=b.getChannelData(ch)
         for(let i=0;i<n;i++){
           let f=Math.sin(i/n*Math.PI/2)
           wave[i]*=f;wave[wave.length-1-i]*=f
         }
       }
     }
     return b
   })
   cache.set(key,job)
   return job
 }
 function settings(){
    if(!ac)return
    muted=!options.sound
    slew(out.gain,muted?0:.87,.036)
    slew(fx.gain,options.effects?1:0,.1)
    slew(music.gain,options.score?1:0,.2)
 }
 function unlock(){
    try{
      if(!ac){
        const A=window.AudioContext||window.webkitAudioContext
        if(!A)return
        ac=new A({sampleRate:32000})
        const comp=ac.createDynamicsCompressor()
        comp.threshold.value=-13;comp.ratio.value=4;comp.attack.value=.007;comp.release.value=.16
        comp.connect(ac.destination)
        out=volume(comp,0);duck=volume(out);music=volume(duck,0);fx=volume(out,0)
        noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
        let a=noise.getChannelData(0)
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
        const bed=ac.createBufferSource();bed.buffer=noise;bed.loop=true
        surf=ac.createBiquadFilter();surf.type='lowpass';surf.frequency.value=340
        bed.connect(surf);surf.connect(volume(fx,.054));bed.start()
        prop=ac.createOscillator();prop.type='triangle';prop.frequency.value=61
        hum=volume(fx,0);prop.connect(hum);prop.start()
        settings()
      }
      if(ac.state!=='running')ac.resume().catch(()=>{})
    }catch{}
 }
 async function score(key){
    if(!ac||key===cue||!options.sound||!options.score)return
    cue=key
    const token=++latest
    try{
      let buf=await read(key)
      if(token!==latest)return
      const now=ac.currentTime
      if(song){
        const old=song
        offsets[old.key]=(now-start)%old.src.buffer.duration
        slew(old.gain.gain,0,.29);old.src.stop(now+1.9)
      }
      const src=ac.createBufferSource(),gain=volume(music,0)
      src.buffer=buf;src.loop=true;src.connect(gain)
      const at=offsets[key]||(key==='chase'?25:0)
      src.start(now,at);start=now-at
      slew(gain.gain,levels[key],song?.34:.48)
      song={key,src,gain}
    }catch{if(token===latest)cue=''}
 }
 function sound(key){
   if(!ac)return
   const now=ac.currentTime
   if(now-(times[key]??-99)<(key==='alert'?2.1:key==='warn'?1.26:.105))return
   if(key==='alert'||key==='warn'){
     if(now<alarm)return
     alarm=now+.155
   }
   times[key]=now
   if(options.vibrate&&rumble[key]&&navigator.vibrate&&now>=lock){
     try{navigator.vibrate(rumble[key]);lock=now+.12}catch{}
   }
   if(muted||!options.effects)return
   const note=(a,b,d,v,delay=0,kind='sine')=>{
     const source=ac.createOscillator(),k=volume(fx,0),t=now+delay
     source.type=kind;source.frequency.setValueAtTime(a,t);source.frequency.exponentialRampToValueAtTime(b,t+d)
     k.gain.setValueAtTime(.0001,t);k.gain.linearRampToValueAtTime(v,t+Math.min(.022,d*.2))
     k.gain.exponentialRampToValueAtTime(.0001,t+d)
     source.connect(k);source.start(t);source.stop(t+d+.03)
   }
   const hiss=(a,b,d,v,delay=0)=>{
     const n=ac.createBufferSource(),f=ac.createBiquadFilter(),k=volume(fx,0),t=now+delay
     n.buffer=noise;f.type='bandpass';f.Q.value=.82;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d)
     k.gain.setValueAtTime(.0001,t);k.gain.linearRampToValueAtTime(v,t+.035);k.gain.exponentialRampToValueAtTime(.0001,t+d)
     f.connect(k);n.connect(f);n.start(t);n.stop(t+d+.02)
   }
   switch(key){
     case 'iris':
       if(now-cryTime<6)return
       cryTime=now
       slew(duck.gain,.37,.12);slew(duck.gain,1,.72,now+3.1)
       read('cry').then(buf=>{
         const src=ac.createBufferSource(),f=ac.createBiquadFilter()
         f.type='peaking';f.frequency.value=395;f.Q.value=.62;f.gain.value=7
         src.buffer=buf;src.connect(f);f.connect(volume(fx,1.22));src.start()
       }).catch(()=>{})
       hiss(130,390,1.95,.38);break
     case 'ping':
       for(let j=0;j<4;j++)note(1084,996,1.13,.16/(1+j*2),j*.313)
       note(2440,1820,.18,.063);hiss(1100,170,.73,.095);break
     case 'hit':hiss(2010,100,.98,.58);note(183,29,.72,.26,0,'triangle');note(168,47,.46,.16,.16);break
     case 'line':hiss(1660,412,.49,.168);note(193,381,.41,.122,0,'triangle');break
     case 'jet':hiss(260,2060,1.39,.25);note(69,228,.88,.16);break
     case 'switch':hiss(2900,510,.146,.21);note(407,291,.091,.07);break
     case 'air':hiss(1860,187,1.7,.36);note(456,84,1.6,.126);break
     case 'low':note(976,861,.4,.097);note(976,861,.4,.097,.38);break
     case 'alert':case 'warn':
       note(390,219,.34,.115,0,'triangle');note(389,215,.31,.094,.189,'triangle');break
     case 'snap':hiss(189,2098,.68,.49);note(153,38,.46,.16);break
     case 'dodge':hiss(911,211,.74,.217);break
     case 'arrive':case 'rescue':case 'sip':case 'chord':
       for(let i=0;i<8;i++)note(381+Math.random()*530,810+Math.random()*804,.15,.048,i*.058)
       note(340,698,1.22,.107);hiss(851,2915,1.37,.147);break
     case 'gate':hiss(1232,88,1.92,.39);note(85,43,1.23,.211);break
     case 'pass':case 'answer':note(684,791,.62,.104);hiss(910,231,.44,.09);break
     case 'tick':note(580,817,.136,.063);break
   }
 }
 function frame(g,mode){
   if(!ac||!out)return
   const t=ac.currentTime
   if(t<stamp+.083)return
   stamp=t
   const ride=mode==='play'
   if(g!==flight){flight=g;edge=0}
   if(ride&&g.alert>=.7)edge=t+4.9
   let sp=ride?Math.abs(g.speed):0
   slew(hum.gain,ride?.016+.003*sp:0)
   slew(prop.frequency,51+sp*6.8)
   slew(surf.frequency,306+sp*69)
   if(g&&!g.result&&cue&&['choice','pause','course','settings','guide'].includes(mode))return
   const end=mode==='ending'||mode==='won'
   score(ride&&edge>t?'chase':end||ride&&g.homeward?'return':g&&[2,3,5,6].includes(g.region)&&mode!=='title'?'hymn':'shelf')
 }
 return {unlock,settings,sound,frame,get track(){return song?.key},get state(){return ac?.state},
    suspend(){try{ac?.suspend().catch(()=>{})}catch{}}}
}
