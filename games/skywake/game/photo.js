import {sin,cos,PI,min,max,hypot,atan2,abs,angle,clamp} from './mesh.js'
import {whale} from './atlas.js'
import {camera,orbitView} from './daylight.js'

// Photography leaves the simulation and chase camera untouched. A first
// frame matches the paused view, including its dynamic field of view.
export function pose(g,ratio,{spin,tilt,zoom}){
 const cam=camera(g,ratio)
 if(spin===0&&tilt===0){
   return {...cam,lx:cam.lx*zoom,ly:cam.ly*zoom,photo:true}
 }
 const w=g.orbit?whale(g.time):null
 const p=w?[w.x,w.y+19,w.z]:[g.x,g.y,g.z]
 const dx=p[0]-cam.eye[0],dy=cam.eye[1]-p[1],dz=p[2]-cam.eye[2]
 const length=hypot(dx,dy,dz)
 const turn=clamp(hypot(spin,tilt)*(w?6.28:2.68))
 const yaw=atan2(dx,dz)+spin,high=atan2(dy,hypot(dx,dz))
 const radius=length+(w?104:2.3)*turn
 if(w){
   p[1]-=16*turn
   p[0]-=9.8*sin(w.yaw)*turn
   p[2]-=9.8*cos(w.yaw)*turn
   // The flukes extend well beyond the village at the end of a beat.
   zoom*=1-turn*max(0,1-.949/cam.lx)
 }
 // Clamp the elevation instead of the eye coordinate. Truncating only
 // its height would collapse the orbit into the wings near the river.
 const lower=Math.asin(clamp((.87-p[1])/radius,-1,1))
 const elevation=clamp(high+tilt,max(lower,w?-.6:-1.27),1.41)
 const eye=[p[0]-sin(yaw)*cos(elevation)*radius,p[1]+sin(elevation)*radius,p[2]-cos(yaw)*cos(elevation)*radius]
 const pitch=atan2(cam.front[1],hypot(cam.front[0],cam.front[2]))
 const rise=(pitch+high)*(1-turn)+.012*turn
 const view=orbitView(g,eye,p,yaw,rise,w?0:g.camRoll*(1-turn),cam.lx*zoom,cam.ly*zoom)
 // Stop accumulating input at the waterline and terrain limits. A drag
 // in the opposite direction should move the camera on the next frame.
 view.tilt=atan2(eye[1]-p[1],hypot(eye[0]-p[0],eye[2]-p[2]))-high
 return view
}
export function preset(home,profile){
 if(home!=null)return {spin:home-(profile?1.57:2.16),tilt:profile?-.18:-.067,zoom:profile?1.1:1.04}
 return {spin:profile?1.53:2.69,tilt:profile?.027:.075,zoom:profile?1.23:1.32}
}
export function photography(hud,paint,back){
 const box=document.getElementById('photo')
 const hint=box.querySelector('span')
 let spin=0,tilt=0,zoom=1,frame=0,gesture=false,home=null,profile=false
 const contacts=new Map()
 function cancel(){
    for(const id of contacts.keys())if(hud.hasPointerCapture(id))hud.releasePointerCapture(id)
    contacts.clear()
    cancelAnimationFrame(frame);frame=0
 }
 function exit(){
   cancel()
   box.hidden=true
   hud.setAttribute('aria-label',normalLabel)
 }
 function draw(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!box.hidden)paint()})
 }
 function reset(){spin=tilt=0;zoom=1;profile=false}
 function magnify(m){zoom=clamp(zoom*m,.49,2.71);draw()}
 function reveal(){box.classList.toggle('clear')}
 function noView(){return box.hidden}
 const normalLabel=hud.getAttribute('aria-label')
 const controls={
   back(){back()},
   reset(){reset();draw()},
   angle(){
     const view=preset(home,profile)
     spin=view.spin;tilt=view.tilt;zoom=view.zoom
     profile=!profile
     draw()
   },
   hide:reveal,
   in:()=>magnify(1.23),out:()=>magnify(1/1.23)
 }
 box.addEventListener('click',e=>{
   if(noView())return
   const action=e.target.closest('button')?.dataset.view
   if(action){controls[action]();if(!noView())hud.focus({preventScroll:true})}
 })
 hud.addEventListener('pointerdown',e=>{
   if(noView()||e.button!==0||contacts.size>=2)return
   e.preventDefault()
   hud.setPointerCapture(e.pointerId)
   gesture=contacts.size>0
   contacts.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY})
   hud.focus({preventScroll:true})
 })
 hud.addEventListener('pointermove',e=>{
   const p=contacts.get(e.pointerId)
   if(!p)return
   const x=e.clientX,y=e.clientY
   if(!gesture&&hypot(x-p.startX,y-p.startY)<3.7)return
   gesture=true
   if(contacts.size===2){
     const other=[...contacts.values()].find(v=>v!==p)
     const span=(x,y)=>max(13,hypot(x-other.x,y-other.y))
     magnify(span(x,y)/span(p.x,p.y))
   }else{
     spin=angle(spin+(x-p.x)*4.91/max(331,innerWidth))
     tilt=clamp(tilt+(y-p.y)*2.74/max(340,innerHeight),-1.62,1.83)
     draw()
   }
   p.x=x;p.y=y
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
    hud.addEventListener(type,e=>{
       if(!contacts.delete(e.pointerId))return
       if(!contacts.size&&type==='pointerup'&&!gesture)reveal()
    })
 }
 hud.addEventListener('wheel',e=>{
   if(noView())return
   e.preventDefault()
   magnify(Math.exp(-clamp(e.deltaY,-240,240)*.00151))
 },{passive:false})
 window.addEventListener('keydown',e=>{
   if(noView()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return
   const k=e.key.toLowerCase()
   if(e.target instanceof HTMLButtonElement&&(k===' '||k==='enter'))return
   switch(k){
     case 'v':case 'escape':if(!e.repeat)back();break
     case ' ':case 'h':if(!e.repeat)reveal();break
     case '0':reset();draw();break
     case 'a':case 'arrowleft':spin=angle(spin-.09);draw();break
     case 'd':case 'arrowright':spin=angle(spin+.09);draw();break
     case 'w':case 'arrowup':tilt=min(1.83,tilt+.081);draw();break
     case 's':case 'arrowdown':tilt=max(-1.62,tilt-.081);draw();break
     case '=':case '+':magnify(1.095);break
     case '-':magnify(1/1.095);break
     default:return
   }
   e.preventDefault()
 })
 return {exit,cancel,open(g){
   home=g.orbit?.71+.69*sin((g.time-g.atHome)*.18):null
   reset();box.hidden=false;box.classList.remove('clear')
   hint.textContent=matchMedia('(pointer:coarse)').matches?'Drag to orbit · Pinch to zoom · Tap to hide':'Drag to orbit · Scroll to zoom · Click to hide'
   hud.setAttribute('aria-label','Photo mode. Arrows to orbit. Plus and minus to zoom. Space hides controls. Escape returns to pause.')
   hud.focus({preventScroll:true})
 },view(g,r){
   const cam=pose(g,r,{spin,tilt,zoom})
   if(cam.tilt!==undefined)tilt=cam.tilt
   return cam
 }}
}
