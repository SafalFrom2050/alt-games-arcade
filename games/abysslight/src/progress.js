import {charts,rigs,isPod,seas,unlocked} from './atlas.js'
import {dive} from './dive.js'
export const key='alt.abysslight.pelagic.v1'
const defaults={sound:true,score:true,effects:true,vibrate:true,motion:false,relaxed:false,compact:false}
const clean=r=>({bonus:!!r.bonus,secret:!!r.secret,clean:!!r.clean,quiet:!!r.quiet,best:Number.isFinite(r.best)&&r.best>0?r.best:9999,runs:Number.isInteger(r.runs)?r.runs:1})
export function progress(raw,reduce=false){
 const options={...defaults,motion:reduce}
 const save={options,rig:0,records:{},ending:'',selected:0,mid:null}
 try{
   if(!raw)return save
   let s=JSON.parse(raw)
   for(let k in options)if(typeof s?.options?.[k]==='boolean')options[k]=s.options[k]
   for(let c of charts)if(s.records?.[c.id]&&typeof s.records[c.id]==='object')save.records[c.id]=clean(s.records[c.id])
   if(rigs[s.rig]&&count(save)>=rigs[s.rig][2]*5)save.rig=s.rig
   if(Number.isInteger(s.selected)&&unlocked(s.selected,save))save.selected=s.selected
   if(['harbor','crossing','chorus'].includes(s.ending))save.ending=s.ending
   if(s.mid&&unlocked(s.mid.id,save))save.mid=restore(s.mid)
 }catch{}
 return save
}
function restore(m){
 const {id,rig,relaxed}=m
 if(!Number.isInteger(id)||!charts[id]||!Number.isInteger(rig)||!rigs[rig]||typeof relaxed!=='boolean')return null
 const g=dive(id,rig,relaxed)
 for(const k of Object.keys(g))if(typeof g[k]==='number'&&!Number.isFinite(m[k]))return null
 if(!Array.isArray(m.danger)||g.danger.length!==m.danger.length||m.hull<=0||m.oxygen<=0||m.result||m.i<0||m.i>g.path.length||!Array.isArray(m.found))return null
 if(!Number.isInteger(m.i)||!Number.isInteger(m.hull)||m.hull>g.maxHull||m.oxygen>g.tank+.01||m.time<0||m.region!==g.region||g.path[m.i]?.k==='j')return null
 if(!['route','extra','air','echo','shortcut'].includes(m.selected)||!['x','y','z'].every(k=>Math.abs(m[k])<=600))return null
 if(m.danger.some(h=>!['x','y','z'].every(k=>Number.isFinite(h[k])&&Number.isFinite(h.goal?.[k])&&Number.isFinite(h.den?.[k]))))return null
 for(const k of Object.keys(g))if(!['length','region','tank','maxHull','note','seen'].includes(k)&&['number','string','boolean'].includes(typeof g[k])&&typeof m[k]===typeof g[k])g[k]=m[k]
 if(typeof m.flight==='string')g.flight=m.flight
 g.danger=m.danger
 g.found=g.path.slice(0,g.i).filter(p=>isPod(p.k)).map(p=>p.name)
 if(m.bonus)g.found.push(g.extra.name)
 g.stats={...g.stats,...m.stats}
 for(let k of ['apex','origin'])if(m[k]&&['x','y','z'].every(j=>Number.isFinite(m[k][j])))g[k]=m[k]
 if(m.escort&&g.path[g.i]?.k==='T'&&['x','y','z'].every(j=>Number.isFinite(m.escort[j])))g.escort={...m.escort,name:'Calf gate',k:'G'}
 for(let k of ['apparition','lineStart'])if(Number.isFinite(m[k]))g[k]=m[k]
 g.air.forEach((v,i)=>v.used=!!m.used?.[i])
 g.garden=g.air[m.gardenId]
 return g
}
function snapshot(g){
 const {chart,air,land,rocks,vents,folds,path,extra,echo,threat,way,events,garden,vent,...rest}=g
 return {...rest,used:air.map(a=>a.used),gardenId:air.indexOf(garden)}
}
export function count(s){return Object.keys(s.records).length}
export const numberOfCrew=s=>charts.reduce((n,c)=>n+(s.records[c.id]?c.crew.split(' / ').length+Number(s.records[c.id].bonus):0),0)
export const imprints=s=>seas.map((_,r)=>charts.some(c=>r===c.region&&s.records[c.id]?.secret))
export function record(s,g){
 if(g.result!=='won')return
 const r=s.records[g.id]
 s.records[g.id]=clean({bonus:g.bonus||r?.bonus,secret:g.secret||r?.secret,clean:!g.stats.hits||r?.clean,quiet:!g.stats.scare||r?.quiet,best:Math.min(r?.best||9999,g.time),runs:(r?.runs||0)+1})
 s.mid=null
}
export function library(){
 let store,blocked=false
 try{store=window.localStorage}catch{blocked=true}
 let data=null
 try{data=store?.getItem(key)}catch{blocked=true}
 const save=progress(data,window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
 let previous=data,stale=false
 function sync(fresh=false){
   if(blocked)return
   try{
     const pending=store.getItem(key)
     if(fresh)stale=false
     if(pending&&pending!==previous){
       const old=progress(pending)
       // An unrelated live tab may have saved, finished, or started a different flight.
       const before=previous?JSON.parse(previous).mid:null
       if(!fresh&&((before?.flight!==old.mid?.flight)||(old.mid?.time||0)>(before?.time||0)))stale=true
       for(let [id,r] of Object.entries(old.records)){
          const a=save.records[id]
          if(!a)save.records[id]=r
          else{
            for(let k of ['secret','bonus','clean','quiet'])a[k]||=r[k]
            a.best=Math.min(a.best,r.best);a.runs=Math.max(a.runs,r.runs)
          }
       }
       if(!save.ending)save.ending=old.ending
     }
     const mid=stale&&pending?JSON.parse(pending).mid:save.mid?snapshot(save.mid):null
     previous=JSON.stringify({...save,mid})
     store.setItem(key,previous)
   }catch{blocked=true}
 }
 sync()
 return {save,sync,get blocked(){return blocked}}
}
