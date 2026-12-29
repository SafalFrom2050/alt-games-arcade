import {decode} from './light.js'
import {perform} from './voices.js'
import {mediaMixer} from './media.js'
export function studio(options){
 const offsets={},priority={hit:1,glass:2,bloom:3,ride:4,parry:5,hurt:6,lost:7}
 let vibration='',mostRecent='',lastBuzz=-1
 let ctx,master,wind,hiss,cache={},now='',mixer={},wish='',last={},enabled=true,paused=false,failed=false,player
 let desired='seed',level=.38,hidden=false
 function fallback(){
  if(!player)player=mediaMixer(options,!ctx)
  player.sync(desired,level,true)
 }
 function start(){
  if(!enabled||hidden||document.hidden)return
  if(player)player.sync(desired,level,true)
  if(!(window.AudioContext||window.webkitAudioContext)||player&&!ctx){
   if(!player)try{fallback()}catch{enabled=false}
   return
  }
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    master=ctx.createGain()
    const comp=ctx.createDynamicsCompressor()
    comp.threshold.value=-12;comp.ratio.value=6;comp.knee.value=13
    master.connect(comp);comp.connect(ctx.destination)
    master.gain.value=options.muted?0:.8
    hiss=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const a=hiss.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    wind=ctx.createGain();wind.gain.value=.008
    const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=728
    const src=ctx.createBufferSource();src.buffer=hiss;src.loop=true;src.connect(filter);filter.connect(wind);wind.connect(master);src.start()
   }
   if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})
  }catch{ctx=null;try{fallback()}catch{enabled=false}}
 }
 function voice(f,h,d,v,mix,delay=0,type='sine'){
  const t=ctx.currentTime+delay
  function gain(vol,len){
   let g=ctx.createGain()
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.032,len*.115))
   g.gain.exponentialRampToValueAtTime(.00001,t+len*1.35);g.connect(master)
   return g
  }
  let node=ctx.createOscillator();node.type=type
  node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(h,t+d*.89)
  node.connect(gain(v*(1-mix),d));node.start(t);node.stop(t+d*1.4)
  if(mix>.006){
   const f1=ctx.createBiquadFilter()
   f1.type='bandpass';f1.frequency.value=Math.min(3800,570+f*2.6);f1.Q.value=.68
   const n=ctx.createBufferSource();n.buffer=hiss;n.connect(f1);f1.connect(gain(v*mix*2.73,d))
   n.start(t,Math.random()*.31);n.stop(t+d*1.4)
  }
 }
 function effect(event){
  const k=event.kind
  if((priority[k]||0)>(priority[vibration]||0))vibration=k
  if((!ctx&&!player)||options.muted||paused||hidden||document.hidden)return
  const t=ctx?ctx.currentTime:performance.now()/1000
  if(k!=='note'&&last[k]!=null&&t-last[k]<(k==='warn'?.34:.062))return
  last[k]=t
  if(ctx)perform(event,voice)
  else player.effect(event)
 }
 async function change(name){
  wish=name
  if(!ctx||player||options.muted)return
  let b
  try{
   if(!cache[name])cache[name]=ctx.decodeAudioData(decode(name+'.mp3').buffer)
   b=await cache[name]
   if(!b)throw Error('No decoded score')
  }catch{
   if(wish!==name||player)return
   for(const item of Object.values(mixer))item.source.stop()
   mixer={}
   try{fallback()}catch{failed=true}
   return
  }
  if(name!==wish||now===name||player)return
  const t=ctx.currentTime
  for(let [k,s] of Object.entries(mixer))if(k!==name){
   offsets[k]=(t-s.began)%s.source.buffer.duration
   s.volume.gain.setTargetAtTime(.0001,t,.29);s.source.stop(t+1.85);delete mixer[k]
  }
  let source=ctx.createBufferSource(),volume=ctx.createGain()
  source.buffer=b;source.loop=true;source.connect(volume);volume.gain.value=0
  const offset=offsets[name]||0
  volume.connect(master);source.start(0,offset)
  mixer[name]={source,volume,began:t-offset};mostRecent=now;now=name
  if(Object.keys(cache).length>2)for(let k in cache)if(k!==name&&k!==mostRecent)delete cache[k]
 }
 let state=''
 function sync(g,mode){
  const vibrate=vibration;vibration=''
  if(vibrate&&options.vibrate&&navigator.vibrate&&!document.hidden&&g.t!==undefined&&(g.t<lastBuzz||g.t-lastBuzz>.095)){
   try{navigator.vibrate(vibrate==='hurt'?33:vibrate==='parry'?[12,28,16]:vibrate==='lost'?52:9)}catch{}
   lastBuzz=g.t
  }
  paused=['pause','settings','map','journal','help','travel','lost'].includes(mode)
  const combat=[3,7,12,17,20,21,25,29,33,38].includes(g.id)
  let name=(g.mode==='choice'||[22,26,28,30,32,34,37].includes(g.id))?'wings':combat?'gale':[3,4,5,7].includes(g.map.theme)?'ice':'seed'
  if(mode==='title'||mode==='hub')name='seed'
  desired=name;level=g.dance?.1:paused?.15:.38
  if(player)player.sync(name,level)
  if(!ctx)return
  if(!player&&!options.muted&&name!==wish)change(name)
  if(options.muted)wish=''
  let k=[now,mode,options.muted,!!g.dance,!!g.bridge].join('/')
  if(k!==state){
   state=k;const t=ctx.currentTime
   master.gain.setTargetAtTime(options.muted?0:.82,t,.032)
   wind.gain.setTargetAtTime(g.bridge?.v.mode==='^'?.116:g.bridge?.v.mode==='~'?.062:.011,t,.124)
   if(mixer[now])mixer[now].volume.gain.setTargetAtTime(g.dance?.13:paused?.225:mode==='story'?.56:.473,t,.164)
  }
 }
 function visibility(value=document.hidden){
  hidden=!!value
  player?.visibility(hidden)
  if(hidden)ctx?.suspend().catch(()=>{})
  else if(ctx)start()
 }
 return {start,effect,sync,visibility,get failed(){return failed||!!player?.failed},get current(){return player?.current||now}}
}
