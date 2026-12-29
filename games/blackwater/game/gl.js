import {sin,cos,clamp,isles,distance,daylight,shoals,eddies,sizeOf,swell} from './sea.js'
import {ripples} from './sky.js'
import {sailArt} from './ship.js'
import {arc} from './log.js'

const frame=`
uniform vec3 eye,right,up,forward;
uniform vec4 lens; // focal distance in clip coordinates, horizontal shift, time
uniform vec3 weather;
uniform vec4 climate,sun; // night, sunset, ice, jade coast; key light and volcanic haze
`
const vertex=`
precision highp float;
attribute vec3 position,tone,flags;
uniform vec3 offset;
uniform vec4 angles;
uniform vec3 wind;
uniform float sea;
uniform vec3 shore[4];
uniform vec4 gyre;
varying vec3 color,world,uv;
varying vec2 surf;
`+frame+`
void main(){
  float t=lens.w;
  color=tone;
  uv=flags;
  vec3 pos=position;
  float a=angles.x;
  surf=vec2(1000.,0.);
  if(sea>0.5){
    float d=pos.z;
    vec2 point=eye.xz+right.xz*(pos.x*(d+6.)/lens.x*1.35+9.*pos.x)+vec2(-right.z,right.x)*d;
    float x=point.x,z=point.y;
    float A=x*.18+z*.126-t*1.61;
    float B=x*.086-z*.31+t*2.03;
    float C=x*.51+z*.2-t*2.5;
    float D=x*.053+z*.091-t*1.03;
    float k=1.+weather.x*2.29;
    float s=sin(A),crest=(.23+.086*s)*cos(A),longWave=.21+.088*weather.x;
    float height=(.23*s+.043*(s*s-.5)+sin(B)*.124+sin(C)*.051+sin(D)*longWave)*k;
    float nx=.18*crest+.010664*cos(B)+.02601*cos(C)+.053*longWave*cos(D);
    float nz=.126*crest-.03844*cos(B)+.0102*cos(C)+.091*longWave*cos(D);
    float vortex=max(0.,1.-length(point-gyre.xy)/gyre.z);
    surf.y=vortex;
    height-=3.9*vortex*vortex*vortex;
    color=vec3(nx,nz,height/k);
    for(int i=0;i<4;i++){
      surf.x=min(surf.x,length(shore[i].xy-point)-shore[i].z);
    }
    pos=vec3(x,height,z);
  }else{
    if(flags.z>=10.){
      float reef=1.-wind.x;
      float weight=1.;
      if(flags.z>=11.){
        float drop=(floor(flags.z)-11.)/64.;
        float belly=fract(flags.z);
        float lift=reef*drop*.78;
        float v=flags.y;
        pos.y+=v*lift;
        float pulse=sin(t*3.2+pos.x*.8)+.53*cos(t*4.8+pos.y*1.6);
        float fold=sin(39.*v+.54*pulse);
        // Force on the panel eases as it is gathered to the yard. The
        // corners and hard points remain fixed at all wind angles.
        pos.z+=belly*((.31*pulse+.15*wind.y*pos.x)*(1.-.81*reef)
                +reef*(.36*fold-.274*drop)+.08*weather.x*pulse);
        pos.y+=belly*.112*pulse;
        color*=1.+belly*(.046*pulse+.18*reef*fold);
      }else if(flags.z==10.5){
        pos.y+=flags.y*reef;
      }else if(flags.z>10.){
        weight=clamp(flags.y,0.,1.);
        pos.y+=weight*fract(flags.z)*32.*reef;
        pos.z+=weight*(1.-weight)*(.42+.49*weather.x)*sin(t*2.1+pos.y*.44);
      }
      pos.z+=weight*pos.x*wind.y*.245;
      pos.x*=1.-weight*.028*wind.y*wind.y;
    }else if(flags.z==1.5||flags.z==1.75){
      float pulse=sin(3.8*t+pos.z*.6+pos.y*1.13)+.48*sin(6.2*t-pos.x*1.72);
      float pressure=flags.y*(.48+.52*wind.x);
      if(flags.z==1.5)pos.x+=pressure*(.93*wind.y+.11*pulse);
      else pos.z+=pressure*(.45*wind.z+.22*wind.y*pos.x+.12*pulse);
      color*=1.+flags.y*(.095+.074*pulse);
    }else if(flags.z>0.&&flags.z<1.5){
      float fullness=.43+.57*wind.x;
      pos.z+=flags.z*(.34*sin(t*3.2+pos.x*.8)+.16*cos(t*4.8+pos.y*1.6))*fullness;
      pos.y+=flags.y*(1.-wind.x)*2.6;
      pos.z+=flags.z*wind.y*pos.x*.13;
    }
    if(flags.z<0.){
      float wave=sin(t*(6.2+weather.x*2.6)-pos.x*1.72);
      vec2 trail=normalize(vec2(wind.y+.34,wind.z-.41*wind.x));
      pos.xz+=flags.y*(trail-vec2(.91,.36));
      pos.y+=flags.z*.29*wave;
      pos.xz+=flags.z*vec2(-trail.y,trail.x)*(.5*wave+.19*sin(t*4.));
    }
    if(flags.z==4.){
      pos.xz+=flags.y*(.11+weather.x*.19)*vec2(wind.y+.41*sin(pos.y*.7+t*3.),wind.z+.28*cos(t*2.1));
    }
    if(flags.z==2.){
      float r=length(pos.xz);
      pos.y+=max(0.,r-10.)*.31*sin(t*2.1+atan(pos.x,pos.z)*3.+r*.22);
      pos.xz*=1.+smoothstep(11.,23.,r)*.12*cos(pos.y*.28+t*1.7);
    }
    if(flags.z==3.){
      pos.x+=sin(t*2.6+pos.z*.215)*2.8;
      pos.y+=cos(t*3.4-pos.z*.3)*1.58;
    }
    if(flags.z==5.){
      pos.xz+=flags.y*(.34+.66*weather.x)*vec2(sin(t*1.72+pos.x*.085)+wind.y,cos(t*1.66-pos.z*.12)+wind.z);
    }
    if(flags.z==9.){
      pos.y+=flags.y*(.81+.89*sin(t*3.3+position.z*.83));
    }
    if(flags.z>9.1&&flags.z<10.){
      float speed=flags.z==9.75?2.94:flags.z==9.625?9.41:6.13;
      float beat=sin(t*speed-flags.y*.56);
      pos.y+=flags.y*(flags.z==9.75?.4:.54)*beat;
      pos.x*=1.-beat*beat*.085;
      color*=1.+beat*.085;
    }
    float b=angles.y,c=angles.z;
    pos*=angles.w;
    pos.xy=mat2(cos(c),sin(c),-sin(c),cos(c))*pos.xy;
    pos.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*pos.yz;
    pos.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*pos.xz;
    pos+=offset;
  }
  world=pos;
  if(sea<-.5)pos.y=-pos.y;
  vec3 v=pos-eye;
  float depth=dot(v,forward);
  gl_Position=vec4(dot(v,right)*lens.x+depth*lens.z,dot(v,up)*lens.y,depth*1.0007-.70,depth);
}
`
const fragment=`
precision highp float;
varying vec3 color,world,uv;
varying vec2 surf;
uniform sampler2D waves,cloth,mirrorMap;
uniform vec4 ship,gyre;
uniform vec2 keel;
uniform vec3 targetSize;
uniform float sea;
`+frame+`
void main(){
  vec3 v=world-eye;
  float d=length(v);
  vec3 view=v/max(.01,d);
  float storm=weather.x,night=climate.x,heat=climate.y;
  vec3 haze=mix(vec3(.978,.88,.738),vec3(.98,.51,.322),heat);
  haze=mix(haze,vec3(.093,.176,.328),night);
  haze=mix(haze,vec3(.291,.391,.508),storm*(1.-.36*night));
  vec3 rgb=color;
  float fog=0.,t=lens.w;
  if(sea>.5){
    vec2 scroll=vec2(t*.017,-t*.012);
    vec2 p=world.xz;
    vec4 u=texture2D(waves,p*vec2(.023,.041)+scroll);
    vec4 w=texture2D(waves,p.yx*vec2(.016,.009)-scroll*.69);
    vec4 glint=texture2D(waves,p*vec2(.076,.114)+scroll*1.49);
    float grain=(u.r+w.r)*.5;
    float shallow=1.-smoothstep(-8.,54.,surf.x+grain*16.);
    float l=clamp(.43+color.z*.59+color.y*2.1+(grain-.46)*.55,0.,1.);
    vec3 deep=mix(vec3(.016,.148,.32),vec3(.009,.576,.71),l);
    vec3 reef=mix(vec3(.0,.557,.667),vec3(.27,.976,.811),l);
    rgb=mix(deep,reef,shallow);
    rgb=mix(rgb,rgb*vec3(.87,1.06,.77)+vec3(.01,.05,.02),climate.w);
    rgb=mix(rgb,rgb*vec3(.83,.57,.65)+vec3(.073,.01,.055),sun.w);
    vec2 ripple=color.xy*(1.+storm*.87)+(u.gb+w.bg-1.)*.094+(glint.gb-.5)*.055;
    vec3 normal=normalize(vec3(-ripple.x,1.,-ripple.y));
    float facing=clamp(-dot(view,normal),0.,1.);
    float fres=pow(1.-facing,3.);
    vec3 refl=reflect(view,normal);
    float glow=clamp(dot(refl,sun.xyz),0.,1.);
    rgb=mix(rgb,rgb*vec3(.56,.53,.65)+vec3(.07,.035,.063),heat);
    rgb=mix(rgb,rgb*vec3(.23,.34,.52)+vec3(.015,.021,.06),night);
    vec3 sky=mix(vec3(.46,.76,.84),vec3(1.,.53,.27),heat);
    sky=mix(sky,vec3(.09,.276,.496),night);
    rgb=mix(rgb,sky,.49*fres);
    vec3 key=mix(vec3(1.,.741,.368),vec3(.46,.813,1.),night);
    rgb+=key*pow(glow,11.)*fres*.45;
    rgb=mix(rgb,rgb*vec3(.65,.62,.68)+vec3(.031,.039,.063),storm);
    if(targetSize.z>.5){
      vec2 waveOffset=vec2(ripple.x*.069,.17*ripple.y+.039*(glint.r-.5))*(.7+storm);
      vec2 coords=gl_FragCoord.xy*targetSize.xy+waveOffset;
      vec4 obj=texture2D(mirrorMap,clamp(coords,vec2(.002),vec2(.998)));
      float intensity=(.31+.54*fres)*(.95-.34*storm)*(1.-smoothstep(133.,270.,d));
      rgb=rgb*(1.-obj.a*intensity)+obj.rgb*intensity;
    }
    vec2 q=p-ship.xy;
    vec2 local=vec2(q.x*ship.w-q.y*ship.z,dot(q,ship.zw));
    vec2 hull=local/keel.x;
    float shadow=1.-smoothstep(3.,6.,length((hull+vec2(.78,.36))*vec2(1.,.43))+grain*1.3);
    rgb*=1.-.66*shadow;
    float spark=pow(glow,360.)*(.32+glint.r*1.62);
    float f=abs(surf.x-5.-2.2*sin(t*1.63+w.r*3.9));
    float beach=(1.-smoothstep(0.,6.,f))*smoothstep(.25,.62,grain);
    float crest=smoothstep(.782,.96,grain+.36*color.z+storm*.14);
    float fleck=smoothstep(.78,.92,glint.r*.66+u.r*.34);
    float tail=clamp(6.-hull.y,0.,40.);
    float keelLine=abs(hull.x)-1.45-.211*tail;
    float run=(1.-smoothstep(12.,36.,tail))*smoothstep(-.5,1.,tail)*keel.y;
    float wash=run*(1.-smoothstep(.34,1.6+tail*.097,abs(keelLine+u.r*1.64-.85)));
    float churn=run*smoothstep(10.,18.,tail)*(1.-smoothstep(1.,4.,abs(hull.x)));
    float froth=(wash+churn*.6)*(.46+.67*smoothstep(.3,.73,u.r*.4+glint.r*.6));
    if(surf.y>.025){
      vec2 r=p-gyre.xy;
      float line=sin(4.*atan(r.x,r.y)*gyre.w+surf.y*37.-t*3.55+grain*3.);
      float pool=smoothstep(.04,.58,surf.y);
      rgb=mix(rgb,vec3(.035,.077,.135),.77*pool);
      froth+=pool*(.1+.77*smoothstep(.51,.996,line)*smoothstep(.15,.71,grain));
    }
    vec3 foam=mix(vec3(.83,1.,.975),vec3(.11,.73,.95),night);
    rgb=mix(rgb,foam,min(1.,beach+crest*.72+fleck*.44+froth));
    rgb+=mix(vec3(1.,.914,.672),key,.82*night+.68*heat)*spark*(1.-storm*.8);
    fog=smoothstep(84.,652.,d)*.87;
  }else{
    if(sea<-.5&&world.y<0.)discard;
    if(uv.x>=0.)rgb*=texture2D(cloth,uv.xy).rgb;
    float windowGlow=smoothstep(.815,1.13,rgb.r)*smoothstep(.42,.79,rgb.g)*(1.-smoothstep(.24,.683,rgb.b));
    vec3 lit=rgb;
    rgb*=mix(vec3(1.),vec3(1.07,.82,.73),heat);
    rgb=mix(rgb,rgb*vec3(.43,.565,.79)+vec3(.049,.061,.104),night);
    rgb=mix(rgb,rgb*vec3(.68,.77,.91),storm);
    rgb=mix(rgb,lit*vec3(1.25,1.08,.92),windowGlow*night*.79);
    float rim=smoothstep(.6,.97,dot(view,sun.xyz));
    rgb+=vec3(.067,.038,.016)*rim*(1.-storm)*(1.-night);
    if(abs(uv.z-6.)<.1){
      float s=.54+.44*sin(world.y*.69+t*2.2+world.z*.24);
      rgb=mix(vec3(.92,.142,.026),vec3(1.,.84,.19),s*.86);
    }
    if(abs(uv.z-7.)<.1){
      float s=.56+.39*sin(world.y*.29+t*3.2+world.z*1.4);
      rgb=mix(rgb,vec3(.87,.989,.97),s*(.81-.36*night));
    }
    if(abs(uv.z-8.)<.1)rgb=lit*(1.+.16*sin(t*4.+world.x*.11));
    fog=1.-exp(-max(d-21.,0.)*(.00139+storm*.0026));
    fog=max(fog,smoothstep(395.,691.,d));
    haze=mix(haze,vec3(.32,.698,.84),.64*(1.-storm)*(1.-night)*(1.-heat)*(1.-smoothstep(230.,592.,d)));
  }
  gl_FragColor=vec4(mix(rgb,haze,fog)+weather.y*vec3(.57,.7,1.),1.);
}
`
const skyVert=`
precision highp float;
attribute vec2 position;
varying vec3 ray;
`+frame+`
void main(){
  ray=forward+right*(position.x-lens.z)/lens.x+up*position.y/lens.y;
  gl_Position=vec4(position,1.,1.);
}
`
const skyFrag=`
precision highp float;
varying vec3 ray;
uniform sampler2D clouds,waves;
`+frame+`
void main(){
  vec3 v=normalize(ray);
  float t=lens.w,night=climate.x,heat=climate.y;
  float a=atan(v.x,v.z)/6.283185;
  vec2 p=vec2(.5+a,clamp(1.-asin(clamp(v.y,0.,1.))*.63662,.001,.999));
  vec3 sky=texture2D(clouds,p+vec2(sin(t*.018)*.021,0.)).rgb;
  float cloud=smoothstep(.01,.34,sky.r-sky.b+.096);
  float glow=max(0.,dot(v,sun.xyz));
  vec3 dusk=mix(vec3(.23,.129,.375),vec3(1.,.44,.218),sky.r*.86+.14);
  sky=mix(sky,dusk,heat*.89);
  if(night>.01){
    vec3 dark=mix(vec3(.019,.041,.138),vec3(.112,.236,.432),sky.r);
    dark+=vec3(.065,.03,.045)*cloud;
    vec2 cell=p*vec2(573.,174.);
    vec4 s=texture2D(waves,(floor(cell)+.5)/256.);
    float k=1.-smoothstep(.039,.23,length(fract(cell)-s.gb));
    dark+=step(.954,s.a)*k*(1.-cloud)*(.62+.37*sin(s.r*46.+t*1.94));
    if(climate.z>.01){
      float river=.178+.088*sin(a*14.+t*.089)+.046*sin(a*42.-t*.157);
      float h=abs(v.y-river);
      float strand=texture2D(waves,vec2(a*3.+t*.01,sin(a*4.)*.07+t*.022+v.y*.07)).r;
      float gleam=(1.-smoothstep(.0,.126+strand*.17,h))*(.33+.73*strand);
      vec3 polar=mix(vec3(.045,.802,.629),vec3(.39,.143,.69),smoothstep(.03,.22,h)*.95);
      dark+=polar*gleam*climate.z*(1.-cloud*.8)*smoothstep(.065,.213,v.y);
    }
    sky=mix(sky,dark,night);
  }
  vec3 halo=mix(vec3(1.,.714,.256),vec3(.6,.71,1.),night);
  vec3 disk=mix(vec3(1.,1.,.916),vec3(.845,.972,1.),night);
  float light=pow(glow,5.)*.22+pow(glow,33.)*.41+pow(glow,176.)*.56;
  sky=mix(sky,halo*vec3(1.,1.14,1.41),clamp(light*.72,0.,.8)*(1.-night*.66)*(1.-cloud*.6));
  sky+=vec3(.043,.03,.017)*light*(1.-night*.67);
  sky=mix(sky,disk,smoothstep(.99858,.99879,glow)*(1.-cloud*.28));
  vec3 veil=mix(vec3(.054,.087,.17),vec3(.19,.326,.482),climate.z);
  veil=mix(veil,vec3(.255,.09,.097),sun.w);
  sky=mix(sky,veil+sky*vec3(.235,.319,.379),weather.x);
  gl_FragColor=vec4(sky+weather.y*vec3(.51,.62,.9),1.);
}
`

// The same world-space equation drives the hull's five buoyancy samples.
// Reuse vertices between triangles to keep the wave budget small on phones.
function grid(w,h){
  const points=new Float32Array((w+1)*(h+1)*9),indices=new Uint16Array(w*h*6)
  let k=0
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const v=j*(w+1)+i,t=j/h
    points[v*9]=i*2/w-1
    points[v*9+2]=1.45+65*t+40*t*t+Math.pow(t,10)*825
    if(i<w&&j<h){
      indices[k++]=v;indices[k++]=v+1;indices[k++]=v+w+1
      indices[k++]=v+w+1;indices[k++]=v+1;indices[k++]=v+w+2
    }
  }
  return {points,indices}
}
// Draw moving water markings between the sea and the hulls, in one
// transparent draw. This keeps a distant gate behind the sails and avoids
// screen-space streaks when a searchlight crosses the camera's near plane.
const decalVertex=`
precision highp float;
attribute vec3 position;
attribute vec4 tone;
varying vec4 tint;
`+frame+`
void main(){
  tint=tone;
  vec3 v=position-eye;
  float d=dot(v,forward);
  gl_Position=vec4(dot(v,right)*lens.x+d*lens.z,dot(v,up)*lens.y,d*1.0007-.70,d);
}`
const decalFrag=`
precision highp float;
varying vec4 tint;
void main(){gl_FragColor=tint;}`
const gold=[1,.813,.343,.96],mint=[.329,1,.837,.92],red=[1,.29,.18,.93],white=[1,.96,.84,.95]
function markings(vertices,g,c){
  let cursor=0
  const {p,job,t}=g
  const spot=(x,z)=>[x,swell(x,z,t,g.storm)+.058,z]
  function point(at,col){
    vertices[cursor++]=at[0];vertices[cursor++]=at[1];vertices[cursor++]=at[2]
    vertices[cursor++]=col[0];vertices[cursor++]=col[1];vertices[cursor++]=col[2];vertices[cursor++]=col[3]
  }
  function triangle(a,b,c,col){
    if(cursor+21>vertices.length)return
    point(a,col);point(b,col);point(c,col)
  }
  function quad(a,b,c,d,col){triangle(a,b,c,col);triangle(b,c,d,col)}
  function line(a,b,col,width){
    const u=b[0]-a[0],v=b[2]-a[2],k=width/(Math.hypot(u,v)||1)
    const offset=(a,s)=>[a[0]+v*k*s,a[1],a[2]-u*k*s]
    quad(offset(a,-1),offset(a,1),offset(b,-1),offset(b,1),col)
  }
  function circle(o,r,col,fill,weight=1){
    const d=distance(o,c)
    if(d>260||r<.16)return
    const width=weight*clamp(d*1.75/c.f,.19,2.72)
    const at=(a,b)=>spot(o.x+sin(a)*b,o.z+cos(a)*b)
    const mid=spot(o.x,o.z)
    let a=at(0,r),b=at(0,Math.max(.02,r-width))
    const n=r<13?25:39
    for(let i=1;i<=n;i++){
      const q=at(i*6.283185/n,r),u=at(i*6.283185/n,Math.max(.02,r-width))
      quad(a,b,q,u,col)
      if(fill)triangle(b,u,mid,fill)
      a=q;b=u
    }
  }
  const glow=clamp((daylight(p,t).night+g.storm-.39)*1.64)
  if(glow>0)for(const id of [0,3,6,8]){
    const o=isles[id]
    if(distance(o,c)>377)continue
    const x=o.x-(id===8?0:o.r*.59),z=o.z-(id===8?0:o.r*.47),y=id===8?54:29
    const lens=[x,y,z],a=t*.71+id
    const tip=(u,v)=>[x+119*sin(a)+u*cos(a),y-11+v,z+119*cos(a)-u*sin(a)]
    const ray=[1,.868,.54,.089*glow]
    triangle(lens,tip(-11,0),tip(11,0),ray)
    triangle(lens,tip(0,9),tip(0,-9),ray)
  }
  const gate=g.gates[job?job.index:g.passed]
  if(gate){
    const u=cos(gate.a)*17,v=sin(gate.a)*17
    line(spot(gate.x-u,gate.z+v),spot(gate.x+u,gate.z-v),mint,clamp(distance(gate,c)*2.5/c.f,.3,1.38))
  }
  if(g.goal?.type==='wreck')circle(g.goal,23,gold,[.7,.99,.67,.11],2)
  if(g.goal?.type==='watch')circle(g.goal,25,mint,[.34,.98,.78,.1],2.4)
  if(g.goal?.type==='prize'&&g.goal.surrender)circle(g.goal,39,mint,[.12,.93,.66,.14],2.55)
  if(job){
    if(!job.combat){
      const n=job.nodes[job.index],r=job.kind==='light'?23:job.kind==='tow'?22:19
      if(n){
        circle(n,r,gold,[1,.812,.21,.1],2.11)
        if(job.progress>0)circle(n,r*(1-job.progress),mint,null,2)
      }
    }
    if(job.keg)circle(job.keg,21,gold,[1,.73,.22,.17+job.progress*.27],2.68)
    if(job.boat)circle(job.boat,job.rendezvous?40:9,job.kind==='race'?red:mint,null,1.68)
    if(job.exit&&job.index===job.total)circle(job.exit,22,mint,[.31,1,.82,.14],2.4)
    for(const w of job.watch){
      const center=spot(w.x,w.z),color=w.seen?red:gold
      const tint=w.seen?[1,.16,.035,.42]:[1,.71,.15,.36]
      let last
      for(let i=-9;i<=9;i++){
        const a=w.a+i*.035,next=spot(w.x+sin(a)*w.range,w.z+cos(a)*w.range)
        if(!last||i===9)line(center,next,color,.32)
        if(last){triangle(center,last,next,tint);line(last,next,color,.37)}
        last=next
      }
    }
  }
  if(p.ward&&p.shield>1.44)circle(p,sizeOf(p.tier)*13,mint,[.2,.84,1,.21],2.7)
  // The wide edge of each guide is the actual firing limit for this load.
  // The narrow inner pair shows where a square hit is possible.
  const lock=g.lock
  if(lock?.range&&!g.outcome&&(g.firing||g.mode==='powder')&&!lock.e.grip&&!lock.e.ice){
    const center=p.a+lock.side*Math.PI*.5
    const extent=arc(g.b),length=Math.min(58,lock.d*.82)
    const at=(offset,d)=>spot(p.x+sin(center+offset)*d,p.z+cos(center+offset)*d)
    const edge=[1,.83,.43,lock.ready?.53:.31]
    const cross=lock.perfect?[.52,1,.85,.81]:[1,.97,.86,.48]
    for(const side of [-1,1]){
      for(let i=8;i<length;i+=6){
        const d=Math.min(length,i+4.16)
        line(at(extent*side,i),at(extent*side,d),edge,.119+i*.0042)
        line(at(.165*side,i),at(.165*side,d),cross,.073+i*.0022)
      }
    }
    if(lock.ready&&length>12)for(const s of [-1,1]){
      const d=length-4
      line(at(.1*s,d),at(0,d+3),cross,.24)
    }
  }
  // Foam left by the other ships is depth tested against the hulls.
  // Curve the trail under a helm change and break it up downwind.
  function wash(e,k=1){
    if(!(e.speed>1.66)||distance(c,e)>205||e.hp===0)return
    const speed=clamp(e.speed*.083),n=e.track?.length||0
    const at=(side,d,body)=>{
      const sinA=sin(body.a),cosA=cos(body.a)
      const span=side*(1.23+d*.239+sin(d*.44-e.x*.17+t*4.8)*.31)*k
      const z=(body===e?5.4-d:-4.5)*k
      return spot(body.x+cosA*span+sinA*z,body.z+cosA*z-sinA*span)
    }
    for(const s of [-1,1]){
      let last=at(s,1.33,e)
      for(let i=1;i<4+n;i++){
        const d=i<=3?1.33+i*2.85:9.88+(i-3)*2.24/k
        const next=at(s,d,i<=3?e:e.track[n+3-i])
        const alpha=speed*(1-i/23)*(.58+.27*sin(.8*i-t*4.83+s*3.4))
        line(last,next,[.81,.99,1,alpha],k*(.29+.29*speed+.021*i))
        last=next
      }
    }
  }
  for(const f of g.fleets||[])if(!f.taken){
    wash(f,1.23)
    if(!f.active)for(const wing of f.wing)wash(wing,sizeOf(wing.tier))
  }
  if(job?.boat)wash(job.boat,.86)
  for(const e of g.foes){
    if(!e.hp)continue
    if(e.kind==='sloop'||e.kind==='brig')wash(e,sizeOf(e.tier))
    if(e.grip)circle(e.grip,e.grip.r,red,[1,.05,.18,.264],2.72)
    if(e.charge){
      const {x,z,a,len,t}=e.charge
      const at=(d,f)=>spot(x+sin(a)*d+cos(a)*f,z+cos(a)*d-sin(a)*f)
      const pulse=t<0?.263+.11*sin(t*11):.112
      const col=[1,.12,.09,pulse]
      let l=at(0,-16),r=at(0,16)
      for(let j=1;j<=19;j++){
        const u=at(j*len/19,-16),v=at(j*len/19,16)
        quad(l,r,u,v,col)
        line(l,u,red,.42);line(r,v,red,.42);l=u;r=v
      }
      for(let j=0;j<=5;j++){
        const d=(j+g.t%1)*len/6
        line(at(d-6,-8),at(d,0),gold,.34);line(at(d,0),at(d-6,8),gold,.34)
      }
    }
  }
  for(const s of g.shells)if(s.hostile&&s.age>=0){
    const o={x:s.tx,z:s.tz},f=clamp(s.age/s.time)
    circle(o,s.radius||10,red,[.96,.152,.06,.168+f*.25],2.12)
    if(s.smash)circle(o,(1-f)*s.radius,white,null,1.33)
  }
  return cursor
}

export function createGL(canvas,sky){
  const g=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false})
  if(!g)return
  function shader(type,code){
    const sh=g.createShader(type)
    g.shaderSource(sh,code);g.compileShader(sh)
    if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
    return sh
  }
  function program(v,f){
    const p=g.createProgram()
    g.attachShader(p,shader(g.VERTEX_SHADER,v));g.attachShader(p,shader(g.FRAGMENT_SHADER,f))
    for(const [i,n] of ['position','tone','flags'].entries())g.bindAttribLocation(p,i,n)
    g.linkProgram(p)
    if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
    const loc={}
    for(const k of ['eye','right','up','forward','lens','weather','waves','cloth','clouds','ship','keel','sea','shore','offset','angles','wind','climate','sun','gyre','mirrorMap','targetSize'])loc[k]=g.getUniformLocation(p,k)
    return {p,...loc}
  }
  const scene=program(vertex,fragment),dome=program(skyVert,skyFrag),decal=program(decalVertex,decalFrag)
  const ink=new Float32Array(7*3*3264),stripe=g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER,stripe)
  g.bufferData(g.ARRAY_BUFFER,ink.byteLength,g.DYNAMIC_DRAW)
  function texture(id,data,repeat=false){
    g.activeTexture(g.TEXTURE0+id);const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex)
    if(data instanceof Uint8Array)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,data)
    else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,data)
    if(!repeat)g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
    // atan wraps at due south. Mip derivatives would span the whole sky
    // at the seam and draw a vertical line of the average texture colour.
    if(id!==0)g.generateMipmap(g.TEXTURE_2D)
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,id===0?g.LINEAR:g.LINEAR_MIPMAP_LINEAR)
    return tex
  }
  texture(0,sky);texture(1,ripples(),true)
  const fabrics=Array.from({length:6},(_,i)=>texture(2,sailArt(i)))
  const buffers=new WeakMap()
  function buffer(data,target=g.ARRAY_BUFFER){
    let b=buffers.get(data)
    if(!b){
      b=g.createBuffer();buffers.set(data,b);g.bindBuffer(target,b)
      g.bufferData(target,data,g.STATIC_DRAW)
    }else g.bindBuffer(target,b)
  }
  const screen=new Float32Array([-1,-1,3,-1,-1,3])
  const fine=grid(108,144),light=grid(68,92)
  const shore=new Float32Array(12),land=isles.concat(shoals)
  const reflection=g.createFramebuffer(),color=g.createTexture(),depth=g.createRenderbuffer()
  let rw=-1,rh=-1,available=true
  function bindMirror(){
    const k=Math.min(.42,478/Math.max(canvas.width,canvas.height))
    const w=Math.max(1,Math.round(canvas.width*k)),h=Math.max(1,Math.round(canvas.height*k))
    g.bindFramebuffer(g.FRAMEBUFFER,reflection)
    if(w!==rw||h!==rh){
      g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,color)
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
      g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,color,0)
      g.bindRenderbuffer(g.RENDERBUFFER,depth)
      g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h)
      g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth)
      available=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE
      rw=w;rh=h
    }
    g.viewport(0,0,w,h)
    g.clearColor(0,0,0,0)
    if(available)g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    return available
  }
  function draw(c,state,items,fast){
    const p=state.p,sky=daylight(p,state.t),{night,warmth,frost,jade,ash,azimuth,altitude}=sky
    const x=sin(azimuth)*cos(altitude),y=sin(altitude),z=cos(azimuth)*cos(altitude)
    function camera(program){
      g.useProgram(program.p)
      g.uniform3f(program.eye,c.x,c.y,c.z)
      g.uniform3fv(program.right,c.right);g.uniform3fv(program.up,c.up);g.uniform3fv(program.forward,c.forward)
      g.uniform4f(program.lens,c.f*2/c.w,c.f*2/c.h,c.shift*2,state.t)
      g.uniform3f(program.weather,state.storm,state.flash,0)
      g.uniform4f(program.climate,night,warmth,frost,jade)
      g.uniform4f(program.sun,x,y,z,ash)
      g.uniform1i(program.waves,1)
    }
    function geometry(data,indices){
      buffer(data)
      for(let i=0;i<3;i++)g.vertexAttribPointer(i,3,g.FLOAT,false,36,12*i)
      if(indices){
        buffer(indices,g.ELEMENT_ARRAY_BUFFER)
        g.drawElements(g.TRIANGLES,indices.length,g.UNSIGNED_SHORT,0)
      }else g.drawArrays(g.TRIANGLES,0,data.length/9)
    }
    let fabric=-1
    function fleet(reflect){
      g.uniform1f(scene.sea,reflect?-1:0)
      g.activeTexture(g.TEXTURE2)
      for(const {mesh,x,y,z,a,pitch,roll,scale,paint,alternate,skipMirror} of items){
        if(reflect&&(skipMirror||(x-c.x)**2+(z-c.z)**2>68000))continue
        if(fabric!==paint){fabric=paint;g.bindTexture(g.TEXTURE_2D,fabrics[paint])}
        g.uniform3f(scene.offset,x,y,z)
        g.uniform3f(scene.wind,x===p.x&&z===p.z?state.sails??1:1,sin(state.wind-a),cos(state.wind-a))
        g.uniform4f(scene.angles,a,pitch,roll,scale)
        geometry(reflect&&alternate?alternate:mesh)
      }
    }
    g.enableVertexAttribArray(0)
    camera(scene)
    g.uniform1i(scene.cloth,2)
    // Avoid sampling from a texture while it is a framebuffer attachment.
    g.uniform1i(scene.mirrorMap,1)
    const reflect=!fast&&available&&bindMirror()
    if(reflect){
      g.enable(g.DEPTH_TEST)
      g.enableVertexAttribArray(1);g.enableVertexAttribArray(2)
      fleet(true)
      g.disableVertexAttribArray(1);g.disableVertexAttribArray(2)
    }
    g.bindFramebuffer(g.FRAMEBUFFER,null)
    g.viewport(0,0,canvas.width,canvas.height)
    g.clear(g.DEPTH_BUFFER_BIT)
    camera(dome)
    g.disable(g.DEPTH_TEST)
    buffer(screen);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
    g.uniform1i(dome.clouds,0)
    g.drawArrays(g.TRIANGLES,0,3)
    g.useProgram(scene.p)
    g.enable(g.DEPTH_TEST)
    g.enableVertexAttribArray(1);g.enableVertexAttribArray(2)
    g.uniform3f(scene.targetSize,1/canvas.width,1/canvas.height,+reflect)
    if(reflect){
      g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,color)
      g.uniform1i(scene.mirrorMap,3)
    }
    g.uniform4f(scene.ship,state.animal?4000:p.x,p.z,sin(p.a),cos(p.a))
    g.uniform2f(scene.keel,sizeOf(p.tier),clamp(p.speed*.071))
    const dist=o=>(o.x-p.x)**2+(o.z-p.z)**2
    const near=land.slice().sort((a,b)=>dist(a)-dist(b))
    for(let i=0;i<4;i++){
      const {x,z,r}=near[i]
      shore[3*i]=x;shore[3*i+1]=z;shore[3*i+2]=r
    }
    const whirl=eddies.reduce((a,b)=>dist(a)<dist(b)?a:b)
    g.uniform4f(scene.gyre,whirl.x,whirl.z,whirl.r,whirl.dir)
    g.uniform3fv(scene.shore,shore)
    g.uniform1f(scene.sea,1)
    const grid=fast?light:fine
    geometry(grid.points,grid.indices)
    const count=markings(ink,state,c)
    if(count){
      camera(decal)
      g.disable(g.DEPTH_TEST);g.disableVertexAttribArray(2)
      g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
      g.bindBuffer(g.ARRAY_BUFFER,stripe)
      g.bufferSubData(g.ARRAY_BUFFER,0,ink.subarray(0,count))
      g.vertexAttribPointer(0,3,g.FLOAT,false,28,0)
      g.vertexAttribPointer(1,4,g.FLOAT,false,28,12)
      g.drawArrays(g.TRIANGLES,0,count/7)
      g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.enableVertexAttribArray(2)
      g.useProgram(scene.p)
    }
    fleet(false)
    g.disableVertexAttribArray(1);g.disableVertexAttribArray(2)
  }
  draw.release=data=>{
    if(!buffers.has(data))return
    g.deleteBuffer(buffers.get(data));buffers.delete(data)
  }
  return draw
}
