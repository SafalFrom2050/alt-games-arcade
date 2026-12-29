export const {cos:C,sin:S,PI,abs,max,min,sqrt}=Math,TAU=PI*2
export const clamp=(x,a=0,b=1)=>min(b,max(a,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)}
export function m4(x=0,y=0,z=0,ax=0,ay=0,az=0,s=1,b=s,c=s){
 const i=C(ax),j=S(ax),k=C(ay),l=S(ay),m=C(az),n=S(az)
 // YXZ order, column vectors
 return [s*(k*m+l*j*n),s*i*n,s*(k*j*n-l*m),0,b*(l*j*m-k*n),b*i*m,b*(l*n+k*j*m),0,c*l*i,-c*j,c*k*i,0,x,y,z,1]
}
export function mul(a,b){
 const r=[]
 for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)r[i+j]=a[j]*b[i]+a[j+4]*b[i+1]+a[j+8]*b[i+2]+a[j+12]*b[i+3]
 return r
}
export function point(a,x=0,y=0,z=0){
 const w=a[3]*x+a[7]*y+a[11]*z+a[15]||1
 return [0,1,2].map(i=>(a[i]*x+a[4+i]*y+a[8+i]*z+a[12+i])/w)
}
export function view(eye,target,fov,aspect){
 const z=norm(eye.map((x,i)=>x-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x)
 const rot=[...x,0,...y,0,...z.map(v=>-v),0,0,0,0,1]
 const v=mul([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,0,0,0,1],m4(-eye[0],-eye[1],-eye[2]))
 const g=Math.tan(fov*.5)
 return {vp:mul([1/(g*aspect),0,0,0,0,1/g,0,0,0,0,-1.002,-1,0,0,-.2,0],v),rot,eye,lens:[g*aspect,g]}
}
export function seed(x){return ()=>((x=Math.imul(1664525,x)+1013904223|0)>>>0)/4294967296}
export function bytes(key){
 const raw=atob(IB[key]),out=new Uint8Array(raw.length)
 for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(i)
 return out
}
export async function unpack(key){
 const stream=new Blob([bytes(key+'.ib')]).stream().pipeThrough(new DecompressionStream('gzip'))
 const buf=await new Response(stream).arrayBuffer(),len=new DataView(buf).getUint32(0,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)))
 const bank={}
 for(const [k,m] of Object.entries(meta)){
   const off=4+len+m.at
   bank[k]={...m,v:new Uint8Array(buf,off,m.n*16),i:new Uint8Array(buf,off+m.n*16,m.full*2)}
 }
 return bank
}
