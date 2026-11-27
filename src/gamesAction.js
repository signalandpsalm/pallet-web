// Extra Action Minigames for PalletWeb (480x360 Canvas)
// Games: Grand Pixel Auto (gta1), Super Pixel Bros (mario)

const CANVAS_W = 480;
const CANVAS_H = 360;

export const EXTRA_ACTION_GAMES = {
  gta1: {
    id: 'gta1',
    title: 'GRAND PIXEL AUTO',
    subtitle: 'Top-Down City Drive',
    accentColor: '#f59e0b',
    controlsHint: 'UP/DOWN: Drive  |  LEFT/RIGHT: Steer  |  SPACE: Nitro',
    description: 'Race through city blocks, hit checkpoints & cash drops, and evade police cruisers!',
  },
  mario: {
    id: 'mario',
    title: 'SUPER PIXEL BROS',
    subtitle: 'Classic 2D Platformer',
    accentColor: '#ef4444',
    controlsHint: 'LEFT/RIGHT: Run  |  SPACE / UP: Jump  |  R: Restart',
    description: 'Run, jump, bump ? blocks, stomp mushroom foes, and reach the castle flagpole!',
  },
};

// ---------------------------------------------------------------------------
// Shared Canvas & Helper Utilities
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function drawScanlines(ctx, alpha = 0.08) {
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
  prompt = 'Press Space / R to Restart',
  accent = '#f59e0b',
}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 20, 0.8)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bw = 336;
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

  const promptY = score !== null ? by + 130 : by + 96;
  drawText(ctx, prompt, CANVAS_W / 2, promptY, {
    color: '#e2e8f0',
    size: 12,
    align: 'center',
  });
  ctx.restore();
}

function safeSfx(api, method) {
  try {
    api?.sfx?.(method);
  } catch {
    // Ignore audio errors in headless/mocked runs
  }
}

// ---------------------------------------------------------------------------
// 1. GRAND PIXEL AUTO (Top-Down City Drive)
// ---------------------------------------------------------------------------

export function createGta1Game(api) {
  const GRID_COLS = 7;
  const GRID_ROWS = 7;
  const ROAD_W = 96;
  const BLOCK_SIZE = 144;
  const CELL = ROAD_W + BLOCK_SIZE; // 240
  const WORLD_W = GRID_COLS * CELL + ROAD_W; // 1776
  const WORLD_H = GRID_ROWS * CELL + ROAD_W; // 1776
  const SIDEWALK = 12;
  const BLDG_SIZE = BLOCK_SIZE - SIDEWALK * 2; // 120

  const ROOF_THEMES = [
    { base: '#b91c1c', trim: '#ef4444', detail: '#7f1d1d', style: 'ac' },
    { base: '#1d4ed8', trim: '#60a5fa', detail: '#1e3a8a', style: 'skylight' },
    { base: '#b45309', trim: '#f59e0b', detail: '#78350f', style: 'helipad' },
    { base: '#0f766e', trim: '#2dd4bf', detail: '#134e4a', style: 'ac' },
    { base: '#6d28d9', trim: '#a78bfa', detail: '#4c1d95', style: 'skylight' },
    { base: '#374151', trim: '#9ca3af', detail: '#1f2937', style: 'terrace' },
  ];

  const TRAFFIC_COLORS = ['#38bdf8', '#4ade80', '#facc15', '#e879f9', '#fb923c', '#f8fafc'];

  const buildings = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const bx = c * CELL + ROAD_W + SIDEWALK;
      const by = r * CELL + ROAD_W + SIDEWALK;
      const theme = ROOF_THEMES[(r * 5 + c * 3) % ROOF_THEMES.length];
      buildings.push({ x: bx, y: by, w: BLDG_SIZE, h: BLDG_SIZE, theme, col: c, row: r });
    }
  }

  let player = null;
  let camX = 0;
  let camY = 0;
  let cash = 0;
  let wanted = 1;
  let heatPoints = 0;
  let checkpointsHit = 0;
  let hp = 100;
  let invulnTimer = 0;
  let checkpoint = null;
  let cashDrops = [];
  let traffic = [];
  let police = [];
  let particles = [];
  let popups = [];
  let elapsed = 0;
  let nitroSoundTimer = 0;
  let gameOver = false;

  function roadCenterX(col) {
    return col * CELL + ROAD_W / 2;
  }

  function roadCenterY(row) {
    return row * CELL + ROAD_W / 2;
  }

  function pickCheckpoint(avoidX, avoidY) {
    let best = null;
    for (let i = 0; i < 20; i++) {
      const c = Math.floor(Math.random() * (GRID_COLS + 1));
      const r = Math.floor(Math.random() * (GRID_ROWS + 1));
      const x = roadCenterX(c);
      const y = roadCenterY(r);
      const d = Math.hypot(x - avoidX, y - avoidY);
      if (d >= 420 && d <= 1250) {
        return { x, y, r: 24 };
      }
      if (!best || d > best.d) {
        best = { x, y, r: 24, d };
      }
    }
    return { x: best.x, y: best.y, r: 24 };
  }

  function spawnCashDrop(avoidX, avoidY) {
    for (let i = 0; i < 16; i++) {
      const horiz = Math.random() < 0.5;
      const c = Math.floor(Math.random() * (GRID_COLS + 1));
      const r = Math.floor(Math.random() * (GRID_ROWS + 1));
      const x = horiz
        ? clamp(c * CELL + ROAD_W + randRange(24, BLOCK_SIZE - 24), 40, WORLD_W - 40)
        : roadCenterX(c) + (Math.random() < 0.5 ? -20 : 20);
      const y = horiz
        ? roadCenterY(r) + (Math.random() < 0.5 ? -20 : 20)
        : clamp(r * CELL + ROAD_W + randRange(24, BLOCK_SIZE - 24), 40, WORLD_H - 40);
      if (Math.hypot(x - avoidX, y - avoidY) > 150) {
        return { x, y, r: 12, pulse: Math.random() * Math.PI * 2 };
      }
    }
    return { x: roadCenterX(1), y: roadCenterY(1), r: 12, pulse: 0 };
  }

  function spawnTrafficCar(idx) {
    const horiz = idx % 2 === 0;
    const laneOffset = 20;
    if (horiz) {
      const row = Math.floor(Math.random() * (GRID_ROWS + 1));
      const dir = Math.random() < 0.5 ? 1 : -1;
      const x = randRange(60, WORLD_W - 60);
      const y = roadCenterY(row) + (dir > 0 ? laneOffset : -laneOffset);
      return {
        x,
        y,
        angle: dir > 0 ? 0 : Math.PI,
        speed: randRange(75, 115),
        axis: 'x',
        dir,
        color: TRAFFIC_COLORS[idx % TRAFFIC_COLORS.length],
        r: 11,
      };
    }
    const col = Math.floor(Math.random() * (GRID_COLS + 1));
    const dir = Math.random() < 0.5 ? 1 : -1;
    const x = roadCenterX(col) + (dir > 0 ? -laneOffset : laneOffset);
    const y = randRange(60, WORLD_H - 60);
    return {
      x,
      y,
      angle: dir > 0 ? Math.PI / 2 : -Math.PI / 2,
      speed: randRange(75, 115),
      axis: 'y',
      dir,
      color: TRAFFIC_COLORS[idx % TRAFFIC_COLORS.length],
      r: 11,
    };
  }

  function spawnPoliceCruiser() {
    let sx = roadCenterX(0);
    let sy = roadCenterY(0);
    for (let i = 0; i < 16; i++) {
      const c = Math.floor(Math.random() * (GRID_COLS + 1));
      const r = Math.floor(Math.random() * (GRID_ROWS + 1));
      const cx = roadCenterX(c);
      const cy = roadCenterY(r);
      const d = Math.hypot(cx - player.x, cy - player.y);
      if (d > 340 && d < 850) {
        sx = cx;
        sy = cy;
        break;
      }
    }
    return {
      x: sx,
      y: sy,
      vx: 0,
      vy: 0,
      angle: Math.atan2(player.y - sy, player.x - sx),
      speed: 145 + wanted * 16,
      r: 12,
      sirenPhase: Math.random() * Math.PI * 2,
    };
  }

  function addParticles(x, y, color, count, speed = 80, life = 0.4) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = randRange(speed * 0.3, speed);
      particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life,
        maxLife: life,
        color,
        size: randRange(2, 4),
      });
    }
  }

  function addPopup(x, y, text, color = '#facc15') {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function resolveBuildingCollision(entity) {
    let hit = false;
    // Clamp to world boundaries
    if (entity.x < entity.r + 4) {
      entity.x = entity.r + 4;
      hit = true;
    } else if (entity.x > WORLD_W - entity.r - 4) {
      entity.x = WORLD_W - entity.r - 4;
      hit = true;
    }
    if (entity.y < entity.r + 4) {
      entity.y = entity.r + 4;
      hit = true;
    } else if (entity.y > WORLD_H - entity.r - 4) {
      entity.y = WORLD_H - entity.r - 4;
      hit = true;
    }

    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      const closestX = clamp(entity.x, b.x, b.x + b.w);
      const closestY = clamp(entity.y, b.y, b.y + b.h);
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < entity.r * entity.r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = entity.r - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Inside building fallback: push out nearest side
          entity.y = b.y - entity.r;
        }
        hit = true;
      }
    }
    return hit;
  }

  function damagePlayer(amount, msg) {
    if (invulnTimer > 0 || gameOver) return;
    hp = Math.max(0, hp - amount);
    invulnTimer = 0.55;
    safeSfx(api, 'playHit');
    addParticles(player.x, player.y, '#f87171', 10, 120, 0.45);
    if (hp <= 0) {
      gameOver = true;
      api?.setStatus?.('WRECKED! Police caught up to you.');
      safeSfx(api, 'playGameOver');
    } else if (msg) {
      api?.setStatus?.(msg);
    }
  }

  function updateWantedStatus() {
    const prev = wanted;
    if (heatPoints >= 4) wanted = 3;
    else if (heatPoints >= 2) wanted = 2;
    else wanted = 1;
    if (wanted > prev) {
      api?.setStatus?.(`WANTED LEVEL ${wanted} STARS! Watch for cruisers!`);
    }
  }

  function reset() {
    const startX = roadCenterX(2);
    const startY = roadCenterY(2);
    player = {
      x: startX,
      y: startY,
      angle: 0,
      speed: 0,
      nitro: 100,
      r: 11,
    };
    cash = 0;
    wanted = 1;
    heatPoints = 0;
    checkpointsHit = 0;
    hp = 100;
    invulnTimer = 0;
    elapsed = 0;
    nitroSoundTimer = 0;
    gameOver = false;
    particles = [];
    popups = [];

    checkpoint = pickCheckpoint(startX, startY);
    cashDrops = [];
    for (let i = 0; i < 12; i++) {
      cashDrops.push(spawnCashDrop(startX, startY));
    }
    traffic = [];
    for (let i = 0; i < 12; i++) {
      traffic.push(spawnTrafficCar(i));
    }
    police = [spawnPoliceCruiser()];

    camX = clamp(player.x - CANVAS_W / 2, 0, WORLD_W - CANVAS_W);
    camY = clamp(player.y - CANVAS_H / 2, 0, WORLD_H - CANVAS_H);

    api?.setScore?.(0);
    api?.setStatus?.('Hit yellow beacons & cash stacks. Evade cruisers!');
  }

  function update(dt, held = {}) {
    const step = Math.min(dt || 0, 0.05);
    elapsed += step;

    if (gameOver) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.life -= step;
        if (p.life <= 0) particles.splice(i, 1);
      }
      return;
    }

    if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - step);
    if (nitroSoundTimer > 0) nitroSoundTimer = Math.max(0, nitroSoundTimer - step);

    // Player driving physics
    const boosting = Boolean(held.action && player.nitro > 2 && (held.up || Math.abs(player.speed) > 25));
    const maxSpeed = boosting ? 360 : 235;
    const accel = boosting ? 480 : 300;

    if (boosting) {
      player.nitro = Math.max(0, player.nitro - 38 * step);
      if (nitroSoundTimer <= 0) {
        safeSfx(api, 'playShoot');
        nitroSoundTimer = 0.22;
      }
      const bx = player.x - Math.cos(player.angle) * 14;
      const by = player.y - Math.sin(player.angle) * 14;
      particles.push({
        x: bx + randRange(-3, 3),
        y: by + randRange(-3, 3),
        vx: -Math.cos(player.angle) * 90 + randRange(-25, 25),
        vy: -Math.sin(player.angle) * 90 + randRange(-25, 25),
        life: 0.26,
        maxLife: 0.26,
        color: Math.random() < 0.5 ? '#f59e0b' : '#38bdf8',
        size: 3.5,
      });
    } else {
      player.nitro = Math.min(100, player.nitro + 15 * step);
    }

    if (held.up) {
      player.speed += accel * step;
    } else if (held.down) {
      if (player.speed > 15) {
        player.speed -= 420 * step; // strong brakes
      } else {
        player.speed -= 210 * step; // reverse
      }
    } else {
      // Coasting drag
      const drag = 190 * step;
      if (Math.abs(player.speed) <= drag) player.speed = 0;
      else player.speed -= Math.sign(player.speed) * drag;
    }

    player.speed = clamp(player.speed, -115, maxSpeed);

    // Steering scales smoothly with speed, reversing cleanly
    const steerInput = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (steerInput !== 0) {
      const speedFactor = clamp(Math.abs(player.speed) / 95, 0.35, 1);
      const dirSign = player.speed < -10 ? -1 : 1;
      player.angle += steerInput * 3.35 * speedFactor * dirSign * step;
    }

    const prevSpeed = Math.abs(player.speed);
    player.x += Math.cos(player.angle) * player.speed * step;
    player.y += Math.sin(player.angle) * player.speed * step;

    if (resolveBuildingCollision(player)) {
      if (prevSpeed > 155) {
        damagePlayer(6, 'Watch the buildings!');
      }
      player.speed *= 0.45;
    }

    // Checkpoint beacon pickup
    if (checkpoint && Math.hypot(player.x - checkpoint.x, player.y - checkpoint.y) < player.r + checkpoint.r) {
      cash += 100;
      checkpointsHit += 1;
      hp = Math.min(100, hp + 8);
      if (checkpointsHit % 2 === 0) {
        heatPoints += 1;
        updateWantedStatus();
      }
      api?.setScore?.(cash);
      safeSfx(api, 'playWin');
      addParticles(checkpoint.x, checkpoint.y, '#facc15', 16, 130, 0.55);
      addPopup(checkpoint.x, checkpoint.y - 12, '+$100', '#facc15');
      api?.setStatus?.(`Checkpoint cleared! +$100  (${wanted}★ Wanted)`);
      checkpoint = pickCheckpoint(player.x, player.y);
    }

    // Cash stack pickups
    for (let i = 0; i < cashDrops.length; i++) {
      const drop = cashDrops[i];
      drop.pulse += step * 4;
      if (Math.hypot(player.x - drop.x, player.y - drop.y) < player.r + drop.r) {
        cash += 50;
        api?.setScore?.(cash);
        safeSfx(api, 'playPickup');
        addParticles(drop.x, drop.y, '#4ade80', 10, 90, 0.4);
        addPopup(drop.x, drop.y - 10, '+$50', '#4ade80');
        cashDrops[i] = spawnCashDrop(player.x, player.y);
      }
    }

    // Moving traffic cars
    for (let i = 0; i < traffic.length; i++) {
      const car = traffic[i];
      if (car.axis === 'x') {
        car.x += car.dir * car.speed * step;
        if (car.x < 24) {
          car.x = WORLD_W - 24;
        } else if (car.x > WORLD_W - 24) {
          car.x = 24;
        }
      } else {
        car.y += car.dir * car.speed * step;
        if (car.y < 24) {
          car.y = WORLD_H - 24;
        } else if (car.y > WORLD_H - 24) {
          car.y = 24;
        }
      }

      const dx = player.x - car.x;
      const dy = player.y - car.y;
      const dist = Math.hypot(dx, dy);
      const minD = player.r + car.r;
      if (dist < minD && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minD - dist;
        player.x += nx * overlap * 0.7;
        player.y += ny * overlap * 0.7;
        car.x -= nx * overlap * 0.3;
        car.y -= ny * overlap * 0.3;
        player.speed *= 0.5;
        heatPoints += 1;
        updateWantedStatus();
        damagePlayer(10, 'Traffic collision! Heat rising!');
      }
    }

    // Spawn police to match wanted stars
    const desiredPolice = wanted;
    while (police.length < desiredPolice) {
      police.push(spawnPoliceCruiser());
    }

    // Police cruiser pursuit AI (block-aware road steering)
    for (let i = 0; i < police.length; i++) {
      const cop = police[i];
      cop.sirenPhase += step * 11;
      const copMaxSpeed = 148 + wanted * 18;
      const toPlayerX = player.x - cop.x;
      const toPlayerY = player.y - cop.y;
      const distToPlayer = Math.hypot(toPlayerX, toPlayerY);

      // Desired direction toward player
      let tx = toPlayerX / Math.max(1, distToPlayer);
      let ty = toPlayerY / Math.max(1, distToPlayer);

      // Probe ahead for building blocks so cruisers steer cleanly down avenues
      const probeX = cop.x + tx * 34;
      const probeY = cop.y + ty * 34;
      let blocked = false;
      for (let bIdx = 0; bIdx < buildings.length; bIdx++) {
        const b = buildings[bIdx];
        if (
          probeX > b.x - 10 && probeX < b.x + b.w + 10 &&
          probeY > b.y - 10 && probeY < b.y + b.h + 10
        ) {
          blocked = true;
          break;
        }
      }

      if (blocked) {
        // Choose whichever road axis is freer toward player
        const modX = cop.x % CELL;
        const modY = cop.y % CELL;
        const onVerticalRoad = modX < ROAD_W;
        const onHorizontalRoad = modY < ROAD_W;
        if (onVerticalRoad && !onHorizontalRoad) {
          tx = 0;
          ty = toPlayerY >= 0 ? 1 : -1;
        } else if (onHorizontalRoad && !onVerticalRoad) {
          tx = toPlayerX >= 0 ? 1 : -1;
          ty = 0;
        } else {
          if (Math.abs(toPlayerX) > Math.abs(toPlayerY)) {
            tx = Math.sign(toPlayerX) || 1;
            ty = 0;
          } else {
            tx = 0;
            ty = Math.sign(toPlayerY) || 1;
          }
        }
      }

      const targetAngle = Math.atan2(ty, tx);
      let diff = targetAngle - cop.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      cop.angle += clamp(diff, -3.4 * step, 3.4 * step);

      cop.x += Math.cos(cop.angle) * copMaxSpeed * step;
      cop.y += Math.sin(cop.angle) * copMaxSpeed * step;
      resolveBuildingCollision(cop);

      // Police vs Player collision
      const dx = player.x - cop.x;
      const dy = player.y - cop.y;
      const dist = Math.hypot(dx, dy);
      const minD = player.r + cop.r;
      if (dist < minD && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minD - dist;
        player.x += nx * overlap * 0.65;
        player.y += ny * overlap * 0.65;
        cop.x -= nx * overlap * 0.35;
        cop.y -= ny * overlap * 0.35;
        player.speed *= 0.55;
        damagePlayer(15, 'Rammed by Police Cruiser!');
      }
    }

    // Update particles & popups
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.life -= step;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 26 * step;
      pop.life -= step;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    // Smooth camera follow
    const targetCamX = clamp(player.x - CANVAS_W / 2, 0, WORLD_W - CANVAS_W);
    const targetCamY = clamp(player.y - CANVAS_H / 2, 0, WORLD_H - CANVAS_H);
    camX += (targetCamX - camX) * Math.min(1, step * 10);
    camY += (targetCamY - camY) * Math.min(1, step * 10);
  }

  function drawCarSprite(ctx, x, y, angle, bodyColor, isPolice = false, sirenPhase = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(-13, -6, 28, 16);

    // Tires
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-11, -9, 6, 3);
    ctx.fillRect(5, -9, 6, 3);
    ctx.fillRect(-11, 6, 6, 3);
    ctx.fillRect(5, 6, 6, 3);

    // Main chassis
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-13, -7, 26, 14);

    // Police two-tone roof/doors
    if (isPolice) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-5, -7, 10, 14);
    } else {
      // Racing stripe for player or roof trim
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(-11, -2, 22, 4);
    }

    // Windshield & rear glass
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2, -5, 5, 10);
    ctx.fillRect(-9, -5, 4, 10);

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(11, -6, 2, 3);
    ctx.fillRect(11, 3, 2, 3);

    // Taillights
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-13, -6, 2, 3);
    ctx.fillRect(-13, 3, 2, 3);

    // Police lightbar
    if (isPolice) {
      const redOn = Math.sin(sirenPhase) >= 0;
      ctx.fillStyle = redOn ? '#ef4444' : '#7f1d1d';
      ctx.fillRect(-2, -5, 4, 5);
      ctx.fillStyle = redOn ? '#1e3a8a' : '#3b82f6';
      ctx.fillRect(-2, 0, 4, 5);

      // Subtle siren glow
      ctx.fillStyle = redOn ? 'rgba(239, 68, 68, 0.22)' : 'rgba(59, 130, 246, 0.22)';
      ctx.beginPath();
      ctx.arc(0, redOn ? -4 : 4, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function draw(ctx) {
    // Asphalt base
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // Road lane markings (only visible range)
    const startCol = Math.max(0, Math.floor(camX / CELL));
    const endCol = Math.min(GRID_COLS, Math.ceil((camX + CANVAS_W) / CELL));
    const startRow = Math.max(0, Math.floor(camY / CELL));
    const endRow = Math.min(GRID_ROWS, Math.ceil((camY + CANVAS_H) / CELL));

    // Vertical & horizontal dashed center lines + crosswalks
    ctx.fillStyle = '#facc15';
    for (let c = startCol; c <= endCol; c++) {
      const rx = roadCenterX(c);
      for (let r = startRow; r < endRow; r++) {
        const y0 = r * CELL + ROAD_W + 8;
        const y1 = (r + 1) * CELL - 8;
        for (let y = y0; y < y1; y += 22) {
          ctx.fillRect(rx - 1.5, y, 3, 12);
        }
      }
    }
    for (let r = startRow; r <= endRow; r++) {
      const ry = roadCenterY(r);
      for (let c = startCol; c < endCol; c++) {
        const x0 = c * CELL + ROAD_W + 8;
        const x1 = (c + 1) * CELL - 8;
        for (let x = x0; x < x1; x += 22) {
          ctx.fillRect(x, ry - 1.5, 12, 3);
        }
      }
    }

    // White crosswalk stripes around intersections
    ctx.fillStyle = 'rgba(241, 245, 249, 0.75)';
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const ix = c * CELL;
        const iy = r * CELL;
        for (let k = 12; k < ROAD_W - 12; k += 14) {
          if (r < GRID_ROWS) ctx.fillRect(ix + k, iy + ROAD_W - 6, 8, 5);
          if (c < GRID_COLS) ctx.fillRect(ix + ROAD_W - 6, iy + k, 5, 8);
        }
      }
    }

    // City blocks: sidewalks + pixel-art building roofs
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (
        b.x + b.w + SIDEWALK < camX || b.x - SIDEWALK > camX + CANVAS_W ||
        b.y + b.h + SIDEWALK < camY || b.y - SIDEWALK > camY + CANVAS_H
      ) {
        continue;
      }

      // Sidewalk pad
      ctx.fillStyle = '#64748b';
      ctx.fillRect(b.x - SIDEWALK, b.y - SIDEWALK, b.w + SIDEWALK * 2, b.h + SIDEWALK * 2);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - SIDEWALK + 1, b.y - SIDEWALK + 1, b.w + SIDEWALK * 2 - 2, b.h + SIDEWALK * 2 - 2);

      // Building shadow onto sidewalk
      ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
      ctx.fillRect(b.x + 6, b.y + 6, b.w, b.h);

      // Building roof base
      ctx.fillStyle = b.theme.base;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = b.theme.trim;
      ctx.fillRect(b.x, b.y, b.w, 6);
      ctx.fillRect(b.x, b.y, 6, b.h);
      ctx.fillStyle = b.theme.detail;
      ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
      ctx.fillStyle = b.theme.base;
      ctx.fillRect(b.x + 12, b.y + 12, b.w - 24, b.h - 24);

      // Pixel roof details
      if (b.theme.style === 'ac') {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(b.x + 24, b.y + 24, 24, 18);
        ctx.fillRect(b.x + 70, b.y + 72, 26, 20);
        ctx.fillStyle = '#475569';
        ctx.fillRect(b.x + 28, b.y + 28, 16, 10);
        ctx.fillRect(b.x + 74, b.y + 76, 18, 12);
      } else if (b.theme.style === 'skylight') {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(b.x + 28, b.y + 28, 64, 64);
        ctx.fillStyle = b.theme.detail;
        ctx.fillRect(b.x + 58, b.y + 28, 4, 64);
        ctx.fillRect(b.x + 28, b.y + 58, 64, 4);
      } else if (b.theme.style === 'helipad') {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(b.x + 48, b.y + 44, 5, 32);
        ctx.fillRect(b.x + 67, b.y + 44, 5, 32);
        ctx.fillRect(b.x + 48, b.y + 57, 24, 6);
      } else {
        ctx.fillStyle = '#15803d';
        ctx.fillRect(b.x + 22, b.y + 22, 76, 76);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(b.x + 30, b.y + 30, 18, 18);
        ctx.fillRect(b.x + 72, b.y + 72, 18, 18);
      }
    }

    // Active checkpoint beacon
    if (checkpoint) {
      const pulse = 1 + Math.sin(elapsed * 6) * 0.16;
      ctx.save();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(checkpoint.x, checkpoint.y, checkpoint.r * pulse * 1.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(checkpoint.x, checkpoint.y, checkpoint.r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(checkpoint.x, checkpoint.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cash pickup stacks
    for (let i = 0; i < cashDrops.length; i++) {
      const d = cashDrops[i];
      const bob = Math.sin(d.pulse) * 2;
      ctx.fillStyle = '#166534';
      ctx.fillRect(d.x - 9, d.y - 6 + bob, 18, 12);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(d.x - 8, d.y - 5 + bob, 16, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(d.x - 2, d.y - 5 + bob, 4, 10);
      drawText(ctx, '$', d.x, d.y - 6 + bob, {
        color: '#052e16',
        shadow: null,
        size: 11,
        align: 'center',
      });
    }

    // Traffic cars
    for (let i = 0; i < traffic.length; i++) {
      const car = traffic[i];
      drawCarSprite(ctx, car.x, car.y, car.angle, car.color, false);
    }

    // Police cruisers
    for (let i = 0; i < police.length; i++) {
      const cop = police[i];
      drawCarSprite(ctx, cop.x, cop.y, cop.angle, '#111827', true, cop.sirenPhase);
    }

    // Player sports car (flash during invuln)
    if (invulnTimer <= 0 || Math.floor(invulnTimer * 18) % 2 === 0) {
      drawCarSprite(ctx, player.x, player.y, player.angle, '#ef4444', false);
    }

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Score popups
    for (let i = 0; i < popups.length; i++) {
      const pop = popups[i];
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        size: 13,
        align: 'center',
      });
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Off-screen checkpoint directional arrow on HUD edge
    if (checkpoint && !gameOver) {
      const sx = checkpoint.x - camX;
      const sy = checkpoint.y - camY;
      if (sx < 16 || sx > CANVAS_W - 16 || sy < 44 || sy > CANVAS_H - 16) {
        const cx = CANVAS_W / 2;
        const cy = CANVAS_H / 2 + 14;
        const ang = Math.atan2(sy - cy, sx - cx);
        const ax = clamp(cx + Math.cos(ang) * 210, 24, CANVAS_W - 24);
        const ay = clamp(cy + Math.sin(ang) * 150, 50, CANVAS_H - 22);

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.lineTo(-7, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Top HUD bar
    ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
    ctx.fillRect(0, 0, CANVAS_W, 34);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 33, CANVAS_W, 1);

    drawText(ctx, `CASH:$${cash}`, 10, 9, { color: '#4ade80', size: 13 });

    // Wanted stars
    let starsStr = '';
    for (let s = 1; s <= 3; s++) starsStr += s <= wanted ? '★' : '☆';
    drawText(ctx, `WANTED:${starsStr}`, 128, 9, { color: '#facc15', size: 13 });

    // HP bar
    drawText(ctx, 'HP', 252, 9, { color: '#e2e8f0', size: 13 });
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(276, 11, 74, 11);
    const hpColor = hp > 55 ? '#4ade80' : hp > 28 ? '#f59e0b' : '#ef4444';
    ctx.fillStyle = hpColor;
    ctx.fillRect(278, 13, Math.round((70 * hp) / 100), 7);

    const best = Math.max(api?.getBest?.() ?? 0, cash);
    drawText(ctx, `BEST:$${best}`, CANVAS_W - 10, 9, {
      color: '#cbd5e1',
      size: 13,
      align: 'right',
    });

    // Nitro bar bottom-left
    ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
    ctx.fillRect(8, CANVAS_H - 22, 108, 14);
    drawText(ctx, 'NITRO', 12, CANVAS_H - 20, { color: '#38bdf8', size: 10, shadow: null });
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(50, CANVAS_H - 18, 60, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(50, CANVAS_H - 18, Math.round((60 * player.nitro) / 100), 6);

    drawScanlines(ctx, 0.06);

    if (gameOver) {
      drawOverlayBox(ctx, {
        title: 'BUSTED / WRECKED',
        subtitle: `Checkpoints: ${checkpointsHit}  |  Wanted: ${wanted}★`,
        scoreLabel: 'CASH',
        score: cash,
        best: Math.max(api?.getBest?.() ?? 0, cash),
        prompt: 'Press Space / R to Restart',
        accent: '#f59e0b',
      });
    }
  }

  function onAction(action) {
    if (gameOver && action === 'action') {
      reset();
    }
  }

  reset();
  return { reset, update, draw, onAction };
}

// ---------------------------------------------------------------------------
// 2. SUPER PIXEL BROS (Classic 2D Platformer)
// ---------------------------------------------------------------------------

export function createMarioGame(api) {
  const TILE = 32;
  const ROWS = 11; // 11 * 32 = 352 (+8px bottom earth strip = 360)
  const LEVEL_COLS = 96;
  const WORLD_W = LEVEL_COLS * TILE;
  const JUMP_VY = -560;
  const GRAVITY = 1320;
  const GRAVITY_CUT = 2600;

  let tiles = [];
  let blockBounces = new Map();
  let coins = [];
  let poppingCoins = [];
  let powerups = [];
  let particles = [];
  let enemies = [];
  let popups = [];
  let clouds = [];
  let hills = [];
  let player = null;
  let camX = 0;
  let score = 0;
  let lives = 3;
  let stage = 1;
  let flagX = (LEVEL_COLS - 8) * TILE;
  let flagSlideY = 0;
  let stageClearTimer = 0;
  let stageBannerTimer = 0;
  let gameOver = false;
  let animTime = 0;
  let lastSafeX = 64;
  let lastSafeY = 250;

  function keyOf(r, c) {
    return `${r},${c}`;
  }

  function isSolidTile(ch) {
    return ch === 'G' || ch === 'B' || ch === '?' || ch === 'M' || ch === 'S' || ch === 'P' || ch === 'p';
  }

  function getTile(r, c) {
    if (c < 0 || c >= LEVEL_COLS) return c < 0 ? 'G' : '.';
    if (r < 0) return '.';
    if (r >= ROWS) return '.';
    return tiles[r][c];
  }

  function setTile(r, c, ch) {
    if (r >= 0 && r < ROWS && c >= 0 && c < LEVEL_COLS) {
      tiles[r][c] = ch;
    }
  }

  function buildStage(stageNum) {
    const keepSuper = Boolean(player?.isSuper);
    tiles = Array.from({ length: ROWS }, () => Array(LEVEL_COLS).fill('.'));
    blockBounces = new Map();
    coins = [];
    poppingCoins = [];
    powerups = [];
    particles = [];
    enemies = [];
    popups = [];
    stageClearTimer = 0;
    flagSlideY = 0;

    // Base ground on rows 9 & 10
    for (let c = 0; c < LEVEL_COLS; c++) {
      tiles[9][c] = 'G';
      tiles[10][c] = 'G';
    }

    // Pit gaps (safe start 0..10 and safe end 80..95)
    const pitPositions = [19, 34, 52, 68];
    for (let i = 0; i < pitPositions.length; i++) {
      const start = pitPositions[i] + ((stageNum + i) % 2);
      const width = i % 2 === 0 ? 2 : 3;
      for (let w = 0; w < width; w++) {
        tiles[9][start + w] = '.';
        tiles[10][start + w] = '.';
      }
    }

    // Brick platforms & ? / Super Mushroom (M) blocks
    // Keep at least 2 clear columns around every pipe and open sky above pipes.
    const addPlatform = (col, row, pattern) => {
      for (let i = 0; i < pattern.length; i++) {
        if (pattern[i] !== '.') {
          setTile(row, col + i, pattern[i]);
        }
      }
    };

    addPlatform(8, 6, 'BMB?B');
    addPlatform(10, 3, '??');
    addPlatform(23, 6, 'B?B');
    addPlatform(39, 6, 'BMB?B');
    addPlatform(40, 3, '??');
    addPlatform(55, 6, 'B?BB');
    addPlatform(65, 6, '?B?');
    addPlatform(73, 6, 'B?B');
    addPlatform(73, 3, 'M??');

    // Green warp pipes (2 tiles wide: 'P' left, 'p' right)
    const pipes = [
      { c: 15, h: 2 },
      { c: 28, h: 3 },
      { c: 48, h: 2 },
      { c: 61, h: 3 },
    ];
    for (let i = 0; i < pipes.length; i++) {
      const p = pipes[i];
      for (let r = 9 - p.h; r < 9; r++) {
        setTile(r, p.c, 'P');
        setTile(r, p.c + 1, 'p');
      }
    }

    // Brick staircase before flagpole
    const stairBase = LEVEL_COLS - 16;
    for (let stepIdx = 0; stepIdx < 4; stepIdx++) {
      for (let h = 0; h <= stepIdx; h++) {
        setTile(8 - h, stairBase + stepIdx, 'B');
      }
    }

    // Flagpole column
    flagX = (LEVEL_COLS - 8) * TILE + TILE / 2;

    // Floating spinning gold coins
    const coinSpots = [
      [6, 7], [7, 7], [10, 4], [11, 4],
      [19, 6], [20, 6], [24, 4], [25, 4],
      [34, 4], [35, 4], [41, 4], [42, 4],
      [52, 6], [53, 6], [56, 4], [57, 4],
      [69, 6], [70, 6], [74, 4], [75, 4],
    ];
    for (let i = 0; i < coinSpots.length; i++) {
      const [c, r] = coinSpots[i];
      coins.push({
        x: c * TILE + TILE / 2,
        y: r * TILE + TILE / 2,
        collected: false,
        phase: i * 0.5,
      });
    }

    // Patrolling mushroom enemies (density & speed scale with stage)
    const baseEnemyCols = [11, 22, 31, 42, 51, 58, 66, 74];
    if (stageNum >= 2) baseEnemyCols.push(13, 45, 77);
    if (stageNum >= 3) baseEnemyCols.push(25, 38, 75);

    const enemySpeed = 52 + (stageNum - 1) * 16;
    for (let i = 0; i < baseEnemyCols.length; i++) {
      const col = baseEnemyCols[i];
      // Place on ground or row-6 platform if over a pit
      let spawnRow = 8;
      if (getTile(9, col) !== 'G') {
        spawnRow = isSolidTile(getTile(6, col)) ? 5 : -1;
      }
      if (spawnRow >= 0 && !isSolidTile(getTile(spawnRow, col))) {
        enemies.push({
          x: col * TILE + 4,
          y: spawnRow * TILE + 4,
          w: 24,
          h: 24,
          vx: (i % 2 === 0 ? -1 : 1) * enemySpeed,
          vy: 0,
          active: false,
          squashed: false,
          squashTimer: 0,
        });
      }
    }

    // Decorative clouds & hills
    clouds = [];
    for (let c = 2; c < LEVEL_COLS; c += 9) {
      clouds.push({ x: c * TILE, y: 36 + ((c * 17) % 52), w: 56 + (c % 3) * 16 });
    }
    hills = [];
    for (let c = 0; c < LEVEL_COLS; c += 12) {
      hills.push({ x: c * TILE, w: 96 + (c % 2) * 32, h: 48 + (c % 3) * 18 });
    }

    const startH = keepSuper ? 36 : 28;
    player = {
      x: 48,
      y: 9 * TILE - startH,
      w: 22,
      h: startH,
      vx: 0,
      vy: 0,
      facing: 1,
      isSuper: keepSuper,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      invulnTimer: 0,
      walkCycle: 0,
    };
    lastSafeX = player.x;
    lastSafeY = player.y;
    camX = 0;
  }

  function reset() {
    score = 0;
    lives = 3;
    stage = 1;
    gameOver = false;
    stageBannerTimer = 1.1;
    animTime = 0;
    player = null;
    buildStage(1);
    api?.setScore?.(0);
    api?.setStatus?.('Stage 1: Stomp mushrooms, bump ? blocks, reach the flag!');
  }

  function addPopup(x, y, text, color = '#facc15') {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function spawnBrickParticles(r, c) {
    const cx = c * TILE + TILE / 2;
    const cy = r * TILE + TILE / 2;
    const dirs = [
      [-95, -240],
      [95, -240],
      [-65, -140],
      [65, -140],
    ];
    for (let i = 0; i < dirs.length; i++) {
      particles.push({
        x: cx - 5 + (i % 2) * 10,
        y: cy - 5 + Math.floor(i / 2) * 10,
        vx: dirs[i][0],
        vy: dirs[i][1],
        life: 0.55,
      });
    }
  }

  function hurtOrRespawnPlayer(fromPit = false) {
    if (gameOver || stageClearTimer > 0) return;
    if (!fromPit && player.invulnTimer > 0) return;

    if (!fromPit && player.isSuper) {
      player.isSuper = false;
      player.y += player.h - 28;
      player.h = 28;
      player.invulnTimer = 1.6;
      player.vy = -220;
      player.vx = -player.facing * 110;
      safeSfx(api, 'playHit');
      api?.setStatus?.('Shrunk back to Small Mario!');
      return;
    }

    lives -= 1;
    safeSfx(api, 'playHit');

    if (lives <= 0) {
      lives = 0;
      gameOver = true;
      api?.setStatus?.('GAME OVER! Out of lives.');
      safeSfx(api, 'playGameOver');
      return;
    }

    player.invulnTimer = 1.5;
    if (fromPit) {
      player.isSuper = false;
      player.h = 28;
      player.x = lastSafeX;
      player.y = Math.min(lastSafeY, 9 * TILE - player.h) - 8;
      player.vx = 0;
      player.vy = 0;
      api?.setStatus?.(`Fell in a pit! ${lives} ${lives === 1 ? 'life' : 'lives'} left.`);
    } else {
      player.vy = -240;
      player.vx = -player.facing * 120;
      api?.setStatus?.(`Ouch! ${lives} ${lives === 1 ? 'life' : 'lives'} left.`);
    }
  }

  function bumpBlock(r, c) {
    const ch = getTile(r, c);
    if (ch !== '?' && ch !== 'M' && ch !== 'B') return;

    // Defeat any mushroom enemy standing directly on top of the bumped tile
    const tileLeft = c * TILE;
    const tileRight = (c + 1) * TILE;
    const tileTop = r * TILE;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.squashed) continue;
      const horizOverlap = e.x + e.w > tileLeft && e.x < tileRight;
      const standingOnTop = Math.abs(e.y + e.h - tileTop) <= 6;
      if (horizOverlap && standingOnTop) {
        e.squashed = true;
        e.squashTimer = 0.28;
        score += 100;
        api?.setScore?.(score);
        safeSfx(api, 'playJump');
        addPopup(e.x + e.w / 2, e.y - 8, '+100', '#4ade80');
      }
    }

    if (ch === '?') {
      setTile(r, c, 'S');
      blockBounces.set(keyOf(r, c), 0.18);
      score += 100;
      api?.setScore?.(score);
      safeSfx(api, 'playPickup');
      const bx = c * TILE + TILE / 2;
      const by = r * TILE;
      poppingCoins.push({ x: bx, y: by - 8, vy: -220, life: 0.45 });
      addPopup(bx, by - 18, '+100', '#facc15');
    } else if (ch === 'M') {
      setTile(r, c, 'S');
      blockBounces.set(keyOf(r, c), 0.18);
      safeSfx(api, 'playPickup');
      powerups.push({
        x: c * TILE + 4,
        y: r * TILE - 24,
        w: 24,
        h: 24,
        vx: 75,
        vy: 0,
      });
    } else if (ch === 'B') {
      if (player.isSuper) {
        setTile(r, c, '.');
        blockBounces.delete(keyOf(r, c));
        spawnBrickParticles(r, c);
        score += 50;
        api?.setScore?.(score);
        safeSfx(api, 'playBlip');
        addPopup(c * TILE + TILE / 2, r * TILE - 10, '+50', '#fb923c');
      } else {
        blockBounces.set(keyOf(r, c), 0.14);
        safeSfx(api, 'playBlip');
      }
    }
  }

  function resolveEntityMapX(ent) {
    const topRow = Math.floor((ent.y + 2) / TILE);
    const botRow = Math.floor((ent.y + ent.h - 0.01) / TILE);
    if (ent.vx > 0) {
      const rightCol = Math.floor((ent.x + ent.w - 0.01) / TILE);
      for (let r = topRow; r <= botRow; r++) {
        if (isSolidTile(getTile(r, rightCol))) {
          ent.x = rightCol * TILE - ent.w;
          return true;
        }
      }
    } else if (ent.vx < 0) {
      const leftCol = Math.floor(ent.x / TILE);
      for (let r = topRow; r <= botRow; r++) {
        if (isSolidTile(getTile(r, leftCol))) {
          ent.x = (leftCol + 1) * TILE;
          return true;
        }
      }
    }
    return false;
  }

  function resolveEntityMapY(ent, isPlayer = false) {
    const leftCol = Math.floor((ent.x + 2) / TILE);
    const rightCol = Math.floor((ent.x + ent.w - 0.01) / TILE);
    if (ent.vy >= 0) {
      const botRow = Math.floor((ent.y + ent.h - 0.01) / TILE);
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(getTile(botRow, c))) {
          ent.y = botRow * TILE - ent.h;
          ent.vy = 0;
          return 'ground';
        }
      }
    } else {
      const topRow = Math.floor(ent.y / TILE);
      let bumped = false;
      for (let c = leftCol; c <= rightCol; c++) {
        if (isSolidTile(getTile(topRow, c))) {
          ent.y = (topRow + 1) * TILE;
          ent.vy = 0;
          if (isPlayer && !bumped) {
            // Bump the tile closest to player center
            const centerCol = Math.floor((ent.x + ent.w / 2) / TILE);
            const targetCol = isSolidTile(getTile(topRow, centerCol)) ? centerCol : c;
            bumpBlock(topRow, targetCol);
            bumped = true;
          }
          return 'ceiling';
        }
      }
    }
    return null;
  }

  function update(dt, held = {}) {
    const step = Math.min(dt || 0, 0.05);
    animTime += step;

    if (stageBannerTimer > 0) stageBannerTimer = Math.max(0, stageBannerTimer - step);

    // Animate block bounces, popping coins, brick particles, popups even during stage clear
    for (const [k, t] of blockBounces.entries()) {
      if (t - step <= 0) blockBounces.delete(k);
      else blockBounces.set(k, t - step);
    }
    for (let i = poppingCoins.length - 1; i >= 0; i--) {
      const pc = poppingCoins[i];
      pc.vy += 650 * step;
      pc.y += pc.vy * step;
      pc.life -= step;
      if (pc.life <= 0) poppingCoins.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.vy += 800 * step;
      pt.x += pt.vx * step;
      pt.y += pt.vy * step;
      pt.life -= step;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 28 * step;
      pop.life -= step;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    if (gameOver) return;

    // Flagpole stage clear sequence
    if (stageClearTimer > 0) {
      stageClearTimer -= step;
      flagSlideY = Math.min(160, flagSlideY + 140 * step);
      const groundY = 9 * TILE - player.h;
      const poleHoldX = flagX - player.w / 2 - 4;
      player.x += (poleHoldX - player.x) * Math.min(1, step * 14);
      if (player.y < groundY) {
        player.y = Math.min(groundY, player.y + 180 * step);
      }
      player.onGround = player.y >= groundY;
      player.facing = 1;
      if (stageClearTimer <= 0) {
        stage += 1;
        stageBannerTimer = 1.25;
        buildStage(stage);
        api?.setStatus?.(`Stage ${stage}: Faster mushrooms ahead!`);
      }
      return;
    }

    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - step);
    if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - step);

    const jumpHeld = Boolean(held.up || held.action);

    // Horizontal movement
    const moveDir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const maxVx = 215;
    const accel = player.onGround ? 1400 : 950;
    const friction = 1550;

    if (moveDir !== 0) {
      player.vx += moveDir * accel * step;
      player.vx = clamp(player.vx, -maxVx, maxVx);
      player.facing = moveDir;
      if (player.onGround) player.walkCycle += step * 12;
    } else {
      const decel = friction * step;
      if (Math.abs(player.vx) <= decel) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * decel;
      player.walkCycle = 0;
    }

    // Coyote time & jump trigger (fresh presses only via jumpBuffer)
    if (player.onGround) {
      player.coyoteTimer = 0.1;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - step);
    }

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_VY;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      safeSfx(api, 'playJump');
    }

    // Gravity with variable jump height
    let grav = GRAVITY;
    if (player.vy < 0 && !jumpHeld) {
      grav = GRAVITY_CUT;
    }
    player.vy = Math.min(640, player.vy + grav * step);

    // Move X
    player.x += player.vx * step;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x > WORLD_W - player.w) {
      player.x = WORLD_W - player.w;
      player.vx = 0;
    }
    if (resolveEntityMapX(player)) {
      player.vx = 0;
    }

    // Move Y (track prevBottom for fair stomp detection)
    const prevBottom = player.y + player.h;
    player.y += player.vy * step;
    const yHit = resolveEntityMapY(player, true);
    player.onGround = yHit === 'ground';

    // Record safe respawn spot on solid ground away from pit edges
    if (player.onGround) {
      const leftCol = Math.floor(player.x / TILE);
      const centerCol = Math.floor((player.x + player.w / 2) / TILE);
      const rightCol = Math.floor((player.x + player.w - 0.01) / TILE);
      if (
        player.y <= 9 * TILE &&
        getTile(9, leftCol) === 'G' &&
        getTile(9, centerCol) === 'G' &&
        getTile(9, rightCol) === 'G' &&
        getTile(9, centerCol - 1) === 'G' &&
        getTile(9, centerCol + 1) === 'G'
      ) {
        lastSafeX = clamp(player.x, 16, WORLD_W - 64);
        lastSafeY = 9 * TILE - player.h;
      }
    }

    // Pit fall check
    if (player.y > CANVAS_H + 24) {
      hurtOrRespawnPlayer(true);
      return;
    }

    // Floating coin pickups
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (c.collected) continue;
      if (
        player.x + player.w > c.x - 10 &&
        player.x < c.x + 10 &&
        player.y + player.h > c.y - 10 &&
        player.y < c.y + 10
      ) {
        c.collected = true;
        score += 50;
        api?.setScore?.(score);
        safeSfx(api, 'playPickup');
        addPopup(c.x, c.y - 10, '+50', '#facc15');
      }
    }

    // Super Mushroom power-ups
    for (let i = powerups.length - 1; i >= 0; i--) {
      const m = powerups[i];
      m.vy = Math.min(580, m.vy + 1200 * step);
      m.x += m.vx * step;
      if (m.x < 0 || m.x + m.w > WORLD_W || resolveEntityMapX(m)) {
        m.vx = -m.vx;
      }
      m.y += m.vy * step;
      resolveEntityMapY(m, false);

      if (m.y > CANVAS_H + 32) {
        powerups.splice(i, 1);
        continue;
      }

      if (
        player.x + player.w > m.x &&
        player.x < m.x + m.w &&
        player.y + player.h > m.y &&
        player.y < m.y + m.h
      ) {
        powerups.splice(i, 1);
        if (!player.isSuper) {
          player.isSuper = true;
          player.y -= 36 - player.h;
          player.h = 36;
          api?.setStatus?.('SUPER MARIO! Head-bump bricks to smash them!');
        }
        score += 200;
        api?.setScore?.(score);
        safeSfx(api, 'playWin');
        addPopup(m.x + m.w / 2, m.y - 10, 'SUPER!', '#ef4444');
      }
    }

    // Patrolling mushroom enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.squashed) {
        e.squashTimer -= step;
        if (e.squashTimer <= 0) enemies.splice(i, 1);
        continue;
      }

      if (!e.active) {
        if (e.x <= camX + CANVAS_W + 48) {
          e.active = true;
        } else {
          continue;
        }
      }

      e.vy = Math.min(580, e.vy + 1200 * step);
      e.x += e.vx * step;
      if (e.x < 0 || e.x + e.w > WORLD_W || resolveEntityMapX(e)) {
        e.vx = -e.vx;
      }
      e.y += e.vy * step;
      resolveEntityMapY(e, false);

      if (e.y > CANVAS_H + 32) {
        enemies.splice(i, 1);
        continue;
      }

      // Player vs Mushroom collision
      const overlapX = player.x + player.w > e.x + 2 && player.x < e.x + e.w - 2;
      const overlapY = player.y + player.h > e.y + 2 && player.y < e.y + e.h;
      if (overlapX && overlapY) {
        const playerBottom = player.y + player.h;
        if (player.vy > 0 && (prevBottom <= e.y + 12 || playerBottom - e.y <= 18)) {
          // Stomp!
          e.squashed = true;
          e.squashTimer = 0.28;
          player.vy = jumpHeld ? -450 : -330;
          score += 100;
          api?.setScore?.(score);
          safeSfx(api, 'playJump');
          addPopup(e.x + e.w / 2, e.y - 8, '+100', '#4ade80');
        } else {
          hurtOrRespawnPlayer(false);
        }
      }
    }

    // Flagpole reach check
    if (player.x + player.w >= flagX - 6 && player.x <= flagX + 12) {
      score += 500;
      api?.setScore?.(score);
      safeSfx(api, 'playWin');
      addPopup(flagX, 120, 'STAGE CLEAR +500!', '#4ade80');
      api?.setStatus?.(`Stage ${stage} Clear! +500 Bonus!`);
      stageClearTimer = 1.45;
      player.vx = 0;
      player.vy = 0;
    }

    // Camera follow
    const targetCam = clamp(player.x - CANVAS_W * 0.36, 0, WORLD_W - CANVAS_W);
    camX += (targetCam - camX) * Math.min(1, step * 9);
  }

  function drawTile(ctx, ch, x, y, r, c) {
    const bounceT = blockBounces.get(keyOf(r, c)) || 0;
    const oy = bounceT > 0 ? -Math.sin((bounceT / 0.18) * Math.PI) * 6 : 0;
    const ty = y + oy;

    if (ch === 'G') {
      if (r === 9) {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(x, ty, TILE, 8);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(x, ty + 6, TILE, 3);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(x, ty + 9, TILE, TILE - 9);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x + 4, ty + 14, 10, 6);
        ctx.fillRect(x + 18, ty + 20, 10, 6);
      } else {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(x, ty, TILE, TILE + 8);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x + 2, ty + 4, 12, 8);
        ctx.fillRect(x + 16, ty + 18, 12, 8);
      }
    } else if (ch === 'B') {
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(x, ty, TILE, TILE);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(x + 1, ty + 1, TILE - 2, 13);
      ctx.fillRect(x + 1, ty + 17, 14, 13);
      ctx.fillRect(x + 17, ty + 17, 14, 13);
      ctx.fillStyle = '#431407';
      ctx.fillRect(x, ty + 15, TILE, 2);
      ctx.fillRect(x + 15, ty, 2, 15);
      ctx.fillRect(x + 15, ty + 17, 2, 15);
    } else if (ch === '?' || ch === 'M') {
      const glow = Math.floor(animTime * 4) % 2 === 0;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x, ty, TILE, TILE);
      ctx.fillStyle = glow ? '#facc15' : '#f59e0b';
      ctx.fillRect(x + 2, ty + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 4, ty + 4, 3, 3);
      ctx.fillRect(x + TILE - 7, ty + 4, 3, 3);
      ctx.fillRect(x + 4, ty + TILE - 7, 3, 3);
      ctx.fillRect(x + TILE - 7, ty + TILE - 7, 3, 3);
      drawText(ctx, '?', x + TILE / 2, ty + 6, {
        color: '#451a03',
        shadow: '#fef08a',
        size: 19,
        align: 'center',
      });
    } else if (ch === 'S') {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(x, ty, TILE, TILE);
      ctx.fillStyle = '#78716c';
      ctx.fillRect(x + 2, ty + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#292524';
      ctx.fillRect(x + 4, ty + 4, 3, 3);
      ctx.fillRect(x + TILE - 7, ty + 4, 3, 3);
      ctx.fillRect(x + 4, ty + TILE - 7, 3, 3);
      ctx.fillRect(x + TILE - 7, ty + TILE - 7, 3, 3);
    } else if (ch === 'P' || ch === 'p') {
      const isTop = getTile(r - 1, c) !== 'P' && getTile(r - 1, c) !== 'p';
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, ty, TILE, TILE);
      ctx.fillStyle = ch === 'P' ? '#4ade80' : '#166534';
      ctx.fillRect(x + (ch === 'P' ? 4 : 18), ty, ch === 'P' ? 8 : 14, TILE);
      if (isTop) {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(ch === 'P' ? x - 3 : x, ty, TILE + 3, 12);
        ctx.fillStyle = '#86efac';
        ctx.fillRect(ch === 'P' ? x + 2 : x + 4, ty + 2, 8, 8);
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 2;
        ctx.strokeRect(ch === 'P' ? x - 2 : x, ty + 1, TILE + 2, 11);
      }
    }
  }

  function drawHero(ctx) {
    if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 16) % 2 === 1) return;
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    const stepFrame = !player.onGround ? 1 : Math.floor(player.walkCycle) % 2;

    ctx.save();
    if (player.facing < 0) {
      ctx.translate(x + player.w / 2, y);
      ctx.scale(-1, 1);
      ctx.translate(-player.w / 2, 0);
    } else {
      ctx.translate(x, y);
    }

    if (player.isSuper) {
      // Super Mario taller sprite (36px) with gold-trimmed cap
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(2, 0, 17, 6);
      ctx.fillRect(4, 4, 18, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, 1, 7, 2);

      // Face & hair
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(4, 7, 14, 9);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(14, 8, 2, 3); // eye
      ctx.fillStyle = '#78350f';
      ctx.fillRect(11, 13, 7, 2); // mustache

      // Taller red shirt & blue overalls
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(2, 16, 18, 9);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(4, 19, 14, 11);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, 20, 2, 2);
      ctx.fillRect(14, 20, 2, 2);

      // Boots (animated walk/jump)
      ctx.fillStyle = '#78350f';
      if (stepFrame === 0) {
        ctx.fillRect(3, 30, 7, 6);
        ctx.fillRect(12, 30, 7, 6);
      } else {
        ctx.fillRect(1, 29, 7, 6);
        ctx.fillRect(14, 31, 7, 5);
      }
    } else {
      // Red cap
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 0, 15, 5);
      ctx.fillRect(5, 3, 16, 3);

      // Face & hair
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(5, 6, 13, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(13, 7, 2, 3); // eye
      ctx.fillStyle = '#78350f';
      ctx.fillRect(11, 11, 6, 2); // mustache

      // Red shirt & blue overalls
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(3, 14, 16, 6);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(5, 16, 12, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, 17, 2, 2);
      ctx.fillRect(13, 17, 2, 2);

      // Boots (animated walk/jump)
      ctx.fillStyle = '#78350f';
      if (stepFrame === 0) {
        ctx.fillRect(4, 23, 6, 5);
        ctx.fillRect(12, 23, 6, 5);
      } else {
        ctx.fillRect(2, 22, 6, 5);
        ctx.fillRect(14, 24, 6, 4);
      }
    }

    ctx.restore();
  }

  function drawSuperMushroom(ctx, m) {
    const x = Math.round(m.x);
    const y = Math.round(m.y);
    // Red cap
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 2, y, m.w - 4, 14);
    ctx.fillRect(x, y + 4, m.w, 10);
    // White spots
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 4, y + 3, 5, 5);
    ctx.fillRect(x + 15, y + 3, 5, 5);
    ctx.fillRect(x + 10, y + 7, 4, 4);
    // Cream stem & eyes
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 5, y + 14, m.w - 10, 10);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 8, y + 16, 2, 4);
    ctx.fillRect(x + 14, y + 16, 2, 4);
  }

  function drawMushroom(ctx, e) {
    const x = Math.round(e.x);
    const y = Math.round(e.y);
    if (e.squashed) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x, y + 16, e.w, 8);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(x + 4, y + 18, e.w - 8, 4);
      return;
    }

    // Mushroom cap
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(x + 2, y, e.w - 4, 14);
    ctx.fillRect(x, y + 4, e.w, 10);
    // Spots
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(x + 4, y + 3, 4, 4);
    ctx.fillRect(x + 15, y + 3, 4, 4);
    // Stem & angry eyes
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(x + 5, y + 14, e.w - 10, 6);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x + 7, y + 10, 3, 4);
    ctx.fillRect(x + 14, y + 10, 3, 4);
    // Feet
    const alt = Math.floor(animTime * 8) % 2 === 0;
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x + (alt ? 2 : 4), y + 20, 7, 4);
    ctx.fillRect(x + (alt ? 15 : 13), y + 20, 7, 4);
  }

  function draw(ctx) {
    // NES sky blue
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Distant hills (parallax 0.35)
    for (let i = 0; i < hills.length; i++) {
      const h = hills[i];
      const hx = h.x - camX * 0.35;
      if (hx + h.w < -40 || hx > CANVAS_W + 40) continue;
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(hx, 9 * TILE);
      ctx.quadraticCurveTo(hx + h.w / 2, 9 * TILE - h.h * 1.4, hx + h.w, 9 * TILE);
      ctx.fill();
    }

    // Fluffy clouds (parallax 0.5)
    for (let i = 0; i < clouds.length; i++) {
      const cl = clouds[i];
      const cx = cl.x - camX * 0.5;
      if (cx + cl.w < -40 || cx > CANVAS_W + 40) continue;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx, cl.y + 8, cl.w, 14);
      ctx.fillRect(cx + 10, cl.y, cl.w - 20, 12);
    }

    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    // Visible tiles
    const startCol = Math.max(0, Math.floor(camX / TILE));
    const endCol = Math.min(LEVEL_COLS - 1, Math.ceil((camX + CANVAS_W) / TILE));
    for (let r = 0; r < ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const ch = tiles[r][c];
        if (ch !== '.') {
          drawTile(ctx, ch, c * TILE, r * TILE, r, c);
        }
      }
    }

    // Castle behind flagpole
    const castleX = (LEVEL_COLS - 5) * TILE;
    const castleY = 9 * TILE - 84;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(castleX, castleY + 20, 96, 64);
    ctx.fillRect(castleX + 20, castleY, 56, 24);
    // Battlements
    ctx.fillStyle = '#cbd5e1';
    for (let k = 0; k < 5; k++) {
      ctx.fillRect(castleX + k * 20, castleY + 14, 12, 8);
    }
    ctx.fillStyle = '#090d16';
    ctx.fillRect(castleX + 36, castleY + 50, 24, 34); // castle gate

    // Flagpole & flag
    const poleTopY = 3 * TILE;
    const poleBotY = 9 * TILE;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(flagX - 2, poleTopY, 4, poleBotY - poleTopY);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(flagX, poleTopY, 6, 0, Math.PI * 2);
    ctx.fill();

    const flagY = poleTopY + 10 + flagSlideY;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(flagX - 2, flagY);
    ctx.lineTo(flagX - 30, flagY + 11);
    ctx.lineTo(flagX - 2, flagY + 22);
    ctx.closePath();
    ctx.fill();

    // Floating spinning gold coins
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (c.collected) continue;
      if (c.x < camX - 20 || c.x > camX + CANVAS_W + 20) continue;
      const wScale = Math.max(0.25, Math.abs(Math.cos(animTime * 5 + c.phase)));
      const cw = Math.round(14 * wScale);
      const bob = Math.sin(animTime * 4 + c.phase) * 3;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(c.x - cw / 2, c.y - 9 + bob, cw, 18);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(c.x - Math.max(1, cw / 4), c.y - 6 + bob, Math.max(2, cw / 2), 12);
    }

    // Popping ?-block coins
    for (let i = 0; i < poppingCoins.length; i++) {
      const pc = poppingCoins[i];
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pc.x - 5, pc.y - 8, 10, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(pc.x - 2, pc.y - 5, 4, 10);
    }

    // Brick smash particles
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(Math.round(pt.x - 4), Math.round(pt.y - 4), 8, 8);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(Math.round(pt.x - 2), Math.round(pt.y - 2), 4, 4);
    }

    // Super Mushrooms, Enemies & Hero
    for (let i = 0; i < powerups.length; i++) {
      drawSuperMushroom(ctx, powerups[i]);
    }
    for (let i = 0; i < enemies.length; i++) {
      drawMushroom(ctx, enemies[i]);
    }
    drawHero(ctx);

    // Popups
    for (let i = 0; i < popups.length; i++) {
      const pop = popups[i];
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        size: 13,
        align: 'center',
      });
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Top HUD strip
    ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
    ctx.fillRect(0, 0, CANVAS_W, 30);

    drawText(ctx, `SCORE:${score}`, 10, 8, { color: '#facc15', size: 13 });
    drawText(ctx, `STAGE:${stage}`, 140, 8, { color: '#f8fafc', size: 13 });

    // Lives hearts
    for (let i = 0; i < 3; i++) {
      drawHeart(ctx, 250 + i * 20, 9, i < lives ? '#ef4444' : '#334155', 2);
    }

    const best = Math.max(api?.getBest?.() ?? 0, score);
    drawText(ctx, `BEST:${best}`, CANVAS_W - 10, 8, {
      color: '#cbd5e1',
      size: 13,
      align: 'right',
    });

    if (stageBannerTimer > 0 && !gameOver) {
      drawText(ctx, `WORLD ${stage}-1`, CANVAS_W / 2, 110, {
        color: '#facc15',
        size: 24,
        align: 'center',
      });
    }

    drawScanlines(ctx, 0.06);

    if (gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: `Reached Stage ${stage}`,
        scoreLabel: 'SCORE',
        score,
        best,
        prompt: 'Press Space / R to Restart',
        accent: '#ef4444',
      });
    }
  }

  function onAction(action) {
    if (gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'up' || action === 'action') {
      player.jumpBuffer = 0.12;
    }
  }

  reset();
  return { reset, update, draw, onAction };
}
