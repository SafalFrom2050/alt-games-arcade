import {icon} from './icons.js'
import {clock,pad,isPod} from './atlas.js'
import {target,hint,home} from './dive.js'
import {projection} from './scene.js'
import {dist,abs,sin,cos,PI,angle,turn,clamp,min,max,hypot} from './math.js'
import {range} from './dive.js'
const control=(key,label,ic,act='hold')=>'<button id="'+key+'" data-'+act+'="'+key+'" aria-label="'+label+'">'+icon(ic,23)+'<small>'+label+'</small></button>'
export function cockpit(){
 return `<main id="hud">
 <div class="hudtop"></div>
 <div id="tanks"><div>${icon('air',16)}<b id="air"></b><span id="hp"></span></div><div class="meter"><i id="airfill"></i></div></div>
 <div class="tools"><button data-do="course" aria-label="Plot course">${icon('map')}</button><button data-do="pause" aria-label="Pause">${icon('pause')}</button></div>
 <button data-do="focus" id="destination" aria-label="Turn toward destination"><span id="bearing">${icon('compass',18)}</span><b id="dest"></b><small id="meters"></small></button>
 <div id="task" role="status"></div>
 <div id="marker"><span class="target"></span><i></i><em></em></div>
 <div id="radar"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
 <div id="message" aria-live="polite"></div><div id="danger" role="alert"></div>
 <div id="stats"></div>
 <div id="steer" data-hold="stick"><div id="joy"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="1 7.2"/><path d="M44 14l6-6 6 6M44 86l6 6 6-6M86 44l6 6-6 6M14 44l-6 6 6 6" stroke="currentColor" stroke-width="2" fill="none"/></svg><div id="knob"></div></div><small>THRUST</small></div>
 <div class="action">
 ${control('sonar','Sonar','sonar','tap')}${control('light','Lamp','light','tap')}${control('tether','Tether','tow')}${control('boost','Boost','boost')}
 </div><div id="depth">${control('rise','Rise','up')}${control('sink','Dive','down')}</div>
 <div id="wake"><b></b><small></small></div><div id="edge"></div></main>`
}
export function instruments(g,cam,keys,padLabel){
 const hud=document.getElementById('hud')
 if(!hud)return
 const el=id=>document.getElementById(id)
 const w=innerWidth,h=innerHeight
 const p=g.escort||target(g),d=dist(g,p),b=g.way||p
 const near=d<range(g,p.k),onset=!g.id&&g.reveal<4.6
 const intro=!g.started
 const text=(id,s)=>{let a=el(id);if(a.textContent!==s)a.textContent=s}
 const visible=(node,b)=>{if(node.hidden!==!b)node.hidden=!b}
 const show=(id,b)=>visible(el(id),b)
 const warn=g.oxygen<dist(g,home)/5+26
 hud.classList.toggle('low',warn)
 hud.classList.toggle('onset',onset)
 hud.classList.toggle('intro',intro)
 text('hp','◆'.repeat(g.hull)+'◇'.repeat(g.maxHull-g.hull))
 text('air',clock(max(0,g.oxygen)))
 el('airfill').style.transform='scaleX('+Math.round(1000*g.oxygen/g.tank)/1000+')'
 text('dest',intro?'First contact':p.name.split(' ·')[0])
 text('meters',intro?'':Math.round(d)+' m')
 text('task',intro?(padLabel?'Sonar · '+padLabel('south')+' to begin':'Tap Sonar to begin'):hint(g,p))
 let col=p.k==='O'?'#6efcff':p.k==='A'?'#b2ff7f':p.k==='E'?'#ffa0e6':g.way?'#a3faff':'#ffda71'
 const delta=turn(angle(g,b)-g.yaw)
 hud.style.setProperty('--signal',col)
 const mark=el('marker')
 let [X,Y,Z]=projection(cam,b.x,b.y,b.z)
 let off=Z<1||abs(X)>.8||abs(Y)>.52
 if(Z<1){X=delta<0?-1:1;Y=.08}
 const px=clamp(.5+X*.5,.105,.895)*w
 const guard=(px>w*.56||px<w*.36)&&h<760?.515:.615
 const py=clamp(.5-Y*.5,min(.41,123/h),guard)*h
 mark.style.transform='translate('+Math.round(px*4)/4+'px,'+Math.round(py*4)/4+'px)'
 if(off)mark.style.setProperty('--pointer',Math.atan2(-Y,X)+'rad')
 mark.classList.toggle('off',off)
 mark.classList.toggle('detour',!!g.way)
 const label=g.way?'Bend':abs(b.y-g.y)>4?(b.y>g.y?'↑ ':'↓ ')+Math.round(abs(b.y-g.y))+' m':off?Math.round(d)+' m':''
 const em=mark.querySelector('em')
 if(em.textContent!==label)em.textContent=label
 show('marker',g.started&&!onset&&d>4)
 const wrong=isPod(p.k)||'CLK'.includes(p.k)?!g.light:'DBHEX'.includes(p.k)&&g.light
 for(const k of ['tether','light','sonar']){
    let lit= k==='tether'?near&&!wrong&&'PMFQWBXTK'.includes(p.k)&&(p.k!=='X'||g.pingAge>=1.8)&&(p.k!=='K'||g.hull>=2):
      k==='light'?near&&wrong||isPod(p.k)&&d<28&&!g.light:
      intro||near&&'RJLHE'.includes(p.k)&&!wrong&&(!g.harmonic||g.second>=1.35)
    el(k).classList.toggle('ask',!!lit)
 }
 el('light').classList.toggle('lit',g.light)
 if(el('light').getAttribute('aria-pressed')!==String(g.light))el('light').setAttribute('aria-pressed',String(g.light))
 const lamp=el('light').querySelector('small')
 if(lamp.textContent!==(g.light?'Lamp on':'Dark'))lamp.textContent=g.light?'Lamp on':'Dark'
 el('boost').style.setProperty('--energy',g.boost*360+'deg')
 el('boost').classList.toggle('empty',g.boostDelay>0)
 el('sonar').classList.toggle('empty',g.pingAge<.86)
 let pr=p.k==='W'?g.tension:p.k==='H'&&g.harmonic?clamp(g.second/2.85):g.hold
 el('tether').style.setProperty('--link',pr*360+'deg')
 show('wake',pr>0||g.harmonic)
 if(pr>0||g.harmonic){
   el('wake').firstChild.style.width=pr*100+'%'
   const label=g.harmonic?g.second>=1.35?'PING NOW':'Listen…':p.k==='W'?'Pull back':Math.round(pr*100)+'%'
   if(el('wake').lastChild.textContent!==label)el('wake').lastChild.textContent=label
 }
 el('wake').classList.toggle('timing',g.harmonic)
 el('knob').style.transform='translate('+keys.turn*67+'%,'+(-keys.go*67)+'%)'
 text('stats',Math.round(hypot(g.dx,g.vy,g.dz))+' m/s   ·   '+Math.round(132+g.region*180-g.y)+' m ↓')
 let danger=g.alert>=1?'⚠  DODGE  ·  Boost across its path':g.alert>=.7?'⚠  '+g.seen+' · go dark and coast':g.vent?.type==='hot'&&g.y<10?'⚠  Vent · rise above the plume':g.vent?.type==='spore'&&g.light?'⚠  Pollen · darken lamp':g.vent?.type==='rip'?'↝  Cross-current':g.alert?g.seen:''
 if(g.id===37&&g.alert<.7&&!g.vent&&(g.boosting||g.alert&&!g.inCover)){
   danger=g.boosting?'⚠  Loud boost · hunters can hear you':'⚠  Patrol · coast without boost'
 }
 let message=g.noteTime>0?g.note:''
 if(g.threat&&g.alert>=.7){
    const a=turn(angle(g,g.threat)-g.yaw)
    danger=(abs(a)>2.38?'↓ ':abs(a)<.72?'↑ ':a>0?'→ ':'← ')+danger
 }
 text('danger',danger);show('danger',danger)
 text('message',message);show('message',message&&!danger)
 el('edge').style.opacity=g.bite*.94+g.overheat*.4+g.drop*.64
 show('radar',!onset&&!intro)
 if(onset||intro)return
 const radar=el('radar')
 let points=[]
 if(g.pingAge<9){
   if(!g.bonus&&p!==g.extra)points.push([g.extra,'†'])
   if(!g.secret&&p!==g.echo)points.push([g.echo,'◆'])
   for(let a of g.air)if(!a.used)points.push([a,'+'])
 }
 if(g.threat||g.pingAge<9)for(const h of g.danger)if(dist(g,h)<90)points.push([h,'!'])
 if(p.k!=='O')points.push([home,'⌂'])
 points.push([b,'●'])
 let i=0
 for(const [q,label] of points.slice(-12)){
   let a=turn(angle(g,q)-g.yaw),r=clamp(dist(g,q)/60,.14,1)*41,j=radar.children[i++]
   j.style.left=50+Math.round(r*sin(a)*4)/4+'%';j.style.top=50-Math.round(r*cos(a)*4)/4+'%'
   visible(j,true)
   if(j.textContent!==label){
     j.textContent=label
     j.style.color=label==='!'?'#ff8473':label==='+'?'#aaff73':label==='⌂'?'#5afaff':label==='◆'?'#f99dff':'#ffde78'
   }
 }
 for(;i<radar.children.length;i++)visible(radar.children[i],false)
}
