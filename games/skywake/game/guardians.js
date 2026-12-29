import {TAU,PI,sin,cos,abs,atan2,add,sub,dot,unit,cross,lerp,mix,frame,hypot,max,min,clamp,shade,blend} from './mesh.js'

// A common loft for bent horns, whiskers and the articulated spines.
// Parallel transport of the cross section prevents twisting at the joints.
function loft(m,trail,skin,n=7,mat=12,ridge){
 let axis=[0,1,0],last
 for(let j=0;j<trail.length;j++){
   const [p,r]=trail[j]
   const tangent=unit(sub(trail[min(trail.length-1,j+1)][0],trail[max(0,j-1)][0]))
   if(abs(dot(axis,tangent))>.986)axis=[1,0,0]
   const side=unit(cross(tangent,axis))
   axis=cross(side,tangent)
   const row=[]
   for(let i=0;i<n;i++){
      const a=TAU*i/n
      row.push(add(add(p,axis,r*cos(a)),side,r*sin(a)))
   }
   if(last){
     const hue=Array.isArray(skin)?skin[j-1]:skin
     m.band(last,row,typeof hue==='function'?i=>hue(j,i):hue,mat)
     if(ridge)ridge(j,p,r,axis,side,tangent,last,row)
   }
   last=row
 }
}

function skull(m,fx,cam,g,P,ice,ember,main,light,dark){
 const t=g.elapsed
 const power=clamp(1-g.volley/.81)
 const yawn=.34+.36*sin(t*3.4)+power*1.24
 // Cheek plates and lower jaw flare apart just before a volley.
 const oval=(x,y,z,w,h,d,c,mat=12)=>m.oval(null,w,h,d,c,10,5,mat,(a,b,u)=>P(x+a,y+b,z+u))
 oval(0,2.1,-4.65,5.53,4.96,6.66,main)
 oval(0,1.38,.29,3.12,2.08,3.36,light)
 oval(0,-2.1-yawn,.07,3.67,1.29,3.24,main)
 oval(0,-1.35-yawn*.58,1,3.05,1.16,2.57,dark)
 oval(0,-.84-yawn*.39,2.12,2.49,.36+yawn*.38,1.88,ember,8)
 const crown=ice?0xf2fbff:0xffdd86
 const glint=ice?0x89edff:0xff800d
 for(const s of [-1,1]){
   const Q=(x,y,z)=>P(s*x,y,z)
   // Heavy hooked brows, inset luminous eyes, upper and lower fangs.
   m.tri(Q(.77,3.11,2.67),Q(4.28,3.38,.69),Q(5.61,6.42,-.4),dark,12,main,light)
   m.tri(Q(1.2,2.48,2.56),Q(4,2.61,1.83),Q(4.84,4.13,1.29),0xffeeab,8,glint,crown)
   m.tube(Q(2.96,2.68,2.2),Q(3.1,3.42,2),.15,.06,dark,5)
   m.tube(Q(1,1.94,3.42),Q(2.21,2.31,3),.29,.1,dark,5)
   for(let i=0;i<3;i++){
     const z=2.2-1.47*i,x=2.04+.59*i
     m.tube(Q(x,.4,z),Q(x-.29,-1.36+.28*i,z+.43),.57-.1*i,0,crown,6)
     if(i<2)m.tube(Q(x+.86,-2.53-yawn,z),Q(x+.92,-.48-yawn,z+.9),.41,0,crown,5)
   }
   for(let i=0;i<4;i++){
     const p=Q(3.62,.11+1.27*i,-1.6-i*.23),tip=Q(7.68+1.54*i,-5.52+3.35*i,-7.12)
     const mid=lerp(p,tip,.46)
     m.tube(p,mid,1.94,1.52,main,6,ice?19:12)
     m.tube(mid,tip,1.57,0,i%2?light:ember,6,i%2?12:8)
   }
   if(ice){
     // Branches like frozen antlers and two wind-borne ribbons.
     loft(m,[[Q(3,5,-5),1.55],[Q(6.71,8,-6),1.26],[Q(8,12,-9),.9],[Q(13.74,16,-13),0]],[light,0x68c8ff,crown],6,19)
     for(const [x,y,z,dx,dy] of [[7.78,11,-9,0,6],[9,12.6,-10,7,1.32],[6,8,-6,6,.8]]){
       m.tube(Q(x,y,z),Q(x+dx,y+dy,z-2),.94,0,0xacf9ff,6,8)
     }
     const ribbon=[]
     for(let j=0;j<=14;j++){
       const u=j/14,a=u*7.31-2.8*t
       ribbon.push([Q(1.94+u*21,-.1+u*(6*sin(a)-4),1.47+sin(PI*u)*4.8-u*u*18),.34*(1-u*.77)])
     }
     loft(m,ribbon,0xbcffff,5,8)
   }else{
     loft(m,[[Q(3.2,4.4,-4),2.71],[Q(6.84,6.72,-4.88),2.42],[Q(10.7,7.92,-4.37),2.02],
       [Q(13,11,-3.31),1.44],[Q(12.6,14.17,-1.43),.74],[Q(10.52,16.68,.45),0]],
       [main,dark,ember,light,crown],9)
     loft(m,[[Q(1.87,5.8,-3),1.42],[Q(3.24,8.89,-4),1.23],[Q(3.57,13.84,-6.34),0]],[light,glint],6)
   }
 }
 // The diamond set into the forehead warms as the attack charges.
 const a=P(0,7.2,-.68),b=P(0,2.85,2.24),c=P(0,5.1,2.76)
 for(const s of [-1,1]){
   const d=P(s*1.38,5.37,1.45)
   m.tri(a,d,c,crown,8,ember,0xffffbd);m.tri(d,b,c,ember,8,light,crown)
 }
 if(power>.02){
   const h=1.31+3.89*power
   fx.billboard(cam,P(0,-1,4.63),h,h,ember,7)
   fx.billboard(cam,P(0,-1,4.63),h*.71,h*.89,0xfff9d1,5)
 }
}

// The King beats broad jointed wings. Their leading edges carry solid
// plates, while the scalloped membrane glows along each raised rib.
function pinion(m,Q,t,ember,main,light,dark){
 let last
 const power=.73*sin(t*2.87),bent=sin(t*2.87-.86)
 for(let j=0;j<=30;j++){
   const u=j/30,lead=3.38+u*29
   const slope=sin(u*PI)*5.73+power*12.4*u+bent*u*u*8.11
   const z=-10+5.42*sin(PI*u)-16*u*u
   const scallop=(1-u**4)*(4.2+18*(1-u)**.42+5*(1-abs(sin(u*PI*5))**.5))
   const row=[]
   for(let n=0;n<=4;n++){
     const v=n*.25
     row.push(Q(lead-v*(4+u*4.54),slope-v*8.17+3.14*sin(v*PI)+2.36*v*bent,z-v*scallop))
   }
   if(last){
     m.tube(last[0],row[0],1.69-u*1.32,1.61-u*1.34,j%6===1?light:dark,6,12)
     m.tube(last[4],row[4],.14,.12,ember,4,8)
     for(let n=1;n<=4;n++){
       m.quad(last[n-1],row[n-1],row[n],last[n],n===1?dark:main,3,main,n===4?ember:light,n===4?ember:light)
       if(j%6===0)m.tube(row[n-1],row[n],.84-n*.13,.72-n*.13,dark,5)
     }
     if(j%6===0){
       const tip=Q(lead+1.47,slope+4.66,z+1.34)
       m.tube(row[0],tip,1.1,0,light,6,12)
       m.tube(lerp(tip,row[0],.38),tip,.48,0,ember,5,8)
     }
   }
   last=row
 }
}

// The Ice Coil's fins open as a fan of faceted crystals. Each shard
// remains attached to its hinge as the armour sweeps over the heart.
function mantle(m,Q,g,ember,main,light){
 const t=g.elapsed
 const spread=clamp((t%7.7-4.91)*3.7)*clamp((7.7-t%7.7)*3.92)
 let last
 for(let i=0;i<10;i++){
   const u=i/9,a=1.08-1.91*u+.17*sin(t*2.81+u*3.6)
   const d=(22.67+7.36*sin(u*PI)-u*10)*(1+.12*cos(i*PI))
   const start=Q(5,6-u*11,-9-u*11)
   const edge=(r,h)=>Q(5+cos(a+h)*d*r,5.3-u*10+sin(a+h)*d*r,-7-u*15-11*r+spread*r*33)
   const tip=edge(1,0),peak=edge(.54,.032)
   const mid=Q(6+cos(a)*d*.47,6-u*10+sin(a)*d*.47,-9-u*15+spread*15)
   for(const k of [-1,1]){
      const b=edge(.51,k*.175)
      m.tri(start,mid,b,main,19,0xddffff,light)
      m.tri(mid,b,tip,0xf6ffff,19,k===1?light:main,ember)
      m.tri(start,b,peak,main,12,0xB3E6FF,light)
      m.tri(peak,b,tip,main,19,light,0xfbfeff)
   }
   m.tube(mid,tip,.21,.043,ember,4,8)
   if(last)m.tri(start,mid,last,main,12,light,main)
   last=mid
 }
}

function coils(m,P,t,ice,ember,main,light,dark){
 const spine=[]
 for(let i=0;i<=33;i++){
   const u=i/33
   const sine=sin(6.78*u-1.67*t),a=u*6.93-1.31+.38*sin(t*1.6)
   const x=ice?u**.74*cos(a)*(32+7*sine):u*(28*sine+13*cos(t*.77))
   const y=ice?(-8+17*sin(a)+5*sine)*u**.64:(-12+12*sin(u*6.28+t*2.2))*u**.62
   const r=(4.8+2.23*sin(min(1,u*3.44)*PI))*(1-.98*u)
   spine.push([P(x,y,-4-70*u),r])
 }
 loft(m,spine,(j,i)=>i===4||i===5?light:j%3===1&&i!==0?dark:i%4===2?blend(ember,main,.62):main,
   10,12,(j,p,r,axis,side,tangent,previous,row)=>{
    if(j%2===1){
      const q=add(add(p,axis,r*1.91),tangent,r*.74)
      m.tube(add(p,axis,r*.82),q,r*.44,0,ice?0xaffcff:light,5,ice?19:12)
      m.tube(lerp(q,p,.32),q,r*.28,0,ember,5,8)
      for(const i of [2,8]){
        const edge=row[i],next=add(edge,tangent,r*1.01)
        const ridge=add(lerp(edge,previous[i],.21),sub(edge,p),.27)
        m.tri(previous[i],row[i-1],ridge,main,12,light,light)
        m.tri(ridge,row[i-1],next,main,12,light,dark)
        m.tri(previous[i],ridge,row[i+1],light,12,main,dark)
        m.tri(row[i+1],ridge,next,dark,12,light,main)
      }
    }
    if(j%3===2)for(let i=0;i<10;i++){
      const next=(i+1)%10
      m.quad(row[i],row[next],lerp(row[next],previous[next],.25),lerp(row[i],previous[i],.25),ember,8)
    }
   })
}

export function wyrm(m,fx,cam,g){
 const t=g.elapsed,o=g.boss.pos,ice=g.id===3,rage=g.boss.phase===2
 const d=sub([g.x,g.y,g.z],o),yaw=atan2(d[0],d[2]),pitch=atan2(d[1],hypot(d[0],d[2]))
 const P=frame(o,yaw,.68*pitch,.102*sin(1.71*t),.72+.28*clamp((hypot(...d)-21)/41))
 const main=ice?0x4254b6:0x792338,light=ice?0x8bd7f6:0xd44819,dark=ice?0x232453:0x381328
 const ember=ice?rage?0xbbaaff:0x75f8ff:rage?0xffda28:0xff6615
 coils(m,P,t,ice,ember,main,light,dark)
 for(const s of [-1,1]){
    const Q=(x,y,z)=>P(x*s,y,z)
    if(ice)mantle(m,Q,g,ember,main,light)
    else pinion(m,Q,t,ember,main,light,dark)
    // Tucked claws open during the final half of the fight.
    const paw=Q(7.4+2.16*sin(t*3.13),rage?-6.52:-9,-6)
    const elbow=Q(9,-5,-13)
    loft(m,[[Q(3,0,-11),2.87],[elbow,1.65],[paw,1.22]],[main,dark],7)
    for(let i=-1;i<=1;i++){
      const q=add(paw,sub(Q(i,-2.1,2.34),o)),v=add(q,sub(Q(-.51,-.81,1.97),o))
      loft(m,[[paw,.62],[q,.41],[v,0]],[light,0xfff5cf],5)
    }
 }
 skull(m,fx,cam,g,P,ice,ember,main,light,dark)
 if(ice)for(let i=0;i<8;i++){
   const a=i*TAU/8+t*.75,x=cos(a)*22,y=sin(a)*22
   const v=P(x,y,-.86)
   m.tube(v,P(x*1.18,y*1.18,1.1),1.57,0,ember,5,8)
   m.tube(v,P(x*.84,y*.84,1.38),1.64,0,main,5,19)
 }
}
