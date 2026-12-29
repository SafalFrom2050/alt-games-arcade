import {regions,regionAt} from './archipelago.js'
import {destinations,found,views,metres,formatTime,sunRoad,cableRoad,tourRoad} from './roads.js'
import {fleet,calendar,clubs,clubNames,clubRep,repGoal,meets,activeMeet,hasCar,discovered,salvage,purchase,garageSites,garagePrice,clues,tale,hourReady,earn,challenge,dailyKey,eventById,clockText,hourValues,hours,forecasts,resultMetric,speedTraps} from './voyage.js'
import {seaChart,routeSketch} from './atlas.js'
import {button as btn,heading,item,descriptions,icon} from './panels.js'

const classic=[
 {id:'sun',name:'Sun Run',track:sunRoad,mode:'Skill run'},
 {id:'cable',name:'Cable Chase',track:cableRoad,mode:'Cable race'},
 {id:'tour',name:'Grand Tour',track:tourRoad,mode:'8 views'}
]
const medal=['','Bronze','Silver','Gold']
const coins=n=>n.toLocaleString('en-US')+' cr'
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>'
const tag=(id,label,active)=>'<button data-action="'+id+'" aria-pressed="'+active+'">'+label+'</button>'
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
const tally=(g,area)=>area?views((g.log.views>>(area-1)*5)&31)+'/5':views(g.stamps)+'/8'
const select=(id,label,options,selected)=>'<select id="'+id+'" aria-label="'+label+'">'+options.map((option,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+option+'</option>').join('')+'</select>'
const shell=(title,subtitle,inner)=>heading(title,subtitle)+inner
const row=(key,title,note,mark='',style='')=>'<button data-action="'+key+'" class="entry '+style+'"><span><b>'+title+'</b><span>'+note+'</span></span>'+(mark?'<strong>'+mark+'</strong>':icon('next'))+'</button>'
const routeButton=(id)=>btn('path-'+id,'Route to start','pin')
function scoreText(e,rec,compact=false){
 if(!rec)return ''
 if(e.id==='skyline')return rec.score+' m'+(compact?'':' · '+formatTime(rec.time))
 if(e.target&&e.id!=='ghost')return rec.score+(e.id==='velocity'?' km/h':' pts')
 return formatTime(rec.time)
}
const lostName='The Thirteenth Hour'
const flags=['radio','assist','flow','traffic','ghost','flashes']
const flagsText=['Radio Sole','Driving assist','Time passes','Traffic','Best ghost','Lightning']
const tunes=['stripe','rims','kit','lift']
export const trims=[['Factory','Twin stripes','Racing band','Mail wings'],['Alloy','Graphite','Bronze','Neon rims'],['Stock','Lip spoiler','Touring wing','Ridge kit'],['Balanced','Low · asphalt','High · dirt']]
const requires=[0,2,1]
const fullName=i=>i===31?'Home at last':destinations[i][2]

export function journey(sheet,book,panel,api){
 const {show}=panel
 const query=s=>sheet.querySelector(s)
 function sketch(routes){
  const canvases=sheet.querySelectorAll('.route-sketch')
  routes.forEach((e,i)=>routeSketch(canvases[i],e.track,e.area||0))
 }
 function world(g,i,ferry){
  const a=regions[i],owned=!!(g.log.garages&1<<i)
  show('world-sheet',shell(ferry?'Ferry service':'Five islands',ferry?'All departures · Free boarding':'Touch an island to explore',
    '<div class="world-grid"><canvas class="chart" aria-label="Five islands and their road crossings"></canvas><div class="region-info">'+
    select('region','Island',regions.map(r=>r.name),i)+'<p>'+a.tag+'</p>'+
    '<div class="region-details"><small>'+tally(g,i)+' views · '+destinations[a.port][2]+'</small></div>'+
    actions(btn('area-'+i,'Island map','pin',ferry?'':'primary'),btn('board-'+i,'Events','flag'))+
    btn('sail-'+i,'Ferry to '+destinations[a.port][2],'tour',ferry?'primary full':'full')+
    (owned?btn('travel-'+i,garageSites[i].name+' garage','car','full'):btn('homes','Buy a garage','car','full'))+
    '</div></div>'))
  const choose=area=>api.replace((ferry?'ferries-':'islands-')+area)
  query('#region').onchange=e=>choose(+e.target.value)
  panel.observe(seaChart(query('canvas'),g,i,choose))
 }
 function board(g,area){
  const events=area===5?[...classic,eventById('endurance')]:calendar.filter(e=>e.area===area&&!['hour','endurance'].includes(e.id))
  const l=g.log
  const cards=events.map(e=>{
   const old=classic.includes(e),rec=l.records[e.id]
   const won=rec?medal[rec.medal]:(old&&[book.sunBest,book.cableBest,book.tourComplete][classic.indexOf(e)]?'Done':'')
   return '<button class="race-card" data-action="'+(old?'':'brief-')+e.id+'"><canvas class="route-sketch" aria-hidden="true"></canvas>'+
    '<span><small>'+e.mode+(won?' · '+won:'')+'</small><b>'+e.name+'</b><span>'+metres(e.track.length)+
    (e.limit?' · '+e.limit+' s':'')+(rec?' · '+scoreText(e,rec,true):'')+'</span></span></button>'
  }).join('')
  const header=heading('Events',coins(l.credits)+' · '+Object.keys(l.records).length+'/'+calendar.length).replace('</div>', '</div>'+
   select('series','Event island',[...regions.map(r=>r.name),'Classics'],area))
  show('board-sheet',header+
   '<div class="race-grid">'+cards+'</div>'+
   '<div class="extra-hub">'+btn('treasure','Treasure','pin')+btn('clubs','Clubs','flag')+btn('mystery','Lost route','tour')+btn('challenge','Friends','world')+'</div>')
  query('#series').onchange=e=>api.replace('board-'+e.target.value)
  sketch(events)
 }
 function briefing(g,e){
  if(e.id==='hour'&&!hourReady(g))return mystery(g)
  const l=g.log,rec=e.code?l.times.find(t=>t.code===e.code):l.records[e.id]
  const brief=e.code?'Stock GT · Invite '+e.code:regions[e.area].name+' · '+clubs[e.club].name
  const reward=Math.round(e.pay*(e.code||rec ? .48:1))
  const condition=cap(e.weather||'clear')+' · '+clockText(e.hour??14)
  const target=e.limit?'Gold in '+(e.limit*.75).toFixed(1)+' s'+(e.id==='hunter'?' + 2 bullseyes':''):e.id==='ghost'?'Gold · 20 s behind the ghost':e.gold?'Gold · '+e.gold+' m':e.target?e.task:e.id==='courier'?'No timer · max 1 hit':'No timer'
  show('job-sheet',shell(e.name,brief,
    '<div class="job-overview"><canvas class="route-sketch" aria-hidden="true"></canvas><div><small>'+metres(e.track.length)+' · '+condition+'</small>'+
    '<b>'+e.task+'</b><p>'+e.brief+'</p></div></div>'+
    '<div class="payout">'+item(e.limit?'Limit '+e.limit+' s':'Untimed','Earn '+coins(reward)+' + medal bonus')+
    (rec?item(medal[rec.medal]+' best',scoreText(e,rec)+(l.ghost&&l.ghosts[e.id]&&!e.code?' · Ghost on':'')):'<p>'+target+'</p>')+'</div>'+
    actions(btn('start-'+(e.code?'trial-'+e.code:e.id),e.id==='hour'?'Wait for sunset':'Start now','play','primary'),
     e.code?btn('challenge','Challenges','world'):e.id==='hour'?btn('route-8','Drive to dial','pin'):routeButton(e.id))))
  sketch([e])
 }
 function results(g){
  const r=g.run,e=r.event,done=g.outcome==='pass',isHome=r.id==='hour'&&done
  const sailing=r.id==='ferry'&&done&&!e.code
  const headingText=isHome?'Home at last':done?medal[r.medal]+(r.record?' · New best':' medal'):'Try again'
  const previous=r.prev?scoreText(e,r.prev):''
  const facts=item('Your time',formatTime(r.time+r.penalty)+(e.limit?' / '+e.limit+' s':''))+
   item(e.mode,resultMetric(r))+(previous?item('Previous best',previous):'')
  const story=isHome&&r.prev?'“All thirteen lights are on. I’ll leave them burning for your next run.” — Mara':isHome?'“I’d driven that loop for years. Then I saw your lights and for once the road led home.” — Mara. Her van is yours.':
   r.promoted?clubs[e.club].host+' · '+clubs[e.club].master:done&&e.code?'Share code '+e.code+' and your result. Every driver gets the same road, weather and stock GT.':
   done?'':r.reason
  show('result-sheet trip-result',heading(headingText,e.name+(e.code?' · '+e.code:''),false)+
   '<div class="copy">'+facts+(done?item('+'+coins(r.pay),r.bonus?'Includes 250 daily bonus':coins(g.log.credits)+' in garage'):'')+
   (story?'<p>'+story+'</p>':'')+'</div>'+
   actions(btn('restart','Retry','recover',done?'':'primary'),sailing?btn('ferries','Board ferry','tour','primary'):btn('leave','Free drive','play',done?'primary':''))+
   actions(btn(isHome?'card-31':'events',isHome?'Read postcard':'More events',isHome?'photo':'flag'),sailing?btn('leave','Free drive','play'):btn(e.code?'challenge':r.promoted?'tune':'workshop',e.code?'Share code':r.promoted?'Equip reward':'Garage',e.code?'world':'car')))
 }
 function card(g,i){
  const clue=tale.find(t=>t[0]===i),ending=i===31,lead=salvage.find(s=>s.near===i)
  const saved=lead&&discovered(g.log,lead.car)
  const text=(i===14||i===28)&&g.log.aurora?'The lights rose from the lake. The crew captured their colour in Aurora paint. — Alba':
   ending?'You arrived just as the last bell rang. We listened to the gulls and drove home with the windows down. Thanks for the lift. — Mara':
   clue?clue[2]+' — Mara':i===8?'The slot in the dial is exactly the width of a piece of blue glass. Fine tyre tracks run straight into the sea.':
   lead?saved?'The '+fleet[lead.car].name+' is safely back at the garage.':lead.clue:
   destinations[i][3]||descriptions[i]
  show('letter-sheet',shell(fullName(i),'Postcard '+String(i+1).padStart(2,'0')+' / 32',
    '<article class="postcard"><div class="print"></div><p>'+text+'</p></article>'+
    actions(i===14?btn('route-28','White Mile','pin'):i===28?btn('conditions','Time of day','world'):
     lead?btn(saved?'car-'+lead.car:'path-find'+lead.car,saved?'Garage':'Search for car','car'):btn('mystery','Lost route','tour'),ending?btn('start-hour','Drive again','play','primary'):btn('route-'+i,'Set route','pin','primary'))))
  query('.print').append(book.photos[i])
 }
 function mystery(g){
  const ready=hourReady(g),finished=g.log.records.hour
  const intro=finished?'Mara made it home. Her van is in your garage and the sunset road is yours to revisit.':
   ready?'The blue glass fits. At sunset, Mara’s tail lights turn towards the sea. Follow her through thirteen rings and bring her home.':
   'Mara took the evening post across the water. Her van never came back. Three postcards trace her last run.'
  const entries=tale.map(([i,title,_,hint],k)=>{
   const seen=found(g,i)
   return row(seen?'card-'+i:k?'trails':'route-3',(seen?'✦ ':'')+title,seen?fullName(i)+' · Read postcard':hint,seen?'Read':k?'Trails':'Route')
  }).join('')
  const point=g.secret||g.stamps&32
  show('mystery-sheet',shell(lostName,clues(g)+'/3 letters · '+(g.secret?'Dial found':'A driver’s story'),
   '<p class="opening">'+intro+'</p>'+
   '<div class="entries">'+entries+'</div>'+
   (ready?actions(btn('start-hour',finished?'Ride again':'Wait for sunset','play','primary'),btn('route-8','Copper Point','pin')):
   btn(point?'route-8':'route-5',g.secret?'Return to the dial':point?'Find the dial at Copper Point':'Look south of Red Quarry','pin','full')+
   '<p>'+(g.secret?'Read the marks at all three stops to open the sunset road.':'Find the sundial at the end of the gravel road.')+'</p>')))
 }
 function treasure(g){
  const l=g.log,done=views(l.finds)
  show('treasure-sheet',shell('Treasure Hunter',done+'/3 found · '+coins(l.credits),
    '<p class="opening">'+(done===3?'All three cars are safe. Restore them at the garage.':'Find three abandoned cars. Follow a lead to the bend, then tap Inspect car. Each find pays for part of the restoration.')+'</p>'+
    '<div class="entries">'+salvage.map(s=>row(discovered(l,s.car)?'car-'+s.car:'lead-'+s.car,fleet[s.car].name,regions[destinations[s.near][4]].name,
      hasCar(l,s.car)?'Owned':discovered(l,s.car)?'Restore':'Clue')).join('')+'</div>'+
    btn('workshop','Visit Garage','car','full')))
 }
 function lead(g,s){
  const area=destinations[s.near][4]
  show('lead-sheet',shell(fleet[s.car].name,'Treasure Hunter · '+regions[area].name,
   '<p class="opening">'+s.clue+'</p>'+
   item('Find reward','150 cr')+item('Restoration',coins(fleet[s.car].price))+
   actions(btn('path-find'+s.car,'Search route','pin','primary'),btn('sail-'+area,'Ferry to island','tour'))))
 }
 function foundCar(g,i){
  if(!discovered(g.log,i)){
   api.park()
   g.log.finds|=1<<i
   earn(g,150)
   api.save()
  }
  show('lead-sheet',shell('Found '+fleet[i].name,'Treasure Hunter · +150 cr',
    '<p class="opening">'+['','An old ferry ticket fell from the visor.','Someone pencilled a salt lake record on the dash.','Under the mud, Alba found a set of spare keys.'][i]+' The crew will take it back to the garage.</p>'+
    item('Balance',coins(g.log.credits))+actions(btn('car-'+i,hasCar(g.log,i)?'Restored':'Restore car','car','primary'),btn('back','Keep driving','play'))))
 }
 function clubBoard(g,i){
  const l=g.log
  if(i==null){
   show('clubs-sheet',shell('Driving clubs','Earn 1–3 stars per event · Best medal counts',
    '<div class="entries">'+clubs.map((c,k)=>row('club-'+k,c.name,c.host+' · '+clubNames[k],clubRep(l,k)>=repGoal?clubRep(l,k)+' ★ · Unlocked':clubRep(l,k)+' / '+repGoal+' ★')).join('')+'</div>'+
     actions(btn('meets','Car meets','car'),btn('traps','Speed traps','flag'))))
   return
  }
  const c=clubs[i],n=clubRep(l,i),won=n>=repGoal
  show('clubs-sheet',shell(c.name,c.host+' · '+n+' ★ · '+clubNames[i]+(won?' unlocked':' at 6 ★'),
   '<p class="opening">“'+(l.records.hour?c.home:won?c.master:c.blurb)+'”</p>'+
   '<div class="entries slim">'+calendar.filter(e=>e.club===i&&e.id!=='hour').map(e=>row('brief-'+e.id,e.name,regions[e.area].name,medal[l.records[e.id]?.medal]||'Race')).join('')+'</div>'+
   (won?btn('tune','Equip '+clubNames[i],'car','full'):'')))
 }
 function gathering(g,m){
  if(!m){
   show('clubs-sheet',shell('Car meets','Look for pink dots on the radar',
    '<div class="entries slim">'+meets.map((v,i)=>row('meet-'+v.id,v.name,regions[i].name,activeMeet(g,v)?'Live':v.id==='neon'?'Night':'Later')).join('')+'</div>'))
   return
  }
  const c=clubs[m.club],now=activeMeet(g,m),near=Math.hypot(g.x-m.p[0],g.z-m.p[1])<40
  show('lead-sheet',shell(m.name,c.name+' · '+(now?'Happening now':'Next meet'),
   '<p class="opening">'+c.host+' · “'+(g.log.records.hour?c.home:m.id==='white'?'The salt’s dry. Let’s see what she’ll do.':c.blurb)+'”</p>'+item('Invitation',eventById(m.job).name)+
   actions(btn('brief-'+m.job,'Accept invite','flag','primary'),near&&now?btn('club-'+m.club,'Club','car'):btn('path-'+m.id,'Set route','pin'))+
   (!now?'<p>'+(m.id==='neon'?'Set Night in World to meet the crew at the pier.':'The crew is out cruising. They’ll be back in under a minute.')+'</p>':'')))
 }
 function workshop(g,i){
  const l=g.log,car=fleet[i],have=hasCar(l,i),ready=i===4||discovered(l,i)
  const next=n=>'car-'+(i+fleet.length+n)%fleet.length
  const selected=l.car===i
  const action=selected?btn('tune','Customise','settings','primary'):have?btn('equip-'+i,'Drive this car','play','primary'):
   i===5?btn('mystery','Lost route','tour'):!ready?btn('lead-'+i,'Find this car','pin','primary'):
   btn('buy-'+i,(i===4?'Buy ':'Restore ')+coins(car.price),'car','primary').replace('<button','<button '+(l.credits<car.price?'disabled':''))
  const available=have?selected?'Driving':'Owned':i===5?'Story reward':ready?coins(car.price):'Barn find'
  show('shop-sheet',shell(car.name,'Ocean garage · '+coins(l.credits)+' · '+views(l.rides)+'/6 cars',
   '<div class="showroom"><canvas width="720" height="328" aria-label="'+car.name+' by the sea"></canvas>'+
    '<button type="button" data-action="'+next(-1)+'" aria-label="Previous car">'+icon('next')+'</button>'+
    '<button type="button" data-action="'+next(1)+'" aria-label="Next car">'+icon('next')+'</button>'+
    '<span>'+(i+1)+' / 6</span></div>'+
    '<div class="car-facts">'+item(car.class,available)+'<p>'+car.note+'</p></div>'+
    actions(action,btn('treasure','Treasure','pin'))+
    actions(btn('homes','Garages','world'),btn('garage','Paint'))))
  api.previewCar(query('canvas'),i)
 }
 function tune(g){
  const l=g.log,car=fleet[l.car],m=l.mods[l.car]
  show('shop-sheet tune-sheet',shell(car.name,'Customise · Changes saved automatically',
   '<div class="showroom"><canvas width="720" height="328" aria-label="Car preview"></canvas></div>'+
   '<div class="tuning">'+tunes.map((key,i)=>{
    const club=requires[i],unlocked=i===3||clubRep(l,club)>=repGoal
    return '<label>'+['Stripes','Wheels','Body kit','Suspension'][i]+select(key,key,trims[i].map((v,j)=>j===3&&!unlocked?v+' · 6 ★':v),m[key])+'</label>'
   }).join('')+'</div>'+actions(btn('garage','Paint','car'),btn('clubs','Club parts','flag'))))
  for(const [i,key] of tunes.entries()){
    const control=query('#'+key)
    if(i<3&&clubRep(l,requires[i])<repGoal)control.options[3].disabled=true
    control.onchange=()=>{
     if(control.selectedOptions[0].disabled)return
     m[key]=+control.value
     api.save()
     api.previewCar(query('canvas'),l.car)
    }
  }
  api.previewCar(query('canvas'),l.car)
 }
 function homes(g){
  const l=g.log
  show('clubs-sheet',shell('Island garages',coins(l.credits)+' · Buy a garage to travel instantly',
   '<div class="entries slim">'+garageSites.map(({name,region:i})=>{
     const owned=!!(l.garages&1<<i)
     return row((owned?'travel-':'house-')+i,name,regions[i].name,owned?'Travel':coins(garagePrice))
   }).join('')+'</div>'))
 }
 function estate(g,i){
  const site=garageSites[i],owned=!!(g.log.garages&1<<i)
  show('lead-sheet',shell(site.name,regions[i].name+' · '+coins(g.log.credits),
   '<p class="opening">Park here and travel back from any island. Your complete collection is available at every garage.</p>'+
   actions(owned?btn('travel-'+i,'Travel','car','primary'):btn('own-'+i,'Buy '+coins(garagePrice),'car','primary').replace('<button','<button '+(g.log.credits<garagePrice?'disabled':'')),
    btn('path-garage'+i,'Set route','pin'))))
 }
 function conditions(g){
  const l=g.log,fixed=g.race||g.rally||g.run
  show('conditions-sheet',shell('World',clockText(l.hour)+' · '+(fixed?'Applies on your next free drive':'Free drive & Grand Tour'),
    '<div class="weather">'+select('sky-hour','Time of day',['Time of day',...hours],0)+select('forecast','Weather',forecasts.map(cap),forecasts.indexOf(l.weather))+'</div>'+
    '<div class="switches">'+flags.map((f,i)=>tag('toggle-'+f,flagsText[i]+' · '+(l[f]?'On':'Off'),l[f])).join('')+'</div>'+
    '<p>Assist helps steer and lifts off the gas before bends on a route. Sun Run, Cable Chase and friend runs use manual controls.</p>'))
  query('#sky-hour').onchange=e=>{
   if(+e.target.value)api.change('hour',hourValues[+e.target.value-1])
  }
  query('#forecast').onchange=e=>api.change('weather',forecasts[+e.target.value])
 }
 function challengeBoard(g){
  const l=g.log,day=dailyKey()
  const todays=challenge(day.code),won=day.key===l.daily
  const last=l.times[0],code=last?.code||day.code
  show('challenge-sheet',shell('Drive together','Same road · Same weather · Stock GT',
    '<div class="entries challenges">'+row('invite-'+day.code,'Today · '+todays.name,'Daily '+day.code,won?'Done':'+250 cr')+
    (last?row('invite-'+last.code,'Last run · '+last.code,challenge(last.code).name,scoreText(challenge(last.code),last)):'')+'</div>'+
    '<p>Send a friend four digits. Type the same number here to drive the same challenge and compare results.</p>'+
    '<div class="challenge-entry"><input type="text" id="code" maxlength="4" pattern="[0-9]{4}" inputmode="numeric" aria-label="Four-digit challenge code" value="'+code+'">'+
    btn('random','New code')+btn('enter','Preview','play','primary')+'</div><p id="feedback" role="status"></p>'+
    btn('convoy','Live cruise','world','full')))
  const field=query('#code')
  field.oninput=()=>{field.value=field.value.replace(/[^0-9]/g,'');query('#feedback').textContent=''}
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();api.act('enter')}}
 }
 function traps(g){
  show('clubs-sheet',shell('Speed traps',views(g.log.stunts)+'/6 · +60 cr for each first pass',
   '<div class="entries slim">'+speedTraps.map(([,,speed,title],i)=>row('path-trap'+i,title,speed+' km/h',g.log.stunts&1<<i?'Passed':'Route')).join('')+'</div>'))
 }
 const pages=['events','board','area','islands','ferries','brief','treasure','lead','workshop','car','tune','homes','house','find','mystery','card','clubs','club','meet','meets','traps','conditions','challenge','invite','convoy']
 function present(name,g){
  const [key,arg]=name.split('-'),i=+arg,here=regionAt(g.x,g.z)
  switch(key){
   case 'area':return panel.roadbook(g,i)
   case 'islands':case 'ferries':return world(g,arg?i:here,key==='ferries')
   case 'events':case 'board':return board(g,arg?i:here)
   case 'brief':return briefing(g,eventById(arg))
   case 'invite':return briefing(g,challenge(arg))
   case 'treasure':return treasure(g)
   case 'lead':return lead(g,salvage.find(s=>s.car===i))
   case 'find':return foundCar(g,i)
   case 'workshop':case 'car':return workshop(g,arg?i:g.log.car)
   case 'homes':return homes(g)
   case 'house':return estate(g,i)
   case 'tune':return tune(g)
   case 'mystery':return mystery(g)
   case 'card':return card(g,i)
   case 'conditions':return conditions(g)
   case 'club':case 'clubs':return clubBoard(g,arg?i:null)
   case 'meet':case 'meets':return gathering(g,meets.find(m=>m.id===arg))
   case 'traps':return traps(g)
   case 'challenge':return challengeBoard(g)
   case 'convoy':return api.convoy()
  }
 }
 function handle(id,g){
  const [key,arg]=id.split('-'),i=+arg,l=g.log
  if(pages.includes(key)){
   if(key==='find'){
    const s=salvage.find(d=>d.car===i)
    if(!s||Math.hypot(g.x-s.p[0],g.z-s.p[1])>27||discovered(l,i))return true
   }
   if(key==='card'&&!book.photos[i])return true
   api.menu(id);return true
  }
  switch(key){
   case 'path':api.route(arg);break
   case 'sail':api.travel(i,true);break
   case 'travel':if(l.garages&1<<i)api.travel(i,false);break
   case 'start':
    if(arg!=='hour'||hourReady(g))api.begin(id.slice(6))
    break
   case 'toggle':
    if(flags.includes(arg))api.change(arg,!l[arg])
    break
   case 'buy':case 'own':
    if(purchase(l,key==='own'?'garage':'car',i)){
     if(key==='buy')api.park()
     api.save()
     api.replace((key==='own'?'house-':'car-')+i)
    }
    break
   case 'equip':
    if(hasCar(l,i)){l.car=i;api.park();api.save();api.replace('car-'+i)}
    break
   case 'random':
    query('#code').value=String(Math.floor(Math.random()*10000)).padStart(4,'0')
    query('#feedback').textContent=challenge(query('#code').value).name
    break
   case 'enter':{
    const code=query('#code').value
    if(!challenge(code))query('#feedback').textContent='Enter four digits.'
    else api.menu('invite-'+code)
    break
   }
   default:return false
  }
  return true
 }
 return {present,handle,results}
}
