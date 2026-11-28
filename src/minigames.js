// Retro Arcade Minigames Suite for PalletWeb (480x360 Canvas)
// 32 Games: 10 Hut cabinets + 4 coastal/sky/aero/cyber landmarks + 18 Zone Kiosks (3 per zone across all 6 world zones)

import { EXTRA_ACTION_GAMES, createGta1Game, createMarioGame } from './gamesAction.js';
import { EXTRA_RETRO_GAMES, createTetrisGame, createWindowsGame } from './gamesRetro.js';
import { MINECRAFT_GAME_META, createMinecraftGame } from './gameMinecraft.js';
import { FISHING_GAME_META, createFishingGame } from './gameFishing.js';
import { TELESCOPE_GAME_META, createTelescopeGame } from './gameTelescope.js';
import { AERO_GAME_META, createAeroGame } from './gameAero.js';
import { RHYTHM_GAME_META, createRhythmGame } from './gameRhythm.js';
import { TOWN_GAMES_META, TOWN_GAME_FACTORIES } from './gamesTown.js';
import { WILDERNESS_GAMES_META, WILDERNESS_GAME_FACTORIES } from './gamesWilderness.js';
import { HARBOR_GAMES_META, HARBOR_GAME_FACTORIES } from './gamesHarbor.js';
import { OBSERVATORY_GAMES_META, OBSERVATORY_GAME_FACTORIES } from './gamesObservatory.js';
import { AERO_EXTRA_GAMES_META, AERO_EXTRA_GAME_FACTORIES } from './gamesAero.js';
import { CYBER_GAMES_META, CYBER_GAME_FACTORIES } from './gamesCyber.js';

const CANVAS_W = 480;
const CANVAS_H = 360;
const STORAGE_KEY = 'palletweb_arcade_scores';

export const ARCADE_GAMES = {
  snake: {
    id: 'snake',
    title: 'SERPENT 88',
    subtitle: 'Classic Grid Snake',
    accentColor: '#4ade80',
    controlsHint: 'WASD / ARROWS: Turn  |  R: Restart',
    description: 'Eat apples to grow and ramp speed. Grab blinking golden fruit for +50 bonus!',
  },
  shooter: {
    id: 'shooter',
    title: 'STAR BLASTER',
    subtitle: 'Galactic Wave Shooter',
    accentColor: '#38bdf8',
    controlsHint: 'LEFT/RIGHT: Move  |  SPACE / UP: Fire',
    description: 'Blast descending alien squadrons, dodge plasma fire, and clear waves with 3 lives.',
  },
  breakout: {
    id: 'breakout',
    title: 'BRICK BREAKER',
    subtitle: 'Neon Paddle Arcade',
    accentColor: '#f472b6',
    controlsHint: 'LEFT/RIGHT: Paddle  |  SPACE / UP: Launch',
    description: 'Angle shots off your paddle to shatter colorful brick walls across escalating stages.',
  },
  runner: {
    id: 'runner',
    title: 'FOREST RUNNER',
    subtitle: 'Endless Pixel Dash',
    accentColor: '#facc15',
    controlsHint: 'UP / SPACE: Jump & Double-Jump  |  DOWN: Duck',
    description: 'Leap over mossy logs, duck past swooping bats, and snatch golden berries as speed climbs.',
  },
  minecraft: MINECRAFT_GAME_META,
  ...EXTRA_ACTION_GAMES,
  ...EXTRA_RETRO_GAMES,
  rhythm: RHYTHM_GAME_META,
  fishing: FISHING_GAME_META,
  telescope: TELESCOPE_GAME_META,
  aero: AERO_GAME_META,
  ...TOWN_GAMES_META,
  ...WILDERNESS_GAMES_META,
  ...HARBOR_GAMES_META,
  ...OBSERVATORY_GAMES_META,
  ...AERO_EXTRA_GAMES_META,
  ...CYBER_GAMES_META,
};

const GAME_IDS = Object.keys(ARCADE_GAMES);

function createEmptyScores() {
  return Object.fromEntries(GAME_IDS.map((id) => [id, 0]));
}

export function getHighScores() {
  const scores = createEmptyScores();
  try {
    if (typeof localStorage === 'undefined') return scores;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return scores;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return scores;
    for (const id of GAME_IDS) {
      const val = Number(parsed[id]);
      scores[id] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
    }
  } catch {
    return createEmptyScores();
  }
  return scores;
}

export function getHighScore(gameId) {
  const scores = getHighScores();
  return Object.prototype.hasOwnProperty.call(scores, gameId) ? scores[gameId] : 0;
}

function saveHighScore(gameId, score) {
  if (!GAME_IDS.includes(gameId)) return 0;
  const cleanScore = Math.max(0, Math.floor(score));
  const scores = getHighScores();
  if (cleanScore <= scores[gameId]) return scores[gameId];
  scores[gameId] = cleanScore;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return cleanScore;
}

// ---------------------------------------------------------------------------
// Shared Canvas & Pixel Drawing Helpers
// ---------------------------------------------------------------------------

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

function drawSprite(ctx, pattern, x, y, scale, palette, scaleY = scale) {
  for (let r = 0; r < pattern.length; r++) {
    const row = pattern[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x + c * scale),
        Math.round(y + r * scaleY),
        Math.ceil(scale),
        Math.ceil(scaleY)
      );
    }
  }
}

function drawOverlayBox(ctx, {
  title,
  subtitle = '',
  score = null,
  best = null,
  prompt = 'PRESS SPACE OR R TO RETRY',
  accent = '#4ade80',
}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 20, 0.8)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const bw = 320;
  const bh = score !== null ? 168 : 132;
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
    drawText(ctx, `SCORE: ${score}    BEST: ${best ?? 0}`, CANVAS_W / 2, by + 88, {
      color: '#facc15',
      size: 15,
      align: 'center',
    });
  }

  const promptY = score !== null ? by + 128 : by + 92;
  drawText(ctx, prompt, CANVAS_W / 2, promptY, {
    color: '#e2e8f0',
    size: 12,
    align: 'center',
  });
  ctx.restore();
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

// ---------------------------------------------------------------------------
// Game 1: SERPENT 88 (Snake)
// ---------------------------------------------------------------------------

function createSnakeGame(api) {
  const HUD_H = 36;
  const CELL = 20;
  const COLS = 24;
  const ROWS = 16; // 16 * 20 = 320, plus HUD 36 = 356 (centered nicely with 2px border)
  const OFFSET_Y = HUD_H + 2;

  const state = {
    snake: [],
    dir: { x: 1, y: 0 },
    queue: [],
    food: { x: 15, y: 8 },
    bonus: null,
    bonusTimer: 0,
    applesEaten: 0,
    score: 0,
    stepTimer: 0,
    stepInterval: 0.135,
    gameOver: false,
    overCooldown: 0,
    flashTimer: 0,
    particles: [],
  };

  function isOccupied(x, y) {
    if (state.snake.some((s) => s.x === x && s.y === y)) return true;
    if (state.food && state.food.x === x && state.food.y === y) return true;
    if (state.bonus && state.bonus.x === x && state.bonus.y === y) return true;
    return false;
  }

  function randomFreeCell() {
    const free = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!isOccupied(x, y)) free.push({ x, y });
      }
    }
    if (free.length === 0) return null;
    return free[Math.floor(Math.random() * free.length)];
  }

  function spawnParticles(gx, gy, color) {
    const cx = gx * CELL + CELL / 2;
    const cy = OFFSET_Y + gy * CELL + CELL / 2;
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8;
      const spd = 45 + Math.random() * 65;
      state.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35,
        color,
      });
    }
  }

  function reset() {
    state.snake = [
      { x: 7, y: 8 },
      { x: 6, y: 8 },
      { x: 5, y: 8 },
      { x: 4, y: 8 },
    ];
    state.dir = { x: 1, y: 0 };
    state.queue = [];
    state.food = { x: 16, y: 8 };
    state.bonus = null;
    state.bonusTimer = 0;
    state.applesEaten = 0;
    state.score = 0;
    state.stepTimer = 0;
    state.stepInterval = 0.135;
    state.gameOver = false;
    state.overCooldown = 0;
    state.flashTimer = 0;
    state.particles = [];
    api.setScore(0);
    api.setStatus('Slithering');
  }

  function queueDir(nx, ny) {
    if (state.gameOver) return;
    const last = state.queue.length > 0 ? state.queue[state.queue.length - 1] : state.dir;
    if ((nx === last.x && ny === last.y) || (nx === -last.x && ny === -last.y)) return;
    if (state.queue.length < 2) {
      state.queue.push({ x: nx, y: ny });
    }
  }

  function onAction(action) {
    if (state.gameOver) {
      if (action === 'action' && state.overCooldown <= 0) reset();
      return;
    }
    if (action === 'up') queueDir(0, -1);
    else if (action === 'down') queueDir(0, 1);
    else if (action === 'left') queueDir(-1, 0);
    else if (action === 'right') queueDir(1, 0);
  }

  function stepSnake() {
    if (state.queue.length > 0) {
      state.dir = state.queue.shift();
    }
    const head = state.snake[0];
    const nx = head.x + state.dir.x;
    const ny = head.y + state.dir.y;

    const ateFood = state.food && nx === state.food.x && ny === state.food.y;
    const ateBonus = state.bonus && nx === state.bonus.x && ny === state.bonus.y;

    // Wall collision
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      triggerGameOver();
      return;
    }

    // Self collision (tail tip vacates unless growing)
    const bodyLimit = ateFood || ateBonus ? state.snake.length : state.snake.length - 1;
    for (let i = 0; i < bodyLimit; i++) {
      if (state.snake[i].x === nx && state.snake[i].y === ny) {
        triggerGameOver();
        return;
      }
    }

    state.snake.unshift({ x: nx, y: ny });
    if (!ateFood && !ateBonus) {
      state.snake.pop();
    }

    if (ateFood) {
      state.applesEaten += 1;
      state.score += 10;
      api.setScore(state.score);
      api.sfx('playPickup');
      spawnParticles(nx, ny, '#f87171');
      state.stepInterval = Math.max(0.062, 0.135 - state.applesEaten * 0.0028);

      const nextFood = randomFreeCell();
      if (nextFood) {
        state.food = nextFood;
      } else {
        // Board completely filled -> ultimate win!
        state.score += 500;
        api.setScore(state.score);
        api.sfx('playWin');
        state.gameOver = true;
        state.overCooldown = 0.4;
        api.setStatus('Board Cleared!');
        return;
      }

      if (state.applesEaten % 5 === 0 && !state.bonus) {
        const b = randomFreeCell();
        if (b) {
          state.bonus = b;
          state.bonusTimer = 8.0;
          api.setStatus('Golden Fruit!');
        }
      }
    }

    if (ateBonus) {
      state.score += 50;
      api.setScore(state.score);
      api.sfx('playWin');
      spawnParticles(nx, ny, '#facc15');
      state.bonus = null;
      state.bonusTimer = 0;
      api.setStatus('Golden +50!');
    }
  }

  function triggerGameOver() {
    state.gameOver = true;
    state.overCooldown = 0.35;
    api.sfx('playHit');
    api.sfx('playGameOver');
    api.setStatus('Game Over');
  }

  function update(dt) {
    state.flashTimer += dt;

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.gameOver) {
      state.overCooldown = Math.max(0, state.overCooldown - dt);
      return;
    }

    if (state.bonus) {
      state.bonusTimer -= dt;
      if (state.bonusTimer <= 0) {
        state.bonus = null;
        api.setStatus('Slithering');
      }
    }

    state.stepTimer += dt;
    while (state.stepTimer >= state.stepInterval && !state.gameOver) {
      state.stepTimer -= state.stepInterval;
      stepSnake();
    }
  }

  function draw(ctx) {
    // Background
    ctx.fillStyle = '#091118';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // HUD Bar
    ctx.fillStyle = '#0f1c26';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = '#1e3a34';
    ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

    const speedTier = Math.min(9, 1 + Math.floor((0.135 - state.stepInterval) / 0.009));
    drawText(ctx, `SCORE ${String(state.score).padStart(4, '0')}`, 12, 10, { color: '#4ade80', size: 14 });
    drawText(ctx, `BEST ${String(api.getBest()).padStart(4, '0')}`, 175, 10, { color: '#facc15', size: 14 });
    drawText(ctx, `SPD x${speedTier}`, 390, 10, { color: '#94a3b8', size: 13 });

    // Subtle Grid
    ctx.fillStyle = '#112229';
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillRect(x * CELL + 9, OFFSET_Y + y * CELL + 9, 2, 2);
      }
    }

    // Apple Food
    if (state.food) {
      const fx = state.food.x * CELL;
      const fy = OFFSET_Y + state.food.y * CELL;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(fx + 3, fy + 4, CELL - 6, CELL - 6);
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(fx + 5, fy + 6, 4, 4);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(fx + 9, fy + 1, 4, 3);
    }

    // Bonus Golden Fruit (blinks in final 2.5s)
    if (state.bonus) {
      const show = state.bonusTimer > 2.5 || Math.floor(state.flashTimer * 10) % 2 === 0;
      if (show) {
        const bx = state.bonus.x * CELL;
        const by = OFFSET_Y + state.bonus.y * CELL;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bx + 2, by + 3, CELL - 4, CELL - 5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx + 5, by + 5, 5, 5);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(bx + 8, by + 1, 4, 3);
      }
    }

    // Snake Body & Head
    for (let i = state.snake.length - 1; i >= 0; i--) {
      const seg = state.snake[i];
      const sx = seg.x * CELL;
      const sy = OFFSET_Y + seg.y * CELL;
      if (i === 0) {
        ctx.fillStyle = '#86efac';
        ctx.fillRect(sx + 1, sy + 1, CELL - 2, CELL - 2);
        // Eyes oriented with direction
        ctx.fillStyle = '#052e16';
        if (state.dir.x === 1) {
          ctx.fillRect(sx + 12, sy + 4, 4, 4);
          ctx.fillRect(sx + 12, sy + 12, 4, 4);
        } else if (state.dir.x === -1) {
          ctx.fillRect(sx + 4, sy + 4, 4, 4);
          ctx.fillRect(sx + 4, sy + 12, 4, 4);
        } else if (state.dir.y === -1) {
          ctx.fillRect(sx + 4, sy + 4, 4, 4);
          ctx.fillRect(sx + 12, sy + 4, 4, 4);
        } else {
          ctx.fillRect(sx + 4, sy + 12, 4, 4);
          ctx.fillRect(sx + 12, sy + 12, 4, 4);
        }
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#16a34a';
        ctx.fillRect(sx + 2, sy + 2, CELL - 4, CELL - 4);
      }
    }

    // Particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 2), 4, 4);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: `LENGTH: ${state.snake.length}`,
        score: state.score,
        best: api.getBest(),
        accent: '#4ade80',
      });
    }

    drawScanlines(ctx, 0.07);
  }

  reset();
  return { reset, update, draw, onAction };
}

// ---------------------------------------------------------------------------
// Game 2: STAR BLASTER (Space Invaders / Galaga style)
// ---------------------------------------------------------------------------

const ALIEN_SPRITES = [
  [
    '..1111..',
    '.111111.',
    '11211211',
    '11111111',
    '..1..1..',
    '.1.11.1.',
  ],
  [
    '.1....1.',
    '..1111..',
    '.121121.',
    '11111111',
    '1.1111.1',
    '..1..1..',
  ],
  [
    '...11...',
    '..1111..',
    '.121121.',
    '11111111',
    '1.1..1.1',
    '.1....1.',
  ],
];

const PLAYER_SHIP = [
  '....1....',
  '...121...',
  '...111...',
  '.1112111.',
  '113111311',
  '111111111',
];

function createShooterGame(api) {
  const HUD_H = 34;
  const PLAYER_W = 27;
  const PLAYER_H = 18;

  const stars = Array.from({ length: 55 }, () => ({
    x: Math.random() * CANVAS_W,
    y: HUD_H + Math.random() * (CANVAS_H - HUD_H),
    speed: 14 + Math.random() * 40,
    size: Math.random() > 0.75 ? 2 : 1,
  }));

  const state = {
    playerX: CANVAS_W / 2 - PLAYER_W / 2,
    lives: 3,
    invuln: 0,
    fireCooldown: 0,
    score: 0,
    wave: 1,
    waveBanner: 0,
    bullets: [],
    enemyBullets: [],
    aliens: [],
    alienDir: 1,
    alienSpeed: 36,
    enemyFireTimer: 1.0,
    ufo: null,
    ufoTimer: 11,
    particles: [],
    gameOver: false,
    overCooldown: 0,
  };

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.25 + Math.random() * 0.25,
        color,
      });
    }
  }

  function spawnWave(waveNum) {
    state.aliens = [];
    state.bullets = [];
    state.enemyBullets = [];
    state.alienDir = 1;
    state.alienSpeed = 34 + (waveNum - 1) * 10;
    state.enemyFireTimer = Math.max(0.45, 1.15 - (waveNum - 1) * 0.1);
    state.waveBanner = 1.4;

    const cols = 8;
    const rows = 4;
    const startX = 64;
    const startY = 58;
    const gapX = 46;
    const gapY = 30;
    const rowColors = ['#f472b6', '#fb923c', '#facc15', '#4ade80'];
    const rowPoints = [40, 30, 20, 10];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        state.aliens.push({
          x: startX + c * gapX,
          y: startY + r * gapY,
          w: 24,
          h: 18,
          row: r,
          col: c,
          type: r % ALIEN_SPRITES.length,
          color: rowColors[r % rowColors.length],
          points: rowPoints[r % rowPoints.length],
        });
      }
    }
  }

  function reset() {
    state.playerX = CANVAS_W / 2 - PLAYER_W / 2;
    state.lives = 3;
    state.invuln = 0;
    state.fireCooldown = 0;
    state.score = 0;
    state.wave = 1;
    state.ufo = null;
    state.ufoTimer = 10;
    state.particles = [];
    state.gameOver = false;
    state.overCooldown = 0;
    spawnWave(1);
    api.setScore(0);
    api.setStatus('Wave 1');
  }

  function fireBullet() {
    if (state.fireCooldown > 0 || state.bullets.length >= 4) return;
    state.bullets.push({
      x: state.playerX + PLAYER_W / 2 - 2,
      y: 318,
      w: 4,
      h: 10,
      vy: -390,
    });
    state.fireCooldown = 0.2;
    api.sfx('playShoot');
  }

  function onAction(action) {
    if (state.gameOver) {
      if (action === 'action' && state.overCooldown <= 0) reset();
      return;
    }
    if (action === 'action' || action === 'up') {
      fireBullet();
    }
  }

  function damagePlayer() {
    if (state.invuln > 0 || state.gameOver) return;
    state.lives -= 1;
    api.sfx('playHit');
    spawnParticles(state.playerX + PLAYER_W / 2, 330, '#38bdf8', 16);
    if (state.lives <= 0) {
      state.gameOver = true;
      state.overCooldown = 0.4;
      api.sfx('playGameOver');
      api.setStatus('Ship Destroyed');
    } else {
      state.invuln = 1.6;
      api.setStatus(`Hull Hit! ${state.lives} left`);
    }
  }

  function update(dt, held) {
    for (const s of stars) {
      s.y += s.speed * dt;
      if (s.y > CANVAS_H) {
        s.y = HUD_H;
        s.x = Math.random() * CANVAS_W;
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.gameOver) {
      state.overCooldown = Math.max(0, state.overCooldown - dt);
      return;
    }

    if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);
    if (state.fireCooldown > 0) state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    if (state.waveBanner > 0) state.waveBanner = Math.max(0, state.waveBanner - dt);

    // Player movement
    const moveDir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    state.playerX = clamp(state.playerX + moveDir * 245 * dt, 14, CANVAS_W - PLAYER_W - 14);
    if (held.action || held.up) fireBullet();

    // Player bullets
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.y += b.vy * dt;
      if (b.y + b.h < HUD_H) {
        state.bullets.splice(i, 1);
      }
    }

    // Bonus UFO
    if (!state.ufo) {
      state.ufoTimer -= dt;
      if (state.ufoTimer <= 0) {
        const fromLeft = Math.random() > 0.5;
        state.ufo = {
          x: fromLeft ? -34 : CANVAS_W + 6,
          y: 40,
          w: 30,
          h: 12,
          vx: fromLeft ? 105 : -105,
        };
        state.ufoTimer = 14 + Math.random() * 6;
      }
    } else {
      state.ufo.x += state.ufo.vx * dt;
      if (state.ufo.x < -40 || state.ufo.x > CANVAS_W + 40) {
        state.ufo = null;
      }
    }

    // Alien formation movement (scales faster as fewer remain)
    const remainingRatio = Math.max(0.15, state.aliens.length / 32);
    const speedBoost = 1 + (1 - remainingRatio) * 1.45;
    const dx = state.alienDir * state.alienSpeed * speedBoost * dt;

    let hitEdge = false;
    for (const a of state.aliens) {
      a.x += dx;
      if (a.x <= 12 || a.x + a.w >= CANVAS_W - 12) {
        hitEdge = true;
      }
    }
    if (hitEdge) {
      state.alienDir *= -1;
      for (const a of state.aliens) {
        a.x += state.alienDir * 3;
        a.y += 14;
        if (a.y + a.h >= 316) {
          state.lives = 0;
          state.gameOver = true;
          state.overCooldown = 0.4;
          api.sfx('playGameOver');
          api.setStatus('Invaded!');
          return;
        }
      }
    }

    // Enemy shooting from bottom-most aliens per column
    state.enemyFireTimer -= dt;
    if (state.enemyFireTimer <= 0 && state.aliens.length > 0) {
      const bottomByCol = new Map();
      for (const a of state.aliens) {
        const prev = bottomByCol.get(a.col);
        if (!prev || a.y > prev.y) bottomByCol.set(a.col, a);
      }
      const shooters = Array.from(bottomByCol.values());
      const shooter = shooters[Math.floor(Math.random() * shooters.length)];
      state.enemyBullets.push({
        x: shooter.x + shooter.w / 2 - 2,
        y: shooter.y + shooter.h,
        w: 4,
        h: 9,
        vy: 175 + state.wave * 18,
      });
      state.enemyFireTimer = Math.max(0.32, (0.95 - state.wave * 0.08) * (0.65 + Math.random() * 0.6));
    }

    // Bullet collisions
    for (let bi = state.bullets.length - 1; bi >= 0; bi--) {
      const b = state.bullets[bi];
      let hit = false;

      if (state.ufo && rectsOverlap(b, state.ufo)) {
        state.score += 100;
        api.setScore(state.score);
        api.sfx('playPickup');
        spawnParticles(state.ufo.x + 15, state.ufo.y + 6, '#f43f5e', 14);
        state.ufo = null;
        hit = true;
      }

      if (!hit) {
        for (let ai = state.aliens.length - 1; ai >= 0; ai--) {
          const a = state.aliens[ai];
          if (rectsOverlap(b, a)) {
            state.score += a.points;
            api.setScore(state.score);
            api.sfx('playHit');
            spawnParticles(a.x + a.w / 2, a.y + a.h / 2, a.color, 9);
            state.aliens.splice(ai, 1);
            hit = true;
            break;
          }
        }
      }

      if (hit) state.bullets.splice(bi, 1);
    }

    // Enemy bullets vs player
    const playerBox = { x: state.playerX + 3, y: 324, w: PLAYER_W - 6, h: PLAYER_H - 2 };
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      eb.y += eb.vy * dt;
      if (eb.y > CANVAS_H) {
        state.enemyBullets.splice(i, 1);
      } else if (rectsOverlap(eb, playerBox)) {
        state.enemyBullets.splice(i, 1);
        damagePlayer();
      }
    }

    // Wave clear
    if (state.aliens.length === 0 && !state.gameOver) {
      state.score += state.wave * 100;
      state.wave += 1;
      api.setScore(state.score);
      api.sfx('playWin');
      api.setStatus(`Wave ${state.wave}!`);
      spawnWave(state.wave);
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#050814';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Starfield
    ctx.fillStyle = '#cbd5e1';
    for (const s of stars) {
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    // HUD
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

    drawText(ctx, `SCORE ${String(state.score).padStart(5, '0')}`, 12, 9, { color: '#38bdf8', size: 14 });
    drawText(ctx, `BEST ${String(api.getBest()).padStart(5, '0')}`, 168, 9, { color: '#facc15', size: 14 });
    drawText(ctx, `W${state.wave}`, 326, 9, { color: '#cbd5e1', size: 14 });

    for (let i = 0; i < state.lives; i++) {
      drawHeart(ctx, 412 + i * 20, 10, '#f43f5e', 2);
    }

    // Bonus UFO
    if (state.ufo) {
      const u = state.ufo;
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(Math.round(u.x + 4), u.y + 4, 22, 6);
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(Math.round(u.x + 9), u.y, 12, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(u.x + 7), u.y + 6, 3, 2);
      ctx.fillRect(Math.round(u.x + 14), u.y + 6, 3, 2);
      ctx.fillRect(Math.round(u.x + 21), u.y + 6, 3, 2);
    }

    // Aliens
    for (const a of state.aliens) {
      drawSprite(ctx, ALIEN_SPRITES[a.type], a.x, a.y, 3, {
        '1': a.color,
        '2': '#0f172a',
      });
    }

    // Player Ship
    const blinkHide = state.invuln > 0 && Math.floor(state.invuln * 14) % 2 === 0;
    if (!blinkHide && !state.gameOver) {
      drawSprite(ctx, PLAYER_SHIP, state.playerX, 324, 3, {
        '1': '#38bdf8',
        '2': '#e0f2fe',
        '3': '#f97316',
      });
    }

    // Bullets
    ctx.fillStyle = '#67e8f9';
    for (const b of state.bullets) {
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
    }

    ctx.fillStyle = '#fb7185';
    for (const eb of state.enemyBullets) {
      ctx.fillRect(Math.round(eb.x), Math.round(eb.y), eb.w, eb.h);
    }

    // Particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    }

    if (state.waveBanner > 0 && !state.gameOver) {
      drawText(ctx, `WAVE ${state.wave}`, CANVAS_W / 2, CANVAS_H / 2 - 12, {
        color: '#38bdf8',
        size: 26,
        align: 'center',
      });
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: `REACHED WAVE ${state.wave}`,
        score: state.score,
        best: api.getBest(),
        accent: '#38bdf8',
      });
    }

    drawScanlines(ctx, 0.08);
  }

  reset();
  return { reset, update, draw, onAction };
}

// ---------------------------------------------------------------------------
// Game 3: BRICK BREAKER (Breakout / Arkanoid style)
// ---------------------------------------------------------------------------

function createBreakoutGame(api) {
  const HUD_H = 34;
  const PADDLE_W = 78;
  const PADDLE_H = 10;
  const PADDLE_Y = 334;
  const BALL_R = 5;

  const state = {
    paddleX: CANVAS_W / 2 - PADDLE_W / 2,
    ball: { x: CANVAS_W / 2, y: PADDLE_Y - BALL_R, vx: 0, vy: 0 },
    serving: true,
    lives: 3,
    stage: 1,
    score: 0,
    bricks: [],
    particles: [],
    stageBanner: 0,
    gameOver: false,
    overCooldown: 0,
  };

  function buildStage(stageNum) {
    state.bricks = [];
    const cols = 10;
    const rows = 5;
    const marginX = 20;
    const gap = 4;
    const brickW = Math.floor((CANVAS_W - marginX * 2 - gap * (cols - 1)) / cols);
    const brickH = 16;
    const startY = 56;
    const colors = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8'];
    const points = [50, 40, 30, 20, 10];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const armored = stageNum >= 2 && r === 0 && (c + stageNum) % 2 === 0;
        state.bricks.push({
          x: marginX + c * (brickW + gap),
          y: startY + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp: armored ? 2 : 1,
          color: colors[r % colors.length],
          points: points[r % points.length],
        });
      }
    }
    state.stageBanner = 1.2;
  }

  function parkBallOnPaddle() {
    state.serving = true;
    state.ball.x = state.paddleX + PADDLE_W / 2;
    state.ball.y = PADDLE_Y - BALL_R - 1;
    state.ball.vx = 0;
    state.ball.vy = 0;
  }

  function launchBall() {
    if (!state.serving || state.gameOver) return;
    state.serving = false;
    const speed = 250 + (state.stage - 1) * 22;
    const angle = (Math.random() > 0.5 ? 1 : -1) * (0.42 + Math.random() * 0.25);
    state.ball.vx = Math.sin(angle) * speed;
    state.ball.vy = -Math.cos(angle) * speed;
    api.sfx('playJump');
    api.setStatus(`Stage ${state.stage}`);
  }

  function spawnParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.28,
        color,
      });
    }
  }

  function reset() {
    state.paddleX = CANVAS_W / 2 - PADDLE_W / 2;
    state.lives = 3;
    state.stage = 1;
    state.score = 0;
    state.particles = [];
    state.gameOver = false;
    state.overCooldown = 0;
    buildStage(1);
    parkBallOnPaddle();
    api.setScore(0);
    api.setStatus('Press Space to Launch');
  }

  function onAction(action) {
    if (state.gameOver) {
      if (action === 'action' && state.overCooldown <= 0) reset();
      return;
    }
    if ((action === 'action' || action === 'up') && state.serving) {
      launchBall();
    }
  }

  function update(dt, held) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.gameOver) {
      state.overCooldown = Math.max(0, state.overCooldown - dt);
      return;
    }

    if (state.stageBanner > 0) state.stageBanner = Math.max(0, state.stageBanner - dt);

    // Paddle movement
    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    state.paddleX = clamp(state.paddleX + dir * 320 * dt, 10, CANVAS_W - PADDLE_W - 10);

    if (state.serving) {
      state.ball.x = state.paddleX + PADDLE_W / 2;
      state.ball.y = PADDLE_Y - BALL_R - 1;
      return;
    }

    const ball = state.ball;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Wall bounces
    if (ball.x - BALL_R <= 4) {
      ball.x = 4 + BALL_R;
      ball.vx = Math.abs(ball.vx);
      api.sfx('playStep');
    } else if (ball.x + BALL_R >= CANVAS_W - 4) {
      ball.x = CANVAS_W - 4 - BALL_R;
      ball.vx = -Math.abs(ball.vx);
      api.sfx('playStep');
    }

    if (ball.y - BALL_R <= HUD_H) {
      ball.y = HUD_H + BALL_R;
      ball.vy = Math.abs(ball.vy);
      api.sfx('playStep');
    }

    // Paddle bounce
    if (
      ball.vy > 0 &&
      ball.y + BALL_R >= PADDLE_Y &&
      ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
      ball.x + BALL_R >= state.paddleX &&
      ball.x - BALL_R <= state.paddleX + PADDLE_W
    ) {
      const hitNorm = clamp((ball.x - (state.paddleX + PADDLE_W / 2)) / (PADDLE_W / 2), -0.95, 0.95);
      const speed = Math.min(410, Math.hypot(ball.vx, ball.vy) * 1.015);
      const angle = hitNorm * (Math.PI / 3); // Max 60 deg
      ball.vx = Math.sin(angle) * speed;
      ball.vy = -Math.max(130, Math.cos(angle) * speed);
      ball.y = PADDLE_Y - BALL_R - 0.5;
      api.sfx('playBlip');
    }

    // Brick collisions
    for (let i = state.bricks.length - 1; i >= 0; i--) {
      const br = state.bricks[i];
      const closestX = clamp(ball.x, br.x, br.x + br.w);
      const closestY = clamp(ball.y, br.y, br.y + br.h);
      const dx = ball.x - closestX;
      const dy = ball.y - closestY;

      if (dx * dx + dy * dy <= BALL_R * BALL_R) {
        const overlapLeft = ball.x + BALL_R - br.x;
        const overlapRight = br.x + br.w - (ball.x - BALL_R);
        const overlapTop = ball.y + BALL_R - br.y;
        const overlapBottom = br.y + br.h - (ball.y - BALL_R);
        const minOverlapX = Math.min(overlapLeft, overlapRight);
        const minOverlapY = Math.min(overlapTop, overlapBottom);

        if (minOverlapX < minOverlapY) {
          ball.vx = -ball.vx;
        } else {
          ball.vy = -ball.vy;
        }

        br.hp -= 1;
        if (br.hp <= 0) {
          state.score += br.points;
          api.setScore(state.score);
          api.sfx('playPickup');
          spawnParticles(br.x + br.w / 2, br.y + br.h / 2, br.color);
          state.bricks.splice(i, 1);
        } else {
          state.score += 10;
          api.setScore(state.score);
          api.sfx('playBlip');
        }
        break;
      }
    }

    // Stage Clear
    if (state.bricks.length === 0) {
      state.score += 150;
      state.stage += 1;
      api.setScore(state.score);
      api.sfx('playWin');
      api.setStatus(`Stage ${state.stage}!`);
      buildStage(state.stage);
      parkBallOnPaddle();
      return;
    }

    // Ball lost
    if (ball.y - BALL_R > CANVAS_H + 6) {
      state.lives -= 1;
      api.sfx('playHit');
      if (state.lives <= 0) {
        state.gameOver = true;
        state.overCooldown = 0.4;
        api.sfx('playGameOver');
        api.setStatus('Game Over');
      } else {
        parkBallOnPaddle();
        api.setStatus(`${state.lives} Balls Left`);
      }
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#0c0a1d';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Playfield border
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(0, HUD_H, 4, CANVAS_H - HUD_H);
    ctx.fillRect(CANVAS_W - 4, HUD_H, 4, CANVAS_H - HUD_H);

    // HUD
    ctx.fillStyle = '#140f2d';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

    drawText(ctx, `SCORE ${String(state.score).padStart(5, '0')}`, 12, 9, { color: '#f472b6', size: 14 });
    drawText(ctx, `BEST ${String(api.getBest()).padStart(5, '0')}`, 168, 9, { color: '#facc15', size: 14 });
    drawText(ctx, `STG ${state.stage}`, 322, 9, { color: '#cbd5e1', size: 14 });

    for (let i = 0; i < state.lives; i++) {
      drawHeart(ctx, 412 + i * 20, 10, '#f472b6', 2);
    }

    // Bricks
    for (const br of state.bricks) {
      ctx.fillStyle = br.hp > 1 ? '#e2e8f0' : br.color;
      ctx.fillRect(br.x, br.y, br.w, br.h);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(br.x, br.y, br.w, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(br.x, br.y + br.h - 3, br.w, 3);
    }

    // Paddle
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(Math.round(state.paddleX), PADDLE_Y, PADDLE_W, PADDLE_H);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(Math.round(state.paddleX + 6), PADDLE_Y + 2, PADDLE_W - 12, 3);

    // Ball
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(
      Math.round(state.ball.x - BALL_R),
      Math.round(state.ball.y - BALL_R),
      BALL_R * 2,
      BALL_R * 2
    );

    // Particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    }

    if (state.serving && !state.gameOver) {
      drawText(ctx, 'PRESS SPACE OR UP TO LAUNCH', CANVAS_W / 2, 260, {
        color: '#e2e8f0',
        size: 13,
        align: 'center',
      });
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: `CLEARED TO STAGE ${state.stage}`,
        score: state.score,
        best: api.getBest(),
        accent: '#f472b6',
      });
    }

    drawScanlines(ctx, 0.07);
  }

  reset();
  return { reset, update, draw, onAction };
}

// ---------------------------------------------------------------------------
// Game 4: FOREST RUNNER (Endless Side-Scroller)
// ---------------------------------------------------------------------------

const RUNNER_FRAMES = [
  [
    '..1111..',
    '.122221.',
    '.123231.',
    '..4444..',
    '.444444.',
    '..4..4..',
    '.5....5.',
  ],
  [
    '..1111..',
    '.122221.',
    '.123231.',
    '..4444..',
    '.444444.',
    '..444...',
    '..5..5..',
  ],
];

const BAT_FRAMES = [
  [
    '1......1',
    '11.22.11',
    '.123321.',
    '..2222..',
  ],
  [
    '..2222..',
    '.123321.',
    '11.22.11',
    '1......1',
  ],
];

function createRunnerGame(api) {
  const HUD_H = 34;
  const GROUND_Y = 296;
  const PLAYER_X = 72;
  const GRAVITY = 1280;
  const JUMP_VEL = -470;

  const state = {
    y: GROUND_Y - 28,
    vy: 0,
    jumpsUsed: 0,
    ducking: false,
    speed: 205,
    distance: 0,
    bonusScore: 0,
    score: 0,
    animTimer: 0,
    stepSfxTimer: 0,
    spawnTimer: 1.1,
    berryTimer: 1.5,
    obstacles: [],
    berries: [],
    particles: [],
    scrollBg: 0,
    gameOver: false,
    overCooldown: 0,
  };

  function spawnParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 85;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.3,
        color,
      });
    }
  }

  function reset() {
    state.y = GROUND_Y - 28;
    state.vy = 0;
    state.jumpsUsed = 0;
    state.ducking = false;
    state.speed = 205;
    state.distance = 0;
    state.bonusScore = 0;
    state.score = 0;
    state.animTimer = 0;
    state.stepSfxTimer = 0;
    state.spawnTimer = 1.05;
    state.berryTimer = 1.4;
    state.obstacles = [];
    state.berries = [];
    state.particles = [];
    state.scrollBg = 0;
    state.gameOver = false;
    state.overCooldown = 0;
    api.setScore(0);
    api.setStatus('Dashing');
  }

  function doJump() {
    if (state.jumpsUsed >= 2) return;
    state.vy = state.jumpsUsed === 0 ? JUMP_VEL : JUMP_VEL * 0.9;
    state.jumpsUsed += 1;
    state.ducking = false;
    api.sfx('playJump');
  }

  function onAction(action) {
    if (state.gameOver) {
      if (action === 'action' && state.overCooldown <= 0) reset();
      return;
    }
    if (action === 'up' || action === 'action') {
      doJump();
    }
  }

  function update(dt, held) {
    state.animTimer += dt;

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    if (state.gameOver) {
      state.overCooldown = Math.max(0, state.overCooldown - dt);
      return;
    }

    // Speed ramp & distance scoring
    state.speed = Math.min(395, 205 + state.distance * 0.045);
    state.scrollBg += state.speed * dt;
    state.distance += state.speed * dt * 0.1;

    const newScore = Math.floor(state.distance) + state.bonusScore;
    if (newScore !== state.score) {
      state.score = newScore;
      api.setScore(state.score);
    }

    // Player physics
    const onGround = state.y >= GROUND_Y - (state.ducking ? 18 : 28) - 0.5 && state.vy >= 0;
    state.ducking = Boolean(held.down && onGround);
    const playerH = state.ducking ? 18 : 28;

    if (held.down && !onGround) {
      state.vy += GRAVITY * 1.45 * dt; // Fast-fall when ducking mid-air
    } else {
      state.vy += GRAVITY * dt;
    }

    state.y += state.vy * dt;
    if (state.y >= GROUND_Y - playerH) {
      state.y = GROUND_Y - playerH;
      state.vy = 0;
      state.jumpsUsed = 0;

      state.stepSfxTimer -= dt;
      if (state.stepSfxTimer <= 0) {
        api.sfx('playStep');
        state.stepSfxTimer = 0.22;
      }
    }

    // Spawn obstacles (logs & swooping bats)
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const spawnBat = state.score > 40 && Math.random() > 0.55;
      if (spawnBat) {
        const highBat = Math.random() > 0.45;
        state.obstacles.push({
          kind: 'bat',
          x: CANVAS_W + 20,
          y: highBat ? GROUND_Y - 40 : GROUND_Y - 68,
          w: 28,
          h: 16,
        });
      } else {
        const tall = Math.random() > 0.5;
        state.obstacles.push({
          kind: 'log',
          x: CANVAS_W + 20,
          y: GROUND_Y - (tall ? 32 : 22),
          w: tall ? 24 : 28,
          h: tall ? 32 : 22,
        });
      }
      const minGap = Math.max(0.68, 1.38 - (state.speed - 205) / 380);
      state.spawnTimer = minGap + Math.random() * 0.55;
    }

    // Spawn golden berries
    state.berryTimer -= dt;
    if (state.berryTimer <= 0) {
      state.berries.push({
        x: CANVAS_W + 20,
        y: GROUND_Y - (42 + Math.random() * 68),
        w: 14,
        h: 14,
      });
      state.berryTimer = 1.6 + Math.random() * 1.4;
    }

    // Player forgiving hitbox
    const pBox = {
      x: PLAYER_X + 6,
      y: state.y + 4,
      w: 20,
      h: playerH - 6,
    };

    // Update obstacles
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const ob = state.obstacles[i];
      ob.x -= (ob.kind === 'bat' ? state.speed * 1.12 : state.speed) * dt;
      if (ob.x + ob.w < -20) {
        state.obstacles.splice(i, 1);
        continue;
      }
      const oBox = { x: ob.x + 3, y: ob.y + 3, w: ob.w - 6, h: ob.h - 4 };
      if (rectsOverlap(pBox, oBox)) {
        state.gameOver = true;
        state.overCooldown = 0.4;
        api.sfx('playHit');
        api.sfx('playGameOver');
        api.setStatus('Tripped!');
        spawnParticles(PLAYER_X + 14, state.y + 14, '#f87171');
        return;
      }
    }

    // Update golden berries
    for (let i = state.berries.length - 1; i >= 0; i--) {
      const b = state.berries[i];
      b.x -= state.speed * dt;
      if (b.x + b.w < -20) {
        state.berries.splice(i, 1);
      } else if (rectsOverlap(pBox, b)) {
        state.bonusScore += 25;
        state.score = Math.floor(state.distance) + state.bonusScore;
        api.setScore(state.score);
        api.sfx('playPickup');
        spawnParticles(b.x + 7, b.y + 7, '#facc15');
        state.berries.splice(i, 1);
      }
    }
  }

  function draw(ctx) {
    // Sky gradient bands
    ctx.fillStyle = '#0f2942';
    ctx.fillRect(0, 0, CANVAS_W, 180);
    ctx.fillStyle = '#163d5c';
    ctx.fillRect(0, 140, CANVAS_W, 90);
    ctx.fillStyle = '#1e5268';
    ctx.fillRect(0, 210, CANVAS_W, GROUND_Y - 210);

    // Distant scrolling trees (parallax 0.35x)
    const treeScroll = (state.scrollBg * 0.35) % 80;
    for (let x = -80; x < CANVAS_W + 80; x += 80) {
      const tx = Math.round(x - treeScroll);
      ctx.fillStyle = '#134e4a';
      ctx.fillRect(tx + 18, 224, 10, 72);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(tx + 4, 198, 38, 34);
      ctx.fillStyle = '#166534';
      ctx.fillRect(tx + 10, 184, 26, 18);
    }

    // Ground & grass strip
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 8);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, GROUND_Y + 8, CANVAS_W, 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, GROUND_Y + 12, CANVAS_W, CANVAS_H - (GROUND_Y + 12));

    // Ground pebbles (1x scroll)
    const pebbleScroll = state.scrollBg % 48;
    ctx.fillStyle = '#78350f';
    for (let x = -48; x < CANVAS_W + 48; x += 48) {
      ctx.fillRect(Math.round(x - pebbleScroll + 12), GROUND_Y + 22, 8, 4);
      ctx.fillRect(Math.round(x - pebbleScroll + 32), GROUND_Y + 34, 6, 4);
    }

    // HUD
    ctx.fillStyle = '#091521';
    ctx.fillRect(0, 0, CANVAS_W, HUD_H);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

    const speedMult = (state.speed / 205).toFixed(1);
    drawText(ctx, `SCORE ${String(state.score).padStart(5, '0')}`, 12, 9, { color: '#facc15', size: 14 });
    drawText(ctx, `BEST ${String(api.getBest()).padStart(5, '0')}`, 175, 9, { color: '#4ade80', size: 14 });
    drawText(ctx, `SPD ${speedMult}x`, 388, 9, { color: '#cbd5e1', size: 13 });

    // Golden berries
    for (const b of state.berries) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(Math.round(b.x + 2), Math.round(b.y + 3), 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(b.x + 4), Math.round(b.y + 5), 3, 3);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(Math.round(b.x + 5), Math.round(b.y), 4, 3);
    }

    // Obstacles
    const batFrame = Math.floor(state.animTimer * 8) % 2;
    for (const ob of state.obstacles) {
      if (ob.kind === 'log') {
        ctx.fillStyle = '#713f12';
        ctx.fillRect(Math.round(ob.x), Math.round(ob.y), ob.w, ob.h);
        ctx.fillStyle = '#a16207';
        ctx.fillRect(Math.round(ob.x + 3), Math.round(ob.y + 3), ob.w - 6, 4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(Math.round(ob.x + 2), Math.round(ob.y), 10, 4);
      } else {
        drawSprite(ctx, BAT_FRAMES[batFrame], ob.x, ob.y, 3.5, {
          '1': '#6366f1',
          '2': '#818cf8',
          '3': '#f43f5e',
        });
      }
    }

    // Player runner
    const runFrame = Math.floor(state.animTimer * 10) % 2;
    const scaleY = state.ducking ? 2.5 : 4;
    const drawY = state.ducking ? state.y : state.y;
    drawSprite(ctx, RUNNER_FRAMES[runFrame], PLAYER_X, drawY, 4, {
      '1': '#ef4444',
      '2': '#fde68a',
      '3': '#1e293b',
      '4': '#3b82f6',
      '5': '#f8fafc',
    }, scaleY);

    // Particles
    for (const p of state.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
    }

    if (state.gameOver) {
      drawOverlayBox(ctx, {
        title: 'GAME OVER',
        subtitle: 'WATCH FOR LOGS & BATS!',
        score: state.score,
        best: api.getBest(),
        accent: '#facc15',
      });
    }

    drawScanlines(ctx, 0.06);
  }

  reset();
  return { reset, update, draw, onAction };
}

// ---------------------------------------------------------------------------
// Minigame Host Controller
// ---------------------------------------------------------------------------

const GAME_FACTORIES = {
  snake: createSnakeGame,
  shooter: createShooterGame,
  breakout: createBreakoutGame,
  runner: createRunnerGame,
  minecraft: createMinecraftGame,
  gta1: createGta1Game,
  mario: createMarioGame,
  tetris: createTetrisGame,
  windows: createWindowsGame,
  rhythm: createRhythmGame,
  fishing: createFishingGame,
  telescope: createTelescopeGame,
  aero: createAeroGame,
  ...TOWN_GAME_FACTORIES,
  ...WILDERNESS_GAME_FACTORIES,
  ...HARBOR_GAME_FACTORIES,
  ...OBSERVATORY_GAME_FACTORIES,
  ...AERO_EXTRA_GAME_FACTORIES,
  ...CYBER_GAME_FACTORIES,
};

function mapKeyToAction(code) {
  switch (code) {
    case 'ArrowLeft':
    case 'KeyA':
      return 'left';
    case 'ArrowRight':
    case 'KeyD':
      return 'right';
    case 'ArrowUp':
    case 'KeyW':
      return 'up';
    case 'ArrowDown':
    case 'KeyS':
      return 'down';
    case 'Space':
    case 'Enter':
      return 'action';
    default:
      return null;
  }
}

export function launchMinigame(gameId, canvas, callbacks = {}) {
  const safeId = Object.prototype.hasOwnProperty.call(GAME_FACTORIES, gameId) ? gameId : 'snake';
  const cb = callbacks || {};
  const ctx = canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (ctx) ctx.imageSmoothingEnabled = false;

  let bestScore = getHighScore(safeId);
  let destroyed = false;
  let rafId = null;

  const keyHeld = { left: false, right: false, up: false, down: false, action: false };
  const virtualHeld = { left: false, right: false, up: false, down: false, action: false };

  function getCombinedHeld() {
    return {
      left: keyHeld.left || virtualHeld.left,
      right: keyHeld.right || virtualHeld.right,
      up: keyHeld.up || virtualHeld.up,
      down: keyHeld.down || virtualHeld.down,
      action: keyHeld.action || virtualHeld.action,
    };
  }

  const api = {
    audio: cb.audio || null,
    setScore(n) {
      const clean = Math.max(0, Math.floor(n));
      if (typeof cb.onScore === 'function') cb.onScore(clean);
      if (clean > bestScore) {
        bestScore = saveHighScore(safeId, clean);
        if (typeof cb.onBestScore === 'function') cb.onBestScore(bestScore);
      }
    },
    getBest() {
      return bestScore;
    },
    setStatus(text) {
      if (typeof cb.onStatus === 'function') cb.onStatus(String(text));
    },
    sfx(method) {
      const audioObj = cb.audio;
      if (audioObj && typeof audioObj[method] === 'function') {
        try {
          audioObj[method]();
        } catch {
          // Ignore audio errors
        }
      }
    },
  };

  if (typeof cb.onBestScore === 'function') {
    cb.onBestScore(bestScore);
  }

  const game = GAME_FACTORIES[safeId](api);

  function handleKeyDown(e) {
    if (destroyed) return;
    if (typeof game.onRawKeyDown === 'function' && game.onRawKeyDown(e) === true) {
      return;
    }
    if (e.code === 'KeyR' && !game.handleOwnRestart) {
      e.preventDefault();
      game.reset();
      return;
    }
    const action = mapKeyToAction(e.code);
    if (!action) return;
    e.preventDefault();
    if (!e.repeat && !keyHeld[action]) {
      game.onAction(action);
    }
    keyHeld[action] = true;
  }

  function handleKeyUp(e) {
    if (destroyed) return;
    if (typeof game.onRawKeyUp === 'function' && game.onRawKeyUp(e) === true) {
      return;
    }
    const action = mapKeyToAction(e.code);
    if (!action) return;
    e.preventDefault();
    keyHeld[action] = false;
  }

  function handleBlur() {
    for (const k of Object.keys(keyHeld)) {
      keyHeld[k] = false;
      virtualHeld[k] = false;
    }
  }

  function toCanvasCoords(e) {
    if (!canvas || typeof canvas.getBoundingClientRect !== 'function') {
      return { x: 0, y: 0 };
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width ? CANVAS_W / rect.width : 1;
    const scaleY = rect.height ? CANVAS_H / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function handlePointerDown(e) {
    if (destroyed) return;
    if (typeof game.onPointerDown === 'function') {
      const pt = toCanvasCoords(e);
      game.onPointerDown(pt.x, pt.y, e.button ?? 0);
    } else {
      game.onAction('action');
    }
  }

  function handlePointerMove(e) {
    if (destroyed || typeof game.onPointerMove !== 'function') return;
    const pt = toCanvasCoords(e);
    game.onPointerMove(pt.x, pt.y);
  }

  function handlePointerUp(e) {
    if (destroyed || typeof game.onPointerUp !== 'function') return;
    const pt = toCanvasCoords(e);
    game.onPointerUp(pt.x, pt.y);
  }

  function handleContextMenu(e) {
    if (game.wantsContextMenu) {
      e.preventDefault();
    }
  }

  function handleWheel(e) {
    if (destroyed || typeof game.onWheel !== 'function') return;
    e.preventDefault();
    game.onWheel(e.deltaY);
  }

  const hasWindow = typeof window !== 'undefined';
  if (hasWindow) {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
  }
  if (canvas && typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('contextmenu', handleContextMenu);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
  }

  let lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  function frame(now) {
    if (destroyed) return;
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;

    game.update(dt, getCombinedHeld());
    if (ctx) {
      game.draw(ctx);
    }
    rafId = requestAnimationFrame(frame);
  }

  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(frame);
  }

  return {
    restart() {
      if (destroyed) return;
      game.reset();
    },
    setControl(action, pressed) {
      if (destroyed) return;
      if (!Object.prototype.hasOwnProperty.call(virtualHeld, action)) return;
      const isPressed = Boolean(pressed);
      if (isPressed && !virtualHeld[action]) {
        game.onAction(action);
      }
      virtualHeld[action] = isPressed;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (hasWindow) {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('blur', handleBlur);
      }
      if (canvas && typeof canvas.removeEventListener === 'function') {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('contextmenu', handleContextMenu);
        canvas.removeEventListener('wheel', handleWheel);
      }
      if (typeof game.destroy === 'function') {
        game.destroy();
      }
    },
  };
}
