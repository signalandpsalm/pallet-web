// Lightweight Web Audio API retro SFX & 7-Track Synth Jukebox (no external audio files needed)

const VOLUME_STORAGE_KEY = 'palletweb_music_vol';
const AUTO_BGM_STORAGE_KEY = 'palletweb_auto_bgm';
const DEFAULT_MUSIC_VOLUME = 0.65;

export const MUSIC_TRACKS = [
  { id: 'town', title: 'Pallet Breeze', zone: 'Town Square', bpm: 108, accent: '#22c55e' },
  { id: 'wilderness', title: 'Whispering Pines', zone: 'Wilderness', bpm: 100, accent: '#10b981' },
  { id: 'arcade', title: '8-Bit Neon Pulse', zone: 'Arcade Hut', bpm: 132, accent: '#a855f7' },
  { id: 'harbor', title: 'Starlight Harbor', zone: 'Starlight Harbor', bpm: 94, accent: '#0ea5e9' },
  { id: 'lofi', title: 'Observatory Lo-Fi', zone: 'Sky Observatory', bpm: 100, accent: '#818cf8' },
  { id: 'aero', title: 'Frutiger Aero Dreams', zone: 'Frutiger Aero', bpm: 130, accent: '#06b6d4' },
  { id: 'cyber', title: 'Neon Overdrive', zone: 'Cyberpunk District', bpm: 124, accent: '#ec4899' },
];

const TRACK_CUTOFFS = {
  town: 1400,
  wilderness: 1200,
  arcade: 2200,
  harbor: 1350,
  lofi: 780,
  aero: 1800,
  cyber: 2400,
};

// Town Square: 8-bit chiptune Cmaj7 -> Am7 -> Fmaj7 -> G7
const TOWN_PROGRESSION = [
  // Cmaj7
  { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] },
  // Am7
  { bass: 55.0, chord: [110.0, 164.81, 196.0, 261.63] },
  // Fmaj7
  { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63] },
  // G7
  { bass: 98.0, chord: [196.0, 246.94, 293.66, 349.23] },
];

const TOWN_MELODY_STEPS = {
  0: [523.25, 659.25],
  1: [783.99],
  2: [659.25, 587.33],
  3: [523.25],
  4: [440.0, 523.25],
  5: [659.25],
  6: [587.33, 523.25],
  7: [493.88],
  8: [523.25, 698.46],
  9: [880.0],
  10: [783.99, 698.46],
  11: [659.25],
  12: [587.33, 659.25],
  13: [783.99],
  14: [659.25, 587.33],
  15: [523.25],
};

// Wilderness: Em9 -> Cmaj7 -> Gmaj7 -> Dadd9
const WILDERNESS_PROGRESSION = [
  // Em9
  { bass: 82.41, chord: [164.81, 196.0, 246.94, 369.99] },
  // Cmaj7
  { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] },
  // Gmaj7
  { bass: 98.0, chord: [196.0, 246.94, 293.66, 369.99] },
  // Dadd9
  { bass: 73.42, chord: [146.83, 220.0, 293.66, 329.63] },
];

const WILDERNESS_FLUTE_STEPS = {
  0: 659.25,
  2: 739.99,
  4: 783.99,
  6: 659.25,
  8: 587.33,
  10: 739.99,
  12: 880.0,
  14: 739.99,
};

// Arcade Hut: retro synthwave Am -> F -> C -> G
const ARCADE_PROGRESSION = [
  // Am
  { bass: 110.0, chord: [220.0, 261.63, 329.63] },
  // F
  { bass: 87.31, chord: [174.61, 220.0, 261.63] },
  // C
  { bass: 130.81, chord: [261.63, 329.63, 392.0] },
  // G
  { bass: 98.0, chord: [196.0, 246.94, 293.66] },
];

// Starlight Harbor: coastal waltz/bossa Gmaj7 -> Em7 -> Am7 -> D9
const HARBOR_PROGRESSION = [
  // Gmaj7
  { bass: 98.0, chord: [196.0, 246.94, 293.66, 369.99] },
  // Em7
  { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66] },
  // Am7
  { bass: 110.0, chord: [220.0, 261.63, 329.63, 392.0] },
  // D9
  { bass: 73.42, chord: [146.83, 220.0, 261.63, 329.63] },
];

const HARBOR_BELL_STEPS = {
  0: 783.99,
  2: 659.25,
  3: 739.99,
  5: 587.33,
  7: 659.25,
  8: 783.99,
  10: 880.0,
  12: 739.99,
  14: 659.25,
};

const LOFI_PROGRESSION = [
  // Fmaj7
  { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63] },
  // Em7
  { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66] },
  // Dm9
  { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63] },
  // Cmaj7
  { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] },
];

const LOFI_MELODY_STEPS = {
  1: 659.25, // E5
  3: 587.33, // D5
  6: 523.25, // C5
  7: 493.88, // B4
  9: 659.25, // E5
  11: 783.99, // G5
  13: 523.25, // C5
  15: 440.0, // A4
};

// Frutiger Aero / Wii-plaza progression: Dmaj9 -> Bm9 -> Gmaj7 -> A13
const AERO_PROGRESSION = [
  // Dmaj9
  { bass: 73.42, chord: [146.83, 220.0, 277.18, 329.63, 369.99] },
  // Bm9
  { bass: 123.47, chord: [146.83, 185.0, 220.0, 277.18, 246.94] },
  // Gmaj7
  { bass: 98.0, chord: [196.0, 246.94, 293.66, 369.99] },
  // A13
  { bass: 110.0, chord: [196.0, 246.94, 277.18, 329.63, 369.99] },
];

// Bright glass bell arpeggio pattern across 16 steps
const AERO_ARP_STEPS = {
  0: 587.33, // D5
  1: 739.99, // F#5
  2: 880.0, // A5
  3: 659.25, // E5
  4: 554.37, // C#5
  5: 739.99, // F#5
  6: 987.77, // B5
  7: 880.0, // A5
  8: 587.33, // D5
  9: 739.99, // F#5
  10: 987.77, // B5
  11: 1174.66, // D6
  12: 659.25, // E5
  13: 880.0, // A5
  14: 739.99, // F#5
  15: 659.25, // E5
};

// Cyberpunk District: dark synthwave Cm -> Ab -> Bb -> Gm
const CYBER_PROGRESSION = [
  // Cm
  { bass: 65.41, chord: [130.81, 155.56, 196.0, 261.63] },
  // Ab
  { bass: 103.83, chord: [155.56, 207.65, 261.63, 311.13] },
  // Bb
  { bass: 116.54, chord: [174.61, 233.08, 293.66, 349.23] },
  // Gm
  { bass: 98.0, chord: [146.83, 196.0, 233.08, 293.66] },
];

// Pulsing 16-step neon synthwave arpeggio (C minor)
const CYBER_ARP_STEPS = {
  0: 523.25, // C5
  1: 622.25, // Eb5
  2: 783.99, // G5
  3: 622.25, // Eb5
  4: 415.3, // Ab4
  5: 523.25, // C5
  6: 622.25, // Eb5
  7: 830.61, // Ab5
  8: 466.16, // Bb4
  9: 587.33, // D5
  10: 698.46, // F5
  11: 932.33, // Bb5
  12: 392.0, // G4
  13: 587.33, // D5
  14: 783.99, // G5
  15: 622.25, // Eb5
};

function clamp01(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_MUSIC_VOLUME;
  return Math.max(0, Math.min(1, n));
}

function readStorage(key) {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      return localStorage.getItem(key);
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function writeStorage(key, value) {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(key, String(value));
    }
  } catch {
    // Ignore storage access errors
  }
}

class RetroAudio {
  constructor() {
    this.enabled = false;
    this.muted = false;
    this.ctx = null;
    this._musicPlaying = false;
    this._musicTrack = null;
    this._musicTimer = null;
    this._musicNodes = new Set();
    this._musicBus = null;
    this._musicFilter = null;
    this._musicStep = 0;

    const storedVol = readStorage(VOLUME_STORAGE_KEY);
    this._musicVolume = storedVol !== null ? clamp01(storedVol) : DEFAULT_MUSIC_VOLUME;

    const storedAuto = readStorage(AUTO_BGM_STORAGE_KEY);
    this._autoZoneMusic = storedAuto === '1' || storedAuto === 'true';
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureCtx();
      this.playBlip(660, 0.06);
    }
    return this.enabled;
  }

  ensureCtx() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _playTone({
    freqStart,
    freqEnd = null,
    duration = 0.08,
    type = 'square',
    gainVal = 0.05,
    delay = 0,
    allowWhenMusic = false,
  }) {
    const canPlay = allowWhenMusic ? (this.enabled || this._musicPlaying) && !this.muted : this.enabled && !this.muted;
    if (!canPlay || !(freqStart > 0) || !(duration > 0)) return;
    try {
      this.ensureCtx();
      if (!this.ctx) return;

      const t0 = (this.ctx.currentTime ?? 0) + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd !== null && freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + duration);
      }

      gain.gain.setValueAtTime(Math.max(gainVal, 0.001), t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.005);
    } catch {
      // Ignore Web Audio errors when audio context is blocked or unavailable
    }
  }

  playBlip(freq = 520, duration = 0.06, type = 'square', gainVal = 0.05) {
    this._playTone({ freqStart: freq, duration, type, gainVal });
  }

  playNote(freq, duration = 0.12, type = 'triangle', gainVal = 0.06) {
    this._playTone({
      freqStart: freq,
      duration,
      type,
      gainVal,
      allowWhenMusic: true,
    });
  }

  playHeartChime(levelUp = false) {
    if (!this.enabled || this.muted) return;
    const notes = levelUp ? [523.25, 659.25, 783.99, 987.77, 1046.5] : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      this._playTone({
        freqStart: freq,
        duration: i === notes.length - 1 ? 0.22 : 0.14,
        type: i % 2 === 0 ? 'sine' : 'triangle',
        gainVal: 0.045,
        delay: i * 0.05,
      });
    });
  }

  playDoor() {
    if (!this.enabled) return;
    this._playTone({ freqStart: 440, duration: 0.07, type: 'triangle', gainVal: 0.07, delay: 0 });
    this._playTone({ freqStart: 660, duration: 0.1, type: 'triangle', gainVal: 0.07, delay: 0.065 });
  }

  playDialogue() {
    this.playBlip(740, 0.04, 'square', 0.035);
  }

  playClose() {
    this.playBlip(340, 0.06, 'triangle', 0.05);
  }

  playPickup() {
    if (!this.enabled) return;
    this._playTone({ freqStart: 660, duration: 0.06, type: 'square', gainVal: 0.045, delay: 0 });
    this._playTone({ freqStart: 990, duration: 0.09, type: 'square', gainVal: 0.045, delay: 0.055 });
  }

  playShoot() {
    this._playTone({ freqStart: 920, freqEnd: 240, duration: 0.08, type: 'square', gainVal: 0.04 });
  }

  playHit() {
    this._playTone({ freqStart: 210, freqEnd: 65, duration: 0.12, type: 'sawtooth', gainVal: 0.055 });
  }

  playJump() {
    this._playTone({ freqStart: 250, freqEnd: 590, duration: 0.1, type: 'square', gainVal: 0.04 });
  }

  playGameOver() {
    if (!this.enabled) return;
    const notes = [440, 392, 349, 247];
    notes.forEach((freq, i) => {
      this._playTone({
        freqStart: freq,
        duration: i === notes.length - 1 ? 0.24 : 0.11,
        type: 'sawtooth',
        gainVal: 0.05,
        delay: i * 0.11,
      });
    });
  }

  playWin() {
    if (!this.enabled) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, i) => {
      this._playTone({
        freqStart: freq,
        duration: i === notes.length - 1 ? 0.22 : 0.09,
        type: 'square',
        gainVal: 0.05,
        delay: i * 0.085,
      });
    });
  }

  playStep() {
    this._playTone({ freqStart: 155, freqEnd: 110, duration: 0.03, type: 'triangle', gainVal: 0.025 });
  }

  playBubblePop() {
    if (!this.enabled || this.muted) return;
    this._playTone({ freqStart: 480, freqEnd: 1280, duration: 0.065, type: 'sine', gainVal: 0.06 });
    this._playTone({ freqStart: 960, freqEnd: 1640, duration: 0.045, type: 'triangle', gainVal: 0.035, delay: 0.025 });
  }

  playCyberZap() {
    if (!this.enabled || this.muted) return;
    this._playTone({ freqStart: 1420, freqEnd: 220, duration: 0.085, type: 'sawtooth', gainVal: 0.045 });
    this._playTone({ freqStart: 2100, freqEnd: 480, duration: 0.06, type: 'triangle', gainVal: 0.03, delay: 0.015 });
  }

  isMusicPlaying() {
    return Boolean(this._musicPlaying);
  }

  getMusicTrack() {
    return this._musicPlaying ? this._musicTrack : null;
  }

  setMusicVolume(vol) {
    const clamped = clamp01(vol);
    this._musicVolume = clamped;
    writeStorage(VOLUME_STORAGE_KEY, clamped.toFixed(3));
    if (this._musicBus && this.ctx) {
      try {
        this._musicBus.gain.setValueAtTime(this.muted ? 0 : 0.22 * clamped, this.ctx.currentTime ?? 0);
      } catch {
        // Ignore gain update errors
      }
    }
    return clamped;
  }

  getMusicVolume() {
    return this._musicVolume;
  }

  setAutoZoneMusic(enabled) {
    this._autoZoneMusic = Boolean(enabled);
    writeStorage(AUTO_BGM_STORAGE_KEY, this._autoZoneMusic ? '1' : '0');
    return this._autoZoneMusic;
  }

  isAutoZoneMusic() {
    return Boolean(this._autoZoneMusic);
  }

  _findTrack(trackId) {
    return MUSIC_TRACKS.find((t) => t.id === trackId) || null;
  }

  _ensureMusicBus() {
    if (!this.ctx) return false;
    const now = this.ctx.currentTime ?? 0;
    const cutoff = TRACK_CUTOFFS[this._musicTrack] ?? 780;
    const targetGain = this.muted ? 0 : 0.22 * this._musicVolume;
    if (!this._musicFilter || !this._musicBus) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, now);
      filter.Q.setValueAtTime(0.7, now);

      const bus = this.ctx.createGain();
      bus.gain.setValueAtTime(targetGain, now);

      filter.connect(bus);
      bus.connect(this.ctx.destination);

      this._musicFilter = filter;
      this._musicBus = bus;
    } else {
      this._musicFilter.frequency.setValueAtTime(cutoff, now);
      this._musicBus.gain.setValueAtTime(targetGain, now);
    }
    return true;
  }

  _scheduleMusicVoice({ freq, freqEnd = null, duration, type = 'triangle', gainVal = 0.04, attack = 0.04, delay = 0, detune = 0 }) {
    if (!this.ctx || !this._musicFilter) return;
    const t0 = (this.ctx.currentTime ?? 0) + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null && freqEnd > 0 && typeof osc.frequency.exponentialRampToValueAtTime === 'function') {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + duration);
    }
    if (detune && osc.detune && typeof osc.detune.setValueAtTime === 'function') {
      osc.detune.setValueAtTime(detune, t0);
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(Math.max(gainVal, 0.001), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(this._musicFilter);

    this._musicNodes.add(osc);
    this._musicNodes.add(gain);

    osc.onended = () => {
      this._musicNodes.delete(osc);
      this._musicNodes.delete(gain);
      try {
        osc.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      try {
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };

    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  _playMusicStep() {
    if (!this._musicPlaying) return;
    const step = this._musicStep % 16;
    this._musicStep += 1;
    const trackId = this._musicTrack || 'lofi';
    const trackMeta = this._findTrack(trackId) || MUSIC_TRACKS[4];
    const stepSec = 60 / trackMeta.bpm;

    try {
      if (this.muted) {
        if (this._musicBus && this.ctx) {
          this._musicBus.gain.setValueAtTime(0, this.ctx.currentTime ?? 0);
        }
        return;
      }

      this.ensureCtx();
      if (!this.ctx || !this._ensureMusicBus()) return;

      const barIdx = Math.floor(step / 4);

      if (trackId === 'town') {
        const bar = TOWN_PROGRESSION[barIdx % TOWN_PROGRESSION.length];
        if (step % 4 === 0) {
          bar.chord.forEach((freq, idx) => {
            this._scheduleMusicVoice({
              freq,
              duration: stepSec * 3.6,
              type: 'triangle',
              gainVal: 0.022,
              attack: 0.05,
              delay: idx * 0.02,
            });
          });
        }
        this._scheduleMusicVoice({
          freq: step % 2 === 0 ? bar.bass : bar.bass * 1.5,
          duration: stepSec * 0.85,
          type: 'triangle',
          gainVal: 0.055,
          attack: 0.015,
        });
        const notes = TOWN_MELODY_STEPS[step];
        if (notes) {
          notes.forEach((freq, i) => {
            this._scheduleMusicVoice({
              freq,
              duration: notes.length > 1 ? stepSec * 0.42 : stepSec * 0.78,
              type: 'square',
              gainVal: 0.028,
              attack: 0.01,
              delay: i * stepSec * 0.5,
            });
          });
        }
      } else if (trackId === 'wilderness') {
        const bar = WILDERNESS_PROGRESSION[barIdx % WILDERNESS_PROGRESSION.length];
        if (step % 4 === 0) {
          this._scheduleMusicVoice({
            freq: bar.bass,
            duration: stepSec * 3.8,
            type: 'sine',
            gainVal: 0.065,
            attack: 0.08,
          });
        }
        // Kalimba arp pluck
        const arpNote = bar.chord[step % bar.chord.length];
        this._scheduleMusicVoice({
          freq: arpNote * 2,
          duration: stepSec * 0.65,
          type: 'triangle',
          gainVal: 0.032,
          attack: 0.008,
        });
        this._scheduleMusicVoice({
          freq: bar.chord[(step + 2) % bar.chord.length],
          duration: stepSec * 0.45,
          type: 'triangle',
          gainVal: 0.022,
          attack: 0.008,
          delay: stepSec * 0.5,
        });
        const fluteFreq = WILDERNESS_FLUTE_STEPS[step];
        if (fluteFreq) {
          this._scheduleMusicVoice({
            freq: fluteFreq,
            duration: stepSec * 1.35,
            type: 'sine',
            gainVal: 0.038,
            attack: 0.09,
          });
        }
      } else if (trackId === 'arcade') {
        const bar = ARCADE_PROGRESSION[barIdx % ARCADE_PROGRESSION.length];
        // Driving octave bass
        this._scheduleMusicVoice({
          freq: bar.bass,
          duration: stepSec * 0.42,
          type: 'square',
          gainVal: 0.045,
          attack: 0.006,
        });
        this._scheduleMusicVoice({
          freq: bar.bass * 2,
          duration: stepSec * 0.4,
          type: 'square',
          gainVal: 0.036,
          attack: 0.006,
          delay: stepSec * 0.5,
        });
        // Fast square arp across 16th subdivisions
        for (let sub = 0; sub < 4; sub += 1) {
          const arpFreq = bar.chord[(step + sub) % bar.chord.length] * (sub === 3 ? 2 : 1);
          this._scheduleMusicVoice({
            freq: arpFreq,
            duration: stepSec * 0.22,
            type: 'square',
            gainVal: 0.026,
            attack: 0.004,
            delay: sub * stepSec * 0.25,
          });
        }
        // Light percussive click on backbeats
        if (step % 2 === 1) {
          this._scheduleMusicVoice({
            freq: 1450,
            duration: 0.03,
            type: 'triangle',
            gainVal: 0.022,
            attack: 0.002,
          });
        }
      } else if (trackId === 'harbor') {
        const bar = HARBOR_PROGRESSION[barIdx % HARBOR_PROGRESSION.length];
        if (step % 4 === 0) {
          this._scheduleMusicVoice({
            freq: bar.bass,
            duration: stepSec * 1.9,
            type: 'sine',
            gainVal: 0.068,
            attack: 0.03,
          });
        } else if (step % 4 === 2) {
          this._scheduleMusicVoice({
            freq: bar.bass * 1.5,
            duration: stepSec * 1.4,
            type: 'sine',
            gainVal: 0.05,
            attack: 0.03,
          });
        }
        // Plucked bossa triangle chord
        if (step % 2 === 0 || step % 4 === 3) {
          bar.chord.forEach((freq, idx) => {
            this._scheduleMusicVoice({
              freq,
              duration: stepSec * 0.72,
              type: 'triangle',
              gainVal: 0.022,
              attack: 0.01,
              delay: idx * 0.015,
            });
          });
        }
        const bellFreq = HARBOR_BELL_STEPS[step];
        if (bellFreq) {
          this._scheduleMusicVoice({
            freq: bellFreq,
            duration: stepSec * 0.9,
            type: 'sine',
            gainVal: 0.038,
            attack: 0.012,
          });
        }
      } else if (trackId === 'aero') {
        if (step % 4 === 0) {
          const bar = AERO_PROGRESSION[barIdx % AERO_PROGRESSION.length];
          this._scheduleMusicVoice({
            freq: bar.bass,
            duration: 1.85,
            type: 'sine',
            gainVal: 0.065,
            attack: 0.05,
          });
          bar.chord.forEach((freq, idx) => {
            this._scheduleMusicVoice({
              freq,
              duration: 1.9,
              type: idx % 2 === 0 ? 'sine' : 'triangle',
              gainVal: 0.028,
              attack: 0.08,
              delay: idx * 0.03,
              detune: idx % 2 === 0 ? -4 : 4,
            });
          });
        }
        const arpFreq = AERO_ARP_STEPS[step];
        if (arpFreq) {
          this._scheduleMusicVoice({
            freq: arpFreq,
            duration: 0.55,
            type: 'sine',
            gainVal: 0.036,
            attack: 0.012,
          });
          this._scheduleMusicVoice({
            freq: arpFreq * 2,
            duration: 0.28,
            type: 'triangle',
            gainVal: 0.012,
            attack: 0.008,
          });
        }
      } else if (trackId === 'cyber') {
        const bar = CYBER_PROGRESSION[barIdx % CYBER_PROGRESSION.length];
        // Wide dark synthwave pad chord on bar start
        if (step % 4 === 0) {
          bar.chord.forEach((freq, idx) => {
            this._scheduleMusicVoice({
              freq,
              duration: stepSec * 3.7,
              type: idx % 2 === 0 ? 'sawtooth' : 'triangle',
              gainVal: 0.018,
              attack: 0.04,
              delay: idx * 0.015,
              detune: idx % 2 === 0 ? -6 : 6,
            });
          });
        }
        // Driving 8th-note synthwave bassline
        this._scheduleMusicVoice({
          freq: bar.bass,
          duration: stepSec * 0.44,
          type: 'sawtooth',
          gainVal: 0.046,
          attack: 0.006,
        });
        this._scheduleMusicVoice({
          freq: bar.bass * 2,
          duration: stepSec * 0.4,
          type: 'sawtooth',
          gainVal: 0.034,
          attack: 0.006,
          delay: stepSec * 0.5,
        });
        // Pulsing 16-step neon arpeggio with offbeat shimmer
        const arpFreq = CYBER_ARP_STEPS[step];
        if (arpFreq) {
          this._scheduleMusicVoice({
            freq: arpFreq,
            duration: stepSec * 0.36,
            type: 'sawtooth',
            gainVal: 0.026,
            attack: 0.005,
          });
          this._scheduleMusicVoice({
            freq: arpFreq * 1.5,
            duration: stepSec * 0.28,
            type: 'triangle',
            gainVal: 0.018,
            attack: 0.004,
            delay: stepSec * 0.5,
          });
        }
        // Synth-drum kick, gated snare, and crisp hi-hat ticks
        if (step % 2 === 0) {
          this._scheduleMusicVoice({
            freq: 140,
            freqEnd: 42,
            duration: 0.14,
            type: 'sine',
            gainVal: 0.075,
            attack: 0.003,
          });
        }
        if (step % 2 === 1) {
          this._scheduleMusicVoice({
            freq: 310,
            freqEnd: 115,
            duration: 0.11,
            type: 'triangle',
            gainVal: 0.04,
            attack: 0.002,
          });
        }
        this._scheduleMusicVoice({
          freq: 2200,
          freqEnd: 1400,
          duration: 0.025,
          type: 'square',
          gainVal: 0.012,
          attack: 0.001,
          delay: stepSec * 0.25,
        });
        this._scheduleMusicVoice({
          freq: 2400,
          freqEnd: 1600,
          duration: 0.025,
          type: 'square',
          gainVal: 0.014,
          attack: 0.001,
          delay: stepSec * 0.75,
        });
      } else {
        // Default: 'lofi'
        if (step % 4 === 0) {
          const bar = LOFI_PROGRESSION[barIdx % LOFI_PROGRESSION.length];
          this._scheduleMusicVoice({
            freq: bar.bass,
            duration: 2.2,
            type: 'sine',
            gainVal: 0.075,
            attack: 0.05,
          });
          bar.chord.forEach((freq, idx) => {
            this._scheduleMusicVoice({
              freq,
              duration: 2.25,
              type: 'triangle',
              gainVal: 0.032,
              attack: 0.14,
              delay: idx * 0.03,
              detune: idx % 2 === 0 ? -4 : 4,
            });
          });
        }
        const melodyFreq = LOFI_MELODY_STEPS[step];
        if (melodyFreq) {
          this._scheduleMusicVoice({
            freq: melodyFreq,
            duration: 0.72,
            type: 'sine',
            gainVal: 0.042,
            attack: 0.04,
          });
        }
      }
    } catch {
      // Ignore Web Audio errors when audio context is blocked, mocked, or unavailable
    }
  }

  playTrack(trackId) {
    const track = this._findTrack(trackId);
    if (!track) return false;
    if (this._musicPlaying) {
      this.stopMusic();
    }
    this._musicPlaying = true;
    this._musicTrack = track.id;
    this._musicStep = 0;
    try {
      this.ensureCtx();
    } catch {
      // Ignore Web Audio errors when audio context is unavailable
    }
    this._playMusicStep();
    const stepMs = track.id === 'aero' ? 460 : Math.round(60000 / track.bpm);
    this._musicTimer = setInterval(() => {
      this._playMusicStep();
    }, stepMs);
    if (this._musicTimer && typeof this._musicTimer.unref === 'function') {
      this._musicTimer.unref();
    }
    return true;
  }

  toggleMusic(track = 'lofi') {
    const found = this._findTrack(track);
    const targetTrack = found ? found.id : 'lofi';
    if (this._musicPlaying && this._musicTrack === targetTrack) {
      this.stopMusic();
      return false;
    }
    return this.playTrack(targetTrack);
  }

  nextTrack() {
    const curIdx = MUSIC_TRACKS.findIndex((t) => t.id === this._musicTrack);
    const nextIdx = (curIdx + 1) % MUSIC_TRACKS.length;
    const next = MUSIC_TRACKS[nextIdx];
    this.playTrack(next.id);
    return next.id;
  }

  prevTrack() {
    const curIdx = MUSIC_TRACKS.findIndex((t) => t.id === this._musicTrack);
    const prevIdx = curIdx <= 0 ? MUSIC_TRACKS.length - 1 : curIdx - 1;
    const prev = MUSIC_TRACKS[prevIdx];
    this.playTrack(prev.id);
    return prev.id;
  }

  stopMusic() {
    this._musicPlaying = false;
    this._musicTrack = null;
    if (this._musicTimer !== null) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
    for (const node of this._musicNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch {
        // Ignore errors stopping finished nodes
      }
      try {
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    }
    this._musicNodes.clear();
    if (this._musicFilter) {
      try {
        this._musicFilter.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this._musicFilter = null;
    }
    if (this._musicBus) {
      try {
        this._musicBus.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this._musicBus = null;
    }
    this._musicStep = 0;
  }
}

export const audio = new RetroAudio();
