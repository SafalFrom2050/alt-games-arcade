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
export function idle(t,boss){
 const b=S(t*(boss?1.93:2.7))
 const pose={chest:[.08+b*.035,.21+.07*b,0,0,b*.034,0],head:[-.04+b*.02,-.22,0],rotor:[0,0,t*.72]}
 for(let s of [-1,1]){
   pose['arm'+s]=[-.16-.07*b+.16*s,0,s*.18]
   pose['elbow'+s]=[boss?-.51:-1.05,.04*s,0]
   pose['hip'+s]=[-.25+.23*s,0,s*.05]
   pose['knee'+s]=[.48-.17*s,0,0]
   pose['foot'+s]=[-.23-.06*s,s*.17,0]
 }
 return pose
}
export function lens(aspect){
 const wide=clamp((aspect-.52)*.96)
 const eye=[mix(5.56,6.04,wide),mix(4.01,3.19,wide),mix(7.66,6.42,wide)]
 return view(eye,[-.23,3.56,0],mix(1.27,.998,wide)*Math.max(1,.5/aspect),aspect)
}
