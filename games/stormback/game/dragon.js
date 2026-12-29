import {PI,sin,cos,abs,max,min,clamp,mix,ease,floor,spine,height,spot,ramp,span,active} from './surf.js'
import {tau,add,sub,lerp,unit,cross,frame,circle,blend,white,ink,gold} from './gl.js'
import court from "./guardians.js"
const ivory=0xffebb7,rose=0xe82c40,night=0x160d37
import {vanes} from "./archipelago.js"
function scales(m,row,old,sz,ez,b,pulse=0,n=18,near=false){
 const a=m.skin,j=a.n/9,start=old.index??j
 const push=(ring,z)=>{
   ring.index=a.n/9
   for(let i=0;i<=n;i++){
     const p=ring[i%n],side=abs(i/n-.5)*2
     const c=side<.26?ivory:side<.38?gold:side<.68?b.armor:side<.86?b.scales:blend(b.armor,b.scales,.64+.21*cos(z*.7))
     a.v(p,pulse?blend(c,b.light,pulse*.86):c,2,p.n,i*24/n,z*.66)
   }
 }
 if(old.index==null)push(old,sz)
 push(row,ez)
 const end=row.index,d=a.indices
 for(let i=0;i<n;i++){
   if(near&&i>=n*.25&&i<n*.75)continue
   const x=start+i,y=end+i
   d[a.count++]=x;d[a.count++]=x+1;d[a.count++]=y+1;d[a.count++]=x;d[a.count++]=y+1;d[a.count++]=y
 }
}
function sail(m,p,q,r,b,a=1){
 const ridge=lerp(lerp(p,r,.5),q,.32);ridge[0]+=.84*a
 m.tri(p,ridge,q,b.armor,0,b.fin,b.tip)
 m.tri(ridge,r,q,b.fin,0,b.armor,b.tip)
 m.tri(p,r,ridge,b.armor,0,b.armor,b.fin)
 m.rod(r,q,.24,.035,b.tip,4,0,white)
 m.rod(p,q,.13,.012,b.fin,4,0,b.tip)
}
export function body(m,fx,g,cam,low){
 const {s,t,path}=g,{b,level}=path
 const n=low?20:28,step=low?2.65:2
 let prev,last
 const stop=min(s+192,path.end+13)
 for(let z=floor((s-23)/step)*step;z<stop;z+=step){
   const p=spine(z,t,level)
   const row=[],hump=ramp(z,path),nz=.09*cos(z*.12)
   const surface=f=>p.y+p.bank*f-1.78*f*f+hump*(1-.18*f*f)
   for(const [u,v] of circle(n)){
     const x=(9.64+.42*sin(z*.24+t*.62))*u, f=x/span, w=ease((v-.36)*3)
     const h=mix(p.y+(v-1)*8.2,surface(f),w)
     const gap=p.ground?.span||0
     const q=[p.x+x+gap*(p.ground?.kind===0?21:0),h-gap*(p.ground?.kind>=10?21:34),z]
     q.n=unit([u-p.bank*.14,v,nz])
     row.push(q)
   }
   if(prev)scales(m,row,prev,last*.39,z*.39,b,max(0,1-abs(g.pulse-z)/10),n,z<s+42&&(!path.story||z<path.end-8))
   const {span:bridge=0,kind} = p.ground||{}
   if(prev&&(bridge>0||prev.bridge>0)){
      const style=bridge?kind:prev.style
      const flying=[0,2,11].includes(style)
      const deck=(state,x,y=.025)=>[state.x+span*x,state.y+state.bank*x-1.78*x*x+state.hump*(1-.18*x*x)+y,state.z]
      const now={...p,hump,z}
      const c=[0x26657d,0x278c72,0x335280,0x622436,0x8bbdef,0x174e88,0x372862,0xac5d27,0x295181,0x9b4242,0x0e4c69,0x174776][style]
      const plank=blend(c,b.light,.044*(1+sin(z*4.45)))
      for(let j=0;j<6;j++){
        const x=(j-3)*.34,y=x+.34
        if(flying||style===10){
           if(j===0||j===5)continue
           if((floor(z/step)+j)%4===0)continue
           const a=deck(prev.center,x,-.35),u=deck(now,x,-.35)
           fx.rod(a,u,.037,.06,0x34c5ff,3,1)
        }else{
           const face=style===4||style===5?blend(plank,0xbaffff,.21+.15*cos(t*6+z*.24+x)):plank
           const tile=8+style
           const a=deck(prev.center,x),u=deck(prev.center,y),v=deck(now,y),w=deck(now,x)
           const l=(z-step)*.22,bz=z*.22
           const shade=blend(face,ink,.09+.065*(j%2))
           const normal=[0,1,0]
           m.v(a,shade,tile,normal,x,l);m.v(u,face,tile,normal,y,l);m.v(v,face,tile,normal,y,bz)
           m.v(a,shade,tile,normal,x,l);m.v(v,face,tile,normal,y,bz);m.v(w,shade,tile,normal,x,bz)
        }
      }
      for(const a of [-1,1]){
         const p0=deck(prev.center,a*.948,.08),p1=deck(now,a*.948,.08)
         if(!flying){
           m.rod(p0,p1,.187,.187,ink,4)
           m.quad(p0,p1,add(p1,[0,-1.96,0]),add(p0,[0,-1.96,0]),b.armor,0,b.armor,ink,ink)
           m.rod(add(p0,[0,-.53,0]),add(p1,[0,-.53,0]),.089,.089,gold,4,1)
         }
         m.rod(add(p0,[0,.16,0]),add(p1,[0,.16,0]),.058,.058,flying?b.light:gold,3,1)
         if(!flying&&floor(z/step)%5===0){
           const post=add(p1,[.41*a,1.45,0]);m.rod(p1,post,.185,.15,b.armor,5)
           m.rod(post,add(post,[0,.41,0]),.27,.18,b.tip,5,1)
           if(!low&&floor(z/step)%10===0){
              const hem=add(post,[a*(1.21+.32*sin(t*4+z)),1.02+sin(z+t*3)*.37,-3.14])
              m.tri(add(post,[0,.28,0]),add(post,[0,-.57,0]),hem,b.fin,0,b.armor,b.tip)
           }
           if(!low){
             const top=add(p1,[1.22*a,-1.61,0])
             m.rod(post,top,.113,.22,gold,5)
             m.rod(top,add(p1,[0,-2.41,0]),.225,.36,b.armor,5)
           }
         }
      }
   }
   row.bridge=bridge;row.style=kind;row.center={...p,hump,z}
   if(prev&&!bridge&&!prev.bridge)for(const a of [-1,1]){
     const tag=(k,x,h)=>[k.x+x*a,k.h+h,k.z]
     const start=prev.edge[a],end={x:p.x,h:surface(6.8/6.6*a),z}
     for(const [x,w,c,h] of [[6.67,.32,b.armor,.071],[6.57,.072,b.tip,.13]]){

       m.quad(tag(start,x-w,h),tag(start,x+w,h),tag(end,x+w,h),tag(end,x-w,h),c,h===.06?0:1)
     }
   }
   row.edge={}
   for(const a of [-1,1])row.edge[a]={x:p.x,h:surface(6.8/6.6*a),z}
   prev=row;last=z
 }
 vanes(m,g,stop,low)
}
function neck(m,start,dir,g,a,low,retract=0,salute=false){
 const {s,path,t}=g,b=path.b,n=low?12:18
 let prev,old,width
 const limit=min(path.end,s+186),last=spot(limit,0,t,path,-7)
 if(g.run&&!salute&&limit===path.end){const w=ease((s+170-path.end)/106);last[2]+=46*w;last[0]+=a*18*w;last[1]-=20*w}
 if(salute){last[0]+=24;last[2]+=44;last[1]-=21}
 const gap=spine(limit,t,path.level).ground
 if(gap){last[1]-=gap.span*(gap.kind>=10?21:34);last[0]+=gap.kind===0?gap.span*21:0}
 const pts=[]
 for(let j=0;j<=32;j++){
   const f=j/32,e=ease(f),h=sin(f*PI),r=1-f
   const tail=12*(1-(1-f)**8)*(1-retract)
   const arc=h*(1-retract)
   const curve=mix(1,0,e)
   pts.push([mix(start[0],last[0],e)-dir[0]*tail*curve+a*arc*(26+sin(t*.87+f*6)*5),
    mix(start[1],last[1],e)+arc*(31+11*sin(f*9+t*.79))+tail*.23*curve,
    mix(start[2],last[2],e)-dir[2]*tail*curve+arc*14])
 }
 if(salute){
   // Continue the existing rings through a low, backward bend. The far end
   // tucks inside the moving belly beyond the bell, below the riding surface.
   const join=spot(limit+5,0,t,path,-9.4)
   const tangent=add(last,unit(sub(last,pts[31])),17)
   const underside=add(join,[0,-11,19])
   for(let j=1;j<=16;j++){
     const f=j/16,u=1-f
     pts.push(last.map((p,i)=>p*u*u*u+3*tangent[i]*f*u*u+3*underside[i]*f*f*u+join[i]*f*f*f))
   }
 }
 for(let j=0;j<pts.length;j++){
   const p=pts[j],f=unit(sub(pts[min(pts.length-1,j+1)],pts[max(0,j-1)])),r=unit(cross([0,1,0],f)),u=cross(f,r)
   const w=j>32?mix(width,5.36,1/(49-j)):7.1+2*sin(j*.22+t*.72)*sin(j*.098)+j*.045
   const row=circle(n).map(([x,y])=>{
     const normal=add([x*r[0],x*r[1],x*r[2]],u,y)
     const d=add(p,normal,w);d.n=normal;return d
   })
   if(j){
     scales(m,row,prev,j*1.9-1.9,j*1.9,b,0,n)
     if(!salute||j<30){
       const tip=add(add(p,u,w+5+.9*cos(j)),f,5)
       sail(m,prev[0],tip,row[0],b)
     }
     if(j%4===0&&(!salute||j<29))for(const i of [-1,1]){
       const from=add(add(old,u,2),r,i*width*.8)
       sail(m,from,add(add(add(p,u,5),r,w*i*1.74),f,7),add(p,r,w*i*.85),b,i)
     }
   }
   prev=row;old=p;width=w
 }
}
function face(m,fx,cam,T,b,t,open,low,blink){
 const pose={muzzle:open*.5,mandible:open*.5}
 for(const a of [-1,1]){
   const side=a===1?'R':'L'
   pose['look'+side]=[ .18+.15*open,-a*.18,0,0,-.12*(1-blink),0,1,blink,1]
   pose['lid'+side]={phase:(1-blink)*.19,offset:[0,0,-a*.15*open,0,.17-.24*open,0]}
   pose['ruff'+side]=(t*.56+(a+1)*.08)%1
   const q=[],r=[]
   for(let i=0;i<=16;i++){
     const f=i/16
     const point=T(a*(6.39+f*15+sin(5*f+t)*f*2),.64+2.99*open+f*(6+sin(f*7-t*2+a)*3.6),13.68+sin(PI*f)*3-25*f*f)
     const clearance=point[2]-cam.eye[2]
     point[1]+=ease((14-clearance)/12)*14
     q.push(point)
     r.push(.32-.29*f)
   }
   m.chain(q,r,ivory,5,1)
   if(!low)m.chain(q.map(p=>add(p,[0,-.39,0])),r.map(w=>w*.43),gold,4,1)
 }
 m.models.push({model:court.tide,frame:T,pose,low},{model:court['crest'+(b.crest??b.wind)],frame:T,low})
 fx.glow(cam,T(0,6.1,6.5),2.6,2.7,b.light)
 if(open>.3)fx.glow(cam,T(0,-1.8,5.1),4.8,1.9,0xc21924)
}
export function serpent(m,fx,g,cam,low,title=false){
 const {path,t,s}=g
 let k=active(g)
 const roving=g.run&&!k&&path.end-s>126
 if(roving)k={side:path.gates.at(-1)?.side||1,bite:path.end+95}
 const old=path.gates[g.index-1]
 const finalStrike=!!(g.run&&old&&!active(g)&&path.end-s<155&&s>=old.bite)
 if(old&&s-old.bite<100&&!finalStrike)k=old
 if(finalStrike)k=null
 const finale=!k
 let d=k?k.bite-s:200,a=k?.side||1
 if(title)a=1
 let approach=ease((117-d)/95),leave=ease(-d/33)
 const grind=!!g.grind||!!(g.fangEnd&&s-g.fangEnd<40)
 const strike=ease((26-d)/24)*(1-leave)
 const duel=g.run?.act
 const trial=duel&&path.steps[g.run.i]
 const charge=trial?ease((s-trial.start)/90)*ease((trial.until-s)/100):0
 const response=duel?clamp(1-(g.time-duel.last)*1.28)*duel.quality:0
 const open=charge>.06?charge*(.37+.31*sin(t*4)+.29*response):title?.19+.12*sin(t*1.2):ease((108-d)/62)*(1-ease((5-d)/6))
 const at=title?0:approach
 const orbit=g.run?(1-at)*(1-leave)*(1-charge)*(.51+.49*sin(t*.86)):0
 const dist=title?cam.faceDist:mix(56+sin(t*.87)*11+orbit*41-charge*(19-response*21),d,at)
 const z=s+dist
 const skin=spine(z,t,path.level)
 let factor=title?1.22:1
 const margin=g.run?(grind?3.74:2.42*ease((-g.x*a-.01)/.3)):0
 const snout=title?cam.faceOffset:mix(10+cos(t)*6+orbit*25,4.02,at)+leave*44+strike*((grind?2.34:-3.01)+margin)
 let yaw=-a*(title?2.38:mix(2.37,1.68,at)),pitch=title?-.16:mix(-.19,-.18,at)
 let center=[skin.x+a*snout,skin.y+(title?cam.faceY:mix(12+sin(t*1.64)*3+orbit*6,5.8,at)+leave*14-strike*(grind?0:2.64)),z]
 if(title){
   const portrait=clamp((1.4-cam.aspect)/.8)
   const distance=cam.faceDist,half=distance/cam.fy
   center=add(add(add(cam.eye,cam.f,distance),cam.r,(.46-.24*portrait)*half*cam.aspect),cam.u,(.15-.035*portrait)*half+sin(t*1.41)*.78)
   factor=1.12;pitch=-.23;yaw=-2.21-.12*portrait
 }
 if(charge){
    const rush=trial.kind===3?1:0
    center[0]=mix(center[0],skin.x+a*(12+9*sin(PI*(s-trial.at)/trial.length)-rush*4),charge)
    center[1]+=charge*(6*sin(t*2+path.zone)+6+12*response)
    yaw=mix(yaw,a*(-2.56+.34*sin(t*2.41)),charge)
    pitch-=charge*.09;factor+=charge*(trial.boss?.34:.06)
 }
 if(g.result==='bite')center[1]+=ease((g.outro||0)/.46)*1.85
 let origin=add(center,[sin(yaw),sin(pitch),cos(yaw)],-12*factor)
 let retract=0
 if(!title&&finale&&path.story){
   const f=ease((path.end-s)/121),salute=ease(((g.outro||0)-.14)/1.61)
   const rest=spot(s,0,t,path,0)
   const p=add(rest,[36-9*salute,13+sin((t+(g.outro||0))*2)-5.1*salute,29-21*salute])
   const target=lerp(p,origin,f)
   let goal=target,turn=mix(-1.83,yaw,f)
   let scale=.92,tilt=-.22-.14*salute
   if(finalStrike){
      // Match the closing jaw, pull up outside the rider's line, then
      // bank across to the bell. Moving sideways first can clip the board.
      const distance=s-old.bite,fanged=g.fangEnd===old.bite
      const slip=ease((distance-9)/min(46,max(9,path.end-old.bite-9)))
      const b=spine(old.bite,t,path.level),side=old.side
      const rise=ease(distance/18)
      const exiting=[b.x+side*((fanged?22.03:15.36)+rise*8),b.y+(fanged?7.95:5.31)+rise*16,old.bite+1.31+distance*.68]
      goal=lerp(exiting,target,slip);goal[1]+=sin(PI*slip)*12
      turn=mix(-side*1.68,turn,slip)
      scale=mix(1,scale,slip);tilt=mix(-.18,tilt,slip)
   }
   const F=frame(goal,turn,tilt,0,scale)
   neck(m,F(0,0,-4),[sin(turn),0,cos(turn)],g,finalStrike&&old.side===-1?mix(-1,1,ease((s-old.bite)/43)):1,low,.17*salute,true)
   face(m,fx,cam,F,path.b,t+(g.outro||0),.069+.049*sin(t*1.98),low,1-.85*salute)
   return
 }
 if(!title&&finale){
   face(m,fx,cam,frame(spot(path.end+13,0,t,path,-17.2),0,-.14,0,1.21),path.b,t,.18,low,1)
   return
 }
 if(!title&&leave>0){
   // Sweep continuously overhead to the next attack. On the last strike the
   // neck folds back under the crown, shrinking the loop outside the race line.
   const f=ease((-d-13)/87),next=path.gates[k.i+1]
   const z1=s+56+sin(t*.87)*11,n=spine(z1,t,path.level),side=next?.side||0
   const yaw1=-side*2.37
   const goal=next?[n.x+side*(10+cos(t)*6)-sin(yaw1)*12,n.y+12+sin(t*1.64)*3+1.91,z1-cos(yaw1)*12]:spot(path.end+13,0,t,path,-17.2)
   origin=lerp(origin,goal,f)
   origin[1]+=sin(f*PI)*(next?71:34)+12*leave*(1-f)
   if(!next){
     retract=f;factor=mix(1,1.21,f)
     origin[0]+=a*54*sin(f*PI)
     origin[1]-=27*sin(f*PI)*ease((f-.45)/.4)
   }
   yaw=mix(yaw,yaw1,f);pitch=mix(pitch,next?-.16:-.14,f)
   a=mix(a,side,f)
 }
 const T=frame(origin,yaw,pitch,a*.07*sin(t*1.5)*(1-at),factor)
 if(g.grind&&(!g.run||g.path.steps[g.run.i]?.c!=='r')){
   const angle=open*.57
   const root=T(-a*2.2,-2.3-10.8*sin(angle),1+10.8*cos(angle))
   const end=spot(g.grind,a*.36,t,path,3.25)
   // The gold line is the upper cutting edge of the curved lower tusk.
   m.chain([root,add(lerp(root,end,.28),[0,-.36,0]),add(lerp(root,end,.75),[0,-.21,0]),end,add(end,[0,.1,-2])],
     [.79,.71,.52,.41,.07],[gold,ivory,white,gold,ivory],9)
 }
 if(retract<.98)neck(m,T(0,0,-4.6),[sin(yaw),0,cos(yaw)],g,a,low,retract)
 face(m,fx,cam,T,path.b,t,open,low,1-.92*max(0,1-abs(t%4.8-4.6)*12)*(1-at))
}
