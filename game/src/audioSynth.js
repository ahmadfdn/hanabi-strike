// Procedural Web Audio API synthesizer for HANABI STRIKE.
// Generates pentatonic koto shots, taiko drums, crackling fireworks, thunder, and arcade chimes offline.

const YO_SCALE_HZ = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function createAudioSynth() {
  let ctx = null;
  let noiseBuffer = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
        noiseBuffer = buildNoiseBuffer(ctx);
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function buildNoiseBuffer(audioCtx) {
    const length = Math.floor(audioCtx.sampleRate * 0.8);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 0x51a7f319;
    for (let i = 0; i < length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = (seed / 0xffffffff) * 2 - 1;
    }
    return buffer;
  }

  function playTone(freqStart, freqEnd, duration, type, peakGain, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playNoiseBurst(duration, cutoffHz, q, peakGain, delay = 0) {
    const ac = ensureContext();
    if (!ac || !noiseBuffer) return;
    const t0 = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffHz, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, cutoffHz * 0.25), t0 + duration);
    filter.Q.setValueAtTime(q, t0);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },

    setMuted(nextMuted) {
      muted = Boolean(nextMuted);
    },

    isMuted() {
      return muted;
    },

    playShot(chainLevel = 1) {
      const pitchBoost = Math.min(220, (chainLevel - 1) * 18);
      playTone(620 + pitchBoost, 280 + pitchBoost * 0.5, 0.075, 'triangle', 0.055);
      playTone(1240 + pitchBoost, 760, 0.04, 'sine', 0.025);
    },

    playBeamPulse() {
      playTone(310, 620, 0.14, 'sawtooth', 0.045);
      playTone(880, 1180, 0.11, 'sine', 0.03);
    },

    playHit(isBoss = false) {
      playTone(isBoss ? 220 : 340, isBoss ? 110 : 180, 0.06, 'square', 0.045);
    },

    playKill(chainLevel = 1, isHeavy = false) {
      // Deep taiko thump + crisp firework crackle + pentatonic chime
      playTone(isHeavy ? 135 : 175, 48, isHeavy ? 0.24 : 0.15, 'sine', isHeavy ? 0.16 : 0.11);
      playNoiseBurst(isHeavy ? 0.28 : 0.16, isHeavy ? 1400 : 2100, 1.4, isHeavy ? 0.11 : 0.075);
      const noteIdx = Math.min(YO_SCALE_HZ.length - 1, Math.max(0, chainLevel - 1));
      const chimeHz = YO_SCALE_HZ[noteIdx];
      playTone(chimeHz, chimeHz * 1.01, 0.18, 'triangle', 0.055, 0.02);
    },

    playHanabiBurst() {
      // Resonant festival mortar launch + grand blooming crackle chord
      playTone(140, 36, 0.45, 'sine', 0.22);
      playNoiseBurst(0.55, 1900, 0.9, 0.16);
      playNoiseBurst(0.38, 3600, 2.2, 0.1, 0.08);
      [587.33, 783.99, 880.0, 1174.66].forEach((hz, idx) => {
        playTone(hz, hz * 1.02, 0.28, 'triangle', 0.05, idx * 0.035);
      });
    },

    playPickup(chainLevel = 1) {
      const hz = YO_SCALE_HZ[Math.min(YO_SCALE_HZ.length - 1, chainLevel % YO_SCALE_HZ.length)];
      playTone(hz * 1.5, hz * 2.0, 0.09, 'sine', 0.04);
    },

    playThunderBoss() {
      playTone(115, 38, 0.36, 'sawtooth', 0.13);
      playNoiseBurst(0.42, 900, 0.8, 0.14);
    },

    playPlayerHit() {
      playTone(210, 62, 0.28, 'sawtooth', 0.16);
      playNoiseBurst(0.24, 700, 1.2, 0.12);
    },

    playCredit() {
      playTone(783.99, 783.99, 0.09, 'square', 0.06, 0);
      playTone(1046.5, 1046.5, 0.18, 'square', 0.065, 0.085);
    },

    playGameOver() {
      const notes = [587.33, 523.25, 440.0, 329.63, 293.66];
      notes.forEach((hz, idx) => {
        playTone(hz, hz * 0.96, 0.28, 'triangle', 0.08, idx * 0.11);
      });
      playTone(110, 52, 0.65, 'sine', 0.15, 0.44);
    },
  };
}
