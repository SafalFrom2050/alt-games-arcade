import {clamp,TAU,mix,smooth,random} from './trails.js'
import {Mesh,sub,cross,unit,rgb,blend,tint} from './mesh.js'

// Horizon mist, upper sky, sun or moon, far and near rock, ridge, snow,
// cloud shadow, shade on the ground, position of the key light in the sky.
const paint=[
  ['#ffe8bf','#098bca','#ffdf95','#637ea0','#237484','#145665','#fffbe6','#ffc998','#7ca1c8',[-.41,.194,1]],
  ['#ffb899','#7056ad','#ffbd57','#814772','#69415d','#443153','#ffdab8','#d4646e','#a185b9',[-.29,.142,1]],
  ['#ffe1bc','#2685be','#ffe7b6','#6c80a6','#4e7786','#295165','#fff4d7','#ffd793','#789cd8',[-.45,.181,1]],
  ['#e2f6ff','#3c6ee3','#fff9e1','#8195c4','#4962a5','#334b80','#fafdff','#a5befe','#82acce',[-.27,.23,1]],
  ['#ffd38e','#ab4b71','#ffb657','#bd5857','#aa4746','#7e4049','#ffae63','#ff8859','#97566d',[-.32,.154,1]],
  ['#82accb','#121943','#bccfff','#48649b','#344370','#1b2653','#c7defa','#454c88','#6872b7',[-.39,.211,1]],
  ['#edffd7','#159fcd','#ffe8b2','#599b9b','#32968b','#15745e','#71cf94','#e2ffeb','#6398a3',[-.37,.241,1]],
  ['#ff995c','#38234e','#ff713c','#6a3d55','#47314e','#321e3f','#f66941','#c44059','#766ba2',[-.21,.157,1]]
]
export const skies=paint.map(a=>a.map(rgb))
function crown(seed){
  const r=random(seed)
  const layers=[10,21,47,91,158].map(n=>Array.from({length:n},r))
  return function ridge(t,j){
    let h=0
    for(let i=j;i<layers.length;i++){
      const l=layers[i],u=t*l.length,k=Math.floor(u)
      const a=l[k%l.length],b=l[(k+1)%l.length]
      h+=(mix(a,b,u-k)-.5)*(.57**(i-j))
    }
    return h
  }
}
const silhouettes=[
  [[.82,.284,.113],[.945,.129,.086],[.051,.237,.066],[.088,.154,.033],[.153,.246,.09]],
  [[.81,.248,.07],[.867,.136,.072],[.013,.124,.062],[.135,.296,.094]],
  [[.795,.179,.076],[.939,.169,.084],[.977,.111,.036],[.1,.235,.084]],
  [[.84,.323,.099],[.949,.205,.064],[.041,.276,.086],[.138,.36,.087]],
  [[.845,.19,.047],[.934,.078,.021],[.022,.188,.032],[.112,.269,.061]],
  [[.84,.197,.059],[.952,.051,.029],[.036,.219,.082],[.173,.211,.065]],
  [[.8,.174,.033],[.923,.223,.052],[.95,.175,.019],[.04,.113,.04],[.134,.275,.041]],
  [[.829,.149,.068],[.927,.196,.121],[.046,.341,.136],[.157,.137,.065]]
]
function crest(id,t,ridge){
  const noise=ridge(t,0)
  let h=.018+noise*.116
  for(const [a,y,w] of silhouettes[id]){
    const d=Math.abs(a-t),q=Math.min(d,1-d)/w
    const profile=id===4?1-smooth(.44,1,q):id===5?clamp(1-q)**1.7:clamp(1-q)
    h=Math.max(h,y*profile)
  }
  if(id===7)h=Math.min(.246,h)
  return h+ridge(t,1)*(id===4?.022:id===5||id===7?.011:.063)
}
export function panorama(id){
  // Four nested slopes. Sample the ridgeline once per heading and build
  // descending spurs from the same angles, keeping broad, irregular faces.
  const b=new Mesh(20000),r=random(5281+id*13)
  const [mist,,sun,stone,slate,pine,cap]=skies[id]
  const night=id===5,mesa=id===4,frost=id===3
  const fog=blend(mist,night?'#4275aa':mesa?'#ffa951':id===1?'#f9afd1':'#8ccbed',.54)
  for(let j=0;j<4;j++){
    const n=mesa?368:268,dist=[651,448,306,211][j],depth=[8,6,5,3][j]
    const ridge=crown(912+j*35+id*144),rows=[]
    for(let i=0;i<n;i++){
      const t=i/n,u=t*TAU
      const valley=Math.max(0,Math.cos(u*3+.47))**4
      const h=j===0?crest(id,t,ridge)+.031*Math.sin(u*26)-.038*valley:
        [.0,.006,-.084,-.165][j]+ridge(t,0)*(.135-j*.019)+.062*Math.sin(u*(5+j)+j*3)-.071*valley
      const tip=dist*h
      const col=[]
      const relief=ridge(t,2)
      for(let k=0;k<=depth;k++){
        const v=k/depth
        const d=dist*(1-v*.28+relief*.064+.018*r())
        const a=u+(r()-.5)*.013*(mesa?.22:1)+Math.sin(u*16+j)*v*.032
        const y=mix(tip,-dist*.53,Math.pow(v,1.38))+(k&&k<depth?(r()-.53)*.037*dist:0)
        col.push([d*Math.sin(a),y,d*Math.cos(a)])
      }
      rows.push(col)
    }
    for(let i=0;i<n;i++){
      const a=rows[i],c=rows[(i+1)%n]
      for(let k=0;k<depth;k++)for(const [p,q,v] of [[a[k],c[k],a[k+1]],[a[k+1],c[k],c[k+1]]]){
        const normal=unit(cross(sub(q,p),sub(v,p)))
        const lit=clamp(-normal[0]*.49+normal[1]*.36+.31)
        const elevation=(p[1]+q[1]+v[1])/(3*dist)
        const snow=!mesa&&id<6&&j<2&&elevation>(night?.145:frost?.04:id===1?.122:.096)+r()*.046-.026*normal[1]
        const base=j===0?stone:j===1?slate:pine
        const shine=mesa?blend(sun,'#ff864b',j*.33):night?'#6998cb':id===1?'#ff945d':'#99c1c8'
        let col=snow?blend(blend(slate,cap,.42),cap,lit):
          blend(tint(base,.76+.09*r()),shine,lit*(j>1?.22:mesa?.74:.46))
        if(id===7)col=blend(tint(base,.78+r()*.22),elevation>.176?'#ff4726':'#ec6653',lit*(elevation>.18?.79:.26))
        if(id===6)col=blend(tint(base,.88+r()*.17),'#91cf77',lit*.51)
        const depthFog=[.4,.28,.149,.03][j]
        const baseFog=blend(fog,mist,night?.08:.34)
        for(const pt of [p,q,v]){
          const alpha=depthFog+.62*smooth(.1-j*.074,-.21-j*.075,pt[1]/dist)
          b.vert(pt,blend(col,baseFog,clamp(alpha,0,.89)),8)
        }
      }
      if(j===3&&!mesa&&id!==7){
        // A comb of distant treetops, broken by small clearings.
        for(let l=0;l<4;l++){
          const u=l*.25,x=mix(a[0][0],c[0][0],u),y=mix(a[0][1],c[0][1],u),z=mix(a[0][2],c[0][2],u)
          if(r()<.16)continue
          const h=1+r()*3,hx=.0039*z,hz=-.0039*x
          b.face([x-hx,y-.95,z-hz],[x+hx,y-.95,z+hz],[x,y+h,z],null,blend(pine,fog,.33+r()*.14),8,false)
        }
      }
    }
  }
  return b
}

// World-space materials share one repeatable, mipmapped noise tile. The
// four channels hold grit, grain, low clouds and ridged mineral detail.
export const common=`
uniform vec3 origin;
uniform vec3 rightV;
uniform vec3 upV;
uniform vec3 dir;
uniform vec2 scale;
uniform vec2 shift;
uniform vec3 focus;
uniform vec3 rider;
uniform vec3 rivalA;
uniform vec3 rivalB;
uniform vec2 tangent;
uniform vec3 haze;
uniform vec3 skyHigh;
uniform vec3 sunTint;
uniform vec3 sunRay;
uniform vec3 clouds;
uniform vec3 cool;
uniform float climate;
uniform float clock;
uniform float reach;
uniform float shadowed;
uniform sampler2D grain;
uniform sampler2D depth;
vec3 project(vec3 p){
  p-=focus;
  return vec3((p.x+.64*p.y)/31.,(p.z-.46*p.y)/36.,-p.y/66.)+.5;
}
`
export const vScene=`
attribute vec3 point;
attribute vec3 color;
attribute vec2 surface;
varying vec3 col;
varying vec3 pos;
varying vec2 mat;
varying float dist;
uniform float shadePass;
void main(){
 pos=point;
 if(abs(surface.x-5.)<.1){
   // A coherent gust moves neighbouring leaf clusters together.
   float gust=sin(clock*1.61+point.y*.72+point.z*.35)+.5*sin(clock*3.1+point.x);
   pos.xz+=vec2(.021,.009)*gust;
 }
 if(abs(surface.x-23.)<.1){
   float wave=sin(5.71*clock+point.x*4.14+point.y*2.42+point.z*.5);
   float slack=(surface.x-23.)*12.;
   pos.z+=.147*wave*slack;
   pos.x+=.042*wave*slack;
 }
 col=color;
 mat=surface;
 vec3 ray=pos-origin;
 if(abs(surface.x-8.)<.1)ray=point;
 float z=dot(ray,dir);
 dist=z;
 gl_Position=vec4(vec2(dot(ray,rightV),dot(ray,upV))*scale+shift*z,1.00016*z-.19,z);
 // Contact marks and paint receive light at the ground. Their small
 // offset is a depth-bias and should never generate a second silhouette.
 if(shadePass>0.5)gl_Position=surface.x<-.5?vec4(2.,2.,2.,1.):vec4(project(pos)*2.-1.,1.);
}
`
export const fDepth=`
void main(){
 float k=gl_FragCoord.z*255.;
 gl_FragColor=vec4(floor(k)/255.,fract(k),0.,1.);
}
`
export const vSky=`attribute vec2 point;varying vec2 p;void main(){p=point;gl_Position=vec4(p,1.,1.);}`
export const fSky=`
varying vec2 p;
void main(){
 vec3 v=normalize(dir+rightV*(p.x-shift.x)/scale.x+upV*(p.y-shift.y)/scale.y);
 float y=max(v.y,0.);
 float d=length(v-sunRay);
 bool night=abs(climate-5.)<.5;
 vec3 c=mix(haze,skyHigh,pow(smoothstep(-.08,.51,y),.64));
 vec2 uv=v.xz/(y+.071)*.074+vec2(clock*.0023,clock*.0013);
 vec4 grainA=texture2D(grain,uv);
 vec4 grainB=texture2D(grain,uv*2.7+.071);
 float n=grainA.b+.26*grainB.b+.128*grainA.g;
 float veil=smoothstep(.752,.83,n)*.89*smoothstep(.021,.128,y);
 vec3 puff=mix(clouds,night?vec3(.47,.61,.79):mix(vec3(1.),sunTint,.31),smoothstep(.74,1.06,n));
 if(night){
    vec2 st=v.xy*vec2(.55,.37)+v.z*.5;
    float star=texture2D(grain,st,-3.).r;
    c+=.35*step(.941,star)*smoothstep(.08,.39,y);
    veil*=.43;
 }
 c=mix(c,puff,veil);
 float corona=.05/(d+.051);
 float disk=1.-smoothstep(.045,.048,d);
 c+=sunTint*(corona*(1.-.48*veil)+disk*.88);
 if(night)c=mix(c,vec3(.95,.99,1.),disk*.88);
 if(climate>6.5&&v.z>0.){
    vec2 q=vec2(atan(v.x,v.z)-.289,v.y/max(.01,length(v.xz))-.24);
    float rise=max(0.,q.y);
    float smoke=texture2D(grain,q*.94-vec2(clock*.003,clock*.026)).b;
    float w=.126+rise*.34;
    float column=abs(q.x-rise*.35+.121*(smoke-.5));
    float opacity=(1.-smoothstep(w*.21,w+smoke*.054,column))*smoothstep(-.035,.07,q.y);
    vec3 plume=mix(vec3(.17,.096,.25),vec3(.68,.21,.29),smoke);
    c=mix(c,plume,opacity*.81*(1.-smoothstep(.19,.69,rise)));
    c+=vec3(1.,.32,.057)*.118/(.039+length(q*vec2(1.,1.55)));
 }
 gl_FragColor=vec4(c,1.);
}
`

export const fScene=`
varying vec3 col;
varying vec3 pos;
varying vec2 mat;
varying float dist;
uniform float ghost;
float occlusion(vec2 uv,float z){
  vec2 d=texture2D(depth,uv).rg;
  return step(d.r+d.g/255.+.00047,z);
}
float shadow(vec3 uv){
  vec2 p=uv.xy*1024.-.5,q=fract(p),a=floor(p)+.5;
  float s0=mix(occlusion(a/1024.,uv.z),occlusion((a+vec2(1,0))/1024.,uv.z),q.x);
  float s1=mix(occlusion((a+vec2(0,1))/1024.,uv.z),occlusion((a+1.)/1024.,uv.z),q.x);
  return mix(s0,s1,q.y);
}
float groove(float x,float width){return 1.-smoothstep(width*.28,width,abs(x));}
float patch(vec2 delta,vec2 radius){
  vec2 local=vec2(dot(delta,vec2(tangent.y,-tangent.x)),dot(delta,tangent))/radius;
  return 1.-smoothstep(.04,1.,dot(local,local));
}
float contactShadow(vec3 bike,float low){
  vec3 q=pos-bike;
  if(abs(q.z)>3.8||abs(q.x)>3.8||abs(q.y)>3.)return 0.;
  float gap=max(0.,-q.y);
  float base=patch(q.xz,vec2(.39,1.16))*.22*(1.-smoothstep(.13,1.04,gap));
  if(low>.5){
    vec2 delta=q.xz-vec2(.57,-.411)*(.82+gap);
    float body=patch(delta,vec2(.61,.94)+gap*.26);
    float wheels=patch(q.xz-vec2(.16,-.127),vec2(.22,1.15));
    base+=(body*.48+wheels*.21)*(1.-smoothstep(.12,2.04,gap));
  }
  return min(base,.74);
}
void main(){
 float k=mat.x;
 if(abs(k-8.)<.1){gl_FragColor=vec4(col,1.);return;}
 if(ghost>.5&&mod(gl_FragCoord.x+gl_FragCoord.y,3.)<1.25)discard;
 vec3 ray=normalize(pos-origin);
 bool night=abs(climate-5.)<.5;
 bool desert=abs(climate-4.)<.5;
 bool frost=climate>2.5&&climate<3.5;
 float skyLight=max(dot(ray,sunRay),0.);
 float shine=pow(max(dot(ray,sunRay*vec3(1.,-1.,1.)),0.),18.);
 vec3 c=col;
 float glint=0.;
 float detail=1.-smoothstep(10.,38.,dist);
 if(k>.5){
   vec2 uv=pos.xz+pos.y*vec2(.351,.526);
   vec4 n=texture2D(grain,uv*.138);
   float fine=(n.r-.5)*.158+(n.g-.5)*.34;
   float value=fine+(n.b-.5)*.189;
   float s=abs(mat.y);
   if(k<1.5||(k>8.5&&k<14.5)){
     vec2 v=vec2(mat.y,pos.z);
     vec4 r=texture2D(grain,v*vec2(.32,.014));
     vec4 t=texture2D(grain,v*vec2(.079,.061));
     float outer=groove(s-1.42+.29*(t.b-.5)+.05*(n.b-.5),.45);
     float inner=groove(s-.28+.19*(t.b-.5),.175);
     float worn=min(1.,outer+.57*inner);
     float chips=smoothstep(.718,.976,n.a)*detail;
     float trench=(r.g-.57)*.34+(r.b-.5)*.16;
     value+=.14*(t.b-.5)+trench*(.4+.67*worn)-worn*.139;
     if(k<1.5){
       c=mix(c,vec3(.45,.22,.135),.285*groove(s-1.36+.13*(r.b-.5),.068));
       value+=chips*.106;
     }else if(k<9.5){
       value+=.177*(n.a-.468)+.129*chips;
       c=mix(c,vec3(.58,.49,.43),.4*worn);
     }else if(k<10.5){
       value=.32*value-.058*worn+trench*.29;
       c+=vec3(.03,.044,.082)*chips;
       glint=.27*step(.88,n.r)*shine;
     }else if(k<11.5){
       float crack=groove(t.b-.529+.024*(n.g-.5),.011);
       value=.27*value+.13*(t.b-.5)+.314*crack*detail;
       c=mix(c,vec3(.39,.91,1.),n.a*.26);
       glint=shine*(.43+.21*n.g);
     }else if(k<12.5){
       value=.71*value+.093*sin(27.*pos.z+t.b*18.)*(1.-worn)*detail;
     }else{
       float wet=smoothstep(.56,.625,t.b*.73+.27*n.b-.08*worn);
       value+=.28*(n.a-.5)+wet*.14;
       glint=(.13+.62*wet)*(.38*shine+.16*n.b+.136*r.g);
       c=mix(c,vec3(.16,.32,.49),wet*.56);
       // Lantern reflections stretch along low, rain-filled ruts.
       float light=1.-smoothstep(.4,6.,abs(mod(pos.z+5.7,12.)-6.));
       float edge=smoothstep(.44,3.76,s+.84*(n.b-.5));
       c+=vec3(.93,.362,.104)*light*edge*(.164+.67*wet+.3*r.g);
     }
   }else if(k<2.5){
     float u=pos.z*2.53;
     vec4 wood=texture2D(grain,vec2(mat.y*.026,u*.187));
     value+=((wood.g-.5)*.42+.105*sin(floor(u)*11.51)-.38*groove(fract(u)-.025,.061))*detail;
     vec2 rivet=fract(vec2(s*.5+.377,u+.28))-.5;
     value-=.54*groove(length(rivet*vec2(5.,1.)),.066)*detail;
     if(night)glint=shine*(.14+.29*n.b);
   }else if(k<3.5||(k>5.5&&k<6.5)){
     float tile=step(5.5,k);
     vec2 p=vec2(mat.y+pos.x*.19,pos.z+pos.y*.31)*mix(vec2(1.87,3.),vec2(3.12,2.45),tile);
     p.x+=.5*mod(floor(p.y),2.)*(1.-tile);
     vec2 q=abs(fract(p)-.5);
     value+=(.146*sin(dot(floor(p),vec2(12.2,4.6)))+.22*tile*(.5-q.x*1.6)-.32*smoothstep(.399,.5,max(q.x,q.y)))*detail;
     if(night)glint=.31*shine;
   }else if(k<4.5){
     value+=.18*(n.a-.5)+.27*(texture2D(grain,uv*.045).b-.5);
   }else if(k<5.5){
     value=(n.a-.38)*.189+(n.g-.5)*.28;
   }else if(k<7.5){
     vec2 flow=pos.xz*vec2(.013,.173)+vec2(clock*.004,clock*.027);
     float wave=texture2D(grain,flow).b;
     c=night?mix(vec3(.062,.121,.28),vec3(.112,.44,.58),wave):mix(vec3(.012,.44,.61),vec3(.12,.79,.91),wave);
     if(climate>5.5&&climate<6.5){
       vec2 q=pos.xz*vec2(.044,.09)+vec2(clock*.066,-clock*.012);
       float foam=texture2D(grain,q).b;
       float eddy=texture2D(grain,q*vec2(1.57,1.5)+vec2(0.,clock*.057)+foam*.13).b;
       c=mix(vec3(.011,.41,.493),vec3(.51,.933,.837),.45*wave+.55*foam);
       c+=vec3(.67,.81,.74)*smoothstep(.731,.85,.61*foam+.64*eddy);
       c+=.29*groove((eddy-.44)*1.3+.39*(foam-.5),.042)*detail;
     }
     c+=vec3(.64,.55,.45)*smoothstep(.74,.79,wave);
     glint=.48*shine*wave;
     value=0.;
   }else if(k<15.5){
     value=.29*(n.g-.5)+.34*(n.b-.5);
   }else if(k<16.5){
     float band=pos.y*.75+.33*n.b+.081*pos.x;
     value+=.12*sin(band*2.7)+.056*sin(floor(band*7.)*1.27);
   }else if(k<17.5){
     glint=.41;value=0.;
   }else if(k<18.5){
     glint=.24;value=.08*(n.g-.5);
   }else if(k<19.5){
     float fracture=groove(n.b-.5,.018);
     value=fracture*.13+.1*(n.a-.5);
     glint=.2*shine+.096;
   }else if(k<20.5){
     value+=.19*(texture2D(grain,vec2(pos.x*.31+pos.z*.27,pos.y*.032)).b-.4);
   }else if(k<21.5){
     vec2 q=pos.xy*vec2(.17,.021)+vec2(.0003*clock,.16*clock);
     float water=texture2D(grain,q).b*.76+texture2D(grain,q*2.3).b*.34;
     c=mix(vec3(.083,.677,.754),vec3(.941,1.,1.),smoothstep(.34,.84,water));
     glint=.061;
     value=0.;
   }else if(k<22.5){
     vec2 q=vec2(pos.x,pos.z+.65*pos.y)*vec2(.043,.023)+vec2(clock*.003,clock*.034);
     float fire=.71*texture2D(grain,q).b+.44*texture2D(grain,q*1.73+clock*.007).b;
     c=mix(vec3(.26,.07,.18),vec3(1.,.14,.021),smoothstep(.29,.52,fire));
     c=mix(c,vec3(1.,.89,.36),smoothstep(.51,.86,fire));
     value=.044;
   }else if(k<23.5){
     if(mat.y>2.&&mat.y<3.43&&mod(mat.y-2.,.52)<.26)c=vec3(.055,.136,.208);
     value=.054*sin(5.71*clock+pos.x*4.14+pos.y*2.42+pos.z*.5);
   }else{
     float view=abs(ray.x)+abs(ray.z);
     c=mix(c,skyHigh,.17*view);
     value=fine*.3;
   }
   c*=1.+value;
 }
 vec3 uvz=project(pos);
 if(k>.5&&k<15.5&&dist<36.){
   float weight=contactShadow(rider,1.-shadowed);
   if(shadowed<.5)weight=max(weight,max(contactShadow(rivalA,1.),contactShadow(rivalB,1.)));
   c*=mix(vec3(1.),vec3(.21,.31,.46),weight);
   glint*=1.-weight;
 }
 if(shadowed>.5&&k<16.5){
   float edge=max(abs(uvz.x-.5),abs(uvz.y-.5));
   if(edge<.498){
     float s=shadow(uvz)*(1.-smoothstep(.402,.498,edge));
     c*=mix(vec3(1.),cool,s);
     glint*=1.-s*.85;
   }
 }
 // Ribbons, helmets and painted frames hold their contrast in rain.
 if(night){
   if(k>.5&&abs(k-17.)>.51)c=c*vec3(.72,.79,.91)+vec3(.018,.022,.052);
   else c*=vec3(.95,.95,1.09);
 }else if(climate>6.5&&k<16.5)c*=vec3(1.078,.899,.896);
 else if(desert||climate==1.)c*=vec3(1.025,.956,.92);
 else if(frost)c*=vec3(.97,.992,1.032);
 c+=glint*sunTint;
 if(ghost>.5)c=vec3(.17,.988,1.);
 float fog=smoothstep(8.,reach*1.13,dist)*.84+.156*smoothstep(1.,reach*.76,dist);
 vec3 mist=mix(haze,skyHigh,night?.49:.235);
 float glow=pow(skyLight,11.)*(.066+.116*fog);
 gl_FragColor=vec4(mix(c,mist,min(1.,fog))+sunTint*glow,1.);
}
`
