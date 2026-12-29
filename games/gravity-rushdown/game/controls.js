import {clamp} from './trails.js'

export function controls(pad,active,act,save){
  let stick=null,tilt=0,angle=0,base=null,sensor='off',pending=0,flip=false
  let lastSample=-Infinity,orientation=0
  const held=new Map(),fingers=new Map(),commands=new Map(),keys=new Set()
  const buttons=[...pad.querySelectorAll('[data-pad]')]
  function update(){
    for(const b of buttons)b.classList.toggle('held',[...held.values()].includes(b.dataset.pad))
  }
  function clear(){
    held.clear();fingers.clear();commands.clear();keys.clear();stick=null;flip=false;update()
  }
  function release(id){
    held.delete(id)
    fingers.delete(id)
    if(stick?.id===id){
      const others=Array.from(fingers.values())
      stick=others.find(p=>p.k==='turn')||others[0]||null
      // A thumb may have moved while the other steered. Hand off from
      // its latest position without restoring an obsolete steering angle.
      if(stick){stick.x=stick.u;stick.y=stick.v}
    }
    update()
  }
  function press(id,k,x,y){
    if(!active())return
    if(k==='flip')flip=true
    held.set(id,k)
    if(k!=='flip'){
      const p={id,x,y,u:x,v:y,k}
      fingers.set(id,p)
      if(!stick||k==='turn'&&stick.k!=='turn')stick=p
    }
    update()
  }
  function move(id,x,y){
    const p=fingers.get(id)
    if(p){p.u=x;p.v=y}
  }
  pad.addEventListener('pointerdown',e=>{
    if(e.button!==0||!active())return
    const command=e.target.closest('[data-go]')
    if(command&&e.pointerType!=='touch')return
    e.preventDefault()
    pad.setPointerCapture(e.pointerId)
    // Browsers may suppress the compatibility click after a steering
    // drag, or when the other thumb is still held. The deck owns touch
    // capture so a subsequent click cannot also activate the button.
    if(command){commands.set(e.pointerId,command);return}
    const rail=e.target.closest('#steer')?.getBoundingClientRect()
    press(e.pointerId,e.target.closest('[data-pad]')?.dataset.pad||'turn',rail?rail.left+rail.width*.5:e.clientX,e.clientY)
    if(rail)move(e.pointerId,e.clientX,e.clientY)
  })
  pad.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
  for(const k of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(k,e=>{
    const command=commands.get(e.pointerId)
    if(command){
      commands.delete(e.pointerId)
      const r=command.getBoundingClientRect()
      if(k==='pointerup'&&active()&&e.clientX>=r.left-5&&e.clientX<=r.right+5&&
        e.clientY>=r.top-5&&e.clientY<=r.bottom+5)act(command.dataset.go)
      return
    }
    const cancel=k!=='pointerup'&&held.get(e.pointerId)==='pump'
    release(e.pointerId)
    if(cancel&&![...held.values()].includes('pump')&&!keys.has('Space')&&!keys.has('KeyC'))act('unload')
  })
  pad.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keydown',e=>{
    if(!active()||e.ctrlKey||e.altKey||e.metaKey)return
    const code=e.code
    if(['Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter'].includes(code))e.preventDefault()
    if(e.repeat)return
    if(code==='KeyF'||code==='KeyX')flip=true
    else if(code==='KeyP'||code==='Escape'){e.preventDefault();act('pause')}
    else if(code==='KeyT')act('tilt')
    else if(code==='KeyR')act('recover')
    else keys.add(code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  function sample(e){
    const a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
    if(e.beta==null||e.gamma==null)return
    angle=e.gamma*Math.cos(a)+e.beta*Math.sin(a)
    if(!Number.isFinite(angle))return
    const now=performance.now()
    if(base===null||a!==orientation)base=angle
    orientation=a
    lastSample=now
    if(sensor==='waiting'){act('sensor-on');sensor='on'}
    const d=(angle-base+540)%360-180
    tilt=Math.sign(d)*clamp((Math.abs(d)-1.25)/(Number(save.range)-1.25))
  }
  function stop(){
    pending++;sensor='off';tilt=0;base=null
    window.removeEventListener('deviceorientation',sample)
  }
  async function toggle(){
    if(sensor!=='off'){stop();act('sensor-off');return}
    const n=++pending
    try{
      const Motion=window.DeviceOrientationEvent
      if(!Motion||Motion.requestPermission&&await Motion.requestPermission()!=='granted')throw Error()
      if(pending!==n)return
      sensor='waiting'
      window.addEventListener('deviceorientation',sample)
      setTimeout(()=>{
        if(pending===n&&sensor==='waiting'){stop();act('sensor-fail')}
      },2200)
    }catch{
      if(pending!==n)return
      stop();act('sensor-fail')
    }
  }
  function read(){
    // A stationary phone may send a single orientation sample and then
    // stay silent. Expire the command, keeping the calibrated reference.
    if(sensor==='on'&&performance.now()-lastSample>1200)tilt=0
    const has=(a,b)=>Number(keys.has(a)||keys.has(b))
    const radius=clamp(Math.min(innerWidth,innerHeight)*.138,41,73)
    const axis=x=>Math.sign(x)*clamp((Math.abs(x)-5)/radius)
    const dx=stick?axis(stick.u-stick.x):0,dy=stick?axis(stick.v-stick.y):0
    const button=name=>{for(const k of held.values())if(name===k)return true;return false}
    const value={turn:has('ArrowRight','KeyD')-has('ArrowLeft','KeyA')||
      (stick&&(stick.k==='turn'||dx)?dx:tilt),
      pitch:has('ArrowDown','KeyS')-has('ArrowUp','KeyW')||dy,
      pump:!!has('Space','KeyC')||button('pump'),brake:!!has('ShiftLeft','KeyB')||keys.has('ShiftRight')||button('brake'),flip}
    flip=false
    return value
  }
  return {read,clear,press,move,release,toggle,stop,center(){base=null;tilt=0},
    get sensor(){return sensor},get stick(){return stick}}
}
