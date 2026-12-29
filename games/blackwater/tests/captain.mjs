import {newGame,navigate,tick,offer,commit} from '../game/voyage.js'
import {trade,purchase,completeVault,defaults,visit,maxHull} from '../game/log.js'
import {repair} from '../game/battle.js'
import {clamp,bearing,distance,wrap,ports} from '../game/sea.js'
import {pathToFileURL} from 'node:url'

export function guide(g,id,cycles=60*155){
  navigate(g,id)
  g.auto=true;g.moored=!!offer(g)
  const stage=g.b.stage
  for(let i=0;i<cycles;i++){
    const attack=!g.auto&&g.goal?.kind
    if(g.p.hp<maxHull(g.b)*.51)repair(g)
    const grip=g.foes.some(e=>e.grip)
    tick(g,{fire:!!attack&&!grip,trim:grip?2:attack?0:undefined,boost:grip})
    if(g.outcome||g.b.stage>stage||(!g.auto&&offer(g)&&(!g.goal?.kind||!attack)))break
  }
  commit(g)
  return g
}
export function raceInput(g){
  const p=g.p
  const o=g.gates[g.passed]
  if(!o)return {}
  return {turn:clamp(wrap(bearing(p,o)-p.a)*2.7,-1,1)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const b=defaults()
  let g=newGame(b)
  for(const id of [0,null,0,null,3,null,3,null,null,2,null]){
    guide(g,id)
    console.log('goal',id,'stage',b.stage,'t',g.age.toFixed(1),Math.round(g.p.x),Math.round(g.p.z),g.p.hp,b.gold,g.goal?.name,'auto',g.auto,g.outcome,offer(g)?.name)
    if(g.outcome)break
    const q=offer(g)
    if(q?.type){
      visit(b,q.market)
      for(const what of ['tier','guns','crew'])purchase(b,what)
      Object.assign(g.p,{tier:b.tier,hp:b.hp})
    }else if(q){completeVault(b,(b.stage-1)/2);g=newGame(b)}
  }
  const r=newGame(b,'race')
  while(!r.outcome)tick(r,raceInput(r))
  console.log('race',r.outcome,r.passed,r.clock)
}
