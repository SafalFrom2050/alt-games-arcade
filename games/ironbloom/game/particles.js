import {m4,mul,point,seed,S,C,PI,clamp,mix} from './matrix.js'
import {rgb} from './gl.js'
const vert=`
layout(location=0) in vec3 pos;
layout(location=1) in vec4 detail;
layout(location=2) in vec4 tint;
out vec4 color;
out vec2 uv;
out float kind;
void main(){
 vec2 a=vec2(gl_VertexID==1||gl_VertexID==3?1.:-1.,gl_VertexID>1?1.:-1.);
 vec4 p=vp*vec4(pos,1.);
 vec2 d=a*detail.xy;
 float r=detail.z;
 p.xy+=vec2(d.x*cos(r)-d.y*sin(r),d.x*sin(r)+d.y*cos(r))/lens;
 gl_Position=p;
 color=tint;kind=detail.w;uv=a;
}`
const frag=`
in vec2 uv;
in float kind;
in vec4 color;
out vec4 outColor;
void main(){
 float d=length(uv);
 float w=kind<.5?pow(max(.0,1.-d),2.):kind<1.5?smoothstep(.1,1.,1.-abs(uv.x))*smoothstep(.0,.7,1.-abs(uv.y)):1.-smoothstep(.0,.08,abs(d-.91));
 outColor=vec4(color.rgb,color.a*w);
}`
// Dynamic debris uses the same Blender chips as the floating garden litter.
// The analytic ribbons, flashes and shock fronts are one instanced draw.
export class Particles{
 constructor(forge){
   this.f=forge;const g=forge.gl
   this.rand=seed(279);this.chips=[];this.lights=[];this.bursts=[]
   this.program=forge.program(vert,frag)
   this.vao=g.createVertexArray();g.bindVertexArray(this.vao)
   this.vbo=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.vbo)
   this.data=new Float32Array(11*512);g.bufferData(g.ARRAY_BUFFER,this.data.byteLength,g.DYNAMIC_DRAW)
   for(const [i,n,o] of [[0,3,0],[1,4,12],[2,4,28]]){
    g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,o);g.vertexAttribDivisor(i,1)
   }
   this.count=0
 }
 puff(p,w,h,angle,type,c,alpha){
   if(this.count>=512||alpha<=0)return
   this.data.set([...p,w,h,angle,type,...rgb(c),alpha],11*this.count++)
 }
 burst(t,p,type,reduce){
   if(!p)return
   const r=this.rand,pier=type==='pier',big=pier||type==='bloom'||type==='won'||type==='phase'
   const water=type==='dodge'||type==='step',catching=type==='parry'
   const color=water?0xc5fcff:catching?0x86fffe:type==='hurt'?0xff745d:0xffbd51
   const num=reduce?4:big?48:water?11:catching?31:19
   if(!water)this.bursts.push({p,t,color,big})
   for(let i=0;i<num;i++){
     const a=r()*PI*2,f=(big?6.55:3.73)*(.31+r()),l=(water?.46:big?1.43:.737)*(.46+r()*.73)
     const d=[f*C(a),water?r()*2.5:big?1+r()*5:r()*3.31,f*S(a)]
     const chip=water?-1:pier&&i<14?6:big&&i%3?i%3:catching?(i%3?i%2:5):3+i%2
     if(catching&&chip!==5){
        d[0]*=2.36;d[1]=d[1]*2.26+1.58;d[2]*=2.31
     }
     this.chips.push({p,t,d,l:catching&&chip!==5?1.78:l,a,size:(chip===6?.41:chip<2&&!water?.176:.11)*(.48+r()),chip,color})
   }
   if(this.chips.length>180)this.chips.splice(0,this.chips.length-180)
 }
 render(g,t,a,reduce,hidden){
   const f=this.f,gl=f.gl,buckets=Array.from({length:7},()=>[])
   this.chips=this.chips.filter(q=>t>=q.t&&t-q.t<q.l)
   for(const q of this.chips){
     const age=t-q.t,r=age/q.l
     const p=q.p.map((x,i)=>x+q.d[i]*age-(i===1?4.61*age*age:0))
     if(p[1]<0)continue
     const s=q.size*(1-r*r)
     if(q.chip>=0&&buckets[q.chip].length<44)buckets[q.chip].push(m4(...p,r*13,q.a+r*4,r*9,s,s*1.56,s))
     if(q.chip!==6&&q.chip!==0&&q.chip!==1)this.puff(p,s*.41,s*(q.chip<0?.81:2.426),q.a,1,q.color,1-r)
   }
   buckets.forEach((b,i)=>{if(b.length)f.draw('Chip'+i,b,true)})
   this.bursts=this.bursts.filter(q=>t>=q.t&&t-q.t<.51)
   for(const q of this.bursts){
     const h=(t-q.t)*(q.big?2.32:4.16),k=1+2*h,s=q.big?1.63:.92
     this.puff(q.p,s*k,s*k,0,0,q.color,(1-h)*(reduce?.25:1.21))
     if(!reduce){
      this.puff(q.p,s*k,s*k,0,2,q.color,.52-h)
      for(let j=0;j<5;j++)this.puff(q.p,.046*k,s*k*(.78+.52*S(j*12)),j*1.672,1,0xffecd2,1-h*1.63)
     }
   }
   // Trace only the accelerating part of a punch. Time comes from the duel,
   // so a pause, a dropped frame or a replay never produces a long streak.
   if(!this.trail||!a||reduce||g!==this.duel||t<this.sample||t-this.sample>.08)this.trail=[]
   this.duel=g
   if(a&&!reduce){
     const hand=g.arm||1
     const pull=a.jab>.024&&g.age<g.lead+.052
     if(pull&&t!==this.sample){
       const p=point(a.H.joints['fist'+hand],0,-.237,.197)
       this.trail.push({p,t,hand})
     }
     this.trail=this.trail.filter(q=>q.t>=t-.107)
     for(let j=1;j<this.trail.length;j++){
       const prev=this.trail[j-1],next=this.trail[j]
       if(prev.hand!==next.hand)continue
       const r=1-(t-next.t)/.107
       for(const u of [.33,.67,1]){
         const p=prev.p.map((v,k)=>mix(v,next.p[k],u))
         this.puff(p,.116+.135*r,.116+.135*r,0,0,g.action==='bloom'?0xffad55:0x55ebdf,.41*r)
       }
     }
   }
   this.sample=t
   if(a){
     const boom=point(a.H.joints.rotor,0,0,-.19)
     for(const [root,d] of [[a.H,.312],[a.B,.391]]){
      for(const s of [-1,1]){
        const foot=point(root.joints['foot'+s],0,-.24,.18)
        const k=(t*.93+(s<0?.61:0))%1
        if(foot[1]<.18)this.puff([foot[0],.062,foot[2]],d*(1+k*1.89),d*(1+k*.75)*.52,s*.108,2,0xb1fffa,.42*(1-k))
      }
     }
     this.puff(boom,.526,.526,0,0,0x77ffec,.42+g.pollen*.004)
     for(let s of [-1,0,1]){
       const pos=a.socket(s),active=!hidden&&g.target===s&&g.open&&g.status==='rest'||!hidden&&g.intent==='strike'&&g.status==='wind'&&g.dir===s
       const cc=active?0xffda63:0xff5642
       this.puff(pos,.52,.52,0,0,cc,active?.94:.28)
       if(active)this.puff(pos,.589,.589,0,2,cc,.72)
     }
     if(a.wind&&g.intent!=='strike'){
       const p=g.spec.rival===0&&g.token==='a'?point(a.B.joints['horn'+g.dir],g.dir*.79,.67,-.025):point(a.B.joints['fist'+g.dir],0,-.17,.33)
       const k=g.crack?1.2:.612
       this.puff(p,k,k,0,0,g.intent==='guard'?0xffc65e:0xff3445,.718)
     }
     if(a.parry>.02||a.jab>.08){
       // The next tell can already point at the core while the catch is releasing.
       const hand=a.parry>a.jab?-(g.guardDir||g.impact?.dir||1):g.arm
       const p=point(a.H.joints['fist'+hand],0,-.193,.21)
       const k=Math.max(a.jab,a.parry)
       this.puff(p,.896,.896,0,0,0x78fff5,k*.72)
       this.puff(p,.511,.511,0,2,0xffeb9b,k*.84)
     }
   }
   f.horizon()
   if(!this.count)return
   f.use(this.program);gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo)
   gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data,0,this.count*11)
   gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE)
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.count)
   gl.depthMask(true);gl.disable(gl.BLEND);f.calls++;f.tris+=this.count*2;this.count=0
 }
}
