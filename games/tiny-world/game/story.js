import {places as P,bells,spindles,stars,amber,nests,track,relics,loot,dist,wall,soil,clamp,min,max,random} from './yard.js'
import {archive,archiveGoal,archiveOffer,archiveAct,saveArchive,restoreArchive,returnHome} from './rain.js'
export const DT=1/60, LIMIT=38
export const recipes={
 lean:['Leaf lean-to',{twig:2,leaf:2},'A dry bed. Sleep until dawn or dusk.'],
 hearth:['Twig cabin',{twig:3,leaf:3,silk:1},'Adds a heart, a lantern and Pip’s post routes.'],
 crown:['Firefly lodge',{twig:5,leaf:4,silk:3,dew:2},'Two more hearts. Rain cannot hurt you near home.'],
 needle:['Thorn lance',{twig:1,leaf:1},'Longer reach. Cuts silk knots.'],
 guard:['Acorn shield',{twig:3,silk:2},'Blocks a hit every 9 seconds.'],
 bow:['Silk sling',{silk:3,twig:2,dew:1},'Also fires a guided seed at distant foes.'],
 cloak:['Rain cape',{leaf:4,silk:2},'Deflects big drops while running.'],
 salve:['Dew tonic',{dew:1},'Drink now to recover two hearts.']
}
export const routes=[
  {to:'snail',seconds:19,name:'Thimble mail',text:'Carry a green silk sample to Mr. Purl at Berry Bank.',reply:'Fine silk! I’ll have the curtains ready in six to eight summers.'},
  {to:'queen',seconds:31,name:'Royal express',text:'Carry four tiny birthday cards to Ada. Enter the mound on Honeycomb Hill.',reply:'The little ones have each eaten their card. A resounding success.'},
  {to:'moth',seconds:22,name:'Monsoon post',text:'Run a waterproof map through the rain to Lumi on the edge of the mere.',reply:'It runs when it gets wet. Look! The ink shows me where to land.'}
]
export function deliver(g,id){
  const r=routes[id]
  if(!r||g.under||g.house<2||id>=g.notes||dist(g,P.home)>3||g.job)return false
  g.job={id,left:r.seconds};g.pin=null
  if(id===2){g.nextStorm=g.t;g.storm=0}
  signal(g,'craft');say(g,r.text,4)
  return true
}
export function postTick(g,dt){
  const mail=g.job
  if(!mail||g.outcome)return
  const route=routes[mail.id],to=P[route.to]
  mail.left-=dt
  if(mail.left<=0){
    g.job=null;signal(g,'wrong')
    tale(g,'Pip · Night post','Return to sender','A little late, Moss. I’ll keep the letter dry for another run. Come back to the cabin to retry.')
  }else if(g.under===to.under&&dist(g,to)<2.1&&!g.riding){
    const time=Math.ceil((route.seconds-mail.left)*100)/100
    const first=g.stamps!==7
    g.job=null;g.stamps|=1<<mail.id
    g.records[mail.id]=min(time,g.records[mail.id]||Infinity)
    g.bag.leaf+=2;g.bag.twig+=2;g.bag.silk++;g.hp=health(g)
    signal(g,'win')
    tale(g,to.name+' · '+time.toFixed(2)+'s','Delivered!','“'+route.reply+'”  +2 leaves, +2 twigs and +1 silk.'+(first&&g.stamps===7?' All three stamps! Your new wind scarf makes you run faster.':''))
  }
}
export const plans=['lean','hearth','crown']
export const count=n=>n?1+count(n&(n-1)):0
export const health=g=>5+(g.house>1?1:0)+(g.house>2?2:0)+(g.purl===2?1:0)
export const supplies={twig:'Twigs',leaf:'Leaves',dew:'Dew',silk:'Silk'}
export const amount=(k,n)=>n+' '+(n===1?k:supplies[k].toLowerCase())
export const bellOrder=[1,2,0]
export function can(g,id){return Object.entries(recipes[id][1]).every(([k,n])=>g.bag[k]>=n)}
export function signal(g,id,p=g,power=1){
  g.events.push({id,x:p.x,z:p.z,y:p.y??soil(p.x,p.z,p.under)+.56,power})
}
export function say(g,text,life=2.7){g.toast=text;g.hold=life}
export function tale(g,who,title,text,button='Onward'){
  g.tale={who,title,text,button}
  signal(g,'talk')
}
export function craft(g,id){
  if(!Object.hasOwn(recipes,id)||!can(g,id)||g.tools[id])return false
  if(plans.includes(id)&&(plans[g.house]!==id||g.under||dist(g,P.home)>3||g.riding))return false
  if(id==='salve'&&g.hp>=health(g))return false
  const [name,cost]=recipes[id]
  for(const [k,n] of Object.entries(cost))g.bag[k]-=n
  if(plans.includes(id)){
    g.house++;g.hp=health(g)
    if(g.house===1)tale(g,'Pip · Night post','A roof of our own','The rain turned my mail to soup. At least we can sleep here now. Make a thorn lance in your pack, then cut the three knots around Bramble by the red spool.')
  }else if(id==='salve')g.hp=min(health(g),g.hp+2)
  else g.tools[id]=true
  signal(g,'craft');say(g,name+(id==='salve'?'  ·  +2':'  ·  Ready'))
  return true
}
function closest(g,points,mask=0){
  let d=1e8,target
  points.forEach((p,i)=>{if(!(mask&1<<i)&&dist(g,p)<d){target=p;d=dist(g,p)}})
  return target
}
function missing(g,id){
  if(can(g,id))return null
  const [,cost]=recipes[id]
  const need=Object.keys(cost).filter(k=>g.bag[k]<cost[k])
  const items=loot.filter((p,i)=>p.under===g.under&&!(g.taken[i]>g.t)&&need.includes(p.type))
  return {p:closest(g,items)||P.home,title:'Find '+need.map(k=>amount(k,cost[k]-g.bag[k])).join(' + '),hint:'Walk over bundles. Open your pack to check recipes.'}
}
export function aim(g){
  const goal=(p,title,hint='',y)=>({p,title,hint,y})
  if(g.race){
    const p=track[g.gate+1]||track.at(-1)
    return goal(p,'Ring '+min(track.length-1,g.gate+1)+' / '+(track.length-1),'Fly through the gold rings. Lift or dive to line up.',p.y+.83)
  }
  if(g.zone)return archiveGoal(g)
  if(g.job){
    const r=routes[g.job.id],to=P[r.to]
    const next=to.under!==g.under?(g.under?P.exit:P.mound):to
    return goal(next,next.name+'  ·  '+Math.ceil(g.job.left)+'s',r.text+' Dismount to deliver.')
  }
  if(g.pin){
    if(g.pin.under!==g.under)return goal(g.under?P.exit:P.mound,g.under?'Leave the colony':'Enter the ant gate')
    return goal(g.pin,g.pin.name,'Your map pin. Tap Follow story in the journal to clear it.')
  }
  if(g.under){
    if(g.win===true&&g.found===31)return goal(relics[5],'Find the last button')
    if(g.notes!==1)return goal(g.notes>=2?P.west:P.exit,'Leave the colony','Fern gate opens near Mirror Mere.')
    if(!g.audience)return goal(P.queen,'Talk to Ada')
    if(g.song<3)return goal(null,'Chime the bells  ·  '+g.song+'/3','First the star twice as bright. Then a leaf with three lobes. Last a solitary shell. Count the dots.')
    if(g.siege)return goal(closest(g,g.enemies.filter(e=>e.hp&&e.under&&e.guard))||P.queen,'Protect the nursery','Clear the red mites. Leap through their red circles.')
    return goal(P.queen,'Return to Ada')
  }
  if(!g.pip)return goal(P.pip,'Meet Pip','Walk up to the ladybird carrying a letter.')
  if(!g.house)return missing(g,'lean')||goal(P.home,'Build a leaf shelter','Use the camp by the A-frame.')
  if(!g.tools.needle)return missing(g,'needle')||goal(null,'Craft a thorn lance','Open your pack.')
  if(g.webs!==7)return goal(closest(g,nests,g.webs),'Cut silk knots  ·  '+count(g.webs)+'/3','Hold Strike near the white knots by Bramble.')
  if(g.notes===0){
    if(g.riding!=='bram')return goal(P.bram,'Ride Bramble','Only a beetle can smash amber.')
    return goal(closest(g,amber,g.shells),'Ram amber  ·  '+count(g.shells)+'/3','Hold Ram near a golden crystal. Bramble climbs roots.')
  }
  if(g.notes===1)return goal(P.mound,'Enter the ant gate','Dismount beside the glowing arch.')
  if(g.notes===2){
    if(!g.lumi||g.dark<.46)return goal(P.moth,g.lumi?'Wait for dusk with Lumi':'Meet Lumi','Her three sparks only come out at night.')
    if(g.riding!=='dart')return goal(P.dart,'Ride Skipper','The dragonfly waits beside the pond.')
    const p=stars[g.lights]
    return goal(p,'Catch sparks  ·  '+g.lights+'/3','Hold Lift or Dive to change height. Follow the gold star.',7+g.lights*1.7)
  }
  if(!g.battle&&!g.win)return goal(P.tower,'Ring the Sunbell','Land under the brass bell. Prepare a shield and dew tonic.')
  if(g.battle){
    if(g.threads)return goal(closest(g,spindles,7-g.threads),'Cut anchors  ·  '+(3-count(g.threads))+'/3','Strike the glowing silk anchors to bring down her shield.')
    const e=g.enemies.find(e=>e.boss&&e.hp)
    return goal(e||P.tower,e?'Free the Weaver':'Ring the Sunbell',e?'Jump over silk waves and dodge red circles. Strike between attacks.':'The bell is ready.')
  }
  if(g.win&&!g.archive.bloom)return archiveGoal(g)
  if(g.purl!==2)return goal(P.snail,'Bring Purl 3 dew','Find the snail by the giant strawberries.')
  if(g.found!==63)return goal(g.found===31?P.mound:closest(g,relics.slice(0,5),g.found),'Button hunt  ·  '+count(g.found)+'/6','Five in the garden. One hidden in Lantern Colony.')
  if(g.house<3)return goal(P.home,'Upgrade your home')
  return goal(P.tower,'The garden sings','Challenge the Weaver again or fly the points race.')
}

export function spawn(g,id,x,z,under=false,guard=false){
  const boss=id==='queenweb',hp=boss?22:id==='mite'?2:4
  const e={x,z,homeX:x,homeZ:z,under,id,hp,max:hp,guard,boss,size:boss?2.25:id==='mite'?.63:.94,a:0,flash:0,walk:0,jump:0,wait:1+g.rng(),state:'hunt'}
  g.enemies.push(e)
  return e
}
function wildlife(g){
  for(const [x,z,id] of [[11,11],[16,12],[24,-4],[30,0,'mite'],[-17,7],[-12,-20],[32,18,'mite'],[-27,28],[-36,-29,'mite'],[5,-12],[6,7,'mite'],[12,-25],[-24,-20]])spawn(g,id||'spider',x,z)
  for(const [x,z] of [[-8,-6],[12,-6]])spawn(g,'mite',x,z,true)
}
export function warp(g,x,z,under=false,yaw=0){
  Object.assign(g,{x,z,under,yaw,a:yaw,pitch:0,riding:'',alt:0,y:soil(x,z,under),camY:soil(x,z,under),
    lift:0,vy:0,speed:0,dash:0,vx:0,vz:0,swing:0,lock:0,hurt:0,iframes:1.5,face:null,drops:[],waves:[],bolts:[]})
}
export function fresh(race=false){
  const g={archive:archive(),zone:'',burst:0,carry:0,spray:0,floating:false,race,rng:random(5821),enemies:[],t:0,clock:30,step:0,distance:0,night:0,dark:0,rain:0,storm:0,nextStorm:69,dropTimer:0,
    hp:5,guard:0,house:0,tools:{},bag:{leaf:0,twig:0,dew:0,silk:0},events:[],taken:{},hold:0,toast:'',shake:0,
    stamps:0,records:[0,0,0],job:null,pip:false,purl:0,webs:0,shells:0,notes:0,audience:false,song:0,siege:false,lumi:false,lights:0,battle:false,win:false,
    found:0,visited:1,hat:0,kills:0,used:0,gate:0,perfect:0,score:0,bonus:0,time:LIMIT,running:false,chain:0,bestChain:0,boost:0,
    outcome:'',finale:0,region:0,dashWait:0,cool:0,combo:0,comboTime:0,respawns:0}
  warp(g,0,25)
  if(race){
    const p=track[0];warp(g,p.x,p.z)
    g.riding='dart';g.y=g.camY=g.alt=p.y
  }else wildlife(g)
  return g
}
export function rest(g,dusk=false){
  g.clock=dusk?128:25;g.dark=dusk?1:0;g.night=+dusk
  g.rain=g.storm=0;g.drops=[];g.nextStorm=g.t+76;g.hp=health(g);g.guard=0
  say(g,dusk?'Nightfall  ·  Fireflies stir':'Morning  ·  Hearts restored')
  signal(g,'craft')
}
export function recover(g,fallen=false){
  if(g.race)return
  if(g.zone)returnHome(g)
  g.job=null;g.pin=null;g.respawns+=+fallen
  g.enemies=g.enemies.filter(e=>!e.boss)
  if(g.winBefore)g.win=true
  g.battle=false;g.threads=0;g.tale=null;g.outcome='';g.hp=health(g);g.shake=0;g.guard=0
  warp(g,g.house?-4:0,g.house?18.2:25)
  if(fallen)rest(g)
  say(g,g.house?'Home  ·  Supplies safe':'Clover Green  ·  Supplies safe')
}
export function offer(g){
  if(g.race||g.outcome||g.finale||g.burst)return
  if(g.zone)return archiveOffer(g)
  if(g.riding)return ['land',g.riding==='dart'?'Land':'Hop off']
  if(g.battle&&g.enemies.some(e=>e.boss&&e.hp))return
  const trip=archiveOffer(g)
  if(trip)return trip
  const list=[]
  function add(p,key,label,r=2.22){
    const d=dist(g,p)
    if(g.under===p.under&&d<r)list.push([key,label,d])
  }
  add(P.pip,'pip','Talk to Pip')
  add(P.home,'home',g.house?'Camp':'Build',3)
  add(P.bram,'bram',g.webs===7?'Ride beetle':'Bramble')
  add(P.snail,'snail',g.purl===1?'Give dew':'Mr. Purl')
  add(P.mound,'mound','Enter colony',2.95)
  add(P.exit,'exit','Climb out',2.95)
  add(P.fern,'fern','Fern gate',2.91)
  add(P.west,'west','Fern gate',2.91)
  add(P.queen,'queen','Talk to Ada')
  add(P.moth,'moth','Talk to Lumi')
  add(P.dart,'dart','Ride Skipper')
  if(!g.job)add(P.tower,'tower',g.win?'Rematch':'Ring bell',3.37)
  bells.forEach((p,i)=>add(p,'bell'+i,'Chime '+(i+1)))
  relics.forEach((p,i)=>{if(!(g.found&1<<i))add(p,'button'+i,'Read button')})
  return list.sort((a,b)=>a[2]-b[2])[0]
}
export function speak(g,key){
  if(!key||offer(g)?.[0]!==key)return
  if(archiveOffer(g)?.[0]===key){signal(g,'tap');return archiveAct(g,key)}
  const t=(who,title,text,button)=>tale(g,who,title,text,button)
  signal(g,'tap')
  if(key==='pip'){
    if(!g.pip){
      g.pip=true
      g.bag.twig++;g.bag.leaf++
      t('Pip · Night post','A letter for Moss','“The Sunbell fell silent. Find its three notes before the rain washes us away.” No signature. Just a speck of silk. Take my twig and leaf. Let’s build by the trail.','Find the camp')
    }else if(g.archive.bloom)t('Pip · Night post','A root address','Look what grew beside your lodge. The first envelope was a seed coat. The garden sent for us, Moss. Next time it wants a word, I’ll bring a watering can.')
    else t('Pip · Night post',g.win?'Postmark · Sunrise':'Three little notes',g.win?'Somebody sent me a thank-you card in a spider’s handwriting. Eight signatures.':'One hidden in amber, one under the mound, one scattered over the mere. I’ll keep the post dry.')
  }
  if(key==='bram'){
    if(g.webs<7)t('Bramble · Stag beetle','Tied in knots','I rolled over a spider’s sock. At least, I thought it was a sock. Cut these three silk knots with a thorn lance!')
    else{
      g.riding='bram';signal(g,'ride')
      if(!g.notes)t('Bramble · Stag beetle','A good running start','I can climb the big roots. Hold Ram as we run through the three honey-coloured stones. I heard one of them humming.','Ride')
    }
  }
  if(key==='snail'){
    if(g.purl!==2&&g.bag.dew>=3){
      g.bag.dew-=3;g.purl=2;g.hp=health(g)
      t('Mr. Purl · Tailor','A thimbleful of rain','Three drops for my garden. I’ve sewn an extra heart into your coat and dyed a violet cap. Try it in your pack.')
    }else{
      if(g.purl===0)g.purl=1
      t('Mr. Purl · Tailor','Slow fashion',g.purl===2?'Six brass buttons have rolled away. I hid one near the queen. The rest have legs, apparently.':'Bring three drops of dew. I’ll stitch you an extra heart. Fresh drops linger after a storm.')
    }
  }
  if(key==='mound'||key==='fern'){
    if(!g.notes||key==='fern'&&g.notes<2)t('Gatekeeper','The sealed mound',key==='fern'?'The queen opens this shortcut from inside.':'The tunnel listens for a note trapped inside three amber stones. A beetle could crack them.')
    else if(key==='mound')warp(g,0,12.6,true)
    else warp(g,-15,-7,true,1.57)
  }
  if(key==='exit')warp(g,19,-12.5,false,3.14)
  if(key==='west'){
    if(g.notes<2)say(g,'Ada holds the key')
    else warp(g,-31,-12,false,1.8)
  }
  if(key==='queen'){
    if(!g.audience){
      g.audience=true
      t('Queen Ada · Lantern Colony','A lullaby in numbers','Wake the nursery bells. First the star twice as bright. Then a leaf with three lobes. Last a solitary shell. Count the dots on each bell.','Find the bells')
    }else if(g.siege)say(g,'Clear the nursery mites')
    else if(g.song===3&&g.notes===1){
      g.notes=2
      t('Queen Ada · Lantern Colony','Second note · Hollow','The rocking stopped. My eggs are safe. Take the west gate to Lumi. She gathers starlight on the mere, but only at night.','Take Fern gate')
    }else t('Queen Ada',g.notes>=2?'Six legs, one key':'A lullaby in numbers',g.notes>=2?'Follow the west tunnel to the garden. There’s a button hidden in the far east chamber.':'The twice-bright star, the three-lobed leaf, one shell. Count the dots.')
  }
  if(key.startsWith('bell')){
    if(!g.audience)say(g,'Ask Ada about the bells')
    else if(g.song===3)signal(g,'chime'+key[4])
    else if(bellOrder[g.song]===Number(key[4])){
      signal(g,'chime'+key[4]);say(g,'Bell lit  ·  '+(++g.song)+'/3')
      if(g.song===3){
        g.siege=true
        for(const [x,z] of [[-4,1],[3,-2],[1,5],[0,-4]])spawn(g,'mite',x,z,true,true)
        t('Queen Ada','An uninvited chorus','The bells woke four red mites! Guard the nursery. Leap through red circles and hold Strike when they land.')
      }
    }else{g.song=0;signal(g,'wrong');say(g,'Try again  ·  Star, leaf, shell')}
  }
  if(key==='moth'){
    if(g.notes<2)t('Lumi · Moon moth','Sunset collector','Ask Ada under the ant hill about our night flights.')
    else{
      rest(g,true);g.lumi=true
      t('Lumi · Moon moth','A pocket of stars',g.notes===2?'I’ve brought the evening early. Fly Skipper through three gold sparks. Watch the height cue and hold Lift or Dive. I’ll keep the night here.':'My favourite hour. Even spiders look like lace in the moonlight.')
    }
  }
  if(key==='dart'){
    if(!g.lumi)t('Skipper · Dragonfly','Flight school','I only take passengers with Lumi’s blessing. Ask the moth in the moonlit pink wings.')
    else{g.riding='dart';g.alt=7;signal(g,'ride');say(g,'Lift or dive  ·  Land on clear ground')}
  }
  if(key==='tower'){
    if(g.notes<3)t('A sleeping bell','Three empty sockets','A sliver of amber, the shell of an ant egg, and a moth scale lie in the dust.')
    else if(g.battle){
      g.battle=false;g.win=true;g.finale=.01;g.waves=[];g.drops=[];rest(g);signal(g,'win')
      warp(g,-3,-27);g.yaw=0
    }else{
      g.battle=true;g.threads=0;g.winBefore=g.win;g.win=false;g.pin=null;g.storm=g.rain=0
      g.enemies=g.enemies.filter(e=>!e.boss)
      warp(g,-3,-24,false)
      const boss=spawn(g,'queenweb',-3,-30)
      if(g.winBefore){boss.max=boss.hp=32;boss.size=2.7}
      t('The Weaver · Eight tired feet','A tangled lullaby','“The bell wakes my daughters.” The Weaver is caught in her own knot! Cut the silk. Leap over expanding waves. Strike the knot between lunges.','Free the Weaver')
    }
  }
  if(key.startsWith('button')){
    const j=+key.slice(6),p=relics[j];g.found|=1<<j;g.bag.silk++
    t('Brass button '+count(g.found)+' / 6  ·  +1 silk',p.name,p.text+(g.found===63?' The last button opens the lagoon cap!':''))
  }
}
export const storageKey='tiny-world.moss.v1'
export const unlocked=g=>[true,g.house>=2,g.purl===2,g.found===63,!!(g.win||g.winBefore)]
const fields=['clock','hp','house','pip','purl','webs','shells','notes','audience','song','siege','lumi','lights','found','visited','hat','kills','respawns','win','stamps']
export function snapshot(g){
  const record={archive:saveArchive(g),version:1,bag:{...g.bag},tools:{...g.tools},records:[...g.records]}
  record.cooldown=Object.entries(g.taken).filter(([,t])=>t>g.t).map(([i,t])=>[+i,Math.ceil(t-g.t)])
  for(const k of fields)record[k]=g[k]
  record.win=!!(g.win||g.winBefore)
  if(g.riding)record.mount=[g.riding,g.alt]
  record.pos=g.zone?[-18.64,-2.33,false,.46]:g.battle?[g.house?-4:0,g.house?18.2:25,false,0]:[g.x,g.z,g.under,g.yaw]
  return record
}
export function restore(s){
  const g=fresh()
  if(!s||s.version!==1||!s.tools||!s.bag||!Array.isArray(s.pos))return g
  for(const k of fields)if(typeof g[k]===typeof s[k])g[k]=s[k]
  for(const [k,n] of Object.entries({stamps:7,house:3,purl:2,webs:7,shells:7,notes:3,song:3,lights:3,found:63,hat:4,visited:127,kills:1e7,respawns:1e7})){
    if(!Number.isInteger(g[k])||g[k]<0||g[k]>n)return fresh()
  }
  if(g.notes===2&&g.lights===3||g.siege&&g.song!==3||!Number.isInteger(g.hp))return fresh()
  if(Array.isArray(s.records))g.records=routes.map((r,i)=>clamp(Number(s.records[i])||0,0,r.seconds))
  if(Array.isArray(s.cooldown))for(const entry of s.cooldown){
    if(Array.isArray(entry)&&Number.isInteger(entry[0])&&loot[entry[0]])g.taken[entry[0]]=clamp(entry[1],0,39)
  }
  for(const k in g.bag)g.bag[k]=clamp(Number(s.bag[k])||0,0,99)|0
  for(const k of ['needle','guard','bow','cloak'])if(s.tools[k]===true)g.tools[k]=true
  if(!unlocked(g)[g.hat])g.hat=0
  if(g.siege)for(const [x,z] of [[-4,1],[3,-2],[1,5],[0,-4]])spawn(g,'mite',x,z,true,true)
  if(!g.hp)recover(g,true)
  else{
    const [x,z,u,a]=s.pos
    if([x,z,a].every(Number.isFinite)&&Math.abs(x)<42&&Math.abs(z)<42&&typeof u==='boolean'&&(!u||wall(x,z)<0))warp(g,x,z,u,a)
    if(!g.under&&Array.isArray(s.mount)){
      if(s.mount[0]==='bram'&&g.webs===7)g.riding='bram'
      if(s.mount[0]==='dart'&&g.lumi){
        g.riding='dart';g.alt=clamp(Number(s.mount[1])||7,2.6,17)
        g.y=g.camY=max(g.alt,g.y+1.71)
      }
    }
    g.hp=clamp(g.hp,1,health(g));g.clock=clamp(g.clock,0,180);g.dark=+(g.clock>=105&&g.clock<172)
    restoreArchive(g,s.archive)
  }
  return g
}
