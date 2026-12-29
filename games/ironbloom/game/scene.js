import {m4,mul,point,view,PI,TAU,C,S,clamp,mix,ease,seed} from './matrix.js'
import {rig,idle,lens} from './rig.js'
export const lands=[
 [0x136996,0xffe8c1,0x108f9d,0xffe3b4,'Duct','Spire','Wheel'],
 [0x047d83,0xffd88e,0x129784,0xffdd9e,'Isle','Duct','Sail'],
 [0x482e54,0xff9466,0x9b3834,0xffba64,'Furnace','Spire','Wheel'],
 [0x27477c,0xf1cded,0x4a94cb,0xc5ecff,'Floe','Duct','Floe'],
 [0x0e254c,0x5580a7,0x155275,0x94defb,'Sail','Spire','Lamp'],
 [0x9a355a,0xffce80,0xb85853,0xffda96,'Wheel','Furnace','Spire'],
 [0x251854,0xec93b3,0x524a88,0xffc9d7,'Sail','Isle','Wheel'],
 [0x073549,0xd2f5c8,0x1e6579,0xfbfab3,'Spire','Floe','Duct'],
 [0x264984,0xffc49b,0x218080,0xffefbe,'Isle','Sail','Wheel']
]
export function scenery(gl,t,id=0,orbit=0,smash=0){
 const land=lands[id],rand=seed(96+id),batches={}
 const turn=m4(0,0,0,0,orbit)
 const put=(k,m,rotate=true)=>{
   const world=rotate?mul(turn,m):m
   const b=batches[k]??=[]
   if(b.length<44)b.push(world)
 }
 for(let i=0;i<22;i++){
    const a=i*TAU/22
    const r=22+rand()*7,s=.48+rand()*1.05
    const y=-rand()*3
    if(C(a+orbit-.73)<-.26)continue
    put(land[5],m4(-S(a)*r,y,-C(a)*r,0,a,0,s))
 }
 for(let i=0;i<12;i++){
    const a=(i+.25)*TAU/12,r=15.4+rand()*.65
    const s=.82+rand()*.57,y=-rand()*2.65
    if(C(a+orbit-.73)<-.18)continue
    put(land[4],m4(-S(a)*r,y,-C(a)*r,0,a,0,s))
 }
 for(let i=0;i<5;i++){
    const a=i*TAU/5+.13,r=19
    if(C(a+orbit-.73)<-.2)continue
    const wheel=land[6]==='Wheel'
    put(land[6],m4(-S(a)*r,wheel?7:3,-C(a)*r,0,a,wheel?t*.12:0,id===4?5:1.1))
 }
 for(let i=0;i<11;i++){
    const a=i*TAU/11+.24,r=8.6+rand()
    const y=-rand()*2.3,tilt=rand()*.26-.13,s=.75+rand()*.47
    if(C(a+orbit-.73)<.04||i===0)continue
    put(i%3===0?'Isle':'Pier',m4(-S(a)*r,y,-C(a)*r,0,a,tilt,s))
 }
 if(smash<1)put('Pier',m4(-.88,-3*smash,-4.27,-.97*smash,0,.53*smash,.91),false)
 for(let j=0;j<(gl.low?13:32);j++){
    const a=j*2.4+t*.031,h=id===4?5:1
    const y=h*(.54+rand()*2.91)+.35*S(t+a)
    if(C(a-orbit-.73)<.13)put('Lamp',m4(7.3*S(a),y,7.3*C(a),0,a,0,id===4?.83:.36))
 }
 for(let j=0;j<4;j++){
    const a=.422*t*.08+j*TAU*.25
    put('Barge',m4(-6.72*S(a),.013+.012*S(t*2.1+j),-6.72*C(a),0,a,.024*S(t*2.65+j),.32))
 }
 for(let i=0;i<9;i++)put('Gull',m4(-4-i*.8+8*S(t*.12),8.5+S(i*.44+t*.43),-13+i*.26,.25*C(t*2.2+i),1,.11,.41))
 for(let j=0;j<(gl.low?26:70);j++){
    const y=8-((t*.72+rand()*8)%8)
    put('Chip'+(j%3),m4(rand()*14-7+S(y+j),y,rand()*11-8+.4*C(y),y*2,j+t*.93,t*1.3+j,.044+rand()*.099))
 }
 for(const [key,batch] of Object.entries(batches))gl.draw(key,batch,true,0,0,6,gl.low||batch.length>7)
}
