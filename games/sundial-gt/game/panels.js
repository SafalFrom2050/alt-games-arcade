import {directions,destinations as places,metres,formatTime,views,cableRoad,trailRoads,found,visible} from './roads.js'
import {regions,regionAt} from './archipelago.js'
import {fleet,tale,clues,salvage} from './voyage.js'
import {trails} from './trails.js'
import {CABLE_TIME,awards,pointsMax,maxScore,medal,silverTime,goldTime,canPaint} from './events.js'
import {atlas,trailCard} from './atlas.js'
import {showGameResults} from './skyloop-results.js'

export const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const button=(action,label,ico='',style='')=>'<button type="button" data-action="'+action+'" class="'+style+'">'+(ico?icon(ico):'')+label+'</button>'
const close='<button type="button" data-action="back" aria-label="Close" class="close">'+icon('close')+'</button>'
const heading=(title,kicker='',canClose=true)=>'<header><div>'+(kicker?'<small>'+kicker+'</small>':'')+'<h2 id="panel-title">'+title+'</h2></div>'+(canClose?close:'')+'</header>'
const withPoints=header=>header.replace(close,button('scoring','Points','help','point-link')+close)
const item=(label,value)=>'<div class="line"><strong>'+label+'</strong><span>'+value+'</span></div>'
const events=[
  ['sun','Sun Run','flag'],['cable','Cable Chase','cable'],['tour','Grand Tour','tour']
]
const descriptions=[
 'Watch the lighthouse beam above the orchards.',
 'Two windmills mark the switch to gravel.',
 'The cable car climbs from here to Sky Chapel.',
 'Follow the bells to the highest hill town.',
 'The western port sits below the aqueduct.',
 'The gravel road south of the quarry leads to a hidden viewpoint.',
 'Look for the palms on the south coast.',
 'The aqueduct marks the start of Sun Run.',
 'Drive under the sundial and follow the sea back to the coast road.',
 ...trails.map(t=>t.note)
]
const paintOptions=[
 ['orange','Corsa','Available'],['azure','Azure','Find 8 views'],['sunset','Sunset','Find the hidden lookout'],['verde','Verde','Beat the cable car'],
 ['lagoon','Lagoon','Find both trail secrets'],['aurora','Aurora','White Mile at night']
]
export {canPaint,button,heading,item,descriptions}

export function panels(sheet,book,act,saveStatus) {
  let map=null
  const selection={goal:2,route:null}
  function dispose(){map?.dispose();map=null}
  function dismiss(){dispose();if(sheet.open)sheet.close()}
  function show(kind,content) {
    dispose()
    sheet.className=kind
    sheet.innerHTML=content
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
    const focus=sheet.querySelector('.primary')||sheet.querySelector('button')
    focus?.focus({preventScroll:true})
  }
  sheet.addEventListener('cancel',e=>{e.preventDefault();act('back')})

  function roadbook(g,area=regionAt(g.x,g.z)) {
    selection.area=area
    const ids=places.map((_,i)=>i).filter(i=>visible(g,i)&&(places[i][4]||0)===area)
    const options=ids.map(i=>'<option value="'+i+'">'+(found(g,i)?'✓ ':'')+(i===8&&!g.secret?'Hidden viewpoint':places[i][2])+'</option>').join('')
    const dirt='<button data-action="trails" aria-label="Trails">'+icon('trails')+'<span>Trails</span></button>'
    const album='<button data-action="album" aria-label="Postcards">'+icon('photo')+'<span>Postcards</span></button>'
    const islands='<button data-action="islands" aria-label="All five islands">'+icon('world')+'<span>Islands</span></button>'
    const header=heading(regions[area].name,'Island map · '+(area?ids.filter(i=>found(g,i)).length+'/5':views(g.stamps)+'/8')+' views')
    show('atlas-sheet',header.replace(close,islands+dirt+album+close)+
      '<div class="atlas-grid"><div class="map-wrap"><canvas id="island"></canvas></div><div class="trip">'+
      '<select aria-label="Destination" id="destination">'+options+'</select>'+
      '<div class="view-info"><div id="postcard"></div><p id="notes"></p></div>'+
      '<div class="nav-buttons">'+button('navigate','Set route','pin','primary')+
      (g.activity==='free'&&g.nav?'<button data-action="clear-route" aria-label="Clear route">'+icon('close')+'</button>':'')+'</div>'+
      '<small class="event-title">Optional drives</small><div class="event-list">'+
      button('board-'+area,'Events','flag','event-board')+
      events.map(([id,title,mark])=>button(id,title+'<b>'+({sun:'PTS',cable:CABLE_TIME+' s',tour:'3.58 km'})[id]+'</b>',mark)).join('')+'</div></div></div>')
    const list=sheet.querySelector('select'), postcard=sheet.querySelector('#postcard')
    function select(i) {
      list.value=String(i)
      selection.goal=i
      selection.route=directions([g.x,g.z],places[i])
      sheet.querySelector('#notes').textContent=i===8&&!g.secret?'Follow the dirt track beyond Red Quarry.':
       (i===14||i===28)&&g.log.aurora?'The signal has faded. Aurora paint is in your garage.':descriptions[i]||places[i][3]
      postcard.replaceChildren()
      if(book.photos[i])postcard.append(book.photos[i])
      postcard.hidden=!book.photos[i]
      const distance=selection.route?.length||0
      const label=g.activity!=='free'?'Leave & route':distance<22?'Drive here':'Route · '+metres(distance)
      sheet.querySelector('[data-action="navigate"]').innerHTML=icon('pin')+label
      map?.draw()
    }
    list.addEventListener('change',()=>select(+list.value))
    const goal=ids.includes(g.nav?.goal)?g.nav.goal:(area?ids:[2,3,4,5,6,1,0]).find(i=>!found(g,i))
    select(goal??(ids.includes(g.lastStamp)?g.lastStamp:ids[0]))
    map=atlas(sheet.querySelector('#island'),g,book,selection,select)
  }

  function trailsMenu(g){
    const top=g.jumpBest?' · Best jump '+g.jumpBest.toFixed(1)+' m':''
    const cards=trails.map((t,i)=>{
      const road=trailRoads[i],seen=found(g,9+i)
      const count=t.jumps.length
      return '<article><canvas aria-label="'+t.name+' route"></canvas><div class="trail-copy">'+
        '<h3>'+t.name+'</h3><small>'+metres(road.length)+' · '+count+(count===1?' jump':' jumps')+'</small>'+
        '<p>'+(seen?'<strong>✓ '+t.hideaway[2]+'</strong> · In Postcards':t.clue)+'</p></div>'+
        '<div class="actions">'+button('ride-'+i,'Ride now','play','primary')+
        button('guide-'+i,'Route to start','pin')+'</div></article>'
    }).join('')
    const finds=views(g.hollows)
    show('trails-sheet',heading('Off-road trails',finds+'/2 secrets'+top)+
      '<div class="trail-grid">'+cards+'</div><p class="trail-foot">Hold Gas for air. '+(finds===2?'Lagoon paint unlocked.':'Find both secrets to unlock Lagoon paint.')+'</p>')
    const charts=[...sheet.querySelectorAll('canvas')]
    const draw=()=>charts.forEach((el,i)=>trailCard(el,i,g))
    const observer=new ResizeObserver(draw)
    for(const el of charts)observer.observe(el)
    map={dispose:()=>observer.disconnect()}
    draw()
  }

  function album(g) {
    const ids=places.map((_,i)=>i).filter(i=>book.photos[i])
    if(book.photos[31])ids.push(31)
    if(g.lastStamp>=0&&ids.includes(g.lastStamp)){
      ids.splice(ids.indexOf(g.lastStamp),1)
      ids.unshift(g.lastStamp)
    }
    const count=ids.length+'/32 cards · '+clues(g)+'/3 clues'
    const cards=ids.map(i=>'<figure data-photo="'+i+'"><button type="button" data-action="card-'+i+'" aria-labelledby="caption-'+i+'"></button><figcaption id="caption-'+i+'">'+
      (i===31?'Home at last':places[i][2])+(tale.some(t=>t[0]===i)?'  ✦':salvage.some(s=>s.near===i)?' · Car lead':'')+'</figcaption></figure>').join('')
    show('album-sheet',heading('Postcards',count+' · '+saveStatus())+
      '<div class="letter-link">'+button('mystery','Mara’s lost route','tour')+'<p>Turn a card over to read it. Look for ✦.</p></div>'+
      (cards?'<div class="album">'+cards+'</div>':'<p>Start driving to collect your first postcard.</p>'))
    for(const i of ids)sheet.querySelector('[data-photo="'+i+'"]').prepend(book.photos[i])
  }

  function scoring(){
    const row=(label,cells)=>'<tr><th scope="row">'+label+'</th>'+cells.map(n=>'<td>'+(n??'—')+'</td>').join('')+'</tr>'
    const labels=['Pass or light','Centre','Pace','Slide','Stop','Clean']
    const rows=labels.map((label,i)=>row(label,awards.map(a=>i?a[label]:a.Gate??a.Beacon))).join('')
    show('points-sheet',heading('How to score','Sun Run · '+maxScore.toLocaleString('en-US')+' available')+
      '<table><thead><tr><th scope="col">Points</th><th scope="col">Palm</th><th scope="col">Mill</th><th scope="col">Beacon</th></tr></thead>'+
      '<tbody>'+rows+'</tbody><tfoot>'+row('Maximum',pointsMax)+'</tfoot></table>'+
      '<p>Cross each arch within 0.6 m of centre at 83+ km/h. At the mill, slide 11° at 44+ km/h in the last 42 m. Stop dead in the beacon centre and tap Light.</p>'+
      '<p>A hit or recovery costs the clean bonus for that sector.</p>')
  }

  function brief(id,g) {
    const [,title]=events.find(e=>e[0]===id)
    const start=id==='cable'?2:7
    const best=id==='cable'?book.cableBest&&formatTime(book.cableBest):id==='sun'?book.sunBest&&book.sunBest+' pts':''
    const subtitle=id==='cable'?'Old Market → Sky Chapel':id==='sun'?'Sun Terrace → Faro del Sole':'Sun Terrace · Island circuit'
    const copy={
      sun:item('Palm Sprint','Centre the gold arch at 83 km/h')+item('Mill Slide','Steer right and tap Slide at the stripes for 11°')+item('The Beacon','Stop in the centre and light it')+
       '<p>Each clean sector adds 200 pts. A hit or recovery costs that bonus. Up to '+maxScore.toLocaleString('en-US')+' pts.</p>',
      cable:item('317 m uphill','Beat the red cable car in '+CABLE_TIME+' s')+item('4 gates','Follow the mint arrows')+item('Get ready','Hold Gas through the countdown')+
       '<p>Win to unlock Verde paint. Silver in '+silverTime+' s, gold in '+goldTime+' s.</p>',
      tour:item('3.58 km','8 stops · no timer')+item('Scenic drive','Follow the mint arrows')+item('Return home','Finish at Sun Terrace')+
       '<p>Collect all eight views to unlock Azure paint. Each new view adds a postcard to the map.</p>'
    }
    const header=heading(title,subtitle)
    show('event-sheet',(id==='sun'?withPoints(header):header)+'<div class="copy">'+copy[id]+'</div>'+
      (best?'<div class="best">Personal best · '+best+'</div>':id==='tour'&&book.tourComplete?'<div class="best">Grand Tour completed</div>':'')+
      '<div class="actions">'+button('play-'+id,'Start '+title,'play','primary')+
      (Math.hypot(g.x-places[start][0],g.z-places[start][1])>40?button('route-'+start,'Route to start','pin'):'')+'</div>')
  }

  function paused(g,tilt) {
    const extra=g.activity==='free'||g.activity==='duel'?button('map','Island map','map'):button('leave','Free drive','map')
    const retry=g.activity==='duel'?button('leave','End duel','recover'):button('restart','Restart','recover')
    const activity=g.run?g.run.event.name:g.rally?'Sun Run':g.race?'Cable Chase':g.nav?.tour?'Grand Tour':trails[g.nav?.offroad]?.name||'Free drive'
    const pad='<button type="button" data-action="controller" aria-label="Controller settings and test" class="pad-icon">'+icon('pad')+'</button>'
    const header=heading('Paused',activity+' · '+saveStatus()).replace(close,pad+close)
    show('pause-sheet',(g.rally?withPoints(header):header)+
      '<div class="menu-grid">'+button('back','Resume','play','primary')+retry+extra+
      button('events','Events','flag')+button('workshop','Garage','car')+button('garage','Paint')+
      button('conditions','World','world')+button('mystery','Lost route','tour')+button('help','How to drive','help')+button('settings','Settings','settings')+
      button('toggle-tilt',tilt==='on'?'Tilt on':tilt==='waiting'?'Calibrating':'Tilt off','tilt')+button('home','Title screen')+'</div>')
  }

  function garage(g) {
    show('garage-sheet',heading('Paint',fleet[g.log.car].name)+
      '<div class="paint-list">'+paintOptions.map(([id,title,hint])=>{
        const ok=canPaint(g,book,id)
        return '<button data-action="paint-'+id+'" aria-pressed="'+(g.paint===id)+'" '+(ok?'':'disabled')+'><i class="sample '+id+'"></i>'+title+'<span>'+(ok?(g.paint===id?'Selected':'Equip'):hint)+'</span></button>'
      }).join('')+'</div><p>'+saveStatus()+' · Paint, records and postcards</p>')
  }

  function help() {
    show('help-sheet',heading('How to drive','Sundial GT')+'<div class="copy">'+
      item('Steer','Drag sideways or hold an arrow.')+item('One thumb','Steer on Gas, or drag up and sideways on the road.')+
      item('Brake','Hold to stop, then keep holding to reverse.')+item('Slide','Turn, tap Slide and ease back.')+
      item('Explore','Tap the map for places and events.')+
      '<p>WASD or arrows · Space to slide · R to recover · M for map · P to pause · T for tilt · Enter to interact</p></div>'+
      '<div class="actions">'+button('scoring','Points','flag')+button('controller','Controller','pad')+button('back','Got it','','primary full')+'</div>')
  }

  function finished(g) {
    const won=g.outcome==='won', tour=g.outcome==='tour', race=g.race
    const record=won&&race.record,first=won&&race.first
    let title=tour?'Grand Tour complete':won?'You beat the cable car':'Cable car wins'
    const sub=tour?'Grand Tour · 8 stops':won?'Cable Chase · '+medal(race.time)+(record?' · New best':''):'Cable Chase'
    let content
    if(tour) {
      content=item('Eight views','Azure unlocked')+item('Your journey',metres(g.odometer))+item('Time',formatTime(g.t))+'<p>Take Crown Bridge north for the Caldera, or look for teal flags on the trails.</p>'
    } else {
      const remaining=Math.ceil(Math.max(0,cableRoad.length-Math.min(g.nav.s,cableRoad.length)))
      const target=race.time>silverTime?'Silver in '+silverTime+' s.':race.time>goldTime?'Gold in '+goldTime+' s.':'Gold medal.'
      content=item('Gates',race.next+' / 4')+item('Your time',formatTime(race.time))+
        (won?item('Winning margin',formatTime(CABLE_TIME-race.time)):item('Course left',remaining+' m'))+
        '<p>'+(first?'Verde unlocked. '+target:won?'Personal best · '+formatTime(book.cableBest)+' · '+target:
        race.missed?'Take each gate in order. Recover to return to the last gate.':'Ease off before the bend. Accelerate as you straighten up.')+'</p>'
    }
    show('result-sheet',heading(title,sub,false)+'<div class="copy">'+content+'</div><div class="actions">'+
      button('restart',tour?'Tour again':'Race again','recover','primary')+button('leave','Free drive','play')+'</div>')
  }

  function sunResult(g) {
    // Keep the exact shared results helper for the portal's optional board.
    // The additional receipt does not change or submit its integer score.
    const closeResult=showGameResults({
      title:'Beacon lit',score:g.score+' pts',leaderboard:{metric:'points',value:g.score,step:1},
      replayLabel:'Replay',onReplay:()=>act('restart')
    })
    const panel=document.querySelector('dialog.skyloop-results')
    if(!panel)return
    const receipt=document.createElement('section')
    receipt.className='receipt'
    receipt.innerHTML='<small>Sun Run · '+g.shots.filter(s=>s.clean).length+'/3 clean</small>'+
      g.shots.map((s,i)=>'<div><strong>'+s.name+' <b>'+s.points+' / '+pointsMax[i]+'</b></strong>'+
      '<span>'+s.components.map(([name,v])=>name+' '+v).join(' · ')+'</span></div>').join('')+button('leave','Free drive')
    const exit=receipt.querySelector('button')
    exit.addEventListener('click',e=>{e.stopPropagation();closeResult();act('leave')})
    const picture=panel.querySelector('.skyloop-picture')
    if(picture)picture.replaceWith(receipt)
    else panel.append(receipt)
    panel.classList.add('sun-result')
  }
  return {show,dismiss,observe:view=>{map=view},roadbook,trailsMenu,album,brief,paused,garage,help,scoring,finished,sunResult,get goal(){return selection.goal}}
}
