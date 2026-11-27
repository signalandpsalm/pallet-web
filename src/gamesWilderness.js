// Wilderness Minigames for PalletWeb (480x360 Canvas)
// Games: Firefly Catcher (fireflyNet), Timber Chopper (logChop), Mushroom Memory (berrySort)

const CANVAS_W = 480;
const CANVAS_H = 360;

export const WILDERNESS_GAMES_META = {
  fireflyNet: {
    id: 'fireflyNet',
    title: 'FIREFLY CATCHER',
    subtitle: 'Whispering Pines Clearing',
    accentColor: '#facc15',
    controlsHint: 'WASD/ARROWS or MOUSE: Move Net  |  SPACE/CLICK: Swing  |  R: Restart',
    description: 'Scoop gold & rainbow fireflies into combo jars while dodging stinging forest hornets across twilight waves.',
  },
  logChop: {
    id: 'logChop',
    title: 'TIMBER CHOPPER',
    subtitle: 'Woodland Reflex Arcade',
    accentColor: '#f97316',
    controlsHint: 'LEFT/RIGHT (A/D) or CLICK SIDE: Chop  |  R: Restart',
    description: 'Chop an endless pine trunk fast, dodge overhanging branches, and keep your combo energy bar charged!',
  },
  berrySort: {
    id: 'berrySort',
    title: 'MUSHROOM MEMORY',
    subtitle: 'Forest Ring Synth Puzzle',
    accentColor: '#ec4899',
    controlsHint: '1-4 / WASD / ARROWS or CLICK: Repeat Ring  |  R: Restart',
    description: 'Watch glowing forest mushrooms sing synth melodies, then repeat escalating patterns for speed bonuses.',
  },
};

// ---------------------------------------------------------------------------
// Shared Canvas & Audio Helpers
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

function playSfx(api, method) {
  if (api && typeof api.sfx === 'function') {
    api.sfx(method);
  }
}

function playSynthNote(api, freq, duration = 0.14, type = 'triangle', gainVal = 0.08) {
  try {
    if (api && api.audio && typeof api.audio.playNote === 'function') {
      api.audio.playNote(freq, duration, type, gainVal);
    }
  } catch {
    // Ignore audio context errors in headless environments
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

function drawOverlayBox(ctx, {
  title,
  subtitle = '',
  scoreLabel = 'SCORE',
  score = null,
  best = null,
  prompt = 'Space / R / Click to Restart',
  accent = '#facc15',
}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 20, 0.8)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bw = 348;
  const bh = score !== null ? 174 : 136;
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
    size: 24,
    align: 'center',
  });

  if (subtitle) {
    drawText(ctx, subtitle, CANVAS_W / 2, by + 56, {
      color: '#cbd5e1',
      size: 13,
      align: 'center',
      bold: false,
    });
  }

  if (score !== null) {
    drawText(ctx, `${scoreLabel}: ${score}    BEST: ${best ?? 0}`, CANVAS_W / 2, by + 90, {
      color: '#facc15',
      size: 15,
      align: 'center',
    });
  }

  const promptY = score !== null ? by + 132 : by + 96;
  drawText(ctx, prompt, CANVAS_W / 2, promptY, {
    color: '#94a3b8',
    size: 12,
    align: 'center',
  });
  ctx.restore();
}

function fillVerticalGradient(ctx, x, y, w, h, stops, fallbackColor) {
  if (typeof ctx.createLinearGradient === 'function') {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = fallbackColor;
  }
  ctx.fillRect(x, y, w, h);
}

// ---------------------------------------------------------------------------
// 1. FIREFLY CATCHER (fireflyNet)
// ---------------------------------------------------------------------------

function createFireflyNetGame(api) {
  const MAX_HEARTS = 3;
  const JAR_TARGET = 6;
  const WAVE_TIME_BASE = 22;
  const NET_SPEED = 265;
  const NET_RADIUS = 34;

  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 73 + 19) % CANVAS_W,
    y: 30 + ((i * 41 + 7) % 145),
    size: i % 5 === 0 ? 2 : 1,
    phase: i * 0.7,
  }));

  const pineSilhouettes = [
    { x: 24, h: 125, w: 48, shade: '#0d1b2a' },
    { x: 74, h: 102, w: 42, shade: '#102232' },
    { x: 138, h: 90, w: 36, shade: '#0d1b2a' },
    { x: 328, h: 96, w: 40, shade: '#102232' },
    { x: 392, h: 118, w: 46, shade: '#0d1b2a' },
    { x: 446, h: 134, w: 52, shade: '#102232' },
  ];

  const state = {
    score: 0,
    hearts: MAX_HEARTS,
    wave: 1,
    waveTimer: WAVE_TIME_BASE,
    jarsFilled: 0,
    jarProgress: 0,
    combo: 0,
    comboTimer: 0,
    time: 0,
    netX: CANVAS_W / 2,
    netY: CANVAS_H / 2 + 12,
    facing: 1,
    swingTimer: 0,
    swingCooldown: 0,
    invulnTimer: 0,
    flashTimer: 0,
    spawnTimer: 0,
    hornetTimer: 2.2,
    fireflies: [],
    hornets: [],
    particles: [],
    popups: [],
    gameOver: false,
    destroyed: false,
  };

  function addPopup(x, y, text, color = '#facc15') {
    state.popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function addBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + randRange(-0.2, 0.2);
      const spd = randRange(45, 130);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: randRange(0.28, 0.55),
        maxLife: 0.55,
        size: randRange(2, 4),
        color,
      });
    }
  }

  function spawnFirefly(forceRainbow = false) {
    const rainbow = forceRainbow || Math.random() < Math.min(0.28, 0.14 + state.wave * 0.02);
    const marginX = 36;
    const x = randRange(marginX, CANVAS_W - marginX);
    const y = randRange(58, CANVAS_H - 64);
    state.fireflies.push({
      x,
      y,
      vx: randRange(-48, 48) * (rainbow ? 1.35 : 1),
      vy: randRange(-36, 36) * (rainbow ? 1.35 : 1),
      phase: randRange(0, Math.PI * 2),
      rainbow,
      radius: rainbow ? 9 : 8,
      ttl: rainbow ? 9.5 : 13,
    });
  }

  function spawnHornet() {
    const fromLeft = Math.random() < 0.5;
    const x = fromLeft ? -18 : CANVAS_W + 18;
    const y = randRange(66, CANVAS_H - 72);
    const speed = randRange(68, 96) + state.wave * 7;
    state.hornets.push({
      x,
      y,
      vx: fromLeft ? speed : -speed,
      vy: randRange(-26, 26),
      phase: randRange(0, Math.PI * 2),
      radius: 11,
    });
  }

  function updateStatus() {
    if (state.gameOver) {
      api.setStatus(`Game Over! Wave ${state.wave} | Jars: ${state.jarsFilled} | Score: ${state.score}`);
      return;
    }
    const mult = 1 + Math.min(4, Math.floor(state.combo / 3));
    api.setStatus(
      `Wave ${state.wave} | Jar ${state.jarProgress}/${JAR_TARGET} | Combo x${mult} | ${Math.ceil(state.waveTimer)}s`
    );
  }

  function reset() {
    state.score = 0;
    state.hearts = MAX_HEARTS;
    state.wave = 1;
    state.waveTimer = WAVE_TIME_BASE;
    state.jarsFilled = 0;
    state.jarProgress = 0;
    state.combo = 0;
    state.comboTimer = 0;
    state.time = 0;
    state.netX = CANVAS_W / 2;
    state.netY = CANVAS_H / 2 + 12;
    state.facing = 1;
    state.swingTimer = 0;
    state.swingCooldown = 0;
    state.invulnTimer = 0;
    state.flashTimer = 0;
    state.spawnTimer = 0.4;
    state.hornetTimer = 2.0;
    state.fireflies = [];
    state.hornets = [];
    state.particles = [];
    state.popups = [];
    state.gameOver = false;

    for (let i = 0; i < 6; i++) {
      spawnFirefly(i === 0);
    }
    api.setScore(0);
    updateStatus();
  }

  function damagePlayer(hitX, hitY) {
    if (state.invulnTimer > 0 || state.gameOver) return;
    state.hearts -= 1;
    state.invulnTimer = 1.15;
    state.flashTimer = 0.28;
    state.combo = 0;
    state.comboTimer = 0;
    addBurst(hitX, hitY, '#ef4444', 14);
    addPopup(hitX, hitY - 12, 'STUNG!', '#ef4444');
    playSfx(api, 'playHit');

    if (state.hearts <= 0) {
      state.hearts = 0;
      state.gameOver = true;
      playSfx(api, 'playGameOver');
    }
    updateStatus();
  }

  function completeJar() {
    state.jarsFilled += 1;
    state.jarProgress = 0;
    const waveBonus = 50 * state.wave;
    const timeBonus = Math.max(0, Math.ceil(state.waveTimer)) * 4;
    const total = waveBonus + timeBonus;
    state.score += total;
    api.setScore(state.score);
    playSfx(api, 'playWin');
    addBurst(state.netX, state.netY, '#facc15', 18);
    addPopup(CANVAS_W / 2, 110, `JAR FULL! +${total} (TIME +${timeBonus})`, '#4ade80');
    state.wave += 1;
    state.waveTimer = Math.max(14, WAVE_TIME_BASE - state.wave * 0.7);
    // Spawn fresh fireflies for new wave
    for (let i = 0; i < 3; i++) {
      spawnFirefly(i === 0);
    }
    updateStatus();
  }

  function performSwing() {
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.swingCooldown > 0) return;
    state.swingTimer = 0.22;
    state.swingCooldown = 0.24;
    playSfx(api, 'playBubblePop');

    // Check hornet hit first
    for (let i = state.hornets.length - 1; i >= 0; i--) {
      const h = state.hornets[i];
      if (dist(state.netX, state.netY, h.x, h.y) <= NET_RADIUS + h.radius - 4) {
        damagePlayer(h.x, h.y);
        state.hornets.splice(i, 1);
        return;
      }
    }

    // Scoop fireflies inside net reach
    let caughtAny = false;
    for (let i = state.fireflies.length - 1; i >= 0; i--) {
      const f = state.fireflies[i];
      if (dist(state.netX, state.netY, f.x, f.y) <= NET_RADIUS + f.radius) {
        caughtAny = true;
        state.combo += 1;
        state.comboTimer = 3.6;
        const mult = 1 + Math.min(4, Math.floor(state.combo / 3));
        const pts = (f.rainbow ? 35 : 10) * mult;
        state.score += pts;
        state.jarProgress += f.rainbow ? 2 : 1;
        addBurst(f.x, f.y, f.rainbow ? '#ec4899' : '#facc15', f.rainbow ? 14 : 9);
        addPopup(
          f.x,
          f.y - 8,
          f.rainbow ? `RAINBOW +${pts}!` : `+${pts}`,
          f.rainbow ? '#f472b6' : '#fef08a'
        );
        state.fireflies.splice(i, 1);
      }
    }

    if (caughtAny) {
      api.setScore(state.score);
      playSfx(api, 'playPickup');
      if (state.jarProgress >= JAR_TARGET) {
        completeJar();
      } else {
        updateStatus();
      }
    }
  }

  function update(dt, held) {
    if (state.destroyed || state.gameOver) return;
    state.time += dt;

    if (state.swingTimer > 0) state.swingTimer = Math.max(0, state.swingTimer - dt);
    if (state.swingCooldown > 0) state.swingCooldown = Math.max(0, state.swingCooldown - dt);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - dt);

    if (state.combo > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        state.comboTimer = 0;
        updateStatus();
      }
    }

    // Move net via held directional input
    let dx = 0;
    let dy = 0;
    if (held?.left) dx -= 1;
    if (held?.right) dx += 1;
    if (held?.up) dy -= 1;
    if (held?.down) dy += 1;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      state.netX = clamp(state.netX + (dx / len) * NET_SPEED * dt, 24, CANVAS_W - 24);
      state.netY = clamp(state.netY + (dy / len) * NET_SPEED * dt, 46, CANVAS_H - 36);
      if (dx !== 0) state.facing = dx > 0 ? 1 : -1;
    }

    // Wave countdown
    state.waveTimer -= dt;
    if (state.waveTimer <= 0) {
      state.wave += 1;
      state.waveTimer = Math.max(14, WAVE_TIME_BASE - state.wave * 0.7);
      addPopup(CANVAS_W / 2, 110, `WAVE ${state.wave}`, '#38bdf8');
      updateStatus();
    }

    // Spawn fireflies
    state.spawnTimer -= dt;
    const maxFireflies = Math.min(11, 6 + state.wave);
    if (state.spawnTimer <= 0 && state.fireflies.length < maxFireflies) {
      spawnFirefly();
      state.spawnTimer = Math.max(0.45, 1.15 - state.wave * 0.06);
    }

    // Spawn hornets
    state.hornetTimer -= dt;
    const maxHornets = Math.min(5, 1 + Math.floor((state.wave + 1) / 2));
    if (state.hornetTimer <= 0 && state.hornets.length < maxHornets) {
      spawnHornet();
      state.hornetTimer = Math.max(1.3, 3.2 - state.wave * 0.22);
    }

    // Update fireflies
    for (let i = state.fireflies.length - 1; i >= 0; i--) {
      const f = state.fireflies[i];
      f.phase += dt * (f.rainbow ? 6 : 3.4);
      f.x += f.vx * dt + Math.cos(f.phase) * 18 * dt;
      f.y += f.vy * dt + Math.sin(f.phase * 1.3) * 16 * dt;
      if (f.x < 24 || f.x > CANVAS_W - 24) {
        f.vx *= -1;
        f.x = clamp(f.x, 24, CANVAS_W - 24);
      }
      if (f.y < 54 || f.y > CANVAS_H - 54) {
        f.vy *= -1;
        f.y = clamp(f.y, 54, CANVAS_H - 54);
      }
      f.ttl -= dt;
      if (f.ttl <= 0) {
        state.fireflies.splice(i, 1);
      }
    }

    // Update hornets
    for (let i = state.hornets.length - 1; i >= 0; i--) {
      const h = state.hornets[i];
      h.phase += dt * 10;
      h.x += h.vx * dt;
      h.y += h.vy * dt + Math.sin(h.phase * 0.5) * 28 * dt;
      if (h.y < 54 || h.y > CANVAS_H - 54) {
        h.vy *= -1;
        h.y = clamp(h.y, 54, CANVAS_H - 54);
      }
      if (dist(state.netX, state.netY, h.x, h.y) <= 18) {
        damagePlayer(h.x, h.y);
        state.hornets.splice(i, 1);
        continue;
      }
      if (h.x < -36 || h.x > CANVAS_W + 36) {
        state.hornets.splice(i, 1);
      }
    }

    // Particles & popups
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 26 * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  function drawPine(ctx, x, h, w, shade) {
    const baseY = CANVAS_H - 36;
    ctx.fillStyle = shade;
    for (let tier = 0; tier < 3; tier++) {
      const ty = baseY - h + tier * (h * 0.25);
      const tw = w * (0.45 + tier * 0.28);
      const th = h * 0.42;
      ctx.beginPath();
      ctx.moveTo(x, ty);
      ctx.lineTo(x - tw / 2, ty + th);
      ctx.lineTo(x + tw / 2, ty + th);
      ctx.closePath();
      ctx.fill();
    }
  }

  function draw(ctx) {
    // Twilight clearing sky
    fillVerticalGradient(
      ctx,
      0,
      0,
      CANVAS_W,
      CANVAS_H,
      [
        [0, '#070b1a'],
        [0.62, '#14203b'],
        [1, '#1b3136'],
      ],
      '#0c1326'
    );

    // Stars
    for (const s of stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.4 + s.phase);
      ctx.fillStyle = `rgba(248, 250, 252, ${twinkle.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    // Crescent moon
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(414, 68, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1326';
    ctx.beginPath();
    ctx.arc(420, 64, 13, 0, Math.PI * 2);
    ctx.fill();

    // Pine silhouettes
    for (const p of pineSilhouettes) {
      drawPine(ctx, p.x, p.h, p.w, p.shade);
    }

    // Clearing ground
    ctx.fillStyle = '#132a24';
    ctx.fillRect(0, CANVAS_H - 38, CANVAS_W, 38);
    ctx.fillStyle = '#1f4438';
    ctx.fillRect(0, CANVAS_H - 38, CANVAS_W, 5);

    // Fireflies
    for (const f of state.fireflies) {
      const pulse = 0.65 + 0.35 * Math.sin(f.phase * 2);
      const hue = (state.time * 220 + f.phase * 60) % 360;
      const coreColor = f.rainbow ? `hsl(${hue.toFixed(0)}, 95%, 68%)` : '#fde047';
      const glowColor = f.rainbow
        ? `hsla(${hue.toFixed(0)}, 95%, 65%, ${(0.28 * pulse).toFixed(2)})`
        : `rgba(250, 204, 21, ${(0.28 * pulse).toFixed(2)})`;

      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius * (1.8 + pulse * 0.5), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.rainbow ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();

      // Tiny flutter wings
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      const wingY = f.y - 3 + Math.sin(state.time * 26 + f.phase) * 2;
      ctx.fillRect(f.x - 5, wingY, 3, 2);
      ctx.fillRect(f.x + 2, wingY, 3, 2);
    }

    // Forest hornets
    for (const h of state.hornets) {
      const dir = h.vx >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(dir, 1);

      // Warning aura
      ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // Wings
      ctx.fillStyle = 'rgba(226, 232, 240, 0.8)';
      const flap = Math.sin(state.time * 38 + h.phase) * 3;
      ctx.fillRect(-5, -9 + flap, 8, 5);

      // Body stripes
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-9, -4, 16, 8);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(-5, -4, 3, 8);
      ctx.fillRect(1, -4, 3, 8);

      // Stinger + eye
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-13, -1, 4, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(5, -2, 2, 2);
      ctx.restore();
    }

    // Particles
    for (const p of state.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Glowing net cursor
    const blinking = state.invulnTimer > 0 && Math.floor(state.time * 16) % 2 === 0;
    if (!blinking) {
      ctx.save();
      ctx.translate(state.netX, state.netY);
      const swingProg = state.swingTimer > 0 ? state.swingTimer / 0.22 : 0;
      const rot = swingProg * 0.55 * state.facing;
      ctx.rotate(rot);

      // Swing reach ring
      if (state.swingTimer > 0) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${(swingProg * 0.8).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, NET_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, NET_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Handle
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(-10 * state.facing, 34);
      ctx.stroke();

      // Net mesh & rim
      ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Popups
    for (const pop of state.popups) {
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        size: 12,
        align: 'center',
      });
    }
    ctx.globalAlpha = 1;

    // Hurt flash
    if (state.flashTimer > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(state.flashTimer * 0.9).toFixed(2)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Top HUD
    ctx.fillStyle = 'rgba(6, 10, 20, 0.72)';
    ctx.fillRect(0, 0, CANVAS_W, 34);
    for (let i = 0; i < MAX_HEARTS; i++) {
      drawHeart(ctx, 12 + i * 18, 10, i < state.hearts ? '#ef4444' : '#334155', 2);
    }
    drawText(ctx, `WAVE ${state.wave}`, 82, 10, { color: '#38bdf8', size: 13 });
    drawText(ctx, `TIME ${Math.ceil(state.waveTimer)}s`, 162, 10, { color: '#cbd5e1', size: 13 });
    const mult = 1 + Math.min(4, Math.floor(state.combo / 3));
    drawText(ctx, `x${mult}`, 250, 10, { color: mult > 1 ? '#f472b6' : '#64748b', size: 13 });
    drawText(ctx, `SCORE ${state.score}`, CANVAS_W - 12, 10, {
      color: '#facc15',
      size: 13,
      align: 'right',
    });

    // Bottom combo jar bar
    drawText(ctx, `JARS ${state.jarsFilled}`, 14, CANVAS_H - 25, { color: '#fef08a', size: 12 });
    const jarX = 88;
    const jarY = CANVAS_H - 24;
    const jarW = 140;
    const jarH = 12;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(jarX, jarY, jarW, jarH);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(jarX + 2, jarY + 2, ((jarW - 4) * clamp(state.jarProgress, 0, JAR_TARGET)) / JAR_TARGET, jarH - 4);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(jarX, jarY, jarW, jarH);
    drawText(ctx, `${state.jarProgress}/${JAR_TARGET} FIREFLIES`, jarX + jarW + 10, CANVAS_H - 24, {
      color: '#cbd5e1',
      size: 11,
      bold: false,
    });

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'SWARMED!',
        subtitle: `Reached Wave ${state.wave}  |  Jars Filled: ${state.jarsFilled}`,
        score: state.score,
        best: api.getBest(),
        accent: '#facc15',
      });
    }

    drawScanlines(ctx, 0.06);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (action === 'action') {
      performSwing();
    }
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    if (e.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    return false;
  }

  function onPointerMove(x, y) {
    if (state.destroyed || state.gameOver) return;
    const prevX = state.netX;
    state.netX = clamp(x, 24, CANVAS_W - 24);
    state.netY = clamp(y, 46, CANVAS_H - 36);
    if (Math.abs(state.netX - prevX) > 1) {
      state.facing = state.netX >= prevX ? 1 : -1;
    }
  }

  function onPointerDown(x, y) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    onPointerMove(x, y);
    performSwing();
  }

  function onPointerUp() {
    // No-op (required interface hook)
  }

  function destroy() {
    state.destroyed = true;
    state.fireflies = [];
    state.hornets = [];
    state.particles = [];
    state.popups = [];
  }

  reset();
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

// ---------------------------------------------------------------------------
// 2. TIMBER CHOPPER (logChop)
// ---------------------------------------------------------------------------

function createLogChopGame(api) {
  const TRUNK_X = CANVAS_W / 2;
  const TRUNK_W = 64;
  const SEG_H = 40;
  const BASE_Y = CANVAS_H - 44;
  const VISIBLE_SEGMENTS = 9;

  const state = {
    score: 0,
    chops: 0,
    combo: 0,
    energy: 100,
    hasStarted: false,
    side: 'left',
    segments: [],
    chips: [],
    popups: [],
    chopAnim: 0,
    bonkSide: null,
    time: 0,
    gameOver: false,
    gameOverReason: '',
    destroyed: false,
  };

  function nextBranch(prevBranch) {
    const roll = Math.random();
    if (prevBranch === 'left') {
      return roll < 0.56 ? 'none' : 'left';
    }
    if (prevBranch === 'right') {
      return roll < 0.56 ? 'none' : 'right';
    }
    if (roll < 0.44) return 'none';
    return roll < 0.72 ? 'left' : 'right';
  }

  function buildInitialTrunk() {
    state.segments = [{ branch: 'none', variant: 0 }, { branch: 'none', variant: 1 }];
    for (let i = 2; i < VISIBLE_SEGMENTS; i++) {
      const prev = state.segments[i - 1].branch;
      state.segments.push({ branch: nextBranch(prev), variant: i % 3 });
    }
  }

  function updateStatus() {
    if (state.gameOver) {
      api.setStatus(`TIMBER! ${state.gameOverReason} | Chops: ${state.chops} | Score: ${state.score}`);
      return;
    }
    api.setStatus(`Chops: ${state.chops} | Combo: ${state.combo} | Energy: ${Math.ceil(state.energy)}%`);
  }

  function reset() {
    state.score = 0;
    state.chops = 0;
    state.combo = 0;
    state.energy = 100;
    state.hasStarted = false;
    state.side = 'left';
    state.chips = [];
    state.popups = [];
    state.chopAnim = 0;
    state.bonkSide = null;
    state.time = 0;
    state.gameOver = false;
    state.gameOverReason = '';
    buildInitialTrunk();
    api.setScore(0);
    updateStatus();
  }

  function spawnFlyingLog(fromSide) {
    const dir = fromSide === 'left' ? 1 : -1;
    state.chips.push({
      x: TRUNK_X,
      y: BASE_Y - SEG_H / 2,
      vx: dir * randRange(190, 260),
      vy: randRange(-140, -70),
      rot: 0,
      vrot: dir * randRange(6, 11),
      life: 0.75,
      isLog: true,
    });
    for (let i = 0; i < 6; i++) {
      state.chips.push({
        x: TRUNK_X + (fromSide === 'left' ? -22 : 22),
        y: BASE_Y - 16,
        vx: dir * randRange(80, 210),
        vy: randRange(-170, -30),
        rot: 0,
        vrot: randRange(-8, 8),
        life: 0.45,
        isLog: false,
      });
    }
  }

  function triggerGameOver(reason) {
    state.gameOver = true;
    state.gameOverReason = reason;
    playSfx(api, 'playHit');
    playSfx(api, 'playGameOver');
    updateStatus();
  }

  function chop(chosenSide) {
    if (state.destroyed || state.gameOver) return;
    state.side = chosenSide;
    state.hasStarted = true;
    state.chopAnim = 0.14;

    // 1. Check current bottom segment branch before chopping
    if (state.segments[0] && state.segments[0].branch === chosenSide) {
      state.bonkSide = chosenSide;
      triggerGameOver('BONKED BY A BRANCH!');
      return;
    }

    // 2. Chop bottom segment & shift trunk down
    spawnFlyingLog(chosenSide);
    state.segments.shift();
    const topPrev = state.segments[state.segments.length - 1]?.branch || 'none';
    state.segments.push({
      branch: nextBranch(topPrev),
      variant: (state.chops + state.segments.length) % 3,
    });

    // 3. Check newly dropped bottom segment branch
    if (state.segments[0] && state.segments[0].branch === chosenSide) {
      state.bonkSide = chosenSide;
      triggerGameOver('BONKED BY A BRANCH!');
      return;
    }

    // 4. Safe chop: score immediately!
    state.chops += 1;
    state.combo += 1;
    const pts = 10 + Math.min(20, Math.floor(state.combo / 5) * 2);
    state.score += pts;
    state.energy = clamp(state.energy + 13, 0, 100);
    api.setScore(state.score);

    state.popups.push({
      x: TRUNK_X + (chosenSide === 'left' ? -56 : 56),
      y: BASE_Y - 58,
      text: `+${pts}`,
      color: state.combo >= 15 ? '#facc15' : '#fdba74',
      life: 0.65,
      maxLife: 0.65,
    });

    if (state.chops % 10 === 0) {
      playSfx(api, 'playPickup');
    } else {
      playSfx(api, 'playStep');
    }
    updateStatus();
  }

  function update(dt) {
    if (state.destroyed) return;
    state.time += dt;
    if (state.chopAnim > 0) state.chopAnim = Math.max(0, state.chopAnim - dt);

    for (let i = state.chips.length - 1; i >= 0; i--) {
      const c = state.chips[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 460 * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) state.chips.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const p = state.popups[i];
      p.y -= 28 * dt;
      p.life -= dt;
      if (p.life <= 0) state.popups.splice(i, 1);
    }

    if (state.gameOver || !state.hasStarted) return;

    const drainRate = 13 + Math.min(26, state.chops * 0.28);
    state.energy -= drainRate * dt;
    if (state.energy <= 0) {
      state.energy = 0;
      triggerGameOver('OUT OF ENERGY!');
    }
  }

  function drawLumberjack(ctx) {
    const px = state.side === 'left' ? TRUNK_X - TRUNK_W / 2 - 28 : TRUNK_X + TRUNK_W / 2 + 28;
    const py = BASE_Y;
    const facing = state.side === 'left' ? 1 : -1;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(facing, 1);

    // Boots
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-10, -8, 8, 8);
    ctx.fillRect(2, -8, 8, 8);

    // Jeans
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-9, -22, 18, 14);

    // Plaid jacket
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-11, -40, 22, 18);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-11, -34, 22, 3);
    ctx.fillRect(-3, -40, 4, 18);

    // Head & beanie
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-7, -52, 14, 12);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-8, -58, 16, 7);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2, -48, 2, 2);

    // Axe swing
    const swing = state.chopAnim > 0 ? 1 : 0;
    ctx.save();
    ctx.translate(8, -30);
    ctx.rotate(swing ? 0.85 : -0.55);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, -18, 4, 22);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(2, -20, 10, 8);
    ctx.restore();

    ctx.restore();
  }

  function draw(ctx) {
    // Woodland sunset sky
    fillVerticalGradient(
      ctx,
      0,
      0,
      CANVAS_W,
      CANVAS_H,
      [
        [0, '#172554'],
        [0.55, '#1e3a5f'],
        [1, '#14532d'],
      ],
      '#1e293b'
    );

    // Distant pine mountains
    ctx.fillStyle = '#0f2922';
    for (let x = 20; x < CANVAS_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 150);
      ctx.lineTo(x - 36, 270);
      ctx.lineTo(x + 36, 270);
      ctx.closePath();
      ctx.fill();
    }

    // Ground & stump pedestal
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, BASE_Y, CANVAS_W, CANVAS_H - BASE_Y);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, BASE_Y, CANVAS_W, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(TRUNK_X - TRUNK_W / 2 - 6, BASE_Y, TRUNK_W + 12, 14);

    // Trunk & branches
    for (let i = 0; i < state.segments.length; i++) {
      const seg = state.segments[i];
      const sy = BASE_Y - (i + 1) * SEG_H;
      if (sy + SEG_H < 0) continue;

      // Trunk bark
      ctx.fillStyle = i % 2 === 0 ? '#78350f' : '#6b2f0c';
      ctx.fillRect(TRUNK_X - TRUNK_W / 2, sy, TRUNK_W, SEG_H);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(TRUNK_X - TRUNK_W / 2 + 6, sy + 4, 8, SEG_H - 8);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(TRUNK_X + TRUNK_W / 2 - 10, sy, 10, SEG_H);

      // Overhanging pine branch
      if (seg.branch !== 'none') {
        const isLeft = seg.branch === 'left';
        const bx = isLeft ? TRUNK_X - TRUNK_W / 2 - 68 : TRUNK_X + TRUNK_W / 2;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(bx, sy + 14, 68, 10);
        // Pine needles
        ctx.fillStyle = '#15803d';
        ctx.fillRect(bx - 6, sy + 6, 74, 12);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(bx - 2, sy + 8, 66, 6);
      }
    }

    // Flying chopped logs & wood chips
    for (const c of state.chips) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      if (c.isLog) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-TRUNK_W / 2, -14, TRUNK_W, 28);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-TRUNK_W / 2 + 4, -10, TRUNK_W - 8, 6);
      } else {
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-4, -3, 8, 6);
      }
      ctx.restore();
    }

    drawLumberjack(ctx);

    // Tap zone hints before first chop
    if (!state.hasStarted && !state.gameOver) {
      drawText(ctx, '< CHOP LEFT', 96, 200, { color: '#fdba74', size: 13, align: 'center' });
      drawText(ctx, 'CHOP RIGHT >', CANVAS_W - 96, 200, { color: '#fdba74', size: 13, align: 'center' });
    }

    // Popups
    for (const p of state.popups) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      drawText(ctx, p.text, p.x, p.y, { color: p.color, size: 14, align: 'center' });
    }
    ctx.globalAlpha = 1;

    // Top HUD & draining energy bar
    ctx.fillStyle = 'rgba(6, 10, 20, 0.74)';
    ctx.fillRect(0, 0, CANVAS_W, 38);

    drawText(ctx, `CHOPS ${state.chops}`, 12, 11, { color: '#fdba74', size: 13 });
    drawText(ctx, `COMBO ${state.combo}`, 108, 11, { color: '#facc15', size: 13 });

    const barX = 196;
    const barY = 11;
    const barW = 148;
    const barH = 14;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(barX, barY, barW, barH);
    const ratio = clamp(state.energy / 100, 0, 1);
    ctx.fillStyle = ratio > 0.35 ? '#f97316' : '#ef4444';
    ctx.fillRect(barX + 2, barY + 2, (barW - 4) * ratio, barH - 4);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    drawText(ctx, `SCORE ${state.score}`, CANVAS_W - 12, 11, {
      color: '#facc15',
      size: 13,
      align: 'right',
    });

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'TIMBER!',
        subtitle: `${state.gameOverReason}  (${state.chops} Chops)`,
        score: state.score,
        best: api.getBest(),
        accent: '#f97316',
      });
    }

    drawScanlines(ctx, 0.06);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (state.gameOver) {
      if (action === 'action') {
        reset();
      }
      return;
    }
    if (action === 'left') {
      chop('left');
    } else if (action === 'right') {
      chop('right');
    }
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    if (e.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    chop(x < CANVAS_W / 2 ? 'left' : 'right');
  }

  function onPointerMove() {
    // No-op (required interface hook)
  }

  function onPointerUp() {
    // No-op (required interface hook)
  }

  function destroy() {
    state.destroyed = true;
    state.segments = [];
    state.chips = [];
    state.popups = [];
  }

  reset();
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

// ---------------------------------------------------------------------------
// 3. MUSHROOM MEMORY (berrySort)
// ---------------------------------------------------------------------------

function createBerrySortGame(api) {
  const MUSHROOMS = [
    {
      idx: 0,
      label: '1',
      dirHint: 'W / UP',
      x: CANVAS_W / 2,
      y: 108,
      cap: '#ec4899',
      glow: '#f9a8d4',
      spots: '#fdf2f8',
      freq: 587.33,
    },
    {
      idx: 1,
      label: '2',
      dirHint: 'D / RIGHT',
      x: CANVAS_W / 2 + 114,
      y: 192,
      cap: '#38bdf8',
      glow: '#bae6fd',
      spots: '#f0f9ff',
      freq: 523.25,
    },
    {
      idx: 2,
      label: '3',
      dirHint: 'S / DOWN',
      x: CANVAS_W / 2,
      y: 274,
      cap: '#facc15',
      glow: '#fef08a',
      spots: '#fefce8',
      freq: 440.0,
    },
    {
      idx: 3,
      label: '4',
      dirHint: 'A / LEFT',
      x: CANVAS_W / 2 - 114,
      y: 192,
      cap: '#4ade80',
      glow: '#bbf7d0',
      spots: '#f0fdf4',
      freq: 392.0,
    },
  ];

  const state = {
    score: 0,
    round: 1,
    phase: 'WATCH', // 'WATCH' | 'INPUT' | 'ROUND_CLEAR' | 'GAME_OVER'
    sequence: [],
    watchIndex: 0,
    watchTimer: 0,
    watchLit: -1,
    inputIndex: 0,
    inputTimer: 0,
    roundClearTimer: 0,
    padFlash: [0, 0, 0, 0],
    hoverPad: -1,
    particles: [],
    popups: [],
    time: 0,
    gameOver: false,
    destroyed: false,
  };

  function emitSpores(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + randRange(-0.2, 0.2);
      const spd = randRange(35, 95);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: randRange(0.3, 0.6),
        maxLife: 0.6,
        color,
      });
    }
  }

  function updateStatus() {
    if (state.gameOver) {
      api.setStatus(`Wrong Note! Round ${state.round} | Score: ${state.score}`);
      return;
    }
    if (state.phase === 'WATCH') {
      api.setStatus(`Round ${state.round} | Listen closely (${state.sequence.length} notes)...`);
    } else if (state.phase === 'INPUT') {
      api.setStatus(
        `Round ${state.round} | Your turn: ${state.inputIndex}/${state.sequence.length}`
      );
    } else if (state.phase === 'ROUND_CLEAR') {
      api.setStatus(`Round ${state.round} Cleared! Get ready...`);
    }
  }

  function stepDurationForRound(round) {
    return Math.max(0.28, 0.56 - (round - 1) * 0.03);
  }

  function startWatchPhase() {
    state.phase = 'WATCH';
    state.watchIndex = 0;
    state.watchLit = -1;
    state.watchTimer = 0.35;
    updateStatus();
  }

  function reset() {
    state.score = 0;
    state.round = 1;
    state.sequence = [randInt(0, 3), randInt(0, 3)];
    state.inputIndex = 0;
    state.inputTimer = 0;
    state.roundClearTimer = 0;
    state.padFlash = [0, 0, 0, 0];
    state.particles = [];
    state.popups = [];
    state.time = 0;
    state.gameOver = false;
    api.setScore(0);
    startWatchPhase();
  }

  function triggerNote(idx, duration = 0.24) {
    const m = MUSHROOMS[idx];
    if (!m) return;
    state.padFlash[idx] = duration;
    emitSpores(m.x, m.y - 8, m.glow, 8);
    playSynthNote(api, m.freq, Math.min(0.22, duration), 'triangle', 0.08);
  }

  function pressPad(idx) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    if (state.phase !== 'INPUT') return;
    const m = MUSHROOMS[idx];
    if (!m) return;

    const expected = state.sequence[state.inputIndex];
    if (idx === expected) {
      triggerNote(idx, 0.24);
      const notePts = 10 * state.round;
      state.score += notePts;
      state.inputIndex += 1;
      api.setScore(state.score);

      if (state.inputIndex >= state.sequence.length) {
        const parTime = state.sequence.length * 1.15;
        const speedBonus = Math.max(0, Math.round((parTime - state.inputTimer) * 10));
        const roundBonus = 25 * state.round;
        const bonusTotal = roundBonus + speedBonus;
        state.score += bonusTotal;
        api.setScore(state.score);
        playSfx(api, 'playWin');
        state.popups.push({
          x: CANVAS_W / 2,
          y: 192,
          text: `ROUND CLEAR! +${bonusTotal}`,
          color: '#facc15',
          life: 0.9,
          maxLife: 0.9,
        });
        state.phase = 'ROUND_CLEAR';
        state.roundClearTimer = 0.72;
      }
      updateStatus();
    } else {
      state.padFlash[idx] = 0.4;
      playSynthNote(api, 138.59, 0.28, 'sawtooth', 0.07);
      playSfx(api, 'playGameOver');
      emitSpores(m.x, m.y, '#ef4444', 14);
      state.gameOver = true;
      state.phase = 'GAME_OVER';
      updateStatus();
    }
  }

  function update(dt) {
    if (state.destroyed) return;
    state.time += dt;

    for (let i = 0; i < 4; i++) {
      if (state.padFlash[i] > 0) {
        state.padFlash[i] = Math.max(0, state.padFlash[i] - dt);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 24 * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.gameOver) return;

    if (state.phase === 'WATCH') {
      state.watchTimer -= dt;
      if (state.watchTimer <= 0) {
        if (state.watchLit !== -1) {
          // Gap between notes
          state.watchLit = -1;
          state.watchIndex += 1;
          if (state.watchIndex >= state.sequence.length) {
            state.phase = 'INPUT';
            state.inputIndex = 0;
            state.inputTimer = 0;
            updateStatus();
            return;
          }
          state.watchTimer = stepDurationForRound(state.round) * 0.34;
        } else {
          // Light next note in sequence
          const nextIdx = state.sequence[state.watchIndex];
          const dur = stepDurationForRound(state.round);
          state.watchLit = nextIdx;
          state.watchTimer = dur;
          triggerNote(nextIdx, dur);
        }
      }
    } else if (state.phase === 'INPUT') {
      state.inputTimer += dt;
    } else if (state.phase === 'ROUND_CLEAR') {
      state.roundClearTimer -= dt;
      if (state.roundClearTimer <= 0) {
        state.round += 1;
        state.sequence.push(randInt(0, 3));
        startWatchPhase();
      }
    }
  }

  function drawMushroom(ctx, m) {
    const lit = state.padFlash[m.idx] > 0;
    const hovered = state.hoverPad === m.idx && state.phase === 'INPUT';
    const scale = lit ? 1.12 : hovered ? 1.05 : 1.0;

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.scale(scale, scale);

    if (lit || hovered) {
      ctx.fillStyle = lit ? m.glow : 'rgba(248, 250, 252, 0.16)';
      ctx.globalAlpha = lit ? 0.42 : 0.25;
      ctx.beginPath();
      ctx.arc(0, -4, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Stem
    ctx.fillStyle = lit ? '#fefce8' : '#cbd5e1';
    ctx.fillRect(-10, 0, 20, 22);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-10, 0, 5, 22);

    // Cap dome
    ctx.fillStyle = m.cap;
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    // Glowing cap rim when lit
    ctx.strokeStyle = lit ? '#ffffff' : hovered ? m.glow : '#1e293b';
    ctx.lineWidth = lit ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI, 0);
    ctx.closePath();
    ctx.stroke();

    // Spots
    ctx.fillStyle = m.spots;
    ctx.beginPath();
    ctx.arc(-11, -11, 4, 0, Math.PI * 2);
    ctx.arc(9, -15, 3.5, 0, Math.PI * 2);
    ctx.arc(15, -6, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Key label
    drawText(ctx, m.label, 0, 5, {
      color: '#0f172a',
      shadow: null,
      size: 13,
      align: 'center',
    });
    drawText(ctx, m.dirHint, 0, 28, {
      color: lit ? '#f8fafc' : '#94a3b8',
      size: 10,
      align: 'center',
      bold: false,
    });

    ctx.restore();
  }

  function draw(ctx) {
    // Mystical forest ring clearing
    fillVerticalGradient(
      ctx,
      0,
      0,
      CANVAS_W,
      CANVAS_H,
      [
        [0, '#090919'],
        [0.5, '#191433'],
        [1, '#0f2726'],
      ],
      '#111329'
    );

    // Enchanted ring circle on moss floor
    ctx.save();
    ctx.strokeStyle = state.phase === 'INPUT' ? 'rgba(236, 72, 153, 0.38)' : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2, 192, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2, 192, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Center phase indicator
    const centerMsg =
      state.phase === 'WATCH'
        ? 'LISTEN'
        : state.phase === 'INPUT'
          ? `${state.inputIndex}/${state.sequence.length}`
          : state.phase === 'ROUND_CLEAR'
            ? 'NICE!'
            : 'OOPS';
    const centerColor =
      state.phase === 'WATCH' ? '#38bdf8' : state.phase === 'INPUT' ? '#ec4899' : '#facc15';
    drawText(ctx, centerMsg, CANVAS_W / 2, 184, {
      color: centerColor,
      size: 16,
      align: 'center',
    });

    // Mushrooms
    for (const m of MUSHROOMS) {
      drawMushroom(ctx, m);
    }

    // Spore particles
    for (const p of state.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    // Popups
    for (const pop of state.popups) {
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, { color: pop.color, size: 15, align: 'center' });
    }
    ctx.globalAlpha = 1;

    // Top HUD
    ctx.fillStyle = 'rgba(6, 10, 20, 0.74)';
    ctx.fillRect(0, 0, CANVAS_W, 34);
    drawText(ctx, `ROUND ${state.round}`, 14, 10, { color: '#ec4899', size: 13 });
    drawText(ctx, `LEN ${state.sequence.length}`, 124, 10, { color: '#cbd5e1', size: 13 });
    drawText(ctx, `SCORE ${state.score}`, CANVAS_W - 14, 10, {
      color: '#facc15',
      size: 13,
      align: 'right',
    });

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'WRONG NOTE!',
        subtitle: `Reached Round ${state.round} (${state.sequence.length}-Note Song)`,
        score: state.score,
        best: api.getBest(),
        accent: '#ec4899',
      });
    }

    drawScanlines(ctx, 0.06);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'up') pressPad(0);
    else if (action === 'right') pressPad(1);
    else if (action === 'down') pressPad(2);
    else if (action === 'left') pressPad(3);
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    if (e.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    if (e.code === 'Digit1' || e.code === 'Numpad1' || e.key === '1') {
      e.preventDefault?.();
      pressPad(0);
      return true;
    }
    if (e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '2') {
      e.preventDefault?.();
      pressPad(1);
      return true;
    }
    if (e.code === 'Digit3' || e.code === 'Numpad3' || e.key === '3') {
      e.preventDefault?.();
      pressPad(2);
      return true;
    }
    if (e.code === 'Digit4' || e.code === 'Numpad4' || e.key === '4') {
      e.preventDefault?.();
      pressPad(3);
      return true;
    }
    return false;
  }

  function findPadAt(x, y) {
    let bestIdx = -1;
    let bestD = 52;
    for (const m of MUSHROOMS) {
      const d = dist(x, y, m.x, m.y);
      if (d <= bestD) {
        bestD = d;
        bestIdx = m.idx;
      }
    }
    return bestIdx;
  }

  function onPointerMove(x, y) {
    if (state.destroyed) return;
    state.hoverPad = findPadAt(x, y);
  }

  function onPointerDown(x, y) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    const idx = findPadAt(x, y);
    if (idx !== -1) {
      pressPad(idx);
    }
  }

  function onPointerUp() {
    // No-op (required interface hook)
  }

  function destroy() {
    state.destroyed = true;
    state.sequence = [];
    state.particles = [];
    state.popups = [];
  }

  reset();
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

// ---------------------------------------------------------------------------
// Exported Game Factories
// ---------------------------------------------------------------------------

export const WILDERNESS_GAME_FACTORIES = {
  fireflyNet: createFireflyNetGame,
  logChop: createLogChopGame,
  berrySort: createBerrySortGame,
};
