// Each impact has a separate transient, body and tail. The only shared
// sample is a one-second mono noise buffer made when sound first unlocks.
export function feedback(host,book){
  let ac,master,noise,bridge,motor,active=false,playing=false
  let until={},last=-1e6,priority=0,live=0,unavailable=false
  try{
    if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge
    if(typeof host.navigator?.vibrate==='function')motor=host.navigator
  }catch{}
  function wake(){
    active=true
    if(!book.sound)return
    try{
      if(!ac){
        const Audio=host.AudioContext||host.webkitAudioContext
        if(!Audio)return
        ac=new Audio({latencyHint:'interactive'})
        const compressor=ac.createDynamicsCompressor()
        compressor.threshold.value=-14;compressor.ratio.value=6;compressor.attack.value=.006
        master=ac.createGain();master.connect(compressor).connect(ac.destination)
        noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
        const data=noise.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{})
      master.gain.value=.59
    }catch{ac=null}
  }
  function stop(){
    active=false
    if(master)master.gain.value=0
    if(playing)try{motor.vibrate(0)}catch{}
    playing=false
  }
  function pulse(kind,p,now){
    if(!book.haptic||!active||unavailable||host.document?.hidden||(!bridge&&!motor))return
    let ms=0,rank=1
    switch(kind){
      case 'eat':ms=6;break
      case 'step':ms=6+p*2;break
      case 'crunch':ms=12;break
      case 'dash':case 'fling':case 'jump':ms=10;break
      case 'grow':case 'find':case 'win':case 'bell':rank=4;ms=[21,40,31,42,54];break
      case 'splash':ms=9;break
      case 'stomp':rank=3;ms=[24+5*p,24,14+2*p];break
      case 'collapse':case 'boss':rank=3;ms=[52,31,35];break
      case 'hurt':rank=4;ms=[37,42,37];break
      case 'fire':case 'wind':case 'zap':case 'boom':rank=2;ms=26;break
      default:return
    }
    if(now-last<34||rank<=priority&&now-last<(priority>=3?273:118))return
    try{
      if(host.navigator?.userActivation?.hasBeenActive===false)return
      if(bridge)bridge.postMessage(JSON.stringify(Array.isArray(ms)?{action:'vibratePattern',pattern:ms}:{action:'vibrate',duration:ms}))
      else playing=motor.vibrate(ms)!==false
      last=now;priority=rank
    }catch{unavailable=true}
  }
  function voice(type,f,to,d,volume,delay=0,q=.72){
    if(live>=36)return
    const start=ac.currentTime+delay,end=start+d
    const env=ac.createGain()
    env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(volume,start+Math.min(.016,d*.1))
    env.gain.exponentialRampToValueAtTime(.0001,end)
    env.connect(master)
    let src,freq
    if(type==='lowpass'||type==='bandpass'){
      src=ac.createBufferSource();src.buffer=noise;src.loop=true
      const filter=ac.createBiquadFilter()
      filter.type=type;filter.Q.value=q
      src.connect(filter).connect(env);freq=filter.frequency
    }else{
      src=ac.createOscillator();src.type=type;src.connect(env);freq=src.frequency
    }
    freq.setValueAtTime(f,start);freq.exponentialRampToValueAtTime(to,end)
    live++;src.onended=()=>{live--}
    src.start(start);src.stop(end+.01)
  }
  function sound(k,p,now){
    if(!active||!ac||ac.state!=='running'||!book.sound||until[k]>now)return
    until[k]=now+({tick:58,eat:61,crunch:81,boom:141,split:196,collapse:224,step:138,crack:91}[k]||90)
    const bass=(f,d,v,delay)=>voice('sine',f,31,d,v,delay)
    const hiss=(f,to,d,v,delay)=>voice('lowpass',f,to,d,v,delay)
    const ping=(f,to,d,v,delay)=>voice('triangle',f,to,d,v,delay)
    switch(k){
      case 'eat':
        ping(368+p*46,930+p*123,.12,.31)
        hiss(1800,500,.065,.29);break
      case 'crunch':hiss(3200,290,.24,.69);bass(184,.21,.36);ping(462,219,.097,.29,.029);break
      case 'jump':ping(105,318,.21,.139);hiss(400,2000,.17,.142);break
      case 'fling':case 'dash':voice('bandpass',441,2360,.355,.53,0,3);ping(500,112,.138,.17);break
      case 'grow':case 'boss':case 'win':{
        const f=k==='boss'?71:k==='win'?302:240-p*14
        voice('sawtooth',f*.62,f*.87,.73,.085)
        ping(f*.81,f*2.5,.36,.42)
        ping(f*1.44,f*.74,.53,.36,.19)
        voice('bandpass',353,1510,.59,.44,.03,1.9)
        if(k==='win')for(let i=0;i<5;i++)ping(894+i*121,1904+i*101,.41,.117,.22+i*.064)
        break
      }
      case 'find':ping(840,1710,.29,.36);ping(1740,2470,.5,.18,.12);break
      case 'splash':
        voice('bandpass',886,149,.45,.37,0,1.2)
        hiss(2400,731,.29,.29,.042)
        for(let i=0;i<3;i++)ping(370+i*163,781+i*181,.087,.051,.036+i*.048)
        break
      case 'bell':
        for(const [f,v] of [[276,.25],[563,.29],[715,.26],[1295,.122],[2452,.047]])voice('sine',f,f*.997,1.7,v)
        hiss(3214,237,.153,.33)
        break
      case 'step':bass(125-p*7,.12+p*.02,.174+p*.019);hiss(1300,220,.152,.162);break
      case 'stomp':bass(162-p*8,.34+p*.055,.76);hiss(2230,105,.41,.81);bass(71,.33,.39,.061);break
      case 'tick':voice('bandpass',1740,410,.089,.35,0,4);break
      case 'glass':
        for(let i=0;i<4;i++){
          const f=1800+i*723
          voice('sine',f,f*.92,.18+i*.042,.093/(1+i*.3),i*.038)
          voice('bandpass',f*1.4,f,.116,.24,i*.051,4)
        }
        break
      case 'split':case 'crack':hiss(4650,380,.38,.86);ping(239,92,.16,.24);hiss(2937,230,.19,.35,.12);break
      case 'collapse':case 'boom':case 'bomb':
        bass(123,.6,.7);hiss(2609,119,k==='collapse'?1.21:.58,.92)
        hiss(990,69,.57,.77,.11)
        if(k==='collapse'){bass(101,.61,.5,.145);hiss(1620,116,.83,.65,.315)}
        break
      case 'hurt':case 'lost':ping(319,65,.51,.45);voice('sawtooth',194,62,.53,.104);break
      case 'fire':case 'wind':hiss(3970,617,1.36,.83);voice('bandpass',446,2381,1.07,.8,.21,1.7);bass(94,1.04,.35);break
      case 'zap':for(let i=0;i<4;i++){voice('sawtooth',1600-i*154,83,.141,.124,.091*i);hiss(7000,764,.18,.24,.091*i)}break
      case 'alarm':ping(343,705,.263,.29);ping(327,660,.285,.29,.28);break
      case 'tap':ping(457,677,.127,.2)
    }
  }
  return {wake,stop,available:!!(bridge||motor),play(events,now){
    if(!active)return
    // Prefer heavier simultaneous impacts, then thin duplicate chips.
    const order=['hurt','win','grow','find','boss','bell','collapse','stomp','boom','zap','wind','fire']
    let top
    const seen=new Set()
    for(const e of events){
      if(seen.has(e.sound))continue
      seen.add(e.sound)
      const n=order.indexOf(e.sound)
      if(!top||n>=0&&(top.n<0||n<top.n))top={...e,n}
      sound(e.sound,e.power,now)
    }
    if(top)pulse(top.sound,top.power,now)
  }}
}
