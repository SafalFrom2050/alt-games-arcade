// The Aurelia. Pressed shoulders, buttresses, a louvred rear deck and turbine rims.
import {Mesh,add,local,tint,pose,norm,cross,identity} from './mesh.js'
import {body as coachwork,extras,wheels} from './coachwork.js'
import {mix,clamp,TAU} from './island.js'
const paint='ff6425',orange='ed3913',sill='9a1e17',ink='111124',rubber='201c29',chrome='d7dddb',cream='fff1c4',glass='15364d',coal='342635'
function rim(b,option=0){
 const shine=[chrome,'4d4d62','daa955','60ffdb'][option]
 let m=new Mesh(),p=(i,r,d)=>[d*b,Math.cos(i*TAU/40)*r,Math.sin(i*TAU/40)*r]
 for(let [r,t,d,e,col,k] of [
 [.31,.348,-.157,-.122,'141321',0],[.348,.348,-.122,.111,'151322',0],[.348,.323,.111,.158,'211f27',0],
 [.323,.286,.158,.161,'171520',0],[.286,.269,.161,.163,shine,option===3?5:4],[.269,.255,.163,.128,ink,0],
 [.255,0,.128,.128,'37323b',0],[.125,.074,.155,.182,ink,0],[.076,0,.182,.182,'efa54d',4],[.32,0,-.12,-.12,ink,0]]){
  for(let i=0;i<40;i++)m.quad(p(i,r,d),p(i+1,r,d),p(i+1,t,e),p(i,t,e),col,k)
 }
 for(let i=0;i<40;i+=4){
  m.quad(p(i,.074,.173),p(i+2,.074,.173),p(i+3,.265,.163),p(i+2.1,.265,.163),option?shine:'ffce82',option===3?5:4)
  m.quad(p(i+2.1,.265,.165),p(i+2.4,.265,.165),p(i+1,.085,.178),p(i,.085,.178),shine)
  m.quad(p(i,.3485,-.08),p(i+.32,.3485,-.08),p(i+2,.3485,.105),p(i+1.68,.3485,.105),'282232')
 }
 return m.seal()
}
export function buildCar(){
 let m=new Mesh(),lamps=new Mesh(),rear=new Mesh()
 const rect=(x,y,z,w,h,col,k=0,target=m)=>target.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,k)
 function panel(x,y,z,w,h,r,col,k=0,obj=m){
   rect(x,y,z,w-2*r,h,col,k,obj)
   rect(x,y,z,w,h-2*r,col,k,obj)
   for(let b of [-1,1])for(let d of [-1,1]){
    const a=[x+b*(w*.5-r),y+d*(h*.5-r),z]
    const P=i=>[a[0]+b*Math.cos(i)*r,a[1]+d*Math.sin(i)*r,z]
    for(let j=0;j<6;j++)obj.tri(a,P(j*TAU/24),P((j+1)*TAU/24),col,k)
   }
 }
 function hull(z){
  const f=Math.exp(-(((Math.abs(z)-1.32)/.58)**2))
  return [.961+.093*f-.12*Math.max(0,Math.abs(z)-1.74),.858-.05*z+.066*f-.083*Math.max(0,z-1.2)]
 }
 const stripe=(z,x)=>hull(z)[1]+.031-.023*Math.abs(x)
 function band(z1,z2,x1,x2){
   m.quad([x1,stripe(z1,x1),z1],[x2,stripe(z1,x2),z1],[x2,stripe(z2,x2),z2],[x1,stripe(z2,x1),z2],cream,3)
 }
 for(let b of [-1,1]){
  let prev
  for(let i=0;i<=88;i++){
    let z=-2.17+4.34*i/88,[w,y]=hull(z),a=Math.abs(Math.abs(z)-1.295)
    let lip=a<.417?.34+Math.sqrt(.417**2-a*a):.162
    let P=[[b*(w-.071),lip,z],[b*w,Math.max(.35,lip+.005),z],[b*(w+.009),Math.max(y-.144,lip+.01),z],
      [b*w,y-.076,z],[b*(w-.024),y-.028,z],[b*(w-.094),y,z],[b*(w-.26),y+.008,z],[0,y+.026,z]]
    if(prev)for(let j=0;j<7;j++)m.quad(prev[j],P[j],P[j+1],prev[j+1],[sill,orange,'ff5019',paint,'ff8e36','ff7829',paint][j],3)
    if(prev&&b>0){band(prev[7][2],z,-.51,-.3);band(prev[7][2],z,-.265,-.21)}
    prev=P
  }
  // Stamped arch lip and shaded wheel well.
  for(let z of [-1.295,1.295]){
   const arc=(i,r,d=0)=>{let a=Math.PI*i/32,t=z+Math.cos(a)*r;return [b*(hull(t)[0]+.013+d),.34+Math.sin(a)*r,t]}
   for(let i=0;i<32;i++){
    m.quad(arc(i,.39),arc(i+1,.39),arc(i+1,.429),arc(i,.429),'ed4c18',3)
    m.quad(arc(i,.392),arc(i+1,.392),arc(i+1,.392,-.25),arc(i,.392,-.25),ink)
   }
  }
  m.box(b*.953,.176,0,.131,.121,1.8,ink)
  m.box(b*.986,.242,0,.063,.032,1.84,cream,3)
  m.quad([b*1.012,.28,-.864],[b*.982,.29,-.1],[b*.984,.49,-.19],[b*1.018,.63,-.843],ink)
  m.rod([b*1.016,.332,-.79],[b*.991,.377,-.19],.016,chrome,4)
  m.rod([b*.986,.729,-.51],[b*.986,.726,-.31],.023,ink)
  for(let z of [-.68,.825])m.rod([b*.98,.79,z],[b*.98,.263,z-.082],.0078,sill)
  // Cockpit side glass and wrap-around brightwork.
  let lower=[[b*.868,.932,-1.3],[b*.884,.898,-.66],[b*.884,.867,.32],[b*.837,.812,1.076]]
  let top=[[b*.696,1.283,-.71],[b*.699,1.335,-.56],[b*.683,1.317,.26],[b*.683,1.32,.26]]
  for(let i=0;i<3;i++){
    m.quad(lower[i],lower[i+1],top[i+1],top[i],i===0?paint:glass,i===0?3:2)
    m.rod(lower[i],lower[i+1],.022,ink)
    m.rod(top[i],top[i+1],.023,chrome,4)
    m.rod(lower[i],top[i],.028,ink)
  }
  m.rod(lower[3],top[3],.039,paint,3)
  m.rod([b*.805,.87,.615],[b*1.043,.978,.62],.034,ink)
  m.box(b*1.092,.989,.624,.18,.104,.144,paint,3)
  m.box(b*1.088,.986,.543,.16,.072,.023,ink)
  rect(b*1.089,.987,.529,.128,.055,'8ba4ac',2)
  m.quad([b*.637,.946,-1.664],[b*.925,.944,-1.682],[b*.841,1.025,-1.2],[b*.699,1.332,-.583],paint,3)
  m.quad([b*.637,.946,-1.664],[b*.699,1.332,-.583],[b*.594,1.328,-.593],[b*.523,.961,-1.635],sill,3)
  for(let i=0;i<4;i++)m.box(b*.74,.992,-1.8+i*.103,.137,.026,.048,ink)
  m.box(b*.913,.464,-2.061,.08,.097,.283,'681823')
 }
 m.quad([-.838,.808,1.096],[.838,.808,1.096],[.68,1.328,.26],[-.68,1.328,.26],glass,2)
 m.quad([-.71,1.337,-.62],[.71,1.337,-.62],[.69,1.332,.267],[-.69,1.332,.267],paint,3)
 for(let [a,b] of [[-.51,-.3],[-.265,-.21]])m.quad([a,1.341,-.62],[b,1.341,-.62],[b,1.336,.26],[a,1.336,.26],cream,3)
 m.quad([-.68,.956,-1.682],[.68,.956,-1.682],[.7,1.332,-.6],[-.7,1.332,-.6],glass,2)
 for(let i=0;i<7;i++){
   let z=-1.65+i*.141,y=.993+i*.049
   m.box(0,y,z,1.242+i*.017,.026,.108,ink)
   rect(0,y+.012,z-.056,1.235+i*.017,.009,'786071',4)
 }
 m.box(0,.585,0,1.774,.32,4.05,ink)
 m.box(0,.156,0,1.61,.045,4.16,ink)
 m.box(0,.409,2.105,1.834,.439,.136,orange,3)
 m.box(0,.23,2.164,1.532,.17,.068,ink)
 m.box(0,.138,2.183,1.827,.051,.13,coal)
 for(let b of [-1,1]){
  panel(b*.66,.518,2.182,.502,.148,.052,ink)
  panel(b*.66,.528,2.185,.441,.095,.036,'fff9db',5)
  m.box(b*.662,.558,1.99,.557,.159,.293,paint,3)
 }
 // Tapered back, black lozenge, glowing obround lamp clusters.
 panel(0,.564,-2.173,1.91,.793,.131,orange,3)
 panel(0,.738,-2.183,1.895,.349,.136,'52152a')
 panel(0,.74,-2.19,1.851,.321,.128,'1c1524')
 panel(0,.432,-2.18,1.817,.217,.062,'d62d13',3)
 m.box(0,.218,-2.136,1.803,.129,.12,ink)
 m.box(0,.32,-2.187,1.845,.05,.069,coal)
 m.box(0,.938,-2.162,1.923,.062,.16,paint,3)
 m.box(0,.963,-2.215,1.945,.038,.091,'251b28',4)
 for(let b of [-1,1]){
  panel(.598*b,.746,-2.194,.576,.222,.104,'a21326')
  panel(.598*b,.746,-2.2,.56,.196,.094,'ff341a',5)
  panel(.598*b,.746,-2.206,.478,.135,.064,'5d1121')
  for(let j=0;j<5;j++)rect(b*(.43+.083*j),.745,-2.211,.052,.084,'cb1c13',5,lamps)
  panel(b*.587,.443,-2.19,.44,.076,.03,ink)
  rect(b*.59,.444,-2.198,.284,.036,'ffad57',5)
  for(let o of [.54,.724]){
    let x=o*b
    m.tube([x,.225,-2.12],[x,.225,-2.277],.093,.089,chrome,16,4)
    m.tube([x,.225,-2.278],[x,.225,-2.287],.069,.069,'080716',16)
  }
  for(let i=0;i<3;i++)m.box(b*(.133+i*.111),.216,-2.217,.028,.122,.133,'14111b')
 }
 panel(0,.458,-2.199,.576,.193,.024,ink)
 rect(0,.455,-2.203,.52,.147,cream)
 // Stencilled island registration.
 let chars=['111100111001111','111101101101111','100100100100111','000000111000000','111001010010010']
 chars.forEach((n,i)=>[...n].forEach((bit,j)=>{if(bit==='1')rect(-.191+i*.087+(j%3)*.022,.502-.024*Math.floor(j/3),-2.211,.023,.025,ink)}))
 for(let i=0;i<5;i++)rect((i-2)*.052,.743,-2.206,.021,.077-Math.abs(i-2)*.014,'ffe2a1',4)
 rect(0,.883,-2.208,.46,.022,'fe2619',5,lamps)
 rect(0,.614,-2.208,.431,.05,'ffffd5',5,rear)
 const coupe={shell:m.seal(),brake:lamps.seal(),reverse:rear.seal(),tire:[rim(-1),rim(1)]}
 return {...coupe,finishes:new Map(),fleet:[],options:new Map(),wheels:[coupe.tire]}
}

// The finish material has its own id. Recolour it once on unlock, leaving the
// ivory stripes, lamps, tyres and all moving parts shared between cars.
function finish(car,id){
 if(id==='orange'||!id)return car.shell
 if(car.finishes.has(id))return car.finishes.get(id)
 const shell=new Mesh(),a=shell.data=car.shell.data.slice()
 for(let i=0;i<a.length;i+=9){
  const r=a[i+3],g=a[i+4],b=a[i+5]
  if(a[i+8]!==3||r<=g*1.35||r<=b*2)continue
  const tint=id==='azure'?[.04+r*.05,r*.47+g*.62,r*.94]:
    id==='sunset'?[r*.91+g*.12,r*.09+g*.33,r*.38+g*.35]:
    id==='lagoon'?[r*.02,r*.84+g*.55,r*.97+g*.19]:
    id==='aurora'?[r*.64+g*.57,r*.071+g*.31,r*.99+g*.48]:
    [r*.03+g*.14,r*.55+g*.52,r*.45+g*.38]
  a[i+3]=tint[0];a[i+4]=tint[1];a[i+5]=tint[2]
 }
 car.finishes.set(id,shell)
 return shell
}
function driver(){
 const m=new Mesh()
 m.post(-.418,.841,-.183,.186,.297,'1f3d51',9,.217)
 m.rod([-.592,1.102,-.182],[-.574,1.021,.274],.068,'203754')
 m.rod([-.245,1.102,-.182],[-.276,1.021,.274],.068,'203754')
 m.post(-.418,1.113,-.197,.146,.231,'fff4dc',14,.168)
 m.post(-.418,1.344,-.197,.168,.084,'fff4dc',14,.096)
 m.post(-.418,1.428,-.197,.096,.022,'fff4dc',14,.0)
 m.post(-.418,1.194,-.196,.171,.036,'fb4f25',14)
 m.box(-.418,1.293,-.082,.314,.087,.172,'1a2335',2)
 return m.seal()
}
export function vehicle(car,g,draw){
 const index=(g.rally||g.race||g.run?.event.code)?0:g.log?.car||0
 const mod=g.rally||g.race||g.run?.event.code?{rims:0,stripe:0,kit:0,lift:0}:g.log?.mods[index]||{rims:0}
 const model=index?(car.fleet[index]??=coachwork(index)):car
 const scale=wheels[index],lift=mod.lift===2?.081:mod.lift===1?-.034:0
 const tire=car.wheels[mod.rims]??=[rim(-1,mod.rims),rim(1,mod.rims)]
 const root=pose(g.x,g.y+.011,g.z,g.a,g.slope,g.lean)
 const body=pose(g.x,g.y+.016+g.spring+lift,g.z,g.a,g.slope+g.pitch,g.lean+g.roll)
 draw(finish(model,g.paint),body)
 if(index===1&&!g.showroom)draw(car.pilot??=driver(),body)
 if(mod.kit||mod.stripe){
  const key=[index,mod.stripe,mod.kit,mod.rims===3].join('-')
  if(!car.options.has(key))car.options.set(key,extras(index,mod))
  draw(car.options.get(key),body)
 }
 if(g.brake>.05||g.lock)draw(model.brake,body)
 if(g.u<-.1)draw(model.reverse,body)
 for(let i=0;i<4;i++){
  let b=i%2?1:-1,front=i<2,t=front?g.steer:0
  let x=add(root.x.map(v=>v*Math.cos(t)),root.z,-Math.sin(t)),z=cross(x,root.y)
  let a=g.spin,c=Math.cos(a),s=Math.sin(a)
  const track=[.87,.824,.862,.937,.946,.877][index]
  draw(tire[i%2],{o:local(root,track*b,.342*scale+g.travel[i],front?1.295:-1.295),
   x:x.map(v=>v*scale),y:add(root.y.map(v=>v*c*scale),z,s*scale),z:add(z.map(v=>v*c*scale),root.y,-s*scale)})
 }
}
