import test from 'node:test'
import assert from 'node:assert/strict'
import {course,wake,active,step,DT,score,windowOpen,fangWindow,height} from '../game/surf.js'
function traverse(level,board,code=0,fang=false,offset=-5,diveAt=2){
 const game=wake(course(level,code),board),events=[],tape=[]
 let last=false
 while(!game.result&&game.t<90){
   const k=active(game),d=k?k.bite-game.s:500
   const goal=d<104?(fang?.36:-.69)*k.side:k?.lane||0
   const launch=k&&!game.air&&((windowOpen(game)&&game.s>=k.s+offset)||(fang&&fangWindow(game)&&d<27))
   const down=!launch&&(!game.air||game.vy<diveAt)
   const input={down,up:last&&!down,steer:(goal-game.x)*5-.22*game.vx,trick:game.air&&game.flight<.2}
   tape.push(input)
   step(game,input)
   if(game.events.includes('land')||game.events.includes('perfect'))assert.ok(game.s-game.launch>5)
   assert.ok(game.y>=height(game.s,game.x,game.t,game.path)-.00001,'surface contact')
   assert.ok(Math.abs(game.x)<=.96)
   events.push(...game.events);game.events.length=0;last=down
 }
 return {game,tape,events}
}
test('Early release, exit ramp and first bite have independent windows',()=>{
 const g=wake(course())
 while(g.s<38)step(g,{down:true})
 step(g,{up:true,down:false})
 assert.equal(g.air,false)
 while(!windowOpen(g))step(g,{down:true})
 step(g,{up:true,down:false})
 assert.equal(g.air,true)
 while(!g.result)step(g,{down:false})
 assert.equal(g.result,'bite')
 assert.equal(g.gold,0)
 assert.equal(g.escaped,0)
})
test('A single tap in flight cannot bank a perfect landing',()=>{
 const g=wake(course())
 while(g.s<64)step(g,{down:true})
 step(g,{up:true,down:false});step(g,{down:true})
 while(g.air)step(g,{down:false})
 assert.equal(g.toast,'Soft landing')
 assert.equal(g.boost,0)
})
test('Each course has a clean route and a fang shortcut on every board',()=>{
 for(let level=0;level<3;level++)for(let board=0;board<3;board++)for(const fang of [false,true]){
   const {game:g,events}=traverse(level,board,0,fang)
   assert.equal(g.result,'crown')
   assert.equal(g.escaped,level+3)
   assert.equal(events.filter(e=>e==='snap').length,level+3)
   assert.equal(g.fangs,fang?level+3:0)
   assert.ok(g.spins>0)
   assert.equal(events.at(-1),'bell')
 }
})
test('All three medal conditions can be met on every board and storm',()=>{
 for(let level=0;level<3;level++)for(let board=0;board<3;board++){
   let won=false
   for(let offset=-13;offset<4&&!won;offset+=2)for(let dive=-6;dive<=6&&!won;dive+=2){
     const {game:g}=traverse(level,board,0,true,offset,dive)
     won=g.result==='crown'&&g.gold>=2&&g.fangs>0&&g.spins>0
   }
   assert.ok(won,'medal goals on course '+level+', board '+board)
 }
})
test('High-speed rise and bite regression across seeded challenges',()=>{
 for(let code=1;code<=60;code++)for(let level=0;level<3;level++)for(let board=0;board<3;board++){
   const {game:g}=traverse(level,board,code,true,-4)
   assert.equal(g.result,'crown')
   assert.ok(g.fangs>0)
 }
})
test('Replay gives the same position, rewards and outcome at any display rate',()=>{
 const {game,tape}=traverse(0,0,2026,true)
 for(const hz of [30,60,90,120]){
   const again=wake(course(0,2026))
   let time=0,i=0
   while(i<tape.length){
     time+=1/hz+(i===40?.10:0)
     while(time>=DT&&i<tape.length){step(again,tape[i++]);time-=DT}
   }
   assert.equal(again.result,game.result)
   assert.deepEqual(again.trace,game.trace)
   assert.equal(score(again),score(game))
 }
})
