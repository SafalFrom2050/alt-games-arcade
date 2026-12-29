import {clamp} from './island.js'
// The drawn steering pad and its absolute left/right hit zones share bounds.
export function steeringPad(w,h,{left=0,bottom=0}={}){
 const r=clamp(w*.093,40,84)
 return {r,x:left+r+6,y:h-bottom-(h<350?33:w<446?40:46)}
}
// Project gravity onto the screen's right edge. Alpha (compass) is unnecessary.
export function bankAngle(beta,gamma,rotation){
 const k=Math.PI/180,b=beta*k,g=gamma*k,a=rotation*k
 return Math.asin(clamp(Math.sin(g)*Math.cos(b)*Math.cos(a)+Math.sin(b)*Math.sin(a),-1,1))/k
}
export function wheel(delta,range=23){
 let t=clamp((Math.abs(delta)-2.5)/(range-2.5))
 return Math.sign(delta)*t*(.58+.42*t)
}
export function motion(feedback){
 let status='off',neutral=null,filtered=0,steer=0,rotation=null,generation=0,last=0,timer=0,wait=0,range=23
 function stop(){
  ++generation;status='off';neutral=null;steer=filtered=0;last=0
  clearTimeout(timer);window.removeEventListener('deviceorientation',sample)
 }
 function unavailable(){
  stop();feedback('Tilt unavailable  ·  drag to steer',3)
 }
 function center(){
   neutral=null;steer=filtered=0;wait=0
 }
 function sample(e){
   if(status==='off'||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
   const a=window.screen?.orientation?.angle??window.orientation??0
   if(rotation!==a){center();rotation=a}
   const deg=bankAngle(e.beta,e.gamma,a)
   last=performance.now()
   if(neutral===null){neutral=deg;wait=last}
   if(last-wait<260){neutral=neutral*.77+deg*.23;return}
   if(status==='waiting'){status='on';clearTimeout(timer);feedback('Tilt on  ·  lower an edge to steer',2.2)}
   filtered+=.28*(deg-neutral-filtered);steer=wheel(filtered,range)
 }
 async function toggle(){
   if(status!=='off'){stop();feedback('Touch steering',1.4);return}
   const O=window.DeviceOrientationEvent,policy=document.permissionsPolicy||document.featurePolicy
   if(!O||!window.isSecureContext)return unavailable()
   status='waiting';let id=++generation
   try{
     if(policy?.allowsFeature&&(!policy.allowsFeature('accelerometer')||!policy.allowsFeature('gyroscope')))return unavailable()
     if(typeof O.requestPermission==='function'){
       const answer=await O.requestPermission()
       if(id!==generation)return
       if(answer!=='granted')return unavailable()
     }
     feedback('Hold steady to center tilt',1.6)
     window.addEventListener('deviceorientation',sample,{passive:true})
     timer=setTimeout(()=>{if(status==='waiting'&&generation===id)unavailable()},3200)
   }catch{if(id===generation)unavailable()}
 }
 function read(){
   if(status!=='on'||!last)return 0
   if(performance.now()-last>2500){unavailable();return 0}
   return steer
 }
 return {toggle,read,stop,center,get state(){return status},setRange(v){range=Number(v)}}
}
