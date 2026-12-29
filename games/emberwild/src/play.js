import {stage,bosses,book,open,finale} from './atlas.js'
import {sway} from './travel.js'
import {valleyAt,openValley,closeValley,nextRoom} from './valleys.js'
export {wake,stepQuest,monsters,hurt,hit,slash,use,note,cue}
import {along,dist,smooth,clamp,roll,sample} from './land.js'
export const key='alt.emberwild.hearth.3'
export function fresh(){
 return {version:3,at:0,safe:{},done:{},seen:{},found:{},memory:{},walks:{},duets:{},ending:'',gift:'dew',muted:false,quiet:false,vibrate:true,gentle:false,contrast:false,clock:0}
}
export function read(raw){
 let d=fresh()
 try{
  const a=JSON.parse(raw)
  if(a?.version===3){
   for(let k of ['muted','quiet','gentle','contrast','vibrate'])if(typeof a[k]==='boolean')d[k]=a[k]
   if(['dew','root','flame'].includes(a.gift))d.gift=a.gift
   for(let i=0;i<book.length;i++)if(open(i,d)){
    for(let key of ['done','seen','found','duets'])if(a[key]?.[i]===true)d[key][i]=true
    if(Number.isInteger(a.safe?.[i])&&a.safe[i]>0&&a.safe[i]<stage(i).end)d.safe[i]=a.safe[i]
    let w=a.walks?.[i]
    if(w&&valleyAt(i)===d.safe[i]+1&&Number.isInteger(w.room)&&typeof w.done==='string'&&/^a[b-ks]{0,11}$/.test(w.done))d.walks[i]={room:w.room,done:w.done}
    if(Number.isFinite(a.memory?.[i])&&a.memory[i]>0)d.memory[i]=a.memory[i]
    const elapsed=a.memory?.['run'+i]
    if(Number.isFinite(elapsed)&&elapsed>0)d.memory['run'+i]=elapsed
   }
   if(Number.isInteger(a.at)&&book[a.at]&&open(a.at,d))d.at=a.at
   if(d.done[33]&&['hearth','open'].includes(a.ending))d.ending=a.ending
   if(a.pending===true&&open(33,d))d.pending=true
   if(a.cleared===true&&d.done[d.at])d.cleared=true
   if(Number.isInteger(a.road)&&a.road>=13&&a.road<17&&d.done[a.road])d.road=a.road
   d.clock=Number.isFinite(a.clock)?clamp(a.clock,0,1e9):0
  }
 }catch{}
 return d
}
export function bond(d){return Object.keys(d.found).length+Object.keys(d.done).length+Object.keys(d.duets).length*2}
export function maxHp(d){return 5+(bond(d)>=6)+(bond(d)>=23)+Number(!!d.done[36])}
export function init(d,id=d.at,restart=false){
 let map=stage(id),k=restart?0:d.safe[id]||0,at=map.nodes[k]
 d.at=id;d.safe[id]=k
 if(restart){delete d.memory['run'+id];delete d.walks[id]}
 if(id===33&&restart)d.pending=false
 if(id===33&&d.pending&&!restart)at=map.nodes[map.end]
 const p={x:at.x,z:at.z,y:sample(map,at.x,at.z).y,a:Math.PI,vx:0,vz:0,hp:maxHp(d),phase:0,
  inv:0,dash:0,cd:0,atk:0,swing:0,combo:0,fury:0,form:0,song:0,cuddle:0}
 const g={map,d,id,p,k,at:map.nodes[k+1],buddy:{x:at.x+1,z:at.z+.56,y:p.y,a:3,pace:0,phase:0},t:0,
  quest:null,events:[],bolts:[],mobs:[],marks:[],dance:null,mode:id===33&&d.pending?'choice':'play',lift:0,hop:0,fall:0,
  shake:0,glint:0,shelter:!!d.done[37],bridge:null,seg:0,friend:id!==0||k>0||d.done[0],tutorial:0,delay:0,idle:0,
  time:restart?0:d.memory['run'+id]||0,seed:roll(112+id*52+k),note:'',noteT:0}
 if(d.walks[id]&&valleyAt(id)===k+1)openValley(g)
 return g
}
const pi=Math.PI
export const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export const towards=(a,t,r)=>({x:a.x+r*Math.sin(t),z:a.z+r*Math.cos(t)})
export const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export function atEdge(v,t,n=0){return {x:v.a.x+t*v.dx-n*v.dz/v.l,z:v.a.z+t*v.dz+n*v.dx/v.l}}
function cue(g,kind,obj=g.p,more={}){
 g.events.push({kind,x:obj.x,y:obj.y??sample(g.map,obj.x,obj.z).y,z:obj.z,...more})
}
function note(g,line,t=3){g.note=line;g.noteT=t}
export function target(g){
 const {p,at:a,quest:q}=g
 if(!q){
  if(g.val)return a
  const v=a.in,[f,n]=along(v,p.x,p.z)
  if(v.gap&&f<.9){const t=clamp(f+.145,v.a.r/v.l,.98);return atEdge(v,t,sway(v,t))}
  return a
 }
 if(g.mobs.length){
  const ruler=g.mobs.find(b=>b.shut)
  if(!ruler)return closest(g.mobs,p)
  return q.items[q.phase%q.items.length]
 }
 if(q.cross)return q.items.find((o,i,b)=>o.turn^b[(i+1)%4].turn^b[(i+3)%4].turn)||a
 return q.items.find(o=>!o.lit&&o.focus)||q.items.find(o=>!o.lit)||a
}
function closest(arr,p){return arr.reduce((a,b)=>!a||dist(p,a)>dist(p,b)?b:a,null)}
const packs={mite:'m',mites:'mmm',thorn:'msm',ram:'r',rams:'rrm',bow:'bmm',bows:'bbr',archers:'bbrs',flock:'bbmm',mix:'bsrm',horde:'srmbm',roar:'rrbs'}
const circuits={pin:2,pad:2,pads:3,paws:3,orchard:4,reed:3,tide:3,shoal:4,thaw:4}
const optical={loom:2,gear:3,mills:3,turn:4,gears:5,prism:3,prisms:5,cross:4}
const songs={call:2,echo:3,sound:4,bud:4,duet:5,canon:5,homecoming:6}
const sayings={
 talk:'Follow Sedge’s ears. Cut with the crescent. Slip through a red flash to parry.',
 ride:'The flower mark changes Sedge’s size. Ride to outrun the crumbling tiles.',
 flight:'Ride into the golden updraft. Steer through rising rings to stay aloft.',
 high:'Alder left a mark here. Use Dash across the broken lip of a causeway.',
 walk:'Some things are worth walking back for. Look for side paths beside the gold road.'
}
function gem(g,x,z,k,i){
 return {x,z,k,i,y:sample(g.map,x,z).y,lit:false}
}
function enemy(g,type,i,n){
 const boss=!!bosses[type],a=g.at,theta=i*2.4+g.id*.84
 let pos=towards(a,theta,boss?0:Math.min(4,n*.79))
 let hp=boss?18+Math.floor(g.id/4)*3:type==='m'?3:type==='r'?7:type==='s'?6:4
 if(!boss&&g.id>14)hp+=1
 if(g.d.gentle)hp=Math.max(2,Math.ceil(hp*.72))
 g.mobs.push({...pos,y:a.y,type,i,r:boss?1.53:.62,boss,hp,max:hp,cd:.91+.39*i,a:0,dazed:0,rush:0,
  warn:0,hit:0,pattern:0,phase:0,shut:false})
}
function circuitSet(g,q){
 const a=g.at,n=q.items.length
 const mod=q.wide?4:2
 q.mod=mod
 for(let o of q.items){o.lit=true;o.turn=0}
 for(let i=0;i<n;i++){
  for(let j=0;j<(i===0?1:Math.floor(g.seed()*mod));j++)rotate(q,i)
 }
 if(q.items.every(o=>o.lit))rotate(q,0)
}
export function rotate(q,i){
 const n=q.items.length
 const step=(j,m=1)=>{let o=q.items[j];o.turn=(o.turn+m+q.mod)%q.mod;o.lit=o.turn===0}
 step(i)
 if(q.link)step((i+1)%n,q.mod===2?1:-1)
 if(q.cross)step((i+n-1)%n)
}
function wake(g){
 const {at:a,id}=g,k=a.kind
 if(!g.val&&valleyAt(id)===a.i){openValley(g);return}
 g.seed=roll(443+id*127+a.i*19)
 const q=g.quest={kind:k,type:'',items:[],phase:0,timer:0,index:0,lock:.24,total:0,bridge:false}
 function ring(n,r=4,offset=0,type='drum'){
  for(let i=0;i<n;i++){
   const {x,z}=towards(a,i*pi*2/n+offset,r)
   q.items.push(gem(g,x,z,type,i))
  }
 }
 if(k==='burrow'){
  q.type='burrow';pocket(g,q)
 }else if(k==='secret'){
  q.type='song';q.notes=Array.from({length:6},()=>Math.floor(g.seed()*3));q.rounds=2
  q.items=[gem(g,a.x,a.z,'rose',0)]
  note(g,'A hidden duet • Sing by the white petals',3)
 }else if(bosses[k]){
  q.type='boss';enemy(g,k,0,1);ring(3,6.52,pi,'rose')
  g.noteT=0
 }else if(packs[k]){
  q.type='fight';let pack=packs[k];[...pack].forEach((m,i)=>enemy(g,m,i,pack.length))
  if(k==='horde'||k==='roar'&&id>14||id>24&&k==='archers')q.wave=k==='horde'?'brr':'ssm'
  if(k==='mite')note(g,'Hold Cut near the brass mite',5)
  else if(pack.includes('s'))note(g,'Use Song or parry to crack violet armour',3.5)
 }else if(circuits[k]){
  q.type='pair'
  q.flood=['tide','shoal'].includes(k);q.frost=k==='thaw'
  ring(circuits[k],k==='pin'?3.5:4.36,k==='pin'?pi*.5:a.seed*4+.68)
  q.items[0].focus=true
  q.limit=k==='pin'?0:k==='pad'?9:k==='reed'?7:k==='orchard'?6:k==='thaw'?10:8
  note(g,'Sing on the paw seal to leave Sedge there',5)
 }else if(optical[k]){
  q.type='light';q.link=['gear','mills','gears','cross'].includes(k)
  q.wide=['prism','prisms','turn'].includes(k)
  q.cross=k==='cross'
  ring(optical[k],4.26,a.seed*4+pi*.5,'prism')
  circuitSet(g,q)
  note(g,q.link?'Song turns linked mirrors together':'Sing at a mirror to aim it at the centre',4.7)
 }else if(k==='briar'||k==='sprig'){
  q.type='cut';ring(k==='briar'?5:4,3.41,a.seed*6,'shard')
  if(k==='sprig')enemy(g,'b',0,1)
 }else if(songs[k]){
  q.type='song'
  const n=songs[k]
  q.notes=Array.from({length:n},(_,i)=>k==='call'?i:Math.floor(g.seed()*3))
  q.rounds=['canon','duet','homecoming'].includes(k)?2:1
  q.items=[gem(g,a.x,a.z,'rose',0)]
 }else if(sayings[k]){
  q.type='talk';q.items=[gem(g,a.x,a.z,'keeper',0)]
 }else if(k==='rush'||k==='race'||k==='soar'||k==='sail'){
  finish(g)
 }else if(k==='end'){
  q.type='end';q.items=[gem(g,a.x,a.z,'arch',0)]
 }else throw Error(k)
}
function pocket(g,q){
 let {at:a,p}=g
 p.form=0
 q.anchor={x:a.x,z:a.z,y:sample(g.map,a.x,a.z).y}
 p.x=a.x;p.z=a.z+1.4;p.y=q.anchor.y
 const pattern=[[0,2,4,1,3],[2,4,3,0,1],[1,4,2,0,3]][g.id%3]
 for(let i of pattern){
  const o=towards(a,Math.PI*.4*i+a.seed,4.85)
  q.items.push(gem(g,o.x,o.z,'weft',i))
 }
 q.items[0].focus=true;q.timer=0
 note(g,'Steer Sedge through the seeds. Dash past the thorns.',4.6)
}
export function finish(g){
 if(g.val){
  if(g.at.i!==11){
   cue(g,'bloom',g.at);nextRoom(g,maxHp(g.d));return
  }
  closeValley(g)
 }
 const {p,d,at,id}=g
 cue(g,'bloom',at);g.glint=.42;g.quest=null;g.dance=null;g.mobs=[];g.bolts=[];g.marks=[]
 g.k=at.i;d.safe[id]=g.k;g.buddy.pin=null
 if(at.kind==='call'&&!g.friend){
   // The little one has been travelling in Nim's hood. Start the reunion
   // here, rather than making Sedge run the whole path from the first island.
   Object.assign(g.buddy,towards(p,p.a+1.56,1.06),{y:p.y,a:p.a-1.58})
   g.friend=true
  }
 if(at.kind==='ride'||at.kind==='flight')p.form=1
 if(g.k===g.map.end){
  g.mode=id===33?'choice':'win'
  if(id===33){d.safe[id]=g.map.end-1;d.pending=true;d.memory.run33=g.time}
  if(id!==33)win(g)
 }else{
  g.at=g.map.nodes[g.k+1]
  if(bosses[at.kind]||songs[at.kind]||g.k%3===0)p.hp=Math.min(maxHp(d),p.hp+1)
  g.bridge=null;g.noteT=0;g.seg=0;g.tutorial=0;g.shake=0
  d.memory['run'+id]=g.time
  if(g.at.in.mode==='^'||g.at.in.mode==='=')p.form=1
 }
 cue(g,'save')
}
export function win(g,ending){
 let {d,id}=g
 if(ending)d.ending=ending
 if(id===33)d.pending=false
 d.cleared=true
 if(id<35)d.road=id
 d.safe[id]=0;d.done[id]=true;d.memory[id]=Math.min(d.memory[id]||Infinity,g.time)
 delete d.memory['run'+id];g.mode='win';cue(g,'save')
}
function enterDuet(g){
 const q=g.quest
 if(q.type==='boss'){
  const phrases={hart:['02','021'],kiln:['110','0112'],brass:['221','1021'],mother:['010','2101'],keeper:['120','2021'],winter:['1212','01220'],kiln2:['0021','00121'],year:['2010','10212','210021'],chair:['212','01020']}
  q.notes=[...phrases[q.kind][q.phase]].map(Number);q.rounds=1
 }
 g.dance={t:0,listen:true,i:0,notes:q.notes,heard:0,round:1}
 cue(g,'call')
}
export function answer(g,key){
 const a=g.dance
 if(!a||a.listen)return
 const q=g.quest
 cue(g,'note',g.p,{tone:key})
 if(a.notes[a.i]!==key){
  cue(g,'wrong');a.i=0;a.t=-.35;a.heard=0;a.listen=true;a.again=true
 }else if(++a.i>=a.notes.length){
  if(a.round<q.rounds){
   a.round++;a.i=a.heard=0;a.listen=true;a.t=-.42
   a.notes=[...a.notes,Math.floor(g.seed()*3)]
   if(q.kind==='canon')a.notes.reverse()
  }else{
   g.dance=null;g.p.cuddle=1.4
   if(q.type==='boss'){
    cue(g,'heart')
    q.phase++
    const b=g.mobs[0];b.shut=false;b.dazed=2.2;b.cd=2.4;b.phase++
    g.bolts=[]
   }else finish(g)
  }
 }
}
function use(g){
 const {p,quest:q,buddy:b}=g
 let o=q&&closest(q.items,p)
 if(q&&q.lock<=0&&o&&dist(p,o)<2.34){
  if(q.type==='light'){
   rotate(q,o.i);q.lock=.24;cue(g,'glass',o)
   if(q.items.every(v=>v.lit))finish(g)
   return
  }
  if(q.type==='pair'){
   if(!q.index){
    if(o.i!==0){note(g,'Find the paw seal first');return}
    b.pin=o;p.form=0;q.timer=q.limit*(g.d.gentle?1.7:1)
    cue(g,'call',o)
   }
   if(o.i===q.index)touchPad(g,o)
   return
  }
  if(q.type==='talk'){const line=address(g,q);finish(g);note(g,line,5.3);return}
  if(q.type==='boss'&&g.mobs[0].shut&&o.i===q.phase%3||q.type==='song'){enterDuet(g);return}
  if(q.type==='end'){finish(g);return}
 }
 if(p.song>0||!g.friend)return
 p.song=g.d.gift==='root'&&bond(g.d)>=4?3.1:5.4
 cue(g,'pulse');b.song=1.1
 for(const m of g.mobs)if(dist(m,p)<5.2){
  m.dazed=m.boss?.41:1.9
  hit(g,m,bond(g.d)>=12?3:1,true)
 }
 for(const o of g.bolts)if(dist(o,p)<5.4)o.life=0
}
function touchPad(g,o){
 const q=g.quest
 cue(g,'glass',o)
 q.lock=.19;o.lit=true;o.focus=false
 if(++q.index===q.items.length){g.p.cuddle=.9;finish(g)}
 else q.items[q.index].focus=true
}
function address(g,q){
 if(q.kind!=='talk')return sayings[q.kind]
 if(g.id===27)return 'Your mother smiles. “I kept the steps warm for you.”'
 if(g.val)return 'One open vent will do. Listen for little feet in the clay.'
 return sayings.talk
}
function stepQuest(g,dt){
 let {quest:q,at:a,p,buddy:b}=g;if(!q)return
 q.lock-=dt
 if(q.type==='burrow'){
  let o=q.items[q.index]
  if(dist(p,o)<1.18){
   cue(g,'ring',o,{tone:q.index%3})
   o.lit=true;o.focus=false
   if(++q.index===q.items.length){finish(g);return}
   q.items[q.index].focus=true
  }
  q.timer+=dt
  for(let i=0;i<3;i++){
   let thorn=towards(a,q.timer*(g.d.gentle?.64:1.19)+i*2*Math.PI/3,3.13)
   if(dist(thorn,p)<.77&&p.inv<=0&&p.dash<=0){
    p.inv=.83;p.vx*=-1;p.vz*=-1;cue(g,'wrong',thorn)
    p.x=smooth(p.x,a.x,.48);p.z=smooth(p.z,a.z,.48)
   }
  }
 }
 if(q.type==='pair'&&q.index){
  let o=q.items[q.index]
  if(dist(p,o)<1.25){touchPad(g,o);return}
  if(q.limit>0&&(q.timer-=dt)<0){
   b.pin=null;q.index=0;q.items.forEach((o,i)=>{o.focus=!i;o.lit=false})
   cue(g,'wrong');note(g,'Try the paw again. Dash between the lights.')
  }
 }
 if(q.type==='fight'||q.type==='boss'){
  if(!g.mobs.length){
   if(q.wave){
    let w=q.wave;q.wave=null;[...w].forEach((t,i)=>enemy(g,t,i,w.length));note(g,'Reinforcements from the eaves')
   }else finish(g)
  }
 }
 if(q.type==='cut'&&q.items.every(o=>o.lit)&&!g.mobs.length)finish(g)
 if(q.type==='end'&&dist(p,a)<1.64)finish(g)
 if(q.type==='talk'&&dist(p,a)<1.33){const line=address(g,q);finish(g);note(g,line,5.7)}
}
function hit(g,b,h,magic=false){
 if(b.hp<=0||b.shut)return
 if(b.type==='s'&&b.dazed<=0&&!magic){cue(g,'guard',b);return}
 b.hp-=h;b.hit=.153
 cue(g,'hit',b);g.shake=.094
 if(b.boss){
  let gates=b.type==='year'?3:2
  let threshold=Math.ceil(b.max*(1-(b.phase+1)/(gates+1)))
  if(b.phase<gates&&b.hp<=threshold){
   b.hp=threshold;b.shut=true;b.warn=b.rush=0;g.bolts=[];g.marks=[]
   cue(g,'guard',b);note(g,'Sing at the bright flower to open its heart',5)
  }
 }
 if(b.hp<=0)cue(g,'burst',b)
}
function hurt(g,n=1){
 const {p,d}=g
 if(p.inv>0||p.dash>0)return
 p.inv=d.gentle?2.7:1.31;g.shake=.28;cue(g,'hurt')
 p.hp-=d.gentle?.5:n
 if(p.hp<=0){g.mode='lost';p.hp=0;cue(g,'lost')}
}
function slash(g){
 const {p,quest:q}=g
 p.combo=p.swing>0?(p.combo+1)%3:0
 p.atk=p.combo===2?.51:.315;p.swing=.786
 const focus=closest(g.mobs.filter(m=>!m.shut),p)
 if(focus&&dist(p,focus)<4.9)p.a=bearing(p,focus)
 cue(g,'cut',p,{tone:p.combo})
 const r=(p.form?2.61:2.16)+(p.combo===2?.54:0)+Number(bond(g.d)>=4&&g.d.gift==='flame')*.68
 for(let m of g.mobs){
  if(dist(m,p)<r+m.r){
   hit(g,m,(p.combo===2?3:1)+(p.fury>0?1:0))
   if(!m.boss&&m.type==='m')m.dazed=.44
  }
 }
 if(q?.type==='cut')for(let o of q.items)if(!o.lit&&dist(p,o)<r+.46){cue(g,'burst',o);o.lit=true}
}
function fire(g,b,dir,speed,count=1,width=0){
 for(let i=0;i<count;i++){
  const t=dir+(i-(count-1)/2)*width
  g.bolts.push({x:b.x,z:b.z,y:b.y+.7,vx:speed*Math.sin(t),vz:speed*Math.cos(t),life:4})
 }
 cue(g,'spit',b)
}
function parry(g,b){
 if(b){b.dazed=b.boss?1.17:2.41;b.rush=0;hit(g,b,3,true)}
 g.p.fury=2.45;g.p.cd=.18;g.p.inv=.57;cue(g,'parry')
 if(g.d.done[38])g.p.hp=Math.min(maxHp(g.d),g.p.hp+1)
}
function monsters(g,dt){
 const {p,mobs,bolts,at:a}=g
 for(let b of mobs){
  if(b.hp<=0)continue
  b.hit-=dt;b.dazed-=dt
  if(b.dazed>0)continue
  const l=dist(b,p),dir=bearing(b,p),big=b.boss,ranged=b.type==='b'
  if(b.shut){b.a+=dt*1.4;continue}
  if(b.rush>0){
   b.rush-=dt
   const v=big?10.1:b.type==='r'?12.4:7.3
   b.x+=Math.sin(b.a)*dt*v;b.z+=Math.cos(b.a)*dt*v
   if(l<b.r+.78){
    if(p.dash>0)parry(g,b)
    else hurt(g)
   }
  }else if(b.warn>0){
   b.warn-=dt
   if(b.warn<=0){
    if(b.action===0)b.rush=big?.64:.473
    if(b.action===1)fire(g,b,b.a,big?5.3:4.9,big?5:1,.29)
    if(b.action===2)fire(g,b,g.t,3.6,11+2*b.phase,pi*2/(11+2*b.phase))
    if(b.action===3){fire(g,b,b.a,5.6,3,.47);b.rush=.46}
    if(b.action===4){for(let i=0;i<3;i++)g.marks.push({...towards(p,b.a+i*pi*2/3,i?3.4:0),t:1.01,r:2})}
   }
  }else{
   b.cd-=dt;b.a=dir
   const desired=big?3.83:ranged?5.4:1.71
   const speed=big?1.41:b.type==='r'?1.68:ranged?1.23:1.92
   const v=clamp((l-desired)*1.46,-.7,1),swing=ranged?.74:.34*Math.sin(g.t+b.i)
   b.x+=(Math.sin(dir)*v+Math.cos(dir)*swing)*dt*speed
   b.z+=(Math.cos(dir)*v-Math.sin(dir)*swing)*dt*speed
   if(b.cd<=0&&(l<5.8||big||ranged||b.type==='r')){
    const attacks={chair:[0,3,0,4],hart:[0,4,0,2],kiln:[1,2,3,0],brass:[3,0,3,2],mother:[4,1,4,2],keeper:[2,4,3,1],winter:[0,3,4,3],kiln2:[2,1,4,1,3],year:[4,3,2,1,0]}
    b.action=big?attacks[b.type][b.pattern++%attacks[b.type].length]:ranged?1:0
    b.warn=(big?.784:b.type==='r'?.67:.55)*(g.d.gentle?1.56:1)
    b.cd=big?1.24-.198*b.phase:ranged?2.026:1.467
    cue(g,'warn',b)
   }
  }
  const outer=dist(b,a)
  if(outer>a.r-1.2){const s=towards(a,bearing(a,b),a.r-1.2);b.x=s.x;b.z=s.z;b.rush=0}
  b.y=sample(g.map,b.x,b.z).y
 }
 for(let z of bolts){
  z.life-=dt;z.x+=z.vx*dt;z.z+=z.vz*dt
  if(z.life>0&&dist(z,p)<.74){
   if(p.dash>0)parry(g)
   else hurt(g)
   z.life=0
  }
 }
 for(const m of g.marks)if((m.t-=dt)<=0){
  if(dist(p,m)<m.r){if(p.dash>0)parry(g);else hurt(g)}
  cue(g,'burst',m)
 }
 g.marks=g.marks.filter(m=>m.t>0);g.bolts=bolts.filter(o=>o.life>0);g.mobs=mobs.filter(b=>b.hp>0)

}
