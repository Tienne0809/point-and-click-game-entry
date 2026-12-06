// Tiny synthesised sounds, WebAudio oscillators only: no audio file is loaded,
// no network request is ever made. Every call is safe when audio is off.
let audioContext = null;

/** The shared AudioContext, created on the first user gesture. */
export function ensureAudio() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

/** One short tone: frequency, seconds, shape and volume. */
export function playTone(freq, seconds, type, volume) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type ?? 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume ?? 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** A soft click for any hotspot or inventory touch. */
export function playClick() {
  playTone(660, 0.07, 'triangle', 0.06);
}

/** A two-note chime when a puzzle step lands. */
export function playChime() {
  playTone(523, 0.16, 'sine', 0.09);
  window.setTimeout(() => playTone(784, 0.24, 'sine', 0.09), 120);
}

/** A low foghorn swell when the beacon lights and the ship is saved. */
export function playHorn() {
  playTone(196, 0.9, 'sawtooth', 0.05);
  window.setTimeout(() => playTone(262, 0.9, 'sawtooth', 0.05), 250);
}
