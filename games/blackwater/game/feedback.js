import {clamp,random} from './sea.js'
export function motor(host){
  let bridge,browser,next=0
  try{
    if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge
    else if(typeof host.navigator?.vibrate==='function')browser=host.navigator
  }catch{}
  let buzzing=false
  function stop(){
    try{if(buzzing)browser?.vibrate(0)}catch{}
    buzzing=false
  }
  function send(kind,now){
    const value={fire:[41,31,18],hit:[63,41,28],coin:12,gate:17,thunder:29,critical:26,repair:15,roar:24,rune:9,lock:7,gust:[14,24,11],ward:[14,32,14],slam:11}[kind]
    if(!value||now<next||host.document?.hidden)return
    try{
      if(bridge)bridge.postMessage(JSON.stringify(Array.isArray(value)?{action:'vibratePattern',pattern:value}:{action:'vibrate',duration:value}))
      else if(browser)buzzing=browser.vibrate(value)!==false
      next=now+(Array.isArray(value)?250:110)
    }catch{}
  }
  return {available:!!(browser||bridge),stop,send}
}
// Filtered surf, wind gusts, powder concussion, timber and metal transients.
export function feedback(host,book){
  let audio,master,noise,wind,surf,active=false,lastLock=false,creak=0
  const h=motor(host)
  function channel(freq,type){
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
    src.buffer=noise;src.loop=true
    filter.type=type;filter.frequency.value=freq
    src.connect(filter).connect(gain).connect(master)
    gain.gain.value=0;src.start()
    return {filter,gain:gain.gain}
  }
  function wake(){
    active=true
    if(book.muted)return
    try{
      if(!audio){
        const Context=host.AudioContext||host.webkitAudioContext
        if(!Context)return
        audio=new Context()
        const compressor=audio.createDynamicsCompressor()
        master=audio.createGain();master.connect(compressor).connect(audio.destination)
        const rate=audio.sampleRate
        noise=audio.createBuffer(1,rate*2,rate)
        const data=noise.getChannelData(0),rng=random(92)
        for(let j=0;j<data.length;j++)data[j]=rng()*2-1
        wind=channel(430,'bandpass');surf=channel(900,'lowpass')
      }
      master.gain.setTargetAtTime(.7,audio.currentTime,.013)
      if(audio.state!=='running')audio.resume().catch(()=>{})
    }catch{audio=null}
  }
  function silence(){
    active=false;h.stop()
    if(audio)master.gain.setTargetAtTime(0,audio.currentTime,.025)
  }
  function sound(kind){
    if(!active||!audio||book.muted)return
    const now=audio.currentTime
    function voice(type,start,end,delay,duration,volume,attack=.01){
      const g=audio.createGain(),at=now+delay
      let src,f
      if(type==='noise'){
        src=audio.createBufferSource()
        const filter=audio.createBiquadFilter()
        src.buffer=noise;src.loop=true;filter.type='lowpass'
        f=filter.frequency;src.connect(filter).connect(g)
      }else{
        src=audio.createOscillator();src.type=type;f=src.frequency;src.connect(g)
      }
      f.setValueAtTime(start,at);f.exponentialRampToValueAtTime(end,at+duration*.85)
      g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(volume,at+attack)
      g.gain.exponentialRampToValueAtTime(.0001,at+duration)
      g.connect(master);src.start(at);src.stop(at+duration+.02)
    }
    if(['fire','volley','hit','strike','critical','burst','thunder'].includes(kind)){
      const q=kind==='fire'||kind==='hit'?1:kind==='thunder'?.76:.5
      const boom=kind==='thunder'?2.4:1
      for(let j=0;j<3;j++){
        voice('noise',kind==='thunder'?410:2800,90,j*.074,boom*1.24,q*(1.33-.2*j))
        voice('sine',129-j*9,28,j*.076,.6*boom,q*.43)
      }
      if(kind==='hit')voice('triangle',370,64,.067,.38,.22)
    }else if(['coin','gate','repair','ward','rune','tap','lock'].includes(kind)){
      const n=kind==='tap'?362:kind==='rune'?642:kind==='lock'?291:1182
      voice('sine',n*.87,n,0,.25,.15)
      voice('triangle',n*1.54,n*1.52,.052,.26,.065)
      voice('noise',5200,1000,0,.085,.16)
    }else if(kind==='shutter'){
      voice('noise',5840,576,0,.126,.38,.003)
      voice('triangle',312,105,.024,.13,.126)
      voice('noise',2120,156,.125,.123,.331,.003)
    }else if(kind==='bell'){
      // One bronze strike from Last Light, with inharmonic partials.
      voice('noise',3600,410,0,.24,.34,.003)
      for(const [f,v,s] of [[213,.21,2.7],[427,.146,2.42],[503,.103,1.74],[897,.08,1.33],[1377,.059,.96]]){
        voice('sine',f*1.011,f,.01,s,v,.018)
      }
    }else if(kind==='roar'){
      voice('sawtooth',77,30,0,1.67,.25,.32);voice('noise',580,111,0,1.8,1.27,.3)
    }else if(kind==='gust'){
      voice('noise',384,3500,0,1.86,1.12,.43);voice('noise',1160,202,0,2.32,.53,.52)
    }else if(kind==='slam'){
      voice('noise',1600,156,0,.64,.54,.021);voice('sine',92,45,.036,.33,.14)
    }else if(kind==='creak'){
      voice('triangle',184,268,0,.59,.041,.18);voice('noise',812,351,0,.74,.17,.13)
    }else voice('noise',2500,427,0,.91,.45,.07)
  }
  function update(g,now){
    if(!active){g.sounds.length=0;return}
    const locked=!!g.lock?.ready&&g.p.cool===0
    if(locked&&!lastLock)g.sounds.push('lock')
    lastLock=locked
    if(now>creak&&g.p.speed>2){
      g.sounds.push('creak');creak=now+4600
    }
    if(audio&&!book.muted){
      const t=audio.currentTime,speed=clamp(g.p.speed*.06)
      wind.gain.setTargetAtTime(.064+.14*g.storm+.08*speed,t,.21)
      wind.filter.frequency.setTargetAtTime(333+90*Math.sin(g.t*1.27)+g.storm*370,t,.32)
      surf.gain.setTargetAtTime((.051+.12*speed)*(.76+.29*Math.sin(g.t*3))+.09*g.storm,t,.14)
      surf.filter.frequency.setTargetAtTime(680+speed*1160+410*Math.sin(g.t*2.7),t,.15)
    }
    const batch=new Set(g.sounds)
    for(const k of batch)sound(k)
    if(book.haptics)for(const k of ['hit','fire','critical','gate','coin','repair','ward','gust','roar','thunder','slam','lock'])if(batch.has(k)){h.send(k,now);break}
    g.sounds.length=0
  }
  return {wake,silence,sound,update,h}
}
