import {sin,cos,TAU,PI,clamp,abs,max,min,dist,bearing,places as P,soil,solid,ridge,wall,pond,floorAt,track,loot,amber,stars,nests,spindles,region,gardens,turn,mix,props,hypot} from './yard.js'
import {signal,tale,say,health,postTick,count,DT} from './story.js'
export {fresh,offer,health,aim,craft,recover,rest,speak,snapshot,restore,DT} from './story.js'

import {riverTick} from './rain.js'

function impact(g,p,reason){
  if(g.iframes>0||g.hurt>0||g.outcome||g.finale)return
  if(g.tools.guard&&g.guard<=0){
    g.guard=9;g.iframes=.93;signal(g,'block',p);say(g,'Shield blocked it',1);return
  }
  g.hp--;g.hurt=1.28;g.shake=.123;signal(g,'hurt',p)
  if(!g.hp){g.outcome='fallen';g.reason=reason;signal(g,'loss')}
}
function hit(g,e,n){
  if(e.hp<=0||e.boss&&g.threads)return
  e.hp=max(0,e.hp-n);e.flash=.13;g.shake=max(g.shake,.034);signal(g,'hit',e,n)
  if(!e.hp){
    e.revive=g.t+64;g.kills++;g.bag.silk++;signal(g,'pop',e);say(g,'+1 silk',1)
    if(e.guard&&!g.enemies.some(other=>other.guard&&other.hp)){
      g.siege=false;tale(g,'Queen Ada','Four quiet cradles','The nursery is safe again. Come see me at the heart of the colony.')
    }
    if(e.boss){
      g.waves=[];g.drops=[];g.hp=health(g)
      tale(g,'The Weaver','A softer clapper','“You cut the right thread.” The Weaver wraps the clapper in velvet silk. Now the bell can sing without waking her girls. One last ring, Moss.','Ring it')
    }else if(e.boss===false&&g.kills===1)say(g,'+1 silk  ·  Try crafting a shield')
  }else if(e.boss&&e.hp<=e.max/2&&!e.angry){
    e.angry=true;g.threads=7;signal(g,'roar',e)
    tale(g,'The Weaver','Three silver anchors','The new silk armour is tied to three glowing knots. Strike each anchor to break the shield. Watch for waves in pairs. You can drink dew between jumps.','Cut the silk')
    g.waves.push({x:e.x,z:e.z,r:0})
  }
}
function strike(g){
  const beetle=g.riding==='bram'
  g.cool=beetle?.66:.409;g.swing=.32;g.combo=g.comboTime>0?(g.combo+1)%3:0;g.comboTime=.76
  let nearest=Infinity,foe,reach=g.tools.needle?1.93:1.23
  for(const e of g.enemies){
    if(!e.hp||e.under!==g.under)continue
    const d=dist(g,e)-e.size*.53
    if(d<nearest){nearest=d;foe=e}
  }
  if(foe&&nearest<reach+.5&&!beetle){g.a=bearing(g,foe);g.lock=.18}
  if(beetle){
    g.dash=.255;g.iframes=.33;g.dashA=g.a;signal(g,'ram')
  }else signal(g,'swish',g,g.combo+1)
  if(g.tools.needle&&!beetle&&!g.under){
    if(g.threads)for(const [j,p] of spindles.entries()){
      if(!(g.threads&1<<j)||dist(g,p)>2.55)continue
      g.threads&=~(1<<j);g.a=bearing(g,p);signal(g,'crack',p);g.shake=.082
      say(g,g.threads?'Anchor cut':'Shield down  ·  Strike now!')
    }
    for(const [j,p] of nests.entries()){
      if(g.webs&1<<j||dist(g,p)>2.43)continue
      g.webs|=1<<j;g.bag.silk++;signal(g,'pop',p);g.a=bearing(g,p)
      say(g,'Knot cut  ·  +1 silk',1.3)
      if(g.webs===7){
        for(const e of g.enemies)if(!e.under&&dist(e,P.bram)<5){e.hp=0;e.revive=g.t+67}
        tale(g,'Bramble','All six feet free','Climb on! We’ll crack the amber stones over the roots. You steer, I ram.')
      }
    }
  }
  for(const e of g.enemies){
    if(!e.hp||e.under!==g.under)continue
    if(dist(g,e)<reach+e.size*.53)hit(g,e,e.boss?(g.combo===2?2:1):beetle?3:g.tools.needle?(g.combo===2?3:2):1)
  }
  if(!beetle&&g.tools.bow&&foe&&nearest>=reach&&nearest<8.4){
    g.a=bearing(g,foe);g.bolts.push({x:g.x,z:g.z,y:g.y+1,foe});signal(g,'shoot')
  }
}
function brains(g,dt){
  for(const e of g.enemies){
    if(e.under!==g.under)continue
    if(!e.hp){
      if(!e.boss&&!e.guard&&g.t>e.revive&&dist(g,e)>6){
        e.hp=e.max;e.x=e.homeX;e.z=e.homeZ;e.state='hunt';e.wait=1
      }
      continue
    }
    const d=dist(g,e)
    if(!e.boss&&d>18)continue
    const here={x:e.homeX,z:e.homeZ}
    e.flash=max(0,e.flash-dt);e.wait-=dt;e.walk=0;e.jump=0
    const safe=!g.under&&dist(g,P.home)<4.4&&g.house
    const chase=!safe&&g.riding!=='dart'&&(e.boss||d<(e.guard?12:5.8+2*g.dark)&&dist(here,g)<11)
    if(e.state==='wind'){
      if(e.wait<=0){
        if(e.wave){
          for(let j=0;j<(e.angry?2:1);j++)g.waves.push({x:e.x,z:e.z,r:-j*8.6})
          signal(g,'roar',e);e.wait=.62;e.state='rest'
        }else{e.state='leap';e.wait=.36}
      }
    }else if(e.state==='leap'){
      e.jump=sin(clamp(e.wait/.36)*PI)*e.size*.52
      const u=clamp(dt/max(dt,e.wait))
      e.x=mix(e.x,e.tx,u);e.z=mix(e.z,e.tz,u)
      if(e.wait<=0){
        if(d<e.range&&g.lift<.86&&g.riding!=='dart')impact(g,e,e.boss?'The Weaver’s lunge':e.id==='mite'?'A red mite':'A jumping spider')
        e.wait=e.boss?(g.winBefore?.21:.55):1.29;e.state='rest';signal(g,'thud',e)
      }
    }else if(e.state==='rest'){
      if(e.wait<=0){e.state='hunt';e.wait=.22}
    }else{
      const goal=chase?g:here
      if(dist(e,goal)>.28){
        e.a+=turn(e.a,bearing(e,goal))*min(1,dt*9)
        const speed=dt*(chase?(e.boss?3.35:e.id==='mite'?2.43:2.03)+g.dark*.57:1.53)
        if(!chase||d>1.21){
          const x=e.x+sin(e.a)*speed,z=e.z-cos(e.a)*speed
          if(e.boss||!solid(x,z,e.under)){e.x=x;e.z=z;e.walk=1}
        }
      }
      if(chase&&d<(e.boss?7:3.21)&&e.wait<=0){
        e.state='wind';e.wait=e.boss?(g.winBefore?.54:.82):.68;e.tx=g.x;e.tz=g.z
        e.range=e.boss?2.42:1.24;e.round=(e.round||0)+1;e.wave=e.boss&&e.round%2===1
        if(e.wave){e.tx=e.x;e.tz=e.z}
        signal(g,e.wave?'roar':'hiss',e)
      }
    }
  }
  for(const w of g.waves){
    w.r+=dt*7.3
    if(w.r>0&&abs(dist(g,w)-w.r)<.43&&g.lift<.43)impact(g,w,'A ripple of silk')
  }
  g.waves=g.waves.filter(w=>w.r<25)
  for(const b of g.bolts){
    const d=dist(b,b.foe),a=clamp(15*dt/max(.01,d))
    b.x=mix(b.x,b.foe.x,a);b.z=mix(b.z,b.foe.z,a);b.y=mix(b.y,floorAt(b.foe.x,b.foe.z,g.under)+.54,a)
    if(d<.57){hit(g,b.foe,1);b.hit=true}
  }
  g.bolts=g.bolts.filter(b=>!b.hit&&b.foe.hp)
}
function weather(g,dt){
  if(g.under)return
  g.clock=(g.clock+dt)%180
  if(g.lumi&&g.notes===2&&g.clock>158)g.clock=129
  g.dark=clamp(min((g.clock-100)/14,(180-g.clock)/14))
  if(g.dark>.6&&!g.night){g.night=1;say(g,'Nightfall  ·  Spiders hunt farther');signal(g,'night')}
  if(g.dark<.3&&g.night){g.night=0;say(g,'First light')}
  if(g.battle)return
  if(g.t>=g.nextStorm){
    g.nextStorm=g.t+100;g.storm=20;g.dropTimer=2
    say(g,'Rain! Keep moving or run home',3);signal(g,'thunder')
  }
  g.storm=max(0,g.storm-dt);g.rain=clamp(min(g.storm*.5,(20-g.storm)*.58))
  if(g.storm>1&&(g.dropTimer-=dt)<=0){
    g.dropTimer=.92
    for(let j=0;j<2;j++){
      const a=g.rng()*TAU,k=j?2.3+g.rng()*3:g.rng()*.64
      g.drops.push({x:g.x+k*sin(a)+g.vx*.23,z:g.z+k*cos(a)+g.vz*.23,life:1.27})
    }
  }
  for(const p of g.drops){
    p.life-=dt
    if(p.life<=0&&!p.hit){
      p.hit=true;signal(g,'splash',p)
      const covered=g.house&&dist(g,P.home)<(g.house>=3?7:3.1)
      if(dist(g,p)<1.29&&!covered&&g.riding!=='dart'&&g.lift<.77&&!(g.speed>2.7&&g.tools.cloak))impact(g,p,'A raindrop')
    }
    if(p.life<-.35&&p.life> -7&&dist(g,p)<.89&&!g.riding&&g.bag.dew<99){
      p.life=-10;g.bag.dew++;signal(g,'pick',p);say(g,'Rain caught  ·  +1 dew',1)
    }
  }
  g.drops=g.drops.filter(p=>p.life> -7)
}
function pick(g){
  if(g.lift>.83||g.riding==='dart')return
  for(const [i,p] of loot.entries()){
    if(p.under!==g.under||g.taken[i]>g.t||abs(g.x-p.x)>1.21||dist(g,p)>1.11||g.bag[p.type]>=99)continue
    g.taken[i]=g.t+39;g.bag[p.type]++;signal(g,'pick',p)
    say(g,'+1 '+p.type+'  ·  '+g.bag[p.type]+' in pack',1.13)
  }
}
function clearPath(g,x,z){
  if(g.battle&&hypot(x+3,z+30)>11)return false
  if(g.under)return wall(x,z)<-.45
  if(abs(x)>41||abs(z)>41)return false
  if(g.riding==='dart')return true
  if(pond(x,z)<.12)return false
  if(g.riding!=='bram'&&ridge(x,z)>.7+g.lift&&ridge(x,z)>ridge(g.x,g.z)+.0001)return false
  for(const [,a,b,r] of props)if(hypot(x-a,z-b)<r+.28)return false
  return true
}
export function land(g){
  if(g.race||!g.riding)return
  if(solid(g.x,g.z,g.under)||pond(g.x,g.z)<.18){
    say(g,'Move onto clear grass first');return
  }
  if(g.riding==='dart'){
    g.lift=max(0,g.y-floorAt(g.x,g.z));g.vy=-2
    g.iframes=1.5
  }
  g.riding='';g.dash=0;g.alt=0;signal(g,'tap')
}
function ride(g,dt){
  if(g.riding==='bram'&&g.dash>0){
    for(const [i,p] of amber.entries()){
      if(g.shells&1<<i||dist(g,p)>1.92)continue
      g.shells|=1<<i;g.bag.dew++;g.shake=.109;signal(g,'crack',p)
      if(g.shells===7){
        g.notes=1;g.hp=health(g)
        tale(g,'Bramble','First note · Root','That was a very loud pebble. The ants heard it too. Take this note to the lit arch at Honeycomb Hill. Hop off to enter.')
      }else say(g,'Amber cracked  ·  +1 dew')
    }
  }
  if(g.riding==='dart'&&g.notes===2&&g.dark>.46&&g.lumi){
    const p=stars[g.lights],height=7+g.lights*1.7
    if(dist(g,p)<2.48&&abs(height-g.y-.83)<2.32){
      signal(g,'star',{...p,y:height});g.lights++;say(g,'Spark caught  ·  '+g.lights+'/3')
      if(g.lights===3){
        g.notes=3;g.hp=health(g)
        tale(g,'Lumi','Third note · Sky','From here I can see the Sunbell, stitched shut with silver thread. Land on the hill. Take a shield and keep some dew in your pack.')
      }
    }
  }
}
function raceTick(g,dt){
  if(!g.running)return
  g.time=max(0,g.time-dt)
  const p=track[g.gate+1],b=track[g.gate],a=bearing(b,p)
  const along=(g.x-p.x)*sin(a)-(g.z-p.z)*cos(a)
  const error=hypot((g.x-p.x)*cos(a)+(g.z-p.z)*sin(a),p.y-g.y)
  if(error<3.03&&abs(along)<.38){
    const centre=error<1.32
    g.gate++
    if(centre){g.perfect++;g.chain++}else g.chain=0
    g.bestChain=max(g.bestChain,g.chain)
    const award=100+(centre?100:0)+min(3,g.chain)*25
    g.score+=award;g.bonus+=min(3,g.chain)*25
    signal(g,'star',g,centre?2:1);say(g,(centre?'Bullseye':'Ring')+'  +'+award,1)
    if(g.gate===track.length-1){
      g.score+=Math.floor(g.time)*15;g.outcome='won';signal(g,'win')
    }
  }
  if(!g.outcome&&g.time<=0){g.outcome='timeout';signal(g,'loss')}
}
export function tick(g,input,dt=DT){
  if(g.outcome||g.tale)return
  if(g.finale){
    g.finale+=dt
    if(g.finale>5)g.outcome='won'
    return
  }
  g.t+=dt
  for(const k of ['hold','iframes','hurt','guard','lock','cool','dash','dashWait','swing','comboTime'])g[k]=max(0,g[k]-dt)
  g.shake*=.82
  const air=g.riding==='dart',bram=g.riding==='bram'
  let dx=input.x||0,dz=input.z||0,size=min(1,hypot(dx,dz))
  if(g.race&&(size>0||input.strike||input.leap||input.boost))g.running=true
  if(g.face!=null){
    const a=turn(g.yaw,g.face)
    g.yaw+=a*clamp(dt*12)
    if(abs(a)<.009)g.face=null
  }else g.yaw+=(input.look||0)*dt*2.44
  if(g.zone)return riverTick(g,input,dt,dx,dz)
  g.floating=false
  if(g.race&&g.running&&!input.look&&g.face==null){
    const p=track[g.gate+1],angle=turn(g.yaw,bearing(g,p))
    g.yaw+=clamp(angle,-.93,.93)*dt*2.62
    if(abs(angle)>1.22&&dist(g,p)<7)g.yaw+=angle*dt*1.38
  }
  if(g.riding&&!size&&g.lock<=0)g.a+=turn(g.a,g.yaw)*dt*5.2
  if(size>.05&&g.lock<=0){
    const a=g.yaw+Math.atan2(dx,dz)
    g.a+=turn(g.a,a)*clamp(dt*20)
  }
  if(air){
    const k=(+!!input.leap)-(+!!input.strike)
    g.alt=clamp(g.alt+k*dt*5.96,2.6,17)
    if(input.boost&&!g.dashWait){g.dash=.77;g.dashWait=2.5;signal(g,'boost')}
  }else{
    if(input.strike&&!g.cool)strike(g)
    if(input.leap&&!g.dashWait&&g.lift===0){
      g.vy=bram?5.1:6.2;g.dashWait=.78;g.iframes=.42;signal(g,'jump')
      if(size){g.dash=.185;g.dashA=g.yaw+Math.atan2(dx,dz)}
    }
    g.vy-=dt*16.6
    if(g.archive.bloom&&input.leap&&!bram&&!g.under&&g.lift>0&&g.vy<0){g.floating=true;g.vy=max(-.9,g.vy)}
    g.lift=max(0,g.lift+dt*g.vy)
    if(!g.lift){g.floating=false;if(g.vy< -3.7)signal(g,'land');g.vy=0}
  }
  const speed=(air?(g.race?9.55:7.34):bram?6.76:g.floating?7.42:g.stamps===7?5.56:4.51)
  let a=g.yaw+Math.atan2(dx,dz),s=size*speed
  if(g.dash>0){
    if(air)s*=1.76
    else{a=g.dashA;s=bram?12.44:8.3}
  }
  const f=dt*(air?8:17)
  g.vx=mix(g.vx,sin(a)*s,f);g.vz=mix(g.vz,-cos(a)*s,f)
  const x=g.x,z=g.z
  if(clearPath(g,x+g.vx*dt,z))g.x+=g.vx*dt
  if(clearPath(g,g.x,z+g.vz*dt))g.z+=g.vz*dt
  const d=hypot(x-g.x,z-g.z);g.distance+=d;g.speed=d/dt
  if(d>.0001){
    const before=g.step;g.step+=d*3.34
    if(!air&&!g.lift&&Math.floor(before/PI)!==Math.floor(g.step/PI))signal(g,bram?'trot':'step')
  }
  const floor=floorAt(g.x,g.z,g.under)
  if(air){
    let above=floor+1.71
    if(!g.race)for(const [id,x,z,r] of props){
      const proximity=clamp((r+4.2-hypot(x-g.x,z-g.z))*.32)
      if(!proximity)continue
      const height=id==='spade'?6.8:id==='can'?3.1:id==='pot'?2.84:id==='cap'?.51:2.2
      above=max(above,(soil(x,z)+r*height+1.15)*proximity)
    }
    g.y=mix(g.y,max(above,g.alt),clamp(dt*8))
  }
  else g.y=floor+g.lift
  g.camY=mix(g.camY,air?g.y:floor+g.lift*.32,clamp(dt*11))
  if(g.race){raceTick(g,dt);return}
  if(g.pin&&g.pin.under===g.under&&dist(g,g.pin)<2.4){say(g,g.pin.name);g.pin=null}
  const r=region(g)
  if(!(g.visited&1<<r)){
    g.visited|=1<<r;say(g,gardens[r].name+'  ·  '+count(g.visited)+'/7');signal(g,'discover')
  }
  if(g.job&&!g.tale)postTick(g,dt)
  g.region=r
  let near=0
  for(const e of g.enemies)if(e.under===g.under&&e.hp>0)near=max(near,clamp((6.3-dist(g,e))*.38))
  g.combat=mix(g.combat||0,g.battle?1:near,dt*4)
  if(!g.tale){weather(g,dt);pick(g);ride(g,dt);if(!g.outcome&&!g.tale)brains(g,dt)}
}
