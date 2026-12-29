import {abs,max,min,sin,cos,TAU,PI,clamp,dist,random,floorAt,bearing,turn} from './yard.js'
const yellow='#ffe263',cream='#fff5d0',dark='#103531',green='#81ffdb',red='#ff6748'
export function atmosphere(ctx){
  const c=ctx,rng=random(436)
  let particles=[],age=0
  const dust=Array.from({length:214},()=>[rng()*19,rng()*11,rng()*19,rng()])
  function disc(x,y,r,color,outline=0){
    c.beginPath();c.arc(x,y,r,0,TAU)
    if(outline){c.lineWidth=outline;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function glow(x,y,r,color,k){
    const grad=c.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,color);grad.addColorStop(1,color+'00')
    c.globalAlpha=k;disc(x,y,r,grad);c.globalAlpha=1
  }
  function star(x,y,r,color,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color
    c.beginPath()
    for(let i=0;i<8;i++){
      const a=i*PI/4,k=i%2?r*.27:r
      c.lineTo(sin(a)*k,cos(a)*k)
    }
    c.fill();c.restore()
  }
  function label(x,y,s,col=cream){
    c.font='900 12px "Trebuchet MS",system-ui';c.textAlign='center';c.textBaseline='middle'
    const l=c.measureText(s).width
    c.fillStyle='#0a292bdf'
    c.beginPath();c.roundRect(x-l/2-7,y-10,l+14,21,10);c.fill()
    c.fillStyle=col;c.fillText(s,x,y)
  }
  function puff(g,dt,cam,w,h){
    if(g.t<age)particles=[]
    age=g.t
    for(const e of g.events){
      const spec={hit:[10,red],pop:[17,cream],pick:[9,yellow],jump:[4,cream],star:[24,yellow],win:[51,green],splash:[18,'#8aecfc'],crack:[22,yellow],craft:[17,green],step:[1,'#f1b260'],trot:[2,'#f8b965'],block:[10,green],land:[5,cream],boost:[14,green]}[e.id]
      if(!spec)continue
      for(let j=0;j<spec[0]&&particles.length<124;j++){
        const a=TAU*rng(),speed=.43+rng()*2.4
        particles.push({x:e.x,y:e.y,z:e.z,vx:sin(a)*speed,vz:cos(a)*speed,vy:1+rng()*3,age:0,k:rng()*.35+.26,color:spec[1]})
      }
    }
    for(const p of particles){
      p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=dt*9.4
      const a=cam.project(p.x,p.y,p.z)
      if(a.d<.4)continue
      c.globalAlpha=clamp(1-p.age/p.k)
      star(a.x,a.y,min(8,a.k*.064),p.color,p.age*10)
    }
    c.globalAlpha=1
    particles=particles.filter(p=>p.age<p.k)
  }
  function weather(g,cam,t,w,h){
    if(!g.under&&g.dark<1&&g.rain<1){
      const b=turn(cam.angle,-.56),u=w*.5+sin(b)*h*.85
      c.save();c.globalCompositeOperation='screen'
      c.globalAlpha=clamp(1-abs(b)*.48)*(1-g.dark)*(1-g.rain)
      for(let i=0;i<11;i++){
        const x=u+(.16+.39*sin(i*17)+sin(t*.21+i)*.076)*h
        const r=h*(.02+.043*sin(i*3.7)**2),L=h*(.54+.32*sin(i*11)**2)
        const f=c.createLinearGradient(x,0,x+.49*L,L)
        f.addColorStop(0,'#fffbd535');f.addColorStop(1,'#fff6bf00')
        c.fillStyle=f
        c.beginPath();c.moveTo(x,0);c.lineTo(x+r,0);c.lineTo(x+.49*L+r*1.95,L);c.lineTo(x+.49*L,L);c.fill()
      }
      glow(u,-h*.145,h*.68,'#ffef9b',.43*(1-g.dark)*(1-g.rain)*clamp(1-abs(b)*.49))
      c.restore()
    }
    for(const [X,Y,Z,k] of dust){
      const x=X+19*Math.round((g.x-X)/19),z=Z+19*Math.round((g.z-Z)/19)
      const p=cam.project(x+sin(t*k+Y),Y+sin(t*.72+X)*.42,z+.28*cos(X*t*.08))
      if(p.d<1.2||p.x<0||p.x>w||p.y<0||p.y>h)continue
      const a=.5+.45*sin(t*1.28+X)
      const r=min(3,p.k*.027)
      const bright=g.under||g.dark>.5
      if(bright)glow(p.x,p.y,r*5,yellow,a*.58)
      c.globalAlpha=a;disc(p.x,p.y,r,bright?yellow:'#fff9ce');c.globalAlpha=1
    }
    if(g.rain&&!g.under){
      c.globalAlpha=g.rain
      c.strokeStyle='#bdedff9e';c.lineWidth=1.1;c.beginPath()
      for(const [x,y,z,k] of dust){
        const a=(x/19*w+2*w-t*110%w)%w,b=(y/11*h+t*(640+z*17))%h
        c.moveTo(a,b);c.lineTo(a-3,b+12+k*16)
      }
      c.stroke();c.globalAlpha=1
    }
    const r=max(w,h)*.65,f=c.createRadialGradient(w/2,h/2,r*.31,w/2,h/2,r)
    f.addColorStop(0,'#00232700');f.addColorStop(1,g.hurt>1?'#f62523bf':g.under?'#0b0417c2':'#072a2862')
    c.fillStyle=f;c.fillRect(0,0,w,h)
  }
  function ground(g,cam,p,r,col,fill=false){
    c.beginPath()
    for(let i=0;i<=42;i++){
      const a=i*TAU/42,x=p.x+cos(a)*r,z=p.z+sin(a)*r,b=cam.project(x,floorAt(x,z,g.under)+.08,z)
      if(b.d<.12&&fill)return
      c.lineTo(clamp(b.x,-3000,5000),clamp(b.y,-3000,5000))
    }
    if(fill){c.fillStyle=col+'4a';c.fill()}
    c.strokeStyle=col;c.lineWidth=2.6;c.stroke()
  }
  function combat(g,cam,t,w,h){
    for(const e of g.enemies){
      if(e.under!==g.under||!e.hp||dist(e,g)>10)continue
      const pos=cam.project(e.x,floorAt(e.x,e.z,g.under)+e.size*1.36+e.jump,e.z)
      if(pos.d>1.22){
        const y=max(32,pos.y),l=e.boss?97:37
        c.fillStyle=dark;c.fillRect(pos.x-l/2-2,y-2,l+4,9)
        c.fillStyle=red;c.fillRect(pos.x-l/2,y,l*e.hp/e.max,5)
        if(e.state==='wind'||e.state==='leap'){
          label(pos.x,y-18,e.wave?'Leap the wave':'Dodge!',yellow)
        }
      }
      if(e.state==='wind'||e.state==='leap')ground(g,cam,{x:e.tx,z:e.tz},e.range,red,true)
    }
    for(const b of g.bolts){
      const p=cam.project(b.x,b.y,b.z);if(p.d>0){glow(p.x,p.y,15,yellow,.67);disc(p.x,p.y,5,cream)}
    }
    for(const p of g.waves)if(p.r>0)ground(g,cam,p,p.r,'#ffdd99')
    for(const p of g.drops){
      if(p.life>0){
        ground(g,cam,p,1.29,red,true)
        ground(g,cam,p,p.life,cream)
        const q=cam.project(p.x,floorAt(p.x,p.z)+.2+8.1*p.life,p.z)
        if(q.d>.5){
          const r=min(q.k*.55,96)
          disc(q.x,q.y,r,'#4cbfea9d');disc(q.x,q.y,r,'#abffff',2);disc(q.x-.27*r,q.y-.45*r,r*.22,cream)
        }
      }else{
        const a=cam.project(p.x,floorAt(p.x,p.z)+.3,p.z)
        if(a.d<.56)continue
        const r=min(17,a.k*.15)
        disc(a.x,a.y,r,'#58e4f2');disc(a.x-r*.3,a.y-r*.3,r*.31,cream)
      }
    }
  }
  function guide(g,cam,t,w,h,o){
    const p=o.p
    if(!p)return
    const flight=!!o.y,d=dist(g,p)
    const y=o.y??((g.zone?(g.zone==='glass'?1:.17):floorAt(p.x,p.z,g.under))+min(3.28,1.56+d*.062))
    const q=cam.project(p.x,y,p.z),a=turn(cam.angle,bearing(g,p))
    const high=flight?y-g.y-.83:0
    const top=h>w?152:83
    if(flight){
      const dy=Math.round(abs(high)*10)/10
      label(w*.5+min(w*.235,108),h*.59,dy<.7?'Level':(high>0?'Lift ':'Dive ')+dy,dy<.7?green:yellow)
    }
    if((q.d<.4||q.x<29||q.x>w-29||q.y<top-45||q.y>h*.89)&&d>1.6){
      const x=clamp(w*.5+sin(a)*w*.87,31,w-31),y=clamp(h*.43-cos(a)*h*.25,top,h*.68)
      c.save();c.translate(x,y);c.rotate(a);disc(0,0,17,dark)
      c.beginPath();c.moveTo(0,-10);c.lineTo(9,8);c.lineTo(0,4);c.lineTo(-9,8);c.fillStyle=yellow;c.fill();c.restore()
    }else if(q.d>.4&&(!g.battle||g.threads)){
      const x=q.x,Y=q.y+sin(t*4)*2
      const y=flight?Y-min(3*q.k,60):Y
      c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle=dark;c.strokeStyle=yellow;c.lineWidth=2.6
      c.beginPath();c.roundRect(-9,-9,18,18,3);c.fill();c.stroke();c.restore()
      star(x,y,6,yellow)
    }
  }
  function stick(w,h,s,o){
    const r=s?.r??clamp(min(w,h)*.103,34,60),x=s?.x??o.left+r+17,y=s?.y??h-o.bottom-r-17
    c.globalAlpha=s?1:.78
    disc(x,y,r,'#12393280');disc(x,y,r,'#fff9cc95',1.8)
    for(const k of [0,1,2,3]){
      c.save();c.translate(x,y);c.rotate(k*PI*.5);c.strokeStyle='#fffee9';c.lineWidth=2.4;c.beginPath()
      c.moveTo(-5,8-r);c.lineTo(0,4-r);c.lineTo(5,8-r);c.stroke();c.restore()
    }
    const u=x+(s?.dx||0),v=y+(s?.dy||0)
    disc(u,v,r*.49,'#fff9d69e');disc(u,v,r*.49,cream,2)
    c.globalAlpha=1
  }
  return function paint(g,cam,t,dt,w,h,o){
    c.clearRect(0,0,w,h)
    weather(g,cam,t,w,h);puff(g,dt,cam,w,h)
    if(o.title||o.preview)return
    if(!g.zone)combat(g,cam,t,w,h)
    if(g.spray){
      c.lineWidth=5;c.strokeStyle=green;c.beginPath()
      c.arc(w*.5,h*.54,23,-PI/2,TAU*g.spray/.78-PI/2);c.stroke()
    }
    if(g.finale||g.burst){
      for(let j=0;j<56;j++){
        const a=sin(j*58.78)*246.35,b=cos(31.97*j)*39.35
        star((a-Math.floor(a))*w,h*(1-((g.finale||g.burst)*(.17+j%5*.042)+b-Math.floor(b))%1),3+j%8,j%2?yellow:cream,t+j)
      }
      return
    }
    guide(g,cam,t,w,h,o.aim);stick(w,h,o.stick,o)
  }
}
