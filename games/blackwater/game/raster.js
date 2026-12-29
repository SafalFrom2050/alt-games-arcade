import {sin,cos,clamp,TAU,mix} from './sea.js'
// Canvas 2D backup for browsers without WebGL. Reuse the camera, low-detail
// meshes, wind and all gameplay. Use painter order at a capped resolution.
export function raster(canvas,sky){
  const ctx=canvas.getContext('2d',{alpha:false})
  return (c,g,items)=>{
    const w=canvas.width,h=canvas.height,s=w/c.w,F=c.f*s,H=c.horizon*s
    ctx.setTransform(1,0,0,1,0,0)
    ctx.fillStyle='#5bbfe1';ctx.fillRect(0,0,w,h)
    const tile=F*TAU
    for(let i=-1;i<=1;i++)ctx.drawImage(sky,w*(.5+c.shift)-F*c.a+tile*(i-.5),H-tile/4,tile,tile/4+1)
    const grad=ctx.createLinearGradient(0,H,0,h)
    grad.addColorStop(0,'#62d6d9');grad.addColorStop(.26,'#0896b3');grad.addColorStop(1,'#073451')
    ctx.fillStyle=grad;ctx.fillRect(0,H,w,h-H)
    for(let i=0;i<560;i++){
      const x=(.5+sin(i*18.42)*.54)*w,y=H+(h-H)*(i/560)**2
      ctx.fillStyle=i%3?'#66fff529':'#eaffe585'
      ctx.fillRect(x+sin(g.t+i)*13,y+3*cos(g.t+i*1.2),5+i*.047,1+i*.004)
    }
    const tris=[]
    for(const {mesh:data,x,y,z,a,pitch,roll,scale,paint} of items){
      const S=sin(a),C=cos(a),R=sin(roll),P=sin(pitch)
      const reef=x===g.p.x&&z===g.p.z?1-(g.sails??1):0
      const v=i=>{
        const flag=data[i+8]
        let u=data[i+1]
        if(reef&&flag>10)u+=reef*data[i+7]*(flag>=11?(Math.floor(flag)-11)*.78/64:flag===10.5?1:(flag-10)*32)
        const X=data[i]-u*R,Y=u+data[i]*R+data[i+2]*P,Z=data[i+2]-u*P
        return c.project(x+scale*(X*C+Z*S),y+Y*scale,z+scale*(Z*C-X*S))
      }
      for(let i=0;i<data.length;i+=27){
        const a=v(i),b=v(i+9),u=v(i+18)
        if(!a||!b||!u||a.y>c.h+40||a.x>c.w+60||a.x< -60)continue
        if(Math.abs((b.x-a.x)*(u.y-a.y)-(u.x-a.x)*(b.y-a.y))*s*s<.37)continue
        const k=clamp(a.d/680)*.85
        const tint=data[i+6]>=0?[[216,51,43],[38,139,134],[44,32,65],[255,221,175],[110,49,128],[245,109,31]][paint]:[255,255,255]
        const channel=j=>Math.round(mix(data[i+3+j]*tint[j],j===0?145:214,k))
        tris.push({a,b,u,d:a.d+b.d+u.d,fill:'rgb('+channel(0)+','+channel(1)+','+channel(2)+')'})
      }
    }
    ctx.setTransform(s,0,0,s,0,0)
    tris.sort((a,b)=>b.d-a.d)
    ctx.lineWidth=.66/s
    for(const {a,b,u,fill} of tris){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(u.x,u.y);ctx.closePath()
      ctx.fillStyle=ctx.strokeStyle=fill;ctx.fill();ctx.stroke()
    }
    ctx.fillStyle='rgba(17,36,60,'+clamp(.48*g.storm)+')';ctx.fillRect(0,0,c.w,c.h)
  }
}
