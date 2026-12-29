import {plan,tick,input,correct,windowFor,DT} from '../game/duel.js'
import {book} from '../game/book.js'
export function decide(g){
 if(g.lesson)return correct(g)
 if(g.cd>.001||g.stun||g.stop)return ''
 if(g.status==='wind'&&g.left<=windowFor(g)*.66&&g.left>.06&&!g.block&&!g.dodge)return correct(g)
 if(g.status==='rest'&&g.left>.28&&g.open){
  if(g.pollen>=100)return 'bloom'
  if(g.heat<72)return correct(g)
 }
 return ''
}
export function play(g,policy=decide,limit=360,hook=null){
 for(let i=0;i<limit*120&&!['lost','won'].includes(g.status);i++){
  if(i%4===0){const k=policy(g);if(k)input(g,k)}
  tick(g);if(hook)hook(g)
  g.events.length=0
 }
 return g
}
export function run(frame=0,graft=0,mode='story',policy=decide){
 return book.map(({id})=>{const g=play(plan(id,frame,graft,mode),policy)
 return {id,elapsed:+g.elapsed.toFixed(2),status:g.status,hull:g.hull,parts:g.parts,damage:g.damage,turn:g.turn,perfect:g.perfect,blows:g.blows}
 })
}
