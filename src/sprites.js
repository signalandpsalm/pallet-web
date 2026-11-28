// Procedural pixel-art generator (16x16 base tiles scaled crisply to 48x48)

import { buildAiChanSprites } from './aiChanSprites.js';

export const TILE_PX = 16;
export const SCALE = 3;
export const TILE_SIZE = TILE_PX * SCALE; // 48px

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas: c, ctx };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// ---------- TERRAIN TILES (16x16) ----------

function makeGrassTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#6bbf59');

  // Subtle dither patches
  const patchColor = '#63b451';
  px(ctx, 2, 3, 3, 2, patchColor);
  px(ctx, 10, 10, 4, 2, patchColor);
  px(ctx, 12, 2, 2, 2, patchColor);

  const tuft = '#529c43';
  const hi = '#83d46d';
  if (variant === 0) {
    px(ctx, 4, 6, 1, 2, tuft);
    px(ctx, 5, 5, 1, 3, tuft);
    px(ctx, 6, 6, 1, 2, hi);
  } else if (variant === 1) {
    px(ctx, 10, 4, 1, 2, tuft);
    px(ctx, 11, 3, 1, 3, tuft);
    px(ctx, 3, 12, 1, 2, hi);
    px(ctx, 4, 11, 1, 2, tuft);
  } else {
    // Wildflowers
    px(ctx, 4, 5, 1, 1, '#fef08a');
    px(ctx, 3, 6, 3, 1, '#fef08a');
    px(ctx, 4, 7, 1, 1, '#fef08a');
    px(ctx, 4, 6, 1, 1, '#f97316');

    px(ctx, 11, 11, 1, 1, '#f9a8d4');
    px(ctx, 10, 12, 3, 1, '#f9a8d4');
    px(ctx, 11, 13, 1, 1, '#f9a8d4');
    px(ctx, 11, 12, 1, 1, '#fef08a');
  }
  return canvas;
}

function makeForestGrassTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#2d6a3e');

  // Mossy dark patches
  px(ctx, 1, 2, 4, 2, '#245832');
  px(ctx, 9, 9, 5, 3, '#245832');
  px(ctx, 11, 1, 3, 2, '#357a49');

  if (variant === 0) {
    px(ctx, 3, 7, 1, 2, '#1e4a2b');
    px(ctx, 4, 6, 1, 3, '#1e4a2b');
    px(ctx, 5, 7, 1, 2, '#3f8f56');
    px(ctx, 12, 12, 2, 1, '#3f8f56');
  } else if (variant === 1) {
    // Tiny clover / fern speckles
    px(ctx, 9, 4, 2, 2, '#3f8f56');
    px(ctx, 10, 3, 1, 1, '#52a86b');
    px(ctx, 3, 12, 2, 2, '#1e4a2b');
    px(ctx, 4, 11, 1, 2, '#3f8f56');
  } else {
    // Woodland bluebell & clover accents
    px(ctx, 4, 5, 2, 1, '#93c5fd');
    px(ctx, 3, 6, 1, 1, '#60a5fa');
    px(ctx, 5, 7, 1, 2, '#3f8f56');
    px(ctx, 11, 11, 1, 1, '#fde68a');
    px(ctx, 12, 12, 2, 1, '#3f8f56');
  }
  return canvas;
}

function makePathTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#e3c798');
  px(ctx, 2, 2, 2, 1, '#d5b581');
  px(ctx, 11, 5, 2, 2, '#d5b581');
  px(ctx, 6, 11, 3, 1, '#ebd4aa');
  px(ctx, 13, 13, 2, 1, '#c9a66f');
  if (variant === 1) {
    // Cobblestone
    px(ctx, 1, 1, 6, 6, '#d9c6a5');
    px(ctx, 8, 1, 7, 6, '#e7d5b4');
    px(ctx, 1, 8, 7, 7, '#e7d5b4');
    px(ctx, 9, 8, 6, 7, '#d9c6a5');
    px(ctx, 0, 7, 16, 1, '#bfa67e');
    px(ctx, 7, 0, 1, 16, '#bfa67e');
  }
  return canvas;
}

function makeForestPathTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#8b6340');
  px(ctx, 1, 2, 4, 2, '#7a5434');
  px(ctx, 10, 4, 3, 2, '#9c714c');
  px(ctx, 3, 9, 5, 2, '#7a5434');
  px(ctx, 11, 11, 3, 2, '#69472b');
  // Pebbles and fallen pine needles
  px(ctx, 6, 4, 2, 1, '#a8a29e');
  px(ctx, 13, 8, 1, 1, '#d6d3d1');
  px(ctx, 2, 13, 2, 1, '#4d7c0f');
  px(ctx, 8, 13, 2, 1, '#a8a29e');
  return canvas;
}

function makeWaterTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#38bdf8');
  px(ctx, 0, 0, 16, 2, '#0ea5e9');
  const shift = frame === 0 ? 0 : 4;
  px(ctx, (2 + shift) % 14, 5, 4, 1, '#bae6fd');
  px(ctx, (9 + shift) % 13, 10, 4, 1, '#bae6fd');
  px(ctx, (5 + shift) % 14, 13, 3, 1, '#7dd3fc');
  return canvas;
}

function makeBridgeTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#a16207');
  for (let y = 0; y < 16; y += 4) {
    px(ctx, 0, y, 16, 3, '#c28538');
    px(ctx, 0, y + 3, 16, 1, '#78440a');
  }
  px(ctx, 0, 0, 16, 2, '#7c2d12');
  px(ctx, 0, 14, 16, 2, '#7c2d12');
  return canvas;
}

function makeLogBridgeTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  // Water peeking under log ends
  px(ctx, 0, 0, 16, 16, '#0284c7');
  // Horizontal lashed forest logs
  for (let y = 1; y < 15; y += 4) {
    px(ctx, 0, y, 16, 3, '#78350f');
    px(ctx, 0, y + 1, 16, 1, '#92400e');
    px(ctx, 2, y + 2, 12, 1, '#451a03');
  }
  // Rope lashings & mossy side rails
  px(ctx, 2, 0, 2, 16, '#d97706');
  px(ctx, 12, 0, 2, 16, '#d97706');
  px(ctx, 0, 0, 16, 2, '#451a03');
  px(ctx, 0, 14, 16, 2, '#451a03');
  px(ctx, 5, 0, 3, 1, '#4ade80');
  px(ctx, 9, 15, 3, 1, '#22c55e');
  return canvas;
}

function makeWoodFloorTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#854d2b');
  for (let y = 0; y < 16; y += 4) {
    px(ctx, 0, y, 16, 3, y % 8 === 0 ? '#9a5b34' : '#8d522d');
    px(ctx, 0, y + 3, 16, 1, '#5c341b');
  }
  // Staggered plank joints
  px(ctx, 7, 0, 1, 4, '#5c341b');
  px(ctx, 13, 4, 1, 4, '#5c341b');
  px(ctx, 4, 8, 1, 4, '#5c341b');
  px(ctx, 11, 12, 1, 4, '#5c341b');
  if (variant === 1) {
    px(ctx, 3, 1, 2, 1, '#b46e42');
    px(ctx, 10, 9, 2, 1, '#6b3b1f');
  }
  return canvas;
}

function makeCarpetTiles() {
  // [centerCanvas, borderCanvas]
  const center = createCanvas(16, 16);
  const c = center.ctx;
  px(c, 0, 0, 16, 16, '#1e1b4b');
  px(c, 1, 1, 14, 14, '#25215c');
  // Retro arcade neon pixel specks
  px(c, 3, 3, 2, 2, '#ec4899');
  px(c, 11, 4, 1, 2, '#22d3ee');
  px(c, 6, 10, 2, 1, '#facc15');
  px(c, 12, 12, 2, 2, '#a855f7');
  px(c, 2, 12, 1, 1, '#4ade80');

  const border = createCanvas(16, 16);
  const b = border.ctx;
  px(b, 0, 0, 16, 16, '#312e81');
  px(b, 1, 1, 14, 14, '#1e1b4b');
  px(b, 0, 0, 16, 2, '#a855f7');
  px(b, 0, 14, 16, 2, '#a855f7');
  px(b, 4, 6, 2, 2, '#22d3ee');
  px(b, 10, 8, 2, 2, '#facc15');

  return [center.canvas, border.canvas];
}

function makeWallTiles() {
  // [topCanvas, frontCanvas]
  const top = createCanvas(16, 16);
  const t = top.ctx;
  px(t, 0, 0, 16, 16, '#2e190d');
  px(t, 0, 2, 16, 12, '#472816');
  px(t, 0, 6, 16, 4, '#5c351e');
  px(t, 0, 14, 16, 2, '#1f1008');

  const front = createCanvas(16, 16);
  const f = front.ctx;
  px(f, 0, 0, 16, 16, '#6b3e23');
  px(f, 0, 0, 16, 3, '#7c4829');
  px(f, 0, 4, 16, 3, '#5c351e');
  px(f, 0, 8, 16, 4, '#734226');
  // Baseboard trim
  px(f, 0, 12, 16, 4, '#3f2212');
  px(f, 0, 12, 16, 1, '#9a5b34');
  // Vertical log seam accent
  px(f, 7, 0, 1, 12, '#4a2916');

  return [top.canvas, front.canvas];
}

function makeExitMatTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  // Warm wood floor edge under mat
  px(ctx, 0, 0, 16, 16, '#854d2b');
  // Red welcome/exit doormat
  px(ctx, 1, 2, 14, 12, '#991b1b');
  px(ctx, 2, 3, 12, 10, '#dc2626');
  // Gold border & exit chevron
  px(ctx, 2, 3, 12, 1, '#facc15');
  px(ctx, 2, 12, 12, 1, '#facc15');
  px(ctx, 6, 7, 4, 1, '#fef08a');
  px(ctx, 7, 8, 2, 2, '#fef08a');
  return canvas;
}

function makeCloudVoidTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Deep celestial twilight sky
  px(ctx, 0, 0, 16, 16, '#1e1b4b');
  px(ctx, 0, 0, 16, 6, '#17143b');
  px(ctx, 0, 10, 16, 6, '#312e81');

  // Drifting starlight cloud wisps
  const shift = frame === 0 ? 0 : 3;
  px(ctx, (1 + shift) % 13, 4, 6, 3, '#4338ca');
  px(ctx, (2 + shift) % 13, 3, 4, 3, '#c7d2fe');
  px(ctx, (3 + shift) % 13, 3, 2, 2, '#eef2ff');

  px(ctx, (8 + shift) % 12, 11, 7, 3, '#6366f1');
  px(ctx, (9 + shift) % 12, 10, 5, 3, '#e0e7ff');
  px(ctx, (10 + shift) % 12, 10, 3, 2, '#f8fafc');

  // Twinkling stars
  px(ctx, frame === 0 ? 12 : 2, 2, 1, 1, '#fef08a');
  px(ctx, frame === 0 ? 4 : 13, 8, 1, 1, '#7dd3fc');
  px(ctx, frame === 0 ? 14 : 6, 14, 1, 1, '#e0e7ff');
  return canvas;
}

function makeMarbleTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Crisp pale marble base
  px(ctx, 0, 0, 16, 16, '#f8fafc');
  // Subtle slab bevel & indigo grout lines
  px(ctx, 0, 15, 16, 1, '#cbd5e1');
  px(ctx, 15, 0, 1, 16, '#cbd5e1');
  px(ctx, 0, 0, 16, 1, '#ffffff');
  px(ctx, 0, 0, 1, 16, '#ffffff');

  // Delicate stone veining
  if (variant === 0) {
    px(ctx, 3, 4, 4, 1, '#e2e8f0');
    px(ctx, 6, 5, 3, 1, '#e2e8f0');
    px(ctx, 9, 10, 4, 1, '#e2e8f0');
  } else {
    px(ctx, 2, 11, 5, 1, '#e2e8f0');
    px(ctx, 8, 3, 4, 1, '#e2e8f0');
    px(ctx, 10, 4, 2, 1, '#f1f5f9');
  }

  // Subtle indigo & gold corner/inlay trim
  px(ctx, 1, 1, 2, 1, '#c7d2fe');
  px(ctx, 1, 1, 1, 2, '#c7d2fe');
  px(ctx, 13, 13, 2, 2, '#e0e7ff');
  px(ctx, 13, 13, 1, 1, '#fbbf24');
  if (variant === 1) {
    px(ctx, 2, 2, 1, 1, '#f59e0b');
    px(ctx, 7, 7, 2, 2, '#eef2ff');
  }
  return canvas;
}

function makeStoneStepsTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#94a3b8');
  // 4 carved stone step treads
  for (let y = 0; y < 16; y += 4) {
    px(ctx, 0, y, 16, 1, '#e2e8f0');
    px(ctx, 0, y + 1, 16, 2, '#cbd5e1');
    px(ctx, 0, y + 3, 16, 1, '#475569');
  }
  // Indigo & gold stair runner edge trim
  px(ctx, 0, 0, 2, 16, '#312e81');
  px(ctx, 14, 0, 2, 16, '#312e81');
  px(ctx, 2, 0, 1, 16, '#fbbf24');
  px(ctx, 13, 0, 1, 16, '#fbbf24');
  return canvas;
}

function makeSandTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#f6d58e');
  // Subtle warm sand ripples
  px(ctx, 1, 3, 4, 1, '#ecc372');
  px(ctx, 9, 7, 5, 1, '#ecc372');
  px(ctx, 3, 12, 4, 1, '#fbe3a4');
  px(ctx, 11, 14, 3, 1, '#ecc372');

  if (variant === 1) {
    // Pebbles
    px(ctx, 4, 5, 2, 2, '#a8a29e');
    px(ctx, 4, 5, 1, 1, '#d6d3d1');
    px(ctx, 11, 10, 2, 1, '#78716c');
    px(ctx, 7, 13, 1, 1, '#a8a29e');
  } else if (variant === 2) {
    // Tiny pink shell / starfish
    px(ctx, 5, 5, 3, 2, '#f472b6');
    px(ctx, 6, 4, 1, 1, '#fbcfe8');
    px(ctx, 11, 10, 1, 3, '#fb7185');
    px(ctx, 10, 11, 3, 1, '#fb7185');
    px(ctx, 11, 11, 1, 1, '#fecdd3');
  }
  return canvas;
}

function makeBoardwalkTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#9a5b34');
  for (let x = 0; x < 16; x += 4) {
    px(ctx, x, 0, 3, 16, x % 8 === 0 ? '#b46e42' : '#a1623b');
    px(ctx, x + 3, 0, 1, 16, '#5c341b');
    // Plank nail dots
    px(ctx, x + 1, 2, 1, 1, '#451a03');
    px(ctx, x + 1, 13, 1, 1, '#451a03');
  }
  // Horizontal cross-beam seam
  px(ctx, 0, 8, 16, 1, '#6b3b1f');
  return canvas;
}

function makeSurfTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Shallow coastal turquoise + sand edge
  px(ctx, 0, 0, 16, 4, '#f6d58e');
  px(ctx, 0, 4, 16, 12, '#0ea5e9');
  px(ctx, 0, 4, 16, 4, '#38bdf8');
  const shift = frame === 0 ? 0 : 1;
  // Animated white shoreline foam
  px(ctx, 0, 3 + shift, 16, 2, '#e0f2fe');
  px(ctx, 1, 2 + shift, 5, 2, '#ffffff');
  px(ctx, 8, 3 + shift, 6, 2, '#ffffff');
  px(ctx, (3 + frame * 3) % 13, 9, 4, 1, '#bae6fd');
  px(ctx, (10 - frame * 2 + 13) % 13, 13, 3, 1, '#7dd3fc');
  return canvas;
}

function makeOceanTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#0369a1');
  px(ctx, 0, 0, 16, 3, '#0284c7');
  const shift = frame === 0 ? 0 : 4;
  px(ctx, (2 + shift) % 13, 4, 4, 1, '#38bdf8');
  px(ctx, (8 + shift) % 12, 9, 5, 1, '#7dd3fc');
  px(ctx, (4 + shift) % 13, 13, 4, 1, '#0ea5e9');
  px(ctx, (11 + shift) % 14, 2, 2, 1, '#bae6fd');
  return canvas;
}

function makeTallGrassFrame(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  const sway = frame === 0 ? 0 : 1;
  const blades = [
    [2, 14, 6],
    [5, 13, 8],
    [8, 14, 7],
    [11, 13, 8],
    [13, 14, 5]
  ];
  for (const [bx, by, h] of blades) {
    px(ctx, bx, by - h + 2, 2, h - 2, '#15803d');
    px(ctx, bx + sway, by - h, 2, 3, '#22c55e');
    px(ctx, bx + sway, by - h, 1, 2, '#4ade80');
  }
  return canvas;
}

// ---------- DECOR TILES (16x16) ----------

function makeFenceTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 4, 3, 11, '#b45309');
  px(ctx, 3, 4, 1, 10, '#d97706');
  px(ctx, 11, 4, 3, 11, '#b45309');
  px(ctx, 12, 4, 1, 10, '#d97706');
  px(ctx, 0, 7, 16, 2, '#d97706');
  px(ctx, 0, 11, 16, 2, '#b45309');
  return canvas;
}

function makeHedgeTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 1, 13, 14, 3, 'rgba(0,0,0,0.22)');
  px(ctx, 1, 3, 14, 11, '#14532d');
  px(ctx, 2, 2, 12, 10, '#16a34a');
  px(ctx, 3, 3, 10, 4, '#22c55e');
  px(ctx, 4, 3, 4, 2, '#4ade80');
  // Tiny blossoms
  px(ctx, 4, 6, 2, 2, '#f9a8d4');
  px(ctx, 10, 5, 2, 2, '#fef08a');
  return canvas;
}

function makeSignTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 4, 14, 8, 2, 'rgba(0,0,0,0.22)');
  px(ctx, 7, 10, 2, 5, '#78350f');
  px(ctx, 2, 3, 12, 8, '#92400e');
  px(ctx, 3, 4, 10, 6, '#d97706');
  px(ctx, 4, 5, 8, 1, '#fef3c7');
  px(ctx, 4, 7, 6, 1, '#fef3c7');
  return canvas;
}

function makeLampTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 5, 14, 6, 2, 'rgba(0,0,0,0.22)');
  px(ctx, 7, 6, 2, 9, '#334155');
  px(ctx, 5, 2, 6, 5, '#1e293b');
  px(ctx, 6, 3, 4, 3, '#fde047');
  px(ctx, 4, 1, 8, 1, '#0f172a');
  return canvas;
}

function makeLanternTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 4, 14, 8, 2, 'rgba(0,0,0,0.25)');
  // Wooden post + crossarm
  px(ctx, 6, 4, 2, 11, '#78350f');
  px(ctx, 6, 3, 6, 2, '#92400e');
  // Hanging warm lantern
  px(ctx, 10, 5, 1, 2, '#334155');
  px(ctx, 9, 7, 4, 5, '#78350f');
  px(ctx, 10, 8, 2, 3, '#fbbf24');
  px(ctx, 10, 9, 1, 1, '#fef08a');
  return canvas;
}

function makeRockTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.25)');
  px(ctx, 2, 6, 12, 8, '#475569');
  px(ctx, 3, 4, 10, 9, '#64748b');
  px(ctx, 4, 5, 6, 4, '#94a3b8');
  // Moss cap
  px(ctx, 3, 4, 7, 3, '#15803d');
  px(ctx, 4, 4, 4, 2, '#22c55e');
  return canvas;
}

function makeFallenLogTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 1, 12, 14, 3, 'rgba(0,0,0,0.24)');
  px(ctx, 1, 6, 14, 7, '#78350f');
  px(ctx, 2, 7, 12, 3, '#92400e');
  // Hollow cut end
  px(ctx, 12, 7, 3, 5, '#fde68a');
  px(ctx, 13, 8, 1, 3, '#451a03');
  // Moss patch
  px(ctx, 4, 6, 5, 2, '#16a34a');
  px(ctx, 5, 6, 3, 1, '#4ade80');
  return canvas;
}

function makeMushroomTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.2)');
  // Big mushroom
  px(ctx, 5, 9, 3, 5, '#fef3c7');
  px(ctx, 3, 5, 7, 4, '#ef4444');
  px(ctx, 4, 4, 5, 2, '#dc2626');
  px(ctx, 4, 6, 1, 1, '#ffffff');
  px(ctx, 7, 5, 2, 1, '#ffffff');
  // Small mushroom
  px(ctx, 11, 11, 2, 3, '#fde68a');
  px(ctx, 10, 8, 4, 3, '#f97316');
  px(ctx, 11, 9, 1, 1, '#ffffff');
  return canvas;
}

function makeBerryBushTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.22)');
  px(ctx, 2, 4, 12, 10, '#14532d');
  px(ctx, 3, 3, 10, 9, '#16a34a');
  px(ctx, 4, 4, 6, 4, '#22c55e');
  // Bright berries
  px(ctx, 4, 6, 2, 2, '#ef4444');
  px(ctx, 9, 5, 2, 2, '#ec4899');
  px(ctx, 7, 9, 2, 2, '#ef4444');
  px(ctx, 11, 8, 2, 2, '#f43f5e');
  return canvas;
}

function makeWoodpileTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.24)');
  // Stacked log ends facing viewer
  const logs = [
    [2, 10], [6, 10], [10, 10],
    [4, 7], [8, 7],
    [6, 4]
  ];
  for (const [lx, ly] of logs) {
    px(ctx, lx, ly, 4, 4, '#78350f');
    px(ctx, lx + 1, ly + 1, 2, 2, '#fde68a');
  }
  return canvas;
}

function makePlantTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 4, 14, 8, 2, 'rgba(0,0,0,0.22)');
  // Terracotta pot
  px(ctx, 5, 10, 6, 5, '#b45309');
  px(ctx, 4, 9, 8, 2, '#d97706');
  // Leafy fronds
  px(ctx, 4, 4, 3, 5, '#15803d');
  px(ctx, 9, 4, 3, 5, '#15803d');
  px(ctx, 6, 2, 4, 7, '#22c55e');
  px(ctx, 7, 3, 2, 3, '#4ade80');
  return canvas;
}

// ---------- FRUTIGER AERO TERRAIN TILES ----------

function makeAeroWaterTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#06b6d4');
  px(ctx, 1, 2, 6, 4, '#22d3ee');
  px(ctx, 9, 9, 6, 5, '#0ea5e9');
  px(ctx, 10, 10, 4, 3, '#22d3ee');

  const shift = frame === 0 ? 0 : 4;
  // Bright sunlit caustic highlights
  px(ctx, (2 + shift) % 13, 3, 4, 1, '#67e8f9');
  px(ctx, (3 + shift) % 13, 2, 2, 1, '#ecfeff');
  px(ctx, (8 + shift) % 12, 7, 5, 1, '#a5f3fc');
  px(ctx, (10 + shift) % 13, 6, 2, 1, '#ffffff');
  px(ctx, (1 + shift) % 12, 12, 4, 1, '#67e8f9');
  px(ctx, (11 + shift) % 14, 13, 2, 1, '#ecfeff');
  return canvas;
}

function makeAeroGrassTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#4ade80');
  // Sunlit vivid lime-emerald patches
  px(ctx, 1, 2, 5, 3, '#86efac');
  px(ctx, 9, 9, 6, 4, '#22c55e');
  px(ctx, 10, 10, 3, 2, '#4ade80');

  if (variant === 0) {
    px(ctx, 4, 6, 1, 2, '#16a34a');
    px(ctx, 5, 5, 1, 3, '#16a34a');
    px(ctx, 6, 6, 1, 2, '#bbf7d0');
    px(ctx, 5, 4, 1, 1, '#a5f3fc');
    px(ctx, 12, 3, 1, 1, '#ecfeff');
  } else if (variant === 1) {
    px(ctx, 10, 4, 1, 2, '#16a34a');
    px(ctx, 11, 3, 1, 3, '#22c55e');
    px(ctx, 3, 12, 1, 2, '#bbf7d0');
    px(ctx, 4, 11, 1, 2, '#16a34a');
    px(ctx, 11, 2, 1, 1, '#ecfeff');
    px(ctx, 3, 11, 1, 1, '#67e8f9');
  } else {
    // White clover flowers + bright dewdrops
    px(ctx, 4, 5, 1, 1, '#ffffff');
    px(ctx, 3, 6, 3, 1, '#ffffff');
    px(ctx, 4, 7, 1, 1, '#ffffff');
    px(ctx, 4, 6, 1, 1, '#fef08a');

    px(ctx, 11, 11, 1, 1, '#ffffff');
    px(ctx, 10, 12, 3, 1, '#ffffff');
    px(ctx, 11, 13, 1, 1, '#ffffff');
    px(ctx, 11, 12, 1, 1, '#a5f3fc');

    px(ctx, 12, 4, 1, 1, '#ecfeff');
  }
  return canvas;
}

function makeAeroGlassTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Translucent cyan-white frosted glass walkway
  px(ctx, 0, 0, 16, 16, '#cffafe');
  px(ctx, 1, 1, 14, 14, '#e0f2fe');
  px(ctx, 0, 0, 16, 1, '#ffffff');
  px(ctx, 0, 0, 1, 16, '#ffffff');
  px(ctx, 0, 15, 16, 1, '#67e8f9');
  px(ctx, 15, 0, 1, 16, '#67e8f9');

  // Diagonal specular sheen
  const offset = variant === 0 ? 0 : 2;
  for (let i = 0; i < 6; i++) {
    px(ctx, 2 + i + offset, 7 - i, 2, 1, '#ffffff');
  }
  px(ctx, 9, 10, 4, 1, '#a5f3fc');
  px(ctx, 11, 11, 3, 1, '#ffffff');
  if (variant === 1) {
    px(ctx, 3, 12, 2, 1, '#67e8f9');
    px(ctx, 11, 3, 2, 1, '#ffffff');
  }
  return canvas;
}

function makeAeroBridgeTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#06b6d4');
  // Sleek chrome side rails
  px(ctx, 0, 0, 16, 2, '#e2e8f0');
  px(ctx, 0, 0, 16, 1, '#ffffff');
  px(ctx, 0, 14, 16, 2, '#94a3b8');
  px(ctx, 0, 14, 16, 1, '#f8fafc');
  // Glossy aqua-glass deck
  px(ctx, 0, 2, 16, 12, '#a5f3fc');
  px(ctx, 0, 3, 16, 10, '#cffafe');
  px(ctx, 0, 2, 1, 12, '#94a3b8');
  px(ctx, 8, 2, 1, 12, '#cbd5e1');
  // Diagonal specular highlights
  for (let i = 0; i < 5; i++) {
    px(ctx, 3 + i, 8 - i, 2, 1, '#ffffff');
    px(ctx, 10 + i, 11 - i, 1, 1, '#ecfeff');
  }
  return canvas;
}

function makeBookshelfTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 1, 1, 14, 14, '#5c341b');
  px(ctx, 2, 2, 12, 5, '#3b2010');
  px(ctx, 2, 9, 12, 5, '#3b2010');
  // Colorful book & cartridge spines
  px(ctx, 3, 3, 2, 4, '#ef4444');
  px(ctx, 5, 2, 2, 5, '#3b82f6');
  px(ctx, 8, 3, 2, 4, '#facc15');
  px(ctx, 11, 2, 2, 5, '#22c55e');

  px(ctx, 3, 10, 2, 4, '#a855f7');
  px(ctx, 6, 9, 2, 5, '#f97316');
  px(ctx, 9, 10, 2, 4, '#06b6d4');
  px(ctx, 11, 10, 2, 4, '#ec4899');
  return canvas;
}

function makeScoreboardTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 14, 10, 2, 'rgba(0,0,0,0.28)');
  // Stand posts
  px(ctx, 4, 11, 2, 4, '#475569');
  px(ctx, 10, 11, 2, 4, '#475569');
  // Neon display board
  px(ctx, 1, 2, 14, 10, '#0f172a');
  px(ctx, 2, 3, 12, 8, '#1e293b');
  // Gold crown / header
  px(ctx, 4, 3, 8, 2, '#facc15');
  // Score bars
  px(ctx, 3, 6, 4, 1, '#4ade80');
  px(ctx, 9, 6, 4, 1, '#fef08a');
  px(ctx, 3, 8, 5, 1, '#38bdf8');
  px(ctx, 10, 8, 3, 1, '#f472b6');
  return canvas;
}

// Oak tree split into base + canopy
function makeTreeSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 2, 12, 12, 4, 'rgba(0,0,0,0.22)');
  px(b, 6, 7, 4, 7, '#78350f');
  px(b, 7, 7, 2, 7, '#92400e');
  px(b, 2, 3, 12, 6, '#15803d');
  px(b, 3, 4, 10, 4, '#16a34a');

  const canopy = createCanvas(16, 16);
  const c = canopy.ctx;
  px(c, 3, 1, 10, 13, '#15803d');
  px(c, 1, 3, 14, 10, '#15803d');
  px(c, 3, 2, 10, 10, '#22c55e');
  px(c, 2, 4, 12, 7, '#22c55e');
  px(c, 4, 3, 4, 3, '#4ade80');
  px(c, 9, 5, 3, 2, '#4ade80');
  px(c, 3, 10, 3, 2, '#166534');
  px(c, 10, 10, 3, 2, '#166534');

  return { base: base.canvas, canopy: canopy.canvas };
}

// Evergreen pine tree split into base + tiered canopy
function makePineSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 2, 12, 12, 4, 'rgba(0,0,0,0.25)');
  px(b, 6, 8, 4, 7, '#5c341b');
  px(b, 7, 8, 2, 7, '#78350f');
  // Lower pine skirt
  px(b, 1, 5, 14, 4, '#064e3b');
  px(b, 2, 4, 12, 4, '#065f46');

  const canopy = createCanvas(16, 16);
  const c = canopy.ctx;
  // Tiered evergreen pyramid
  px(c, 7, 0, 2, 2, '#10b981');
  px(c, 5, 2, 6, 3, '#059669');
  px(c, 3, 5, 10, 4, '#047857');
  px(c, 1, 9, 14, 5, '#065f46');
  // Highlights
  px(c, 6, 3, 2, 2, '#34d399');
  px(c, 4, 6, 3, 2, '#10b981');
  px(c, 3, 10, 4, 2, '#10b981');
  return { base: base.canvas, canopy: canopy.canvas };
}

// Coastal palm tree split into base + canopy
function makePalmSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 3, 12, 10, 4, 'rgba(0,0,0,0.2)');
  // Curved segmented trunk
  px(b, 7, 10, 3, 5, '#78350f');
  px(b, 6, 6, 3, 5, '#92400e');
  px(b, 7, 2, 3, 5, '#78350f');
  px(b, 8, 0, 2, 3, '#92400e');
  px(b, 7, 12, 2, 1, '#b45309');
  px(b, 6, 8, 2, 1, '#b45309');
  px(b, 7, 4, 2, 1, '#b45309');

  const canopy = createCanvas(16, 16);
  const c = canopy.ctx;
  // Radiating tropical palm fronds
  px(c, 5, 6, 6, 4, '#15803d');
  // Top fronds
  px(c, 4, 1, 8, 3, '#16a34a');
  px(c, 2, 3, 5, 3, '#22c55e');
  px(c, 9, 3, 5, 3, '#22c55e');
  // Drooping side fronds
  px(c, 0, 6, 5, 3, '#16a34a');
  px(c, 1, 8, 3, 3, '#15803d');
  px(c, 11, 6, 5, 3, '#16a34a');
  px(c, 12, 8, 3, 3, '#15803d');
  // Highlights & coconuts
  px(c, 5, 2, 5, 1, '#4ade80');
  px(c, 2, 6, 3, 1, '#4ade80');
  px(c, 11, 6, 3, 1, '#4ade80');
  px(c, 6, 9, 2, 2, '#78350f');
  px(c, 8, 9, 2, 2, '#92400e');

  return { base: base.canvas, canopy: canopy.canvas };
}

// Celestial cherry-blossom sakura tree split into base + canopy
function makeSakuraSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 2, 12, 12, 4, 'rgba(0,0,0,0.2)');
  // Cherry bark trunk
  px(b, 6, 7, 4, 7, '#5c2d16');
  px(b, 7, 7, 2, 7, '#7c3f23');
  px(b, 5, 13, 6, 1, '#4a2210');
  // Lower blossom skirt
  px(b, 2, 3, 12, 6, '#db2777');
  px(b, 3, 4, 10, 4, '#f472b6');
  px(b, 4, 4, 4, 2, '#f9a8d4');
  // Fallen petals on marble
  px(b, 3, 13, 1, 1, '#fbcfe8');
  px(b, 12, 14, 1, 1, '#f9a8d4');

  const canopy = createCanvas(16, 16);
  const c = canopy.ctx;
  px(c, 3, 1, 10, 13, '#db2777');
  px(c, 1, 3, 14, 10, '#db2777');
  px(c, 3, 2, 10, 10, '#f472b6');
  px(c, 2, 4, 12, 7, '#f472b6');
  px(c, 4, 3, 5, 3, '#f9a8d4');
  px(c, 9, 5, 4, 3, '#fbcfe8');
  px(c, 5, 3, 2, 2, '#fdf2f8');
  px(c, 3, 10, 3, 2, '#be185d');
  px(c, 10, 10, 3, 2, '#be185d');

  return { base: base.canvas, canopy: canopy.canvas };
}

// Sunlit glossy Frutiger Aero eco-tree split into base + canopy
function makeAeroTreeSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 2, 12, 12, 4, 'rgba(0,0,0,0.2)');
  // Sleek warm-cream/amber trunk
  px(b, 6, 7, 4, 7, '#92400e');
  px(b, 7, 7, 2, 7, '#d97706');
  px(b, 5, 13, 6, 1, '#78350f');
  // Lower glossy lime-emerald skirt with cyan dew highlights
  px(b, 2, 3, 12, 6, '#16a34a');
  px(b, 3, 4, 10, 4, '#22c55e');
  px(b, 4, 4, 5, 2, '#4ade80');
  px(b, 5, 5, 2, 1, '#a5f3fc');

  const canopy = createCanvas(16, 16);
  const c = canopy.ctx;
  px(c, 3, 1, 10, 13, '#16a34a');
  px(c, 1, 3, 14, 10, '#16a34a');
  px(c, 3, 2, 10, 10, '#22c55e');
  px(c, 2, 4, 12, 7, '#4ade80');
  // Glossy Aero bubble highlights & cyan dew specks
  px(c, 4, 3, 5, 3, '#86efac');
  px(c, 5, 3, 3, 1, '#ecfeff');
  px(c, 10, 5, 3, 2, '#86efac');
  px(c, 11, 5, 1, 1, '#67e8f9');
  px(c, 4, 8, 1, 1, '#a5f3fc');
  px(c, 3, 10, 3, 2, '#15803d');
  px(c, 10, 10, 3, 2, '#15803d');

  return { base: base.canvas, canopy: canopy.canvas };
}

// Spinning white eco wind turbine split into mast base + 2-frame rotor top
function makeWindTurbineSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 3, 13, 10, 3, 'rgba(0,0,0,0.2)');
  // Sleek white mast & aqua tech base collar
  px(b, 5, 12, 6, 3, '#94a3b8');
  px(b, 6, 11, 4, 3, '#e2e8f0');
  px(b, 7, 0, 2, 13, '#e2e8f0');
  px(b, 7, 0, 1, 13, '#ffffff');
  px(b, 6, 11, 4, 1, '#06b6d4');
  px(b, 7, 11, 2, 1, '#67e8f9');

  const makeTop = (frame) => {
    const { canvas, ctx } = createCanvas(16, 16);
    // Upper tower mast connecting down to base
    px(ctx, 7, 9, 2, 7, '#e2e8f0');
    px(ctx, 7, 9, 1, 7, '#ffffff');
    // Rotor hub
    px(ctx, 6, 7, 4, 4, '#cbd5e1');
    px(ctx, 7, 8, 2, 2, '#06b6d4');

    if (frame === 0) {
      // Y-upright spinning blade pose
      px(ctx, 7, 1, 2, 6, '#f8fafc');
      px(ctx, 7, 1, 1, 5, '#ffffff');
      px(ctx, 2, 10, 5, 2, '#e2e8f0');
      px(ctx, 3, 10, 3, 1, '#ffffff');
      px(ctx, 9, 10, 5, 2, '#e2e8f0');
      px(ctx, 10, 10, 3, 1, '#ffffff');
      px(ctx, 7, 2, 1, 1, '#67e8f9');
    } else {
      // Diagonal X spinning blade pose
      px(ctx, 3, 3, 2, 2, '#f8fafc');
      px(ctx, 5, 5, 2, 2, '#ffffff');
      px(ctx, 11, 3, 2, 2, '#e2e8f0');
      px(ctx, 9, 5, 2, 2, '#ffffff');
      px(ctx, 7, 11, 2, 5, '#f8fafc');
      px(ctx, 8, 12, 1, 3, '#cbd5e1');
      px(ctx, 11, 3, 1, 1, '#67e8f9');
    }
    return canvas;
  };

  return { base: base.canvas, top: [makeTop(0), makeTop(1)] };
}

function makeAnchorTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.22)');
  // Ring & shank
  px(ctx, 6, 2, 4, 2, '#94a3b8');
  px(ctx, 7, 3, 2, 9, '#475569');
  px(ctx, 8, 3, 1, 8, '#94a3b8');
  // Crossbar
  px(ctx, 4, 5, 8, 2, '#334155');
  // Flukes
  px(ctx, 3, 10, 2, 3, '#334155');
  px(ctx, 11, 10, 2, 3, '#334155');
  px(ctx, 4, 12, 8, 2, '#475569');
  px(ctx, 6, 13, 4, 1, '#94a3b8');
  // Coiled rope accent
  px(ctx, 10, 6, 3, 2, '#d97706');
  return canvas;
}

function makeCrateTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.24)');
  px(ctx, 2, 3, 12, 11, '#78350f');
  px(ctx, 3, 4, 10, 9, '#b45309');
  px(ctx, 4, 5, 8, 7, '#d97706');
  // Diagonal brace & plank lines
  px(ctx, 3, 8, 10, 1, '#78350f');
  for (let i = 0; i < 6; i++) {
    px(ctx, 5 + i, 5 + i, 2, 1, '#92400e');
  }
  px(ctx, 3, 4, 10, 1, '#f59e0b');
  return canvas;
}

function makeBarrelTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.24)');
  px(ctx, 4, 2, 8, 12, '#78350f');
  px(ctx, 3, 4, 10, 8, '#92400e');
  px(ctx, 5, 4, 6, 8, '#b45309');
  // Iron hoops
  px(ctx, 3, 5, 10, 1, '#475569');
  px(ctx, 3, 10, 10, 1, '#475569');
  px(ctx, 5, 5, 4, 1, '#94a3b8');
  px(ctx, 5, 10, 4, 1, '#94a3b8');
  // Top rim
  px(ctx, 5, 2, 6, 2, '#d97706');
  return canvas;
}

function makeBollardTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 4, 13, 8, 2, 'rgba(0,0,0,0.24)');
  // Cast-iron mooring bollard
  px(ctx, 4, 11, 8, 3, '#334155');
  px(ctx, 5, 5, 6, 7, '#475569');
  px(ctx, 4, 3, 8, 3, '#64748b');
  px(ctx, 5, 3, 5, 1, '#94a3b8');
  // Wrapped mooring rope
  px(ctx, 5, 8, 6, 2, '#d97706');
  px(ctx, 6, 8, 4, 1, '#fbbf24');
  return canvas;
}

function makeLifebuoyTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 4, 13, 8, 2, 'rgba(0,0,0,0.22)');
  // Wooden post
  px(ctx, 7, 4, 2, 10, '#78350f');
  // Red & white lifebuoy ring
  px(ctx, 4, 3, 8, 8, '#dc2626');
  px(ctx, 6, 5, 4, 4, '#78350f');
  px(ctx, 4, 6, 2, 2, '#f8fafc');
  px(ctx, 10, 6, 2, 2, '#f8fafc');
  px(ctx, 7, 3, 2, 2, '#f8fafc');
  px(ctx, 7, 9, 2, 2, '#f8fafc');
  return canvas;
}

function makeFishingRippleTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  const yBob = frame === 0 ? 0 : 1;
  // Golden concentric water ripples
  px(ctx, 2, 9, 12, 4, 'rgba(250,204,21,0.35)');
  px(ctx, 4, 10, 8, 2, '#fde047');
  if (frame === 1) {
    px(ctx, 1, 10, 2, 2, '#fef08a');
    px(ctx, 13, 10, 2, 2, '#fef08a');
  }
  // Red-and-white fishing bobber
  px(ctx, 7, 4 + yBob, 2, 2, '#ef4444');
  px(ctx, 7, 6 + yBob, 2, 2, '#f8fafc');
  px(ctx, 7, 2 + yBob, 1, 2, '#facc15');
  return canvas;
}

// ---------- MULTI-TILE LANDMARKS ----------

function makeBoatSprite(frame = 0) {
  const { canvas, ctx } = createCanvas(32, 24);
  const bob = frame === 0 ? 0 : 1;
  // Water wake / shadow
  px(ctx, 3, 20, 26, 2, '#7dd3fc');
  px(ctx, 6, 22, 20, 1, '#bae6fd');
  // Wooden hull
  px(ctx, 4, 15 + bob, 24, 4, '#78350f');
  px(ctx, 6, 18 + bob, 20, 2, '#451a03');
  px(ctx, 5, 14 + bob, 22, 2, '#b45309');
  px(ctx, 8, 15 + bob, 16, 1, '#f59e0b');
  // Tall mast
  px(ctx, 15, 2 + bob, 2, 13, '#451a03');
  // Red & white striped sail
  px(ctx, 17, 3 + bob, 9, 10, '#f8fafc');
  px(ctx, 17, 5 + bob, 8, 2, '#dc2626');
  px(ctx, 17, 9 + bob, 7, 2, '#dc2626');
  px(ctx, 11, 5 + bob, 4, 8, '#e2e8f0');
  // Masthead pennant
  px(ctx, 17, 2 + bob, 4, 1, '#facc15');
  return canvas;
}

function makeFountain(frame = 0) {
  const { canvas, ctx } = createCanvas(32, 32);
  px(ctx, 2, 26, 28, 5, 'rgba(0,0,0,0.2)');
  px(ctx, 2, 8, 28, 20, '#94a3b8');
  px(ctx, 4, 6, 24, 22, '#cbd5e1');
  px(ctx, 5, 9, 22, 15, '#0284c7');
  px(ctx, 6, 10, 20, 13, '#38bdf8');
  px(ctx, 13, 10, 6, 10, '#cbd5e1');
  px(ctx, 14, 8, 4, 4, '#e2e8f0');
  if (frame === 0) {
    px(ctx, 15, 3, 2, 6, '#e0f2fe');
    px(ctx, 12, 5, 3, 2, '#bae6fd');
    px(ctx, 17, 5, 3, 2, '#bae6fd');
    px(ctx, 9, 13, 4, 1, '#e0f2fe');
    px(ctx, 19, 17, 4, 1, '#e0f2fe');
  } else {
    px(ctx, 15, 2, 2, 7, '#bae6fd');
    px(ctx, 11, 6, 3, 2, '#e0f2fe');
    px(ctx, 18, 6, 3, 2, '#e0f2fe');
    px(ctx, 11, 18, 4, 1, '#e0f2fe');
    px(ctx, 18, 12, 4, 1, '#e0f2fe');
  }
  return canvas;
}

function makeCampfire(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 12, 12, 3, 'rgba(0,0,0,0.28)');
  // Stone ring
  px(ctx, 2, 10, 3, 3, '#64748b');
  px(ctx, 11, 10, 3, 3, '#64748b');
  px(ctx, 5, 12, 6, 2, '#94a3b8');
  // Crossed logs
  px(ctx, 4, 10, 8, 2, '#78350f');
  px(ctx, 5, 9, 6, 2, '#451a03');
  // Animated flames
  if (frame === 0) {
    px(ctx, 5, 5, 6, 5, '#f97316');
    px(ctx, 6, 3, 3, 6, '#fb923c');
    px(ctx, 7, 5, 2, 4, '#fde047');
    px(ctx, 7, 7, 1, 2, '#fef9c3');
    px(ctx, 9, 2, 1, 1, '#fde047');
  } else {
    px(ctx, 5, 4, 6, 6, '#ea580c');
    px(ctx, 7, 2, 3, 7, '#f97316');
    px(ctx, 6, 5, 3, 4, '#fde047');
    px(ctx, 7, 6, 2, 3, '#fef9c3');
    px(ctx, 5, 2, 1, 1, '#fb923c');
  }
  return canvas;
}

function makeWeatherPedestal(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Shadow
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.26)');
  // Marble base & column
  px(ctx, 4, 12, 8, 2, '#94a3b8');
  px(ctx, 5, 11, 6, 2, '#e2e8f0');
  px(ctx, 6, 7, 4, 5, '#cbd5e1');
  px(ctx, 7, 7, 2, 5, '#f8fafc');
  // Indigo & gold collar
  px(ctx, 5, 7, 6, 1, '#312e81');
  px(ctx, 5, 8, 6, 1, '#fbbf24');

  // Floating glowing cyan/amber orb
  const bob = frame === 0 ? 0 : -1;
  px(ctx, 5, 2 + bob, 6, 5, '#0891b2');
  px(ctx, 6, 2 + bob, 4, 4, '#22d3ee');
  px(ctx, 6, 3 + bob, 2, 2, '#cffafe');
  px(ctx, 8, 4 + bob, 2, 2, frame === 0 ? '#f59e0b' : '#fde047');
  // Sparkles
  px(ctx, frame === 0 ? 4 : 11, 3, 1, 1, '#fde047');
  px(ctx, frame === 0 ? 11 : 4, 5, 1, 1, '#67e8f9');
  return canvas;
}

function makeJukebox(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Shadow
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.3)');
  // Retro synth jukebox arch & body
  px(ctx, 3, 2, 10, 12, '#1e1b4b');
  px(ctx, 4, 1, 8, 2, '#312e81');
  // Neon rainbow arch trim
  px(ctx, 3, 3, 1, 9, frame === 0 ? '#ec4899' : '#22d3ee');
  px(ctx, 12, 3, 1, 9, frame === 0 ? '#22d3ee' : '#ec4899');
  px(ctx, 4, 2, 8, 1, '#facc15');
  // Synth display window & pulsing equalizer bars
  px(ctx, 5, 4, 6, 4, '#0f172a');
  px(ctx, 5, frame === 0 ? 5 : 6, 1, frame === 0 ? 3 : 2, '#4ade80');
  px(ctx, 7, frame === 0 ? 6 : 4, 1, frame === 0 ? 2 : 4, '#22d3ee');
  px(ctx, 9, frame === 0 ? 4 : 5, 1, frame === 0 ? 4 : 3, '#f472b6');
  // Chrome/gold speaker grille
  px(ctx, 5, 9, 6, 4, '#4338ca');
  px(ctx, 5, 10, 6, 1, '#facc15');
  px(ctx, 5, 12, 6, 1, '#94a3b8');
  return canvas;
}

function makeAeroGlobe(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.22)');
  // Sleek chrome pedestal
  px(ctx, 4, 12, 8, 2, '#94a3b8');
  px(ctx, 5, 11, 6, 2, '#e2e8f0');
  px(ctx, 6, 9, 4, 3, '#cbd5e1');
  px(ctx, 7, 9, 2, 3, '#ffffff');
  px(ctx, 5, 9, 6, 1, '#06b6d4');

  // Glossy translucent cyan-and-emerald Earth orb
  px(ctx, 5, 1, 6, 8, '#0284c7');
  px(ctx, 4, 2, 8, 6, '#06b6d4');
  px(ctx, 5, 2, 6, 6, '#22d3ee');
  // Rotating emerald continents
  if (frame === 0) {
    px(ctx, 5, 3, 3, 2, '#22c55e');
    px(ctx, 6, 5, 2, 2, '#4ade80');
    px(ctx, 9, 4, 2, 3, '#16a34a');
  } else {
    px(ctx, 7, 3, 3, 2, '#22c55e');
    px(ctx, 8, 5, 2, 2, '#4ade80');
    px(ctx, 4, 4, 2, 2, '#16a34a');
  }
  // Curved glossy specular highlight
  px(ctx, 5, 2, 3, 1, '#ffffff');
  px(ctx, 4, 3, 1, 2, '#ecfeff');
  px(ctx, 11, 2, 1, 1, frame === 0 ? '#a5f3fc' : '#ffffff');
  return canvas;
}

function makeAeroAquarium(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.22)');
  // Glossy white & chrome kiosk pedestal
  px(ctx, 3, 11, 10, 3, '#cbd5e1');
  px(ctx, 4, 11, 8, 2, '#f8fafc');
  px(ctx, 5, 12, 6, 1, '#06b6d4');
  // Illuminated glass aquarium tank
  px(ctx, 2, 2, 12, 9, '#94a3b8');
  px(ctx, 3, 3, 10, 7, '#0ea5e9');
  px(ctx, 4, 4, 8, 5, '#22d3ee');
  // Green sea kelp
  px(ctx, 4, 7, 1, 3, '#22c55e');
  px(ctx, 11, 6, 1, 4, '#4ade80');
  // Animated orange clownfish + bubble
  const fx = frame === 0 ? 5 : 8;
  const fy = frame === 0 ? 6 : 5;
  px(ctx, fx, fy, 3, 2, '#f97316');
  px(ctx, fx + 1, fy, 1, 2, '#ffffff');
  px(ctx, frame === 0 ? 9 : 6, 4, 1, 1, '#ecfeff');
  // Glass specular glint & top cap
  px(ctx, 3, 2, 10, 1, '#f8fafc');
  px(ctx, 4, 4, 1, 3, '#ecfeff');
  return canvas;
}

function makeAeroLamp(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 5, 13, 6, 2, 'rgba(0,0,0,0.22)');
  // Glossy chrome bollard base & stem
  px(ctx, 5, 12, 6, 2, '#94a3b8');
  px(ctx, 6, 11, 4, 2, '#e2e8f0');
  px(ctx, 7, 7, 2, 5, '#cbd5e1');
  px(ctx, 7, 7, 1, 5, '#ffffff');
  // Glowing cyan orb top
  px(ctx, 5, 2, 6, 5, '#06b6d4');
  px(ctx, 6, 2, 4, 4, '#22d3ee');
  px(ctx, 6, 3, 3, 2, '#a5f3fc');
  px(ctx, 6, 3, 1, 1, '#ffffff');
  px(ctx, frame === 0 ? 4 : 11, 3, 1, 1, '#ecfeff');
  px(ctx, frame === 0 ? 11 : 4, 5, 1, 1, '#67e8f9');
  return canvas;
}

function makeAeroStereo(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.24)');
  // Sleek glossy white-and-aqua Wii/Aero stereo tower
  px(ctx, 4, 3, 8, 11, '#cbd5e1');
  px(ctx, 5, 2, 6, 11, '#f8fafc');
  px(ctx, 6, 3, 2, 9, '#ffffff');
  // Glowing aqua disc slot & power LED
  px(ctx, 6, 4, 4, 1, frame === 0 ? '#22d3ee' : '#67e8f9');
  px(ctx, 9, 6, 1, 1, frame === 0 ? '#4ade80' : '#22d3ee');
  // Crystal speaker ring
  px(ctx, 6, 8, 4, 4, '#0891b2');
  px(ctx, 7, 9, 2, 2, frame === 0 ? '#a5f3fc' : '#ecfeff');
  // Floating crystal audio wave sparkles
  px(ctx, frame === 0 ? 2 : 13, 4, 1, 1, '#67e8f9');
  px(ctx, frame === 0 ? 13 : 2, 7, 1, 1, '#a5f3fc');
  return canvas;
}

function makeAeroFountain(frame = 0) {
  const { canvas, ctx } = createCanvas(32, 32);
  px(ctx, 2, 26, 28, 5, 'rgba(0,0,0,0.2)');
  // Curved frosted-glass & white chrome cascade basin
  px(ctx, 2, 9, 28, 19, '#94a3b8');
  px(ctx, 3, 7, 26, 20, '#e2e8f0');
  px(ctx, 4, 8, 24, 18, '#ffffff');
  // Glowing turquoise pool
  px(ctx, 5, 10, 22, 14, '#06b6d4');
  px(ctx, 6, 11, 20, 12, '#22d3ee');
  px(ctx, 8, 12, 16, 9, '#67e8f9');
  // Frosted glass upper tier & chrome spire
  px(ctx, 12, 10, 8, 10, '#cffafe');
  px(ctx, 13, 11, 6, 8, '#e0f2fe');
  px(ctx, 14, 7, 4, 5, '#f8fafc');
  px(ctx, 15, 7, 2, 5, '#a5f3fc');

  // Animated glowing turquoise & white water arcs
  if (frame === 0) {
    px(ctx, 15, 2, 2, 6, '#ecfeff');
    px(ctx, 11, 4, 4, 2, '#a5f3fc');
    px(ctx, 17, 4, 4, 2, '#a5f3fc');
    px(ctx, 8, 14, 4, 1, '#ffffff');
    px(ctx, 20, 18, 4, 1, '#ffffff');
    px(ctx, 10, 20, 3, 1, '#ecfeff');
  } else {
    px(ctx, 15, 1, 2, 7, '#a5f3fc');
    px(ctx, 10, 5, 4, 2, '#ffffff');
    px(ctx, 18, 5, 4, 2, '#ffffff');
    px(ctx, 9, 19, 4, 1, '#ecfeff');
    px(ctx, 19, 13, 4, 1, '#ecfeff');
    px(ctx, 19, 21, 3, 1, '#ffffff');
  }
  return canvas;
}

// ---------- CYBERPUNK TERRAIN & PROPS ----------

function makeCyberVoidTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Deep midnight rain skyline abyss
  px(ctx, 0, 0, 16, 16, '#090414');
  px(ctx, 0, 0, 16, 5, '#05020b');
  px(ctx, 0, 11, 16, 5, '#120826');

  // Distant dark skyscraper silhouettes
  px(ctx, 1, 5, 4, 11, '#110a24');
  px(ctx, 6, 3, 5, 13, '#160d2e');
  px(ctx, 12, 6, 3, 10, '#110a24');

  // Distant twinkling magenta & cyan skyscraper lights
  px(ctx, 2, 7, 1, 1, frame === 0 ? '#ec4899' : '#22d3ee');
  px(ctx, 3, 10, 1, 1, '#22d3ee');
  px(ctx, 7, 5, 1, 1, frame === 0 ? '#22d3ee' : '#f472b6');
  px(ctx, 9, 8, 1, 1, '#a855f7');
  px(ctx, 8, 12, 1, 1, frame === 0 ? '#ec4899' : '#67e8f9');
  px(ctx, 13, 8, 1, 1, frame === 0 ? '#67e8f9' : '#ec4899');

  // Subtle diagonal rain streak
  const ry = frame === 0 ? 2 : 9;
  px(ctx, 4, ry, 1, 2, 'rgba(103,232,249,0.28)');
  px(ctx, 11, (ry + 5) % 14, 1, 2, 'rgba(236,72,153,0.24)');
  return canvas;
}

function makeCyberAsphaltTile(variant = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Wet dark charcoal asphalt
  px(ctx, 0, 0, 16, 16, '#141724');
  px(ctx, 1, 2, 5, 3, '#1a1e2e');
  px(ctx, 9, 9, 5, 4, '#10121c');
  px(ctx, 0, 15, 16, 1, '#0d0f18');

  if (variant === 0) {
    // Subtle cyan puddle reflection
    px(ctx, 3, 6, 5, 2, '#1e293b');
    px(ctx, 4, 6, 3, 1, '#0891b2');
    px(ctx, 5, 7, 2, 1, '#22d3ee');
    px(ctx, 11, 3, 2, 1, '#334155');
  } else if (variant === 1) {
    // Subtle magenta puddle reflection
    px(ctx, 8, 5, 5, 2, '#1e1b2e');
    px(ctx, 9, 5, 3, 1, '#be185d');
    px(ctx, 10, 6, 2, 1, '#ec4899');
    px(ctx, 2, 12, 3, 1, '#334155');
  } else {
    // Dual cyber neon sheen & grate detail
    px(ctx, 2, 4, 3, 1, '#0891b2');
    px(ctx, 3, 5, 1, 1, '#67e8f9');
    px(ctx, 10, 11, 3, 1, '#9d174d');
    px(ctx, 11, 12, 2, 1, '#f472b6');
    px(ctx, 6, 9, 2, 2, '#0b0d14');
  }
  return canvas;
}

function makeCyberCrosswalkTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 0, 0, 16, 16, '#181a28');
  // Cyber sidewalk grid border
  px(ctx, 0, 0, 16, 1, '#312e81');
  px(ctx, 0, 15, 16, 1, '#312e81');
  px(ctx, 0, 0, 1, 16, '#1e1b4b');
  px(ctx, 15, 0, 1, 16, '#1e1b4b');

  // Glowing cyan/magenta crosswalk bars
  const c1 = frame === 0 ? '#22d3ee' : '#06b6d4';
  const c2 = frame === 0 ? '#ec4899' : '#f472b6';
  px(ctx, 2, 3, 12, 2, c1);
  px(ctx, 3, 3, 10, 1, '#a5f3fc');
  px(ctx, 2, 7, 12, 2, '#334155');
  px(ctx, 4, 7, 8, 1, '#94a3b8');
  px(ctx, 2, 11, 12, 2, c2);
  px(ctx, 3, 11, 10, 1, '#fbcfe8');
  return canvas;
}

function makeCyberRailTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  // Dark recessed maglev trench
  px(ctx, 0, 0, 16, 16, '#080612');
  px(ctx, 0, 2, 16, 12, '#0f0c24');
  // Twin steel guide rails
  px(ctx, 0, 3, 16, 2, '#334155');
  px(ctx, 0, 11, 16, 2, '#334155');
  px(ctx, 0, 4, 16, 1, '#22d3ee');
  px(ctx, 0, 11, 16, 1, '#ec4899');
  // Pulsing energy streaks along central magnetic coil
  px(ctx, 0, 7, 16, 2, '#1e1b4b');
  const shift = frame === 0 ? 0 : 7;
  px(ctx, (1 + shift) % 13, 7, 4, 2, '#22d3ee');
  px(ctx, (2 + shift) % 13, 7, 2, 1, '#ecfeff');
  px(ctx, (9 + shift) % 13, 7, 3, 2, '#ec4899');
  return canvas;
}

function makeCyberLampTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 5, 13, 6, 2, 'rgba(0,0,0,0.34)');
  // Sleek dark-metal streetlamp base & post
  px(ctx, 6, 12, 4, 2, '#1e293b');
  px(ctx, 7, 4, 2, 9, '#334155');
  px(ctx, 7, 4, 1, 9, '#475569');
  // Cantilevered neon tube arm
  px(ctx, 4, 2, 8, 2, '#0f172a');
  px(ctx, 5, 3, 6, 2, frame === 0 ? '#22d3ee' : '#ec4899');
  px(ctx, 6, 3, 4, 1, frame === 0 ? '#ecfeff' : '#fbcfe8');
  px(ctx, 7, 6, 1, 4, frame === 0 ? '#ec4899' : '#22d3ee');
  return canvas;
}

function makeCyberBillboardTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.32)');
  // Twin steel struts
  px(ctx, 4, 11, 2, 3, '#334155');
  px(ctx, 10, 11, 2, 3, '#334155');
  // Holographic neon billboard frame
  px(ctx, 1, 2, 14, 10, '#0f172a');
  px(ctx, 2, 3, 12, 8, '#1e1b4b');
  px(ctx, 1, 2, 14, 1, frame === 0 ? '#ec4899' : '#22d3ee');
  px(ctx, 1, 11, 14, 1, frame === 0 ? '#22d3ee' : '#ec4899');
  // Scanlines & neon hologram glyph
  px(ctx, 3, 4 + frame, 10, 1, 'rgba(34,211,238,0.45)');
  px(ctx, 3, 8 - frame, 10, 1, 'rgba(236,72,153,0.45)');
  px(ctx, 4, 5, 4, 4, '#22d3ee');
  px(ctx, 5, 6, 2, 2, '#ecfeff');
  px(ctx, 9, 5, 4, 2, '#ec4899');
  px(ctx, 9, 8, 3, 1, '#f472b6');
  return canvas;
}

function makeCyberTerminalTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.32)');
  // Dark chrome pedestal
  px(ctx, 4, 11, 8, 3, '#1e293b');
  px(ctx, 5, 8, 6, 4, '#334155');
  px(ctx, 6, 9, 4, 2, '#0f172a');
  px(ctx, 7, 10, 2, 1, frame === 0 ? '#ec4899' : '#22d3ee');
  // Floating cyan holoscreen
  const bob = frame === 0 ? 0 : -1;
  px(ctx, 3, 2 + bob, 10, 6, '#0891b2');
  px(ctx, 4, 3 + bob, 8, 4, '#020617');
  px(ctx, 5, 4 + bob, 5, 1, '#22d3ee');
  px(ctx, 5, 5 + bob, 3, 1, '#a5f3fc');
  px(ctx, 9, 4 + bob, 2, 2, frame === 0 ? '#ec4899' : '#67e8f9');
  return canvas;
}

function makeCyberDeckTile(frame = 0) {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 2, 13, 12, 2, 'rgba(0,0,0,0.34)');
  // Synthwave DJ booth body
  px(ctx, 2, 6, 12, 8, '#0f172a');
  px(ctx, 3, 7, 10, 6, '#1e1b4b');
  px(ctx, 2, 6, 12, 1, '#ec4899');
  // Turntable platters on top
  px(ctx, 3, 3, 4, 3, '#334155');
  px(ctx, 4, 4, 2, 1, '#22d3ee');
  px(ctx, 9, 3, 4, 3, '#334155');
  px(ctx, 10, 4, 2, 1, '#ec4899');
  // Animated neon VU equalizer bars on front panel
  px(ctx, 4, frame === 0 ? 9 : 10, 1, frame === 0 ? 3 : 2, '#22d3ee');
  px(ctx, 6, frame === 0 ? 10 : 8, 1, frame === 0 ? 2 : 4, '#ec4899');
  px(ctx, 8, frame === 0 ? 8 : 9, 1, frame === 0 ? 4 : 3, '#a855f7');
  px(ctx, 10, frame === 0 ? 10 : 8, 1, frame === 0 ? 2 : 4, '#22d3ee');
  px(ctx, 11, frame === 0 ? 9 : 10, 1, frame === 0 ? 3 : 2, '#f43f5e');
  return canvas;
}

function makeCyberVendingTile() {
  const { canvas, ctx } = createCanvas(16, 16);
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.32)');
  // Cyber ramen/soda vending machine chassis
  px(ctx, 3, 1, 10, 13, '#1e293b');
  px(ctx, 4, 2, 8, 11, '#0f172a');
  // Neon top marquee
  px(ctx, 4, 2, 8, 2, '#ec4899');
  px(ctx, 5, 2, 6, 1, '#fbcfe8');
  // Glowing soda & ramen display window
  px(ctx, 4, 5, 6, 5, '#083344');
  px(ctx, 5, 6, 1, 1, '#22d3ee');
  px(ctx, 7, 6, 1, 1, '#f43f5e');
  px(ctx, 9, 6, 1, 1, '#facc15');
  px(ctx, 5, 8, 2, 1, '#ec4899');
  px(ctx, 8, 8, 2, 1, '#4ade80');
  // Coin slot & pickup tray
  px(ctx, 11, 6, 1, 3, '#22d3ee');
  px(ctx, 4, 11, 6, 2, '#334155');
  return canvas;
}

function makeCyberPillarSprites() {
  const base = createCanvas(16, 16);
  const b = base.ctx;
  px(b, 3, 13, 10, 3, 'rgba(0,0,0,0.35)');
  // Dark steel neon pylon base
  px(b, 4, 9, 8, 5, '#1e293b');
  px(b, 5, 0, 6, 13, '#334155');
  px(b, 6, 0, 4, 12, '#0f172a');
  px(b, 7, 0, 2, 11, '#22d3ee');
  px(b, 4, 11, 8, 1, '#ec4899');

  const top = createCanvas(16, 16);
  const t = top.ctx;
  // Tall glowing neon pylon top
  px(t, 5, 2, 6, 14, '#1e293b');
  px(t, 6, 1, 4, 15, '#0f172a');
  px(t, 7, 2, 2, 14, '#ec4899');
  px(t, 5, 4, 6, 2, '#22d3ee');
  px(t, 6, 4, 4, 1, '#ecfeff');
  px(t, 7, 0, 2, 2, '#67e8f9');
  return { base: base.canvas, top: top.canvas };
}

function makeCyberHolo(frame = 0) {
  const { canvas, ctx } = createCanvas(32, 32);
  px(ctx, 2, 26, 28, 5, 'rgba(0,0,0,0.36)');
  // Dark steel octagonal pedestal
  px(ctx, 4, 18, 24, 10, '#1e293b');
  px(ctx, 6, 16, 20, 10, '#334155');
  px(ctx, 8, 18, 16, 6, '#0f172a');
  px(ctx, 6, 24, 20, 2, '#ec4899');
  px(ctx, 8, 17, 16, 1, '#22d3ee');

  // Glowing holographic spire monument
  const glow = frame === 0 ? '#22d3ee' : '#ec4899';
  const hi = frame === 0 ? '#a5f3fc' : '#fbcfe8';
  px(ctx, 13, 5, 6, 14, '#0891b2');
  px(ctx, 14, 3, 4, 16, glow);
  px(ctx, 15, 2, 2, 16, hi);
  // Orbiting holo rings
  px(ctx, 9, frame === 0 ? 10 : 12, 14, 2, frame === 0 ? '#ec4899' : '#22d3ee');
  px(ctx, 11, frame === 0 ? 6 : 8, 10, 1, '#ecfeff');
  px(ctx, 10, 20, 12, 1, '#22d3ee');
  return canvas;
}

function makeFireplace(frame = 0) {
  const { canvas, ctx } = createCanvas(32, 32);
  // Chimney stone surround (32x32)
  px(ctx, 2, 0, 28, 32, '#475569');
  px(ctx, 4, 2, 24, 28, '#64748b');
  // Stone blocks detail
  px(ctx, 5, 3, 10, 5, '#94a3b8');
  px(ctx, 17, 3, 10, 5, '#94a3b8');
  px(ctx, 5, 10, 22, 4, '#78350f'); // wooden mantlepiece
  px(ctx, 6, 10, 20, 2, '#b45309');
  // Hearth opening
  px(ctx, 8, 16, 16, 13, '#0f172a');
  px(ctx, 5, 28, 22, 4, '#334155');
  // Logs
  px(ctx, 10, 25, 12, 3, '#78350f');
  // Animated fire
  if (frame === 0) {
    px(ctx, 11, 19, 10, 7, '#ea580c');
    px(ctx, 13, 17, 6, 8, '#f97316');
    px(ctx, 14, 20, 4, 5, '#fde047');
    px(ctx, 15, 22, 2, 3, '#fef9c3');
  } else {
    px(ctx, 10, 18, 12, 8, '#f97316');
    px(ctx, 12, 16, 7, 9, '#fb923c');
    px(ctx, 13, 19, 5, 6, '#fde047');
    px(ctx, 14, 21, 3, 4, '#fef9c3');
  }
  return canvas;
}

// ---------- BUILDINGS ----------

// 5x4 tiles = 80x64 (door centered at col + 2, row + 3 -> x=32..48, y=40..60)
function makeBuilding({ roofMain, roofDark, roofLight, wall, trim, accent }) {
  const { canvas, ctx } = createCanvas(80, 64);

  px(ctx, 4, 58, 72, 6, 'rgba(0,0,0,0.22)');
  px(ctx, 6, 28, 68, 32, trim);
  px(ctx, 8, 30, 64, 28, wall);
  px(ctx, 8, 44, 64, 1, 'rgba(0,0,0,0.08)');
  px(ctx, 8, 56, 64, 3, '#cbd5e1');

  px(ctx, 2, 16, 76, 14, roofDark);
  px(ctx, 4, 10, 72, 18, roofMain);
  px(ctx, 8, 5, 64, 8, roofLight);
  px(ctx, 12, 3, 56, 3, roofDark);

  for (let x = 8; x < 72; x += 8) {
    px(ctx, x, 12, 2, 14, roofDark);
  }
  px(ctx, 8, 28, 64, 3, 'rgba(0,0,0,0.16)');

  const drawWindow = (wx, wy) => {
    px(ctx, wx, wy, 14, 12, '#334155');
    px(ctx, wx + 1, wy + 1, 12, 10, '#7dd3fc');
    px(ctx, wx + 2, wy + 2, 4, 4, '#e0f2fe');
    px(ctx, wx + 6, wy + 1, 2, 10, '#334155');
    px(ctx, wx + 1, wy + 6, 12, 1, '#334155');
    px(ctx, wx - 1, wy + 12, 16, 2, accent);
  };
  drawWindow(13, 35);
  drawWindow(53, 35);

  // Center Door (tile col + 2, row + 3 -> x=32..48)
  px(ctx, 32, 40, 16, 20, '#334155');
  px(ctx, 34, 42, 12, 18, '#78350f');
  px(ctx, 36, 44, 8, 6, '#bae6fd');
  px(ctx, 43, 52, 2, 2, '#facc15');

  px(ctx, 26, 20, 28, 9, '#1e293b');
  px(ctx, 27, 21, 26, 7, '#f8fafc');
  px(ctx, 30, 24, 20, 2, roofDark);

  return canvas;
}

// 6x5 tiles = 96x80 log cabin lodge; door centered on tile col + 2 (x=32..48), row + 4 (y=64..80)
function makeForestHutBuilding() {
  const { canvas, ctx } = createCanvas(96, 80);

  // Ground shadow
  px(ctx, 4, 72, 88, 7, 'rgba(0,0,0,0.28)');

  // Stone chimney on right side
  px(ctx, 72, 4, 12, 24, '#475569');
  px(ctx, 74, 6, 8, 20, '#64748b');
  px(ctx, 71, 3, 14, 3, '#334155');

  // Log cabin walls
  px(ctx, 6, 36, 84, 40, '#4a2916');
  px(ctx, 8, 38, 80, 36, '#7c4829');
  // Horizontal log beams
  for (let y = 40; y < 74; y += 5) {
    px(ctx, 8, y, 80, 1, '#5c341e');
    px(ctx, 8, y + 3, 80, 1, '#9a5b34');
  }
  // Stone foundation
  px(ctx, 6, 70, 84, 6, '#475569');
  px(ctx, 8, 71, 80, 3, '#64748b');

  // Timber roof (layered pine shingles)
  px(ctx, 2, 22, 92, 16, '#3b2010');
  px(ctx, 4, 15, 88, 19, '#581c87');
  px(ctx, 8, 9, 80, 12, '#7e22ce');
  px(ctx, 14, 5, 68, 6, '#9333ea');
  for (let x = 8; x < 88; x += 8) {
    px(ctx, x, 16, 2, 16, '#4c1d95');
  }
  // Mossy eaves & roof trim
  px(ctx, 4, 32, 88, 4, '#2e1065');
  px(ctx, 8, 36, 80, 3, 'rgba(0,0,0,0.2)');

  // Warm glowing cabin windows
  const drawCabinWindow = (wx, wy) => {
    px(ctx, wx, wy, 14, 13, '#3f2212');
    px(ctx, wx + 1, wy + 1, 12, 11, '#fbbf24');
    px(ctx, wx + 2, wy + 2, 4, 4, '#fef08a');
    px(ctx, wx + 6, wy + 1, 2, 11, '#3f2212');
    px(ctx, wx + 1, wy + 6, 12, 1, '#3f2212');
  };
  drawCabinWindow(12, 45);
  drawCabinWindow(70, 45);

  // Arcade Marquee Sign centered above door (x=25..55)
  px(ctx, 25, 25, 30, 11, '#0f172a');
  px(ctx, 26, 26, 28, 9, '#1e1b4b');
  px(ctx, 27, 27, 26, 1, '#ec4899');
  px(ctx, 27, 33, 26, 1, '#22d3ee');
  // Neon "ARCADE" pixel bars
  px(ctx, 29, 29, 4, 3, '#facc15');
  px(ctx, 34, 29, 4, 3, '#4ade80');
  px(ctx, 39, 29, 4, 3, '#38bdf8');
  px(ctx, 44, 29, 4, 3, '#f472b6');
  px(ctx, 49, 29, 3, 3, '#facc15');

  // Porch Lanterns flanking door
  px(ctx, 27, 52, 4, 6, '#334155');
  px(ctx, 28, 53, 2, 4, '#fde047');
  px(ctx, 49, 52, 4, 6, '#334155');
  px(ctx, 50, 53, 2, 4, '#fde047');

  // Door aligned pixel-perfectly to tile col + 2 (x=32..48), row + 4 (y=64..80)
  px(ctx, 32, 50, 16, 26, '#2e190d');
  px(ctx, 34, 52, 12, 24, '#9a5b34');
  px(ctx, 36, 54, 8, 7, '#a855f7'); // neon window
  px(ctx, 37, 55, 6, 5, '#e9d5ff');
  px(ctx, 43, 64, 2, 2, '#facc15'); // brass knob
  // Porch doormat at bottom of tile (x=32..48, y=76..80)
  px(ctx, 33, 76, 14, 4, '#dc2626');
  px(ctx, 34, 77, 12, 2, '#facc15');

  return canvas;
}

// 4x6 tiles = 64x96 coastal lighthouse; door aligned pixel-perfectly to tile col + 1 (x=16..32), row + 5 (y=72..96)
function makeLighthouseBuilding() {
  const { canvas, ctx } = createCanvas(64, 96);

  // Ground shadow
  px(ctx, 4, 88, 56, 8, 'rgba(0,0,0,0.28)');

  // Cupola finial & red lantern cap
  px(ctx, 31, 1, 2, 4, '#facc15');
  px(ctx, 25, 4, 14, 4, '#dc2626');
  px(ctx, 23, 7, 18, 3, '#991b1b');

  // Glass lantern dome at top
  px(ctx, 22, 10, 20, 12, '#0f172a');
  px(ctx, 24, 11, 16, 10, '#bae6fd');
  px(ctx, 26, 12, 12, 8, '#fde047');
  px(ctx, 29, 13, 6, 6, '#fef9c3');
  // Lantern mullions
  px(ctx, 31, 10, 2, 12, '#334155');
  px(ctx, 23, 15, 18, 1, '#334155');

  // Gallery observation deck & railing
  px(ctx, 16, 22, 32, 4, '#334155');
  px(ctx, 17, 21, 30, 2, '#64748b');
  for (let rx = 18; rx <= 44; rx += 4) {
    px(ctx, rx, 19, 1, 3, '#cbd5e1');
  }
  px(ctx, 17, 19, 30, 1, '#e2e8f0');

  // Red-and-white striped tapering tower (y=26..70)
  const bands = [
    { y: 26, h: 9, x: 20, w: 24, color: '#f8fafc', shade: '#cbd5e1' },
    { y: 35, h: 9, x: 18, w: 28, color: '#dc2626', shade: '#991b1b' },
    { y: 44, h: 9, x: 16, w: 32, color: '#f8fafc', shade: '#cbd5e1' },
    { y: 53, h: 9, x: 14, w: 36, color: '#dc2626', shade: '#991b1b' },
    { y: 62, h: 8, x: 12, w: 40, color: '#f8fafc', shade: '#cbd5e1' }
  ];
  for (const b of bands) {
    px(ctx, b.x, b.y, b.w, b.h, b.color);
    px(ctx, b.x + b.w - 5, b.y, 5, b.h, b.shade);
    px(ctx, b.x, b.y, 2, b.h, 'rgba(255,255,255,0.2)');
  }

  // Tower porthole windows
  const drawPorthole = (wx, wy) => {
    px(ctx, wx, wy, 6, 6, '#334155');
    px(ctx, wx + 1, wy + 1, 4, 4, '#38bdf8');
    px(ctx, wx + 1, wy + 1, 2, 2, '#e0f2fe');
  };
  drawPorthole(29, 36);
  drawPorthole(29, 54);

  // Stone base (y=70..94)
  px(ctx, 8, 70, 48, 24, '#475569');
  px(ctx, 10, 72, 44, 20, '#64748b');
  px(ctx, 8, 70, 48, 2, '#94a3b8');
  // Stone block seams
  for (let sy = 76; sy < 92; sy += 5) {
    px(ctx, 10, sy, 44, 1, '#475569');
  }
  px(ctx, 40, 72, 1, 20, '#475569');
  px(ctx, 50, 76, 1, 16, '#475569');

  // Side window on stone base (right side)
  px(ctx, 40, 77, 10, 9, '#334155');
  px(ctx, 41, 78, 8, 7, '#fbbf24');
  px(ctx, 42, 79, 3, 3, '#fef08a');

  // Dark wooden door aligned pixel-perfectly to tile col + 1 (x=16..32), row + 5 (y=72..96)
  px(ctx, 16, 72, 16, 24, '#1e293b');
  px(ctx, 18, 74, 12, 20, '#451a03');
  px(ctx, 19, 75, 10, 18, '#5c341b');
  px(ctx, 21, 77, 6, 5, '#7dd3fc');
  px(ctx, 27, 84, 2, 2, '#facc15');
  // Stone threshold step at y=92..96
  px(ctx, 16, 92, 16, 4, '#94a3b8');
  px(ctx, 17, 94, 14, 2, '#64748b');

  return canvas;
}

// 5x4 tiles = 80x64 domed Sky Observatory; door aligned to (col + 2, row + 3) -> x=32..48, y=48..64
function makeObservatoryBuilding() {
  const { canvas, ctx } = createCanvas(80, 64);

  // Ground shadow
  px(ctx, 4, 58, 72, 5, 'rgba(0,0,0,0.28)');

  // Marble lower walls (y=26..60)
  px(ctx, 6, 26, 68, 34, '#cbd5e1');
  px(ctx, 8, 28, 64, 30, '#f8fafc');
  px(ctx, 8, 54, 64, 4, '#e2e8f0');
  // Indigo & gold cornice
  px(ctx, 5, 25, 70, 3, '#312e81');
  px(ctx, 6, 27, 68, 1, '#fbbf24');

  // Vertical marble pilasters
  px(ctx, 8, 28, 3, 30, '#e2e8f0');
  px(ctx, 27, 28, 3, 30, '#e2e8f0');
  px(ctx, 50, 28, 3, 30, '#e2e8f0');
  px(ctx, 69, 28, 3, 30, '#e2e8f0');

  // Celestial indigo dome (y=4..26)
  px(ctx, 14, 18, 52, 8, '#1e1b4b');
  px(ctx, 18, 11, 44, 8, '#312e81');
  px(ctx, 24, 6, 32, 6, '#4338ca');
  px(ctx, 32, 4, 16, 3, '#6366f1');
  // Gold dome ribs & finial
  px(ctx, 39, 1, 2, 4, '#facc15');
  px(ctx, 14, 24, 52, 1, '#fbbf24');
  px(ctx, 28, 8, 1, 16, '#818cf8');
  px(ctx, 51, 8, 1, 16, '#818cf8');
  // Stars on dome
  px(ctx, 22, 15, 1, 1, '#fef08a');
  px(ctx, 35, 11, 1, 1, '#7dd3fc');
  px(ctx, 47, 17, 1, 1, '#fef08a');

  // Brass telescope barrel extending from upper-right dome aperture
  px(ctx, 50, 10, 6, 5, '#0f172a');
  px(ctx, 54, 7, 7, 3, '#d97706');
  px(ctx, 56, 6, 8, 3, '#f59e0b');
  px(ctx, 62, 5, 4, 3, '#fde047');
  px(ctx, 65, 5, 1, 2, '#bae6fd');

  // Arched starlight windows
  const drawObsWindow = (wx, wy) => {
    px(ctx, wx, wy, 12, 14, '#312e81');
    px(ctx, wx + 1, wy + 1, 10, 12, '#38bdf8');
    px(ctx, wx + 2, wy + 2, 4, 4, '#e0f2fe');
    px(ctx, wx + 5, wy + 1, 2, 12, '#312e81');
    px(ctx, wx + 1, wy + 7, 10, 1, '#312e81');
    px(ctx, wx - 1, wy + 14, 14, 2, '#fbbf24');
  };
  drawObsWindow(13, 35);
  drawObsWindow(55, 35);

  // Center entrance door aligned to (col + 2, row + 3) -> x=32..48, y=42..64
  px(ctx, 32, 40, 16, 20, '#1e1b4b');
  px(ctx, 33, 39, 14, 2, '#fbbf24');
  px(ctx, 34, 42, 12, 18, '#312e81');
  px(ctx, 35, 43, 10, 16, '#4338ca');
  // Glowing starlight door emblem & gold handle
  px(ctx, 39, 46, 2, 4, '#7dd3fc');
  px(ctx, 38, 47, 4, 2, '#e0f2fe');
  px(ctx, 43, 52, 2, 2, '#facc15');
  // Marble threshold step (y=60..64)
  px(ctx, 32, 60, 16, 4, '#e2e8f0');
  px(ctx, 33, 62, 14, 2, '#94a3b8');

  return canvas;
}

// 5x4 tiles = 80x64 curved turquoise-glass Aquarium & Bubble Dome; door aligned at (col+2, row+3) -> x=32..48, y=42..64
function makeAeroDomeBuilding() {
  const { canvas, ctx } = createCanvas(80, 64);
  px(ctx, 4, 58, 72, 6, 'rgba(0,0,0,0.2)');

  // Sleek white-chrome foundation & side buttresses
  px(ctx, 6, 34, 68, 26, '#cbd5e1');
  px(ctx, 8, 35, 64, 24, '#f8fafc');
  px(ctx, 6, 56, 68, 4, '#94a3b8');
  px(ctx, 8, 56, 64, 2, '#e2e8f0');

  // Curved turquoise-glass Aquarium Dome (y=4..36)
  px(ctx, 10, 22, 60, 14, '#0284c7');
  px(ctx, 14, 14, 52, 18, '#06b6d4');
  px(ctx, 20, 8, 40, 16, '#22d3ee');
  px(ctx, 28, 4, 24, 8, '#67e8f9');
  // Chrome structural dome ribs
  px(ctx, 10, 34, 60, 2, '#e2e8f0');
  px(ctx, 24, 10, 1, 24, '#cffafe');
  px(ctx, 55, 10, 1, 24, '#cffafe');
  px(ctx, 39, 4, 2, 24, '#e0f2fe');

  // Glossy white curved reflection arcs & bubbles
  px(ctx, 26, 6, 10, 2, '#ffffff');
  px(ctx, 20, 10, 6, 2, '#ecfeff');
  px(ctx, 16, 15, 3, 5, '#ffffff');
  px(ctx, 48, 12, 2, 2, '#ecfeff');
  px(ctx, 52, 16, 1, 1, '#ffffff');
  px(ctx, 31, 16, 2, 2, '#ecfeff');

  // Panoramic aquarium windows with tropical fish & kelp visible inside
  const drawAquaWindow = (wx, wy) => {
    px(ctx, wx, wy, 16, 14, '#0891b2');
    px(ctx, wx + 1, wy + 1, 14, 12, '#0ea5e9');
    px(ctx, wx + 2, wy + 2, 12, 10, '#22d3ee');
    // Kelp
    px(ctx, wx + 3, wy + 8, 1, 4, '#22c55e');
    px(ctx, wx + 12, wy + 7, 1, 5, '#4ade80');
    // Tropical orange & yellow fish
    px(ctx, wx + 5, wy + 5, 4, 2, '#f97316');
    px(ctx, wx + 7, wy + 5, 1, 2, '#ffffff');
    px(ctx, wx + 9, wy + 8, 3, 2, '#facc15');
    // Glass sheen
    px(ctx, wx + 2, wy + 2, 4, 1, '#ecfeff');
    px(ctx, wx + 2, wy + 3, 1, 3, '#ffffff');
  };
  drawAquaWindow(11, 39);
  drawAquaWindow(53, 39);

  // Glowing aqua entrance door aligned at (col+2, row+3) -> x=32..48, y=42..64
  px(ctx, 32, 40, 16, 20, '#0e7490');
  px(ctx, 33, 41, 14, 18, '#f8fafc');
  px(ctx, 34, 42, 12, 17, '#06b6d4');
  px(ctx, 35, 43, 10, 15, '#67e8f9');
  px(ctx, 39, 43, 2, 15, '#e0f2fe');
  px(ctx, 36, 45, 2, 5, '#ffffff');
  // Frosted crystal threshold (y=60..64)
  px(ctx, 32, 60, 16, 4, '#cffafe');
  px(ctx, 33, 61, 14, 2, '#ffffff');
  return canvas;
}

// 5x4 tiles = 80x64 sleek white-and-cyan eco-futurist pavilion/tower; door aligned at (col+2, row+3) -> x=32..48, y=42..64
function makeAeroTowerBuilding() {
  const { canvas, ctx } = createCanvas(80, 64);
  px(ctx, 4, 58, 72, 6, 'rgba(0,0,0,0.2)');

  // Sleek curved white eco-futurist tower body
  px(ctx, 12, 10, 56, 50, '#cbd5e1');
  px(ctx, 14, 8, 52, 51, '#f8fafc');
  px(ctx, 8, 30, 64, 30, '#e2e8f0');
  px(ctx, 10, 31, 60, 28, '#f8fafc');
  // Top curved crown
  px(ctx, 22, 3, 36, 7, '#e2e8f0');
  px(ctx, 26, 2, 28, 5, '#ffffff');

  // Cyan glass curtain wall facade
  px(ctx, 18, 14, 44, 24, '#0284c7');
  px(ctx, 20, 15, 40, 22, '#38bdf8');
  px(ctx, 22, 16, 36, 18, '#67e8f9');
  // Diagonal glass reflection streaks
  for (let i = 0; i < 8; i++) {
    px(ctx, 22 + i * 2, 26 - i, 3, 1, '#ffffff');
    px(ctx, 44 + i, 28 - i, 2, 1, '#ecfeff');
  }

  // Glowing blue Vista orb crest centered at top
  px(ctx, 35, 5, 10, 10, '#0284c7');
  px(ctx, 36, 6, 8, 8, '#22d3ee');
  px(ctx, 38, 8, 3, 3, '#4ade80');
  px(ctx, 37, 6, 3, 2, '#ffffff');

  // Green eco-terrace gardens on cantilevered white balconies
  const drawTerrace = (tx, ty, tw) => {
    px(ctx, tx, ty + 3, tw, 3, '#cbd5e1');
    px(ctx, tx, ty + 2, tw, 2, '#ffffff');
    px(ctx, tx + 1, ty, tw - 2, 3, '#16a34a');
    px(ctx, tx + 2, ty - 1, tw - 4, 3, '#22c55e');
    px(ctx, tx + 3, ty, 4, 1, '#86efac');
  };
  drawTerrace(6, 28, 16);
  drawTerrace(58, 28, 16);
  drawTerrace(16, 40, 12);
  drawTerrace(52, 40, 12);

  // Lower glass lobby windows
  px(ctx, 14, 45, 14, 10, '#0ea5e9');
  px(ctx, 15, 46, 12, 8, '#a5f3fc');
  px(ctx, 16, 47, 4, 2, '#ffffff');
  px(ctx, 52, 45, 14, 10, '#0ea5e9');
  px(ctx, 53, 46, 12, 8, '#a5f3fc');
  px(ctx, 54, 47, 4, 2, '#ffffff');

  // Glass entrance door aligned at (col+2, row+3) -> x=32..48, y=42..64
  px(ctx, 32, 41, 16, 19, '#94a3b8');
  px(ctx, 33, 42, 14, 17, '#ffffff');
  px(ctx, 34, 42, 12, 17, '#0284c7');
  px(ctx, 35, 43, 10, 15, '#67e8f9');
  px(ctx, 39, 43, 2, 15, '#ffffff');
  px(ctx, 36, 45, 2, 4, '#ecfeff');
  // Glossy white/aqua threshold (y=60..64)
  px(ctx, 32, 60, 16, 4, '#e0f2fe');
  px(ctx, 33, 61, 14, 2, '#ffffff');
  return canvas;
}

// 5x4 tiles = 80x64 dark chrome club facade; door aligned at (col+2, row+3) -> x=32..48, y=42..64
function makeCyberClubBuilding() {
  const { canvas, ctx } = createCanvas(80, 64);
  px(ctx, 4, 58, 72, 6, 'rgba(0,0,0,0.34)');

  // Dark chrome body & roof bevel
  px(ctx, 6, 14, 68, 46, '#0f172a');
  px(ctx, 8, 16, 64, 42, '#1e1b4b');
  px(ctx, 4, 11, 72, 6, '#334155');
  px(ctx, 6, 12, 68, 3, '#1e293b');
  px(ctx, 6, 11, 68, 1, '#ec4899');
  px(ctx, 8, 56, 64, 3, '#334155');

  // Hot-pink neon marquee sign centered at top
  px(ctx, 18, 4, 44, 11, '#020617');
  px(ctx, 19, 5, 42, 9, '#3b0764');
  px(ctx, 19, 5, 42, 1, '#ec4899');
  px(ctx, 19, 13, 42, 1, '#22d3ee');
  // Neon pixel equalizer / marquee letters
  px(ctx, 22, 8, 5, 3, '#f472b6');
  px(ctx, 29, 7, 5, 4, '#ec4899');
  px(ctx, 36, 8, 8, 3, '#22d3ee');
  px(ctx, 46, 7, 5, 4, '#ec4899');
  px(ctx, 53, 8, 5, 3, '#f472b6');

  // Equalizer windows flanking center
  const drawEqWindow = (wx, wy) => {
    px(ctx, wx, wy, 16, 16, '#020617');
    px(ctx, wx + 1, wy + 1, 14, 14, '#110a24');
    px(ctx, wx, wy, 16, 1, '#22d3ee');
    px(ctx, wx, wy + 15, 16, 1, '#ec4899');
    // Equalizer bars
    px(ctx, wx + 2, wy + 6, 2, 8, '#ec4899');
    px(ctx, wx + 5, wy + 4, 2, 10, '#a855f7');
    px(ctx, wx + 8, wy + 7, 2, 7, '#22d3ee');
    px(ctx, wx + 11, wy + 3, 2, 11, '#f472b6');
  };
  drawEqWindow(11, 26);
  drawEqWindow(53, 26);

  // Vertical neon side accent strips
  px(ctx, 7, 18, 2, 36, '#ec4899');
  px(ctx, 71, 18, 2, 36, '#22d3ee');

  // Pulsing magenta doorway at bottom center (x=32..48, y=40..64)
  px(ctx, 31, 38, 18, 22, '#020617');
  px(ctx, 32, 39, 16, 21, '#be185d');
  px(ctx, 34, 41, 12, 19, '#ec4899');
  px(ctx, 36, 43, 8, 16, '#f472b6');
  px(ctx, 38, 45, 4, 12, '#fbcfe8');
  px(ctx, 32, 60, 16, 4, '#22d3ee');
  px(ctx, 33, 61, 14, 2, '#ec4899');
  return canvas;
}

// 5x4 tiles = 80x64 dark-glass megatower hub; door aligned at (col+2, row+3) -> x=32..48, y=42..64
function makeCyberCorpBuilding() {
  const { canvas, ctx } = createCanvas(80, 64);
  px(ctx, 4, 58, 72, 6, 'rgba(0,0,0,0.34)');

  // Sleek dark-glass megatower silhouette
  px(ctx, 12, 6, 56, 54, '#0f172a');
  px(ctx, 14, 4, 52, 54, '#1e293b');
  px(ctx, 6, 26, 68, 34, '#0f172a');
  px(ctx, 8, 28, 64, 30, '#162033');
  // Top spire crown
  px(ctx, 26, 2, 28, 4, '#334155');
  px(ctx, 38, 0, 4, 3, '#22d3ee');

  // Dark-glass curtain wall facade with cyan reflections
  px(ctx, 18, 10, 44, 24, '#082f49');
  px(ctx, 20, 11, 40, 22, '#0e7490');
  for (let i = 0; i < 6; i++) {
    px(ctx, 22 + i * 3, 24 - i * 2, 4, 1, '#22d3ee');
  }

  // Glowing cyan holographic crest centered at top
  px(ctx, 34, 4, 12, 10, '#020617');
  px(ctx, 35, 5, 10, 8, '#0891b2');
  px(ctx, 37, 7, 6, 4, '#22d3ee');
  px(ctx, 39, 8, 2, 2, '#ecfeff');

  // Vertical neon strips
  px(ctx, 15, 12, 2, 44, '#22d3ee');
  px(ctx, 63, 12, 2, 44, '#22d3ee');
  px(ctx, 9, 30, 1, 26, '#ec4899');
  px(ctx, 70, 30, 1, 26, '#ec4899');

  // Lobby glass windows
  px(ctx, 13, 40, 14, 12, '#083344');
  px(ctx, 14, 41, 12, 10, '#06b6d4');
  px(ctx, 15, 42, 4, 2, '#a5f3fc');
  px(ctx, 53, 40, 14, 12, '#083344');
  px(ctx, 54, 41, 12, 10, '#06b6d4');
  px(ctx, 55, 42, 4, 2, '#a5f3fc');

  // Bright cyan glass doorway at bottom center (x=32..48, y=40..64)
  px(ctx, 32, 39, 16, 21, '#334155');
  px(ctx, 33, 40, 14, 19, '#0891b2');
  px(ctx, 34, 41, 12, 18, '#22d3ee');
  px(ctx, 35, 42, 10, 16, '#67e8f9');
  px(ctx, 39, 42, 2, 16, '#ecfeff');
  px(ctx, 32, 60, 16, 4, '#22d3ee');
  px(ctx, 33, 61, 14, 2, '#a5f3fc');
  return canvas;
}

// ---------- ARCADE CABINETS (16x24 base, 2 animated frames) ----------

function makeArcadeCabinet(type) {
  if (type === 'windows') {
    const frames = [];
    for (let f = 0; f < 2; f++) {
      const { canvas, ctx } = createCanvas(16, 24);
      // Floor shadow
      px(ctx, 1, 21, 14, 3, 'rgba(0,0,0,0.32)');
      // Wooden desk legs and under-desk shadow
      px(ctx, 2, 17, 2, 5, '#78350f');
      px(ctx, 12, 17, 2, 5, '#78350f');
      px(ctx, 4, 17, 8, 3, '#451a03');
      // Wooden desktop surface
      px(ctx, 1, 14, 14, 3, '#92400e');
      px(ctx, 1, 14, 14, 1, '#b45309');

      // Classic beige CRT PC monitor + desktop base
      px(ctx, 2, 2, 12, 10, '#a8a29e');
      px(ctx, 3, 2, 10, 9, '#e7e5e4');
      px(ctx, 5, 12, 6, 1, '#a8a29e');
      px(ctx, 3, 13, 10, 1, '#d6d3d1');
      // Monitor power LED
      px(ctx, 11, 10, 1, 1, f === 0 ? '#22c55e' : '#4ade80');

      // Monitor bezel & animated Windows 95 CRT screen
      px(ctx, 3, 3, 10, 7, '#57534e');
      px(ctx, 4, 4, 8, 5, '#008080'); // Windows 95 teal desktop
      px(ctx, 4, 8, 8, 1, '#c0c0c0'); // Start bar
      px(ctx, 4, 8, 2, 1, '#16a34a'); // Start button
      // Desktop icon + animated mini window
      px(ctx, 4, 5, 1, 1, '#f8fafc');
      px(ctx, 5 + f, 5, 5, 3, '#e2e8f0');
      px(ctx, 5 + f, 5, 5, 1, '#000080');

      // Beige keyboard and mouse on wooden desk
      px(ctx, 3, 15, 9, 2, '#d6d3d1');
      px(ctx, 4, 15, 7, 1, '#a8a29e');
      px(ctx, 13, 15, 1, 2, '#e7e5e4');

      frames.push(canvas);
    }
    return frames;
  }

  const palettes = {
    snake: { body: '#16a34a', dark: '#14532d', trim: '#4ade80', marquee: '#22c55e' },
    shooter: { body: '#2563eb', dark: '#1e3a8a', trim: '#60a5fa', marquee: '#38bdf8' },
    breakout: { body: '#dc2626', dark: '#7f1d1d', trim: '#f87171', marquee: '#fb923c' },
    runner: { body: '#9333ea', dark: '#581c87', trim: '#c084fc', marquee: '#ec4899' },
    gta1: { body: '#d97706', dark: '#78350f', trim: '#fbbf24', marquee: '#f59e0b' },
    mario: { body: '#dc2626', dark: '#1e3a8a', trim: '#3b82f6', marquee: '#facc15' },
    tetris: { body: '#0891b2', dark: '#312e81', trim: '#22d3ee', marquee: '#818cf8' },
    minecraft: { body: '#78350f', dark: '#64748b', trim: '#22c55e', marquee: '#4ade80' },
    rhythm: { body: '#e11d48', dark: '#881337', trim: '#fb7185', marquee: '#f43f5e' }
  };
  const pal = palettes[type];
  const frames = [];

  for (let f = 0; f < 2; f++) {
    const { canvas, ctx } = createCanvas(16, 24);
    // Floor shadow
    px(ctx, 1, 21, 14, 3, 'rgba(0,0,0,0.32)');
    // Cabinet frame
    px(ctx, 2, 1, 12, 21, pal.dark);
    px(ctx, 3, 2, 10, 19, pal.body);
    // Illuminated marquee header
    px(ctx, 3, 2, 10, 3, '#0f172a');
    px(ctx, 4, 3, 8, 1, f === 0 ? pal.marquee : '#fef08a');
    // CRT screen bezel
    px(ctx, 3, 6, 10, 8, '#0f172a');
    px(ctx, 4, 7, 8, 6, '#020617');

    // Animated game graphics on CRT
    if (type === 'snake') {
      px(ctx, 5, 9, 3, 1, '#4ade80');
      px(ctx, 7 + f, 10, 2, 1, '#22c55e');
      px(ctx, 10, 8 + f, 1, 1, '#ef4444');
    } else if (type === 'shooter') {
      px(ctx, 5 + f, 8, 2, 1, '#f472b6');
      px(ctx, 9 - f, 8, 2, 1, '#facc15');
      px(ctx, 7, 9 + f, 1, 1, '#38bdf8');
      px(ctx, 7, 11, 2, 1, '#f8fafc');
    } else if (type === 'breakout') {
      px(ctx, 4, 7, 3, 1, '#ef4444');
      px(ctx, 8, 7, 4, 1, '#facc15');
      px(ctx, 5 + f * 3, 9 + f, 1, 1, '#ffffff');
      px(ctx, 6 + f, 12, 4, 1, '#38bdf8');
    } else if (type === 'gta1') {
      // Top-down road, player car, and flashing red/blue police sirens
      px(ctx, 5, 7, 6, 6, '#334155');
      px(ctx, 7, 7 + f, 1, 2, '#fde047');
      px(ctx, 7, 11 - f, 1, 1, '#fde047');
      px(ctx, 8, 9, 2, 3, '#f59e0b');
      px(ctx, 8, 10, 2, 1, '#fef08a');
      px(ctx, 5, 8, 2, 2, '#f8fafc');
      px(ctx, 5, 7, 1, 1, f === 0 ? '#ef4444' : '#3b82f6');
      px(ctx, 6, 7, 1, 1, f === 0 ? '#3b82f6' : '#ef4444');
    } else if (type === 'mario') {
      // Sky, brick ledge, gold coin, and jumping red character
      px(ctx, 4, 7, 8, 6, '#38bdf8');
      px(ctx, 4, 12, 8, 1, '#b45309');
      px(ctx, 8, 10, 3, 1, '#c2410c');
      px(ctx, 9, 8 - f, 1, 2, '#facc15');
      px(ctx, 5, 10 - f, 2, 1, '#ef4444');
      px(ctx, 5, 11 - f, 2, 1, '#2563eb');
    } else if (type === 'tetris') {
      // Stacked colorful blocks and falling tetromino
      px(ctx, 4, 12, 3, 1, '#ef4444');
      px(ctx, 7, 12, 2, 1, '#facc15');
      px(ctx, 9, 11, 3, 2, '#22c55e');
      px(ctx, 5, 11, 2, 1, '#a855f7');
      px(ctx, 6, 7 + f, 3, 1, '#06b6d4');
      px(ctx, 7, 8 + f, 1, 1, '#06b6d4');
    } else if (type === 'minecraft') {
      // Emerald green grass-top marquee trim
      px(ctx, 2, 1, 12, 1, '#22c55e');
      px(ctx, 3, 2, 10, 1, '#4ade80');
      px(ctx, 5, 2, 2, 1, '#22c55e');
      px(ctx, 10, 2, 2, 1, '#22c55e');
      // Blue sky, drifting white pixel cloud, and 3D-shaded green/brown voxel cube
      px(ctx, 4, 7, 8, 6, '#38bdf8');
      px(ctx, 5 + f * 2, 8, 3, 1, '#f8fafc');
      px(ctx, 6 + f * 2, 7, 1, 1, '#ffffff');
      px(ctx, 6, 9, 4, 1, '#4ade80');
      px(ctx, 6, 9, 2, 1, '#86efac');
      px(ctx, 6, 10, 2, 1, '#22c55e');
      px(ctx, 8, 10, 2, 1, '#15803d');
      px(ctx, 6, 11, 2, 2, '#b45309');
      px(ctx, 8, 11, 2, 2, '#78350f');
    } else if (type === 'rhythm') {
      // 4-lane falling rhythm notes + neon beatline
      px(ctx, 5, 7, 1, 5, '#1e293b');
      px(ctx, 7, 7, 1, 5, '#1e293b');
      px(ctx, 9, 7, 1, 5, '#1e293b');
      px(ctx, 4, 7 + f * 2, 2, 1, '#f43f5e');
      px(ctx, 6, 10 + f, 2, 1, '#38bdf8');
      px(ctx, 8, 8 + (1 - f) * 2, 2, 1, '#facc15');
      px(ctx, 10, 9 + f, 2, 1, '#c084fc');
      px(ctx, 4, 12, 8, 1, f === 0 ? '#fb7185' : '#22d3ee');
      px(ctx, f === 0 ? 6 : 10, 12, 2, 1, '#f8fafc');
    } else {
      // Forest runner
      px(ctx, 4, 12, 8, 1, '#22c55e');
      px(ctx, 5, 9 - f, 2, 2, '#facc15');
      px(ctx, 10 - f * 2, 10, 1, 2, '#ec4899');
    }

    // Control deck (joystick + buttons)
    px(ctx, 2, 14, 12, 3, pal.trim);
    px(ctx, 4, 14, 2, 2, '#0f172a');
    px(ctx, 9, 15, 1, 1, '#ef4444');
    px(ctx, 11, 15, 1, 1, '#facc15');
    // Coin door
    px(ctx, 5, 18, 6, 3, '#1e293b');
    px(ctx, 6, 19, 1, 1, '#f97316');

    frames.push(canvas);
  }
  return frames;
}

// ---------- CHARACTER SPRITES (16x20, 4 directions x 4 frames) ----------

function makeCharacterSheet({
  hair,
  shirt,
  pants,
  hat = null,
  visor = null,
  hatStyle = 'default',
  goldButtons = false,
  stripeColor = null,
  cloakStyle = null,
  trimColor = null,
  headphones = null
}) {
  const dirs = ['down', 'up', 'left', 'right'];
  const sheet = {};

  for (const dir of dirs) {
    sheet[dir] = [];
    for (let frame = 0; frame < 4; frame++) {
      const { canvas, ctx } = createCanvas(16, 20);
      const step = frame === 1 ? -1 : frame === 3 ? 1 : 0;
      const bob = frame === 1 || frame === 3 ? 1 : 0;

      px(ctx, 3, 17, 10, 3, 'rgba(0,0,0,0.28)');

      const leftLegY = 14 + (step === -1 ? -1 : 0);
      const rightLegY = 14 + (step === 1 ? -1 : 0);
      px(ctx, 4, leftLegY, 3, 4, pants);
      px(ctx, 9, rightLegY, 3, 4, pants);
      px(ctx, 4, leftLegY + 3, 3, 2, '#1e293b');
      px(ctx, 9, rightLegY + 3, 3, 2, '#1e293b');

      px(ctx, 3, 9 + bob, 10, 6, shirt);
      if (cloakStyle === 'astronomer') {
        // Flowing starry indigo astronomer cloak with gold trim
        px(ctx, 2, 10 + bob, 12, 6, '#312e81');
        px(ctx, 3, 14 + bob, 10, 2, '#1e1b4b');
        px(ctx, 3, 9 + bob, 10, 1, '#facc15');
        if (dir === 'down') {
          px(ctx, 7, 10 + bob, 2, 5, '#fbbf24');
          px(ctx, 4, 12 + bob, 1, 1, '#7dd3fc');
          px(ctx, 11, 13 + bob, 1, 1, '#fef08a');
        } else if (dir === 'up') {
          px(ctx, 4, 11 + bob, 1, 1, '#fef08a');
          px(ctx, 10, 12 + bob, 1, 1, '#7dd3fc');
          px(ctx, 7, 14 + bob, 2, 1, '#facc15');
        } else if (hatStyle === 'astronomer') {
          // Pointed starry astronomer hat with gold band
          px(ctx, 1, 2 + bob, 14, 2, '#1e1b4b');
          px(ctx, 3, 1 + bob, 10, 1, '#facc15');
          px(ctx, 4, 0 + bob, 8, 2, '#312e81');
          px(ctx, 6, 0 + bob, 4, 1, '#4338ca');
          px(ctx, 8, 0 + bob, 1, 1, '#fef08a');
        } else {
          px(ctx, 6, 12 + bob, 1, 1, '#7dd3fc');
          px(ctx, 9, 13 + bob, 1, 1, '#fef08a');
        }
      } else if (stripeColor) {
        px(ctx, 3, 10 + bob, 10, 1, stripeColor);
        px(ctx, 3, 12 + bob, 10, 1, stripeColor);
        px(ctx, 3, 14 + bob, 10, 1, stripeColor);
      } else if (goldButtons) {
        if (dir === 'down') {
          px(ctx, 7, 9 + bob, 2, 6, '#0f172a');
          px(ctx, 5, 10 + bob, 1, 1, '#facc15');
          px(ctx, 10, 10 + bob, 1, 1, '#facc15');
          px(ctx, 5, 12 + bob, 1, 1, '#facc15');
          px(ctx, 10, 12 + bob, 1, 1, '#facc15');
          px(ctx, 5, 14 + bob, 1, 1, '#facc15');
          px(ctx, 10, 14 + bob, 1, 1, '#facc15');
        } else if (dir === 'left' || dir === 'right') {
          const bx = dir === 'left' ? 4 : 11;
          px(ctx, bx, 11 + bob, 1, 1, '#facc15');
          px(ctx, bx, 13 + bob, 1, 1, '#facc15');
        }
      } else if (trimColor) {
        if (dir === 'down') {
          px(ctx, 5, 9 + bob, 6, 1, trimColor);
          px(ctx, 7, 9 + bob, 2, 6, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
          px(ctx, 4, 10 + bob, 2, 2, '#ffffff');
        } else if (dir === 'up') {
          px(ctx, 4, 10 + bob, 8, 1, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
        } else {
          px(ctx, dir === 'left' ? 4 : 10, 10 + bob, 2, 3, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
        }
      } else if (dir === 'down') {
        px(ctx, 7, 10 + bob, 2, 5, '#f8fafc');
      } else if (dir === 'up') {
        px(ctx, 4, 10 + bob, 8, 4, '#d97706');
      }

      const armOffset = step;
      if (dir === 'left') {
        px(ctx, 6, 10 + bob + armOffset, 3, 4, '#fde68a');
      } else if (dir === 'right') {
        px(ctx, 7, 10 + bob - armOffset, 3, 4, '#fde68a');
      } else {
        px(ctx, 2, 10 + bob + armOffset, 2, 4, '#fde68a');
        px(ctx, 12, 10 + bob - armOffset, 2, 4, '#fde68a');
      }

      px(ctx, 3, 2 + bob, 10, 8, '#fde68a');
      px(ctx, 3, 1 + bob, 10, 3, hair);
      if (dir === 'up') {
        px(ctx, 3, 2 + bob, 10, 7, hair);
      } else if (trimColor) {
        if (dir === 'down') {
          px(ctx, 5, 9 + bob, 6, 1, trimColor);
          px(ctx, 7, 9 + bob, 2, 6, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
          px(ctx, 4, 10 + bob, 2, 2, '#ffffff');
        } else if (dir === 'up') {
          px(ctx, 4, 10 + bob, 8, 1, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
        } else {
          px(ctx, dir === 'left' ? 4 : 10, 10 + bob, 2, 3, trimColor);
          px(ctx, 3, 14 + bob, 10, 1, trimColor);
        }
      } else if (dir === 'down') {
        px(ctx, 5, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 9, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 5, 5 + bob, 1, 1, '#ffffff');
        px(ctx, 9, 5 + bob, 1, 1, '#ffffff');
      } else if (dir === 'left') {
        px(ctx, 7, 2 + bob, 6, 5, hair);
        px(ctx, 4, 5 + bob, 2, 2, '#0f172a');
      } else if (dir === 'right') {
        px(ctx, 3, 2 + bob, 6, 5, hair);
        px(ctx, 10, 5 + bob, 2, 2, '#0f172a');
      }

      if (hat) {
        if (hatStyle === 'captain') {
          // White captain cap with navy brim & gold anchor badge
          px(ctx, 2, 0 + bob, 12, 3, hat);
          px(ctx, 3, 0 + bob, 10, 1, '#e2e8f0');
          px(ctx, 3, 2 + bob, 10, 1, '#0f172a');
          if (dir === 'down') {
            px(ctx, 7, 1 + bob, 2, 1, '#facc15');
            px(ctx, 3, 3 + bob, 10, 1, '#0f172a');
          } else if (dir === 'left') {
            px(ctx, 1, 2 + bob, 4, 2, '#0f172a');
          } else if (dir === 'right') {
            px(ctx, 11, 2 + bob, 4, 2, '#0f172a');
          }
        } else if (hatStyle === 'beanie') {
          // Yellow knit beanie with ribbed cuff
          px(ctx, 3, 0 + bob, 10, 3, hat);
          px(ctx, 5, 0 + bob, 6, 1, '#fef08a');
          px(ctx, 2, 2 + bob, 12, 2, '#ca8a04');
          px(ctx, 3, 2 + bob, 10, 1, hat);
        } else if (hatStyle === 'astronomer') {
          // Pointed starry astronomer hat with gold band
          px(ctx, 1, 2 + bob, 14, 2, '#1e1b4b');
          px(ctx, 3, 1 + bob, 10, 1, '#facc15');
          px(ctx, 4, 0 + bob, 8, 2, '#312e81');
          px(ctx, 6, 0 + bob, 4, 1, '#4338ca');
          px(ctx, 8, 0 + bob, 1, 1, '#fef08a');
        } else {
          px(ctx, 2, 0 + bob, 12, 3, hat);
          px(ctx, 4, 0 + bob, 8, 1, '#ffffff');
          if (dir === 'down') px(ctx, 3, 3 + bob, 10, 1, hat);
          if (dir === 'left') px(ctx, 1, 2 + bob, 4, 2, hat);
          if (dir === 'right') px(ctx, 11, 2 + bob, 4, 2, hat);
        }
      }

      if (visor && dir !== 'up') {
        px(ctx, 4, 4 + bob, 8, 2, visor);
      }

      if (headphones) {
        px(ctx, 3, 0 + bob, 10, 1, headphones);
        if (dir === 'down' || dir === 'up') {
          px(ctx, 2, 1 + bob, 1, 3, '#cbd5e1');
          px(ctx, 13, 1 + bob, 1, 3, '#cbd5e1');
          px(ctx, 2, 4 + bob, 2, 4, headphones);
          px(ctx, 12, 4 + bob, 2, 4, headphones);
          px(ctx, 2, 5 + bob, 1, 2, '#38bdf8');
          px(ctx, 13, 5 + bob, 1, 2, '#38bdf8');
        } else if (dir === 'left') {
          px(ctx, 9, 1 + bob, 1, 3, '#cbd5e1');
          px(ctx, 8, 4 + bob, 3, 4, headphones);
          px(ctx, 9, 5 + bob, 1, 2, '#38bdf8');
        } else if (dir === 'right') {
          px(ctx, 6, 1 + bob, 1, 3, '#cbd5e1');
          px(ctx, 5, 4 + bob, 3, 4, headphones);
          px(ctx, 6, 5 + bob, 1, 2, '#38bdf8');
        }
      }

      sheet[dir].push(canvas);
    }
  }
  return sheet;
}

function drawPixelRows(ctx, rows, palette, offsetY = 0) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y + offsetY, 1, 1);
    }
  }
}

// Gemini Waifu ("Gemini娘・四角星猫耳") 16x20 pixel sprite sheet (4 dirs x 4 frames)
function makeGeminiWaifuSheet() {
  const palette = {
    E: '#4c51bf', // outer cat ear / deep periwinkle
    P: '#f9a8d4', // inner cat ear pink
    h: '#6d7ff2', // periwinkle hair
    H: '#93a5fd', // bright periwinkle hair highlight
    m: '#8b7cf6', // mid lavender hair
    l: '#c084fc', // lilac-pink hair tips & fluffy tail
    S: '#ffffff', // Gemini star core / white shawl / lace / socks
    c: '#67e8f9', // cyan star glow
    g: '#facc15', // gold waist chain / trim
    s: '#ffe4d6', // skin
    b: '#fda4af', // rosy blush
    e: '#312e81', // dark indigo lashes / boot detail
    a: '#f59e0b', // warm golden-amber eyes
    d: '#1e1b4b', // dark navy bodice / skirt / boots
    v: '#3b2478', // violet bodice / skirt accent
    w: '#e2e8f0', // off-white shawl / lace shadow
    t: '#a78bfa'  // lavender trim / platform boot sole
  };

  const upperDown = (frame) => [
    '..E..........E..',
    '.EPh.hhhhhh.hPE.',
    '.EPhHHHHHHHHcPE.',
    '.hhHHHHhHhHcScH.',
    '.hhhseSsseSschh.',
    '.hhmbaessseamhh.',
    '.mmmhsssssshmmm.',
    '.mSSdddcSdddSSm.',
    'mSwSdvddScdvSwSm',
    'lStmdgdggdgdmtSl',
    frame === 1 ? 'lmlddvddddvddll.' : frame === 3 ? '.mlddvddddvddlll' : 'lmlddvddddvddll.',
    frame === 1 ? 'll.SwSSwSwSSw.ll' : frame === 3 ? '.llSwSSwSwSSwlll' : '.llSwSSwSwSSwll.'
  ];

  const upperUp = (frame) => [
    '..E..........E..',
    '.Ehh.hhhhhh.hhE.',
    '.EhhHHHHHHHHhhE.',
    '.hhhHHHHHHHHhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhmhhhhhhhhmhh.',
    '.mmhhhhhhhhhhmm.',
    '.mSmhhhhhhhhmSm.',
    'mSwmmhmmmmhmmwSm',
    'lmtmmmmmmmmmmtml',
    frame === 1 ? 'lllmdvvddvvdmlll' : frame === 3 ? '.llmdvvddvvdmlll' : 'lllmdvvddvvdmlll',
    frame === 1 ? 'll.SwSSwSwSSwllH' : frame === 3 ? 'HllSwSSwSwSSw.ll' : '.llSwSSwSwSSwllH'
  ];

  const upperLeft = (frame) => [
    '....E......E....',
    '...EPhhhhhhhE...',
    '...EPhHHHHHhh...',
    '..hhhHHHHHhhhh..',
    '..hhseSshhhhhm..',
    '..hhbasemhhhhm..',
    '...mhssshhhmmm..',
    '...mSSdddhmmmm..',
    '..mSwSddvhmmml..',
    '..ltmdgdgmllll..',
    frame === 1 ? '...ldddvdllllH..' : frame === 3 ? '...ldddvdll.lH..' : '...ldddvdllll...',
    frame === 1 ? '...SwSSwSll.lH..' : frame === 3 ? '...SwSSwSlllH...' : '...SwSSwSlllH...'
  ];

  // Clean symmetrical mirror of upperLeft + star hairpin accent on right profile
  const mirrorRow = (row) => row.split('').reverse().join('');
  const upperRightSynced = (frame) => {
    const mirrored = upperLeft(frame).map(mirrorRow);
    // Add glowing Gemini star hairpin on her left/front side in right-facing profile
    mirrored[2] = '...hhHHHHHcPE...';
    mirrored[3] = '..hhhhHHHHcSc...';
    mirrored[4] = '..mhhhhhhSsceh..';
    return mirrored;
  };

  const drawLegsFrontBack = (ctx, frame) => {
    const lUp = frame === 1 ? -1 : 0;
    const rUp = frame === 3 ? -1 : 0;
    const drawLeg = (x, dy) => {
      px(ctx, x, 12 + dy, 2, 1, palette.s);
      px(ctx, x, 13 + dy, 2, 2, palette.S);
      px(ctx, x, 14 + dy, 1, 1, palette.w);
      px(ctx, x, 15 + dy, 2, 2, palette.d);
      px(ctx, x, 16 + dy, 1, 1, palette.e);
      px(ctx, x, 17 + dy, 2, 1, palette.t);
    };
    drawLeg(4, lUp);
    drawLeg(10, rUp);
  };

  const drawLegsSide = (ctx, dir, frame) => {
    const lx = dir === 'left' ? 5 : 9;
    const rx = dir === 'left' ? 9 : 5;
    const drawLeg = (x, dy) => {
      px(ctx, x, 12 + dy, 2, 1, palette.s);
      px(ctx, x, 13 + dy, 2, 2, palette.S);
      px(ctx, x, 15 + dy, 2, 2, palette.d);
      px(ctx, x, 17 + dy, 2, 1, palette.t);
    };
    if (frame === 1) {
      drawLeg(lx - 1, -1);
      drawLeg(rx, 0);
    } else if (frame === 3) {
      drawLeg(lx, 0);
      drawLeg(rx + 1, -1);
    } else {
      drawLeg(6, 0);
      drawLeg(8, 0);
    }
  };

  const sheet = { down: [], up: [], left: [], right: [] };

  for (const dir of ['down', 'up', 'left', 'right']) {
    for (let frame = 0; frame < 4; frame++) {
      const { canvas, ctx } = createCanvas(16, 20);
      const bob = frame === 1 || frame === 3 ? 1 : 0;

      // Ground shadow
      px(ctx, 3, 17, 10, 3, 'rgba(0,0,0,0.28)');

      // Legs & platform boots
      if (dir === 'down' || dir === 'up') {
        drawLegsFrontBack(ctx, frame);
      } else {
        drawLegsSide(ctx, dir, frame);
      }

      // Upper body + cat ears + wavy gradient hair + outfit
      const rows =
        dir === 'down'
          ? upperDown(frame)
          : dir === 'up'
          ? upperUp(frame)
          : dir === 'left'
          ? upperLeft(frame)
          : upperRightSynced(frame);

      drawPixelRows(ctx, rows, palette, bob);

      sheet[dir].push(canvas);
    }
  }

  return sheet;
}

function makeCatSprite() {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    const { canvas, ctx } = createCanvas(16, 16);
    px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.22)');
    px(ctx, 4, 8, 8, 6, '#f97316');
    px(ctx, 5, 9, 6, 4, '#fdba74');
    px(ctx, 4, 4, 8, 6, '#f97316');
    px(ctx, 4, 2, 2, 2, '#ea580c');
    px(ctx, 10, 2, 2, 2, '#ea580c');
    px(ctx, 5, 6, 2, 1, '#0f172a');
    px(ctx, 9, 6, 2, 1, '#0f172a');
    px(ctx, 12, f === 0 ? 7 : 6, 2, 4, '#ea580c');
    frames.push(canvas);
  }
  return frames;
}

function makeClawdSprite() {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    const { canvas, ctx } = createCanvas(16, 16);
    // Soft ground shadow
    px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.24)');
    // Six tiny crab legs
    px(ctx, 2, 11, 2, 2, '#c2410c');
    px(ctx, 3, 12, 2, 2, '#ea580c');
    px(ctx, 12, 11, 2, 2, '#c2410c');
    px(ctx, 11, 12, 2, 2, '#ea580c');
    px(ctx, 5, 13, 1, 1, '#c2410c');
    px(ctx, 10, 13, 1, 1, '#c2410c');
    // Plump coral-orange shell
    px(ctx, 4, 7, 8, 5, '#ea580c');
    px(ctx, 5, 6, 6, 5, '#f97316');
    px(ctx, 6, 7, 4, 2, '#fdba74');
    // Eyes
    px(ctx, 6, 8, 1, 2, '#0f172a');
    px(ctx, 9, 8, 1, 2, '#0f172a');
    // Snapping pincers alternating per frame
    const yL = f === 0 ? 3 : 4;
    const yR = f === 0 ? 4 : 3;
    px(ctx, 2, yL, 3, 3, '#f97316');
    px(ctx, 2, yL, 1, 1, '#fed7aa');
    px(ctx, 3, yL + 3, 1, 2, '#ea580c');
    px(ctx, 11, yR, 3, 3, '#f97316');
    px(ctx, 13, yR, 1, 1, '#fed7aa');
    px(ctx, 12, yR + 3, 1, 2, '#ea580c');
    frames.push(canvas);
  }
  return frames;
}

function makeRiceBowlSprite() {
  const { canvas, ctx } = createCanvas(16, 16);
  // Soft shadow
  px(ctx, 3, 13, 10, 2, 'rgba(0,0,0,0.22)');
  // Porcelain white-and-blue bowl
  px(ctx, 3, 8, 10, 4, '#f8fafc');
  px(ctx, 4, 12, 8, 2, '#cbd5e1');
  px(ctx, 3, 9, 10, 1, '#2563eb');
  px(ctx, 5, 10, 6, 1, '#3b82f6');
  // Fluffy white rice mound
  px(ctx, 4, 6, 8, 2, '#ffffff');
  px(ctx, 5, 5, 6, 2, '#ffffff');
  px(ctx, 6, 6, 4, 1, '#e2e8f0');
  // Warm steam wisps
  px(ctx, 6, 2, 1, 2, 'rgba(255,255,255,0.65)');
  px(ctx, 10, 3, 1, 1, 'rgba(255,255,255,0.65)');
  // Glowing cyan Token sparkles perched on top
  px(ctx, 7, 4, 2, 2, '#38bdf8');
  px(ctx, 7, 4, 1, 1, '#bae6fd');
  px(ctx, 9, 5, 2, 1, '#38bdf8');
  return canvas;
}

// ---------- ZONE MINIGAME KIOSKS (16x20 base, 2 animated frames) ----------

function makeZoneKiosk(theme) {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    const { canvas, ctx } = createCanvas(16, 20);
    px(ctx, 2, 17, 12, 3, theme === 'aero' ? 'rgba(14,116,144,0.28)' : 'rgba(0,0,0,0.28)');

    if (theme === 'town') {
      // Cozy timber stand base & counter
      px(ctx, 3, 12, 10, 6, '#78350f');
      px(ctx, 4, 13, 8, 5, '#92400e');
      px(ctx, 5, 14, 6, 3, '#b45309');
      px(ctx, 2, 11, 12, 2, '#d97706');
      px(ctx, 2, 11, 12, 1, '#fbbf24');
      // Timber posts
      px(ctx, 3, 5, 1, 6, '#78350f');
      px(ctx, 12, 5, 1, 6, '#78350f');
      // Crimson-and-cream striped awning
      px(ctx, 1, 2, 14, 3, '#dc2626');
      px(ctx, 2, 1, 12, 1, '#991b1b');
      for (let x = 2; x < 14; x += 4) {
        px(ctx, x, 2, 2, 3, '#fef2f2');
      }
      px(ctx, 1, 5, 14, 1, '#7f1d1d');
      // Glowing mini screen
      px(ctx, 4, 6, 8, 5, '#1e293b');
      px(ctx, 5, 7, 6, 3, '#0f172a');
      px(ctx, 5 + f, 8, 2, 1, '#4ade80');
      px(ctx, 8 - f, 7, 2, 1, '#facc15');
      px(ctx, 10, 9, 1, 1, f === 0 ? '#f87171' : '#fef08a');
      // Counter controls
      px(ctx, 5, 12, 1, 1, '#ef4444');
      px(ctx, 9, 12, 2, 1, '#38bdf8');
    } else if (theme === 'forest') {
      // Gnarled mossy log & stump console
      px(ctx, 3, 15, 10, 3, '#451a03');
      px(ctx, 2, 16, 12, 2, '#5c3a21');
      px(ctx, 4, 8, 8, 9, '#78350f');
      px(ctx, 5, 9, 6, 7, '#92400e');
      // Lush moss patches
      px(ctx, 3, 7, 10, 2, '#16a34a');
      px(ctx, 4, 6, 7, 2, '#22c55e');
      px(ctx, 5, 6, 3, 1, '#4ade80');
      px(ctx, 3, 13, 2, 3, '#16a34a');
      px(ctx, 11, 14, 2, 2, '#22c55e');
      // Carved hollow glowing screen
      px(ctx, 5, 10, 6, 4, '#052e16');
      px(ctx, 6, 11, 4, 2, '#14532d');
      px(ctx, 6 + f, 11, 1, 1, '#fde047');
      px(ctx, 8 - f, 12, 2, 1, '#86efac');
      // Woodland firefly-lantern crook above stump
      px(ctx, 10, 2, 1, 5, '#78350f');
      px(ctx, 7, 2, 4, 1, '#78350f');
      px(ctx, 6, 3, 3, 3, '#1e293b');
      px(ctx, 7, 4, 1, 1, f === 0 ? '#fde047' : '#fef08a');
      // Drifting fireflies
      px(ctx, 3, f === 0 ? 4 : 3, 1, 1, '#fde047');
      px(ctx, 13, f === 0 ? 5 : 6, 1, 1, '#bef264');
    } else if (theme === 'harbor') {
      // Nautical navy-and-brass boardwalk stand
      px(ctx, 3, 4, 10, 14, '#172554');
      px(ctx, 4, 5, 8, 12, '#1e3a8a');
      // Brass trim & corner rivets
      px(ctx, 2, 16, 12, 2, '#ca8a04');
      px(ctx, 3, 4, 10, 1, '#eab308');
      px(ctx, 3, 11, 10, 1, '#eab308');
      px(ctx, 4, 5, 1, 1, '#facc15');
      px(ctx, 11, 5, 1, 1, '#facc15');
      // Top beacon dome
      px(ctx, 6, 1, 4, 3, '#ca8a04');
      px(ctx, 7, 2, 2, 1, f === 0 ? '#38bdf8' : '#fef08a');
      // Animated wave screen
      px(ctx, 4, 6, 8, 5, '#0f172a');
      px(ctx, 5, 7, 6, 3, '#082f49');
      px(ctx, 5, 8, 6, 2, '#0284c7');
      px(ctx, 5 + f, 8, 2, 1, '#7dd3fc');
      px(ctx, 9 - f, 7, 2, 1, '#bae6fd');
      // Brass helm dial on lower cabinet
      px(ctx, 6, 13, 4, 3, '#ca8a04');
      px(ctx, 7, 14, 2, 1, '#fef08a');
    } else if (theme === 'sky') {
      // Pale marble & indigo celestial astrolabe stand
      px(ctx, 3, 15, 10, 3, '#cbd5e1');
      px(ctx, 4, 14, 8, 2, '#e2e8f0');
      px(ctx, 5, 8, 6, 7, '#f8fafc');
      px(ctx, 6, 9, 4, 5, '#e2e8f0');
      // Indigo starlight inlay screen
      px(ctx, 6, 10, 4, 3, '#1e1b4b');
      px(ctx, 6 + f, 11, 1, 1, '#c4b5fd');
      px(ctx, 8, 10 + f, 1, 1, '#fef08a');
      // Brass astrolabe ring & twinkling star orb
      px(ctx, 4, 2, 8, 6, '#d97706');
      px(ctx, 5, 1, 6, 8, '#fbbf24');
      px(ctx, 5, 2, 6, 6, '#1e1b4b');
      px(ctx, 6, 3, 4, 4, '#312e81');
      // Twinkling star core
      px(ctx, 7, 4, 2, 2, f === 0 ? '#fef08a' : '#e0e7ff');
      px(ctx, 7, f === 0 ? 3 : 2, 1, 1, '#ffffff');
      px(ctx, f === 0 ? 6 : 9, 5, 1, 1, '#a5b4fc');
    } else if (theme === 'cyber') {
      // 'cyber': neon cyan/magenta holographic arcade kiosk matching kioskAero dimensions (16x20)
      px(ctx, 3, 15, 10, 3, '#0f172a');
      px(ctx, 4, 14, 8, 2, '#1e293b');
      px(ctx, 5, 11, 6, 4, '#0f172a');
      px(ctx, 6, 12, 4, 2, f === 0 ? '#ec4899' : '#22d3ee');
      // Neon holographic visor hood
      px(ctx, 2, 2, 12, 9, '#1e1b4b');
      px(ctx, 3, 1, 10, 1, f === 0 ? '#22d3ee' : '#ec4899');
      px(ctx, 2, 3, 1, 7, '#ec4899');
      px(ctx, 13, 3, 1, 7, '#22d3ee');
      // Holographic screen
      px(ctx, 4, 3, 8, 7, '#020617');
      px(ctx, 5, 4 + f, 6, 1, '#22d3ee');
      px(ctx, 5, 6, 4, 1, '#ec4899');
      px(ctx, 6, 8 - f, 5, 1, '#a855f7');
      // Floating holo spark
      px(ctx, 13, 2 + f, 2, 2, f === 0 ? '#22d3ee' : '#ec4899');
    } else {
      // 'aero': sleek white-and-cyan glossy Frutiger Aero bubble-pod terminal
      px(ctx, 3, 15, 10, 3, '#94a3b8');
      px(ctx, 4, 14, 8, 2, '#e2e8f0');
      px(ctx, 5, 11, 6, 4, '#f8fafc');
      // Translucent cyan bubble-pod housing
      px(ctx, 2, 3, 12, 9, '#06b6d4');
      px(ctx, 3, 2, 10, 10, '#22d3ee');
      px(ctx, 3, 3, 10, 8, '#f8fafc');
      // Glossy aqua interface screen
      px(ctx, 4, 4, 8, 6, '#0284c7');
      px(ctx, 5, 5, 6, 4, '#38bdf8');
      // Specular glass highlight & animated bubbles / eco-leaf
      px(ctx, 4, 4, 3, 1, '#ffffff');
      px(ctx, 5, 7, 2, 1, '#4ade80');
      px(ctx, 8, 7 - f, 2, 2, '#a5f3fc');
      px(ctx, 9, 7 - f, 1, 1, '#ffffff');
      // Floating translucent mini-bubble
      px(ctx, 13, 3 + f, 2, 2, '#67e8f9');
      px(ctx, 13, 3 + f, 1, 1, '#ffffff');
    }

    frames.push(canvas);
  }
  return frames;
}

function makeCyberNpcSheet({
  hairMain,
  hairHi,
  coatMain,
  coatDark,
  trimPrimary,
  trimSecondary,
  visorColor = null,
  hoodColor = null,
  scarfColor = null,
  bootColor = '#22d3ee'
}) {
  const dirs = ['down', 'up', 'left', 'right'];
  const sheet = {};

  for (const dir of dirs) {
    sheet[dir] = [];
    for (let frame = 0; frame < 2; frame++) {
      const { canvas, ctx } = createCanvas(16, 20);
      const bob = frame === 1 ? 1 : 0;

      // Ground shadow
      px(ctx, 3, 17, 10, 3, 'rgba(0,0,0,0.34)');

      // Legs & neon boots
      px(ctx, 4, 14, 3, 3, '#0f172a');
      px(ctx, 9, 14, 3, 3, '#0f172a');
      px(ctx, 4, 16, 3, 2, bootColor);
      px(ctx, 9, 16, 3, 2, bootColor);
      px(ctx, 4, 17, 3, 1, '#0f172a');
      px(ctx, 9, 17, 3, 1, '#0f172a');

      // Jacket / Netrunner coat torso
      px(ctx, 3, 9 + bob, 10, 6, coatMain);
      px(ctx, 4, 10 + bob, 8, 4, coatDark);
      // Sleek cybernetic trim
      px(ctx, 3, 9 + bob, 1, 6, trimPrimary);
      px(ctx, 12, 9 + bob, 1, 6, trimSecondary);
      px(ctx, 3, 14 + bob, 10, 1, frame === 0 ? trimPrimary : trimSecondary);

      if (dir === 'down') {
        px(ctx, 7, 10 + bob, 2, 4, trimPrimary);
      } else if (dir === 'up') {
        px(ctx, 5, 11 + bob, 6, 1, trimSecondary);
      }

      // Arms
      if (dir === 'left') {
        px(ctx, 6, 10 + bob, 3, 4, coatDark);
        px(ctx, 6, 13 + bob, 2, 1, '#fde68a');
      } else if (dir === 'right') {
        px(ctx, 7, 10 + bob, 3, 4, coatDark);
        px(ctx, 8, 13 + bob, 2, 1, '#fde68a');
      } else {
        px(ctx, 2, 10 + bob, 2, 4, coatMain);
        px(ctx, 12, 10 + bob, 2, 4, coatMain);
        px(ctx, 2, 13 + bob, 2, 1, '#fde68a');
        px(ctx, 12, 13 + bob, 2, 1, '#fde68a');
      }

      // Optional flowing cyber scarf (Zero)
      if (scarfColor) {
        px(ctx, 4, 8 + bob, 8, 2, scarfColor);
        if (dir === 'left') {
          px(ctx, 10, 9 + bob + (frame === 1 ? 1 : 0), 4, 2, scarfColor);
        } else if (dir === 'right') {
          px(ctx, 2, 9 + bob + (frame === 1 ? 1 : 0), 4, 2, scarfColor);
        } else {
          px(ctx, 10, 9 + bob, 2, 3 + frame, scarfColor);
        }
      }

      // Head & face
      px(ctx, 3, 2 + bob, 10, 7, '#fde68a');
      if (hoodColor) {
        px(ctx, 2, 0 + bob, 12, 4, hoodColor);
        px(ctx, 2, 2 + bob, 2, 6, hoodColor);
        px(ctx, 12, 2 + bob, 2, 6, hoodColor);
        if (dir === 'up') {
          px(ctx, 2, 1 + bob, 12, 8, hoodColor);
          px(ctx, 4, 2 + bob, 8, 1, trimPrimary);
        }
      }

      // Hair
      px(ctx, 3, 1 + bob, 10, 3, hairMain);
      px(ctx, 4, 1 + bob, 5, 2, hairHi);
      if (dir === 'down') {
        // Asymmetric bangs
        px(ctx, 3, 3 + bob, 3, 3, hairHi);
        px(ctx, 11, 3 + bob, 2, 2, hairMain);
      } else if (dir === 'up' && !hoodColor) {
        px(ctx, 3, 2 + bob, 10, 7, hairMain);
        px(ctx, 4, 3 + bob, 4, 4, hairHi);
      } else if (dir === 'left') {
        px(ctx, 7, 2 + bob, 6, 5, hairMain);
        px(ctx, 4, 3 + bob, 2, 2, hairHi);
      } else if (dir === 'right') {
        px(ctx, 3, 2 + bob, 6, 5, hairMain);
        px(ctx, 10, 3 + bob, 2, 2, hairHi);
      }

      // Eyes or glowing neon-magenta visor
      if (visorColor && dir !== 'up') {
        const vx = dir === 'left' ? 3 : dir === 'right' ? 6 : 4;
        const vw = dir === 'left' || dir === 'right' ? 7 : 8;
        px(ctx, vx, 4 + bob, vw, 2, visorColor);
        px(ctx, vx + 1, 4 + bob, vw - 2, 1, frame === 0 ? '#fbcfe8' : '#ffffff');
      } else if (dir === 'down') {
        px(ctx, 5, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 9, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 5, 5 + bob, 1, 1, trimPrimary);
        px(ctx, 9, 5 + bob, 1, 1, trimPrimary);
      } else if (dir === 'left') {
        px(ctx, 4, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 4, 5 + bob, 1, 1, trimPrimary);
      } else if (dir === 'right') {
        px(ctx, 10, 5 + bob, 2, 2, '#0f172a');
        px(ctx, 11, 5 + bob, 1, 1, trimPrimary);
      }

      sheet[dir].push(canvas);
    }
  }
  return sheet;
}

export function buildSpriteAtlas() {
  const tree = makeTreeSprites();
  const pine = makePineSprites();
  const palm = makePalmSprites();
  const sakura = makeSakuraSprites();
  const aeroTree = makeAeroTreeSprites();
  const windTurbine = makeWindTurbineSprites();
  const cyberPillar = makeCyberPillarSprites();

  return {
    grass: [makeGrassTile(0), makeGrassTile(1), makeGrassTile(2)],
    forestGrass: [makeForestGrassTile(0), makeForestGrassTile(1), makeForestGrassTile(2)],
    path: [makePathTile(0), makePathTile(1)],
    forestPath: makeForestPathTile(),
    water: [makeWaterTile(0), makeWaterTile(1)],
    bridge: makeBridgeTile(),
    logBridge: makeLogBridgeTile(),
    woodFloor: [makeWoodFloorTile(0), makeWoodFloorTile(1)],
    carpet: makeCarpetTiles(),
    wall: makeWallTiles(),
    exitMat: makeExitMatTile(),
    cloudVoid: [makeCloudVoidTile(0), makeCloudVoidTile(1)],
    marbleTile: [makeMarbleTile(0), makeMarbleTile(1)],
    stoneSteps: makeStoneStepsTile(),
    aeroWater: [makeAeroWaterTile(0), makeAeroWaterTile(1)],
    aeroGrass: [makeAeroGrassTile(0), makeAeroGrassTile(1), makeAeroGrassTile(2)],
    aeroGlass: [makeAeroGlassTile(0), makeAeroGlassTile(1)],
    aeroBridge: makeAeroBridgeTile(),
    cyberVoid: [makeCyberVoidTile(0), makeCyberVoidTile(1)],
    cyberAsphalt: [makeCyberAsphaltTile(0), makeCyberAsphaltTile(1), makeCyberAsphaltTile(2)],
    cyberCrosswalk: [makeCyberCrosswalkTile(0), makeCyberCrosswalkTile(1)],
    cyberRail: [makeCyberRailTile(0), makeCyberRailTile(1)],
    sand: [makeSandTile(0), makeSandTile(1), makeSandTile(2)],
    boardwalk: makeBoardwalkTile(),
    surf: [makeSurfTile(0), makeSurfTile(1)],
    ocean: [makeOceanTile(0), makeOceanTile(1)],
    tallGrass: [makeTallGrassFrame(0), makeTallGrassFrame(1)],
    fence: makeFenceTile(),
    hedge: makeHedgeTile(),
    sign: makeSignTile(),
    lamp: makeLampTile(),
    lantern: makeLanternTile(),
    rock: makeRockTile(),
    fallenLog: makeFallenLogTile(),
    mushroom: makeMushroomTile(),
    berryBush: makeBerryBushTile(),
    woodpile: makeWoodpileTile(),
    plant: makePlantTile(),
    bookshelf: makeBookshelfTile(),
    scoreboard: makeScoreboardTile(),
    anchor: makeAnchorTile(),
    crate: makeCrateTile(),
    barrel: makeBarrelTile(),
    bollard: makeBollardTile(),
    lifebuoy: makeLifebuoyTile(),
    fishingRipple: [makeFishingRippleTile(0), makeFishingRippleTile(1)],
    treeBase: tree.base,
    treeCanopy: tree.canopy,
    pineBase: pine.base,
    pineCanopy: pine.canopy,
    palmBase: palm.base,
    palmCanopy: palm.canopy,
    sakuraBase: sakura.base,
    sakuraCanopy: sakura.canopy,
    aeroTreeBase: aeroTree.base,
    aeroTreeCanopy: aeroTree.canopy,
    windTurbineBase: windTurbine.base,
    windTurbineTop: windTurbine.top,
    cyberLamp: [makeCyberLampTile(0), makeCyberLampTile(1)],
    cyberBillboard: [makeCyberBillboardTile(0), makeCyberBillboardTile(1)],
    cyberTerminal: [makeCyberTerminalTile(0), makeCyberTerminalTile(1)],
    cyberDeck: [makeCyberDeckTile(0), makeCyberDeckTile(1)],
    cyberVending: makeCyberVendingTile(),
    cyberPillarBase: cyberPillar.base,
    cyberPillarTop: cyberPillar.top,
    cyberHolo: [makeCyberHolo(0), makeCyberHolo(1)],
    pedestal: [makeWeatherPedestal(0), makeWeatherPedestal(1)],
    jukebox: [makeJukebox(0), makeJukebox(1)],
    aeroGlobe: [makeAeroGlobe(0), makeAeroGlobe(1)],
    aeroAquarium: [makeAeroAquarium(0), makeAeroAquarium(1)],
    aeroLamp: [makeAeroLamp(0), makeAeroLamp(1)],
    aeroStereo: [makeAeroStereo(0), makeAeroStereo(1)],
    fountain: [makeFountain(0), makeFountain(1)],
    aeroFountain: [makeAeroFountain(0), makeAeroFountain(1)],
    campfire: [makeCampfire(0), makeCampfire(1)],
    fireplace: [makeFireplace(0), makeFireplace(1)],
    boat: [makeBoatSprite(0), makeBoatSprite(1)],
    buildings: {
      about: makeBuilding({
        roofMain: '#dc2626',
        roofDark: '#991b1b',
        roofLight: '#ef4444',
        wall: '#fef3c7',
        trim: '#d97706',
        accent: '#b45309'
      }),
      projects: makeBuilding({
        roofMain: '#2563eb',
        roofDark: '#1e3a8a',
        roofLight: '#3b82f6',
        wall: '#f1f5f9',
        trim: '#64748b',
        accent: '#1d4ed8'
      }),
      skills: makeBuilding({
        roofMain: '#d97706',
        roofDark: '#92400e',
        roofLight: '#f59e0b',
        wall: '#ffedd5',
        trim: '#9a3412',
        accent: '#c2410c'
      }),
      contact: makeBuilding({
        roofMain: '#16a34a',
        roofDark: '#14532d',
        roofLight: '#22c55e',
        wall: '#ecfdf5',
        trim: '#047857',
        accent: '#15803d'
      }),
      hut: makeForestHutBuilding(),
      lighthouse: makeLighthouseBuilding(),
      observatory: makeObservatoryBuilding(),
      aeroDome: makeAeroDomeBuilding(),
      aeroTower: makeAeroTowerBuilding(),
      cyberClub: makeCyberClubBuilding(),
      cyberCorp: makeCyberCorpBuilding()
    },
    arcades: {
      snake: makeArcadeCabinet('snake'),
      shooter: makeArcadeCabinet('shooter'),
      breakout: makeArcadeCabinet('breakout'),
      runner: makeArcadeCabinet('runner'),
      minecraft: makeArcadeCabinet('minecraft'),
      gta1: makeArcadeCabinet('gta1'),
      mario: makeArcadeCabinet('mario'),
      tetris: makeArcadeCabinet('tetris'),
      windows: makeArcadeCabinet('windows'),
      rhythm: makeArcadeCabinet('rhythm')
    },
    kioskTown: makeZoneKiosk('town'),
    kioskForest: makeZoneKiosk('forest'),
    kioskHarbor: makeZoneKiosk('harbor'),
    kioskSky: makeZoneKiosk('sky'),
    kioskAero: makeZoneKiosk('aero'),
    kioskCyber: makeZoneKiosk('cyber'),
    player: makeGeminiWaifuSheet(),
    ...buildAiChanSprites(),
    npcGuide: makeCharacterSheet({
      hair: '#92400e',
      shirt: '#16a34a',
      pants: '#1e293b'
    }),
    npcProf: makeCharacterSheet({
      hair: '#94a3b8',
      shirt: '#f8fafc',
      pants: '#475569'
    }),
    npcRanger: makeCharacterSheet({
      hair: '#78350f',
      shirt: '#15803d',
      pants: '#3f6212',
      hat: '#92400e'
    }),
    npcArcade: makeCharacterSheet({
      hair: '#1e293b',
      shirt: '#9333ea',
      pants: '#0f172a',
      visor: '#22d3ee'
    }),
    npcCaptain: makeCharacterSheet({
      hair: '#78350f',
      shirt: '#1e3a8a',
      pants: '#0f172a',
      hat: '#f8fafc',
      hatStyle: 'captain',
      goldButtons: true
    }),
    npcSailor: makeCharacterSheet({
      hair: '#b45309',
      shirt: '#f8fafc',
      pants: '#1e3a8a',
      hat: '#facc15',
      hatStyle: 'beanie',
      stripeColor: '#2563eb'
    }),
    npcAstronomer: makeCharacterSheet({
      hair: '#e0e7ff',
      shirt: '#312e81',
      pants: '#1e1b4b',
      hat: '#1e1b4b',
      hatStyle: 'astronomer',
      cloakStyle: 'astronomer'
    }),
    npcAqua: makeCharacterSheet({
      hair: '#06b6d4',
      shirt: '#f8fafc',
      pants: '#0e7490',
      trimColor: '#22d3ee'
    }),
    npcVista: makeCharacterSheet({
      hair: '#0284c7',
      shirt: '#10b981',
      pants: '#0f766e',
      trimColor: '#38bdf8',
      headphones: '#f8fafc'
    }),
    npcVex: makeCyberNpcSheet({
      hairMain: '#9333ea',
      hairHi: '#e2e8f0',
      coatMain: '#1e293b',
      coatDark: '#0f172a',
      trimPrimary: '#ec4899',
      trimSecondary: '#22d3ee',
      visorColor: '#ec4899',
      bootColor: '#22d3ee'
    }),
    npcZero: makeCyberNpcSheet({
      hairMain: '#06b6d4',
      hairHi: '#67e8f9',
      coatMain: '#0f172a',
      coatDark: '#020617',
      trimPrimary: '#22d3ee',
      trimSecondary: '#38bdf8',
      hoodColor: '#1e1b4b',
      scarfColor: '#22d3ee',
      bootColor: '#06b6d4'
    }),
    cat: makeCatSprite(),
    clawd: makeClawdSprite(),
    riceBowl: makeRiceBowlSprite()
  };
}
