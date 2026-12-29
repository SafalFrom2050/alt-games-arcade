import {regions,logbook} from './atlas.js'
import {chart,gear,skills,tip} from './voyage.js'
import {atlasArt,emblem} from './artwork.js'
import {beasts,boards,score} from './surf.js'
import {gifts,unlocked,paired,stars as totalStars,badge} from './gifts.js'
const key='alt.stormback.voyage.v2'
const safe=(n,max=1e8)=>Number.isFinite(n)&&n>=0&&n<=max?n:0
const idx=(n,max)=>Number.isInteger(n)?safe(n,max):0
const names=['Departure','Fork','Pursuit','Bell tower']
const unlocks=[0,2,7]
const action=(k,t,cls='',locked=false)=>'<button data-do="'+k+'" class="'+cls+'" '+(locked?'disabled':'')+'>'+t+'</button>'
const num=n=>String(n+1).padStart(2,'0')
const clock=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
const flags=r=>r?'<span class="stars">'+('★'.repeat(r.stars)+'☆'.repeat(3-r.stars))+'</span>':''
export const journal={cache:true,done:0,selected:0,board:0,tool:0,look:0,records:{},saves:{}}
export function loadLog(book,j=journal){
 try{
   const raw=JSON.parse(localStorage.getItem(key))||{}
   for(let i=0;i<64;i++){
     const r=raw.records?.[i]
     if(r&&idx(r.stars,3)&&idx(r.routes,3)&&i===j.done){
        j.records[i]={routes:r.routes,stars:r.stars,best:safe(r.best),time:safe(r.time),notes:idx(r.notes,60)};j.done++
     }
     const p=raw.saves?.[i]
     if(idx(p?.part,3)&&i<=j.done){
       j.saves[i]={part:p.part,combo:idx(p.combo,100),branch:idx(p.branch,1),points:safe(p.points),jumps:idx(p.jumps,50),notes:idx(p.notes,50),
         time:safe(p.time,3600),miss:idx(p.miss,50),rescues:idx(p.rescues,50),board:idx(p.board,2),tool:idx(p.tool,5)}
     }
   }
   j.board=idx(raw.board,2)
   if(book.unlocked<j.board&&j.done<unlocks[j.board])j.board=0
   j.tool=idx(raw.tool,gear.length-1)
   if(gear[j.tool][2]>j.done)j.tool=0
   j.look=unlocked(j,raw.look)?raw.look:0
   j.selected=raw.selected==null?Math.min(63,j.done):idx(raw.selected,Math.min(63,j.done))
 }catch{j.cache=false}
}
export function record(action='settings',id=-1){
 // Only the active flight may replace its beacon. Never serialize an old tab's
 // snapshot over later route medals or another in-progress expedition.
 const latest={cache:true,records:{},saves:{},done:0}
 loadLog({unlocked:2},latest)
 const {records,saves}=journal
 if(latest.cache){
   for(const [i,b] of Object.entries(latest.records)){
     const a=records[i]
     records[i]=!a?b:{stars:Math.max(a.stars,b.stars),routes:a.routes|b.routes,best:Math.max(a.best,b.best),
      notes:Math.max(a.notes,b.notes),time:Math.min(a.time||Infinity,b.time||Infinity)}
   }
   for(let i=0;i<64;i++){
     if(i===id&&action!=='beacon')continue
     const other=latest.saves[i]
     if(i===id&&(!other||other.part<=saves[i].part))continue
     if(other)saves[i]=other
     else if(journal.cache)delete saves[i]
   }
   if(latest.done>journal.done&&journal.selected===journal.done&&!saves[journal.selected])journal.selected=latest.done<64?latest.done:63
   journal.done=Math.max(journal.done,latest.done)
   if(action!=='wear'&&journal.cache)journal.look=latest.look
 }
 const {done,selected,board,tool,look}=journal
 try{localStorage.setItem(key,JSON.stringify({done,selected,board,tool,look,records,saves}));journal.cache=true}catch{journal.cache=false}
}
export function resumeData(g,p){
 if(!p||!p.part)return g
 g.run.secret=p.notes;g.run.rescues=p.rescues;g.run.miss=p.miss
 g.points=p.points;g.jumps=p.jumps;g.combo=p.combo||0
 g.carried=p.time
 g.start={...p}
 return g
}
export function saveBeacon(g){
 const h=g.run,j=journal
 h.checkpoint=false
 j.saves[g.path.id]={part:h.part,combo:g.combo,branch:h.branch,time:(g.carried||0)+g.time,points:g.points,
    jumps:g.jumps,notes:h.secret,rescues:h.rescues,miss:h.miss,board:boards.indexOf(g.board),tool:h.tool}
 record("beacon",g.path.id)
 if(!j.cache)g.note='Session only · storage unavailable'
}
function eyebrow(id){
 const zone=Math.floor(id/8),r=regions[zone]
 return '<small class="eyebrow">Wind '+(zone+1)+' / 8 &nbsp;·&nbsp; '+r[0]+' &nbsp;/&nbsp; '+r[1]+'</small>'
}
export function briefing(id){
 const j=journal,r=j.records[id],p=j.saves[id],row=logbook[id],zone=Math.floor(id/8),region=regions[zone]
 const section=chart(id,p?.branch).sections[p?.part||0]
 const story=id%8===0&&!p&&!r?region[2]+' ':''
 return [row[0],eyebrow(id)+'<p>'+story+row[1]+'</p>'+
   '<div class="target"><strong>Beacon '+(section.part+1)+' of 4 · '+skills[section.focus]+' × '+section.hits+'</strong><small>'+tip(section.focus)+' Link '+section.need+' moves.</small></div>'+
   (r?'<p>'+flags(r)+' · '+clock(r.time)+' · '+r.notes+(r.notes===1?' note · ':' notes · ')+(r.routes===3?'Both paths flown':region[r.routes===1?4:5]+' flown · try '+region[r.routes===1?5:4])+'</p>':'')+
   action('sail',p?'Resume beacon '+(p.part+1):r?'Fly again':'Take flight','go')+
   (p?action('restartStory','Restart this flight'):'')+
   '<div class="pair">'+action('kit',boards[j.board].name+' · Gear')+action('map','World map')+'</div>'+
   '<small class="foot">'+(p?region[4+p.branch]+' path · ':'')+(j.cache?'Saves at every beacon in this browser':'Session only · no storage')+'</small>']
}
export function kit(book){
 const j=journal
 const list=boards.map((b,i)=>{
   const open=book.unlocked>=i||j.done>=unlocks[i]
   return action('deck'+i,emblem(i,j.board===i,true)+b.name+'<small>'+(open?b.desc:'Clear flight '+unlocks[i])+'</small>',j.board===i?'chosen':'',!open)
 }).join('')
 const tools=gear.map(([name,desc,goal],i)=>action('gear'+i,emblem(i,j.tool===i)+name+'<small>'+(goal<=j.done?desc:'Clear flight '+goal)+'</small>',j.tool===i?'chosen':'',goal>j.done)).join('')
 const earned=Math.floor(j.done/8)+Number(unlocked(j,9))
 const cabinet=action('looks',badge(j.look)+'<span>Guardian gifts<small>'+gifts[j.look][0]+' · '+earned+' / 9 earned</small></span><b>Preview ›</b>','cabinet')
 return ['Flight gear',cabinet+'<small>Choose one board and one charm.</small><div class="decks">'+list+'</div><div class="gear">'+tools+'</div>'+action('brief','Ready','go')]
}
export function collection(i){
 const j=journal,open=unlocked(j,i),worn=j.look===i,r=regions[i-1],pairs=paired(j,i)
 const why=!i?'Mina’s first flight suit':i===9?'Mastery · '+totalStars(j)+' / 192 stars':r[1]+' · '+r[0]
 let target=''
 if(open&&r&&pairs<8){
   const first=(i-1)*8
   for(let id=first;id<first+8;id++){
      const route=j.records[id]?.routes
      if(route===1||route===2){target='Try '+r[route===1?5:4]+' on Flight '+(id+1)+'.';break}
   }
 }
 const note=!i?'Bring back each guardian’s voice to earn a gift.':i===9?(open?'All eight voices. A prismatic wake on every ride.':'Earn three stars on every flight to light the prismatic wake.'):
    !open?pairs?'Twin trails saved · '+pairs+' / 8 sparks. Wear after Flight '+i*8+'.':'Restore '+r[1]+'’s voice in Flight '+i*8+'.':
    !pairs?'Pair paths for twin trails. '+target:
    'Twin trails · '+pairs+' / 8 sparks. '+(pairs===8?'Every path flown.':target)
 const jewels=gifts.map(([name],n)=>{
    const status=n===j.look?'Equipped':unlocked(j,n)?'Available':'Locked'
    return '<button data-do="look'+n+'" title="'+name+'" aria-pressed="'+(i===n)+'" aria-label="'+name+', '+status+'" class="token '+(unlocked(j,n)?'open':'shut')+'">'+badge(n)+(j.look===n?'<i>✓</i>':!unlocked(j,n)?'<i></i>':'')+'</button>'
 }).join('')
 const arrows=action('look'+(i+9)%10,'‹','previous')+action('look'+(i+1)%10,'›','nextGift')
 return ['Guardian gifts','<div class="showcase"><div class="turntable">'+arrows+
    '<small>'+boards[j.board].name+' · Drag to turn</small></div><div class="assortment">'+
    '<div aria-live="polite" class="identity"><small>'+why+'</small><h3>'+gifts[i][0]+'</h3><div>'+note+'</div></div>'+
    '<div class="jewels">'+jewels+'</div>'+
    action(worn?'leaveLooks':'wear',worn?'✓ Equipped · Done':open?'Equip look':i===9?'Locked · 192 stars':'Locked · Flight '+8*i,'go',!open)+
    '<small class="giftfoot">'+(j.cache?'Outfits change appearance only':'Session only · no storage')+'</small></div></div>']
}
function drawing(zone){
 const j=journal,full=Math.min(8,Math.max(0,j.done-zone*8))
 return atlasArt(zone,full,j.selected,(id,u,v)=>{
   const p=j.saves[id],locked=id>j.done,r=j.records[id]
   const desc=p?'Beacon '+(p.part+1):r?'★'.repeat(r.stars):''
   const state=(r?'won ':'')+(j.selected===id?'chosen ':'')+(p?'saved':'')
   return '<button aria-label="'+num(id)+' '+logbook[id][0]+' '+desc+'" style="left:'+u+'%;top:'+v+'%" class="node '+state+'" data-do="entry'+id+'" '+(locked?'disabled':'')+'><b>'+num(id)+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</button>'
 },beasts[regions[zone][6]].sky)
}
export function mapPage(zone){
 const j=journal,r=regions[zone],first=zone*8
 const id=zone===Math.floor(j.selected/8)?j.selected:Math.min(first+7,Math.max(first,j.done))
 const ready=j.done>=first,status=Math.max(0,Math.min(8,j.done-first)),rec=j.records[id],p=j.saves[id]
 const star=totalStars(j)
 return ['Bell road','<div class="mapbar">'+action('zone'+(zone-1),'‹','',zone===0)+'<div><strong>'+r[0]+'</strong><small>'+r[1]+' · '+status+' / 8 flights</small></div>'+action('zone'+(zone+1),'›','',zone===7)+'</div>'+
 drawing(zone)+'<div class="ledger">'+(status===8?r[3]:ready?(status===0?r[2]:logbook[id][1]):'Restore '+regions[zone-1][1]+'’s voice to open this region.')+'</div>'+
 action('entry'+id,(p?'Resume · ':'')+num(id)+' '+logbook[id][0]+' '+flags(rec),'go',!ready)+
 '<div class="pair">'+action('current','Current flight')+action('kit','Gear')+'</div><small class="foot">'+j.done+' / 64 flights &nbsp; · &nbsp; '+star+' / 192 stars &nbsp; · &nbsp; '+Math.floor(j.done/8)+' voices</small>']
}
export function settleJourney(g){
 if(g.results)return
 const j=journal,id=g.path.id,h=g.run,r=regions[g.path.zone],won=g.result==='crown',p=j.saves[id],last=id===63
 const end=id%8===7,was=!!j.records[id]
 const time=(g.carried||0)+g.time,stars=1+Number(h.secret>=2)+Number(h.miss===0)
 const info='<p>'+logbook[id][0]+' · '+clock(time)+'<br>'+g.jumps+' jumps · '+h.rescues+' rescues · '+h.secret+(h.secret===1?' note':' notes')+'</p>'
 let heading,html
 if(won){
   const old=j.records[id]
   const before=totalStars(j),crest=g.path.zone+1
   j.records[id]={stars:Math.max(stars,old?.stars||0),routes:(old?.routes||0)|(1<<h.branch),time:Math.min(time,old?.time||Infinity),best:Math.max(score(g),old?.best||0),notes:Math.max(h.secret,old?.notes||0)}
   delete j.saves[id];j.done=Math.max(j.done,id+1)
   j.selected=was?id:Math.min(63,id+1)
   record("finish",id)
   const reward=gear.find(a=>a[2]===id+1)?.[0]||boards[unlocks.indexOf(id+1)]?.name
   const prizes=[]
   const gift=(i,text)=>action('gift'+i,badge(i)+'<span>'+text+'<small>'+gifts[i][0]+'</small></span><b>View ›</b>','cabinet')
   if(end&&!was)prizes.push(gift(crest,r[1]+'’s gift'))
   if(before<192&&unlocked(j,9))prizes.push(gift(9,'All 192 stars'))
   if(old&&old.routes!==3&&j.records[id].routes===3){
      const n=paired(j,crest)
      prizes.push(gift(crest,!unlocked(j,crest)?'Trails saved · Wear after Flight '+crest*8:n===1?'Twin trails earned':'Twin trails · '+n+' / 8 sparks'))
   }
   heading=last?'Two seats home':end?r[1]+' sings':'Beacon lit'
   html=flags({stars})+info+'<p>'+(end?r[3]:was?'Memory of the '+r[4+h.branch]+' path. Your best flight stays on the map.':reward?'New gear · '+reward:logbook[id+1][1])+'</p>'+
    prizes.join('')+(last||was?action('map','World map','go'):action('brief','Next · '+logbook[id+1][0],'go'))+
    '<small class="foot">★ Finish &nbsp; ★ Find two notes &nbsp; ★ No misses</small>'
 }else{
   heading=g.result==='bite'?'Chomp!':'Signal lost'
   html='<p><strong>'+g.reason+'</strong></p>'+info+action('retry','Retry beacon '+((p?.part||0)+1),'go')
 }
 g.results=[heading,html+'<div class="pair">'+action('replay','Watch replay')+action('home','Home')+'</div>'+(!j.cache?'<p>Storage unavailable · session only</p>':'')]
}
