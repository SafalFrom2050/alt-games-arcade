import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {unpackCourier} from '../game/moss.js'
import {courierPose,footfall,grip,rows} from '../game/moss-pose.js'
import {joints,indexCount,lightCount,vertexCount} from '../game/moss-data.js'
import {fresh} from '../game/story.js'

const names=Object.keys(joints)
function origin(){return Object.assign(fresh(),{a:0,x:0,y:0,z:0,yaw:-Math.PI})}
function point(m,name,[x,y,z]){
  const k=12*names.indexOf(name)
  assert.ok(k>=0,name)
  return [k,k+4,k+8].map(i=>m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3])
}
const visible=(m,name)=>Math.hypot(...m.subarray(names.indexOf(name)*12,names.indexOf(name)*12+3))>.01

test('Moss fits WebGL 1 buffer and uniform bounds in both mesh resolutions',async()=>{
  const {data,indices,light}=unpackCourier()
  assert.ok(data.every(Number.isFinite))
  assert.equal(data.length,14*vertexCount)
  assert.ok(vertexCount<65536)
  assert.equal(indices.length,indexCount)
  assert.equal(light.length,lightCount)
  assert.ok(lightCount<indexCount*.55)
  assert.ok(rows+7<=128)
  const bytes=await readFile(new URL('../game/moss-data.js',import.meta.url))
  assert.ok(bytes.length<=500*1024)
  let blended=0
  for(let v=0;v<data.length;v+=14){
    assert.ok(Math.abs(Math.hypot(data[v+3],data[v+4],data[v+5])-1)<1e-5)
    for(const j of [data[v+10],data[v+11]])assert.ok(j>=0&&j<rows&&j%3===0)
    for(const n of [data[v+12],data[v+13]])assert.ok(n>=0&&n<=1)
    if(data[v+13]>0&&data[v+13]<1)blended++
  }
  assert.ok(blended>100)
  assert.equal(new Set(indices).size,vertexCount)
  assert.ok(new Set(light).size<vertexCount*.56)
  for(const list of [indices,light]){
    assert.equal(list.length%3,0)
    for(let i=0;i<list.length;i+=3){
      const a=list[i],b=list[i+1],c=list[i+2]
      assert.ok(a!==b&&a!==c&&b!==c&&Math.max(a,b,c)<vertexCount)
      assert.equal(data[a*14+10],data[b*14+10])
      assert.equal(data[b*14+10],data[c*14+10])
    }
  }
})

test('Both boots meet the ground, then alternate in a running stride',()=>{
  const pose=courierPose(),g=origin(),cam={size:1}
  const feet=step=>{
    g.step=step
    cam.skeleton=pose(g,step/14,cam)
    return [-1,1].map(side=>footfall(cam,g,side))
  }
  for(const p of feet(0))assert.ok(p.y>0&&p.y<.05)
  g.speed=4.3
  const [a,b]=feet(0),[c,d]=feet(Math.PI)
  assert.ok(b.y-a.y>.06&&c.y-d.y>.06)
  assert.ok(a.x<0&&b.x>0)
  const [left,right]=feet(Math.PI*.5)
  assert.ok(left.z-right.z>.4)
})

test('Wave and blink deform the face, strike presents the point, damage changes expression',()=>{
  const pose=courierPose(),g=origin(),cam={size:1,title:true}
  function set(t){cam.skeleton=pose(g,t,cam)}
  set(0)
  assert.ok(grip(cam,g)[1]<.69)
  set(1.98)
  assert.ok(grip(cam,g)[1]>1.1&&cam.expression[1]>.98)
  cam.still=true
  set(1.98)
  assert.equal(cam.expression[1],0)
  cam.greeting=1.98
  set(1.98)
  assert.ok(cam.expression[1]>.98)
  cam.title=false
  set(2.565)
  assert.ok(cam.expression[0]>.85)
  g.tools.needle=true;g.swing=.16
  set(.6)
  assert.ok(cam.expression[2]>.99)
  const h=[.398,.596,-.055],axis=[.252,.658,-.551]
  const tip=h.map((n,i)=>n+.978*axis[i]/Math.hypot(...axis))
  assert.ok(point(cam.skeleton,'Thorn',tip)[2]<-1.12)
  g.hurt=1.2
  set(.74)
  assert.equal(cam.expression[3],1)
  assert.equal(cam.expression[2],0)
})

test('Equipment follows progression and both paddle grips stay in mount space after turning',()=>{
  const pose=courierPose(),g=origin(),cam={}
  const kit=['Shield','Mantle','Fringe','Sling','Thorn','Parcel']
  let m=pose(g,.5,cam)
  for(const id of kit)assert.equal(visible(m,id),false,id)
  Object.assign(g,{tools:{guard:true,cloak:true,bow:true,needle:true},job:{id:0}})
  m=pose(g,.5,cam)
  for(const id of kit)assert.ok(visible(m,id),id)
  g.zone='river';g.speed=3
  cam.skeleton=pose(g,.7,cam)
  const hand=[-1,1].map(s=>grip(cam,g,s))
  assert.ok(!visible(cam.skeleton,'Shield')&&!visible(cam.skeleton,'Thorn'))
  Object.assign(g,{x:-21.8,y:.31,z:15,a:2.03})
  cam.skeleton=pose(g,.7,cam)
  for(const [i,s] of [-1,1].entries()){
    const p=grip(cam,g,s)
    p.forEach((n,j)=>assert.ok(Math.abs(n-hand[i][j])<1e-5))
  }
  g.zone=''
  for(const state of [{riding:'bram'},{riding:'dart'},{riding:'',lift:1,floating:true},{outcome:'fallen'}]){
    Object.assign(g,state)
    const m=pose(g,12.7,cam)
    assert.ok(m.every(Number.isFinite)&&cam.expression.every(Number.isFinite))
    assert.ok(!visible(m,'Thorn'))
  }
})
