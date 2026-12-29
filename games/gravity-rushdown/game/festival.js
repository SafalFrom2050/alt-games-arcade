import {lane,split,width,ground,smooth} from './trails.js'
import {tint,add,tween} from './mesh.js'

const ink='#102438',white='#fff5d9',lime='#cdff36',poppy='#ff4021',ice='#31eff7'
const palettes=[poppy,'#ffa81b','#ff5733','#2c9fff','#ff6146','#ff4c90','#23ce97','#ff621a']

// Solid, slanted letterforms keep the gate legible at a long distance.
// The sign is part of the scene, including in a replay from the side.
function sign(b,x,y,z,scale){
  function strip(u,v,w,h,slant=0){
    const p=(a,k)=>[x+(a-2.61+(k-.5)*.18)*scale,y+(k-.5)*1.04,z]
    b.face(p(u,v),p(u+w,v),p(u+w+slant,v+h),p(u+slant,v+h),white,0,false)
  }
  strip(0,0,.25,1);strip(.24,.76,.58,.24);strip(.24,.39,.46,.21)
  strip(.97,0,.25,1)
  for(const x of [1.4,2.04])strip(x,0,.24,1)
  strip(2.05,0,.22,1,-.641);strip(2.46,0,.25,1)
  for(const v of [0,.39,.78])strip(2.9,v,.87,.22)
  strip(2.9,.61,.24,.17);strip(3.53,.22,.24,.17)
  for(const x of [3.95,4.62])strip(x,0,.25,1)
  strip(4.19,.39,.43,.22)
}

export function gantry(b,m,z,id,alt=false){
  const x=lane(m,z,alt),w=alt?2.44:width(m,z),y=ground(m,z,x)
  const pad=w+.91,accent=alt?ice:palettes[id],wide=pad+.64
  const h=alt?5.38:6.36
  // The posts sit beyond the tape and extend below both sides of a bank.
  for(const d of [-1,1]){
    const a=x+d*pad,base=Math.min(y,ground(m,z,a))-.56
    const bar=(v,w,l,c,dy=.12)=>b.box([a,y+v,z],w,dy,l,c)
    b.box([a,(base+y+h)*.5,z],.642,y+h-base,1.09,ink)
    bar(.54,1.11,1.43,ink,1.86)
    bar(1.27,1.144,1.46,accent,.25)
    bar(h*.54,.815,1.19,accent,h*.58)
    bar(h-.64,1.01,1.38,ink,.35)
    for(let j=0;j<3;j++){
      const v=h-2.97+j*.48
      for(const s of [-1,1]){
        const p=(du,dv)=>[a+s*du,y+v+dv,z-.607]
        b.face(p(0,.2),p(.399,0),p(.399,.21),p(0,.41),ink,0,false)
      }
    }
    b.tube([a,y+h+.62,z],[a,y+h+1.41,z],.052,ink,5)
    bar(h+1.3,.24,.28,lime,.24)
  }
  b.box([x,y+h,z],wide*2,1.76,1.59,ink)
  b.box([x,y+h+.889,z],wide*2,.131,1.62,accent)
  b.box([x,y+h-.866,z],wide*2,.114,1.62,accent)
  const ctr=alt?2.13:2.96,unit=(wide-.064-ctr)/6
  for(const d of [-1,1])for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
    if((i+j)%2)continue
    const a=x+d*(ctr+(i+.5)*unit)
    b.box([a,y+h+j*.474,z-.808],unit,.474,.042,white)
  }
  sign(b,x,y+h,z-.81,alt?.757:1.06)
  // Centre every tile on the actual lane, even through a sweeping bend.
  const point=(i,j)=>{
    const t=z+.395*(j-1),a=lane(m,t,alt)+(w-.04)*(i/9-1)
    return [a,ground(m,t,a)+.061,t]
  }
  for(let i=0;i<18;i++)for(let j=0;j<2;j++){
    b.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),(i+j)%2?ink:white,-1,false)
  }
}

export function finishLine(b,m,z,id){
  gantry(b,m,z,id)
  if(Math.abs(split(m,z))>9)gantry(b,m,z,id,true)
}


const skin=['#fcbd8c','#a76548','#dd8756','#844b3c','#f2ac79']
const shirts=[ice,'#ffd537',poppy,'#6982ff','#ffe3ab','#fb6a96',lime,white]
function fan(b,base,d,k,t,cheer,close){
  const s=.91+.044*(k%5),phase=k*7.78+t*(6+k%3)
  const color=shirts[k%8],face=skin[k%5],dark=k%3===1?'#5c3050':ink
  const bounce=(.5+.5*Math.sin(phase))**2*.097*cheer
  const tilt=.097*(.8+cheer)*Math.sin(phase*.54)
  const p=(x,y,z=0)=>add(base,[s*(x*.66-z*.75)*d,s*y,s*(-x*.75-z*.66)])
  const q=(x,y,z=0)=>p(x+tilt*(y-.54),y+bounce,z)
  const hips=q(0,.85)
  for(const u of [-1,1]){
    const foot=p(u*.14,.054,.04*u),knee=q(u*.09,.453,.03*u)
    b.tube(foot,knee,.076,dark,4,.095,false)
    b.tube(knee,hips,.098,dark,4,.133,false)
    if(close)b.tube(foot,p(u*.14,.067,.161+.04*u),.088,white,4,.072)
  }
  b.tube(hips,q(0,1.379),.191,color,6,.247)
  if(close)b.tube(q(0,.859),q(0,.937),.207,dark,6,.213,false)
  b.tube(q(0,1.366),q(0,1.692),.125,face,6,.173)
  b.tube(q(0,1.592),q(0,1.752),.174,dark,6,.131)
  if(close){
    b.tube(q(0,1.594),q(0,1.646),.183,color,6,.184,false)
    b.tube(q(-.122,1.535,.109),q(.122,1.535,.109),.041,ink,5)
  }
  for(const u of [-1,1]){
    const lift=.333+.199*Math.sin(phase+u*.76)
    const clap=k%3===2?smooth(.08,.56,cheer):0
    const elbow=tween(q(u*.371,1.274+lift*.64,.165),q(u*.371,1.14,.165),clap)
    const hand=tween(q(u*(.42+.14*Math.cos(phase)),1.486+lift,.183+tilt),
      q(u*(.055+.135*(1+Math.sin(phase))),1.37,.435),clap)
    b.tube(q(u*.185,1.304),elbow,.103,color,4,.083,false)
    b.tube(elbow,hand,.073,face,4,.056,false)
    b.tube(hand,add(hand,[0,.097,0]),.076,face,4,.066)
    if(u===1&&k%4===0){
      const high=add(hand,[tilt,1.21,.107])
      b.tube(hand,high,.022,ink,4)
      const mid=add(high,[-.27*d,-.023,.326]),end=add(high,[-.43*d+.141*Math.sin(phase),-.124,.696])
      b.face(high,mid,add(mid,[0,-.58,0]),add(high,[0,-.58,0]),color)
      b.face(mid,end,add(end,[0,-.58,0]),add(mid,[0,-.58,0]),tint(color,.81))
    }
  }
}

export function supporters(b,g,t,low){
  const {m,z,end}=g
  const distance=end-z
  if(!Number.isFinite(distance)||distance>123||distance< -12)return
  for(const d of [-1,1])for(let j=0;j<9;j+=low?2:1){
    const q=end-3.25-j*1.88+.41*d+(j%3)*.31
    if(q<z-7)continue
    const v=lane(m,q,false),x=v+d*(width(m,q)+1.46),y=ground(m,q,x)
    if(Math.abs(ground(m,q,v)-y)>1.02||Math.abs(split(m,q))>2.6&&Math.abs(lane(m,q,true)-x)<3.8)continue
    const base=[x,y,q],near=smooth(58,4,q-z)
    fan(b,base,d,j+(d>0?13:0)+g.id*9,t,near,!low&&q-z<35)
  }
}
