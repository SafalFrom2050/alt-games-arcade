export const {sin,cos,abs,sqrt,PI,hypot,atan2,min,max,floor}=Math, TAU=PI*2
export const clamp=(x,a=0,b=1)=>max(a,min(x,b))
export const mix=(a,b,t)=>a+(b-a)*t
export function ease(x){x=clamp(x);return x*x*(3-2*x)}
export const angle=a=>atan2(sin(a),cos(a))
export function random(seed=13){
  return (a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
}
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>{let d=sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return [a[0]/d,a[1]/d,a[2]/d]}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function basis(yaw,pitch=0,roll=0){
 const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll)
 const right=[c*cr+s*sp*sr,-cp*sr,-s*cr+c*sp*sr]
 const up=[c*sr-s*sp*cr,cp*cr,-s*sr-c*sp*cr]
 return {right,up,front:[s*cp,sp,c*cp]}
}
export function frame(origin,yaw=0,pitch=0,roll=0,scale=1){
 const {right:r,up:u,front:f}=basis(yaw,pitch,roll)
 return (x,y,z)=>[origin[0]+scale*(x*r[0]+y*u[0]+z*f[0]),origin[1]+scale*(x*r[1]+y*u[1]+z*f[1]),origin[2]+scale*(x*r[2]+y*u[2]+z*f[2])]
}
export const shade=(c,t)=> (min(255,(c>>16)*t)<<16)|(min(255,(c>>8&255)*t)<<8)|min(255,(c&255)*t)
export const blend=(c,b,t)=> (mix(c>>16,b>>16,t)<<16)|(mix(c>>8&255,b>>8&255,t)<<8)|mix(c&255,b&255,t)
export function light(c,n){
 const d=clamp(.62*n[0]+.76*n[1]+.19*n[2],-.6,1)
 return shade(blend(c,0x454578,clamp(.14-.21*d,0,.33)),.84+.33*d+.09*n[1])
}
export const normal=(a,b,c)=>unit(cross(sub(b,a),sub(c,a)))
// Position, packed pigment + material, and two surface parameters per vertex.
export class Mesh {
 constructor(size=6144){this.n=0;this.grow(size)}
 grow(size){
   const data=new Float32Array(size*6)
   if(this.data)data.set(this.data)
   this.data=data;this.words=new Uint32Array(data.buffer)
 }
 v(p,c,t=0,u=0,v=0){
   const i=this.n++*6
   if(i===this.data.length)this.grow(this.n*2)
   const a=this.data
   a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2]
   this.words[i+3]=(t<<24)|((c&255)<<16)|(c&65280)|(c>>16)
   a[i+4]=u;a[i+5]=v
 }
 tri(a,b,c,k,t=0,l=k,m=k){
   this.v(a,k,t);this.v(b,l,t);this.v(c,m,t)
 }
 quad(a,b,c,d,k,t=0,l=k,m=k,n=k){
   this.v(a,k,t,0,0);this.v(b,l,t,1,0);this.v(c,m,t,1,1)
   this.v(a,k,t,0,0);this.v(c,m,t,1,1);this.v(d,n,t,0,1)
 }
 // Join a pair of arbitrary rings, with local facet lighting.
 band(a,b,color,t=0){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     const c=typeof color==='function'?color(i):color
     const k=t===8?c:light(c,normal(a[i],a[j],b[i]))
     this.quad(a[i],a[j],b[j],b[i],k,t)
   }
 }
 tube(a,b,r,s,k,n=7,t=0){
   let d=unit(sub(b,a)),x=unit(cross(d,abs(d[1])>.92?[1,0,0]:[0,1,0])),y=cross(d,x),p=[],q=[]
   for(let i=0;i<n;i++){
     let f=i*TAU/n,j=cos(f),l=sin(f)
     const v=[x[0]*j+y[0]*l,x[1]*j+y[1]*l,x[2]*j+y[2]*l]
     p.push(add(a,v,r));q.push(add(b,v,s))
   }
   this.band(p,q,k,t)
 }
 oval(o,w,h,d,k,n=8,l=5,t=0,fn=null){
   let last
   for(let i=0;i<=l;i++){
     const angle=PI*(i/l-.5),cy=cos(angle),y=sin(angle),row=[]
     for(let j=0;j<n;j++){
       const a=j*TAU/n,x=w*cy*cos(a),z=-d*cy*sin(a)
       row.push(fn?fn(x,y*h,z,i,j):[o[0]+x,o[1]+y*h,o[2]+z])
     }
     if(last)this.band(last,row,typeof k==='function'?j=>k(i,j):k,t)
     last=row
   }
 }
 box(x,y,z,w,h,d,k,t=0){
   let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,f=y+h
   let l=[a,y,c],r=[b,y,c],s=[b,y,e],p=[a,y,e],ll=[a,f,c],rr=[b,f,c],ss=[b,f,e],pp=[a,f,e]
   this.quad(l,r,rr,ll,shade(k,.87),t)
   this.quad(p,l,ll,pp,shade(k,.71),t)
   this.quad(r,s,ss,rr,shade(k,1.1),t)
   this.quad(s,p,pp,ss,shade(k,.94),t)
   this.quad(ll,rr,ss,pp,shade(k,1.18),t)
   this.quad(l,r,s,p,shade(k,.62),t)
 }
 billboard(cam,o,w,h,c,t,stamp=0){
   const a=add(o,cam.right,-w),b=add(o,cam.right,w)
   const lo=add(a,cam.up,-h),ro=add(b,cam.up,-h),rt=add(b,cam.up,h),lt=add(a,cam.up,h)
   if(t!==6){this.quad(lo,ro,rt,lt,c,t);return}
   const u=(stamp&1)*.5+.003,v=(stamp&2)*.25+.003
   this.v(lo,c,6,u,v);this.v(ro,c,6,u+.494,v);this.v(rt,c,6,u+.494,v+.494)
   this.v(lo,c,6,u,v);this.v(rt,c,6,u+.494,v+.494);this.v(lt,c,6,u,v+.494)
 }
 // Reuse local-space triangles for rigid parts of a moving model.
 place(source,o,yaw,pitch=0,roll=0){
   if(this.n+source.n>this.data.length/6)this.grow((this.n+source.n)*1.4|0)
   const {right:r,up:u,front:f}=basis(yaw,pitch,roll)
   const v=this.data
   v.set(source.dataView(),this.n*6)
   const stop=(this.n+source.n)*6
   for(let i=this.n*6;i<stop;i+=6){
     const x=v[i],y=v[i+1],z=v[i+2]
     v[i]=o[0]+r[0]*x+u[0]*y+f[0]*z
     v[i+1]=o[1]+r[1]*x+u[1]*y+f[1]*z
     v[i+2]=o[2]+r[2]*x+u[2]*y+f[2]*z
   }
   this.n+=source.n
 }
 dataView(){return this.data.subarray(0,this.n*6)}
}
// Static geometry uses 16 bytes per vertex. Two tile coordinates fit
// in w. Decoding in the vertex shader keeps centimetre precision across
// the whole world and avoids a per-draw origin uniform.
export function pack(mesh){
 const words=new Int16Array(mesh.n*8),pigment=new Uint32Array(words.buffer)
 for(let i=0;i<mesh.n;i++){
   const j=i*6,k=i*8
   const x=mesh.data[j],y=mesh.data[j+1],z=mesh.data[j+2]
   const tx=Math.floor((x+256)/512),tz=Math.floor((z+256)/512)
   words[k]=min(32767,Math.round((x-512*tx)*128))
   words[k+1]=Math.round(y*48)
   words[k+2]=min(32767,Math.round((z-512*tz)*128))
   words[k+3]=(tx+5)*16+tz+6
   pigment[4*i+2]=mesh.words[j+3]
   words[k+6]=Math.round(mesh.data[j+4]*32767)
   words[k+7]=Math.round(mesh.data[j+5]*32767)
 }
 return words
}
