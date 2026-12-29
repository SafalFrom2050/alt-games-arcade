import {clamp,mix,wrap,paths,nearest,skyway,crossing} from './island.js'
import {regions,ways,regionAt} from './archipelago.js'
import {meetRival,nearbyRival,duelEvent,rivalProgress} from './rolling.js'
import {ribbon,poseAt,at,project,guide,trackRoute,directions,destinations,found,metres} from './roads.js'

// The same IDs are used in maps, radio bulletins, the log and the road.
export const fleet=[
 {name:'Aurelia GT',class:'Sport coupe',price:0,drive:1,grip:1,dirt:1,vmax:44,note:'Balanced on every road.'},
 {name:'Rondine 64',class:'Classic roadster',price:280,drive:.95,grip:1.07,dirt:.94,vmax:41,note:'Short, nimble and precise in town.'},
 {name:'Lupo R',class:'Rally hatch',price:620,drive:1.12,grip:1.02,dirt:1.23,vmax:48,note:'Short gearing and strong bite on gravel.'},
 {name:'Torre 4×4',class:'Trail truck',price:540,drive:1.06,grip:.98,dirt:1.42,vmax:42,note:'High clearance, steady on mud and loose rock.'},
 {name:'Vela S',class:'Supercar',price:1370,drive:1.29,grip:1.15,dirt:.85,vmax:63,note:'A long-legged sprint car built for the salt lake.'},
 {name:'Postale 13',class:'Mail van',price:0,drive:1.09,grip:1.07,dirt:1.13,vmax:51,note:'Mara’s van, restored down to the brass clock.'}
]
export const clubs=[
 {name:'Harbour Post',host:'Nico',color:'#ffcb55',blurb:'A ferry captain once waited for my letters. I’m still returning the favour.',
  master:'The captain saved a pair of Mail wings for you.',home:'Two sets of tyre tracks on the water. I owe the captain an apology.'},
 {name:'Ridge Crew',host:'Alba',color:'#67ffda',blurb:'Find a clean line through the hills. I’ll watch your landing from the basket.',
  master:'I saw your line from the basket. Try our Ridge kit.',home:'The blue balloon finally has company up here.'},
 {name:'Night Shift',host:'Teo',color:'#ff90bd',blurb:'The pier fills up after dark. Look for the cars with their lights on.',
  master:'The midnight lane is yours. We set aside a fresh set of wheels.',home:'That van still has our first race number under the paint.'}
]
export const salvage=[
 {car:1,near:11,p:[255,1353],clue:'Leave Ember Quay on the ash track. Look inside the tight bend below the crater.'},
 {car:3,near:24,p:[-1348,180],clue:'From Sunken Court take the dirt road southwest. Turn left at the first fork and look for the tarp.'},
 {car:2,near:30,p:[199,-1232],clue:'Leave Kite Mesa towards the lake. Check the inside of the first bend.'}
]
export const clubNames=['Mail wings','Ridge kit','Neon rims']
export const garagePrice=350
export const garageSites=regions.map((r,i)=>({region:i,home:r.home,point:destinations[r.home],name:['Sun Terrace','Cinder Lodge','Neon Square','Rain House','Mirage Motors'][i]}))
export const forecasts=['auto','clear','rain','fog','storm']
export const hours=['Day','Sunset','Night','Dawn']
export const hourValues=[13,18.3,23,6.2]
export const speedKmh=g=>Math.round(g.speed*3.6)
export function clockText(hour){
 const m=Math.floor(hour*60)%1440
 return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export function updateClimate(g,h=0){
 const log=g.log
 const free=g.activity==='free'||g.activity==='tour'
 if(free&&log.flow)log.hour=(log.hour+h/36)%24
 const hour=g.run?.event.hour??(free?log.hour:14)
 const climate=g.climate??={}
 const night=1-smoothRange(4.4,7.1,hour)+smoothRange(17.9,20.2,hour)
 const sunset=Math.max(1-Math.abs(hour-18.3)/1.94,1-Math.abs(hour-6.25)/1.68,0)
 let weather=g.run?.event.weather??(free?log.weather:'clear'),strength=1
 if(weather==='auto'){
  const u=g.t/166
  weather=['clear','rain','clear','fog','clear','storm','clear'][Math.floor(u)%7]
  strength=clamp(Math.min(u%1,1-u%1)*9)
 }
 const storm=weather==='storm'
 const rain=(storm?1:weather==='rain'?.75:0)*strength
 const fog=(weather==='fog'?1:storm?.71:rain*.43)*strength
 const flash=(g.t+3.42)%12.4
 const lightning=storm&&log.flashes?Math.max(0,1-9*Math.abs(flash-.15),.66-7*Math.abs(flash-.38))*strength:0
 Object.assign(climate,{hour,weather,night,sunset,rain,fog,lightning})
}
function smoothRange(a,b,t){
 const v=clamp((t-a)/(b-a))
 return v*v*(3-2*v)
}

// Timed events use a fixed forecast and a consistent start line. Roads are
// shared with free drive, with occasional reversals and linked stages.
const tracks=new Map()
export function road(id){
 if(!tracks.has(id))tracks.set(id,ribbon(ways[id].p))
 return tracks.get(id)
}
function join(...legs){
 const p=[]
 for(const leg of legs){
  const q=typeof leg==='string'?road(leg).p:leg.p
  p.push(...q)
 }
 return ribbon(p)
}
function section(path,a,b){
 const i=project(path,...a),j=project(path,...b)
 const reverse=i.s>j.s
 const line=path.p.slice((reverse?j:i).i+1,(reverse?i:j).i+1)
 return ribbon([a,...(reverse?line.reverse():line),b])
}
const coast=ribbon(paths[0].p)
const back=id=>ribbon(road(id).p.slice().reverse())
const from=(i,j)=>directions(destinations[i],destinations[j])
const highway=(a,b)=>directions(ways[a].way.at(-1),ways[b].way[0])
// Each crossing is made once. The loop ends on the same island as the start.
function endurance(){
 return join('north',highway('north','cloud'),'cloud',
  directions(ways.cloud.way.at(-1),ways.west.way.at(-1)),back('west'),
  directions(ways.west.way[0],ways.east.way[0]),'east',highway('east','breeze'),'breeze',
  directions(ways.breeze.way.at(-1),ways.south.way.at(-1)),back('south'),
  directions(ways.south.way[0],ways.north.way[0]))
}
function make(id,name,club,area,mode,track,limit,pay,task,brief,extra={}){
 return {id,name,club,area,mode,track,limit,pay,task,brief,...extra}
}
export const calendar=[
 make('ferry','Last Ferry',0,0,'Sprint',section(coast,[320,153],[-354,143]),63,200,
  'Beat the last sailing','Nico left a seat for you. Follow the coast from the lighthouse to Westhaven before the ship pulls away.',{hour:18,radio:2}),
 make('hunter','Sky Hunter',1,0,'Intercept',section(ribbon(paths[1].p),[316,-107],[-305,-193]),59,220,
  'Catch 3 balloon drops','Alba is crossing the valley. Drive through three amber circles before the balloon lands. Aim for the centre of each box. Two bullseyes plus a fast time earn Gold.'),
 make('market','Market Dash',0,0,'Getaway',from(2,0),28,215,
  'Beat the pursuit car','The market is closing. Cross the mills and slip past the barricades. A crash costs two seconds.',{hour:17.5}),
 make('courier','Glass Delivery',0,0,'Delivery',from(4,3),0,185,
  'Park with the glass intact','Ease the parcel up the pass. Two knocks break the lens. Stop in the gold circle at Sky Chapel. No timer.',{hour:7.1}),
 make('downhill','Downhill Madness',1,1,'No brakes',road('descent'),113,300,
  'Descend without brakes','The brake line snapped. Lift early and tap Slide on the straights to slow down for the hairpins.',{hour:17.2}),
 make('ashfall','Ashfall',1,1,'Escape',road('ash'),81,280,
  'Outrun the eruption','The caldera is waking up. Stay ahead of the falling ash and race past the coast markers to Ember Quay.',{hour:19.1}),
 make('summit','Summit Express',1,1,'Hill climb',road('spire'),43,225,
  'Beat the mountain train','The first train of the morning is climbing to the crater. Chase it past the observatory, through the tunnel and up to the rim.',{hour:6.7}),
 make('express','Midnight Express',2,2,'Train race',road('metro'),87,260,
  'Beat the elevated train','Race the last train around the port. It keeps rolling through bends. Watch its lights above the road.',{hour:23,radio:4}),
 make('drift','Neon Drift',2,2,'Drift',road('bay'),0,310,
  'Bank 180 drift points','At 80 km/h, steer and hold Slide for a beat. Hold a drift for a bigger chain. Straighten up to bank it before the next hit.',{hour:22.2,target:180}),
 make('rival','Head to Head',2,2,'Duel',road('arcade'),45,190,
  'Beat the pink coupe','Race Teo past the back of Star Pier. Follow the mint gates. No contact between rivals.',{hour:20.3}),
 make('skyline','High Wire',2,2,'Speed zone',road('skyline'),0,230,
  'Bank 285 m at 68 km/h or faster','Stay inside the neon stripes. A scrape pauses the count until you pull clear. Only new ground counts. Fastest time breaks a tie.',{hour:22.8,target:285,pace:68,silver:420,gold:515}),
 make('storm','Storm Chaser',1,3,'Flood escape',road('flood'),104,280,
  'Stay ahead of the flood','Beat the surge to Rain House. Three streams spill onto the track as the storm builds. Stay on the gas through the water.',{weather:'storm',hour:15,radio:3}),
 make('ghost','Ghost Driver',2,3,'Pursuit',road('grove'),0,235,
  'Follow the ghost','Catch the pale blue tail lights in the mist. Get within 35 m for a total of 8 seconds. Stay behind them for 20 seconds for Gold. They wait at the end.',{hour:0,weather:'fog',target:8}),
 make('quarry','Quarry King',1,4,'Air & style',road('quarry'),0,220,
  'Bank 45 stunt points','Hold Gas for three jumps. A clean landing banks one point per metre. The bends pay extra for slides.',{target:45}),
 make('velocity','Salt Sprint',2,4,'Speed trap',road('strip'),0,190,
  'Average 95 km/h','Cross three speed traps. Accelerate early and keep your line all the way through the last gate.',{target:95}),
 make('parcel','Air Mail',0,4,'Delivery',road('dunes'),98,235,
  'Deliver to the south coast','Take the dune road past the turbines. Stop inside the final ring. Two knocks tear the mailbag.',{hour:6.4,weather:'rain'}),
 make('endurance','Island Endurance',0,0,'Five islands',endurance(),560,900,
  'Complete the five-island loop','North to the volcano, west through the forest, then under the sea to the city and back via Saltwind. Every gate counts.',{hour:16.9}),
 make('hour','The Thirteenth Hour',0,0,'Lost route',skyway,0,650,
  'Follow Mara’s tail lights','Wait under the dial until sunset. Follow the brass rings. Clean centres earn 10 cr each. Take the jumps at your own pace.',{hour:18.75,radio:6})
]
export const eventById=id=>calendar.find(e=>e.id===id)
export const tale=[
 [3,'The bell','At dusk I counted thirteen bells. The last rang out at sea.','Sky Chapel · visit the bell tower'],
 [9,'The witness','Alba saw my tail lights west of the quarry from her blue balloon.','Suncrest Ridge · right at the teal flags'],
 [10,'The glass','This blue glass fits the empty notch in the copper dial.','Cinder Gorge · left between the jumps']
]
export const clues=g=>tale.reduce((n,[i])=>n+Number(found(g,i)),0)
export const hourReady=g=>clues(g)===3&&g.secret
export const atSunset=g=>g.climate.hour>=17.78&&g.climate.hour<19.52
export const signals=[[-116,-1414.9],[37,-1409.1],[184,-1414.9]]
export function signalOpen(g){
 const h=g.climate.hour
 return g.activity==='free'&&!g.log.aurora&&(h>=22||h<2)&&Math.abs(g.z+1412)<145&&Math.abs(g.x-34)<374
}
// Enter from either end of the lake. This stays part of the drive, so
// missing a light, going away or ignoring it never interrupts navigation.
function tuneSignal(g){
 if(!signalOpen(g)){
  g.signal=null
  return false
 }
 const a=g.signal??={seen:0,count:0,until:0,from:g.t}
 if(a.count&&g.t>a.until){
  a.seen=a.count=0
  note(g,'Signal faded  ·  try the lights again',2)
 }
 for(let i=0;i<signals.length;i++){
  if(a.seen&1<<i||Math.hypot(...offset(g,signals[i]))>4.5||g.air)continue
  if(!a.count)a.until=g.t+30
  a.seen|=1<<i
  a.count++
  g.events.push(['snap',.88])
  if(a.count===signals.length){
   g.log.aurora=true
   g.liftoff={x:g.x,z:g.z,at:g.t,dir:Math.sign(Math.sin(g.a))||1}
   g.signal=null
   unlockPaint(g,'aurora')
   earn(g,130)
   note(g,'Aurora paint unlocked  ·  +130 cr',4.1)
   g.events.push(['boom',.59])
  }
  break
 }
 if(g.signal){
  let target,best=Infinity
  for(let i=0;i<signals.length;i++){
   if(a.seen&1<<i)continue
   const [x,z]=signals[i],ahead=(x-g.x)*Math.sin(g.a)+(z-g.z)*Math.cos(g.a)
   const rank=Math.hypot(x-g.x,z-g.z)+(ahead<-5?300:0)
   if(rank<best){best=rank;target=signals[i]}
  }
  // Lead the car past the last circle so the departure stays in view.
  const x=target[0]+(a.count===2?Math.sign(Math.sin(g.a))*37:0)
  a.x=(a.x??x)*.885+x*.115
  a.z=(a.z??target[1])*.885+target[1]*.115
 }
 return true
}
export function clubRep(log,id){
 return calendar.filter(e=>e.club===id&&e.id!=='hour').reduce((n,e)=>n+(log.records[e.id]?.medal||0),0)
}
export const repGoal=6
export const hasCar=(log,id)=>!!(log.rides&1<<id)
export const discovered=(log,id)=>!!(log.finds&1<<id)
export function purchase(log,kind,id){
 if(!Number.isInteger(id)||id<=0||id>=5)return false
 const garage=kind==='garage',car=fleet[id]
 if(garage?log.garages&1<<id:hasCar(log,id))return false
 if(!garage&&id<4&&!discovered(log,id))return false
 const cost=garage?garagePrice:car.price
 if(log.credits<cost)return false
 log.credits-=cost
 if(garage)log.garages|=1<<id
 else {log.rides|=1<<id;log.car=id}
 return true
}

const sane=(n,max,otherwise=0)=>Number.isInteger(n)&&n>=0&&n<=max?n:otherwise
export function readLog(raw){
 const r=raw&&typeof raw==='object'?raw:{}
 const log={credits:sane(r.credits,9999999,180),views:sane(r.views,1048575),finds:sane(r.finds,14)&14,duels:sane(r.duels,99999),
  rides:1,car:0,garages:1|sane(r.garages,31),pinned:r.pinned===true,mods:[],records:{},ghosts:{},times:[],
  miles:sane(r.miles,999999999),hour:Number.isFinite(r.hour)&&r.hour>=0&&r.hour<24?r.hour:14.8,
  flow:r.flow!==false,weather:forecasts.includes(r.weather)?r.weather:'auto',
  radio:r.radio!==false,traffic:r.traffic!==false,flashes:r.flashes!==false,aurora:r.aurora===true,
  assist:r.assist===true,ghost:r.ghost!==false,heard:sane(r.heard,255),wages:sane(r.wages,7),
  daily:typeof r.daily==='string'&&/^\d{8}$/.test(r.daily)?r.daily:'',stunts:sane(r.stunts,255)}
 for(const e of calendar){
  const item=r.records?.[e.id]
  if(!item||!sane(item.medal,3)||!Number.isFinite(item.time)||item.time<=0||item.time>86400)continue
  log.records[e.id]={medal:item.medal,time:item.time,score:sane(item.score,999999),wins:sane(item.wins,9999,1)}
  const tape=r.ghosts?.[e.id]
  if(typeof tape==='string'&&tape.length>=16&&tape.length<=40960&&tape.length%8===0&&/^[0-9A-Za-z_-]+$/.test(tape))log.ghosts[e.id]=tape
 }
 if(Array.isArray(r.times))for(const item of r.times.slice(0,16)){
  if(!item||typeof item.code!=='string'||!challenge(item.code)||!sane(item.medal,3)||!Number.isFinite(item.time)||item.time<=0||item.time>86400)continue
  log.times.push({code:item.code,medal:item.medal,time:item.time,score:sane(item.score,999999)})
 }
 log.rides|=sane(r.rides,63)&(log.finds|16)
 if(log.records.hour)log.rides|=32
 if(hasCar(log,sane(r.car,5)))log.car=sane(r.car,5)
 for(let k=0;k<fleet.length;k++){
  const m=r.mods?.[k]
  log.mods.push({stripe:sane(m?.stripe,3),rims:sane(m?.rims,3),kit:sane(m?.kit,3),lift:sane(m?.lift,2)})
 }
 return log
}
export function earn(g,amount){
 g.log.credits=Math.min(9999999,g.log.credits+amount)
 g.dirty=true
}
export function unlockPaint(g,id){
 if(!g.log?.pinned)g.paint=id
}
export function speak(g,id){
 if(g.log?.radio&&!(g.log.heard&1<<id)){
  g.log.heard|=1<<id
  g.broadcast={id,at:g.t}
  g.events.push(['radio',id])
 }
}

// A four-digit invitation is independent of the wall clock and save data.
// Daily and friend runs use a stock GT to keep comparisons fair.
const trials=['rival','quarry','ferry','express','downhill','storm','velocity','market','hunter','ashfall','parcel']
export function challenge(code){
 const n=Number(code)
 if(!/^\d{4}$/.test(code))return null
 const base=eventById(trials[n%trials.length])
 const hand=Math.floor(n/trials.length)
 return {...base,code,weather:base.weather||['clear','rain','clear','fog'][hand%4],
  hour:base.id==='express'?23:hourValues[(hand>>2)%4]}
}
export function dailyKey(date=new Date()){
 const key=date.toISOString().slice(0,10).replaceAll('-','')
 return {key,code:String((Math.floor(date.getTime()/86400000)*917+37)%10000).padStart(4,'0')}
}

// Compact 6.25 Hz position tape. Replay is purely visual, never an input
// or a second vehicle in the contact solver.
const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
function pack(n){return alphabet[(n>>12)&63]+alphabet[(n>>6)&63]+alphabet[n&63]}
function capture(g){
 return pack(Math.round(g.x*50)+131072)+pack(Math.round(g.z*50)+131072)+pack(Math.round((wrap(g.a)+Math.PI)*650)).slice(1)
}
export function echoAt(tape,time){
 if(!tape||time<0||time>=tape.length*.02)return
 const f=time/.16,i=Math.floor(f)*8
 function item(k){
  const ch=j=>alphabet.indexOf(tape[k+j])
  const n=j=>ch(j)*4096+ch(j+1)*64+ch(j+2)
  return [(n(0)-131072)/50,(n(3)-131072)/50,(ch(6)*64+ch(7))/650-Math.PI]
 }
 const a=item(i),b=item(Math.min(i+8,tape.length-8)),v=f%1
 return [mix(a[0],b[0],v),mix(a[1],b[1],v),a[2]+wrap(b[2]-a[2])*v]
}
export function startRun(g,event){
 const {track,id}=event
 g.sky=id==='hour'
 g.nav=guide(track)
 g.nav.title=event.name
 g.nav.fixed=true
 const effort=['hunter','velocity'].includes(id)
 const count=g.sky?13:effort?3:Math.max(2,Math.ceil(track.length/192))
 const gates=[]
 for(let i=0;i<count;i++){
  const s=effort?[.25,.52,.83][i]*track.length:(i+1)*track.length/count
  gates.push({s,pose:poseAt(track,s),side:id==='hunter'?[2,-2,1.5][i]:0,check:effort})
 }
 if(effort)gates.push({s:track.length,pose:poseAt(track,track.length),side:0})
 g.run={id,event,stage:'ready',time:0,count:1.24,next:0,gates,score:0,combo:0,shadow:0,precise:0,
  missed:false,lastLand:null,damage:0,previous:0,penalty:0,trace:'',nextSample:0,
  tape:g.log.ghost&&!event.code?g.log.ghosts[id]:null,prev:event.code?g.log.times.find(item=>item.code===event.code):g.log.records[id],recovered:0}
 updateClimate(g)
 return gates
}
export function acceptDuel(g){
 const event=duelEvent(g)
 if(!event)return false
 g.activity='duel'
 g.challenger=null;g.arrived=null
 startRun(g,event)
 g.run.stage='go'
 g.ready=false
 trackRoute(g,g.nav,true)
 note(g,'Beat the pink coupe  ·  '+metres(event.track.length),1.9)
 g.events.push(['snap',.8])
 return true
}
export function waitForRun(g,input,h){
 const r=g.run
 if(!r||r.stage==='go')return false
 if(r.stage==='ready'){
  if(input.gas<.1)return true
  r.stage='count'
  g.events.push(['snap',.6])
  if(r.event.radio!=null)speak(g,r.event.radio)
 }
 r.count-=h
 if(r.count<=0){r.stage='go';g.events.push(['snap',.85])}
 return true
}
function note(g,message,time=2){
 g.message=message;g.hold=time
}
export function report(g,message,id,duration=3){
 if(!g.log.radio)return
 note(g,'Radio Sole  ·  '+message,duration)
 if(id!=null)speak(g,id)
}
export const isEscape=r=>r.id==='storm'||r.id==='ashfall'
// Distance along the trail, half length and time the bank overflows.
export const fords=[[109,10,0],[573,15,12],[1081,18,25]]
export const floodLevel=(time,start)=>clamp((time-start)/17)
export function fordDepth(g){
 if(g.run?.id!=='storm'||g.nav.d>8)return 0
 for(const [s,w,start] of fords){
  const dist=Math.abs(g.nav.s-s)
  if(dist<w)return floodLevel(g.run.time,start)*clamp((w-dist)/2.5)
 }
 return 0
}
export function runTarget(g){
 const r=g.run,L=r.event.track.length
 if(r.id==='duel')return rivalProgress(r)
 if(r.id==='express'||r.id==='summit'){
  // The train rolls past the start with a flying lead, then slows into
  // Central Station. Its nose reaches the platform exactly on the limit.
  const p=clamp(r.time/r.event.limit),lead=r.id==='summit'?32:54
  return lead+(L-lead)*(1-Math.exp(-.82*p))/(1-Math.exp(-.82))
 }
 if(r.id==='rival')return L*(1-Math.exp(-1.24*clamp(r.time/r.event.limit)))/(1-Math.exp(-1.24))
 if(r.id==='ghost')return Math.min(L-2,24+r.time*15)
 if(isEscape(r))return Math.max(-110,(r.time-10)*L/(r.event.limit-10))
 if(r.id==='hour')return Math.min(L-6,g.nav.s+21+Math.sin(g.t*.68)*7)
 return (r.time+r.penalty)*L/Math.max(1,r.event.limit)
}
export function resultMetric(r){
 const id=r.id
 if(id==='duel')return r.next+'/'+r.gates.length+' · '+r.event.pay+' cr'
 if(id==='hour'&&r.next===r.gates.length)return r.precise+'/13 clean · +'+(r.precise*10)+' cr'
 if(id==='hunter')return r.score+'/3 · '+r.precise+' exact'
 if(id==='skyline')return Math.floor(r.score)+' / '+r.event.target+' m'
 if(id==='velocity')return Math.round(r.score)+' km/h'
 if(id==='ghost')return Math.min(8,r.score).toFixed(1)+' / 8 s close'
 if(id==='drift'||id==='quarry')return Math.floor(r.score)+' pts'
 if(id==='courier'||id==='parcel')return r.damage===0?'Parcel intact':r.damage===1?'One knock':id==='courier'?'Broken glass':'Torn mailbag'
 if(isEscape(r))return r.lead==null?(id==='storm'?'Rain House':'Ember Quay'):r.lead>100?(id==='storm'?'Flood behind':'Ash behind'):r.lead<0?'In danger':Math.round(r.lead)+' m clear'
 if(id==='market')return '+'+r.penalty+' s penalty'
 return r.next+'/'+r.gates.length+(id==='hour'?' rings':' gates')
}
function finish(g,success,reason=''){
 const r=g.run,{id,event:e}=r
 if(g.outcome)return
 if(id==='duel'){
  g.run=null;g.nav=null;g.activity='free';g.nextDuel=g.t+76
  updateClimate(g)
  if(success){
   g.log.duels=Math.min(99999,g.log.duels+1)
   earn(g,e.pay)
   g.events.push(['boom',.67])
  }
  note(g,success?'Duel won  ·  +'+e.pay+' cr':'Teo got away  ·  Free drive',2.77)
  return
 }
 g.outcome=success?'pass':'fail'
 r.reason=reason
 if(!success){g.events.push(['hit',.58]);return}
 const prev=r.prev,time=r.time+r.penalty
 const medal=e.target?(id==='ghost'?r.shadow>=20?3:r.shadow>=10?2:1:r.score>=(e.gold??e.target*1.32)?3:r.score>=(e.silver??e.target*1.12)?2:1):
  e.limit?time<=e.limit*.75&&(id!=='hunter'||r.precise>=2)?3:time<=e.limit*.88?2:1:
  r.damage===0&&!g.hits&&!r.recovered?3:g.hits+r.recovered<3?2:1
 r.medal=medal
 const score=Math.floor(r.score)
 const tied=id==='skyline'&&score===prev?.score
 r.record=!prev||(e.target&&id!=='ghost'&&!tied?score>prev.score:time<prev.time)
 const l=g.log,prior=clubRep(l,e.club)
 if(e.code){
  l.times=[{code:e.code,medal:Math.max(medal,prev?.medal||0),time:Math.min(prev?.time??Infinity,time),
   score:Math.max(Math.floor(r.score),prev?.score||0)},...l.times.filter(item=>item.code!==e.code)].slice(0,16)
 }else{
  const bestTime=id==='skyline'?(r.record?time:prev.time):Math.min(prev?.time??Infinity,time)
  l.records[id]={medal:Math.max(medal,prev?.medal||0),time:bestTime,
    score:Math.max(score,prev?.score||0),wins:Math.min(9999,1+(prev?.wins||0))}
  if(r.record&&r.trace.length<40960)l.ghosts[id]=r.trace
  r.promoted=prior<repGoal&&clubRep(l,e.club)>=repGoal
  if(id==='hour'){
   l.rides|=32
   g.newView=g.lastStamp=31
   g.bright=4
   speak(g,7)
  }
 }
 const daily=e.code&&dailyKey()
 r.bonus=daily&&daily.code===e.code&&l.daily!==daily.key?250:0
 if(r.bonus)l.daily=daily.key
 r.cleanBonus=id==='hour'?10*r.precise:0
 r.pay=Math.round(e.pay*(prev||e.code ? .48:1))+25*(medal-1)+r.bonus+r.cleanBonus
 earn(g,r.pay)
 g.events.push(['boom',.75])
}

export function runTick(g,h){
 const r=g.run,{event:e,id}=r,nav=g.nav
 r.time+=h
 if(id!=='duel'&&r.time>=r.nextSample&&r.trace.length<40960){
  r.trace+=capture(g)
  r.nextSample+=.16
 }
 if(g.hits>r.previous){
  r.damage+=g.hits-r.previous
  r.previous=g.hits
  if(id==='market'){r.penalty+=2;note(g,'Contact  ·  +2 s',1.55)}
  if(id==='courier'||id==='parcel'){
   if(r.damage>1)return finish(g,false,id==='courier'?'The glass broke on the second hit.':'The mailbag tore on the second hit.')
   note(g,'One knock left  ·  slow for turns')
  }
  r.combo=0
 }
 if(e.limit&&r.time+r.penalty>=e.limit)return finish(g,false,{
  storm:'The river reached Rain House first.',ferry:'The last ferry sailed.',express:'The express reached the station.',summit:'The train beat you to the rim. Accelerate out of the tunnel.',ashfall:'The ash caught up.',rival:'Teo took this one.',downhill:'Lift early and tap Slide before the hairpins. The foot brake is out.'
 }[id]||'Time ran out. Brake a little earlier into the turns.')
 if(isEscape(r)){
  r.lead=Math.min(nav.s,r.gates[r.next].s)-runTarget(g)
  r.caught=r.lead<0?(r.caught||0)+h:0
  if(r.caught>2)return finish(g,false,id==='storm'?'The flood caught you. Keep moving and follow the mint flags.':'The ash overtook you. Keep moving and use Slide sparingly.')
 }
 if(id==='skyline'){
  // Only count fresh road. Reversing, resetting or skipping a gate gives no credit.
  const fresh=Math.max(0,nav.s-(r.furthest||0))
  r.furthest=Math.max(nav.s,r.furthest||0)
  r.inZone=g.u>0&&speedKmh(g)>=e.pace&&g.contact<=0&&nav.d<5.83&&!r.missed
  if(r.inZone)r.score+=Math.min(fresh,g.speed*h*1.09)
 }
 if(id==='ghost'){
  const next=runTarget(g)
  if(Math.hypot(...offset(g,at(e.track,next)))<35){
   r.score+=h
   if(next>nav.s+2&&next<e.track.length-2&&g.u>5)r.shadow+=h
  }
 }
 if(id==='market'){
  const hazard=barriers(r).find(a=>!a.used&&Math.hypot(...offset(g,a.p))<2.15)
  if(hazard){hazard.used=true;r.penalty+=2;g.rumble=.65;note(g,'Barrier  ·  +2 s',1.2);g.events.push(['hit',.5])}
 }
 if(id==='drift'||id==='quarry'){
  if((g.drift>.075||g.slideBrake>.12&&g.drift>.021)&&g.speed>6&&nav.d<13&&!g.air&&g.contact<=0){
   r.combo+=h*g.speed*clamp((g.drift-.009)*16)*(id==='drift'?17:1.4)
   r.straight=0
  }else if(r.combo>0&&(r.straight+=h)>.28){
   if(r.combo>1)note(g,'Slide  +'+Math.round(r.combo),.84)
   r.score+=r.combo;r.combo=0
  }
  if(id==='quarry'&&g.touchdown&&g.touchdown!==r.lastLand){
   r.lastLand=g.touchdown
   if(g.touchdown.clean){
    r.score+=g.touchdown.metres
    note(g,'Landed  +'+Math.round(g.touchdown.metres)+' pts',1.24)
   }
  }
 }
 const gate=r.gates[r.next]
 const [x,z,a]=gate.pose,dx=g.x-x,dz=g.z-z
 const along=dx*Math.sin(a)+dz*Math.cos(a),side=dx*Math.cos(a)-dz*Math.sin(a)-gate.side
 const last=r.next===r.gates.length-1
 const park=last&&(id==='courier'||id==='parcel')
 const half=gate.check&&id==='hunter'?3.65:g.sky?8:10
 const near=Math.abs(nav.s-gate.s)<17&&Math.abs(side)<half
 const passed=near&&(park?Math.abs(along)<9&&g.speed<1.25:Math.abs(along)<2.5&&g.u>0)
 g.ready=park&&near&&Math.abs(along)<9
 r.missed=nav.s>gate.s+5||along>(park?9:3)&&nav.s>gate.s-13&&(!near||last)
 if(last&&id==='ghost'){
  if(near&&Math.abs(along)<4)r.crossed=true
  if(r.crossed){
   r.missed=Math.hypot(dx,dz)>34
   if(r.missed||r.score<8)return
  }else if(!passed)return
 }else if(!passed)return
 if(id==='hour'){
  const clean=r.damage===(r.lastDamage||0)&&r.recovered===(r.lastReset||0)
  if(clean&&Math.abs(side)<2.24){
   r.precise++
   note(g,'Clean ring  ·  +10 cr',1.14)
  }
  r.lastDamage=r.damage;r.lastReset=r.recovered
 }
 if(gate.check){
  if(id==='hunter'){
   const precise=Math.abs(side)<1.06
   if(precise)r.precise++
   r.score++
   note(g,(precise?'Bullseye!  ·  ':'Caught  ·  ')+r.score+' / 3',1.45)
  }
  else {
   r.speed=(r.speed||0)+speedKmh(g)
   r.score=Math.round(r.speed/(r.next+1))
   note(g,speedKmh(g)+' km/h  ·  trap '+(r.next+1),1.4)
  }
 }
 r.next++
 g.events.push(['snap',.6]);g.flash=.085
 if(!last)return
 r.score+=r.combo
 if(e.target&&r.score<e.target){
  const missing=Math.ceil(e.target-r.score)
  return finish(g,false,({
    quarry:missing+' points short. Hold Gas before the red flags or slide the bends.',
    drift:missing+' points short. Hold Slide a little longer and straighten to bank the chain.',
    skyline:missing+' m short. Build speed early, then ease off just before the bends.',
    velocity:missing+' km/h short. Hold Gas from the start. Keep the car straight through all three traps.'
  })[id]||e.task)
 }
 finish(g,true)
}
const offset=(g,p)=>[g.x-p[0],g.z-p[1]]
export function barriers(r){
 if(!r.barriers)r.barriers=[.18,.41,.61,.86].map((f,i)=>{
  const [x,z,a]=poseAt(r.event.track,r.event.track.length*f),k=i%2?3.2:-3.2
  return {p:[x+Math.cos(a)*k,z-Math.sin(a)*k],a}
 })
 return r.barriers
}
export function recoverRun(g){
 const r=g.run,nav=g.nav
 r.recovered++
 const last=r.next?r.gates[r.next-1].s+1:0
 const s=clamp(nav.s,last,Math.max(last,r.gates[r.next].s-19))
 r.missed=false;r.combo=0
 // Seed the projection at the recovery distance, even after a long detour.
 while(nav.i>0&&nav.route.s[nav.i]>s)nav.i--
 while(nav.i<nav.route.p.length-2&&nav.route.s[nav.i+1]<s)nav.i++
 return poseAt(nav.route,s)
}

// Roadside destinations are stable keys, never untrusted coordinates.
export function destination(key){
 if(typeof key!=='string')return null
 const e=eventById(key)
 if(e&&key!=='hour')return {p:e.track.p[0],title:e.name}
 const trap=speedTraps.find((p,i)=>key==='trap'+i)
 if(trap)return {p:trap,title:trap[3]+' · '+trap[2]+' km/h'}
 const find=salvage.find(d=>'find'+d.car===key)
 if(find)return {p:find.p,title:'Barn find'}
 const dock=garageSites.find(d=>'garage'+d.region===key)
 if(dock)return {p:dock.point,title:dock.name}
 const meet=meets.find(d=>d.id===key)
 if(meet)return {p:meet.p,title:meet.name}
 return null
}
export function routeToKey(g,key){
 const target=destination(key)
 if(!target)return false
 const path=directions([g.x,g.z],target.p)
 if(!path)return false
 g.nav={...guide(path),key,title:target.title}
 g.departure=-1
 trackRoute(g,g.nav,true)
 return true
}
export const meets=[
 {id:'fisher',name:'Harbour meet',p:[-210,363],club:0,job:'ferry'},
 {id:'heights',name:'Summit meet',p:[-182,1566],club:1,job:'downhill'},
 {id:'neon',name:'Pier meet',p:[1600,236],club:2,job:'rival'},
 {id:'falls',name:'Forest meet',p:[-1660,127],club:1,job:'storm'},
 {id:'white',name:'Dry lake meet',p:[276,-1412],club:2,job:'velocity'}
]
export const activeMeet=(g,m)=>m.id==='neon'?g.climate.night>.28:(g.t+42*m.club)%145<95
export const speedTraps=[
 [320,-134,75,'Aqueduct'],[-10,738,110,'Crown Bridge'],[714,116,115,'Blue Lantern'],
 [-778,48,105,'West Strait'],[27,-722,110,'Solar Causeway'],[0,-1412,105,'White Mile']
]
export function nearStop(x,z,area){
 let best=Infinity,index=0
 const start=area?11+5*(area-1):0
 for(let i=start;i<start+(area?5:8);i++){
  const p=destinations[i],d=(x-p[0])**2+(z-p[1])**2
  if(d<best){index=i;best=d}
 }
 return {index,d:Math.sqrt(best)}
}
export function localName(g){
 if(g.sky)return 'Mara’s Crossing'
 const bridge=crossing(g.x,g.z)
 if(bridge&&Math.min(bridge.s,bridge.b.length-bridge.s)>22)return bridge.b.title
 const area=regionAt(g.x,g.z)
 if(!area){
  if(g.z>118){
   const side=nearest(g.x,g.z,false,'villages')
   if(side.d<19)return paths[side.route].title
  }
  return destinations[g.place??7][2]
 }
 const stop=nearStop(g.x,g.z,area)
 return stop.d<142?destinations[stop.index][2]:regions[area].name
}
export function offerAt(g){
 const distance=p=>Math.hypot(g.x-p[0],g.z-p[1])
 const key=g.nav?.key||g.arrived
 if(key&&destination(key)&&distance(destination(key).p)<37){
  if(key.startsWith('garage'))return ['workshop','Open garage']
  if(eventById(key))return ['brief-'+key,eventById(key).name]
 }
 for(const d of salvage)if(distance(d.p)<27&&!discovered(g.log,d.car))return ['find-'+d.car,'Inspect car']
 if(g.secret&&distance(destinations[8])<38)return hourReady(g)?atSunset(g)?['start-hour','Follow the lights']:['mystery','Lost route']:['card-8','Read the dial']
 if(distance(destinations[7])<39)return ['sun','Sun Run']
 if(distance(destinations[2])<42)return ['cable','Cable Chase']
 for(const m of meets)if(activeMeet(g,m)&&distance(m.p)<40)return ['meet-'+m.id,m.name]
 const r=regions[regionAt(g.x,g.z)]
 if(distance(destinations[r.port])<34)return ['ferries','Board ferry']
 if(distance(destinations[r.home])<29&&r.home!==7)return ['workshop','Garage']
 if(nearbyRival(g))return ['duel','Race Teo']
 for(const [i] of tale)if(found(g,i)&&distance(destinations[i])<(i===3?34:24))return ['card-'+i,'Read clue']
 if(distance(destinations[5])<38&&!g.secret)return ['mystery','Quarry hint']
 const e=calendar.find(e=>e.id!=='hour'&&distance(e.track.p[0])<36)
 if(e)return ['brief-'+e.id,e.name]
 return null
}
export function roam(g,h){
 const l=g.log,prev=g.odometer-g.speed*h
 if(prev>=0)l.miles=Math.min(999999999,l.miles+Math.floor(g.odometer)-Math.floor(prev))
 const area=regionAt(g.x,g.z)
 if(area&&l.views!==1048575){
  const {index,d}=nearStop(g.x,g.z,area)
  if(d<33&&!found(g,index)&&!g.air){
   l.views|=1<<(index-11)
   g.newView=g.lastStamp=index
   earn(g,65)
   note(g,destinations[index][2]+'  ·  +65 cr',2.35)
   g.events.push(['snap',.72]);g.flash=.12
  }
 }
 if(g.record%8!==0)return
 if(g.nav?.key){
  const {key,d,reroute}=g.nav,target=destination(key)
  if(Math.hypot(...offset(g,target.p))<22){
   note(g,target.title+'  ·  Arrived')
   g.arrived=key;g.nav=null
  }else if(d>20&&g.t>=reroute){
   routeToKey(g,key)
   if(g.nav)g.nav.reroute=g.t+1.4
  }
 }
 if(g.activity!=='free')return
 const watching=tuneSignal(g)
 if(g.challenger&&!nearbyRival(g))g.challenger=null
 if(!watching&&l.traffic&&g.odometer>160&&!g.nav&&g.speed>9&&g.t>(g.nextDuel??38)&&!crossing(g.x,g.z)){
  g.challenger=meetRival(g)
  g.nextDuel=g.t+(g.challenger?108:2)
  if(g.challenger&&g.hold<=0)note(g,'Teo  ·  Race from here?',2.7)
 }
 const land=g.touchdown
 if(land?.clean&&g.lastPaid!==land){
  g.lastPaid=land
  if(land.metres>=12&&(!g.lastPay||g.t-g.lastPay>3)){
   g.lastPay=g.t;earn(g,Math.min(45,Math.round(land.metres)))
  }
 }
 for(let i=0;i<speedTraps.length;i++){
  const [x,z,n,title]=speedTraps[i]
  if(l.stunts&1<<i||Math.abs(x-g.x)>10||Math.abs(z-g.z)>10)continue
  if(speedKmh(g)>=n){
   l.stunts|=1<<i
   earn(g,60);note(g,title+'  ·  '+speedKmh(g)+' km/h  +60 cr',1.85)
   g.events.push(['snap',.75])
  }
 }
 if(watching||g.hold>0||g.air||land&&g.t-land.at<2||g.broadcast&&g.t-g.broadcast.at<5)return
 if(l.radio){
  if(g.departure===0&&!(l.heard&2)&&g.t<4)return speak(g,1)
  if(!(l.heard&1)&&g.odometer>44&&g.t<28)return speak(g,0)
  if(g.climate.rain>.48&&!(l.heard&8))return report(g,'Rain ahead. Easy on those bends.',3)
  if(area===2&&g.climate.night>.33&&!(l.heard&16))return report(g,'Night Shift meets at Star Pier.',4)
  if(!l.records.hour&&found(g,3)&&!(l.heard&32))return report(g,'Thirteen bells? Open the postcard.',5)
  if(g.place===0&&!area&&!(l.heard&4)&&!g.nav)return report(g,'The last ferry leaves Westhaven.',2)
 }
 if(g.odometer>65&&l.radio&&g.t>(g.nextCall??18)&&g.speed>1){
  g.nextCall=g.t+35
  const missing=salvage.find(s=>!discovered(l,s.car)&&destinations[s.near][4]===area)
  const meet=meets.find(m=>regionAt(...m.p)===area&&activeMeet(g,m))
  const items=[
   !l.finds?'Garage → Treasure for an old roadster':'Map → Islands to plan a crossing',
   ['Take Crown Bridge north.','Look for smoke beyond the rim.','Race the last train from Lantern Port.','Check the trail at Temple Falls.','The pit crew marked three jumps.'][area],
   missing?'Old car near '+destinations[missing.near][2]:l.records.hour?'Mara’s crossing is open at sunset.':hourReady(g)?'The dial at Copper Point is ready.':'Look for teal flags in the hills.',
   meet?meet.name+' is on.':'New routes in Events.'
  ]
  report(g,items[(g.calls=(g.calls??-1)+1)%items.length])
 }
}
