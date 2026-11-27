// Extra Retro Games for PalletWeb (480x360 Canvas)
// Games: TETRIS DX (tetris), WINDOWS 95 PC (windows)

const CANVAS_W = 480;
const CANVAS_H = 360;

export const EXTRA_RETRO_GAMES = {
  tetris: {
    id: 'tetris',
    title: 'TETRIS DX',
    subtitle: 'Classic Block Stacker',
    accentColor: '#06b6d4',
    controlsHint: 'LEFT/RIGHT: Move  |  UP: Rotate  |  DOWN: Soft  |  SPACE: Drop  |  SHIFT/C: Hold',
    description: 'Clear horizontal lines with 7-bag tetrominoes, ghost preview, hold slot & level speedups.',
  },
  windows: {
    id: 'windows',
    title: 'WINDOWS 95 PC',
    subtitle: 'Retro Desktop Terminal',
    accentColor: '#14b8a6',
    controlsHint: 'Click icons, Start menu, Minesweeper (Right-click flag) & Paint!',
    description: 'Explore a working Win95 desktop with Minesweeper, MS Paint, Notepad & a BSOD easter egg!',
  },
};

// ---------------------------------------------------------------------------
// Shared Canvas Drawing Helpers
// ---------------------------------------------------------------------------

function drawScanlines(ctx, alpha = 0.07) {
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
  font = '"Courier New", monospace',
} = {}) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(text, x + 1, y + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function pointInRect(px, py, rx, ry, rw, rh) {
  return px >= rx && px < rx + rw && py >= ry && py < ry + rh;
}

// ---------------------------------------------------------------------------
// 1. TETRIS DX (tetris)
// ---------------------------------------------------------------------------

const TETRIS_COLS = 10;
const TETRIS_ROWS = 20;
const CELL_SIZE = 16;
const BOARD_W = TETRIS_COLS * CELL_SIZE; // 160
const BOARD_H = TETRIS_ROWS * CELL_SIZE; // 320
const BOARD_X = (CANVAS_W - BOARD_W) / 2; // 160
const BOARD_Y = (CANVAS_H - BOARD_H) / 2; // 20

const TETROMINO_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
const LINE_CLEAR_SCORES = [0, 100, 300, 500, 800];

const TETROMINOES = {
  I: {
    color: '#06b6d4',
    light: '#67e8f9',
    dark: '#0e7490',
    shapes: [
      [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
      [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
      [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
      [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
    ],
  },
  O: {
    color: '#eab308',
    light: '#fde047',
    dark: '#a16207',
    shapes: [
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
      [[1, 1], [1, 1]],
    ],
  },
  T: {
    color: '#a855f7',
    light: '#d8b4fe',
    dark: '#7e22ce',
    shapes: [
      [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
    ],
  },
  S: {
    color: '#22c55e',
    light: '#86efac',
    dark: '#15803d',
    shapes: [
      [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
      [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
      [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
    ],
  },
  Z: {
    color: '#ef4444',
    light: '#fca5a5',
    dark: '#b91c1c',
    shapes: [
      [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
      [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
      [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
    ],
  },
  J: {
    color: '#3b82f6',
    light: '#93c5fd',
    dark: '#1d4ed8',
    shapes: [
      [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
      [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
      [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
    ],
  },
  L: {
    color: '#f97316',
    light: '#fdba74',
    dark: '#c2410c',
    shapes: [
      [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
      [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
      [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
      [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
    ],
  },
};

const WALL_KICKS = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [-2, 0],
  [2, 0],
  [-1, -1],
  [1, -1],
];

export function createTetrisGame(api) {
  let board = [];
  let bag = [];
  let queue = [];
  let current = null;
  let holdType = null;
  let canHold = true;
  let score = 0;
  let lines = 0;
  let level = 1;
  let gameOver = false;

  let dropTimer = 0;
  let lockTimer = 0;
  let clearRows = [];
  let clearTimer = 0;

  let dasDir = 0; // -1 left, 1 right, 0 none
  let dasTimer = 0;
  let arrTimer = 0;

  function createEmptyBoard() {
    return Array.from({ length: TETRIS_ROWS }, () => Array(TETRIS_COLS).fill(null));
  }

  function refillBag() {
    const nextBag = [...TETROMINO_TYPES];
    for (let i = nextBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nextBag[i], nextBag[j]] = [nextBag[j], nextBag[i]];
    }
    bag.push(...nextBag);
  }

  function pullPieceType() {
    while (queue.length < 4) {
      if (bag.length === 0) refillBag();
      queue.push(bag.shift());
    }
    const next = queue.shift();
    if (bag.length === 0) refillBag();
    queue.push(bag.shift());
    return next;
  }

  function getShape(type, rot) {
    const shapes = TETROMINOES[type].shapes;
    return shapes[((rot % 4) + 4) % 4];
  }

  function collides(type, rot, px, py) {
    const shape = getShape(type, rot);
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const bx = px + c;
        const by = py + r;
        if (bx < 0 || bx >= TETRIS_COLS || by >= TETRIS_ROWS) return true;
        if (by >= 0 && board[by][bx] !== null) return true;
      }
    }
    return false;
  }

  function spawnPiece(type = pullPieceType()) {
    const shape = getShape(type, 0);
    const spawnX = Math.floor((TETRIS_COLS - shape[0].length) / 2);
    const spawnY = type === 'I' ? -1 : 0;
    current = { type, rot: 0, x: spawnX, y: spawnY };
    dropTimer = 0;
    lockTimer = 0;

    if (collides(current.type, current.rot, current.x, current.y)) {
      gameOver = true;
      api.sfx('playGameOver');
      api.setStatus(`GAME OVER! Score ${score} (${lines} lines) — Space/R to retry`);
    }
  }

  function reset() {
    board = createEmptyBoard();
    bag = [];
    queue = [];
    holdType = null;
    canHold = true;
    score = 0;
    lines = 0;
    level = 1;
    gameOver = false;
    clearRows = [];
    clearTimer = 0;
    dasDir = 0;
    dasTimer = 0;
    arrTimer = 0;

    api.setScore(0);
    api.setStatus('Level 1 — Clear lines! Shift/C to Hold.');
    spawnPiece();
  }

  function getGravityInterval() {
    return Math.max(0.08, 0.8 * Math.pow(0.84, level - 1));
  }

  function moveHorizontal(dx) {
    if (!current || gameOver || clearRows.length > 0) return false;
    if (!collides(current.type, current.rot, current.x + dx, current.y)) {
      current.x += dx;
      lockTimer = Math.max(0, lockTimer - 0.08);
      return true;
    }
    return false;
  }

  function rotatePiece() {
    if (!current || gameOver || clearRows.length > 0) return false;
    const nextRot = (current.rot + 1) % 4;
    for (const [kx, ky] of WALL_KICKS) {
      if (!collides(current.type, nextRot, current.x + kx, current.y + ky)) {
        current.rot = nextRot;
        current.x += kx;
        current.y += ky;
        lockTimer = Math.max(0, lockTimer - 0.08);
        api.sfx('playBlip');
        return true;
      }
    }
    return false;
  }

  function getGhostY() {
    if (!current) return 0;
    let gy = current.y;
    while (!collides(current.type, current.rot, current.x, gy + 1)) {
      gy++;
    }
    return gy;
  }

  function finishLineClears() {
    const clearedSet = new Set(clearRows);
    const remaining = board.filter((_, r) => !clearedSet.has(r));
    const count = clearRows.length;
    while (remaining.length < TETRIS_ROWS) {
      remaining.unshift(Array(TETRIS_COLS).fill(null));
    }
    board = remaining;
    clearRows = [];
    clearTimer = 0;

    lines += count;
    const prevLevel = level;
    level = Math.floor(lines / 10) + 1;
    const gained = (LINE_CLEAR_SCORES[count] || 800) * level;
    score += gained;
    api.setScore(score);

    if (count === 4 || level > prevLevel) {
      api.sfx('playWin');
    } else {
      api.sfx('playPickup');
    }
    const tag = count === 4 ? 'TETRIS! ' : `${count}x LINE! `;
    api.setStatus(`${tag}+${gained} pts | Level ${level} (${lines} lines)`);
    canHold = true;
    spawnPiece();
  }

  function lockCurrentPiece() {
    const shape = getShape(current.type, current.rot);
    let toppedOut = false;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const bx = current.x + c;
        const by = current.y + r;
        if (by < 0) {
          toppedOut = true;
        } else if (by < TETRIS_ROWS && bx >= 0 && bx < TETRIS_COLS) {
          board[by][bx] = current.type;
        }
      }
    }

    if (toppedOut) {
      gameOver = true;
      api.sfx('playGameOver');
      api.setStatus(`GAME OVER! Score ${score} (${lines} lines) — Space/R to retry`);
      return;
    }

    const fullRows = [];
    for (let r = 0; r < TETRIS_ROWS; r++) {
      if (board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      clearRows = fullRows;
      clearTimer = 0.2;
      current = null;
      api.sfx('playStep');
    } else {
      api.sfx('playStep');
      canHold = true;
      spawnPiece();
    }
  }

  function hardDrop() {
    if (!current || gameOver || clearRows.length > 0) return;
    const gy = getGhostY();
    const dist = Math.max(0, gy - current.y);
    current.y = gy;
    if (dist > 0) {
      score += dist * 2;
      api.setScore(score);
    }
    lockCurrentPiece();
  }

  function holdCurrentPiece() {
    if (!current || !canHold || gameOver || clearRows.length > 0) return;
    const activeType = current.type;
    canHold = false;
    api.sfx('playBlip');
    if (holdType === null) {
      holdType = activeType;
      spawnPiece();
    } else {
      const swap = holdType;
      holdType = activeType;
      spawnPiece(swap);
    }
  }

  function onAction(action) {
    if (gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (clearRows.length > 0) return;

    if (action === 'left') {
      if (moveHorizontal(-1)) api.sfx('playStep');
      dasDir = -1;
      dasTimer = 0;
      arrTimer = 0;
    } else if (action === 'right') {
      if (moveHorizontal(1)) api.sfx('playStep');
      dasDir = 1;
      dasTimer = 0;
      arrTimer = 0;
    } else if (action === 'up') {
      rotatePiece();
    } else if (action === 'down') {
      if (current && !collides(current.type, current.rot, current.x, current.y + 1)) {
        current.y += 1;
        score += 1;
        api.setScore(score);
        dropTimer = 0;
      }
    } else if (action === 'action') {
      hardDrop();
    }
  }

  function onRawKeyDown(e) {
    if (!e || gameOver) return false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyC') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (!e.repeat) {
        holdCurrentPiece();
      }
      return true;
    }
    return false;
  }

  function update(dt, held = {}) {
    if (gameOver) return;

    if (clearRows.length > 0) {
      clearTimer -= dt;
      if (clearTimer <= 0) {
        finishLineClears();
      }
      return;
    }

    if (!current) return;

    const wantDir = held.left && !held.right ? -1 : held.right && !held.left ? 1 : 0;
    if (wantDir === 0) {
      dasDir = 0;
      dasTimer = 0;
      arrTimer = 0;
    } else if (dasDir !== wantDir) {
      dasDir = wantDir;
      dasTimer = 0;
      arrTimer = 0;
      moveHorizontal(wantDir);
    } else {
      dasTimer += dt;
      if (dasTimer >= 0.16) {
        arrTimer += dt;
        while (arrTimer >= 0.045) {
          arrTimer -= 0.045;
          moveHorizontal(wantDir);
        }
      }
    }

    const baseGravity = getGravityInterval();
    const interval = held.down ? Math.min(baseGravity, 0.045) : baseGravity;
    const grounded = collides(current.type, current.rot, current.x, current.y + 1);

    if (grounded) {
      lockTimer += dt;
      if (lockTimer >= 0.35) {
        lockCurrentPiece();
      }
    } else {
      lockTimer = 0;
      dropTimer += dt;
      while (dropTimer >= interval) {
        dropTimer -= interval;
        if (!collides(current.type, current.rot, current.x, current.y + 1)) {
          current.y += 1;
          if (held.down) {
            score += 1;
            api.setScore(score);
          }
        } else {
          break;
        }
      }
    }
  }

  function drawBlock(ctx, px, py, size, type, alpha = 1) {
    const spec = TETROMINOES[type];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = spec.color;
    ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
    ctx.fillStyle = spec.light;
    ctx.fillRect(px + 1, py + 1, size - 2, 2);
    ctx.fillRect(px + 1, py + 1, 2, size - 2);
    ctx.fillStyle = spec.dark;
    ctx.fillRect(px + 1, py + size - 3, size - 2, 2);
    ctx.fillRect(px + size - 3, py + 1, 2, size - 2);
    ctx.restore();
  }

  function drawMiniPiece(ctx, type, boxX, boxY, boxW, boxH) {
    if (!type) return;
    const shape = getShape(type, 0);
    const cell = 11;
    let minR = 4;
    let maxR = -1;
    let minC = 4;
    let maxC = -1;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          minR = Math.min(minR, r);
          maxR = Math.max(maxR, r);
          minC = Math.min(minC, c);
          maxC = Math.max(maxC, c);
        }
      }
    }
    const pw = (maxC - minC + 1) * cell;
    const ph = (maxR - minR + 1) * cell;
    const ox = boxX + Math.floor((boxW - pw) / 2);
    const oy = boxY + Math.floor((boxH - ph) / 2);
    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (shape[r][c]) {
          drawBlock(ctx, ox + (c - minC) * cell, oy + (r - minR) * cell, cell, type);
        }
      }
    }
  }

  function drawSidePanel(ctx, x, y, w, h, title) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    drawText(ctx, title, x + w / 2, y + 8, {
      size: 11,
      align: 'center',
      color: '#38bdf8',
    });
  }

  function draw(ctx) {
    // Deep arcade backdrop
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle grid backdrop
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    // Left HUD: HOLD + Stats
    drawSidePanel(ctx, 20, 20, 120, 92, 'HOLD [C/SHIFT]');
    drawMiniPiece(ctx, holdType, 20, 40, 120, 66);

    drawSidePanel(ctx, 20, 126, 120, 214, 'SCOREBOARD');
    drawText(ctx, 'SCORE', 80, 158, { size: 10, align: 'center', color: '#94a3b8' });
    drawText(ctx, String(score), 80, 173, { size: 16, align: 'center', color: '#facc15' });
    drawText(ctx, 'BEST', 80, 204, { size: 10, align: 'center', color: '#94a3b8' });
    drawText(ctx, String(Math.max(score, api.getBest())), 80, 219, { size: 14, align: 'center', color: '#38bdf8' });
    drawText(ctx, 'LEVEL', 80, 250, { size: 10, align: 'center', color: '#94a3b8' });
    drawText(ctx, String(level), 80, 265, { size: 15, align: 'center', color: '#4ade80' });
    drawText(ctx, 'LINES', 80, 294, { size: 10, align: 'center', color: '#94a3b8' });
    drawText(ctx, String(lines), 80, 309, { size: 15, align: 'center', color: '#f8fafc' });

    // Right HUD: NEXT Queue
    drawSidePanel(ctx, 340, 20, 120, 210, 'NEXT');
    for (let i = 0; i < Math.min(3, queue.length); i++) {
      drawMiniPiece(ctx, queue[i], 340, 42 + i * 54, 120, 50);
    }

    drawSidePanel(ctx, 340, 244, 120, 96, 'CONTROLS');
    drawText(ctx, 'ARROWS: Move', 350, 270, { size: 10, color: '#cbd5e1' });
    drawText(ctx, 'UP: Rotate', 350, 286, { size: 10, color: '#cbd5e1' });
    drawText(ctx, 'SPACE: Drop', 350, 302, { size: 10, color: '#cbd5e1' });
    drawText(ctx, 'SHIFT/C: Hold', 350, 318, { size: 10, color: '#cbd5e1' });

    // Playfield frame
    ctx.fillStyle = '#090d16';
    ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.strokeRect(BOARD_X - 1, BOARD_Y - 1, BOARD_W + 2, BOARD_H + 2);

    // Subtle playfield cell grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let c = 1; c < TETRIS_COLS; c++) {
      const gx = BOARD_X + c * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(gx, BOARD_Y);
      ctx.lineTo(gx, BOARD_Y + BOARD_H);
      ctx.stroke();
    }
    for (let r = 1; r < TETRIS_ROWS; r++) {
      const gy = BOARD_Y + r * CELL_SIZE;
      ctx.beginPath();
      ctx.moveTo(BOARD_X, gy);
      ctx.lineTo(BOARD_X + BOARD_W, gy);
      ctx.stroke();
    }

    // Locked blocks
    const clearingSet = new Set(clearRows);
    const flashOn = clearRows.length > 0 && Math.floor(clearTimer * 24) % 2 === 0;
    for (let r = 0; r < TETRIS_ROWS; r++) {
      if (clearingSet.has(r)) {
        ctx.fillStyle = flashOn ? '#ffffff' : '#38bdf8';
        ctx.fillRect(BOARD_X, BOARD_Y + r * CELL_SIZE, BOARD_W, CELL_SIZE);
        continue;
      }
      for (let c = 0; c < TETRIS_COLS; c++) {
        const type = board[r][c];
        if (type) {
          drawBlock(ctx, BOARD_X + c * CELL_SIZE, BOARD_Y + r * CELL_SIZE, CELL_SIZE, type);
        }
      }
    }

    // Ghost & Active Piece
    if (current && !gameOver) {
      const shape = getShape(current.type, current.rot);
      const gy = getGhostY();

      // Ghost silhouette
      if (gy > current.y) {
        const spec = TETROMINOES[current.type];
        ctx.save();
        ctx.strokeStyle = spec.light;
        ctx.fillStyle = spec.color;
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (!shape[r][c]) continue;
            const by = gy + r;
            if (by < 0) continue;
            const px = BOARD_X + (current.x + c) * CELL_SIZE;
            const py = BOARD_Y + by * CELL_SIZE;
            ctx.globalAlpha = 0.18;
            ctx.fillRect(px + 2, py + 2, CELL_SIZE - 4, CELL_SIZE - 4);
            ctx.globalAlpha = 0.65;
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 1.5, py + 1.5, CELL_SIZE - 3, CELL_SIZE - 3);
          }
        }
        ctx.restore();
      }

      // Active piece
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          const by = current.y + r;
          if (by < 0) continue;
          drawBlock(
            ctx,
            BOARD_X + (current.x + c) * CELL_SIZE,
            BOARD_Y + by * CELL_SIZE,
            CELL_SIZE,
            current.type
          );
        }
      }
    }

    // Game Over overlay
    if (gameOver) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillRect(BOARD_X, BOARD_Y + 92, BOARD_W, 130);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(BOARD_X, BOARD_Y + 92, BOARD_W, 130);
      drawText(ctx, 'GAME OVER', BOARD_X + BOARD_W / 2, BOARD_Y + 114, {
        size: 20,
        align: 'center',
        color: '#f87171',
      });
      drawText(ctx, `SCORE: ${score}`, BOARD_X + BOARD_W / 2, BOARD_Y + 148, {
        size: 13,
        align: 'center',
        color: '#facc15',
      });
      drawText(ctx, 'SPACE / R: RETRY', BOARD_X + BOARD_W / 2, BOARD_Y + 180, {
        size: 11,
        align: 'center',
        color: '#e2e8f0',
      });
    }

    drawScanlines(ctx, 0.06);
  }

  reset();

  return {
    reset,
    update,
    draw,
    onAction,
    onRawKeyDown,
  };
}

// ---------------------------------------------------------------------------
// 2. WINDOWS 95 PC (windows)
// ---------------------------------------------------------------------------

const WIN_TASKBAR_Y = 332;
const WIN_TASKBAR_H = 28;
const WIN_TITLEBAR_H = 20;
const MINE_ROWS = 9;
const MINE_COLS = 9;
const MINE_TOTAL = 10;
const PAINT_GRID_W = 124;
const PAINT_GRID_H = 82;
const PAINT_CELL = 2;
const PAINT_COLORS = [
  '#000000',
  '#ffffff',
  '#ff0000',
  '#0000ff',
  '#008000',
  '#ffff00',
  '#ff00ff',
  '#00ffff',
];

const DEFAULT_README_TEXT =
  'Welcome to PalletWeb 95!\n\n' +
  '- Click desktop icons or Start\n' +
  '- Play Minesweeper (+100 pts)\n' +
  '- Doodle in MS Paint\n' +
  '- Type right here in Notepad!\n' +
  '- Try "Crash PC (BSOD!)" in Start';

function drawBevelRect(ctx, x, y, w, h, {
  fill = '#c0c0c0',
  pressed = false,
  thin = false,
} = {}) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  const topLeft = pressed ? '#808080' : '#ffffff';
  const bottomRight = pressed ? '#ffffff' : '#404040';
  const innerTL = pressed ? '#404040' : '#dfdfdf';
  const innerBR = pressed ? '#dfdfdf' : '#808080';

  ctx.fillStyle = topLeft;
  ctx.fillRect(x, y, w, 1);
  ctx.fillRect(x, y, 1, h);

  ctx.fillStyle = bottomRight;
  ctx.fillRect(x, y + h - 1, w, 1);
  ctx.fillRect(x + w - 1, y, 1, h);

  if (!thin) {
    ctx.fillStyle = innerTL;
    ctx.fillRect(x + 1, y + 1, w - 2, 1);
    ctx.fillRect(x + 1, y + 1, 1, h - 2);

    ctx.fillStyle = innerBR;
    ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
    ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
  }
}

export function createWindowsGame(api) {
  let score = 0;
  let paintBonusEarned = 0;
  let bsodActive = false;
  let startMenuOpen = false;
  let selectedIcon = null;
  let cursorBlink = 0;

  let windows = [];
  let dragState = null;

  // Minesweeper state
  let mines = [];
  let mineStarted = false;
  let mineStatus = 'playing'; // 'playing' | 'won' | 'lost'
  let mineFlagMode = false;
  let mineFlags = 0;
  let mineRevealed = 0;

  // Paint state
  let paintGrid = new Uint8Array(PAINT_GRID_W * PAINT_GRID_H);
  let paintColorIdx = 0;
  let paintDrawing = false;
  let paintLastX = -1;
  let paintLastY = -1;
  let paintStrokeAwarded = false;

  // Notepad state
  let notepadText = DEFAULT_README_TEXT;

  const WINDOW_SPECS = {
    minesweeper: { id: 'minesweeper', title: 'Minesweeper', x: 118, y: 24, w: 200, h: 246 },
    paint: { id: 'paint', title: 'untitled - Paint', x: 108, y: 22, w: 276, h: 240 },
    notepad: { id: 'notepad', title: 'README.txt - Notepad', x: 194, y: 18, w: 268, h: 232 },
    computer: { id: 'computer', title: 'My Computer', x: 128, y: 56, w: 244, h: 184 },
  };

  const DESKTOP_ICONS = [
    { id: 'minesweeper', label: 'Minesweeper', x: 14, y: 14 },
    { id: 'paint', label: 'Paint', x: 14, y: 88 },
    { id: 'notepad', label: 'Notepad', x: 14, y: 162 },
    { id: 'computer', label: 'My Computer', x: 14, y: 236 },
  ];

  const START_ITEMS = [
    { id: 'minesweeper', label: 'Minesweeper' },
    { id: 'paint', label: 'MS Paint' },
    { id: 'notepad', label: 'Notepad' },
    { id: 'bsod', label: 'Crash PC (BSOD!)' },
    { id: 'reset', label: 'Reset Desktop' },
  ];

  function addScore(points) {
    score += points;
    api.setScore(score);
  }

  function resetMinesweeper() {
    mines = Array.from({ length: MINE_ROWS }, () =>
      Array.from({ length: MINE_COLS }, () => ({
        mine: false,
        revealed: false,
        flagged: false,
        adj: 0,
        hit: false,
      }))
    );
    mineStarted = false;
    mineStatus = 'playing';
    mineFlags = 0;
    mineRevealed = 0;
  }

  function clearPaintCanvas() {
    paintGrid.fill(1); // white
  }

  function openWindow(id) {
    const existing = windows.find((w) => w.id === id);
    if (existing) {
      focusWindow(id);
      return existing;
    }
    const spec = WINDOW_SPECS[id];
    if (!spec) return null;
    const win = { ...spec };
    windows.push(win);
    api.sfx('playBlip');
    return win;
  }

  function focusWindow(id) {
    const idx = windows.findIndex((w) => w.id === id);
    if (idx === -1) return;
    const [win] = windows.splice(idx, 1);
    windows.push(win);
  }

  function closeWindow(id) {
    windows = windows.filter((w) => w.id !== id);
    api.sfx('playStep');
  }

  function resetDesktopOnly() {
    bsodActive = false;
    startMenuOpen = false;
    selectedIcon = null;
    dragState = null;
    paintDrawing = false;
    notepadText = DEFAULT_README_TEXT;
    resetMinesweeper();
    clearPaintCanvas();
    windows = [{ ...WINDOW_SPECS.notepad }];
    api.setStatus('Windows 95 Desktop ready. Click icons or Start!');
  }

  function reset() {
    score = 0;
    paintBonusEarned = 0;
    mineFlagMode = false;
    paintColorIdx = 0;
    api.setScore(0);
    resetDesktopOnly();
  }

  function getTopWindow() {
    return windows.length > 0 ? windows[windows.length - 1] : null;
  }

  // -------------------------------------------------------------------------
  // Minesweeper Logic
  // -------------------------------------------------------------------------

  function placeMinesSafe(safeR, safeC) {
    const candidates = [];
    for (let r = 0; r < MINE_ROWS; r++) {
      for (let c = 0; c < MINE_COLS; c++) {
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        candidates.push([r, c]);
      }
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    for (let i = 0; i < MINE_TOTAL && i < candidates.length; i++) {
      const [mr, mc] = candidates[i];
      mines[mr][mc].mine = true;
    }
    for (let r = 0; r < MINE_ROWS; r++) {
      for (let c = 0; c < MINE_COLS; c++) {
        if (mines[r][c].mine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < MINE_ROWS && nc >= 0 && nc < MINE_COLS && mines[nr][nc].mine) {
              count++;
            }
          }
        }
        mines[r][c].adj = count;
      }
    }
    mineStarted = true;
  }

  function toggleMineFlag(r, c) {
    if (mineStatus !== 'playing') return;
    const cell = mines[r][c];
    if (cell.revealed) return;
    cell.flagged = !cell.flagged;
    mineFlags += cell.flagged ? 1 : -1;
    api.sfx('playBlip');
  }

  function revealMineCell(startR, startC) {
    if (mineStatus !== 'playing') return;
    const start = mines[startR][startC];
    if (start.revealed || start.flagged) return;

    if (!mineStarted) {
      placeMinesSafe(startR, startC);
    }

    if (start.mine) {
      start.hit = true;
      start.revealed = true;
      mineStatus = 'lost';
      for (let r = 0; r < MINE_ROWS; r++) {
        for (let c = 0; c < MINE_COLS; c++) {
          if (mines[r][c].mine) mines[r][c].revealed = true;
        }
      }
      api.sfx('playGameOver');
      api.setStatus('BOOM! Click smiley face to retry Minesweeper.');
      return;
    }

    // BFS flood fill on 0-adjacent cells
    const queue = [[startR, startC]];
    start.revealed = true;
    mineRevealed++;

    while (queue.length > 0) {
      const [cr, cc] = queue.shift();
      if (mines[cr][cc].adj !== 0) continue;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = cr + dr;
          const nc = cc + dc;
          if (nr < 0 || nr >= MINE_ROWS || nc < 0 || nc >= MINE_COLS) continue;
          const nb = mines[nr][nc];
          if (!nb.revealed && !nb.flagged && !nb.mine) {
            nb.revealed = true;
            mineRevealed++;
            if (nb.adj === 0) queue.push([nr, nc]);
          }
        }
      }
    }

    api.sfx('playStep');

    if (mineRevealed >= MINE_ROWS * MINE_COLS - MINE_TOTAL) {
      mineStatus = 'won';
      mineFlags = MINE_TOTAL;
      for (let r = 0; r < MINE_ROWS; r++) {
        for (let c = 0; c < MINE_COLS; c++) {
          if (mines[r][c].mine) mines[r][c].flagged = true;
        }
      }
      addScore(100);
      api.sfx('playWin');
      api.setStatus('Minesweeper cleared! +100 pts!');
    }
  }

  // -------------------------------------------------------------------------
  // Paint Logic
  // -------------------------------------------------------------------------

  function paintAt(gx, gy) {
    if (gx < 0 || gx >= PAINT_GRID_W || gy < 0 || gy >= PAINT_GRID_H) return;
    paintGrid[gy * PAINT_GRID_W + gx] = paintColorIdx;
    // Brush thickness 2x2 for nicer feel
    if (gx + 1 < PAINT_GRID_W) paintGrid[gy * PAINT_GRID_W + gx + 1] = paintColorIdx;
    if (gy + 1 < PAINT_GRID_H) paintGrid[(gy + 1) * PAINT_GRID_W + gx] = paintColorIdx;
  }

  function paintLine(x0, y0, x1, y1) {
    let cx = x0;
    let cy = y0;
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;

    while (true) {
      paintAt(cx, cy);
      if (cx === x1 && cy === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  function getPaintCanvasRect(win) {
    return {
      x: win.x + 14,
      y: win.y + WIN_TITLEBAR_H + 38,
      w: PAINT_GRID_W * PAINT_CELL,
      h: PAINT_GRID_H * PAINT_CELL,
    };
  }

  // -------------------------------------------------------------------------
  // Pointer & Keyboard Handlers
  // -------------------------------------------------------------------------

  function handleWindowClientClick(win, x, y, button) {
    if (win.id === 'minesweeper') {
      const smileyX = win.x + Math.floor(win.w / 2) - 11;
      const smileyY = win.y + WIN_TITLEBAR_H + 10;
      if (pointInRect(x, y, smileyX, smileyY, 22, 22)) {
        resetMinesweeper();
        api.sfx('playBlip');
        api.setStatus('Minesweeper reset!');
        return;
      }

      const flagBtnX = win.x + win.w - 60;
      const flagBtnY = win.y + WIN_TITLEBAR_H + 11;
      if (pointInRect(x, y, flagBtnX, flagBtnY, 48, 20)) {
        mineFlagMode = !mineFlagMode;
        api.sfx('playBlip');
        return;
      }

      const gridX = win.x + 19;
      const gridY = win.y + WIN_TITLEBAR_H + 40;
      const cellSize = 18;
      if (pointInRect(x, y, gridX, gridY, MINE_COLS * cellSize, MINE_ROWS * cellSize)) {
        const col = Math.floor((x - gridX) / cellSize);
        const row = Math.floor((y - gridY) / cellSize);
        if (button === 2 || mineFlagMode) {
          toggleMineFlag(row, col);
        } else {
          revealMineCell(row, col);
        }
      }
      return;
    }

    if (win.id === 'paint') {
      const swatchY = win.y + WIN_TITLEBAR_H + 10;
      for (let i = 0; i < PAINT_COLORS.length; i++) {
        const sx = win.x + 14 + i * 22;
        if (pointInRect(x, y, sx, swatchY, 18, 18)) {
          paintColorIdx = i;
          api.sfx('playBlip');
          return;
        }
      }

      const clearX = win.x + win.w - 62;
      if (pointInRect(x, y, clearX, swatchY, 48, 18)) {
        clearPaintCanvas();
        api.sfx('playStep');
        api.setStatus('Paint canvas cleared.');
        return;
      }

      const canvasRect = getPaintCanvasRect(win);
      if (pointInRect(x, y, canvasRect.x, canvasRect.y, canvasRect.w, canvasRect.h)) {
        const gx = Math.floor((x - canvasRect.x) / PAINT_CELL);
        const gy = Math.floor((y - canvasRect.y) / PAINT_CELL);
        paintDrawing = true;
        paintLastX = gx;
        paintLastY = gy;
        paintStrokeAwarded = false;
        paintAt(gx, gy);
        if (!paintStrokeAwarded && paintBonusEarned < 50) {
          paintStrokeAwarded = true;
          paintBonusEarned += 5;
          addScore(5);
          api.sfx('playPickup');
          api.setStatus(`Nice doodle! +5 pts (Paint bonus ${paintBonusEarned}/50)`);
        }
      }
      return;
    }

    if (win.id === 'computer') {
      const okX = win.x + Math.floor((win.w - 64) / 2);
      const okY = win.y + win.h - 32;
      if (pointInRect(x, y, okX, okY, 64, 20)) {
        closeWindow('computer');
      }
    }
  }

  function onPointerDown(x, y, button = 0) {
    if (bsodActive) {
      bsodActive = false;
      api.sfx('playBlip');
      api.setStatus('Rebooted back to Windows 95!');
      return;
    }

    // Start menu popup hit check
    if (startMenuOpen) {
      const menuW = 158;
      const itemH = 26;
      const menuH = START_ITEMS.length * itemH + 8;
      const menuX = 4;
      const menuY = WIN_TASKBAR_Y - menuH;

      if (pointInRect(x, y, menuX, menuY, menuW, menuH)) {
        const idx = Math.floor((y - (menuY + 4)) / itemH);
        const item = START_ITEMS[idx];
        startMenuOpen = false;
        if (item) {
          if (item.id === 'bsod') {
            bsodActive = true;
            api.sfx('playHit');
            api.setStatus('FATAL EXCEPTION 0E! Click or press any key to reboot.');
          } else if (item.id === 'reset') {
            resetDesktopOnly();
            api.sfx('playBlip');
          } else {
            openWindow(item.id);
          }
        }
        return;
      }
      startMenuOpen = false;
    }

    // Taskbar clicks
    if (y >= WIN_TASKBAR_Y) {
      if (pointInRect(x, y, 4, WIN_TASKBAR_Y + 4, 56, 20)) {
        startMenuOpen = !startMenuOpen;
        api.sfx('playBlip');
        return;
      }
      let tabX = 66;
      const maxTabW = 86;
      const tabW = windows.length > 0
        ? Math.min(maxTabW, Math.floor((418 - tabX) / windows.length) - 4)
        : maxTabW;
      for (const win of windows) {
        if (pointInRect(x, y, tabX, WIN_TASKBAR_Y + 4, tabW, 20)) {
          focusWindow(win.id);
          api.sfx('playBlip');
          return;
        }
        tabX += tabW + 4;
      }
      return;
    }

    // Windows top-to-bottom (z-order)
    for (let i = windows.length - 1; i >= 0; i--) {
      const win = windows[i];
      if (!pointInRect(x, y, win.x, win.y, win.w, win.h)) continue;

      focusWindow(win.id);
      selectedIcon = null;

      // Close [X] button
      const closeX = win.x + win.w - 20;
      const closeY = win.y + 5;
      if (pointInRect(x, y, closeX, closeY, 15, 13)) {
        closeWindow(win.id);
        return;
      }

      // Titlebar drag
      if (pointInRect(x, y, win.x + 2, win.y + 2, win.w - 24, WIN_TITLEBAR_H)) {
        dragState = {
          id: win.id,
          offsetX: x - win.x,
          offsetY: y - win.y,
        };
        return;
      }

      handleWindowClientClick(win, x, y, button);
      return;
    }

    // Desktop icons
    for (const icon of DESKTOP_ICONS) {
      if (pointInRect(x, y, icon.x, icon.y, 64, 58)) {
        selectedIcon = icon.id;
        openWindow(icon.id);
        return;
      }
    }

    selectedIcon = null;
  }

  function onPointerMove(x, y) {
    if (bsodActive) return;

    if (dragState) {
      const win = windows.find((w) => w.id === dragState.id);
      if (win) {
        win.x = Math.max(-win.w + 48, Math.min(CANVAS_W - 48, Math.round(x - dragState.offsetX)));
        win.y = Math.max(0, Math.min(WIN_TASKBAR_Y - WIN_TITLEBAR_H, Math.round(y - dragState.offsetY)));
      }
      return;
    }

    if (paintDrawing) {
      const top = getTopWindow();
      if (!top || top.id !== 'paint') return;
      const canvasRect = getPaintCanvasRect(top);
      const gx = Math.max(0, Math.min(PAINT_GRID_W - 1, Math.floor((x - canvasRect.x) / PAINT_CELL)));
      const gy = Math.max(0, Math.min(PAINT_GRID_H - 1, Math.floor((y - canvasRect.y) / PAINT_CELL)));
      paintLine(paintLastX, paintLastY, gx, gy);
      paintLastX = gx;
      paintLastY = gy;
    }
  }

  function onPointerUp() {
    dragState = null;
    paintDrawing = false;
  }

  function onRawKeyDown(e) {
    if (!e) return false;
    if (e.key === 'Escape' || e.code === 'Escape') {
      return false;
    }

    if (bsodActive) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      bsodActive = false;
      api.sfx('playBlip');
      api.setStatus('Rebooted back to Windows 95!');
      return true;
    }

    const top = getTopWindow();
    if (!top || top.id !== 'notepad') return false;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;

    if (e.key === 'Backspace') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (notepadText.length > 0) {
        notepadText = notepadText.slice(0, -1);
      }
      return true;
    }

    if (e.key === 'Enter') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      notepadText += '\n';
      return true;
    }

    if (e.key && e.key.length === 1) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (notepadText.length < 800) {
        notepadText += e.key;
      }
      return true;
    }

    return false;
  }

  function onAction(action) {
    if (bsodActive && action === 'action') {
      bsodActive = false;
      api.sfx('playBlip');
      api.setStatus('Rebooted back to Windows 95!');
    }
  }

  function update(dt) {
    cursorBlink = (cursorBlink + dt) % 1;
  }

  // -------------------------------------------------------------------------
  // Drawing Helpers
  // -------------------------------------------------------------------------

  function drawWindowsLogo(ctx, x, y, size = 12) {
    const half = Math.floor(size / 2);
    const colors = ['#ff0000', '#00aa00', '#0000ff', '#ffaa00'];
    ctx.fillStyle = colors[0];
    ctx.fillRect(x, y, half - 1, half - 1);
    ctx.fillStyle = colors[1];
    ctx.fillRect(x + half, y, half - 1, half - 1);
    ctx.fillStyle = colors[2];
    ctx.fillRect(x, y + half, half - 1, half - 1);
    ctx.fillStyle = colors[3];
    ctx.fillRect(x + half, y + half, half - 1, half - 1);
  }

  function drawDesktopIcon(ctx, icon) {
    const ix = icon.x + 16;
    const iy = icon.y + 4;
    const isSelected = selectedIcon === icon.id;

    if (isSelected) {
      ctx.fillStyle = 'rgba(0, 0, 128, 0.35)';
      ctx.fillRect(icon.x + 2, icon.y + 2, 60, 54);
    }

    if (icon.id === 'minesweeper') {
      drawBevelRect(ctx, ix, iy, 32, 32, { fill: '#c0c0c0' });
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(ix + 16, iy + 17, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(ix + 15, iy + 7, 2, 20);
      ctx.fillRect(ix + 6, iy + 16, 20, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix + 12, iy + 13, 3, 3);
    } else if (icon.id === 'paint') {
      ctx.fillStyle = '#f5f5dc';
      ctx.fillRect(ix + 3, iy + 6, 24, 20);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(ix + 3, iy + 6, 24, 20);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(ix + 7, iy + 10, 5, 5);
      ctx.fillStyle = '#0000ff';
      ctx.fillRect(ix + 15, iy + 10, 5, 5);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(ix + 10, iy + 18, 6, 5);
      // Brush handle
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(ix + 21, iy + 2, 4, 14);
    } else if (icon.id === 'notepad') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix + 5, iy + 3, 22, 26);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(ix + 5, iy + 3, 22, 26);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(ix + 5, iy + 3, 22, 5);
      ctx.fillStyle = '#64748b';
      for (let l = 0; l < 4; l++) {
        ctx.fillRect(ix + 9, iy + 12 + l * 4, 14, 1);
      }
    } else if (icon.id === 'computer') {
      drawBevelRect(ctx, ix + 3, iy + 2, 26, 20, { fill: '#d4d4d8' });
      ctx.fillStyle = '#008080';
      ctx.fillRect(ix + 6, iy + 5, 20, 14);
      drawBevelRect(ctx, ix + 1, iy + 23, 30, 7, { fill: '#c0c0c0', thin: true });
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(ix + 24, iy + 25, 4, 2);
    }

    if (isSelected) {
      ctx.fillStyle = '#000080';
      ctx.fillRect(icon.x + 2, icon.y + 40, 60, 14);
    }
    drawText(ctx, icon.label, icon.x + 32, icon.y + 42, {
      size: 10,
      align: 'center',
      color: '#ffffff',
      shadow: '#000000',
      bold: false,
      font: 'Tahoma, "Courier New", sans-serif',
    });
  }

  function drawMinesweeperWindow(ctx, win) {
    const cx = win.x + 8;
    const cy = win.y + WIN_TITLEBAR_H + 6;
    const cw = win.w - 16;

    // Header bar
    drawBevelRect(ctx, cx, cy, cw, 30, { fill: '#c0c0c0', pressed: true, thin: true });

    // Mine counter LED
    const rem = Math.max(-99, MINE_TOTAL - mineFlags);
    const remStr = rem < 0
      ? '-' + String(Math.abs(rem)).padStart(2, '0')
      : String(rem).padStart(3, '0');
    ctx.fillStyle = '#000000';
    ctx.fillRect(cx + 6, cy + 5, 38, 20);
    drawText(ctx, remStr, cx + 25, cy + 9, {
      size: 13,
      align: 'center',
      color: '#ef4444',
      shadow: null,
    });

    // Smiley reset button
    const sx = win.x + Math.floor(win.w / 2) - 11;
    const sy = cy + 4;
    drawBevelRect(ctx, sx, sy, 22, 22, { fill: '#c0c0c0' });
    const face = mineStatus === 'won' ? 'B)' : mineStatus === 'lost' ? 'X(' : ':)';
    drawText(ctx, face, sx + 11, sy + 6, {
      size: 10,
      align: 'center',
      color: '#000000',
      shadow: null,
    });

    // Flag Mode toggle
    const fx = win.x + win.w - 60;
    const fy = cy + 5;
    drawBevelRect(ctx, fx, fy, 48, 20, {
      fill: mineFlagMode ? '#fde047' : '#c0c0c0',
      pressed: mineFlagMode,
      thin: true,
    });
    drawText(ctx, mineFlagMode ? 'FLAG!' : 'Flag', fx + 24, fy + 5, {
      size: 10,
      align: 'center',
      color: mineFlagMode ? '#b91c1c' : '#000000',
      shadow: null,
    });

    // 9x9 Grid
    const gridX = win.x + 19;
    const gridY = win.y + WIN_TITLEBAR_H + 40;
    const cellSize = 18;
    const numColors = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000000', '#808080'];

    for (let r = 0; r < MINE_ROWS; r++) {
      for (let c = 0; c < MINE_COLS; c++) {
        const cell = mines[r][c];
        const px = gridX + c * cellSize;
        const py = gridY + r * cellSize;

        if (!cell.revealed) {
          drawBevelRect(ctx, px, py, cellSize, cellSize, { fill: '#c0c0c0', thin: true });
          if (cell.flagged) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(px + 8, py + 4, 2, 10);
            ctx.fillRect(px + 5, py + 13, 8, 2);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(px + 4, py + 4, 5, 5);
          }
        } else {
          ctx.fillStyle = cell.hit ? '#ef4444' : '#bdbdbd';
          ctx.fillRect(px, py, cellSize, cellSize);
          ctx.strokeStyle = '#808080';
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, cellSize - 1, cellSize - 1);

          if (cell.mine) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(px + 5, py + 5, 8, 8);
            ctx.fillRect(px + 8, py + 3, 2, 12);
            ctx.fillRect(px + 3, py + 8, 12, 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px + 6, py + 6, 2, 2);
          } else if (cell.adj > 0) {
            drawText(ctx, String(cell.adj), px + 9, py + 3, {
              size: 12,
              align: 'center',
              color: numColors[cell.adj] || '#000000',
              shadow: null,
            });
          }
        }
      }
    }

    drawText(ctx, 'Right-click or Flag button to mark', win.x + win.w / 2, win.y + win.h - 19, {
      size: 9,
      align: 'center',
      color: '#334155',
      shadow: null,
      bold: false,
      font: 'Tahoma, sans-serif',
    });
  }

  function drawPaintWindow(ctx, win) {
    const swatchY = win.y + WIN_TITLEBAR_H + 10;
    for (let i = 0; i < PAINT_COLORS.length; i++) {
      const sx = win.x + 14 + i * 22;
      drawBevelRect(ctx, sx, swatchY, 18, 18, {
        fill: PAINT_COLORS[i],
        pressed: i === paintColorIdx,
        thin: true,
      });
      if (i === paintColorIdx) {
        ctx.strokeStyle = i === 0 ? '#facc15' : '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 1, swatchY - 1, 20, 20);
      }
    }

    const clearX = win.x + win.w - 62;
    drawBevelRect(ctx, clearX, swatchY, 48, 18, { fill: '#c0c0c0', thin: true });
    drawText(ctx, 'Clear', clearX + 24, swatchY + 4, {
      size: 10,
      align: 'center',
      color: '#000000',
      shadow: null,
    });

    const rect = getPaintCanvasRect(win);
    drawBevelRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, {
      fill: '#ffffff',
      pressed: true,
      thin: true,
    });

    for (let gy = 0; gy < PAINT_GRID_H; gy++) {
      for (let gx = 0; gx < PAINT_GRID_W; gx++) {
        const colorIdx = paintGrid[gy * PAINT_GRID_W + gx];
        if (colorIdx === 1) continue; // skip white background cells
        ctx.fillStyle = PAINT_COLORS[colorIdx];
        ctx.fillRect(rect.x + gx * PAINT_CELL, rect.y + gy * PAINT_CELL, PAINT_CELL, PAINT_CELL);
      }
    }
  }

  function wrapNotepadLines(text, maxChars) {
    const rawLines = text.split('\n');
    const out = [];
    for (const raw of rawLines) {
      if (raw.length === 0) {
        out.push('');
        continue;
      }
      for (let i = 0; i < raw.length; i += maxChars) {
        out.push(raw.slice(i, i + maxChars));
      }
    }
    return out;
  }

  function drawNotepadWindow(ctx, win, isFocused) {
    const bx = win.x + 6;
    const by = win.y + WIN_TITLEBAR_H + 6;
    const bw = win.w - 12;
    const bh = win.h - WIN_TITLEBAR_H - 14;

    drawBevelRect(ctx, bx, by, bw, bh, { fill: '#ffffff', pressed: true, thin: true });

    const maxChars = 34;
    const wrapped = wrapNotepadLines(notepadText, maxChars);
    const maxVisible = Math.floor((bh - 12) / 14);
    const startIdx = Math.max(0, wrapped.length - maxVisible);
    const visible = wrapped.slice(startIdx);

    for (let i = 0; i < visible.length; i++) {
      const lineY = by + 6 + i * 14;
      const lineStr = visible[i];
      drawText(ctx, lineStr, bx + 6, lineY, {
        size: 11,
        color: '#111827',
        shadow: null,
        bold: false,
      });
      if (isFocused && i === visible.length - 1 && cursorBlink < 0.55) {
        const cursorX = bx + 6 + lineStr.length * 6.6;
        ctx.fillStyle = '#000000';
        ctx.fillRect(cursorX, lineY, 2, 12);
      }
    }
  }

  function drawComputerWindow(ctx, win) {
    const bx = win.x + 10;
    const by = win.y + WIN_TITLEBAR_H + 10;
    const bw = win.w - 20;
    const bh = win.h - WIN_TITLEBAR_H - 48;
    drawBevelRect(ctx, bx, by, bw, bh, { fill: '#ffffff', pressed: true, thin: true });

    drawText(ctx, 'SYSTEM PROPERTIES', bx + 12, by + 10, {
      size: 11,
      color: '#000080',
      shadow: null,
    });
    const specs = [
      'CPU:  PalletWeb 486DX2',
      'RAM:  16MB RAM',
      'DISK: C:\\POKE-WEB',
      'ROM:  8 Arcade ROMs',
    ];
    for (let i = 0; i < specs.length; i++) {
      drawText(ctx, specs[i], bx + 12, by + 32 + i * 18, {
        size: 11,
        color: '#1f2937',
        shadow: null,
        bold: false,
      });
    }

    const okX = win.x + Math.floor((win.w - 64) / 2);
    const okY = win.y + win.h - 32;
    drawBevelRect(ctx, okX, okY, 64, 20, { fill: '#c0c0c0' });
    drawText(ctx, 'OK', okX + 32, okY + 5, {
      size: 11,
      align: 'center',
      color: '#000000',
      shadow: null,
    });
  }

  function drawWindow(ctx, win, isFocused) {
    drawBevelRect(ctx, win.x, win.y, win.w, win.h, { fill: '#c0c0c0' });

    // Titlebar
    ctx.fillStyle = isFocused ? '#000080' : '#808080';
    ctx.fillRect(win.x + 3, win.y + 3, win.w - 6, WIN_TITLEBAR_H - 2);
    drawText(ctx, win.title, win.x + 8, win.y + 6, {
      size: 11,
      color: '#ffffff',
      shadow: null,
      font: 'Tahoma, "Courier New", sans-serif',
    });

    // Close [X] button
    const closeX = win.x + win.w - 20;
    const closeY = win.y + 5;
    drawBevelRect(ctx, closeX, closeY, 15, 13, { fill: '#c0c0c0', thin: true });
    drawText(ctx, 'X', closeX + 7, closeY + 2, {
      size: 10,
      align: 'center',
      color: '#000000',
      shadow: null,
    });

    if (win.id === 'minesweeper') {
      drawMinesweeperWindow(ctx, win);
    } else if (win.id === 'paint') {
      drawPaintWindow(ctx, win);
    } else if (win.id === 'notepad') {
      drawNotepadWindow(ctx, win, isFocused);
    } else if (win.id === 'computer') {
      drawComputerWindow(ctx, win);
    }
  }

  function drawTaskbar(ctx) {
    drawBevelRect(ctx, 0, WIN_TASKBAR_Y, CANVAS_W, WIN_TASKBAR_H, { fill: '#c0c0c0', thin: true });

    // Start button
    drawBevelRect(ctx, 4, WIN_TASKBAR_Y + 4, 56, 20, {
      fill: '#c0c0c0',
      pressed: startMenuOpen,
    });
    drawWindowsLogo(ctx, 9, WIN_TASKBAR_Y + 8, 12);
    drawText(ctx, 'Start', 24, WIN_TASKBAR_Y + 8, {
      size: 11,
      color: '#000000',
      shadow: null,
      font: 'Tahoma, "Courier New", sans-serif',
    });

    // Open window tabs
    const topWin = getTopWindow();
    let tabX = 66;
    const maxTabW = 86;
    const tabW = windows.length > 0
      ? Math.min(maxTabW, Math.floor((418 - tabX) / windows.length) - 4)
      : maxTabW;

    for (const win of windows) {
      const active = topWin && topWin.id === win.id;
      drawBevelRect(ctx, tabX, WIN_TASKBAR_Y + 4, tabW, 20, {
        fill: active ? '#dfdfdf' : '#c0c0c0',
        pressed: active,
      });
      const shortTitle = win.title.length > 10 ? win.title.slice(0, 9) + '..' : win.title;
      drawText(ctx, shortTitle, tabX + 6, WIN_TASKBAR_Y + 9, {
        size: 10,
        color: '#000000',
        shadow: null,
        bold: active,
        font: 'Tahoma, sans-serif',
      });
      tabX += tabW + 4;
    }

    // Clock tray
    drawBevelRect(ctx, 424, WIN_TASKBAR_Y + 4, 52, 20, {
      fill: '#c0c0c0',
      pressed: true,
      thin: true,
    });
    drawText(ctx, '15:37', 450, WIN_TASKBAR_Y + 8, {
      size: 11,
      align: 'center',
      color: '#000000',
      shadow: null,
      bold: false,
      font: 'Tahoma, "Courier New", sans-serif',
    });
  }

  function drawStartMenu(ctx) {
    if (!startMenuOpen) return;
    const menuW = 158;
    const itemH = 26;
    const menuH = START_ITEMS.length * itemH + 8;
    const menuX = 4;
    const menuY = WIN_TASKBAR_Y - menuH;

    drawBevelRect(ctx, menuX, menuY, menuW, menuH, { fill: '#c0c0c0' });

    // Side banner
    ctx.fillStyle = '#000080';
    ctx.fillRect(menuX + 3, menuY + 3, 20, menuH - 6);
    drawText(ctx, '95', menuX + 13, menuY + menuH - 22, {
      size: 11,
      align: 'center',
      color: '#cbd5e1',
      shadow: null,
    });

    for (let i = 0; i < START_ITEMS.length; i++) {
      const item = START_ITEMS[i];
      const iy = menuY + 4 + i * itemH;
      if (item.id === 'bsod') {
        ctx.fillStyle = '#808080';
        ctx.fillRect(menuX + 26, iy, menuW - 32, 1);
      }
      drawText(ctx, item.label, menuX + 30, iy + 7, {
        size: 11,
        color: item.id === 'bsod' ? '#991b1b' : '#000000',
        shadow: null,
        bold: item.id === 'bsod',
        font: 'Tahoma, "Courier New", sans-serif',
      });
    }
  }

  function drawBsod(ctx) {
    ctx.fillStyle = '#0000aa';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#aaaaaa';
    ctx.fillRect(190, 56, 100, 20);
    drawText(ctx, 'Windows', 240, 60, {
      size: 13,
      align: 'center',
      color: '#0000aa',
      shadow: null,
    });

    const lines = [
      'A fatal exception 0E has occurred at 0028:C0011E36',
      'in VXD VMM(01) + 00010E36. The current',
      'application will be terminated.',
      '',
      '*  Press any key to terminate the current',
      '   application.',
      '*  Press CTRL+ALT+DEL again to restart your',
      '   computer. You will lose any unsaved',
      '   information in all applications.',
      '',
      '       Press any key or click to reboot_',
    ];
    for (let i = 0; i < lines.length; i++) {
      drawText(ctx, lines[i], 38, 102 + i * 18, {
        size: 12,
        color: '#ffffff',
        shadow: null,
        bold: false,
      });
    }
  }

  function draw(ctx) {
    if (bsodActive) {
      drawBsod(ctx);
      return;
    }

    // Classic Win95 Teal Desktop
    ctx.fillStyle = '#008080';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Desktop icons
    for (const icon of DESKTOP_ICONS) {
      drawDesktopIcon(ctx, icon);
    }

    // Windows in z-order
    const topWin = getTopWindow();
    for (const win of windows) {
      drawWindow(ctx, win, topWin && topWin.id === win.id);
    }

    drawTaskbar(ctx);
    drawStartMenu(ctx);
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
    onRawKeyDown,
    wantsContextMenu: true,
    handleOwnRestart: true,
  };
}
