export const districts=[
 ['Sunrail','The first tram out of the blackout. There are passengers inside.','Station roof','Clinic ramp','The night shift walk home under lit signs.','The clinic keeps its incubators warm on the new line.','Spool','Mara'],
 ['Canopy 09','The greenhouses collect rain for three boroughs. The roof crews are draining the tanks.','Pump house','Seed vault','Water runs in the public baths again.','The old fruit strains will live through the freeze.','Silk','Nico'],
 ['Foundry Exchange','A steel valley where the wind itself is a public utility.','Union lifts','Forge line','The riggers get the lifts they fought for.','Foundry Exchange makes its own spare parts again.','Ratchet','Uma'],
 ['Parallax High','The floating school is adrift among mirrors that track a missing sun.','Radio club','Library barge','The children can call home on their own band.','The barge docks with the city archive intact.','Orchid','Suli'],
 ['Low Orbit','Under the illuminated ads the tram sheds are pitch dark. Somebody is bleeding charge.','Night market','Rail depot','The night cooks serve hot meals on the platform.','The depot sends empty trains out to pick up stranded crews.','Amber','Lo'],
 ['Cistern Line','The air condensers are turning every emergency watt into a thunderstorm.','Drain gates','Shelter roof','Floodwater drops a full storey below the homes.','The old ferry terminal shelters six hundred people.','Static','Idris'],
 ['The Choir','A bank of singing inverters. One more startup surge could break every tile.','Local cells','Main bus','Each tower can hold its own charge.','A second bus ties the whole grid together.','Polar','Mara'],
 ['Helio Dispatch','Seven lines are live. One broken bridge keeps the sunrise out.','Roof co-op','Dispatch','The roofs vote on how to share the first light.','The dispatchers open the station and share the controls.','Eclipse','Kite']
]
// Four linked sectors. The second has two fully authored alternatives.
// A contract is checked on the fourth sector, so a miss never costs earlier sectors.
const scripts=[[
'Last tram|Mara|Kite, the brakes are dark. Get my jump cell to the driver. Look for the yellow lips.|Ticket hall / Roof garden|The carriage stops a shoe length from the buffers. A hundred hands tap the glass.|jgsjtg jgjgjj gjjjgg jgsjggj jgsgjsj|land|stamp 9',
'Light luggage|Lo|Someone else is running your route. Race you to the cold boxes.|Parcel spur / Ice car|Lo leaves you a frozen orange. There’s a copper fuse in the peel.|gjtsgjg ttjsjgg gsjgtjt jsgjttg sjgtsgj|hook 1|race',
'Hands free|Mara|I need both hands for this switch. Can you use the walls to carry the return wire?|West flank / East flank|The station doors open. Someone has already painted a wing on the wall.|jjwgjrj wjgwrjj rgtjrgw sjrwgtj gwjrjws|wall 1|kick 2',
'All clear|Teo|My last package went over the rail. Show the porters a roll so they’ll take the new route.|Mail ramp / Cable school|They stitch a strip of retired signal flag into your collar.|jgbjgjt gjbbjgw rjjgbjg gsjggjt ggjgbgs|trick 1|stamp 13',
'Passenger list|Mara|The stamps on the roofs are offline tickets. Bring three to open a transfer.|Cab line / Tail lights|One name is crossed out in grease. Your rival has been walking passengers home.|tjsjgtw tjsgwtj gsjtjbj gswtjrb tswgjgt|stamp 3|clean',
'The switchyard|Lo|One live bus, two lines waiting. Your side of the fork gets first power. I’ll cover the other on foot.|Station roof / Clinic ramp|The tram climbs on its own. Seven more junctions blink on my borrowed map.|tbgwjgs jtgwtsjr rsgbjtgs gtwrjtsg stgjsgts|hook 2|race'
],[
'Root pressure|Nico|Catch the green thermal rising through the old turbine. Fly these cuttings to higher ground.|Fig walk / Vine well|A green flare from the roof. The gardeners got the message.|pgjlhsg gjphjlw jljppgt phjwgsl jpgwjps|thermal 1|stamp 14',
'Climb season|Nico|Take the long way up. The top tank leaks and the glass stairs are slick.|Citrus / Pepper|Rust in the water. Someone has opened the emergency cooling main.|hhsglwh wphjghl lghsjtp jhplgsj phwhlgh|glide 2|trick 4',
'Catch basin|Lo|Follow my line across the orchard lifts. Wait for the lift on the far side of each jump.|North lift / Under the leaves|The growers send a box of mint to Sunrail. I keep a sprig.|vgtjlph jvtpglh hsgvjpj vgphjgl tgvplsgh|stamp 3|race',
'Glass bees|Nico|The pollinator drones need a warm pack. Bring the stamped cells with you.|Yellow hive / Red hive|One tiny drone rides in your hood until the next roof.|wgjptvl lpshgvj vpjghlt sghpvhjl vgpvslht|stamp 4|clean',
'Water on glass|Teo|Pipe gusts are back. Lean against the flecks of spray. Stay low on the last roof.|Windward / Leeward|A gust turns your old signal flag into a perfect windsock.|fjhgpgl fgtpslj vffhlgj slfwghpt fjpfgvlw|glide 3|kick 2',
'Graft line|Nico|Choose a circuit at the junction. My tomatoes and my neighbours both need a good drink.|Pump house / Seed vault|The tank gauge steadies. The main is taking water straight to Foundry Exchange.|pvfwhjlt wgpvftlj jjtfvhlp pfvgwpsl pwhpfvsl|thermal 2|race'
],[
'Hot work|Uma|These moving red crates bite. Clear them with a jump or slip around one side.|Copper lift / Iron deck|I find a handprint in soot. The furnace was shut off by hand.|bejgsmwj mtjbsgew jwgebtmj jbmtsrlg ebjmbgew|brush 1|clean',
'Bellows|Uma|The fan housings are just high enough to vault. I’ve marked the active ones red.|Intake / Exhaust|A breeze hits the dormitory for the first time all shift.|ojwgbojt wgjosbht oosjtrgw ofjgswjl bojtgomw|vault 1|stamp 15',
'Quick draw|Lo|The crane hooks move. Look for a second gold ring later on. Lean hard toward it as you cast for an extra stamp.|Crane one / Crane three|Two empty crane hooks. Someone took the whole reserve rack.|agtsawal wgajarjt jgjratas agwbajgs aswtajlg|hook 2|race',
'Shift change|Uma|That yellow tram is full of kids from the apprentice school. Land the stamped tools before they do.|Foundry / Pattern shop|Their foreman knows the reserve rack. He signed it out to a school upstream.|mxtrjtgh txgwmbht hgajmtwg jtgomaxl tmjxgwjt|stamp 4|race',
'Kickback|Teo|The workers left chalk marks up the wall. Kick back as the stripes run out.|Coal face / White steel|My boot prints join the chalk. One says WALK OUT TOGETHER.|wrjcglwt wwglcrow cgwrjcat wwgrtlpc crwcjgwr|kick 2|trick 5',
'Big pour|Uma|This relay is too hot to carry twice. At the fork, choose whose shift starts first.|Union lifts / Forge line|An apprentice hands over a broken mirror. The missing cells are in Parallax High.|abowfhrg cowbagtl agtrjbom mtclwopa waocmajt|hook 2|clean'
],[
'Long division|Suli|We borrowed the rack when our moorings failed. Take the long swing out, then spread the wing.|Study hall / Observatory|A hundred kids hanging over a rail wave as the school drifts by.|skgjkhlp gwkjlakj krfslhgp jkpskglh skjgkpts|hook 2|stamp 15',
'Slide rule|Suli|Our mirrors slide into the path. Watch the paired pink edges. The space between them moves.|Silver edge / Gold edge|Every mirror points the same way, straight down at Low Orbit.|qgjtwqsl wqrvghql qfgajsqp lqwgktqj gqpqsvlq|thread 2|race',
'Pop quiz|Lo|One point per roll the kids can see from the deck. Don’t count a roll until your shoes touch down.|Lab deck / Art room|Score on the blackboard, eleven to ten. They gave us both full marks.|gwpglhkt kprgvfhw lfgwjqgt hgpkagfl fgjgqgsl|trick 2|stamp 16',
'Second hand|Suli|Pass the clock room twice on the turning ring. Watch for a moving hook over the minute marks.|Long hand / Short hand|The last clock stopped at the exact instant the mirrors all turned down.|avqghsjp sgjtaqlg jagfvtqa wqsfavht avqajstg|hook 3|clean',
'Paper fleet|Teo|Collect the flight plans on the stamp line. They’re folded like gliders. Someone trapped a message in each.|Hull / Rigging|A child drew a black wire running out of the mirror bank.|lqgtpwvj vjlfkgtu hgjvqpjt vwkajpsl qavwgtpj|stamp 5|glide 14',
'The free school|Suli|The first charge can call families or pull the archive in. Steer toward the one you want.|Radio club / Library barge|The school docks on the last borrowed cell. A little hand puts the rack key in yours.|vqpagkfw jhqflvst kvsgpqjl wgkaqfvp qaakqwgt|thread 2|race'
],[
'After hours|Lo|Walk the high wires past the ads. The narrow decks are the only ones with emergency strips.|Tea house / Arcade|Beneath the biggest sign a hundred dinner stoves are running on tram batteries.|njgnwsth nngsjman rjnfgatn antjqhng njsntgnw|stamp 3|clean',
'Eyelash|Lo|Rooftop switches are closing like eyelids. Hold the cable until the marker lights, then aim for the opening.|Inside eye / Outer lens|I catch a mechanic feeding the emergency line through a restaurant window.|isjgitnw iswnlgar tgiwaijo hniqlsiv giasjwin|thread 2|stamp 14',
'Soup run|Beni|There are families in my ticket hall. Deliver the bowls before Lo reaches the last car.|Top table / Boiler room|Lo gets there with a stack of empty bowls and asks for seconds.|mntjswtx tnqjmwgb afsgjmtn qgsitwmj xtnjmbtg|race|stamp 18',
'Loud letters|Teo|The signs are cycling the fault code. Kick off the sides and trace the characters for me.|Market roof / Painter alley|The message in the lights reads COOLANT OVERRIDE.|cjagrcwn jwrngkoc qigcjrcw awnjcrsg wcrgjwrc|kick 3|race',
'Brownout|Beni|Cut below the red bridge. A brief fold costs height, so catch the air again right after.|Vent court / Service main|The bright wire below the ads is a return line. No one here stole the sun.|gdjghdlp glrdjhgq rgdvptdl edjlgsdh dgjdphgt|glide 3|clean',
'Closing time|Lo|I’m turning in my badge for this. You take the fork. Let the rail crews and the market hear your decision.|Night market / Rail depot|Lo hands me the badge. It’s a pass to the closed condenser floor in Cistern Line.|nidgqwal iwjckngd nongqsmt cdaginjr isginqax|hook 3|race'
],[
'Fault current|Idris|Every pump is drawing emergency current. Bring me the manual cutoff across the gusts.|Spillway / Cloud deck|A thumb latch snaps. The pumps stay on. The order is coming from above us.|fgfptqdl gpfjufqs rjfgvabf ftjvagwp fgvfslpq|glide 4|stamp 15',
'High water|Idris|The blue cars rise out of the storm with empty tanks. Follow one into the upper works.|North lock / South lock|One car holds a whole roof garden on its way to safety.|utjvfnag fnuwqxtj uagvtmsh gjxvufjt uvtmguxp|stamp 4|race',
'Ball lightning|Lo|The hooks are arcing. A tight release gets you above the rainy stuff.|Spark gap / Insulator|For half a minute we can see the entire city in the flash.|askjifrg iagpkvst ahkaiwgt qskafgif aksigatj|snap 2|clean',
'Under tow|Beni|A shelter barge is stuck under the sluices. Take its tow pennant low and swing it clear.|Dry dock / Rescue boat|Six deckhands catch the line. The barge eases out into open air.|dwgqactl hfrgidpu dojsvghw dulgqctf wrdjxgdp|kick 1|trick 6',
'Catch the rain|Idris|Those stamps mark sample jars. Bring me water from five roofs. I need to check the cooling mix.|West cistern / Test lab|It’s clean. A heat sensor is reporting a fire that went out years ago.|pvjufatl ucfmghsq fegqtmju hipwvsgu vfpugtmp|stamp 5|race',
'The deluge|Idris|The shelter and the drains share a breaker. Set it by hand at the fork and run the signal uphill.|Drain gates / Shelter roof|I cut the feed at the roof. The pumps slow down. Seven inverters begin to sing.|pdvfagmu acjfjhwi fnvkjxdp dgwqhifa pufpiqvj|thermal 2|clean'
],[
'Perfect pitch|Mara|Tune each cable by releasing in the bright part of the dial. The line should sing.|Bass bank / Treble bank|My meter finds an eighth note behind the seven. It’s the old alarm.|isasagpk aicpgsxt skiwjgka siwqagfl askiasgj|snap 3|race',
'Voices off|Suli|The school recorders picked up the alarm too. Slip below the crossbars to reach our antenna.|Dish one / Dish two|We play the sound backwards and hear the old factory test count.|dljgwdjh hdpsulga idgfntpd gndulqhv dadgjwdj|glide 2|clean',
'Two runners|Lo|Give me a head start. First to the bell gets to ring it. The last span is the one that counts.|Lower choir / High wires|Lo rings the bell with me. Every tower blinks in answer.|wnqgiajs arofjdtg nsquxlph cpwgtfiu afqtgmsx|race|trick 5',
'Last funicular|Uma|A ballast car on one side for every runner on the other. Kick across the gap to free the last pair.|Iron cars / Stone cars|The rails level out. A lamp lights in the Helio Dispatch control room.|rwcgpnjl wrcioagj tqwrgmoc iwrcalfw rcwjtcrw|wall 4|stamp 16',
'Test pattern|Idris|The test alarm needs three signed resets. Run a thread through each sliding contact.|Inner coil / Outer coil|The alarm stops. High above, the mirror blades turn face up at last.|qiakfglj agqiqcfw rqnjvmgi wqgikmht qigqaipw|thread 3|clean',
'Seven live wires|Mara|Bridge five contacts with stamped cells. Your turn at the fork sets the layout for the new grid.|Local cells / Main bus|The lights chase your footprints to the last tower. Just one gap of darkness remains.|nwipaqgl wifwgmxc aqsjbhgd ctadfkui iwnqagpt|stamp 5|race'
],[
'Roof of the world|Kite|The last bridge is gone. I can see the engine turning through the clouds. There has to be a way in.|West face / East face|An old courier mark on the tower. Someone took this route before.|pvhgkqajl wpalhvgic flvgtpasj rnquildg hpvksqpf|thermal 2|clean',
'Footprints|Teo|It’s your mother’s mark. She used the maintenance lifts to bring tea to the day crew.|Tea room / Tool shed|A tin of dry leaves waits on the rail. Under it, a spare bridge fuse.|ygwtnxmh untgjbfpq jnvurxcg fsgmtvwi vwxgnujt|stamp 5|race',
'No brakes|Lo|I’ll ride the runaway tram and hold the hand lever. Get ahead of me and throw the switch.|Signal arm / Power line|The tram slows. Lo gets out laughing, still gripping the broken lever.|tmxiagrw wtaqnfts frmakjgu ixswnuhq xmatgink|race|snap 3',
'Relay team|Nico|The whole city has a hand in this one. Grab my thermal, kick off Uma’s wall and slip through Suli’s mirrors.|Ferry crew / Valve crew|All seven crews check in. Even the gardeners are wearing helmets.|pwcqahgj wlpfigsw jpkgwvicg cwtirqaf prqwpica|kick 2|trick 7',
'False summit|Mara|The engine is testing its shutters. Thread the open contacts. Keep a hand free for the fuse.|Manual feed / Solar skin|The fuse locks in. The last circuit needs a conductor. You clip the spare lead to your wrist spool.|qifnamws kdgqpivul hfcrwqgai mqgptwks iqagqiwd|thread 3|clean',
'Daybreak|Kite|Who holds the switch when the city wakes up? Choose at the fork. I’ll carry the spark through the last doors.|Roof co-op / Dispatch|My line burns out just as the mirrors fill with light. For once the people below see sunrise before the towers.|gwiskqptr sjpnxqagil cwafuitkro phigwfqcam iaksqwpigs|hook 3|race'
]]
const metric=text=>{const [key,n]=text.split(' ');return {key,n:Number(n||1)}}
export const jobs=scripts.flatMap((chapter,district)=>chapter.map((line,i)=>{
 const [name,speaker,brief,pair,outcome,code,goal,star]=line.split('|')
 return {id:district*6+i,district,i,name,speaker,brief,pair:pair.split(' / '),outcome,routes:code.split(' '),goal:metric(goal),star:metric(star)}
}))
export const labels={land:'Reach the station',hook:'Cable releases',wall:'Wallruns',snap:'Perfect releases',stamp:'Collect stamps',glide:'Wing landings',thermal:'Thermals',trick:'Air rolls',race:'Beat Lo',thread:'Lime threads',vault:'Fan vaults',kick:'Wall kicks',clean:'Zero retries',brush:'Close calls'}
export function tally(key,counts={},time=0,limit=1,tries=0){
 if(key==='hook')return (counts.snap||0)+(counts.swing||0)
 if(key==='thread')return (counts.thread||0)+(counts.edge||0)
 if(key==='race')return +(time<=limit)
 if(key==='clean')return +(tries===0)
 if(key==='land')return 1
 return counts[key]||0
}
export function rule(p){
 const {job,sector,end}=p.course
 return sector===3?{...job.goal,limit:job.goal.key==='race'?({26:31.9,38:35.8,44:34.4}[job.id]??end/16):end/14.3+1}:null
}
export function met(p){
 const r=rule(p);return !r||tally(r.key,p.counts,p.time,r.limit)>=r.n
}
