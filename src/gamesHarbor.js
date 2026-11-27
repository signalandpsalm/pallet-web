// Starlight Harbor Minigames for PalletWeb (480x360 Canvas)
// 3 Games: Sea Cannon Defender (harborCannon), Starlight Regatta (regattaSail), Clawd Beach Run (crabDodge)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 32;

export const HARBOR_GAMES_META = {
  harborCannon: {
    id: 'harborCannon',
    title: 'SEA CANNON DEFENDER',
    subtitle: 'Starlight Harbor Defense',
    accentColor: '#0ea5e9',
    controlsHint: 'LEFT/RIGHT or MOUSE: Aim & Move  |  SPACE / UP / CLICK: Fire',
    description: 'Steer the Starlight Pier water cannon, splash pirate buoys & kraken tentacles, and hit golden chests for bonus points across escalating waves.',
  },
  regattaSail: {
    id: 'regattaSail',
    title: 'STARLIGHT REGATTA',
    subtitle: 'Coastal Sailboat Slalom',
    accentColor: '#38bdf8',
    controlsHint: 'LEFT/RIGHT or MOUSE: Steer  |  SPACE / CLICK: Wind Boost',
    description: 'Sail through golden buoy gates and turquoise wind-boost strips while dodging jagged reefs & swirling whirlpools as harbor speed climbs.',
  },
  crabDodge: {
    id: 'crabDodge',
    title: 'CLAWD BEACH RUN',
    subtitle: 'Golden Coast Survival',
    accentColor: '#fb7185',
    controlsHint: 'WASD / ARROWS or MOUSE: Dash & Move  |  SPACE / CLICK: Shell Dash',
    description: 'Dash across Starlight Beach collecting shimmering pearls & starfish combos while dodging beach balls, diving seagulls, and scuttling Clawd crabs.',
  },
};

// ---------------------------------------------------------------------------
// Shared Canvas & Harbor Helpers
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

function safeSetScore(api, n) {
  if (typeof api?.setScore === 'function') {
    api.setScore(Math.max(0, Math.floor(n)));
  }
}

function safeGetBest(api) {
  if (typeof api?.getBest === 'function') {
    return Number(api.getBest()) || 0;
  }
  return 0;
}

function safeSetStatus(api, text) {
  if (typeof api?.setStatus === 'function') {
    api.setStatus(String(text));
  }
}

function safeSfx(api, method) {
  try {
    if (typeof api?.sfx === 'function') {
      api.sfx(method);
    }
  } catch {
    // Ignore audio errors in headless or muted environments
  }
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

function drawHudBar(ctx, accentColor) {
  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);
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
  scoreLabel = 'SCORE',
  score = null,
  best = null,
  prompt = 'SPACE / CLICK / R: Restart',
  accent = '#0ea5e9',
}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 20, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bw = 344;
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
      size: 13,
      align: 'center',
      bold: false,
    });
  }

  if (score !== null) {
    drawText(ctx, `${scoreLabel}: ${score}   BEST: ${best ?? 0}`, CANVAS_W / 2, by + 90, {
      color: '#facc15',
      size: 15,
      align: 'center',
    });
  }

  const promptY = score !== null ? by + 130 : by + 96;
  drawText(ctx, prompt, CANVAS_W / 2, promptY, {
    color: '#e2e8f0',
    size: 12,
    align: 'center',
  });
  ctx.restore();
}

function spawnParticles(list, x, y, count, colors, speedMin = 40, speedMax = 140, life = 0.45) {
  for (let i = 0; i < count; i++) {
    const angle = randRange(0, Math.PI * 2);
    const spd = randRange(speedMin, speedMax);
    list.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life,
      maxLife: life,
      size: randInt(2, 4),
      color: colors[i % colors.length],
    });
  }
}

function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
    }
  }
}

function drawParticles(ctx, list) {
  for (const p of list) {
    const alpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    ctx.restore();
  }
}

function updatePopups(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.y -= 26 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
    }
  }
}

function drawPopups(ctx, list) {
  for (const p of list) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    drawText(ctx, p.text, Math.round(p.x), Math.round(p.y), {
      color: p.color,
      size: 12,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// 1. SEA CANNON DEFENDER (harborCannon)
// ---------------------------------------------------------------------------

function createHarborCannonGame(api) {
  const PIER_Y = 296;
  const CANNON_Y = 306;
  const HORIZON_Y = 104;
  const STARS = Array.from({ length: 24 }, (_, i) => ({
    x: (i * 59 + 23) % CANVAS_W,
    y: HUD_H + 8 + ((i * 31) % 56),
    phase: i * 0.7,
    size: i % 4 === 0 ? 2 : 1,
  }));

  let destroyed = false;
  const state = {
    time: 0,
    score: 0,
    hearts: 3,
    wave: 1,
    waveToSpawn: 10,
    waveBannerTimer: 0,
    spawnTimer: 0.7,
    chestTimer: 7.5,
    gameOver: false,
    shakeTimer: 0,
    pierFlash: 0,
    cannonX: CANVAS_W / 2,
    aimAngle: 0,
    cooldown: 0,
    recoil: 0,
    pointerActive: false,
    pointerX: CANVAS_W / 2,
    pointerY: 180,
    pointerDown: false,
    shots: [],
    threats: [],
    chests: [],
    particles: [],
    popups: [],
  };

  function setupWave(waveNum) {
    state.wave = waveNum;
    state.waveToSpawn = 8 + waveNum * 3;
    state.spawnTimer = 0.65;
    state.waveBannerTimer = 1.6;
  }

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.score = 0;
    state.hearts = 3;
    state.gameOver = false;
    state.shakeTimer = 0;
    state.pierFlash = 0;
    state.cannonX = CANVAS_W / 2;
    state.aimAngle = 0;
    state.cooldown = 0;
    state.recoil = 0;
    state.pointerActive = false;
    state.pointerDown = false;
    state.shots = [];
    state.threats = [];
    state.chests = [];
    state.particles = [];
    state.popups = [];
    state.chestTimer = 6.5;
    setupWave(1);
    safeSetScore(api, 0);
    safeSetStatus(api, 'Wave 1: Defend Starlight Pier!');
  }

  function addScore(pts, x, y, labelColor = '#facc15') {
    state.score += pts;
    safeSetScore(api, state.score);
    if (x !== undefined && y !== undefined) {
      state.popups.push({
        x,
        y,
        text: `+${pts}`,
        color: labelColor,
        life: 0.75,
        maxLife: 0.75,
      });
    }
  }

  function fireCannon() {
    if (state.gameOver || state.cooldown > 0 || state.shots.length >= 6) return;
    const speed = 390;
    const angle = clamp(state.aimAngle, -0.52, 0.52);
    const muzzleX = state.cannonX + Math.sin(angle) * 20;
    const muzzleY = CANNON_Y - 12 - Math.cos(angle) * 16;
    state.shots.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.sin(angle) * speed,
      vy: -Math.cos(angle) * speed,
      r: 6,
    });
    state.cooldown = 0.21;
    state.recoil = 6;
    spawnParticles(state.particles, muzzleX, muzzleY, 6, ['#e0f2fe', '#38bdf8', '#ffffff'], 35, 110, 0.25);
    safeSfx(api, 'playShoot');
  }

  function spawnThreat() {
    const wave = state.wave;
    const roll = Math.random();
    let kind = 'buoy';
    if (wave >= 2 && roll > 0.58) kind = 'tentacle';
    if (wave >= 3 && roll > 0.82) kind = 'raider';

    const x = randRange(38, CANVAS_W - 38);
    const baseSpeed = 42 + wave * 9 + randRange(0, 18);
    const hp = kind === 'buoy' ? 1 : (wave === 1 && kind === 'tentacle' ? 1 : 2);

    state.threats.push({
      kind,
      x,
      baseX: x,
      y: HORIZON_Y + 6,
      r: kind === 'tentacle' ? 16 : 15,
      hp,
      maxHp: hp,
      vy: kind === 'raider' ? baseSpeed * 1.18 : baseSpeed,
      swayAmp: kind === 'raider' ? randRange(26, 44) : randRange(10, 22),
      swayFreq: randRange(1.8, 3.2),
      phase: randRange(0, Math.PI * 2),
      flash: 0,
    });
  }

  function spawnChest() {
    const fromLeft = Math.random() < 0.5;
    state.chests.push({
      x: fromLeft ? -22 : CANVAS_W + 22,
      y: randRange(132, 214),
      vx: (fromLeft ? 1 : -1) * randRange(68, 98),
      phase: randRange(0, Math.PI * 2),
      r: 15,
    });
  }

  function damagePier(x) {
    state.hearts -= 1;
    state.shakeTimer = 0.28;
    state.pierFlash = 0.35;
    spawnParticles(state.particles, x, PIER_Y, 16, ['#f87171', '#fb923c', '#e0f2fe'], 50, 170, 0.5);
    safeSfx(api, 'playHit');
    if (state.hearts <= 0) {
      state.hearts = 0;
      state.gameOver = true;
      safeSfx(api, 'playGameOver');
      safeSetStatus(api, `Pier breached! Final Score: ${state.score}`);
    } else {
      safeSetStatus(api, `Pier hit! ${state.hearts} heart${state.hearts === 1 ? '' : 's'} remaining`);
    }
  }

  function update(dt = 0.016, held = {}) {
    if (destroyed) return;
    const step = clamp(Number(dt) || 0, 0, 0.05);
    state.time += step;
    updateParticles(state.particles, step);
    updatePopups(state.popups, step);

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);
    if (state.pierFlash > 0) state.pierFlash = Math.max(0, state.pierFlash - step);
    if (state.waveBannerTimer > 0) state.waveBannerTimer = Math.max(0, state.waveBannerTimer - step);
    if (state.recoil > 0) state.recoil = Math.max(0, state.recoil - 28 * step);
    if (state.cooldown > 0) state.cooldown = Math.max(0, state.cooldown - step);

    if (state.gameOver) return;

    const moveDir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (moveDir !== 0) {
      state.pointerActive = false;
      state.cannonX += moveDir * 255 * step;
      state.aimAngle = moveDir * 0.14;
    } else if (state.pointerActive) {
      const dx = state.pointerX - state.cannonX;
      state.cannonX += clamp(dx * 10 * step, -280 * step, 280 * step);
      if (state.pointerY < PIER_Y - 12) {
        const aimDx = state.pointerX - state.cannonX;
        const aimDy = Math.max(40, CANNON_Y - state.pointerY);
        state.aimAngle = clamp(Math.atan2(aimDx, aimDy), -0.48, 0.48);
      } else {
        state.aimAngle *= 0.85;
      }
    } else {
      state.aimAngle *= 0.85;
    }
    state.cannonX = clamp(state.cannonX, 34, CANVAS_W - 34);

    if (held.action || held.up || state.pointerDown) {
      fireCannon();
    }

    if (state.waveToSpawn > 0) {
      state.spawnTimer -= step;
      if (state.spawnTimer <= 0) {
        spawnThreat();
        state.waveToSpawn -= 1;
        state.spawnTimer = Math.max(0.45, 1.35 - state.wave * 0.1) + randRange(0, 0.35);
      }
    } else if (state.threats.length === 0) {
      const clearBonus = 150 * state.wave;
      addScore(clearBonus, CANVAS_W / 2, 160, '#38bdf8');
      safeSfx(api, 'playWin');
      setupWave(state.wave + 1);
      safeSetStatus(api, `Wave ${state.wave}! +${clearBonus} Wave Clear Bonus`);
    }

    state.chestTimer -= step;
    if (state.chestTimer <= 0) {
      spawnChest();
      state.chestTimer = randRange(7.5, 11.5);
    }

    // Update water cannonballs
    for (let i = state.shots.length - 1; i >= 0; i--) {
      const s = state.shots[i];
      s.x += s.vx * step;
      s.y += s.vy * step;
      if (s.y < HORIZON_Y - 12 || s.x < -16 || s.x > CANVAS_W + 16) {
        state.shots.splice(i, 1);
      }
    }

    // Update chests
    for (let i = state.chests.length - 1; i >= 0; i--) {
      const c = state.chests[i];
      c.x += c.vx * step;
      c.y += Math.sin(state.time * 4 + c.phase) * 14 * step;
      let hit = false;
      for (let j = state.shots.length - 1; j >= 0; j--) {
        const s = state.shots[j];
        const dx = s.x - c.x;
        const dy = s.y - c.y;
        if (dx * dx + dy * dy <= (s.r + c.r) * (s.r + c.r)) {
          state.shots.splice(j, 1);
          hit = true;
          break;
        }
      }
      if (hit) {
        addScore(250, c.x, c.y - 8, '#facc15');
        spawnParticles(state.particles, c.x, c.y, 16, ['#facc15', '#fde047', '#ffffff', '#38bdf8'], 55, 175, 0.55);
        safeSfx(api, 'playPickup');
        if (state.hearts < 3 && Math.random() < 0.25) {
          state.hearts += 1;
          state.popups.push({ x: c.x, y: c.y - 24, text: '+1 HEART!', color: '#fb7185', life: 0.9, maxLife: 0.9 });
          safeSetStatus(api, 'Golden Chest! +250 pts & +1 Pier Heart!');
        } else {
          safeSetStatus(api, 'Golden Chest popped! +250 pts');
        }
        state.chests.splice(i, 1);
        continue;
      }
      if (c.x < -40 || c.x > CANVAS_W + 40) {
        state.chests.splice(i, 1);
      }
    }

    // Update threats
    for (let i = state.threats.length - 1; i >= 0; i--) {
      const t = state.threats[i];
      t.y += t.vy * step;
      t.x = clamp(t.baseX + Math.sin(state.time * t.swayFreq + t.phase) * t.swayAmp, 26, CANVAS_W - 26);
      if (t.flash > 0) t.flash = Math.max(0, t.flash - step);

      let destroyedThreat = false;
      for (let j = state.shots.length - 1; j >= 0; j--) {
        const s = state.shots[j];
        const dx = s.x - t.x;
        const dy = s.y - t.y;
        if (dx * dx + dy * dy <= (s.r + t.r) * (s.r + t.r)) {
          state.shots.splice(j, 1);
          t.hp -= 1;
          t.flash = 0.12;
          spawnParticles(state.particles, s.x, s.y, 7, ['#bae6fd', '#38bdf8', '#ffffff'], 40, 120, 0.3);
          if (t.hp <= 0) {
            const pts = t.kind === 'buoy' ? 100 : (t.kind === 'tentacle' ? 180 : 220);
            addScore(pts, t.x, t.y - 6, '#7dd3fc');
            const splashColors = t.kind === 'tentacle'
              ? ['#c084fc', '#e879f9', '#38bdf8']
              : ['#f87171', '#facc15', '#38bdf8'];
            spawnParticles(state.particles, t.x, t.y, 14, splashColors, 45, 165, 0.45);
            safeSfx(api, 'playBubblePop');
            state.threats.splice(i, 1);
            destroyedThreat = true;
          } else {
            safeSfx(api, 'playStep');
          }
          break;
        }
      }
      if (destroyedThreat) continue;

      if (t.y >= PIER_Y - 4) {
        state.threats.splice(i, 1);
        damagePier(t.x);
      }
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action' || action === undefined) {
        reset();
      }
      return;
    }
    if (action === 'action' || action === 'up') {
      fireCannon();
    }
  }

  function onRawKeyDown(e) {
    if (destroyed) return false;
    if (e?.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerDown = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, 0, CANVAS_W);
    state.pointerY = clamp(Number(y) || 180, 0, CANVAS_H);
    if (state.gameOver) {
      reset();
      return;
    }
    fireCannon();
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, 0, CANVAS_W);
    state.pointerY = clamp(Number(y) || 180, 0, CANVAS_H);
  }

  function onPointerUp() {
    state.pointerDown = false;
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(randRange(-3, 3), randRange(-2, 2));
    }

    // Starlight night harbor sky
    ctx.fillStyle = '#071226';
    ctx.fillRect(0, HUD_H, CANVAS_W, HORIZON_Y - HUD_H);
    ctx.fillStyle = '#0d1f3d';
    ctx.fillRect(0, HORIZON_Y - 26, CANVAS_W, 26);

    // Stars & crescent moon
    for (const s of STARS) {
      const twinkle = 0.45 + 0.55 * Math.sin(state.time * 2.6 + s.phase);
      ctx.fillStyle = twinkle > 0.7 ? '#fef08a' : '#bae6fd';
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(412, 62, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071226';
    ctx.beginPath();
    ctx.arc(418, 59, 12, 0, Math.PI * 2);
    ctx.fill();

    // Distant lighthouse & harbor silhouettes
    ctx.fillStyle = '#0a162b';
    ctx.fillRect(14, HORIZON_Y - 22, 68, 22);
    ctx.fillRect(390, HORIZON_Y - 18, 76, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(42, HORIZON_Y - 34, 10, 34);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(42, HORIZON_Y - 24, 10, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(44, HORIZON_Y - 38, 6, 4);

    // Sweeping lighthouse beam
    const beamX = 47 + Math.sin(state.time * 0.9) * 140 + 130;
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(47, HORIZON_Y - 36);
    ctx.lineTo(beamX - 36, HORIZON_Y);
    ctx.lineTo(beamX + 36, HORIZON_Y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rolling harbor water bands
    const bands = [
      { y: HORIZON_Y, h: 48, color: '#0c3b66' },
      { y: HORIZON_Y + 48, h: 68, color: '#0e4c80' },
      { y: HORIZON_Y + 116, h: PIER_Y - (HORIZON_Y + 116), color: '#026aa7' },
    ];
    for (const b of bands) {
      ctx.fillStyle = b.color;
      ctx.fillRect(0, b.y, CANVAS_W, b.h);
    }

    // Animated sea wave glints
    ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
    for (let row = 0; row < 5; row++) {
      const wy = HORIZON_Y + 18 + row * 36;
      const offset = ((state.time * (18 + row * 6)) % 64);
      for (let wx = -64 + offset; wx < CANVAS_W; wx += 64) {
        ctx.fillRect(Math.round(wx), wy, 24, 2);
      }
    }

    // Golden Treasure Chests
    for (const c of state.chests) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      // Driftwood raft
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx - 16, cy + 7, 32, 6);
      // Chest body
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx - 12, cy - 8, 24, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 12, cy - 8, 24, 4);
      ctx.fillRect(cx - 12, cy + 5, 24, 3);
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      // Sparkle
      if (Math.sin(state.time * 9 + c.phase) > 0) {
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(cx - 15, cy - 12, 3, 3);
        ctx.fillRect(cx + 12, cy - 10, 3, 3);
      }
    }

    // Incoming Threats
    for (const t of state.threats) {
      const tx = Math.round(t.x);
      const ty = Math.round(t.y);
      const isFlash = t.flash > 0;
      // Water ripple under threat
      ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.fillRect(tx - 15, ty + 11, 30, 3);

      if (t.kind === 'buoy') {
        ctx.fillStyle = isFlash ? '#ffffff' : '#991b1b';
        ctx.beginPath();
        ctx.arc(tx, ty, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isFlash ? '#ffffff' : '#ef4444';
        ctx.fillRect(tx - 15, ty - 2, 30, 4);
        ctx.fillRect(tx - 2, ty - 15, 4, 30);
        // Blinking warning beacon
        ctx.fillStyle = Math.sin(state.time * 10 + t.phase) > 0 ? '#facc15' : '#450a0a';
        ctx.fillRect(tx - 3, ty - 3, 6, 6);
      } else if (t.kind === 'tentacle') {
        const sway = Math.sin(state.time * 7 + t.phase) * 5;
        ctx.fillStyle = isFlash ? '#ffffff' : '#7e22ce';
        ctx.fillRect(tx - 8, ty - 4, 16, 16);
        ctx.fillStyle = isFlash ? '#ffffff' : '#a855f7';
        ctx.fillRect(Math.round(tx - 6 + sway * 0.5), ty - 13, 12, 11);
        ctx.fillRect(Math.round(tx - 4 + sway), ty - 20, 8, 9);
        // Sucker spots
        ctx.fillStyle = '#f5d0fe';
        ctx.fillRect(tx - 3, ty + 1, 3, 3);
        ctx.fillRect(Math.round(tx + 1 + sway * 0.4), ty - 9, 3, 3);
      } else {
        // Pirate Raider Raft
        ctx.fillStyle = isFlash ? '#ffffff' : '#7c2d12';
        ctx.fillRect(tx - 16, ty - 6, 32, 16);
        ctx.fillStyle = isFlash ? '#ffffff' : '#1e293b';
        ctx.fillRect(tx - 2, ty - 20, 4, 16);
        ctx.fillStyle = isFlash ? '#ffffff' : '#dc2626';
        ctx.fillRect(tx + 2, ty - 19, 12, 8);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(tx + 6, ty - 17, 4, 4);
      }

      // HP pip for 2-HP threats
      if (t.maxHp > 1) {
        ctx.fillStyle = '#09111f';
        ctx.fillRect(tx - 10, ty - 24, 20, 4);
        ctx.fillStyle = t.hp === 2 ? '#a855f7' : '#facc15';
        ctx.fillRect(tx - 9, ty - 23, t.hp === 2 ? 18 : 9, 2);
      }
    }

    // Water Cannonballs
    for (const s of state.shots) {
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(s.x - 1, s.y - 1, s.r - 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden Starlight Pier
    ctx.fillStyle = state.pierFlash > 0 ? '#991b1b' : '#78350f';
    ctx.fillRect(0, PIER_Y, CANVAS_W, CANVAS_H - PIER_Y);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, PIER_Y, CANVAS_W, 6);
    for (let px = 0; px < CANVAS_W; px += 24) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px, PIER_Y + 6, 2, CANVAS_H - PIER_Y - 6);
      if (px % 72 === 0) {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(px + 6, PIER_Y - 6, 8, 12);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 8, PIER_Y - 8, 4, 3);
      }
    }

    // Player Water Cannon
    ctx.save();
    ctx.translate(Math.round(state.cannonX), CANNON_Y);
    // Carriage & wheels
    ctx.fillStyle = '#334155';
    ctx.fillRect(-16, 4, 32, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-18, 10, 8, 8);
    ctx.fillRect(10, 10, 8, 8);
    // Rotating barrel
    ctx.save();
    ctx.rotate(state.aimAngle);
    const kick = state.recoil;
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-7, -24 + kick, 14, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-4, -22 + kick, 8, 18);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-9, -26 + kick, 18, 5);
    ctx.restore();
    ctx.restore();

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    // Wave Banner
    if (state.waveBannerTimer > 0 && !state.gameOver) {
      drawText(ctx, `WAVE ${state.wave}`, CANVAS_W / 2, 145, {
        color: '#38bdf8',
        size: 24,
        align: 'center',
      });
    }

    // HUD
    drawHudBar(ctx, '#0ea5e9');
    drawText(ctx, `SCORE ${state.score}`, 10, 8, { color: '#f8fafc', size: 14 });
    drawText(ctx, `BEST ${safeGetBest(api)}`, 148, 8, { color: '#facc15', size: 14 });
    drawText(ctx, `WAVE ${state.wave}`, 276, 8, { color: '#38bdf8', size: 14 });
    for (let h = 0; h < 3; h++) {
      drawHeart(ctx, 412 + h * 20, 9, h < state.hearts ? '#ef4444' : '#334155', 2);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'PIER BREACHED',
        subtitle: `Reached Wave ${state.wave}`,
        score: state.score,
        best: safeGetBest(api),
        accent: '#0ea5e9',
      });
    }

    ctx.restore();
    drawScanlines(ctx, 0.06);
  }

  function destroy() {
    destroyed = true;
    state.shots = [];
    state.threats = [];
    state.chests = [];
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
// 2. STARLIGHT REGATTA (regattaSail)
// ---------------------------------------------------------------------------

function createRegattaSailGame(api) {
  const SHORE_W = 28;
  const BOAT_Y = 286;

  let destroyed = false;
  const state = {
    time: 0,
    score: 0,
    distScore: 0,
    hearts: 3,
    combo: 1,
    gatesCleared: 0,
    speed: 165,
    boostMeter: 100,
    boostTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    gameOver: false,
    boatX: CANVAS_W / 2,
    boatVx: 0,
    boatTilt: 0,
    pointerActive: false,
    pointerX: CANVAS_W / 2,
    spawnTimer: 0.7,
    windTimer: 2.2,
    gateCounter: 0,
    gates: [],
    winds: [],
    hazards: [],
    wakes: [],
    particles: [],
    popups: [],
  };

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.score = 0;
    state.distScore = 0;
    state.hearts = 3;
    state.combo = 1;
    state.gatesCleared = 0;
    state.speed = 165;
    state.boostMeter = 100;
    state.boostTimer = 0;
    state.invulnTimer = 0;
    state.shakeTimer = 0;
    state.gameOver = false;
    state.boatX = CANVAS_W / 2;
    state.boatVx = 0;
    state.boatTilt = 0;
    state.pointerActive = false;
    state.spawnTimer = 0.6;
    state.windTimer = 2.0;
    state.gateCounter = 0;
    state.gates = [];
    state.winds = [];
    state.hazards = [];
    state.wakes = [];
    state.particles = [];
    state.popups = [];
    safeSetScore(api, 0);
    safeSetStatus(api, 'Thread golden gates & ride turquoise wind strips!');
  }

  function addScore(pts, x, y, color = '#facc15') {
    state.score += pts;
    safeSetScore(api, state.score);
    if (x !== undefined && y !== undefined) {
      state.popups.push({ x, y, text: `+${pts}`, color, life: 0.75, maxLife: 0.75 });
    }
  }

  function triggerWindBoost() {
    if (state.gameOver || state.boostTimer > 0.1 || state.boostMeter < 30) return;
    state.boostMeter = Math.max(0, state.boostMeter - 35);
    state.boostTimer = 0.95;
    spawnParticles(state.particles, state.boatX, BOAT_Y + 18, 12, ['#67e8f9', '#e0f2fe', '#38bdf8'], 55, 160, 0.4);
    safeSfx(api, 'playJump');
  }

  function spawnCourseRow() {
    state.gateCounter += 1;
    if (state.gateCounter % 2 === 1) {
      const gapW = clamp(106 - (state.speed - 165) * 0.14, 78, 106);
      const center = randRange(SHORE_W + gapW / 2 + 16, CANVAS_W - SHORE_W - gapW / 2 - 16);
      state.gates.push({
        x: center,
        y: HUD_H - 20,
        gapW,
        passed: false,
      });
    } else {
      const kind = Math.random() < 0.42 ? 'whirlpool' : 'reef';
      const hx = randRange(SHORE_W + 30, CANVAS_W - SHORE_W - 30);
      state.hazards.push({
        kind,
        x: hx,
        y: HUD_H - 24,
        r: kind === 'whirlpool' ? 20 : 18,
        angle: randRange(0, Math.PI * 2),
      });
    }
  }

  function spawnWindStrip() {
    const wx = randRange(SHORE_W + 38, CANVAS_W - SHORE_W - 38);
    state.winds.push({
      x: wx,
      y: HUD_H - 36,
      w: 36,
      h: 64,
      hit: false,
    });
  }

  function hitHull() {
    if (state.invulnTimer > 0) return;
    state.hearts -= 1;
    state.combo = 1;
    state.invulnTimer = 1.15;
    state.shakeTimer = 0.25;
    spawnParticles(state.particles, state.boatX, BOAT_Y, 15, ['#f87171', '#ffffff', '#38bdf8'], 50, 175, 0.45);
    safeSfx(api, 'playHit');
    if (state.hearts <= 0) {
      state.hearts = 0;
      state.gameOver = true;
      safeSfx(api, 'playGameOver');
      safeSetStatus(api, `Hull wrecked! Gates: ${state.gatesCleared} | Score: ${state.score}`);
    } else {
      safeSetStatus(api, `Reef impact! ${state.hearts} hull heart${state.hearts === 1 ? '' : 's'} left`);
    }
  }

  function update(dt = 0.016, held = {}) {
    if (destroyed) return;
    const step = clamp(Number(dt) || 0, 0, 0.05);
    state.time += step;
    updateParticles(state.particles, step);
    updatePopups(state.popups, step);

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);
    if (state.gameOver) return;

    // Speed ramp + boost
    state.speed = Math.min(340, 165 + state.time * 3.8);
    if (state.boostTimer > 0) {
      state.boostTimer = Math.max(0, state.boostTimer - step);
    } else {
      state.boostMeter = Math.min(100, state.boostMeter + 16 * step);
    }
    const scrollSpeed = state.speed * (state.boostTimer > 0 ? 1.55 : 1);

    // Distance score
    state.distScore += scrollSpeed * 0.08 * step;
    if (state.distScore >= 1) {
      const whole = Math.floor(state.distScore);
      state.distScore -= whole;
      state.score += whole;
      safeSetScore(api, state.score);
    }

    // Steering
    const steerDir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (steerDir !== 0) {
      state.pointerActive = false;
      state.boatVx += steerDir * 820 * step;
    } else if (state.pointerActive) {
      const dx = state.pointerX - state.boatX;
      state.boatVx = clamp(dx * 7.5, -270, 270);
    } else {
      state.boatVx *= Math.pow(0.08, step);
    }
    state.boatVx = clamp(state.boatVx, -270, 270);
    state.boatX = clamp(state.boatX + state.boatVx * step, SHORE_W + 16, CANVAS_W - SHORE_W - 16);
    state.boatTilt = clamp(state.boatVx / 270 * 0.35, -0.35, 0.35);

    if (held.action || held.up) {
      triggerWindBoost();
    }

    // Wake trail
    if (Math.random() < 0.7) {
      state.wakes.push({
        x: state.boatX,
        y: BOAT_Y + 16,
        w: 6,
        life: 0.45,
        maxLife: 0.45,
      });
    }
    for (let i = state.wakes.length - 1; i >= 0; i--) {
      const w = state.wakes[i];
      w.y += scrollSpeed * step;
      w.w += 26 * step;
      w.life -= step;
      if (w.life <= 0) state.wakes.splice(i, 1);
    }

    // Spawners
    state.spawnTimer -= step;
    if (state.spawnTimer <= 0) {
      spawnCourseRow();
      state.spawnTimer = clamp(120 / scrollSpeed, 0.46, 0.92);
    }
    state.windTimer -= step;
    if (state.windTimer <= 0) {
      spawnWindStrip();
      state.windTimer = randRange(3.2, 5.2);
    }

    // Wind-boost strips
    for (let i = state.winds.length - 1; i >= 0; i--) {
      const w = state.winds[i];
      w.y += scrollSpeed * step;
      if (!w.hit && Math.abs(state.boatX - w.x) < w.w / 2 + 10 && Math.abs(BOAT_Y - w.y) < w.h / 2 + 12) {
        w.hit = true;
        state.boostMeter = Math.min(100, state.boostMeter + 45);
        state.boostTimer = Math.max(state.boostTimer, 1.05);
        addScore(60 * state.combo, w.x, w.y, '#67e8f9');
        spawnParticles(state.particles, state.boatX, BOAT_Y, 10, ['#67e8f9', '#ffffff'], 45, 130, 0.35);
        safeSfx(api, 'playBubblePop');
        safeSetStatus(api, 'Turquoise Wind Boost! Full sails!');
      }
      if (w.y > CANVAS_H + 50) state.winds.splice(i, 1);
    }

    // Golden Buoy Gates
    for (let i = state.gates.length - 1; i >= 0; i--) {
      const g = state.gates[i];
      g.y += scrollSpeed * step;
      if (!g.passed && g.y >= BOAT_Y - 6) {
        g.passed = true;
        const half = g.gapW / 2;
        if (Math.abs(state.boatX - g.x) <= half - 4) {
          state.gatesCleared += 1;
          const mult = state.boostTimer > 0 ? 2 : 1;
          const pts = 100 * state.combo * mult;
          addScore(pts, g.x, BOAT_Y - 20, '#facc15');
          state.combo = Math.min(5, state.combo + 1);
          spawnParticles(state.particles, g.x, BOAT_Y - 10, 10, ['#facc15', '#fef08a', '#38bdf8'], 45, 140, 0.4);
          safeSfx(api, 'playPickup');
          safeSetStatus(api, `Gate Cleared! x${state.combo} Combo`);
        } else {
          state.combo = 1;
        }
      }
      if (g.y > CANVAS_H + 30) state.gates.splice(i, 1);
    }

    // Jagged Reefs & Whirlpools
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const h = state.hazards[i];
      h.y += scrollSpeed * step;
      h.angle += 3.8 * step;
      const dx = state.boatX - h.x;
      const dy = BOAT_Y - h.y;
      const dist = Math.hypot(dx, dy);

      if (h.kind === 'whirlpool' && dist < 76 && dist > 16) {
        // Gentle vortex pull when skirting a whirlpool
        state.boatX = clamp(state.boatX - (dx / dist) * 58 * step, SHORE_W + 16, CANVAS_W - SHORE_W - 16);
      }
      if (dist < h.r + 9) {
        hitHull();
        state.hazards.splice(i, 1);
        continue;
      }
      if (h.y > CANVAS_H + 35) state.hazards.splice(i, 1);
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action' || action === undefined) {
        reset();
      }
      return;
    }
    if (action === 'action' || action === 'up') {
      triggerWindBoost();
    }
  }

  function onRawKeyDown(e) {
    if (destroyed) return false;
    if (e?.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, SHORE_W + 16, CANVAS_W - SHORE_W - 16);
    if (state.gameOver) {
      reset();
      return;
    }
    triggerWindBoost();
  }

  function onPointerMove(x) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, SHORE_W + 16, CANVAS_W - SHORE_W - 16);
  }

  function onPointerUp() {
    // No persistent hold needed for regatta pointer steer
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(randRange(-3, 3), randRange(-2, 2));
    }

    // Coastal Sea
    ctx.fillStyle = state.boostTimer > 0 ? '#0369a1' : '#075985';
    ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(105, HUD_H, CANVAS_W - 210, CANVAS_H - HUD_H);

    // Scrolling water shimmer lines
    const scrollPhase = (state.time * state.speed) % 48;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
    for (let y = HUD_H + scrollPhase - 48; y < CANVAS_H; y += 48) {
      for (let x = SHORE_W + 20; x < CANVAS_W - SHORE_W - 20; x += 68) {
        ctx.fillRect(x + ((y / 48) % 2) * 18, Math.round(y), 14, 2);
      }
    }

    // Left & Right Sandy Shorelines
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, HUD_H, SHORE_W, CANVAS_H - HUD_H);
    ctx.fillRect(CANVAS_W - SHORE_W, HUD_H, SHORE_W, CANVAS_H - HUD_H);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(SHORE_W - 3, HUD_H, 4, CANVAS_H - HUD_H);
    ctx.fillRect(CANVAS_W - SHORE_W - 1, HUD_H, 4, CANVAS_H - HUD_H);
    const shoreScroll = (state.time * state.speed) % 60;
    for (let sy = HUD_H + shoreScroll - 60; sy < CANVAS_H; sy += 60) {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(6, Math.round(sy), 12, 12);
      ctx.fillRect(CANVAS_W - 18, Math.round(sy + 25), 12, 12);
    }

    // Turquoise Wind-Boost Strips
    for (const w of state.winds) {
      ctx.save();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.fillRect(Math.round(w.x - w.w / 2), Math.round(w.y - w.h / 2), w.w, w.h);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      for (let row = -1; row <= 1; row++) {
        const cy = w.y + row * 18 - ((state.time * 40) % 18);
        ctx.beginPath();
        ctx.moveTo(w.x - 10, cy + 6);
        ctx.lineTo(w.x, cy - 6);
        ctx.lineTo(w.x + 10, cy + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Golden Buoy Gates
    for (const g of state.gates) {
      const lx = Math.round(g.x - g.gapW / 2);
      const rx = Math.round(g.x + g.gapW / 2);
      const gy = Math.round(g.y);
      ctx.fillStyle = g.passed ? 'rgba(74, 222, 128, 0.35)' : 'rgba(250, 204, 21, 0.35)';
      ctx.fillRect(lx, gy - 1, g.gapW, 3);
      for (const bx of [lx, rx]) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(bx, gy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 2, gy - 9, 4, 5);
      }
    }

    // Jagged Reefs & Whirlpools
    for (const h of state.hazards) {
      const hx = Math.round(h.x);
      const hy = Math.round(h.y);
      if (h.kind === 'reef') {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
        ctx.beginPath();
        ctx.arc(hx, hy, h.r + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(hx - 16, hy + 10);
        ctx.lineTo(hx - 8, hy - 14);
        ctx.lineTo(hx + 2, hy - 8);
        ctx.lineTo(hx + 11, hy - 15);
        ctx.lineTo(hx + 17, hy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(hx - 7, hy - 8, 5, 5);
      } else {
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(h.angle);
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2;
        for (let ring = 0; ring < 2; ring++) {
          ctx.beginPath();
          ctx.arc(0, 0, 18 - ring * 7, ring * 1.4, ring * 1.4 + Math.PI * 1.35);
          ctx.stroke();
        }
        ctx.fillStyle = '#082f49';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Wake trails
    for (const w of state.wakes) {
      ctx.save();
      ctx.globalAlpha = clamp(w.life / w.maxLife, 0, 1) * 0.5;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(Math.round(w.x - w.w / 2), Math.round(w.y), Math.round(w.w), 3);
      ctx.restore();
    }

    // Sailboat (blinks while invulnerable)
    if (state.invulnTimer <= 0 || Math.floor(state.time * 16) % 2 === 0) {
      ctx.save();
      ctx.translate(Math.round(state.boatX), BOAT_Y);
      ctx.rotate(state.boatTilt);
      // Hull
      ctx.fillStyle = state.boostTimer > 0 ? '#67e8f9' : '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(11, -2);
      ctx.lineTo(9, 16);
      ctx.lineTo(-9, 16);
      ctx.lineTo(-11, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-7, 2, 14, 11);
      // Sail
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(13, 6);
      ctx.lineTo(-1, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-1, -15, 2, 23);
      ctx.restore();
    }

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    // HUD
    drawHudBar(ctx, '#38bdf8');
    drawText(ctx, `SCORE ${state.score}`, 10, 8, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeGetBest(api)}`, 132, 8, { color: '#facc15', size: 13 });
    drawText(ctx, `x${state.combo}`, 240, 8, { color: '#67e8f9', size: 13 });
    // Wind boost meter
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(280, 10, 84, 10);
    ctx.fillStyle = state.boostTimer > 0 ? '#facc15' : (state.boostMeter >= 30 ? '#22d3ee' : '#64748b');
    ctx.fillRect(281, 11, Math.round((state.boostMeter / 100) * 82), 8);
    drawText(ctx, 'WIND', 284, 2, { color: '#bae6fd', size: 8, shadow: null });
    for (let h = 0; h < 3; h++) {
      drawHeart(ctx, 412 + h * 20, 9, h < state.hearts ? '#ef4444' : '#334155', 2);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'REGATTA ENDED',
        subtitle: `Gates Cleared: ${state.gatesCleared}`,
        score: state.score,
        best: safeGetBest(api),
        accent: '#38bdf8',
      });
    }

    ctx.restore();
    drawScanlines(ctx, 0.06);
  }

  function destroy() {
    destroyed = true;
    state.gates = [];
    state.winds = [];
    state.hazards = [];
    state.wakes = [];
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
// 3. CLAWD BEACH RUN (crabDodge)
// ---------------------------------------------------------------------------

function createCrabDodgeGame(api) {
  const TIDE_Y = 74;
  const SAND_MIN_X = 22;
  const SAND_MAX_X = CANVAS_W - 22;
  const SAND_MIN_Y = TIDE_Y + 12;
  const SAND_MAX_Y = CANVAS_H - 22;

  let destroyed = false;
  const state = {
    time: 0,
    score: 0,
    hearts: 3,
    combo: 1,
    comboTimer: 0,
    collectedCount: 0,
    gameOver: false,
    invulnTimer: 0,
    shakeTimer: 0,
    playerX: CANVAS_W / 2,
    playerY: 220,
    facingX: 1,
    facingY: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 1,
    dashDirY: 0,
    pointerActive: false,
    pointerX: CANVAS_W / 2,
    pointerY: 220,
    pearlTimer: 0.4,
    starTimer: 4.5,
    ballTimer: 1.4,
    gullTimer: 2.6,
    crabTimer: 2.1,
    items: [],
    balls: [],
    gulls: [],
    crabs: [],
    particles: [],
    popups: [],
  };

  function spawnItem(kind) {
    state.items.push({
      kind,
      x: randRange(SAND_MIN_X + 18, SAND_MAX_X - 18),
      y: randRange(SAND_MIN_Y + 16, SAND_MAX_Y - 16),
      phase: randRange(0, Math.PI * 2),
      life: kind === 'starfish' ? 7.5 : 10,
      r: 11,
    });
  }

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.score = 0;
    state.hearts = 3;
    state.combo = 1;
    state.comboTimer = 0;
    state.collectedCount = 0;
    state.gameOver = false;
    state.invulnTimer = 0;
    state.shakeTimer = 0;
    state.playerX = CANVAS_W / 2;
    state.playerY = 220;
    state.facingX = 1;
    state.facingY = 0;
    state.dashTimer = 0;
    state.dashCooldown = 0;
    state.pointerActive = false;
    state.pearlTimer = 0.9;
    state.starTimer = 4.2;
    state.ballTimer = 1.2;
    state.gullTimer = 2.4;
    state.crabTimer = 1.9;
    state.items = [];
    state.balls = [];
    state.gulls = [];
    state.crabs = [];
    state.particles = [];
    state.popups = [];
    spawnItem('pearl');
    spawnItem('pearl');
    safeSetScore(api, 0);
    safeSetStatus(api, 'Grab pearls & starfish! Dodge balls, gulls & Clawd crabs!');
  }

  function addScore(pts, x, y, color = '#facc15') {
    state.score += pts;
    safeSetScore(api, state.score);
    if (x !== undefined && y !== undefined) {
      state.popups.push({ x, y, text: `+${pts}`, color, life: 0.75, maxLife: 0.75 });
    }
  }

  function triggerDash() {
    if (state.gameOver || state.dashCooldown > 0 || state.dashTimer > 0) return;
    let dx = state.facingX;
    let dy = state.facingY;
    if (state.pointerActive) {
      const pdx = state.pointerX - state.playerX;
      const pdy = state.pointerY - state.playerY;
      const len = Math.hypot(pdx, pdy);
      if (len > 4) {
        dx = pdx / len;
        dy = pdy / len;
      }
    }
    const norm = Math.hypot(dx, dy) || 1;
    state.dashDirX = dx / norm;
    state.dashDirY = dy / norm;
    state.dashTimer = 0.18;
    state.dashCooldown = 1.0;
    state.invulnTimer = Math.max(state.invulnTimer, 0.22);
    spawnParticles(state.particles, state.playerX, state.playerY + 6, 8, ['#fef08a', '#ffffff', '#fb7185'], 40, 120, 0.3);
    safeSfx(api, 'playJump');
  }

  function spawnBeachBall() {
    const fromLeft = Math.random() < 0.5;
    const speed = 115 + Math.min(95, state.time * 2.2);
    state.balls.push({
      x: fromLeft ? -18 : CANVAS_W + 18,
      y: randRange(SAND_MIN_Y + 18, SAND_MAX_Y - 18),
      vx: (fromLeft ? 1 : -1) * speed,
      vy: randRange(-65, 65),
      r: 13,
      spin: 0,
    });
  }

  function spawnSeagull() {
    const tx = clamp(state.playerX + randRange(-55, 55), SAND_MIN_X + 20, SAND_MAX_X - 20);
    const ty = clamp(state.playerY + randRange(-40, 40), SAND_MIN_Y + 18, SAND_MAX_Y - 18);
    state.gulls.push({
      x: tx,
      y: ty,
      timer: 0.85,
      strikeTimer: 0.28,
      phase: 'warn',
      r: 17,
    });
  }

  function spawnCrab() {
    const fromLeft = Math.random() < 0.5;
    const spd = 85 + Math.min(85, state.time * 1.9);
    state.crabs.push({
      x: fromLeft ? -18 : CANVAS_W + 18,
      y: randRange(SAND_MIN_Y + 20, SAND_MAX_Y - 20),
      vx: (fromLeft ? 1 : -1) * spd,
      vy: randRange(-30, 30),
      r: 13,
      phase: randRange(0, Math.PI * 2),
    });
  }

  function damagePlayer() {
    if (state.invulnTimer > 0) return;
    state.hearts -= 1;
    state.combo = 1;
    state.comboTimer = 0;
    state.invulnTimer = 1.15;
    state.shakeTimer = 0.25;
    spawnParticles(state.particles, state.playerX, state.playerY, 16, ['#fb7185', '#fde047', '#ffffff'], 50, 175, 0.45);
    safeSfx(api, 'playHit');
    if (state.hearts <= 0) {
      state.hearts = 0;
      state.gameOver = true;
      safeSfx(api, 'playGameOver');
      safeSetStatus(api, `Wiped out on Starlight Beach! Score: ${state.score}`);
    } else {
      safeSetStatus(api, `Ouch! ${state.hearts} heart${state.hearts === 1 ? '' : 's'} left`);
    }
  }

  function update(dt = 0.016, held = {}) {
    if (destroyed) return;
    const step = clamp(Number(dt) || 0, 0, 0.05);
    state.time += step;
    updateParticles(state.particles, step);
    updatePopups(state.popups, step);

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);
    if (state.dashCooldown > 0) state.dashCooldown = Math.max(0, state.dashCooldown - step);
    if (state.gameOver) return;

    if (state.comboTimer > 0) {
      state.comboTimer -= step;
      if (state.comboTimer <= 0) {
        state.combo = 1;
      }
    }

    // Player movement
    const kx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const ky = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    if (kx !== 0 || ky !== 0) {
      state.pointerActive = false;
      const norm = Math.hypot(kx, ky);
      state.facingX = kx / norm;
      state.facingY = ky / norm;
    }

    if (state.dashTimer > 0) {
      state.dashTimer = Math.max(0, state.dashTimer - step);
      state.playerX += state.dashDirX * 450 * step;
      state.playerY += state.dashDirY * 450 * step;
    } else if (kx !== 0 || ky !== 0) {
      state.playerX += state.facingX * 195 * step;
      state.playerY += state.facingY * 195 * step;
    } else if (state.pointerActive) {
      const dx = state.pointerX - state.playerX;
      const dy = state.pointerY - state.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        state.facingX = dx / dist;
        state.facingY = dy / dist;
        const move = Math.min(dist, 210 * step);
        state.playerX += state.facingX * move;
        state.playerY += state.facingY * move;
      }
    }
    state.playerX = clamp(state.playerX, SAND_MIN_X, SAND_MAX_X);
    state.playerY = clamp(state.playerY, SAND_MIN_Y, SAND_MAX_Y);

    if (held.action) {
      triggerDash();
    }

    // Item spawning
    state.pearlTimer -= step;
    if (state.pearlTimer <= 0 && state.items.length < 6) {
      spawnItem('pearl');
      state.pearlTimer = randRange(1.4, 2.2);
    }
    state.starTimer -= step;
    if (state.starTimer <= 0 && state.items.length < 7) {
      spawnItem('starfish');
      state.starTimer = randRange(5.0, 7.2);
    }

    // Collectibles
    for (let i = state.items.length - 1; i >= 0; i--) {
      const item = state.items[i];
      item.life -= step;
      const dist = Math.hypot(state.playerX - item.x, state.playerY - item.y);
      if (dist <= item.r + 12) {
        state.collectedCount += 1;
        const basePts = item.kind === 'starfish' ? 120 : 50;
        const pts = basePts * state.combo;
        addScore(pts, item.x, item.y - 8, item.kind === 'starfish' ? '#fb7185' : '#facc15');
        state.combo = Math.min(6, state.combo + 1);
        state.comboTimer = 3.4;
        spawnParticles(
          state.particles,
          item.x,
          item.y,
          12,
          item.kind === 'starfish' ? ['#fb7185', '#facc15', '#ffffff'] : ['#e0f2fe', '#f8fafc', '#67e8f9'],
          45,
          140,
          0.4,
        );
        safeSfx(api, item.kind === 'starfish' ? 'playBubblePop' : 'playPickup');
        safeSetStatus(api, `${item.kind === 'starfish' ? 'Starfish' : 'Pearl'}! Combo x${state.combo}`);
        state.items.splice(i, 1);
        continue;
      }
      if (item.life <= 0) {
        state.items.splice(i, 1);
      }
    }

    // Hazard spawners
    const intensity = 1 + Math.min(1.2, state.time / 35);
    state.ballTimer -= step;
    if (state.ballTimer <= 0) {
      spawnBeachBall();
      state.ballTimer = randRange(1.4, 2.3) / intensity;
    }
    state.gullTimer -= step;
    if (state.gullTimer <= 0) {
      spawnSeagull();
      state.gullTimer = randRange(2.3, 3.5) / intensity;
    }
    state.crabTimer -= step;
    if (state.crabTimer <= 0) {
      spawnCrab();
      state.crabTimer = randRange(1.8, 2.8) / intensity;
    }

    // Rolling beach balls
    for (let i = state.balls.length - 1; i >= 0; i--) {
      const b = state.balls[i];
      b.x += b.vx * step;
      b.y += b.vy * step;
      b.spin += (b.vx >= 0 ? 1 : -1) * 6 * step;
      if (b.y <= SAND_MIN_Y + b.r && b.vy < 0) b.vy = -b.vy;
      if (b.y >= SAND_MAX_Y - b.r && b.vy > 0) b.vy = -b.vy;
      if (Math.hypot(state.playerX - b.x, state.playerY - b.y) < b.r + 9) {
        damagePlayer();
      }
      if (b.x < -36 || b.x > CANVAS_W + 36) state.balls.splice(i, 1);
    }

    // Diving seagulls
    for (let i = state.gulls.length - 1; i >= 0; i--) {
      const g = state.gulls[i];
      if (g.phase === 'warn') {
        g.timer -= step;
        if (g.timer <= 0) {
          g.phase = 'strike';
          spawnParticles(state.particles, g.x, g.y, 10, ['#fef08a', '#e2e8f0', '#cbd5e1'], 40, 120, 0.3);
          safeSfx(api, 'playStep');
        }
      } else {
        g.strikeTimer -= step;
        if (Math.hypot(state.playerX - g.x, state.playerY - g.y) < g.r + 7) {
          damagePlayer();
        }
        if (g.strikeTimer <= 0) {
          state.gulls.splice(i, 1);
        }
      }
    }

    // Scuttling Clawd crabs
    for (let i = state.crabs.length - 1; i >= 0; i--) {
      const c = state.crabs[i];
      c.x += c.vx * step;
      c.y = clamp(c.y + (c.vy + Math.sin(state.time * 7 + c.phase) * 42) * step, SAND_MIN_Y + 12, SAND_MAX_Y - 12);
      if (Math.hypot(state.playerX - c.x, state.playerY - c.y) < c.r + 9) {
        damagePlayer();
      }
      if (c.x < -36 || c.x > CANVAS_W + 36) state.crabs.splice(i, 1);
    }
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action' || action === undefined) {
        reset();
      }
      return;
    }
    if (action === 'action') {
      triggerDash();
    }
  }

  function onRawKeyDown(e) {
    if (destroyed) return false;
    if (e?.code === 'KeyR') {
      e.preventDefault?.();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, SAND_MIN_X, SAND_MAX_X);
    state.pointerY = clamp(Number(y) || 220, SAND_MIN_Y, SAND_MAX_Y);
    if (state.gameOver) {
      reset();
      return;
    }
    triggerDash();
  }

  function onPointerMove(x, y) {
    if (destroyed) return;
    state.pointerActive = true;
    state.pointerX = clamp(Number(x) || CANVAS_W / 2, SAND_MIN_X, SAND_MAX_X);
    state.pointerY = clamp(Number(y) || 220, SAND_MIN_Y, SAND_MAX_Y);
  }

  function onPointerUp() {
    // Pointer move steers naturally; no action needed on release
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    ctx.save();
    if (state.shakeTimer > 0) {
      ctx.translate(randRange(-3, 3), randRange(-2, 2));
    }

    // Turquoise shoreline tide & golden beach sand
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, HUD_H, CANVAS_W, TIDE_Y - HUD_H);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(0, TIDE_Y, CANVAS_W, CANVAS_H - TIDE_Y);

    // Animated shore foam
    const tideOffset = Math.sin(state.time * 2.2) * 5;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, Math.round(TIDE_Y - 12 + tideOffset), CANVAS_W, 14);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, Math.round(TIDE_Y - 2 + tideOffset), CANVAS_W, 4);

    // Sand texture & boardwalk trim
    ctx.fillStyle = '#f59e0b';
    for (let i = 0; i < 18; i++) {
      const sx = (i * 67 + 29) % (CANVAS_W - 20) + 10;
      const sy = SAND_MIN_Y + 12 + ((i * 53) % (SAND_MAX_Y - SAND_MIN_Y - 24));
      ctx.fillRect(sx, sy, 4, 2);
    }
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, CANVAS_H - 12, CANVAS_W, 12);

    // Collectibles (Pearls & Starfish)
    for (const item of state.items) {
      const ix = Math.round(item.x);
      const iy = Math.round(item.y + Math.sin(state.time * 5 + item.phase) * 2);
      if (item.kind === 'pearl') {
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(ix, iy + 2, 9, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(ix, iy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(ix - 2, iy - 3, 2, 2);
      } else {
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(ix - 3, iy - 9, 6, 18);
        ctx.fillRect(ix - 9, iy - 3, 18, 6);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(ix - 2, iy - 2, 4, 4);
      }
    }

    // Diving Seagull shadows & strikes
    for (const g of state.gulls) {
      const gx = Math.round(g.x);
      const gy = Math.round(g.y);
      if (g.phase === 'warn') {
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 18);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.beginPath();
        ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pulse > 0.5 ? '#ef4444' : '#facc15';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(gx, gy, g.r, 0, Math.PI * 2);
        ctx.stroke();
        drawText(ctx, '!', gx, gy - 8, { color: '#ef4444', size: 14, align: 'center' });
        // Approaching gull silhouette above
        const dropY = gy - Math.round(g.timer * 75);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx - 10, dropY - 2, 20, 4);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(gx - 2, dropY + 2, 4, 3);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx - 15, gy - 5, 30, 8);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(gx - 18, gy - 8, 10, 5);
        ctx.fillRect(gx + 8, gy - 8, 10, 5);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(gx - 2, gy + 3, 5, 4);
      }
    }

    // Rolling Beach Balls
    for (const b of state.balls) {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(bx - 10, by + 10, 20, 4);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(b.spin);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-b.r + 2, -4, b.r * 2 - 4, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-4, -b.r + 2, 8, b.r * 2 - 4);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    }

    // Scuttling Clawd Crabs
    for (const c of state.crabs) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      const snap = Math.sin(state.time * 14 + c.phase) > 0 ? 2 : 0;
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(cx - 10, cy - 6, 20, 12);
      // Pincers
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(cx - 14, cy - 10 - snap, 6, 6);
      ctx.fillRect(cx + 8, cy - 10 - snap, 6, 6);
      // Legs
      ctx.fillStyle = '#9f1239';
      ctx.fillRect(cx - 13, cy + 4, 4, 5);
      ctx.fillRect(cx - 6, cy + 5, 4, 5);
      ctx.fillRect(cx + 2, cy + 5, 4, 5);
      ctx.fillRect(cx + 9, cy + 4, 4, 5);
      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 5, cy - 5, 3, 3);
      ctx.fillRect(cx + 2, cy - 5, 3, 3);
    }

    // Player Runner
    if (state.invulnTimer <= 0 || state.dashTimer > 0 || Math.floor(state.time * 16) % 2 === 0) {
      const px = Math.round(state.playerX);
      const py = Math.round(state.playerY);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.fillRect(px - 8, py + 10, 16, 4);
      // Dash aura
      if (state.dashTimer > 0) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Body & Sunhat
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(px - 7, py - 2, 14, 12);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(px - 6, py - 10, 12, 9);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px - 10, py - 12, 20, 4);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(px - 6, py - 15, 12, 4);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px - 3, py - 7, 2, 2);
      ctx.fillRect(px + 2, py - 7, 2, 2);
    }

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    // HUD
    drawHudBar(ctx, '#fb7185');
    drawText(ctx, `SCORE ${state.score}`, 10, 8, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeGetBest(api)}`, 132, 8, { color: '#facc15', size: 13 });
    drawText(ctx, `COMBO x${state.combo}`, 240, 8, { color: '#fb7185', size: 13 });
    drawText(ctx, state.dashCooldown <= 0 ? 'DASH READY' : 'RECHARGING', 332, 10, {
      color: state.dashCooldown <= 0 ? '#4ade80' : '#94a3b8',
      size: 10,
    });
    for (let h = 0; h < 3; h++) {
      drawHeart(ctx, 412 + h * 20, 9, h < state.hearts ? '#ef4444' : '#334155', 2);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'WIPEOUT!',
        subtitle: `Treasures Collected: ${state.collectedCount}`,
        score: state.score,
        best: safeGetBest(api),
        accent: '#fb7185',
      });
    }

    ctx.restore();
    drawScanlines(ctx, 0.06);
  }

  function destroy() {
    destroyed = true;
    state.items = [];
    state.balls = [];
    state.gulls = [];
    state.crabs = [];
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

export const HARBOR_GAME_FACTORIES = {
  harborCannon: createHarborCannonGame,
  regattaSail: createRegattaSailGame,
  crabDodge: createCrabDodgeGame,
};
