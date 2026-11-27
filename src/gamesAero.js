// Extra Frutiger Aero Minigames for PalletWeb (480x360 Canvas)
// Games: ECO TURBINE SURGE (turbineBoost), AQUA KOI GLIDE (koiStream), GLASS PRISM MATCH-3 (prismMatch)

const CANVAS_W = 480;
const CANVAS_H = 360;
const HUD_H = 34;
const FOOTER_H = 22;

export const AERO_EXTRA_GAMES_META = {
  turbineBoost: {
    id: 'turbineBoost',
    title: 'ECO TURBINE SURGE',
    subtitle: 'Clean Energy Timing Lab',
    accentColor: '#22c55e',
    controlsHint: '1/2/3 or LEFT/DOWN/RIGHT or CLICK Turbine  |  R: Restart',
    description: 'Hit each turbine right when its gust needle hits the emerald sweet spot to power the Aero Eco-City and trigger Solar Overdrive!',
  },
  koiStream: {
    id: 'koiStream',
    title: 'AQUA KOI GLIDE',
    subtitle: 'Sunlit Coral Reef Runner',
    accentColor: '#06b6d4',
    controlsHint: 'SPACE / UP / CLICK: Swim Up  |  R: Restart',
    description: 'Swim a glossy orange koi through glowing cyan bubble rings (+30) and sunlit caustic arches while dodging gray Static Glitch Cubes!',
  },
  prismMatch: {
    id: 'prismMatch',
    title: 'GLASS PRISM MATCH-3',
    subtitle: 'Aqua Acrylic Orb Puzzle',
    accentColor: '#38bdf8',
    controlsHint: 'CLICK 2 Orbs or WASD/ARROWS + SPACE: Swap  |  R: Restart',
    description: 'Match 3+ glossy Aqua, Lime, Sun, Coral, or Prism orbs on a 6x6 glass board for cascading chain combos before the 60s timer ends!',
  },
};

// ---------------------------------------------------------------------------
// Shared Frutiger Aero Canvas & Audio Helpers
// ---------------------------------------------------------------------------

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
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
  }
  return grad || fallbackColor;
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
  }
  return grad || fallbackColor;
}

function pathRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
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

function drawGlassPanel(ctx, x, y, w, h, r = 10, fillAlpha = 0.34, borderColor = 'rgba(255, 255, 255, 0.72)') {
  ctx.save();
  pathRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = createLinearGrad(
    ctx,
    x,
    y,
    x,
    y + h,
    [
      [0, `rgba(255, 255, 255, ${Math.min(0.85, fillAlpha + 0.24).toFixed(2)})`],
      [0.45, `rgba(224, 242, 254, ${fillAlpha.toFixed(2)})`],
      [1, `rgba(125, 211, 252, ${Math.max(0.14, fillAlpha - 0.08).toFixed(2)})`],
    ],
    `rgba(224, 242, 254, ${fillAlpha.toFixed(2)})`
  );
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Top specular gloss strip
  pathRoundedRect(ctx, x + 3, y + 2, Math.max(4, w - 6), Math.max(3, Math.min(12, h * 0.28)), Math.max(2, r - 3));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.fill();
  ctx.restore();
}

function drawText(ctx, text, x, y, {
  color = '#ffffff',
  shadow = 'rgba(12, 74, 110, 0.65)',
  size = 12,
  align = 'left',
  baseline = 'top',
  bold = true,
} = {}) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Segoe UI", Tahoma, sans-serif`;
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

function drawHudBar(ctx, leftText, centerText, rightText) {
  ctx.save();
  ctx.fillStyle = createLinearGrad(
    ctx,
    0,
    0,
    0,
    HUD_H,
    [
      [0, 'rgba(255, 255, 255, 0.82)'],
      [0.5, 'rgba(224, 242, 254, 0.72)'],
      [1, 'rgba(186, 230, 253, 0.65)'],
    ],
    'rgba(224, 242, 254, 0.76)'
  );
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(0, HUD_H - 1.5, CANVAS_W, 1.5);

  drawText(ctx, leftText, 12, 10, { color: '#0369a1', shadow: 'rgba(255,255,255,0.7)', size: 12 });
  drawText(ctx, centerText, CANVAS_W / 2, 10, { color: '#0f766e', shadow: 'rgba(255,255,255,0.7)', size: 12, align: 'center' });
  drawText(ctx, rightText, CANVAS_W - 12, 10, { color: '#0369a1', shadow: 'rgba(255,255,255,0.7)', size: 12, align: 'right' });
  ctx.restore();
}

function drawFooterBar(ctx, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 74, 110, 0.48)';
  ctx.fillRect(0, CANVAS_H - FOOTER_H, CANVAS_W, FOOTER_H);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(0, CANVAS_H - FOOTER_H, CANVAS_W, 1);
  drawText(ctx, text, CANVAS_W / 2, CANVAS_H - FOOTER_H + 5, {
    color: '#e0f2fe',
    shadow: 'rgba(8, 47, 73, 0.65)',
    size: 10,
    align: 'center',
  });
  ctx.restore();
}

function drawGameOverOverlay(ctx, title, score, best, subtitle, accentColor = '#38bdf8') {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 47, 73, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const pw = 324;
  const ph = 174;
  const px = (CANVAS_W - pw) / 2;
  const py = (CANVAS_H - ph) / 2;
  drawGlassPanel(ctx, px, py, pw, ph, 16, 0.72, 'rgba(255, 255, 255, 0.92)');

  drawText(ctx, title, CANVAS_W / 2, py + 20, {
    color: '#0c4a6e',
    shadow: 'rgba(255, 255, 255, 0.85)',
    size: 18,
    align: 'center',
  });
  drawText(ctx, `SCORE: ${score}   |   BEST: ${best}`, CANVAS_W / 2, py + 54, {
    color: '#0369a1',
    shadow: 'rgba(255, 255, 255, 0.7)',
    size: 14,
    align: 'center',
  });
  drawText(ctx, subtitle, CANVAS_W / 2, py + 84, {
    color: '#0f766e',
    shadow: 'rgba(255, 255, 255, 0.7)',
    size: 11,
    align: 'center',
  });

  // Glossy restart pill
  const bw = 236;
  const bh = 30;
  const bx = (CANVAS_W - bw) / 2;
  const by = py + 122;
  pathRoundedRect(ctx, bx, by, bw, bh, 15);
  ctx.fillStyle = createLinearGrad(
    ctx,
    bx,
    by,
    bx,
    by + bh,
    [
      [0, '#ffffff'],
      [0.35, accentColor],
      [1, '#0284c7'],
    ],
    accentColor
  );
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.stroke();

  drawText(ctx, 'PRESS R / SPACE OR CLICK TO RESTART', CANVAS_W / 2, by + 9, {
    color: '#ffffff',
    shadow: 'rgba(8, 47, 73, 0.7)',
    size: 10,
    align: 'center',
  });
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

// ---------------------------------------------------------------------------
// 1. ECO TURBINE SURGE (turbineBoost)
// ---------------------------------------------------------------------------

function createTurbineBoostGame(api) {
  const helper = makeApiHelpers(api);
  const TURBINE_X = [94, 240, 386];
  const TURBINE_KEY_LABELS = ['1 / ←', '2 / ↓', '3 / →'];
  const GAME_DURATION = 60;
  const MAX_STRIKES = 3;

  let destroyed = false;
  let rng = 0x51a7c0de;

  const state = {
    time: 0,
    timeLeft: GAME_DURATION,
    score: 0,
    combo: 0,
    maxCombo: 0,
    strikes: 0,
    cityPower: 0,
    overdriveTimer: 0,
    hitFlash: 0,
    shakeTimer: 0,
    gameOver: false,
    endReason: '',
    turbines: [],
    particles: [],
    popups: [],
    clouds: [],
  };

  function nextRand() {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  }

  function makeTurbine(index) {
    return {
      index,
      x: TURBINE_X[index],
      hubY: 146 + (index === 1 ? -10 : 4),
      needle: 0.15 + index * 0.28,
      dir: index % 2 === 0 ? 1 : -1,
      speed: 0.85 + index * 0.16,
      sweetCenter: 0.5 + (index - 1) * 0.08,
      sweetHalf: 0.145,
      bladeAngle: index * 1.1,
      bladeSpeed: 2.2,
      surgeTimer: 0,
      missTimer: 0,
      cooldown: 0,
    };
  }

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + nextRand() * 0.4;
      const spd = 45 + nextRand() * 95;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2.5 + nextRand() * 3.5,
        life: 0.45 + nextRand() * 0.35,
        maxLife: 0.8,
        color,
      });
    }
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.timeLeft = GAME_DURATION;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.strikes = 0;
    state.cityPower = 0;
    state.overdriveTimer = 0;
    state.hitFlash = 0;
    state.shakeTimer = 0;
    state.gameOver = false;
    state.endReason = '';
    state.turbines = [makeTurbine(0), makeTurbine(1), makeTurbine(2)];
    state.particles = [];
    state.popups = [];
    state.clouds = [
      { x: 64, y: 58, w: 72, speed: 9 },
      { x: 230, y: 46, w: 94, speed: 6.5 },
      { x: 392, y: 66, w: 66, speed: 11 },
    ];
    helper.setScore(0);
    helper.setStatus('Tap 1/2/3, Arrows, or Click turbine in the emerald zone!');
  }

  function endGame(reason) {
    state.gameOver = true;
    state.endReason = reason;
    helper.sfx('playGameOver');
    helper.setStatus(`${reason} Score: ${state.score}`);
  }

  function triggerTurbine(idx) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    const t = state.turbines[idx];
    if (!t || t.cooldown > 0) return;
    t.cooldown = 0.14;

    const dist = Math.abs(t.needle - t.sweetCenter);
    const perfectHalf = t.sweetHalf * 0.42;

    if (dist <= t.sweetHalf) {
      const isPerfect = dist <= perfectHalf;
      state.combo += 1;
      state.maxCombo = Math.max(state.maxCombo, state.combo);
      const overdriveActive = state.combo >= 4;
      if (overdriveActive) {
        state.overdriveTimer = 4.5;
      }
      const mult = overdriveActive ? 2 + Math.min(3, Math.floor((state.combo - 4) / 2)) : 1;
      const basePts = isPerfect ? 100 : 50;
      const gained = basePts * mult;

      state.score = helper.setScore(state.score + gained);
      state.cityPower = clamp(state.cityPower + (isPerfect ? 14 : 9), 0, 100);
      t.surgeTimer = 0.65;
      t.bladeSpeed = isPerfect ? 12 : 8.5;

      // Shift sweet spot gently & scale speed modestly
      t.sweetCenter = clamp(0.32 + nextRand() * 0.38, 0.3, 0.72);
      t.sweetHalf = clamp(0.145 - Math.min(state.combo, 12) * 0.0035, 0.098, 0.145);
      t.speed = clamp(0.85 + idx * 0.12 + state.combo * 0.045, 0.85, 1.75);

      const label = isPerfect
        ? (overdriveActive ? `SOLAR +${gained}!` : `PERFECT +${gained}`)
        : `SURGE +${gained}`;
      addPopup(t.x, 198, label, isPerfect ? '#fde047' : '#4ade80');
      spawnParticles(t.x, t.hubY, isPerfect ? '#fde047' : '#4ade80', isPerfect ? 16 : 10);

      if (overdriveActive && state.combo === 4) {
        helper.sfx('playWin');
        helper.setStatus('SOLAR OVERDRIVE! Eco-City glowing at 2x+!');
      } else {
        helper.sfx('playPickup');
        helper.setStatus(
          overdriveActive
            ? `Solar Overdrive x${mult}! Combo ${state.combo}`
            : `Clean Surge! Combo x${state.combo}`
        );
      }
    } else {
      state.combo = 0;
      state.overdriveTimer = 0;
      state.strikes += 1;
      state.hitFlash = 0.35;
      state.shakeTimer = 0.25;
      state.cityPower = clamp(state.cityPower - 10, 0, 100);
      t.missTimer = 0.55;
      t.bladeSpeed = 1.2;

      addPopup(t.x, 198, 'MISS!', '#fca5a5');
      spawnParticles(t.x, 232, '#94a3b8', 8);
      helper.sfx('playHit');

      if (state.strikes >= MAX_STRIKES) {
        endGame('GRID OVERLOAD (3 STRIKES)');
      } else {
        helper.setStatus(`Missed gust! ${MAX_STRIKES - state.strikes} strikes left.`);
      }
    }
  }

  function onRawKeyDown(e) {
    if (destroyed || !e) return false;
    if (e.repeat) return false;
    if (e.code === 'Digit1' || e.code === 'Numpad1') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      triggerTurbine(0);
      return true;
    }
    if (e.code === 'Digit2' || e.code === 'Numpad2') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      triggerTurbine(1);
      return true;
    }
    if (e.code === 'Digit3' || e.code === 'Numpad3') {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      triggerTurbine(2);
      return true;
    }
    return false;
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'left') triggerTurbine(0);
    else if (action === 'down') triggerTurbine(1);
    else if (action === 'right') triggerTurbine(2);
    else if (action === 'action') {
      // Trigger whichever turbine is closest to its sweet spot
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < state.turbines.length; i++) {
        const d = Math.abs(state.turbines[i].needle - state.turbines[i].sweetCenter);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      triggerTurbine(bestIdx);
    }
  }

  function onPointerDown(x) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    if (x < 166) triggerTurbine(0);
    else if (x < 314) triggerTurbine(1);
    else triggerTurbine(2);
  }

  function onPointerMove() {}
  function onPointerUp() {}

  function update(dt) {
    if (destroyed) return;
    const step = clamp(dt || 0, 0, 0.05);
    state.time += step;

    for (const c of state.clouds) {
      c.x += c.speed * step;
      if (c.x - c.w > CANVAS_W + 20) c.x = -c.w;
    }

    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - step);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += 90 * step;
      p.life -= step;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 28 * step;
      pop.life -= step;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.gameOver) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);
    if (state.overdriveTimer > 0) {
      state.overdriveTimer = Math.max(0, state.overdriveTimer - step);
    }

    for (const t of state.turbines) {
      if (t.cooldown > 0) t.cooldown = Math.max(0, t.cooldown - step);
      if (t.surgeTimer > 0) t.surgeTimer = Math.max(0, t.surgeTimer - step);
      if (t.missTimer > 0) t.missTimer = Math.max(0, t.missTimer - step);

      t.bladeSpeed = lerp(t.bladeSpeed, 2.2 + (state.overdriveTimer > 0 ? 2.4 : 0), step * 2.8);
      t.bladeAngle += t.bladeSpeed * step;

      t.needle += t.dir * t.speed * step;
      if (t.needle >= 1) {
        t.needle = 1 - (t.needle - 1);
        t.dir = -1;
      } else if (t.needle <= 0) {
        t.needle = -t.needle;
        t.dir = 1;
      }
    }

    if (state.timeLeft <= 0) {
      endGame('SHIFT COMPLETE — ECO-CITY POWERED!');
    }
  }

  function drawSkyAndEcoCity(ctx) {
    const overdrive = state.overdriveTimer > 0;
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      HUD_H,
      0,
      CANVAS_H - FOOTER_H,
      overdrive
        ? [
            [0, '#0284c7'],
            [0.42, '#22d3ee'],
            [0.75, '#bef264'],
            [1, '#dcfce7'],
          ]
        : [
            [0, '#0284c7'],
            [0.46, '#38bdf8'],
            [0.82, '#bae6fd'],
            [1, '#ecfeff'],
          ],
      '#38bdf8'
    );
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Sunburst orb top-right
    const sunX = 418;
    const sunY = 74;
    ctx.save();
    ctx.fillStyle = createRadialGrad(
      ctx,
      sunX,
      sunY,
      4,
      sunX,
      sunY,
      78,
      [
        [0, 'rgba(255, 255, 240, 0.96)'],
        [0.35, 'rgba(254, 240, 138, 0.65)'],
        [1, 'rgba(254, 240, 138, 0)'],
      ],
      'rgba(254, 240, 138, 0.5)'
    );
    ctx.beginPath();
    ctx.arc(sunX, sunY, 78, 0, Math.PI * 2);
    ctx.fill();

    // Solar Overdrive aurora ribbons
    if (overdrive) {
      ctx.globalAlpha = 0.28 + Math.sin(state.time * 6) * 0.08;
      ctx.fillStyle = createLinearGrad(
        ctx,
        0,
        55,
        CANVAS_W,
        140,
        [
          [0, '#4ade80'],
          [0.5, '#fde047'],
          [1, '#38bdf8'],
        ],
        '#4ade80'
      );
      ctx.beginPath();
      ctx.moveTo(0, 96);
      ctx.quadraticCurveTo(160, 48 + Math.sin(state.time * 3) * 14, 320, 88);
      ctx.quadraticCurveTo(410, 112, CANVAS_W, 66);
      ctx.lineTo(CANVAS_W, 118);
      ctx.lineTo(0, 128);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Glossy clouds
    ctx.save();
    for (const c of state.clouds) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 14, 0, Math.PI * 2);
      ctx.arc(c.x + c.w * 0.26, c.y - 6, 18, 0, Math.PI * 2);
      ctx.arc(c.x + c.w * 0.55, c.y - 2, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Eco-City Skyline behind hills
    const buildings = [
      { x: 24, w: 32, h: 68 },
      { x: 60, w: 26, h: 88 },
      { x: 146, w: 34, h: 78 },
      { x: 184, w: 28, h: 98 },
      { x: 294, w: 36, h: 86 },
      { x: 334, w: 24, h: 72 },
      { x: 422, w: 34, h: 92 },
    ];
    const litRatio = state.overdriveTimer > 0 ? 1 : state.cityPower / 100;
    const litCount = Math.round(buildings.length * litRatio);

    ctx.save();
    buildings.forEach((b, idx) => {
      const topY = 236 - b.h;
      const isLit = idx < litCount;
      pathRoundedRect(ctx, b.x, topY, b.w, b.h, 5);
      ctx.fillStyle = isLit ? 'rgba(224, 242, 254, 0.88)' : 'rgba(148, 197, 224, 0.65)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Spire
      ctx.fillStyle = isLit ? '#22c55e' : '#bae6fd';
      ctx.fillRect(b.x + b.w / 2 - 1, topY - 8, 2, 8);

      // Lit glass windows
      const rows = Math.floor((b.h - 14) / 11);
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = isLit
          ? (state.overdriveTimer > 0 ? '#fde047' : '#34d399')
          : 'rgba(186, 230, 253, 0.55)';
        ctx.fillRect(b.x + 5, topY + 8 + r * 11, b.w - 10, 5);
      }
    });
    ctx.restore();

    // Rolling sunlit emerald hills
    ctx.save();
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      208,
      0,
      CANVAS_H,
      [
        [0, '#4ade80'],
        [0.5, '#22c55e'],
        [1, '#15803d'],
      ],
      '#22c55e'
    );
    ctx.beginPath();
    ctx.moveTo(0, 238);
    ctx.quadraticCurveTo(120, 206, 240, 226);
    ctx.quadraticCurveTo(360, 246, CANVAS_W, 214);
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.lineTo(0, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    // Foreground glossy hill highlight
    ctx.fillStyle = 'rgba(190, 242, 100, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 252);
    ctx.quadraticCurveTo(160, 232, 310, 256);
    ctx.quadraticCurveTo(400, 270, CANVAS_W, 246);
    ctx.lineTo(CANVAS_W, 268);
    ctx.lineTo(0, 272);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTurbineAndMeter(ctx, t) {
    const baseY = 228;
    const x = t.x;

    // Sleek tapered white turbine tower
    ctx.save();
    ctx.fillStyle = createLinearGrad(
      ctx,
      x - 7,
      t.hubY,
      x + 7,
      baseY,
      [
        [0, '#ffffff'],
        [0.55, '#e0f2fe'],
        [1, '#94a3b8'],
      ],
      '#f8fafc'
    );
    ctx.beginPath();
    ctx.moveTo(x - 3.5, t.hubY);
    ctx.lineTo(x + 3.5, t.hubY);
    ctx.lineTo(x + 7.5, baseY);
    ctx.lineTo(x - 7.5, baseY);
    ctx.closePath();
    ctx.fill();

    // Surge halo behind hub
    if (t.surgeTimer > 0 || state.overdriveTimer > 0) {
      const glowR = 32 + (t.surgeTimer > 0 ? t.surgeTimer * 18 : 6);
      ctx.fillStyle = createRadialGrad(
        ctx,
        x,
        t.hubY,
        4,
        x,
        t.hubY,
        glowR,
        [
          [0, 'rgba(74, 222, 128, 0.75)'],
          [1, 'rgba(74, 222, 128, 0)'],
        ],
        'rgba(74, 222, 128, 0.3)'
      );
      ctx.beginPath();
      ctx.arc(x, t.hubY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3 spinning aerodynamic white blades
    ctx.save();
    ctx.translate(x, t.hubY);
    ctx.rotate(t.bladeAngle);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2.2, 0);
      ctx.quadraticCurveTo(-5, -24, 0, -48);
      ctx.quadraticCurveTo(4.2, -22, 2.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Hub cap
    ctx.beginPath();
    ctx.arc(x, t.hubY, 7, 0, Math.PI * 2);
    ctx.fillStyle = t.missTimer > 0 ? '#f87171' : (t.surgeTimer > 0 ? '#4ade80' : '#38bdf8');
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Gust Meter Glass Track
    const mw = 84;
    const mh = 66;
    const mx = x - mw / 2;
    const my = 238;
    const border = t.surgeTimer > 0
      ? '#4ade80'
      : t.missTimer > 0
        ? '#f87171'
        : 'rgba(255, 255, 255, 0.86)';
    drawGlassPanel(ctx, mx, my, mw, mh, 12, 0.48, border);

    // Track bar inside meter
    const trackX = mx + 11;
    const trackY = my + 16;
    const trackW = mw - 22;
    const trackH = 18;
    pathRoundedRect(ctx, trackX, trackY, trackW, trackH, 9);
    ctx.fillStyle = 'rgba(12, 74, 110, 0.52)';
    ctx.fill();

    // Glowing emerald sweet spot
    const sweetLeft = clamp(t.sweetCenter - t.sweetHalf, 0, 1);
    const sweetRight = clamp(t.sweetCenter + t.sweetHalf, 0, 1);
    const sx = trackX + sweetLeft * trackW;
    const sw = (sweetRight - sweetLeft) * trackW;
    pathRoundedRect(ctx, sx, trackY + 1, Math.max(6, sw), trackH - 2, 6);
    ctx.fillStyle = createLinearGrad(
      ctx,
      sx,
      trackY,
      sx,
      trackY + trackH,
      [
        [0, '#bbf7d0'],
        [0.5, '#22c55e'],
        [1, '#15803d'],
      ],
      '#22c55e'
    );
    ctx.fill();

    // Perfect core marker
    const px = trackX + t.sweetCenter * trackW;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(px - 1.5, trackY + 2, 3, trackH - 4);

    // Needle slider
    const nx = trackX + t.needle * trackW;
    pathRoundedRect(ctx, nx - 3.5, trackY - 3, 7, trackH + 6, 3.5);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0284c7';
    ctx.stroke();

    // Key prompt pill
    drawText(ctx, TURBINE_KEY_LABELS[t.index], x, my + 43, {
      color: '#0c4a6e',
      shadow: 'rgba(255, 255, 255, 0.85)',
      size: 11,
      align: 'center',
    });
    ctx.restore();
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    const shakeX = state.shakeTimer > 0 ? Math.sin(state.time * 70) * 4 : 0;
    const shakeY = state.shakeTimer > 0 ? Math.cos(state.time * 62) * 3 : 0;

    ctx.save();
    if (shakeX !== 0 || shakeY !== 0) {
      ctx.translate(shakeX, shakeY);
    }

    drawSkyAndEcoCity(ctx);
    for (const t of state.turbines) {
      drawTurbineAndMeter(ctx, t);
    }

    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        shadow: 'rgba(8, 47, 73, 0.85)',
        size: 12,
        align: 'center',
      });
      ctx.restore();
    }

    if (state.hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(state.hitFlash * 0.45).toFixed(3)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    const mult = state.overdriveTimer > 0 ? 2 + Math.min(3, Math.floor(Math.max(0, state.combo - 4) / 2)) : 1;
    const centerHud = state.overdriveTimer > 0
      ? `SOLAR x${mult}  |  CITY ${Math.round(state.cityPower)}%`
      : `COMBO x${state.combo}  |  STRIKES ${state.strikes}/${MAX_STRIKES}`;
    drawHudBar(
      ctx,
      `SCORE ${state.score}`,
      centerHud,
      `TIME ${Math.ceil(state.timeLeft)}s`
    );
    drawFooterBar(ctx, AERO_EXTRA_GAMES_META.turbineBoost.controlsHint);

    if (state.gameOver) {
      drawGameOverOverlay(
        ctx,
        'ECO-GRID REPORT',
        state.score,
        helper.getBest(),
        `${state.endReason}  |  MAX COMBO x${state.maxCombo}`,
        '#22c55e'
      );
    }

    ctx.restore();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.turbines.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
    state.clouds.length = 0;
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
// 2. AQUA KOI GLIDE (koiStream)
// ---------------------------------------------------------------------------

function createKoiStreamGame(api) {
  const helper = makeApiHelpers(api);
  const PLAY_TOP = HUD_H + 6;
  const PLAY_BOTTOM = CANVAS_H - FOOTER_H - 12;
  const KOI_X = 114;
  const GRAVITY = 560;
  const FLAP_VY = -220;
  const MAX_HEARTS = 3;

  let destroyed = false;
  let rng = 0x7015a3f1;

  const state = {
    time: 0,
    score: 0,
    hearts: MAX_HEARTS,
    streak: 0,
    bestStreak: 0,
    koiY: 180,
    koiVy: 0,
    invulnTimer: 0,
    sunBoostTimer: 0,
    hitFlash: 0,
    shakeTimer: 0,
    spawnArchTimer: 1.0,
    spawnCubeTimer: 1.4,
    gameOver: false,
    rings: [],
    arches: [],
    cubes: [],
    bubbles: [],
    particles: [],
    popups: [],
  };

  function nextRand() {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  }

  function spawnBubbleBurst(x, y, count = 5, color = '#e0f2fe') {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x: x + (nextRand() - 0.5) * 12,
        y: y + (nextRand() - 0.5) * 10,
        vx: -40 - nextRand() * 60,
        vy: -20 - nextRand() * 45,
        r: 2 + nextRand() * 3.5,
        life: 0.45 + nextRand() * 0.35,
        maxLife: 0.8,
        color,
      });
    }
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function initAmbientBubbles() {
    state.bubbles = [];
    for (let i = 0; i < 16; i++) {
      state.bubbles.push({
        x: nextRand() * CANVAS_W,
        y: PLAY_TOP + nextRand() * (PLAY_BOTTOM - PLAY_TOP),
        r: 2 + nextRand() * 3.5,
        vy: 16 + nextRand() * 24,
        vx: -18 - nextRand() * 20,
      });
    }
  }

  function spawnArchAndRing() {
    const gapY = PLAY_TOP + 62 + nextRand() * (PLAY_BOTTOM - PLAY_TOP - 124);
    const gapH = 92;
    state.arches.push({
      x: CANVAS_W + 46,
      gapY,
      gapH,
      passed: false,
    });
    state.rings.push({
      x: CANVAS_W + 46 + (nextRand() > 0.5 ? 0 : 72),
      y: clamp(gapY + (nextRand() - 0.5) * 28, PLAY_TOP + 34, PLAY_BOTTOM - 34),
      r: 22,
      collected: false,
      phase: nextRand() * Math.PI * 2,
    });
  }

  function spawnGlitchCube() {
    const speedScale = 1 + Math.min(0.65, state.score / 1200);
    state.cubes.push({
      x: CANVAS_W + 30,
      y: PLAY_TOP + 30 + nextRand() * (PLAY_BOTTOM - PLAY_TOP - 60),
      size: 24 + nextRand() * 8,
      vx: -(138 + nextRand() * 44) * speedScale,
      bobAmp: 12 + nextRand() * 18,
      bobFreq: 2 + nextRand() * 2,
      phase: nextRand() * Math.PI * 2,
      rot: nextRand() * Math.PI,
    });
  }

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.score = 0;
    state.hearts = MAX_HEARTS;
    state.streak = 0;
    state.bestStreak = 0;
    state.koiY = 180;
    state.koiVy = 0;
    state.invulnTimer = 0;
    state.sunBoostTimer = 0;
    state.hitFlash = 0;
    state.shakeTimer = 0;
    state.spawnArchTimer = 0.7;
    state.spawnCubeTimer = 1.3;
    state.gameOver = false;
    state.rings = [];
    state.arches = [];
    state.cubes = [];
    state.particles = [];
    state.popups = [];
    initAmbientBubbles();
    // Seed one inviting opening ring
    state.rings.push({
      x: 330,
      y: 174,
      r: 22,
      collected: false,
      phase: 0,
    });
    helper.setScore(0);
    helper.setStatus('Tap SPACE / UP / CLICK to glide through bubble rings!');
  }

  function swimUp() {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    state.koiVy = FLAP_VY;
    spawnBubbleBurst(KOI_X - 16, state.koiY + 4, 4, '#bae6fd');
    helper.sfx('playJump');
  }

  function onRawKeyDown(e) {
    if (destroyed || !e) return false;
    return false;
  }

  function onAction(action) {
    if (destroyed) return;
    if (action === 'action' || action === 'up') {
      swimUp();
    } else if (action === 'down' && !state.gameOver) {
      state.koiVy = Math.min(260, state.koiVy + 110);
    }
  }

  function onPointerDown() {
    if (destroyed) return;
    swimUp();
  }

  function onPointerMove() {}
  function onPointerUp() {}

  function update(dt, held) {
    if (destroyed) return;
    const step = clamp(dt || 0, 0, 0.05);
    state.time += step;

    for (const b of state.bubbles) {
      b.x += b.vx * step;
      b.y -= b.vy * step;
      if (b.y < PLAY_TOP) {
        b.y = PLAY_BOTTOM;
        b.x = nextRand() * CANVAS_W;
      }
      if (b.x < -10) b.x = CANVAS_W + 10;
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.life -= step;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 26 * step;
      pop.life -= step;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - step);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);

    if (state.gameOver) return;

    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - step);
    if (state.sunBoostTimer > 0) state.sunBoostTimer = Math.max(0, state.sunBoostTimer - step);

    // Physics
    const diveAssist = held && held.down ? 160 : 0;
    state.koiVy += (GRAVITY + diveAssist) * step;
    state.koiVy = clamp(state.koiVy, -270, 270);
    state.koiY += state.koiVy * step;

    if (state.koiY < PLAY_TOP + 12) {
      state.koiY = PLAY_TOP + 12;
      state.koiVy = Math.max(0, state.koiVy * 0.25);
    } else if (state.koiY > PLAY_BOTTOM - 12) {
      state.koiY = PLAY_BOTTOM - 12;
      state.koiVy = Math.min(0, -85);
    }

    const scrollSpeed = 128 + Math.min(58, state.score / 25);

    state.spawnArchTimer -= step;
    if (state.spawnArchTimer <= 0) {
      spawnArchAndRing();
      state.spawnArchTimer = 2.15 + nextRand() * 0.65;
    }

    state.spawnCubeTimer -= step;
    if (state.spawnCubeTimer <= 0) {
      spawnGlitchCube();
      state.spawnCubeTimer = Math.max(0.85, 1.75 - Math.min(0.65, state.score / 1800)) + nextRand() * 0.45;
    }

    // Update sunlit caustic arches
    for (let i = state.arches.length - 1; i >= 0; i--) {
      const a = state.arches[i];
      a.x -= scrollSpeed * step;
      if (!a.passed && a.x < KOI_X) {
        a.passed = true;
        if (Math.abs(state.koiY - a.gapY) <= a.gapH * 0.52) {
          state.score = helper.setScore(state.score + 15);
          state.sunBoostTimer = 1.4;
          addPopup(KOI_X + 14, state.koiY - 22, 'CAUSTIC +15', '#fde047');
          helper.sfx('playBlip');
        }
      }
      if (a.x < -60) state.arches.splice(i, 1);
    }

    // Update cyan bubble rings (+30)
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const r = state.rings[i];
      r.x -= scrollSpeed * step;
      r.phase += step * 3;
      const dx = r.x - KOI_X;
      const dy = r.y - state.koiY;
      if (!r.collected && dx * dx + dy * dy <= (r.r + 14) * (r.r + 14)) {
        r.collected = true;
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        const bonus = Math.min(30, (state.streak - 1) * 5);
        const gained = 30 + bonus;
        state.score = helper.setScore(state.score + gained);
        spawnBubbleBurst(r.x, r.y, 10, '#67e8f9');
        addPopup(r.x, r.y - 16, `+${gained} RING!`, '#67e8f9');
        helper.sfx('playPickup');
        helper.setStatus(`Aqua Ring +${gained}! Streak x${state.streak}`);
      } else if (!r.collected && r.x < KOI_X - 36) {
        state.streak = 0;
        r.collected = true;
      }
      if (r.x < -40 || r.collected) {
        if (r.collected) state.rings.splice(i, 1);
      }
    }

    // Update gray Static Glitch Cubes
    for (let i = state.cubes.length - 1; i >= 0; i--) {
      const c = state.cubes[i];
      c.x += c.vx * step;
      c.rot += step * 2.2;
      const cy = clamp(c.y + Math.sin(state.time * c.bobFreq + c.phase) * c.bobAmp, PLAY_TOP + 16, PLAY_BOTTOM - 16);
      const half = c.size * 0.46;

      if (state.invulnTimer <= 0 && Math.abs(c.x - KOI_X) < half + 14 && Math.abs(cy - state.koiY) < half + 10) {
        state.hearts -= 1;
        state.streak = 0;
        state.invulnTimer = 1.25;
        state.hitFlash = 0.38;
        state.shakeTimer = 0.28;
        spawnBubbleBurst(KOI_X, state.koiY, 10, '#94a3b8');
        addPopup(KOI_X, state.koiY - 20, 'GLITCH HIT!', '#fca5a5');
        state.cubes.splice(i, 1);
        helper.sfx('playHit');

        if (state.hearts <= 0) {
          state.gameOver = true;
          helper.sfx('playGameOver');
          helper.setStatus(`Reef run ended! Score: ${state.score}`);
          return;
        }
        helper.setStatus(`Glitch Cube hit! ${state.hearts} hearts left.`);
        continue;
      }

      if (c.x < -40) state.cubes.splice(i, 1);
    }
  }

  function drawReefBackground(ctx) {
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      HUD_H,
      0,
      CANVAS_H - FOOTER_H,
      [
        [0, '#cffafe'],
        [0.18, '#22d3ee'],
        [0.58, '#0284c7'],
        [1, '#0c4a6e'],
      ],
      '#0284c7'
    );
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Sunlit caustic shafts from top surface
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const rx = 50 + i * 98 + Math.sin(state.time * 0.9 + i) * 14;
      ctx.fillStyle = createLinearGrad(
        ctx,
        rx,
        HUD_H,
        rx + 42,
        PLAY_BOTTOM,
        [
          [0, 'rgba(255, 255, 255, 0.28)'],
          [0.65, 'rgba(165, 243, 252, 0.1)'],
          [1, 'rgba(165, 243, 252, 0)'],
        ],
        'rgba(255, 255, 255, 0.12)'
      );
      ctx.beginPath();
      ctx.moveTo(rx - 14, HUD_H);
      ctx.lineTo(rx + 20, HUD_H);
      ctx.lineTo(rx + 66, PLAY_BOTTOM);
      ctx.lineTo(rx + 8, PLAY_BOTTOM);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sand & coral reef floor
    ctx.save();
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      PLAY_BOTTOM - 10,
      0,
      CANVAS_H,
      [
        [0, '#67e8f9'],
        [0.45, '#0ea5e9'],
        [1, '#075985'],
      ],
      '#0ea5e9'
    );
    ctx.beginPath();
    ctx.moveTo(0, PLAY_BOTTOM);
    ctx.quadraticCurveTo(130, PLAY_BOTTOM - 12, 260, PLAY_BOTTOM + 2);
    ctx.quadraticCurveTo(380, PLAY_BOTTOM + 12, CANVAS_W, PLAY_BOTTOM - 6);
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.lineTo(0, CANVAS_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Ambient bubbles
    ctx.save();
    for (const b of state.bubbles) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCausticArch(ctx, a) {
    const topEnd = a.gapY - a.gapH / 2;
    const botStart = a.gapY + a.gapH / 2;
    ctx.save();
    // Upper & lower shimmering light pillars defining the caustic arch gate
    ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
    ctx.fillRect(a.x - 10, PLAY_TOP, 20, Math.max(0, topEnd - PLAY_TOP));
    ctx.fillRect(a.x - 10, botStart, 20, Math.max(0, PLAY_BOTTOM - botStart));

    // Glowing arch portal rim through the center
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(a.x, a.gapY, a.gapH * 0.48, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  function drawBubbleRing(ctx, r) {
    ctx.save();
    const pulse = 1 + Math.sin(r.phase) * 0.06;
    const rad = r.r * pulse;
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad - 1, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.stroke();

    ctx.fillStyle = 'rgba(103, 232, 249, 0.16)';
    ctx.beginPath();
    ctx.arc(r.x, r.y, rad - 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGlitchCube(ctx, c) {
    const cy = clamp(c.y + Math.sin(state.time * c.bobFreq + c.phase) * c.bobAmp, PLAY_TOP + 16, PLAY_BOTTOM - 16);
    const half = c.size / 2;
    ctx.save();
    ctx.translate(c.x, cy);
    ctx.rotate(Math.sin(c.rot) * 0.16);

    ctx.fillStyle = '#475569';
    ctx.fillRect(-half, -half, c.size, c.size);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(-half, -half, c.size, c.size);

    // Flat static glitch bars
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-half + 3, -4, c.size - 6, 3);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-half + 5, 4, c.size - 10, 4);
    ctx.restore();
  }

  function drawKoi(ctx) {
    if (state.invulnTimer > 0 && Math.floor(state.time * 16) % 2 === 0) return;
    const tilt = clamp(state.koiVy / 340, -0.55, 0.55);
    const wag = Math.sin(state.time * 14) * 5;

    ctx.save();
    ctx.translate(KOI_X, state.koiY);
    ctx.rotate(tilt);

    if (state.sunBoostTimer > 0) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flowing tail fin
    ctx.fillStyle = 'rgba(254, 215, 170, 0.88)';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-24, -10 + wag, -29, -12 + wag);
    ctx.quadraticCurveTo(-22, 0, -29, 12 + wag);
    ctx.quadraticCurveTo(-24, 10 + wag, -14, 0);
    ctx.fill();

    // Sleek glossy orange koi body
    ctx.fillStyle = createLinearGrad(
      ctx,
      -16,
      -10,
      18,
      10,
      [
        [0, '#ea580c'],
        [0.45, '#fb923c'],
        [1, '#fed7aa'],
      ],
      '#f97316'
    );
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.quadraticCurveTo(10, -12, -14, -4);
    ctx.lineTo(-14, 4);
    ctx.quadraticCurveTo(10, 12, 18, 0);
    ctx.closePath();
    ctx.fill();

    // White koi patch + specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.arc(-2, -3, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(4, -8, 12, -3);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(11, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(11.6, -2.6, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    const shakeX = state.shakeTimer > 0 ? Math.sin(state.time * 68) * 4 : 0;
    const shakeY = state.shakeTimer > 0 ? Math.cos(state.time * 58) * 3 : 0;

    ctx.save();
    if (shakeX !== 0 || shakeY !== 0) {
      ctx.translate(shakeX, shakeY);
    }

    drawReefBackground(ctx);
    for (const a of state.arches) drawCausticArch(ctx, a);
    for (const r of state.rings) drawBubbleRing(ctx, r);
    for (const c of state.cubes) drawGlitchCube(ctx, c);
    drawKoi(ctx);

    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        shadow: 'rgba(8, 47, 73, 0.85)',
        size: 11,
        align: 'center',
      });
      ctx.restore();
    }

    if (state.hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(state.hitFlash * 0.42).toFixed(3)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    drawHudBar(
      ctx,
      `SCORE ${state.score}`,
      `RING STREAK x${state.streak}`,
      `HEARTS ${'♥'.repeat(Math.max(0, state.hearts))}${'♡'.repeat(Math.max(0, MAX_HEARTS - state.hearts))}`
    );
    drawFooterBar(ctx, AERO_EXTRA_GAMES_META.koiStream.controlsHint);

    if (state.gameOver) {
      drawGameOverOverlay(
        ctx,
        'REEF GLIDE COMPLETE',
        state.score,
        helper.getBest(),
        `BEST RING STREAK x${state.bestStreak}`,
        '#06b6d4'
      );
    }

    ctx.restore();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.rings.length = 0;
    state.arches.length = 0;
    state.cubes.length = 0;
    state.bubbles.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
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
// 3. GLASS PRISM MATCH-3 (prismMatch)
// ---------------------------------------------------------------------------

function createPrismMatchGame(api) {
  const helper = makeApiHelpers(api);
  const GRID_SIZE = 6;
  const CELL_SIZE = 44;
  const BOARD_X = 180;
  const BOARD_Y = 52;
  const BOARD_PX = GRID_SIZE * CELL_SIZE;
  const GAME_DURATION = 60;

  const ORBS = [
    { id: 'aqua', name: 'Aqua', light: '#e0f2fe', mid: '#0ea5e9', dark: '#0369a1' },
    { id: 'lime', name: 'Lime', light: '#dcfce7', mid: '#22c55e', dark: '#15803d' },
    { id: 'sun', name: 'Sun', light: '#fef9c3', mid: '#eab308', dark: '#a16207' },
    { id: 'coral', name: 'Coral', light: '#ffe4e6', mid: '#f43f5e', dark: '#be123c' },
    { id: 'prism', name: 'Prism', light: '#fae8ff', mid: '#a855f7', dark: '#6b21a8' },
  ];

  let destroyed = false;
  let rng = 0x39a1d04b;

  const state = {
    time: 0,
    timeLeft: GAME_DURATION,
    score: 0,
    chain: 0,
    maxChain: 0,
    matchesCleared: 0,
    phase: 'idle', // 'idle' | 'swapping' | 'reverting' | 'clearing' | 'falling'
    phaseTimer: 0,
    phaseDur: 0.14,
    grid: [],
    selected: null,
    cursorR: 2,
    cursorC: 2,
    swapA: null,
    swapB: null,
    matchedSet: [],
    dragStart: null,
    bannerText: '',
    bannerTimer: 0,
    particles: [],
    popups: [],
    gameOver: false,
  };

  function nextRand() {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  }

  function makeCell(type) {
    return { type, fallOffset: 0 };
  }

  function findMatchesOnGrid(grid) {
    const marked = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
    let count = 0;

    // Horizontal runs
    for (let r = 0; r < GRID_SIZE; r++) {
      let c = 0;
      while (c < GRID_SIZE) {
        const t = grid[r][c] ? grid[r][c].type : -1;
        let end = c + 1;
        while (t >= 0 && end < GRID_SIZE && grid[r][end] && grid[r][end].type === t) {
          end += 1;
        }
        if (t >= 0 && end - c >= 3) {
          for (let k = c; k < end; k++) marked[r][k] = true;
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < GRID_SIZE; c++) {
      let r = 0;
      while (r < GRID_SIZE) {
        const t = grid[r][c] ? grid[r][c].type : -1;
        let end = r + 1;
        while (t >= 0 && end < GRID_SIZE && grid[end][c] && grid[end][c].type === t) {
          end += 1;
        }
        if (t >= 0 && end - r >= 3) {
          for (let k = r; k < end; k++) marked[k][c] = true;
        }
        r = end;
      }
    }

    const list = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (marked[r][c]) {
          list.push({ r, c });
          count += 1;
        }
      }
    }
    return { list, count };
  }

  function hasValidMove(grid) {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cur = grid[r][c];
        if (!cur) continue;
        // Try swap right
        if (c + 1 < GRID_SIZE && grid[r][c + 1] && grid[r][c + 1].type !== cur.type) {
          const right = grid[r][c + 1];
          grid[r][c] = right;
          grid[r][c + 1] = cur;
          const ok = findMatchesOnGrid(grid).count > 0;
          grid[r][c] = cur;
          grid[r][c + 1] = right;
          if (ok) return true;
        }
        // Try swap down
        if (r + 1 < GRID_SIZE && grid[r + 1][c] && grid[r + 1][c].type !== cur.type) {
          const down = grid[r + 1][c];
          grid[r][c] = down;
          grid[r + 1][c] = cur;
          const ok = findMatchesOnGrid(grid).count > 0;
          grid[r][c] = cur;
          grid[r + 1][c] = down;
          if (ok) return true;
        }
      }
    }
    return false;
  }

  function generateValidBoard() {
    for (let attempt = 0; attempt < 60; attempt++) {
      const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const forbidden = new Set();
          if (c >= 2 && grid[r][c - 1].type === grid[r][c - 2].type) {
            forbidden.add(grid[r][c - 1].type);
          }
          if (r >= 2 && grid[r - 1][c].type === grid[r - 2][c].type) {
            forbidden.add(grid[r - 1][c].type);
          }
          const choices = [];
          for (let t = 0; t < ORBS.length; t++) {
            if (!forbidden.has(t)) choices.push(t);
          }
          const pick = choices[Math.floor(nextRand() * choices.length)];
          grid[r][c] = makeCell(pick);
        }
      }
      if (findMatchesOnGrid(grid).count === 0 && hasValidMove(grid)) {
        return grid;
      }
    }
    // Deterministic fallback board guaranteed valid move & zero pre-matches
    const fallback = Array.from({ length: GRID_SIZE }, (_, r) =>
      Array.from({ length: GRID_SIZE }, (__, c) => makeCell((r * 2 + c) % ORBS.length))
    );
    fallback[0][0] = makeCell(0);
    fallback[0][1] = makeCell(0);
    fallback[0][2] = makeCell(1);
    fallback[1][2] = makeCell(0);
    return fallback;
  }

  function spawnOrbParticles(r, c, orbType) {
    const cx = BOARD_X + c * CELL_SIZE + CELL_SIZE / 2;
    const cy = BOARD_Y + r * CELL_SIZE + CELL_SIZE / 2;
    const color = ORBS[orbType] ? ORBS[orbType].light : '#ffffff';
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + nextRand() * 0.5;
      const spd = 35 + nextRand() * 65;
      state.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.5 + nextRand() * 2.5,
        life: 0.35 + nextRand() * 0.25,
        maxLife: 0.6,
        color,
      });
    }
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, text, color, life: 0.8, maxLife: 0.8 });
  }

  function reset() {
    if (destroyed) return;
    state.time = 0;
    state.timeLeft = GAME_DURATION;
    state.score = 0;
    state.chain = 0;
    state.maxChain = 0;
    state.matchesCleared = 0;
    state.phase = 'idle';
    state.phaseTimer = 0;
    state.selected = null;
    state.cursorR = 2;
    state.cursorC = 2;
    state.swapA = null;
    state.swapB = null;
    state.matchedSet = [];
    state.dragStart = null;
    state.bannerText = '';
    state.bannerTimer = 0;
    state.particles = [];
    state.popups = [];
    state.gameOver = false;
    state.grid = generateValidBoard();
    helper.setScore(0);
    helper.setStatus('Match 3+ glossy orbs before 60s expires!');
  }

  function startClearing(matches) {
    state.chain += 1;
    state.maxChain = Math.max(state.maxChain, state.chain);
    state.matchedSet = matches.list;
    state.phase = 'clearing';
    state.phaseDur = 0.18;
    state.phaseTimer = 0;

    const gained = matches.count * 25 * state.chain + (matches.count >= 4 ? (matches.count - 3) * 40 : 0);
    state.score = helper.setScore(state.score + gained);
    state.matchesCleared += matches.count;

    // Average popup location
    let sx = 0;
    let sy = 0;
    for (const m of matches.list) {
      sx += BOARD_X + m.c * CELL_SIZE + CELL_SIZE / 2;
      sy += BOARD_Y + m.r * CELL_SIZE + CELL_SIZE / 2;
      const cell = state.grid[m.r][m.c];
      if (cell) spawnOrbParticles(m.r, m.c, cell.type);
    }
    const n = Math.max(1, matches.list.length);
    const label = state.chain > 1 ? `CHAIN x${state.chain} +${gained}!` : `+${gained}`;
    addPopup(sx / n, sy / n - 8, label, state.chain > 1 ? '#fde047' : '#ffffff');

    if (state.chain > 1) {
      helper.sfx('playWin');
      helper.setStatus(`Prism Cascade x${state.chain}! +${gained}`);
    } else {
      helper.sfx('playPickup');
      helper.setStatus(`Matched ${matches.count} orbs! +${gained}`);
    }
  }

  function applyGravityAndRefill() {
    for (let c = 0; c < GRID_SIZE; c++) {
      let writeR = GRID_SIZE - 1;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (state.grid[r][c]) {
          const cell = state.grid[r][c];
          const dropRows = writeR - r;
          cell.fallOffset = dropRows * CELL_SIZE;
          state.grid[writeR][c] = cell;
          if (writeR !== r) state.grid[r][c] = null;
          writeR -= 1;
        }
      }
      let spawnIdx = 1;
      for (let r = writeR; r >= 0; r--) {
        const type = Math.floor(nextRand() * ORBS.length);
        state.grid[r][c] = {
          type,
          fallOffset: (writeR + 1 + (spawnIdx - 1) * 0.25) * CELL_SIZE,
        };
        spawnIdx += 1;
      }
    }
    state.phase = 'falling';
    state.phaseDur = 0.18;
    state.phaseTimer = 0;
  }

  function trySwap(a, b) {
    if (state.phase !== 'idle' || state.gameOver) return;
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;
    state.selected = null;
    state.swapA = { r: a.r, c: a.c };
    state.swapB = { r: b.r, c: b.c };
    state.chain = 0;
    state.phase = 'swapping';
    state.phaseDur = 0.13;
    state.phaseTimer = 0;
  }

  function commitSwap(a, b) {
    const tmp = state.grid[a.r][a.c];
    state.grid[a.r][a.c] = state.grid[b.r][b.c];
    state.grid[b.r][b.c] = tmp;
  }

  function boardCoordFromPoint(x, y) {
    if (x < BOARD_X || x >= BOARD_X + BOARD_PX || y < BOARD_Y || y >= BOARD_Y + BOARD_PX) {
      return null;
    }
    return {
      r: clamp(Math.floor((y - BOARD_Y) / CELL_SIZE), 0, GRID_SIZE - 1),
      c: clamp(Math.floor((x - BOARD_X) / CELL_SIZE), 0, GRID_SIZE - 1),
    };
  }

  function selectCell(r, c) {
    if (state.phase !== 'idle' || state.gameOver) return;
    state.cursorR = r;
    state.cursorC = c;
    if (!state.selected) {
      state.selected = { r, c };
      helper.sfx('playBlip');
      return;
    }
    if (state.selected.r === r && state.selected.c === c) {
      state.selected = null;
      return;
    }
    if (Math.abs(state.selected.r - r) + Math.abs(state.selected.c - c) === 1) {
      trySwap(state.selected, { r, c });
    } else {
      state.selected = { r, c };
      helper.sfx('playBlip');
    }
  }

  function onRawKeyDown() {
    return false;
  }

  function onAction(action) {
    if (destroyed) return;
    if (state.gameOver) {
      if (action === 'action') reset();
      return;
    }
    if (action === 'left') state.cursorC = (state.cursorC + GRID_SIZE - 1) % GRID_SIZE;
    else if (action === 'right') state.cursorC = (state.cursorC + 1) % GRID_SIZE;
    else if (action === 'up') state.cursorR = (state.cursorR + GRID_SIZE - 1) % GRID_SIZE;
    else if (action === 'down') state.cursorR = (state.cursorR + 1) % GRID_SIZE;
    else if (action === 'action') {
      selectCell(state.cursorR, state.cursorC);
    }
  }

  function onPointerDown(x, y) {
    if (destroyed) return;
    if (state.gameOver) {
      reset();
      return;
    }
    const cell = boardCoordFromPoint(x, y);
    if (!cell) {
      state.selected = null;
      return;
    }
    state.dragStart = { x, y, r: cell.r, c: cell.c };
    selectCell(cell.r, cell.c);
  }

  function onPointerMove(x, y) {
    if (destroyed || state.gameOver || !state.dragStart || state.phase !== 'idle') return;
    const dx = x - state.dragStart.x;
    const dy = y - state.dragStart.y;
    if (Math.abs(dx) < 16 && Math.abs(dy) < 16) return;

    let nr = state.dragStart.r;
    let nc = state.dragStart.c;
    if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
    else nr += dy > 0 ? 1 : -1;

    const startCell = { r: state.dragStart.r, c: state.dragStart.c };
    state.dragStart = null;
    if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
      trySwap(startCell, { r: nr, c: nc });
    }
  }

  function onPointerUp() {
    state.dragStart = null;
  }

  function update(dt) {
    if (destroyed) return;
    const step = clamp(dt || 0, 0, 0.05);
    state.time += step;

    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - step);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.life -= step;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 24 * step;
      pop.life -= step;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    if (state.gameOver) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);

    if (state.phase !== 'idle') {
      state.phaseTimer += step;
      const t = clamp(state.phaseTimer / state.phaseDur, 0, 1);

      if (state.phase === 'swapping' && t >= 1) {
        commitSwap(state.swapA, state.swapB);
        const matches = findMatchesOnGrid(state.grid);
        if (matches.count > 0) {
          startClearing(matches);
        } else {
          state.phase = 'reverting';
          state.phaseDur = 0.13;
          state.phaseTimer = 0;
          helper.sfx('playBlip');
        }
      } else if (state.phase === 'reverting' && t >= 1) {
        commitSwap(state.swapA, state.swapB);
        state.swapA = null;
        state.swapB = null;
        state.phase = 'idle';
      } else if (state.phase === 'clearing' && t >= 1) {
        for (const m of state.matchedSet) {
          state.grid[m.r][m.c] = null;
        }
        state.matchedSet = [];
        applyGravityAndRefill();
      } else if (state.phase === 'falling') {
        if (t >= 1) {
          for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
              if (state.grid[r][c]) state.grid[r][c].fallOffset = 0;
            }
          }
          const cascade = findMatchesOnGrid(state.grid);
          if (cascade.count > 0) {
            startClearing(cascade);
          } else {
            state.phase = 'idle';
            state.swapA = null;
            state.swapB = null;
            if (!hasValidMove(state.grid)) {
              state.grid = generateValidBoard();
              state.bannerText = 'PRISM RESHUFFLE!';
              state.bannerTimer = 1.2;
            }
          }
        }
      }
    }

    if (state.timeLeft <= 0 && !state.gameOver) {
      state.gameOver = true;
      helper.sfx('playGameOver');
      helper.setStatus(`Time up! Final Score: ${state.score}`);
    }
  }

  function drawGlossyOrb(ctx, cx, cy, r, type, scale = 1) {
    const orb = ORBS[type] || ORBS[0];
    const rad = Math.max(2, r * scale);
    ctx.save();
    ctx.fillStyle = createRadialGrad(
      ctx,
      cx - rad * 0.28,
      cy - rad * 0.28,
      rad * 0.1,
      cx,
      cy,
      rad,
      [
        [0, orb.light],
        [0.48, orb.mid],
        [1, orb.dark],
      ],
      orb.mid
    );
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.stroke();

    // Signature Frutiger Aero top-left gloss crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    ctx.arc(cx - rad * 0.28, cy - rad * 0.32, rad * 0.32, 0, Math.PI * 2);
    ctx.fill();

    // Prism diamond sparkle for Prism orbs
    if (type === 4) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - rad * 0.42);
      ctx.lineTo(cx + rad * 0.34, cy);
      ctx.lineTo(cx, cy + rad * 0.42);
      ctx.lineTo(cx - rad * 0.34, cy);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(ctx) {
    if (!ctx || destroyed) return;
    ctx.save();

    // Sunlit Aero glass backdrop
    ctx.fillStyle = createLinearGrad(
      ctx,
      0,
      HUD_H,
      0,
      CANVAS_H - FOOTER_H,
      [
        [0, '#0284c7'],
        [0.45, '#38bdf8'],
        [0.85, '#bae6fd'],
        [1, '#d1fae5'],
      ],
      '#38bdf8'
    );
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Bokeh circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.arc(70, 96, 44, 0, Math.PI * 2);
    ctx.arc(432, 118, 56, 0, Math.PI * 2);
    ctx.arc(118, 286, 36, 0, Math.PI * 2);
    ctx.fill();

    // Left glass telemetry card
    drawGlassPanel(ctx, 18, 52, 144, BOARD_PX, 14, 0.46);
    drawText(ctx, 'TIMER', 90, 68, { color: '#0369a1', shadow: 'rgba(255,255,255,0.75)', size: 11, align: 'center' });
    drawText(ctx, `${Math.ceil(state.timeLeft)}s`, 90, 84, {
      color: state.timeLeft <= 10 ? '#e11d48' : '#0c4a6e',
      shadow: 'rgba(255,255,255,0.8)',
      size: 24,
      align: 'center',
    });

    // Timer progress bar
    pathRoundedRect(ctx, 34, 118, 112, 10, 5);
    ctx.fillStyle = 'rgba(12, 74, 110, 0.25)';
    ctx.fill();
    const timerW = Math.max(4, 112 * clamp(state.timeLeft / GAME_DURATION, 0, 1));
    pathRoundedRect(ctx, 34, 118, timerW, 10, 5);
    ctx.fillStyle = state.timeLeft <= 10 ? '#fb7185' : '#22c55e';
    ctx.fill();

    drawText(ctx, `MATCHES: ${state.matchesCleared}`, 90, 146, {
      color: '#0f766e',
      shadow: 'rgba(255,255,255,0.75)',
      size: 11,
      align: 'center',
    });
    drawText(ctx, `MAX CHAIN: x${state.maxChain}`, 90, 166, {
      color: '#0369a1',
      shadow: 'rgba(255,255,255,0.75)',
      size: 11,
      align: 'center',
    });

    // Mini orb legend
    for (let i = 0; i < ORBS.length; i++) {
      const ly = 198 + i * 22;
      drawGlossyOrb(ctx, 48, ly, 7.5, i, 1);
      drawText(ctx, ORBS[i].name.toUpperCase(), 64, ly - 6, {
        color: '#0c4a6e',
        shadow: 'rgba(255,255,255,0.7)',
        size: 10,
      });
    }

    // 6x6 Aqua Acrylic Board
    drawGlassPanel(ctx, BOARD_X - 8, BOARD_Y - 8, BOARD_PX + 16, BOARD_PX + 16, 14, 0.42);

    // Checker cells
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cx = BOARD_X + c * CELL_SIZE;
        const cy = BOARD_Y + r * CELL_SIZE;
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255, 255, 255, 0.26)' : 'rgba(186, 230, 253, 0.24)';
        ctx.fillRect(cx + 1, cy + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      }
    }

    // Draw orbs with swap/clear/fall offsets
    const phaseProg = state.phaseDur > 0 ? clamp(state.phaseTimer / state.phaseDur, 0, 1) : 0;
    const matchedLookup = new Set(state.matchedSet.map((m) => `${m.r},${m.c}`));

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cell = state.grid[r] && state.grid[r][c];
        if (!cell) continue;
        let ox = BOARD_X + c * CELL_SIZE + CELL_SIZE / 2;
        let oy = BOARD_Y + r * CELL_SIZE + CELL_SIZE / 2;
        let scale = 1;

        if ((state.phase === 'swapping' || state.phase === 'reverting') && state.swapA && state.swapB) {
          if (r === state.swapA.r && c === state.swapA.c) {
            ox = lerp(ox, BOARD_X + state.swapB.c * CELL_SIZE + CELL_SIZE / 2, phaseProg);
            oy = lerp(oy, BOARD_Y + state.swapB.r * CELL_SIZE + CELL_SIZE / 2, phaseProg);
          } else if (r === state.swapB.r && c === state.swapB.c) {
            ox = lerp(ox, BOARD_X + state.swapA.c * CELL_SIZE + CELL_SIZE / 2, phaseProg);
            oy = lerp(oy, BOARD_Y + state.swapA.r * CELL_SIZE + CELL_SIZE / 2, phaseProg);
          }
        } else if (state.phase === 'clearing' && matchedLookup.has(`${r},${c}`)) {
          scale = Math.max(0.1, 1 - phaseProg * 0.85);
        } else if (state.phase === 'falling' && cell.fallOffset > 0) {
          oy -= cell.fallOffset * (1 - phaseProg);
        }

        drawGlossyOrb(ctx, ox, oy, 16.5, cell.type, scale);
      }
    }

    // Keyboard cursor highlight
    const curX = BOARD_X + state.cursorC * CELL_SIZE;
    const curY = BOARD_Y + state.cursorR * CELL_SIZE;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(curX + 2, curY + 2, CELL_SIZE - 4, CELL_SIZE - 4);

    // Selected orb ring
    if (state.selected) {
      const sx = BOARD_X + state.selected.c * CELL_SIZE + CELL_SIZE / 2;
      const sy = BOARD_Y + state.selected.r * CELL_SIZE + CELL_SIZE / 2;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 19 + Math.sin(state.time * 8) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      drawText(ctx, pop.text, pop.x, pop.y, {
        color: pop.color,
        shadow: 'rgba(8, 47, 73, 0.85)',
        size: 12,
        align: 'center',
      });
      ctx.restore();
    }

    if (state.bannerTimer > 0 && state.bannerText) {
      drawGlassPanel(ctx, BOARD_X + 24, BOARD_Y + BOARD_PX / 2 - 18, BOARD_PX - 48, 36, 12, 0.72);
      drawText(ctx, state.bannerText, BOARD_X + BOARD_PX / 2, BOARD_Y + BOARD_PX / 2 - 7, {
        color: '#0369a1',
        shadow: 'rgba(255,255,255,0.8)',
        size: 13,
        align: 'center',
      });
    }

    drawHudBar(
      ctx,
      `SCORE ${state.score}`,
      state.chain > 1 ? `CHAIN x${state.chain}!` : '6x6 ACRYLIC GRID',
      `TIME ${Math.ceil(state.timeLeft)}s`
    );
    drawFooterBar(ctx, AERO_EXTRA_GAMES_META.prismMatch.controlsHint);

    if (state.gameOver) {
      drawGameOverOverlay(
        ctx,
        'PRISM TIME UP!',
        state.score,
        helper.getBest(),
        `MATCHED ${state.matchesCleared} ORBS  |  MAX CHAIN x${state.maxChain}`,
        '#38bdf8'
      );
    }

    ctx.restore();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    state.grid.length = 0;
    state.matchedSet.length = 0;
    state.particles.length = 0;
    state.popups.length = 0;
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

export const AERO_EXTRA_GAME_FACTORIES = {
  turbineBoost: createTurbineBoostGame,
  koiStream: createKoiStreamGame,
  prismMatch: createPrismMatchGame,
};
