import {charts,isPod,tasks,seas} from './atlas.js'
import {abs,angle,atan2,clamp,cos,dist,exp,hypot,max,min,mix,PI,pos,random,sin,TAU,turn,along} from './math.js'
export const step=1/60
export const home={k:'O',name:'Harbor',x:0,y:0,z:0}
const away=(p,s,r,h=0)=>({x:p.x+r*sin(s),z:p.z+r*cos(s),y:p.y+h})
export const weather=['Tide pools','Ship graveyard','Glass rain','Hot currents','Pollen drifts','Ice floes','Rift tides','The long wave']
export const tag=(g,e,message='',seconds=3)=>{g.events.push(e);if(message){g.note=message;g.noteTime=seconds}}
export function dive(id,rig=0,relaxed=false){
 const chart=charts[id]
 const {region:r}=chart,rnd=random(177+id*3829)
 const path=chart.points.map(p=>({...p,origin:pos(p)})),extra=path.pop(),rocks=[],air=[],danger=[],vents=[],land=[],folds=[]
 const echo={k:'E',name:'Lost imprint',x:extra.x>0?-147:147,y:id%2?13:-11,z:82+id%5*44}
 let last=home,length=0
 // Establish a safe approach to each station. The open water between them is shared.
 const safe=[home,...path,extra,echo]
 function pillar(p,r,h){
   if(id===0&&p.z<40&&p.z>-8&&abs(p.x)<42)return
   if(safe.some(v=>hypot(v.x-p.x,v.z-p.z)<r+15))return
   if(rocks.some(v=>hypot(v.x-p.x,v.z-p.z)<r+v.r+8))return
   rocks.push({x:p.x,z:p.z,r,h,a:rnd()*TAU})
 }
 for(let i=0;i<path.length;i++){
   const p=path[i],k=p.k
   p.a=angle(last,p)
   if(k==='j'){folds.push({a:path[i-1],b:p});last=p;continue}
   const D=dist(p,last)
   length+=D
   let arch=away(p,p.a,8)
   if(k==='G'||k==='J')land.push({...p,name:'gate',s:1.63,yaw:p.a})
   if(k==='W'||r===1&&isPod(k))land.push({...arch,y:p.y-3.4,name:'wreck',s:1.39,yaw:p.a+PI/2})
   if(k==='C'||k==='H')land.push({...arch,y:p.y+25,name:'spire',s:2,yaw:p.a,flip:true})
   if(k==='V')land.push({...p,y:p.y-13,name:'chimney',s:2.71,yaw:p.a})
   if(k==='B'||k==='L')land.push({...p,y:p.y-9,name:'lotus',s:3.51,yaw:p.a})
   if(k==='T'||k==='X')land.push({...arch,name:'gate',s:2.6,yaw:p.a,tilt:.3})
   if(k==='R'||k==='D')land.push({...arch,y:p.y-14,name:'reef',s:10,yaw:p.a})
   if(i%2===0||i===path.length-1){
      const b=away(along(last,p,.57),p.a+(rnd()<.5?1:-1)*PI/2,12+rnd()*10)
      b.y=clamp(b.y+3,-13,14)
      const flower={...b,k:'A',name:'Air garden'}
      air.push(flower);safe.push(flower)
   }
   if(i||id){
     const c=along(last,p,.48)
     if(r>0||id>2){
       if('V'.includes(k)||[3,6,7].includes(r)||r===4&&i%2){
          let v=away(c,p.a+PI/2,rnd()*10)
          vents.push({...v,rad:13+rnd()*9,phase:rnd()*TAU,a:p.a,type:r===4?'spore':r===6?'rip':'hot'})
       }
     }
   }
   if((id>=2&&(k==='D'||i===1||i===path.length-1||i%3===0&&r>1))||id===1&&i===2){
     const a=p.a+(rnd()<.5?1:-1)*1.44
     let v=away(p,a,19+rnd()*12)
     danger.push({...v,den:pos(v),goal:pos(v),mode:'patrol',t:0,phase:rnd()*TAU,yaw:p.a,wind:0,side:cos(a)>0?1:-1})
   }
   last=p
 }
 length+=dist(last,home)
 // When the two first branches meet, their line gun and prism can work together.
 const shortcut={...away(last,angle(last,home)+(id%2?-1:1)*.87,62),k:'K',name:'Glass shortcut',y:6}
 const exit=along(home,last,.19)
 if(r>=3)safe.push(shortcut,exit)
 const full=r===0?3+id:8
 for(const p of [...path,extra,echo]){
    for(let j=0;j<full;j++){
      const v=away(p,rnd()*TAU,25+rnd()*61)
      pillar(v,4.5+rnd()*7,-5+rnd()*29)
    }
    if(r===0)continue
    for(let j=0;j<4;j++){
      const v=away(p,(p.a||0)+j*PI*.5+.75,23+rnd()*23)
      const name=['kelp','wreck','spire','chimney','lotus','ice','gate','gate'][r],s=[1,1.55,2.8,3,4.45,2.55,1.9,2.79][r]*(.7+rnd()*.68)
      land.push({...v,name,s,yaw:rnd()*TAU,y:r===2?27:r===5?32:r>5?rnd()*35-20:-22,flip:r===2||r===5,tilt:r===1?.72:r>5?rnd()*1.47:0})
    }
 }
 // Returning home can cut across different terrain.
 for(let i=0;i<240;i++)pillar({x:rnd()*500-250,z:rnd()*607-70},4+rnd()*9,-9+rnd()*30)
 // A line fired at the outer 15 m must have room to pay out another 7 m
 // plus the hull radius, even when the tug approaches from a side channel.
 // Cull after generation to keep the other rocks, vents and dens stable.
 for(const p of path)if(p.k==='W'){
   for(let i=rocks.length-1;i>=0;i--){
     const rock=rocks[i]
     if(hypot(p.x-rock.x,p.z-rock.z)<rock.r+24)rocks.splice(i,1)
   }
 }
 if(!id){
   rocks.push(...[[-26,42,8,29],[26,49,8,21],[-8,50,4,-6],[13,58,6,3],[18,4,5,12],[-18,-4,5,9]].map(([x,z,r,h],a)=>({x,z,r,h,a})))
 }
 const tank=max(id===0?136:140,Math.ceil(length/5.3+47+path.length*3))*(rig===2?.88:1)*(relaxed?1.6:1)
 const hull=(rig===3?5:4)+(relaxed?2:0)
 const g={...pos(home),id,region:r,rig,relaxed,chart,path,length,extra,echo,air,folds,rocks,land,vents,danger,selected:'route',i:0,yaw:0,pitch:0,bank:0,speed:0,vy:0,dx:0,dz:0,light:true,
  started:id!==0,reveal:100,pingAge:100,origin:pos(home),time:0,events:[],note:'',noteTime:0,alert:0,seen:'',boost:1,rush:0,boostDelay:0,boosting:false,
  hull,maxHull:hull,tank,oxygen:tank,inv:0,hold:0,tension:0,charge:0,second:0,harmonic:false,phase:0,bite:0,safe:0,blind:0,
  found:[],bonus:false,secret:false,stats:{ping:0,hits:0,evade:0,air:0,scare:0},result:'',escort:false,seed:false,alarm:false,align:0,
  caution:0,inCover:false,way:null,drop:0,fragile:false,threat:null,overheat:0,homeWarn:false,vent:null,wake:0,homeward:false}
 return {...g,shortcut,exit,cut:false}
}
export function active(g){return g.path[g.i]||home}
export function target(g){
 if(g.selected==='shortcut'&&!g.cut)return g.shortcut
 if(g.selected==='extra'&&!g.bonus)return g.extra
 if(g.selected==='echo'&&!g.secret)return g.echo
 if(g.selected==='air')return g.garden&&!g.garden.used?g.garden:active(g)
 return active(g)
}
export function nearest(g){
 let d=Infinity,p=null
 for(const a of g.air)if(!a.used&&dist(g,a)<d){p=a;d=dist(g,a)}
 return p
}
export function select(g,key){
 if(key==='shortcut'&&(!g.homeward||g.region<3||g.hull<2||g.cut))return
 if(key==='air'){
    let a=nearest(g)
    if(!a)return
    g.garden=a
 }
 if(key==='extra'&&g.bonus||key==='echo'&&g.secret)return
 if(g.escort||g.charge>0)return
 if(g.selected!==key)resetLink(g)
 g.selected=key;g.way=null;g.align=3
 tag(g,'tick','Course set · '+target(g).name,1.8)
}
function obstruction(g,b,margin=0,start=g){
 const u=b.x-start.x,v=b.z-start.z,l2=u*u+v*v
 let first=null,near=1
 if(l2<.01)return null
 for(const p of g.rocks){
   const x=p.x-start.x,z=p.z-start.z,r=p.r+margin,t=clamp((x*u+z*v)/l2)
   if(t>=near||mix(start.y,b.y,t)>p.h+margin||abs(x-t*u)>r)continue
   if((x-t*u)**2+(z-t*v)**2<r*r&&t>.001){first=p;near=t}
 }
 return first
}
export function bearing(g,p){
 if(g.way&&hypot(g.x-g.way.x,g.z-g.way.z)>4&&obstruction(g,p,1.9))return g.way
 g.way=null
 const rock=obstruction(g,p,2.8)
 if(!rock)return p
 let a=angle(g,p)
 let l=Infinity
 for(const s of [-1,1]){
   let b=away(rock,a+s*PI/2,rock.r+6)
   b.y=mix(g.y,p.y,.28)
   let cost=dist(g,b)+dist(b,p)+(obstruction(g,b,1)?35:0)
   if(cost<l){g.way=b;l=cost}
 }
 if(rock.h<11&&rock.h+5-g.y<10){
   const b={...rock,y:rock.h+5}
   if(dist(g,b)+dist(b,p)<l)g.way=b
 }
 return g.way
}
export const range=(g,k)=>isPod(k)?(g.rig===4?9:13):k==='O'?10:k==='G'?8:k==='A'?7:k==='W'?15:k==='V'?11:12
function resetLink(g){g.hold=g.charge=g.second=g.tension=0;g.harmonic=false;g.way=null}
function arrive(g,p){
 resetLink(g)
 let msg='Signal linked',snd='pass'
 if(p.k==='O'){
   g.result='won';tag(g,'arrive');return
 }
 if(p.k==='K'){
   g.hull--;g.cut=true;g.inv=2.2;g.drop=.85;g.selected='route'
   Object.assign(g,g.exit)
   g.dx=g.dz=g.speed=0;g.yaw=angle(g,home);g.boost=1
   tag(g,'gate','Line released · one plate spent')
   return
 }
 if(isPod(p.k)){
    g.found.push(p.name);snd='rescue';msg=p.name.split(' ·')[0]+' aboard'
    if(p.k==='F')g.fragile=true
 }
 if(p.k==='B'){g.seed=true;msg='Pollen cradled · avoid the red plume'}
 if(p.k==='L'){g.seed=false;msg='The flower opens'}
 if(p.k==='T'){g.escort=false;msg='The calf returns';snd='iris'}
 if(p.k==='H'){msg='Echo answered';snd='chord'}
 if(p.k==='W'){msg='Hatch unsealed';snd='gate'}
 if(p.k==='V'){msg='Riding the thermal';g.boost=1;g.rush=2}
 if(p.k==='X'){msg='Transmitter silent';snd='iris'}
 if(p===g.extra){g.bonus=true;g.selected='route'}
 else if(p===g.echo){g.secret=true;g.selected='route';msg='Imprint recovered · read at harbor';snd='chord'}
 else{
    g.i++
    if(p.k==='J'){
       const exit=g.path[g.i++]
       Object.assign(g,pos(exit))
       g.yaw=angle(g,active(g));g.speed=g.dx=g.dz=0;g.inv=2;g.drop=.6
       msg='Across the fault';snd='gate'
    }
 }
 if(!g.path[g.i]){
    if(!g.homeward){
      g.homeward=true;g.events.push('turn')
      if(g.id>=2)for(let h of g.danger){
         if(dist(g,h)>82){h.goal=along(g,home,.5);h.mode='search';h.t=22}
      }
    }
    msg+=' · return to harbor'
 }
 if((g.id===39?p.k==='X':g.id%5===4&&g.i===g.path.length-1)&&!g.apex){
   g.apex={...p,a:g.id===39?angle(p,home):g.yaw};g.apparition=15
   if(snd!=='iris')g.events.push('iris')
   msg=['Iris shows the way','A shadow under the fleet','The city turns to the sun','An egg begins to open','The garden is alive','A frozen echo takes shape','A path through the fault','The long wave falls silent'][g.region]
 }
 g.align=1.8
 tag(g,snd,msg,3)
}
function sip(g,a){
 a.used=true;g.stats.air++
 g.oxygen=min(g.tank,g.oxygen+44)
 if(g.garden===a&&g.selected==='air'){g.selected='route';g.align=1.8;g.way=null}
 tag(g,'sip','Air garden · +44 seconds')
}
function ping(g){
 if(g.pingAge<.86)return false
 g.pingAge=0;g.origin=pos(g);g.stats.ping++
 tag(g,'ping')
 if(!g.started){
   g.reveal=0;g.started=true
   tag(g,'iris','A voice answers…',3.2)
 }
 for(const h of g.danger){
   let d=dist(g,h)
   if(d<80&&d>20&&h.mode!=='rush'&&h.mode!=='cool'){
      h.goal=pos(g);h.mode='search';h.t=8
   }
 }
 return true
}
export function hint(g,p=target(g)){
 const k=p.k,d=dist(g,p),inRange=d<range(g,k)
 if(!g.started)return 'Send a sonar ping'
 if(g.escort)return 'Lead the calf to the ring'
 if(g.charge>0&&k==='V')return 'Ride the rising water'
 if(k==='H'&&g.harmonic)return g.second<1.35?'Listen…':g.second<2.85?'Ping now!':'Try another ping'
 if(k==='W'&&g.hold)return 'Reverse thrust or drag Tether down'
 if(!inRange){
   if(!g.id&&g.time<8&&!g.i)return 'Push the left stick up to fly'
   if(g.way)return 'Follow the small diamond around the reef'
   if(isPod(k)&&!g.light&&d<32)return 'Light on to find the pod'
   if(isPod(k))return k==='M'?'Intercept the drifting pod':'Close to '+range(g,k)+' m to tether'
   if(k==='G')return 'Thread the arch'
   if(k==='O')return 'Bring everyone home'
   if(k==='D'&&d<33)return 'Go dark and coast'
   if(k==='A')return 'Skim the green heart'
   if(k==='V')return 'Reach the foot of the chimney'
   if(k==='W')return 'Close to 15 m to winch'
   return 'Follow the diamond to the '+tasks[k][0].toLowerCase()
 }
 if(isPod(k)&&!g.light)return 'Switch the lamp on'
 if(k==='K')return g.hull<2?'One plate left • set course for harbor':!g.light?'Switch the lamp on':'Hold tether • costs one plate'
 if('DBHEX'.includes(k)&&g.light)return 'Switch the lamp off'
 if('CL'.includes(k)&&!g.light)return 'Switch the lamp on'
 if(k==='B')return 'Hold tether to collect pollen'
 if(k==='L')return 'Ping to release pollen'
 if(k==='D'&&g.pingAge<1.5)return 'Let the ping fade'
 if(k==='D'&&hypot(g.dx,g.dz,g.vy)<3)return 'Stay still and quiet'
 if(k==='X'&&g.pingAge<1.8)return 'Wait for sonar to fade'
 if(k==='X'&&hypot(g.dx,g.dz,g.vy)>1.6)return 'Stop all thrust • hold tether'
 if(k==='X')return 'Hold tether in silence'
 if(k==='C'&&d>4&&abs(turn(angle(g,p)-g.yaw))>.85)return 'Turn to face the mirror'
 if(k==='W')return 'Hold tether + pull back'
 return tasks[k][1]
}
function interact(g,p,c,dt,sound){
 const k=p.k,d=dist(g,p),r=range(g,k)
 if(g.escort&&active(g).k==='T'){
   if(dist(g,g.escort)<9){g.escort=false;arrive(g,active(g))}
   return
 }
 if(k==='V'&&g.charge>0){
   g.vy=5.9;g.x=mix(g.x,p.x,.054);g.z=mix(g.z,p.z,.054)
   if(g.y>p.y+14)arrive(g,p)
   return
 }
 if(k==='W'&&g.hold&&c.tether&&d<39){
   g.tension=clamp((hypot(g.x-p.x,g.z-p.z)-g.lineStart)/7)
   if(g.tension>=1)arrive(g,p)
   return
 }
 if(k==='W'&&g.hold){g.hold=0;g.tension=0}
 if(d>r){
   if(g.hold>0)g.hold=max(0,g.hold-dt*.68)
   if(k==='H'&&d>r+6)g.harmonic=false
   return
 }
 if(k==='O')return arrive(g,p)
 if(k==='G'){
    if(d<6.6&&abs(g.speed)>.46)arrive(g,p)
    return
 }
 if(k==='A')return sip(g,p)
 if('RJLE'.includes(k)){
    if(sound&&(k==='R'||k==='J'||k==='L'&&g.light&&g.seed||k==='E'&&!g.light))arrive(g,p)
    return
 }
 if(k==='V'){tag(g,'jet');g.charge=1;return}
 if(k==='H'){
    if(!g.light&&sound){
       if(g.harmonic&&g.second>=1.35&&g.second<=2.85)return arrive(g,p)
       g.harmonic=true;g.second=0
    }
    if(g.harmonic){
       g.second+=dt
       if(g.second>=1.35&&g.second<1.35+dt)tag(g,'answer')
       if(g.second>2.85){g.harmonic=false;tag(g,'tick','Too late · repeat the call')}
    }
    return
 }
 if(k==='W'){
    if(!g.hold&&c.tether){g.hold=.01;g.lineStart=hypot(g.x-p.x,g.z-p.z);tag(g,'line')}
    if(!c.tether)g.hold=0
    return
 }
 const actual=hypot(g.dx,g.dz,g.vy)
 const ok=k==='D'?!g.light&&actual<3&&g.pingAge>1.5:k==='C'?g.light&&actual<2.5&&(d<4||abs(turn(angle(g,p)-g.yaw))<.85):
    k==='X'?!g.light&&actual<1.6&&g.pingAge>1.8&&c.tether:
    c.tether&&(isPod(k)?g.light:k==='T'||k==='B'&&!g.light||k==='K'&&g.hull>=2&&g.light)
 if(ok&&g.hold===0)tag(g,'line')
 g.hold=clamp(g.hold+dt*(ok?1/(k==='F'?2.66:k==='D'?2:k==='C'?2.41:1.42):-.79))
 if(g.hold>=1){
    if(k==='T'){g.escort=away(p,p.a,47);g.escort.y=clamp(p.y+6,-11,15);g.escort.k='G';g.escort.name='Calf gate';g.hold=0;g.way=null;tag(g,'iris','A calf joins your wake');g.align=2}
    else arrive(g,p)
 }
}
export function strike(g,why){
 if(g.inv>0)return
 g.stats.hits++;g.hull--;g.bite=.79;g.inv=4.8
 if(g.fragile)g.oxygen-=11
 if(g.seed)g.oxygen-=6
 tag(g,'hit',why+(g.fragile?' · glass leak −11 s':g.seed?' · pollen leak −6 s':''),2.8)
 if(!g.hull){g.result='hull';g.cause=why}
}
function hunters(g,dt,sound){
 g.threat=null;g.alert=0;g.seen='';g.inCover=false
 let closest=Infinity
 for(const h of g.danger){
   const d=dist(g,h),covered=d<76&&obstruction(g,h,.3)
   if(covered)g.inCover=true
   let seen=g.light&&d<(g.rig===4?31:49)?'Lamp spotted':d<13?'Too close':sound&&d<23?'Ping heard':abs(g.speed)>3.9&&d<(g.rig===1?13:g.boosting?42:24)?g.boosting?'Boost heard':'Wake heard':''
   if(covered||g.inv>1)seen=''
   h.quiet=max(0,(h.quiet||0)-dt)
   h.memory=seen?.85:covered||g.inv>1?0:max(0,(h.memory||0)-dt)
   if(!seen&&h.mode==='chase'&&h.memory>0)seen=h.reason
   h.t-=dt
   if(h.mode==='rush'){
      h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt
      if(!covered&&d<3.3&&g.inv<=0){strike(g,h.reason+' · ambush');h.t=0}
      if(h.t<=0){
        h.mode='cool';h.t=5.1
        if(g.inv<=0){g.stats.evade++;tag(g,'dodge','Clear of the jaws',1.55)}
      }
   }else if(h.mode==='wind'){
      if(h.t<=0){
        const f=17/max(1,dist(h,h.goal))
        h.mode='rush';h.t=1.18;h.vx=(h.goal.x-h.x)*f;h.vy=(h.goal.y-h.y)*f;h.vz=(h.goal.z-h.z)*f
        h.yaw=angle(h,h.goal);tag(g,'snap')
      }
   }else{
     if(h.mode==='cool'&&h.t<=0)h.mode='patrol'
     if(h.mode==='chase'&&(!seen||covered)){
       h.mode='search';h.t=4.8;h.goal=pos(h.goal)
       if(covered)tag(g,'dodge','Hidden behind rock',1.6)
     }
     if(seen&&h.mode!=='cool'){
       if(h.mode!=='chase'){
          h.mode='chase';h.reason=seen
          if(!h.quiet){g.stats.scare++;h.quiet=3.25;tag(g,'alert')}
       }
       h.goal=pos(g)
       if(d<12){
          h.mode='wind';h.t=g.relaxed?1.9:1.32
          h.goal=pos(g);h.yaw=angle(h,g);tag(g,'warn')
       }
     }
     if(h.mode==='search'&&h.t<=0)h.mode='patrol'
     let aim=h.goal,v=h.mode==='chase'?(g.relaxed?5.2:6.28+g.region*.257):4.61
     if(h.mode==='patrol'||h.mode==='cool'){
       let a=h.phase+g.time*(g.region===5?.42:.19)
       aim=away(h.den,a,15,6*sin(a*1.33))
       if(h.mode==='cool')v=6.4
     }
     if(h.mode!=='wind'){
       const f=clamp(dt*v/max(.1,dist(h,aim)))
       h.x=mix(h.x,aim.x,f);h.y=mix(h.y,aim.y,f);h.z=mix(h.z,aim.z,f);h.yaw+=turn(angle(h,aim)-h.yaw)*min(1,dt*4)
     }
   }
   for(const b of g.rocks){
     if(h.y>b.h+1||abs(h.x-b.x)>b.r+1.25)continue
     let dx=h.x-b.x,dz=h.z-b.z,r=hypot(dx,dz)
     if(r<b.r+1.25){
        const a=atan2(dx,dz)+h.side*dt*3.9/(b.r+1.25)
        h.x=b.x+sin(a)*(b.r+1.25);h.z=b.z+cos(a)*(b.r+1.25)
        if(h.mode==='rush'){h.mode='cool';h.t=6;tag(g,'dodge','The reef blocked the strike',2)}
     }
   }
   let alarm=h.mode==='wind'||h.mode==='rush'?1:h.mode==='chase'?.74:h.mode==='search'&&d<45?.34:d<33&&h.mode!=='cool'?.17:0
   if(alarm>g.alert||alarm===g.alert&&d<closest&&alarm>0){
     closest=d;g.alert=alarm;g.threat=h
     g.seen=alarm===1?'Dodge sideways!':h.mode==='chase'?h.reason:h.mode==='search'?'Following sound':covered?'In cover':'Patrol nearby'
   }
 }
}
export function update(g,c={},dt=step){
 if(g.result)return
 if(g.apparition>0)g.apparition-=dt
 g.noteTime=max(0,g.noteTime-dt);g.pingAge+=dt;g.reveal+=dt
 if(c.light){g.light=!g.light;tag(g,'switch')}
 let sonar=c.ping&&ping(g)
 if(!g.started)return
 if(!g.id&&g.reveal<4.6)return
 if(g.reveal<10&&g.id===0&&g.reveal-dt<4.6)tag(g,'tick','Follow the signal · '+target(g).name.split(' ·')[0],2)
 g.time+=dt;g.inv=max(0,g.inv-dt);g.bite=max(0,g.bite-dt);g.drop=max(0,g.drop-dt)
 let p=g.escort||target(g)
 if(p.k==='M'){
    let a=g.time*.37
    p.x=p.origin.x+sin(a)*8;p.z=p.origin.z+cos(a)*6;p.y=p.origin.y+sin(a*.7)*3
 }
 if(c.focus&&!g.focusLatch)g.align=1.61
 g.focusLatch=c.focus
 let d=dist(g,p),b=bearing(g,p),diff=turn(angle(g,b)-g.yaw)
 let thrust=c.go||0,steer=c.turn||0,lift=c.lift||0
 if(abs(steer)>.18)g.align=0
 let assisted=g.align>0||g.relaxed&&thrust>.25
 g.align=max(0,g.align-dt)
 if(!steer&&(assisted||thrust>.1&&abs(diff)<.36)&&d>3)steer=clamp(diff*2.7,-1,1)
 if(!lift&&(assisted||thrust>.1))lift=clamp((b.y-g.y)*.19,-.81,.81)
 g.yaw=turn(g.yaw+steer*(g.rig===3?1.62:1.96)*dt)
 g.bank=mix(g.bank,-steer*.51,dt*5.1)
 g.pitch=mix(g.pitch,.34*lift,dt*5.6)
 g.boostDelay=max(0,g.boostDelay-dt)
 g.boosting=!!c.boost&&g.boostDelay<=0&&g.boost>0
 if(g.boosting){g.boost-=dt*(g.rig===5&&!g.light?.24:.4);if(g.boost<=0){g.boost=0;g.boostDelay=3.4}}
 else if(!c.boost||g.boostDelay>0)g.boost=min(1,g.boost+dt*.165)
 let cap=(g.rig===5&&g.light?4.91:5.45)+(!g.light?.48:0)
 if(g.boosting||g.rush>0){cap+=g.rig===1?2.51:g.rig===2?6:4.05;thrust=thrust<0?-1:1}
 g.rush=max(0,g.rush-dt)
 let pulling=c.tether&&d<range(g,p.k)&&'PFMBQTX'.includes(p.k)
 if(pulling)thrust*=.15
 if(p.k==='W'&&g.hold&&c.tether&&thrust<0)thrust=-1.25
 g.speed=mix(g.speed,cap*thrust*(thrust<0?.76:1),dt*(thrust?2.4:3.42))
 g.vy=mix(g.vy,lift*5.1,dt*3.26)
 let fx=sin(g.yaw)*g.speed,fz=cos(g.yaw)*g.speed
 g.vent=null
 for(const v of g.vents){
    if(hypot(g.x-v.x,g.z-v.z)>v.rad)continue
    const t=sin(g.time*1.26+v.phase)
    g.vent=v
    if(v.type==='hot'){
       if(t>.18&&g.y<10){g.overheat+=dt*.5;g.vy+=dt*5}
    }else if(v.type==='spore'){
       if(g.light){fx*=.53;fz*=.53;g.overheat+=dt*.37}
    }else{
       fx+=cos(v.a)*t*5.68;fz-=sin(v.a)*t*5.68
    }
 }
 if(!g.vent||g.y>10||g.vent.type==='spore'&&!g.light)g.overheat=max(0,g.overheat-dt*.6)
 if(g.overheat>1){strike(g,g.vent?.type==='spore'?'Pollen flash':'Vent burn');g.overheat=0}
 g.dx=mix(g.dx,fx,dt*5.66);g.dz=mix(g.dz,fz,dt*5.66)
 g.x+=g.dx*dt;g.z+=g.dz*dt;g.y=clamp(g.y+g.vy*dt,-16,20)
 if(abs(g.x)>288||g.z< -95||g.z>572){
   g.x=clamp(g.x,-288,288);g.z=clamp(g.z,-95,572)
   if(!g.noteTime)tag(g,'tick','Open ocean · turn back')
 }
 for(const r of g.rocks){
    if(abs(g.x-r.x)>r.r+2||g.y>r.h+1.5)continue
    const a=hypot(g.x-r.x,g.z-r.z)
    if(a<r.r+1.46){const push=(r.r+1.46-a)/max(.01,a);g.x+=(g.x-r.x)*push;g.z+=(g.z-r.z)*push;g.speed*=.92}
 }
 for(const a of g.air)if(!a.used&&dist(g,a)<7)sip(g,a)
 hunters(g,dt,sonar)
 if(g.result)return
 g.oxygen-=dt*(1+(g.boosting?.26:0))
 if(g.oxygen<dist(home,g)/5.36+24&&!g.homeWarn){g.homeWarn=true;tag(g,'low','Low reserve · find green air',4)}
 if(g.oxygen<=0){g.result='air';g.cause='Air depleted';return}
 if(p===g.escort||p===target(g))interact(g,p,c,dt,sonar)
}
