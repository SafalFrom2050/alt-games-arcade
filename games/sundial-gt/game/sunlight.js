import {identity} from './mesh.js'
import {scene} from './cinema.js'
const vs=`
precision highp float;
attribute vec3 aPos,aColor,aExtra;
uniform vec3 origin,right,up,front,eye,xDir,yDir,zDir;
uniform vec2 lens;
varying vec3 color,ext,wp;
varying float depth;
void main(){
 wp=origin+xDir*aPos.x+yDir*aPos.y+zDir*aPos.z;
 vec3 v=wp-eye;
 depth=dot(front,v); color=aColor;ext=aExtra;
 gl_Position=vec4(dot(v,right)*lens.x,dot(v,up)*lens.y,depth*1.000118-.320018,depth);
}
`
const fs=`
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D terrain,sheet,grain,district;
uniform vec4 climate,beams;
uniform vec2 ambient;
uniform vec3 eye;
uniform float time;
varying vec3 color,ext,wp;
varying float depth;
vec3 sun=vec3(.553,.755,.351);
float sat(float x){return clamp(x,0.,1.);}
void main(){
 float k=ext.z,alpha=1.;
 vec2 uv=ext.xy;
 vec3 v=normalize(wp-eye),c=color;
 if(k>.5&&k<1.5||k>12.5&&k<13.5){
   vec3 t=k>12.5?texture2D(district,uv).rgb:texture2D(terrain,uv).rgb;
   vec3 n=texture2D(grain,wp.xz*.094).rgb;
   vec3 a=texture2D(grain,wp.xz*.021).rgb;
   float gravel=smoothstep(.012,.16,abs(t.g-t.b));
   float rough=mix(.114,.227,gravel);
   float wear=(n.r-.5)*rough+(n.g-.5)*.043+(a.r-.5)*.109;
   float glint=pow(sat(dot(v,normalize(vec3(.23,-.21,1.)))),21.)*.15;
   c=t*color+wear+vec3(1.,.69,.4)*(glint*(.4+a.g)*(.82-gravel*.5));
 }else if(k>1.5&&k<4.5){
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   if(dot(v,n)>0.)n=-n;
   vec3 r=reflect(v,n);
   float f=pow(1.-abs(dot(v,n)),3.);
   vec3 env=mix(vec3(.21,.13,.20),vec3(1.,.8,.57),smoothstep(-.24,.03,r.y));
   env=mix(env,vec3(.11,.51,.817),smoothstep(.01,.73,r.y));
   env+=.2*smoothstep(.96,1.,sin(r.x*21.+r.z*13.)*.5+.5);
   float spec=pow(sat(dot(r,sun)),36.)+.65*pow(sat(dot(r,normalize(vec3(-.77,.33,-.32)))),52.);
   float key=.76+.25*dot(n,sun)+.126*n.y;
   if(k<2.5)c=mix(color,env,.38+.55*f)+spec*.45;
   else if(k<3.5)c=mix(c*key,env,.055+.34*f)+vec3(1.,.86,.68)*spec*.91;
   else c=mix(c,env,.45)+spec;
 }else if(k>4.5&&k<5.5)c*=1.25;
 else if(k>5.5&&k<6.5){
   vec4 m=texture2D(sheet,uv);if(m.a<.39)discard;c=m.rgb*color;
 }else if(k>6.5&&k<7.5){
   float a=texture2D(grain,wp.xz*vec2(.009,.06)+time*.004).r;
   float b=texture2D(grain,wp.xz*.003-time*.002).g;
   float s=pow(sat(dot(v,normalize(vec3(.23,-.05,1.)))),36.);
   c=mix(vec3(.007,.64,.63),vec3(.086,.3,.64),sat(depth/625.))+.09*b+.17*(a-.5);
   c+=vec3(1.,.69,.31)*s*(.27+smoothstep(.51,.8,a*b));
 }else if(k>7.5&&k<8.5){
    vec2 q=abs(uv-.5);
    alpha=.79*(1.-max(k-8.,0.)*10.)*(1.-smoothstep(.25,.49,max(q.x,q.y)+.16*min(q.x,q.y)));
 }else if(k>8.5&&k<10.5){
    float d=length(uv-.5)*2.;
    alpha=fract(k)*10.*pow(sat(1.-d),k<9.5?1.25:2.);
    if(k>9.5)c*=1.39;
 }else if(k>11.5&&k<12.5)alpha=.49*(1.-fract(k)*10.);
 else if(k>13.5&&k<14.5)c=mix(c*.53,c*1.47,climate.x);
 else if(k>14.5&&k<15.5)c+=.19*(texture2D(grain,wp.xz*.13).rrr-.5);
 else if(k>15.5){
    float wave=sin(wp.x*.52+wp.z*.36+time*1.25+sin(wp.y*.79-time)*.85);
    c*=.95+.18*smoothstep(.68,.95,wave);
 }
 float night=climate.x,dusk=climate.y,rain=climate.z,mist=climate.w;
 bool lit=(k>4.5&&k<5.5)||(k>13.5&&k<14.5);
 float fog=smoothstep(22.-mist*19.,mix(725.,152.,mist),depth)*.84;
 vec3 haze=mix(vec3(.67,.71,.83),vec3(1.,.76,.56),sat(.3+v.z*.66));
 if(k>10.5&&k<11.5)fog=.34+.36*smoothstep(730.,1760.,depth);
 else if(k>6.5&&k<7.5)fog*=.69;
 haze=mix(haze,vec3(1.,.53,.36),dusk*.84);
 haze=mix(haze,vec3(.57,.67,.73),max(mist,rain));
 haze=mix(haze,vec3(.087,.121,.273),night*.95);
 haze=mix(haze,vec3(.72,.37,.86),ambient.y*.59);
 if(!lit){
   vec2 rel=wp.xz-beams.xy;
   float along=dot(rel,beams.zw),side=abs(dot(rel,vec2(beams.w,-beams.z)));
   float cone=smoothstep(.2,2.4,along)*(1.-smoothstep(17.,57.,along))*(1.-smoothstep(.82+.19*along,2.7+.33*along,side));
   c*=mix(vec3(1.),vec3(1.09,.75,.57),dusk*.85);
   c*=mix(vec3(1.),vec3(.74,.84,.92),rain);
   float body=k>1.5&&k<4.5?.52:1.;
   c*=mix(vec3(1.),vec3(.21,.31,.55),night*body);
   if(k<6.5||k>12.5)c+=cone*(night*.93+rain*.19)*vec3(.87,.83,.63)*(.19+color*.37)*(1.-smoothstep(2.,10.,abs(wp.y-eye.y)));
   if(k>.5&&k<1.5||k>12.5&&k<15.5){
     float spec=pow(sat(1.+v.y),4.)*rain;
     c=mix(c,haze,spec*.31);
     c+=spec*vec3(.38,.15,.11)*smoothstep(.55,.69,texture2D(grain,wp.xz*.054).g);
   }
 }else fog*=.74;
 c+=vec3(.56,.64,.85)*ambient.x;
 haze+=vec3(.55,.61,.75)*ambient.x;
 c=mix(c,haze,fog);
 gl_FragColor=vec4(c,alpha);
}`
export function sunlight(canvas,world,car){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'high-performance'})
 if(!gl||!gl.getExtension('OES_standard_derivatives'))return null
 const program=gl.createProgram()
 for(let [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   let obj=gl.createShader(kind);gl.shaderSource(obj,src);gl.compileShader(obj)
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj))
   gl.attachShader(program,obj)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const U={},attrs=['aPos','aColor','aExtra'].map(n=>gl.getAttribLocation(program,n))
 for(let name of 'origin right up front eye xDir yDir zDir lens time climate beams ambient'.split(' '))U[name]=gl.getUniformLocation(program,name)
 for(let [i,name] of ['terrain','sheet','grain','district'].entries()){
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,world.textures[i===3?4:i])
   for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,i===2?gl.REPEAT:gl.CLAMP_TO_EDGE)
   if(i===1||i===2)gl.generateMipmap(gl.TEXTURE_2D)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===0||i===3?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.uniform1i(gl.getUniformLocation(program,name),i)
 }
 const gpu=new WeakMap(),stream=gl.createBuffer(),elements=gl.createBuffer()
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 for(let i of attrs)gl.enableVertexAttribArray(i)
 let last=null
 function draw(m,model=identity,alpha=false,dynamic=false){
  if(!m.data.length)return
  if(dynamic){gl.bindBuffer(gl.ARRAY_BUFFER,stream);gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STREAM_DRAW)}
  else if(!gpu.has(m)){
    let v=gl.createBuffer();gpu.set(m,v);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STATIC_DRAW)
  }else gl.bindBuffer(gl.ARRAY_BUFFER,gpu.get(m))
  for(let i=0;i<3;i++)gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,36,12*i)
  if(model!==last){
    gl.uniform3fv(U.origin,model.o);gl.uniform3fv(U.xDir,model.x);gl.uniform3fv(U.yDir,model.y);gl.uniform3fv(U.zDir,model.z);last=model
  }
  if(alpha){gl.enable(gl.BLEND);gl.depthMask(false)}
  if(m.indices){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices.subarray(0,m.used),gl.STREAM_DRAW)
    gl.drawElements(gl.TRIANGLES,m.used,gl.UNSIGNED_SHORT,0)
  }else gl.drawArrays(gl.TRIANGLES,0,m.data.length/9)
  if(alpha){gl.disable(gl.BLEND);gl.depthMask(true)}
 }
 return function(cam,g,t,detail){
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform3fv(U.right,cam.r);gl.uniform3fv(U.up,cam.up);gl.uniform3fv(U.front,cam.f);gl.uniform3fv(U.eye,cam.eye)
   gl.uniform2f(U.lens,2*cam.scale/cam.aspect,2*cam.scale);gl.uniform1f(U.time,t)
   const air=g.climate||{}
   gl.uniform4f(U.climate,air.night||0,air.sunset||0,air.rain||0,air.fog||0)
   gl.uniform4f(U.beams,g.x,g.z,Math.sin(g.a),Math.cos(g.a))
   gl.uniform2f(U.ambient,air.lightning||0,g.sky?1:0)
   scene(world,car,cam,g,t,detail,draw)
 }
}
