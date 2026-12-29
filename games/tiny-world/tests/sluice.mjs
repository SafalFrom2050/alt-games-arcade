// A feedback controller using the same stick, brake and paddle as the
// player. Wait a little upstream until a moving opening is in reach.
import assert from 'node:assert/strict'
import {bearing,dist} from '../game/yard.js'
import {weirs,gap,bottle,channel,landing,beads} from '../game/rain.js'

export async function crossing(read,move,brake,use,capture=async()=>{},replay=false){
  async function drive(p,r=1,fast=false){
    for(let i=0;i<24;i++){
      const g=await read(),to=typeof p==='function'?p(g):p
      assert.ok(!g.outcome,'Wrecked on way to '+JSON.stringify(to))
      const d=dist(g,to)
      if(d<r){await brake(28);return}
      const a=bearing(g,to)-g.yaw
      await move(Math.sin(a),Math.cos(a),Math.max(6,Math.min(19,Math.round(d*7))),fast)
    }
    const g=await read()
    throw Error('Stuck at '+g.x+', '+g.z+' towards '+JSON.stringify(typeof p==='function'?p(g):p))
  }
  for(let i=0;i<3;i++){
    if(!replay){
      await drive(g=>bottle(i,g.t+.24),1.5)
      await capture('cork'+i)
      await use('fish'+i,true)
    }else{
      if(i===0)await drive(beads[0],.85)
      if(i===1){await drive(beads[1],.85);await drive(beads[2],.85)}
      if(i===2){await drive(beads[3],.85);await drive(beads[4],.85)}
    }
    const z=weirs[i],x=channel(z)
    await drive({x,z:z+3.67},.97)
    await capture('sluice'+i)
    for(let j=0;j<50;j++){
      const g=await read()
      if(Math.abs(gap(i,g.t+.53)-g.x)<.47)break
      await brake(9)
    }
    await move(0,1,48,true);await brake(21)
    const g=await read()
    assert.ok(g.z<z,'Sluice '+i+' · '+[g.x,g.z,g.t])
  }
  if(replay)await drive(beads[5],.85)
  await drive(landing,2.56)
  await capture('arrival')
  await use('moor',replay)
}
