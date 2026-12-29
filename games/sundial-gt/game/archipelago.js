// Island coordinates are local to each centre. Joined roads share a control
// point, including the landing of each span. All distances are in metres.
export const regions=[
 {name:'Isola di Sole',x:0,z:0,ink:'#ffce61',tag:'Villas, vineyards & the old post road',port:4,home:7},
 {name:'Monte Nero',x:0,z:1440,ink:'#ff8864',tag:'Volcanic rim & high hairpins',port:11,home:12},
 {name:'Porto Neon',x:1440,z:0,ink:'#ff88c7',tag:'Night markets & the elevated railway',port:16,home:17},
 {name:'Costa Verde',x:-1440,z:0,ink:'#7efacb',tag:'Rainforest, rapids & lost ruins',port:21,home:22},
 {name:'Saltwind',x:0,z:-1440,ink:'#ffe5b0',tag:'Dunes, long straights & a dry lake',port:26,home:27}
]
export const geo=(i,x,z)=>[regions[i].x+x,regions[i].z+z]
export function regionAt(x,z){
 if(Math.abs(x)>Math.abs(z))return x>720?2:x< -720?3:0
 return z>720?1:z< -720?4:0
}
export const links=[],ways={},highways=[]
function line(id,region,way,w=5.6,kind=0,extra={}){
 const road={id,region,way:way.map(p=>geo(region,...p)),w,kind,...extra}
 highways.push(road)
 ways[id]=road
 if(road.span)links.push(road)
}
// The caldera. Clockwise coast road, a high summit pass and the old mine.
line('rim',1,[[-10,-380],[-114,-362],[-217,-312],[-293,-233],[-356,-116],[-381,5],[-333,142],[-265,257],[-122,343],[10,359],[136,338],[236,284],[328,179],[369,47],[358,-93],[302,-220],[222,-300],[95,-360],[-10,-380]])
line('descent',1,[[35,108],[19,63],[-30,24],[-94,35],[-137,97],[-182,126],[-220,113],[-225,71],[-194,45],[-105,-3],[-86,-44],[-111,-75],[-205,-68],[-254,-96],[-259,-133],[-220,-155],[-119,-145],[-62,-184],[-40,-241],[-90,-273],[-148,-242],[-200,-214],[-250,-212],[-293,-233]],5.3)
line('ash',1,[[35,108],[102,124],[159,97],[195,45],[221,6],[276,-48],[260,-95],[155,-99],[133,-132],[160,-176],[102,-233],[22,-274],[-10,-380]],5,1)
line('spire',1,[[-225,71],[-278,134],[-265,205],[-179,242],[-56,223],[35,185],[35,108]],4.9)
line('lava',1,[[35,185],[98,215],[168,197],[195,130],[276,121],[328,179]],4.5,1)
line('shaft',1,[[236,284],[165,249],[98,215]],4.2,1)
// Port. Long viaduct alongside the express and a tighter grid downtown.
line('bay',2,[[-360,116],[-306,212],[-226,303],[-125,346],[2,363],[138,351],[250,273],[337,181],[379,63],[375,-89],[313,-194],[225,-285],[112,-350],[-46,-380],[-183,-333],[-266,-268],[-333,-180],[-365,-50],[-360,116]],6.8)
line('metro',2,[[-360,116],[-277,116],[-173,116],[-30,116],[117,116],[227,116],[271,79],[274,8],[262,-52],[210,-91],[116,-93],[-30,-93],[-173,-93],[-255,-102],[-305,-133],[-333,-180]],6.3)
line('canal',2,[[-365,-50],[-277,10],[-173,10],[-30,10],[117,10],[184,10],[274,8],[379,63]],5.5)
line('market',2,[[-226,303],[-182,235],[-173,116],[-173,10],[-173,-93],[-174,-207],[-183,-333]],5.1)
line('crown',2,[[2,363],[1,260],[-30,211],[-30,116],[-30,10],[-30,-93],[-30,-207],[-46,-380]],6.5)
line('pier',2,[[250,273],[160,236],[117,175],[117,116],[117,10],[116,-93],[120,-207],[112,-350]],5.6)
line('arcade',2,[[-306,212],[-182,235],[-30,211],[55,192],[117,175],[225,177],[337,181]],5.4)
line('docks',2,[[-266,-268],[-174,-207],[-30,-207],[120,-207],[191,-191],[210,-91]],5.2)
line('wharf',2,[[120,-207],[174,-255],[225,-285]],4.8)
// Verde. Forest rally route through the gorge, interlacing with a pass.
line('coast',3,[[374,48],[342,151],[264,260],[150,322],[27,355],[-106,352],[-231,284],[-334,177],[-375,44],[-368,-84],[-307,-199],[-212,-299],[-87,-366],[45,-371],[168,-328],[260,-259],[344,-136],[374,48]],5.3)
line('flood',3,[[342,151],[289,143],[246,109],[199,44],[104,36],[25,88],[-42,81],[-83,14],[-72,-55],[-85,-114],[-142,-135],[-202,-96],[-206,-34],[-177,54],[-220,127],[-284,146],[-334,177]],5.6,1)
line('ruin',3,[[150,322],[136,242],[57,200],[25,88],[34,18],[110,-47],[122,-110],[62,-166],[0,-194],[-18,-268],[-87,-366]],4.7,1)
line('rain',3,[[-231,284],[-143,263],[-49,209],[57,200],[174,163],[246,109]],4.8,1)
line('grove',3,[[-307,-199],[-247,-151],[-142,-135],[0,-194],[121,-205],[199,-162],[260,-259]],5.2)
line('shrine',3,[[121,-205],[188,-83],[199,44]],4.2,1)
line('canopy',3,[[-177,54],[-137,137],[-143,263]],4.3,1)
// Salt lake and stone desert. The strip has a long, straight approach.
line('basin',4,[[27,380],[151,343],[259,260],[329,161],[378,44],[372,-85],[318,-201],[200,-316],[85,-371],[-40,-378],[-196,-327],[-299,-223],[-369,-96],[-382,25],[-339,145],[-246,266],[-116,345],[27,380]],6.2)
line('strip',4,[[-382,25],[-280,28],[-157,28],[0,28],[177,28],[276,28],[378,44]],9)
line('dunes',4,[[27,380],[21,300],[-41,228],[-163,231],[-195,177],[-156,123],[-157,28],[-151,-58],[-73,-109],[38,-138],[85,-211],[57,-280],[85,-371]],5.5,1)
line('quarry',4,[[-299,-223],[-219,-223],[-148,-223],[-79,-223],[-34,-237],[-7,-270],[-16,-306],[-63,-315],[-125,-288],[-196,-327]],6,1)
line('circuit',4,[[259,260],[192,215],[142,165],[103,185],[29,153],[0,28],[-12,-42],[38,-138],[152,-123],[177,-70],[177,28],[181,114],[245,151],[276,95],[276,28],[282,-112],[318,-201]],5.7)
line('salt',4,[[-369,-96],[-270,-83],[-151,-58],[-148,-147],[-79,-223]],4.8,1)
line('stacks',4,[[-339,145],[-285,181],[-229,212],[-163,231]],4.5,1)
line('runway',4,[[85,-211],[183,-229],[257,-206],[318,-201]],5,1)
// These lanes are graded after the historic island so its timed drives
// and south-coast trail profiles remain unchanged.
line('marina',0,[[300,213],[295,261],[261,310],[217,344],[172,352],[149,334],[155,287]],4.2,0,{title:'Porto Limone'})
line('groves',0,[[-354,143],[-323,197],[-274,240],[-235,256],[-209,292]],4.3,0,{title:'Olive Hill'})
line('skyline',2,[[-226,303],[-176,366],[-119,404],[-25,427],[80,421],[186,368],[250,273]],6.7,0,{raised:true,title:'Skyline Drive'})
// Straight crossings give a clean grade at each anchorage and a long view.
function span(id,a,b,title,style='bridge'){
 line(id,0,[a,b],7,0,{span:style,title})
}
span('north',[-10,373],geo(1,-10,-380),'Crown Bridge')
span('east',[323,116],geo(2,-360,116),'Blue Lantern Tunnel','tunnel')
span('west',[-406,48],geo(3,374,48),'Fisherman’s Crossing')
span('south',[27,-352],geo(4,27,380),'Solar Causeway')
span('cloud',geo(1,-293,-233),geo(3,264,260),'Cloud Viaduct')
span('dawn',geo(1,302,-220),geo(2,-226,303),'Dawn Suspension')
span('breeze',geo(2,-266,-268),geo(4,259,260),'Trade Wind Bridge')

export const convoyColors=['ffbc26','fa392b','42ffce','3396f2','ff438f','fff0c4']
export const stops=[
 [1,-10,-380,'Ember Quay','The ferry crosses under Crown Bridge. I spotted an old roadster on the way up.'],
 [1,-293,-233,'Cinder Lodge','The fastest way down the pass ends here.'],
 [1,35,108,'Caldera','On a clear day you can see three bridges.'],
 [1,-265,205,'The Observatory','Thirteen pulses. Then three lights on the White Mile in Saltwind. Try the lake after 22:00.'],
 [1,302,-220,'Sulphur Bay','Look for the rock arch on the rim road.'],
 [2,-360,116,'Lantern Port','Follow the blue lights under the sea.'],
 [2,-30,10,'Neon Square','The pink signs point to the Night Shift meet at Star Pier.'],
 [2,250,273,'Star Pier','The wheel keeps turning after midnight.'],
 [2,120,-207,'Freight Yard','The old customs sheds still smell of coffee.'],
 [2,274,8,'Central Station','The last train runs above the boulevard.'],
 [3,374,48,'Coral Landing','The fishing boats come in before the rain.'],
 [3,-334,177,'Rain House','A dry porch at the end of the gorge.'],
 [3,-177,54,'Temple Falls','Take the muddy road beneath the falls.'],
 [3,136,242,'Sunken Court','A city lost to the roots of the forest.'],
 [3,0,-194,'Orchid Crossing','Flowers follow the flood line.'],
 [4,27,380,'Saffron Jetty','Salt merchants still sail north at dawn.'],
 [4,-382,25,'Mirage Motors','Line up east for the timing lights.'],
 [4,177,28,'White Mile','Free drive, 22:00–02:00. Cross three violet circles within 30 seconds of the first.'],
 [4,-299,-223,'Fossil Pit','Copper rings show where to jump.'],
 [4,259,260,'Kite Mesa','Watch the gliders turn above the stone stacks.']
].map(([region,x,z,...rest])=>[...geo(region,x,z),...rest,region])

// The three jumps in the old pit, a forest crest and the skyway are part
// of the terrain, so a driver can explore them without entering a race.
export const launches=[
 ['quarry',-232,-223,2.9],['quarry',-166,-223,3.25],['quarry',-105,-223,3.6],
 ['dunes',-105,228,2.2],['flood',143,36,2.4]
]
export const secretWay=[[-392,-341],[-392,-349],[-392,-364],[-406,-397],[-454,-420],[-532,-479],[-566,-536],[-552,-593],[-562,-656],[-609,-702],[-672,-755],[-737,-810],[-813,-861],[-908,-866],[-997,-808],[-1030,-717],[-999,-632],[-925,-599],[-849,-620],[-809,-683],[-822,-742],[-880,-772],[-930,-753],[-946,-708],[-920,-671]]
