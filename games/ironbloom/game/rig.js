import {m4,mul,point,view,PI,C,S,clamp,mix,ease} from './matrix.js'
export function rig(model,root,pose){
 const joints={},mat=[]
 for(const [name,parent,x,y,z] of model.bones){
   const [rx,ry,rz,dx=0,dy=0,dz=0,s=1]=pose[name]||[0,0,0]
   const m=mul(mat[parent]||root,m4(x+dx,y+dy,z+dz,rx,ry,rz,s))
   mat.push(m);joints[name]=m
 }
 return {mat,joints}
}
// Lead with a bent wrist and a staggered stance. Breathing drives the guard,
// while the back foot and cloth pick up a second, quicker beat.
export function idle(t,boss){
 const b=S(t*(boss?2.84:4.32)),beat=S(t*(boss?4.142:7.09))
 const pose={chest:[.117+b*.044,.148+.086*b,0,.037*b,.043*beat-.034,.042*b],head:[-.048+b*.026,-.133,.027*beat],rotor:[0,0,0],bud:[.123*beat,0,.123*b]}
 for(const s of [-1,1]){
   pose['silk'+s]=[.10+.121*S(t*4.36+s*1.4),.13*s,.089*S(t*4.02+s)]
   pose['arm'+s]=boss?[-.396+b*.101+s*.163,-s*.368,.141*s]:[-.774-.07*beat+.139*s,-s*.487+.042*b,.043*s]
   pose['elbow'+s]=boss?[-1.004+s*.278,-s*.106,0]:[-1.716+.115*beat-.29*s,-s*.106,.068*s]
   pose['fist'+s]=[boss?-.14:.046,s*.053,.173*s]
   pose['hip'+s]=[-.257+.315*s+.041*beat,.102*s,s*.096]
   pose['knee'+s]=[.415-.113*s-.061*beat,0,0]
   pose['foot'+s]=[-.162-.202*s+.017*beat,s*.129,-s*.088]
 }
 return pose
}
export function lens(aspect){
 const wide=clamp((aspect-.52)*.96)
 const eye=[mix(5.56,6.04,wide),mix(4.01,3.19,wide),mix(7.66,6.42,wide)]
 return view(eye,[-.23,3.56,0],mix(1.27,.998,wide)*Math.max(1,.5/aspect),aspect)
}
