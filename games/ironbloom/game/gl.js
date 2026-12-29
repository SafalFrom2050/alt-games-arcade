import {seed,clamp,mix,TAU} from './matrix.js'
const header=`#version 300 es
precision highp float;
uniform mat4 vp,orient;
uniform vec2 lens;
uniform vec3 eye,sun,haze,zenith,sea,lightColor;
uniform float time;
uniform sampler2D grain;
`
const surface=`
float n(vec2 p){return texture(grain,p).r;}
float fb(vec2 p){return (n(p)*.55+n(p*2.21)*.27+n(p*4.53)*.13+n(p*10.)*.05);}
vec3 sky(vec3 r){
 float h=max(0.,r.y);
 float s=max(0.,dot(r,sun));
 vec3 fog=mix(haze,zenith,smoothstep(0.,.72,h));
 vec2 co=(r.xz/(.22+h))*.031+vec2(.01*time*.024,0);
 float f=fb(co+vec2(.35,.15));
 float cloud=smoothstep(.456,.59,f);
 vec3 top=mix(haze*.78+vec3(.05,.06,.1),lightColor*1.13,smoothstep(.49,.69,f+.058*r.y));
 fog=mix(fog,top,cloud*smoothstep(.01,.16,h)*.95);
 fog+=lightColor*(.27*pow(s,10.)+.51*pow(s,90.)+.92*smoothstep(.9975,.9986,s));
 return fog;
}
`
const backV=`
out vec3 ray;
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 ray=mat3(orient)*vec3(p*lens,1.);
 gl_Position=vec4(p,.99999,1.);
}`
const backF=surface+`
in vec3 ray;out vec4 color;
void main(){color=vec4(sky(normalize(ray)),1.);}`
const waterV=`out vec3 pos;
void main(){pos=eye+vec3((gl_VertexID==1?3.:-1.)*95.,-eye.y,(gl_VertexID==2?3.:-1.)*95.);
gl_Position=vp*vec4(pos,1.);}`
const waterF=`
in vec3 pos;
out vec4 color;
uniform vec3 fighter[2];
void main(){
 vec3 r=normalize(pos-eye);float d=distance(pos,eye);
 vec2 p=pos.xz;
 vec2 uv=p*vec2(.022,.045);
 float a=texture(grain,uv+vec2(time*.0012,time*.006)).r;
 float b=texture(grain,uv*2.1-vec2(time*.004,time*.002)+a*.018).r;
 float c=texture(grain,uv*3.94+vec2(time*.002,-time*.003)).r;
 float w=a*.45+b*.35+c*.2;
 vec3 v=reflect(r,normalize(vec3((a-.5)*.23,1.,(b-.5)*.36)));
 float glint=max(dot(v,sun),.0);
 vec3 col=mix(sea*(.5+w*.68),haze*.93,.74*pow(1.+r.y,5.));
 float inShade=0.;
 float foam=smoothstep(.724,.78,w)*.33;
 for(int i=0;i<2;i++){
  vec2 q=p-fighter[i].xz;
  float l=length(q)-fighter[i].y;
  vec2 foot=vec2(abs(q.x)-fighter[i].y*1.13,q.y);
  inShade=max(inShade,1.-smoothstep(.1,1.4,length(foot*vec2(1.1,.71))));
  foam+=.25*smoothstep(.84,.99,sin(length(foot)*17.-time*3.+w*4.))*(1.-smoothstep(.35,1.28,length(foot)));
  vec2 h=q+normalize(eye.xz-fighter[i].xz)*-1.12;
  col=mix(col,col*.49+vec3(.02,.028,.069),.92*(1.-smoothstep(.1,1.77,l)));
  col=mix(col,col*.58,.63*(1.-smoothstep(.18,1.74,length(h)+w*.55)));
  foam+=smoothstep(.41,.85,w)*(1.-smoothstep(.0,.98,l));
  foam+=smoothstep(.91,1.,sin(l*12.-time*4.+w*7.))*(1.-smoothstep(.23,3.6,l))*.39;
 }
 col+=lightColor*(.28*pow(glint,23.)+1.18*pow(glint,209.)+.54*smoothstep(.78,.84,w));
 col+=foam*vec3(.69,1.,.98);
 col=mix(col,vec3(.026,.118,.17),inShade*.95);
 color=vec4(mix(col,haze,smoothstep(17.,62.,d)),1.);
}`
const modelV=`
layout(location=0) in vec3 co;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
layout(location=3) in vec2 data;
uniform mat4 bone[44];
uniform int multi;
uniform vec3 effect;
uniform vec2 trim;
#ifdef SIGHT
uniform float socketId;
flat out int layer;
#endif
out vec3 tint;
out vec3 world;
out vec3 norm;
out float fog;
out float shiny;
out float occ;
void main(){
 mat4 m=bone[multi==1?gl_InstanceID:int(data.x)];
 vec3 p=(m*vec4(co/768.,1.)).xyz;
 vec3 n=normalize(mat3(m)*normal);
 world=p;norm=n;occ=data.y/255.;
 vec3 base=paint.rgb/255.;
 float kind=paint.w;
 if(trim.x>=0.){
   if(kind==1.&&base.r>base.g*1.32&&base.r>.42){
     if(trim.x==1.)base=base*vec3(1.06,.44,.59);
     if(trim.x==2.)base=base.bgr*vec3(.74,1.12,1.04)+.069;
     if(trim.x==3.)base=base.grb*vec3(.57,.89,1.12);
   }
   if(kind==2.&&base.r>.77&&base.b>.16&&trim.y>.5){
     base=vec3(.64)+.34*cos(vec3(0.,2.1,4.2)+trim.y*.91);
   }
   if(kind==2.&&base.b>.81&&trim.x==1.)base=vec3(.99,.76,.27);
 }
 float gloss=kind==1.?1.:0.;
 float key=dot(n,sun);
 vec3 r=normalize(eye-p);
 float edge=pow(1.-max(dot(r,n),0.),3.);
 float wrap=max(0.,min(1.,.5+key*.92));
 vec3 ambient=mix(vec3(.35,.45,.58),vec3(.85,.87,.99),n.y*.39+.48);
 vec3 warm=lightColor*(.16*wrap+.53*smoothstep(-.07,.21,key));
 vec3 fill=sea*max(0.,-n.y)*.21;
 vec3 rgb=base*(ambient+warm)+fill;
 rgb+=edge*(.105+.29*max(0.,key))*lightColor;
 if(kind>=2.)rgb=base*1.22+.04;
 rgb=mix(rgb,vec3(1.,.57,.32),effect.x);
 if(effect.y>0.&&kind>=2.)rgb=mix(rgb,vec3(1.,.93,.57),effect.y);
 tint=rgb*(.18+occ*.82);
 shiny=gloss;
 fog=clamp((distance(p,eye)-effect.z)*.027,0.,.995);
 gl_Position=vp*vec4(p,1.);
#ifdef SIGHT
 // Reveal the marked link with all its own relief intact, even through antlers.
 layer=trim.x>=0.?1:0;
 if(data.x==socketId){
   layer=2;
   gl_Position.z-=.065*gl_Position.w;
   if(kind>=2.)tint=vec3(1.,.972,.48);
   else tint=tint*1.09+vec3(.028,.042,.025);
 }
#endif
}`
const modelF=`
in vec3 tint,world,norm;in float fog,shiny,occ;
#ifdef SIGHT
uniform vec4 aperture;
flat in int layer;
#endif
out vec4 color;
void main(){
#ifdef SIGHT
 // The sight lets the pilot see through a crossing shoulder or visor.
 // Its feather is fixed to the display grid to avoid flashing with motion.
 if(layer==1){
  vec2 d=(gl_FragCoord.xy-aperture.xy)*aperture.z;
  float edge=smoothstep(.58,1.95,dot(d,d));
  float stepper=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  if(edge<=stepper)discard;
 }
#endif
 vec3 rgb=tint;
 vec3 n=normalize(norm);
 vec3 v=normalize(eye-world);
 vec3 refl=reflect(-v,n);
 if(shiny>.1){
  float f=dot(refl,sun);
  float stripe=smoothstep(-.17,.25,refl.y)-smoothstep(.26,.48,refl.y);
  float patina=texture(grain,world.xy*.08+world.z*.056).r;
  float s=pow(max(0.,f),20.)*.45+smoothstep(.92,.98,f)*.64;
  float rim=pow(max(0.,1.-abs(dot(n,v))),4.);
  rgb*=.752+patina*.102+.21*smoothstep(-.18,.12,refl.y)+stripe*.19;
  rgb+=(s*lightColor+stripe*vec3(.21,.18,.17)+.52*rim*lightColor+vec3(.04,.12,.15)*max(-refl.y,0.))*occ;
 }
 rgb=mix(rgb,haze,fog*(1.45-.45*fog));
 color=vec4(rgb,1.);
}`
export const rgb=h=>[16,8,0].map(i=>((h>>i)&255)/255)
export class Forge{
 constructor(canvas,bank){
  const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
  if(!gl)throw Error('WebGL 2 unavailable')
  const program=(v,f)=>{
   const p=gl.createProgram()
   for(const [s,t] of [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]]){
    const q=gl.createShader(t);gl.shaderSource(q,header+s);gl.compileShader(q)
    if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q))
    gl.attachShader(p,q);gl.deleteShader(q)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   const u={}
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const key=gl.getActiveUniform(p,i).name.replace('[0]','');u[key]=gl.getUniformLocation(p,key)
   }
   return {p,u}
  }
  this.program=program
  this.sky=program(backV,backF);this.water=program(waterV,waterF);this.model=program(modelV,modelF)
  this.sight=program('#define SIGHT\n'+modelV,'#define SIGHT\n'+modelF)
  this.bank=bank;this.slab=new Float32Array(16*44)
  const rand=seed(72),noise=new Uint8Array(256*256)
  for(let i=0;i<noise.length;i++)noise[i]=rand()*255
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,noise)
  gl.generateMipmap(gl.TEXTURE_2D)
  for(const m of Object.values(bank)){
    m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m.v,gl.STATIC_DRAW)
    for(const [i,n,t,o] of [[0,3,gl.SHORT,0],[1,3,gl.BYTE,6],[2,4,gl.UNSIGNED_BYTE,9],[3,2,gl.UNSIGNED_BYTE,13]]){
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,false,16,o)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW)
  }
  gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST)
 }
 use({p,u}){
   const gl=this.gl,{vp,eye,lens,rot}=this.camera
   gl.useProgram(p)
   gl.uniformMatrix4fv(u.vp??null,false,vp);gl.uniformMatrix4fv(u.orient??null,false,rot)
   gl.uniform2fv(u.lens??null,lens)
   gl.uniform3fv(u.eye??null,eye)
   gl.uniform1f(u.time??null,this.time)
   const [z,h,s,l]=this.colors
   gl.uniform3fv(u.zenith??null,rgb(z));gl.uniform3fv(u.haze??null,rgb(h))
   gl.uniform3fv(u.sea??null,rgb(s));gl.uniform3fv(u.lightColor??null,rgb(l))
   gl.uniform3fv(u.sun??null,this.sun)
   return u
 }
 begin(camera,t,colors,sun,fighters,low=false){
  this.camera=camera;this.time=t;this.colors=colors;this.sun=sun;this.low=low
  const g=this.gl;this.tris=2;this.calls=2
  g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight)
  g.disable(g.BLEND)
  g.clear(g.DEPTH_BUFFER_BIT)
  this.fighters=fighters
  g.enable(g.CULL_FACE);this.isSight=false;this.use(this.model)
 }
 horizon(){
  // Opaque depth already contains the giants, islands and falling petals.
  // Skip shaded water behind them, then fill only uncovered sky samples.
  const g=this.gl
  g.disable(g.CULL_FACE);g.bindVertexArray(null)
  const u=this.use(this.water);g.uniform3fv(u.fighter,this.fighters)
  g.drawArrays(g.TRIANGLES,0,3)
  this.use(this.sky);g.drawArrays(g.TRIANGLES,0,3)
 }
 focus(p,dir,radius=25){
  this.isSight=!!p
  if(!p){this.use(this.model);return}
  const u=this.use(this.sight),gl=this.gl
  this.socket=dir?'seal'+dir:'rotor'
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  gl.uniform4f(u.aperture,(1+p[0])*w*.5,(1+p[1])*h*.5,innerWidth/(w*radius),0)
 }
 draw(name,list,multi=false,flash=0,shine=0,fog=10,low=this.low){
  if(!list.length)return
  const g=this.gl,m=this.bank[name],u=(this.isSight?this.sight:this.model).u
  if(this.isSight)g.uniform1f(u.socketId,name==='Keeper'?-1:m.bones.findIndex(b=>b[0]===this.socket))
  const n=low?m.low:m.full,k=multi?list.length:1
  g.bindVertexArray(m.vao)
  for(let i=0;i<list.length;i++)this.slab.set(list[i],16*i)
  g.uniformMatrix4fv(u.bone,false,this.slab,0,list.length*16)
  g.uniform3f(u.effect,flash,shine,fog)
  g.uniform2f(u.trim,name==='Keeper'?this.frame:-1,this.graft??0)
  g.uniform1i(u.multi,+multi)
  g.drawElementsInstanced(g.TRIANGLES,n,g.UNSIGNED_SHORT,0,k)
  this.tris+=n*k/3;this.calls++
 }
}
