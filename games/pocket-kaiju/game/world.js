// Metres, seconds, Y up. The ferry road runs due north (-Z).
import {plans,geography,onWater,waterRect} from './districts.js'
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const mix=(a,b,t)=>a+(b-a)*t
export const tau=Math.PI*2
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export const cities=[
  {name:'Tokyo',mark:'Tokyo Tower',boss:'Kettleclaw',tag:'Sakura Bay',time:150,
   hint:'Sidestep the red lane. Stomp the crab after its dash.',
   sky:[0x2797ed,0xffeeca],water:0x26bcce,pave:0xf9d6ae,road:0x727c96,
   walls:[0xffb25d,0xff7863,0xfff2ce,0x5ad5c8,0xffe1ad,0xfffcdf],trees:[0xff8bad,0xffaec1,0xffc3ce],
   finds:['Lucky cat','Moon dumpling','Shrine bell'],clues:['On the eastern pier','In the west market','Over the north canal']},
  {name:'Paris',mark:'Eiffel Tower',boss:'Madame Lune',tag:'Blue Hour',time:155,
   hint:'Keep moving through the moon showers. Throw to ground the moth.',
   sky:[0x5449b0,0xff9b87],water:0x6477bd,pave:0xf6c9ac,road:0x81738b,
   walls:[0xffddb5,0xffc998,0xffedcc,0xebbbad,0xffdfb4,0xffad94],trees:[0x889dd6,0x81c1b5,0x4e948d],
   finds:['Macaron','Gilded key','Croissant'],clues:['At the west garden','Near the east river bend','Beyond the tower cafés']},
  {name:'Giza',mark:'Great Pyramid',boss:'Sunwheel',tag:'Dune Lagoon',time:165,
   hint:'Leap over the gold shock wave. Step clear of the scarab’s dive.',
   sky:[0x37a6cd,0xffdf9e],water:0x26c5b3,pave:0xfad086,road:0xd7a063,
   walls:[0xffbe68,0xff9761,0xffecb7,0xffd497,0xffa65c,0xffdd90],trees:[0x78c463,0x48ad71,0xa1ce5e],
   finds:['Jade ibis','Sun disk','Blue lotus'],clues:['At the southern oasis','On the far bank of the Nile','Behind the pyramid']},
  {name:'New York',mark:'Empire State',boss:'Rush Hour',tag:'Midnight Mile',time:200,
   hint:'Cut across the rails before the night train charges twice.',
   sky:[0x110f48,0xcb629e],water:0x185aa3,pave:0x928cba,road:0x394665,
   walls:[0x4b5fae,0x99498a,0x436bd8,0x4cadd1,0x8e65bc,0x42598f],trees:[0x317f76,0x6ec297,0x2c696b],
   finds:['Big apple','Torch','Vinyl'],clues:['Behind the uptown tower','At the west ferry stop','On the east bank']},
  {name:'London',mark:'Big Ben',boss:'Tick Tock',tag:'Thames Crossing',time:210,
   hint:'Duck between the clock hands. Jump when the bells chime.',
   sky:[0x4661a4,0xffc983],water:0x358c9e,pave:0xc3b4a7,road:0x62738f,
   walls:[0xb55942,0xd58568,0xffddaa,0xb69877,0xcb9e82,0x7fabbc],trees:[0x44a46d,0xa8cb61,0x32996a],
   finds:['Tea service','Royal crown','Umbrella'],clues:['In the south gardens','North of the great clock','Across the east bridge']},
  {name:'Sydney',mark:'Opera House',boss:'Riptide',tag:'Sail Harbour',time:215,
   hint:'Sidestep the fin. Jump the two blue surf rings.',
   sky:[0x208dee,0xfff3cf],water:0x21bfd2,pave:0xfdd395,road:0x667d9a,
   walls:[0xffb358,0x32aac5,0xfb976a,0xf0e4c4,0xb4dcd6,0x428aca],trees:[0x328c69,0x9dc758,0x47b290],
   finds:['Kookaburra','Pearl','Surfboard'],clues:['In the western grove','Off the east jetty','On the north shore']},
  {name:'Rio',mark:'Cable Station',boss:'Sol Sol',tag:'Carnival Coast',time:210,
   hint:'Step out of the feather fan. Race between the fireworks.',
   sky:[0x6f62cc,0xff9c57],water:0x2194b9,pave:0xffd187,road:0xa57482,
   walls:[0xff6472,0xffad24,0xfee89c,0x16c4ac,0x3b8dc4,0xff7d4b],trees:[0x0faa77,0x98cd4f,0x51cba1],
   finds:['Carnival mask','Toucan','Football'],clues:['In the old town','Beyond the eastern beach','By the north cable']},
  {name:'Dubai',mark:'Burj Khalifa',boss:'Prism Ray',tag:'Mirage Marina',time:225,
   hint:'Watch the moving light. Cross the beam with Dash or Stomp.',
   sky:[0x2e76c8,0xffcb8c],water:0x1babc9,pave:0xffdfa5,road:0x987e77,
   walls:[0x58abbc,0xffbc6d,0xffe3bc,0x99d5e7,0xd39151,0x76aac1],trees:[0x3ba078,0x399651,0x97b846],
   finds:['Falcon','Incense pot','Sand rose'],clues:['On the palm island','Beside the south marina','In the dunes at dawn']},
  {name:'Reykjavík',mark:'Harpa',boss:'Caldera',tag:'Aurora Fjord',time:230,
   hint:'Leave the falling rocks behind. Jump the lava rings.',
   sky:[0x150d42,0x4babbe],water:0x246b9c,pave:0xd8e9ff,road:0x5d75a1,
   walls:[0xec685f,0x398eaf,0xdcb557,0x78bea9,0x9e97dd,0xecf8ff],trees:[0x3d92aa,0x47848a,0xcee8fa],
   finds:['Puffin','Snow crystal','Lava gem'],clues:['West of the geysers','Above the old port','Beside the southern vents']}
]
for(const [i,c] of cities.entries())Object.assign(c,plans[i],{id:i})
export const allCities=(1<<cities.length)-1
export const stages=['Hatchling','Chomper','Bruiser','Crusher','Titan','Colossus','Leviathan']
export const sizes=[.76,1.92,4.8,10.5,21,41,76]
export const meals=[14,49,99,192,236,202,Infinity]
export const skins=[
  ['Melon',0x27e1bb,0x088da2,0xff6982,0xffe8a5],
  ['Peach',0xff9982,0xbf496e,0xffce49,0xfff4b8],
  ['Ube',0xb797ff,0x6956bd,0x5bfce2,0xffe1d4],
  ['Midnight',0x304681,0x142455,0xffbb35,0x88eeff],
  ['Neon',0x7671f9,0x302a94,0xff56c5,0x9ffff2],
  ['Earl Grey',0xbcc2d7,0x52526d,0xf55863,0xfff7de],
  ['Lagoon',0x1fc4f5,0x245bb3,0x72fcde,0xeafffd],
  ['Guava',0xff6f87,0x9e3c68,0x99ed39,0xffdc8c],
  ['Saffron',0xffcc32,0xd5672b,0x1d94c2,0xffedb6],
  ['Aurora',0x552e95,0x2b255a,0x40ffd2,0xfea0ec]
]
export const powers=[
  ['Blaze','Breathe a fan of fire. Aim while firing.'],
  ['Whirl','Pull snacks in and batter everything around you.'],
  ['Volt','Arc lightning between targets, even behind you.']
]
// [contact radius, height, earliest stomp stage, toughness, nourishment, points]
export const props={
  sushi:[.21,.32,0,1,1,10], melon:[.23,.44,0,1,1,10], cake:[.2,.41,0,1,1,10],
  bin:[.35,.86,0,1,1.4,15], cone:[.24,.58,0,1,1,10], scooter:[.62,1.26,0,2,3,30],
  taxi:[1.68,1.65,1,2,5,45], van:[1.94,2.4,1,3,6,60],
  stall:[1.32,2.74,1,2,5,50], tree:[1.03,5.2,1,2,3,30],lamp:[.36,4.3,1,1,2,25],
  drum:[.48,1.22,0,1,2,20], charm:[.65,1.7,0,1,5,250],
  tank:[1.82,2.3,2,3,8,95],copter:[1.74,2.35,2,2,9,120],
  wild:[2.24,5.6,2,5,13,180], house:[5,8,2,3,11,110], tower:[6,24,3,4,22,220],
  mark:[8,64,4,8,128,850],boss:[7,19,3,16,38,1500],
  node:[4.5,9,2,4,24,300],barge:[3.4,4,2,3,10,95],express:[2.6,3.6,2,3,9,85],
  wheel:[6,29,3,4,19,180],silo:[3.1,10,2,2,9,85],crane:[4.8,24,3,3,16,145],
  fountain:[2.8,4,1,2,7,65],arch:[4.4,10,2,3,11,110]
}
export function object(type,x,z,yaw=0,variant=0){
  const [r,h,min,hp,food,value]=props[type]
  return {type,x,z,yaw,variant,r,h,min,hp,max:hp,food,value,dead:false,flash:0,clock:0,y:0}
}
export function makeCity(city=0){
  const cfg=cities[city],rng=random(cfg.seed),objects=[],streets=[],lots=[],roofs=[],traffic=[]
  const geo=geography(cfg)
  function put(type,x,z,yaw=0,v=Math.floor(rng()*6)){
    const o=object(type,x,z,yaw,v)
    objects.push(o)
    return o
  }
  const [mx,mz,mr,mh]=cfg.monument,mark=put('mark',mx,mz,0,city)
  mark.r=mr;mark.h=mh;mark.hp=mark.max=city<3?8:city>=6?14:11
  const stars=cfg.loot.map(([x,z],i)=>put('charm',x,z,0,i))
  const nodes=(cfg.tasks||[]).map(([x,z,sweep],i)=>{
    const o=put('node',x,z,0,i)
    o.ax=x;o.az=z;o.sweep=sweep||0
    o.kind=cfg.task
    if(o.kind==='ferry'){o.r=4.9;o.h=4.2;o.y=-.65}
    if(o.kind==='vent'){o.r=6.5;o.h=2.7}
    if(o.kind==='race'){o.r=6.2;o.h=11}
    if(o.kind==='bell')o.h=14
    o.wait=1.7+i*.4
    return o
  })
  for(const {x,z,type} of cfg.sights)put(type,x,z)
  const reserved=objects.slice()
  const blocked=(x,z,r)=>reserved.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+r+1)
  const wet=(x,z,w=0,h=w)=>waterRect(geo,x,z,w,h)
  // Different city plans. Gardens, a central esplanade and a large temple precinct.
  const {axes,rows,X,Z}=geo
  for(const p of axes)streets.push({x:p,z:0,yaw:0})
  for(const p of rows)streets.push({x:0,z:p,yaw:Math.PI/2})
  for(let i=0;i<axes.length-1;i++)for(let j=0;j<rows.length-1;j++){
    const w=axes[i+1]-axes[i]-9,d=rows[j+1]-rows[j]-9
    const x=(axes[i]+axes[i+1])/2,z=(rows[j]+rows[j+1])/2
    if(wet(x,z,w/2,d/2))continue
    const courtyard=Math.hypot(x-mx,z-mz)<mr+19
    const outer=Math.abs(x)>100||Math.abs(z)>102
    const plaza=nodes.some(o=>Math.hypot(x-o.x,z-o.z)<20)
    const district=cfg.zone(x,z)
    const park=courtyard||plaza||district==='grove'||district==='beach'||district==='port'||district==='lava'||
      !district&&((i*7+j*3+city)%13<2||city===1&&Math.abs(z)<30&&Math.abs(x)>55)
    lots.push({x,z,w,d,park,courtyard,district})
    const plots=park?[]:district==='high'?[[0,0]]:!outer&&(city===0||city===3||city===6)?[[-.215,.2],[.215,.2],[0,-.23]]:
      city===1||city===4||city===8?[[0,.22],[0,-.22]]:[[0,0]]
    for(const [u,v] of plots){
      const a=x+u*w,b=z+v*d
      const high=district==='high'||district!=='old'&&(Math.abs(a)>26||b<-18||b>38)&&(rng()<.64||city===2||city===7)
      const bw=u===0?w-6:w*.39,bd=v===0?d-7:d*.39
      if(blocked(a,b,Math.hypot(bw,bd)*.5))continue
      const o=put(high?'tower':'house',a,b)
      o.w=bw;o.d=bd;o.r=Math.min(bw,bd)*.5
      o.h=high?(district==='high'?45+rng()*cfg.skyline:city===0?18+rng()*31:city===1?14+rng()*20:14+rng()*29):6+rng()*5
      o.district=district;o.style=Math.floor(rng()*6)
      o.max=o.hp=high?o.h>29?5:4:3
      roofs.push(o)
    }
    for(const sign of [-1,1]){
      for(const offset of [-.33,0,.33]){
        const a=x+sign*(w*.5-1.1),b=z+offset*d
        if(!blocked(a,b,1)&&(park||rng()<.52))put('tree',a,b)
      }
      if(!park&&!blocked(x,z+sign*(d*.5-.8),1))put('lamp',x,z+sign*(d*.5-.8))
    }
    if(park&&!courtyard&&!plaza&&district!=='port'&&district!=='lava'&&district!=='beach')for(let k=-1;k<=1;k++){
      if(!blocked(x+k*6,z,1.6))put(k===0?'van':'stall',x+k*6,z)
      if(!blocked(x+k*6,z+3.3,1))put('drum',x+k*6,z+3.3)
    }
    if(!blocked(x,z,6)&&park&&!courtyard&&!plaza){
      if(district==='port'||district==='lava')put(district==='port'&&rng()<.55?'crane':'silo',x,z,Math.floor(rng()*4)*Math.PI/2)
      else if(district==='beach')put('arch',x,z)
    }
  }
  for(const {x,z,yaw} of streets)for(let p=-(yaw?X:Z)+9;p<(yaw?X:Z)-5;p+=10.6){
    const s=rng()>.5?1:-1,a=yaw?p:x+3*s,b=yaw?z+3*s:p
    if(Math.abs(a)<5&&Math.abs(b-13)<25||blocked(a,b,2)||wet(a,b,2)||rng()<(Math.abs(a)+Math.abs(b)>170?.66:.32))continue
    const kind=rng()
    put(kind<.21?'drum':kind<.38?'scooter':kind<.76?'taxi':'van',a,b,yaw+(s>0?Math.PI:0))
  }
  const bite=(x,z)=>put(['sushi','melon','cake'][Math.floor(rng()*3)],x,z,rng()*2-1)
  // Opening parade: parked scooters, snacks and a trail of explosive drums.
  for(const s of [-1,1]){
    put('scooter',1.55*s,27.55,s*-.88,s>0?0:1)
    put('cone',s*.97,26.6)
    for(let k=0;k<8;k++){
      const z=24-k*5.4,a=s*(k%2?2.9:3.4)
      put(k<3?'stall':k%2?'taxi':'van',a,z,-s*Math.PI/2,k%5)
      put(k===0?'bin':k%3===1?'drum':'cone',s*1.52,z+1)
      if(k<3)for(let m=0;m<4;m++)bite(s*(1.3+rng()*.6),z-m*.76)
    }
    for(let k=0;k<5;k++)bite(s*(.39+k*.61),29.22+k*.37)
    put('stall',s*4.15,31.6,-s*Math.PI/2,2)
  }
  for(let k=0;k<24;k++)bite(Math.sin(k*.85)*.49,27.06-k*.83)
  for(let i=0;i<58;i++){
    const x=axes[i%axes.length]+rng()*4-2,z=(rng()-.5)*(Z*2-18)
    if(Math.abs(x)<6&&z>0||wet(x,z,2))continue
    for(let k=-2;k<=2;k++)bite(x+.38*Math.cos(k),z+k*.76)
    put('cone',x-1,z-1)
    put('bin',x+1,z+1)
  }
  for(let i=0;i<streets.length;i++){
    const {x,z,yaw}=streets[i],v=(yaw?z:x)+(i%3?1.5:-1.5)
    if(Math.abs(v)<5)continue
    const length=yaw?X:Z
    const sections=geo.routes(v,!!yaw,length)
    for(const [a,b] of sections){
      if(b-a<30)continue
      const p=mix(a,b,rng()),reverse=i%3===0
      const car=put(i%5===3?'express':'taxi',yaw?p:v,yaw?v:p,yaw+(reverse?Math.PI:0),i%6)
      car.speed=(4+rng()*6)*(reverse?-1:1)
      car.route={lo:a,hi:b,axis:yaw?'x':'z'};traffic.push(car)
    }
  }
  for(const {x,z,w,d} of geo.channels){
    const horizontal=w>d,length=horizontal?w:d
    for(let i=0;i<length/89;i++){
      const p=rng()*(length-12)-length/2+6,offset=(i%2?1:-1)*Math.min(6,Math.min(w,d)*.19)
      const o=put('barge',x+(horizontal?p:offset),z+(horizontal?offset:p),horizontal?Math.PI/2:0)
      const centre=horizontal?x:z
      o.y=-.7;o.speed=3+rng()*2
      o.route={lo:centre-length/2+6,hi:centre+length/2-6,axis:horizontal?'x':'z'}
      traffic.push(o)
    }
  }
  return {...geo,city,objects,mark,nodes,stars,streets,lots,roofs,traffic}
}
