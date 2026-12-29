// Each fix is a place in three dimensions, in units of 10 metres.
// x right, y above datum, z into the page. The harbor floats at the origin.
export const seas=[
 ['Choir Forest','A strand of hull paint on a living leaf. Our survey fleet went down together. Follow the distress lights.','Silt fins','Travel faster with the lamp off.','The youngest kelp sprout inside abandoned helmets. The great ray is transplanting them.','Iris has been collecting our air. For whom?',[]],
 ['The Brass Grave','A cutter fires its flare gun every six minutes. Something is pulling the trigger.','Line gun','Hook a sealed hatch and reverse to tear it free.','The flare gun is in a child’s pressure glove. Its fingers close every time Iris exhales.','Someone gave her the distress code.',[0]],
 ['Inverted Crown','Below the city, a gust from a million open windows. The entire skyline hangs by its roots.','Prism','Feed sunlight into mirrors and cross the glass doors.','The windows are lenses. Turn the city the other way up and every house would go dark.','These houses were built for the sea.',[0]],
 ['The Furnace','Something under the shipyard is warming the water. The rescued crew draw the same red spiral in their sleep.','Ceramic skin','Ride the column of a live vent.','When the nursery is cold the chimneys light from east to west. Follow the warmth.','Our engines woke a nursery under the mantle.',[1,2]],
 ['Orchid Drift','The flora follow our wake. Even the little ones know the way back to the accident.','Pollen sling','Carry a living spark to a closed flower.','A garden trails behind Iris. Every time a bell opens, a new calf takes its first breath.','The hunters are guarding young.',[3]],
 ['Night Glass','The ice remembers sounds. Some of us hear our own voices making promises six years before we arrived.','Echo lens','Listen in the dark and repeat the two-note call.','A pod’s window plays the same scene, forwards and back. Every sound here is an address.','Our voices have become a map.',[3]],
 ['Ash Meridian','The currents meet at a split in the sky. The radio is reading out the names of the people we left behind.','Fold key','Use linked arches to slip through the fault.','Our first survey pulse came back as a wall of sound. The fleet tore itself apart on its own echo.','Another full-power transmission would break the nursery.',[4,5]],
 ['A Sea of Names','Iris leads us into the silent eye. The captain is in there with the last survivors and the long-range transmitter.','Heart line','Link the broken chambers and guide Iris home.','Iris sheltered us inside her family’s distress song. To call home, we can send our names one at a time.','There is a way to leave the sea singing.',[6]]
]
// Dives are independent charts within a sea. The capstone opens both onward currents.
const log=[
 ['A hand in the dark','Mara · pilot','P0,0,7 Q-6,1,10','Mara has one lamp left. Ping the forest, follow the gold signal and bring her back.','That shadow caught me before I hit the reef. I call her Iris.'],
 ['Fifteen fathoms','Kit · rigger','R-2,-1,8 P-9,-1,15 G3,1,22 Q11,0,16','A buried radio is still talking. Sound it out before threading the reef.','I heard a tug whistle. Then something whistled back.'],
 ['Take the hush','Osei · cook','D5,1,11 G-4,-1,17 M-11,0,26 Q-16,1,16','The red fins hunt by light and wake. Slip past their nest to intercept a drifting kitchen.','I saved the sourdough starter. That counts as two.'],
 ['Twin lanterns','Jun · mechanic / Phi · welder','G-5,0,9 P-14,1,18 R1,-1,25 P12,0,15 Q16,-1,23','A pair of divers have tied their suits to opposite ends of a cable. Find them both.','We counted the same heartbeat a quarter kilometre apart.'],
 ['The long note','Vale · medic','R4,0,12 D12,-1,19 R-3,1,24 G-14,0,29 F-3,-1,35 Q9,-1,38','Trace the broken chord to the infirmary. Its glass cradle must stay out of the hunters’ jaws.','Iris sent us two headings. Let the crew choose which we follow.'],
 ['Cold rivets','Teo · smith','W3,-1,9 D-9,1,16 P-17,0,26 G-7,1,35 Q-16,-1,39','Pull the split seam apart. Hide behind the rock pillars beyond the wreck.','The ship folded outwards. The impact came from inside.'],
 ['Spool of gold','Sima · warden / Eli · diver','M-6,0,12 W4,-1,21 G14,1,26 P7,-1,38 Q19,1,36','Catch a loose safety reel. Then haul open the second hull.','Our wire is braided into a nest. We’ve been living on eggshells.'],
 ['The brass orchard','Dawa · botanist','G-7,1,13 G-15,-1,21 W-8,0,32 R9,-1,32 F14,1,18 Q8,1,9','Pass between the boilers, salvage the captain’s repeater, then fetch the seed bank.','Someone keeps grafting roots to the antennae.'],
 ['Salvage rights','Noor · scout','D6,-1,11 W14,1,19 W4,-1,30 D-9,1,39 M-18,0,26 Q-16,1,14','Two hatches, a sleeping sentry and a diver circling the winch. Work from the quiet side.','The hunters gather under the strongest signal. Use that.'],
 ['The phantom gunner','Sol · deckhand / Rae · officer','W-4,1,10 P-13,0,19 R0,-1,29 G17,1,25 W12,-1,40 F-4,0,46 Q-17,1,39','Break into the flare room. The second gunner is sealed in the magazine across the channel.','The red flare was for help. She sent a green one when she saw you.'],
 ['City on a thread','Nima · cartographer','C4,1,12 G-7,-1,20 C-14,1,30 P2,0,37 Q-6,1,42','Rekindle the mirrors over the square. Find the surveyor under a suspended belfry.','Look up at the roots. Down here, up is where we bury our dead.'],
 ['Rain in a room','Bo · archivist','R-4,-1,10 C-14,1,17 D-2,0,26 G11,-1,32 M17,1,24 Q12,-1,12','A wall of rain separates the archive from the street. Slip past the nest with the lamp dark.','It rains in just one room. A bedroom full of little boats.'],
 ['On the ceiling','Uma · drone pilot / Sid · guard','G8,1,12 C16,0,23 P10,-1,37 D-4,1,32 P-15,0,21 Q-8,1,14','Lost drones light the ceiling. Cross beneath them to reach both night watch teams.','The drones keep tracing a route to an unmarked furnace.'],
 ['The sinking lift','Len · engineer','C-4,1,11 R6,-1,21 C16,1,31 G3,-1,39 D-11,0,33 F-15,1,19 Q-22,-1,27','Flood the lift with light. Its engineer is trapped inside the falling counterweight.','The whole city tilts when the sun moves.'],
 ['The missing sun','Ani · glassworker','D5,0,10 C14,1,16 C4,-1,27 R-14,1,33 G-3,0,41 C14,-1,45 P17,1,28 Q24,0,36','Bring three mirror districts into focus. Follow the converging beams to the last glassworker.','We were looking at the sunset through a thousand metres of stone.'],
 ['Hot springs','Fara · chemist','V-4,-1,12 W-13,1,20 V1,-1,31 P15,1,32 Q21,-1,22','Let a thermal carry you up through the throat of each chimney.','The red spiral is a current. Ride it like a lift.'],
 ['Under pressure','Ido · miner / Yaz · surveyor','G5,0,13 V14,-1,22 P5,1,28 D-9,-1,35 M-16,1,18 Q-10,-1,10','Two crew, one collapsing shaft. Catch the one drifting in the outflow.','Under the glass there’s another ocean, still warm.'],
 ['Borrowed fire','Aya · kiln keeper','C-6,1,10 V-15,-1,15 C-4,1,24 W12,0,31 V5,-1,40 F-12,1,37 Q-19,0,27','Use furnace light to anneal a cracked rescue shell.','I can see embryos inside the glowing seams.'],
 ['Pressure bell','Otis · quartermaster','D4,-1,11 R13,0,20 W6,1,32 V-9,-1,40 D-17,1,29 P-7,-1,17 Q-18,0,14','A bell attracts patrols. Break their sightline behind the black columns.','They stopped chasing when my air ran out. They pushed me up.'],
 ['A red spiral','Amal · geologist / Tu · painter','V-3,-1,10 G9,1,16 V19,-1,25 M8,1,39 W-6,-1,47 C-18,0,34 F-10,1,23 Q-24,-1,24','Climb the spiral around the cradle. A painting on the far wall may tell us where to go.','The painting is a tide chart. Two safe currents, one through flowers, one through ice.'],
 ['First pollen','Yuri · grower','B5,0,11 L-6,1,20 R-16,-1,25 P-5,0,37 Q9,1,33','Carry pollen between distant flowers. Only the lit crown will accept it.','She has been planting gardens outside every pod.'],
 ['Away on the tide','Kei · field hand','D-4,-1,11 B-14,1,21 G-3,0,30 L13,-1,39 M18,1,22 Q9,0,18','A drifting pod orbits a bud sealed with glass. Find a way to bloom it.','A little ray took its first breath in my hands.'],
 ['The gardeners','Luca · bee keeper / Kat · diver','B7,1,15 L16,-1,25 P6,1,36 B-9,0,42 L-18,1,31 F-9,-1,19 Q-19,1,16','Pollinate the twins on opposite sides of the rift. Their keepers have lost contact.','All the young turn towards a hunting call.'],
 ['A bitter fruit','Ezra · doctor','W-6,0,9 B-15,1,17 V-6,-1,31 L10,1,36 D19,-1,21 P9,0,14 Q16,1,8','Carry a live seed up the thermal. A hit costs six extra seconds of air.','The scent makes me homesick for a place I’ve never seen.'],
 ['The small hours','Yara · midwife','B6,1,10 C15,-1,19 L4,0,31 D-11,1,37 B-19,-1,22 R-4,1,18 L10,0,39 F-5,-1,48 Q-18,1,43','Unseal the nursery in two stages. Listen for a tiny bell inside the second flower.','Stop calling them hunters. Those are parents.'],
 ['Ice that answers','Ona · musician','H-4,1,10 G-14,-1,19 H0,0,29 P14,1,37 Q19,-1,24','With the lamp dark, sound a note. Answer the echo when PING NOW appears.','One voice calls forward, another calls back.'],
 ['A split second','Vik · timer','R6,0,11 H15,-1,19 D5,1,29 C-8,-1,35 M-18,1,22 Q-11,0,11','Find the ship’s clock. Its keeper is moving between two copies of the bridge.','Both clocks stopped on the same second. Six years apart.'],
 ['Three sisters','Ila · diver / Jan · diver','H-5,1,11 W-14,-1,22 P-4,0,33 H11,1,40 V19,-1,26 F8,1,18 Q16,-1,11','Two sisters answered our radio. A third signal leads off into black water.','Ada heard it too. Our sister left us a recording to guide us home.'],
 ['A promise kept','Ren · librarian','C4,1,11 H15,0,20 G3,-1,32 H-12,1,36 W-18,-1,20 P-8,0,13 Q-21,1,11','Each keeper left a different lock. Open the library and find the original transmission.','The captain promised to make us heard in every ocean.'],
 ['Longest night','Lio · chorister','H-7,-1,13 D-17,0,20 H-6,1,30 R9,-1,34 H19,1,19 D12,-1,9 H2,0,25 F-9,1,42 Q-21,-1,37','Find four frozen voices along the fracture. Each one carries part of a warning.','The blast that broke the fleet was our survey pulse coming home.'],
 ['Shortcut to yesterday','Niko · postman','J4,1,11 j-14,-1,34 R-4,0,43 H11,1,33 P18,-1,19 Q8,0,12','Power a split arch and slip through to its distant twin. Charge your sonar on the far side.','I crossed that door before I opened it.'],
 ['The watchmaker’s strait','Esme · watchmaker / Sky · welder','W-6,0,12 B-15,1,21 L-6,-1,33 P8,1,42 J17,0,31 j-18,1,16 M-9,-1,8 Q-19,0,5','Time a crossing through the rip. The night watch have only one tank between them.','The water inside the arch has no current at all.'],
 ['The nesting ground','Ali · tracker','D4,-1,11 H13,1,21 B5,0,33 D-8,-1,39 L-18,1,27 V-11,-1,17 F-1,1,22 Q-18,0,12','A hunter guards a chain of eggs. Slip behind the nest carrying a fresh bloom.','I recognise every scar on the one that followed me home.'],
 ['Ashfall','Wyn · radio operator','V-5,-1,10 J-15,1,19 j19,-1,40 H6,0,32 C-9,1,26 W-18,-1,39 R-4,0,49 M13,1,24 Q18,-1,13','Jump the ash wall and pull the antenna free. Check the black box for a way out.','The black box is playing the captain’s launch orders. On repeat.'],
 ['The fault line','Jess · navigator / Lou · scout','H6,1,13 V16,-1,24 M7,1,37 J-7,0,45 j-22,-1,21 D-9,1,13 W5,-1,25 C-10,1,36 F-18,0,46 Q-25,1,34','Reunite the forward watch. One last fault separates us from the captain.','The transmitter is charging again. We have to get to the bridge.'],
 ['Fragments','Avi · cadet','R-5,0,12 C-15,1,20 T-3,-1,30 H12,1,39 D19,-1,24 P7,0,14 Q17,1,11','Link a chamber of the great heart to Iris. Escort her calf through the gate.','She took the shock for us. Her heart is in pieces.'],
 ['Lock and key','Ora · electrician','W4,1,10 V16,-1,21 B8,1,36 J-8,-1,40 j-19,1,15 L-10,0,27 T3,-1,42 M-11,1,49 Q-22,0,36','Switch the life support feed to a live seed. Take the short way through the rift.','Half the fleet is still drawing power from the bridge.'],
 ['Find the quiet','Jae · signalman / Io · nurse','D-6,1,12 H-15,-1,22 P-2,0,33 T13,1,43 D21,-1,30 H12,0,17 V0,-1,25 F-14,1,38 Q-21,-1,27','Hush the city’s last two horns. Hunters hear a boost even in the dark. Coast behind pillars and save the burst for a dodge. A hit can cost your glass cradle air.','There. In the quiet, you can hear them breathing.'],
 ['The last current','Ena · first mate','B6,1,10 W16,0,19 L6,-1,32 T-9,1,40 J-19,0,29 j16,1,42 H0,-1,50 V-12,-1,23 C-3,1,14 P10,0,27 Q21,-1,19','Cut the shore feed. Run the last current before the long wave hits.','She’s lashed herself to the transmitter. You’ll have to tow them both.'],
 ['Every name','Maris · captain','H-4,1,10 C-15,-1,19 T-5,1,32 V11,-1,40 W20,1,27 D11,0,15 J-2,-1,21 j-21,1,40 F-9,0,52 X8,1,34 Q19,-1,45','Wake the heart. Recover Maris and let Iris carry the transmitter safely into the eye.','I sent one message for all of us. I should have let each of you speak.']
]
export const tasks={
 P:['Survivor','Light on • hold the tether'],M:['Drifting pod','Match its drift • hold the lit tether'],F:['Glass cradle','Lit tether • bites cost extra air'],Q:['Last signal','Optional rescue • hold the lit tether'],
 R:['Radio mast','Ping inside the signal'],D:['Sleeping nest','Lights off • coast below 3 m/s'],G:['Iris arch','Fly through the centre'],
 W:['Sealed hatch','Hold the tether and back away'],C:['Mirror','Face the mirror • hold still, lamp on'],V:['Chimney','Rise through the updraft'],B:['Fire seed','Darken the lamp • hold tether'],L:['Closed bud','Light on • release pollen with sonar'],H:['Ice memory','Lights off • ping twice on the wave'],J:['Fold door','Ping inside to jump'],T:['Heart line','Tether the calf, then lead it to light'],X:['The transmitter','Lamp off • hold the tether in silence'],
 A:['Air garden','Skim the green heart'],E:['Lost imprint','Lamp off • sound the fossil'],O:['Harbor','Dock inside the blue halo'],K:['Glass shortcut','Lamp on • tether through the prism']
}
const crew='PQM F'.replace(' ','')
export const isPod=k=>crew.includes(k)
export const rigs=[
 ['Survey','Balanced engines and reserve air.',0],
 ['Whisper','Hunters hear half as far. Slower boost.',1],
 ['Petrel','Fast sprint. The smaller tank carries 12% less air.',2],
 ['Lifeboat','An extra hull plate. Gentler steering.',3],
 ['Firefly','Lamp draws fewer hunters. A shorter tow line.',5],
 ['Tide','Longer boost in the dark. Less thrust with light.',7]
]
export const rescueNames='Pia Ben Ash Sidra Anu Boaz Soli Dru Mo Lea Flo Kian Enaia Leif Pilar Lei Karu Neel Hal Dot Su Eris Luna Oriel Cal Ty Finn Ada Zee Fia Fay Ros Aviya Mick Beau Nova Zia Zuri Rain Ori'.split(' ')
export const charts=log.map(([name,crew,path,brief,quote],id)=>{
 const region=Math.floor(id/5)
 let next=0,people=crew.split(' / ')
 const points=path.split(' ').map(word=>{
   let [x,y,z]=word.slice(1).split(',').map(Number),k=word[0]
   return {x:x*10,y:y*12,z:z*10,k,name:k==='Q'?rescueNames[id]+' · castaway':isPod(k)?people[next++]:tasks[k]?.[0]}
 })
 return {id,region,name,crew,brief,quote,points}
})
export function unlocked(id,save){
 if(!charts[id])return false
 let r=charts[id].region
 return id%5?!!save.records[id-1]:seas[r][6].every(i=>save.records[i*5+4])
}
export function nextDive(save){
 for(let i=0;i<charts.length;i++)if(!save.records[i]&&unlocked(i,save))return i
 return 39
}
export const pad=x=>String(x).padStart(2,'0'),clock=s=>Math.floor(s/60)+'∶'+pad(Math.floor(s%60))
