import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {keys,sample,session,neighbour} from '../gamepad.js'

const inPad=(args={})=>({id:'Gamepad',index:0,axes:[0,0,0,0],buttons:Array(17).fill(0),mapping:'standard',...args})
function press(i,options,value=1){
  const p=inPad(options)
  p.buttons[i]={value,pressed:value>=.5}
  return p
}

test('the self-contained Skyloop project carries the same controller code',()=>{
  const read=file=>readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r','')
  assert.equal(read('../gamepad.js'),read('../../tiny-world/game/gamepad.js'))
})
test('a standard map means positions independent of branding',()=>{
  for(const [id,name] of [['Xbox One','A'],['Wireless Controller (054c)','×'],['Wireless Pro Pad','South']]){
    const s=sample(press(0,{id}))
    assert.ok(s.down(keys.south))
    assert.equal(s.label('south'),name)
    assert.equal(s.held,1)
    assert.equal(sample(press(7,{id},.4)).held,keys.rt)
    assert.equal(sample(press(7,{id},.19)).held,0)
  }
})
test('radial dead zone, diagonal normalization, D-pad and precise sticks',()=>{
  const drift=sample(inPad({axes:[-.11,.08,.13,.05]}))
  assert.equal(drift.active,false)
  assert.deepEqual([drift.x,drift.y,drift.rx,drift.ry],[0,0,0,0])
  const moved=sample(inPad({axes:[1,1,0,-.6]}))
  assert.ok(Math.abs(Math.hypot(moved.x,moved.y)-1)<1e-6)
  assert.ok(moved.ry<-.4&&moved.ry>-.6)
  const p=press(12,{axes:[1,0]})
  p.buttons[14]=1
  const v=sample(p)
  assert.ok(v.x<-.7&&v.y<-.7&&Math.hypot(v.x,v.y)<=1.00001)
  assert.equal(sample(inPad({axes:[Infinity,NaN]})).active,false)
})
test('raw USB DS4 reports use the HID hat, face order and separate trigger axes',()=>{
  const raw=()=>inPad({id:'Wireless Controller VID 054c PID 09cc',mapping:'',buttons:Array(14).fill(0),axes:[0,0,-1,-1,-1,1,0,0,0,1.28]})
  const resting=sample(raw())
  assert.equal(resting.held,0)
  assert.ok(Math.abs(resting.rx+Math.SQRT1_2)<1e-6)
  assert.ok(resting.ry>.7)
  assert.equal(sample(press(0,raw())).held,keys.west)
  assert.equal(sample(press(1,raw())).held,keys.south)
  assert.equal(sample(press(2,raw())).held,keys.east)
  const tilted=raw()
  tilted.axes[9]=-5/7;tilted.axes[4]=.91
  assert.equal(sample(tilted).held,keys.up|keys.right|keys.rt)
  tilted.mapping='standard'
  assert.equal(sample(press(0,tilted)).held,keys.south)
})
test('support conventional twin stick reports and ignore unknown devices',()=>{
  assert.ok(sample(inPad({mapping:'',id:'USB pad'})))
  assert.equal(sample(inPad({mapping:'',axes:[0,0,0,1,1,1,1]})),null)
  assert.equal(sample(inPad({mapping:'xr-standard'})),null)
  assert.equal(sample(inPad({axes:[]})),null)
  assert.equal(sample(inPad({connected:false})),null)
  assert.equal(sample(null),null)
})
test('a held button cannot activate a second screen or fire twice',()=>{
  const s=session(),a=press(0)
  assert.ok(s.read([a],0).pad.hit(keys.south))
  assert.equal(s.read([a],40).pad.pressed,0)
  s.reset()
  assert.equal(s.read([a],60).pad,undefined)
  assert.equal(s.read([a],1000).pad,undefined)
  s.read([inPad()],1030)
  assert.equal(s.read([a],1070).pad.pressed,1)
})
test('one active controller even with a delayed virtual duplicate',()=>{
  const s=session(),a=press(0,{id:'Xbox Controller'}),b=press(0,{index:1,id:'DualShock 4'})
  assert.equal(s.read([a],0).pad.pressed,1)
  assert.equal(s.read([a,b],10).pad.pressed,0)
  assert.equal(s.read([inPad(),b],24).pad.pressed,0)
  assert.equal(s.read([null,b],50).lost,true)
  assert.equal(s.read([null,b],120).pad,undefined)
  s.read([null,inPad({index:1})],150)
  assert.equal(s.read([null,b],200).pad.index,1)
  assert.equal(s.read([],222).lost,true)
  assert.equal(s.read([],250).lost,false)
})
test('navigation repeat has an initial delay and resets across directions',()=>{
  const s=session(),up=press(12),right=press(15)
  assert.equal(s.read([up],1).pad.turn,keys.up)
  assert.equal(s.read([up],329).pad.turn,0)
  assert.equal(s.read([up],382).pad.turn,keys.up)
  assert.equal(s.read([up],401).pad.turn,0)
  assert.equal(s.read([right],402).pad.turn,keys.right)
})
test('spatial navigation follows visible rows and columns',()=>{
  const rect=(x,y,w=100)=>({left:x,top:y,right:x+w,bottom:y+47})
  const row=[rect(0,0),rect(121,0),rect(0,60,221),rect(0,121)]
  assert.equal(neighbour(row[0],row,keys.right),1)
  assert.equal(neighbour(row[0],row,keys.down),2)
  assert.equal(neighbour(row[2],row,keys.up),0)
  assert.equal(neighbour(row[0],row,keys.left),-1)
})
