import {isles,ports,hulls,ranks,shades,pigments,vaults,distance,caches,regions,zoneAt,wrecks,chartObjects,stations,liveries,lanes} from './sea.js'
import {discoveries,chapters,objectives,maxHull,marketPrice,capacity,price,goods,prices,upgrades,figures,maxKits,canLaunch,wonRegion,fullGuide,shotKnown,ammunition} from './log.js'
import {legends,tales,accessible,jobStatus} from './expeditions.js'
import {bone,ember,newDive,diveScene,claimDive} from './seals.js'
import {atlas} from './atlas.js'
import {races,navigate} from './voyage.js'
import {showGameResults} from './skyloop-results.js'

// The portal reports whether it can keep this game's save in the browser.
function savesOnDevice(){
  if(globalThis.__skyloopPreviewSession?.version===1)return false
  try{return localStorage instanceof Storage||localStorage.browserProgress===true}catch{return false}
}
function canTilt(){
  const policy=document.permissionsPolicy||document.featurePolicy
  if(!policy?.allowsFeature)return typeof DeviceOrientationEvent!=='undefined'
  return policy.allowsFeature('accelerometer')&&policy.allowsFeature('gyroscope')
}

export const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const button=(id,label,cls='',disabled=false)=>'<button data-act="'+id+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
const block=(id,label)=>button(id,label,'block gold')
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const item=(a,b,btn='')=>'<div class="entry"><div>'+a+'<p>'+b+'</p></div>'+btn+'</div>'
const para=s=>'<p>'+s+'</p>'
const head=(title,tag,close=true)=>'<header><small>'+tag+'</small><h2 id="caption">'+title+'</h2>'+
  (close?'<button class="close" data-act="back" aria-label="Close">'+icon('close')+'</button>':'')+'</header>'
const dockModel='<div class="dock-model"><canvas tabindex="0" id="refit" aria-label="Drag or use the arrow keys to inspect your ship"></canvas><span>Drag to turn</span></div>'
const plate=(site,ms)=>'<canvas class="plate" id="plate" data-site="'+site.index+'" data-time="'+ms+'" aria-label="'+site.name+' at '+isles[site.isle].name+'"></canvas>'
const coin=b=>b.gold+' gold'
const logline=b=>discoveries(b.seen)+'/'+isles.length+' islands · '+discoveries(b.secrets)+'/8 lost caches · '+b.kills+' sunk'
const money=b=>'<strong>'+coin(b)+'</strong> · '+ranks[b.tier]+' '+hulls[b.tier]
const keys=b=>Math.min(3,Math.floor(b.stage/2))+'/3 keys'
const advice=b=>chapters[b.stage][1]
const pip=n=>[0,1,2].map(i=>'<i class="pip'+(i<n?' lit':'')+'"></i>').join('')
const unit=v=>Number(v.toFixed(2))
const grade=(b,id,q,info)=>{
  const n=price(b,id)
  return item(q,info,button('buy-'+id,isFinite(n)?icon('coin')+n:'Max','',n>b.gold))
}
const tabs=(id,bank,at)=>'<div class="tabs">'+bank.map((s,i)=>button(id+i,s,at===i?'here':'')).join('')+'</div>'
const ms=s=>(s/1000).toFixed(2)+' s'
function district(region){
  const [start,end,land,light,sea,sun,art]=[
    [],
    ['#11234d','#5ecbca','#213b60','#cdf3ff','#125474','#ccffff',
     '<path d="M0 67L42 4 54 22 67 9 97 46 118 37 150 68 212 39 233 50 272 15 313 61 350 24 370 42 440 1V87H0Z"/>'+
     '<path fill="#d2f6ff" d="M18 40L42 4 54 22 67 9 92 41 69 29 62 35 54 27 45 34 39 21Z M246 39L272 15 298 44 270 32 264 39 260 33ZM378 37L440 1V30L415 24 401 35 400 29Z"/>'+
     '<path fill="#68ffe9" opacity=".54" d="M68 0 Q139 2 165 22T311 0Q192 77 159 38T68 0"/>'],
    ['#2d777b','#ffd476','#20514a','#c6ffe1','#287e75','#fff5bf',
     '<path d="M0 67V20L23 6H55L66 15 76 59 113 52 117 32 132 18 148 24 165 67 241 50 284 65 292 29 314 25 349 61 369 48 389 8 423 5 440 24V87H0Z"/>'+
     '<path fill="#e6fff3" d="M30 16H45L52 75H32L36 56ZM402 18H413L418 67H397Z"/>'+
     '<path fill="#571e23" d="M320 67V46L301 39 319 36 330 30 310 26 333 19 340 5 348 19 371 26 350 30 364 36 381 39 359 46V67Z"/>'+
     '<path fill="#fea641" d="M327 46H333V51H327ZM339 46H345V51H339ZM350 46H356V51H350Z"/>'],
    ['#702a42','#ffc46f','#482338','#ff9250','#55354a','#ffe286',
     '<path d="M0 67V33L36 51 67 42 102 17H138L164 44 213 64 248 51 271 62 309 39 343 48 366 16 374 26 410 20 440 46V87H0Z"/>'+
     '<path fill="#ff6e36" d="M55 56L103 17 126 21 137 17 185 58 144 36 140 54 112 24 105 37 86 41 74 55ZM30 63H48V23H30ZM9 63H23V12H9Z"/>'+
     '<path fill="#ffdf50" d="M95 11H100V14H95ZM116 2H122V8H116ZM134 8H138V12H134ZM175 23H179V27H175Z"/>']
  ][region]
  return '<div class="tale-art"><svg viewBox="0 0 440 108" aria-hidden="true">'+
    '<defs><linearGradient id="l'+region+'" x2="0" y2="1"><stop stop-color="'+start+'"/><stop offset="1" stop-color="'+end+'"/></linearGradient></defs>'+
    '<rect width="440" height="80" fill="url(#l'+region+')"/><circle cx="220" cy="35" r="24" fill="'+sun+'"/>'+
    '<g fill="'+land+'">'+art+'</g><path fill="'+sea+'" d="M0 68H440V108H0Z"/>'+
    '<path stroke="'+light+'" opacity=".83" d="M158 73H278M182 79H259M193 86H238M167 94H249M147 102H274M8 76H76M353 79H427M304 98H360"/>'+
    '<g fill="#0b1a2b"><path d="M269 68L292 67 294 20 296 67 317 66 307 76H276ZM291 27L290 61 270 63ZM298 32L313 61 298 59ZM294 20V14L283 17Z"/></g>'+
    '</svg><span>'+regions[region].name+'</span></div>'
}
const failure={timeout:'Out of time',seen:'Spotted',wreck:'Merchant lost',overtaken:'Lin finished first',sunk:'Lost at sea'}
function taleResult(g){
  const j=g.job,won=g.outcome==='won',next=j.id+1
  const again=button('again','Retry')
  const options=row(again,button('legends','All legends'))
  const loot=won&&g.first&&j.chapter===3?item(figures[j.region][0]+' fitted',figures[j.region][1])+para('The Tempest is now available at every port.'):''
  return head(won?'Legend earned':failure[g.outcome]||'Try again',j.name,false)+district(j.region)+
    (won?'<div class="xp"><b>'+ms(g.clock*1000)+'</b><strong>+'+g.purse+' gold</strong></div>'+loot+
      (j.chapter!==3?block('brief-tale-'+next,'Next · '+tales[next].name):block('sail','Return to voyage'))+options:
      para(jobStatus(g)+' · '+j.how)+block('again','Retry '+j.name)+row(button('legends','All legends'),button('sail','Voyage')))+
    (won&&j.chapter!==3?button('sail','Return to voyage','block'):'')
}
const runes=['anchor','star','wave']
const caveArt=`<div class="vault"><svg viewBox="0 0 440 166" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<path fill="#0a2033" d="M0 0H440V51l-62 31-22-14-37 16-18-33-9 12-22-44-13 40-15-24-12 9-14-28-28 51-12-23-19 42-25-37-37 19-35-25-60 60Z"/>
<path fill="#051526" d="M0 0h440v166H327l31-54-16-27-21-47-15-7-3-12-30-8-44 5-17-5-20 18-18-15-30 10-10 15-21-5-8 28-16 8 17 48 23 48H0Z"/>
<path fill="#14435a" d="M0 118l59-17 8-38 17 52 31-31 5 39 75 23-168 10Zm440-30-43 15-41-52 13 70-55 25 126 11Z"/>
<path stroke="#9ef9da" stroke-width="2" d="M89 147h81m13-1h94m8 3h52m-222 9h83m26-2h42m-115-18h151"/>
<circle cx="220" cy="80" r="47" fill="#0f4250" stroke="#e7bd67" stroke-width="4"/>
<circle cx="220" cy="80" r="38" fill="#05273a" stroke="#e7bd67" stroke-width="3" stroke-dasharray="2 7"/>
<use id="echo" href="#i-anchor" x="195" y="55" width="50" height="50" stroke="#ffe08e" stroke-width="2"/>
</svg></div>`
export function panels(panel,act,book,store,diveAudio){
  let seal=null,sub=null,timers=[],selection=-1,sequence=null,area=1,page=0,zone=0
  function clear(){
    for(const t of timers)clearTimeout(t)
    timers=[];sequence=null
    seal?.close?.();seal=null
    sub?.close();sub=null
  }
  function put(content,stay=false){
    const y=panel.scrollTop
    clear()
    panel.innerHTML=content
    if(!panel.open)panel.showModal()
    panel.scrollTop=stay?y:0
  }
  function dismiss(){clear();panel.close()}
  function info(name,g,tilt,stay=false){
    const b=book,story=g.mode==='story'
    if(name.startsWith('region-')){
      area=+name.slice(7)+1;name='legends'
    }
    if(name.startsWith('gear-')){
      page=+name.slice(5);name='yard'
    }
    if(name==='pause'){
      const title=story?hulls[b.tier]:g.job?.name||races[g.mode].name
      const temporary=!store.permanent||!savesOnDevice()
      const aid=button(story?'rescue':'brief-'+g.mode,story?'Tow to port':'Briefing')
      put(head(title,(story?ranks[b.tier]+' · '+keys(b):'Contract paused')+(temporary?' · Session\u00a0only':''))+
        (story?para(money(b)+' · '+g.p.hp+'/'+maxHull(b)+' hull')+para(advice(b)):g.job?para(jobStatus(g)+' · '+g.job.how):para(g.passed+'/'+g.gates.length+' gates · '+Math.max(0,g.clock).toFixed(1)+' s'))+
        block('back','Resume')+
        (story?row(button('map',icon('map')+'Chart'),button('contracts','Contracts')):row(button('again','Retry'),button('sail','Voyage')))+
        (story?row(button('legends',icon('book')+'Legends'),button('look','Lookout')):'')+
        (story&&(b.prizes||b.raids)?row(button('fleets','Treasure fleets'),button('rounds','Shot locker')):'')+
        row(button('help','How to sail'),button('settings','Settings'))+
        (canTilt()?row(button('tilt',tilt.on?'Tilt off':'Enable tilt'),aid)+button('home','Title screen','block'):
          row(aid,button('home','Title screen')))+
        para(temporary?'Your voyage ends when you close the game.':'Voyage saved on this device.'))
    }else if(name==='help'){
      put(head('How to sail','Captain’s orders')+
        item('Steer','Drag sideways anywhere on the sea or hold either end of the wheel. Swipe up for full sail, down to stop. Tap the sail to cycle full, reefed and stopped.')+
        item('Gust','Tap the wind icon to catch a burst of speed and raise full sail. It recharges automatically. Use it to clear whirlpools and break the Kraken’s grip.')+
        item('Navigate','Follow the gold pointer. Tap the destination to engage or release the pilot. Mint waypoints guide you around land. The mint wind arrow points downwind. Reef in rough headwinds.')+
        item('Read the weather','Pale circles show moving storms. The dotted arrows predict where each front will be in eight seconds. Ice squalls blow south, monsoons shift the wind east and ash winds swirl around the Caldera.')+
        item('Fight','Sail beside a rival. Hold Fire to swing the view and shoot when the button glows. In the voyage and legends, release the wheel while holding Fire to turn side-on. A centered volley deals 45% extra damage.')+
        item('Treasure fleets','Open Chart → Treasure fleets to intercept the gold sails. Sink the escorts, sail into the mint ring and board for gold and new ammunition. A new course abandons the pursuit.')+
        item('Stay afloat','Steer out of red impact circles. Tap the green cross for a repair kit. Every port repairs for free and restocks your kits. Tow to port from Pause if stranded.')+
        item('Keys','A/D steer · W full · S stop · 2 reef · Shift gust · Space fire · M chart · Q pilot · E dock · R repair'+(canTilt()?' · T tilt':'')+' · P pause. Arrows work too.')+
        block('back','Understood'))
    }else if(name==='legends'){
      put(head('Legends',b.records.filter(Boolean).length+' of 12 · '+coin(b))+
        tabs('region-',regions.slice(1,4).map(r=>r.short),area-1)+
        district(area)+'<h3>'+legends[area-1]+'</h3>'+
        tales.filter(q=>q.region===area).map(q=>{
          const open=accessible(b,q.id),best=b.records[q.id]
          return item((q.chapter+1)+'. '+q.name,best?'<span class="count">Best '+ms(best)+'</span>':open?q.limit+' s · '+q.reward+' gold':'Win '+tales[q.id-1].name,
            button('brief-tale-'+q.id,best?'Replay':open?'Start':'Locked','',!open))
        }).join('')+
        para('<strong>'+figures[area][0]+'</strong> · '+(wonRegion(b,area)?'Unlocked':'Finish this legend to earn a new figurehead.'))+
        button('contracts','Short contracts','block'))
    }else if(name==='tale-result'){
      area=g.job.region;put(taleResult(g))
    }else if(name.startsWith('brief-tale-')){
      const q=tales[+name.slice(11)]
      area=q.region
      const active=!g.outcome&&g.job?.id===q.id
      put(head(q.name,'Chapter '+(q.chapter+1)+' · '+q.limit+' seconds')+district(q.region)+
        para(q.story)+item('Orders',q.how)+
        para('<strong>'+(b.tier?hulls[b.tier]:'Loaned brig')+'</strong> · Full repairs · '+(b.records[q.id]?'Best '+ms(b.records[q.id]):q.reward+' gold'))+
        block(active?'resume':'run-tale-'+q.id,active?'Resume':'Begin chapter'))
    }else if(name==='contracts'){
      put(head('Contracts','A loaned brig · Keep your voyage')+
        item('Powder Run','31 s · Gun drill and points board.<br>Best '+b.powder+' pts',button('brief-powder','Details'))+
        item('Needle Strait','36 s · Storm slalom.<br>'+(b.race?'Best '+(b.race/1000).toFixed(2)+' s':'No finish yet'),button('brief-race','Details'))+
        para('Win a contract for 45 gold. The first win in each earns a sail colour.')+button('legends','Explore 12 legend chapters','block'))
    }else if(name.startsWith('brief-')){
      const id=name.slice(6)
      put(head(races[id].name,races[id].limit+' seconds · '+(id==='powder'?'Points':'Time trial'))+
        (id==='powder'?item('Sink four powder hulks','The hulks sit beside the first four gates. Sail straight, then hold Fire as they pass your beam. Tap just as you draw level for a perfect hit.')+
          item('Cross all five gates','200 points per gate, plus 100 within 5.5 m of centre. Each hulk pays 400 plus 200 for a perfect shot within 9.45° of square.')+
          para('Finish for 60 points per whole second saved, including fractions rounded down. Sink them all to win.'):
          item('Thread seven gates','Steer between the mint pennants in order. Start turning left as you pass the first gate and back right at the second.')+
          para('Full sail is fast. Reef for tighter turns in the squall. Aim for 30 s or better.'))+
          block('run-'+id,'Start '+races[id].name))
    }else if(name==='port'){
      put(head(ports[b.port].name,ports[b.port].hint)+para(money(b)+' · Hull restored · '+maxKits(b)+' kits')+
        item(chapters[b.stage][0],advice(b))+
        (b.stage===1?para('The harbourmaster hands you a chart. “The bell beneath Twin Teeth only answers its own echo.”'):'')+
        row(button('yard','Shipyard'),button('market','Market'))+
        row(button('map',icon('map')+'Chart'),button('passage','Passage'))+
        row(button('legends',icon('book')+'Legends'),button('contracts','Contracts'))+
        row(button('fleets','Treasure fleets'),button('rounds','Shot locker'))+
        (b.port>=3?button('wrecks',icon('anchor')+'Diving guild · Bell aboard','block'):'')+
        block('cast','Cast off'))
    }else if(name==='passage'){
      const empty=!b.hold.some(Boolean)
      put(head('Book passage','Port to port')+
        para(empty?'Return to any port you have visited for free. The fleet only carries empty ships.':'Sell all your cargo first. The fleet only carries empty ships.')+
        ports.map((q,i)=>i===b.port?'':item(q.name,regions[q.region].name+' · '+Math.round(distance(g.p,q))+' m',
          button('pass-'+i,b.visits&1<<i?'Sail':'Visit first','',!empty||!(b.visits&1<<i)))).join('')+button('back','Back to port','block'))
    }else if(name==='guide'){
      const current=stations.slice(zone*3,zone*3+3)
      put(head('Field guide',b.plates.filter(Boolean).length+' of '+stations.length+' sightings')+
        tabs('habitat-',regions.slice(0,4).map(a=>a.short),zone)+
        para('Sail to a station, raise your spyglass and follow the animal. Record all three for the <strong>'+liveries[zone+1][0]+'</strong> hull.')+
        current.map(site=>{
          const i=site.index,photo=b.plates[i]
          const pirates=g.foes.some(e=>e.hp&&distance(e,site)<167)
          return item(site.name+' '+(photo?'◆':''),isles[site.isle].name+' · '+(photo?'Best '+ms(photo):site.reward+' gold')+(pirates?'<br><strong>Patrol nearby</strong>':''),
            (photo?button('plate-'+i,'View'):'')+button('seek-'+site.id,'Plot'))
        }).join('')+
        (fullGuide(b,zone)?para('Hull unlocked · Change colours at any shipyard.'):'')+
        button('back','Back','block'))
    }else if(name.startsWith('plate-')){
      const site=stations[+name.slice(6)]
      put(head(site.name,regions[site.region].name+' · Best '+ms(b.plates[site.index]))+
        plate(site,b.plates[site.index])+item(isles[site.isle].name,site.hint)+
        row(button('seek-'+site.id,'Return to station'),button('back','Field guide','gold')))
    }else if(name==='watch-orders'){
      const site=g.station
      put(head(site.name,isles[site.isle].name+' · '+site.limit+' s')+para(site.hint)+
        item('Steady the spyglass','Drag the view or tap the animal to bring it into the circle. Follow it until the mint ring fills. The clock starts on your first move.')+
        para('Keys · Aim with arrows or WASD. P pauses the clock.')+
        block('observe','Raise spyglass')+button('unwatch','Return to ship','block'))
    }else if(name==='watch-pause'){
      put(head('Spyglass paused',g.station.name,false)+
        para('Keep the animal inside the circle until the mint ring fills.')+
        block('observe-more','Resume')+row(button('observe','Retry'),button('unwatch','Return to ship')))
    }else if(name==='watch-result'){
      const q=g.photo,site=q.site,ok=q.done==='photo'
      put(head(ok?site.name:'Out of sight',isles[site.isle].name+' · '+regions[site.region].name,false)+
        (ok?plate(site,Math.round(q.t*1000))+
          item(q.record?'New best · '+ms(q.t*1000):'Recorded in '+ms(q.t*1000),q.reward?'+'+q.reward+' gold · Saved to your field guide':'Best '+ms(b.plates[site.index]))+
          (q.unlock?para('<strong>'+liveries[q.unlock][0]+' hull fitted</strong> · Change colours at a shipyard.'):''):
          para('Tap the animal to centre it. Keep tapping or drag the view as it moves.'))+
        block(ok?'guide':'observe',ok?'Field guide':'Retry')+
        row(button(ok?'observe':'guide',ok?'Try again':'Field guide'),button('unwatch','Return to ship')))
    }else if(name==='wrecks'){
      put(head('The diving guild',b.dives.reduce((s,n)=>s+n,0)+' of 9 dives completed')+
        para('Dock at each outer port for a bell and a wreck chart. Bring equipment back to the surface to train your specialists.')+
        wrecks.map((site,i)=>{
          const port=ports[site.market],kit=b.visits&(1<<site.market)
          const label=kit?'Wreck':'Port'
          const id=kit?site.id:port.id
          return item(site.name+' '+pip(b.dives[i]),'<strong>'+site.role+'</strong> · '+site.perk+'<br>'+(kit?site.hint:'Get a bell at '+port.name+'.'),
            button('seek-'+id,icon('map')+label))
        }).join('')+para('Choose a port or wreck to set the pilot. Your specialists also sail in Legends.')+button('back','Close','block'))
    }else if(name==='wreck'){
      const site=g.diving
      const n=b.dives[site.index],kit=b.visits&(1<<site.market)
      put(head(site.name,regions[site.region].name+' · Wreck dive')+district(site.region)+
        item(site.role+' '+pip(n),site.perk)+
        (kit?para('Drag left and right to guide the bell through gaps between shelves. Pick up the chest on the seabed and return before the air runs out.')+
          para('Three strikes break the bell. Collect pearls for 7 gold each. '+(n>0?'Avoid the red urchins.':''))+
          block('dive-go',n===3?'Replay the deep dive':'Dive '+(n+1)+' · '+(92+52*n)+' gold'):
          para('Collect a diving bell at '+ports[site.market].name+'.')+block('seek-'+ports[site.market].id,'Visit '+ports[site.market].name))+
        button('back','Return to ship','block'))
    }else if(name==='descent'){
      const site=g.diving,n=b.dives[site.index]
      put('<div class="sub-box"><div id="sub-tools"><b id="caption">'+site.name+'</b><strong id="sub-meter"></strong><strong id="sub-time"></strong>'+
        '<button class="round" id="sub-hold" aria-label="Pause dive">'+icon('pause')+'</button></div>'+
        '<div id="ocean-floor"><canvas id="depth" aria-label="Drag or use arrow keys to steer the diving bell"></canvas>'+
        '<span id="sub-start">Touch to dive<br><small>Drag or use A / D</small></span>'+
        '<div id="sub-shade" hidden><h2>Dive paused</h2><button id="sub-play" class="gold">Resume</button>'+button('surface','Return to ship')+'</div></div>'+
        '<p id="sub-note" role="status"></p></div>')
      sub=diveScene(panel,newDive(site,n),{...diveAudio,onFinish:d=>{
        d.payout=claimDive(book,d);store.save();g.lastDive=d;act('dive-result')
      }})
      diveAudio.resume()
    }else if(name==='dive-result'){
      const d=g.lastDive,win=d.done==='surface',site=d.site,n=b.dives[site.index]
      put(head(win?'Cargo recovered':d.done==='air'?'Out of air':'Bell damaged',site.name+' · '+d.end+' m',false)+
        district(site.region)+
        (win?item(site.role+' '+pip(n),site.perk)+para('<strong>+'+d.payout+' gold</strong> · '+d.haul/7+' pearls · '+Math.ceil(d.air)+' seconds of air left'):
          para('The line brings the bell home. Aim for the middle of each gap on the way down and on the way up.'))+
        block('dive-go',win?(n===3?'Replay deep dive':'Dive deeper'):'Retry dive')+
        row(button('wrecks','Diving guild'),button('surface','Return to ship')))
    }else if(name==='market'){
      const load=b.hold.reduce((sum,n)=>sum+n,0)
      put(head('Market',ports[b.port].name+' · '+coin(b))+
        para('Hold '+load+'/'+capacity(b)+' · Buy here and sell at the best port for a profit.')+
        goods.map((good,i)=>{
          const n=marketPrice(b,i)
          const best=ports.reduce((a,o)=>prices[o.market][i]>prices[a.market][i]?o:a)
          const profit=prices[best.market][i]-n
          return item(good+' × '+b.hold[i]+' · <strong>'+n+'</strong>',profit?best.name+' pays '+prices[best.market][i]+' <span class="count">(+'+profit+')</span>':'Best sale price',
            button('sell-'+i,'Sell','',!b.hold[i])+button('buy-'+i,'Buy','',load>=capacity(b)||b.gold<n))
        }).join('')+block('back','Done'),stay)
    }else if(name==='yard'){
      const hull=b.tier===3?item('Tempest','Man-of-war · Final hull'):b.tier===2&&!canLaunch(b)?
        item('Man-of-war · Tempest','Win a regional legend or defeat the Kraken to unlock.',button('buy-tier','Locked','',true)) :
        grade(b,'tier',ranks[b.tier+1]+' · '+hulls[b.tier+1],'+55 hull · +13 damage · +3 cargo')
      const start=[0,3,6][page],end=[3,6,10][page]
      put(head('Shipyard',hulls[b.tier]+' · '+coin(b))+dockModel+hull+
        tabs('gear-',['Guns','Sailing','Hull & crew'],page)+
        upgrades.slice(start,end).map(([id,title,label,read,delta])=>{
          const n=b[id],v=read(b)
          return grade(b,id,title+' '+pip(n),label+' '+unit(v)+(n<3?' <strong>→ '+unit(v+delta)+'</strong>':''))
        }).join('')+
        (page===1?para('Staysails also shorten Gust cooldown by 1.6 s per level.'):page===2?para('A shipwright adds a kit slot at levels 1 and 3.'):'')+
        row(button('colours','Sail colours'),button('prow','Figureheads'))+row(button('wrecks','Diving crew'),button('back','Done','gold')),stay)
    }else if(name==='prow'){
      put(head('Figureheads','Carved at the prow')+dockModel+
        figures.map(([title,detail],i)=>{
          const ready=!i||wonRegion(b,i)
          return item(title,detail,button('buy-figure'+i,b.figure===i?'Fitted':ready?'Fit':'Locked','',b.figure===i||!ready))
        }).join('')+para('Each regional legend unlocks its own figurehead. Fit one at a time.')+row(button('legends','Legends'),button('back','Done','gold')),stay)
    }else if(name==='colours'){
      put(head('Sail colours',coin(b))+dockModel+
        shades.map((s,i)=>{
          const n=price(b,'paint'+i)
          const detail=!isFinite(n)?(i===5?'Find all eight caches':'Defeat the Kraken'):n?'40 gold':'Owned'
          return item('<span style="display:flex;align-items:center;gap:10px"><i class="paint" style="background:'+pigments[i]+'"></i>'+s+'</span>',detail,button('buy-paint'+i,b.paint===i?'Flying':n?'Unlock':'Fly','',b.paint===i||b.gold<n))
        }).join('')+
        '<h3>Hull finishes</h3>'+liveries.map(([name,col],i)=>{
          const ready=!i||fullGuide(b,i-1)
          const hint=i&&!ready?regions[i-1].name+' · Field guide':i?'Unlocked':'Original'
          return item('<span class="swatch"><i class="paint" style="background:'+col+'"></i>'+name+'</span>',hint,
            button('buy-livery'+i,b.livery===i?'Fitted':ready?'Fit':'Locked','',b.livery===i||!ready))
        }).join('')+block('back','Done'),stay)
    }else if(name==='fleets'){
      put(head('Treasure fleets','Patrol '+(b.raids+1)+' · '+discoveries(b.prizes)+' of 4 boarded')+
        para('Plot an intercept. Sink the escorts, then board the gold sails inside the mint ring. Changing course or leaving the battle resets the guards.')+
        g.fleets.map(f=>{
          const label=f.taken?'Boarded':Math.round(distance(f,g.p))+' m · '+f.reward+' gold'
          return item(f.name+' · '+regions[f.region].name,
            '<strong>'+label+'</strong><br>'+f.hint+'<br>'+ammunition[f.region+1][0],
            button('seek-'+f.id,f.taken?'Taken':g.goal===f?'Pursue':'Hunt','',f.taken))
        }).join('')+
        (b.prizes===15?para('All four prizes taken. Call in a new patrol to replay with stronger escorts and keep your ammunition.')+block('next-patrol','Call in patrol '+(b.raids+2)):'')+
        row(button('rounds','Shot locker'),button('back','Back')))
    }else if(name==='rounds'){
      put(head('Shot locker','Broadside · '+ammunition[b.shot][0])+
        para('Choose a load for the open sea. Legends and contracts use round shot. Loading another shot keeps the current reload timer.')+
        ammunition.map(([title,info,,color],i)=>{
          const ready=shotKnown(b,i)
          return item('<span class="swatch"><i class="paint" style="background:'+color+'"></i>'+title+'</span>',
            info+(ready?'':'<br><strong>Board '+lanes[i-1].name+'</strong>'),
            button('load-'+i,b.shot===i?'Loaded':ready?'Load':'Locked','',b.shot===i||!ready))
        }).join('')+
        row(button('fleets','Treasure fleets'),button('back','Done','gold')),stay)
    }else if(name==='prize'){
      const f=g.prize,[title,detail]=ammunition[f.region+1]
      put(head(f.name,'Prize boarded · +'+f.reward+' gold')+
        (f.region?district(f.region):'')+
        item(f.first?title+' loaded':'Cargo secured',f.first?detail:'The prize crew brings the haul aboard.')+
        para(discoveries(b.prizes)+' of 4 boarded · '+coin(b))+
        block('resume','Return to ship')+
        row(button('rounds','Shot locker'),button('fleets',b.prizes===15?'Next patrol':'Treasure fleets')))
    }else if(name==='ledger'){
      put(head('The lost haul',discoveries(b.secrets)+' of 8 recovered')+
        para('A smuggler’s notes mark eight oversized chests. The chart shows a gold dot within 190 m. Recover all eight to unlock Sunfire sails.')+
        caches.map(t=>item(t.name,b.secrets&1<<t.id?'<strong>Recovered</strong>':t.clue)).join('')+
        block('back','Back to chart'))
    }else if(name==='map'){
      const chartSites=chartObjects(g)
      selection=g.custom??-1
      const quest=objectives[b.stage]
      const next=quest?.name||'Free sail'
      let zoom=zoneAt(g.p)
      put(head('Sea chart','Voyage '+b.voyage+' · '+keys(b))+
        '<div id="waters" class="tabs">'+regions.map((r,i)=>'<button data-region="'+i+'">'+r.short+'</button>').join('')+'</div>'+
        '<div class="chartbox"><canvas id="chart" aria-label="Route and islands"></canvas><div>'+
        '<select aria-label="Destination" id="isle"><option value="-1">Story · '+next+'</option>'+
        regions.slice(0,4).map((r,n)=>'<optgroup label="'+r.name+'">'+
          chartSites.filter(i=>!i.taken&&i.region===n&&(i.type!=='wreck'||(b.visits&1<<i.market))).map(i=>'<option value="'+i.id+'">'+(i.type==='port'?'Port · ':i.type==='wreck'?'Wreck · ':i.type==='watch'?'Watch · ':i.type==='prize'?'Fleet · ':'')+i.name+' · '+Math.round(distance(g.p,i))+' m</option>').join('')+'</optgroup>').join('')+'</select>'+
        block('plot','Follow course')+'<div id="detail"></div>'+
        para(logline(b))+row(button('ledger','Cache clues'),button('wrecks','Wreck dives'))+row(button('guide','Field guide'),button('legends','Legends'))+row(button('fleets','Treasure fleets'),button('rounds','Shot locker'))+(b.stage===7?button('legacy','Next voyage'):'')+'</div></div>')
      const select=panel.querySelector('#isle'),chart=panel.querySelector('#chart')
      let pos
      function describe(){
        const preview={...g}
        navigate(preview,selection<0?null:selection)
        const obj=chartSites[selection]
        for(const tab of panel.querySelectorAll('[data-region]')){
          tab.classList.toggle('here',+tab.dataset.region===zoom)
          tab.setAttribute('aria-pressed',+tab.dataset.region===zoom)
        }
        pos=atlas(chart,preview,false,zoom)
        panel.querySelector('#detail').innerHTML=obj?.type==='prize'?
          item(obj.name+' · '+obj.reward+' gold',obj.hint+' Sink the escorts and board inside the mint ring. Earn '+ammunition[obj.region+1][0]+'.'):obj?
          item(obj.name,obj.hint+(obj.type==='watch'?(b.plates[obj.index]?' · In field guide':' · '+obj.reward+' gold'):obj.type==='wreck'?' · '+b.dives[obj.index]+'/3':b.seen&1<<selection?' · Charted':' · Unvisited')):
          item(chapters[b.stage][0],advice(b)+(quest?.clue?' '+quest.clue:''))
        panel.querySelector('[data-act="plot"]').textContent=selection===-1&&!quest?'Free sail':'Follow course'
        select.value=selection
      }
      const focus=()=>{
        const goal=chartSites[selection]||quest||g.p
        zoom=zoneAt(goal)===zoneAt(g.p)?zoneAt(g.p):4
        describe()
      }
      panel.querySelector('#waters').onclick=e=>{
        if(e.target.dataset.region===undefined)return
        zoom=+e.target.dataset.region
        if(zoom!==4&&zoneAt(chartSites[selection]||quest||g.p)!==zoom)selection=isles.find(i=>i.region===zoom).id
        describe()
      }
      select.onchange=()=>{selection=+select.value;focus()}
      chart.onclick=e=>{
        const rect=chart.getBoundingClientRect()
        const x=(e.clientX-rect.left)*458/rect.width,y=(e.clientY-rect.top)*365/rect.height
        const d=i=>{const [a,b]=pos(i);return Math.hypot(a-x,b-y)}
        if(quest&&d(quest)<(zoom===4?11:18))selection=-1
        else{
          const chosen=chartSites.filter(i=>!i.taken&&i.type!=='watch'&&(i.type!=='wreck'||b.visits&1<<i.market)&&d(i)<(zoom===4?18:25)).sort((a,b)=>d(a)-d(b))[0]
          if(!chosen)return
          selection=chosen.id
        }
        describe()
      }
      focus()
    }else if(name==='legacy'){
      put(head('Another tide','Voyage '+(b.voyage+1))+para('Restore the three seals and face tougher enemies. Keep your ship, upgrades, discoveries, gold and best scores. This replaces the finished story.')+block('next','Begin next voyage')+button('back','Stay here','block'))
    }else if(name==='sunk'){
      put(head('Lost at sea','Voyage '+b.voyage,false)+para('A fishing boat brings the crew home. Your gold, cargo and keys are safe. You’ll launch with a repaired hull and fresh kits.')+block('retry','Return to port'))
    }else if(name==='victory'){
      put(head('Lord of the tides','The Kraken falls',false)+para('The last tentacle slips below the waves. Far out at Last Light, the bell rings across an open sea.')+
        item('Royal sails unlocked','425 gold · Three keys recovered · '+logline(b))+
        (b.tier<3?para('Your crew can now commission the Tempest at any shipyard.'):'')+
        block('free','Free sail')+button('legacy','Harder voyage','block'))
    }else if(name==='vault'){
      const index=(b.stage-1)/2,v=vaults[index]
      if(index){
        seal=(index===1?bone:ember)(panel,put,head(v.name,'Sea cave · Key '+(index+1)),act)
        return
      }
      put(head(v.name,'Sea cave · Key 1')+caveArt+
        para('Watch the seal light up, then tap the symbols in the same order.')+
        '<div class="row">'+runes.map((r,i)=>'<button class="rune" aria-label="'+r+'" data-act="rune-'+i+'" disabled>'+icon(r)+'</button>').join('')+'</div>'+
        '<p id="echo-line" role="status">Listen to the seal…</p>'+button('vault-replay','Show again','block'))
      sequence={index,at:0,open:false}
      const icons=panel.querySelectorAll('.rune'),echo=panel.querySelector('#echo')
      v.runes.forEach((r,i)=>{
        const delay=475+i*735
        timers.push(setTimeout(()=>{
          icons[r].classList.add('lit');echo.setAttribute('href','#i-'+runes[r])
          panel.querySelector('#echo-line').textContent='Watch  ·  '+(i+1)+' / '+v.runes.length
        },delay))
        timers.push(setTimeout(()=>icons[r].classList.remove('lit'),delay+553))
      })
      timers.push(setTimeout(()=>{
        sequence.open=true
        for(const btn of icons)btn.disabled=false
        panel.querySelector('#echo-line').textContent='Your turn  ·  0 / '+v.runes.length
      },v.runes.length*735+475))
    }else if(name==='reward'){
      const n=b.stage/2-1
      put(head(['Pearl key','Bone key','Ember key'][n],'Seal opened · '+keys(b),false)+
        item('+'+[144,209,285][n]+' gold · Crew restored',advice(b))+
        para('Visit a shipyard for a stronger hull, faster reloads and new sails.')+
        block('continue','Hunt '+objectives[b.stage].name)+button('nearest','Plot nearest port','block'))
    }
  }
  function rune(id){
    if(!sequence?.open)return
    const s=sequence,pattern=vaults[s.index].runes,caption=panel.querySelector('#echo-line')
    if(id!==pattern[s.at]){
      s.at=0;caption.textContent='Echo lost. Try from the start or show again.'
      return
    }
    panel.querySelector('#echo').setAttribute('href','#i-'+runes[id])
    caption.textContent='Your turn  ·  '+(++s.at)+' / '+pattern.length
    if(s.at===pattern.length){s.open=false;act('unseal')}
  }
  function choose(id,g,tilt){
    if(id==='guide')zone=g.photo?.site.region??zoneAt(g.p)
    if(id.startsWith('habitat-')){zone=+id.slice(8);info('guide',g,tilt);return true}
    if(id==='legends'&&!g.job)area=zoneAt(g.p)||1
    if(id==='yard')page=0
    if(id.startsWith('region-')||id.startsWith('gear-')){info(id,g,tilt,true);return true}
    return false
  }
  return {info,dismiss,rune,choose,move:id=>seal?.tap(id),pauseDive:()=>sub?.stop(),resizeDive:()=>sub?.redraw(),get dive(){return sub?.data},get choice(){return selection}}
}

export function contractResult(g,act,book,reward){
  const powder=g.mode==='powder',win=g.outcome==='won'
  const label=win?'Contract won':g.outcome==='timeout'?'Out of time':'Hulks escaped'
  const replay=()=>act('again')
  const close=powder?showGameResults({
    title:label,score:g.score+' pts',leaderboard:{metric:'points',value:g.score,step:1},replayLabel:'Retry',onReplay:()=>act('again')
  }):showGameResults({title:label,score:Math.min(g.clock,g.limit).toFixed(2)+' s',replayLabel:'Retry',onReplay:replay})
  const receipt=document.createElement('section')
  receipt.className='receipt'
  receipt.innerHTML='<small>'+races[g.mode].name+' · '+g.passed+'/'+g.gates.length+' gates</small>'+
    para(powder?'Gates '+(g.passed*200+g.centres*100)+' · Hulks '+(g.sunk*400+g.sharps*200)+' · Time '+g.timeBonus:
      book.race?'Personal best '+(book.race/1000).toFixed(2)+' s':'Cross all seven gates in 36 seconds.')+
    (reward?para(reward):'')+button('sail','Return to voyage')
  receipt.querySelector('button').onclick=()=>{close();act('sail')}
  const dialog=document.querySelector('dialog.skyloop-results')
  // Replace the stock arcade art with the contract's own itemised log.
  const picture=dialog?.querySelector('.skyloop-picture')
  if(picture)picture.replaceWith(receipt)
  else dialog?.querySelector('.skyloop-body')?.append(receipt)
}
