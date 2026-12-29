// Keep the cockpit in CSS pixels. Change only the underwater drawing buffer.
export function resolution(){
 const samples=[]
 let scale=1,settle=8,low=false
 return {
   get scale(){return scale},
   get low(){return low},
   reset(){samples.length=0;settle=8},
   sample(delta){
     if(delta<=0)return false
     if(settle>0){settle--;return false}
     samples.push(delta)
     const n=samples.length
     // Sustained sub-24 Hz cadence warrants an early cut. Do not react to
     // isolated shader compilation or the occasional scheduling stall.
     const severe=n===10&&scale>.8&&samples.filter(d=>d>.058).length>=6
     const slow=n===20&&samples.filter(d=>d>.041).length>=9
     if(!severe&&!slow&&n<75)return false
     const p=slow||severe?0:samples.sort((a,b)=>a-b)[53]
     const next=severe?.62:slow?scale-.23:p>.037?scale-.14:p<.0182?scale+.054:scale
     const before=scale
     scale=Math.max(scale>.62?.55:.46,Math.min(1,next))
     // A brief recovery should not toggle the level of detail repeatedly.
     low=scale<(low?.94:.8)
     samples.length=0
     if(scale===before)return false
     settle=4
     return true
   }
 }
}
