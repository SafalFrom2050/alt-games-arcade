import {hypot,clamp,PI,angle,max,abs,min} from './mesh.js'
import {arches,beacons} from './coasts.js'
import {vault,ruins} from './atlas.js'
import {thermals} from './soar.js'

const reef=arches[0],[courtX,courtZ,size]=ruins[0]
const [columnX,columnZ]=thermals[1]
export const lessons=[
 {name:'Silver spray',zone:0,limit:14,start:[0,10,-33],point:[0,1.7,68],
  skill:'Skim the river',goal:'Skim the river for 80 m in one stretch.',
  help:'Drag down or hold S until you see spray. Keep your nose low. The water cushions the dive and refills Dash.'},
 {name:'Paper sun',zone:7,limit:18,start:[-1736,13,-375],point:beacons[0],
  skill:'Aim and breathe',goal:'Light the paper lantern with one steady breath.',
  help:'Aim at the lantern. Hold Fire or F when the reticle turns gold. Release to cool down.'},
 {name:'Race the tide',zone:6,limit:15,start:[reef.x,9,reef.z-117],point:[reef.x,9,reef.z],
  skill:'Time a dash',goal:'Cross under the limestone arch at 52 m/s or faster.',
  help:'Tap Dash or press Space when the arch is about 55 m away. Let go between bursts.'},
 {name:'On the rise',zone:4,limit:19,start:[columnX,137,columnZ-78],point:[columnX,170,columnZ],
  skill:'Ride a thermal',goal:'Gain 55 m of height inside the column of gold leaves.',
  help:'Fly straight into the spiral and drag up to climb. A second finger on the sky or Shift brakes to keep you inside longer.'},
 {name:'Crown roll',zone:3,limit:13,start:[courtX+8,84,courtZ+size*.41-101],point:[courtX,84,courtZ+size*.41],
  skill:'Roll through a ring',goal:'Barrel roll to the left through the golden sun crown.',
  help:'Keep straight. At the cue, swipe left from the Dash button or press Q. The roll moves you sideways.'},
 {name:'Snow curl',zone:2,limit:15,start:[762,509,910],
  skill:'Brake and bank',goal:'Turn 160° in either direction while holding the brake.',
  help:'Drag sideways, then hold a second finger on the sky. On a keyboard, hold Shift with A or D. A brake tightens your turn.'},
 {name:'Rise from ash',zone:1,limit:22,start:[-848,459,-721],
  skill:'Dive and pull up',goal:'Dive below 320 m at 55 m/s, then climb back above 350 m.',
  help:'Hold a dive over the crater. Use the speed to pull up as soon as you hear the chime. Dash is off for this lesson.'}
]
export const fullMarks=(1<<lessons.length)-1
export function guidance(l,invert){
 return invert?l.help.replace('Drag down or hold S','Drag up or hold W').replace('drag up to climb','drag down to climb'):l.help
}
export function training(i){
 return {i,amount:0,yaw:0,dove:false,missed:false}
}
// All lessons run the usual controls, physics, collision and timing steps.
// They award only their own marks. A course can be retried in one tap.
export function practice(g,previous,dt,lockOn){
 const s=g.school,a=lessons[s.i]
 const ok=g.elapsed<=a.limit
 let pass=false
 switch(s.i){
   case 0:
     s.amount=g.skimRun
     pass=s.amount>=80
     break
   case 1:
     g.lock=lockOn(g,a.point)
     if(g.lock&&g.firing){
       g.chain+=dt;g.beam=a.point
     }else g.chain=max(0,g.chain-1.27*dt)
     s.amount=clamp(g.chain/.68)
     pass=s.amount>=1
     s.missed=g.z>a.point[2]+14
     break
   case 2:
   case 4:{
     const [x,y,z]=a.point
     s.amount=max(0,z-g.z)
     if(previous[2]<z&&g.z>=z){
       if(s.i===2)pass=g.y<vault(reef,g.x)&&g.speed>=52
       else pass=g.rollSide<0&&hypot(g.x-x,g.y-y)<15.75
       s.missed=!pass
     }
     break
   }
   case 3:
     if(g.liftWind>.24)s.amount+=max(0,g.y-previous[1])
     pass=s.amount>=55
     s.missed=!pass&&g.z>columnZ+70
     break
   case 5:
     if(g.brake>.51&&abs(g.bank)>.46)s.amount+=angle(g.yaw-s.yaw)*180/PI
     s.yaw=g.yaw
     pass=abs(s.amount)>=160
     break
   case 6:
     if(!s.dove&&g.y<320&&g.speed>=55&&g.pathPitch<-.29){
       s.dove=true;g.signals.push('perfect');g.glow=.4
     }
     pass=s.dove&&g.y>350&&g.pathPitch>.24
     break
 }
 if(ok&&!pass&&!s.missed)return
 g.outcome=ok&&pass?'win':'lost'
 g.signals.push(g.outcome)
 if(g.outcome==='win'){
   const b=g.book
   g.firstWin=!(b.marks&1<<s.i)
   b.marks|=1<<s.i
   if(g.firstWin&&b.marks===fullMarks)b.crest=true
   g.dirty=true
 }
}
export function cue(g){
 const s=g.school,a=lessons[s.i],n=Math.floor(abs(s.amount))
 const range=a.point?Math.round(max(0,a.point[2]-g.z)):0
 switch(s.i){
   case 0:return n?'Skim   '+min(n,80)+' / 80 m':'Dive to the water'
   case 1:return g.lock?'Hold Fire   '+Math.round(s.amount*100)+'%':'Aim at the lantern'
   case 2:return range>62?'Arch   '+range+' m':g.speed>=52?'Hold course':'Dash now'
   case 3:return g.liftWind>.24?'Climb   '+n+' / 55 m':'Enter the gold spiral'
   case 4:return range>36?'Crown   '+range+' m':g.rollSide<0?'Left roll':'Swipe left on Dash'
   case 5:return (g.brake>.51?'Bank':'Brake + bank')+'   '+n+' / 160°'
   case 6:return (s.dove?'Pull up':'Dive')+'   '+Math.round(g.y)+' m'
 }
}
