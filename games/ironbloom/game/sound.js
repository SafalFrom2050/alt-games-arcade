import {bytes,seed} from './matrix.js'
export function score(g){
 if(!g||g.status==='won')return 'orchard'
 if(g.phase===g.phases-1)return 'thorns'
 return [3,4,6,7].includes(g.spec.zone)||g.phase===1?'winter':'undertow'
}
export class Sound{
 constructor(p){this.p=p;this.name='';this.cache=new Map();this.next='orchard';this.failure='';this.paused=false}
 unlock(){
  if(this.p.mute)return
  try{
   if(!this.ctx){
    const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
    const limit=c.createDynamicsCompressor()
    limit.threshold.value=-11;limit.ratio.value=5;limit.knee.value=12;limit.release.value=.12
    this.master=c.createGain();this.master.connect(limit);limit.connect(c.destination)
    this.music=c.createGain();this.music.gain.value=.48;this.music.connect(this.master)
    this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
    const arr=this.noise.getChannelData(0),rng=seed(42)
    for(let j=0;j<arr.length;j++)arr[j]=rng()*2-1
   }
   this.ctx.resume()?.catch(()=>{})
   this.update()
  }catch(e){this.failure=e.message}
 }
 update(){
  const c=this.ctx;if(!c)return
  const now=c.currentTime
  this.master.gain.setTargetAtTime(this.p.mute||this.paused?0:.84,now,.023)
  this.music.gain.setTargetAtTime(this.p.music?.47:0,now,.067)
  if(this.p.music&&!this.p.mute&&this.name!==this.next)this.switchTo(this.next)
 }
 async switchTo(key){
  this.next=key
  const c=this.ctx
  if(!c||this.name===key||!this.p.music||this.p.mute)return
  this.name=key
  try{
   if(!this.cache.has(key))this.cache.set(key,c.decodeAudioData(bytes(key+'.mp3').buffer))
   const track=await this.cache.get(key)
   if(this.name!==key)return
   const t=c.currentTime,node=c.createBufferSource(),gain=c.createGain()
   if(this.current){
     this.current.gain.gain.cancelScheduledValues(t)
     this.current.gain.gain.setTargetAtTime(0,t,.225)
     this.current.node.stop(t+1.3)
   }
   node.buffer=track;node.loop=true;node.loopStart=0;node.loopEnd=key==='winter'?69.75:track.duration-.04
   node.connect(gain);gain.connect(this.music)
   gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1,t+.57)
   node.start(t);this.current={node,gain,key}
   if(this.cache.size>2)for(const k of this.cache.keys())if(k!==key){this.cache.delete(k);break}
  }catch(e){this.failure=e.message;this.cache.delete(key);this.name=''}
 }
 quiet(value){
  this.paused=value;this.update()
  if(!this.ctx)return
  if(value)this.ctx.suspend()?.catch(()=>{})
  else if(!this.p.mute)this.ctx.resume()?.catch(()=>{})
 }
 voice(freq,to,duration,volume,type='sine',delay=0,pan=0,attack=.004){
  const c=this.ctx,t=c.currentTime+delay
  const g=c.createGain(),out=c.createStereoPanner?.()
  if(out){out.pan.value=pan;g.connect(out);out.connect(this.master)}else g.connect(this.master)
  let node
  if(type==='noise'){
    node=c.createBufferSource();node.buffer=this.noise;node.loop=true
    const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.84
    f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(to,t+duration)
    node.connect(f);f.connect(g)
  }else{
    node=c.createOscillator();node.type=type
    node.frequency.setValueAtTime(freq,t);node.frequency.exponentialRampToValueAtTime(to,t+duration)
    node.connect(g)
  }
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  node.start(t);node.stop(t+duration+.012)
 }
 fx(type,side=0,power=1){
   if(this.paused)return
   const rumble={parry:32,hit:21,hurt:54,bloom:61,break:26,dodge:9,won:43}
   if(this.p.haptics&&rumble[type]&&navigator.vibrate&&(!this.pulse||performance.now()-this.pulse>80)){
    this.pulse=performance.now();try{navigator.vibrate(rumble[type])}catch{}
   }
   if(!this.ctx||this.p.mute||!this.p.effects)return
   const delay=type==='pier'?.105:type==='lock'?.137:0
   const v=(a,b,d,l,k,s=0,p=.28*side,h)=>this.voice(a,b,d,l*power,k,s+delay,p,h)
   const thud=(f,n=1)=>{
    v(f*2.36,f*.55,.419,.51*n)
    v(f*4.4,f*1.3,.19,.22*n,'triangle')
    v(1583,173,.294,.62*n,'noise')
    v(361,69,.631,.6*n,'noise',.042)
   }
   const metal=(f,k=1)=>{
    for(const [ratio,gain] of [[1,.163],[2.68,.068],[4.29,.043],[6.14,.027]])
      v(f*ratio,f*ratio*.974,.53/Math.sqrt(ratio),gain*k)
   }
   switch(type){
    case 'tap':v(923,441,.078,.078);v(3130,2100,.06,.13,'noise');break
    case 'tell':v(105,179,.443,.138,'triangle',0,side*.55,.063);v(283,927,.56,.29,'noise');break
    case 'flash':metal(795,.57);v(555,1211,.09,.108);break
    case 'guard':v(923,2702,.101,.36,'noise');metal(246,.65);break
    case 'swing':v(190,1931,.225,.32,'noise',0,side*.4,.056);v(250,72,.172,.125,'triangle');break
    case 'clank':metal(268);v(1368,200,.165,.44,'noise');break
    case 'parry':thud(71,.88);metal(522);metal(1051,.63);v(6539,1783,.36,.29,'noise');break
    case 'hurt':thud(54);v(169,36,.632,.195,'sawtooth');break
    case 'hit':thud(77+side*7);metal(303+side*32,.67);v(3911,410,.119,.31,'noise');break
    case 'dodge':v(477,2654,.465,.52,'noise',0,side*.59,.062);v(1231,187,.416,.4,'noise',.09);break
    case 'slip':v(1247,2935,.267,.076,'sine');break
    case 'hot':v(4256,668,.8,.234,'noise');break
    case 'break':case 'pier':case 'bloom':
     if(type!=='break')thud(51,.9)
     for(let i=0;i<5;i++){v(3126+i*314,415+i*327,.446,.17,'noise',i*.029);v(1426+i*204,1325+i*199,.395,.03,'sine',i*.036)}
     break
    case 'charge':v(79,767,.39,.237,'triangle',0,0,.284);break
    case 'lock':case 'phase':case 'lost':case 'won':
     thud(49,.66);v(186,41,1.25,.27,'triangle')
     v(3561,204,1.87,.3,'noise',0,0,.16)
     if(type!=='lost'){metal(type==='won'?391:195,.96);v(1268,1633,.9,.031)}
     break
   }
 }
}
