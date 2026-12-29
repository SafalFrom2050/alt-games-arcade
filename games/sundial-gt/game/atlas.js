import {TAU,clamp,paths,landHeight as height,gates} from './island.js'
import {regions,links,convoyColors} from './archipelago.js'
import {calendar,activeMeet,meets} from './voyage.js'
import {destinations as places,views,found,visible,trailRoads,poseAt} from './roads.js'
import {cableGates} from './events.js'

const cream='#fff5d8', mint='#67ffdf', gold='#ffd15d', ink='#092637'
const track=p=>{
  const path=new Path2D()
  for(const [x,z] of p)path.lineTo(x,-z)
  return path
}
const roads=paths.map(r=>track(r.p))
const routes=new WeakMap()
function routePath(r) {
  if(!routes.has(r))routes.set(r,track(r.p))
  return routes.get(r)
}
function line(c,p,color,w) {
  c.lineWidth=w;c.strokeStyle=color;c.stroke(p)
}
function circle(c,x,y,r,color) {
  c.fillStyle=color
  c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function arrow(c,x,y,a,k=1,color=cream) {
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
  c.beginPath();c.moveTo(0,-11);c.lineTo(8,8);c.lineTo(0,5);c.lineTo(-8,8);c.closePath()
  c.lineWidth=3;c.strokeStyle=ink;c.stroke()
  c.fillStyle=color;c.fill();c.restore()
}
function companions(c,g,X,Y,k){
  for(const p of g.peers||[]){
    if(p.sky!==g.sky)continue
    arrow(c,X(p.x),Y(p.z),p.a,k,'#'+convoyColors[p.tone])
  }
}

const terrains=[]
function island(area=0) {
  if(terrains[area])return terrains[area]
  const region=regions[area],n=area?384:576
  const terrain=terrains[area]=document.createElement('canvas')
  terrain.width=terrain.height=n
  const c=terrain.getContext('2d'), pixels=c.createImageData(n,n)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
    const x=region.x+i*1152/n-576,z=region.z+576-j*1152/n,h=height(x,z)
    const light=clamp(1+(height(x-4,z+4)-h)*.087,.7,1.25)
    const k=(i+j*n)*4
    const col=h<0 ? (h>-4?[50,147,150]:h>-10?[30,103,126]:[19,73,100]) :
      h<4?[232,187,115]:area===1?h>88?[98,70,78]:[161,91,64]:area===2?[107,119,146]:area===3?[54,132,103]:area===4?h<9?[215,201,171]:[202,135,78]:x<-160&&z<-100?[175,107,72]:h>53?[105,120,81]:h>26?[115,150,100]:[89,142,106]
    for(let ch=0;ch<3;ch++)pixels.data[k+ch]=col[ch]*(h>0?light:1)
    pixels.data[k+3]=255
  }
  c.putImageData(pixels,0,0)
  return terrain
}

function roadNetwork(c,scale,nav,mini,g) {
  c.lineJoin=c.lineCap='round'
  const known=i=>!paths[i].fork||found(g,9+paths[i].trail)
  if(!mini){
    for(let i=0;i<roads.length;i++)if(known(i))line(c,roads[i],'#13374380',3.5/scale)
  }
  for(let i=0;i<roads.length;i++){
    if(!known(i))continue
    const {kind:gravel,trail,fork}=paths[i]
    if(trail!=null){
      c.setLineDash([6/scale,1.7/scale])
      line(c,roads[i],fork?mint:'#ff9751',(fork?1.5:2.5)/scale)
      c.setLineDash([])
      continue
    }
    if(gravel)c.setLineDash([4/scale,2.3/scale])
    line(c,roads[i],gravel?'#faca8e':mini?'#c6dad6':cream,(gravel?1.35:mini?2.6:1.9)/scale)
    if(gravel)c.setLineDash([])
  }
  if(nav){
    const path=routePath(nav)
    line(c,path,'#01354cdd',6/scale)
    line(c,path,mint,3.6/scale)
  }
}

// Close-up route cards. Draw from the same splines as the actual roads.
export function trailCard(canvas,i,g){
  const route=trailRoads[i],w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(2,window.devicePixelRatio||1)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  const c=canvas.getContext('2d')
  const x=route.p.map(p=>p[0]),z=route.p.map(p=>p[1])
  const l=Math.min(...x),r=Math.max(...x),b=Math.min(...z),t=Math.max(...z)
  const k=clamp(Math.min(w/225,h/95),.45,1)
  const s=Math.min((w-32*k)/(r-l),(h-25*k)/(t-b))
  const X=u=>w*.5+(u-(l+r)*.5)*s,Y=v=>h*.5-(v-(b+t)*.5)*s
  c.scale(ratio,ratio);c.fillStyle='#14475c';c.fillRect(0,0,w,h)
  c.drawImage(island(),X(-576),Y(576),1152*s,1152*s)
  c.fillStyle='#001a3352';c.fillRect(0,0,w,h)
  c.save();c.translate(X(0),Y(0));c.scale(s,s)
  c.globalAlpha=.43;roadNetwork(c,s,null,true,g);c.globalAlpha=1
  const path=routePath(route)
  line(c,path,ink,7*k/s);line(c,path,gold,3.4*k/s)
  c.restore()
  for(const d of route.crests){
    const [u,v]=poseAt(route,d)
    c.save();c.translate(X(u),Y(v));c.scale(k,k)
    circle(c,0,0,9,ink)
    c.beginPath();c.moveTo(-4,2);c.lineTo(0,-3);c.lineTo(4,2)
    c.strokeStyle=gold;c.lineWidth=2.4;c.stroke()
    c.restore()
  }
  const [a,bx,dir]=poseAt(route,0),[u,v]=route.p.at(-1)
  circle(c,X(u),Y(v),6.5*k,ink);circle(c,X(u),Y(v),4.1*k,cream)
  arrow(c,X(a),Y(bx),dir,.8*k)
  if(found(g,9+i)){
    const [x,z]=places[9+i]
    circle(c,X(x),Y(z),5*k,ink);circle(c,X(x),Y(z),3*k,mint)
  }
}

export function miniMap(canvas) {
  const c=canvas.getContext('2d')
  let diameter=0,last=-1,lastNav
  function resize(){
    diameter=canvas.clientWidth
    if(!diameter)return
    canvas.width=canvas.height=Math.ceil(diameter*Math.min(2,window.devicePixelRatio||1))
    last=-1
  }
  function draw(g,now) {
    if(!diameter)resize()
    if(!diameter||now-last<.05&&now>=last&&lastNav===g.nav)return
    last=now;lastNav=g.nav
    const r=diameter*.5, ratio=canvas.width/diameter, scale=r/(g.race?93:117)
    c.setTransform(ratio,0,0,ratio,0,0)
    c.clearRect(0,0,diameter,diameter)
    c.save();c.translate(r,r*1.15);c.rotate(-g.a);c.scale(scale,scale)
    c.translate(-g.x,g.z)
    roadNetwork(c,scale,g.nav?.route,true,g)
    if(g.run){
      for(const {pose} of g.run.gates.slice(g.run.next+1,g.run.next+4))circle(c,pose[0],-pose[1],2.6/scale,cream)
    }else if(!g.rally&&!g.race){
      for(const e of calendar){
        if(e.id==='hour')continue
        const [x,z]=e.track.p[0]
        if(Math.hypot(x-g.x,z-g.z)>130)continue
        c.fillStyle=gold;c.fillRect(x-3/scale,-z-3/scale,6/scale,6/scale)
      }
      for(const m of meets)if(activeMeet(g,m))circle(c,m.p[0],-m.p[1],3.8/scale,'#ff83c5')
      for(let i=0;i<places.length;i++){
        if(i>=8&&i<11&&!found(g,i)&&g.nav?.goal!==i)continue
        const [x,z]=places[i]
        circle(c,x,-z,4.9/scale,ink)
        circle(c,x,-z,3.2/scale,found(g,i)?gold:cream)
      }
    }
    for(const peer of g.peers||[]){
      if(peer.sky!==g.sky)continue
      const dx=peer.x-g.x,dz=peer.z-g.z,range=Math.hypot(dx,dz)
      const color='#'+convoyColors[peer.tone]
      if(range>83){
        const x=g.x+dx/range*83,y=-g.z-dz/range*83
        circle(c,x,y,5.4/scale,ink);circle(c,x,y,3.7/scale,color)
      }else arrow(c,peer.x,-peer.z,peer.a,.69/scale,color)
    }
    const goal=g.run?g.run.gates[g.run.next]?.pose:g.nav?.key?g.nav.route.p.at(-1):g.race?cableGates[g.race.next]?.pose:g.rally?gates[g.phase]:g.nav?.offroad!=null?g.nav.route.p.at(-1):places[g.nav?.goal]
    if(goal){
      circle(c,goal[0],-goal[1],6/scale,ink)
      circle(c,goal[0],-goal[1],4.5/scale,gold)
      circle(c,goal[0],-goal[1],2/scale,ink)
    }
    c.restore()
    arrow(c,r,r*1.15,0,.84)
    const X=r-Math.sin(g.a)*(r-9),Y=r-Math.cos(g.a)*(r-9)
    circle(c,X,Y,7,ink)
    c.fillStyle=cream;c.font='bold 9px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillText('N',X,Y)
  }
  return {draw,resize}
}

export function atlas(canvas,g,passport,selection,onChoose) {
  let pins=[]
  function draw() {
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    const c=canvas.getContext('2d'), side=Math.min(w*1.06,h*1.075)
    const area=selection.area,region=regions[area],scale=side/1152,ox=w*.5+(area?-region.x:24)*scale,oy=h*.5+(area?region.z:12)*scale
    const X=x=>ox+x*scale,Y=z=>oy-z*scale
    c.setTransform(ratio,0,0,ratio,0,0)
    c.fillStyle='#134964';c.fillRect(0,0,w,h)
    c.drawImage(island(area),X(region.x)-side/2,Y(region.z)-side/2,side,side)
    c.save();c.translate(ox,oy);c.scale(scale,scale)
    roadNetwork(c,scale,selection.route,false,g)
    c.restore()
    const small=side<355, size=small?11:Math.min(15,side/30)
    pins=[]
    const seen=i=>found(g,i)
    const ids=area?places.map((p,i)=>p[4]===area?i:-1).filter(i=>i>=0):[2,1,3,0,4,7,5,6,8,9,10].filter(i=>visible(g,i))
    // Keep the three central labels clear of each other, even on 320 px
    // screens. Names and pins are both hit targets in the same CSS pixels.
    const occupied=ids.map(i=>[X(places[i][0]),Y(places[i][1]),8,8])
    occupied.push([X(g.x),Y(g.z),10,10],[19,22,10,14],[w-27,h-15,25,12])
    const preferred=[0,1,2,0,0,0,1,1,1]
    c.font='800 '+size+'px Arial'
    for(const i of ids) {
      const [a,b,title]=places[i], x=X(a),y=Y(b), hot=selection.goal===i
      const name=i===8&&!g.secret?'?':title
      const tw=c.measureText(name).width+10,hw=tw/2,hh=size/2+3
      const gap=hh+11
      const offsets=[[0,-gap],[0,gap],[-hw-11,0],[hw+11,0]]
      for(const dir of [-1,1]){
        for(const dx of [-.55,.55,-1,1]){
          offsets.push([hw*dx,dir*gap],[hw*dx,dir*(gap+size+8)])
        }
      }
      // Tiny viewports sometimes need two additional rows at the edges.
      for(let dy=-4;dy<=4;dy++){
        for(let dx=-3;dx<=3;dx++)offsets.push([dx*hw*.64,dy*gap])
      }
      let tx,ty,best=Infinity
      for(let k=0;k<offsets.length;k++){
        const u=clamp(x+offsets[k][0],hw+4,w-hw-4)
        const v=clamp(y+offsets[k][1],hh+3,h-hh-3)
        let cost=k===preferred[i]?0:Math.hypot(u-x,v-y)+k*.3
        for(const [px,py,bw,bh] of occupied){
          const overlapX=hw+bw+1.5-Math.abs(u-px),overlapY=hh+bh+1.5-Math.abs(v-py)
          if(overlapX>0&&overlapY>0)cost+=100+overlapX*overlapY
        }
        if(cost<best){best=cost;tx=u;ty=v}
      }
      if(Math.hypot(Math.max(0,Math.abs(tx-x)-hw),Math.max(0,Math.abs(ty-y)-hh))>15){
        c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.strokeStyle=ink;c.lineWidth=2;c.stroke()
      }
      occupied.push([tx,ty,hw,hh])
      pins.push({x,y,tx,ty,tw,i})
      c.fillStyle=hot?mint:'#082434eb'
      c.beginPath();c.roundRect(tx-tw/2,ty-size*.5-3,tw,size+6,5);c.fill()
      c.fillStyle=hot?ink:seen(i)?gold:cream;c.textAlign='center';c.textBaseline='middle'
      c.fillText(name,tx,ty+.6)
      circle(c,x,y,hot?8:6,ink)
      circle(c,x,y,hot?6:4,hot?mint:seen(i)?gold:cream)
      if(seen(i))circle(c,x,y,1.7,ink)
    }
    companions(c,g,X,Y,.86)
    arrow(c,X(g.x),Y(g.z),g.a,.94)
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=cream;c.font='900 11px Arial'
    c.fillText('N',19,14)
    c.beginPath();c.moveTo(19,22);c.lineTo(23,34);c.lineTo(19,31);c.lineTo(15,34);c.fill()
    c.textAlign='right';c.fillText('100 m',w-11,h-21)
    c.fillRect(w-11-100*scale,h-13,100*scale,2)
    canvas.setAttribute('aria-label',region.name+' map. Choose a place using the destination list.')
  }
  canvas.addEventListener('click',event=>{
    const bounds=canvas.getBoundingClientRect(),x=event.clientX-bounds.left,y=event.clientY-bounds.top
    let best,near=23
    for(const p of pins) {
      const d=Math.min(Math.hypot(p.x-x,p.y-y),Math.hypot(Math.max(0,Math.abs(p.tx-x)-p.tw/2),p.ty-y))
      if(d<near){near=d;best=p.i}
    }
    if(best!=null)onChoose(best)
  })
  const resize=new ResizeObserver(draw)
  resize.observe(canvas)
  draw()
  return {draw,dispose:()=>resize.disconnect()}
}

const cache=[]
function silhouette(i){
 if(cache[i])return cache[i]
 const canvas=document.createElement('canvas'),n=158
 canvas.width=canvas.height=n
 const c=canvas.getContext('2d'),r=regions[i]
 const data=c.createImageData(n,n)
 for(let j=0;j<n;j++)for(let k=0;k<n;k++){
  const x=r.x+6.4*(k-n/2),z=r.z-6.4*(j-n/2),h=height(x,z)
  if(h< -7)continue
  const shade=clamp(.74+(height(x-9,z+9)-h)*.026,.51,1)
  const offset=(k+j*n)*4
  for(let p=0;p<3;p++)data.data[offset+p]=h<0?[43,161,169][p]:h<4?[253,224,172][p]:parseInt(r.ink.slice(1+p*2,3+p*2),16)*shade
  data.data[offset+3]=h<0?186:255
 }
 c.putImageData(data,0,0)
 cache[i]=canvas
 return canvas
}

export function seaChart(canvas,g,area,choose){
 let pins=[]
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1)
  canvas.width=w*dpr;canvas.height=h*dpr
  const c=canvas.getContext('2d'),small=Math.min(w,h)<320
  const k=Math.min((w-(small?54:85))/3160,(h-23)/3850)
  const X=x=>w/2+x*k,Y=z=>h/2-z*k-6
  c.setTransform(dpr,0,0,dpr,0,0)
  c.fillStyle='#0c4963';c.fillRect(0,0,w,h)
  c.strokeStyle='#fefcf013';c.lineWidth=1
  for(let i=-6;i<=6;i++){
   c.beginPath();c.moveTo(X(590*i),0);c.lineTo(X(590*i),h)
   c.moveTo(0,Y(590*i));c.lineTo(w,Y(590*i));c.stroke()
  }
  c.save();c.translate(X(0),Y(0));c.scale(k,k)
  for(const b of links){
   if(b.span==='tunnel')c.setLineDash([5/k,3/k])
   line(c,track(b.way),'#95e4ef',2/k)
   c.setLineDash([])
  }
  c.restore()
  const d=1011*k
  pins=[]
  regions.forEach(({x,z,ink:accent,name},i)=>{
    const u=X(x),v=Y(z)
    if(i===area){
     circle(c,u,v,d*.55,'#53f5da29')
     c.beginPath();c.arc(u,v,d*.55,0,TAU);c.strokeStyle=mint;c.lineWidth=1.6;c.stroke()
    }
    c.drawImage(silhouette(i),u-d/2,v-d/2,d,d)
    c.save();c.translate(X(0),Y(0));c.scale(k,k)
    c.globalAlpha=.73
    for(let j=0;j<paths.length;j++){
     const p=paths[j]
     if(p.fork||Math.hypot(p.p[0][0]-x,p.p[0][1]-z)>480||Math.hypot(p.p.at(-1)[0]-x,p.p.at(-1)[1]-z)>480)continue
     line(c,roads[j],ink,.96/k)
    }
    c.restore()
    const size=small?10.5:13
    c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle'
    const tw=c.measureText(name).width+12
    const tx=clamp(u,tw/2+2,w-tw/2-2),ty=Math.min(h-size*.5-6,v+d*.45+5-((i===2||i===3)&&1440*k<92?size+10:0))
    c.beginPath();c.roundRect(tx-tw/2,ty-size*.5-4,tw,size+8,6);c.fillStyle=i===area?mint:ink;c.fill()
    c.fillStyle=i===area?ink:cream;c.fillText(name,tx,ty+.5)
    pins.push([u,v,tx,ty,tw/2])
  })
  companions(c,g,X,Y,.66)
  arrow(c,X(g.x),Y(g.z),g.a,.71)
 }
 canvas.addEventListener('click',e=>{
  const b=canvas.getBoundingClientRect()
  const x=e.clientX-b.left,y=e.clientY-b.top
  const hits=pins.map(([u,v,a,h,len],i)=>[i,Math.min(Math.hypot(x-u,y-v),Math.hypot(Math.max(0,Math.abs(x-a)-len),y-h))])
  if(hits.length)choose(hits.sort((a,b)=>a[1]-b[1])[0][0])
 })
 const resize=new ResizeObserver(draw)
 resize.observe(canvas)
 draw()
 return {draw,dispose:()=>resize.disconnect()}
}

// A miniature of the actual drive, with distinct start and finish dots.
export function routeSketch(canvas,route,area){
 const w=canvas.width=440,h=canvas.height=184
 const c=canvas.getContext('2d')
 const l=Math.min(...route.p.map(p=>p[0])),r=Math.max(...route.p.map(p=>p[0]))
 const b=Math.min(...route.p.map(p=>p[1])),t=Math.max(...route.p.map(p=>p[1]))
 const s=Math.min((w-70)/(r-l||1),(h-47)/(t-b||1))
 const X=x=>w*.5+(x-(l+r)/2)*s,Y=z=>h*.5-(z-(t+b)/2)*s
 const {x,z,ink:accent}=regions[area]
 c.fillStyle='#13455e';c.fillRect(0,0,w,h)
 if(route.length<3000)c.drawImage(island(area),X(x-576),Y(z+576),1152*s,1152*s)
 else regions.forEach(({x,z},i)=>c.drawImage(silhouette(i),X(x-506),Y(z+506),1012*s,1012*s))
 c.fillStyle='#061a3296';c.fillRect(0,0,w,h)
 c.save();c.translate(X(0),Y(0));c.scale(s,s);c.lineJoin='round'
 for(let i=0;i<paths.length;i++)if(!paths[i].fork)line(c,roads[i],'#ffffff3d',1.9/s)
 line(c,routePath(route),ink,14/s);line(c,routePath(route),accent,7/s);c.restore()
 for(const [p,col] of [[route.p[0],cream],[route.p.at(-1),mint]]){
  circle(c,X(p[0]),Y(p[1]),12,ink);circle(c,X(p[0]),Y(p[1]),8,col)
 }
}
