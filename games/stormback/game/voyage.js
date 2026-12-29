import {insert,initTrial,currentCue,controlTrial,ritualHint,settleFang} from './encounters.js'
import {logbook,regions} from './atlas.js'
import {DT,clamp,ease,cos,sin,PI,mix,abs,min,max,floor,boards,beasts,spine,spot,height,wake,rail} from './surf.js'
export const skills={s:"Passage",j:'Land',a:'Fly through',c:'Rescue',b:'Evade',l:'Slalom',p:'Reflect',r:'Grind',g:'Fang grind',d:'Duck',f:'Catch ray',w:'Glide',t:'Spin',e:'Shield',m:'Pursue',v:'Crosswind',k:'Break seal',x:'Choose'}
export const gear=[
 ['Copper shell','Soak up one extra collision.',0],
 ['Silk tether','Reach farther for rays, survivors and shields.',3],
 ['Rail shoes','Catch rails and fangs from farther away.',6],
 ['Featherfoil','Tighter steering in flight and against gusts.',12],
 ['Sun dial','Longer release windows for parries and jumps.',20],
 ['Fireglass','Longer boosts on clean dives and parries.',29]
]
export const isFlight=c=>'jawftk'.includes(c)
export const isTrail=c=>'lmv'.includes(c)
export const isJaw=c=>c==='g'||c==='b'
const beat={c:2.85,d:3.05,b:4.36,g:4.44,r:4.66,x:3.89,l:4.73,j:4.26,a:4.05,f:4.35,w:4.64,p:3.63,e:3.29,k:4.27,t:4.55,m:4.84,v:4.74}
const pace=[42,44,48,50,47,51,53,55]
export function region(id){
 const zone=floor(id/8),[place,name,,,,,sky,scales,armor,fin,tip,light,crest]=regions[zone]
 return {...beasts[sky],place,name,pace:pace[zone],wind:zone,scales,armor,fin,tip,light,crest}
}
export function chart(id,branch=0){
 const zone=floor(id/8),b=region(id),row=logbook[id]
 const path={id,zone,b,level:{zone,id,route:branch},story:true,branch,steps:[],gates:[],pads:[],acts:[],sections:[],end:0}
 const {steps,gates,pads,sections}=path
 const rate=b.pace+5
 let z=0
 for(let part=0;part<4;part++){
   const [focus,line]=row[[2,3+branch,5,6][part]].split(':')
   const start=z,first=steps.length
   let count=0
   for(const [j,symbol] of [...line].entries()){
     const side=symbol.toUpperCase()===symbol?1:-1,c=symbol.toLowerCase()
     const duration=beat[c]*(1+.063*sin(1.56*j+part*.9+zone))
     const flight=isFlight(c),trail=isTrail(c),jaw=isJaw(c)
     const at=z+rate*(flight||trail||c==='r'?1.96:jaw?2.98:c==='p'?2.38:2.13)
     let lane=side*({g:.36,b:-.6,j:.43,t:.38,k:.41,w:.49,a:.48}[c]??.56)
     if(id===0&&!part&&!j)lane=0
     const target=at+rate*(c==='w'?1.68:c==='a'?.78:c==='f'?1.06:1.39)
     const length=rate*(c==='r'?1.37:trail?1.67:0)
     const until=flight?max(target+rate*.53,at+rate*1.96):c==='r'||trail?at+length:at+(c==='p'?rate*.24:0)
     const event={c,side,lane,part,at,target,length,until,start:z,focus:c===focus,i:steps.length}
     if(c===focus)count++
     if(flight)pads.push({s:at})
     if(jaw){
       event.jaw=gates.length
       gates.push({s:at-143,bite:at,lane,side,i:gates.length})
     }
     steps.push(event);z+=rate*duration
     if(j===line.length-1)z=max(z,until+rate*.43)
     z=insert(path,part,j,z,rate)
   }
   const need=Math.ceil((line.length-(part?0:1))*(zone<2?.52:zone<6?.6:.65))
   sections.push({first,last:steps.length-1,start,end:z,focus,need,hits:zone>=4&&count>=3?2:1,part})
 }
 path.end=z
 path.level.fork=steps.find(k=>k.c==='x').at
 path.level.join=sections[1].end+15
 path.level.acts=path.acts
 path.level.end=z
 path.level.passes=steps.filter(k=>'war'.includes(k.c))
 return path
}
export function voyage(path,board=0,tool=0,part=0){
 const g=wake(path,board)
 const {start,first}=path.sections[part]
 g.s=start;g.t=start/path.b.pace;g.y=height(g.s,0,g.t,path)
 g.v=path.b.pace*.84
 g.index=g.escaped=path.gates.filter(k=>k.bite<start).length
 g.run={part,first:part,i:first,tool,marks:0,focus:0,streak:0,armor:tool===0?3:2,branch:path.branch,
   uses:{},rescues:0,taken:0,secret:0,totals:[],perfect:0,used:0,miss:0}
 return g
}
export function eventAt(g){return g.path.steps[g.run.i]}
export function releaseRange(g,k=eventAt(g)){
 const d=g.s-k.at,r=g.path.b.pace+5
 const slack=g.run.tool===4?.115:0
 if(k.c==='p')return d>=-r*(.23+slack)&&d<=r*(.24+slack)
 if(isJaw(k.c))return d>=-r*.77&&d<=-r*.06
 return d>=-r*(.41+slack)&&d<=r*(.19+slack)
}
export function trackLane(k,z){
 const f=clamp((z-k.at)/(k.length||1))
 if(k.c==='l')return k.lane*cos(f*PI*2)
 if(k.c==='v')return k.lane*(1-1.59*f)
 if(k.c==='m')return k.lane*cos(PI*1.42*f)+k.side*.14*sin(f*PI*3)
 if(k.c==='f')return k.lane-.54*k.side*clamp((k.target-z)/75)
 return k.lane
}
export function lineUp(g,k){
 if(k.c==='s')return currentCue(g,k).x
 return isTrail(k.c)?trackLane(k,g.s+g.v*.14):k.lane
}
export function instruction(g){
 if(g.result)return ''
 const k=eventAt(g),h=g.run
 if(!k||k.part>h.part)return 'Carry the light'
 if(k.c==='s')return ritualHint(g,k)
 const {c,at,side}=k,delta=lineUp(g,k)-g.x-.064*g.vx
 const dir=delta<-.235?'‹ Left':delta>.235?'Right ›':'Aligned'
 const open=releaseRange(g,k)
 if(g.path.id===63&&h.part===3&&c==="c"&&!h.good)return "Mother  ·  "+dir
 if(g.grind)return c==='r'?'Hold to ride the rail':'Fang grind'
 if(h.good)return g.air?'Press to land':'Hold to accelerate'
 if(g.air){
   if(c==='t'&&!g.style&&g.vy>0)return 'Swipe up to spin'
   if('waf'.includes(c)&&g.s<k.target)return (c==='w'?'Float  ·  ':'Fly  ·  ')+dir
   if(g.flight<.65&&!g.diving)return 'Aim  ·  '+dir
   return g.down?'Keep holding  ·  '+dir:'Press to land  ·  '+dir
 }
 if(isFlight(c)){
   if(g.s>at+16)return h.i===g.path.steps.length-1?'Final fin missed':'Next fin ahead'
   if(open)return g.down&&h.hold>=.52?'Release to launch':'Hold, then lift'
   return (g.path.id===63&&h.i===g.path.steps.length-1?'Last seal  ·  ':g.down?'Gold fin  ·  ':'Hold  ·  ')+dir
 }
 if(c==='x'){
   const r=regions[g.path.zone],topics=logbook[g.path.id]
   return '‹ '+r[4]+' · '+skills[topics[3][0]]+'   /   '+r[5]+' · '+skills[topics[4][0]]+' ›'
 }
 if(c==='b')return side*g.x<-.13?'Safe  ·  hold this line':dir+'  ·  dodge bite'
 if(c==='d')return 'Hold low  ·  '+dir
 if(c==='p')return open?'Release to reflect  ·  '+dir:'Charge  ·  '+dir
 if(c==='r'||c==='g'){
   const aligned=abs(k.lane-g.x)<(h.tool===2?.53:.34)
   return open&&aligned?(c==='r'?'Release onto rail':'Release for fang'):(c==='r'?'Blue rail  ·  ':'Gold fang  ·  ')+dir
 }
 return skills[c]+'  ·  '+dir
}
function message(g,toast,note,t=1.1){Object.assign(g,{toast,note,timer:t})}
function hit(g,k){
 const h=g.run
 if(h.good)return
 h.good=true;h.marks++;h.streak++;g.combo++
 h.uses[k.c]=(h.uses[k.c]||0)+1
 if(k.focus)h.focus++
 const prize=200+50*min(9,g.combo)+(k.focus?175:0)
 g.points+=prize
 const c=k.c
 if(c==='e'||c==='c'||c==='f')h.rescues++
 if(c==='g'||c==='b'&&g.grind)g.fangs++
 if(c==='p'||c==='k'){g.pulse=g.s;g.impact=.85}
 if(c==='k'||c==='t'||c==='j')g.gold++
 if('pkjtgra'.includes(c))g.boost=h.tool===5?2.17:1.37
 if(g.path.id===63&&h.part===3&&c==='c'){
    h.motherTime=g.time;message(g,'Together','Bring her aboard',1.05)
 }
 else if(g.path.id===63&&h.i===g.path.steps.length-1)message(g,'Seal broken',h.motherMiss?'Mother is still out there':'The bell is ready')
 else if(h.streak===4&&h.armor<(h.tool?2:3)){h.armor++;h.streak=0;message(g,'Shell restored','Four linked moves')}
 else message(g,{k:'Seal broken',p:'Reflected',c:'Saved',e:'Protected',w:'Soaring',m:'In their wake',l:'Clean line',g:'Fang grind',r:'Rail rider',f:'Ray caught',j:'Perfect',t:'360°',a:'Threaded',b:'Escaped',d:'Under cover',v:'Wind dancer'}[c],'+'+prize+(k.focus?'  ·  '+skills[c]+' '+h.focus:''))
 g.events.push(({p:'reflect',k:'reflect',c:'rescue',e:'rescue',f:'rescue',g:'fang',r:'fang',j:'perfect',t:'perfect'})[c]||'chime')
}
function fail(g,why,bite=false){
 g.result=bite?'bite':'lost'
 g.reason=why;g.events.push('fail');g.impact=.79
}
const tips={j:'Land on gold with your thumb down.',k:'Press at the apex and stomp the seal.',w:'Stay off the screen until the far gate.',a:'Float through the high window.',t:'Swipe up while rising. Hold to land.',f:'Follow the ray into the air.',c:'Steer into the lantern.',p:'Lift on the red flare to reflect.',d:'Stay low under the mint opening.',r:'Line up, release on blue, then hold.',g:'Hold the thin gold line. Release before the bite.',b:'Move to the mint side.',l:'Weave between the lanterns.',m:'Trace the glowing wake.',e:'Hold in front of the red bolt.',v:'Steer into the gust.'}
export const tip=c=>tips[c]
function resolve(g,k){
 const h=g.run,c=k.c
 if(c==='x'){
   h.branch=Number(g.x>0)
   if(h.branch!==g.path.branch)g.path=chart(g.path.id,h.branch)
   message(g,regions[g.path.zone][4+h.branch],'Path chosen');g.events.push('chime')
 }else if(!h.good){
   g.combo=h.streak=0;h.miss++;g.v*=.88
   if('bdpegwv'.includes(c)){
     h.armor--;g.snap=1;g.events.push('damage')
     if(h.armor<0){fail(g,tips[c],isJaw(c));return}
     message(g,'Shield hit',h.armor?'Shells left · '+h.armor:'Last chance')
   }else if(h.motherMiss&&c==='c')message(g,'Mother is stranded','Catch her at the mint posts')
   else message(g,'Missed',tips[c])
 }
 if(isJaw(c)){g.index++;g.escaped++}
 h.i++;h.good=h.tried=h.fired=false;h.taken=h.used=0
}
function checkpoint(g){
 const h=g.run,p=g.path,s=p.sections[h.part]
 if(g.s<s.end)return
 if(h.lastMiss){fail(g,"Break the last seal. Land on gold with Mother aboard.");return}
 if(h.focus<s.hits||h.marks<s.need||h.motherMiss){
   fail(g,h.motherMiss?'Catch your mother at the mint posts.':h.focus<s.hits?skills[s.focus]+' '+h.focus+'/'+s.hits+'. '+tips[s.focus]:'You linked '+h.marks+' of '+s.need+' moves. Follow the mint markers.')
   return
 }
 h.totals.push({part:h.part,marks:h.marks,focus:h.focus})
 if(h.part===3){g.result='crown';g.events.push('bell');g.s=s.end;g.vx=0;g.lift=g.vy=g.turn=0;g.air=false;g.y=height(g.s,g.x,g.t,g.path);return}
 h.part++;h.marks=h.focus=0;h.armor=h.tool===0?3:2
 h.checkpoint=true;g.events.push('checkpoint');g.pulse=g.s
 message(g,'Beacon '+(h.part+1)+' / 4',skills[p.sections[h.part].focus]+' · '+p.sections[h.part].hits+' needed',1.38)
}
export function journeyStep(g,input,dt=DT){
 if(g.result)return
 const path=g.path,h=g.run,k=eventAt(g),rate=path.b.pace+5
 const c=k?.c||'',trail=k&&isTrail(c),airborne=k&&isFlight(c),jaw=k&&isJaw(c)
 const steer=clamp(input.steer||0,-1,1),held=input.down
 const q=k?.at-g.s,near=k&&releaseRange(g,k),distance=abs(g.x-k?.lane)
 g.t+=dt;g.time+=dt
 if(h.motherTime&&!h.boarded&&g.time-h.motherTime>=1.08){h.boarded=true;message(g,"Mother aboard","One last seal",1.08);g.events.push("checkpoint")}
 g.timer-=dt;g.boost=max(0,g.boost-dt);g.impact=max(0,g.impact-3.2*dt);g.snap=max(0,g.snap-2.4*dt)
 if(g.pulse>0)g.pulse+=dt*85
 if(c==='s'&&k.part===h.part){
    initTrial(g,k)
    controlTrial(g,k,input,dt)
    g.duck+=((held?1:0)-g.duck)*min(1,dt*10)
    g.down=held;h.hold=held?(h.hold||0)+dt:0
    g.y=height(g.s,g.x,g.t,path)+g.lift
    if(g.s>=k.until){
       const a=h.act
       if(a.points>=k.quota){
         h.marks++;h.uses.s=(h.uses.s||0)+1
         g.boost=1.81;g.events.push('checkpoint')
         if(a.points===k.cues.length){h.secret++;g.points+=820;g.events.push('secret')}
         message(g,k.boss?'Ward broken':k.title+' clear',a.points+' / '+k.cues.length+(a.points===k.cues.length?' · Hidden note':''),1.17)
       }else if(k.boss||h.armor===0){fail(g,k.title+' needs '+k.quota+' hits. '+['Release to fly over the gap.','Aim then release on gold.','Release high, hold low.','Charge and release at the flare.','Release to brake on each crystal.','Keep holding through the air pockets.','Release on gold when time slows.','Watch each changing cue.'][k.kind]);return}
       else{h.armor--;message(g,'Caught by the wind','Shell spent · '+h.armor+' left')}
       h.i++;h.act=null;h.tried=false;h.good=false;g.turn=g.lift=g.vy=g.style=0;g.air=false;g.y=height(g.s,g.x,g.t,path)
    }
    return
 }
 if(k&&!h.tried&&input.up&&near&&!g.air&&h.hold>=.52){
   if(airborne){
     h.tried=true;g.air=true;g.flight=g.turn=g.style=g.lift=0;g.diving=false;g.launch=g.s
     g.vy=(c==='w'?24.6:20)+g.board.kick*.76+g.charge*1.55
     g.events.push('pop')
   }else if((jaw&&q>0&&q<rate*.78||c==='r')&&abs(g.x-(jaw?k.side*.36:k.lane))<(h.tool===2?.53:.34)){
     h.tried=true;g.grind=jaw?k.at+1:k.until;g.air=true;g.flight=g.lift=0;g.launch=g.s
     g.events.push('grind')
   }else if(c==='p'&&g.charge>.32&&distance<.39)hit(g,k)
 }
 if(input.up&&near&&!g.air&&h.hold<.52&&k&&!h.good)message(g,"Charge first","Hold for a moment before lifting",.77)
 h.hold=held?(h.hold||0)+dt:0
 g.down=held
 g.duck+=((held?1:0)-g.duck)*min(1,dt*13)
 g.charge=clamp(g.charge+(held&&!g.air?1.78:-2.77)*dt)
 const wind=c==='v'&&q<rate?(.77*k.side*sin(.9+2.6*clamp(-q/k.length))):0
 const grip=h.tool===3&&(wind||g.air)?1.32:1
 const want=(steer*(g.air?1.58:2.55)*g.board.grip*grip+wind)
 g.vx+=((g.grind?0:want)-g.vx)*min(1,dt*(g.air?7:13))
 g.x=clamp(g.x+g.vx*dt,-.96,.96)
 // The harbor's wider training markers give a first-time thumb room to overshoot.
 if(path.id<3&&k&&k.c!=='x'&&!isTrail(c)&&!isJaw(c)&&g.x*k.side>.79&&k.lane!==0)g.x=k.side*.79
 const slope=spine(g.s,g.t,path.level).slope
 const velocity=path.b.pace+(held?4:-4)+(g.boost?8+g.board.boost*.6:0)-slope*8
 g.v+=(velocity-g.v)*dt*(g.air?.5:1.35)
 const last=g.s
 g.s+=g.v*dt
 if(k&&g.air){
   g.flight+=dt
   if(g.grind){
     const f=clamp((g.s-g.launch)/(g.grind-g.launch))
     const lane=jaw?k.side*.36:k.lane
     g.x=mix(g.x,lane,.19)
     g.lift=jaw?rail(f):2.5*sin(PI*f)
     if(held)h.used+=dt
     if(g.s>=g.grind){
        if(jaw||h.used>g.flight*.42)hit(g,k)
        // Scoring, charging and full steering resume at the lip. The board
        // still has to travel from the fang back down to the moving skin.
        if(jaw){g.fangEnd=k.at;h.exit=g.grind}
        else{g.lift=0;g.impact=.62}
        g.air=false;g.grind=0
     }
   }else{
     if(input.trick&&held&&g.vy>0)g.style=1
     if(held&&g.flight>.16)g.diving=true
     if(g.style)g.turn=clamp(g.turn+1.68*dt)
     g.vy-=dt*(held&&g.flight>.26?43:c==='w'?21:25)
     g.lift+=g.vy*dt
     if(g.s>=k.target&&last<k.target&&g.lift>(c==='w'?3:4)&&distance<(h.tool===1&&c==='f'?.69:.47)&&'awf'.includes(c))hit(g,k)
     if(g.lift<=0){
       const d=g.s-g.launch
       g.jumps++;g.longest=max(g.longest,d)
       if(g.turn===1)g.spins++
       const aim=abs(g.s-k.target)<rate*.51&&distance<.46&&held
       if(aim&&('jk'.includes(c)||c==='t'&&g.turn===1))hit(g,k)
       if((c!=='t'&&g.turn===1&&h.good)||c==='t'&&h.good&&abs(g.s-k.target)<10){
          h.secret++;g.points+=480;g.events.push('secret');message(g,'Hidden note','+480  ·  '+h.secret+' found')
       }
       g.lift=g.vy=g.turn=0;g.air=false;g.impact=1;g.pulse=g.s;g.events.push('land')
     }
   }
 }
 if(h.exit)settleFang(g,h,dt)
 g.y=height(g.s,g.x,g.t,path)+g.lift
 if(k&&h.part===k.part){
   if(jaw&&q>0&&q<rate*2.29&&!h.roared){g.events.push('roar');h.roared=true}
   if(jaw&&g.s>=k.at&&last<k.at){
     g.snap=1;g.events.push('snap');h.roared=false
     if(c==='b'&&g.x*k.side<=-.13)hit(g,k)
   }
   if(trail&&g.s>=k.at){
     h.used++
     if(abs(trackLane(k,g.s)-g.x)<.435)h.taken++
     if(h.taken>h.used*(c==='l'?.66:.54)&&g.s>=k.until){
       hit(g,k)
       if(h.taken>h.used*.94){h.secret++;g.points+=480;g.events.push('secret');message(g,'Hidden note','Flawless trail · +480')}
     }
   }
   if(!h.good&&g.s>=k.at){
     if((c==='c'||c==='e'&&held)&&distance<(h.tool===1?.69:.43))hit(g,k)
     if(c==='d'&&distance<.47&&g.duck>.67)hit(g,k)
   }
   if(g.s>=k.until&&!g.air){
     if(path.id===63&&h.part===3&&c==='c'&&!h.good)h.motherMiss=true
     if(path.id===63&&h.i===path.steps.length-1&&!h.good)h.lastMiss=true
     resolve(g,k)
   }
 }
 if(!g.result)checkpoint(g)
}
