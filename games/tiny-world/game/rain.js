// The Rain Archive uses the adventure's inventory and clock. The sluice and
// the conservatory share one coordinate system, including the last pier.
import {point,dist,bearing,turn,clamp,mix,max,min,sin,cos,hypot,abs,PI} from './yard.js'
import {signal,say,tale,warp,health,count} from './story.js'

export const pier=point(-19,-1,'Tiller’s jetty')
export const parts=[
  point(-13,-7,'Wax leaf'),point(-23,-10,'Silk reel'),point(-18,-14,'Reed paddle')
]
export const landing=point(0,-25,'Glasshouse pier'),bee=point(-2,-28,'Orris')
export const seed=point(0,-38,'Seed clock'),intake=point(9,-35,'Waterwheel')
export const lenses=[point(-9,-31,'Dawn lens'),point(-9,-44,'Noon lens'),point(9,-44,'Dusk lens')]
export const flowers=[point(-13,-37,'Coral cup'),point(0,-48,'Gold cup'),point(13,-31,'Blue cup')]
export const pollen=[0xff6251,0xffcb29,0x39c8fd]
export const headings=['North','East','South','West']
export const letters=[
 ['A note in green ink','“Dawn looks north. Rain keeps coming, but we have lost the wind.” There’s a tiny feather caught in the wax.'],
 ['A copper shaving','“At noon, face east. The mail has grown roots.” The second letter is signed with a muddy paw.'],
 ['The last gardener','“At dusk, look south. Send light to the wheel and wake our sleeping post.” A bee has drawn herself in the margin.']
]
export const boards=[
 [-4,-29,6,4],[-15,-33,30,4],[-11,-46,4,16],[7,-46,4,16],[-14,-46,28,4],
 [-15,-40,27,4],[-2,-50,4,19],[-15,-39,6,4],[10,-33,5,4]
]
export const weirs=[28,7,-11],whirls=[[3.75,23],[-3.5,11],[3.25,2],[2.46,-7],[-3.6,-16]]
export const channel=z=>2.8*sin((42-z)*.16)*clamp((z+24)/8)
export const streamPoint=(dx,z,name='')=>point(channel(z)+dx,z,name)
export const beads=[[4,36],[-4.7,22],[5.4,12],[-4.8,2],[4.6,-5],[4.4,-18]].map(([x,z],i)=>streamPoint(x,z,'Pearl '+(i+1)))
export const gap=(i,t)=>channel(weirs[i])+3.78*sin(.83*t+i*2.67)
export function bottle(i,t){
  const z=[34,16,-3][i]+.81*sin(.97*t+i)
  return streamPoint((i===1?3.65:-3.65)+1.21*sin(1.13*t+2*i),z,'Letter '+(i+1))
}
export function archive(){
  return {met:false,parts:0,skiff:false,mail:0,pearls:0,orris:false,lenses:[2,3,0],fed:0,bloom:false,best:0}
}
export const onDeck=(x,z)=>boards.some(([a,b,w,h])=>x>=a-.04&&x<=a+w+.04&&z>=b-.04&&z<=b+h+.04)
export function lit(a){
  if(!a.orris)return 0
  let n=0
  while(n<3&&a.lenses[n]===n)n++
  return n
}
export const ready=g=>g.win&&!g.race&&!g.under&&!g.job&&!g.battle
const indexOfMissing=mask=>[0,1,2].find(j=>!(mask&1<<j))
function gateBefore(g,z){
  let nearest=-1
  for(const [i,at] of weirs.entries()){
    if(g.z>at+.15&&at>z)return i
    if(g.z<at-.15&&at<z)nearest=i
  }
  return nearest
}
export function archiveGoal(g){
  const a=g.archive
  const goal=(p,title,hint)=>({p,title,hint})
  if(g.zone==='river'){
    const j=indexOfMissing(a.mail),p=j===undefined?landing:bottle(j,g.t),i=gateBefore(g,p.z)
    if(i>=0)return goal(point(gap(i,g.t),weirs[i]),'Cross sluice '+(i+1),'Pass between the two striped floats. Hold Brake to wait for the gap.')
    if(j!==undefined)return goal(p,'Net letter '+(j+1)+' / 3','Stop by the cork. Hold Brake to anchor, then tap Net letter.')
    return goal(landing,'Reach the glasshouse','Bring the skiff alongside the raised wooden pier.')
  }
  if(g.zone==='glass'){
    if(!a.orris)return goal(bee,'Talk to Orris','Meet the orchard bee on the pier.')
    const n=lit(a)
    if(n<3)return goal(lenses[n],lenses[n].name+'  ·  '+n+'/3','Tap Turn to rotate the lens. Read the three bottle notes in your map.')
    if(a.bloom)return goal(landing,'Sail home','The clock is open. Return to the garden or run the sluices again.')
    if(g.carry)return goal(seed,'Plant  ·  '+Math.ceil(g.carry)+'s','Carry the pollen to the clock. Avoid the water, then tap Plant.')
    return goal(flowers[a.fed],'Mist '+flowers[a.fed].name,'Stand by the flower and hold Mist until the pollen lifts.')
  }
  if(!a.met)return goal(pier,'Find the boatwright','A bottle washed up by Mirror Mere when the bell rang.')
  if(a.parts!==7){
    const p=parts.filter((p,i)=>!(a.parts&1<<i)).sort((x,y)=>dist(x,g)-dist(y,g))[0]
    return goal(p,'Skiff parts  ·  '+count(a.parts)+'/3','Look for the three gold lashings on the north bank of the mere.')
  }
  if(!a.bloom)return goal(pier,a.skiff?'Return to Tiller':'Build the skiff','Meet Tiller at the bank to sail for the glasshouse.')
}
export function archiveOffer(g){
  const a=g.archive
  if(!ready(g)||g.riding)return
  if(g.zone==='river'){
    for(let i=0;i<3;i++)if(!(a.mail&1<<i)&&dist(g,bottle(i,g.t))<2.6)return ['fish'+i,'Net letter']
    if(dist(g,landing)<3.6)return ['moor','Dock']
    if(g.z>42.7&&dist(g,streamPoint(0,42))<2.5)return ['backwater','Beach skiff']
  }else if(g.zone==='glass'){
    if(dist(g,landing)<1.19)return ['backwater','Return home']
    if(dist(g,bee)<2.05)return ['orris','Orris']
    if(a.orris&&lit(a)<3){
      for(const [i,p] of lenses.entries())if(dist(g,p)<2.48)return ['rotate'+i,'Turn · '+headings[a.lenses[i]]]
    }
    if(g.carry&&dist(g,seed)<2.46)return ['plant','Plant pollen']
    if(a.bloom&&dist(g,seed)<2.46)return ['scatter','Release seeds']
  }else{
    if(dist(g,pier)<2.46)return ['boat',!a.met?'Talk to Tiller':a.parts!==7?'Tiller':a.skiff?'Set sail':'Build skiff']
    if(a.met)for(const [i,p] of parts.entries())if(!(a.parts&1<<i)&&dist(g,p)<2.19)return ['part'+i,'Take '+p.name.toLowerCase()]
  }
}
function resetWater(g){
  g.pin=null;g.combat=0;g.carry=g.spray=g.burst=0;g.moored=true;g.idle=0
  g.activeRun=false;g.sailing=0;g.anchor=false;g.floating=false;g.outcome='';g.tale=null;g.hold=0;g.dashWait=0
}
export function returnHome(g){
  resetWater(g);g.zone=''
  warp(g,-18.64,-2.33,false,.46)
  g.hp=health(g);g.dark=clamp(min((g.clock-100)/14,(180-g.clock)/14));g.rain=g.storm=0;g.nextStorm=g.t+53
  say(g,'Mirror Mere  ·  Safely ashore')
}
export function launch(g,checkpoint=false){
  resetWater(g)
  const a=g.archive,z=checkpoint?[42,31,13,-6][indexOfMissing(a.mail)??3]:42
  warp(g,channel(z),z)
  g.zone='river';g.y=g.camY=.3;g.hull=3;g.dark=0;g.rain=.24
  g.outcome='';g.tale=null;g.shake=0;g.practice=a.mail===7&&!checkpoint
}
function dock(g){
  resetWater(g);warp(g,0,-26.3)
  g.zone='glass';g.dark=g.rain=0;g.y=g.camY=.58;g.shake=0
  g.lastDry=[0,-26.3]
  signal(g,'discover');say(g,'The Rain Archive  ·  Glasshouse')
}
export function archiveAct(g,key){
  const a=g.archive,j=Number(key.slice(-1))
  g.hold=0
  if(key==='boat'){
    if(!a.met){
      a.met=true
      tale(g,'Tiller · Water strider','An empty envelope','When the bell rang, the drainpipe coughed up a letter. It’s blank. Find a wax leaf, silk reel and reed paddle on this bank. We’ll follow the rain to the old glasshouse.','Find the parts')
    }else if(a.parts!==7)say(g,'Three pieces  ·  Follow the gold marker')
    else if(!a.skiff){
      a.skiff=true;g.face=bearing(g,pier);signal(g,'craft')
      tale(g,'Tiller · Water strider','A boat called Fold','We’ll curl the wax leaf, stitch the ribs and lash on a paddle. Three bottles are caught in the sluices. Brake by each cork to net the letter inside.','See the skiff')
    }else{
      launch(g)
      if(a.mail!==7)tale(g,'Tiller · Sluice run','Ride the rain','Steer with the stick. Hold Paddle to sprint or Brake to anchor. Stop by each bottle and tap Net letter. Slip between striped floats. Whirlpools and hard hits tear the hull.','Cast off')
      else say(g,'Beat your time or find all six pearls',3)
    }
  }else if(key.startsWith('part')){
    a.parts|=1<<j;signal(g,'pick');say(g,parts[j].name+'  ·  '+count(a.parts)+'/3')
  }else if(key.startsWith('fish')){
    if(g.speed>3&&!g.anchor){say(g,'Hold Brake to stop beside the cork');return}
    a.mail|=1<<j;g.moored=true;g.vx=g.vz=g.speed=0;g.hull=min(3,g.hull+1);signal(g,'star')
    tale(g,'Bottle '+(j+1)+' · Logged in the map',letters[j][0],letters[j][1],'Keep sailing')
  }else if(key==='moor'){
    if(a.mail!==7){say(g,'Recover all three bottles to open the lock');return}
    const time=Math.ceil(g.sailing*100)/100
    const record=g.practice&&time>0&&(!a.best||time<a.best)
    if(record)a.best=time
    dock(g)
    if(g.practice)tale(g,'Tiller · Sluice run',record?'New river record':'Safe passage','Time '+time.toFixed(2)+'s · Best '+a.best.toFixed(2)+'s. You have '+count(a.pearls)+' of six river pearls.')
  }else if(key==='backwater')returnHome(g)
  else if(key==='orris'){
    if(!a.orris){
      a.orris=true
      tale(g,'Orris · Orchard bee','A clock without hands','The letters aren’t blank. They’re seeds. Our old dandelion clock scattered them on the wind. Now its waterwheel is dark. Use the bottle notes to aim the three lenses. Start at Dawn.','Follow the light')
    }else if(a.bloom)tale(g,'Orris · Orchard bee','Special delivery','That envelope Tiller found? It was the first seed’s coat. The garden sent for you, Moss.')
    else if(lit(a)<3)say(g,'Read the three bottle notes in the map')
    else say(g,'Mist a cup and hurry back to the clock')
  }else if(key.startsWith('rotate')){
    const prev=lit(a)
    a.lenses[j]=(a.lenses[j]+1)%4
    const n=lit(a)
    signal(g,n>prev?'chime'+j:'tap',lenses[j])
    if(n===3)tale(g,'Orris · Orchard bee','The wheel turns','The lens light has started the pump. Hold Mist at each coloured cup, then plant the pollen at the clock before it dries. A dunk washes it away.','Find the coral cup')
    else say(g,lenses[j].name+'  ·  '+headings[a.lenses[j]]+(n>prev?'  ✓':''),1.1)
  }else if(key==='plant'){
    a.fed++;g.carry=0;signal(g,'craft',seed)
    if(a.fed===3){
      a.bloom=true;g.burst=.01;signal(g,'win',seed)
      warp(g,0,-32.6);g.y=g.camY=.58;g.lastDry=[0,-32.6]
    }else say(g,'Planted  ·  '+a.fed+'/3')
  }else if(key==='scatter'){
    g.burst=.01;warp(g,0,-32.6);g.y=g.camY=.58;g.lastDry=[0,-32.6]
  }
}
function breach(g,x,z){
  if(g.iframes>0)return
  g.hull--;g.iframes=1.9;g.hurt=1.28;g.shake=.119;signal(g,'hurt',{x,z,y:.4})
  say(g,g.hull+' hull left  ·  Letters patch the leaf')
  signal(g,'splash',{x:g.x,z:g.z,y:g.y})
  if(!g.hull){g.outcome='wreck';signal(g,'loss')}
}
function paddle(g,input,dt,dx,dz){
  const a=g.archive,k=min(1,hypot(dx,dz)),angle=g.yaw+Math.atan2(dx,dz)
  if(k>.09){g.moored=false;g.activeRun=true;g.idle=0}
  else g.idle+=dt
  if(g.activeRun)g.sailing+=dt
  g.anchor=g.moored||input.leap||g.idle>1.5
  const thrust=g.anchor?0:k*(input.strike?10.1:6.12)
  const river=channel(g.z)
  const current=g.anchor?0:1.22+sin(g.z*.58)*.42
  const across=.66*sin(g.z*.39+g.t*.51)-.114*(g.x-river)
  let vx=thrust*sin(angle)+(g.anchor?0:across),vz=-thrust*cos(angle)-current
  for(const [x,z] of whirls){
    const hole=streamPoint(x,z),d=dist(g,hole)
    if(d>3.36)continue
    const r=bearing(g,hole)+1.04,p=(3.36-d)*1.41
    if(!g.anchor){vx+=p*sin(r);vz-=p*cos(r)}
    if(d<1.14){breach(g,hole.x,z);vx=hole.x>river?-8:8;vz=-4}
  }
  const easing=clamp(dt*(g.anchor?15:3.35))
  g.vx=mix(g.vx,vx,easing);g.vz=mix(g.vz,vz,easing)
  let x=g.x+g.vx*dt,z=clamp(g.z+g.vz*dt,-23.45,43.8)
  const mid=channel(z)
  if(abs(x-mid)>7.07){
    if(abs(g.vx)>6.82)breach(g,x,z)
    x=mid+Math.sign(x-mid)*7.06;g.vx*=-.37
  }
  for(let i=0;i<weirs.length;i++){
    const edge=weirs[i]
    if(abs(z-edge)<.87&&abs(x-gap(i,g.t))>2.14){
      if(abs(g.vz)>2.55)breach(g,x,z)
      z=edge+(g.z>=edge?.89:-.89);g.vz*=-.29
    }
  }
  g.camY=.3;g.speed=hypot(x-g.x,z-g.z)/dt;g.distance+=g.speed*dt
  g.x=x;g.z=z
  if(g.speed>.63)g.a+=turn(g.a,Math.atan2(g.vx,-g.vz))*dt*6
  g.step+=dt*(g.speed*.94+.4)
  g.y=.29+.061*sin(g.t*2.43)+.03*sin(g.z*2.8+g.t*3)
  if(!g.anchor&&g.t>(g.slosh||0)){signal(g,'paddle');g.slosh=g.t+.64}
  for(const [i,p] of beads.entries())if(!(a.pearls&1<<i)&&dist(g,p)<1.18){
    a.pearls|=1<<i;signal(g,'star',{...p,y:.43});g.hull=min(3,g.hull+1)
    say(g,a.pearls===63?'Six pearls  ·  The skiff now glows':'Pearl  ·  '+count(a.pearls)+'/6')
  }
}
function walkDeck(g,input,dt,dx,dz){
  const a=g.archive,k=min(1,hypot(dx,dz)),angle=g.yaw+Math.atan2(dx,dz)
  if(k>.05)g.a+=turn(g.a,angle)*dt*17
  if(input.leap&&!g.dashWait&&g.lift===0){
    g.vy=6.2;g.dashWait=.8;g.dash=.2;signal(g,'jump')
  }
  g.vy-=dt*16.6;g.lift=max(0,g.lift+g.vy*dt)
  if(!g.lift)g.vy=0
  const speed=k*(g.dash?8.8:4.52)
  g.vx=mix(g.vx,sin(angle)*speed,dt*14);g.vz=mix(g.vz,-cos(angle)*speed,dt*14)
  g.x=clamp(g.x+g.vx*dt,-15.4,15.4);g.z=clamp(g.z+g.vz*dt,-50.6,-23.8)
  g.y=.58+g.lift;g.camY=.58+g.lift*.23
  g.speed=hypot(g.vx,g.vz);g.step+=dt*g.speed*3;g.distance+=g.speed*dt
  if(!g.lift){
    if(!onDeck(g.x,g.z)){
      signal(g,'splash',{x:g.x,y:0,z:g.z})
      ;[g.x,g.z]=g.lastDry
      g.vx=g.vz=g.carry=g.spray=0
      say(g,'Splash! Back on the planks')
    }else if([-.5,.5].every(dx=>[-.5,.5].every(dz=>onDeck(g.x+dx,g.z+dz))))g.lastDry=[g.x,g.z]
  }
  if(g.carry){
    g.carry=max(0,g.carry-dt)
    if(!g.carry){say(g,'Dry pollen  ·  Mist the cup again');signal(g,'wrong')}
  }else if(lit(a)===3&&!a.bloom&&input.strike&&dist(g,flowers[a.fed])<2.48){
    if(g.spray===0)signal(g,'splash',{x:g.x,y:.61,z:g.z})
    g.spray+=dt
    if(g.spray>=.78){g.carry=12;g.spray=0;signal(g,'star');say(g,'Pollen caught  ·  Return to the clock')}
  }else g.spray=0
}
export function riverTick(g,input,dt,dx,dz){
  if(g.burst){
    g.burst+=dt
    if(g.burst>=4.8){
      g.burst=0
      if(!g.archive.read){
        g.archive.read=true
        tale(g,'Orris · The Rain Archive','Letters on the wind','Hundreds of tiny letters lift into the light. One lands on your cap. “Dear Moss, grow wherever you fall.” Hold Leap in the garden to glide under your seed parasol. Your lodge now has a ferry.','Keep exploring')
      }
    }
    return
  }
  if(g.zone==='river')paddle(g,input,dt,dx,dz)
  else walkDeck(g,input,dt,dx,dz)
}
export function saveArchive(g){
  const a={...g.archive,lenses:[...g.archive.lenses]}
  if(g.zone&&!g.outcome)a.where=[g.zone,g.x,g.z,g.yaw,g.hull,g.carry]
  return a
}
export function restoreArchive(g,s){
  if(!s||!g.win)return
  const a=g.archive
  for(const k of ['met','skiff','bloom','read','orris'])a[k]=s[k]===true
  for(const [k,n] of [['parts',7],['mail',7],['pearls',63],['fed',3]])a[k]=(s[k]|0)&n
  if(Array.isArray(s.lenses)&&s.lenses.length===3)a.lenses=s.lenses.map(i=>(i|0)&3)
  a.best=clamp(Number(s.best)||0,0,1e5)
  if(a.fed===3)a.bloom=true
  if(!a.skiff||!Array.isArray(s.where))return
  const [zone,x,z,yaw,hull,carry]=s.where
  if(![x,z,yaw].every(Number.isFinite))return
  if(zone==='river'){
    launch(g);g.practice=false
    g.z=clamp(z, -23.45,43.8);g.x=channel(g.z)+clamp(x-channel(g.z),-7.07,7.07)
    g.hull=clamp(hull|0,1,3)
  }else if(zone==='glass'&&a.mail===7){
    dock(g)
    if(onDeck(x,z)){
      g.x=x;g.z=z;g.lastDry=[x,z]
      if(!a.bloom&&lit(a)===3)g.carry=clamp(Number(carry)||0,0,12)
    }
  }else return
  g.a=g.yaw=yaw
}
export function ferry(g){
  if(!g.archive.bloom||g.under||g.zone||g.job)return
  dock(g)
}
