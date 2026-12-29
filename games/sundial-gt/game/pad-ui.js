import {gamepadSession,key,labels} from './gamepad.js'
import {padNavigation} from './pad-nav.js'
import {heading,button} from './panels.js'

const by=id=>document.getElementById(id)
const actions=[['accept','Select / interact'],['back','Back'],['slide','Slide'],['recover','Recover'],
 ['map','Island map'],['events','Events'],['pause','Pause / resume']]
const driveCommands=[[key.pause,'pause'],[key.map|key.view,'map'],[key.events,'events'],[key.recover,'recover'],[key.accept,'interact'],[key.up,'workshop'],[key.down,'conditions']]
const prompt=(name,caption)=>'<span class="pad-binding"><b data-bind="'+name+'"></b>'+caption+'</span>'
const meter=(name,title)=>'<div class="test-axis '+name+'"><span><b data-bind="'+name+'"></b> '+title+
  '</span><output id="axis-'+name+'">0%</output><div><i></i></div></div>'

function tester(){
 return heading('Controller','<span id="pad-state" role="status">Press a button to connect</span>')+
  '<div class="pad-test">'+meter('brake','Brake<span class="reverse-note"> / reverse</span>')+meter('gas','Gas')+
  meter('turn','Steering')+'</div>'+
  '<div class="pad-guide">'+actions.map(a=>prompt(...a)).join('')+
  '<span class="pad-binding"><b>↑ ↓</b>Garage / World</span></div>'+
  '<p id="pad-info"></p>'+
  '<div class="pad-footer"><label for="pad-style">Button labels</label>'+
  '<select id="pad-style"><option value="auto">Automatic</option><option value="xbox">Xbox</option>'+
  '<option value="ps">PlayStation</option></select>'+button('back','Done','','primary')+'</div>'
}
function setText(el,value){if(el.textContent!==value)el.textContent=value}
function display(report,style,unavailable){
 const pad=report?.pad
 const msg=unavailable?'Gamepad access unavailable':pad?pad.family+' connected':
  report?.unsupported?'Unrecognised controller':'Press a button to connect'
 setText(by('pad-state'),msg)
 setText(by('sheet').querySelector('.pad-footer button'),pad?style.back+'  Done':'Done')
 const info=unavailable?'Try opening the game in a full browser with gamepad support.':
  !pad?report?.unsupported?'Try a USB connection or a standard controller layout.':
  'Connect by USB or Bluetooth, click inside the game, then press a controller button.':
  'Test inputs here. D-pad ← → changes labels. Press '+style.back+' to return.'
 setText(by('pad-info'),info)
 for(const el of by('sheet').querySelectorAll('[data-bind]')){
   const name=el.dataset.bind
   setText(el,style[name]||'Left stick')
   const lit=name==='turn'?pad?.turn:name==='gas'||name==='brake'?pad?.[name]:pad?.held&key[name]
   el.classList.toggle('lit',!!lit)
 }
 for(const name of ['turn','gas','brake']){
   const el=by('axis-'+name),n=Math.round((pad?.[name]||0)*100),turn=name==='turn'
   const value=(turn&&n?(n<0?'← ':'→ '):'')+Math.abs(n)+'%'
   if(el.textContent===value)continue
   el.textContent=value
   const bar=el.nextElementSibling.firstElementChild
   bar.style.width=Math.abs(n)*(turn?.5:1)+'%'
   if(turn)bar.style.left=50+Math.min(0,n)/2+'%'
 }
}
export function gamepads({panel,controls,prefs,save,command,wake}){
 const session=gamepadSession(),navigate=padNavigation(by('launch'))
 // Already-held buttons should not launch a race when a game loads.
 session.reset()
 const root=document.documentElement,button=by('pad-check')
 let report,style,using=false,unavailable=false,suspended=false,hadDrive=false
 function hints(on){
   using=on
   if(!on){root.removeAttribute('data-gt-pad');return}
   root.dataset.gtPad=style===labels.ps?'ps':'xbox'
   for(const name of ['brake','gas','slide']){
     by('pads').querySelector('[data-pedal='+name+']').dataset.key=style[name]
   }
   by('offer').dataset.key=style.accept
   by('launch').querySelector('[data-action=free]').dataset.key=style.accept
 }
 function currentStyle(){
   return labels[prefs.buttons]||labels[report?.pad?.ps?'ps':'xbox']
 }
 function backToKeys(){
   if(using)hints(false)
   hadDrive=false
   controls.pad(null)
 }
 function blur(){
   suspended=true
   session.reset()
   backToKeys()
 }
 const clear=()=>{
   suspended=false
   if(using&&report?.pad?.active)session.reset()
   backToKeys()
 }
 window.addEventListener('focus',()=>{suspended=false})
 window.addEventListener('pointerdown',clear,true)
 window.addEventListener('keydown',clear,true)
 function show(){
   panel.show('pad-sheet',tester())
   const select=by('pad-style')
   select.value=prefs.buttons||'auto'
   select.onchange=()=>{
     prefs.buttons=select.value
     save()
     style=currentStyle()
     if(using)hints(true)
     display(report,style,unavailable)
   }
   display(report,currentStyle(),unavailable)
 }
 function disconnect(){
   backToKeys()
   command('pause')
   const head=by('sheet').querySelector('header small')
   if(head&&by('sheet').classList.contains('pause-sheet'))head.textContent='Controller disconnected'
 }
 function update(now,mode,locked){
   if(suspended||unavailable)return
   let list
   try{
     list=navigator.getGamepads()
   }catch{
     unavailable=true
     report=null
     if(hadDrive&&mode==='drive'&&!locked)disconnect()
     else backToKeys()
     button.classList.remove('connected')
     if(by('pad-state'))display(null,currentStyle(),true)
     return
   }
   report=session.read(list,now)
   const {pad,engaged,pressed,direction,lost}=report
   const fresh=currentStyle()
   if(button.classList.contains('connected')!==!!pad){
     button.classList.toggle('connected',!!pad)
     button.title=pad?'Controller connected · Test controls':'Controller settings and test'
   }
   if(lost){
     if(hadDrive&&mode==='drive'&&!locked){disconnect();return}
     backToKeys()
   }
   if(style!==fresh){style=fresh;if(using)hints(true)}
   if(engaged&&pad.active&&!using){hints(true);wake()}
   if(mode==='menu'&&by('sheet').open&&by('pad-state')){
     display(report,style,unavailable)
     if(pressed&(key.back|key.pause))command('back')
     else if(pressed&(key.left|key.right)){
       const select=by('pad-style')
       select.selectedIndex=(select.selectedIndex+(pressed&key.left?2:1))%3
       select.dispatchEvent(new Event('change'))
     }
     return
   }
   if(!engaged||!using)return
   if(mode==='drive'){
     hadDrive=true
     if(locked){if(pressed&key.accept)command('interact');return}
     controls.pad(pad)
     if(pressed){
       for(const [bit,action] of driveCommands){
         if(pressed&bit){command(action);break}
       }
     }
   }else{
     hadDrive=false
     navigate(mode,pressed,direction,command,pad.scroll)
   }
 }
 return {update,blur,show,get hints(){return using?style:null}}
}
