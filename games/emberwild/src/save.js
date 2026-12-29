import {key,fresh,read} from './play.js'
const prefs=['quiet','contrast','gentle','muted','vibrate','gift']
const signature=data=>JSON.stringify([data.at,data.safe,data.memory,data.walks,data.found,data.seen,data.done,data.duets,data.pending,data.cleared,data.ending])
const clone=d=>JSON.parse(JSON.stringify(d))
export function hearth(storage,reduced=false){
 let ok=true,raw=null
 try{
  raw=storage.getItem(key)
  // Test writability with the game's own record. Even a readable partition can be full.
  if(!raw){const first=fresh();first.quiet=reduced;raw=JSON.stringify(first)}
  storage.setItem(key,raw)
 }catch{ok=false}
 const d=read(raw)
 if(!ok&&!raw)d.quiet=reduced
 let disk=read(raw),prior=clone(d),conflict=false
 function latest(){
  const other=read(storage.getItem(key))
  if(signature(other)!==signature(disk))conflict=true
  return other
 }
 function refresh(){
  try{
   const remote=latest()
   if(!ok&&!storage.getItem(key))return false
   for(const k in d)if(!Object.hasOwn(remote,k))delete d[k]
   Object.assign(d,remote)
   disk=clone(d);prior=clone(d);conflict=false
   return true
  }catch{return false}
 }
 function save(intent=''){
  try{
   const other=latest()
   // A backgrounded tab only owns preferences that it actually changed.
   // Never replay its old checkpoint tree over a newer play session.
   for(let k of prefs)if(d[k]!==prior[k])other[k]=d[k];else if(other[k]!==disk[k])d[k]=other[k]
   let result=d
   if(conflict){
    result=other
    if(intent==='restart'||intent==='choose'){
     const id=d.at
     result.at=id;result.cleared=!!d.cleared
     result.safe[id]=d.safe[id]||0
     delete result.walks[id];delete result.memory['run'+id]
     if(id===33)result.pending=false
     if(intent==='choose'){
      result.done[id]=true;result.ending=d.ending
      result.memory[id]=Math.min(d.memory[id],result.memory[id]||Infinity)
     }
     Object.assign(d,result)
     conflict=false
    }
   }
   let next=JSON.stringify(result)
   if(storage.getItem(key)!==next)storage.setItem(key,next)
   disk=read(next);prior=clone(d);ok=true
  }catch{ok=false}
 }
 function observe(){
  try{
   const other=latest()
   for(let k of prefs)if(d[k]===prior[k])prior[k]=d[k]=other[k]
  }catch{}
 }
 return {d,save,observe,refresh,get ok(){return ok},get conflict(){return conflict}}
}
