import {sin,cos,TAU,abs,min,max,clamp,ease,lerp,shade,blend,frame,add} from './mesh.js'

// Hide, ridge, knuckle, wing root, translucent edge, teeth, flame.
export const dye=[
 [0x9b2625,0xf34824,0xff933c,0xff7821,0xffed61,0xffdf98,0xffb125],
 [0x0b6079,0x1cb7ad,0x7dfac1,0x25d3d6,0xd5ff9e,0xffedbd,0x3affef],
 [0x3c438a,0x779aff,0xd5faff,0xa799ff,0xfdedff,0xc7ffff,0x94ecff],
 [0x361747,0x9d3dcd,0xff96ee,0xa83efe,0xff92a5,0xffc875,0xee71ff],
 [0x72451b,0xfba12c,0xffe4bc,0xf97530,0xffeeaa,0xffffea,0xffffba]
]
const section=[
 // axial distance, lift, half-width, half-height
 [-1.55,-.06,.17,.16],[-1.12,0,.29,.29],[-.7,.045,.39,.385],[-.16,.055,.44,.46],
 [.25,.06,.45,.44],[.6,.07,.39,.39],[.99,.14,.29,.31],[1.32,.235,.235,.265],
 [1.63,.34,.22,.24],[1.85,.4,.33,.33],[2.15,.43,.36,.34],[2.36,.39,.31,.27],
 [2.59,.36,.23,.18],[2.79,.37,.19,.135],[2.84,.39,.105,.082]
]
export function pose(g){
 const clear=min(g.clearance,g.headroom)
 const low=ease((clear-1.1)/5.3)
 const pitch=g.pitch+(.029+.057*g.brake+.042*g.pull)*(1-g.glide*.76)-g.wingFold*.027
 const sweep=(g.orbit?g.bank:g.bank*(.38+.62*low))+g.roll
 const floor=g.y-g.clearance+.046,roof=g.y+g.headroom-.12
 const heave=sin(g.phase-.38)*g.stroke*.093+g.brake*.107
 const o=[g.x,g.y+heave,g.z]
 return {o,yaw:g.yaw+g.slip*.26,pitch,bank:sweep,floor,roof}
}
function drape(p,floor,roof){
 if(p[1]<floor+.62){
   const d=p[1]-floor
   p[1]=floor+.62*Math.exp((d-.62)/.62)
 }
 if(p[1]>roof-.38){
   const d=roof-p[1]
   p[1]=roof-.38*Math.exp((d-.38)/.38)
 }
 return p
}
function tipside(side,phase,power,tuck,load,twist,brake,skim){
 const fold=sin(phase),span=5.77/5.69
 const x=5.77*(1-.12*power*fold*fold-.23*tuck-.063*power)
 const curl=span*span*(.76*load+.64*brake+.47*side*twist-skim*(.54+.22*side*twist))
 const wave=span*power*sin(phase-.73)*2.38+.063*span*sin(phase*1.7-span*3)
 const z=-1.32+span*(.235*power*fold-1.4*tuck-.23*side*twist)
 return [x*side,-.72+wave+curl,z]
}
const lowPass=g=>g.clearance>=g.y-.01?ease((3.6-g.y)/1.98):0
// Store exactly the same joint used by the wing mesh, so both ribbons
// react to a roll, a fold, and contact with water.
export function wingMarks(g){
 const {o,yaw,pitch,bank,floor,roof}=pose(g),P=frame(o,yaw,pitch,bank)
 return [-1,1].map(side=>drape(P(...tipside(side,g.phase,g.stroke,g.wingFold,g.wingLoad,g.wingFlex,g.brake,lowPass(g))),floor,roof))
}
export function playerDragon(m,g){
 const {o,yaw,pitch,bank,floor,roof}=pose(g)
 return dragon(m,o,yaw,pitch,bank,1,g.book.kind,g.phase,g.stroke,g.tailYaw,false,{
   fire:g.flame,time:g.time,crest:g.book.crest,tuck:g.wingFold,load:g.wingLoad,twist:g.wingFlex,tail:g.tailPitch,brake:g.brake,floor,roof,skim:lowPass(g)
 })
}
function expression(m,S,rig,base,red,fire,gold,ivory){
 // A moving lid covers a dark socket, golden iris, slit pupil and
 // reflected highlight. Keep them in head space during a barrel roll.
 const open=1-.94*ease((cos((rig.time||0)*1.37-2.29)-.984)/.015)
 const jaw=rig.fire||0
 const ink=0x271831
 const shape=(x,y,z,w,h,d,c,k=12)=>m.oval(null,w,h,d,c,7,4,k,(a,b,u)=>S(x+a,y+b,z+u))
 shape(.298,.481,2.314,.112,.139*open,.139,ink)
 if(open>.17){
   shape(.323,.478,2.359,.103,.113*open,.112,gold,8)
   shape(.371,.481,2.421,.058,.097*open,.061,0x1b1832)
   if(open>.59)shape(.391,.527,2.464,.026,.03,.029,0xffffec,8)
 }
 const brow=S(.197,.567,2.516),tip=S(.418,.73,2.115)
 m.tube(brow,S(.368,.611,2.342),.027,.065,base,6,12)
 m.tube(S(.368,.611,2.342),tip,.069,0,fire,6,12)
 m.tri(tip,S(.309,.574,2.177),S(.358,.639,2.35),red,12,base,fire)
 // Overlapping cheek scales trace the sweep into the neck.
 for(let i=0;i<3;i++){
   const a=S(.384,.441-i*.062,2.23),b=S(.54-i*.045,.555-i*.11,1.96)
   m.tri(a,S(.334,.419-i*.06,2.052),b,red,12,base,fire)
   m.tri(a,b,S(.339,.376-i*.06,2.19),ivory,12,red,base)
 }
 shape(.113,.414,2.728,.131,.125,.155,red)
 shape(.143,.469,2.839,.053,.034,.047,ink)
 m.tube(S(.078,.47,2.828),S(.209,.52,2.748),.014,.032,fire,5,12)
 shape(.084,.24-jaw*.053,2.681,.143,.054+jaw*.056,.193,ink)
 shape(.085,.195-jaw*.147,2.636,.159,.072,.232,blend(ivory,base,.36))
 m.tube(S(.244,.294,2.57),S(.267,.171,2.639),.039,0,ivory,5,12)
 m.tube(S(.155,.284,2.834),S(.16,.206,2.854),.023,0,ivory,5,12)
}

export function dragon(m,o,yaw,pitch,bank,size,kind,phase,power,turn=0,small=false,rig={}){
 const {tuck=0,load=0,twist=0,tail:whip=0,brake=0,skim=0,floor=-1000,roof=1000}=rig
 const [base,red,fire,amber,gold,ivory]=dye[kind],transform=frame(o,yaw,pitch,bank,size)
 // Flex the outer wing away from the water or a roof on a low pass.
 const P=(x,y,z)=>drape(transform(x,y,z),floor,roof)
 const tips=[]
 const dark=shade(base,.57),n=small?7:14
 const fold=sin(phase),stroke=power*fold,stretch=1-.12*power*fold*fold-.23*tuck
 const flick=sin(phase*.48),tail=q=>(-.38*flick+.71*turn)*q*q+.145*sin(q*5-phase*.61)*q
 const spine=section.slice()
 for(let i=1;i<=9;i++){
   const q=i/9
   spine.unshift([-1.55-2.27*q,-.06-.215*q+.115*sin(q*3.1-phase*.6)*q+whip*.54*q*q,.17-.129*q,.16-.124*q,tail(q)])
 }
 let last
 for(let i=0;i<spine.length;i++){
   const [z,y,w,h,x=0]=spine[i],row=[]
   for(let j=0;j<n;j++){
     const a=j*TAU/n
     row.push(P(x+sin(a)*w,y+cos(a)*h,z+abs(sin(a))*.038))
   }
   if(last){
     for(let j=0;j<n;j++){
       const l=(j+1)%n,u=(j+.5)*TAU/n,f=cos(u),s=sin(u)
       const c=f<-.52?blend(base,ivory,.57):blend(base,red,clamp(.29+f*.47+s*.41))
       const a=shade(c,(.92+.14*f)*(i%2?.98:1.06))
       m.quad(last[j],last[l],row[l],row[j],a,12,a,shade(a,1.09),shade(a,1.03))
     }
   }
   if(!small&&i>=3&&i<21){
     const r=min(.111,w*.49),l=i>15?.253:i<9?.082:.172
     const root=P(x,y+h*.91,z),tip=P(x,y+h+l,z-.25)
     // Hooked scutes have a darker socket and a gilded leading edge.
     m.tube(root,tip,r,.006,fire,6,12)
     const back=P(x,y+h+.021,z-min(.3,w))
     const peak=P(x,y+h+l*.89,z-.21)
     for(const s of [-1,1]){
       const edge=P(x+s*r,y+h+.007,z-.084)
       m.tri(edge,back,peak,base,12,shade(red,.92),fire)
       m.tri(edge,root,peak,red,12,fire,ivory)
     }
     if(i>8)for(let s of [-1,1]){
       const p=P(x+s*w*.18,y+h*1.02,z+.08),q=P(x+s*w*.91,y+h*.53,z-.03)
       const r=P(x+s*w*.69,y+h*.77,z-.26),v=P(x+s*w*.59,y+h*.875,z-.05)
       const next=P(x+s*w*.82,y+h*.62,z-.206)
       m.tri(p,q,v,red,12,base,fire);m.tri(v,r,q,red,12,base,base);m.tri(p,v,r,shade(red,1.21),12,red,base)
       m.tri(p,r,next,base,12,fire,base)
       m.tri(p,lerp(p,v,.35),r,fire,12,red,shade(fire,.85))
     }
   }
   last=row
 }
 for(let side of [-1,1]){
   const S=(x,y,z)=>P(x*side,y,z)
   // The two vanes are separate, tapered blades following the last joint.
   let prev
   for(let i=0;i<=7;i++){
     let u=i/7,w=.105*sin(Math.PI*u),x=tail(1)+side*(.23*u+.033*sin(u*4))+u*(-.237*flick+.33*turn)
     const y=spine[0][1]+.07*sin(u*4)-.077*u+whip*.28*u,z=-3.77-u*.81
     const row=[P(x-w,y,z),P(x,y+.055,z),P(x+w,y,z)]
     if(prev){
       m.quad(prev[0],prev[1],row[1],row[0],red,12,fire,fire,red)
       m.quad(prev[1],prev[2],row[2],row[1],red,12,base,red,fire)
     }
     prev=row
   }
   // Back-swept cheek fins and curled horns.
   const horn=[[.19,.61,2.1],[.31,.8,1.97],[.47,.876,1.86],[.63,.83,1.77],[.76,.818,1.71],[.846,.88,1.67],[.812,1.026,1.725]]
   for(let i=1;i<horn.length;i++){
     m.tube(S(...horn[i-1]),S(...horn[i]),(7-i)*.03*size,(6-i)*.03*size,i===1?fire:shade(ivory,i%2?.96:1.1),small?4:8,12)
   }
   m.tube(S(.25,.55,2.07),S(.58,.56,1.63),.145*size,0,red,5,12)
   m.tube(S(.21,.4,2.08),S(.53,.29,1.59),.127*size,0,fire,5,12)
   if(small)m.oval(S(.314,.475,2.31),.065*size,.078*size,.071*size,gold,6,3,8)
   if(!small){
     expression(m,S,rig,base,red,fire,gold,ivory)
     const kick=sin(phase-.7)*.06+.19*tuck-.27*brake
     m.tube(S(.24,.57,1.95),S(.49,.82,1.43),.104,0,base,6,12)
     m.tube(S(.24,.54,1.86),S(.45,.69,1.33),.092,0,red,5,12)
     m.tube(S(.29,.46,1.94),S(.62,.48,1.31),.094,0,shade(red,1.09),5,12)
     const hip=S(.327,-.12,-.69),knee=S(.465,-.305,-.94),ankle=S(.424,-.35+kick,-1.23),heel=S(.476,-.51+kick,-1.46)
     m.oval(hip,.214*size,.254*size,.239*size,red,8,5,12)
     m.tube(hip,knee,.195,.149,red,8,12)
     m.tube(knee,ankle,.16,.12,base,8,12)
     m.oval(knee,.163,.16,.17,shade(red,.81),7,4,12)
     m.tube(S(.56,-.24,-.89),S(.58,-.23,-1.25),.067,0,fire,5,12)
     m.tube(ankle,heel,.115,.145,base,8,12)
     m.oval(heel,.15*size,.131*size,.145*size,dark,7,4,12)
     for(let i=-1;i<2;i++)m.tube(S(.473+.094*i,-.54+kick,-1.52),S(.483+.119*i,-.64+kick,-1.69+abs(i)*.04),.056,0,ivory,6,12)
     const paw=S(.37,-.47-.08*brake,.271+.19*brake)
     const fore=S(.408,-.366,.193)
     m.tube(S(.24,-.113,.719),fore,.164,.122,red,7,12)
     m.tube(fore,paw,.121,.089,base,6,12)
     for(let i=-1;i<=1;i++){
       const joint=S(.371+i*.061,-.53-.08*brake,.18+.21*brake)
       m.tube(paw,joint,.058,.04,dark,5,12)
       m.tube(joint,S(.372+i*.072,-.554-.11*brake,.074+.23*brake),.04,0,ivory,5,12)
     }
   }
   // A flexible leading bone and five independently lagging fingers. Surface
   // curvature is evaluated between bones, including the scalloped free edge.
   const wrist=[2.21*stretch,.53+stroke*1.12+.22*load+.16*side*twist,.49+power*cos(phase)*.28-.52*tuck+.28*brake]
   const elbow=[1.15,.089+power*sin(phase+.27)*.51+.093*load,.226-.3*tuck]
   const hand=[[.21,.07,-1.24],[1.23,-.13,-1.65],[2.57,-.243,-2.11],[4.02,-.31,-1.93],[5.77,-.72,-1.32]]
   const fan=(i,u,v)=>{
     if(i===3&&u===1&&v===1)return P(...tipside(side,phase,power,tuck,load,twist,brake,skim))
     const first=i===0,root=first?[.22,.12,.42]:i===1?elbow:wrist
     const lead=lerp(root,first?elbow:wrist,u),end=lerp(hand[i],hand[i+1],u)
     const bow=4*u*(1-u),span=end[0]/5.69
     const curl=span*span*(.76*load+.64*brake+.47*side*twist)
     const wave=span*power*sin(phase-.73)*2.38+.063*span*sin(phase*1.7-span*3)
     const edge=[end[0]*(stretch-.063*power),end[1]+.119*bow+wave+curl,end[2]+bow*(.29+i*.074)+span*(.235*stroke-1.4*tuck-.23*side*twist)]
     const p=lerp(lead,edge,v)
     p[1]+=(.089*bow+.21*span+.06+brake*.16+load*.085)*sin(v*Math.PI)
     if(i===3)p[2]+=.16*sin(v*Math.PI)*u
     p[1]-=skim*(.54+.22*side*twist)*v*span*span
     return S(...p)
   }
   tips.push(fan(3,1,1))
   const R=small?3:10,C=small?2:8,skin=rig.crest?20:3
   for(let i=0;i<4;i++){
     let last,colors
     for(let r=0;r<=R;r++){
       const v=r/R,row=[],inks=[]
       for(let j=0;j<=C;j++){
         const u=j/C
         row.push(fan(i,u,v))
         let a=blend(amber,gold,clamp(.86*v+.19*sin(Math.PI*u)-.16*(i===0)+.074*cos(v*7)))
         a=blend(a,base,clamp(.7*(1-v)**3+.49*abs(2*u-1)**4))
         inks.push(shade(a,.95+.054*sin(u*5+v*3)+.055*(j%2)+.052*side))
       }
       if(last){
         for(let j=0;j<C;j++){
           const a=j/C,b=(j+1)/C,k=(r-1)/R
           m.v(last[j],colors[j],skin,a,k);m.v(last[j+1],colors[j+1],skin,b,k);m.v(row[j+1],inks[j+1],skin,b,v)
           m.v(last[j],colors[j],skin,a,k);m.v(row[j+1],inks[j+1],skin,b,v);m.v(row[j],inks[j],skin,a,v)
         }
         const r0=(1-v+.11)
         const rib=(j,w)=>{
           const w0=w*r0+.009*size,w1=w*(1-v)+.009*size
           m.tube(last[j],row[j],w0,w1,red,small?3:7,12)
           if(!small){
             const n=[.24*side,.91,-.13],a=add(last[j],n,w0),b=add(row[j],n,w1)
             m.tube(a,b,w0*.21,w1*.19,fire,4,12)
           }
         }
         rib(0,.066*size)
         if(i===3)rib(C,.126*size)
       }
       last=row;colors=inks
     }
   }
   m.tube(S(.23,.1,.44),S(...elbow),.192*size,.123*size,red,8,12)
   m.tube(S(...elbow),S(...wrist),.13*size,.126*size,red,8,12)
   m.oval(S(...wrist),.148*size,.142*size,.146*size,red,7,4,12)
   m.tube(S(...wrist),S(wrist[0]+.164,wrist[1]+.067,wrist[2]+.26),.082*size,0,ivory,6,12)
 }
 return tips
}
