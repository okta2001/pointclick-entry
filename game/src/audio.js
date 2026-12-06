// Every sound the game makes, synthesised with WebAudio: no audio files, no
// network, nothing to load. The context is created lazily on the first user
// gesture (browsers forbid sound before one), and every call is guarded so a
// silent browser never breaks the game.
let context = null;
let muted = false;

function ensureContext() {
  if (context !== null) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

/** Call from the first click or keypress so later sounds are allowed. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx !== null && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(frequency, seconds, type, gainValue, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  try {
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  } catch {
    // Sound is garnish: never let it stop the game.
  }
}

function noise(seconds, gainValue, filterFrequency, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  try {
    const start = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFrequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(start);
  } catch {
    // Sound is garnish: never let it stop the game.
  }
}

/** A soft click for every hotspot the player answers. */
export function playClick() {
  tone(620, 0.07, 'sine', 0.12);
}

/** The kettle pouring warm milk into a cup. */
export function playPour() {
  noise(0.7, 0.16, 900);
  tone(330, 0.5, 'sine', 0.04);
}

/** A match struck against the box. */
export function playStrike() {
  noise(0.12, 0.25, 3200);
  tone(180, 0.25, 'triangle', 0.08, 0.05);
}

/** The lantern catching: a small warm chord. */
export function playLantern() {
  tone(392, 0.5, 'sine', 0.12);
  tone(494, 0.6, 'sine', 0.1, 0.09);
  tone(587, 0.9, 'sine', 0.1, 0.18);
}

/** Miko's purr when the milk arrives. */
export function playPurr() {
  tone(58, 1.4, 'sawtooth', 0.05);
  tone(87, 1.4, 'sine', 0.05, 0.1);
}

/** A drawer sliding open. */
export function playDrawer() {
  noise(0.35, 0.12, 500);
}

/** The old radio warming up: a little keroncong-flavoured phrase. */
export function playRadio() {
  const notes = [523, 659, 784, 659, 587, 659];
  notes.forEach((frequency, index) => tone(frequency, 0.32, 'triangle', 0.07, index * 0.16));
}

/** The night bus: two-tone horn from the road. */
export function playHorn() {
  tone(370, 0.5, 'square', 0.06);
  tone(466, 0.5, 'square', 0.06, 0.05);
  tone(370, 0.7, 'square', 0.06, 0.55);
}

/** The win chord when the bus stops and Pak Darma waves. */
export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((frequency, index) => tone(frequency, 0.9, 'sine', 0.1, index * 0.14));
}
