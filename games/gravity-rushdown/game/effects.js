import {clamp,random} from './trails.js'
import {materials} from './chassis.js'

// Real-time bicycle Foley. A broadband pressure signal and a sparse grit
// buffer are filtered independently. Ratchet teeth loop at wheel cadence.
export function soundscape(host){
  let ctx,master,wind,grit,chain,skid,air,rumble,weather,enabled=false
  function env(param,value,t=.042){
    param.setTargetAtTime(value,ctx.currentTime,t)
  }
  function sample(seconds,fn){
    const length=Math.floor(ctx.sampleRate*seconds)
    const buffer=ctx.createBuffer(1,length,ctx.sampleRate),out=buffer.getChannelData(0)
    for(let i=0;i<length;i++)out[i]=fn(i/ctx.sampleRate,i)
    return buffer
  }
  function layer(buffer,freq,q=1,filter='bandpass',loop=true){
    const node=ctx.createBufferSource(),gain=ctx.createGain(),eq=ctx.createBiquadFilter()
    node.buffer=buffer
    node.loop=loop
    eq.type=filter
    eq.frequency.value=freq
    eq.Q.value=q
    gain.gain.value=0
    node.connect(eq).connect(gain).connect(master)
    node.start()
    return {node,eq,gain:gain.gain}
  }
  function wake(allowed){
    if(!allowed)return mute()
    try{
      if(!ctx){
        const Audio=host.AudioContext||host.webkitAudioContext
        if(!Audio)return
        ctx=new Audio()
        master=ctx.createGain()
        master.connect(ctx.destination)
        const r=random(8271)
        let s=0
        air=sample(2,()=>r()*2-1)
        wind=layer(air,360,.62,'lowpass')
        weather=layer(air,3970,.53)
        rumble=layer(sample(1.5,t=>{
          const tap=t%.08333
          return Math.exp(-tap*110)*(.52*Math.sin(870*t)+.48*(r()-.5))
        }),224,.95)
        skid=layer(air,1350,.7)
        grit=layer(sample(1.5,()=>{
          s=r()<.003?r():s*.967
          return (r()*2-1)*s
        }),630,1.3)
        chain=layer(sample(.6,t=>{
          const a=t%(.6/22)
          return Math.exp(-a*430)*(.6*Math.sin(10900*a)+.7*(r()-.5))
        }),2600,.7)
      }
      enabled=true
      if(ctx.state==='suspended')ctx.resume()?.catch(()=>{})
      env(master.gain,.67,.025)
    }catch{enabled=false}
  }
  function mute(){
    enabled=false
    if(master)env(master.gain,0,.009)
  }
  function finish(){
    // Leave the finish one-shot audible while the six rotating/terrain
    // sources stop. Visibility, pause and restart still mute the master.
    if(!enabled)return
    enabled=false
    for(const source of [wind,weather,grit,chain,skid,rumble])env(source.gain,0,.034)
  }
  function hit(kind,power,angle=0,order=0){
    if(!enabled)return
    const now=ctx.currentTime
    const tone=(f,h,d,v,wave='sine',delay=0)=>{
      const node=ctx.createOscillator(),a=ctx.createGain(),t=now+delay
      node.type=wave
      node.frequency.setValueAtTime(f,t)
      node.frequency.exponentialRampToValueAtTime(h,t+d)
      a.gain.setValueAtTime(v,t)
      a.gain.exponentialRampToValueAtTime(.0001,t+d)
      node.connect(a).connect(master)
      node.start(t);node.stop(t+d+.02)
    }
    const burst=(freq,d,v)=>{
      const a=layer(air,freq,.68,'bandpass',false)
      a.gain.setValueAtTime(v,now)
      a.gain.exponentialRampToValueAtTime(.0001,now+d)
      a.node.stop(now+d+.01)
    }
    if(kind==='land'||kind==='crash'){
      const crash=kind==='crash'
      tone(order>0?164:order<0?219:192,48,.24,.55*power,'triangle')
      if(!order)tone(268,79,.14,.154*power,'triangle',.048)
      tone(105,37,.28,.38*power)
      burst(crash?1150:520,crash?.75:.33,power*.95)
      for(let j=0;j<(crash?7:3);j++)tone(420+j*213,90+j*213,.082,.079*power,'triangle',.049*j)
    }else if(kind==='splash'){
      burst(575,.51,power*.52)
      burst(3470,.38,power*.32)
    }else if(kind==='plant'||kind==='settle'){
      burst(631,.129,power*.49)
      tone(192,84,.132,power*.224,'triangle')
    }else if(kind==='drive'){
      burst(357,.224,.38)
      tone(92,156,.123,.181,'triangle')
    }else if(kind==='takeoff'||kind==='pop'){
      burst(kind==='pop'?693:1408,.24,.29)
      tone(115,274,.13,.095,'triangle')
    }else if(kind==='win'){
      tone(538,894,.28,.143,'triangle')
      tone(1110,1450,.29,.113,'sine',.078)
      burst(1198,.47,.098)
    }else if(kind==='miss')tone(199,82,.24,.13,'triangle')
    else if(kind==='gate'||kind==='count')tone(kind==='count'?510:1040,680,.16,.135)
    else{
      const f=kind==='ring'?1170:kind==='go'?874:702
      tone(f,f*1.36,.18,.135)
      tone(f*1.5,f*1.46,.43,.08,'triangle',.072)
    }
  }
  function update(g){
    if(!enabled)return
    const v=clamp(g.speed/26),off=g.air||g.ready||g.wipe
    const q=off?0:v,mat=g.surface.mat
    const grain=materials[g.front.mat].grain*g.front.load+materials[g.rear.mat].grain*g.rear.load
    const cadence=clamp(g.rear.omega/72)
    const rain=g.m.climate==='rain',woody=mat==='wood'
    const gust=1+.054*Math.sin(g.time*6.9)+.079*Math.cos(g.time*2.42)
    const pitch={wood:272,scree:1080,grass:1980,ice:2420,stone:780,tile:1320,
      wet:1470,loam:1102,snow:1737,powder:1303,sand:640,dune:613,ford:1814,ash:867}[mat]||462
    env(wind.eq.frequency,(168+670*v-83*g.tuck)*gust)
    env(wind.gain,((g.ready?0:.36*v*v)+(g.air?.092:0))*gust)
    env(weather.gain,rain?.047+q*.024:mat==='ford'?q*.214:0,.12)
    env(chain.gain,g.ready||g.wipe?0:cadence*(g.pumping?.045:g.air?.084:.113))
    env(chain.node.playbackRate,.34+1.61*cadence)
    env(grit.node.playbackRate,.29+v*1.07)
    env(grit.eq.frequency,pitch+183*v)
    env(grit.gain,q*(.153+grain*.59)+q*Math.max(0,g.sag)*.57)
    env(rumble.node.playbackRate,.54+v*1.51)
    env(rumble.gain,q*((woody?.26:grain*.154)+clamp(g.jolt)*.36))
    env(skid.eq.frequency,mat==='ice'?3810:rain?2020:1220)
    env(skid.gain,q*(.32*Math.abs(g.slip)+g.rear.skid*.18+g.front.skid*.091))
  }
  return {wake,mute,finish,hit,update}
}

// [pulse length at cruise, distance per pulse, shortest interval in ms].
// Spacing is in metres so the texture speeds up with the rolling wheel.
const road={
  dirt:[5,7,246],loam:[7,5.1,206],scree:[12,3.5,136],wood:[9,2.5,122],
  tile:[8,3.1,131],stone:[9,3.6,142],wet:[5,5,180],grass:[7,4.5,172],
  snow:[4,8,279],powder:[8,5.3,210],ice:[3,12,380],sand:[6,4.25,183],
  dune:[8,5.4,211],wall:[12,3,157],cliff:[12,3,157],ash:[7,4.7,176],ford:[6,3,128]
}
export function motor(host){
  let bridge,nav,pulse=false,next=0,lastEvent=-1e4,lastDistance=-1e4,phase=0
  try{if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge}catch{}
  try{if(typeof host.navigator?.vibrate==='function')nav=host.navigator}catch{}
  const available=!!(bridge||nav)
  function play(m){
    if(bridge)try{
      bridge.postMessage(JSON.stringify(Array.isArray(m)?{action:'vibratePattern',pattern:m}:{action:'vibrate',duration:m}))
      return
    }catch{bridge=null}
    if(nav)try{pulse=nav.vibrate(m)!==false}catch{}
  }
  function stop(){
    if(pulse)try{nav.vibrate(0)}catch{}
    next=phase=0
    lastDistance=lastEvent=-1e4
    pulse=false
  }
  function update(g,now){
    const mode=g.save.feel
    if(mode==='off'||!available||g.ready||host.document?.hidden||host.navigator?.userActivation?.hasBeenActive===false)return
    const boost=mode==='boost'?1.46:1
    const ms=n=>Math.round(boost*n)
    const has=k=>g.effects.some(e=>e[0]===k)
    const land=g.effects.find(e=>e[0]==='land')
    const event=(wave,lock)=>{
      lastEvent=now
      next=now+lock
      lastDistance=g.distance
      play(wave)
    }
    // At most one message per frame. Trail texture has no authority to
    // swallow a launch, a hard landing or a finish cue.
    if(has('crash'))return event([ms(49),44,ms(49)],298)
    if(mode!=='hits'&&has('win'))return event([ms(15),39,ms(24)],270)
    if(land&&now-lastEvent>65){
      const f=clamp(land[1])
      if(mode!=='hits'&&has('ring'))return event([ms(12+26*f),55,ms(23)],273)
      // A staggered landing gets a second impulse only once the other
      // wheel actually plants. Holding a manual can delay that moment.
      if(land[3]){
        if(land[4]||has('settle'))return event(ms(15+33*f),215)
        return event(ms(11+f*(land[3]<0?31:23)),240)
      }
      if(Math.abs(land[2])>.33&&f>.27){
        const gap=Math.round(24+Math.abs(land[2])*31)
        const primary=ms(12+f*27),second=ms(7+f*11)
        return event(land[2]<0?[primary,gap,second]:[second,gap,primary],260)
      }
      return event(f>.79?[ms(14+f*23),34,ms(8+f*6)]:ms(9+30*f),190+75*f)
    }
    const settle=g.effects.find(e=>e[0]==='settle')
    if(settle&&now-lastEvent>57)return event(ms(7+settle[1]*(settle[2]>0?21:14)),151)
    if(mode==='hits'||g.wipe||g.arrived)return
    if(has('ring'))return event([ms(15),39,ms(24)],270)
    if(has('takeoff'))return event(ms(18+Math.max(0,g.vy-4)),166)
    if(has('splash'))return event([ms(12),32,ms(9)],157)
    if(has('drive'))return event(ms(18),144)
    if(has('gate'))return event(ms(13),121)
    if(has('pop')&&now-lastEvent>105)return event(ms(11),104)
    const plant=g.effects.find(e=>e[0]==='plant')
    if(plant&&now-lastEvent>144)return event(ms(7+plant[1]*14),169)
    if(now<next||g.air||g.speed<4||!g.front.grounded&&!g.rear.grounded)return
    const mat=g.front.mat!==g.rear.mat?(g.front.grounded?g.front.mat:g.rear.mat):g.surface.mat
    const [duration,spacing,cooldown]=road[mat]||road.dirt
    const movement=Math.abs(g.distance-lastDistance)
    const slide=clamp(Math.abs(g.slip)*1.27)
    const impulse=clamp(Math.max(g.jolt,g.front.shock,g.rear.shock)-.08)
    const bump=impulse>.19
    if(!bump&&movement<spacing*(1-.47*slide))return
    const roughness=mat==='scree'||mat==='grass'||mat==='ash'
    const dy=roughness?[0,2,-2,1,-1][phase%5]:0
    phase++
    play(ms(clamp(duration+dy+slide*6.2+impulse*15,3,28)))
    lastDistance=g.distance
    next=now+(bump?118:cooldown*(1-.28*slide))
  }
  return {available,update,stop}
}
