// Static indexed GPU geometry. Per-frame traffic is three float4s per joint.
// Poses are sampled from the Blender clip, then adjusted by the simulation.
import {gifts} from './gifts.js'
const vert=`
attribute vec3 pos;
attribute vec4 norm,color;
attribute float joint;
uniform vec3 eye,right,up,fwd;
uniform vec2 lens;
uniform vec4 atmosphere;
uniform vec3 skin,armor,light,fin,paint;
uniform vec3 coat,folds,lacquer,trim,visor;
uniform float unit;
uniform vec4 palette[72];
varying vec3 shading;
void main(){
 int j=int(joint+.5)*3;
 vec4 r=palette[j],u=palette[j+1],f=palette[j+2];
 vec4 q=vec4(pos*unit,1.);
 vec3 d=vec3(dot(r,q),dot(u,q),dot(f,q))-eye;
 float z=dot(d,fwd);
 gl_Position=vec4(lens.x*dot(d,right),lens.y*dot(d,up),1.001*z-.32,z);
 vec3 n=normalize(vec3(dot(r.xyz,norm.xyz),dot(u.xyz,norm.xyz),dot(f.xyz,norm.xyz)));
 vec3 v=normalize(-d),L=normalize(vec3(.52,.77,-.35));
 float day=dot(n,L),rim=1.-max(0.,dot(n,v));
 float m=color.a;
 vec3 c=color.rgb/255.;
 float ao=(norm.a<0.?norm.a+256.:norm.a)/255.;
 if(m==4.)c=skin*(c.g*1.35);
 if(m==5.)c=armor;
 if(m==6.)c=light;
 if(m==7.)c=fin;
 if(m==8.)c=paint;
 if(m==9.)c=coat;
 if(m==10.)c=folds;
 if(m==11.)c=lacquer;
 if(m==12.)c=trim;
 if(m==13.)c=visor;
 float fill=smoothstep(-.68,.85,day*.74+n.y*.26);
 vec3 shade=mix(vec3(.48,.4,.64),vec3(1.14,1.05,.94),fill);
 float metal=m==1.||m==12.?1.:0.;
 float spec=pow(max(0.,dot(n,normalize(v+L))),m==3.||m==13.?52.:24.);
 vec3 sun=vec3(1.,.7,.39);
 vec3 s=c*shade*(.4+.6*ao)+sun*(.19+metal*.78)*spec*ao;
 s+=rim*rim*(vec3(.18,.67,.98)*max(0.,-n.x)*.66+sun*max(0.,day+.22)*.55)*ao;
 s+=metal*c*smoothstep(.05,.34,n.y)*.27+vec3(.22,.49,.74)*atmosphere.w*(.45+n.y*.48);
 if(m==2.||m==6.)s=c;
 shading=mix(s,atmosphere.rgb,.94*smoothstep(36.,292.,z));
}`
const frag='precision mediump float;varying vec3 shading;void main(){gl_FragColor=vec4(shading,1.);}'
const {sin,cos,min,floor}=Math
const basis=(T)=>{
 const p=T(0,0,0),x=T(1,0,0),y=T(0,1,0),z=T(0,0,1)
 return [x[0]-p[0],y[0]-p[0],z[0]-p[0],p[0],x[1]-p[1],y[1]-p[1],z[1]-p[1],p[1],x[2]-p[2],y[2]-p[2],z[2]-p[2],p[2]]
}
const scratch=new Float32Array(9)
function compose(out,j,bone,command,root){
 const [,parent,px,py,pz,seq]=bone,idx=j*12
 if(!j){out.set(root);return}
 if(command?.world){out.set(basis(command.world),idx);return}
 let a=command||[]
 if(seq.length){
   const phase=typeof command==='number'?command:command?.phase
   const sample=Number.isFinite(phase)?Math.max(0,min(seq.length-1,phase*(seq.length-1))):0,b=floor(sample)
   const c=seq[b],d=seq[min(seq.length-1,b+1)],t=sample-b
   for(let k=0;k<9;k++)scratch[k]=c[k]+(d[k]-c[k])*t+(command?.offset?.[k]||0)
   a=scratch
 }
 const [pitch=0,yaw=0,roll=0,dx=0,dy=0,dz=0,x=1,y=1,z=1]=a
 // Blender XYZ in X,-Z,Y authoring space maps to Ry * Rz * Rx.
 const c=cos(pitch),s=sin(pitch),u=cos(yaw),v=sin(yaw),h=cos(roll),w=sin(roll)
 for(let i=0;i<12;i+=4){
   const k=parent*12+i,l=out[k],m=out[k+1],n=out[k+2]
   const r=l*u-n*v,f=l*v+n*u,e=m*h-r*w
   const X=(r*h+m*w)*x,Y=(e*c+f*s)*y,Z=(f*c-e*s)*z,o=idx+i
   out[o]=X;out[o+1]=Y;out[o+2]=Z
   out[o+3]=out[k+3]+l*(px+dx)+m*(py+dy)+n*(pz+dz)-px*X-py*Y-pz*Z
 }
}
export function rigRenderer(gl,program){
 const {p,u}=program(vert,frag)
 const suit=['coat','folds','lacquer','trim','visor']
 for(const name of ['unit','palette[0]','skin','armor','light','fin','paint',...suit])u[name]=gl.getUniformLocation(p,name)
 const A=['pos','norm','color','joint'].map(key=>gl.getAttribLocation(p,key))
 const matrices=new Float32Array(24*12),views=Array.from({length:25},(_,i)=>matrices.subarray(0,i*12))
 const cache=new Map()
 const vector=(n,c)=>gl.uniform3f(u[n],(c>>16)/255,(c>>8&255)/255,(c&255)/255)
 function load(model){
   if(cache.has(model))return cache.get(model)
   const [unit,count,light,full,rig,bytes]=model,bin=atob(bytes)
   const data=new Uint8Array(bin.length)
   for(let k=0;k<bin.length;k++)data[k]=bin.charCodeAt(k)
   function buffer(target,arr){
     const buf=gl.createBuffer();gl.bindBuffer(target,buf);gl.bufferData(target,arr,gl.STATIC_DRAW);return buf
   }
   const v=buffer(gl.ARRAY_BUFFER,data.subarray(0,16*count)),i=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(data.buffer,16*count))
   const gpu={unit,light,full,rig,v,i};cache.set(model,gpu);return gpu
 }
 function draw(list,cam,g,ambient){
   if(!list.length)return
   gl.useProgram(p)
   const {b}=g.path
   gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.right,cam.r);gl.uniform3fv(u.up,cam.u);gl.uniform3fv(u.fwd,cam.f)
   gl.uniform2f(u.lens,cam.fy/cam.aspect,cam.fy);gl.uniform4fv(u.atmosphere,ambient)
   vector('skin',b.scales);vector('armor',b.armor);vector('light',b.light);vector('fin',b.fin);vector('paint',g.board.color)
   const outfit=gifts[g.look||0]
   for(let i=0;i<5;i++)vector(suit[i],outfit[i+2])
   for(const k of A)gl.enableVertexAttribArray(k)
   let prev
   for(const item of list){
      const asset=load(item.model),{unit,light,full,rig,v,i}=asset
      if(prev!==asset){
        gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i)
        gl.vertexAttribPointer(A[0],3,gl.SHORT,false,16,0)
        gl.vertexAttribPointer(A[1],4,gl.BYTE,false,16,6)
        gl.vertexAttribPointer(A[2],4,gl.UNSIGNED_BYTE,false,16,10)
        gl.vertexAttribPointer(A[3],1,gl.UNSIGNED_BYTE,false,16,14)
        gl.uniform1f(u.unit,unit);prev=asset
      }
      const root=basis(item.frame)
      for(let j=0;j<rig.length;j++)compose(matrices,j,rig[j],item.pose?.[rig[j][0]],root)
      gl.uniform4fv(u['palette[0]'],views[rig.length])
      gl.drawElements(gl.TRIANGLES,item.low?light:full,gl.UNSIGNED_SHORT,0)
   }
   for(const k of A)gl.disableVertexAttribArray(k)
   list.length=0
 }
 return draw
}
