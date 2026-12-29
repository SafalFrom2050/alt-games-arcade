import {tau,clamp} from './world.js'
import {BOX,BALL,CAN,CONE,SOFT,EGG,GEM,STAR,HOOP,BAND,TUSK,SHARD,BLOCK} from './mesh.js'
import {clock} from './landmarks.js'
const {sin,cos,PI}=Math
const ink=0x241e41,milk=0xfff6d8,gold=0xffb727,peach=0xff576c,magenta=0xfb3777,cyan=0x4ff5ff,sea=0x277ad0,teal=0x1ac7b2,slate=0x474065,violet=0x6939b2
// Enamel guardians have separate armatures. Anticipation is sampled
// from the very same timer as each attack's collision volume.
export function guardian(b,o,t){
  const {draw:D,beam,push,pop}=b
  const id=o.variant,wind=o.wind||0,dash=clamp(o.move*4),hot=o.hp<=o.max*.5
  const alert=hot?peach:0xffde55
  const c=o.flash?milk:[0,0,0,0xf8801f,0xc36346,0x2754a5,0xe83757,0x7442bc,0x493153][id]
  const cycle=sin(t*(hot?7:4)),nod=.033*cycle-.09*wind
  const glow=o.guard>0?milk:alert
  if(o.guard>0)for(let j=0;j<3;j++){
    D(HOOP,cyan,0,.536,0,1.489,1,1.489,t*3+j*1.06,j*.708,0,2)
  }
  function eyes(x,y,z,s=1){
    for(const k of [-1,1]){
      push(x*k,y,z,k*.115,s)
      D(EGG,ink,0,0,0,.239,.18,.107)
      D(BALL,glow,0,-.004,.063,.112,.098,.04,0,0,0,2)
      D(BALL,milk,-.018,.012,.08,.043,.041,.022,0,0,0,2)
      D(SOFT,ink,0,.079,.044,.251,.064,.063,0,0,k*(.25+.22*wind))
      pop()
    }
  }
  function stud(x,y,z,d=.117){
    D(CAN,ink,x,y,z,d,.074,d,0,PI/2)
    D(CAN,gold,x,y,z+.022,d*.706,.062,d*.706,0,PI/2,0,3)
  }
  if(id===3){
    // Rush Hour. Two linked carriages sway behind the engine.
    for(let j=2;j>=0;j--){
      const wave=j?sin(t*5-j)*.123*(1-dash):0
      push(wave*j,.414+nod*.44+.032*sin(t*8-1.83*j),.041-j*.754,wave,1,-wind*.086+dash*.162)
      D(BLOCK,ink,0,-.237,0,.858,.17,.757)
      D(SOFT,c,0,-.026,0,.839,.535,.746,0,0,0,3)
      D(BLOCK,ink,0,.113,.027,.852,.242,.72)
      D(BLOCK,j?gold:c,0,.254,0,.879,.101,.762)
      for(const s of [-1,1]){
        for(const k of [-1,1]){
          push(s*.406,-.243,k*.203,0,1,t*(dash?27:6))
          D(CAN,ink,0,0,0,.316,.128,.316,0,0,PI/2)
          D(CAN,gold,s*.047,0,0,.225,.067,.225,0,0,PI/2)
          D(BOX,peach,s*.085,0,0,.04,.206,.042)
          pop()
        }
        for(let i=-1;i<=1;i++)D(BOX,cyan,s*.43,.118,i*.208,.017,.137,.128,0,0,0,2)
      }
      if(!j){
        D(BLOCK,ink,0,-.181,.393,.941,.152,.167)
        for(let i=-3;i<=3;i++)D(BOX,i%2?ink:gold,i*.12,-.181,.479,.104,.123,.053,0,0,-.47)
        eyes(.177,.093,.367,1.03)
        for(let k=-1;k<=1;k++)D(CAN,glow,k*.097,-.064,.382,.061,.05,.061,0,PI/2,0,2)
        D(CAN,ink,0,.351,-.114,.263,.201,.263)
        D(CAN,c,0,.478,-.114,.373,.11,.373)
        D(BLOCK,ink,0,.372,.286,.467,.162,.139)
        D(BOX,glow,0,.373,.361,.412,.137,.059,0,0,0,22)
        for(let i=0;i<4;i++){
          const a=(t*1.17+i*.25)%1
          D(GEM,i%2?milk:0xb8a6ce,sin(i)*.074,.587+a*.27,-.129-a*.6,.202*(1-a),.171,.26*(1-a))
        }
      }
      pop()
    }
  }else if(id===4){
    push(0,.558+nod,0)
    D(EGG,ink,0,-.071,0,.899,.916,.761)
    D(EGG,c,0,.11,-.007,1.01,.712,.764,0,0,0,1)
    D(EGG,milk,0,-.119,.122,.803,.696,.634)
    clock(b,0,-.191,.425,t*4,.226)
    for(const s of [-1,1]){
      D(TUSK,c,s*.384,.351,-.054,.232,.441,.22,0,0,-s*.607)
      D(CAN,gold,.215*s,.155,.306,.458,.092,.458,0,PI/2)
      D(CAN,ink,.215*s,.155,.361,.37,.079,.37,0,PI/2)
      D(BALL,glow,.18*s,.149,.423,.182,.239,.045,0,0,0,2)
      D(BALL,ink,.18*s,.14,.449,.082,.151,.032)
      D(BALL,milk,.154*s,.187,.462,.06)
      D(EGG,c,.217*s,.336,.412,.551,.12,.15,0,0,s*.289)
      push(.391*s,.072,0,.22*s,1,0,s*(.52+.32*cycle+wind*.698))
      for(let j=0;j<4;j++){
        D(TUSK,j%2?gold:c,(.041+.142*j)*s,-.253+j*.085,-.028*j,.269,.691,.233,-.11,PI,-s*.27)
        stud((.041+.142*j)*s,-.196+j*.085,.096-j*.028,.099)
      }
      pop()
      for(let j=-1;j<=1;j++)D(TUSK,gold,.235*s+.073*j,-.482,.128,.089,.212,.101,0,2.52)
    }
    D(SHARD,gold,0,.06,.449,.154,.236,.186)
    D(BAND,gold,0,.47,-.1,.321,1,.321,0,PI/2)
    pop()
  }else if(id===5){
    // Riptide. White patches and tail lobes remain visible from overhead.
    push(0,.424+nod,0,0,1,.123*cycle-.32*wind+.193*dash)
    D(EGG,ink,0,0,-.074,.978,.779,1.48,0,0,0,3)
    D(EGG,c,0,.054,.09,.972,.764,1.242,0,0,0,3)
    D(EGG,milk,0,-.163,.127,.887,.512,1.242)
    D(EGG,ink,0,-.088,.56,.745,.111,.458)
    for(let i=-3;i<=3;i++)D(CONE,milk,i*.079,-.075,.764-.071*Math.abs(i)/3,.061,.113,.059,0,0,PI)
    D(TUSK,ink,0,.465,-.141,.208,.586,.368)
    D(TUSK,cyan,.043,.467,-.196,.063,.52,.334,0,0,0,2)
    eyes(.256,.061,.619,.936)
    for(const s of [-1,1]){
      D(EGG,milk,s*.398,.171,.246,.168,.167,.397,-s*.48,0,-s*.286)
      D(TUSK,c,s*.665,-.162,.067,.241,.746,.412,0,PI,-s*(1.184+cycle*.385))
      D(BAND,gold,s*.461,-.098,.061,.403,1,.426,0,0,PI/2)
    }
    push(0,0,-.591,0,1,cycle*.378)
    D(CONE,c,0,0,-.166,.537,.801,.539,0,-PI/2)
    for(const s of [-1,1]){
      D(EGG,ink,.28*s,0,-.421,.726,.163,.376,s*.535)
      D(EGG,milk,.28*s,.03,-.432,.642,.144,.185,s*.535)
    }
    pop();pop()
  }else if(id===6){
    push(0,.522+nod,0)
    D(EGG,c,0,0,0,.814,.913,.753,0,0,0,1)
    D(BALL,gold,0,-.072,.238,.75,.739,.51)
    D(EGG,c,0,.267,.04,.888,.659,.808)
    for(let j=-2;j<=2;j++)D(TUSK,[sea,gold,peach,gold,sea][j+2],.119*j,.603,-.079,.163,.534-.077*Math.abs(j),.172,0,-.421,-.342*j)
    for(const s of [-1,1]){
      D(BALL,milk,.198*s,.253,.315,.416,.449,.297)
      for(let j=0;j<2;j++)D(TUSK,ink,s*.167+.099*j,-.433,.093,.107,.257,.09,0,2.687)
      push(.365*s,.127,-.032,s*.329,1,0,s*(cycle*.425+wind*.741))
      D(EGG,c,s*.301,.049,0,.769,.326,.302,0,0,.262*s)
      for(let j=0;j<6;j++){
        const col=[teal,teal,sea,gold,gold,c][j]
        D(TUSK,col,(.274+.105*j)*s,-.214+.091*j,0,.198,.87,.241,0,PI,-s*(.32+j*.148))
        D(BALL,milk,(.16+.113*j)*s,-.093+.063*j,.103,.066)
      }
      pop()
    }
    eyes(.208,.286,.426,.96)
    D(TUSK,gold,0,.107,.527,.36,.48,.329,0,1.876)
    D(TUSK,ink,0,-.003,.679,.191,.28,.169,0,2.73)
    for(let i=-1;i<=1;i++)D(TUSK,i?teal:gold,.131*i,-.326,-.52,.259,1.031,.211,0,4.37,i*.27)
    pop()
  }else if(id===7){
    push(0,.471+nod,0,0,1,cycle*.152)
    D(SHARD,c,0,0,-.109,1.04,.831,1.573)
    D(EGG,ink,0,0,.127,.909,.513,1.027,0,0,0,3)
    D(EGG,milk,0,-.108,.124,.78,.327,1.117)
    D(SHARD,gold,0,.3,.027,.524,.39,.962)
    D(SHARD,cyan,0,.356,.057,.409,.402,.743,0,0,0,2)
    eyes(.213,.056,.559,.878)
    D(CAN,gold,0,-.025,.62,.224,.147,.224,0,PI/2)
    D(BALL,wind>.5?milk:peach,0,-.025,.724,.142+wind*.17,.142+wind*.17,.144,0,0,0,2)
    for(const s of [-1,1]){
      push(.36*s,0,0,0,1,0,s*(cycle*.352+wind*.62))
      for(let j=0;j<5;j++){
        const x=s*(j*.226+.114)
        D(SHARD,j%2?violet:c,x,.052,-j*.119,.467,.329-j*.039,1.39-j*.219)
        D(SHARD,j%2?cyan:gold,x,.134,-j*.119,.36,.295-j*.046,1.077-j*.187,0,0,0,2)
      }
      pop()
      D(TUSK,gold,.37*s,.116,.486,.111,.416,.169,0,1.349,-s*.27)
    }
    let x=0
    for(let j=0;j<8;j++){
      const dx=.316*sin(t*6-j*.42)*j/8
      beam(j%2?gold:c,x,.022,-.573-.157*j,dx,.022,-.73-.157*j,.146-.009*j,CAN)
      x=dx
    }
    D(SHARD,cyan,x,.022,-1.889,.132,.195,.433,0,0,0,2)
    pop()
  }else{
    const lava=hot?0xff8530:0xff4537
    for(const s of [-1,1]){
      const foot=.047*(1+s*cycle)
      D(BLOCK,ink,s*.284,.122+foot,0,.448,.236,.501)
      D(GEM,c,s*.255,.33+foot,0,.469,.411,.468)
      D(BLOCK,lava,s*.284,.193+foot,0,.462,.051,.533,0,0,0,2)
    }
    push(0,.618+nod*.718,0)
    D(GEM,lava,0,0,0,1.046,.872,.889,0,0,0,2)
    D(BLOCK,c,0,.01,0,1.077,.559,.832)
    D(BLOCK,c,0,.364,0,.713,.356,.652)
    D(GEM,ink,0,.143,.331,.887,.417,.344)
    D(SHARD,lava,0,-.139,.431,.283,.39,.196,t,0,0,2)
    eyes(.187,.159,.473,1.184)
    for(const s of [-1,1]){
      D(TUSK,slate,.378*s,.421,-.163,.245,.437,.254,0,-.182,-s*.417)
      D(SHARD,glow,.389*s,.584,-.224,.143,.329,.151,0,-.182,-s*.417,2)
      push(.51*s,.154,.003,0,1,-wind*1.832-cycle*.214,s*(.171+.511*wind))
      D(GEM,ink,.108*s,-.051,0,.682,.651,.693)
      D(SHARD,lava,.137*s,.114,.209,.351,.566,.292)
      D(BLOCK,lava,.221*s,-.283,.118,.448,.373,.469,0,0,0,2)
      D(BLOCK,c,.244*s,-.466,.172,.56,.387,.588)
      for(let i=-1;i<=1;i++)D(GEM,slate,.233*s+i*.166,-.52,.428,.221,.281,.261)
      pop()
      for(let j=-1;j<=1;j++)D(SHARD,lava,s*(.317+.104*j),-.098+j*.05,.431,.073,.225,.124,0,0,-s*.416,2)
    }
    pop()
  }
}
