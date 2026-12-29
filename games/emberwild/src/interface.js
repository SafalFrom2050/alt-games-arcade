import {book,sections,bosses,open,next,finale} from './atlas.js'
import {bond,maxHp,target} from './play.js'
import {intent} from './travel.js'
import {dist,clamp} from './land.js'
import {pages,resolution,controls} from './ledger.js'
import {icon,logo} from './icons.js'
import {ready,valleyAt} from './valleys.js'
function chart(g){
 const {map,val,at}=g
 const X=o=>o.x+62,Y=o=>156+o.z
 return '<svg aria-label="Sanctuary rooms and paths" role="img" class="chart" viewBox="0 7 124 159">'+
 map.edges.map(({a,b})=>'<path d="M'+X(a)+' '+Y(a)+'L'+X(b)+' '+Y(b)+'" stroke="'+(ready(val.done,a)&&ready(val.done,b)?'#e7cb83':'#4d6061')+'" stroke-width="1.5"/>').join('')+
 map.nodes.map(o=>{
  const pos=o===at||val.room===o.i
  return '<g transform="translate('+X(o)+' '+Y(o)+')"><circle r="'+(pos?7.7:6.3)+'" fill="'+(val.room===o.i?'#fff':val.done.includes(o.letter)?'#91ebcd':!ready(val.done,o)?'#8b8b90':o.kind==='secret'?'#dec2ff':'#ffd678')+'"/><text text-anchor="middle" y="2.6" font-size="7" font-weight="800" fill="#172938">'+o.letter.toUpperCase()+'</text></g>'
 }).join('')+'</svg>'
}
const fmt=n=>Math.floor(n/60)+'m '+String(Math.floor(n%60)).padStart(2,'0')+'s'
const $=s=>document.querySelector(s)
const btn=(action,label,kind='',sign='')=>`<button data-do="`+action+`" class="`+kind+`">`+(sign?icon(sign):'')+label+'</button>'
const sm=(action,label,sign,kind='')=>`<button data-do="`+action+`" class="round `+kind+`" aria-label="`+label+`">`+icon(sign)+'</button>'
const heading=(k,h)=>`<small>`+k+`</small><h2 id="headline">`+h+'</h2>'
const no=(x)=>String(x+1).padStart(2,'0')
const action=(name,sign,label,key)=>`<button data-act="`+name+`" id="`+name+`" aria-label="`+label+`">`+icon(sign)+'<span>'+label+'</span><kbd>'+key+'</kbd></button>'
export function ui(d,actions){
 const hud=$('#ui'),page=$('#page')
 let promptSet='',tab=0,mode='title',detail=-1,trail=[],hint='',painted=''
 function choices(g){
  if(g.id===7&&!d.done[8]&&!d.done[13])return btn('go8','West · The ovens','primary','sun')+btn('go13','East · The drowned ward','','dew')
  const id=next(d)
  if(g.id===finale||g.id>finale)return btn('hub','Visit the village','primary','home')
  return btn('go'+id,'Next · '+book[id].name,'primary','play')
 }
 function show(g,name,reset=false){
  const a=book[g.id],id=g.id
  if(reset)trail=[]
  if(['pause','settings','map','journal','help','hub','pageRead','restart','chart'].includes(name)&&mode!==name&&!reset)trail.push(mode)
  mode=name
  document.body.dataset.mode=mode
  document.body.classList.toggle('still',d.quiet);document.body.classList.toggle('contrast',d.contrast)
  document.title='Emberwild · '+(name==='title'?'The borrowed day':a.name)
  actions.clear()
  if(page.open)page.close()
  hud.className=mode
  hud.innerHTML='';page.innerHTML=''
  if(name==='title'){
   hud.innerHTML=`<div class="shadeTop"></div><div class="splash">`+logo+`<div class="begin">`+
    (d.seen[id]?'<small>'+no(id)+' · '+a.name+'</small>':'')+
    (actions.canSave()?'':'<small class="warning">Storage unavailable · session only</small>')+
    btn('begin',d.pending?'Choose the future':d.seen[id]?'Continue':'Begin journey','primary','play')+
    (d.seen[0]?btn('hub','Lantern village','ghost','home'):'')+'</div></div>'+
    '<div class="corner">'+sm('muted',d.muted?'Turn sound on':'Mute',d.muted?'muted':'sound')+sm('settings','Settings','gear')+'</div>'
   return
  }
  if(name==='game'){
   hud.innerHTML=`<div class="bar"><button data-do="journal" id="health" aria-label="Hearts and journal"></button>
    <div class="right">`+sm('map','Trail map','menu')+sm('pause','Pause','pause')+`</div></div>
    <div class="task" role="status"></div><div id="chartButton" hidden>`+sm('chart','Sanctuary chart','menu')+`</div><div class="boss" hidden></div><div class="marker">`+icon('star')+`</div>
    <div class="compass"></div><div class="hint"></div><div id="stick"><i></i></div>
    <div class="pad">`+action('attack','cut','Cut','J')+action('dash','dash','Dash','K')+action('song','song','Song','E')+
    (d.done[3]?action('ride','ride','Ride','R'):'')+
    `</div><div id="duet" hidden><div role="status" id="listen"></div><div id="phrase"></div><div class="keys">`+
    ['dew','leaf','sun'].map((n,i)=>btn('tone'+i,(i+1)+'','key '+n,n)).join('')+
    `</div></div>`
   hint='';painted='';promptSet='';return
  }
  page.className=name
  let content='',back=btn('back','Back','back','back')
  const recall=btn('map','Trail map','','menu')+btn('journal','Journal','','book')
  if(name==='story'){
   content=heading('Chapter '+no(id)+'   /   '+a.who,a.name)+'<p>'+a.story+'</p>'+
   (id===0?'<p class="tip">'+(actions.controller?.()?'Use the left stick to walk.':'Drag to walk, or use WASD.')+' Follow the trail of gold seeds.</p>':'')+
   btn('enter',d.safe[id]?'Return to the trail':'Set out','primary','leaf')
  }
  if(name==='pause'){
   content=heading('Chapter '+no(id)+'  /  '+fmt(g.time),a.name)+'<p>'+intent(g)+'</p>'+
    '<div class="save">'+(actions.canSave()?'Saved on this device':actions.conflict()?'Newer trail in another tab. Return to Title to load it. This run is not saving.':'Storage blocked · session only')+' · '+g.k+' / '+(g.map.end-1)+' clearings</div>'+
    (actions.conflict()?btn('title','Title · Load newer trail','primary','home')+btn('resume','Play without saving'):btn('resume','Resume','primary','play'))+'<div class="pair">'+recall+btn('help','How to play','','help')+btn('settings','Settings','','gear')+
    btn('restart','Restart','','replay')+btn('hub','Village','','home')+'</div>'+(actions.conflict()?'':btn('title','Title screen','ghost'))
  }
  if(name==='restart')content=heading('Restart chapter',a.name)+'<p>Return to the first clearing and reset this run’s clock? Your pages, chapter records and bond stay with you.</p>'+btn('again','Restart chapter','primary','replay')+back
  if(name==='chart'&&g.val){
   const {map,val,at}=g
   content=heading('Sanctuary chart',map.chart.title)+'<p>'+map.chart.legend+'</p><div class="plan">'+chart(g)+'<div>'+
   map.nodes.map(o=>'<span class="'+(o===at?'active':'')+'">'+o.letter.toUpperCase()+' · '+o.name+(o.i===val.room?' ◉':val.done.includes(o.letter)?' ✓':o.kind==='secret'?' ♫':'')+'</span>').join('')+'</div></div>'+
   '<p class="tip">White marks the last safe room. Gold doors are open. A hidden duet waits in the violet room. Touch a sealed door to learn what it needs.</p>'+back
  }
  if(name==='lost'){
   content=heading(a.name,'Catch your breath')+'<p>Sedge curls beside you, a small warm weight. The trail is still here.</p>'+
    '<p class="tip">'+(g.at.in?.mode==='^'?'Lead your turns. Line up before each hoop and steer across the wind.':g.quest?.type==='boss'?'Dash into red attacks just before contact. Sing by the glowing flower when the heart shuts.':'Cut from close range. Dash through danger. Song sends out a protective pulse.')+'</p>'+
    btn('retry','From last clearing','primary','replay')+btn('gentle','Gentle mode · '+(d.gentle?'On':'Off'))+btn('map','Trail map','ghost','menu')
  }
  if(name==='win'){
   const ranks=[3,7,12,17,21,25,29,33,34].includes(id)
   let reward=id===3?'Wildflower mount · Ride is yours':id===21?'Sky mantle · Ride into thermals':id===12?'The west hand returns':id===17?'The east face returns':id===35?'Workshop · Dash cuts':id===36?'Kitchen · One extra heart':id===37?'Glasshouse · One fall shield':id===38?'Kiln · Parry heals':''
   content=heading(ranks?'A season turns':'Chapter '+no(id)+'  /  '+fmt(g.time),id===34?'A place at the table':a.name)+
    '<p>'+a.out+'</p>'+(id===33?'<p>'+resolution[d.ending]+'</p>':'')+
    (id===34?'<p>Years later, if you take the west path at dusk, you’ll hear two whistles. The second one always waits for the first.</p><small>Emberwild  ·  The end</small>':'')+
    (reward?'<p class="reward">'+icon('leaf')+reward+'</p>':'')+
    (id===34?'':'<div class="save">Bond '+bond(d)+'  ·  '+(d.found[id]?'Page recovered':'Hidden page still out there')+'</div>')+choices(g)+btn('map','Trail map','ghost','menu')
  }
  if(name==='choice'){
   content=heading('The last hour','Where will the fire live?')+'<p>The Calendar trembles under Sedge’s paw. He can stay. What will the village wake to?</p>'+
    btn('hearth','Share the hour','primary','sun')+'<p class="tip">Every hearth gives up a little light each evening. The seasons travel together.</p>'+
    btn('open','Leave the rim open','','leaf')+'<p class="tip">Each house keeps its own season. Neighbours will trade warmth and rain.</p>'
  }
  if(name==='settings'){
   content=heading('Emberwild','Settings')+[['muted','Sound',!d.muted],['quiet','Reduced motion',d.quiet],['gentle','Gentle mode',d.gentle],['vibrate','Haptics',d.vibrate],['contrast','Stronger HUD',d.contrast]].map(([k,n,v])=>`<button aria-pressed="`+v+`" data-do="`+k+`">`+n+'<b>'+(v?'On':'Off')+'</b></button>').join('')+
    '<p class="tip">Gentle softens damage and gives more time to reach seals, cross bridges and fly. Haptics depend on device support.</p>'+back
  }
  if(name==='help')content=heading('Field guide','How to play')+controls.map(([key,t])=>'<p><b>'+key+'</b><br>'+t+'</p>').join('')+back
  if(name==='hub'){
   const count=Object.keys(d.done).length
   content=heading('Home   /   '+count+' trails','Lantern village')+
    '<p>'+(d.done[34]?(d.ending==='open'?'Talla is carrying snow to the oven. “For the pear ice,” she says.':'For one breath the lamps go out. Sedge turns every window gold.')+(d.done[38]?' Alder is dozing in the chair.':''):count>=22?'A white branch flowers against the windows. A little girl is leaning out to listen.':count>=8?'The presses turn again. Watch for the hearth tales on your map.':'Moss is repairing the lanterns. Somewhere in the square a kettle whistles back.')+'</p>'+
    '<div class="save">'+['Workshop','Kitchen','Glasshouse','Kiln'].map((n,i)=>d.done[35+i]?'✦ '+n:'◇ '+n).join('  ')+'</div>'+
    btn('go'+(d.pending?33:next(d)),d.pending?'The last hour':book[next(d)].name,'primary','play')+
    '<div class="pair">'+recall+'</div>'+btn('title','Title screen','ghost')
  }
  if(name==='map'){
   let [lo,hi,title]=sections[tab]
   content=heading('Trail map  /  '+(tab+1)+' of '+sections.length,title)+
    '<div class="switch">'+sm('prev','Previous region','back')+'<span>'+Object.keys(d.done).length+' of 39 complete</span>'+sm('next','Next region','play')+'</div>'+
    '<div class="path">'+book.slice(lo,hi+1).map(({id,name})=>{
     const ok=open(id,d)
     const label=d.done[id]?'Best '+fmt(d.memory[id]||0):ok?d.safe[id]?'Saved · '+d.safe[id]:'Open':id===18?'Finish both roads':id===13?'Finish chapter 08':id>=35?'Finish chapter '+no([5,14,23,27][id-35]):'Finish chapter '+no(id-1)
     const duet=ok&&valleyAt(id)?(d.duets[id]?' · Duet ✓':' · Hidden duet'):''
     return `<button data-do="go`+id+`" `+(ok?'':'disabled')+`><em>`+no(id)+'</em><span>'+name+'<small>'+label+duet+'</small></span>'+(d.found[id]?icon('book'):'')+(d.done[id]?icon('check'):'')+'</button>'
    }).join('')+'</div>'+btn('back','Back','back','back')
  }
  if(name==='journal'){
   const n=bond(d),ids=Object.keys(d.found)
   content=heading('Bond '+n,'Nim & Sedge')+'<p class="tip">Pages, chapters and hidden duets bring you closer. '+(n<4?'At bond 4, choose a gift.':n<6?'Bond 6 adds a heart.':n<12?'At 12, Song hits harder.':n<23?'Bond 23 adds one more heart.':'Your hearts burn together.')+'</p>'+
    (n>=4?'<div class="gifts">'+[['dew','Faster dash'],['root','Faster Song'],['flame','Wider cuts']].map(([k,label])=>btn('gift'+k,label,k===d.gift?'chosen':'',k==='flame'?'sun':k==='root'?'leaf':'dew')).join('')+'</div>':'')+
    '<p class="tip">Hidden duets · '+Object.keys(d.duets).length+' of 12</p><p>Folding pages · '+ids.length+' of 39</p>'+ids.map(i=>btn('read'+i,book[i].name,'','book')).join('')+btn('help','Field guide','','help')+back
  }
  if(name==='page'||name==='pageRead'){
   const i=name==='page'?id:detail
   content=heading('Folding page '+no(i),book[i].name)+'<p>'+pages[i]+'</p>'+(name==='page'?'<p class="reward">'+icon('heart')+' Bond '+bond(d)+' · Hearts restored</p>'+btn('resume','Keep exploring','primary','play'):back)
  }
  page.innerHTML='<article>'+content+'</article>'
  page.showModal();page.scrollTop=0
 }
 function handle(k,g){
  if(k==='back'){
   const dest=trail.pop()||'title',prev=trail.slice()
   if(dest==='title'){actions.home();return}
   show(g,dest);trail=prev;return
  }
  if(k==='next'||k==='prev'){tab=(tab+sections.length+(k==='next'?1:-1))%sections.length;show(g,'map');return}
  if(k==='map')tab=sections.findIndex(([lo,hi])=>g.id>=lo&&g.id<=hi)
  if(k.startsWith('read')){detail=+k.slice(4);show(g,'pageRead');return}
  if(k.startsWith('gift')){d.gift=k.slice(4);actions.save();show(g,'journal');return}
  if(['contrast','muted','quiet','gentle','vibrate'].includes(k)){
   d[k]=!d[k];actions.save();show(g,mode);page.querySelector('[data-do="'+k+'"]')?.focus();return
  }
  if(k.startsWith('go')){actions.start(+k.slice(2));return}
  if(k==='again'||k==='retry'){actions.start(g.id,k==='again',true);return}
  if(k==='begin'){
   if(d.cleared&&!d.pending){g.mode='win';g.time=d.memory[d.at]||0;show(g,'win',true);return}
   actions.start(d.pending?33:d.at);return
  }
  if(k==='resume'||k==='enter'){d.seen[g.id]=true;actions.save();g.mode='play';show(g,'game',true);return}
  if(k==='title'){actions.home();return}
  if(k==='open'||k==='hearth'){actions.win(k);return}
  if(k.startsWith('tone')){actions.tone(+k.slice(4));return}
  show(g,k)
 }
 function update(g,render,label){
  if(mode!=='game')return
  let {p,dance:w,quest:q}=g
  const next=label?.('south')||'keys'
  if(promptSet!==next){
   promptSet=next
   hud.classList.toggle('controller',!!label)
   for(const [id,key,pos] of [['attack','J','south'],['dash','K','east'],['song','E','west'],['ride','R','north']]){
    const badge=$('#'+id+' kbd')
    if(badge)badge.textContent=label?label(pos):key
   }
   // The three notes follow the physical left, bottom and right buttons.
   for(const [i,pos] of ['west','south','east'].entries()){
    const key=$('[data-do=tone'+i+']')
    key.lastChild.textContent=label?label(pos):String(i+1)
   }
  }
  const task=intent(g)
  if(hint!==task){$('.task').textContent=hint=task}
  const first=g.id===0&&g.k===0&&!g.quest
  let info=first&&g.t<5.4?(label?'Left stick to walk · '+label('south')+' to cut':'Drag to move  ·  WASD'):g.noteT>0?g.note:g.bridge?.v.mode==='^'?(g.bridge.rings===3?'Perfect flight':g.bridge.rings+' of 3 rings · need '+(d.gentle?1:2)):''
  if(q?.type==='boss')info=''
  $('#chartButton').hidden=!g.val||!!w
  if($('#ride'))$('#ride').hidden=!!g.bridge||!!g.buddy.pin||q?.type==='burrow'
  $('#song').hidden=$('#attack').hidden=!!g.bridge||q?.type==='burrow'
  $('#dash').hidden=g.bridge?.v.mode==='^'
  const sig=[p.hp,maxHp(d),!!p.form,info,w?.i,w?.heard,w?.listen,w?.round,w?.again].join('|')
  if(sig!==painted){
   $('#health').innerHTML=Array.from({length:maxHp(d)},(_,i)=>'<i class="'+(p.hp>i?'full':'')+'">'+icon('heart')+'</i>').join('')
   $('#health').setAttribute('aria-label',p.hp+' hearts · Journal')
   if($('#ride')){$('#ride span').textContent=p.form?'Walk':'Ride';$('#ride').setAttribute('aria-label',p.form?'Walk':'Ride')}
   $('.hint').textContent=info;$('.hint').hidden=!info
   $('#duet').hidden=!w;$('.pad').hidden=!!w;$('#stick').hidden=!!w
   if(w){
    $('#listen').textContent=(w.listen?(w.again?'Listen again':'Sedge sings'):'Your turn')+(q.rounds>1?' · '+w.round+' / '+q.rounds:'')
    $('#phrase').innerHTML=w.notes.map((n,i)=>'<i class="'+(w.listen?(i<w.heard?'lit':''):i<w.i?'ok':i===w.i?'lit':'')+'">'+(w.listen&&i>=w.heard?'·':icon(['dew','leaf','sun'][n]))+'</i>').join('')
   }
   painted=sig
  }
  const b=g.mobs.find(b=>b.boss)
  $('.boss').hidden=!b||!!w
  if(b){$('.boss').textContent=bosses[b.type];$('.boss').style.setProperty('--hp',100*b.hp/b.max+'%')}
  const pointer=render?.pointer,mark=$('.marker'),arrow=$('.compass')
  mark.hidden=arrow.hidden=true
  if(pointer&&render.focus&&!w){
   let [x,y,l]=pointer
   if(dist(p,render.focus)>2.36){
    if(l>0&&x>.078&&x<.921&&y>.21&&y<.777){
     mark.hidden=false;mark.style.left=100*x+'%';mark.style.top=100*y+'%'
    }else{
     let a=Math.atan2((y-.5)*innerHeight,(x-.5)*innerWidth)+(l<0?Math.PI:0)
     arrow.hidden=false;arrow.style.transform='rotate('+(a+Math.PI*.5)+'rad) translateY(-14vmin)'
    }
   }
  }
  $('#dash').classList.toggle('rest',p.cd>.1)
  $('#song').classList.toggle('rest',p.song>.1&&(!q||q.type==='fight'))
 }
 return {show,handle,update,get mode(){return mode}}
}
