const paths={
 sonar:'M12 12h.1 M6 6a8.5 8.5 0 0 0 0 12 M18 6a8.5 8.5 0 0 1 0 12 M3.3 3.3a12.2 12.2 0 0 0 0 17.4 M20.7 3.3a12.2 12.2 0 0 1 0 17.4 M10 10a2.83 2.83 0 1 0 4 4a2.83 2.83 0 1 0 -4 -4',
 light:'M2 9h7l5-4v14l-5-4H2zM18 9l3-2M18 12h4M18 15l3 2',
 tow:'M10 12a5 5 0 0 1 1-5l4-4a4 4 0 0 1 6 6l-4 4M14 12a5 5 0 0 1-1 5l-4 4a4 4 0 0 1-6-6l4-4M8 16l8-8',
 boost:'M4 19l8-7 8 7M4 12l8-7 8 7',
 pause:'M8 5v14M16 5v14',
 compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 16l2.2-5.8L16 8l-2.2 5.8z',
 map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 4v14M16 6v14',
 up:'M5 14l7-7 7 7',down:'M5 10l7 7 7-7',
 back:'M20 12H4l7-7M4 12l7 7',
 right:'M4 12h16l-7-7m7 7l-7 7',
 gear:'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 wave:'M2 9h4l5-4v14l-5-4H2zM15 8q5 4 0 8M18 4q8 8 0 16',
 mute:'M2 9h4l5-4v14l-5-4H2zM16 9l6 6M16 15l6-6',
 crew:'M16 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 20a8 6 0 0 1 16 0',
 lock:'M6 10h12v10H6zM8 10V7a4 4 0 1 1 8 0v3',
 check:'M4 12l5 5L20 6',
 gem:'M12 2l8 10-8 10-8-10zM4 12h16M12 2v20',
 star:'M12 2l2.6 6.6L22 10l-5.4 5 1.5 7-6.1-3.9L5.9 22l1.5-7L2 10l7.4-1.4z',
 air:'M14 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 eye:'M2 12Q12-2 22 12 12 26 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 warning:'M12 2l10 18H2zM12 9v4m0 3v.1',
 home:'M2 12l10-9 10 9M5 10v10h14V10M10 19v-5h4v5',
 restart:'M5 6a9 9 0 1 1-1 11M5 2v6h6',
 helm:'M5 7q7-7 14 0l2 9q-9 10-18 0zM6 13q6 5 12 0M9 11h6',
 guide:'M3 5Q8 3 12 6q4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',
 focus:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
export const icon=(n,w=22)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="'+(n==='pause'?4:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
import title from '../art/title.svg'
export const titleMark=title.replace('<svg ','<svg class="mark" aria-label="Abysslight" role="img" ')
