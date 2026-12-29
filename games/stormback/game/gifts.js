// IDs are stable archive values. Rewards are inferred from completed flights,
// so a journal from before the workshop update already owns its earned gifts.
export const gifts=[
 // name, model, coat, folds, lacquer, metal, visor, bright wake, second stream
 ['Bell courier','',0xff3022,0x981433,0xfff3d8,0xffd052,0x27cbf4,0x49efff,0xffac32],
 ['Harbor fire','salt',0x0caba3,0x105272,0xff5827,0xffcf61,0x7efeff,0xffce43,0x33ffe8],
 ['Silk blossom','orchid',0xff4183,0x9f1e63,0xffe8f3,0x72ffba,0x4de997,0xff6fb9,0x59ffc1],
 ['Cloud swift','swift',0x3560ef,0x19258b,0xeeffff,0xff9249,0x89faff,0x74faff,0x508fff],
 ['Ember crown','forge',0x3c2949,0xaf1a37,0x292147,0xff8033,0xffc336,0xff4d21,0xffc335],
 ['Ice mirror','frost',0x8871fe,0x3f4bce,0xa1fcff,0xe6bdff,0x7b52ff,0x99ffff,0xbf61ff],
 ['Pearl tide','pearl',0x087caf,0x252971,0xa78af9,0x9dffe1,0xb6f5ff,0x4affc8,0x9380ff],
 ['Golden hour','time',0x5d29bc,0x27164a,0xffb53f,0xffee84,0xbb49ed,0xffc034,0xb349ff],
 ['Dawn herald','day',0xffdf98,0xd42958,0xfb3d51,0xffc834,0xffe265,0xff6e65,0xffdf52],
 ['Star keeper','star',0x171340,0x8241cc,0x27255e,0xff94f8,0x73fffd,0x68ffef,0xff52ee]
]
export const stars=j=>Object.values(j.records).reduce((n,r)=>n+r.stars,0)
export const unlocked=(j,i)=>i===9?stars(j)===192:Number.isInteger(i)&&i>=0&&i<=8&&j.done>=8*i
export function paired(j,i){
 if(!i)return 0
 if(i===9)return 8
 let n=0
 for(let id=8*(i-1);id<8*i;id++)if(j.records[id]?.routes===3)n++
 return n
}
export function dress(g,j,i=j.look,preview=false){
 g.look=preview||unlocked(j,i)?i:0
 g.threads=paired(j,g.look)
}
const glyphs=[
 'M19 1 5 18h9l-3 13 16-19H17z',
 'M7 9h18l-1 14-8 4-8-4zm3-5h12v3H10zm4 24h4v3h-4z',
 'M16 12C4-8 4 10 11 14-7 10 4 25 12 19 0 39 19 30 16 21c6 16 20 6 5-3C37 19 32 3 20 13 31 2 17-4 16 12Z',
 'M2 4 14 9l2 7 3-7 11-5-4 8-8 5 9-2-6 6-5 8-5-8-6-6 9 2-9-5Z',
 'M15 2c2 10-8 8-5 17L5 13C0 37 31 34 27 13l-5 6Q24 8 15 2Z',
 'M16 0 20 10 29 5 25 14 32 16 25 19 28 26 20 22 16 32 13 22 4 27 8 18 0 16 8 13 4 5 13 10Z',
 'M3 17Q-2 5 8 9q1-7 8-4 7-3 8 4 10-4 5 8L19 27h-6Z',
 'M5 3h22L19 16l8 13H5l8-13Z',
 'M1 7 9 12 16 1 23 12 31 7 25 25 16 31 7 25Z',
 'M16 0 20 11 30 5 25 15 32 19 21 21 16 32 11 21 0 19 8 15 2 5 12 11Z'
]
const hex=c=>'#'+c.toString(16).padStart(6,'0')
export function badge(i){
 const a=gifts[i]
 return '<svg viewBox="-3 -3 38 38" class="badge" aria-hidden="true"><path d="'+glyphs[i]+'" fill="'+hex(a[7])+'" stroke="'+hex(a[8])+'" stroke-width="1.6"/>'+(i?'<path d="M16 10l4 6-4 6-4-6z" fill="#172446" stroke="white" stroke-width="1.2"/>':'')+'</svg>'
}
