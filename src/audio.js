// Procedural Web Audio API synthesizer + multi-pulse Android/Web haptic vibration engine

export function haptic(pattern = 20) {
  try {
    if (window.AndroidApp) {
      if (Array.isArray(pattern) && typeof window.AndroidApp.vibratePattern === 'function') {
        window.AndroidApp.vibratePattern(pattern.join(','));
        return;
      }
      if (typeof window.AndroidApp.vibrate === 'function') {
        const ms = Array.isArray(pattern) ? pattern.reduce((a, b) => a + b, 0) : pattern;
        window.AndroidApp.vibrate(ms);
        return;
      }
    }
    if (navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore
  }
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setOptions({ sfx, music }) {
    this.sfxEnabled = !!sfx;
    this.musicEnabled = !!music;
    if (!this.musicEnabled) this.stopMusic();
  }

  _tone(freq, endFreq, duration, type = 'sine', gainVal = 0.14, delay = 0) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noise(duration = 0.18, gainVal = 0.15, filterFreq = 850, delay = 0) {
    if (!this.sfxEnabled) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  playClick() {
    this._tone(560, 820, 0.055, 'triangle', 0.1);
    haptic(10);
  }

  playSwipeWhoosh() {
    this._tone(220, 620, 0.13, 'sine', 0.12);
    this._noise(0.1, 0.09, 1600);
    haptic(18);
  }

  playPop(pitchBoost = 0) {
    const base = 400 + Math.min(pitchBoost * 24, 360);
    this._tone(base, base * 1.72, 0.075, 'sine', 0.1);
    haptic(14);
  }

  playGateGood() {
    this._tone(480, 740, 0.1, 'triangle', 0.13, 0);
    this._tone(740, 1120, 0.13, 'sine', 0.12, 0.05);
    haptic([18, 20, 25]);
  }

  playGateBad() {
    this._tone(250, 115, 0.18, 'sawtooth', 0.11);
    haptic([35, 20, 35]);
  }

  playClash() {
    this._tone(210 + Math.random() * 60, 85, 0.07, 'square', 0.07);
    this._noise(0.09, 0.11, 1050);
    haptic(22);
  }

  playBridgeFill() {
    this._tone(340, 680, 0.11, 'triangle', 0.12, 0);
    this._tone(510, 1020, 0.15, 'sine', 0.12, 0.07);
    this._tone(680, 1360, 0.19, 'sine', 0.11, 0.14);
    haptic([20, 15, 30]);
  }

  playTransform() {
    this._tone(150, 480, 0.28, 'sawtooth', 0.12, 0);
    this._tone(240, 760, 0.32, 'triangle', 0.14, 0.04);
    this._noise(0.2, 0.1, 1300);
    haptic([25, 18, 40]);
  }

  playGiantStep() {
    this._tone(115, 44, 0.16, 'triangle', 0.2);
    this._noise(0.12, 0.16, 520);
    haptic([35, 15, 25]);
  }

  playWallSmash() {
    this._tone(135, 36, 0.32, 'sawtooth', 0.24);
    this._noise(0.35, 0.26, 720);
    this._tone(360, 640, 0.12, 'triangle', 0.1, 0.06);
    haptic([45, 20, 75]);
  }

  playWallFail() {
    this._tone(160, 55, 0.28, 'sawtooth', 0.22);
    this._noise(0.25, 0.22, 480);
    haptic([75, 30, 90]);
  }

  playPunch() {
    this._tone(175, 50, 0.15, 'sawtooth', 0.2);
    this._noise(0.13, 0.2, 1020);
    haptic([35, 15, 50]);
  }

  playSceneryBreak() {
    this._tone(320, 150, 0.08, 'square', 0.07);
    this._tone(820, 1220, 0.08, 'sine', 0.08, 0.03);
    haptic(12);
  }

  playCoin() {
    this._tone(988, 1319, 0.08, 'sine', 0.1, 0);
    this._tone(1319, 1760, 0.12, 'sine', 0.08, 0.045);
    haptic(12);
  }

  playRulerTick(step = 0) {
    const f = 420 + step * 55;
    this._tone(f, f * 1.15, 0.055, 'triangle', 0.09);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this._tone(n, n * 1.02, 0.24, 'triangle', 0.14, i * 0.09);
    });
    haptic([40, 25, 40, 25, 70]);
  }

  playDefeat() {
    this._tone(320, 210, 0.22, 'sawtooth', 0.13, 0);
    this._tone(210, 110, 0.36, 'sawtooth', 0.14, 0.18);
    haptic([80, 40, 90]);
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    this.init();
    const bassLine = [130.8, 130.8, 164.8, 146.8, 130.8, 130.8, 196.0, 164.8];
    const arp = [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 783.99, 1046.5];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.musicStep % bassLine.length;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(bassLine[idx], now);
      gain.gain.setValueAtTime(0.026, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);

      if (this.musicStep % 2 === 0) {
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(arp[idx], now);
        gain2.gain.setValueAtTime(0.014, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.11);
      }
      this.musicStep++;
    }, 215);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundEngine();
