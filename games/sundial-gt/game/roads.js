// Metres in island coordinates. All ribbons, directions and checkpoints use
// the same sampled centrelines that drive the terrain and tyre model.
import {paths, firstTrail, firstOuter, landmarks, start, gates, nearest, mix, clamp, wrap} from './island.js'
import {stops} from './archipelago.js'
import {trails} from './trails.js'

export const lookout = [-392, -349, 'Copper Point']
export const places = [...landmarks, lookout, ...trails.map(t=>t.hideaway)]
export const destinations=[...places,...stops]
export const found=(g,i)=>i<8?!!(g.stamps&(1<<i)):i===8?g.secret:i<11?!!(g.hollows&(1<<(i-9))):!!(g.log?.views&(1<<(i-11)))
export const visible=(g,i)=>i<8||i>=11||found(g,i)||i===8&&!!(g.stamps&32)
export const radius=i=>i<8?36:i===8?18:i<11?14:33
export const views = bits => bits.toString(2).split('1').length - 1
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
export const bearing = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1])
export const metres = n => n >= 1000 ? (n/1000).toFixed(2)+' km' : Math.round(n)+' m'
export const formatTime = n => n.toFixed(2)+' s'

function index(road, point, first=0) {
  const line = paths[road].p
  let best = Infinity, k = first
  for (let i=first; i<line.length; i++) {
    const d = distance(line[i], point)
    if (d < best) { best = d; k = i }
  }
  return k
}

function part(road, from, to, first=0) {
  const a = index(road, from, first), b = index(road, to, first), p = paths[road].p
  return a < b ? p.slice(a, b+1) : p.slice(b, a+1).reverse()
}

export function ribbon(points) {
  const p = [], s = []
  let length = 0
  for (const pos of points) {
    const step = p.length ? distance(p.at(-1), pos) : 0
    if (p.length && step < .02) continue
    length += step
    p.push(pos)
    s.push(length)
  }
  return {p, s, length}
}

export function at(route, metres) {
  const {p, s, length} = route
  if (metres <= 0) return p[0]
  if (metres >= length) return p.at(-1)
  let lo = 0, hi = p.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (s[mid] <= metres) lo = mid
    else hi = mid
  }
  const t = (metres - s[lo]) / (s[hi] - s[lo])
  return [mix(p[lo][0],p[hi][0],t), mix(p[lo][1],p[hi][1],t)]
}

export function poseAt(route, s) {
  const [x,z] = at(route,s)
  return [x,z,bearing(at(route,s-3),at(route,s+4))]
}

// Nearest point on a limited strip of road. Limiting the search prevents
// snapping to a later leg of a tour at a crossing or near a hairpin.
export function project(route,x,z,around=-1) {
  const {p,s} = route
  let k = 0, best = Infinity, along = 0
  const lo = around < 0 ? 0 : Math.max(0,around-14)
  const end = around < 0 ? p.length-1 : Math.min(p.length-1,around+15)
  for (let i=lo; i<end; i++) {
    const a=p[i], b=p[i+1], u=x-a[0], v=z-a[1], dx=b[0]-a[0], dz=b[1]-a[1]
    const f=clamp((u*dx+v*dz)/(dx*dx+dz*dz))
    const d=(u-f*dx)**2+(v-f*dz)**2
    if (d < best) { best=d; k=i; along=mix(s[i],s[i+1],f) }
  }
  if (p.length === 1) best=(x-p[0][0])**2+(z-p[0][1])**2
  return {s:along, d:Math.sqrt(best), i:k}
}

// The beacon stands slightly off the road centre. Guide the player to the
// painted centre of the ring for the accuracy bonus, not the nearest sample.
function sprint(){
  const road=ribbon(part(0,start,gates[2]))
  const [x,z]=road.p.at(-1),[gx,gz]=gates[2]
  return ribbon(road.p.map(([u,v],i)=>{
    const f=clamp(1-(road.length-road.s[i])/26)
    return [u+(gx-x)*f,v+(gz-z)*f]
  }))
}
export const trailRoads=trails.map((t,i)=>{
  const road=ribbon(paths[firstTrail+i*2].p)
  road.crests=t.jumps.map(([x,z])=>project(road,x,z).s)
  road.bends=t.bends.map(([x,z,pace])=>{
    const s=project(road,x,z).s
    const side=Math.sign(wrap(poseAt(road,s+10)[2]-poseAt(road,s-10)[2]))
    return {s,side,pace}
  })
  road.forks=[t.fork[0],t.fork.at(-1)].map(([x,z])=>project(road,x,z).s)
  return road
})
export const sunRoad = sprint()
export const sunChecks = gates.map(([x,z])=>project(sunRoad,x,z).s)
export const cableRoad = ribbon(part(2,landmarks[2],landmarks[3]))
export const tourRoad = ribbon([
  ...part(0,start,[-354,143]),
  ...part(2,[-354,143],[147,15]),
  ...paths[9].p.slice().reverse(),
  ...part(0,[299,-72],[316,-107]),
  ...paths[1].p,
  ...part(0,[-305,-193],[220,-345],120),
  ...part(0,[220,-345],start)
])

// A single free-drive tour, with no timer. Each view is reached from a
// different direction. The final stamp is followed by the ride home.
export const tourOrder = [1,0,4,3,2,5,6,7]
export const tourStops = tourOrder.map(i => i===7 ? tourRoad.length :
  project(tourRoad,landmarks[i][0],landmarks[i][1]).s)

let graph
function network() {
  if (graph) return graph
  const nodes = new Map()
  function get(p) {
    const key=Math.round(p[0]*100)+','+Math.round(p[1]*100)
    if (!nodes.has(key)) nodes.set(key,{p,links:[]})
    return nodes.get(key)
  }
  const roads=paths.map(({p})=>p.map(get))
  for (const [id,line] of roads.entries()) {
    // A loose downhill shortcut should never be the default way to town.
    const weight=paths[id].fork?3:id>=firstTrail&&id<firstOuter?1.85:paths[id].kind&&id>=firstOuter?1.16:1
    for(let i=1; i<line.length; i++) {
      const a=line[i-1], b=line[i], len=distance(a.p,b.p)*weight
      a.links.push([b,len])
      b.links.push([a,len])
    }
  }
  graph=roads
  return graph
}

function nodeAt(point) {
  const {route}=nearest(point[0],point[1],true)
  return network()[route][index(route,point)]
}

// Uniform-cost search runs on selection or when a driver actually misses a
// turn. Nothing in the physics loop needs to search the entire road network.
export function directions(from,to) {
  const start=nodeAt(from), end=nodeAt(to)
  const costs=new Map([[start,0]]), previous=new Map()
  const open=new Set([start])
  while (open.size) {
    let node, low=Infinity
    for(const n of open) if(costs.get(n)<low){node=n; low=costs.get(n)}
    if(node===end) break
    open.delete(node)
    for (const [next,cost] of node.links) {
      const alt=low+cost
      if(alt >= (costs.get(next)??Infinity)) continue
      costs.set(next,alt)
      previous.set(next,node)
      open.add(next)
    }
  }
  if(!costs.has(end)) return null
  const p=[]
  for(let n=end; n; n=previous.get(n)) p.push(n.p)
  return ribbon(p.reverse())
}

export function guide(route,goal=-1,tour=false) {
  return {route,goal,tour,i:0,s:0,d:0,stop:0,reroute:0,arrows:[],turn:0,wrong:false,until:0}
}

export function trackRoute(g,nav,force=false) {
  const r=nav.route
  // A driver can route back to a start from halfway along that very trail.
  // Once the entrance is reached, stop projecting against the inbound leg.
  let q=project(nav.entry||r,g.x,g.z,nav.offroad!=null?-1:nav.i)
  if(nav.entry&&q.d<9&&nav.approach-q.s<8){
    nav.entry=null
    nav.route=trailRoads[nav.offroad]
    nav.approach=0
    return trackRoute(g,nav,true)
  }
  nav.i=q.i; nav.d=q.d; nav.s=q.s
  if (g.t<nav.until && !force) return
  nav.until=g.t+.075
  if(nav.offroad!=null&&q.d>12){
    nav.arrows.length=0;nav.wrong=false
    return
  }
  const target=at(r,q.s+clamp(g.speed*.95,12,33))
  nav.turn=wrap(Math.atan2(target[0]-g.x,target[1]-g.z)-g.a)
  nav.wrong=Math.abs(nav.turn)>1.92 && r.length-q.s>9
  nav.arrows.length=0
  // World-locked spacing avoids the illusion of markers moving with the car.
  for(let m=Math.ceil((q.s+4)/14)*14;m<Math.min(r.length-3,q.s+96);m+=14){
    nav.arrows.push([...poseAt(r,m),m])
  }
}

export function trailGuide(index,from){
  const road=trailRoads[index]
  const inbound=from&&directions(from,road.p[0])
  const entry=inbound?.length>=8?inbound:null
  const route=entry?ribbon([...entry.p,...road.p]):road
  return {...guide(route),offroad:index,entry,approach:entry?.length||0}
}

export function navigate(g,goal) {
  const route=directions([g.x,g.z],destinations[goal])
  g.nav=route ? guide(route,goal) : null
  if(g.nav) trackRoute(g,g.nav,true)
}
