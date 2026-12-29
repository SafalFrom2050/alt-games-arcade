import {clamp,skins,tau} from './world.js'
import {BOX,BALL,CAN,CONE,SOFT,EGG,GEM,STAR,HOOP} from './mesh.js'
import {BAND,TUSK,SHARD,SILK,CAPE} from './mesh.js'
import {guardian} from './guardians.js'
const ink=0x22203c,milk=0xfff8dc,peach=0xff6377,gold=0xffb62d
const {sin,cos,PI}=Math
// The hem follows the gait and lift. The shader animates the fabric and
// projects the same surface into the reflection and shadow passes.
function cape(b,t,level,run,lean,lift){
  const {draw:D}=b
  const base=level>=9?0x763dec:level>=6?0x3985ce:0xf94446
  const trim=level>=9?0xffca3b:level>=6?0xc0edff:0xffbf41
  D(CAPE,base,0,.192,-.119,.703,.309,.736+.049*run,.168*lean,.076+.155*run+.218*lift+.023*sin(t*4),-.134*lean,60)
  for(const s of [-1,1]){
    D(SILK,base,.251*s,.119,.006,.247,.19,.261,0,0,0,1)
    D(STAR,trim,.273*s,.107,.137,.131,.04,.131,s*.33,PI/2,0,2)
  }
}
// Mochi's local origin is between the heels. The fins, scarf and tail lag the gait.
export function mochi(b,g,t,home=false,wild=null){
  const {draw:D,push,pop,blob,beam}=b,p=g.p
  const [name,body,stripe,fin,cream]=skins[wild?.racer?(g.skin===1?4:1):wild?1+wild.variant:g.skin]
  const stage=wild?.racer?(wild.h<8?2:wild.h<16?3:4):wild?2:p.stage
  const moving=wild?.racer&&g.race.countdown?0:wild?.69:home?0:p.speed,phase=wild?t*8:p.stride
  const lift=wild?wild.y/wild.h:p.y/p.size,breath=sin(t*3.75)
  const a=sin(phase)*moving,hop=Math.abs(a)*.059+breath*.012
  const size=wild?wild.h:p.size
  const shock=wild?0:Math.sin(p.land*Math.PI/.21)
  const scale=size*(wild?clamp(1-wild.spawn):1+p.grow*.06*sin((1-p.grow)*13))
  const bite=wild?0:clamp(Math.max(p.munch*5,p.breath*1.9,p.reach*3))
  const animal=wild||p
  const yaw=wild?animal.yaw:p.face
  const glow=wild?animal.flash>0:p.hurt>0&&sin(p.hurt*26)>0
  const fur=glow?0xffdda4:body
  const eyes=Math.max(.09,Math.min(1,Math.abs((t+1.1)%3.7-1.8)*14))
  const flared=!wild&&p.breath>0
  const headgear=flared?[0xffbc1c,0x51ffd6,0xd591ff][p.power]:fin
  const mat=wild?GEM:BALL
  const swim=wild?0:p.water*(1-clamp(lift*4))
  const sink=(Math.min(size*.31,2.19)+.69)*swim
  blob(animal.x,.055-.81*swim,animal.z,size*1.21,size*.97,.53-lift*.56)
  push(animal.x,lift*size-sink,animal.z,yaw,scale,moving*.06+swim*.101,a*.055-(wild?0:p.lean*.092))
  // Connect the wagging segments even at full bend.
  let last
  for(let i=0;i<8;i++){
    const f=i/7,x=sin(t*4-f*2.7)*(.045+f*.175)+f*.24
    const y=.235-f*.105+.15*f**4+.03*breath+lift*.43+.11*swim
    const z=-.18-f*(.55+.044*stage),w=.24-f*.142
    const shade=i===7?headgear:i===6?stripe:fur
    if(last)beam(shade,last.x,last.y,last.z,x,y,z,w*.97,CAN,1)
    last={x,y,z}
    D(mat,shade,x,y,z,w,w,w+.065,0,0,0,1)
    if(i%2===0)D(TUSK,headgear,x,y+w*.51,z,w*.61,w*.72,w*.54,0,-.24)
    if(stage>=4&&i<7)for(let s of [-1,1])D(BALL,stripe,x+s*w*.411,y+w*.199,z,.038,.036,.064)
    if(stage>=6&&i>5)for(let s of [-1,1])D(TUSK,fin,x+s*.071,y+.021,z,.092,.275,.103,s*.431,-1.03,-s*.514)
  }
  for(const s of [-1,1]){
    const f=Math.max(0,a*s)
    push(.164*s,.128+f*.112+lift*.095,.034+a*s*.123,s*.1,1,a*s*.44)
    D(mat,stripe,0,.016,0,.221,.256,.263)
    D(mat,fur,0,-.023,.039,.235,.203,.286)
    for(let j=-1;j<=1;j++)D(CONE,milk,.06*j,-.053,.168,.066,.079,.069,0,1.62)
    pop()
  }
  push(0,.331+hop-.043*shock,0,0,1,a*.037)
  D(wild?mat:SILK,fur,0,.015,0,.565,.563-.082*shock,.515,0,0,0,1)
  D(wild?mat:SILK,cream,0,-.034,.093,.458,.433,.384,0,0,0,1)
  for(let i=-1;i<=1;i++)D(BALL,0xf9bd77,.062*i,-.066,.281-.012*Math.abs(i),.035,.024,.015)
  for(let i=0;i<3;i++)D(CONE,headgear,0,.195-i*.105,-.258,.166,.237,.14,0,-1.22)
  for(const s of [-1,1]){
    const reach=!wild&&p.reach>.08||lift>.1
    const swing=reach?1.26:flared?.96:swim>.6?sin(t*7+s)*1.02:-a*s*.76-.17
    push(.237*s,.11,.018,0,1,-swing,s*(.39+lift))
    D(mat,fur,.014*s,-.081,0,.156,.277,.191)
    D(mat,fur,.02*s,-.183,.019,.174,.145,.189)
    for(let i=-1;i<=1;i++)D(CONE,cream,.019*s+i*.042,-.235,.069,.053,.062,.058,0,2.55)
    if(stage>2){
      D(CAN,gold,.016*s,-.119,0,.189,.061,.219,0,0,0,3)
      D(BAND,0xffcf52,.016*s,-.097,0,.2,.193,.226,0,0,0,3)
    }
    if(stage>=5)D(GEM,fin,.108*s,-.116,.025,.067,.079,.058)
    pop()
    if(stage>=3)for(let i=0;i<3;i++){
      const u=.12*i
      D(TUSK,headgear,s*(.31+u*.63),.19-u*.57,-.17,.113,.292-u*.35,.215,s*-.51,-.68,-s*(.68+u+sin(t*6)*.11))
      if(stage>=6){
        const yaw=s*(.51+u)
        D(SHARD,stripe,s*(.457+u),.119+u,-.292,.162,.548-u*.41,.119,yaw,-.733,-s*(.96+u+sin(t*5)*.11))
        D(SHARD,0x76ffef,s*(.561+u),.166+u,-.313,.117,.258-u*.31,.119,yaw,-.733,-s*1.15,2)
      }
    }
  }
  D(BALL,0xff4c41,0,.176,0,.585,.148,.512)
  D(BALL,gold,-.234,.171,.118,.143)
  if(!wild&&g.cape)cape(b,t,g.cape,moving,p.lean,lift)
  // Two overlapping tails trail the turn, downstroke and jump.
  for(let j=0;j<2;j++){
    let x=-.201,y=.183,z=-.136
    for(let i=0;i<5;i++){
      const dx=x-(.056+.027*j)*(.6+.41*cos(t*4-i*.64))*(1-.54*moving)
      const dy=y-.024+.043*sin(t*5-i*.716+j*.88)+.036*moving
      const dz=z-.072-.037*moving
      beam(i===3?gold:j?0xff4e45:0xc82047,x,y,z,dx,dy,dz,.081-i*.006,SOFT,1)
      x=dx;y=dy;z=dz
    }
  }
  push(0,.378+breath*.009-.11*shock+.023*bite,.055,home?sin(t*1.66)*.11:-a*.08,1,-.08-.13*bite+breath*.043,a*-.08+sin(t*1.74)*.04)
  const width=.823-stage*.015
  D(wild?SOFT:EGG,fur,0,0,0,width,.588,.647,0,0,0,1)
  D(wild?BALL:SILK,cream,0,-.133,.126,.722,.35,.469)
  for(const s of [-1,1]){
    // Axolotl crown, soft red outer petals with a hot golden inner rib.
    for(let i=-1;i<=1;i++){
      const rot=-s*(1.36-i*.62+.085*sin(t*5+i)+.1*lift)
      push(s*.306,.047+i*.074,-.07,0,1,-.27,rot)
      D(mat,headgear,0,.126,0,.125,.355+stage*.011,.118,0,0,0,1)
      D(BALL,0xffb653,0,.094,.038,.057,.265,.061)
      pop()
    }
    // Horn and collar use one pivot on the crown. Keep their bases joined
    // when the view rises from the sidewalk to the roofs.
    const horn=.141+stage*.029
    push(s*.204,.212,-.022,0,1,-.162,-s*(.427+stage*.032))
    D(TUSK,cream,0,horn*.5,0,.142,horn,.142)
    if(stage>=2){
      D(CAN,gold,0,.042,-.004,.148,.068,.148,0,0,0,3)
      D(BAND,0xffdd62,0,.074,-.003,.159,.208,.159,0,0,0,3)
    }
    pop()
    push(.214*s,.024,.277,.385*s)
    D(EGG,ink,0,0,.002,.135,.176*eyes,.068,0,0,0,3)
    if(eyes>.37){
      D(BALL,0x7d385c,0,-.037,.028,.093,.065*eyes,.026)
      D(BALL,ink,0,-.011,.033,.09,.079*eyes,.026)
      D(BALL,0xffffff,-.018,.03,.035,.045,.056*eyes,.018,0,0,0,2)
      D(BALL,0xffeaba,.021,-.032,.042,.021,.021,.009)
    }
    D(BALL,peach,.059*s,-.088,-.004,.124,.056,.038)
    for(let j=-1;j<=1;j++)D(BALL,0xffab94,.059*s+.023*j,-.088,.016,.012,.023,.013,0,0,-.331)
    if(stage>2||wild)D(BALL,stripe,0,.112,0,.154,.044,.055,0,0,s*.36)
    pop()
    for(let j=0;j<3;j++)D(BALL,stripe,.385*s,.114-.059*j,.054-.071*j,.04,.054,.1,0,.43)
    D(BALL,stripe,.049*s,-.044,.326,.022,.026,.016,0,0,-s*.4)
  }
  const jaw=(home?.47:0)+.72*bite+.1*(1+breath)
  D(BALL,ink,0,-.129,.356,.199+.04*jaw,.055+.128*jaw,.024)
  D(BALL,peach,0,-.141-jaw*.031,.365,.106,.018+.043*jaw,.019)
  for(const s of [-1,1]){
    D(CONE,milk,.071*s,-.124+.035*jaw,.374,.041,.047,.023,0,PI)
    beam(ink,.082*s,-.119,.353,.121*s,-.093,.339,.018,CAN)
  }
  for(let i=-1;i<=1;i++)D(BALL,headgear,i*.089,.207+.012*(i===0),.238-.013*Math.abs(i),.062,.093,.047,0,-.61,i*-.59)
  if(stage>=1)for(let j=0;j<3;j++)D(CONE,headgear,0,.278-j*j*.024,-.054-j*.116,.148,.128+.033*stage,.153,0,-.28-.3*j)
  if((!wild&&g.visor)||wild?.racer){
    D(BAND,ink,0,.056,-.023,width*1.042,.356,.674,0,.13)
    D(BOX,gold,0,.011,.348,.227,.036,.044)
    for(const s of [-1,1]){
      push(.208*s,.033,.349,s*.451)
      D(BAND,ink,0,0,0,.311,.428,.259,0,PI/2,0,1)
      D(BAND,wild?.racer?0xff5e53:gold,0,0,.023,.288,.406,.237,0,PI/2,0,3)
      D(BOX,milk,-.052,.036,.047,.007,.069,.008,0,0,-.576,2)
      pop()
    }
  }
  if(stage>=5||wild&&!wild.racer){
    for(let i=-1;i<=1;i++)D(CONE,gold,.12*i,.318,.06,.136,.203-.056*Math.abs(i),.128,0,.1,-i*.42)
    D(GEM,0xff5355,0,.283,.149,.094)
    if(stage===6){
      D(BAND,gold,0,.422,-.067,.661,.338,.59,0,-.29,0,3)
      for(let j=0;j<7;j++){
        const u=t*.816+j*tau/7
        D(SHARD,j%2?0x68ffed:gold,sin(u)*.311,.534+.035*sin(t*6+j),cos(u)*.284-.083,.088,.181,.091,u,0,0,2)
      }
    }
  }
  pop();pop();pop()
}
export function machine(b,o,t){
  const {draw:D,beam,push,pop,blob}=b
  const k=o.type==='boss',c=o.flash?milk:k?[0xf7473e,0xac52df,0x159591][o.variant]:0x566682
  const h=o.h*clamp(1-o.spawn),a=o.yaw
  blob(o.x,.052,o.z,h*1.8,h*1.38)
  push(o.x,o.y,o.z,a,h,0,o.stun?.072*sin(t*45):0)
  if(k&&o.variant>=3){
    guardian(b,o,t)
  }else if(o.type==='tank'){
    for(const s of [-1,1]){
      D(SOFT,ink,s*.5,.209,0,.431,.422,1.76)
      for(let i=-2;i<=2;i++)D(CAN,0x6c7594,s*.716,.205,i*.305,.263,.056,.263,0,0,PI/2)
    }
    D(SOFT,c,0,.434,0,1.28,.35,1.58)
    D(BOX,gold,0,.437,.79,.43,.096,.045)
    D(SOFT,c,0,.744,0,.945,.487,.92)
    D(CAN,ink,0,.735,.96,.156,1.23,.156,0,PI/2)
    D(CAN,peach,0,.735,1.51,.211,.254,.211,0,PI/2)
  }else if(o.type==='copter'){
    D(EGG,c,0,.46,0,1.06,.94,1.95)
    D(BALL,ink,0,.55,.605,.915,.724,1,0,0,0,3)
    D(CONE,c,0,.65,-1.31,.4,2.43,.4,0,-PI/2)
    D(BOX,peach,0,.94,-2.13,.066,.8,.376,0,-.43)
    D(BOX,ink,0,1.15,0,3.7,.052,.151,t*33)
    D(CAN,gold,0,1,0,.21,.36,.21)
    for(const s of [-1,1])D(BOX,ink,.42*s,-.04,0,.083,.143,1.64)
  }else{
    // Enamel clockwork guardians, each with its own leg / wing rig.
    const moth=o.variant===1,crab=o.variant===0
    push(0,.466+.032*sin(t*4),0)
    D(BALL,ink,0,0,0,.912,.792,.811)
    D(EGG,c,0,.083,-.086,.974,.787,.808,0,0,0,3)
    D(SOFT,ink,0,.045,.321,.778,.357,.244)
    D(GEM,gold,0,-.213,.39,.223,.23,.1)
    for(let i=-1;i<=1;i++)D(CAN,milk,i*.114,-.042,.441,.045,.02,.045,0,PI/2)
    for(const s of [-1,1]){
      D(BALL,gold,s*.19,.084,.451,.181,.081,.059,0,0,s*.29,2)
      D(CONE,gold,s*.252,.443,0,.151,.353,.159,0,.21,-s*.4)
      for(let j=-1;j<=1;j++){
        const v=.049*sin(t*8+s*j*2)
        beam(ink,s*.31,-.078,j*.21,s*.625,-.02+v,j*.331,.107,CAN)
        beam(c,s*.625,-.02+v,j*.331,s*.83,-.441+v,j*.512,.167,CONE)
      }
      if(moth){
        push(s*.32,.132,-.2,s*sin(t*6)*.59)
        for(const j of [-1,1]){
          const w=j>0?1.18:.78
          D(EGG,ink,s*.55,.3*j,0,w,.615,.115,0,0,s*j*.51)
          D(BALL,c,s*.59,.3*j,.04,w*.9,.51,.131,0,0,s*j*.51)
          D(BALL,0xff7d99,s*.73,.39*j,.089,.323,.327,.089)
          D(BALL,gold,s*.73,.39*j,.126,.184,.183,.068)
        }
        pop()
      }else if(crab){
        push(.675*s,.099+.065*sin(t*4+s),.4)
        D(BALL,c,0,0,0,.532,.556,.584)
        for(let j of [-1,1])D(CONE,gold,j*.19,.163,.16,.226,.428,.27,0,.57,j*.37)
        pop()
      }else{
        D(HOOP,gold,s*.427,0,0,1.1,1,1.1,0,0,PI/2,2)
        D(CAN,c,s*.412,0,0,.922,.22,.922,0,0,PI/2)
        for(let i=0;i<8;i++){
          const u=t*2+i*tau/8
          D(GEM,gold,s*.54,cos(u)*.409,sin(u)*.409,.129)
        }
      }
    }
    if(crab){D(CAN,ink,0,.493,0,.43,.082,.43);D(BALL,gold,0,.57,0,.152)}
    if(o.variant===2)D(STAR,gold,0,.531,.272,.49,.073,.49,0,PI/2,0,2)
    pop()
  }
  pop()
}
