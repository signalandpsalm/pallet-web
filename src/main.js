import { buildSpriteAtlas, TILE_SIZE } from './sprites.js';
import {
  createOverworldMap,
  createForestHutMap,
  createObservatoryMap,
  createAeroMap,
  createCyberMap,
  getZoneName
} from './mapData.js';
import { Player, rectsOverlap } from './classes.js';
import { PAGES } from './content.js';
import { ARCADE_GAMES, getHighScores, getHighScore, launchMinigame } from './minigames.js';
import { getFishDex } from './gameFishing.js';
import { WORLD_LORE, AI_CHAN_CODEX, getMetAiChans, markAiChanMet } from './loreData.js';
import {
  getAffection,
  addAffection,
  getAffectionSummary,
  getNpcBondReaction
} from './affection.js';
import { audio, MUSIC_TRACKS } from './audio.js';

// ---------- DOM REFERENCES ----------
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const transitionOverlay = document.getElementById('transition-overlay');
const zoneIndicator = document.getElementById('zone-indicator');
const brandBtn = document.getElementById('brand-btn');
const navArcadeBtn = document.getElementById('nav-arcade-btn');
const navHarborBtn = document.getElementById('nav-harbor-btn');
const navSkyBtn = document.getElementById('nav-sky-btn');
const navAeroBtn = document.getElementById('nav-aero-btn');
const navCyberBtn = document.getElementById('nav-cyber-btn');
const fullscreenToggle = document.getElementById('fullscreen-toggle');
const musicToggle = document.getElementById('music-toggle');
const soundToggle = document.getElementById('sound-toggle');
const helpToggle = document.getElementById('help-toggle');
const controlsPanel = document.getElementById('controls-panel');
const closeControls = document.getElementById('close-controls');
const musicPanel = document.getElementById('music-panel');
const closeMusic = document.getElementById('close-music');
const musicEq = document.getElementById('music-eq');
const musicNowPlaying = document.getElementById('music-now-playing');
const musicZoneBadge = document.getElementById('music-zone-badge');
const musicPrevBtn = document.getElementById('music-prev');
const musicPlayPauseBtn = document.getElementById('music-play-pause');
const musicNextBtn = document.getElementById('music-next');
const musicVolumeSlider = document.getElementById('music-volume');
const musicVolLabel = document.getElementById('music-vol-label');
const musicAutoZoneCheckbox = document.getElementById('music-auto-zone');
const musicTrackList = document.getElementById('music-track-list');
const musicPlayRhythmBtn = document.getElementById('music-play-rhythm');
const navLinks = document.querySelectorAll('.nav-link[data-page]');

const dialogueBox = document.getElementById('dialogue-box');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueText = document.getElementById('dialogue-text');
const dialogueAffection = document.getElementById('dialogue-affection');
const dialogueAffRank = document.getElementById('dialogue-aff-rank');
const dialogueAffHearts = document.getElementById('dialogue-aff-hearts');
const dialogueAffFill = document.getElementById('dialogue-aff-fill');
const dialogueAffPts = document.getElementById('dialogue-aff-pts');
const dialogueActions = document.getElementById('dialogue-actions');
const bondGiftBtn = document.getElementById('bond-gift-btn');
const bondMusicBtn = document.getElementById('bond-music-btn');

const pageBackdrop = document.getElementById('page-backdrop');
const pageKicker = document.getElementById('page-kicker');
const pageTitle = document.getElementById('page-title');
const pageBody = document.getElementById('page-body');
const pageCloseBtn = document.getElementById('page-close-btn');
const pageTeleportBtn = document.getElementById('page-teleport-btn');

const arcadeBackdrop = document.getElementById('arcade-backdrop');
const arcadeFrame = document.getElementById('arcade-cabinet-frame');
const arcadeTitle = document.getElementById('arcade-title');
const arcadeSubtitle = document.getElementById('arcade-subtitle');
const arcadeScoreEl = document.getElementById('arcade-score');
const arcadeBestEl = document.getElementById('arcade-best');
const arcadeStatusEl = document.getElementById('arcade-status');
const arcadeHintEl = document.getElementById('arcade-controls-hint');
const arcadeCanvas = document.getElementById('arcade-canvas');
const arcadeFullscreenBtn = document.getElementById('arcade-fullscreen-btn');
const arcadeRestartBtn = document.getElementById('arcade-restart-btn');
const arcadeCloseBtn = document.getElementById('arcade-close-btn');

// ---------- WORLD & SCENE SETUP ----------
const atlas = buildSpriteAtlas();
const scenes = {
  overworld: createOverworldMap(),
  hut: createForestHutMap(),
  observatory: createObservatoryMap(),
  aero: createAeroMap(),
  cyber: createCyberMap()
};
let currentScene = scenes.overworld;
let staticBoundaries = [];

const player = new Player(
  currentScene.spawn.col * TILE_SIZE,
  currentScene.spawn.row * TILE_SIZE - 16,
  atlas.player
);

function rebuildBoundaries(scene) {
  staticBoundaries = [];
  for (let r = 0; r < scene.rows; r++) {
    for (let c = 0; c < scene.cols; c++) {
      if (scene.collisions[r][c]) {
        staticBoundaries.push({
          x: c * TILE_SIZE,
          y: r * TILE_SIZE,
          w: TILE_SIZE,
          h: TILE_SIZE
        });
      }
    }
  }
  for (const npc of scene.npcs) {
    staticBoundaries.push({
      x: npc.col * TILE_SIZE + 8,
      y: npc.row * TILE_SIZE + 14,
      w: TILE_SIZE - 16,
      h: TILE_SIZE - 16
    });
  }
}
rebuildBoundaries(currentScene);

// Ambient fireflies for Whispering Wilderness & Forest Clearing
const fireflies = Array.from({ length: 28 }, (_, i) => ({
  baseX: (29 + ((i * 7) % 21)) * TILE_SIZE + 24,
  baseY: (3 + ((i * 5) % 20)) * TILE_SIZE + 24,
  phase: i * 0.9,
  speedX: 0.6 + (i % 4) * 0.25,
  speedY: 0.8 + (i % 3) * 0.3
}));

// Ambient gliding seagulls over Starlight Harbor
const seagulls = Array.from({ length: 6 }, (_, i) => ({
  baseX: (8 + i * 7) * TILE_SIZE,
  baseY: (28 + (i % 4) * 2.4) * TILE_SIZE,
  speed: 22 + (i % 3) * 8,
  phase: i * 1.4
}));

// Ambient drifting sakura petals over Sky Observatory
const sakuraPetals = Array.from({ length: 24 }, (_, i) => ({
  seedX: (i * 137) % 1152,
  seedY: (i * 89) % 864,
  speedX: 14 + (i % 4) * 5,
  speedY: 18 + (i % 3) * 6,
  phase: i * 0.8,
  size: i % 3 === 0 ? 4 : 3
}));

// Ambient swimming tropical fish & glossy bubbles in Frutiger Aero World
const aeroFish = Array.from({ length: 8 }, (_, i) => ({
  col: i < 4 ? (i % 2 === 0 ? 1.4 : 27.6) : 5.5 + (i % 4) * 0.9,
  row: i < 4 ? 3.5 + i * 4.2 : 14.7 + (i % 2) * 1.8,
  speed: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 6),
  span: i < 4 ? 36 : 44,
  phase: i * 1.1,
  color: i % 2 === 0 ? '#fb923c' : '#38bdf8',
  stripe: i % 2 === 0 ? '#ffffff' : '#bae6fd'
}));

const aeroBubbles = Array.from({ length: 26 }, (_, i) => ({
  seedX: (i * 149) % 1440,
  seedY: (i * 101) % 1056,
  speedY: 20 + (i % 4) * 7,
  radius: 5 + (i % 4) * 3,
  phase: i * 0.75
}));

// Ambient neon rain, rising sparks & distant hovercar tail-lights in Cyberpunk District
const cyberRain = Array.from({ length: 64 }, (_, i) => ({
  seedX: (i * 113) % 1440,
  seedY: (i * 71) % 1056,
  speed: 380 + (i % 4) * 55,
  color: i % 3 === 0 ? 'rgba(236, 72, 153, 0.42)' : 'rgba(34, 211, 238, 0.44)'
}));

const cyberSparks = Array.from({ length: 20 }, (_, i) => ({
  seedX: (i * 157 + 90) % 1440,
  seedY: (i * 93) % 1056,
  speedY: 24 + (i % 3) * 8,
  phase: i * 0.85,
  color: i % 2 === 0 ? 'rgba(236, 72, 153, 0.78)' : 'rgba(34, 211, 238, 0.82)'
}));

const cyberTraffic = Array.from({ length: 5 }, (_, i) => ({
  row: i < 2 ? 0.8 + i * 0.6 : 20.4 + (i - 2) * 0.55,
  speed: (i % 2 === 0 ? 1 : -1) * (135 + i * 28),
  phase: i * 240,
  color: i % 2 === 0 ? '#ec4899' : '#22d3ee'
}));

// Ambient raindrops for global Rain weather mode
const rainDrops = Array.from({ length: 70 }, (_, i) => ({
  seedX: (i * 97) % 1600,
  seedY: (i * 53) % 900,
  speed: 360 + (i % 4) * 45
}));

// Global Weather State (persisted across Town, Harbor, Sky Observatory & Frutiger Aero)
const WEATHER_STORAGE_KEY = 'palletweb_weather';
const WEATHER_MODES = ['day', 'sunset', 'rain', 'night'];
const WEATHER_LABELS = {
  day: 'Clear Day',
  sunset: 'Golden Sunset',
  rain: 'Coastal Rain',
  night: 'Starlight Night'
};
let currentWeather = (() => {
  try {
    const saved = localStorage.getItem(WEATHER_STORAGE_KEY);
    return WEATHER_MODES.includes(saved) ? saved : 'day';
  } catch {
    return 'day';
  }
})();

function cycleWeather() {
  const nextIdx = (WEATHER_MODES.indexOf(currentWeather) + 1) % WEATHER_MODES.length;
  currentWeather = WEATHER_MODES[nextIdx];
  try {
    localStorage.setItem(WEATHER_STORAGE_KEY, currentWeather);
  } catch {
    // ignore storage errors
  }
  audio.playPickup();
  return currentWeather;
}

// Global UI Theme Modes (Frutiger Aero Glass & Cyberpunk Neon, mutually exclusive)
const AERO_UI_STORAGE_KEY = 'palletweb_aero_ui';
const CYBER_UI_STORAGE_KEY = 'palletweb_cyber_ui';
let aeroUiEnabled = (() => {
  try {
    return localStorage.getItem(AERO_UI_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
})();
let cyberUiEnabled = (() => {
  try {
    return localStorage.getItem(CYBER_UI_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
})();
if (cyberUiEnabled && aeroUiEnabled) {
  aeroUiEnabled = false;
}

function syncUiThemes() {
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('theme-aero', aeroUiEnabled);
    document.body.classList.toggle('theme-cyber', cyberUiEnabled);
  }
}
syncUiThemes();

function persistUiThemes() {
  try {
    localStorage.setItem(AERO_UI_STORAGE_KEY, String(aeroUiEnabled));
    localStorage.setItem(CYBER_UI_STORAGE_KEY, String(cyberUiEnabled));
  } catch {
    // ignore storage errors
  }
}

function toggleAeroUi() {
  aeroUiEnabled = !aeroUiEnabled;
  if (aeroUiEnabled) cyberUiEnabled = false;
  syncUiThemes();
  persistUiThemes();
  return aeroUiEnabled;
}

function toggleCyberUi() {
  cyberUiEnabled = !cyberUiEnabled;
  if (cyberUiEnabled) aeroUiEnabled = false;
  syncUiThemes();
  persistUiThemes();
  return cyberUiEnabled;
}

// ---------- GAME STATE ----------
const keys = { up: false, down: false, left: false, right: false };
let activeDialogue = null; // { speaker, lines, index }
let activePageId = null;
let activeArcade = null; // { gameId, controller }
let openedFromBuildingId = null;
let isTransitioning = false;
let doorCooldown = 0;
let animClock = 0;
let stepSoundTimer = 0;
let currentNearby = null; // { label, x, y, onInteract }

// ---------- CANVAS RESIZE ----------
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ---------- CAMERA ----------
function getCamera() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const worldW = currentScene.cols * TILE_SIZE;
  const worldH = currentScene.rows * TILE_SIZE;

  let camX = player.x + player.width / 2 - vw / 2;
  let camY = player.y + player.height / 2 - vh / 2;

  if (worldW <= vw) {
    camX = (worldW - vw) / 2;
  } else {
    camX = Math.max(0, Math.min(worldW - vw, camX));
  }

  if (worldH <= vh) {
    camY = (worldH - vh) / 2;
  } else {
    camY = Math.max(0, Math.min(worldH - vh, camY));
  }
  return { camX, camY };
}

// ---------- SCENE SWITCHING ----------
function updateNavHighlight() {
  navLinks.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.page === activePageId);
  });
  navArcadeBtn.classList.toggle('active', !activePageId && currentScene.id === 'hut');
  const playerRow = (player.y + 42) / TILE_SIZE;
  navHarborBtn?.classList.toggle(
    'active',
    !activePageId && currentScene.id === 'overworld' && playerRow >= 25
  );
  navSkyBtn?.classList.toggle('active', !activePageId && currentScene.id === 'observatory');
  navAeroBtn?.classList.toggle('active', !activePageId && currentScene.id === 'aero');
  navCyberBtn?.classList.toggle('active', !activePageId && currentScene.id === 'cyber');
}

function switchScene(targetSceneId, targetCol, targetRow, targetDir = 'down') {
  const nextScene = scenes[targetSceneId];
  if (!nextScene || isTransitioning) return;

  isTransitioning = true;
  clearMovementKeys();
  closeDialogue();
  closePage();
  closeArcade();
  audio.playDoor();
  transitionOverlay.classList.add('active');

  setTimeout(() => {
    currentScene = nextScene;
    rebuildBoundaries(currentScene);
    player.x = targetCol * TILE_SIZE;
    player.y = targetRow * TILE_SIZE - 16;
    player.dir = targetDir;
    player.moving = false;
    doorCooldown = 0.7;
    currentNearby = null;
    updateZoneLabel();
    updateNavHighlight();

    transitionOverlay.classList.remove('active');
    isTransitioning = false;
  }, 220);
}

// ---------- DIALOGUE SYSTEM ----------
function faceNpcTowardPlayer(npc) {
  const dx = player.x + player.width / 2 - (npc.col * TILE_SIZE + TILE_SIZE / 2);
  const dy = player.y + 42 - (npc.row * TILE_SIZE + TILE_SIZE / 2);
  if (Math.abs(dx) > Math.abs(dy)) {
    npc.dir = dx < 0 ? 'left' : 'right';
  } else {
    npc.dir = dy < 0 ? 'up' : 'down';
  }
}

function getDynamicHighScoreLines(speakerName, customLines = []) {
  const s = getHighScores();
  const allIds = Object.keys(ARCADE_GAMES);
  let playedCount = 0;
  let totalScore = 0;
  for (const id of allIds) {
    const val = s[id] || 0;
    if (val > 0) playedCount++;
    totalScore += val;
  }
  const classicsLine = `SERPENT 88: ${s.snake}  |  STAR BLASTER: ${s.shooter}\nBRICK BREAKER: ${s.breakout}  |  FOREST RUNNER: ${s.runner}`;
  const extraLine = `GRAND PIXEL AUTO: ${s.gta1}  |  SUPER PIXEL BROS: ${s.mario}\nTETRIS DX: ${s.tetris}  |  WIN 95: ${s.windows}  |  MC 3D: ${s.minecraft}  |  RHYTHM: ${s.rhythm}\nFISHING: ${s.fishing}  |  TELESCOPE: ${s.telescope}  |  AERO: ${s.aero}`;
  const summaryLine = `All Zone & Arcade Records: ${playedCount}/${allIds.length} Played  |  Total Score: ${totalScore}`;
  if (speakerName === 'HIGH SCORE BOARD') {
    return [
      `Arcade Classics Records:\n${classicsLine}`,
      `New Machines & Horizon Records:\n${extraLine}`,
      `${summaryLine}\nBeat any high score and your new record is saved automatically!`
    ];
  }
  const intro = customLines?.length
    ? customLines
    : ['Welcome to the Forest Arcade Hut! Walk up to any cabinet (or click it) to play.'];
  return [
    ...intro,
    `Classics High Scores:\n${classicsLine}`,
    `New Machines & Horizon High Scores:\n${extraLine}`,
    summaryLine
  ];
}

function getDynamicFishLines(customLines = []) {
  const dex = getFishDex();
  const bestFish = getHighScore('fishing');
  const intro = customLines?.length
    ? customLines
    : ['Ahoy, traveler! Welcome to Starlight Harbor!'];
  return [
    ...intro,
    `Harbor Fish Dex: ${dex.caughtIds.length} / ${dex.speciesCount} species discovered (${dex.totalCaught} total catches)!\nBest Starlight Fishing Score: ${bestFish}`
  ];
}

const portraitCache = new Map();

function getCodexPortraitUrl(spriteKey) {
  if (portraitCache.has(spriteKey)) return portraitCache.get(spriteKey);
  const sheet = spriteKey === 'player' ? atlas.player : atlas[spriteKey];
  const srcCanvas = sheet?.down?.[0] || sheet?.[0] || null;
  let url = '';
  if (srcCanvas && typeof srcCanvas.toDataURL === 'function') {
    url = srcCanvas.toDataURL();
  }
  portraitCache.set(spriteKey, url);
  return url;
}

const heartParticles = [];

function spawnHeartParticle(npc, text = '+3 ♥') {
  if (!npc) return;
  heartParticles.push({
    x: npc.col * TILE_SIZE + TILE_SIZE / 2,
    y: npc.row * TILE_SIZE - 18,
    text,
    life: 0,
    maxLife: 1.35
  });
}

function getNpcDialogueLines(npc) {
  const baseLines = Array.isArray(npc.lines) ? [...npc.lines] : [];
  if (currentScene.id !== 'hut' && npc.weatherLines?.[currentWeather]) {
    baseLines.push(npc.weatherLines[currentWeather]);
  }
  const aff = getAffection(npc.id);
  const tierLines = aff.profile?.tierLines;
  if (tierLines) {
    for (const lv of [5, 4, 2]) {
      if (aff.level >= lv && tierLines[lv]) {
        baseLines.push(`[好感度 Lv.${lv}] ${tierLines[lv]}`);
        break;
      }
    }
  }
  return baseLines;
}

function updateDialogueAffectionUi(npc) {
  if (!npc) {
    dialogueAffection?.classList.add('hidden');
    dialogueActions?.classList.add('hidden');
    return;
  }
  const aff = getAffection(npc.id);
  dialogueAffection?.classList.remove('hidden');
  dialogueActions?.classList.remove('hidden');
  if (dialogueAffRank) dialogueAffRank.textContent = `好感度 Lv.${aff.level}・${aff.tierLabel.split(' · ')[0]}`;
  if (dialogueAffHearts) dialogueAffHearts.textContent = aff.heartsStr;
  if (dialogueAffFill) dialogueAffFill.style.width = `${aff.points}%`;
  if (dialogueAffPts) dialogueAffPts.textContent = `${aff.points}/100`;
  if (bondGiftBtn) bondGiftBtn.textContent = `🎁 ${aff.profile.favoriteGift} を贈る (+14)`;
  if (bondMusicBtn) {
    bondMusicBtn.textContent = audio.isMusicPlaying() ? '🎵 再生中の曲をシェア (+14)' : '🎵 音楽をシェア (+10)';
  }
}

function interactWithNpc(npc) {
  if (!npc.isSmallPet && !npc.isCat) {
    faceNpcTowardPlayer(npc);
  }
  markAiChanMet(npc.id);
  const res = addAffection(npc.id, 3);
  spawnHeartParticle(npc, res.leveledUp ? `★ Lv.${res.state.level} ♥` : `+${res.delta || 3} ♥`);
  audio.playHeartChime(res.leveledUp);
  startDialogue(npc.name, getNpcDialogueLines(npc), {
    npc,
    dynamicHighScore: Boolean(npc.dynamicHighScore),
    dynamicFishDex: Boolean(npc.dynamicFishDex)
  });
}

function renderLoreCodex(container) {
  if (!container) return;
  const metSet = new Set(getMetAiChans());
  const affSummary = getAffectionSummary();
  container.innerHTML = '';

  const banner = document.createElement('section');
  banner.className = 'lore-banner';

  const bannerHead = document.createElement('div');
  bannerHead.className = 'lore-banner-head';
  const h3 = document.createElement('h3');
  h3.textContent = WORLD_LORE.title;
  const progress = document.createElement('span');
  progress.className = 'lore-progress-pill';
  progress.textContent = `Met ${metSet.size}/${AI_CHAN_CODEX.length} • Bonded ${affSummary.bondedCount}/${affSummary.npcCount}`;
  bannerHead.append(h3, progress);

  const premise = document.createElement('p');
  premise.textContent = WORLD_LORE.premise;
  banner.append(bannerHead, premise);
  container.appendChild(banner);

  const compassGrid = document.createElement('div');
  compassGrid.className = 'lore-compass-grid';
  for (const item of WORLD_LORE.compass) {
    const card = document.createElement('div');
    card.className = 'lore-compass-card';
    const title = document.createElement('strong');
    title.textContent = item.zone;
    const epoch = document.createElement('span');
    epoch.className = 'lore-compass-epoch';
    epoch.textContent = item.epoch;
    const summary = document.createElement('p');
    summary.textContent = item.summary;
    card.append(title, epoch, summary);
    compassGrid.appendChild(card);
  }
  container.appendChild(compassGrid);

  const codexGrid = document.createElement('div');
  codexGrid.className = 'lore-codex-grid';
  for (const entry of AI_CHAN_CODEX) {
    const isMet = metSet.has(entry.id);
    const card = document.createElement('article');
    card.className = 'lore-card';
    card.style.setProperty('--card-accent', entry.accent);

    const head = document.createElement('div');
    head.className = 'lore-card-head';

    const img = document.createElement('img');
    img.className = 'lore-portrait';
    img.alt = `${entry.name} pixel portrait`;
    img.src = getCodexPortraitUrl(entry.spriteKey);

    const titleBox = document.createElement('div');
    titleBox.className = 'lore-card-title';
    const nameEl = document.createElement('h4');
    nameEl.textContent = entry.name;
    const epithetEl = document.createElement('div');
    epithetEl.className = 'lore-epithet';
    epithetEl.textContent = entry.epithet;
    titleBox.append(nameEl, epithetEl);

    head.append(img, titleBox);

    const metaRow = document.createElement('div');
    metaRow.className = 'lore-meta-row';
    const guildTag = document.createElement('span');
    guildTag.className = 'lore-guild-tag';
    guildTag.textContent = entry.guild;
    const metBadge = document.createElement('span');
    metBadge.className = `lore-met-badge ${isMet ? 'met' : 'unmet'}`;
    metBadge.textContent = isMet ? '✓ Met' : `Explore: ${entry.zone}`;
    metaRow.append(guildTag, metBadge);

    const quote = document.createElement('p');
    quote.className = 'lore-quote';
    quote.textContent = `"${entry.quote}"`;

    const bio = document.createElement('p');
    bio.className = 'lore-bio';
    bio.textContent = entry.bio;

    card.append(head, metaRow, quote, bio);

    if (entry.id !== 'gemini') {
      const aff = getAffection(entry.id);
      const affRow = document.createElement('div');
      affRow.className = 'lore-affection-row';
      const affHead = document.createElement('div');
      affHead.className = 'lore-affection-head';
      const affLabel = document.createElement('span');
      affLabel.textContent = `好感度 Lv.${aff.level} ${aff.heartsStr}`;
      const affPts = document.createElement('span');
      affPts.textContent = `${aff.points}/100`;
      affHead.append(affLabel, affPts);
      const giftLine = document.createElement('div');
      giftLine.className = 'lore-affection-gift';
      giftLine.textContent = `好きなプレゼント: ${aff.profile.favoriteGift}`;
      const affBar = document.createElement('div');
      affBar.className = 'lore-affection-bar';
      const affFill = document.createElement('div');
      affFill.className = 'lore-affection-fill';
      affFill.style.width = `${aff.points}%`;
      affBar.appendChild(affFill);
      affRow.append(affHead, giftLine, affBar);
      card.appendChild(affRow);
    }

    codexGrid.appendChild(card);
  }
  container.appendChild(codexGrid);
}

function startDialogue(speaker, lines, { npc = null, dynamicHighScore = false, dynamicFishDex = false } = {}) {
  const finalLines = dynamicFishDex
    ? getDynamicFishLines(lines)
    : dynamicHighScore
    ? getDynamicHighScoreLines(speaker, lines)
    : lines;
  activeDialogue = { speaker, lines: finalLines, index: 0, npc };
  dialogueSpeaker.textContent = speaker;
  dialogueText.textContent = finalLines[0];
  updateDialogueAffectionUi(npc);
  dialogueBox.classList.remove('hidden');
  audio.playDialogue();
}

function advanceDialogue() {
  if (!activeDialogue) return;
  activeDialogue.index++;
  if (activeDialogue.index >= activeDialogue.lines.length) {
    closeDialogue();
  } else {
    dialogueText.textContent = activeDialogue.lines[activeDialogue.index];
    audio.playDialogue();
  }
}

function closeDialogue() {
  if (!activeDialogue) return;
  activeDialogue = null;
  dialogueAffection?.classList.add('hidden');
  dialogueActions?.classList.add('hidden');
  dialogueBox.classList.add('hidden');
  audio.playClose();
}

// ---------- WEBSITE MODAL SYSTEM ----------
function openPage(pageId, { viaDoor = false, initialTab = 'build' } = {}) {
  const page = PAGES[pageId];
  if (!page) return;

  activePageId = pageId;
  pageKicker.textContent = page.kicker;
  pageTitle.textContent = page.title;
  pageBody.innerHTML = page.html;

  if (!viaDoor) {
    pageTeleportBtn.classList.remove('hidden');
    pageTeleportBtn.onclick = () => {
      teleportToBuilding(pageId);
      closePage();
    };
  } else {
    pageTeleportBtn.classList.add('hidden');
  }

  updateNavHighlight();

  const openLoreBtn = document.getElementById('open-lore-codex-btn');
  if (openLoreBtn) {
    openLoreBtn.addEventListener('click', () => {
      audio.playBlip(640, 0.05);
      openPage('devlog', { viaDoor: false, initialTab: 'lore' });
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = document.getElementById('form-status');
      const name = document.getElementById('c-name').value.trim();
      status.textContent = `Thanks, ${name || 'Trainer'}! Your letter was delivered to the Post Office.`;
      status.classList.remove('hidden');
      contactForm.reset();
      audio.playDoor();
    });
  }

  const devlogStatsEl = document.getElementById('devlog-live-stats');
  if (devlogStatsEl) {
    const scores = getHighScores();
    const allIds = Object.keys(ARCADE_GAMES);
    const playedCount = allIds.filter((id) => (scores[id] || 0) > 0).length;
    const dex = getFishDex();
    const metList = getMetAiChans();
    const affSummary = getAffectionSummary();
    const activeTrack = audio.getMusicTrack();
    const pills = [
      `Total Minigames: ${allIds.length} (Played: ${playedCount})`,
      `AI-Chans Met: ${metList.length}/${AI_CHAN_CODEX.length}`,
      `NPC 好感度: ${affSummary.bondedCount}/${affSummary.npcCount} Bonded`,
      `Sky Weather: ${WEATHER_LABELS[currentWeather]}`,
      `UI Theme: ${cyberUiEnabled ? 'Cyber Neon' : aeroUiEnabled ? 'Aero Glass' : 'Classic Dark'}`,
      `Music: ${audio.isMusicPlaying() ? `${(activeTrack || 'lofi').toUpperCase()} ♪` : 'Paused'}`,
      `Fish Dex: ${dex.caughtIds.length}/${dex.speciesCount}`,
      `Synth Beat Best: ${scores.rhythm}`,
      `Cyber Runner Best: ${scores.cyberRunner}`,
      `Aero Bubble Lab Best: ${scores.aero}`,
      `Telescope Best: ${scores.telescope}`,
      `Fishing Best: ${scores.fishing}`,
      `Serpent 88 Best: ${scores.snake}`
    ];
    devlogStatsEl.innerHTML = '';
    for (const label of pills) {
      const span = document.createElement('span');
      span.className = 'devlog-stat-pill';
      span.textContent = label;
      devlogStatsEl.appendChild(span);
    }

    pageBody.querySelectorAll('.devlog-warp-btn[data-warp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.warp;
        if (dest === 'hut') {
          switchScene('hut', scenes.hut.spawn.col, scenes.hut.spawn.row, 'up');
        } else if (dest === 'observatory') {
          const os = scenes.observatory.spawn || { col: 11, row: 14.5 };
          switchScene('observatory', os.col, os.row, 'up');
        } else if (dest === 'aero') {
          const as = scenes.aero.spawn || { col: 25.5, row: 11.0 };
          switchScene('aero', as.col, as.row, 'left');
        } else if (dest === 'cyber') {
          const cs = scenes.cyber.spawn || { col: 3.5, row: 11.0 };
          switchScene('cyber', cs.col, cs.row, 'right');
        } else if (dest === 'harbor') {
          const hs = scenes.overworld.harborSpawn || { col: 15.5, row: 28.5 };
          if (currentScene.id !== 'overworld') {
            switchScene('overworld', hs.col, hs.row, 'down');
          } else {
            closePage();
            closeDialogue();
            player.x = hs.col * TILE_SIZE;
            player.y = hs.row * TILE_SIZE - 16;
            player.dir = 'down';
            doorCooldown = 0.6;
            updateZoneLabel();
            updateNavHighlight();
            audio.playBlip(640, 0.06);
          }
        }
      });
    });

    const buildPanel = document.getElementById('devlog-panel-build');
    const lorePanel = document.getElementById('devlog-panel-lore');
    const loreRoot = document.getElementById('lore-codex-root');
    const tabButtons = pageBody.querySelectorAll('.devlog-tab[data-devlog-tab]');

    const setActiveDevlogTab = (tabName) => {
      const showLore = tabName === 'lore';
      tabButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.devlogTab === tabName);
      });
      buildPanel?.classList.toggle('hidden', showLore);
      lorePanel?.classList.toggle('hidden', !showLore);
      if (showLore && loreRoot) {
        renderLoreCodex(loreRoot);
      }
    };

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playBlip(600, 0.05);
        setActiveDevlogTab(btn.dataset.devlogTab);
      });
    });

    if (initialTab === 'lore') {
      setActiveDevlogTab('lore');
    }
  }

  const aeroThemeBtn = document.getElementById('aero-theme-toggle-btn');
  if (aeroThemeBtn) {
    aeroThemeBtn.textContent = aeroUiEnabled
      ? '✨ Aero Glass UI: ON (Switch to Dark)'
      : '✨ Toggle Frutiger Aero Glass UI';
    aeroThemeBtn.addEventListener('click', () => {
      const next = toggleAeroUi();
      audio.playBubblePop();
      aeroThemeBtn.textContent = next
        ? '✨ Aero Glass UI: ON (Switch to Dark)'
        : '✨ Toggle Frutiger Aero Glass UI';
    });
  }

  const aeroGameBtn = document.getElementById('aero-launch-game-btn');
  if (aeroGameBtn) {
    aeroGameBtn.addEventListener('click', () => {
      closePage();
      openArcade({ id: 'aero', name: 'AERO BUBBLE LAB' });
    });
  }

  const cyberThemeBtn = document.getElementById('cyber-theme-toggle-btn');
  if (cyberThemeBtn) {
    cyberThemeBtn.textContent = cyberUiEnabled
      ? '⚡ Cyber Neon UI: ON (Switch to Dark)'
      : '⚡ Toggle Cyberpunk Neon UI';
    cyberThemeBtn.addEventListener('click', () => {
      const next = toggleCyberUi();
      audio.playCyberZap();
      cyberThemeBtn.textContent = next
        ? '⚡ Cyber Neon UI: ON (Switch to Dark)'
        : '⚡ Toggle Cyberpunk Neon UI';
    });
  }

  const cyberGameBtn = document.getElementById('cyber-launch-game-btn');
  if (cyberGameBtn) {
    cyberGameBtn.addEventListener('click', () => {
      closePage();
      openArcade({ id: 'cyberRunner', name: 'NEON CYBER RUNNER' });
    });
  }

  pageBackdrop.classList.remove('hidden');
}

function closePage() {
  if (!activePageId) return;
  const closedId = activePageId;
  activePageId = null;
  pageBackdrop.classList.add('hidden');
  updateNavHighlight();
  audio.playClose();
  doorCooldown = 0.6;

  const b = currentScene.buildings.find(
    (item) => item.id === closedId || item.pageId === closedId
  );
  if (b) {
    const hb = player.getHitbox();
    const doorRect = {
      x: b.doorCol * TILE_SIZE,
      y: b.doorRow * TILE_SIZE,
      w: TILE_SIZE,
      h: TILE_SIZE
    };
    if (rectsOverlap(hb, doorRect)) {
      player.x = b.spawnCol * TILE_SIZE;
      player.y = b.spawnRow * TILE_SIZE - 16;
      player.dir = 'down';
    }
  }
}

function triggerDoorTransition(building) {
  if (isTransitioning || activePageId || activeArcade) return;
  isTransitioning = true;
  clearMovementKeys();
  audio.playDoor();
  transitionOverlay.classList.add('active');

  setTimeout(() => {
    transitionOverlay.classList.remove('active');
    isTransitioning = false;
    if (building.arcadeId) {
      openArcade(
        { id: building.arcadeId, name: building.name },
        { fromBuildingId: building.id }
      );
    } else {
      openPage(building.pageId || building.id, { viaDoor: true });
    }
  }, 220);
}

function teleportToBuilding(pageId) {
  for (const sceneId of ['overworld', 'aero', 'cyber']) {
    const targetBuilding = scenes[sceneId]?.buildings.find(
      (item) => item.id === pageId || item.pageId === pageId
    );
    if (!targetBuilding) continue;

    if (currentScene.id !== sceneId) {
      switchScene(sceneId, targetBuilding.spawnCol, targetBuilding.spawnRow, 'up');
      return;
    }
    player.x = targetBuilding.spawnCol * TILE_SIZE;
    player.y = targetBuilding.spawnRow * TILE_SIZE - 16;
    player.dir = 'up';
    doorCooldown = 0.4;
    return;
  }
}

function teleportToSquare() {
  closeDialogue();
  closePage();
  closeArcade();
  if (currentScene.id !== 'overworld') {
    switchScene('overworld', scenes.overworld.spawn.col, scenes.overworld.spawn.row, 'down');
    return;
  }
  player.x = scenes.overworld.spawn.col * TILE_SIZE;
  player.y = scenes.overworld.spawn.row * TILE_SIZE - 16;
  player.dir = 'down';
}

// ---------- ARCADE CABINET MODAL ----------
function openArcade(cabinet, { fromBuildingId = null } = {}) {
  if (activeArcade || isTransitioning) return;
  const meta = ARCADE_GAMES[cabinet.id];
  if (!meta) return;

  openedFromBuildingId = fromBuildingId;
  clearMovementKeys();
  closeDialogue();
  closePage();

  arcadeFrame.style.setProperty('--arcade-accent', meta.accentColor);
  arcadeTitle.textContent = meta.title;
  arcadeSubtitle.textContent = meta.subtitle;
  arcadeHintEl.textContent = meta.controlsHint;
  arcadeScoreEl.textContent = '0';
  arcadeBestEl.textContent = String(getHighScore(cabinet.id));
  arcadeStatusEl.textContent = meta.description;
  arcadeCanvas.style.cursor =
    cabinet.id === 'minecraft' || cabinet.id === 'telescope' || cabinet.id === 'droneZap'
      ? 'crosshair'
      : cabinet.id === 'windows'
      ? 'default'
      : 'pointer';

  arcadeBackdrop.classList.remove('hidden');
  audio.playDoor();

  const controller = launchMinigame(cabinet.id, arcadeCanvas, {
    onScore: (score) => {
      arcadeScoreEl.textContent = String(score);
    },
    onBestScore: (best) => {
      arcadeBestEl.textContent = String(best);
    },
    onStatus: (text) => {
      arcadeStatusEl.textContent = text;
    },
    audio
  });

  activeArcade = { gameId: cabinet.id, controller };
}

let arcadeEnteredNativeFs = false;

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function syncFullscreenUi() {
  const inFs = Boolean(getFullscreenElement());
  fullscreenToggle.classList.toggle('active', inFs);
  fullscreenToggle.textContent = inFs ? '⤢' : '⛶';
  fullscreenToggle.title = inFs ? 'Exit fullscreen' : 'Toggle fullscreen';
  resizeCanvas();
}

function togglePageFullscreen() {
  const fsEl = getFullscreenElement();
  if (fsEl) {
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
    audio.playBlip(520, 0.05);
  } else {
    const root = document.documentElement;
    (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root)?.catch?.(() => {});
    audio.playBlip(700, 0.05);
  }
}

function setArcadeFullscreen(enabled) {
  const active = Boolean(enabled);
  arcadeBackdrop.classList.toggle('arcade-fullscreen', active);
  arcadeFrame.classList.toggle('arcade-fullscreen', active);
  arcadeFullscreenBtn.classList.toggle('active', active);
  arcadeFullscreenBtn.textContent = active ? '⤢ Exit Full' : '⛶ Fullscreen';
  if (active) {
    if (!getFullscreenElement()) {
      arcadeEnteredNativeFs = true;
      (arcadeBackdrop.requestFullscreen || arcadeBackdrop.webkitRequestFullscreen)?.call(arcadeBackdrop)?.catch?.(() => {});
    }
  } else if (arcadeEnteredNativeFs && getFullscreenElement() === arcadeBackdrop) {
    arcadeEnteredNativeFs = false;
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  } else {
    arcadeEnteredNativeFs = false;
  }
}

function toggleArcadeFullscreen() {
  if (!activeArcade) return;
  const next = !arcadeFrame.classList.contains('arcade-fullscreen');
  setArcadeFullscreen(next);
  audio.playBlip(next ? 700 : 520, 0.05);
}

function handleFullscreenChange() {
  const fsEl = getFullscreenElement();
  if (!fsEl && arcadeEnteredNativeFs && arcadeFrame.classList.contains('arcade-fullscreen')) {
    arcadeEnteredNativeFs = false;
    arcadeBackdrop.classList.remove('arcade-fullscreen');
    arcadeFrame.classList.remove('arcade-fullscreen');
    arcadeFullscreenBtn.classList.remove('active');
    arcadeFullscreenBtn.textContent = '⛶ Fullscreen';
  }
  syncFullscreenUi();
}

document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

function closeArcade() {
  if (!activeArcade) return;
  const fromBuildingId = openedFromBuildingId;
  openedFromBuildingId = null;
  setArcadeFullscreen(false);
  activeArcade.controller.destroy();
  activeArcade = null;
  arcadeBackdrop.classList.add('hidden');
  clearMovementKeys();
  audio.playClose();
  doorCooldown = Math.max(doorCooldown, 0.5);

  if (fromBuildingId) {
    const b = currentScene.buildings.find((item) => item.id === fromBuildingId);
    if (b) {
      const hb = player.getHitbox();
      const doorRect = {
        x: b.doorCol * TILE_SIZE,
        y: b.doorRow * TILE_SIZE,
        w: TILE_SIZE,
        h: TILE_SIZE
      };
      if (rectsOverlap(hb, doorRect)) {
        player.x = b.spawnCol * TILE_SIZE;
        player.y = b.spawnRow * TILE_SIZE - 16;
        player.dir = 'down';
      }
    }
  }
}

// ---------- INPUT HANDLING ----------
function clearMovementKeys() {
  keys.up = keys.down = keys.left = keys.right = false;
}

window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    if (e.key === 'Escape') closePage();
    return;
  }

  if (e.key === 'Escape') {
    if (activeArcade) {
      if (arcadeFrame.classList.contains('arcade-fullscreen')) {
        setArcadeFullscreen(false);
      } else {
        closeArcade();
      }
    }
    else if (activePageId) closePage();
    else if (activeDialogue) closeDialogue();
    else controlsPanel.classList.add('hidden');
    return;
  }

  // Minigame owns keyboard input while open
  if (activeArcade || activePageId) return;

  if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    if (activeDialogue) {
      advanceDialogue();
    } else if (currentNearby) {
      currentNearby.onInteract();
    }
    return;
  }

  if (activeDialogue) return;

  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

window.addEventListener('blur', clearMovementKeys);

// Overworld D-Pad bindings
document.querySelectorAll('.dpad-btn[data-dir]').forEach((btn) => {
  const dir = btn.dataset.dir;
  const press = (e) => {
    e.preventDefault();
    keys[dir] = true;
    btn.classList.add('pressed');
  };
  const release = () => {
    keys[dir] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
});

document.getElementById('dpad-action').addEventListener('click', () => {
  if (activeDialogue) advanceDialogue();
  else if (currentNearby) currentNearby.onInteract();
});

// On-screen Arcade Pad bindings
document.querySelectorAll('.arcade-pad-btn[data-arcade-ctrl]').forEach((btn) => {
  const action = btn.dataset.arcadeCtrl;
  const press = (e) => {
    e.preventDefault();
    btn.classList.add('pressed');
    if (activeArcade) activeArcade.controller.setControl(action, true);
  };
  const release = () => {
    btn.classList.remove('pressed');
    if (activeArcade) activeArcade.controller.setControl(action, false);
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
});

// UI Button listeners
dialogueBox.addEventListener('click', advanceDialogue);
pageCloseBtn.addEventListener('click', closePage);
pageBackdrop.addEventListener('click', (e) => {
  if (e.target === pageBackdrop) closePage();
});

arcadeFullscreenBtn.addEventListener('click', toggleArcadeFullscreen);
arcadeRestartBtn.addEventListener('click', () => {
  if (activeArcade) {
    activeArcade.controller.restart();
    audio.playBlip(620, 0.06);
  }
});
arcadeCloseBtn.addEventListener('click', closeArcade);
arcadeBackdrop.addEventListener('click', (e) => {
  if (e.target === arcadeBackdrop) closeArcade();
});

navLinks.forEach((btn) => {
  btn.addEventListener('click', () => {
    closeDialogue();
    closeArcade();
    audio.playBlip(580, 0.05);
    openPage(btn.dataset.page, { viaDoor: false });
  });
});

navArcadeBtn.addEventListener('click', () => {
  if (currentScene.id === 'hut') {
    closePage();
    closeDialogue();
    closeArcade();
    player.x = scenes.hut.spawn.col * TILE_SIZE;
    player.y = scenes.hut.spawn.row * TILE_SIZE - 16;
    player.dir = 'up';
    audio.playBlip(680, 0.06);
  } else {
    switchScene('hut', scenes.hut.spawn.col, scenes.hut.spawn.row, 'up');
  }
});

function interactWeatherPedestal() {
  const mode = cycleWeather();
  startDialogue('WEATHER PEDESTAL', [
    `Attuned the global sky to ${WEATHER_LABELS[mode]}!`,
    'Clear Day, Golden Sunset, Coastal Rain, and Starlight Night sync across Town Square, Wilderness, Harbor, Sky Observatory, and Frutiger Aero.'
  ]);
}

let lastSelectedTrackId = 'town';

function getRecommendedTrackForZone(sceneId, col, row) {
  if (sceneId === 'hut') return 'arcade';
  if (sceneId === 'observatory') return 'lofi';
  if (sceneId === 'aero') return 'aero';
  if (sceneId === 'cyber') return 'cyber';
  if (row >= 25) return 'harbor';
  if (col >= 29) return 'wilderness';
  return 'town';
}

function syncMusicUi() {
  const playing = audio.isMusicPlaying();
  const trackId = audio.getMusicTrack();
  if (trackId) lastSelectedTrackId = trackId;
  const track = MUSIC_TRACKS.find((t) => t.id === trackId) || null;

  musicToggle?.classList.toggle('active', playing);
  musicEq?.classList.toggle('playing', playing);
  if (musicNowPlaying) {
    musicNowPlaying.textContent = playing && track ? track.title : 'Soundtrack Paused';
  }
  if (musicZoneBadge) {
    musicZoneBadge.textContent =
      playing && track ? `${track.zone} • ${track.bpm} BPM` : '7 zone themes ready';
  }
  if (musicPlayPauseBtn) {
    musicPlayPauseBtn.textContent = playing ? '⏸ Pause' : '▶ Play';
  }
  musicTrackList?.querySelectorAll('.music-track-btn').forEach((btn) => {
    btn.classList.toggle('active', playing && btn.dataset.track === trackId);
  });
  if (activeDialogue?.npc) {
    updateDialogueAffectionUi(activeDialogue.npc);
  }
}

if (musicTrackList) {
  musicTrackList.innerHTML = '';
  for (const track of MUSIC_TRACKS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'music-track-btn';
    btn.dataset.track = track.id;
    btn.style.setProperty('--track-accent', track.accent);
    const titleEl = document.createElement('strong');
    titleEl.textContent = track.title;
    const subEl = document.createElement('span');
    subEl.textContent = `${track.zone} · ${track.bpm} BPM`;
    btn.append(titleEl, subEl);
    btn.addEventListener('click', () => {
      audio.toggleMusic(track.id);
      syncMusicUi();
    });
    musicTrackList.appendChild(btn);
  }
}

if (musicVolumeSlider && musicVolLabel) {
  const initialPct = Math.round(audio.getMusicVolume() * 100);
  musicVolumeSlider.value = String(initialPct);
  musicVolLabel.textContent = `${initialPct}%`;
  musicVolumeSlider.addEventListener('input', () => {
    const pct = Number(musicVolumeSlider.value);
    audio.setMusicVolume(pct / 100);
    musicVolLabel.textContent = `${pct}%`;
  });
}

if (musicAutoZoneCheckbox) {
  musicAutoZoneCheckbox.checked = audio.isAutoZoneMusic();
  musicAutoZoneCheckbox.addEventListener('change', () => {
    audio.setAutoZoneMusic(musicAutoZoneCheckbox.checked);
    if (musicAutoZoneCheckbox.checked && audio.isMusicPlaying()) {
      const col = (player.x + player.width / 2) / TILE_SIZE;
      const row = (player.y + 42) / TILE_SIZE;
      const rec = getRecommendedTrackForZone(currentScene.id, col, row);
      if (audio.getMusicTrack() !== rec) {
        audio.playTrack(rec);
        syncMusicUi();
      }
    }
  });
}

musicPrevBtn?.addEventListener('click', () => {
  audio.prevTrack();
  syncMusicUi();
});

musicPlayPauseBtn?.addEventListener('click', () => {
  if (audio.isMusicPlaying()) {
    audio.stopMusic();
  } else {
    const col = (player.x + player.width / 2) / TILE_SIZE;
    const row = (player.y + 42) / TILE_SIZE;
    audio.playTrack(lastSelectedTrackId || getRecommendedTrackForZone(currentScene.id, col, row));
  }
  syncMusicUi();
});

musicNextBtn?.addEventListener('click', () => {
  audio.nextTrack();
  syncMusicUi();
});

musicPlayRhythmBtn?.addEventListener('click', () => {
  musicPanel?.classList.add('hidden');
  openArcade({ id: 'rhythm', name: 'SYNTH BEAT STAGE' });
});

syncMusicUi();

dialogueActions?.querySelectorAll('.bond-btn[data-bond-action]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!activeDialogue?.npc) return;
    const npc = activeDialogue.npc;
    const action = btn.dataset.bondAction;
    const track = MUSIC_TRACKS.find((t) => t.id === audio.getMusicTrack());
    const res = getNpcBondReaction(npc.id, action, {
      musicPlaying: audio.isMusicPlaying(),
      trackTitle: track ? track.title : ''
    });
    audio.playHeartChime(res.leveledUp);
    spawnHeartParticle(
      npc,
      res.leveledUp ? `★ Lv.${res.state.level} ♥` : `+${res.delta} ♥`
    );
    const levelBanner = res.leveledUp
      ? `\n\n[♥ 好感度アップ！${npc.name} が Lv.${res.state.level}・${res.state.tierLabel} になりました！]`
      : '';
    activeDialogue.lines = [`${res.reply}${levelBanner}`];
    activeDialogue.index = 0;
    dialogueText.textContent = activeDialogue.lines[0];
    updateDialogueAffectionUi(npc);
  });
});

function interactJukebox() {
  const playing = audio.toggleMusic('lofi');
  syncMusicUi();
  startDialogue('LO-FI SYNTH JUKEBOX', [
    playing
      ? 'Now playing: Celestial Lo-Fi Chords (Fmaj7 - Em7 - Dm9 - Cmaj7). Enjoy the sky breeze!'
      : 'Lo-Fi Synth Jukebox paused. Interact again anytime to spin celestial chill beats.'
  ]);
}

function interactAeroGlobe() {
  const enabled = toggleAeroUi();
  audio.playBubblePop();
  startDialogue('GLOSSY ECO-GLOBE', [
    enabled
      ? 'Frutiger Aero Glass UI enabled! Glossy aqua acrylic panels now shine across the website.'
      : 'Classic Dark UI restored. Spin the Eco-Globe anytime to toggle Glossy Aero Glass mode!'
  ]);
}

function interactAeroStereo() {
  const playing = audio.toggleMusic('aero');
  syncMusicUi();
  audio.playBubblePop();
  startDialogue('AQUA CHIME STEREO', [
    playing
      ? 'Now playing: Crystalline Aero Chimes (Dmaj9 - Bm9 - Gmaj7 - A13). Pure sunlit optimism!'
      : 'Aqua Chime Stereo paused. Interact anytime to spin bright glass synth chords.'
  ]);
}

function interactCyberTerminal() {
  const enabled = toggleCyberUi();
  audio.playCyberZap();
  startDialogue('NEON UI TERMINAL', [
    enabled
      ? 'Cyberpunk Neon UI enabled! Obsidian holo-glass and cyan/magenta chrome now overclock the entire interface.'
      : 'Classic Dark UI restored. Jack back into this terminal anytime to re-enable Cyberpunk Neon mode!'
  ]);
}

function interactCyberDeck() {
  const playing = audio.toggleMusic('cyber');
  syncMusicUi();
  audio.playCyberZap();
  startDialogue('SYNTHWAVE DJ DECK', [
    playing
      ? 'Now playing: Neon Overdrive (124 BPM, Cm - Ab - Bb - Gm). Let the rain-slicked synth bass roll!'
      : 'Synthwave DJ Deck paused. Jack back in anytime to drop Neon Overdrive.'
  ]);
}

navHarborBtn?.addEventListener('click', () => {
  const hs = scenes.overworld.harborSpawn || { col: 15.5, row: 28.5 };
  if (currentScene.id !== 'overworld') {
    switchScene('overworld', hs.col, hs.row, 'down');
    return;
  }
  closePage();
  closeDialogue();
  closeArcade();
  player.x = hs.col * TILE_SIZE;
  player.y = hs.row * TILE_SIZE - 16;
  player.dir = 'down';
  updateZoneLabel();
  updateNavHighlight();
  audio.playBlip(640, 0.06);
});

navSkyBtn?.addEventListener('click', () => {
  const os = scenes.observatory.spawn || { col: 11, row: 14.5 };
  if (currentScene.id !== 'observatory') {
    switchScene('observatory', os.col, os.row, 'up');
    return;
  }
  closePage();
  closeDialogue();
  closeArcade();
  player.x = os.col * TILE_SIZE;
  player.y = os.row * TILE_SIZE - 16;
  player.dir = 'up';
  updateZoneLabel();
  updateNavHighlight();
  audio.playBlip(720, 0.06);
});

navAeroBtn?.addEventListener('click', () => {
  const as = scenes.aero.spawn || { col: 25.5, row: 11.0 };
  if (currentScene.id !== 'aero') {
    switchScene('aero', as.col, as.row, 'left');
    return;
  }
  closePage();
  closeDialogue();
  closeArcade();
  player.x = as.col * TILE_SIZE;
  player.y = as.row * TILE_SIZE - 16;
  player.dir = 'left';
  updateZoneLabel();
  updateNavHighlight();
  audio.playBubblePop();
});

navCyberBtn?.addEventListener('click', () => {
  const cs = scenes.cyber.spawn || { col: 3.5, row: 11.0 };
  if (currentScene.id !== 'cyber') {
    switchScene('cyber', cs.col, cs.row, 'right');
    return;
  }
  closePage();
  closeDialogue();
  closeArcade();
  player.x = cs.col * TILE_SIZE;
  player.y = cs.row * TILE_SIZE - 16;
  player.dir = 'right';
  updateZoneLabel();
  updateNavHighlight();
  audio.playCyberZap();
});

brandBtn.addEventListener('click', teleportToSquare);

fullscreenToggle.addEventListener('click', togglePageFullscreen);

musicToggle?.addEventListener('click', () => {
  controlsPanel.classList.add('hidden');
  musicPanel?.classList.toggle('hidden');
});

closeMusic?.addEventListener('click', () => {
  musicPanel?.classList.add('hidden');
});

soundToggle.addEventListener('click', () => {
  const on = audio.toggle();
  soundToggle.textContent = on ? '🔊' : '🔇';
});

helpToggle.addEventListener('click', () => {
  musicPanel?.classList.add('hidden');
  controlsPanel.classList.toggle('hidden');
});
closeControls.addEventListener('click', () => {
  controlsPanel.classList.add('hidden');
});

// Mouse click directly on buildings / arcade cabinets / NPCs / signs
canvas.addEventListener('click', (e) => {
  if (activePageId || activeArcade || isTransitioning) return;
  if (activeDialogue) {
    advanceDialogue();
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const { camX, camY } = getCamera();
  const wx = e.clientX - rect.left + camX;
  const wy = e.clientY - rect.top + camY;

  // Clicked an arcade cabinet inside the hut?
  if (currentScene.arcades) {
    for (const cab of currentScene.arcades) {
      const cx = cab.col * TILE_SIZE;
      const cy = cab.row * TILE_SIZE - 24;
      if (wx >= cx && wx <= cx + TILE_SIZE && wy >= cy && wy <= cy + 72) {
        openArcade(cab);
        return;
      }
    }
  }

  // Clicked a themed zone minigame kiosk?
  if (currentScene.minigameSpots) {
    for (const spot of currentScene.minigameSpots) {
      const sx = spot.col * TILE_SIZE;
      const sy = spot.row * TILE_SIZE;
      if (wx >= sx && wx <= sx + TILE_SIZE && wy >= sy - 12 && wy <= sy + TILE_SIZE) {
        openArcade(spot);
        return;
      }
    }
  }

  // Clicked a building? Open webpage or enter Forest Hut!
  for (const b of currentScene.buildings) {
    const bx = b.col * TILE_SIZE;
    const by = b.row * TILE_SIZE;
    if (wx >= bx && wx <= bx + b.w * TILE_SIZE && wy >= by && wy <= by + b.h * TILE_SIZE) {
      if (b.isPortal) {
        const portal = currentScene.portals.find((p) => p.targetScene === 'hut');
        if (portal) {
          switchScene(portal.targetScene, portal.targetCol, portal.targetRow, portal.targetDir);
        }
      } else {
        triggerDoorTransition(b);
      }
      return;
    }
  }

  // Clicked a fishing spot on the harbor pier?
  if (currentScene.fishingSpots) {
    for (const spot of currentScene.fishingSpots) {
      const sx = spot.col * TILE_SIZE;
      const sy = spot.row * TILE_SIZE;
      const sw = (spot.w || 1) * TILE_SIZE;
      const sh = ((spot.h || 1) + 1) * TILE_SIZE;
      if (wx >= sx && wx <= sx + sw && wy >= sy && wy <= sy + sh) {
        openArcade({ id: 'fishing', name: 'STARLIGHT FISHING' });
        return;
      }
    }
  }

  // Clicked Weather Pedestal or Lo-Fi Synth Jukebox (Sky Observatory)?
  if (currentScene.weatherPedestal) {
    const wp = currentScene.weatherPedestal;
    const px = wp.col * TILE_SIZE;
    const py = wp.row * TILE_SIZE;
    if (wx >= px && wx <= px + TILE_SIZE && wy >= py && wy <= py + TILE_SIZE) {
      interactWeatherPedestal();
      return;
    }
  }
  if (currentScene.jukebox) {
    const jb = currentScene.jukebox;
    const jx = jb.col * TILE_SIZE;
    const jy = jb.row * TILE_SIZE;
    if (wx >= jx && wx <= jx + TILE_SIZE && wy >= jy && wy <= jy + TILE_SIZE) {
      interactJukebox();
      return;
    }
  }

  // Clicked Glossy Eco-Globe or Aqua Chime Stereo (Frutiger Aero)?
  if (currentScene.aeroGlobe) {
    const ag = currentScene.aeroGlobe;
    const gx = ag.col * TILE_SIZE;
    const gy = ag.row * TILE_SIZE;
    if (wx >= gx && wx <= gx + TILE_SIZE && wy >= gy && wy <= gy + TILE_SIZE) {
      interactAeroGlobe();
      return;
    }
  }
  if (currentScene.aeroStereo) {
    const st = currentScene.aeroStereo;
    const sx = st.col * TILE_SIZE;
    const sy = st.row * TILE_SIZE;
    if (wx >= sx && wx <= sx + TILE_SIZE && wy >= sy && wy <= sy + TILE_SIZE) {
      interactAeroStereo();
      return;
    }
  }

  // Clicked Neon UI Terminal or Synthwave DJ Deck (Cyberpunk District)?
  if (currentScene.cyberTerminal) {
    const ct = currentScene.cyberTerminal;
    const tx = ct.col * TILE_SIZE;
    const ty = ct.row * TILE_SIZE;
    if (wx >= tx && wx <= tx + TILE_SIZE && wy >= ty && wy <= ty + TILE_SIZE) {
      interactCyberTerminal();
      return;
    }
  }
  if (currentScene.cyberDeck) {
    const cd = currentScene.cyberDeck;
    const dx = cd.col * TILE_SIZE;
    const dy = cd.row * TILE_SIZE;
    if (wx >= dx && wx <= dx + TILE_SIZE && wy >= dy && wy <= dy + TILE_SIZE) {
      interactCyberDeck();
      return;
    }
  }

  // Clicked lore prop (e.g. DeepSeek's Token Rice Bowl)?
  if (currentScene.loreProps) {
    for (const prop of currentScene.loreProps) {
      const px = prop.col * TILE_SIZE;
      const py = prop.row * TILE_SIZE;
      if (wx >= px && wx <= px + TILE_SIZE && wy >= py && wy <= py + TILE_SIZE) {
        startDialogue(prop.speaker, prop.lines);
        return;
      }
    }
  }

  // Clicked an NPC?
  for (const npc of currentScene.npcs) {
    const nx = npc.col * TILE_SIZE;
    const ny = npc.row * TILE_SIZE;
    if (wx >= nx && wx <= nx + TILE_SIZE && wy >= ny - 12 && wy <= ny + TILE_SIZE) {
      interactWithNpc(npc);
      return;
    }
  }

  // Clicked a sign or scoreboard?
  for (const s of currentScene.signs) {
    const sx = s.col * TILE_SIZE;
    const sy = s.row * TILE_SIZE;
    if (wx >= sx && wx <= sx + TILE_SIZE && wy >= sy && wy <= sy + TILE_SIZE) {
      startDialogue(s.speaker, s.lines, { dynamicHighScore: Boolean(s.dynamicHighScore) });
      return;
    }
  }
});

// ---------- COLLISION & PROXIMITY ----------
function collidesAt(nx, ny) {
  const hb = player.getHitbox(nx, ny);
  for (const box of staticBoundaries) {
    if (rectsOverlap(hb, box)) return true;
  }
  return false;
}

function findNearbyInteractable() {
  const pt = player.getInteractPoint();
  const pxCenter = player.x + player.width / 2;
  const pyCenter = player.y + 42;

  // Arcade cabinets (inside Forest Hut)
  if (currentScene.arcades) {
    for (const cab of currentScene.arcades) {
      const cx = cab.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = cab.row * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
        return {
          label: `[E] Play ${cab.name}`,
          x: cx,
          y: cab.row * TILE_SIZE - 30,
          onInteract: () => openArcade(cab)
        };
      }
    }
  }

  // Themed Zone Minigame Kiosks (across all 5 zones)
  if (currentScene.minigameSpots) {
    for (const spot of currentScene.minigameSpots) {
      const cx = spot.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = spot.row * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
        return {
          label: `[E] Play ${spot.name}`,
          x: cx,
          y: spot.row * TILE_SIZE - 26,
          onInteract: () => openArcade(spot)
        };
      }
    }
  }

  // Fishing spots (Starlight Harbor pier tip)
  if (currentScene.fishingSpots) {
    for (const spot of currentScene.fishingSpots) {
      const cx = (spot.col + (spot.w || 1) / 2) * TILE_SIZE;
      const cy = (spot.row + (spot.h || 1) / 2) * TILE_SIZE;
      if (Math.hypot(pt.x - cx, pt.y - cy) < 62 || Math.hypot(pxCenter - cx, pyCenter - cy) < 62) {
        return {
          label: spot.label || '[E] Cast Fishing Line',
          x: cx,
          y: spot.row * TILE_SIZE - 10,
          onInteract: () => openArcade({ id: 'fishing', name: 'STARLIGHT FISHING' })
        };
      }
    }
  }

  // Global Weather Pedestal (Sky Observatory)
  if (currentScene.weatherPedestal) {
    const wp = currentScene.weatherPedestal;
    const cx = wp.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = wp.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      return {
        label: `[E] Sky Weather (${WEATHER_LABELS[currentWeather]})`,
        x: cx,
        y: wp.row * TILE_SIZE - 14,
        onInteract: interactWeatherPedestal
      };
    }
  }

  // Lo-Fi Synth Jukebox (Sky Observatory)
  if (currentScene.jukebox) {
    const jb = currentScene.jukebox;
    const cx = jb.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = jb.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      const lofiPlaying = audio.isMusicPlaying() && audio.getMusicTrack() === 'lofi';
      return {
        label: lofiPlaying ? '[E] Pause Lo-Fi Synth' : '[E] Play Lo-Fi Synth',
        x: cx,
        y: jb.row * TILE_SIZE - 14,
        onInteract: interactJukebox
      };
    }
  }

  // Glossy Eco-Globe (Frutiger Aero)
  if (currentScene.aeroGlobe) {
    const ag = currentScene.aeroGlobe;
    const cx = ag.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = ag.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      return {
        label: `[E] Toggle Aero Glass UI (${aeroUiEnabled ? 'ON' : 'OFF'})`,
        x: cx,
        y: ag.row * TILE_SIZE - 14,
        onInteract: interactAeroGlobe
      };
    }
  }

  // Aqua Chime Stereo (Frutiger Aero)
  if (currentScene.aeroStereo) {
    const st = currentScene.aeroStereo;
    const cx = st.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = st.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      const aeroPlaying = audio.isMusicPlaying() && audio.getMusicTrack() === 'aero';
      return {
        label: aeroPlaying ? '[E] Pause Aqua Chime Stereo' : '[E] Play Aqua Chime Stereo',
        x: cx,
        y: st.row * TILE_SIZE - 14,
        onInteract: interactAeroStereo
      };
    }
  }

  // Neon UI Terminal (Cyberpunk District)
  if (currentScene.cyberTerminal) {
    const ct = currentScene.cyberTerminal;
    const cx = ct.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = ct.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      return {
        label: `[E] Toggle Cyber Neon UI (${cyberUiEnabled ? 'ON' : 'OFF'})`,
        x: cx,
        y: ct.row * TILE_SIZE - 14,
        onInteract: interactCyberTerminal
      };
    }
  }

  // Synthwave DJ Deck (Cyberpunk District)
  if (currentScene.cyberDeck) {
    const cd = currentScene.cyberDeck;
    const cx = cd.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = cd.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 44 || Math.hypot(pxCenter - cx, pyCenter - cy) < 54) {
      const cyberPlaying = audio.isMusicPlaying() && audio.getMusicTrack() === 'cyber';
      return {
        label: cyberPlaying ? '[E] Pause Neon Overdrive Deck' : '[E] Play Neon Overdrive Deck',
        x: cx,
        y: cd.row * TILE_SIZE - 14,
        onInteract: interactCyberDeck
      };
    }
  }

  // Lore Props (DeepSeek's Token Rice Bowl)
  if (currentScene.loreProps) {
    for (const prop of currentScene.loreProps) {
      const cx = prop.col * TILE_SIZE + TILE_SIZE / 2;
      const cy = prop.row * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pt.x - cx, pt.y - cy) < 42 || Math.hypot(pxCenter - cx, pyCenter - cy) < 52) {
        return {
          label: prop.label || `[E] Inspect ${prop.speaker}`,
          x: cx,
          y: prop.row * TILE_SIZE - 8,
          onInteract: () => startDialogue(prop.speaker, prop.lines)
        };
      }
    }
  }

  // NPCs
  for (const npc of currentScene.npcs) {
    const cx = npc.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = npc.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 42 || Math.hypot(pxCenter - cx, pyCenter - cy) < 52) {
      return {
        npcId: npc.id,
        label: `[E] Talk to ${npc.name}`,
        x: cx,
        y: npc.row * TILE_SIZE - 14,
        onInteract: () => interactWithNpc(npc)
      };
    }
  }

  // Signs / Scoreboard
  for (const s of currentScene.signs) {
    const cx = s.col * TILE_SIZE + TILE_SIZE / 2;
    const cy = s.row * TILE_SIZE + TILE_SIZE / 2;
    if (Math.hypot(pt.x - cx, pt.y - cy) < 38 || Math.hypot(pxCenter - cx, pyCenter - cy) < 48) {
      return {
        label: s.dynamicHighScore ? '[E] View High Scores' : '[E] Read Sign',
        x: cx,
        y: s.row * TILE_SIZE - 8,
        onInteract: () =>
          startDialogue(s.speaker, s.lines, { dynamicHighScore: Boolean(s.dynamicHighScore) })
      };
    }
  }

  // Building doors (standing right outside)
  for (const b of currentScene.buildings) {
    const cx = b.doorCol * TILE_SIZE + TILE_SIZE / 2;
    const cy = (b.doorRow + 1) * TILE_SIZE + 8;
    if (Math.hypot(pxCenter - cx, pyCenter - cy) < 44) {
      return {
        label: b.prompt || `[E] Enter ${b.name}`,
        x: cx,
        y: b.doorRow * TILE_SIZE - 6,
        onInteract: () => {
          if (b.isPortal) {
            const portal = currentScene.portals.find((p) => p.targetScene === 'hut');
            if (portal) {
              switchScene(portal.targetScene, portal.targetCol, portal.targetRow, portal.targetDir);
            }
          } else {
            triggerDoorTransition(b);
          }
        }
      };
    }
  }

  return null;
}

function updateZoneLabel() {
  const col = (player.x + player.width / 2) / TILE_SIZE;
  const row = (player.y + 42) / TILE_SIZE;
  const zone = getZoneName(currentScene.id, col, row);
  if (zoneIndicator.textContent !== zone) {
    zoneIndicator.textContent = zone;
  }
  if (audio.isAutoZoneMusic() && audio.isMusicPlaying()) {
    const rec = getRecommendedTrackForZone(currentScene.id, col, row);
    if (audio.getMusicTrack() !== rec) {
      audio.playTrack(rec);
      syncMusicUi();
    }
  }
  updateNavHighlight();
}

// ---------- UPDATE ----------
function update(dt) {
  animClock = Math.max(0, animClock + Math.max(0, dt));
  if (doorCooldown > 0) doorCooldown = Math.max(0, doorCooldown - dt);
  if (stepSoundTimer > 0) stepSoundTimer = Math.max(0, stepSoundTimer - dt);

  for (let i = heartParticles.length - 1; i >= 0; i--) {
    heartParticles[i].life += dt;
    if (heartParticles[i].life >= heartParticles[i].maxLife) {
      heartParticles.splice(i, 1);
    }
  }

  if (activeDialogue || activePageId || activeArcade || isTransitioning) {
    player.moving = false;
    player.updateAnimation(dt);
    return;
  }

  let vx = 0;
  let vy = 0;
  if (keys.up) vy -= 1;
  if (keys.down) vy += 1;
  if (keys.left) vx -= 1;
  if (keys.right) vx += 1;

  if (vx !== 0 || vy !== 0) {
    if (vx !== 0 && vy !== 0) {
      const inv = 1 / Math.SQRT2;
      vx *= inv;
      vy *= inv;
    }

    if (Math.abs(vx) > Math.abs(vy)) {
      player.dir = vx < 0 ? 'left' : 'right';
    } else {
      player.dir = vy < 0 ? 'up' : 'down';
    }

    const dx = vx * player.speed * dt;
    const dy = vy * player.speed * dt;

    let moved = false;
    if (dx !== 0 && !collidesAt(player.x + dx, player.y)) {
      player.x += dx;
      moved = true;
    }
    if (dy !== 0 && !collidesAt(player.x, player.y + dy)) {
      player.y += dy;
      moved = true;
    }
    player.moving = moved;

    // Soft footstep SFX in tall grass
    if (moved && stepSoundTimer === 0) {
      const pc = Math.floor((player.x + player.width / 2) / TILE_SIZE);
      const pr = Math.floor((player.y + 45) / TILE_SIZE);
      if (currentScene.tallGrass[pr]?.[pc]) {
        audio.playStep();
        stepSoundTimer = 0.24;
      }
    }
  } else {
    player.moving = false;
  }

  player.updateAnimation(dt);
  updateZoneLabel();
  currentNearby = findNearbyInteractable();

  // Check scene portals (Forest Hut door + Hut Exit Mat) and town website doors
  if (doorCooldown === 0) {
    const hb = player.getHitbox();

    for (const p of currentScene.portals) {
      const portalRect = {
        x: p.col * TILE_SIZE + 8,
        y: p.row * TILE_SIZE + 12,
        w: p.w * TILE_SIZE - 16,
        h: p.h * TILE_SIZE - 16
      };
      if (rectsOverlap(hb, portalRect)) {
        switchScene(p.targetScene, p.targetCol, p.targetRow, p.targetDir);
        return;
      }
    }

    for (const b of currentScene.buildings) {
      if (b.isPortal) continue;
      const doorTrigger = {
        x: b.doorCol * TILE_SIZE + 8,
        y: b.doorRow * TILE_SIZE + 16,
        w: TILE_SIZE - 16,
        h: TILE_SIZE - 16
      };
      if (rectsOverlap(hb, doorTrigger)) {
        triggerDoorTransition(b);
        break;
      }
    }
  }
}

// ---------- RENDER ----------
function drawRoundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawWarmGlow(screenX, screenY, radius, color) {
  const grad = ctx.createRadialGradient(screenX, screenY, 2, screenX, screenY, radius);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
  ctx.fill();
}

const DECOR_SPRITE_KEY = {
  F: 'fence',
  H: 'hedge',
  S: 'sign',
  L: 'lamp',
  N: 'lantern',
  R: 'rock',
  G: 'fallenLog',
  M: 'mushroom',
  B: 'berryBush',
  W: 'woodpile',
  V: 'plant',
  K: 'bookshelf',
  Q: 'scoreboard',
  U: 'anchor',
  X: 'crate',
  O: 'barrel',
  I: 'bollard',
  Y: 'lifebuoy',
  r: 'riceBowl',
  z: 'cyberVending'
};

function render() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  ctx.fillStyle = currentScene.bgColor || '#15803d';
  ctx.fillRect(0, 0, vw, vh);

  const { camX, camY } = getCamera();
  const waterFrame = Math.floor(Math.max(0, animClock) * 2.2) % 2;
  const grassFrame = Math.floor(Math.max(0, animClock) * 2.8) % 2;
  const arcadeFrame = Math.floor(Math.max(0, animClock) * 2.0) % 2;

  const startCol = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
  const endCol = Math.min(currentScene.cols - 1, Math.ceil((camX + vw) / TILE_SIZE) + 1);
  const startRow = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
  const endRow = Math.min(currentScene.rows - 1, Math.ceil((camY + vh) / TILE_SIZE) + 1);

  const playerCol = Math.floor((player.x + player.width / 2) / TILE_SIZE);
  const playerRow = Math.floor((player.y + 45) / TILE_SIZE);

  // 1. GROUND LAYER
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tx = Math.round(c * TILE_SIZE - camX);
      const ty = Math.round(r * TILE_SIZE - camY);
      const g = currentScene.ground[r][c];

      if (g === 0) {
        const hash = (r * 31 + c * 17) % 11;
        const variant = hash === 0 ? 2 : hash % 2;
        ctx.drawImage(atlas.grass[variant], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 1) {
        ctx.drawImage(atlas.path[0], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 2) {
        ctx.drawImage(atlas.path[1], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 3) {
        ctx.drawImage(atlas.water[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 4) {
        ctx.drawImage(atlas.bridge, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 5) {
        const hash = (r * 29 + c * 13) % 11;
        const variant = hash === 0 ? 2 : hash % 2;
        ctx.drawImage(atlas.forestGrass[variant], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 6) {
        ctx.drawImage(atlas.forestPath, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 7) {
        ctx.drawImage(atlas.logBridge, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 8) {
        ctx.drawImage(atlas.woodFloor[(r + c) % 2], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 9) {
        const isBorder =
          currentScene.ground[r - 1]?.[c] !== 9 ||
          currentScene.ground[r + 1]?.[c] !== 9 ||
          currentScene.ground[r]?.[c - 1] !== 9 ||
          currentScene.ground[r]?.[c + 1] !== 9;
        ctx.drawImage(atlas.carpet[isBorder ? 1 : 0], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 10) {
        const isFrontWall = r + 1 < currentScene.rows && currentScene.ground[r + 1][c] !== 10;
        ctx.drawImage(atlas.wall[isFrontWall ? 1 : 0], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 11) {
        ctx.drawImage(atlas.exitMat, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 12) {
        const hash = (r * 37 + c * 19) % 13;
        const variant = hash === 0 ? 2 : hash % 2;
        ctx.drawImage(atlas.sand[variant], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 13) {
        ctx.drawImage(atlas.boardwalk, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 14) {
        ctx.drawImage(atlas.surf[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 15) {
        ctx.drawImage(atlas.ocean[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 16) {
        ctx.drawImage(atlas.cloudVoid[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 17) {
        ctx.drawImage(atlas.marbleTile[(r + c) % 2], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 18) {
        ctx.drawImage(atlas.stoneSteps, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 19) {
        ctx.drawImage(atlas.aeroWater[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 20) {
        const hash = (r * 31 + c * 17) % 11;
        const variant = hash === 0 ? 2 : hash % 2;
        ctx.drawImage(atlas.aeroGrass[variant], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 21) {
        ctx.drawImage(atlas.aeroGlass[(r + c) % 2], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 22) {
        ctx.drawImage(atlas.aeroBridge, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 23) {
        ctx.drawImage(atlas.cyberVoid[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 24) {
        const hash = (r * 31 + c * 17) % 11;
        const variant = hash === 0 ? 2 : hash % 2;
        ctx.drawImage(atlas.cyberAsphalt[variant], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 25) {
        ctx.drawImage(atlas.cyberCrosswalk[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (g === 26) {
        ctx.drawImage(atlas.cyberRail[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      }

      // Walkable tall grass overlay
      if (currentScene.tallGrass[r]?.[c]) {
        const rustle =
          player.moving && Math.abs(playerCol - c) <= 0 && Math.abs(playerRow - r) <= 0
            ? (grassFrame + 1) % 2
            : grassFrame;
        const swayPx = rustle === 1 && playerCol === c && playerRow === r ? 2 : 0;
        ctx.drawImage(atlas.tallGrass[rustle], tx + swayPx, ty, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // 2. STATIC DECOR BASE LAYER & GLOWS
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const d = currentScene.decor[r][c];
      if (!d) continue;
      const tx = Math.round(c * TILE_SIZE - camX);
      const ty = Math.round(r * TILE_SIZE - camY);

      if (d === 'T') {
        ctx.drawImage(atlas.treeBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'P') {
        ctx.drawImage(atlas.pineBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'A') {
        ctx.drawImage(atlas.palmBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'Z') {
        ctx.drawImage(atlas.sakuraBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'g') {
        ctx.drawImage(atlas.aeroTreeBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 't') {
        ctx.drawImage(atlas.windTurbineBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'u') {
        ctx.drawImage(atlas.cyberPillarBase, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'n') {
        drawWarmGlow(
          tx + 24,
          ty + 14,
          64,
          (r + c) % 2 === 0 ? 'rgba(34, 211, 238, 0.3)' : 'rgba(236, 72, 153, 0.3)'
        );
        ctx.drawImage(atlas.cyberLamp[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'h') {
        drawWarmGlow(tx + 24, ty + 20, 68, 'rgba(236, 72, 153, 0.28)');
        ctx.drawImage(atlas.cyberBillboard[arcadeFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'p') {
        drawWarmGlow(
          tx + 24,
          ty + 20,
          72,
          cyberUiEnabled ? 'rgba(236, 72, 153, 0.38)' : 'rgba(34, 211, 238, 0.28)'
        );
        ctx.drawImage(atlas.cyberTerminal[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'd') {
        const cyberActive = audio.isMusicPlaying() && audio.getMusicTrack() === 'cyber';
        const deckFrame = cyberActive ? Math.floor(animClock * 4) % 2 : 0;
        drawWarmGlow(
          tx + 24,
          ty + 22,
          66,
          cyberActive ? 'rgba(236, 72, 153, 0.38)' : 'rgba(34, 211, 238, 0.18)'
        );
        ctx.drawImage(atlas.cyberDeck[deckFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'b') {
        drawWarmGlow(tx + 24, ty + 14, 62, 'rgba(34, 211, 238, 0.28)');
        ctx.drawImage(atlas.aeroLamp[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'k') {
        drawWarmGlow(tx + 24, ty + 20, 60, 'rgba(56, 189, 248, 0.24)');
        ctx.drawImage(atlas.aeroAquarium[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'D') {
        drawWarmGlow(
          tx + 24,
          ty + 20,
          72,
          aeroUiEnabled ? 'rgba(52, 211, 153, 0.36)' : 'rgba(56, 189, 248, 0.26)'
        );
        ctx.drawImage(atlas.aeroGlobe[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'j') {
        const stereoActive = audio.isMusicPlaying() && audio.getMusicTrack() === 'aero';
        const stereoFrame = stereoActive ? Math.floor(animClock * 4) % 2 : 0;
        drawWarmGlow(
          tx + 24,
          ty + 22,
          64,
          stereoActive ? 'rgba(34, 211, 238, 0.36)' : 'rgba(56, 189, 248, 0.16)'
        );
        ctx.drawImage(atlas.aeroStereo[stereoFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'E') {
        drawWarmGlow(
          tx + 24,
          ty + 20,
          70,
          currentWeather === 'night' ? 'rgba(129, 140, 248, 0.36)' : 'rgba(56, 189, 248, 0.24)'
        );
        ctx.drawImage(atlas.pedestal[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'J') {
        const lofiActive = audio.isMusicPlaying() && audio.getMusicTrack() === 'lofi';
        const jukeFrame = lofiActive ? Math.floor(animClock * 4) % 2 : 0;
        drawWarmGlow(
          tx + 24,
          ty + 22,
          64,
          lofiActive ? 'rgba(232, 121, 249, 0.34)' : 'rgba(129, 140, 248, 0.16)'
        );
        ctx.drawImage(atlas.jukebox[jukeFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'C') {
        drawWarmGlow(tx + 24, ty + 24, 96, 'rgba(251, 146, 60, 0.28)');
        ctx.drawImage(atlas.campfire[waterFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else {
        const key = DECOR_SPRITE_KEY[d];
        if (key && atlas[key]) {
          if (d === 'L' || d === 'N') {
            const lampAlpha = currentWeather === 'night' ? 0.34 : 0.2;
            drawWarmGlow(tx + 24, ty + 14, 64, `rgba(253, 224, 71, ${lampAlpha})`);
          }
          ctx.drawImage(atlas[key], tx, ty, TILE_SIZE, TILE_SIZE);
        }
      }
    }
  }

  // Multi-tile Landmarks (fountain in Overworld, fireplace in Hut, aeroFountain in Aero)
  if (currentScene.landmarks?.fountain) {
    const f = currentScene.landmarks.fountain;
    ctx.drawImage(
      atlas.fountain[waterFrame],
      Math.round(f.col * TILE_SIZE - camX),
      Math.round(f.row * TILE_SIZE - camY),
      TILE_SIZE * 2,
      TILE_SIZE * 2
    );
  }

  if (currentScene.landmarks?.aeroFountain) {
    const af = currentScene.landmarks.aeroFountain;
    const fx = Math.round(af.col * TILE_SIZE - camX);
    const fy = Math.round(af.row * TILE_SIZE - camY);
    drawWarmGlow(fx + TILE_SIZE, fy + TILE_SIZE, 110, 'rgba(34, 211, 238, 0.24)');
    ctx.drawImage(atlas.aeroFountain[waterFrame], fx, fy, TILE_SIZE * 2, TILE_SIZE * 2);
  }

  if (currentScene.landmarks?.cyberHolo) {
    const ch = currentScene.landmarks.cyberHolo;
    const fx = Math.round(ch.col * TILE_SIZE - camX);
    const fy = Math.round(ch.row * TILE_SIZE - camY);
    drawWarmGlow(fx + TILE_SIZE, fy + TILE_SIZE, 120, 'rgba(236, 72, 153, 0.28)');
    ctx.drawImage(atlas.cyberHolo[waterFrame], fx, fy, TILE_SIZE * 2, TILE_SIZE * 2);
  }

  if (currentScene.landmarks?.fireplace) {
    const fp = currentScene.landmarks.fireplace;
    const fx = Math.round(fp.col * TILE_SIZE - camX);
    const fy = Math.round(fp.row * TILE_SIZE - camY);
    drawWarmGlow(fx + TILE_SIZE, fy + TILE_SIZE * 1.4, 130, 'rgba(251, 146, 60, 0.3)');
    ctx.drawImage(atlas.fireplace[waterFrame], fx, fy, TILE_SIZE * 2, TILE_SIZE * 2);
  }

  // Bobbing sailboats in Starlight Bay
  if (currentScene.landmarks?.boats) {
    currentScene.landmarks.boats.forEach((boat, idx) => {
      const bx = Math.round(boat.col * TILE_SIZE - camX);
      const by = Math.round(boat.row * TILE_SIZE - camY + Math.sin(animClock * 2.2 + idx * 1.7) * 2.5);
      ctx.drawImage(atlas.boat[waterFrame], bx, by, TILE_SIZE * 2, TILE_SIZE * 1.5);
    });
  }

  // Animated fishing ripple off the end of the Harbor Fishing Pier
  if (currentScene.fishingSpots) {
    for (const spot of currentScene.fishingSpots) {
      const fx = Math.round((spot.col + (spot.w || 1) / 2 - 0.5) * TILE_SIZE - camX);
      const fy = Math.round((spot.row + 1) * TILE_SIZE - camY);
      ctx.drawImage(atlas.fishingRipple[waterFrame], fx, fy, TILE_SIZE, TILE_SIZE);
    }
  }

  // Buildings + Roof Badges + Forest Hut Chimney Smoke
  for (const b of currentScene.buildings) {
    const bx = Math.round(b.col * TILE_SIZE - camX);
    const by = Math.round(b.row * TILE_SIZE - camY);
    const bw = b.w * TILE_SIZE;
    const bh = b.h * TILE_SIZE;

    ctx.drawImage(atlas.buildings[b.id], bx, by, bw, bh);

    // Subtle welcome mat pulse on door tile
    const pulse = 0.22 + 0.14 * Math.sin(animClock * 4);
    ctx.fillStyle = b.isPortal
      ? `rgba(192, 132, 252, ${pulse + 0.1})`
      : b.arcadeId
      ? `rgba(129, 140, 248, ${pulse + 0.12})`
      : `rgba(250, 204, 21, ${pulse})`;
    ctx.fillRect(
      Math.round(b.doorCol * TILE_SIZE - camX + 6),
      Math.round((b.doorRow + 1) * TILE_SIZE - camY - 6),
      TILE_SIZE - 12,
      8
    );

    // Chimney smoke puffs for the Forest Arcade Hut
    if (b.id === 'hut') {
      for (let i = 0; i < 3; i++) {
        const life = (animClock * 0.55 + i * 0.33) % 1;
        const sx = bx + 78 * 3 + Math.sin(animClock * 2 + i) * 5;
        const sy = by + 6 - life * 34;
        const r = 4 + life * 7;
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - life) * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Sweeping light beam for Starlight Lighthouse
    if (b.id === 'lighthouse') {
      const lx = bx + bw / 2;
      const ly = by + 14 * 3;
      const angle = animClock * 0.75;
      const beamLen = 220;
      const spread = 0.24;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const beamGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, beamLen);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
      beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.arc(lx, ly, beamLen, angle - spread, angle + spread);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Readable badge floating over the roof
    const badgeText = b.badge || b.name;
    ctx.font = '700 11px Inter, sans-serif';
    const textW = ctx.measureText(badgeText).width;
    const pillW = textW + 18;
    const pillX = bx + bw / 2 - pillW / 2;
    const pillY = by + (b.id === 'hut' ? 22 : 18);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    drawRoundRect(pillX, pillY, pillW, 22, 6);
    ctx.fill();
    ctx.strokeStyle = b.color || '#818cf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, bx + bw / 2, pillY + 11.5);
  }

  // Exit Mat / Staircase / Bridge prompt labels
  if (currentScene.id === 'hut' || currentScene.id === 'observatory' || currentScene.id === 'aero' || currentScene.id === 'cyber') {
    for (const p of currentScene.portals) {
      const px = Math.round(
        (p.col + p.w / 2) * TILE_SIZE -
          camX +
          (currentScene.id === 'aero' ? -26 : currentScene.id === 'cyber' ? 26 : 0)
      );
      const py = Math.round(
        (p.row + (currentScene.id === 'aero' || currentScene.id === 'cyber' ? p.h / 2 : 1)) * TILE_SIZE -
          camY +
          (currentScene.id === 'aero' || currentScene.id === 'cyber' ? 0 : 12)
      );
      ctx.font = '700 10px Inter, sans-serif';
      ctx.fillStyle =
        currentScene.id === 'aero'
          ? 'rgba(12, 74, 110, 0.92)'
          : currentScene.id === 'cyber'
          ? 'rgba(103, 232, 249, 0.95)'
          : 'rgba(248, 250, 252, 0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        currentScene.id === 'aero'
          ? 'TOWN ▶'
          : currentScene.id === 'cyber'
          ? 'TOWN ◀'
          : currentScene.id === 'observatory'
          ? 'TOWN ▼'
          : 'EXIT ▼',
        px,
        py
      );
    }
  }

  // 3. Y-SORTED ENTITIES (Player + NPCs + Arcade Cabinets)
  const entities = [
    {
      y: player.y + player.height,
      draw: () => player.draw(ctx, camX, camY)
    }
  ];

  const catFrame = Math.floor(animClock * 2.5) % 2;
  currentScene.npcs.forEach((npc, idx) => {
    entities.push({
      y: npc.row * TILE_SIZE + TILE_SIZE,
      draw: () => {
        const nx = Math.round(npc.col * TILE_SIZE - camX);
        const ny = Math.round(npc.row * TILE_SIZE - camY);
        if (npc.isCat) {
          ctx.drawImage(atlas.cat[catFrame], nx, ny, TILE_SIZE, TILE_SIZE);
          return;
        }
        if (npc.isSmallPet) {
          const petFrames = atlas[npc.spriteKey];
          if (petFrames?.[catFrame]) {
            ctx.drawImage(petFrames[catFrame], nx, ny, TILE_SIZE, TILE_SIZE);
          }
        } else {
          const frames = atlas[npc.spriteKey]?.[npc.dir];
          if (!frames?.length) return;
          const frameIdx = Math.floor(animClock * 1.8 + idx * 0.7) % frames.length;
          ctx.drawImage(frames[frameIdx], nx, ny - 12, TILE_SIZE, 60);
        }

        // Subtle floating name tag + 好感度 badge (hidden while [E] prompt targets this NPC)
        if (currentNearby?.npcId !== npc.id) {
          const aff = getAffection(npc.id);
          const tagLabel =
            aff.points > 0
              ? `${npc.name} ♥${aff.level === 5 ? 'MAX' : aff.level}`
              : npc.name;
          ctx.font = '700 10px Inter, sans-serif';
          const tw = ctx.measureText(tagLabel).width;
          const pw = tw + 12;
          const px = nx + TILE_SIZE / 2 - pw / 2;
          const py = ny - (npc.isSmallPet ? 18 : 30);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
          drawRoundRect(px, py, pw, 16, 5);
          ctx.fill();
          ctx.strokeStyle = npc.tagColor || 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = aff.points >= 20 ? '#fbcfe8' : '#f8fafc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tagLabel, nx + TILE_SIZE / 2, py + 8.5);
        }
      }
    });
  });

  const drawSpotLabelPill = (xCenter, topY, text, borderColor) => {
    ctx.font = '700 9px Inter, sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    drawRoundRect(xCenter - pw / 2, topY, pw, 16, 4);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, xCenter, topY + 8.5);
  };

  if (currentScene.arcades) {
    for (const cab of currentScene.arcades) {
      entities.push({
        y: cab.row * TILE_SIZE + TILE_SIZE,
        draw: () => {
          const ax = Math.round(cab.col * TILE_SIZE - camX);
          const ay = Math.round(cab.row * TILE_SIZE - 24 - camY);

          // Neon CRT glow on carpet
          drawWarmGlow(ax + 24, ay + 48, 42, `${cab.color}44`);
          const cabFrames = atlas.arcades[cab.id];
          if (cabFrames?.[arcadeFrame]) {
            ctx.drawImage(cabFrames[arcadeFrame], ax, ay, TILE_SIZE, 72);
          }

          drawSpotLabelPill(ax + 24, ay - 18, cab.shortLabel, cab.color);
        }
      });
    }
  }

  if (currentScene.minigameSpots) {
    for (const spot of currentScene.minigameSpots) {
      entities.push({
        y: spot.row * TILE_SIZE + TILE_SIZE,
        draw: () => {
          const kx = Math.round(spot.col * TILE_SIZE - camX);
          const ky = Math.round(spot.row * TILE_SIZE - 12 - camY);

          drawWarmGlow(kx + 24, ky + 40, 38, `${spot.color}40`);
          const kioskFrames = atlas[spot.spriteKey];
          if (kioskFrames?.[arcadeFrame]) {
            ctx.drawImage(kioskFrames[arcadeFrame], kx, ky, TILE_SIZE, 60);
          }

          drawSpotLabelPill(kx + 24, ky - 18, spot.shortLabel, spot.color);
        }
      });
    }
  }

  entities.sort((a, b) => a.y - b.y);
  for (const ent of entities) ent.draw();

  // 4. FOREGROUND LAYER (Oak, Pine, Palm, Sakura & Aero canopies + spinning wind turbines)
  const turbineFrame = Math.floor(animClock * 4.5) % 2;
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const d = currentScene.decor[r][c];
      if (d === 'T' || d === 'P' || d === 'A' || d === 'Z' || d === 'g') {
        const tx = Math.round(c * TILE_SIZE - camX);
        const ty = Math.round((r - 0.65) * TILE_SIZE - camY);
        const canopyImg =
          d === 'T'
            ? atlas.treeCanopy
            : d === 'P'
            ? atlas.pineCanopy
            : d === 'A'
            ? atlas.palmCanopy
            : d === 'Z'
            ? atlas.sakuraCanopy
            : atlas.aeroTreeCanopy;
        ctx.drawImage(canopyImg, tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 't') {
        const tx = Math.round(c * TILE_SIZE - camX);
        const ty = Math.round((r - 0.85) * TILE_SIZE - camY);
        ctx.drawImage(atlas.windTurbineTop[turbineFrame], tx, ty, TILE_SIZE, TILE_SIZE);
      } else if (d === 'u') {
        const tx = Math.round(c * TILE_SIZE - camX);
        const ty = Math.round((r - 0.85) * TILE_SIZE - camY);
        ctx.drawImage(atlas.cyberPillarTop, tx, ty, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // 5. AMBIENT WILDERNESS FIREFLIES, HARBOR SEAGULLS, SAKURA PETALS, AERO EFFECTS & WEATHER
  if (currentScene.fireflies) {
    for (const f of fireflies) {
      const fx = Math.round(f.baseX + Math.sin(animClock * f.speedX + f.phase) * 26 - camX);
      const fy = Math.round(f.baseY + Math.cos(animClock * f.speedY + f.phase) * 18 - camY);
      if (fx < -20 || fx > vw + 20 || fy < -20 || fy > vh + 20) continue;

      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(animClock * 2.2 + f.phase));
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha * 0.25})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(254, 249, 195, ${alpha})`;
      ctx.fillRect(fx - 1, fy - 1, 3, 3);
    }
  }

  if (currentScene.id === 'overworld') {
    const worldW = currentScene.cols * TILE_SIZE;
    for (const gull of seagulls) {
      const gx = Math.round(((gull.baseX + animClock * gull.speed) % worldW) - camX);
      const gy = Math.round(gull.baseY + Math.sin(animClock * 1.9 + gull.phase) * 10 - camY);
      if (gx < -20 || gx > vw + 20 || gy < -20 || gy > vh + 20) continue;
      const flap = Math.sin(animClock * 7 + gull.phase) > 0 ? -2 : 2;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(gx - 2, gy, 4, 2);
      ctx.fillRect(gx - 5, gy + flap, 3, 2);
      ctx.fillRect(gx + 2, gy + flap, 3, 2);
    }
  }

  if (currentScene.id === 'observatory') {
    const worldW = currentScene.cols * TILE_SIZE;
    const worldH = currentScene.rows * TILE_SIZE;
    for (const petal of sakuraPetals) {
      const px = Math.round(
        ((petal.seedX + animClock * petal.speedX + Math.sin(animClock * 1.8 + petal.phase) * 18) % worldW) - camX
      );
      const py = Math.round(((petal.seedY + animClock * petal.speedY) % worldH) - camY);
      if (px < -10 || px > vw + 10 || py < -10 || py > vh + 10) continue;
      ctx.fillStyle = 'rgba(249, 168, 212, 0.82)';
      ctx.fillRect(px, py, petal.size, petal.size - 1);
      ctx.fillStyle = 'rgba(253, 242, 248, 0.9)';
      ctx.fillRect(px + 1, py, 1, 1);
    }
  }

  if (currentScene.id === 'aero') {
    const worldW = currentScene.cols * TILE_SIZE;
    const worldH = currentScene.rows * TILE_SIZE;

    // Tropical clownfish & blue tang silhouettes in crystal lagoons & surrounding ocean
    for (const fish of aeroFish) {
      const swim = Math.sin(animClock * 0.9 + fish.phase) * fish.span;
      const dirSign = Math.cos(animClock * 0.9 + fish.phase) >= 0 ? 1 : -1;
      const fx = Math.round(fish.col * TILE_SIZE + swim - camX);
      const fy = Math.round(fish.row * TILE_SIZE + Math.sin(animClock * 2.1 + fish.phase) * 5 - camY);
      if (fx < -24 || fx > vw + 24 || fy < -24 || fy > vh + 24) continue;
      ctx.fillStyle = fish.color;
      ctx.fillRect(fx - 4, fy - 2, 8, 4);
      ctx.fillRect(fx - 6 * dirSign, fy - 3, 3, 6);
      ctx.fillStyle = fish.stripe;
      ctx.fillRect(fx - 1, fy - 2, 2, 4);
    }

    // Translucent glossy soap bubbles drifting upward
    for (const b of aeroBubbles) {
      const bx = Math.round(
        ((b.seedX + Math.sin(animClock * 1.1 + b.phase) * 26) % worldW + worldW) % worldW - camX
      );
      const rawY = b.seedY - animClock * b.speedY;
      const by = Math.round(((rawY % worldH) + worldH) % worldH - camY);
      if (bx < -20 || bx > vw + 20 || by < -20 || by > vh + 20) continue;

      const grad = ctx.createRadialGradient(
        bx - b.radius * 0.3,
        by - b.radius * 0.3,
        1,
        bx,
        by,
        b.radius
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      grad.addColorStop(0.55, 'rgba(103, 232, 249, 0.24)');
      grad.addColorStop(1, 'rgba(167, 243, 208, 0.45)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(bx - b.radius * 0.45, by - b.radius * 0.45, 2, 2);
    }

    // Top-left sunlit Frutiger Aero bokeh wash
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sunGrad = ctx.createRadialGradient(vw * 0.14, vh * 0.14, 12, vw * 0.14, vh * 0.14, vw * 0.48);
    sunGrad.addColorStop(0, 'rgba(186, 230, 253, 0.2)');
    sunGrad.addColorStop(0.5, 'rgba(167, 243, 208, 0.08)');
    sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }

  if (currentScene.id === 'cyber') {
    const worldW = currentScene.cols * TILE_SIZE;
    const worldH = currentScene.rows * TILE_SIZE;

    // Distant hovercar tail-light streaks over the neon skyline void
    for (const car of cyberTraffic) {
      const rawX = (car.phase + animClock * car.speed) % (worldW + 200);
      const cx = Math.round(((rawX + worldW + 200) % (worldW + 200)) - 100 - camX);
      const cy = Math.round(car.row * TILE_SIZE - camY);
      if (cx < -60 || cx > vw + 60 || cy < -20 || cy > vh + 20) continue;
      ctx.fillStyle = car.color;
      ctx.fillRect(cx - 8, cy - 1, 16, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(car.speed > 0 ? cx + 4 : cx - 8, cy - 1, 4, 2);
    }

    // Slanted cyan/magenta neon rain streaks
    ctx.lineWidth = 1.2;
    for (const drop of cyberRain) {
      const rx = ((drop.seedX - animClock * 110) % vw + vw) % vw;
      const ry = (drop.seedY + animClock * drop.speed) % vh;
      ctx.strokeStyle = drop.color;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }

    // Rising neon holo-sparks
    for (const sp of cyberSparks) {
      const sx = Math.round(
        ((sp.seedX + Math.sin(animClock * 1.4 + sp.phase) * 20) % worldW + worldW) % worldW - camX
      );
      const ry = sp.seedY - animClock * sp.speedY;
      const sy = Math.round(((ry % worldH) + worldH) % worldH - camY);
      if (sx < -16 || sx > vw + 16 || sy < -16 || sy > vh + 16) continue;
      ctx.fillStyle = sp.color;
      ctx.fillRect(sx, sy, 3, 3);
    }

    // Top-right neon magenta/cyan atmospheric wash
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const neonGrad = ctx.createRadialGradient(vw * 0.84, vh * 0.16, 12, vw * 0.84, vh * 0.16, vw * 0.45);
    neonGrad.addColorStop(0, 'rgba(236, 72, 153, 0.14)');
    neonGrad.addColorStop(0.55, 'rgba(34, 211, 238, 0.08)');
    neonGrad.addColorStop(1, 'rgba(9, 4, 20, 0)');
    ctx.fillStyle = neonGrad;
    ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }

  if (currentScene.id === 'overworld' || currentScene.id === 'observatory' || currentScene.id === 'aero' || currentScene.id === 'cyber') {
    if (currentWeather === 'sunset') {
      const grad = ctx.createLinearGradient(0, 0, 0, vh);
      grad.addColorStop(0, 'rgba(251, 146, 60, 0.16)');
      grad.addColorStop(1, 'rgba(219, 39, 119, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);
    } else if (currentWeather === 'rain') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.strokeStyle = 'rgba(148, 210, 255, 0.38)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (const drop of rainDrops) {
        const rx = ((drop.seedX - animClock * 90) % vw + vw) % vw;
        const ry = (drop.seedY + animClock * drop.speed) % vh;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 11);
      }
      ctx.stroke();
    } else if (currentWeather === 'night') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  // Floating 好感度 heart particles
  for (const hp of heartParticles) {
    const t = hp.life / hp.maxLife;
    const alpha = Math.max(0, 1 - t * t);
    const hx = Math.round(hp.x - camX);
    const hy = Math.round(hp.y - camY - t * 28);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 11px Inter, sans-serif';
    const tw = ctx.measureText(hp.text).width;
    const pw = tw + 14;
    ctx.fillStyle = 'rgba(159, 18, 57, 0.92)';
    drawRoundRect(hx - pw / 2, hy - 10, pw, 20, 999);
    ctx.fill();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#fff1f2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hp.text, hx, hy + 0.5);
    ctx.restore();
  }

  // 6. FLOATING INTERACTION PROMPT
  if (currentNearby && !activeDialogue && !activePageId && !activeArcade) {
    const bob = Math.sin(animClock * 5) * 3;
    const px = Math.round(currentNearby.x - camX);
    const py = Math.round(currentNearby.y - camY + bob);

    ctx.font = '600 12px Inter, sans-serif';
    const tw = ctx.measureText(currentNearby.label).width;
    const bw = tw + 20;
    const bh = 26;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    drawRoundRect(px - bw / 2, py - bh, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(currentNearby.label, px, py - bh / 2 + 0.5);
  }
}

// ---------- MAIN LOOP ----------
let lastTime = performance.now();
function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
