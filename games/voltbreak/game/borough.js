import {sin,cos,abs,PI,clamp,tf,link,point,tint,add} from './engine.js'
import {sample} from './pose.js'
import models from './boroughs.js'
const pulse=tint(0xffe437),paper=tint(0xfef4ce),blue=tint(0x5dffff)
const staff=[0xf46b21,0x507af7,0xfec041,0xcb4775,0x03a9ad].map(tint)
const groups=['terminus','arbor','crane','prism','koi','cistern','chime','conductor']
export function districtKit(g,p,d,t,low){
 const z=p.z,c=p.course,group=groups[d],menu=!c
 if(d===0&&(!menu&&z<45)){
    const platform=17-6.5*Math.min(4,t)
    g.put('terminus',[0,0,platform])
    g.put('roundel',[0,6.36,platform+8])
    for(let s of [-1,1])g.line([s*2.82,7.45,platform+8],[s*2.82,6.36,platform+8],.14,blue,.89)
    for(let s of [-1,1]){
       for(let i=0;i<6;i++)g.put('neighbor',[s*(5.93+sin(i)*.32),-.22,platform-7+i*2.88],[0,-s*1.51+.19*cos(i+s),0],.9+.16*cos(i),staff[(i+2+s)%staff.length],4)
    }
 }
 const j=Math.floor(z/86)
 for(let i=j;i<=j+(low?1:2);i++){
    const s=i%2?1:-1
    let x=s*(menu?16:26+sin(i*7)*3)
    const u=i*86+(menu?37:63),h=-4+cos(i*9)*8
    if(c)for(const r of c.roofs){
       if(r.start>u+36)break
       if(r.end>=u-36)x=s*Math.max(x*s,r.x*s+r.w/2+(d===0||d===2?21:16)+(r.mx||0))
    }
    if(d===4){
       for(let k=0;k<(low?1:3);k++){
          const mat=g.put('koi',[x-s*k*3,12+k*4.5+sin(t+k),u+k*8],
             [sin(t*1.36)*.13,PI+s*.37+.08*sin(t+k),.2*cos(t+k)],1-k*.17)
          g.draw('tail',link(mat,tf(models.tail.p,sample(models.tail.clip,t*.47+k*.3))))
       }
    }else if(d){
       g.put(group,[x,h,u],[0,d===2?sin(t*.42+i)*.55:s*.31,0],.94)
       if(d===7)g.halo([x,h+19,u],6,pulse,.81)
    }else if(!menu){
       g.put('terminus',[x,h+4,u],[0,.64,0],1.05)
       g.put('tram',[x,h+3,u],[0,.64,0])
       g.put('rail',[x,h-.75,u],[0,.64,0],[2.46,1,2.3])
    }
 }
 if(!menu){
   if(z<53){
     // Express on the next pair of tracks, with fixed real-world track spacing.
     const s=(c.job.id+c.sector)%2?-1:1
     const x=s*10.64
     for(let lane of [-1,1])g.put('rail',[x+lane*1.36,-5.32,20],undefined,[.7,1,7.8])
     for(let i=0;i<3;i++)g.put('tram',[x,-1.64,70+i*20-t*24],undefined,[1.26,1,1])
   }
   // Lateral routes carry bright travel wakes above and below the courier.
   for(let k=0;k<2;k++){
      const i=Math.floor((z+15)/109)+k,u=i*109+55,dx=(t*17+21*i)%150-75
      const y=i%2?14:-14
      if(y>0||p.y>-8){
        for(let j=0;j<(low?2:4);j++){
          const q=[dx-j*6,y+j*.35,u-j*3]
          g.put('skiff',q,[0,1.26,.2],.86)
          g.line(q,add(q,[-9,0,-3]),.083,g.palette.neon,.71,0)
        }
      }
   }
   if(d===5&&!low)for(let i=0;i<68;i++){
      const q=[p.x+17*sin(2.7*i),p.y+10-((i*.197+t*2.43)%1)*18,p.z+2+(i*17.9)%28]
      g.line(q,add(q,[-.29,1.24,.14]),.03,blue,.4,.03)
   }
   if((d===1||d===7)&&!low)for(let i=0;i<39;i++){
      const q=[p.x+9*sin(2.4*i+t*.66),p.y+8*cos(i*1.348+t*.44),p.z+5+(i*17.9)%31]
      g.line(q,add(q,[.11,.02,.19]),.09,d===1?paper:pulse,.72,.45)
   }
 }
}
