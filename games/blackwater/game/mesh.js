import {TAU,cos,sin,hypot,mix} from './sea.js'
const cache=new Map()
function rgb(c){
  if(Array.isArray(c))return c
  let v=cache.get(c)
  if(!v){
    const n=parseInt(c.slice(1),16)
    v=[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]
    cache.set(c,v)
  }
  return v
}
export function tint(c,t){const v=rgb(c);return [v[0]*t,v[1]*t,v[2]*t]}
export const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const unit=([x,y,z])=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}
const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i]
export const stride=9
export function mesh(){
  let data=[]
  function vert(p,c){
    data.push(p[0],p[1],p[2],c[0],c[1],c[2],p[3]??-1,p[4]??0,p[5]??0)
  }
  function tri(a,b,c,col,k=1){
    const v=k===1?rgb(col):tint(col,k)
    vert(a,v);vert(b,v);vert(c,v)
  }
  function quad(a,b,c,d,col,k=1){
    const v=k===1?rgb(col):tint(col,k)
    vert(a,v);vert(b,v);vert(c,v);vert(a,v);vert(c,v);vert(d,v)
  }
  function box(x,y,z,w,h,d,c,angle=0){
    const sa=sin(angle),ca=cos(angle)
    const v=(i,j,k)=>[x+(w*i*ca+d*k*sa)*.5,y+j*h*.5,z+(d*k*ca-w*i*sa)*.5]
    const a=v(-1,1,-1),b=v(1,1,-1),e=v(1,1,1),f=v(-1,1,1)
    const u=v(-1,-1,-1),o=v(1,-1,-1),r=v(1,-1,1),s=v(-1,-1,1)
    quad(a,b,e,f,c,1.12);quad(a,b,o,u,c,.96);quad(b,e,r,o,c,.74)
    quad(e,f,s,r,c,.85);quad(f,a,u,s,c);quad(s,r,o,u,c,.64)
  }
  function tube(a,b,ra,rb,c,n=6,seal=true){
    const dir=unit(b.map((v,i)=>v-a[i]))
    const e=unit(cross(dir,Math.abs(dir[2])>.88?[0,1,0]:[0,0,1]))
    const f=cross(dir,e)
    let u,o
    for(let i=0;i<=n;i++){
      const ang=TAU*i/n,j=cos(ang),k=sin(ang)
      const v=[e[0]*j+f[0]*k,e[1]*j+f[1]*k,e[2]*j+f[2]*k]
      const r=[a[0]+ra*v[0],a[1]+ra*v[1],a[2]+ra*v[2]],s=[b[0]+rb*v[0],b[1]+rb*v[1],b[2]+rb*v[2]]
      if(i){
        const shade=.89+v[1]*.15-v[0]*.17-v[2]*.08
        if(rb)quad(u,o,s,r,c,shade);else tri(u,b,r,c,shade)
        if(seal&&rb){tri(a,u,r,c,.69);tri(b,o,s,c,1.14)}
      }
      u=r;o=s
    }
  }
  function line(a,b,r,c){tube(a,b,r,r,c,3,false)}
  // Store distance along a stay so the wind can bow its free span while
  // leaving both attachment points fixed to the moving hull and yards.
  function stay(a,b,r,c){
    let start=a
    for(let j=1;j<=7;j++){
      const end=lerp(a,b,j/7),index=data.length
      line(start,end,r,c)
      for(let i=index;i<data.length;i+=stride){
        const t=(b[1]===a[1]?j/7:(data[i+1]-a[1])/(b[1]-a[1]))
        data[i+7]=Math.max(0,Math.sin(Math.PI*t))
        data[i+8]=4
      }
      start=end
    }
  }
  function orb(x,y,z,w,h,d,c,n=8,m=5){
    const v=(i,j)=>{
      const a=TAU*i/n,p=Math.PI*(j/m-.5)
      return [x+w*cos(p)*sin(a),y+h*sin(p),z+d*cos(p)*cos(a)]
    }
    for(let i=0;i<n;i++)for(let j=1;j<=m;j++){
      const k=.77+.38*j/m-.13*sin(TAU*i/n)-.07*cos(TAU*i/n)
      const a=v(i,j-1),b=v(i+1,j-1),u=v(i+1,j),o=v(i,j)
      if(j===1)tri(a,u,o,c,k);else if(j===m)tri(a,b,o,c,k);else quad(a,b,u,o,c,k)
    }
  }
  // Bend or illuminate only the faces produced inside the callback.
  function mark(flag,build,weight=1){
    const first=data.length
    build()
    for(let i=first;i<data.length;i+=stride){
      data[i+7]=typeof weight==='function'?weight(data[i],data[i+1],data[i+2]):weight
      data[i+8]=flag
    }
  }
  function grade(a,b,c,ca,cb,cc){
    vert(a,rgb(ca));vert(b,rgb(cb));vert(c,rgb(cc))
  }
  return {tri,quad,box,tube,line,orb,stay,mark,grade,finish(){const result=new Float32Array(data);data=[];return result}}
}
