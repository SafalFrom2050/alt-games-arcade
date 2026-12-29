const paths={
 play:'M9 6l12 8-12 8z',
 pause:'M9 6v16m10-16v16',
 menu:'M4 6l7-2 7 2 6-2v18l-6 2-7-2-7 2zM11 4v18m7-16v18',
 sun:'M14 1v3m0 20v3M1 14h3m20 0h3M5 5l2 2m14 14 2 2M5 23l2-2M21 7l2-2M7 14a7 7 0 1 1 14 0 7 7 0 1 1-14 0',
 leaf:'M5 22C1 8 18 8 23 3q2 21-18 19zm-2 3 14-12m-7 5 1-5m3 2h4',
 gear:'M12 3h4l1 4 3 1 3-1 2 4-3 3 1 3 2 2-3 4-4-1-2 3h-4l-2-3-4 1-3-4 2-2 1-3-3-3 2-4 3 1 3-1zM10 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 back:'M13 5 4 14l9 9M5 14h19',
 sound:'M4 11h5l6-6v18l-6-6H4zM19 10q4 4 0 8M22 6q7 8 0 16',
 muted:'M4 11h5l6-6v18l-6-6H4zM19 11l6 6m0-6-6 6',
 cut:'M4 24 17 11M6 18l4 4M9 14q-2-12 15-11-1 13-8 16 4-6 3-11-7 0-10 6Z',
 dash:'M3 12h7L7 8h10l-4-5 12 9-13 13 3-7H5l6-3zm-1 6h1',
 song:'M7 20V8l13-4v13M7 8l13-4M7 12l13-4M7 20q0 5-5 3-3-4 5-5m13-1q0 5-5 3-3-4 5-5M4 4v4M2 6h4',
 ride:'M6 23l5-10-6 3Q2 12 8 8l1-5 4 4q10-1 11 16M10 8Q3 8 3 3q5 0 7 5m4 0q4-6 9-4-2 6-8 5M8 11h1m1 12q5-3 6-9',
 dew:'M14 2Q1 17 9 23q5 4 10 0 8-6-5-21zM10 17q0 3 3 4',
 heart:'M14 25 3 14C-1 4 10 1 14 8 18 1 29 4 25 14z',
 help:'M10 10c0-7 10-7 10-1 0 4-6 4-6 9m0 4v1',
 book:'M14 7q-6-4-11-2v17q5-2 11 2 6-4 11-2V5q-5-2-11 2v17',
 check:'M4 13l6 7L24 6',
 close:'M6 6l16 16M22 6 6 22',
 home:'M2 13 14 3l12 10M6 11v13h6v-8h4v8h6V11',
 star:'M14 2q1 10 12 12-10 2-12 12Q11 16 2 14q10-2 12-12Z',
 replay:'M7 8a10 10 0 1 1-3 10M7 3v6h6',
 paw:'M6 21q0-4 8-9 8 5 8 9-2 5-8 2-6 3-8-2ZM5 10a2 3 0 1 1 .1 0M14 7a2 3 0 1 1 .1 0M23 10a2 3 0 1 1 .1 0'
}
export function icon(n){return `<svg aria-hidden="true" viewBox="0 0 28 28" class="icon `+n+`"><path d="`+paths[n]+`"/></svg>`}
export const logo=`<h1 class="logo"><span class="sr">Emberwild</span><div aria-hidden="true">${window.files.logo}</div><span class="subtitle">The borrowed day</span></h1>`
