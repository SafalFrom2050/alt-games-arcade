import {attach} from './ball.js'
import {courts} from './rules.js'
// On-pitch academy scenarios use regulation physics. Abandoned attempts award nothing.
export const lessons=[
 ['Open net','Strike from close range','Tap Shoot or Space. The keeper has left the net open.',0,0,1,
  [[1,-8],[5,-4],[-5,-6],[-4,-10.8]],s=>s.goals>0],
 ['Over the top','Complete a chip','Flick Pass up or hold K. A lofted ball clears the marker between you and Koa.',1,2,1,
  [[-6.7,3],[6.3,-5],[0,-1.8],[-1,-12.6]],s=>s.chips>0],
 ['Off the glass','Score a bank','Hold Shoot and pull hard left until Bank appears. On keys, hold Q with Space. Release at half power.',3,4,1,
  [[-5.9,-3],[5,-8],[1,-4],[5,-10.4]],s=>s.bank>0],
 ['Gravity assist','Score through a well','Hold Shoot and aim right. Skim the dotted halo on your way to goal. Release at half power.',0,6,5,
  [[-2.79,-1.2],[4,-4.8],[5,-1.9],[-5,-10.6]],s=>s.well>0],
 ['Clean tackle','Take the ball','Tap Tackle or press Space as the carrier arrives. A missed slide needs time to recover.',4,1,2,
  [[.12,5.35],[-2,12.3],[0,2.27],[-5,-1.3]],s=>s.steals>0],
 ['Read the line','Cut a pass or save','Block a red passing lane. Tap Switch or press K for your partner. Dash with Shift.',5,2,5,
  [[.41,6.76],[.22,12.12],[-2,2.8],[3.49,4.25]],s=>s.saves+s.intercepts>0],
 ['The link','Score as a pair','Pass across the pitch. Aim for the right post and shoot within four seconds. The Wake Cup asks for this play.',7,5,6,
  [[-4.4,-4.9],[4.75,-6.33],[-2.8,-8.81],[-4,-11.19]],s=>s.links>0]
]
export function lessonSpec(drill){
 const [title,goal,tip,arena,style,seed]=lessons[drill]
 return {title,goal,tip,drill,arena,style,seed,seconds:24,difficulty:.21,away:drill===4||drill===5,rival:'Academy',rivals:[2,3],rule:drill===2?1:drill===3?3:drill===6?2:0}
}
export function place(m){
 const l=lessons[m.spec.drill]
 for(let p of m.players){[p.x,p.z]=l[6][p.slot]}
 attach(m,m.players[m.ball.owner])
}
export const passed=m=>!!lessons[m.spec.drill]?.[7](m.stats[0])
