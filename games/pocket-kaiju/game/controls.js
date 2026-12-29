import {clamp} from './world.js'
// Chromium can omit a compatibility click after the last finger of a
// multi-touch drag lifts. A short tap released over the original button
// is already a complete gesture. Cancel its mouse synthesis and route it
// once through the normal click handler. Scrolls and cancels stay native.
export function menuTouches(root){
  let tap
  root.addEventListener('touchstart',e=>{
    const el=e.target.closest?.('button[data-act],button[data-skyloop-action="primary"]')
    const t=e.changedTouches[0]
    tap=el&&!el.disabled&&e.touches.length===1?{el,id:t.identifier,x:t.clientX,y:t.clientY}:null
  },{passive:true})
  function contains(t){
    return tap&&t?.identifier===tap.id&&Math.hypot(t.clientX-tap.x,t.clientY-tap.y)<=12
  }
  root.addEventListener('touchmove',e=>{
    if(!contains(e.changedTouches[0])||e.touches.length!==1)tap=null
  },{passive:true})
  root.addEventListener('touchcancel',()=>{tap=null},{passive:true})
  root.addEventListener('touchend',e=>{
    const t=e.changedTouches[0]
    const el=contains(t)&&tap.el
    tap=null
    if(!el||!e.cancelable||e.defaultPrevented||e.touches.length||!el.isConnected||el.disabled)return
    if(!el.contains(document.elementFromPoint(t.clientX,t.clientY)))return
    e.preventDefault()
    el.click()
  },{passive:false})
}
export function controls(hud,active,action,wake,photo,rotate){
  const pointers=new Map(),keys=new Set(),taps=new Set(),photoTouches=new Map()
  let stick=null,aim=null,pan=null,shot=null
  function clear(){
    for(const el of pointers.values())el.classList.remove('down')
    stick=aim=pan=shot=null;keys.clear();pointers.clear();taps.clear();photoTouches.clear()
  }
  function press(id,x,z){
    if(stick&&pointers.get(stick.id)?.id==='stomp')stick=null
    if(stick||!active())return false
    stick={id,x,z,dx:0,dz:0}
    return true
  }
  function move(id,x,z){
    if(stick?.id===id){
      const r=radius()
      let dx=x-stick.x,dz=z-stick.z
      const n=Math.hypot(dx,dz)
      if(n>r*1.55){
        stick.x=x-dx*r*1.55/n;stick.z=z-dz*r*1.55/n
        dx=x-stick.x;dz=z-stick.z
      }
      const a=clamp((n-4)/(r-4))/Math.max(.001,Math.hypot(dx,dz))
      stick.dx=dx*a;stick.dz=dz*a
    }
    if(aim?.id===id){
      const dx=x-aim.x,dz=z-aim.z
      aim.yaw=Math.hypot(dx,dz)>14?Math.atan2(dx,dz):null
    }
    if(photoTouches.size===2&&photoTouches.has(id)){
      const pair=[...photoTouches.values()]
      const d=()=>Math.hypot(pair[0].x-pair[1].x,pair[0].z-pair[1].z)
      const before=d()
      Object.assign(photoTouches.get(id),{x,z})
      rotate(0,0,before-d())
    }else if(pan?.id===id){
      rotate(x-pan.x,z-pan.z);pan.x=x;pan.z=z
    }
  }
  function release(id,cancel=false){
    if(stick?.id===id)stick=null
    if(aim?.id===id){
      if(!cancel)shot={yaw:aim.yaw}
      aim=null
    }
    if(photoTouches.delete(id))pan=photoTouches.values().next().value||null
    const el=pointers.get(id)
    if(el){
      pointers.delete(id)
      if(![...pointers.values()].includes(el))el.classList.remove('down')
    }
  }
  function radius(){return clamp(Math.min(innerWidth,innerHeight)*.119,36,58)}
  hud.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    if(photo()){
      if(photoTouches.size>=2)return
      pan={id:e.pointerId,x:e.clientX,z:e.clientY}
      photoTouches.set(e.pointerId,pan);action('reveal')
    }else if(!press(e.pointerId,e.clientX,e.clientY))return
    wake();e.preventDefault();hud.setPointerCapture(e.pointerId)
  })
  for(const el of document.querySelectorAll('#buttons button')){
    el.addEventListener('pointerdown',e=>{
      if(!active()||e.button!==0||el.id==='fling'&&aim)return
      e.preventDefault();wake()
      pointers.set(e.pointerId,el)
      el.setPointerCapture(e.pointerId)
      el.classList.add('down')
      if(el.id==='stomp'&&!stick)press(e.pointerId,e.clientX,e.clientY)
      if(el.id==='fling')aim={id:e.pointerId,x:e.clientX,z:e.clientY,yaw:null}
      else taps.add(el.id)
    })
    el.addEventListener('click',e=>{
      if(!e.detail&&active())taps.add(el.id)
    })
  }
  window.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
  window.addEventListener('pointerup',e=>release(e.pointerId))
  for(const name of ['lostpointercapture','pointercancel'])window.addEventListener(name,e=>release(e.pointerId,true))
  const aliases={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'stomp',KeyX:'fling',ShiftLeft:'fling',KeyE:'power'}
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Escape'||e.code==='KeyP'){
      // One key, one transition. Let the shared Settings dialog handle
      // its own cancel event, but suppress native cancellation on ours.
      if(e.code==='Escape'&&(active()||photo()||document.getElementById('panel')?.open))e.preventDefault()
      if(!e.repeat)action('escape')
      return
    }
    if(!active()){
      if(e.code==='Enter'&&e.target.tagName!=='BUTTON')action('enter')
      return
    }
    if(e.code==='KeyM'){if(!e.repeat)action('map');return}
    const k=aliases[e.code]
    if(!k)return
    e.preventDefault()
    if(e.repeat)return
    wake()
    // An aimed throw or dodge is a single decision per press. Only the
    // attacks that also repeat on touch may repeat on the keyboard.
    if(k!=='fling')keys.add(k)
    taps.add(k)
  })
  window.addEventListener('keyup',e=>keys.delete(aliases[e.code]))
  function held(key){
    if(keys.has(key)||taps.has(key))return true
    for(const el of pointers.values())if(el.id===key&&key!=='fling')return true
    return false
  }
  function read(actor){
    const x=+held('right')-held('left'),z=+held('down')-held('up')
    const input={x:stick?.dx||x,z:stick?.dz||z,stomp:held('stomp'),power:held('power'),fling:!!shot||held('fling'),aim:shot?.yaw}
    // Give both kinds of input a short grace period before cooldown
    // ends. A release with a direction retains that aim for the throw.
    const pending=seconds=>seconds>0&&seconds<=.12
    shot=input.fling&&pending(actor?.fling)?{yaw:input.aim}:null
    const jump=taps.has('stomp')&&pending(actor?.stomp)
    const cast=taps.has('power')&&pending(actor?.cool)
    taps.clear()
    if(jump)taps.add('stomp')
    if(cast)taps.add('power')
    return input
  }
  return {press,move,release,read,clear,radius,get stick(){return stick},get aim(){return aim}}
}
