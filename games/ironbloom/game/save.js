import {book,frames,grafts,next,unlocked} from './book.js'
export const KEY='alt.ironbloom.basin.v1'
const defaults={mute:false,music:true,effects:true,haptics:false,reduce:false,assist:false,quality:'auto',south:false}
const clamp=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n?v:0
export function restore(src,reduce=false){
 const s={records:{},hard:{},gear:{frame:[0],graft:[0]},frame:0,graft:0,checkpoint:null,
  selected:0,endings:[],settings:{...defaults,reduce},intro:false,wake:0,last:0}
 if(!src||typeof src!=='object')return s
 for(const [k,v] of Object.entries(src.settings||{})){
  if(k==='quality'){if(['fine','auto','eco'].includes(v))s.settings[k]=v}
  else if(Object.hasOwn(defaults,k)&&typeof v==='boolean')s.settings[k]=v
 }
 for(const k of ['records','hard']){
  for(const {id} of book){
    const r=src[k]?.[id];if(!r||!(r.stars>=1))continue
    if(k==='records'&&!unlocked(s.records,id)||k==='hard'&&!s.records[id])continue
    s[k][id]={stars:clamp(r.stars,3)||1,time:Number.isFinite(r.time)?Math.max(0,r.time):0,parts:clamp(r.parts,8),best:clamp(r.best,9999)}
  }
 }
 for(const k of ['frame','graft']){
  const arr=k==='frame'?frames:grafts
  if(Array.isArray(src.gear?.[k]))s.gear[k]=[...new Set([0,...src.gear[k].map(x=>clamp(x,arr.length-1))])]
  if(s.gear[k].includes(src[k]))s[k]=src[k]
 }
 if(src.records&&s.records[62]){
  s.endings=[0,1].filter(i=>Array.isArray(src.endings)&&src.endings.includes(i))
  s.wake=clamp(src.wake,Number.MAX_SAFE_INTEGER)
 }
 s.last=clamp(src.last,Number.MAX_SAFE_INTEGER)
 s.selected=unlocked(s.records,clamp(src.selected,62))?clamp(src.selected,62):0
 s.intro=!!(s.records[0]||src.intro)
 const p=src.checkpoint
 if(p&&Number.isInteger(p.level)&&unlocked(s.records,p.level)&&Number.isInteger(p.phase)&&p.phase>0&&p.phase<book[p.level].phrases.length&&s.gear.frame.includes(p.frame)&&s.gear.graft.includes(p.graft)&&Number.isFinite(p.hull)){
  s.checkpoint={level:p.level,phase:p.phase,frame:p.frame,graft:p.graft,assist:!!p.assist,hull:p.hull}
  for(const key of ['elapsed','time','perfect','evades','damage','parts','blooms','blows','best','banked','parries','links','vents','pollen'])
    s.checkpoint[key]=Number.isFinite(p[key])?Math.max(0,p[key]):0
 }
 return s
}
export function bank(s){
 const wins=Object.values(s.records).reduce((n,r)=>n+2+r.stars,0)+Object.keys(s.hard).length*2
 const spent=s.gear.frame.reduce((n,i)=>n+frames[i][2],0)+s.gear.graft.reduce((n,i)=>n+grafts[i][2],0)
 return Math.max(0,wins-spent)
}
export function buy(s,k,i){
 const arr=k==='frame'?frames:grafts
 if(!arr[i])return false
 if(!s.gear[k].includes(i)){
  if(bank(s)<arr[i][2])return false
  s.gear[k].push(i)
 }
 s[k]=i;return true
}
export function record(s,g){
 const id=g.level,old=bank(s)
 const stars=1+Number(g.parts>=g.phases)+Number(g.damage===0)
 if(g.mode==='story'||g.mode==='iron'){
  const ledger=g.hard?s.hard:s.records,r=ledger[id]
  ledger[id]={stars:Math.max(r?.stars||0,stars),time:Math.min(r?.time||Infinity,g.elapsed),parts:Math.max(r?.parts||0,g.parts),best:Math.max(r?.best||0,g.best)}
  if(g.mode==='story'&&s.checkpoint?.level===id)s.checkpoint=null
  if(!g.hard){const i=next(s.records,id);s.selected=i<0?id:i}
 }
 return {stars,gain:bank(s)-old}
}
export function savegame(){
 let raw,ok=true
 try{raw=JSON.parse(localStorage.getItem(KEY))}catch{ok=false}
 const data=restore(raw,matchMedia('(prefers-reduced-motion: reduce)').matches)
 let baseline=JSON.parse(JSON.stringify(data))
 // A settings-only save can never claim ownership of another tab's duel.
 // Keep an explicit generation for each deliberately started story attempt.
 function save(intent='merge',owner=data.last){
   try{
    let fresh
    try{fresh=JSON.parse(localStorage.getItem(KEY)||'null')}catch{fresh=null}
    if(fresh){
     const s=restore(fresh)
     data.intro=data.intro||s.intro
     for(const k of Object.keys(defaults))if(data.settings[k]===baseline.settings[k])data.settings[k]=s.settings[k]
     for(const k of ['frame','graft'])if(data[k]===baseline[k])data[k]=s[k]
     const stale=s.last!==owner||JSON.stringify(s.checkpoint)!==JSON.stringify(baseline.checkpoint)
     const keepRemote=intent!=='start'&&(stale||(intent==='merge'&&JSON.stringify(baseline.checkpoint)===JSON.stringify(restore(data).checkpoint)))
     if(keepRemote){
       data.checkpoint=s.checkpoint
       data.last=s.last
       if(stale||data.selected===baseline.selected)data.selected=s.selected
     }
     if(intent==='start')data.last=Math.max(s.last+1,Date.now())
     for(const k of ['records','hard'])for(const [i,r] of Object.entries(s[k])){
       const p=data[k][i]
       if(!p)data[k][i]=r
       else{p.stars=Math.max(p.stars,r.stars);p.time=Math.min(p.time||Infinity,r.time||Infinity);p.best=Math.max(p.best,r.best);p.parts=Math.max(p.parts,r.parts)}
     }
     for(const k of ['frame','graft'])data.gear[k]=Array.from(new Set([...data.gear[k],...s.gear[k]]))
     data.endings=Array.from(new Set([...data.endings,...s.endings]));data.wake=Math.max(data.wake,s.wake)
    }
    if(!fresh&&intent==='start')data.last=Date.now()
    const value=JSON.stringify(data)
    localStorage.setItem(KEY,value);baseline=restore(JSON.parse(value));ok=true
   }catch{ok=false}
 }
 save()
 return {data,save,get ok(){return ok}}
}
