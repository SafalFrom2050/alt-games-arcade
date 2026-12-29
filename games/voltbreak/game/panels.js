import {transit} from './art.js'
import mark from './mark.svg'
import {jobs,labels,districts} from './jobs.js'
import {all,trials,cleared,stars,gear,colours,available,next} from './book.js'
import {tips} from './coach.js'
const two=n=>String(n).padStart(2,'0')
export const clock=n=>{
 const tenths=Math.round(n*10)
 return (tenths>=600?Math.floor(tenths/600)+'m ':'')+(tenths%600/10).toFixed(1)+'s'
}
const count=(n,name)=>n+' '+name+(n===1?'':'s')
const medals=n=>'<span class="medals" aria-label="'+n+' of 3 badges">'+'◆'.repeat(n)+'◇'.repeat(3-n)+'</span>'
const icons={
 close:'M5 3 12 10 19 3 21 5 14 12 21 19 19 21 12 14 5 21 3 19 10 12 3 5Z',
 prev:'m15 2 3 3-7 7 7 7-3 3L5 12Z',next:'m9 2-3 3 7 7-7 7 3 3 10-10Z',
 options:'M2 4h7V2h4v2h9v3h-9v2H9V7H2zm0 7h12V9h4v2h4v3h-4v2h-4v-2H2zm0 7h4v-2h4v2h12v3H10v2H6v-2H2z',
 mute:'M2 9h4l6-6v18l-6-6H2zm12 0 2-2 3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3z',
 sound:'M1 9h5l6-6v18l-6-6H1zM15 6q7 6 0 12l-2-2q5-4 0-8zm4-4q11 10 0 20l-2-2q8-8 0-16z'
}
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const btn=(a,title,css='',attrs='')=>'<button data-act="'+a+'" class="'+css+'" '+attrs+'>'+title+'</button>'
const icon=(a,k,label)=>btn(a,ico(k),'icon','aria-label="'+label+'"')
const row=(...s)=>'<div class="row">'+s.join('')+'</div>'
const primary=(a,label)=>btn(a,label,'primary')
const heading=(over,title,back='home')=>row('<div><small class="kicker">'+over+'</small><h2>'+title+'</h2></div>',icon(back,'close','Back'))
const note=(over,text)=>'<div class="strip"><small class="kicker">'+over+'</small><p>'+text+'</p></div>'
const detail=s=>'<p class="detail">'+s+'</p>'
const badge=(key,n)=>n===1?({wall:'Run one wall',snap:'One perfect release',hook:'One cable release',glide:'One wing landing',kick:'One wall kick',vault:'One fan vault',brush:'One close call',trick:'One air roll',thermal:'Ride one thermal',thread:'One lime thread',stamp:'Collect one stamp'}[key]||labels[key]):labels[key]+' × '+n
const advice={
 wall:'Jump at a striped face and steer into it until your shoes catch.',
 kick:'Run the wall. Release Jump, then tap again near the last two chevrons.',
 hook:'Hold Cable at cyan arrows. Release on lime and hold Wing.',
 snap:'Let go of the cable when the white tick is on lime. Hold Wing after.',
 stamp:'Follow the gold bolts over each roof. Steer back to the middle.',
 trick:'Swipe up from Wing or press Q early in a glide. Land after the roll.',
 thermal:'Hold Wing over the glowing fan to rise.',
 glide:'Keep the wing open for at least a moment before landing.',
 thread:'Cross between the inner lime chevrons of the moving towers.',
 brush:'Jump low over a red panel or skim past its end.',
 vault:'Jump over the red fan. Keep close to the blades.',
 race:'Push forward or hold W for speed. Release the line on lime.',
 land:'Follow the lime takeoff marks and land at the arch.'
}
function instruction(tip,label){
 if(!label)return tips[tip][1]
 const jump=label('south'),line=label('west')
 return ({
   jump:'Press '+jump+' at the yellow arrows when JUMP turns lime. Steer with the left stick.',
   wing:'Hold '+jump+' through takeoff to glide all the way across.',
   cable:'Hold '+line+' at the cyan arrows. Release when the marker turns lime.',
   snap:'Release '+line+' on lime, then hold '+jump+' to open the wing.',
   wall:'Steer into the stripe as you jump. Release '+jump+', then press it again near the end to kick.',
   trick:'Press '+label('east')+' to roll while gliding. Finish your roll before landing.',
   bridge:'Hold '+jump+' at the edge. Release briefly before the red bridge, then hold again underneath.'
 })[tip]||tips[tip][1]
}
export function content(s,label){
 const {book:b,view:v,job:j,run,p,d,tip,returnTo:back,trial,spin,preview,record,fail}=s
 const n=next(b),done=cleared(b),pr=b.prefs
 const valid=districts[d],district=valid[0],id=j.id
 const memory=s.local?'':detail('Session only. This browser could not store progress.')
 const muted=!pr.music&&!pr.sfx
 const audio=icon('mute',muted?'mute':'sound',muted?'Enable audio':'Mute all audio')
 const main='<section class="sheet">'
 let html=''
 switch(v){
   case 'title':return '<section><div class="brand"><h1><img alt="Voltbreak" src="data:image/svg+xml;base64,'+btoa(String.fromCharCode(...new TextEncoder().encode(mark)))+'"></h1><div class="tag">Caelo &nbsp; / &nbsp; Blackout express</div></div><div class="dock">'+memory+
       primary('continue',!done&&!b.check[0]?'First delivery':b.done[47]?'Night rides':'Continue · '+two(n+1))+
       row(btn('map','Lines'),btn('shop','Gear'),audio,icon('options','options','Settings'))+'</div></section>'
   case 'map':{
     const list=trial?trials:jobs.slice(d*6,d*6+6)
     const vote=b.votes[d]
     html=heading(done+' / 48 jobs &nbsp; · &nbsp; '+stars(b)+' ◆',trial?'Night rides':'Line '+two(d+1))+
     (trial?detail('One continuous leg per ride. Clear the first seven to take the all-city lap.'):
     row(icon('prev','prev','Previous line'),'<h3 style="text-align:center">'+district+'</h3>',icon('next','next','Next line'))+transit(d,b)+detail(valid[1]))+
     '<div class="route">'+list.map(k=>{
       const r=b.done[k.id],check=k.trial?null:b.check[k.id]
       return btn('job-'+k.id,'<span class="number">'+two(trial?k.id-47:k.id+1)+'</span><span class="name">'+k.name+'</span>'+
         (check?'<em>'+(check.sector+1)+'/4</em>':r?medals(r.badges):available(b,k.id)?'<em>GO ↗</em>':'<em>Locked</em>'),
         'job '+(r?'done ':'')+(k.id===n?'active':''),available(b,k.id)?'':'disabled')
     }).join('')+'</div>'+
     (!trial&&vote!=null?note(valid[2+vote],valid[4+vote]):'')+
     (!trial&&available(b,d*6+2)&&!available(b,d*6+4)?detail('Clear both mid-line jobs to open the next stop.'):'')+
     row(btn('home','Home'),btn('shop','Gear'),b.done[47]?btn(trial?'map':'trials',trial?'Lines':'Night rides'):btn('continue','Current'))
     break
   }
   case 'brief':{
     const r=b.done[id],ck=j.trial?null:b.check[id],text=badge(j.goal.key,j.goal.n)
     html=heading(j.trial?'Night ride '+(id-47):district+' / '+two(id+1),j.name,'map')+
      note(j.speaker,j.brief)+
      '<div><small class="kicker">'+(j.trial?'Challenge':'Final leg')+'</small><h3 class="yellow">'+text+'</h3></div>'+
      detail(j.id===0?(label?'Press '+label('south')+' to leap. Hold to glide. Use the left stick to steer.':'Tap Jump to leap. Hold to glide. Steering is yours. Tips pause the action on your first delivery.'):advice[j.goal.key])+
      detail('◆ Deliver &nbsp; ◆ '+(j.trial?(j.id===48?'10 stamps':'6 stamps'):j.star.key==='race'?'Race Lo on leg 4':badge(j.star.key,j.star.n))+' &nbsp; ◆ '+(!j.trial&&j.star.key==='clean'?'13 stamps':'Zero retries'))+
      (r?row('<b>'+clock(r.best)+'</b>',medals(r.badges))+(j.trial?'':detail(j.pair.map((name,i)=>(r.paths&(1<<i)?'✓ ':'○ ')+name).join(' &nbsp; / &nbsp; '))):'')+
      (ck&&ck.sector?detail('Checkpoint saved · '+j.pair[ck.branch]+' · '+clock(ck.time)):'')+
      primary('go',ck?'Resume leg '+(ck.sector+1):j.trial?'Ride':'Take the job')+
      row(ck?btn('new','From start'):'',btn('how','Moves'),btn('shop',gear[b.gear][0]+' kit'))
     break
   }
   case 'shop':{
     const n=cleared(b),lock=preview*6>n
     html=heading('Delivery kit','Gear','back')+
      row(icon('gear-prev','prev','Previous gear'),'<h3 style="text-align:center">'+gear[s.kit][0]+'</h3>',icon('gear-next','next','Next gear'))+
      detail(gear[s.kit][1]+(gear[s.kit][2]>n?' Unlock at '+gear[s.kit][2]+' jobs.':''))+
      '<div class="swatches">'+colours.map((name,k)=>btn('colour-'+k,'','swatch','aria-label="'+name+'" aria-pressed="'+(k===preview)+'" style="background-color:'+s.hex[k]+'"')).join('')+'</div>'+
      detail(colours[preview]+(lock?' · Opens at '+preview*6+' jobs':' · Jacket colour'))+
      btn('equip','Equip','primary',lock||gear[s.kit][2]>n?'disabled':'')
     break
   }
   case 'options':html=heading('Local profile','Settings','back')+
     '<div class="stack">'+Object.entries({music:'Music',sfx:'Effects',buzz:'Vibration',reduced:'Reduced motion',guide:'Action hints',ghost:'Best run ghost',left:'Left-handed actions',relaxed:'Slower play'}).map(([k,l])=>btn('option-'+k,l+'<b>'+(pr[k]?'On':'Off')+'</b>','option','aria-pressed="'+pr[k]+'"')).join('')+'</div>'+
     detail('Slower play gives more time for each move. The clock measures game time. Haptics depend on browser support.')+memory+btn('how','Move guide')
     break
   case 'how':html=heading('Courier manual','Moves','back')+note('Steer and sprint','Drag the steering pad to turn. Push up for speed or pull down to brake. Use WASD or arrows on a keyboard.')+
     note('Jump and sail','Tap Jump, Space or left mouse on yellow. Hold to open the wing. Let go to drop. Swipe up on Wing or press Q to roll.')+
     note('Cable','Hold Cable, E or right mouse near cyan arrows. Release when the tick is lime, then hold Wing. Slide from Cable to Wing. For a gold ring, lean hard toward it as you cast. Release on lime for a bonus stamp.')+
     note('Wall and gates','Jump toward the striped wall. Kick near its end by tapping Jump again. Pass between pink strips. Lime chevrons score a precision thread.')+
     detail('P or Escape pauses. R restarts the current leg. Four legs make a job. Your side of the first arch chooses the route. The first completed vote on each line stands.')+btn('back','Got it')
     break
   case 'tip':html='<small class="kicker">Courier school</small><h2>'+tips[tip][0]+'</h2><p>'+instruction(tip,label)+'</p>'+primary('got','Ready')+btn('skip','Turn off tips')
     break
   case 'paused':html=heading(district+' / paused',j.name,'resume')+detail((j.trial?'Night ride':'Leg '+(p.course.sector+1))+' · '+clock(run.time+p.time)+' · '+count(p.score+run.score,'point'))+
     primary('resume','Resume')+row(btn('retry','Retry leg'),btn('how','Moves'))+row(btn('map','Lines'),btn('options','Settings'),audio)+memory
     break
   case 'failed':html=heading(j.name+(j.trial?' / Night ride':' / Leg '+(p.course.sector+1)),s.fault?'One more try':'Missed the roof','map')+
     note(s.fault?badge(j.goal.key,j.goal.n):'Next attempt',fail)+detail('Leg restarts · '+run.tries+' &nbsp; / &nbsp; '+clock(p.time))+
     primary('retry','Retry leg')+row(btn('how','Moves'),btn('relax',pr.relaxed?'Normal pace':'Slow it down'))
     break
   case 'relay':html='<small class="kicker">'+district+' / '+run.sector+' of 4</small><h2>'+(run.sector===1?j.pair[run.branch]:run.sector===2?'Relay live':'Last leg')+'</h2>'+
     (run.sector===1?note((run.branch?'East':'West')+' route chosen',j.i===5?(b.votes[j.district]!=null?'The original vote stands for '+j.pair[b.votes[j.district]]+'. This route still counts toward mastery.':'Clear the job to send power to '+j.pair[run.branch]+'.'):'Replay the first leg to try the '+(run.branch?'west':'east')+' route.'):
     run.sector===3?note(badge(j.goal.key,j.goal.n),advice[j.goal.key]):note('Halfway',advice[j.goal.key]))+
     detail(clock(run.time)+' · '+count(run.score,'point')+' · '+count(run.counts.stamp||0,'stamp'))+memory+
     primary('go','Run leg '+(run.sector+1))+btn('map','Return to lines')
     break
   case 'done':{
     const vote=b.votes[j.district]
     const unlocked=gear.find(k=>k[2]===done)
     html='<span class="kicker">'+(record.pb?'Personal best':'Delivered')+' / '+j.name+'</span><h2>'+(j.i===5?'Line restored':j.trial?'Night express':'Signed for')+'</h2>'+
      '<div class="medals big">'+medals(record.badges)+'</div>'+
      '<div class="ledger"><span>Time</span><b>'+clock(record.time)+'</b><span>Score</span><b>'+record.score+'</b><span>Stamps</span><b>'+(record.counts.stamp||0)+'</b></div>'+
      note(j.speaker,j.outcome)+(j.i===5?detail(districts[j.district][4+vote]):'')+
      (record.first&&unlocked?detail('New gear · '+unlocked[0]):'')+(record.first&&j.i===5&&j.district<7?detail('New jacket · '+colours[j.district+1]):'')+
      primary(id===47||id===55?'credits':'continue',id===47||id===55?'See the city':'Next job')+row(btn('map','Lines'),btn('again','Replay'))
     break
   }
   case 'credits':return '<section><header><small class="kicker">Caelo / First light</small><h2>'+(b.done[55]?'Every roof is home':'The city wakes')+'</h2></header><div class="sheet">'+
      note('Lo',b.done[55]?'You know what the new kids call that turn above the tracks? The Kite. They’re up there waiting for you.':'My badge is yours. Keep the spool. Tomorrow, let’s run for the view.')+
      districts.map((a,i)=>detail('<b class="yellow">'+a[0]+'</b> · '+a[4+(b.votes[i]||0)])).join('')+
      '<p>Eight lines. One city. <b>'+stars(b)+' badges earned.</b></p>'+detail('Voltbreak · An original Alt Games Portal adventure. Music made with OpenAI Sound.')+
      primary('trials',b.done[55]?'Chase records':'Ride the night lines')+btn('home','Home')+'</div></section>'
 }
 return main+html+'</section>'
}
