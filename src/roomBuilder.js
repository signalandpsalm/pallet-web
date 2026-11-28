// Cabin Room Builder: 14-item furniture catalog, persistent room state,
// doorway-safe placement validation, and pixel-art furniture renderer.

export const HOME_ROOM_STORAGE_KEY = 'palletweb_home_room_v1';

export const FURNITURE_CATALOG = [
  { id: 'cozyBed', name: 'Cozy Cabin Bed', price: 0, solid: true, accent: '#f43f5e', category: 'comfort' },
  { id: 'bookshelf', name: 'Oak Bookshelf', price: 0, solid: true, accent: '#d97706', category: 'study' },
  { id: 'arcadeCab', name: 'Retro Arcade Cab', price: 120, solid: true, accent: '#22d3ee', category: 'gaming' },
  { id: 'neonSign', name: 'Neon Synth Sign', price: 100, solid: true, accent: '#ec4899', category: 'lighting' },
  { id: 'crtTv', name: 'CRT Retro TV', price: 110, solid: true, accent: '#a855f7', category: 'gaming' },
  { id: 'ramenCounter', name: 'Ramen Counter', price: 150, solid: true, accent: '#f97316', category: 'kitchen' },
  { id: 'sakuraBonsai', name: 'Sakura Bonsai', price: 90, solid: true, accent: '#f472b6', category: 'nature' },
  { id: 'koiTank', name: 'Koi Aquarium', price: 140, solid: true, accent: '#38bdf8', category: 'nature' },
  { id: 'plushShelf', name: 'Plushie Shelf', price: 100, solid: true, accent: '#fb7185', category: 'decor' },
  { id: 'vaporBust', name: 'Vaporwave Bust', price: 130, solid: true, accent: '#2dd4bf', category: 'decor' },
  { id: 'fireplace', name: 'Hearth Fireplace', price: 160, solid: true, accent: '#ef4444', category: 'comfort' },
  { id: 'synthDesk', name: 'Synth Studio Desk', price: 150, solid: true, accent: '#8b5cf6', category: 'music' },
  { id: 'holoTable', name: 'Holo-Projector Table', price: 130, solid: true, accent: '#06b6d4', category: 'scifi' },
  { id: 'glowRug', name: 'Cyber Glow Rug', price: 80, solid: false, accent: '#c084fc', category: 'comfort' }
];

const CATALOG_BY_ID = new Map(FURNITURE_CATALOG.map((item) => [item.id, item]));

const DEFAULT_OWNED = ['cozyBed', 'bookshelf', 'glowRug'];
const DEFAULT_PLACED = [
  { id: 'cozyBed', col: 3, row: 3 },
  { id: 'bookshelf', col: 16, row: 3 },
  { id: 'glowRug', col: 9, row: 7 }
];

let memoryState = null;

/**
 * Checks whether a tile inside the 20x16 cabin is valid for furniture placement.
 * Protects wall perimeters and the doorway corridor (cols 8..11, rows 11..13).
 */
export function isValidPlacementTile(col, row) {
  if (!Number.isInteger(col) || !Number.isInteger(row)) return false;
  return (
    col >= 2 &&
    col <= 17 &&
    row >= 3 &&
    row <= 12 &&
    !(col >= 8 && col <= 11 && row >= 11 && row <= 13)
  );
}

function createDefaultState() {
  return {
    owned: [...DEFAULT_OWNED],
    placed: DEFAULT_PLACED.map((entry) => ({ ...entry }))
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') {
    return createDefaultState();
  }

  const ownedSet = new Set(DEFAULT_OWNED);
  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) {
      if (CATALOG_BY_ID.has(id)) {
        ownedSet.add(id);
      }
    }
  }

  const placed = [];
  const occupied = new Set();
  if (Array.isArray(raw.placed)) {
    for (const entry of raw.placed) {
      if (!entry || typeof entry !== 'object') continue;
      const { id, col, row } = entry;
      if (!CATALOG_BY_ID.has(id) || !ownedSet.has(id)) continue;
      if (!isValidPlacementTile(col, row)) continue;
      const key = `${col},${row}`;
      if (occupied.has(key)) continue;
      occupied.add(key);
      placed.push({ id, col, row });
    }
  }

  return {
    owned: Array.from(ownedSet),
    placed
  };
}

function cloneState(state) {
  return {
    owned: [...state.owned],
    placed: state.placed.map((entry) => ({ ...entry }))
  };
}

function readState() {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      const raw = localStorage.getItem(HOME_ROOM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const normalized = normalizeState(parsed);
        memoryState = cloneState(normalized);
        return normalized;
      }
    }
  } catch {
    // Fall back to in-memory store when storage is unavailable or invalid
  }

  if (memoryState) {
    return cloneState(memoryState);
  }
  const initial = createDefaultState();
  memoryState = cloneState(initial);
  return initial;
}

function writeState(state) {
  const normalized = normalizeState(state);
  memoryState = cloneState(normalized);
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(HOME_ROOM_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch {
    // Ignore storage write errors in restricted or headless environments
  }
  return cloneState(normalized);
}

/**
 * Returns the normalized current cabin room state ({ owned, placed }).
 */
export function getRoomState() {
  return readState();
}

/**
 * Purchases a furniture item using spendCoinsFn(price) if needed.
 */
export function buyFurniture(itemId, spendCoinsFn) {
  const item = CATALOG_BY_ID.get(itemId);
  if (!item) {
    return { ok: false, reason: 'Unknown furniture item', state: readState() };
  }

  const state = readState();
  if (state.owned.includes(itemId)) {
    return { ok: false, reason: 'Already owned', alreadyOwned: true, item, state };
  }

  if (item.price > 0) {
    if (typeof spendCoinsFn !== 'function') {
      return { ok: false, reason: 'Payment handler required', item, state };
    }
    const paid = spendCoinsFn(item.price);
    if (!paid) {
      return { ok: false, reason: 'Not enough coins', item, state };
    }
  }

  state.owned.push(itemId);
  const saved = writeState(state);
  return { ok: true, item, state: saved };
}

/**
 * Places an owned furniture item on a valid, non-doorway tile.
 */
export function placeFurniture(col, row, itemId) {
  if (!isValidPlacementTile(col, row)) {
    return { ok: false, reason: 'Invalid or protected doorway tile', state: readState() };
  }

  const item = CATALOG_BY_ID.get(itemId);
  if (!item) {
    return { ok: false, reason: 'Unknown furniture item', state: readState() };
  }

  const state = readState();
  if (!state.owned.includes(itemId)) {
    return { ok: false, reason: 'Item not owned', item, state };
  }

  state.placed = state.placed.filter((entry) => !(entry.col === col && entry.row === row));
  const placedEntry = { id: itemId, col, row };
  state.placed.push(placedEntry);
  const saved = writeState(state);
  return { ok: true, placed: placedEntry, item, state: saved };
}

/**
 * Removes any furniture placed at (col, row).
 */
export function removeFurnitureAt(col, row) {
  const state = readState();
  const idx = state.placed.findIndex((entry) => entry.col === col && entry.row === row);
  if (idx === -1) {
    return { ok: false, reason: 'No furniture at tile', state };
  }

  const [removed] = state.placed.splice(idx, 1);
  const saved = writeState(state);
  return { ok: true, removed, state: saved };
}

/**
 * Clears all placed furniture in the cabin while preserving owned items.
 */
export function clearRoom() {
  const state = readState();
  state.placed = [];
  const saved = writeState(state);
  return { ok: true, state: saved };
}

/**
 * Draws crisp 16x16-grid pixel art for any of the 14 catalog furniture items.
 * Safe against minimal mock CanvasRenderingContext2D objects.
 */
export function drawFurniture(ctx, x, y, size, itemId, animClock = 0) {
  if (!ctx || typeof ctx.fillRect !== 'function') return;
  if (!Number.isFinite(size) || size <= 0) return;

  const t = Number.isFinite(animClock) ? animClock : 0;
  const u = size / 16;
  const px = (gx, gy, gw, gh, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + gx * u, y + gy * u, gw * u, gh * u);
  };

  const pulse = Math.sin(t * 4) > 0;
  const fastPulse = Math.floor(t * 6) % 3;

  switch (itemId) {
    case 'cozyBed': {
      // Wooden frame & headboard
      px(2, 1, 12, 14, '#78350f');
      px(3, 1, 10, 2, '#92400e');
      px(2, 13, 12, 2, '#451a03');
      // Mattress & pillow
      px(3, 3, 10, 10, '#fef3c7');
      px(4, 3, 8, 3, '#ffffff');
      px(5, 4, 6, 1, '#e2e8f0');
      // Cozy rose blanket & fold
      px(3, 6, 10, 7, '#e11d48');
      px(3, 6, 10, 1, '#fda4af');
      px(4, 8, 8, 4, '#be123c');
      px(5, 9, 6, 2, '#f43f5e');
      break;
    }
    case 'bookshelf': {
      // Dark oak cabinet
      px(1, 1, 14, 14, '#78350f');
      px(2, 2, 12, 12, '#451a03');
      // Shelves
      px(2, 5, 12, 1, '#92400e');
      px(2, 9, 12, 1, '#92400e');
      px(2, 13, 12, 1, '#92400e');
      // Row 1 books
      px(3, 2, 2, 3, '#ef4444');
      px(5, 3, 2, 2, '#f59e0b');
      px(7, 2, 2, 3, '#22d3ee');
      px(10, 2, 3, 3, '#a855f7');
      // Row 2 books
      px(3, 6, 2, 3, '#22c55e');
      px(6, 6, 2, 3, '#3b82f6');
      px(8, 7, 2, 2, '#f472b6');
      px(11, 6, 2, 3, '#eab308');
      // Row 3 books + trinket
      px(3, 10, 3, 3, '#0ea5e9');
      px(6, 10, 2, 3, '#f97316');
      px(10, 11, 3, 2, '#fbbf24');
      break;
    }
    case 'arcadeCab': {
      // Cabinet silhouette
      px(3, 1, 10, 14, '#1e1b4b');
      px(4, 1, 8, 13, '#312e81');
      // Glowing marquee
      px(4, 2, 8, 2, pulse ? '#22d3ee' : '#ec4899');
      px(5, 2, 6, 1, '#ffffff');
      // CRT screen
      px(4, 5, 8, 5, '#0f172a');
      px(5, 6, 6, 3, '#06b6d4');
      px(6 + (fastPulse % 3), 7, 2, 1, '#facc15');
      // Control deck & joystick
      px(3, 10, 10, 2, '#475569');
      px(5, 10, 1, 1, '#ef4444');
      px(9, 10, 1, 1, '#22c55e');
      px(11, 10, 1, 1, '#3b82f6');
      // Coin door
      px(6, 12, 4, 2, '#0f172a');
      px(7, 13, 2, 1, '#f59e0b');
      break;
    }
    case 'neonSign': {
      // Dark wall backing
      px(1, 3, 14, 10, '#0f172a');
      // Neon outer frame
      const borderCol = pulse ? '#ec4899' : '#f472b6';
      const innerCol = pulse ? '#22d3ee' : '#67e8f9';
      px(2, 4, 12, 1, borderCol);
      px(2, 11, 12, 1, borderCol);
      px(2, 4, 1, 8, borderCol);
      px(13, 4, 1, 8, borderCol);
      // Inner neon synth wave / star glyph
      px(4, 7, 2, 2, innerCol);
      px(7, 6, 2, 4, '#ffffff');
      px(10, 7, 2, 2, innerCol);
      px(6, 7, 4, 2, innerCol);
      break;
    }
    case 'crtTv': {
      // Antennas
      px(5, 1, 1, 2, '#94a3b8');
      px(10, 1, 1, 2, '#94a3b8');
      px(4, 1, 1, 1, '#e2e8f0');
      px(11, 1, 1, 1, '#e2e8f0');
      // Chunky retro casing
      px(2, 3, 12, 10, '#475569');
      px(3, 4, 10, 8, '#334155');
      // Screen with animated color bars
      px(4, 5, 7, 6, '#0f172a');
      px(4, 5, 2, 6, pulse ? '#22d3ee' : '#38bdf8');
      px(6, 5, 2, 6, '#a855f7');
      px(8, 5, 2, 6, '#f43f5e');
      px(10, 5, 1, 6, '#facc15');
      px(4, 5 + (fastPulse * 2), 7, 1, '#ffffff');
      // Dials & stand
      px(12, 5, 1, 2, '#cbd5e1');
      px(12, 8, 1, 2, '#94a3b8');
      px(4, 13, 2, 2, '#1e293b');
      px(10, 13, 2, 2, '#1e293b');
      break;
    }
    case 'ramenCounter': {
      // Wood counter & noren trim
      px(1, 7, 14, 8, '#78350f');
      px(1, 7, 14, 2, '#b45309');
      px(2, 10, 12, 4, '#dc2626');
      px(4, 10, 1, 4, '#991b1b');
      px(11, 10, 1, 4, '#991b1b');
      // Ramen bowl on counter
      px(5, 4, 6, 3, '#f8fafc');
      px(6, 5, 4, 1, '#f97316');
      px(7, 4, 2, 1, '#fde047');
      // Chopsticks
      px(9, 3, 4, 1, '#d97706');
      // Animated rising steam
      const steamOffset = pulse ? 0 : 1;
      px(6, 2 - steamOffset, 1, 2, '#e2e8f0');
      px(8, 1 + steamOffset, 1, 2, '#cbd5e1');
      break;
    }
    case 'sakuraBonsai': {
      // Ceramic pot
      px(4, 11, 8, 3, '#1e3a8a');
      px(5, 14, 6, 1, '#172554');
      px(5, 10, 6, 1, '#78350f');
      // Gnarled trunk
      px(7, 6, 2, 5, '#451a03');
      px(5, 7, 3, 1, '#78350f');
      px(8, 6, 3, 1, '#78350f');
      // Blossom canopy
      px(3, 3, 10, 4, '#f472b6');
      px(4, 2, 8, 2, '#f9a8d4');
      px(2, 4, 4, 3, '#ec4899');
      px(10, 4, 4, 3, '#fbcfe8');
      // Falling sakura petal
      px(pulse ? 3 : 12, 8 + fastPulse, 1, 1, '#fbcfe8');
      break;
    }
    case 'koiTank': {
      // Tank stand & glass frame
      px(2, 11, 12, 4, '#1e293b');
      px(2, 2, 12, 9, '#0c4a6e');
      px(3, 3, 10, 7, '#0284c7');
      px(3, 3, 10, 2, '#38bdf8');
      // Seaweed
      px(4, 7, 1, 3, '#22c55e');
      px(11, 6, 1, 4, '#16a34a');
      // Animated koi fish
      const fishX = 4 + (fastPulse % 3) * 2;
      px(fishX, 6, 3, 1, '#f97316');
      px(fishX + 1, 6, 1, 1, '#ffffff');
      px(9 - (fastPulse % 2) * 2, 8, 2, 1, '#fb923c');
      // Bubble
      px(6, 5 - (pulse ? 1 : 0), 1, 1, '#bae6fd');
      break;
    }
    case 'plushShelf': {
      // Pastel wooden shelf unit
      px(2, 2, 12, 12, '#fbcfe8');
      px(3, 3, 10, 10, '#831843');
      px(3, 7, 10, 1, '#f472b6');
      px(3, 12, 10, 1, '#f472b6');
      // Top row plushies: pink bear & cyan slime
      px(4, 4, 3, 3, '#fb7185');
      px(5, 5, 1, 1, '#ffffff');
      px(9, 4, 3, 3, '#22d3ee');
      px(10, 5, 1, 1, '#0f172a');
      // Bottom row plushies: gold star & violet bunny
      px(4, 9, 3, 3, '#facc15');
      px(9, 8, 3, 4, '#c084fc');
      px(9, 8, 1, 1, '#e9d5ff');
      px(11, 8, 1, 1, '#e9d5ff');
      break;
    }
    case 'vaporBust': {
      // Checkered vaporwave pedestal
      px(4, 10, 8, 5, '#0f766e');
      px(4, 10, 4, 2, '#2dd4bf');
      px(8, 12, 4, 3, '#2dd4bf');
      px(5, 9, 6, 1, '#f472b6');
      // Marble statue bust
      px(5, 6, 6, 3, '#e2e8f0');
      px(6, 2, 4, 4, '#f8fafc');
      px(6, 1, 4, 1, '#cbd5e1');
      // Neon visor sunglasses
      px(6, 3, 4, 1, pulse ? '#ec4899' : '#22d3ee');
      break;
    }
    case 'fireplace': {
      // Stone hearth & chimney
      px(2, 1, 12, 14, '#475569');
      px(1, 6, 14, 2, '#64748b');
      px(3, 2, 10, 3, '#334155');
      // Dark firebox
      px(4, 8, 8, 6, '#0f172a');
      // Logs
      px(5, 12, 6, 2, '#78350f');
      // Animated flickering flames
      px(5, 10, 6, 2, '#dc2626');
      px(6, 9 - (pulse ? 1 : 0), 4, 3, '#f97316');
      px(7, 9 + (fastPulse % 2), 2, 2, '#fde047');
      break;
    }
    case 'synthDesk': {
      // Studio desk frame
      px(1, 7, 14, 8, '#1e1b4b');
      px(2, 8, 12, 2, '#312e81');
      // Studio monitor speakers
      px(2, 2, 2, 5, '#0f172a');
      px(12, 2, 2, 5, '#0f172a');
      // Center equalizer screen
      px(5, 2, 6, 5, '#0f172a');
      px(6, 5 - (fastPulse % 3), 1, 2 + (fastPulse % 3), '#22d3ee');
      px(8, 4 - (pulse ? 1 : 0), 1, 3 + (pulse ? 1 : 0), '#a855f7');
      px(10, 5 - ((fastPulse + 1) % 3), 1, 2 + ((fastPulse + 1) % 3), '#ec4899');
      // MIDI keyboard keys
      px(3, 8, 10, 2, '#f8fafc');
      px(4, 8, 1, 1, '#0f172a');
      px(6, 8, 1, 1, '#0f172a');
      px(9, 8, 1, 1, '#0f172a');
      px(11, 8, 1, 1, '#0f172a');
      break;
    }
    case 'holoTable': {
      // Sci-fi projector base
      px(3, 9, 10, 5, '#1e293b');
      px(2, 10, 12, 3, '#334155');
      px(4, 9, 8, 2, '#06b6d4');
      px(5, 10, 6, 1, '#67e8f9');
      // Hovering animated hologram crystal
      const floatY = pulse ? 0 : 1;
      px(7, 2 + floatY, 2, 6, '#22d3ee');
      px(6, 3 + floatY, 4, 4, '#67e8f9');
      px(7, 4 + floatY, 2, 2, '#ffffff');
      break;
    }
    case 'glowRug': {
      // Soft woven center & glowing neon trim
      const glow = pulse ? '#c084fc' : '#22d3ee';
      px(1, 2, 14, 12, '#1e1b4b');
      px(1, 2, 14, 1, glow);
      px(1, 13, 14, 1, glow);
      px(1, 2, 1, 12, glow);
      px(14, 2, 1, 12, glow);
      px(3, 4, 10, 8, '#312e81');
      px(5, 6, 6, 4, '#4c1d95');
      px(7, 7, 2, 2, '#e879f9');
      break;
    }
    default: {
      px(3, 3, 10, 10, '#64748b');
      px(4, 4, 8, 8, '#94a3b8');
      break;
    }
  }
}
