import meta from '../art/reef.json'
import library from '../art/reef.bin'
export const {sin,cos,abs,sqrt,PI,hypot,min,max,atan2,exp}=Math,TAU=PI*2
export const clamp=(x,l=0,h=1)=>min(max(x,l),h),mix=(a,b,s)=>a+(b-a)*s,
 rgb=c=>[c>>16&255,c>>8&255,c&255].map(x=>x/255)
export function random(seed){let x=seed|0;return ()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296}}
const common=`
precision highp float;
uniform vec3 origin,eye,boat,front,right,up,top,water,deep,key,torch,beam,trim;
uniform vec4 lens; // x,y focal, phase, sonar
uniform vec4 fog; // range, lamp, movement, threat
#define time lens.z
uniform sampler2D field;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 view(vec3 p){vec3 v=p-eye;return vec3(dot(v,right),dot(v,up),dot(v,front));}
vec4 project(vec3 p){return vec4(p.xy*lens.xy,p.z*1.001-.42,p.z);}
vec3 sea(vec3 d){
 float e=clamp(.31+d.y*.88,0.,1.);
 float sun=max(0.,dot(d,key));
 return mix(mix(deep,water,smoothstep(.0,.66,e)),top,smoothstep(.45,1.,e)*.87)
    +top*(.1*pow(sun,7.)+.47*pow(sun,56.));
}
`
const vs=common+`
layout(location=0) in vec3 P;
layout(location=1) in vec4 N;
layout(location=2) in vec4 C;
layout(location=3) in vec4 pos;
layout(location=4) in vec4 angle;
layout(location=5) in vec4 scale;
uniform int kind;
out vec3 color,normal,wpos;
// Material, mesh kind and instance flags are discrete. Interpolation can
// turn a hull ID of 1 into 0.99999 on mobile and punch holes in Kestrel.
flat out vec4 mat;
void main(){
 vec3 p=P,n=N.xyz/126.;
 float b=N.w,t=time+pos.w;
 float k=angle.w;
 if(kind==1){
   if(b==1.||b==2.){
     float a=sign(p.x)*(.08+.115*sin(t*2.65)+k*.2);
     float side=sign(p.x);p.x-=side*1.27;p.xy=rot(a)*p.xy;p.x+=side*1.27;n.xy=rot(a)*n.xy;
   }else if(b>=3.){
     float s=sign(p.x);vec2 pivot=vec2(1.035*s,.01);mat2 m=rot(s*t*(5.+k*19.));
     p.xy=m*(p.xy-pivot)+pivot;n.xy=m*n.xy;
   }
 }else if(kind==2||kind==3||kind==4){
    float rate=kind==2?1.52:kind==3?4.1:7.9;
    float l=kind==2?14.:kind==3?4.:.6;
    float ph=t*rate+p.z*2.65/l;
    float f=max(.0,-p.z/l+.13);
    float swim=sin(ph)*l*f*f*.24;
    if(kind==2){
      p.y+=swim;
      p.x+=cos(ph*.91)*l*(.03+.1*f*f);
      n.yz=rot(-cos(ph)*f*.37)*n.yz;
    }else{
      p.x+=swim;
      n.xz=rot(-cos(ph)*f*.55)*n.xz;
    }
    if(b==1.){
      float s=sign(P.x);
      float a=sin(t*rate-abs(p.x)/l*1.53+p.z*.097)*s*(kind==3?.22:.48)*smoothstep(.02,.4,abs(P.x)/l);
      p.xy=rot(a)*p.xy;n.xy=rot(a)*n.xy;
    }
    if(b==3.)p.y-=.42*k*smoothstep(.2,3.,p.z);
    if(b==5.){
      float flex=kind==2?smoothstep(1.9,3.4,length(P.xy)):1.;
      p.y+=.31*flex*sin(ph*1.55+p.x);p.x+=.181*flex*cos(ph*1.2);
    }
    if(kind==2&&b==6.){
      float blink=1.-smoothstep(.012,.145,abs(mod(t+.65,4.81)-2.42));
      p.y+=(.41-P.y)*blink;
      p.x-=sign(P.x)*.21*blink;
    }
 }else if(kind==10){
    float wave=p.y*.61+t*1.92,f=smoothstep(.21,12.,-p.y);
    p.xz*=1.+.112*sin(wave);
    p.x+=sin(p.y*.35+t)*(.54+f*.92);
    if(b==2.){p.z+=.48*sin(wave)*f;p.xz=rot(.19*sin(t*.86)*f)*p.xz;}
 }else if(kind==5){
    p.xz*=1.+.18*sin(t*2.+p.y*1.17);
    p.y+=.15*cos(t*2.+p.y);
    if(b==5.)p.x+=.37*sin(p.y*2.+t*3.)*min(1.,-p.y*.4);
 }else if(kind==6){
    p.x+=sin(t*1.19+p.y*.49+pos.z)*p.y*.105;
    p.z+=cos(t*.8+p.y*.32+pos.x)*p.y*.069;
 }
 p*=scale.xyz;n/=scale.xyz;
 mat2 a=rot(angle.z),d=rot(-angle.y),r=rot(-angle.x);
 p.xy=a*p.xy;n.xy=a*n.xy;p.yz=d*p.yz;n.yz=d*n.yz;p.xz=r*p.xz;n.xz=r*n.xz;
 wpos=p+pos.xyz;normal=normalize(n);color=C.rgb/255.;
 if(kind==1&&C.r==255.&&C.g==179.&&C.b==48.)color=trim;
 if(kind==3&&C.a==0.)color*=mix(vec3(1.),torch,scale.w);
 if(kind==7||kind==6||kind==8)color*=mix(vec3(1.),torch,scale.w);
 mat=vec4(C.a,float(kind),k,pos.w);
 gl_Position=project(view(wpos));
}`
const fs=common+`
in vec3 color,normal,wpos;
flat in vec4 mat;
out vec4 frag;
void main(){
 vec3 v=eye-wpos;float dist=max(.01,length(v));v/=dist;
 if(mat.y!=1.){
   vec3 axis=boat-eye;
   float along=dot(wpos-eye,axis)/dot(axis,axis);
   if(along<1.19){
     float fade=length(wpos-eye-axis*along)-mix(1.7,2.95,along)+max(0.,along-1.065)*25.;
     if(fade<0.||dist<1.8)discard;
     if(fade<.88&&fade<.88*fract(dot(vec2(.7821,.3347),gl_FragCoord.xy)))discard;
   }
 }
 vec3 n=normalize(normal);
 if(dot(n,v)<0.)n=-n;
 float nv=dot(n,v);
 vec3 L=normalize(vec3(-.39,.84,-.34));
 float rim=pow(1.-nv,3.2);
 float lit=max(0.,.5+.5*dot(n,L));
 float shiny=mat.x==3.?1.:mat.x==2.?.77:.24;
 vec2 uv=(wpos.xz+wpos.y*vec2(.39,-.28))*.037;
 vec3 w1=texture(field,uv+time*vec2(.018,-.021)).rgb;
 vec3 w2=texture(field,uv.yx*1.22+time*.014).rgb;
 float caustic=pow(max(.0,1.-abs(w1.x+w2.x-1.)),13.)*.24+.37*w2.y;
 float depth=clamp(wpos.y*.013+.64,.29,1.);
 vec3 amb=mix(vec3(.23,.32,.57),vec3(.8,1.,1.),n.y*.5+.5);
 vec3 c=color*(amb*.56+lit*lit*vec3(.86,.81,.63))*(.73+.29*depth);
 if(mat.y==7.||mat.y==6.||mat.y==8.)c*=.68+.55*w1.b;
 vec3 delta=wpos-boat;float range=length(delta);
 float lamp=fog.y*smoothstep(.61,.96,dot(delta/max(.02,range),beam))*(1.-smoothstep(1.,28.,range));
 c+=color*vec3(.97,.9,.68)*lamp;
 c+=(color*.61+vec3(.07,.3,.32))*caustic*max(0.,n.y+.23);
 c+=rim*(vec3(.08,.42,.62)+.5*top)*(.3+.6*lit);
 float spec=max(0.,dot(normalize(L+v),n));
 c+=vec3(1.,.98,.8)*shiny*(pow(spec,26.)*.59+pow(spec,80.)*.72);
 if(mat.x==3.){
   vec3 refl=reflect(-v,n);
   c=mix(c,sea(refl)*vec3(.47,.92,1.27)+rim*.72,.64);
   c+=vec3(.74,.95,1.)*smoothstep(.91,1.,refl.y)*.64;
 }
 float em=mat.x==1.?1.:0.;
 if(em>.5)c=color*(1.15+.12*cos(wpos.z*2.+time*3.))+.08;
 if(mat.y==2.){
    float litWave=mix(.15,1.,smoothstep(0.,16.,lens.w-length(wpos-origin)));
    c*=mix(.68,1.,litWave);
    c+=vec3(.12,.4,.45)*litWave*rim + em*vec3(.09,.39,.44)*litWave;
    c+=vec3(.03,.19,.23)*pow(.5+.5*cos(wpos.y*11.+wpos.z*3.+w2.x),7.)*lit*litWave;
 }
 if(mat.y==7.){
    float veins=texture(field,vec2(wpos.x+wpos.z*.93,wpos.y*4.+w2.z)*.028).x;
    c*=.8+.31*veins+.09*w2.b;
 }
 if(mat.y==2.&&mat.x==5.){c=color*1.09+.043*spec;em=1.;}
 float m=dist/fog.x;
 float trans=exp(-m*(.78+m*.59));
 float sonar=1.-smoothstep(.0,2.3,abs(length(wpos-origin)-lens.w));
 c+=vec3(.16,.85,.95)*sonar*(rim+.18);
 c=mix(sea(-v),c,mix(trans,sqrt(trans),em));
 c=mix(c,sea(-v),smoothstep(1.28,1.63,m));
 frag=vec4(c,1.);
}`
// Compact path only for the three closed rock meshes. Move the inexpensive,
// slowly varying part of their lighting to the vertices. Keep per-pixel
// caustics, sonar, lamp and the same sightline corridor round the tug.
const cliffVS=common+`
layout(location=0) in vec3 P;
layout(location=1) in vec4 N;
layout(location=2) in vec4 C;
layout(location=3) in vec4 pos;
layout(location=4) in vec4 angle;
layout(location=5) in vec4 scale;
out vec3 color,wpos,haze;
out vec4 clipRay;
out float sun;
void main(){
 mat2 rotY=rot(-angle.x);
 vec3 p=P*scale.xyz,n=N.xyz/scale.xyz;
 p.xz=rotY*p.xz;n.xz=rotY*n.xz;
 wpos=p+pos.xyz;
 vec3 v=normalize(eye-wpos);
 n=normalize(n);
 float rim=1.-clamp(dot(n,v),0.,1.);
 float lit=max(0.,.5+.5*dot(n,vec3(-.39,.84,-.34)));
 vec3 amb=mix(vec3(.23,.32,.57),vec3(.8,1.,1.),n.y*.5+.5);
 color=C.rgb/255.*mix(vec3(1.),torch,scale.w)*(amb*.56+lit*lit*vec3(.86,.81,.63))*(.73+.29*clamp(wpos.y*.013+.64,.29,1.));
 color+=rim*rim*rim*(vec3(.08,.42,.62)+.5*top)*(.3+.6*lit);
 sun=max(0.,n.y+.23);
 haze=sea(-v);
 vec3 axis=boat-eye;
 float along=dot(wpos-eye,axis)/dot(axis,axis);
 clipRay=vec4(wpos-eye-axis*along,along);
 gl_Position=project(view(wpos));
}`
const cliffFS=common+`
in vec3 color,wpos,haze;
in vec4 clipRay;
in float sun;
out vec4 frag;
void main(){
 if(clipRay.w<1.19){
   float fade=length(clipRay.xyz)-mix(1.7,2.95,clipRay.w)+max(0.,clipRay.w-1.065)*25.;
   if(fade<0.||length(wpos-eye)<1.8)discard;
   if(fade<.88&&fade<.88*fract(dot(vec2(.7821,.3347),gl_FragCoord.xy)))discard;
 }
 vec2 uv=(wpos.xz+wpos.y*vec2(.39,-.28))*.037;
 vec3 w=textureLod(field,uv+time*vec2(.018,-.021),.55).rgb;
 vec3 c=color*(.63+.61*w.b)+sun*(.38*w.y+.028)*(color+vec3(.05,.28,.36));
 vec3 delta=wpos-boat;
 float range=length(delta);
 float lamp=fog.y*smoothstep(.61,.96,dot(delta,beam)/max(.02,range))*(1.-smoothstep(1.,28.,range));
 c+=lamp*(color+vec3(.033,.061,.055));
 float m=length(wpos-eye)/fog.x;
 float trans=exp(-m*(.78+m*.59))*(1.-smoothstep(1.28,1.63,m));
 if(lens.w<140.)c+=vec3(.08,.37,.44)*(1.-smoothstep(0.,2.3,abs(length(wpos-origin)-lens.w)));
 frag=vec4(mix(haze,c,trans),1.);
}`
const screen=`out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,.9999,1.);
}`
const sky=common+`
in vec2 uv;
out vec4 frag;
void main(){
 vec2 xy=(uv*2.-1.)/lens.xy;
 vec3 d=normalize(front+xy.x*right+xy.y*up);
 vec2 tc=d.xz/(max(.0,d.y)+.064)*.37;
 vec3 a=texture(field,tc+time*.016).rgb;
 vec3 b=texture(field,tc*vec2(.8,-1.2)-time*.011).rgb;
 float wash=(a.y+b.y)*.28+.82*a.x*b.x;
 vec3 c=sea(d)+top*(wash-.12)*smoothstep(.01,.72,d.y);
 frag=vec4(c,1.);
}`
const dots=common+`
layout(location=0) in vec4 P;
layout(location=1) in vec4 shade;
layout(location=2) in float type;
out vec3 col;
flat out highp float style;
out vec2 st;
void main(){
 vec3 p=view(P.xyz);
 float f=smoothstep(.32,1.7,p.z);
 st=vec2((gl_VertexID==1||gl_VertexID==2||gl_VertexID==4)?1.:-1.,(gl_VertexID==2||gl_VertexID==4||gl_VertexID==5)?1.:-1.);
 p.xy+=P.w*st;
 gl_Position=project(p);
 col=shade.rgb*shade.a*f;style=type;
}`
const sparkle=`precision mediump float;
in vec3 col;
flat in highp float style;
in vec2 st;
out vec4 frag;
void main(){
 float r=dot(st,st);
 float a=max(0.,1.-r);
 float b=a*a*(.38+.62*a*a*a*a);
 if(style>1.5)b=(.3+.7*max(0.,st.y))*max(0.,1.-abs(r-.71)*5.)+.09*a;
 else if(style>.5)b+=.84*max(0.,1.-r*8.)+.29*max(0.,1.-abs(st.x)*22.)*a+.4*max(0.,1.-abs(st.y)*24.)*a;
 frag=vec4(col*b,1.);
}`
const post=common+`
in vec2 uv;
uniform sampler2D image;
uniform vec2 pixel;
out vec4 frag;
void main(){
 vec2 q=uv*2.-1.;
 vec3 d=normalize(front+q.x/lens.x*right+q.y/lens.y*up);
 vec2 ray=vec2((d.x+.21*d.y)/(1.48+d.y),d.z*.56);
 float t=time*.018;
 vec3 s=texture(field,ray*vec2(1.66,.15)+t*.85).rgb;
 vec3 r=texture(field,ray*vec2(4.2,.17)-t*.24).rgb;
 float rays=pow(s.x*.54+r.x*.46,3.);
 vec2 wob=(texture(field,uv*.71+time*.014).xz-.5)*(.001+.003*q.y*q.y)*fog.z;
 vec3 c=texture(image,uv+wob).rgb;
 c+=top*(.013+.38*rays)*(.62+d.y*.54)*(.87-.4*c.r);
 float mn=dot(q,q)*.5;
 c*=1.01-.34*mn*mn;
 c+=vec3(.8,.096,.03)*fog.w*mn*mn;
 c+=.016*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5);
 frag=vec4(c,1.);
}`
// A seamless field for caustics, water refraction and soft light shafts.
function noise(){
 const rnd=random(171),N=256,b=new Uint8Array(N*N*4)
 const tables=[4,8,16,32,64].map(k=>[k,Float32Array.from({length:k*k},()=>rnd())])
 const sm=x=>x*x*(3-2*x)
 function val(i,x,y){
   const [k,A]=tables[i];x*=k;y*=k
   const a=x|0,d=y|0,s=sm(x-a),t=sm(y-d),u=(a+1)%k,v=(d+1)%k
   return mix(mix(A[d*k+a],A[d*k+u],s),mix(A[v*k+a],A[v*k+u],s),t)
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   let u=x/N,v=y/N,k=(y*N+x)*4
   const f=val(1,u,v)*.48+val(2,u,v)*.29+val(3,u,v)*.15+val(4,u,v)*.08
   b[k]=clamp((f-.48)*2+.45)*255
   b[k+1]=255*Math.pow(1-abs(f-.49)*1.7,18)
   b[k+2]=255*(val(0,u,v)*.54+f*.46)
   b[k+3]=255
 }
 return b
}
export function renderer(canvas){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:true,powerPreference:'high-performance'})
 if(!gl)throw Error('WebGL 2 is unavailable')
 const G=gl,F=gl.FRAMEBUFFER,B=G.ARRAY_BUFFER,T=G.TEXTURE_2D
 const shader=(type,source)=>{
    const sh=G.createShader(type)
    G.shaderSource(sh,'#version 300 es\n'+source);G.compileShader(sh)
    if(!G.getShaderParameter(sh,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(sh))
    return sh
 }
 function program(v,f){
    const p=G.createProgram()
    G.attachShader(p,shader(G.VERTEX_SHADER,v));G.attachShader(p,shader(G.FRAGMENT_SHADER,f))
    G.linkProgram(p)
    if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p))
    G.useProgram(p)
    const u={}
    for(let i=0;i<G.getProgramParameter(p,G.ACTIVE_UNIFORMS);i++){
       let n=G.getActiveUniform(p,i).name
       u[n]=G.getUniformLocation(p,n)
    }
    if(u.image)G.uniform1i(u.image,1)
    return {p,u}
 }
 const backdrop=program(screen,sky),body=program(vs,fs),spark=program(dots,sparkle),finish=program(screen,post),cliff=program(cliffVS,cliffFS)
 const tex=()=>{const t=G.createTexture();G.bindTexture(T,t);G.texParameteri(T,G.TEXTURE_MIN_FILTER,G.LINEAR);G.texParameteri(T,G.TEXTURE_MAG_FILTER,G.LINEAR);return t}
 const field=tex()
 G.texImage2D(T,0,G.RGBA,256,256,0,G.RGBA,G.UNSIGNED_BYTE,noise())
 G.generateMipmap(T);G.texParameteri(T,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR)
 const frame=G.createFramebuffer(),depth=G.createRenderbuffer()
 G.activeTexture(G.TEXTURE1)
 const scene=tex()
 G.texParameteri(T,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);G.texParameteri(T,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
 let width=0,height=0
 const resize=()=>{
   if(width===canvas.width&&height===canvas.height)return
   width=canvas.width;height=canvas.height
   G.bindTexture(T,scene)
   G.texImage2D(T,0,G.RGBA,width,height,0,G.RGBA,G.UNSIGNED_BYTE,null)
   G.bindRenderbuffer(G.RENDERBUFFER,depth)
   G.renderbufferStorage(G.RENDERBUFFER,G.DEPTH_COMPONENT16,width,height)
   G.bindFramebuffer(F,frame)
   G.framebufferTexture2D(F,G.COLOR_ATTACHMENT0,T,scene,0)
   G.framebufferRenderbuffer(F,G.DEPTH_ATTACHMENT,G.RENDERBUFFER,depth)
   G.viewport(0,0,width,height)
 }
 const attr=(i,n,type,stride,offset,d=0)=>{
   G.enableVertexAttribArray(i);G.vertexAttribPointer(i,n,type,false,stride,offset);G.vertexAttribDivisor(i,d)
 }
 const vertices=G.createBuffer(),indices=G.createBuffer()
 const lib=Uint8Array.from(atob(library),c=>c.charCodeAt(0))
 G.bindBuffer(B,vertices);G.bufferData(B,lib,G.STATIC_DRAW)
 G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,indices);G.bufferData(G.ELEMENT_ARRAY_BUFFER,lib,G.STATIC_DRAW)
 const groups={},list=[],packed=new DataView(lib.buffer)
 for(const [name,[kind,o,n,size,r]] of Object.entries(meta)){
   const vao=G.createVertexArray(),instance=G.createBuffer()
   G.bindVertexArray(vao);G.bindBuffer(B,vertices);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,indices)
   attr(0,3,G.FLOAT,20,o);attr(1,4,G.BYTE,20,o+12);attr(2,4,G.UNSIGNED_BYTE,20,o+16)
   G.bindBuffer(B,instance);for(let j=0;j<3;j++)attr(j+3,4,G.FLOAT,48,j*16,1)
   // Narrow columns and tall plants use a cylinder around their real center.
   // Vertex sway is bounded by 0.126 times local height in the xz plane.
   let lo=Infinity,hi=-Infinity,extent=0
   for(let i=o;i<o+n*20;i+=20){
     const x=packed.getFloat32(i,true),y=packed.getFloat32(i+4,true),z=packed.getFloat32(i+8,true)
     lo=min(lo,y);hi=max(hi,y);extent=max(extent,sqrt(x*x+z*z)+(kind===6?.127*abs(y):0))
   }
   list.push(groups[name]={kind,size,r,extent,center:(lo+hi)*.5,half:(hi-lo)*.5,vao,instance,offset:o+n*20,data:new Float32Array(1024*12),n:0,name})
 }
 const dotVA=G.createVertexArray(),dotV=G.createBuffer(),particles=new Float32Array(9*4096)
 G.bindVertexArray(dotVA);G.bindBuffer(B,dotV)
 attr(0,4,G.FLOAT,36,0,1);attr(1,4,G.FLOAT,36,16,1);attr(2,1,G.FLOAT,36,32,1)
 G.bindVertexArray(null)
 let count=0,cam,uniforms,hx,hy,rx,ry,vy,fy,compact
 const stats={draws:0,triangles:0,dots:0,models:{}}
 function begin(c,u,low=false){
   cam=c;uniforms={...u,...c};compact=low
   hx=1/c.lens[0];hy=1/c.lens[1]
   rx=sqrt(1+hx*hx);ry=sqrt(1+hy*hy)
   fy=abs(c.front[1]);vy=abs(c.up[1])
   for(const g of list)g.n=0
   count=0
 }
 function draw(name,x,y,z,s=1,yaw=0,pitch=0,roll=0,phase=0,power=0,sy=s,sz=s,tint=0){
   const g=groups[name]
   const a=x-cam.eye[0],c=z-cam.eye[2]
   const upright=g.kind>=6&&g.kind<=9&&!roll&&!pitch
   const b=y-cam.eye[1]+(upright?g.center*sy:0)
   const d=a*cam.front[0]+b*cam.front[1]+c*cam.front[2]
   const r=upright?g.extent*max(abs(s),abs(sz)):g.r*max(abs(s),abs(sy),abs(sz))*1.18
   const height=upright?g.half*abs(sy):0,zpad=r+height*fy
   if(d<-zpad||d-zpad>uniforms.fog[0]*1.65)return
   if(abs(a*cam.right[0]+c*cam.right[2])>d*hx+rx*r+hx*height*fy)return
   const vertical=upright?(fy+vy*hy)*r+(vy+fy*hy)*height:ry*r
   if(abs(a*cam.up[0]+b*cam.up[1]+c*cam.up[2])>d*hy+vertical)return
   if(g.n>=1024)return
   const data=g.data
   let j=g.n++*12
   data[j++]=x;data[j++]=y;data[j++]=z;data[j++]=phase
   data[j++]=yaw;data[j++]=pitch;data[j++]=roll;data[j++]=power
   data[j++]=s;data[j++]=sy;data[j++]=sz;data[j]=tint
 }
 function dot(x,y,z,r,col,a=1,type=0){
   if(count>=4096||a<.002)return
   const X=x-cam.eye[0],Y=y-cam.eye[1],Z=z-cam.eye[2]
   const d=X*cam.front[0]+Y*cam.front[1]+Z*cam.front[2]
   if(d<.32||abs(X*cam.right[0]+Z*cam.right[2])>d*hx+r||abs(X*cam.up[0]+Y*cam.up[1]+Z*cam.up[2])>d*hy+r)return
   let i=count++*9
   particles[i++]=x;particles[i++]=y;particles[i++]=z;particles[i++]=r
   particles[i++]=(col>>16)/255;particles[i++]=(col>>8&255)/255;particles[i++]=(col&255)/255
   particles[i++]=a;particles[i]=type
 }
 function use({p,u}){
   G.useProgram(p)
   for(const n in uniforms){
     if(!u[n])continue
     let a=uniforms[n]
     if(a.length===3)G.uniform3fv(u[n],a)
     else G.uniform4fv(u[n],a)
   }
 }
 function flush(){
   resize()
   G.bindFramebuffer(F,frame);G.disable(G.BLEND);G.enable(G.DEPTH_TEST);G.depthMask(true);G.clear(G.DEPTH_BUFFER_BIT)
   let shader=null
   stats.draws=3;stats.triangles=0;stats.dots=count
   for(const g of list){
     stats.models[g.name]=g.n
     if(!g.n)continue
     const next=compact&&g.kind===7?cliff:body
     if(next!==shader){
        if(next===cliff){
          // Closed, outward-wound Blender solids face clockwise with +Z forward.
          G.enable(G.CULL_FACE);G.cullFace(G.FRONT)
        }else if(shader===cliff)G.disable(G.CULL_FACE)
        use(next);shader=next
     }
     G.bindVertexArray(g.vao);G.bindBuffer(B,g.instance);G.bufferData(B,g.data,G.STREAM_DRAW,0,g.n*12)
     if(shader===body)G.uniform1i(body.u.kind,g.kind)
     G.drawElementsInstanced(G.TRIANGLES,g.size,G.UNSIGNED_SHORT,g.offset,g.n)
     stats.draws++;stats.triangles+=g.n*g.size/3
   }
   if(shader===cliff)G.disable(G.CULL_FACE)
   // Draw the far plane after opaque geometry so covered water can fail
   // depth testing before sampling the sky and surface caustic textures.
   G.depthMask(false);G.bindVertexArray(null);use(backdrop);G.drawArrays(G.TRIANGLES,0,3)
   G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE)
   use(spark);G.bindVertexArray(dotVA);G.bindBuffer(B,dotV);G.bufferData(B,particles,G.STREAM_DRAW,0,count*9)
   G.drawArraysInstanced(G.TRIANGLES,0,6,count)
   G.disable(G.BLEND);G.disable(G.DEPTH_TEST)
   G.bindFramebuffer(F,null);G.bindVertexArray(null);use(finish);G.drawArrays(G.TRIANGLES,0,3)
 }
 return {draw,dot,begin,flush,stats}
}
