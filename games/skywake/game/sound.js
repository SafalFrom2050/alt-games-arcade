import {random,clamp,max,sin} from './mesh.js'
export function pulse(host){
 let next=0,bridge,browser,using=false
 try{
   if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge
   else if(typeof host.navigator?.vibrate==='function')browser=host.navigator
 }catch{}
 const durations={roll:17,thermal:9,splash:17,draft:7,parry:[10,40,11],hit:[31,39,16],dash:24,find:[10,38,16],skim:6,graze:11,dive:16,gate:8,perfect:12,win:[16,50,32]}
 return {
   get available(){return !!(bridge||browser)},
   play(signal,now){
     const d=durations[signal]
     if(!d||now<next||host.document?.hidden||host.navigator?.userActivation?.hasBeenActive===false)return
     next=now+(signal==='skim'?500:210)
     try{
       if(bridge)bridge.postMessage(JSON.stringify(Array.isArray(d)?{action:'vibratePattern',pattern:d}:{action:'vibrate',duration:d}))
       else if(browser)using=browser.vibrate(d)!==false
     }catch{}
   },
   stop(){
     if(using)try{browser.vibrate(0)}catch{}
     using=false
   }
 }
}
// Wind, fire and spray use independent moving filters on a single noise
// buffer. Transients are pitch envelopes, with no samples or downloads.
export function voices(){
 let ctx,master,noise,wind,spray,flame,on=false,failed=false
 function hiss(f,q,high=false){
   const a=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   a.buffer=noise;a.loop=true
   filter.type=high?'highpass':'bandpass';filter.frequency.value=f;filter.Q.value=q
   gain.gain.value=0
   a.connect(filter).connect(gain).connect(master);a.start(0,f%1.49)
   return {a,filter,gain:gain.gain}
 }
 function wake(allowed){
   if(!allowed||failed)return
   try{
     if(!ctx){
       ctx=new (window.AudioContext||window.webkitAudioContext)()
       master=ctx.createGain();master.connect(ctx.destination)
       master.gain.value=.45
       noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
       const a=noise.getChannelData(0),r=random(751)
       for(let i=0;i<a.length;i++)a[i]=r(-1,1)
       wind=hiss(320,.53);spray=hiss(1950,.9);flame=hiss(340,1.67)
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
     master.gain.setTargetAtTime(.55,ctx.currentTime,.03)
     on=true
   }catch{failed=true}
 }
 function stop(){if(ctx&&master)master.gain.setTargetAtTime(0,ctx.currentTime,.016);on=false}
 function tone(from,to,volume,duration,type='sine',delay=0){
   const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay
   a.type=type;a.frequency.setValueAtTime(from,t);a.frequency.exponentialRampToValueAtTime(to,t+duration)
   v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(volume,t+.022);v.gain.exponentialRampToValueAtTime(.0001,t+duration)
   a.connect(v).connect(master);a.start(t);a.stop(t+duration+.04)
 }
 function play(k){
   if(!on)return
   if(k==='call'){
     tone(426,835,.125,.6,'triangle')
     tone(803,713,.103,.49,'sine',.16)
     tone(1270,1709,.061,.29,'sine',.32)
   }else if(k==='chime'){tone(870,1340,.105,.41);tone(1228,1762,.069,.42,'sine',.13)}
   else if(['hit','dash','flap','roar','dive','graze','splash','roll','thermal','draft'].includes(k)){
     const x=hiss(k==='splash'?2380:k==='graze'?1300:k==='roll'?780:350,.62),t=ctx.currentTime,l=k==='dash'?.83:k==='roar'?1.17:.4
     x.gain.linearRampToValueAtTime(k==='flap'?.23:.49,t+.058)
     x.filter.frequency.exponentialRampToValueAtTime(k==='dash'?1650:k==='thermal'||k==='draft'?820:89,t+l)
     x.gain.exponentialRampToValueAtTime(.0001,t+l)
     x.a.stop(t+l+.01)
     if(k==='hit'||k==='roar')tone(k==='hit'?144:97,32,.27,l,'sawtooth')
     if(k==='dash')tone(109,452,.085,.69,'triangle')
   }else if(k==='lost')tone(330,82,.19,.72,'triangle')
   else if(k==='gate'||k==='perfect'||k==='parry'){tone(719,k==='perfect'?1440:980,.12,.32);tone(1851,1630,.064,.22)}
   else if(k==='find'||k==='win'){
     tone(531,1075,.16,.54);tone(1275,1415,.076,.76,'sine',.105);tone(2088,2198,.044,.68,'sine',.16)
   }
 }
 function update(g){
   if(!on)return
   if(g.outcome){
     for(const v of [wind,spray,flame])v.gain.setTargetAtTime(0,ctx.currentTime,.038)
     return
   }
   const v=clamp(g.speed/69),t=ctx.currentTime
   wind.gain.setTargetAtTime(.08+.18*v+g.liftWind*.085+g.draft*.11,t,.14)
   wind.filter.frequency.setTargetAtTime(110+v*491+g.liftWind*373+60*sin(g.time*1.52),t,.14)
   spray.gain.setTargetAtTime(g.skim*.102,t,.085)
   flame.gain.setTargetAtTime(g.flame*(g.id===8?.17:.56),t,.05)
   flame.filter.frequency.setTargetAtTime(389+146*sin(g.time*21),t,.07)
 }
 return {play,wake,update,stop}
}
