// Perspective-correct textured triangle fallback for WebViews without WebGL.
import {scene} from './cinema.js'
import {identity} from './mesh.js'
import {clamp} from './island.js'
export function raster(canvas,world,car){
 const ctx=canvas.getContext('2d'),tex=[0,1,4].map(i=>{const c=world.textures[i];return c.getContext('2d').getImageData(0,0,c.width,c.height).data})
 let air={},night=0
 let W=0,H=0,frame,rgba,depth,cam,f,clock
 const A=new Float64Array(9),B=A.slice(),C=A.slice(),T=A.slice(),S=A.slice()
 function cut(a,b,r){
   let t=(.16-a[2])/(b[2]-a[2]);for(let i=0;i<9;i++)r[i]=a[i]+(b[i]-a[i])*t;r[2]=.16
 }
 function clip(a,b,c,k){
  if(a[2]<.16){
   if(b[2]<.16){
    if(c[2]<.16)return
    cut(a,c,T);cut(b,c,S);tri(T,S,c,k)
   }else if(c[2]<.16){cut(a,b,T);cut(c,b,S);tri(T,b,S,k)}
   else{cut(a,b,T);cut(a,c,S);tri(T,b,c,k);tri(T,c,S,k)}
  }else if(b[2]<.16)clip(b,c,a,k)
  else if(c[2]<.16)clip(c,a,b,k)
  else tri(a,b,c,k)
 }
 function tri(a,b,c,kind){
  let iz=1/a[2],jz=1/b[2],kz=1/c[2],ax=a[0]*iz*f+W*.5,ay=H*.5-a[1]*iz*f,bx=b[0]*jz*f+W*.5,by=H*.5-b[1]*jz*f,cx=c[0]*kz*f+W*.5,cy=H*.5-c[1]*kz*f
  let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)))
  let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
  if(x0>x1||y0>y1)return
  bx-=ax;cx-=ax;by-=ay;cy-=ay
  let det=bx*cy-cx*by
  if(Math.abs(det)<.005)return
  let du=cy/det,dv=-by/det,eu=-cx/det,ev=bx/det
  let k=kind|0,red=a[3],green=a[4],blue=a[5],faded=k===8||k===9||k===10||k===12
  if(k>=2&&k<=4){
   let nx=by*(c[2]-a[2])-cy*(b[2]-a[2]),ny=cx*(b[2]-a[2])-bx*(c[2]-a[2]),nz=det/f*a[2]
   let r=(nz>0?-1:1)/(Math.hypot(nx,ny,nz)||1);nx*=r;ny*=r;nz*=r
   let spec=Math.pow(clamp(-nx*.56+ny*.71-nz*.32),12),light=.8+.12*ny+.14*nx-.06*nz,env=clamp(.72+ny*.6+nz*.5)
   if(k===2){red=.11+.19*env;green=.19+.28*env;blue=.25+.39*env}
   if(k===3)light*=1.31;if(k===4)light=1.05+ny*.35
   red=red*light+spec*.71;green=green*light+spec*.53;blue=blue*light+spec*.32
  }
  let fog=clamp(((a[2]+b[2]+c[2])*.333-38)/618);fog=fog*fog*(3-2*fog)*.84
  if(k===11)fog=.33+.34*clamp((a[2]-710)/1120)
  if(k===7)fog=0
  for(let y=y0;y<=y1;y++){
   let u=du*(x0-ax)+eu*(y-ay),v=dv*(x0-ax)+ev*(y-ay)
   for(let x=x0,p=y*W+x;x<=x1;x++,p++,u+=du,v+=dv){
    if(u<-.000001||v<-.000001||u+v>1.000001)continue
    let I=(1-u-v)*iz,J=u*jz,K=v*kz,D=I+J+K
    if(D<depth[p])continue
    let d=1/D,r=red,g=green,l=blue,alpha=1
    if(k===1||k===13||k===6||faded){
     let tx=(a[6]*I+b[6]*J+c[6]*K)*d,ty=(a[7]*I+b[7]*J+c[7]*K)*d
     if(k===1||k===13){
      const size=world.textures[k===1?0:4].width,stride=4*size
      let i=4*((ty*size|0)*size+(tx*size|0)),P=tex[k===1?0:2]
      let light=(a[4]*I+b[4]*J+c[4]*K)*d/255
      let grain=0
      if(d<80){
       let gx=tx*105216|0,gz=ty*105216|0,val=Math.imul(gx,11239)^Math.imul(gz,173617)
       val=Math.imul(val^(val>>>11),15731);grain=(((val>>9)&255)/255-.5)*.101*clamp(1-d/81)
      }
      if(d<48&&i+stride+8<=P.length&&tx*size<size-1){
       let e=tx*size%1,f=ty*size%1,A=(1-e)*(1-f)*light,B=e*(1-f)*light,C=e*f*light,E=(1-e)*f*light
       r=P[i]*A+P[i+4]*B+P[i+stride+4]*C+P[i+stride]*E+grain
       g=P[i+1]*A+P[i+5]*B+P[i+stride+5]*C+P[i+stride+1]*E+grain
       l=P[i+2]*A+P[i+6]*B+P[i+stride+6]*C+P[i+stride+2]*E+grain
      }else{r=P[i]*light*1.04+grain;g=P[i+1]*light+grain;l=P[i+2]*light*.97+grain}
     }else if(k===6){
      let i=4*((ty*1024|0)*2048+(tx*2048|0)),P=tex[1]
      if(P[i+3]<97)continue
      r*=P[i]/242;g*=P[i+1]/242;l*=P[i+2]/242
     }else if(k===8)alpha=.84*(1-(kind-k)*10)*clamp((.49-Math.max(Math.abs(tx-.5),Math.abs(ty-.5)))*4.8)
     else if(k===12)alpha=.46*(1-(kind-k)*10)
     else{let v=clamp(1-2*Math.sqrt((tx-.5)**2+(ty-.5)**2));alpha=(kind-k)*10*v*v}
    }else if(k===7){
      let shimmer=.023*Math.sin(x*.4+y*92+clock*2)+.049*Math.sin(y*1.82+clock*.91+Math.cos(y*.79+x*.046))
      r=.06+shimmer;g=.58-.19*clamp(d/700)+shimmer;l=.65+shimmer
    }else if(k===5){r*=1.22;g*=1.22;l*=1.22}
    let j=p*4
    if(fog){r+=(.91-r)*fog;g+=(.76-g)*fog;l+=(.69-l)*fog}
    if(k!==5&&k!==14){
     const beam=(k===13||k===1||k===15)&&d<52?night*clamp((52-d)/32)*clamp(2-Math.abs(x-W*.5)*5/W):0
     r=r*(1-.72*night-.16*air.rain)+.27*beam
     g=g*(1-.61*night-.19*air.sunset)+.25*beam
     l=l*(1-.36*night-.25*air.sunset)+.17*beam
     if(air.fog){
      const mist=air.fog*clamp((d-12)/140)*.8
      r+=((.61-.45*night)-r)*mist;g+=((.69-.48*night)-g)*mist;l+=((.79-.45*night)-l)*mist
     }
    }
    if(faded){
     rgba[j]+=alpha*(255*r-rgba[j]);rgba[j+1]+=alpha*(255*g-rgba[j+1]);rgba[j+2]+=alpha*(255*l-rgba[j+2])
    }else{
     rgba[j]=r*255;rgba[j+1]=g*255;rgba[j+2]=l*255;rgba[j+3]=255;depth[p]=D
    }
   }
  }
 }
 function draw(m,model=identity){
  let q=m.data,eye=cam.eye,up=cam.up,R=cam.r,F=cam.f,U=model.x,V=model.y,Z=model.z,P=model.o
  const indices=m.indices,count=indices?m.used:q.length/9
  for(let i=0;i<count;i+=3){
   for(let k=0;k<3;k++){
    const j=9*(indices?indices[i+k]:i+k)
    let a=k===0?A:k===1?B:C,x=q[j],y=q[j+1],z=q[j+2]
    if(model!==identity){
     let X=x,Y=y;x=P[0]+U[0]*x+V[0]*y+Z[0]*z;y=P[1]+U[1]*X+V[1]*y+Z[1]*z;z=P[2]+U[2]*X+V[2]*Y+Z[2]*z
    }
    x-=eye[0];y-=eye[1];z-=eye[2]
    a[0]=x*R[0]+z*R[2];a[1]=x*up[0]+y*up[1]+z*up[2];a[2]=x*F[0]+y*F[1]+z*F[2]
    a[3]=q[j+3];a[4]=q[j+4];a[5]=q[j+5];a[6]=q[j+6];a[7]=q[j+7]
   }
   clip(A,B,C,q[(indices?indices[i]:i)*9+8])
  }
 }
 return (view,g,t,detail)=>{
  cam=view;clock=t
  air=g.climate||{night:0,sunset:0,rain:0,fog:0};night=air.night
  if(W!==canvas.width||H!==canvas.height){W=canvas.width;H=canvas.height;frame=ctx.createImageData(W,H);rgba=frame.data;depth=new Float32Array(W*H)}
  depth.fill(0);rgba.fill(0);f=H*cam.scale
  scene(world,car,cam,g,t,detail,draw);ctx.putImageData(frame,0,0)
 }
}
