// 16x8 Neon Pixel Beat Painter DAW
// Works seamlessly with shared RetroAudio (audio.ensureCtx / audio.ctx) or standalone.

const STORAGE_KEY = 'palletweb_pixel_daw_v1';
const STYLE_ELEMENT_ID = 'palletweb-pixel-daw-styles';
const ROWS = 8;
const COLS = 16;
const MIN_BPM = 80;
const MAX_BPM = 160;
const DEFAULT_BPM = 118;

const VOICES = ['Synthwave', 'Chiptune', 'Lo-Fi', 'Aero Bell'];

const ROW_CONFIG = [
  { label: 'D6', kind: 'note', freq: 1174.66, color: '#f472b6' },
  { label: 'C6', kind: 'note', freq: 1046.5, color: '#e879f9' },
  { label: 'A5', kind: 'note', freq: 880.0, color: '#a78bfa' },
  { label: 'G5', kind: 'note', freq: 783.99, color: '#38bdf8' },
  { label: 'E5', kind: 'note', freq: 659.25, color: '#22d3ee' },
  { label: 'C5', kind: 'note', freq: 523.25, color: '#34d399' },
  { label: 'Snare', kind: 'snare', freq: 0, color: '#fbbf24' },
  { label: 'Kick', kind: 'kick', freq: 0, color: '#fb7185' },
];

const PRESETS = {
  Heart: {
    bpm: 112,
    voice: 'Synthwave',
    pattern: [
      '....##....##....',
      '...####..####...',
      '..############..',
      '...##########...',
      '....########....',
      '.....######.....',
      '....#.......#...',
      '#.......#.......',
    ],
  },
  Invader: {
    bpm: 132,
    voice: 'Chiptune',
    pattern: [
      '....#......#....',
      '.....#....#.....',
      '....########....',
      '...##.####.##...',
      '..############..',
      '..#.#......#.#..',
      '....#.......#...',
      '#...#...#...#...',
    ],
  },
  'Cyber Wave': {
    bpm: 124,
    voice: 'Synthwave',
    pattern: [
      '...#........#...',
      '..#.#......#.#..',
      '.#...#....#...#.',
      '#.....#..#.....#',
      '.......##.......',
      '#.......#.......',
      '....#.......#...',
      '#..#..#.#..#....',
    ],
  },
  'Lo-Fi Chill': {
    bpm: 92,
    voice: 'Lo-Fi',
    pattern: [
      '..............#.',
      '......#.........',
      '..#.........#...',
      '....#.....#.....',
      '#.......#.......',
      '#...#...#...#...',
      '....#.......#..#',
      '#......##.......',
    ],
  },
};

function createEmptyGrid() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(false));
}

function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

function parsePattern(patternRows) {
  const grid = createEmptyGrid();
  for (let r = 0; r < ROWS; r += 1) {
    const line = patternRows[r] || '';
    for (let c = 0; c < COLS; c += 1) {
      grid[r][c] = line[c] === '#';
    }
  }
  return grid;
}

function clampBpm(val) {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return DEFAULT_BPM;
  return Math.max(MIN_BPM, Math.min(MAX_BPM, n));
}

function findPresetKey(name) {
  if (typeof name !== 'string') return null;
  const target = name.trim().toLowerCase().replace(/[\s_-]+/g, '');
  for (const key of Object.keys(PRESETS)) {
    const norm = key.toLowerCase().replace(/[\s_-]+/g, '');
    if (norm === target) return key;
  }
  return null;
}

function safeReadStorage() {
  try {
    if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
      return null;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.grid) || parsed.grid.length !== ROWS) {
      return null;
    }
    const grid = createEmptyGrid();
    for (let r = 0; r < ROWS; r += 1) {
      if (!Array.isArray(parsed.grid[r]) || parsed.grid[r].length !== COLS) return null;
      for (let c = 0; c < COLS; c += 1) {
        grid[r][c] = Boolean(parsed.grid[r][c]);
      }
    }
    const bpm = clampBpm(parsed.bpm);
    const voice = VOICES.includes(parsed.voice) ? parsed.voice : VOICES[0];
    return { grid, bpm, voice };
  } catch {
    return null;
  }
}

function safeWriteStorage(state) {
  try {
    if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') {
      return;
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        grid: state.grid,
        bpm: state.bpm,
        voice: state.voice,
      })
    );
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function injectStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .pw-daw {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      background: linear-gradient(160deg, #0b1022 0%, #121833 55%, #0a0f1f 100%);
      color: #e2e8f0;
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 14px;
      padding: 14px;
      box-shadow: 0 18px 44px rgba(2, 6, 23, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      user-select: none;
      max-width: 720px;
      width: 100%;
      box-sizing: border-box;
    }
    .pw-daw-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }
    .pw-daw-title {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: #38bdf8;
      text-shadow: 0 0 10px rgba(56, 189, 248, 0.45);
    }
    .pw-daw-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .pw-daw-btn {
      background: rgba(30, 41, 59, 0.9);
      color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 8px;
      padding: 5px 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.08s ease, border-color 0.12s ease, background 0.12s ease;
    }
    .pw-daw-btn:hover {
      border-color: #38bdf8;
      background: rgba(51, 65, 85, 0.95);
    }
    .pw-daw-btn:active {
      transform: scale(0.96);
    }
    .pw-daw-btn.is-playing {
      background: linear-gradient(135deg, #ec4899, #8b5cf6);
      border-color: #f472b6;
      color: #ffffff;
      box-shadow: 0 0 12px rgba(236, 72, 153, 0.45);
    }
    .pw-daw-btn.is-preset {
      font-size: 11px;
      padding: 4px 8px;
    }
    .pw-daw-field {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #cbd5e1;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 8px;
      padding: 4px 8px;
    }
    .pw-daw-select {
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 6px;
      padding: 2px 6px;
      font-family: inherit;
      font-size: 11px;
    }
    .pw-daw-presets {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 10px;
    }
    .pw-daw-presets-label {
      font-size: 11px;
      color: #94a3b8;
      margin-right: 2px;
    }
    .pw-daw-grid {
      display: flex;
      flex-direction: column;
      gap: 4px;
      touch-action: none;
      background: rgba(2, 6, 23, 0.65);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 10px;
      padding: 8px;
    }
    .pw-daw-row {
      display: grid;
      grid-template-columns: 44px repeat(16, minmax(0, 1fr));
      gap: 4px;
      align-items: center;
    }
    .pw-daw-row-label {
      font-size: 10px;
      font-weight: 700;
      color: #94a3b8;
      text-align: right;
      padding-right: 4px;
    }
    .pw-daw-cell {
      aspect-ratio: 1 / 1;
      min-height: 18px;
      border-radius: 4px;
      border: 1px solid rgba(148, 163, 184, 0.22);
      background: rgba(30, 41, 59, 0.55);
      cursor: pointer;
      padding: 0;
      transition: transform 0.06s ease, box-shadow 0.1s ease, background 0.1s ease;
    }
    .pw-daw-cell.is-beat-start {
      border-left-color: rgba(148, 163, 184, 0.55);
    }
    .pw-daw-cell.is-on {
      background: var(--cell-color, #38bdf8);
      border-color: rgba(255, 255, 255, 0.65);
      box-shadow: 0 0 10px var(--cell-color, #38bdf8);
    }
    .pw-daw-cell.is-step {
      outline: 2px solid rgba(255, 255, 255, 0.78);
      outline-offset: -1px;
    }
    .pw-daw-cell.is-on.is-step {
      transform: scale(1.08);
      box-shadow: 0 0 16px var(--cell-color, #38bdf8);
    }
  `;
  document.head.appendChild(style);
}

export function createPixelDaw(containerEl, { audio } = {}) {
  const saved = safeReadStorage();
  const defaultPreset = PRESETS['Cyber Wave'];

  let grid = saved ? saved.grid : parsePattern(defaultPreset.pattern);
  let bpm = saved ? saved.bpm : defaultPreset.bpm;
  let voice = saved ? saved.voice : defaultPreset.voice;

  let isPlaying = false;
  let currentStep = -1;
  let timerId = null;
  let isPainting = false;
  let paintValue = true;
  let destroyed = false;

  let fallbackCtx = null;
  let noiseBuffer = null;

  let rootEl = null;
  let playBtnEl = null;
  let bpmInputEl = null;
  let bpmValEl = null;
  let voiceSelectEl = null;
  let closeBtnEl = null;
  const cellElements = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

  function getAudioContext() {
    if (audio && typeof audio.ensureCtx === 'function') {
      audio.ensureCtx();
      if (audio.ctx) return audio.ctx;
    }
    if (audio && audio.ctx) {
      if (audio.ctx.state === 'suspended' && typeof audio.ctx.resume === 'function') {
        audio.ctx.resume().catch(() => {});
      }
      return audio.ctx;
    }
    if (typeof window === 'undefined') return null;
    if (!fallbackCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          fallbackCtx = new AudioCtx();
        } catch {
          fallbackCtx = null;
        }
      }
    }
    if (fallbackCtx && fallbackCtx.state === 'suspended' && typeof fallbackCtx.resume === 'function') {
      fallbackCtx.resume().catch(() => {});
    }
    return fallbackCtx;
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function triggerKick(ctx, time) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.13);

    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  function triggerSnare(ctx, time) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1200, time);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(time);
    src.stop(time + 0.14);

    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(185, time);
    bodyOsc.frequency.exponentialRampToValueAtTime(95, time + 0.08);
    bodyGain.gain.setValueAtTime(0.14, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(time);
    bodyOsc.stop(time + 0.1);
  }

  function triggerNote(ctx, freq, time, densityScale) {
    const baseVol = 0.11 * densityScale;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (voice === 'Chiptune') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(baseVol * 0.78, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.17);
      return;
    }

    if (voice === 'Lo-Fi') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, time);
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(baseVol * 1.1, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.3);
      return;
    }

    if (voice === 'Aero Bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, time);
      overtoneGain.gain.setValueAtTime(baseVol * 0.35, time);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

      gain.gain.setValueAtTime(baseVol, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.34);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(ctx.destination);
      gain.connect(ctx.destination);
      osc.start(time);
      overtone.start(time);
      osc.stop(time + 0.35);
      overtone.stop(time + 0.25);
      return;
    }

    // Default: Synthwave
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, time);
    filter.frequency.exponentialRampToValueAtTime(650, time + 0.2);

    gain.gain.setValueAtTime(baseVol * 0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.23);
  }

  function playStepSound(stepIndex) {
    if (audio && audio.muted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    let activeNotes = 0;
    for (let r = 0; r < 6; r += 1) {
      if (grid[r][stepIndex]) activeNotes += 1;
    }
    const densityScale = activeNotes > 1 ? 1 / Math.sqrt(activeNotes) : 1;
    const now = ctx.currentTime + 0.01;

    for (let r = 0; r < ROWS; r += 1) {
      if (!grid[r][stepIndex]) continue;
      const cfg = ROW_CONFIG[r];
      if (cfg.kind === 'kick') {
        triggerKick(ctx, now);
      } else if (cfg.kind === 'snare') {
        triggerSnare(ctx, now);
      } else {
        triggerNote(ctx, cfg.freq, now, densityScale);
      }
    }
  }

  function previewCellSound(rowIndex) {
    if (audio && audio.muted) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const cfg = ROW_CONFIG[rowIndex];
    const now = ctx.currentTime + 0.005;
    if (cfg.kind === 'kick') triggerKick(ctx, now);
    else if (cfg.kind === 'snare') triggerSnare(ctx, now);
    else triggerNote(ctx, cfg.freq, now, 0.9);
  }

  function syncUi() {
    if (!rootEl) return;
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const cell = cellElements[r][c];
        if (!cell) continue;
        cell.classList.toggle('is-on', Boolean(grid[r][c]));
        cell.classList.toggle('is-step', c === currentStep);
      }
    }
    if (playBtnEl) {
      playBtnEl.textContent = isPlaying ? '■ Stop' : '▶ Play';
      playBtnEl.classList.toggle('is-playing', isPlaying);
    }
    if (bpmInputEl) bpmInputEl.value = String(bpm);
    if (bpmValEl) bpmValEl.textContent = `${bpm} BPM`;
    if (voiceSelectEl) voiceSelectEl.value = voice;
  }

  function saveState() {
    safeWriteStorage({ grid, bpm, voice });
  }

  function advanceStep() {
    currentStep = (currentStep + 1) % COLS;
    playStepSound(currentStep);
    syncUi();
  }

  function startPlayback() {
    if (destroyed || isPlaying) return;
    getAudioContext();
    isPlaying = true;
    currentStep = -1;
    advanceStep();
    const intervalMs = Math.round((60 / bpm / 4) * 1000);
    timerId = setInterval(advanceStep, intervalMs);
    syncUi();
  }

  function restartTimerIfPlaying() {
    if (!isPlaying) return;
    if (timerId) clearInterval(timerId);
    const intervalMs = Math.round((60 / bpm / 4) * 1000);
    timerId = setInterval(advanceStep, intervalMs);
  }

  function stop() {
    isPlaying = false;
    currentStep = -1;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    syncUi();
  }

  function loadPreset(name) {
    const key = findPresetKey(name);
    if (!key) return false;
    const preset = PRESETS[key];
    grid = parsePattern(preset.pattern);
    bpm = clampBpm(preset.bpm);
    voice = VOICES.includes(preset.voice) ? preset.voice : voice;
    restartTimerIfPlaying();
    saveState();
    syncUi();
    return true;
  }

  function clearGrid() {
    grid = createEmptyGrid();
    saveState();
    syncUi();
  }

  function randomizeGrid() {
    const next = createEmptyGrid();
    for (let c = 0; c < COLS; c += 1) {
      for (let r = 0; r < 6; r += 1) {
        next[r][c] = Math.random() < 0.22;
      }
      // Snare on 4 & 12 with occasional ghost
      next[6][c] = c === 4 || c === 12 || (c % 2 === 1 && Math.random() < 0.14);
      // Kick on downbeats with syncopation
      next[7][c] = c === 0 || c === 8 || (c % 4 === 2 && Math.random() < 0.4);
    }
    grid = next;
    saveState();
    syncUi();
  }

  function onGlobalPointerUp() {
    isPainting = false;
  }

  function buildDom() {
    if (typeof document === 'undefined' || !containerEl) return;
    injectStyles();

    rootEl = document.createElement('div');
    rootEl.className = 'pw-daw';
    rootEl.style.display = '';

    const header = document.createElement('div');
    header.className = 'pw-daw-header';

    const title = document.createElement('div');
    title.className = 'pw-daw-title';
    title.textContent = '16×8 NEON PIXEL BEAT PAINTER';
    header.appendChild(title);

    closeBtnEl = document.createElement('button');
    closeBtnEl.type = 'button';
    closeBtnEl.className = 'pw-daw-btn';
    closeBtnEl.textContent = '✕';
    closeBtnEl.title = 'Close Pixel DAW';
    closeBtnEl.addEventListener('click', () => close());
    header.appendChild(closeBtnEl);
    rootEl.appendChild(header);

    const controls = document.createElement('div');
    controls.className = 'pw-daw-controls';

    playBtnEl = document.createElement('button');
    playBtnEl.type = 'button';
    playBtnEl.className = 'pw-daw-btn';
    playBtnEl.addEventListener('click', () => {
      if (isPlaying) stop();
      else startPlayback();
    });
    controls.appendChild(playBtnEl);

    const bpmField = document.createElement('label');
    bpmField.className = 'pw-daw-field';
    bpmInputEl = document.createElement('input');
    bpmInputEl.type = 'range';
    bpmInputEl.min = String(MIN_BPM);
    bpmInputEl.max = String(MAX_BPM);
    bpmInputEl.step = '1';
    bpmInputEl.value = String(bpm);
    bpmValEl = document.createElement('span');
    bpmValEl.textContent = `${bpm} BPM`;
    bpmInputEl.addEventListener('input', () => {
      bpm = clampBpm(bpmInputEl.value);
      bpmValEl.textContent = `${bpm} BPM`;
      restartTimerIfPlaying();
      saveState();
    });
    bpmField.appendChild(bpmInputEl);
    bpmField.appendChild(bpmValEl);
    controls.appendChild(bpmField);

    const voiceField = document.createElement('label');
    voiceField.className = 'pw-daw-field';
    const voiceLabel = document.createElement('span');
    voiceLabel.textContent = 'Voice';
    voiceSelectEl = document.createElement('select');
    voiceSelectEl.className = 'pw-daw-select';
    for (const v of VOICES) {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      voiceSelectEl.appendChild(opt);
    }
    voiceSelectEl.value = voice;
    voiceSelectEl.addEventListener('change', () => {
      if (VOICES.includes(voiceSelectEl.value)) {
        voice = voiceSelectEl.value;
        saveState();
      }
    });
    voiceField.appendChild(voiceLabel);
    voiceField.appendChild(voiceSelectEl);
    controls.appendChild(voiceField);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'pw-daw-btn';
    clearBtn.textContent = 'Clear';
    clearBtn.addEventListener('click', clearGrid);
    controls.appendChild(clearBtn);

    const randBtn = document.createElement('button');
    randBtn.type = 'button';
    randBtn.className = 'pw-daw-btn';
    randBtn.textContent = 'Randomize';
    randBtn.addEventListener('click', randomizeGrid);
    controls.appendChild(randBtn);

    rootEl.appendChild(controls);

    const presetsBar = document.createElement('div');
    presetsBar.className = 'pw-daw-presets';
    const presetsLabel = document.createElement('span');
    presetsLabel.className = 'pw-daw-presets-label';
    presetsLabel.textContent = 'Presets:';
    presetsBar.appendChild(presetsLabel);

    for (const presetName of Object.keys(PRESETS)) {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'pw-daw-btn is-preset';
      pBtn.textContent = presetName;
      pBtn.addEventListener('click', () => loadPreset(presetName));
      presetsBar.appendChild(pBtn);
    }
    rootEl.appendChild(presetsBar);

    const gridEl = document.createElement('div');
    gridEl.className = 'pw-daw-grid';

    for (let r = 0; r < ROWS; r += 1) {
      const rowEl = document.createElement('div');
      rowEl.className = 'pw-daw-row';

      const rowLabel = document.createElement('div');
      rowLabel.className = 'pw-daw-row-label';
      rowLabel.textContent = ROW_CONFIG[r].label;
      rowLabel.style.color = ROW_CONFIG[r].color;
      rowEl.appendChild(rowLabel);

      for (let c = 0; c < COLS; c += 1) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'pw-daw-cell';
        if (c % 4 === 0 && c > 0) cell.classList.add('is-beat-start');
        cell.style.setProperty('--cell-color', ROW_CONFIG[r].color);
        cell.setAttribute('aria-label', `${ROW_CONFIG[r].label} step ${c + 1}`);

        cell.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          isPainting = true;
          paintValue = !grid[r][c];
          grid[r][c] = paintValue;
          if (paintValue) previewCellSound(r);
          saveState();
          syncUi();
        });

        cell.addEventListener('pointerenter', () => {
          if (!isPainting) return;
          if (grid[r][c] !== paintValue) {
            grid[r][c] = paintValue;
            if (paintValue) previewCellSound(r);
            saveState();
            syncUi();
          }
        });

        cellElements[r][c] = cell;
        rowEl.appendChild(cell);
      }

      gridEl.appendChild(rowEl);
    }

    rootEl.appendChild(gridEl);
    containerEl.appendChild(rootEl);

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerup', onGlobalPointerUp);
      window.addEventListener('pointercancel', onGlobalPointerUp);
    }

    syncUi();
  }

  function open() {
    if (destroyed) return;
    if (!rootEl && containerEl && typeof document !== 'undefined') {
      buildDom();
    }
    if (rootEl) {
      rootEl.style.display = '';
    }
    syncUi();
  }

  function close() {
    stop();
    if (rootEl) {
      rootEl.style.display = 'none';
    }
  }

  function destroy() {
    destroyed = true;
    stop();
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', onGlobalPointerUp);
      window.removeEventListener('pointercancel', onGlobalPointerUp);
    }
    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl);
    }
    rootEl = null;
    if (fallbackCtx && typeof fallbackCtx.close === 'function') {
      fallbackCtx.close().catch(() => {});
      fallbackCtx = null;
    }
  }

  function getGrid() {
    return cloneGrid(grid);
  }

  buildDom();

  return {
    open,
    close,
    stop,
    destroy,
    getGrid,
    loadPreset,
  };
}
