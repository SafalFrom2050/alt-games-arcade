// Character buildings, transport signs and lookouts are placed before the
// procedural neighbourhoods. Their foundations reserve the same space for
// the scenery builder and the driving collision grid.
import {TAU,landHeight,obstacle,nearest} from './island.js'
import {Mesh,local,pose,tint} from './mesh.js'
const mint='7efae5',glass='345ea1',cream='fff0cc',gold='ffb635',ink='1c2238',aqua='47f3dd',red='ff563c',teal='116369',iron='505174'
const letters={
 A:'25755',B:'65656',C:'34443',D:'65556',E:'74747',F:'74744',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',
 O:'25552',P:'65644',Q:'25573',R:'65655',S:'74217',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',' ':'00000',
 '1':'26227','2':'71647','3':'71717','4':'55711','5':'74717','6':'44757','7':'71111','8':'75757','9':'75711','0':'75557'
}
export function label(m,s,x,y,z,angle,size,base,ink){
 const center=pose(x,y,z,angle)
 const p=(u,v,h=0)=>local(center,u*size,v*size,-h)
 const n=s.length*2+.89
 m.quad(p(-n,-3.7),p(n,-3.7),p(n,3.7),p(-n,3.7),base)
 m.quad(p(-n,-3.7,.018),p(n,-3.7,.018),p(n,-3.44,.018),p(-n,-3.44,.018),ink,5)
 for(let i=0;i<s.length;i++)for(let j=0;j<5;j++){
  const row=Number(letters[s[i]]?.[j])
  for(let k=0;k<3;k++){
   if(!(row&(4>>k)))continue
   const X=i*4+k+.5-s.length*2,Y=1.5-j
   m.quad(p(X,Y,.049),p(X+1,Y,.049),p(X+1,Y+1,.049),p(X,Y+1,.049),ink,5)
  }
 }
}
export function sights(i,tile,solid,room){
 function site(x,z,w,d,h){
  const y=landHeight(x,z),{geo:m,mid:n,near:f}=tile(x,z)
  solid(x,z,w,d,h)
  return {m,n,f,y}
 }
 function depot(x,z,side,wall,roof,name,large=false){
  const w=large?9.5:6.7,d=large?6.2:5.5,h=large?9:6
  const {m,n,f,y}=site(x,z,w,d,h)
  const front=z+d*side
  m.box(x,y+h/2-3,z,2*w,h+6,2*d,wall)
  m.box(x,y+.9,z,w*2+.4,2.8,d*2+.4,ink)
  // Overhanging awnings, illuminated lettering, roller shutters and a
  // glazed entrance make garages readable on a passing drive.
  m.box(x,y+h,z,w*2+1.6,.72,d*2+1.8,roof)
  m.box(x,y+h-1.1,front+side*1.34,w*2+.88,.28,3.7,roof)
  m.box(x,y+h-1.35,front+side*3.1,w*2+.97,.28,.15,cream,14)
  for(let j=0;j<4;j++)n.box(x-3.55+j*1.944,y+2.56,front+side*.24,1.788,4.7,.09,'274663',2)
  for(let j=0;j<8;j++)f.box(x-1,y+.623+j*.53,front+side*.319,8.83,.078,.093,iron)
  for(let b of [-1,1]){
   const X=x+w*b
   m.box(X,y+h*.44,front+side*2.76,.432,h+3,.432,roof)
   n.box(X,y+h*.52,front+side*2.76,.467,.677,.469,cream,14)
   n.box(X,y+3.7,z,.24,2.63,d*1.58,'414c67',2)
   for(let k=-2;k<3;k++)f.box(X,y+3.7,z+k*1.52,.313,2.8,.15,cream)
   if(large)for(let k=0;k<6;k++){
    const u=x-w+1.72+k*3.076
    n.box(u,y+h-2.54,z+b*(d+.13),2.23,1.91,.178,'ffbe6c',14)
    f.box(u,y+h-2.54,z+b*(d+.27),.11,2,.115,ink)
   }
  }
  label(n,name,x,y+h+.38,front+side*3.28,side>0?Math.PI:0,Math.min(.366,(w-.44)/(name.length*2)),ink,cream)
  for(const b of [-1,1]){
   const X=x+b*(w-1.77)
   f.box(X,y+1.52,front+side*4.21,1.21,3.15,1.017,roof)
   f.box(X,y+2.15,front+side*4.21,1.29,1.31,1.22,cream)
   f.box(X,y+2.26,front+side*4.798,1.064,.677,.117,ink)
   obstacle(X,front+side*4.21,.83)
  }
 }
 function beacon(x,z,c){
  const {m,n,f,y}=site(x,z,3.1,3.1,31)
  m.post(x,y-4,z,4.21,24,cream,12,2.47)
  for(let j=1;j<=3;j++)m.post(x,y+j*5,z,3.622-j*.34,2.37,c,12,3.664-j*.36)
  m.post(x,y+20,z,3.38,.977,ink,12)
  m.post(x,y+21,z,2.28,4.32,'fff49b',10,2.28,5)
  m.post(x,y+25.32,z,3.09,3.04,c,12,.18)
  m.post(x,y+28,z,.16,3.5,cream,6)
  for(let j=0;j<9;j++){
   const a=j*TAU/9,u=x+Math.sin(a)*2.3,v=z+Math.cos(a)*2.3
   n.post(u,y+21,v,.118,4.5,ink,5)
   if(j%3===0)n.box(u,y+3.12,v,.926,2.68,.3,ink)
  }
 }
 function harbour(x,z,side,accent,angle=0){
  beacon(x,z,accent)
  const X=x+Math.cos(angle)*side*10,Z=z-Math.sin(angle)*side*10,Y=landHeight(X,Z)
  const {geo:m,mid:n}=tile(X,Z)
  const p=(u,h,v)=>[X+u*Math.cos(angle)+v*Math.sin(angle),Y+h,Z-u*Math.sin(angle)+v*Math.cos(angle)]
  for(let i=-1;i<=1;i+=2){
   m.rod(p(i*5,-6,0),p(i*5,8.4,0),.27,ink)
   const [u,,v]=p(i*5,0,0)
   obstacle(u,v,.32)
   m.rod(p(i*5,8.4,0),p(i*5,9,0),.364,gold,5)
  }
  for(let b of [-1,1])label(n,'FERRY',X,Y+6.25,Z,angle+(b>0?0:Math.PI),.43,accent,cream)
 }
 if(i===1){
  harbour(7,1043,1,red)
  depot(-286,1238,-1,'af6745','672e35','LODGE',true)
  const [x,z]=[18,1531],{m,n,y}=site(x,z,4,4,2.74)
  m.post(x,y-4,z,6.3,5,'6c5662',12,5.6)
  for(let b of [-1,1])m.post(x+3.61*b,y,z,.24,7.1,'803b34',6)
  label(n,'NERO',x,y+5.77,z,Math.PI,.447,ink,gold)
  for(let i=0;i<12;i++){
   const a=i*.71,u=x+Math.sin(a)*20,v=z+Math.cos(a)*21
   if(room(u,v,1.56))n.post(u,landHeight(u,v)-1,v,1.58,4+i*.454,'5a3842',6,.8)
  }
 }else if(i===2){
  harbour(1063,133,-1,'4c4192')
  depot(1390,-10,1,'374468','f34c82','NIGHT',true)
  // Cargo gantries, stacked boxes, LED boards and platform canopy.
  for(const [x,z,s] of [[1543,-224,-1],[1577,-190,1]]){
   const {m,n,f,y}=site(x,z,8.5,5.84,26)
   for(const b of [-1,1]){
    m.box(x+b*7.42,y+9.5,z,1.23,25.5,1.9,'fe8233')
    m.rod([x+7.42*b,y+5,z],[x+2*b,y+20,z],.613,gold)
   }
   m.box(x,y+21,z,19,2,3,'fd7d36')
   m.box(x,y+23,z,11,1.99,2.53,cream)
   m.box(x+5,y+23.68,z,3.13,3.09,3.44,glass)
   for(let j=0;j<6;j++){
    const u=x-4.31+(j%3)*4.27,v=y+1.88+Math.floor(j/3)*3.73
    m.box(u,v,z,4.04,3.65,11.48,['eb5743','0586a8','ffae38','fc9664','625cb6','4eb79d'][j])
    for(let k=0;k<3;k++)n.box(u-1.34+k*1.34,v,z, .12,3.66,11.65,'252946')
   }
   label(n,'PORT',x,y+20.8,z-1.65*s,s>0?0:Math.PI,.357,ink,cream)
  }
  {
   const x=1697,z=25,{m,n,y}=site(x,z,5.6,8.2,17)
   m.box(x,11.21,z,10,16.4,15,'222742')
   m.box(x,16.5,z,11,4.86,16,'575388')
   m.box(x,19,z,11.83,.751,16.77,'fd539b',5)
   m.box(x+4.36,26,z,17.95,1.18,28.5,'e9e1ca')
   m.box(x+5.23,25.61,z,18.73,.284,29.04,aqua,5)
   for(let j=0;j<4;j++)n.box(1699,22,z-10.77+j*7.16,.47,7.6,.86,ink)
   label(n,'RAIL',1707,24.9,z,-Math.PI/2,.44,ink,cream)
   for(let j=0;j<9;j++)n.box(x,y+j*1.14,z,11,.534,15.56,j%2?'e96f9d':'818fc7',14)
  }
 }else if(i===3){
  harbour(-1049,65,1,teal)
  depot(-1743,184,-1,'b2774f',teal,'RAIN',true)
  {
   const x=-1440,z=-170,{m,n,y}=site(x,z,4,5.23,16)
   m.post(x,y-6,z,6.32,8.2,'c0aa73',8,4.84)
   m.post(x,y+2.2,z,4.67,2.6,'f2d68e',8,3.23)
   m.post(x,y+4.8,z,.71,15,'624443',7,.49)
   for(let j=0;j<8;j++){
    const a=j*TAU/8,P=(r,h,t=0)=>[x+r*Math.sin(a+t),y+h,z+r*Math.cos(a+t)]
    m.quad(P(0,12),P(6,13.3,.37),P(9,18),P(5.88,13.9,-.4),j%2?'ff6696':'cc4188')
    m.quad(P(0,8),P(4,8.3,.25),P(8,11),P(4,8.14,-.33),teal)
    n.post(...P(2,14),.18,4.31,gold,6,.47,5)
   }
  }
 }else{
  harbour(44,-1043,1,'df6629')
  depot(-359,-1391,-1,'d1ac79','247878','MIRAGE')
  {
   const x=177,z=-1412,y=landHeight(x,z),{geo:m,mid:n}=tile(x,z)
   for(let b of [-1,1]){
    const X=x+11.32*b,Z=z+12*b
    m.box(X,y+4,Z,.74,16,.74,ink)
    obstacle(X,Z,.73)
    label(n,'95',X-.42*b,y+10,Z,b*Math.PI/2,.443,ink,cream)
    for(let k=0;k<3;k++){
     n.box(X,y+3.62+k*1.79,Z,1.832,1.49,2.02,ink)
     n.post(X,y+3.01+k*1.79,Z,.943,1.36,[mint,gold,red][k],8,.944,5)
    }
   }
  }
  {
   const x=-282,z=-1646,y=landHeight(x,z),{geo:m}=tile(x,z)
   for(let j=0;j<12;j++){
    const u=x+2.93*j,v=z+Math.cos(j*.4)*2.01
    if(!room(u,v,4.1))continue
    const h=landHeight(u,v),r=2.23+Math.sin(j*.26)*5.37
    m.rod([u,h-1,v],[u-1.55,h+r*.57,v-.82],.68,'ffecba')
    m.rod([u-1.55,h+r*.57,v-.82],[u,h+r,v-3.28],.52,'fff1cc')
    obstacle(u,v,.74)
   }
  }
  {
   const x=259,z=-1204,{m,n,y}=site(x,z,2,2,9)
   for(let j=0;j<5;j++){
    const h=y+31+j*8.94,u=x+j*9,v=z-j*5,c=[red,aqua,cream,teal,gold][j]
    m.quad([u-4.6,h,v],[u,h+4.1,v],[u+4.6,h,v],[u,h-6.12,v+2.3],c)
    m.rod([u,h-6.12,v+2.3],[u-2.1,h-13,v+4],.172,c)
    n.rod([x,y,v+5*j],[u,h,v],.049,cream)
   }
  }
 }
}
