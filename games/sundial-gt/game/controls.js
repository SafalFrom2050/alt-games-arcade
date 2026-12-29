import {clamp, mix} from './island.js'
import {motion, steeringPad} from './steering.js'

// Thumb travel is measured from the contact point, including on a pedal.
// A second thumb on the left takes immediate steering priority. Neither thumb
// has to lift for the other to switch between brake, throttle and slide.
export function controls({surface,pedals,active,wake,command,feedback}) {
  const wheel=motion(feedback)
  const held=new Map(), keys=new Set()
  const pedalList=[...pedals.querySelectorAll('[data-pedal]')]
  const input={gas:0,turn:0,lock:false}
  let stick=null, gamepad=null, latch=0, keyTurn=0, keyTarget=0, releaseDelay=0
  let pedalHeld={}, width=0, height=0
  // Measure from the same origin for the whole gesture. Base travel on the
  // short edge so rotating a phone doesn't double the reach of one thumb.
  const axis=(v,limit)=>Math.abs(v)<=4?0:Math.sign(v)*clamp((Math.abs(v)-4)/(limit-4))**1.28
  function reach(x,pedal){
    const short=Math.min(width,height)
    const ideal=pedal?clamp(short*.13,42,54):clamp(short*.16,54,72)
    // A normal contact on Gas gets equal left and right steering. Leave a
    // minimum useful range on the long side when pressed right at an edge.
    return Math.min(ideal,Math.max(pedal?34:46,Math.min(x,width-x)-4))
  }

  let pad
  function size(w,h,safe) {width=w; height=h;pad=steeringPad(w,h,safe)}
  function highlight() {
    for(const button of pedalList) {
      const name=button.dataset.pedal
      const down=!!(pedalHeld[name]||gamepad?.[name])
      if(button.classList.contains('down')!==down)button.classList.toggle('down',down)
    }
  }
  // Sample the device once per visual frame. All the fixed physics steps
  // in that frame use the same trigger and stick positions.
  function padReading(next){
    if(next?.slide&&!gamepad?.slide)latch=.22
    const changed=['slide','gas','brake'].some(k=>!!next?.[k]!==!!gamepad?.[k])
    gamepad=next
    if(changed)highlight()
  }
  function refresh() {
    let left=keys.has('a')||keys.has('arrowleft'), right=keys.has('d')||keys.has('arrowright')
    keyTarget=Number(right)-Number(left)
    pedalHeld={
      gas:keys.has('w')||keys.has('arrowup')||keys.has('gas')?1:0,
      brake:keys.has('s')||keys.has('arrowdown')||keys.has('brake')?1:0,
      slide:keys.has(' ')||keys.has('shift')||keys.has('slide')
    }
    for(const p of held.values()) {
      if(p.role==='slide'||p.role==='extra')pedalHeld.slide=true
      else if(p.role!=='stick')pedalHeld[p.role]=Math.max(pedalHeld[p.role],p.pressure)
    }
    highlight()
  }
  function clear() {
    const touches=Array.from(held)
    held.clear()
    keys.clear()
    stick=null
    gamepad=null
    latch=keyTurn=keyTarget=releaseDelay=0
    input.gas=input.turn=0;input.lock=false
    refresh()
    for(const [id,p] of touches)if(p.owner?.hasPointerCapture(id))p.owner.releasePointerCapture(id)
  }
  function press(id,role,x,y,owner) {
    if(held.has(id))return
    if(role==='stick'&&stick)role='extra'
    const p={role,x,y,dx:0,dy:0,turn:0,gas:0,pressure:1,steered:false,owner,span:reach(x,role!=='stick')}
    if(role==='stick') {
      p.onlySteer=!!(pedalHeld.gas||pedalHeld.brake||pedalHeld.slide)
      if(pad&&Math.abs(y-pad.y)<=26&&Math.abs(x-pad.x)<=pad.r+5&&Math.abs(x-pad.x)>pad.r*.38){
        p.x=pad.x
        p.span=Math.max(26,pad.r-11)
        p.turn=axis(x-p.x,p.span)
        p.steered=true
      }
      stick=p
    } else if(role==='extra'||role==='slide') {
      latch=.22
    } else if(stick) {
      stick.onlySteer=true
      stick.gas=0
    }
    held.set(id,p)
    refresh()
  }
  function move(id,x,y) {
    const p=held.get(id)
    if(!p)return
    p.dx=x-p.x; p.dy=p.y-y
    if(p.role!=='stick'&&p.role!=='gas'&&p.role!=='brake')return
    const space=p.dx>0?width-p.x:p.x
    p.turn=axis(p.dx,clamp(space-4,9,p.span))
    if(p.turn)p.steered=true
    if(p.role==='stick'){
      if(!p.onlySteer){
        const zone=p.dy<0?9:6
        const range=clamp(Math.min(width,height)*.15,52,68)
        const room=p.dy<0?height-p.y:p.y
        p.gas=Math.sign(p.dy)*clamp((Math.abs(p.dy)-zone)/(clamp(room-4,24,range)-zone))
      }
    }else{
      // Give the thumb room to sweep an arc. A longer downward pull
      // still eases the pedal for speed control.
      const pressure=clamp(1+Math.min(0,p.dy+18)/62,.18,1)
      if(pressure!==p.pressure){p.pressure=pressure;refresh()}
    }
  }
  function release(id) {
    const p=held.get(id)
    if(!p)return
    held.delete(id)
    if(p===stick) {
      stick=null
      for(const [other,q] of held)if(q.role==='extra')held.delete(other)
    }
    // A short overlap bridges the gap when the right thumb leaves Gas to
    // tap Slide. Braking overrides it instantly.
    if(p.role==='gas')releaseDelay=.1
    refresh()
  }
  function read(h,preview=false) {
    const digital=keyTarget||gamepad?.arrow||0
    keyTurn=mix(keyTurn,digital,clamp(h*(digital*keyTurn<0?24:digital?12:22)))
    if(Math.abs(keyTurn)<.002)keyTurn=0
    let thumb=stick
    if(!thumb)for(const p of held.values())if(p.role==='gas'||p.role==='brake')thumb=p
    // After a deliberate drag, the centre of that gesture stays straight
    // until release, even on a tilted phone.
    if(digital||keyTurn)input.turn=keyTurn
    else if(thumb?.steered)input.turn=thumb.turn
    else if(gamepad)input.turn=gamepad.turn
    else input.turn=preview?0:wheel.read()
    input.lock=!!(latch>0||pedalHeld.slide||gamepad?.slide)
    const brake=Math.max(pedalHeld.brake,gamepad?.brake||0)
    input.gas=brake?-brake:Math.max(pedalHeld.gas,gamepad?.gas||0)||stick?.gas||(releaseDelay>0&&input.lock ? .65 : 0)
    latch=Math.max(0,latch-h)
    releaseDelay=Math.max(0,releaseDelay-h)
    return input
  }
  function pointerDown(e) {
    if(!active()||e.button>0)return
    const button=e.target.closest('[data-pedal]')
    if(!button && e.target!==surface)return
    e.preventDefault()
    wake()
    surface.focus({preventScroll:true})
    const owner=button||surface
    owner.setPointerCapture(e.pointerId)
    press(e.pointerId,button?.dataset.pedal||'stick',e.clientX,e.clientY,owner)
  }
  for(const el of [surface,pedals]){
    // Some Android WebViews generate an extra long-press haptic even
    // after pointerdown was handled. Claim only the driving surfaces.
    el.addEventListener('touchstart',e=>{
      if(active()&&e.cancelable)e.preventDefault()
    },{passive:false})
    el.addEventListener('pointerdown',pointerDown)
    el.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
    el.addEventListener('pointerup',e=>release(e.pointerId))
    el.addEventListener('lostpointercapture',e=>release(e.pointerId))
    el.addEventListener('pointercancel',clear)
    el.addEventListener('contextmenu',e=>e.preventDefault())
  }
  const drivingKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift']
  const accelerator=e=>e.target?.dataset?.pedal&&[' ','Enter'].includes(e.key)?e.target.dataset.pedal:e.key.toLowerCase()
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!active())return
    const k=accelerator(e)
    if(e.target?.tagName==='BUTTON' && [' ','Enter'].includes(e.key)&&!e.target.dataset.pedal)return
    if(drivingKeys.includes(k)||['brake','gas','slide'].includes(k)) {
      e.preventDefault()
      if(!e.repeat){
        wake()
        if(['slide','shift',' '].includes(k))latch=.22
        keys.add(k)
        refresh()
      }
    }else if(!e.repeat) {
      const id=({e:'events',b:'workshop',v:'conditions',p:'pause',escape:'pause',r:'recover',m:'map',t:'tilt','?':'help',h:'help',c:'sun',g:'cable',enter:'interact'})[k]
      if(id){ e.preventDefault(); command(id) }
    }
  })
  window.addEventListener('keyup',e=>{
    if(keys.delete(accelerator(e)))refresh()
    if(e.key===' '||e.key==='Enter'){
      for(const k of ['gas','brake','slide'])keys.delete(k)
      refresh()
    }
  })
  refresh()
  return {wheel,read,size,clear,press,move,release,pad:padReading,input,get stick(){return stick}}
}
