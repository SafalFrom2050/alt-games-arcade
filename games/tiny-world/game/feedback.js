import {sin,cos,clamp,hypot,random} from './yard.js'
const patterns={pick:8,land:9,hit:16,block:[10,22,12],ram:22,crack:[27,31,31],hurt:[33,39,58],jump:7,
  ride:[12,32,18],boost:17,star:[12,32,15],win:[33,48,19,30,54],loss:54,craft:[11,32,19],pop:19}
export function feedback(host,prefs){
  let bridge,browser,a,master,noise,rain,wind,awake=false,pulsing=false,next=0,last=0,stopped=true
  const rng=random(136)
  try{
    if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge
    if(typeof host.navigator?.vibrate==='function')browser=host.navigator
  }catch{}
  function buzz(id){
    const v=patterns[id],now=performance.now()
    if(stopped||!v||!prefs.vibration||now<next||host.navigator?.userActivation?.hasBeenActive===false)return
    try{
      if(bridge)bridge.postMessage(JSON.stringify(Array.isArray(v)?{action:'vibratePattern',pattern:v}:{action:'vibrate',duration:v}))
      else pulsing=!!browser?.vibrate(v)
      next=now+(Array.isArray(v)?v.reduce((x,y)=>x+y):v)+37
    }catch{}
  }
  function bed(hz,type){
    const n=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain()
    n.buffer=noise;n.loop=true;f.type=type;f.frequency.value=hz;v.gain.value=0
    n.connect(f).connect(v).connect(master);n.start()
    return v.gain
  }
  function start(sound=true){
    stopped=false
    if(!sound||!prefs.sound||!host.AudioContext)return
    try{
      if(!a){
        a=new host.AudioContext()
        master=a.createGain();master.gain.value=.58;master.connect(a.destination)
        noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate)
        const b=noise.getChannelData(0)
        for(let i=0;i<b.length;i++)b[i]=rng()*2-1
        rain=bed(2460,'highpass');wind=bed(360,'lowpass')
      }
      a.resume().catch(()=>{})
      master.gain.setTargetAtTime(.56,a.currentTime,.018);awake=true
    }catch{awake=false}
  }
  function stop(){
    next=0;stopped=true;awake=false
    if(a){master.gain.setTargetAtTime(0,a.currentTime,.008);a.suspend().catch(()=>{})}
    if(pulsing){try{browser.vibrate(0)}catch{}pulsing=false}
  }
  // Short pitch and filter envelopes, positioned relative to the camera.
  function cue(id,pan=0,gain=1,power=1){
    if(!a||!awake||stopped||!prefs.sound)return
    const output=a.createGain()
    output.gain.value=gain
    if(a.createStereoPanner){
      const p=a.createStereoPanner();p.pan.value=pan;output.connect(p).connect(master)
    }else output.connect(master)
    function play(start,end,length,vol,delay=0,type='sine'){
      const t=a.currentTime+delay
      let src,band
      if(type==='noise'){
        src=a.createBufferSource();src.buffer=noise;band=a.createBiquadFilter()
        band.frequency.value=start;band.type='lowpass';src.connect(band)
      }else{src=a.createOscillator();src.type=type;band=src}
      const env=a.createGain()
      band.frequency.setValueAtTime(start,t);band.frequency.exponentialRampToValueAtTime(end,t+length)
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.006)
      env.gain.exponentialRampToValueAtTime(.0001,t+length)
      band.connect(env).connect(output);src.start(t);src.stop(t+length+.02)
    }
    const hush=(f,b,t,v,d)=>play(f,b,t,v,d,'noise')
    switch(id){
      case 'step':case 'land':case 'trot':hush(1250+rng()*410,280,.13,id==='step'?.13:.26);play(id==='trot'?157:94,49,.072,.089);break
      case 'tap':play(584,360,.083,.098);break
      case 'jump':play(280,710,.19,.11);hush(1160,2900,.2,.12);break
      case 'pick':play(660+rng()*210,1477,.148,.24);play(2030,1900,.078,.11,.037);break
      case 'talk':case 'ride':play(357,650,.139,.13,0,'triangle');play(602,407,.171,.135,.142,'triangle');break
      case 'hit':case 'block':case 'crack':case 'thud':hush(5600,187,.184,.55);play(182,43,.177,.31);if(id!=='thud')play(1800,550,.16,.094);break
      case 'pop':play(240,1200,.21,.18);hush(2354,510,.12,.31);break
      case 'hiss':hush(6222,865,.57,.24);break
      case 'roar':case 'thunder':hush(309,124,1.49,.79);play(89,35,.99,.23,0,'triangle');break
      case 'hurt':case 'wrong':case 'loss':play(224,56,id==='loss'?.84:.36,.28,0,'triangle');break
      case 'paddle':hush(1650+rng()*700,321,.39,.185);play(116,184,.111,.064,.122);break
      case 'splash':hush(8900,166,.55,.33);play(125,92,.24,.21);break
      case 'swish':case 'shoot':case 'boost':case 'ram':hush(1367*power,357,id==='boost'?.66:.19,.32);break
      case 'bird':case 'night':play(2112,3396,.13,.047);play(2800,1881,.19,.049,.15);break
      default:{
        const f=id.startsWith('chime')?421+Number(id.at(-1))*185:id==='star'?886:691
        for(const r of [1,2.04,3.17])play(f*r,f*r*.988,id==='win'?1.65:.69,.238/r)
        if(id==='craft'||id==='win')hush(3511,7211,.47,.09)
      }
    }
  }
  function update(g){
    if(stopped)return
    if(awake){
      rain.setTargetAtTime(g.under?0:g.rain*.114,a.currentTime,.27)
      wind.setTargetAtTime(g.under?.036:.13+g.speed*.012,a.currentTime,.15)
      if(g.t<last-9)last=0
      if(g.t>last){
        last=g.t+3+rng()*5
        if(!g.under&&!g.rain)cue(g.dark>.6?'night':'bird',rng()*2-1,.63)
      }
    }
    let best
    for(const e of g.events){
      const x=e.x-g.x,z=e.z-g.z,k=hypot(x,z)
      cue(e.id,clamp((x*cos(g.yaw)+z*sin(g.yaw))/Math.max(3,k),-.95,.95),1/(1+k*.163),e.power)
      if(patterns[e.id]&&(!best||e.id==='hurt'||e.id==='win'||e.id==='crack'))best=e.id
    }
    if(best)buzz(best)
  }
  return {start,stop,update,cue,available:!!(bridge||browser)}
}
