// AERO BUBBLE LAB — Frutiger Aero Pop Suite Minigame (480x360 Canvas)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 34;
const FOOTER_H = 22;
const PLAY_TOP = HUD_H;
const PLAY_BOTTOM = CANVAS_H - FOOTER_H;

const MAX_HEARTS = 3;
const MAX_COMBO = 8;
const MAX_ESCAPED_SPECIAL = 3;
const CURSOR_SPEED = 240;
const PRISM_SHOCKWAVE_RADIUS = 135;

export const AERO_GAME_META = {
  id: 'aero',
  title: 'AERO BUBBLE LAB',
  subtitle: 'Frutiger Aero Pop Suite',
  accentColor: '#38bdf8',
  controlsHint: 'CLICK or WASD+SPACE: Pop Bubbles  |  Avoid Static Cubes  |  R: Restart',
  description: 'Pop rising glossy aqua & prism bubbles to chain combos while dodging gray flat-design glitch cubes!',
};

const BUBBLE_TYPES = {
  aqua: {
    id: 'aqua',
    label: 'Aqua',
    points: 20,
    radius: 21,
    speedMin: 44,
    speedMax: 66,
    coreColor: 'rgba(224, 242, 254, 0.45)',
    midColor: 'rgba(56, 189, 248, 0.58)',
    rimColor: '#0284c7',
    glowColor: '#7dd3fc',
    special: false,
  },
  lime: {
    id: 'lime',
    label: 'Lime',
    points: 30,
    radius: 19,
    speedMin: 52,
    speedMax: 74,
    coreColor: 'rgba(236, 253, 245, 0.45)',
    midColor: 'rgba(74, 222, 128, 0.58)',
    rimColor: '#16a34a',
    glowColor: '#86efac',
    special: false,
  },
  coral: {
    id: 'coral',
    label: 'Coral',
    points: 40,
    radius: 18,
    speedMin: 60,
    speedMax: 84,
    coreColor: 'rgba(255, 241, 242, 0.48)',
    midColor: 'rgba(251, 113, 133, 0.62)',
    rimColor: '#e11d48',
    glowColor: '#fda4af',
    special: false,
  },
  gold: {
    id: 'gold',
    label: 'Golden Pearl',
    points: 80,
    radius: 16,
    speedMin: 70,
    speedMax: 96,
    coreColor: 'rgba(254, 252, 232, 0.68)',
    midColor: 'rgba(250, 204, 21, 0.68)',
    rimColor: '#ca8a04',
    glowColor: '#fde047',
    special: true,
  },
  prism: {
    id: 'prism',
    label: 'Rainbow Prism Orb',
    points: 100,
    radius: 20,
    speedMin: 64,
    speedMax: 88,
    coreColor: 'rgba(255, 255, 255, 0.62)',
    midColor: 'rgba(167, 139, 250, 0.62)',
    rimColor: '#ec4899',
    glowColor: '#f0abfc',
    special: true,
  },
};

const TROPICAL_FISH_SEEDS = [
  { x: 64, y: 112, vx: 18, size: 13, dir: 1, tint: 'rgba(12, 74, 110, 0.17)', phase: 0.4 },
  { x: 370, y: 158, vx: -22, size: 16, dir: -1, tint: 'rgba(255, 255, 255, 0.16)', phase: 1.7 },
  { x: 180, y: 238, vx: 15, size: 11, dir: 1, tint: 'rgba(6, 95, 70, 0.16)', phase: 3.1 },
  { x: 420, y: 274, vx: -17, size: 14, dir: -1, tint: 'rgba(12, 74, 110, 0.15)', phase: 4.4 },
];

const CAUSTIC_RAYS = [
  { x: 45, width: 48, slope: 118, speed: 0.65, phase: 0.0, alpha: 0.11 },
  { x: 142, width: 64, slope: 132, speed: 0.5, phase: 1.4, alpha: 0.09 },
  { x: 255, width: 52, slope: 124, speed: 0.72, phase: 2.8, alpha: 0.12 },
  { x: 356, width: 42, slope: 112, speed: 0.58, phase: 4.1, alpha: 0.08 },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function setDash(ctx, pattern) {
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(pattern);
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.rect(x, y, w, h);
}

function drawText(ctx, text, x, y, opts = {}) {
  const {
    color = '#ffffff',
    size = 12,
    align = 'left',
    baseline = 'top',
    bold = true,
    shadow = false,
  } = opts;
  ctx.font = `${bold ? 'bold ' : ''}${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = 'rgba(2, 34, 58, 0.45)';
    ctx.fillText(text, x + 1, y + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/**
 * Create the AERO BUBBLE LAB minigame instance for the 480x360 arcade canvas.
 */
export function createAeroGame(api) {
  let destroyed = false;
  let rngState = 20261127;

  const state = {
    score: 0,
    combo: 1,
    maxCombo: 1,
    hearts: MAX_HEARTS,
    wave: 1,
    poppedCount: 0,
    escapedSpecial: 0,
    time: 0,
    gameOver: false,
    gameOverTimer: 0,
    hitFlash: 0,
    shakeTimer: 0,
    spawnTimer: 0.65,
    cursorX: CANVAS_W / 2,
    cursorY: CANVAS_H / 2,
    bubbles: [],
    cubes: [],
    rings: [],
    particles: [],
    shockwaves: [],
    popups: [],
    banner: null,
    ambientBubbles: [],
    fish: TROPICAL_FISH_SEEDS.map((f) => ({ ...f })),
  };

  function nextRand() {
    rngState = (rngState * 1664525 + 1013904223) >>> 0;
    return rngState / 4294967296;
  }

  function playSfx(method) {
    if (!api) return;
    if (typeof api.sfx === 'function') {
      api.sfx(method);
    } else if (api.audio && typeof api.audio[method] === 'function') {
      try {
        api.audio[method]();
      } catch {
        // Ignore audio errors
      }
    }
  }

  function reportScore(val) {
    state.score = Math.max(0, Math.floor(val));
    if (api && typeof api.setScore === 'function') {
      api.setScore(state.score);
    }
  }

  function reportStatus(msg) {
    if (api && typeof api.setStatus === 'function') {
      api.setStatus(String(msg));
    }
  }

  function getBestScore() {
    if (api && typeof api.getBest === 'function') {
      return Number(api.getBest()) || 0;
    }
    return 0;
  }

  function initAmbientBubbles() {
    state.ambientBubbles = [];
    for (let i = 0; i < 18; i++) {
      state.ambientBubbles.push({
        x: 16 + nextRand() * (CANVAS_W - 32),
        y: PLAY_TOP + nextRand() * (PLAY_BOTTOM - PLAY_TOP),
        r: 2 + nextRand() * 3.5,
        vy: 16 + nextRand() * 24,
        phase: nextRand() * Math.PI * 2,
      });
    }
  }

  function pickBubbleDef() {
    const roll = nextRand();
    const prismChance = Math.min(0.08 + state.wave * 0.008, 0.13);
    const goldChance = Math.min(0.12 + state.wave * 0.01, 0.18);
    if (roll < prismChance) return BUBBLE_TYPES.prism;
    if (roll < prismChance + goldChance) return BUBBLE_TYPES.gold;
    if (roll < prismChance + goldChance + 0.22) return BUBBLE_TYPES.coral;
    if (roll < prismChance + goldChance + 0.50) return BUBBLE_TYPES.lime;
    return BUBBLE_TYPES.aqua;
  }

  function spawnBubble(initialY = null) {
    const def = pickBubbleDef();
    const waveBoost = 1 + Math.min((state.wave - 1) * 0.09, 0.7);
    const baseSpeed = def.speedMin + nextRand() * (def.speedMax - def.speedMin);
    const x = 34 + nextRand() * (CANVAS_W - 68);
    const y = initialY !== null ? initialY : PLAY_BOTTOM + def.radius + 6;
    state.bubbles.push({
      type: def.id,
      label: def.label,
      points: def.points,
      r: def.radius,
      baseX: x,
      x,
      y,
      vy: baseSpeed * waveBoost,
      swayAmp: 8 + nextRand() * 14,
      swayFreq: 1.4 + nextRand() * 1.4,
      phase: nextRand() * Math.PI * 2,
      coreColor: def.coreColor,
      midColor: def.midColor,
      rimColor: def.rimColor,
      glowColor: def.glowColor,
      special: def.special,
    });
  }

  function spawnGlitchCube() {
    const size = 28 + Math.floor(nextRand() * 6);
    const half = size / 2;
    const x = 36 + nextRand() * (CANVAS_W - 72);
    const waveBoost = 1 + Math.min((state.wave - 1) * 0.1, 0.8);
    state.cubes.push({
      x,
      y: PLAY_BOTTOM + half + 10,
      size,
      half,
      vy: (56 + nextRand() * 28) * waveBoost,
      vx: (nextRand() - 0.5) * 26,
      rot: nextRand() * Math.PI * 2,
      rotSpeed: (nextRand() - 0.5) * 2.4,
      jitterPhase: nextRand() * Math.PI * 2,
    });
  }

  function addRing(x, y, color, maxR = 38, lineWidth = 2.5) {
    state.rings.push({
      x,
      y,
      r: 6,
      maxR,
      color,
      lineWidth,
      life: 0.42,
      maxLife: 0.42,
    });
  }

  function addParticles(x, y, color, count = 10, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + nextRand() * 0.35;
      const spd = (38 + nextRand() * 64) * speedScale;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        r: 2 + nextRand() * 2.6,
        color,
        life: 0.38 + nextRand() * 0.24,
        maxLife: 0.62,
      });
    }
  }

  function addPopup(x, y, text, color = '#ffffff') {
    state.popups.push({
      x: clamp(x, 38, CANVAS_W - 38),
      y: clamp(y, PLAY_TOP + 14, PLAY_BOTTOM - 14),
      text,
      color,
      life: 0.78,
      maxLife: 0.78,
    });
  }

  function triggerDamage(reasonText, x = CANVAS_W / 2, y = CANVAS_H / 2) {
    state.combo = 1;
    state.hearts = Math.max(0, state.hearts - 1);
    state.hitFlash = 0.35;
    state.shakeTimer = 0.26;
    addParticles(x, y, '#94a3b8', 12, 1.15);
    addRing(x, y, '#ef4444', 44, 3);

    if (state.hearts <= 0) {
      state.gameOver = true;
      state.gameOverTimer = 0;
      playSfx('playGameOver');
      reportStatus(`Game Over! Score ${state.score} — Press Space/R or Click to restart.`);
    } else {
      playSfx('playHit');
      reportStatus(`${reasonText} (${state.hearts}/${MAX_HEARTS} hearts left)`);
    }
  }

  function popBubbleAtIndex(idx, fromShockwave = false) {
    const b = state.bubbles[idx];
    if (!b) return 0;
    state.bubbles.splice(idx, 1);

    if (!fromShockwave) {
      state.combo = Math.min(state.combo + 1, MAX_COMBO);
      state.maxCombo = Math.max(state.maxCombo, state.combo);
    }
    state.poppedCount += 1;

    const gained = b.points * state.combo;
    reportScore(state.score + gained);

    const popupText = state.combo > 1 ? `+${gained} x${state.combo}` : `+${gained}`;
    addPopup(b.x, b.y - 8, popupText, b.type === 'gold' ? '#fef08a' : '#ffffff');
    addRing(b.x, b.y, b.glowColor, b.r * 2.1, 2.6);
    addParticles(b.x, b.y, b.glowColor, b.type === 'prism' ? 16 : 10);

    const nextWave = 1 + Math.floor(state.poppedCount / 12);
    if (nextWave > state.wave) {
      state.wave = nextWave;
      state.banner = {
        title: `WAVE ${state.wave}`,
        subtitle: 'Aqua Current Accelerating!',
        color: '#38bdf8',
        timer: 2.0,
      };
      playSfx('playPickup');
    }

    if (b.type === 'prism') {
      triggerPrismShockwave(b.x, b.y);
      reportStatus(`Prism Shockwave! Cleared nearby bubbles & static cubes (+${gained})`);
    } else if (!fromShockwave) {
      reportStatus(`${b.label} popped! +${gained} (Combo x${state.combo})`);
    }

    return gained;
  }

  function triggerPrismShockwave(ox, oy) {
    state.shockwaves.push({
      x: ox,
      y: oy,
      r: 12,
      maxR: PRISM_SHOCKWAVE_RADIUS,
      life: 0.45,
      maxLife: 0.45,
    });
    playSfx('playPickup');

    // Clear nearby bubbles (excluding chain-triggering another prism infinitely; award points safely)
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const other = state.bubbles[i];
      if (Math.hypot(other.x - ox, other.y - oy) <= PRISM_SHOCKWAVE_RADIUS) {
        if (other.type === 'prism') {
          // Pop extra prism without recursive storm
          state.bubbles.splice(i, 1);
          state.poppedCount += 1;
          const bonus = other.points * state.combo;
          reportScore(state.score + bonus);
          addPopup(other.x, other.y - 8, `+${bonus}`, '#f0abfc');
          addRing(other.x, other.y, '#f0abfc', 42, 2.5);
        } else {
          popBubbleAtIndex(i, true);
        }
      }
    }

    // Safely shatter nearby Static Glitch Cubes
    for (let i = state.cubes.length - 1; i >= 0; i--) {
      const cube = state.cubes[i];
      if (Math.hypot(cube.x - ox, cube.y - oy) <= PRISM_SHOCKWAVE_RADIUS) {
        state.cubes.splice(i, 1);
        reportScore(state.score + 25);
        addPopup(cube.x, cube.y - 6, '+25 PURIFIED', '#a5f3fc');
        addParticles(cube.x, cube.y, '#cbd5e1', 10);
        addRing(cube.x, cube.y, '#67e8f9', 36, 2);
      }
    }
  }

  function attemptPopAt(px, py) {
    if (destroyed) return;
    if (state.gameOver) {
      if (state.gameOverTimer >= 0.3) {
        reset();
      }
      return;
    }

    // Check top-most bubble first (reverse iteration matches draw order)
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      if (Math.hypot(b.x - px, b.y - py) <= b.r + 7) {
        playSfx('playBubblePop');
        popBubbleAtIndex(i, false);
        return;
      }
    }

    // Check Static Glitch Cubes
    for (let i = state.cubes.length - 1; i >= 0; i--) {
      const c = state.cubes[i];
      if (Math.hypot(c.x - px, c.y - py) <= c.half + 5) {
        state.cubes.splice(i, 1);
        addPopup(c.x, c.y - 8, 'GLITCH HIT!', '#fca5a5');
        triggerDamage('Static Glitch Cube hit!', c.x, c.y);
        return;
      }
    }

    // Empty water tap: break combo gently and show splash ripple
    if (state.combo > 1) {
      state.combo = 1;
      reportStatus('Splash miss — combo reset to x1.');
    }
    addRing(px, py, 'rgba(255, 255, 255, 0.7)', 22, 1.6);
    playSfx('playClose');
  }

  function reset() {
    if (destroyed) return;
    rngState = 20261127;
    state.score = 0;
    state.combo = 1;
    state.maxCombo = 1;
    state.hearts = MAX_HEARTS;
    state.wave = 1;
    state.poppedCount = 0;
    state.escapedSpecial = 0;
    state.time = 0;
    state.gameOver = false;
    state.gameOverTimer = 0;
    state.hitFlash = 0;
    state.shakeTimer = 0;
    state.spawnTimer = 0.5;
    state.cursorX = CANVAS_W / 2;
    state.cursorY = CANVAS_H / 2;
    state.bubbles = [];
    state.cubes = [];
    state.rings = [];
    state.particles = [];
    state.shockwaves = [];
    state.popups = [];
    state.banner = {
      title: 'AERO BUBBLE LAB',
      subtitle: 'Pop Glossy Bubbles — Dodge Static Cubes!',
      color: '#38bdf8',
      timer: 2.2,
    };
    state.fish = TROPICAL_FISH_SEEDS.map((f) => ({ ...f }));
    initAmbientBubbles();

    // Seed initial bubbles on screen so gameplay starts immediately
    spawnBubble(250);
    spawnBubble(295);
    spawnBubble(320);

    reportScore(0);
    reportStatus('Click or WASD+Space to pop Aqua bubbles! Avoid Static Glitch Cubes.');
  }

  function update(dt = 0, held = {}) {
    if (destroyed) return;
    const safeDt = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    state.time += safeDt;

    // Ambient background fish & micro-bubbles animate continuously
    for (const f of state.fish) {
      f.x += f.vx * safeDt;
      if (f.vx > 0 && f.x > CANVAS_W + 40) f.x = -40;
      if (f.vx < 0 && f.x < -40) f.x = CANVAS_W + 40;
    }
    for (const ab of state.ambientBubbles) {
      ab.y -= ab.vy * safeDt;
      if (ab.y < PLAY_TOP - 8) {
        ab.y = PLAY_BOTTOM + 8;
        ab.x = 16 + nextRand() * (CANVAS_W - 32);
      }
    }

    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - safeDt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - safeDt);
    if (state.banner) {
      state.banner.timer -= safeDt;
      if (state.banner.timer <= 0) state.banner = null;
    }

    // Update visual effects even during Game Over
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const ring = state.rings[i];
      ring.life -= safeDt;
      if (ring.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= safeDt;
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy += 65 * safeDt;
      p.life -= safeDt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 24 * safeDt;
      pop.life -= safeDt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.gameOver) {
      state.gameOverTimer += safeDt;
      return;
    }

    // Keyboard reticle movement
    const input = held || {};
    const moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY) || 1;
      state.cursorX = clamp(state.cursorX + (moveX / len) * CURSOR_SPEED * safeDt, 12, CANVAS_W - 12);
      state.cursorY = clamp(state.cursorY + (moveY / len) * CURSOR_SPEED * safeDt, PLAY_TOP + 10, PLAY_BOTTOM - 10);
    }

    // Spawner
    state.spawnTimer -= safeDt;
    if (state.spawnTimer <= 0) {
      spawnBubble();
      const cubeChance = Math.min(0.22 + (state.wave - 1) * 0.04, 0.42);
      if (nextRand() < cubeChance) {
        spawnGlitchCube();
      }
      const interval = Math.max(0.42, 1.02 - (state.wave - 1) * 0.065);
      state.spawnTimer = interval * (0.78 + nextRand() * 0.45);
    }

    // Update rising bubbles
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.y -= b.vy * safeDt;
      b.x = clamp(
        b.baseX + Math.sin(state.time * b.swayFreq + b.phase) * b.swayAmp,
        b.r + 8,
        CANVAS_W - b.r - 8,
      );

      if (b.y + b.r < PLAY_TOP) {
        state.bubbles.splice(i, 1);
        if (b.special) {
          state.escapedSpecial += 1;
          state.combo = 1;
          if (state.escapedSpecial >= MAX_ESCAPED_SPECIAL) {
            state.escapedSpecial = 0;
            triggerDamage('Too many special bubbles escaped!', b.x, PLAY_TOP + 14);
          } else {
            reportStatus(`Special ${b.label} escaped! (${state.escapedSpecial}/${MAX_ESCAPED_SPECIAL}) Combo reset.`);
          }
        }
      }
    }

    // Update Static Glitch Cubes
    for (let i = state.cubes.length - 1; i >= 0; i--) {
      const c = state.cubes[i];
      c.y -= c.vy * safeDt;
      c.x = clamp(c.x + c.vx * safeDt, c.half + 10, CANVAS_W - c.half - 10);
      if (c.x <= c.half + 10 || c.x >= CANVAS_W - c.half - 10) {
        c.vx *= -1;
      }
      c.rot += c.rotSpeed * safeDt;
      if (c.y + c.half < PLAY_TOP) {
        state.cubes.splice(i, 1);
      }
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (action === 'action') {
      if (state.gameOver) {
        reset();
        return;
      }
      attemptPopAt(state.cursorX, state.cursorY);
    }
  }

  function onPointerDown(x, y, button = 0) {
    if (destroyed || button !== 0) return;
    state.cursorX = clamp(x, 12, CANVAS_W - 12);
    state.cursorY = clamp(y, PLAY_TOP + 8, PLAY_BOTTOM - 8);
    attemptPopAt(state.cursorX, state.cursorY);
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    state.cursorX = clamp(x, 12, CANVAS_W - 12);
    state.cursorY = clamp(y, PLAY_TOP + 8, PLAY_BOTTOM - 8);
  }

  function onPointerUp(x, y) {
    if (destroyed) return;
    state.cursorX = clamp(x, 12, CANVAS_W - 12);
    state.cursorY = clamp(y, PLAY_TOP + 8, PLAY_BOTTOM - 8);
  }

  function drawBackground(ctx) {
    // Sunlit cerulean-to-aqua gradient
    if (typeof ctx.createLinearGradient === 'function') {
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.32, '#38bdf8');
      sky.addColorStop(0.68, '#22d3ee');
      sky.addColorStop(1, '#0369a1');
      ctx.fillStyle = sky;
    } else {
      ctx.fillStyle = '#0ea5e9';
    }
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Soft sunlit glow orb at upper-left
    if (typeof ctx.createRadialGradient === 'function') {
      const sun = ctx.createRadialGradient(78, 52, 8, 78, 52, 175);
      sun.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      sun.addColorStop(0.45, 'rgba(186, 230, 253, 0.22)');
      sun.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Sweeping glossy aurora ribbon
    const ribbonConfigs = [
      { yBase: 108, amp: 24, freq: 0.014, speed: 0.75, height: 42, color: 'rgba(167, 243, 208, 0.24)' },
      { yBase: 136, amp: 18, freq: 0.017, speed: 1.05, height: 26, color: 'rgba(224, 242, 254, 0.22)' },
    ];
    for (const rb of ribbonConfigs) {
      ctx.fillStyle = rb.color;
      ctx.beginPath();
      ctx.moveTo(0, rb.yBase);
      for (let x = 0; x <= CANVAS_W; x += 24) {
        const y = rb.yBase + Math.sin(x * rb.freq + state.time * rb.speed) * rb.amp;
        ctx.lineTo(x, y);
      }
      for (let x = CANVAS_W; x >= 0; x -= 24) {
        const y = rb.yBase + rb.height + Math.sin(x * rb.freq + state.time * rb.speed + 0.8) * (rb.amp * 0.85);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Diagonal caustic light rays
    for (const ray of CAUSTIC_RAYS) {
      const pulse = 0.65 + 0.35 * Math.sin(state.time * ray.speed + ray.phase);
      ctx.fillStyle = `rgba(255, 255, 255, ${(ray.alpha * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(ray.x, PLAY_TOP);
      ctx.lineTo(ray.x + ray.width, PLAY_TOP);
      ctx.lineTo(ray.x + ray.width + ray.slope, PLAY_BOTTOM);
      ctx.lineTo(ray.x + ray.slope - 14, PLAY_BOTTOM);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle swimming tropical fish silhouettes
    for (const f of state.fish) {
      const bobY = f.y + Math.sin(state.time * 1.8 + f.phase) * 5;
      const d = f.dir;
      const sz = f.size;
      ctx.fillStyle = f.tint;
      // Body
      ctx.beginPath();
      if (typeof ctx.ellipse === 'function') {
        ctx.ellipse(f.x, bobY, sz, sz * 0.52, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(f.x, bobY, sz * 0.65, 0, Math.PI * 2);
      }
      ctx.fill();
      // Forked tail
      ctx.beginPath();
      ctx.moveTo(f.x - d * sz * 0.78, bobY);
      ctx.lineTo(f.x - d * sz * 1.45, bobY - sz * 0.45);
      ctx.lineTo(f.x - d * sz * 1.22, bobY);
      ctx.lineTo(f.x - d * sz * 1.45, bobY + sz * 0.45);
      ctx.closePath();
      ctx.fill();
    }

    // Ambient micro-bubbles
    for (const ab of state.ambientBubbles) {
      const ax = ab.x + Math.sin(state.time * 2.2 + ab.phase) * 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ax, ab.y, ab.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawBubble(ctx, b) {
    let midColor = b.midColor;
    let rimColor = b.rimColor;
    let glowColor = b.glowColor;

    if (b.type === 'prism') {
      const hue = Math.floor((state.time * 130 + b.phase * 57) % 360);
      midColor = `hsla(${hue}, 92%, 68%, 0.65)`;
      rimColor = `hsl(${(hue + 55) % 360}, 95%, 58%)`;
      glowColor = `hsl(${(hue + 110) % 360}, 100%, 80%)`;
    }

    // Outer aura halo
    ctx.globalAlpha = b.special ? 0.36 + 0.14 * Math.sin(state.time * 5 + b.phase) : 0.22;
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + (b.special ? 5 : 3), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Glossy radial fill
    if (typeof ctx.createRadialGradient === 'function') {
      const rg = ctx.createRadialGradient(
        b.x - b.r * 0.32,
        b.y - b.r * 0.35,
        b.r * 0.12,
        b.x,
        b.y,
        b.r,
      );
      rg.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
      rg.addColorStop(0.28, b.coreColor);
      rg.addColorStop(0.75, midColor);
      rg.addColorStop(1, rimColor);
      ctx.fillStyle = rg;
    } else {
      ctx.fillStyle = midColor;
    }
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();

    // Iridescent rim stroke
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = b.special ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();

    // White crescent specular highlight (top-left)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = Math.max(2, b.r * 0.16);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.68, Math.PI * 1.08, Math.PI * 1.52);
    ctx.stroke();

    // Crisp specular dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(b.x - b.r * 0.38, b.y - b.r * 0.42, Math.max(1.8, b.r * 0.13), 0, Math.PI * 2);
    ctx.fill();

    // Lower-right bounce rim highlight
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.78, Math.PI * 0.12, Math.PI * 0.42);
    ctx.stroke();

    // Special icon hint (star/sparkle inside gold & prism orbs)
    if (b.special) {
      drawText(ctx, b.type === 'prism' ? '✦' : '★', b.x, b.y + 1, {
        color: 'rgba(255, 255, 255, 0.9)',
        size: b.type === 'prism' ? 12 : 10,
        align: 'center',
        baseline: 'middle',
      });
    }
  }

  function drawGlitchCube(ctx, c) {
    const jitterX = Math.sin(state.time * 24 + c.jitterPhase) * 1.2;
    const cx = c.x + jitterX;
    const cy = c.y;
    const h = c.half;

    // Flat dark-gray boxy core (deliberate anti-Aero contrast)
    if (typeof ctx.save === 'function') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(c.rot * 0.35);

      ctx.fillStyle = '#334155';
      ctx.fillRect(-h, -h, c.size, c.size);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-h, -h, c.size, c.size);

      // Spiky corner teeth
      ctx.fillStyle = '#1e293b';
      const spike = 5;
      const dirs = [
        [0, -h, -4, -h, 4, -h, 0, -h - spike],
        [0, h, -4, h, 4, h, 0, h + spike],
        [-h, 0, -h, -4, -h, 4, -h - spike, 0],
        [h, 0, h, -4, h, 4, h + spike, 0],
      ];
      for (const [, , x1, y1, x2, y2, x3, y3] of dirs) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
      }

      // Glitch scan bars inside cube
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-h + 4, -5, c.size - 8, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-h + 6, 3, c.size - 12, 2);

      drawText(ctx, '×', 0, 0, {
        color: '#f87171',
        size: 13,
        align: 'center',
        baseline: 'middle',
      });

      ctx.restore();
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - h, cy - h, c.size, c.size);
      ctx.strokeStyle = '#ef4444';
      ctx.strokeRect(cx - h, cy - h, c.size, c.size);
    }
  }

  function drawEffects(ctx) {
    // Prism shockwaves
    for (const sw of state.shockwaves) {
      const progress = 1 - sw.life / sw.maxLife;
      const radius = sw.r + (sw.maxR - sw.r) * progress;
      ctx.globalAlpha = Math.max(0, (sw.life / sw.maxLife) * 0.85);
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 4 * (sw.life / sw.maxLife) + 1;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, radius * 0.78, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Expanding splash-ring particles
    for (const ring of state.rings) {
      const t = 1 - ring.life / ring.maxLife;
      const radius = ring.r + (ring.maxR - ring.r) * t;
      ctx.globalAlpha = Math.max(0, ring.life / ring.maxLife);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.lineWidth;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Droplet sparkles
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating score popups
    for (const pop of state.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / pop.maxLife));
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        size: 11,
        align: 'center',
        baseline: 'middle',
        shadow: true,
      });
    }
    ctx.globalAlpha = 1;
  }

  function drawReticle(ctx) {
    if (state.gameOver) return;
    const x = state.cursorX;
    const y = state.cursorY;

    const overCube = state.cubes.some((c) => Math.hypot(c.x - x, c.y - y) <= c.half + 5);
    const overBubble = !overCube && state.bubbles.some((b) => Math.hypot(b.x - x, b.y - y) <= b.r + 7);
    const ringColor = overCube ? '#f87171' : overBubble ? '#fef08a' : '#ffffff';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = overBubble || overCube ? 2 : 1.4;
    setDash(ctx, overCube ? [3, 3] : []);
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.stroke();
    setDash(ctx, []);

    ctx.fillStyle = ringColor;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud(ctx) {
    // Top glassy Aero bar
    if (typeof ctx.createLinearGradient === 'function') {
      const bar = ctx.createLinearGradient(0, 0, 0, HUD_H);
      bar.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
      bar.addColorStop(0.5, 'rgba(186, 230, 253, 0.28)');
      bar.addColorStop(1, 'rgba(14, 116, 144, 0.42)');
      ctx.fillStyle = bar;
    } else {
      ctx.fillStyle = 'rgba(12, 74, 110, 0.72)';
    }
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(0, HUD_H - 1, CANVAS_W, 1);

    // 3 Hearts
    for (let i = 0; i < MAX_HEARTS; i++) {
      const full = i < state.hearts;
      drawText(ctx, full ? '♥' : '♡', 12 + i * 18, 9, {
        color: full ? '#fb7185' : 'rgba(255, 255, 255, 0.45)',
        size: 16,
        shadow: full,
      });
    }

    // Score & Best
    drawText(ctx, `SCORE ${state.score}`, 76, 11, {
      color: '#ffffff',
      size: 12,
      shadow: true,
    });
    drawText(ctx, `BEST ${Math.max(getBestScore(), state.score)}`, 182, 11, {
      color: '#e0f2fe',
      size: 11,
      bold: false,
      shadow: true,
    });

    // Wave counter
    drawText(ctx, `WAVE ${state.wave}`, 286, 11, {
      color: '#fef08a',
      size: 11,
      shadow: true,
    });

    // Combo badge pill
    const badgeX = CANVAS_W - 74;
    const badgeY = 6;
    const badgeW = 64;
    const badgeH = 22;
    ctx.fillStyle = state.combo >= 2 ? 'rgba(16, 185, 129, 0.78)' : 'rgba(255, 255, 255, 0.24)';
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 11);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawText(ctx, `x${state.combo}`, badgeX + badgeW / 2, badgeY + 11, {
      color: state.combo >= 2 ? '#fef08a' : '#ffffff',
      size: 12,
      align: 'center',
      baseline: 'middle',
      shadow: true,
    });

    // Bottom glossy footer
    ctx.fillStyle = 'rgba(7, 89, 133, 0.58)';
    ctx.fillRect(0, PLAY_BOTTOM, CANVAS_W, FOOTER_H);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(0, PLAY_BOTTOM, CANVAS_W, 1);

    drawText(ctx, `ESCAPED SPECIAL: ${state.escapedSpecial}/${MAX_ESCAPED_SPECIAL}`, 10, PLAY_BOTTOM + 6, {
      color: state.escapedSpecial >= 2 ? '#fda4af' : '#e0f2fe',
      size: 10,
      bold: true,
    });
    drawText(ctx, `POPPED: ${state.poppedCount}`, CANVAS_W - 10, PLAY_BOTTOM + 6, {
      color: '#bae6fd',
      size: 10,
      align: 'right',
      bold: false,
    });

    // Wave / intro banner
    if (state.banner && !state.gameOver) {
      const bx = CANVAS_W / 2;
      const by = 52;
      ctx.fillStyle = 'rgba(12, 74, 110, 0.72)';
      drawRoundedRect(ctx, bx - 155, by - 6, 310, 38, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      drawText(ctx, state.banner.title, bx, by + 2, {
        color: '#ffffff',
        size: 13,
        align: 'center',
        shadow: true,
      });
      drawText(ctx, state.banner.subtitle, bx, by + 18, {
        color: '#bae6fd',
        size: 10,
        align: 'center',
        bold: false,
      });
    }
  }

  function drawGameOver(ctx) {
    ctx.fillStyle = 'rgba(8, 47, 73, 0.62)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const panelW = 310;
    const panelH = 170;
    const px = (CANVAS_W - panelW) / 2;
    const py = (CANVAS_H - panelH) / 2;

    if (typeof ctx.createLinearGradient === 'function') {
      const glass = ctx.createLinearGradient(px, py, px, py + panelH);
      glass.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
      glass.addColorStop(0.5, 'rgba(125, 211, 252, 0.88)');
      glass.addColorStop(1, 'rgba(14, 116, 144, 0.94)');
      ctx.fillStyle = glass;
    } else {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.92)';
    }
    drawRoundedRect(ctx, px, py, panelW, panelH, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawText(ctx, 'LAB SESSION ENDED', CANVAS_W / 2, py + 18, {
      color: '#0c4a6e',
      size: 16,
      align: 'center',
    });
    drawText(ctx, `SCORE: ${state.score}   BEST: ${Math.max(getBestScore(), state.score)}`, CANVAS_W / 2, py + 54, {
      color: '#ffffff',
      size: 13,
      align: 'center',
      shadow: true,
    });
    drawText(ctx, `WAVE ${state.wave}  |  POPPED ${state.poppedCount}  |  MAX x${state.maxCombo}`, CANVAS_W / 2, py + 82, {
      color: '#e0f2fe',
      size: 10,
      align: 'center',
      shadow: true,
    });
    drawText(ctx, 'PRESS SPACE / R OR CLICK TO RESTART', CANVAS_W / 2, py + 124, {
      color: '#fef08a',
      size: 11,
      align: 'center',
      shadow: true,
    });
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    const shakeX = state.shakeTimer > 0 ? Math.sin(state.time * 75) * 4 : 0;
    const shakeY = state.shakeTimer > 0 ? Math.cos(state.time * 65) * 3 : 0;

    if (typeof ctx.save === 'function') {
      ctx.save();
      if (shakeX !== 0 || shakeY !== 0) {
        ctx.translate(shakeX, shakeY);
      }
    }

    drawBackground(ctx);
    for (const c of state.cubes) drawGlitchCube(ctx, c);
    for (const b of state.bubbles) drawBubble(ctx, b);
    drawEffects(ctx);
    drawReticle(ctx);
    drawHud(ctx);

    if (state.hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(state.hitFlash * 0.45).toFixed(3)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    if (state.gameOver) {
      drawGameOver(ctx);
    }

    if (typeof ctx.restore === 'function') {
      ctx.restore();
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.bubbles.length = 0;
    state.cubes.length = 0;
    state.rings.length = 0;
    state.particles.length = 0;
    state.shockwaves.length = 0;
    state.popups.length = 0;
    state.ambientBubbles.length = 0;
    state.fish.length = 0;
    state.banner = null;
  }

  reset();

  return {
    reset,
    update,
    draw,
    onAction,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    destroy,
  };
}
