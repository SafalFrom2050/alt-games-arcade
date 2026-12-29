// Hand drawn atlas. The horizon, travel route, silhouette and beacon
// lighting are specific to the current wind and restoration state.
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const group=(x,y,s,shape,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+shape+'</g>'
const path=(d,fill='#17355a',stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const cream='#fff6bf',gold='#ffbd43',rose='#ff593a',blue='#123962',ink='#191137',aqua='#76f8dc'
const routes=[
 [[10,67],[30,78],[43,53],[29,28],[52,15],[68,36],[87,54],[74,81]],
 [[12,24],[26,46],[12,72],[36,83],[56,66],[79,78],[89,45],[70,21]],
 [[12,76],[32,60],[15,34],[38,15],[52,39],[59,76],[80,62],[87,25]],
 [[12,32],[17,72],[38,81],[54,60],[36,34],[60,15],[82,38],[88,76]],
 [[12,73],[18,37],[39,18],[44,51],[60,79],[82,73],[88,38],[69,16]],
 [[13,21],[32,37],[14,62],[32,82],[54,76],[69,51],[59,19],[86,23]],
 [[13,76],[34,81],[25,54],[14,29],[37,15],[60,22],[83,40],[77,77]],
 [[12,51],[24,77],[47,84],[72,78],[88,53],[79,22],[55,15],[49,47]]
]
const skies=['#233374','#892b78','#224a99','#751632','#333097','#15669c','#39216e','#93423c']
const accents=['#2abfa6','#f75ea2','#8dfab3','#fb6637','#98ecff','#45bbf3','#be75fc','#ffc134']
const names=['Golden quay','Bell gardens','The great fan','Fire towers','Glass harbor','Pearl reef','The orrery','The sun bell']
const roof=path('M-14 0V-22H14V0Z','#e89554')+path('M-12 -10H13V-19H-12Z',cream)+path('M-18 0H18L22 3H-22ZM-23-24Q-10-22 0-35Q10-22 23-24L17-20H-17Z',blue)+path('M-26-25Q-18-25 0-38Q18-25 26-25L23-22H-23Z','#128694')+path('M-25-25H25M-10-21V0M0-21V0M10-21V0','none',ink,2)
const rock=path('M-44 1L-32 20L-27 18L-20 33L-8 28L-2 44L12 30L19 32L28 18L35 20L45 0Z',blue)+path('M-40 2L-32 18L-26 2L-18 26L-5 7L0 40L8 18L15 27L31 9L34 18L42 1Z','#42618a')+path('M-45 0L-30-7L-13-6L-3-12L33-6L45 0L17 8L-19 6Z','#27867d')+path('M-40-1L-15 2L5 1L10 4L41 0L14 8L-24 6Z','#7cc790')
const sail=path('M-18-4Q0 0 18-6L11 3L-9 5Z',ink)+path('M-1-28V-3','none',gold,2)+path('M-2-27L-16-9L-2-8ZM1-24L12-11L1-8Z',cream)+path('M-4-22L-6-18L-2-18L-2-22ZM-11-15H-2V-12H-14Z',rose)
const ring=(r,c)=>'<circle r="'+r+'" fill="none" stroke="'+c+'" stroke-width="3"/>'
function landmark(zone,lit){
 const c=accents[zone],light=lit?cream:gold
 const pagoda=times(4,j=>group(0,-j*26,1-j*.11,roof))+path('M-1-96V-116','none',gold,3)+dot(0,-118,3,light)
 const flower=path('M0 0L-4-52L-22-74M-3-39L17-62','none',ink,5)+times(10,i=>dot(23*Math.cos(i*4.1),-60+16*Math.sin(i*1.7),13+i%4,['#ed5589','#ff9488','#ffbac9'][i%3]))
 const shape=[
   pagoda+group(-31,-1,.76,roof)+group(33,-3,.68,roof),
   group(-28,0,.64,flower)+flower+group(29,-4,.77,flower),
   path('M-13 0L-5-61L0-74L6-61L13 0Z',cream)+group(0,-60,1,times(6,j=>group(0,0,1,path('M-3 0L-9-45L7-54L2 0Z',j%2?rose:gold,ink,1),60*j+13))+dot(0,0,7,blue)),
   times(5,j=>group(-31+j*15,0,j===2?1.3:j%2?.93:.71,path('M-11 0L-6-66H7L12 0Z',blue)+path('M-10-63H11M-11-20H11','none',gold,6)+path('M-5-67L-3-93L4-80L7-67Z',rose)+dot(2,-100-j*4,3,cream))),
   times(7,j=>group(-24+j*8,0,1-Math.abs(3-j)*.11,path('M-12 0L-9-69L0-99L12-76L17 0Z',c)+path('M-8-68L0-99L-1-1L9-77L12 0L-8 0Z','#608fda')+path('M-8-68L-1-97V-58Z',cream),j*10-31)),
   group(0,-46,1,ring(32,blue)+ring(38,light)+dot(0,0,19,cream)+dot(-8,-6,5,'white'))+path('M-26 5Q-58-63-32-110Q-45-60-13 0M26 5Q58-63 32-110Q45-60 13 0',c),
   group(0,-43,1,ring(45,gold)+ring(32,c)+dot(0,0,22,blue)+dot(0,0,16,c)+times(10,j=>group(0,0,1,dot(0,-45,j%3?3:6,cream),36*j))),
   group(0,-59,1,ring(41,gold)+times(12,j=>group(0,0,1,path('M-6-44L0-64L6-44Z',light),j*30))+path('M-26 19Q-14 11-16-6C-15-35 15-35 16-6Q14 11 26 19Z',light,ink,2)+dot(0,22,7,rose))
 ][zone]
 return rock+shape
}
export function atlasArt(zone,full,selected,node,sky){
 const coords=routes[zone],c=accents[zone],restored=full===8
 const pos=coords.map(([x,y])=>[x*5,y*3.3])
 const points=pos.slice(1).map(([x,y],i)=>{
   const [a,b]=pos[i]
   return 'M'+a+' '+b+'Q'+((x+a)/2+(i%2?-16:13))+' '+((y+b)/2+(i%2?-12:19))+' '+x+' '+y
 })
 const [x,y]=pos[7]
 const horizon=landmark(zone,restored)
 const fills=['#dd7390','#fca07e','#99cce5','#ff8156','#506abc','#70eada','#bf7ac6','#ff9653']
 const cloud=path('M-92 2Q-64-16-34-10Q-12-48 18-27Q55-39 64-14Q107-17 119 4Q53-1 21 10L-87 10Z',cream)
 const art='<svg class="chart" viewBox="0 0 500 330" preserveAspectRatio="none" aria-hidden="true">'+
   '<defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="'+skies[zone]+'" stop-opacity=".49"/><stop offset=".71" stop-color="'+fills[zone]+'" stop-opacity=".25"/><stop offset="1" stop-color="#180e38" stop-opacity=".67"/></linearGradient></defs><rect width="500" height="330" fill="url(#mist)"/>'+
   '<g opacity=".48">'+dot(232,107,53,restored?cream:gold)+group(232,107,1,ring(64,cream))+times(18,i=>dot((i*71+31)%484,(i*101+15)%157,1+i%3,cream))+'</g>'+
   '<g opacity=".47">'+times(9,i=>group(i*63,164+24*Math.sin(i+zone),.6+.25*Math.cos(2*i),horizon))+'</g>'+
   '<g opacity=".42">'+group(12,113,.97,cloud)+group(450,77,.64,cloud)+group(166,186,.77,cloud)+group(464,231,1.31,cloud)+'</g>'+
   group(x,y,1.06,horizon)+group(247,156,.71,horizon)+group(99+zone*19,89,.92,sail,-9)+group(388,258,.74,sail,11)+
   times(7,i=>group(pos[i][0],pos[i][1]+11,.74,rock+(i<full?dot(0,0,12,cream):'')))+
   points.map((d,i)=>path(d,'none',ink,7)+'<path d="'+d+'" fill="none" stroke="'+(i<full?gold:cream)+'" stroke-dasharray="'+(i<full?'0':'5 8')+'" stroke-width="3.5"/>').join('')+
   (restored?'<g>'+times(16,j=>group(x,y,j%2?.92:1.17,path('M0-45L0-87','none',cream,1.8),j*22.5))+'</g>':'')+
   '<g opacity=".54">'+group(6,321,1,cloud)+group(413,327,1.4,cloud)+'</g></svg>'
 return '<div class="routes" style="background-image:url('+sky+')">'+art+coords.map(([u,v],i)=>node(zone*8+i,u,v)).join('')+
  '<div class="caption">'+(restored?'✦ ':'')+names[zone]+'</div></div>'
}
const colors=[rose,aqua,gold]
export function emblem(i,on,deck=false){
 const rim=on?cream:'#718dac'
 let icon
 if(deck){
    const shape=['M0-36Q13-27 12-4L9 27L0 22L-9 27L-12-4Q-13-26 0-36Z','M0-34Q19-9 20 14L8 10L4 30L0 24L-4 30L-8 10L-20 14Q-19-9 0-34Z','M0-38L10-8L8 21L14 32L0 24L-14 32L-8 21L-10-8Z'][i]
    icon=group(0,0,1.13,path(shape,colors[i],cream,1.5)+path('M0-30L7-7L5 15L0 18L-5 15L-7-7Z',blue)+path('M2-17L-5-1H0L-2 9L6-6H1Z',cream)+dot(-6,23,3,aqua)+dot(6,23,3,aqua),56)
 }else{
   icon=[
     path('M0-23L21-14L18 9L0 25L-18 9L-21-14Z','#e57232',gold,3)+path('M0-17L14-10L12 5L0 18Z',gold)+path('M-2-12L-9 2L-2 0L-4 11L6-4L0-2Z',cream),
     path('M-14 22Q-31-16-8-17C24-21 26 13 12 12S-8-11 14-19M-19 1Q-8-7 0 4T18 5','none',aqua,5)+dot(-13,19,5,gold)+dot(17,-18,6,cream),
     path('M-20-18L3-22L4-1L20 4L24 13H-18Z',rose,gold,2)+path('M-10-12L5-13M-10-5L5-6M-21 19H23','none',cream,4),
     group(0,0,1,path('M0 25C-17 5-15-22 2-29Q18-20 14-4L5 3L13 3Q11 14 0 25Z',aqua,cream,1)+path('M0 27V-15M0-2L-10-11M0 11L10-1','none',blue,2),34),
     ring(21,gold)+dot(0,0,16,blue)+times(8,j=>group(0,0,1,dot(0,-16,2,cream),45*j))+path('M-10 13L3-1L11-16L4 5Z',cream)+dot(0,0,4,rose),
     path('M0 24Q-29 11-10-10L-9 0Q4-7 1-26Q34 8 0 24Z',rose,gold,3)+path('M-1 20Q-12 7 7-6L12 8Z',cream)
   ][i]
 }
 return '<svg class="emblem" viewBox="-48 -37 96 74" aria-hidden="true">'+(deck?'':dot(0,0,32,ink)+ring(30,rim))+icon+'</svg>'
}
