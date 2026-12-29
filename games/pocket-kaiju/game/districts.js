// Each waterfront is cut from the street grid. The same quays, passages
// and bridge decks are used for collision, ferry lanes, 3D art and maps.
// A gap along X has a north/south channel. Coordinates are in metres.
export const plans=[
  {
    seed:9884,monument:[0,-70,8,64],loot:[[148,42],[-86,2],[-35,-152]],
    xs:[34,68,102,136,170],zs:[34,68,102,136,170],
    rivers:[[108,-180,130,180],[-180,-130,108,-108]],
    bridges:[[119,34,0],[119,-68,0],[119,136,0],[-34,-119,1],[68,-119,1]],
    sights:[{type:'wheel',x:88,z:146},{type:'arch',x:-68,z:105}],
    night:0,weather:'petals',skyline:32,challenge:60,
    zone:(x,z)=>x>130?'port':z>110&&x<0?'grove':z<-130?'old':x<-102?'high':''
  },
  {
    seed:123,monument:[-32,-102,11,72],loot:[[-153,84],[146,7],[64,-164]],
    xs:[32,62,102,146,185],zs:[32,65,102,143,182],
    rivers:[[-200,-59,68,-38],[68,-59,96,82],[96,39,200,60]],
    bridges:[[-146,-48,1],[-32,-48,1],[32,-48,1],[82,0,0],[146,49,1]],
    sights:[{type:'arch',x:0,z:142},{type:'fountain',x:62,z:102}],
    night:.52,weather:'lanterns',skyline:24,challenge:70,
    zone:(x,z)=>x<-110&&z>0?'grove':x>108&&z<-65?'high':Math.abs(z)>117?'old':''
  },
  {
    seed:606,monument:[-36,-108,16,34],loot:[[-104,132],[172,-32],[19,-162]],
    xs:[36,71,108,144,180,216],zs:[36,71,108,148,186],
    rivers:[[77,-196,102,196],[102,78,230,102]],
    bridges:[[90,-108,0],[90,0,0],[90,148,0],[180,90,1]],
    sights:[{type:'fountain',x:-108,z:108},{type:'arch',x:-108,z:-36}],
    night:0,weather:'sand',skyline:36,challenge:68,
    zone:(x,z)=>x>107&&z<-80?'high':x<-108&&z<0?'beach':z>117?'grove':x<-115?'old':''
  },
  {
    seed:440,monument:[-34,-174,12,108],loot:[[-34,-224],[-166,64],[137,-36]],
    xs:[34,68,104,144,186],zs:[34,68,102,139,174,212,251],
    rivers:[[-140,-261,-109,261],[75,-261,98,90],[98,40,195,62]],
    bridges:[[-124,-174,0],[-124,-34,0],[-124,139,0],[86,-139,0],[86,0,0],[144,51,1]],
    sights:[{type:'wheel',x:144,z:187},{type:'arch',x:0,z:142}],
    task:'relay',tasks:[[-68,-68],[144,0]],target:'Substation',
    brief:'Smash both substations to cut the tower shield.',bossHP:37,
    night:1,weather:'rain',skyline:48,challenge:78,
    zone:(x,z)=>x<-140||x>101&&z>70?'port':Math.abs(x)<68&&z>74?'grove':z<-74||Math.abs(x)>74?'high':''
  },
  {
    seed:129,monument:[-106,-112,9,72],loot:[[-148,146],[-140,-172],[212,-86]],
    xs:[35,71,106,146,185,229],zs:[36,74,112,150,189],
    rivers:[[-240,-68,77,-42],[77,-68,100,103],[100,43,240,68]],
    bridges:[[-185,-55,1],[-71,-55,1],[0,-55,1],[88,0,0],[146,55,1],[229,55,1]],
    sights:[{type:'wheel',x:34,z:-84},{type:'fountain',x:-71,z:150}],
    task:'bell',tasks:[[35,-104],[-146,36]],target:'Bell tower',
    brief:'Land a Stomp by each bell. Jump the answering wave.',bossHP:39,
    night:.32,weather:'rain',skyline:25,challenge:80,
    zone:(x,z)=>x<-103&&z>43?'grove':x>106&&z<-90?'high':z>100||x<-148?'old':''
  },
  {
    seed:1689,monument:[36,-115,16,38],loot:[[-193,42],[212,108],[0,-191]],
    xs:[36,74,115,155,194,235,272],zs:[36,74,115,153,191,226],
    rivers:[[-285,-68,285,-41],[81,-147,149,-68],[81,-41,109,148],[-188,-41,-121,66]],
    bridges:[[-235,-55,1],[-74,-55,1],[0,-55,1],[194,-55,1],[95,74,0],[-153,0,0]],
    sights:[{type:'wheel',x:-71,z:159},{type:'fountain',x:-36,z:74}],
    task:'ferry',tasks:[[-143,-55,56],[95,24,-38]],target:'Ferry',
    brief:'Swim up to both striped ferries. Catch them before they turn.',bossHP:42,
    night:.02,weather:'foam',skyline:31,challenge:86,
    zone:(x,z)=>x<-186?'grove':x>159||z<-150?'beach':z>158?'port':x<-77&&z<-74?'high':''
  },
  {
    seed:2016,monument:[115,-150,14,51],loot:[[-175,42],[197,118],[39,-206]],
    xs:[36,76,115,157,198,239],zs:[36,76,115,150,192,230],
    rivers:[[-245,156,245,238],[162,-105,245,156],[82,-34,162,-5],[-110,-235,-82,-84]],
    bridges:[[115,-20,1],[-96,-150,0]],
    sights:[{type:'wheel',x:-157,z:36},{type:'arch',x:0,z:-115}],
    task:'race',tasks:[[-115,78],[76,115],[115,-75]],target:'Parade gate',
    brief:'Run through the three parade gates in order. Each gives a speed boost.',bossHP:43,
    night:.2,weather:'confetti',skyline:22,challenge:78,
    zone:(x,z)=>z>111||x>115&&z>-70?'beach':x<-110&&z<0?'grove':z<-122?'old':x<-82?'high':''
  },
  {
    seed:384,monument:[-36,-199,15,142],loot:[[169,-162],[0,230],[-201,70]],
    xs:[36,76,116,158,200,242],zs:[36,76,116,158,199,240,282],
    rivers:[[83,-287,110,179],[110,122,250,152],[-250,122,83,152],[-194,-113,-123,-78],[110,-112,193,-81]],
    bridges:[[97,-199,0],[97,-36,0],[97,76,0],[158,137,1],[0,137,1],[-158,137,1]],
    sights:[{type:'wheel',x:200,z:242},{type:'fountain',x:-115,z:-158}],
    task:'mirror',tasks:[[-116,76],[158,-36]],target:'Solar mirror',
    brief:'Break the two mirrors. Jump the sweeping rays or throw from afar.',bossHP:46,
    night:.12,weather:'sand',skyline:61,challenge:85,
    zone:(x,z)=>x<-159&&z>0?'beach':z>183?'port':z<-92||x>120?'high':''
  },
  {
    seed:683,monument:[-118,-157,17,41],loot:[[-246,-71],[34,-210],[162,152]],
    xs:[37,78,118,158,200,242,284],zs:[37,78,117,157,198,240],
    rivers:[[-293,-112,293,-84],[-235,-173,-164,-112],[84,-84,112,187],[-293,124,-115,151]],
    bridges:[[-242,-98,1],[-118,-98,1],[0,-98,1],[158,-98,1],[98,0,0],[98,157,0],[-158,137,1]],
    sights:[{type:'crane',x:-157,z:-157},{type:'fountain',x:37,z:78}],
    task:'vent',tasks:[[-158,78],[158,117],[118,-157]],target:'Volcanic vent',
    brief:'Stomp the three vents shut. Keep clear of the glowing craters.',bossHP:52,
    night:.94,weather:'snow',skyline:22,challenge:90,
    zone:(x,z)=>z<-116&&x<-70?'port':Math.abs(x)>146||z>118?'lava':z<-120?'grove':x>80?'high':'old'
  }
]
function rect(a,b,c,d){
  return {x:(a+c)*.5,z:(b+d)*.5,w:c-a,d:d-b}
}
function inside(q,x,z,w=0,d=w){
  return Math.abs(q.x-x)<q.w*.5+w&&Math.abs(q.z-z)<q.d*.5+d
}
export const waterRect=(g,x,z,w=0,d=w)=>g.channels.some(q=>inside(q,x,z,w,d))
export const onWater=(g,x,z)=>waterRect(g,x,z)&&!g.bridges.some(q=>!q.broken&&inside(q,x,z))
const axis=xs=>[...xs.map(n=>-n).reverse(),0,...xs]
export function geography(cfg){
  const axes=axis(cfg.xs),rows=axis(cfg.zs)
  const X=cfg.xs.at(-1)+6,Z=cfg.zs.at(-1)+6
  const channels=cfg.rivers.map(([a,b,c,d])=>rect(Math.max(-X,a),Math.max(-Z,b),Math.min(X,c),Math.min(Z,d)))
  const bridges=cfg.bridges.map(([x,z,ns])=>{
    const water=channels.find(q=>inside(q,x,z))
    if(!water)throw Error('Bridge outside channel in '+cfg.name)
    const width=ns?12:water.w+1,depth=ns?water.d+1:12
    return {x:ns?x:water.x,z:ns?water.z:z,w:width,d:depth,ns}
  })
  const info={X,Z,axes,rows,channels,bridges}
  // Subdivide dry ground at quay edges. Each patch is still one instance.
  const cuts=(segments,size)=>[...new Set([-size,...segments.flat(),size])].sort((a,b)=>a-b)
  const xx=cuts(channels.map(q=>[q.x-q.w/2,q.x+q.w/2]),X)
  const zz=cuts(channels.map(q=>[q.z-q.d/2,q.z+q.d/2]),Z)
  const land=[],quays=[]
  for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
    const q=rect(xx[i-1],zz[j-1],xx[i],zz[j])
    if(waterRect(info,q.x,q.z))continue
    land.push(q)
    for(const s of [-1,1]){
      const x=q.x+s*q.w*.5,z=q.z+s*q.d*.5
      if(Math.abs(x)===X||waterRect(info,x+s*.01,q.z))quays.push({x,z:q.z,ns:1,len:q.d,s})
      if(Math.abs(z)===Z||waterRect(info,q.x,z+s*.01))quays.push({x:q.x,z,ns:0,len:q.w,s})
    }
  }
  function routes(v,horizontal,r){
    const spans=[]
    let start
    for(let a=-r+3;a<=r-3;a++){
      const clear=!(horizontal?onWater(info,a,v):onWater(info,v,a))
      if(clear&&start==null)start=a
      if((!clear||a===r-3)&&start!=null){spans.push([start+2,a-2]);start=null}
    }
    return spans
  }
  return {...info,land,quays,routes}
}
