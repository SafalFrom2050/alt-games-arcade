import {add,sub,mul,unit,dot,tween,ring,blend} from './mesh.js'
import {radius,axle as base} from './chassis.js'
import {clamp,mix,TAU,smooth,ground,lane} from './trails.js'
import {kits,frames} from './ride.js'
const rubber='#14152a',graphite='#25283b',steel='#919ab4',chrome='#d5ebef',rim='#39354b',gold='#ffad32'
const cos=Math.cos,sin=Math.sin
const yRing=(p,x,z,n=10)=>ring(p,[x,0,0],[0,0,-z],n)
const axle=(c,r,x,n=18)=>ring(add(c,[x,0,0]),[0,r,0],[0,0,r],n)
function wheel(b,c,spin,accent,detail,bike){
  const n=detail?32:16
  const width=bike===3?.045:bike===1?.031:.037
  const rings=[[.304,-.022],[.333,-width],[.365,-width*.81],[.365,width*.81],[.333,width],[.304,.022],[.304,-.022]]
  const cols=[rubber,'#242433','#171620','#292833',rubber,graphite]
  let last
  for(let j=0;j<rings.length;j++){
    const a=axle(c,...rings[j],n)
    if(j)b.join(a,last,cols[j-1])
    last=a
  }
  for(const d of [-1,1]){
    const x=.025*d
    b.join(axle(c,.3,x,n),axle(c,bike===1?.254:.281,x,n),rim)
    b.join(axle(c,.314,.031*d,n),axle(c,.3,.031*d,n),bike===3?graphite:bike===2?accent:'#ae7955')
    const p=add(c,[.065*d,0,0])
    b.tube(c,p,.045,steel,8)
    if(!detail)continue
    const rotor=add(c,[.044*d,0,0])
    for(let i=0;i<6;i++){
      const a=i*TAU/6+spin
      b.tube(add(rotor,[0,.037*cos(a),.037*sin(a)]),add(rotor,[0,.074*cos(a+.37),.074*sin(a+.37)]),.007,steel,4,.009,false)
    }
    b.join(axle(rotor,.092,0,14),axle(rotor,.057,0,14),d===-1?chrome:graphite)
    for(let i=0;i<12;i++){
      const a=i/12*TAU+spin
      b.tube(add(c,[x*1.6,.034*cos(a+.54),.034*sin(a+.54)]),add(c,[x*.56,.288*cos(a),.288*sin(a)]),.0025,steel,3,.0025,false)
      if(bike===1&&i%2===0){
        const strip=(k,r)=>add(c,[x,r*cos(a+k),r*sin(a+k)])
        b.face(strip(0,.041),strip(.281,.043),strip(.369,.274),strip(.242,.274),graphite)
        b.face(strip(.16,.175),strip(.24,.174),strip(.307,.242),strip(.224,.243),accent,0,false)
      }else if(i%4===0){
        const at=(r,t)=>add(c,[d*.027,cos(t)*r,sin(t)*r])
        b.face(at(.28,a),at(.305,a),at(.305,a+.28),at(.28,a+.32),accent,0,false)
      }
    }
  }
  if(detail)for(let i=0;i<32;i++){
    const a=i*TAU/32+spin,r=.371,k=i%2?1:-1
    const at=(x,t)=>add(c,[x*k,cos(a+t)*r,sin(a+t)*r])
    b.face(at(-.023,-.054),at(width,-.024),at(width,.055),at(-.023,.023),i%2?'#494956':'#30313b',0,false)
    if(i%2===0)for(const d of [-1,1]){
      const q=(h,t)=>add(c,[d*.037,h*cos(a+t),h*sin(a+t)])
      b.face(q(.33,0),q(.361,.008),q(.357,.084),q(.334,.086),i%8?graphite:'#635545',0,false)
    }
  }
}
// Two rigid links meet in the plane of the rider's chosen pole vector.
// The lengths stay fixed until a fully extended arm or leg has to reach.
function hinge(a,c,first,second,pole){
  const axis=sub(c,a),v=unit(axis)
  const dist=Math.hypot(...axis)
  const at=clamp((first*first-second*second+dist*dist)/(2*Math.max(.01,dist)),.025,first)
  const bend=Math.sqrt(Math.max(0,first*first-at*at))
  const offset=unit(sub(pole,mul(v,dot(pole,v))))
  return add(add(a,mul(v,at)),mul(offset,bend))
}
function stripe(b,p,q,a,d,r,col){
  b.tube(tween(p,q,a),tween(p,q,d),r,col,7,r,false)
}
function numbers(b,y,z,dy,dz,c){
  // A pair of angular race numerals stitched onto the jersey.
  function at(x,t){return [x+.018*t,y+dy*t,z+dz*t-.011]}
  function rect(x,l,w,h){
    b.face(at(x,l),at(x,l+h),at(x+w,l+h),at(x+w,l),c,0,false)
  }
  rect(-.123,.81,.106,.19);rect(-.049,.43,.032,.57);rect(-.123,.41,.106,.18)
  rect(-.123,0,.032,.57);rect(-.123,0,.106,.18);rect(.005,.81,.104,.19)
  b.face(at(.073,.87),at(.109,.87),at(.048,0),at(.01,0),c,0,false)
}
function helmet(b,c,primary,secondary,pop,detail){
  const band=(y,w,l,dz=0)=>yRing(add(c,[0,y,dz]),w,l,12)
  const shell=[band(-.156,.122,.135,.014),band(-.116,.161,.19,.015),band(-.036,.181,.207),
    band(.065,.18,.21),band(.132,.151,.183),band(.175,.096,.121),band(.186,.042,.064)]
  b.loft(shell,[rubber,primary,secondary,primary,primary,secondary])
  b.join(band(-.012,.185,.215),band(.027,.184,.218),graphite)
  b.join(band(-.082,.175,.208),band(-.060,.181,.21),pop)
  // Mouth guard, mirrored lens and extended downhill visor
  b.oval(add(c,[0,-.032,.135]),.166,.091,.094,'#10203b',10,4)
  b.oval(add(c,[0,-.112,.164]),.142,.054,.092,secondary,9,3)
  if(detail){
    // A single wraparound goggle shield. The reflected horizon and bright
    // catch light shift as the rider turns in front of the camera.
    const glimmer=(b.eye?.[0]||0)*.52+.16
    const lens=(u,v,n=0)=>{
      const h=u*u
      const bottom=-.071+.022*(1-smooth(0,.24,Math.abs(u)))+.016*h
      return add(c,[.162*u,mix(bottom,.029-.013*h,v),.25-.085*h+n-.009*(v-.55)**2])
    }
    for(let i=-6;i<6;i++){
      const a=i/6,t=(i+1)/6
      const tile=(lo,hi,color)=>b.face(lens(a,lo),lens(t,lo),lens(t,hi),lens(a,hi),color,0,false)
      const focus=((a+t)*.5-glimmer)*3.17
      const flare=Math.exp(-focus*focus)
      tile(-.06,.048,rubber)
      tile(.048,.29,blend('#095785','#24c3e8',flare))
      tile(.29,.68,blend('#159ed9','#a5ffff',flare))
      tile(.68,.93,blend('#0a395b','#339ee1',flare))
      tile(.93,1.069,rubber)
    }
    for(const i of [0,.108]){
      const x=glimmer-.15+i
      b.face(lens(x,.148,.002),lens(x+.047,.148,.002),lens(x+.278,.849,.002),lens(x+.231,.849,.002),chrome,0,false)
    }
    for(let i=-2;i<=2;i++){
      const x=i*.026,z=.263-x*x*1.38
      b.face(add(c,[x-.009,-.128,z]),add(c,[x+.007,-.128,z]),add(c,[x+.009,-.088,z]),add(c,[x-.009,-.083,z]),rubber,0,false)
    }
  }
  for(const d of [-1,1]){
    const u=(x,y,z)=>add(c,[d*x,y,z])
    b.face(u(.165,.054,.036),u(.155,.074,.292),u(0,.091,.31),u(0,.125,.097),primary)
    b.face(u(.156,.068,.29),u(.156,.079,.29),u(0,.098,.31),u(0,.086,.31),pop,0,false)
    if(!detail)continue
    b.face(u(.142,-.046,.192),u(.161,-.036,.106),u(.134,-.113,.154),u(.092,-.109,.236),primary)
    b.face(u(.132,-.061,.208),u(.142,-.06,.189),u(.107,-.096,.223),u(.102,-.091,.237),pop,0,false)
    b.tube(u(.176,.008,.034),u(.188,.008,.034),.039,rubber,9)
    b.tube(u(.183,.008,.034),u(.194,.008,.034),.019,pop,7)
    b.face(u(.117,.075,-.163),u(.072,.077,-.2),u(.042,.157,-.15),u(.071,.144,-.149),rubber,0,false)
    b.face(u(.024,-.027,-.214),u(.038,.044,-.218),u(.12,.032,-.165),u(.086,-.027,-.195),primary,0,false)
    b.face(u(.078,.168,-.09),u(.105,.159,-.066),u(.093,.185,.049),u(.069,.188,.033),graphite)
    b.face(u(.156,.082,-.088),u(.174,.063,-.041),u(.159,.087,.072),u(.142,.109,.02),rubber)
  }
  b.box(add(c,[0,.009,-.219]),.051,.05,.012,pop)
}
// An impact stops credited course progress. Draw the remaining momentum
// separately so a crash can never collect a ring or pass a timing gate.
// Project the lowest part of each moving body onto its own tangent plane.
function runout(b,r,start,person,side){
  const t=(1-r.wipe)/1.22,m=r.m
  const drop=m.lips.some(([p])=>p>=r.z-2&&p<=r.z+5.5)
  const advance=1-(1-clamp(t/.69))**3
  const push=clamp(r.speed*.083,.21,2.31)*advance
  const slide=smooth(.033,.38,t)
  const groups=[[],person]
  let k=start
  for(const [a,z] of person){
    groups[0].push([k,a])
    k=z
  }
  const arc=(start,duration)=>Math.sin(Math.PI*clamp((t-start)/duration))
  for(const [rider,ranges] of groups.entries()){
    const travel=push+(rider?.53:0)*slide
    const lateral=side*slide*(rider?.51:-.47)
    const ca=cos(r.yaw),sa=sin(r.yaw)
    let dx=travel*sa+lateral*ca,dz=travel*ca-lateral*sa
    let x=r.x+dx,z=r.z+dz
    const center=lane(m,z,r.alt)
    const drift=clamp(center-x,-1.4,1.4)*slide*.51
    x+=drift;dx+=drift
    const h=ground(m,z,x)
    const slopeX=clamp((ground(m,z,x+.42)-ground(m,z,x-.42))/.84,-.44,.44)
    const slopeZ=clamp((ground(m,z+.42,x)-ground(m,z-.42,x))/.84,-.58,.48)
    // Neither a single tangent nor a box collider fits a landing that
    // straddles a takeoff edge. Use a small world-aligned local field
    // under the whole silhouette, with a sample exactly on the lip.
    let field=null
    const x0=Math.floor(x*2)-4,z0=Math.floor(z*4)-8
    if(drop){
      field=new Float32Array(9*17)
      for(let v=0;v<=16;v++)for(let u=0;u<=8;u++)
        field[v*9+u]=ground(m,(z0+v)*.25,(x0+u)*.5)
    }
    const vertices=b.a
    let floor=Infinity
    for(const [p,q] of ranges){
      for(let i=p;i<q;i+=8){
        vertices[i]+=dx
        vertices[i+2]+=dz
        let bed=h+(vertices[i]-x)*slopeX+(vertices[i+2]-z)*slopeZ
        if(field){
          const u=clamp(vertices[i]*2-x0,0,7.9999),v=clamp(vertices[i+2]*4-z0,0,15.9999)
          const a=Math.floor(u),c=Math.floor(v),j=c*9+a
          bed=mix(mix(field[j],field[j+1],u-a),mix(field[j+9],field[j+10],u-a),v-c)
        }
        floor=Math.min(floor,vertices[i+1]-bed)
      }
    }
    const bounce=rider?.38*arc(.02,.389)+.085*arc(.419,.213):.147*arc(0,.294)+.052*arc(.307,.201)
    const shift=drop?Math.max(.034-floor,-9.8*t*t-2.6*t):.034-floor
    const y=shift*smooth(0,.079,t)+bounce*clamp(r.speed/19,.33,1.12)
    for(const [p,q] of ranges)for(let i=p;i<q;i+=8)vertices[i+1]+=y
  }
}
export function drawRider(b,r,kit,paint,detail=true,bike=0){
  const [,main,white,pants,signal]=kits[kit],tube=frames[paint]
  const start=b.n,person=r.wipe?[]:null
  const bail=r.wipe?smooth(1,.49,r.wipe):0
  const side=r.lean<0?-1:1
  const yaw=r.yaw+r.whip+r.slip*.51+side*bail*.74
  // After the first bounce the handlebar and tyre sidewalls share the
  // load. A full 90 degree roll would leave the wheels hanging in air.
  const settle=smooth(.6,.21,r.wipe)
  const bed=q=>ground(r.m,r.z+q*cos(yaw),r.x+q*sin(yaw))
  const across=q=>ground(r.m,r.z-q*sin(yaw),r.x+q*cos(yaw))
  const floor=r.wipe&&r.m?clamp(Math.atan((bed(.6)-bed(-.6))/1.2),-.57,.52):-.145
  const crossfall=r.wipe&&r.m?clamp(Math.atan((across(.6)-across(-.6))*.833*cos(floor)),-.4,.4):0
  const roll=mix(r.lean+r.whip*.38,side*(1.49-.278*settle)-crossfall*settle,bail)
  const pitch=mix(r.pitch,Math.round((r.pitch-floor)/TAU)*TAU+floor,bail)
  const cy=cos(yaw),sy=sin(yaw),cr=cos(roll),sr=sin(roll),cp=cos(pitch),sp=sin(pitch)
  const spring=r.front&&r.rear?(r.front.s+r.rear.s)*.5-.045:r.sag*.119
  const low=clamp(spring,-.042,.14)
  const weight=r.leanY||0,effort=clamp(r.tuck+.21*r.sag)
  // Rotate about the axles for ground contact and about the combined centre
  // of mass for an aerial. The head stays open to the landing through a whip.
  const pivot=radius+.46*(r.air?smooth(0,.22,r.air):r.wipe?(r.bailPivot||0)*(1-bail):0)
  const lift=(r.lift??0)-.183*bail
  function world(p){
    const x=p[0]*cr+(p[1]-pivot)*sr
    const y=-p[0]*sr+(p[1]-pivot)*cr
    const z=p[2]*cp-y*sp
    return [r.x+x*cy+z*sy,r.y+pivot+y*cp+p[2]*sp+lift,r.z-x*sy+z*cy]
  }
  b.transform=world
  const rear=[0,radius+(r.travel||0),-base],front=[0,radius-(r.travel||0),base]
  const spin=r.rear?.angle??r.z/radius
  wheel(b,rear,spin,tube,detail,bike)
  const caster=Math.atan(2*base*(r.turning||0)/Math.max(37,r.speed*r.speed))
  const angle=clamp(caster*.79+r.steer*.087-r.whip*.35-r.slip*.48+bail*.27,-.55,.55)
  b.transform=p=>world([p[0]*cos(angle)+(p[2]-base)*sin(angle),p[1],base-p[0]*sin(angle)+(p[2]-base)*cos(angle)])
  wheel(b,front,r.front?.angle??spin,tube,detail,bike)
  b.transform=world
  const airBike=bike===2,racer=bike===1,enduro=bike===3
  const joint=[0,.39-low,-.12],seat=[0,(airBike?.741:.826)-low,-.26],head=[0,.846-low,.412]
  const crown=[0,(racer?.969:.995)-low,.34],bar=add(crown,[0,.04,airBike?.012:.055])
  const gusset=add(joint,[0,.058,.209])
  b.tube(joint,gusset,enduro?.074:.058,tube,8,.064)
  b.tube(gusset,head,racer?.078:.059,tube,8,racer?.066:.046)
  if(airBike||enduro){
    const rise=add(tween(seat,head,.44),[0,enduro?.071:-.057,0])
    b.tube(seat,rise,.039,tube,7,.035)
    b.tube(rise,head,.036,tube,7,.051)
    b.tube(rise,tween(gusset,head,.29),.021,graphite,6,.027)
  }else b.tube(seat,head,.033,tube,8,.043)
  if(detail){
    for(let i=0;i<3;i++)stripe(b,gusset,head,.38+i*.068,.416+i*.068,racer?.078:.058,i?graphite:white)
    b.tube(add(gusset,[0,-.052,-.104]),add(gusset,[0,.027,.096]),.037,graphite)
  }
  b.tube(joint,seat,.036,tube)
  b.tube(head,crown,.046,rubber)
  b.tube(crown,bar,.031,steel)
  b.tube(seat,add(seat,[0,.106,-.026]),.022,graphite)
  b.oval(add(seat,[0,.112,-.031]),.093,.035,.124,rubber)
  const shock=add(joint,[0,.137+low*.62,.076]),top=add(seat,[0,-.047,.176])
  b.tube(shock,top,.026,steel)
  if(detail&&!racer){
    const coil=u=>add(tween(shock,top,.205+u*.618),[.032*Math.sin(u*TAU*6),0,.035*Math.cos(u*TAU*6)])
    let p=coil(0)
    for(let i=1;i<=36;i++){
      const q=coil(i/36)
      b.tube(p,q,.0084,enduro?signal:gold,4,.0084,false)
      p=q
    }
  }else stripe(b,shock,top,.21,.82,.038,gold)
  b.tube(top,tween(head,seat,.735),.029,graphite,6)
  const crank=add(joint,[0,-.018,.051])
  b.tube(add(crank,[-.098,0,0]),add(crank,[.098,0,0]),.036,graphite)
  const cadence=r.pedal
  const pump=effort*.85+.21*clamp(r.sag)
  const dance=r.speed<17&&r.speed>0&&!r.air&&!r.braking?sin(cadence)*.035:0
  const hip=[-r.lean*.146+dance,.994-low+.067*(1-pump)+.017*sin(cadence*2)-.068*pump,-.214-pump*.131-weight*.152]
  const chest=[hip[0]*1.44-r.whip*.088,hip[1]+.389-pump*.123+bail*.12,.145-pump*.055-weight*.108]
  const neck=add(chest,[0,.072,.043])
  const headCentre=add(neck,[-r.whip*.062-r.lean*.021,.149-.025*pump,-.004+.096*(1-bail)])
  const shifted=p=>{
    if(!bail)return p
    // Release the grips and roll over one shoulder as the bike slides out.
    const a=bail*1.08
    const y=p[1]-hip[1],z=p[2]-hip[2]
    return [p[0]-side*.011,hip[1]+y*cos(a)-z*sin(a)-bail*.374,hip[2]+y*sin(a)+z*cos(a)+.787*bail]
  }
  for(const d of [-1,1]){
    const hub=add(rear,[d*.068,0,0]),post=add(joint,[.055*d,.151+low*.53,-.026])
    b.tube(hub,add(joint,[d*.045,0,0]),.022,tube,6,.031)
    b.tube(hub,post,.019,tube,6,.027)
    b.tube(post,add(seat,[0,-.11,0]),.024,graphite)
    if(detail){
      b.tube(post,add(shock,[d*.02,0,0]),.017,graphite)
      b.tube(post,add(post,[d*.017,0,0]),.023,chrome,8)
      b.tube(hub,add(hub,[d*.018,0,0]),.018,signal,8)
    }
    const fork=add(front,[.065*d,-.039,0]),end=add(crown,[.065*d,0,0])
    b.tube(fork,end,.024,gold)
    stripe(b,fork,end,0,.61,.036,graphite)
    stripe(b,fork,end,.3,.5,.037,tube)
    b.tube(end,crown,.024,graphite)
    if(enduro){
      stripe(b,fork,end,.68,.96,.04,tube)
      b.tube(tween(fork,end,.78),head,.021,graphite)
    }
    b.tube(add(end,[0,.017,0]),add(end,[0,.028,0]),.02,signal)
    if(detail&&d>0){
      const idler=add(hub,[.01,-.11,-.042])
      b.tube(add(hub,[0,.049,0]),add(crank,[.067,.087,0]),.006,steel,4)
      b.tube(idler,add(crank,[.067,-.087,0]),.006,steel,4)
      b.tube(hub,idler,.015,graphite,6,.009)
      b.tube(idler,add(idler,[.026,0,0]),.032,steel,8)
      b.tube(add(hub,[0,0,0]),add(hub,[-.034,0,0]),.042,steel,13,.075)
      b.tube(add(crank,[.063,0,0]),add(crank,[.076,0,0]),.097,rim,15)
      for(let i=0;i<5;i++){
        const a=cadence+i*TAU/5
        b.tube(add(crank,[.079,0,0]),add(crank,[.079,.091*sin(a),.091*cos(a)]),.012,steel,4)
      }
    }else if(detail){
      for(const hub of [rear,front]){
        const p=add(hub,[-.051,.067,.043])
        b.box(p,.042,.058,.066,r.braking?'#ed4a27':graphite)
        b.box(add(p,[-.022,.017,0]),.008,.016,.039,tube)
      }
    }
    const pedal=add(crank,[.128*d,sin(cadence)*d*.149,cos(cadence)*d*.149])
    b.tube(add(crank,[.088*d,0,0]),pedal,.018,graphite)
    b.box(pedal,.141,.022,.093,signal)
    const reach=enduro?.417:airBike?.376:.394
    const grip=add(bar,[d*reach*cos(angle),.018,-reach*d*sin(angle)-.048])
    b.tube(bar,grip,.014,rubber)
    stripe(b,bar,grip,.74,1,.025,pants)
    if(detail){
      b.tube(tween(grip,bar,.34),add(grip,[0,-.019,r.braking?.026:.061]),.009,steel,4)
      const cable=add(bar,[d*.16,-.073,.168])
      b.tube(cable,head,.006,rubber,4)
      b.tube(tween(grip,bar,.28),cable,.005,rubber,4)
    }
    const limb=b.n
    b.transform=p=>world(shifted(p))
    const foot=add(pedal,[d*bail*(.146-.082*settle),bail*(.152+d*.071),-.243*bail])
    const ankle=add(foot,[0,.114,-.047]),thigh=add(hip,[.104*d,0,0])
    // Two-link legs bend outwards when the rider loads the suspension
    const knee=hinge(thigh,ankle,.421,.409,[d*(.27+.29*pump),.042,1])
    b.tube(thigh,knee,.112,pants,8,.085)
    stripe(b,thigh,knee,.62,.71,.098,main)
    b.tube(knee,ankle,.079,graphite,8,.049)
    b.oval(knee,.09,.113,.107,rubber,7,4)
    stripe(b,knee,ankle,.53,.81,.065,pants)
    stripe(b,knee,ankle,.8,.92,.063,white)
    const shoe=add(foot,[0,.079,.002])
    b.oval(shoe,.068,.064,.137,main,8,4)
    b.box(add(shoe,[0,-.038,0]),.131,.029,.228,rubber)
    b.box(add(shoe,[0,.004,-.117]),.09,.026,.019,white)
    const shoulder=add(chest,[d*.164,.006,0])
    const hand=add(grip,[d*(.171-.41*settle)*bail,.193*bail,.226*bail])
    const elbow=hinge(shoulder,hand,.303,.286,[d*.86,.027,-.67-pump*.32])
    b.tube(shoulder,elbow,.094,main,9,.072)
    b.oval(shoulder,.094,.089,.099,main,8,4)
    stripe(b,shoulder,elbow,.31,.53,.092,white)
    stripe(b,shoulder,elbow,.58,.69,.086,signal)
    b.tube(elbow,hand,.068,pants,8,.041)
    b.oval(elbow,.075,.077,.075,graphite,7,4)
    stripe(b,elbow,hand,.43,.81,.063,main)
    b.oval(hand,.063,.056,.067,signal,7,4)
    if(detail){
      stripe(b,elbow,hand,.835,.915,.051,white)
      stripe(b,elbow,hand,.916,.955,.049,graphite)
      b.box(add(hand,[0,.031,-.035]),.095,.025,.061,main)
      const handTop=add(hand,[-.042*d,.031,.039])
      b.tube(add(handTop,[0,0,-.027]),add(handTop,[0,r.braking?-.03:-.012,r.braking?.037:.063]),.015,signal,5)
      for(let i=-1;i<=1;i++)b.box(add(hand,[i*.024,.044,.018]),.017,.014,.041,graphite)
      b.box(add(knee,[.083*d,0,0]),.016,.086,.102,main)
      b.box(add(knee,[.094*d,-.01,.006]),.006,.028,.081,white)
      stripe(b,thigh,knee,.12,.172,.111,tube)
      stripe(b,knee,ankle,.286,.344,.078,steel)
      b.box(add(shoe,[0,-.011,-.114]),.102,.024,.017,signal)
    }
    if(person)person.push([limb,b.n])
    b.transform=world
  }
  const body=b.n
  b.transform=p=>world(shifted(p))
  b.oval(hip,.176,.137,.14,pants,10,4)
  const torso=(t,w,l)=>yRing(tween(hip,chest,t),w,l,12)
  b.loft([torso(-.02,.167,.141),torso(.14,.18,.143),torso(.25,.153,.126),torso(.78,.212,.127),
    torso(.97,.219,.121),torso(1.14,.126,.083)],[graphite,main,main,main,white])
  if(detail){
    b.join(torso(.22,.175,.138),torso(.28,.173,.137),signal)
    b.join(torso(.89,.221,.131),torso(.94,.222,.128),pants)
    const p=tween(hip,chest,.35)
    b.transform=v=>world(shifted([v[0]+p[0]+(chest[0]-hip[0])*(v[1]-p[1])/.34,v[1],v[2]]))
    numbers(b,p[1],p[2]-.131,(chest[1]-hip[1])*.49,(chest[2]-hip[2])*.49,white)
    b.transform=p=>world(shifted(p))
    const jersey=(u,t)=>{
      const w=mix(.153,.212,clamp((t-.25)/.53))
      return add(tween(hip,chest,t),[u*w,0,.131*Math.sqrt(1-u*u)])
    }
    // Three stitched mountain stripes across the chest and a waist buckle.
    for(const d of [-1,1]){
      for(let j=0;j<3;j++){
        const y=.83-j*.125
        const at=(u,h)=>jersey(.779*d*u,y-.175*u-h)
        for(let i=0;i<3;i++){
          const left=i/3,right=(i+1)/3
          b.face(at(left,0),at(right,0),at(right,.069),at(left,.069),j===2?signal:white,0,false)
        }
      }
    }
    b.box(add(tween(hip,chest,.216),[0,0,.145]),.076,.038,.018,rubber)
    b.box(add(tween(hip,chest,.216),[0,0,.156]),.032,.016,.008,steel)
  }
  b.tube(chest,headCentre,.081,graphite)
  const nod=clamp(-pitch*.36-.166*pump,-.48,.52)*(1-bail)
  const look=clamp(-r.whip*.51+r.steer*.23,-.63,.63)
  b.transform=p=>{
    const [x,y,z]=sub(p,headCentre)
    const u=z*cos(nod)-y*sin(nod)
    return world(shifted(add(headCentre,[x*cos(look)+u*sin(look),y*cos(nod)+z*sin(nod),u*cos(look)-x*sin(look)])))
  }
  helmet(b,headCentre,main,white,signal,detail)
  b.transform=null
  if(person&&r.m){
    person.push([body,b.n])
    runout(b,r,start,person,side)
  }
}
