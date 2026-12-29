export const saveKey='pocket-kaiju.mochi.v1'
import {cities,allCities,skins} from './world.js'
const int=(n,hi=10000000)=>Number.isInteger(n)&&n>=0&&n<=hi?n:0
export function unlocked(book,skin){return skin===0||book.finds[skin-1]===7}
export function loadBook(host){
  let o={}
  try{const v=JSON.parse(host.localStorage.getItem(saveKey));if(v&&typeof v==='object')o=v}catch{}
  const list=(k,max)=>cities.map((c,i)=>int(o[k]?.[i],max||1000*(k==='hunt'?c.challenge:c.time)))
  const b={wins:int(o.wins,allCities),finds:list('finds',7),times:list('times'),hunt:list('hunt'),best:int(o.best),city:int(o.city,cities.length-1),skin:int(o.skin,skins.length-1),
    sound:o.sound!==false,music:typeof o.music==='boolean'?o.music:o.sound!==false,
    haptic:o.haptic!==false,steady:!!o.steady,quality:['auto','lite','fine'].includes(o.quality)?o.quality:'auto'}
  b.race=list('race',300000)
  b.visor=!!o.visor&&b.race.some(Boolean)
  b.rounds=b.wins?int(o.rounds,cities.length):0
  b.relayTime=b.rounds===cities.length?int(o.relayTime,900000):0
  b.cape=!!o.cape&&b.rounds>=3
  if(!unlocked(b,b.skin))b.skin=0
  return b
}
export function writeBook(book,host){
  try{host.localStorage.setItem(saveKey,JSON.stringify(book));return true}catch{return false}
}
export function collect(book,g){
  const city=g.city
  if(g.mode==='free')return
  if(g.circuit){
    if(g.end==='win'){
      book.rounds=Math.max(book.rounds,g.circuit.round)
      if(g.circuit.round===cities.length)
        book.relayTime=Math.min(book.relayTime||Infinity,Math.round((g.circuit.elapsed+g.time)*1000))
    }
    return
  }
  if(g.mode==='race'){
    if(g.end==='win')book.race[city]=Math.min(book.race[city]||Infinity,Math.round(g.time*1000))
    return
  }
  book.finds[city]|=g.found
  if(g.mode==='tour'&&g.end==='win'){
    book.wins|=1<<city
    book.times[city]=Math.min(book.times[city]||Infinity,Math.round(g.time*1000))
  }
  if(g.mode==='hunt'&&g.end==='win')book.hunt[city]=Math.min(book.hunt[city]||Infinity,Math.round(g.time*1000))
  if(g.mode==='rush'&&g.end)book.best=Math.max(book.best,g.score)
}
export function countBits(mask){
  let n=0
  for(let bits=mask>>>0;bits;bits>>>=1)n+=bits&1
  return n
}
