import {keys as padKey} from '../../shared/gamepad.js'
import {clamp,hypot,abs} from './gl.js'
// Each physical contact owns exactly one role until it ends or is cancelled.
export class Controls{
 constructor(game,root){
  this.game=game;this.root=root;this.down=new Map;this.keys=new Set;this.clear()
  const on=(el,name,fn)=>el.addEventListener(name,fn,{passive:false})
  on(root,'contextmenu',e=>{if(this.active())e.preventDefault()})
  on(root,'pointerdown',e=>{
   const el=e.target.closest('[data-control]')
   if(!el||!this.active())return
   const role=e.button===2?'pass':e.button===1?'dash':el.dataset.control
   e.preventDefault()
   if(this.down.has(role))return
   try{el.setPointerCapture(e.pointerId)}catch{}
   this.begin(role,e.pointerId,e.clientX,e.clientY)
  })
  on(root,'pointermove',e=>{
   const key=this.which(e.pointerId)
   if(key)this.drag(key,e.clientX,e.clientY)
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(root,type,e=>{
   const role=this.which(e.pointerId)
   if(role)this.finish(role,type!=='pointerup')
  })
  on(window,'keydown',e=>{
   if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return
   if(['Escape','KeyP'].includes(e.code)){e.preventDefault();if(!e.repeat)game.back();return}
   if(!this.active()){
    if(game.mode==='replay'&&['Space','Enter'].includes(e.code)){e.preventDefault();game.skip()}
    return
   }
   if(e.target.closest?.('button')&&!e.target.dataset.control&&['Space','Enter'].includes(e.code))return
   const role=this.keyRole(e.code)
   if(!role&&!/^Key[AWSDQECV]$|^Arrow/.test(e.code))return
   e.preventDefault()
   if(e.repeat)return
   this.keys.add(e.code)
   if(role)this.begin(role,e.code,0,0)
   else this.game.go()
  })
  on(window,'keyup',e=>{
   this.keys.delete(e.code)
   const role=this.which(e.code)
   if(role){e.preventDefault();this.finish(role)}
  })
 }
 active(){return this.game.mode==='ready'||this.game.mode==='live'}
 keyRole(k){
  if(['KeyJ','Space'].includes(k))return 'shoot'
  if(['KeyK','KeyX'].includes(k))return 'pass'
  if(['KeyL','ShiftLeft','ShiftRight'].includes(k))return 'dash'
 }
 which(id){for(const [k,p] of this.down)if(p.id===id)return k}
 clear(){
  this.down.clear();this.keys.clear();this.queue={};this.stick=null;this.x=0;this.z=0
  this.root.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'))
  const base=this.root.querySelector('#base')
  if(base)base.style.cssText=''
  const stick=this.root.querySelector('#stick')
  if(stick)stick.style.transform=''
 }
 begin(role,id,x,y){
  if(this.down.has(role))return
  this.game.go()
  const m=this.game.m,owner=m.ball.owner===m.active
  const p={id,x,y,dx:0,dy:0,owner,start:m.t,slot:m.active}
  this.down.set(role,p)
  this.root.querySelector('[data-control="'+role+'"]')?.classList.add('pressed')
  if(role==='move'){
   const base=this.root.querySelector('#base')
   base.style.left=x+'px';base.style.top=y+'px';base.style.bottom='auto';base.style.transform='translate(-50%,-50%)'
  }else if(role==='dash')this.queue.dash=true
  else if(role==='shoot'&&!owner)this.queue.tackle=true
  else if(role==='pass'&&!owner)this.queue.pass=true
 }
 drag(role,x,y){
  const p=this.down.get(role)
  if(!p)return
  p.dx=x-p.x;p.dy=y-p.y
  if(role==='move'){
   const lim=clamp(innerHeight*.058,29,45),r=hypot(p.dx,p.dy)
   const k=r<4?0:1/Math.max(r,lim)
   this.x=p.dx*k;this.z=p.dy*k
   this.root.querySelector('#stick').style.transform='translate('+this.x*lim+'px,'+this.z*lim+'px)'
  }
 }
 unplug(){
  this.stick=null
  for(const [role,p] of this.down)if(p.id==='pad')this.finish(role,true)
 }
 controller(p){
  this.stick=p
  if(p.x||p.y)this.game.go()
  for(const [role,mask] of [['shoot',padKey.rt|padKey.west],['pass',padKey.south|padKey.lb],['dash',padKey.east|padKey.rb]]){
   if(p.hit(mask))this.begin(role,'pad',innerWidth/2,innerHeight/2)
   const hold=this.down.get(role)
   if(hold?.id!=='pad')continue
   // A spring-loaded aim stick may centre just before the trigger lifts.
   // Retain the last deliberate aim for that touch, including the final frame.
   if(p.rx||p.ry){
    hold.padAim={aim:p.rx*1.52,curl:-p.ry}
    hold.padLead={lead:p.rx,chip:p.ry<-.35}
   }
   if(!p.down(mask))this.finish(role)
  }
 }
 aim(p){
  if(p.padAim)return p.padAim
  const k=this.keys
  const side=Number(k.has('KeyE'))-Number(k.has('KeyQ'))
  let aim=side?side*1.345:abs(p.dx)>5?clamp(p.dx/Math.min(60,Math.max(16,(p.dx>0?innerWidth-p.x:p.x)*.59)),-1.54,1.54):undefined
  let curl=clamp(Number(k.has('KeyV'))-Number(k.has('KeyC'))-p.dy/Math.min(74,Math.max(24,(p.dy>0?innerHeight-p.y:p.y)*.86)),-1,1)
  return {aim,curl}
 }
 passAim(p){
  if(p.padLead)return {lead:p.padLead.lead,chip:p.padLead.chip||this.game.m.t-p.start>.215}
  return {chip:p.dy<-19||this.game.m.t-p.start>.215,lead:clamp(p.dx/Math.min(60,Math.max(16,(p.dx>0?innerWidth-p.x:p.x)*.59)),-1,1)}
 }
 finish(role,cancel=false){
  const p=this.down.get(role);if(!p)return
  const m=this.game.m
  this.down.delete(role)
  this.root.querySelector('[data-control="'+role+'"]')?.classList.remove('pressed')
  if(role==='move'){
   this.x=this.z=0
   const base=this.root.querySelector('#base')
   if(base)base.style.cssText=''
   const stick=this.root.querySelector('#stick')
   if(stick)stick.style.transform=''
  }else if(!cancel&&p.owner&&m&&m.active===p.slot&&m.ball.owner===p.slot){
   if(role==='shoot')Object.assign(this.queue,{shoot:true,...this.aim(p)})
   if(role==='pass')Object.assign(this.queue,{pass:true,...this.passAim(p)})
  }
 }
 read(consume=true){
  const k=this.keys
  const x=this.stick?.x||this.x||Number(k.has('KeyD')||k.has('ArrowRight'))-Number(k.has('KeyA')||k.has('ArrowLeft'))
  const z=this.stick?.y||this.z||Number(k.has('KeyS')||k.has('ArrowDown'))-Number(k.has('KeyW')||k.has('ArrowUp'))
  const p=this.down.get('shoot')
  const v={x,z,...this.queue}
  if(p?.owner&&this.game.m.active===p.slot)Object.assign(v,{hold:true,...this.aim(p)})
  if(consume)this.queue={}
  return v
 }
}
