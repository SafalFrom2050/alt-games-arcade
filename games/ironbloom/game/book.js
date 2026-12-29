// Each space ends a string of linked attacks. A slash opens a new phase.
// a b guardable, G must catch, D delayed, F feint, C either evade, L/R safe
// direction, l/r/s interrupt that socket, J echo, V siphon, P quake, T rush.
export const chapters=[
 ['Sunken Works','The first seed','Sun hits the empty foundry at six. The seed in my fist opens at six after.','Use the gold flash to catch a blow. Strike the marked socket while the giant reels.'],
 ['Mallow Reach','The missing ferry','A row of lunch tins floats past. Every one is still warm.','Senn drinks repair sap when a siphon lands. Interrupt it at the marked side.'],
 ['Kiln Strait','A useful fire','The sea is boiling here. The stokers keep a cold room for the seeds.','Hot iron punishes repeated punches. Change direction or wait for your coil to cool.'],
 ['The Glass Tides','Two winters','Under every frozen leaf is a second leaf, still green.','The mirror changes the open socket on contact. Follow the next light.'],
 ['Midnight Weir','Pilots in the dark','All night the lock lights blink out a count. It ends one short.','An echo lands twice. Catch each flash separately. Each dodge here costs extra heat.'],
 ['The Bell Drydock','The right to stay','The foundry bell is a diving bell. A whole street lives in its shadow.','A heavy shell shrugs off stray blows. Catch or evade cleanly to split it, then hit the marked socket.'],
 ['Lantern Delta','An orchard of names','The lanterns hang low with the weight of the letters inside them.','Thorns sting a fist that hits a closed socket. Read the opening before you punch.'],
 ['Black Estuary','The turning engine','All the drowned canals are turning upstream. Even the fish look surprised.','A rush follows your last evade. Watch for the safe direction. Your first clean counter vents heat.'],
 ['First Orchard','The long thaw','Our last tree has put down roots through the hull. I can feel the river test them.','The heart changes its laws each phase. Read the rule under its name.']
]
export const rivals=[
 ['Stag','Orris','A slag hart with a bell on every tine.'],
 ['Lotus','Senn','The dredger who wears her garden as a crown.'],
 ['Ram','Krail','Keeper of the coal flocks.'],
 ['Moth','Vel','A winter moth grown around a lighthouse.'],
 ['Heron','Nacre','A ferryman on stilts of bone.'],
 ['Crab','Rusk','The bell diver, carrying two iron shears.'],
 ['Cobra','Ama','A lantern snake with a mirrored hood.'],
 ['Wolf','Rill','A wolf made of lock teeth and river stone.'],
 ['Crown','The Root','The pump that once watered every house.'],
 ['Rival','Ivo','My brother in a suit I helped him steal.']
]
export const frames=[
 ['Copperheart','Balanced fists. Each perfect catch cools 25 heat.',0],
 ['Hammerhead','Heavy punches deal 30% more damage. Slower recovery and more heat.',9],
 ['Swiftwing','Quick fists and longer evades. Light armor costs 18 hull.',12],
 ['Rootstock','Extra 32 hull. The heavier shell slows your dodge recovery.',15]
]
export const grafts=[
 ['Aster','A bloom repairs 12 hull.',0],
 ['Reed','A longer window for a perfect catch.',5],
 ['Thistle','Clean counters deal 35% more damage.',8],
 ['Salt fern','Coils vent 45% faster.',9],
 ['Dahlia','Bigger blooms. Start each bout half charged.',12],
 ['Lichen','Breaking a shoulder restores 10 hull.',12],
 ['Nightshade','Your first punch after a dodge is twice as strong.',14],
 ['Orchid','Clean catches grow double pollen.',14]
]
// Title, adversary, attack phrases by phase, clue from the pilot log.
// Negative rival means local guardian. The first two middle paths form a fork.
const rows=[
 [
 ['A bell in the surf',-1,'a b C a/b C ab a','Ivo said the antlers rang before the flood. I put my hand out to see.'],
 ['Starboard chain',-1,'b ab a/ba a C b','There is a chain wound tight around Orris. The other end goes into the water.'],
 ['Below the quay',5,'b C a/ab C ba','A pair of shears rises from the silt. The diver points at our anchor.'],
 ['The dry stair',9,'a ab b/b C ba C','A red scarf, my brother’s old signal. He is trying to get above the waterline.'],
 ['Release valve',-1,'l a r b/C ab r ba','The chain runs over two red pins. Knock them loose before they lock.'],
 ['One red glove',9,'ab b l a/ba C ab r/a ba C b','Ivo wants the garden. He says the pumps need it more than we do.'],
 ['Hart of the gate',-1,'a C b ab/r ba l C/ab C ba ab','The antlers come down for the last time. I close my hands around them.']
 ],
 [
 ['Seed ferry',-1,'V b a/ba V C ab','I follow a ribbon of floating seeds. Senn has swallowed the ferry’s horn.'],
 ['The sap thief',-1,'r V a C/b V l ab','A white thread winds out of my knuckles and into a flower.'],
 ['Quay of cups',4,'a D b ab/D V ba C','The ferryman deals tea into cups on the waves. One still has a lip print.'],
 ['The root mill',2,'C b V ba/a r C ab','Krail has ground a season of grain into flour. He wants someone to eat it.'],
 ['Cradle rope',-1,'ab V D b/V C ba V/a V ab D','The sound from the horn is a child counting. The children went below.'],
 ['Water rights',9,'D a V b/bC V a r/ba C l ab','He has a map of the shelters. Every line of ink ends at the pump.'],
 ['Germination',-1,'V ab D C/l V ba a/Cb V r ab','Senn folds the horn into my hand. I sound it once. A hundred hands wave.']
 ],
 [
 ['Coal harbor',-1,'C D L b/R ba D L','The ram’s curled horns are red at the root. He has kept the cold room running.'],
 ['The long rake',-1,'aL b R C/ab L D bR','A swing wide enough to sweep a street. Step into the arrow.'],
 ['Stoker’s oath',0,'D R a L/ba aR l D','Orris wants a coal for each bell. I count them back into his crown.'],
 ['Coal flowers',1,'V L b r/aL V R ba','We leave a little black fertilizer in each of Senn’s folded leaves.'],
 ['Glass whistle',-1,'D s bR C/R s aL D/b L ba s','A whistle screams under the ram’s ribs. I need to strike square at the center.'],
 ['Cold storage',9,'L ab s D/bR V ba R/ab D L s','He opens the door. Our mother’s name is written on the very first packet.'],
 ['Ember wool',-1,'D bR s ab/aL R ba D/s aR ba L','Krail kneels. A line of workers passes seed packets over his burning back.']
 ],
 [
 ['Silver wing',-1,'b F aR D/F R ba l','A second arm moves in the ice. Wait for the real flash.'],
 ['The mirrored hinge',-1,'a F L r/F ba s R','The light runs from one socket to the next like water down a stair.'],
 ['Keel in the sky',4,'D L F a/bR F ab s','Nacre balances a hull on one foot. The whole harbor is upside down.'],
 ['Pale teeth',7,'R C ba F/F aL D r','A wolf steps out of its own reflection. There is a key between its teeth.'],
 ['Signal glass',-1,'F s ab D/R F bL r/aR F s ba','I lay my cheek against the ice. Someone is knocking from the other side.'],
 ['No ice below',9,'b F L V/ba R s F/aL D bR F','Ivo sees the same face I see. Neither of us says her name.'],
 ['The second spring',-1,'F ab R l/s aL F bR/D F ba R','Vel turns the light down through the ice. Below us, a field of rice.']
 ],
 [
 ['Night crossing',-1,'J b C D/a J ba R','One knock and then its echo. Nacre points to a second guard.'],
 ['The toll keeper',-1,'D J s L/bR ab J r','I pay in little pieces of my own armor. The ferryman finds that funny.'],
 ['Lighthouse keeper',3,'F R J ab/J s F aL','Vel aims a single beam into the lock. Every bolt has been taken out by hand.'],
 ['Night harvest',1,'V J a L/bR V s J','We follow the pollen trail through the dark. Half the fruit has been picked.'],
 ['Count again',-1,'J r D ba/F J aL R/bR s J l','The lights count a pilot for every giant. They still count me on the ferry. Ivo has saved a seat.'],
 ['An empty seat',9,'J F bL a/G ba R J/l D J aR','He saved me the last seat on the ferry. I give it to a girl with flour on her face.'],
 ['The long pole',-1,'bR J D s/F J L ab/J r ba G','Nacre poles us through. A whole city coughs somewhere below my feet.']
 ],
 [
 ['Brass lung',-1,'G aR l J/D G ba L','Rusk breathes through the bell. I can hear a kettle boiling inside.'],
 ['Double rivet',-1,'G ba R F/aL s G bR','The plates only open for a clean answer. I learn to wait.'],
 ['Anvil choir',2,'D G s aR/J L bR G','The smiths have hammered the hull into the shape of a mouth.'],
 ['Antler hook',0,'G ab F L/Cb r J G','Orris is hauling air down to the bell in a net of brass buckets.'],
 ['At low pressure',-1,'aL G r J/s bR F G/D G ab L','The air pipe shakes. I put both hands around it and feel a pulse.'],
 ['The diving suit',9,'R G ba F/J l G aR/bL D G s','Ivo cracks his visor. I hear the people behind him before I hear him.'],
 ['A street under glass',-1,'G s bL D/ab G J R/F G aL r','They voted to stay. They need the pump to draw air, not to drain the sea.']
 ],
 [
 ['The post road',-1,'V aL J F/G r bR V','Letters for the dry land. I promise to take as many as will fit.'],
 ['Paper teeth',-1,'s F ba L/aR V r J','Every closed socket has a thorn. The letters explain how to touch them.'],
 ['Ink on snow',3,'F J bL G/r F aR s','Vel shows me the names of people who never came upstairs.'],
 ['The old address',5,'G l ba J/D bR V G','Rusk has kept our old door. The height marks on the frame are still there.'],
 ['Return to sender',-1,'V F J s/aL G r V/bR D ab F','One lantern is addressed to the pump itself. Inside is a handful of salt.'],
 ['Read it aloud',9,'bL V F G/D r J aR/s G ba V','Our mother’s last letter is a drawing. Roots breathing air through the surface.'],
 ['The unlit lantern',-1,'J F V aL/G s bR D/l J V G','Ama gives me an empty lantern. I write back to the city. We will try.']
 ],
 [
 ['Teeth of the lock',-1,'T aR D J/bL T F s','Rill knows where I will step before I do. Watch the way the river bends.'],
 ['Mouth of the sea',-1,'r T V bR/G T aL ab','The lock teeth grind the fallen city into bright red sand.'],
 ['Cargo of bells',4,'J T s F/bR D T G','Nacre tilts the boat. A thousand bells spill upstream.'],
 ['Firebreak',2,'aL T G s/D J bR T','Krail quenches his horns. Steam draws the shape of a giant root.'],
 ['The keeper’s key',-1,'T ba F L/J T G r/s bR T V','A key glints between Rill’s teeth. It is bone, a tooth shed by the pump.'],
 ['Brother against brother',9,'aR G T J/F s bL D/T V J ab','He thinks the new roots will burst the bell. I ask him to take the other end.'],
 ['Against the tide',-1,'T aL J G/bR F T l/s T D ba','Rill opens his mouth. I fit the tooth back where it belongs.']
 ],
 [
 ['The first orchard',0,'J s T ba/D F G aL/bR T V s','Orris plants the chain like a seed. A white shoot runs along every link.'],
 ['Petal engine',1,'V J r bL/aR G F V/s T ab J','Senn threads the new roots through the holes in my glove.'],
 ['Light the deep',3,'F G T l/J bR D s/aL F ba V','Vel turns the lens toward the bell. The children stand in their own shadows.'],
 ['A road of letters',6,'V aL J F/r T G D/bR s V J','Ama floats my reply down a string that leads to the old front door.'],
 ['Heartwood',-1,'T J ab s/G bR V D/F aL T l','The pump has no pilot. The pump is trying to breathe.'],
 ['One hand each',9,'s F T G/J aL ba r/D bR V T','Ivo takes the far end of the vine. One last spar to match the speed of our fists.'],
 ['A garden that breathes',-1,'aL J T D/V F r G/bR s J ba/G T F ab','I can plant our garden on the bell, or let the seedlings take the tide. Both need air.']
 ]]
export const book=rows.flatMap((row,zone)=>row.map(([title,rival,score,text],step)=>({
 id:zone*7+step,zone,step,title,text,rival:rival<0?zone:rival,
 phrases:score.split('/').map(x=>x.split(' ')),fork:step===2||step===3
})))
export const laws=['Watch the bell','Stop the siphon','Alternate fists','Follow the light','Catch both echoes','Crack the shell','Avoid closed sockets','Read the rush','The turning heart']
export const rule=(spec,phase)=>spec.zone===8?[3,5,7,6][(phase+spec.step*3+2)%4]:spec.zone
export const unlocked=(records,i)=>i>=0&&i<book.length&&(!i||!!records[i]||(i%7===4?!!(records[i-2]||records[i-1]):!!records[i-(i%7===3?2:1)]))
export function next(records,from){
 for(let i=Math.max(0,from+1);i<book.length;i++)if(!records[i]&&unlocked(records,i)&&!(i%7===3&&records[i-1])&&!(i%7===2&&records[i+1]))return i
 return book.findIndex(x=>!records[x.id]&&unlocked(records,x.id)&&!(x.step===2&&records[x.id+1])&&!(x.step===3&&records[x.id-1]))
}
export const locks=[
 ['Crown catch','abCa','labrC','aCbLG','arLbaG'],
 ['Sap knot','VlVr','rVbsV','laVRVr','VrbLsV'],
 ['Horn press','LDsR','sDRaL','DLsRbD','DRsLGs'],
 ['Glass molt','FabF','FbLsF','aFrRFb','FsLbrF'],
 ['Twin peal','JbsJ','JaRrJ','GJbsLJ','JsRJaG'],
 ['Bell clamp','GlsG','GlCrG','sbGaLG','GlGsRG'],
 ['Paper coil','rFlV','lrVFs','VrlFsV','FlVrGs'],
 ['Tooth lock','TabT','TbTlG','TbTsTG','TRaTsJ'],
 ['Intake','asrbG','VaFlJs','TbJsLG','GslJrTF'],
 ['Red scarf','albr','lbGrC','FarbLs','GlbRTs']
]
// Ivo trains against a local maneuver on each return. At Three Locks he
// borrows the last dodge and at the orchard he teaches Kit the Root's rhythm.
const scarf=[
 ['albr','lbGrC','aCrbL'],
 ['aVbr','VlDrC','brVaG'],
 ['DRls','LsDra','aRDbL'],
 ['Falr','rLbFs','FsbRa'],
 ['JaGr','JslbC','baJrG'],
 ['GaLs','lrGbR','sGrJL'],
 ['rVFl','VsLar','JlFrV'],
 ['aTbs','rTlGC','TbsJL'],
 ['slJr','GTrFs','GlJsTrF']
]
export function sealPattern(spec,phase,evade=0){
 const i=spec.rival,z=spec.zone
 if(i===9){
   const sig=scarf[z][phase]
   if(spec.step===3)return phase?'arCb':'bCla'
   return evade<0&&z<8?sig.replace(/[lrLR]/g,x=>({l:'r',r:'l',L:'R',R:'L'})[x]):sig
 }
 if(spec.id===62)return ['asTrL','FrVlbG','LJTsGa','GlJsTrF'][phase]
 const motifs=locks[i].slice(1)
 const p=motifs[Math.min(3,phase+(spec.step===6?1:0))]
 if(spec.step===0)return p
 // A return in another district inherits that district's defense.
 const variant=spec.step===1?1:spec.step===4?2:0
 if(variant)return p.slice(variant)+p.slice(0,variant)
 if(spec.fork||spec.zone===8){
   const guest=['a','V','D','F','J','G','s','T','r'][z]
   return p.slice(0,-1)+guest
 }
 return p
}
export const endings=[
 ['The floating orchard','We let go together. A seed goes down through each roof vent. The next morning, a green chimney sticks up above every house. Ivo and I take the ferry to work. We carry our boots.'],
 ['The breathing bell','I fasten the garden to the crown of the bell. A hundred roots wind up into daylight. At six, the first warm breath blows all the hats off the quay. Ivo laughs so hard his visor fogs.']
]
