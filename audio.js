/**
 * Procedural Web Audio Engine for Cable-Sheave Stroboscope.
 * Synthesizes music and all gameplay SFX cleanly with zero external audio files.
 */
(function (global) {
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.enabled = global.CSSG.Storage.isSoundEnabled();
      this.musicTimer = null;
      this.musicStep = 0;
      this.musicMode = "adventure"; // "adventure" | "victory"
      this.isPlayingMusic = false;
      this.lastGearTick = 0;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.55 : 0;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.24;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);
    }

    setEnabled(enabled) {
      this.enabled = Boolean(enabled);
      global.CSSG.Storage.setSoundEnabled(this.enabled);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.enabled ? 0.55 : 0, this.ctx.currentTime, 0.04);
      }
    }

    toggle() {
      this.init();
      this.setEnabled(!this.enabled);
      this.playButton();
      return this.enabled;
    }

    startMusic(mode = "adventure") {
      this.init();
      this.musicMode = mode;
      if (!this.ctx || this.isPlayingMusic) return;
      this.isPlayingMusic = true;

      // D major / Lydian alpine adventure melody & victory fanfare loop
      const adventureMelody = [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 392.0, 369.99];
      const adventureBass = [146.83, 146.83, 164.81, 196.0];
      const victoryMelody = [587.33, 659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 1174.66];
      const victoryBass = [293.66, 220.0, 246.94, 293.66];

      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const now = this.ctx.currentTime;
        const isVictory = this.musicMode === "victory";
        const melody = isVictory ? victoryMelody : adventureMelody;
        const bass = isVictory ? victoryBass : adventureBass;

        const note = melody[this.musicStep % melody.length];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = isVictory ? "triangle" : "sine";
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(isVictory ? 0.14 : 0.1, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.46);

        if (this.musicStep % 2 === 0) {
          const bFreq = bass[Math.floor(this.musicStep / 2) % bass.length];
          const bOsc = this.ctx.createOscillator();
          const bGain = this.ctx.createGain();
          bOsc.type = "triangle";
          bOsc.frequency.setValueAtTime(bFreq, now);
          bGain.gain.setValueAtTime(0.001, now);
          bGain.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          bOsc.connect(bGain);
          bGain.connect(this.musicGain);
          bOsc.start(now);
          bOsc.stop(now + 0.88);
        }

        this.musicStep++;
      }, 390);
    }

    setMusicMode(mode) {
      this.musicMode = mode;
      this.musicStep = 0;
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.isPlayingMusic = false;
    }

    _tone(freq, endFreq, duration, type = "sine", vol = 0.2, delay = 0) {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playButton() {
      this._tone(640, 880, 0.07, "triangle", 0.14);
    }

    playFlash() {
      // Crisp shutter click + stroboscope pulse
      this._tone(1320, 420, 0.09, "sawtooth", 0.18);
      this._tone(880, 1760, 0.12, "sine", 0.16, 0.015);
    }

    playFreeze(perfect = false) {
      if (perfect) {
        this._tone(587.33, 587.33, 0.18, "triangle", 0.24, 0);
        this._tone(880.0, 880.0, 0.22, "triangle", 0.24, 0.07);
        this._tone(1174.66, 1318.5, 0.34, "sine", 0.28, 0.14);
      } else {
        this._tone(523.25, 659.25, 0.16, "triangle", 0.22, 0);
        this._tone(783.99, 783.99, 0.24, "sine", 0.22, 0.08);
      }
    }

    playMisfire() {
      this._tone(240, 140, 0.2, "sawtooth", 0.2);
      this._tone(190, 110, 0.22, "square", 0.12, 0.06);
    }

    playGearTick(speedRatio = 1) {
      const nowMs = performance.now();
      const interval = Math.max(115, 340 - speedRatio * 140);
      if (nowMs - this.lastGearTick < interval) return;
      this.lastGearTick = nowMs;
      this._tone(150 + speedRatio * 55, 110, 0.035, "triangle", 0.045);
    }

    playCollision() {
      this._tone(175, 52, 0.26, "sawtooth", 0.3);
      this._tone(110, 45, 0.28, "square", 0.18, 0.03);
    }

    playGravityShift() {
      this._tone(220, 620, 0.22, "sine", 0.22);
      this._tone(440, 260, 0.28, "triangle", 0.18, 0.08);
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this._tone(n, n, 0.24, "triangle", 0.22, idx * 0.08);
      });
    }

    playVictoryFanfare() {
      const notes = [587.33, 739.99, 880.0, 1174.66, 987.77, 1174.66, 1479.98];
      notes.forEach((n, idx) => {
        this._tone(n, n * 1.01, 0.32, "triangle", 0.24, idx * 0.095);
      });
    }
  }

  global.CSSG = global.CSSG || {};
  global.CSSG.Audio = new AudioEngine();
})(window);
