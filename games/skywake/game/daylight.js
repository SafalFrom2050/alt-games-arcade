import {Mesh,pack,random,TAU,cos,sin,hypot,max,min,clamp,ease,dot,sub,add,basis} from './mesh.js'
import {terrain,foliage,landmarks} from './land.js'
import {height,whale} from './atlas.js'
import {playerDragon} from './drake.js'
import {leviathan} from './haven.js'
import {effects} from './particles.js'

import {vert,frag,clouds,caster,ink,colours} from './paint.js'

function noise(){
 const r=random(841),out=new Uint8Array(256*256*4)
 for(let ch=0;ch<3;ch++){
   const size=[16,32,64][ch],a=Array.from({length:size*size},()=>r(0,255))
   const sample=(x,y)=>a[(x%size)+size*(y%size)]
   for(let i=0;i<65536;i++){
     let x=(i%256)*size/256,y=(i>>8)*size/256,u=x%1,v=y%1
     x=x|0;y=y|0
     out[i*4+ch]=((1-u)*sample(x,y)+u*sample(x+1,y))*(1-v)+((1-u)*sample(x,y+1)+u*sample(x+1,y+1))*v
     out[i*4+3]=255
   }
 }
 return out
}
// Sweep the camera on a constant-radius arc above steep ridges. The boom
// never cuts through the terrain or changes length to climb past a peak.
function clearGround(g,eye,yaw,samples=4){
 if(g.clearance>98||g.y>486)return
 const d=hypot(g.x-eye[0],g.z-eye[2]),r=hypot(d,eye[1]-g.y)
 const sx=sin(yaw),sz=cos(yaw)
 const clear=a=>{
   const run=r*cos(a),rise=r*sin(a)
   for(let k=samples;k>0;k--){
     const u=k/samples
     const ground=max(0,height(g.x-run*u*sx,g.z-run*u*sz))
     if(g.y+rise*u<ground+.54+u*.82)return false
   }
   return true
 }
 let lo=Math.atan2(eye[1]-g.y,d)
 if(clear(lo))return
 let hi=1.569
 for(let i=0;i<8;i++){
   const a=(lo+hi)*.5
   if(clear(a))hi=a;else lo=a
 }
 const u=cos(hi)*r
 eye[0]=g.x-u*sx;eye[2]=g.z-u*sz;eye[1]=g.y+sin(hi)*r
}
export function camera(g,ratio){
 if(g.orbit){
   const home=whale(g.time),age=g.time-g.atHome
   const yaw=home.yaw-.71-.69*sin(age*.18)
   const axes=basis(yaw,-.32),centre=[home.x,home.y+19,home.z]
   const eye=add(centre,axes.front,-(79+43*max(0,1-ratio)))
   const focus=min(1.76,ratio*1.23)
   return {...axes,eye,lx:focus/ratio,ly:focus}
 }
 const s=clamp((ratio-.52)/1.28)
 const yaw=g.camYaw+.32*Math.atan2(sin(g.yaw-g.camYaw),cos(g.yaw-g.camYaw))
 const pitch=(g.camPitch*.7+g.pitch*.26)*(1-.88*g.boom)-.57*g.boom
 const turn=max(g.offset,Math.abs(g.bank)*.75),zoom=clamp(g.zoom)
 const revolve=1-(1-Math.abs(sin(g.roll*.5)))**3
 const catchup=clamp((Math.abs(g.pitch-g.camPitch)-.19)*1.87)
 const sweep=clamp(turn+g.stroke*.24-.062+Math.abs(g.pitchRate)*.053+revolve*.91+catchup*.64)
 const focus=min(1.01,.568*ratio+.061)*(1-.087*zoom-.092*sweep*s)
 // Raise the sightline in combat so the fire lane clears the horns.
 const fight=g.boss?1:0
 const dist=9.72+fight*1.94+(1-s)*.53+zoom*.44+(1.38+2.68*s)*sweep+g.wingFold*.35+revolve*(1.68+s*.51)+catchup*.47
 const base=basis(yaw,pitch)
 const up=1.74+fight*2.04+(1-s)*1.69-.49*sweep+g.shake*.113*sin(g.time*53)
 const eye=add(add([g.x,g.y,g.z],base.front,-dist),base.up,up)
 // Aim from the eye to keep the dragon's centre stable when a climb
 // would otherwise put the camera underwater.
 eye[1]=max(.81,eye[1])
 clearGround(g,eye,yaw)
 const look=Math.atan2(g.y-eye[1],hypot(g.x-eye[0],g.z-eye[2]))
 const rise=.145+fight*.029-.079*sweep-.041*revolve-.024*catchup+g.shake*.007*sin(g.time*65)
 const axes=basis(yaw,look+rise,g.camRoll)
 return {...axes,eye,lx:focus*2/ratio,ly:focus*2}
}
export function orbitView(g,eye,p,yaw,rise,roll,lx,ly){
 // Whale photography uses a much longer boom, centred on the hill
 // village rather than the dragon circling the deck.
 const [x,y,z]=p
 clearGround({x,y,z,clearance:0},eye,yaw,g.orbit?96:7)
 const pitch=Math.atan2(p[1]-eye[1],hypot(p[0]-eye[0],p[2]-eye[2]))
 return {...basis(yaw,pitch+rise,roll),eye,lx,ly,photo:true}
}
export function project(cam,p){
 const v=sub(p,cam.eye),d=dot(v,cam.front)
 return [.5+.5*dot(v,cam.right)*cam.lx/d,.5-.5*dot(v,cam.up)*cam.ly/d,d]
}
export function daylight(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!gl)return null
 function link(vertex,fragment){
   const p=gl.createProgram()
   for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const shader=gl.createShader(type)
     gl.shaderSource(shader,src);gl.compileShader(shader)
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
     gl.attachShader(p,shader);gl.deleteShader(shader)
   }
   for(const [i,n] of ['pos','pigment','coords'].entries())gl.bindAttribLocation(p,i,n)
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   return p
 }
 const relief=gl.getExtension('OES_standard_derivatives')?'#extension GL_OES_standard_derivatives : enable\n#define RELIEF\n':''
 const program=link(vert,relief+frag),sun=link(caster,ink)
 const sunAnchor=gl.getUniformLocation(sun,'anchor')
 gl.useProgram(program)
 const u={}
 for(const name of 'eye right up front lens mirror haze dome weather vapour hero res t noiseTex cloudTex pool shadowMap anchor texel'.split(' '))u[name]=gl.getUniformLocation(program,name)
 const [a,b,c]=[0,1,2]
 for(const i of [a,b,c])gl.enableVertexAttribArray(i)
 const configure=(slot,name,mode)=>{
   const tex=gl.createTexture()
   gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,tex)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mode)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mode===gl.NEAREST?gl.NEAREST:gl.LINEAR)
   if(slot)for(let v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE)
   gl.uniform1i(u[name],slot)
   return tex
 }
 const reflectionInput=configure(0,'noiseTex',gl.LINEAR_MIPMAP_LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,noise())
 gl.generateMipmap(gl.TEXTURE_2D)
 configure(1,'cloudTex',gl.LINEAR_MIPMAP_LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,clouds())
 gl.generateMipmap(gl.TEXTURE_2D)
 function target(slot,name,mode,width,height){
   const tex=configure(slot,name,mode),fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   return {tex,fbo,ok}
 }
 const side=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=1024?1024:512
 const shadow=target(3,'shadowMap',gl.NEAREST,side,side)
 const {tex:pool,fbo,ok:reflection}=target(2,'pool',gl.LINEAR,512,256)
 gl.clearColor(1,1,1,1)
 const mesh=(m,reuse,packed=false)=>{
   const buffer=reuse?.buffer||gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,packed?pack(m):m.dataView(),reuse?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
   const obj={n:m.n,buffer,packed}
   obj.low=m.far==null?obj:{...obj,n:m.far}
   return obj
 }
 const fixed=m=>mesh(m,null,true)
 const draw=({n,buffer,packed})=>{
   if(!n)return
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   if(packed){
     gl.vertexAttribPointer(a,4,gl.SHORT,false,16,0)
     gl.vertexAttribPointer(b,4,gl.UNSIGNED_BYTE,true,16,8)
     gl.vertexAttribPointer(c,2,gl.SHORT,true,16,12)
   }else{
     gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,0)
     gl.vertexAttribPointer(b,4,gl.UNSIGNED_BYTE,true,24,12)
     gl.vertexAttribPointer(c,2,gl.FLOAT,false,24,16)
   }
   gl.drawArrays(gl.TRIANGLES,0,n)
 }
 let m=new Mesh()
 m.quad([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],0,10)
 const sky=mesh(m)
 m.n=0;m.quad([-3960,0,-3340],[3960,0,-3340],[3960,0,3340],[-3960,0,3340],0,1)
 const ocean=mesh(m)
 const points=landmarks().map(({mesh:m,...item})=>({...item,...fixed(m)}))
 const base=[],cache=new Map(),opaque=new Mesh(),mist=new Mesh(),hero=new Mesh(),air=new Mesh(),village=new Mesh()
 let op,mi,he,ar,homeMesh,counter=0
 for(let i=-17;i<17;i++)for(let j=-12;j<12;j++){
   if(hypot(i+.5,j+.5)>12.5&&(Math.abs(i+.5)<9.5||Math.abs(j+.5)>5.5))continue
   const land=terrain(i,j,false)
   if(!land.n)continue
   let lo=0,hi=0
   for(let k=1;k<land.n*6;k+=6){lo=min(lo,land.data[k]);hi=max(hi,land.data[k])}
   const y=(lo+hi)*.5+11
   base.push({i,j,x:i*128+64,z:j*128+64,y,radius:hypot(93,(hi-lo)*.5+34),...fixed(land)})
 }
 const r=random(67),cloudbank=[]
 for(let i=0;i<54;i++){
   const a=TAU*i/54,d=r(936,1720)
   cloudbank.push([cos(a)*d,r(117,519),sin(a)*d,r(152,394)])
 }
 for(let i=0;i<22;i++){
   const s=i%2?1:-1
   cloudbank.push([s*r(2250,2850),r(86,305),r(-912,912),r(192,453)])
 }
 cloudbank.push([-155,190,650,246],[136,243,818,278],[-500,150,520,166],[-79,221,889,218],
  [-338,283,-208,168],[335,303,277,142],[496,427,-231,241],[762,416,356,153],
  [-168,367,722,234],[-1272,274,589,166],[1216,274,-241,181],[-1237,304,-296,156])
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 function alpha(on=true){
   if(on)gl.enable(gl.BLEND);else gl.disable(gl.BLEND)
   gl.depthMask(!on)
 }
 return (cam,g,q)=>{
   const t=g.time
   counter++
   for(let name of ['right','up','front','eye'])gl.uniform3fv(u[name],cam[name])
   gl.uniform3f(u.hero,g.x,g.y,g.z);gl.uniform2f(u.lens,cam.lx,cam.ly)
   const {haze,dome,lagoon,night}=colours(g.x,g.y,g.z)
   gl.uniform3fv(u.haze,haze);gl.uniform3fv(u.dome,dome);gl.uniform2f(u.weather,lagoon,night)
   const anchor=[g.x+cam.front[0]*21,g.y+cam.front[1]*21,g.z+cam.front[2]*21]
   gl.uniform1f(u.t,t);gl.uniform2f(u.res,canvas.width,canvas.height)
   const sx=hypot(1,1/cam.lx),sy=hypot(1,1/cam.ly)
   const visible=(x,y,z,s)=>{
     const v=[x-cam.eye[0],y-cam.eye[1],z-cam.eye[2]],d=dot(v,cam.front)
     return d>-s&&Math.abs(dot(v,cam.right))<d/cam.lx+s*sx&&Math.abs(dot(v,cam.up))<d/cam.ly+s*sy
   }
   const tiles=[],reflections=[],extras=[],casting=[]
   const detail=[172,236,338][q],range=[929,1172,1430][q]
   for(const tile of base){
     const {i,j,x,z,y,radius}=tile,d=hypot(x-g.x,z-g.z)
     if(d>range||!visible(x,y,z,radius))continue
     let cell=cache.get(tile)
     if(d<detail){
       if(!cell){
         const tall=x>90&&z>410||x<-400&&z<-220
         cell={top:fixed(terrain(i,j,tall&&q?2:1)),plants:fixed(foliage(i,j))}
         cache.set(tile,cell)
       }
       cell.used=counter
     }else cell=null
     tiles.push(cell?.top||tile)
     if(cell){
       if(hypot(x-anchor[0],z-anchor[2])<155&&Math.abs(y-anchor[1])<radius+72)casting.push(cell.top,cell.plants.low)
       if(visible(x,y,z,radius-6))extras.push(d<(q?156:118)?cell.plants:cell.plants.low)
     }
     if(d<309)reflections.push(tile)
   }
   for(const [k,v] of cache)if(counter-v.used>30||cache.size>36&&counter!==v.used){
     gl.deleteBuffer(v.top.buffer);gl.deleteBuffer(v.plants.buffer);cache.delete(k)
   }
   for(const item of points){
     const {x,y,z,radius}=item
     const d=hypot(x-g.x,y-g.y,z-g.z)
     if(d<range&&visible(x,y,z,radius)){
       tiles.push(d<(q===0?203:q===1?318:471)?item:item.low)
       if(d<radius+108)casting.push(q===2&&radius===56&&d<99?item:item.low)
       if(d<212)reflections.push(item.low)
     }
   }
   air.n=mist.n=opaque.n=hero.n=village.n=0
   let vapour=0
   const cloudsVisible=[]
   for(let i=0;i<cloudbank.length;i++){
     const [x,y,z,w]=cloudbank[i]
     const X=x+sin(t*.019+x)*39
     const dist=hypot(X-g.x,z-g.z),height=w*(.4+.089*(i%4))
     if(dist>2050)continue
     if(dist<w*.87&&Math.abs(y-g.y)<height*.84){
       const inside=1-hypot(dist/(w*.81),(g.y-y)/(height*.76))
       vapour=max(vapour,inside)
     }
     if(!visible(X,y,z,w)||dist<61)continue
     cloudsVisible.push([dist,X,y,z,w,height,i])
   }
   cloudsVisible.sort((a,b)=>b[0]-a[0])
   for(const [d,x,y,z,w,h,i] of cloudsVisible){
     // A passing giant cumulus dissolves into the vapour field instead
     // of stretching a single painted contour across the whole screen.
     const point=[x,y,z],depth=dot(sub(point,cam.eye),cam.front)
     const opacity=ease((depth/w-.46)/.83)
     if(opacity<.004)continue
     const tint=(i%2?0x825c00:0x7c7100)|Math.round(opacity*255)
     air.billboard(cam,point,w,h,tint,6,i%4)
   }
   gl.uniform1f(u.vapour,vapour*(g.id<0?.69:.24))
   const home=whale(t)
   const homeRange=hypot(home.x-g.x,home.y-g.y,home.z-g.z)
   const nearby=homeRange<1380&&visible(home.x,home.y,home.z,149)
   if(nearby){
     leviathan(village,g,homeRange<234||g.orbit,mist,cam)
     homeMesh=mesh(village,homeMesh)
     for(let i=0;i<8;i++)air.billboard(cam,[home.x-53+38*sin(i*7),home.y-26+sin(i)*5,home.z-32],34,12,0xffffff,6,i%4)
   }
   const tips=playerDragon(hero,g)
   effects(opaque,mist,cam,g,q,tips)
   op=mesh(opaque,op);ar=mesh(air,ar);mi=mesh(mist,mi);he=mesh(hero,he)
   if(q&&shadow.ok){
     // Keep a sunlit patch ahead of the player. The sky and particle
     // billboards are never submitted to the light pass.
     gl.useProgram(sun)
     gl.uniform3fv(sunAnchor,anchor)
     gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.fbo)
     gl.viewport(0,0,side,side)
     gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
     casting.forEach(draw)
     if(nearby&&homeRange<171)draw(homeMesh)
     if(g.boss)draw(op)
     draw(he)
     gl.bindFramebuffer(gl.FRAMEBUFFER,null)
     gl.useProgram(program)
     gl.uniform3fv(u.anchor,anchor);gl.uniform1f(u.texel,1/side)
   }else gl.uniform1f(u.texel,0)
   if(reflection&&((g.y<112&&(cam.photo||q===2||counter%(q===1?2:3)===1))||counter===1)){
     // The shader still declares pool even when this pass skips water.
     // Bind a complete texture that is not attached to the framebuffer.
     gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,reflectionInput)
     gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,512,256)
     gl.uniform1f(u.mirror,-1);gl.clear(gl.DEPTH_BUFFER_BIT)
     draw(sky);reflections.forEach(draw)
     if(q>0){
       if(nearby&&homeRange<350)draw(homeMesh)
       if(g.id>=0)draw(op)
       draw(he)
     }
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,pool)
   }
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.uniform1f(u.mirror,1);gl.clear(gl.DEPTH_BUFFER_BIT)
   draw(sky)
   tiles.forEach(draw);draw(ocean);extras.forEach(draw)
   if(nearby)draw(homeMesh)
   draw(op);alpha();draw(ar);alpha(false)
   alpha();draw(mi);alpha(false)
   if(!g.orbit)gl.clear(gl.DEPTH_BUFFER_BIT)
   draw(he)
 }
}
