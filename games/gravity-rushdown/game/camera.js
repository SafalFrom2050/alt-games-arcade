import {radius,axle} from './chassis.js'
import {clamp,line,lane,ground,surface,lipAt,height,mix,smooth,TAU,random} from './trails.js'
import {drawRider} from './rider.js'
import {Mesh,unit,dot,cross,sub,add,mul,sun} from './mesh.js'
import {segment,survey,movement,SPAN} from './valley.js'
import {sampleTape,key} from './ride.js'
import {sampleRival} from './replay.js'

import {common,vScene,fScene,vSky,fSky,fDepth,panorama,skies} from './light.js'

function noise(gl){
  const n=256,r=random(519)
  const data=new Uint8Array(n*n*4)
  function octave(w,x,y){
    const i=Math.floor(x),j=Math.floor(y)
    const at=(p,q)=>data[4*((p%w)+(q%w)*n)]/255
    return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j)
  }
  for(let i=0;i<data.length;i+=4)data[i]=r()*256
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(x+y*n)*4
    const o=w=>octave(w,x*w/n,y*w/n)
    data[i+1]=255*(.42*o(64)+.34*o(128)+.24*o(32))
    data[i+2]=255*(.24*o(16)+.5*o(8)+.19*o(32)+.07*o(64))
    const vein=Math.abs(.58*o(27)+.29*o(58)+.13*o(119)-.5)
    data[i+3]=255*clamp(1.01-vein*3.9)
  }
  const tex=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
function shadowMap(gl){
  const n=1024,frame=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
  const buffer=gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,buffer)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  const tex=gl.getParameter(gl.TEXTURE_BINDING_2D)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
  const valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  return valid?frame:null
}
function program(gl,vs,fs){
  const p=gl.createProgram()
  for(const [type,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type)
    gl.shaderSource(s,'precision highp float;\n'+common+code)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s)
    gl.deleteShader(s)
  }
  for(const [i,name] of ['point','color','surface'].entries())gl.bindAttribLocation(p,i,name)
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const uniforms={}
  for(const k of ('origin rightV upV dir scale shift focus rider rivalA rivalB tangent haze clock skyHigh sunTint sunRay clouds cool climate grain depth reach shadowed shadePass ghost').split(' '))uniforms[k]=gl.getUniformLocation(p,k)
  return {p,...uniforms}
}
export function view(g,r,t,aspect,kind){
  const {x,y,z}=r
  const path=p=>lane(g.m,p,r.alt)
  const ahead=r.look??Math.atan((path(z+10)-path(z-4))/14)
  const fall=r.grade??clamp((height(g.m,z+21)-height(g.m,z-8))/29,-.34,0)
  const speed=clamp((r.speed-4)/21)
  const portrait=smooth(1.42,.48,aspect)
  const air=clamp((y-ground(g.m,z,x))*.135)
  let yaw=ahead*.82+.18*r.yaw,span=3.89+portrait*.31+.22*speed+.68*air
  let offset=.61+r.lean*.31+(r.orbit||0)*1.44
  let vertical=2.13-fall*2.05+.086*r.tuck+air*.36+(r.heave||0)
  let angle=-.154+fall*.54-.071*air-.016*r.sag
  let fov=.51+speed*.131+.195*portrait+(r.impulse||0)
  let roll=r.lean*.087
  if(kind==='play'&&r.wipe){
    const fall=smooth(1,.57,r.wipe)
    vertical-=fall*.46
    roll+=fall*.078*(r.lean<0?-1:1)
    angle-=fall*.069
    span-=fall*.38
    fov+=fall*.034
  }
  if(kind==='title'||kind==='shop'){
    const shop=kind==='shop'
    yaw=r.yaw+(shop?r.inspection??1.1:1.02)+Math.cos(t*.61)*(shop?.095:.24)
    span=shop?3.91:3.24+portrait*.52
    offset=0;vertical=shop?1.23:1.03
    angle=shop?-.093:-.032
    fov=shop?.354:.409
    roll=shop?.009:.045
  }
  if(kind==='replay'&&!g.camera){
    yaw+=.99*Math.cos(t*.78)
    span=3.94+air*.94
    vertical=1.78+air
    angle=-.22-.12*air
    roll*=.4
  }
  if(kind==='replay'&&g.camera===2){
    yaw=r.yaw+1.39
    span=3.16+portrait*.68+air*.44
    vertical=1.48+air*.91
    offset=0
    angle=-.173-.18*air
    fov=.507+portrait*.246
    roll=0
  }
  if(kind==='replay'&&g.camera===3){
    yaw=ahead*.86+r.yaw*.14
    span=5.41+air
    vertical=6.47+air*2.8
    offset=-1.65
    angle=-.711-.12*air
    fov=.513+portrait*.21
    roll=.012
  }
  const right=[Math.cos(yaw),0,-Math.sin(yaw)]
  const forward=[Math.sin(yaw),0,Math.cos(yaw)]
  const origin=add(add([x,y+vertical,z],mul(forward,-span)),mul(right,offset))
  if(kind==='play'||kind==='replay'){
    const minimum=ground(g.m,origin[2],origin[0])+.94
    if(origin[1]<minimum){
      angle=kind==='replay'?-Math.atan2(minimum-y-.85,span):angle-(minimum-origin[1])*.124
      origin[1]=minimum
    }
  }
  let pan=-Math.atan2(offset,span)*.83
  const dir=[Math.sin(yaw+pan)*Math.cos(angle),Math.sin(angle),Math.cos(yaw+pan)*Math.cos(angle)]
  const rightV=unit(cross([Math.sin(roll),Math.cos(roll),0],dir))
  return {origin,rightV,upV:cross(dir,rightV),dir,scale:[1/(fov*aspect),1/fov],shift:[0,0]}
}
export function project(cam,p,w,h){
  const v=sub(p,cam.origin),z=dot(v,cam.dir)
  if(z<.15)return null
  return [(.5+.5*(dot(v,cam.rightV)*cam.scale[0]/z+cam.shift[0]))*w,(.5-.5*(dot(v,cam.upV)*cam.scale[1]/z+cam.shift[1]))*h,z]
}

// A lens shift keeps verticals straight when the rider is displayed to
// one side of a panel. Refit the visible silhouette, including tyres and
// visor, as the bike rotates or the available area changes on a phone.
export function frameRider(cam,b,start,frame,protect=false){
  const {origin:o,dir:d,rightV:r,upV:u,scale}=cam
  let minX=1e3,minY=1e3,maxX=-1e3,maxY=-1e3
  for(let i=start;i<b.n;i+=8){
    const x=b.a[i]-o[0],y=b.a[i+1]-o[1],z=b.a[i+2]-o[2]
    const depth=x*d[0]+y*d[1]+z*d[2]
    const a=(x*r[0]+y*r[1]+z*r[2])*scale[0]/depth
    const h=(x*u[0]+y*u[1]+z*u[2])*scale[1]/depth
    minX=Math.min(minX,a);minY=Math.min(minY,h)
    maxX=Math.max(maxX,a);maxY=Math.max(maxY,h)
  }
  const [left,top,right,bottom]=frame
  const size=Math.min(2*(right-left)/(maxX-minX),2*(bottom-top)/(maxY-minY),protect?1:1.14)
  scale[0]*=size;scale[1]*=size
  if(protect){
    // Keep the authored shot. Shift the lens only as far as needed to
    // keep a tyre, visor or sliding rider clear of the replay controls.
    cam.shift[0]=clamp(0,2*left-1-minX*size,2*right-1-maxX*size)
    cam.shift[1]=clamp(0,1-2*bottom-minY*size,1-2*top-maxY*size)
    return
  }
  cam.shift[0]=left+right-1-(maxX+minX)*.5*size
  cam.shift[1]=1-top-bottom-(maxY+minY)*.5*size
}

// Offset the unsprung ends separately. For a wheel lying in the forward /
// up plane the support radius along N is R*|(dot(F,N),dot(U,N))|. This
// keeps both tyres touching a banked slope when the bike leans into a turn.
export function contact(m,r){
  const flying=r.air||r.legacy&&r.y-ground(m,r.z,r.x)>.16
  if(flying||r.wipe||Math.abs(r.pitch)>1.21)return {...r,m,travel:0,air:flying||0}
  const yaw=r.yaw+r.whip+r.slip*.51,roll=r.lean+r.whip*.38
  const c=Math.cos(r.pitch),s=Math.sin(r.pitch),cy=Math.cos(yaw),sy=Math.sin(yaw)
  const sr=Math.sin(roll),cr=Math.cos(roll)
  const forward=[sy*c,s,cy*c],up=[cy*sr-sy*cr*s,cr*c,-sy*sr-cy*cr*s]
  const lip=lipAt(m,r.z,1.2)
  const bed=(z,x)=>{
    if(lip&&z>lip[0]){
      const h=ground(m,lip[0],x)
      return h+(z-lip[0])*(h-ground(m,lip[0]-.52,x))/.52
    }
    return ground(m,z,x)
  }
  const patch=q=>{
    const x=r.x+q*forward[0],z=r.z+q*forward[2]
    const h=bed(z,x),normal=[
      clamp((bed(z,x-.12)-bed(z,x+.12))/.24,-.36,.36),1,
      clamp((bed(z-.12,x)-bed(z+.12,x))/.24,-.77,.77)]
    const a=dot(up,normal)
    const support=radius*Math.hypot(dot(forward,normal),a)+.008*Math.abs(sr)
    const offset=clamp(h-r.y+support-radius-q*s,-.58,.58)
    return {offset,a,x,y:h,z}
  }
  const f=patch(axle),b=patch(-axle)
  const available=r.wheelie?.037:.114
  const travel=clamp((b.offset-f.offset)/Math.max(.43,f.a+b.a),-available,available)
  const lift=Math.max(f.offset+travel*f.a,b.offset-travel*b.a)
  return {...r,travel,lift,contactF:f,contactR:b}
}
export function renderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'})
  if(!gl)return null
  const sky=program(gl,vSky,fSky),scene=program(gl,vScene,fScene),depth=program(gl,vScene,fDepth)
  const shadow=shadowMap(gl)
  noise(gl)
  const stream=new Mesh(26000),echo=new Mesh(11000),terrain=new Mesh(53000)
  const chunks=new Map(),dyn={},ghost={}
  const quad=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,quad)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  function upload(mesh,out={}){
    const dynamic=!!out.buf
    out.buf??=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,out.buf)
    gl.bufferData(gl.ARRAY_BUFFER,mesh.a.subarray(0,mesh.n),dynamic?gl.STREAM_DRAW:gl.STATIC_DRAW)
    out.count=mesh.n/8
    return out
  }
  function draw(item,only=false){
    gl.bindBuffer(gl.ARRAY_BUFFER,item.buf)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0)
    if(!only)gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12)
    gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24)
    gl.drawArrays(gl.TRIANGLES,0,item.count)
  }
  let current='',summits,skyId=-1,pending=null
  let priorRide=null,priorLow=false,reach=177,lastRideTime=0
  return function paint(g,r,t,kind,low,frame){
    const {id,m}=g
    const map=id+(['landing','gates'].includes(g.mode)?g.mode:'normal')
    const adaptive=kind==='play'&&g.save.quality==='auto'
    const continuing=adaptive&&priorRide===g&&map===current
    // Change shadows and pixel count immediately. Existing trees and
    // terrain stay put until ridden past. Grow the draw distance slowly
    // enough to prepare new spans in slices, even at a slow frame rate.
    const target=low?103:177
    if(continuing){
      const dt=clamp(g.time-lastRideTime,0,.1)
      reach+=clamp(target-reach,-44*dt,22*dt)
    }else reach=target
    priorRide=adaptive?g:null
    lastRideTime=g.time
    if(id!==skyId){
      if(summits)gl.deleteBuffer(summits.buf)
      summits=upload(panorama(id))
      skyId=id
    }
    if(map!==current||low!==priorLow&&!continuing){
      for(const {buf} of chunks.values())gl.deleteBuffer(buf)
      current=map;chunks.clear();pending=null
    }
    priorLow=low
    const cam=view(g,r,t,canvas.width/canvas.height,kind)
    const first=Math.floor((r.z-9)/SPAN)*SPAN,end=Math.ceil((r.z+reach+13)/SPAN)*SPAN
    for(const [i,{buf}] of chunks)if(i<first||i>=end){gl.deleteBuffer(buf);chunks.delete(i)}
    // bufferData copies each span, so streaming never needs a second terrain array.
    for(let i=first;i<end;i+=SPAN)if(!chunks.has(i)){
      if(pending?.at===i){
        while(!pending.done)pending.done=pending.task.next().done
      }else segment(m,i,g.mode,low,terrain)
      chunks.set(i,upload(terrain))
      pending=null
    }
    if(pending?.at!==end)pending={at:end,task:survey(m,end,g.mode,low,terrain),done:false}
    if(!pending.done)pending.done=pending.task.next().done
    stream.clear()
    let actors=g
    if(kind==='replay'){
      // Use the sampled pose for vegetation, water, rings and both rivals.
      const found=g.hoops.reduce((bits,h,i)=>h.z>r.z?bits&~(1<<i):bits,g.found)
      actors={...g,...r,found,surface:surface(m,r.z,r.x),tracks:[]}
    }
    movement(stream,actors,t,low)
    const hero=contact(m,r),start=stream.n
    stream.eye=unit(sub(cam.origin,[r.x,r.y+.92,r.z]))
    stream.halfway=unit(add(stream.eye,sun))
    drawRider(stream,hero,g.save.kit,g.save.frame,true,g.save.bike)
    stream.eye=null
    if(frame)frameRider(cam,stream,start,frame,kind==='replay')
    const bots=[]
    if(kind==='play'||kind==='replay'){
      for(const opponent of g.riders){
        const bot=kind==='replay'?sampleRival(opponent,t):opponent
        if(!bot)continue
        if(!bot.finished&&bot.z>r.z-2.4&&bot.z<r.z+74&&Math.hypot(bot.x-r.x,bot.z-r.z)>.78){
          drawRider(stream,contact(m,bot),bot.i?3:1,bot.i?2:1,false)
          bots.push(bot)
        }
      }
    }
    // Contact shadow, visible even on the low preset
    for(const p of [hero.contactR,hero.contactF]){
      if(!p||hero.wheelie>0&&p===hero.contactF||hero.wheelie<0&&p===hero.contactR)continue
      const {x,z}=p
      const bed=(dx,dz)=>[x+dx,ground(m,z+dz,x+dx)+.023,z+dz]
      const color=m.climate==='snow'?'#43628d':'#463843'
      for(let i=0;i<8;i++){
        const p=i*TAU/8,q=p+TAU/8
        stream.face(bed(.081*Math.cos(p),.144*Math.sin(p)),bed(.081*Math.cos(q),.144*Math.sin(q)),bed(0,0),null,color,0,false)
      }
    }
    upload(stream,dyn)
    const memory=kind==='play'&&g.mode==='race'&&g.save.ghost?sampleTape(g.save.ghosts[key(g)],g.time):null
    const hasGhost=memory&&memory.z>r.z-1.3&&memory.z<r.z+75&&Math.hypot(memory.x-r.x,memory.z-r.z)>.92
    if(hasGhost){
      echo.clear()
      drawRider(echo,contact(m,memory),1,1,false,memory.bike)
      upload(echo,ghost)
    }
    const shade=!!shadow&&!low
    function use(u){
      gl.useProgram(u.p)
      for(const key of ['dir','origin','rightV','upV'])gl.uniform3fv(u[key],cam[key])
      gl.uniform2fv(u.scale,cam.scale)
      gl.uniform2fv(u.shift,cam.shift)
      if(u===scene){
        gl.uniform3f(u.rider,r.x,r.y,r.z)
        gl.uniform2f(u.tangent,Math.sin(r.yaw),Math.cos(r.yaw))
        gl.uniform3f(u.rivalA,bots[0]?.x??0,bots[0]?.y??1e4,bots[0]?.z??0)
        gl.uniform3f(u.rivalB,bots[1]?.x??0,bots[1]?.y??1e4,bots[1]?.z??0)
      }
      const [sky,upper,sun,,,,,clouds,shadeColor,ray]=skies[id]
      // Snap in sun space to keep shadows stable under the moving camera.
      const sx=31/1024,sz=36/1024
      const focusX=Math.round((r.x+.64*r.y)/sx)*sx-.64*r.y
      const focusZ=Math.round((r.z+7-.46*r.y)/sz)*sz+.46*r.y
      gl.uniform3f(u.focus,focusX,r.y,focusZ)
      gl.uniform3fv(u.haze,sky)
      gl.uniform3fv(u.skyHigh,upper)
      gl.uniform3fv(u.sunTint,sun)
      gl.uniform3fv(u.sunRay,unit(ray))
      gl.uniform3fv(u.clouds,clouds)
      gl.uniform3fv(u.cool,shadeColor)
      gl.uniform1f(u.climate,id)
      gl.uniform1f(u.clock,t)
      gl.uniform1f(u.reach,reach)
      gl.uniform1f(u.shadowed,+shade)
      gl.uniform1f(u.shadePass,+(u===depth))
      gl.uniform1f(u.ghost,0)
      gl.uniform1i(u.grain,0)
      gl.uniform1i(u.depth,1)
    }
    gl.enableVertexAttribArray(0)
    gl.disableVertexAttribArray(1)
    gl.enableVertexAttribArray(2)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.clearColor(1,1,1,1)
    if(shade){
      gl.bindFramebuffer(gl.FRAMEBUFFER,shadow)
      gl.viewport(0,0,1024,1024)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.POLYGON_OFFSET_FILL)
      gl.polygonOffset(1.18,2)
      use(depth)
      for(const [z,item] of chunks)if(z<r.z+35)draw(item,true)
      draw(dyn,true)
      gl.disable(gl.POLYGON_OFFSET_FILL)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    use(sky)
    gl.disableVertexAttribArray(2)
    gl.bindBuffer(gl.ARRAY_BUFFER,quad)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enableVertexAttribArray(1)
    gl.enableVertexAttribArray(2)
    use(scene)
    draw(summits)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    draw(dyn)
    for(const item of chunks.values())draw(item)
    if(hasGhost){gl.uniform1f(scene.ghost,1);draw(ghost)}
    return cam
  }
}
