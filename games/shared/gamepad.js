// Canonical source for the six games. Tiny World's upload includes a verbatim
// copy because a multi-file Skyloop artifact must resolve all imports locally.
export const keys={
  south:1,east:2,west:4,north:8,lb:16,rb:32,lt:64,rt:128,
  view:256,start:512,l3:1024,r3:2048,up:4096,down:8192,left:16384,right:32768
}
const labels={
  ps:['×','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3'],
  xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS click','RS click'],
  pad:['South','East','West','North','L1','R1','L2','R2','Select','Start','L3','R3']
}
const signed=n=>Number.isFinite(n)?Math.max(-1,Math.min(n,1)):0
function stick(u,v){
  const x=signed(u),y=signed(v),r=Math.hypot(x,y)
  const f=r>.17?Math.min(1,(r-.17)/.8)/r:0
  return f?[x*f,y*f]:[0,0]
}
export function sample(device){
  if(!device||device.connected===false)return null
  const {mapping,id='',buttons:b,axes:a}=device
  if(!a||!b||b.length<10||a.length<2)return null
  const xbox=/xbox|xinput/i.test(id)
  const ps=!xbox&&/dualshock|dual[ -]?sense|playstation|054c|wireless controller/i.test(id)
  // Windows can expose a DS4 twice. Decode raw HID only on a matching
  // device AND report shape. A flight stick's idle throttle is not a trigger.
  const raw=!mapping&&/dualshock\s*4|05c4|09cc|0ba0/i.test(id)&&a.length===10&&b.length===14
  const common=!mapping&&a.length===4&&b.length>=16
  if(mapping!=='standard'&&!raw&&!common)return null
  let held=0
  for(let i=0;i<(raw?12:16);i++){
    const button=b[raw&&i<3?[1,2,0][i]:i]
    const v=typeof button==='number'?button:button?.value
    if(button?.pressed||v>(i===6||i===7 ? .32 : .5))held|=1<<i
  }
  if(raw){
    const h=(a[9]+1)*3.5,k=Math.round(h)
    if(Math.abs(h-k)<.08)held|=([1,9,8,10,2,6,4,5][k]||0)<<12
    for(const i of [3,4])if(a[i]!==0&&a[i]>-.36)held|=1<<(i+3)
  }
  const [sx,sy]=stick(a[0],a[1]),[rx,ry]=stick(a[2],a[raw?5:3])
  const dx=Number(!!(held&keys.right))-Number(!!(held&keys.left))
  const dy=Number(!!(held&keys.down))-Number(!!(held&keys.up))
  const div=Math.max(1,Math.hypot(dx,dy))
  const x=(dx||dy)?dx/div:sx,y=(dx||dy)?dy/div:sy
  const family=ps?'ps':xbox?'xbox':'pad'
  const active=!!held||Math.hypot(x,y,rx,ry)>.075
  const distance=Math.max(Math.abs(x),Math.abs(y))
  const dir=Math.abs(x)>Math.abs(y)?(x<0?keys.left:keys.right):(y<0?keys.up:keys.down)
  return {index:device.index,family,held,active,x,y,rx,ry,dir,distance,
    label:name=>labels[family][Math.log2(keys[name])]||({Stick:'Left stick','Right-stick':'Right stick'})[name]||name,
    down:mask=>!!(held&mask),hit(mask){return !!(this.pressed&mask)}}
}

// One owner prevents doubled actions from a physical pad and a virtual one.
// Keep each device's edge history even while a different pad owns the game.
export function session(){
  let owner,previous=new Map(),lastActive=-Infinity,blocked=false,repeatAt=0,lastDir=0
  function reset(){blocked=true;lastDir=0}
  function read(pads,now){
    const next=new Map()
    for(const device of pads){
      const p=sample(device)
      if(!p)continue
      const before=previous.get(p.index)
      p.pressed=p.held&~(before?.held||0)
      p.started=p.active&&!before?.active
      next.set(p.index,p)
    }
    const lost=owner!=null&&!next.has(owner)
    previous=next
    if(lost){owner=undefined;lastActive=-Infinity;reset()}
    let pad=next.get(owner)
    if(!pad?.active&&(!pad||now-lastActive>=220)){
      let choice
      for(const p of next.values())if((p.started||p.pressed)&&(!choice||p.family==='ps'))choice=p
      if(choice&&choice.index!==owner){pad=choice;owner=pad.index;lastDir=0}
    }
    if(blocked){
      if(![...next.values()].some(p=>p.active))blocked=false
      return {lost}
    }
    if(!pad)return {lost}
    if(pad.active)lastActive=now
    const dir=pad.distance>=(lastDir===pad.dir ? .32 : .53)?pad.dir:0
    pad.turn=0
    if(dir&&(dir!==lastDir||now>=repeatAt)){
      pad.turn=dir
      repeatAt=now+(dir!==lastDir?370:135)
    }
    lastDir=dir
    return {lost,pad}
  }
  return {read,reset}
}

export function neighbour(current,choices,direction){
  const horizontal=direction===keys.left||direction===keys.right
  const sign=direction===keys.left||direction===keys.up?-1:1
  const axes=r=>horizontal?[r.left,r.right,r.top,r.bottom]:[r.top,r.bottom,r.left,r.right]
  const [a,b,c,d]=axes(current)
  let best=-1,cost=Infinity
  choices.forEach((choice,i)=>{
    const [l,r,t,u]=axes(choice)
    const forward=sign*(l+r-a-b)/2
    if(forward<4)return
    const offset=Math.abs(t+u-c-d)/2
    const gap=Math.max(0,t-d,c-u)
    const score=forward+offset*.45+gap*2.4+(gap>0?Math.min(120,(b-a)*.9):0)
    if(score<cost-1){best=i;cost=score}
  })
  return best
}

// Native controls can be replaced by an A2UI surface after first paint.
// Resolve the visible buttons each time navigation changes, across open roots.
function controls(root){
  const found=[]
  function visit(node){
    for(const el of node.querySelectorAll('*')){
      if(el.shadowRoot)visit(el.shadowRoot)
      if(!el.matches('button,summary,select,input:not([type=hidden]),[role=button]')||
         el.matches(':disabled,[aria-disabled=true]')||el.closest('[inert],[hidden]'))continue
      if(el.getClientRects().length&&getComputedStyle(el).visibility==='visible')found.push(el)
    }
  }
  visit(root)
  return found
}
function adjust(el,step){
  if(el.tagName==='SELECT'){
    const items=Array.from(el.options).filter(o=>!o.disabled)
    if(!items.length)return
    const i=items.findIndex(o=>o.selected)
    el.value=items[(i+step+items.length)%items.length].value
  }else if(el.type==='range'){
    if(step>0)el.stepUp()
    else el.stepDown()
  }else return false
  el.dispatchEvent(new Event('input',{bubbles:true}))
  el.dispatchEvent(new Event('change',{bubbles:true}))
  return true
}

function navigation(game){
  let anchor,original,token
  function clear(){
    if(anchor){
      for(const [prop,value,priority] of original)anchor.style.setProperty(prop,value,priority)
      anchor=null
    }
  }
  function focus(el){
    clear()
    if(!el)return
    anchor=el
    token=identity(el)
    original=['outline','outline-offset'].map(prop=>[prop,el.style.getPropertyValue(prop),el.style.getPropertyPriority(prop)])
    el.style.setProperty('outline','3px solid #ffdf56','important')
    el.style.setProperty('outline-offset','-4px','important')
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  function identity(el){
    return el.id||['action','act','do','cmd','skyloopAction'].map(k=>el.dataset[k]).find(Boolean)
  }
  function reset(){clear();token=null}
  function run(p,dt){
    const modal=Array.from(document.querySelectorAll('dialog[open]')).pop()
    const root=modal||game.root?.()||document
    if(p.hit(keys.east|keys.start)){
      if(modal?.classList.contains('skyloop-game-ui'))modal.dispatchEvent(new Event('cancel',{cancelable:true}))
      else if(modal?.classList.contains('skyloop-results')){
        if(p.hit(keys.east))modal.querySelector('[data-action=leave],[data-act=title]')?.click()
      }else if(p.hit(keys.start)&&game.start)game.start()
      else game.back()
      return
    }
    const scroll=Math.abs(p.ry)>.17
    const move=p.turn||p.hit(keys.lb|keys.rb|keys.south)
    const missing=anchor&&(!anchor.isConnected||anchor.closest('[hidden]')||!anchor.getClientRects().length)
    if(!move&&!scroll&&!missing&&anchor)return
    const items=controls(root)
    if(!items.length)return
    if(!items.includes(anchor)){
      const chosen=token&&items.find(n=>identity(n)===token)
      const field=modal?.classList.contains('skyloop-game-ui')&&items.find(n=>n.matches('input,select'))
      focus(chosen||field||(game.primary&&items.find(n=>n.matches(game.primary)))||
        items.find(n=>n.matches('button.primary,[data-skyloop-action=primary],.primary button'))||
        items.find(n=>!n.matches('.close, [data-action=leave]'))||items[0])
    }
    if(scroll){
      let target=anchor
      while(target&&target!==document.body){
        if(target.scrollHeight>target.clientHeight+1&&/scroll|auto/.test(getComputedStyle(target).overflowY))break
        target=target.parentElement||target.getRootNode().host
      }
      if(target)target.scrollTop+=p.ry*dt*700
    }
    if(p.hit(keys.lb|keys.rb)){
      const i=items.indexOf(anchor)
      focus(items[(i+(p.hit(keys.lb)?-1:1)+items.length)%items.length])
    }else if(p.hit(keys.south)){
      if(!adjust(anchor,1))anchor.click()
    }else if(p.turn){
      if((p.turn===keys.left||p.turn===keys.right)&&adjust(anchor,p.turn===keys.left?-1:1))return
      const i=neighbour(anchor.getBoundingClientRect(),items.map(n=>n.getBoundingClientRect()),p.turn)
      if(i>=0)focus(items[i])
    }
  }
  return {run,reset}
}

function element(tag,parent,css,text){
  const el=document.createElement(tag)
  el.style.cssText=css
  if(text)el.textContent=text
  parent.append(el)
  return el
}
function guide(game,p,close){
  const box=element('dialog',document.body,'position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(414px,93vw);height:fit-content;max-height:90vh;background:#112337;color:#f8ffff;overflow:auto;padding:clamp(12px,3vh,20px);border:1px solid #809ba9;border-radius:24px;box-shadow:0 0 0 100vmax #0009;font:500 14px/1.4 system-ui;text-align:left;z-index:2147483647;pointer-events:auto')
  box.dataset.padGuide=''
  box.setAttribute('aria-label','Controller guide')
  element('div',box,'font-size:11px;text-transform:uppercase;color:#85f4da;font-weight:800;letter-spacing:1.8px',document.title.split('|')[0])
  element('div',box,'font-weight:800;font-size:24px;margin-bottom:6px','Controller')
  for(const [name,action] of [...game.bindings,['start','Pause / resume'],['south east','Choose / back'],['lb rb','Cycle menu items'],['r3','Controller guide']]){
    const row=element('div',box,'display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid #ffffff20;padding:clamp(2px,.6vh,6px) 0')
    element('span',row,'',action)
    const group=element('div',row,'display:flex;align-items:center;gap:4px;flex-wrap:wrap;justify-content:flex-end')
    for(const key of name.split(' ')){
      const text=p.label(key)
      const color=({south:'#90ffb1',east:'#ff9c9c',west:'#99dcff',north:'#ffdf80'})[key]||'#cbebff'
      element('span',group,'display:inline-grid;place-items:center;line-height:1.15;min-height:22px;min-width:23px;padding:1px 6px;box-sizing:border-box;border:1px solid currentColor;border-radius:9px;font:750 '+(text.length===1?'15':'12')+'px system-ui;color:'+color,text)
    }
  }
  const done=element('button',box,'display:block;width:100%;min-height:42px;border:0;border-radius:16px;background:#85f4da;color:#08243a;font:bold 15px system-ui;cursor:pointer;margin:10px 0 0;padding:10px;text-align:center;position:static;transform:none','Done')
  done.type='button'
  done.onclick=close
  box.oncancel=e=>{e.preventDefault();close()}
  if(box.showModal)box.showModal()
  else box.open=true
  box.scrollTop=0
  return box
}

// Call from the game's existing animation loop. Feed its real action handlers
// so touch, keys and controller share gameplay rules and local saves.
export function controller(game){
  const input=session(),menu=navigation(game)
  let mode,last=0,box,notice,announced,used=false,label
  const clear=()=>{game.clear?.();menu.reset();input.reset()}
  function close(){
    if(box){box.close?.();box.remove();box=null}
    clear()
  }
  function fallback(){
    clear()
    if(used&&game.active())game.pause()
    used=false
  }
  window.addEventListener('blur',fallback)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)fallback()})
  for(const event of ['pointerdown','keydown'])window.addEventListener(event,e=>{
    if(box&&event==='keydown'){
      e.stopImmediatePropagation()
      if(e.key==='Escape'){e.preventDefault();close()}
      return
    }
    if(!used)return
    used=false
    notice?.remove()
    clear()
  },true)
  // Only measure the short connection hint when it appears or the screen changes.
  // Leave the thumb controls, tutorial message and objective readable.
  function placeNotice(){
    const el=notice
    if(!el?.isConnected)return
    const {height:h,width:w}=el.getBoundingClientRect()
    const top=innerHeight-h-parseFloat(getComputedStyle(el).bottom)
    const x=(innerWidth-w)*.5
    const blocked=[]
    const root=el.closest('dialog')||document
    for(const node of root.querySelectorAll('button,[role=button],input,select,kbd,.hint,#hint,#quest,.task,#task,#stick,#base,#call,#lesson,#cue')){
      const r=node.getBoundingClientRect()
      if(r.width&&r.height&&r.left<x+w+5&&r.right>x-5)blocked.push(r)
    }
    for(const y of [top,top-h-8,innerHeight*.73-h/2,innerHeight*.22-h/2]){
      if(y>=4&&blocked.every(r=>r.bottom+5<=y||r.top-5>=y+h)){
        el.style.transform='translate(-50%,'+Math.round(y-top)+'px)'
        return
      }
    }
    el.remove()
  }
  function announce(p){
    if(announced===p.family)return
    announced=p.family
    notice?.remove()
    const parent=Array.from(document.querySelectorAll('dialog[open]')).pop()||document.body
    const node=notice=element('div',parent,'position:fixed;inset:auto auto max(12px,env(safe-area-inset-bottom)) 50%;transform:translateX(-50%);width:max-content;max-width:86vw;padding:6px 12px;border-radius:22px;background:#10273cf5;color:#f2fffa;box-shadow:0 2px 10px #0005;z-index:2147483646;font:700 13px/1.4 system-ui;text-align:center;pointer-events:none',p.label('r3')+' for controls')
    node.setAttribute('role','status')
    node.dataset.padHint=''
    requestAnimationFrame(placeNotice)
    setTimeout(()=>node.remove(),2700)
  }
  function poll(now){
    if(document.hidden)return
    const dt=Math.max(0,Math.min(.075,(now-last)/1000))
    last=now
    let sources
    try{sources=navigator.getGamepads?.()||[]}catch{sources=[]}
    const next=game.mode()
    if(mode!==next){
      if(mode!==undefined)clear()
      mode=next
      if(notice?.isConnected)requestAnimationFrame(placeNotice)
    }
    const {pad:p,lost}=input.read(sources,now)
    if(lost){
      announced=null
      notice?.remove()
      fallback()
      return
    }
    if(!p||(!used&&!p.active))return
    if(p.active){used=true;label=p.label;announce(p)}
    if(box){
      if(p.hit(keys.south|keys.east|keys.start|keys.r3|keys.view))close()
      else box.scrollTop+=(p.ry||p.y)*dt*650
      return
    }
    if(game.view&&p.hit(keys.view)&&game.active())return game.view()
    if(p.hit(keys.view|keys.r3)){
      if(game.active())game.pause()
      clear()
      notice?.remove()
      box=guide(game,p,close)
    }else if(game.active()){
      if(p.hit(keys.start)){clear();game.pause()}
      else game.play(p,dt)
    }else menu.run(p,dt)
  }
  return {poll,get label(){return used?label:null}}
}
