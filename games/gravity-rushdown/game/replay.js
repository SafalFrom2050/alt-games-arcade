import {clamp,mix,TAU} from './trails.js'

// Quantised chassis poses begin at 10 Hz, aligned to the fixed 120 Hz
// simulation. The last interval may be shorter so a ghost hits the line
// at its saved time. Older 11- and 20-value records are still readable.
const version=-30503,v2=-20503,head=4,stride=24,limit=2400
const rnd=(x,k=100)=>Math.round(x*k)+0
// Rival poses live only for this run. They never inflate local storage or
// need a second physics simulation when the replay playhead moves backwards.
const fields=['x','y','z','yaw','pitch','lean','sag','air','speed','pedal']
export function recordRival(r,time,length){
  if(!r.path){
    r.path=new Float32Array((Math.ceil(length/1.38)+2)*fields.length)
    r.frames=0
  }
  if(Math.round(time*120)%12!==0||r.frames*fields.length>=r.path.length)return
  let at=r.frames++*fields.length
  for(const field of fields)r.path[at++]=r[field]
}
export function sampleRival(r,t){
  if(!r.frames||t<0||r.finished&&t>=r.finished)return null
  const at=Math.min(r.frames-1,t*10),a=Math.floor(at),b=Math.min(a+1,r.frames-1)
  const out={i:r.i,steer:0,slip:0,tuck:r.tuck,whip:0,wipe:0}
  for(let j=0;j<fields.length;j++)out[fields[j]]=mix(r.path[a*fields.length+j],r.path[b*fields.length+j],at-a)
  return out
}
export const tape=()=>[version,0,12,0]
export function tapeLength(a){
  if(!a?.length)return 0
  if(a[0]===version)return (a[1]||((a.length-head)/stride)*a[2])/120
  return (a[0]===v2?(a.length-1)/20:a.length/11)*.1
}
export function validTape(a){
  if(!Array.isArray(a)||!a.length||a.length>72001)return false
  if(!a.every(n=>Number.isSafeInteger(n)&&Math.abs(n)<1e8))return false
  if(a[0]===version){
    const n=(a.length-head)/stride,period=a[2],end=a[1]
    return Number.isInteger(n)&&n>0&&n<=limit&&period>=12&&period<=49152&&
      a[3]>=0&&a[3]<=3&&(!end||end>(n-2)*period&&end<=(n-1)*period)
  }
  const count=a[0]===v2?(a.length-1)/20:a.length/11
  return count>0&&count<=3600&&Number.isInteger(count)
}

// A shared origin may run low on local storage. In that case, encode the
// difference from the same field of the previous pose as a signed VLQ.
// Unlike thinning out the recording this retains every contact and flip.
const digits='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const packed=new WeakMap()
export function packTape(a){
  if(packed.has(a))return packed.get(a)
  let out='~'
  for(let i=0;i<a.length;i++){
    const delta=a[i]-(i>=head+stride?a[i-stride]:0)
    let v=delta<0?-2*delta-1:2*delta
    while(v>=32){out+=digits[32+(v&31)];v>>>=5}
    out+=digits[v]
  }
  // PB tapes are immutable once the finish time has been recorded.
  if(a[0]===version&&a[1]>0)packed.set(a,out)
  return out
}
export function unpackTape(src){
  if(typeof src!=='string')return src
  if(src[0]!=='~'||src.length>432007)return null
  const a=[]
  let n=0,shift=0
  for(let i=1;i<src.length;i++){
    const digit=digits.indexOf(src[i])
    if(digit<0||shift>25||a.length>=72001)return null
    n|=(digit&31)<<shift
    if(digit>=32){shift+=5;continue}
    const value=(n&1?-(n+1)/2:n/2)+(a.length>=head+stride?a[a.length-stride]:0)
    if(Math.abs(value)>=1e8)return null
    a.push(value)
    n=shift=0
  }
  return shift?null:a
}

// Reconstruct first crossings from the recorded ghost, including slow
// adaptive recordings. A reset can revisit a line, so samples need not
// be monotonic. Never award a later crossing over the first one.
export function sectorTimes(a,length){
  const out=[null,null,null,null]
  if(!a?.length)return out
  const live=a[0]===version,old=a[0]===v2
  const n=live?stride:old?20:11,offset=live?head:old?1:0
  const step=live?a[2]/120:.1,duration=tapeLength(a)
  let j=0
  for(let i=offset+n;i<a.length&&j<3;i+=n){
    const before=a[i-n],after=a[i]
    const z=length*(j+1)*25
    if(before<z&&after>=z){
      const t=((i-offset)/n-1)*step
      out[j++]=mix(t,Math.min(t+step,duration),(z-before)/(after-before))
    }
  }
  out[3]=duration
  return out
}
export function record(g,end=false){
  const a=g.tape,tick=rnd(g.time,120)
  if(a[1])return
  const count=(a.length-head)/stride
  if(!end&&count*a[2]>tick)return
  if(!count)a[3]=g.save.bike
  // Keep an entire long exploration or a very slow downhill within a
  // fixed memory budget. Old poses are thinned in place, never truncated.
  if(count>=limit){
    for(let i=1;i<count/2;i++){
      const j=head+2*i*stride
      a.copyWithin(head+i*stride,j,j+stride)
    }
    a.length=head+stride*count/2
    a[2]*=2
  }
  if(end)a[1]=tick
  const flags=+g.alt+2*(+g.braking)+4*(1+g.wheelie)+16*g.spills
  a.push(rnd(end?g.end:g.z),rnd(g.x),rnd(g.y),rnd(g.yaw),rnd(g.pitch),rnd(g.lean),rnd(g.tuck),rnd(g.whip),
    rnd(g.pedal),rnd(g.sag),rnd(g.wipe),rnd(g.speed),rnd(g.steer),rnd(g.slip),rnd(g.wipe?-g.bailPivot:g.air),
    rnd(g.front.angle),rnd(g.rear.angle),rnd(g.front.s,1000),rnd(g.rear.s,1000),rnd(g.leanY),
    rnd(g.turning),flags,rnd(g.look),rnd(g.grade,1000))
}
export function sampleTape(a,t){
  const duration=tapeLength(a)
  if(!a?.length||t<0||t>=duration||!Number.isFinite(t))return null
  const live=a[0]===version,old=a[0]===v2,full=live||old
  const n=live?stride:old?20:11,offset=live?head:old?1:0
  const hz=live?120/a[2]:10,at=t*hz
  const k=Math.floor(at)
  const i=Math.min(k*n+offset,a.length-n),j=Math.min(a.length-n,i+n)
  const slot=live&&a[1]&&j===a.length-n?duration*hz-k:1
  const hit=!a[i+10]&&a[j+10]>0,recover=a[i+10]>0&&!a[j+10]
  const cut=recover||a[j]<a[i]-5||Math.abs(a[j+1]-a[i+1])>3500/hz||Math.abs(a[j+2]-a[i+2])>4000/hz||
    live&&(a[i+21]>>4)!==(a[j+21]>>4)&&!a[j+10]
  // The tumble clock counts down from one. Interpolating zero to one
  // would replay a whole crash backwards just before impact.
  const fraction=clamp((at-k)/Math.max(.0001,slot))
  const onset=hit?clamp(1-(1-a[j+10]*.01)*hz/(1.22*slot),.0001,1):1
  const u=cut?0:clamp(fraction/onset)
  const read=(k,unit=.01)=>mix(a[i+k],a[j+k],u)*unit
  const rotation=(a[j+4]-a[i+4])*.01
  const pitch=read(4)-Math.round(rotation/TAU)*TAU*u
  const r={z:read(0),x:read(1),y:read(2),yaw:read(3),pitch,lean:read(5),tuck:read(6),whip:read(7),
    pedal:read(8),sag:read(9),wipe:read(10),speed:clamp((a[j]-a[i])*.1,0,32),steer:0,slip:0,leanY:0,legacy:!full}
  if(hit)r.wipe=fraction<onset?0:clamp(1-(fraction-onset)*1.22*slot/hz)
  if(full){
    r.speed=read(11)
    r.steer=read(12)
    r.slip=read(13)
    // During the slide the otherwise unused air slot stores a negative
    // pivot fraction, so crash rotation matches live play on the same tape.
    r.bailPivot=r.wipe?Math.max(0,-read(14)):0
    r.air=r.wipe?0:hit&&a[i+14]>0?a[i+14]*.01+fraction*slot/hz:Math.max(0,read(14))
    r.front={angle:read(15),s:read(17,.001)}
    r.rear={angle:read(16),s:read(18,.001)}
    r.leanY=read(19)
    r.suspensionPitch=Math.atan2(r.rear.s-r.front.s,1.26)
  }
  if(live){
    const flags=a[(u<.5?i:j)+21]
    r.turning=read(20)
    r.alt=!!(flags&1)
    r.braking=!!(flags&2)
    r.wheelie=((flags>>2)&3)-1
    r.look=read(22)
    r.grade=read(23,.001)
    r.bike=a[3]
  }
  return r
}
