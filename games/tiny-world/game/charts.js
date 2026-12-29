import {TAU,sin,cos,random} from './yard.js'
import {channel,weirs,gap,whirls,streamPoint,beads,bottle,landing,lenses,flowers,lit,seed,boards,bee} from './rain.js'

export function chart(canvas,g,goal){
  const c=canvas.getContext('2d'),river=g.zone==='river',a=g.archive,rng=random(873)
  const dx=river?13:12,dz=river?5.7:12
  const X=x=>224+x*dx,Y=z=>224+dz*(z+(river?-9:37.8))
  const ink='#123c3c',gold='#ffd35c',sea='#158087'
  c.fillStyle=river?'#427951':sea;c.fillRect(0,0,448,448)
  function dot(p,r,color,text=''){
    const x=X(p.x),y=Y(p.z)
    c.beginPath();c.arc(x,y,r,0,TAU)
    c.fillStyle=color;c.fill();c.lineWidth=3;c.strokeStyle=ink;c.stroke()
    if(text){
      c.font='bold 18px sans-serif';c.textAlign='center';c.textBaseline='middle'
      c.fillStyle=ink;c.fillText(text,x,y+1)
    }
  }
  function bar(x,z,u,v,color,w){
    c.beginPath();c.moveTo(X(x),Y(z));c.lineTo(X(u),Y(v))
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  if(river){
    for(let i=0;i<240;i++){
      c.fillStyle=i%2?'#367554':'#639444'
      c.beginPath();c.arc(rng()*448,rng()*448,5+rng()*22,0,TAU);c.fill()
    }
    for(const w of [214,197]){
      c.lineWidth=w;c.strokeStyle=w===214?'#d39859':sea;c.beginPath()
      for(let z=-33;z<=51;z++)c.lineTo(X(channel(z)),Y(z))
      c.stroke()
    }
    weirs.forEach((z,i)=>{
      for(const s of [-1,1])bar(channel(z)+s*7.6,z,gap(i,g.t)+s*2.14,z,'#ff6539',9)
    })
    for(const [x,z] of whirls)dot(streamPoint(x,z),8,'#d5363c')
    beads.forEach((p,i)=>{if(!(a.pearls&1<<i))dot(p,8,'#ffbade')})
    for(let i=0;i<3;i++)if(!(a.mail&1<<i))dot(bottle(i,g.t),15,gold,i+1)
    dot(landing,15,'#c3ffab','⚓')
  }else{
    for(const [x,z,w,h] of boards){
      c.fillStyle='#d9a65e';c.fillRect(X(x),Y(z),w*dx,h*dz)
    }
    lenses.forEach((p,i)=>{
      const r=a.lenses[i]*TAU/4
      bar(p.x,p.z,p.x+3*sin(r),p.z-3*cos(r),ink,7)
      dot(p,16,i<lit(a)?'#7effba':gold,['I','II','III'][i])
    })
    flowers.forEach((p,i)=>dot(p,16,['#ff7756','#ffdd2d','#75dbff'][i],i+1))
    dot(landing,14,'#d4ffae','⚓');dot(seed,17,'#fffbe6','✶');dot(bee,14,'#ffce44','B')
  }
  c.lineWidth=5;c.strokeStyle=gold
  c.beginPath();c.arc(X(goal.x),Y(goal.z),22,0,TAU);c.stroke()
  c.lineWidth=3;c.strokeStyle=ink;c.fillStyle='#fffed4'
  c.save();c.translate(X(g.x),Y(g.z));c.rotate(g.yaw)
  c.beginPath();c.moveTo(0,-17);c.lineTo(11,12);c.lineTo(0,8);c.lineTo(-11,12)
  c.closePath();c.fill();c.stroke();c.restore()
  c.font='bold 23px sans-serif';c.textAlign='center';c.fillText('↑ N',42,34)
}
