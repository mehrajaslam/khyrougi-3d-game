class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicEnabled = true;
    this.musicPlaying = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.intensity = 1.0;

    // Unlock WebAudio on browser gesture when running outside Android WebView
    if (typeof window !== 'undefined') {
      const unlock = () => this.ensureContext();
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  hasNativeAudio() {
    return (
      typeof window !== 'undefined' &&
      window.AndroidBridge &&
      typeof window.AndroidBridge.playClip === 'function'
    );
  }

  ensureContext() {
    if (!this.enabled && !this.musicEnabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = !!val;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.setSoundEnabled(this.enabled);
      } catch (_) {}
    }
  }

  setMusicEnabled(val) {
    this.musicEnabled = !!val;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.setMusicEnabled(this.musicEnabled);
      } catch (_) {}
    }
    if (!this.musicEnabled) {
      this.stopFightMusic();
    }
  }

  setMusicIntensity(val) {
    this.intensity = Math.max(0.8, Math.min(1.5, val));
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.setMusicIntensity(this.intensity);
      } catch (_) {}
    }
  }

  startFightMusic() {
    if (!this.musicEnabled || this.musicPlaying) return;
    if (this.hasNativeAudio()) {
      this.musicPlaying = true;
      try {
        window.AndroidBridge.startMusic();
      } catch (_) {}
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicPlaying = true;
    this.stepIndex = 0;
    const stepMs = 117;
    const bassNotes = [55, 55, 65.41, 55, 73.42, 55, 82.41, 65.41];
    const leadNotes = [220, 0, 261.63, 293.66, 329.63, 0, 392.0, 329.63, 220, 0, 293.66, 329.63, 440, 392, 329.63, 261.63];

    this.musicTimer = setInterval(() => {
      if (!this.musicPlaying || !this.musicEnabled) return;
      const c = this.ctx;
      if (!c) return;
      if (c.state === 'suspended') {
        c.resume().catch(() => {});
        return;
      }

      const now = c.currentTime;
      const step = this.stepIndex % 16;
      const vol = 0.095 * this.intensity;

      if (step % 4 === 0) {
        const kick = c.createOscillator();
        const kGain = c.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(128, now);
        kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
        kGain.gain.setValueAtTime(vol * 1.45, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        kick.connect(kGain).connect(c.destination);
        kick.start(now);
        kick.stop(now + 0.14);
      }

      if (step % 2 === 1) {
        const hat = c.createOscillator();
        const hGain = c.createGain();
        hat.type = 'square';
        hat.frequency.setValueAtTime(step % 4 === 2 ? 3200 : 5400, now);
        hGain.gain.setValueAtTime(vol * 0.16, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        hat.connect(hGain).connect(c.destination);
        hat.start(now);
        hat.stop(now + 0.04);
      }

      if (step === 4 || step === 12) {
        const snare = c.createOscillator();
        const sGain = c.createGain();
        snare.type = 'triangle';
        snare.frequency.setValueAtTime(210, now);
        snare.frequency.exponentialRampToValueAtTime(95, now + 0.08);
        sGain.gain.setValueAtTime(vol * 0.65, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        snare.connect(sGain).connect(c.destination);
        snare.start(now);
        snare.stop(now + 0.1);
      }

      if (step % 2 === 0) {
        const freq = bassNotes[(step / 2) % bassNotes.length];
        const bass = c.createOscillator();
        const bGain = c.createGain();
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(340 * this.intensity, now);
        bass.type = 'sawtooth';
        bass.frequency.setValueAtTime(freq, now);
        bGain.gain.setValueAtTime(vol * 0.55, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        bass.connect(filter).connect(bGain).connect(c.destination);
        bass.start(now);
        bass.stop(now + 0.19);
      }

      const lFreq = leadNotes[step];
      if (lFreq > 0) {
        const lead = c.createOscillator();
        const lGain = c.createGain();
        lead.type = 'triangle';
        lead.frequency.setValueAtTime(lFreq, now);
        lGain.gain.setValueAtTime(vol * 0.3, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        lead.connect(lGain).connect(c.destination);
        lead.start(now);
        lead.stop(now + 0.11);
      }

      this.stepIndex += 1;
    }, stepMs);
  }

  stopFightMusic() {
    this.musicPlaying = false;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.stopMusic();
      } catch (_) {}
    }
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playWhoosh(intensity = 0.7) {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.playClip('whoosh', Math.min(1.0, 0.55 + intensity * 0.4));
      } catch (_) {}
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.12);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  playHit(isHead = false, isBlocked = false, isTurning = false) {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      const clip = isBlocked
        ? 'hit_blocked'
        : isTurning
          ? 'hit_turning'
          : isHead
            ? 'hit_head'
            : 'hit_body';
      try {
        window.AndroidBridge.playClip(clip, isBlocked ? 0.75 : 0.98);
      } catch (_) {}
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isBlocked ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isHead ? 195 : 135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

    gain.gain.setValueAtTime(isBlocked ? 0.24 : 0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    if (!isBlocked) {
      const beep = ctx.createOscillator();
      const bgain = ctx.createGain();
      beep.type = 'sine';
      beep.frequency.setValueAtTime(isHead ? 1380 : 1020, now + 0.02);
      if (isTurning) {
        beep.frequency.setValueAtTime(1640, now + 0.07);
      }
      bgain.gain.setValueAtTime(0.19, now + 0.02);
      bgain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      beep.connect(bgain).connect(ctx.destination);
      beep.start(now + 0.02);
      beep.stop(now + 0.17);
    }
  }

  playRefereeCommand(spokenText, whistleType = 'short') {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      const wClip =
        whistleType === 'start'
          ? 'whistle_start'
          : whistleType === 'break'
            ? 'whistle_break'
            : 'whistle_end';
      try {
        window.AndroidBridge.playClip(wClip, 0.85);
        if (spokenText) {
          window.AndroidBridge.speakReferee(spokenText);
        }
      } catch (_) {}
      return;
    }

    const ctx = this.ensureContext();
    if (ctx) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (whistleType === 'start') {
        osc.frequency.setValueAtTime(2650, now);
        osc.frequency.setValueAtTime(2820, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      } else if (whistleType === 'break') {
        osc.frequency.setValueAtTime(2400, now);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      } else {
        osc.frequency.setValueAtTime(2750, now);
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      }
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }

    try {
      if (spokenText && typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.rate = 1.12;
        utter.pitch = 0.95;
        utter.volume = 0.75;
        window.speechSynthesis.speak(utter);
      }
    } catch (_) {}
  }

  playRoundBell(isEnd = false) {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.playClip(isEnd ? 'bell_end' : 'bell_start', 0.85);
      } catch (_) {}
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = isEnd ? [784, 587] : [880, 1175];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.11;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.29);
    });
  }

  playVictoryFanfare() {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.playClip('victory', 0.9);
      } catch (_) {}
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.12;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playPenaltyBuzzer() {
    if (!this.enabled) return;
    if (this.hasNativeAudio()) {
      try {
        window.AndroidBridge.playClip('buzzer', 0.85);
      } catch (_) {}
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
}

export const soundEngine = new SoundEngine();
