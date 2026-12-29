import {cities,skins,stages,powers,sizes} from './world.js'
import {unlocked,countBits} from './progress.js'
import {allCities} from './world.js'
import {poster,face,drawMap} from './atlas.js'
import {shielded,instruction} from './missions.js'
import {courses,raceState} from './missions.js'
import {showGameResults} from './skyloop-results.js'
import {menuTouches} from './controls.js'

// The portal reports whether it can keep this game's save in the browser.
function savesOnDevice(){
  if(globalThis.__skyloopPreviewSession?.version===1)return false
  try{return localStorage instanceof Storage||localStorage.browserProgress===true}catch{return false}
}
export const by=id=>document.getElementById(id)
const paths={
  fire:'M12 2c1 7-6 7-4 12-2-1-3-2-3-3-5 11 12 15 14 5 2-7-5-8-7-14ZM12 21c-3-3 2-6 2-6s4 4-2 6',
  wind:'M2 7h12a3 3 0 1 0-3-3M5 12h14a3 3 0 1 0-3-3M8 17h6a3 3 0 1 1-3 3',
  zap:'M13 2 4 14h7l-1 8 10-12h-8z',eye:'M2 12Q12-2 22 12Q12 26 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  gear:'M8 6l1-3 5-1 2 4 4 1 2 4-3 3v4l-4 3-4-2-4 1-4-3 1-4-2-4 3-3ZM8.5 11.8a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',back:'M5 5l14 14M5 19 19 5',
  play:'M6 3l14 9-14 9Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  cube:'M2 7l10-5 10 5v10l-10 5-10-5ZM2 7l10 5 10-5M12 12v10',
  clock:'M4 14a8 8 0 1 0 16 0 8 8 0 0 0-16 0M12 13l3-3M9 2h6M19 6l2-2',
  help:'M7 8a5 5 0 1 1 7 4.6c-2 .7-2 2-2 2M12 19v1',
  book:'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zm9 2v14M6 9h2M6 13h2M16 9h2',
  foot:'M6 18Q1 16 7 12Q12 6 17 12Q23 17 17 18L12 17ZM3 10 4 6 7 8ZM10 7l2-5 2 5ZM17 8l3-3 1 5ZM4 22l5-2M15 20l5 2',
  fling:'M3 16l6-2 5 1h6l-6 5H9l-3 2M5 5l6-2 2 6-6 2zM17 4l5 2-2 5M16 12l5-6',
  dash:'M2 8h8M3 12h6M1 16h8M12 5l9 7-9 7',
  crown:'M3 6l5 5 4-7 4 7 5-5-2 13H5ZM6 15h12',
  heart:'M12 21 3 12C-3 2 10 1 12 7 14 1 27 2 21 12Z',
  star:'M12 2l3 7 7 .5-5.5 5 1.8 7L12 18l-6.4 3.5 1.8-7L2 9.5 9 9z',
  home:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',reset:'M4 10a8 8 0 1 1 1 7M3 4v7h7',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16'
  ,flag:'M4 21V4q3-3 8 0t8 0v10q-4 3-8 0T4 14'
}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="'+paths[k]+'"'+(['play','pause','heart','foot','star'].includes(k)?' fill="currentColor"':'')+'/></svg>'
export const powerIcon=['fire','wind','zap']
export const btn=(id,text,ico='',cls='',attrs='')=>'<button data-act="'+id+'" class="'+cls+'" '+attrs+'>'+(ico?icon(ico):'')+text+'</button>'
const pair=(a,b)=>'<div class="split">'+a+b+'</div>'
const row=(id,title,copy,ico,attrs='')=>btn(id,'<span>'+title+'<small>'+copy+'</small></span>',ico,'row',attrs)
const mark=(b)=>'aria-pressed="'+!!b+'"'
const lock=b=>b?'disabled':''
export function initIcons(){
  for(const el of document.querySelectorAll('[data-ico]'))el.innerHTML=icon(el.dataset.ico)
}
export function cityLabel(book){
  const i=book.city
  by('city').innerHTML=icon(book.wins&1<<i?'crown':'map')+cities[i].name+' <small>Modes '+icon('right')+'</small>'
  by('city').setAttribute('aria-label',cities[i].name+', city '+(i+1)+' of '+cities.length+'. Choose a city or mode')
  by('circuit').hidden=!book.wins
  by('home').classList.toggle('champion',!!book.wins)
}
export function panels(book,act,ui){
  const panel=by('panel')
  menuTouches(panel)
  let receipt
  function dismiss(){
    panel.close();ui.dismiss();receipt?.();receipt=undefined
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();act('back')})
  function show(title,kicker,content,close=true){
    panel.innerHTML='<header><div><small>'+kicker+'</small><h2 id="heading">'+title+'</h2></div>'+
      (close?btn('back','','back','round','aria-label="Back"'):'')+'</header><div class="content">'+content+'</div>'
    if(!panel.open)panel.showModal()
    panel.scrollTop=0
  }
  function open(name,g,session){
    session=session||!savesOnDevice()
    panel.dataset.page=name
    const i=g.city,c=cities[i],p=g.p,free=g.mode==='free',rush=g.mode==='rush',hunt=g.mode==='hunt'
    if(name==='settings'){panel.close();ui.showSettings();return}
    if(name==='help')show('How to play','A monster called Mochi',
      '<p>Drag anywhere to steer. Walk through snacks to gulp them down. Fill the mint bar to grow.</p>'+
      '<p><b>Stomp</b> to leap over attacks and crack buildings. Hold to repeat or drag directly on Stomp to steer one-handed. Towers can topple into neighbours.</p>'+
      '<p><b>Throw</b> grabs nearby wheels or drums. Tap for auto aim or drag the button toward a target and release. Without ammo, <b>Dash</b> dodges damage.</p>'+
      '<p>At 4.8 m, choose a mutation. At 21 m, break the landmark to wake the guardian. In the six later cities, follow the mint arrow to disable the shield first. Wild rivals restore a heart.</p>'+
      '<p>Swim across rivers or take a bridge for speed. A 10.5 m stomp can crack a bridge. A 21 m stomp can drop it. Open <b>Map</b> to track a star or set a waypoint. Keep growing to reach 76 m.</p>'+
      '<p>Open <b>Modes</b> for Gate Race and Star Hunt. Beat a guardian in Rampage to unlock Volt and the nine-city Guardian Run.</p>'+
      '<p><b>Keys</b> · WASD or arrows to move, Space to stomp, X to throw, E for power, M for map and P to pause.</p>'+btn('back','Got it','play','primary'))
    if(name==='circuit'){
      const best=book.relayTime?'Best '+(book.relayTime/1000).toFixed(2)+' s':'Best '+book.rounds+' / 9'
      show('Guardian Run','9 battles · '+best,
        '<div class="relay">'+cities.map((a,j)=>'<i class="'+(j<book.rounds?'earned':'')+'">'+(j<book.rounds?icon('crown'):j+1)+'</i>').join('')+'</div>'+
        '<p>Beat nine guardians on one life. Keep your hearts and choose a perk after each win.</p>'+
        '<p>Jump or dash through a hit to charge a counter-stomp. Win three fights for a cape.</p>'+
        '<b>Pick one power for the run</b>'+
        powers.map(([s],j)=>row('duel'+j,s,['Aim a fan of fire.','Spin at close range.','Strike with chain lightning.'][j],powerIcon[j])).join(''))
    }
    if(name==='atlas'){
      const cards=cities.map((a,j)=>btn('city'+j,poster(j,book),'','card',mark(i===j)+' aria-label="'+a.name+' · '+countBits(book.finds[j])+' stars"')).join('')
      show('City guide','Rampage  /  '+countBits(book.wins)+' of '+cities.length+' won',
        '<div class="postcards">'+cards+'</div><section class="trip"><div class="ticketHead"><strong>'+c.name+'</strong><em>'+c.tag+'</em></div>'+
        '<div class="spec">'+c.mark+' · '+c.boss+' · '+c.time+' s</div>'+
        '<p>'+(c.brief||'Grow to 21 m, topple the landmark and beat its guardian.')+'</p>'+
        '<div class="stats"><span>★ '+countBits(book.finds[i])+' of 3</span><span>'+(book.times[i]?'Best '+(book.times[i]/1000).toFixed(1)+' s':'City '+(i+1)+' of '+cities.length)+'</span></div>'+
        pair(btn('tour','Rampage','play','primary'),btn('raceBrief','Gate Race','flag','mint'))+
        pair(btn('huntBrief','Star Hunt','star'),btn('free','Sandbox','cube'))+'</section>')
    }
    if(name==='raceBrief'){
      const course=raceState(i)
      show('Gate Race',c.name+' · '+courses[i].length+'&nbsp;gates · '+Math.round(course.total)+'&nbsp;m',
        '<canvas id="map" width="648" height="648" aria-label="Race course"></canvas><section class="trip">'+
        '<p>Beat Pip through the numbered gates in order. Drag to run and tap <b>Boost</b> to smash through a block.</p>'+
        '<p>Wreckage recharges your mint bar. Each gate gives a burst of speed. Win a race to unlock goggles.</p>'+
        '<div class="stats">Best time <span>'+(book.race[i]?(book.race[i]/1000).toFixed(2)+' s':'—')+'</span></div>'+
        btn('race','Race Pip','flag','primary')+'</section>')
      drawMap(by('map'),{...g,nodes:[],stars:[],race:course})
    }
    if(name==='huntBrief')show('Star Hunt',c.name+'   /   '+c.challenge+' seconds',
      '<p>Run through all three gold circles. Each one makes you bigger and faster. Only a direct pickup counts.</p>'+
      '<p>Dash along the avenues. Break through blocks with Stomp and Blaze. Pick a route on the map. No enemies here!</p>'+
      '<footer class="reward">'+face(i+1)+'<b>'+skins[i+1][0]+'<small>Find all three stars</small></b><strong>'+(book.hunt[i]?(book.hunt[i]/1000).toFixed(2)+' s':'★ '+countBits(book.finds[i])+'/3')+'</strong></footer>'+
      btn('hunt','Hunt in '+c.name,'star','primary'))
    if(name==='book'){
      const selection=skins[book.skin][0]
      const swatches=skins.map(([label],j)=>{
        const owned=unlocked(book,j)
        return btn(owned?'skin'+j:'look'+(j-1),face(j)+(owned?'':'<span>★</span>'),'','tiny'+(owned?'':' locked'),mark(j===book.skin)+' aria-label="'+label+(owned?'':' · Discover in '+cities[j-1].name)+'"')
      }).join('')
      show('Mochi’s closet',session?'Session only':'Collection  /  '+book.finds.reduce((a,v)=>a+countBits(v),0)+' of '+3*cities.length+' stars',
        '<div class="swatches">'+swatches+'</div>'+
        '<footer class="closetStats"><b>Wearing '+selection+'</b><span>'+skins.filter((_,j)=>unlocked(book,j)).length+' / '+skins.length+'</span></footer>'+
        (book.race.some(Boolean)?btn('visor','Racing goggles · '+(book.visor?'On':'Off'),'eye','',mark(book.visor)):'')+
        (book.rounds>=3?btn('cape',capeLabel(book.rounds)+' cape · '+(book.cape?'On':'Off'),'crown','',mark(book.cape)):'')+
        '<footer class="places">'+btn('look'+((i+cities.length-1)%cities.length),'','left','','aria-label="Previous set"')+'<b>'+c.name+'<small>'+skins[i+1][0]+(unlocked(book,i+1)?' unlocked':' · '+countBits(book.finds[i])+'/3')+'</small></b>'+btn('look'+((i+1)%cities.length),'','right','','aria-label="Next set"')+'</footer>'+
        '<div class="album">'+c.finds.map((v,n)=>'<p class="'+(book.finds[i]&1<<n?'earned':'')+'">'+icon('star')+(book.finds[i]&1<<n?v:c.clues[n])+'</p>').join('')+'</div>'+
        btn('huntBrief','Star Hunt · '+c.name,'star','mint')+
        '<div class="spec">'+(book.wins?'Volt unlocked':'Win a Rampage to unlock Volt')+' · Rush best '+book.best.toLocaleString('en-US')+'</div>')
    }
    if(name==='rush')show('75s Rush','Tokyo   /   Best '+book.best.toLocaleString('en-US'),
      '<p>Make the biggest mess before time runs out. Running out of hearts ends the run. Blaze unlocks at 4.8 m.</p>'+
      '<p>Chain hits within <b>2.8 seconds</b>. Every sixth wreck adds one multiplier step up to ×5. Taking damage breaks the chain.</p>'+
      '<ul><li>Snacks and street props · 10–180</li><li>Patrols and rivals · 95–180</li><li>Houses and towers · 110 / 220</li><li>Bridge · 230</li><li>Star · 250</li><li>Tokyo Tower · 850</li></ul>'+btn('startRush','Start Rush','clock','primary'))
    if(name==='pause')show('Paused',c.name+'   /   '+(free?'Sandbox':rush?'75s Rush':hunt?'Star Hunt':g.race?'Gate Race':g.circuit?'Guardian Run '+g.circuit.round+'/9':'Rampage')+(session?'  /  Session\u00a0only':''),
      '<p>'+objective(g)+'</p>'+btn('resume','Resume','play','primary')+
      (free?btn('lab','Size, powers & boss','cube','mint'):'')+
      pair(btn('map','Map','map'),btn('photo','Photo','eye'))+
      pair(btn('settings','Settings','gear'),btn('help','Help','help'))+
      pair(btn('restart',g.circuit?'Restart run':'Restart','reset'),btn('home','Home','home')))
    if(name==='lab')show('Sandbox','No clock  /  Infinite hearts',
      '<footer>'+btn('smaller','','left','','aria-label="Shrink"')+'<b>'+stages[p.stage]+' · '+sizes[p.stage]+' m</b>'+btn('larger','','right','','aria-label="Grow"')+'</footer>'+
      '<div class="split">'+powers.map(([s],j)=>btn('lab'+j,s,'','',mark(j===p.power))).join('')+'</div>'+
      btn('boss',g.boss&&!g.boss.dead?'Guardian active':'Summon '+c.boss,'crown','',lock(g.boss&&!g.boss.dead))+
      '<p>Practice all forms. Stars and scores stay in this playground.</p>'+btn('resume','Play','play','primary'))
    if(name==='mutation')show('Mutate!','4.8 m   /   Choose a power',
      powers.map(([s,d],j)=>row('power'+j,s,j===2&&!book.wins?'Win a Rampage to unlock.':d,powerIcon[j],lock(j===2&&!book.wins))).join('')+
      '<p>Tap your new button to use it. Powers recharge on their own.</p>'+(c.brief?'<p class="quest">'+c.brief+'</p>':''),false)
    if(name==='map'){
      if(g.circuit){
        show(c.name,'Guardian Run · '+g.circuit.round+' of 9',
          '<canvas id="map" width="648" height="648" aria-label="Battle map"></canvas><section class="trip"><p>Mint is Mochi. Red is '+c.boss+'. '+c.hint+'</p>'+btn('resume','Resume','play','primary')+'</section>')
        drawMap(by('map'),g)
        return
      }
      if(g.race){
        show(c.name,'Gate Race  /  '+g.race.gate+' of '+g.race.gates.length+' gates',
          '<canvas id="map" width="648" height="648" aria-label="Race map"></canvas><section class="trip"><p>Mint is Mochi. Pink is Pip. Run to the gold gate, then follow the white line.</p>'+btn('resume','Resume','play','primary')+'</section>')
        drawMap(by('map'),g)
        return
      }
      show(c.name,c.tag+'   /   '+countBits(g.found)+' stars this run',
        '<canvas id="map" width="648" height="648" aria-label="Map of '+c.name+'"></canvas>'+
        '<section class="trip"><div class="legend"><span>Mochi</span><span>'+(g.boss?'Guardian':'Landmark')+'</span>'+(shielded(g)?'<span>'+c.target+'</span>':'')+'</div>'+
        '<p>'+(hunt?'Choose a star to track on the street.':'Tap the map to set or clear a waypoint, or track a star.')+'</p>'+
        c.finds.map((v,j)=>btn('pin'+j,(g.found&1<<j?'Found · ':'')+v,'star','',mark(g.pin===j)+' '+lock(g.found&1<<j))).join('')+
        btn('resume','Resume','play','primary')+'</section>')
      drawMap(by('map'),g)
    }
    if(name==='finished'){
      const won=g.end==='win'
      if(g.circuit){
        const d=g.circuit,n=d.round,done=won&&n===cities.length,cleared=n-(won?0:1)
        const label='Guardian Run · '+cleared+' / '+cities.length
        const dodge=d.dodges===1?'dodge':'dodges'
        const time=(d.elapsed+g.time).toFixed(2)+' s'
        const reward=won&&n%3===0?'<p class="quest">'+capeLabel(n)+' cape unlocked in the closet!</p>':''
        if(won&&!done)return show(c.boss+' beaten!',label,
          '<div class="stats"><span>♥ '+p.hp+' / 6</span><span>'+time+'</span><span>'+d.dodges+' '+dodge+'</span></div>'+
          reward+'<p><b>Next · '+cities[n].boss+'</b> in '+cities[n].name+'. Pick a perk for this fight.</p>'+
          row('gift0','Recover','Heal up to three hearts.','heart')+
          row('gift1','Shield','Gain one heart. Block a hit.','star')+
          row('gift2','Frenzy','Stomp and recharge faster.','zap')+
          btn('home','End run','home'),false)
        return show(done?'Nine victories!':g.end==='ko'?'Knocked out!':'Time up!',label,
          '<div class="score">'+time+'</div><p>'+powers[p.power][0]+' · '+d.dodges+' clean '+dodge+' · Best '+book.rounds+'/9</p>'+reward+
          '<p>'+(done?'Fastest clear · '+(book.relayTime/1000).toFixed(2)+' s':c.name+' · '+c.hint)+'</p>'+
          btn('restart','Retry run','reset','primary')+
          pair(btn('circuit','Power','zap'),btn('home','Home','home')),false)
      }
      if(g.race)return show(won?'First place!':'Pip wins!',c.name+'  /  Gate Race',
        '<div class="score">'+g.time.toFixed(2)+' s</div><p>'+(won?
        'Racing goggles unlocked in the closet. Best time '+(book.race[i]/1000).toFixed(2)+' s.':
        'You passed '+g.race.gate+' of '+g.race.gates.length+' gates. Use Boost to cut across the blocks. Try a bridge to avoid slowing down.')+'</p>'+
        (won?btn('advance','Race in '+cities[(i+1)%cities.length].name,'flag','primary'):'')+
        pair(btn('restart','Retry','reset',won?'':'primary'),btn('home','Home','home')),false)
      if(hunt)return show(won?'All three stars!':'Time up!',c.name+'   /   Star Hunt',
        '<div class="score">'+(won?g.time.toFixed(2)+' s':countBits(g.found)+' / 3 stars')+'</div><p>'+
        (won?skins[i+1][0]+' unlocked · Best '+(book.hunt[i]/1000).toFixed(2)+' s':'Use Dash on the long straight roads and Blaze through buildings. Your finds are saved in the closet.')+'</p>'+
        (won?btn('advance','Next · '+cities[(i+1)%cities.length].name,'right','primary'):'')+
        pair(btn('restart','Retry','reset',won?'':'primary'),btn('home','Home','home')),false)
      show(won?'City cleared!':g.end==='ko'?'Knocked out!':'Time up!',c.name+'  /  '+stages[p.stage],
        '<div class="score">'+g.score.toLocaleString('en-US')+' pts</div><p>'+g.count+' wrecks · '+g.knocks+' buildings'+(g.spans?' · '+g.spans+(g.spans===1?' bridge':' bridges'):'')+' · '+countBits(g.found)+' stars</p>'+
        '<p>'+(won?c.boss+' defeated in '+g.time.toFixed(1)+' s! '+(g.first?'Volt and Guardian Run unlocked. ':'')+(book.wins===allCities?'All nine guardians defeated!':''):g.boss?c.hint:'Go after drums and houses to grow faster. Dash through danger or jump it with Stomp.')+'</p>'+
        (won?btn('advance','Next · '+cities[(i+1)%cities.length].name,'right','primary'):'')+
        (g.end==='ko'&&!g.revived&&g.remaining>25?btn('rally','Revive · −20 s','heart','mint'):'')+
        pair(btn('restart','Retry','reset',won?'':'primary'),btn('home','Home','home')),false)
    }
  }
  function rushResult(g){
    receipt=showGameResults({title:g.end==='ko'?'Knocked out!':'Rush complete',score:g.score+' pts',
      leaderboard:{metric:'points',value:g.score,step:1},replayLabel:'Replay',onReplay:()=>act('restart')})
    const d=document.querySelector('dialog.skyloop-results')
    if(!d)return
    menuTouches(d)
    const el=document.createElement('section')
    el.className='receipt'
    el.innerHTML='<b>75s Rush · '+g.best+' best chain</b>'+g.receipt.map((s,j)=>'<div>'+['Street','Buildings','Rivals','Stars'][j]+'<b>'+s+'</b></div>').join('')+'<div>Best <b>'+book.best+'</b></div>'+btn('home','Home','home')
    el.querySelector('button').onclick=e=>{e.stopPropagation();act('home')}
    const art=d.querySelector('.skyloop-picture')
    if(art)art.replaceWith(el)
    else d.append(el)
  }
  return {open,dismiss,rushResult}
}
export function objective(g){
  if(g.circuit)return cities[g.city].hint+' Jump or dash through a hit to charge a counter-stomp.'
  if(g.race)return instruction(g)
  if(g.mode==='hunt')return 'Run through each gold circle before time runs out.'
  if(g.mode==='free')return 'Sandbox · Pause to change size or summon a boss.'
  if(g.mode==='rush')return 'Chain wrecks within 2.8 s for up to ×5 points.'
  if(g.boss)return cities[g.city].hint
  if(shielded(g))return instruction(g)+' ('+g.secured+'/'+g.nodes.length+')'
  return g.p.stage<4?'Grow to 21 m to smash '+cities[g.city].mark+'.':'Smash '+cities[g.city].mark+' and beat its guardian!'
}
const capeLabel=n=>n>=9?'Royal':n>=6?'Silver':'Ember'
