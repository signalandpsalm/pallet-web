// Cyberpunk District Minigames for PalletWeb (480x360 Canvas)
// Games: NEON CYBER RUNNER (cyberRunner), NETRUNNER BREACH (netBreach),
//        HOVERCAR DRIFT (hoverDrift), ROOFTOP DRONE ZAP (droneZap)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 34;
const FOOTER_H = 22;

export const CYBER_GAMES_META = {
  cyberRunner: {
    id: 'cyberRunner',
    title: 'NEON CYBER RUNNER',
    subtitle: 'Rooftop Neon Dash',
    accentColor: '#ec4899',
    controlsHint: 'SPACE / UP / CLICK: Jump & Double-Jump  |  DOWN: Slide  |  R: Restart',
    description: 'Sprint across rain-slicked neon rooftops, double-jump over laser gates and gaps, slide under seeker drones, and grab data shards!',
  },
  netBreach: {
    id: 'netBreach',
    title: 'NETRUNNER BREACH',
    subtitle: 'Hex Matrix Sequence Hack',
    accentColor: '#22d3ee',
    controlsHint: 'WASD / ARROWS + SPACE or CLICK Matrix Node  |  R: Restart',
    description: 'Match the target hex sequence inside a 5x5 ICE matrix before firewall countdown hits zero. Chain layers and cyan backdoor nodes for big multipliers!',
  },
  hoverDrift: {
    id: 'hoverDrift',
    title: 'HOVERCAR DRIFT',
    subtitle: 'Synthwave 4-Lane Highway',
    accentColor: '#f43f5e',
    controlsHint: 'LEFT / RIGHT or CLICK Lane  |  UP / SPACE: Nitro Boost  |  R: Restart',
    description: 'Weave across a 4-lane synthwave skyway, dodge corporate spinners and laser barricades, hit neon boost rings (+35), and score near-misses (+20)!',
  },
  droneZap: {
    id: 'droneZap',
    title: 'ROOFTOP DRONE ZAP',
    subtitle: 'EMP Skyline Turret Defense',
    accentColor: '#a855f7',
    controlsHint: 'WASD / ARROWS / MOUSE: Aim  |  SPACE / CLICK: Fire EMP  |  R: Restart',
    description: 'Lock onto descending corporate seeker drones, 2-hit chrome interceptors, and gold data couriers with your rooftop EMP turret before 3 breach the skyline!',
  },
};

// ---------------------------------------------------------------------------
// Shared Cyberpunk Canvas, Math & Audio Helpers
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

function createLinearGrad(ctx, x0, y0, x1, y1, stops, fallbackColor) {
  if (!ctx || typeof ctx.createLinearGradient !== 'function') {
    return fallbackColor;
  }
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  if (grad && typeof grad.addColorStop === 'function') {
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    return grad;
  }
  return fallbackColor;
}

function createRadialGrad(ctx, x0, y0, r0, x1, y1, r1, stops, fallbackColor) {
  if (!ctx || typeof ctx.createRadialGradient !== 'function') {
    return fallbackColor;
  }
  const grad = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  if (grad && typeof grad.addColorStop === 'function') {
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    return grad;
  }
  return fallbackColor;
}

function safeQuadraticCurveTo(ctx, cpx, cpy, x, y) {
  if (typeof ctx.quadraticCurveTo === 'function') {
    ctx.quadraticCurveTo(cpx, cpy, x, y);
  } else {
    ctx.lineTo(x, y);
  }
}

function safeSetLineDash(ctx, dash) {
  if (ctx && typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(dash);
  }
}

function safeEllipse(ctx, x, y, rx, ry) {
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  } else if (typeof ctx.arc === 'function') {
    ctx.arc(x, y, Math.max(0.1, (rx + ry) * 0.5), 0, Math.PI * 2);
  }
}

function pathRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  safeQuadraticCurveTo(ctx, x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  safeQuadraticCurveTo(ctx, x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  safeQuadraticCurveTo(ctx, x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  safeQuadraticCurveTo(ctx, x, y, x + rad, y);
  ctx.closePath();
}

function drawCyberPanel(
  ctx,
  x,
  y,
  w,
  h,
  r = 8,
  borderColor = 'rgba(34, 211, 238, 0.78)',
  fillTop = 'rgba(15, 23, 42, 0.90)',
  fillBot = 'rgba(7, 5, 22, 0.95)'
) {
  ctx.save();
  pathRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = createLinearGrad(
    ctx,
    x,
    y,
    x,
    y + h,
    [
      [0, fillTop],
      [1, fillBot],
    ],
    fillTop
  );
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Top neon accent hairline
  ctx.fillStyle = borderColor;
  ctx.fillRect(x + r, y + 1, Math.max(4, w - r * 2), 1.5);
  ctx.restore();
}

function drawText(
  ctx,
  text,
  x,
  y,
  {
    color = '#f8fafc',
    shadow = 'rgba(236, 72, 153, 0.55)',
    size = 12,
    align = 'left',
    baseline = 'top',
    bold = true,
    mono = false,
  } = {}
) {
  ctx.save();
  const family = mono
    ? '"Consolas", "Courier New", monospace'
    : '"Segoe UI", Tahoma, sans-serif';
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(String(text), x + 1, y + 1.5);
  }
  ctx.fillStyle = color;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

function drawCyberHud(ctx, leftText, centerText, rightText, accent = '#ec4899') {
  ctx.save();
  ctx.fillStyle = createLinearGrad(
    ctx,
    0,
    0,
    0,
    HUD_H,
    [
      [0, 'rgba(10, 6, 28, 0.96)'],
      [1, 'rgba(23, 10, 44, 0.88)'],
    ],
    'rgba(15, 10, 34, 0.94)'
  );
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, HUD_H - 1.5, CANVAS_W, 1.5);

  drawText(ctx, leftText, 12, 10, { color: '#22d3ee', shadow: 'rgba(0,0,0,0.85)', size: 12, mono: true });
  drawText(ctx, centerText, CANVAS_W / 2, 10, { color: '#f472b6', shadow: 'rgba(0,0,0,0.85)', size: 12, align: 'center', mono: true });
  drawText(ctx, rightText, CANVAS_W - 12, 10, { color: '#fde047', shadow: 'rgba(0,0,0,0.85)', size: 12, align: 'right', mono: true });
  ctx.restore();
}

function drawCyberFooter(ctx, text, borderColor = 'rgba(34, 211, 238, 0.5)') {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 5, 19, 0.92)';
  ctx.fillRect(0, CANVAS_H - FOOTER_H, CANVAS_W, FOOTER_H);
  ctx.fillStyle = borderColor;
  ctx.fillRect(0, CANVAS_H - FOOTER_H, CANVAS_W, 1);
  drawText(ctx, text, CANVAS_W / 2, CANVAS_H - FOOTER_H + 5, {
    color: '#a5f3fc',
    shadow: 'rgba(0, 0, 0, 0.9)',
    size: 10,
    align: 'center',
    mono: true,
  });
  ctx.restore();
}

function drawCyberGameOver(ctx, title, score, best, subtitle, accentColor = '#ec4899') {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 3, 14, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const pw = 336;
  const ph = 180;
  const px = (CANVAS_W - pw) / 2;
  const py = (CANVAS_H - ph) / 2;
  drawCyberPanel(ctx, px, py, pw, ph, 12, accentColor, 'rgba(17, 12, 38, 0.96)', 'rgba(8, 5, 22, 0.98)');

  drawText(ctx, title, CANVAS_W / 2, py + 20, {
    color: '#f8fafc',
    shadow: accentColor,
    size: 18,
    align: 'center',
    mono: true,
  });
  drawText(ctx, `SCORE: ${score}   |   BEST: ${best}`, CANVAS_W / 2, py + 54, {
    color: '#22d3ee',
    shadow: 'rgba(0, 0, 0, 0.9)',
    size: 14,
    align: 'center',
    mono: true,
  });
  drawText(ctx, subtitle, CANVAS_W / 2, py + 84, {
    color: '#f9a8d4',
    shadow: 'rgba(0, 0, 0, 0.9)',
    size: 11,
    align: 'center',
  });

  const bw = 248;
  const bh = 30;
  const bx = (CANVAS_W - bw) / 2;
  const by = py + 126;
  pathRoundedRect(ctx, bx, by, bw, bh, 8);
  ctx.fillStyle = createLinearGrad(
    ctx,
    bx,
    by,
    bx + bw,
    by + bh,
    [
      [0, accentColor],
      [1, '#7c3aed'],
    ],
    accentColor
  );
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#a5f3fc';
  ctx.stroke();

  drawText(ctx, 'PRESS R / SPACE OR CLICK TO RESTART', CANVAS_W / 2, by + 9, {
    color: '#ffffff',
    shadow: 'rgba(0, 0, 0, 0.85)',
    size: 10,
    align: 'center',
    mono: true,
  });
  ctx.restore();
}

function drawScanlines(ctx, alpha = 0.08) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  for (let y = HUD_H; y < CANVAS_H - FOOTER_H; y += 3) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }
  ctx.restore();
}

function makeApiHelpers(api) {
  return {
    sfx(method) {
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
    },
    setScore(score) {
      const clean = Math.max(0, Math.floor(score));
      if (api && typeof api.setScore === 'function') api.setScore(clean);
      return clean;
    },
    getBest() {
      if (api && typeof api.getBest === 'function') return Number(api.getBest()) || 0;
      return 0;
    },
    setStatus(msg) {
      if (api && typeof api.setStatus === 'function') api.setStatus(String(msg));
    },
  };
}

function spawnParticles(list, x, y, color, count = 8, speedMin = 40, speedMax = 150) {
  for (let i = 0; i < count; i += 1) {
    const ang = randRange(0, Math.PI * 2);
    const spd = randRange(speedMin, speedMax);
    list.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: randRange(0.25, 0.55),
      maxLife: 0.55,
      size: randRange(2, 4.5),
      color,
    });
  }
}

function spawnPopup(list, x, y, text, color = '#22d3ee') {
  list.push({
    x,
    y,
    vy: -38,
    text,
    color,
    life: 0.85,
    maxLife: 0.85,
  });
}

function updateEffects(particles, popups, dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i -= 1) {
    const pop = popups[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) popups.splice(i, 1);
  }
}

function drawEffects(ctx, particles, popups) {
  for (const p of particles) {
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    ctx.restore();
  }
  for (const pop of popups) {
    const alpha = clamp(pop.life / pop.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawText(ctx, pop.text, pop.x, pop.y, {
      color: pop.color,
      shadow: 'rgba(0,0,0,0.9)',
      size: 11,
      align: 'center',
      mono: true,
    });
    ctx.restore();
  }
}

const SKYLINE_TOWERS = [
  { x: 10, w: 38, h: 120, color: '#1b1138', neon: '#ec4899' },
  { x: 56, w: 48, h: 164, color: '#120d2c', neon: '#22d3ee' },
  { x: 112, w: 34, h: 98, color: '#1f123d', neon: '#a855f7' },
  { x: 156, w: 58, h: 186, color: '#130c2b', neon: '#f43f5e' },
  { x: 222, w: 40, h: 132, color: '#1b123b', neon: '#22d3ee' },
  { x: 270, w: 52, h: 170, color: '#110b26', neon: '#ec4899' },
  { x: 330, w: 36, h: 114, color: '#1f133f', neon: '#38bdf8' },
  { x: 374, w: 54, h: 155, color: '#140d2d', neon: '#a855f7' },
  { x: 436, w: 46, h: 130, color: '#1b1138', neon: '#ec4899' },
];

function drawCyberSkyline(ctx, scrollX = 0, time = 0, horizonY = 250) {
  ctx.fillStyle = createLinearGrad(
    ctx,
    0,
    HUD_H,
    0,
    horizonY,
    [
      [0, '#050312'],
      [0.55, '#130829'],
      [1, '#2d0c43'],
    ],
    '#120826'
  );
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H - FOOTER_H);

  // Subtle synth moon/orb
  ctx.save();
  ctx.fillStyle = createRadialGrad(
    ctx,
    375,
    102,
    4,
    375,
    102,
    42,
    [
      [0, 'rgba(244, 63, 94, 0.72)'],
      [0.55, 'rgba(236, 72, 153, 0.28)'],
      [1, 'rgba(236, 72, 153, 0)'],
    ],
    'rgba(236, 72, 153, 0.2)'
  );
  ctx.beginPath();
  ctx.arc(375, 102, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Parallax towers
  const wrapW = 490;
  for (let i = 0; i < SKYLINE_TOWERS.length; i += 1) {
    const t = SKYLINE_TOWERS[i];
    const tx = ((t.x - scrollX * 0.25) % wrapW + wrapW) % wrapW - 40;
    const ty = horizonY - t.h;
    ctx.fillStyle = t.color;
    ctx.fillRect(tx, ty, t.w, t.h);
    ctx.fillStyle = t.neon;
    ctx.fillRect(tx, ty, t.w, 2);

    // Lit cyber windows
    ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.32)' : 'rgba(236, 72, 153, 0.32)';
    for (let wy = ty + 12; wy < horizonY - 14; wy += 16) {
      for (let wx = tx + 6; wx < tx + t.w - 8; wx += 10) {
        if ((wx + wy + i * 7) % 3 !== 0) {
          ctx.fillRect(wx, wy, 5, 7);
        }
      }
    }
  }

  // Animated neon rain streaks
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 18; r += 1) {
    const rx = (r * 31 + Math.floor(time * 90)) % CANVAS_W;
    const ry = HUD_H + ((r * 47 + time * 260) % (CANVAS_H - HUD_H - FOOTER_H));
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 12);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1. NEON CYBER RUNNER (cyberRunner)
// ---------------------------------------------------------------------------

function createCyberRunnerGame(api) {
  const helpers = makeApiHelpers(api);
  const PLAYER_X = 84;
  const STAND_W = 24;
  const STAND_H = 38;
  const SLIDE_H = 20;
  const GRAVITY = 1280;

  let destroyed = false;

  const state = {
    time: 0,
    score: 0,
    best: helpers.getBest(),
    lives: 3,
    speed: 220,
    scrollDist: 0,
    playerY: 266,
    vy: 0,
    grounded: true,
    jumpsLeft: 2,
    sliding: false,
    slideTimer: 0,
    shieldTimer: 0,
    invulnTimer: 0,
    rooftops: [],
    obstacles: [],
    pickups: [],
    particles: [],
    popups: [],
    gameOver: false,
  };

  function spawnRooftopContent(roof, allowHazards) {
    if (!allowHazards || roof.w < 135) {
      // Safe coin arc on short rooftops
      const count = Math.min(3, Math.floor(roof.w / 60));
      for (let i = 0; i < count; i += 1) {
        state.pickups.push({
          x: roof.x + 42 + i * 32,
          y: roof.y - 26,
          kind: 'shard',
          collected: false,
        });
      }
      return;
    }

    const roll = Math.random();
    if (roll < 0.44) {
      // Laser Gate (jump over)
      const lx = roof.x + randRange(68, roof.w - 58);
      state.obstacles.push({
        kind: 'laser',
        x: lx,
        y: roof.y - 44,
        w: 14,
        h: 44,
        hit: false,
      });
      state.pickups.push({
        x: lx + 7,
        y: roof.y - 68,
        kind: 'shard',
        collected: false,
      });
    } else if (roll < 0.84) {
      // Hover Drone (slide under)
      const dx = roof.x + randRange(66, roof.w - 60);
      state.obstacles.push({
        kind: 'drone',
        x: dx,
        y: roof.y - 52,
        w: 28,
        h: 24,
        hit: false,
      });
      state.pickups.push({
        x: dx + 14,
        y: roof.y - 16,
        kind: 'shard',
        collected: false,
      });
    } else {
      // Bonus shard line + occasional Gold Overdrive Chip
      for (let i = 0; i < 3; i += 1) {
        state.pickups.push({
          x: roof.x + 46 + i * 34,
          y: roof.y - 24,
          kind: i === 1 && Math.random() < 0.45 ? 'overdrive' : 'shard',
          collected: false,
        });
      }
    }

    if (Math.random() < 0.22) {
      state.pickups.push({
        x: roof.x + roof.w * 0.5,
        y: roof.y - 78,
        kind: 'overdrive',
        collected: false,
      });
    }
  }

  function ensureRooftopsAhead() {
    while (true) {
      const last = state.rooftops[state.rooftops.length - 1];
      const rightEdge = last ? last.x + last.w : 0;
      if (rightEdge > CANVAS_W + 220) break;

      const gap = last ? randRange(54, Math.min(104, 62 + (state.speed - 220) * 0.22)) : 0;
      const w = randRange(150, 290);
      const prevY = last ? last.y : 266;
      const y = clamp(prevY + randRange(-24, 24), 242, 286);
      const roof = {
        x: rightEdge + gap,
        w,
        y,
        neon: Math.random() < 0.5 ? '#ec4899' : '#22d3ee',
      };
      state.rooftops.push(roof);
      spawnRooftopContent(roof, Boolean(last));
    }
  }

  function reset() {
    state.time = 0;
    state.score = 0;
    state.best = helpers.getBest();
    state.lives = 3;
    state.speed = 220;
    state.scrollDist = 0;
    state.playerY = 266;
    state.vy = 0;
    state.grounded = true;
    state.jumpsLeft = 2;
    state.sliding = false;
    state.slideTimer = 0;
    state.shieldTimer = 0;
    state.invulnTimer = 0;
    state.rooftops = [{ x: -20, w: 340, y: 266, neon: '#22d3ee' }];
    state.obstacles = [];
    state.pickups = [];
    state.particles = [];
    state.popups = [];
    state.gameOver = false;

    ensureRooftopsAhead();
    helpers.setScore(0);
    helpers.setStatus('Sprint the neon rooftops — jump gaps, slide under drones!');
  }

  function findGroundUnder(px, pw) {
    for (const r of state.rooftops) {
      if (px + pw * 0.65 >= r.x && px + pw * 0.25 <= r.x + r.w) {
        return r;
      }
    }
    return null;
  }

  function triggerJump() {
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.jumpsLeft > 0) {
      const isDouble = !state.grounded;
      state.vy = isDouble ? -385 : -425;
      state.grounded = false;
      state.sliding = false;
      state.slideTimer = 0;
      state.jumpsLeft -= 1;
      helpers.sfx(isDouble ? 'playCyberZap' : 'playJump');
      spawnParticles(
        state.particles,
        PLAYER_X + STAND_W * 0.5,
        state.playerY,
        isDouble ? '#22d3ee' : '#ec4899',
        8,
        30,
        120
      );
    }
  }

  function applyDamage(reason) {
    if (state.shieldTimer > 0) {
      state.shieldTimer = 0;
      state.invulnTimer = 0.8;
      helpers.sfx('playCyberZap');
      spawnParticles(state.particles, PLAYER_X + 12, state.playerY - 18, '#facc15', 14, 60, 180);
      spawnPopup(state.popups, PLAYER_X + 12, state.playerY - 40, 'SHIELD BLOCK!', '#facc15');
      return;
    }
    if (state.invulnTimer > 0) return;

    state.lives -= 1;
    state.invulnTimer = 1.3;
    helpers.sfx('playHit');
    spawnParticles(state.particles, PLAYER_X + 12, state.playerY - 18, '#f43f5e', 14, 60, 190);
    spawnPopup(state.popups, PLAYER_X + 12, state.playerY - 40, reason, '#f43f5e');

    if (state.lives <= 0) {
      state.lives = 0;
      state.gameOver = true;
      state.best = Math.max(state.best, Math.floor(state.score));
      helpers.setScore(state.score);
      helpers.sfx('playGameOver');
      helpers.setStatus(`Flatlined at ${Math.floor(state.score)} pts! Press R or Click to retry.`);
    }
  }

  function update(dt, held = {}) {
    if (destroyed) return;
    const step = clamp(dt, 0, 0.05);
    state.time += step;
    updateEffects(state.particles, state.popups, step);

    if (state.gameOver) return;

    state.speed = clamp(220 + state.time * 4.5, 220, 415);
    state.scrollDist += state.speed * step;
    state.score += step * (10 + (state.speed - 220) * 0.05);
    const cleanScore = helpers.setScore(state.score);
    if (cleanScore > state.best) state.best = cleanScore;

    if (state.shieldTimer > 0) state.shieldTimer = Math.max(0, state.shieldTimer - step);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);

    // Slide state
    if (held.down && state.grounded) {
      state.sliding = true;
      state.slideTimer = 0.08;
    } else if (state.slideTimer > 0) {
      state.slideTimer = Math.max(0, state.slideTimer - step);
      state.sliding = state.slideTimer > 0 && state.grounded;
    } else {
      state.sliding = false;
    }

    // Scroll world
    const dx = state.speed * step;
    for (const r of state.rooftops) r.x -= dx;
    for (const o of state.obstacles) o.x -= dx;
    for (const p of state.pickups) p.x -= dx;

    state.rooftops = state.rooftops.filter((r) => r.x + r.w > -80);
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -60);
    state.pickups = state.pickups.filter((p) => !p.collected && p.x > -40);
    ensureRooftopsAhead();

    // Vertical physics
    const prevY = state.playerY;
    state.vy += GRAVITY * step;
    state.playerY += state.vy * step;

    const roof = findGroundUnder(PLAYER_X, STAND_W);
    if (roof && state.vy >= 0 && prevY <= roof.y + 8 && state.playerY >= roof.y) {
      state.playerY = roof.y;
      state.vy = 0;
      state.grounded = true;
      state.jumpsLeft = 2;
    } else {
      state.grounded = false;
    }

    // Gap fall check
    if (state.playerY > CANVAS_H - FOOTER_H + 24) {
      if (state.shieldTimer > 0) {
        state.shieldTimer = 0;
        state.vy = -440;
        state.jumpsLeft = 1;
        helpers.sfx('playCyberZap');
        spawnPopup(state.popups, PLAYER_X + 12, 230, 'HOVER SAVE!', '#facc15');
      } else {
        applyDamage('ROOFTOP FALL!');
        if (!state.gameOver) {
          const safeRoof = state.rooftops.find((r) => r.x + r.w > PLAYER_X + 30) || state.rooftops[0];
          state.playerY = safeRoof ? safeRoof.y - 24 : 240;
          state.vy = -120;
          state.jumpsLeft = 2;
        }
      }
    }

    // Player hitbox
    const ph = state.sliding ? SLIDE_H : STAND_H;
    const px = PLAYER_X + 3;
    const py = state.playerY - ph + 2;
    const pw = STAND_W - 6;

    // Obstacle collisions
    for (const o of state.obstacles) {
      if (o.hit) continue;
      if (px < o.x + o.w && px + pw > o.x && py < o.y + o.h && py + ph > o.y) {
        o.hit = true;
        applyDamage(o.kind === 'laser' ? 'LASER HIT!' : 'DRONE HIT!');
      }
    }

    // Pickup collisions
    for (const p of state.pickups) {
      if (p.collected) continue;
      const distX = Math.abs(px + pw * 0.5 - p.x);
      const distY = Math.abs(py + ph * 0.5 - p.y);
      if (distX < 20 && distY < 24) {
        p.collected = true;
        if (p.kind === 'overdrive') {
          state.score += 60;
          state.shieldTimer = 6.0;
          helpers.sfx('playCyberZap');
          spawnParticles(state.particles, p.x, p.y, '#facc15', 12, 40, 140);
          spawnPopup(state.popups, p.x, p.y - 12, '+60 SHIELD!', '#facc15');
        } else {
          state.score += 25;
          helpers.sfx('playPickup');
          spawnParticles(state.particles, p.x, p.y, '#22d3ee', 8, 30, 110);
          spawnPopup(state.popups, p.x, p.y - 10, '+25', '#22d3ee');
        }
        const updated = helpers.setScore(state.score);
        if (updated > state.best) state.best = updated;
      }
    }
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    drawCyberSkyline(ctx, state.scrollDist, state.time, 272);

    // Rooftops
    for (const r of state.rooftops) {
      const roofH = CANVAS_H - FOOTER_H - r.y;
      ctx.fillStyle = createLinearGrad(
        ctx,
        r.x,
        r.y,
        r.x,
        r.y + roofH,
        [
          [0, '#1e1b4b'],
          [0.3, '#0f172a'],
          [1, '#050312'],
        ],
        '#0f172a'
      );
      ctx.fillRect(r.x, r.y, r.w, roofH);
      ctx.fillStyle = r.neon;
      ctx.fillRect(r.x, r.y, r.w, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(r.x + 8, r.y + 8, Math.max(0, r.w - 16), 2);
    }

    // Pickups
    for (const p of state.pickups) {
      if (p.collected) continue;
      const bob = Math.sin(state.time * 6 + p.x * 0.05) * 3;
      const cy = p.y + bob;
      ctx.save();
      if (p.kind === 'overdrive') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(p.x, cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        drawText(ctx, 'S', p.x, cy - 5, { color: '#0f172a', shadow: null, size: 9, align: 'center', mono: true });
      } else {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(p.x, cy - 8);
        ctx.lineTo(p.x + 7, cy);
        ctx.lineTo(p.x, cy + 8);
        ctx.lineTo(p.x - 7, cy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#cffafe';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Obstacles
    for (const o of state.obstacles) {
      if (o.kind === 'laser') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(o.x, o.y + o.h - 8, o.w, 8);
        ctx.fillStyle = '#be123c';
        ctx.fillRect(o.x + 3, o.y, o.w - 6, o.h - 8);
        ctx.fillStyle = '#fda4af';
        ctx.fillRect(o.x + 5, o.y + 2, o.w - 10, o.h - 10);
      } else {
        // Seeker drone
        const hover = Math.sin(state.time * 9 + o.x * 0.08) * 2.5;
        const dy = o.y + hover;
        ctx.fillStyle = '#1e1b4b';
        pathRoundedRect(ctx, o.x, dy, o.w, o.h - 4, 6);
        ctx.fill();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(o.x + 7, dy + 7, 14, 5);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
        ctx.fillRect(o.x + 4, dy + o.h - 4, o.w - 8, 10);
      }
    }

    // Player runner
    const blink = state.invulnTimer > 0 && Math.floor(state.time * 18) % 2 === 0;
    if (!blink) {
      const ph = state.sliding ? SLIDE_H : STAND_H;
      const py = state.playerY - ph;

      // Shield bubble
      if (state.shieldTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        safeEllipse(ctx, PLAYER_X + STAND_W * 0.5, py + ph * 0.5, 22, ph * 0.65);
        ctx.stroke();
        ctx.restore();
      }

      // Neon runner jacket + visor
      ctx.fillStyle = '#0f172a';
      pathRoundedRect(ctx, PLAYER_X, py, STAND_W, ph, 5);
      ctx.fill();
      ctx.strokeStyle = state.sliding ? '#22d3ee' : '#ec4899';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Visor strip
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(PLAYER_X + 10, py + (state.sliding ? 4 : 6), 12, 5);

      // Leg stride animation
      if (!state.sliding && state.grounded) {
        const legOff = Math.sin(state.time * 20) * 4;
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(PLAYER_X + 4, state.playerY - 4, 6, 4 + Math.max(0, legOff));
        ctx.fillRect(PLAYER_X + 14, state.playerY - 4, 6, 4 + Math.max(0, -legOff));
      }
    }

    drawEffects(ctx, state.particles, state.popups);
    drawScanlines(ctx, 0.06);

    const livesStr = '♥'.repeat(state.lives) + '·'.repeat(Math.max(0, 3 - state.lives));
    const shieldStr = state.shieldTimer > 0 ? `SHIELD ${state.shieldTimer.toFixed(1)}s` : `${Math.round(state.speed)} KM/H`;
    drawCyberHud(ctx, `SCORE ${Math.floor(state.score)}`, shieldStr, `LIVES ${livesStr}`, '#ec4899');
    drawCyberFooter(ctx, 'SPACE/UP/CLICK: JUMP x2  |  DOWN: SLIDE  |  SHARDS +25  |  GOLD +60', 'rgba(236, 72, 153, 0.55)');

    if (state.gameOver) {
      drawCyberGameOver(
        ctx,
        'RUNNER FLATLINED',
        Math.floor(state.score),
        state.best,
        'Neon rooftops claimed another netrunner.',
        '#ec4899'
      );
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action' || action === 'up') reset();
      return;
    }
    if (action === 'up' || action === 'action') {
      triggerJump();
    } else if (action === 'down') {
      if (state.grounded) {
        state.sliding = true;
        state.slideTimer = 0.42;
      } else {
        state.vy = Math.max(state.vy, 340);
      }
    }
  }

  function onPointerDown() {
    if (destroyed) return;
    triggerJump();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.rooftops.length = 0;
    state.obstacles.length = 0;
    state.pickups.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
  }

  reset();
  return { reset, update, draw, onAction, onPointerDown, destroy };
}

// ---------------------------------------------------------------------------
// 2. NETRUNNER BREACH (netBreach)
// ---------------------------------------------------------------------------

function createNetBreachGame(api) {
  const helpers = makeApiHelpers(api);
  const HEX_CODES = ['1C', '55', '7A', 'BD', 'E9'];
  const GRID_N = 5;
  const CELL_W = 46;
  const CELL_H = 38;
  const GAP = 6;
  const GRID_W = GRID_N * CELL_W + (GRID_N - 1) * GAP;
  const GRID_X = Math.floor((CANVAS_W - GRID_W) / 2);
  const GRID_Y = 104;

  let destroyed = false;

  const state = {
    time: 0,
    score: 0,
    best: helpers.getBest(),
    layer: 1,
    streak: 0,
    timer: 38,
    maxTime: 45,
    cursorRow: 2,
    cursorCol: 2,
    hoverRow: -1,
    hoverCol: -1,
    grid: [],
    targetSeq: [],
    seqIndex: 0,
    glitchTimer: 0,
    particles: [],
    popups: [],
    gameOver: false,
  };

  function generateLayer() {
    const seqLen = clamp(3 + Math.floor((state.layer - 1) / 2), 3, 5);
    const seq = [];
    for (let i = 0; i < seqLen; i += 1) {
      seq.push(HEX_CODES[randInt(0, HEX_CODES.length - 1)]);
    }
    state.targetSeq = seq;
    state.seqIndex = 0;

    // Build 5x5 matrix and guarantee all target sequence codes exist on distinct nodes
    const cells = [];
    for (let r = 0; r < GRID_N; r += 1) {
      for (let c = 0; c < GRID_N; c += 1) {
        cells.push({
          row: r,
          col: c,
          code: HEX_CODES[randInt(0, HEX_CODES.length - 1)],
          isBackdoor: false,
          matched: false,
          flash: 0,
        });
      }
    }

    // Shuffle indices to place guaranteed target codes & 2 backdoor nodes
    const indices = cells.map((_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = randInt(0, i);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    for (let i = 0; i < seq.length; i += 1) {
      const cell = cells[indices[i]];
      cell.code = seq[i];
      if (i === seq.length - 1 || (i === 1 && Math.random() < 0.6)) {
        cell.isBackdoor = true;
      }
    }
    if (Math.random() < 0.65) {
      cells[indices[seq.length]].isBackdoor = true;
    }

    state.grid = cells;
  }

  function reset() {
    state.time = 0;
    state.score = 0;
    state.best = helpers.getBest();
    state.layer = 1;
    state.streak = 0;
    state.timer = 38;
    state.cursorRow = 2;
    state.cursorCol = 2;
    state.hoverRow = -1;
    state.hoverCol = -1;
    state.glitchTimer = 0;
    state.particles = [];
    state.popups = [];
    state.gameOver = false;
    generateLayer();
    helpers.setScore(0);
    helpers.setStatus('Breach ICE: match the top hex sequence before timer expires!');
  }

  function cellCenter(row, col) {
    return {
      x: GRID_X + col * (CELL_W + GAP) + CELL_W * 0.5,
      y: GRID_Y + row * (CELL_H + GAP) + CELL_H * 0.5,
    };
  }

  function selectCell(row, col) {
    if (state.gameOver) {
      reset();
      return;
    }
    const cell = state.grid[row * GRID_N + col];
    if (!cell || cell.matched) return;

    const pt = cellCenter(row, col);
    const needed = state.targetSeq[state.seqIndex];

    if (cell.code === needed) {
      cell.matched = true;
      cell.flash = 0.5;
      state.seqIndex += 1;
      state.streak += 1;

      const mult = Math.min(4, 1 + Math.floor(state.streak / 3) * 0.5);
      let pts = Math.round(20 * mult);
      if (cell.isBackdoor) {
        pts += 40;
        state.timer = Math.min(state.maxTime, state.timer + 2.5);
        spawnPopup(state.popups, pt.x, pt.y - 12, `BACKDOOR +${pts}`, '#22d3ee');
      } else {
        spawnPopup(state.popups, pt.x, pt.y - 10, `+${pts}`, '#a5f3fc');
      }

      state.score += pts;
      helpers.sfx('playCyberZap');
      spawnParticles(state.particles, pt.x, pt.y, '#22d3ee', 9, 40, 120);

      if (state.seqIndex >= state.targetSeq.length) {
        const layerBonus = 80 + state.layer * 25;
        state.score += layerBonus;
        state.layer += 1;
        state.timer = Math.min(state.maxTime, state.timer + 6.0);
        helpers.sfx('playWin');
        spawnPopup(state.popups, CANVAS_W / 2, GRID_Y - 12, `LAYER BREACHED +${layerBonus}!`, '#facc15');
        generateLayer();
      }
      const clean = helpers.setScore(state.score);
      if (clean > state.best) state.best = clean;
    } else {
      state.streak = 0;
      state.timer = Math.max(0, state.timer - 3.5);
      state.glitchTimer = 0.35;
      cell.flash = -0.45;
      helpers.sfx('playHit');
      spawnParticles(state.particles, pt.x, pt.y, '#f43f5e', 10, 40, 130);
      spawnPopup(state.popups, pt.x, pt.y - 10, 'ICE ALARM -3.5s', '#f43f5e');
      if (state.timer <= 0) {
        state.gameOver = true;
        helpers.sfx('playGameOver');
        helpers.setStatus(`Firewall lockout on Layer ${state.layer}!`);
      }
    }
  }

  function mapPointToCell(x, y) {
    for (let r = 0; r < GRID_N; r += 1) {
      for (let c = 0; c < GRID_N; c += 1) {
        const cx = GRID_X + c * (CELL_W + GAP);
        const cy = GRID_Y + r * (CELL_H + GAP);
        if (x >= cx && x <= cx + CELL_W && y >= cy && y <= cy + CELL_H) {
          return { row: r, col: c };
        }
      }
    }
    return null;
  }

  function update(dt) {
    if (destroyed) return;
    const step = clamp(dt, 0, 0.05);
    state.time += step;
    updateEffects(state.particles, state.popups, step);
    if (state.glitchTimer > 0) state.glitchTimer = Math.max(0, state.glitchTimer - step);

    for (const cell of state.grid) {
      if (cell.flash > 0) cell.flash = Math.max(0, cell.flash - step);
      else if (cell.flash < 0) cell.flash = Math.min(0, cell.flash + step);
    }

    if (state.gameOver) return;

    const drainRate = 1 + Math.min(0.45, (state.layer - 1) * 0.05);
    state.timer = Math.max(0, state.timer - step * drainRate);
    if (state.timer <= 0) {
      state.gameOver = true;
      state.best = Math.max(state.best, Math.floor(state.score));
      helpers.setScore(state.score);
      helpers.sfx('playGameOver');
      helpers.setStatus(`ICE Lockout! Reached Layer ${state.layer} with ${Math.floor(state.score)} pts.`);
    }
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    drawCyberSkyline(ctx, state.time * 12, state.time, 290);

    // Dark terminal backing
    drawCyberPanel(
      ctx,
      26,
      HUD_H + 8,
      CANVAS_W - 52,
      CANVAS_H - HUD_H - FOOTER_H - 16,
      10,
      state.glitchTimer > 0 ? '#f43f5e' : 'rgba(34, 211, 238, 0.65)',
      'rgba(9, 13, 30, 0.92)',
      'rgba(5, 7, 18, 0.96)'
    );

    // Target sequence header
    drawText(ctx, `TARGET SEQUENCE  [LAYER ${state.layer}]`, CANVAS_W / 2, HUD_H + 14, {
      color: '#a5f3fc',
      shadow: 'rgba(0,0,0,0.9)',
      size: 10,
      align: 'center',
      mono: true,
    });

    const seqW = state.targetSeq.length * 42 + (state.targetSeq.length - 1) * 8;
    const seqStartX = Math.floor((CANVAS_W - seqW) / 2);
    for (let i = 0; i < state.targetSeq.length; i += 1) {
      const sx = seqStartX + i * 50;
      const sy = HUD_H + 30;
      const done = i < state.seqIndex;
      const active = i === state.seqIndex;
      pathRoundedRect(ctx, sx, sy, 42, 24, 5);
      ctx.fillStyle = done ? 'rgba(16, 185, 129, 0.35)' : active ? 'rgba(34, 211, 238, 0.25)' : 'rgba(30, 41, 59, 0.8)';
      ctx.fill();
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeStyle = done ? '#34d399' : active ? '#22d3ee' : '#475569';
      ctx.stroke();

      drawText(ctx, state.targetSeq[i], sx + 21, sy + 6, {
        color: done ? '#6ee7b7' : active ? '#ffffff' : '#94a3b8',
        shadow: null,
        size: 12,
        align: 'center',
        mono: true,
      });
    }

    // Firewall timer bar
    const barX = 48;
    const barY = HUD_H + 60;
    const barW = CANVAS_W - 96;
    const pct = clamp(state.timer / state.maxTime, 0, 1);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = pct > 0.35 ? '#22d3ee' : '#f43f5e';
    ctx.fillRect(barX, barY, barW * pct, 6);

    // 5x5 Hex Matrix
    for (const cell of state.grid) {
      const cx = GRID_X + cell.col * (CELL_W + GAP);
      const cy = GRID_Y + cell.row * (CELL_H + GAP);
      const isCursor = cell.row === state.cursorRow && cell.col === state.cursorCol;
      const isHover = cell.row === state.hoverRow && cell.col === state.hoverCol;

      pathRoundedRect(ctx, cx, cy, CELL_W, CELL_H, 6);
      if (cell.matched) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      } else if (cell.flash < 0) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.38)';
      } else if (cell.isBackdoor) {
        ctx.fillStyle = 'rgba(8, 145, 178, 0.32)';
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      }
      ctx.fill();

      ctx.lineWidth = isCursor || isHover ? 2 : 1;
      ctx.strokeStyle = isCursor
        ? '#ec4899'
        : isHover
          ? '#fde047'
          : cell.matched
            ? '#34d399'
            : cell.isBackdoor
              ? '#22d3ee'
              : 'rgba(148, 163, 184, 0.4)';
      ctx.stroke();

      if (cell.isBackdoor && !cell.matched) {
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(cx + 4, cy + 4, 6, 3);
      }

      drawText(ctx, cell.matched ? 'OK' : cell.code, cx + CELL_W * 0.5, cy + 12, {
        color: cell.matched ? '#6ee7b7' : cell.isBackdoor ? '#67e8f9' : '#f1f5f9',
        shadow: null,
        size: 13,
        align: 'center',
        mono: true,
      });
    }

    drawEffects(ctx, state.particles, state.popups);
    drawScanlines(ctx, 0.06);

    const mult = Math.min(4, 1 + Math.floor(state.streak / 3) * 0.5);
    drawCyberHud(
      ctx,
      `SCORE ${Math.floor(state.score)}`,
      `MULT ${mult.toFixed(1)}x  |  ICE ${state.timer.toFixed(1)}s`,
      `LAYER ${state.layer}`,
      '#22d3ee'
    );
    drawCyberFooter(ctx, 'WASD/ARROWS + SPACE OR CLICK NODE  |  CYAN NODES: +40 & +2.5s', 'rgba(34, 211, 238, 0.55)');

    if (state.gameOver) {
      drawCyberGameOver(
        ctx,
        'ICE FIREWALL LOCKOUT',
        Math.floor(state.score),
        state.best,
        `Breached ${state.layer - 1} security layer(s).`,
        '#22d3ee'
      );
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'left') state.cursorCol = (state.cursorCol + GRID_N - 1) % GRID_N;
    else if (action === 'right') state.cursorCol = (state.cursorCol + 1) % GRID_N;
    else if (action === 'up') state.cursorRow = (state.cursorRow + GRID_N - 1) % GRID_N;
    else if (action === 'down') state.cursorRow = (state.cursorRow + 1) % GRID_N;
    else if (action === 'action') selectCell(state.cursorRow, state.cursorCol);
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    const hit = mapPointToCell(x, y);
    if (hit) {
      state.hoverRow = hit.row;
      state.hoverCol = hit.col;
    } else {
      state.hoverRow = -1;
      state.hoverCol = -1;
    }
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    const hit = mapPointToCell(x, y);
    if (hit) {
      state.cursorRow = hit.row;
      state.cursorCol = hit.col;
      selectCell(hit.row, hit.col);
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.grid.length = 0;
    state.targetSeq.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
  }

  reset();
  return { reset, update, draw, onAction, onPointerDown, onPointerMove, destroy };
}

// ---------------------------------------------------------------------------
// 3. HOVERCAR DRIFT (hoverDrift)
// ---------------------------------------------------------------------------

function createHoverDriftGame(api) {
  const helpers = makeApiHelpers(api);
  const LANES = 4;
  const HORIZON_Y = 108;
  const ROAD_BOT_Y = CANVAS_H - FOOTER_H;
  const PLAYER_Y = 294;
  const TOP_HALF_W = 46;
  const BOT_HALF_W = 192;

  let destroyed = false;

  const state = {
    time: 0,
    score: 0,
    best: helpers.getBest(),
    hull: 3,
    targetLane: 1,
    lanePos: 1,
    nitroEnergy: 100,
    nitroTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    spawnTimer: 0.7,
    roadScroll: 0,
    objects: [],
    particles: [],
    popups: [],
    gameOver: false,
  };

  function laneScreenX(laneFloat, z) {
    const t = Math.pow(clamp(z, 0, 1.15), 1.35);
    const halfW = lerp(TOP_HALF_W, BOT_HALF_W, t);
    const y = lerp(HORIZON_Y, ROAD_BOT_Y, t);
    const laneOffset = ((laneFloat + 0.5) / LANES - 0.5) * 2 * halfW;
    return { x: CANVAS_W * 0.5 + laneOffset, y, halfW, t };
  }

  function reset() {
    state.time = 0;
    state.score = 0;
    state.best = helpers.getBest();
    state.hull = 3;
    state.targetLane = 1;
    state.lanePos = 1;
    state.nitroEnergy = 100;
    state.nitroTimer = 0;
    state.invulnTimer = 0;
    state.shakeTimer = 0;
    state.spawnTimer = 0.65;
    state.roadScroll = 0;
    state.objects = [];
    state.particles = [];
    state.popups = [];
    state.gameOver = false;
    helpers.setScore(0);
    helpers.setStatus('Weave the synthwave skyway — hit boost rings and score near-misses!');
  }

  function spawnWave() {
    const roll = Math.random();
    if (roll < 0.28) {
      // Boost ring + optional off-lane hazard
      const ringLane = randInt(0, LANES - 1);
      state.objects.push({ kind: 'ring', lane: ringLane, z: 0.03, resolved: false });
      if (Math.random() < 0.7) {
        const obsLane = (ringLane + randInt(1, 3)) % LANES;
        state.objects.push({
          kind: Math.random() < 0.5 ? 'spinner' : 'barricade',
          lane: obsLane,
          z: 0.03,
          resolved: false,
          nearMissed: false,
        });
      }
    } else {
      // 1 or 2 hazards (always leaving >= 2 open lanes)
      const laneA = randInt(0, LANES - 1);
      state.objects.push({
        kind: Math.random() < 0.55 ? 'spinner' : 'barricade',
        lane: laneA,
        z: 0.03,
        resolved: false,
        nearMissed: false,
      });
      if (Math.random() < 0.55) {
        const laneB = (laneA + randInt(1, 3)) % LANES;
        state.objects.push({
          kind: Math.random() < 0.5 ? 'spinner' : 'barricade',
          lane: laneB,
          z: 0.03,
          resolved: false,
          nearMissed: false,
        });
      }
    }
  }

  function triggerNitro() {
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.nitroTimer <= 0 && state.nitroEnergy >= 30) {
      state.nitroTimer = 1.6;
      state.nitroEnergy = Math.max(0, state.nitroEnergy - 35);
      helpers.sfx('playCyberZap');
      spawnPopup(state.popups, laneScreenX(state.lanePos, 0.85).x, PLAYER_Y - 28, 'NITRO!', '#22d3ee');
    }
  }

  function update(dt) {
    if (destroyed) return;
    const step = clamp(dt, 0, 0.05);
    state.time += step;
    updateEffects(state.particles, state.popups, step);

    if (state.gameOver) return;

    state.lanePos = lerp(state.lanePos, state.targetLane, Math.min(1, step * 15));
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);
    if (state.nitroTimer > 0) {
      state.nitroTimer = Math.max(0, state.nitroTimer - step);
    } else {
      state.nitroEnergy = Math.min(100, state.nitroEnergy + step * 14);
    }

    const baseSpeed = 0.42 + Math.min(0.36, state.time * 0.008);
    const speedZ = state.nitroTimer > 0 ? baseSpeed * 1.65 : baseSpeed;
    state.roadScroll = (state.roadScroll + speedZ * step * 6) % 1;

    state.score += step * (state.nitroTimer > 0 ? 28 : 14);
    const clean = helpers.setScore(state.score);
    if (clean > state.best) state.best = clean;

    state.spawnTimer -= step * (state.nitroTimer > 0 ? 1.35 : 1);
    if (state.spawnTimer <= 0) {
      spawnWave();
      state.spawnTimer = clamp(0.88 - state.time * 0.008, 0.42, 0.88);
    }

    for (let i = state.objects.length - 1; i >= 0; i -= 1) {
      const obj = state.objects[i];
      obj.z += speedZ * step;

      if (!obj.resolved && obj.z >= 0.86 && obj.z <= 0.98) {
        const laneDiff = Math.abs(state.lanePos - obj.lane);
        const pt = laneScreenX(obj.lane, obj.z);

        if (obj.kind === 'ring') {
          if (laneDiff < 0.52) {
            obj.resolved = true;
            state.score += 35;
            state.nitroEnergy = Math.min(100, state.nitroEnergy + 35);
            helpers.sfx('playPickup');
            spawnParticles(state.particles, pt.x, pt.y, '#22d3ee', 12, 40, 140);
            spawnPopup(state.popups, pt.x, pt.y - 16, 'BOOST RING +35', '#22d3ee');
          }
        } else if (laneDiff < 0.44) {
          obj.resolved = true;
          if (state.invulnTimer <= 0) {
            state.hull -= 1;
            state.invulnTimer = 1.1;
            state.shakeTimer = 0.25;
            helpers.sfx('playHit');
            spawnParticles(state.particles, pt.x, pt.y, '#f43f5e', 14, 60, 190);
            spawnPopup(state.popups, pt.x, pt.y - 16, 'HULL IMPACT!', '#f43f5e');
            if (state.hull <= 0) {
              state.hull = 0;
              state.gameOver = true;
              state.best = Math.max(state.best, Math.floor(state.score));
              helpers.setScore(state.score);
              helpers.sfx('playGameOver');
              helpers.setStatus(`Hovercar wrecked at ${Math.floor(state.score)} pts!`);
            }
          }
        }
      } else if (obj.kind !== 'ring' && !obj.resolved && !obj.nearMissed && obj.z > 0.98) {
        const laneDiff = Math.abs(state.lanePos - obj.lane);
        if (laneDiff < 1.35) {
          obj.nearMissed = true;
          state.score += 20;
          helpers.sfx('playCyberZap');
          const pt = laneScreenX(state.lanePos, 0.9);
          spawnPopup(state.popups, pt.x, PLAYER_Y - 24, 'NEAR MISS +20!', '#fde047');
        }
      }

      if (obj.z > 1.12) {
        state.objects.splice(i, 1);
      }
    }

    const finalScore = helpers.setScore(state.score);
    if (finalScore > state.best) state.best = finalScore;
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(randRange(-4, 4), randRange(-3, 3));
    }

    // Synthwave sky + striped sun
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      HUD_H,
      0,
      HORIZON_Y,
      [
        [0, '#070316'],
        [0.6, '#1f0938'],
        [1, '#4c0d4d'],
      ],
      '#1a0830'
    );
    ctx.fillRect(0, HUD_H, CANVAS_W, HORIZON_Y - HUD_H);

    // Retrowave sun
    ctx.save();
    ctx.fillStyle = createLinearGrad(
      ctx,
      CANVAS_W * 0.5,
      HORIZON_Y - 58,
      CANVAS_W * 0.5,
      HORIZON_Y,
      [
        [0, '#fde047'],
        [0.5, '#fb7185'],
        [1, '#ec4899'],
      ],
      '#f43f5e'
    );
    ctx.beginPath();
    ctx.arc(CANVAS_W * 0.5, HORIZON_Y - 12, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Ground & highway asphalt
    ctx.fillStyle = '#090518';
    ctx.fillRect(0, HORIZON_Y, CANVAS_W, ROAD_BOT_Y - HORIZON_Y);

    ctx.fillStyle = createLinearGrad(
      ctx,
      CANVAS_W * 0.5,
      HORIZON_Y,
      CANVAS_W * 0.5,
      ROAD_BOT_Y,
      [
        [0, '#1e1035'],
        [1, '#0c1026'],
      ],
      '#11152c'
    );
    ctx.beginPath();
    ctx.moveTo(CANVAS_W * 0.5 - TOP_HALF_W, HORIZON_Y);
    ctx.lineTo(CANVAS_W * 0.5 + TOP_HALF_W, HORIZON_Y);
    ctx.lineTo(CANVAS_W * 0.5 + BOT_HALF_W, ROAD_BOT_Y);
    ctx.lineTo(CANVAS_W * 0.5 - BOT_HALF_W, ROAD_BOT_Y);
    ctx.closePath();
    ctx.fill();

    // Neon rails
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W * 0.5 - TOP_HALF_W, HORIZON_Y);
    ctx.lineTo(CANVAS_W * 0.5 - BOT_HALF_W, ROAD_BOT_Y);
    ctx.moveTo(CANVAS_W * 0.5 + TOP_HALF_W, HORIZON_Y);
    ctx.lineTo(CANVAS_W * 0.5 + BOT_HALF_W, ROAD_BOT_Y);
    ctx.stroke();

    // Horizontal synth grid scrolling
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.25)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 8; g += 1) {
      const z = ((g / 8) + state.roadScroll / 8) % 1;
      const t = Math.pow(z, 1.35);
      const y = lerp(HORIZON_Y, ROAD_BOT_Y, t);
      const hw = lerp(TOP_HALF_W, BOT_HALF_W, t);
      ctx.beginPath();
      ctx.moveTo(CANVAS_W * 0.5 - hw, y);
      ctx.lineTo(CANVAS_W * 0.5 + hw, y);
      ctx.stroke();
    }

    // 3 inner lane dividers
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
    ctx.lineWidth = 1.5;
    safeSetLineDash(ctx, [10, 8]);
    for (let l = 1; l < LANES; l += 1) {
      const frac = l / LANES - 0.5;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W * 0.5 + frac * 2 * TOP_HALF_W, HORIZON_Y);
      ctx.lineTo(CANVAS_W * 0.5 + frac * 2 * BOT_HALF_W, ROAD_BOT_Y);
      ctx.stroke();
    }
    safeSetLineDash(ctx, []);

    // Draw objects back-to-front
    const sorted = [...state.objects].sort((a, b) => a.z - b.z);
    for (const obj of sorted) {
      const p = laneScreenX(obj.lane, obj.z);
      const scale = lerp(0.28, 1.05, p.t);
      if (obj.kind === 'ring') {
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 3 * scale + 1;
        ctx.beginPath();
        safeEllipse(ctx, p.x, p.y - 12 * scale, 22 * scale, 18 * scale);
        ctx.stroke();
        ctx.restore();
      } else if (obj.kind === 'barricade') {
        const bw = 54 * scale;
        const bh = 20 * scale;
        ctx.fillStyle = '#4c0519';
        ctx.fillRect(p.x - bw * 0.5, p.y - bh, bw, bh);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(p.x - bw * 0.5, p.y - bh + 4 * scale, bw, 6 * scale);
      } else {
        // Corporate spinner
        const cw = 44 * scale;
        const ch = 22 * scale;
        ctx.fillStyle = '#1e293b';
        pathRoundedRect(ctx, p.x - cw * 0.5, p.y - ch, cw, ch, 5 * scale);
        ctx.fill();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(p.x - cw * 0.35, p.y - ch * 0.55, cw * 0.2, 4 * scale);
        ctx.fillRect(p.x + cw * 0.15, p.y - ch * 0.55, cw * 0.2, 4 * scale);
      }
    }

    // Player hovercar
    const blink = state.invulnTimer > 0 && Math.floor(state.time * 18) % 2 === 0;
    if (!blink) {
      const carPt = laneScreenX(state.lanePos, 0.9);
      const tilt = clamp((state.targetLane - state.lanePos) * 0.24, -0.22, 0.22);
      ctx.save();
      ctx.translate(carPt.x, PLAYER_Y);
      ctx.rotate(tilt);

      // Thruster glow
      const flameLen = state.nitroTimer > 0 ? 22 : 11;
      ctx.fillStyle = state.nitroTimer > 0 ? '#22d3ee' : '#ec4899';
      ctx.fillRect(-14, 10, 8, flameLen);
      ctx.fillRect(6, 10, 8, flameLen);

      // Chassis
      ctx.fillStyle = '#0f172a';
      pathRoundedRect(ctx, -24, -14, 48, 26, 7);
      ctx.fill();
      ctx.strokeStyle = state.nitroTimer > 0 ? '#22d3ee' : '#f43f5e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cockpit glass
      ctx.fillStyle = '#38bdf8';
      pathRoundedRect(ctx, -14, -10, 28, 10, 4);
      ctx.fill();
      ctx.restore();
    }

    drawEffects(ctx, state.particles, state.popups);
    ctx.restore();
    drawScanlines(ctx, 0.06);

    const hullStr = '■'.repeat(state.hull) + '□'.repeat(Math.max(0, 3 - state.hull));
    drawCyberHud(
      ctx,
      `SCORE ${Math.floor(state.score)}`,
      state.nitroTimer > 0 ? 'NITRO OVERDRIVE!' : `NITRO ${Math.floor(state.nitroEnergy)}%`,
      `HULL ${hullStr}`,
      '#f43f5e'
    );
    drawCyberFooter(ctx, 'LEFT/RIGHT OR CLICK LANE  |  UP/SPACE: NITRO  |  NEAR-MISS +20', 'rgba(244, 63, 94, 0.55)');

    if (state.gameOver) {
      drawCyberGameOver(
        ctx,
        'HOVERCAR WRECKED',
        Math.floor(state.score),
        state.best,
        'Corporate traffic claimed the skyway.',
        '#f43f5e'
      );
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action' || action === 'up') reset();
      return;
    }
    if (action === 'left') state.targetLane = Math.max(0, state.targetLane - 1);
    else if (action === 'right') state.targetLane = Math.min(LANES - 1, state.targetLane + 1);
    else if (action === 'up' || action === 'action') triggerNitro();
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    if (y < HORIZON_Y) {
      triggerNitro();
      return;
    }
    const rel = clamp((x - (CANVAS_W * 0.5 - BOT_HALF_W)) / (BOT_HALF_W * 2), 0, 0.999);
    const clickedLane = Math.floor(rel * LANES);
    if (clickedLane === state.targetLane) {
      triggerNitro();
    } else {
      state.targetLane = clickedLane;
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.objects.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
  }

  reset();
  return { reset, update, draw, onAction, onPointerDown, destroy };
}

// ---------------------------------------------------------------------------
// 4. ROOFTOP DRONE ZAP (droneZap)
// ---------------------------------------------------------------------------

function createDroneZapGame(api) {
  const helpers = makeApiHelpers(api);
  const TURRET_X = CANVAS_W * 0.5;
  const TURRET_Y = 304;
  const PERIMETER_Y = 290;

  let destroyed = false;

  const state = {
    time: 0,
    score: 0,
    best: helpers.getBest(),
    lives: 3,
    combo: 1,
    aimX: CANVAS_W * 0.5,
    aimY: 165,
    fireCooldown: 0,
    spawnTimer: 0.75,
    courierTimer: 6.5,
    breachFlash: 0,
    drones: [],
    bolts: [],
    particles: [],
    popups: [],
    gameOver: false,
  };

  function reset() {
    state.time = 0;
    state.score = 0;
    state.best = helpers.getBest();
    state.lives = 3;
    state.combo = 1;
    state.aimX = CANVAS_W * 0.5;
    state.aimY = 165;
    state.fireCooldown = 0;
    state.spawnTimer = 0.7;
    state.courierTimer = 6.0;
    state.breachFlash = 0;
    state.drones = [];
    state.bolts = [];
    state.particles = [];
    state.popups = [];
    state.gameOver = false;
    helpers.setScore(0);
    helpers.setStatus('Aim EMP turret and zap corporate drones before 3 breach!');
  }

  function spawnDrone(kindOverride = null) {
    const roll = Math.random();
    const kind = kindOverride || (roll < 0.3 && state.time > 4 ? 'chrome' : 'seeker');

    if (kind === 'courier') {
      const fromLeft = Math.random() < 0.5;
      state.drones.push({
        kind: 'courier',
        x: fromLeft ? -18 : CANVAS_W + 18,
        y: randRange(HUD_H + 28, 128),
        vx: (fromLeft ? 1 : -1) * randRange(135, 175),
        vy: randRange(-12, 16),
        hp: 1,
        r: 14,
        phase: randRange(0, Math.PI * 2),
      });
      return;
    }

    const speedBoost = Math.min(48, state.time * 1.15);
    state.drones.push({
      kind,
      x: randRange(36, CANVAS_W - 36),
      y: HUD_H + 10,
      vx: randRange(-24, 24),
      vy: (kind === 'chrome' ? 32 : 44) + speedBoost,
      hp: kind === 'chrome' ? 2 : 1,
      r: kind === 'chrome' ? 17 : 14,
      phase: randRange(0, Math.PI * 2),
    });
  }

  function fireEmp() {
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.fireCooldown > 0) return;

    state.fireCooldown = 0.16;
    helpers.sfx('playCyberZap');
    state.bolts.push({
      x0: TURRET_X,
      y0: TURRET_Y - 8,
      x1: state.aimX,
      y1: state.aimY,
      life: 0.18,
      maxLife: 0.18,
    });

    const hitRadius = 29;
    let hitAny = false;

    for (let i = state.drones.length - 1; i >= 0; i -= 1) {
      const d = state.drones[i];
      const dist = Math.hypot(d.x - state.aimX, d.y - state.aimY);
      if (dist <= d.r + hitRadius) {
        hitAny = true;
        d.hp -= 1;
        if (d.hp > 0) {
          d.y = Math.max(HUD_H + 14, d.y - 16);
          helpers.sfx('playShoot');
          spawnParticles(state.particles, d.x, d.y, '#cbd5e1', 7, 40, 120);
          spawnPopup(state.popups, d.x, d.y - 14, 'ARMOR CRACK!', '#cbd5e1');
        } else {
          state.drones.splice(i, 1);
          const basePts = d.kind === 'courier' ? 75 : d.kind === 'chrome' ? 45 : 20;
          const pts = basePts * state.combo;
          state.score += pts;
          state.combo = Math.min(5, state.combo + 1);
          helpers.sfx(d.kind === 'courier' ? 'playPickup' : 'playShoot');
          const color = d.kind === 'courier' ? '#facc15' : d.kind === 'chrome' ? '#22d3ee' : '#ec4899';
          spawnParticles(state.particles, d.x, d.y, color, 14, 50, 175);
          spawnPopup(state.popups, d.x, d.y - 14, `+${pts}`, color);
          const clean = helpers.setScore(state.score);
          if (clean > state.best) state.best = clean;
        }
      }
    }

    if (!hitAny) {
      state.combo = 1;
      spawnParticles(state.particles, state.aimX, state.aimY, '#a855f7', 5, 25, 80);
    }
  }

  function update(dt, held = {}) {
    if (destroyed) return;
    const step = clamp(dt, 0, 0.05);
    state.time += step;
    updateEffects(state.particles, state.popups, step);

    if (state.fireCooldown > 0) state.fireCooldown = Math.max(0, state.fireCooldown - step);
    if (state.breachFlash > 0) state.breachFlash = Math.max(0, state.breachFlash - step);

    for (let i = state.bolts.length - 1; i >= 0; i -= 1) {
      state.bolts[i].life -= step;
      if (state.bolts[i].life <= 0) state.bolts.splice(i, 1);
    }

    if (state.gameOver) return;

    const aimSpeed = 315;
    if (held.left) state.aimX -= aimSpeed * step;
    if (held.right) state.aimX += aimSpeed * step;
    if (held.up) state.aimY -= aimSpeed * step;
    if (held.down) state.aimY += aimSpeed * step;
    state.aimX = clamp(state.aimX, 22, CANVAS_W - 22);
    state.aimY = clamp(state.aimY, HUD_H + 14, PERIMETER_Y - 6);

    state.spawnTimer -= step;
    if (state.spawnTimer <= 0) {
      spawnDrone();
      state.spawnTimer = clamp(1.18 - state.time * 0.015, 0.44, 1.18);
    }

    state.courierTimer -= step;
    if (state.courierTimer <= 0) {
      spawnDrone('courier');
      state.courierTimer = randRange(7.5, 11.5);
    }

    for (let i = state.drones.length - 1; i >= 0; i -= 1) {
      const d = state.drones[i];
      if (d.kind === 'courier') {
        d.x += d.vx * step;
        d.y += d.vy * step + Math.sin(state.time * 6 + d.phase) * 18 * step;
        if (d.x < -36 || d.x > CANVAS_W + 36) {
          state.drones.splice(i, 1);
        }
        continue;
      }

      d.x += (d.vx + Math.sin(state.time * 3.5 + d.phase) * 28) * step;
      d.x = clamp(d.x, 24, CANVAS_W - 24);
      d.y += d.vy * step;

      if (d.y >= PERIMETER_Y) {
        state.drones.splice(i, 1);
        state.lives -= 1;
        state.combo = 1;
        state.breachFlash = 0.35;
        helpers.sfx('playHit');
        spawnParticles(state.particles, d.x, PERIMETER_Y, '#f43f5e', 14, 50, 170);
        spawnPopup(state.popups, d.x, PERIMETER_Y - 18, 'BREACH!', '#f43f5e');

        if (state.lives <= 0) {
          state.lives = 0;
          state.gameOver = true;
          state.best = Math.max(state.best, Math.floor(state.score));
          helpers.setScore(state.score);
          helpers.sfx('playGameOver');
          helpers.setStatus(`Skyline perimeter breached! Final score: ${Math.floor(state.score)}.`);
        }
      }
    }
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    drawCyberSkyline(ctx, state.time * 8, state.time, PERIMETER_Y + 6);

    if (state.breachFlash > 0) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
      ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H - FOOTER_H);
    }

    // Perimeter laser line
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
    ctx.lineWidth = 1.5;
    safeSetLineDash(ctx, [8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, PERIMETER_Y);
    ctx.lineTo(CANVAS_W, PERIMETER_Y);
    ctx.stroke();
    safeSetLineDash(ctx, []);

    // Rooftop parapet
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, PERIMETER_Y + 6, CANVAS_W, CANVAS_H - FOOTER_H - (PERIMETER_Y + 6));
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(0, PERIMETER_Y + 6, CANVAS_W, 2.5);

    // Drones
    for (const d of state.drones) {
      ctx.save();
      if (d.kind === 'courier') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(d.x - 14, d.y);
        ctx.lineTo(d.x, d.y - 9);
        ctx.lineTo(d.x + 14, d.y);
        ctx.lineTo(d.x, d.y + 9);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (d.kind === 'chrome') {
        ctx.fillStyle = d.hp === 2 ? '#94a3b8' : '#475569';
        pathRoundedRect(ctx, d.x - 16, d.y - 11, 32, 22, 6);
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = d.hp === 2 ? '#22d3ee' : '#f43f5e';
        ctx.fillRect(d.x - 8, d.y - 3, 16, 6);
      } else {
        ctx.fillStyle = '#3b0764';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // EMP bolts & shockwaves
    for (const b of state.bolts) {
      const alpha = clamp(b.life / b.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      const midX = (b.x0 + b.x1) * 0.5 + randRange(-10, 10);
      const midY = (b.y0 + b.y1) * 0.5 + randRange(-8, 8);

      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.x0, b.y0);
      ctx.lineTo(midX, midY);
      ctx.lineTo(b.x1, b.y1);
      ctx.stroke();

      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const ringR = (1 - alpha) * 26 + 8;
      ctx.beginPath();
      ctx.arc(b.x1, b.y1, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Turret base & rotating barrel
    const aimAngle = Math.atan2(state.aimY - TURRET_Y, state.aimX - TURRET_X);
    ctx.save();
    ctx.translate(TURRET_X, TURRET_Y);
    ctx.rotate(aimAngle);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, -5, 24, 10);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(16, -3, 10, 6);
    ctx.restore();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(TURRET_X, TURRET_Y + 6, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Reticle
    ctx.save();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(state.aimX, state.aimY, 12, 0, Math.PI * 2);
    ctx.moveTo(state.aimX - 17, state.aimY);
    ctx.lineTo(state.aimX - 7, state.aimY);
    ctx.moveTo(state.aimX + 7, state.aimY);
    ctx.lineTo(state.aimX + 17, state.aimY);
    ctx.moveTo(state.aimX, state.aimY - 17);
    ctx.lineTo(state.aimX, state.aimY - 7);
    ctx.moveTo(state.aimX, state.aimY + 7);
    ctx.lineTo(state.aimX, state.aimY + 17);
    ctx.stroke();
    ctx.restore();

    drawEffects(ctx, state.particles, state.popups);
    drawScanlines(ctx, 0.06);

    const livesStr = '♥'.repeat(state.lives) + '·'.repeat(Math.max(0, 3 - state.lives));
    drawCyberHud(ctx, `SCORE ${Math.floor(state.score)}`, `COMBO x${state.combo}`, `PERIMETER ${livesStr}`, '#a855f7');
    drawCyberFooter(ctx, 'WASD/MOUSE: AIM  |  SPACE/CLICK: EMP  |  GOLD COURIER +75', 'rgba(168, 85, 247, 0.55)');

    if (state.gameOver) {
      drawCyberGameOver(
        ctx,
        'PERIMETER BREACHED',
        Math.floor(state.score),
        state.best,
        'Corporate drones overwhelmed the rooftop.',
        '#a855f7'
      );
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'action') fireEmp();
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    state.aimX = clamp(x, 22, CANVAS_W - 22);
    state.aimY = clamp(y, HUD_H + 14, PERIMETER_Y - 6);
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    state.aimX = clamp(x, 22, CANVAS_W - 22);
    state.aimY = clamp(y, HUD_H + 14, PERIMETER_Y - 6);
    fireEmp();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.drones.length = 0;
    state.bolts.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
  }

  reset();
  return { reset, update, draw, onAction, onPointerDown, onPointerMove, destroy };
}

export const CYBER_GAME_FACTORIES = {
  cyberRunner: createCyberRunnerGame,
  netBreach: createNetBreachGame,
  hoverDrift: createHoverDriftGame,
  droneZap: createDroneZapGame,
};
