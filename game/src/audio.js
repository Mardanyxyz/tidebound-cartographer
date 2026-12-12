// Tiny WebAudio synth — no audio files, everything is oscillators.
// A low sea-wind pad under card whooshes, hits and the Crosscurrent chime.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    startPad();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (muted || !ensureCtx()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function startPad() {
  // Two detuned triangles through a slow filter: harbour wind and water.
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const amp = ctx.createGain();
  amp.gain.value = 0.018;
  for (const freq of [98, 147, 196.5]) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  const lfoAmp = ctx.createGain();
  lfo.frequency.value = 0.07;
  lfoAmp.gain.value = 180;
  lfo.connect(lfoAmp).connect(filter.frequency);
  lfo.start();
  filter.connect(amp).connect(ctx.destination);
}

export const sfx = {
  play() { tone(520, 0.16, "sine", 0.05, 880); },
  hit() { tone(160, 0.18, "square", 0.05, 70); },
  block() { tone(240, 0.14, "triangle", 0.06, 180); },
  combo() { tone(660, 0.22, "sine", 0.07); tone(990, 0.3, "sine", 0.07, null, 0.09); },
  hurt() { tone(220, 0.25, "sawtooth", 0.045, 110); },
  coin() { tone(1320, 0.12, "square", 0.03); tone(1760, 0.18, "square", 0.03, null, 0.07); },
  turn() { tone(392, 0.15, "triangle", 0.04, 523); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, "triangle", 0.07, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, "triangle", 0.07, null, i * 0.18)); },
  click() { tone(740, 0.07, "sine", 0.035); },
};
