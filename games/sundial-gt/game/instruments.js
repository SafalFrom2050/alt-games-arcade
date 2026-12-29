import {clamp,smooth,TAU,landmarks,rng,height} from './island.js'
import {reports} from './radio.js'
import {localName,resultMetric,clockText,isEscape,runTarget,speedKmh} from './voyage.js'
import {destinations as places,metres,tourStops,cableRoad,trailRoads,found} from './roads.js'
import {trails} from './trails.js'
import {CABLE_TIME,cableGates,gateInfo,pointsMax,slideDistance,slideTarget} from './events.js'
import {point} from './mesh.js'
import {steeringPad} from './steering.js'
const cream='#fff4d3',orange='#ff683b',gold='#ffcd59',mint='#6ffde5',navy='#102337',panel='#102337e8',white='#fffdf1'
function text(c,s,x,y,sz,col=white,align='center',italic=false,bold=800){
 c.textAlign=align;c.textBaseline='middle';c.font=(italic?'italic ':'')+(bold>800?900:bold)+' '+sz+'px Arial, sans-serif';c.fillStyle=col;c.fillText(s,x,y)
}
function box(c,x,y,w,h,r,col,border){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 if(border){c.strokeStyle=border;c.lineWidth=1;c.stroke()}
}
function circle(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function path(c,p,col,width=2){
 c.beginPath();for(let [x,y] of p)c.lineTo(x,y)
 if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function steerPad(c,g,o,w,h){
  const low=h-o.bottom,{r,x,y}=steeringPad(w,h,o)
  const turn=o.turn||0
  c.save()
  if(o.touch){
    const {x,y,turn,gas,onlySteer}=o.touch
    c.globalAlpha=.83
    const R=clamp(w*.065,35,52)
    circle(c,x,y,R,'#0b213ac9')
    path(c,[[x-R+5,y],[x+R-5,y]],'#ffffff80',2)
    if(!onlySteer)path(c,[[x,y-R+5],[x,y+R-5]],'#ffffff80',2)
    path(c,[[x,y],[x+turn*R,y-gas*R]],gas<0?orange:mint,3)
    circle(c,x+turn*R,y-gas*R,12,mint)
  }else{
    c.translate(x,y)
    box(c,-r-4,-25,r*2+8,50,25,'#081e34b8','#f5ffff59')
    for(const side of [-1,1]){
      const e=side*(r-10)
      path(c,[[e-6*side,-6],[e,0],[e-6*side,6]],turn*side>.09?mint:cream,2.5)
    }
    if(g.t<9&&g.odometer<20&&y<low-37)text(c,o.pad?'LEFT STICK':'STEER',0,34,10,cream,'center',true)
    c.translate(turn*(r-27),0);c.rotate(turn*.96)
    const edge=Math.abs(turn)>.06?mint:cream
    circle(c,0,0,17,'#0d2b43')
    c.strokeStyle=edge;c.lineWidth=2.3
    c.beginPath();c.arc(0,0,13,0,TAU);c.stroke()
    path(c,[[-12,-3],[0,-1],[12,-3]],edge,2.4)
    path(c,[[0,0],[0,12]],edge,2.5)
    circle(c,0,0,4,edge)
  }
  c.restore()
}
function speed(c,g,w,h,opt){
  const small=w<446,low=h-opt.bottom,mid=small?w*.5-9:w*.5,size=h<340||small?28:35
  const status=g.air?'AIRBORNE':g.lock?'HANDBRAKE':g.drift>.135&&g.speed>6?'SLIDE '+Math.round(g.drift*57.3)+'°':g.brake>.08?'BRAKING':g.u<-.38?'REVERSE':g.sky?'SKYWAY':g.offroad>=0?'DIRT':['TARMAC','GRAVEL','GRASS'][g.kind]
  c.save()
  c.translate(mid,low-21)
  c.shadowColor='#041429';c.shadowBlur=5;c.shadowOffsetY=1
  text(c,speedKmh(g),-(small?1:12),-size*.45,size,cream,small?'center':'right',true,950)
  if(!small){
    text(c,g.u<-.3?'R':g.speed<.2?'N':'D'+g.gears,-4,-size*.65,13,mint,'left',true,900)
    text(c,'KM/H',-4,-size*.24,9.5,cream,'left',true)
  }
  const span=small?28:47
  for(let i=0;i<18;i++){
    const x=-span+i*(span*2/18)
    path(c,[[x,-size-4],[x+1.8,-size-8]],i<g.rpm*18?i>14?orange:gold:'#fff8e085',small?1.7:2.7)
  }
  text(c,small&&!g.lock&&!g.brake&&g.drift<.135?'KM/H':status,small?0:-11,11,small?9.5:11,g.lock||g.brake?gold:cream,'center',true,850)
  c.restore()
}
function routeArrow(c,x,y,a,color){
  c.save();c.translate(x,y);c.rotate(a)
  path(c,[[0,8],[0,-8],[-6,-2],[0,-8],[6,-2]],color,2.7)
  c.restore()
}
function hint(c,s,mid,y,maxWidth,urgent=false,tone=cream) {
  const fs=maxWidth<238?11.2:12.4
  c.font='800 '+fs+'px Arial'
  const needed=c.measureText(s).width,W=Math.min(maxWidth,needed+24)
  box(c,mid-W/2,y,W,26,13,urgent?'#b13820':panel)
  text(c,s,mid,y+13,Math.min(fs,fs*(W-16)/Math.max(1,needed)),tone)
}
function raceBar(c,g,mid,y,W) {
  const r=g.race,left=mid-W/2,remaining=Math.max(0,CABLE_TIME-r.time)
  box(c,left,y,W,54,13,panel,'#ffffff4a')
  const x=left+14,len=W-28
  text(c,(W<155?'':'GATES  ')+r.next+'/4',x,y+14,W<155?11:11.4,mint,'left',true,900)
  text(c,remaining.toFixed(1)+' s',x+len,y+14,W<136?12:15,remaining<6?'#ff9766':gold,'right',true,900)
  // In landscape the gondola runs directly under the HUD. Use the middle
  // of the timing strip for distance so the driver can watch the actual race.
  if(W>=238){
    const left=Math.max(0,cableGates[r.next].s-g.nav.s)
    text(c,(r.next===3?'FINISH ':'NEXT ')+metres(left),mid,y+14,11.2,cream)
  }
  const progress=Math.min(cableGates[r.next].s,g.nav.s)/cableRoad.length
  const xa=x+len*progress,xb=x+len*r.time/CABLE_TIME
  path(c,[[x,y+30],[x+len,y+30]],'#ffffff64',2)
  path(c,[[x,y+44],[x+len,y+44]],'#ffffff64',2)
  path(c,[[x,y+30],[xa,y+30]],mint,3)
  path(c,[[x,y+44],[xb,y+44]],'#ff875f',2.8)
  for(const gate of cableGates){
    const X=x+len*gate.s/cableRoad.length
    path(c,[[X,y+27],[X,y+33]],cream,1.6)
  }
  path(c,[[xa-5,y+24],[xa+6,y+30],[xa-5,y+36]],mint,0)
  box(c,xb-6,y+39,12,10,2,'#ff8155',navy)
  box(c,xb-4,y+41,8,3,1,navy)
  path(c,[[xb,y+39],[xb,y+36]],'#ffb18d',1.5)
}
function sunHint(g,q) {
  if(g.ready)return [g.speed<.135?'Stopped · '+q.d.toFixed(1)+' m from centre':'Stop fully for up to 600 pts',false,mint]
  if(g.phase===2&&q.d<11)return ['Brake  ·  stop in the circle',true]
  if(Math.abs(q.bearing)>1.96)return ['Turn back or recover',true]
  if(g.phase===0) {
    if(q.d<32&&g.speed>21)return ['Brake after gold · left bend',true]
    return ['83+ km/h  ·  Aim for the centre']
  }
  if(g.phase===1) {
    if(g.slide>=slideTarget)return ['Slide banked · through the gate',false,mint]
    if(q.d<25)return ['Right + Slide  ·  '+Math.floor(g.slide*57.296)+'° / 11°',false,mint]
    if(q.d<slideDistance)return ['Right bend · tap Slide at the stripes']
    if(q.d<70)return ['Slide zone ahead  ·  aim for 11°']
    return g.speed>20?['Brake now  ·  steer left',true]:['Follow the bend to the teal arch']
  }
  if(q.d<Math.max(43,g.speed*g.speed/15+18))return ['Brake  ·  stop in the circle',true]
  return ['Follow the coast to the beacon']
}
function runPanel(c,g,w,h,y,W){
 const r=g.run,e=r.event,n=g.nav,left=W*.5,x=w/2-left,mid=w/2
 const limit=e.limit,remain=limit?Math.max(0,limit-r.time-r.penalty):r.time
 const danger=limit&&remain<8||isEscape(r)&&r.lead<14
 const gate=r.gates[r.next],d=Math.max(0,gate.s-n.s),last=r.next===r.gates.length-1
 const progress=clamp(Math.min(n.s,gate.s)/e.track.length)
 const special=g.sky?'#bdb1ff':mint
 box(c,x,y,W,51,13,panel,'#ffffff51')
 const narrow=W<178
 if(!narrow)text(c,e.name,x+10,y+13,Math.min(13,(W-76)*1.74/e.name.length),cream,'left',true,900)
 text(c,remain.toFixed(1)+' s',narrow?mid:x+W-10,y+13,13,danger?'#ff8656':gold,narrow?'center':'right',true,900)
 const label=r.id==='drift'||r.id==='quarry'?Math.floor(r.score)+(r.combo?' +'+Math.floor(r.combo):'')+' / '+e.target+' pts':resultMetric(r)
 text(c,label,mid,y+30,Math.min(11.4,(W-10)*1.81/label.length),special)
 const L=x+11,len=W-22,base=y+43
 path(c,[[L,base],[L+len,base]],'#ffffff56',2)
 path(c,[[L,base],[L+len*progress,base]],special,3)
 for(const gate of r.gates)path(c,[[L+len*gate.s/e.track.length,base-2],[L+len*gate.s/e.track.length,base+2]],cream,1)
 if(limit||r.id==='ghost'){
  const rival=clamp(runTarget(g)/e.track.length)
  circle(c,L+len*rival,base,3.5,'#ff784f')
 }
 circle(c,L+len*progress,base,3,special)
 let line='',urgent=false,ink=cream
 const delivery=['courier','parcel'].includes(r.id)
 if(r.stage==='ready')line='Hold Gas  ·  '+e.task
 else if(r.stage==='count'||r.time<.56){
  const ready=r.stage==='count'
  c.save();c.shadowBlur=15;c.shadowColor=navy
  text(c,ready?Math.ceil(r.count):'GO',mid,h*.36,clamp(h*.13,38,72),ready?cream:mint,'center',true,950)
  c.restore()
 }else if(r.id==='ghost'&&last&&r.score<8&&(d<68||r.crossed)){
  line=r.missed?'Tap Recover  ·  meet the ghost':r.crossed?'Wait near the ghost':'Brake  ·  wait by the ghost'
  urgent=!r.crossed||r.missed
 }else if(r.missed||n.wrong||n.d>19){
  line=r.missed?'Missed gate  ·  tap Recover':'Off course  ·  tap Recover';urgent=true
 }else if(isEscape(r)&&r.lead<15){
  line=r.id==='storm'?'Flood close  ·  go!':'Hot ash  ·  go!';urgent=true
 }else if(delivery&&last&&d<Math.max(68,g.speed*g.speed/10+14)){
  line=(g.ready?'Hold Brake':'Brake to park')+'  ·  '+metres(d);urgent=true
 }else if(g.advice&&g.speed>g.advice.cap+.9&&g.advice.bend>0){
  line=(r.id==='downhill'?'Lift':'Brake')+' for '+(g.advice.side>0?'right':'left')+'  ·  '+Math.round(g.advice.pace*3.6)+' km/h';urgent=true
 }else if(g.air){line='Air  ·  '+g.air.metres.toFixed(1)+' m';ink=gold}
 else if(r.id==='hunter'&&!last){line=(gate.side>0?'Right':'Left')+' drop  ·  '+metres(d);ink=gold}
 else if(r.id==='ghost'&&r.shadow<20)line=n.s>runTarget(g)+2?'Lift  ·  stay behind the ghost':r.score>=8?'Tail for gold  ·  '+r.shadow.toFixed(1)+' / 20 s':'Stay within 35 m of the ghost'
 else if(r.id==='downhill'&&r.time<6)line='No brakes  ·  lift or tap Slide'
 else if(r.id==='drift'&&r.combo>2){line='Straighten to bank +'+Math.floor(r.combo);ink=gold}
 else if(r.id==='drift'&&r.score<e.target)line='80 km/h · hold Slide into a bend'
 else if(r.id==='quarry'&&n.s<188)line='Hold Gas for the jumps'
 else if(r.id==='velocity'&&!last)line='Target 95 km/h  ·  trap in '+metres(d)
 else if(r.id==='skyline'){
  line=r.inZone?(r.score>=e.gold?'Gold pace  ·  bring it home':r.score>=e.target?'Target met  ·  '+e.gold+' m for Gold':'Keep '+e.pace+' km/h or more'):n.d>=5.83?'Move inside the neon lines':g.contact>0?'Scrape  ·  score paused':'Accelerate to '+e.pace+' km/h'
  ink=r.inZone?mint:gold
 }
 else if(r.id==='rival'||r.id==='duel'||r.id==='express'||r.id==='summit'||r.id==='market'){
  const delta=n.s-runTarget(g)
  line=metres(Math.abs(delta))+(delta<0?' behind':' ahead')
  ink=delta<0?gold:mint
 }else if(g.sky&&n.s<118)line='Keep the amber lights in sight'
 else if(d<78||W<182)line=(last?'Finish':g.sky?'Next ring':'Next gate')+'  ·  '+metres(d)
 return {line,urgent,ink}
}
function weatherOverlay(c,g,cam,w,h){
 const {rain=0,lightning=0}=g.climate||{}
 if(rain<.035||cam?.tunnel)return
 c.save()
 if(lightning>0){
  c.fillStyle='rgba(202,225,255,'+lightning*.24+')';c.fillRect(0,0,w,h)
 }
 c.strokeStyle='#d5f3ff'
 const wind=g.speed*.002+Math.sin(g.a)*.18
 for(let j=1;j<4;j++){
  c.lineWidth=.36+j*.27
  c.globalAlpha=rain*(.085+j*.045)
  c.beginPath()
  for(let i=j;i<Math.min(290,w*.34)*rain;i+=3){
   const x=((i*.618034+g.t*.09*wind+20)%1)*w
   const y=((i*i*.13132+g.t*(1.6+.27*j))%1)*(h+26)-16
   const span=4+j*3.7
   c.moveTo(x,y);c.lineTo(x+span*(wind+(x/w-.5)*g.speed*.034),y+span)
  }
  c.stroke()
 }
 c.restore()
}
function radioCaption(c,g,w,h,opt){
 const b=g.broadcast
 if(!b||!g.log.radio||g.t-b.at>=4.85||h<420&&!g.outcome||g.finale||g.outcome&&!g.sky)return
 const caption=reports[b.id],width=Math.min(w-36,w>=610?Math.min(w-390,420):420),x=w/2
 const parts=caption.split(' '),lines=['']
 c.font='bold 12px Arial'
 for(const word of parts){
  if(c.measureText(lines.at(-1)+' '+word).width>width-34)lines.push(word)
  else lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
 }
 const H=lines.length*15+13,compact=w<610||h<420
 const y=g.outcome?h-opt.bottom-H-15:compact?opt.top+(g.offer?176:w<446?128:96):h-opt.bottom-70-H
 box(c,x-width*.5,y,width,H,11,'#081b30d6','#fff2cc44')
 circle(c,x-width*.5+11,y+H/2,2.7,gold)
 lines.forEach((str,i)=>text(c,str,x+3,y+14+i*15,12,cream,'center',false,600))
}
function objectives(c,g,w,h,opt) {
  const y=opt.top,mid=w*.5,narrow=w<446,nav=g.nav,race=g.race
  const W=clamp(w-2*Math.max(opt.right+(w<620?100:157),opt.left+(w<446?80:w<620?88:122)),100,292)
  let line='',urgent=false,ink=cream
  let next=y+47
  if(g.run){
    const info=runPanel(c,g,w,h,y,W)
    line=info.line;urgent=info.urgent;ink=info.ink
    next=y+57
  }else if(race){
    raceBar(c,g,mid,y,W)
    next=y+60
    if(race.stage==='ready')line='Hold Gas to start'
    else if(race.stage==='count'||race.time<.55) {
      const ready=race.stage==='count'
      c.save();c.shadowBlur=15;c.shadowColor=navy
      text(c,ready?Math.ceil(race.count):'GO',mid,h*.38,clamp(h*.15,40,78),ready?cream:mint,'center',true,950)
      c.restore()
    } else if(race.missed||nav.wrong||nav.d>16) {
      line='Missed gate · tap Recover';urgent=true
    } else if(g.awardTimer>0) {
      const split=race.splits.at(-1),best=race.best[race.next-1]
      const delta=best==null?'':(split<=best?'  ·  −':'  ·  +')+Math.abs(split-best).toFixed(2)+' vs best'
      line='Gate '+race.next+'  ·  '+split.toFixed(2)+' s'+delta
      ink=split>best?gold:mint
    } else if(W<238){
      const left=Math.max(0,cableGates[race.next].s-nav.s)
      line=(race.next===3?'Finish':'Next gate')+'  ·  '+metres(left)
    }
  }else if(g.rally){
    const q=gateInfo(g)
    box(c,mid-W/2,y,W,43,13,panel,'#ffffff44')
    const size=W<155?11:13.5
    text(c,(g.phase+1)+'/3  '+q.name,mid,y+12,size,cream,'center',true,900)
    text(c,g.score+' pts',mid-6,y+30,11.5,gold,'right')
    routeArrow(c,mid+5,y+29,q.bearing,mint)
    text(c,q.d<10?q.d.toFixed(1)+' m':metres(q.d),mid+17,y+30,11.5,mint,'left')
    const hintInfo=sunHint(g,q)
    line=hintInfo[0];urgent=hintInfo[1];ink=hintInfo[2]||cream
    if(g.phase===1&&q.d<slideDistance){
      const span=Math.min(82,W*.4),dy=narrow?y+124:next+30
      path(c,[[mid-span,dy],[mid+span,dy]],navy,6)
      path(c,[[mid-span,dy],[mid-span+2*span*clamp(g.slide/slideTarget),dy]],mint,4)
    }
    if(g.awardTimer>0&&g.shots.length&&!g.ready){
      const shot=g.shots.at(-1),skill=g.phase===1?shot.speed+' km/h':shot.slip+'° slide'
      hint(c,'+'+shot.points+'/'+pointsMax[g.phase-1]+'  ·  '+skill+'  ·  '+(shot.clean?'Clean':'No clean bonus'),mid,narrow?y+125:next+31,narrow?w-16:Math.min(w-176,320),false,mint)
    }
  }else{
    const atPoint=g.secret&&Math.hypot(g.x-places[8][0],g.z-places[8][1])<68
    const guided=nav?.offroad!=null
    const id=guided?nav.offroad:g.offroad,road=trailRoads[id]
    const branch=g.onSpur&&g.offroad===id
    const tourName=guided?trails[id].name:nav?.goal===8&&!g.secret?'Hidden view':nav?.title||places[nav?.goal]?.[2]||localName(g)
    const local=road?trails[id].name:atPoint?'Copper Point':localName(g)
    const name=branch&&(!nav||guided)?(found(g,9+id)?places[9+id][2]:'Hidden trail'):nav?tourName:local
    const wide=Math.min(W,nav?225:174)
    const size=Math.min(W<150?12:14,(wide-13)*1.69/name.length)
    box(c,mid-wide/2,y,wide,nav?44:32,14,panel,'#fff4dd3d')
    if(guided&&(branch||nav.d>12)){
      text(c,name,mid,y+12,size,cream,'center',true,900)
      text(c,branch?'Explore':'Trail nearby',mid,y+30,11.5,mint)
      if(!branch&&!g.onSpur&&nav.d>45)line='Recover rejoins the trail'
    }else if(nav){
      const left=nav.tour?tourStops[nav.stop]-nav.s:nav.route.length-nav.s
      const suffix=nav.tour?' · '+nav.stop+'/8':''
      text(c,name,mid,y+12,size,cream,'center',true,900)
      routeArrow(c,mid-37,y+30,nav.turn,mint)
      text(c,metres(Math.max(0,left))+suffix,mid+9,y+30,11.5,mint)
      if(!g.onSpur&&(nav.wrong||nav.tour&&nav.d>19))line=nav.tour?'Tap Recover to rejoin the tour':'Turn back towards the route'
      else if(!g.onSpur&&g.advice&&g.speed>g.advice.cap+2&&nav.offroad==null)line='Bend ahead  ·  '+Math.round(g.advice.pace*3.6)+' km/h'
      else if(g.odometer<15&&g.t<8)line=nav.tour?'Grand Tour  ·  follow the arrows':'Follow the mint arrows'
    }else{
      const clock=g.climate&&wide>147&&name.length<=16?clockText(g.climate.hour):''
      text(c,name,mid-(clock?20:0),y+16,clock?Math.min(size,12.9,(wide-53)*1.76/name.length):size,cream,'center',true,900)
      if(clock)text(c,clock,mid+wide*.5-10,y+16,11,mint,'right')
      next=y+38
      if(road)line=''
      else if(g.odometer<22&&g.t<11)line=g.t<4.5?'Drag to steer  ·  Hold Gas':'5 islands  ·  Open the map'
      else if(g.odometer>40&&g.odometer<103&&g.stamps===128)line='Tap the map to choose a route'
      else if(g.place===5&&Math.abs(g.x)<470&&Math.abs(g.z)<470&&!g.secret&&g.hold<=0&&g.odometer%160<68)line='Look for a dirt road to the sea'
    }
    let brakeCue=''
    if(road&&(!nav||guided)&&!branch&&!nav?.wrong&&(guided?nav.s>=nav.approach-1&&nav.d<9:g.offroad===id)){
      const s=guided?nav.s-nav.approach:g.trailS,dir=guided||g.along>=0?1:-1
      let jump=Infinity,corner=Infinity
      for(const crest of road.crests){
        const d=(crest-s)*dir
        if(d>0&&d<jump)jump=d
      }
      // Warn early enough for a driver to lift, react and brake on dirt.
      for(const turn of road.bends){
        const d=(turn.s-s)*dir,target=turn.pace/3.6
        const need=(g.speed*g.speed-target*target)/12+g.speed*.81+7
        if(d>0&&d<corner&&d<need&&d<jump&&g.speed>target+1.1){
          corner=d
          brakeCue=turn.side*dir>0?'Brake for right':'Brake for left'
        }
      }
      const fork=road.forks.some(a=>(a-s)*dir>0&&(a-s)*dir<36)
      if(jump<70){line='Jump in '+metres(Math.max(1,jump))+'  ·  Hold Gas';ink=gold}
      else if(fork&&!found(g,id+9)){line='Teal flags  ·  Hidden trail';ink=mint}
    }
    if(g.signal&&Math.abs(g.z+1412)<52){
      const a=g.signal
      line=a.count?a.count+'/3 lights  ·  '+Math.ceil(Math.max(0,a.until-g.t))+' s left':'Cross all 3 violet lights in 30 s'
      ink='#e4caff'
    }
    const land=g.touchdown
    if(g.air){
      line='Air  ·  '+g.air.metres.toFixed(1)+' m  ·  '+g.air.time.toFixed(2)+' s';ink=gold
    }else if(land?.clean&&g.t-land.at<1.85){
      line=(land.record?'Best jump':'Jump')+'  ·  '+land.metres.toFixed(1)+' m  ·  '+land.time.toFixed(2)+' s';ink=mint
    }
    if(brakeCue&&!g.air){
      line=brakeCue+(land?.clean&&g.t-land.at<1.85?'  ·  '+land.metres.toFixed(1)+' m jump':' bend')
      urgent=true;ink=cream
    }
  }
  if(g.offer&&g.broadcast&&g.t-g.broadcast.at<4.85&&w<610&&!urgent)line=''
  const spoken=g.message.startsWith('Radio Sole')&&g.log.radio&&h>=420&&g.broadcast&&g.t-g.broadcast.at<4.85
  const timing=g.activity==='free'&&g.signal?.count>0&&Math.abs(g.z+1412)<52
  if(g.hold>0&&g.message&&!urgent&&!spoken&&!timing){line=g.message;urgent=false;ink=g.newView>=0?mint:cream}
  if(line){
    const below=narrow
    const inviting=g.activity==='free'&&g.offer
    const yy=below?Math.max(next,y+(inviting?146:94)):next
    if(opt.pad){
      const p=opt.pad
      line=line.replace('Drag to steer','Left stick').replace('Hold Gas','Hold '+p.gas)
        .replace('Tap the map','Press '+p.map).replace('Open the map',p.map+' for map')
        .replace('Tap Recover','Press '+p.recover).replace('tap Slide','tap '+p.slide).replace('hold Slide','hold '+p.slide)
    }
    hint(c,line,mid,yy,below?w-18:Math.min(355,w-2*(opt.left+(w<620?92:123))),urgent,ink)
  }
}
function burst(c,w,h,t,x,y,col,j){
 const a=t-j*.48
 if(a<0||a>1.68)return
 let R=rng(j*71+57),s=Math.min(h,w)*.34,life=clamp(a/1.58)
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-life**2
 for(let i=0;i<59;i++){
  let v=TAU*R(),u=s*(.43+R()*.56),dx=Math.sin(v)*u,dy=Math.cos(v)*u
  const p=k=>[x+dx*(1-Math.exp(-k*2)),y+dy*(1-Math.exp(-2*k))+k*k*s*.33]
  path(c,[p(Math.max(0,a-.11)),p(a)],i%3?col:cream,1.7+.7*R())
  if(i%4===0)circle(c,...p(a),2.31,col)
 }
 c.restore()
}
export function paintHud(c,w,h,g,cam,opt={}){
 const {preview=false,help=false,zoom=false,touch=null,bottom=0,top=0,mode='drive'}=opt
 const short=h<450,small=w<357,mid=w*.5,low=h-bottom-10,t=g.finale
 c.clearRect(0,0,w,h)
 c.save();c.lineCap='round';c.lineJoin='round'
 weatherOverlay(c,g,cam,w,h)
 let fade=c.createLinearGradient(0,0,0,h)
 fade.addColorStop(0,'#061e474f');fade.addColorStop(.21,'#07163700');fade.addColorStop(.66,'#260f1a00');fade.addColorStop(1,'#041428b8')
 c.fillStyle=fade;c.fillRect(0,0,w,h)
 // Optical bloom and brake spill are attached to the moving car.
 if(cam){
   let car=cam.view
   for(let b of [-1,1]){
    let x=car.x+Math.cos(car.a)*b*.605-Math.sin(car.a)*2.22,z=car.z-Math.sin(car.a)*b*.605-Math.cos(car.a)*2.22
    let v=point(cam,[x,car.y+.735+car.spring+(car.lean+car.roll)*b*.605-2.2*(car.slope+car.pitch),z])
    if(v&&Math.cos(cam.a-car.a)>.42){
     let X=v[0]*w,Y=v[1]*h,k=(car.brake||car.lock)?1.4:.64,r=h*cam.scale*k*.59/v[2]
     let a=c.createRadialGradient(X,Y,0,X,Y,r);a.addColorStop(0,'#ff22007d');a.addColorStop(1,'#ff240000')
     c.fillStyle=a;c.fillRect(X-r,Y-r,2*r,2*r)
    }
   }
 }
 if(g.flash>.01||g.rumble>.25){c.globalAlpha=clamp(g.flash+g.rumble*.16);c.fillStyle=g.flash>.01?cream:orange;c.fillRect(0,0,w,h);c.globalAlpha=1}
 if(mode==='start'||mode==='results'||mode==='menu'){c.restore();return}
 if(t){
   if(t<2.36){
    let shot=g.shots[1]
    box(c,12,top+11,178,31,8,panel);text(c,'●   MILL SLIDE REPLAY',101,top+27,12,gold,'center',true)
    let bx=short?138:mid
    box(c,bx-123,low-55,246,44,11,panel)
    text(c,shot.slip+'° peak slide   ·   '+shot.speed+' km/h',bx,low-40,14,cream,'center',true)
    text(c,'+'+shot.points+' pts   ·   '+(shot.clean?'Clean sector':'Contact or reset'),bx,low-22,12,mint)
   }else{
    let k=smooth((t-2.36)/.4)
    let wash=c.createLinearGradient(0,0,0,h*.9);wash.addColorStop(0,'#260a4fc9');wash.addColorStop(1,'#8b1c3626')
    c.globalAlpha=k;c.fillStyle=wash;c.fillRect(0,0,w,h)
    const beacon=point(cam,[342,height(342,163)+40.77,163])
    if(beacon){
     let x=beacon[0]*w,y=beacon[1]*h
     const flare=c.createRadialGradient(x,y,0,x,y,h*.185)
     flare.addColorStop(0,'#ffffd8');flare.addColorStop(.14,'#ffeb73ba');flare.addColorStop(1,'#ff8c2a00')
     c.fillStyle=flare;c.fillRect(x-h*.19,y-h*.19,h*.38,h*.38)
     for(let b of [-1,1]){
      let X=b>0?w:0,Y=y+h*(.045+b*.039*Math.sin(t*3.7))
      let ray=c.createLinearGradient(x,y,X,Y);ray.addColorStop(0,'#fffde8fa');ray.addColorStop(1,'#ffec9653')
      path(c,[[x,y-1],[X,Y-h*.043],[X,Y+h*.043],[x,y+1]],ray,0)
     }
    }
    for(let j=0;j<9;j++)burst(c,w,h,t-2.36,w*(j%2?.84:.16),h*(.28+(j*.37)%.25),[mint,orange,gold][j%3],j)
    c.shadowColor=navy;c.shadowBlur=8
    text(c,'BEACON LIT',mid,h*.087,Math.min(42,h*.076,w*.11),cream,'center',true,950)
    text(c,'FARO DEL SOLE    /    '+g.score+' PTS',mid,h*.087+Math.min(33,h*.072),short?11:13,gold)
    c.shadowBlur=0;box(c,mid-146,low-55,292,51,14,panel)
    text(c,g.shots[2].offset+' m from centre   ·   +'+g.shots[2].points+' pts',mid,low-39,14,cream,'center',true)
    text(c,g.shots[0].speed+' km/h sprint   ·   '+g.shots[1].slip+'° slide   ·   '+g.shots.filter(o=>o.clean).length+'/3 clean',mid,low-18,12,mint)
   }
   c.restore();return
 }
 if(g.bright>0){
   for(let j=0;j<10;j++)burst(c,w,h,4-g.bright,w*(.15+.7*(j%2)),h*(.28+.12*Math.sin(j)),j%2?gold:mint,j)
 }
 if(g.rumble>.05){
   const sx=g.contactSide>0?w:0
   const tint=c.createLinearGradient(sx,0,mid,0)
   tint.addColorStop(0,'rgba(255,77,28,'+g.rumble*.85+')');tint.addColorStop(1,'#fd4a2400')
   c.fillStyle=tint;c.fillRect(0,0,w,h)
 }
 if(g.shards.length&&cam){
  for(let [i,p] of g.shards.entries()){
   let tail=point(cam,[p.x-p.vx*.059,p.y-p.vy*.06,p.z-p.vz*.059]),tip=point(cam,[p.x,p.y,p.z])
   if(!tip||!tail)continue
   let A=[tip[0]*w,tip[1]*h],B=[tail[0]*w,tail[1]*h]
   c.globalAlpha=clamp(p.time*3.6)
   path(c,[A,B],p.hot?'#ff571b':'#39253b',p.hot?3:3.4)
   if(p.hot){path(c,[A,B],'#fff8c1',1.45);circle(c,...A,1.97,'#fffab2')}
  }
  c.globalAlpha=1
 }
 if(!preview) {
  radioCaption(c,g,w,h,opt)
  if(g.run?.id==='ashfall'){
    c.save()
    const glow=c.createLinearGradient(0,0,0,h*.69)
    glow.addColorStop(0,'#260f20a3');glow.addColorStop(.42,'#dd421f31');glow.addColorStop(1,'#f36d2200')
    c.fillStyle=glow;c.fillRect(0,0,w,h)
    for(let j=0;j<64;j++){
      const x=(j*.61803+g.t*(.069+j%3*.032))%1*w
      const y=(j*3.769+g.t*(.23+j%7*.019))%1*h
      const n=.6+(j%4)*.62
      c.fillStyle=j%5===0?'#feaa27':j%3===0?'#ff491b':'#240e26a1'
      c.beginPath();c.ellipse(x,y,n*.49,n*1.85,-.93,0,TAU);c.fill()
    }
    c.restore()
  }
  if(!g.outcome){speed(c,g,w,h,opt);steerPad(c,g,opt,w,h)}
  if(!g.outcome)objectives(c,g,w,h,opt)
  if(g.outcome){
    c.save();c.shadowColor=navy;c.shadowBlur=14
    const heading=g.outcome==='pass'?(g.sky?'HOME AT LAST':g.run.id==='ferry'?'ALL ABOARD':'COMPLETE'):g.outcome==='fail'?'TRY AGAIN':g.outcome==='won'?'VICTORY':g.outcome==='tour'?'TOUR COMPLETE':'CABLE CAR WINS'
    if(g.sky)c.globalAlpha=1-smooth((g.finalHold-2.12)/1.24)
    text(c,heading,mid,h*(g.sky?.116:.26),Math.min(w*.082,h*(g.sky?.087:.115),62),g.outcome==='lost'?cream:gold,'center',true,950)
    c.restore()
  }
 }
 c.restore()
}
