import {cueSheet,effectBank,keyFor} from './voices.js'

// The Windows WebKit port delegates to a native player that neither reads
// blob/data URLs nor implements AudioContext. Only local editions offer the
// companion files. A regular Web Audio browser never enters this path.
function mediaFolder(){
 if(window.AudioContext||window.webkitAudioContext||window.MediaSource)return ''
 if(location.protocol==='file:'){
  return /\/dist\/emberwild\.html$/i.test(location.pathname)?'../games/emberwild/art/':'./emberwild-audio/'
 }
 if(location.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(location.hostname))return './emberwild-audio/'
 return ''
}

export function mediaMixer(options,withEffects){
 const folder=mediaFolder(),music=new Audio(),offsets={}
 let track='',volume=.38,stopped=true,blocked=false,problem=false,bank,voices=[]
 const {sheet}=cueSheet()
 function silence(){return blocked||options.muted||document.hidden}
 function stop(slot){
  clearTimeout(slot.timer)
  slot.cue=null
  slot.el.pause()
 }
 function stopAll(){
  // Some native players keep rendering after muted=true. Stop the clock too.
  music.muted=true;music.pause();stopped=true
  for(const slot of voices)stop(slot)
 }
 function play(el){
  try{el.play()?.catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')problem=true})}
  catch{problem=true}
 }
 music.preload='auto';music.loop=true
 music.onplaying=()=>{if(silence())music.pause()}
 music.onerror=()=>{problem=true}
 function sync(name,level,gesture=false){
  if(silence()){if(!stopped)stopAll();return}
  const changed=track!==name
  if(changed){
   if(track){offsets[track]=music.currentTime;music.pause()}
   track=name
   music.src=folder?folder+name+'.mp3':'data:audio/mpeg;base64,'+window.files[name+'.mp3']
   if(offsets[name]>0)music.currentTime=offsets[name]
  }
  if(volume!==level||changed)music.volume=volume=level
  if(stopped||changed||gesture){
   music.muted=false
   if(changed||music.paused)play(music)
   stopped=false
  }
 }
 function createSlot(){
  if(!bank)bank=folder?folder+'responses.wav':URL.createObjectURL(new Blob([effectBank()],{type:'audio/wav'}))
  const el=new Audio(),slot={el,timer:null,cue:null,age:0}
  el.preload='auto';el.src=bank
  el.onerror=()=>{problem=true;stop(slot)}
  el.onplaying=()=>{if(!slot.cue||silence())stop(slot)}
  voices.push(slot)
  return slot
 }
 function effect(event){
  if(!withEffects||silence())return
  const cue=sheet[keyFor(event)]
  if(!cue)return
  let slot=voices.find(v=>!v.cue)
  if(!slot&&voices.length<4)slot=createSlot()
  if(!slot){
   if(event.kind==='step'||event.kind==='hoof')return
   slot=voices.reduce((a,b)=>a.age<b.age?a:b)
   stop(slot)
  }
  const el=slot.el
  slot.age=performance.now();slot.cue=cue
  el.currentTime=cue.at
  play(el)
  // End against playback time, not the time of the tap. The first seek can
  // take several hundred milliseconds on Windows Media Foundation.
  function check(){
   if(slot.cue!==cue)return
   const remaining=cue.at+cue.duration-el.currentTime
   if(silence()||(!el.seeking&&el.readyState&&remaining<=0)||performance.now()-slot.age>3200)stop(slot)
   else slot.timer=setTimeout(check,Math.max(16,Math.min(90,remaining*1000)))
  }
  slot.timer=setTimeout(check,40)
 }
 function visibility(hidden){
  blocked=hidden
  if(hidden||options.muted)stopAll()
  else if(track)sync(track,volume,true)
 }
 return {sync,effect,visibility,get failed(){return problem},get current(){return track}}
}
