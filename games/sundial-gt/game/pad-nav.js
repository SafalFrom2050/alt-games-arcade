import {key} from './gamepad.js'

// Use the actual button positions. The same sheet may have two, three or
// four columns depending on the viewport and whether a phone is sideways.
export function neighbour(current,choices,direction){
 const horizontal=direction===key.left||direction===key.right
 const sign=direction===key.left||direction===key.up?-1:1
 const axes=r=>horizontal?[r.left,r.right,r.top,r.bottom]:[r.top,r.bottom,r.left,r.right]
 const [a,b,c,d]=axes(current)
 let best=-1,cost=Infinity
 choices.forEach((choice,i)=>{
   const [l,r,t,u]=axes(choice)
   const forward=sign*(l+r-a-b)/2
   if(forward<4)return
   const offset=Math.abs(t+u-c-d)/2
   const gap=Math.max(0,t-d,c-u)
   // Prefer the same row or column. For a spanning button, favour the
   // nearer edge and break symmetric ties in reading order.
   const score=forward+offset*.45+gap*2.4+(gap>0?Math.min(120,(b-a)*.9):0)
   if(score<cost-1){best=i;cost=score}
 })
 return best
}
const usable=node=>!node.disabled&&node.getClientRects().length>0
const all=root=>[...root.querySelectorAll('button,select,input')].filter(usable)
const primary=root=>root.querySelector('.race-card, #region, #destination, #stripe, #sky-hour')||
 root.querySelector('button.primary:enabled,[data-skyloop-action="primary"]')||
 all(root).find(el=>!el.classList.contains('close'))||root.querySelector('button')
const focus=el=>{
 if(!el||!el.isConnected)return
 if(document.activeElement!==el)el.focus({preventScroll:true})
 el.scrollIntoView({block:'nearest',inline:'nearest'})
}
function cycle(select,step){
 const items=Array.from(select.options).filter(o=>!o.disabled)
 if(!items.length)return
 const index=items.findIndex(o=>o.selected)
 const target=items[(index+items.length+step)%items.length]
 if(!target||target.selected)return
 select.value=target.value
 select.dispatchEvent(new Event('change',{bubbles:true}))
}
export function padNavigation(launch){
 let anchor=null
 return function navigate(mode,pressed,direction,command,scroll){
   const root=mode==='start'?launch:document.querySelector('dialog[open]')
   if(!root)return
   const setting=root.classList.contains('skyloop-game-ui')
   const result=root.classList.contains('skyloop-results')
   const attached=anchor&&anchor.isConnected&&root.contains(anchor)
   if(!attached){
     anchor=setting?root.querySelector('input,select'):primary(root)
     if(!anchor)return
     focus(anchor)
   }
   if(Math.abs(scroll)>.3)root.scrollTop+=scroll*16
   if(pressed&key.back||pressed&key.pause&&mode==='menu'){
     if(setting)root.dispatchEvent(new Event('cancel',{cancelable:true}))
     else if(result)root.querySelector('[data-action=leave]')?.click()
     else if(mode!=='start')command('back')
     return
   }
   // The shoulders flip event islands, map destinations and garage cars
   // without requiring a trip up to a select box or a tiny arrow.
   if(pressed&(key.events|key.map)){
     const step=pressed&key.events?1:-1
     const picker=root.querySelector('#series,#region,#destination')
     const previous=anchor.dataset.action
     if(picker){
       cycle(picker,step)
       const replacement=root.querySelector('#'+picker.id)
       anchor=anchor===picker?replacement:root.querySelector('.race-card')||
         all(root).find(el=>previous&&el.dataset.action===previous)||primary(root)
       focus(anchor)
     }else if(root.querySelector('.showroom button')){
       root.querySelectorAll('.showroom button')[step===1?1:0].click()
     }else if(mode==='start')command(step===1?'events':'map')
     return
   }
   const accept=!!(pressed&key.accept)
   const horizontal=direction===key.left||direction===key.right
   if(anchor.tagName==='SELECT'&&(horizontal||accept)){
     const id=anchor.id
     cycle(anchor,direction===key.left?-1:1)
     anchor=document.getElementById(id)
     focus(anchor)
   }else if(accept||mode==='start'&&pressed&key.pause){
     // Shared results and settings own their close handlers. Use the same
     // actions as touch, never submit a guest name or score automatically.
     if(anchor.matches('button,input[type=checkbox]')){
       const action=anchor.dataset.action
       anchor.click()
       if(action&&!anchor.isConnected&&root.open&&action.startsWith('toggle-')){
         anchor=all(root).find(el=>el.dataset.action===action)
         focus(anchor)
       }
     }
   }else if(direction){
     const items=all(root)
     const i=neighbour(anchor.getBoundingClientRect(),items.map(n=>n.getBoundingClientRect()),direction)
     if(i>=0){anchor=items[i];focus(anchor)}
   }
 }
}
