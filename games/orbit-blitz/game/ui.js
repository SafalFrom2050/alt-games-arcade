import {icon,logo} from './icons.js'
import {lessons} from './school.js'
import {roster,sets,courts,twists,styles} from './rules.js'
import {feats,clubs,level,fixture,chapters,medalCount,unlocked,unlockText,tasks,routeCount} from './cup.js'
const name=i=>roster[i][0]
const stars=n=>'<span class="stars" aria-label="'+n+' medals">'+'★'.repeat(n)+'<em>'+'★'.repeat(3-n)+'</em></span>'
export const button=(key,text,cls='',glyph='',extra='')=>`<button class="${cls}" data-do="${key}" ${extra}>${glyph?icon(glyph):''}${text}</button>`
const tiny=(key,glyph,label,cls='')=>button(key,'','tiny '+cls,glyph,'aria-label="'+label+'" title="'+label+'"')
const tag=t=>`<div class="tag">${t}</div>`
const para=t=>`<p>${t}</p>`
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
const choice=(id,label,value)=>`<div class="choice"><div>${tag(label)}<strong>${value}</strong></div><div>${tiny(id+':-1','less','Previous '+label)}${tiny(id+':1','more','Next '+label)}</div></div>`
const badge=(glyph,label,desc,lit=false)=>`<div class="award ${lit?'lit':''}">${icon(glyph)}<div><b>${label}</b><small>${desc}</small></div></div>`
const nav=(title,back='back',right='')=>`<header>${tiny(back,'back','Back')}<h2>${title}</h2>${right}</header>`
const wrap=(content,cls='')=>`<section class="shell ${cls}"><div class="sheet">${content}</div></section>`
const sheet=(title,body,foot='',cls='',right='',back)=>wrap(nav(title,back,right)+'<article>'+body+'</article>'+(foot?'<footer>'+foot+'</footer>':''),cls)
const call=(key,title,glyph='next')=>button(key,title,'hot',glyph)
const versus=(s,game)=>`<div class="versus"><div>Sparks<small>${(s.squad??game.r.squad).map(name).join(' + ')}</small></div><i>VS</i><div>${s.rival}<small>${s.rivals.map(a=>(s.drill==null&&(s.echoes?.includes(a)??game.echo(a))?'✧ ':'')+name(a)).join(' + ')}</small></div></div>`
const echoNote=(g,s)=>s.rivals.some(id=>g.echo(id))?para('✧ Luma remembers every player. A violet echo takes a recruit’s old place.'):''
export function home(g){
 const n=level(g.r),count=medalCount(g.r)
 return `<section class="home">
 <header>${tiny('guide','help','How to play')}${button('school','<span>Drills</span>','tiny drills','bolt','aria-label="Skill school" title="Skill school"')}${tiny('awards','medal','Medals and career')}<div class="spacer"></div>${tiny('mute',g.r.prefs.mute?'mute':'sound',g.r.prefs.mute?'Unmute':'Mute')}${tiny('options','settings','Settings')}</header>
 ${logo()}
 <div class="homefoot">
 <div class="row quick">${call('instant','Quick play','play')}${tiny('quick','settings','Match setup','hot setup')}</div>
 <div class="row">${button('cup','Wake Cup'+(n>0?'<small>'+n+' / 64</small>':''),'cup','cup')}${button('team','Squad','','team')}</div>
 ${g.storage.stored?'':tag('Session only · saving unavailable')}
 </div></section>`
}
const swatches=['#6affe3','#ffbf67','#ff7249','#aeabff','#dcff68','#fe6dca','#69cfff','#ffd345']
function globe(i,done){
 const col=swatches[i],orb='orb'+i,tilt=[-29,18,4,-36,32,12,24,-31][i]
 return '<svg viewBox="0 0 64 60" aria-hidden="true"><defs><radialGradient id="'+orb+'" cx=".28" cy=".23" r=".8"><stop stop-color="#fff"/><stop offset=".44" stop-color="'+col+'"/><stop offset=".93" stop-color="'+col+'"/><stop offset="1" stop-color="#592299"/></radialGradient></defs><g transform="rotate('+tilt+' 32 30)"><circle cx="32" cy="30" r="20" fill="url(#'+orb+')"/><path d="M13 25 Q32 33 51 25 M14 37 Q32 45 50 37" stroke="#fff8" stroke-width="3" fill="none"/><path d="M12 27C-18 44 82 40 52 27" fill="none" stroke="'+(done?'#fff299':'#e4faff')+'" stroke-width="3"/><circle cx="9" cy="14" r="3" fill="'+col+'"/></g><text x="32" y="35" text-anchor="middle" font-size="20" fill="#181037" font-weight="1000">'+(done?'✓':i+1)+'</text></svg>'
}
function cupMap(g){
 const n=level(g.r),stage=g.stage,from=stage*8
 let list=''
 for(let j=0;j<8;j++){
  const i=from+j,f=fixture(i),locked=i>n
  const k=g.r.records[i],alt=g.r.records[i+'b'],current=n===i
  let label=`<span class="index">${j===7?icon('cup'):String(i+1).padStart(2,'0')}</span><span>${f.title}${f.split?'<small>or '+fixture(i,true).title+'</small>':''}</span>${locked?icon('lock'):k||alt?stars(Math.max(k?.stars||0,alt?.stars||0)):icon('more')}`
  list+=button('fixture:'+i,label,'fixture '+(j===7?'champ ':'')+(current?'active':''),'',locked?'disabled':'')
 }
 return sheet('Wake Cup',`<div class="shelf" style="--sun:${swatches[stage]}">
 ${choice('stage','League '+(stage+1)+' of 8',chapters[stage][0])}
 <div class="progress">${chapters.map((c,i)=>button('stageAt:'+i,globe(i,n>=8*i+8),(i===stage?'now ':'')+(n>=8*i+8?'done':''),'','aria-label="'+c[0]+'"')).join('')}</div>
 ${tag(courts[stage][0]+'  •  '+(n>=from+8?'Won · '+chapters[stage][4]:'Beat '+chapters[stage][1]))}
 </div><div class="fixtures">${list}</div>`,
 pair(button('team','Squad','','team'),call('current',n===64?'Finale':'Next game')),'map',button('awards',countText(g.r),'scorechip'))
}
const countText=r=>medalCount(r)+' ★'
function brief(g){
 const f=fixture(g.pick,g.alt),[league,captain,open]=chapters[f.arena],final=f.leg===7
 const branch=f.split?'<div class="paths">'+[false,true].map(alt=>{
  let v=fixture(g.pick,alt),record=g.r.records[g.pick+(alt?'b':'')]
  return button('branch:'+Number(alt),v.title+(record?stars(record.stars):''),alt===f.alt?'active':'')
 }).join('')+'</div>':''
 const medals=badge('medal','Bonus medals',tasks[f.task][0]+' · Win by three',true)
 return sheet(final?'League final':'Match '+(g.pick+1),`
 ${tag(league+'  /  '+f.seconds+' sec')}
 ${f.split?'<h1>Choose a route</h1>'+branch:'<h1>'+f.title+'</h1>'}
 ${!f.leg?'<blockquote>'+open+'</blockquote>':''}
 ${versus(f,g)}
 ${para(f.text)}
 ${f.i===63?badge('cup','Required to lift the cup','Win and score a goal within 4s of a completed pass.',true):''}
 ${badge('aim',courts[f.arena][0]+' · '+twists[f.rule][0],courts[f.arena][2]+' '+twists[f.rule][1])}
 ${badge('bolt',styles[f.style][0],styles[f.style][1])}
 ${medals}${echoNote(g,f)}
 `,pair(button('team','Squad','','team'),call('kickoff','Kick off')),'brief',tiny('guide','help','Controls'))
}
function squad(g){
 const id=g.view,r=g.r,k=r.squad.indexOf(id),ready=unlocked(r,id)
 const tags=['Pace','Shot','Curl'],values=roster[id].slice(3,6).map((n,i)=>Math.round(n*[10,80,67][i]))
 const slots=[0,1].map(i=>button('slot:'+i,tag(i?'Wing':'Lead')+name(r.squad[i]),g.slot===i?'active':'')).join('')
 return sheet('Squad',`<div class="slots">${slots}</div>
 ${choice('view','Star '+(id+1)+' / 12',name(id))}
 <div class="meters">${values.map((v,j)=>'<span>'+tags[j]+' <b>'+v+'</b><i style="--w:'+v+'%"></i></span>').join('')}</div>
 ${badge('bolt',roster[id][1],roster[id][2],true)}
 ${choice('tactic','Tactic',sets[r.tactic][0])}
 ${para(sets[r.tactic][1])}`,
 (ready?button('sign',k===g.slot?'In lineup':k>=0?'Swap sides':'Pick '+name(id),'hot','team',k===g.slot?'disabled':''):button('cup',unlockText(id),'','lock'))+button('back','Done','mint','check'),'squad')
}
function school(g){
 const rows=lessons.map(([n,goal],i)=>button('drill:'+i,'<span class="index">0'+(i+1)+'</span><span>'+n+'<small>'+goal+'</small></span>','fixture '+(g.r.school&(1<<i)?'active':''),g.r.school&(1<<i)?'check':'play')).join('')
 return sheet('Skill school',tag('Pip + Koa · 24 seconds each')+para('Try a single play against the Academy. Each goal resets the drill until you nail it or time runs out.')+rows,button('guide','Controls','','help')+call('instant','Play now'))
}
function report(g){
 const f=g.m.spec,drill=f.drill,ok=g.m.paid.win
 return sheet(ok?'Nailed it!':'Try again',tag('Skill school · '+(drill+1)+' / 7')+'<h1>'+f.title+'</h1>'+badge(ok?'medal':'aim',f.goal,ok?'Challenge complete':f.tip,true)+button('academy','All drills','quiet','map'),pair(button('restart','Retry','','retry'),ok&&drill<6?call('drill:'+(drill+1),'Next drill'):call('instant','Quick play')),'','','academy')
}
function quick(g){
 const s=g.quickSpec(),q=g.quick
 return sheet('Quick play',`${versus(s,g)}
 ${choice('venue','Arena',courts[s.arena][0])}${para(courts[s.arena][2])}
 ${choice('rival','Rivals',s.rival)}${choice('level','Skill',['Rookie','League','Pro','All-star'][q.level])}
 ${choice('rule','Rule',twists[s.rule][0])}${para(twists[s.rule][1])}
 ${choice('duration','Clock',s.seconds+' seconds')}${echoNote(g,s)}`,
 pair(button('team','Squad','','team'),call('kickoff','Kick off')),'quickMenu',tiny('guide','help','Controls'))
}
function awards(g){
 const r=g.r
 return sheet('Clubhouse',`${tag('Played here  /  '+r.matches+' matches')}
 <div class="totals"><b>${r.wins}<small>Wins</small></b><b>${r.goals}<small>Goals</small></b><b>${routeCount(r)}/80<small>Routes</small></b><b>${medalCount(r)}<small>Medals</small></b></div>
 <h2>Badges · ${r.badges.length} / 12</h2>
 ${feats.map(([name,desc],i)=>badge(r.badges.includes(i)?'medal':'lock',name,desc,r.badges.includes(i))).join('')}
 <h2>League collection</h2>
 ${chapters.map(([league,,,,reward],i)=>badge('cup',league,level(r)>=8*i+8?reward+' · '+name(chapters[i][5])+' joined':'Complete all eight matches',level(r)>=8*i+8)).join('')}
 ${para('Progress stays in this browser at this address. A local file and the loopback server have separate careers.')}`,
 button('cup','Wake Cup','hot','cup'))
}
function options(g){
 const p=g.r.prefs
 return sheet('Settings',`${tag('Sound & touch')}
 ${[['mute','All sound'],['music','Music'],['fx','Effects & crowd'],['rumble','Vibration'],['motion','Reduce motion'],['replay','Instant replays'],['relaxed','75% match speed']].map(([k,s])=>{
 const active=k==='mute'?!p[k]:p[k]
 return button('opt:'+k,s+'<strong>'+(active?'On':'Off')+'</strong>','option '+(active?'on':''),'','aria-pressed="'+active+'"')
 }).join('')}
 ${para('Slower matches give you more time to steer and aim. All medals remain available.')}
 ${para('Reduced motion steadies the camera, limits celebrations and skips automatic replays. Your device setting also applies.')}
 ${para(g.storage.stored?'Your career saves on this device.':'Storage is unavailable. Progress lasts for this session.')}
 ${button('credits','Credits','quiet')}`,call('back','Done','check'))
}
function guide(){
 return sheet('How to play',`${tag('2 on 2  ·  Sparks attack ↑')}
 <h1>Follow the gold ring</h1>
 ${para('You control the gold triangle. Pass to the cyan diamond and you take over. The red pair defend the far net. Most points wins, then sudden death if tied.')}
 ${badge('bolt','Run & burst','Drag open turf or use WASD or arrows. Dash with L or Shift. Wait for the ring to refill.',true)}
 ${badge('boot','Finish','Tap Shoot or Space near goal. Hold for power and release. Drag sideways to pick a post. Use left or right on keys.',true)}
 ${badge('aim','Bank & bend','Drag until Bank appears or hold Q / E as you shoot to bank. Drag up or down or press V / C to curl. The dotted line predicts the ball before any interception.',true)}
 ${badge('pass','Lead a teammate','Tap Pass or K. Drag sideways to lead. Hold briefly or flick up for a high chip past a marker.',true)}
 ${badge('team','Defend','Tap Switch or K to defend with your partner. Run into a pass to cut it out. Tackle or Space lunges at the ball. Dash and tackle share recovery.',true)}
 ${badge('star','Ride gravity','Violet pulls. Pink pushes. Shoot through a bright core to kick the ball up. The dotted outer ring is the bonus zone.',true)}
 ${para('Use P or Escape to pause. On a mouse, drag turf to move, right-click to pass, middle-click to dash, or press the on-screen buttons.')}
 ${para('Eight leagues, eight beats. Pick either route at forks and revisit the other for medals. A win earns one, the bonus challenge and a three-point margin add another each.')}`,call('back','Got it','check'))
}
function pause(g){
 const s=g.m.spec
 return sheet('Time out',tag(courts[s.arena][0]+' · '+twists[s.rule][0]+(g.r.prefs.relaxed?' · 75% speed':''))+versus(s,g)+para(twists[s.rule][1])+
 choice('tactic','Live tactic',sets[g.r.tactic][0])+para(sets[g.r.tactic][1])+
 pair(button('guide','How to play','','help'),button('options','Settings','','settings'))+
 pair(button('restart','Restart','','retry'),button('exit','Leave match','','back')),call('resume','Resume','play'),'pause')
}
function result(g){
 const m=g.m,f=m.spec,r=m.paid,career=f.i!=null,s=m.stats[0]
 const failed=f.i===63&&!s.links
 const title=r.win?(career?(f.leg===7?'League won!':'Victory!'):'Sparks win!'):failed?'One more link':'Full time'
 const advice=failed?'Win and score within four seconds of a pass. Watch the link timer.':f.i===55?'Try Tavi with Fenn or Zig. Burst up the wing and bank a shot for two points.':f.i===62?'Try Hunt with Bram or Tavi. Cut out the return pass, then tap Shoot early.':s.passes===0?'Try a chip over the first defender. Hold Pass, then shoot on the next touch.':s.saves===0?'Try Anchor. Leave your partner in goal and close down the shooter.':'Try to beat the keeper with a bank. Drag your shot all the way sideways.'
 const stats=['Shots','Passes','Steals','Saves','Links']
 return sheet(title,`${tag((career?f.title:'Quick play')+'  ·  '+(m.overtime?'Golden goal':courts[f.arena][0]))}
 <div class="finalscore">${m.score[0]} <i>–</i> ${m.score[1]}</div>
 ${versus(f,g)}
 ${career&&r.win?'<div class="prize">'+stars(r.stars)+'</div>':''}
 ${r.win?(r.recruits.length?badge('team',r.recruits.join(' & ')+' joined','Available in your squad',true):''):para(advice)}
 ${r.fresh.map(a=>badge('medal',a,'Badge unlocked',true)).join('')}
 <div class="counts">${stats.map(x=>'<div><b>'+m.stats[0][x.toLowerCase()]+'</b>'+x+'<b>'+m.stats[1][x.toLowerCase()]+'</b></div>').join('')}</div>
 ${career?para('Bonus · '+tasks[f.task][0]+' / Win by three'):''}
 ${g.highlight?button('watch','Watch highlight','quiet','film'):''}
 ${button('exit','Home','quiet','back')}`,
 r.win&&career?pair(button('restart','Rematch','','retry'),call('next',f.leg===7?'Ceremony':'Next game')):pair(button(career?'team':'quick',career?'Squad':'Setup','',career?'team':'settings'),call('restart','Rematch','retry')),'result','','exit')
}
export function menu(g){
 switch(g.mode){
  case 'home':return home(g)
  case 'cup':return cupMap(g)
  case 'brief':return brief(g)
  case 'team':return squad(g)
  case 'quick':return quick(g)
  case 'school':return school(g)
  case 'options':return options(g)
  case 'awards':return awards(g)
  case 'guide':return guide()
  case 'pause':return pause(g)
  case 'result':return g.m.spec.drill!=null?report(g):result(g)
  case 'credits':return sheet('Orbit Blitz',tag('Alt Games Portal')+para('A local 2v2 sport on the shell of Luma. Created for Safal with original Blender athletes, stadiums and the Sunseed.')+para('Original instrumentals by OpenAI Sound · Lift, Comets, Rally and Perigee. Crowd recorded with Sound. Match effects by Web Audio.')+para('Thanks to the fans who stayed quiet for one beat.'),call('back','Return','back'))
  case 'ending':{
   const n=g.chapter,[league,,,end,reward]=chapters[n]
   const all=g.r.records['2b']&&g.r.records['5b']&&routeCount(g.r)===80
   return wrap(`<article>${tag(league+' · '+(n+1)+' / 8 beats')}<h1>${reward}</h1><blockquote>${end}</blockquote>${n===7?para(all?'Both roads from every world are full. Luma invites everyone up for an encore.':'The Sparks raise the Wake Cup. Luma keeps the alternate roads open for an encore.'):''}</article><footer>${n===7?pair(button('awards','Career','','medal'),call('cup','Revisit')):call('continue','Sail to '+courts[n+1][0])}</footer>`,'end')
  }
 }
}
export function hud(g){
 const label=g.pad?.label
 const s=g.m.spec
 const action=(k,s,t)=>`<button data-control="${k}" id="${k}" aria-label="${t}">${icon(s)}<b>${t}</b></button>`
 return `<section id="hud">
 <div data-control="move" id="move"></div>
 <div id="score"><b id="left">0</b><strong id="clock"></strong><b id="right">0</b></div>
 <div id="state"></div>${tiny('pause','pause','Pause match')}
 <div id="base"><div id="stick"></div></div>
 <div id="actions">${action('pass','pass','Pass')}${action('dash','bolt','Dash')}${action('shoot','boot','Shoot')}</div>
 <div id="aim"></div><div id="edge"></div>
 <div id="callout"><div id="shout"></div><div id="small"></div></div>
 <div id="intro" class="${s.tip?'lesson':''}">${tag(s.i!=null||s.drill!=null?s.title:courts[s.arena][0])}<strong>${s.goal||(s.away?'Defend the blue goal':'Attack the red goal&nbsp;↑')}</strong>
 <span>${s.tip||(label?'Left stick to run · '+label('west')+(s.away?' tackle':' shoot'):s.away?'Drag to run · Tap Tackle':'Drag to run · Tap Shoot')}</span><small>${s.tip?'':label?label('south')+' pass · '+label('east')+' dash · Right stick to aim':'WASD · Space · K · Shift'}</small></div>
 ${button('skip','Skip','skip','skip','id="skip"')}
 </section>`
}
