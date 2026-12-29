import {tf,PI,sin,cos,abs,min,max,clamp,tint,camera,sub,add,mul,V} from './engine.js'
import {districtKit} from './borough.js'
import {kite} from './pose.js'
const palettes=[
 [0xff4e1e,0x1bfff4,0xffcea9,0xfffafb,0],
 [0x08bf88,0xdfff39,0xffe9c2,0xffffe8,.03],
 [0xd64e67,0x7cfeff,0xffbba9,0xffc9be,.21],
 [0x406aff,0xf9aa31,0xcd93eb,0xe3bcff,.6],
 [0xffa21a,0x29ffd8,0x768add,0x9084d6,.97],
 [0xbd259e,0xffef4f,0x6ac6fa,0x7392d8,.86],
 [0xf13e55,0xdffeff,0xff94ae,0xffa8b6,.59],
 [0x009fd3,0xffae32,0xffdbb1,0xfff0dc,.09]
].map(([city,neon,haze,grade,night])=>({city:tint(city),neon:tint(neon),haze:tint(haze),grade:tint(grade),night}))
const black=tint(0x171032),sun=tint(0xffef9c),aqua=tint(0x11ffff),lime=tint(0xe5ff42),white=tint(0xffffff)
const rnd=n=>{let v=sin(n*138.54+3)*21325;return v-Math.floor(v)}
export const suits=[0xff3924,0x14dec5,0xfe41aa,0x7672ff,0xfaca22,0xd7ff37,0xfaf8e8,0x353668]
export function city(g,p,d,t,low=false,margin=0){
 const z=p.z,chunk=Math.floor(z/22),m=margin
 for(let j=chunk-1;j<chunk+(low?9:12);j++){
   for(let s of [-1,1]){
     const k=j*13+s*3+d*83,q=j*22+8*rnd(k),n=rnd(k+18)
     const near=q-z<96
     const x=s*(20+m+rnd(k+3)*13)
     let y=-19+52*n
     if(j%6===2||j%6===3)y-=24
     if(j%3===0)y-=19
     let id=(abs(j+d*3+s)+(d===1?2:0))%4
     if(d===4)id=3
     if(d===1)id=1
     if(s===1&&j===1)y=15
     const size=.79+rnd(k+1)*.58
     g.put(near?'stack'+id:'haze'+(id%2),[x,y,q],undefined,[size,1,size])
     if(near){
       if(j%3!==0){
         const lamp=[x-s*5,y-4,q-5]
         g.halo(lamp,.85,g.palette.neon,.58)
         if((j+s)%2===0)g.put(d===2||d===6?'fan':d===3||d===5?'oasis':'orchid',[x,y+3,q],d===2?[.13,t*.27,0]:[0,.8+.08*t,0],.67)
       }
       if(y<12&&y>-17){
         for(let a=-1;a<=1;a++)g.put('sprout',[x+a*2.35,y,q-2.2],undefined,.75+.35*rnd(k+a))
         g.put('neighbor',[x-s*3.7,y,q],[0,-s,0],1.15)
       }
       const xx=x-s*8.2
       if((j+s)%2===0){
         g.put('rail',[xx,-8.24,q],undefined,[2.4,1,1.3])
         if(!low)for(let u=0;u<3;u++)g.put('neighbor',[xx,-8.2,q+u*1.8],undefined,1.05)
       }
       if(!low||s===1){
         const u=(t*(4+2*n)+k*7)%80
         g.put('skiff',[s*(m+12.8+sin(q)*2),-4+sin(j*7)*5,q+s*u*.26],[.022,s<0?PI:0,.15*sin(t)],.68)
       }
     }
     for(let h=0;h<(low?2:4);h++){
        const xx=s*(m+35+h*18+rnd(k+h)*16),yy=4+rnd(k+h*9)*49-25
        g.put('haze'+(h%2),[xx,yy,q+24*rnd(k+9*h)],undefined,[.74,1.14,.88])
     }
   }
 }
 for(let i=-4;i<=4;i++){
    if(i===0)continue
    g.put('haze'+abs(i%2),[i*15,8+36*rnd(i*7),220+z],undefined,[.92,1.5,.8])
 }
 const flight=chunk%2
 for(let j=0;j<3;j++){
    let h=Math.floor((z+40)/100)+j,q=h*100+37
    let xx=((t*4+h*61)%130+130)%130-65
    if(j<2){
      g.put('ferry',[xx,27+sin(t*.51+h)*2,q],[.06,PI/2-.4,.06],.6+.1*sin(h))
      g.put('rail',[0,-14-j*4,q],[0,1.34,0],[2.1,2,9])
      g.put('tram',[((t*17+h*5)%160+160)%160-80,-11.6-j*4,q+(((t*17+h*5)%160+160)%160-80)*.235],[0,1.34,0],.65)
    }
 }
}
export function render(g,p,opts={}){
 const {aspect,mode='play',district=0,t=0,suit=0,low=false,still=false}=opts
 const {x,y,z,vx=0,vy=0}=p
 g.low=low
 const title=mode==='title'||mode==='shop',portrait=aspect<1
 const zoom=mode==='shop'?1.04:1
 let cam
 const dawn=mode==='credits',rise=clamp(t/6)
 if(dawn){
    const rad=portrait?7.7:4.9
    const eye=[x+rad*.22*sin(t*.37),y+1.42+rad*.167,z-rad]
    cam=camera(eye,[x,y-(portrait?.77:.32),z+1.12],portrait?1.24:1.1,aspect,still?0:.031*sin(t*.79))
 }else if(title){
    const a=mode==='shop'?opts.spin??0:-.38+.07*sin(t*.31)
    const rad=mode==='shop'?2.68:portrait?3.42:2.82
    const height=mode==='shop'?1.05:portrait?.93:.82
    const offset=portrait?0:rad*aspect*.282
    const target=mode==='shop'?[offset*cos(a),portrait?.35:1.04,z+offset*sin(a)]:[portrait?-.045:-1.12,portrait?1.27:.98,z]
    cam=camera(add(target,[rad*sin(a),height-target[1],-rad*cos(a)]),target,portrait?1.13:1,aspect,-.056)
 }else{
    const fov=(portrait?1.36:1.13)+clamp((p.speed-14)/130,0,.16)
    cam=camera([x-.103*vx-(p.wallCam||0)*1.48,y+2.62+(p.wing||0)*.43,z-(portrait?4.65:3.78)-(p.wing||0)*(portrait?1.64:.83)],[x+vx*.17+(p.wallCam||0)*.79,y+1.05+clamp(vy*.087,-1.24,.57),z+5.8],fov,aspect,still?0:-vx*.004)
 }
 let colour=palettes[district]
 if(dawn){
    const k=rise*rise*(3-2*rise)
    colour={...colour,night:.91*(1-k)}
    for(const key of ['city','neon','haze','grade'])colour[key]=V(palettes[4][key],colour[key],k)
 }
 g.begin(cam,colour,t,tint(suits[suit]))
 city(g,p,district,t,low,title?4:opts.margin??13)
 districtKit(g,p,district,t,low)
 if(opts.course)opts.course(g,p)
 else if(dawn){
    // The eight routes light up together at sunrise. Each route carries
    // the colour of the first decision made on its line.
    const light=[0,20+19*rise,z+113]
    g.halo(light,20,sun,.42*rise)
    g.halo(light,6.1,white,.9*rise)
    for(let i=0;i<8;i++){
       const side=(i%2)*2-1,lane=1+(i>>1),h=side*(4.1*lane+3.7)
       const tint=opts.votes[i]?lime:aqua,level=clamp(t*1.75-i+.16)
       const badge=[h,22+1.3*lane,z+15+lane*8]
       g.line(badge,light,.21,tint,.17+.43*level)
       g.halo(badge,1.1,tint,.24+.66*level)
       const train=[h,20+1.3*lane,z+20+lane*8+10*sin(t*.48+i)]
       g.put('skiff',train,[.03,-side*.18,.14*sin(t+i)],.79)
       g.line(add(train,[0,.06,-1]),add(train,[0,.06,-8]),.11,tint,.28+.6*level)
    }
    for(let i=0;i<36;i++){
       const q=[16*sin(.91*i+t*.42),24+10*cos(2.93*i+t*.45),z+3+(i*11+t*3.67)%48]
       g.line(q,add(q,[.21,.11,.11]),.11,i%2?sun:white,.85)
    }
    kite(g,{x:x+3.6*sin(t*.61),y:y+.02+.72*cos(t*.77),z:z+7+.8*cos(t*.52),steer:cos(t*.61),wing:1,glide:true},t,{ghost:true})
 }else{
    g.put('tram',[0,0,z+1],undefined,[1.28,1,1.4])
    for(let k of [-1,1])g.put('rail',[k*1.52,-3.8,z],undefined,[1,1,9])
    g.put('magnet',[1,8,z+23])
    g.put('terrace',[0,0,z+49])
 }
 kite(g,p,t,{idle:title,turn:title?2.78:0,still})
 // The bee accompanies Kite in the depot. It never obscures an upcoming landing.
 if(title){
   const d=portrait?min(.544,aspect*1.1):.641
   const bee=add(add([x,y+1.49+.093*sin(t*3.37),z],cam.r,d+.035*sin(t*1.85)),cam.f,-.027+.095*sin(t*1.63))
   g.put('glassbee',bee,[.105,Math.atan2(-cam.f[0],-cam.f[2])+.254+.253*sin(t*2.12),.146*sin(t*3.13)],portrait?.876:1)
   g.halo(add(bee,[0,-.144,0]),.097,aqua,.48)
 }
 if(opts.after)opts.after(g,p)
 g.show()
 return cam
}
