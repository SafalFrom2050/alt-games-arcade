import {tau} from './world.js'
import {BOX,BLOCK,BALL,CAN,CONE,EGG,ROOF,SOFT,TUSK,HOOP,GEM,SHARD,STAR,BAND} from './mesh.js'
const {sin,cos,PI}=Math
const white=0xfff5d8,ink=0x282343,red=0xfa3748,teal=0x00969e,rose=0xfb548b,
  gold=0xffac22,lemon=0xffe34e,sea=0x2477ac,aqua=0x46ffe9,glass=0x1d4d69
const colors=[red,teal,gold,sea,rose,lemon]
// Trim and animated parts are only emitted when they can be seen.
function ferry(b,c,large,t,lod){
  const {draw:D,push,pop,beam}=b
  push(0,0,0,0,large?1.4:1,.033*sin(t*3.3),.032*cos(t*1.9))
  D(ROOF,glass,0,.29,0,3.51,1.69,8.96,0,PI)
  D(BLOCK,c,0,1.07,0,3.55,.66,8.95)
  D(BLOCK,white,0,1.53,-.3,3.28,.37,7.71)
  D(BLOCK,glass,0,2.24,-.41,3.01,1.04,6.27,0,0,0,3)
  D(BLOCK,white,0,2.91,-.41,3.42,.29,6.56)
  D(BOX,c,0,3.28,-1,1.14,.63,.94)
  if(lod||large){
    for(let i=-2;i<=2;i++)D(BOX,white,0,2.24,i*1.09-.448,3.07,1.1,.14)
    for(const s of [-1,1]){
      for(let i=-1;i<=1;i++)D(BAND,red,s*1.728,1.199,i*2.778,.81,1,.81,0,0,PI/2)
      beam(white,s*1.369,1.96,2.66,s*.74,1.952,4.29,.07)
      if(large)for(let j=-3;j<=3;j++)D(BOX,white,s*1.759,1.079,j*1.14,.073,.625,.54,0,-.27)
      D(BALL,white,s*1.019,2.981,2.81,.332,.3,.321,0,0,0,2)
    }
    D(CAN,ink,0,3.741,.831,.114,2.3,.114)
    D(BOX,large?rose:c,.419,4.484,.824,.92,.542,.202)
  }
  for(const s of [-1,1])D(EGG,0xbefaff,s*1.787,-.093,-2.7,.57+.23*sin(t*4),.396,7.699,-s*.13,0,0,2)
  pop()
}
function node(b,o,t,lod){
  const {push,pop,beam,draw:D}=b
  const k=o.kind
  if(k==='ferry'){ferry(b,rose,true,t,true);return}
  if(k==='race'){
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)D(CAN,colors[j],s*5.84,.78+j*1.5,0,1.41,1.5,1.41)
      for(let i=0;i<8;i++)D(TUSK,colors[i%6],s*(4.76+i*.226),9.11,0,.738,4.6,.993,0,0,-s*(.122*i+.14))
      for(let j=0;j<2;j++)D(BOX,lemon,s*4.93,5.86+j*.65,.94,2.34,.682,.338,0,0,s*(j?.52:-.52),2)
    }
    D(BLOCK,rose,0,9.33,0,12.4,1.763,1.58)
    D(BOX,teal,0,10.41,0,13,.599,1.846)
    for(let i=0;i<=o.variant;i++)D(STAR,lemon,(i-o.variant*.5)*2.24,9.63,.873,2.44,.561,2.44,0,PI/2,0,2)
  }else if(k==='bell'){
    D(BLOCK,0xba6041,0,2.12,0,7.86,4.25,7.86,0,0,0,4)
    D(BOX,white,0,4.8,0,8.4,1.13,8.4)
    for(const s of [-1,1])for(const j of [-1,1])D(CAN,0xe0a85e,s*3.5,8,j*3.5,.95,5.46,.95)
    D(ROOF,glass,0,12,0,9.1,3.86,9.1)
    D(CONE,gold,0,14.6,0,1.17,2.18,1.17)
    push(0,10.87,0,0,1,.087*sin(t*3))
    D(BALL,gold,0,-2.09,0,4.27,4.31,4.27,0,0,0,3)
    D(CAN,gold,0,-3.41,0,4.33,1.7,4.33)
    D(CAN,lemon,0,-4,0,5.2,.65,5.2,0,0,0,2)
    D(BALL,ink,0,-4.49,0,1.21)
    pop()
  }else if(k==='vent'){
    for(let j=0;j<14;j++){
      const a=tau*j/14,h=2.1+.79*sin(j*6.72)
      D(SHARD,0x4d4563,5.3*sin(a),h*.25,5.3*cos(a),3.7,h*2,3.1,a,.51)
      D(SHARD,red,4.9*sin(a),h*.41,4.9*cos(a),1.18,h,2.3,a,.21,0,2)
    }
    D(CAN,0xff4c21,0,.271,0,10,.521,10,0,0,0,2)
    D(HOOP,lemon,0,.569,0,7.533,1,7.533,0,0,0,2)
    for(let i=0;i<9;i++){
      const age=(t*.55+i*.728)%1
      D(GEM,i%2?gold:red,3*sin(i*5),1+age*9,2.97*cos(i*5),.764*(1-age),1.27*(1-age),.764,t,0,0,2)
    }
  }else if(k==='mirror'){
    D(BLOCK,white,0,.57,0,9,1.15,9)
    D(CAN,gold,0,3.47,0,1.36,6.45,1.36)
    push(0,6.67,0,.6*sin(t*.76+o.variant),1,-.41)
    D(CAN,gold,0,0,0,9.45,1.076,9.45,0,PI/2)
    D(CAN,0x60e9ff,0,0,.64,8.609,.45,8.609,0,PI/2,0,3)
    for(let i=0;i<8;i++)D(BOX,white,0,0,.89,.164,8.52,.25,0,0,i*PI/8)
    D(STAR,lemon,0,0,1.26,4.34,.54,4.34,0,PI/2,0,2)
    pop()
  }else{
    D(BLOCK,ink,0,1.21,0,9.7,2.43,8.84,0,0,0,4)
    for(const s of [-1,1]){
      D(CAN,glass,s*2.9,5,0,2.119,6,2.119)
      for(let j=0;j<6;j++)D(CAN,rose,s*2.9,3.14+j,0,2.69,.42,2.69,0,0,0,2)
      D(BALL,0xb1eaff,s*2.9,8.6,0,2.66,2.43,2.66,0,0,0,2)
    }
    D(SHARD,0x7349c8,0,5.94,0,5.1,8.19,5.1,t*.513)
    D(SHARD,aqua,0,5.85,2.14,2.63,6.7,1.569,t,0,0,2)
    D(BOX,aqua,0,1.221,4.424,7,.514,.3,0,0,0,2)
  }
}
export function fixture(b,o,t,city,lod){
  const {draw:D,beam,push,pop}=b
  const c=colors[o.variant%6],k=o.type
  if(k==='node')node(b,o,t,lod)
  else if(k==='barge')ferry(b,c,false,t,lod)
  else if(k==='express'){
    const bus=city===4,tram=city===1||city===5||city===8
    const paint=bus?red:tram?teal:city===3?gold:c
    D(BLOCK,paint,0,1.86,0,2.44,3.118,6.89)
    for(let i=0;i<(bus?2:1);i++)D(BLOCK,glass,0,(bus?1.46:2.22)+i*1.289,0,2.52,bus?.889:1.49,6.942,0,0,0,3)
    D(BLOCK,bus?red:white,0,3.496,0,2.56,.217,6.977)
    if(lod){
      for(const s of [-1,1]){
        for(let j of [-1,1])D(CAN,ink,s*1.17,.44,j*2.278,.93,.3,.93,0,0,PI/2)
        D(BALL,white,s*.791,.78,3.459,.329,.25,.127,0,0,0,2)
        D(BOX,paint,s*1.246,1.97,2.17,.254,2.83,1.13)
      }
      for(let j=-2;j<=2;j++)D(BOX,paint,0,2.029,j*1.26,2.55,2.82,.126)
      if(tram)for(let j of [-1,1])beam(ink,0,3.6,j*.925,0,4.84,0,.113)
      D(BOX,teal,0,3.1,3.49,1.27,.415,.135,0,0,0,10+city*4)
    }
  }else if(k==='wheel'){
    const color=city===4?white:city===3?rose:red
    for(const s of [-1,1])for(let j of [-1,1])beam(white,s*4.9,0,j*2.8,0,15,j*1,1.05)
    push(0,15,0,0,1,0,t*.11)
    D(HOOP,color,0,0,0,25.89,1,25.89,0,PI/2,0,2)
    D(HOOP,white,0,0,.14,23.13,1,23.13,0,PI/2)
    D(CAN,gold,0,0,0,3.627,2.352,3.627,0,PI/2)
    for(let i=0;i<18;i++){
      const a=i*tau/18
      beam(color,sin(a)*1.2,cos(a)*1.2,0,sin(a)*12.8,cos(a)*12.8,0,.19)
      push(sin(a)*12.914,cos(a)*12.914,0,0,1,0,-t*.11)
      D(BLOCK,glass,0,-.772,0,2.398,1.78,2.11)
      D(BLOCK,city===4?white:colors[i%6],0,-1.556,0,2.51,.75,2.223)
      D(BLOCK,city===4?0xa9f6ff:colors[i%6],0,.2,0,2.58,.411,2.36,0,0,0,2)
      pop()
    }
    pop()
  }else if(k==='silo'){
    const rust=city===8?0x6f5973:0xbd6043
    D(CAN,white,0,4.192,0,5.47,8.39,5.47)
    D(CONE,rust,0,9,0,5.77,1.89,5.77)
    for(let j=0;j<4;j++)D(CAN,j===2?gold:rust,0,1+j*2,0,5.58,j===2?1.32:.286,5.58)
    if(lod)D(STAR,ink,0,5,2.792,1.707,.296,1.707,0,PI/2)
  }else if(k==='crane'){
    for(const s of [-1,1])for(const j of [-1,1])beam(gold,s*4,0,j*3.6,s*.96,19,j*1.22,.76)
    for(let i=0;i<5;i++){
      D(BOX,sea,0,1.29+i*4,0,7.552-i*1.1,.47,6.96-i*.99)
      if(lod)for(const s of [-1,1])beam(gold,s*(3.69-i*.59),i*4+1,2.61,-s*(2.98-i*.59),5+i*4,2.4,.46)
    }
    D(BOX,gold,0,19,3,2.53,1.864,30)
    D(BOX,glass,0,19.27,-9.94,4.76,4,6.1)
    D(BOX,red,0,21.2,-9.94,4.95,.56,6.18)
    beam(ink,0,19,-8,0,24,0,.23)
    beam(ink,0,24,0,0,19,16,.23)
    D(BOX,gold,0,21.39,0,1,5,1)
    const h=13+2.6*sin(t*.52)
    beam(ink,0,19,15,0,h,15,.161)
    D(BLOCK,c,0,h,15,5.472,2.733,2.98)
  }else if(k==='fountain'){
    for(let i=0;i<2;i++){
      D(CAN,white,0,.616+1.77*i,0,6.2-i*2.94,1.11,6.2-i*2.94)
      D(CAN,aqua,0,1.17+1.77*i,0,5.644-i*2.812,.26,5.644-i*2.812,0,0,0,3)
    }
    D(CAN,white,0,2,0,1.04,3.04,1.04)
    for(let i=0;i<7;i++){
      const a=tau*i/7,k=(t*1.17+i*.231)%1
      D(BALL,aqua,sin(a)*2.68*k,3.48+2.05*sin(k*PI)-k*2.2,cos(a)*2.68*k,.59,.873,.59,a,k*PI,0,3)
    }
  }else if(k==='arch'&&city===2&&o.x< -108&&o.z<0){
    // Twin sandstone obelisks and a turquoise shrine stand over the oasis.
    D(BLOCK,0xe49b4c,0,.69,0,8.99,1.362,7.41)
    D(BLOCK,white,0,1.597,0,8,.594,6.473)
    for(const s of [-1,1]){
      const x=s*2.38
      D(BOX,0xe7b466,x,5.153,0,1.41,6.8,1.384)
      D(CONE,gold,x,9.62,0,2.052,2.33,2.056)
      if(lod)for(let i=0;i<4;i++)D(BOX,sea,x,3+i*1.45,.704,.64,.64,.097,0,0,PI/4)
    }
    D(BLOCK,teal,0,2.481,0,2.9,1.254,5)
    D(CAN,gold,0,4.166,1.474,2.14,.86,2.14,0,PI/2)
  }else if(k==='arch'&&city===7){
    // Tented cabanas. A folded canopy hangs over three open decks.
    D(BLOCK,0xbb694d,0,.282,0,9.017,.549,7.24)
    D(BLOCK,white,0,.617,0,8.883,.197,7.091)
    for(const s of [-1,1])for(const j of [-1,1]){
      D(CAN,white,s*3.65,3.011,j*2.68,.395,5.388,.395)
      D(SHARD,gold,s*3.65,6.039,j*2.68,.664,1.127,.668)
    }
    for(let j=-1;j<=1;j++){
      D(ROOF,j?white:sea,j*2.787,5.595,0,3.31,j?1.583:3.665,7.7)
      D(CONE,gold,j*2.787,j?6.582:8.071,0,.369,2.206,.369)
      if(lod){
        D(BLOCK,sea,j*2.35,.948,0,1.76,.461,4.65)
        D(BLOCK,white,j*2.35,1.443,-1.618,1.74,.455,1.987,0,.56)
      }
    }
  }else if(k==='arch'&&(city===5||city===6)){
    // Bright timber rescue towers, shaded windows and a pennant in the breeze.
    const trim=city===5?[red,sea,0xff9828][o.variant%3]:[teal,sea,rose][o.variant%3]
    for(const s of [-1,1])for(const j of [-1,1])beam(white,s*3.627,.1,j*2.59,s*2.699,3.92,j*2.021,.479)
    D(BLOCK,trim,0,3.73,0,8.568,.668,6.647)
    D(BOX,trim,0,4.847,-.571,5.838,2.152,4.116)
    D(BOX,glass,0,6.446,-.571,6.016,1.774,4.26,0,0,0,3)
    D(ROOF,city===5?white:lemon,0,7.7,-.57,7.471,1.323,5.08)
    D(CAN,ink,-2.33,8.97,-.76,.152,3.151,.159)
    D(BOX,red,-1.295,9.921,-.745,2.22,1.183,.218,.19*sin(t*2.7))
    if(lod){
      for(const s of [-1,1]){
        D(BOX,white,s*1.34,6.395,1.567,.167,1.784,.149)
        D(BAND,white,s*2.144,4.936,1.697,1.409,2.854,1.408,0,PI/2)
        beam(white,1.813*s,.19,5.236,1.813*s,3.661,2.756,.273)
      }
      D(BOX,white,0,5.666,-.547,6.327,.21,4.621)
      for(let i=0;i<7;i++)D(BOX,trim,0,.236+i*.508,5.131-i*.396,3.82,.238,.636)
    }
  }else if(k==='arch'){
    const stone=city===1||city===2||city===3
    for(let s of [-1,1]){
      D(BLOCK,stone?0xefd19b:red,s*4.341,4.32,0,stone?3.71:1.18,8.65,stone?4.78:1.11)
      D(BLOCK,stone?white:ink,s*4.341,1.1,0,stone?4:1.51,2.23,stone?5.02:1.63)
      if(stone)D(GEM,white,s*4.341,5.24,2.4,2.49,3.871,.76)
    }
    D(BOX,stone?0xffdb93:gold,0,8.736,0,14,2.077,stone?5.5:1.33)
    D(BOX,stone?white:ink,0,10.02,0,14.55,.576,stone?5.691:1.72)
    if(!stone)D(STAR,red,0,8.875,.92,2.32,.473,2.32,0,PI/2)
  }
}

// Local snacks rotate just above the street, always inside a gold pickup ring.
export function snack(b,k,city){
  const {draw:D}=b
  const flavor=({sushi:0,melon:1,cake:2})[k]
  const type=[[0,1,2],[3,4,9],[5,1,7],[8,6,9],[9,8,3],[8,1,5],[6,5,1],[5,4,7],[8,3,6]][city][flavor]
  if(type===0){
    D(SOFT,white,0,0,0,.337,.212,.448)
    D(SOFT,0xff6451,0,.101,0,.39,.119,.479,0,0,0,1)
    for(let j=-1;j<=1;j++)D(BOX,0xffdf9b,0,.164,j*.118,.366,.01,.026,-.14)
    D(BOX,0x1d4742,0,0,0,.364,.223,.114)
  }else if(type===1||type===6){
    D(BALL,type===1?0xff9423:0xf2444f,0,0,0,.445,.403,.421,0,0,0,1)
    D(BALL,0x66c357,.073,.199,0,.217,.077,.105,0,0,.49)
    D(BALL,white,-.091,.111,.145,.065,.042,.028)
  }else if(type===2){
    for(let j=-1;j<=1;j++)D(BALL,[0x93df76,white,rose][j+1],0,j*.166,0,.264,.206,.264)
    D(CAN,0xcc904c,0,.025,0,.026,.614,.026)
  }else if(type===3){
    D(CAN,white,0,0,0,.367,.157,.367)
    for(const s of [-1,1])D(BALL,rose,0,s*.073,0,.413,.182,.413)
  }else if(type===4){
    for(let i=-2;i<=2;i++)D(EGG,i%2?gold:0xf7972c,i*.082,.029-.023*i*i,0,.155,.185,.31-.069*Math.abs(i),0,0,-i*.359)
  }else if(type===5){
    D(CONE,0xef9250,0,-.073,0,.224,.389,.224,0,0,PI)
    for(const s of [-1,1])D(BALL,s>0?rose:0x99e777,.065*s,.128,0,.211)
    D(BALL,white,0,.239,0,.202)
    D(BALL,red,0,.339,0,.073)
  }else if(type===7){
    D(CAN,0xbc5326,0,-.126,0,.446,.07,.446)
    for(let i=-1;i<=1;i++)D(SOFT,i===0?gold:0xe99a53,i*.107,.041-.049*Math.abs(i),0,.144,.215,.279,0,0,-i*.291)
    D(BALL,0x6ea837,0,.148,.027,.149,.051,.136)
  }else if(type===8){
    D(BALL,0xe87b39,0,0,0,.296,.216,.582)
    for(const s of [-1,1])D(EGG,gold,.104*s,0,0,.165,.221,.478)
    for(let i=-2;i<=2;i++)D(BALL,lemon,.026*sin(i*2),.114,.073*i,.104,.046,.119)
  }else{
    D(CAN,white,0,-.078,0,.312,.208,.312)
    D(BALL,rose,0,.034,0,.382,.216,.377)
    D(BALL,white,0,.105,0,.244,.193,.245)
    D(BALL,red,0,.222,0,.104)
  }
}

// The opening market sells local snacks. A consistent collision footprint
// leaves the same clear path for a hatchling even under the wider canopies.
export function kiosk(b,city,i,t,lod){
  const {draw:D,push,pop,beam}=b
  const shade=[[0xd34046,0x268e93,0xffa626],[0x174953,0xbe3560,0x51778e],[0xf28942,0x3e9aaf,0xc3452e],
    [0xf4414c,0x2194ca,0xffb42c],[0x155552,0xbc324a,0x325177],[0x28adcc,0xf97241,0xffd356],
    [0x05a078,0xfd7549,0xffcf32],[0x285b96,0xbd3925,0x199ea6],[0xa13939,0x327b96,0x31567c]][city][i%3]
  const brass=0xffc661,oak=0x9d5347,pine=0xf0b475,ice=0xcaf8ff,light=0xffe6ac
  const sign=10+city*4+i%4
  if(lod&&(city===1||city===3||city===4||city===8))b.pool(city===3?rose:gold,0,.041,1.41,5.31,4.26,.35)
  if(city===3){
    // Checkerboard cart, striped parasol and a hot dog sign.
    D(BLOCK,gold,0,.65,0,2.63,.85,1.57)
    D(BOX,white,0,1.046,0,2.82,.153,1.661)
    D(CAN,ink,-.121,1.421,-.335,.102,2.431,.102)
    D(CONE,red,0,2.438,-.16,3.367,.985,3.4)
    if(!lod)return
    D(CAN,white,0,1.974,-.16,3.394,.152,3.394)
    for(let j=0;j<6;j++){
      const a=tau*j/6
      D(SHARD,lemon,.779*sin(a),2.418,-.16+.779*cos(a),.682,1.74,.092,a,1.874)
    }
    D(BALL,lemon,0,2.98,-.16,.248)
    D(BOX,ink,0,.697,.795,2.65,.33,.047)
    for(let j=-4;j<=4;j++)D(BOX,white,j*.293,.697+.085*(j%2?1:-1),.824,.297,.17,.053)
    for(const s of [-1,1]){
      D(CAN,ink,s*1.312,.426,.214,.871,.179,.871,0,0,PI/2)
      D(CAN,white,s*1.411,.426,.214,.646,.038,.646,0,0,PI/2)
      D(CAN,ink,s*1.437,.426,.214,.251,.051,.251,0,0,PI/2)
      const paint=s===1?red:lemon
      D(CAN,paint,.937+.126*s,1.303,.218,.198,.42,.198)
      D(CONE,paint,.937+.126*s,1.563,.218,.165,.166,.165)
    }
    D(BOX,rose,-.812,1.468,-.461,.942,.607,.136,0,0,0,sign)
    for(let j=-1;j<=1;j++){
      push(-.298+j*.358,1.234,.237,.24,.884)
      snack(b,'sushi',city)
      pop()
    }
    return
  }
  D(BOX,shade,0,.461,0,2.7,.896,1.59)
  D(BOX,white,0,.95,.069,2.92,.129,1.859)
  D(BOX,city===8?0x713e4a:ink,0,1.81,-.73,2.7,1.74,.127)
  const paris=city===1,london=city===4,desert=city===2||city===7,coast=city===5||city===6
  if(coast){
    const roof=city===5?white:0xefab4b
    D(ROOF,roof,0,2.442,0,3.521,.929,2.426)
    if(!lod)return
    for(let j=-4;j<=4;j++){
      const x=j*.32
      D(BOX,j%2?(city===5?shade:0xffc36c):roof,x,2.268,.747,.325,.117,1.222,0,.566)
      D(BOX,j%2?shade:white,x,.433,.799,.322,.714,.058)
    }
    D(BOX,shade,0,2.514,1,1.963,.646,.128,0,0,0,sign)
    for(const s of [-1,1])D(CAN,pine,s*1.237,1.586,.638,.138,1.375,.138)
    if(city===5){
      for(const s of [-1,1]){
        push(s*1.39,1.109,.727,.287*s,1,-.167,-.232*s)
        D(BALL,s===1?rose:lemon,0,0,0,.487,2.41,.154)
        D(BOX,white,0,0,.083,.043,2.111,.027)
        for(const k of [-1,1])D(BOX,shade,0,.221*k,.077,.461,.12,.024,0,0,.332*s)
        pop()
      }
      D(BAND,red,0,.474,.905,.72,1.226,.72,0,PI/2,0)
      for(const s of [-1,1])D(BOX,white,.279*s,.471,.91,.137,.171,.155)
    }else{
      for(let j=-2;j<=2;j++){
        const x=.569*j,y=1.723+.05*j*j
        D(CONE,colors[j+2],x,y,1.194,.507,.482,.159,0,PI+.19*sin(t*2.2+j))
      }
      for(let j=-4;j<=4;j++){
        D(BALL,[0x9bd941,0xff813a,lemon][(j+4)%3],.254*j,1.153,.472,.253)
        if(j%2)D(BALL,0x57af4a,.254*j+.063,1.28,.472,.165,.062,.079,0,0,.47)
      }
    }
  }else if(desert){
    D(ROOF,shade,0,2.414,0,3.19,.938,2.382)
    if(!lod)return
    const hue=city===2?0x146f86:0x841c54
    D(BOX,hue,0,.481,.81,1.96,.863,.083)
    for(let j=-2;j<=2;j++){
      const k=j*.35
      D(BOX,brass,k,.475,.869,.222,.222,.045,0,0,PI/4)
      D(BOX,hue,k,.475,.908,.114,.114,.055,0,0,PI/4)
      D(BOX,white,k*1.57,2.288,.693,.21,.143,1.343,0,.647)
      D(CONE,brass,k*1.57,1.824,1.182,.22,.36,.103,0,PI)
      D(CAN,oak,k*1.42,1.095,.352,.414,.141,.398)
      D(CONE,[0xd4573c,lemon,0x85cb61,red,0xffac32][j+2],k*1.42,1.272,.352,.414,.311,.395)
    }
    D(BOX,hue,0,2.55,1,1.75,.644,.116,0,0,0,sign)
    for(const s of [-1,1]){
      D(CAN,brass,s*1.218,1.686,.738,.118,1.433,.118)
      D(SHARD,brass,s*1.22,1.631,1.19,.509,.802,.514)
      D(SHARD,light,s*1.22,1.645,1.214,.573,.51,.545,0,0,0,2)
      D(BALL,brass,s*.852,2.868,-.09,.225)
    }
    if(city===7){
      D(BALL,brass,0,2.811,-.028,1.234,.87,1.191,0,0,0,3)
      D(CONE,lemon,0,3.349,-.028,.191,.464,.191)
    }
  }else if(paris||london){
    D(ROOF,city===4?0x213f52:shade,0,2.471,0,3.151,.872,2.173)
    D(BOX,brass,0,2.184,0,3.122,.155,2.17)
    if(!lod)return
    for(const s of [-1,1]){
      D(BLOCK,shade,s*1.247,1.562,.709,.182,1.285,.192)
      D(BOX,brass,s*1.22,1.936,.677,.274,.215,.272)
      D(CAN,ink,s*1.416,1.803,.956,.128,.705,.127)
      D(BALL,light,s*1.419,1.769,.96,.36,.471,.373,0,0,0,2)
      D(CONE,shade,s*1.418,2.011,.963,.421,.247,.442)
    }
    for(let i=-2;i<=2;i++){
      D(BOX,brass,i*.597,.462,.818,.086,.85,.041)
      push(i*.423,1.109,.344,.38,.781)
      snack(b,i%2?'melon':'cake',city);pop()
    }
    if(london){
      D(CAN,brass,0,2.497,1.118,.948,.182,.948,0,PI/2)
      D(CAN,white,0,2.497,1.22,.823,.161,.823,0,PI/2)
      for(const a of [-1,.34+t*.23])beam(ink,0,2.497,1.317,sin(a)*.313,2.497+cos(a)*.313,1.317,.041)
      D(BOX,shade,0,.498,.897,1.472,.597,.138,0,0,0,sign)
    }else{
      for(let j=-4;j<=4;j++){
        D(BOX,j%2?rose:white,j*.314,2.159,.752,.316,.14,.997,0,.39)
        D(CAN,j%2?rose:white,j*.314,1.968,1.179,.277,.318,.27,0,0,PI/2)
      }
      D(BOX,shade,0,2.491,1.06,1.74,.61,.13,0,0,0,sign)
      D(CAN,white,0,2.981,0,.675,.44,.675)
      D(CAN,0x492434,0,3.2,0,.577,.032,.577)
      D(BAND,white,.331,3.048,0,.382,.664,.33,0,PI/2)
    }
  }else if(city===8){
    for(const s of [-1,1])D(BOX,shade,s*1.214,1.55,0,.252,1.429,1.722)
    D(ROOF,0x486295,0,2.508,0,3.27,.951,2.46)
    D(ROOF,0xe2f9ff,0,2.677,0,3.351,.877,2.5)
    if(!lod)return
    for(let j=-4;j<=4;j++){
      D(CONE,ice,j*.334,2.112,1.217,.146,.275+.251*cos(j*4.692),.145,0,PI)
      D(BOX,j%2?0x913746:0xbd4a48,j*.299,.431,.802,.276,.854,.08)
    }
    D(BOX,light,0,1.623,-.63,2.214,1.213,.136,0,0,0,2)
    for(let j=-1;j<=1;j++)D(BOX,shade,j*.57,1.593,-.534,.08,1.127,.066)
    D(BOX,shade,0,1.629,-.539,2.211,.09,.08)
    D(BOX,shade,0,2.583,.943,1.716,.622,.128,0,0,0,sign)
    D(BOX,oak,-.888,2.93,-.284,.349,.842,.386)
    D(BOX,white,-.888,3.36,-.284,.461,.149,.478)
    for(let j=0;j<3;j++){
      const a=(t*.72+j/3)%1
      D(GEM,ice,-.888-a*.57,3.392+a*.814,-.274,.29*(1-a),.377*(1-a),.33*(1-a))
    }
  }else{
    D(ROOF,shade,0,2.469,0,3.16,.727,2.242)
    D(BOX,shade,0,2.408,1.04,1.748,.652,.124,0,0,0,sign)
    for(const s of [-1,1]){
      D(BOX,ink,s*1.26,1.671,.701,.105,1.398,.101)
      if(lod){
        D(BALL,red,s*1.19,1.823,.943,.37,.514,.37,0,0,0,1)
        D(CAN,ink,s*1.19,1.823,.943,.19,.593,.19)
        D(CAN,white,s*1.19,1.823,.943,.379,.089,.379)
      }
    }
    if(lod)for(let j=-4;j<=4;j++){
      D(BOX,j%2?shade:white,j*.343,2.102,.541,.348,.084,1.21,0,.256)
      D(CAN,j%2?shade:white,j*.343,1.924,1.118,.215,.343,.215,0,0,PI/2)
      D(BALL,j%3?gold:rose,j*.26,1.144,.424,.218)
    }
    if(lod)for(let j=-2;j<=2;j++){
      D(BOX,shade,j*.443,1.67,.845,.411,.478,.061,0,.17*sin(t*2+j))
      D(BALL,white,j*.443,1.686,.89,.156,.16,.021)
    }
  }
}
