import {matrix as m} from './light.js'
const sin=Math.sin,cos=Math.cos
export function hart(e,p,t,pace=0,form=0,phase=t*10,mood=0,turn=0){
 const j=e.joint,a=phase,swing=sin(a)*pace,breath=sin(t*3.21),air=form===2
 const root=m(0,.041*breath+pace*(.051-.068*cos(a*2)),0,0,1,.064*swing-.11*mood,-.065*swing,1+.017*breath,1,p)
 e.put('sedge',root)
 const head=j('muzzle',root,.25*sin(t*1.83)+turn,.043*breath-.06+.1*swing-.22*mood,.102*cos(t*1.57)+.23*mood,form?1:1.16)
 // Rigid parts use absolute bind pivots. Rebase to the head frame.
 const face=m(0,-1.32,-.46,0,1,0,0,1,1,head)
 const blink=Math.min(1,.05+Math.abs(sin(t*1.15+.84))*10)
 j('gaze',face,0,0,0,1,blink,1)
 j('sprout',face,0,.12*sin(t*4),.21*sin(t*3.2))
 for(let i of [-1,1]){
  j('frond'+i,face,i*.08*sin(t*3.1),-.21*pace+.12*breath,.16*i*sin(t*3.22+i*.31)+.24*i*mood)
  if(air)j('sail'+i,root,0,.08*sin(t*3),i*(.19+.43*sin(t*3.3)))
  for(let k of [-1,1])j('paw'+i+k,root,0,air?.74:.73*sin(a+(i===k?0:Math.PI)+.31*k)*pace+.018*breath,0)
 }
 j('tail',root,(.38+.12*pace)*cos(t*4.8),.14*sin(t*3)+.19*swing)
}
export function nim(e,p,t,pace=0,ride=false,phase=t*10,attack=0,flash=0){
 const j=e.joint,u=sin(phase)*pace,h=sin(t*3.9)
 const root=m(0,.016*h+Math.abs(u)*.089,0,attack*1.1,1,.204*pace+.04*h,-.053*u,1,1,p)
 e.put('nim',root,undefined,flash)
 j('face',root,.15*cos(t*2)-.45*attack,-.13*pace+.054*h,.051*h)
 j('cape',root,.085*u,.113+.75*pace+.13*sin(t*5),.068*cos(t*4))
 for(let i of [-1,1]){
  j('boot'+i,root,0,ride?-.5:.83*i*u,ride?.692*i:0)
  j('hand'+i,root,i===1?attack:0,i===1&&attack?-1.44+attack*.8:ride?-.83:-.83*i*u,i*(attack?.9:.09+.24*pace))
 }
}
