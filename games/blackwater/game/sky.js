import {random,sin,cos,TAU,clamp} from './sea.js'

export function panorama(){
  const img=document.createElement('canvas')
  img.width=2048;img.height=512
  const c=img.getContext('2d'),rng=random(815)
  c.scale(.5,.5)
  const g=c.createLinearGradient(0,0,0,1024)
  for(const [k,col] of [[0,'#12377c'],[.42,'#1463a8'],[.73,'#32b2e1'],[.91,'#97dfe9'],[.98,'#ffefc0'],[1,'#ffca9c']])g.addColorStop(k,col)
  c.fillStyle=g;c.fillRect(0,0,4096,1024)
  function ellipse(x,y,w,h,fill){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function cloud(x,y,w,h,opacity){
    const rand=random(6207+Math.floor(x))
    const bank=[]
    // A broad base and a few high towers. Small lobes rim the lit edge
    // of each billow while a common shaded underside ties them together.
    for(let j=0;j<11;j++){
      const f=(j-5)/5,k=1-f*f
      const r=(.17+.14*rand())*(.36+k)
      bank.push([w*f,y-h*k*(.1+.44*rand()),r*w,r*h])
    }
    bank.push([.1*w,y-h*.62,w*.25,h*.35])
    bank.sort((a,b)=>a[1]-b[1])
    const bb=[]
    for(const [u,v,r,b] of bank){
      bb.push([u,v,r,b])
      for(let i=0;i<13;i++){
        const ang=TAU*i/13,f=.09+rand()*.28
        bb.push([u+cos(ang)*r*.85,v+sin(ang)*b*.83,r*f,b*f])
      }
    }
    bb.sort((a,b)=>a[1]-b[1])
    const strips=Array.from({length:22},()=>[(rand()-.5)*2.1*w,y-h*rand()*.28,w*rand()*.62,.63+rand()*h*.024])
    for(const off of [-4096,0,4096]){
      if(x+off+w*1.67<0||x+off-w*1.67>4096)continue
      c.save();c.translate(x+off,0);c.globalAlpha=opacity
      const shade=c.createLinearGradient(0,y-h,0,y+.14*h)
      shade.addColorStop(0,'#fff9da');shade.addColorStop(.45,'#ffedcd');shade.addColorStop(.8,'#f6ccbc');shade.addColorStop(1,'#d694ad')
      for(const [u,v,r,b] of bb)ellipse(u,v,r,b,shade)
      for(const [u,v,r,b] of bank){
        const light=c.createRadialGradient(u-r*.4,v-b*.7,b*.11,u,v,Math.max(b*1.42,r))
        light.addColorStop(0,'#fffbdaca');light.addColorStop(.62,'#ffefcf4f');light.addColorStop(1,'#e097a807')
        ellipse(u,v,r,b,light)
      }
      const mist=c.createLinearGradient(0,y-h*.19,0,y+h*.17)
      mist.addColorStop(0,'#fcd2bcec');mist.addColorStop(1,'#c694b830')
      ellipse(.06*w,y-h*.058,w*1.09,h*.137,mist)
      for(const [u,v,r,b] of strips)ellipse(u,v,r,b,v>y-.1*h?'#ffd3bfac':'#fff6cf87')
      c.restore()
    }
  }
  for(let i=0;i<110;i++){
    const y=rng()*460+475
    const x=rng()*4096,l=rng()*162,h=rng()*3
    for(const edge of [-4096,0,4096])ellipse(x+edge,y,l,h,'#ffe7d823')
  }
  for(let i=0;i<18;i++)cloud(rng()*4096,950+rng()*86,90+rng()*164,37+rng()*61,.22)
  for(const [x,y,w,h] of [[1760,960,229,203],[2745,953,208,251],[1000,980,330,200],[3922,934,286,278],[270,886,200,145],[3190,915,200,117],[1480,938,147,108]])cloud(x,y,w,h,.93)
  return img
}

// Periodic value noise at five scales. The same small tile feeds the
// two wind directions, foam lace and glitter on the wave faces.
export function ripples(){
  const rand=random(412),size=256,field=new Float32Array(size*size)
  for(let n=8,k=.52;n<=128;n*=2,k*=.61){
    const r=Float32Array.from({length:n*n},()=>rand())
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const u=i*n/size,v=j*n/size,a=u|0,b=v|0,X=u-a,Z=v-b
      const x=X*X*(3-2*X),z=Z*Z*(3-2*Z)
      const row=t=>r[t*n+a]*(1-x)+r[t*n+(a+1)%n]*x
      field[j*size+i]+=k*(row(b)*(1-z)+row((b+1)%n)*z)
    }
  }
  const data=new Uint8Array(size*size*4)
  for(let i=0;i<field.length;i++){
    const v=field[i]
    data[i*4]=255*clamp((v-.61)*1.44+.5)
    data[i*4+1]=255*clamp(.5+4*(field[(i+1)%field.length]-v))
    data[i*4+2]=255*clamp(.5+4*(field[(i+size)%field.length]-v))
    data[i*4+3]=255*rand()
  }
  return data
}
