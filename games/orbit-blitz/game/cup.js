import {roster,courts,styles,twists} from './rules.js'
// Each town fields an independent two-player side. The same rivals return with new formations.
export const clubs=[
 ['Petals',2,3],['Docks',6,1],['Spinners',9,4],['Red Caps',7,5],
 ['Junipers',3,0],['Swifts',5,9],['Night Owls',10,8],['Mirages',4,2],
 ['Neon Tide',6,9],['Kites',1,5],['Foxfire',7,8],['Flints',3,7],
 ['Orbits',8,4],['Glimmer',2,6],['Eclipse',10,11],['Zenith',11,7]
]
export const chapters=[
 ['Sprout League','Miri','At roll call we heard a long, low yawn. Our home planet Luma is falling asleep. Eight grandstands grow from her shell. Can a little club called the Sparks wake her up?',
 'Miri puts her ear to the grass. “I heard one beat. Find seven more. And give me a shirt, I’m coming.”','First beat',2],
 ['Reef League','Bram','Even the tide is late. Bram built a drum from an empty ferry barrel. He wants the two moons to knock together on the downbeat.',
 'The crowd stamps once. The moons swing apart, and the returning tide lifts a ferry full of fans. Bram brings his drum aboard.','Tide drum',3],
 ['Cinder League','Fenn','The forge lights are going out. Fenn, last year’s finalist, bets the coal under the pitch that a team of strangers can’t learn a rhythm.',
 'The floodlights blink back in time. Fenn hands over a red-hot baton. “Pass it on. I want to see how far this goes.”','Relay flame',7],
 ['Glass League','Nox','Under the rink Nox can read the planet’s dreams. In every dream an empty grandstand drifts away. The rink shakes when the crowd gets loud.',
 'The glass clears. The missing stand is real, drifting above the orchard. Nox marks its trail on the inside of the cup.','Ghost trail',4],
 ['Canopy League','Ollo','The lost stand is caught in the treetops. Ollo has tied a thousand seed balloons to it, but the vines won’t let go until the crowd sings.',
 'The seeds open in waves. The lost fans climb aboard. Their seats float free and Ollo pilots the stand toward the storm.','Seed fleet',6],
 ['Tempest League','Uma','Uma hears a reply through the static. Luma is trying to sing with us. One voice thunders too early and blows the ball off course.',
 'Uma catches the last thunderclap in her glove. Now the wind answers the drum. There’s a new voice in the storm. It belongs to Sol.','Storm call',8],
 ['Beacon League','Dusk','Dusk guards the bridge to Luma’s heart. “Sol has the last drum. She won’t play the final unless Luma has a choice.”',
 'Dusk opens the bridge. “Tell Sol the prize is a choice. If Luma wants to sleep, we’ll carry our stadiums ourselves.”','Free passage',10],
 ['Crown League','Sol','Sol sets down the last drum. “We kept shouting so she’d hear us. For the final, leave a beat empty. Let her decide whether to answer.”',
 'The winning ball settles. Eight crowds go quiet. Then the whole planet whistles the opening tune, a little off key. Luma opens both eyes. “Again?”','Luma’s answer',11]
]
export const tasks=[
 ['Score two',s=>s.goals>=2],['Complete three passes',s=>s.passes>=3],['Win two tackles',s=>s.steals>=2],
 ['Score from a pass',s=>s.links>0],['Score off a well',s=>s.well>0],['Save a shot',s=>s.saves>0],
 ['Score off the wall',s=>s.bank>0],['Find the top corner',s=>s.corner>0],['Use three bursts',s=>s.dashes>=3],
 ['Intercept a pass',s=>s.intercepts>0],['Chain two passes',s=>s.best>=2],['Collect two pads',s=>s.pads>=2],
 ['Score in the last 5s',s=>s.late>0],['Win by two',(s,d)=>d>=2],['Score four',s=>s.goals>=4]
]
// Fixtures are (club, tactical style, rule, optional medal, dispatch).
// Split fixtures both award the same league point, with independent route medals.
const book=[
 [
 [0,0,0,0,'First whistle','The grass is warm. Tap Shoot near the red goal. We get the first touch.'],
 [1,1,0,1,'Two to tango','The Docks run straight at the ball. Pass early and take the return.'],
 [2,2,2,3,'Pollen trail','Follow Miri’s trail through the flowers. Score within four seconds of a pass for two.'],
 [4,4,0,2,'Root cellar','Bram learns your low shots. If he drops deep, pass to your wing or bank off the wall.'],
 [3,3,0,5,'Fenn arrives','The red captain strikes from far away. Stand in the arc or slide across it.'],
 [5,1,4,11,'Jetty sprint','Race the Swifts to the boost strips along the touchlines.'],
 [7,2,3,4,'Seed in flight','A drifting star pulls every loose ball. Hold Shoot to trace its route.'],
 [0,5,2,10,'The first drum','Miri wants to hear two boots and one ball. Give and go against her new rotation.'],
 [9,4,1,6,'River tunnel','Take the low road to the river. Sweep a held shot all the way sideways to bank.'],
 [8,0,5,7,'Sunroof','The ferry roof has blown away. Charge a shot to lift it over Ollo.']
 ],[
 [4,0,0,5,'Low tide','Bram offers a barrel for every save. We could use the percussion.'],
 [8,5,3,4,'Moon dance','Two wells swing through the channel. Thread the gap or skim a rim.'],
 [13,2,5,9,'White spray','Catch Glimmer’s cross before Ollo can leap. Chip yours over the crowd.'],
 [5,1,4,11,'The breakwater','Tavi races us down the sea wall. Pads refresh a spent burst.'],
 [2,6,1,6,'Salt on glass','Zig bounces shots across both moons. Guard the near post after the ricochet.'],
 [0,5,2,10,'Sea shanty','Miri taps a beat on the deck. Match it with a quick pair of passes.'],
 [9,3,6,12,'Flood mark','Koa watches the water climb. Keep something for the last twenty seconds.'],
 [4,4,3,13,'Barrel roll','The big drum is strapped to the rail. Bram has pulled both runners back.'],
 [1,0,7,7,'Pearl diver','Join the divers. Look for the moment a violet moon turns pink.'],
 [7,7,0,2,'Ferry queue','Defend the ferry. The Mirages dart inside, then turn back for the pass.']
 ],[
 [11,3,0,5,'Fuel line','The first furnaces cough to life. Don’t give Fenn a clear sight of goal.'],
 [3,1,4,11,'Boiler room','Metal strips on the wings burn yellow. Grab one before the Red Caps do.'],
 [2,6,1,6,'Hammer hall','Zig keeps time on the iron boards. Use the pink core to push a bank wide.'],
 [6,4,5,7,'The chimney','Dusk casts a long shadow. Lift a shot above his gloves with a full charge.'],
 [9,5,3,4,'Flame test','The blast pushes loose balls away. Stay on the far side to receive the rebound.'],
 [8,2,2,3,'Steam valve','Keep the valve turning. Cross behind the press and strike on the next touch.'],
 [15,7,7,2,'Ashfall','Sol and Fenn play together for the first time. Steal before the overrun.'],
 [3,3,6,14,'Last coal','The fire dims. Fenn saves her hardest strikes for the closing surge.'],
 [1,2,3,9,'Foundry ferry','Board the coal barge. Ollo floats a high pass over the fire.'],
 [12,6,1,6,'Copper chute','Slide down the chute. Uma bends strange angles into the rails.']
 ],[
 [7,2,0,1,'First frost','Your feet will slide. Start turning before you reach the ball.'],
 [9,1,4,8,'Skate club','On this glass a burst carries you across a whole passing lane.'],
 [6,4,5,5,'Shadow under ice','Look for Nox at the lower rink. Cover the mouth against high strikes.'],
 [11,6,1,6,'Silver rail','Every bank holds its pace. Try a shot off the wall from a shallow angle.'],
 [12,5,7,4,'Double exposure','The stars change places in the reflection. Read the arrowheads.'],
 [5,3,3,13,'Ice race','Tavi is playing from distance today. Cut inside before she loads up.'],
 [13,0,6,12,'Empty row','An entire section of seats has vanished. The rest of the crowd holds its breath.'],
 [7,7,2,3,'Dream reader','Nox sees our next move. Beat the trap with a pass over the top.'],
 [2,6,7,7,'Mirror lift','Take the high road. The stars flip just as the lift stops.'],
 [0,2,1,10,'Cracked lake','Cross the lake. A quick exchange opens both reflective sideboards.']
 ],[
 [1,0,4,11,'Green balloon','The crowd are tying empty seats to the vine. Claim a seed to shrug off contact.'],
 [4,1,2,10,'Sap run','The roots twist around the centre. Work around Bram with two short touches.'],
 [8,5,3,4,'Windfall','Wait in the canopy. The wells grow with the weight of ripe seeds.'],
 [3,3,6,5,'Red lanterns','Fenn lights a signal flare. Block the channel and take the first counter.'],
 [10,6,1,6,'Vine whip','The walls are braided branches. Bend one pass around Uma’s press.'],
 [9,2,5,7,'Bumblebee','Follow the buzzing crowd. Koa is short enough to chip over.'],
 [6,4,7,2,'The anchor knot','Dusk is pulling the lost stand down. Tackle after his guard fades.'],
 [1,5,5,13,'Lift off','Ollo’s arms can reach the high corners. Switch sides before shooting.'],
 [12,7,4,8,'Root runner','Go below. A second boost sends you past the vines.'],
 [5,1,2,9,'Bee line','Fly above. The Swifts cross before landing. Get in front.']
 ],[
 [12,5,0,1,'Static','The wind pushes every free ball. Check the arrow under the clock.'],
 [10,3,5,5,'Sky wire','Watch the shadow of a lofted strike. Catch it as it drops.'],
 [5,1,4,8,'Tailwind','Ride the gust. Dash as the front runner tries to tackle.'],
 [2,6,1,6,'Thunder wall','Zig’s banks pick up speed. Aim wide with the wind and listen for the snap.'],
 [8,2,2,3,'Call and answer','Crowd, drum, wind, ball. Make the fourth sound arrive on time.'],
 [15,7,6,12,'Lightning rod','Sol arrives with the storm. Take the lead before the voltage doubles.'],
 [0,4,3,4,'Eye of the storm','Aim at the still patch just outside the whirling core.'],
 [12,7,7,9,'Bottle the thunder','Uma wants to catch a voice inside the storm. Cut her cross before it turns.'],
 [7,2,5,7,'Cloud stairs','Climb into the mist. The higher the shot, the more time for the wind to work.'],
 [11,3,1,13,'Ground wire','Follow the cable. Bram closes the ground lane and Fenn guards the wall.']
 ],[
 [6,0,0,2,'Gatehouse','Dusk stands at the bridge with one question. Who gets to choose the prize?'],
 [2,6,1,6,'Harbour echo','The old ferry captain wants one more round. Make the steel sing.'],
 [11,4,3,4,'Lock keepers','Slip past the west lock. One star pulls the ball while the other pushes.'],
 [3,1,4,11,'Signal fire','Take a boost from the edge and bring it back through the moving gap.'],
 [13,2,5,9,'Open water','Ollo lobs from a long way off. Block the release if you can.'],
 [10,5,2,10,'Twin beacons','Follow Uma’s guide lights. Set Switchback and play a return on the run.'],
 [15,3,6,12,'A captain’s wager','Sol promises to tell us why she took the drum. First we have to catch her.'],
 [6,7,1,13,'Free passage','Show Dusk our answer. The crowd marks every bank with a slow clap.'],
 [4,1,2,3,'East lock','The Junipers have the key. Pass beyond their front runner.'],
 [8,6,1,7,'Fog horn','Head out to sea. The empty lane is on the opposite rail.']
 ],[
 [14,0,0,0,'First breath','Luma breathes beneath the stadium. All goals count twice in the final twenty.'],
 [1,2,2,3,'The returning tide','Bram drums from the stands. Touch, reply, finish.'],
 [3,3,5,7,'Hot hand','Fenn throws us the baton once more. Find the upper corner before the beat.'],
 [7,5,3,4,'Wakeful dream','The Mirages remember the lost stand. Pull and push alternate with the pulse.'],
 [8,1,4,11,'Green fleet','Ollo brings every seed balloon into the stands. Keep a spare burst for the counter.'],
 [12,6,1,6,'A borrowed voice','Uma catches the sound of the crowd. Send it back from the boards.'],
 [6,4,3,9,'Room for silence','Dusk sets down the drum. He shrugs off one tackle after a steal. Use Hunt and close him down as a pair.'],
 [15,7,2,10,'The Wake Cup','Sol asks for one team goal. Win the match and score within four seconds of a pass.'],
 [11,6,1,6,'The iron choir','Choose the forge choir. Their second beat comes from the wall.'],
 [5,7,2,13,'The quiet mile','Ask the Swifts to carry a whisper. Their pressure leaves a passing lane.']
 ]
]
export function fixture(i,alt=false){
 const arena=Math.floor(i/8),leg=i%8
 const split=leg===2||leg===5
 const [club,style,rule,task,title,text]=book[arena][alt&&split?(leg===2?8:9):leg]
 const [rival,a,b]=clubs[club]
 return {i,arena,leg,split,alt:alt&&split,club,style,rule,task,title,text,rival,rivals:[a,b],difficulty:Math.min(1,.158+i*.0118+(leg===7?.113:0)),seconds:leg===7?118:arena===0?66:arena<4?82:92,seed:i*23+7+(alt&&split?11:0),away:leg===4||leg===6}
}
export function victory(m){
 const win=m.score[0]>m.score[1],stats=m.stats[0]
 return win&&(m.spec.i!==63||stats.links>0)
}
export const key='alt.orbit-blitz.career.v1'
export function initial(){
 return {version:1,school:0,records:{},matches:0,wins:0,goals:0,finishes:0,badges:[],squad:[0,1],tactic:0,prefs:{mute:false,music:true,fx:true,motion:false,rumble:true,replay:true,relaxed:false},seen:false}
}
export const medalCount=r=>Object.values(r.records).reduce((n,k)=>n+k.stars,0)
export const routeCount=r=>Object.keys(r.records).length
export function level(r){
 let i=0
 while(i<64&&(r.records[i]||r.records[i+'b']))i++
 return i
}
export function unlocked(r,id){
 const c=level(r)
 if(id<2)return true
 if(id===5)return medalCount(r)>=8
 if(id===9)return medalCount(r)>=28
 return c>=(chapters.findIndex(a=>a[5]===id)+1)*8
}
export function unlockText(id){
 if(id===5||id===9)return (id===5?8:28)+' medals'
 const ch=chapters.find(a=>a[5]===id)
 return ch?'Win '+ch[0]:'Starter'
}
export const feats=[
 ['First light','Score a goal',(r,s)=>r.goals>0],
 ['Telepathy','Chain three completed passes',(r,s)=>s.best>=3],
 ['Sling shot','Score through a well',(r,s)=>s.well],
 ['Double take','Score from the boards',(r,s)=>s.bank],
 ['No entry','Make three saves in a match',(r,s)=>s.saves>=3],
 ['Last word','Score in the final five seconds',(r,s)=>s.late],
 ['High five','Find the top corner',(r,s)=>s.corner],
 ['Pickpocket','Intercept twice in one game',(r,s)=>s.intercepts>=2],
 ['Rising stars','Win ten matches',r=>r.wins>=10],
 ['Eight beats','Bring home the Wake Cup',r=>level(r)===64],
 ['Long way home','Win on all sixteen detours',r=>Object.keys(r.records).filter(x=>x.endsWith('b')).length===16],
 ['Orbit legend','Collect all 240 medals',r=>medalCount(r)===240]
]
export function settle(r,m){
 const s=m.stats[0],i=m.spec.i,win=victory(m),d=m.score[0]-m.score[1],career=Number.isInteger(i)
 const prev=roster.map((_,id)=>unlocked(r,id)),before=level(r)
 if(m.paid)return m.paid
 let stars=0
 r.matches++;r.goals+=s.goals;r.wins+=+win
 if(win&&career&&i<=before){
  stars=1+Number(tasks[m.spec.task][1](s,d))+Number(d>=3)
  const k=''+i+(m.spec.alt?'b':''),old=r.records[k]
  r.records[k]={stars:Math.max(old?.stars||0,stars),margin:Math.max(old?.margin||0,d)}
  if(i===63)r.finishes++
 }
 const fresh=[]
 feats.forEach(([name,,test],j)=>{if(!r.badges.includes(j)&&test(r,s)){r.badges.push(j);fresh.push(name)}})
 return m.paid={win,stars,fresh,recruits:roster.filter((_,j)=>!prev[j]&&unlocked(r,j)).map(x=>x[0]),promoted:level(r)>before&&i%8===7}
}
export function clean(a){
 const r=initial()
 if(!a||a.version!==1)return r
 const valid=(n,b)=>Number.isInteger(n)&&n>=0&&n<b
 for(const k in r.prefs)if(typeof a.prefs?.[k]==='boolean')r.prefs[k]=a.prefs[k]
 for(const k of ['wins','matches','goals','finishes'])if(valid(a[k],1e9))r[k]=a[k]
 r.seen=a.seen===true
 r.school=valid(a.school,128)?a.school:0
 r.tactic=valid(a.tactic,4)?a.tactic:0
 if(Array.isArray(a.badges))r.badges=[...new Set(a.badges.filter(j=>valid(j,feats.length)))]
 for(let i=0;i<64;i++){
  for(let k of fixture(i).split?[i,i+'b']:[i]){
   const old=a.records?.[k]
   if(old&&valid(old.stars,4)&&old.stars>0)r.records[k]={stars:old.stars,margin:valid(old.margin,10000)?old.margin:1}
  }
  if(!r.records[i]&&!r.records[i+'b'])break
 }
 if(Array.isArray(a.squad)&&a.squad.length===2&&a.squad[0]!==a.squad[1]&&a.squad.every(j=>valid(j,roster.length)&&unlocked(r,j)))r.squad=a.squad
 return r
}
export function career(storage){
 let r=initial(),stored=true,box
 function read(){return clean(JSON.parse(box.getItem(key)))}
 try{box=storage||localStorage;r=read()}
 catch{stored=false}
 // Three-way merge against the last state this tab actually read or wrote.
 // Settings can be deliberately reversed. Earned seals and career totals only grow.
 let base=clean(JSON.parse(JSON.stringify(r)))
 function write(){
  try{
   let other
   try{other=read()}catch{}
   if(other){
    for(let [k,o] of Object.entries(other.records)){
     const x=r.records[k]
     r.records[k]=x?{stars:Math.max(x.stars,o.stars),margin:Math.max(x.margin,o.margin)}:o
    }
    r.school|=other.school
    r.seen||=other.seen
    if(r.tactic===base.tactic)r.tactic=other.tactic
    if(r.squad.every((id,j)=>id===base.squad[j]))r.squad=other.squad.slice()
    for(let k of Object.keys(r.prefs))if(r.prefs[k]===base.prefs[k])r.prefs[k]=other.prefs[k]
    r.badges=[...new Set([...r.badges,...other.badges])]
    for(let k of ['wins','matches','goals','finishes'])r[k]=Math.max(other[k],base[k])+Math.max(0,r[k]-base[k])
   }
   const saved=JSON.stringify(r)
   box.setItem(key,saved);base=JSON.parse(saved);stored=true
  }catch{stored=false}
  return stored
 }
 return {r,write,get stored(){return stored}}
}
