// Projection and shade share a camera basis with the 2D guide layer.
import {sin,cos,clamp,mix,hypot,max,min,abs,soil} from './yard.js'
import {Mesh} from './mesh.js'
import {courier} from './moss.js'
import {courierPose} from './moss-pose.js'
import {garden} from './garden.js'
import {canalScenery} from './canopy.js'
// The static garden casts a single cached sun shadow. Projecting along
// the light onto the XZ plane makes depth linear in plant height.
const shadeV=`
attribute vec3 point;
varying float h;
void main(){
  float z=.54-point.y*.014;
  h=z;
  gl_Position=vec4((point.xz+point.y*vec2(.59,.44))/49.,z*2.-1.,1.);
}
`
const shadeF=`
precision highp float;
varying float h;
void main(){
  gl_FragColor=vec4(floor(h*255.)/255.,fract(h*255.),0.,1.);
}
`
const vertex=`
attribute vec3 point,paint;
attribute vec2 info;
uniform vec3 eye,side,up,front,focus;
uniform vec2 zoom;
uniform vec4 weather;
uniform float moving;
varying vec3 tint,v;
varying vec2 type;
void main(){
  float t=weather.x;
  vec3 p=point;
  p.x+=info.x*(sin(.49*p.z+.39*p.x+t*1.7)+.46*cos(t*2.3+.26*p.z));
  p.z+=info.x*.42*cos(1.3*t+.2*p.x);
  if(info.y>3.9&&info.y<4.1)p.y+=.05*sin(t*2.+p.x*2.+p.z);
  vec3 q=p-eye;
  float z=dot(front,q);
  gl_Position=vec4(dot(q,side)*zoom.x,dot(q,up)*zoom.y,z*1.0018-.16,z);
  v=p;tint=paint;type=vec2(info.y,moving);
}
`
const fragment=`
precision highp float;
uniform vec3 eye,focus;
uniform sampler2D tex,shade;
float tap(vec2 p,float z){
  vec2 v=texture2D(shade,p).rg;
  return smoothstep(-.002,.001,v.x+v.y/255.-z);
}
uniform vec4 weather;
uniform float depth;
varying vec3 tint,v;
varying vec2 type;
void main(){
  float t=weather.x, night=weather.y, wet=weather.z, cave=max(0.,weather.w);
  bool glass=weather.w<-.5;
  float z=1./gl_FragCoord.w;
  float m=type.x;
  float opacity=1.;
  if((type.y<.5||type.y>1.5)&&z<depth+.48&&depth<10.&&(!glass||(v.y>.9&&z<depth-.6))&&(abs(m-1.)>.05||(cave>.5&&v.y>.36))){
    vec3 seg=focus-eye;
    vec3 a=(v-eye)-seg*clamp(dot(v-eye,seg)/dot(seg,seg),0.,1.);
    float cut=smoothstep(1.22,2.25,length(a)*depth/max(z,1.));
    if(cave>.5&&m<1.5&&z<depth-.56)cut*=smoothstep(.8,2.,z);
    float speck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(cut<=speck||z<.52)discard;
  }
  vec3 c=tint;
  if(m>4.9){
    gl_FragColor=vec4(.09,.035,.10,tint.r*.57);
    return;
  }
  bool hot=m>2.9&&m<3.1;
  vec2 uv=v.xz*.057+v.y*vec2(.038,-.076);
  vec3 n=texture2D(tex,uv*.69+vec2(t*.0018,0.)).rgb;
  float sun=.52+.48*smoothstep(.30,.62,n.g*.70+n.r*.30);
  if(!glass&&cave<.5&&z<45.&&!hot){
    vec2 p=(v.xz+v.y*vec2(.59,.44))/98.+.5;
    vec2 o=vec2(.00050,.00023);
    float k=.54-v.y*.014-.0017;
    float s=.25*(tap(p+o,k)+tap(p-o,k)+tap(p+vec2(-o.y,o.x),k)+tap(p+vec2(o.y,-o.x),k));
    sun*=mix(.025,1.,s);
    if(type.y<.5&&m<.8){
      float freckle=texture2D(tex,v.xz*.32+v.y*.02).b;
      c*=.91+.13*n.r+.073*freckle;
    }
  }
  if(glass&&m<1.9){
    vec2 cell=fract((v.xz+vec2(.56,.35)*v.y)/4.6);
    float grid=min(abs(cell.x-.5),abs(cell.y-.5));
    sun*=mix(.61,1.,smoothstep(.025,.067,grid));
    c*=.86+.16*n.r+.15*n.b;
  }
  if(m>.9&&m<1.1){
    vec3 grit=texture2D(tex,v.xz*.31).rgb;
    c*=.69+.41*grit.r+.21*grit.b;
  }else if(m>1.9&&m<2.1){
    vec3 normal=normalize(tint),ray=normalize(v-eye);
    float f=1.-max(dot(normal,-ray),0.);
    vec3 bounce=reflect(ray,normal);
    float strip=smoothstep(.18,.38,bounce.y);
    c=mix(vec3(.12,.54,.68),vec3(.67,.95,1.),strip);
    c+=vec3(.36,.42,.28)*smoothstep(.32,.69,f);
    c+=vec3(.30,.36,.25)*smoothstep(.43,.93,-normal.y);
    float high=dot(bounce,normalize(vec3(-.38,.81,.44)));
    c+=vec3(.89)*smoothstep(.92,.98,high);
    c=mix(c,vec3(1.),.24*smoothstep(.75,.78,f));
    sun=max(sun,.65);
  }else if(m>3.9){
    float rip=texture2D(tex,v.xz*.113+vec2(t*.018,t*.031)).g;
    if(glass){
      vec2 water=vec2(v.x*.16,v.z*.48)+vec2(rip*.23,t*.34);
      float wave=texture2D(tex,water).r;
      float glint=smoothstep(.66,.85,wave);
      c=mix(vec3(.025,.27,.39),vec3(.13,.94,.84),rip*.86+wave*.27);
      c+=vec3(.75,.85,.8)*glint+vec3(.25,.2,.1)*smoothstep(.76,.88,rip);
      sun=mix(.42,1.,sun);
    }else c+=vec3(.42,.42,.29)*smoothstep(.63,.78,rip);
  }
  float local=exp(-.21*length(v-focus));
  if(!hot){
    float d=(type.y>.5&&type.y<1.5)?.73:.0;
    vec3 day=c*mix(vec3(.41,.57,.69),vec3(1.21,1.12,.91),mix(sun,1.,d));
    day+=vec3(.055,.029,.002)*sun;
    vec3 blue=c*vec3(.32,.44,.71)+vec3(.024,.023,.092);
    blue+=local*c*vec3(.86,.56,.35);
    c=mix(mix(day,blue,night),c*vec3(.55,.72,.88)+vec3(.022,.064,.118),wet*.62);
    if(cave>.5){
      float amber=.57+.43*cos(v.z*1.12+cos(v.x*.84)+sin(t*2.)*.15);
      vec3 glow=mix(vec3(.18,.46,.54),vec3(.71,.37,.23),amber);
      c=tint*(glow+vec3(1.1,.91,.55)*local)+vec3(.039,.027,.068);
      c+=vec3(.16,.079,.005)*amber*amber;
    }
  }else c=c*1.23;
  vec3 haze=mix(vec3(.72,.88,.67),vec3(.105,.17,.32),night);
  haze=mix(haze,vec3(.51,.73,.78),wet*.65);
  if(glass)haze=vec3(.99,.88,.63);
  if(cave>.5)haze=vec3(.16,.063,.14);
  float density=(.021+wet*.009+cave*.031);
  float fog=1.-exp(-pow(max(z-4.,0.)*density,1.48));
  c=mix(c,haze,fog);
  if(cave<.5){
    float rim=pow(max(0.,dot(normalize(v-eye),normalize(vec3(-.46,.51,-.62)))),6.);
    c+=vec3(1.,.83,.48)*(.032+rim*.36)*smoothstep(2.,21.,z)*(1.-night)*(1.-wet);
  }
  gl_FragColor=vec4(c,opacity);
}
`
const skyV=`
attribute vec2 pos;
varying vec2 uv;
void main(){uv=pos;gl_Position=vec4(pos,.9999,1.);}
`
const skyF=`
precision highp float;
varying vec2 uv;
uniform vec3 side,up,front;
uniform vec2 zoom;
uniform vec4 weather;
void main(){
  vec3 r=normalize(front+up*uv.y/zoom.y+side*uv.x/zoom.x);
  vec3 color=mix(vec3(1.,.98,.72),vec3(.11,.70,.96),smoothstep(.0,.82,r.y));
  float s=dot(r,normalize(vec3(-.46,.51,-.62)));
  color+=vec3(1.,.84,.48)*pow(max(s,0.),16.);
  vec3 midnight=mix(vec3(.17,.14,.36),vec3(.014,.054,.19),smoothstep(.0,.81,r.y));
  midnight+=vec3(.76,.98,1.)*(.29*pow(max(s,0.),80.)+smoothstep(.998,.999,s));
  color=mix(color,midnight,weather.y);
  color=mix(color,vec3(.39,.59,.7),weather.z*.85);
  gl_FragColor=vec4(mix(color,vec3(.15,.065,.14),max(0.,weather.w)),1.);
}
`
// The review surface is painted with one full-screen triangle strip.
// Coordinates are relative to the portrait opening inside the responsive pack.
const fittingF=`
precision highp float;
varying vec2 uv;
uniform vec2 zoom;
uniform vec4 weather;
uniform sampler2D tex;
void main(){
  vec2 p=(uv-weather.yz)*zoom;
  float r=length(p);
  vec3 c=mix(vec3(.037,.175,.176),vec3(.17,.535,.423),exp(-2.89*r*r));
  c+=vec3(.17,.14,.049)*exp(-4.*length(p-vec2(-.28,.27)));
  c+=vec3(.084,.092,.035)*(1.-smoothstep(.49,.494,r));
  c+=vec3(.32,.28,.116)*(1.-smoothstep(.0007,.0037,abs(r-.506)));
  c+=.035*texture2D(tex,uv*.39).r;
  vec2 cell=p*5.;
  vec2 id=floor(cell);
  vec2 star=fract(cell)-.5;
  float seed=fract(sin(dot(id,vec2(17.01,59.41)))*1521.87);
  star+=vec2(.28*cos(seed*83.),.33*sin(seed*57.+weather.x*.28));
  float k=abs(star.x*star.y)*5.+dot(star,star)*.28;
  c+=vec3(.54,.45,.19)*smoothstep(.39,.52,r)*(1.-smoothstep(.001,.014,k))*(.42+.38*sin(weather.x*2.+seed*17.));
  vec2 ground=(p-vec2(0.,-.417))*vec2(4.8,24.);
  c*=1.-.52*exp(-dot(ground,ground));
  gl_FragColor=vec4(c,1.);
}
`
function noise(){
  const size=256,bytes=new Uint8Array(size*size*4)
  let seed=3928
  const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const grids=[4,8,16,32,64,128,256].map(n=>Array.from({length:n*n},roll))
  function at(i,x,y){
    const n=4<<i,g=grids[i],u=x*n/size,v=y*n/size,a=u|0,b=v|0,fx=u-a,fy=v-b
    const col=j=>mix(g[j*n+a],g[j*n+(a+1)%n],fx*fx*(3-2*fx))
    return mix(col(b),col((b+1)%n),fy*fy*(3-2*fy))
  }
  for(let x=0;x<size;x++)for(let y=0;y<size;y++){
    const s=(x+y*size)*4
    bytes[s]=255*(at(2,x,y)*.45+at(4,x,y)*.33+at(5,x,y)*.22)
    bytes[s+1]=255*(at(0,x,y)*.58+at(1,x,y)*.29+at(3,x,y)*.13)
    bytes[s+2]=roll()*255;bytes[s+3]=255
  }
  return bytes
}
export function camera(g,w,h,t,title=false,still=false){
  const aspect=w/h,tall=clamp((1.49-aspect)*1.04),air=g.riding==='dart'||g.y>3.8
  const fight=g.finale?0:g.combat||0
  const glide=g.archive.bloom&&!g.riding&&!g.zone&&!g.under?clamp(g.lift*1.22):0
  const end=clamp((g.finale||g.burst)*.72)
  const angle=g.yaw+(title&&!still?.095*sin(t*.28):0)+end*(still?0:sin((g.finale||g.burst)*.63)*.56)
  const pitch=mix((title?.033:g.zone==='river'?.41:g.zone?.325:.167)+tall*.072+(air?.125:0)+g.pitch+fight*.53,.025,end)
  const f=1/Math.tan(.516+tall*.222+(g.dash>0&&!still?.047:0))
  const extent=aspect>1.2?.631:mix(.322,.378,clamp((h-566)/192))
  const radius=title?f*1.013/extent:(g.zone==='river'?6.55:g.zone?5.48:4.15)-tall*.92+(g.riding?1.64:0)+glide*.87+fight*2.38+end*(g.burst?4.5:10.1)
  const s=sin(angle),c=cos(angle),u=sin(pitch),v=cos(pitch)
  const shake=still?0:g.shake
  const focus=[g.x,g.camY+.59*glide+(title?.974:g.riding==='bram'?1.52:g.riding?1.05:.85),g.z]
  if(end){
    focus[1]+=(g.burst?2.48:4.16)*end
    focus[2]-=4.2*end
  }
  const target=title?(aspect>1.2?.105:.164):mix(.31,.03,end)
  const y=max(focus[1]+radius*u+radius*target/f+abs(sin(t*63))*shake,
    g.zone?.8:soil(g.x-radius*s,g.z+radius*c,g.under)+.58)
  const eye=[focus[0]-radius*s*v+cos(t*67)*shake,y,focus[2]+radius*c*v]
  const side=[c,0,s],up=[u*s,v,-u*c],front=[s*v,-u,-c*v]
  function project(x,y,z){
    const X=x-eye[0],Y=y-eye[1],Z=z-eye[2]
    const a=X*s-Z*c,d=a*v-Y*u,k=.5*h*f/max(.05,d)
    return {x:w*.5+(X*c+Z*s)*k,y:h*.5-(a*u+Y*v)*k,k,d}
  }
  return {title,still,eye,side,up,front,angle,radius,focus,zoom:[f/aspect,f],project}
}

export function sunshine(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'})
  if(!gl)return null
  function program(v,f){
    const pr=gl.createProgram()
    for(const [source,kind] of [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]]){
      const sh=gl.createShader(kind)
      gl.shaderSource(sh,source);gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
      gl.attachShader(pr,sh);gl.deleteShader(sh)
    }
    gl.bindAttribLocation(pr,0,'point');gl.bindAttribLocation(pr,0,'pos')
    gl.bindAttribLocation(pr,1,'paint');gl.bindAttribLocation(pr,2,'info')
    gl.linkProgram(pr)
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))
    const u={}
    for(const name of ['eye','side','up','front','zoom','weather','moving','focus','depth','shade'])u[name]=gl.getUniformLocation(pr,name)
    return (cam,w)=>{
      gl.useProgram(pr);gl.uniform1i(u.shade,1)
      for(const name of ['eye','side','up','front','focus'])gl.uniform3fv(u[name],cam[name])
      gl.uniform2fv(u.zoom,cam.zoom);gl.uniform4fv(u.weather,w)
      gl.uniform1f(u.depth,cam.radius)
      return u.moving
    }
  }
  const scene=program(vertex,fragment),sky=program(skyV,skyF),shadeProgram=program(shadeV,shadeF)
  const quad=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,quad)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,noise())
  gl.generateMipmap(gl.TEXTURE_2D)
  const groups=[[],[],[]],make=()=>({v:gl.createBuffer(),i:gl.createBuffer()})
  function upload(b,m,mode){
    gl.bindBuffer(gl.ARRAY_BUFFER,b.v);gl.bufferData(gl.ARRAY_BUFFER,m.v,mode)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,mode)
    b.count=m.elements
  }
  function draw(b){
    gl.bindBuffer(gl.ARRAY_BUFFER,b.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0)
    gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12)
    gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24)
    gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0)
  }
  function bake(group,cam,w,detail){
    const n=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),detail?2048:1024)
    const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer()
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)
    gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(0)
    gl.viewport(0,0,n,n)
    gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    shadeProgram(cam,w)
    for(const b of group)if(b.r<99)draw(b)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(rb);gl.activeTexture(gl.TEXTURE0)
  }
  const drawCourier=courier(gl),pose=courierPose()
  const buffer=make(),actors=new Mesh(),shadows=new Mesh(4096)
  let backdrop
  function paint(cam,g,t,detail,build){
    const group=groups[g.zone?2:+g.under]
    if(!group.length)(g.zone?canalScenery:garden)(g.under,(m,x,z,r,fine)=>{
      const b={...make(),x,z,r,fine}
      upload(b,m,gl.STATIC_DRAW);group.push(b)
    })
    const w=[t,g.dark,g.rain,g.zone?-1:+g.under]
    if(!groups.baked){
      if((g.under||g.zone)&&!groups.caveTexture) {
        groups.caveTexture=true
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))
        gl.activeTexture(gl.TEXTURE0)
      }else if(!g.under&&!g.zone){bake(group,cam,w,detail);groups.baked=true}
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST);gl.enableVertexAttribArray(0)
    sky(cam,w)
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    const moving=scene(cam,w)
    gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2)
    gl.uniform1f(moving,0)
    const [x,,z]=cam.eye,s=cam.side[2],c=cam.side[0],q=cam.zoom[0]
    for(const b of group){
      const X=b.x-x,Z=b.z-z,d=X*s-Z*c
      if(d< -b.r||abs(X*c+Z*s)>max(0,d)/q+b.r*(1+1/q))continue
      if(b.fine&&d>26+detail*9||d>62+b.r)continue
      draw(b)
    }
    actors.clear();shadows.clear()
    gl.uniform1f(moving,2)
    const flush=()=>{if(actors.elements){upload(buffer,actors,gl.STREAM_DRAW);draw(buffer);actors.clear()}}
    cam.skeleton=pose(g,t,cam)
    build(actors,shadows,g,t,cam,()=>{if(actors.vertices>41400)flush()},()=>{flush();gl.uniform1f(moving,1)})
    flush()
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false);upload(buffer,shadows,gl.STREAM_DRAW);draw(buffer)
    gl.depthMask(true);gl.disable(gl.BLEND)
    drawCourier(cam,g,t,detail===0)
    gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2)
  }
  paint.portrait=(g,t,w,h,rect)=>{
    if(!backdrop)backdrop=program(skyV,fittingF)
    const size=min(rect.width*.957,rect.height)
    const offset=[(2*rect.x+rect.width)/w-1,1-(2*rect.y+rect.height)/h]
    const s=sin(.069),c=cos(.069)
    const cam={eye:[0,1.45,5.3],front:[0,-s,-c],up:[0,c,-s],side:[1,0,0],focus:[0,1,0],
      show:true,offset,size:1,zoom:[w/(2*size),h/(2*size)],radius:5.3}
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST);gl.enableVertexAttribArray(0)
    backdrop(cam,[t,...offset,0])
    gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2)
    cam.zoom=[4.16*size/w,4.16*size/h]
    cam.skeleton=pose(g,t,cam)
    drawCourier(cam,g,t)
    gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2)
  }
  return paint
}
