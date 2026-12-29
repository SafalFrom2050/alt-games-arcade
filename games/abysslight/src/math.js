export const {sin,cos,abs,sqrt,PI,hypot,min,max,atan2,exp}=Math,TAU=PI*2
export const clamp=(x,l=0,h=1)=>min(max(x,l),h),mix=(a,b,s)=>a+(b-a)*s,
 rgb=c=>[c>>16&255,c>>8&255,c&255].map(x=>x/255)
export function random(seed){let x=seed|0;return ()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296}}
export const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export const angle=(a,b)=>atan2(b.x-a.x,b.z-a.z),turn=a=>atan2(sin(a),cos(a))
export const pos=(a)=>({x:a.x,y:a.y,z:a.z}),along=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)})
