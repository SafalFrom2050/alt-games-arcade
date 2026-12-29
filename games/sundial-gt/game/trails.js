// The south coast backroads. World coordinates, widths and crest heights
// are in metres. The junctions are shared knots in the island road graph.
export const trails=[
 {
  name:'Suncrest Ridge', start:'Sun Terrace', end:'South pass',
  way:[[317,-277],[288,-276.5],[256,-276],[214,-276],[200,-280],[171,-284],
    [150,-274],[134,-245],[112,-220],[85,-216],[63,-229],[63,-248],[77,-272],[70,-285],[52,-293]],
  width:4.6,
  jumps:[[256,-276,2.45]],
  bends:[[150,-274,48],[112,-220,49],[63,-229,36],[77,-272,33]],
  rollers:[[172,-284,.48],[158,-280,.6],[145,-267,.44],[98,-216,.54],[82,-217,.39]],
  fork:[[214,-276],[207,-255],[222,-238],[245,-224],[263,-222],[281,-239],[288,-276.5]],
  hideaway:[245,-224,'Balloon Grove'],
  clue:'Take the teal flags to the right after the jump.',
  note:'The balloon crews camp above Sun Terrace.'
 },
 {
  name:'Cinder Gorge', start:'South pass', end:'Red Quarry',
  way:[[52,-293],[28,-294.15],[4,-295.8],[-24,-296],[-55,-296],[-79,-286],[-82,-268],
    [-66,-248],[-47,-237],[-28,-211],[-29,-179],[-55,-151],[-94,-153],
    [-120,-176],[-124,-200],[-124,-232],[-134,-255],[-173,-268],[-219,-258],[-244,-265],[-265,-262]],
  width:4.15,
  jumps:[[-12,-296,2.65],[-124,-200,2.08]],
  bends:[[-79,-286,36],[-28,-211,54],[-55,-151,50],[-120,-176,48],[-134,-255,42],[-219,-258,52]],
  rollers:[[-75,-258,.57],[-59,-243,.42],[-40,-230,.51],[-53,-153,.45],[-68,-149,.62],
    [-187,-266,.47],[-202,-261,.56],[-217,-258,.44]],
  fork:[[-47,-237],[-65,-230],[-75,-212],[-75,-200],[-74,-177],[-55,-151]],
  hideaway:[-75,-200,'Prism Hollow'],
  clue:'Look left for teal flags in the bend between jumps.',
  note:'A vein of blue crystal runs beneath the gorge.'
 }
]
