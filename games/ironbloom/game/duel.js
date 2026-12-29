import {rule,book,locks,sealPattern} from './book.js'
import {clamp,mix} from './matrix.js'
export const HZ=120,DT=1/HZ
export const names={a:'Left hook',b:'Right hook',G:'Bell hammer',D:'High anvil',C:'Rush',L:'Right sweep',R:'Left sweep',l:'Left fuse',r:'Right fuse',s:'Heart fuse',V:'Siphon',F:'False dawn',J:'Echo',T:'Lockjaw'}
export const words={'-1':'Left',0:'Core',1:'Right'}
export const keys=['left','core','right','guard','west','east','bloom']
export function plan(level,frame=0,graft=0,mode='story',assist=false,checkpoint=null){
 const spec=book[level]
 const hard=mode==='iron'||mode==='wake',trial=mode==='spar'
 const maxHull=[112,112,94,144][frame]+(assist?35:0)
 const phase=checkpoint?.phase||0
 const d={
  level,spec,frame,graft,mode,assist,hard,trial,maxHull,hull:maxHull,phase,phases:spec.phrases.length,
  time:0,clock:0,elapsed:0,stop:0,slow:0,shake:0,hit:0,hurt:0,stun:0,flash:0,broken:0,smash:0,
  heat:0,hot:0,pollen:graft===4?50:0,block:0,dodge:0,cd:0,dir:1,arm:1,action:'',swing:0,
  queue:null,streak:0,combo:0,perfect:0,evades:0,damage:0,parts:0,blooms:0,blows:0,
  phrase:0,mark:0,seq:'',token:'',turn:0,last:0,same:0,counter:0,bonus:0,
  status:'ready',dur:.68,left:.68,events:[],text:'',textFor:0,orbit:0,slide:0,
  target:0,guarded:false,lesson:'',tip:level===0&&mode==='story'&&!checkpoint?1:0,
  weak:[0,0],see:0,phaseTime:0,seed:level*79+17,lastMove:'',missed:'',aura:0,hold:0,
  best:0,bloom:0,banked:0,links:0,parries:0,vents:0,crack:0,open:false
 }
 if(checkpoint){
   for(const k of ['elapsed','time','perfect','evades','damage','parts','blooms','blows','best','banked','parries','links','vents','pollen'])d[k]=checkpoint[k]||0
   d.hull=clamp(checkpoint.hull,Math.ceil(maxHull*.52),maxHull)
 }
 launch(d)
 return d
}
export function snapshot(g){
 const p={level:g.level,phase:g.phase,hull:g.hull,frame:g.frame,graft:g.graft,assist:g.assist}
 for(const k of ['elapsed','time','perfect','evades','damage','parts','blooms','blows','best','banked','parries','links','vents','pollen'])p[k]=g[k]
 return p
}
export function stage(g){return rule(g.spec,g.phase)}
function launch(g){
 const n=g.level,z=g.spec.zone,i=g.spec.step
 g.cap=Math.round((n===0?115:n<4?196:283+z*15+(i===6?80:0)+(i===5?33:0)+g.phase*16)*(n<4?1:1.15)*(g.hard?1.15:1))
 g.lock=null;g.life=g.cap;g.weak=[0,0];g.phaseTime=0
 g.armor=stage(g)===5
 g.phrase=0;g.turn=0;g.mark=0;g.seq='';g.token='';g.open=false;g.counter=0;g.see=0
 g.heat=0;g.hot=0;g.cd=0;g.queue=null
}
const event=(g,type,dir=0,power=1)=>g.events.push({type,dir,power})
function state(g,status,dur){g.status=status;g.left=g.dur=dur;g.clock=0}
function say(g,s,d=.78){g.text=s;g.textFor=d}
function freeze(g,t,f){
 g.stop=Math.max(t,g.stop);g.shake=Math.max(g.shake,f)
}
function attack(g){
 if(g.lock){
   g.seq=g.lock.pattern;g.mark=g.lock.pos;g.streak=g.lock.pos
 }else if(g.mark>=g.seq.length){
  const p=g.spec.phrases[g.phase]
  g.seq=p[g.phrase%p.length]
  if(g.hard){
    const reply=['a','R','b','L','G','D'][((g.phrase+g.phase+g.level)%6)]
    g.seq=g.phrase%2?g.seq+reply:reply+g.seq
  }
  if(g.phrase>=p.length&&g.level>6&&g.phrase%3===0){
    if(g.same>=3)g.seq=g.last===1?'L':'R'
    else if(g.parries>=3&&g.parries>g.evades*2)g.seq=['C','L','R'][g.turn%3]
    else if(g.evades>=3&&g.evades>g.parries*2)g.seq='G'
  }
  g.phrase++;g.mark=0;g.streak=0
 }
 g.token=g.seq[g.mark++];g.turn++
 const k=g.token
 const side=g.turn%2?1:-1
 g.dir={a:-1,b:1,l:-1,r:1,s:0,L:-1,R:1,T:g.evadeDir?-g.evadeDir:((g.level+g.phase)%2?-1:1),V:side}[k]??side
 g.intent='lrsV'.includes(k)?'strike':'CLRT'.includes(k)?'dodge':'guard'
 g.echo=k==='J'?2:0
 g.target=g.intent==='strike'?g.dir:null
 g.guarded=false;g.open=false;g.crack=0
 const base={D:1.84,F:1.89,C:1.44,L:1.37,R:1.37,l:1.58,r:1.58,s:1.6,V:1.48,G:1.43,T:1.41,J:1.25}[k]||1.26
 const speed=clamp(1.08-.025*g.spec.zone-.044*g.phase-(g.hard?.109:0)+(g.assist?.18:0)+(g.level<2?.15:0),.72,1.38)
 // Accelerate the wind-up and the return. Preserve every gold defensive window.
 const tempo=g.assist?1:g.level<2?.797:.81
 const floor=g.intent==='strike'?.776:k==='F'?.994:.634
 state(g,'wind',Math.max(floor,base*speed*tempo*(g.lock?1.09:g.mark>1?.86:1)))
 event(g,'tell',g.dir)
}
export function windowFor(g){
 if(g.intent==='strike')return g.dur
 return (g.intent==='guard'?.315+(g.graft===1?.105:0):.405+(g.frame===2?.08:0))+(g.assist?.148:0)+(g.level<4?.065:0)-(g.hard?.032:0)
}
export function cue(g){
 if(g.status==='wind'){
   if(g.intent==='strike')return words[g.dir]+' strike'
   if(g.intent==='dodge')return g.token==='C'?'Dodge':g.dir===-1?'Dodge left':'Dodge right'
   return g.echo===1?'Guard again':g.token==='F'&&g.left>.64?'Feint · wait':g.left<=windowFor(g)?'Guard now':g.token==='G'?'Must guard':'Guard'
 }
 if(g.status==='rest')return (!g.open?'Shell closed':g.hot>0?'Cooling':(g.counter>0?'Counter ':'Strike ')+words[g.target].toLowerCase())
 return ''
}
export function correct(g){
 if(g.status==='rest')return g.open?keys[g.target+1]:''
 if(g.status!=='wind')return ''
 return g.intent==='guard'?'guard':g.intent==='strike'?keys[g.dir+1]:g.dir===1?'east':'west'
}
export const meter=g=>g.status==='wind'?clamp(g.left/g.dur):0
function award(g,v){g.pollen=Math.min(100,g.pollen+v)}
function harm(g,n,tip){
 const v=Math.round(n*(g.assist?.73:1)*(g.hard?1.2:1))
 g.hull=g.trial?Math.max(1,g.hull-v):Math.max(0,g.hull-v);g.damage+=v;g.hurt=.39;g.stun=.22;g.combo=0;g.streak=0;g.counter=0
 g.missed=tip
 say(g,'−'+v+'  '+tip,.94)
 freeze(g,.075,.66);event(g,'hurt',g.dir)
 if(g.hull<=0){state(g,'lost',1.36);g.lesson='';g.queue=null;event(g,'lost')}
}
function open(g,clean,interrupt=false){
 g.open=clean||!g.armor;g.guarded=clean
 g.counter=clean?1:0
 g.target=g.token==='s'?0:g.dir||1
 if(g.token==='L'||g.token==='R')g.target=-g.dir
 if(g.turn%4===0&&g.level>0)g.target=0
 if(g.graft===6&&g.action==='dodge'&&clean)g.bonus=1
 else g.bonus=0
 const extra=g.streak>=2?.302:0
 const recovery=(clean?1.139+extra:.63)+(g.level<3?.259:0)+(g.assist?.528:0)-(g.hard?.083:0)
 state(g,'rest',recovery+(interrupt?.15:0))
 g.struck=0
}
function nextAction(g,clean,interrupt=false){
 if(g.status==='lost'||g.status==='shift'||g.status==='won')return
 if(g.lock){
   if(clean)g.lock.pos++
   if(g.lock.pos===g.lock.pattern.length){g.lock=null;finishPhase(g);return}
   g.heat=0;g.hot=0;g.queue=null
   state(g,'link',clean?.23:.65);return
 }
 if(g.mark<g.seq.length&&(!interrupt||g.hard)){
   g.counter=0;attack(g)
 }else{
   g.mark=g.seq.length
   open(g,clean,interrupt)
 }
}
function impact(g){
 const k=g.token
 g.impact={at:g.time,dir:g.dir,token:k,intent:g.intent}
 const guarded=g.block>0&&g.intent==='guard'
 const dodged=g.dodge>0&&(g.intent==='guard'&&k!=='G'&&k!=='J'||g.intent==='dodge'&&(k==='C'||g.evadeDir===g.dir))
 const clean=guarded||dodged
 g.impact.clean=clean
 if(clean){
   if(g.tip===1&&g.turn===1)g.tip=2
   if(g.tip===3&&dodged)g.tip=4
   g.combo++;g.best=Math.max(g.best,g.combo);g.perfect++;g.streak++;g.flash=.32
   if(guarded){
     g.parries++;g.heat=Math.max(0,g.heat-(g.frame===0?25:11))
     event(g,'parry',g.dir);freeze(g,.106,.52)
     award(g,g.graft===7?26:13)
     say(g,'Perfect catch')
     if(!g.smash&&g.level===0&&g.turn===1){g.slow=.61;g.smash=.001;event(g,'pier',g.dir)}
   }else{
     g.evades++;event(g,'slip',g.evadeDir);freeze(g,.038,.14)
     say(g,'Clean step');award(g,9)
   }
   if(g.streak>1){g.links++;say(g,g.streak+' linked')}
 }else{
   const partial=g.intent==='guard'&&g.hold>0&&k!=='G'&&k!=='J'
   const why=partial?'Guard later':g.intent==='guard'?'Catch on gold':g.intent==='strike'?'Hit '+words[g.dir]+' sooner':k==='C'?'Dodge the rush':'Dodge '+words[g.dir]
   harm(g,partial?5:(g.level<3?10:13+g.spec.zone*.75+g.phase),why)
   if(g.status==='lost')return
   if(!g.lock&&k==='V')g.life=Math.min(g.cap,g.life+28)
 }
 g.block=0;g.dodge=0
 if(g.echo===2){
   g.echo=1;g.crack=0;g.firstEcho=clean;g.dir=-g.dir;state(g,'wind',g.assist?.91:.65);event(g,'tell',g.dir);return
 }
 if(k==='J'&&clean){
   if(g.firstEcho){award(g,12);say(g,'Twin catch  +12');g.twin=(g.twin||0)+1}
   else if(g.hard&&g.lock){say(g,'Catch both bells');nextAction(g,false);return}
 }
 nextAction(g,clean)
}
function reduce(g,v){
 const dealt=Math.min(g.life,Math.round(v))
 g.banked+=dealt;g.life-=dealt
 if(g.life>0)return
 g.combo=0;g.queue=null;g.swing=0
 if(g.level>0){
   const title=g.level===62&&g.phase===3?"Ivo’s rhythm":locks[g.spec.rival][0]
   const pattern=sealPattern(g.spec,g.phase,g.evadeDir)
   g.lock={title,pattern,pos:0}
   g.queue=null;g.heat=0;g.hot=0;g.cd=0;g.counter=0;g.block=0;g.dodge=0
   event(g,'lock');state(g,'link',g.assist?1.55:.801)
 }else finishPhase(g)
}
function finishPhase(g){
 if(g.phase+1===g.phases){
  state(g,'won',1.95);event(g,'won');g.slow=.52
 }else{
  state(g,'shift',1.15);g.slow=.206;event(g,'phase')
 }
}
function connect(g,dir,heavy=false){
 if(g.status!=='wind'&&g.status!=='rest')return
 const interrupt=g.status==='wind'&&g.intent==='strike'&&g.dir===dir
 const vent=g.status==='rest'&&g.counter>0&&g.target!==0&&dir===0&&!heavy
 const clean=g.status==='rest'&&(g.target===dir||vent)&&g.open
 if(!clean&&!interrupt&&!heavy){
   if(g.status==='rest'&&stage(g)===6&&dir!==g.target){harm(g,5,'Thorns · follow light');return}
   event(g,'clank',dir);say(g,g.status==='rest'&&g.armor&&!g.open?'Shell closed':'Deflected',.47)
   // A blocked swing bounces back. Commit to the read before buffering a guard.
   g.cd=Math.max(g.cd,g.assist?.24:.371);g.queue=null
   freeze(g,.026,.07);return
 }
 if(heavy&&g.status==='wind')return
 if(g.tip===2&&clean)g.tip=3
 const counter=g.counter>0
 const side=dir===-1?0:1
 g.blows++;g.combo++;g.best=Math.max(g.best,g.combo)
 if(dir===g.last)g.same++;else g.same=1
 g.last=dir
 let v=(counter?21:13)*(g.frame===1?1.3:g.frame===2?.87:1)
 if(counter&&stage(g)===7)g.heat=Math.max(0,g.heat-26)
 if(g.bonus&&counter)v*=2
 if(g.graft===2&&counter)v*=1.35
 if(vent){v=9;g.heat=0;g.hot=0;g.left+=.34;award(g,9);event(g,'vent')}
 if(interrupt){g.impact={at:g.time,dir:g.dir,token:g.token,intent:g.intent,cut:true,clean:true,left:g.left,clock:g.clock};v=17;g.perfect++;g.streak++;g.heat=Math.max(0,g.heat-19)}
 let bust=false
 if(dir!==0&&!heavy){
   if(g.weak[side]<3&&++g.weak[side]===3){
    g.parts++;g.breakSide=dir;g.broken=.6;bust=true;v+=16;award(g,10)
    if(g.graft===5)g.hull=Math.min(g.maxHull,g.hull+10)
    event(g,'break',dir)
   }else if(g.weak[side]>=3)v+=3
 }
 if(heavy){
   v=g.graft===4?88:67;g.blooms++;g.bloom=1.1
   if(g.graft===0)g.hull=Math.min(g.maxHull,g.hull+12)
   g.heat=0;g.hot=0;event(g,'bloom',dir)
 }else{
   award(g,counter?9:5);event(g,'hit',dir,counter?1.3:1)
 }
 g.hit=g.hitLength=heavy?.51:.28
 say(g,(heavy?'Full bloom':vent?'Heat vented':bust?'Seal broken':interrupt?'Interrupted':counter?'Counter':'Strike')+'   '+Math.round(v))
 freeze(g,heavy?.128:counter?.066:.042,heavy?1:counter?.53:.29)
 g.counter=0
 if(!g.smash&&bust){g.smash=.001;g.slow=.3;event(g,'pier',dir)}
 if(g.lock){
  say(g,'Fuse cut');nextAction(g,true,true);return
 }
 reduce(g,v)
 if(g.status==='link')return
 if(interrupt){nextAction(g,true,true);return}
 if(g.status==='rest'){
   g.struck++
   g.target=stage(g)===3?((dir+2)%3)-1:dir===0?(g.turn%2?-1:1):g.struck===1?0:-dir
   if(bust)g.left+=.39
 }
}
export function input(g,key,queued=false){
 if(!keys.includes(key)||!['wind','rest'].includes(g.status))return false
 if(g.lesson){
   if(key!==correct(g)&&!(g.token==='C'&&g.intent==='dodge'&&(key==='east'||key==='west')))return false
   if(g.cd>0||g.stun>0||g.stop>0)return false
   g.lesson='';g.tip++
 }
 const guard=key==='guard',dodge=key==='west'||key==='east',bloom=key==='bloom'
 const defense=guard||dodge
 if(g.cd>0||g.stun>0||g.stop>0){
   if(!queued&&(g.cd<.205||defense||g.stop>0))g.queue={key,ttl:defense?.29:.19}
   return false
 }
 if(!defense&&!bloom&&g.hot>0)return false
 if(bloom&&(g.pollen<100||!g.open||g.status!=='rest'||g.left<.03))return false
 g.queue=null;g.lastMove=key;g.block=0;g.dodge=0;g.hold=0
 if(guard){
  g.catchAt=g.time;g.guardDir=g.dir;g.untilImpact=g.left
  g.action='guard';g.cd=.46;g.block=windowFor(g)+DT+.0001;g.hold=.585+DT;event(g,'guard')
 }else if(dodge){
  g.dashAt=g.time;g.action='dodge';g.evadeDir=key==='west'?-1:1;g.dodge=.405+(g.frame===2?.08:0)+(g.assist?.148:0)+(g.level<4?.065:0)-(g.hard?.032:0)+DT+.0001
  g.cd=g.frame===3?.683:.547;g.slide=g.evadeDir;g.orbit+=g.evadeDir*.404
  g.heat=clamp(g.heat+(stage(g)===4?17:5),0,100);event(g,'dodge',g.evadeDir)
 }else{
  const dir=bloom?0:keys.indexOf(key)-1
  g.action=bloom?'bloom':'punch';g.arm=dir===0?-g.arm:-dir
  g.aim=dir;g.cd=bloom?.763:g.frame===1?.524:g.frame===2?.321:.394
  g.swing=bloom?.254:g.frame===1?.173:g.frame===2?.095:.121
  g.lead=g.swing;g.busy=g.cd
  if(bloom){g.pollen=0;g.left=Math.max(g.left,.49);event(g,'charge')}
  else{
   g.heat=clamp(g.heat+(g.frame===1?41:34)+(stage(g)===2&&g.last===dir?37:0),0,100)
   if(g.heat>=100){g.hot=.958;g.vents++;event(g,'hot')}
   event(g,'swing',dir)
  }
 }
 g.age=0
 return true
}
export function tick(g,dt=DT){
 g.elapsed+=dt
 if(g.stop>0){g.stop=Math.max(0,g.stop-dt);return}
 if(g.lesson)return
 if(g.slow>0){g.slow-=dt;dt*=.42}
 g.time+=dt;g.clock+=dt;g.phaseTime+=dt;g.left-=dt;g.age=(g.age||0)+dt
 for(const k of ['shake','hit','hurt','stun','flash','block','hold','dodge','cd','textFor','broken','hot','bloom'])g[k]=Math.max(0,g[k]-dt*(k==='shake'?1.86:1))
 if(g.smash)g.smash=clamp(g.smash+dt*1.84)
 g.slide*=Math.exp(-dt*3.4)
 g.heat=Math.max(0,g.heat-(g.hot?93:24)*(g.graft===3?1.45:1)*dt)
 if(g.queue){const q=g.queue;q.ttl-=dt;if(q.ttl<=0)g.queue=null;else input(g,q.key,true)}
 if(g.swing>0){
   g.swing-=dt
   if(g.swing<=0)connect(g,g.aim,g.action==='bloom')
 }
 if(g.status==='wind'&&g.left<=windowFor(g)&&!g.crack){
   g.crack=1;event(g,'flash',g.dir)
   if(g.tip===1&&g.turn===1&&!g.block&&g.cd<=0&&!g.stun&&!g.stop)g.lesson='Catch the antlers. Tap Guard on gold.'
   if(g.tip===3&&g.token==='C'&&!g.dodge&&g.cd<=0&&!g.stun&&!g.stop)g.lesson='Red rush. Tap either dodge arrow.'
 }
 if(g.tip===2&&g.status==='rest'&&g.counter&&g.clock>.12&&g.left>.32&&g.cd<=0&&!g.stun&&!g.hot&&!g.stop&&!g.struck&&g.swing<=0&&!g.queue)g.lesson='Counter now. Hit the lit '+words[g.target].toLowerCase()+' socket.'
 if(g.left>0)return
 switch(g.status){
   case 'ready':case 'rest':case 'link':attack(g);break
   case 'wind':impact(g);break
   case 'shift':
    g.phase++;launch(g);g.hull=Math.min(g.maxHull,g.hull+14)
    event(g,'checkpoint');state(g,'ready',g.assist?1.18:.52);break
 }
}
