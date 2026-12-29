import {controller,keys as padKey} from '../../shared/gamepad.js'
import {Scene} from './scene.js'
import {lessons,lessonSpec,passed} from './school.js'
import {career,level,fixture,chapters,clubs,settle,unlocked} from './cup.js'
import {roster,courts,twists,STEP} from './rules.js'
import {match,advance,snapshot,afterGoal} from './league.js'
import {preview,wind,sideOf} from './ball.js'
import {icon} from './icons.js'
import {menu,hud} from './ui.js'
import {clamp,sin,cos,abs,lerp,min,max,PI,project} from './gl.js'
import {Sound} from './sound.js'
import {Controls} from './input.js'
const $=s=>document.getElementById(s)
const wrap=(n,m)=>(n%m+m)%m
function setText(id,s){
 const el=$(id)
 if(el&&el.textContent!==s)el.textContent=s
}
const playModes=['live','ready','replay','goal']
const pretty=t=>Math.floor(Math.ceil(t)/60)+':'+String(Math.ceil(t)%60).padStart(2,'0')
const effects={shot:'fff553',steal:'ff8356',receive:'60ffff',bank:'ffe375',goal:'ffeb43',save:'6bf9ff',well:'dc73ff',pad:'f8fc51',post:'ff813e'}
export class League{
 constructor(canvas,gl,assets){
  this.canvas=canvas;this.assets=assets;this.scene=new Scene(gl,assets)
  this.storage=career();this.r=this.storage.r;this.storage.write()
  this.sound=new Sound(this.r.prefs)
  this.root=$('ui');this.input=new Controls(this,this.root)
  this.pad=controller({
    mode:()=>this.input.active()?'live':this.mode,root:()=>this.root,primary:'.hot:not(.setup)',
    active:()=>playModes.includes(this.mode),pause:()=>this.pause(),back:()=>this.back(),
    start:()=>this.mode==='home'?this.choose('instant'):this.back(),
    bindings:[['Stick','Run'],['west rt','Hold shot / tackle'],['Right-stick','Aim / curl'],['south lb','Pass / switch, hold to chip'],['east rb','Dash']],
    clear:()=>this.input.unplug(),
    play:p=>{
      if(this.input.active())this.input.controller(p)
      else if(this.mode==='replay'&&p.hit(padKey.south|padKey.east))this.skip()
    }
  })
  this.media=matchMedia('(prefers-reduced-motion: reduce)')
  this.quick={venue:0,level:0,rival:0,rule:0,duration:0}
  this.trail=[];this.fx=[];this.history=[];this.focus=[];this.scale=1
  this.time=this.accum=this.stamp=this.lastDraw=this.slow=this.fast=this.frames=0
  this.active=true;this.dirty=true;this.timed=0
  this.resetView()
  this.root.addEventListener('click',e=>{
   const target=e.target.closest('button[data-do]')
   if(!target||target.disabled)return
   e.preventDefault()
   this.sound.unlock()
   const action=target.dataset.do
   if(!['mute','skip'].includes(action))this.sound.play('tap')
   this.choose(action,e.detail===0)
  })
  this.root.addEventListener('pointerdown',()=>this.sound.unlock(),{passive:true})
  window.addEventListener('keydown',()=>this.sound.unlock())
  const blur=()=>{
   this.input.clear()
   if(playModes.includes(this.mode)&&this.mode!=='ready')this.pause()
   this.accum=0;this.stamp=0
  }
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)blur()
   this.sound.visibility(document.hidden);this.dirty=true
  })
  addEventListener('pagehide',()=>{blur();this.sound.visibility(true)})
  addEventListener('pageshow',()=>{this.dirty=true;this.stamp=0})
  addEventListener('resize',()=>this.resetView())
  this.media.addEventListener?.('change',()=>this.resetView())
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();this.active=false;blur()
   $('announce').textContent='Restoring the stadium'
  })
  canvas.addEventListener('webglcontextrestored',()=>{
   this.scene=new Scene(gl,assets);this.active=true;this.stamp=0;this.dirty=true
   $('announce').textContent='Stadium restored'
  })
  this.renderMenu('home')
  requestAnimationFrame(t=>this.frame(t))
 }
 resetView(){
  this.reduced=this.r.prefs.motion||this.media.matches
  document.body.classList.toggle('steady',this.reduced)
  const w=innerWidth||320,h=innerHeight||480
  if(this.aspect&&((this.aspect>1)!==(w/h>1)))this.input.clear()
  this.aspect=w/h;this.boxes=null
  const ratio=Math.max(.64,min(devicePixelRatio||1,2.15,Math.sqrt(1340000/(w*h)))*this.scale)
  const width=Math.round(w*ratio),height=Math.round(h*ratio)
  if(this.canvas.width!==width||this.canvas.height!==height){
   this.canvas.width=width;this.canvas.height=height
  }
  this.dirty=true
 }
 echo(id){return this.r.squad.includes(id)||unlocked(this.r,id)}
 quickSpec(){
  const q=this.quick,[rival,a,b]=clubs[q.rival]
  return {arena:q.venue,difficulty:[.185,.46,.737,1][q.level],style:(q.rival+q.venue)%8,rule:q.rule,seconds:[60,90,120,30][q.duration],rivals:[a,b],rival,seed:(this.r.matches*17+1)%997}
 }
 display(){
  const s=this.m?.spec
  const i=this.mode==='brief'?Math.floor(this.pick/8):this.mode==='cup'?this.stage:this.mode==='quick'?this.quick.venue:this.mode==='ending'?this.chapter:this.mode==='result'?s.arena:0
  return [this.mode==='home'?'title':this.mode==='team'?'solo':this.mode==='ending'?'cup':'panel',this.mode==='team'?this.view:this.r.squad[0],i,this.r.squad[1]]
 }
 renderMenu(mode,keyboard=false,scrolled=false){
  const old=this.root.querySelector('article')?.scrollTop||0
  const focus=document.activeElement?.dataset.do
  this.mode=mode
  if(!scrolled)this.input.clear()
  this.root.innerHTML=menu(this);this.dirty=true
  const article=this.root.querySelector('article')
  if(scrolled&&article)article.scrollTop=old
  else if(mode==='cup'&&level(this.r)%8>0&&innerHeight>580)this.root.querySelector('.fixture.active')?.scrollIntoView({block:'nearest'})
  if(keyboard)(this.root.querySelector('[data-do="'+focus+'"]')||this.root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true})
  this.resetView()
  this.sound.mix()
  if(mode!=='ending'&&this.endingAt!=null){this.endingAt=null;this.sound.pause(false)}
  if(!this.history.includes('pause')&&mode!=='pause'&&mode!=='ending')this.sound.song('lift')
 }
 open(mode,keyboard){
  this.history.push(this.mode)
  if(mode==='team'){this.slot=0;this.view=this.r.squad[0]}
  if(mode==='cup')this.stage=Math.min(7,Math.floor(level(this.r)/8))
  this.renderMenu(mode,keyboard)
 }
 home(){
  this.history=[];this.sound.pause(false);this.highlight=null
  this.m=null;this.renderMenu('home')
 }
 back(){
  if(playModes.includes(this.mode))return this.pause()
  if(this.mode==='pause')return this.resume()
  if(this.mode==='result'||!this.history.length)return this.home()
  const prev=this.history.pop()
  this.renderMenu(prev,true)
 }
 choose(key,kbd=false){
  const [type,param]=key.split(':'),v=Number(param)
  const q=this.quick,r=this.r
  if(type==='back')return this.back()
  if(type==='exit')return this.home()
  if(type==='pause')return this.pause()
  if(type==='resume')return this.resume()
  if(type==='skip')return this.skip()
  if(type==='drill')return this.start(lessonSpec(v))
  if(type==='academy'){this.history=['home'];return this.renderMenu('school')}
  if(type==='instant')return this.start(this.quickSpec())
  if(type==='watch')return this.replay(true)
  if(type==='restart')return this.start({...this.m.spec})
  if(type==='kickoff')return this.start(this.mode==='brief'?fixture(this.pick,this.alt):this.quickSpec())
  if(type==='current'){
   if(level(r)>=64)return this.ending(7)
   this.pick=level(r);this.alt=false;this.stage=Math.floor(this.pick/8);return this.open('brief',kbd)
  }
  if(type==='fixture'&&v<=level(r)){this.pick=v;this.alt=false;return this.open('brief',kbd)}
  if(type==='next'){
   const s=this.m.spec
   if(s.leg===7)return this.ending(s.arena)
   this.pick=s.i+1;this.alt=false;this.stage=s.arena
   this.history=['home','cup'];return this.renderMenu('brief',kbd)
  }
  if(type==='continue'){
   this.pick=(this.chapter+1)*8;this.alt=false;this.stage=this.chapter+1;this.history=['home','cup']
   return this.renderMenu('brief',kbd)
  }
  if(['cup','options','team','guide','awards','credits','quick','school'].includes(type)){
   if(this.mode==='ending'){this.history=[];this.mode='home'}
   return this.open(type,kbd)
  }
  if(type==='branch')this.alt=!!v
  if(type==='stage')this.stage=wrap(this.stage+v,8)
  if(type==='stageAt')this.stage=v
  if(['venue','rival','rule','duration','level'].includes(type))q[type]=wrap(q[type]+v,({venue:8,rival:clubs.length,rule:8,duration:4,level:4})[type])
  if(type==='slot'){this.slot=v;this.view=r.squad[v]}
  if(type==='view')this.view=wrap(this.view+v,12)
  if(type==='tactic'){
   r.tactic=wrap(r.tactic+v,4)
   if(this.m)this.m.tactic=r.tactic
  }
  if(type==='sign'&&unlocked(r,this.view)){
   if(r.squad.includes(this.view))r.squad.reverse()
   else r.squad[this.slot]=this.view
  }
  if(type==='mute'||type==='opt'){
   const setting=type==='mute'?'mute':param
   r.prefs[setting]=!r.prefs[setting]
   this.sound.mix();this.sound.unlock()
  }
  this.storage.write();this.renderMenu(this.mode,kbd,true)
 }
 ending(chapter){
  this.chapter=chapter;this.history=[];this.endingAt=this.time
  this.renderMenu('ending')
  this.sound.pause(true)
  this.sound.song('lift')
  if(chapter===7&&this.sound.c)this.sound.main.gain.setTargetAtTime(0,this.sound.c.currentTime,.044)
 }
 start(spec){
  spec=spec.drill!=null?{...spec,squad:[0,1],tactic:0,echoes:[]}:{...spec,squad:[...this.r.squad],tactic:this.r.tactic,echoes:spec.rivals.filter(id=>this.echo(id))}
  this.input.clear();this.m=match(spec);this.history=[]
  this.highlight=null;this.value=-1;this.tape=[];this.mode='ready';this.elapsed=0;this.timed=0;this.trail=[];this.fx=[]
  this.scene.lastM=null;this.boxes=null;this.root.innerHTML=hud(this);this.accum=0;this.stamp=0;this.dirty=true
  this.replaying=false;this.lastReplay=null;this.sound.pause(false);this.music()
  this.drawHUD()
 }
 go(){
  if(this.mode!=='ready')return
  this.mode='live';this.stamp=0;this.accum=0
  this.r.seen=true;this.storage.write()
  $('intro').hidden=true;this.sound.play('whistle')
 }
 music(){
  const m=this.m
  this.sound.song(m.spec.leg===7||m.arena===7||m.remaining<=18?'perigee':[2,3,5,6].includes(m.arena)?'rally':'comets')
 }
 pause(){
  if(!playModes.includes(this.mode))return
  if(this.replaying)return this.skip()
  this.frozen=this.mode;this.history=[];this.sound.pause(true)
  if(this.m)this.m.players[this.m.active].charge=0
  this.renderMenu('pause',true)
 }
 resume(){
  this.history=[];this.mode=this.frozen
  this.stamp=0;this.accum=0;this.boxes=null;this.root.innerHTML=hud(this);this.dirty=true
  this.sound.pause(false);this.drawHUD()
 }
 shout(head,line='',time=.82){
  this.timed=time;this.head=head;this.line=line
  $('announce').textContent=head+' '+line
  $('shout')?.classList.add('pop')
 }
 score(){
  const m=this.m,last=m.goals.at(-1)
  this.input.clear()
  this.mode='goal';this.elapsed=0
  const s=last.side
  const style=last.own?'Own goal':last.corner?'Top corner':last.well?'Gravity goal':last.bank?'Bank shot':last.paired?'Team goal':'Goal!'
  this.shout(last.own?'Own goal':s?'Rival goal':style,roster[m.players[last.slot].id][0]+'  ·  '+(s?m.spec.rival:'Sparks')+'  +'+last.points,1.25)
  this.tape.push(snapshot(m))
  const score=(+last.paired)+2*(+last.bank)+3*(+last.well)+3*(+last.corner)+5*(m.remaining<6)+4*(m.overtime||m.remaining===0)+2*(!s)
  this.last={tape:this.tape.slice(-61),side:s,style,score,board:{score:m.score.slice(),remaining:m.remaining,overtime:m.overtime}}
  if(score>=this.value||m.overtime||m.remaining<=0){this.highlight=this.last;this.value=score}
  this.auto=m.spec.drill==null&&!this.reduced&&this.r.prefs.replay&&(!s&&m.stats[0].goals===1||m.remaining<=.01||m.overtime||score>=5&&m.t-(this.lastReplay||-10)>18)
  this.accum=0;this.dirty=true
 }
 replay(fromResult=false){
  this.replaying=fromResult
  this.clips=fromResult?this.highlight:this.last
  if(!this.clips)return
  this.elapsed=0;this.mode='replay'
  if(fromResult)this.root.innerHTML=hud(this)
  this.lastReplay=this.m.t;this.scene.lastM=null
  this.shout('Replay',this.clips.style,5)
  this.sound.play('replay')
  this.dirty=true
 }
 skip(){
  if(!['goal','replay'].includes(this.mode))return
  if(this.replaying){
   this.replaying=false;this.timed=0;return this.renderMenu('result')
  }
  const m=this.m
  this.elapsed=0;this.timed=0;this.trail=[];this.fx=[];this.tape=[];this.boxes=null;this.accum=0
  afterGoal(m)
  if(m.ended)this.result()
  else{
   this.mode='live';this.stamp=0;this.scene.lastM=null
   this.shout('',m.ball.owner===0?'Sparks ball ↑':m.spec.rival+' ball ↓',.86)
  }
 }
 result(){
  const drill=this.m.spec.drill
  if(drill!=null){
   const win=passed(this.m)
   if(win)this.r.school|=1<<drill
   this.m.paid={win}
  }else settle(this.r,this.m)
  this.storage.write()
  if(this.m.paid.win)this.sound.play('win')
  this.history=[];this.renderMenu('result')
 }
 event(e){
  this.sound.play(e.kind,e.x)
  const m=this.m
  if(effects[e.kind]&&!this.reduced){
   const n=e.kind==='goal'?42:11
   for(let j=0;j<n;j++){
    const a=j*2.4,v=1+9*j/n
    this.fx.push({x:e.x,y:.78,z:e.z,vx:sin(a)*v,vy:4+j%4,vz:cos(a)*v,a:1,size:.15+j%4*.05,c:effects[e.kind]})
   }
  }
  if(e.kind==='goal')this.score()
  else if(e.kind==='overtime')this.shout('Golden goal','Next goal wins',1.4)
  else if(e.kind==='post')this.shout('Off the post!','',.43)
  else if(e.side!==1){
   if(e.kind==='save')this.shout('Save!','',.56)
   if(e.kind==='cut')this.shout('Intercepted','',.48)
   if(e.kind==='pad')this.shout('','Boost!',.63)
  }
 }
 step(dt){
  const m=this.m
  this.timed=max(0,this.timed-dt)
  if(this.mode==='goal'&&this.elapsed>=(this.reduced?.64:this.auto?1.14:.96)){
   if(this.auto)this.replay()
   else this.skip()
   return
  }
  if(this.mode==='replay'&&this.elapsed>this.clips.tape.length/22+.35){this.skip();return}
  if(this.mode==='live'){
   const slow=this.input.down.get('shoot')?.owner&&m.ball.owner===m.active&&m.players[m.active].charge<1
   this.accum+=dt*(this.r.prefs.relaxed?.75:1)*(slow?.76:1)
   while(this.accum+1e-8>=STEP&&this.mode==='live'){
    this.accum-=STEP
    const prev=m.remaining
    advance(m,this.input.read())
    if(prev>18&&m.remaining<=18)this.music()
    if(m.tick%3===0){
     this.tape.push(snapshot(m));if(this.tape.length>63)this.tape.shift()
     if(m.ball.owner<0){const b=m.ball;this.trail.push([b.x,b.y,b.z]);if(this.trail.length>10)this.trail.shift()}
     else this.trail.length=0
    }
    if(!this.reduced&&m.tick%17===0){
     const p=m.players[m.active]
     if(Math.hypot(p.vx,p.vz)>4.4&&!p.slide)this.sound.play('stride',p.x)
    }
    for(const e of m.events)this.event(e)
    m.events.length=0
    if(m.ended){this.result();return}
   }
  }
  for(let p of this.fx){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=11*dt;p.a-=dt*2.42}
  if(this.fx.length)this.fx=this.fx.filter(p=>p.a>0)
 }
 drawHUD(){
  const m=this.m,rep=this.mode==='replay',stop=rep||this.mode==='goal'
  const p=m.players[m.active],own=m.ball.owner===p.slot
  $('intro').hidden=this.mode!=='ready'
  $('skip') .hidden=!stop
  $('actions').hidden=$('base').hidden=stop
  $('callout').hidden=!this.timed
  $('callout').classList.toggle('recap',rep)
  if(this.timed){setText('shout',this.head);setText('small',this.line)}
  else $('shout').classList.remove('pop')
  const board=rep?this.clips.board:m
  setText('left',board.score[0]);setText('right',board.score[1])
  setText('clock',board.overtime?'OT':pretty(board.remaining))
  $('clock').classList.toggle('late',board.remaining<=20)
  let state=''
  if(m.spec.drill!=null)state=m.spec.goal
  else if(m.combo>0&&m.lastSide===0)state='Link '+m.combo.toFixed(1)+'s'
  else if(m.direct>=2&&!m.overtime&&own)state='Deep keeper · Pass'
  else if(m.spec.i===63)state=m.stats[0].links?'Team goal ✓':'Need a team goal'
  else if(m.rule||m.arena===7)state=!m.overtime&&m.remaining<=20&&(m.arena===7||m.rule===6)?'2× goals':twists[m.rule][0]
  if(m.arena===5)state+='  '+(wind(m,m.t)>0?'Wind →':'← Wind')
  setText('state',rep?'Slow motion':state.trim())
  const a=$('shoot'),k=$('pass')
  if(a.dataset.owner!==String(own)){
   a.dataset.owner=String(own);a.classList.toggle('defend',!own)
   for(const [el,glyph,label] of [[a,own?'boot':'aim',own?'Shoot':'Tackle'],[k,own?'pass':'team',own?'Pass':'Switch']]){
    el.setAttribute('aria-label',label);el.innerHTML=icon(glyph)+'<b>'+label+'</b>'
   }
  }
  $('dash').style.setProperty('--cd',clamp(1-p.cool/1.68)*100+'%')
  $('dash').classList.toggle('cool',p.cool>0)
  a.classList.toggle('recovering',!own&&p.cool>0)
  a.style.setProperty('--cd',clamp(1-p.cool/1.68)*100+'%')
  const press=this.input.down.get('pass')
  setText('aim',this.aiming?(this.aiming+'  '+Math.round(100*p.charge)+'%'):press?.owner&&(m.t-press.start>.215||press.dy< -19)?'Chip pass':press?.owner?'Lead pass':'')
  if(!stop&&this.scene.cm){
   // Keep stationary thumb targets. Fade only the button occluding the play.
   if(!this.boxes)this.boxes=['pass','shoot','dash','base'].map(id=>{
    const el=$(id),r=el.getBoundingClientRect()
    return {el,x:r.left+r.width*.5,y:r.top+r.height*.5,r:r.width*.5}
   })
   const {vp,eye}=this.scene.gl.cam
   const spots=[p,m.players[m.active^1],m.ball].map(a=>project(vp,a.x,a.y??1.28,a.z))
   for(const box of this.boxes){
    let {x,y}=box
    const joy=box.el.id==='base'&&this.input.down.get('move')
    if(joy){x=joy.x;y=joy.y}
    box.el.classList.toggle('faded',spots.some(([u,v,w])=>w>0&&Math.hypot(u*innerWidth-x,v*innerHeight-y)<box.r+clamp(innerHeight*.049,19,45)))
   }
   const [a,b]=spots[0],captain=a<.022||a>.978||b<.018||b>.975
   const [x,y]=spots[captain?0:1],glyph=captain?'▼':'◆'
   const el=$('edge')
   el.classList.toggle('captain',captain)
   setText('edge',x<.033?'◀ '+glyph:x>.967?glyph+' ▶':y>.92?glyph+' ↓':y<.04?glyph+' ↑':'')
   el.style.left=clamp(x,.015,.89)*100+'%'
   el.style.top=clamp(y,.16,.81)*100+'%'
  }else setText('edge','')
 }
 drawMatch(dt){
  let m=this.m,trail=this.trail,line=null,goal=this.mode==='goal',rep=this.mode==='replay',replay=0,t=this.time
  this.aiming=''
  if(rep){
   const tape=this.clips.tape,i=min(tape.length-1,Math.floor(this.elapsed*22))
   m=tape[i];t=m.t
   trail=tape.slice(max(0,i-9),i).map(({ball:b})=>[b.x,b.y,b.z])
   replay=this.reduced?0:this.clips.tape.at(-1).ball.x>0?-1:1
  }else if(this.mode==='live'){
   const u=this.input.read(false)
   const pass=this.input.down.get('pass')
   if(pass?.owner&&m.ball.owner===m.active){
    const info=this.input.passAim(pass)
    line=preview(m,0,0,0,info);line.pass=true
   }else if(u.hold&&m.ball.owner===m.active){
    const p=m.players[m.active],aim=u.aim??(abs(u.x)>.3?u.x*.91:(p.x>=0?-.78:.78))
    this.aiming=abs(aim)>1.12?'Bank':abs(u.curl)>.23?'Curl':'Power'
    line=preview(m,aim,u.curl,p.charge)
   }
  }
  const first=this.scene.lastM!==m&&!rep
  this.scene.match(m,t,this.aspect,{snap:first,follow:1-Math.exp(-dt*(this.reduced?8:13)),low:this.scale<.86,goal:goal?1:0,flash:goal?this.elapsed:0,fx:this.fx,trail:this.reduced?[]:trail,line,replay,reduced:this.reduced})
  this.drawHUD()
 }
 frame(now){
  requestAnimationFrame(t=>this.frame(t))
  if(!this.active||document.hidden)return
  this.pad.poll(now)
  const elapsed=this.stamp?now-this.stamp:0
  this.stamp=now
  const dt=clamp(elapsed/1000,0,.10)
  this.time+=dt;this.elapsed+=dt
  if(this.mode==='live'&&elapsed>1&&elapsed<150){
   if(elapsed>23)this.slow++;else if(elapsed<18.9)this.fast++
   if(++this.frames>=(this.scale>.86?62:110)){
    const prev=this.scale
    if(this.slow>this.frames*.205)this.scale=max(.61,this.scale-.18)
    else if(this.fast>=this.frames*.93)this.scale=min(1,this.scale+.043)
    this.frames=this.fast=this.slow=0
    if(prev!==this.scale)this.resetView()
   }
  }
  if(playModes.includes(this.mode))this.step(dt)
  if(playModes.includes(this.mode))this.drawMatch(dt)
  else{
   const [kind,id,i,buddy]=this.display()
   if(this.mode==='ending'&&this.endingAt!=null&&this.time>this.endingAt+1.43){
    this.endingAt=null;this.sound.pause(false);this.sound.play('win')
   }
   if(!this.dirty&&(this.reduced||now-this.lastDraw<33||!['team','home','ending'].includes(this.mode)))return
   if(this.mode==='pause'&&this.m)this.scene.match(this.m,this.m.t,this.aspect,{snap:true,reduced:true})
   else this.scene.title(this.reduced?1.31:this.time,this.aspect,kind,id,i,buddy)
  }
  this.lastDraw=now;this.dirty=false
 }
}
