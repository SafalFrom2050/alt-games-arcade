import {PI,TAU,clamp,wrap,distance,bearing,sin,cos,hypot,shoals,isles} from './sea.js'
import {maxHull,maxKits} from './log.js'
import {enemy,emit,notify,hurt} from './battle.js'

// The three logbooks can be tackled in any order. A job is its own short
// voyage. Home position, hold and gold stay in the original save until claim.
export const legends=['The white tusk','The silk passage','Black Sun']
const entry=(name,kind,limit,reward,origin,nodes,story,how)=>({name,kind,limit,reward,origin,nodes,story,how})
export const tales=[
  entry('All hands','rescue',54,105,[-211,1167],
    [[-192,1239],[-121,1317],[-202,1401],[-106,1501],[-254,1598]],
    'The northern mail boat has broken up. Five skiffs are drifting apart.',
    'Follow the gold arrow. Sail close to each red skiff in order. Use Gust to cover long stretches.'),
  entry('The long tow','tow',67,125,[680,964],
    [[663,1034],[612,1107],[662,1191],[702,1280],[657,1363],[706,1444]],
    'The tug captain has lost her mast. She can still steer if you take the strain.',
    'Lead the disabled boat through six channels. Let it follow you into each circle. Reef for tight turns and keep the tow clear of stone.'),
  entry('Cold steel','patrol',70,165,[-489,1123],
    [[-495,1187],[-560,1289],[-641,1384]],
    'Privateers have seized the icebreaker’s pennants. Take the channel back.',
    'Defeat the two cutters and their flagship. Hold Fire to turn alongside. Dodge the red circles and use your repair kits.'),
  entry('Ivory thunder','tusk',85,280,[195,1461],
    [[274,1541]],
    'The bell of Starhold has woken an ancient tusker. Its horn can split a keel in two.',
    'Hold Fire to turn broadside. When the red lane appears, use Gust to escape it and shatter the tusker’s ice armour. Fire at its exposed flank.'),
  entry('Five lanterns','light',68,112,[920,-310],
    [[973,-242],[921,-143],[1012,-63],[1079,18],[1185,58]],
    'The harbour lanterns have gone dark. The silk fleet is due on the evening tide.',
    'Slow to 12 m/s or less inside each ring. Hold the position for one second to light it. Tap the sail to reef or stop.'),
  entry('Dragon’s wake','race',46,140,[1343,-291],
    [[1351,-217],[1435,-157],[1512,-65],[1573,29],[1649,88],[1721,13],[1800,-29]],
    'Captain Lin wagers a bolt of red silk that her junk can outrun any western keel.',
    'Sail the seven mint gates before the red pennant. Aim for the centre. Use Gust on straight runs.'),
  entry('Silk and smoke','escort',76,180,[981,326],
    [[992,385],[960,480],[970,588],[990,698],[961,805]],
    'The last dyer’s ship is carrying silk out of Celadon. Raiders are closing from both sides.',
    'Guard the mint sails of the Swift. Come within 40 m to draw fire from raiders. Meet her at the third buoy to guide her through the shoals.'),
  entry('The Nine Bells','fort',82,290,[1453,282],
    [[1374,343],[1510,495],[1624,290]],
    'Three mortar towers have sealed the strait. Nine Bells will only sound when all three fall.',
    'Sail between the three mortar towers. Clear the red rings when their windows flare. Hold Fire on each broadside.'),
  entry('A stolen chart','stealth',65,120,[-946,-339],
    [[-1000,-270],[-1067,-193],[-1013,-105],[-961,-16],[-927,101]],
    'A stolen pilot book can get our fleet past the Chain Keep. The lookouts are sweeping the shore.',
    'Visit each gold ring. Stay out of amber searchlights. Reef in the light to slow detection or use Gust to sprint through.'),
  entry('Falling sky','eruption',47,155,[-1282,-780],
    [[-1283,-718],[-1331,-635],[-1441,-552],[-1456,-449],[-1417,-359],[-1350,-271],[-1357,-163]],
    'The Caldera is spitting stones. A safe channel still threads the whirlpool.',
    'Sail the mint gates while avoiding falling rocks. Each red ring marks an impact. Spend Gust near the whirlpool.'),
  entry('Cut the chains','chain',84,195,[-1904,-720],
    [[-1869,-616],[-1934,-452],[-1910,-261]],
    'Three boom chains guard the approach to the keep. The winches are exposed on open water.',
    'Shoot all three iron winches, then sail into the escape ring. Avoid crossing a live chain. A broadside at either anchor breaks the span.'),
  entry('Black Sun','crab',98,340,[-1512,-152],
    [[-1581,-60]],
    'For a hundred years the Ash Guard paid tribute to a moving island. The island wants more.',
    'Dodge its twin claws. When the shell seals, reef or stop in the gold ring for a second to load powder. Fire to break the shell.')
].map((q,id)=>({...q,id,chapter:id%4,region:Math.floor(id/4)+1}))

export function accessible(b,id){
  return !!tales[id]&&(id%4===0||b.records[id-1]>0)
}
export function claim(b,g){
  if(!g.job||g.outcome!=='won'||g.claimed)return 0
  const {id,reward}=g.job
  const first=!b.records[id]
  const value=first?reward:Math.floor(reward*.28)
  b.records[id]=Math.min(b.records[id]||Infinity,Math.max(1,Math.round(g.clock*1000)))
  b.gold+=value
  if(first&&id%4===3)b.figure=g.job.region
  g.claimed=true;g.purse=value;g.first=first
  return value
}
const obstacles=isles.concat(shoals)
const gateKinds=['tow','race','eruption']
const fightKinds=['patrol','tusk','fort','crab']
const unpack=([x,z],i)=>({x,z,id:i,done:false,name:'Mark '+(i+1)})
function helper(kind,x,z,a,hp=100){
  return {kind,x,z,a,vx:0,vz:0,hp,max:hp,tier:0,speed:0,progress:0}
}
export function launchTale(g,id){
  const q=tales[id],b=g.b,p=g.p
  const nodes=q.nodes.map(unpack),kind=q.kind
  const [x,z]=q.origin,heading=bearing({x,z},nodes[0])
  const combat=fightKinds.includes(kind)||kind==='escort'||kind==='chain'
  const job=g.job={...q,nodes,combat,index:0,progress:0,search:0,watch:[],bomb:1.6,spawned:0}
  b.tier=Math.max(b.tier,1)
  b.rum=maxKits(b)
  Object.assign(p,{x,z,a:heading,tier:b.tier,paint:b.paint,figure:b.figure,hp:maxHull(b)})
  g.load=0;g.limit=q.limit;g.region=q.region;g.t=[0,125,81,147][q.region]
  g.storm=kind==='tusk'?.21:kind==='eruption'?.37:.04
  g.wind=heading+.35
  nodes.forEach((n,i)=>{
    n.a=bearing(i===0?p:nodes[i-1],n)
    n.name=({rescue:'Skiff',light:'Lantern',stealth:'Buoy',escort:'Convoy'})[kind]||'Gate'
    n.name+=' '+(i+1)
  })
  if(gateKinds.includes(kind))g.gates=nodes
  if(kind==='tow'){
    job.boat=helper('tow',x-sin(heading)*21,z-cos(heading)*21,heading)
    job.boat.name='Wren'
  }
  if(kind==='race'){
    job.boat=helper('rival',x+12,z-1,heading)
    job.boat.name='Lin'
  }
  if(kind==='stealth'){
    job.watch=[[-1110,-265,1.5],[-913,-149,-1.22],[-1001,77,2]].map(([x,z,a],i)=>({x,z,a,base:a,range:123,index:i}))
  }
  function place(type,x,z,tier=0){
    const e=enemy(type,x,z,bearing({x,z},p),tier)
    e.home={x,z};e.job=true
    g.foes.push(e)
    return e
  }
  if(kind==='escort'){
    job.boat=helper('silk',x-14,z+3,heading,128)
    job.boat.name='Swift'
    place('sloop',1068,434)
    place('sloop',874,554)
    place('brig',1069,698,1)
    for(const e of g.foes)e.raider=true
  }
  if(kind==='patrol'){
    place('sloop',-410,1190)
    place('sloop',-554,1310)
    place('brig',-632,1365,1)
  }
  if(kind==='fort')for(const point of nodes)place('tower',point.x,point.z)
  if(kind==='crab')place(kind,nodes[0].x,nodes[0].z,2)
  if(kind==='tusk')place(kind,nodes[0].x,nodes[0].z,2).ice=true
  if(kind==='chain'){
    job.chains=nodes.map(n=>{
      const u=place('winch',n.x-59,n.z),v=place('winch',n.x+59,n.z)
      u.link=v;v.link=u;u.station=v.station=n.id
      return {u,v}
    })
    job.exit={x:-1936,z:-159,name:'Escape'}
  }
  job.total=kind==='chain'?3:combat&&kind!=='escort'?g.foes.length:nodes.length
  job.message={light:'Reef inside the gold rings',tow:'Keep the tow inside each gate',stealth:'Avoid the searchlights',rescue:'Gather all five red skiffs',
    tusk:'Hold Fire  ·  Gust on the red lane',race:'Beat Lin to the last gate',escort:'Defend the merchant',chain:'Shoot either end of each chain',eruption:'Watch for falling rock'}[kind]||'Hold Fire to line up'
  notify(g,job.message,5.4)
}
export function jobGoal(g){
  const j=g.job
  if(j.keg)return j.keg
  if(j.kind==='escort'){
    if(j.rendezvous||distance(g.p,j.boat)>102)return j.boat
    const threat=g.foes.filter(e=>e.hp&&distance(j.boat,e)<157).sort((a,b)=>distance(a,j.boat)-distance(b,j.boat))[0]
    return threat||j.boat
  }
  if(j.combat)return g.foes.filter(e=>e.hp).sort((a,b)=>distance(a,g.p)-distance(b,g.p))[0]||j.exit
  return j.nodes[j.index]
}
export function jobStatus(g){
  const j=g.job
  if(j.rendezvous)return 'Regroup'
  if(j.keg)return j.progress>0?'Load '+Math.floor(j.progress*100)+'%':'Powder'
  if(j.kind==='escort')return 'Swift '+Math.ceil(100*j.boat.hp/j.boat.max)+'%'
  if(j.kind==='stealth'&&j.search>.04)return 'Seen '+Math.ceil(j.search*100)+'%'
  if(j.kind==='light'&&j.progress>.01)return 'Lit '+Math.floor(j.progress*100)+'%'
  if(j.kind==='race')return 'You '+j.index+' · Lin '+j.boat.progress
  return j.index+'/'+j.total+' '+(({rescue:'safe',patrol:'sunk',chain:'chains',fort:'towers',crab:'crab',tusk:'tusker',stealth:'buoys',light:'lit'})[j.kind]||'gates')
}
function mobileBoat(boat,nodes,speed,dt){
  const n=nodes[boat.progress]
  if(!n)return true
  const a=bearing(boat,n)
  boat.a=wrap(boat.a+clamp(wrap(a-boat.a),-dt*1.17,dt*1.17))
  boat.speed+=(speed-boat.speed)*dt*1.5
  boat.vx=sin(boat.a)*boat.speed;boat.vz=cos(boat.a)*boat.speed
  boat.x+=boat.vx*dt;boat.z+=boat.vz*dt
  if(distance(boat,n)<11)boat.progress++
  return boat.progress===nodes.length
}
function tow(g,j,dt){
  const p=g.p,b=j.boat,d=distance(p,b)||.1,a=bearing(b,p)
  // A slack cable never pushes. The boat carries momentum through a turn.
  const extension=Math.max(0,d-13),pull=Math.min(53,extension*4.1)
  b.vx+=(sin(a)*pull-b.vx*1.67)*dt;b.vz+=(cos(a)*pull-b.vz*1.67)*dt
  b.x+=b.vx*dt;b.z+=b.vz*dt;b.a=wrap(b.a+wrap(a-b.a)*dt*3)
  b.speed=hypot(b.vx,b.vz)
  p.speed*=1-dt*extension*.017
  if(extension>21)p.speed*=1-.52*dt
  if(d<10){
    b.x=p.x-sin(a)*10;b.z=p.z-cos(a)*10
  }
  for(const i of obstacles){
    if(distance(b,i)<i.r+3){
      const escape=bearing(i,b)
      b.x=i.x+sin(escape)*(i.r+3);b.z=i.z+cos(escape)*(i.r+3)
      if(g.p.shield<=0){hurt(g,12);notify(g,'Tow scraped the rocks')}
    }
  }
}
export function stepTale(g,dt){
  const p=g.p,j=g.job,{nodes,kind,boat}=j
  if(g.clock>=g.limit){g.outcome='timeout';return}
  if(kind==='race'&&mobileBoat(boat,nodes,15.15,dt)){g.outcome='overtaken';return}
  if(kind==='escort'){
    if(boat.hp<=0){g.outcome='wreck';return}
    if(boat.progress===3&&!j.met){
      if(distance(p,boat)>40){
        boat.vx=boat.vz=boat.speed=0
        if(!j.rendezvous){j.rendezvous=true;g.rechart=true}
        notify(g,'Meet Swift  ·  Sail into her mint ring',.7)
        return
      }
      j.rendezvous=false;j.met=true;g.rechart=true
      boat.hp=Math.min(boat.max,boat.hp+28)
      emit(g,'gate',boat.x,boat.z)
      notify(g,'Convoy reunited  ·  Escort to port',2.5)
    }
    const there=mobileBoat(boat,nodes,9.24,dt)
    if(boat.progress!==j.index){j.index=boat.progress;g.rechart=true}
    if(there)g.outcome='won'
    return
  }
  if(kind==='chain'){
    j.index=j.chains.filter(s=>!s.u.hp).length
    for(const {u,v} of j.chains){
      if(u.hp&&Math.abs(p.z-u.z)<4&&p.x>u.x&&p.x<v.x&&p.shield<=0){
        hurt(g,34);p.speed*=.42;notify(g,'Live chain  ·  Fire on a winch')
      }
    }
    if(j.index===j.total&&distance(p,j.exit)<22)g.outcome='won'
    return
  }
  if(kind==='crab'&&j.keg){
    // Steady the deck before passing the powder up the side.
    const near=distance(p,j.keg)<21
    j.progress=clamp(j.progress+dt*(near&&p.trim<2&&p.speed<12?1:-1.25))
    if(j.progress>=1){
      emit(g,'gate',j.keg.x,j.keg.z)
      j.keg=null;g.rechart=true
      p.cool=0
      notify(g,'Powder loaded  ·  Fire at the crab',2.25)
    }else if(near)notify(g,p.trim===2?'Reef to load the keg':'Hold steady  ·  Loading powder',.62)
    else if(!g.hold)notify(g,'Reef in the gold ring to load powder',2.2)
  }
  if(fightKinds.includes(kind)){
    j.index=j.total-g.foes.filter(e=>e.hp>0).length
    if(j.index===j.total)g.outcome='won'
    return
  }
  if(kind==='tow')tow(g,j,dt)
  if(kind==='stealth'){
    let seen=false
    for(const w of j.watch){
      w.a=w.base+sin(g.clock*.72+w.index*2.3)*1.15
      w.seen=distance(w,p)<w.range&&Math.abs(wrap(bearing(w,p)-w.a))<.315
      seen||=w.seen
    }
    j.search=clamp(j.search+dt*(seen?(p.trim===2?.42:.18):-.22))
    if(j.search>=1){g.outcome='seen';return}
  }
  if(kind==='eruption'){
    j.bomb-=dt
    if(j.bomb<=0){
      j.bomb=2.47
      for(let i=0;i<3;i++){
        const x=p.x+p.vx*(.87+i*.43)+sin(i*2+g.clock)*15,z=p.z+p.vz*(.87+i*.43)
        g.shells.push({hostile:true,smash:'lava',x,z,tx:x,tz:z,age:-i*.18,time:1.96,damage:20,radius:12})
      }
    }
  }
  const n=nodes[j.index]
  const inside=distance(p,n)<(kind==='light'?23:kind==='tow'?22:19)
  if(kind==='light'){
    j.progress=clamp(j.progress+(inside&&p.speed<=12?dt:-dt*1.82))
    if(inside&&p.speed>12)notify(g,'Reef  ·  Get below 12 m/s',.6)
    if(j.progress<1)return
  }else if(kind==='tow'){
    if(inside)n.crossed=true
    if(!n.crossed||distance(boat,n)>25)return
  }else if(!inside)return
  emit(g,'gate',n.x,n.z)
  n.done=true;j.progress=0;j.index++;g.rechart=true
  notify(g,kind==='rescue'?'Survivors aboard':kind==='light'?'Lantern lit':'Clear  ·  '+j.index+' / '+j.total,1.12)
  if(j.index===nodes.length)g.outcome='won'
}
