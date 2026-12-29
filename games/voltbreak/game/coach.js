import {types,clamp,rx,barZ,gateX,usesWing} from './ride.js'
import {labels,rule,tally} from './jobs.js'
export const tips={
  jump:['Leave the train','Wait for JUMP to turn lime at the yellow arrows. Then tap Jump or Space. Steer with the pad or A and D.'],
  wing:['Unfold the wing','This gap is too wide for a leap. Press and hold Jump or Space through takeoff. Keep holding to glide across.'],
  cable:['Cast the line','At the cyan arrows hold Cable or E to leap and latch. Keep holding until the release marker reaches lime.'],
  snap:['Let go and fly','Release Cable on lime, then hold Wing. Slide from Cable to Wing in one motion, or let go of E and hold Space.'],
  wall:['Run the stripe','Steer toward the striped wall as you jump. Your shoes catch it. Release Jump, then tap again near the end for a kick.'],
  fork:['Choose a route','Steer through either half of the finish arch. Your side decides the next stretch. Clear the other side on a replay.'],
  trick:['Roll on the way up','While gliding, flick up from Wing or press Q. Finish the roll before landing. Each leap can score one roll.'],
  gust:['Read the gust','White streaks show the crosswind. Steer against it to hold your line.'],
  panel:['Clear the red','Hop over the red panel a few steps before it. Short panels leave room on the sides.'],
  bridge:['Fly under','Hold Wing at the edge. Briefly fold it as you approach the red bridge, then open again underneath.'],
  gate:['Between the lines','The towers squeeze together. Keep between the pink strips. The moving lime chevrons inside score a thread.'],
  vent:['Ride the thermal','Glide over the turquoise turbine. Keep the wing open in the curling air for extra lift.']
}
export function lesson(p,seen){
 const c=p.course,a=c.turns[p.index],d=a?a.z-p.z:0
 if(!a)return c.sector===0&&!seen.fork?'fork':null
 if(p.rope&&p.z>=p.rope[2]+.25&&!seen.snap)return 'snap'
 if(c.job.id>=3&&p.glide&&p.air>.29&&!seen.trick)return 'trick'
 if(!p.ground)return
 if('bemo'.includes(a.k)&&d<30&&!seen.panel)return 'panel'
 if(d<18){
    if(a.k==='p'&&!seen.vent)return 'vent'
    if(a.k==='f'&&!seen.gust)return 'gust'
    if(a.k==='d'&&!seen.bridge)return 'bridge'
    if('qi'.includes(a.k)&&!seen.gate)return 'gate'
    if(a.wall&&!seen.wall)return 'wall'
 }
 if(d<9){
    if(!seen.jump)return 'jump'
    if(a.anchor&&!seen.cable)return 'cable'
    if(a.k==='g'&&!seen.wing)return 'wing'
 }
}
export function guidance(p){
 const c=p.course,a=c.turns[p.index],x=p.x,z=p.z
 if(!a)return {hint:c.sector===0?'Steer to choose':'Through the arch',fork:c.sector===0}
 const d=a.z-z,deck=rx(a.a,p.time),edge=a.a.w*.34
 let aim=a.wall&&d> -14?a.wx-a.wall*.44:
   'iq'.includes(a.k)&&z<a.z+a.gap*.54+3?gateX(a,p.time+.23):rx(a.b,p.time+.31)
 if(d>13)aim=deck
 else if(p.ground||d>8)aim=clamp(aim,deck-edge,deck+edge)
 const dx=aim-x-p.vx*.115
 let side=Math.abs(dx)<.72?'':dx>0?'  →':'  ←'
 const bar='bemo'.includes(a.k)&&z<barZ(a)+1
 if(p.rope){
   const t=(p.z-p.rope[2]+19)/29.7
   return {hint:t>.86?'Release now':t>=.624?'Release  ·  Wing':'Hold cable',at:t,start:.624,end:.86,lit:t>=.624&&t<=.86}
 }
 if(p.wall)return {hint:(a.b.start-z>15?'Wallrun':'Tap to kick'),lit:a.b.start-z<15}
 if(p.ground){
   let dist=bar?barZ(a)-z:d
   const label=bar?'Jump red':a.wall?'Jump '+(a.wall>0?'right':'left'):a.anchor?'Hold cable':usesWing(a.k)?'Hold jump':'Jump'
   const lead=bar?p.speed*.525:a.anchor?5.25:usesWing(a.k)?3.7:a.wall?4.7:2.72
   const text=bar?'Red panel':types[a.k][0]
   return {hint:(dist>16?text:label)+(a.wall&&dist<=16?'':side),at:1-dist/16,start:1-lead/16,end:1,lit:dist<=lead&&dist>.03}
 }
 if(bar)return {hint:'Clear it'}
 if(a.anchor&&p.armed&&z<a.az)return {hint:'Hold cable',lit:true}
 if(a.k==='d'&&d< -6.5&&d> -12.1)return {hint:'Fold wing',lit:true}
 if(a.wall&&d> -9)return {hint:a.wall<0?'←  Lean left':'Lean right  →'}
 if(a.b.start-z<3)return {hint:'Land'+side}
 if(p.glide)return {hint:(a.k==='f'?'Wind':a.k==='p'?'Thermal':p.spin?'Roll':'Glide')+side,at:p.lift,start:0,end:0}
 return {hint:(a.anchor||usesWing(a.k)?'Hold wing':'Aim')+side,lit:a.anchor||usesWing(a.k)}
}
export function pace(p,b){
 if(b.prefs.relaxed)return .68
 if(!b.prefs.guide)return 1
 const c=p.course,a=c.turns[p.index]
 if(!a)return c.sector===0?.79:1
 if(c.job.id>4)return 1
 if(p.rope&&Math.abs(p.z-a.az)<6.5)return .52
 if(p.wall&&a.b.start-p.z<14)return .69
 if(p.ground&&(a.z-p.z<9||'bemo'.includes(a.k)&&Math.abs(barZ(a)-p.z)<9))return c.job.id===0?.54:.72
 return 1
}
const $=s=>document.querySelector(s)
const ui=Object.fromEntries(['speed','wing span','sector','line div','total','task','fork','combo','cue','hint','dial','dial i','dial em'].map(k=>[k,$('#'+k)]))
const write=(k,v)=>{if(ui[k].textContent!==v)ui[k].textContent=v}
export function hud(p,b,run){
 const c=p.course,r=rule(p),j=c.job
 write('speed',String(Math.round(3.6*p.speed)))
 write('wing span',p.ground||p.wall?'Jump':'Wing')
 write('sector',j.trial?'Night ride':(c.sector+1)+' / 4 · '+(c.sector===1?j.pair[c.branch]:j.name))
 ui['line div'].style.transform='scaleX('+clamp(p.z/c.end)+')'
 write('total','ϟ '+((run.counts.stamp||0)+(p.counts.stamp||0))+'  ·  '+(p.rival&&r?.key!=='race'?'Lo '+(p.rival-p.time).toFixed(1):(run.time+p.time).toFixed(1))+'s')
 write('task',r?r.key==='race'?'Lo  '+(r.limit-p.time).toFixed(1)+'s':labels[r.key]+(r.key==='land'?'':'  '+tally(r.key,p.counts)+'/'+r.n):p.score+run.score+' pts')
 write('combo',p.flash>p.time?p.word:'')
 const a=guidance(p)
 if(!c.sector&&p.index===c.turns.length-1&&p.z>c.roofs.at(-1).start-4)a.fork=true
 const show=b.prefs.guide||p.rope||a.fork||p.wall
 ui.cue.hidden=!show
 write('hint',a.hint)
 ui.cue.classList.toggle('lit',!!a.lit)
 ui.dial.hidden=a.at==null||a.at<0
 if(a.at!=null){
   ui['dial i'].style.left=a.start*100+'%';ui['dial i'].style.right=(1-a.end)*100+'%'
   ui['dial em'].style.left=clamp(a.at)*100+'%'
 }
 if(a.fork&&!ui.fork.firstChild)ui.fork.innerHTML='<span>← '+j.pair[0]+'</span><span>'+j.pair[1]+' →</span>'
 if(a.fork)ui.fork.dataset.route=p.x>=rx(c.roofs.at(-1),p.time)?'east':'west'
 if(!a.fork&&ui.fork.firstChild)ui.fork.replaceChildren()
}
