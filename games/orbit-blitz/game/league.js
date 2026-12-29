// A deterministic fixed-step match. Match time stops during every replay and celebration.
import {sin,cos,abs,max,min,hypot,clamp,lerp,PI,TAU} from './gl.js'
import {wells,dist,dir,sideOf,attach,thread,strike,fly} from './ball.js'
import {roster,STEP} from './rules.js'
import {place,passed} from './school.js'
const dt=STEP
const stats=()=>({shots:0,passes:0,steals:0,saves:0,dashes:0,goals:0,well:0,bank:0,corner:0,links:0,late:0,pads:0,streak:0,best:0,intercepts:0,chips:0})
const differ=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
const emit=(m,kind,p,extra={})=>m.events.push({kind,x:p.x,z:p.z,side:p.side,...extra})
export function match(spec={}){
 const {squad=[0,1],rivals=[2,3],difficulty=.22,arena=0,style=0,tactic=0,rule=0,seconds=60,seed=1}=spec
 const m={spec,arena,style,tactic,difficulty,rule,seed,t:0,remaining:seconds,phase:seed*.429,pattern:seed%4,direct:0,score:[0,0],players:[],events:[],wells:[],pads:[],tick:0,scorer:-1,goals:[],stats:[stats(),stats()],lastSide:0,combo:0,freeze:0,overtime:false,ended:false,grace:false,reset:0}
 m.players=[...squad,...rivals].map((id,slot)=>({id,slot,echo:slot>=2&&(squad.includes(id)||spec.echoes?.includes(id)),side:slot>>1,scale:roster[id][6]}))
 if(arena===2||arena===4||rule===4)for(let x of [-6.65,6.65])for(let z of [-5.45,5.45])m.pads.push({x,z,cool:0})
 wells(m,0,m.wells);kickoff(m,spec.away?1:0)
 return m
}
export function kickoff(m,side){
 const s=side?1:-1,first=side*2
 const phi=m.phase+m.reset*4.22+side*.8,flip=cos(phi)<0?-1:1
 m.stats[0].streak=m.stats[1].streak=0
 m.scorer=-1;m.reset++;m.freeze=0;m.combo=0;m.actionWait=.19;m.target=-1;m.intent=0
 const shape=[[(.82+sin(phi))*flip,-.87],[-(4.67+cos(phi*3.61))*flip,.72+1.43*sin(phi*1.36)],[(1.69+sin(phi))*flip,5.48+cos(phi*2.14)],[-.51*flip,10.78]]
 for(let p of m.players){
  const attack=p.side===side
  const [x,z]=shape[(p.slot%2)+(attack?0:2)]
  Object.assign(p,{x,z:z*s,face:p.side?0:PI,vx:0,vz:0,walk:0,twist:0,charge:0,slide:0,boost:0,guard:0,cool:0,kick:0,stun:0,held:0,lift:0,jump:0,burst:0,thought:0,lock:0,plan:[0,0],shield:false,catching:0,buffer:null})
 }
 m.ball={owner:first,last:first,x:0,z:0,y:.42,age:0,kind:'held',goal:-1,vx:0,vy:0,vz:0,spin:0,via:false,bank:false}
 m.active=0;m.lastSide=side;m.players[first].guard=.42
 if(m.spec.drill!=null)place(m)
 else attach(m,m.players[first])
}
function catchBall(m,p,event='touch'){
 let b=m.ball,side=p.side,old=sideOf(b.last),same=side===old
 const log=m.stats[side]
 if(same&&b.last!==p.slot&&b.kind==='pass'){
  if(b.age>=.088){log.passes++;if(b.chip)log.chips++;log.best=max(log.best,++log.streak);m.combo=4}
  event='receive'
  if(m.players[b.last].id===1)p.boost=1.22
 }else if(!same){
  m.combo=0;m.stats[old].streak=0
  if(event==='steal')log.steals++
  else if(b.kind==='shot'){log.saves++;event='save'}
  else if(b.kind==='pass'){log.intercepts++;event='cut'}
  if(p.id===10)p.shield=true
 }
 if(side===0)m.active=p.slot
 if(b.y>1.34)p.jump=.38
 p.guard=max(p.guard,event==='save'?.66:event==='steal'?.47:.27);p.held=0;p.catching=0
 p.slide=0;p.buffer=null
 b.owner=p.slot;b.last=p.slot;b.kind='held';b.age=0;b.spin=0;b.via=b.bank=false
 m.target=-1;m.lastSide=side;m.intent=0
 emit(m,event,p)
 attach(m,p)
}
function release(m,p,ball){
 const pass=ball.kind==='pass'
 // Past low, straight strikes teach the other side to hold a deep outlet.
 // A change of angle, height or passing play can draw that marker forward.
 if(!p.side&&(m.spec.i>=3||m.difficulty>=.4)){
  const direct=!pass&&!m.combo&&p.charge<.26&&abs(ball.spin)<3&&!ball.rail
  m.direct=direct?min(2,m.direct+1):0
 }
 m.ball=ball;p.held=0;p.charge=0
 p.kick=.34;p.face=Math.atan2(ball.vx,ball.vz);p.lock=.13
 p.burst=0
 if(!pass)m.stats[p.side].shots++
 else {
  const receiver=p.slot^1
  m.target=receiver
  m.players[receiver].catching=.53
  if(!p.side)m.active=receiver
 }
 emit(m,ball.kind,p,{bank:abs(ball.vx)>abs(ball.vz),power:hypot(ball.vx,ball.vz)})
}
function dash(m,p,x,z,tackle=false){
 if(p.cool>0||p.stun||p.lock>0||p.slide>0)return false
 let d=hypot(x,z)
 if(d<.1){x=sin(p.face);z=cos(p.face);d=1}
 const gain=tackle?10.9:11.4
 p.vx=x/d*gain;p.vz=z/d*gain;p.face=Math.atan2(x,z)
 p.cool=(p.id===0&&m.ball.owner===p.slot?.86:p.id===5?1.04:1.68)*(m.rule===4?.59:1)
 if(tackle)p.slide=.36
 else{p.burst=.238;p.guard=.173;m.stats[p.side].dashes++}
 emit(m,tackle?'tackle':'dash',p)
 return true
}
function challenge(m,p){
 const who=m.ball.owner
 const b=who<0?m.ball:m.players[who]
 dash(m,p,b.x-p.x+b.vx*.081,b.z-p.z+b.vz*.081,true)
}
function clearLane(a,b,defenders){
 const x=b.x-a.x,z=b.z-a.z,d=x*x+z*z||1
 return min(...defenders.map(p=>{
  let u=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/d)
  return hypot(p.x-a.x-u*x,p.z-a.z-u*z)
 }))
}
function approach(p,x,z,speed=1){
 const dx=x-p.x,dz=z-p.z,d=max(.66,hypot(dx,dz))
 return [dx/d*speed,dz/d*speed]
}
function plan(m,p){
 const {style,tactic,players:P,ball:b,difficulty:q,t}=m
 const human=!p.side,dirZ=dir(p),team=p.side,friend=P[p.slot^1],side=sideOf(b.owner)
 const danger=sideOf(b.last)!==team
 const opp=P.slice(2-2*team,4-2*team)
 const held=b.owner>=0?P[b.owner]:b
 const pulse=style===7&&sin(2.34*t+m.phase)>.06
 const go=team?style===1||pulse:tactic===2
 const isFirst=p.slot%2===0
 const read=team&&m.direct>=2&&!m.overtime
 const deep=read&&(p.id===3||friend.id!==3&&!isFirst)
 const ability=team?q:.59
 p.thought=.158-.092*ability+.018*(.5+.5*sin(p.slot*7+t*5))
 if(p.stun||p.slide||p.burst)return p.plan
 if(b.owner===p.slot){
  // Opponent offence. A carrier predicts open shooting and passing lanes.
  const nearest=dist(opp[0],p)<dist(opp[1],p)?opp[0]:opp[1]
  const pressure=dist(nearest,p),range=14-p.z
  const choosing=sin(m.seed*3.1+m.reset*1.76+p.id+t*1.24)
  const guard=opp[0].z>opp[1].z?opp[0]:opp[1]
  const goal={x:guard.x>=0?-2.26:2.26,z:14}
  const space=clearLane(p,goal,opp),path=clearLane(p,friend,opp)
  const patient=style===2||style===5||pulse
  const passNow=(deep&&p.z< -3.9||read&&pressure<5.23||pressure<(pulse?5.12:3.58)||friend.z>p.z+1.8&&patient||style===0&&friend.z>p.z+3)
  if(p.held>(read?.146:p.z< -5||q>.42?.24:.38)&&dist(p,friend)>3.27&&passNow&&friend.z>p.z-3.4&&(path>1.02||patient||read||q>.54)&&(m.combo<3.3||deep&&p.z< -3.9)&&range>4.88){
   release(m,p,thread(m,p,0,path<1.6||patient||deep&&p.z< -3.9));return [0,0]
  }
  const threshold=(style===1?8.98:pulse?9.5:style===3?10.01:style===6?9.71:style===4?6.3:6.65)+2.7*q+(read&&!deep?1.37:0)
  if(p.held>(read&&!deep?.51:.71)&&((range<threshold&&(space>.69||pressure<2.34||range<5.2))||p.z>10||p.held>4.3&&range<15)){
   const error=(1.58-q*1.38)*sin(t*8.41+p.id)
   const aim=style===6&&range>6.4&&choosing>-.31?(p.x>0?1.34:-1.34):clamp((goal.x+error)/2.54,-1,1)
   release(m,p,strike(m,p,aim,.37*choosing,.12+.64*ability));return [0,0]
  }
  if(deep&&p.z< -4.5&&p.held<.46)return approach(p,p.x>=0?4.2:-4.2,p.z-.02)
  let wing=nearest.x>p.x?-1:1
  if(pressure<(pulse?4.38:read?3.91:2.68)&&(q>.39||read)&&p.held>.28&&range>5.52&&p.z>-6)dash(m,p,wing,1)
  let x=clamp(p.x+wing*(pressure<4?3.94:1.17)+sin(t*3)*1.45,-5.64,5.64)
  if(range<5.3)x*=.23
  return approach(p,x,13,.95)
 }
 if(side<0){
  // A keeper reading a long-range attack should stay goal-side instead of
  // running up to the ball and exposing both posts on a rebound.
  if(deep&&danger&&b.kind==='shot'&&b.z> -10.7&&b.vz< -1)
   return approach(p,clamp(b.x+b.vx*clamp((-11.9-b.z)/b.vz,0,.72),-2.46,2.46),-11.9)
  // Sample the future flight rather than chasing the ball's tail.
  let lead=clamp(dist(b,p)/16,.035,.39)
  if(b.kind==='shot'&&danger&&abs(b.vz)>4){
   const time=(p.z-b.z)/b.vz
   if(time>0&&time<.6)lead=time
  }
  if((m.target===p.slot||dist(p,b)<dist(friend,b)+1.44||danger)){
   const u=clamp(b.x+b.vx*lead,-8.1,8.1),v=clamp(b.z+b.vz*lead,-13.34,13.34)
   if(danger&&b.kind==='shot'&&dist(b,p)<5.3&&ability>.4&&!p.cool&&abs(p.x-u)>.87)dash(m,p,u-p.x,v-p.z,true)
   return approach(p,u,v)
  }
 }
 if(side===team||side<0&&!danger){
  if(deep)return approach(p,clamp(b.x*.35,-3,3),-max(7.6,11.28-.26*b.z))
  const bridge=(human?tactic===1:style===4)
  const inside=human?tactic===2:style===2||pulse
  if(bridge&&(human||!isFirst))return approach(p,b.x*.41,-dirZ*max(5.67,9.92-.28*dirZ*b.z))
  const cross=(human?tactic===3:style===5||style===7&&!pulse)
  const lane=cross?sin(t*1.28)*5.13:(held.x>0?-1:1)*(inside?2.55:4.94)
  let goalZ=clamp(held.z*dirZ+(inside?6.62:4.18),-7.09,10.78)
  const target=goalZ>7?lane*.7:lane
  return approach(p,target,dirZ*goalZ,.936)
 }
 const d=dist(held,p),urgent=-dirZ*held.z>8.45
 const near=dist(friend,held)
 const guard=human?tactic===1:style===0||style===4
 const chase=go&&d<5.6||d<near-(guard&&!isFirst?2.7:0)||friend.stun||friend.z*dirZ>held.z*dirZ+2.2&&urgent&&near>d
 if(deep&&d>2.32&&held.z> -9.68&&friend.z<held.z+6.58)
  return approach(p,clamp(-held.x*.07,-1.48,1.48),-11.83)
 if(chase||d<2.32){
  if(d<1.69+ability*1.27&&!held.guard&&!p.cool&&(team||tactic===2||d<1.85))challenge(m,p)
  return approach(p,clamp(held.x+.184*held.vx,-8.4,8.4),held.z+.125*held.vz-dirZ*.36)
 }
 const mark=team&&(q>.55||style===7)&&style!==4&&style!==0&&opp.some(a=>a!==held&&a.z>held.z+1.6)&&held.z<4
 if(mark){const other=opp[held.slot%2^1];return approach(p,other.x*.79,other.z+1.26)}
 // Goal-side covering runner bends in toward the more dangerous post.
 const depth=clamp(-dirZ*held.z*.34+(guard?11.47:10.33),8.44,12.32)
 return approach(p,clamp(held.x*.243+sin(t*1.7+p.id)*.44,-2.43,2.43),-dirZ*depth)
}
function control(m,p,u){
 if(p.stun||p.slide)return [0,0]
 const b=m.ball,own=b.owner===p.slot
 if(own&&p.buffer&&p.held>=.094){u={...u,...p.buffer,pass:true};p.buffer=null}
 if(u.pass){
  if(own&&p.held<.094){p.buffer={lead:u.lead,chip:u.chip};return [u.x||0,u.z||0]}
  if(own){release(m,p,thread(m,p,u.lead||0,u.chip));return [0,0]}
  else {m.active^=1;m.players[m.active].thought=0;m.target=-1;emit(m,'switch',p);return [0,0]}
 }
 if(u.dash)dash(m,p,u.x||0,u.z||0)
 if(!own&&u.tackle)challenge(m,p)
 if(own){
  p.charge=u.hold?clamp(p.charge+dt*(p.id===7?2.39:1.77)):p.charge
  if(u.shoot){
   const aim=u.aim??(abs(u.x)>.3?u.x*.91:(p.x>=0?-.78:.78))
   release(m,p,strike(m,p,aim,u.curl||0,p.charge));return [0,0]
  }
  if(!u.hold)p.charge=0
 }else p.charge=0
 const x=u.x||0,z=u.z||0
 if(!own&&m.target===p.slot&&p.catching>.01&&hypot(x,z)<.15)return plan(m,p)
 return [x,z]
}
function move(m,p,[x,z]){
 const q=p.side?.559+.178*m.difficulty:.724
 const d=max(1,hypot(x,z))
 const speed=q*roster[p.id][3]*(p.boost>0?1.25:1)*(p.slot===m.ball.owner?.86:1)*(p.charge?.64:1)
 const free=!(p.stun||p.burst||p.slide)
 let k=free?dt*(m.arena===3?5.59:11.8):p.stun?dt*4.87:p.slide?dt*3.09:.008
 p.vx=lerp(p.vx,free?x/d*speed:0,k);p.vz=lerp(p.vz,free?z/d*speed:0,k)
 p.x=clamp(p.x+p.vx*dt,-8.38,8.38);p.z=clamp(p.z+p.vz*dt,-13.2,13.2)
 let v=hypot(p.vx,p.vz)
 if(v>.52&&!p.lock){
  const delta=differ(Math.atan2(p.vx,p.vz),p.face)
  p.face+=clamp(delta,-dt*13,dt*13);p.twist=lerp(p.twist,clamp(delta,-1,1),dt*9)
 }else p.twist*=.91
 p.walk+=dt*v*2.78
 p.lift=.49*sin(PI*p.jump/.38)
 for(let pad of m.pads)if(!pad.cool&&dist(p,pad)<.93){
  pad.cool=5.5;p.boost=1.96;p.guard=m.arena===4?.73:.18;p.cool=0
  m.stats[p.side].pads++;emit(m,'pad',p)
 }
}
function contest(m){
 let b=m.ball
 for(let k=0;k<4;k++){
  let p=m.players[k]
  for(let h=k+1;h<4;h++){
   let q=m.players[h],d=dist(p,q)
   if(d>1.66)continue
   const a=p.slot===b.owner?p:q.slot===b.owner?q:null
   if(a&&p.side!==q.side){
    const defender=a===p?q:p
    const tackle=defender.slide>0
    const reach=tackle?(defender.id===3?1.65:1.42):.92
    if(!a.guard&&!defender.stun&&!defender.kick&&!defender.burst&&d<reach&&(tackle||a.held>.35&&dist(defender,b)<.846)){
     if(a.shield){a.shield=false;a.guard=.4;defender.stun=.34;emit(m,'block',a)}
     else {
      a.stun=tackle?.48:.29;a.charge=0;a.burst=0;a.vx=defender.vx*.28;a.vz=defender.vz*.28
      catchBall(m,defender,'steal')
     }
    }
   }
   if(d<.98&&d>.0001){
    const v=(.98-d)*.5/d,dx=(p.x-q.x)*v,dz=(p.z-q.z)*v
    p.x+=dx;p.z+=dz;q.x-=dx;q.z-=dz
   }
  }
 }
 for(let p of m.players){
  p.x=clamp(p.x,-8.38,8.38);p.z=clamp(p.z,-13.24,13.24)
 }
 if(b.owner>=0)return
 let next=null,best=1e4
 for(let p of m.players){
  if(p.stun||p.slot===b.last&&b.age<.276||b.kind==='shot'&&p.side===sideOf(b.last)&&b.age<.64)continue
  const d=dist(b,p),receiver=m.target===p.slot
  const keeper=b.kind==='shot'&&-dir(p)*p.z>9.18
  const reach=(p.id===3?1.24:1.04)+(p.slide?.56:0)+(receiver?.34:0)+(keeper?.37+.28*(p.side?m.difficulty:.55):0)
  const h=(p.id===6?2.87:receiver?2.58:keeper?2.31:1.72)+(p.slide?.48:0)
  if(d>reach||b.y>h||d>best)continue
  best=d;next=p
 }
 if(next)catchBall(m,next)
}
export function goal(m,side){
 const b=m.ball,log=m.stats[side]
 const fromPlayer=sideOf(b.last)===side
 const high=b.y>1.55,late=!m.overtime&&m.remaining<=20,paired=m.combo>0&&fromPlayer
 const plus=fromPlayer&&!m.overtime&&(m.rule===1&&b.bank||m.rule===2&&paired||m.rule===3&&b.via||m.rule===5&&high||(m.rule===6||m.arena===7)&&late)
 const corner=high&&abs(b.x)>1.87
 const points=plus?2:1
 m.scorer=side;m.score[side]+=points;log.goals++
 // An early-league counter that scores resets their opening shape at kick-off.
 if(side&&m.difficulty<.4)m.direct=0
 if(fromPlayer&&corner)log.corner++
 if(fromPlayer&&b.bank)log.bank++
 if(fromPlayer&&b.via)log.well++
 if(paired)log.links++
 if(fromPlayer&&late&&m.remaining<=5)log.late++
 const play={slot:b.last,side,points,own:!fromPlayer,corner:fromPlayer&&corner,paired,well:fromPlayer&&b.via,bank:fromPlayer&&b.bank,time:m.t,x:b.x,y:b.y,z:b.z}
 m.goals.push(play)
 emit(m,'goal',b,play)
}
export function advance(m,u={}){
 if(m.ended||m.scorer>=0)return
 m.tick++;m.t+=dt;m.combo=max(0,m.combo-dt)
 if(!m.overtime)m.remaining=max(0,m.remaining-dt)
 wells(m,m.t,m.wells)
 for(let p of m.pads)p.cool=max(0,p.cool-dt)
 for(let p of m.players){
  for(let k of ['stun','lock','kick','cool','guard','burst','slide','thought','jump','boost','catching'])p[k]=max(0,p[k]-dt)
  if(m.ball.owner===p.slot)p.held+=dt
 }
 const selected=m.active
 for(let p of m.players){
  if(p.slot===selected)p.plan=control(m,p,u)
  else if(!p.thought)p.plan=plan(m,p)
  move(m,p,p.plan)
 }
 let b=m.ball
 if(b.owner>=0)attach(m,m.players[b.owner])
 else{
  fly(m,b,dt,m.t,m.wells)
  if(b.impact)emit(m,b.impact,b)
  if(b.goal>=0){goal(m,b.goal);return}
 }
 contest(m)
 if(m.spec.drill!=null&&(passed(m)||m.remaining<=0)){m.ended=true;return}
 if(!m.overtime&&m.remaining<=0){
  if(b.owner<0&&b.kind==='shot'&&b.age<1.85){m.grace=true;return}
  if(m.score[0]===m.score[1]){m.overtime=true;emit(m,'overtime',b)}
  else m.ended=true
 }
}
export function afterGoal(m){
 if(m.spec.drill!=null&&(passed(m)||m.remaining<=0))m.ended=true
 else if(m.overtime||m.remaining<=0&&m.score[0]!==m.score[1])m.ended=true
 else {
  if(m.remaining<=0){m.overtime=true;emit(m,'overtime',m.ball)}
  kickoff(m,m.scorer^1)
 }
}
// A replay has no live controls, callbacks or rules. Every sample is from the match.
export function snapshot(m){
 return {players:m.players.map(p=>({...p})),ball:{...m.ball},arena:m.arena,t:m.t,wells:m.wells.map(w=>({...w})),pads:m.pads.map(p=>({...p})),active:m.active,target:m.target,scorer:m.scorer}
}
