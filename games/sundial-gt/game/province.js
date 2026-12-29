import {TAU,clamp,mix,rng,paths,nearest,height,landHeight,obstacle,nearBlocks,separation,DIST,N,clearObstacles,coastDist,crossing,firstOuter} from './island.js'
import {outerWorld,atlasTexture} from './outer.js'
import {Mesh,tint,blend,dot,norm,cross,sub,pose,identity,WHITE} from './mesh.js'
import {relief,botany,noise,skyMap} from './paint.js'
import {lookout} from './roads.js'
import {stations} from './wayfinding.js'
import {backcountry} from './backcountry.js'
export const awning=(i,flip=false)=>{
 let x=(i%4)*.25+.001,y=(i>>2)*.5+.002,w=.248,h=.496
 let l=flip?x+w:x,r=flip?x:x+w
 return [[l,y+h],[r,y+h],[r,y],[l,y]]
}
// Coarse terrain still uses *every* boundary point of its full-resolution
// neighbour. At a detail transition there is no crack for the sea to show through.
function distantLand(pts){
 const indices=[]
 function vert(i,j){indices.push(pts[i+13*j])}
 for(let j=0;j<12;j+=4)for(let i=0;i<12;i+=4){
   function edge(x,y,u,v,n){
     for(let k=0;k<n;k++){
       vert(i+2,j+2)
       vert(x+u*k/n,y+v*k/n)
       vert(x+u*(k+1)/n,y+v*(k+1)/n)
     }
   }
   edge(i,j,4,0,j===0?4:1)
   edge(i+4,j,0,4,i===8?4:1)
   edge(i+4,j+4,-4,0,j===8?4:1)
   edge(i,j+4,0,-4,i===0?4:1)
 }
 return Uint16Array.from(indices)
}

export function province({compact=false,textures=true}={}){
 const R=rng(567895),tiles=new Map(),far=new Mesh(),shadows=[],mills=[],water=new Mesh(),green=[],villages=[]
 clearObstacles()
 function tile(x,z){
   let u=Math.floor(x/48),v=Math.floor(z/48),k=u+v*100
   if(!tiles.has(k))tiles.set(k,{x:u*48+24,z:v*48+24,y:height(x,z),land:null,near:new Mesh(),mid:new Mesh(),geo:new Mesh(),flora:[]})
   return tiles.get(k)
 }
 // Share the 61,789 distinct ground vertices across all tiles and levels
 // of detail. A single list of 16-bit indices selects visible tiles per frame.
 const lookup=new Int32Array((N+1)*(N+1)).fill(-1)
 const vertices=new Float32Array(65535*9)
 let count=0,capacity=0
 function point(x,z){
   const cell=((z+DIST)/4)*(N+1)+(x+DIST)/4
   if(lookup[cell]!==-1)return lookup[cell]
   if(count>=65535)throw new RangeError('Island exceeds the WebGL 1 terrain index budget')
   const id=count++,i=9*id
   const y=landHeight(x,z),dx=(landHeight(x+2,z)-landHeight(x-2,z))*.25,dz=(landHeight(x,z+2)-landHeight(x,z-2))*.25
   const l=clamp(.94-.39*dx-.23*dz-.07*(dx*dx+dz*dz),.53,1.21)
   vertices[i]=x;vertices[i+1]=y;vertices[i+2]=z
   vertices[i+3]=l*1.04;vertices[i+4]=l;vertices[i+5]=l*.97
   vertices[i+6]=(x+DIST)/(2*DIST);vertices[i+7]=(z+DIST)/(2*DIST);vertices[i+8]=1
   lookup[cell]=id
   return id
 }
 for(let a=-DIST;a<DIST;a+=48)for(let b=-DIST;b<DIST;b+=48){
  if(coastDist(a+24,b+24)<-95)continue
  const patch=tile(a,b),pts=[],indices=[]
  for(let j=0;j<13;j++)for(let i=0;i<13;i++)pts.push(point(a+i*4,b+j*4))
  for(let j=0;j<12;j++)for(let i=0;i<12;i++){
    const k=i+j*13
    indices.push(pts[k],pts[k+1],pts[k+13],pts[k+1],pts[k+13],pts[k+14])
  }
  patch.land=Uint16Array.from(indices)
  patch.distant=distantLand(pts)
  capacity+=indices.length
 }
 const ground={data:vertices.subarray(0,count*9),indices:new Uint16Array(capacity),used:0}
 // A real opening for the descent into the Blue Lantern tunnel.
 for(const [l,r,b,t] of [[-4000,4000,-4000,106],[-4000,4000,126,4000],[-4000,323,106,126],[1080,4000,106,126]]){
  water.quad([l,0,b],[r,0,b],[r,0,t],[l,0,t],'148fa0',7)
 }
 water.seal()
 // Keep the original placement rolls even when the trail cuts through a
 // plot. Reserved plots affect this generation pass only, never the car.
 const reserved=[]
 const south=(x,z)=>x> -308&&x<353&&z> -348&&z< -110
 function clearing(x,z,r,w=0,solid=true){
   if(crossing(x,z,Math.hypot(r,w)+3))return true
   if(z>100){
    const village=nearest(x,z,false,'villages')
    if(village.d<village.w+Math.hypot(r,w)+2.4)return true
   }
   if(!south(x,z))return false
   const q=nearest(x,z,false,'trails'),radius=Math.hypot(r,w)
   if(q.d>q.w+radius+3.3&&Math.hypot(x-245,z+224)>26+radius&&Math.hypot(x+75,z+200)>24+radius)return false
   if(solid)reserved.push({x,z,r,w})
   return true
 }
 function room(x,z,r,pad=0){
   if(crossing(x,z,pad+r+2))return false
   if(z>100){
    const village=nearest(x,z,false,'villages')
    if(village.d<village.w+pad+r+1.1)return false
   }
   let q=nearest(x,z,false,'roads')
   if(q.d<q.w+pad+r||height(x,z)<1.3)return false
   return !nearBlocks(x,z).some(o=>separation(x,z,o)[2]<r)&&
     !(south(x,z)&&reserved.some(o=>separation(x,z,o)[2]<r))
 }
 function foundation(x,z,w,d,h,tag='wall'){
  obstacle(x,z,w,d,tag);shadows.push([x,z,w,d,h,d?'rect':'tree'])
 }
 function shrub(x,z,i,h,wide=1,solid=false){
  let y=height(x,z),w=h*[1.09,.33,.93,1.03,1.48,1.39,1,1][i]*wide
  const flip=R()<.5,light=.78+R()*.33,r=i===1?.39:.32
  if(clearing(x,z,r,0,i<4&&solid))return
  tile(x,z).flora.push({x,z,i,h,w,y:y-.15,flip,light})
  if(i<4&&solid)obstacle(x,z,r,0,'tree')
  if(i!==5)shadows.push([x,z,w*.42,h*(i===1?.36:.18),h,'tree'])
 }
 const peach=['ffe29d','ffc788','fff2cc','fcdfbc','f79c77','ffd687','fff7db'],shutter=['285367','168782','694251','2e535a','47899a']
 function villa(x,z,w,d,stories,force=false){
   if(!force&&!room(x,z,Math.hypot(w,d)+1,1))return
   const t=tile(x,z),m=t.geo,n=t.mid,f=t.near,y=height(x,z),h=stories*3.34+.5,H=y+h
   let col=peach[R()*peach.length|0],trim=shutter[R()*shutter.length|0],roof=R()>.44?'c95139':'d4623e'
   if(!force&&clearing(x,z,w,d))return
   m.box(x,y+h*.5-2.6,z,w*2,h+5.2,d*2,col)
   m.box(x,H+.08,z,w*2+.66,.32,d*2+.58,'f9d78a')
   let a=[x-w-.45,H+.2,z-d-.46],b=[x+w+.45,H+.2,z-d-.46],c=[x+w+.45,H+.2,z+d+.46],e=[x-w-.45,H+.2,z+d+.46]
   let p=[x-w*.72,H+2.1,z],q=[x+w*.72,H+2.1,z]
   m.quad(a,b,q,p,roof);m.quad(e,c,q,p,tint(roof,1.17));m.tri(a,e,p,tint(roof,.75));m.tri(b,c,q,tint(roof,1.03))
   n.box(x+w*.5,H+1.4,z+.35,.8,3,.83,col);n.box(x+w*.5,H+2.91,z+.35,1,.28,1,roof)
   for(let side of [-1,1])for(let swap of [true,false]){
    function face(u,v,l,b,col,out=.025,obj=n){
      let pos=(a,b)=>swap?[x+a,y+b,z+side*(d+out)]:[x+side*(w+out),y+b,z+a]
      obj.quad(pos(u-l/2,v),pos(u+l/2,v),pos(u+l/2,v+b),pos(u-l/2,v+b),col)
    }
    let length=swap?w:d,k=Math.max(2,Math.floor(length*.72))
    for(let i=0;i<k;i++)for(let j=0;j<stories;j++){
      let v=j*3.34+.98,u=length*((i+.5)*2/k-1)
      if(!j&&i===(k>>1)){
       face(u,-4,1.8,6.77,trim)
       face(u,2.64,2.02,.25,cream,.12,f)
       continue
      }
      face(u,v-.14,1.89,1.87,tint(col,.72),.019);face(u,v,1.73,1.69,trim)
      if((i+3*j+Math.floor(x+z))%3){
       const pane=(a,b)=>swap?[x+a,y+b,z+side*(d+.069)]:[x+side*(w+.069),y+b,z+a]
       n.quad(pane(u-.51,v),pane(u+.51,v),pane(u+.51,v+1.7),pane(u-.51,v+1.7),'ffd87c',14)
      }else face(u,v,1.01,1.7,'172f45',.069)
      face(u,v,.072,1.71,cream,.1,f)
      face(u,v-.08,2,.16,cream,.13,f);face(u,v+1.7,1.97,.128,cream,.12,f);face(u,v+.9,.99,.074,cream,.11,f)
      if(j>0&&i%2===0)face(u,v+.09,1.78,.27,'e94853',.19,f)
    }
    face(0,h-.34,2*length,.34,tint(col,.72),.03,n)
    for(let sign of [-1,1]){
     face((length-.2)*sign,-3,.4,h+2.8,cream,.04,n)
     for(let row=0;row<stories;row++)face((length-.34)*sign,row*3.34,.67,.43,cream,.07,f)
    }
    if(swap&&stories>=2){
     // A continuous canopy has no internal walls between fabric stripes.
     // Only its coloured underside and leading edge face the road.
     const edge=(a,k)=>[x+a,y+2.88,z+side*(d+k)]
     for(let i=-3;i<=3;i++){
      const u=i*.69,c=i%2?cream:roof
      f.quad(edge(u-.345,.02),edge(u+.345,.02),edge(u+.345,1.29),edge(u-.345,1.29),tint(c,.89))
      face(u,2.88,.69,.24,c,1.29,f)
     }
     f.box(x,y+3.39,z+side*(d+.59),5.32,.18,1.28,'ffe5bf')
     for(let i=-4;i<=4;i++)face(i*.61,3.47,.059,.98,'313340',1.11,f)
     face(0,4.39,5.22,.069,'313340',1.11,f)
    }
   }
   foundation(x,z,w,d,h)
   villages.push([x,z])
 }
 const cream='fff3c7',iron='243351',coral='dc4237'
 function tower(x,z,h,light=false){
   let t=tile(x,z),m=t.geo,y=height(x,z)
   if(light){
    for(let j=0;j<5;j++)m.post(x,y+j*h/5-1,z,5-j*.41,h/5+1,j%2?coral:cream,18,4.59-j*.41)
    m.post(x,y+h,z,4.4,.79,iron,20)
    m.post(x,y+h+.8,z,2.61,4.28,'ffd775',14,2.61,5)
    m.post(x,y+h+5,z,3.7,2.8,coral,20,.2)
    m.post(x,y+h+7,z,.15,3,iron)
    for(let j=0;j<14;j++){
     let a=j*TAU/14
     m.post(x+2.6*Math.sin(a),y+h+.6,z+2.6*Math.cos(a),.132,4.56,iron,5)
     m.post(x+4.12*Math.sin(a),y+h+.66,z+4.12*Math.cos(a),.082,1.46,iron,4)
     m.rod([x+4.12*Math.sin(a),y+h+2.1,z+4.12*Math.cos(a)],[x+4.12*Math.sin(a+TAU/14),y+h+2.1,z+4.12*Math.cos(a+TAU/14)],.071,iron)
    }
    for(let j=0;j<5;j++)m.box(x,y+j*h/5+3,z-4.8+j*.41,1.22,2.12,.4,iron)
   }else{
    m.box(x,y+h/2-1,z,7,h+2,7,'ffe3a6')
    for(let j of [.1,.7,.92,1])m.box(x,y+h*j,z,7.8,.67,7.8,cream)
    for(let i of [-1,1]){
      m.box(x,y+h-4,z+i*3.53,2.46,4.41,.15,iron);m.box(x+i*3.53,y+h-4,z,.15,4.41,2.46,iron)
    }
    m.post(x,y+h,z,5.42,9,'2e9186',8,.09);m.post(x,y+h+8,z,.24,3,'ffa944')
   }
   foundation(x,z,4.72,0,h)
 }
 function mill(x,z,h){
   let m=tile(x,z).geo,y=height(x,z)
   m.post(x,y-3,z,5.14,h+3,cream,12,3.1)
   m.post(x,y+h,z,3.87,5,coral,12,.15)
   m.box(x,y+1.9,z-4.6,2,4,1,iron);m.box(x,y+8.2,z-4.12,1.41,2.3,.32,'225369')
   foundation(x,z,4.87,0,h);mills.push([x,y+h-1,z-5])
 }
 function arch(x,z,w,h){
   let m=tile(x,z).geo,y=height(x,z),Y=z===-163?41:71;h=Y-y
   m.box(x,Y+.48,z,w*2+2,1.74,2.2,'eeb377')
   m.box(x,Y+1.47,z,w*2+2,.32,2.54,cream)
   m.box(x,Y+.98,z,w*2+2,.17,2.36,'98513a')
   for(let i=-5;i<=5;i++)m.box(x+i*w/5.5,Y+1.19,z,.18,.49,2.55,'f9d597')
   for(let b of [-1,1]){
    let X=x+b*w
    m.box(X,y+h*.5-6,z,2.3,h+12,2.17,'e6ac76')
    m.box(X,y+2,z,2.68,4,2.65,'a96850')
    m.box(X,Y-5,z,2.67,.34,2.67,cream)
    if(b>0){
     const crest=x<315||x>325?'ec552b':'1b8087'
     let Z=z-1.33
     for(let height=6;height<h-1;height+=1.28)m.box(X,Y-height,z,2.36,.07,2.31,'ba7256')
     m.quad([X-.83,Y-3.94,Z],[X+.83,Y-3.94,Z],[X+.83,Y+.74,Z],[X-.83,Y+.74,Z],crest)
     m.tri([X-.83,Y-3.94,Z],[X+.83,Y-3.94,Z],[X,Y-4.8,Z],crest)
     for(let j=0;j<12;j++){
       let point=k=>[X+Math.cos(k*TAU/12)*.57,Y-1.44+Math.sin(k*TAU/12)*.57,Z-.02]
       m.tri([X,Y-1.44,Z-.02],point(j),point(j+1),cream)
     }
     for(let j=0;j<3;j++)m.box(X,Y-2.45-j*.31,Z-.02,1.16-j*.19,.089,.024,cream)
    }
    foundation(X,z,1.22,1.17,h)
   }
   for(let j=0;j<18;j++){
    function p(k,r,d){let a=k*Math.PI/18;return [x+(w-1.13+r)*Math.cos(a),Y-5+(4.66+r)*Math.sin(a),z+d]}
    for(let d of [-1.11,1.11]){
     let a=p(j,0,d),b=p(j+1,0,d)
     m.quad(a,b,[b[0],Y,d+z],[a[0],Y,d+z],'db945d')
     m.quad(p(j,0,d*1.03),p(j+1,0,d*1.03),p(j+1,.86,d*1.03),p(j,.86,d*1.03),j%2?'ffdf9c':'ffe6b9')
    }
    m.quad(p(j,0,-1.12),p(j+1,0,-1.12),p(j+1,0,1.12),p(j,0,1.12),'934946')
   }
   shadows.push([x,z,w,1.2,1.7,'rect'])
 }
 // The high aqueduct is mounted on the hill, with a full road span.
 tower(342,163,38,true);tower(172,41,28);tower(-99,191,29);tower(-391,116,22,true)
 mill(247,-37,16);mill(292,-12,21);mill(-139,245,18);mill(95,-260,15)
 for(let i=-5;i<=2;i++)arch(320+22*i,-163,11,15.4)
 for(let i=-3;i<=2;i++)arch(-285+31*i,-30,15.5,15)
 for(let [x,z,w,d,h] of [[302,-196,6,6,2],[295,-171,5,4,3],[338,-137,5,5,2],[303,-129,5,4,1],[338,140,4,6,2],[294,181,4,4,2],[131,36,6,5,3],[-90,190,6,11,2]])villa(x,z,w,d,h,true)
 for(let [cx,cz,r,n] of [[163,34,81,82],[252,-131,56,48],[-369,139,61,51],[-133,180,64,54],[-47,-343,70,36],[-327,-196,57,27],[266,239,57,31],[88,296,55,18],[-199,-103,54,19]]){
  for(let i=0;i<n;i++)villa(cx+(R()*2-1)*r,cz+(R()*2-1)*r,3.55+R()*3,3.37+R()*2.54,1+(R()*3|0))
 }
 function delineator(x,z,side,i){
  const y=height(x,z),t=tile(x,z),m=t.near
  m.box(x,y+.37,z,.205,1.42,.21,cream)
  m.box(x,y+.85,z,.22,.29,.225,iron)
  m.box(x,y+.861,z,.145,.12,.237,side===1?'ff5322':'ffe582',5)
  shadows.push([x,z,.16,.19,1,'tree'])
 }
 for(let [rid,{p,w,kind}] of paths.slice(0,firstOuter).concat(paths.filter(p=>p.region===0&&!p.span)).entries()){
  if(kind)continue
  for(let b of [-1,1]){
   let last=null
   for(let i=0;i<p.length-2;i+=3){
    let [x,z]=p[i],[a,d]=p[i+1],L=Math.hypot(a-x,d-z),cs=(d-z)/L,bn=-(a-x)/L
    const off=(k)=>[x+cs*k*b,z+bn*k*b]
    let [X,Z]=off(w+1.46)
    if(room(X,Z,.24,.65)&&!clearing(X,Z,.24,0,false)){
     delineator(X,Z,b,i)
     let y=height(X,Z),rail=rid===0&&b===1&&((z<-127&&x>311)||(z>57&&x>200)||(x<-338&&z<0))
     if(rail&&last){
       let m=tile(X,Z).mid
       m.rod([X,y+.66,Z],last,.122,'ffdb93')
       for(let j=0;j<5;j++)obstacle(mix(X,last[0],j/5),mix(Z,last[2],j/5),.48,0,'rail')
     }
     last=rail?[X,y+.66,Z]:null
    }else last=null
    let [fx,fz]=off(w+3+R()*2)
    const palms=(x>300&&z<-102)||(x>260&&z>70)||z<-302||x<-341
    if(i%6===0&&room(fx,fz,.6,1.4))shrub(fx,fz,palms?2:1,palms?8+R()*5:6+R()*5,1,true)
    for(let n=0;n<3;n++){
      let [X,Z]=off(w+1.7+R()*3.6),l=R()*8
      X-=bn*l;Z+=cs*l
      if(room(X,Z,.2,.5))shrub(X,Z,n===0?4:5,n===0?1.15+R()*1.68:1.1+R(),1.38)
    }
   }
  }
 }
 for(let i=0;i<2900;i++){
   let x=R()*950-475,z=R()*950-475
   if(!room(x,z,1,4))continue
   let forest=(Math.sin(x*.044)+Math.cos(z*.055))>.42
   let k=forest?(R()<.36?1:R()<.66?0:3):R()>.75?6:5
   shrub(x,z,k,forest?4+R()*9:1+R()*1.9,1,forest)
 }
 // Volcanic piles and limestone outcrops.
 for(let i=0;i<730;i++){
   let x=R()*1010-505,z=R()*1010-505,r=1+R()*6
   if((coastDist(x,z)>32&&x>0)||(x<0&&R()>.59)||!room(x,z,r,3))continue
   let m=tile(x,z).geo,y=height(x,z)
   const h=r*(1.04+R()*1.21),stone=R()<.5?'a95743':'cb7755',top=r*R()*.88
   if(clearing(x,z,r*.88))continue
   m.post(x,y-r*.84,z,r,h,stone,6,top)
   foundation(x,z,r*.88,0,r)
 }
 for(let [x,z] of [[327,-186],[313,-136],[280,8],[329,107],[-131,159],[110,73],[-380,-96]]){
   let y=height(x,z),m=tile(x,z).mid
   m.post(x,y-1,z,.118,4.57,iron)
   m.quad([x-1.72,y+1.67,z],[x+1.72,y+1.67,z],[x+1.72,y+5.1,z],[x-1.72,y+5.1,z],WHITE,6,awning(7))
 }
 // Terraced orchard and a working sail harbour below the escarpment.
 for(let i=0;i<7;i++)for(let j=0;j<15;j++){
   let x=337+3.1*i,z=17+j*4.4-i*1.2
   if(room(x,z,1.2,3))shrub(x,z,3,3+R()*1.4,1,false)
 }
 for(let i=0;i<87;i++){
   let x=255+R()*33,z=56+R()*29
   if(room(x,z,1.75,2))shrub(x,z,i%4===0?1:3,3+R()*3,.8)
 }
 for(let [x,z] of [[397,-95],[413,-79],[430,-63],[455,14],[500,33]]){
   let m=tile(x,z).geo
   if(height(x,z)>0)continue
   m.box(x,.62,z,3.19,1.62,12,'fff2bd');m.box(x,1.43,z,3.24,.35,12,'b34638')
   m.post(x,0,z,.14,15.3,'734836',5)
   m.tri([x,2,z],[x,14,z],[x+4,2,z-6],'fff8e4');m.tri([x-.21,2,z+1],[x-.21,11,z+1],[x-2,2,z+6],'ff7841')
 }
 // The old quarry road passes through a freestanding copper sundial.
 // Its silhouette and painted hour ticks read from either side of the coast.
 {
   const [x,z]=lookout,t=tile(x,z),m=t.geo,f=t.mid,y=height(x,z)+.9
   const stone='ffdea2',bronze='b9542b',brass='ffae3c',enamel='087b82'
   const P=(a,r,d)=>[x+r*Math.cos(a),y+r*Math.sin(a),z+d]
   for(let i=0;i<48;i++){
     const a=i*Math.PI/48,b=(i+1)*Math.PI/48
     for(const d of [-.67,.67]){
       m.quad(P(a,6.68,d),P(a,8,d),P(b,8,d),P(b,6.68,d),i%4===0?brass:stone)
       const side=d*1.035
       f.quad(P(a,6.86,side),P(a,7.84,side),P(b,7.84,side),P(b,6.86,side),i%4===0?enamel:bronze)
       if(i%4===0){
         const c=(a+b)*.5
         f.tri(P(a,7.58,side*1.008),P(b,7.58,side*1.008),P(c,7.01,side*1.008),cream)
       }
     }
     for(const r of [6.68,8]){
       m.quad(P(a,r,-.67),P(a,r,.67),P(b,r,.67),P(b,r,-.67),tint(r===8?brass:bronze,.82+.18*Math.sin(b)))
     }
     if(i%4===0)f.rod(P(a,7.89,0),P(a,8.92,0),.13,brass)
   }
   for(const side of [-1,1]){
     const u=x+side*7.36
     m.box(u,y-.9,z,2.6,2.45,2.6,stone)
     m.box(u,y+.34,z,2.78,.24,2.78,enamel)
     foundation(u,z,1.3,1.3,1.5)
   }
   m.tube([x,y+7.9,z-.88],[x,y+7.9,z+.88],1.18,1.18,brass,18)
   for(const d of [-.9,.9]){
     m.tube([x,y+7.9,z+d],[x,y+7.9,z+d*1.08],.84,.84,'ffda55',18,5)
     f.tri([x-.29,y+7.37,z+d*1.1],[x+.35,y+7.37,z+d*1.1],[x-1.96,y+11.3,z+d*.98],enamel)
   }
   // A low striped parapet traces the outside of the bend. Leave both
   // approaches open for returning drivers and the centre clear for slides.
   const bend=paths[11].p
   let last=null
   for(let i=1;i<bend.length-1;i++){
     const [u,v]=bend[i]
     if(u>-326)continue
     const a=Math.atan2(bend[i+1][0]-bend[i-1][0],bend[i+1][1]-bend[i-1][1])
     const X=u+Math.cos(a)*6.92,Z=v-Math.sin(a)*6.92,Y=height(X,Z)
     if(Math.abs(Z-z)<2.5&&Math.abs(X-x)<12){last=null;continue}
     const mesh=tile(X,Z).mid,q=[X,Y+.78,Z]
     if(last&&Math.hypot(X-last[0],Z-last[2])<7){
       mesh.quad([last[0],last[1]-1.25,last[2]],[X,Y-.48,Z],q,last,i%2?stone:coral)
       mesh.rod(q,last,.112,cream)
       for(const k of [.25,.75])obstacle(mix(X,last[0],k),mix(Z,last[2],k),.51,0,'rail')
     }
     last=q
     if(i%4===0){
       mesh.post(X,Y,Z,.086,4,iron,5)
       mesh.tri([X,Y+3.9,Z],[X,Y+2.76,Z],[X+1.84,Y+3.32,Z+.24],i%8?enamel:brass)
     }
   }
 }
 for(const [x,y,z] of stations)foundation(x,z,1.22,0,y-height(x,z),'tower')
 backcountry(tile,foundation,shadows)
 // Rows of homes follow the two new contour roads. Keep their draws
 // after the old neighbourhoods to preserve the original scenery rolls.
 for(const road of paths.filter(r=>r.region===0&&!r.span)){
  const {p}=road,lemons=road.id==='marina'
  for(let j=10;j<p.length-9;j+=5){
   const [x,z]=p[j],dx=p[j+1][0]-x,dz=p[j+1][1]-z
   const a=Math.atan2(dx,dz)
   const edge=(r,k=0)=>[x+Math.cos(a)*r+Math.sin(a)*k,z-Math.sin(a)*r+Math.cos(a)*k]
   for(const b of [-1,1]){
    const wide=3.4+R()*.64
    const [u,v]=edge(b*(14+1.05*Math.cos(j)))
    villa(u,v,wide,3.85,lemons?2+(j%3===0):1+(j%3!==0))
    const [X,Z]=edge(b*8.72,6)
    if(room(X,Z,1.1))shrub(X,Z,lemons?2:1,lemons?8.2:6.7,1,true)
   }
   if(j%15!==10||j<19)continue
   const m=tile(x,z).mid,y=height(x,z)
   const peg=(u,h)=>{const [X,Z]=edge(u);return [X,y+7.2+.012*u*u+h,Z]}
   for(const b of [-1,1]){
    const [X,Z]=edge(7.1*b)
    m.rod([X,height(X,Z)-.2,Z],peg(7.1*b,.17),.083,iron)
   }
   for(let n=0;n<14;n++){
    const u=n-7
    m.rod(peg(u,0),peg(u+1,0),.027,iron)
    m.tri(peg(u+.1,0),peg(u+.9,0),peg(u+.5,-.98),n%3?lemons?'ffd837':'54c8ab':cream)
    m.box(...peg(u,-.1),.145,.17,.145,'ffdf91',5)
   }
  }
 }
 // Folded coast ranges. Each ridge has a different silhouette, broken by
 // long valleys, and larger faces on the lower slopes. Close the panorama
 // on the same seeded sample so rotating the camera never reveals a seam.
 const folds=rng(329401)
 for(let layer=0;layer<3;layer++){
  const steps=391+layer*17,radius=1630+layer*331
  const ridge=Array.from({length:steps},(_,i)=>{
   const a=TAU*(i+.23*folds())/steps,p=a+layer*2.34
   const crest=.4+.22*Math.sin(5*p)+.11*Math.cos(11*p)+.1*Math.sin(17*p)
      +.053*Math.sin(42*p)+.052*Math.cos(27*p)+.03*Math.sin(87*p)+.049*folds()
   const pass=.37+.63*clamp(.81+Math.cos(a*3+layer*.52)*.36+.28*Math.sin(a*7))
   const h=(24+(150+layer*111)*Math.pow(Math.max(.011,crest),1.24))*pass
   const r=radius+Math.cos(17*p)*48+44*folds()
   const at=(angle,d,y)=>[Math.sin(angle)*d,y,Math.cos(angle)*d]
   return [at(a-.001,r-184,-8),at(a-.009+.014*folds(),r-86,h*(.31+.29*folds())),at(a,r,h)]
  })
  const base=blend('333675','97749b',layer*.32)
  for(let i=0;i<steps;i++){
   const A=ridge[i],B=ridge[(i+1)%steps]
   const sunward=clamp(.47+(A[2][1]-B[2][1])*.03)
   const color=blend(base,'ffc497',sunward*.23)
   for(let j=0;j<2;j++){
    const f=.66+j*.18
    far.tri(A[j],B[j],A[j+1],tint(color,f+.14*folds()),11)
    far.tri(A[j+1],B[j],B[j+1],tint(color,f+.07+.11*folds()),11)
   }
  }
 }
 for(let t of tiles.values())for(let k of ['near','mid','geo'])if(Array.isArray(t[k].data))t[k].seal()
 const outer=outerWorld(distantLand,compact)
 return {far:far.seal(),water,ground,mills,tiles:[...tiles.values()],outer,textures:textures?[relief(shadows,compact?2048:3072),botany(),noise(),skyMap(compact),atlasTexture(outer,compact)]:[],villages}
}
