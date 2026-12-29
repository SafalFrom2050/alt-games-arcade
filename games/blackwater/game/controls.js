import {clamp} from './sea.js'
import {bindHold} from './skyloop-mobile.js'

// Resolve gravity along the screen's horizontal axis, including combined
// pitch and roll. Both landscape rotations agree with a rightward drag.
export function bankAngle(beta,gamma,rotation){
  const unit=Math.PI/180,b=beta*unit,g=gamma*unit,a=rotation*unit
  const x=Math.cos(b)*Math.sin(g),y=Math.sin(b)
  return Math.asin(clamp(x*Math.cos(a)+y*Math.sin(a),-1,1))/unit
}
export function tiltControl(host,say){
  let enabled=false,waiting=false,reset=true,zero=0,turn=0,timeout,lastAngle=0,rotation=null
  const screenAngle=()=>host.screen?.orientation?.angle??host.orientation??0
  function center(){
    turn=0;reset=!enabled||rotation!==screenAngle()
    if(!reset)zero=lastAngle
  }
  function stop(){
    host.removeEventListener('deviceorientation',sample)
    enabled=waiting=false;rotation=null;turn=0;clearTimeout(timeout)
  }
  function sample(e){
    if(!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return
    const a=screenAngle()
    const angle=bankAngle(e.beta,e.gamma,a)
    lastAngle=angle
    if(reset||rotation!==a){
      rotation=a
      zero=angle;reset=false;enabled=true;waiting=false;turn=0;clearTimeout(timeout)
      say('Helm calibrated  ·  Tilt to turn')
    }
    const d=angle-zero
    // Some phones emit only on change. The helm's fixed-step damping
    // smooths this command and a single neutral sample must release it.
    turn=Math.sign(d)*clamp((Math.abs(d)-2)/21)
  }
  async function start(){
    stop();waiting=true;reset=true
    try{
      const sensor=host.DeviceOrientationEvent
      if(!sensor||sensor.requestPermission&&await sensor.requestPermission()!=='granted')throw Error()
      if(!waiting)return
      host.addEventListener('deviceorientation',sample)
      timeout=setTimeout(()=>{if(waiting){stop();say('No sensor signal  ·  Drag to steer')}},2600)
    }catch{stop();say('Tilt unavailable  ·  Drag to steer')}
  }
  return {start,stop,get on(){return enabled||waiting},get turn(){return turn},center}
}

export function controls({hud,helm,fire,active,command,wake,say}){
  const tilt=tiltControl(window,say)
  const keys=new Set()
  let stick=null,trigger=false,latch=false,trim,level=0
  function clear(){
    keys.clear();trigger=latch=false;trim=undefined;stick=null;level=0
    fire.classList.remove('held')
  }
  function down(id,x,y,owner){
    if(stick)return
    const reach=clamp(Math.min(innerWidth,innerHeight)*.153,42,74)
    stick={id,x,y,turn:0,reach,axis:owner===helm?'steer':''}
    if(owner===helm){
      const b=helm.getBoundingClientRect()
      stick.x=b.x+b.width*.5;stick.reach=b.width*.34
      move(id,x,y)
    }
  }
  function move(id,x,y){
    if(stick?.id!==id)return
    const dx=x-stick.x,dy=stick.y-y
    stick.turn=Math.sign(dx)*clamp((Math.abs(dx)-4)/(stick.reach-4))**1.2
    // The fixed wheel can never change trim. On the sea, a committed
    // turn locks out vertical drift. A deliberate swipe may still steer.
    if(!stick.axis){
      if(Math.abs(dx)>22&&Math.abs(dx)>.78*Math.abs(dy))stick.axis='steer'
      else if(Math.abs(dy)>40&&Math.abs(dy)>Math.abs(dx)*1.33){
        trim=dy>0?2:0;stick.axis='trim'
      }
    }
  }
  function up(id){if(stick?.id===id)stick=null}
  for(const el of [hud,helm]){
    el.addEventListener('pointerdown',e=>{
      if(!active()||e.button!==0)return
      wake();e.preventDefault();el.setPointerCapture(e.pointerId)
      down(e.pointerId,e.clientX,e.clientY,el)
    })
    el.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
    for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,e=>up(e.pointerId))
  }
  bindHold(fire,on=>{
    if(!active())return
    if(on){wake();latch=true}
    trigger=on;fire.classList.toggle('held',on)
  })
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    const key=e.key.toLowerCase()
    if(!active())return
    if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','p','escape','m','t','e','r','enter','q','1','2','3','shift'].includes(key))return
    e.preventDefault()
    if(e.repeat)return
    wake();keys.add(key)
    if(key===' ')latch=true
    if(key==='w'||key==='arrowup'||key==='3')trim=2
    if(key==='s'||key==='arrowdown'||key==='1')trim=0
    if(key==='2')trim=1
    const a={shift:'boost',p:'pause',escape:'pause',m:'map',e:'interact',enter:'interact',q:'pilot',r:'repair',t:'tilt'}[key]
    if(a)command(a)
  })
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  function read(){
    const left=keys.has('a')||keys.has('arrowleft'),right=keys.has('d')||keys.has('arrowright')
    level=stick?stick.turn:left||right?Number(right)-Number(left):tilt.turn
    const sample={turn:level,trim,fire:trigger||latch||keys.has(' ')}
    trim=undefined;latch=false
    return sample
  }
  return {read,down,move,up,clear,tilt,get level(){return level}}
}
