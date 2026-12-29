// Samples are independent of rendering and the 120 Hz vehicle simulation.
// Bit positions match the browser's standard controller layout.
const unit=n=>Number.isFinite(n)?Math.min(1,Math.max(0,n)):0
const signed=n=>Number.isFinite(n)?Math.min(1,Math.max(-1,n)):0
const value=b=>unit(typeof b==='number'?b:b?.value??(b?.pressed?1:0))
export const key={accept:1,back:2,slide:4,recover:8,map:16,events:32,view:256,pause:512,up:4096,down:8192,left:16384,right:32768}
export const labels={
 xbox:{accept:'A',back:'B',slide:'X',recover:'Y',gas:'RT',brake:'LT',map:'LB',events:'RB',pause:'Menu'},
 ps:{accept:'×',back:'○',slide:'□',recover:'△',gas:'R2',brake:'L2',map:'L1',events:'R1',pause:'Options'}
}
function pressure(v){return unit((v-.035)/.95)}
export function steering(x){
 // Ignore centre drift. Preserve precision around zero and reach full lock
 // just before the physical rim, even on a slightly worn stick.
 const t=unit((Math.abs(x)-.13)/.84)
 return t?Math.sign(x)*t*(.64+.36*t):0
}
export function samplePad(pad){
 if(!pad||pad.connected===false||!pad.axes||!pad.buttons)return null
 const {buttons:b,axes:a,id=''}=pad
 const ps=/dualshock|dual[ -]?sense|playstation|054c|wireless controller/i.test(id)&&!/xbox|xinput/i.test(id)
 const ds4=/dualshock\s*4|05c4|09cc|0ba0/i.test(id)
 // Some Windows drivers expose a raw DS4 HID report. Only interpret its
 // axes when the device and report shape both match. Idle axes on arbitrary
 // joysticks must never be mistaken for half-pressed triggers.
 const raw=pad.mapping===''&&ds4&&a.length===10&&b.length===14
 const standard=pad.mapping==='standard'||(!pad.mapping&&/xbox|xinput/i.test(id)&&a.length===4&&b.length>=16)
 if(!raw&&!standard||a.length<2||b.length<10)return null
 let held=0
 for(let i=0;i<(raw?12:16);i++){
   const btn=b[raw&&i<3?[1,2,0][i]:i]
   if(btn?.pressed||value(btn)>.5)held|=1<<i
 }
 if(raw){
   // HID hat ranges from -1 (up) through +1 (up-left), outside at rest.
   const h=(a[9]+1)*3.5
   if(Math.abs(h-Math.round(h))<.08)held|=([1,9,8,10,2,6,4,5][Math.round(h)]||0)<<12
 }
 const trigger=i=>{
   if(!raw)return pressure(value(b[i]))
   const v=a[i-3]
   return Number.isFinite(v)&&(v!==0||value(b[i]))?pressure((v+1)/2):0
 }
 const gas=trigger(7),brake=trigger(6)
 const x=signed(a[0]),y=signed(a[1])
 const arrow=Number(!!(held&key.right))-Number(!!(held&key.left))
 const turn=arrow||steering(x)
 const stick=Math.abs(x)>=Math.abs(y)?(x<0?key.left:key.right):(y<0?key.up:key.down)
 const distance=Math.max(Math.abs(x),Math.abs(y))
 const active=!!(held||gas||brake||distance>.19)
 return {index:pad.index,ps,family:ps?(ds4?'DualShock 4':'PlayStation'):/xbox|xinput/i.test(id)?'Xbox':'Gamepad',
   gas,brake,turn,arrow,slide:!!(held&key.slide),held,stick,distance,active,scroll:signed(a[raw?5:3])}
}

// One owner and one edge history per device. A DS4 can be visible twice
// (Bluetooth and virtual XInput), sometimes a frame apart. Never add their
// axes or execute one press on both. An idle pad can yield to another one.
export function gamepadSession(){
 let owner,history=new Map(),lastActive=-Infinity,blocked=false
 let repeatAt=0,lastDir=0
 const reset=()=>{history.clear();blocked=true;lastDir=0}
 function read(pads,now){
   const next=new Map()
   let unsupported=false
   for(const source of pads){
     if(!source||source.connected===false)continue
     const p=samplePad(source)
     if(!p){unsupported=true;continue}
     const prev=history.get(p.index)
     p.pressed=p.held&~(prev?.held||0)
     p.started=p.active&&!prev?.active
     next.set(p.index,p)
   }
   const lost=owner!=null&&!next.has(owner)
   history=next
   if(lost){owner=undefined;blocked=true;lastDir=0;lastActive=-Infinity}
   let current=next.get(owner)
   if(!current?.active&&(!current||now-lastActive>=220)){
     let choice
     for(const p of next.values()){
       if(!(p.started||p.pressed))continue
       if(!choice||p.ps&&!choice.ps)choice=p
     }
     if(choice&&choice.index!==owner){current=choice;owner=choice.index;lastDir=0}
   }
   const report={lost,unsupported,count:next.size,pad:current||next.values().next().value,pressed:0,direction:0,engaged:false}
   if(blocked){
     if(![...next.values()].some(p=>p.active))blocked=false
     return report
   }
   if(!current)return report
   if(current.active)lastActive=now
   report.engaged=true
   report.pressed=current.pressed
   const dpad=current.held&(key.up|key.down|key.left|key.right)
   const threshold=lastDir===current.stick ? .35 : .57
   const direction=dpad?dpad&-dpad:current.distance>=threshold?current.stick:0
   if(direction&&(direction!==lastDir||now>=repeatAt)){
     report.direction=direction
     repeatAt=now+(direction!==lastDir?370:135)
   }
   lastDir=direction
   return report
 }
 return {read,reset}
}
