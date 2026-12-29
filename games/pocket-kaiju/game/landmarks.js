import {tau} from './world.js'
import {BOX,BALL,CAN,CONE,EGG,ROOF,GEM,STAR,HOOP,BAND,SAIL,BLOCK,SHARD,TUSK,SOFT} from './mesh.js'
const {sin,cos,PI}=Math
const navy=0x292447,steel=0x314872,gold=0xffb726,brass=0xea8647,white=0xfff7dd,lit=0xffda77,
  red=0xfa3c56,teal=0x30cbb5,azure=0x217eab,ice=0x9cefff,violet=0x7559bc

export function clock(b,x,y,z,t,r=1){
  const {draw:D,push,pop,beam}=b
  push(x,y,z,0,r)
  D(CAN,gold,0,0,0,2.16,.22,2.16,0,PI/2)
  D(CAN,white,0,0,.105,1.92,.148,1.92,0,PI/2,0,2)
  for(let i=0;i<12;i++){
    const a=i*PI/6
    D(BOX,navy,sin(a)*.823,cos(a)*.823,.188,.072,i%3?.139:.23,.057,0,0,-a)
  }
  for(const k of [0,1]){
    const a=k?t*.53:t*.097-1.02,d=k?.71:.51
    beam(navy,0,0,.244,sin(a)*d,cos(a)*d,.244,.092)
  }
  D(BALL,red,0,0,.28,.179)
  pop()
}
// Six new landmarks built from silhouettes that remain distinct at street
// level and from above. All geometry lives below a common hinge transform.
export function skyline(b,g,lod){
  const {draw:D,beam,push,pop}=b,t=g.time
  if(g.city===3){
    const levels=[[0,11,24,21],[11,22,20,18],[22,56,16,14],[56,66,14,12],[66,73,12,10],[73,80,9,8],[80,86,6,6]]
    for(let i=0;i<levels.length;i++){
      const [a,h,w,d]=levels[i],c=i%2?0xffd099:0xffddaf
      D(BLOCK,c,0,(a+h)*.5,0,w,h-a,d,0,0,0,4)
      D(BLOCK,steel,0,h-.11,0,w+.4,.98,d+.4)
      D(BLOCK,i<3?lit:i%2?0x62ffff:0xff4997,0,h-.29,0,w+.55,.41,d+.54,0,0,0,2)
      for(let j=0;j<4;j++){
        push(0,0,0,j*PI/2)
        const W=j%2?d:w,Z=j%2?w:d
        for(let k=-1;k<=1;k++)D(BOX,c,k*W*.29,(a+h)*.5,Z*.5,.79,h-a,.883)
        if(i>=3)for(const s of [-1,1])D(BOX,0x6cffff,s*W*.375,(a+h)*.5,Z*.5,.249,h-a,.25,0,0,0,2)
        if(i===0){
          D(BOX,steel,0,3,Z*.5,6,6,.5)
          D(STAR,gold,0,7.6,Z*.51,3,.69,3,0,PI/2,0,2)
          for(const k of [-1,0,1])D(BOX,gold,k*2,2.37,Z*.52,.25,4.7,.4)
        }
        pop()
      }
    }
    D(CAN,steel,0,90,0,3.1,8,3.1)
    D(CAN,ice,0,91,0,3.4,2.54,3.4,0,0,0,2)
    D(CONE,white,0,100,0,1.77,16,1.77)
    D(BALL,red,0,107.9,0,1.31,1.31,1.31,0,0,0,2)
  }else if(g.city===4){
    const sand=0xe49b53,tile=0x315965
    D(BOX,sand,0,19.7,0,13.61,39.4,13.61,0,0,0,4)
    for(let i=0;i<5;i++)D(BOX,0xffd68e,0,i*7.8+6.6,0,14.15,1,14.15)
    D(BOX,0xf9c06b,0,46.2,0,15,14,15)
    for(let j=0;j<4;j++){
      push(0,0,0,j*PI/2)
      for(let k=-2;k<=2;k++){
        D(BOX,0xffdc8d,k*2.78,20,6.93,.429,40,.487)
        D(BOX,navy,k*2.64,57,6.43,1.5,5,.421)
      }
      for(const k of [39.2,52.7,59.6]){
        D(BOX,tile,0,k,7.4,15.3,.73,.81)
        if(lod)for(let i=-4;i<=4;i++)D(BOX,gold,1.638*i,k+.59,7.42,.68,.82,.42)
      }
      D(BOX,tile,0,46.2,7.55,11.2,11.2,.43)
      clock(b,0,46.3,7.89,t,4.91)
      D(BOX,0xffde97,7.18,47.5,7.18,1.72,20.3,1.72)
      D(CONE,tile,7.18,60.6,7.18,2.76,7.6,2.76)
      D(BALL,gold,7.18,64.38,7.18,.85)
      pop()
    }
    D(BOX,sand,0,56.47,0,12.89,7.39,12.89)
    D(ROOF,tile,0,63.2,0,16.08,8.4,16.08)
    D(BOX,0xffe3a3,0,67.14,0,4,1.18,4)
    D(CONE,tile,0,69.76,0,4.86,5.6,4.86)
    D(BALL,gold,0,72.56,0,1.38)
  }else if(g.city===5){
    for(let i=0;i<6;i++)D(BLOCK,i%2?0xf6c59c:0xedb784,0,.38+i*.73,0,40-i*.88,.76,34-i*.94)
    D(BLOCK,0x29536b,0,6,0,34,4.7,28,0,0,0,5)
    D(BLOCK,white,0,8.37,0,35,.51,29)
    for(const s of [-1,1]){
      push(s*7.23,8.69,0,s*.144)
      for(let i=0;i<3;i++){
        const z=-7.7+i*8.2,h=29-i*6+(s<0?-4:0),w=13.2-i*.55
        D(SAIL,i===1?0xe2ebff:white,0,h*.5,z,w,h,15,0,0,0,9)
        for(let j=-3;j<=3;j++){
          const u=j/7
          beam(steel,w*u,0,z-7.47,w*u,h*cos(PI*u),z-7.48+2.48*cos(PI*u),.186)
        }
        if(lod)for(let j=0;j<12;j++){
          const u=j/12*PI,v=(j+1)/12*PI
          beam(white,w*(j/12-.5),sin(u)*h,z-7.51+2.56*sin(u),
            w*((j+1)/12-.5),sin(v)*h,z-7.51+2.56*sin(v),.36)
        }
      }
      pop()
    }
  }else if(g.city===6){
    D(GEM,0x78667b,0,11,0,31,50,30)
    for(let i=0;i<9;i++){
      const a=tau*i/9
      D(GEM,i%2?0x537761:0x60a150,sin(a)*10,8,cos(a)*11,14,19+5*sin(i*2),14,a)
    }
    D(GEM,0x77aa57,0,29,0,21,14,23)
    D(BLOCK,white,0,34,0,19,2,16)
    D(BLOCK,azure,0,38,0,15,6,13,0,0,0,5)
    D(BLOCK,gold,0,41.5,0,17,1.24,15)
    for(const s of [-1,1]){
      beam(steel,s*7,33,0,s*3.6,48,0,1.18)
      D(CAN,red,s*3.7,48,0,4.21,.83,4.21,0,PI/2)
      D(CAN,white,s*3.7,48,0,2.3,.93,2.3,0,PI/2)
    }
    D(BOX,navy,0,49.55,0,12,1,1.26)
    D(BOX,red,0,51,0,14,.75,3.1)
  }else if(g.city===7){
    const shades=[0x63bad8,0xc4f4ff,0x78a5cc]
    D(CAN,0x8bc4ce,0,50,0,9.59,100,9.59,0,0,0,5)
    for(let j=0;j<3;j++){
      push(0,0,0,j*tau/3+.39)
      for(let i=0;i<5;i++){
        const z=13-i*2.67,h=23+i*18+j*6.1,w=9-i*1.36
        D(BLOCK,shades[j],0,h/2,z,w,h,w*.87,0,0,0,5)
        D(CAN,shades[(j+1)%3],0,h/2,z+w*.26,w*.96,h,w*.72,0,0,0,5)
        D(CAN,white,0,h,z+w*.26,w*1.025,1.06,w*.82)
        if(lod){
          for(let k=5;k<h;k+=9)D(CAN,ice,0,k,z+w*.25,w*.99,.41,w*.745)
          for(const s of [-1,1])D(BOX,0xffe295,w*.48*s,h*.5,z+w*.26,.234,h,.234,0,0,0,2)
        }
      }
      pop()
    }
    D(CAN,ice,0,105,0,5.8,21,5.8,0,0,0,5)
    D(CAN,white,0,117,0,2.92,17,2.92)
    D(CONE,ice,0,130,0,1.86,24,1.86)
    D(BALL,lit,0,142,0,1.05,1.05,1.05,0,0,0,2)
  }else{
    D(BLOCK,0x214161,0,12,0,35,24,26)
    for(let i=-4;i<=4;i++){
      const h=29+i*2.7
      D(BOX,0x14547e,i*3.73,h*.5,0,3.78,h,25.23,0,0,0,5)
      D(BOX,ice,i*3.73,h,0,3.84,.66,26)
      for(const s of [-1,1]){
        for(let j=0;j<h/4.65-.32;j++){
          const y=j*4.46+2.34
          const c=[0x17b9ba,0x83f7db,0x168bc3,0xb0bcf2,0x5051b3,0xcf89d9][(i*4+j*5+24)%6]
          D(SHARD,c,i*3.74,y,s*13.1,4.47,5.67,3.61,0,s*.24,0,(j+i+9)%5===0?2:3)
          if(lod)D(BOX,0xb8f7ff,i*3.74+1.84,y,s*13.51,.177,4.7,.21)
        }
      }
    }
    D(BLOCK,0x173451,0,2.41,14.4,24,4.75,4)
    D(BLOCK,ice,0,4.96,14.4,24.43,.63,4.5,0,0,0,2)
  }
}

// Twenty-seven souvenirs share their silhouettes with the hunt rewards.
export function keepsake(b,id){
  const {draw:D,beam,push,pop}=b
  const leaf=0x6abd5a
  if(id===9){
    for(const s of [-1,1])D(BALL,red,s*.238,-.13,0,1.299,1.51,1.52,0,0,-s*.32,1)
    D(CAN,0x80423a,0,.7,0,.125,.73,.144,0,0,-.21)
    D(BALL,leaf,.393,.967,0,.84,.27,.417,0,0,.52)
  }else if(id===10){
    D(CONE,teal,0,-.38,0,.47,1.58,.47,0,0,PI)
    D(CAN,gold,0,.197,0,.927,.199,.927)
    for(const i of [-1,0,1])D(TUSK,i===0?lit:brass,.262*i,.61,0,.49,.911-.31*Math.abs(i),.53,.32,0,i*.37,2)
  }else if(id===11){
    D(CAN,navy,0,0,0,2,.185,2,0,PI/2)
    for(const r of [1.229,1.494,1.746])D(HOOP,0x48445f,0,0,.098,r,1,r,0,PI/2)
    D(CAN,red,0,0,0,.92,.194,.92,0,PI/2)
    D(BALL,white,0,0,0,.236)
  }else if(id===12){
    D(CAN,white,0,-.524,0,2,.141,2)
    D(BALL,white,0,0,0,1.44,1.17,1.44)
    D(CAN,azure,0,.374,0,1.27,.226,1.27)
    D(BALL,gold,0,.598,0,.286)
    D(BAND,azure,.742,.126,0,.835,1,.835,0,PI/2)
    beam(white,-.35,-.2,0,-1.2,.41,0,.517,CONE)
  }else if(id===13){
    D(BALL,red,0,0,0,1.62,1.5,1.62)
    for(let i=0;i<6;i++){
      const a=tau*i/6
      D(BAND,gold,0,0,0,1.72,1,1.69,a,PI/2)
      D(CONE,gold,sin(a)*.778,.098,cos(a)*.778,.519,1.169,.519,a,.36)
    }
    D(CAN,gold,0,-.532,0,1.664,.388,1.664)
    D(BALL,ice,0,.878,0,.365)
  }else if(id===14){
    D(CAN,navy,0,-.14,0,.098,1.375,.098)
    D(BAND,gold,.139,-.773,0,.498,1,.498,0,PI/2)
    D(CONE,red,0,.515,0,2.128,.851,2.128)
    for(let i=0;i<8;i++){
      const a=i*PI/4
      D(BALL,i%2?white:red,.731*sin(a),.24,.731*cos(a),.735,.534,.692,a)
    }
  }else if([15,19,21,24].includes(id)){
    const c=id===15?0xc2774c:id===21?brass:navy
    D(EGG,c,0,-.269,0,1.23,1.363,1.13)
    D(BALL,white,0,-.239,.243,1.031,1.106,1.013)
    D(EGG,c,0,.421,.053,1.492,1.131,1.207)
    for(const s of [-1,1]){
      D(BALL,white,.29*s,.49,.54,.547,.53,.264)
      D(BALL,navy,.3*s,.485,.662,.136,.191,.131)
      D(BALL,c,.614*s,-.28,0,.34,.851,.799,0,0,s*.34)
      D(BALL,brass,.396*s,-.813,.192,.44,.214,.589)
    }
    D(TUSK,id===24?red:gold,0,.25,.756,id===19?.623:.48,id===19?1.02:.56,.431,0,1.93)
  }else if(id===16){
    for(const s of [-1,1])D(EGG,0xf984a6,0,s*.554,-.13,2,.455,1.54,0,-.588*s)
    D(BALL,white,0,0,.25,1.036,1.036,1.036,0,0,0,3)
    D(BALL,ice,-.26,.212,.646,.17)
  }else if(id===17){
    D(EGG,0xff7150,0,0,0,.91,2.44,.31,0,0,-.31)
    D(EGG,white,0,0,.047,.415,2.31,.287,0,0,-.31)
    D(STAR,azure,.048,.154,.185,.492,.084,.492,0,PI/2)
  }else if(id===18){
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)D(TUSK,[red,gold,teal,violet][j],(.207*j+.32)*s,.59-.14*j,0,.344,1.154,.447,0,0,-s*(.28+.32*j))
      D(EGG,violet,.39*s,-.163,0,1.16,.786,.482,0,0,s*.29)
      D(EGG,gold,.419*s,-.167,.146,.616,.486,.25,0,0,s*.29)
      D(EGG,navy,.419*s,-.167,.212,.433,.306,.2,0,0,s*.29)
    }
    D(GEM,ice,0,0,.184,.41)
  }else if(id===20){
    D(BALL,white,0,0,0,1.82)
    for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
      const a=(j+(i===0?0:.5))*PI/3
      push(0,0,0,a,1,i*.913)
      D(CAN,navy,0,0,.861,.52,.124,.512,0,PI/2)
      pop()
    }
  }else if(id===22){
    D(CAN,gold,0,-.57,0,1.457,.282,1.457)
    D(BALL,brass,0,0,0,1.64,1.242,1.64)
    D(CAN,teal,0,.026,0,1.68,.211,1.68)
    D(CONE,gold,0,.661,0,1.542,.945,1.542)
    D(BALL,teal,0,1.082,0,.347)
  }else if(id===23){
    for(let j=0;j<10;j++){
      const a=j*2.399
      D(SHARD,j%2?brass:lit,.453*sin(a),0,.453*cos(a),.694,1.631,.41,a,1.32-.093*j)
    }
  }else if(id===25){
    for(let j=0;j<6;j++){
      push(0,0,0,0,1,0,j*PI/3)
      D(BOX,ice,0,.559,0,.156,1.113,.175,0,0,0,2)
      for(const s of [-1,1])beam(white,0,.51,0,s*.351,.85,0,.124)
      pop()
    }
  }else{
    for(let i=-1;i<=1;i++){
      D(SHARD,navy,.55*i,0,0,.912,2.12-.634*Math.abs(i),.92,0,0,-i*.334)
      D(SHARD,red,.57*i,.019,.261,.57,1.69-.558*Math.abs(i),.619,0,0,-i*.334,2)
    }
    D(SHARD,lit,0,.142,.582,.407,.894,.258,0,0,0,2)
  }
}
