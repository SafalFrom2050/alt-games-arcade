import {rgb,matrix as m} from './light.js'
export const themes=[
 // mist, water, ground, verge, trail, canopy, flower
 ['a8dbd4','289ca1','74b94f','349052','dec284','ffffff','ffffff'],
 ['ffcf9e','178b9a','a5bf4e','488663','efb863','ffb189','ffdda5'],
 ['fbdaba','2789a2','d9b65b','b26940','ffdb89','ff9567','ffc368'],
 ['9ce2ed','148baa','51b78e','208583','bccca8','80e1ff','f4e9ff'],
 ['adbedf','416b9f','8687b8','556495','ddb6aa','df9dff','d0f9ff'],
 ['d0eafb','4886a5','d9f4ef','7caaba','c1d8d1','bfe6ff','ffd8ff'],
 ['ffb38e','9c4a5e','df8f42','933d4e','febb6b','ff8045','fff796'],
 ['c1b1e9','67497d','8972ad','564985','e5c6bf','b9c5ff','ffefb2'],
 ['ffddb9','379f9a','93cc65','49906e','f4d198','ffdda6','ffffff']
].map(t=>t.map(rgb))
export const smooth=(a,b,u)=>a+(b-a)*u
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export function roll(seed){let n=seed;return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function along(edge,x,z){
 const {a,b,l}=edge,f=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l)
 return [f,((x-a.x)*(a.z-b.z)+(z-a.z)*(b.x-a.x))/l]
}
export function sample(stage,x,z){
 let depth=-200,elev=0,trail=1000,cell,side=0,edge
 for(const a of stage.nodes){
  const d=Math.sqrt((x-a.x)**2+(z-a.z)**2),h=a.r-d
  if(h>depth){depth=h;elev=a.y;cell=a}
 }
 for(const v of stage.edges){
  const [f,u]=along(v,x,z),t=clamp(f),d=Math.sqrt((x-v.a.x-v.dx*t)**2+(z-v.a.z-v.dz*t)**2)
  if(d<trail){trail=d;edge=v;side=u}
  if(!v.gap&&v.w-d>depth){depth=v.w-d;elev=smooth(v.a.y,v.b.y,t)}
 }
 const wave=Math.sin(.93*x+z*.55)*.1+.081*Math.cos(z*1.22)+.056*Math.sin(2*x-1.7*z)
 const y=elev+wave*.47+Math.min(.35,trail*.094)*clamp(depth)-.25*clamp(.8-depth)
 return {depth,y,trail,cell,edge,side}
}
const blend=(a,b,f)=>a.map((v,i)=>smooth(v,b[i],clamp(f)))
export function land(e,s){
 const pieces=[],skin=themes[s.theme],r=roll(1128+s.id*321),[mist,water,turf,verge,road]=skin,props=[]
 const block=12,cells=new Set()
 for(const a of s.nodes){
  let R=a.r+9
  for(let i=Math.floor((a.x-R)/block);i<=Math.floor((a.x+R)/block);i++)
   for(let j=Math.floor((a.z-R)/block);j<=Math.floor((a.z+R)/block);j++)cells.add(i+','+j)
 }
 for(const edge of s.edges)for(let t=0;t<1;t+=6/edge.l){
  let x=Math.floor((edge.a.x+t*edge.dx)/block),z=Math.floor((edge.a.z+t*edge.dz)/block)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)cells.add((x+i)+','+(z+j))
 }
 for(const code of cells){
  const [x0,z0]=code.split(',').map(v=>+v*block)
  const verts=[],idx=[],n=20,d=block/n
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const x=x0+i*d,z=z0+j*d,{depth:h,y,trail}=sample(s,x,z)
    const wave=Math.sin(.96*x+.43*z)*.19+Math.cos(1.64*z+.64*x)*.114+Math.sin(3.3*x-z*1.23)*.064
    const h0=h+wave
    let v=y-Math.max(0,-h0)*2.18
    let color=blend(road,turf,(trail-.53+wave*2)*.97)
    color=blend(color,verge,(1.38-h0)*.94)
    color=blend(color,rgb('546070'),.61-2*h0)
    if(v<.07)color=blend(rgb('9aebcd'),rgb('4ea8ae'),-v*3)
    if(h0<.093)v=Math.max(-1.41,v-.22)
    const lum=(.952+wave*.1+.045*Math.sin(x*.49+z*.71))*(1-.34*clamp(.82-h0))
    verts.push(x,v,z,0,1,0,...color.map(a=>a*lum),5,1)
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const a=i*(n+1)+j,b=a+1,c=a+n+1,f=c+1
   if(Math.max(...[a,b,c,f].map(k=>verts[k*11+1]))<-.28)continue
   idx.push(a,b,c,c,b,f)
  }
  if(idx.length){
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const k=(i*(n+1)+j)*11
    verts[k+3]=i===0||i===n?0:clamp((verts[k-11*(n+1)+1]-verts[k+11*(n+1)+1])/(2*d),-2,2)
    verts[k+5]=j===0||j===n?0:clamp((verts[k-10]-verts[k+12])/(2*d),-2,2)
   }
   const name='soil'+pieces.length
   pieces.push({name,x:x0+6,z:z0+6});e.mesh(name,verts,idx,undefined,false,true)
  }
  for(let j=0;j<110;j++){
    const x=x0+block*r(),z=z0+block*r(),{depth:h,y,trail,cell}=sample(s,x,z)
    const p=r()
    function prop(name,Y,size,clr,height=0,rot=r()*6.28){props.push({name,x,z,y:Y,size,clr,height,rot,seed:r()})}
    if(h>0){
     if(trail<1.41&&p>.031||dist({x,z},cell)<1.55)continue
     if(h>1&&p<.067)prop('pebble',y-.16,.37+r()*.59)
     else if(h<1.22&&p<.44)prop('fern',y-.08,.72+r()*.65,skin[5])
     else if(h<1.29&&p<.73)prop('pebble',y-.13,.84+r())
     else if(trail>1.59&&p<.37)prop(p<.19?'reedmat':'weed',y-.06,.5+r(),skin[5])
     else if(p<.515)prop('bloom',y-.049,.47+r()*.74,skin[6])
     else if(p<.635&&trail>2.46)prop('fern',y-.099,.6+r()*.61,skin[5])
     else if(p<.77)prop('pebble',y-.078,.146+r()*.251)
    }else if(h>-1.5&&p<.42)prop('reed',-.12,.5+r()*.7)
    else if(h>-4&&h<-1.1&&p<.127&&s.theme!==5)prop('lily',0,.56+r()*.68)
    else if(h<-2.31&&h>-7&&p<.036&&trail>4.3)prop('crag',-3-r(),.69+r(),undefined,3.51)
  }
 }
 for(const a of s.nodes){
  const biome=s.theme
  const landmarks=[['springtree','bough','bunting'],['mill','home','springtree'],['column','mill','arch'],['fountain','pavilion','skiff'],['bunting','arch','column'],['fir','springtree','bunting'],['bottle','home','mill'],['pavilion','column','bunting'],['springtree','mill','home']][biome]
  for(let side of [-1,1]){
   let kind=landmarks[(Math.abs(a.i)+Number(side>0))%3]
   const x=a.x+side*(a.r-1.16),z=a.z-2.84
   let h=sample(s,x,z)
   if(h.trail>2.47){
    props.push({name:kind,x,z,y:h.y-.39,rot:-side*.8,height:6,size:.86,seed:r()})
    if(biome===1)props.push({name:'sunfruit',x:x-side*1.4,z:z+.83,y:h.y+.05,rot:0,size:1.2,seed:r()})
   }
   const farX=a.x+side*(a.r+5.62),farZ=a.z-8
   if(sample(s,farX,farZ).depth< -2){
    let name=biome===5||biome===7?'peak':biome===3?'skiff':biome===2?'arch':biome===4?'bridgefoot':biome===6?'bottle':'crag'
    props.push({name,x:farX,z:farZ,y:name==='bridgefoot'?4:0,size:.94+r()*.48,height:name==='peak'?9:4.91,rot:r()*2.3,seed:r()})
   }
  }
  for(let j=0;j<16;j++){
   const angle=j*2.399+a.x*.62,rad=a.r-.47-r()*1.67
   const x=a.x+Math.cos(angle)*rad,z=a.z+Math.sin(angle)*rad
   const {trail,y}=sample(s,x,z)
   if(trail<3.5||r()<.22||s.id===0&&z>1&&Math.abs(x)<4.6)continue
   const size=.66+r()*.83,rot=r()*6
   let name=s.theme===5||s.theme===7?'fir':s.theme===2||s.theme===4&&r()<.46?'column':r()<.27?'birch':'bough'
   if((biome===1||biome===6)&&j%3===0)name='springtree'
   if(a.kind==='home'&&j%4===0)name='home'
   if(s.theme===3&&j%2===0)name='column'
   props.push({name,x,z,y:y-.079,size,rot,height:name==='column'?3.7:5.73,seed:r()})
  }
  if(a.kind==='home'||a.kind==='village'){
   for(let k of [-1,1]){
    let z=a.z-3.6,x=a.x+k*4.6
    props.push({name:'home',x,z,y:sample(s,x,z).y-.2,size:.96,rot:-k*.53,height:4,seed:r()})
   }
  }
 }
 if(!e.lib.water)e.mesh('water',[-1,-1,-1,1,1,1,1,-1].flatMap((x,i,a)=>i%2?[]:[x,0,a[i+1],0,1,0,1,1,1,6,1]),[0,1,2,2,3,0],undefined,false,true)
 // The camera can skim the top of a tree even when its roots project far
 // off screen. Test the sightline against each tall Blender silhouette.
 const solid={bough:[2.69,5.58],fir:[1.94,6.53],birch:[2.09,7.26],springtree:[3.92,5.45],peak:[3.96,8.55],mill:[2.9,6],column:[.7,3.67],crag:[1.91,3.76],pavilion:[2.32,6.75],home:[2.22,4.96]}
 const broad=[2.9,5.18]
 return {draw(x,z,t,quality,portrait=false,y,framed=false){
  const eye=y!=null&&e.eye
  const dx=eye?eye[0]-x:0,dz=eye?eye[2]-z:0,dy=eye?eye[1]-y-.45:0,r2=dx*dx+dz*dz
  e.put('water',m(x,0,z,0,111))
  for(let a of pieces)if((a.x-x)**2+(a.z-z)**2<(portrait?41:34)**2)e.put(a.name)
  for(let a of props){
   const d=(a.x-x)**2+(a.z-z)**2
   if(d>(a.height?portrait?40:29:quality?20:13)**2)continue
   // The lower camera for conversations looks between the flowers.
   // Leave a clear wedge in front of the actors, including small props.
   if(framed&&a.z>z+.36&&Math.abs(a.x-x)<2.35+(a.z-z)*.17)continue
   if(!quality&&!a.height&&a.seed<.42)continue
   const [u,v,l]=e.project(a.x,a.y,a.z)
   if(l<.1||u<-.27||u>1.27||v<-.22||v>1.6)continue
   if(!a.height&&(u<-.083||u>1.083||v<-.055||v>1.113))continue
   if(a.height){
    if(eye&&dy>0){
     const [r,h]=solid[a.name]||broad
     const reach=clamp((a.y+a.size*h-y-.45)/dy)
     const f=clamp(((a.x-x)*dx+(a.z-z)*dz)/r2,0,reach)
     if(reach>0&&(x+dx*f-a.x)**2+(z+dz*f-a.z)**2<(r*a.size+.72)**2)continue
    }
    const top=e.project(a.x,a.y+a.height*a.size,a.z)[1]
    if(top>1.1)continue
    if(!portrait){
     const r=(a.name==='bough'||a.name==='birch'?2.81:a.name==='fir'?1.98:a.name==='column'?.74:a.name==='peak'?3.6:2.72)*a.size
     const h=a.y+a.size*a.height*.75
     const left=e.project(a.x-r,h,a.z)[0],right=e.project(a.x+r,h,a.z)[0]
     if(left<.68&&right>.32&&v>.31&&top<.74)continue
    }
    if(a.z>z-1.86&&v>.43&&top<.8&&Math.abs(u-.5)<(portrait?.39:.24)*Math.min(1.3,a.size))continue
   }
   let parent=e.put(a.name,m(a.x,a.y+(a.name==='skiff'?.087*sinWave(t,a):0),a.z,a.rot,a.size),a.clr)
   if(a.name==='mill')e.joint('fan',parent,0,0,t*.52+a.seed)
   if(a.name==='bough')e.put('crown',m(a.x,a.y+4.069*a.size,a.z,a.rot,a.size,0,.035*Math.sin(t+a.z)),skin[5])
  }
 },mist,water}
}
function sinWave(t,a){return Math.sin(t*2+a.seed*6)}
