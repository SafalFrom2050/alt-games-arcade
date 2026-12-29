import {eventAt,isFlight,isTrail,trackLane,isJaw,chart,voyage,journeyStep,releaseRange} from '../game/voyage.js'
import {logbook} from '../game/atlas.js'
export function pilot(g,branch=0,strategy='clean'){
 const h=g.run,k=eventAt(g),c=k?.c,r=g.path.b.pace+5
 let down=true,steer=0,trick=false
 if(c==='s'){
    const a=h.act,idx=a?.index||0,o=k.cues[idx]
    if(o){
      const dist=(o.loc-g.s)/r
      if(strategy==='clean'){
         if(o.action===0||o.action===2)down=!o.high||dist>.84
         if([1,3,6].includes(o.action))down=dist>.17||!!a?.sent
         if(o.action===4)down=dist>.24
      }
      steer=Math.max(-1,Math.min(1,4*(o.x-g.x)-.22*g.vx))
    }
 }else if(c){
   const gap=k.at-g.s
   let aim=c==='x'?(branch?.55:-.55):isTrail(c)?trackLane(k,g.s+g.v*.139):k.lane
   if(strategy==='blind')aim=isJaw(c)?k.side*-.67:0
   if(strategy==='steer'&&c==='g')aim=-.57*k.side
   steer=Math.max(-1,Math.min(1,3.36*(aim-g.x)-.16*g.vx))
   if(strategy==='tap')down=(g.time*2%1)<.72
   if(strategy==='clean'){
     if(g.air&&!g.grind){
        down=g.flight>('waf'.includes(c)?(k.target-g.launch)/r+.33:c==='t'?.26:.56)
        trick=down&&g.down&&g.flight>=.35&&g.flight<.68
     }else if(!h.tried&&!h.good){
        if(isFlight(c)&&gap<r*.09)down=false
        if(c==='p'&&gap<r*.08)down=false
        if(c==='g'&&gap<r*.55)down=false
        if(c==='r'&&gap<r*.21)down=false
     }
   }
 }
 return {down,steer:down?steer:0,trick,up:g.down&&!down}
}
export function simulate(id,branch,board=0,tool=0,strategy='clean',start=0){
 const g=voyage(chart(id),board,tool,start)
 const h=g.run,miss=[],parts=[]
 let t=0,d=0,input
 while(!g.result&&g.time<280){
   const m=h.miss,part=h.part,k=eventAt(g)
   if(!(d++%4))input=pilot(g,branch,strategy)
   journeyStep(g,input)
   input.up=false;input.trick=false;g.events.length=0
   if(h.miss!==m)miss.push([k.c,k.part,k.i,+g.time.toFixed(2),+g.x.toFixed(2)])
   if(part!==h.part||g.result){parts.push(g.time-t);t=g.time}
 }
 return {win:g.result==='crown',id,branch,actual:h.branch,board,tool,reason:g.reason,time:g.time,notes:h.secret,parts,miss,skills:h.uses}
}
if(process.argv[1]?.endsWith('flight.mjs')){
 const totals=[]
 for(const strat of ['clean','steer','tap','blind']){
   for(const board of strat==='clean'?[0,1,2]:[0]){
     const runs=[],chosen=[]
     for(let id=0;id<logbook.length;id++){
       const row=[0,1].map(b=>simulate(id,b,board,board===2?5:0,strat))
       runs.push(...row);chosen.push(row.sort((a,b)=>a.time-b.time)[0])
     }
     let ok=runs.filter(q=>q.win),miss=runs.flatMap(q=>q.miss)
     console.log(strat,board,ok.length,'wins of',runs.length,'wrong turn',runs.filter(q=>q.actual!==q.branch).length,'misses',miss.length,'fast',chosen.reduce((s,r)=>s+r.time,0).toFixed(2))
     if(strat==='clean'){
        console.log('by zone',Array.from({length:8},(_,i)=>Math.round(chosen.slice(8*i,8*i+8).reduce((s,r)=>s+r.time,0))).join(' '))
        console.log("Notes",Math.min(...runs.map(q=>q.notes)),runs.filter(q=>q.notes<2).map(q=>q.id+"-"+q.branch))
        if(miss.length)console.log(miss.slice(0,6),Object.entries(Object.groupBy(miss,m=>m[0])).map(([k,v])=>k+' '+v.length).join(','))
        if(ok.length!==runs.length)console.log(runs.filter(q=>!q.win).slice(0,2))
     }else if(ok.length)console.log('passes',ok.map(r=>r.id).join(','))
   }
 }
}
