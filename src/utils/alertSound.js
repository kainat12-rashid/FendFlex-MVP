// Short emergency-style alert tone generated with the Web Audio API (no audio files).
// Browsers only allow audio after a user gesture, so primeAudio() must be called
// synchronously inside a click or tap. playAlertTone() can then run after async work.

let ctx = null
let current = null // { osc, gain }

const BEEPS = 6 // alternating high/low tones
const BEEP_SECONDS = 0.22
const VOLUME = 0.12

function getContext() {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  return ctx
}

export function isAudioSupported() {
  return typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext)
}

/** Call inside a user gesture so later playback is allowed. Safe to call repeatedly. */
export function primeAudio() {
  const c = getContext()
  if (c && c.state === 'suspended') c.resume().catch(() => {})
  return c
}

export function stopAlertTone() {
  if (!current) return
  const { osc, gain } = current
  current = null
  try {
    osc.stop()
  } catch {
    // Already stopped.
  }
  gain.disconnect()
}

/** Plays the tone (about 1.3 s). Returns false if Web Audio is unavailable. */
export function playAlertTone() {
  const c = getContext()
  if (!c) return false
  if (c.state === 'suspended') c.resume().catch(() => {})
  stopAlertTone()

  const gain = c.createGain()
  gain.connect(c.destination)
  const osc = c.createOscillator()
  osc.type = 'square'
  osc.connect(gain)

  const t0 = c.currentTime + 0.02
  gain.gain.setValueAtTime(0.0001, t0)
  for (let i = 0; i < BEEPS; i++) {
    const t = t0 + i * BEEP_SECONDS
    osc.frequency.setValueAtTime(i % 2 === 0 ? 988 : 659, t)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(VOLUME, t + 0.02)
    gain.gain.setValueAtTime(VOLUME, t + BEEP_SECONDS - 0.05)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + BEEP_SECONDS - 0.01)
  }
  osc.start(t0)
  osc.stop(t0 + BEEPS * BEEP_SECONDS)

  const handle = { osc, gain }
  current = handle
  osc.onended = () => {
    if (current === handle) current = null
    gain.disconnect()
  }
  return true
}
