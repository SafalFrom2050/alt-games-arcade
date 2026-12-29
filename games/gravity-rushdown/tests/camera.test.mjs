import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from '../game/mesh.js'
import {newRide,tick,bikes,frames,kits} from '../game/ride.js'
import {view,project,frameRider,contact} from '../game/camera.js'
import {drawRider} from '../game/rider.js'
import {TAU,mountains,ground,split} from '../game/trails.js'
import {survey,segment,SPAN} from '../game/valley.js'
import {finishLine,supporters} from '../game/festival.js'

test('crash slide settles the bike and rider on the local slope on every mountain',()=>{
  const b=new Mesh(25000)
  for(const [id,m] of mountains.entries()){
    for(const z of [27,m.zones[2][0]+8,m.zones.at(-1)[0]+13]){
      const r=newRide(id,'free',undefined,z)
      r.wipe=.019;r.lean=id%2?-.34:.35;r.speed=21
      b.clear()
      drawRider(b,contact(m,r),0,0,true)
      let floor=1e5,top=-1e5
      for(let i=0;i<b.n;i+=8*9){
        const y=b.a[i+1]-ground(m,b.a[i+2],b.a[i])
        floor=Math.min(floor,y)
        top=Math.max(top,y)
      }
      assert(floor>=-.021&&floor<.07&&top>.58&&top<1.12,m.name+' at '+z)
    }
  }
})

test('the rider and bicycle stay above the terrain even when the slide straddles a drop',()=>{
  const g=newRide(),b=new Mesh(25000)
  while(!g.wipe&&g.time<7)tick(g,{turn:g.z>49?-1:0})
  assert(g.wipe&&g.z>63&&g.z<64)
  for(let n=0;n<99;n++){
    if(n%6===0){
      b.clear()
      drawRider(b,contact(g.m,g),0,0,true)
      let floor=Infinity
      for(let i=0;i<b.n;i+=8)floor=Math.min(floor,b.a[i+1]-ground(g.m,b.a[i+2],b.a[i]))
      assert(floor>-.055&&floor<.26,'contact offset '+floor+' at '+n+' ticks')
    }
    tick(g)
  }
})

test('both finish routes have a marked line, animated spectators and a bounded Light crowd',()=>{
  const geometry=new Mesh(25000)
  for(const [i,m] of mountains.entries()){
    for(const z of [m.km,m.end]){
      geometry.clear()
      finishLine(geometry,m,z,i)
      let paint=0
      for(let k=6;k<geometry.n;k+=8)if(geometry.a[k]===-1)paint++
      assert.equal(paint,18*2*6*(Math.abs(split(m,z))>9?2:1))
    }
    const player=newRide(i,'free',undefined,m.km-25)
    const render=(low,t)=>{
      geometry.clear()
      supporters(geometry,player,t,low)
      assert(geometry.a.subarray(0,geometry.n).every(Number.isFinite))
      return Buffer.from(geometry.a.buffer.slice(0,geometry.n*4))
    }
    const full=render(false,1),light=render(true,1)
    assert(full.length/32<13000&&light.length<full.length*.45&&light.length>0)
    assert(!full.equals(render(false,1.312)))
  }
})

test('streamed terrain reuses one mesh across interrupted surveys, jumps and changing course detail',()=>{
  const scratch=new Mesh(500)
  for(const [i,m] of mountains.entries()){
    for(const low of [true,false])for(const mode of ['race','gates','landing']){
      const start=Math.floor((mode==='race'?m.forks[2][0]:mode==='landing'?m.end:m.gates[0][0])/SPAN)*SPAN
      const previous=survey(mountains[(i+1)%mountains.length],start+SPAN,'free',!low,scratch)
      for(let j=0;j<7;j++)previous.next()
      const task=survey(m,start,mode,low,scratch)
      let step,n=0
      do{step=task.next();n++}while(!step.done)
      assert.equal(n,1+SPAN/3)
      assert.equal(step.value,scratch)
      const cold=segment(m,start,mode,low)
      assert.equal(cold.n,scratch.n)
      const data=mesh=>Buffer.from(mesh.a.buffer,0,mesh.n*4)
      assert(data(cold).equals(data(scratch)),m.name+' '+mode)
    }
  }
})

test('garage turntable fits all four bikes at phone, compact portrait and desktop sizes',()=>{
  const sizes=[
    [320,436,[.06,.043,.94,.437]],[390,844,[.06,.043,.94,.56]],
    [568,276,[.035,.067,.471,.94]],[844,390,[.034,.067,.49,.94]],
    [1600,900,[.04,.06,.635,.94]]
  ]
  const g=newRide(0,'free',undefined,12)
  const mesh=new Mesh(24000),profiles=new Set()
  for(let j=0;j<bikes.length;j++){
    mesh.clear()
    drawRider(mesh,contact(g.m,g),kits.length-1,frames.length-1,true,j)
    profiles.add(mesh.n)
    assert(mesh.n/8<22500)
    for(let a=0;a<12;a++){
      g.inspection=TAU*a/12
      for(const [w,h,rect] of sizes){
        const cam=view(g,g,.08,w/h,'shop')
        frameRider(cam,mesh,0,rect)
        let edge=0
        for(let i=0;i<mesh.n;i+=8*19){
          const [x,y]=project(cam,[mesh.a[i],mesh.a[i+1],mesh.a[i+2]],1,1)
          edge=Math.min(edge,x-rect[0],rect[2]-x,y-rect[1],rect[3]-y)
        }
        assert(edge>-.0001,'tyre or visor outside '+w+' × '+h+' on '+bikes[j].name)
      }
    }
  }
  assert.equal(profiles.size,bikes.length)
})


test('all four replay cameras frame the moving rider clear of the timeline and cutouts',()=>{
  const poses=[[568,276,58,68],[844,390,58,72],[320,436,64,77],[390,844,100,96]]
  const b=new Mesh(24000)
  for(const i of [0,1,5,6,7]){
    const g=newRide(i,'free')
    const lip=g.m.lips[0][0]
    while(g.z<lip+66){
      tick(g,{pump:g.z>lip-17&&g.z<lip-4,flip:g.air>.89&&g.air<.907&&!g.spin})
      if(Math.round(g.time*120)%21)continue
      b.clear()
      drawRider(b,contact(g.m,g),0,0,true)
      for(g.camera=0;g.camera<4;g.camera++)for(const [w,h,t,bottom] of poses){
        const cam=view(g,g,g.time,w/h,'replay')
        const frame=[.024,t/h,.976,1-bottom/h]
        frameRider(cam,b,0,frame,true)
        for(let k=0;k<b.n;k+=8*77){
          const [x,y]=project(cam,[b.a[k],b.a[k+1],b.a[k+2]],1,1)
          assert(x>.023&&x<.977&&y>=frame[1]-1e-5&&y<=frame[3]+1e-5,g.m.name+' '+g.camera+' '+w+'×'+h)
        }
      }
    }
  }
})
