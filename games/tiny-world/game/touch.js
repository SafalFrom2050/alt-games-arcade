import {clamp,hypot,PI,cos,sin,abs} from './yard.js'

// Project gravity onto the screen's horizontal axis. This stays continuous
// when Android switches its Euler-angle representation near vertical.
export function steeringSensor(host,act){
  const rotation=()=>host.screen?.orientation?.angle??host.orientation??0
  let tilt='off',origin=null,latest=null,view=null,sensor=0,timer=0,serial=0
  function calibrate(){
    // A resting phone can go quiet after one sample. Reuse that neutral
    // position on resume so the first tilt still moves the character.
    if(view!==rotation())latest=null
    origin=latest;sensor=0
  }
  function off(){
    serial++;host.clearTimeout(timer)
    tilt='off';latest=view=origin=null;sensor=0
    host.removeEventListener('deviceorientation',sample)
  }
  function sample(e){
    if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
    const degrees=rotation(),r=PI/180,a=degrees*r,b=e.beta*r,g=e.gamma*r
    latest=Math.asin(clamp(cos(b)*sin(g)*cos(a)+sin(b)*sin(a),-1,1))/r
    if(origin===null||view!==degrees){
      origin=latest;view=degrees;tilt='on';host.clearTimeout(timer)
    }
    const x=latest-origin
    sensor=abs(x)<3?0:clamp((x-Math.sign(x)*3)/21,-1,1)
  }
  async function toggle(){
    if(tilt!=='off'){off();act('tiltOff');return}
    const id=++serial
    try{
      const D=host.DeviceOrientationEvent
      if(!D)throw Error()
      tilt='waiting'
      if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')throw Error()
      if(id!==serial)return
      calibrate();act('tiltWait')
      host.addEventListener('deviceorientation',sample)
      timer=host.setTimeout(()=>{if(id===serial&&tilt==='waiting'){off();act('tiltFail')}},2400)
    }catch{if(id===serial){off();act('tiltFail')}}
  }
  return {toggle,off,calibrate,get state(){return tilt},get axis(){return sensor}}
}

// Controls are independent. A third pointer may hold a leap or boost while
// the first moves and the second steers the camera.
export function controls(surface,active,game,act,wake){
  const fingers=new Map(),keys=new Set(),pulses=new Set()
  let stick=null,look=null,width=0,height=0
  const motion=steeringSensor(window,act),{toggle,off,calibrate}=motion
  const names={Space:'leap',KeyJ:'strike',KeyF:'strike',ShiftLeft:'boost',ShiftRight:'boost'}
  const cmds={Escape:'pause',KeyP:'pause',KeyM:'map',KeyB:'pack',KeyE:'use',Enter:'use',KeyQ:'focus',KeyH:'heal',KeyT:'tilt'}
  function press(id,type,x,y){
    if(!active())return
    if(type==='stick'){
      if(stick)return
      fingers.set(id,type);stick={id,x,y,dx:0,dy:0,r:clamp(minDim()*.103,34,60)}
    }else if(type==='look'){
      if(look)return
      fingers.set(id,type);look={id,x,y}
    }else{
      fingers.set(id,type);pulses.add(type)
    }
  }
  function minDim(){return Math.min(width,height)}
  function move(id,x,y){
    if(!active())return
    if(id===stick?.id){
      const a=x-stick.x,b=y-stick.y,k=Math.max(1,hypot(a,b)/stick.r)
      stick.dx=a/k;stick.dy=b/k
    }
    if(id===look?.id){
      const g=game()
      g.yaw-=(x-look.x)*4/minDim();g.pitch=clamp(g.pitch+(y-look.y)*2.6/minDim(),-.31,.57)
      g.face=null;look.x=x;look.y=y
    }
  }
  function release(id){
    fingers.delete(id)
    if(id===stick?.id)stick=null
    if(id===look?.id)look=null
  }
  function clear(){
    fingers.clear();pulses.clear();keys.clear();stick=look=null;calibrate()
  }
  function listen(el,kind){
    el.addEventListener('pointerdown',e=>{
      if(!active()||e.button!==0)return
      wake();e.preventDefault();el.setPointerCapture(e.pointerId)
      press(e.pointerId,kind||(e.clientX<width*.56?'stick':'look'),e.clientX,e.clientY)
    })
    el.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
    for(const event of ['pointerup','lostpointercapture','pointercancel'])el.addEventListener(event,e=>release(e.pointerId))
  }
  listen(surface)
  for(const btn of document.querySelectorAll('[data-hold]')){
    listen(btn,btn.dataset.hold)
    btn.addEventListener('click',e=>{if(!e.detail&&active())pulses.add(btn.dataset.hold)})
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!active())return
    if(e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
    if(cmds[e.code]||names[e.code]||['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyZ','KeyX'].includes(e.code)){
      e.preventDefault()
      if(e.repeat)return
      wake();keys.add(e.code)
      if(cmds[e.code])act(cmds[e.code])
      if(names[e.code])pulses.add(names[e.code])
    }
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  const down=(a,b)=>keys.has(a)||keys.has(b)
  function read(){
    let x=Number(down('KeyD','ArrowRight'))-Number(down('KeyA','ArrowLeft'))
    let z=Number(down('KeyW','ArrowUp'))-Number(down('KeyS','ArrowDown'))
    if(stick){
      x=stick.dx/stick.r;z=-stick.dy/stick.r
      if(hypot(x,z)<.1)x=z=0
    }
    if(motion.state==='on'&&abs(x)<.11)x=motion.axis
    const input={x,z,look:Number(keys.has('KeyX'))-Number(keys.has('KeyZ'))}
    for(const id of fingers.values())if(id!=='stick'&&id!=='look')input[id]=true
    for(const k of keys)if(names[k])input[names[k]]=true
    for(const k of pulses)input[k]=true
    pulses.clear()
    return input
  }
  return {press,move,release,read,clear,toggle,off,calibrate,get tilt(){return motion.state},get stick(){return stick},
    resize(w,h){width=w;height=h;clear()}}
}
