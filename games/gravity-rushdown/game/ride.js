import {mountains,clamp,mix,smooth,TAU,section,line,height,ground,surface,lipAt,rings,ringCount,ringId,eventCount,padHalfWidth,padCenter} from './trails.js'
import {DT,resetBody,integrate,gravity,plane,impactSpray} from './chassis.js'
import {tape,tapeLength,validTape,record,sectorTimes,recordRival,packTape,unpackTape} from './replay.js'
export {sampleTape} from './replay.js'
export {DT}
export const events={free:'Explore',race:'Downhill',gates:'Slalom',jam:'Air Jam',landing:'Touchdown'}
export const bikes=[
  {name:'Trail',desc:'Balanced grip & pop',top:22.7,grip:1,pop:1,spin:1},
  {name:'Vector',desc:'Faster, longer braking',top:24.6,grip:.87,pop:.83,spin:.89},
  {name:'Cricket',desc:'High pop & quick flips',top:21.8,grip:1.04,pop:1.22,spin:1.15},
  {name:'Lynx',desc:'Sharp turns & strong brakes',top:23.1,grip:1.24,pop:.93,spin:1}
]
export const kits=[
 ['Flare','#ff4623','#fff4dc','#1f2234','#f8ff46'],
 ['Glacier','#4ce9fd','#102849','#e8faff','#ff652c'],
 ['Bramble','#c1fc36','#252534','#592960','#ffeeef'],
 ['Mango','#ffac1e','#321955','#661875','#36ffe7'],
 ['Dusk','#cb74ff','#220f2e','#172447','#feff83'],
 ['Aurora','#ecfdff','#137373','#133046','#fe3a59'],
 ['Avalanche','#ff3171','#fff5ff','#071d36','#2dfff8'],
 ['Sandstorm','#ffc645','#1d2140','#633f2b','#f85630'],
 ['Koi','#fbf9e2','#ee3929','#101e3a','#ffad38'],
 ['Canopy','#17cc88','#fffc96','#183947','#ff2858'],
 ['Magma','#41163b','#ff7946','#200f34','#fff63c'],
 ['Laurel','#ffcc4e','#161930','#131829','#ffffff']
]
export const frames=['#bbff2d','#fc582e','#64edff','#ffa51c','#ff58a1','#f8f5fa','#b47bff','#ffcf3c','#41ffb1','#458dff','#b43c28','#262338']
export const paints=['Acid','Torch','Ice','Amber','Berry','Chalk','Iris','Sun','Lagoon','Cobalt','Copper','Carbon']
export const targets=[
 {race:[76.2,74.8,73],gates:[12,14,16],limit:[99,91,80]},
 {race:[84.1,81.5,79],gates:[14,16,18],limit:[109,99,91],jam:[9100,14500,22100]},
 {race:[92.4,90.3,88.6],gates:[18,21,23],limit:[127,113,102]},
 {race:[102.2,100.5,97.8],gates:[19,22,25],limit:[135,124,112]},
 {race:[111.9,109,105.6],gates:[21,25,28],limit:[145,134,120]},
 {race:[120.1,117,114],gates:[23,27,31],limit:[158,144,131]},
 {race:[119.9,116,112],gates:[22,26,30],limit:[161,146,133]},
 {race:[132.4,129.9,126],gates:[30,35,40],limit:[177,159,151]}
]
for(const t of targets)t.landing=[5,7,9]
export const key=g=>g.id+'-'+g.mode
export function flipWindow(g){
  // Reserve reaction time, an untucked rotation and time to settle.
  return !!g.jump&&g.air>.04&&!g.spin&&g.predicted-g.air>.93/bikes[g.save.bike].spin+.23
}
export function freshSave(){
  return {version:1,kit:0,bike:0,frame:0,marks:[],medals:{},pb:{},ghosts:{},splits:{},sound:true,music:true,feel:'trail',quality:'auto',range:'22',ghost:true,assist:true}
}
export function loadSave(host){
  const clean=freshSave()
  try{
    const data=JSON.parse(host.localStorage.getItem('gravity-rushdown.v1'))
    if(data?.version!==1)return clean
    for(const k of ['kit','bike','frame'])if(Number.isInteger(data[k])&&data[k]>=0&&data[k]<(k==='bike'?bikes.length:k==='kit'?kits.length:frames.length))clean[k]=data[k]
    for(const k of ['sound','ghost','assist'])if(typeof data[k]==='boolean')clean[k]=data[k]
    clean.music=typeof data.music==='boolean'?data.music:clean.sound
    for(const [k,v] of Object.entries({feel:['off','hits','trail','boost'],quality:['auto','low','high'],range:['15','22','34']}))if(v.includes(data[k]))clean[k]=data[k]
    for(let id=0;id<mountains.length;id++){
      for(let n=0;n<mountains[id].forks.length;n++){
        const ring=ringId(id,n)
        if(Array.isArray(data.marks)&&data.marks.includes(ring))clean.marks.push(ring)
      }
      for(const mode of ['race','gates','landing',...(id===1?['jam']:[])]){
        const k=id+'-'+mode,a=data.medals?.[k],b=data.pb?.[k],t=data.ghosts?.[k]
        if([1,2,3].includes(a))clean.medals[k]=a
        if(Number.isFinite(b)&&b>0)clean.pb[k]=b
        if(mode==='race'){
          const poses=unpackTape(t)
          if(validTape(poses))clean.ghosts[k]=poses
          const times=data.splits?.[k]
          if(Array.isArray(times)&&times.length===4&&times.every((v,i)=>Number.isFinite(v)&&v>(times[i-1]??0))&&
             Math.abs(times[3]-clean.pb[k])<.00001)clean.splits[k]=times
        }
      }
    }
    for(const name of ['kit','bike','frame'])if(available(clean,name,clean[name]))clean[name]=0
  }catch{}
  return clean
}
export function storeSave(host,save){
  const name='gravity-rushdown.v1'
  try{host.localStorage.setItem(name,JSON.stringify(save));return true}
  catch(e){if(e?.name!=='QuotaExceededError')return false}
  // A full quota must not make a new medal, ring or setting disappear.
  // Try lossless packing first. If even that fails, retain as many full
  // ghosts as fit. The session itself always keeps the complete recordings.
  const entries=Object.entries(save.ghosts).map(([k,a])=>[k,packTape(a)])
  entries.sort((a,b)=>a[1].length-b[1].length)
  while(true){
    try{
      host.localStorage.setItem(name,JSON.stringify({...save,ghosts:Object.fromEntries(entries)}))
      return true
    }catch(e){
      if(e?.name!=='QuotaExceededError'||!entries.length)return false
      entries.pop()
    }
  }
}
export function available(save,type,i){
  const stars=Object.values(save.medals).length
  if(type==='bike'&&i===3)return stars>=2?'':'2 event medals'
  if(type==='kit'&&i===11)return Object.values(save.medals).filter(n=>n===3).length>=eventCount?'':eventCount+' gold medals'
  if(type==='frame'&&i===11)return stars>=eventCount?'':eventCount+' event medals'
  if(type==='kit'&&i>2)return save.marks.length>=(i-2)*3?'':((i-2)*3)+' rings'
  if(type==='frame'&&i>2)return stars>=(i-2)*2?'':((i-2)*2)+' event medals'
  return ''
}

function collection(s){
  const gear=[]
  for(const [type,names] of [['bike',bikes],['kit',kits],['frame',paints]]){
    for(const [i,v] of names.entries()){
      if(!available(s,type,i))gear.push(type==='bike'?v.name+' bike':type==='kit'?v[0]+' kit':v+' paint')
    }
  }
  return gear
}
function unlocks(g){
  g.unlocked=collection(g.save).filter(item=>!g.initialGear.includes(item))
}

export function notice(g,title,info='',life=1.35){
  g.pop={title,info,life}
}
function send(g,kind,power=1){g.effects.push([kind,power])}
function gradeAt(m,z,alt=false){
  // Ignore the vertical face underneath a launch.
  const l=lipAt(m,z,2)
  const p=l?Math.min(z,l[0]-.55):z
  const y=s=>ground(m,s,line(m,s))
  return clamp((y(p+.55)-y(p-.55))/1.1,-.55,.5)
}
export function newRide(id=0,mode='free',save=freshSave(),start=0){
  const m=mountains[id],z=mode==='landing'?m.start:start,x=line(m,z)
  const g={m,id,mode,save,x,z,start:z,end:mode==='landing'?m.end:m.km,pads:0,judged:new Set(),perfect:0,y:ground(m,z,x),vz:0,vx:0,vy:0,speed:8.5,pitch:Math.atan(gradeAt(m,z)),rollRate:0,
    yaw:Math.atan((line(m,z+2)-x)/2),lean:0,tuck:0,steer:0,sag:0,spring:0,slip:0,whip:0,pedal:0,
    time:0,ready:mode==='free'?0:2.4,air:0,take:0,charge:0,pumping:false,wipe:0,spills:0,inv:0,braking:false,
    surface:surface(m,z,x),alt:false,flags:0,gateIndex:0,nextRing:0,hoops:rings(m),found:0,points:0,chain:0,
    flips:0,whips:0,clean:0,airtime:0,best:0,top:0,launch:0,spin:0,rotation:0,maxWhip:0,leanY:0,section:section(m,z),
    effects:[],cuts:[],tape:tape(),distance:0,scored:new Set(),highlight:0,highlightValue:0,arrived:false,medal:0,missed:0,crashReason:'',gap:0,
    riders:mode==='race'?[0,1].map(i=>({i,z,x:rivalLine(m,z,i),y:ground(m,z,x),yaw:0,lean:0,pitch:0,tuck:.5,pedal:0,
      speed:9,steer:0,whip:0,wipe:0,sag:0,slip:0,air:0,vy:0})):[]}
  g.initialGear=collection(save)
  g.unlocked=[]
  g.sectors=[]
  if(mode==='race'){
    g.previous=save.splits?.[key(g)]?.slice()??sectorTimes(save.ghosts[key(g)],g.end)
    if(save.pb[key(g)])g.previous[3]=save.pb[key(g)]
  }
  resetBody(g)
  for(const r of g.riders){
    const p=plane(m,r.x,z,g.yaw)
    r.y=p.y;r.pitch=p.angle;r.yaw=g.yaw
    recordRival(r,0,m.km)
  }
  record(g)
  return g
}
function rivalLine(m,z,i){
  let dx=(i?1:-1)*(1.36+.46*Math.sin(z*.07+i*2.7))
  for(const [p,offset] of m.snags){
    if(p>z+19)break
    if(z-p>13||dx*offset<=0)continue
    const u=smooth(19,2,p-z)*smooth(13,2,z-p)
    dx=mix(dx,(Math.abs(offset)-1.68)*Math.sign(offset),u)
  }
  return line(m,z)+dx
}
function rival(g,r){
  if(r.finished)return
  const {i,z}=r,m=g.m
  const pace=[21.49,21.7,21.87,21.73,21.48,21.86,20.82,21.5][g.id]-(i?1.35:0)
  r.speed=mix(r.speed,pace+.9*Math.sin(z*.04+i*3)+.8*Math.sin(z*.013+i),.027)
  const dir=(rivalLine(m,z+2,i)-rivalLine(m,z-2,i))*.25
  r.z+=r.speed*DT/Math.sqrt(1+dir*dir)
  r.x=rivalLine(m,r.z,i)
  r.yaw=Math.atan(dir)
  r.lean=mix(r.lean,clamp((rivalLine(m,z+9,i)-r.x-9*dir)*.38,-.47,.47),.04)
  r.pedal+=r.speed<17?DT*6:-r.pedal*.045
  const p=plane(m,r.x,r.z,r.yaw,r.pitch),l=lipAt(m,z,1)
  if(l&&r.z>=l[0]&&!r.air){r.air=.001;r.vy=clamp(Math.tan(r.pitch)*r.speed*.73+2.3*l[1],2,10)}
  if(r.air){
    r.y+=r.vy*DT;r.vy-=gravity*DT;r.air+=DT
    r.pitch=mix(r.pitch,p.angle,.024)
    if(r.y<=p.y&&r.air>.1){r.air=0;r.y=p.y;r.sag=.55}
  }else{r.y=p.y;r.pitch=mix(r.pitch,p.angle,.23);r.sag*=.924}
  recordRival(r,g.time,m.km)
  if(r.z>=m.km)r.finished=g.time
}
export function recover(g,manual=true){
  if(g.arrived||g.ready)return
  g.heldAtCrash=!manual&&Math.abs(g.steer)>.48?Math.sign(g.steer):0
  const timed=g.mode==='gates'||g.mode==='race'
  const penalty=manual&&timed?(g.wipe?Math.ceil(g.wipe/1.22/DT):216):0
  if(manual&&!g.wipe){g.spills++;g.chain=0}
  const charge=penalty===216
  const l=g.m.lips.find(([p])=>Math.abs(p-g.z)<9)
  if(l)g.z=l[0]-9
  const {m,z}=g
  Object.assign(g,{x:line(m,z),speed:10,vx:0,y:height(m,z),vy:0,yaw:Math.atan((line(m,z+3)-line(m,z))/3),
    pitch:Math.atan(gradeAt(m,z)),lean:0,steer:0,leanY:0,slip:0,wipe:0,air:0,whip:0,tuck:0,spin:0,rotation:0,
    sag:0,spring:0,alt:false,inv:1.1,charge:0,pumping:false,rollRate:0,surface:surface(m,z,line(m,z))})
  resetBody(g)
  if(penalty){
    if(charge)g.timePenalty=(g.timePenalty||0)+1.8
    // The PB stays synchronized. The replay cuts the stationary frames.
    g.cuts.push([g.time,g.time+penalty*DT])
    for(let i=0;i<penalty;i++){
      g.time+=DT
      for(const r of g.riders)rival(g,r)
      record(g)
    }
  }
  if(manual)notice(g,'Back on track',charge?'Recovery +1.8 s':'',1)
  else notice(g,'Back on track',g.heldAtCrash?'Release to centre':'',.79)
}
function crash(g,reason,boundary=false,landing=null){
  if(g.inv&&!boundary||g.wipe)return
  // A bail starts at the actual point of contact. A failed rotation
  // must never be snapped upright by the safe-landing catch.
  g.bailPivot=smooth(0,.22,landing?.time??g.air)
  if(landing){g.pitch=landing.pitch;g.y=landing.y}
  g.spills++
  g.wipe=1
  g.chain=0
  g.crashReason=reason
  impactSpray(g)
  g.air=g.spin=0
  send(g,'crash')
  notice(g,'Bail!',reason,1.65)
}
function judge(g,pad,clean,valid){
  if(g.judged.has(pad.lip))return
  g.judged.add(pad.lip)
  const off=g.z-pad.z,side=Math.abs(g.x-line(g.m,g.z))
  const on=valid&&Math.abs(off)<=6.5&&side<=padHalfWidth
  const score=on?(Math.abs(off)<=3.1&&side<=padCenter&&clean?2:1):0
  g.pads+=score
  if(score===2){
    g.perfect++
    if(g.highlightValue<2){g.highlightValue=2;g.highlight=g.time-.56}
  }
  if(!g.wipe){
    const note=!valid?'Use the marked ramp':side>padHalfWidth?'Stay on the main trail':
      Math.abs(off)<.5?'Dead centre':Math.abs(off).toFixed(1)+' m '+(off>0?'long':'short')
    notice(g,score===2?'Bullseye  +2':score===1?'On target  +1':'Off target',note,1.54)
    send(g,score===2?'ring':score?'gate':'miss')
  }
}
export function trickName(sequence,whipped=false){
  const n=sequence.length
  const both=sequence.includes('F')&&sequence.includes('B')
  const count=['','','Double ','Triple ','Quad '][n]??(n+'× ')
  const flip=!n?'':both?n===2?sequence==='BF'?'Back + front':'Front + back':count+'switch':
    count+(sequence[0]==='B'?(n===1?'Backflip':'backflip'):(n===1?'Frontflip':'frontflip'))
  return [flip,whipped?'Whip':''].filter(Boolean).join(' + ')
}
function land(g,landing){
  const {impact,error:angle,time,sequence,lip}=landing
  const error=Math.abs(angle),yaw=Math.abs(g.whip)
  const unsafe=error>1.07||yaw>1.02
  if(unsafe){
    g.chain=0
    crash(g,error>1.07?'Level the wheels before landing':'Let go to straighten your whip',false,landing)
    return
  }
  const clean=error<.32&&yaw<.37
  const whipped=g.maxWhip>.56
  const hard=clamp((impact-14)/18)
  g.speed*=clamp(1-hard*hard*.057-(clean?0:error*.18+yaw*.12),.66,1)
  g.impact={value:impact,angle,time:g.time,clean,lip:lip?.[0]}
  // When the second axle is within a few centimetres of contact it
  // usually catches inside one motor pulse. Give that pulse more body.
  const gap=Math.abs(g.balance)-(g.wheelie>0?.123:.108)
  const together=!!g.wheelie&&gap<.026&&g.leanY*g.wheelie<.18
  g.effects.push(['land',clamp((impact-2)/23+.14*error+.07*yaw,.074,1),angle,g.wheelie,together])
  if(!clean)g.chain=0
  if(time<=.46)return
  g.airtime+=time
  g.flips+=sequence.length
  if(whipped)g.whips++
  if(clean)g.clean++
  if(g.mode==='landing'){
    const pad=g.m.pads.find(p=>p.lip===lip?.[0])
    if(pad)judge(g,pad,clean,true)
    return
  }
  const name=trickName(sequence,whipped)
  // One bank per physical takeoff. Rewinding or hopping on the flat cannot
  // add points or prime the multiplier for the next feature.
  if(!lip||g.scored.has(lip[0])){
    if(name)notice(g,name,lip?'Already banked':'Use a ramp to score',1)
    return
  }
  g.scored.add(lip[0])
  if(clean)g.chain=Math.min(g.chain+1,5)
  const value=Math.round((100*time+500*sequence.length+(whipped?275:0)+(clean?100:0))*(1+Math.max(0,g.chain-1)*.25))
  g.points+=value
  if(value>g.highlightValue){g.highlight=g.time-time*.4;g.highlightValue=value}
  if(value>g.best)g.best=value
  if(g.mode==='jam'||name||time>.95&&g.mode==='free'){
    notice(g,(name|| (clean?'Smooth air':'Air'))+'  +'+value,(clean?'Clean':'Heavy')+'  ·  '+time.toFixed(1)+' s'+(g.chain>1?'  ·  ×'+(1+(g.chain-1)*.25):''),1.4)
    if(name)send(g,'trick')
  }
}
function result(g){
  const s=g.save,k=key(g),table=targets[g.id]
  g.arrived=true
  record(g,true)
  g.elapsed=tapeLength(g.tape)
  g.place=1+g.riders.filter(r=>r.finished&&r.finished<g.elapsed).length
  if(g.mode==='race'){
    g.medal=g.place===1?1+table.race.slice(1).filter(t=>g.elapsed<=t).length:0
  }else if(g.mode==='jam')g.medal=table.jam.filter(t=>g.points>=t).length
  else if(g.mode==='gates')g.medal=table.gates.filter((n,i)=>g.flags>=n&&g.elapsed<=table.limit[i]).length
  else if(g.mode==='landing')g.medal=table.landing.filter(n=>g.pads>=n).length
  if(g.mode==='free')return
  const value=g.mode==='jam'?g.points:g.mode==='landing'?g.pads:g.elapsed
  g.newBest=!!value&&(!s.pb[k]||(g.mode==='jam'||g.mode==='landing'?value>s.pb[k]:value<s.pb[k]))&&(g.mode!=='gates'||g.medal>0)
  if(g.newBest){
    s.pb[k]=value
    if(g.mode==='race'){
      s.ghosts[k]=g.tape
      // A reset can move the rider back behind a split before the next
      // 10 Hz ghost sample. Save all four real crossings at full precision.
      s.splits??={}
      s.splits[k]=g.sectors.map(v=>v.elapsed)
    }
  }
  if(g.medal>(s.medals[k]||0))s.medals[k]=g.medal
  unlocks(g)
  send(g,g.medal?'win':'miss')
}

function hazard(g){
  const {m,x,z,surface:s}=g
  const outside=s.edge>(s.mat==='cliff'?.48:s.mat==='wall'?.75:2.05)
  if(outside&&(!g.air||g.y<height(m,z)-.55))return s.zone==='ridge'?'Watch the cliff edge':'Follow the trail markers'
  for(const [pos,offset] of m.snags){
    if(pos>z+.93)break
    if(Math.abs(pos-z)<.93&&Math.hypot((pos-z)*.84,x-line(m,pos)-offset)<1.05&&g.y-ground(m,z,x)<.91)return 'Steer clear of striped rocks'
  }
  return ''
}
function course(g,z,oldX,safe){
  const {m,x}=g
  const cross=p=>mix(oldX,x,clamp((p-z)/Math.max(g.z-z,.0001)))
  if(section(m,g.z)!==g.section){
    g.section=section(m,g.z)
    if(!g.pop?.life)notice(g,g.section[1],m.name,1.5)
  }
  for(let i=0;i<g.hoops.length;i++){
    const h=g.hoops[i]
    if(z<h.z&&g.z>=h.z&&safe&&Math.abs(cross(h.z)-h.x)<2.25&&g.y-ground(m,h.z,h.x)<3.62&&!(g.found&1<<i)){
      g.found|=1<<i
      const id=ringId(g.id,i)
      const old=g.unlocked.length
      if(!g.save.marks.includes(id)){g.save.marks.push(id);unlocks(g)}
      const prize=g.unlocked.length>old?g.unlocked.at(-1)+' unlocked':'Trail ring'
      notice(g,h.name,prize+'  ·  '+g.save.marks.length+' / '+ringCount,2.4)
      send(g,'ring')
    }
  }
  if(g.mode==='gates'){
    const gate=m.gates[g.gateIndex]
    if(gate&&g.z>=gate[0]){
      g.gateIndex++
      const through=cross(gate[0])
      if(Math.abs(through-line(m,gate[0])-gate[1])<1.86&&g.y-ground(m,gate[0],through)<4.91&&safe){g.flags++;send(g,'gate')}
      else{g.missed++;send(g,'miss');if(!g.wipe)notice(g,'Missed gate',g.flags+' / '+g.gateIndex,.89)}
    }
  }
  if(g.mode==='landing'){
    for(const pad of m.pads){
      if(g.z<=pad.z+6.5)break
      if(!g.judged.has(pad.lip)&&!g.air)judge(g,pad,false,false)
    }
  }
  if(g.mode==='race'&&g.sectors.length<4&&!g.wipe){
    const i=g.sectors.length,at=g.end*(i+1)/4
    if(g.z>=at){
      const elapsed=i===3?Math.round(g.time/DT)*DT:g.time-DT*clamp((g.z-at)/Math.max(.001,g.z-z))
      const start=i?g.sectors[i-1].elapsed:0
      const oldStart=i?g.previous[i-1]:0,end=g.previous[i]
      const seconds=elapsed-start
      const delta=end==null||oldStart==null?null:seconds-(end-oldStart)
      g.sectors.push({at,elapsed,seconds,delta})
    }
  }
  if(g.z>=g.end&&!g.wipe)result(g)
}

export function tick(g,input={}){
  if(g.arrived)return
  if(g.ready>0){
    const n=Math.ceil(g.ready)
    g.ready=Math.max(0,g.ready-DT)
    if(Math.ceil(g.ready)!==n)send(g,g.ready?'count':'go')
    return
  }
  const {m,z,x,save}=g,b=bikes[save.bike]
  const t=DT
  g.time+=t
  if(g.pop)g.pop.life=Math.max(0,g.pop.life-t)
  for(const r of g.riders)rival(g,r)
  if(g.wipe){
    g.wipe=Math.max(0,g.wipe-1.22*t)
    for(const w of [g.front,g.rear]){
      w.angle+=w.omega*t
      w.omega*=g.braking?.919:.976
    }
    g.y=mix(g.y,ground(m,z,x),.1)
    if(!g.wipe)recover(g,false)
    record(g)
    return
  }
  g.inv=Math.max(0,g.inv-t)
  const touch=integrate(g,input,b)
  const problem=hazard(g)
  // Recovery protects against an unavoidable striped rock. The drop
  // beyond a ridge has no rideable ground, even during this grace period.
  if(problem)crash(g,problem,g.surface.edge>.44,touch)
  else if(touch)land(g,touch)
  course(g,z,x,!problem&&!g.wipe)
  if(!g.arrived)record(g)
}
