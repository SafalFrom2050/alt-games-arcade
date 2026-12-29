import {TAU,cos,sin,clamp,random,ease} from './mesh.js'

// Light-space depth in two 8-bit colour channels also works on WebGL 1
// without a depth texture extension. The receiver uses the same basis.
const sunlight=`
uniform vec3 anchor;
const vec3 sun=vec3(.601,.697,.391);
const vec3 across=vec3(.5453,0.,-.8383);
const vec3 down=vec3(.5843,-.717,.3801);
vec3 worldPosition(vec4 pos){
 if(pos.w<2.)return pos.xyz;
 return pos.xyz*vec3(1./128.,1./48.,1./128.)+
    vec3(floor(pos.w/16.)-5.,0.,mod(pos.w,16.)-6.)*512.;
}
vec3 lightSpace(vec3 p){
 vec3 d=p-anchor;
 return vec3(dot(across,d)/132.,dot(down,d)/132.,-dot(sun,d)/426.)+.5;
}
`
export const caster=`
precision highp float;
attribute vec4 pos;
attribute vec4 pigment;
${sunlight}
void main(){
 float m=floor(pigment.a*255.+.5);
 if(m==2.||m==8.||m==13.||m==16.)gl_Position=vec4(2.,2.,2.,1.);
 else gl_Position=vec4(lightSpace(worldPosition(pos))*2.-1.,1.);
}
`
export const ink=`
precision highp float;
void main(){
 float z=gl_FragCoord.z,lo=fract(z*255.);
 gl_FragColor=vec4(z-lo/255.,lo,0.,1.);
}
`
export const vert=`
precision highp float;
attribute vec4 pos;
attribute vec4 pigment;
attribute vec2 coords;
uniform vec3 eye,right,up,front;
uniform vec2 lens;
uniform float mirror,t;
varying vec3 color,p,shadeCoord;
varying vec2 uv;
varying float mat,depth;
${sunlight}
void main(){
 mat=pigment.a*255.;color=pigment.rgb;uv=coords;
 p=worldPosition(pos);
 if(abs(mat-10.)<.1){
  gl_Position=vec4(pos.xy,.99999,1.);
  p=front+right*pos.x/lens.x+up*pos.y/lens.y;
  p.y*=mirror;depth=1000.;
 }else{
  if(abs(mat-15.)<.1)p.x+=.12*coords.y*sin(p.x*1.7+p.z*.45+t*2.73);
  vec3 v=p*vec3(1.,mirror,1.)-eye;
  depth=dot(v,front);
  gl_Position=vec4(dot(v,right)*lens.x,dot(v,up)*lens.y,depth*1.00011-.34,depth);
 }
 shadeCoord=lightSpace(p);
}
`
export const frag=`
precision highp float;
uniform sampler2D noiseTex,cloudTex,pool,shadowMap;
uniform vec3 eye,hero,haze,dome;
uniform vec2 res,weather;
uniform float t,mirror,texel,vapour;
varying vec3 color,p,shadeCoord;
varying vec2 uv;
varying float mat,depth;
${sunlight}
float sat(float x){return clamp(x,0.,1.);}
float covered(vec2 delta,float z){
 vec2 c=texture2D(shadowMap,shadeCoord.xy+delta*texel).rg;
 float d=dot(c,vec2(1.,1./255.));
 return smoothstep(.00028,.00112,z-d);
}
float shadow(){
 if(mirror<0.||texel==0.)return 0.;
 vec2 edge=abs(shadeCoord.xy-.5);
 float e=max(edge.x,edge.y);
 if(e>=.498||abs(shadeCoord.z-.5)>.495)return 0.;
 float z=shadeCoord.z;
 float amount=covered(vec2(.17,.83),z)+covered(vec2(-.17,-.83),z)
 +covered(vec2(.83,-.17),z)+covered(vec2(-.83,.17),z);
 return .25*amount*(1.-smoothstep(.33,.5,e));
}
const vec3 glow=vec3(.546,.402,.735);
vec3 skyLight(vec3 d){
   float s=sat(dot(glow,d)),f=smoothstep(-.09,.63,d.y);
   vec3 c=mix(haze,dome,sqrt(f));
   float day=1.-weather.y;
   c+=vec3(1.,.796,.494)*(.31*pow(s,8.)+.42*pow(s,69.)+.65*pow(s,535.))*day;
   vec2 q=d.xy-glow.xy;
   float b=atan(q.y,q.x);
   c+=vec3(.105,.091,.074)*pow(s,6.)*pow(.5+.5*sin(b*32.+sin(b*7.)*2.),5.)*day;
   if(weather.y>.03){
     float disk=1.-smoothstep(.051,.054,length(d-glow));
     float crescent=disk*smoothstep(.046,.053,length(d-glow+vec3(.021,-.018,-.005)));
     c+=weather.y*(vec3(.98,.91,.62)*crescent+vec3(.22,.23,.44)*pow(s,87.));
   }
   if(d.y>.025&&mirror>0.){
     vec2 u=vec2(.4,.072)*d.xz/(.135+d.y)+t*vec2(.0009,-.00024);
     vec3 n=texture2D(noiseTex,u*.21).rgb;
     float wisps=smoothstep(.48,.88,n.r*.5+n.g*.32+.25*n.b);
     c=mix(c,vec3(1.,.956,.94),wisps*.32*smoothstep(.025,.21,d.y));
     if(weather.y>.0){
       vec2 star=d.xz/(.41+d.y)*136.;
       vec2 seed=floor(star);
       float lum=fract(sin(dot(mod(seed,462.),vec2(7.171,41.347)))*3125.417);
       float dust=smoothstep(.976,1.,lum)*sat(1.-length(fract(star)-.5)*2.97);
       float bend=sin(d.x*5.+d.z*8.+t*.11)+.4*sin(d.x*16.+t*.15);
       float y=sat(1.-abs(d.y-.34-bend*.072)*5.26);
       float folds=.5+.5*sin(d.x*118.+d.z*45.+bend*6.1+t*.21);
       vec3 ice=mix(vec3(.149,.836,.616),vec3(.138,.395,.921),y*.74);
       c+=weather.y*(ice*y*y*(.22+.58*n.g+.074*folds)+vec3(dust));
     }
   }
   return c;
}
vec3 surfaceNormal(vec3 p,vec3 v){
 #ifdef RELIEF
 vec3 n=cross(dFdx(p),dFdy(p));
 n=n*inversesqrt(max(dot(n,n),.000000000001));
 return dot(n,v)>0.?-n:n;
 #else
 return vec3(.0,1.,.0);
 #endif
}
// Cooling plates ride a much slower current than the light in the seams.
vec3 molten(vec2 p){
 vec2 current=texture2D(noiseTex,p*.0024+vec2(t*.0012,-t*.00083)).rg-.5;
 vec2 flow=p*.0048+current*.046;
 vec3 n=texture2D(noiseTex,flow+vec2(.0017*t,.0021*t)).rgb;
 float crack=abs(.59*n.r+.28*n.g+.13*n.b-.48);
 float seams=1.-smoothstep(.012,.19,crack);
 float fresh=smoothstep(.44,.92,1.18*n.r+.17*current.y);
 vec3 stone=mix(vec3(.15,.052,.119),vec3(.458,.092,.077),n.b*.7+.3*n.g);
 vec3 stream=mix(vec3(.996,.174,.036),vec3(1.,.808,.165),.34*fresh+.69*pow(seams,5.));
 return mix(stone,stream,smoothstep(.031,.73,seams+.51*fresh));
}
float bank(vec2 u){
 float z=u.y;
 float centre=(sin((z-64.)*.014)*31.+sin((z-64.)*.005)*43.)*smoothstep(64.,185.,abs(z));
 float width=20.+4.*sin(z*.058)+2.*cos(z*.107)+smoothstep(450.,615.,abs(z))*52.;
 return width-abs(u.x-centre);
}
void main(){
 vec3 c=color,v=normalize(p-eye);
 float a=1.,k=floor(mat+.5);
 if(k==10.){gl_FragColor=vec4(mix(skyLight(normalize(p)),haze,vapour),1.);return;}
 if(mirror<0.&&p.y<0.)discard;
 float fog=1.-exp(-max(0.,depth-13.)*.00147);
 vec3 mist=mix(haze,mix(dome,haze,.46),sat((p.y-eye.y)*.0038));
 float shade=0.;
 if(k==1.){
   vec2 u=p.xz;
   vec3 deep=texture2D(noiseTex,u*vec2(.017,.023)+vec2(.0,t*.003)).rgb;
   vec3 rip=texture2D(noiseTex,u*vec2(.042,.076)+vec2(t*.013,t*.046)+.07*deep.rg).rgb;
   vec3 r=texture2D(noiseTex,u*vec2(.136,.28)-vec2(t*.012,t*.082)+.068*rip.rg).rgb;
   vec2 delta=vec2(r.g+rip.r,rip.g+r.r)-1.;
   float b=sat(-v.y);
   vec2 st=gl_FragCoord.xy/res;
   st+=vec2(.038,.083)*delta*(.44+b);
   vec3 ref=texture2D(pool,clamp(st,.001,.999)).rgb;
   float fresnel=pow(1.-b,4.);
   float shallow=weather.x*.38;
   float edge=0.;
   if(abs(u.x)<175.&&abs(u.y)<584.){
     float dist=bank(u);
     shallow=1.-smoothstep(-.25,11.,dist+1.96*(deep.r-.5));
     edge=(1.-smoothstep(.3,1.42,dist+.56*rip.g))*.76;
   }
   float shimmer=rip.g*.34+deep.r*.69+r.g*.21-.19;
   c=mix(vec3(.012,.255,.368),vec3(.011,.863,.82),sat(shimmer+.27*shallow));
   c=mix(c,vec3(.365,.909,.759),.42*shallow);
   shade=shadow();
   c*=1.-vec3(.29,.31,.205)*shade;
   c=mix(c,ref,(.15+.526*fresnel)*(1.-smoothstep(67.,105.,eye.y)));
   c+=.108*delta.x+.094*(deep.g-.5);
   float glint=smoothstep(.73,.92,r.r*.57+rip.b*.45);
   float shine=pow(sat(dot(normalize(vec3(v.x,-v.y,v.z)+.31*vec3(delta.x,delta.y,.0)),glow)),41.);
   c+=vec3(1.,.971,.72)*(glint*(.37+shine*1.25)+shine*.19)*(1.-shade);
   float foam=smoothstep(.43,.83,.57*rip.b+.5*r.g);
   // Break the reflected sky into short brush strokes along the current.
   vec2 eddy=u*vec2(.19,.049)+vec2(rip.g*.124,.211*t);
   vec2 brush=texture2D(noiseTex,eddy+.049*r.rg).gb;
   float curl=smoothstep(.53,.86,brush.r*.79+brush.g*.36-.14);
   float strokes=pow(sat(1.-abs(brush.g*.7+r.g*.31-.52)*9.),3.);
   c+=vec3(.031,.077,.055)*(curl-.19)*sat(b*3.64);
   c+=vec3(.14,.13,.101)*strokes*curl*(1.-shade);
   c+=vec3(.24,.35,.33)*smoothstep(.73,.94,brush.g*.68+brush.r*.42);
   c=mix(c,vec3(.776,.999,1.),edge*(.24+.71*foam));
   vec2 w=p.xz-hero.xz;
   c*=1.-.36*sat(1.-length(w)*.23)*sat(1.-hero.y*.072);
   fog=mix(fog*.81,1.,smoothstep(710.,1290.,depth));
   if(depth>710.)mist=mix(mist,skyLight(v),smoothstep(710.,1290.,depth));
 }else if(k==2.){
   vec3 n=texture2D(noiseTex,vec2((p.x*.56+p.z)*.207,p.y*.023+t*.37)).rgb;
   float lace=texture2D(noiseTex,vec2((p.x+p.z)*.46+n.r*.08,p.y*.09+t*1.1)).r;
   c=mix(vec3(.133,.476,.769),vec3(.898,.997,1.),sat(n.g*.81+n.r*.23+lace*.47-.19));
   c+=.27*sat(1.-p.y*.21)+.25*smoothstep(.65,.83,lace);
   if(uv.x<.052&&lace<.29)discard;
   c*=1.-.17*shadow();
 }else if(k==3.||k==20.){
   vec2 cell=uv;
   float r=texture2D(noiseTex,cell*vec2(.38,.28)).r;
   float streak=sin(uv.x*47.+uv.y*1.63+2.1*r);
   float rib=pow(abs(uv.x*2.-1.),13.);
   vec3 n=surfaceNormal(p,v);
   float sheen=pow(sat(dot(n,normalize(sun-v))),6.);
   c+=vec3(.119,.112,.07)*(r-.4+.145*streak+.56*sheen);
   c+=vec3(.041,.09,.097)*smoothstep(.74,1.,uv.y);
   c*=1.-.139*rib;
   if(k==20.){
     // A gold sun with two nested crescents, stitched onto each panel.
     float s=abs(uv.x-.5)*2.;
     float sweep=.67+.165*s*s;
     float band=abs(uv.y-sweep);
     vec2 eye=(uv-vec2(.5,.445))*vec2(2.18,2.97);
     float d=length(eye);
     float star=abs(eye.x*eye.y)*14.+dot(eye,eye)*4.5;
     float mark=min(min(abs(d-.376)*.38,band),abs(band-.083)*1.36);
     float dark=1.-smoothstep(.023,.037,mark);
     float ink=1.-smoothstep(.009,.021,mark);
     c=mix(c,vec3(.413,.143,.124),dark*.81);
     c=mix(c,vec3(1.,.853,.267),ink);
     c=mix(c,vec3(1.,.966,.691),1.-smoothstep(.34,.58,star));
     c=mix(c,vec3(1.,.97,.721),.74*(1.-smoothstep(.01,.052,1.-uv.y)));
   }
   c*=1.-vec3(.244,.3,.158)*shadow();
 }else if(k==4.||k==7.||k==11.||k==16.){
   float d=length(uv-.5)*2.;
   a=(1.-smoothstep(.18,1.,d))*(k==7.?.47:k==11.?.32:k==16.?.13:.92);
 }else if(k==17.){
   a=.76*(1.-.47*abs(uv.y*2.-1.));fog*=.29;
 }else if(k==5.){
   vec2 e=abs(uv-.5)*2.;
   float d=length(e);
   a=pow(sat(1.-d),2.)+.92*sat(1.-d*d-6.*sqrt(e.x*e.y));
   c=mix(c,vec3(1.,1.,.9),smoothstep(.37,1.,a));fog*=.17;
 }else if(k==6.){
   vec4 cloud=texture2D(cloudTex,uv);
   // Let nearby clouds dissolve into the surrounding vapour before
   // they can conceal a guardian, race gate or formation partner.
   a=cloud.a*color.b*smoothstep(51.,271.,depth)*(1.-.45*weather.y);
   c=cloud.rgb*mix(vec3(1.,.995,1.),vec3(color.rg,.645),weather.y);
   fog*=.13;
 }else if(k==8.){
   c*=1.17;fog*=.47;
 }else if(k==13.){
   c=molten(p.xz);
   c+=vec3(.12,.021,.005)*sat((235.-p.y)*.04);
 }else{
   if(depth<7.88&&k!=12.&&k!=9.)discard;
   vec2 coord=vec2(p.x+p.z*.43,p.z+p.y*1.3);
   vec3 n=texture2D(noiseTex,coord*.096).rgb;
   c+=(n.r-.5)*(k==9.?.122:.061)+(n.g-.5)*.042;
   if(k==9.){
     vec2 slope=uv;
     vec3 N=normalize(vec3(slope.x,sqrt(max(.012,1.-dot(slope,slope))),slope.y));
     float wall=1.-abs(N.y);
     vec2 facing=vec2(p.x+p.z*.54,p.y*.46);
     vec3 wash=texture2D(noiseTex,mix(p.xz,facing*1.3,wall)*.022).rgb;
     float daub=smoothstep(.39,.77,.52*wash.g+.36*n.r+.21*wash.b);
     c+=vec3(.108,.074,-.015)*(daub-.24);
     float shelf=sin(p.y*1.76+wash.r*4.+wash.b*1.73);
     c*=.973+.058*smoothstep(.44,.8,shelf);
     if(p.x>110.&&p.z>397.&&p.y>95.){
       float cap=smoothstep(115.,230.,p.y);
       float ice=smoothstep(.24,.92,abs(N.y)+.35*wash.r+.13*n.b-.13);
       vec3 rock=mix(vec3(.148,.262,.415),vec3(.499,.697,.848),sat(.55*wash.g+.47*dot(N,sun)+.11));
       vec3 snow=mix(vec3(.623,.807,.953),vec3(1.,.981,.918),sat(dot(N,sun)*.66+wash.b*.27+.08));
       c=mix(c,mix(rock,snow,ice),cap*.72);
     }
     if(p.x< -470.&&p.z< -233.){
       vec2 crater=p.xz+vec2(848.,610.);
       float radius=length(crater);
       if(radius<365.){
         float curve=atan(crater.y,crater.x)+.014*wash.r+.058*sin(radius*.059+wash.g*.73);
         float channel=abs(sin(curve*5.+.099*sin(curve*9.)))+max(0.,radius-166.)*.00141;
         float edge=.04+.19*wash.r+.031*n.b;
         float strength=1.-smoothstep(236.+wash.b*53.,345.,radius);
         float stream=1.-smoothstep(edge-.056,edge+.058,channel);
         vec3 red=vec3(.81,.166,.036);
         c+=red*.37*strength*(1.-smoothstep(.022,edge+.174,channel));
         if(stream>0.)c=mix(c,molten(vec2(p.y+1.72*t,curve*268.)),stream*strength);
       }
     }
     if(p.x>293.&&p.z< -220.){
       float s=sin(.46*p.z+wash.r*5.42+.064*p.x);
       c+=vec3(.046,.031,.03)*pow(sat(s),3.)*(1.-wall);
     }
   }
   if(k==19.){
     vec3 N=surfaceNormal(p,v);
     float gloss=pow(sat(dot(N,normalize(sun-v))),6.);
     float edge=pow(1.-sat(-dot(N,v)),2.);
     c+=vec3(.21,.24,.26)*(edge+.76*gloss);
     c+=.066*smoothstep(.78,.98,cos(p.y*.68+p.x*.41+3.*n.g));
   }
   if(k==18.){
     vec2 stripe=vec2((p.x+p.z)*.014,p.y*.117);
     float warp=texture2D(noiseTex,stripe*.32).r;
     vec3 swirls=texture2D(noiseTex,stripe+vec2(.12,.175)*warp).rgb;
     float crest=smoothstep(.59,.91,.23*swirls.r+.73*swirls.g+.19*swirls.b);
     vec3 N=surfaceNormal(p,v);
     c+=vec3(.082,.179,.154)*crest;
     c+=vec3(.184,.267,.275)*pow(sat(dot(N,normalize(sun-v))),17.);
     c+=vec3(.067,.128,.163)*pow(1.-sat(-dot(N,v)),3.3);
   }
   if(k==12.){
     vec3 N=surfaceNormal(p,v);
     float h=pow(sat(dot(N,normalize(sun-v))),17.);
     float rim=pow(1.-sat(-dot(N,v)),3.);
     c+=vec3(1.,.749,.41)*(.32*h+.19*rim*sat(dot(N,sun)+.23));
     c+=vec3(.01,.055,.108)*rim;
   }
   if(k!=15.&&k!=12.)c=mix(c,c*vec3(.64,.79,.937),sat((.87-p.y)*1.4));
   float occlusion=shadow();
   c=mix(c,c*vec3(.576,.694,.836)+vec3(.019,.032,.055),occlusion*(k==12.?.57:1.));
   if(k!=12.&&k!=15.){
     float passing=texture2D(noiseTex,p.xz*.00117+vec2(.0024*t,0.)).r;
     c*=mix(vec3(1.03,1.016,.978),vec3(.819,.901,.982),smoothstep(.49,.84,passing));
   }
 }
 if(k==4.||k==5.||k==7.||k==11.||k==16.)a*=smoothstep(.46,4.61,depth);
 if(k!=5.&&k!=8.)c=mix(c,c*vec3(.623,.729,.995)+vec3(.025,.029,.08),weather.y);
 c=mix(c,mist,fog);
 c=mix(c,haze,vapour*smoothstep(9.,110.,depth));
 gl_FragColor=vec4(c,a);
}
`

// Four arrangements for cumulus towers, drifting shelves and scattered
// wisps. Each is painted once, then sampled as a quadrant of a local atlas.
export function clouds(){
 const c=document.createElement('canvas'),r=random(8731)
 c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 const silhouettes=[
   [[66,181,38,26],[114,171,56,37],[143,129,42,49],[192,115,52,45],[235,79,57,53],[286,71,49,45],[333,114,61,68],[387,122,47,35],[427,156,38,39]],
   [[48,181,37,18],[91,153,32,37],[136,139,46,29],[196,168,61,39],[255,163,55,27],[292,134,43,28],[361,109,75,59],[423,142,48,36],[459,154,36,23]],
   [[68,177,48,26],[142,135,64,44],[199,138,50,34],[238,175,48,28],[282,140,39,37],[314,103,36,39],[352,72,39,41],[393,93,56,43],[420,131,48,41],[455,154,47,25]],
   [[85,139,51,36],[137,141,38,24],[160,102,48,42],[215,95,69,62],[249,145,34,31],[315,123,74,42],[365,154,33,23],[414,136,44,31],[462,168,46,23]]
 ]
 function puff(x,y,w,h,lit=.5){
   const g=ctx.createRadialGradient(x+w*.55,y-h*.73,0,x,y,w*1.51)
   g.addColorStop(0,lit>.42?'#fffef4':'#ffefda')
   g.addColorStop(.29,lit>.63?'#fff8e2':lit>.35?'#ffecde':'#f5dfeb')
   g.addColorStop(.59,lit>.72?'#ffe5dc':lit>.29?'#ebdcea':'#cdd7ea')
   g.addColorStop(1,lit>.55?'#bfcae2':'#a2b7dd')
   ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,y,w,h,r(-.22,.22),0,TAU);ctx.fill()
 }
 for(let i=0;i<4;i++){
   ctx.save()
   ctx.translate(i%2*512,(i>>1)*256+256);ctx.scale(1,-1)
   ctx.beginPath();ctx.rect(0,0,512,256);ctx.clip()
   for(const [x,y,w,h] of silhouettes[i]){
     const lit=clamp(.82-y*.004+x*.00063)
     for(let n=0;n<31;n++){
       const a=r(-3,.18),l=r(.092,.33),u=x+w*.89*cos(a),v=y+h*.9*sin(a)
       puff(u,v,w*l,h*l,lit)
       if(l>.21)puff(u+.13*w,v-.056*h,w*l*.4,h*l*.37,lit+.13)
     }
     puff(x,y,w,h,lit)
     for(let n=0;n<9;n++){
       const a=r(-2.8,-.16),d=r(.24,.88),l=r(.22,.48)
       puff(x+d*cos(a)*w,y+d*sin(a)*h,w*l,h*l,lit+r(-.27,.23))
     }
   }
   for(let j=0;j<3;j++)for(let k=0;k<35;k++){
     const x=r(50,466),s=1-((x-256)/228)**2,y=189-s*r(-20,39)+j*15
     puff(x,y,r(18,56)*(1+s*.37),(r(13,25)+s*18)*(1-j*.07),r(.06,.58))
   }
   ctx.globalCompositeOperation='source-atop'
   const g=ctx.createLinearGradient(0,16,0,223)
   g.addColorStop(0,'#fffde883');g.addColorStop(.36,'#fff1d535')
   g.addColorStop(.68,'#b1bde888');g.addColorStop(1,'#7aaae1fa')
   ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
   ctx.globalCompositeOperation='destination-in'
   const a=ctx.createLinearGradient(0,0,0,255)
   a.addColorStop(0,'#fff0');a.addColorStop(.1,'#fff');a.addColorStop(.6,'#fffffff4');a.addColorStop(.92,'#fff0')
   ctx.fillStyle=a;ctx.fillRect(0,0,512,256)
   const b=ctx.createLinearGradient(0,0,512,0)
   b.addColorStop(0,'#fff0');b.addColorStop(.144,'white')
   b.addColorStop(.86,'white');b.addColorStop(.996,'#fff0')
   ctx.fillStyle=b;ctx.fillRect(0,0,512,256)
   ctx.restore()
 }
 return c
}

const climates=[
 // Centre, distance of influence, horizon and zenith.
 [-848,-610,708,[1,.539,.34],[.356,.121,.294]],
 [788,-704,662,[1,.866,.642],[.228,.535,.887]],
 [775,815,670,[.704,.888,1],[.144,.342,.769]],
 [-740,724,715,[.983,.815,.996],[.331,.389,.89]],
 [1690,0,615,[.707,.962,.984],[.035,.489,.795]],
 [-1690,0,644,[.641,.408,.725],[.035,.056,.225]]
]
export function colours(x,y,z){
 const haze=[.727,.882,.989],dome=[.065,.469,.935]
 let lagoon=0,night=0
 for(const [a,b,d,h,v] of climates){
   const w=ease((d-Math.hypot(a-x,b-z))/(d*.65))
   if(w>0){
     if(a===1690)lagoon=w
     if(a===-1690)night=w
     for(let i=0;i<3;i++){
       haze[i]+=(h[i]-haze[i])*w
       dome[i]+=(v[i]-dome[i])*w
     }
   }
 }
 const high=clamp((y-230)/300)
 for(let i=0;i<3;i++)dome[i]*=1-high*.45
 return {haze,dome,lagoon,night}
}
