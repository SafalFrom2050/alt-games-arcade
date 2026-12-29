import {clamp,cos,sin,PI,abs} from './mesh.js'

export function tiltAxes(beta,gamma,rotation){
 const a=rotation*PI/180,b=beta*PI/180,c=gamma*PI/180
 const x=sin(c)*cos(b),y=sin(b),z=cos(b)*cos(c)
 return [Math.asin(clamp(x*cos(a)+y*sin(a),-1,1))*180/PI,
   Math.atan2(y*cos(a)-x*sin(a),z)*180/PI]
}
export function steering(v,max){
 return abs(v)<=3?0:Math.sign(v)*clamp((abs(v)-3)/(max-3))**1.24
}
function tilt(feedback){
 let state='off',epoch=0,neutral,latest,rotation,timeout,calibration,ready=false
 let turn=0,lift=0,targetTurn=0,targetLift=0
 const orientation=()=>screen.orientation?.angle??window.orientation??0
 function clearInput(){
   turn=lift=targetTurn=targetLift=0
 }
 function center(){
   clearInput()
   const current=orientation()
   if(current!==rotation)latest=null
   rotation=current
   // Event-on-change sensors may remain silent while the phone is still.
   // On resume, the last valid sample in this orientation is usable.
   neutral=latest
 }
 function stop(){
   epoch++;state='off';ready=false
   window.removeEventListener('deviceorientation',sample)
   clearTimeout(timeout);clearTimeout(calibration)
   neutral=latest=null;clearInput()
 }
 function unavailable(){stop();feedback('Tilt unavailable · Drag to fly')}
 function sample(e){
   if(state==='off'||document.hidden||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
   const a=orientation()
   if(rotation!==a)center()
   latest=tiltAxes(e.beta,e.gamma,a)
   if(!neutral)neutral=latest
   if(state==='waiting'&&!ready){
     ready=true;clearTimeout(timeout)
     const token=epoch
     // Finishing calibration is time-based, not sample-count based.
     calibration=setTimeout(()=>{
       if(token!==epoch||state!=='waiting')return
       state='on';feedback('Tilt on · Drag to override')
     },290)
   }
   targetTurn=steering(latest[0]-neutral[0],25)
   targetLift=steering((latest[1]-neutral[1]+540)%360-180,24)
 }
 async function toggle(){
   if(state!=='off'){stop();feedback('Touch controls');return}
   const O=window.DeviceOrientationEvent
   if(!window.isSecureContext||!O)return unavailable()
   const token=++epoch
   state='waiting';center()
   try{
     if(typeof O.requestPermission==='function'){
        const answer=await O.requestPermission()
        if(token!==epoch)return
        if(answer!=='granted')return unavailable()
     }
     feedback('Hold steady to centre tilt')
     window.addEventListener('deviceorientation',sample,{passive:true})
     timeout=setTimeout(()=>{if(state==='waiting'&&epoch===token&&!ready)unavailable()},3400)
   }catch{if(token===epoch)unavailable()}
 }
 return {toggle,center,stop,get state(){return state},read(dt){
   if(state==='on'){
      const response=1-Math.exp(-dt*21)
      turn+=(targetTurn-turn)*response;lift+=(targetLift-lift)*response
   }
   return {turn,lift}
 }}
}
export function controls({screen,active,begin,act,feedback}){
 const motion=tilt(feedback),held=new Map(),keys=new Set()
 const pads=[...document.querySelectorAll('[data-pad]')]
 let stick=null,dash=false,fire=0,roll=0
 function press(id,x,y,role,owner){
   if(!active())return
   begin()
   const reach=clamp(Math.min(innerWidth,innerHeight)*.159,49,81)
   const p={id,x,y,role,owner,turn:0,lift:0,reach}
   if(role==='fly'){
     if(!stick)stick=p
     else p.role='brake'
   }
   if(role==='dash')dash=true
   if(role==='fire')fire=.21
   held.set(id,p)
   owner?.classList.add('held')
 }
 function move(id,x,y){
   const p=held.get(id)
   if(p?.role==='dash'&&!p.rolled&&abs(x-p.x)>clamp(p.reach*.56,29,43)&&abs(x-p.x)>abs(y-p.y)*1.17){
     roll=Math.sign(x-p.x);p.rolled=true
   }
   if(!p||p!==stick)return
   p.turn=steering(x-p.x,clamp((x>p.x?innerWidth-p.x:p.x)-2,16,p.reach))
   p.lift=steering(p.y-y,clamp((y>p.y?innerHeight-p.y:p.y)-2,16,p.reach))
 }
 function release(id){
   const p=held.get(id)
   if(stick===p)stick=null
   held.delete(id)
   if(p&&![...held.values()].some(v=>v.owner===p.owner))p.owner?.classList.remove('held')
 }
 function clear(){
   for(let [id,p] of held){
     release(id);if(p.owner?.hasPointerCapture(id))p.owner.releasePointerCapture(id)
   }
   keys.clear();stick=null;dash=false;fire=0;roll=0
 }
 for(const node of [screen,document.getElementById('launch'),...pads]){
   node.addEventListener('pointerdown',e=>{
     if(e.button!==0||!active())return
     e.preventDefault()
     // The launch prompt hides on contact. Keep the gesture on the
     // persistent flight surface through the whole first drag.
     const owner=node.dataset.pad?node:screen
     owner.setPointerCapture(e.pointerId)
     press(e.pointerId,e.clientX,e.clientY,node.dataset.pad||'fly',owner)
   })
   node.addEventListener('pointermove',e=>move(e.pointerId,e.clientX,e.clientY))
   for(let k of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(k,e=>release(e.pointerId))
   node.addEventListener('contextmenu',e=>e.preventDefault())
 }
 const keyActions={p:'pause',escape:'pause',m:'map',h:'sanctuary',r:'recover',v:'photo',t:'tilt',c:'events',enter:'fly'}
 window.addEventListener('keydown',e=>{
   if(!active()||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
   const k=e.key.toLowerCase()
   if((k==='enter'||k===' ')&&e.target instanceof HTMLButtonElement){
     const pad=e.target.dataset.pad
     if(!pad)return
     e.preventDefault()
     begin();keys.add('pad:'+k+':'+pad)
     if(pad==='dash')dash=true
     if(pad==='fire')fire=.21
     return
   }
   if(keyActions[k]){e.preventDefault();act(keyActions[k]);return}
   if(!['arrowright','arrowleft','arrowup','arrowdown','a','s','d','w',' ','shift','f','q','e'].includes(k))return
   e.preventDefault();begin();keys.add(k)
   if(k===' ')dash=true
   if(k==='q'||k==='e')roll=k==='q'?-1:1
   if(k==='f')fire=.21
 })
 window.addEventListener('keyup',e=>{
    const k=e.key.toLowerCase()
    keys.delete(k)
    for(const pad of ['fire','dash'])keys.delete('pad:'+k+':'+pad)
 })
 function read(dt,invert){
   const wheel=motion.read(dt),down=(a,b)=>Number(keys.has(a)||keys.has(b))
   const turn=down('d','arrowright')-down('a','arrowleft'),lift=down('w','arrowup')-down('s','arrowdown')
   let input={turn:turn||(stick?stick.turn:wheel.turn),lift:(lift||(stick?stick.lift:wheel.lift))*(invert?-1:1),brake:keys.has('shift'),roll,dash:dash||keys.has(' '),fire:fire>0||keys.has('f')}
   for(let p of held.values())if(p.role!=='fly')input[p.role]=true
   for(const k of keys)if(k.startsWith('pad:'))input[k.slice(k.lastIndexOf(':')+1)]=true
   dash=false;roll=0;fire=Math.max(0,fire-dt)
   return input
 }
 return {motion,clear,press,move,release,read,get stick(){return stick}}
}
