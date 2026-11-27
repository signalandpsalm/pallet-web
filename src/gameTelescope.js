// Stargazer Telescope — Observatory Sky Chart Minigame (480x360 Canvas)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 32;
const FOOTER_H = 22;

const SKY_W = 920;
const SKY_H = 680;
const PAN_SPEED = 215;
const LOCK_RADIUS = 26;
const SHOOTING_STAR_RADIUS = 32;

export const TELESCOPE_GAME_META = {
  id: 'telescope',
  title: 'STARGAZER TELESCOPE',
  subtitle: 'Observatory Sky Chart',
  accentColor: '#818cf8',
  controlsHint: 'WASD / ARROWS / DRAG: Pan Sky  |  SPACE / CLICK: Lock Star & Catch Meteors  |  R: Reset',
  description: 'Sweep the observatory telescope across the twilight dome, map 6 constellations, and catch rare shooting stars.',
};

const CONSTELLATION_DEFS = [
  {
    id: 'orion',
    name: 'ORION',
    lore: 'The Winter Hunter',
    color: '#60a5fa',
    cx: 210,
    cy: 190,
    stars: [
      { name: 'Betelgeuse', dx: -34, dy: -46, mag: 3.4, tint: '#fca5a5' },
      { name: 'Bellatrix', dx: 28, dy: -42, mag: 2.8, tint: '#bfdbfe' },
      { name: 'Alnitak', dx: -16, dy: 2, mag: 2.6, tint: '#e0f2fe' },
      { name: 'Alnilam', dx: 0, dy: 0, mag: 2.8, tint: '#e0f2fe' },
      { name: 'Mintaka', dx: 16, dy: -2, mag: 2.5, tint: '#e0f2fe' },
      { name: 'Saiph', dx: -28, dy: 48, mag: 2.6, tint: '#bae6fd' },
      { name: 'Rigel', dx: 34, dy: 44, mag: 3.5, tint: '#93c5fd' },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    id: 'cassiopeia',
    name: 'CASSIOPEIA',
    lore: 'The Starlit Queen',
    color: '#f472b6',
    cx: 480,
    cy: 145,
    stars: [
      { name: 'Caph', dx: -54, dy: -12, mag: 2.8, tint: '#fde68a' },
      { name: 'Schedar', dx: -26, dy: 22, mag: 3.1, tint: '#fed7aa' },
      { name: 'Gamma Cas', dx: 0, dy: -8, mag: 3.0, tint: '#bae6fd' },
      { name: 'Ruchbah', dx: 28, dy: 24, mag: 2.7, tint: '#e0e7ff' },
      { name: 'Segin', dx: 54, dy: -18, mag: 2.6, tint: '#c7d2fe' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: 'cygnus',
    name: 'CYGNUS',
    lore: 'The Northern Cross',
    color: '#38bdf8',
    cx: 730,
    cy: 195,
    stars: [
      { name: 'Deneb', dx: 0, dy: -52, mag: 3.5, tint: '#e0f2fe' },
      { name: 'Sadr', dx: 0, dy: -6, mag: 2.9, tint: '#fef08a' },
      { name: 'Albireo', dx: 0, dy: 54, mag: 2.8, tint: '#fde68a' },
      { name: 'Gienah', dx: -46, dy: 6, mag: 2.6, tint: '#fed7aa' },
      { name: 'Delta Cyg', dx: 46, dy: -12, mag: 2.6, tint: '#bae6fd' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
  {
    id: 'lyra',
    name: 'LYRA',
    lore: 'Orpheus Celestial Harp',
    color: '#c084fc',
    cx: 710,
    cy: 465,
    stars: [
      { name: 'Vega', dx: -28, dy: -34, mag: 3.6, tint: '#dbeafe' },
      { name: 'Epsilon Lyr', dx: -4, dy: -18, mag: 2.5, tint: '#e9d5ff' },
      { name: 'Zeta Lyr', dx: -10, dy: 12, mag: 2.5, tint: '#f3e8ff' },
      { name: 'Sulafat', dx: 26, dy: 28, mag: 2.8, tint: '#c7d2fe' },
      { name: 'Sheliak', dx: 30, dy: -2, mag: 2.7, tint: '#ddd6fe' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    id: 'ursa_major',
    name: 'URSA MAJOR',
    lore: 'The Great Dipper',
    color: '#facc15',
    cx: 215,
    cy: 480,
    stars: [
      { name: 'Dubhe', dx: -54, dy: -22, mag: 3.2, tint: '#fde68a' },
      { name: 'Merak', dx: -52, dy: 16, mag: 2.8, tint: '#e0f2fe' },
      { name: 'Phecda', dx: -12, dy: 24, mag: 2.7, tint: '#e0f2fe' },
      { name: 'Megrez', dx: -6, dy: -10, mag: 2.4, tint: '#f8fafc' },
      { name: 'Alioth', dx: 24, dy: -16, mag: 3.1, tint: '#e0f2fe' },
      { name: 'Mizar', dx: 50, dy: -6, mag: 2.9, tint: '#bae6fd' },
      { name: 'Alkaid', dx: 72, dy: 18, mag: 3.0, tint: '#bfdbfe' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: 'draco',
    name: 'DRACO',
    lore: 'The Astral Dragon',
    color: '#34d399',
    cx: 470,
    cy: 430,
    stars: [
      { name: 'Eltanin', dx: -42, dy: -34, mag: 3.1, tint: '#fed7aa' },
      { name: 'Rastaban', dx: -62, dy: -18, mag: 2.7, tint: '#fde68a' },
      { name: 'Grumium', dx: -42, dy: 4, mag: 2.5, tint: '#d1fae5' },
      { name: 'Kuma', dx: -18, dy: -14, mag: 2.6, tint: '#a7f3d0' },
      { name: 'Thuban', dx: 18, dy: 12, mag: 2.8, tint: '#e0f2fe' },
      { name: 'Edasich', dx: 48, dy: 28, mag: 2.6, tint: '#fde68a' },
      { name: 'Giausar', dx: 68, dy: 4, mag: 2.5, tint: '#fca5a5' },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
];

const NEBULA_CLOUDS = [
  { x: 180, y: 175, r: 165, color: 'rgba(99, 102, 241, 0.16)', depth: 0.55 },
  { x: 465, y: 295, r: 195, color: 'rgba(139, 92, 246, 0.14)', depth: 0.5 },
  { x: 735, y: 220, r: 175, color: 'rgba(56, 189, 248, 0.14)', depth: 0.6 },
  { x: 300, y: 505, r: 160, color: 'rgba(244, 114, 182, 0.11)', depth: 0.52 },
  { x: 700, y: 495, r: 155, color: 'rgba(129, 140, 248, 0.15)', depth: 0.58 },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function createPrng(seed = 20261127) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildParallaxStars(seed) {
  const rand = createPrng(seed);
  const tints = ['#f8fafc', '#e0e7ff', '#bae6fd', '#fde68a', '#fbcfe8'];
  const stars = [];
  for (let i = 0; i < 210; i++) {
    const layer = i < 95 ? 0 : i < 165 ? 1 : 2;
    const depth = layer === 0 ? 0.35 : layer === 1 ? 0.65 : 0.9;
    stars.push({
      x: rand() * SKY_W,
      y: rand() * SKY_H,
      size: layer === 0 ? 1 : layer === 1 ? 1.4 : 2.0,
      depth,
      phase: rand() * Math.PI * 2,
      speed: 1.1 + rand() * 2.4,
      baseAlpha: 0.32 + rand() * 0.55,
      tint: tints[Math.floor(rand() * tints.length)],
    });
  }
  return stars;
}

function drawText(ctx, text, x, y, opts = {}) {
  const {
    color = '#f8fafc',
    size = 12,
    align = 'left',
    baseline = 'top',
    bold = true,
  } = opts;
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(text, x, y);
}

function setDash(ctx, pattern) {
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(pattern);
  }
}

export function createTelescopeGame(api = {}) {
  let destroyed = false;

  const state = {
    score: 0,
    combo: 1,
    maxCombo: 1,
    night: 1,
    time: 0,
    camX: (SKY_W - CANVAS_W) / 2,
    camY: (SKY_H - CANVAS_H) / 2,
    reticleX: CANVAS_W / 2,
    reticleY: CANVAS_H / 2,
    dragging: false,
    dragLastX: 0,
    dragLastY: 0,
    stars: buildParallaxStars(20261127),
    constellations: [],
    discoveredCount: 0,
    meteorsCaught: 0,
    shootingStars: [],
    nextMeteorIn: 4.5,
    particles: [],
    popups: [],
    pulse: null,
    banner: null,
    nightComplete: false,
  };

  function safeSfx(method) {
    if (api && typeof api.sfx === 'function') {
      api.sfx(method);
    }
  }

  function safeScore(val) {
    state.score = Math.max(0, Math.floor(val));
    if (api && typeof api.setScore === 'function') {
      api.setScore(state.score);
    }
  }

  function safeStatus(msg) {
    if (api && typeof api.setStatus === 'function') {
      api.setStatus(String(msg));
    }
  }

  function safeBest() {
    if (api && typeof api.getBest === 'function') {
      return Number(api.getBest()) || 0;
    }
    return 0;
  }

  function initConstellations() {
    state.constellations = CONSTELLATION_DEFS.map((def) => ({
      id: def.id,
      name: def.name,
      lore: def.lore,
      color: def.color,
      cx: def.cx,
      cy: def.cy,
      discovered: false,
      stars: def.stars.map((s) => ({
        name: s.name,
        x: def.cx + s.dx,
        y: def.cy + s.dy,
        mag: s.mag,
        tint: s.tint,
        lit: false,
        flash: 0,
      })),
      edges: def.edges,
    }));
    state.discoveredCount = 0;
  }

  function reset() {
    if (destroyed) return;
    state.score = 0;
    state.combo = 1;
    state.maxCombo = 1;
    state.night = 1;
    state.time = 0;
    state.camX = (SKY_W - CANVAS_W) / 2;
    state.camY = (SKY_H - CANVAS_H) / 2;
    state.reticleX = CANVAS_W / 2;
    state.reticleY = CANVAS_H / 2;
    state.dragging = false;
    state.meteorsCaught = 0;
    state.shootingStars = [];
    state.nextMeteorIn = 4.2;
    state.particles = [];
    state.popups = [];
    state.pulse = null;
    state.banner = {
      title: 'NIGHT SKY #1',
      subtitle: 'Map 6 Constellations & Catch Meteors',
      color: '#818cf8',
      timer: 2.5,
    };
    state.nightComplete = false;
    initConstellations();
    safeScore(0);
    safeStatus('Pan with WASD/Arrows or Drag. Space/Click to lock stars!');
  }

  function startNextNight() {
    state.night += 1;
    state.nightComplete = false;
    state.shootingStars = [];
    state.nextMeteorIn = 3.0;
    initConstellations();
    state.banner = {
      title: `NIGHT SKY #${state.night}`,
      subtitle: 'Fresh Star Chart Ready!',
      color: '#a5b4fc',
      timer: 2.4,
    };
    safeStatus(`Night Sky #${state.night} — Map all 6 constellations!`);
  }

  function spawnBurst(wx, wy, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (i % 2) * 0.2;
      const spd = 34 + (i % 4) * 22;
      state.particles.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + (i % 3) * 0.15,
        maxLife: 0.75,
        size: 1.8 + (i % 2) * 1.1,
        color,
      });
    }
  }

  function addPopup(wx, wy, text, color = '#fde047') {
    state.popups.push({
      x: wx,
      y: wy,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  function spawnShootingStar() {
    const fromLeft = ((state.meteorsCaught + Math.floor(state.time * 10)) % 2) === 0;
    const startX = fromLeft ? state.camX + 30 : state.camX + CANVAS_W - 30;
    const startY = clamp(state.camY + 55 + ((state.time * 97) % 140), 40, SKY_H - 180);
    const vx = fromLeft ? 190 : -190;
    const vy = 85;
    state.shootingStars.push({
      x: startX,
      y: startY,
      vx,
      vy,
      life: 3.1,
      maxLife: 3.1,
      caught: false,
      trail: [],
    });
  }

  function getWorldTarget() {
    return {
      wx: state.camX + state.reticleX,
      wy: state.camY + state.reticleY,
    };
  }

  function findNearestUnlitStar(wx, wy, maxDist = Infinity) {
    let best = null;
    let bestDist = maxDist;
    for (const c of state.constellations) {
      for (const s of c.stars) {
        if (s.lit) continue;
        const d = Math.hypot(s.x - wx, s.y - wy);
        if (d < bestDist) {
          bestDist = d;
          best = { constellation: c, star: s, dist: d };
        }
      }
    }
    return best;
  }

  function inspectAtReticle() {
    if (destroyed) return;
    if (state.nightComplete) {
      startNextNight();
      return;
    }

    const { wx, wy } = getWorldTarget();

    // 1. Check active shooting stars first (high-value rare target)
    for (const m of state.shootingStars) {
      if (m.caught) continue;
      if (Math.hypot(m.x - wx, m.y - wy) <= SHOOTING_STAR_RADIUS) {
        m.caught = true;
        state.meteorsCaught += 1;
        const pts = 250 * state.combo;
        state.combo = Math.min(state.combo + 1, 8);
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        safeScore(state.score + pts);
        spawnBurst(m.x, m.y, '#fde047', 18);
        addPopup(m.x, m.y - 12, `METEOR +${pts}`, '#fde047');
        safeSfx('playPickup');
        safeStatus(`Caught a Shooting Star! +${pts} pts (Combo x${state.combo})`);
        return;
      }
    }

    // 2. Check constellation stars within lock-on radius
    const hit = findNearestUnlitStar(wx, wy, LOCK_RADIUS);
    if (hit) {
      const { constellation, star } = hit;
      star.lit = true;
      star.flash = 1.0;

      const pts = 60 * state.combo;
      const allLit = constellation.stars.every((s) => s.lit);
      let totalGain = pts;

      if (allLit && !constellation.discovered) {
        constellation.discovered = true;
        state.discoveredCount += 1;
        const mapBonus = 300 * state.combo;
        totalGain += mapBonus;

        for (const s of constellation.stars) {
          s.flash = 1.0;
          spawnBurst(s.x, s.y, constellation.color, 10);
        }

        state.banner = {
          title: `${constellation.name} MAPPED!`,
          subtitle: `${constellation.lore}  +${mapBonus} BONUS`,
          color: constellation.color,
          timer: 2.6,
        };

        if (state.discoveredCount >= state.constellations.length) {
          const clearBonus = 500;
          totalGain += clearBonus;
          state.nightComplete = true;
          state.banner = {
            title: `NIGHT #${state.night} COMPLETE!`,
            subtitle: `+${clearBonus} Chart Bonus  |  Space/Click for Night #${state.night + 1}`,
            color: '#fde047',
            timer: 5.0,
          };
          safeStatus(`All 6 constellations mapped! Press Space or Click for Night #${state.night + 1}.`);
        } else {
          safeStatus(`${constellation.name} discovered! (${state.discoveredCount}/${state.constellations.length})`);
        }
        safeSfx('playWin');
      } else {
        const litCount = constellation.stars.filter((s) => s.lit).length;
        spawnBurst(star.x, star.y, constellation.color, 10);
        safeSfx('playBlip');
        safeStatus(`Locked ${star.name} (${litCount}/${constellation.stars.length} in ${constellation.name})`);
      }

      state.combo = Math.min(state.combo + 1, 8);
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      safeScore(state.score + totalGain);
      addPopup(star.x, star.y - 10, `+${totalGain}`, constellation.color);
      return;
    }

    // 3. Empty-sky scan pulse: resets combo and pings nearest unlit star
    state.combo = 1;
    state.pulse = { x: wx, y: wy, life: 0.55, maxLife: 0.55 };
    safeSfx('playClose');
    const nearest = findNearestUnlitStar(wx, wy);
    if (nearest) {
      const dx = Math.round(nearest.star.x - wx);
      const dy = Math.round(nearest.star.y - wy);
      const dirH = Math.abs(dx) > 25 ? (dx > 0 ? 'E' : 'W') : '';
      const dirV = Math.abs(dy) > 25 ? (dy > 0 ? 'S' : 'N') : '';
      const bearing = `${dirV}${dirH}` || 'NEAR';
      safeStatus(`Scan ping: ${nearest.constellation.name} star bearing ${bearing}`);
    }
  }

  function applyKeyboardPan(dt, held) {
    const moveX = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const moveY = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    if (moveX === 0 && moveY === 0) return;

    const len = Math.hypot(moveX, moveY) || 1;
    const stepX = (moveX / len) * PAN_SPEED * dt;
    const stepY = (moveY / len) * PAN_SPEED * dt;

    const maxCamX = SKY_W - CANVAS_W;
    const maxCamY = SKY_H - CANVAS_H;
    const centerX = CANVAS_W / 2;
    const centerY = CANVAS_H / 2;

    // Horizontal pan: pull reticle toward center before panning camera, and slide to edge when camera hits bounds
    if (stepX !== 0) {
      if ((stepX > 0 && state.reticleX < centerX && state.camX < maxCamX) ||
          (stepX < 0 && state.reticleX > centerX && state.camX > 0)) {
        state.reticleX += stepX;
        if ((stepX > 0 && state.reticleX > centerX) || (stepX < 0 && state.reticleX < centerX)) {
          const overflow = state.reticleX - centerX;
          state.reticleX = centerX;
          state.camX = clamp(state.camX + overflow, 0, maxCamX);
        }
      } else {
        const nextCamX = clamp(state.camX + stepX, 0, maxCamX);
        const unabsorbedX = state.camX + stepX - nextCamX;
        state.camX = nextCamX;
        state.reticleX = clamp(state.reticleX + unabsorbedX, 20, CANVAS_W - 20);
      }
    }

    // Vertical pan
    if (stepY !== 0) {
      if ((stepY > 0 && state.reticleY < centerY && state.camY < maxCamY) ||
          (stepY < 0 && state.reticleY > centerY && state.camY > 0)) {
        state.reticleY += stepY;
        if ((stepY > 0 && state.reticleY > centerY) || (stepY < 0 && state.reticleY < centerY)) {
          const overflow = state.reticleY - centerY;
          state.reticleY = centerY;
          state.camY = clamp(state.camY + overflow, 0, maxCamY);
        }
      } else {
        const nextCamY = clamp(state.camY + stepY, 0, maxCamY);
        const unabsorbedY = state.camY + stepY - nextCamY;
        state.camY = nextCamY;
        state.reticleY = clamp(state.reticleY + unabsorbedY, HUD_H + 12, CANVAS_H - FOOTER_H - 12);
      }
    }
  }

  function update(dt = 0, held = {}) {
    if (destroyed) return;
    const safeDt = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    state.time += safeDt;

    applyKeyboardPan(safeDt, held || {});

    // Update constellation star flash timers
    for (const c of state.constellations) {
      for (const s of c.stars) {
        if (s.flash > 0) s.flash = Math.max(0, s.flash - safeDt * 1.8);
      }
    }

    // Rare shooting stars
    state.nextMeteorIn -= safeDt;
    if (state.nextMeteorIn <= 0) {
      spawnShootingStar();
      state.nextMeteorIn = 6.5 + ((state.time * 13) % 4.5);
    }

    for (let i = state.shootingStars.length - 1; i >= 0; i--) {
      const m = state.shootingStars[i];
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 14) m.trail.shift();
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      m.life -= safeDt;
      if (m.caught || m.life <= 0) {
        state.shootingStars.splice(i, 1);
      }
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= safeDt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 18 * safeDt;
      pop.life -= safeDt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // Scan pulse
    if (state.pulse) {
      state.pulse.life -= safeDt;
      if (state.pulse.life <= 0) state.pulse = null;
    }

    // Banner
    if (state.banner) {
      state.banner.timer -= safeDt;
      if (state.banner.timer <= 0) state.banner = null;
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (action === 'action') {
      inspectAtReticle();
    }
  }

  function onPointerDown(x, y, button = 0) {
    if (destroyed || button !== 0) return;
    state.reticleX = clamp(x, 12, CANVAS_W - 12);
    state.reticleY = clamp(y, HUD_H + 8, CANVAS_H - FOOTER_H - 8);
    state.dragging = true;
    state.dragLastX = x;
    state.dragLastY = y;
    inspectAtReticle();
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    state.reticleX = clamp(x, 12, CANVAS_W - 12);
    state.reticleY = clamp(y, HUD_H + 8, CANVAS_H - FOOTER_H - 8);
    if (state.dragging) {
      const dx = x - state.dragLastX;
      const dy = y - state.dragLastY;
      state.camX = clamp(state.camX - dx, 0, SKY_W - CANVAS_W);
      state.camY = clamp(state.camY - dy, 0, SKY_H - CANVAS_H);
      state.dragLastX = x;
      state.dragLastY = y;
    }
  }

  function onPointerUp() {
    if (destroyed) return;
    state.dragging = false;
  }

  function drawBackground(ctx) {
    if (typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, '#040614');
      grad.addColorStop(0.55, '#0b102d');
      grad.addColorStop(1, '#171940');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#0b102d';
    }
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Nebula clouds (parallax)
    for (const neb of NEBULA_CLOUDS) {
      const sx = neb.x - state.camX * neb.depth;
      const sy = neb.y - state.camY * neb.depth;
      if (sx + neb.r < -40 || sx - neb.r > CANVAS_W + 40 || sy + neb.r < -40 || sy - neb.r > CANVAS_H + 40) {
        continue;
      }
      if (typeof ctx.createRadialGradient === 'function') {
        const rg = ctx.createRadialGradient(sx, sy, 6, sx, sy, neb.r);
        rg.addColorStop(0, neb.color);
        rg.addColorStop(1, 'rgba(4, 6, 20, 0)');
        ctx.fillStyle = rg;
      } else {
        ctx.fillStyle = neb.color;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, neb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax twinkling stars
    for (const s of state.stars) {
      const sx = ((s.x - state.camX * s.depth) % SKY_W + SKY_W) % SKY_W;
      const sy = ((s.y - state.camY * s.depth) % SKY_H + SKY_H) % SKY_H;
      if (sx > CANVAS_W + 4 || sy > CANVAS_H + 4) continue;
      const twinkle = 0.65 + 0.35 * Math.sin(state.time * s.speed + s.phase);
      ctx.globalAlpha = clamp(s.baseAlpha * twinkle, 0.12, 1);
      ctx.fillStyle = s.tint;
      ctx.fillRect(Math.round(sx), Math.round(sy), Math.ceil(s.size), Math.ceil(s.size));
    }
    ctx.globalAlpha = 1;
  }

  function drawConstellations(ctx, wx, wy) {
    for (const c of state.constellations) {
      const litCount = c.stars.filter((s) => s.lit).length;

      // Constellation edges
      for (const [iA, iB] of c.edges) {
        const a = c.stars[iA];
        const b = c.stars[iB];
        const ax = a.x - state.camX;
        const ay = a.y - state.camY;
        const bx = b.x - state.camX;
        const by = b.y - state.camY;

        if (a.lit && b.lit) {
          ctx.strokeStyle = c.color;
          ctx.lineWidth = c.discovered ? 2.2 : 1.6;
          ctx.globalAlpha = c.discovered ? 0.9 : 0.72;
          setDash(ctx, []);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        } else if (litCount > 0) {
          ctx.strokeStyle = c.color;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.28;
          setDash(ctx, [4, 4]);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
      setDash(ctx, []);
      ctx.globalAlpha = 1;

      // Constellation stars
      for (const s of c.stars) {
        const sx = s.x - state.camX;
        const sy = s.y - state.camY;
        if (sx < -24 || sx > CANVAS_W + 24 || sy < -24 || sy > CANVAS_H + 24) continue;

        const distToReticle = Math.hypot(s.x - wx, s.y - wy);
        const hovered = !s.lit && distToReticle <= LOCK_RADIUS;
        const pulse = 0.78 + 0.22 * Math.sin(state.time * 3.6 + s.x * 0.05);

        // Glow halo
        ctx.globalAlpha = s.lit ? 0.36 + s.flash * 0.45 : hovered ? 0.38 : 0.18 * pulse;
        ctx.fillStyle = s.lit || hovered ? c.color : '#818cf8';
        ctx.beginPath();
        ctx.arc(sx, sy, s.lit ? s.mag * 3.1 : hovered ? s.mag * 3.0 : s.mag * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Star core
        ctx.globalAlpha = 1;
        ctx.fillStyle = s.lit ? '#ffffff' : s.tint;
        ctx.beginPath();
        ctx.arc(sx, sy, s.lit ? s.mag + 0.8 : s.mag * 0.95, 0, Math.PI * 2);
        ctx.fill();

        // Cross-flare on lit or hovered stars
        if (s.lit || hovered) {
          ctx.strokeStyle = s.lit ? c.color : '#fde047';
          ctx.lineWidth = 1;
          const arm = s.lit ? 7 + s.flash * 4 : 6;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }

        if (hovered) {
          drawText(ctx, s.name.toUpperCase(), sx, sy - 16, {
            color: '#fde047',
            size: 9,
            align: 'center',
          });
        }
      }

      // Constellation label when discovered or partially started
      if (c.discovered || litCount > 0) {
        const lx = c.cx - state.camX;
        const ly = c.cy - state.camY - 68;
        if (lx > -80 && lx < CANVAS_W + 80 && ly > HUD_H && ly < CANVAS_H - FOOTER_H) {
          drawText(
            ctx,
            c.discovered ? `${c.name} ★` : `${c.name} (${litCount}/${c.stars.length})`,
            lx,
            ly,
            { color: c.discovered ? c.color : '#cbd5e1', size: 10, align: 'center' },
          );
        }
      }
    }
  }

  function drawShootingStars(ctx) {
    for (const m of state.shootingStars) {
      const mx = m.x - state.camX;
      const my = m.y - state.camY;
      for (let i = 0; i < m.trail.length; i++) {
        const t = m.trail[i];
        const ratio = (i + 1) / m.trail.length;
        ctx.globalAlpha = ratio * 0.7;
        ctx.fillStyle = i > m.trail.length - 4 ? '#fef08a' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(t.x - state.camX, t.y - state.camY, ratio * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEffects(ctx) {
    if (state.pulse) {
      const prog = 1 - state.pulse.life / state.pulse.maxLife;
      const px = state.pulse.x - state.camX;
      const py = state.pulse.y - state.camY;
      ctx.globalAlpha = (1 - prog) * 0.7;
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 8 + prog * 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (const p of state.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - state.camX - p.size / 2, p.y - state.camY - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    for (const pop of state.popups) {
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x - state.camX, pop.y - state.camY, {
        color: pop.color,
        size: 11,
        align: 'center',
      });
    }
    ctx.globalAlpha = 1;
  }

  function drawReticle(ctx, wx, wy) {
    const rx = state.reticleX;
    const ry = state.reticleY;
    const targetHit =
      findNearestUnlitStar(wx, wy, LOCK_RADIUS) ||
      state.shootingStars.some((m) => !m.caught && Math.hypot(m.x - wx, m.y - wy) <= SHOOTING_STAR_RADIUS);
    const ringColor = targetHit ? '#fde047' : '#a5b4fc';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = targetHit ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(rx, ry, LOCK_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    // Brass/indigo precision crosshairs
    ctx.beginPath();
    ctx.moveTo(rx - LOCK_RADIUS - 6, ry);
    ctx.lineTo(rx - 7, ry);
    ctx.moveTo(rx + 7, ry);
    ctx.lineTo(rx + LOCK_RADIUS + 6, ry);
    ctx.moveTo(rx, ry - LOCK_RADIUS - 6);
    ctx.lineTo(rx, ry - 7);
    ctx.moveTo(rx, ry + 7);
    ctx.lineTo(rx, ry + LOCK_RADIUS + 6);
    ctx.stroke();

    ctx.fillStyle = targetHit ? '#fde047' : '#818cf8';
    ctx.beginPath();
    ctx.arc(rx, ry, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud(ctx, wx, wy) {
    // Top HUD bar
    ctx.fillStyle = 'rgba(7, 10, 26, 0.88)';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.strokeStyle = '#312e81';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, HUD_H);
    ctx.lineTo(CANVAS_W, HUD_H);
    ctx.stroke();

    drawText(ctx, `SCORE ${state.score}`, 10, 10, { color: '#f8fafc', size: 12 });
    drawText(ctx, `COMBO x${state.combo}`, 136, 10, {
      color: state.combo > 1 ? '#fde047' : '#94a3b8',
      size: 12,
    });
    drawText(
      ctx,
      `CHARTS ${state.discoveredCount}/${state.constellations.length}`,
      248,
      10,
      { color: '#818cf8', size: 12 },
    );
    drawText(ctx, `BEST ${Math.max(safeBest(), state.score)}`, CANVAS_W - 10, 10, {
      color: '#38bdf8',
      size: 12,
      align: 'right',
    });

    // Bottom observatory coordinates + radar strip
    ctx.fillStyle = 'rgba(7, 10, 26, 0.86)';
    ctx.fillRect(0, CANVAS_H - FOOTER_H, CANVAS_W, FOOTER_H);
    ctx.strokeStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_H - FOOTER_H);
    ctx.lineTo(CANVAS_W, CANVAS_H - FOOTER_H);
    ctx.stroke();

    const ra = (wx / 38.3).toFixed(1);
    const dec = (90 - wy / 7.5).toFixed(1);
    drawText(ctx, `RA ${ra}h  DEC +${dec}°  |  NIGHT #${state.night}`, 10, CANVAS_H - 16, {
      color: '#94a3b8',
      size: 10,
      bold: false,
    });

    // Mini sky-chart radar on bottom right
    const radW = 68;
    const radH = 16;
    const radX = CANVAS_W - radW - 10;
    const radY = CANVAS_H - FOOTER_H + 3;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(radX, radY, radW, radH);
    ctx.strokeStyle = '#4338ca';
    ctx.strokeRect(radX, radY, radW, radH);

    for (const c of state.constellations) {
      const bx = radX + (c.cx / SKY_W) * radW;
      const by = radY + (c.cy / SKY_H) * radH;
      ctx.fillStyle = c.discovered ? c.color : '#64748b';
      ctx.fillRect(bx - 1, by - 1, 2.5, 2.5);
    }
    for (const m of state.shootingStars) {
      const mx = radX + clamp(m.x / SKY_W, 0, 1) * radW;
      const my = radY + clamp(m.y / SKY_H, 0, 1) * radH;
      ctx.fillStyle = '#fde047';
      ctx.fillRect(mx - 1, my - 1, 3, 3);
    }
    ctx.strokeStyle = '#a5b4fc';
    ctx.strokeRect(
      radX + (state.camX / SKY_W) * radW,
      radY + (state.camY / SKY_H) * radH,
      (CANVAS_W / SKY_W) * radW,
      (CANVAS_H / SKY_H) * radH,
    );

    // Discovery / status banner
    if (state.banner) {
      const bx = CANVAS_W / 2;
      const by = 48;
      ctx.fillStyle = 'rgba(10, 14, 36, 0.9)';
      ctx.fillRect(bx - 165, by - 8, 330, 42);
      ctx.strokeStyle = state.banner.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx - 165, by - 8, 330, 42);
      drawText(ctx, state.banner.title, bx, by, {
        color: state.banner.color,
        size: 13,
        align: 'center',
      });
      drawText(ctx, state.banner.subtitle, bx, by + 17, {
        color: '#e2e8f0',
        size: 10,
        align: 'center',
        bold: false,
      });
    }
  }

  function drawScanlines(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
    for (let y = 0; y < CANVAS_H; y += 3) {
      ctx.fillRect(0, y, CANVAS_W, 1);
    }
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    const { wx, wy } = getWorldTarget();
    drawBackground(ctx);
    drawConstellations(ctx, wx, wy);
    drawShootingStars(ctx);
    drawEffects(ctx);
    drawReticle(ctx, wx, wy);
    drawHud(ctx, wx, wy);
    drawScanlines(ctx);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.dragging = false;
    state.shootingStars.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
    state.constellations.length = 0;
    state.stars.length = 0;
    state.pulse = null;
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
