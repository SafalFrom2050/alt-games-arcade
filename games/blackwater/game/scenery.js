import {sin,cos,clamp,view,wrap,smooth,mix,distance,bearing,swell,isles,sizeOf,shoals,wrecks} from './sea.js'
import {createGL} from './gl.js'
import {island} from './land.js'
import {vessel} from './ship.js'
import {panorama} from './sky.js'
import {monster,fixed} from './battle.js'
import {cacheBox,beast,gate,tusk,basaltCrab,arm,harbourObject,wildlifeMesh} from './relics.js'

export function camera(g,w,h,show=false,orbit=null){
  const p=g.p,s=sizeOf(p.tier),portrait=w<h*.94,r=w/h
  const f=h*(portrait?Math.min(.92,r*1.76):.98)
  if(orbit){
    const a=p.a+orbit.a
    const r=orbit.zoom*s*(portrait?1.52:1)
    return view(p.x-sin(a)*r,orbit.y*s,p.z-cos(a)*r,a,Math.atan((orbit.y-8.8)*s/r),f,w,h)
  }
  const tow=g.job?.kind==='tow'
  const focus=show?0:g.focus||0
  const cross=Math.atan(w*.418/f)
  let yaw=show?.81+sin(g.t*.14)*.15+p.a:p.a+g.pan-focus*cross
  let range=(show?(portrait?40:29):(portrait?44:38)+Math.abs(g.pan)*3+(p.tier===3?4:0)+(tow?19:0))*s
  let y=show?(portrait?9.4:7.1):(portrait?18:16.7)+Math.abs(focus)*2.1+(p.tier===3?1.73:0)+(tow?7:0)
  let pitch=show?(portrait?.013:-.058):.183+.044*Math.abs(focus)+(p.tier===3?.02:0)+(tow?.17:0)
  const side=clamp((Math.abs(g.pan)-.36)*1.23)
  let shift=show?(portrait?0:.187):clamp(g.pan*.28,-.12,.12)*(portrait?.76:1)*(1-2.22*side)*(1-Math.abs(focus))-focus*(portrait?.177:.14)
  if(g.fallen){
    const v=smooth(g.end*.96),orbit=smooth((g.end-.5)/3.84)
    const dir=g.fallen.side
    const aim=bearing(p,g.fallen)-dir*(portrait?.145+.068*orbit:.56+.327*orbit)
    yaw+=wrap(aim-yaw)*v
    shift=mix(shift,-dir*(portrait?.138:.164),v)
    range=mix(range,(portrait?46:37)*s*(1-.084*orbit),v)
    y=mix(y,(portrait?20:16)-orbit*5,v)
    pitch=mix(pitch,(portrait?.178:.157)-orbit*.121,v)
  }
  const kick=g.shake||0
  const a=yaw+sin(g.t*87)*kick*.024
  const xb=p.x-sin(yaw)*range,zb=p.z-cos(yaw)*range
  return view(xb,y*s+.13*sin(g.t*2.33)+kick*cos(g.t*51)*.38,zb,a,pitch+sin(g.t*63)*kick*.02,f,w,h,shift)
}
export function stage(canvas,cpu){
  const sky=panorama()
  let draw=createGL(canvas,sky),lite=!draw
  if(!draw)draw=cpu(canvas,sky)
  const assets=new Map()
  let footprint=0,frame=0,triangles=0,visibleItems=0
  function get(id,build){
    let slot=assets.get(id)
    if(!slot){
      slot={data:build()}
      assets.set(id,slot);footprint+=slot.data.byteLength
    }
    slot.used=frame
    return slot.data
  }
  function replaceHull(id){
    if(assets.has(id))return
    // A new configuration replaces the previous flagship. Buying all
    // thirty fittings does not retain thirty copies in graphics memory.
    for(const [key,slot] of assets){
      if(!key.startsWith('player:'))continue
      draw.release?.(slot.data);assets.delete(key);footprint-=slot.data.byteLength
    }
  }
  function trim(fast){
    const limit=(lite?4:fast?7:11)*1024*1024
    if(footprint<=limit)return
    const idle=[...assets.entries()].filter(([,o])=>o.used!==frame).sort((a,b)=>a[1].used-b[1].used)
    for(const [key,{data}] of idle){
      draw.release?.(data);assets.delete(key)
      footprint-=data.byteLength
      if(footprint<=limit*.84)break
    }
  }
  function paint(c,g,fast=false){
    const items=[],p=g.p
    frame++;triangles=0
    const put=(mesh,x,y,z,a=0,scale=1,pitch=0,roll=0,paint=0,alternate=null,skipMirror=false)=>{
      items.push({mesh,x,y,z,a,scale,pitch,roll,paint,alternate,skipMirror})
      triangles+=mesh.length/27
    }
    const wet=(x,z)=>swell(x,z,g.t,g.storm)
    function floating(body,mesh,scale=1,paint=0,sub=0,alternate=null){
      const {x,z,a}=body,k=cos(a),s=sin(a)
      if(body===p&&g.age>0){
        put(mesh,x,p.heave-sub,z,a,scale,p.pitch,p.roll+(p.kick||0),paint,alternate)
        return
      }
      const pitch=(wet(x+s*4,z+k*4)-wet(x-s*4,z-k*4))*.115
      const roll=(wet(x+k*3,z-s*3)-wet(x-k*3,z+s*3))*.153
      put(mesh,x,wet(x,z)*.8-sub,z,a,scale,pitch,roll+(body.rudder||0)*.124+(body.kick||0),paint,alternate)
    }
    const sa=sin(c.a),ca=cos(c.a),slope=(.5+Math.abs(c.shift))*c.w/c.f
    const horizon=lite?386:fast?581:697
    function visible(obj,r,limit=horizon){
      const x=obj.x-c.x,z=obj.z-c.z,d=x*sa+z*ca
      if(d< -r||x*x+z*z>(limit+r)**2)return false
      return Math.abs(x*ca-z*sa)<Math.max(0,d)*slope+(r+7)*(1+slope)
    }
    const prop=kind=>get(kind,()=>harbourObject(kind))
    for(const i of isles){
      if(!visible(i,i.r*1.13))continue
      const d=distance(c,i)
      if(d<i.r*.99&&distance(i,p)>d)continue
      const far=lite||d>i.r+(fast?143:193)
      if(i.id===0)put(prop('mill'),i.x-i.r*.11,61,i.z+i.r*.21-6.62,0,1,0,g.t*.55)
      const model=low=>get('i'+i.id+low,()=>island(i,low))
      put(model(far),i.x,0,i.z,0,1,0,0,0,!far&&!fast&&d<261?model(true):null)
    }
    if(g.animal){
      const o=g.animal
      put(get('field-'+o.kind,()=>wildlifeMesh(o.kind)),o.x,o.y,o.z,o.a,o.scale,o.pitch,o.roll)
      visibleItems=items.length
      draw(c,g,items,fast);trim(fast);return
    }
    if(g.goal?.type==='watch'&&visible(g.goal,14,225))floating(g.goal,prop('stealth'))
    if(g.mode==='story')for(const w of wrecks)if(visible(w,18,213)){
      put(prop('wreck'),w.x,-.51,w.z,1.2+w.index,1.03,-.2,.23)
    }
    for(const i of shoals)if(visible(i,i.r,342)){
      put(prop(i.ice?'floe':'reef'),i.x,i.ice?wet(i.x,i.z)*.5:0,i.z,i.x,i.r)
    }
    for(const d of g.pod||[]){
      if(d.age<0||d.height<(lite?0:-1.44)||!visible(d,5,132))continue
      put(prop('dolphin'),d.x,wet(d.x,d.z)+d.height,d.z,d.a,1.06,d.pitch,.13*sin(d.age*3.23))
    }
    for(const b of g.loot){
      if(!visible(b,3,163))continue
      floating({...b,a:g.t*.58+b.z},get('gold',cacheBox),b.big?1.65:1)
    }
    for(const b of g.gates){
      if(b.done||!visible(b,22,227))continue
      put(get('gate',gate),b.x,0,b.z,b.a)
    }
    if(g.job){
      const j=g.job,boat=j.boat
      if(j.keg&&visible(j.keg,18,272))floating({...j.keg,a:g.t*.45},prop('powder'))
      if(boat&&visible(boat,23,352)){
        if(j.kind==='tow')floating(boat,prop('tow'),1.22)
        else floating(boat,get('companion',()=>vessel(1,true)),.81,j.kind==='race'?0:1)
      }
      for(const w of j.watch)if(visible(w,29,337))put(prop('watch'),w.x,0,w.z,w.a)
      if(['rescue','light','stealth'].includes(j.kind))for(const n of j.nodes){
        if(n.done||!visible(n,21,270))continue
        floating(n,prop(j.kind),.93)
      }
      if(j.exit&&visible(j.exit,27,265))put(get('gate',gate),j.exit.x,0,j.exit.z)
    }
    for(const fleet of g.fleets||[]){
      if(fleet.taken&&!fleet.alongside||!visible(fleet,72,358))continue
      if(!fleet.active&&!fleet.taken)for(const v of fleet.wing){
        if(visible(v,17,332))floating(v,get('enemy'+v.tier,()=>vessel(v.tier,true,true)),sizeOf(v.tier),2)
      }
      const body=get('fleet'+fleet.region,()=>vessel(2,true,false,0,{livery:fleet.region+1}))
      floating(fleet,body,1.23,fleet.taken?3:5)
    }
    for(const e of g.foes){
      if(e.grip){
        const q=e.grip
        for(let j=0;j<5;j++){
          const a=j*1.256+g.t*.41
          const rise=clamp((3.15+e.age-q.at)*1.39)
          put(get('arm',arm),q.x+sin(a)*q.r*.75,(-17+rise*13)+sin(j*3+g.t*2.2)*2,q.z+cos(a)*q.r*.75,a,.81,.19*sin(g.t*3+j))
        }
      }
      if(!visible(e,monster(e)?42:22,358))continue
      const k=e.kind
      if(fixed(e)){put(prop(k),e.x,-e.sink*11,e.z,e.a,1,e.sink*.31);continue}
      const special=monster(e)
      let data
      if(k==='tusk')data=get(k+!!e.ice,()=>tusk(e.ice))
      else if(k==='crab')data=get(k+!!e.closed,()=>basaltCrab(e.closed))
      else if(special)data=get(k,()=>beast(k==='kraken'))
      else data=get('enemy'+e.tier,()=>vessel(e.tier,true,true))
      const plunge=k==='tusk'&&e.charge?2.2*sin(e.charge.t*3):0
      floating(e,data,special?1:sizeOf(e.tier),2,e.sink*(special?14:6)+e.dive+plunge)
    }
    for(const shot of g.shells)if(shot.smash==='claw'&&shot.age>0&&visible(shot,20,207)){
      const rise=clamp((shot.age/shot.time-.35)*1.65)
      put(prop('pincer'),shot.x,-16+16*rise,shot.z,c.a+.45,1.07,0,Math.sin(g.t*3)*.41)
    }
    for(const fx of g.fx)if(fx.kind==='claw'&&fx.age<.8&&visible(fx,20,207)){
      put(prop('pincer'),fx.x,-fx.age*24,fx.z,c.a+.45,1.07,fx.age,.42)
    }
    for(const fx of g.fx)if(fx.kind==='arm'&&fx.age<1.24&&visible(fx,20,190)){
      put(get('arm',arm),fx.x,Math.sin(fx.age*2.5)*22-20,fx.z,fx.x,1.34,.6-fx.age)
    }
    const b=g.b
    const id='player:'+[p.tier,p.figure,b.livery,b.guns,b.crew,b.scope,b.rig,b.stays,b.rudder,b.plating,b.carpenter,b.holdLevel,b.hooks].join('.')
    replaceHull(id)
    const body=get(id,()=>vessel(p.tier,lite,false,p.figure,b))
    const shadow=lite||fast?null:get('mirror'+p.tier,()=>vessel(p.tier,true))
    floating(p,body,sizeOf(p.tier),p.paint,p.sink||0,shadow)
    visibleItems=items.length
    draw(c,g,items,fast)
    trim(fast)
  }
  return {paint,lite,stats:()=>({triangles,visibleItems,footprint,meshes:assets.size})}
}
