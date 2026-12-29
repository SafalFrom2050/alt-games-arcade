// Interleaved triangles for both renderers. RGB is in display space.
import {clamp,mix,TAU} from './island.js'
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], sub=(a,b)=>add(a,b,-1)
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const norm=a=>{let f=1/(Math.hypot(...a)||1);return a.map(v=>v*f)}
const table=new Map()
export function rgb(s){
 if(typeof s!=='string')return s
 if(!table.has(s)){let n=parseInt(s,16);table.set(s,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255])}
 return table.get(s)
}
export function tint(c,l){let [a,b,d]=rgb(c);return [a*l,b*l,d*l]}
export const blend=(a,b,t)=>rgb(a).map((x,i)=>mix(x,rgb(b)[i],t))
export const WHITE=[1,1,1],sun=norm([.63,.79,.36])
const uv=[[0,1],[1,1],[1,0],[0,0]]
export class Mesh{
 constructor(){this.data=[]}
 vert(p,color=[1,1,1],kind=0,t=[0,0]){
  let c=rgb(color);this.data.push(p[0],p[1],p[2],c[0],c[1],c[2],t[0],t[1],kind)
 }
 tri(a,b,c,col,k=0){this.vert(a,col,k);this.vert(b,col,k);this.vert(c,col,k)}
 quad(a,b,c,d,col,k=0,map=uv,top=col){
  let l=rgb(col),h=rgb(top)
  this.vert(a,l,k,map[0]);this.vert(b,l,k,map[1]);this.vert(c,h,k,map[2])
  this.vert(a,l,k,map[0]);this.vert(c,h,k,map[2]);this.vert(d,h,k,map[3])
 }
 box(x,y,z,w,h,d,col,k=0){
  w*=.5;h*=.5;d*=.5
  let p=[x-w,y-h,z-d],q=[x+w,y-h,z-d],r=[x+w,y-h,z+d],s=[x-w,y-h,z+d]
  let t=[x-w,y+h,z-d],u=[x+w,y+h,z-d],v=[x+w,y+h,z+d],o=[x-w,y+h,z+d]
  let C=rgb(col),side=(a,b,c,d,l)=>this.quad(a,b,c,d,tint(C,l*.87),k,uv,tint(C,l))
  side(p,q,u,t,.88);side(q,r,v,u,1.04);side(s,r,v,o,.96);side(s,p,t,o,.72)
  this.quad(t,u,v,o,tint(C,1.11),k);this.quad(p,q,r,s,tint(C,.54),k)
 }
 tube(a,b,r,t,col,n=8,k=0,end=true,lit=true){
  const f=norm(sub(b,a)),u=norm(cross(f,Math.abs(f[1])>.9?[0,0,1]:[0,1,0])),v=cross(f,u)
  let x=add(a,u,r),y=add(b,u,t)
  for(let i=1;i<=n;i++){
   let angle=TAU*i/n,d=add(u.map(c=>c*Math.cos(angle)),v,Math.sin(angle)),p=add(a,d,r),q=add(b,d,t)
   let C=lit?tint(col,.84+.29*dot(d,sun)):col
   this.quad(x,p,q,y,C,k)
   if(end){this.tri(a,x,p,tint(col,.69),k);if(t)this.tri(b,y,q,col,k)}
   x=p;y=q
  }
 }
 post(x,y,z,r,h,col,n=8,r2=r,k=0){this.tube([x,y,z],[x,y+h,z],r,r2,col,n,k)}
 rod(a,b,r,col,k=0){this.tube(a,b,r,r,col,5,k,false)}
 seal(){this.data=new Float32Array(this.data);return this}
}
export const identity={o:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]}
export function local(model,x,y,z){return add(add(add(model.o,model.x,x),model.y,y),model.z,z)}
export function pose(x,y,z,a=0,p=0,r=0){
 let f=norm([Math.sin(a),p,Math.cos(a)]),right=norm([Math.cos(a),r,-Math.sin(a)])
 let up=norm(cross(f,right));return {o:[x,y,z],x:cross(up,f),y:up,z:f}
}
export function point(cam,p){
 let q=sub(p,cam.eye),d=dot(q,cam.f)
 if(d<.15)return null
 return [.5+dot(q,cam.r)*cam.scale/d/cam.aspect,.5-dot(q,cam.up)*cam.scale/d,d]
}
export function axes(eye,a,p,aspect,scale){
 let f=[Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)],r=[Math.cos(a),0,-Math.sin(a)]
 return {eye,a,p,f,r,up:cross(f,r),aspect,scale}
}
