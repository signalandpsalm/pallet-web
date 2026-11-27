// Town Square Minigames for PalletWeb (480x360 Canvas)
// 3 Games: Qwen's Tea Barista (teaBarista), Post Office Dash (mailDash), Bridge Pond Hopper (pondHop)

const CANVAS_W = 480;
const CANVAS_H = 360;

export const TOWN_GAMES_META = {
  teaBarista: {
    id: 'teaBarista',
    title: "QWEN'S TEA BARISTA",
    subtitle: 'Town Square Cafe',
    accentColor: '#a855f7',
    controlsHint: '1/2/3 or A/S/D: Build Cup  |  SPACE: Serve  |  BACKSPACE: Clear  |  Click Buttons',
    description: 'Brew 3-part tea orders (Base + Topping + Syrup) before customer patience drains to chain combos!',
  },
  mailDash: {
    id: 'mailDash',
    title: 'POST OFFICE DASH',
    subtitle: 'Town Square Courier',
    accentColor: '#22c55e',
    controlsHint: 'WASD / ARROWS or Click Map: Move  |  R: Restart',
    description: 'Grab colored priority letters and dash to matching Town Square cottages while dodging crabs & puddles!',
  },
  pondHop: {
    id: 'pondHop',
    title: 'BRIDGE POND HOPPER',
    subtitle: 'Bridge Pond Crossing',
    accentColor: '#38bdf8',
    controlsHint: 'WASD / ARROWS or Click Lanes: Hop  |  R: Restart',
    description: 'Hop across drifting lily pads, koi logs, and planks to deliver Token Rice bowls to DeepSeek!',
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

function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function createSafeApi(api) {
  const raw = api || {};
  return {
    audio: raw.audio || null,
    setScore(n) {
      if (typeof raw.setScore === 'function') raw.setScore(n);
    },
    getBest() {
      return typeof raw.getBest === 'function' ? raw.getBest() : 0;
    },
    setStatus(text) {
      if (typeof raw.setStatus === 'function') raw.setStatus(text);
    },
    sfx(method) {
      if (typeof raw.sfx === 'function') raw.sfx(method);
    },
  };
}

function traceRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill) {
  traceRoundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, stroke, lineWidth = 2) {
  traceRoundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawText(ctx, text, x, y, {
  color = '#f8fafc',
  shadow = '#090d16',
  size = 13,
  align = 'left',
  baseline = 'top',
  bold = true,
  font = 'monospace',
} = {}) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, Math.round(x), Math.round(y));
  ctx.restore();
}

function drawScanlines(ctx, alpha = 0.05) {
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
  for (let y = 0; y < CANVAS_H; y += 3) {
    ctx.fillRect(0, y, CANVAS_W, 1);
  }
  ctx.restore();
}

function spawnParticles(list, x, y, color, count = 8, speed = 75) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + randRange(-0.25, 0.25);
    const mag = randRange(speed * 0.45, speed);
    list.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag,
      life: randRange(0.28, 0.55),
      maxLife: 0.55,
      size: randInt(2, 4),
      color,
    });
  }
}

function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
    }
  }
}

function drawParticles(ctx, list) {
  for (const p of list) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    ctx.restore();
  }
}

function spawnPopup(list, x, y, text, color = '#facc15') {
  list.push({
    x,
    y,
    text,
    color,
    life: 0.9,
    maxLife: 0.9,
  });
}

function updatePopups(list, dt) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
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
    drawText(ctx, p.text, p.x, p.y, {
      color: p.color,
      size: 12,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }
}

function drawHearts(ctx, x, y, lives, maxLives = 3) {
  for (let i = 0; i < maxLives; i += 1) {
    const hx = x + i * 16;
    const filled = i < lives;
    ctx.fillStyle = filled ? '#ef4444' : '#334155';
    ctx.fillRect(hx + 2, y + 2, 4, 4);
    ctx.fillRect(hx + 8, y + 2, 4, 4);
    ctx.fillRect(hx + 1, y + 4, 12, 4);
    ctx.fillRect(hx + 3, y + 8, 8, 3);
    ctx.fillRect(hx + 5, y + 11, 4, 2);
    if (filled) {
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(hx + 3, y + 3, 2, 2);
    }
  }
}

const GAMEOVER_BTN = { x: 165, y: 242, w: 150, h: 32 };

function drawGameOverOverlay(ctx, { title = 'GAME OVER', subtitle, score, best, accent }) {
  ctx.save();
  ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  fillRoundRect(ctx, 84, 72, 312, 220, 10, '#111827');
  strokeRoundRect(ctx, 84, 72, 312, 220, 10, accent, 2);

  drawText(ctx, title, 240, 92, { color: accent, size: 22, align: 'center' });
  if (subtitle) {
    drawText(ctx, subtitle, 240, 124, { color: '#cbd5e1', size: 12, align: 'center' });
  }

  fillRoundRect(ctx, 114, 150, 252, 74, 6, '#1e293b');
  drawText(ctx, `FINAL SCORE: ${score}`, 240, 166, { color: '#f8fafc', size: 15, align: 'center' });
  drawText(ctx, `BEST SCORE:  ${best}`, 240, 192, { color: '#facc15', size: 14, align: 'center' });

  fillRoundRect(ctx, GAMEOVER_BTN.x, GAMEOVER_BTN.y, GAMEOVER_BTN.w, GAMEOVER_BTN.h, 6, accent);
  drawText(ctx, 'PLAY AGAIN', 240, 252, {
    color: '#090d16',
    shadow: null,
    size: 13,
    align: 'center',
  });
  drawText(ctx, 'SPACE / R / CLICK', 240, 281, { color: '#94a3b8', size: 10, align: 'center' });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1. QWEN'S TEA BARISTA (teaBarista)
// ---------------------------------------------------------------------------

const TEA_LAYERS = [
  {
    stepName: '1. TEA BASE',
    options: [
      { id: 'matcha', label: 'MATCHA', short: 'MAT', color: '#22c55e', dark: '#15803d', key: '1/A' },
      { id: 'oolong', label: 'OOLONG', short: 'OOL', color: '#f59e0b', dark: '#b45309', key: '2/S' },
      { id: 'taro', label: 'TARO', short: 'TAR', color: '#a855f7', dark: '#7e22ce', key: '3/D' },
    ],
  },
  {
    stepName: '2. TOPPING',
    options: [
      { id: 'boba', label: 'BOBA', short: 'BOB', color: '#334155', dark: '#0f172a', key: '1/A' },
      { id: 'pudding', label: 'PUDDING', short: 'PUD', color: '#facc15', dark: '#ca8a04', key: '2/S' },
      { id: 'jelly', label: 'JELLY', short: 'JEL', color: '#fb7185', dark: '#be123c', key: '3/D' },
    ],
  },
  {
    stepName: '3. SYRUP',
    options: [
      { id: 'honey', label: 'HONEY', short: 'HON', color: '#fbbf24', dark: '#d97706', key: '1/A' },
      { id: 'mint', label: 'MINT', short: 'MNT', color: '#38bdf8', dark: '#0284c7', key: '2/S' },
      { id: 'berry', label: 'BERRY', short: 'BRY', color: '#ec4899', dark: '#9d174d', key: '3/D' },
    ],
  },
];

const TEA_PATRONS = [
  { name: 'GEMINI', coat: '#38bdf8', hair: '#1d4ed8', ear: 'star' },
  { name: 'CLAUDE', coat: '#f97316', hair: '#9a3412', ear: 'round' },
  { name: 'CODEX', coat: '#22c55e', hair: '#166534', ear: 'visor' },
  { name: 'DEEPSEEK', coat: '#6366f1', hair: '#312e81', ear: 'fin' },
  { name: 'MAYOR', coat: '#eab308', hair: '#78350f', ear: 'hat' },
  { name: 'MOCHI', coat: '#f472b6', hair: '#be185d', ear: 'cat' },
];

const TEA_SLOT_X = [26, 174, 322];
const TEA_SLOT_W = 132;

const TEA_BTN_OPT = [
  { x: 18, y: 298, w: 94, h: 46 },
  { x: 120, y: 298, w: 94, h: 46 },
  { x: 222, y: 298, w: 94, h: 46 },
];
const TEA_BTN_CLEAR = { x: 326, y: 298, w: 62, h: 46 };
const TEA_BTN_SERVE = { x: 394, y: 298, w: 72, h: 46 };

function createTeaBaristaGame(api) {
  const safeApi = createSafeApi(api);
  const state = {
    destroyed: false,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: 3,
    wave: 1,
    served: 0,
    gameOver: false,
    slots: [null, null, null],
    selectedSlot: 0,
    cup: [null, null, null],
    spawnTimer: 0.4,
    hoverBtn: -1,
    flashMsg: '',
    flashColor: '#f8fafc',
    flashTimer: 0,
    clock: 0,
    particles: [],
    popups: [],
  };

  function getCurrentStep() {
    if (state.cup[0] === null) return 0;
    if (state.cup[1] === null) return 1;
    if (state.cup[2] === null) return 2;
    return 3;
  }

  function makeCustomer(wave) {
    const maxPatience = Math.max(8.5, 16.5 - (wave - 1) * 1.15);
    return {
      patron: pick(TEA_PATRONS),
      recipe: [randInt(0, 2), randInt(0, 2), randInt(0, 2)],
      patience: maxPatience,
      maxPatience,
      bobPhase: randRange(0, Math.PI * 2),
      enterT: 0,
    };
  }

  function selectFirstOccupiedSlot() {
    if (state.slots[state.selectedSlot]) return;
    for (let i = 0; i < 3; i += 1) {
      if (state.slots[i]) {
        state.selectedSlot = i;
        return;
      }
    }
  }

  function updateHudStatus() {
    if (state.gameOver) {
      safeApi.setStatus(`GAME OVER | WAVE ${state.wave} | SERVED ${state.served}`);
    } else {
      safeApi.setStatus(`WAVE ${state.wave} | COMBO x${Math.max(1, state.combo)} | SERVED ${state.served}`);
    }
  }

  function reset() {
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.lives = 3;
    state.wave = 1;
    state.served = 0;
    state.gameOver = false;
    state.slots = [makeCustomer(1), null, null];
    state.selectedSlot = 0;
    state.cup = [null, null, null];
    state.spawnTimer = 1.6;
    state.flashMsg = 'BREWING OPEN!';
    state.flashColor = '#e9d5ff';
    state.flashTimer = 1.2;
    state.particles = [];
    state.popups = [];
    safeApi.setScore(0);
    updateHudStatus();
  }

  function pickIngredient(optIdx) {
    if (state.gameOver || state.destroyed) return;
    const step = getCurrentStep();
    if (step >= 3) {
      // Auto-replace syrup if full or nudge serve
      state.cup[2] = optIdx;
      safeApi.sfx('playBlip');
      return;
    }
    state.cup[step] = optIdx;
    safeApi.sfx('playBlip');
  }

  function clearCup() {
    if (state.gameOver || state.destroyed) return;
    if (state.cup[0] === null && state.cup[1] === null && state.cup[2] === null) return;
    state.cup = [null, null, null];
    safeApi.sfx('playStep');
    state.flashMsg = 'CUP CLEARED';
    state.flashColor = '#cbd5e1';
    state.flashTimer = 0.7;
  }

  function matchesRecipe(cup, recipe) {
    return cup[0] === recipe[0] && cup[1] === recipe[1] && cup[2] === recipe[2];
  }

  function serveCup() {
    if (state.gameOver || state.destroyed) return;
    if (getCurrentStep() < 3) {
      state.flashMsg = 'FINISH ALL 3 LAYERS!';
      state.flashColor = '#facc15';
      state.flashTimer = 0.9;
      safeApi.sfx('playBlip');
      return;
    }

    let matchSlot = -1;
    const targeted = state.slots[state.selectedSlot];
    if (targeted && matchesRecipe(state.cup, targeted.recipe)) {
      matchSlot = state.selectedSlot;
    } else {
      for (let i = 0; i < 3; i += 1) {
        if (state.slots[i] && matchesRecipe(state.cup, state.slots[i].recipe)) {
          matchSlot = i;
          break;
        }
      }
    }

    if (matchSlot === -1) {
      state.combo = 0;
      state.cup = [null, null, null];
      state.flashMsg = 'WRONG RECIPE! COMBO RESET';
      state.flashColor = '#f87171';
      state.flashTimer = 1.1;
      spawnParticles(state.particles, 236, 238, '#f87171', 10, 80);
      safeApi.sfx('playHit');
      updateHudStatus();
      return;
    }

    const cust = state.slots[matchSlot];
    const patienceRatio = clamp(cust.patience / cust.maxPatience, 0, 1);
    state.combo += 1;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    state.served += 1;

    const mult = Math.min(5, 1 + Math.floor((state.combo - 1) / 2));
    const speedBonus = Math.round(patienceRatio * 40);
    const points = (60 + speedBonus) * mult;
    state.score += points;
    safeApi.setScore(state.score);

    const sx = TEA_SLOT_X[matchSlot] + TEA_SLOT_W * 0.5;
    spawnParticles(state.particles, sx, 130, '#facc15', 12, 90);
    spawnPopup(state.popups, sx, 108, `+${points} x${mult}`, '#4ade80');

    state.slots[matchSlot] = null;
    state.cup = [null, null, null];
    selectFirstOccupiedSlot();

    if (state.served % 5 === 0) {
      state.wave += 1;
      const waveBonus = state.wave * 50;
      state.score += waveBonus;
      safeApi.setScore(state.score);
      state.flashMsg = `WAVE ${state.wave}! +${waveBonus}`;
      state.flashColor = '#c084fc';
      state.flashTimer = 1.5;
      safeApi.sfx('playWin');
    } else {
      state.flashMsg = state.combo >= 3 ? `SWEET! ${state.combo} COMBO!` : 'ORDER SERVED!';
      state.flashColor = '#4ade80';
      state.flashTimer = 0.9;
      safeApi.sfx('playPickup');
    }
    updateHudStatus();
  }

  function update(dt) {
    if (state.destroyed) return;
    const stepDt = Math.min(Math.max(dt || 0, 0), 0.1);
    state.clock += stepDt;
    updateParticles(state.particles, stepDt);
    updatePopups(state.popups, stepDt);
    if (state.flashTimer > 0) state.flashTimer = Math.max(0, state.flashTimer - stepDt);
    if (state.gameOver) return;

    // Spawn customers
    const activeCount = state.slots.filter(Boolean).length;
    state.spawnTimer -= stepDt;
    const targetMin = Math.min(3, 1 + Math.floor(state.wave / 2));
    if (activeCount === 0 || (state.spawnTimer <= 0 && activeCount < 3)) {
      const openSlots = [];
      for (let i = 0; i < 3; i += 1) {
        if (!state.slots[i]) openSlots.push(i);
      }
      if (openSlots.length > 0) {
        const chosen = activeCount === 0 ? 0 : pick(openSlots);
        state.slots[chosen] = makeCustomer(state.wave);
        selectFirstOccupiedSlot();
      }
      const baseInterval = Math.max(1.8, 4.4 - (state.wave - 1) * 0.35);
      state.spawnTimer = activeCount < targetMin ? 1.1 : baseInterval;
    }

    // Drain customer patience
    for (let i = 0; i < 3; i += 1) {
      const c = state.slots[i];
      if (!c) continue;
      c.enterT = Math.min(1, c.enterT + stepDt * 4);
      c.bobPhase += stepDt * 3.5;
      c.patience -= stepDt;
      if (c.patience <= 0) {
        state.slots[i] = null;
        state.combo = 0;
        state.lives -= 1;
        const sx = TEA_SLOT_X[i] + TEA_SLOT_W * 0.5;
        spawnParticles(state.particles, sx, 128, '#ef4444', 10, 70);
        spawnPopup(state.popups, sx, 108, 'WALKOUT!', '#ef4444');
        selectFirstOccupiedSlot();

        if (state.lives <= 0) {
          state.lives = 0;
          state.gameOver = true;
          safeApi.sfx('playGameOver');
          updateHudStatus();
          return;
        }
        state.flashMsg = `${c.patron.name} LEFT ANGRY!`;
        state.flashColor = '#f87171';
        state.flashTimer = 1.2;
        safeApi.sfx('playHit');
        updateHudStatus();
      }
    }
  }

  function drawCustomer(ctx, slotIdx, cust) {
    const x = TEA_SLOT_X[slotIdx];
    const w = TEA_SLOT_W;
    const cx = x + w * 0.5;
    const bob = Math.sin(cust.bobPhase) * 2;
    const isTarget = slotIdx === state.selectedSlot;

    // Order Card
    fillRoundRect(ctx, x, 40, w, 66, 7, isTarget ? '#2e1065' : '#1e1b2e');
    strokeRoundRect(ctx, x, 40, w, 66, 7, isTarget ? '#c084fc' : '#475569', isTarget ? 2 : 1);

    drawText(ctx, cust.patron.name, cx, 45, {
      color: isTarget ? '#f5d0fe' : '#cbd5e1',
      size: 10,
      align: 'center',
    });

    // 3 Recipe Badges
    for (let s = 0; s < 3; s += 1) {
      const opt = TEA_LAYERS[s].options[cust.recipe[s]];
      const bx = x + 7 + s * 40;
      const by = 59;
      fillRoundRect(ctx, bx, by, 38, 28, 4, opt.dark);
      strokeRoundRect(ctx, bx, by, 38, 28, 4, opt.color, 1);
      drawText(ctx, opt.short, bx + 19, by + 9, {
        color: '#ffffff',
        size: 10,
        align: 'center',
      });
    }

    // Patience bar
    const ratio = clamp(cust.patience / cust.maxPatience, 0, 1);
    const barCol = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x + 8, 93, w - 16, 7);
    ctx.fillStyle = barCol;
    ctx.fillRect(x + 9, 94, Math.round((w - 18) * ratio), 5);

    // Pixel Patron standing behind counter
    const py = 128 + bob + (1 - cust.enterT) * 26;
    ctx.save();
    // Shoulders / Coat
    fillRoundRect(ctx, cx - 22, py + 24, 44, 34, 6, cust.patron.coat);
    // Head
    fillRoundRect(ctx, cx - 15, py, 30, 26, 5, '#fde68a');
    // Hair / Hat
    ctx.fillStyle = cust.patron.hair;
    ctx.fillRect(cx - 16, py - 3, 32, 8);
    if (cust.patron.ear === 'cat') {
      ctx.fillRect(cx - 14, py - 8, 6, 6);
      ctx.fillRect(cx + 8, py - 8, 6, 6);
    } else if (cust.patron.ear === 'hat') {
      ctx.fillRect(cx - 19, py - 2, 38, 4);
      ctx.fillRect(cx - 11, py - 10, 22, 8);
    }
    // Eyes & expression
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 8, py + 11, 4, 4);
    ctx.fillRect(cx + 4, py + 11, 4, 4);
    if (ratio < 0.3) {
      // Impatient brow + frown
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - 9, py + 8, 5, 2);
      ctx.fillRect(cx + 4, py + 8, 5, 2);
      ctx.fillRect(cx - 4, py + 20, 8, 2);
    } else {
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(cx - 4, py + 19, 8, 2);
    }
    ctx.restore();

    if (isTarget) {
      drawText(ctx, '▼', cx, 108, { color: '#e879f9', size: 11, align: 'center' });
    }
  }

  function drawCupPreview(ctx) {
    const cx = 240;
    const topY = 204;
    // Tray
    fillRoundRect(ctx, 186, 266, 108, 12, 4, '#57321d');
    strokeRoundRect(ctx, 186, 266, 108, 12, 4, '#92400e', 1);

    // Cup silhouette
    ctx.save();
    ctx.fillStyle = 'rgba(248, 250, 252, 0.16)';
    ctx.beginPath();
    ctx.moveTo(cx - 22, topY + 6);
    ctx.lineTo(cx + 22, topY + 6);
    ctx.lineTo(cx + 16, topY + 60);
    ctx.lineTo(cx - 16, topY + 60);
    ctx.closePath();
    ctx.fill();

    // Base fill
    if (state.cup[0] !== null) {
      const baseOpt = TEA_LAYERS[0].options[state.cup[0]];
      ctx.fillStyle = baseOpt.color;
      ctx.beginPath();
      ctx.moveTo(cx - 20, topY + 18);
      ctx.lineTo(cx + 20, topY + 18);
      ctx.lineTo(cx + 15, topY + 58);
      ctx.lineTo(cx - 15, topY + 58);
      ctx.closePath();
      ctx.fill();
    }

    // Topping pearls/cubes
    if (state.cup[1] !== null) {
      const topOpt = TEA_LAYERS[1].options[state.cup[1]];
      ctx.fillStyle = topOpt.color;
      for (let i = 0; i < 5; i += 1) {
        const px = cx - 11 + i * 5.5;
        const py = topY + 49 + (i % 2) * 3;
        ctx.fillRect(px, py, 4, 4);
      }
    }

    // Syrup cap + straw
    if (state.cup[2] !== null) {
      const syrOpt = TEA_LAYERS[2].options[state.cup[2]];
      ctx.fillStyle = syrOpt.color;
      ctx.fillRect(cx - 19, topY + 13, 38, 6);
    }

    // Straw
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(cx + 4, topY - 8, 5, 22);

    // Rim & outline
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, topY + 6);
    ctx.lineTo(cx + 22, topY + 6);
    ctx.lineTo(cx + 16, topY + 60);
    ctx.lineTo(cx - 16, topY + 60);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Step labels around cup
    const step = getCurrentStep();
    const stepText = step < 3 ? `PICK ${TEA_LAYERS[step].stepName}` : 'READY! PRESS SERVE';
    drawText(ctx, stepText, 240, 281, {
      color: step < 3 ? '#fde68a' : '#4ade80',
      size: 11,
      align: 'center',
    });

    // Current cup ingredient summary pills on left of cup
    for (let s = 0; s < 3; s += 1) {
      const val = state.cup[s];
      const py = 205 + s * 20;
      const boxColor = val !== null ? TEA_LAYERS[s].options[val].dark : '#1e293b';
      const borderColor = val !== null ? TEA_LAYERS[s].options[val].color : (s === step ? '#c084fc' : '#475569');
      fillRoundRect(ctx, 20, py, 144, 17, 4, boxColor);
      strokeRoundRect(ctx, 20, py, 144, 17, 4, borderColor, 1);
      const label = val !== null
        ? `${s + 1}. ${TEA_LAYERS[s].options[val].label}`
        : `${s + 1}. ${TEA_LAYERS[s].stepName.slice(3)}...`;
      drawText(ctx, label, 28, py + 3, {
        color: val !== null ? '#ffffff' : '#94a3b8',
        size: 10,
      });
    }

    // Qwen mini mascot on right of cup
    fillRoundRect(ctx, 324, 204, 136, 58, 6, '#2a183b');
    strokeRoundRect(ctx, 324, 204, 136, 58, 6, '#7e22ce', 1);
    drawText(ctx, "QWEN'S CAFE", 392, 211, { color: '#d8b4fe', size: 11, align: 'center' });
    drawText(ctx, `WAVE ${state.wave}  |  SERVED ${state.served}`, 392, 228, {
      color: '#cbd5e1',
      size: 10,
      align: 'center',
    });
    if (state.flashTimer > 0 && state.flashMsg) {
      drawText(ctx, state.flashMsg, 392, 245, {
        color: state.flashColor,
        size: 10,
        align: 'center',
      });
    } else {
      drawText(ctx, `COMBO x${Math.max(1, state.combo)}`, 392, 245, {
        color: state.combo >= 3 ? '#facc15' : '#94a3b8',
        size: 10,
        align: 'center',
      });
    }
  }

  function draw(ctx) {
    // Cozy cafe wall
    ctx.fillStyle = '#241410';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Warm string lights along awning
    ctx.fillStyle = '#3f1d14';
    ctx.fillRect(0, 32, CANVAS_W, 14);
    for (let lx = 24; lx < CANVAS_W; lx += 38) {
      const glow = Math.sin(state.clock * 4 + lx) > 0 ? '#fde047' : '#f59e0b';
      ctx.fillStyle = glow;
      ctx.fillRect(lx, 35, 6, 6);
    }

    // Top HUD bar
    ctx.fillStyle = '#140c1c';
    ctx.fillRect(0, 0, CANVAS_W, 32);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(0, 31, CANVAS_W, 2);

    drawText(ctx, `SCORE ${state.score}`, 12, 9, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 144, 9, { color: '#facc15', size: 12 });
    drawText(ctx, `COMBO x${Math.max(1, state.combo)}`, 264, 9, {
      color: state.combo >= 3 ? '#4ade80' : '#c084fc',
      size: 12,
    });
    drawHearts(ctx, 418, 9, state.lives, 3);

    // Customers behind counter
    for (let i = 0; i < 3; i += 1) {
      if (state.slots[i]) {
        drawCustomer(ctx, i, state.slots[i]);
      } else {
        fillRoundRect(ctx, TEA_SLOT_X[i], 40, TEA_SLOT_W, 66, 7, 'rgba(30, 27, 46, 0.45)');
        drawText(ctx, 'WAITING...', TEA_SLOT_X[i] + TEA_SLOT_W * 0.5, 68, {
          color: '#64748b',
          size: 10,
          align: 'center',
        });
      }
    }

    // Wooden counter surface
    ctx.fillStyle = '#452315';
    ctx.fillRect(0, 186, CANVAS_W, 174);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 186, CANVAS_W, 10);
    ctx.fillStyle = '#2e160d';
    ctx.fillRect(0, 292, CANVAS_W, 68);

    drawCupPreview(ctx);

    // Bottom Action Buttons
    const step = Math.min(2, getCurrentStep());
    const opts = TEA_LAYERS[step].options;
    for (let i = 0; i < 3; i += 1) {
      const b = TEA_BTN_OPT[i];
      const o = opts[i];
      const hovered = state.hoverBtn === i;
      fillRoundRect(ctx, b.x, b.y, b.w, b.h, 6, hovered ? o.color : o.dark);
      strokeRoundRect(ctx, b.x, b.y, b.w, b.h, 6, '#f8fafc', hovered ? 2 : 1);
      drawText(ctx, o.label, b.x + b.w * 0.5, b.y + 9, {
        color: '#ffffff',
        size: 12,
        align: 'center',
      });
      drawText(ctx, `[${o.key}]`, b.x + b.w * 0.5, b.y + 27, {
        color: '#e2e8f0',
        size: 10,
        align: 'center',
      });
    }

    fillRoundRect(ctx, TEA_BTN_CLEAR.x, TEA_BTN_CLEAR.y, TEA_BTN_CLEAR.w, TEA_BTN_CLEAR.h, 6, '#334155');
    strokeRoundRect(ctx, TEA_BTN_CLEAR.x, TEA_BTN_CLEAR.y, TEA_BTN_CLEAR.w, TEA_BTN_CLEAR.h, 6, '#94a3b8', 1);
    drawText(ctx, 'CLR', TEA_BTN_CLEAR.x + TEA_BTN_CLEAR.w * 0.5, TEA_BTN_CLEAR.y + 10, {
      color: '#f8fafc',
      size: 12,
      align: 'center',
    });
    drawText(ctx, '[BKSP]', TEA_BTN_CLEAR.x + TEA_BTN_CLEAR.w * 0.5, TEA_BTN_CLEAR.y + 27, {
      color: '#cbd5e1',
      size: 9,
      align: 'center',
    });

    const ready = getCurrentStep() === 3;
    fillRoundRect(
      ctx,
      TEA_BTN_SERVE.x,
      TEA_BTN_SERVE.y,
      TEA_BTN_SERVE.w,
      TEA_BTN_SERVE.h,
      6,
      ready ? '#22c55e' : '#4c1d95',
    );
    strokeRoundRect(ctx, TEA_BTN_SERVE.x, TEA_BTN_SERVE.y, TEA_BTN_SERVE.w, TEA_BTN_SERVE.h, 6, '#f8fafc', ready ? 2 : 1);
    drawText(ctx, 'SERVE', TEA_BTN_SERVE.x + TEA_BTN_SERVE.w * 0.5, TEA_BTN_SERVE.y + 10, {
      color: ready ? '#052e16' : '#f8fafc',
      shadow: ready ? null : '#090d16',
      size: 12,
      align: 'center',
    });
    drawText(ctx, '[SPACE]', TEA_BTN_SERVE.x + TEA_BTN_SERVE.w * 0.5, TEA_BTN_SERVE.y + 27, {
      color: ready ? '#052e16' : '#d8b4fe',
      shadow: ready ? null : '#090d16',
      size: 9,
      align: 'center',
    });

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    if (state.gameOver) {
      drawGameOverOverlay(ctx, {
        title: 'CAFE CLOSED!',
        subtitle: `SERVED ${state.served} TEAS  |  BEST COMBO x${Math.max(1, state.bestCombo)}`,
        score: state.score,
        best: safeApi.getBest(),
        accent: '#a855f7',
      });
    }

    drawScanlines(ctx, 0.04);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'action') {
      serveCup();
    } else if (action === 'left') {
      state.selectedSlot = (state.selectedSlot + 2) % 3;
      safeApi.sfx('playBlip');
    } else if (action === 'right') {
      state.selectedSlot = (state.selectedSlot + 1) % 3;
      safeApi.sfx('playBlip');
    }
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    const code = e.code || e.key || '';
    if (code === 'KeyR') {
      if (e.preventDefault) e.preventDefault();
      reset();
      return true;
    }
    if (state.gameOver) {
      if (code === 'Space' || code === 'Enter') {
        if (e.preventDefault) e.preventDefault();
        reset();
        return true;
      }
      return false;
    }
    if (code === 'Digit1' || code === 'Numpad1' || code === 'KeyA') {
      if (e.preventDefault) e.preventDefault();
      if (!e.repeat) pickIngredient(0);
      return true;
    }
    if (code === 'Digit2' || code === 'Numpad2' || code === 'KeyS') {
      if (e.preventDefault) e.preventDefault();
      if (!e.repeat) pickIngredient(1);
      return true;
    }
    if (code === 'Digit3' || code === 'Numpad3' || code === 'KeyD') {
      if (e.preventDefault) e.preventDefault();
      if (!e.repeat) pickIngredient(2);
      return true;
    }
    if (code === 'Backspace' || code === 'KeyX' || code === 'KeyC') {
      if (e.preventDefault) e.preventDefault();
      if (!e.repeat) clearCup();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    for (let i = 0; i < 3; i += 1) {
      if (pointInRect(x, y, TEA_BTN_OPT[i])) {
        pickIngredient(i);
        return;
      }
    }
    if (pointInRect(x, y, TEA_BTN_CLEAR)) {
      clearCup();
      return;
    }
    if (pointInRect(x, y, TEA_BTN_SERVE)) {
      serveCup();
      return;
    }
    // Click customer slot to target
    for (let i = 0; i < 3; i += 1) {
      if (x >= TEA_SLOT_X[i] && x <= TEA_SLOT_X[i] + TEA_SLOT_W && y >= 40 && y <= 186) {
        state.selectedSlot = i;
        safeApi.sfx('playBlip');
        return;
      }
    }
  }

  function onPointerMove(x, y) {
    if (state.destroyed) return;
    state.hoverBtn = -1;
    for (let i = 0; i < 3; i += 1) {
      if (pointInRect(x, y, TEA_BTN_OPT[i])) {
        state.hoverBtn = i;
        return;
      }
    }
  }

  function onPointerUp() {}

  function destroy() {
    state.destroyed = true;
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
// 2. POST OFFICE DASH (mailDash)
// ---------------------------------------------------------------------------

const MAIL_COTTAGES = [
  {
    id: 'about',
    label: 'ABOUT',
    short: 'A',
    color: '#38bdf8',
    roof: '#0284c7',
    x: 20,
    y: 44,
    w: 94,
    h: 64,
    door: { x: 47, y: 84, w: 40, h: 32 },
  },
  {
    id: 'projects',
    label: 'PROJECTS',
    short: 'P',
    color: '#f59e0b',
    roof: '#b45309',
    x: 366,
    y: 44,
    w: 94,
    h: 64,
    door: { x: 393, y: 84, w: 40, h: 32 },
  },
  {
    id: 'skills',
    label: 'SKILLS',
    short: 'S',
    color: '#a855f7',
    roof: '#7e22ce',
    x: 20,
    y: 280,
    w: 94,
    h: 64,
    door: { x: 47, y: 270, w: 40, h: 32 },
  },
  {
    id: 'contact',
    label: 'CONTACT',
    short: 'C',
    color: '#22c55e',
    roof: '#15803d',
    x: 366,
    y: 280,
    w: 94,
    h: 64,
    door: { x: 393, y: 270, w: 40, h: 32 },
  },
];

const MAIL_POSTBOX_SPOTS = [
  { x: 240, y: 152 },
  { x: 202, y: 198 },
  { x: 278, y: 198 },
  { x: 240, y: 242 },
];

function createMailDashGame(api) {
  const safeApi = createSafeApi(api);
  const state = {
    destroyed: false,
    score: 0,
    lives: 3,
    combo: 1,
    comboTimer: 0,
    comboMax: 7.0,
    deliveries: 0,
    gameOver: false,
    clock: 0,
    player: {
      x: 240,
      y: 198,
      r: 11,
      dirX: 0,
      dirY: 1,
      invuln: 0,
      slowTimer: 0,
      carrying: null,
      carryingTime: 0,
    },
    pointerTarget: null,
    pointerDragging: false,
    letters: [],
    crabs: [],
    puddles: [],
    particles: [],
    popups: [],
  };

  function updateHudStatus() {
    if (state.gameOver) {
      safeApi.setStatus(`GAME OVER | DELIVERED ${state.deliveries} LETTERS`);
    } else {
      const carry = state.player.carrying !== null ? `TO ${MAIL_COTTAGES[state.player.carrying].label}` : 'PICK UP MAIL';
      safeApi.setStatus(`${carry} | COMBO x${state.combo} | SENT ${state.deliveries}`);
    }
  }

  function spawnLetter(avoidSpotIdx = -1) {
    const usedSpots = new Set(state.letters.map((l) => l.spotIdx));
    const open = [];
    for (let i = 0; i < MAIL_POSTBOX_SPOTS.length; i += 1) {
      if (!usedSpots.has(i) && i !== avoidSpotIdx) open.push(i);
    }
    if (open.length === 0) return;
    const spotIdx = pick(open);
    const spot = MAIL_POSTBOX_SPOTS[spotIdx];
    const targetIdx = randInt(0, MAIL_COTTAGES.length - 1);
    state.letters.push({
      spotIdx,
      x: spot.x,
      y: spot.y,
      targetIdx,
      pulse: randRange(0, Math.PI * 2),
    });
  }

  function makeCrabs(count) {
    const presets = [
      { x: 165, y: 122, vx: 68, vy: 0, minX: 118, maxX: 362, minY: 122, maxY: 122 },
      { x: 315, y: 274, vx: -72, vy: 0, minX: 118, maxX: 362, minY: 274, maxY: 274 },
      { x: 148, y: 196, vx: 0, vy: 64, minX: 148, maxX: 148, minY: 114, maxY: 276 },
      { x: 332, y: 196, vx: 0, vy: -64, minX: 332, maxX: 332, minY: 114, maxY: 276 },
      { x: 240, y: 84, vx: 82, vy: 0, minX: 128, maxX: 352, minY: 84, maxY: 84 },
    ];
    const out = [];
    for (let i = 0; i < Math.min(count, presets.length); i += 1) {
      out.push({ ...presets[i], r: 11, phase: randRange(0, Math.PI * 2) });
    }
    return out;
  }

  function makePuddles() {
    return [
      { x: 174, y: 152, rx: 20, ry: 12 },
      { x: 306, y: 152, rx: 20, ry: 12 },
      { x: 174, y: 244, rx: 20, ry: 12 },
      { x: 306, y: 244, rx: 20, ry: 12 },
    ];
  }

  function reset() {
    state.score = 0;
    state.lives = 3;
    state.combo = 1;
    state.comboTimer = 0;
    state.deliveries = 0;
    state.gameOver = false;
    state.player = {
      x: 240,
      y: 198,
      r: 11,
      dirX: 0,
      dirY: 1,
      invuln: 0,
      slowTimer: 0,
      carrying: null,
      carryingTime: 0,
    };
    state.pointerTarget = null;
    state.pointerDragging = false;
    state.letters = [];
    spawnLetter();
    spawnLetter();
    state.crabs = makeCrabs(3);
    state.puddles = makePuddles();
    state.particles = [];
    state.popups = [];
    safeApi.setScore(0);
    updateHudStatus();
  }

  function rectCollidesCircle(cx, cy, r, rect) {
    const closestX = clamp(cx, rect.x, rect.x + rect.w);
    const closestY = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function movePlayer(dx, dy, dt) {
    if (dx === 0 && dy === 0) return;
    const len = Math.hypot(dx, dy);
    const nx = dx / len;
    const ny = dy / len;
    state.player.dirX = nx;
    state.player.dirY = ny;

    const speed = state.player.slowTimer > 0 ? 78 : 156;
    const stepX = nx * speed * dt;
    const stepY = ny * speed * dt;

    // Try X then Y with solid cottage wall collision (doors stay open!)
    const tryX = clamp(state.player.x + stepX, 16, CANVAS_W - 16);
    let blockedX = false;
    for (const c of MAIL_COTTAGES) {
      if (rectCollidesCircle(tryX, state.player.y, state.player.r, c)) {
        blockedX = true;
        break;
      }
    }
    if (!blockedX) state.player.x = tryX;

    const tryY = clamp(state.player.y + stepY, 46, CANVAS_H - 16);
    let blockedY = false;
    for (const c of MAIL_COTTAGES) {
      if (rectCollidesCircle(state.player.x, tryY, state.player.r, c)) {
        blockedY = true;
        break;
      }
    }
    if (!blockedY) state.player.y = tryY;
  }

  function update(dt, held = {}) {
    if (state.destroyed) return;
    const stepDt = Math.min(Math.max(dt || 0, 0), 0.1);
    state.clock += stepDt;
    updateParticles(state.particles, stepDt);
    updatePopups(state.popups, stepDt);
    if (state.gameOver) return;

    const p = state.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - stepDt);
    if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - stepDt);
    if (p.carrying !== null) p.carryingTime += stepDt;

    if (state.combo > 1) {
      state.comboTimer -= stepDt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        updateHudStatus();
      }
    }

    // Input movement
    let mx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    let my = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    if (mx !== 0 || my !== 0) {
      state.pointerTarget = null;
      movePlayer(mx, my, stepDt);
    } else if (state.pointerTarget) {
      const tx = state.pointerTarget.x - p.x;
      const ty = state.pointerTarget.y - p.y;
      const dist = Math.hypot(tx, ty);
      if (dist <= 6) {
        state.pointerTarget = null;
      } else {
        movePlayer(tx, ty, stepDt);
      }
    }

    // Puddle splash check
    for (const pud of state.puddles) {
      const norm = ((p.x - pud.x) / pud.rx) ** 2 + ((p.y - pud.y) / pud.ry) ** 2;
      if (norm < 1) {
        if (p.slowTimer <= 0.1) {
          spawnParticles(state.particles, p.x, p.y + 6, '#38bdf8', 4, 40);
        }
        p.slowTimer = 0.35;
      }
    }

    // Pick up letter if hands empty
    if (p.carrying === null) {
      for (let i = state.letters.length - 1; i >= 0; i -= 1) {
        const l = state.letters[i];
        l.pulse += stepDt * 5;
        if (Math.hypot(p.x - l.x, p.y - l.y) < 20) {
          p.carrying = l.targetIdx;
          p.carryingTime = 0;
          const pickedSpot = l.spotIdx;
          state.letters.splice(i, 1);
          spawnLetter(pickedSpot);
          const cot = MAIL_COTTAGES[p.carrying];
          spawnParticles(state.particles, l.x, l.y, cot.color, 8, 65);
          spawnPopup(state.popups, p.x, p.y - 16, `TO ${cot.label}!`, cot.color);
          safeApi.sfx('playPickup');
          updateHudStatus();
          break;
        }
      }
    } else {
      for (const l of state.letters) l.pulse += stepDt * 5;
      // Check delivery at matching cottage door
      const targetCottage = MAIL_COTTAGES[p.carrying];
      if (rectCollidesCircle(p.x, p.y, p.r + 3, targetCottage.door)) {
        const speedBonus = Math.max(0, Math.round((5 - p.carryingTime) * 15));
        const pts = (100 + speedBonus) * state.combo;
        state.score += pts;
        safeApi.setScore(state.score);
        state.deliveries += 1;
        state.combo = Math.min(5, state.combo + 1);
        state.comboTimer = state.comboMax;
        p.carrying = null;

        spawnParticles(state.particles, p.x, p.y, targetCottage.color, 14, 95);
        spawnPopup(state.popups, p.x, p.y - 18, `+${pts} x${state.combo}`, '#facc15');
        safeApi.sfx('playWin');

        if (state.deliveries === 4 && state.crabs.length < 4) {
          state.crabs = makeCrabs(4);
        } else if (state.deliveries === 9 && state.crabs.length < 5) {
          state.crabs = makeCrabs(5);
        }
        updateHudStatus();
      }
    }

    // Update patrolling crabs
    const speedScale = 1 + Math.min(0.65, state.deliveries * 0.04);
    for (const c of state.crabs) {
      c.phase += stepDt * 9;
      c.x += c.vx * speedScale * stepDt;
      c.y += c.vy * speedScale * stepDt;
      if (c.x < c.minX) {
        c.x = c.minX;
        c.vx = Math.abs(c.vx);
      } else if (c.x > c.maxX) {
        c.x = c.maxX;
        c.vx = -Math.abs(c.vx);
      }
      if (c.y < c.minY) {
        c.y = c.minY;
        c.vy = Math.abs(c.vy);
      } else if (c.y > c.maxY) {
        c.y = c.maxY;
        c.vy = -Math.abs(c.vy);
      }

      if (p.invuln <= 0 && Math.hypot(p.x - c.x, p.y - c.y) < p.r + c.r - 2) {
        state.lives -= 1;
        state.combo = 1;
        state.comboTimer = 0;
        p.invuln = 1.4;
        spawnParticles(state.particles, p.x, p.y, '#ef4444', 12, 85);
        spawnPopup(state.popups, p.x, p.y - 14, 'PINCHED!', '#ef4444');
        if (state.lives <= 0) {
          state.lives = 0;
          state.gameOver = true;
          safeApi.sfx('playGameOver');
          updateHudStatus();
          return;
        }
        safeApi.sfx('playHit');
        updateHudStatus();
      }
    }
  }

  function drawCottage(ctx, cot, isTarget) {
    // Door mat
    const d = cot.door;
    const pulse = isTarget && Math.sin(state.clock * 10) > 0;
    fillRoundRect(ctx, d.x, d.y, d.w, d.h, 4, pulse ? cot.color : '#334155');
    strokeRoundRect(ctx, d.x, d.y, d.w, d.h, 4, cot.color, isTarget ? 2 : 1);

    // Cottage body
    fillRoundRect(ctx, cot.x, cot.y + 16, cot.w, cot.h - 16, 4, '#f1f5f9');
    // Roof
    fillRoundRect(ctx, cot.x - 4, cot.y, cot.w + 8, 24, 5, cot.roof);
    ctx.fillStyle = cot.color;
    ctx.fillRect(cot.x - 2, cot.y + 18, cot.w + 4, 4);

    // Doorway & Sign
    fillRoundRect(ctx, cot.x + 34, cot.y + 38, 26, 26, 3, '#451a03');
    drawText(ctx, cot.label, cot.x + cot.w * 0.5, cot.y + 5, {
      color: '#ffffff',
      size: 11,
      align: 'center',
    });

    if (isTarget) {
      drawText(ctx, '★ DELIVER HERE', cot.x + cot.w * 0.5, cot.y < 180 ? cot.y + cot.h + 8 : cot.y - 14, {
        color: cot.color,
        size: 10,
        align: 'center',
      });
    }
  }

  function draw(ctx) {
    // Grass border & cobblestone Town Square
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, 32, CANVAS_W, CANVAS_H - 32);

    fillRoundRect(ctx, 16, 40, CANVAS_W - 32, CANVAS_H - 48, 12, '#334155');
    ctx.fillStyle = '#475569';
    for (let gx = 30; gx < CANVAS_W - 30; gx += 32) {
      for (let gy = 52; gy < CANVAS_H - 20; gy += 28) {
        ctx.fillRect(gx, gy, 18, 10);
      }
    }

    // Center Post Office Plaza circle
    fillRoundRect(ctx, 186, 140, 108, 116, 14, '#1e293b');
    strokeRoundRect(ctx, 186, 140, 108, 116, 14, '#64748b', 2);
    drawText(ctx, 'POST HUB', 240, 192, { color: '#94a3b8', size: 10, align: 'center' });

    // Puddles
    for (const pud of state.puddles) {
      ctx.save();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(pud.x, pud.y, pud.rx, pud.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Cottages
    for (let i = 0; i < MAIL_COTTAGES.length; i += 1) {
      drawCottage(ctx, MAIL_COTTAGES[i], state.player.carrying === i);
    }

    // Pointer waypoint
    if (state.pointerTarget) {
      const t = state.pointerTarget;
      ctx.save();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 7 + Math.sin(state.clock * 12) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Letters at Post Hub
    for (const l of state.letters) {
      const cot = MAIL_COTTAGES[l.targetIdx];
      const bob = Math.sin(l.pulse) * 2;
      fillRoundRect(ctx, l.x - 12, l.y - 9 + bob, 24, 18, 3, '#f8fafc');
      strokeRoundRect(ctx, l.x - 12, l.y - 9 + bob, 24, 18, 3, cot.color, 2);
      ctx.fillStyle = cot.color;
      ctx.fillRect(l.x - 10, l.y - 7 + bob, 20, 4);
      drawText(ctx, cot.short, l.x, l.y + 1 + bob, {
        color: '#0f172a',
        shadow: null,
        size: 10,
        align: 'center',
        baseline: 'middle',
      });
    }

    // Crabs
    for (const c of state.crabs) {
      const cx = Math.round(c.x);
      const cy = Math.round(c.y);
      const scuttle = Math.sin(c.phase) * 2;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - 9, cy - 5, 18, 10);
      ctx.fillRect(cx - 12, cy - 8 + scuttle, 5, 5);
      ctx.fillRect(cx + 7, cy - 8 - scuttle, 5, 5);
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(cx - 6, cy - 3, 12, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx - 5, cy - 6, 2, 3);
      ctx.fillRect(cx + 3, cy - 6, 2, 3);
    }

    // Player (Gemini courier)
    const p = state.player;
    if (p.invuln <= 0 || Math.floor(state.clock * 16) % 2 === 0) {
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(px - 8, py + 8, 16, 4);
      // Body
      fillRoundRect(ctx, px - 9, py - 9, 18, 18, 5, p.slowTimer > 0 ? '#7dd3fc' : '#38bdf8');
      strokeRoundRect(ctx, px - 9, py - 9, 18, 18, 5, '#e0f2fe', 1.5);
      // Visor eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px - 5 + Math.round(p.dirX * 2), py - 3 + Math.round(p.dirY * 2), 3, 4);
      ctx.fillRect(px + 2 + Math.round(p.dirX * 2), py - 3 + Math.round(p.dirY * 2), 3, 4);

      if (p.carrying !== null) {
        const cot = MAIL_COTTAGES[p.carrying];
        fillRoundRect(ctx, px - 8, py - 21, 16, 11, 2, cot.color);
        drawText(ctx, cot.short, px, py - 15, {
          color: '#090d16',
          shadow: null,
          size: 9,
          align: 'center',
          baseline: 'middle',
        });
      }
    }

    // Top HUD
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_W, 32);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 31, CANVAS_W, 2);

    drawText(ctx, `SCORE ${state.score}`, 10, 9, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 128, 9, { color: '#facc15', size: 12 });
    drawText(ctx, `x${state.combo}`, 232, 9, {
      color: state.combo > 1 ? '#4ade80' : '#94a3b8',
      size: 13,
    });
    // Combo decay bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(262, 11, 64, 9);
    if (state.combo > 1) {
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(263, 12, Math.round(62 * clamp(state.comboTimer / state.comboMax, 0, 1)), 7);
    }
    drawText(ctx, `SENT ${state.deliveries}`, 338, 10, { color: '#cbd5e1', size: 11 });
    drawHearts(ctx, 422, 9, state.lives, 3);

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    if (state.gameOver) {
      drawGameOverOverlay(ctx, {
        title: 'COURIER DOWN!',
        subtitle: `DELIVERED ${state.deliveries} PRIORITY LETTERS`,
        score: state.score,
        best: safeApi.getBest(),
        accent: '#22c55e',
      });
    }

    drawScanlines(ctx, 0.04);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (state.gameOver && action === 'action') {
      reset();
    }
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    const code = e.code || e.key || '';
    if (code === 'KeyR') {
      if (e.preventDefault) e.preventDefault();
      reset();
      return true;
    }
    if (state.gameOver && (code === 'Space' || code === 'Enter')) {
      if (e.preventDefault) e.preventDefault();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    state.pointerDragging = true;
    state.pointerTarget = { x: clamp(x, 16, CANVAS_W - 16), y: clamp(y, 46, CANVAS_H - 16) };
  }

  function onPointerMove(x, y) {
    if (state.destroyed || state.gameOver || !state.pointerDragging) return;
    state.pointerTarget = { x: clamp(x, 16, CANVAS_W - 16), y: clamp(y, 46, CANVAS_H - 16) };
  }

  function onPointerUp() {
    state.pointerDragging = false;
  }

  function destroy() {
    state.destroyed = true;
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
// 3. BRIDGE POND HOPPER (pondHop)
// ---------------------------------------------------------------------------

const POND_GRID_TOP = 34;
const POND_ROW_H = 30;
const POND_ROWS = 10; // row 0 = north bank, row 5 = center island, row 9 = south bank
const POND_COLS = 15;
const POND_COL_W = CANVAS_W / POND_COLS; // 32
const POND_GOALS_X = [96, 240, 384];

const POND_LANE_DEFS = {
  1: { kind: 'plank', speed: 88, len: 92, count: 3, gap: 170 },
  2: { kind: 'koi', speed: -72, len: 82, count: 3, gap: 175 },
  3: { kind: 'lily', speed: 66, len: 54, count: 4, gap: 132 },
  4: { kind: 'plank', speed: -60, len: 96, count: 3, gap: 175 },
  6: { kind: 'koi', speed: 58, len: 86, count: 3, gap: 172 },
  7: { kind: 'lily', speed: -54, len: 58, count: 4, gap: 130 },
  8: { kind: 'plank', speed: 50, len: 102, count: 3, gap: 176 },
};

function createPondHopGame(api) {
  const safeApi = createSafeApi(api);
  const state = {
    destroyed: false,
    score: 0,
    lives: 3,
    stage: 1,
    delivered: 0,
    gameOver: false,
    clock: 0,
    goalsFilled: [false, false, false],
    platforms: [],
    bonusGrain: null,
    player: {
      x: 240,
      row: 9,
      fromX: 240,
      fromRow: 9,
      toX: 240,
      toRow: 9,
      hopTimer: 0,
      hopDur: 0.1,
      furthestRow: 9,
      invuln: 0,
    },
    particles: [],
    popups: [],
  };

  function updateHudStatus() {
    if (state.gameOver) {
      safeApi.setStatus(`GAME OVER | STAGE ${state.stage} | BOWLS ${state.delivered}`);
    } else {
      const done = state.goalsFilled.filter(Boolean).length;
      safeApi.setStatus(`STAGE ${state.stage} | BOWLS ${done}/3 | TOTAL ${state.delivered}`);
    }
  }

  function buildPlatforms(stage) {
    const out = [];
    const speedMult = 1 + (stage - 1) * 0.18;
    for (const [rowStr, def] of Object.entries(POND_LANE_DEFS)) {
      const row = Number(rowStr);
      const shrink = Math.min(18, (stage - 1) * 3);
      const len = Math.max(42, def.len - shrink);
      for (let i = 0; i < def.count; i += 1) {
        out.push({
          row,
          kind: def.kind,
          x: i * def.gap + (row % 2) * 30,
          len,
          speed: def.speed * speedMult,
          phase: randRange(0, Math.PI * 2),
        });
      }
    }
    return out;
  }

  function spawnPlayerAtStart() {
    state.player.x = 240;
    state.player.row = 9;
    state.player.fromX = 240;
    state.player.fromRow = 9;
    state.player.toX = 240;
    state.player.toRow = 9;
    state.player.hopTimer = 0;
    state.player.furthestRow = 9;
    state.player.invuln = 0.6;
  }

  function reset() {
    state.score = 0;
    state.lives = 3;
    state.stage = 1;
    state.delivered = 0;
    state.gameOver = false;
    state.goalsFilled = [false, false, false];
    state.platforms = buildPlatforms(1);
    state.bonusGrain = { x: 240, row: 5, active: true };
    state.particles = [];
    state.popups = [];
    spawnPlayerAtStart();
    safeApi.setScore(0);
    updateHudStatus();
  }

  function loseLife(reasonText) {
    const py = POND_GRID_TOP + state.player.row * POND_ROW_H + POND_ROW_H * 0.5;
    spawnParticles(state.particles, state.player.x, py, '#7dd3fc', 12, 85);
    spawnPopup(state.popups, state.player.x, py - 12, reasonText, '#f87171');
    state.lives -= 1;
    if (state.lives <= 0) {
      state.lives = 0;
      state.gameOver = true;
      safeApi.sfx('playGameOver');
      updateHudStatus();
      return;
    }
    safeApi.sfx('playHit');
    spawnPlayerAtStart();
    updateHudStatus();
  }

  function findSupportingPlatform(x, row) {
    for (const plat of state.platforms) {
      if (plat.row !== row) continue;
      if (x >= plat.x + 4 && x <= plat.x + plat.len - 4) {
        return plat;
      }
    }
    return null;
  }

  function tryHop(dxCols, dRows) {
    if (state.destroyed || state.gameOver) return;
    const p = state.player;
    if (p.hopTimer > 0) return;

    const nextRow = clamp(p.row + dRows, 0, POND_ROWS - 1);
    const nextX = clamp(p.x + dxCols * POND_COL_W, 18, CANVAS_W - 18);
    if (nextRow === p.row && nextX === p.x) return;

    p.fromX = p.x;
    p.fromRow = p.row;
    p.toX = nextX;
    p.toRow = nextRow;
    p.hopTimer = p.hopDur;
    safeApi.sfx('playJump');
  }

  function handleLanding() {
    const p = state.player;
    // Center island bonus grain
    if (state.bonusGrain && state.bonusGrain.active && p.row === state.bonusGrain.row) {
      if (Math.abs(p.x - state.bonusGrain.x) < 22) {
        state.bonusGrain.active = false;
        state.score += 50;
        safeApi.setScore(state.score);
        const py = POND_GRID_TOP + p.row * POND_ROW_H + 15;
        spawnParticles(state.particles, p.x, py, '#facc15', 10, 75);
        spawnPopup(state.popups, p.x, py - 14, '+50 RICE GRAIN', '#facc15');
        safeApi.sfx('playPickup');
      }
    }

    // Furthest forward progress
    if (p.row < p.furthestRow && p.row > 0) {
      p.furthestRow = p.row;
      state.score += 10;
      safeApi.setScore(state.score);
    }

    // North bank delivery pads (Row 0)
    if (p.row === 0) {
      let deliveredGoal = -1;
      for (let i = 0; i < POND_GOALS_X.length; i += 1) {
        if (Math.abs(p.x - POND_GOALS_X[i]) <= 26) {
          deliveredGoal = i;
          break;
        }
      }
      if (deliveredGoal === -1 || state.goalsFilled[deliveredGoal]) {
        loseLife('REEDS!');
        return;
      }

      state.goalsFilled[deliveredGoal] = true;
      state.delivered += 1;
      const pts = 150 + (state.stage - 1) * 40;
      state.score += pts;
      safeApi.setScore(state.score);
      const gx = POND_GOALS_X[deliveredGoal];
      spawnParticles(state.particles, gx, POND_GRID_TOP + 15, '#4ade80', 14, 90);
      spawnPopup(state.popups, gx, POND_GRID_TOP + 6, `+${pts} BOWL!`, '#4ade80');

      if (state.goalsFilled.every(Boolean)) {
        state.stage += 1;
        const stageBonus = 250;
        state.score += stageBonus;
        safeApi.setScore(state.score);
        state.goalsFilled = [false, false, false];
        state.platforms = buildPlatforms(state.stage);
        state.bonusGrain = { x: pick([112, 240, 368]), row: 5, active: true };
        spawnPopup(state.popups, 240, 110, `STAGE ${state.stage}! +${stageBonus}`, '#38bdf8');
        safeApi.sfx('playWin');
      } else {
        safeApi.sfx('playPickup');
      }
      spawnPlayerAtStart();
      updateHudStatus();
      return;
    }

    // Water lane survival check
    if (POND_LANE_DEFS[p.row]) {
      const plat = findSupportingPlatform(p.x, p.row);
      if (!plat) {
        loseLife('SPLASH!');
      }
    }
  }

  function update(dt) {
    if (state.destroyed) return;
    const stepDt = Math.min(Math.max(dt || 0, 0), 0.1);
    state.clock += stepDt;
    updateParticles(state.particles, stepDt);
    updatePopups(state.popups, stepDt);
    if (state.gameOver) return;

    // Move drifting platforms
    const wrapW = CANVAS_W + 140;
    for (const plat of state.platforms) {
      plat.phase += stepDt * 4;
      plat.x += plat.speed * stepDt;
      if (plat.speed > 0 && plat.x > CANVAS_W + 20) {
        plat.x -= wrapW;
      } else if (plat.speed < 0 && plat.x + plat.len < -20) {
        plat.x += wrapW;
      }
    }

    const p = state.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - stepDt);

    if (p.hopTimer > 0) {
      p.hopTimer -= stepDt;
      if (p.hopTimer <= 0) {
        p.hopTimer = 0;
        p.x = p.toX;
        p.row = p.toRow;
        handleLanding();
      } else {
        const t = 1 - p.hopTimer / p.hopDur;
        p.x = p.fromX + (p.toX - p.fromX) * t;
        p.row = p.fromRow + (p.toRow - p.fromRow) * t;
      }
      return;
    }

    // Carry player on water platform
    if (POND_LANE_DEFS[p.row]) {
      const plat = findSupportingPlatform(p.x, p.row);
      if (!plat) {
        loseLife('SPLASH!');
        return;
      }
      p.x += plat.speed * stepDt;
      if (p.x < 6 || p.x > CANVAS_W - 6) {
        loseLife('SWEPT AWAY!');
      }
    }
  }

  function drawPlatform(ctx, plat) {
    const y = POND_GRID_TOP + plat.row * POND_ROW_H + 4;
    const h = POND_ROW_H - 8;
    if (plat.kind === 'plank') {
      fillRoundRect(ctx, plat.x, y, plat.len, h, 4, '#92400e');
      strokeRoundRect(ctx, plat.x, y, plat.len, h, 4, '#d97706', 1);
      ctx.fillStyle = '#78350f';
      for (let bx = plat.x + 16; bx < plat.x + plat.len - 8; bx += 20) {
        ctx.fillRect(bx, y + 2, 2, h - 4);
      }
    } else if (plat.kind === 'koi') {
      fillRoundRect(ctx, plat.x, y + 1, plat.len, h - 2, 10, '#f97316');
      strokeRoundRect(ctx, plat.x, y + 1, plat.len, h - 2, 10, '#ffedd5', 1);
      // Koi spots + tail fin
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(plat.x + plat.len * 0.3, y + 4, 12, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(plat.x + plat.len * 0.55, y + 10, 8, 5);
      const tailX = plat.speed > 0 ? plat.x - 5 : plat.x + plat.len - 2;
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(tailX, y + 4 + Math.sin(plat.phase) * 2, 7, h - 8);
    } else {
      // Lily pad
      fillRoundRect(ctx, plat.x, y, plat.len, h, 11, '#22c55e');
      strokeRoundRect(ctx, plat.x, y, plat.len, h, 11, '#86efac', 1.5);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(plat.x + plat.len * 0.45, y + 2, 6, 8);
    }
  }

  function draw(ctx) {
    // Deep pond water
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Animated water ripples
    ctx.fillStyle = '#0369a1';
    for (let ry = 1; ry <= 8; ry += 1) {
      if (ry === 5) continue;
      const y = POND_GRID_TOP + ry * POND_ROW_H + 14;
      const shift = Math.sin(state.clock * 2 + ry) * 14;
      for (let rx = 20; rx < CANVAS_W; rx += 64) {
        ctx.fillRect(rx + shift, y, 22, 2);
      }
    }

    // North Bank (Row 0)
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, POND_GRID_TOP, CANVAS_W, POND_ROW_H);
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, POND_GRID_TOP + POND_ROW_H - 4, CANVAS_W, 4);

    // DeepSeek rice stand & 3 delivery alcoves
    drawText(ctx, 'DEEPSEEK', 240, POND_GRID_TOP + 2, {
      color: '#e0f2fe',
      size: 9,
      align: 'center',
    });
    for (let i = 0; i < POND_GOALS_X.length; i += 1) {
      const gx = POND_GOALS_X[i];
      const filled = state.goalsFilled[i];
      fillRoundRect(ctx, gx - 22, POND_GRID_TOP + 4, 44, 22, 5, filled ? '#4ade80' : '#0f172a');
      strokeRoundRect(ctx, gx - 22, POND_GRID_TOP + 4, 44, 22, 5, filled ? '#fef08a' : '#38bdf8', 1.5);
      if (filled) {
        // Token Rice bowl delivered!
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx - 8, POND_GRID_TOP + 10, 16, 6);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(gx - 9, POND_GRID_TOP + 16, 18, 6);
      } else {
        drawText(ctx, 'BOWL', gx, POND_GRID_TOP + 10, { color: '#7dd3fc', size: 9, align: 'center' });
      }
    }

    // Center Stone Bridge Island (Row 5)
    const islandY = POND_GRID_TOP + 5 * POND_ROW_H;
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, islandY, CANVAS_W, POND_ROW_H);
    ctx.fillStyle = '#64748b';
    for (let sx = 10; sx < CANVAS_W; sx += 44) {
      ctx.fillRect(sx, islandY + 4, 32, POND_ROW_H - 8);
    }
    if (state.bonusGrain && state.bonusGrain.active) {
      const bx = state.bonusGrain.x;
      const by = islandY + 15 + Math.sin(state.clock * 6) * 2;
      fillRoundRect(ctx, bx - 7, by - 7, 14, 14, 4, '#facc15');
      drawText(ctx, '★', bx, by, { color: '#78350f', shadow: null, size: 10, align: 'center', baseline: 'middle' });
    }

    // South Bank (Row 9)
    const southY = POND_GRID_TOP + 9 * POND_ROW_H;
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, southY, CANVAS_W, POND_ROW_H);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, southY, CANVAS_W, 4);

    // Platforms
    for (const plat of state.platforms) {
      drawPlatform(ctx, plat);
    }

    // Player carrying Token Rice bowl
    const p = state.player;
    const arcLift = p.hopTimer > 0 ? Math.sin((1 - p.hopTimer / p.hopDur) * Math.PI) * 9 : 0;
    const px = Math.round(p.x);
    const py = Math.round(POND_GRID_TOP + p.row * POND_ROW_H + POND_ROW_H * 0.5 - arcLift);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(px - 8, py + 8 + arcLift, 16, 4);
    // Frog/Courier body
    fillRoundRect(ctx, px - 9, py - 8, 18, 16, 5, '#38bdf8');
    strokeRoundRect(ctx, px - 9, py - 8, 18, 16, 5, '#e0f2fe', 1.5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px - 5, py - 4, 3, 3);
    ctx.fillRect(px + 2, py - 4, 3, 3);
    // Token Rice Bowl held above head
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px - 6, py - 15, 12, 5);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(px - 7, py - 11, 14, 4);

    // Top HUD
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, CANVAS_W, 32);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 31, CANVAS_W, 2);

    drawText(ctx, `SCORE ${state.score}`, 10, 9, { color: '#f8fafc', size: 13 });
    drawText(ctx, `BEST ${safeApi.getBest()}`, 140, 9, { color: '#facc15', size: 12 });
    drawText(ctx, `STAGE ${state.stage}`, 262, 9, { color: '#38bdf8', size: 12 });
    drawHearts(ctx, 420, 9, state.lives, 3);

    // Bottom bank / control bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 334, CANVAS_W, 26);
    drawText(ctx, 'WASD / ARROWS / CLICK LANES TO HOP  |  DELIVER TO 3 BOWLS', 240, 341, {
      color: '#94a3b8',
      size: 10,
      align: 'center',
    });

    drawParticles(ctx, state.particles);
    drawPopups(ctx, state.popups);

    if (state.gameOver) {
      drawGameOverOverlay(ctx, {
        title: 'SPLASHED OUT!',
        subtitle: `DELIVERED ${state.delivered} TOKEN RICE BOWLS`,
        score: state.score,
        best: safeApi.getBest(),
        accent: '#38bdf8',
      });
    }

    drawScanlines(ctx, 0.04);
  }

  function onAction(action) {
    if (state.destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'up' || action === 'action') tryHop(0, -1);
    else if (action === 'down') tryHop(0, 1);
    else if (action === 'left') tryHop(-1, 0);
    else if (action === 'right') tryHop(1, 0);
  }

  function onRawKeyDown(e) {
    if (state.destroyed || !e) return false;
    const code = e.code || e.key || '';
    if (code === 'KeyR') {
      if (e.preventDefault) e.preventDefault();
      reset();
      return true;
    }
    if (state.gameOver && (code === 'Space' || code === 'Enter')) {
      if (e.preventDefault) e.preventDefault();
      reset();
      return true;
    }
    return false;
  }

  function onPointerDown(x, y) {
    if (state.destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    const p = state.player;
    const py = POND_GRID_TOP + p.row * POND_ROW_H + POND_ROW_H * 0.5;
    const dx = x - p.x;
    const dy = y - py;
    if (dy < -14 && Math.abs(dy) >= Math.abs(dx) * 0.65) {
      tryHop(0, -1);
    } else if (dy > 14 && Math.abs(dy) >= Math.abs(dx) * 0.65) {
      tryHop(0, 1);
    } else if (dx < 0) {
      tryHop(-1, 0);
    } else {
      tryHop(1, 0);
    }
  }

  function onPointerMove() {}

  function onPointerUp() {}

  function destroy() {
    state.destroyed = true;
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

export const TOWN_GAME_FACTORIES = {
  teaBarista: createTeaBaristaGame,
  mailDash: createMailDashGame,
  pondHop: createPondHopGame,
};
