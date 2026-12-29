// The pack's fitting mirror uses the same rig, materials and WebGL context
// as the adventure. Trying a locked cap never changes the saved explorer.
import {hats} from './moss.js'
import {unlocked} from './story.js'
import {PI} from './yard.js'

const styles=[
  ['Poppy','Moss’s first cap, stitched from a fallen petal.'],
  ['Fern','Build the twig cabin at Leaf Lodge.'],
  ['Violet','Take three drops of dew to Mr. Purl at Berry Bank.'],
  ['Lagoon','Read all six brass buttons, including the one underground.'],
  ['Sunbell','Ring the Sunbell on the hill.']
]
export function fittingRoom(){
  const buttons=styles.map(([name],i)=>
    '<button class="hat" aria-label="'+name+'" data-act="try-'+i+'"><em style="--hat:#'+hats[i].toString(16).padStart(6,'0')+'"></em></button>').join('')
  return '<div id="stand" tabindex="0" aria-label="Moss in 3D. Drag or use the arrow keys to turn.">'+
    '<button data-act="left" aria-label="Turn left">‹</button><button data-act="right" aria-label="Turn right">›</button>'+
    '</div><section id="swatches"><h3 id="capName"></h3><div class="row">'+buttons+'</div>'+
    '<p role="status" id="capNote"></p><button data-act="wear" class="gold wide"></button></section>'
}
export function fit(g,onChange){
  const worn=unlocked(g)
  const model={...g,x:0,y:0,z:0,a:PI-.47,zone:'',riding:'',lift:0,step:0,
    speed:0,vy:0,swing:0,hurt:0,under:false,dark:0,rain:0,outcome:'',floating:false}
  const stage=document.getElementById('stand'),root=document.getElementById('swatches')
  const button=root.querySelector('[data-act=wear]')
  let point,rect
  function display(){
    const i=model.hat
    root.querySelectorAll('.hat').forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(i===j))
      b.classList.toggle('locked',!worn[j])
    })
    root.querySelector('#capName').textContent=styles[i][0]
    root.querySelector('#capNote').textContent=worn[i]&&i!==0?'Unlocked  ·  '+styles[i][0]+' cap':styles[i][1]
    button.textContent=!worn[i]?'Locked':i===g.hat?'Back to pack':'Wear '+styles[i][0]
    button.disabled=!worn[i]
    rect=null
    onChange()
  }
  stage.onpointerdown=e=>{
    if(point||e.target!==stage||e.button!==0)return
    stage.setPointerCapture(e.pointerId)
    point={x:e.clientX,a:model.a,id:e.pointerId}
  }
  stage.onpointermove=e=>{
    if(e.pointerId!==point?.id)return
    model.a=point.a-(e.clientX-point.x)*6.28/stage.clientWidth
    onChange()
  }
  stage.onlostpointercapture=e=>{if(e.pointerId===point?.id)point=null}
  function turn(direction){
    model.a+=direction*PI/5
    onChange()
  }
  display()
  return {
    turn,
    get angle(){return model.a},
    select(i){if(styles[i]){model.hat=i;display()}},
    wear(){if(!worn[model.hat])return false;g.hat=model.hat;return true},
    render(paint,width,height,t,resize=false){
      if(!rect||resize)rect=stage.getBoundingClientRect()
      paint.portrait(model,t,width,height,rect)
    }
  }
}
