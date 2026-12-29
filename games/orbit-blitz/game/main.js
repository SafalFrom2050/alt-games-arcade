import {unpack} from './gl.js'
import {League} from './app.js'
import {logo} from './icons.js'
const cv=document.querySelector('canvas'),ui=document.getElementById('ui')
ui.innerHTML='<div id="load">'+logo()+'<div class="tag">Lighting the stadium…</div></div>'
async function load(){
 const g=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!g)throw Error('WebGL 2')
 const game=new League(cv,g,await unpack())
 if(location.hash==='#qa')window.orbit=game
}
load().catch(e=>{
 console.error(e)
 ui.innerHTML='<div id="load">'+logo()+'<p>Orbit Blitz needs WebGL 2 and a recent browser.</p><button type="button">Try again</button></div>'
 ui.querySelector('button').addEventListener('click',()=>location.reload())
})
