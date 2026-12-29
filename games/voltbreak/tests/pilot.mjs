import {clamp,rx,ry,gateX,usesWing} from '../game/ride.js'
export function pilot(p,opt={}){
 const c=p.course,a=c.turns[p.index]
 const deck=c.roofs[p.index],base=rx(deck,p.time)
 let target=base,wing=false,hook=false,jump=false,trick=false,y=opt.fast||(c.job.goal.key==='race'&&c.sector===3?.32:0)
 if(a){
    const d=a.z-p.z,rest=a.b.start-p.z
    const k=a.k
    const speed=Math.max(11,p.speed)
    const dest=rx(a.b,p.time+Math.max(0,Math.min(1,rest/speed)))
    if(d<14)target=base+clamp((dest-base)*.43,-deck.w*.32,deck.w*.32)
    if(d<2||!p.ground&&d<9)target=dest
    if(a.anchor&&!p.ground&&p.z<a.az)target=a.ax
    if((k==='i'||k==='q')&&d<10&&p.z<a.z+a.gap*.54+3)target=gateX(a,p.time+.21)
    if(a.wall&&d<15&&d> -22)target=a.wx-a.wall*.47
    if(p.wall)target=a.wx
    if(p.ground&&d>1.8)target=clamp(target,base-deck.w*.36,base+deck.w*.36)
    if('bemo'.includes(k)&&p.ground&&d<19+speed*.36&&d>16)jump=true
    if(a.anchor){
      if(p.armed&&d<3.4&&d> -4)hook=true
      if(p.rope&&p.z<a.az+3.16)hook=true
      if(!hook&&!p.ground&&!p.armed&&rest>speed*.33&&p.vy<2)wing=true
    }else{
      const lead=a.wall?3.1:k==='h'?1.08:k==='l'?3.7:usesWing(k)?2:1.34
      if(d<lead&&(p.ground||p.coyote>0)&&d> -1.3)jump=true
      if(a.wall&&p.wall&&rest<8)jump=true
      if(usesWing(k)&&d<0&&rest>speed*.23&&k!=='l'&&!p.ground){
        wing=true
        if(k==='d'&&d< -(p.gear===3?6.9:7.6)&&d> -12.4)wing=false
      }
      if(k==='l'&&rest>3&&!p.ground&&p.vy< -1)wing=true
      if(!a.wall&&!usesWing(k)&&!p.ground&&d<0&&rest>0&&p.vy< -3.6&&p.y-ry(a.b,p.time)<rest*.37)wing=true
    }
    if(!p.ground&&p.air>.29&&!p.tricked&&!p.rope&&!p.wall&&opt.tricks&&d<0)trick=true
 }else if(!c.sector)target=base+(opt.branch?3.4:-3.4)
 return {x:clamp((target-p.x-p.vx*.08)*.45,-1,1),y,wing,hook,jump,trick}
}
