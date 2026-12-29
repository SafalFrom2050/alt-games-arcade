import assert from 'node:assert/strict'
import {test} from 'node:test'
import {gamepadSession,samplePad,key,steering} from '../game/gamepad.js'
import {neighbour} from '../game/pad-nav.js'
import {readPassport,writePassport} from '../game/events.js'

const ds='Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)'
const xbox='Xbox 360 Controller (XInput STANDARD GAMEPAD)'
function device(id=xbox,index=0,active={},axes=[0,0,0,0]){
 return {id,index,mapping:'standard',axes,connected:true,
   buttons:Array.from({length:17},(_,i)=>({pressed:active[i]>=.5,value:active[i]||0}))}
}
test('Xbox and DualShock 4 retain physical triggers, face positions and stick precision',()=>{
 for(const id of [xbox,ds]){
   const s=samplePad(device(id,2,{2:1,6:.28,7:.73},[-.6,.1,0,0]))
   assert.equal(s.ps,id===ds)
   assert(s.turn<-.41&&s.turn>-.56)
   assert(s.slide&&s.brake>.24&&s.brake<.28&&s.gas>.7&&s.gas<.76)
   assert.equal(samplePad(device(id,2,{0:1,3:1,9:1})).held,key.accept|key.recover|key.pause)
   const idle=samplePad(device(id,0,{6:.02,7:.015},[.09,-.08,0,0]))
   assert(!idle.turn&&!idle.active&&!idle.brake&&!idle.gas)
   assert.equal(samplePad(device(id,0,{6:1,7:1,14:1})).turn,-1)
 }
 assert.equal(steering(1),1);assert.equal(steering(-1),-1)
 for(let i=1;i<=100;i++)assert(steering(i/100)>=steering((i-1)/100))
})
test('Driver-specific HID conversion is restricted to the raw Windows DualShock 4 report',()=>{
 const raw={...device(ds,0,{1:1,6:1,7:1}),mapping:'',axes:[0,0,0,-.5,1,0,0,0,0,1],buttons:device(ds,0,{1:1,6:1,7:1}).buttons.slice(0,14)}
 const pad=samplePad(raw)
 assert(pad.held&key.accept&&pad.held&key.up&&pad.held&key.left)
 assert.equal(pad.gas,1);assert(pad.brake>.2&&pad.brake<.24)
 assert.equal(samplePad({...raw,id:'Unknown joystick'}),null)
 assert.equal(samplePad({...raw,connected:false}),null)
 assert.equal(samplePad({}),null)
})
test('Only one menu press survives a mirrored Xbox and Bluetooth input arriving one frame apart',()=>{
 const s=gamepadSession(),a=device(xbox,0,{0:1}),b=device(ds,1,{0:1})
 assert.equal(s.read([null,b],0).pressed,key.accept)
 assert.equal(s.read([a,b],16).pressed,0)
 assert.equal(s.read([a,device(ds,1)],32).pressed,0)
 assert.equal(s.read([a,device(ds,1)],280).pressed,0)
 s.read([device(),device(ds,1)],320)
 const next=s.read([a,device(ds,1)],400)
 assert.equal(next.pad.index,0);assert.equal(next.pressed,key.accept)
 const twin=gamepadSession().read([a,b],50)
 assert.equal(twin.pressed,key.accept)
 assert.equal(twin.pad.family,'DualShock 4')
})
test('An unplug or loss of focus consumes held inputs until the device returns to neutral',()=>{
 const s=gamepadSession(),full=device(xbox,0,{7:1,9:1}),twin=device(ds,1,{7:1,9:1})
 assert(s.read([full],1).engaged)
 assert(s.read([null,twin],2).lost)
 assert(!s.read([null,twin],3).engaged)
 s.read([null,device(ds,1)],4)
 assert.equal(s.read([null,twin],5).pressed&key.pause,key.pause)
 s.reset();assert(!s.read([null,twin],6).engaged)
 s.read([null,device(ds,1)],7)
 assert.equal(s.read([null,twin],8).pressed&key.pause,key.pause)
})
test('Holding a direction repeats after a delay and action buttons do not repeat',()=>{
 const s=gamepadSession(),down=device(ds,0,{3:1},[0,.83,0,0])
 assert.equal(s.read([down],0).direction,key.down)
 assert.equal(s.read([down],333).direction,0)
 const repeated=s.read([down],380)
 assert.equal(repeated.direction,key.down);assert.equal(repeated.pressed,0)
 assert.equal(s.read([device(ds,0,{},[0,-.7,0,0])],400).direction,key.up)
})
test('Menu navigation follows the rendered grid and handles spanning buttons',()=>{
 const rect=(left,top,width=96)=>({left,top,right:left+width,bottom:top+38})
 const grid=[rect(0,0,200),rect(0,48),rect(104,48),rect(0,96),rect(104,96)]
 assert.equal(neighbour(grid[0],grid,key.down),1)
 assert.equal(neighbour(grid[1],grid,key.right),2)
 assert.equal(neighbour(grid[2],grid,key.down),4)
 assert.equal(neighbour(grid[4],grid,key.left),3)
 assert.equal(neighbour(grid[2],grid,key.up),0)
})
test('Saved button labels can override a virtual Xbox driver without changing old saves',()=>{
 const book=readPassport(JSON.stringify({version:1,settings:{buttons:'unknown',sound:false}}))
 assert.equal(book.settings.buttons,'auto')
 book.settings.buttons='ps'
 const again=readPassport(writePassport(book))
 assert.equal(again.settings.buttons,'ps')
 assert.equal(again.settings.sound,false)
})
