import {isles,chartSites,lanes,ports,hunts,vaults,clamp,cos,sin,TAU,distance,shoals,bounds,eddies} from './sea.js'
export const chapters=[
  ['Letter of marque','Dock at Marigold for your first map.'],
  ['The drowned bell','Find the Pearl Gate and open its sea cave.'],
  ['No quarter','Sink the Cinder fleet south of Iron Watch.'],
  ['Ivory coast','Follow the stolen chart into the Bone Gate.'],
  ['The coral hunter','Slay the Reef Wyrm north of Rose Atoll.'],
  ['Heart of the mountain','Take the final key from the Ember Gate.'],
  ['Blackwater','Break the Kraken’s hold on the outer sea.'],
  ['Lord of the tides','Find every island, hunt the privateers or begin a harder voyage.']
]
export const objectives=[ports[0],vaults[0],hunts[0],vaults[1],hunts[1],vaults[2],hunts[2],null]
export const goods=['Cloves','Indigo','Copper','Amber','Silk','Sulphur']
export const prices=[
  [14,31,43,48,54,32], [38,13,29,36,42,55], [26,42,16,52,32,45],
  [35,51,39,17,57,61], [53,29,44,65,19,39], [55,41,47,38,68,15]
]
export const capacity=b=>4+3*b.tier+2*b.holdLevel
export const maxHull=b=>100+b.tier*55+b.plating*20
export const maxKits=b=>3+Math.floor((b.carpenter+1)/2)
export const kitEffect=b=>.38+.04*b.carpenter
export const reload=b=>2.7-.37*b.crew+(b.shot===4?.46:0)
export const power=b=>31+b.tier*13+b.guns*8
export const reach=b=>113+b.scope*11+(b.shot===3?36:0)
export const arc=b=>b.shot===2?.78:b.shot===3?.32:.52
export const ammunition=[
  ['Round shot','Standard range, reload and damage.','Fire','#ffdf9b'],
  ['Chain shot','Slows a ship for 3 s and delays its return fire.','Chain','#9aeafe'],
  ['Scattershot','Wide arc. +30% damage inside 65 m, −15% beyond.','Scatter','#a0ffda'],
  ['Dart shot','36 m more reach and a faster ball. Narrow firing arc.','Dart','#ebccff'],
  ['Furnace shot','Deals 18 extra damage over 3 s. Adds 0.46 s to reload.','Furnace','#ff7548']
]
export const shotKnown=(b,i)=>i>=0&&i<ammunition.length&&(!i||b.raids>0||!!(b.prizes&1<<(i-1)))
export const salvage=b=>12+5*b.hooks
export const boostTime=b=>2.7+.65*b.stays
export const boostDelay=b=>17-1.6*b.stays
export const upgrades=[
  ['guns','Long guns','Damage',power,8],
  ['crew','Gun crew','Reload (s)',reload,-.37],
  ['scope','Brass sights','Cannon range (m)',reach,11],
  ['rig','Silk rig','Hull speed (m/s)',b=>17.9+1.72*b.rig+.91*b.tier,1.72],
  ['rudder','Split rudder','Turn boost (%)',b=>b.rudder*9,9],
  ['stays','Staysails','Gust duration (s)',boostTime,.65],
  ['plating','Copper plating','Hull points',maxHull,20],
  ['carpenter','Shipwright','Repair per kit (%)',b=>kitEffect(b)*100,4],
  ['holdLevel','Deep hold','Cargo spaces',capacity,2],
  ['hooks','Salvage grapnels','Pickup reach (m)',salvage,5]
]
export const figures=[
  ['Sun wings','The original carved prow.'],
  ['White tusk','Frost Sound · One free shield per battle when hull falls below 35%.'],
  ['Jade kite','Jade Coast · A gust lasts one extra second and breaks a whirlpool’s pull.'],
  ['Ash drake','Ash Belt · Perfect hits ignite a second blast for 22 extra damage.']
]
export const wonRegion=(b,region)=>!!b.records[region*4-1]
export const fullGuide=(b,i)=>i>=0&&i<4&&b.plates.slice(3*i,3*i+3).every(Boolean)
export const canLaunch=b=>b.finished>0||[1,2,3].some(i=>wonRegion(b,i))
export const key='blackwater.v1.voyage'
export const defaults=()=>({
  stage:0,tier:0,paint:0,gold:34,crew:0,guns:0,rig:0,hold:Array(6).fill(0),seen:0,secrets:0,
  plating:0,scope:0,holdLevel:0,carpenter:0,rudder:0,hooks:0,stays:0,figure:0,
  records:Array(12).fill(0),dives:[0,0,0],plates:Array(12).fill(0),livery:0,pilot:false,destination:-1,speed:5,trim:2,windWait:0,windTime:0,ward:false,
  kills:0,visits:0,port:0,voyage:1,hp:100,x:0,z:0,a:0,time:0,prizes:0,raids:0,shot:0,chase:null,
  chests:0,salvaged:[],powder:0,race:0,finished:0,rum:2,tints:1,
  muted:false,music:true,haptics:true,motion:true,detail:'auto',started:false
})
export function restore(raw){
  const b=defaults()
  if(!raw||typeof raw!=='object')return b
  if(raw.muted===true&&typeof raw.music!=='boolean')b.music=false
  const caps={stage:7,tier:3,paint:5,port:5,voyage:99,rum:5,seen:2**30-1,secrets:255,visits:63,
    figure:3,livery:4,trim:2,speed:42,prizes:15,shot:4, ...Object.fromEntries(upgrades.map(([k])=>[k,3]))}
  for(const k of Object.keys(b)){
    const v=raw[k]
    if(typeof b[k]==='boolean'&&typeof v==='boolean')b[k]=v
    else if(typeof b[k]==='number'&&Number.isFinite(v)){
      if(k==='x')b[k]=clamp(v,bounds.west,bounds.east)
      else if(k==='z')b[k]=clamp(v,bounds.south,bounds.north)
      else if(k==='a')b[k]=clamp(v,-Math.PI,Math.PI)
      else if(k==='destination')b[k]=Number.isInteger(v)&&v>=-1&&v<chartSites.length+lanes.length?v:-1
      else if(k==='speed'||k==='windWait'||k==='windTime'||k==='time')b[k]=clamp(v,0,k==='time'?1e7:k==='speed'?42:k==='windTime'?6:17)
      else b[k]=clamp(Math.floor(v),0,caps[k]??1e7)
    }
  }
  if(['auto','high','light'].includes(raw.detail))b.detail=raw.detail
  if(Array.isArray(raw.dives))b.dives=b.dives.map((_,i)=>Number.isInteger(raw.dives[i])?clamp(raw.dives[i],0,3):0)
  if(Array.isArray(raw.records))b.records=b.records.map((_,i)=>{
    const ms=raw.records[i]
    return Number.isSafeInteger(ms)&&ms>0&&ms<600000?ms:0
  })
  if(Array.isArray(raw.plates))b.plates=b.plates.map((_,i)=>{
    const ms=raw.plates[i]
    return Number.isInteger(ms)&&ms>=1000&&ms<=20000?ms:0
  })
  if(b.livery&&!fullGuide(b,b.livery-1))b.livery=0
  if(!shotKnown(b,b.shot))b.shot=0
  if(b.destination>=chartSites.length&&b.prizes&1<<(b.destination-chartSites.length)){
    b.destination=-1;b.pilot=false
  }
  const lane=lanes[b.destination-chartSites.length],q=raw.chase
  if(lane&&q&&q.id===lane.id&&Number.isInteger(q.cleared)&&q.cleared>=0&&q.cleared<1<<lane.guards.length){
    b.chase={id:lane.id,cleared:q.cleared,time:Number.isFinite(q.time)?clamp(q.time,0,b.time):b.time}
  }
  if(!wonRegion(b,b.figure))b.figure=0
  if(b.tier===3&&!canLaunch(b))b.tier=2
  if(Array.isArray(raw.hold)&&[3,6].includes(raw.hold.length)&&raw.hold.every(n=>Number.isInteger(n)&&n>=0)&&raw.hold.reduce((a,b)=>a+b,0)<=capacity(b)){
    // The first edition sailed with three commodities. Preserve each cargo slot.
    b.hold=b.hold.map((n,i)=>raw.hold[i]??n)
  }
  if(Array.isArray(raw.salvaged))b.salvaged=raw.salvaged.slice(0,512).filter(n=>Number.isInteger(n)&&n>=0&&n<512)
  b.rum=Math.min(b.rum,maxKits(b))
  b.hp=clamp(b.hp,1,maxHull(b));b.voyage=Math.max(1,b.voyage)
  b.tints|=1
  if(!(b.tints&1<<b.paint))b.paint=0
  if(isles.some(i=>distance(i,b)<i.r))Object.assign(b,{x:0,z:0,a:0,pilot:false,destination:-1})
  return b
}
export function journal(host){
  let storage,stored=false,data
  try{
    storage=host.localStorage
    data=JSON.parse(storage.getItem(key)||'null')
    stored=true
  }catch{}
  const book=restore(data)
  function save(){
    try{storage.setItem(key,JSON.stringify(book));stored=true}catch{stored=false}
  }
  return {book,save,get permanent(){return stored}}
}
export function visit(b,market){
  b.port=market
  if(b.stage===0&&market===0){b.stage=1;b.gold+=36}
  b.visits|=1<<market
  b.hp=maxHull(b);b.rum=maxKits(b)
}
export function marketPrice(b,id){return prices[b.port][id]}
export function trade(b,id,buy){
  const price=marketPrice(b,id)
  if(!price)return false
  if(buy?(b.hold.reduce((a,b)=>a+b,0)>=capacity(b)||price>b.gold):!b.hold[id])return false
  b.gold+=buy?-price:price;b.hold[id]+=buy?1:-1
  return true
}
export function price(b,what){
  if(what==='tier')return [165,330,canLaunch(b)?640:Infinity,Infinity][b.tier]
  if(upgrades.some(([k])=>k===what))return [66,123,194,Infinity][b[what]]
  if(/^livery[0-4]$/.test(what))return what==='livery0'||fullGuide(b,+what[6]-1)?0:Infinity
  if(/^figure[0-3]$/.test(what))return what==='figure0'||wonRegion(b,+what[6])?0:Infinity
  if(/^paint[0-5]$/.test(what)){
    const i=+what[5]
    if(b.tints&(1<<i))return 0
    return i===4&&!b.finished||i===5&&b.secrets!==255?Infinity:40
  }
  return Infinity
}
export function purchase(b,what){
  const cost=price(b,what)
  if(cost>b.gold)return false
  b.gold-=cost
  if(what.startsWith('paint')){
    b.paint=+what[5];b.tints|=1<<b.paint
  }else if(what.startsWith('livery'))b.livery=+what[6]
  else if(what.startsWith('figure'))b.figure=+what[6]
  else b[what]++
  b.hp=maxHull(b);b.rum=maxKits(b)
  return true
}
export function discoveries(bits){return bits.toString(2).replaceAll('0','').length}
export function passage(b,index){
  if(!ports[index]||index===b.port||!(b.visits&(1<<index))||b.hold.some(n=>n>0))return false
  b.port=index;portSpawn(b)
  return true
}
export function portSpawn(b){
  const i=ports[b.port]
  b.x=i.x;b.z=i.z-i.r-37;b.a=Math.PI
  b.hp=maxHull(b);b.rum=maxKits(b);b.trim=0
  b.pilot=false;b.destination=-1;b.speed=0;b.windWait=b.windTime=0;b.ward=false;b.chase=null
}
export function completeVault(b,index){
  if(b.stage!==index*2+1)return false
  b.stage++
  b.gold+=[144,209,285][index]
  b.rum=maxKits(b);b.hp=maxHull(b)
  return true
}

const routes=[...isles,...shoals,...eddies.map(e=>({...e,r:e.r*.62}))]
export function blocked(start,end,pad=7){
  const x=end.x-start.x,z=end.z-start.z,l=x*x+z*z||1
  let first=null,best=1.01
  const chart=pad>0?routes:isles
  for(const i of chart){
    if(i===end)continue
    const u=i.x-start.x,v=i.z-start.z
    const t=clamp((u*x+v*z)/l)
    if(t<.00001||t>=best)continue
    const dx=u-x*t,dz=v-z*t,limit=(i.r+pad)**2
    if(dx*dx+dz*dz>=limit)continue
    if((i.x-end.x)**2+(i.z-end.z)**2<limit)continue
    best=t;first=i
  }
  return first
}
// A* opens a ring of possible headland turns only when an obstacle cuts
// the direct course. The same fixed nodes and clearances work in each region.
const rings=new Map(routes.map(i=>[i,Array.from({length:12},(_,j)=>{
  const a=TAU*j/12,r=i.r+30
  return {x:i.x+sin(a)*r,z:i.z+cos(a)*r}
})]))
export function course(start,end){
  if(!end)return []
  if(!blocked(start,end,16))return [end]
  const open=[{pos:start,cost:0,rank:0}],costs=new Map([[start,0]])
  while(open.length){
    let j=0
    for(let i=1;i<open.length;i++)if(open[i].rank<open[j].rank)j=i
    const current=open[j],at=current.pos
    open[j]=open[open.length-1];open.pop()
    if(current.cost!==costs.get(at))continue
    const hit=blocked(at,end,16)
    if(!hit){
      const path=[end]
      for(let n=current;n.prev;n=n.prev)path.unshift(n.pos)
      return path
    }
    const around=[hit]
    // Two adjacent coastlines can mask each other's tangent points.
    for(let i=0;i<around.length&&i<4;i++)for(const p of rings.get(around[i])){
      const cost=current.cost+distance(at,p)
      if(cost>= (costs.get(p)??Infinity)-.01)continue
      const obstruction=blocked(at,p,16)
      if(obstruction){
        if(!around.includes(obstruction))around.push(obstruction)
        continue
      }
      if(routes.some(o=>(p.x-o.x)**2+(p.z-o.z)**2<(o.r+16)**2))continue
      costs.set(p,cost)
      open.push({pos:p,prev:current,cost,rank:cost+distance(p,end)})
    }
  }
  return [end]
}
