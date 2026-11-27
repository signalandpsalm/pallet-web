// SYNTH BEAT STAGE — 4-Lane Chiptune Rhythm Minigame (480x360 Canvas)

const CANVAS_W = 480;
const CANVAS_H = 360;

const STAGE_X = 76;
const LANE_COUNT = 4;
const LANE_W = 82;
const STAGE_W = LANE_COUNT * LANE_W; // 328
const TOP_BAR_H = 54;
const PLAY_TOP = 64;
const HIT_Y = 298;
const PLAY_BOTTOM = 336;
const TRAVEL_DIST = HIT_Y - PLAY_TOP; // 234

const PERFECT_WINDOW = 0.065;
const GREAT_WINDOW = 0.13;
const GOOD_WINDOW = 0.2;
const FEVER_COMBO = 15;

export const RHYTHM_GAME_META = {
  id: 'rhythm',
  title: 'SYNTH BEAT STAGE',
  subtitle: '4-Lane Chiptune Rhythm',
  accentColor: '#f43f5e',
  controlsHint: 'D F J K or Arrows or Click Lanes  |  1-3: Song  |  R: Restart',
  description: 'Hit falling synth notes on the neon beatline across 3 tracks to build FEVER combos!',
};

const LANES = [
  { index: 0, keyLabel: 'D', altLabel: 'LEFT', color: '#f43f5e', glow: '#fda4af' },
  { index: 1, keyLabel: 'F', altLabel: 'DOWN', color: '#38bdf8', glow: '#7dd3fc' },
  { index: 2, keyLabel: 'J', altLabel: 'UP', color: '#a855f7', glow: '#d8b4fe' },
  { index: 3, keyLabel: 'K', altLabel: 'RIGHT', color: '#22c55e', glow: '#86efac' },
];

// Scale note frequencies (Hz)
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, Cs5: 554.37,
};

const SONGS = [
  {
    id: 'town',
    num: 1,
    title: 'Chiptune Town',
    bpm: 118,
    accent: '#22c55e',
    wave: 'square',
    leadTime: 1.35,
    startTime: 1.2,
    duration: 32.5,
    // 48 patterned notes across ~30s
    steps: [
      [0, 0, N.C5], [1, 1, N.E5], [2, 2, N.G5], [3, 3, N.C6],
      [4, 2, N.G5], [5, 1, N.E5], [6, 0, N.C5], [7, 1, N.D5],
      [8, 2, N.E5], [9, 3, N.G5], [10, 2, N.E5], [11, 0, N.C5],
      [12, 1, N.A4], [13, 2, N.C5], [14, 3, N.E5], [15, 2, N.D5],
      [16, 0, N.F5], [16.5, 1, N.E5], [17.5, 2, N.D5], [18.5, 3, N.C5],
      [20, 1, N.G5], [21, 2, N.E5], [22, 1, N.D5], [23, 0, N.C5],
      [24, 0, N.E5], [25, 2, N.G5], [26, 1, N.F5], [27, 3, N.A5],
      [28, 2, N.G5], [29, 0, N.E5], [30, 1, N.D5], [31, 3, N.G5],
      [32, 0, N.C5], [33, 1, N.D5], [34, 2, N.E5], [35, 3, N.G5],
      [36, 3, N.A5], [37, 2, N.G5], [38, 1, N.E5], [39, 0, N.C5],
      [40, 1, N.F5], [41.5, 2, N.G5], [43, 3, N.A5], [44.5, 2, N.G5],
      [46, 0, N.E5], [47.5, 1, N.D5], [49, 2, N.E5], [51, 3, N.C6],
    ],
  },
  {
    id: 'lofi',
    num: 2,
    title: 'Midnight Lo-Fi',
    bpm: 96,
    accent: '#818cf8',
    wave: 'sine',
    leadTime: 1.55,
    startTime: 1.25,
    duration: 32.5,
    // 42 laid-back groove notes across ~30s
    steps: [
      [0, 0, N.E5], [1.5, 2, N.D5], [3, 1, N.C5], [4.5, 3, N.B4],
      [6, 0, N.A4], [7.5, 1, N.C5], [9, 2, N.E5], [10.5, 3, N.G5],
      [12, 2, N.E5], [13.5, 1, N.D5], [15, 0, N.C5], [16.5, 2, N.E5],
      [18, 3, N.G5], [19.5, 1, N.E5], [21, 0, N.D5], [22.5, 2, N.C5],
      [24, 1, N.A4], [25.5, 3, N.C5], [27, 2, N.E5], [28.5, 0, N.D5],
      [30, 1, N.C5], [31, 2, N.B4], [32, 3, N.A4], [33.5, 1, N.C5],
      [35, 0, N.E5], [36, 2, N.G5], [37.5, 3, N.A5], [39, 1, N.G5],
      [40, 0, N.E5], [41, 2, N.D5], [42, 1, N.C5], [43, 3, N.E5],
      [44, 2, N.G5], [44.75, 1, N.E5], [45.5, 0, N.D5], [46.25, 2, N.C5],
      [47, 1, N.A4], [47.75, 3, N.C5], [48.5, 2, N.E5], [49.25, 1, N.D5],
      [50, 0, N.C5], [51, 3, N.E5],
    ],
  },
  {
    id: 'aero',
    num: 3,
    title: 'Aero Dreams',
    bpm: 128,
    accent: '#06b6d4',
    wave: 'triangle',
    leadTime: 1.25,
    startTime: 1.15,
    duration: 32.5,
    // 54 bright glass-arp notes across ~30s
    steps: [
      [0, 0, N.D5], [1, 1, N.Fs5], [2, 2, N.A5], [3, 3, N.E5],
      [4, 2, N.Cs5], [5, 1, N.Fs5], [6, 3, N.B5], [7, 2, N.A5],
      [8, 0, N.D5], [9, 1, N.Fs5], [10, 2, N.B5], [11, 3, N.D6],
      [12, 2, N.E5], [13, 1, N.A5], [14, 0, N.Fs5], [15, 2, N.E5],
      [16, 0, N.D5], [16.5, 1, N.E5], [17, 2, N.Fs5], [17.5, 3, N.A5],
      [18.5, 2, N.B5], [19.5, 1, N.A5], [20.5, 0, N.Fs5], [21.5, 2, N.E5],
      [23, 3, N.D6], [24, 2, N.B5], [25, 1, N.A5], [26, 0, N.Fs5],
      [27, 1, N.E5], [28, 2, N.Fs5], [29, 3, N.A5], [30, 2, N.B5],
      [31, 0, N.D5], [32, 1, N.Fs5], [33, 2, N.A5], [34, 3, N.D6],
      [35, 2, N.B5], [36, 1, N.A5], [37, 0, N.Fs5], [38, 1, N.E5],
      [39, 2, N.Fs5], [40, 3, N.A5], [41, 2, N.B5], [42, 1, N.A5],
      [43, 0, N.Fs5], [44, 1, N.E5], [45, 2, N.D5], [46, 3, N.A5],
      [47, 2, N.B5], [48, 1, N.Fs5], [49, 0, N.E5], [50, 2, N.A5],
      [51.5, 3, N.D6], [53, 0, N.D5],
    ],
  },
];

const SONG_PILLS = SONGS.map((s, idx) => ({
  index: idx,
  x: 10 + idx * 102,
  y: 8,
  w: 96,
  h: 20,
}));

const REPLAY_BTN = { x: 165, y: 274, w: 150, h: 32 };

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function buildChart(song) {
  const secPerBeat = 60 / song.bpm;
  return song.steps.map(([beatOffset, lane, freq], idx) => ({
    id: idx,
    time: song.startTime + beatOffset * secPerBeat,
    lane,
    freq,
    hit: false,
    missed: false,
  }));
}

export function createRhythmGame(api) {
  const safeApi = api || {};

  let songIndex = 0;
  let song = SONGS[songIndex];
  let notes = [];
  let songTime = 0;
  let finished = false;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let perfectCount = 0;
  let greatCount = 0;
  let goodCount = 0;
  let missCount = 0;

  let laneFlash = [0, 0, 0, 0];
  let lanePressed = [false, false, false, false];
  let spectrumBars = new Array(16).fill(0.15);
  let particles = [];
  let judgement = null; // { label, color, timer, sub }
  let hoverSong = -1;
  let hoverReplay = false;
  let beatPulse = 0;
  let lastBeatInt = -1;
  let feverPhase = 0;

  function computeAccuracy() {
    const judged = perfectCount + greatCount + goodCount + missCount;
    if (judged === 0) return 100;
    const weighted = perfectCount * 1.0 + greatCount * 0.75 + goodCount * 0.45;
    return Math.round((weighted / judged) * 1000) / 10;
  }

  function computeGrade(acc) {
    if (acc >= 92 && missCount === 0) return 'S';
    if (acc >= 82) return 'A';
    if (acc >= 68) return 'B';
    return 'C';
  }

  function syncStatus() {
    if (typeof safeApi.setStatus !== 'function') return;
    if (finished) {
      const acc = computeAccuracy();
      const grade = computeGrade(acc);
      safeApi.setStatus(`${song.title} Clear! Grade ${grade} (${acc}%) - Press R or Click Replay`);
      return;
    }
    const feverTag = combo >= FEVER_COMBO ? ' | FEVER x1.5!' : '';
    safeApi.setStatus(`${song.title} (${song.bpm} BPM) | Combo: ${combo}${feverTag}`);
  }

  function emitNoteSound(freq, wave) {
    if (safeApi.audio && typeof safeApi.audio.playNote === 'function') {
      try {
        safeApi.audio.playNote(freq, 0.14, wave, 0.07);
        return;
      } catch {
        // Fallback to sfx below
      }
    }
    if (typeof safeApi.sfx === 'function') {
      safeApi.sfx('pickup');
    }
  }

  function emitMissSound() {
    if (safeApi.audio && typeof safeApi.audio.playNote === 'function') {
      try {
        safeApi.audio.playNote(130, 0.08, 'sawtooth', 0.028);
        return;
      } catch {
        // Ignore audio errors
      }
    }
    if (typeof safeApi.sfx === 'function') {
      safeApi.sfx('hit');
    }
  }

  function spawnParticles(lane, color, count) {
    const cx = STAGE_X + lane * LANE_W + LANE_W / 2;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + 0.25;
      const speed = 55 + (i % 3) * 35;
      particles.push({
        x: cx,
        y: HIT_Y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        life: 0.42,
        maxLife: 0.42,
        color,
        size: 3 + (i % 2) * 2,
      });
    }
  }

  function reset(newSongIdx = songIndex) {
    songIndex = ((newSongIdx % SONGS.length) + SONGS.length) % SONGS.length;
    song = SONGS[songIndex];
    notes = buildChart(song);
    songTime = 0;
    finished = false;
    score = 0;
    combo = 0;
    maxCombo = 0;
    perfectCount = 0;
    greatCount = 0;
    goodCount = 0;
    missCount = 0;
    laneFlash = [0, 0, 0, 0];
    lanePressed = [false, false, false, false];
    spectrumBars = new Array(16).fill(0.15);
    particles = [];
    judgement = null;
    beatPulse = 1;
    lastBeatInt = -1;
    feverPhase = 0;

    if (typeof safeApi.setScore === 'function') {
      safeApi.setScore(0);
    }
    syncStatus();
  }

  function hitLane(lane) {
    if (lane < 0 || lane >= LANE_COUNT) return false;
    if (finished) return false;

    laneFlash[lane] = 1.0;

    // Find closest unhit, non-missed note in this lane within GOOD_WINDOW
    let candidate = null;
    let bestDelta = Infinity;
    for (let i = 0; i < notes.length; i += 1) {
      const n = notes[i];
      if (n.hit || n.missed || n.lane !== lane) continue;
      const delta = Math.abs(n.time - songTime);
      if (delta <= GOOD_WINDOW && delta < bestDelta) {
        bestDelta = delta;
        candidate = n;
      }
    }

    if (!candidate) {
      return false;
    }

    candidate.hit = true;
    let basePts = 35;
    let label = 'GOOD';
    let color = '#38bdf8';
    if (bestDelta <= PERFECT_WINDOW) {
      basePts = 100;
      label = 'PERFECT';
      color = '#facc15';
      perfectCount += 1;
    } else if (bestDelta <= GREAT_WINDOW) {
      basePts = 65;
      label = 'GREAT';
      color = '#4ade80';
      greatCount += 1;
    } else {
      goodCount += 1;
    }

    combo += 1;
    if (combo > maxCombo) maxCombo = combo;
    const isFever = combo >= FEVER_COMBO;
    const gained = Math.round(basePts * (isFever ? 1.5 : 1));
    score += gained;

    judgement = {
      label,
      color,
      sub: isFever ? `+${gained} FEVER!` : `+${gained}`,
      timer: 0.65,
    };

    // Boost spectrum bars near this lane
    const baseBar = lane * 4;
    for (let b = 0; b < 4; b += 1) {
      spectrumBars[baseBar + b] = Math.min(1, spectrumBars[baseBar + b] + 0.65);
    }

    spawnParticles(lane, LANES[lane].glow, bestDelta <= PERFECT_WINDOW ? 10 : 6);
    emitNoteSound(candidate.freq, song.wave);

    if (typeof safeApi.setScore === 'function') {
      safeApi.setScore(score);
    }
    syncStatus();
    return true;
  }

  function finishSong() {
    if (finished) return;
    finished = true;
    const acc = computeAccuracy();
    const grade = computeGrade(acc);
    if (safeApi.audio && typeof safeApi.audio.playHeartChime === 'function') {
      try {
        safeApi.audio.playHeartChime(grade === 'S');
      } catch {
        // Ignore audio errors
      }
    } else if (typeof safeApi.sfx === 'function') {
      safeApi.sfx('win');
    }
    syncStatus();
  }

  function update(dt) {
    const safeDt = clamp(Number(dt) || 0, 0, 0.1);

    for (let i = 0; i < LANE_COUNT; i += 1) {
      laneFlash[i] = Math.max(0, laneFlash[i] - safeDt * 4.5);
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy += 180 * safeDt;
      p.life -= safeDt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }

    if (judgement) {
      judgement.timer -= safeDt;
      if (judgement.timer <= 0) judgement = null;
    }

    if (finished) return;

    songTime += safeDt;
    feverPhase += safeDt * 4.2;

    const beatFloat = (songTime * song.bpm) / 60;
    const beatInt = Math.floor(beatFloat);
    if (beatInt !== lastBeatInt) {
      lastBeatInt = beatInt;
      beatPulse = 1;
      for (let i = 0; i < spectrumBars.length; i += 1) {
        const waveBoost = 0.25 + 0.25 * Math.sin(i * 0.7 + beatInt * 1.1);
        spectrumBars[i] = Math.max(spectrumBars[i], clamp(waveBoost, 0.15, 0.7));
      }
    } else {
      beatPulse = Math.max(0, beatPulse - safeDt * 3.2);
    }

    for (let i = 0; i < spectrumBars.length; i += 1) {
      spectrumBars[i] = Math.max(0.12, spectrumBars[i] - safeDt * 1.1);
    }

    // Check missed notes
    let missedAny = false;
    for (let i = 0; i < notes.length; i += 1) {
      const n = notes[i];
      if (!n.hit && !n.missed && songTime - n.time > GOOD_WINDOW) {
        n.missed = true;
        missCount += 1;
        combo = 0;
        missedAny = true;
        judgement = { label: 'MISS', color: '#fb7185', sub: 'COMBO BREAK', timer: 0.65 };
      }
    }
    if (missedAny) {
      emitMissSound();
      syncStatus();
    }

    const allResolved = notes.every((n) => n.hit || n.missed);
    if (songTime >= song.duration || (allResolved && songTime >= (notes[notes.length - 1]?.time ?? 0) + 0.6)) {
      finishSong();
    }
  }

  function draw(ctx) {
    if (!ctx) return;
    const isFever = combo >= FEVER_COMBO;
    const progress = clamp(songTime / song.duration, 0, 1);
    const speed = TRAVEL_DIST / song.leadTime;

    // Background stage
    ctx.fillStyle = '#090917';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle animated neon side beat bars
    const sideBarCount = 7;
    for (let i = 0; i < sideBarCount; i += 1) {
      const barY = PLAY_TOP + 18 + i * 38;
      const pulseW = 14 + Math.round((beatPulse * 24 + Math.sin(songTime * 4 + i) * 6));
      const barColor = isFever
        ? `hsla(${(feverPhase * 60 + i * 35) % 360}, 90%, 60%, 0.45)`
        : song.accent;
      ctx.fillStyle = barColor;
      ctx.globalAlpha = 0.25 + beatPulse * 0.25;
      ctx.fillRect(14, barY, Math.max(8, pulseW), 10);
      ctx.fillRect(CANVAS_W - 14 - Math.max(8, pulseW), barY, Math.max(8, pulseW), 10);
    }
    ctx.globalAlpha = 1;

    // Top bar & song pills
    ctx.fillStyle = '#111126';
    ctx.fillRect(0, 0, CANVAS_W, TOP_BAR_H);

    for (let i = 0; i < SONG_PILLS.length; i += 1) {
      const pill = SONG_PILLS[i];
      const s = SONGS[i];
      const active = i === songIndex;
      const hovered = i === hoverSong;
      drawRoundedRect(ctx, pill.x, pill.y, pill.w, pill.h, 6);
      ctx.fillStyle = active ? s.accent : hovered ? '#27294a' : '#1b1d36';
      ctx.fill();
      ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.stroke();

      ctx.fillStyle = active ? '#07111a' : '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${s.num}:${s.title.split(' ')[0]}`, pill.x + pill.w / 2, pill.y + pill.h / 2 + 0.5);
    }

    // Score, Combo & Accuracy HUD
    const acc = computeAccuracy();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`SCORE ${score}`, CANVAS_W - 12, 7);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = isFever ? `hsl(${(feverPhase * 90) % 360}, 95%, 68%)` : '#94a3b8';
    ctx.fillText(
      isFever ? `FEVER x1.5  ${combo}x | ${acc}%` : `COMBO ${combo}x | ACC ${acc}%`,
      CANVAS_W - 12,
      23,
    );

    // Spectrum visualizer strip
    const specBarW = Math.floor(STAGE_W / spectrumBars.length) - 2;
    for (let i = 0; i < spectrumBars.length; i += 1) {
      const h = Math.round(spectrumBars[i] * 18);
      const bx = STAGE_X + 4 + i * (specBarW + 2);
      ctx.fillStyle = isFever
        ? `hsl(${(feverPhase * 70 + i * 20) % 360}, 90%, 62%)`
        : song.accent;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(bx, TOP_BAR_H - h - 4, specBarW, h);
    }
    ctx.globalAlpha = 1;

    // Song progress bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, TOP_BAR_H - 3, CANVAS_W, 3);
    ctx.fillStyle = isFever ? '#facc15' : song.accent;
    ctx.fillRect(0, TOP_BAR_H - 3, Math.round(CANVAS_W * progress), 3);

    // Highway container
    ctx.fillStyle = '#0f1024';
    ctx.fillRect(STAGE_X, PLAY_TOP, STAGE_W, PLAY_BOTTOM - PLAY_TOP);

    // FEVER rainbow aura border
    if (isFever) {
      const hue = Math.round((feverPhase * 90) % 360);
      ctx.strokeStyle = `hsl(${hue}, 95%, 62%)`;
      ctx.lineWidth = 3;
      ctx.strokeRect(STAGE_X - 2, PLAY_TOP - 2, STAGE_W + 4, PLAY_BOTTOM - PLAY_TOP + 4);
    } else {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(STAGE_X, PLAY_TOP, STAGE_W, PLAY_BOTTOM - PLAY_TOP);
    }

    // Scrolling beat grid lines
    const secPerBeat = 60 / song.bpm;
    const firstBeat = Math.floor(songTime / secPerBeat);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let b = firstBeat; b < firstBeat + 8; b += 1) {
      const beatT = b * secPerBeat;
      const by = HIT_Y - (beatT - songTime) * speed;
      if (by >= PLAY_TOP && by <= PLAY_BOTTOM) {
        ctx.beginPath();
        ctx.moveTo(STAGE_X, by);
        ctx.lineTo(STAGE_X + STAGE_W, by);
        ctx.stroke();
      }
    }

    // Lane columns & vertical dividers
    for (let l = 0; l < LANE_COUNT; l += 1) {
      const lx = STAGE_X + l * LANE_W;
      const flash = laneFlash[l];
      if (flash > 0 || lanePressed[l]) {
        ctx.fillStyle = LANES[l].color;
        ctx.globalAlpha = Math.max(flash * 0.24, lanePressed[l] ? 0.14 : 0);
        ctx.fillRect(lx, PLAY_TOP, LANE_W, PLAY_BOTTOM - PLAY_TOP);
        ctx.globalAlpha = 1;
      }
      if (l > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lx, PLAY_TOP);
        ctx.lineTo(lx, PLAY_BOTTOM);
        ctx.stroke();
      }
    }

    // Neon beatline & receptors
    ctx.strokeStyle = isFever ? `hsl(${(feverPhase * 90) % 360}, 95%, 68%)` : '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(STAGE_X, HIT_Y);
    ctx.lineTo(STAGE_X + STAGE_W, HIT_Y);
    ctx.stroke();

    for (let l = 0; l < LANE_COUNT; l += 1) {
      const lane = LANES[l];
      const rx = STAGE_X + l * LANE_W + 10;
      const rw = LANE_W - 20;
      const ry = HIT_Y - 11;
      const rh = 22;
      const glowAlpha = Math.max(laneFlash[l], lanePressed[l] ? 0.65 : 0);

      drawRoundedRect(ctx, rx, ry, rw, rh, 6);
      ctx.fillStyle = glowAlpha > 0.05 ? lane.color : '#171936';
      ctx.globalAlpha = glowAlpha > 0.05 ? 0.35 + glowAlpha * 0.55 : 0.9;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = glowAlpha > 0.1 ? '#ffffff' : lane.color;
      ctx.lineWidth = glowAlpha > 0.1 ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.keyLabel, rx + rw / 2, HIT_Y + 0.5);
    }

    // Falling synth notes
    for (let i = 0; i < notes.length; i += 1) {
      const n = notes[i];
      if (n.hit || n.missed) continue;
      const ny = HIT_Y - (n.time - songTime) * speed;
      if (ny < PLAY_TOP - 12 || ny > PLAY_BOTTOM + 12) continue;

      const lane = LANES[n.lane];
      const nx = STAGE_X + n.lane * LANE_W + 12;
      const nw = LANE_W - 24;
      const nh = 16;

      drawRoundedRect(ctx, nx, ny - nh / 2, nw, nh, 5);
      ctx.fillStyle = lane.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner neon core highlight
      ctx.fillStyle = lane.glow;
      ctx.fillRect(nx + 6, ny - 3, nw - 12, 4);
    }

    // Hit particles
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Floating hit judgement
    if (judgement) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = judgement.color;
      ctx.font = 'bold 18px monospace';
      ctx.fillText(judgement.label, CANVAS_W / 2, HIT_Y - 56);
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(judgement.sub, CANVAS_W / 2, HIT_Y - 37);
    }

    // Footer hint
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText(
      `D/LEFT   F/DOWN   J/UP   K/RIGHT  |  ${song.title} (${song.bpm} BPM)`,
      CANVAS_W / 2,
      CANVAS_H - 12,
    );

    // Finish screen overlay
    if (finished) {
      const finalAcc = computeAccuracy();
      const grade = computeGrade(finalAcc);
      const gradeColors = { S: '#facc15', A: '#4ade80', B: '#38bdf8', C: '#fb7185' };

      ctx.fillStyle = 'rgba(7, 9, 20, 0.86)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      drawRoundedRect(ctx, 84, 56, 312, 266, 12);
      ctx.fillStyle = '#13162d';
      ctx.fill();
      ctx.strokeStyle = gradeColors[grade] || '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`${song.title.toUpperCase()} CLEAR!`, CANVAS_W / 2, 84);

      ctx.fillStyle = gradeColors[grade] || '#ffffff';
      ctx.font = 'bold 46px monospace';
      ctx.fillText(grade, CANVAS_W / 2, 134);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`SCORE ${score}   |   ACC ${finalAcc}%`, CANVAS_W / 2, 178);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px monospace';
      ctx.fillText(`MAX COMBO: ${maxCombo}x`, CANVAS_W / 2, 202);
      ctx.fillText(
        `PERF ${perfectCount}  GREAT ${greatCount}  GOOD ${goodCount}  MISS ${missCount}`,
        CANVAS_W / 2,
        224,
      );
      ctx.fillText('Press 1-3 to switch tracks', CANVAS_W / 2, 248);

      drawRoundedRect(ctx, REPLAY_BTN.x, REPLAY_BTN.y, REPLAY_BTN.w, REPLAY_BTN.h, 8);
      ctx.fillStyle = hoverReplay ? '#fb7185' : '#f43f5e';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('PLAY AGAIN [R]', REPLAY_BTN.x + REPLAY_BTN.w / 2, REPLAY_BTN.y + REPLAY_BTN.h / 2 + 0.5);
    }
  }

  function onAction(action) {
    if (finished && action === 'action') {
      reset();
      return;
    }
    switch (action) {
      case 'left':
        hitLane(0);
        break;
      case 'down':
        hitLane(1);
        break;
      case 'up':
        hitLane(2);
        break;
      case 'right':
        hitLane(3);
        break;
      default:
        break;
    }
  }

  function onRawKeyDown(e) {
    if (!e || !e.code) return false;
    if (e.repeat) return true;

    const prevent = () => {
      if (typeof e.preventDefault === 'function') e.preventDefault();
    };

    switch (e.code) {
      case 'KeyD':
      case 'ArrowLeft':
        prevent();
        hitLane(0);
        return true;
      case 'KeyF':
      case 'ArrowDown':
        prevent();
        hitLane(1);
        return true;
      case 'KeyJ':
      case 'ArrowUp':
        prevent();
        hitLane(2);
        return true;
      case 'KeyK':
      case 'ArrowRight':
        prevent();
        hitLane(3);
        return true;
      case 'Digit1':
      case 'Numpad1':
        prevent();
        reset(0);
        return true;
      case 'Digit2':
      case 'Numpad2':
        prevent();
        reset(1);
        return true;
      case 'Digit3':
      case 'Numpad3':
        prevent();
        reset(2);
        return true;
      case 'KeyR':
        prevent();
        reset();
        return true;
      case 'Space':
      case 'Enter':
        if (finished) {
          prevent();
          reset();
          return true;
        }
        return false;
      default:
        return false;
    }
  }

  function onPointerDown(x, y) {
    // Check song selector pills
    for (let i = 0; i < SONG_PILLS.length; i += 1) {
      const p = SONG_PILLS[i];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        reset(i);
        return;
      }
    }

    if (finished) {
      reset();
      return;
    }

    // Click any lane column on canvas
    if (x >= STAGE_X && x <= STAGE_X + STAGE_W && y >= TOP_BAR_H) {
      const lane = clamp(Math.floor((x - STAGE_X) / LANE_W), 0, LANE_COUNT - 1);
      lanePressed[lane] = true;
      hitLane(lane);
    }
  }

  function onPointerMove(x, y) {
    hoverSong = -1;
    for (let i = 0; i < SONG_PILLS.length; i += 1) {
      const p = SONG_PILLS[i];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        hoverSong = i;
        break;
      }
    }
    hoverReplay =
      finished &&
      x >= REPLAY_BTN.x &&
      x <= REPLAY_BTN.x + REPLAY_BTN.w &&
      y >= REPLAY_BTN.y &&
      y <= REPLAY_BTN.y + REPLAY_BTN.h;
  }

  function onPointerUp() {
    for (let i = 0; i < LANE_COUNT; i += 1) {
      lanePressed[i] = false;
    }
  }

  function destroy() {
    particles = [];
    notes = [];
    judgement = null;
  }

  reset(0);

  return {
    reset,
    update,
    draw,
    onAction,
    onRawKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    destroy,
  };
}
