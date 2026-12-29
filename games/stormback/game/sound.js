// The soundtrack starts on a gesture. Wind and impacts follow the simulation.
export function sound(){
 let ctx,bus,wind,band,sample,score,track,awake=false,options
 const active=new Set()
 let nextPulse=0
 function unlock(){
   if(!awake||!ctx)return
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   if(options.music&&score.paused)score.play().catch(()=>{})
 }
 function start(opt,fresh=false){
   options=opt
   if(!ctx){
     const C=window.AudioContext||window.webkitAudioContext
     if(!C)return
     try{ctx=new C()}catch{return}
     bus=ctx.createGain()
     const limiter=ctx.createDynamicsCompressor?.()
     if(limiter){
       limiter.threshold.value=-6;limiter.knee.value=5;limiter.ratio.value=14
       limiter.attack.value=.002;limiter.release.value=.105
       bus.connect(limiter).connect(ctx.destination)
     }else bus.connect(ctx.destination)
     sample=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
     const a=sample.getChannelData(0)
     for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
     const source=ctx.createBufferSource()
     source.buffer=sample;source.loop=true
     wind=ctx.createGain();wind.gain.value=0
     band=ctx.createBiquadFilter();band.type='bandpass'
     source.connect(band).connect(wind).connect(bus);source.start()

   }
   const next=opt.zone==null?'./flight.mp3':[3,7].includes(opt.zone)?'./maelstrom.mp3':[2,4,6].includes(opt.zone)?'./mirror.mp3':'./bells.mp3'
   if(track!==next){score?.pause();score=new Audio(next);score.loop=true;score.volume=.23;track=next}
   awake=true
   if(fresh){
     nextPulse=0
     for(const source of active)source.stop()
     active.clear()
     wind.gain.cancelScheduledValues(ctx.currentTime)
     wind.gain.value=0
   }
   bus.gain.value=opt.sfx?.55:0
   if(!opt.music)score.pause()
   unlock()
 }
 function hit(freq,last,vol,duration,kind='sine',delay=0){
   const t=ctx.currentTime+delay,env=ctx.createGain()
   let source,f
   if(kind==='wind'){
     source=ctx.createBufferSource();source.buffer=sample
     const filter=ctx.createBiquadFilter();filter.type='lowpass'
     source.connect(filter).connect(env);f=filter.frequency
   }else{
     source=ctx.createOscillator();source.type=kind;f=source.frequency
     source.connect(env)
   }
   f.setValueAtTime(freq,t);f.exponentialRampToValueAtTime(last,t+duration)
   env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.012)
   env.gain.exponentialRampToValueAtTime(.0001,t+duration)
   active.add(source);source.onended=()=>active.delete(source)
   env.connect(bus);source.start(t);source.stop(t+duration+.01)
 }
 // Redundant contact cues would double the transient and replace the haptic.
 function signals(events){
   if(!events.length)return
   const contact=['fail','damage','perfect','reflect','fang','land','snap'].find(e=>events.includes(e))
   if(contact)signal(contact)
   for(const e of events){
     if(e==='chime'&&(events.includes('secret')||events.includes('checkpoint')))continue
     if(e==='secret'&&events.includes('checkpoint'))continue
     if(!['fail','damage','perfect','reflect','fang','land','snap'].includes(e))signal(e)
   }
 }
 function signal(name){
   if(!awake)return
   const pulse={pop:13,perfect:37,land:21,snap:26,bell:45,grind:15,fail:50,reflect:39,damage:52,checkpoint:21,rescue:13}[name]
   if(pulse&&options.rumble&&navigator.vibrate&&ctx.currentTime>=nextPulse){
      navigator.vibrate(pulse);nextPulse=ctx.currentTime+Math.max(.044,pulse*.001)
   }
   if(!options.sfx)return
   switch(name){
     case 'checkpoint':case 'secret':hit(550,549,.22,.87);hit(1650,1638,.086,1.31,'sine',.06);hit(820,821,.18,1.09,'sine',.12);break
     case 'damage':hit(920,77,.77,.39,'wind');hit(116,43,.38,.64,'triangle');break
     case 'reflect':hit(74,580,.48,.28,'triangle');hit(8100,710,.53,.64,'wind');hit(886,886,.14,.84,'sine',.14);break
     case 'chime':hit(560,555,.182,.32);hit(1120,1110,.067,.43);break
     case 'rescue':hit(716,1214,.19,.16);hit(910,1660,.16,.21,'sine',.08);break
     case 'pop':hit(3800,430,.48,.49,'wind');hit(105,810,.29,.38);break
     case 'perfect':case 'land':
       hit(170,44,.66,.48);hit(5200,100,.69,.48,'wind')
       if(name==='perfect'){hit(1060,1070,.17,.69,'sine',.03);hit(1630,1620,.1,.69,'sine',.07)}
       break
     case 'roar':hit(86,36,.18,1.65,'triangle');hit(154,48,.17,1.4,'triangle',.15);hit(1250,94,.57,1.75,'wind');break
     case 'grind':case 'fang':hit(380,1840,.26,.67);hit(4400,2640,.3,.56,'wind');break
     case 'snap':hit(9300,110,.88,.52,'wind');hit(135,42,.58,.38,'triangle');break
     case 'fail':hit(9300,110,.81,.35,'wind');hit(122,44,.54,.3,'triangle');hit(260,52,.42,.62,'triangle',.16);break
     case 'bell':for(let i=1;i<=5;i++)hit(435*i,431*i,.28/i,2.1,'sine');break
   }
 }
 function update(g){
   if(!ctx||!awake)return
   const t=ctx.currentTime
   band.frequency.setTargetAtTime(g.air?560:290+g.v*16,t,.15)
   wind.gain.setTargetAtTime(g.air?.24:.092+Math.abs(g.vx)*.026,t,.06)
   const volume=g.air?.066:.29
   if(Math.abs(score.volume-volume)>.008)score.volume+=(volume-score.volume)*.12
 }
 function settle(){
   if(!ctx)return
   wind.gain.setTargetAtTime(.00001,ctx.currentTime,.06)
   score.pause()
 }
 function stop(){
   awake=false;score?.pause()
   if(ctx){bus.gain.value=0;ctx.suspend().catch(()=>{})}
   if(options?.rumble&&navigator.vibrate)navigator.vibrate(0)
 }
 return {start,stop,signal,signals,update,settle,unlock}
}
