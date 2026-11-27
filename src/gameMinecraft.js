// Minecraft 3D First-Person WebGL Voxel Engine for PalletWeb (480x360 Canvas)
// Includes procedural 16x16 pixel-art texture atlas, face-culled chunk mesher with
// per-vertex ambient occlusion, glowstone light propagation, dynamic sky/fog,
// 3D sheep entities, break particles, pulsing TNT craters, and Canvas 2D fallback.

const CANVAS_W = 480;
const CANVAS_H = 360;

const WX = 32;
const WY = 24;
const WZ = 32;
const WATER_LEVEL = 6;

const REACH_DIST = 6.5;
const TNT_FUSE_SEC = 1.5;
const UV_INSET = 0.002;

const BLOCK = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  COBBLESTONE: 4,
  OAK_LOG: 5,
  PLANKS: 6,
  LEAVES: 7,
  SAND: 8,
  WATER: 9,
  COAL_ORE: 10,
  GOLD_ORE: 11,
  DIAMOND_ORE: 12,
  BRICK: 13,
  GLASS: 14,
  GLOWSTONE: 15,
  TNT: 16,
  BEDROCK: 17,
};

// Atlas tile indices in the 16x16 grid (256x256 texture, 16x16 px per tile)
const TEX = {
  GRASS_TOP: 0,
  GRASS_SIDE: 1,
  DIRT: 2,
  STONE: 3,
  COBBLESTONE: 4,
  OAK_LOG_SIDE: 5,
  OAK_LOG_TOP: 6,
  PLANKS: 7,
  LEAVES: 8,
  SAND: 9,
  WATER: 10,
  COAL_ORE: 11,
  GOLD_ORE: 12,
  DIAMOND_ORE: 13,
  BRICK: 14,
  GLASS: 15,
  GLOWSTONE: 16,
  TNT_SIDE: 17,
  TNT_TOP: 18,
  BEDROCK: 19,
  WOOL: 20,
  SHEEP_FACE: 21,
  FLASH_WHITE: 22,
};

const BLOCK_INFO = {
  [BLOCK.GRASS]: { name: 'Grass', score: 5, color: '#4ade80', top: TEX.GRASS_TOP, side: TEX.GRASS_SIDE, bottom: TEX.DIRT },
  [BLOCK.DIRT]: { name: 'Dirt', score: 5, color: '#92572e', all: TEX.DIRT },
  [BLOCK.STONE]: { name: 'Stone', score: 10, color: '#7b8794', all: TEX.STONE },
  [BLOCK.COBBLESTONE]: { name: 'Cobble', score: 10, color: '#64748b', all: TEX.COBBLESTONE },
  [BLOCK.OAK_LOG]: { name: 'Oak Log', score: 8, color: '#7c4a21', top: TEX.OAK_LOG_TOP, side: TEX.OAK_LOG_SIDE, bottom: TEX.OAK_LOG_TOP },
  [BLOCK.PLANKS]: { name: 'Planks', score: 8, color: '#c98b49', all: TEX.PLANKS },
  [BLOCK.LEAVES]: { name: 'Leaves', score: 5, color: '#22c55e', all: TEX.LEAVES },
  [BLOCK.SAND]: { name: 'Sand', score: 5, color: '#e9d8a6', all: TEX.SAND },
  [BLOCK.WATER]: { name: 'Water', score: 0, color: '#38bdf8', all: TEX.WATER },
  [BLOCK.COAL_ORE]: { name: 'Coal Ore', score: 25, color: '#334155', all: TEX.COAL_ORE },
  [BLOCK.GOLD_ORE]: { name: 'Gold Ore', score: 50, color: '#facc15', all: TEX.GOLD_ORE },
  [BLOCK.DIAMOND_ORE]: { name: 'Diamond Ore', score: 100, color: '#22d3ee', all: TEX.DIAMOND_ORE },
  [BLOCK.BRICK]: { name: 'Bricks', score: 12, color: '#b4483a', all: TEX.BRICK },
  [BLOCK.GLASS]: { name: 'Glass', score: 5, color: '#bae6fd', all: TEX.GLASS },
  [BLOCK.GLOWSTONE]: { name: 'Glowstone', score: 20, color: '#fde047', all: TEX.GLOWSTONE, emissive: 1.0 },
  [BLOCK.TNT]: { name: 'TNT', score: 15, color: '#ef4444', top: TEX.TNT_TOP, side: TEX.TNT_SIDE, bottom: TEX.TNT_TOP },
  [BLOCK.BEDROCK]: { name: 'Bedrock', score: 0, color: '#1e293b', all: TEX.BEDROCK },
};

const HOTBAR_SLOTS = [
  { block: BLOCK.GRASS, label: 'Grass' },
  { block: BLOCK.STONE, label: 'Stone' },
  { block: BLOCK.COBBLESTONE, label: 'Cobble' },
  { block: BLOCK.OAK_LOG, label: 'Oak Log' },
  { block: BLOCK.PLANKS, label: 'Planks' },
  { block: BLOCK.LEAVES, label: 'Leaves' },
  { block: BLOCK.BRICK, label: 'Bricks' },
  { block: BLOCK.GLOWSTONE, label: 'Glowstone' },
  { block: BLOCK.TNT, label: 'TNT' },
];

const SKY_MODES = [
  {
    name: 'DAY',
    skyTop: [0.28, 0.62, 0.96],
    skyHorizon: [0.68, 0.87, 1.0],
    fog: [0.62, 0.83, 0.98],
    ambient: 1.0,
    sunColor: [1.0, 0.96, 0.72],
    sunElev: 0.72,
    sunAzim: 0.48,
    starAlpha: 0.0,
    cloudShade: [1.0, 1.0, 1.0],
  },
  {
    name: 'SUNSET',
    skyTop: [0.24, 0.21, 0.48],
    skyHorizon: [0.96, 0.52, 0.30],
    fog: [0.85, 0.49, 0.34],
    ambient: 0.70,
    sunColor: [1.0, 0.55, 0.22],
    sunElev: 0.14,
    sunAzim: -0.62,
    starAlpha: 0.28,
    cloudShade: [1.0, 0.74, 0.58],
  },
  {
    name: 'NIGHT',
    skyTop: [0.02, 0.04, 0.11],
    skyHorizon: [0.07, 0.11, 0.24],
    fog: [0.05, 0.08, 0.18],
    ambient: 0.30,
    sunColor: [0.86, 0.91, 1.0],
    sunElev: 0.56,
    sunAzim: -0.35,
    starAlpha: 0.95,
    cloudShade: [0.26, 0.32, 0.48],
  },
];

// HUD layout rectangles
const PILL_MODE = { x: 186, y: 3, w: 58, h: 18 };
const PILL_FLY = { x: 248, y: 3, w: 46, h: 18 };
const PILL_SKY = { x: 298, y: 3, w: 68, h: 18 };
const PILL_NEW = { x: 370, y: 3, w: 48, h: 18 };

const HOTBAR_SLOT_SIZE = 34;
const HOTBAR_GAP = 4;
const HOTBAR_W = HOTBAR_SLOTS.length * HOTBAR_SLOT_SIZE + (HOTBAR_SLOTS.length - 1) * HOTBAR_GAP;
const HOTBAR_X = Math.floor((CANVAS_W - HOTBAR_W) / 2);
const HOTBAR_Y = 318;

const PLAYER_HALF_W = 0.28;
const PLAYER_H = 1.75;
const EYE_HEIGHT = 1.52;

// Face descriptors: normal, face directional shade, and 4 CCW vertices (x,y,z) + (u0/u1, v0/v1)
// Vertex order is chosen consistently for CCW winding viewed from outside.
const FACES = [
  {
    // +Y Top
    dir: [0, 1, 0],
    shade: 1.0,
    kind: 'top',
    verts: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    aoAxes: [
      [1, 0, 0],
      [0, 0, 1],
    ],
  },
  {
    // -Y Bottom
    dir: [0, -1, 0],
    shade: 0.55,
    kind: 'bottom',
    verts: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    uvs: [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    aoAxes: [
      [1, 0, 0],
      [0, 0, 1],
    ],
  },
  {
    // -Z North
    dir: [0, 0, -1],
    shade: 0.84,
    kind: 'side',
    verts: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    aoAxes: [
      [1, 0, 0],
      [0, 1, 0],
    ],
  },
  {
    // +Z South
    dir: [0, 0, 1],
    shade: 0.84,
    kind: 'side',
    verts: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    aoAxes: [
      [1, 0, 0],
      [0, 1, 0],
    ],
  },
  {
    // +X East
    dir: [1, 0, 0],
    shade: 0.72,
    kind: 'side',
    verts: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    aoAxes: [
      [0, 0, 1],
      [0, 1, 0],
    ],
  },
  {
    // -X West
    dir: [-1, 0, 0],
    shade: 0.72,
    kind: 'side',
    verts: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    aoAxes: [
      [0, 0, 1],
      [0, 1, 0],
    ],
  },
];

const AO_CURVE = [0.46, 0.66, 0.83, 1.0];

export const MINECRAFT_GAME_META = {
  id: 'minecraft',
  title: 'MINECRAFT 3D',
  subtitle: 'First-Person 3D Voxel World',
  accentColor: '#22c55e',
  controlsHint: 'WASD: Move | Arrows/Drag: Look | Space: Jump | L-Click/Q: Mine | R-Click/E: Place | 1-9: Blocks | F: Fly | T: Sky',
  description: 'Explore a real 3D voxel island! Mine ores, build towers, detonate TNT & watch blocky sheep roam!',
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hash2D(ix, iz, seed) {
  let n = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}

function createRng(seed) {
  let s = seed >>> 0 || 1337;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getBlockFaceTile(block, kind) {
  const info = BLOCK_INFO[block];
  if (!info) return TEX.STONE;
  if (info.all !== undefined) return info.all;
  if (kind === 'top') return info.top;
  if (kind === 'bottom') return info.bottom;
  return info.side;
}

function isSolid(block) {
  return block !== BLOCK.AIR && block !== BLOCK.WATER;
}

function isOpaque(block) {
  return block !== BLOCK.AIR && block !== BLOCK.WATER && block !== BLOCK.GLASS;
}

function isTargetable(block) {
  return block !== BLOCK.AIR && block !== BLOCK.WATER;
}

function getTileUV(tileIndex) {
  const tx = tileIndex & 15;
  const ty = tileIndex >> 4;
  return [
    tx / 16 + UV_INSET,
    ty / 16 + UV_INSET,
    (tx + 1) / 16 - UV_INSET,
    (ty + 1) / 16 - UV_INSET,
  ];
}

// Build 256x256 procedural 16x16 pixel-art texture atlas
function buildTextureAtlasCanvas() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 256);

  const drawTile = (tileIdx, fn) => {
    const ox = (tileIdx & 15) * 16;
    const oy = (tileIdx >> 4) * 16;
    const px = (x, y, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(ox + x, oy + y, 1, 1);
    };
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(ox + x, oy + y, w, h);
    };
    const noiseFill = (palette, seed) => {
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = Math.floor(hash2D(x, y, seed) * palette.length);
          px(x, y, palette[idx]);
        }
      }
    };
    fn({ px, rect, noiseFill, ox, oy });
  };

  // 0: Grass Top
  drawTile(TEX.GRASS_TOP, ({ noiseFill, px }) => {
    noiseFill(['#4ba832', '#56bc3b', '#3f9629', '#61c945'], 11);
    px(3, 4, '#73d957');
    px(11, 10, '#73d957');
    px(7, 13, '#347d21');
  });

  // 1: Grass Side
  drawTile(TEX.GRASS_SIDE, ({ noiseFill, rect, px }) => {
    noiseFill(['#86522b', '#744522', '#945d34', '#683d1c'], 22);
    rect(0, 0, 16, 4, '#51b436');
    for (let x = 0; x < 16; x++) {
      const h = (x * 7 + 3) % 3;
      px(x, 0, '#62ca44');
      px(x, 4 + (h === 0 ? 1 : 0), '#3d8f27');
      if (h === 2) px(x, 4, '#51b436');
    }
  });

  // 2: Dirt
  drawTile(TEX.DIRT, ({ noiseFill, px }) => {
    noiseFill(['#855029', '#734420', '#965e33', '#663a1b'], 33);
    px(4, 5, '#593115');
    px(12, 11, '#593115');
  });

  // 3: Stone
  drawTile(TEX.STONE, ({ noiseFill, rect }) => {
    noiseFill(['#7f848a', '#70757c', '#8e939a', '#656a71'], 44);
    rect(2, 4, 4, 1, '#5d6268');
    rect(9, 10, 5, 1, '#989da4');
  });

  // 4: Cobblestone
  drawTile(TEX.COBBLESTONE, ({ rect, px }) => {
    rect(0, 0, 16, 16, '#4f545b');
    const stones = [
      [1, 1, 6, 4, '#7d838c'],
      [8, 1, 7, 5, '#70767f'],
      [1, 6, 4, 5, '#6a7079'],
      [6, 7, 6, 4, '#878e97'],
      [13, 7, 2, 4, '#717780'],
      [1, 12, 7, 3, '#7e848d'],
      [9, 12, 6, 3, '#696f78'],
    ];
    for (const [x, y, w, h, c] of stones) {
      rect(x, y, w, h, c);
      rect(x, y, w, 1, '#989fa8');
    }
    px(4, 3, '#61666e');
    px(10, 9, '#5e636b');
  });

  // 5: Oak Log Side
  drawTile(TEX.OAK_LOG_SIDE, ({ rect }) => {
    rect(0, 0, 16, 16, '#6b4221');
    for (let x = 0; x < 16; x += 2) {
      rect(x, 0, 1, 16, x % 4 === 0 ? '#553216' : '#7b4d28');
    }
    rect(3, 4, 1, 6, '#3e230e');
    rect(11, 7, 1, 7, '#3e230e');
  });

  // 6: Oak Log Top
  drawTile(TEX.OAK_LOG_TOP, ({ rect }) => {
    rect(0, 0, 16, 16, '#5c371a');
    rect(2, 2, 12, 12, '#c89b63');
    rect(4, 4, 8, 8, '#a67943');
    rect(6, 6, 4, 4, '#c89b63');
    rect(7, 7, 2, 2, '#8b6131');
  });

  // 7: Oak Planks
  drawTile(TEX.PLANKS, ({ rect }) => {
    rect(0, 0, 16, 16, '#ba8346');
    for (let y = 0; y < 16; y += 4) {
      rect(0, y, 16, 1, '#855727');
      rect(0, y + 1, 16, 1, '#cc9455');
    }
    rect(7, 0, 1, 4, '#855727');
    rect(13, 4, 1, 4, '#855727');
    rect(4, 8, 1, 4, '#855727');
    rect(11, 12, 1, 4, '#855727');
  });

  // 8: Leaves
  drawTile(TEX.LEAVES, ({ noiseFill, px }) => {
    noiseFill(['#2a7e28', '#359c32', '#21631f', '#44b53f'], 88);
    for (let i = 0; i < 18; i++) {
      const x = Math.floor(hash2D(i, 3, 91) * 16);
      const y = Math.floor(hash2D(i, 9, 91) * 16);
      px(x, y, '#174815');
    }
  });

  // 9: Sand
  drawTile(TEX.SAND, ({ noiseFill }) => {
    noiseFill(['#e6d59c', '#dcc98d', '#efe0ab', '#d1bd7f'], 99);
  });

  // 10: Water
  drawTile(TEX.WATER, ({ rect, px }) => {
    rect(0, 0, 16, 16, 'rgba(32, 150, 224, 0.78)');
    rect(2, 3, 5, 1, 'rgba(130, 216, 255, 0.85)');
    rect(9, 7, 5, 1, 'rgba(130, 216, 255, 0.85)');
    rect(3, 12, 6, 1, 'rgba(130, 216, 255, 0.85)');
    px(12, 2, 'rgba(200, 240, 255, 0.8)');
  });

  // Ores helper
  const drawOre = (seed, specks, c1, c2) => {
    drawTile(seed, ({ noiseFill, rect, px }) => {
      noiseFill(['#7c8188', '#6f747b', '#898e95', '#646970'], seed * 13);
      for (const [x, y] of specks) {
        rect(x, y, 2, 2, c1);
        px(x, y, c2);
      }
    });
  };
  drawOre(TEX.COAL_ORE, [[2, 3], [9, 2], [5, 7], [11, 8], [3, 12], [10, 13]], '#1c1f24', '#333942');
  drawOre(TEX.GOLD_ORE, [[3, 2], [10, 4], [5, 8], [11, 10], [2, 12], [8, 13]], '#eab308', '#fef08a');
  drawOre(TEX.DIAMOND_ORE, [[2, 3], [10, 3], [6, 7], [12, 9], [3, 12], [9, 12]], '#06b6d4', '#a5f3fc');

  // 14: Brick
  drawTile(TEX.BRICK, ({ rect }) => {
    rect(0, 0, 16, 16, '#cbd5e1');
    for (let row = 0; row < 4; row++) {
      const y = row * 4;
      const off = (row % 2) * 4;
      for (let col = -1; col < 3; col++) {
        const bx = col * 8 + off;
        rect(Math.max(0, bx), y, Math.min(7, 16 - bx), 3, row % 2 === 0 ? '#a84436' : '#993b2e');
        rect(Math.max(0, bx), y, Math.min(7, 16 - bx), 1, '#c05545');
      }
    }
  });

  // 15: Glass
  drawTile(TEX.GLASS, ({ rect, px }) => {
    rect(0, 0, 16, 16, 'rgba(186, 230, 253, 0.28)');
    rect(0, 0, 16, 1, '#d8f3ff');
    rect(0, 15, 16, 1, '#a5dcf6');
    rect(0, 0, 1, 16, '#d8f3ff');
    rect(15, 0, 1, 16, '#a5dcf6');
    px(3, 3, '#ffffff');
    px(4, 2, '#ffffff');
    px(11, 11, '#e0f2fe');
  });

  // 16: Glowstone
  drawTile(TEX.GLOWSTONE, ({ rect }) => {
    rect(0, 0, 16, 16, '#9c6c23');
    rect(1, 1, 14, 14, '#f59e0b');
    rect(2, 2, 5, 5, '#fef08a');
    rect(9, 2, 5, 5, '#fde047');
    rect(2, 9, 5, 5, '#fde047');
    rect(8, 8, 6, 6, '#fef9c3');
    rect(6, 5, 4, 4, '#ffffff');
  });

  // 17: TNT Side (red with white band + TNT lettering)
  drawTile(TEX.TNT_SIDE, ({ rect, px }) => {
    rect(0, 0, 16, 16, '#b91c1c');
    for (let x = 0; x < 16; x += 2) {
      rect(x, 0, 1, 16, '#dc2626');
    }
    rect(0, 5, 16, 6, '#f8fafc');
    rect(0, 5, 16, 1, '#cbd5e1');
    rect(0, 10, 16, 1, '#cbd5e1');
    // Pixel "T N T"
    // T (x=2..4)
    rect(2, 6, 3, 1, '#111827');
    rect(3, 7, 1, 3, '#111827');
    // N (x=6..9)
    rect(6, 6, 1, 4, '#111827');
    px(7, 7, '#111827');
    px(8, 8, '#111827');
    rect(9, 6, 1, 4, '#111827');
    // T (x=11..13)
    rect(11, 6, 3, 1, '#111827');
    rect(12, 7, 1, 3, '#111827');
  });

  // 18: TNT Top
  drawTile(TEX.TNT_TOP, ({ rect }) => {
    rect(0, 0, 16, 16, '#991b1b');
    for (let x = 1; x < 15; x += 2) {
      rect(x, 1, 1, 14, '#dc2626');
    }
    rect(5, 5, 6, 6, '#475569');
    rect(6, 6, 4, 4, '#1e293b');
  });

  // 19: Bedrock
  drawTile(TEX.BEDROCK, ({ noiseFill }) => {
    noiseFill(['#1f2937', '#111827', '#374151', '#0f172a'], 199);
  });

  // 20: Wool (for sheep)
  drawTile(TEX.WOOL, ({ noiseFill }) => {
    noiseFill(['#f8fafc', '#e2e8f0', '#f1f5f9', '#ffffff'], 210);
  });

  // 21: Sheep Face
  drawTile(TEX.SHEEP_FACE, ({ rect }) => {
    rect(0, 0, 16, 16, '#f1d3b3');
    rect(0, 0, 16, 4, '#f8fafc');
    rect(2, 6, 3, 2, '#ffffff');
    rect(3, 6, 2, 2, '#0f172a');
    rect(11, 6, 3, 2, '#ffffff');
    rect(11, 6, 2, 2, '#0f172a');
    rect(5, 11, 6, 3, '#e5989b');
  });

  // 22: Solid White Flash (for lit TNT blink)
  drawTile(TEX.FLASH_WHITE, ({ rect }) => {
    rect(0, 0, 16, 16, '#ffffff');
  });

  return canvas;
}

// Matrix helpers (column-major Float32Array(16))
function createPerspectiveMatrix(fovYRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovYRad * 0.5);
  const nf = 1.0 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1;
  m[14] = 2 * far * near * nf;
  return m;
}

function getCameraBasis(yaw, pitch) {
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  const fx = sy * cp;
  const fy = sp;
  const fz = -cy * cp;
  const rx = cy;
  const ry = 0;
  const rz = sy;
  // up = cross(right, forward)
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;
  return { fx, fy, fz, rx, ry, rz, ux, uy, uz };
}

function createViewMatrix(ex, ey, ez, basis) {
  const { fx, fy, fz, rx, ry, rz, ux, uy, uz } = basis;
  const m = new Float32Array(16);
  m[0] = rx; m[4] = ry; m[8] = rz; m[12] = -(rx * ex + ry * ey + rz * ez);
  m[1] = ux; m[5] = uy; m[9] = uz; m[13] = -(ux * ex + uy * ey + uz * ez);
  m[2] = -fx; m[6] = -fy; m[10] = -fz; m[14] = (fx * ex + fy * ey + fz * ez);
  m[15] = 1;
  return m;
}

function multiplyMat4(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

// WebGL Shaders
const WORLD_VS = `
  attribute vec3 aPos;
  attribute vec2 aUV;
  attribute float aShade;
  attribute float aEmissive;
  attribute float aAlpha;
  uniform mat4 uMVP;
  uniform vec3 uCamPos;
  varying vec2 vUV;
  varying float vShade;
  varying float vEmissive;
  varying float vAlpha;
  varying float vDist;
  void main() {
    gl_Position = uMVP * vec4(aPos, 1.0);
    vUV = aUV;
    vShade = aShade;
    vEmissive = aEmissive;
    vAlpha = aAlpha;
    vDist = length(aPos - uCamPos);
  }
`;

const WORLD_FS = `
  precision mediump float;
  uniform sampler2D uAtlas;
  uniform vec3 uFogColor;
  uniform float uAmbient;
  uniform float uFogStart;
  uniform float uFogEnd;
  varying vec2 vUV;
  varying float vShade;
  varying float vEmissive;
  varying float vAlpha;
  varying float vDist;
  void main() {
    vec4 tex = texture2D(uAtlas, vUV);
    if (tex.a < 0.08) discard;
    float light = clamp(vShade * uAmbient + vEmissive * 0.92, 0.12, 1.25);
    vec3 warmGlow = vec3(1.0, 0.88, 0.62) * (vEmissive * 0.25);
    vec3 lit = tex.rgb * light + warmGlow * tex.rgb;
    float fogFactor = clamp((vDist - uFogStart) / (uFogEnd - uFogStart), 0.0, 1.0);
    fogFactor = fogFactor * fogFactor;
    vec3 col = mix(lit, uFogColor, fogFactor);
    gl_FragColor = vec4(col, tex.a * vAlpha);
  }
`;

const LINE_VS = `
  attribute vec3 aPos;
  uniform mat4 uMVP;
  void main() {
    gl_Position = uMVP * vec4(aPos, 1.0);
  }
`;

const LINE_FS = `
  precision mediump float;
  uniform vec4 uColor;
  void main() {
    gl_FragColor = uColor;
  }
`;

const SKY_VS = `
  attribute vec2 aPos;
  varying vec2 vScreen;
  void main() {
    gl_Position = vec4(aPos, 0.999, 1.0);
    vScreen = aPos;
  }
`;

const SKY_FS = `
  precision mediump float;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyHorizon;
  uniform float uPitchOffset;
  varying vec2 vScreen;
  void main() {
    float t = clamp((vScreen.y + uPitchOffset) * 0.68 + 0.35, 0.0, 1.0);
    vec3 col = mix(uSkyHorizon, uSkyTop, pow(t, 0.78));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function drawText(ctx, text, x, y, {
  color = '#f8fafc',
  shadow = '#090d16',
  size = 11,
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
    ctx.fillText(text, x + 1, y + 1);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function createMinecraftGame(api = {}) {
  const safeApi = {
    setScore: typeof api.setScore === 'function' ? api.setScore : () => {},
    getBest: typeof api.getBest === 'function' ? api.getBest : () => 0,
    setStatus: typeof api.setStatus === 'function' ? api.setStatus : () => {},
    sfx: typeof api.sfx === 'function' ? api.sfx : () => {},
  };

  // World voxel storage
  const blocks = new Uint8Array(WX * WY * WZ);
  const lightMap = new Uint8Array(WX * WY * WZ); // 0..15 glowstone light

  // Game state
  let score = 0;
  let bestScore = safeApi.getBest() || 0;
  let mode = 'MINE'; // 'MINE' | 'BUILD'
  let flyMode = false;
  let skyIndex = 0; // 0: DAY, 1: SUNSET, 2: NIGHT
  let selectedSlot = 0;
  let worldTime = 0;
  let statusText = '';
  let statusTimer = 0;

  // Player state
  const player = {
    x: 16.5,
    y: 12,
    z: 22.5,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    pitch: -0.10,
    grounded: false,
    walkPhase: 0,
    swingTimer: 0,
  };

  // Entities
  let sheepList = [];
  let particles = [];
  let tntEntities = []; // { x, y, z, fuse, maxFuse }
  let clouds = [];
  let stars = [];

  // Input state
  const rawKeys = Object.create(null);
  let lastSpacePressTime = -10;
  let pointerDown = false;
  let dragMoved = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let downButton = 0;
  let totalDragDist = 0;

  // Mesh dirty flag & CPU mesh buffers
  let meshDirty = true;
  let opaqueVerts = new Float32Array(0);
  let opaqueVertCount = 0;
  let transVerts = new Float32Array(0);
  let transVertCount = 0;

  // Atlas & WebGL state (lazily created in browser)
  let atlasCanvas = null;
  let glCanvas = null;
  let gl = null;
  let glFailed = false;
  let glResources = null;
  let gpuMeshDirty = true;

  // DOM listeners attached for reliable keyup/blur/wheel
  let listenersAttached = false;
  let wheelTargetCanvas = null;

  function setBanner(msg) {
    statusText = msg;
    statusTimer = 2.6;
    safeApi.setStatus(msg);
  }

  function addScore(pts) {
    if (!pts) return;
    score += pts;
    safeApi.setScore(score);
    if (score > bestScore) {
      bestScore = score;
    }
  }

  function inBounds(x, y, z) {
    return x >= 0 && x < WX && y >= 0 && y < WY && z >= 0 && z < WZ;
  }

  function idx(x, y, z) {
    return (y * WZ + z) * WX + x;
  }

  function getBlock(x, y, z) {
    if (!inBounds(x, y, z)) return BLOCK.AIR;
    return blocks[idx(x, y, z)];
  }

  function setBlock(x, y, z, b) {
    if (!inBounds(x, y, z)) return;
    blocks[idx(x, y, z)] = b;
    meshDirty = true;
  }

  function getSurfaceY(x, z) {
    for (let y = WY - 1; y >= 0; y--) {
      const b = getBlock(x, y, z);
      if (b !== BLOCK.AIR && b !== BLOCK.WATER && b !== BLOCK.LEAVES && b !== BLOCK.OAK_LOG) {
        return y;
      }
    }
    return WATER_LEVEL;
  }

  function placeTree(rng, tx, baseY, tz) {
    const trunkH = 4 + Math.floor(rng() * 2);
    if (baseY + trunkH + 2 >= WY) return;
    for (let dy = 1; dy <= trunkH; dy++) {
      setBlock(tx, baseY + dy, tz, BLOCK.OAK_LOG);
    }
    const topY = baseY + trunkH;
    for (let dy = -1; dy <= 2; dy++) {
      const r = dy >= 2 ? 1 : 2;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx === 0 && dz === 0 && dy <= 0) continue;
          if (Math.abs(dx) === r && Math.abs(dz) === r && (dy === -1 || dy === 2 || rng() < 0.45)) continue;
          const lx = tx + dx;
          const ly = topY + dy;
          const lz = tz + dz;
          if (inBounds(lx, ly, lz) && getBlock(lx, ly, lz) === BLOCK.AIR) {
            setBlock(lx, ly, lz, BLOCK.LEAVES);
          }
        }
      }
    }
  }

  function buildWatchtower(cx, cz) {
    // Flatten a 7x7 courtyard around tower center
    const baseY = Math.max(WATER_LEVEL + 2, getSurfaceY(cx, cz));
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        const wx = cx + dx;
        const wz = cz + dz;
        if (!inBounds(wx, baseY, wz)) continue;
        for (let y = 1; y < baseY; y++) {
          if (getBlock(wx, y, wz) === BLOCK.AIR || getBlock(wx, y, wz) === BLOCK.WATER) {
            setBlock(wx, y, wz, y < baseY - 2 ? BLOCK.STONE : BLOCK.DIRT);
          }
        }
        const isPlaza = Math.abs(dx) <= 3 && Math.abs(dz) <= 3;
        setBlock(wx, baseY, wz, isPlaza ? BLOCK.COBBLESTONE : BLOCK.GRASS);
        for (let y = baseY + 1; y < WY; y++) {
          setBlock(wx, y, wz, BLOCK.AIR);
        }
      }
    }

    // Cobblestone path toward player spawn (south +Z)
    for (let pz = cz + 3; pz <= cz + 9; pz++) {
      const sy = getSurfaceY(cx, pz);
      if (sy >= WATER_LEVEL) {
        setBlock(cx, sy, pz, BLOCK.COBBLESTONE);
        setBlock(cx - 1, sy, pz, BLOCK.COBBLESTONE);
      }
    }

    // 5x5 Watchtower walls (baseY+1 to baseY+6)
    const r = 2;
    const h = 6;
    for (let dy = 1; dy <= h; dy++) {
      const y = baseY + dy;
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const onEdge = Math.abs(dx) === r || Math.abs(dz) === r;
          const isCorner = Math.abs(dx) === r && Math.abs(dz) === r;
          if (!onEdge) {
            // Balcony / upper plank floor at dy === 4
            if (dy === 4) {
              setBlock(cx + dx, y, cz + dz, BLOCK.PLANKS);
            }
            continue;
          }
          // Doorway facing South (+Z, toward spawn)
          if (dz === r && dx === 0 && (dy === 1 || dy === 2)) {
            continue;
          }
          // Windows at dy === 2, 3, 5
          if (!isCorner && (dy === 2 || dy === 5) && (dx === 0 || dz === 0) && !(dz === r && dy === 2)) {
            setBlock(cx + dx, y, cz + dz, BLOCK.GLASS);
            continue;
          }
          if (isCorner) {
            setBlock(cx + dx, y, cz + dz, BLOCK.OAK_LOG);
          } else if (dy <= 2) {
            setBlock(cx + dx, y, cz + dz, BLOCK.COBBLESTONE);
          } else if (dy === 3 || dy === 4) {
            setBlock(cx + dx, y, cz + dz, BLOCK.PLANKS);
          } else {
            setBlock(cx + dx, y, cz + dz, BLOCK.BRICK);
          }
        }
      }
    }

    // Battlement / roof rim at dy === h + 1
    const topY = baseY + h + 1;
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const onEdge = Math.abs(dx) === r || Math.abs(dz) === r;
        if (onEdge && ((dx + dz) & 1) === 0) {
          setBlock(cx + dx, topY, cz + dz, BLOCK.COBBLESTONE);
        }
      }
    }

    // Glowing Glowstone lanterns: front arch + roof spire + interior ceiling
    setBlock(cx, baseY + 3, cz + r + 1, BLOCK.GLOWSTONE);
    setBlock(cx, baseY + 4, cz + r + 1, BLOCK.OAK_LOG);
    setBlock(cx, baseY + 3, cz, BLOCK.GLOWSTONE);
    setBlock(cx, topY + 1, cz, BLOCK.GLOWSTONE);

    // Decorative TNT crate beside tower entrance
    setBlock(cx + 3, baseY + 1, cz + 2, BLOCK.TNT);
    setBlock(cx + 3, baseY + 1, cz + 3, BLOCK.BRICK);
  }

  function generateWorld() {
    blocks.fill(BLOCK.AIR);
    const seed = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
    const rng = createRng(seed);

    // Terrain heights
    const heights = new Uint8Array(WX * WZ);
    for (let z = 0; z < WZ; z++) {
      for (let x = 0; x < WX; x++) {
        // Island radial falloff + cove on east/southeast
        const nx = (x - WX * 0.48) / (WX * 0.5);
        const nz = (z - WZ * 0.50) / (WZ * 0.5);
        const dist = Math.hypot(nx, nz);
        const coveDist = Math.hypot((x - 24) / 6.5, (z - 22) / 6.0);

        const n1 = valueNoise2D(x * 0.09, z * 0.09, seed);
        const n2 = valueNoise2D(x * 0.22, z * 0.22, seed + 77);
        let h = 7.5 + n1 * 7.5 + n2 * 2.5 - dist * dist * 5.8;
        if (coveDist < 1.15) {
          h -= (1.15 - coveDist) * 4.8;
        }
        // Keep central watchtower & spawn plateau nicely elevated
        const spawnDist = Math.hypot(x - 16, z - 18);
        if (spawnDist < 8) {
          h = Math.max(h, 8.6 + (1 - spawnDist / 8) * 1.4);
        }
        const iy = clamp(Math.round(h), 2, WY - 9);
        heights[z * WX + x] = iy;

        // Fill column
        setBlock(x, 0, z, BLOCK.BEDROCK);
        for (let y = 1; y <= iy; y++) {
          if (y === 1 && rng() < 0.35) {
            setBlock(x, y, z, BLOCK.BEDROCK);
          } else if (y < iy - 2) {
            // Underground stone + ores
            let blk = BLOCK.STONE;
            const r = rng();
            if (y <= 5 && r < 0.032) blk = BLOCK.DIAMOND_ORE;
            else if (y <= 8 && r < 0.065) blk = BLOCK.GOLD_ORE;
            else if (y <= 11 && r < 0.14) blk = BLOCK.COAL_ORE;
            setBlock(x, y, z, blk);
          } else if (iy <= WATER_LEVEL + 1) {
            setBlock(x, y, z, BLOCK.SAND);
          } else if (y === iy) {
            setBlock(x, y, z, BLOCK.GRASS);
          } else {
            setBlock(x, y, z, BLOCK.DIRT);
          }
        }

        // Fill water lake / ocean edges
        if (iy < WATER_LEVEL) {
          for (let y = iy + 1; y <= WATER_LEVEL; y++) {
            setBlock(x, y, z, BLOCK.WATER);
          }
        }
      }
    }

    // Build watchtower ahead of spawn at (16, 13)
    buildWatchtower(16, 13);

    // Scatter oak trees on grassy hills away from watchtower & spawn
    let treesPlaced = 0;
    for (let attempt = 0; attempt < 90 && treesPlaced < 12; attempt++) {
      const tx = 3 + Math.floor(rng() * (WX - 6));
      const tz = 3 + Math.floor(rng() * (WZ - 6));
      // Keep clear of spawn (16, 22) and watchtower (16, 13) corridor
      if (Math.abs(tx - 16) <= 5 && tz >= 8 && tz <= 25) continue;
      const sy = heights[tz * WX + tx];
      if (sy <= WATER_LEVEL + 1 || sy >= WY - 8) continue;
      if (getBlock(tx, sy, tz) !== BLOCK.GRASS) continue;
      placeTree(rng, tx, sy, tz);
      treesPlaced++;
    }

    // Position player looking directly at the watchtower
    const spawnX = 16.5;
    const spawnZ = 22.5;
    const groundY = getSurfaceY(Math.floor(spawnX), Math.floor(spawnZ));
    // Clear any overhang at spawn
    for (let cy = groundY + 1; cy <= groundY + 3; cy++) {
      setBlock(Math.floor(spawnX), cy, Math.floor(spawnZ), BLOCK.AIR);
    }
    player.x = spawnX;
    player.y = groundY + 1.05;
    player.z = spawnZ;
    player.vx = 0;
    player.vy = 0;
    player.vz = 0;
    player.yaw = 0;
    player.pitch = -0.06;
    player.grounded = false;

    // Spawn 4 blocky sheep
    sheepList = [];
    for (let i = 0; i < 4; i++) {
      const sx = 6 + rng() * (WX - 12);
      const sz = 6 + rng() * (WZ - 12);
      const sy = getSurfaceY(Math.floor(sx), Math.floor(sz));
      if (sy >= WATER_LEVEL + 1) {
        sheepList.push({
          x: sx,
          y: sy + 1,
          z: sz,
          vy: 0,
          yaw: rng() * Math.PI * 2,
          walkPhase: rng() * 6,
          moveTimer: 1 + rng() * 2,
          moving: true,
        });
      }
    }

    // Generate drifting 3D voxel clouds & night stars
    clouds = [];
    for (let i = 0; i < 10; i++) {
      clouds.push({
        x: rng() * (WX + 16) - 8,
        y: 25 + rng() * 3.5,
        z: rng() * (WZ + 16) - 8,
        w: 3 + Math.floor(rng() * 4),
        d: 2 + Math.floor(rng() * 3),
        speed: 0.4 + rng() * 0.45,
      });
    }

    stars = [];
    for (let i = 0; i < 55; i++) {
      const theta = rng() * Math.PI * 2;
      const elev = 0.15 + rng() * 1.25;
      stars.push({
        x: Math.cos(theta) * Math.cos(elev),
        y: Math.sin(elev),
        z: Math.sin(theta) * Math.cos(elev),
        twinkle: rng() * Math.PI * 2,
      });
    }

    particles = [];
    tntEntities = [];
    meshDirty = true;
  }

  // BFS glowstone light propagation (0..15)
  function recomputeLightMap() {
    lightMap.fill(0);
    const queue = [];
    for (let y = 0; y < WY; y++) {
      for (let z = 0; z < WZ; z++) {
        for (let x = 0; x < WX; x++) {
          if (getBlock(x, y, z) === BLOCK.GLOWSTONE) {
            const i = idx(x, y, z);
            lightMap[i] = 15;
            queue.push(x, y, z, 15);
          }
        }
      }
    }
    let head = 0;
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    while (head < queue.length) {
      const x = queue[head++];
      const y = queue[head++];
      const z = queue[head++];
      const lvl = queue[head++];
      if (lvl <= 1) continue;
      for (let d = 0; d < 6; d++) {
        const nx = x + dirs[d][0];
        const ny = y + dirs[d][1];
        const nz = z + dirs[d][2];
        if (!inBounds(nx, ny, nz)) continue;
        const nb = getBlock(nx, ny, nz);
        if (isOpaque(nb)) continue;
        const nextLvl = lvl - 2;
        const ni = idx(nx, ny, nz);
        if (nextLvl > lightMap[ni]) {
          lightMap[ni] = nextLvl;
          queue.push(nx, ny, nz, nextLvl);
        }
      }
    }
  }

  // Vertex AO helper: checks side1, side2, corner along face tangent axes
  function computeVertexAO(nx, ny, nz, s1x, s1y, s1z, s2x, s2y, s2z) {
    const side1 = isOpaque(getBlock(nx + s1x, ny + s1y, nz + s1z)) ? 1 : 0;
    const side2 = isOpaque(getBlock(nx + s2x, ny + s2y, nz + s2z)) ? 1 : 0;
    if (side1 && side2) return 0;
    const corner = isOpaque(getBlock(nx + s1x + s2x, ny + s1y + s2y, nz + s1z + s2z)) ? 1 : 0;
    return 3 - (side1 + side2 + corner);
  }

  // Push a single quad (2 triangles = 6 vertices, 8 floats/vert) into dynamic array
  function pushQuad(arr, v0, v1, v2, v3, uv0, uv1, uv2, uv3, s0, s1, s2, s3, emissive, alpha, flipDiag) {
    const emitVert = (v, uv, sh) => {
      arr.push(v[0], v[1], v[2], uv[0], uv[1], sh, emissive, alpha);
    };
    if (flipDiag) {
      emitVert(v1, uv1, s1);
      emitVert(v2, uv2, s2);
      emitVert(v3, uv3, s3);
      emitVert(v1, uv1, s1);
      emitVert(v3, uv3, s3);
      emitVert(v0, uv0, s0);
    } else {
      emitVert(v0, uv0, s0);
      emitVert(v1, uv1, s1);
      emitVert(v2, uv2, s2);
      emitVert(v0, uv0, s0);
      emitVert(v2, uv2, s2);
      emitVert(v3, uv3, s3);
    }
  }

  function rebuildMesh() {
    recomputeLightMap();
    const opq = [];
    const trn = [];

    for (let y = 0; y < WY; y++) {
      for (let z = 0; z < WZ; z++) {
        for (let x = 0; x < WX; x++) {
          const blk = getBlock(x, y, z);
          if (blk === BLOCK.AIR) continue;

          const isWater = blk === BLOCK.WATER;
          const isGlass = blk === BLOCK.GLASS;
          const isTrans = isWater || isGlass;
          const targetArr = isTrans ? trn : opq;
          const alpha = isWater ? 0.78 : (isGlass ? 0.85 : 1.0);
          const selfEmissive = blk === BLOCK.GLOWSTONE ? 1.0 : 0.0;
          const topLower = isWater && getBlock(x, y + 1, z) === BLOCK.AIR ? 0.12 : 0.0;

          for (let f = 0; f < 6; f++) {
            const face = FACES[f];
            const nx = x + face.dir[0];
            const ny = y + face.dir[1];
            const nz = z + face.dir[2];
            const nb = getBlock(nx, ny, nz);

            if (!isTrans) {
              if (isOpaque(nb)) continue;
            } else if (isWater) {
              if (nb === BLOCK.WATER || isOpaque(nb)) continue;
            } else {
              if (nb === BLOCK.GLASS || isOpaque(nb)) continue;
            }

            const tile = getBlockFaceTile(blk, face.kind);
            const [u0, v0, u1, v1] = getTileUV(tile);
            const faceEmissive = Math.max(
              selfEmissive,
              inBounds(nx, ny, nz) ? lightMap[idx(nx, ny, nz)] / 15.0 : 0.0
            );

            const verts = [];
            const uvs = [];
            const aoVals = [];
            const ax0 = face.aoAxes[0];
            const ax1 = face.aoAxes[1];

            for (let k = 0; k < 4; k++) {
              const lv = face.verts[k];
              const wyPos = y + lv[1] - (lv[1] === 1 ? topLower : 0);
              verts.push([x + lv[0], wyPos, z + lv[2]]);
              const uv = face.uvs[k];
              uvs.push([uv[0] ? u1 : u0, uv[1] ? v1 : v0]);

              if (isTrans || blk === BLOCK.GLOWSTONE) {
                aoVals.push(3);
              } else {
                const s1 = lv[0] * ax0[0] + lv[1] * ax0[1] + lv[2] * ax0[2] ? 1 : -1;
                const s2 = lv[0] * ax1[0] + lv[1] * ax1[1] + lv[2] * ax1[2] ? 1 : -1;
                aoVals.push(
                  computeVertexAO(
                    nx, ny, nz,
                    ax0[0] * s1, ax0[1] * s1, ax0[2] * s1,
                    ax1[0] * s2, ax1[1] * s2, ax1[2] * s2
                  )
                );
              }
            }

            const flip = aoVals[0] + aoVals[2] < aoVals[1] + aoVals[3];
            pushQuad(
              targetArr,
              verts[0], verts[1], verts[2], verts[3],
              uvs[0], uvs[1], uvs[2], uvs[3],
              face.shade * AO_CURVE[aoVals[0]],
              face.shade * AO_CURVE[aoVals[1]],
              face.shade * AO_CURVE[aoVals[2]],
              face.shade * AO_CURVE[aoVals[3]],
              faceEmissive,
              alpha,
              flip
            );
          }
        }
      }
    }

    opaqueVerts = new Float32Array(opq);
    opaqueVertCount = opaqueVerts.length / 8;
    transVerts = new Float32Array(trn);
    transVertCount = transVerts.length / 8;
    meshDirty = false;
    gpuMeshDirty = true;
  }

  // Amanatides-Woo 3D DDA voxel raycast from camera eye
  function raycastVoxel() {
    const basis = getCameraBasis(player.yaw, player.pitch);
    const ox = player.x;
    const oy = player.y + EYE_HEIGHT;
    const oz = player.z;
    const dx = basis.fx;
    const dy = basis.fy;
    const dz = basis.fz;

    let vx = Math.floor(ox);
    let vy = Math.floor(oy);
    let vz = Math.floor(oz);

    const stepX = dx >= 0 ? 1 : -1;
    const stepY = dy >= 0 ? 1 : -1;
    const stepZ = dz >= 0 ? 1 : -1;

    const tDeltaX = dx !== 0 ? Math.abs(1 / dx) : 1e9;
    const tDeltaY = dy !== 0 ? Math.abs(1 / dy) : 1e9;
    const tDeltaZ = dz !== 0 ? Math.abs(1 / dz) : 1e9;

    let tMaxX = dx > 0 ? (vx + 1 - ox) * tDeltaX : (dx < 0 ? (ox - vx) * tDeltaX : 1e9);
    let tMaxY = dy > 0 ? (vy + 1 - oy) * tDeltaY : (dy < 0 ? (oy - vy) * tDeltaY : 1e9);
    let tMaxZ = dz > 0 ? (vz + 1 - oz) * tDeltaZ : (dz < 0 ? (oz - vz) * tDeltaZ : 1e9);

    let nx = 0;
    let ny = 0;
    let nz = 0;
    let dist = 0;

    for (let i = 0; i < 48; i++) {
      if (inBounds(vx, vy, vz)) {
        const blk = getBlock(vx, vy, vz);
        if (isTargetable(blk)) {
          return { hit: true, x: vx, y: vy, z: vz, nx, ny, nz, block: blk, dist };
        }
      }
      if (tMaxX < tMaxY && tMaxX < tMaxZ) {
        dist = tMaxX;
        tMaxX += tDeltaX;
        vx += stepX;
        nx = -stepX; ny = 0; nz = 0;
      } else if (tMaxY < tMaxZ) {
        dist = tMaxY;
        tMaxY += tDeltaY;
        vy += stepY;
        nx = 0; ny = -stepY; nz = 0;
      } else {
        dist = tMaxZ;
        tMaxZ += tDeltaZ;
        vz += stepZ;
        nx = 0; ny = 0; nz = -stepZ;
      }
      if (dist > REACH_DIST) break;
    }

    return { hit: false };
  }

  function aabbIntersectsBlock(bx, by, bz, px, py, pz, halfW, height) {
    return (
      px + halfW > bx &&
      px - halfW < bx + 1 &&
      py + height > by &&
      py < by + 1 &&
      pz + halfW > bz &&
      pz - halfW < bz + 1
    );
  }

  function entityCollides(px, py, pz, halfW, height) {
    const minX = Math.floor(px - halfW);
    const maxX = Math.floor(px + halfW);
    const minY = Math.floor(py);
    const maxY = Math.floor(py + height - 0.001);
    const minZ = Math.floor(pz - halfW);
    const maxZ = Math.floor(pz + halfW);

    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          if (x < 0 || x >= WX || z < 0 || z >= WZ || y < 0) return true;
          if (y < WY && isSolid(getBlock(x, y, z))) return true;
        }
      }
    }
    return false;
  }

  function spawnBreakParticles(bx, by, bz, block, count = 12, speed = 3.2) {
    const tile = getBlockFaceTile(block, 'side');
    for (let i = 0; i < count; i++) {
      particles.push({
        x: bx + 0.2 + Math.random() * 0.6,
        y: by + 0.2 + Math.random() * 0.6,
        z: bz + 0.2 + Math.random() * 0.6,
        vx: (Math.random() - 0.5) * speed * 2,
        vy: 1.5 + Math.random() * speed,
        vz: (Math.random() - 0.5) * speed * 2,
        size: 0.10 + Math.random() * 0.08,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        tile,
        color: (BLOCK_INFO[block] && BLOCK_INFO[block].color) || '#94a3b8',
      });
    }
  }

  function igniteTnt(x, y, z, fuse = TNT_FUSE_SEC) {
    setBlock(x, y, z, BLOCK.AIR);
    tntEntities.push({ x, y, z, fuse, maxFuse: fuse });
    safeApi.sfx('playBlip');
    setBanner('TNT lit! Stand back!');
  }

  function detonateTnt(tx, ty, tz) {
    const cx = tx + 0.5;
    const cy = ty + 0.5;
    const cz = tz + 0.5;
    const radius = 2.6;
    let blastedPts = 0;

    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy + dz * dz > radius * radius) continue;
          const nx = tx + dx;
          const ny = ty + dy;
          const nz = tz + dz;
          if (!inBounds(nx, ny, nz)) continue;
          const blk = getBlock(nx, ny, nz);
          if (blk === BLOCK.AIR || blk === BLOCK.BEDROCK) continue;
          if (blk === BLOCK.TNT) {
            igniteTnt(nx, ny, nz, 0.22);
            continue;
          }
          const pts = (BLOCK_INFO[blk] && BLOCK_INFO[blk].score) || 5;
          blastedPts += pts;
          if (Math.random() < 0.45) {
            spawnBreakParticles(nx, ny, nz, blk, 4, 4.8);
          }
          setBlock(nx, ny, nz, BLOCK.AIR);
        }
      }
    }

    // Burst fireball debris
    for (let i = 0; i < 18; i++) {
      particles.push({
        x: cx + (Math.random() - 0.5) * 0.6,
        y: cy + (Math.random() - 0.5) * 0.6,
        z: cz + (Math.random() - 0.5) * 0.6,
        vx: (Math.random() - 0.5) * 8.5,
        vy: 2.0 + Math.random() * 6.0,
        vz: (Math.random() - 0.5) * 8.5,
        size: 0.16 + Math.random() * 0.12,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        tile: TEX.GLOWSTONE,
        color: '#f97316',
      });
    }

    addScore(blastedPts);
    safeApi.sfx('playHit');
    setBanner(blastedPts > 0 ? `BOOM! +${blastedPts} pts` : 'BOOM!');
  }

  function tryMine() {
    player.swingTimer = 0.24;
    const hit = raycastVoxel();
    if (!hit.hit) return false;

    if (hit.block === BLOCK.BEDROCK) {
      safeApi.sfx('playBlip');
      setBanner('Bedrock is indestructible!');
      return false;
    }

    if (hit.block === BLOCK.TNT) {
      igniteTnt(hit.x, hit.y, hit.z);
      return true;
    }

    const info = BLOCK_INFO[hit.block] || { name: 'Block', score: 5 };
    spawnBreakParticles(hit.x, hit.y, hit.z, hit.block, 12, 3.2);
    setBlock(hit.x, hit.y, hit.z, BLOCK.AIR);
    addScore(info.score);

    if (hit.block === BLOCK.DIAMOND_ORE || hit.block === BLOCK.GOLD_ORE) {
      safeApi.sfx('playWin');
      setBanner(`Mined ${info.name}! +${info.score}`);
    } else {
      safeApi.sfx('playPickup');
      setBanner(`Mined ${info.name} +${info.score}`);
    }
    return true;
  }

  function tryPlace() {
    player.swingTimer = 0.22;
    const hit = raycastVoxel();
    if (!hit.hit) return false;

    if (hit.block === BLOCK.TNT) {
      igniteTnt(hit.x, hit.y, hit.z);
      return true;
    }

    const px = hit.x + hit.nx;
    const py = hit.y + hit.ny;
    const pz = hit.z + hit.nz;
    if (!inBounds(px, py, pz)) return false;

    const existing = getBlock(px, py, pz);
    if (existing !== BLOCK.AIR && existing !== BLOCK.WATER) return false;

    const slot = HOTBAR_SLOTS[selectedSlot];
    if (!slot) return false;

    if (aabbIntersectsBlock(px, py, pz, player.x, player.y, player.z, PLAYER_HALF_W, PLAYER_H)) {
      safeApi.sfx('playBlip');
      setBanner("Can't place inside player!");
      return false;
    }

    if (slot.block === BLOCK.TNT) {
      igniteTnt(px, py, pz, TNT_FUSE_SEC);
      addScore(5);
      return true;
    }

    setBlock(px, py, pz, slot.block);
    addScore(5);
    safeApi.sfx('playStep');
    setBanner(`Placed ${slot.label}`);
    return true;
  }

  function toggleMode() {
    mode = mode === 'MINE' ? 'BUILD' : 'MINE';
    safeApi.sfx('playBlip');
    setBanner(`Mode: ${mode}`);
  }

  function toggleFly() {
    flyMode = !flyMode;
    if (flyMode) player.vy = 0;
    safeApi.sfx('playBlip');
    setBanner(flyMode ? 'Fly Mode: ON' : 'Fly Mode: OFF');
  }

  function cycleSky() {
    skyIndex = (skyIndex + 1) % SKY_MODES.length;
    safeApi.sfx('playBlip');
    setBanner(`Sky: ${SKY_MODES[skyIndex].name}`);
  }

  function selectSlot(index) {
    const next = ((index % HOTBAR_SLOTS.length) + HOTBAR_SLOTS.length) % HOTBAR_SLOTS.length;
    if (next !== selectedSlot) {
      selectedSlot = next;
      safeApi.sfx('playBlip');
      setBanner(`Block: ${HOTBAR_SLOTS[selectedSlot].label}`);
    }
  }

  // Dynamic geometry builder for sheep, lit TNT, particles, clouds
  function appendBox(arr, cx, cy, cz, sx, sy, sz, yaw, tile, shadeMult = 1.0, emissive = 0.0, topTile = tile, frontTile = tile) {
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    const rot = (lx, ly, lz) => [
      cx + lx * cosY - lz * sinY,
      cy + ly,
      cz + lx * sinY + lz * cosY,
    ];

    for (let f = 0; f < 6; f++) {
      const face = FACES[f];
      const useTile = f === 0 ? topTile : (f === 2 ? frontTile : tile);
      const [u0, v0, u1, v1] = getTileUV(useTile);
      const v = [];
      const uvs = [];
      for (let k = 0; k < 4; k++) {
        const fv = face.verts[k];
        v.push(rot((fv[0] - 0.5) * sx, (fv[1] - 0.5) * sy, (fv[2] - 0.5) * sz));
        const uv = face.uvs[k];
        uvs.push([uv[0] ? u1 : u0, uv[1] ? v1 : v0]);
      }
      const sh = face.shade * shadeMult;
      pushQuad(arr, v[0], v[1], v[2], v[3], uvs[0], uvs[1], uvs[2], uvs[3], sh, sh, sh, sh, emissive, 1.0, false);
    }
  }

  function buildDynamicVerts() {
    const dyn = [];

    // 1. Living 3D Sheep (body, head, 4 animated legs)
    for (const s of sheepList) {
      const swing = s.moving ? Math.sin(s.walkPhase) * 0.42 : 0;
      const cosY = Math.cos(s.yaw);
      const sinY = Math.sin(s.yaw);
      const localToWorld = (lx, ly, lz) => [
        s.x + lx * cosY - lz * sinY,
        s.y + ly,
        s.z + lx * sinY + lz * cosY,
      ];

      // Body
      const [bx, by, bz] = localToWorld(0, 0.72, 0);
      appendBox(dyn, bx, by, bz, 0.70, 0.62, 1.02, s.yaw, TEX.WOOL, 0.96, 0.0);

      // Head (facing -Z in sheep local space)
      const [hx, hy, hz] = localToWorld(0, 0.96, -0.62);
      appendBox(dyn, hx, hy, hz, 0.44, 0.44, 0.46, s.yaw, TEX.WOOL, 0.98, 0.0, TEX.WOOL, TEX.SHEEP_FACE);

      // 4 legs with alternating stride offset
      const legOffsets = [
        [-0.20, -0.32, 1],
        [0.20, -0.32, -1],
        [-0.20, 0.32, -1],
        [0.20, 0.32, 1],
      ];
      for (const [lx, lz, sign] of legOffsets) {
        const stride = swing * sign * 0.25;
        const [wx, wy, wz] = localToWorld(lx, 0.22 + Math.abs(stride) * 0.12, lz + stride);
        appendBox(dyn, wx, wy, wz, 0.20, 0.44, 0.20, s.yaw, TEX.WOOL, 0.85, 0.0);
      }
    }

    // 2. Pulsing Lit TNT
    for (const t of tntEntities) {
      const progress = 1 - t.fuse / t.maxFuse;
      const blink = Math.sin(worldTime * (12 + progress * 24)) > 0;
      const pulse = 1.0 + Math.max(0, Math.sin(worldTime * 18)) * 0.10 + progress * 0.12;
      const sideTile = blink ? TEX.FLASH_WHITE : TEX.TNT_SIDE;
      const topTile = blink ? TEX.FLASH_WHITE : TEX.TNT_TOP;
      appendBox(
        dyn,
        t.x + 0.5, t.y + 0.5, t.z + 0.5,
        pulse, pulse, pulse,
        0,
        sideTile,
        1.0,
        blink ? 0.85 : 0.15,
        topTile,
        sideTile
      );
    }

    // 3. 3D Break Particles
    for (const p of particles) {
      const s = p.size * clamp(p.life / p.maxLife + 0.25, 0.2, 1.0);
      appendBox(dyn, p.x, p.y, p.z, s, s, s, worldTime * 4, p.tile, 1.0, p.tile === TEX.GLOWSTONE ? 0.9 : 0.0);
    }

    // 4. Drifting 3D Voxel Clouds
    const sky = SKY_MODES[skyIndex];
    const cloudBright = (sky.cloudShade[0] + sky.cloudShade[1] + sky.cloudShade[2]) / 3;
    for (const c of clouds) {
      appendBox(dyn, c.x, c.y, c.z, c.w, 0.65, c.d, 0, TEX.FLASH_WHITE, cloudBright, 0.18);
    }

    return new Float32Array(dyn);
  }

  // WebGL initialization & cleanup
  function initWebGL() {
    if (gl || glFailed || typeof document === 'undefined') return;
    try {
      glCanvas = document.createElement('canvas');
      glCanvas.width = CANVAS_W;
      glCanvas.height = CANVAS_H;
      const ctxOpts = { alpha: false, antialias: false, depth: true };
      gl = glCanvas.getContext('webgl', ctxOpts) || glCanvas.getContext('experimental-webgl', ctxOpts);
      if (!gl) {
        glFailed = true;
        glCanvas = null;
        return;
      }

      if (!atlasCanvas) atlasCanvas = buildTextureAtlasCanvas();
      const worldProg = createProgram(gl, WORLD_VS, WORLD_FS);
      const lineProg = createProgram(gl, LINE_VS, LINE_FS);
      const skyProg = createProgram(gl, SKY_VS, SKY_FS);
      if (!worldProg || !lineProg || !skyProg) {
        glFailed = true;
        gl = null;
        return;
      }

      const atlasTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const skyBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, skyBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      glResources = {
        worldProg,
        lineProg,
        skyProg,
        atlasTex,
        skyBuffer,
        opaqueBuffer: gl.createBuffer(),
        transBuffer: gl.createBuffer(),
        dynBuffer: gl.createBuffer(),
        lineBuffer: gl.createBuffer(),
        worldLocs: {
          aPos: gl.getAttribLocation(worldProg, 'aPos'),
          aUV: gl.getAttribLocation(worldProg, 'aUV'),
          aShade: gl.getAttribLocation(worldProg, 'aShade'),
          aEmissive: gl.getAttribLocation(worldProg, 'aEmissive'),
          aAlpha: gl.getAttribLocation(worldProg, 'aAlpha'),
          uMVP: gl.getUniformLocation(worldProg, 'uMVP'),
          uCamPos: gl.getUniformLocation(worldProg, 'uCamPos'),
          uAtlas: gl.getUniformLocation(worldProg, 'uAtlas'),
          uFogColor: gl.getUniformLocation(worldProg, 'uFogColor'),
          uAmbient: gl.getUniformLocation(worldProg, 'uAmbient'),
          uFogStart: gl.getUniformLocation(worldProg, 'uFogStart'),
          uFogEnd: gl.getUniformLocation(worldProg, 'uFogEnd'),
        },
        lineLocs: {
          aPos: gl.getAttribLocation(lineProg, 'aPos'),
          uMVP: gl.getUniformLocation(lineProg, 'uMVP'),
          uColor: gl.getUniformLocation(lineProg, 'uColor'),
        },
        skyLocs: {
          aPos: gl.getAttribLocation(skyProg, 'aPos'),
          uSkyTop: gl.getUniformLocation(skyProg, 'uSkyTop'),
          uSkyHorizon: gl.getUniformLocation(skyProg, 'uSkyHorizon'),
          uPitchOffset: gl.getUniformLocation(skyProg, 'uPitchOffset'),
        },
      };
      gpuMeshDirty = true;
    } catch {
      glFailed = true;
      gl = null;
      glCanvas = null;
    }
  }

  function bindWorldVertexAttribs(locs, buffer) {
    const stride = 8 * 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(locs.aPos);
    gl.vertexAttribPointer(locs.aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(locs.aUV);
    gl.vertexAttribPointer(locs.aUV, 2, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(locs.aShade);
    gl.vertexAttribPointer(locs.aShade, 1, gl.FLOAT, false, stride, 5 * 4);
    gl.enableVertexAttribArray(locs.aEmissive);
    gl.vertexAttribPointer(locs.aEmissive, 1, gl.FLOAT, false, stride, 6 * 4);
    gl.enableVertexAttribArray(locs.aAlpha);
    gl.vertexAttribPointer(locs.aAlpha, 1, gl.FLOAT, false, stride, 7 * 4);
  }

  function disableWorldVertexAttribs(locs) {
    gl.disableVertexAttribArray(locs.aPos);
    gl.disableVertexAttribArray(locs.aUV);
    gl.disableVertexAttribArray(locs.aShade);
    gl.disableVertexAttribArray(locs.aEmissive);
    gl.disableVertexAttribArray(locs.aAlpha);
  }

  function renderWebGL(hitTarget) {
    const r = glResources;
    const sky = SKY_MODES[skyIndex];

    if (gpuMeshDirty) {
      gl.bindBuffer(gl.ARRAY_BUFFER, r.opaqueBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, opaqueVerts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, r.transBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, transVerts, gl.STATIC_DRAW);
      gpuMeshDirty = false;
    }

    gl.viewport(0, 0, CANVAS_W, CANVAS_H);
    gl.clearColor(sky.fog[0], sky.fog[1], sky.fog[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1. Sky gradient quad (no depth write)
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(r.skyProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, r.skyBuffer);
    gl.enableVertexAttribArray(r.skyLocs.aPos);
    gl.vertexAttribPointer(r.skyLocs.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(r.skyLocs.uSkyTop, sky.skyTop);
    gl.uniform3fv(r.skyLocs.uSkyHorizon, sky.skyHorizon);
    gl.uniform1f(r.skyLocs.uPitchOffset, Math.sin(player.pitch) * 0.9);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(r.skyLocs.aPos);

    // Camera matrices
    const ex = player.x;
    const ey = player.y + EYE_HEIGHT;
    const ez = player.z;
    const basis = getCameraBasis(player.yaw, player.pitch);
    const view = createViewMatrix(ex, ey, ez, basis);
    const proj = createPerspectiveMatrix((66 * Math.PI) / 180, CANVAS_W / CANVAS_H, 0.08, 110);
    const mvp = multiplyMat4(proj, view);

    // 2. Stars & Sun/Moon Cube (far away, depth test off)
    const celestial = [];
    if (sky.starAlpha > 0.05) {
      for (const st of stars) {
        const sx = ex + st.x * 65;
        const sy = ey + st.y * 65;
        const sz = ez + st.z * 65;
        const pulse = 0.25 + 0.12 * Math.sin(worldTime * 2.5 + st.twinkle);
        appendBox(celestial, sx, sy, sz, pulse, pulse, pulse, 0, TEX.FLASH_WHITE, sky.starAlpha, 1.0);
      }
    }
    const sunDist = 72;
    const sunX = ex + Math.sin(sky.sunAzim) * Math.cos(sky.sunElev) * sunDist;
    const sunY = ey + Math.sin(sky.sunElev) * sunDist;
    const sunZ = ez - Math.cos(sky.sunAzim) * Math.cos(sky.sunElev) * sunDist;
    const sunTint = (sky.sunColor[0] + sky.sunColor[1] + sky.sunColor[2]) / 3;
    appendBox(celestial, sunX, sunY, sunZ, 6.2, 6.2, 6.2, sky.sunAzim, TEX.FLASH_WHITE, sunTint, 1.0);

    gl.useProgram(r.worldProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, r.atlasTex);
    gl.uniform1i(r.worldLocs.uAtlas, 0);
    gl.uniformMatrix4fv(r.worldLocs.uMVP, false, mvp);
    gl.uniform3f(r.worldLocs.uCamPos, ex, ey, ez);
    gl.uniform3fv(r.worldLocs.uFogColor, sky.fog);
    gl.uniform1f(r.worldLocs.uAmbient, sky.ambient);
    gl.uniform1f(r.worldLocs.uFogStart, 22.0);
    gl.uniform1f(r.worldLocs.uFogEnd, 46.0);

    if (celestial.length > 0) {
      const celArr = new Float32Array(celestial);
      gl.uniform1f(r.worldLocs.uFogEnd, 140.0);
      gl.bindBuffer(gl.ARRAY_BUFFER, r.dynBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, celArr, gl.DYNAMIC_DRAW);
      bindWorldVertexAttribs(r.worldLocs, r.dynBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, celArr.length / 8);
      disableWorldVertexAttribs(r.worldLocs);
      gl.uniform1f(r.worldLocs.uFogEnd, 46.0);
    }

    // 3. Opaque world chunks
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    if (opaqueVertCount > 0) {
      bindWorldVertexAttribs(r.worldLocs, r.opaqueBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, opaqueVertCount);
      disableWorldVertexAttribs(r.worldLocs);
    }

    // 4. Dynamic entities (Sheep, TNT, Particles, Clouds)
    const dynArr = buildDynamicVerts();
    if (dynArr.length > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, r.dynBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, dynArr, gl.DYNAMIC_DRAW);
      bindWorldVertexAttribs(r.worldLocs, r.dynBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, dynArr.length / 8);
      disableWorldVertexAttribs(r.worldLocs);
    }

    // 5. Translucent water & glass
    if (transVertCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      bindWorldVertexAttribs(r.worldLocs, r.transBuffer);
      gl.drawArrays(gl.TRIANGLES, 0, transVertCount);
      disableWorldVertexAttribs(r.worldLocs);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    // 6. 3D Wireframe Selection Box around targeted voxel
    if (hitTarget && hitTarget.hit) {
      const e0 = -0.004;
      const e1 = 1.004;
      const x0 = hitTarget.x + e0;
      const y0 = hitTarget.y + e0;
      const z0 = hitTarget.z + e0;
      const x1 = hitTarget.x + e1;
      const y1 = hitTarget.y + e1;
      const z1 = hitTarget.z + e1;
      const edges = new Float32Array([
        x0, y0, z0, x1, y0, z0,  x1, y0, z0, x1, y0, z1,  x1, y0, z1, x0, y0, z1,  x0, y0, z1, x0, y0, z0,
        x0, y1, z0, x1, y1, z0,  x1, y1, z0, x1, y1, z1,  x1, y1, z1, x0, y1, z1,  x0, y1, z1, x0, y1, z0,
        x0, y0, z0, x0, y1, z0,  x1, y0, z0, x1, y1, z0,  x1, y0, z1, x1, y1, z1,  x0, y0, z1, x0, y1, z1,
      ]);
      gl.useProgram(r.lineProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, r.lineBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, edges, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(r.lineLocs.aPos);
      gl.vertexAttribPointer(r.lineLocs.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(r.lineLocs.uMVP, false, mvp);
      gl.uniform4f(r.lineLocs.uColor, 0.08, 0.08, 0.1, 0.92);
      gl.drawArrays(gl.LINES, 0, 24);
      gl.disableVertexAttribArray(r.lineLocs.aPos);
    }
  }

  // Software Canvas 2D Projected-3D Fallback (when WebGL is unavailable)
  function renderSoftwareFallback(ctx, hitTarget) {
    const sky = SKY_MODES[skyIndex];
    const toRGB = (c) => `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
    const horizonY = clamp(CANVAS_H * 0.5 + Math.sin(player.pitch) * 180, 40, CANVAS_H - 40);

    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, toRGB(sky.skyTop));
    grad.addColorStop(clamp(horizonY / CANVAS_H, 0.1, 0.9), toRGB(sky.skyHorizon));
    grad.addColorStop(1, toRGB(sky.fog));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Project visible surface cubes near player in back-to-front order
    const ex = player.x;
    const ey = player.y + EYE_HEIGHT;
    const ez = player.z;
    const basis = getCameraBasis(player.yaw, player.pitch);
    const fovScale = (CANVAS_H * 0.5) / Math.tan((66 * Math.PI) / 360);

    const project = (wx, wy, wz) => {
      const dx = wx - ex;
      const dy = wy - ey;
      const dz = wz - ez;
      const cx = dx * basis.rx + dy * basis.ry + dz * basis.rz;
      const cy = dx * basis.ux + dy * basis.uy + dz * basis.uz;
      const cz = dx * basis.fx + dy * basis.fy + dz * basis.fz;
      if (cz <= 0.25) return null;
      return {
        sx: CANVAS_W * 0.5 + (cx / cz) * fovScale,
        sy: CANVAS_H * 0.5 - (cy / cz) * fovScale,
        z: cz,
      };
    };

    const drawList = [];
    const range = 14;
    const minX = Math.max(0, Math.floor(ex - range));
    const maxX = Math.min(WX - 1, Math.ceil(ex + range));
    const minZ = Math.max(0, Math.floor(ez - range));
    const maxZ = Math.min(WZ - 1, Math.ceil(ez + range));

    for (let y = 1; y < WY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const blk = getBlock(x, y, z);
          if (blk === BLOCK.AIR) continue;
          // Skip fully enclosed interior blocks
          if (
            isOpaque(getBlock(x + 1, y, z)) &&
            isOpaque(getBlock(x - 1, y, z)) &&
            isOpaque(getBlock(x, y + 1, z)) &&
            isOpaque(getBlock(x, y - 1, z)) &&
            isOpaque(getBlock(x, y, z + 1)) &&
            isOpaque(getBlock(x, y, z - 1))
          ) {
            continue;
          }
          const p = project(x + 0.5, y + 0.5, z + 0.5);
          if (!p || p.z > 22) continue;
          if (p.sx < -40 || p.sx > CANVAS_W + 40 || p.sy < -40 || p.sy > CANVAS_H + 40) continue;
          drawList.push({ x, y, z, blk, p });
        }
      }
    }

    drawList.sort((a, b) => b.p.z - a.p.z);
    for (const item of drawList) {
      const sz = clamp(fovScale / item.p.z, 2, 120);
      const info = BLOCK_INFO[item.blk];
      ctx.fillStyle = (info && info.color) || '#64748b';
      ctx.globalAlpha = item.blk === BLOCK.WATER ? 0.65 : 1.0;
      ctx.fillRect(item.p.sx - sz * 0.5, item.p.sy - sz * 0.5, sz, sz);
      if (hitTarget && hitTarget.hit && hitTarget.x === item.x && hitTarget.y === item.y && hitTarget.z === item.z) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(item.p.sx - sz * 0.5, item.p.sy - sz * 0.5, sz, sz);
      }
    }
    ctx.globalAlpha = 1.0;

    // Sheep in 2D fallback
    for (const s of sheepList) {
      const p = project(s.x, s.y + 0.6, s.z);
      if (!p) continue;
      const sz = clamp((fovScale * 0.85) / p.z, 4, 80);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(p.sx - sz * 0.5, p.sy - sz * 0.4, sz, sz * 0.7);
      ctx.fillStyle = '#f1d3b3';
      ctx.fillRect(p.sx - sz * 0.2, p.sy - sz * 0.5, sz * 0.4, sz * 0.35);
    }
  }

  // Pixel-art block icon renderer for Hotbar & Held Block Viewmodel
  function drawBlockPreview(ctx, block, x, y, size) {
    if (atlasCanvas) {
      const tile = getBlockFaceTile(block, block === BLOCK.GRASS || block === BLOCK.OAK_LOG || block === BLOCK.TNT ? 'side' : 'top');
      const sx = (tile & 15) * 16;
      const sy = (tile >> 4) * 16;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(atlasCanvas, sx, sy, 16, 16, x, y, size, size);
      ctx.restore();
      return;
    }
    const info = BLOCK_INFO[block];
    ctx.fillStyle = (info && info.color) || '#94a3b8';
    ctx.fillRect(x, y, size, size);
  }

  function drawViewModel(ctx) {
    const isMoving = Math.abs(player.vx) + Math.abs(player.vz) > 0.4;
    const bobX = isMoving ? Math.sin(player.walkPhase * 1.4) * 5 : Math.sin(worldTime * 1.8) * 1.2;
    const bobY = isMoving ? Math.abs(Math.cos(player.walkPhase * 1.4)) * 6 : Math.cos(worldTime * 1.8) * 1.2;
    const swing = player.swingTimer > 0 ? Math.sin((player.swingTimer / 0.24) * Math.PI) : 0;

    ctx.save();
    ctx.translate(412 + bobX - swing * 28, 286 + bobY + swing * 20);
    ctx.rotate(-0.22 - swing * 0.85);

    if (mode === 'MINE') {
      // Crisp Diamond Pickaxe
      const px = (gx, gy, w, h, c) => {
        ctx.fillStyle = c;
        ctx.fillRect(gx * 4, gy * 4, w * 4, h * 4);
      };
      // Wooden handle
      for (let i = 0; i < 8; i++) {
        px(-i + 2, i - 1, 2, 2, i % 2 === 0 ? '#7c4a21' : '#9c6334');
      }
      // Diamond head
      px(-2, -4, 7, 2, '#22d3ee');
      px(-4, -3, 2, 2, '#06b6d4');
      px(4, -3, 2, 5, '#06b6d4');
      px(-1, -4, 4, 1, '#a5f3fc');
    } else {
      // Held 3D-shaded block cube
      const blk = HOTBAR_SLOTS[selectedSlot].block;
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.lineWidth = 2;
      drawBlockPreview(ctx, blk, -24, -24, 46);
      ctx.strokeRect(-24, -24, 46, 46);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPill(ctx, rect, label, active, accent = '#22c55e') {
    ctx.save();
    ctx.fillStyle = active ? accent : 'rgba(30, 41, 59, 0.92)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = active ? '#f8fafc' : '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
    drawText(ctx, label, rect.x + rect.w / 2, rect.y + 4, {
      color: active ? '#052e16' : '#f1f5f9',
      shadow: active ? null : '#020617',
      size: 10,
      align: 'center',
    });
    ctx.restore();
  }

  function drawHUD(ctx, hitTarget) {
    // Top bar (y = 0..24)
    ctx.fillStyle = 'rgba(9, 13, 22, 0.82)';
    ctx.fillRect(0, 0, CANVAS_W, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, 23, CANVAS_W, 1);

    drawText(ctx, `SCORE ${score}`, 8, 6, { color: '#4ade80', size: 11 });
    drawText(ctx, `BEST ${bestScore}`, 100, 6, { color: '#facc15', size: 11 });

    drawPill(ctx, PILL_MODE, mode, mode === 'BUILD', '#38bdf8');
    drawPill(ctx, PILL_FLY, 'FLY', flyMode, '#4ade80');
    drawPill(ctx, PILL_SKY, SKY_MODES[skyIndex].name, skyIndex !== 0, '#f59e0b');
    drawPill(ctx, PILL_NEW, 'NEW', false);

    // Status toast banner
    if (statusTimer > 0 && statusText) {
      ctx.save();
      ctx.globalAlpha = clamp(statusTimer, 0, 1);
      ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
      ctx.fillRect(CANVAS_W / 2 - 120, 28, 240, 18);
      drawText(ctx, statusText, CANVAS_W / 2, 32, { color: '#f8fafc', size: 10, align: 'center' });
      ctx.restore();
    }

    // Center crosshair
    const cx = CANVAS_W / 2;
    const cy = CANVAS_H / 2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(cx - 7, cy - 1, 15, 3);
    ctx.fillRect(cx - 1, cy - 7, 3, 15);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 6, cy, 13, 1);
    ctx.fillRect(cx, cy - 6, 1, 13);

    // Target block tooltip
    if (hitTarget && hitTarget.hit) {
      const info = BLOCK_INFO[hitTarget.block];
      if (info) {
        drawText(ctx, info.name, cx, cy + 12, { color: '#e2e8f0', size: 10, align: 'center' });
      }
    }

    // Held viewmodel
    drawViewModel(ctx);

    // Selected block label above hotbar
    const activeSlot = HOTBAR_SLOTS[selectedSlot];
    if (activeSlot) {
      drawText(ctx, activeSlot.label.toUpperCase(), CANVAS_W / 2, HOTBAR_Y - 14, {
        color: '#f8fafc',
        size: 10,
        align: 'center',
      });
    }

    // 9-slot bottom hotbar (y = 318..354)
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(HOTBAR_X - 4, HOTBAR_Y - 3, HOTBAR_W + 8, HOTBAR_SLOT_SIZE + 6);
    for (let i = 0; i < HOTBAR_SLOTS.length; i++) {
      const sx = HOTBAR_X + i * (HOTBAR_SLOT_SIZE + HOTBAR_GAP);
      const sy = HOTBAR_Y;
      const isSel = i === selectedSlot;
      ctx.fillStyle = isSel ? 'rgba(51, 65, 85, 0.96)' : 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(sx, sy, HOTBAR_SLOT_SIZE, HOTBAR_SLOT_SIZE);
      drawBlockPreview(ctx, HOTBAR_SLOTS[i].block, sx + 7, sy + 7, 20);
      ctx.strokeStyle = isSel ? '#facc15' : '#475569';
      ctx.lineWidth = isSel ? 2 : 1;
      ctx.strokeRect(sx + (isSel ? 1 : 0.5), sy + (isSel ? 1 : 0.5), HOTBAR_SLOT_SIZE - (isSel ? 2 : 1), HOTBAR_SLOT_SIZE - (isSel ? 2 : 1));
      drawText(ctx, String(i + 1), sx + 3, sy + 2, {
        color: isSel ? '#fef08a' : '#94a3b8',
        size: 9,
      });
    }
  }

  function updateSheep(dt) {
    for (const s of sheepList) {
      s.moveTimer -= dt;
      if (s.moveTimer <= 0) {
        s.moving = !s.moving || Math.random() < 0.7;
        s.yaw += (Math.random() - 0.5) * 2.2;
        s.moveTimer = 1.2 + Math.random() * 2.4;
      }

      if (s.moving) {
        const speed = 1.35;
        const dx = Math.sin(s.yaw) * speed * dt;
        const dz = -Math.cos(s.yaw) * speed * dt;
        const nx = s.x + dx;
        const nz = s.z + dz;

        const outOfIsland = nx < 2 || nx > WX - 2 || nz < 2 || nz > WZ - 2;
        const feetBlk = getBlock(Math.floor(nx), Math.floor(s.y - 0.1), Math.floor(nz));
        if (outOfIsland || feetBlk === BLOCK.WATER) {
          s.yaw += Math.PI * 0.75;
        } else if (!entityCollides(nx, s.y, nz, 0.34, 1.1)) {
          s.x = nx;
          s.z = nz;
          s.walkPhase += dt * 7.5;
        } else if (!entityCollides(nx, s.y + 1.05, nz, 0.34, 1.1)) {
          // Hop up 1-block ledge
          s.x = nx;
          s.z = nz;
          s.vy = 4.6;
        } else {
          s.yaw += Math.PI * 0.65;
        }
      }

      s.vy -= 18 * dt;
      const ny = s.y + s.vy * dt;
      if (!entityCollides(s.x, ny, s.z, 0.34, 1.1)) {
        s.y = ny;
      } else {
        if (s.vy < 0) {
          s.y = Math.ceil(ny - 0.001);
        }
        s.vy = 0;
      }
      if (s.y < 1) s.y = 1;
    }
  }

  function update(dt, held = {}) {
    const step = clamp(dt || 0, 0, 0.05);
    worldTime += step;
    if (statusTimer > 0) statusTimer = Math.max(0, statusTimer - step);
    if (player.swingTimer > 0) player.swingTimer = Math.max(0, player.swingTimer - step);

    // Camera look (Arrow keys)
    const lookSpeed = 2.0;
    const lookLeft = rawKeys.ArrowLeft;
    const lookRight = rawKeys.ArrowRight;
    const lookUp = rawKeys.ArrowUp;
    const lookDown = rawKeys.ArrowDown;
    if (lookLeft) player.yaw -= lookSpeed * step;
    if (lookRight) player.yaw += lookSpeed * step;
    if (lookUp) player.pitch = clamp(player.pitch + lookSpeed * 0.85 * step, -1.48, 1.48);
    if (lookDown) player.pitch = clamp(player.pitch - lookSpeed * 0.85 * step, -1.48, 1.48);

    // Horizontal movement (WASD + virtual D-pad held fallback)
    let moveFwd = (rawKeys.KeyW || held.up ? 1 : 0) - (rawKeys.KeyS || held.down ? 1 : 0);
    let moveStrafe = (rawKeys.KeyD || held.right ? 1 : 0) - (rawKeys.KeyA || held.left ? 1 : 0);
    const len = Math.hypot(moveFwd, moveStrafe);
    if (len > 1) {
      moveFwd /= len;
      moveStrafe /= len;
    }

    const sy = Math.sin(player.yaw);
    const cy = Math.cos(player.yaw);
    const moveSpeed = flyMode ? 8.2 : 5.2;
    player.vx = (sy * moveFwd + cy * moveStrafe) * moveSpeed;
    player.vz = (-cy * moveFwd + sy * moveStrafe) * moveSpeed;

    const inWater =
      getBlock(Math.floor(player.x), Math.floor(player.y + 0.35), Math.floor(player.z)) === BLOCK.WATER;

    if (flyMode) {
      const ascend = rawKeys.Space ? 1 : 0;
      const descend = rawKeys.ShiftLeft || rawKeys.ShiftRight ? 1 : 0;
      player.vy = (ascend - descend) * 6.8;
    } else if (inWater) {
      player.vy -= 6.5 * step;
      if (rawKeys.Space) player.vy = 4.2;
      player.vy = clamp(player.vy, -4.0, 5.0);
    } else {
      player.vy -= 22.0 * step;
      if (rawKeys.Space && player.grounded) {
        player.vy = 8.1;
        player.grounded = false;
        safeApi.sfx('playJump');
      }
    }

    // Separate-axis AABB collision
    const nx = clamp(player.x + player.vx * step, 0.35, WX - 0.35);
    if (!entityCollides(nx, player.y, player.z, PLAYER_HALF_W, PLAYER_H)) {
      player.x = nx;
    } else {
      player.vx = 0;
    }

    const nz = clamp(player.z + player.vz * step, 0.35, WZ - 0.35);
    if (!entityCollides(player.x, player.y, nz, PLAYER_HALF_W, PLAYER_H)) {
      player.z = nz;
    } else {
      player.vz = 0;
    }

    const ny = player.y + player.vy * step;
    if (!entityCollides(player.x, ny, player.z, PLAYER_HALF_W, PLAYER_H)) {
      player.y = clamp(ny, 1.0, WY + 10);
      player.grounded = false;
    } else {
      if (player.vy < 0) {
        player.y = Math.ceil(ny - 0.001);
        player.grounded = true;
      }
      player.vy = 0;
    }

    if ((Math.abs(player.vx) + Math.abs(player.vz)) > 0.3 && (player.grounded || flyMode)) {
      player.walkPhase += step * 8.5;
    }

    // Update clouds
    for (const c of clouds) {
      c.x += c.speed * step;
      if (c.x > WX + 10) c.x = -10;
    }

    // Update TNT fuses
    for (let i = tntEntities.length - 1; i >= 0; i--) {
      tntEntities[i].fuse -= step;
      if (tntEntities[i].fuse <= 0) {
        const t = tntEntities[i];
        tntEntities.splice(i, 1);
        detonateTnt(t.x, t.y, t.z);
      }
    }

    // Update 3D break particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= step;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy -= 14 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.z += p.vz * step;
      if (isSolid(getBlock(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)))) {
        p.y -= p.vy * step;
        p.vy = -p.vy * 0.35;
        p.vx *= 0.65;
        p.vz *= 0.65;
      }
    }

    // Update sheep
    updateSheep(step);

    // Rebuild chunk mesh if modified
    if (meshDirty) {
      rebuildMesh();
    }
  }

  function attachDomListeners(canvasFromCtx) {
    if (typeof window !== 'undefined' && !listenersAttached) {
      window.addEventListener('keyup', handleWindowKeyUp);
      window.addEventListener('blur', handleWindowBlur);
      listenersAttached = true;
    }
    if (canvasFromCtx && typeof canvasFromCtx.addEventListener === 'function' && wheelTargetCanvas !== canvasFromCtx) {
      if (wheelTargetCanvas && typeof wheelTargetCanvas.removeEventListener === 'function') {
        wheelTargetCanvas.removeEventListener('wheel', handleCanvasWheel);
      }
      wheelTargetCanvas = canvasFromCtx;
      wheelTargetCanvas.addEventListener('wheel', handleCanvasWheel, { passive: false });
    }
  }

  function handleWindowKeyUp(e) {
    onRawKeyUp(e);
  }

  function handleWindowBlur() {
    for (const k of Object.keys(rawKeys)) {
      delete rawKeys[k];
    }
    pointerDown = false;
  }

  function handleCanvasWheel(e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    onWheel(e.deltaY);
  }

  function draw(ctx) {
    if (!ctx) return;
    attachDomListeners(ctx.canvas);
    if (meshDirty) rebuildMesh();
    if (!atlasCanvas && typeof document !== 'undefined') {
      atlasCanvas = buildTextureAtlasCanvas();
    }
    initWebGL();

    const hitTarget = raycastVoxel();
    if (gl && glResources && glCanvas) {
      renderWebGL(hitTarget);
      ctx.drawImage(glCanvas, 0, 0);
    } else {
      renderSoftwareFallback(ctx, hitTarget);
    }

    drawHUD(ctx, hitTarget);
  }

  function onAction(action) {
    if (action === 'action') {
      if (mode === 'BUILD') tryPlace();
      else tryMine();
    } else if (action === 'secondary') {
      tryPlace();
    }
  }

  function pointInRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function onPointerDown(x, y, button = 0) {
    if (button === 0) {
      if (pointInRect(x, y, PILL_MODE)) { toggleMode(); return; }
      if (pointInRect(x, y, PILL_FLY)) { toggleFly(); return; }
      if (pointInRect(x, y, PILL_SKY)) { cycleSky(); return; }
      if (pointInRect(x, y, PILL_NEW)) { reset(); safeApi.sfx('playBlip'); return; }

      // Hotbar click selection
      if (y >= HOTBAR_Y && y <= HOTBAR_Y + HOTBAR_SLOT_SIZE) {
        for (let i = 0; i < HOTBAR_SLOTS.length; i++) {
          const sx = HOTBAR_X + i * (HOTBAR_SLOT_SIZE + HOTBAR_GAP);
          if (x >= sx && x <= sx + HOTBAR_SLOT_SIZE) {
            selectSlot(i);
            return;
          }
        }
      }
    }

    pointerDown = true;
    dragMoved = false;
    downX = x;
    downY = y;
    lastX = x;
    lastY = y;
    downButton = button;
    totalDragDist = 0;
  }

  function onPointerMove(x, y) {
    if (!pointerDown) return;
    const dx = x - lastX;
    const dy = y - lastY;
    totalDragDist += Math.hypot(dx, dy);
    if (totalDragDist >= 5) {
      dragMoved = true;
    }
    player.yaw += dx * 0.0075;
    player.pitch = clamp(player.pitch - dy * 0.0065, -1.48, 1.48);
    lastX = x;
    lastY = y;
  }

  function onPointerUp(x, y) {
    if (!pointerDown) return;
    pointerDown = false;
    if (!dragMoved && Math.hypot(x - downX, y - downY) < 5) {
      if (downButton === 2) {
        tryPlace();
      } else if (mode === 'BUILD') {
        tryPlace();
      } else {
        tryMine();
      }
    }
  }

  function onRawKeyDown(e) {
    const code = e && e.code;
    if (!code || code === 'Escape') return false;

    const handledMovement =
      code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD' ||
      code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' ||
      code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight';

    if (handledMovement) {
      if (code === 'Space' && !e.repeat && !rawKeys.Space) {
        if (worldTime - lastSpacePressTime < 0.30) {
          toggleFly();
          lastSpacePressTime = -10;
        } else {
          lastSpacePressTime = worldTime;
        }
      }
      rawKeys[code] = true;
      if (typeof e.preventDefault === 'function') e.preventDefault();
      return true;
    }

    if (code >= 'Digit1' && code <= 'Digit9') {
      const slot = Number(code.charAt(5)) - 1;
      selectSlot(slot);
      if (typeof e.preventDefault === 'function') e.preventDefault();
      return true;
    }

    switch (code) {
      case 'KeyQ':
        tryMine();
        if (typeof e.preventDefault === 'function') e.preventDefault();
        return true;
      case 'KeyE':
        tryPlace();
        if (typeof e.preventDefault === 'function') e.preventDefault();
        return true;
      case 'KeyB':
        toggleMode();
        if (typeof e.preventDefault === 'function') e.preventDefault();
        return true;
      case 'KeyF':
        toggleFly();
        if (typeof e.preventDefault === 'function') e.preventDefault();
        return true;
      case 'KeyT':
        cycleSky();
        if (typeof e.preventDefault === 'function') e.preventDefault();
        return true;
      default:
        return false;
    }
  }

  function onRawKeyUp(e) {
    const code = e && e.code;
    if (!code || code === 'Escape') return false;
    const isTracked =
      code === 'KeyW' || code === 'KeyA' || code === 'KeyS' || code === 'KeyD' ||
      code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' ||
      code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight';
    if (isTracked) {
      delete rawKeys[code];
      return true;
    }
    return false;
  }

  function onWheel(deltaY) {
    if (!deltaY) return;
    selectSlot(selectedSlot + (deltaY > 0 ? 1 : -1));
  }

  function reset() {
    score = 0;
    safeApi.setScore(0);
    mode = 'MINE';
    flyMode = false;
    selectedSlot = 0;
    for (const k of Object.keys(rawKeys)) delete rawKeys[k];
    pointerDown = false;
    generateWorld();
    rebuildMesh();
    setBanner('Explore the 3D island! L-Click/Q: Mine | R-Click/E: Place');
  }

  function destroy() {
    if (typeof window !== 'undefined' && listenersAttached) {
      window.removeEventListener('keyup', handleWindowKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      listenersAttached = false;
    }
    if (wheelTargetCanvas && typeof wheelTargetCanvas.removeEventListener === 'function') {
      wheelTargetCanvas.removeEventListener('wheel', handleCanvasWheel);
      wheelTargetCanvas = null;
    }
    if (gl && glResources) {
      try {
        gl.deleteBuffer(glResources.skyBuffer);
        gl.deleteBuffer(glResources.opaqueBuffer);
        gl.deleteBuffer(glResources.transBuffer);
        gl.deleteBuffer(glResources.dynBuffer);
        gl.deleteBuffer(glResources.lineBuffer);
        gl.deleteTexture(glResources.atlasTex);
        gl.deleteProgram(glResources.worldProg);
        gl.deleteProgram(glResources.lineProg);
        gl.deleteProgram(glResources.skyProg);
      } catch {
        // Ignore cleanup errors on already-lost contexts
      }
      glResources = null;
    }
    gl = null;
    glCanvas = null;
    atlasCanvas = null;
  }

  // Initialize first world immediately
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
    onRawKeyUp,
    onWheel,
    destroy,
    wantsContextMenu: true,
    handleOwnRestart: true,
  };
}
