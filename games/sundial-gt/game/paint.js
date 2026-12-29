import {TAU,paths,firstTrail,firstOuter,height,clamp,mix,rng,DIST} from './island.js'
import {poseAt,trailRoads} from './roads.js'
export function canvas(w,h=w){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function ellipse(c,x,y,w,h,col,a=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
}
function line(c,x,y,a,b,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
export function relief(shadows,pixels=3072){
 const img=canvas(pixels),c=img.getContext('2d'),R=rng(4301),size=img.width/(2*DIST)
 c.scale(size,size);c.translate(DIST,DIST)
 // Dry farmers' fields, terraces and scrub follow altitude.
 c.fillStyle='#b6ac60';c.fillRect(-DIST,-DIST,DIST*2,DIST*2)
 for(let i=0;i<7300;i++){
  let x=R()*1100-550,z=R()*1100-550,r=R()*22+7,y=height(x,z)
  const hues=y<4?['ebbd7e','eed093','dd945f']:y>66?['ad7255','bb7958','cf9666']:x<-200&&z<0?['ba774f','d18a56','de9954']:z<80&&Math.abs(x)<250?['799446','b9aa4c','86a14f','66864e']:['b6a94b','dbb851','9caa50','e9b950']
  ellipse(c,x,z,r,r*.6,'#'+hues[Math.floor(R()*hues.length)]+'a1',R()*3)
 }
 // Very fine scrub falls below a texel on compact maps. Preserve the random
 // sequence for the fields and keep the high-resolution atlas unchanged.
 const compact=pixels<3072
 for(let i=0;i<53000;i++){
  let x=R()*1000-500,z=R()*1000-500,r=R()*3+.4
  if(compact&&i%4!==0&&i%4!==3)continue
  ellipse(c,x,z,r,.27*r,i%2?'#6e49232b':'#fff5c22a',.42)
 }
 for(let i=0;i<11;i++){
  let x=-235+R()*450,z=-285+R()*551
  for(let j=0;j<18;j++)line(c,x+j*3,z,x+j*3-15,z+62,1.5,'#44562552')
 }
 // Iron-rich washes below the eroded shelves, a cool scree floor through
 // the tunnel and patches of wildflowers in the balloon field.
 const biome=rng(2724)
 for(const {p,trail,fork} of paths.slice(firstTrail,firstOuter)){
   for(const [x,z] of p){
    if(!trail&&!fork)continue
    for(let j=0;j<5;j++){
     const X=x+(biome()-.5)*33,Z=z+(biome()-.5)*33
     const hue=trail?fork?['#654262ac','#49426771','#58638593']:['#d48444ac','#c46537a6','#e8a556a1']:['#808c3aa4','#6a853bab','#cebe4699']
     ellipse(c,X,Z,3+biome()*9,.83+biome()*5.2,hue[biome()*3|0],biome()*2)
    }
   }
 }
 function strip(p,w,col,pattern=[],offset=0){
  c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.setLineDash(pattern);c.beginPath()
  for(let i=0;i<p.length;i++){
   let [x,z]=p[i],[a,b]=p[Math.min(p.length-1,i+1)],[d,e]=p[Math.max(0,i-1)],l=Math.hypot(a-d,b-e)||1
   c.lineTo(x+offset*(b-e)/l,z-offset*(a-d)/l)
  }
  c.stroke();c.setLineDash([])
 }
 const lanes=paths.slice(0,firstTrail).concat(paths.filter(p=>p.region===0&&!p.span)).flatMap(({p,w,kind},i)=>{
  if(i)return [{p,w,kind}]
  let a=p.findIndex(v=>v[1]>-57),b=p.findIndex(v=>v[1]>34)
  return [{p:p.slice(0,a+1),w,kind:0},{p:p.slice(a,b+1),w,kind:1},{p:p.slice(b),w,kind:0}]
 })
 for(let {p,w} of lanes){strip(p,w*2+3.6,'#936944b0');strip(p,w*2+2.7,'#d4935f')}
 for(let {p,w,kind} of lanes){
   if(!kind)continue
   strip(p,w*2,'#ba7852')
   for(let v of [-.73,-.48,-.26,.2,.49,.7])strip(p,.63,'#ffc77b87',[],w*v)
 }
 // Clay, loose shale, worn wheel lines and an overgrown centre on spurs.
 // Paint them onto the existing island texture, before the asphalt crossings.
 const dirt=rng(89425)
 for(const {p,w,trail,fork} of paths.slice(firstTrail,firstOuter)){
   const red=trail===1
   strip(p,w*2+2.6,'#74472a72')
   strip(p,w*2+1.5,red?'#984733':'#aa6338')
   strip(p,w*2,red?'#c16840':'#d78747')
   strip(p,w*1.56,red?'#d87e49':'#e9a758')
   for(const side of [-1,1]){
    const r=side*(fork?.94:1.08)
    strip(p,1.06,'#92403297',[],r)
    strip(p,.65,'#ffde92c2',[],r-side*.28)
    strip(p,.49,'#70292673',[4,2.4,7,1],side*w*.73)
    strip(p,.32,'#ffe0a685',[8,1,3,2],side*w*.79)
   }
   if(fork)strip(p,.95,'#848941bd',[4,1,6,3])
   for(let i=1;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[i-1],a=Math.atan2(x-u,z-v)
    for(let j=0;j<(compact?4:9);j++){
     const b=(dirt()-.5)*3.1,d=(j%2?1:-1)*(j<3?dirt()*w:w-1+dirt()*2.56)
     const X=x+b*Math.sin(a)+d*Math.cos(a),Z=z+b*Math.cos(a)-d*Math.sin(a)
     ellipse(c,X,Z,.16+dirt()*.79,.08+dirt()*.25,j%3?'#72382966':'#ffe2a486',1.57-a)
    }
   }
 }
 for(const road of trailRoads)for(const s of road.crests){
  const [x,z,a]=poseAt(road,s)
  c.save();c.translate(x,z);c.rotate(-a)
  for(const dir of [-1,1])for(const j of [0,1,2]){
   const y=dir*(4.6+j*3.4)
   for(const side of [-1,1]){
    line(c,side*3.4,y+dir*1.5,0,y,1.56,'#913d2b')
    line(c,side*3.4,y+dir*1.5,0,y,.95,j===1?'#ffb50b':'#fff5b9')
   }
  }
  c.restore()
 }
 for(let {p,w,kind} of lanes){
  if(kind)continue
  strip(p,w*2,'#47414d');strip(p,w*2-.39,'#615c65')
  for(let v of [-1,1]){
   strip(p,w*.78,'#545463',[],w*.465*v)
   strip(p,.69,'#3e405054',[],w*.29*v);strip(p,.69,'#3e40504a',[],w*.65*v)
   strip(p,.23,'#fff6db',[],(w-.49)*v)
  }
  strip(p,.23,'#ffce72',[4.2,5.4])
 }
 // Junction aprons cut edge stripes, never draw two road meshes.
 for(let {p,w} of paths.slice(1,firstTrail))for(let [x,z] of [p[0],p.at(-1)]){
  ellipse(c,x,z,w+.84,w+.84,'#565662')
 }
 for(let i=0;i<(compact?8700:15200);i++){
   let route=paths[Math.floor(R()*firstTrail)],p=route.p,n=(R()*(p.length-1))|0,[x,z]=p[n],[a,b]=p[n+1],r=route.w+R()*2-.13,l=(i%2?1:-1)*r/(Math.hypot(a-x,b-z)||1)
   ellipse(c,x+(b-z)*l,z-(a-x)*l,R()*.47,.07+R()*.25,i%2?'#50262766':'#f9ce999a',R()*3)
 }
 // Sun-cast silhouettes are painted directly onto the continuous terrain mesh.
 for(let [x,z,w,d,h,kind] of shadows){
  c.fillStyle='#33274462';c.beginPath()
  if(kind==='rect'){
   let a=x-.65*h,b=z-.39*h
   c.moveTo(x+w,z+d);c.lineTo(x-w,z+d);c.lineTo(a-w,b+d);c.lineTo(a-w,b-d);c.lineTo(a+w,b-d);c.lineTo(x+w,z-d);c.fill()
  }else{
   line(c,x,z,x-h*.81,z-h*.38,Math.max(.21,w*.12),'#2218386d')
   ellipse(c,x-h*.69,z-h*.35,w,d,'#2b22495f',.55)
   if(h>6&&w>2)for(let j=0;j<9;j++)ellipse(c,x-h*.7+Math.sin(j*2.4)*w*.77,z-h*.35+Math.cos(j*2.4)*d*.94,w*.51,d*.33,'#33244a37',j*.7)
  }
  ellipse(c,x,z,w*.51,d*.6,'#47243656')
 }
 return img
}
export function botany(){
 const img=canvas(2048,1024),c=img.getContext('2d'),R=rng(90311)
 function bush(x,y,r,pal,aspect=1){
  c.save();c.translate(x,y);c.scale(1,aspect)
  ellipse(c,0,0,r*.91,r*.73,pal[0])
  for(let i=0;i<130;i++){
   let a=R()*TAU,k=Math.sqrt(R()),xx=Math.cos(a)*k,yy=Math.sin(a)*k*.82
   let b=clamp(.38+xx*.23-yy*.55+R()*.32)*.999
   ellipse(c,xx*r,yy*r,r*(.069+R()*.167),r*(.042+R()*.112),pal[b*pal.length|0],R()*3)
  }
  for(let i=0;i<120;i++){
    let a=R()*TAU,k=Math.sqrt(R()),xx=Math.cos(a)*k,yy=Math.sin(a)*k*.85
    ellipse(c,xx*r,yy*r,1+R()*3,1+R()*2,pal[clamp((.68+xx*.18-yy*.24+R()*.18),0,.99)*pal.length|0],a)
  }
  c.restore()
 }
 const pine=['#182e35','#193b36','#1a5140','#326c45','#589046','#8ea84d','#c3c562'],olive=['#3f3d33','#445438','#53703c','#718952','#9d9f55','#c0c960','#ebe473'],petal=['#76153d','#a72448','#c42d50','#e33461','#fb4d6c','#ff8781','#ffc3a5']
 function trunk(x,y,X,Y,r){
  line(c,x,y,X,Y,r,'#382839');line(c,x+3,y,X+4,Y,r*.58,'#6e4440');line(c,x+r*.38,y,X+r*.38,Y,r*.21,'#cd7d52')
 }
 c.lineCap='round'
 function frame(x,y){c.restore();c.save();c.setTransform(1,0,0,1,x,y);c.beginPath();c.rect(5,5,502,502);c.clip()}
 c.save();frame(0,0)
 trunk(252,514,257,105,29);for(let i=0;i<10;i++){
  let x=110+R()*292,y=105+R()*96;trunk(256,385,x,y,11)
 }
 for(let i=0;i<21;i++){let x=93+R()*326;bush(x,97+R()*133+Math.abs(x-256)*.17,55+R()*42,pine,.79)}
 frame(512,0);trunk(256,521,246,129,38)
 for(let i=0;i<13;i++)bush(250+R()*13,38+i*30,14+Math.sin(i*.223)*49,pine,1.65)
 frame(1024,0);trunk(226,520,251,185,24)
 for(let n=0;n<22;n++){
  let a=n*2.4,w=Math.cos(a)*(127+105*R()),h=Math.sin(a)*84-37
  for(let j=0;j<22;j++){
   let u=j/22,x=251+w*u,y=185+h*u-65*Math.sin(Math.PI*u)+52*u*u
   let col=(n%4===0?olive:pine)[(u*4+2*R())|0]
   line(c,x,y,x+w*.075,y+(8+29*Math.sin(u*3.14)),3+R()*5,col)
   line(c,x,y,x+w/22,y-4,4,col)
  }
 }
 frame(1536,0);trunk(254,514,257,180,36)
 for(let i=0;i<17;i++){let x=88+R()*332,y=112+R()*196;trunk(253,396,x,y,13);bush(x,y,69+R()*38,olive,.9)}
 frame(0,512)
 for(let i=0;i<29;i++)bush(85+R()*332,280+R()*153,69+R()*39,i<14?pine:petal,1.3)
 frame(512,512)
 for(let i=0;i<250;i++){
   let x=25+R()*460,y=150+R()*328
   line(c,x,525,x+R()*42-21,y,5+R()*6,i%2?'#9c972e':'#b6a842')
   if(i%3===0)ellipse(c,x,y,R()*16+4,5+R()*11,i%4?'#ffcf49':'#fff2ca')
 }
 frame(1024,512)
 for(let n=0;n<46;n++){
   let a=R()*TAU,x=256+Math.cos(a)*(130+R()*120),y=180+Math.sin(a)*153
   c.fillStyle=['#336851','#235047','#789342','#bdc861'][n%4];c.beginPath()
   c.moveTo(222,520);c.lineTo(x,y);c.lineTo(288,520);c.fill()
 }
 frame(1536,512)
 c.fillStyle='#fdf0c4';c.fillRect(14,122,484,261);c.fillStyle='#15455a';c.fillRect(24,133,464,239)
 c.font='italic 900 109px Arial';c.textAlign='center';c.fillStyle='#fff4cb';c.fillText('SOLE',256,264)
 c.font='bold 42px Arial';c.fillStyle='#ffac58';c.fillText('C O S T A    0 7',256,332);c.restore()
 return img
}
export function noise(){
 let img=canvas(256),c=img.getContext('2d'),p=c.createImageData(256,256),R=rng(882)
 for(let j=0;j<p.data.length;j+=4){
   let v=R();p.data[j]=v*255;p.data[j+1]=R()*255;p.data[j+2]=R()*255;p.data[j+3]=255
 }
 c.putImageData(p,0,0);return img
}
export function skyMap(compact=false){
 let img=compact?canvas(2048,384):canvas(4096,768),c=img.getContext('2d'),R=rng(144)
 if(compact)c.scale(.5,.5)
 const g=c.createLinearGradient(0,0,0,680)
 for(let [v,color] of [[0,'#114690'],[.34,'#117dc2'],[.63,'#4db2df'],[.79,'#a3d9e2'],[.93,'#ffddac'],[1,'#ffa06e']])g.addColorStop(v,color)
 c.fillStyle=g;c.fillRect(0,0,4096,768)
 for(let i=0;i<39;i++){
   let x=R()*4096,y=105+R()*471,w=48+R()*152,r=R()*44+16
   const peaks=Array.from({length:10},()=>[R()-.5,.43+R()*.7])
   for(let j=0;j<110;j++){
    let a=R()*2-1,xx=x+w*a,amp=1-a*a,yy=y-amp*(R()*.73+.26)*r+Math.sin(a*11)*4
    let sz=(.22+R()*.54)*amp*r
    ellipse(c,xx,yy,3+sz*1.48,2+sz*.53,j<35?'#fffde568':'#ffedd328',-.07)
    ellipse(c,xx,yy+sz*.52,3+sz*1.33,sz*.4,'#ffb3990d',-.07)
   }
   for(let j=0;j<24;j++)ellipse(c,x+(R()-.5)*w*2.2,y+R()*12,12+R()*w*.32,.21+R()*1.2,'#ffeec785',-.014)
 }
 let x=2048+129,y=523,r=248
 const a=c.createRadialGradient(x,y,0,x,y,r)
 for(let [f,color] of [[0,'#ffffdf'],[.14,'#ffffda'],[.19,'#ffed95f7'],[.42,'#ffb36e8e'],[1,'#ff7b5700']])a.addColorStop(f,color)
 c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);ellipse(c,x,y,36,36,'#fffee4')
 return img
}
