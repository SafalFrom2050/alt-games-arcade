import mark from './mark.svg'
import {book,chapters,rivals,frames,grafts,unlocked,next,endings,laws} from './book.js'
import {correct,cue,windowFor,names,stage,words} from './duel.js'
import {bank} from './save.js'
import {clamp} from './matrix.js'
const paths={
 pause:'M8 5v14M16 5v14',back:'M19 12H5m7-7-7 7 7 7',play:'M7 4l12 8-12 8z',east:'M4 12h16m-7-7 7 7-7 7M3 7l5 5-5 5',west:'M20 12H4m7-7-7 7 7 7M21 7l-5 5 5 5',
 left:'M19 18 7 6M7 17V6h11M3 4v4m-2-2h4',right:'M5 18 17 6m0 11V6H6m15-2v4m-2-2h4',core:'M12 21V5m-7 7 7-7 7 7M6 2h12',
 guard:'M4 5l8-3 8 3v6q0 6-8 11-8-5-8-11zM12 6l3 5-3 5-3-5z',
 bloom:'M12 19C5 19 2 16 2 9c5 0 8 2 10 10Zm0 0c7 0 10-3 10-10-5 0-8 2-10 10ZM7 9q1-5 5-8 4 3 5 8m-5 10v3',
 audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 gear:'M3 6h6m4 0h8M3 17h10m4 0h4M9 3h4v6H9zM13 14h4v6h-4z',
 atlas:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 retry:'M5 5v6h6M5 11a8 8 0 1 1 1 6',
 home:'M2 11l10-9 10 9m-3-2v12h-5v-7h-4v7H5V9',
 lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4m-4 4v3',
 hammer:'M3 19 14 8l2 2L5 21zM8 6l4-4 10 10-4 4z',help:'M5 8a7 6 0 1 1 10 5q-3 1-3 4m0 4v.1',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 metal:'m3 14 4-6h11l3 6-4 3H6zM7 8l3 6h11M3 14h7'
}
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${name==='pause'?4:1.9}"><path d="${paths[name]}"/></svg>`
const button=(action,text,cls='',sym='',label='')=>`<button class="${cls}" data-do="${action}" ${label?'aria-label="'+label+'"':''}>${sym?icon(sym):''}${text}</button>`
const tool=(action,sym,label)=>button(action,'','tool',sym,label)
const crest=`<svg class="crest" viewBox="0 0 180 64" fill="currentColor" aria-hidden="true"><path d="M90 1q-14 16 0 32 14-16 0-32M86 36Q66 32 67 12q14 3 19 24m8 0q20-4 19-24-14 3-19 24M90 52 83 43 90 36l7 7zM82 43Q58 47 47 25q18 1 35 18m16 0q24 4 35-18-18 1-35 18M78 47 3 46l54-2zm24 0 75-1-54-2z"/><path fill="none" stroke="currentColor" d="M44 33q46 54 92 0M79 22q-4 2-19-16 0 16 14 26m27-10q4 2 19-16 0 16-14 26"/></svg>`
const plural=(n,label)=>label+(n===1?'':'s')
const count=(n,label)=>n+' '+plural(n,label)
const digits=n=>String(n).padStart(2,'0')
export const time=n=>Math.floor(n/60)+':'+digits(Math.floor(n%60))
// The first victory should not wait for fallback fonts for dingbats and math.
const stars=n=>`<svg width="3em" height="1em" style="vertical-align:-.14em" viewBox="0 0 72 24" stroke="currentColor" stroke-width="1.6" role="img" aria-label="${n} of 3 stars">${[0,1,2].map(i=>`<path transform="translate(${24*i})" fill="${i<n?'currentColor':'none'}" d="M12 1Q14 10 23 12Q14 14 12 23Q10 14 1 12Q10 10 12 1Z"/>`).join('')}</svg>`
const page=(title,body,foot='',back='back',cls='')=>`<section class="paper ${cls}"><header>${tool(back,'back','Back')}<h2>${title}</h2><i></i></header><div class="scroll">${body}</div>${foot?'<footer>'+foot+'</footer>':''}</section>`
const btn=(a,t,s='play')=>button(a,t,'primary',s)
const stamp=t=>`<div class="stamp">${t}</div>`
const coin=n=>`<span class="coin">${icon('metal',18)} ${n}</span>`
export function mainScreen(s,ok){
 const done=s.records[62],id=s.checkpoint?.level??next(s.records,-1)
 const name=id<0?'The breathing garden':chapters[book[id].zone][0]
 return `<section id="title"><nav>${tool('help','help','Field guide')}${tool('mute',s.settings.mute?'mute':'audio',s.settings.mute?'Unmute':'Mute')}${tool('options','gear','Settings')}</nav>
 <div class="wordmark"><h1 aria-label="Ironbloom">${mark}</h1><div class="legend">THE LAST GARDEN</div></div>
 <div class="links">${ok?'':stamp('Storage blocked · session only')}
 ${stamp(done?'The orchard lives':s.intro?name+' · '+digits(id+1):'A pilot’s tale')}
 ${btn('continue',s.checkpoint?'Resume duel':done?'After the flood':s.intro?'Continue':'Begin journey')}
 <div class="row">${button('map','Chart','','atlas')}${button('forge','Forge','','hammer')}${button('spar','Spar','','guard')}</div></div></section>`
}
export function intro(){
 return page('A pilot’s tale',crest+stamp('The drowned foundry')+`<h3>My name is Kit.</h3><p>When the tide took our street, my brother Ivo went down with the diving bell. I stayed up here with Mum’s last garden.</p><p>Only these roots can carry air through salt water. I planted them in the air tank of a bronze dredger. A flower opened on her helmet. I call her Keeper.</p><p>The giants have locked into their fighting stances. A clean blow to the seals will set them free.</p><p class="quote">This morning, something rang beneath the waves.</p>`,btn('first','Take the helm'),'title','narrative')
}
export function brief(s,id,mode){
 const q=book[id],ch=chapters[q.zone],r=rivals[q.rival]
 let text=q.text
 if(id===60)text+=(s.records[2]?' I use the diver’s shears to trim the roots.':' Ivo signals with his red scarf.')
 const old=mode==='iron'?s.hard[id]:s.records[id]
 return page(mode==='iron'?'Iron rematch':mode==='spar'?'Training tide':'Duel '+digits(id+1),`
 ${stamp(ch[0]+'  /  '+r[1])}<h3>${q.title}</h3>
 <p class="quote">${text}</p>
 <div class="rule"><b>${r[1]} · ${count(q.phrases.length,'phase')}</b><p>${r[2]} ${ch[3]}</p></div>
 ${id===0?'<p>Tap Guard on gold. Strike the lit socket on the strike pad. Dodge a red rush with either arrow.</p>':id<3?'<p>When the red bar empties, finish the seal sequence. Each clean answer breaks one link.</p>':''}
 ${mode==='spar'?'<p>Training keeps you alive. You earn no salvage or campaign progress.</p>':''}
 ${old?stamp(stars(old.stars)+' · '+time(old.time)+' · '+count(old.parts,'seal')):''}
 <div class="row">${button('forge',frames[s.frame][0]+' · '+grafts[s.graft][0],'','hammer')}${tool('help','help','Field guide')}</div>`,
 btn('start',mode==='spar'?'Begin training':mode==='iron'?'Face the iron tide':'Enter duel'),'back','brief')
}
export function map(s,z,mode){
 const ch=chapters[z],rr=s.records
 const nodes=book.filter(q=>q.zone===z)
 const side=nodes.map(q=>{
  const win=rr[q.id],enabled=mode==='spar'||unlocked(rr,q.id)
  const p=mode==='iron'?s.hard[q.id]:win
  return `<button class="node step${q.step} ${p?'cleared':enabled?'lit':''}" data-do="pick-${q.id}" ${!enabled||mode==='iron'&&!win?'disabled':''}>
    <span>${enabled?digits(q.id+1):icon('lock',16)}</span><strong>${q.title}</strong>
    <small>${p?stars(p.stars):rivals[q.rival][1]}</small></button>`
 }).join('')
 return page(mode==='spar'?'Choose a spar':mode==='iron'?'Iron tide':'Sea chart',`
 <div class="chartHead"><div>${stamp('Reach '+(z+1)+' / 9')}<h3>${ch[0]}</h3></div>${coin(bank(s))}</div>
 <div class="islets">${chapters.map((c,i)=>`<button class="${z===i?'chosen':''}" data-do="zone-${i}" aria-label="${c[0]}">${i+1}</button>`).join('')}</div>
 <p class="quote">${ch[2]}</p>
 <div class="route">${side}</div>
 <p class="hint">${mode==='spar'?'Practice any opponent with unlimited hull.':mode==='iron'?'Longer chains and tight timing. Earn two salvage for a first clear.':'Take either fork. The other passage stays open for a return voyage.'}</p>`,
 `<div class="row">${button('forge','Forge','','hammer')}${z?button('zone-'+(z-1),'Prev'):''}${z<8?button('zone-'+(z+1),'Next'):''}${tool('title','home','Title')}</div>`,'back','chart')
}
export function forge(s,slot,index){
 const arr=slot==='frame'?frames:grafts,k=arr[index],own=s.gear[slot].includes(index),price=k[2]
 return page('The forge',`<div class="row">${button('tab-frame','Frames',slot==='frame'?'sel':'')}${button('tab-graft','Grafts',slot==='graft'?'sel':'')}${coin(bank(s))}</div>
 <div class="choices">${arr.map(([n,,cost],i)=>button('choice-'+i,n+(s[slot]===i?' ✓':s.gear[slot].includes(i)?'':' · '+cost),i===index?'sel':'')).join('')}</div>
 <h3>${k[0]}</h3><p>${k[1]}</p>
 ${!own&&bank(s)<price?stamp('Need '+(price-bank(s))+' more salvage'):''}`,
 own&&s[slot]===index?btn('back','Equipped · return','back'):own||bank(s)>=price?btn('buy',own?'Equip':'Fit for '+price+' salvage','hammer'):button('back','Return'),'back','forge')
}
export function options(s,ok){
 const p=s.settings
 const items=[['mute','Mute all'],['music','Music'],['effects','Effects'],['haptics','Vibration'],['reduce','Reduced motion'],['south','Swap thumb pads'],['assist','Gentle timing'],['quality','Graphics']]
 return page('Settings',items.map(([k,name])=>`<button data-do="set-${k}" class="switch" ${k==='quality'?'':'aria-pressed="'+p[k]+'"'}>${name}<b>${k==='quality'?{auto:'Adaptive',eco:'Battery',fine:'Fine'}[p[k]]:p[k]?'On':'Off'}</b></button>`).join('')+
 `<p class="hint">Gentle timing adds hull and more time to react from your next full duel. Vibration depends on browser support.</p>${stamp(ok?'Saved in this browser':'Session only · storage blocked')}`,button('back','Done','primary'))
}
export function help(s){
 return page('Field guide',`<div class="rule"><b>Defend with your ${s.settings.south?'right':'left'} thumb</b>
 <p><strong>Guard · Space</strong> when the shrinking line enters gold. A mistimed catch can soften some hits. Echo rings twice. Guard once for each flash.</p>
 <p><strong>Dodge · A / D</strong> on red. Follow the arrow toward safety. Either side clears a straight rush. You can evade ordinary hooks too.</p></div>
 <div class="rule"><b>Strike with your ${s.settings.south?'left':'right'} thumb</b><p><strong>Left / core / right · J / K / L</strong> target the enemy’s sockets as you see them. Strike a lit fuse immediately to interrupt. After a catch, hit the opening and follow the next light. When a shoulder counter is offered, choose Core instead for a softer blow that vents all heat, gives extra pollen and extends the opening. Three hits to one shoulder break its seal.</p>
 <p><strong>Bloom · F</strong> during an opening with a full flower. It empties heat. Allow the orange coil to cool between flurries or it will lock briefly.</p></div>
 <div class="rule"><b>Set the giant free</b><p>When a phase bar empties, follow the giant’s seal sequence. Each clean answer cuts a link. Catch both echoes for 12 bonus pollen. Iron tide requires both catches during seal sequences. Errors cost hull and repeat that link. A new phase repairs 14 hull. Story duels save at phase changes.</p>
 <p>Earn a star for victory, another for breaking at least one shoulder per phase on average, and one for taking no damage. Each new star pays salvage. The forge lets you mix a frame and a graft.</p></div>
 <p class="hint">Esc or P pauses. R restarts a phase. Use Tab and Enter in menus. Drag Keeper in the forge to inspect her. In Photo mode, drag to orbit, slide vertically to zoom and tap to return. Training opens every opponent. Gentle timing is in Settings.</p>`,btn('back','Got it','back'))
}
export function pause(g){
 return page('Paused',stamp(chapters[g.spec.zone][0])+`<h3>${g.spec.title}</h3><p>Phase ${g.phase+1} of ${g.phases} · ${time(g.elapsed)}</p><p>${chapters[g.spec.zone][3]}</p><div class="row">${button('help','Guide','','help')}${button('options','Settings','','gear')}</div>
 <div class="row">${button('retry','Retry phase','','retry')}${button('restart','Restart duel')}</div>${button('photo','Photo mode','','eye')}${button('title','Return to garden','','home')}`,btn('resume','Resume'),'resume')
}
export function result(g,prize,s){
 const won=g.status==='won',title=won?(g.trial?'Practice complete':rivals[g.spec.rival][1]+' released'):'Hull breached'
 const go=g.mode==='wake'?btn('surge','Next survivor'):g.mode==='spar'?btn('spar','More training'):g.mode==='iron'?btn('iron','Iron tide'):g.level===62?btn('end','Plant the garden'):btn('advance','Sail on')
 return page(won?'After the duel':'In the shallows',crest+stamp(g.spec.title)+`<h3>${title}</h3>
 ${won&&!g.trial?`<div class="prize">${stars(prize.stars)} ${coin('+'+prize.gain)}</div>`:won?'':`<p>${g.missed}. ${chapters[g.spec.zone][3]}</p>`}
 <div class="readout"><span>${time(g.elapsed)}<small>Time</small></span><span>${g.perfect}<small>Perfect</small></span><span>${g.parts}<small>${plural(g.parts,'Seal')}</small></span><span>${g.best}<small>Best chain</small></span></div>
 ${won&&prize.stars<3&&(g.mode==='story'||g.mode==='iron')?'<p class="hint">For three stars, break '+count(g.phases,'seal')+' and take no damage.</p>':''}
 ${won&&g.mode==='story'&&g.level===0?'<p>Spend salvage on new gear in the forge.</p>':''}
 <div class="row">${button('restart','Rematch','','retry')}${button(won?'forge':'help',won?'Forge':'Guide','',won?'hammer':'help')}${tool('options','gear','Settings')}</div>
 ${button('title','Return to garden','','home')}`,won?go:g.mode==='wake'?btn('wake','New watch'):btn('retry','Retry phase','retry'),'title','report')
}
export function ending(s,n){
 if(n==null)return page('At the waterline',crest+`<h3>Two hands, one vine.</h3><p>I show Ivo where the new root has split in two. We have time to make one cut before the tide turns.</p>${btn('plant-0','Set the seedlings afloat','bloom')}${btn('plant-1','Graft the bell','bloom')}`,'','after','narrative')
 const reward=n?'8 extra hull between duels':'32 extra pollen per duel'
 return page(stamp('Kit’s log · year one')+endings[n][0],`<p class="quote">${endings[n][1]}</p>
 <p>${s.records[2]?'Rusk sends his shears back up with the first mail.':'Ivo tears his scarf into ribbons for the first branches.'}</p>${stamp('An Alt Games Portal adventure')}`,
 `<p class="hint gift">Endless watch · ${reward}</p>`+btn('after','After the flood'),'after','narrative')
}
export function after(s){
 return page('After the flood',stamp('The Keepers’ watch')+`<h3>${Object.keys(s.records).length} / 63 released</h3>
 <p>${Object.values(s.records).reduce((n,r)=>n+r.stars,0)} of 189 stars · ${s.endings.length} of 2 endings</p>
 ${button('missing',Object.keys(s.records).length===63?'Sea chart':'Unsailed passages','','atlas')}${button('iron','Iron tide · '+Object.keys(s.hard).length+' / 63','','guard')}${button('wake','Endless watch · best '+s.wake,'','bloom')}
 <p class="hint">Take on a rotating crew with one hull. Each victory patches ${s.endings.includes(1)?28:20} hull. ${s.endings.includes(0)?'The drifting seeds give you 32 extra pollen per duel.':''} No checkpoints.</p>
 ${button('end','Revisit the choice')}${button('forge','Forge','','hammer')}`,'','title')
}
export function hud(s){
 const ring='<svg class="pollen" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" stroke="#274651"/><circle cx="50" cy="50" r="46" pathLength="100" stroke="#94ffcb" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/></svg>'
 const pad=(id,text)=>`<button class="pad ${id}" aria-label="${text}" data-key="${id}">${id==='bloom'?ring:''}${icon(id,25)}<em>${text}</em></button>`
 return `<section id="hud" class="${s.settings.south?'south':''}">
 <div id="top"><div class="boss"><div class="line"><b id="enemy"></b><span id="phase"></span></div><div class="bar"><i id="hp"></i></div><small id="law"></small></div>${tool('pause','pause','Pause')}</div>
 <div id="mark"></div><div id="message" role="status"></div>
 <div id="command"><div id="call"></div><div id="line"><i></i><b></b></div><small id="detail"></small></div>
 <div id="pilot"><div class="line"><b>Keeper</b><span id="hull"></span></div><div class="bar"><i id="me"></i></div><div class="bar heat"><i id="heat"></i></div></div>
 <div id="controls"><div id="defense">${pad('guard','Guard')}${pad('west','Dodge left')}${pad('east','Dodge right')}</div>
 <div id="strikes">${pad('core','Core')}${pad('left','Left')}${pad('right','Right')}</div>
 ${pad('bloom','Bloom')}</div>
 <div id="banner"></div><div id="lesson"></div><div id="veil"></div></section>`
}
let hudRoot,pads
export function paint(g,w,label){
 const $=id=>document.getElementById(id)
 if(hudRoot!==$('hud')){
   hudRoot=$('hud')
   pads=hudRoot.querySelectorAll('[data-key]')
 }
 const set=(id,str)=>{const el=$(id);if(el.textContent!==String(str))el.textContent=str}
 const line=(id,n)=>$(id).style.transform='scaleX('+clamp(n)+')'
 const wind=g.status==='wind',rest=g.status==='rest',link=g.status==='link'
 const key=correct(g),flash=wind&&g.left<=windowFor(g)
 const color=g.intent==='dodge'&&wind?'#ff8a73':rest?'#75ffdb':'#ffe49b'
 const action=cue(g)
 set('enemy',rivals[g.spec.rival][1]);set('phase',g.lock?'Links '+g.lock.pos+'/'+g.lock.pattern.length:'Phase '+(g.phase+1)+' / '+g.phases)
 set('law',g.lock?g.lock.title:laws[stage(g)]);set('hull',Math.ceil(g.hull))
 line('hp',g.lock?1-g.lock.pos/g.lock.pattern.length:g.life/g.cap);line('me',g.hull/g.maxHull);line('heat',g.heat/100)
 $('heat').style.background=g.hot?'#ff4837':'#ffb357'
 set('message',g.textFor>0&&!g.lesson?g.text:'')
 const command=$('command')
 if(command.hidden!==!action)command.hidden=!action
 if(command.style.getPropertyValue('--signal')!==color)command.style.setProperty('--signal',color)
 command.classList.toggle('now',flash||rest)
 const prompt=label&&key&&action&&({guard:'south',left:'west',right:'east',core:'north',west:'lb',east:'rb',bloom:'rt'})[key]
 set('call',prompt?label(prompt)+' · '+action:action)
 set('detail',wind?(g.echo===1?'Second bell':names[g.token])+(g.lock?' · seal '+(g.lock.pos+1):''):rest?(!g.open?'Wait for a catch':g.hot?'Vent heat':g.pollen===100?'Bloom ready':g.counter&&g.target!==0&&g.level>0?'Core vents heat':'Opening'):'')
 const rail=$('line')
 rail.firstChild.style.transform='scaleX('+clamp(g.left/g.dur)+')'
 rail.lastChild.style.width=(wind?clamp(windowFor(g)/g.dur)*100:0)+'%'
 const mark=$('mark')
 if(mark.hidden!==!w.focus)mark.hidden=!w.focus
 if(!mark.hidden){
   const [x,y]=w.screen(w.actor.lamp(g.target))
   mark.style.transform='translate3d('+clamp(x,23,w.width-23)+'px,'+clamp(y,55,w.height-94)+'px,0) translate(-50%,-50%)'
 }
 for(const b of pads){
  const k=b.dataset.key
  b.classList.toggle('cue',!!key&&(k===key||wind&&g.token==='C'&&(k==='west'||k==='east'))&&(flash||rest||g.lesson!==''))
  b.classList.toggle('busy',g.cd>.18&&g.lastMove===k)
  if(k==='bloom'){
   if(b.dataset.charge!==String(g.pollen)){
    b.dataset.charge=g.pollen
    b.querySelector('.pollen').lastChild.setAttribute('stroke-dasharray',g.pollen+' 100')
    b.querySelector('em').textContent=g.pollen>=100?'Bloom':g.pollen+'%'
   }
   b.classList.toggle('ready',g.pollen>=100&&rest&&g.open)
  }
 }
 let card=''
 if(g.status==='ready')card=g.phase?'Phase '+(g.phase+1)+' · '+laws[stage(g)]:g.spec.title
 if(g.status==='shift')card='Seal released'
 if(g.status==='won')card='Freed'
 if(g.status==='lost')card='Hull breached'
 if(link&&g.dur>1)card=g.lock.title+' · break '+count(g.lock.pattern.length,'link')
 set('banner',card);set('lesson',!label||!g.lesson?g.lesson:g.tip===1?'Catch the antlers. Press '+label('south')+' on gold.':g.tip===3?'Red rush. Dodge with '+label('lb')+' or '+label('rb')+'.':g.lesson+'  '+label(['west','north','east'][g.target+1]))
 $('veil').style.opacity=w.p.reduce?'0':String(g.hurt*1.3)
}
