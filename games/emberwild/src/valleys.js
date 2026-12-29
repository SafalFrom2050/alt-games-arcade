/*
 Open sanctuaries. The letters are local chart addresses, not a prescribed
 route. Lowercase names on a gate need every seal; alternatives use |.
 Rooms, hidden duets and the condition of the land persist independently.
*/
import {dist,sample,along,roll,clamp} from './land.js'
const charts={}
function basin(id,title,at,legend,turn,detail,links,rooms,home){
 charts[id]={title,at,legend,turn,detail,links,home,rooms:rooms.split(';').map(row=>{
  let [name,kind,needs='']=row.trim().split('/')
  return {name,kind,needs}
 })}
}
const mill='ab ac ad be bd cf cg dh eh fh gh ei ij fj gj hk jk kl'
const delta='ab ac bd ce bf ef dg fg fh ei hi gj hj ik jk jl kl'
const coil='ab ac bc bd ce df de eg fh fi gi gj hj ik jk kl'
const ridge='ab ac ad be cf dg ef fg eh fi gj hi ij hk jk ki kl'
basin(2,'The clay orchard',3,'The kiln has two mouths. Open either vent, then trace the paw prints under the press.',
 'Underpress','The small dark tunnel lifts into a nursery. A clay animal has left paw prints on the ceiling.',mill,
 'Potting bench/start;Clay vent/briar;Reed vent/loom;Lamplighters/talk;Fire cherries/paws/b;Soft clay/mite/c;Potter’s cache/secret/c;Underpress/burrow/b|c;Lost moulds/mites/e;White slip/loom/h;Pear stove/pin/j;The first firing/echo/k','home')
basin(5,'The leaning mill',4,'Free both drive wheels. The one you start first lends its strength to the other. Find the passage behind the sails.',
 'Weir','The weir drops. A shoal of little orange fish shoots through the orchard.',delta,
 'Apple store/start;Barrel room/pad;Sugar loft/mites;West wheel/gear/b;East wheel/ram/c;Weir/burrow/de;Dry race/orchard/f;Cider house/turn/f;Back stair/secret/e;Spillway/mix/g|h;Mill roof/echo/j;Orchard lifting/loom/k','wheel')
basin(8,'The wind library',4,'The shelves turn like weather vanes. Find a way through the kitchen or the bindery, then let Sedge into the flues.',
 'Library flues','The shelves turn into the wind. A letter that spent eleven years aloft settles into your lap.',coil,
 'Index/start;Scullery/ram;Book cellar/prism;Kitchen/pads/b;Bindery/mills/c;Pot lids/archers/d;Salt books/duet/e;Roof tiles/secret/f;Library flues/burrow/f|g;Turning shelf/cross/i;Weather vane/rams/j;Reading balcony/sound/k','column')
basin(10,'A camera of brass',5,'Two reflections of the fever ward. Bring the nursery and its shadow into focus. The darkroom is too small for boots.',
 'Darkroom','Light leaks through the lid. The girl on the blanket turns in her sleep.',ridge,
 'The bellows/start;Blue portrait/loom;Dust cleaners/briar;Amber portrait/gear;Nursery/prisms/b;Silver salts/secret/c;Its shadow/roar/d;Blue shutter/pad/e;Darkroom/burrow/eg;Amber shutter/turn/g;Exposed film/duet/i;Window of noon/archers/k','wheel')
basin(13,'The stilt kitchens',4,'Take the high walk or follow the floating ovens. Close the pantry sluice and Sedge can crawl inside.',
 'Sluice','The river lets go of the ovens. A copper pan floats to the top with a tiny dry patch inside.',delta,
 'Landing/start;High walk/bows;Water oven/tide;Chimneys/gear/b;Dough boats/shoal/c;Sluice/pads/d|e;Laundry/secret/d;Mouse hole/burrow/f;The stove/rams/h;Bakery/turn/h;Steam vent/duet/j;Breakfast bell/flock/k','skiff')
basin(16,'Ward on the water',4,'Break the dam or restart the pump. Free the cradle boats and follow them back to the sickroom.',
 'Boat cradle','The waterline drops a whole storey. Another blue blanket is folded under the first.',mill,
 'The quay/start;Stretcher pier/archers;Pump house/gears;Lamp ward/secret;The dam/horde/b;Overflow/tide/c;Pendulum/turn/c;Boat cradle/burrow/e|f;Downriver/roar/h;Medicine boat/shoal/h;Night watch/duet/j|i;The sickroom/cross/k','skiff')
basin(19,'Bridgewrights’ camp',3,'The bridge used to ring like porcelain. Wake one end, then race the sound through either arch.',
 'Sound box','Inside the truss, a hundred donated cups are humming together. You can pick out the chipped ones.',coil,
 'The camp/start;Mug tree/prism;Potsherds/mix;North arch/pads/b;South arch/gear/c;Delft kiln/duet/d;Firing line/rams/e;Handle store/secret/f;Sound box/burrow/f|g;Trestle/roar/i;Glaze house/gears/j;The high splice/canon/k','arch')
basin(23,'The turning garden',5,'Find the two seasons of the garden. Melt a way to the well. Sedge can smell the bulbs under the ice.',
 'Deep well','One by one the lilacs shake off their frost. Sedge keeps sneezing into his paws.',ridge,
 'Cold frame/start;North bed/thaw;Nectar shed/secret;South bed/prism;Winter sun/archers/b;Deep well/burrow/eg;Summer ice/cross/d;Bulb room/thaw/f;Steam path/rams/h;Compost/duet/f;New leaves/gears/i|j;Lilac gate/paws/k','fir')
basin(25,'The long reflection',3,'The lake reflects two paths up to the glacier. Find the warmer one, or climb against the wind.',
 'Snow tunnel','In the ice, the reflection of a pair of horns lifts its head. The water begins to breathe.',delta,
 'Skater’s rest/start;Sleet sluice/pads;Ice dais/thaw;Wind step/roar/b;Sun shelf/gears/c;Snow tunnel/burrow/d|e;Hidden lake/secret/d;Warm springs/duet/f;Silver reeds/archers/f;Ice arch/mix/h|i;Old teeth/prisms/j;Looking glass/canon/k','fir')
basin(27,'Alder’s old house',4,'Touch the memories she left in the pantry and the garden. There was always a hiding place under the porch.',
 'Under the steps','A toy made of twigs. A crumpled drawing. In the picture you’re riding a great red animal.',mill,
 'Alder’s well/start;Garden wall/briar;Porch/pin;Hat stand/secret;Garden/cross/b;Pantry/duet/c;Kitchen window/pads/c;Under the steps/burrow/ef;Orchard gate/mix/h;Potting room/gears/h;Warm bed/canon/i|j;Bedroom door/echo/k','home')
basin(29,'The underground sun',4,'Either fuel will heat the furnace. Lift the fire doors and take the flame down to the deep hearth.',
 'Deep hearth','The flame burns blue. You can see the dents where she hammered the Calendar into shape.',coil,
 'Staff door/start;Wood store/horde;Charcoal room/gears;Bellows/roar/b;Draft/archers/c;Fire doors/prisms/d|e;Smoky chimney/secret/e;Pipe chase/burrow/f;Deep hearth/cross/h;Annealing/mix/i;Glass tongs/thaw/j;The oven mouth/duet/k','shard')
basin(31,'The constellation loom',6,'Every house has a light. Weave a thread between the north and south stars, then send Sedge through the eye.',
 'Eye of the needle','Windows all the way down to the valley light up. Somebody has made your constellation a tail.',ridge,
 'Spindle/start;First light/duet;Old starchart/secret;Last light/roar;North star/gears/b;Eye of the needle/burrow/eg;South star/prisms/d;Long needle/archers/f;Gleaming warp/pads/h;Shuttle/cross/f;The selvedge/horde/i|j;Window at home/canon/k','weft')
export const valleyAt=id=>charts[id]?.at
const letter=i=>String.fromCharCode(97+i)
const cells=[
 [[0,0],[-1,0],[1,0],[0,-1],[-2,-1],[1,-1],[2,-1],[-1,-2],[-2,-2],[1,-2],[0,-3],[0,-4]],
 [[0,0],[-1,-1],[1,-1],[-2,-2],[2,-2],[0,-2],[-1,-3],[1,-3],[2,-3],[0,-4],[2,-4],[1,-5]],
 [[0,0],[-1,-1],[1,-1],[-1,-2],[1,-2],[-1,-3],[1,-3],[-2,-4],[0,-4],[2,-4],[0,-5],[0,-6]],
 [[0,0],[-1,-1],[0,-1],[1,-1],[-1,-2],[0,-2],[1,-2],[-1,-3],[0,-3],[1,-3],[0,-4],[0,-5]]
]
// Nonintersecting alternate routes and lateral return bridges.
const spans=[
 'ab ac ad bd cd be cf cg fg dh fh eh ei ih hj fj gj hk jk kl',
 'ab ac bd ce bf cf df ef dg fg fh hi ei gj hj ik jk jl kl',
 'ab ac bc bd ce df de eg fh fi gi gj hi ij ik jk kl',
 ridge
]
function chartIndex(chart){return [mill,delta,coil,ridge].indexOf(chart.links)}
export function valley(id,theme){
 let chart=charts[id],layout=chartIndex(chart),rand=roll(id*57)
 let nodes=chart.rooms.map((room,i)=>{
  const [x,z]=cells[layout][i]
  return {...room,x:x*21.4+(rand()-.5)*2,z:z*22+(rand()-.5)*2,i,r:i?7.66:8.55,y:1.2+rand()*1.64,seed:rand(),letter:letter(i),links:[]}
 })
 const edges=(spans[layout]+(id===29?' ef':'')).split(' ').map(code=>{
  let [a,b]=[...code].map(c=>nodes[c.charCodeAt()-97])
  const l=dist(a,b),dx=b.x-a.x,dz=b.z-a.z
  const v={a,b,l,dx,dz,w:2.14+rand()*.87,mode:'.',yaw:Math.atan2(dx,dz)}
  a.links.push({v,to:b});b.links.push({v,to:a})
  return v
 })
 return {nodes,edges,id,theme,chart,end:11}
}
export function ready(letters,room){return room.needs.split('|').some(opt=>[...opt].every(l=>letters.includes(l)))}
function reach(val,current,goal){
 let open=[current],trails={[current.i]:[]}
 for(let node of open){
  for(let {to} of node.links){
   if(trails[to.i]||!ready(val.done,to))continue
   let next=[...trails[node.i],to]
   if(goal(to))return next[0]
   if(!val.done.includes(to.letter))continue
   trails[to.i]=next;open.push(to)
  }
 }
}
export function routeHint(g,secret=false){
 const {val,p,map}=g,here=map.nodes[val.room]
 if(secret&&!val.done.includes('s')){
  const direct=reach(val,here,o=>o.kind==='secret')
  if(direct)return direct
 }
 return reach(val,here,o=>!val.done.includes(o.letter)&&o.kind!=='secret'&&(o.i===11||o.needs||o.i<4))||
        reach(val,here,o=>!val.done.includes(o.letter))||here
}
export function openValley(g){
 g.outer={map:g.map,at:g.at}
 const area=valley(g.id,g.map.theme)
 area.end=g.map.end
 g.map=area
 const old=g.d.walks[g.id]
 let val=g.val={room:old?.room||0,done:old?.done||'a',guide:null,notice:0,story:false}
 if(!area.nodes[val.room]||!val.done.includes(letter(val.room)))val.room=0
 const a=area.nodes[val.room]
 Object.assign(g.p,{x:a.x,z:a.z,y:sample(area,a.x,a.z).y,vx:0,vz:0,form:0})
 Object.assign(g.buddy,{x:a.x+.73,z:a.z,y:g.p.y,pin:null})
 g.quest=null;g.bridge=null;g.at=routeHint(g)
 g.note=area.chart.legend;g.noteT=6.56;g.mobs=[];g.bolts=[];g.marks=[]
 g.d.walks[g.id]={room:val.room,done:val.done}
 g.d.memory['run'+g.id]=g.time
 g.events.push({kind:'save'})
}
export function closeValley(g){
 let {map,at}=g.outer
 g.map=map;g.at=at;g.outer=null;g.val=null
 Object.assign(g.p,{x:at.x,z:at.z,y:sample(map,at.x,at.z).y,vx:0,vz:0})
 Object.assign(g.buddy,{x:at.x+.81,z:at.z,y:g.p.y,pin:null})
 delete g.d.walks[g.id]
}
export function nextRoom(g,max){
 let {val,map,at,p,d}=g
 if(!val.done.includes(at.letter))val.done+=at.letter
 if(at.kind==='secret'){d.duets[g.id]=true;p.hp=max;val.done+='s';g.note='Hidden duet • Sedge remembers a new call';g.noteT=4}
 else if(at.name===map.chart.turn){g.note=map.chart.detail;g.noteT=5}
 else{g.note=at.name+'  ·  Seal opened';g.noteT=1.84}
 g.quest=null;g.mobs=[];g.bolts=[];g.marks=[];g.dance=null;g.buddy.pin=null;g.p.cuddle=1.05
 val.room=at.i
 g.d.walks[g.id]={room:val.room,done:val.done}
 g.d.memory['run'+g.id]=g.time
 if(val.done.length%3===0)p.hp=Math.min(max,p.hp+1)
 g.at=routeHint(g);g.events.push({kind:'save'})
}
export function valleyBound(g,x,z){
 const {map,val,p,quest:q,at}=g
 const s=sample(map,x,z)
 if(s.depth<.34)return false
 const here=map.nodes[val.room]
 if(q)return dist(at,{x,z})<at.r-.27
 // Branches can be approached from either end; a closed destination blocks at its threshold.
 if(!ready(val.done,s.cell)&&dist({x,z},s.cell)<s.cell.r+.9){
  if(g.noteT<.6){
   let why=s.cell.needs.split('|').map(group=>[...group].filter(l=>!val.done.includes(l)).map(l=>map.nodes[l.charCodeAt()-97].name).join(' + ')).join(' or ')
   g.note=s.cell.name+' needs '+why;g.noteT=2.53
  }
  return false
 }
 return true
}
export function valleyTravel(g,wake){
 const {map,p,val}=g
 let node=sample(map,p.x,p.z).cell
 if(dist(node,p)>node.r-.9||!ready(val.done,node))return
 if(!val.done.includes(node.letter)){
  g.at=node;wake(g)
 }else if(node.i!==val.room){
  val.room=node.i;g.at=routeHint(g);g.note=node.name;g.noteT=1.4
  g.d.walks[g.id]={room:node.i,done:val.done}
  g.d.memory['run'+g.id]=g.time;g.events.push({kind:'save'})
 }
}
export function valleyInfo(g){
 let {map,val,at}=g
 return map.chart.title+'  ·  '+at.name
}
