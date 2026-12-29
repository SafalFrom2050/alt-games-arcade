const cues={step:[168,71,.049,.044,.9],hoof:[139,57,.095,.089,.54],dash:[548,106,.22,.079,.76],
 cut:[427,64,.134,.118,.83],hit:[174,53,.117,.17,.54],burst:[114,31,.5,.181,.55],pulse:[247,740,.69,.096,.052],
 guard:[784,615,.17,.086,.078],warn:[240,108,.28,.082,.139],hurt:[169,71,.29,.174,.54],spit:[644,254,.214,.072,.34],
 parry:[889,1332,.39,.136,.132],wrong:[253,164,.22,.081,.04],glass:[737,734,.48,.093,.007],heart:[495,850,.24,.08,.03],
 call:[584,1018,.184,.074,.06],ring:[663,890,.312,.127,.013],land:[104,79,.212,.12,.74],
 ride:[243,587,.57,.138,.048],splash:[296,111,.68,.117,.93],fly:[283,701,1.26,.099,.68],crack:[118,68,.269,.122,.79],
 bloom:[398,592,.66,.092,.025],page:[480,1180,.671,.092,.089],lost:[220,105,1.12,.144,.18],tap:[693,506,.103,.055,.04]}

export function perform({kind:k,tone=0,friend},voice,random=Math.random){
  if(k==='note'){
   const f=[392,493.88,659.25][tone]*(friend?1.001:1)
   voice(f*(friend?.95:1),f,.71,.186,.018,0,friend?'sine':'triangle')
   voice(f*2,f*2,.428,.058,0,.019)
   return
  }
  if(!cues[k])return
  const [f,h,d,v,mix]=cues[k],q=k==='step'||k==='hoof'||k==='cut'?.86+random()*.24:1+tone*.126
  voice(f*q,h*q,d,v,mix,0,k==='hit'||k==='dash'?'triangle':'sine')
  if(k==='bloom'||k==='call'||k==='ride'||k==='heart'){
   voice(991,733,.24,.071,.062,.151);voice(684,937,.254,.052,.059,.308)
  }
  if(k==='hoof')voice(128,65,.103,.054,.59,.071)
}

// Keep the sampled sounds and the live synth on the same pitches, timings,
// envelopes and cue names. The silence between clips protects slow players.
export function keyFor({kind,tone=0,friend}){
 if(kind==='note')return (friend?'answer':'note')+tone
 return kind==='ring'?kind+tone:kind
}
export function cueSheet(){
 const sheet={}
 let at=.08
 const add=event=>{
  let duration=0
  perform(event,(f,h,d,v,m,delay=0)=>duration=Math.max(duration,delay+d*1.4),()=>.5)
  sheet[keyFor(event)]={at,duration,event}
  at+=duration+.7
 }
 for(const kind of Object.keys(cues))if(kind!=='ring')add({kind})
 for(let tone=0;tone<3;tone++){
  add({kind:'ring',tone})
  for(const friend of [false,true])add({kind:'note',tone,friend})
 }
 return {sheet,length:at}
}

// Render deterministic mono PCM for players without the Web Audio graph.
// Only the native media path needs this. The main mix stays procedural.
export function effectBank(){
 const {sheet,length}=cueSheet(),rate=22050
 const samples=new Float32Array(Math.ceil(length*rate))
 let seed=518
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 for(const {event,at} of Object.values(sheet)){
  perform(event,(f,h,d,v,mix,delay=0,type='sine')=>{
   const start=Math.round((at+delay)*rate),attack=Math.min(.032,d*.115)
   const w=2*Math.PI*Math.min(3800,570+f*2.6)/rate
   const a=Math.sin(w)/(2*.68),scale=1/(1+a),pole=2*Math.cos(w)
   let prev=0,prev2=0,y=0,y2=0,phase=0
   for(let i=0;i<d*1.4*rate;i++){
    const t=i/rate
    const env=t<attack?t/attack:Math.max(0,1-(t-attack)/(1.35*d-attack))
    const gain=vol=>.00001*Math.pow(vol/.00001,env)
    const osc=type==='triangle'?2/Math.PI*Math.asin(Math.sin(phase)):Math.sin(phase)
    phase+=2*Math.PI*f*(h/f)**Math.min(1,t/(d*.89))/rate
    const input=noise()*2-1
    const band=(a*(input-prev2)+pole*y-(1-a)*y2)*scale
    prev2=prev;prev=input;y2=y;y=band
    samples[start+i]+=.82*(osc*gain(v*(1-mix))+(mix>.006?band*gain(v*mix*2.73):0))
   }
  },noise)
 }
 const wav=new Uint8Array(44+samples.length*2),v=new DataView(wav.buffer)
 const put=(i,n)=>v.setUint32(i,n,true),short=(i,n)=>v.setInt16(i,n,true)
 const name=(i,text)=>{for(const c of text)wav[i++]=c.charCodeAt(0)}
 name(0,'RIFF');put(4,wav.length-8);name(8,'WAVEfmt ');put(16,16)
 short(20,1);short(22,1);put(24,rate);put(28,rate*2);short(32,2);short(34,16)
 name(36,'data');put(40,wav.length-44)
 for(let i=0;i<samples.length;i++)short(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767))
 return wav
}
