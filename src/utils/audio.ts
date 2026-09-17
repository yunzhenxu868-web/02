/**
 * Web Audio API Sound Generator for classroom interactions.
 * Zero external dependencies, zero latency, guaranteed browser compatibility.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a crisp mechanical/digital tick sound during name rolling.
 */
export function playTick(pitch: number = 600, volume: number = 0.5): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.4, ctx.currentTime + 0.04);

    const masterVol = Math.max(0, Math.min(1, volume)) * 0.25;
    gain.gain.setValueAtTime(masterVol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.debug('Audio playback error', e);
  }
}

/**
 * Play a low suspense drum roll or whoosh accent.
 */
export function playSuspenseAccent(volume: number = 0.5): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.15);

    const masterVol = Math.max(0, Math.min(1, volume)) * 0.3;
    gain.gain.setValueAtTime(masterVol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.16);
  } catch (e) {
    console.debug('Audio playback error', e);
  }
}

/**
 * Play a cheerful fanfare/celebration chord when a student is selected.
 */
export function playWinnerCelebration(volume: number = 0.5): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const masterVol = Math.max(0, Math.min(1, volume)) * 0.35;
    // Major chord arpeggio: C5 (523.25), E5 (659.25), G5 (783.99), C6 (1046.50)
    const notes = [
      { freq: 523.25, time: 0.00, dur: 0.15 },
      { freq: 659.25, time: 0.08, dur: 0.15 },
      { freq: 783.99, time: 0.16, dur: 0.20 },
      { freq: 1046.50, time: 0.26, dur: 0.65 },
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + time);

      gain.gain.setValueAtTime(0, ctx.currentTime + time);
      gain.gain.linearRampToValueAtTime(masterVol, ctx.currentTime + time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + time);
      osc.stop(ctx.currentTime + time + dur + 0.05);
    });

    // Add a warm harmonic shimmer
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'triangle';
    chimeOsc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.28); // E6
    chimeGain.gain.setValueAtTime(0, ctx.currentTime + 0.28);
    chimeGain.gain.linearRampToValueAtTime(masterVol * 0.6, ctx.currentTime + 0.32);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.95);

    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);

    chimeOsc.start(ctx.currentTime + 0.28);
    chimeOsc.stop(ctx.currentTime + 1.0);
  } catch (e) {
    console.debug('Audio playback error', e);
  }
}

/**
 * Play a soft shuffling sound for grouping.
 */
export function playShuffleSound(volume: number = 0.5): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    for (let i = 0; i < 4; i++) {
      const timeOffset = i * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300 + Math.random() * 200, ctx.currentTime + timeOffset);

      gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + timeOffset);
      osc.stop(ctx.currentTime + timeOffset + 0.05);
    }
  } catch (e) {
    console.debug('Audio playback error', e);
  }
}
