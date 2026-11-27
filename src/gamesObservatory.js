// Sky Observatory Minigames Suite for PalletWeb (480x360 Canvas)
// 3 Games: METEOR ORBIT SHIELD (meteorShield), SAKURA PETAL CATCH (sakuraCatch), ASTRO PINBALL (gravityMaze)

const CANVAS_W = 480;
const CANVAS_H = 360;

export const OBSERVATORY_GAMES_META = {
  meteorShield: {
    id: 'meteorShield',
    title: 'METEOR ORBIT SHIELD',
    subtitle: 'Celestial Orbit Defense',
    accentColor: '#818cf8',
    controlsHint: 'LEFT/RIGHT or MOUSE: Rotate Shield  |  SPACE/CLICK: Nova  |  R: Restart',
    description: 'Rotate your orbital shield to deflect rocky meteors (+25) while letting golden starlight shards hit the planet (+40 & Nova charge).',
  },
  sakuraCatch: {
    id: 'sakuraCatch',
    title: 'SAKURA PETAL CATCH',
    subtitle: 'Cloud Terrace Wind Catcher',
    accentColor: '#f472b6',
    controlsHint: 'LEFT/RIGHT or MOUSE: Move Basket  |  SPACE: Wind Dash  |  R: Restart',
    description: 'Glide your lacquered basket across the cloud terrace to catch wind-swept pink & golden sakura blossoms while dodging falling pine cones.',
  },
  gravityMaze: {
    id: 'gravityMaze',
    title: 'ASTRO PINBALL',
    subtitle: 'Zero-G Constellation Pinball',
    accentColor: '#a78bfa',
    controlsHint: 'SPACE/UP: Launch  |  LEFT/RIGHT or CLICK L/R: Flippers  |  R: Restart',
    description: 'Launch the glowing star orb and flip dual plasma paddles to hit constellation bumpers, starlight targets, and multiplier portals.',
  },
};

// ---------------------------------------------------------------------------
// Shared Math, API & Canvas Helpers
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function normalizeAngle(a) {
  let res = a;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

function angleDiff(a, b) {
  return normalizeAngle(a - b);
}

function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function wrapApi(api) {
  const src = api && typeof api === 'object' ? api : {};
  return {
    audio: src.audio || null,
    setScore(n) {
      if (typeof src.setScore === 'function') src.setScore(n);
    },
    getBest() {
      return typeof src.getBest === 'function' ? src.getBest() : 0;
    },
    setStatus(text) {
      if (typeof src.setStatus === 'function') src.setStatus(text);
    },
    sfx(method) {
      if (typeof src.sfx === 'function') src.sfx(method);
    },
  };
}

function drawText(ctx, text, x, y, {
  color = '#f8fafc',
  shadow = '#090d16',
  size = 14,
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
    ctx.fillText(text, x + 2, y + 2);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawHeart(ctx, x, y, color = '#ef4444', size = 2) {
  const rows = [
    '0110110',
    '1111111',
    '1111111',
    '0111110',
    '0011100',
    '0001000',
  ];
  ctx.fillStyle = color;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === '1') {
        ctx.fillRect(x + c * size, y + r * size, size, size);
      }
    }
  }
}

function drawScanlines(ctx, alpha = 0.06) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  for (let y = 0; y < CANVAS_H; y += 3) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }
  ctx.restore();
}

function drawOverlayBox(ctx, {
  title,
  subtitle = '',
  score = null,
  best = null,
  prompt = 'PRESS SPACE, CLICK, OR R TO RESTART',
  accent = '#818cf8',
}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 22, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bw = 340;
  const bh = score !== null ? 172 : 136;
  const bx = (CANVAS_W - bw) / 2;
  const by = (CANVAS_H - bh) / 2;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(bx, by, bw, bh);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);

  drawText(ctx, title, CANVAS_W / 2, by + 22, {
    color: accent,
    size: 23,
    align: 'center',
  });

  if (subtitle) {
    drawText(ctx, subtitle, CANVAS_W / 2, by + 56, {
      color: '#cbd5e1',
      size: 12,
      align: 'center',
      bold: false,
    });
  }

  if (score !== null) {
    drawText(ctx, `SCORE: ${score}    BEST: ${best ?? 0}`, CANVAS_W / 2, by + 90, {
      color: '#facc15',
      size: 15,
      align: 'center',
    });
  }

  const promptY = score !== null ? by + 130 : by + 94;
  drawText(ctx, prompt, CANVAS_W / 2, promptY, {
    color: '#e2e8f0',
    size: 11,
    align: 'center',
  });
  ctx.restore();
}

function spawnBurst(particles, x, y, color, count = 10, speedMin = 40, speedMax = 140, life = 0.5) {
  for (let i = 0; i < count; i++) {
    const a = randRange(0, Math.PI * 2);
    const sp = randRange(speedMin, speedMax);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: randRange(life * 0.65, life * 1.15),
      maxLife: life * 1.15,
      size: randRange(2, 4.2),
      color,
    });
  }
}

function addPopup(popups, x, y, text, color = '#facc15') {
  popups.push({
    x,
    y,
    text,
    color,
    life: 0.85,
    maxLife: 0.85,
  });
}

function updateParticlesAndPopups(particles, popups, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    pop.y -= 26 * dt;
    pop.life -= dt;
    if (pop.life <= 0) popups.splice(i, 1);
  }
}

function drawParticlesAndPopups(ctx, particles, popups) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.save();
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.restore();
  }
  for (let i = 0; i < popups.length; i++) {
    const pop = popups[i];
    ctx.save();
    ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
    drawText(ctx, pop.text, pop.x, pop.y, {
      color: pop.color,
      size: 12,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// 1. METEOR ORBIT SHIELD (meteorShield)
// ---------------------------------------------------------------------------

export function createMeteorShieldGame(api) {
  const safeApi = wrapApi(api);
  const CX = CANVAS_W / 2;
  const CY = 194;
  const PLANET_R = 26;
  const SHIELD_R = 56;
  const SHIELD_HALF_ARC = 0.64;
  const SPAWN_R = 295;
  const MAX_HEARTS = 3;

  const stars = Array.from({ length: 58 }, (_, i) => ({
    x: ((i * 89 + 37) % CANVAS_W),
    y: 34 + ((i * 137 + 19) % (CANVAS_H - 42)),
    r: (i % 4 === 0) ? 2 : 1.2,
    phase: i * 0.7,
  }));

  let state = null;
  let destroyed = false;

  function makeMeteorShape(seed) {
    const pts = [];
    const verts = 7;
    for (let i = 0; i < verts; i++) {
      const a = (i / verts) * Math.PI * 2;
      const rad = 0.76 + ((Math.sin(seed * 13.7 + i * 2.9) + 1) * 0.5) * 0.38;
      pts.push({ a, rad });
    }
    return pts;
  }

  function reset() {
    state = {
      score: 0,
      hearts: MAX_HEARTS,
      nova: 25,
      wave: 1,
      elapsed: 0,
      shieldAngle: -Math.PI / 2,
      shieldFlash: 0,
      planetHitFlash: 0,
      planetHealFlash: 0,
      shakeTimer: 0,
      spawnTimer: 0.7,
      objects: [],
      shockwaves: [],
      particles: [],
      popups: [],
      pointerActive: false,
      pointerAngle: -Math.PI / 2,
      gameOver: false,
    };
    safeApi.setScore(0);
    safeApi.setStatus('Deflect rocky meteors! Let golden shards hit the planet!');
  }

  function spawnObject() {
    const angle = randRange(0, Math.PI * 2);
    const isShard = Math.random() < clamp(0.28 + state.wave * 0.01, 0.28, 0.36);
    const speedBase = isShard ? randRange(74, 102) : randRange(78, 114) + state.wave * 6.5;
    const curve = isShard ? 0 : randRange(-0.18, 0.18) * Math.min(1, (state.wave - 1) * 0.25);

    state.objects.push({
      type: isShard ? 'shard' : 'meteor',
      angle,
      dist: SPAWN_R,
      speed: speedBase,
      angularDrift: curve,
      r: isShard ? 8 : randRange(10, 14),
      spin: randRange(0, Math.PI * 2),
      spinSpeed: randRange(-3.2, 3.2),
      shape: isShard ? null : makeMeteorShape(state.elapsed + angle * 10),
      passedShield: false,
    });
  }

  function triggerNova() {
    if (!state || state.gameOver || state.nova < 100) return false;
    state.nova = 0;
    state.shockwaves.push({ r: PLANET_R + 4, maxR: 310, alpha: 1, color: '#a5b4fc' });
    state.shakeTimer = 0.28;
    safeApi.sfx('playWin');

    let cleared = 0;
    for (let i = state.objects.length - 1; i >= 0; i--) {
      const obj = state.objects[i];
      const ox = CX + Math.cos(obj.angle) * obj.dist;
      const oy = CY + Math.sin(obj.angle) * obj.dist;
      if (obj.type === 'meteor') {
        state.score += 25;
        cleared++;
        spawnBurst(state.particles, ox, oy, '#818cf8', 12, 50, 160, 0.55);
        addPopup(state.popups, ox, oy, '+25', '#c7d2fe');
        state.objects.splice(i, 1);
      } else {
        // Pull starlight shards inward toward planet safely
        obj.speed = Math.max(obj.speed, 165);
      }
    }
    safeApi.setScore(state.score);
    safeApi.setStatus(`NOVA SHOCKWAVE! Vaporized ${cleared} meteors!`);
    return true;
  }

  function onAction(action) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'action') {
      triggerNova();
    }
  }

  function onRawKeyDown(e) {
    if (destroyed || !state || !e) return false;
    if (e.code === 'KeyR') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      reset();
      return true;
    }
    return false;
  }

  function updatePointerAngle(x, y) {
    if (!state) return;
    const dx = x - CX;
    const dy = y - CY;
    if (dx * dx + dy * dy > 16) {
      state.pointerAngle = Math.atan2(dy, dx);
      state.shieldAngle = state.pointerAngle;
    }
  }

  function onPointerDown(x, y) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      reset();
      return;
    }
    state.pointerActive = true;
    updatePointerAngle(x, y);
    if (state.nova >= 100) {
      triggerNova();
    }
  }

  function onPointerMove(x, y) {
    if (destroyed || !state || state.gameOver) return;
    updatePointerAngle(x, y);
  }

  function onPointerUp() {
    if (!state) return;
    state.pointerActive = false;
  }

  function update(dt, held = {}) {
    if (destroyed || !state) return;
    const step = clamp(dt, 0, 0.05);

    updateParticlesAndPopups(state.particles, state.popups, step);

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.r += 420 * step;
      sw.alpha = clamp(1 - sw.r / sw.maxR, 0, 1);
      if (sw.r >= sw.maxR) state.shockwaves.splice(i, 1);
    }

    if (state.shieldFlash > 0) state.shieldFlash = Math.max(0, state.shieldFlash - step * 3);
    if (state.planetHitFlash > 0) state.planetHitFlash = Math.max(0, state.planetHitFlash - step * 2.5);
    if (state.planetHealFlash > 0) state.planetHealFlash = Math.max(0, state.planetHealFlash - step * 2.5);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);

    if (state.gameOver) return;

    state.elapsed += step;
    state.wave = 1 + Math.floor(state.elapsed / 16);

    const rotSpeed = 4.1;
    if (held.left) state.shieldAngle = normalizeAngle(state.shieldAngle - rotSpeed * step);
    if (held.right) state.shieldAngle = normalizeAngle(state.shieldAngle + rotSpeed * step);

    state.spawnTimer -= step;
    if (state.spawnTimer <= 0) {
      spawnObject();
      const baseInterval = clamp(1.18 - state.wave * 0.09, 0.42, 1.18);
      state.spawnTimer = randRange(baseInterval * 0.78, baseInterval * 1.15);
    }

    for (let i = state.objects.length - 1; i >= 0; i--) {
      const obj = state.objects[i];
      const prevDist = obj.dist;
      obj.dist -= obj.speed * step;
      obj.angle = normalizeAngle(obj.angle + obj.angularDrift * step);
      obj.spin += obj.spinSpeed * step;

      const ox = CX + Math.cos(obj.angle) * obj.dist;
      const oy = CY + Math.sin(obj.angle) * obj.dist;

      // Shield arc check when crossing orbital shield ring
      if (!obj.passedShield && prevDist >= SHIELD_R - 4 && obj.dist <= SHIELD_R + obj.r + 3) {
        const diff = Math.abs(angleDiff(obj.angle, state.shieldAngle));
        if (diff <= SHIELD_HALF_ARC + 0.08) {
          if (obj.type === 'meteor') {
            state.score += 25;
            state.nova = clamp(state.nova + 4, 0, 100);
            state.shieldFlash = 1;
            state.shakeTimer = 0.08;
            safeApi.setScore(state.score);
            safeApi.sfx('playBlip');
            spawnBurst(state.particles, ox, oy, '#a5b4fc', 11, 55, 165, 0.45);
            spawnBurst(state.particles, ox, oy, '#fb923c', 5, 35, 110, 0.4);
            addPopup(state.popups, ox, oy - 8, '+25', '#a5b4fc');
            safeApi.setStatus(state.nova >= 100 ? 'NOVA CHARGED! Press SPACE or CLICK!' : 'Meteor deflected! +25');
          } else {
            // Shield accidentally blocked a starlight shard
            state.shieldFlash = 0.6;
            safeApi.sfx('playStep');
            spawnBurst(state.particles, ox, oy, '#fde047', 6, 30, 85, 0.35);
            addPopup(state.popups, ox, oy - 8, 'BLOCKED', '#94a3b8');
          }
          state.objects.splice(i, 1);
          continue;
        }
        if (obj.dist < SHIELD_R - 8) {
          obj.passedShield = true;
        }
      }

      // Planet impact check
      if (obj.dist <= PLANET_R + obj.r * 0.7) {
        if (obj.type === 'shard') {
          state.score += 40;
          state.nova = clamp(state.nova + 25, 0, 100);
          state.planetHealFlash = 1;
          safeApi.setScore(state.score);
          safeApi.sfx('playPickup');
          spawnBurst(state.particles, ox, oy, '#facc15', 14, 40, 130, 0.55);
          addPopup(state.popups, CX, CY - PLANET_R - 14, '+40 +NOVA', '#fde047');
          safeApi.setStatus(state.nova >= 100 ? 'NOVA CHARGED! Press SPACE or CLICK!' : 'Starlight shard absorbed! +40');
        } else {
          state.hearts -= 1;
          state.planetHitFlash = 1;
          state.shakeTimer = 0.25;
          safeApi.sfx('playHit');
          spawnBurst(state.particles, ox, oy, '#ef4444', 14, 50, 150, 0.55);
          addPopup(state.popups, CX, CY - PLANET_R - 14, '-1 HEART', '#f87171');
          if (state.hearts <= 0) {
            state.gameOver = true;
            safeApi.sfx('playGameOver');
            safeApi.setStatus(`Observatory Planet overwhelmed! Final Score: ${state.score}`);
          } else {
            safeApi.setStatus(`Meteor impact! ${state.hearts} heart${state.hearts === 1 ? '' : 's'} left!`);
          }
        }
        state.objects.splice(i, 1);
      }
    }
  }

  function draw(ctx) {
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(randRange(-3, 3), randRange(-3, 3));
    }

    // Cosmic sky gradient
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bg.addColorStop(0, '#070919');
    bg.addColorStop(0.55, '#0f1433');
    bg.addColorStop(1, '#19143d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle nebula glow around planet
    const neb = ctx.createRadialGradient(CX, CY, 16, CX, CY, 175);
    neb.addColorStop(0, 'rgba(129, 140, 248, 0.22)');
    neb.addColorStop(0.55, 'rgba(79, 70, 229, 0.08)');
    neb.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(state.elapsed * 1.8 + s.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${tw.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Faint orbit ring guide
    ctx.save();
    ctx.strokeStyle = 'rgba(129, 140, 248, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CX, CY, SHIELD_R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Shockwaves
    for (let i = 0; i < state.shockwaves.length; i++) {
      const sw = state.shockwaves[i];
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, CY, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Observatory Planet
    ctx.save();
    const pGlow = ctx.createRadialGradient(CX - 7, CY - 7, 4, CX, CY, PLANET_R + 10);
    pGlow.addColorStop(0, state.planetHitFlash > 0.2 ? '#fca5a5' : state.planetHealFlash > 0.2 ? '#fef08a' : '#a5b4fc');
    pGlow.addColorStop(0.65, state.planetHitFlash > 0.2 ? '#dc2626' : '#4f46e5');
    pGlow.addColorStop(1, 'rgba(49, 46, 129, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(CX, CY, PLANET_R + 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = state.planetHitFlash > 0.2 ? '#ef4444' : '#4338ca';
    ctx.beginPath();
    ctx.arc(CX, CY, PLANET_R, 0, Math.PI * 2);
    ctx.fill();

    // Planet bands & observatory dome crest
    ctx.fillStyle = state.planetHealFlash > 0.2 ? '#fde047' : '#818cf8';
    ctx.beginPath();
    ctx.arc(CX - 7, CY - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(199, 210, 254, 0.45)';
    ctx.beginPath();
    ctx.arc(CX + 9, CY + 7, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = state.nova >= 100 ? '#fde047' : '#c7d2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CX, CY, PLANET_R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Orbital Shield Arc
    ctx.save();
    const startA = state.shieldAngle - SHIELD_HALF_ARC;
    const endA = state.shieldAngle + SHIELD_HALF_ARC;
    ctx.strokeStyle = state.shieldFlash > 0.2 ? '#f8fafc' : '#38bdf8';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(CX, CY, SHIELD_R, startA, endA);
    ctx.stroke();

    ctx.strokeStyle = state.nova >= 100 ? '#fde047' : '#a5b4fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(CX, CY, SHIELD_R, startA + 0.04, endA - 0.04);
    ctx.stroke();

    // End emitter nodes
    for (const ea of [startA, endA]) {
      ctx.fillStyle = '#e0e7ff';
      ctx.beginPath();
      ctx.arc(CX + Math.cos(ea) * SHIELD_R, CY + Math.sin(ea) * SHIELD_R, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Incoming Meteors & Starlight Shards
    for (let i = 0; i < state.objects.length; i++) {
      const obj = state.objects[i];
      const ox = CX + Math.cos(obj.angle) * obj.dist;
      const oy = CY + Math.sin(obj.angle) * obj.dist;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(obj.spin);
      if (obj.type === 'meteor') {
        // Fiery tail pointing away from planet
        ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, obj.r + 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#78716c';
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let j = 0; j < obj.shape.length; j++) {
          const pt = obj.shape[j];
          const px = Math.cos(pt.a) * obj.r * pt.rad;
          const py = Math.sin(pt.a) * obj.r * pt.rad;
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Golden Starlight Shard (4-point star)
        ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
        ctx.beginPath();
        ctx.arc(0, 0, obj.r + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const rad = k % 2 === 0 ? obj.r + 2 : obj.r * 0.42;
          const sx = Math.cos(a) * rad;
          const sy = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    drawParticlesAndPopups(ctx, state.particles, state.popups);

    // Top HUD
    ctx.fillStyle = 'rgba(9, 13, 28, 0.86)';
    ctx.fillRect(0, 0, CANVAS_W, 30);
    ctx.fillStyle = '#312e81';
    ctx.fillRect(0, 29, CANVAS_W, 2);

    drawText(ctx, `SCORE ${state.score}`, 10, 8, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 122, 8, { color: '#94a3b8', size: 12 });
    drawText(ctx, `W${state.wave}`, 226, 8, { color: '#a5b4fc', size: 12 });

    // Nova meter
    const novaReady = state.nova >= 100;
    drawText(ctx, novaReady ? 'NOVA!' : 'NOVA', 268, 8, {
      color: novaReady ? '#fde047' : '#c7d2fe',
      size: 11,
    });
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(310, 10, 74, 10);
    ctx.fillStyle = novaReady ? '#facc15' : '#818cf8';
    ctx.fillRect(311, 11, Math.round(72 * (state.nova / 100)), 8);
    ctx.strokeStyle = novaReady ? '#fef08a' : '#4f46e5';
    ctx.lineWidth = 1;
    ctx.strokeRect(310.5, 10.5, 73, 9);

    // Hearts
    for (let h = 0; h < MAX_HEARTS; h++) {
      drawHeart(ctx, 404 + h * 22, 9, h < state.hearts ? '#f43f5e' : '#334155', 2);
    }

    if (novaReady && !state.gameOver) {
      drawText(ctx, 'SPACE OR CLICK FOR NOVA SHOCKWAVE!', CANVAS_W / 2, CANVAS_H - 22, {
        color: '#fde047',
        size: 11,
        align: 'center',
      });
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'ORBIT BREACHED',
        subtitle: 'Deflect rocks, catch golden starlight!',
        score: state.score,
        best: safeApi.getBest(),
        accent: '#818cf8',
      });
    }

    drawScanlines(ctx, 0.05);
    ctx.restore();
  }

  function destroy() {
    destroyed = true;
  }

  reset();
  return {
    handleOwnRestart: true,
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

// ---------------------------------------------------------------------------
// 2. SAKURA PETAL CATCH (sakuraCatch)
// ---------------------------------------------------------------------------

export function createSakuraCatchGame(api) {
  const safeApi = wrapApi(api);
  const TERRACE_Y = 324;
  const BASKET_Y = 304;
  const BASKET_W = 64;
  const BASKET_H = 18;
  const MAX_HEARTS = 3;

  const clouds = [
    { x: 48, y: 84, w: 86, speed: 0.25 },
    { x: 210, y: 64, w: 110, speed: 0.35 },
    { x: 356, y: 98, w: 92, speed: 0.28 },
  ];

  const ambientMotes = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 53) % CANVAS_W,
    y: 40 + ((i * 71) % 270),
    r: 1.5 + (i % 2),
  }));

  let state = null;
  let destroyed = false;

  function reset() {
    state = {
      score: 0,
      hearts: MAX_HEARTS,
      combo: 0,
      bestCombo: 0,
      level: 1,
      elapsed: 0,
      wind: 24,
      windTarget: 36,
      windTimer: 4.5,
      basketX: CANVAS_W / 2,
      basketVx: 0,
      pointerTargetX: null,
      dashCooldown: 0,
      dashTimer: 0,
      dashDir: 1,
      invulnTimer: 0,
      spawnTimer: 0.5,
      items: [],
      particles: [],
      popups: [],
      gameOver: false,
    };
    safeApi.setScore(0);
    safeApi.setStatus('Catch pink & golden sakura blossoms! Dodge pine cones!');
  }

  function spawnItem() {
    const roll = Math.random();
    const coneChance = clamp(0.22 + (state.level - 1) * 0.025, 0.22, 0.38);
    let type = 'pink';
    if (roll < coneChance) {
      type = 'pinecone';
    } else if (roll < coneChance + 0.14) {
      type = 'golden';
    }

    // Offset initial X slightly against wind so crosswind blows petals across screen
    const windShift = clamp(-state.wind * 0.45, -75, 75);
    const x = clamp(randRange(38, CANVAS_W - 38) + windShift, 24, CANVAS_W - 24);
    const speedBoost = (state.level - 1) * 8;

    state.items.push({
      type,
      x,
      y: 32,
      vy: type === 'pinecone'
        ? randRange(138, 188) + speedBoost * 1.15
        : type === 'golden'
          ? randRange(82, 114) + speedBoost * 0.7
          : randRange(66, 98) + speedBoost * 0.65,
      swayPhase: randRange(0, Math.PI * 2),
      swayFreq: randRange(2.4, 4.2),
      rot: randRange(0, Math.PI * 2),
      rotSpeed: type === 'pinecone' ? randRange(-3, 3) : randRange(-2.2, 2.2),
      r: type === 'pinecone' ? 11 : 10,
    });
  }

  function triggerDash(dirHint) {
    if (!state || state.gameOver || state.dashCooldown > 0) return;
    const dir = dirHint !== 0 ? dirHint : (state.basketVx >= 0 ? 1 : -1);
    state.dashDir = dir;
    state.dashTimer = 0.14;
    state.dashCooldown = 0.85;
    safeApi.sfx('playJump');
    spawnBurst(state.particles, state.basketX, BASKET_Y + 8, '#f9a8d4', 8, 40, 120, 0.35);
  }

  function onAction(action) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'action') {
      const dir = state.basketVx < -10 ? -1 : state.basketVx > 10 ? 1 : 0;
      triggerDash(dir);
    }
  }

  function onRawKeyDown(e) {
    if (destroyed || !state || !e) return false;
    if (e.code === 'KeyR') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      reset();
      return;
    }
    state.pointerTargetX = clamp(x, BASKET_W / 2 + 10, CANVAS_W - BASKET_W / 2 - 10);
  }

  function onPointerMove(x) {
    if (destroyed || !state || state.gameOver) return;
    state.pointerTargetX = clamp(x, BASKET_W / 2 + 10, CANVAS_W - BASKET_W / 2 - 10);
  }

  function onPointerUp() {
    // Keep last pointerTargetX or let keyboard take over seamlessly
  }

  function update(dt, held = {}) {
    if (destroyed || !state) return;
    const step = clamp(dt, 0, 0.05);

    updateParticlesAndPopups(state.particles, state.popups, step);

    // Update ambient wind-blown motes & clouds even on game over for scenic feel
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.x += (state.wind * 0.22 * c.speed + 6) * step;
      if (c.x - c.w > CANVAS_W + 20) c.x = -c.w - 10;
      if (c.x + c.w < -20) c.x = CANVAS_W + c.w + 10;
    }
    for (let i = 0; i < ambientMotes.length; i++) {
      const m = ambientMotes[i];
      m.x += state.wind * 0.85 * step;
      m.y += 22 * step;
      if (m.x > CANVAS_W + 6) m.x = -6;
      if (m.x < -6) m.x = CANVAS_W + 6;
      if (m.y > TERRACE_Y) {
        m.y = 34;
        m.x = randRange(0, CANVAS_W);
      }
    }

    if (state.gameOver) return;

    state.elapsed += step;
    state.level = 1 + Math.floor(state.elapsed / 15);
    if (state.dashCooldown > 0) state.dashCooldown = Math.max(0, state.dashCooldown - step);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);

    // Dynamic crosswind oscillation + periodic gusts
    state.windTimer -= step;
    if (state.windTimer <= 0) {
      const maxGust = clamp(72 + state.level * 12, 72, 130);
      state.windTarget = randRange(-maxGust, maxGust);
      state.windTimer = randRange(3.6, 6.2);
    }
    state.wind += (state.windTarget - state.wind) * clamp(step * 1.4, 0, 1);

    // Basket movement (keyboard overrides pointer smoothly)
    const minX = BASKET_W / 2 + 12;
    const maxX = CANVAS_W - BASKET_W / 2 - 12;
    const prevX = state.basketX;

    if (state.dashTimer > 0) {
      state.dashTimer = Math.max(0, state.dashTimer - step);
      state.basketX += state.dashDir * 560 * step;
      state.pointerTargetX = null;
    } else if (held.left || held.right) {
      const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      state.basketX += dir * 300 * step;
      state.pointerTargetX = null;
    } else if (state.pointerTargetX !== null) {
      const diff = state.pointerTargetX - state.basketX;
      state.basketX += diff * clamp(step * 16, 0, 1);
    }
    state.basketX = clamp(state.basketX, minX, maxX);
    state.basketVx = step > 0 ? (state.basketX - prevX) / step : 0;

    // Spawn falling sakura & pine cones
    state.spawnTimer -= step;
    if (state.spawnTimer <= 0) {
      spawnItem();
      const base = clamp(0.84 - state.level * 0.06, 0.34, 0.84);
      state.spawnTimer = randRange(base * 0.72, base * 1.15);
    }

    // Update falling items
    const basketTop = BASKET_Y - BASKET_H / 2;
    const basketBottom = BASKET_Y + BASKET_H / 2;
    const basketHalfW = BASKET_W / 2 + 4;

    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.swayPhase += it.swayFreq * step;
      it.rot += it.rotSpeed * step;

      const windFactor = it.type === 'pinecone' ? 0.16 : 0.88;
      const sway = it.type === 'pinecone' ? 0 : Math.sin(it.swayPhase) * 34;
      it.x = clamp(it.x + (state.wind * windFactor + sway) * step, 14, CANVAS_W - 14);
      it.y += it.vy * step;

      // Basket catch / hit check
      if (
        it.y + it.r >= basketTop &&
        it.y - it.r <= basketBottom &&
        Math.abs(it.x - state.basketX) <= basketHalfW + it.r * 0.45
      ) {
        if (it.type === 'pinecone') {
          if (state.invulnTimer <= 0) {
            state.hearts -= 1;
            state.combo = 0;
            state.invulnTimer = 0.85;
            safeApi.sfx('playHit');
            spawnBurst(state.particles, it.x, it.y, '#ef4444', 14, 50, 150, 0.55);
            addPopup(state.popups, it.x, basketTop - 10, 'OUCH! -1', '#f87171');
            if (state.hearts <= 0) {
              state.gameOver = true;
              safeApi.sfx('playGameOver');
              safeApi.setStatus(`Pine cone barrage! Final Score: ${state.score}`);
            } else {
              safeApi.setStatus(`Hit by a pine cone! ${state.hearts} heart${state.hearts === 1 ? '' : 's'} left!`);
            }
          }
        } else {
          state.combo += 1;
          if (state.combo > state.bestCombo) state.bestCombo = state.combo;
          const mult = 1 + Math.min(4, Math.floor(state.combo / 4));
          const pts = (it.type === 'golden' ? 60 : 20) * mult;
          state.score += pts;
          safeApi.setScore(state.score);
          safeApi.sfx(it.type === 'golden' ? 'playWin' : 'playPickup');
          spawnBurst(
            state.particles,
            it.x,
            basketTop,
            it.type === 'golden' ? '#fde047' : '#f472b6',
            it.type === 'golden' ? 14 : 10,
            45,
            135,
            0.5
          );
          addPopup(
            state.popups,
            it.x,
            basketTop - 10,
            `+${pts}${mult > 1 ? ` x${mult}` : ''}`,
            it.type === 'golden' ? '#fde047' : '#f9a8d4'
          );
          safeApi.setStatus(
            it.type === 'golden'
              ? `Golden Sakura! +${pts} (${state.combo} streak)`
              : `Caught blossom! +${pts} (${state.combo} streak)`
          );
        }
        state.items.splice(i, 1);
        continue;
      }

      if (it.y > TERRACE_Y + 12) {
        if (it.type === 'pink' || it.type === 'golden') {
          state.combo = 0;
        }
        state.items.splice(i, 1);
      }
    }
  }

  function drawSakuraPetal(ctx, x, y, r, rot, isGolden) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    if (isGolden) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
      ctx.fill();
    }

    const petalColor = isGolden ? '#fde047' : '#f9a8d4';
    const coreColor = isGolden ? '#fef9c3' : '#be185d';
    for (let p = 0; p < 5; p++) {
      ctx.save();
      ctx.rotate((p * Math.PI * 2) / 5);
      ctx.fillStyle = petalColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.55, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPineCone(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.85, -r * 0.2);
    ctx.lineTo(r * 0.68, r);
    ctx.lineTo(-r * 0.68, r);
    ctx.lineTo(-r * 0.85, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(-5, -3, 10, 3);
    ctx.fillRect(-4, 3, 8, 3);
    ctx.restore();
  }

  function draw(ctx) {
    // Twilight Sakura Sky
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.55, '#4c1d95');
    sky.addColorStop(0.88, '#9d174d');
    sky.addColorStop(1, '#451a3e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Distant Observatory silhouette
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.arc(408, TERRACE_Y - 12, 32, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(376, TERRACE_Y - 12, 64, 14);

    // Drifting terrace clouds
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      ctx.fillStyle = 'rgba(253, 242, 248, 0.14)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 18, 0, Math.PI * 2);
      ctx.arc(c.x + 22, c.y - 6, 22, 0, Math.PI * 2);
      ctx.arc(c.x + 46, c.y, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind-blown ambient motes
    ctx.fillStyle = 'rgba(251, 207, 232, 0.45)';
    for (let i = 0; i < ambientMotes.length; i++) {
      const m = ambientMotes[i];
      ctx.fillRect(m.x, m.y, m.r * 1.6, m.r);
    }

    // Cloud Terrace deck
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(0, TERRACE_Y, CANVAS_W, CANVAS_H - TERRACE_Y);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(0, TERRACE_Y, CANVAS_W, 3);
    ctx.fillStyle = '#581c87';
    for (let px = 16; px < CANVAS_W; px += 48) {
      ctx.fillRect(px, TERRACE_Y + 6, 6, 26);
    }

    // Falling items
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      if (it.type === 'pinecone') {
        drawPineCone(ctx, it.x, it.y, it.r, it.rot);
      } else {
        drawSakuraPetal(ctx, it.x, it.y, it.r, it.rot, it.type === 'golden');
      }
    }

    // Lacquered Basket
    const blinkHide = state.invulnTimer > 0 && Math.floor(state.invulnTimer * 16) % 2 === 0;
    if (!blinkHide) {
      const bx = state.basketX - BASKET_W / 2;
      const by = BASKET_Y - BASKET_H / 2;

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(bx + 6, TERRACE_Y - 3, BASKET_W - 12, 4);

      // Lacquer body
      ctx.fillStyle = '#881337';
      ctx.fillRect(bx + 4, by + 4, BASKET_W - 8, BASKET_H - 4);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 4, by + 4, BASKET_W - 8, BASKET_H - 4);

      // Gold rim
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx, by, BASKET_W, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx + 6, by + 1, BASKET_W - 12, 2);
    }

    drawParticlesAndPopups(ctx, state.particles, state.popups);

    // Top HUD
    ctx.fillStyle = 'rgba(19, 11, 38, 0.88)';
    ctx.fillRect(0, 0, CANVAS_W, 30);
    ctx.fillStyle = '#db2777';
    ctx.fillRect(0, 29, CANVAS_W, 2);

    const mult = 1 + Math.min(4, Math.floor(state.combo / 4));
    drawText(ctx, `SCORE ${state.score}`, 10, 8, { color: '#fdf2f8', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 122, 8, { color: '#fbcfe8', size: 12 });
    drawText(ctx, `x${mult}`, 226, 8, { color: mult > 1 ? '#fde047' : '#f9a8d4', size: 13 });

    // Wind indicator
    const windStrength = Math.round(Math.abs(state.wind));
    const windArrow = state.wind > 10 ? '>>>' : state.wind < -10 ? '<<<' : '---';
    drawText(ctx, `WIND ${state.wind < 0 ? windArrow : ''} ${windStrength} ${state.wind > 0 ? windArrow : ''}`, 262, 9, {
      color: windStrength > 75 ? '#fde047' : '#e9d5ff',
      size: 11,
    });

    // Hearts
    for (let h = 0; h < MAX_HEARTS; h++) {
      drawHeart(ctx, 404 + h * 22, 9, h < state.hearts ? '#f472b6' : '#3b0764', 2);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GALE ENDED',
        subtitle: `Best Streak: ${state.bestCombo} blossoms`,
        score: state.score,
        best: safeApi.getBest(),
        accent: '#f472b6',
      });
    }

    drawScanlines(ctx, 0.05);
  }

  function destroy() {
    destroyed = true;
  }

  reset();
  return {
    handleOwnRestart: true,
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

// ---------------------------------------------------------------------------
// 3. ASTRO PINBALL (gravityMaze)
// ---------------------------------------------------------------------------

export function createGravityMazeGame(api) {
  const safeApi = wrapApi(api);

  // Table geometry inside 480x360
  const TABLE_L = 74;
  const TABLE_R = 406;
  const LANE_WALL_X = 374;
  const TABLE_TOP = 34;
  const BALL_R = 7;
  const GRAVITY = 370;
  const MAX_SPEED = 620;
  const MAX_BALLS = 3;

  const LEFT_PIVOT = { x: 158, y: 316, len: 56, restAngle: 0.44, activeAngle: -0.52 };
  const RIGHT_PIVOT = { x: 290, y: 316, len: 56, restAngle: Math.PI - 0.44, activeAngle: Math.PI + 0.52 };

  const BUMPERS = [
    { x: 180, y: 138, r: 18, color: '#a78bfa', pts: 50 },
    { x: 270, y: 138, r: 18, color: '#38bdf8', pts: 50 },
    { x: 225, y: 190, r: 20, color: '#f472b6', pts: 75 },
  ];

  const PORTALS = [
    { x: 112, y: 98, r: 14, color: '#22d3ee', targetIdx: 1 },
    { x: 336, y: 98, r: 14, color: '#c084fc', targetIdx: 0 },
  ];

  const WALL_SEGMENTS = [
    // Outer frame
    { x1: TABLE_L, y1: 96, x2: TABLE_L, y2: 266 },
    { x1: TABLE_R, y1: 96, x2: TABLE_R, y2: 344 },
    // Top angled arch
    { x1: TABLE_L, y1: 96, x2: 122, y2: TABLE_TOP },
    { x1: 122, y1: TABLE_TOP, x2: 358, y2: TABLE_TOP },
    { x1: 358, y1: TABLE_TOP, x2: TABLE_R, y2: 96 },
    // Plunger lane divider
    { x1: LANE_WALL_X, y1: 114, x2: LANE_WALL_X, y2: 344 },
    // Lower funnel walls to flippers
    { x1: TABLE_L, y1: 266, x2: LEFT_PIVOT.x, y2: LEFT_PIVOT.y },
    { x1: LANE_WALL_X, y1: 266, x2: RIGHT_PIVOT.x, y2: RIGHT_PIVOT.y },
    // Slingshot kickers above funnel
    { x1: 96, y1: 232, x2: 138, y2: 274, kick: 280 },
    { x1: 352, y1: 232, x2: 310, y2: 274, kick: 280 },
  ];

  const bgStars = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 97 + 23) % CANVAS_W,
    y: 34 + ((i * 131 + 11) % (CANVAS_H - 40)),
    r: i % 3 === 0 ? 1.8 : 1.1,
  }));

  let state = null;
  let destroyed = false;

  function makeTargets() {
    return [
      { x: 84, y: 152, w: 8, h: 20, lit: false },
      { x: 84, y: 178, w: 8, h: 20, lit: false },
      { x: 84, y: 204, w: 8, h: 20, lit: false },
      { x: 358, y: 152, w: 8, h: 20, lit: false },
      { x: 358, y: 178, w: 8, h: 20, lit: false },
      { x: 358, y: 204, w: 8, h: 20, lit: false },
    ];
  }

  function spawnBallInLane() {
    state.ball = {
      x: 390,
      y: 318,
      vx: 0,
      vy: 0,
      inLane: true,
      trail: [],
    };
    state.plungerCharge = 0;
    state.plungerCharging = false;
    state.portalCooldown = 0;
    state.stuckTimer = 0;
  }

  function reset() {
    state = {
      score: 0,
      balls: MAX_BALLS,
      multiplier: 1,
      elapsed: 0,
      leftAngle: LEFT_PIVOT.restAngle,
      rightAngle: RIGHT_PIVOT.restAngle,
      leftFlipSpeed: 0,
      rightFlipSpeed: 0,
      pointerLeft: false,
      pointerRight: false,
      pointerLaunch: false,
      plungerCharge: 0,
      plungerCharging: false,
      portalCooldown: 0,
      stuckTimer: 0,
      bumperGlow: [0, 0, 0],
      targets: makeTargets(),
      particles: [],
      popups: [],
      ball: null,
      gameOver: false,
    };
    spawnBallInLane();
    safeApi.setScore(0);
    safeApi.setStatus('Hold & release SPACE/UP (or click) to launch the star orb!');
  }

  function launchBall(power) {
    if (!state || !state.ball || !state.ball.inLane) return;
    const p = clamp(power, 0.58, 1);
    state.ball.inLane = false;
    state.ball.vy = -(470 + p * 145);
    state.ball.vx = -22;
    state.plungerCharge = 0;
    state.plungerCharging = false;
    safeApi.sfx('playJump');
    spawnBurst(state.particles, state.ball.x, state.ball.y + 8, '#a78bfa', 10, 40, 120, 0.4);
    safeApi.setStatus('Orb launched! Flip paddles to hit constellation bumpers!');
  }

  function onAction(action) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if ((action === 'action' || action === 'up') && state.ball && state.ball.inLane) {
      state.plungerCharging = true;
      state.plungerCharge = Math.max(state.plungerCharge, 0.68);
    }
  }

  function onRawKeyDown(e) {
    if (destroyed || !state || !e) return false;
    if (e.code === 'KeyR') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (destroyed || !state) return;
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.ball && state.ball.inLane) {
      state.pointerLaunch = true;
      state.plungerCharging = true;
      state.plungerCharge = Math.max(state.plungerCharge, 0.72);
      return;
    }
    if (x < CANVAS_W / 2) {
      state.pointerLeft = true;
    } else {
      state.pointerRight = true;
    }
    void y;
  }

  function onPointerMove(x) {
    if (destroyed || !state || state.gameOver) return;
    if (state.pointerLeft || state.pointerRight) {
      state.pointerLeft = x < CANVAS_W / 2;
      state.pointerRight = x >= CANVAS_W / 2;
    }
  }

  function onPointerUp() {
    if (!state) return;
    state.pointerLeft = false;
    state.pointerRight = false;
    if (state.pointerLaunch) {
      state.pointerLaunch = false;
      if (state.ball && state.ball.inLane && state.plungerCharging) {
        launchBall(state.plungerCharge);
      }
    }
  }

  function collideSegment(ball, x1, y1, x2, y2, restitution = 0.78, extraKick = 0) {
    const abx = x2 - x1;
    const aby = y2 - y1;
    const abLenSq = abx * abx + aby * aby;
    if (abLenSq <= 0.0001) return false;
    const t = clamp(((ball.x - x1) * abx + (ball.y - y1) * aby) / abLenSq, 0, 1);
    const cx = x1 + t * abx;
    const cy = y1 + t * aby;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dSq = dx * dx + dy * dy;
    const minDist = BALL_R + 2;
    if (dSq >= minDist * minDist || dSq < 1e-8) return false;

    const d = Math.sqrt(dSq);
    const nx = dx / d;
    const ny = dy / d;
    ball.x = cx + nx * minDist;
    ball.y = cy + ny * minDist;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= (1 + restitution) * vn * nx;
      ball.vy -= (1 + restitution) * vn * ny;
      if (extraKick > 0) {
        ball.vx += nx * extraKick;
        ball.vy += ny * extraKick;
      }
    }
    return true;
  }

  function collideFlipper(ball, pivot, angle, flipSpeed, isLeft) {
    const x1 = pivot.x;
    const y1 = pivot.y;
    const x2 = pivot.x + Math.cos(angle) * pivot.len;
    const y2 = pivot.y + Math.sin(angle) * pivot.len;
    const abx = x2 - x1;
    const aby = y2 - y1;
    const abLenSq = abx * abx + aby * aby;
    const t = clamp(((ball.x - x1) * abx + (ball.y - y1) * aby) / abLenSq, 0, 1);
    const cx = x1 + t * abx;
    const cy = y1 + t * aby;
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dSq = dx * dx + dy * dy;
    const minDist = BALL_R + 4;
    if (dSq >= minDist * minDist || dSq < 1e-8) return;

    const d = Math.sqrt(dSq);
    const nx = dx / d;
    const ny = dy / d;
    ball.x = cx + nx * minDist;
    ball.y = cy + ny * minDist;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= 1.65 * vn * nx;
      ball.vy -= 1.65 * vn * ny;
    }

    const activeSwing = isLeft ? flipSpeed < -1 : flipSpeed > 1;
    if (activeSwing) {
      const kick = 250 + t * 220;
      ball.vx += nx * kick * 0.65 + (isLeft ? 45 : -45);
      ball.vy = Math.min(ball.vy - kick * 0.9, -290);
      safeApi.sfx('playStep');
    }
  }

  function awardPoints(base, x, y, color = '#c4b5fd') {
    const pts = base * state.multiplier;
    state.score += pts;
    safeApi.setScore(state.score);
    addPopup(state.popups, x, y, `+${pts}`, color);
    return pts;
  }

  function stepPhysics(subDt) {
    const ball = state.ball;
    if (!ball || ball.inLane) return;

    ball.vy += GRAVITY * subDt;
    ball.vx *= 1 - 0.05 * subDt;

    const sp = Math.hypot(ball.vx, ball.vy);
    if (sp > MAX_SPEED) {
      const s = MAX_SPEED / sp;
      ball.vx *= s;
      ball.vy *= s;
    }

    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    // Prevent re-entering plunger lane once in main playfield
    if (ball.x < LANE_WALL_X - BALL_R && ball.y > 110 && ball.x + BALL_R > LANE_WALL_X) {
      ball.x = LANE_WALL_X - BALL_R - 0.5;
      ball.vx = -Math.abs(ball.vx) * 0.75;
    }
    // Top-right curved launch gate directs orb left into playfield
    if (ball.x > LANE_WALL_X - 4 && ball.y < 104 && ball.vy < 0) {
      ball.vx -= 340 * subDt;
    }

    // Walls & Slingshots
    for (let i = 0; i < WALL_SEGMENTS.length; i++) {
      const w = WALL_SEGMENTS[i];
      const hit = collideSegment(ball, w.x1, w.y1, w.x2, w.y2, w.kick ? 0.95 : 0.78, w.kick || 0);
      if (hit && w.kick) {
        awardPoints(35, (w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2, '#38bdf8');
        safeApi.sfx('playBlip');
        spawnBurst(state.particles, ball.x, ball.y, '#38bdf8', 6, 40, 110, 0.35);
      }
    }

    // Flippers
    collideFlipper(ball, LEFT_PIVOT, state.leftAngle, state.leftFlipSpeed, true);
    collideFlipper(ball, RIGHT_PIVOT, state.rightAngle, state.rightFlipSpeed, false);

    // Constellation Bumpers
    for (let i = 0; i < BUMPERS.length; i++) {
      const b = BUMPERS[i];
      const dx = ball.x - b.x;
      const dy = ball.y - b.y;
      const minD = b.r + BALL_R;
      const dSq = dx * dx + dy * dy;
      if (dSq < minD * minD && dSq > 1e-8) {
        const d = Math.sqrt(dSq);
        const nx = dx / d;
        const ny = dy / d;
        ball.x = b.x + nx * (minD + 1);
        ball.y = b.y + ny * (minD + 1);
        const outSpeed = Math.max(270, Math.hypot(ball.vx, ball.vy) * 1.05);
        ball.vx = nx * outSpeed;
        ball.vy = ny * outSpeed;
        state.bumperGlow[i] = 1;
        awardPoints(b.pts, b.x, b.y - b.r - 6, b.color);
        safeApi.sfx('playBlip');
        spawnBurst(state.particles, b.x + nx * b.r, b.y + ny * b.r, b.color, 9, 55, 145, 0.42);
        safeApi.setStatus(`Constellation Bumper! Multiplier ${state.multiplier}x`);
      }
    }

    // Starlight Drop Targets
    let litCount = 0;
    for (let i = 0; i < state.targets.length; i++) {
      const t = state.targets[i];
      if (t.lit) litCount++;
      if (
        ball.x + BALL_R > t.x &&
        ball.x - BALL_R < t.x + t.w &&
        ball.y + BALL_R > t.y &&
        ball.y - BALL_R < t.y + t.h
      ) {
        ball.vx = (ball.x < 224 ? 1 : -1) * Math.max(120, Math.abs(ball.vx));
        if (!t.lit) {
          t.lit = true;
          litCount++;
          awardPoints(75, t.x + (t.x < 224 ? 22 : -22), t.y, '#fde047');
          safeApi.sfx('playPickup');
          spawnBurst(state.particles, t.x + t.w / 2, t.y + t.h / 2, '#fde047', 8, 35, 110, 0.4);
          if (litCount === state.targets.length) {
            state.multiplier = Math.min(5, state.multiplier + 1);
            for (let k = 0; k < state.targets.length; k++) state.targets[k].lit = false;
            awardPoints(250, 225, 110, '#fde047');
            safeApi.sfx('playWin');
            safeApi.setStatus(`ALL STAR TARGETS LIT! Multiplier ${state.multiplier}x!`);
          }
        }
      }
    }

    // Multiplier Portals
    if (state.portalCooldown <= 0) {
      for (let i = 0; i < PORTALS.length; i++) {
        const p = PORTALS[i];
        if (distSq(ball.x, ball.y, p.x, p.y) < (p.r + BALL_R * 0.4) ** 2) {
          const dest = PORTALS[p.targetIdx];
          state.portalCooldown = 1.1;
          state.multiplier = Math.min(5, state.multiplier + 1);
          awardPoints(100, dest.x, dest.y - 16, dest.color);
          safeApi.sfx('playJump');
          spawnBurst(state.particles, p.x, p.y, p.color, 10, 40, 120, 0.4);
          ball.x = dest.x;
          ball.y = dest.y + 8;
          ball.vx = dest.x < 224 ? 150 : -150;
          ball.vy = 135;
          spawnBurst(state.particles, dest.x, dest.y, dest.color, 12, 50, 140, 0.45);
          safeApi.setStatus(`Wormhole Warp! Multiplier boosted to ${state.multiplier}x!`);
          break;
        }
      }
    }
  }

  function update(dt, held = {}) {
    if (destroyed || !state) return;
    const step = clamp(dt, 0, 0.05);

    updateParticlesAndPopups(state.particles, state.popups, step);
    for (let i = 0; i < state.bumperGlow.length; i++) {
      if (state.bumperGlow[i] > 0) state.bumperGlow[i] = Math.max(0, state.bumperGlow[i] - step * 3.5);
    }

    if (state.gameOver) return;

    state.elapsed += step;
    if (state.portalCooldown > 0) state.portalCooldown = Math.max(0, state.portalCooldown - step);

    // Plunger charge & release
    if (state.ball && state.ball.inLane) {
      const holdingLaunch = Boolean(held.action || held.up || state.pointerLaunch);
      if (holdingLaunch) {
        state.plungerCharging = true;
        state.plungerCharge = clamp(state.plungerCharge + step * 1.4, 0.45, 1);
      } else if (state.plungerCharging) {
        launchBall(state.plungerCharge);
      }
    }

    // Flipper actuation
    const leftActive = Boolean(held.left || state.pointerLeft);
    const rightActive = Boolean(held.right || state.pointerRight);
    const targetL = leftActive ? LEFT_PIVOT.activeAngle : LEFT_PIVOT.restAngle;
    const targetR = rightActive ? RIGHT_PIVOT.activeAngle : RIGHT_PIVOT.restAngle;
    const prevL = state.leftAngle;
    const prevR = state.rightAngle;
    const flipStep = 22 * step;
    state.leftAngle += clamp(targetL - state.leftAngle, -flipStep, flipStep);
    state.rightAngle += clamp(targetR - state.rightAngle, -flipStep, flipStep);
    state.leftFlipSpeed = step > 0 ? (state.leftAngle - prevL) / step : 0;
    state.rightFlipSpeed = step > 0 ? (state.rightAngle - prevR) / step : 0;

    // Sub-stepped physics
    const subSteps = 4;
    const subDt = step / subSteps;
    for (let s = 0; s < subSteps; s++) {
      stepPhysics(subDt);
    }

    // Orb trail & anti-stuck safeguard
    const ball = state.ball;
    if (ball && !ball.inLane) {
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 8) ball.trail.shift();

      if (Math.hypot(ball.vx, ball.vy) < 18) {
        state.stuckTimer += step;
        if (state.stuckTimer > 1.2) {
          ball.vx += (ball.x < 224 ? 95 : -95);
          ball.vy -= 110;
          state.stuckTimer = 0;
        }
      } else {
        state.stuckTimer = 0;
      }

      // Drain check
      if (ball.y > CANVAS_H + BALL_R) {
        state.balls -= 1;
        state.multiplier = 1;
        safeApi.sfx('playHit');
        if (state.balls <= 0) {
          state.gameOver = true;
          safeApi.sfx('playGameOver');
          safeApi.setStatus(`All Star Balls drained! Final Score: ${state.score}`);
        } else {
          spawnBallInLane();
          safeApi.setStatus(`Orb drained! ${state.balls} Star Ball${state.balls === 1 ? '' : 's'} left!`);
        }
      }
    }
  }

  function drawFlipper(ctx, pivot, angle) {
    const x2 = pivot.x + Math.cos(angle) * pivot.len;
    const y2 = pivot.y + Math.sin(angle) * pivot.len;
    ctx.save();
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#6d28d9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    // Deep cosmic backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bg.addColorStop(0, '#09071c');
    bg.addColorStop(1, '#171138');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Side observatory telemetry panels outside pinball frame
    ctx.fillStyle = 'rgba(15, 13, 42, 0.88)';
    ctx.fillRect(0, 30, TABLE_L, CANVAS_H - 30);
    ctx.fillRect(TABLE_R, 30, CANVAS_W - TABLE_R, CANVAS_H - 30);

    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }

    // Constellation lines connecting bumpers
    ctx.save();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(BUMPERS[0].x, BUMPERS[0].y);
    ctx.lineTo(BUMPERS[1].x, BUMPERS[1].y);
    ctx.lineTo(BUMPERS[2].x, BUMPERS[2].y);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Portals
    for (let i = 0; i < PORTALS.length; i++) {
      const p = PORTALS[i];
      ctx.save();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, state.elapsed * 3, state.elapsed * 3 + Math.PI * 1.6);
      ctx.stroke();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Starlight Drop Targets
    for (let i = 0; i < state.targets.length; i++) {
      const t = state.targets[i];
      ctx.fillStyle = t.lit ? '#fde047' : '#312e81';
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.strokeStyle = t.lit ? '#fef9c3' : '#818cf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(t.x, t.y, t.w, t.h);
    }

    // Constellation Bumpers
    for (let i = 0; i < BUMPERS.length; i++) {
      const b = BUMPERS[i];
      const glow = state.bumperGlow[i];
      ctx.save();
      if (glow > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(glow * 0.38).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 7 * glow, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = glow > 0.2 ? '#f8fafc' : '#1e1b4b';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Table walls
    ctx.save();
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < WALL_SEGMENTS.length; i++) {
      const w = WALL_SEGMENTS[i];
      ctx.strokeStyle = w.kick ? '#38bdf8' : '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();
    }
    ctx.restore();

    // Plunger spring
    const springDrop = Math.round(state.plungerCharge * 18);
    ctx.fillStyle = '#475569';
    ctx.fillRect(386, 326 + springDrop, 8, 28 - springDrop);
    ctx.fillStyle = state.plungerCharging ? '#fde047' : '#a78bfa';
    ctx.fillRect(380, 324 + springDrop, 20, 5);

    // Dual plasma flippers
    drawFlipper(ctx, LEFT_PIVOT, state.leftAngle);
    drawFlipper(ctx, RIGHT_PIVOT, state.rightAngle);

    // Star Orb & Trail
    const ball = state.ball;
    if (ball) {
      for (let i = 0; i < ball.trail.length; i++) {
        const tr = ball.trail[i];
        ctx.fillStyle = `rgba(167, 139, 250, ${((i + 1) / ball.trail.length) * 0.32})`;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, BALL_R * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_R - 1, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawParticlesAndPopups(ctx, state.particles, state.popups);

    // Side panel labels
    drawText(ctx, 'ASTRO', 37, 86, { color: '#a78bfa', size: 12, align: 'center' });
    drawText(ctx, 'PINBALL', 37, 104, { color: '#c4b5fd', size: 11, align: 'center' });
    drawText(ctx, `MULT`, 37, 160, { color: '#94a3b8', size: 10, align: 'center' });
    drawText(ctx, `${state.multiplier}x`, 37, 176, { color: '#fde047', size: 18, align: 'center' });

    drawText(ctx, 'ORBS', 443, 86, { color: '#a78bfa', size: 11, align: 'center' });
    for (let b = 0; b < MAX_BALLS; b++) {
      ctx.fillStyle = b < state.balls ? '#fde047' : '#312e81';
      ctx.beginPath();
      ctx.arc(443, 114 + b * 22, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ball && ball.inLane && !state.gameOver) {
      drawText(ctx, 'HOLD SPACE / CLICK TO LAUNCH!', 224, 248, {
        color: '#fde047',
        size: 11,
        align: 'center',
      });
    }

    // Top HUD
    ctx.fillStyle = 'rgba(11, 8, 30, 0.92)';
    ctx.fillRect(0, 0, CANVAS_W, 28);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(0, 27, CANVAS_W, 2);

    drawText(ctx, `SCORE ${state.score}`, 10, 7, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 148, 7, { color: '#cbd5e1', size: 12 });
    drawText(ctx, `MULT ${state.multiplier}x`, 284, 7, { color: '#fde047', size: 12 });
    drawText(ctx, `BALLS ${state.balls}`, 392, 7, { color: '#c4b5fd', size: 12 });

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: 'All Star Orbs returned to the nebula',
        score: state.score,
        best: safeApi.getBest(),
        accent: '#a78bfa',
      });
    }

    drawScanlines(ctx, 0.05);
  }

  function destroy() {
    destroyed = true;
  }

  reset();
  return {
    handleOwnRestart: true,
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

export const OBSERVATORY_GAME_FACTORIES = {
  meteorShield: createMeteorShieldGame,
  sakuraCatch: createSakuraCatchGame,
  gravityMaze: createGravityMazeGame,
};
