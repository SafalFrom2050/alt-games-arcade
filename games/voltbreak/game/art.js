// Caelo municipal route cards. The silhouettes, line colours and stop marks correspond
// to the district's skyline and the two mid-line jobs that can run in either order.
const paint=['#ff6645','#1cb995','#ef7941','#597cf6','#b230a9','#0b94da','#fd5b88','#ffab33']
const shapes=[
 '<path d="M0 61 120 31 236 61 358 30" stroke-width="6" fill="none"/><path d="M13 43 107 20l10 3-2 8L9 58Z"/><path d="m22 44 77-19" stroke="white" stroke-dasharray="9 4" stroke-width="4"/>',
 '<g><path d="M205 92 187 35 178 55 141 28 163 72 125 64 173 102 204 106 262 58 220 72 237 34Z"/><path d="M38 91V60m282 35V40" stroke-width="5"/><circle cx="38" cy="57" r="13"/><circle cx="320" cy="36" r="17"/></g>',
 '<g fill="none" stroke-width="6"><circle cx="197" cy="51" r="37"/><path d="m171 25 52 52m0-52-52 52m26-62v72m-37-36h74"/><circle cx="27" cy="51" r="21"/></g>',
 '<path d="M160 6 198 20 203 82 155 94ZM218 26l43 17-1 52-42-15ZM93 29l45-14-8 66-49 15Z"/>',
 '<path d="M0 54 55 18l42 50 78-28L289 9l71 63" fill="none" stroke-width="2"/>'+[28,48,70,118,144,211,243,270,307,333].map((x,i)=>'<rect x="'+x+'" y="'+(27+18*Math.sin(i))+'" rx="7" width="11" height="20"/>').join(''),
 '<path d="M-5 66Q25 46 55 66T115 66T175 66T235 66T295 66T355 66M-5 53Q25 33 55 53T115 53T175 53T235 53T295 53T355 53" stroke-width="6" fill="none"/>',
 '<g fill="none" stroke-width="4"><ellipse cx="207" cy="54" rx="83" ry="33"/><ellipse cx="207" cy="48" rx="70" ry="25"/><ellipse cx="207" cy="42" rx="58" ry="18"/></g>',
 Array.from({length:13},(_,i)=>'<path d="M178 37l-4-28 7-5 6 6-4 27Z" transform="rotate('+i*27.69+' 180 46)"/>').join('')
]
export function transit(d,book){
 const stops=[[27,75],[87,75],[161,48],[161,93],[241,75],[326,75]]
 const color=paint[d],buildings=Array.from({length:18},(_,i)=>{
    const h=25+Math.round(14*Math.sin(65*i+3*d))+(i%3===0?20:0)
    return '<path d="M'+i*21+' 116v-'+h+'l5-6h11l3 6v'+h+'z"/><path d="M'+(i*21+5)+' '+(116-h)+'v'+h+'" stroke="'+color+'" stroke-width="4" stroke-dasharray="2 3"/>'
 }).join('')
 return '<svg class="transit" aria-hidden="true" viewBox="0 0 354 116" style="--local:'+color+'"><defs><linearGradient id="tint" x2=".65" y2="1"><stop stop-color="#0d224d"/><stop offset=".88" stop-color="'+color+'"/></linearGradient></defs>'+
 '<rect width="354" height="116" fill="url(#tint)"/><circle cx="280" cy="41" r="28" fill="#fff1a8"/><g fill="#fbebef" opacity=".65"><path d="m215 44 122-5-32 5-43 2zm-197-16 111-7-26 5-42 3z"/></g>'+
 '<g fill="#221d4f" stroke="#211550" opacity=".7">'+shapes[d]+'</g><g fill="#121436">'+buildings+'</g>'+
 '<path d="M27 75h60l74-27 80 27h85m-239 0 74 18 80-18" fill="none" stroke="#131234" stroke-width="10" stroke-linejoin="round"/>'+
 '<path d="M27 75h60l74-27 80 27h85m-239 0 74 18 80-18" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round"/>'+
 stops.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(book.done[d*6+i]?'#ceff28':'#181831')+'" stroke="white" stroke-width="3"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" fill="'+(book.done[d*6+i]?'#181831':'white')+'" font-size="12" font-weight="bold">'+(i+1)+'</text>').join('')+'</svg>'
}
