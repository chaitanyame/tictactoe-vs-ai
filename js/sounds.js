// Sound effects using Web Audio API — no audio files needed.

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', rampDown = true) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    if (rampDown) {
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    }
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (_) { /* audio not available */ }
}

function playSequence(notes) {
  try {
    const ctx = getCtx();
    notes.forEach(([freq, start, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur);
    });
  } catch (_) {}
}

export function playClick() {
  playTone(800, 0.06);
}

export function playWin() {
  playSequence([
    [523, 0, 0.15],    // C5
    [659, 0.12, 0.15], // E5
    [784, 0.24, 0.3],  // G5
  ]);
}

export function playLose() {
  playSequence([
    [392, 0, 0.2],     // G4
    [330, 0.18, 0.2],  // E4
    [262, 0.36, 0.4],  // C4
  ]);
}

export function playDraw() {
  playTone(440, 0.3, 'triangle');
}

export function playUndo() {
  playTone(600, 0.04);
  setTimeout(() => playTone(400, 0.04), 50);
}

export function playStart() {
  playSequence([
    [440, 0, 0.1],
    [554, 0.08, 0.1],
    [660, 0.16, 0.2],
  ]);
}
