// Starlight Fishing Minigame & 10-Species Persistent Fish Dex (480x360 Canvas)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 32;
const WATER_Y = 186;
const FISH_DEX_KEY = 'palletweb_fish_dex';

export const FISHING_GAME_META = {
  id: 'fishing',
  title: 'STARLIGHT FISHING',
  subtitle: 'Harbor Pier Angler',
  accentColor: '#38bdf8',
  controlsHint: 'SPACE / CLICK: Cast, Hook & Reel  |  Hold to raise catch bar  |  R: Reset',
  description: 'Cast into Starlight Bay, hook biting fish, balance the tension bar & fill your 10-species Fish Dex!',
};

export const FISH_SPECIES = [
  {
    id: 'harbor_sardine',
    name: 'Harbor Sardine',
    rarity: 'COMMON',
    points: 50,
    minCm: 12,
    maxCm: 22,
    speed: 0.55,
    color: '#94a3b8',
    accent: '#e2e8f0',
  },
  {
    id: 'starlight_anchovy',
    name: 'Starlight Anchovy',
    rarity: 'COMMON',
    points: 65,
    minCm: 8,
    maxCm: 16,
    speed: 0.65,
    color: '#38bdf8',
    accent: '#bae6fd',
  },
  {
    id: 'coral_clownfish',
    name: 'Coral Clownfish',
    rarity: 'COMMON',
    points: 85,
    minCm: 10,
    maxCm: 19,
    speed: 0.72,
    color: '#f97316',
    accent: '#fff7ed',
  },
  {
    id: 'lantern_puffer',
    name: 'Lantern Puffer',
    rarity: 'UNCOMMON',
    points: 125,
    minCm: 18,
    maxCm: 32,
    speed: 0.84,
    color: '#facc15',
    accent: '#fef08a',
  },
  {
    id: 'neon_squid',
    name: 'Neon Squid',
    rarity: 'UNCOMMON',
    points: 155,
    minCm: 24,
    maxCm: 46,
    speed: 0.96,
    color: '#a855f7',
    accent: '#f0abfc',
  },
  {
    id: 'golden_koi',
    name: 'Golden Koi',
    rarity: 'RARE',
    points: 240,
    minCm: 34,
    maxCm: 68,
    speed: 1.08,
    color: '#f59e0b',
    accent: '#fef3c7',
  },
  {
    id: 'sunken_floppy',
    name: 'Sunken Floppy',
    rarity: 'RELIC',
    points: 220,
    minCm: 9,
    maxCm: 10,
    speed: 0.78,
    color: '#3b82f6',
    accent: '#cbd5e1',
  },
  {
    id: 'legacy_semicolon',
    name: 'Legacy Semicolon',
    rarity: 'RELIC',
    points: 280,
    minCm: 14,
    maxCm: 24,
    speed: 1.02,
    color: '#4ade80',
    accent: '#dcfce7',
  },
  {
    id: 'glitch_magikarp',
    name: 'Glitch Magikarp',
    rarity: 'EPIC',
    points: 390,
    minCm: 42,
    maxCm: 96,
    speed: 1.24,
    color: '#ef4444',
    accent: '#22d3ee',
  },
  {
    id: 'starlight_leviathan',
    name: 'Starlight Leviathan',
    rarity: 'LEGENDARY',
    points: 600,
    minCm: 140,
    maxCm: 260,
    speed: 1.40,
    color: '#6366f1',
    accent: '#fde047',
  },
];

const VALID_SPECIES_IDS = new Set(FISH_SPECIES.map((s) => s.id));

const RARITY_COLORS = {
  COMMON: '#94a3b8',
  UNCOMMON: '#4ade80',
  RARE: '#facc15',
  RELIC: '#38bdf8',
  EPIC: '#f43f5e',
  LEGENDARY: '#c084fc',
};

const SPECIES_WEIGHTS = {
  SHORT: {
    harbor_sardine: 28,
    starlight_anchovy: 24,
    coral_clownfish: 20,
    lantern_puffer: 10,
    neon_squid: 6,
    golden_koi: 3,
    sunken_floppy: 4,
    legacy_semicolon: 3,
    glitch_magikarp: 1.5,
    starlight_leviathan: 0.5,
  },
  MID: {
    harbor_sardine: 16,
    starlight_anchovy: 17,
    coral_clownfish: 16,
    lantern_puffer: 14,
    neon_squid: 12,
    golden_koi: 8,
    sunken_floppy: 6,
    legacy_semicolon: 5,
    glitch_magikarp: 4,
    starlight_leviathan: 2,
  },
  DEEP: {
    harbor_sardine: 8,
    starlight_anchovy: 10,
    coral_clownfish: 10,
    lantern_puffer: 13,
    neon_squid: 14,
    golden_koi: 13,
    sunken_floppy: 8,
    legacy_semicolon: 8,
    glitch_magikarp: 9,
    starlight_leviathan: 7,
  },
};

// 12x9 pixel art sprites ('1' = color, '2' = accent, '3' = eye/detail, '4' = dark outline)
const SPECIES_SPRITES = {
  harbor_sardine: [
    '....11111...',
    '..11122111.1',
    '.11222113111',
    '11111111111.',
    '.11122211111',
    '...11111...1',
  ],
  starlight_anchovy: [
    '...111111...',
    '.112112111.1',
    '112111113111',
    '11112111111.',
    '.111112111.1',
    '...111111...',
  ],
  coral_clownfish: [
    '...112211...',
    '.111122111.1',
    '112112213111',
    '11211221111.',
    '.11112211111',
    '...112211..1',
  ],
  lantern_puffer: [
    '.2..........',
    '2.2..1111...',
    '.1.11122111.',
    '..1122221311',
    '..1121121111',
    '..111111111.',
    '...1111111..',
    '....1...1...',
  ],
  neon_squid: [
    '....1111....',
    '...112211...',
    '..11222211..',
    '..11111111..',
    '...131131...',
    '..1.1..1.1..',
    '.2..1..1..2.',
    '.2..2..2..2.',
  ],
  golden_koi: [
    '....22111...',
    '..11122111.2',
    '.11211113122',
    '11221122111.',
    '.11122111122',
    '...112211..2',
  ],
  sunken_floppy: [
    '.111111111..',
    '.1122222111.',
    '.1124422111.',
    '.1122222111.',
    '.1111111111.',
    '.1222222221.',
    '.1223332221.',
    '.1222222221.',
    '.1111111111.',
  ],
  legacy_semicolon: [
    '....1111....',
    '....1221....',
    '....1221....',
    '....1111....',
    '............',
    '....1111....',
    '....1221....',
    '...1111.....',
    '..111.......',
  ],
  glitch_magikarp: [
    '..2.11111...',
    '.111122111.2',
    '111121113111',
    '.2111121111.',
    '.11122111121',
    '...11111.2.1',
  ],
  starlight_leviathan: [
    '..2.....2...',
    '.211111111..',
    '21122112211.',
    '112211113112',
    '.11112211122',
    '..111111111.',
    '...22..22.2.',
  ],
};

export function getFishDex() {
  const empty = { caughtIds: [], totalCaught: 0, speciesCount: FISH_SPECIES.length };
  try {
    if (typeof localStorage === 'undefined') return empty;
    const raw = localStorage.getItem(FISH_DEX_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;

    const seen = new Set();
    const caughtIds = [];
    if (Array.isArray(parsed.caughtIds)) {
      for (const id of parsed.caughtIds) {
        if (typeof id === 'string' && VALID_SPECIES_IDS.has(id) && !seen.has(id)) {
          seen.add(id);
          caughtIds.push(id);
        }
      }
    }
    const rawTotal = Number(parsed.totalCaught);
    const totalCaught = Number.isFinite(rawTotal) && rawTotal > 0
      ? Math.max(caughtIds.length, Math.floor(rawTotal))
      : caughtIds.length;

    return {
      caughtIds,
      totalCaught,
      speciesCount: FISH_SPECIES.length,
    };
  } catch {
    return empty;
  }
}

function saveFishDex(dex) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(FISH_DEX_KEY, JSON.stringify({
      caughtIds: dex.caughtIds,
      totalCaught: dex.totalCaught,
    }));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function pickSpeciesForTier(tier) {
  const weights = SPECIES_WEIGHTS[tier] || SPECIES_WEIGHTS.MID;
  let total = 0;
  for (const s of FISH_SPECIES) {
    total += weights[s.id] || 1;
  }
  let roll = Math.random() * total;
  for (const s of FISH_SPECIES) {
    roll -= weights[s.id] || 1;
    if (roll <= 0) return s;
  }
  return FISH_SPECIES[0];
}

function drawText(ctx, text, x, y, {
  color = '#f8fafc',
  shadow = '#090d16',
  size = 12,
  align = 'left',
  baseline = 'top',
  bold = true,
} = {}) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Courier New", monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(text, Math.round(x + 1), Math.round(y + 1));
  }
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
  ctx.restore();
}

function drawPixelSprite(ctx, pattern, x, y, scale, palette, silhouette = false) {
  for (let r = 0; r < pattern.length; r++) {
    const row = pattern[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = silhouette ? '#0f172a' : palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x + c * scale),
        Math.round(y + r * scale),
        Math.ceil(scale),
        Math.ceil(scale),
      );
    }
  }
}

function drawSpeciesIcon(ctx, species, centerX, centerY, scale = 3, silhouette = false) {
  const pattern = SPECIES_SPRITES[species.id] || SPECIES_SPRITES.harbor_sardine;
  const w = pattern[0].length * scale;
  const h = pattern.length * scale;
  drawPixelSprite(
    ctx,
    pattern,
    centerX - w / 2,
    centerY - h / 2,
    scale,
    {
      '1': species.color,
      '2': species.accent,
      '3': '#0f172a',
      '4': '#1e293b',
    },
    silhouette,
  );
}

function drawScanlines(ctx, alpha = 0.06) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  for (let y = 0; y < CANVAS_H; y += 3) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }
  ctx.restore();
}

export function createFishingGame(api = {}) {
  const safeApi = {
    setScore: typeof api?.setScore === 'function' ? api.setScore : () => {},
    getBest: typeof api?.getBest === 'function' ? api.getBest : () => 0,
    setStatus: typeof api?.setStatus === 'function' ? api.setStatus : () => {},
    sfx: typeof api?.sfx === 'function' ? api.sfx : () => {},
  };

  // Precomputed starry sky positions
  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 73 + 19) % CANVAS_W,
    y: HUD_H + 6 + ((i * 37 + 11) % (WATER_Y - HUD_H - 36)),
    size: i % 5 === 0 ? 2 : 1,
    phase: i * 0.7,
  }));

  const state = {
    phase: 'IDLE', // IDLE | CHARGING | WAITING | REELING | CAUGHT | ESCAPED
    score: 0,
    time: 0,
    dex: getFishDex(),
    dexOpen: false,

    // Input flags
    pointerHeld: false,
    rawActionHeld: false,

    // Charging
    chargePower: 0.25,
    chargeDir: 1,
    castTier: 'MID',

    // Bobber & cast arc
    bobberX: 280,
    bobberY: WATER_Y + 46,
    castArcTimer: 0,
    castArcDuration: 0.28,
    castStartX: 112,
    castStartY: 222,
    castTargetX: 280,
    castTargetY: WATER_Y + 46,

    // Waiting & bite
    waitTimer: 0,
    biteActive: false,
    biteTimer: 0,
    targetSpecies: null,
    approachingFish: null,

    // Reeling (Stardew-style catch bar: 0 = bottom, 1 = top)
    barPos: 0.35,
    barVel: 0,
    barSize: 0.28,
    fishPos: 0.36,
    fishTarget: 0.5,
    fishMoveTimer: 0.5,
    progress: 0.3,
    inZone: true,

    // Result card
    lastCatch: null, // { species, lengthCm, points, isNew }
    escapeReason: '',
    cardCooldown: 0,

    // Ambient visuals
    ambientFish: [],
    ripples: [],
    particles: [],
  };

  function spawnAmbientFish() {
    state.ambientFish = [
      { x: 185, y: WATER_Y + 34, dir: 1, speed: 16, len: 18 },
      { x: 340, y: WATER_Y + 86, dir: -1, speed: 22, len: 22 },
      { x: 255, y: WATER_Y + 128, dir: 1, speed: 13, len: 15 },
    ];
  }

  function spawnRipple(x, y, maxR = 26, color = '#7dd3fc') {
    state.ripples.push({ x, y, r: 3, maxR, life: 0.75, maxLife: 0.75, color });
  }

  function spawnSplash(x, y, count = 10, color = '#bae6fd') {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.1 + Math.random() * 0.8);
      const spd = 35 + Math.random() * 75;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.35 + Math.random() * 0.25,
        color: i % 3 === 0 ? '#f8fafc' : color,
      });
    }
  }

  function getCastTier(power) {
    if (power < 0.38) return 'SHORT';
    if (power < 0.74) return 'MID';
    return 'DEEP';
  }

  function getRodTip() {
    let tipX = 114;
    let tipY = 222;
    if (state.phase === 'CHARGING') {
      tipX = 104 - state.chargePower * 10;
      tipY = 216 - state.chargePower * 6;
    } else if (state.phase === 'REELING') {
      tipX = 118 + Math.sin(state.time * 18) * 2;
      tipY = 226 + Math.cos(state.time * 14) * 2;
    } else if (state.phase === 'WAITING' && state.biteActive) {
      tipX = 116;
      tipY = 228 + Math.sin(state.time * 24) * 2;
    }
    return { x: tipX, y: tipY };
  }

  function startCharging() {
    state.phase = 'CHARGING';
    state.chargePower = 0.26;
    state.chargeDir = 1;
    state.biteActive = false;
    state.lastCatch = null;
    state.escapeReason = '';
    safeApi.setStatus('Charging cast... release to throw!');
  }

  function castLine() {
    if (state.phase !== 'CHARGING') return;
    const power = clamp(state.chargePower, 0.15, 1.0);
    const tier = getCastTier(power);
    state.castTier = tier;
    state.phase = 'WAITING';
    state.biteActive = false;
    state.biteTimer = 0;

    const tip = getRodTip();
    state.castStartX = tip.x;
    state.castStartY = tip.y;
    state.castTargetX = Math.round(182 + power * 218);
    state.castTargetY = Math.round(WATER_Y + 34 + (1 - power * 0.45) * 44);
    state.bobberX = state.castStartX;
    state.bobberY = state.castStartY;
    state.castArcTimer = state.castArcDuration;

    state.waitTimer = 1.2 + Math.random() * 1.4;
    state.targetSpecies = pickSpeciesForTier(tier);
    state.approachingFish = {
      x: clamp(state.castTargetX + (Math.random() > 0.5 ? 78 : -78), 145, 420),
      y: state.castTargetY + 18,
    };

    safeApi.sfx('playStep');
    safeApi.setStatus(`Cast ${tier}! Wait for a bite...`);
  }

  function triggerBite() {
    state.biteActive = true;
    state.biteTimer = 1.5;
    spawnRipple(state.bobberX, state.bobberY, 34, '#fde047');
    spawnSplash(state.bobberX, state.bobberY, 12, '#7dd3fc');
    safeApi.sfx('playPickup');
    safeApi.setStatus('! BITE ! Press SPACE or CLICK now!');
  }

  function hookFish() {
    if (state.phase !== 'WAITING' || !state.biteActive) return;
    state.phase = 'REELING';
    state.biteActive = false;
    state.barPos = 0.36;
    state.barVel = 0;
    state.fishPos = 0.38;
    state.fishTarget = 0.55;
    state.fishMoveTimer = 0.45;
    state.progress = 0.30;
    state.inZone = true;

    spawnRipple(state.bobberX, state.bobberY, 30, '#4ade80');
    spawnSplash(state.bobberX, state.bobberY, 10, '#bae6fd');
    safeApi.sfx('playJump');
    safeApi.setStatus('Reeling! Hold SPACE / CLICK to raise green bar!');
  }

  function completeCatch() {
    const species = state.targetSpecies || FISH_SPECIES[0];
    const lengthCm = Math.round(
      species.minCm + Math.random() * Math.max(1, species.maxCm - species.minCm),
    );
    const points = species.points;
    state.score += points;
    safeApi.setScore(state.score);

    const freshDex = getFishDex();
    const alreadyCaught = freshDex.caughtIds.includes(species.id);
    if (!alreadyCaught) {
      freshDex.caughtIds.push(species.id);
    }
    freshDex.totalCaught += 1;
    saveFishDex(freshDex);
    state.dex = freshDex;

    state.lastCatch = {
      species,
      lengthCm,
      points,
      isNew: !alreadyCaught,
    };
    state.phase = 'CAUGHT';
    state.cardCooldown = 0.35;
    spawnSplash(state.bobberX, state.bobberY, 16, species.accent);
    safeApi.sfx('playWin');
    safeApi.setStatus(`Caught ${species.name} (${lengthCm}cm)! +${points} pts`);
  }

  function triggerEscape(reason) {
    state.phase = 'ESCAPED';
    state.biteActive = false;
    state.escapeReason = reason;
    state.cardCooldown = 0.35;
    spawnRipple(state.bobberX, state.bobberY, 24, '#f87171');
    safeApi.sfx('playGameOver');
    safeApi.setStatus('It got away! Press SPACE or CLICK to cast again.');
  }

  function handlePrimaryPress() {
    if (state.dexOpen) {
      state.dexOpen = false;
      return;
    }
    if (state.phase === 'IDLE') {
      startCharging();
      return;
    }
    if (state.phase === 'WAITING') {
      if (state.biteActive) {
        hookFish();
      } else if (state.castArcTimer <= 0) {
        state.phase = 'IDLE';
        spawnSplash(state.bobberX, state.bobberY, 6, '#94a3b8');
        safeApi.sfx('playBlip');
        safeApi.setStatus('Pulled too early! Wait for ! BITE !');
      }
      return;
    }
    if (state.phase === 'REELING') {
      // Gentle responsive tap boost in addition to continuous hold
      state.barVel = clamp(state.barVel + 0.32, -1.35, 1.35);
      return;
    }
    if ((state.phase === 'CAUGHT' || state.phase === 'ESCAPED') && state.cardCooldown <= 0) {
      startCharging();
    }
  }

  function reset() {
    state.phase = 'IDLE';
    state.score = 0;
    state.dex = getFishDex();
    state.dexOpen = false;
    state.pointerHeld = false;
    state.rawActionHeld = false;
    state.chargePower = 0.26;
    state.chargeDir = 1;
    state.castArcTimer = 0;
    state.waitTimer = 0;
    state.biteActive = false;
    state.biteTimer = 0;
    state.targetSpecies = null;
    state.approachingFish = null;
    state.barPos = 0.36;
    state.barVel = 0;
    state.fishPos = 0.38;
    state.progress = 0.30;
    state.lastCatch = null;
    state.escapeReason = '';
    state.cardCooldown = 0;
    state.ripples = [];
    state.particles = [];
    spawnAmbientFish();
    safeApi.setScore(0);
    safeApi.setStatus('Press SPACE or CLICK to cast into Starlight Bay!');
  }

  function update(dt, held = {}) {
    const step = Math.min(Math.max(Number(dt) || 0, 0), 0.05);
    state.time += step;

    // Update ambient ripples & particles
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= step;
      const t = 1 - Math.max(0, rp.life) / rp.maxLife;
      rp.r = 3 + (rp.maxR - 3) * t;
      if (rp.life <= 0) state.ripples.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += 170 * step;
      p.life -= step;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (const af of state.ambientFish) {
      af.x += af.dir * af.speed * step;
      if (af.x > 445) af.dir = -1;
      if (af.x < 145) af.dir = 1;
    }

    if (state.cardCooldown > 0) {
      state.cardCooldown = Math.max(0, state.cardCooldown - step);
    }

    if (state.dexOpen) return;

    const holding = Boolean(held?.action || held?.up || state.pointerHeld || state.rawActionHeld);

    if (state.phase === 'CHARGING') {
      if (holding) {
        state.chargePower += state.chargeDir * step * 1.15;
        if (state.chargePower >= 1) {
          state.chargePower = 1;
          state.chargeDir = -1;
        } else if (state.chargePower <= 0.16) {
          state.chargePower = 0.16;
          state.chargeDir = 1;
        }
      } else {
        castLine();
      }
      return;
    }

    if (state.phase === 'WAITING') {
      if (state.castArcTimer > 0) {
        state.castArcTimer = Math.max(0, state.castArcTimer - step);
        const t = 1 - state.castArcTimer / state.castArcDuration;
        state.bobberX = state.castStartX + (state.castTargetX - state.castStartX) * t;
        const linearY = state.castStartY + (state.castTargetY - state.castStartY) * t;
        state.bobberY = linearY - Math.sin(t * Math.PI) * 52;
        if (state.castArcTimer === 0) {
          state.bobberX = state.castTargetX;
          state.bobberY = state.castTargetY;
          spawnSplash(state.bobberX, state.bobberY, 9, '#bae6fd');
          spawnRipple(state.bobberX, state.bobberY, 22, '#7dd3fc');
          safeApi.sfx('playBlip');
        }
        return;
      }

      if (!state.biteActive) {
        state.waitTimer -= step;
        if (state.approachingFish) {
          state.approachingFish.x += (state.bobberX - state.approachingFish.x) * Math.min(1, step * 1.6);
          state.approachingFish.y += (state.bobberY + 8 - state.approachingFish.y) * Math.min(1, step * 1.6);
        }
        if (Math.random() < step * 1.2) {
          spawnRipple(state.bobberX, state.bobberY, 16, '#38bdf8');
        }
        if (state.waitTimer <= 0) {
          triggerBite();
        }
      } else {
        state.biteTimer -= step;
        if (Math.random() < step * 6) {
          spawnRipple(state.bobberX, state.bobberY, 26, '#fde047');
        }
        if (state.biteTimer <= 0) {
          triggerEscape('Too slow on the hook!');
        }
      }
      return;
    }

    if (state.phase === 'REELING') {
      // Catch bar physics
      if (holding) {
        state.barVel += 3.2 * step;
      } else {
        state.barVel -= 2.4 * step;
      }
      state.barVel = clamp(state.barVel, -1.35, 1.35);
      state.barPos += state.barVel * step;

      const minBar = state.barSize / 2;
      const maxBar = 1 - state.barSize / 2;
      if (state.barPos <= minBar) {
        state.barPos = minBar;
        state.barVel = state.barVel < -0.25 ? -state.barVel * 0.25 : 0;
      } else if (state.barPos >= maxBar) {
        state.barPos = maxBar;
        if (state.barVel > 0) state.barVel = 0;
      }

      // Fish darting AI scaled by species.speed
      const spd = state.targetSpecies ? state.targetSpecies.speed : 0.75;
      state.fishMoveTimer -= step;
      if (state.fishMoveTimer <= 0) {
        const jumpSpan = 0.24 + spd * 0.34;
        const delta = (Math.random() * 2 - 1) * jumpSpan;
        state.fishTarget = clamp(state.fishPos + delta, 0.08, 0.92);
        state.fishMoveTimer = Math.max(0.28, 0.95 - spd * 0.32 + Math.random() * 0.4);
      }

      const diff = state.fishTarget - state.fishPos;
      const maxMove = (0.35 + spd * 0.62) * step;
      if (Math.abs(diff) <= maxMove) {
        state.fishPos = state.fishTarget;
      } else {
        state.fishPos += Math.sign(diff) * maxMove;
      }
      state.fishPos = clamp(state.fishPos, 0.06, 0.94);

      state.inZone = Math.abs(state.fishPos - state.barPos) <= state.barSize / 2 + 0.035;
      if (state.inZone) {
        state.progress += 0.35 * step;
        if (Math.random() < step * 5) {
          spawnRipple(state.bobberX, state.bobberY, 20, '#4ade80');
        }
      } else {
        state.progress -= 0.16 * step;
      }

      if (state.progress >= 1) {
        state.progress = 1;
        completeCatch();
      } else if (state.progress <= 0) {
        state.progress = 0;
        triggerEscape(`${state.targetSpecies ? state.targetSpecies.name : 'Fish'} broke free!`);
      }
    }
  }

  function onAction(action) {
    if (action === 'action' || action === 'up') {
      handlePrimaryPress();
    }
  }

  function onPointerDown(x, y, button = 0) {
    if (button !== 0) return;

    // Click top-right DEX pill to toggle Fish Dex viewer
    if (x >= 394 && x <= 474 && y >= 4 && y <= 28) {
      state.dexOpen = !state.dexOpen;
      safeApi.sfx('playBlip');
      return;
    }

    state.pointerHeld = true;
    handlePrimaryPress();
  }

  function onPointerUp() {
    state.pointerHeld = false;
    if (state.phase === 'CHARGING') {
      castLine();
    }
  }

  function onRawKeyDown(e) {
    if (!e) return false;
    if (e.code === 'Tab' || e.code === 'KeyD' || e.code === 'KeyI') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      state.dexOpen = !state.dexOpen;
      safeApi.sfx('playBlip');
      return true;
    }
    if (e.code === 'Escape' && state.dexOpen) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      state.dexOpen = false;
      return true;
    }
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      state.rawActionHeld = true;
    }
    return false;
  }

  function onRawKeyUp(e) {
    if (!e) return false;
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      state.rawActionHeld = false;
      if (state.phase === 'CHARGING') {
        castLine();
      }
    }
    return false;
  }

  function drawScene(ctx) {
    // Twilight sky bands
    const skyBands = [
      { y: 0, h: 52, color: '#070b1a' },
      { y: 52, h: 46, color: '#0d152d' },
      { y: 98, h: 44, color: '#142142' },
      { y: 142, h: 44, color: '#1e3059' },
    ];
    for (const b of skyBands) {
      ctx.fillStyle = b.color;
      ctx.fillRect(0, b.y, CANVAS_W, b.h);
    }

    // Distant horizon twilight glow
    ctx.fillStyle = '#312e81';
    ctx.fillRect(0, WATER_Y - 10, CANVAS_W, 10);
    ctx.fillStyle = '#4338ca';
    ctx.fillRect(0, WATER_Y - 3, CANVAS_W, 3);

    // Twinkling stars
    for (const s of stars) {
      const blink = Math.sin(state.time * 2.6 + s.phase);
      ctx.fillStyle = blink > 0.35 ? '#f8fafc' : blink > -0.35 ? '#94a3b8' : '#475569';
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    // Crescent pixel moon (top-right sky)
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(392, 54, 18, 18);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(390, 58, 22, 10);
    ctx.fillStyle = '#0d152d';
    ctx.fillRect(398, 55, 14, 14);

    // Distant headland & Starlight Lighthouse on left cliff
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, WATER_Y - 24, 106, 24);
    ctx.fillRect(14, WATER_Y - 34, 72, 12);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(106, WATER_Y - 12, 34, 12);

    // Lighthouse sweeping light beam
    const beamSweep = Math.sin(state.time * 0.9);
    if (beamSweep > -0.4) {
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
      ctx.beginPath();
      ctx.moveTo(52, WATER_Y - 76);
      ctx.lineTo(250, WATER_Y - 102 + beamSweep * 24);
      ctx.lineTo(250, WATER_Y - 46 + beamSweep * 24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Lighthouse tower
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(42, WATER_Y - 74, 14, 40);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(42, WATER_Y - 64, 14, 9);
    ctx.fillRect(42, WATER_Y - 46, 14, 9);
    ctx.fillStyle = '#334155';
    ctx.fillRect(40, WATER_Y - 78, 18, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(44, WATER_Y - 86, 10, 8);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(43, WATER_Y - 90, 12, 4);

    // Starlight Bay water layers
    const waterBands = [
      { y: WATER_Y, h: 28, color: '#0c2748' },
      { y: WATER_Y + 28, h: 42, color: '#091f3a' },
      { y: WATER_Y + 70, h: 52, color: '#07172d' },
      { y: WATER_Y + 122, h: 52, color: '#051021' },
    ];
    for (const wb of waterBands) {
      ctx.fillStyle = wb.color;
      ctx.fillRect(0, wb.y, CANVAS_W, wb.h);
    }

    // Shimmering water highlights & starlight moon reflection
    const waveShift = Math.floor(state.time * 12);
    for (let row = 0; row < 6; row++) {
      const wy = WATER_Y + 10 + row * 24;
      const offset = ((row % 2 === 0 ? 1 : -1) * waveShift + row * 37) % 64;
      ctx.fillStyle = row < 2 ? '#1e4e79' : '#13375a';
      for (let wx = -64; wx < CANVAS_W + 64; wx += 64) {
        ctx.fillRect(wx + offset, wy, 20, 2);
      }
      // Moon shimmer column
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      const rx = 394 + Math.round(Math.sin(state.time * 3 + row) * 4);
      ctx.fillRect(rx, wy + 4, 14 - row, 2);
    }

    // Ambient fish silhouettes
    for (const af of state.ambientFish) {
      ctx.fillStyle = '#040d1a';
      ctx.fillRect(Math.round(af.x), Math.round(af.y), af.len, 6);
      ctx.fillRect(Math.round(af.x + (af.dir > 0 ? 3 : af.len - 9)), Math.round(af.y - 2), 6, 10);
      const tailX = af.dir > 0 ? af.x - 4 : af.x + af.len;
      ctx.fillRect(Math.round(tailX), Math.round(af.y + 1), 4, 4);
    }

    // Approaching fish shadow during WAITING
    if (state.phase === 'WAITING' && state.castArcTimer <= 0 && state.approachingFish) {
      const f = state.approachingFish;
      ctx.fillStyle = state.biteActive ? '#172554' : '#030914';
      ctx.fillRect(Math.round(f.x - 10), Math.round(f.y - 4), 20, 8);
      ctx.fillRect(Math.round(f.x - 6), Math.round(f.y - 6), 12, 12);
    }

    // Water ripples
    for (const rp of state.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(
        Math.round(rp.x - rp.r),
        Math.round(rp.y - rp.r * 0.42),
        Math.round(rp.r * 2),
        Math.round(rp.r * 0.84),
      );
      ctx.restore();
    }

    // Wooden pier in bottom-left
    ctx.fillStyle = '#3b1f0e';
    ctx.fillRect(22, 290, 14, 70);
    ctx.fillRect(98, 290, 16, 70);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 274, 134, 16);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 274, 134, 5);
    ctx.fillStyle = '#451a03';
    for (let px = 12; px < 130; px += 22) {
      ctx.fillRect(px, 274, 2, 16);
    }

    // Pixel angler on the pier
    const ax = 68;
    const ay = 240;
    // Boots & legs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ax + 4, ay + 24, 5, 10);
    ctx.fillRect(ax + 12, ay + 24, 5, 10);
    // Cozy teal angler vest
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(ax + 3, ay + 12, 15, 13);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(ax + 5, ay + 14, 11, 5);
    // Head & fishing cap
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(ax + 5, ay + 4, 11, 8);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(ax + 4, ay, 13, 5);
    ctx.fillRect(ax + 12, ay + 3, 7, 2);

    // Fishing rod
    const tip = getRodTip();
    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax + 16, ay + 17);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.restore();

    // Fishing line & bobber when cast
    if (state.phase === 'WAITING' || state.phase === 'REELING') {
      const bobOffset = state.castArcTimer > 0
        ? 0
        : state.biteActive
          ? 4 + Math.sin(state.time * 24) * 3
          : Math.sin(state.time * 3.5) * 2;
      const bx = Math.round(state.bobberX);
      const by = Math.round(state.bobberY + bobOffset);

      ctx.save();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.lineTo(bx, by - 4);
      ctx.stroke();
      ctx.restore();

      // Red/white pixel bobber
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx - 4, by - 5, 8, 5);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx - 4, by, 8, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx - 1, by - 7, 2, 2);

      // ! BITE ! alert above bobber
      if (state.phase === 'WAITING' && state.biteActive) {
        const flash = Math.floor(state.time * 12) % 2 === 0;
        const badgeY = by - 36 + Math.round(Math.sin(state.time * 16) * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx - 36, badgeY - 2, 72, 22);
        ctx.strokeStyle = flash ? '#facc15' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx - 36, badgeY - 2, 72, 22);
        drawText(ctx, '! BITE !', bx, badgeY + 2, {
          color: flash ? '#fef08a' : '#fca5a5',
          size: 13,
          align: 'center',
        });
      }
    }

    // Splash particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    }
  }

  function drawHud(ctx) {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

    drawText(ctx, `SCORE ${String(state.score).padStart(5, '0')}`, 10, 9, {
      color: '#38bdf8',
      size: 13,
    });
    drawText(ctx, `BEST ${String(safeApi.getBest()).padStart(5, '0')}`, 132, 9, {
      color: '#facc15',
      size: 13,
    });
    drawText(ctx, `CAUGHT ${state.dex.totalCaught}`, 254, 9, {
      color: '#cbd5e1',
      size: 13,
    });

    // Clickable Fish Dex counter badge
    ctx.fillStyle = state.dexOpen ? '#0284c7' : '#0f172a';
    ctx.fillRect(394, 4, 80, 22);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(394, 4, 80, 22);
    drawText(ctx, `DEX ${state.dex.caughtIds.length}/${state.dex.speciesCount}`, 434, 9, {
      color: '#e0f2fe',
      size: 12,
      align: 'center',
    });
  }

  function drawChargingMeter(ctx) {
    const mx = 148;
    const my = 186;
    const mw = 14;
    const mh = 86;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(mx - 3, my - 18, 66, mh + 24);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx - 3, my - 18, 66, mh + 24);

    const tier = getCastTier(state.chargePower);
    const tierColor = tier === 'DEEP' ? '#facc15' : tier === 'MID' ? '#4ade80' : '#38bdf8';
    drawText(ctx, tier, mx + 29, my - 14, { color: tierColor, size: 11, align: 'center' });

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(mx, my, mw, mh);

    const fillH = Math.round(mh * state.chargePower);
    ctx.fillStyle = tierColor;
    ctx.fillRect(mx, my + mh - fillH, mw, fillH);

    drawText(ctx, 'DEEP', mx + 18, my + 4, { color: '#facc15', size: 10 });
    drawText(ctx, 'MID', mx + 18, my + 38, { color: '#4ade80', size: 10 });
    drawText(ctx, 'SHORT', mx + 18, my + 70, { color: '#38bdf8', size: 10 });
  }

  function drawReelingBar(ctx) {
    const trackX = 430;
    const trackY = 52;
    const trackW = 22;
    const trackH = 256;

    // Outer frame
    ctx.fillStyle = '#090d16';
    ctx.fillRect(trackX - 8, trackY - 22, 48, trackH + 34);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(trackX - 8, trackY - 22, 48, trackH + 34);

    drawText(ctx, 'REEL!', trackX + 16, trackY - 18, {
      color: '#fde047',
      size: 11,
      align: 'center',
    });

    // Water track background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(trackX, trackY, trackW, trackH);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(trackX, trackY, trackW, trackH);

    // Green catch bar (barPos: 0 bottom .. 1 top)
    const barPxH = Math.round(state.barSize * trackH);
    const barCenterY = trackY + (1 - state.barPos) * trackH;
    const barTopY = Math.round(barCenterY - barPxH / 2);
    ctx.fillStyle = state.inZone ? '#22c55e' : '#15803d';
    ctx.fillRect(trackX + 2, barTopY, trackW - 4, barPxH);
    ctx.fillStyle = state.inZone ? '#86efac' : '#4ade80';
    ctx.fillRect(trackX + 2, barTopY, trackW - 4, 3);

    // Darting fish marker
    const fishY = Math.round(trackY + (1 - state.fishPos) * trackH);
    const fishColor = state.targetSpecies ? state.targetSpecies.color : '#facc15';
    ctx.fillStyle = '#090d16';
    ctx.fillRect(trackX + 3, fishY - 7, 16, 14);
    ctx.fillStyle = fishColor;
    ctx.fillRect(trackX + 5, fishY - 5, 12, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(trackX + 13, fishY - 3, 2, 2);

    // Progress meter on the right
    const progX = trackX + trackW + 6;
    const progW = 8;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(progX, trackY, progW, trackH);
    const progH = Math.round(clamp(state.progress, 0, 1) * trackH);
    ctx.fillStyle = state.progress > 0.65 ? '#4ade80' : state.progress > 0.3 ? '#facc15' : '#ef4444';
    ctx.fillRect(progX, trackY + trackH - progH, progW, progH);

    drawText(ctx, `${Math.round(state.progress * 100)}%`, trackX + 16, trackY + trackH + 4, {
      color: '#e2e8f0',
      size: 10,
      align: 'center',
    });

    // Helper prompt
    drawText(ctx, 'HOLD SPACE / CLICK TO RAISE BAR', 208, 62, {
      color: '#bae6fd',
      size: 12,
      align: 'center',
    });
  }

  function drawResultCard(ctx) {
    const cw = 304;
    const ch = 196;
    const cx = (CANVAS_W - cw) / 2;
    const cy = 78;

    ctx.fillStyle = 'rgba(7, 11, 20, 0.94)';
    ctx.fillRect(cx, cy, cw, ch);

    if (state.phase === 'CAUGHT' && state.lastCatch) {
      const { species, lengthCm, points, isNew } = state.lastCatch;
      const rarityColor = RARITY_COLORS[species.rarity] || '#38bdf8';

      ctx.strokeStyle = rarityColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(cx, cy, cw, ch);

      const header = isNew ? 'NEW FISH DEX ENTRY!' : 'NICE CATCH!';
      drawText(ctx, header, CANVAS_W / 2, cy + 12, {
        color: isNew ? '#fde047' : '#4ade80',
        size: 15,
        align: 'center',
      });

      // Pixel fish showcase box
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx + 24, cy + 40, 88, 64);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 24, cy + 40, 88, 64);
      drawSpeciesIcon(ctx, species, cx + 68, cy + 72, 4, false);

      // Species details
      drawText(ctx, species.name, cx + 124, cy + 42, {
        color: '#f8fafc',
        size: 14,
      });

      // Rarity badge
      ctx.fillStyle = rarityColor;
      ctx.fillRect(cx + 124, cy + 62, 86, 16);
      drawText(ctx, species.rarity, cx + 167, cy + 64, {
        color: '#090d16',
        shadow: null,
        size: 11,
        align: 'center',
      });

      drawText(ctx, `SIZE: ${lengthCm} cm`, cx + 124, cy + 86, {
        color: '#cbd5e1',
        size: 12,
      });
      drawText(ctx, `+${points} PTS`, cx + 220, cy + 86, {
        color: '#4ade80',
        size: 12,
      });

      drawText(
        ctx,
        `FISH DEX: ${state.dex.caughtIds.length}/${state.dex.speciesCount} Species`,
        CANVAS_W / 2,
        cy + 126,
        { color: '#38bdf8', size: 13, align: 'center' },
      );

      drawText(ctx, 'PRESS SPACE OR CLICK TO CAST AGAIN', CANVAS_W / 2, cy + 162, {
        color: '#facc15',
        size: 11,
        align: 'center',
      });
      return;
    }

    // ESCAPED card
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx, cy, cw, ch);

    drawText(ctx, 'IT GOT AWAY!', CANVAS_W / 2, cy + 26, {
      color: '#f87171',
      size: 20,
      align: 'center',
    });
    drawText(ctx, state.escapeReason || 'The fish slipped away!', CANVAS_W / 2, cy + 72, {
      color: '#e2e8f0',
      size: 13,
      align: 'center',
    });
    drawText(
      ctx,
      `FISH DEX: ${state.dex.caughtIds.length}/${state.dex.speciesCount} Species`,
      CANVAS_W / 2,
      cy + 114,
      { color: '#38bdf8', size: 13, align: 'center' },
    );
    drawText(ctx, 'PRESS SPACE OR CLICK TO CAST AGAIN', CANVAS_W / 2, cy + 156, {
      color: '#facc15',
      size: 11,
      align: 'center',
    });
  }

  function drawDexOverlay(ctx) {
    ctx.fillStyle = 'rgba(7, 11, 20, 0.95)';
    ctx.fillRect(24, 42, CANVAS_W - 48, CANVAS_H - 58);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 42, CANVAS_W - 48, CANVAS_H - 58);

    drawText(
      ctx,
      `STARLIGHT FISH DEX (${state.dex.caughtIds.length}/${state.dex.speciesCount})`,
      CANVAS_W / 2,
      54,
      { color: '#fde047', size: 14, align: 'center' },
    );

    const cols = 2;
    const cellW = 204;
    const cellH = 44;
    const startX = 38;
    const startY = 80;

    for (let i = 0; i < FISH_SPECIES.length; i++) {
      const sp = FISH_SPECIES[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cellW + 8);
      const y = startY + row * (cellH + 4);
      const caught = state.dex.caughtIds.includes(sp.id);

      ctx.fillStyle = caught ? '#0f172a' : '#090d16';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = caught ? (RARITY_COLORS[sp.rarity] || '#38bdf8') : '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cellW, cellH);

      drawSpeciesIcon(ctx, sp, x + 26, y + 22, 2.5, !caught);
      drawText(ctx, caught ? sp.name : '???', x + 52, y + 8, {
        color: caught ? '#f8fafc' : '#64748b',
        size: 11,
      });
      drawText(ctx, caught ? `${sp.rarity}  +${sp.points}` : 'UNDISCOVERED', x + 52, y + 24, {
        color: caught ? (RARITY_COLORS[sp.rarity] || '#38bdf8') : '#475569',
        size: 10,
      });
    }

    drawText(ctx, 'CLICK OR PRESS SPACE / D TO CLOSE', CANVAS_W / 2, 326, {
      color: '#94a3b8',
      size: 11,
      align: 'center',
    });
  }

  function draw(ctx) {
    if (!ctx) return;
    drawScene(ctx);
    drawHud(ctx);

    if (state.phase === 'IDLE') {
      drawText(ctx, 'HOLD SPACE OR CLICK TO CAST', CANVAS_W / 2, 118, {
        color: '#e0f2fe',
        size: 14,
        align: 'center',
      });
      drawText(ctx, 'D / TAB: View 10-Species Fish Dex', CANVAS_W / 2, 140, {
        color: '#94a3b8',
        size: 11,
        align: 'center',
      });
    } else if (state.phase === 'CHARGING') {
      drawChargingMeter(ctx);
    } else if (state.phase === 'REELING') {
      drawReelingBar(ctx);
    } else if (state.phase === 'CAUGHT' || state.phase === 'ESCAPED') {
      drawResultCard(ctx);
    }

    if (state.dexOpen) {
      drawDexOverlay(ctx);
    }

    drawScanlines(ctx, 0.06);
  }

  reset();

  return {
    reset,
    update,
    draw,
    onAction,
    onPointerDown,
    onPointerUp,
    onRawKeyDown,
    onRawKeyUp,
  };
}
