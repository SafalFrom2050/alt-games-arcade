import {clamp} from './island.js'

// The portal accepts integer milliseconds, with the first element of a
// pattern turning the motor on. Android supplies the initial delay itself.
// The same timing values work in the browser Vibration API.
export function roadFeedback(host){
  let bridge,browser
  try{
    if(typeof host.DeviceBridge?.postMessage==='function')bridge=host.DeviceBridge
    else if(typeof host.navigator?.vibrate==='function')browser=host.navigator
  }catch{}
  const available=!!(bridge||browser)
  let mode='road',active=false,browserPulse=false,hits=0,landed=null
  let nextPulse=0,nextBump=0,nextImpact=0,nextMetre=0
  let heave=0,twist=0,armed=true,peak=0,attack=0

  function stop(){
    active=false
    if(browserPulse){
      try{browser.vibrate(0)}catch{}
      browserPulse=false
    }
  }
  function start(g){
    active=available&&mode!=='off'
    hits=g.hits;landed=g.touchdown
    nextMetre=g.odometer+.8
    heave=g.heave
    twist=g.travel[0]
    peak=attack=0
    armed=true
  }
  function select(value){
    stop()
    mode=value
  }
  function play(value){
    try{
      if(host.navigator?.userActivation?.hasBeenActive===false)return
      if(bridge){
        const message=Array.isArray(value)
          ?{action:'vibratePattern',pattern:value}
          :{action:'vibrate',duration:value}
        bridge.postMessage(JSON.stringify(message))
      }else{
        browserPulse=browser.vibrate(value)!==false
        if(!browserPulse)active=false
      }
    }catch{
      // An unavailable or denied motor should never interrupt driving.
      active=false
    }
  }
  // Sample the existing springs at physics rate so a short compression
  // between rendered frames still comes through on a slower phone.
  function sample(g,dt){
    if(!active||mode==='crashes')return
    const dz=g.heave-heave, dw=g.travel[0]-twist
    heave+=dz*dt*8
    twist+=dw*dt*8
    if(g.air||g.speed<3||g.contact>0){peak=attack=0;return}
    // Suppress slow changes of grade and the spring's return stroke.
    // A single wheel climbing a lip can twist the axles without much heave.
    const compression=Math.min(g.heave,dz*1.25)
    const wheel=Math.min(Math.abs(g.travel[0]),Math.abs(dw)*1.1)*72
    const force=Math.max(compression,wheel)
    if(force<1.4)armed=true
    if(armed&&force>=3&&!peak){
      armed=false
      attack=.025
      peak=force
    }
    if(attack>0){
      peak=Math.max(peak,force)
      attack-=dt
    }
  }
  // Emit at most one message per displayed frame. Each effect has its own
  // cooldown in real milliseconds, so a light tap cannot mask a bump.
  function update(g,now){
    if(!active)return
    if(g.finale||g.outcome||host.document?.hidden)return stop()
    const strong=mode==='strong'
    // A crash may have already stopped the car. Count it once, even if it
    // interrupted a road pulse, then let the suspension settle.
    if(g.hits!==hits){
      hits=g.hits
      peak=attack=0
      if(g.hit>0&&now>=nextImpact){
        nextImpact=now+500
        nextBump=nextPulse=now+400
        const ms=Math.round((18+g.hit*24)*(strong?1.3:1))
        play(g.hit>=.65?[ms,32,Math.round(ms*.48)]:ms)
      }
      return
    }
    if(mode==='crashes'||g.air||g.speed<3||g.contact>0){peak=attack=0;return}
    if(landed!==g.touchdown){
      landed=g.touchdown
      if(landed?.clean){
        // One weighted thud, even if the landing fell between two frames.
        peak=attack=0
        nextBump=now+395;nextPulse=now+285
        play(Math.round((28+23*landed.strength)*(strong?1.3:1)))
        return
      }
    }
    if(attack>0)return
    if(peak){
      const strength=clamp((peak-3)/8)
      peak=0
      if(now>=nextBump){
        nextBump=now+320
        nextPulse=now+230
        play(Math.round((24+15*Math.sqrt(strength))*(strong?1.3:1)))
        return
      }
    }
    const rough=(g.groundF+g.groundR)*.5
    if(rough<.4){nextMetre=g.odometer;return}
    if(now<nextPulse||g.odometer<nextMetre)return
    // Grass cushions the tyre. Vary its spacing with actual wheel travel.
    const grass=rough>=1.45
    const uneven=clamp(Math.abs(g.travel[0])*32)
    const pace=clamp((g.speed-3)/22)
    nextMetre=g.odometer+(grass?6.9-1.5*uneven:5.8-uneven)
    nextPulse=now+(grass?245:205)
    const ms=grass?5+2*pace+uneven:8+3*pace+2*uneven
    play(Math.round(ms*(strong?1.45:1)))
  }
  return {available,start,stop,select,sample,update}
}
