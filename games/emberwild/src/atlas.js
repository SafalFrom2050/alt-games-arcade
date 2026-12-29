import {roll,dist} from './land.js'
// A bare road is a walkable causeway. Prefixes change how the road behaves.
// < > turn, + - climb, ~ flood, ! broken span, = running bridge, ^ updraft,
// * crosswinds, % frost, ? overlooks. See ledger for the chronology.
export const book=[]
function path(theme,name,who,story,line,out){
 const id=book.length
 book.push({id,theme,name,who,story,line,out})
}
path(0,'A pocket of rain','Talla',
 'There’s a sneeze in your pocket, Nim. Open your cloak a little. The last time we heard that sound, every pear tree in town began to sing.',
 'call >talk <mite pin >echo','One ear points north. The other stays turned to you. “Sedge,” you say, for the grass caught in its toes. Both ears turn.')
path(0,'The wrong footprints','Nim',
 'Four little prints go into the ash. Beside them, my own boots. I’ve never been this far from the kiln. Have I?',
 'briar <paws >high +mites <-pad >!sprig bud','A tiny ceramic heel in the ashes. Your mother Alder made clay shoes for every baby in the valley. This one still has your name on it.')
path(0,'The missing hour','Turner Moss',
 'I came down for market on a Friday. The next morning was Friday again. I tried selling the same apron twice. Even the money went back.',
 'pad >!mites <reed +loom <paws >briar !pin <echo','An impression in the kiln wall shows the Calendar. Someone has cut tomorrow out of its rim. The missing piece looks like a sleeping animal.')
path(0,'Antler orchard','Talla',
 'The gardeners locked the old orchard to keep the fires out. The lock grew legs. If its heart folds shut, sing beside the roots.',
 'mites <loom +!briar >pad !echo <thorn >+hart','The lock bows to Sedge. Where it knelt, a whole field of little orange bells is opening. Sedge folds its knees. There’s room on its back for one.')
path(1,'Before the fruit falls','Nim',
 'Yesterday he fitted in my hood. Today I need a stool to look him in the eye. When I whistle, Sedge can carry me. Even its shadow has flowers.',
 'ride =>reed <+ram =>pads <*orchard >!bud <=rush sound','Moss comes racing out of the windmill, laughing. “We had a Saturday! A very short one, but still.”')
path(1,'A wheel with two hubs','Turner Moss',
 'Find the small wheel in the apple press. It turns the big one too. Alder made it that way so one pair of hands could do a whole harvest.',
 'gear <ram >!pin =>mills <*turn >horde +!sprig <echo','A strip of Alder’s apron turns up in the pulp. It smells of burnt sugar and salt. Her careful stitches mark out two journeys.')
path(1,'Crows bring cutlery','Talla',
 'Those brass mites keep pinching spoons from the infirmary. Leave the forks. I want to see what they make.',
 'briar >flock <*pads <=bow +prism >=orchard >ram <!turn roar','A spoon nest with a cracked blue egg. A slip of paper lines it. “Keep the big fire small until I come home.”')
path(1,'Two ways to mend a day','Nim',
 'Two roads. One climbs into the ovens of the west. The other sinks to the kitchens of the drowned ward. Sedge puts a foot on each.',
 'mix <=echo >!prism +*rams >gears <bow <!kiln','We set the presses turning again. Two pieces of the Calendar are still away from home. The west holds the hand. The east holds the face.')
path(2,'Windward ovens','Pell the potter',
 'I’m saving that chair for your mother. She did her best thinking here. Look at those red sails. When they turn, the whole ridge moves.',
 '*pads <+turn >flock <*gear >!briar <=ram *gears >+sound','Pell brings tea in a cup exactly the size of Sedge’s muzzle. There’s a picture of the two of you fired into the bottom.')
path(2,'Needle and sail','Pell',
 'I was born in a wind tunnel. You learn early to watch for an opening. Find shelter behind the brass and take your time.',
 'prism >*archers <=reed <+loom >*mills <horde =>race <*prism !echo','You free a red sail from the needles. Patches cover every inch. There’s a patch for each day a child spent in the sick house.')
path(2,'The sun’s blind eye','Nim',
 'Alder left mirrors in the quarry to trap the last rays of the sun. One catches a girl sleeping under a green blanket. I know that blanket.',
 'gears <*bow >!cross +pad >!rams <turn <=roar >*prisms +duet','The girl stirs. Someone outside the frame whispers, “I need one more day.” Sedge rubs the warm glass with both paws.')
path(2,'Porcelain thunder','Pell',
 'The road carries sound from the furnace directly into the sentinel. We used it to call everyone to supper. Now it calls up a storm.',
 'horde >=turn <*gears >race <!mills <*archers +canon =>roar >*prisms','Under the dust on the sentinel’s casing, the guild has engraved a rule. “The same day must never fire twice.”')
path(2,'The brass meridian','Pell',
 'That great wheel is my brother’s work. He set a brace on the third spoke, so we could stop it with two clear phrases. Come back for tea.',
 '*flock <=pads >cross <+!mix >*gears =race <+prisms >!brass','The sentinel unwinds. Pell climbs inside and comes out cradling the hand of the Calendar. “Mind the point. It still thinks it’s noon.”')
path(3,'Houses under glass','Oru the diver',
 'You can see our bread ovens through the water. We used to take the buns out in baskets on strings. Sedge can wake the old lily ferries.',
 'tide >~pad <bows >loom <~shoal >!mix -~call >pad','The ferry noses up against an upstairs window. A loaf sits cooling on the sill. The corner is still warm.')
path(3,'The floating pantry','Oru',
 'My father tied the whole kitchen to the dock and rode out the flood. His shopping list is still down there. I’d give a lot to see his writing.',
 '~ram <reed >~gears >!flock <~pin -turn >!paws <~horde echo','A list of herbs on a copper plate. Tucked between sage and thyme, the words “Remember Oru’s birthday.”')
path(3,'Where rain goes up','Nim',
 'Every drop in the pump house is trying to get back to the cloud it came from. If I lean over the pool, I can see a sky full of fish.',
 'pads >~shoal <*bows <turn >!prisms >~tide <mix +~canon >gears','The rain carries voices. One is mine, much smaller than it sounds to me now. It says, “If it hurts him, stop.”')
path(3,'A nursery of storms','Oru',
 'We put the fever ward high on the hill. When the hill slipped down, Alder brought the Calendar on a raft. I helped her lift it through the door.',
 'cross <~mix >!archers +=race >~turn <*roar <prisms >~shoal !duet','A bed small enough to fit inside a boat. On the pillow, a tuft of orange down and a sprig of fresh sedge.')
path(3,'The mother of tides','Oru',
 'Beneath that flood gate, the face of the Calendar has been ticking for eleven years. Can you hear a second heart?',
 '~flock >+prisms <=race >*gears <~horde !canon >~shoal <tide +~mother','Oru raises the painted face from the sluice. The little boat drawn on it has three passengers. Nim, Alder, and a sleeping seed.')
path(4,'The seam of the sky','Talla',
 'Fit the hand to the face. Easy now. The needle points to the seam above the houses, where Alder stitched a spare morning into the sky.',
 'duet <=mills >*mix >!prisms <cross <*bow +turn =>horde <+gears','The seam gives. Old snow pours out even though we’re still in harvest. A road of cracked blue tiles stretches across the gap.')
path(4,'A road made of cups','Turner Moss',
 'We donated all our crockery for this viaduct. Mine was a big yellow mug. If you find the handle, I’ll take it back.',
 'ride >=race <=race >*flock <=rush >!pads >=mills <horde =rush walk','You pick up a yellow handle. Moss fits it around his ear. “Always wanted a little gold.”')
path(4,'Cracks in the blue','Nim',
 'The tiles behind us fall apart as fast as we can cross. Sedge shakes its mane and waits for me to stop shaking too.',
 '=race <=rush >=race <=rush =race >=rush <=race >+rush <=rush =sound','From here I can see two winters. One in the peaks and one circling above Sedge, folded small enough to wear.')
path(4,'Keeper of the seam','Talla',
 'When you were ill we borrowed one day. Somewhere along the way, we forgot whose day it was. Ask the keeper what it costs.',
 'mix >*archers <prisms =rush <=horde >*cross <+gears >!roar <=loom +keeper','The keeper cracks open. Inside is a shawl embroidered with two wings. Sedge stretches and the fabric lifts. His ears brush the clouds.')
path(5,'A roof for the wind','Nim',
 'He goes first. I get as far as the edge, then a tongue like warm sandpaper takes my cap. I leap after it.',
 'flight ^soar >^soar <+canon %mix >^sail <*bows >^soar +echo','The first thing I do when we land is laugh so hard my ribs ache. The second is look for his paw prints. Neither of us left any.')
path(5,'The blue hour','Glassmaker Lin',
 'It’s spring on one side of the mountain, winter on the other. Some days I sell the same man a watering can and a pair of snowshoes.',
 '%thaw >^soar <-%shoal >%cross <*archers >^sail +%roar <!prisms >%thaw canon','Lin takes the little frozen seed. After a moment in her palm, it unfolds into a letter addressed to “The grown-up Nim.”')
path(5,'The room in the ice','Alder’s letter',
 'You’re twelve today. Or you might be thirty. I keep counting and getting a different answer. You used to ask me why there were no porch steps in winter.',
 '%mix >^sail <-gears <*bow >%turn ^soar >^sail <+%horde !prisms <duet','“I burnt them. I burnt the shutters and the cedar chest. When the doctor asked for one more day, there was only one thing left.”')
path(5,'A white stag at noon','Glassmaker Lin',
 'I made the glass for the Calendar. A bowl to hold the year. Think how much it must have weighed when she lifted it.',
 '^sail >%roar <*gears >^soar <cross <+%archers >^sail %thaw <+winter','Inside the glass, a girl lies asleep. Beside her a day curls up into a seed, climbs under her blanket and waits for her to wake. Every night since, he’s slept in the lining of my coat. Every morning I’ve whistled back in my sleep.')
path(6,'The red stair','Nim',
 'Sedge is the day she borrowed. Every Friday the Calendar reaches for him. What happens when the hand comes all the way round?',
 '>^sail <*horde >+turn <=rush >^soar <^sail +cross >!roar <+prisms canon','The scarlet stairs end in a tiny garden. Eleven rows of carrots. The last row was planted this morning.')
path(6,'Alder’s garden','Alder',
 'You’ve grown into my boots. I used to put them by the stove at night so they’d be warm if you woke up. Look at you. Look at both of you.',
 'talk <+loom >^sail <*gears =rush >horde <^soar >*prisms <canon','Alder spreads her coat on the stones. We sit together. I want to shout at her. Instead I show her the scar on my hand where I tried to carve her face.')
path(6,'The forge of small things','Alder',
 'I made a new hand for the Calendar. It can divide a day between a thousand hearths. I was frightened to try it alone.',
 'cross >*roar <+prisms >^soar <^sail +!archers <mix >*gears =rush <+duet','Sedge puts his paw on the new hand. A line of gold runs through every house below. Some windows are still dark.')
path(6,'Winter in the furnace','Nim',
 'A second way. Leave the Calendar open. Give every house a different season. They’d learn to carry spring to each other in baskets.',
 'horde <^sail >*cross +prisms <=rush >^soar <*flock >+gears <+!kiln2','The kiln door falls away. A staircase leads up into a sky split by the seam. Alder picks the soot from my hair. “This part is yours.”')
path(7,'The hour between','Nim',
 'A high note. A low note. A third, so soft I can barely hear it. I play them back and feel a question pass from his ribs into mine.',
 '^soar >^sail <+canon >*roar <!prisms <^sail >^soar +mix <*thaw >+gears','We’ve been answering each other for years. This time I understand. “Do you want to stay?” I say. He chews my sleeve. Yes.')
path(7,'A river of windows','Talla',
 'Every door in town is standing open. People are setting out their lamps. If you can see us, turn a circle.',
 'prisms <*mix >^sail <+^soar >~shoal <^sail +archers >*cross <=rush >canon','A ring of lamps answers on the ground. The shape of our village from this high up is a hand, fingers splayed.')
path(7,'Summer’s last thermal','Nim',
 'The sun falls faster than we do. There’s still a little heat rising from the glass. One more climb, Sedge. Let’s catch it together.',
 '^sail >^soar <^sail <+^sail >^soar >^sail <^soar +^sail >^sail <+^sail duet','The last column of air carries us above our shadows. At the heart of the Calendar, something is trying very hard to keep time.')
path(7,'The year-eater','Nim',
 'Eleven years of borrowed hours have wound themselves into teeth. Sedge presses his forehead against mine. For one breath we stand very still.',
 '*roar <+cross >^sail <=rush >*gears <+!mix >^soar +canon <+^sail year','The great wheel comes to rest. In the silence there is the soft click of a seed opening. The last hour is in our hands.')
path(8,'The long way home','Alder',
 'I brought bread. By the time we get down to the village we’ll need more. Will you come down with me?',
 'call >^soar <pads >~shoal <echo =>rush <walk >+duet homecoming','We arrive with crumbs on our coats. In the square, Talla has put a chair between mine and Alder’s, with a bowl on it and a cushion under the bowl.')
// Optional expeditions branch from the rebuilt village.
path(1,'A coat for the rain','Turner Moss',
 'On the day the calendars broke, my apprentice set off for the dye vats in his best waistcoat. He came back in his socks. There’s a story there.',
 'pads <=orchard >prism <*flock >!turn <=race >cross <+mix duet','An entire flock of shivering brass birds in one waistcoat. Moss brings them back to town in his hat. The workshop opens. Your dash leaves a cutting trail.')
path(3,'A name in copper','Oru',
 'My father etched his best recipes on the pantry floor. The river took the floor, pantry and all. I’ve been making guesses at the salt ever since.',
 '~tide >~archers <cross <*mix >~shoal >!roar <prisms +~gears <duet','You read the recipe as Oru stirs. It feeds the whole square and leaves one little bowl. Sedge gets the bowl. The kitchen adds a heart.')
path(5,'An armful of spring','Glassmaker Lin',
 'My sister can’t leave her bed this year. Can you bring her a branch with the blossoms still on it? I’ll put it in a flask to keep out the frost.',
 '^soar <%thaw >^sail >%cross <+!horde >*prisms <^sail %gears >+canon','Her sister presses a blossom between two windowpanes. In the morning, every window on the row has one. The glasshouse shelters Sedge from a first fall.')
path(6,'The chair by the oven','Pell',
 'I promised your mother I’d mend that chair. The back is easy. It’s the legs. Three of them used to be part of a much bigger animal.',
 '>+!roar <*gears >^sail <cross <=rush >!prisms <^soar >*mix +chair','Pell brings the chair to the square. We save it for Alder. Sedge tests it first. It purrs. The kiln is warm again. A perfect dodge now restores a heart.')
export const finale=34,sideStart=35
export const bosses={hart:'The Orchard Lock',kiln:'Copperwing',brass:'The West Hand',mother:'The Flood Mother',keeper:'Stitch in the Sky',winter:'Glass Antlers',kiln2:'Frost in the Kiln',chair:'Porcelain Paw',year:'The Year-eater'}
export const sections=[[0,3,'Seedtime'],[4,7,'The gold press'],[8,12,'The west hand'],[13,17,'The east face'],[18,21,'Cups of sky'],[22,25,'The blue hour'],[26,29,'The red stair'],[30,33,'The last thermal'],[34,34,'Home'],[35,38,'Hearth tales']]
export function open(id,d){
 if(id===0)return true
 if(id>=sideStart)return !!d.done[[5,14,23,27][id-sideStart]]
 if(id===13)return !!d.done[7]
 if(id===18)return !!d.done[12]&&!!d.done[17]
 return !!d.done[id-1]
}
export function next(d){
 if(d.at>=35&&d.road>=13&&d.road<17&&d.done[d.road]&&!d.done[d.road+1])return d.road+1
 if(d.at>=13&&d.at<17&&d.done[d.at]&&!d.done[d.at+1])return d.at+1
 for(let i=0;i<=finale;i++)if(!d.done[i]&&open(i,d))return i
 return [35,36,37,38].find(i=>!d.done[i]&&open(i,d))??finale
}
export function stage(id){
 const {theme,line}=book[id],r=roll(168*id+51)
 const nodes=[],edges=[]
 let x=0,z=0,y=1.15
 for(let token of ['start',...line.split(' '),'end']){
  let kind=token.replace(/[^a-z0-9]/g,''),has=a=>token.includes(a),a=nodes.at(-1)
  let mode=[...'=!~^*%'].find(has)||'.'
  let R=bosses[kind]?11:kind==='rush'?4.4:kind==='start'?9:kind==='end'?6.6:7.8+r()*1.08
  if(a){
    let h=has('>')?1:has('<')?-1:0,l=a.r+R+({'>':9,'=':24,'!':6,'^':40,'~':14,'*':13,'%':11,'.':7}[mode])+r()*3
    let yaw=h*(.63+r()*.33)+(r()-.5)*.39
    x+=Math.sin(yaw)*l;z-=Math.cos(yaw)*l
    y=Math.max(1.15,Math.min(4.8,y+(has('+')?1.28:has('-')?-1.31:(r()-.47)*.72)))
  }
  let b={kind,r:R,x,y,z,i:nodes.length,seed:r()}
  if(a){
    let dx=x-a.x,dz=z-a.z,l=dist(a,b)
    const yaw=Math.atan2(dx,dz)
    let edge={a,b,l,dx,dz,yaw,mode,gap:'=!^~'.includes(mode),w:mode==='.'?2.82:mode==='='?2.86:2.54}
    a.out=edge;b.in=edge;edges.push(edge)
  }
  nodes.push(b)
 }
 // Side beaches: approached from the same road, with a separate, unmarked footpath.
 const k=2+id%(nodes.length-4),base=nodes[k],sign=(id%2?1:-1)*([4,10,19,24,28].includes(id)?-1:1)
 let shore={x:base.x+sign*(base.r+10.4),z:base.z+.1,y:base.y+.416,r:5.17,kind:'beach',seed:r(),i:-1}
 const spur={a:base,b:shore,dx:shore.x-base.x,dz:.1,l:dist(base,shore),mode:'.',w:1.67,spur:true}
 edges.push(spur)
 return {id,theme,nodes:[...nodes,shore],edges,shore,k,end:nodes.length-1}
}
