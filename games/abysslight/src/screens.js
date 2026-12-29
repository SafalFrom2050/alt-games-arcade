import {icon,titleMark} from './icons.js'
import {seas,charts,nextDive,rigs,unlocked,pad,clock,tasks} from './atlas.js'
import {dist,cos,sin,PI} from './math.js'
import {active,target,nearest,home,hint} from './dive.js'
import {numberOfCrew,imprints,count} from './progress.js'

const btn=(action,word,ic='',style='')=>'<button class="'+style+'" data-do="'+action+'">'+(ic?icon(ic):'')+word+'</button>'
const round=(a,i,title)=>'<button class="round" data-do="'+a+'" aria-label="'+title+'" title="'+title+'">'+icon(i)+'</button>'
const back=(word='Back')=>btn('back',word,'back','plain')
const lin=(k,v)=>'<div class="lin"><span>'+k+'</span><strong>'+v+'</strong></div>'
const eye=s=>'<div class="label">'+s+'</div>'
const grid=(...items)=>'<div class="choices">'+items.join('')+'</div>'
const primary=(action,label,ico='right')=>btn(action,label,ico,'primary')
const tag=(s,cls='')=>'<span class="chip '+cls+'">'+s+'</span>'
function sonarChart(g){
 const b=g.escort||target(g)
 const at=p=>[180+(.34*(p.x-g.x)),93-(p.z-g.z)*.34]
 const circle=(p,r,col,al=.92)=>{
   const [x,y]=at(p)
   return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" opacity="'+al+'"/>'
 }
 const marker=(p,s,c)=>{
   let [x,y]=at(p),u=x-180,v=y-93
   let k=Math.max(1,Math.abs(u)/161,Math.abs(v)/74)
   x=180+u/k;y=93+v/k
   return '<text fill="'+c+'" x="'+x+'" y="'+(y+5)+'">'+s+'</text>'
 }
 let marks=''
 for(const p of g.rocks)marks+=circle(p,p.r*.34,'#486f8d',.76)
 for(const v of g.vents)marks+=circle(v,v.rad*.34,'#e66c5e',.52)
 for(const v of g.danger)marks+=circle(v,13,'#fa5955',.15)+marker(v,'!','#ff9777')
 for(const v of g.air)if(!v.used)marks+=marker(v,'+','#a8ff98')
 if(!g.bonus)marks+=marker(g.extra,'†','#ffe19b')
 if(!g.secret)marks+=marker(g.echo,'◆','#fbb6fe')
 if(g.homeward&&!g.cut&&g.region>=3)marks+=marker(g.shortcut,'◎','#ceffff')
 if(b!==home)marks+=marker(home,'⌂','#6ffdea')
 const to=at(b)
 return '<div class="plotmap"><svg role="img" aria-label="North up chart of your position, targets, air and patrols" viewBox="0 0 360 186"><g stroke="#59b5c8" fill="none" opacity=".33"><path d="M0 93h360M180 0v186"/><circle cx="180" cy="93" r="35"/><circle cx="180" cy="93" r="69"/><circle cx="180" cy="93" r="103"/></g><path d="M180 93L'+to.join(' ')+'" stroke="#ffe5a2" stroke-dasharray="3 4"/>'+marks+marker(b,'◇','#ffdc7d')+'<path fill="white" stroke="#085475" d="M180 82l7 17-7-3-7 3Z" transform="rotate('+g.yaw*180/PI+' 180 93)"/></svg><small>N ↑　 + Air　 ! Patrol　 † Pod　 ◆ Imprint</small></div>'
}
const rangeName=(s,c)=>'Dive '+pad(c.id+1)+' &nbsp; / &nbsp; '+seas[c.region][0]
export function showMenu(mode,g,view,save,blocked){
 const id=view.id,c=charts[id],r=c.region,sea=seas[r],ret=imprints(save),n=count(save)
 const heading=(sub,t)=>eye(sub)+'<h1>'+t+'</h1>'
 const deck=body=>'<main class="veil"><section class="sheet">'+body+'</section></main>'
 const footer=(...items)=>'<footer>'+items.join('')+'</footer>'
 const head=(title,word='Back')=>'<header>'+back(word)+eye(title)+round('settings','gear','Settings')+'</header>'
 const info=blocked?'<p class="warning">Storage unavailable. Keep this tab open to keep your progress.</p>':''
 const on=id=>save.records[id],un=id=>unlocked(id,save)
 const rank=v=>v?'<span class="score">'+icon('check',16)+(v.bonus?icon('crew',16):'')+(v.clean?icon('star',16):'')+(v.secret?icon('gem',16):'')+'</span>':''
 const piece=(a,k,desc,pre='',cls='')=>'<button class="piece '+cls+'" data-do="'+a+'">'+pre+'<span><b>'+k+'</b><small>'+desc+'</small></span>'+icon('right',17)+'</button>'
 const pathName=q=>q.name.split(' ·')[0]
 const repeats=ret.filter(Boolean).length
 switch(mode){
 case 'title':return '<main class="welcome"><div class="brand">'+titleMark+'<div class="tagline">THE SEA REMEMBERS</div></div><div class="corner">'+round('sound',save.options.sound?'wave':'mute',save.options.sound?'Mute':'Unmute')+round('settings','gear','Settings')+'</div><div class="start">'+info+
    (save.mid?primary('resume','Resume dive '+pad(save.mid.id+1),'compass'):n?primary('chart','Continue journey','compass'):primary('intro','Begin descent','compass'))+
    '<div class="sublinks">'+(save.mid?btn('chart','Sea chart','map','plain'):btn('guide','How to fly','guide','plain'))+btn('journal','Logbook','helm','plain')+'</div></div></main>'
 case 'brief':{
   const unique=[...new Set(c.points.map(q=>q.k).filter(k=>k!=='j'&&k!=='Q'))]
   const jobs=unique.map(k=>'<li>'+tag(tasks[k][0])+' '+tasks[k][1]+'</li>').join('')
   const section=id%5===0?'<div class="discovery">'+eye('New equipment · fitted')+'<b>'+sea[2]+'</b> · '+sea[3]+'</div>':''
   const s=save.records[id]
   return deck(head('Mission brief')+heading(rangeName(save,c),c.name)+'<p class="story">'+c.brief+'</p>'+
   (id===0?'<p>Tap <b>Sonar</b> to call into the forest. Push the left stick up to fly. Your lamp reveals survivors and attracts hunters. Near a pod, hold <b>Tether</b> until the ring fills.</p><p>Follow the blue marker back to harbor. Tap your destination to turn toward it.</p>':
   section+'<ul class="jobs">'+jobs+'</ul>')+
   lin('Distress calls',c.crew.split(' / ').map(x=>x.split(' ·')[0]).join(' & '))+
   (s?lin('Best return',rank(s)+' '+clock(s.best)):'')+
   (save.mid?'<p class="warning">Launching replaces the suspended dive. The crew already at harbor stay safe.</p>':'')+
   footer(btn('rig',rigs[save.rig][0],'helm'),primary('launch','Dive in','compass')))
 }
 case 'chart':{
   let idx=view.region
   let lines='',nodes=''
   const points=[[21,138],[82,66],[81,200],[155,137],[222,60],[226,205],[294,131],[345,55]]
   const nm=['Forest','Grave','Crown','Furnace','Drift','Glass','Ash','Names']
   for(let i=0;i<8;i++){
     const [x,y]=points[i]
     for(const from of seas[i][6]){
       const [a,b]=points[from]
       lines+='<path d="M'+a+' '+b+' C'+(a+42)+' '+b+' '+(x-42)+' '+y+' '+x+' '+y+'" stroke="'+(un(i*5)?'#86fff0':'#678997')+'" fill="none" stroke-dasharray="3 4"/>'
     }
     const state=on(i*5+4)?'done':un(i*5)?'available':'locked'
     nodes+='<button aria-label="'+seas[i][0]+'" style="left:'+x/3.68+'%;top:'+y/2.61+'%" class="'+state+(idx===i?' sel':'')+'" data-do="sea-'+i+'"><em>'+(state==='locked'?icon('lock',14):state==='done'?icon('check',14):pad(i+1))+'</em><small>'+nm[i]+'</small></button>'
   }
   // Contour lines around the trench and the folded coast.
   let coast=''
   for(let j=0;j<19;j++){
     let q=j<10?j:j-10
     let d=''
     for(let i=0;i<=64;i++){
       let a=i*PI/32,A=(q+1)*7
       d+=(i?'L':'M')+((j<10?32:310)+A*(1.68*cos(a)+.36*cos(3*a+1.4)+.13*sin(7*a))).toFixed(1)+' '+((j<10?6:247)+A*(1.43*sin(a)+.17*sin(4*a)+.21*cos(1.1*q/10+3*a))).toFixed(1)
     }
     coast+='<path d="'+d+'"/>'
   }
   const plan='<div class="seamap"><svg viewBox="0 0 368 261"><g fill="none" stroke="#5fc8db" opacity=".25">'+coast+'</g>'+lines+'</svg>'+nodes+'</div>'
   const dives=charts.slice(idx*5,idx*5+5).map(q=>'<button class="dive '+(on(q.id)?'done':un(q.id)?'available':'locked')+'" data-do="brief-'+q.id+'" '+(un(q.id)?'':'disabled')+'><em>'+pad(q.id+1)+'</em><b>'+q.name+'</b>'+rank(on(q.id))+icon(!un(q.id)?'lock':'right',16)+'</button>').join('')
   const names=seas[idx][6].filter(i=>!on(i*5+4)).map(i=>seas[i][0])
   return deck(head(n+' / 40 dives','Title')+'<div class="atlas"><div>'+plan+grid(btn('journal','Logbook','guide'),btn('rig','Rig','helm'))+'</div><div class="stations">'+eye('Sea '+pad(idx+1)+(ret[idx]?' · imprint read':''))+'<h1>'+seas[idx][0]+'</h1><p>'+(!un(idx*5)?'Finish '+names.join(' and ')+' to reach this sea.':seas[idx][1])+'</p>'+dives+'</div></div>'+info+
     (save.mid?footer(primary('resume','Resume suspended dive')):save.records[39]?footer(primary('ending','Return to the ending')):''))
 }
 case 'rig':return deck(head('Kestrel · hangar')+heading('Outfit the tug','Flight rig')+'<p>Each sea adds permanent tools. Pick one engine rig for your next dive.</p>'+rigs.map(([n,desc,cost],i)=>piece('equip-'+i,n,count(save)>=cost*5?desc:'Complete '+cost*5+' dives',icon(count(save)<cost*5?'lock':i===save.rig?'check':'helm'),i===save.rig?'active':count(save)<cost*5?'locked':'')).join('')+footer(primary('back','Ready','check')))
 case 'journal':{
   const cards=seas.map((s,i)=>{
     let names=[]
     for(let v of charts.slice(i*5,i*5+5)){
       if(on(v.id)){
         names.push(...v.crew.split(' / '))
         if(on(v.id).bonus)names.push(v.points.at(-1).name)
       }
     }
     return '<details '+(i===view.region?'open':'')+'><summary>'+s[0]+' <small>'+names.length+' safe '+(ret[i]?' ◆':'')+'</small></summary>'+
       '<p>'+(names.join('<br>')||'No crew at harbor yet.')+'</p>'+eye('Lost imprint')+'<p>'+(ret[i]?s[4]+' <strong>'+s[5]+'</strong>':'Change course on any dive here. Find the violet fossil and ping with your lamp off.')+'</p></details>'
   }).join('')
   return deck(head('Kestrel · logbook')+heading(numberOfCrew(save)+' / 91 safe · '+repeats+' / 8 imprints','Voices at harbor')+'<p>Each survivor adds a name to the last transmission. Recover a different imprint in every sea to learn how to send it.</p>'+cards+
     (on(39)?primary('ending','Play the ending'):'')+footer(btn('guide','Field guide','guide'),primary('chart','Sea chart','map')))
 }
 case 'guide':return deck(back()+heading('Field guide','Flying Kestrel')+'<p>Drag the left stick forward to fly or back to reverse. Steer sideways and release to brake. Touch the right arrows to rise or dive. The tug trims depth toward a marked target as you steer.</p>'+
    '<p>Tap the destination to face the next bearing. A small diamond marks a turn past a rock. Open the compass to set a detour. Dock in the blue circle to save everyone aboard.</p>'+
    '<p>Hunters see the lamp and hear fast engines. Go dark and drift behind solid pillars. A ping draws them to where it sounded. During a strike warning, boost across the attack line.</p>'+
    '<p>Rise above red water. Darken the lamp in pollen clouds. Green air gardens give up to 44 seconds. You can rescue the castaway before or after the main objective. The air clock stops while you read a chart.</p>'+
    eye('Keyboard')+lin('Thrust and turn','WASD / arrows')+lin('Rise / dive','R / F')+lin('Sonar / lamp','Space / L')+lin('Tether / boost','Hold E / Shift')+lin('Face target / course','Q / M')+lin('Pause or back','P / Esc')+
    '<p>Use the mouse on the same controls as touch. To open a hatch with one hand, drag the Tether button down. Guided flight adds steering assistance, more air, two hull plates and a slower hunt.</p>'+footer(primary('back','Got it','check')))
 case 'settings':return deck(back()+heading('Kestrel · systems','Settings')+
   [['sound','All sound'],['score','Music'],['effects','Effects'],['vibrate','Haptics'],['motion','Reduce motion'],['relaxed','Guided flight'],['compact','Low graphics']].map(([k,v])=>'<button class="toggle" role="switch" aria-checked="'+save.options[k]+'" data-do="opt-'+k+'">'+v+'<i>'+ (save.options[k]?'On':'Off')+'</i></button>').join('')+
   '<p>Guided flight takes effect next dive. Reduced motion steadies the camera, slows the water and limits flashes. Haptics depend on your device.</p>'+info+footer(btn('guide','Guide','guide'),primary('back','Done','check')))
 case 'pause':return deck(heading('Dive '+pad(g.id+1)+' · paused',g.chart.name)+'<p>'+hint(g)+'</p>'+
    lin('On board',g.found.length?g.found.map(a=>a.split(' ·')[0]).join(', '):'No passengers')+lin('Time in water',clock(g.time))+lin('Air remaining',clock(g.oxygen))+
    grid(primary('resume','Resume','right'),btn('course','Set course','compass'),btn('guide','Field guide','guide'),btn('settings','Settings','gear'),btn('retry','Restart','restart'),btn('chart','Save & exit','map'))+info)
 case 'course':case 'choice':{
    let a=nearest(g),q=active(g)
    const detour=g.homeward?Math.ceil((dist(g,g.extra)+dist(g.extra,home))/5.45)+2:null
    const row=(key,p,ic,n,body)=>piece('plot-'+key,n,Math.round(dist(g,p))+' m · '+body,icon(ic),g.selected===key?'active':'')
    return deck((mode==='choice'?'':back())+heading('Air left · '+clock(Math.max(0,g.oxygen)),mode==='choice'?'One more signal':'Plot a course')+
       (mode==='choice'?'<p>'+g.extra.name.split(' ·')[0]+' is calling. Take the detour or dock with the crew aboard. You can return on a later dive.</p>':sonarChart(g))+
       row('route',g.escort||q,g.homeward?'home':'compass',g.homeward?'Return to harbor':(g.escort||q).name,g.homeward?'About '+Math.ceil(dist(g,home)/5.45)+' s direct':tasks[q.k][1])+
       (g.escort||g.charge?'':(!g.bonus?row('extra',g.extra,'crew','Rescue '+pathName(g.extra),detour?'About '+detour+' s via pod to harbor':'Extra passenger'):'')+
         (g.homeward&&g.region>=3&&!g.cut&&g.hull>=2?row('shortcut',g.shortcut,'tow','Glass shortcut','Winch through a prism to skip to '+Math.round(dist(g.exit,home))+' m from home. Costs one hull plate.'):'')+
         (!g.secret?row('echo',g.echo,'gem',ret[g.region]?'Imprint already read':'Find a lost imprint','Sound it in darkness'):'')+
         (a?row('air',a,'air','Air garden','Restore up to 44 s'):''))+
       '<small>Times assume direct cruising. Allow extra air for obstacles and hunters.</small>')
 }
 case 'lost':return deck(heading(rangeName(save,g.chart),g.result==='air'?'Out of air':'Hull breached')+'<p class="story">'+(g.result==='air'?'The emergency float brought Kestrel back empty. The pods are still sending.':'The reserve float caught the tug. Your crew are still in their pods.')+'</p>'+lin('Last warning',g.cause||'Return failed')+'<p>'+(g.result==='air'?'Take a green garden detour before heading home. Guided flight adds 60% more air.':'Cut the lamp and coast behind a pillar. Boost across the warning line before the jaws close.')+'</p>'+grid(primary('retry','Try again','restart'),btn('settings','Settings','gear'),btn('chart','Sea chart','map'),btn('guide','Guide','guide')))
 case 'won':{
    const first=un(g.id+1)&&!on(g.id+1)?charts[g.id+1]:null
    const t=g.stats,stars=g.found.map(v=>'<div class="lineName">'+icon('check',16)+v+'</div>').join('')
    const ending=g.id===39
    return deck(heading('At harbor · '+clock(g.time),ending?'Every name':'Crew safe')+'<p class="story">“'+g.chart.quote+'”</p>'+stars+
      '<div class="medals">'+tag(t.hits?t.hits+' hits':'★ Clean hull')+tag(t.scare?t.scare+' alerts':'Silent running')+tag(g.bonus?'Castaway safe':'Extra call open')+'</div>'+
      (g.secret?'<div class="discovery">'+eye('Recovered imprint')+seas[g.region][4]+'</div>':'')+
      (g.id%5===4&&!ending?'<p>'+seas[g.region][5]+'</p>':'')+
      (view.newRig?'<p>New rig available · '+view.newRig+'</p>':'')+info+
      footer(btn('chart','Sea chart','map'),ending?primary('ending','The signal'):first&&first.id===g.id+1&&g.id%5!==4?primary('brief-'+first.id,'Next dive'):primary('journal','Logbook','guide')))
 }
 case 'ending':{
   const total=numberOfCrew(save),chorus=repeats===8
   if(!view.final){
     return deck(heading('The heart of the sea','A single call')+'<p class="story">“Iris can take us home,” Maris says. “Or we can build a harbor here, far from the fault.”</p><p>The transmitter hangs silent. A burst that calls the whole fleet at once would split the nursery.</p>'+
       piece('end-harbor','Stay with Iris','Turn the transmitter into a reef.','☽')+piece('end-crossing','Ride out in silence','Leave a beacon behind for the missing.',icon('compass'))+
       (chorus?piece('end-chorus','Send each name','Eight imprints reveal a safe frequency.',icon('gem'),'active'):'<p>'+repeats+' of 8 imprints · A third answer waits in the logbook.</p>')+btn('journal','Logbook','guide','plain'))
   }
   const names=charts.flatMap(v=>on(v.id)?[...v.crew.split(' / '),...(on(v.id).bonus?[v.points.at(-1).name]:[])]:[]).map(a=>a.split(' ·')[0])
   if(!view.skip)return '<main class="film"><div>'+eye('Transmission · '+total+' names')+'<h1>'+(view.final==='chorus'?'One name at a time.':view.final==='harbor'?'At first light.':'The way opens.')+'</h1></div>'+btn('names','Read the ending','right','plain')+'</main>'
   const [title,story]={
    harbor:['A light to return to','We plant the mast on the seabed. A year later it is green to the very tip. Kestrel goes out each dawn, with a young ray on either side.'],
    crossing:['The quiet crossing','Iris takes the line in her mouth. We wake beneath our own sun. On our radios, a soft ping comes back from the beacon. We have a way back.'],
    chorus:['A sea of names','In the spaces between heartbeats, we send one name at a time. Home answers just as gently. The windows of the inverted city fill with light. Iris and her calves swim on.']
   }[view.final]
   return '<main class="epilogue"><article>'+heading(total+' voices · '+repeats+' imprints',title)+'<p>'+story+'</p><div class="creditNames">'+names.join(' · ')+'</div>'+footer(btn('ending','Choose again','restart'),primary('chart','Keep diving','map'))+'</article></main>'
 }
 }
 return ''
}
