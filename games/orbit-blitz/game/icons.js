const shapes={
 play:'M7 4L20 12 7 20Z',
 next:'M5 5L12 12 5 19 M13 5L20 12 13 19',
 back:'M20 12H4M11 5L4 12 11 19',
 pause:'M8 5V19 M16 5V19',
 retry:'M4 11a8 8 0 1 1 2 7M4 4v7h6',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m-6 0 6-6',
 settings:'M4 7h4m4 0h8M4 17h8m4 0h4M8 4v6m8 4v6',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9c0-4 7-4 6 0-.5 2-3 2-3 4m0 3v.4',
 team:'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20q0-6 7-6t7 6M17 4q5 3 0 7m1 3q4 1 4 6',
 cup:'M6 4h12v4q0 7-6 7T6 8ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 15v5m-4 1h8',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 bolt:'M13 2L4 14h7l-1 8 10-13h-7Z',
 pass:'M3 17Q9 5 20 9M15 3l6 6-7 5M3 21h4',
 aim:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.1',
 boot:'M4 5h7l-1 6 10 4q3 2 1 4H3v-7zM13 4l8-2m-6 6h7m-4 3 3 1',
 medal:'M5 3h5l3 5m6-5h-5l-3 5M19 15a7 7 0 1 1-14 0 7 7 0 0 1 14 0M10 15l2 2 3-4',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4',
 skip:'M5 4l11 8L5 20ZM19 4v16',
 check:'M4 12l5 5L20 6',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15',
 more:'M9 5l7 7-7 7',less:'M15 5l-7 7 7 7',
 cross:'M5 5l14 14M19 5 5 19',
 film:'M2 5h20v14H2zM9 9l6 3-6 3Z'
}
export function icon(n){
 return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='pause'?4:2.22)+'"><path d="'+shapes[n]+'"/></svg>'
}
export function logo(){return window.disc.logo}
