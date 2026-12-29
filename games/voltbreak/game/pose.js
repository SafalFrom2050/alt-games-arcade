import {hero,PI,sin,cos,abs,mix,V,clamp,link,point,sub,unit,cross,add,mul,tf,tint} from './engine.js'
const sunStrand=tint(0xffc32f),aqua=tint(0x38fff9),lime=tint(0xe3ff37),hot=tint(0xff5735),ink=tint(0x100e35)
export function sample(a,t){
  let i=(t%1+1)%1*12,j=i|0
  return V(a[j],a[j+1],i-j)
}
export function kite(g,p,time,opt={}){
 const {x,y,z,steer=0,vx=0,vy=0,ground,rope,wall=0,glide,roll=0,landing=0}=p
 const {idle=false,turn=0,ghost=false,still=false}=opt
 const step=p.stride??time*2.02, stride=step%1, swing=rope?1:0
 const flying=!ground&&!wall&&!idle
 const w=clamp(p.wing??(glide?1:0))
 const b=idle?.012*sin(time*2.8):flying?0:.046*cos(4*PI*stride)
 const lean=clamp(-steer*.21-vx*.013,-.38,.38)
 const skid=clamp((p.skim||0)*1.94),reach=p.reach||0
 const root=tf([x,y+.993+b-.154*landing-.275*skid,z],[0,turn+clamp(vx*.032,-.42,.42),lean*.52+(p.wallCam??wall)*.42+roll-skid*.41])
 const m={}
 const arc=clamp(vy/11,-1,1)
 const r=(key,rot,base)=>{
   const a=hero[key],parent=base||m[a.parent]||root
   const q=m[key]=link(parent,tf(key==='hips'?[0,0,0]:a.p,rot||[0,0,0]))
   if(ghost)g.draw(key,q,[.21,.84,.96],2)
   else g.draw(key,q)
   return q
 }
 r('hips',[0,0,0])
 const pose=(k,s,rest,air,wing,onWall,land)=>{
   const run=sample(hero[k+s].clip,stride)
   const airPose=V(air,wing,w),u=p.hopBlend??(flying?1:0)
   let q=idle?rest:flying?V(V(run,airPose,u),land,(p.prepare||0)*.8):wall?V(run,onWall,.58):V(V(run,land,landing),airPose,u*.22)
   if(skid&&['thigh','shin','kick'].includes(k))q=V(q,[{thigh:-1.36,shin:2.36,kick:-.88}[k],0,s==='L'?-.15:.15],skid)
   if(flying&&reach&&k==='thigh')q=V(q,[s==='L'?-1.24:-.21,0,s==='L'?-.22:.25],reach)
   return q
 }
 const body=pose('coat','',[.074,-.18,.018],[.35-arc*.23,rope?.19:steer*.36,lean*.6],[1.05+clamp(-vy*.035,-.14,.25),0,lean],[.33,wall*.31,wall*.18],[1.19,.4,-.14])
 r('coat',body)
 r('dome',[-body[0]*.79+(idle?.21+.036*sin(time*1.87):.06),idle?.202+.265*sin(time*1.23):-.69*body[1]+steer*.26,-body[2]*.7-.102*steer+.033*sin(time*2.45)])
 if(idle&&!ghost){
   const blink=still?0:clamp(1-abs((time+1.26)%3.13-.689)*13)
   g.draw('signals',link(m.dome,tf([0,.035,0],[0,0,.084*sin(time*2)],[1,1-.895*blink,1])))
 }
 for(let i of [-1,1]){
   const s=i<0?'L':'R',grab=(!!rope||reach>0)&&i===1
   r('thigh'+s,pose('thigh',s,[i*.19-.11,0,i*.2],[i>0?.32+.27*sin(time*4):-.95-arc*.28,0,i*.21],[.84+i*.15,0,.18*i],[.12+i*wall*.56,0,.15*i],[-1.02+i*.33,0,i*.25]))
   r('shin'+s,pose('shin',s,[i<0?.32:.03,0,0],[i<0?1.17:1.02+arc*.38,0,0],[.29+i*.18,0,0],[.91,0,0],[1.48,0,0]))
   r('kick'+s,pose('kick',s,[0,i*.25,0],[.28,0,0],[.51,0,0],[.31,0,0],[-.5,0,0]))
   r('bicep'+s,pose('bicep',s,[i*.23-.04,0,i*.23],[.55-arc*.6+sin(time*4)*.15,0,i*(1.12-.29*arc)+.22*sin(time*3)],[.21,.35*i,i*1.32],[.13,0,i===wall?i*1.31:i*.77],[i>0?-.2:.71,0,i*.3]))
   r('bracer'+s,pose('bracer',s,[-.36,0,0],[-.47-.23*i,0,i*.37],[-.23,0,.1*i],[-.31,0,i*.24],[-.54,0,0]))
   if(w>.025&&!ghost){
     const q=link(m.coat,tf(hero['ray'+s].p,[(w-1)*1.22,i*(1-w)*1.42,i*(.17+.063*sin(time*5+i)-.54*(1-w))],[.17+.83*w,w,w]))
     g.draw('ray'+s,q)
     const tip=point(q,[2.16*i,.1,-.8])
     g.halo(tip,.19,aqua,.9)
     g.line(tip,add(tip,[-vx*.2,-vy*.19,-4.8]),.049,aqua,.86,0)
   }
   if(!ghost&&(wall===i||i===1&&skid>.06)&&!grab){
     const a=m['bicep'+s][3]
     const dest=wall?[x+i*.41,a[1]-.31,z+.31]:[x+.49,y+.03,z+.63]
     const d=unit(sub(dest,a)),weight=wall?1:skid
     const bend=unit(V(mul(m['bicep'+s][1],-1),unit(add(d,[0,.12,-.37])),weight))
     const elbow=add(a,bend,.308)
     const dir=unit(V(mul(m['bracer'+s][1],-1),unit(sub(dest,elbow)),weight))
     for(const [key,pt,v] of [['bicep'+s,a,bend],['bracer'+s,elbow,dir]]){
        const u=unit(cross(v,[0,0,-1]))
        g.batches[key].size--
        m[key]=[u,mul(v,-1),cross(v,u),pt]
        g.draw(key,m[key])
     }
     if(skid>.65)g.halo(dest,.29,lime,.92)
   }
   if(grab){
     // Overwrite the two arm instances with a shoulder-to-anchor reach.
     const a=m.bicepR[3],v=unit(add(mul(unit(sub(rope||p.reel,a)),.58),[.45,.46,0]))
     const elbow=unit(V(mul(m.bicepR[1],-1),unit(add(v,[.24,-.08,-.17])),reach))
     const wrist=add(a,elbow,.31)
     for(const [k,origin,d] of [['bicepR',a,elbow],['bracerR',wrist,unit(V(mul(m.bracerR[1],-1),v,reach))]]){
       g.batches[k].size--
       const right=unit(cross(d,[0,0,-1]))
       m[k]=[right,mul(d,-1),cross(d,right),origin]
       g.draw(k,m[k])
     }
     const hand=point(m.bracerR,[.064,-.34,0])
     if(!rope)continue
     g.line(hand,rope,.066,ink)
     g.line(add(hand,[0,0,-.035]),add(rope,[0,0,-.035]),.036,lime)
     g.halo(hand,.16,lime,.83)
   }
 }
 if(!ghost){
  for(let s of [-1,1]){
    let prev=point(m.coat,[.118*s,.488,-.154])
    for(let j=1;j<=9;j++){
      const f=j*.11111,d=(s===1?.61:.9)*f
      const q=add(prev,[(idle?-.051:s*.021-vx*.003)+.022*sin(time*8-j*.82),.011+.022*sin(j*.9-time*9+s)-.01*vy*f,(idle?1:-1)*(s===1?.069:.097)])
      const width=(1-f*.69)*.055
      const l=[width,.008,0]
      g.patch(add(prev,l),sub(prev,l),sub(q,l),add(q,l),s<0?sunStrand:lime,.99)
      prev=q
    }
  }
  if(ground||idle)g.halo([x,y+.052,z],.76,ink,.89,1.23,true)
 }
 return m
}
