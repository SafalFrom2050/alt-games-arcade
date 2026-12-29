import {session,keys,neighbour} from '../games/shared/gamepad.js'

const links=[...document.querySelectorAll('.game')]
const filter=document.getElementById('controller')
const hint=document.getElementById('pad-hint')
const reader=session()
let only=false,selected,launch
const visible=()=>links.filter(el=>!el.parentElement.hidden)
function highlight(el){
  selected?.classList.remove('selected')
  selected=el
  if(!el)return
  el.classList.add('selected')
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function toggle(){
  only=!only
  filter.setAttribute('aria-pressed',String(only))
  for(const link of links)link.parentElement.hidden=only&&!link.hasAttribute('data-controller')
  if(selected)highlight(visible().includes(selected)?selected:visible()[0])
}
filter.addEventListener('click',toggle)
function clear(){
  reader.reset()
  launch=null
  highlight(null)
  hint.hidden=true
}
for(const event of ['blur','pagehide','keydown','pointerdown'])window.addEventListener(event,clear)
function frame(now){
  if(document.hidden||!navigator.getGamepads)return
  let pads
  try{pads=navigator.getGamepads()||[]}catch{return}
  if(!pads.length&&!selected)return
  const {pad,lost}=reader.read(pads,now)
  if(lost){clear();return}
  if(!pad||(!selected&&!pad.active))return
  const items=visible()
  if(!selected){
    const current=items.includes(document.activeElement)?document.activeElement:items.find(el=>el.hasAttribute('data-controller'))
    highlight(current||items[0])
    hint.textContent=pad.label('south')+' opens a game · '+pad.label('north')+' filters for controller support'
    hint.hidden=false
  }
  if(pad.hit(keys.north)){
    launch=null
    toggle()
  }else if(pad.turn||pad.hit(keys.lb|keys.rb)){
    launch=null
    const next=pad.turn?neighbour(selected.getBoundingClientRect(),items.map(el=>el.getBoundingClientRect()),pad.turn)
      :(items.indexOf(selected)+(pad.hit(keys.lb)?-1:1)+items.length)%items.length
    if(next>=0)highlight(items[next])
  }else if(pad.hit(keys.south))launch=selected
  else if(launch&&!pad.down(keys.south)){
    const destination=launch
    launch=null
    if(destination===selected)destination.click()
  }
}
// Wait for release so opening a game cannot also press its Start button.
function update(now){frame(now);requestAnimationFrame(update)}
requestAnimationFrame(update)
