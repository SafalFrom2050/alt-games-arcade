// Skyloop mobile runtime v1
/** Resize a CSS-sized 2D canvas and return the logical viewport in CSS pixels. */
export function fitCanvas(canvas, context) {
  const bounds = canvas.getBoundingClientRect();
  const width = Math.max(1, bounds.width);
  const height = Math.max(1, bounds.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height, dpr };
}

/** Connect one CSS touch-action: none control to a held action. Returns cleanup. */
export function bindHold(element, onHeld) {
  const pointers = new Set();
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  function release(event) {
    if (pointers.delete(event.pointerId) && pointers.size === 0) onHeld(false);
  }
  function clear() {
    if (pointers.size === 0) return;
    pointers.clear();
    onHeld(false);
  }
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    element.setPointerCapture(event.pointerId);
    pointers.add(event.pointerId);
    if (pointers.size === 1) onHeld(true);
  }, options);
  element.addEventListener('pointerup', release, options);
  element.addEventListener('pointercancel', release, options);
  element.addEventListener('lostpointercapture', release, options);
  window.addEventListener('blur', clear, options);
  return () => {
    listeners.abort();
    clear();
  };
}

/** Create synthesized effects. Unlock from a real user gesture before playing tones. */
export function createGameAudio() {
  let audio;
  return {
    async unlock() {
      if (window.__skyloopPreviewSession?.version === 1) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        audio ??= new Audio();
        if (audio.state === 'suspended') await audio.resume();
      } catch {
        audio = undefined;
      }
    },
    tone(frequency, duration = 0.12, volume = 0.08) {
      if (audio?.state !== 'running') return;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, now);
      gain.gain.linearRampToValueAtTime(0, now + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(now);
      oscillator.stop(now + duration);
    },
  };
}

/** Resolve to a decoded image or null within the given budget. Draw a fallback for null. */
export function loadSprite(path, timeoutMs = 2500) {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => finish(null), timeoutMs);
    function finish(result) {
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    }
    image.onload = () => {
      if (typeof image.decode !== 'function') {
        finish(image);
        return;
      }
      image.decode().then(() => finish(image), () => finish(null));
    };
    image.onerror = () => finish(null);
    image.src = path;
  });
}

// Skyloop game engine v1 {"engine":"javascript","version":null}
