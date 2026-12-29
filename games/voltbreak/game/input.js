import {clamp} from './ride.js'
export function controls({active,pause,retry,menu,unlock,left,onKeyboard}){
 const $=s=>document.querySelector(s)
 const keys=new Set(),points=new Map()
 const stick=$('#stick'),pad=stick.firstElementChild,hook=$('#hook'),wing=$('#wing')
 let jump=false,trick=false,mouse=0,gamepadTrick=false
 function clear(){
    points.clear();keys.clear();jump=trick=gamepadTrick=false;mouse=0
    pad.style.transform='';wing.classList.remove('held');hook.classList.remove('held')
 }
 const mapped=['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','Space','KeyJ','KeyK','KeyE','KeyQ','KeyX','ShiftLeft','ShiftRight']
 document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(!active()){
       if(!e.repeat&&['Escape','KeyP','KeyR'].includes(e.code))menu(e.code)
       return
    }
    if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)pause();return}
    if(e.code==='KeyR'){if(!e.repeat)retry();return}
    if(!mapped.includes(e.code))return
    e.preventDefault()
    if(e.repeat)return
    onKeyboard();if(e.code!=='Space')mouse=0;keys.add(e.code)
    if(['KeyJ','Space'].includes(e.code))jump=true
    if(e.code==='KeyQ'||e.code==='KeyX')trick=true
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 document.addEventListener('contextmenu',e=>{if(active())e.preventDefault()})
 const pos=(e,rect)=>[e.clientX-rect.x-rect.width*.5,e.clientY-rect.y-rect.height*.5]
 const change=(e,a)=>{
   const dx=e.clientX-a.x0,dy=e.clientY-a.y0
   if(a.action==='stick'){
      const radius=stick.offsetWidth*.41
      a.x=clamp(dx/radius,-1,1);a.y=clamp(-dy/radius,-1,1)
   }else if(a.action==='wing'&&dy< -33&&!a.slid){
      trick=true;a.slid=true
   }else if(a.action==='hook'&&e.pointerType!=='mouse'){
      const [x,y]=pos(e,wing.getBoundingClientRect())
      if(Math.hypot(x,y)<wing.offsetWidth*.57){a.action='wing';a.x0=e.clientX;a.y0=e.clientY}
   }
 }
 document.addEventListener('pointerdown',e=>{
    if(!active()||e.target.closest('#pause'))return
    e.preventDefault()
    unlock()
    const action=e.target.closest('#hook')?'hook':e.target.closest('#wing')?'wing':
       e.pointerType==='mouse'?(e.button===2?'hook':'wing'):
       ((e.clientX<innerWidth*.5)!==left()?'stick':e.clientY<innerHeight*.62?'hook':'wing')
    const a={action,x0:e.clientX,y0:e.clientY,x:0,y:0}
    if(action==='stick'&&e.target.closest('#stick')){
       const [x,y]=pos(e,stick.getBoundingClientRect())
       a.x0-=x;a.y0-=y
    }
    if(action==='wing')jump=true
    points.set(e.pointerId,a)
    try{e.target.setPointerCapture(e.pointerId)}catch{}
    change(e,a)
 },{passive:false})
 document.addEventListener('pointermove',e=>{
    if(!active())return
    const a=points.get(e.pointerId)
    if(a)change(e,a)
    if(e.pointerType==='mouse'&&!e.target.closest('#touch,#pause'))mouse=clamp((e.clientX/innerWidth-.5)*3,-1,1)
 })
 const lift=e=>points.delete(e.pointerId)
 for(const name of ['pointerup','lostpointercapture'])document.addEventListener(name,lift)
 document.addEventListener('pointercancel',e=>{if(points.has(e.pointerId)){clear();if(active())pause()}})
 function read(){
   const key=(...codes)=>codes.some(c=>keys.has(c))?1:0
   let x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),y=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
   let w=!!key('Space','KeyJ'),c=!!key('KeyK','KeyE','ShiftLeft','ShiftRight')
   if(!x)x=mouse
   for(let a of points.values()){
     if(a.action==='stick'){x=a.x;y=a.y}
     if(a.action==='wing')w=true
     if(a.action==='hook')c=true
   }
   const result={x,y,wing:w,hook:c,jump,trick}
   jump=trick=false
   return result
 }
 function show(cmd){
   if(!cmd)return
   pad.style.transform='translate('+(cmd.x*55)+'%,'+(-cmd.y*55)+'%)'
   hook.classList.toggle('held',cmd.hook);wing.classList.toggle('held',cmd.wing)
 }
 return {clear,read,show}
}
