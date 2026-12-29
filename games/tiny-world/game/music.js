// Two local modules keep the MP3 below the portal's per-file limit.
// Let the browser stream it instead of decoding a minute of stereo PCM
// into a second Web Audio buffer on a memory-constrained phone.
import sideA from './theme-a.js'
import sideB from './theme-b.js'

let track, active=false, retryAfter=0
export function pauseMusic() {
  active=false
  track?.pause()
}

export function playMusic(enabled) {
  if (!enabled || document.hidden || window.__skyloopPreviewSession?.version===1) return pauseMusic()
  active=true
  if (track && !track.paused && !track.error) return
  try {
    if (!track) {
      // The installable web build substitutes a local MP3 path and an
      // empty second half. Standalone games always carry both halves.
      track=new Audio(sideB?'data:audio/mpeg;base64,'+sideA+sideB:sideA)
      track.loop=true
      track.volume=.48
      // A system media button must not restart a game that's been paused.
      track.addEventListener('play',()=>{ if(!active || document.hidden) pauseMusic() })
    } else if (track.error) {
      // A lost connection can leave a permanent media error. A later
      // gesture can reload the same player without stacking new tracks.
      if (performance.now()<retryAfter) return
      retryAfter=performance.now()+2400
      track.load()
    }
    // A browser may withhold audio until a later trusted gesture.
    track.play()?.catch(()=>{})
  } catch { /* Gameplay is independent of codec and media support. */ }
}

window.addEventListener('pagehide',pauseMusic)
if (!sideB) window.addEventListener('online',()=>{
  if(active && track?.error) { retryAfter=0; playMusic(true) }
})
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pauseMusic() })
