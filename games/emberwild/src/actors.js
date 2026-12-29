import {matrix as m} from './light.js'
const {sin,cos,max,min,abs,PI}=Math
const blink=(t,period)=>t%period<.112
// Convert a rotated joint back to the bind space of its children.
const frame=(joint,x,y,z)=>m(-x,-y,-z,0,1,0,0,1,1,joint)

export function hart(e,p,t,pace=0,form=0,phase=t*10,mood=0,turn=0){
 const j=e.joint,a=phase,swing=sin(a)*pace,breath=sin(t*3.21),air=form===2
 const lift=pace*(.041-.061*cos(a*2))
 const root=m(0,.008*breath+lift,0,0,1,.034*swing,-.045*swing,1+.009*breath,1,p)
 e.put('sedge',root)
 const nod=.045*breath+.014+.081*swing-.235*mood
 const head=j('muzzle',root,.159*sin(t*1.53)+turn,nod,.052*cos(t*1.57)+.143*mood,form?1:1.051)
 const face=frame(head,0,1.601,.608)
 j(blink(t+1.02,3.36)||mood>.83?'fawnRest':'gaze',face)
 for(const i of [-1,1]){
  const flick=max(0,sin(2.2*t+i*1.16))**16
  j('frond'+i,face,i*(.06*sin(t*3.1)+.27*flick),-.21*pace+.072*breath,.113*i*sin(t*3.22+i*.31)+.24*i*mood)
  if(air)j('sail'+i,root,0,.08*sin(t*3),i*(.19+.43*sin(t*3.3)))
  for(const k of [-1,1]){
   // Diagonal pairs trot together. Fold the shin only during recovery.
   const id=''+i+k,cycle=a+(i===k?0:PI)+.24*k
   const fold=max(0,cos(cycle))*pace
   const thigh=j('paw'+id,root,0,air?.49*k-.22:.58*sin(cycle)*pace-.29*fold*k-.024*breath,0)
   j('hock'+id,frame(thigh,.247*i,.91,.481*k),0,air?.73*k:.82*k*fold+.045*breath)
  }
 }
 j('tail',root,(.38+.12*pace)*cos(t*3.74),.138*sin(t*2.83)+.135*swing-.21*min(1,pace),.08*cos(t*3.65))
}

export function nim(e,p,t,pace=0,ride=false,phase=t*10,attack=0,flash=0,pose='walk'){
 const j=e.joint,u=sin(phase)*pace,h=sin(t*3.9)
 const rise=ride?.047*pace*(1-cos(2*phase)):abs(u)*.069
 const root=m(0,.011*h+rise,0,attack*1.08-.11*u,1,(ride?.09:.147*pace)+.025*h,-.046*u,1,1,p)
 e.put('nim',root,undefined,flash)
 const head=frame(j('face',root,.133*cos(t*1.88)-.45*attack+.085*u,-.099*pace+.041*h-.022,.055*sin(t*2.69)),0,1.25,.001)
 j(blink(t+.942,2.94)||blink(t+.696,8.82)?'nimRest':'nimEyes',head)
 j('windcap',head,0,-.068*pace+.031*h,.032*sin(t*4.1))
 for(const i of [-1,1]){
  j('cape'+i,root,.13*u+.071*sin(t*3+i),.047+.68*pace+.126*sin(t*4.4+i),i*.096*cos(t*3.71+i))
  const pelvis=ride?m(i*.151,.025,.036,0,1,0,0,1,1,root):root
  const thigh=j('boot'+i,pelvis,0,ride?-.81:.726*i*u,ride?.958*i:.044*i)
  j('shin'+i,frame(thigh,i*.138,.683,0),0,ride?.724:.71*max(0,-i*cos(phase+.38))*pace,ride?-.684*i:-.038*i)
  const strike=i===1&&attack>0
  const wave=pose==='meet'&&i===-1?.44+.38*(.5+.5*sin(t*2.17)):0
  const upper=j('hand'+i,root,i===1?attack:0,strike?-1.44+attack*.8:ride?-.74:-.63*i*u+.027*h-.79*wave,
   i*(strike?.94:ride?.041:.124+.213*pace+.535*wave))
  const elbow=frame(upper,i*.205,1.175,0)
  const wrist=j('wrist'+i,elbow,0,ride?-.27:-.143-.407*pace-.23*attack-.64*wave,i*(ride?-.318:-.117))
  if(i===1&&(attack>.05||pose==='walk'&&!ride)){
   j('crescent',frame(wrist,i*.36,.923,.017),0,attack?-.18:.436,0)
  }
 }
}
