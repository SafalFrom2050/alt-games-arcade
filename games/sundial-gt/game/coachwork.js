// Bodies share wheel hardpoints with the suspension solver. Cross-sections
// set the wheel arches and shoulder line independently for each model.
import {Mesh,tint} from './mesh.js'
import {mix,TAU} from './island.js'
const paint='ff6425',chrome='dee4e8',black='17152a',dark='192e46',glass='184365',cream='fff0be',red='ff2a1c'
const lengths=[2.18,2.028,1.983,2.25,2.28,2.23]
const width=[1,.929,.975,1.058,1.079,1.036]
const belt=[.91,.815,.98,1.14,.875,1.12]
const roofs=[1.345,1.34,1.51,1.84,1.182,1.99]
export const wheels=[1,.947,1.01,1.225,1,1.083]
const zWheel=1.295
function profile(i,z){
 const L=lengths[i],t=z/L
 const arch=Math.exp(-(((Math.abs(z)-zWheel)/.55)**2))
 const rounded=i===1?.18:i===4?.113:i===3?.06:.08
 let w=width[i]+.041*arch-rounded*Math.max(0,(Math.abs(t)-.81)/.19)**1.6
 let y=belt[i]+(i===1?.103*arch:i===4?.042*arch-.13*t-.17*Math.max(0,t-.58):.027*arch-.041*t)
 return [w,Math.max(y,.724)]
}
export function body(i){
 const m=new Mesh(),brake=new Mesh(),reverse=new Mesh()
 const L=lengths[i],W=width[i],H=roofs[i],R=.348*wheels[i],y=belt[i]
 const vintage=i===1,rally=i===2,truck=i===3,supercar=i===4,van=i===5
 const flat=(x,y,z,w,h,color,k=0,obj=m)=>obj.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],color,k)
 const lamp=(x,y,z,r,col,obj=m)=>obj.tube([x,y,z],[x,y,z+.028*Math.sign(z)],r,r,col,14,5)
 const top=z=>profile(i,z)[1]
 for(const b of [-1,1]){
  let prev
  for(let j=0;j<=82;j++){
   const z=L*(j/41-1),[w,h]=profile(i,z)
   const d=Math.abs(Math.abs(z)-zWheel),u=R+.069,lip=d<u?R+Math.sqrt(u*u-d*d):truck?.33:.185
   const P=[[b*(w-.138),lip,z],[b*w,Math.max(.36,lip),z],[b*w,Math.max(h-.132,lip+.008),z],[b*(w-.03),h-.042,z],[b*(w-.14),h,z],[0,h+.027,z]]
   if(prev)for(let k=0;k<5;k++)m.quad(prev[k],P[k],P[k+1],prev[k+1],['952519','e4441d','fe642a','ff8933',paint][k],3)
   prev=P
  }
  for(const z of [-zWheel,zWheel]){
   const arc=(j,r,inset=0)=>{
    const a=Math.PI*j/21,f=z+Math.cos(a)*r
    return [b*(profile(i,f)[0]+.009-inset),R+Math.sin(a)*r,f]
   }
   for(let j=0;j<21;j++){
    m.quad(arc(j,R+.045),arc(j+1,R+.045),arc(j+1,R+.112),arc(j,R+.112),truck||rally?black:paint,truck||rally?0:3)
    m.quad(arc(j,R+.045),arc(j+1,R+.045),arc(j+1,R+.045,.28),arc(j,R+.045,.28),black)
   }
  }
  m.box(b*W,truck?.34:.205,0,.106,truck?.12:.088,1.82,vintage?chrome:black,vintage?4:0)
  m.box(b*(W+.006),y-.182,.12,.037,.034,.21,chrome,4)
  m.rod([b*(W-.08),y,.525],[b*(W+.074),y+.121,.545],.025,black)
  m.box(b*(W+.117),y+.131,.549,.159,.104,.16,chrome,4)
  m.box(b*(W+.118),y+.13,.465,.16,.089,.017,dark,2)
 }
 m.box(0,.426,0,W*1.52,.348,L*1.96,black)
 for(const s of [-1,1]){
  const [w,h]=profile(i,L*s)
  const low=truck?.31:.169
  m.box(0,(h+low)/2,s*(L-.012),w*1.992,h-low,.036,paint,3)
  m.box(0,h-.047,s*L,w*1.96,.076,.024,'fa5919',3)
  m.box(0,low+.097,s*(L+.025),w*2,.128,.14,vintage||van?chrome:black,vintage||van?4:0)
  if(s>0){
   flat(0,h-.23,L+.019,w*1.11,.215,black)
   for(let k=-2;k<=2;k++)flat(0,h-.23+k*.042,L+.023,w*1.06,.009,chrome,4)
   for(const b of [-1,1]){
    if(vintage||truck||van){
     lamp(b*w*.767,h-.189,L+.019,.152,chrome)
     lamp(b*w*.767,h-.189,L+.051,.118,cream)
    }else flat(b*w*.772,h-.163,L+.027,w*.37,.103,cream,5)
   }
  }
 }
 const frame=({rear,front,upper,back,w,open=false})=>{
  for(const b of [-1,1]){
   const A=[b*(W-.101),top(rear),rear],B=[b*(W-.101),top(front),front]
   const C=[b*w,H,upper],D=[b*w,H,back]
   if(!open)m.quad(A,B,C,D,glass,2)
   m.rod(A,B,.031,chrome,4);m.rod(B,C,.045,vintage?chrome:paint,vintage?4:3)
   if(!open){
    m.rod(C,D,.049,paint,3);m.rod(D,A,.074,paint,3)
    m.rod([b*(W-.096),y+.01,-.25],[w*b,H,-.205],.044,black)
   }
  }
  const pane=(a,b,u,v)=>m.quad([a,top(u),u],[-a,top(u),u],[-b,H,v],[b,H,v],glass,2)
  pane(W-.099,w,front,upper)
  m.rod([-w,H,upper],[w,H,upper],.034,chrome,4)
  if(!open){
   pane(W-.099,w,rear,back)
   m.box(0,H+.012,(upper+back)/2,2*w+.044,.086,upper-back+.059,van?cream:paint,van?0:3)
   m.rod([-w,H-.012,back],[w,H-.012,back],.045,black)
  }
 }
 if(vintage){
  frame({rear:-.91,front:.66,upper:.404,back:-.5,w:.706,open:true})
  m.box(0,y+.029,-.18,1.58,.069,1.53,'342234')
  for(const b of [-1,1]){
   m.box(b*.418,y+.087,-.175,.604,.171,.742,'803733')
   m.box(b*.418,y+.21,-.48,.6,.42,.129,'522235')
   m.box(b*.418,y+.424,-.467,.357,.165,.123,'542536')
   m.rod([b*.633,y,-.88],[b*.633,1.26,-.88],.038,chrome,4)
   m.rod([b*.633,1.26,-.88],[b*.182,1.26,-.88],.04,chrome,4)
   m.rod([b*.182,1.26,-.88],[b*.182,y,-.88],.038,chrome,4)
   m.rod([b*.91,.618,-1.962],[b*.909,.618,1.91],.017,chrome,4)
  }
  m.tube([-.41,1.022,.26],[-.41,1.06,.36],.17,.165,black,16)
  m.box(0,y+.064,-1.38,1.09,.048,.41,'934d34')
  for(const b of [-1,1])m.box(b*.397,y+.14,-1.39,.043,.052,.56,chrome,4)
 }else if(supercar){
  frame({rear:-1.597,front:1.336,upper:.366,back:-.398,w:.68})
  for(let j=0;j<9;j++)m.box(0,1.02+.023*j,-1.473+.108*j,1.305,.044,.074,black)
  for(const b of [-1,1]){
   m.quad([b*.643,1.214,-.398],[b*.89,.934,-1.92],[b*.987,.981,-1.74],[b*.858,.95,-.25],paint,3)
   m.quad([b*1.111,.792,-.92],[b*1.093,.748,.096],[b*1.087,.212,-.64],[b*1.11,.219,-.896],black)
   m.box(b*.898,.185,1.86,.325,.08,.82,black)
  }
 }else if(rally){
  frame({rear:-1.73,front:1.157,upper:.507,back:-1.226,w:.76})
  m.box(0,1.574,-1.31,1.69,.082,.28,black)
  m.box(0,.973,1.393,.655,.14,.434,paint,3)
  flat(0,.989,1.615,.54,.084,black)
  for(const k of [-3,-1,1,3])lamp(k*.144,.614,L+.059,.119,cream)
  for(const b of [-1,1])m.box(b*.878,.202,-1.745,.304,.3,.061,red)
 }else if(truck){
  frame({rear:-.69,front:1.253,upper:.804,back:-.547,w:.85})
  m.box(0,1.218,-1.44,1.88,.091,1.446,black)
  for(let j=0;j<10;j++)m.box(j*.172-.774,1.275,-1.435,.096,.043,1.354,'3f4350')
  for(const b of [-1,1]){
   m.box(b*.949,1.29,-1.465,.168,.29,1.51,paint,3)
   m.rod([b*.817,1.31,-1.625],[b*.817,1.903,-.739],.059,black)
  }
  m.box(0,1.265,-2.179,1.979,.25,.138,paint,3)
  m.box(0,1.91,.28,1.52,.106,.191,black)
  for(let j=-2;j<=2;j++)lamp(j*.271,1.944,.389,.096,cream)
  m.tube([.245,1.228,-1.35],[.245,1.473,-1.35],.403,.403,black,24)
  m.post(.245,1.461,-1.35,.217,.021,chrome,12,.218,4)
 }else if(van){
  frame({rear:-2.22,front:1.773,upper:1.169,back:-2.159,w:.9})
  m.box(0,1.523,-.862,1.969,.893,2.679,cream)
  m.box(0,1.987,-.533,1.922,.162,3.389,cream)
  for(const b of [-1,1]){
   m.box(b*.995,1.238,-.896,.029,.199,2.676,'056079')
   m.box(b*.995,1.389,-.896,.03,.071,2.676,paint,3)
   flat(b*.454,1.592,-L-.025,.815,.566,black)
   flat(b*.454,1.591,-L-.028,.751,.508,dark,2)
  }
  flat(0,1.015,-L-.032,.029,1.911,black)
  flat(0,.993,-L-.036,.84,.43,cream)
  for(const b of [-1,1])m.rod([0,.931,-L-.047],[b*.431,1.192,-L-.047],.023,'08607c')
  m.box(0,2.128,.916,.742,.137,.289,'ffbf52',5)
 }
 const rear=-L-.035
 if(supercar){
  flat(0,.715,rear,1.886,.36,black)
  flat(0,.862,rear-.004,1.734,.039,'fa2426',5)
  flat(0,.833,rear-.009,1.772,.089,'ff3724',5,brake)
  for(let k=-4;k<=4;k++)m.box(k*.158,.252,rear,.038,.156,.189,black)
 }
 for(const b of [-1,1]){
  const u=b*W*(truck?.829:.75)
  if(vintage){
   lamp(u,.623,rear,.146,chrome)
   lamp(u,.623,rear-.029,.116,red)
   lamp(u,.623,rear-.059,.093,'ff8e62',brake)
   lamp(u,.411,rear,.052,'ffac36')
  }else{
   const w=supercar?.284:truck||van?.173:.41,h=supercar?.079:truck||van?.447:.203
   flat(u,.731,rear-.024,w+.072,h+.063,black)
   flat(u,.726,rear-.031,w,h,red,5)
   flat(u,.72,rear-.04,w*.75,h*.624,'ffae6b',5,brake)
   flat(u,.726+h*.235,rear-.035,w,.034,cream,5)
  }
  if(!truck&&!van){
   const d=supercar?.331:.179,x=b*(supercar?.684:.591)
   m.tube([x,d,-L],[x,d,rear-.129],.094,.093,chrome,14,4)
   m.tube([x,d,rear-.132],[x,d,rear-.136],.067,.068,black,12)
  }
 }
 const plate=truck?.64:.478
 flat(0,plate,rear-.03,.584,.19,black)
 flat(0,plate,rear-.036,.544,.146,cream)
 flat(0,plate+.145,rear-.043,.287,.06,'fff4ef',5,reverse)
 const plateText=['111100111001111','111101101101111','100100100100111','000000111000000','010110010010111','111001111001111']
 plateText.forEach((word,i)=>[...word].forEach((bit,j)=>{
  if(bit==='1')flat(-.227+i*.082+j%3*.021,plate+.046-.023*Math.floor(j/3),rear-.048,.022,.024,black)
 }))
 return {shell:m.seal(),brake:brake.seal(),reverse:reverse.seal(),finishes:new Map()}
}

export function extras(i,{stripe,kit,rims}){
 const m=new Mesh(),h=roofs[i],w=width[i],L=lengths[i]
 const pickup=i===3,van=i===5
 const accent=rims===3?'62ffdf':cream
 const pin=(a,b,c,d,y,color)=>m.quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],color,5)
 if(stripe){
  const band=stripe===1?[[.04,.2,cream],[-.2,-.04,cream]]:stripe===2?[[-.32,.32,black],[-.319,-.279,'ffb238'],[.279,.319,'ffb238']]:[[-.255,.255,'096484'],[-.053,.053,'ffc65c']]
  for(const [a,b,col] of band){
   for(let j=0;j<64;j++){
    const p=(u,j)=>{
     const z=(j/32-1)*L
     const Y=i?profile(i,z)[1]+.036:.898-.05*z+.066*Math.exp(-(((Math.abs(z)-1.32)/.58)**2))-.083*Math.max(0,z-1.2)
     return [u,Y+(col===black?0:.004),z]
    }
    if(i===1&&j>19&&j<44)continue
    m.quad(p(a,j),p(b,j),p(b,j+1),p(a,j+1),col)
   }
   const rear=[-.609,0,-1.24,-.55,-.412,-2.185][i],front=[.258,0,.51,.81,.383,1.135][i]
   if(i!==1)pin(a,b,rear,front,h+(van?.086:i?.063:.004)+(col===black?0:.003),col)
  }
  if(stripe===3)for(const b of [-1,1])for(let j=0;j<3;j++){
   const x=b*(w+.019),v=belt[i]-.235
   m.box(x,v-.062*j,-.053,.022,.044,.661-j*.143,'ffdd95',5)
  }
 }
 if(kit){
  const rear=van||i===2?h+.062:pickup?1.375:profile(i,-L)[1]
  const base=rear+[0,.055,.285,.401][kit],depth=kit===1?.133:.269
  for(const b of [-1,1]){
   m.box(b*.643,(rear+base)/2,-L+.174,.065,base-rear+.081,depth*.6,black)
   if(kit>1)m.box(b*(w+.066),base,-L+.19,.046,.195,.392,kit===3?accent:black)
   m.box(b*(w+.041),pickup?.317:.154,0,.105,.087,1.72,kit===3?accent:black)
   if(kit===3){
    for(const z of [-1.97,1.93])m.box(b*(w-.165),.299,z,.315,.212,.121,'4f2444')
    m.box(b*(w+.058),.202,0,.05,.031,1.707,'fff548',5)
   }
  }
  m.box(0,base,-L+.177,2*(w+.082),.056,depth,black)
  m.box(0,base+.028,-L+.17-depth*.5,w*1.99,.027,.013,kit===3?'ffbe52':chrome,4)
 }
 return m.seal()
}
