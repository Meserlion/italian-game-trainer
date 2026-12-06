// Tiny synthesized sounds: no audio files needed.
let ctx = null
let enabled = localStorage.getItem('italian-trainer.sound') !== 'off'

export const soundEnabled = () => enabled
export function setSound(on) {
  enabled = on
  localStorage.setItem('italian-trainer.sound', on ? 'on' : 'off')
}

function tone(freq, dur, { type = 'sine', gain = 0.08, delay = 0, slide = 0 } = {}) {
  if (!enabled) return
  try {
    ctx ??= new AudioContext()
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (slide) osc.frequency.exponentialRampToValueAtTime(freq * slide, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  } catch {
    /* audio unavailable */
  }
}

export const sounds = {
  move: () => tone(220, 0.07, { type: 'triangle', gain: 0.12, slide: 0.6 }),
  capture: () => {
    tone(180, 0.09, { type: 'triangle', gain: 0.14, slide: 0.5 })
    tone(120, 0.08, { type: 'square', gain: 0.03, delay: 0.02 })
  },
  correct: () => {
    tone(660, 0.12, { gain: 0.06 })
    tone(880, 0.16, { gain: 0.06, delay: 0.09 })
  },
  wrong: () => tone(160, 0.22, { type: 'sawtooth', gain: 0.04, slide: 0.8 }),
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { gain: 0.05, delay: i * 0.09 })),
}

export function moveSound(san) {
  if (san.includes('x')) sounds.capture()
  else sounds.move()
}
