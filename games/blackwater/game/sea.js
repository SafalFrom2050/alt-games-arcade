export const PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,atan2,hypot}=Math
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const wrap=x=>atan2(sin(x),cos(x))
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// North is positive z, east positive x. All navigation uses metres and radians.
export const isles=[
  ['Marigold', 32,224,62,'port','The spice market',0],
  ['Twin Teeth',-258,396,54,'arch','Two spires guard the pearls'],
  ['Iron Watch',162,560,68,'fort','Cinder fleet anchorage'],
  ['Laguna',490,330,70,'port','The indigo dyers',1],
  ['Widow’s Rest',526,-142,63,'skull','A skull looks west'],
  ['Rose Atoll',190,-395,51,'reef','Hunting ground of the Wyrm'],
  ['Flint',-236,-325,69,'port','The copper foundry',2],
  ['Ember Crown',-514,20,76,'fire','The smoking mountain'],
  ['Last Light',-627,564,44,'ruin','A bell above the abyss'],
  ['Saffron Cay',-405,713,42,'reef','The outer shoals'],
  ['Crooked Key',343,91,39,'reef','A ring of smugglers'],
  ['Rain Pillar',-40,-116,32,'arch','A perch for frigatebirds'],
  // Northern fjords
  ['Skerry',-240,1080,67,'port','Amber from beneath the ice',3],
  ['Rimegate',151,988,57,'icearch','Ice pilings in the wind gap'],
  ['Blue Ruin',465,1340,81,'glacier','An observatory swallowed by the glacier'],
  ['White Wake',0,1610,76,'floe','Home of the white tusk'],
  ['Starhold',-507,1570,89,'citadel','Lookouts beneath the northern lights'],
  ['Harp Rocks',-622,1220,48,'floe','Fishing boats winter here'],
  // Eastern jade coast
  ['Celadon',1102,190,73,'port','Silk beneath the red roofs',4],
  ['Fallen Gods',1170,570,79,'idol','Guardians at the water’s edge'],
  ['High Gardens',1540,690,72,'falls','A torrent above the mist'],
  ['Lotus Bay',1770,318,76,'pagoda','Lanterns on seven terraces'],
  ['Nine Bells',1680,-151,63,'bells','A monastery of bronze bells'],
  ['Dragon Road',1210,-329,70,'pillars','A forest of stone spears'],
  // Western volcanic chain
  ['Cinder Quay',-1030,-441,66,'port','Sulphur from the black shore',5],
  ['Needle Rocks',-1103,9,60,'basalt','The pirate toll road'],
  ['The Crucible',-1458,110,99,'fire','Great vents of molten rock'],
  ['Chain Keep',-1760,-314,72,'iron','Home of the Ash Guard'],
  ['The Caldera',-1615,-776,88,'crater','A broken ring of lava'],
  ['The Chimes',-1160,-893,66,'basalt','The wreck of the Kittiwake']
].map(([name,x,z,r,type,hint,market],id)=>({name,x,z,r,type,hint,market,id,region:id<12?0:1+Math.floor((id-12)/6)}))

// Chart centres and metre spans share a scale across the four local charts.
// The overview covers the sea boundary as well as the lateral passages.
export const regions=[
  {name:'Three Keys',short:'Keys',x:0,z:120,span:1840,hue:'#efc16d'},
  {name:'Frost Sound',short:'North',x:-80,z:1310,span:1780,hue:'#9cddff'},
  {name:'Jade Coast',short:'East',x:1405,z:173,span:1690,hue:'#8dffcf'},
  {name:'Ash Belt',short:'West',x:-1355,z:-360,span:1780,hue:'#ff9864'},
  {name:'All waters',short:'World',x:0,z:300,span:4490,hue:'#ffe18a'}
]
export const bounds={west:-2040,east:2040,south:-1190,north:1940}
export const zoneAt=({x,z})=>z>857?1:x>822?2:x< -823?3:0
// Front paths are analytical so a saved voyage and its paused chart
// agree. Velocities from the same curves give the next leg on the map.
const weatherTracks=[
  ['Squall',-275,236,315,429,.042,0,212,1],
  ['Ice squall',49,1361,508,238,-.033,1.45,238,.94],
  ['Monsoon',1450,207,229,468,.041,-.76,250,1],
  ['Ash wind',-1492,-361,196,410,-.054,.54,242,.89]
]
export function frontsAt(t,fronts=[]){
  for(let i=0;i<weatherTracks.length;i++){
    const [name,x,z,rx,rz,w,phase,r,strength]=weatherTracks[i]
    const a=t*w+phase
    const o=fronts[i]??(fronts[i]={name,r,strength,index:i})
    o.x=x+sin(a)*rx;o.z=z+cos(a)*rz
    o.nextX=x+sin(a+8*w)*rx;o.nextZ=z+cos(a+8*w)*rz
  }
  return fronts
}
export const shoals=[
  [-438,1285,11],[39,1125,15],[254,1373,13],[-148,1476,14],[311,1651,17],
  [-713,1441,12],[16,929,10],[-360,932,13],[594,1190,11],[12,1772,22],
  [1265,359,10],[1430,515,13],[1624,128,11],[1242,-38,9],[1577,-368,13],
  [-1184,-231,11],[-1533,-311,15],[-1393,-731,13],[-1710,16,16],[-978,-748,20]
].map(([x,z,r],index)=>({x,z,r,ice:index<10,name:index<10?'Ice floe':'Reef'}))
export const eddies=[
  {x:-481,z:1414,r:80,dir:1},{x:1465,z:72,r:92,dir:-1},{x:-1374,z:-472,r:94,dir:1},
  {x:-1095,z:316,r:72,dir:-1},{x:1016,z:747,r:84,dir:1},{x:65,z:-691,r:110,dir:-1}
]
export const wrecks=[
  ['Snowbird',-2,1023,'Ice pilot','12% less drift from currents per rank.','East of Skerry, between the ice arch and the northern harbour.'],
  ['Lacquer Rose',1361,221,'Sailing master','More speed into headwinds and 20% less cargo drag per rank.','East of Celadon, under the outer cliffs of the Jade Coast.'],
  ['Ashen Bell',-1356,-581,'Powder runner','Each square hit cuts the reload by 0.17 s per rank.','South of the western whirlpool, near the Caldera’s eastern shore.']
].map(([name,x,z,role,perk,hint],index)=>({name,x,z,role,perk,hint,index,id:30+index,market:3+index,region:index+1,type:'wreck',r:4}))
// Each field station faces a different landmark. Captures record the
// elapsed time, enough to revisit the same pose without storing images.
export const liveries=[
  ['Teal & gold','#0b5660','#804127','#ffbd4e'],
  ['Marigold','#e8a43a','#813726','#fff2ae'],
  ['Icebreaker','#b4e9ff','#224575','#53efff'],
  ['Jade lacquer','#03b58d','#193d42','#ffdb6a'],
  ['Obsidian','#231e32','#611735','#ff6338']
]
export const stations=[
  ['Scarlet macaw',10,-55,-109,'parrot','The red flock roosts in the smugglers’ palms.'],
  ['Frigatebird',8,43,-131,'frigate','Watch the forked tails circling the ruined lighthouse.'],
  ['Blue marlin',5,-59,-133,'marlin','Sword-shaped bills break the water by the rose reef.'],
  ['Puffin',13,42,-118,'puffin','A raft of puffins under the ice arch takes flight.'],
  ['Snowy owl',16,-129,-171,'owl','A silent hunter patrols the blue castle walls.'],
  ['Humpback',14,33,-174,'whale','The observatory marks a winter calving ground.'],
  ['Crowned crane',21,18,-176,'crane','White wings drift past the roofs of Lotus Bay.'],
  ['Kingfisher',20,40,-152,'fisher','A bolt of blue darts across the waterfall.'],
  ['Golden koi',19,-21,-171,'koi','Giants carved from stone stand over the carp.'],
  ['Peregrine',25,-8,-149,'hawk','The falcon drops from the tallest basalt column.'],
  ['Flying fox',27,42,-146,'bat','Broad russet wings glow above the prison walls.'],
  ['Giant manta',28,-39,-162,'ray','The black rays leap clear of the volcanic bay.']
].map(([name,isle,dx,dz,species,hint],index)=>{
  const land=isles[isle],region=land.region
  const site={name,x:land.x+dx,z:land.z+dz,species,hint,index,isle,region,id:33+index,r:3,type:'watch'}
  site.a=bearing(site,land)
  site.limit=20-index%3*2;site.reward=60+20*(index%3)
  return site
})
export const chartSites=[...isles,...wrecks,...stations]
// Each prize follows a loop even when the captain is on another course.
// Reserve permanent destination IDs so a save can resume an interception.
export const lanes=[
  ['Goldwing',-605,-411,147,115,.056,.51,155,['sloop'],'A lone cutter protects a stolen powder ship.'],
  ['Winter Rose',11,1335,114,87,-.071,.64,215,['sloop','sloop'],'Twin cutters guard the amber fleet in the fog.'],
  ['Silk Viper',1804,604,119,77,.083,2.74,285,['brig','sloop'],'A brig and a cutter. Watch the flagship’s mortar.'],
  ['Ash Regent',-1600,-132,89,68,-.085,1.41,390,['brig','brig','sloop'],'Three escorts and a pair of deck mortars.']
].map(([name,x,z,rx,rz,rate,start,reward,guards,hint],region)=>({
  name,x,z,rx,rz,rate,start,reward,guards,hint,region,id:chartSites.length+region,type:'prize'
}))
export function formation(lane,t,body={}){
  const a=lane.start+lane.rate*t
  body.x=lane.x+sin(a)*lane.rx
  body.z=lane.z+cos(a)*lane.rz
  body.vx=cos(a)*lane.rx*lane.rate
  body.vz=-sin(a)*lane.rz*lane.rate
  body.speed=hypot(body.vx,body.vz)
  body.a=atan2(body.vx,body.vz)
  return body
}
export function chartObjects(g){
  return g.fleets?[...chartSites,...g.fleets]:chartSites
}
export const vaults=[
  {x:-219,z:336,name:'Pearl Gate',id:1,clue:'South-east of Twin Teeth, between the golden buoys.',runes:[0,2,1]},
  {x:443,z:-128,name:'Bone Gate',id:4,clue:'West of the great skull at Widow’s Rest.',runes:[2,0,1,2]},
  {x:-427,z:67,name:'Ember Gate',id:7,clue:'Beneath the volcano, on the north-east shore.',runes:[1,2,1,0,2]}
]
export const hunts=[
  {x:89,z:450,name:'Cinder fleet'}, {x:185,z:-288,name:'Reef Wyrm'}, {x:-461,z:511,name:'The Blackwater'}
]
export const ports=isles.filter(i=>i.type==='port')
export const shades=['Vermilion','Lagoon','Midnight','Ivory','Royal','Sunfire']
export const pigments=['#b72625','#087c80','#232039','#f8da95','#55255e','#f3661b']
export const caches=[
  [-96,121,'Brass compass','South-west of the Marigold light. Look for the channel leading to Rain Pillar.'],
  [251,406,'Cracked spyglass','Seek the gap between Iron Watch and the indigo port. Sail towards the fort.'],
  [390,-319,'Silver conch','Off the corkscrew coast. The skull lies north-east and Rose Atoll south-west.'],
  [-365,506,'A pearl earring','North-west of Twin Teeth, just before the storm line.'],
  [-625,-156,'The furnace coin','Follow the setting sun south-west from the volcano.'],
  [-108,-351,'Ship’s hourglass','Sail east from Flint and keep the port on the northern horizon.'],
  [-631,719,'Bell clapper','Go due north of Last Light until you draw level with Saffron Cay.'],
  [123,717,'Captain’s seal','Round the west corner of Iron Watch. Keep north beyond its tallest flag.']
].map(([x,z,name,clue],id)=>({x,z,name,clue,id}))
export const hulls=['Kestrel','Corsair','Sovereign','Tempest']
export const ranks=['Cutter','Brig','Galleon','Man-of-war']
export const sizeOf=t=>[.73,.93,1.12,1.26][t]
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function latitude(p){
  const frost=smooth((p.z-741)/242),jade=smooth((p.x-740)/364)*(1-frost)
  const ash=smooth((-p.x-735)/337)*(1-frost)
  return {frost,jade,ash}
}
export function daylight(p,time){
  const {frost,jade,ash}=latitude(p)
  const hour=time*.0139
  const sunset=smooth((.36-cos(hour))/.93)
  const dusk=smooth((-.48-cos(hour))/.55)
  const night=clamp(frost*.96+dusk*(1-.96*frost))
  const warmth=clamp(.15*jade+.82*ash+.78*sunset)*(1-night)
  const azimuth=.57+sin(hour*.93)*1.72
  const altitude=.09+.24*Math.max(0,cos(hour))+.14*night-.07*ash
  return {frost,jade,ash,night,warmth,azimuth,altitude}
}
export function swell(x,z,t,s){
  const a=sin(x*.18+z*.126-t*1.61)
  const h=.23*a+.043*(a*a-.5)+.124*sin(x*.086-z*.31+t*2.03)+
    .051*sin(x*.51+z*.2-t*2.5)+(.21+.088*s)*sin(x*.053+z*.091-t*1.03)
  let y=h*(1+2.29*s)
  for(const e of eddies){
    const u=x-e.x,v=z-e.z
    if(Math.abs(u)>e.r||Math.abs(v)>e.r)continue
    const r2=(u*u+v*v)/(e.r*e.r)
    if(r2<1)y-=3.9*(1-Math.sqrt(r2))**3
  }
  return y
}
// Camera basis doubles as the world-to-screen transform for labels and particles.
export function view(x,y,z,a,p,f,w,h,shift=0){
  const ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p)
  const right=[ca,0,-sa],up=[sa*sp,cp,ca*sp],forward=[sa*cp,-sp,ca*cp]
  function project(X,Y,Z){
    const dx=X-x,dy=Y-y,dz=Z-z,d=sa*dx+ca*dz,depth=d*cp-dy*sp
    if(depth<.45)return null
    return {x:w*(.5+shift)+(dx*ca-dz*sa)*f/depth,y:h*.5-(dy*cp+d*sp)*f/depth,d:depth,k:f/depth}
  }
  return {x,y,z,a,p,f,w,h,right,up,forward,shift,project,horizon:h*.5-f*Math.tan(p)}
}
