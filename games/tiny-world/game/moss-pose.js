// Poses for the articulated Blender courier. Pivots use the same garden
// coordinates as the bind mesh. Each joint occupies three GPU vec4 rows.
import {joints} from './moss-data.js'
import {sin,cos,PI,clamp,abs,max,min,turn} from './yard.js'

const offsets={}
Object.keys(joints).forEach((name,i)=>offsets[name]=12*i)
export const rows=Object.keys(joints).length*3
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function footfall(cam,g,s){
  if(!cam.skeleton)return g
  const m=cam.skeleton,k=offsets[s>0?'BootR':'BootL']
  const coord=i=>m[i]*s*.143+m[i+1]*.025-m[i+2]*.052+m[i+3]
  return {x:coord(k),y:coord(k+4),z:coord(k+8)}
}
// Posed palm in mount space for the paddle or parasol.
export function grip(cam,g,side=1){
  const a=cam.skeleton
  if(!a)return [side*.24,.63,-.27]
  const k=offsets[side>0?'HandR':'HandL']
  const row=i=>a[i]*side*.398+a[i+1]*.596-a[i+2]*.055+a[i+3]
  const x=row(k)-g.x,z=row(k+8)-g.z,c=cos(g.a),s=sin(g.a)
  return [x*c+z*s,row(k+4)-g.y,z*c-x*s]
}
export function courierPose(){
  const out=new Float32Array(rows*4),world=new Float32Array(12),face=new Float32Array(4)
  // Inline 3x4 affine composition, staying allocation-free every frame.
  function bend(id,pitch=0,yaw=0,roll=0,dx=0,dy=0,dz=0,k=1){
    const data=joints[id],n=offsets[id]
    const b=data[0]*12,m=b<0?world:out,p=max(0,b)
    const x=data[1],y=data[2],z=data[3]
    const X=cos(pitch),u=sin(pitch),Y=cos(yaw),v=sin(yaw),Z=cos(roll),w=sin(roll)
    const a=Y*Z*k,d=Y*w*k,g=-v*k
    const r=(Z*v*u-w*X)*k,e=(w*v*u+Z*X)*k,h=Y*u*k
    const c=(Z*v*X+w*u)*k,f=(w*v*X-Z*u)*k,i=Y*X*k
    const sx=x+dx-a*x-r*y-c*z,sy=y+dy-d*x-e*y-f*z,sz=z+dz-g*x-h*y-i*z
    for(let j=0;j<12;j+=4){
      const xx=m[p+j],yy=m[p+j+1],zz=m[p+j+2]
      out[n+j]=xx*a+yy*d+zz*g
      out[n+j+1]=xx*r+yy*e+zz*h
      out[n+j+2]=xx*c+yy*f+zz*i
      out[n+j+3]=xx*sx+yy*sy+zz*sz+m[p+j+3]
    }
  }
  function limb(s,id,walk,step,jump,float,seat,boat,flight,wave,attack,slash,t,fallen,tool){
    const stride=sin(step)*s,moving=cos(step)*s
    const swing=max(0,moving),plant=max(0,-moving)
    const knee=jump*(s<0?.92:.33)
    const thigh=.11+walk*(stride*.79+swing*.62)+knee+seat*(flight?.87:boat?1.39:1.03)+fallen*.91
    const shin=-.18-walk*(swing*1.29+plant*.18)-jump*(s<0?.85:1.24)-seat*(boat?.78:1.05)-fallen*.45
    bend('Leg'+id,thigh,-s*(.06+seat*.35),s*(.028+seat*(boat?.19:.69)+jump*.09))
    bend('Shin'+id,shin)
    bend('Boot'+id,-thigh*.85-shin*.79-.045-walk*max(0,-stride)*.49-jump*.46-seat*.45,-s*.05,s*plant*.046)
    // Counter-swing is shorter with a tool so the blade clears the cap.
    const lead=s>0,hi=lead?wave:0,reach=lead?attack:-.34*attack
    const lift=jump*(float?(lead?.81:.63):.53)
    const paddle=boat*sin(t*6)
    const reins=seat&&!boat
    const pitch=.026-walk*stride*(lead&&tool?.45:.74)+(reins?.82:.5)*seat+reach*1.43+hi*.21+lift*.42
    const outward=.048+walk*.091+lift+.11*abs(reach)+hi*1.34+fallen*.77
    bend('Arm'+id,pitch,(lead?slash:0)*.56,s*(outward-seat*.37))
    bend('Fore'+id,.17+.37*walk+(reins?.42:.61)*seat-.16*paddle+.34*lift+hi*.11+reach*.09,0,s*(-.14+.15*lift+hi*(.68+.32*sin(t*12))))
    bend('Hand'+id,-.116+hi*.13-.11*walk+.041*paddle-.68*reach,0,s*(.031+hi*.24*sin(t*12)),0,0,0,1+.126*hi)
  }
  function pose(g,t,cam={}){
    const title=!!cam.title,show=!!cam.show,still=!!cam.still
    const boat=g.zone==='river',flight=g.riding==='dart',seat=+(!!g.riding||boat)
    const distance=g.speed||0
    const waveTime=cam.greeting??t%8.35
    const greeting=title&&(!still||cam.greeting!=null)?smooth((waveTime-1.05)*3)*smooth((3.06-waveTime)*2.4):0
    const fall=g.outcome==='fallen'?1:0,glide=+!!g.floating
    const jump=seat?0:smooth(g.lift*4.5)
    const walk=seat?0:smooth(distance*.26)*(1-jump)
    const run=g.step,foot=sin(run),bounce=foot*foot
    const swing=seat||g.zone?0:clamp(g.swing/.32),strike=sin(PI*swing)**1.32
    const slash=strike*((1-swing)*2-1)*(g.combo===1?-1:1)
    const flinch=smooth((g.hurt-1.03)*4)
    const breath=sin(t*3.22),drift=sin(t*1.49)
    // Distinct beats for a blink, a beaming hello, focus and a wince.
    const smile=greeting*smooth((waveTime-1.72)*5)*smooth((2.43-waveTime)*5)
    const worried=max(fall,smooth((g.hurt-.44)*3))
    const focus=strike*(1-worried)
    const blink=1-clamp(abs(sin(t*.853+.85+.19*sin(t)))*13)
    face[0]=max(.942*blink,.85*smile,.48*focus,.86*flinch,.17*worried)
    face[1]=smile
    face[2]=focus
    face[3]=worried
    cam.expression=face
    const row=boat?clamp(distance*.26):0
    const nod=row*.073*sin(6*t)+(flight?.057*sin(t*6.4):g.riding==='bram'?.039*sin(t*13)*clamp(distance*.16):0)
    const scale=cam.size||.915
    const yaw=cam.facing??g.a,C=cos(yaw)*scale,S=sin(yaw)*scale
    world[0]=C;world[2]=-S;world[3]=g.x
    // The beetle's moving saddle follows the same shell bounce as Bramble.
    const bram=g.riding==='bram'
    const saddle=bram?1.125+.0406*sin(t*3.1):flight?.19:boat?-.197:0
    world[5]=scale;world[7]=g.y+saddle
    world[8]=S;world[10]=C;world[11]=g.z
    const bob=(1-walk)*(.006+.004*breath)+walk*(.009+.034*bounce)+.018*row*sin(6*t)
    bend('Root',0,0,0,walk*.023*foot,bob-.139*fall,bram?-.185:flight?-.067:0)
    const twist=walk*foot*.167-strike*.36+slash*.69
    bend('Chest',-.024+breath*.016-walk*.127-jump*.087-strike*.29+flinch*.19-seat*(flight?.32:.13)-nod-fall*.39,twist,walk*foot*.055+drift*.022+greeting*.068+flinch*.076)
    const look=title?sin(turn(g.a,g.yaw+PI))*.265:0
    const curious=title||show
    bend('Head',.042+.027*sin(3.22*t-.52)+walk*(.116-.056*bounce)+jump*clamp(g.vy*.037,-.16,.14)+seat*(flight?.19:.14)+.12*strike-.25*fall,
      -twist*.75-look+(curious?.145:.069)*sin(t*.96)+(1-walk)*.044*drift,
      -.036-.032*sin(t*1.61)-.087*greeting+.044*walk*foot)
    bend('Cap',.013*breath-.031*walk*bounce+.035*jump,.012*drift,-.028+.027*sin(t*1.91))
    bend('LeafA',.086*sin(t*2.14)+.17*walk+.125*seat,0,.086*sin(t*2.6)+walk*.111*cos(2*run))
    bend('LeafB',.083*cos(t*2.74)+.15*walk,.11*drift,-.113*sin(t*2.51)+.1*walk*foot)
    const twitch=sin(t*2.5)**16*sin(t*15)
    bend('EarL',0,-.16*drift,.121*twitch+.12*walk*bounce)
    bend('EarR',0,.111*drift,-.15*twitch-.11*walk*bounce)
    bend('Bell',.061*breath-.12*walk*bounce,.06*walk*foot,-.24*walk*foot-.075*drift)
    bend('Pack',.044+.032*walk*cos(run*2)+.039*jump,.054*foot*walk,-.055*foot*walk,0,.018*walk*sin(run*2-.4),.011*jump)
    const wind=clamp(distance*.2)
    bend('TailA',.111*drift,.17+.55*wind+.161*cos(t*3),.066*drift+.131*wind*sin(t*7))
    bend('TailB',.15*sin(t*3.72),.114*sin(t*3.1),.156*sin(t*2.8)+.23*wind*sin(t*7-1.3))
    bend('TailC',.111*sin(1.4*t),.093+.42*wind+.128*sin(t*2.3),.063*breath-.236*wind+.12*wind*cos(t*7))
    bend('TailD',.158*sin(t*3),.22*cos(t*2.38),.29*sin(t*2.56)+.21*wind*cos(t*7-1.1))
    const tool=!!g.tools.needle&&!g.zone&&!seat&&!glide
    limb(-1,'L',walk,run,jump,glide,seat,+boat,flight,greeting,strike,slash,t,fall,tool)
    limb(1,'R',walk,run,jump,glide,seat,+boat,flight,greeting,strike,slash,t,fall,tool)
    bend('Thorn',-.28-.11*walk-1.22*strike+.23*slash,.88*strike+slash*.9,-.056,0,0,0,+tool)
    bend('Shield',.14,.11,.084,0,0,0,+(!!g.tools.guard&&!g.zone&&!glide&&!seat))
    bend('Parcel',0,0,0,0,0,0,+!!g.job)
    bend('Mantle',-.057-.044*wind,.02*drift,0,0,0,0,+!!g.tools.cloak)
    bend('Fringe',-.32*wind-.096*sin(t*3.9)-seat*.44,-wind*.062*foot,.063*drift)
    bend('Sling',-.035+.037*wind*foot,.034*drift,.036*breath,0,0,0,+!!g.tools.bow)
    return out
  }
  return pose
}
