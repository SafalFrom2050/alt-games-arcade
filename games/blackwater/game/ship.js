import {sin,cos,TAU,mix,pigments,liveries} from './sea.js'
import {mesh,tint,lerp} from './mesh.js'

const gold='#ffbd4e',sun='#ffe69d',oak='#804127',pitch='#271929',rope='#38212a',dark='#142033',trim='#0b5660'
export function sailArt(colour){
  const tile=document.createElement('canvas')
  tile.width=tile.height=512
  const c=tile.getContext('2d'),light=colour===3
  c.fillStyle=pigments[colour]
  c.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=32){
    const g=c.createLinearGradient(i,0,i+32,0)
    g.addColorStop(0,'#25041855');g.addColorStop(.13,'#ffffff22');g.addColorStop(.64,'#f7482400');g.addColorStop(1,'#31091a33')
    c.fillStyle=g;c.fillRect(i,0,32,512)
    c.fillStyle='#ffc18833';c.fillRect(i+3,0,1,512)
  }
  for(let i=0;i<512;i+=3){c.fillStyle='#ffe1b60c';c.fillRect(0,i,512,1)}
  c.translate(256,256)
  const ink=light?'#662134':'#ffe199',shade=light?'#ba642f':'#ec9637'
  function path(d,fill=ink){c.fillStyle=fill;c.fill(new Path2D(d))}
  function ring(r,w,col){
    c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  c.strokeStyle=shade;c.lineWidth=9;c.strokeRect(-247,-247,494,494)
  c.lineWidth=3;c.strokeStyle=ink;c.strokeRect(-234,-234,468,468)
  for(let i=0;i<4;i++){
    path('M-234 -235H-156L-199 -217L-217 -199L-234 -156Z')
    path('M-218 -218L-169 -188L-132 -136L-187 -169Z',shade)
    c.rotate(TAU/4)
  }
  ring(138,4,shade);ring(127,2,ink)
  for(let i=0;i<32;i++){
    const r=i%8===0?219:i%4===0?174:147
    path('M-9 -135 L0 -'+r+' L9 -135 L0 -126Z',i%4?shade:ink)
    c.rotate(TAU/32)
  }
  if(colour===4){
    // The crown and two curling arms are the mark of a Kraken hunter.
    ring(113,2,'#f7c654')
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      path('M20 97Q98 108 100 63Q100 39 83 42Q67 46 80 58L74 66Q45 53 73 32Q104 15 115 57Q121 124 20 108Z',shade)
      path('M7 65Q39 70 58 51Q82 99 7 83Z')
      path('M6 96Q42 95 56 89Q32 111 5 108Z')
      path('M89 -89L110 -47 86 -69Z')
      c.restore()
    }
    path('M-81 -55L-43 -28 -36 -72 -14 -43 0 -93 18 -42 38 -72 46 -28 81 -55 64 6 -64 6Z')
    path('M-58 14H58L52 31H-52Z')
    path('M0 37L25 51 0 82 -25 51Z','#ffe9b8')
    path('M0 -44L10 -22 0 -8 -10 -22Z','#992755')
    return tile
  }
  if(colour===5){
    // Sunfire, won by reading every cache clue.
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(let f=0;f<5;f++){
        c.rotate(-.19)
        path('M8 -12Q78 -12 102 -72Q120 -16 69 2L11 13Z',f%2?'#fff0bc':'#ffdb64')
        path('M35 0Q72 -3 97 -34Q80 4 35 0Z','#da3b1b')
      }
      c.restore()
    }
    path('M0 128Q-6 80 -33 46Q-98 -7 -27 -47Q-54 -11 -23 -8Q-43 -69 22 -108Q2 -59 29 -24Q81 23 22 70Z','#ffd542')
    path('M-5 100Q-7 65 -30 45Q-57 9 -15 -18Q-34 16 -6 14Q-10 -32 8 -50Q63 13 17 46Z','#ad2537')
    path('M-5 78Q-32 39 5 8Q24 53 -5 78Z','#fff7c9')
    return tile
  }
  if(colour===1){
    path('M-112 21Q-56 -52 0 15T112 5Q69 86 5 36T-112 21Z')
    path('M-97 59Q-51 -4 0 54T95 44Q58 107 3 75T-97 59Z',shade)
    path('M-9 -94V-4H-82Q-30 -26 -9 -94ZM4 -78V-6H78Q43 -19 4 -78Z')
    path('M-87 2L-60 26H60L94 2Z')
    return tile
  }
  // Gilt cutlasses behind a hand-cut skull.
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    path('M-109 82L42 -66Q85 -103 114 -96L-99 94Z')
    path('M-108 40L-58 96L-66 102L-118 49Z')
    path('M-110 76L-94 93L-112 108L-126 91Z')
    c.restore()
  }
  c.scale(1.03,1.12)
  path('M-40 58L-44 38L-70 33L-73 8Q-109 -70 0 -86Q109 -70 73 8L70 33L44 38L40 58L28 64L25 43L20 66L6 70L0 46L-6 70L-20 66L-25 43L-28 64Z')
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    path('M10 -8L60 -25Q67 22 26 16Z',light?'#ffdd8b':'#461631')
    c.restore()
  }
  path('M0 12L12 33L0 29L-12 33Z',light?'#ffdd8b':'#461631')
  return tile
}

export function vessel(tier,simple=false,foe=false,figure=0,gear={}){
  const {guns=0,crew=0,scope=0,rig=0,stays=0,rudder=0,plating=0,carpenter=0,holdLevel=0,hooks=0}=gear
  const m=mesh(),{tube,line,box,tri,quad,orb}=m
  const redwood='#87221c'
  const [label,coat,oak,gold]=liveries[gear.livery||0]
  const rail=foe?'#831b2c':gear.livery?coat:figure?['','#123d70','#147766','#541931'][figure]:tier===3?'#173153':trim
  const stay=simple?line:m.stay
  const deck=2.18+tier*.23+(tier===3?.48:0)
  const w=2.62+tier*.24
  const stations=[[-8.2,.69,1.14],[-6.45,.92,.68],[-3,.998,.12],[1,1,0],[4,.91,.17],[6,.69,.46],[7.8,.37,.98],[8.72,.03,1.36]]
  const levels=[[-1.6,.48],[-.34,.91],[.32,1.01],[.53,1.02],[1.32,1.01],[1.47,1.02],[deck-.24,.98],[deck-.12,.982],[deck,.96]]
  const planks=['#53202a',gear.livery?coat:'#592637',gold,oak,gear.livery?oak:'#d57933',rail,gold,dark]
  function hull(i,j,s){
    const [z,f,h]=stations[i],[y,l]=levels[j]
    return [w*s*f*l,y+h*Math.max(0,y/deck),z+Math.min(0,y)*Math.sign(z)*.68]
  }
  for(let i=1;i<stations.length;i++){
    for(const s of [-1,1]){
      const edge=hull(i-1,8,s),end=hull(i,8,s)
      for(let j=1;j<levels.length;j++){
        quad(hull(i-1,j-1,s),hull(i,j-1,s),hull(i,j,s),hull(i-1,j,s),planks[j-1],(s===1?.89:1.04)*(1-i*.012))
      }
      const posts=simple?1:Math.ceil((end[2]-edge[2])/.62)
      for(let r=0;r<posts;r++){
        const v=lerp(edge,end,r/posts)
        line(v,[v[0],v[1]+.64,v[2]],.069,i<2?gold:oak)
      }
      for(let b=0;b<2;b++)line([edge[0],edge[1]+.28+b*.38,edge[2]],[end[0],end[1]+.28+b*.38,end[2]],b?.102:.067,b?gold:rail)
    }
    quad(hull(i-1,8,-1),hull(i-1,8,1),hull(i,8,1),hull(i,8,-1),'#c87a44')
    if(!simple)for(let j=1;j<10;j++){
      const p=lerp(hull(i-1,8,-1),hull(i-1,8,1),j/10),q=lerp(hull(i,8,-1),hull(i,8,1),j/10)
      line(p,q,.019,'#81412b')
    }
  }
  for(let j=1;j<levels.length;j++)
    quad(hull(0,j-1,-1),hull(0,j-1,1),hull(0,j,1),hull(0,j,-1),planks[j-1])
  // The shipyard and chase camera use the same fitted model. Each
  // purchase adds hardware to the deck, rig or waterline.
  if(plating){
    const plate=(i,s,row)=>{
      const p=lerp(hull(i,3,s),hull(i,4,s),row*.252)
      p[0]+=s*.084
      return p
    }
    for(let j=0;j<plating;j++){
      for(let i=1;i<stations.length;i++)for(const s of [-1,1]){
        const a=plate(i-1,s,j),b=plate(i,s,j),d=plate(i-1,s,j+1),e=plate(i,s,j+1)
        quad(a,b,e,d,i%2?'#ff9a51':'#bf562a',s>0?.85:1.05)
        if(!simple)line(d,e,.028,'#713321')
      }
      line([w*-.69,.84+j*.28,-8.43],[w*.69,.84+j*.28,-8.43],.149,j%2?'#cf6130':'#ff994e')
    }
  }
  const cabin=deck+1.19
  if(!simple){
    // Caulked strakes follow the curved hull. Each board ends at a frame.
    for(const s of [-1,1])for(let i=1;i<stations.length;i++){
      const v=(j,f)=>{
        const p=lerp(hull(j,3,s),hull(j,4,s),f)
        p[0]+=s*.021
        return p
      }
      for(let j=1;j<=3;j++){
        const p=v(i-1,j*.23),q=v(i,j*.23)
        line(p,q,.021,j===3?'#efa05a':'#4d2822')
      }
      line(v(i,0),v(i,1),.038,pitch)
      if(tier>0){
        const p=hull(i-1,3,s),q=hull(i,3,s)
        line(p,q,.059,gold)
      }
    }
    // The gallery is braced by gilded scrolls and a compass star.
    box(0,cabin-1.81,-8.28,w*1.43,.77,.28,dark)
    box(0,cabin-2.18,-8.3,w*1.41,.11,.31,gold)
    for(const side of [-1,1]){
      line([side*w*.68,cabin-1.92,-8.52],[side*.43,cabin-1.92,-8.52],.052,gold)
      line([side*w*.55,cabin-1.32,-8.55],[side*w*.41,cabin-2.25,-8.47],.085,oak)
      for(const z of [-7.83,-6.57]){
        const x=side*w*.84
        box(x,cabin-.7,z,.18,.98,.82,oak)
        box(x+side*.095,cabin-.7,z,.09,.77,.61,'#ffb43d')
        box(x+side*.148,cabin-.7,z,.044,.09,.67,dark)
        box(x+side*.148,cabin-.7,z,.044,.8,.081,dark)
      }
    }
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      const star=(a,r)=>[r*sin(a),cabin-1.86+r*cos(a),-8.78]
      tri(star(a-.49,.139),star(a+.49,.139),star(a,i%2?.27:.49),sun)
    }
  }
  box(0,cabin-.78,-7.25,w*1.64,1.72,2.6,rail)
  box(0,cabin+.1,-7.25,w*1.81,.23,2.82,gold)
  box(0,cabin+.27,-7.25,w*1.73,.18,2.74,'#a95432')
  box(0,cabin-1.4,-8.56,w*1.69,.17,.24,gold)
  for(let j=-2;j<=2;j++){
    const x=w*.294*j
    box(x,cabin-.63,-8.61,w*.248,1,.18,dark)
    m.mark(8,()=>box(x,cabin-.61,-8.72,w*.183,.82,.06,'#ffb237'))
    if(!simple){
      box(x,cabin-.59,-8.76,.055,.88,.04,oak)
      box(x,cabin-.59,-8.77,w*.2,.06,.04,pitch)
    }
  }
  for(const s of [-1,1]){
    const x=w*.8*s
    line([x,cabin-1.3,-8.68],[x,cabin+.96,-8.68],.107,gold)
    line([x,cabin+.72,-8.62],[0,cabin+.72,-8.62],.092,rail)
    tube([x,cabin+.86,-8.68],[x,cabin+1.35,-8.68],.18,.23,sun)
    tube([x,cabin+1.35,-8.68],[x,cabin+1.58,-8.68],.31,0,dark)
    for(let j=0;j<tier+3;j++){
      const z=(j-(tier+2)*.5)*1.75
      const v=w*s*(Math.abs(z)>4?(z>0?.895:.973):Math.abs(z)>3?.956:1)
      box(v,deck-.56,z,.13,.82,1.05,pitch)
      const length=.76+guns*.165
      const gun=[v+s*length,deck-.5,z]
      tube([v,deck-.56,z],gun,.31+.027*guns,.24+.02*guns,guns===3?'#bf7c32':dark,simple?5:9)
      if(!simple){
        for(let j=0;j<=guns;j++){
          const u=v+s*(length-.21-j*.22)
          tube([u,deck-.52,z],[u+s*.11,deck-.5,z],.29+.02*guns,.3+.02*guns,gold,9)
        }
        tube(gun,[gun[0]+.04*s,gun[1],z],.16,.16,'#090d1c')
      }
    }
    if(!simple)for(let j=0;j<4;j++){
      const x=(j-1.5)*w*.37
      box(x,cabin+.49,-8.61,.1,.53,.09,gold)
    }
    line([0,5.7,12],[w*.52*s,deck+.86,6.56],.042,rope)
    line([0,5.7,12],[0,.1,8],.051,pitch)
    if(!figure){
      for(let j=0;j<4;j++)tri([0,deck+1.6,9],[s*(1.54-j*.25),deck+2-j*.38,7.12],[0,deck+.5,8.3],j%2?sun:gold)
    }else if(figure===1){
      // Inlaid tusks curl up beside the bowsprit.
      let last=[s*.48,deck+.02,7.95]
      for(let j=1;j<=7;j++){
        const f=j/7,q=[s*(.56+sin(f*1.47)*.87),deck+.12+f*f*2.43,7.95+3.5*sin(f*1.6)]
        tube(last,q,(1.15-f)*.36,j===7?0:(1-f)*.36,j===2?gold:'#e5f9ff',7)
        last=q
      }
      orb(.64*s,deck+1.43,8.74,.26,.42,.61,'#7efffc')
    }else if(figure===2){
      for(let j=0;j<5;j++){
        const tip=[s*(3.26-j*.36),deck+2.94-j*.66,6.12+j*.18]
        tri([0,deck+1.66,9.81],tip,[0,deck+.32,8.66],j%2?'#049c81':'#48f3cc')
        line([0,deck+1.66,9.81],tip,.074,gold)
      }
      tube([0,deck+1.9,9],[0,deck+1.8,10.7],.39,0,gold)
    }else{
      tube([0,deck+.56,8.6],[0,deck+1.88,9.93],.41,.62,'#9b2918')
      tube([0,deck+2.07,9.91],[s*1.31,deck+3.26,8.8],.32,0,gold)
      orb(s*.42,deck+2.18,10.02,.23,.19,.28,'#ffef43',5,3)
      tube([0,deck+1.75,9.78],[0,deck+1.87,11.22],.54,.31,redwood,7)
      for(let j=0;j<3;j++)tri([s*.18,deck+1.12,8.6],[s*(2.3-j*.41),deck+3.01-j*.8,7.14],[s*1.3,deck+.7,7.7],j%2?gold:'#e84522')
    }
  }
  if(rudder)for(const s of [-1,1]){
    const x=s*w*.34
    const tilt=sin(rudder*.12)*s
    quad([x,.18,-8],[x,1.43,-8.33],[x+tilt,2.04,-9.11],[x+tilt*2,-.47,-9.96],rail)
    line([x,.15,-8.94],[x,cabin-1.6,-8.81],.064,gold)
    for(let j=0;j<rudder;j++)line([x+tilt,-.05+j*.42,-9.72+j*.14],[x,.38+j*.42,-8.37],.091,gold)
  }
  if(!simple){
    for(let j=0;j<scope;j++){
      const x=1.45-j*.36
      tube([x,cabin+.36,-7.77],[x,cabin+1.16,-7.77],.061,.092,oak)
      tube([x,cabin+1.1,-8.13],[x,cabin+1.43,-6.73],.122,.197,gold,7)
      tube([x,cabin+1.42,-6.73],[x,cabin+1.45,-6.66],.159,.161,'#70f7fc',7)
    }
    for(let j=0;j<holdLevel;j++){
      const z=4.22-j*1.39
      for(const s of [-1,1]){
        const x=s*.79
        box(x,deck+.84,z,1.07,1.12,1.06,'#bb6b30')
        for(const r of [-.26,.26])box(x+r,deck+.86,z,.079,1.16,1.084,j%2?rail:gold)
      }
    }
    for(let j=0;j<carpenter;j++){
      const x=1.21-j*1.22
      box(x,deck+.67,-4.93,1.08,.78,1.093,'#80513a')
      box(x,deck+1.07,-4.93,1.12,.14,1.19,rail)
      line([x-.24,deck+1.19,-4.93],[x+.24,deck+1.19,-4.93],.059,gold)
      line([x,deck+1.19,-4.69],[x,deck+1.19,-5.17],.059,gold)
    }
    for(let j=0;j<hooks;j++)for(const s of [-1,1]){
      const z=5-j*.75,x=s*w*(.91+.073*j)
      line([x-s*.37,deck+1.19,z],[x+s*.3,deck-.6,z],.094,dark)
      for(const q of [-1,1]){
        line([x+s*.3,deck-.6,z],[x+s*.44,deck-.45,z+.28*q],.074,gold)
        tube([x+s*.44,deck-.45,z+.28*q],[x+s*.51,deck-.09,z+.36*q],.115,0,gold,4)
      }
    }
  }
  tube([0,deck,5],[0,5.85,12.4],.24,.12,oak)
  orb(0,deck+1.9,9,.4,.51,.48,gold,6,4)
  if(tier===3){
    // Raised stern gallery, a second gun deck and bronze knees.
    const aft=cabin+1.45
    box(0,aft-.59,-7.41,w*1.59,1.14,2.39,rail)
    box(0,aft+.02,-7.43,w*1.74,.17,2.64,gold)
    box(0,aft+.18,-7.43,w*1.65,.18,2.48,oak)
    for(let j=-2;j<=2;j++){
      const x=j*w*.279
      box(x,aft-.51,-8.66,.86,.88,.11,dark)
      m.mark(8,()=>box(x,aft-.51,-8.75,.68,.69,.1,'#ffd261'))
      line([x,aft-.91,-8.84],[x,aft-.16,-8.84],.059,dark)
    }
    for(const s of [-1,1]){
      const x=s*w*.81
      line([x,aft+.1,-8.74],[0,aft+.66,-8.82],.16,gold)
      line([x,cabin+.11,-8.74],[x,aft+.44,-8.73],.115,gold)
      tube([x,aft+.31,-8.71],[x,aft+1.03,-8.71],.18,.29,sun)
      tube([x,aft+1.03,-8.71],[x,aft+1.47,-8.71],.33,0,dark)
      for(let j=-2;j<=2;j++){
        const z=j*1.83,v=s*w*(Math.abs(z)>3?.976:1.01)
        box(v,1.04,z,.16,.7,.99,dark)
        tube([v,1,z],[v+s*.84,1.02,z],.27,.212,'#373342')
        tube([v+s*.62,1.02,z],[v+s*.71,1.02,z],.258,.258,gold)
      }
      for(let j=1;j<stations.length;j++){
        const a=hull(j-1,4,s),b=hull(j,4,s)
        line([a[0],a[1]+.2,a[2]],[b[0],b[1]+.2,b[2]],.11,gold)
      }
    }
    tube([0,deck,6.11],[0,6.46,14.4],.23,.088,oak)
  }
  if(figure&&!simple){
    const stone=['', '#69e8ff','#73f8b1','#ff672d'][figure]
    const base=cabin-1.85
    for(const side of [-1,1]){
      tri([0,base+.05,-8.82],[side*1.35,base+.32,-8.82],[side*.55,base-.23,-8.82],stone)
      line([0,base+.04,-8.84],[side*1.34,base+.32,-8.84],.063,gold)
    }
    orb(0,base,-8.84,.26,.36,.15,stone,6,3)
  }
  if(!simple){
    for(let i=0;i<4+tier*2+crew;i++){
      const x=(i%2?1:-1)*(1.63+.23*sin(i)),z=-4.05+9.38*i/(3+tier*2+crew),y=deck+.34+Math.abs(z)*.076
      tube([x,y-.3,z],[x,y+.43,z],.21,.26,i%3?dark:'#9e1723')
      orb(x,y+.58,z,.2,.26,.2,'#d58952',5,3)
      tube([x,y+.67,z],[x,y+.86,z],.3,.19,i<crew?'#82eddd':i%2?sun:'#d52e24')
      if(i<crew)line([x-.2,y+.42,z],[x+.22,y-.04,z+.16],.09,gold)
    }
    for(const z of [-3.44,2.46]){
      box(0,deck+.25,z,1.77,.28,1.56,oak)
      for(let i=-3;i<=3;i++)box(i*.22,deck+.4,z,.13,.04,1.44,pitch)
    }
    line([0,cabin+.28,-6.6],[0,cabin+1.1,-6.6],.11,oak)
    for(let i=0;i<8;i++){
      const v=(j,r)=>[r*sin(j*TAU/8),cabin+1.1+r*cos(j*TAU/8),-6.62]
      line(v(i,.48),v(i+1,.48),.071,gold);line(v(i,0),v(i,.63),.04,pitch)
    }
  }
  function streamer(z,h,len,d,col,ensign=false){
    const v=(u,f)=>{
      // A forked fly and a small compass rose are cut directly into the
      // same cloth, so the crest follows every fold without a decal.
      if(ensign)u-=Math.max(0,u-.78)*.64*(1-Math.abs(2*f-1))
      return [len*u*.91,h-d*f*(1-.2*u)+u*.14,z+len*u*.36,-1,len*u,-u]
    }
    if(ensign){
      const gem=[sun,'#87ebff','#7bfad4','#ff7643'][figure]
      const strip=i=>{
        const u=i/20,r=Math.max(0,1-Math.abs(i-9)/6)
        const points=.004+.152*r+.214*r**5+(i===6||i===12?.076:0)
        const eye=.001+.117*r**4
        return [0,.054,.5-points,.5-eye,.5,.5+eye,.5+points,.946,1].map(f=>v(u,f))
      }
      let last=strip(0)
      for(let i=1;i<=20;i++){
        const q=strip(i)
        const yarn=[gold,col,sun,gem,gold,'#e78a31',col,gold]
        for(let j=0;j<8;j++)quad(last[j],q[j],q[j+1],last[j+1],yarn[j],.99+.096*sin(i*.6))
        last=q
      }
      return
    }
    for(let i=0;i<12;i++){
      const a=i/12,b=a+1/12
      quad(v(a,0),v(b,0),v(b,1),v(a,1),col,.98+.12*sin(i))
    }
  }
  // Cut a three-cornered sail into tapered cloth panels. The product of
  // the barycentric coordinates leaves every boltrope exactly on its stay.
  function triangleSail(top,foot,clew,jib,cloth){
    const n=simple?3:9
    const at=(i,j)=>{
      const u=i/n,v=j/n,t=1-u-v
      const belly=27*t*u*v
      const pt=[0,1,2].map(k=>top[k]*t+foot[k]*u+clew[k]*v)
      pt[jib?0:2]+=belly*(jib?-.39:.51)
      return [...pt,-1,belly,jib?1.5:1.75]
    }
    for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
      const rim=i+j===n-1
      const colour=rim?gold:!simple&&j===n-3?rail:cloth
      const tone=.9+.12*cos(j*.78)+.065*sin(i*.72+j*.34)
      const q=at(i+1,j),r=at(i,j+1)
      tri(at(i,j),q,r,colour,tone)
      if(!rim)tri(q,at(i+1,j+1),r,i+j===n-2?gold:colour,tone+.041)
    }
  }
  function square(z,h,width,height,emblem,colour){
    const rows=simple?4:12,cols=simple?6:18
    const v=(u,t)=>{
      const f=(u-.5)*2,X=f*width*(.46+.055*t)
      const billow=sin(t*2.71)*.94*(1-f*f)
      // Store the sail drop in the integer part of the vertex tag and
      // depth of the belly in the fractional part. No new vertex streams.
      return [X,h-height*t+.55*t*(1-f*f),z-.13*X+.3+billow*height*.33,emblem?u:-1,t,11+Math.round(height*64)+billow]
    }
    const yard=s=>[s*width*.54,h+.06,z-s*.07*width]
    // Brace the spar into the wind. Running rigging follows the yard
    // at one end, the deck at the other, and reefs with its own sail.
    const hoist=Math.round(height*64)/64*.78
    const brace=(build,weight=1)=>m.mark(10,build,weight)
    brace(()=>line(yard(-1),yard(1),.126,rig===3?gold:oak))
    if(!simple)for(let j=0;j<rig;j++)for(const s of [-1,1]){
      const t=j*.044
      brace(()=>tube(lerp(yard(s),yard(-s),t),lerp(yard(s),yard(-s),t+.02),.172,.172,gold,5))
    }
    for(let i=0;i<cols;i++){
      const a=i/cols,b=(i+1)/cols
      for(let j=0;j<rows;j++){
        const f=j/rows,l=(j+1)/rows
        quad(v(a,f),v(b,f),v(b,l),v(a,l),emblem?'#ffffff':(j===rows-1&&colour===sun?gold:colour),
          .84+sin(l*3.7)*.23+.065*cos(a*21)+.08*(1-b))
      }
    }
    for(const s of [-1,1]){
      const p=v((s+1)/2,1)
      const foot=[w*.82*s,deck+.4,z-1.42]
      brace(()=>stay(yard(s),[0,h+1.38,z],.043,pitch))
      // The lower block moves while its belaying pin stays put.
      m.mark(10+hoist/32,()=>stay(p,foot,.038,rope),(_,y)=>(y-foot[1])/(p[1]-foot[1]))
      m.mark(10.5,()=>line(yard(s),p,.05,gold),(_,y)=>hoist*(h+.06-y)/(height+.06))
      brace(()=>tube(yard(s),[yard(s)[0]+s*.34,h+.06,yard(s)[2]],.15,.09,gold))
    }
  }
  function mast(z,h,b,main=false){
    tube([0,deck,z],[0,h,z],.31,.124,oak,8)
    for(let j=0;j<4;j++)tube([0,h-j*3.1,z],[0,h+.18-j*3.1,z],.21+j*.034,.21+j*.034,gold)
    const top=h-5.48
    tube([0,top-.56,z],[0,top+.04,z],.45,.93,rail,9)
    tube([0,top,z],[0,top+.17,z],.97,.97,gold,9)
    for(const s of [-1,1]){
      const p=[0,top,z],q=[w*s,deck+.31,z-1.14],r=[w*s,deck+.31,z+1.11]
      line(q,p,.06,pitch);line(r,p,.06,pitch)
      if(!simple)for(let i=1;i<=14;i++)line(lerp(q,p,i/18),lerp(r,p,i/18),.026,rope)
    }
    square(z,h-1.65,b*.78,3.59,false,main?sun:foe?'#502439':'#ffbd64')
    square(z,top-.28,b,top-deck-2.26,main,foe?'#3e2031':sun)
    if(!main||tier<3)streamer(z,h,main?5.1:3.1,main?.81:.58,main?'#cf2329':dark)
    if(main&&tier<3)streamer(z,h-1.04,3.78,.3,gold)
  }
  const H=17.24+1.08*tier,Z=tier?-1.34:.2
  mast(Z,H,11.32+tier,true)
  if(tier>0){
    mast(4.52,H-2.63,8.66)
    line([0,H,Z],[0,H-2.63,4.52],.052,rope)
  }
  if(tier>=2){
    const z=-5.93
    tube([0,cabin,z],[0,12.6,z],.24,.09,oak)
    for(const s of [-1,1]){
      const corner=[s*3.24,5.49,z-1.22]
      line([0,11.61,z],corner,.07,rope)
      triangleSail([0,11.61,z],[0,5.63,z],corner,false,s===1?'#ffbe61':sun)
      line(corner,[w*.73*s,cabin,-8],.054,rope)
    }
    if(tier===3){
      tube([0,12,z],[0,16.94,z],.21,.09,oak)
      square(z,16,7.2,3.92,false,sun)
      stay([0,16.94,z],[0,H,Z],.052,pitch)
      streamer(z,16.88,4.42,.94,rail)
    }
    streamer(z,12.61,4,.85,'#ca1922')
    line([0,H,Z],[0,12.6,z],.05,pitch)
  }
  const fore=tier?4.52:Z,F=tier?H-2.63:H
  stay([0,F,fore],[0,5.84,12.4],.052,rope)
  for(let j=0;j<2;j++){
    const top=[0,F-1.05-j*2.55,fore+.2+j*2]
    const far=[-.4,5.3+j*.56,9.15+j*2.68],base=[-1,4.6+j*.81,fore+.27+j*3]
    triangleSail(top,base,far,true,j?'#ffdd90':'#ffefc1')
    line(top,far,.044,rope)
    line(far,base,.039,gold)
  }
  for(let j=0;j<stays;j++){
    const s=j===1?-1:1
    const base=[0,F-2.43,fore+.16],end=[s*(2.48+j*.39),deck+1.13,6.11+j*1.29],tip=[0,5.6,12.12]
    const mid=[s*(1.99+j*.2),deck+5.35,7.5,-1,.84,.7]
    tri(base,mid,end,j===2?gold:sun,.96)
    tri(mid,tip,end,rail)
    line(base,end,.047,gold)
    line(end,tip,.056,rope)
  }
  if(tier<2)stay([0,H,Z],[0,cabin+.31,-8.46],.043,pitch)
  if(tier===3){
    square(Z,H+1.49,7.1,2.87,false,sun)
    tube([0,H,Z],[0,H+2.65,Z],.145,.07,oak)
    streamer(Z,H+2.62,6.3,.98,rail)
  }
  tube([0,cabin,-8],[0,cabin+3.25,-8.76],.094,.064,oak)
  streamer(-8.76,cabin+3.25,simple?2.48:2.84,1.36,foe?'#e32e26':dark,!simple&&!foe)
  return m.finish()
}
