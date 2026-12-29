import {clamp, wrap, gates, landmarks, place} from './island.js'
import {sunRoad, cableRoad, tourRoad, tourStops, tourOrder, places, destinations, guide, navigate, poseAt, trackRoute, views, radius, found, trailRoads} from './roads.js'
import {trails} from './trails.js'

import {readLog,earn,runTick,roam,unlockPaint,recoverRun} from './voyage.js'

export const CABLE_TIME = 25
export const goldTime = 17.5, silverTime = 20.5
export const medal = time=>time<=goldTime?'Gold':time<=silverTime?'Silver':'Bronze'
export const cableGates = [82,167,249,cableRoad.length].map((s,i) => ({
  s, pose:poseAt(cableRoad,s), finish:i===3
}))
// One source for the briefing, live feedback and final receipt.
export const awards = [
  {Gate:500,Centre:750,Pace:800,Clean:200},
  {Gate:800,Centre:900,Pace:450,Slide:1220,Clean:200},
  {Beacon:1500,Centre:1400,Stop:600,Clean:200}
]
export const pointsMax = awards.map(row=>Object.values(row).reduce((sum,n)=>sum+n,0))
export const maxScore = pointsMax.reduce((n,v)=>n+v,0)
export const slideDistance = 42
export const slideTarget = 11 * Math.PI/180

// This is a driver's local log. Transient controls, the live race, replay,
// DOM canvases and leaderboard messages do not belong in it.
export const passportKey='sundial-gt.isola.v1'
export const photoLimit=36000
export const canPaint=(g,book,id)=>id==='orange'||id==='azure'&&g.stamps===255||
  id==='sunset'&&g.secret||id==='verde'&&book.cableBest>0||id==='lagoon'&&g.hollows===3||id==='aurora'&&!!g.log?.aurora

export function readPassport(raw){
  let saved={}
  try{
    const data=typeof raw==='string'&&raw.length<=524288&&JSON.parse(raw)
    if(data?.version===1)saved=data
  }catch{}
  const bitField=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0
  const settings=saved.settings||{}
  const choice=(key,values)=>values.includes(settings[key])?settings[key]:values[0]
  const cable=saved.cableBest,splits=saved.bestSplits
  const book={
    version:1,log:readLog(saved.log),stamps:128|bitField(saved.stamps,255),secret:saved.secret===true,
    hollows:bitField(saved.hollows,3),paint:'orange',
    jumpBest:Number.isFinite(saved.jumpBest)&&saved.jumpBest>0&&saved.jumpBest<1000?saved.jumpBest:0,
    sunBest:bitField(saved.sunBest,maxScore),cableBest:0,bestSplits:[],
    tourComplete:saved.tourComplete===true&&saved.stamps===255,
    settings:{sound:settings.sound!==false,vibration:choice('vibration',['road','off','crashes','strong']),
      sensitivity:choice('sensitivity',['23','15','34']),graphics:choice('graphics',['auto','lite','high']),
      buttons:choice('buttons',['auto','xbox','ps'])},
    cards:[],photos:[]
  }
  if(Number.isFinite(cable)&&cable>0&&cable<CABLE_TIME&&Array.isArray(splits)&&
    splits.length===cableGates.length&&splits.at(-1)===cable&&
    splits.every((t,i)=>Number.isFinite(t)&&t>(i?splits[i-1]:0))){
    book.cableBest=cable
    book.bestSplits=splits
  }
  if(canPaint(book,book,saved.paint))book.paint=saved.paint
  if(Array.isArray(saved.cards))for(let i=0;i<=destinations.length;i++){
    const image=saved.cards[i]
    if((i===31?!!book.log.records.hour:found(book,i))&&typeof image==='string'&&image.length<=photoLimit&&
      /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(image))book.cards[i]=image
  }
  // drive.js checks positions, route bounds and the order of tour stops.
  book.drive=saved.drive||null
  return book
}

export function writePassport(book,album=true){
  const {version,stamps,secret,hollows,paint,jumpBest,sunBest,cableBest,bestSplits,tourComplete,settings,drive,cards}=book
  // Limit gallery bytes without ever discarding discovered locations,
  // personal records or a parked drive when space on the portal runs out.
  const photos=album?cards.slice():[]
  const log={...book.log,ghosts:album?{...book.log?.ghosts}:{}}
  const encode=()=>JSON.stringify({version,stamps,secret,hollows,paint,jumpBest,sunBest,cableBest,bestSplits,
    tourComplete,settings,drive,cards:photos,log})
  let raw=encode()
  for(const key of Object.keys(log.ghosts)){
    if(raw.length<=524288)break
    delete log.ghosts[key];raw=encode()
  }
  for(let i=photos.length-1;i>=0&&raw.length>524288;i--)if(photos[i]&&i!==31){photos[i]=null;raw=encode()}
  return raw
}

// Commit on the finishing tick. The driver may leave during the celebration
// before the results panel or the optional score dialog appears.
export function recordDrive(book,g){
  book.log=g.log
  const reward=g.rally&&g.phase===3?1:g.outcome==='won'?2:g.outcome==='tour'?4:0
  if(reward&&!(g.log.wages&reward)){
    g.log.wages|=reward
    earn(g,reward===4?350:200)
  }
  if(g.rally&&g.phase===3)book.sunBest=Math.max(book.sunBest,g.score)
  if(g.outcome==='tour')book.tourComplete=true
  if(g.outcome==='won'&&!g.race.recorded){
    const r=g.race
    r.recorded=true
    r.first=!book.cableBest
    r.record=r.first||r.time<book.cableBest
    if(r.record){
      book.cableBest=r.time
      book.bestSplits=r.splits.slice()
    }
    if(r.first)unlockPaint(g,'verde')
  }
  book.stamps=g.stamps
  book.secret=g.secret
  book.hollows=g.hollows
  book.jumpBest=g.jumpBest
  book.paint=g.paint
}

export function say(g,message,duration=2) {
  g.message=message
  g.hold=duration
}

export function setActivity(g,activity) {
  g.activity=activity
  g.run=null
  g.sky=false
  g.rally=activity==='sun'
  g.race=activity==='cable' ? {stage:'ready',count:2,time:0,next:0,splits:[],missed:false} : null
  g.nav=g.race ? guide(cableRoad) : g.rally ? guide(sunRoad) :
    activity==='tour' ? guide(tourRoad, tourOrder[0], true) : null
  g.outcome=null
  g.newView=-1
  g.lastStamp=-1
  g.finalHold=0
}

export function enterFreeDrive(g) {
  setActivity(g,'free')
  g.finale=0
  g.phase=0
  g.score=0
  g.clean=true
  g.slide=0
  g.shots=[]
  g.highlight=[]
  g.history=[]
  g.ready=false
  g.awardTimer=0
  g.flash=0
  g.bright=0
  g.hold=0
}

export function gateInfo(g) {
  const [x,z,a,name]=gates[Math.min(g.phase,2)], dx=x-g.x, dz=z-g.z
  return {x,z,a,name,d:Math.hypot(dx,dz),err:Math.abs(Math.cos(a)*dx-Math.sin(a)*dz),
    ahead:dx*Math.sin(a)+dz*Math.cos(a),bearing:wrap(Math.atan2(dx,dz)-g.a)}
}

function award(g,components) {
  const q=gateInfo(g)
  components.push(['Clean',g.clean?awards[g.phase].Clean:0])
  const points=components.reduce((sum,[,n])=>sum+n,0)
  g.score+=points
  g.shots.push({name:q.name,points,components,speed:Math.round(g.speed*3.6),
    slip:Math.round(g.slide*180/Math.PI),clean:g.clean,offset:+(g.phase===2?q.d:q.err).toFixed(1),time:g.t})
  if(g.phase===1) g.highlight=g.history.slice(-72)
  g.awardTimer=2.4
  g.phase++
  g.flash=.37
  g.clean=true
  g.events.push(['snap',.7])
  g.hold=0
}

// Caps are shown before the gate. The itemised values are the actual integer
// awards, so the on-road tally, receipt and portal result always agree.
export function light(g) {
  if(!g.rally || g.phase!==2 || !g.ready || g.finale) return false
  const d=gateInfo(g).d
  if(d>=11 || g.speed>=3.6) return false
  const caps=awards[2]
  award(g,[['Beacon',caps.Beacon],['Centre',Math.round(caps.Centre*clamp(1-d/11))],['Stop',Math.round(caps.Stop*clamp(1-g.speed/4))]])
  g.finale=.001
  return true
}

function sunRun(g) {
  const q=gateInfo(g)
  if(g.phase===2) {
    g.ready=q.d<11&&g.speed<3.6
    return
  }
  const first=g.phase===0
  if(!first && q.d<slideDistance && g.u>3 && g.contact<=0) {
    g.slide=Math.max(g.slide,g.drift*clamp(g.speed/12))
  }
  // Crossing from the wrong direction or creeping backwards is not a pass.
  if(q.d>=10.5 || Math.abs(q.ahead)>=1.4 || g.vx*Math.sin(q.a)+g.vz*Math.cos(q.a)<=.3) return
  const centre=clamp(1-Math.max(0,q.err-.6)/5.4), pace=clamp(g.speed/23)
  const caps=awards[g.phase]
  const stats=[['Gate',caps.Gate],['Centre',Math.round(centre*caps.Centre)],['Pace',Math.round(pace*caps.Pace)]]
  if(!first) stats.push(['Slide',Math.round(caps.Slide*clamp(g.slide/slideTarget))])
  award(g,stats)
  g.slide=0
}

// The clock and the visible gondola share the same fixed simulation time.
// Launch waits for a deliberate first throttle press. Pausing stops both.
export function waitForCable(g,input,h) {
  const race=g.race
  if(!race || race.stage==='racing') return false
  if(race.stage==='ready') {
    if(input.gas<.1) return true
    race.stage='count'
    g.events.push(['snap',.45])
  }
  const n=Math.ceil(race.count)
  race.count=race.count<=h+1e-9?0:race.count-h
  if(Math.ceil(race.count)!==n) g.events.push(['snap',race.count?.5:.92])
  if(!race.count) race.stage='racing'
  return true
}

export function cablePosition(g) {
  return g.race ? .27+.73*clamp(g.race.time/CABLE_TIME) : 0
}

function cableRun(g,h) {
  const r=g.race, gate=cableGates[r.next], [x,z,a]=gate.pose
  r.time+=h
  if(r.time>=CABLE_TIME-1e-7){
    r.time=CABLE_TIME
    g.outcome='lost'
    return
  }
  const dx=g.x-x, dz=g.z-z, along=dx*Math.sin(a)+dz*Math.cos(a)
  const side=Math.abs(dx*Math.cos(a)-dz*Math.sin(a))
  r.missed=along>4 || (Math.abs(along)<4 && side>12)
  if(Math.abs(along)<1.4 && side<=9.5 && g.vx*Math.sin(a)+g.vz*Math.cos(a)>.3) {
    r.splits.push(r.time)
    r.next++
    g.events.push(['snap',.77])
    g.flash=.23
    g.awardTimer=1.25
    if(gate.finish) {
      g.outcome='won'
      g.events.push(['boom',.67])
      return
    }
  }
}

function collect(g,i) {
  earn(g,i>=8?125:65)
  g.newView=g.lastStamp=i
  if(i>=9) {
    g.hollows|=1<<(i-9)
    const both=g.hollows===(1<<trails.length)-1
    if(both)unlockPaint(g,'lagoon')
    say(g,both?'2/2 finds  ·  Lagoon paint unlocked':'New postcard  ·  1/2 trail finds',3.4)
  } else if(i===8) {
    g.secret=true
    say(g,'Copper Point  ·  Sunset paint unlocked',4)
    unlockPaint(g,'sunset')
  } else {
    g.stamps|=1<<i
    say(g,landmarks[i][2]+'  ·  '+views(g.stamps)+'/8 views',2.4)
    if(g.stamps===255) {
      unlockPaint(g,'azure')
      say(g,'8/8 views  ·  Azure paint unlocked',4)
    }
  }
  if(i===8 || i>=9&&g.hollows===3 || i<8&&g.stamps===255) {
    g.bright=4
    g.events.push(['boom',.6])
  }
  g.events.push(['snap',.68])
  g.flash=.22
}

function explore(g,i,d) {
  if(d<36 && !(g.stamps&(1<<i))) collect(g,i)
  if(!g.air)for(let j=8;j<places.length;j++){
    const [x,z]=places[j]
    if(!found(g,j)&&(g.x-x)**2+(g.z-z)**2<radius(j)**2)collect(g,j)
  }
  const nav=g.nav
  if(!nav) return
  if(nav.offroad!=null){
    const id=nav.offroad
    if(nav.route.length-nav.s<8&&nav.d<9){
      g.nav=null
      say(g,trails[id].name+'  ·  '+trails[id].end,2.3)
      g.events.push(['snap',.6])
    }
    return
  }
  if(nav.key||nav.fixed)return
  const target=destinations[nav.goal]
  const left=Math.hypot(g.x-target[0],g.z-target[1])
  if(nav.tour) {
    // A tour follows the roads between stamps. Merely being near the final
    // terrace at launch cannot finish it, nor can an earlier pass at a fork.
    if(left<34 && nav.s>tourStops[nav.stop]-44) {
      nav.stop++
      if(nav.stop===tourOrder.length) {
        g.outcome='tour'
        g.events.push(['boom',.8])
        return
      }
      if(g.newView<0) say(g,target[2]+'  ·  Tour '+nav.stop+'/8',1.65)
      nav.goal=tourOrder[nav.stop]
    }
  } else if(left<radius(nav.goal)&&!g.air) {
    g.nav=null
    if(g.newView<0) say(g,'Arrived  ·  '+target[2])
  } else if(nav.d>16 && g.t>=nav.reroute) {
    navigate(g,nav.goal)
    if(g.nav) g.nav.reroute=g.t+1.3
  }
}

export function checkEvents(g,h) {
  const [i,d]=place(g.x,g.z)
  g.place=i
  // The speed zone awards distance per physics tick, not per map update.
  if(g.nav && (g.record%4===0 || g.nav.tour || g.race || g.run?.id==='skyline')) trackRoute(g,g.nav)
  if(g.run)runTick(g,h)
  else if(g.rally) sunRun(g)
  else if(g.race) cableRun(g,h)
  else {explore(g,i,d);roam(g,h)}
}

export function recoverPose(g) {
  if(g.run)return recoverRun(g)
  if(g.race) {
    const s=g.race.next?cableGates[g.race.next-1].s+3:0
    g.nav.i=0
    while(g.nav.i<cableRoad.s.length-2 && cableRoad.s[g.nav.i]<s) g.nav.i++
    return poseAt(cableRoad,s)
  }
  if(g.rally) {
    g.clean=false
    g.slide=0
    const start=[0,83,208][g.phase], end=[25,145,316][g.phase]
    return poseAt(sunRoad,clamp(g.nav.s,start,end))
  }
  if(g.nav?.offroad!=null&&!g.onSpur) {
    const {route,s,offroad,approach}=g.nav
    const crest=g.air?.trail===offroad?g.air.crest:trailRoads[offroad].crests.find(k=>Math.abs(s-approach-k)<18)
    // Give the driver enough run-up if they recover on a lip or mid-jump.
    return poseAt(route,crest==null?s:Math.max(0,approach+crest-42))
  }
  if(g.nav?.tour) {
    const {stop,s}=g.nav
    return poseAt(tourRoad,clamp(s,stop?tourStops[stop-1]:0,tourStops[stop]-12))
  }
  return null
}
