import {match,advance,afterGoal} from '../game/league.js'
import {dist,sideOf} from '../game/ball.js'
import {STEP} from '../game/rules.js'
import {pathToFileURL} from 'node:url'
export function pilot(m,strategy='wing'){
 const p=m.players[m.active],b=m.ball,peer=m.players[m.active^1]
 const foes=m.players.slice(2),near=dist(foes[0],p)<dist(foes[1],p)?foes[0]:foes[1]
 if(strategy==='idle')return {}
 if(strategy==='chase')return {x:b.owner!==p.slot?b.x-p.x:0,z:b.owner!==p.slot?b.z-p.z:-1,shoot:b.owner===p.slot&&p.z<-6,tackle:b.owner!==p.slot&&dist(b,p)<2.48}
 if(strategy==='spam')return {shoot:true,tackle:true,z:-1}
 if(b.owner===p.slot){
  const goalie=foes[0].z<foes[1].z?foes[0]:foes[1]
  const aim=goalie.x>0?-.85:.85
  const wing=p.x>near.x?1:-1
  if(p.charge>0||p.held>.14&&p.z<-4.3&&Math.abs(p.x)<6.5){
   const rail=(strategy==='bank'||strategy==='wing'&&m.rule===1)&&Math.abs(p.x)>1.6
   const target=rail?Math.sign(p.x)*1.34:aim
   const want=strategy==='tap'?0:strategy==='power'?.75:rail?.6:dist(p,near)<2.86?.04:.48
   return p.charge+1e-6<want?{x:-p.x*.12,z:-1,hold:true,aim:target}:{shoot:true,aim:target}
  }
  if(p.held>.17&&peer.z<p.z-.5&&dist(near,p)<4.8&&Math.min(...foes.map(f=>dist(peer,f)))>2.2)return {pass:true}
  return {x:dist(near,p)<2.84&&Math.abs(p.x)<4.5?wing*.74:-p.x*.13,z:-1,dash:dist(near,p)<4.2&&!p.cool}
 }
 if(sideOf(b.last)===0&&m.target===p.slot)return {}
 if(dist(peer,b)+3.8<dist(p,b)&&m.tick%5===0)return {pass:true}
 const x=b.x+b.vx*.122-p.x,z=b.z+b.vz*.133-p.z+.4,d=Math.hypot(x,z)
 return {x:x/(d||1),z:z/(d||1),tackle:d<2.69&&b.owner>=0,dash:d>8}
}
export function play(spec,strategy='wing'){
 let m=match(spec)
 while(!m.ended&&m.t<(spec.seconds||60)+60){
  const u=pilot(m,strategy)
  for(let i=0;i<5;i++){
   advance(m,u)
   u.pass=u.shoot=u.tackle=u.dash=false
   if(m.scorer>=0){afterGoal(m);break}
  }
  m.events.length=0
 }
 return m
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)for(let q of [.18,.62,1])for(let strategy of ['idle','spam','chase','tap','power','bank','wing']){
 const scores=[],logs=[]
 for(let j=0;j<8;j++){
  const g=play({seed:j+1,arena:j,style:j,difficulty:q,seconds:60},strategy)
  scores.push(g.score.join('-'));logs.push(g.stats)
 }
 const sum=(i,k)=>logs.reduce((a,b)=>a+b[i][k],0)
 console.log(q,strategy,scores.join(' '),'shots',sum(0,'shots'),sum(1,'shots'),'passes',sum(0,'passes'),sum(1,'passes'),'steals',sum(0,'steals'),sum(1,'steals'))
}
