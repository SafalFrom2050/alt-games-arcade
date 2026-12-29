// Letters are painted high (upper case) or low (lower case) and left, center
// or right. Each phrase enters on a specific leg, after a specific task.
// A guardian battle spans three phases. The final court borrows earlier powers.
import {abs,clamp,min,max,sin,PI,cos,mix,ease,rail} from './surf.js'
export const patterns=[
 ['02:cCrR','14:lLrc','22:rLcl','04:lRrC','12:rRllC','24:cLrRc','34:rClLr','02:rRlC 14:LrlRc 32:cRrLlC'],
 ['13:lcrL','03:rcLr','24:clRR','12:lrLcr','33:rrlcL','04:lcrcR','22:cRllr','03:Rlrc 14:lrCLr 33:rlRclR'],
 ['03:lRCl','23:rLcR','14:LlrC','02:CrlR','22:rLcrL','34:ClRcr','13:llCrR','04:RLrc 23:lRcLr 32:CrLRcR'],
 ['11:crlc','23:lrCR','02:ccLrl','34:rClr','03:LlrcR','22:rLcCl','14:clRrl','02:rrCl 13:lRcrL 32:rclRcL'],
 ['02:lrcr','13:rcll','24:rlLc','34:crLl','03:lRrrl','21:clRlc','12:rllRc','04:Lrcl 23:rlCrL 32:rcllrC'],
 ['24:ccLr','02:lrlC','11:cRlc','33:rLrc','23:LcRcl','14:rCRll','03:clRLl','02:crLl 13:rLCrl 34:lrClcR'],
 ['13:rrcl','23:lrLc','02:rLcl','31:lcRr','14:clrRl','04:rlcCr','22:rcLrl','03:rlCl 14:lrCrl 32:LrclRc'],
 ['03:lCrR','21:cLRlr','12:rLcrC','32:lrcLR','04:clrlR','14:rlLrc','22:lrrCl','02:CcrLl 13:rLRcl 24:rlCrrL 31:lcRlc']
]
export const roles=['Cloudfall','Silk swing','Rotor run','Crucible','Ice drift','Undertow','Rewind','Sun chorus']
const intervals=[2.29,2.12,2.38,2.07,1.96,2.16,2.34,2.26]
const X={l:-.56,c:0,r:.56}
export function insert(path,part,j,z,rate){
 const {id,zone,steps}=path,boss=id%8===7
 const spec=patterns[zone][id%8].split(' ').find(k=>k.startsWith(''+part+j+':'))
 if(!spec)return z
 const word=spec.slice(3)
 const kind=zone===7?(boss?[2,3,6,7][part]:id%8):zone
 const phase=boss?part:0
 const start=z,at=z+rate*.42
 const cues=[]
 let offset=1.93
 for(const [n,a] of [...word].entries()){
   const high=a===a.toUpperCase()
   const x=X[a.toLowerCase()]
   const action=kind===7?[1,0,3,6,2][n%5]:kind
   const loc=at+rate*offset
   const target=action===0||action===2?high?10.6:1.5:action===1&&high?4.15:2.1
   cues.push({x,high,action,loc,target})
   offset+=intervals[kind]*(1.04-.048*phase)+.2*sin((n+1)*1.52+part*.95)
 }
 const until=cues.at(-1).loc+rate*.63
 const k={c:'s',i:steps.length,start,at,until,target:until,length:until-at,part,phase,boss,kind,cues,lane:cues[0].x,side:1,
  title:roles[kind],quota:Math.ceil(cues.length*(boss?.64:.51))}
 steps.push(k)
 path.acts.push(k)
 return until+rate*.59
}
export function currentCue(g,k){
 const a=g.run.act
 return k.cues[min(k.cues.length-1,a?.index||0)]
}
export const throwing=a=>a===1||a===3||a===6
export const flying=a=>a===0||a===2
export function ritualHint(g,k){
 const a=g.run.act,o=currentCue(g,k)
 if(a?.index>=k.cues.length)return a.points>=k.quota?'Passage clear':'Out of reach'
 const dt=(o.loc-g.s)/g.v,dx=o.x-g.x-g.vx*.064
 const dir=abs(dx)<.245?'Aligned':dx<0?'‹ Left':'Right ›'
 if(flying(o.action)){
   if(abs(dx)>.39&&dt>.83)return 'Drag  ·  '+dir
   return o.high?'Lift to rise  ·  '+dir:'Hold low  ·  '+dir
 }
 if(throwing(o.action)){
   const ready=dt<.39&&dt>-.22&&abs(dx)<.53
   if(a?.sent)return 'Cast!'
   return ready?(o.action===1?'Lift to swing':o.action===3?'Release fire':'Lift to rewind'):(o.action===6?'Aim clock  ·  ':'Charge  ·  ')+dir
 }
 if(o.action===4)return abs(dx)>.29?'Drift  ·  '+dir:a?.braked?'Braking':a?.skating?'Lift to brake':'Press, then lift'
 return 'Hold against tide  ·  '+dir
}
export function initTrial(g,k){
 if(g.run.act)return
 g.run.act={index:0,points:0,age:0,held:0,sent:false,last:-99,quality:0,shots:[],meter:1,exit:g.run.exit}
 g.run.exit=0
 g.toast=k.boss?g.path.b.name+' · '+k.title:k.title
 g.note=['Drag to line up · lift to fly','Aim · lift to cast the silk','Lift high · hold low','Hold to charge · lift to fire','Drag on ice · lift to brake','Hold the line to keep your air','Charge · lift as the hand hits gold','Bring the voices home'][k.kind]
 g.timer=1.67;g.events.push(k.boss?'roar':'checkpoint')
}
export function settleFang(g,state,dt){
 const length=.48*(g.path.b.pace+5),u=clamp((g.s-state.exit)/length)
 g.lift=rail(1)*(1-ease(u))
 g.vy=-rail(1)*6*u*(1-u)*g.v/length
 g.flight+=dt
 if(u>=1){state.exit=0;g.impact=.62;g.events.push('land')}
}
export function controlTrial(g,k,input,dt){
 const a=g.run.act,o=currentCue(g,k),f=o.action,d=o.loc-g.s
 const valid=a.index<k.cues.length
 const delta=abs(g.x-o.x)
 if(valid&&throwing(f)&&d<g.v*.4&&d>-g.v*.235&&input.up&&a.held>.43&&delta<.53){
   a.sent=true;a.cast=g.s;if(f!==1)g.events.push(f===3?'reflect':'pop')
   if(f===1){
      a.swing=g.time;a.anchor=o;g.style=1
      // Late casts still get a complete sweep before the next target.
      const end=k.cues[a.index+1]?.loc??k.until
      const clear=k.cues[a.index+1]&&k.cues[a.index+1].action!==1?.68:.025
      a.swingTime=clamp((end-g.s)/(g.path.b.pace+5)-clear,.3,1.17)
   }
 }
 a.held=input.down?a.held+dt:0
 a.age+=dt
 if(f===4){
   const drift=input.down?input.steer*2.6:0
   g.vx+=((drift||0)-g.vx)*min(1,dt*(input.down?6.6:22))
   if(input.down)a.skating=true
   if(input.up&&a.skating){a.braked=true;a.skating=false}
   a.brake=input.down?0:(a.brake||0)+dt
 }else{
   const cross=f===5?.88*sin(a.age*2.87):f===2?.16*cos(a.age*4):0
   g.vx+=((input.steer||0)*2.52*g.board.grip+cross-g.vx)*min(1,dt*12)
 }
 g.x=clamp(g.x+g.vx*dt,-.96,.96)
 if(!a.exit){
 const high=flying(f)&&!input.down&&valid
 const arc=a.swing?clamp((g.time-a.swing+dt)/a.swingTime):0
 const goal=high?10.15:flying(f)&&valid?.48:0
 g.lift=mix(g.lift,goal,min(1,dt*2.99))
 if(arc>0&&arc<1){
    g.lift=6.1*min(1,a.swingTime/.83)*sin(arc*PI);g.turn=arc
 }else if(!valid){
    // The final cue is already judged. Ease out the wing or complete the
    // swing before the physical deck resumes, even on a late silk cast.
    const u=ease((g.s+dt*g.v-a.exitAt)/(k.until-a.exitAt))
    g.lift=a.exitLift*(1-u)
    g.turn=0
 }else g.turn=0
 g.air=g.lift>(valid?.17:.012)
 if(g.air&&!a.flying){g.flight=0;g.events.push('pop')}
 if(!g.air&&a.flying){g.impact=.64;g.events.push('land')}
 a.flying=g.air;g.flight+=dt
 if(!g.air)g.lift=0
 }
 if(f===5)a.meter=clamp(a.meter-dt*.166)
 // The clock nearly stalls inside the timing band, then throws the rider forward.
 const scale=f===6&&d<g.v*.6&&d>0&&!a.sent?.52:f===6&&a.sent?1.45:f===4&&!input.down?.87:1
 const power=g.path.b.pace+5
 g.v+=(power*scale-g.v)*min(1,5*dt)
 g.s+=dt*g.v
 if(a.exit)settleFang(g,a,dt)
 if(!valid)return
 const passed=g.s>=o.loc+(throwing(f)?power*.24:0)
 if(passed){
    const centered=abs(o.x-g.x)<(g.run.tool===1&&f===5?.532:.49)
    const ok=throwing(f)?a.sent:centered&&(flying(f)?o.high?g.lift>6.25:g.lift<4.4:f===4?a.braked&&a.brake>.033:f===5?input.down&&a.meter>.02:true)
    if(ok){
       a.points++;g.points+=310+70*k.phase;g.combo++;a.meter=1;g.pulse=g.s;g.events.push(f===3?'secret':'chime')
       g.toast=['Slipstream','Seed caught','Blade clear','Reflected','Ice brake','Air pocket','Hour returned'][f]
    }else{
       g.run.miss++;g.run.streak=0
       a.meter=Math.max(.44,a.meter);g.combo=0;g.snap=.82;g.events.push('damage')
       g.toast='Missed'
    }
    a.last=g.time;a.quality=ok?1:0
    a.shots.push({time:g.time,ok,x:o.x,action:f})
    a.index++;a.sent=false;a.skating=a.braked=false
    if(a.index===k.cues.length){a.exitAt=g.s;a.exitLift=f===1?0:g.lift}
    g.timer=.76;g.note=a.points+(a.points===1?' hit · need ':' hits · need ')+k.quota
 }
}
