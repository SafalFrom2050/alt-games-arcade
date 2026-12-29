// Small indexed meshes. Local forward is -Z. Vertex colour includes the
// key light and sky fill so a whole stretch of garden fits in one draw.
import {TAU,PI,sin,cos,clamp,mix,hypot} from './yard.js'
const colors=new Map()
export function rgb(c){
  if(typeof c!=='number')return c
  let v=colors.get(c)
  if(!v){v=[(c>>16)/255,((c>>8)&255)/255,(c&255)/255];colors.set(c,v)}
  return v
}
export function tint(c,k){let a=rgb(c);return [a[0]*k,a[1]*k,a[2]*k]}
export function blend(c,d,t){let a=rgb(c),b=rgb(d);return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
const rings=new Map()
function circle(n){
  if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[cos(i*TAU/n),sin(i*TAU/n)]))
  return rings.get(n)
}
export class Mesh{
  // Reuse the same staging buffers between frames and scenery chunks.
  constructor(capacity=65536){
    this.data=new Float32Array(8*capacity)
    this.indices=new Uint16Array(6*capacity)
    this.clear()
  }
  clear(){this.vertices=this.elements=0;this.set()}
  get v(){return this.data.subarray(0,this.vertices*8)}
  get i(){return this.indices.subarray(0,this.elements)}
  set(x=0,y=0,z=0,a=0,k=1){
    this.x=x;this.y=y;this.z=z;this.s=sin(a);this.c=cos(a);this.k=k;this.mat=0;this.w=0;this.flash=0
    return this
  }
  pt(x,y,z,color,light=1,w=this.w,mat=this.mat){
    const c=rgb(color),buf=this.data,i=this.vertices++,o=i*8
    buf[o]=this.x+(x*this.c-z*this.s)*this.k
    buf[o+1]=this.y+y*this.k
    buf[o+2]=this.z+(x*this.s+z*this.c)*this.k
    buf[o+3]=c[0]*light+this.flash
    buf[o+4]=c[1]*light+this.flash*.62
    buf[o+5]=c[2]*(light*.8+.2)+this.flash*.42
    buf[o+6]=w;buf[o+7]=mat
    return i
  }
  tri(a,b,c){
    this.indices[this.elements++]=a;this.indices[this.elements++]=b;this.indices[this.elements++]=c
  }
  quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)}
  join(a,b,n){
    for(let j=0;j<n;j++){
      const l=(j+1)%n
      this.quad(a+j,b+j,b+l,a+l)
    }
  }
  // Ellipsoid, including optional pitch about local X and roll about Z.
  orb(x,y,z,rx,ry,rz,col,n=8,h=5,pitch=0,roll=0,gloss=0){
    const cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll),r=circle(n)
    const lx=-.49*this.c+.53*this.s,lz=.49*this.s+.53*this.c
    const a=lx*cr+.69*sr,b=.69*cr-lx*sr,dy=b*cp+lz*sp,dz=lz*cp-b*sp
    for(let j=0;j<=h;j++){
      const ny=-cos(j*PI/h),rad=sin(j*PI/h),start=this.vertices
      for(let l=0;l<n;l++){
        const nx=r[l][0]*rad,nz=r[l][1]*rad
        const Y=ny*ry*cp-nz*rz*sp
        const light=.73+.34*(a*nx+dy*ny+dz*nz)+.09*ny
        if(this.mat===2){
          // Dew borrows the colour channels to interpolate a sphere normal.
          this.pt(x+nx*rx,y+ny*ry,z+nz*rz,[nx*this.c-nz*this.s,ny,nx*this.s+nz*this.c])
        }else this.pt(x+nx*rx*cr-Y*sr,y+Y*cr+nx*rx*sr,z+ny*ry*sp+nz*rz*cp,col,
          gloss?light+gloss*Math.pow(clamp(.75*ny+.58*nz-.31*nx),12):light)
      }
      if(j)this.join(start-n,start,n)
    }
  }
  rod(x,y,z,X,Y,Z,r,R,c,n=6,d=c,cap=false){
    const dx=X-x,dy=Y-y,dz=Z-z,length=hypot(dx,dy,dz)||1,q=hypot(dx,dz)
    const ax=q?dz/q:1,az=q?-dx/q:0,bx=dy*az/length,by=q/length,bz=-dy*ax/length
    const ring=circle(n),start=this.vertices
    for(let j=0;j<=1;j++)for(const [a,b] of ring){
      const u=ax*a+bx*b,v=by*b,t=az*a+bz*b,k=j?R:r
      const light=.8+.27*(.7*v+(-.49*this.c+.53*this.s)*u+(.49*this.s+.53*this.c)*t)
      this.pt((j?X:x)+u*k,(j?Y:y)+v*k,(j?Z:z)+t*k,j?d:c,light)
    }
    this.join(start,start+n,n)
    if(cap)for(let j=2;j<n;j++){
      this.tri(start,start+j,start+j-1);this.tri(start+n,start+n+j,start+n+j-1)
    }
  }
  hoop(x,y,z,r,w,c,n=28,flat=false,start=0,end=TAU){
    let i0
    for(let j=0;j<=n;j++){
      const a=mix(start,end,j/n),u=cos(a),v=sin(a)
      const i=this.pt(x+u*(r+w),y+(flat?0:v*(r+w)),z+(flat?v*(r+w):0),c,1)
      this.pt(x+u*(r-w),y+(flat?0:v*(r-w)),z+(flat?v*(r-w):0),c,.85)
      if(j)this.quad(i0,i0+1,i+1,i)
      i0=i
    }
  }
  // Curved folded petal. Each edge takes a slightly different value.
  leaf(x,y,z,a,length,width,rise,bend,c,d,n=6,wind=0){
    const u=sin(a),v=-cos(a)
    for(let j=0;j<=n;j++){
      const t=j/n,r=width*Math.pow(sin(t*PI),.72),X=x+length*t*u,Z=z+length*t*v
      const Y=y+rise*t+bend*t*t,C=blend(c,d,t),w=this.w+t*wind
      const s=this.pt(X-v*r,Y+r*.18,Z+u*r,C,.89,w)
      this.pt(X,Y,Z,C,1.08,w)
      this.pt(X+v*r,Y+r*.27,Z-u*r,C,.79,w)
      if(j){this.quad(s-3,s-2,s+1,s);this.quad(s-2,s-1,s+2,s+1)}
    }
  }
}
