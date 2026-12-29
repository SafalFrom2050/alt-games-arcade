import {indexMesh,BLOB,RING,HOOP,TILE,BOX,BLOCK,GEM,CAN,SAIL,SOFT,EGG,PEAK,SILK,GUST,CAPE} from './mesh.js'
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec4 A;
layout(location=3) in vec4 B;
layout(location=4) in vec4 C;
layout(location=5) in vec4 tint;
out vec3 vP,vN,vL,vS;
flat out vec4 col;
uniform vec3 eye;
uniform vec4 lens;
uniform vec3 sun;
uniform vec2 turn;
uniform bool depthPass;
uniform float mirrorHeight;
uniform float clock;
vec3 projectLight(vec3 p){
  return vec3((p.xz+vec2(.61,-.45)*p.y-sun.xy)/sun.z,.83-p.y*.011);
}
void main(){
  vec4 pt=vec4(pos,1.);
  if(tint.a==60.){
    pt.y+=.196*(-pos.z)*sin(clock*6.+pos.z*6.+pos.x*1.94);
    pt.x+=.049*pos.z*pos.z*sin(clock*3.63+pos.z*3.1);
  }
  vec3 p=vec3(dot(A,pt),dot(B,pt),dot(C,pt));
  vec3 shadow=projectLight(p);
  if(depthPass){gl_Position=vec4(shadow,1.);return;}
  mat3 m=transpose(mat3(A.xyz,B.xyz,C.xyz));
  vec3 ss=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
  vN=normalize(m*(norm/max(ss,vec3(.0000001))));
  vL=pos;vS=sqrt(ss);vP=p;col=tint;
  if(mirrorHeight<0.)p.y=2.*mirrorHeight-p.y;
  vec3 d=p-eye;
  float x=d.x*turn.x-d.z*turn.y;
  float z=d.x*turn.y+d.z*turn.x;
  float y=d.y*lens.x-z*lens.y;
  float w=-z*lens.x-d.y*lens.y;
  float clip=max(.096,sun.z*.009);
  gl_Position=vec4(x*lens.z,y*lens.w,w*(1.+clip/2400.)-clip,w);
}`
const frag=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vP,vN,vL,vS;
flat in vec4 col;
out vec4 pixel;
uniform vec3 eye,sun,haze,upper;
uniform float fade,clock,night,wet,polar;
uniform bool shaded;
uniform sampler2DShadow depth;
uniform sampler2D signs;
uniform sampler2D reflection;
uniform vec2 screen;
uniform bool mirrors;
float rand(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
float light(vec3 n){
  if(!shaded)return 1.;
  vec2 uv=(vP.xz+vec2(.61,-.45)*vP.y-sun.xy)/sun.z;
  float edge=smoothstep(.78,1.,max(abs(uv.x),abs(uv.y)));
  if(edge>=1.)return 1.;
  float bias=(1.7+4.2*(1.-max(0.,dot(n,normalize(vec3(-.61,1.,.45))))))*sun.z*.000008;
  vec3 p=vec3(.5+.5*uv,.915-vP.y*.0055-bias);
  vec2 q=vec2(.00076,.00038);
  float l=texture(depth,p+vec3(q,0.))+texture(depth,p-vec3(q,0.))+
    texture(depth,p+vec3(-q.y,q.x,0.))+texture(depth,p+vec3(q.y,-q.x,0.));
  return mix(.25*l,1.,edge);
}
float sheen(vec2 p,float scale){
  return sin(p.x*scale+sin(p.y*scale*1.75+clock*1.12)+clock)*.4+sin(p.y*scale*2.86+clock*1.6)*.57;
}
vec3 waterfront(vec2 p,float wave){
  if(!mirrors)return mix(upper,haze,.28+.21*wave);
  vec2 drift=vec2(wave,sin(p.y*.281+clock*1.47))*.009;
  vec2 uv=gl_FragCoord.xy/screen+drift;
  return texture(reflection,uv).rgb;
}
void main(){
  float m=col.a;
  if(m<0.){
    vec2 p=vL.xz*2.;
    float r=length(p);
    float f=1.-smoothstep(.14,1.,r);
    if(m< -4.){
      float pad=length((p+vec2(0.,.168))*vec2(1.27,1.54));
      float toes=min(length(p-vec2(0.,.702)),length(vec2(abs(p.x),p.y)-vec2(.482,.558)));
      float shape=min(pad-1.,toes*4.7-1.);
      float shadow=1.-smoothstep(-.11,.055,shape);
      pixel=vec4(col.rgb,(shadow*.43+f*.19)*(-4.-m));
    }else if(m< -3.){
      float az=atan(p.y,p.x);
      float bent=az*1.59155+.081*sin(r*18.+2.*az)+.045*cos(r*37.-7.*az);
      float crack=abs(fract(bent+.5)-.5)*r;
      float s=max(fwidth(crack),.001);
      float lines=1.-smoothstep(.006,.011+s,crack);
      float end=1.-smoothstep(.47,.99,r);
      float basin=1.-smoothstep(.14,.47,r);
      pixel=vec4(col.rgb,(basin*.315+lines*.67*end+f*.068)*(-3.-m));
    }else if(m< -2.){
      float star=pow(max(.0,1.-sqrt(abs(p.x))-sqrt(abs(p.y))),2.);
      pixel=vec4(mix(col.rgb,vec3(1.,.99,.8),star),min(1.,f*f*.43+star*4.)*(-2.-m));
    }else if(m< -1.){
      float edge=.84+.087*sin(p.x*7.+2.*p.y)+.064*sin(p.y*8.-3.*p.x);
      float soft=1.-smoothstep(.21,edge,r);
      vec3 warm=col.rgb*mix(vec3(1.1,1.07,1.12),vec3(.81,.75,.76),smoothstep(-.47,.64,p.y));
      pixel=vec4(warm,(.29*f+.71*soft)*(-1.-m));
    }else pixel=vec4(col.rgb,f*-m);
    return;
  }
  vec3 n=normalize(vN),v=normalize(eye-vP),c=col.rgb;
  if(!gl_FrontFacing&&m==9.)n=-n;
  float shine=.022,glow=0.,gloss=26.;
  if(m==1.){shine=.185;gloss=43.;}
  else if(m==2.){glow=.95;}
  else if(m==3.){shine=.37;gloss=35.;}
  else if(m==4.||m==5.){
    // Recessed window bays and daylight reflected across adjacent floors.
    if(abs(n.y)<.4){
      bool front=abs(n.z)>abs(n.x);
      vec2 uv=vec2(front?vL.x:vL.z,vL.y)+.5;
      vec2 period=vec2(max(1.,floor((front?vS.x:vS.z)*.524)),max(1.,floor(vS.y*.342+.43)));
      vec2 st=uv*period,f=fract(st);
      vec2 offset=floor(st)+floor(vP.y*.001);
      float cell=rand(offset+floor((vP.y-vL.y*vS.y)*.18+.001)*.31);
      vec2 e=abs(f-.5);
      float fp=length(fwidth(st));
      float panes=1.-smoothstep(.26,1.08,fp);
      vec2 border=m==4.?vec2(.365,.307):vec2(.461,.441);
      float edge=max(e.x-border.x,e.y-border.y);
      float trim=1.-smoothstep(-.022,.021,edge);
      vec3 frame=c*(.81+.19*step(.07,f.y));
      vec3 sky=mix(upper,haze,.64+.19*n.x);
      float reflection=.142*clamp(vP.y/36.,0.,1.)+.096*sin((vP.x+vP.z)*.396-vP.y*.195);
      vec3 window=mix(vec3(.057,.148,.273),mix(vec3(.239,.84,.94),sky,.52),.41+reflection+.21*cell);
      if(m==4.)window*=vec3(.81,.79,.84);
      float room=step(.94-night*.45,cell);
      vec3 lightColor=mix(vec3(1.,.681,.34),vec3(1.,.961,.679),rand(offset));
      if(night>.8&&cell>.891)lightColor=mix(vec3(.357,.93,1.),vec3(1.,.49,.79),step(.94,cell));
      window=mix(window,lightColor,room);
      window*=.732+.21*smoothstep(.12,.37,f.y)+.14*step(.5,f.y);
      if(m==4.){
        window*=1.-.31*step(.64+cell*.18,f.y);
        if(e.x<.025||abs(f.y-.67)<.025)window=mix(window,col.rgb,.73);
        if(f.y<.17&&e.x<.39)frame*=1.13;
      }else{
        if(f.x<.125||f.y<.123)window+=vec3(.077,.062,.043);
      }
      // Sub-pixel windows settle into a shaded distant facade.
      float Y=vP.y*.227;
      float stripe=.5+.5*sin(Y*6.2832);
      float farLine=.89+.135*stripe/(1.+fwidth(Y));
      vec3 farColor=mix(c,mix(vec3(.17,.48,.66),vec3(.296,.376,.687),night),m==5.?.53:.22)*farLine;
      farColor+=.068*smoothstep(5.,50.,vP.y);
      c=mix(farColor,mix(frame,window,trim),panes);
      shine=.155*trim;glow=.76*room*trim*panes;
    }
    c*=.85+.15*smoothstep(-.5,-.28,vL.y);
  }else if(m==6.||m==7.){
    vec2 p=vP.xz;
    float base=rand(floor(p*68.))-.5;
    c+=base*.021;
    float close=1.-smoothstep(.08,.58,length(fwidth(p)));
    if(m==7.){
      vec2 f=abs(fract(p*.72)-.5);
      c*=1.-.144*close*smoothstep(.463,.497,max(f.x,f.y));
      c+=close*(rand(floor(p*.72))-.5)*.038;
    }else{
      c+=.021*(rand(floor(p*5.4))-.5)*close;
      if(wet>0.){
        vec2 t=p*.31;
        float wash=sin(t.x+sin(t.y*.37))+sin(t.y*1.13+t.x*.57);
        float puddle=.48+.52*smoothstep(.17,.667,wash);
        c=mix(c,waterfront(p,sheen(p,2.21)*.21),puddle*wet*.52);
        c+=wet*puddle*vec3(.038,.057,.076);
        shine=.57*puddle;gloss=13.;
      }
    }
  }else if(m==8.){
    vec2 p=vP.xz;
    vec2 chop=p+vec2(4.2*sin(p.y*.083+clock*.68),2.74*sin(p.x*.11+clock*.86));
    float wave=sheen(chop,.104)+.36*sheen(chop,.236)+.19*sheen(p,.741);
    float l=1.-smoothstep(.53,2.4,length(fwidth(p)));
    float swash=smoothstep(.79,.982,sheen(chop,.529)+.24*wave)*l;
    float ripples=smoothstep(.59,.98,wave)*.084;
    c=mix(c,upper,.19+.158*wave);
    vec3 mirror=waterfront(chop,wave);
    c=mix(c,mirror,.186+.142*night+.072*(1.-v.y));
    c+=.041*wave+swash*vec3(.21,.203,.211)+ripples;
    c=mix(c,haze,.28*pow(1.-max(.0,v.y),3.));
    n=normalize(vec3(wave*.134,1.,swash*.17));
    shine=.48;gloss=47.;glow=.39;
  }else if(m==9.){
    float x=fract(vL.x*28.);
    c*=.93+.07*smoothstep(.02,.16,x);
    shine=.27;
  }else if(m>=10.&&m<50.){
    vec2 st=vec2(vL.x+.5,.5-vL.y);
    if(vL.z<0.)st.x=1.-st.x;
    vec2 index=vec2(mod(m-10.,4.),floor((m-10.)/4.));
    c=texture(signs,(index+.022+.956*st)/vec2(4.,12.)).rgb;
    glow=.58+.36*night;
    if(abs(vL.z)<.4999){
      c=col.rgb*.56;
      glow=.14;
    }
  }else if(m==50.||m==51.||m==52.||m==54.){
    vec2 st=vP.xz;
    float h=rand(floor(st*.96));
    float dune=sin(st.x*1.87+sin(st.y*.54));
    if(m==50.)c*=.937+.042*dune+.079*h;
    if(m==51.)c+=vec3(.039,.04,.036)*dune;
    if(m==52.){
      vec2 uv=abs(fract(st*.18+sin(st.yx*.718)*.15)-.5);
      float core=smoothstep(.477,.497,max(uv.x,uv.y));
      c=mix(c,vec3(1.,.238,.165),core);glow=core;
    }
    if(m==54.)c*=.73+.224*h;
  }else if(m==55.||m==56.){
    float shade=smoothstep(-.45,.34,vL.y);
    c=mix(c,mix(haze,upper,.46),shade*.39);
    c*=.86+.23*shade;
    if(m==56.&&abs(n.y)<.32){
      vec2 st=vec2((vL.x+vL.z)*11.,vL.y*14.);
      vec2 f=fract(st);
      float lit=rand(floor(st));
      float line=smoothstep(.45,.49,f.y)*(1.-smoothstep(.71,.95,f.y));
      c+=line*vec3(.091,.127,.146);
      if(f.x<.62&&lit>.71)c+=line*night*vec3(.45,.19,.17);
    }
  }else if(m>=61.&&m<=64.){
    vec2 uv=vL.xz+.5;
    float caustic=0.;
    if(m==63.){
      float a=sin(uv.x*31.+clock*2.4+sin(uv.y*22.+clock));
      float b=sin(uv.y*29.-clock*1.65+.91*sin(uv.x*19.+clock));
      uv+=vec2(a,b)*.007;
      caustic=.219*smoothstep(.73,1.6,a+b);
      shine=.44;
    }
    vec2 st=vec2(m-61.,3.4375)+.021+.958*uv;
    c=texture(signs,st/vec2(4.,4.5)).rgb+caustic;
    if(m==64.)shine=.37;
    if(m==61.)glow=.55*night*smoothstep(.6,.9,c.r);
  }else if(m==60.){
    float u=-vL.z,w=abs(vL.x)/(.48+.52*u);
    vec3 trim=c.b>c.r&&c.g>.4?vec3(.821,.958,1.):vec3(1.,.81,.246);
    vec2 a=vec2(vL.x,u-.571);
    float emblem=length(a)+.043*cos(5.*atan(a.x,a.y));
    float stripe=max(step(.446,w),step(.926,u));
    stripe+=step(abs(w-.357),.011);
    c=mix(c,trim,clamp(stripe+1.-smoothstep(.132,.145,emblem),0.,1.));
    c*=.935+.071*cos(18.*vL.x+2.*u+sin(clock*3.));
    glow=.36;shine=.11;
    if(!gl_FrontFacing)n=-n;
  }else if(m==57.||m==58.){
    float az=atan(vL.z,vL.x);
    float fold=sin(az*31.+vL.y*5.)+.6*cos(az*67.-vL.y*6.);
    float cut=.218+.037*sin(az*7.)+.072*fold;
    c*=.88+.15*vL.y+.064*fold;
    if(m==57.){
      float snow=smoothstep(cut-.014,cut+.014,vL.y);
      vec3 ice=mix(vec3(.74,.88,1.),vec3(1.,.977,.942),smoothstep(.155,.414,vL.y));
      c=mix(c,ice,snow);
    }else{
      float lava=smoothstep(1.29,1.36,fold+.22*vL.y)*smoothstep(-.22,.247,vL.y);
      lava=max(lava,smoothstep(.378,.448,vL.y));
      glow=lava;
      c=mix(c,vec3(1.,.28+.131*sin(vL.y*51.+clock*3.),.082),lava);
    }
  }else if(m==53.){
    vec2 p=vP.xz;
    float wave=sheen(p,1.29);
    c=mix(col.rgb*.81,vec3(1.),smoothstep(-.41,.3,wave));
    glow=.57;
  }
  vec3 L=normalize(vec3(-.61,1.,.45));
  float l=light(n);
  float dl=dot(n,L),diff=smoothstep(-.26,.789,dl);
  float fres=pow(clamp(1.-dot(v,n),0.,1.),3.);
  vec3 key=mix(vec3(.451,.373,.252),vec3(.31,.32,.401),night);
  vec3 base=c*(vec3(.618,.662,.804)+.115*n.y+key*diff*l);
  base*=mix(vec3(1.),vec3(.84,.81,1.03),night);
  base+=vec3(.097,.055,.038)*max(0.,-n.y);
  float spec=pow(max(dot(n,normalize(v+L)),0.),gloss);
  base+=l*shine*(spec+fres*.64);
  vec3 rim=mix(vec3(1.,.848,.57),mix(vec3(.37,.79,1.),vec3(.316,1.,.821),polar),night);
  if(m==1.||m==3.){
    if(m==1.){
      float bounce=1.-smoothstep(-.44,.24,vL.y);
      base*=mix(vec3(1.),vec3(.925,.893,.957),bounce);
      base+=vec3(.016,.022,.04)*bounce;
    }
    base+=rim*fres*(m==1.?.36:.21)+vec3(.006,.019,.032)*(1.-diff);
    base+=vec3(.024,.027,.031)*(1.-n.y*n.y);
    base+=.087*vec3(1.,.62,.61)*max(0.,dot(n,vec3(.57,.15,-.7)));
  }
  base+=rim*.127*fres*max(dl,0.);
  base=mix(base,c*1.12,glow);
  float fog=1.-exp(-pow(length(eye-vP)/fade,1.85));
  if(m==55.||m==56.)fog=.31+.437*fog;
  if(m==57.||m==58.)fog=(.117+.39*fog)*(1.-glow*.86);
  vec3 air=mix(haze,mix(upper,haze,.326),night*.94);
  if(m==55.||m==57.)air=mix(air,upper,.28);
  pixel=vec4(mix(base,air,fog*.951),1.);
}`
// Planar reflections at quarter resolution. The buildings and vehicles
// use the exact same instance transforms as the main pass.
const mirrorFS=`#version 300 es
precision highp float;
in vec3 vP,vN,vL,vS;
flat in vec4 col;
out vec4 pixel;
uniform float night;
uniform sampler2D signs;
void main(){
  if(vP.y<-.77)discard;
  float m=col.a;
  vec3 c=col.rgb;
  if(m==4.||m==5.){
    vec2 q=fract(vec2((vP.x+vP.z)*.43,vP.y*.29));
    float house=step(.45,q.x)*step(.28,q.y);
    c=mix(c,vec3(.21,.477,.67),house*.35)+house*night*vec3(.43,.214,.147);
  }else if(m>=10.&&m<50.){
    vec2 uv=vec2(mod(m-10.,4.),floor((m-10.)/4.))+vec2(.5+vL.x,.5-vL.y);
    c=texture(signs,uv/vec2(4.,12.)).rgb;
  }
  pixel=vec4(c*(m==2.?1.23:.81+.16*vN.y),1.);
}`
const skyVS=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(uv,1.,1.);
}`
const skyFS=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform vec3 highSky,haze;
uniform vec4 lens;
uniform float clock,az,night,polar;
float rand(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
}
void main(){
  vec2 p=uv/lens.zw;
  float y=p.y*lens.x-lens.y,x=atan(p.x,1.)+az;
  vec3 sky=mix(haze,highSky,smoothstep(-.19,.52,y));
  if(night>.32){
    vec2 s=vec2(x,y)*76.;
    float r=rand(floor(s));
    float f=1.-smoothstep(.014,.176,length(fract(s)-.5));
    sky+=f*step(.932,r)*(.66+.3*sin(clock*2.+r*473.))*smoothstep(-.15,.22,y);
  }
  float sun=distance(vec2(x,y),vec2(-.364,.181));
  vec3 tint=mix(vec3(1.,.76,.47),vec3(.814,.904,1.),night);
  sky+=tint*(.29*exp(-sun*3.8)+.66*(1.-smoothstep(.085,.091,sun)));
  float u=x+.006*clock;
  float f=.121+.033*sin(11.*u)+.014*sin(u*24.)+.009*cos(u*50.);
  sky=mix(sky,vec3(1.,.973,.916),.727*(1.-smoothstep(f-.005,f+.006,y))*smoothstep(.046,.106,y)*(1.-night));
  u=x+.017*clock;
  float streak=abs(y-.29-.066*sin(4.71*u)-.034*cos(u*9.1));
  sky+=vec3(.102,.083,.046)*(1.-smoothstep(.002,.028,streak))*(1.-night);
  if(polar>.1){
    float w=x+.105*sin(clock*.31);
    float a=y-.12-.112*sin(w*3.1)-.084*sin(w*6.45+clock*.29);
    float f=smoothstep(-.051,.022,a)*(1.-smoothstep(.02,.48,a));
    float striation=.66+.204*cos(105.*w+7.*y)+.056*sin(413.*w-y*14.);
    sky+=f*striation*mix(vec3(.098,.952,.619),vec3(.584,.199,.766),smoothstep(.016,.282,a));
  }
  pixel=vec4(sky,1.);
}`
function atlas(){
  const c=document.createElement('canvas')
  c.width=1024;c.height=1152
  const p=c.getContext('2d')
  const rows=['寿司','ラーメン','東京','もち！','CAFÉ','BONBON','PARIS','LUNE','GIZA','SUN','OASIS','DUNE','EXPRESS','PIZZA','24H','DELI',
    'TEA','PIE','LONDON','BAKERY','SURF','PIER','COAST','FISH',
    'RIO','SOL','AÇAÍ','PRAIA','MIRAGE','GOLD','SOUK','OASIS','AURORA','ÍS','HÚS','FJORD']
  const colors=['#ed4050','#ffba32','#0f859b','#ff6287','#226777','#e94878','#3f4689','#a660cd','#006580','#d34d30','#03a78e','#ed9533','#ff3659','#f64d2a','#266284','#342957',
    '#205046','#b4442d','#344592','#c68f62','#2a6ec7','#f07b2e','#e74875','#158881',
    '#e64258','#faa204','#733ba3','#179789','#335a8a','#cb7212','#d64543','#0088a4',
    '#3d74ce','#c14278','#225555','#3557ad']
  for(let i=0;i<36;i++){
    p.save();p.translate(i%4*256,Math.floor(i/4)*96);p.scale(1,.75)
    p.fillStyle=colors[i];p.fillRect(0,0,256,128)
    p.fillStyle=p.strokeStyle=i===1?'#423042':'#fffae2'
    p.lineWidth=4;p.strokeRect(10,10,236,108)
    p.textAlign='center';p.textBaseline='middle'
    p.font='1000 77px Arial, sans-serif';p.fillText(rows[i],128,68,211)
    p.restore()
  }
  rooftopTiles(p)
  return c
}
// Four original roof surfaces in the bottom of the shop-sign atlas.
// They share the texture and its mipmaps even at the largest scale.
function rooftopTiles(p){
  const chalk='#fff6d6'
  function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
  function line(x,y,u,v,c=chalk,r=4){
    p.beginPath();p.strokeStyle=c;p.lineWidth=r;p.moveTo(x,y);p.lineTo(u,v);p.stroke()
  }
  function circle(r,width,c=chalk){
    p.beginPath();p.arc(128,128,r,0,Math.PI*2);p.strokeStyle=c;p.lineWidth=width;p.stroke()
  }
  p.save();p.translate(0,880)
  rect(0,0,256,256,'#273052')
  circle(86,53,'#324567')
  circle(89,7,'#ffcd48')
  p.setLineDash([9,10]);circle(106,9, '#ffdf72');p.setLineDash([])
  for(const s of [-1,1]){
    rect(117+32*s,81,22,94,chalk)
    for(const z of [-1,1])rect(112+94*s,121+94*z,32,14,'#f76565')
  }
  rect(95,117,66,21,chalk)
  p.translate(256,0)
  for(let j=0;j<8;j++)rect(32*j,0,32,256,j%2?'#26ac76':'#289b6e')
  p.strokeStyle=chalk;p.lineWidth=4;p.strokeRect(15,17,226,222)
  line(128,17,128,239);circle(35,4);circle(4,7)
  for(const s of [0,1]){
    p.strokeRect(s?200:15,60,41,136)
    p.strokeRect(s?223:15,94,18,68)
    rect(s?205:45,125,6,6,chalk)
  }
  p.translate(256,0)
  const gradient=p.createLinearGradient(30,7,115,249)
  gradient.addColorStop(0,'#219edd');gradient.addColorStop(1,'#55f0eb')
  rect(0,0,256,256,gradient)
  for(let j=1;j<16;j++){
    line(16*j,0,16*j,256,'#dfedff38',2)
    line(0,16*j,256,16*j,'#dfedff38',2)
  }
  p.strokeStyle='#1b97c6';p.lineWidth=5;p.strokeRect(13,13,230,230)
  for(let j=0;j<3;j++)line(31,61+j*66,225,61+j*66,'#fff5da8a',5)
  p.translate(256,0)
  rect(0,0,256,256,'#c3ddfa')
  for(let x=0;x<6;x++)for(let y=0;y<5;y++){
    const u=7+x*41,v=7+y*49
    rect(u,v,38,46,y%2?'#385b9e':'#35518d')
    line(u+19,v,u+19,v+46,'#6096c4',2)
    line(u,v+23,u+38,v+23,'#6096c4',2)
  }
  p.restore()
}
const rgb=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
export function sunlight(canvas,bins){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
  if(!gl)return
  function program(vs,fs){
    const p=gl.createProgram()
    function attach(type,src){
      const s=gl.createShader(type)
      gl.shaderSource(s,src);gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p,s);gl.deleteShader(s)
    }
    attach(gl.VERTEX_SHADER,vs);attach(gl.FRAGMENT_SHADER,fs)
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const u={}
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const key=gl.getActiveUniform(p,i).name
      u[key]=gl.getUniformLocation(p,key)
    }
    return {p,u}
  }
  const scene=program(vert,frag),sky=program(skyVS,skyFS),mirror=program(vert,mirrorFS)
  const depth=program(vert,'#version 300 es\nprecision mediump float;void main(){}')
  for(const b of bins){
    const {vertices,indices}=indexMesh(b.mesh)
    b.count=indices.length
    b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    b.buffer=gl.createBuffer()
    for(let i=0;i<6;i++){
      if(i===2)gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer)
      gl.enableVertexAttribArray(i)
      if(i<2)gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
      else{
        gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,(i-2)*16)
        gl.vertexAttribDivisor(i,1)
      }
    }
  }
  const tex=gl.TEXTURE_2D,N=1024
  function texture(id){
    gl.activeTexture(gl.TEXTURE0+id)
    const t=gl.createTexture()
    gl.bindTexture(tex,t)
    for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,param,gl.LINEAR)
    for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,param,gl.CLAMP_TO_EDGE)
    return t
  }
  const map=texture(0)
  gl.texStorage2D(tex,1,gl.DEPTH_COMPONENT24,N,N)
  gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(tex,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
  const fb=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,map,0)
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  texture(1);gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas())
  gl.generateMipmap(tex);gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  const water=texture(2),side=320,reflection=gl.createFramebuffer()
  gl.texStorage2D(tex,1,gl.RGBA8,side,side)
  gl.bindFramebuffer(gl.FRAMEBUFFER,reflection)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,water,0)
  const waterDepth=gl.createRenderbuffer()
  gl.bindRenderbuffer(gl.RENDERBUFFER,waterDepth)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,side,side)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,waterDepth)
  const canMirror=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  function render(b){
    if(!b.n)return
    gl.bindVertexArray(b.vao)
    gl.drawElementsInstanced(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0,b.n)
  }
  return function(cam,city,t,detail){
    const lens=[cam.c,cam.s,cam.f/cam.aspect,cam.f]
    const sun=[cam.x,cam.z-cam.range*.22,Math.max(6,cam.range*.96)]
    for(const b of bins)if(b.n){
      gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer)
      gl.bufferData(gl.ARRAY_BUFFER,b.array,gl.STREAM_DRAW,0,b.n*16)
    }
    if(detail>0){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,N,N)
      gl.useProgram(depth.p);gl.uniform1i(depth.u.depthPass,1);gl.uniform3fv(depth.u.sun,sun)
      gl.uniform1f(depth.u.clock,t)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      for(let i=0;i<bins.length;i++)if(i!==BLOB&&i!==RING&&i!==TILE&&i!==HOOP&&i!==GUST)render(bins[i])
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    if(cam.mirror&&canMirror){
      gl.bindFramebuffer(gl.FRAMEBUFFER,reflection);gl.viewport(0,0,side,side)
      gl.clearColor(...rgb(city.sky[0]),1)
      gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
      const {p,u}=mirror
      gl.useProgram(p)
      gl.uniform1f(u.mirrorHeight,city.weather==='rain'?-.06:-.75)
      gl.uniform4fv(u.lens,lens);gl.uniform3fv(u.eye,[cam.ex,cam.ey,cam.ez])
      gl.uniform3fv(u.sun,sun);gl.uniform2f(u.turn,cam.ca,cam.sa)
      gl.uniform1f(u.night,city.night);gl.uniform1i(u.signs,1)
      gl.uniform1f(u.clock,t)
      for(const j of [BOX,BLOCK,GEM,CAN,SAIL,SOFT,EGG,PEAK,SILK,CAPE])render(bins[j])
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(sky.p)
    gl.uniform4fv(sky.u.lens,lens)
    gl.uniform3fv(sky.u.highSky,rgb(city.sky[0]));gl.uniform3fv(sky.u.haze,rgb(city.sky[1]))
    gl.uniform1f(sky.u.clock,t);gl.uniform1f(sky.u.az,cam.az)
    gl.uniform1f(sky.u.night,city.night);gl.uniform1f(sky.u.polar,city.id===8?1:0)
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
    const {u,p}=scene
    gl.useProgram(p)
    gl.uniform4fv(u.lens,lens);gl.uniform3fv(u.eye,[cam.ex,cam.ey,cam.ez])
    gl.uniform3fv(u.sun,sun);gl.uniform3fv(u.haze,rgb(city.sky[1]))
    gl.uniform2f(u.turn,cam.ca,cam.sa);gl.uniform1f(u.fade,cam.fade)
    gl.uniform1i(u.shaded,detail>0);gl.uniform1i(u.depthPass,0)
    gl.uniform1f(u.clock,t);gl.uniform1f(u.night,city.night)
    gl.uniform3fv(u.upper,rgb(city.sky[0]));gl.uniform1f(u.polar,city.id===8?1:0)
    gl.uniform1f(u.wet,city.weather==='rain'?city.id===3?1:.51:0)
    gl.uniform1i(u.depth,0);gl.uniform1i(u.signs,1)
    gl.uniform1i(u.reflection,2);gl.uniform1i(u.mirrors,cam.mirror&&canMirror?1:0)
    gl.uniform2f(u.screen,canvas.width,canvas.height)
    for(const b of bins)if(b!==bins[BLOB])render(b)
    gl.enable(gl.BLEND);gl.depthMask(false);render(bins[BLOB]);gl.depthMask(true);gl.disable(gl.BLEND)
  }
}
