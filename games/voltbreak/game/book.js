import {jobs,tally,districts} from './jobs.js'
import {rx} from './ride.js'
export const storage='alt.voltbreak.dispatch.1'
export const gear=[
 ['Relay','Balanced lift, steering and speed.',0],
 ['Spool','Catch cables 4.4 m earlier.',3],
 ['Silk','Slower descent and sharper turns.',10],
 ['Ratchet','More sprint speed. Wider turns.',17]]
export const colours=['Signal','Lagoon','Sakura','Ultraviolet','Amber','Static','Polar','Eclipse']
export const trials=[
 ['Ticket punch','The last train is taking every shift home. Carry eight tickets across the carriages.','tmxtunjsmvt','stamp',8],
 ['Seed bomber','Stay aloft through four thermal columns. Scatter the city’s first spring seeds.','pfghpvdlpfup','thermal',4],
 ['Footwork','Kick off the six painted faces of the rebuilt forge.','wrctagrwcow','kick',6],
 ['Double vision','Follow the solar sights through five sets of moving mirrors.','jqisqkgiqvw','thread',5],
 ['After party','A rooftop exhibition. Show the night market seven complete rolls before landing.','gnlsgvtpfgaw','trick',7],
 ['Storm chase','The pressure wave is coming. Beat Lo across the reservoir.','xgikufqdwptm','race',1],
 ['Pitch perfect','Strike the bright zone on five high-wire releases.','kagisjwaxqis','snap',5],
 ['Still airborne','One last lap of the whole city for the crews who held it together.','tpwagifoqumnkvcrsixg','race',1]
].map(([name,brief,code,key,n],i)=>({name,id:48+i,brief,district:i,i:6,trial:true,speaker:'Lo',routes:[code,code,code,code,code],goal:{key,n},star:{key:'clean',n:1},outcome:i===7?'All eight night rides. Your line is painted on every tram. A child with a second-hand spool is already trying to beat it.':'A new route opens on the night timetable. Your best time is now the one to chase.'}))
export const all=[...jobs,...trials]
export function fresh(){
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 return {prefs:{sfx:true,music:true,buzz:false,reduced,guide:true,ghost:true,left:false,relaxed:false},
   suit:0,gear:0,focus:0,done:{},votes:{},check:{},tips:{}}
}
export function available(b,id){
 if(!Number.isInteger(id)||id<0||id>=all.length)return false
 if(id>=48)return !!b.done[47]&&(id!==55||trials.slice(0,7).every(j=>b.done[j.id]))
 if(!jobs[id])return false
 if(b.done[id]||id===0)return true
 const i=id%6,h=id-i
 if(i===3)return !!b.done[h+1]
 if(i===4)return !!(b.done[h+2]&&b.done[h+3])
 return !!b.done[id-1]
}
export const cleared=b=>jobs.filter(j=>b.done[j.id]).length
export const stars=b=>Object.values(b.done).reduce((n,o)=>n+o.badges,0)
export function next(b){
 if(available(b,b.focus)&&!b.done[b.focus])return b.focus
 return all.find(j=>available(b,j.id)&&!b.done[j.id])?.id??b.focus
}
// Compare each tab's edits with what that tab last saw. A muted stale title
// must not erase a fresh relay or resurrect a checkpoint after From start.
const baseline=new WeakMap()
const remember=b=>baseline.set(b,JSON.parse(JSON.stringify(b)))
export function read(store){
 const b=fresh()
 try{
   const raw=JSON.parse((store||localStorage).getItem(storage))
   if(!raw){remember(b);return b}
   for(const k in b.prefs)if(typeof raw.prefs?.[k]==='boolean')b.prefs[k]=raw.prefs[k]
   const valid=n=>Number.isFinite(n)&&n>=0
   for(const j of all){
      const id=j.id,r=raw.done?.[id],s=raw.check?.[id]
      if(r&&valid(r.best)&&Number.isInteger(r.badges)&&r.badges>=1&&r.badges<=3)b.done[id]={best:r.best,badges:r.badges,paths:r.paths&3,score:valid(r.score)?r.score:0}
      if(!j.trial&&s&&Number.isInteger(s.sector)&&s.sector>=1&&s.sector<=3&&valid(s.time)&&valid(s.score)&&valid(s.tries)&&available(b,id)){
        const counts={}
        for(const k of ['stamp','glide','wall','brush','kick','snap','swing','thermal','trick','thread','skim','vault'])if(valid(s.counts?.[k]))counts[k]=s.counts[k]
        b.check[id]={sector:s.sector,branch:s.branch===1?1:0,time:s.time,score:s.score,tries:s.tries,counts}
      }
      if([0,1].includes(raw.votes?.[id])&&id<8)b.votes[id]=raw.votes[id]
   }
   if(Number.isInteger(raw.focus)&&available(b,raw.focus))b.focus=raw.focus
   if(Number.isInteger(raw.gear)&&gear[raw.gear]?.[2]<=cleared(b))b.gear=raw.gear
   if(Number.isInteger(raw.suit)&&raw.suit>=0&&raw.suit<=7&&raw.suit*6<=cleared(b))b.suit=raw.suit
   for(const key of ['jump','wing','cable','snap','wall','trick','fork','gust','panel','bridge','gate','vent'])if(raw.tips?.[key])b.tips[key]=true
 }catch{}
 remember(b)
 return b
}
export function save(b,store,intent){
 try{
    const base=store||localStorage
    // A second local tab may have set a better route or a first civic vote.
    const old=read(base),prev=baseline.get(b)||fresh()
    // Scores, first votes and tutorials are monotonic. Settings and relay
    // positions are independent, including a deliberate restart of a job.
    Object.assign(b.tips,old.tips)
    for(const name of ['gear','suit','focus'])if(b[name]===prev[name])b[name]=old[name]
    for(const name in b.prefs)if(b.prefs[name]===prev.prefs[name])b.prefs[name]=old.prefs[name]
    for(const {id} of jobs){
       if(intent===id||JSON.stringify(b.check[id])!==JSON.stringify(prev.check[id]))continue
       if(!old.check[id])delete b.check[id]
       else if(JSON.stringify(old.check[id])!==JSON.stringify(b.check[id]))b.check[id]=old.check[id]
    }
    for(let k in old.done){
      const was=old.done[k],r=b.done[k]
      if(!r)b.done[k]=was
      else{r.best=Math.min(r.best,was.best);r.paths|=was.paths;r.badges=Math.max(r.badges,was.badges);r.score=Math.max(r.score,was.score)}
    }
    Object.assign(b.votes,old.votes)
    base.setItem(storage,JSON.stringify(b))
    remember(b)
    return true
 }catch{return false}
}
export function checkpoint(job){
 return {sector:job.trial?3:0,time:0,score:0,tries:0,counts:{},branch:0}
}
export function finish(b,p,progress){
 const {job,sector,roofs}=p.course
 const id=job.id
 const run={...progress,time:progress.time+p.time,score:progress.score+p.score,counts:{...progress.counts}}
 for(const [k,n] of Object.entries(p.counts))run.counts[k]=(run.counts[k]||0)+n
 if(!sector)run.branch=p.x>=rx(roofs[roofs.length-1],p.time)?1:0
 if(sector<3){
    run.sector=sector+1
    b.check[id]=run
    return run
 }
 const star=job.star,prev=b.done[id],stunt=tally(star.key,run.counts,run.time,p.par||Infinity,run.tries)>=star.n
 const badges=1+(job.trial?run.counts.stamp>=(job.id===48?10:6):stunt)+(job.trial?!run.tries:star.key==='clean'?run.counts.stamp>=13:!run.tries)
 b.done[id]={badges:Math.max(badges,prev?.badges||0),best:Math.min(run.time,prev?.best||Infinity),paths:(prev?.paths||0)|(1<<run.branch),score:Math.max(run.score,prev?.score||0)}
 if(job.i===5&&b.votes[job.district]==null)b.votes[job.district]=run.branch
 delete b.check[id]
 b.focus=next(b)
 return {...run,complete:true,first:!prev,badges,stunt,pb:!prev||run.time<prev.best}
}
// A personal best per checkpoint, recorded at 10 samples per second.
// The same compact path stores body actions. No key logs or external identifiers.
export class Trace{
 constructor(){this.rows=[]}
 push(p){
    if(this.rows.length>=1800||this.rows.length>p.time*10)return
    this.rows.push([p.x,p.y,p.z,p.stride%1,p.wing,p.wall,p.ground,p.roll])
 }
 pack(){
   const buf=new ArrayBuffer(this.rows.length*10),v=new DataView(buf)
   this.rows.forEach(([x,y,z,stride,wing,wall,ground,roll],j)=>{
     const i=10*j
     v.setInt16(i,x*100);v.setInt16(i+2,y*100);v.setUint16(i+4,z*32)
     v.setUint8(i+6,stride*255);v.setUint8(i+7,wing*255)
     v.setUint8(i+8,ground?4:wall+1);v.setInt8(i+9,roll*19)
   })
   return btoa(String.fromCharCode(...new Uint8Array(buf)))
 }
 save(key,time){
    try{
      if(this.rows.length===1800)return
      const old=JSON.parse(localStorage.getItem(storage+key))
      if(!old||old.time>time)localStorage.setItem(storage+key,JSON.stringify({time,data:this.pack()}))
    }catch{}
 }
 static load(key){
   try{
      const {data}=JSON.parse(localStorage.getItem(storage+key))
      if(!data||data.length>24500)return
      const v=new DataView(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
      const t=new Trace()
      for(let i=0;i<v.byteLength;i+=10){
        let flag=v.getUint8(i+8)
        t.rows.push([v.getInt16(i)/100,v.getInt16(i+2)/100,v.getUint16(i+4)/32,v.getUint8(i+6)/255,v.getUint8(i+7)/255,flag===4?0:flag-1,flag===4,v.getInt8(i+9)/19])
      }
      return t
   }catch{}
 }
 at(time){
   const i=Math.floor(time*10),a=this.rows[i],b=this.rows[i+1]
   if(!a||!b)return
   const t=time*10-i,q=a.map((n,i)=>n+(b[i]-n)*t)
   return {x:q[0],y:q[1],z:q[2],stride:q[3],wing:q[4],wall:a[5],ground:a[6],roll:a[7],vx:10*(b[0]-a[0]),vy:10*(b[1]-a[1])}
 }
}
