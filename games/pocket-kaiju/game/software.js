// Software path for embedded browsers without WebGL 2. Triangles come
// from the same animated instance batches as the GPU. This path shades
// per face, clips in view space and depth-tests reciprocal camera distance.
import {BOX,GEM,BALL,SOFT,BLOB,EGG} from './mesh.js'
import {clamp} from './world.js'
const {min,max,ceil,floor,abs}=Math
const rgb=(r,g,b)=>0xff000000|(min(255,b)<<16)|(min(255,g)<<8)|min(255,r)
const components=color=>[color>>16&255,color>>8&255,color&255]
export function software(canvas,bins){
  const ctx=canvas.getContext('2d',{alpha:false})
  const P=Array.from({length:5},()=>new Float64Array(5)),A=P[0],B=P[1],C=P[2]
  let width,height,frame,buffer,depth,lens,color,glass,kind,windows,cam,fog,lit,blue
  const near=.1
  function tri(a,b,c){
    const d=1/a[2],e=1/b[2],f=1/c[2]
    const ax=width*.5+a[0]*lens*d,ay=height*.5-a[1]*lens*d
    const bx=width*.5+b[0]*lens*e,by=height*.5-b[1]*lens*e
    const cx=width*.5+c[0]*lens*f,cy=height*.5-c[1]*lens*f
    const x0=max(0,ceil(min(ax,bx,cx))),y0=max(0,ceil(min(ay,by,cy)))
    const x1=min(width-1,floor(max(ax,bx,cx))),y1=min(height-1,floor(max(ay,by,cy)))
    if(x0>x1||y0>y1)return
    const det=(cx-ax)*(ay-by)+(cy-ay)*(bx-ax)
    if(abs(det)<.004)return
    const dx=(cy-ay)/det,dy=(ax-cx)/det,ex=(ay-by)/det,ey=(bx-ax)/det
    for(let y=y0;y<=y1;y++){
      let s=(x0-ax)*dx+(y-ay)*dy,t=(x0-ax)*ex+(y-ay)*ey
      for(let x=x0,i=y*width+x0;x<=x1;x++,i++,s+=dx,t+=ex){
        if(s<-.000001||t<-.000001||s+t>1.000001)continue
        const l=(1-s-t)*d,m=s*e,n=t*f,iz=l+m+n
        if(iz<depth[i])continue
        let pixel=color
        if(windows||kind===BLOB){
          const u=(a[3]*l+b[3]*m+c[3]*n)/iz,v=(a[4]*l+b[4]*m+c[4]*n)/iz
          if(kind===BLOB){
            if(u*u+v*v>.2)continue
            const prev=buffer[i]
            pixel=rgb((prev&255)*.78+3,(prev>>8&255)*.78+3,(prev>>16&255)*.83+9)
          }else if(abs(u-Math.round(u))>.115&&abs(v-Math.round(v))>.14)pixel=glass
        }
        depth[i]=iz;buffer[i]=pixel
      }
    }
  }
  function cross(a,b,out){
    const t=(near-a[2])/(b[2]-a[2])
    for(let i=0;i<5;i++)out[i]=a[i]+t*(b[i]-a[i])
    out[2]=near
  }
  function clipped(a,b,c){
    if(a[2]<near){
      if(b[2]<near&&c[2]<near)return
      const u=P[3],v=P[4]
      if(b[2]<near){cross(a,c,u);cross(b,c,v);tri(u,v,c)}
      else if(c[2]<near){cross(a,b,u);cross(c,b,v);tri(u,b,v)}
      else{cross(a,b,u);cross(a,c,v);tri(u,b,c);tri(u,c,v)}
    }else if(b[2]<near)clipped(b,c,a)
    else if(c[2]<near)clipped(c,a,b)
    else tri(a,b,c)
  }
  function instance(a,i,b){
    const X=a[i+3]-cam.ex,Y=a[i+7]-cam.ey,Z=a[i+11]-cam.ez
    const dist=-(X*cam.sa+Z*cam.ca)*cam.c-Y*cam.s
    const u=Math.sqrt(a[i]**2+a[i+4]**2+a[i+8]**2),v=Math.sqrt(a[i+1]**2+a[i+5]**2+a[i+9]**2)
    const w=Math.sqrt(a[i+2]**2+a[i+6]**2+a[i+10]**2)
    const r=max(u,v,w)
    if(dist+r<near||r*lens<dist*.65||dist>cam.fade*1.15+r)return
    const light=clamp((dist/cam.fade)**2,0,.86)
    let mesh=b.mesh
    if(kind===SOFT&&dist>r*3)mesh=bins[BOX].mesh
    if((kind===BALL||kind===EGG)&&dist>r*6)mesh=bins[GEM].mesh
    const mat=a[i+15]
    for(let k=0;k<mesh.length;k+=18){
      const nx=mesh[k+3],ny=mesh[k+4],nz=mesh[k+5]
      const xx=a[i]*nx+a[i+1]*ny+a[i+2]*nz
      const yy=a[i+4]*nx+a[i+5]*ny+a[i+6]*nz
      const zz=a[i+8]*nx+a[i+9]*ny+a[i+10]*nz
      const length=Math.sqrt(xx*xx+yy*yy+zz*zz)||1
      const s=mat===2?1.13:.84+.222*(-.56*xx+yy+.41*zz)/length
      const q=255*s*(1-light)
      color=rgb(a[i+12]*q+fog[0]*light,a[i+13]*q+fog[1]*light,a[i+14]*q+fog[2]*light+8)
      windows=(mat===4||mat===5)&&abs(ny)<.5
      if(windows)glass=mat===5?blue:lit
      const side=abs(nx)>.5
      for(let j=0;j<3;j++){
        const o=k+j*6,x=mesh[o],y=mesh[o+1],z=mesh[o+2],p=P[j]
        const rx=X+x*a[i]+y*a[i+1]+z*a[i+2]
        const ry=Y+x*a[i+4]+y*a[i+5]+z*a[i+6]
        const rz=Z+x*a[i+8]+y*a[i+9]+z*a[i+10]
        const dz=rx*cam.sa+rz*cam.ca
        p[0]=rx*cam.ca-rz*cam.sa;p[1]=ry*cam.c-dz*cam.s;p[2]=-dz*cam.c-ry*cam.s
        if(windows){
          p[3]=((side?z:x)+.5)*max(1,floor((side?w:u)*.54))
          p[4]=(y+.5)*max(1,floor(v*.36))
        }else if(kind===BLOB){p[3]=x;p[4]=z}
      }
      clipped(A,B,C)
    }
  }
  return (view,city)=>{
    if(width!==canvas.width||height!==canvas.height){
      width=canvas.width;height=canvas.height
      frame=ctx.createImageData(width,height);buffer=new Uint32Array(frame.data.buffer)
      depth=new Float32Array(width*height)
    }
    cam=view;lens=cam.f*height*.5
    const sky=components(city.sky[0])
    fog=components(city.sky[1])
    blue=rgb(51,151,190);lit=city.name==='Paris'?rgb(234,167,78):rgb(59,94,127)
    for(let y=0;y<height;y++){
      const t=clamp(.55+cam.s*1.6+1.75*(y/height-.5))
      buffer.fill(rgb(sky[0]*(1-t)+fog[0]*t,sky[1]*(1-t)+fog[1]*t,sky[2]*(1-t)+fog[2]*t),y*width,(y+1)*width)
    }
    depth.fill(0)
    for(let k=0;k<=bins.length;k++){
      if(k===BLOB)continue
      kind=k===bins.length?BLOB:k
      const b=bins[kind]
      for(let i=0;i<b.n*16;i+=16)instance(b.array,i,b)
    }
    ctx.putImageData(frame,0,0)
  }
}
