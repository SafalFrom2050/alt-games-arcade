import {TAU,mix} from './trails.js'
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
export const tween=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>mul(a,1/(Math.hypot(...a)||1))
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const sun=unit([-.64,1,.46])
const cache=new Map()
export function rgb(s){
  if(typeof s!=='string')return s
  if(!cache.has(s)){
    const i=parseInt(s.slice(1),16)
    cache.set(s,[i>>16,(i>>8)&255,i&255].map(v=>v/255))
  }
  return cache.get(s)
}
export const tint=(s,v)=>mul(rgb(s),v)
export const blend=(a,b,k)=>tween(rgb(a),rgb(b),k)
export const up=[0,1,0],right=[1,0,0]
const circles={}
export function ring(p,u,v,n=8,phase=0){
  const circle=circles[n]??=Array.from({length:n},(_,i)=>[Math.cos(TAU*i/n),Math.sin(TAU*i/n)])
  return circle.map(([c,s],i)=>{
    if(phase){c=Math.cos(TAU*i/n+phase);s=Math.sin(TAU*i/n+phase)}
    return [p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s]
  })
}
export class Mesh{
  constructor(size=2000){this.a=new Float32Array(size*8);this.n=0;this.transform=null}
  clear(){this.n=0;this.transform=null}
  vert(p,c,material=0,u=0){
    if(this.n===this.a.length){const a=new Float32Array(this.n*2);a.set(this.a);this.a=a}
    const a=this.a,i=this.n
    a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2]
    a[i+3]=c[0];a[i+4]=c[1];a[i+5]=c[2];a[i+6]=material;a[i+7]=u
    this.n+=8
  }
  face(a,b,c,d,col,mat=0,lit=true){
    if(this.transform){
      a=this.transform(a);b=this.transform(b);c=this.transform(c);if(d)d=this.transform(d)
    }
    let f=rgb(col)
    if(lit){
      const n=unit(cross(sub(b,a),sub(c,a)))
      const l=Math.max(0,dot(sun,n)),k=.69+.14*n[1]+l*.36
      f=[f[0]*(k+.045*l),f[1]*k,f[2]*(.89+l*.09+.06*n[1])]
      if(this.eye){
        const v=1-Math.abs(dot(n,this.eye))
        const mirror=Math.max(0,dot(n,this.halfway))
        const rim=v*v*v*(.067+.093*l)
        const shine=mirror**18*(col==='#919ab4'||col==='#d5ebef'? .59:.117)
        f[0]+=shine+rim
        f[1]+=shine*.95+rim*1.13
        f[2]+=shine*.85+rim*1.44
      }
    }
    this.vert(a,f,mat);this.vert(b,f,mat);this.vert(c,f,mat)
    if(d){this.vert(c,f,mat);this.vert(d,f,mat);this.vert(a,f,mat)}
  }
  // Loft circular or elliptical profiles, with a single fan at each cap.
  join(a,b,col,mat=0,lit=true){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      this.face(a[i],a[j],b[j],b[i],typeof col==='function'?col(i):col,mat,lit)
    }
  }
  loft(rings,colors,mat=0){
    for(let i=1;i<rings.length;i++)this.join(rings[i-1],rings[i],colors[i-1]||colors[0],mat)
    for(const edge of [rings[0].slice().reverse(),rings.at(-1)]){
      for(let i=2;i<edge.length;i++)this.face(edge[0],edge[i-1],edge[i],null,edge===rings.at(-1)?colors.at(-1):colors[0],mat)
    }
  }
  tube(a,b,r,col,n=7,end=r,caps=true){
    const w=unit(sub(b,a)),u=unit(cross(w,Math.abs(w[1])>.9?right:up)),v=cross(w,u)
    const top=ring(a,mul(u,r),mul(v,r),n)
    if(end===0){
      for(let i=0;i<n;i++)this.face(top[i],top[(i+1)%n],b,null,col)
      return
    }
    const bottom=ring(b,mul(u,end),mul(v,end),n)
    if(caps)this.loft([top,bottom],[col])
    else this.join(top,bottom,col)
  }
  oval(p,w,h,l,col,n=8,levels=5){
    const rings=[]
    for(let i=0;i<=levels;i++){
      const t=(i/levels-.5)*3.02
      rings.push(ring(add(p,[0,h*Math.sin(t),0]),[w*Math.cos(t),0,0],[0,0,-l*Math.cos(t)],n))
    }
    this.loft(rings,[col])
  }
  box(p,w,h,l,col,mat=0,yaw=0){
    const u=[w*.5*Math.cos(yaw),0,-w*.5*Math.sin(yaw)],v=[-l*.5*Math.sin(yaw),0,-l*.5*Math.cos(yaw)]
    const r=add(u,v),s=sub(v,u),t=[r,s,mul(r,-1),mul(s,-1)]
    this.loft([-.5,.5].map(k=>t.map(j=>add(add(p,[0,k*h,0]),j))),[col],mat)
  }
}
