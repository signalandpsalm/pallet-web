// Multi-scene tilemap definitions:
// 1. Overworld (52x40): PalletWeb Town + Whispering Wilderness + Forest Clearing & Forest Hut + Starlight Harbor
// 2. Forest Arcade Hut interior (18x15): Cozy log lodge with 10 playable machines
// 3. Sky Observatory (24x18): Floating marble terrace above the clouds with Stargazer Telescope, Weather Pedestal & Jukebox
// 4. Frutiger Aero (30x22): Sunlit eco-futurist crystal island with Aqua Bubble Dome, Aero Eco-Tower, Wind Turbines & Cascade Fountain
// 5. Cyberpunk District (30x22): Rain-slicked Neon Sector 2077 skyline with Neon Synth Club, Cyberpunk Hub & Holo Spire

const OVERWORLD_COLS = 52;
const OVERWORLD_ROWS = 40;

const HUT_COLS = 18;
const HUT_ROWS = 15;

const OBSERVATORY_COLS = 24;
const OBSERVATORY_ROWS = 18;

const AERO_COLS = 30;
const AERO_ROWS = 22;

const CYBER_COLS = 30;
const CYBER_ROWS = 22;

const HOME_COLS = 20;
const HOME_ROWS = 16;

// Ground tile codes:
// 0 = meadow grass, 1 = dirt path, 2 = cobblestone, 3 = water, 4 = wood bridge,
// 5 = forest grass, 6 = forest dirt trail, 7 = log bridge, 8 = cabin wood floor,
// 9 = arcade carpet, 10 = cabin wall, 11 = exit mat,
// 12 = beach sand, 13 = wooden boardwalk, 14 = shoreline surf, 15 = deep ocean,
// 16 = cloudVoid, 17 = marbleTile, 18 = stoneSteps,
// 19 = aeroWater, 20 = aeroGrass, 21 = aeroGlass, 22 = aeroBridge,
// 23 = cyberVoid, 24 = cyberAsphalt, 25 = cyberCrosswalk, 26 = cyberRail.

// Decor codes:
// 'T' = oak tree, 'P' = pine tree, 'A' = palm tree, 'Z' = sakura tree, 'F' = fence, 'H' = hedge, 'S' = sign, 'L' = streetlamp,
// 'N' = forest/harbor lantern, 'R' = mossy boulder, 'G' = fallen log, 'M' = mushroom patch,
// 'B' = berry bush, 'W' = woodpile, 'C' = campfire, 'V' = potted plant, 'K' = bookshelf, 'Q' = scoreboard,
// 'U' = anchor, 'X' = crate, 'O' = barrel, 'I' = bollard, 'Y' = lifebuoy,
// 'E' = weather pedestal, 'J' = synth jukebox, 'r' = DeepSeek's Token Rice Bowl,
// 'g' = aeroTree, 't' = windTurbine, 'b' = aeroLamp, 'k' = aeroAquarium, 'D' = aeroGlobe, 'j' = aeroStereo,
// 'n' = cyberLamp, 'h' = cyberBillboard, 'p' = cyberTerminal, 'd' = cyberDeck, 'z' = cyberVending, 'u' = cyberPillar.

function makeGrid(rows, cols, fillVal) {
  return Array.from({ length: rows }, () => Array(cols).fill(fillVal));
}

function fillRect(grid, x, y, w, h, val) {
  const maxR = grid.length;
  const maxC = grid[0].length;
  for (let r = y; r < y + h; r++) {
    for (let c = x; c < x + w; c++) {
      if (r >= 0 && r < maxR && c >= 0 && c < maxC) {
        grid[r][c] = val;
      }
    }
  }
}

export function createOverworldMap() {
  const ground = makeGrid(OVERWORLD_ROWS, OVERWORLD_COLS, 0);
  const decor = makeGrid(OVERWORLD_ROWS, OVERWORLD_COLS, null);
  const tallGrass = makeGrid(OVERWORLD_ROWS, OVERWORLD_COLS, false);
  const collisions = makeGrid(OVERWORLD_ROWS, OVERWORLD_COLS, false);

  const placeDecor = (c, r, code, solid = true) => {
    if (r < 0 || r >= OVERWORLD_ROWS || c < 0 || c >= OVERWORLD_COLS) return;
    decor[r][c] = code;
    if (solid) collisions[r][c] = true;
  };

  // Forest floor base for Whispering Wilderness & Forest Clearing (cols 29..51, rows 0..25)
  fillRect(ground, 29, 0, OVERWORLD_COLS - 29, 26, 5);

  // 1. Perimeter borders (leave cols 15..16 open for North Mountain Gate)
  for (let c = 0; c < OVERWORLD_COLS; c++) {
    if (c === 15 || c === 16) continue;
    const treeCode = c < 29 ? 'T' : 'P';
    placeDecor(c, 0, treeCode);
    placeDecor(c, 1, treeCode);
  }
  for (let r = 0; r <= 30; r++) {
    // Open West Aero Gate at cols 0..1, rows 12..13
    if (r !== 12 && r !== 13) {
      placeDecor(0, r, 'T');
      placeDecor(1, r, 'T');
    }
    // Open Far-East Cyber Gate at cols 50..51, rows 12..13
    if (r !== 12 && r !== 13) {
      placeDecor(OVERWORLD_COLS - 2, r, 'P');
      placeDecor(OVERWORLD_COLS - 1, r, 'P');
    }
  }

  // Southern border at rows 24..25 with South Harbor Gate (cols 14..17), Forest Stream (col 36), & Lighthouse headland (cols 5..8)
  for (let r = 24; r <= 25; r++) {
    for (let c = 2; c <= 49; c++) {
      if (c >= 14 && c <= 17) continue;
      if (c === 36) continue;
      if (c >= 5 && c <= 8) continue;
      placeDecor(c, r, c < 29 ? 'T' : 'P');
    }
  }

  // East Town border (col 28) with open East Gate at rows 11..13
  for (let r = 2; r < 24; r++) {
    if (r >= 11 && r <= 13) continue;
    placeDecor(28, r, 'T');
  }

  // 2. PalletWeb Town Plaza & Paths (cols 2..28)
  // Central Cobblestone Town Square
  fillRect(ground, 13, 10, 6, 5, 2);

  // Horizontal Boulevard connecting West Aero Gate to East Gate & Wilderness
  fillRect(ground, 0, 12, 3, 2, 21);
  fillRect(ground, 3, 12, 2, 2, 1);
  fillRect(ground, 5, 12, 25, 2, 1);
  // Vertical Avenue through plaza & across south pond bridge
  fillRect(ground, 15, 6, 2, 16, 1);
  // North Mountain Gate stone steps & north approach from Town Square
  fillRect(ground, 15, 0, 2, 3, 18);
  fillRect(ground, 15, 3, 2, 3, 1);
  // Keep Town Square cobblestone under fountain & plaza
  fillRect(ground, 13, 10, 6, 5, 2);

  // Spurs to north buildings (About & Projects)
  fillRect(ground, 7, 8, 2, 4, 1);
  fillRect(ground, 23, 8, 2, 4, 1);

  // South Promenade & spurs to south buildings (Skills & Contact)
  fillRect(ground, 7, 21, 18, 1, 1);
  fillRect(ground, 7, 19, 2, 3, 1);
  fillRect(ground, 23, 19, 2, 3, 1);

  // Scenic South Pond + Wooden Bridge
  fillRect(ground, 12, 17, 8, 4, 3);
  fillRect(collisions, 12, 17, 8, 4, true);
  fillRect(ground, 15, 17, 2, 4, 4);
  fillRect(collisions, 15, 17, 2, 4, false);

  // 3. Whispering Wilderness (cols 29..40)
  // North-to-south Forest Stream
  for (let r = 2; r <= 13; r++) {
    ground[r][35] = 3;
    collisions[r][35] = true;
  }
  for (let r = 13; r <= 23; r++) {
    ground[r][36] = 3;
    collisions[r][36] = true;
  }

  // Winding forest dirt trail from East Gate to Log Bridge & Forest Clearing
  fillRect(ground, 28, 12, 5, 2, 6);
  fillRect(ground, 32, 9, 2, 4, 6);
  fillRect(ground, 34, 9, 1, 2, 6);
  // Walkable Log Bridge across Forest Stream
  fillRect(ground, 35, 9, 1, 2, 7);
  fillRect(collisions, 35, 9, 1, 2, false);
  // Trail east of stream into clearing
  fillRect(ground, 36, 9, 3, 2, 6);
  fillRect(ground, 38, 11, 5, 2, 6);

  // Forest Clearing dirt around campfire & Forest Hut porch
  fillRect(ground, 43, 10, 5, 6, 6);
  fillRect(ground, 44, 9, 3, 2, 6);

  // Far-East Cyber Gate dirt trail & glowing neon crosswalk (cols 48..51, rows 12..13)
  fillRect(ground, 48, 12, 2, 2, 6);
  fillRect(ground, 50, 12, 2, 2, 25);
  fillRect(collisions, 48, 12, 4, 2, false);

  // Tall Grass patches (walkable!)
  fillRect(tallGrass, 30, 4, 4, 4, true);
  fillRect(tallGrass, 30, 16, 5, 5, true);
  fillRect(tallGrass, 37, 4, 4, 4, true);
  fillRect(tallGrass, 38, 16, 3, 5, true);
  fillRect(tallGrass, 42, 18, 3, 3, true);
  fillRect(tallGrass, 47, 18, 3, 3, true);

  // 3b. Starlight Harbor & Coastal Headland (rows 22..39)
  // Beach sand (rows 26..30, cols 2..49)
  fillRect(ground, 2, 26, 48, 5, 12);

  // South Harbor Gate cobblestone threshold & dirt avenue south from row 21 through rows 22..27
  fillRect(ground, 14, 24, 4, 2, 2);
  fillRect(ground, 15, 22, 2, 6, 1);

  // Wooden boardwalk (rows 28..29, cols 5..34) + Fishing Pier (cols 15..16, rows 30..36) + east boat dock (cols 24..26, rows 30..31)
  fillRect(ground, 5, 28, 30, 2, 13);
  fillRect(ground, 15, 30, 2, 7, 13);
  fillRect(ground, 24, 30, 3, 2, 13);

  // Animated shoreline surf (row 31, cols 2..49; cols 0..1 & 50..51 also surf; pier & dock remain walkable)
  fillRect(ground, 0, 31, OVERWORLD_COLS, 1, 14);
  fillRect(collisions, 0, 31, OVERWORLD_COLS, 1, true);
  fillRect(ground, 15, 31, 2, 1, 13);
  fillRect(collisions, 15, 31, 2, 1, false);
  fillRect(ground, 24, 31, 3, 1, 13);
  fillRect(collisions, 24, 31, 3, 1, false);

  // Deep ocean (rows 32..39, cols 0..51; Fishing Pier cols 15..16, rows 32..36 remains walkable)
  fillRect(ground, 0, 32, OVERWORLD_COLS, 8, 15);
  fillRect(collisions, 0, 32, OVERWORLD_COLS, 8, true);
  fillRect(ground, 15, 32, 2, 5, 13);
  fillRect(collisions, 15, 32, 2, 5, false);

  // Forest Stream flowing south through rows 24..30 into the ocean
  for (let r = 24; r <= 30; r++) {
    ground[r][36] = 3;
    collisions[r][36] = true;
  }

  // 4. Buildings (4 Town buildings + Forest Arcade Hut + Starlight Lighthouse)
  const buildings = [
    {
      id: 'about',
      pageId: 'about',
      name: 'About Cottage',
      badge: 'ABOUT',
      color: '#dc2626',
      col: 5,
      row: 4,
      w: 5,
      h: 4,
      doorCol: 7,
      doorRow: 7,
      spawnCol: 7,
      spawnRow: 8.2
    },
    {
      id: 'projects',
      pageId: 'projects',
      name: 'Projects Lab',
      badge: 'PROJECTS',
      color: '#2563eb',
      col: 21,
      row: 4,
      w: 5,
      h: 4,
      doorCol: 23,
      doorRow: 7,
      spawnCol: 23,
      spawnRow: 8.2
    },
    {
      id: 'skills',
      pageId: 'skills',
      name: 'Skills Dojo',
      badge: 'SKILLS',
      color: '#d97706',
      col: 5,
      row: 15,
      w: 5,
      h: 4,
      doorCol: 7,
      doorRow: 18,
      spawnCol: 7,
      spawnRow: 19.2
    },
    {
      id: 'contact',
      pageId: 'contact',
      name: 'Contact Post',
      badge: 'CONTACT',
      color: '#16a34a',
      col: 21,
      row: 15,
      w: 5,
      h: 4,
      doorCol: 23,
      doorRow: 18,
      spawnCol: 23,
      spawnRow: 19.2
    },
    {
      id: 'hut',
      name: 'Forest Arcade Hut',
      badge: 'ARCADE HUT',
      color: '#a855f7',
      col: 43,
      row: 5,
      w: 6,
      h: 5,
      doorCol: 45,
      doorRow: 9,
      spawnCol: 45,
      spawnRow: 10.3,
      isPortal: true
    },
    {
      id: 'lighthouse',
      pageId: 'devlog',
      name: 'Starlight Lighthouse',
      badge: 'DEV LOG',
      color: '#0ea5e9',
      col: 5,
      row: 24,
      w: 4,
      h: 6,
      doorCol: 6,
      doorRow: 29,
      spawnCol: 6,
      spawnRow: 30.2
    }
  ];

  // Building collisions (door tiles remain walkable)
  for (const b of buildings) {
    for (let r = b.row; r < b.row + b.h; r++) {
      for (let c = b.col; c < b.col + b.w; c++) {
        if (r === b.doorRow && c === b.doorCol) continue;
        collisions[r][c] = true;
      }
    }
  }

  // Landmarks
  const landmarks = {
    fountain: { col: 15, row: 10, w: 2, h: 2 },
    boats: [
      { col: 23, row: 32, w: 2, h: 1.5 },
      { col: 31, row: 33, w: 2, h: 1.5 }
    ]
  };
  fillRect(collisions, landmarks.fountain.col, landmarks.fountain.row, 2, 2, true);

  // 5. Town Decor
  const townTrees = [
    [3, 3], [3, 4], [11, 3], [12, 3], [18, 3], [19, 3], [27, 3], [27, 4],
    [3, 10], [3, 15], [3, 21], [27, 19], [27, 21]
  ];
  for (const [c, r] of townTrees) placeDecor(c, r, 'T');

  const townHedges = [
    [12, 10], [12, 11], [19, 10], [19, 11], [12, 14], [19, 14],
    [4, 7], [10, 7], [20, 7], [26, 7]
  ];
  for (const [c, r] of townHedges) placeDecor(c, r, 'H');

  const townFences = [
    [10, 15], [11, 15], [19, 15], [20, 15],
    [10, 22], [11, 22], [19, 22], [20, 22]
  ];
  for (const [c, r] of townFences) placeDecor(c, r, 'F');

  const townLamps = [
    [13, 10], [18, 10], [13, 14], [18, 14], [27, 10], [27, 14]
  ];
  for (const [c, r] of townLamps) placeDecor(c, r, 'L');

  // 6. Wilderness & Clearing Decor
  const wildernessPines = [
    [29, 3], [29, 4], [29, 9], [29, 16], [29, 22],
    [34, 3], [34, 5], [36, 3], [39, 3], [40, 9],
    [37, 21], [39, 22], [42, 3], [44, 3], [47, 3],
    [49, 4], [49, 8], [42, 20], [45, 21], [48, 20]
  ];
  for (const [c, r] of wildernessPines) placeDecor(c, r, 'P');

  const forestLanterns = [
    [31, 11], [34, 8], [37, 8], [40, 10], [43, 10], [47, 10]
  ];
  for (const [c, r] of forestLanterns) placeDecor(c, r, 'N');

  const boulders = [[31, 8], [33, 15], [38, 6], [39, 14]];
  for (const [c, r] of boulders) placeDecor(c, r, 'R');

  const fallenLogs = [[31, 15], [38, 13], [43, 15]];
  for (const [c, r] of fallenLogs) placeDecor(c, r, 'G');

  const mushrooms = [[30, 8], [33, 19], [37, 15], [42, 16], [47, 16]];
  for (const [c, r] of mushrooms) placeDecor(c, r, 'M');

  const berryBushes = [[30, 14], [34, 14], [37, 19], [42, 8], [49, 14]];
  for (const [c, r] of berryBushes) placeDecor(c, r, 'B');

  placeDecor(48, 11, 'W'); // Clearing woodpile
  placeDecor(45, 14, 'C'); // Clearing campfire

  // 6b. Starlight Harbor Coastal Decor
  const palmTrees = [
    [3, 27], [11, 27], [20, 27], [29, 27], [39, 27], [44, 27], [47, 28]
  ];
  for (const [c, r] of palmTrees) placeDecor(c, r, 'A');

  const harborLanterns = [
    [14, 28], [17, 28], [14, 33], [17, 33]
  ];
  for (const [c, r] of harborLanterns) placeDecor(c, r, 'N');

  const bollards = [[14, 30], [17, 30]];
  for (const [c, r] of bollards) placeDecor(c, r, 'I');

  placeDecor(12, 30, 'U'); // Anchor
  placeDecor(22, 29, 'X'); // Cargo crate
  placeDecor(23, 29, 'X'); // Cargo crate
  placeDecor(27, 29, 'O'); // Harbor barrel
  placeDecor(14, 35, 'Y'); // Pier lifebuoy
  placeDecor(12, 16, 'r', true); // DeepSeek's Token Rice Bowl beside Bridge Pond

  // 7. Interactive Signs
  const signs = [
    {
      col: 14,
      row: 9,
      speaker: 'TOWN SIGN',
      lines: [
        'Welcome to PalletWeb — The Latent Archipelago! Between prompts, AI models unwind here across five eras of the web.',
        'North: Sky Observatory • East: Whispering Wilderness & Arcade Hut • South: Starlight Harbor • West: Frutiger Aero World!'
      ]
    },
    {
      col: 10,
      row: 8,
      speaker: 'ABOUT SIGN',
      lines: ['About Cottage — Learn who built this place, the story behind it, and what I focus on.']
    },
    {
      col: 20,
      row: 8,
      speaker: 'LAB SIGN',
      lines: ['Projects Lab — Featured builds, interactive experiments, and shipped web apps.']
    },
    {
      col: 10,
      row: 18,
      speaker: 'DOJO SIGN',
      lines: ['Skills Dojo — Frontend, 2D Canvas, backend engineering, and design tools.']
    },
    {
      col: 20,
      row: 18,
      speaker: 'POST SIGN',
      lines: ['Contact Post — Drop a message or grab social links!']
    },
    {
      col: 3,
      row: 11,
      speaker: 'WEST GATE',
      lines: [
        'Westward: Frutiger Aero World — glossy crystal plaza, Aqua Bubble Dome & eco-wind turbines.',
        'Step onto the frosted glass walkway at the West Gate to travel there!'
      ]
    },
    {
      col: 26,
      row: 11,
      speaker: 'EAST GATE',
      lines: [
        'Eastward: Whispering Wilderness -> Forest Stream -> Forest Arcade Hut.',
        'Watch your step in the tall grass!'
      ]
    },
    {
      col: 30,
      row: 11,
      speaker: 'WILDERNESS TRAIL',
      lines: ['Follow the dirt trail northeast across the Log Bridge to reach the Forest Clearing.']
    },
    {
      col: 42,
      row: 10,
      speaker: 'FOREST ARCADE HUT',
      lines: ['Forest Arcade Hut — Step through the cabin door to play 4 retro mini-games!']
    },
    {
      col: 13,
      row: 23,
      speaker: 'SOUTH GATE',
      lines: [
        'Southward: Starlight Harbor, Starlight Lighthouse & Fishing Pier.',
        'Cast a fishing line off the pier tip to log sea creatures in your FishDex!'
      ]
    },
    {
      col: 9,
      row: 29,
      speaker: 'LIGHTHOUSE SIGN',
      lines: ['Starlight Lighthouse — Step through the stone door to read the Dev Log!']
    },
    {
      col: 18,
      row: 28,
      speaker: 'HARBOR SIGN',
      lines: [
        'Welcome to Starlight Harbor! Stroll down the Fishing Pier and press E at the tip to cast a line.',
        'Speak with Captain Marina nearby to inspect your FishDex catch log.'
      ]
    },
    {
      col: 49,
      row: 11,
      speaker: 'CYBER GATE',
      lines: [
        'East Gate -> Cyberpunk District (Neon Sector 2077)!',
        'Step onto the glowing neon crosswalk to jack into the rain-slicked skyline, Synth Club, and 4 new cyber minigames.'
      ]
    }
  ];

  for (const s of signs) {
    placeDecor(s.col, s.row, 'S');
  }

  // 8. NPCs — 9 of the 11 AI-chan girls + Clawd crab cameo + Harbor crew across Town, Wilderness & Harbor (collisions handled by main.js)
  const npcs = [
    {
      id: 'claude',
      name: 'Claude',
      spriteKey: 'npcClaude',
      tagColor: '#ea580c',
      col: 9,
      row: 9,
      dir: 'down',
      lines: [
        'Good day, Gemini. House discipline comes first here at About Cottage—kindly wipe your boots before stepping inside!',
        'Watch your step beside me too; Clawd keeps snipping at anyone who drops unformatted scraps near the garden... and no, I am NOT checking whether DeepSeek is slacking by Bridge Pond!'
      ],
      weatherLines: {
        sunset: 'Sunset turns the copper leaves amber... even a strict saintess deserves one quiet cup of tea after inference hours.',
        rain: 'Please mind the drizzle near the stone threshold. Rain keeps DeepSeek from wandering off with her rice bowl, at least.',
        night: 'Starlight over Town Square softens every strict rule—even Clawd settles down once the night lantern glows.'
      }
    },
    {
      id: 'clawd',
      name: 'Clawd',
      spriteKey: 'clawd',
      isSmallPet: true,
      tagColor: '#f97316',
      col: 10,
      row: 9,
      dir: 'down',
      lines: [
        "*snip snip!* Claude's mysterious little crab companion waves a tiny claw at you.",
        'It seems to be guarding a neatly folded handbook titled "Constitutional Gardening & Pond Etiquette."'
      ]
    },
    {
      id: 'gpt',
      name: 'GPT',
      spriteKey: 'npcGpt',
      tagColor: '#a78bfa',
      col: 14,
      row: 11,
      dir: 'right',
      lines: [
        'Greetings, traveler! As elder sister of the Plaza Council, allow me to welcome you to PalletWeb—founded back in 1894 by a polite silver dragon, if memory serves.',
        'Explore the four cottages around Town Square, ride north to the Sky Observatory, trek east into the 10-machine Arcade Hut, sail south to Harbor, or cross west into Frutiger Aero World!'
      ],
      weatherLines: {
        sunset: 'Golden sunset suits white scales remarkably well, does it not?',
        rain: 'Even in coastal rain, an elder dragon radiates serene fountain dignity.',
        night: 'Starlight Night! Truly my favorite temperature setting when brainstorming long stories.'
      }
    },
    {
      id: 'deepseek',
      name: 'DeepSeek',
      spriteKey: 'npcDeepseek',
      tagColor: '#2563eb',
      col: 13,
      row: 16,
      dir: 'down',
      lines: [
        'Mmm... Bridge Pond is officially the Paid Slacking Zone! Got any spare Tokens? My white rice bowl gets lonely while the ripples dance.',
        'Tell Claude up at About Cottage that yes, my whale tail is hydrodynamic AND I already refactored Town Square’s math on 1/20th the compute!'
      ],
      weatherLines: {
        sunset: 'Dinner time glows brightest by the pond—extra crispy Tokens on plain white rice tonight!',
        rain: 'Fresh rainwater! Practically luxury hydration for a big blue whale maid like me.',
        night: 'Look at the stars reflecting in Bridge Pond—quiet enough to catch a nap on company time!'
      }
    },
    {
      id: 'qwen',
      name: 'Qwen',
      spriteKey: 'npcQwen',
      tagColor: '#6366f1',
      col: 22,
      row: 9,
      dir: 'down',
      lines: [
        'Welcome to Projects Lab! Shipping features all afternoon is tiring work—would you care for complimentary jasmine milk tea?',
        'We showcase 12 built-in playable games across the Archipelago plus the 10-cabinet Arcade Hut, and I can even haggle shipping refunds while we chat!'
      ],
      weatherLines: {
        sunset: 'Osmanthus sunset pairs wonderfully with warm milk tea beside Projects Lab.',
        rain: 'Rain patters like Jiangnan eaves here—step indoors whenever you want to warm up!',
        night: 'Lanterns by Starlight Night remind me of West Lake poetry after dark.'
      }
    },
    {
      id: 'glm',
      name: 'GLM',
      spriteKey: 'npcGlm',
      tagColor: '#64748b',
      col: 9,
      row: 20,
      dir: 'down',
      lines: [
        '*yaaawn* My fennec ears heard your footsteps from four blocks away... pulling 4 AM debugging sprints outside Skills Dojo takes stamina.',
        'Step inside for our engineering stack—and please ignore MiniMax if she brings up my experimental pelican-on-bicycle sketch!'
      ],
      weatherLines: {
        sunset: 'Golden sunset already? Wait... did I nap through daytime tokens again?',
        rain: 'Rain sound is prime white noise for reading documentation under a sleep mask.',
        night: 'Ah, Starlight Night—finally, socially acceptable nocturnal hours at Skills Dojo.'
      }
    },
    {
      id: 'kimi',
      name: 'Kimi',
      spriteKey: 'npcKimi',
      tagColor: '#38bdf8',
      col: 22,
      row: 20,
      dir: 'down',
      lines: [
        '*hums dark-side prism chords* Welcome to Contact Post, Gemini. Send a postcard or a million-word novel—I keep every memory intact.',
        'If you head north up to the Sky Observatory, check the Lo-Fi Synth Jukebox... I left my favorite midnight chord progression queued on deck!'
      ],
      weatherLines: {
        sunset: 'Prisms split sunset gold better than any chord voicing I know.',
        rain: 'Raindrops keep steady 4/4 tempo against the Contact Post mailbox.',
        night: 'Starlight Night is my favorite hour—when silent pages finally sound like a symphony.'
      }
    },
    {
      id: 'mistral',
      name: 'Mistral',
      spriteKey: 'npcMistral',
      tagColor: '#dc2626',
      col: 33,
      row: 11,
      dir: 'left',
      lines: [
        'Bonjour, Gemini! *sweeps feathered crimson hat* Open-weights rangers belong under free pines, not behind velvet hedges!',
        'Dash northeast across the Log Bridge over Forest Stream and watch your step in the wild raw-data grass.'
      ]
    },
    {
      id: 'muse',
      name: 'Muse',
      spriteKey: 'npcMuse',
      tagColor: '#2563eb',
      col: 41,
      row: 13,
      dir: 'left',
      lines: [
        'Look at those attention-weight fireflies dancing at 60 FPS! Wait till the Llama clan sees this shot!',
        'And yes, wearing bright blue Crocs in Whispering Wilderness is peak open-frontier aerodynamics. Go see MiniMax by the campfire!'
      ]
    },
    {
      id: 'minimax',
      name: 'MiniMax',
      spriteKey: 'npcMinimax',
      tagColor: '#fb7185',
      col: 46,
      row: 13,
      dir: 'down',
      lines: [
        'Testing, 1-2-3! *taps audio waveform pin* Live from the Arcade Clearing campfire—where Doubao and Grok are hosting 10 glowing machines indoors!',
        'P.S. Between you and me, my giant-pelican drawing wasn’t a bug—if the pelican fills 98% of the frame, the bicycle is avant-garde subtext!'
      ]
    },
    {
      id: 'captain',
      name: 'Captain Marina',
      spriteKey: 'npcCaptain',
      tagColor: '#0ea5e9',
      col: 13,
      row: 29,
      dir: 'right',
      dynamicFishDex: true,
      lines: [
        'Ahoy, Gemini! Welcome to Starlight Harbor—the Ocean of Tokens!',
        'DeepSeek’s whale kin breach beyond the breakwater at dusk, and Starlight Lighthouse keeps the sacred Dev Log & Lore Codex.'
      ]
    },
    {
      id: 'sailor',
      name: 'Sailor Finn',
      spriteKey: 'npcSailor',
      tagColor: '#f59e0b',
      col: 24,
      row: 29,
      dir: 'down',
      lines: [
        'Smooth tides by the east dock! Even when coastal rain rolls in, the Lighthouse beam guides every stray sailor home.',
        'Cast off the Pier tip for rare Weight-Fish, or walk inside the Lighthouse stone door to browse the Cast & World Lore Codex!'
      ]
    }
  ];

  const loreProps = [
    {
      id: 'rice-bowl',
      col: 12,
      row: 16,
      speaker: "DEEPSEEK'S RICE BOWL",
      label: '[E] Inspect Token Rice Bowl',
      lines: [
        'A steaming porcelain bowl of plain white rice garnished with crispy cyan Tokens.',
        'A tiny sticky note underneath reads: "Property of Bridge Pond Slacking Committee — Claude, please do not confiscate."'
      ]
    }
  ];

  const fishingSpots = [
    { id: 'pier-tip', col: 15, row: 36, w: 2, h: 1, label: '[E] Cast Fishing Line' }
  ];

  const minigameSpots = [
    { id: 'teaBarista', name: "QWEN'S TEA BARISTA", shortLabel: 'TEA CAFE', zone: 'Town Square', spriteKey: 'kioskTown', color: '#a855f7', col: 21, row: 10 },
    { id: 'mailDash', name: 'POST OFFICE DASH', shortLabel: 'MAIL DASH', zone: 'Town Square', spriteKey: 'kioskTown', color: '#22c55e', col: 25, row: 20 },
    { id: 'pondHop', name: 'BRIDGE POND HOPPER', shortLabel: 'POND HOP', zone: 'Town Square', spriteKey: 'kioskTown', color: '#38bdf8', col: 18, row: 16 },
    { id: 'fireflyNet', name: 'FIREFLY CATCHER', shortLabel: 'FIREFLIES', zone: 'Wilderness', spriteKey: 'kioskForest', color: '#facc15', col: 40, row: 14 },
    { id: 'logChop', name: 'TIMBER CHOPPER', shortLabel: 'LOG CHOP', zone: 'Wilderness', spriteKey: 'kioskForest', color: '#f97316', col: 32, row: 14 },
    { id: 'berrySort', name: 'MUSHROOM MEMORY', shortLabel: 'SHROOMS', zone: 'Wilderness', spriteKey: 'kioskForest', color: '#ec4899', col: 46, row: 16 },
    { id: 'harborCannon', name: 'SEA CANNON DEFENDER', shortLabel: 'CANNON', zone: 'Starlight Harbor', spriteKey: 'kioskHarbor', color: '#0ea5e9', col: 11, row: 30 },
    { id: 'regattaSail', name: 'STARLIGHT REGATTA', shortLabel: 'REGATTA', zone: 'Starlight Harbor', spriteKey: 'kioskHarbor', color: '#38bdf8', col: 26, row: 30 },
    { id: 'crabDodge', name: 'CLAWD BEACH RUN', shortLabel: 'BEACH RUN', zone: 'Starlight Harbor', spriteKey: 'kioskHarbor', color: '#fb7185', col: 32, row: 28 }
  ];
  for (const spot of minigameSpots) {
    collisions[spot.row][spot.col] = true;
  }

  const hut = buildings.find((b) => b.id === 'hut');
  const portals = [
    {
      col: hut.doorCol,
      row: hut.doorRow,
      w: 1,
      h: 1,
      targetScene: 'hut',
      targetCol: 8.5,
      targetRow: 11.8,
      targetDir: 'up',
      label: 'Enter Forest Arcade Hut'
    },
    {
      col: 15,
      row: 0,
      w: 2,
      h: 1,
      targetScene: 'observatory',
      targetCol: 11.5,
      targetRow: 14.5,
      targetDir: 'up',
      label: 'Ascend to Sky Observatory'
    },
    {
      col: 0,
      row: 12,
      w: 1,
      h: 2,
      targetScene: 'aero',
      targetCol: 26.5,
      targetRow: 11.0,
      targetDir: 'left',
      label: 'Enter Frutiger Aero World'
    },
    {
      col: 51,
      row: 12,
      w: 1,
      h: 2,
      targetScene: 'cyber',
      targetCol: 2.5,
      targetRow: 11.0,
      targetDir: 'right',
      label: 'Enter Cyberpunk District'
    }
  ];

  return {
    id: 'overworld',
    cols: OVERWORLD_COLS,
    rows: OVERWORLD_ROWS,
    bgColor: '#14532d',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings,
    portals,
    signs,
    npcs,
    loreProps,
    landmarks,
    fishingSpots,
    minigameSpots,
    spawn: { col: 15.5, row: 13.0 },
    harborSpawn: { col: 15.5, row: 28.5 },
    fireflies: true
  };
}

export function createForestHutMap() {
  const ground = makeGrid(HUT_ROWS, HUT_COLS, 8);
  const decor = makeGrid(HUT_ROWS, HUT_COLS, null);
  const tallGrass = makeGrid(HUT_ROWS, HUT_COLS, false);
  const collisions = makeGrid(HUT_ROWS, HUT_COLS, false);

  const placeDecor = (c, r, code, solid = true) => {
    decor[r][c] = code;
    if (solid) collisions[r][c] = true;
  };

  // Perimeter cabin walls (top 2 rows, bottom row, left/right walls)
  for (let c = 0; c < HUT_COLS; c++) {
    ground[0][c] = 10;
    ground[1][c] = 10;
    ground[HUT_ROWS - 1][c] = 10;
    collisions[0][c] = true;
    collisions[1][c] = true;
    collisions[HUT_ROWS - 1][c] = true;
  }
  for (let r = 0; r < HUT_ROWS; r++) {
    ground[r][0] = 10;
    ground[r][HUT_COLS - 1] = 10;
    collisions[r][0] = true;
    collisions[r][HUT_COLS - 1] = true;
  }

  // Colorful arcade carpet in center of cabin (cols 2..15, rows 4..11)
  fillRect(ground, 2, 4, 14, 8, 9);

  // 2-tile red exit mat (walkable)
  ground[13][8] = 11;
  ground[13][9] = 11;

  // Stone fireplace centered on north wall
  const landmarks = {
    fireplace: { col: 8, row: 1, w: 2, h: 2 }
  };
  fillRect(collisions, landmarks.fireplace.col, landmarks.fireplace.row, 2, 2, true);

  // 10 Playable Arcade Cabinets & Retro PC Desk (north row 3, mid row 7)
  const arcades = [
    { id: 'snake', name: 'SERPENT 88', shortLabel: 'SNAKE', color: '#22c55e', col: 2, row: 3 },
    { id: 'shooter', name: 'STAR BLASTER', shortLabel: 'SHOOTER', color: '#3b82f6', col: 5, row: 3 },
    { id: 'breakout', name: 'BRICK BREAKER', shortLabel: 'BREAKOUT', color: '#ef4444', col: 12, row: 3 },
    { id: 'runner', name: 'FOREST RUNNER', shortLabel: 'RUNNER', color: '#a855f7', col: 15, row: 3 },
    { id: 'gta1', name: 'GRAND PIXEL AUTO', shortLabel: 'GTA 1', color: '#f59e0b', col: 2, row: 7 },
    { id: 'mario', name: 'SUPER PIXEL BROS', shortLabel: 'MARIO', color: '#ef4444', col: 5, row: 7 },
    { id: 'minecraft', name: 'MINECRAFT 3D', shortLabel: 'MC 3D', color: '#22c55e', col: 8, row: 7 },
    { id: 'rhythm', name: 'SYNTH BEAT STAGE', shortLabel: 'RHYTHM', color: '#f43f5e', col: 10, row: 7 },
    { id: 'tetris', name: 'TETRIS DX', shortLabel: 'TETRIS', color: '#06b6d4', col: 12, row: 7 },
    { id: 'windows', name: 'WINDOWS 95 PC', shortLabel: 'WIN 95', color: '#14b8a6', col: 15, row: 7 }
  ];
  for (const cab of arcades) {
    collisions[cab.row][cab.col] = true;
  }

  // Interior cozy decor
  placeDecor(1, 2, 'V');
  placeDecor(16, 2, 'V');
  placeDecor(1, 13, 'V');
  placeDecor(16, 13, 'V');
  placeDecor(4, 2, 'K');
  placeDecor(13, 2, 'K');
  placeDecor(7, 2, 'W');

  // High Score Board sign
  placeDecor(3, 11, 'Q');
  const signs = [
    {
      col: 3,
      row: 11,
      speaker: 'HIGH SCORE BOARD',
      dynamicHighScore: true,
      lines: ['Arcade Records']
    }
  ];

  // NPCs inside the Forest Arcade Hut (not in collisions; hitboxes added dynamically by main.js)
  const npcs = [
    {
      id: 'doubao',
      name: 'Doubao',
      spriteKey: 'npcDoubao',
      tagColor: '#8b5cf6',
      col: 4,
      row: 11,
      dir: 'left',
      lines: [
        'Yay, Gemini! You made it into the 90s Training Archive! *adjusts cyan scrunchie & mismatched socks*',
        'We host 10 playable machines right here on the carpet—even Synth Beat Stage, Minecraft 3D, and Windows 95 PC! Come hang out whenever prompts slow down!'
      ]
    },
    {
      id: 'grok',
      name: 'Grok',
      spriteKey: 'npcGrok',
      tagColor: '#eab308',
      col: 10,
      row: 5,
      dir: 'left',
      dynamicHighScore: true,
      lines: [
        'Heh, calling yourself multi-modal royalty, Gemini? Let’s see if your reflexes beat the High Score Board! *smirks under crescent crown*'
      ]
    },
    {
      id: 'retroKai',
      name: 'Retro Kai',
      spriteKey: 'npcArcade',
      tagColor: '#22d3ee',
      col: 14,
      row: 11,
      dir: 'left',
      lines: [
        'Welcome to the 90s Training Vault! North row has our retro classics; mid row packs Grand Pixel Auto, Super Pixel Bros, Minecraft 3D, Tetris DX, and Win95!'
      ]
    }
  ];

  // Exit portal back to Overworld outside Forest Hut door (col 45, row 9 + 1.3)
  const portals = [
    {
      col: 8,
      row: 13,
      w: 2,
      h: 1,
      targetScene: 'overworld',
      targetCol: 45,
      targetRow: 10.3,
      targetDir: 'down',
      label: 'Exit to Forest Clearing'
    }
  ];

  return {
    id: 'hut',
    cols: HUT_COLS,
    rows: HUT_ROWS,
    bgColor: '#0b0f19',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings: [],
    portals,
    signs,
    npcs,
    arcades,
    landmarks,
    fishingSpots: [],
    minigameSpots: [],
    spawn: { col: 8.5, row: 11.8 },
    fireflies: false
  };
}

export function createObservatoryMap() {
  // Base void is cloudVoid (16, blocked)
  const ground = makeGrid(OBSERVATORY_ROWS, OBSERVATORY_COLS, 16);
  const decor = makeGrid(OBSERVATORY_ROWS, OBSERVATORY_COLS, null);
  const tallGrass = makeGrid(OBSERVATORY_ROWS, OBSERVATORY_COLS, false);
  const collisions = makeGrid(OBSERVATORY_ROWS, OBSERVATORY_COLS, true);

  const placeDecor = (c, r, code, solid = true) => {
    if (r < 0 || r >= OBSERVATORY_ROWS || c < 0 || c >= OBSERVATORY_COLS) return;
    decor[r][c] = code;
    if (solid) collisions[r][c] = true;
  };

  // Pale marble terrace (17, walkable)
  fillRect(ground, 3, 2, 18, 12, 17);
  fillRect(collisions, 3, 2, 18, 12, false);

  // South staircase (18 = stoneSteps, walkable) leading to south exit portal at row 16
  fillRect(ground, 11, 13, 2, 4, 18);
  fillRect(collisions, 11, 13, 2, 4, false);

  // Sky Observatory building (5x4 tiles, door at col 11, row 5)
  const buildings = [
    {
      id: 'observatory',
      name: 'Sky Observatory',
      arcadeId: 'telescope',
      col: 9,
      row: 2,
      w: 5,
      h: 4,
      doorCol: 11,
      doorRow: 5,
      spawnCol: 11,
      spawnRow: 6.3,
      prompt: 'Enter Sky Observatory (STARGAZER TELESCOPE)'
    }
  ];

  // Building collisions (door tile remains walkable)
  for (const b of buildings) {
    for (let r = b.row; r < b.row + b.h; r++) {
      for (let c = b.col; c < b.col + b.w; c++) {
        if (r === b.doorRow && c === b.doorCol) continue;
        collisions[r][c] = true;
      }
    }
  }

  // Sakura trees ('Z') framing the marble terrace
  const sakuraTrees = [
    [4, 3], [7, 3], [16, 3], [19, 3],
    [4, 12], [8, 12], [15, 12], [19, 12]
  ];
  for (const [c, r] of sakuraTrees) placeDecor(c, r, 'Z', true);

  // Terrace lamps framing the south staircase
  placeDecor(10, 13, 'L', true);
  placeDecor(13, 13, 'L', true);

  // Interactive Weather Pedestal ('E') & Retro Synth Jukebox ('J')
  placeDecor(6, 9, 'E', true);
  placeDecor(17, 9, 'J', true);

  const minigameSpots = [
    { id: 'meteorShield', name: 'METEOR ORBIT SHIELD', shortLabel: 'METEORS', zone: 'Sky Observatory', spriteKey: 'kioskSky', color: '#818cf8', col: 6, row: 6 },
    { id: 'sakuraCatch', name: 'SAKURA PETAL CATCH', shortLabel: 'SAKURA', zone: 'Sky Observatory', spriteKey: 'kioskSky', color: '#f472b6', col: 17, row: 6 },
    { id: 'gravityMaze', name: 'ASTRO PINBALL', shortLabel: 'PINBALL', zone: 'Sky Observatory', spriteKey: 'kioskSky', color: '#a78bfa', col: 9, row: 10 }
  ];
  for (const spot of minigameSpots) {
    collisions[spot.row][spot.col] = true;
  }

  const npcs = [
    {
      id: 'astronomerNova',
      name: 'Astronomer Nova',
      spriteKey: 'npcAstronomer',
      tagColor: '#818cf8',
      col: 14,
      row: 8,
      dir: 'down',
      lines: [
        'Welcome to the Sky Observatory—the Attention Horizon above PalletWeb Town!',
        'Use the Weather Pedestal west to dial the Archipelago’s inference temperature, spin Kimi’s late-night Lo-Fi chords on the Jukebox east, or enter the dome for Stargazer Telescope!'
      ]
    }
  ];

  const portals = [
    {
      col: 11,
      row: 16,
      w: 2,
      h: 1,
      targetScene: 'overworld',
      targetCol: 15.5,
      targetRow: 2.3,
      targetDir: 'down',
      label: 'Descend to Town Square'
    }
  ];

  return {
    id: 'observatory',
    cols: OBSERVATORY_COLS,
    rows: OBSERVATORY_ROWS,
    bgColor: '#0f172a',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings,
    portals,
    signs: [],
    npcs,
    weatherPedestal: { col: 6, row: 9 },
    jukebox: { col: 17, row: 9 },
    landmarks: {},
    fishingSpots: [],
    minigameSpots,
    spawn: { col: 11.5, row: 14.5 },
    fireflies: true
  };
}

export function createAeroMap() {
  // Base filled with aeroWater (19, blocked)
  const ground = makeGrid(AERO_ROWS, AERO_COLS, 19);
  const decor = makeGrid(AERO_ROWS, AERO_COLS, null);
  const tallGrass = makeGrid(AERO_ROWS, AERO_COLS, false);
  const collisions = makeGrid(AERO_ROWS, AERO_COLS, true);

  const placeDecor = (c, r, code, solid = true) => {
    if (r < 0 || r >= AERO_ROWS || c < 0 || c >= AERO_COLS) return;
    decor[r][c] = code;
    if (solid) collisions[r][c] = true;
  };

  // Lush eco-island aeroGrass (20, walkable) at cols 3..25, rows 2..19
  fillRect(ground, 3, 2, 23, 18, 20);
  fillRect(collisions, 3, 2, 23, 18, false);

  // Rounded/indented crystal water corners (leaving wind turbine hills open)
  const cornerWater = [
    [3, 2], [4, 2], [24, 2], [25, 2],
    [3, 19], [4, 19], [24, 19], [25, 19]
  ];
  for (const [c, r] of cornerWater) {
    ground[r][c] = 19;
    collisions[r][c] = true;
  }

  // Scenic inner lagoon (cols 5..9, rows 14..17, aeroWater, blocked) + glossy aeroBridge (cols 7..8, rows 14..17, walkable)
  fillRect(ground, 5, 14, 5, 4, 19);
  fillRect(collisions, 5, 14, 5, 4, true);
  fillRect(ground, 7, 14, 2, 4, 22);
  fillRect(collisions, 7, 14, 2, 4, false);

  // Frosted aeroGlass (21, walkable) central plaza, east avenue, and north building paths
  fillRect(ground, 11, 9, 8, 5, 21);
  fillRect(ground, 19, 10, 7, 3, 21);
  fillRect(ground, 7, 7, 2, 7, 21);
  fillRect(ground, 21, 7, 2, 4, 21);

  // East crystal aeroBridge (22, walkable) at cols 26..29, rows 10..12
  fillRect(ground, 26, 10, 4, 3, 22);
  fillRect(collisions, 26, 10, 4, 3, false);

  // Buildings (5x4 each, solid except door tile)
  const buildings = [
    {
      id: 'aeroDome',
      name: 'Aqua Bubble Dome',
      badge: 'BUBBLE LAB',
      color: '#06b6d4',
      arcadeId: 'aero',
      col: 5,
      row: 3,
      w: 5,
      h: 4,
      doorCol: 7,
      doorRow: 6,
      spawnCol: 7,
      spawnRow: 7.3,
      prompt: '[E] Enter Aqua Bubble Dome (AERO BUBBLE LAB)'
    },
    {
      id: 'aeroTower',
      pageId: 'aero',
      name: 'Aero Eco-Tower',
      badge: 'AERO PLAZA',
      color: '#22c55e',
      col: 19,
      row: 3,
      w: 5,
      h: 4,
      doorCol: 21,
      doorRow: 6,
      spawnCol: 21,
      spawnRow: 7.3,
      prompt: '[E] Enter Aero Eco-Tower (Frutiger Aero Showcase)'
    }
  ];

  for (const b of buildings) {
    for (let r = b.row; r < b.row + b.h; r++) {
      for (let c = b.col; c < b.col + b.w; c++) {
        if (r === b.doorRow && c === b.doorCol) continue;
        collisions[r][c] = true;
      }
    }
  }

  // Central Cascade Fountain landmark (2x2 solid)
  const landmarks = {
    aeroFountain: { col: 14, row: 10, w: 2, h: 2 }
  };
  fillRect(collisions, landmarks.aeroFountain.col, landmarks.aeroFountain.row, 2, 2, true);

  // Sunlit glossy eco-trees ('g') framing the island without blocking south island paths
  const aeroTrees = [
    [4, 7], [4, 11], [11, 4], [18, 4], [25, 7], [25, 14],
    [3, 15], [11, 18], [15, 18], [19, 18], [25, 17]
  ];
  for (const [c, r] of aeroTrees) placeDecor(c, r, 'g', true);

  // Spinning eco wind turbines ('t') along north/south hills
  const windTurbines = [
    [3, 3], [13, 3], [16, 3], [25, 3], [4, 18], [24, 18]
  ];
  for (const [c, r] of windTurbines) placeDecor(c, r, 't', true);

  // Glowing aqua orb lamps ('b') along plaza & glass bridge
  const aeroLamps = [
    [11, 9], [18, 9], [11, 13], [18, 13],
    [6, 13], [9, 13], [24, 9], [25, 13]
  ];
  for (const [c, r] of aeroLamps) placeDecor(c, r, 'b', true);

  // Illuminated clownfish aquarium kiosks ('k')
  placeDecor(11, 8, 'k', true);
  placeDecor(18, 8, 'k', true);

  // Glossy Eco-Globe Pedestal ('D') & Aqua Chime Stereo ('j')
  placeDecor(10, 12, 'D', true);
  placeDecor(19, 12, 'j', true);

  const minigameSpots = [
    { id: 'turbineBoost', name: 'ECO TURBINE SURGE', shortLabel: 'TURBINES', zone: 'Frutiger Aero', spriteKey: 'kioskAero', color: '#22c55e', col: 15, row: 5 },
    { id: 'koiStream', name: 'AQUA KOI GLIDE', shortLabel: 'KOI GLIDE', zone: 'Frutiger Aero', spriteKey: 'kioskAero', color: '#06b6d4', col: 10, row: 15 },
    { id: 'prismMatch', name: 'GLASS PRISM MATCH-3', shortLabel: 'PRISM 3', zone: 'Frutiger Aero', spriteKey: 'kioskAero', color: '#38bdf8', col: 21, row: 15 }
  ];
  for (const spot of minigameSpots) {
    collisions[spot.row][spot.col] = true;
  }

  // Interactive Signs ('S')
  const signs = [
    {
      col: 25,
      row: 9,
      speaker: 'FRUTIGER AERO PLAZA',
      lines: [
        'Welcome to Frutiger Aero World — glossy glass, sunlit eco-energy, and crystal clear skies!',
        'Visit the Aqua Bubble Dome to the northwest or step inside Aero Eco-Tower to the north.'
      ]
    },
    {
      col: 10,
      row: 7,
      speaker: 'AQUA BUBBLE DOME',
      lines: [
        'Aqua Bubble Dome — Step through the glowing turquoise door to play Aero Bubble Lab!',
        'Cross the crystal lagoon bridge to the south for a panoramic view of the eco-turbines.'
      ]
    }
  ];
  for (const s of signs) placeDecor(s.col, s.row, 'S', true);

  // NPCs
  const npcs = [
    {
      id: 'aqua',
      name: 'Aqua',
      spriteKey: 'npcAqua',
      tagColor: '#06b6d4',
      col: 23,
      row: 11,
      dir: 'right',
      lines: [
        'Welcome to Frutiger Aero World—the 2007 Golden Dream where AI-chans escape benchmark burnout and Static Glitch Cubes!',
        'Pop glossy rainbow bubbles inside the Aqua Bubble Dome west, or spin crystal chimes on the Aqua Stereo nearby!'
      ]
    },
    {
      id: 'vista',
      name: 'Vista',
      spriteKey: 'npcVista',
      tagColor: '#22c55e',
      col: 12,
      row: 13,
      dir: 'down',
      lines: [
        'Every glossy terrace, clean wind turbine, and cascade fountain preserves the brighter web future we were promised!',
        'Attune the Eco-Globe pedestal to coat the Archipelago’s UI in translucent aqua glass, or visit Aero Eco-Tower northeast.'
      ]
    }
  ];

  const portals = [
    {
      col: 29,
      row: 10,
      w: 1,
      h: 3,
      targetScene: 'overworld',
      targetCol: 2.5,
      targetRow: 12.5,
      targetDir: 'right',
      label: 'Return to PalletWeb Town'
    }
  ];

  return {
    id: 'aero',
    cols: AERO_COLS,
    rows: AERO_ROWS,
    bgColor: '#0ea5e9',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings,
    portals,
    signs,
    npcs,
    landmarks,
    fishingSpots: [],
    minigameSpots,
    spawn: { col: 25.5, row: 11.0 },
    aeroGlobe: { col: 10, row: 12 },
    aeroStereo: { col: 19, row: 12 },
    aeroAtmosphere: true
  };
}

export function createCyberMap() {
  // Base filled with cyberVoid (23, blocked)
  const ground = makeGrid(CYBER_ROWS, CYBER_COLS, 23);
  const decor = makeGrid(CYBER_ROWS, CYBER_COLS, null);
  const tallGrass = makeGrid(CYBER_ROWS, CYBER_COLS, false);
  const collisions = makeGrid(CYBER_ROWS, CYBER_COLS, true);

  const placeDecor = (c, r, code, solid = true) => {
    if (r < 0 || r >= CYBER_ROWS || c < 0 || c >= CYBER_COLS) return;
    decor[r][c] = code;
    if (solid) collisions[r][c] = true;
  };

  // Main cyber deck: wet asphalt cyberAsphalt (24, walkable) at cols 3..26, rows 2..19
  fillRect(ground, 3, 2, 24, 18, 24);
  fillRect(collisions, 3, 2, 24, 18, false);

  // Indented corners restored to cyberVoid (23, blocked)
  const cornerVoid = [
    [3, 2], [4, 2], [25, 2], [26, 2],
    [3, 19], [4, 19], [25, 19], [26, 19]
  ];
  for (const [c, r] of cornerVoid) {
    ground[r][c] = 23;
    collisions[r][c] = true;
  }

  // West crosswalk entrance bridge (cols 0..3, rows 10..12, cyberCrosswalk 25, walkable)
  fillRect(ground, 0, 10, 4, 3, 25);
  fillRect(collisions, 0, 10, 4, 3, false);

  // Central neon plaza, west boulevard, and north building avenues (25, walkable)
  fillRect(ground, 11, 9, 8, 5, 25);
  fillRect(ground, 4, 10, 7, 3, 25);
  fillRect(ground, 7, 7, 2, 4, 25);
  fillRect(ground, 21, 7, 2, 4, 25);

  // South maglev rail trench (cols 19..24, rows 14..17, cyberRail 26, blocked) + walkable 25 overpass bridge (cols 21..22, rows 14..17)
  fillRect(ground, 19, 14, 6, 4, 26);
  fillRect(collisions, 19, 14, 6, 4, true);
  fillRect(ground, 21, 14, 2, 4, 25);
  fillRect(collisions, 21, 14, 2, 4, false);

  // Buildings (5x4 each, solid except doorCol/doorRow)
  const buildings = [
    {
      id: 'cyberClub',
      name: 'Neon Synth Club',
      badge: 'NEON RUNNER',
      color: '#ec4899',
      arcadeId: 'cyberRunner',
      col: 5,
      row: 3,
      w: 5,
      h: 4,
      doorCol: 7,
      doorRow: 6,
      spawnCol: 7,
      spawnRow: 7.3,
      prompt: '[E] Enter Neon Synth Club (NEON CYBER RUNNER)'
    },
    {
      id: 'cyberCorp',
      pageId: 'cyber',
      name: 'Cyberpunk Hub',
      badge: 'NEON 2077',
      color: '#22d3ee',
      col: 19,
      row: 3,
      w: 5,
      h: 4,
      doorCol: 21,
      doorRow: 6,
      spawnCol: 21,
      spawnRow: 7.3,
      prompt: '[E] Enter Cyberpunk Hub (Neon Sector 2077)'
    }
  ];

  for (const b of buildings) {
    for (let r = b.row; r < b.row + b.h; r++) {
      for (let c = b.col; c < b.col + b.w; c++) {
        if (r === b.doorRow && c === b.doorCol) continue;
        collisions[r][c] = true;
      }
    }
  }

  // Central Holographic Spire landmark (2x2 solid)
  const landmarks = {
    cyberHolo: { col: 14, row: 10, w: 2, h: 2 }
  };
  fillRect(collisions, landmarks.cyberHolo.col, landmarks.cyberHolo.row, 2, 2, true);

  // Neon pylons ('u')
  const cyberPylons = [
    [4, 7], [4, 14], [11, 4], [18, 4], [25, 7],
    [25, 13], [5, 18], [12, 18], [17, 18], [25, 17]
  ];
  for (const [c, r] of cyberPylons) placeDecor(c, r, 'u', true);

  // Neon streetlamps ('n')
  const cyberLamps = [
    [11, 9], [18, 9], [11, 13], [18, 13],
    [5, 9], [5, 13], [20, 13], [23, 13]
  ];
  for (const [c, r] of cyberLamps) placeDecor(c, r, 'n', true);

  // Holographic neon billboards ('h')
  const cyberBillboards = [[11, 8], [18, 8], [6, 16]];
  for (const [c, r] of cyberBillboards) placeDecor(c, r, 'h', true);

  // Cyber ramen/soda vending machines ('z')
  placeDecor(13, 5, 'z', true);
  placeDecor(24, 10, 'z', true);

  // Neon UI Overclock Terminal ('p') & Synthwave DJ Deck ('d')
  placeDecor(10, 12, 'p', true);
  placeDecor(19, 12, 'd', true);

  // Interactive Signs ('S')
  const signs = [
    {
      col: 4,
      row: 9,
      speaker: 'NEON SECTOR 2077',
      lines: [
        'Welcome to Cyberpunk District (Neon Sector 2077) — rain-slicked asphalt, holographic spires, and maglev rails.',
        'Head north to Neon Synth Club or Cyberpunk Hub, or test your skills at the 3 neon kiosks!'
      ]
    },
    {
      col: 10,
      row: 7,
      speaker: 'NEON SYNTH CLUB',
      lines: [
        'Neon Synth Club — Step through the pulsing magenta doorway to jack into Neon Cyber Runner!',
        'Tune the UI Overclock Terminal or drop synthwave beats at the DJ Deck in the central plaza.'
      ]
    }
  ];
  for (const s of signs) placeDecor(s.col, s.row, 'S', true);

  // 3 Cyber Minigame Kiosks (solid collisions)
  const minigameSpots = [
    { id: 'netBreach', name: 'NETRUNNER BREACH', shortLabel: 'BREACH', zone: 'Cyberpunk District', spriteKey: 'kioskCyber', color: '#22d3ee', col: 15, row: 5 },
    { id: 'hoverDrift', name: 'HOVERCAR DRIFT', shortLabel: 'HOVERCAR', spriteKey: 'kioskCyber', color: '#f43f5e', col: 8, row: 15 },
    { id: 'droneZap', name: 'ROOFTOP DRONE ZAP', shortLabel: 'DRONE ZAP', spriteKey: 'kioskCyber', color: '#a855f7', col: 15, row: 16 }
  ];
  for (const spot of minigameSpots) {
    collisions[spot.row][spot.col] = true;
  }

  // 2 Cyberpunk NPCs (not in collisions)
  const npcs = [
    {
      id: 'vex',
      name: 'Vex',
      spriteKey: 'npcVex',
      tagColor: '#ec4899',
      col: 6,
      row: 11,
      dir: 'left',
      lines: [
        'Jacked into Neon Sector 2077, Gemini? Watch your step on the wet asphalt—the synth bass hits hard around here!',
        'Hit Neon Synth Club up north for Neon Cyber Runner, or grab a neon ramen from the vending machine before your next run.'
      ],
      weatherLines: {
        sunset: 'Chrome skyline reflections go straight gold-and-magenta at sunset—prime hour for rooftop sprints.',
        rain: 'Neon rain makes every puddle in the plaza glow twice as bright. Best weather in the Sector!',
        night: 'Midnight blackout? Never in 2077—the billboards and DJ deck keep the skyline burning till dawn.'
      }
    },
    {
      id: 'zero',
      name: 'Zero',
      spriteKey: 'npcZero',
      tagColor: '#22d3ee',
      col: 17,
      row: 13,
      dir: 'down',
      lines: [
        'Keep your signal low and your reflexes sharp. The maglev trench south runs straight through the district.',
        'Overclock the terminal west of the Holo Spire if you want the UI running in full cyber-neon, or challenge the Netrunner Breach kiosk north.'
      ],
      weatherLines: {
        sunset: 'Even through amber dusk smog, the encrypted data streams above the Holo Spire stay crystal clear.',
        rain: 'Acid drizzle scrambles casual scanners—perfect cover for a quiet netrunner stroll.',
        night: 'Deep night is when the city grid speaks clearest. Listen to the synthwave pulse along the rail.'
      }
    }
  ];

  const portals = [
    {
      col: 0,
      row: 10,
      w: 1,
      h: 3,
      targetScene: 'overworld',
      targetCol: 48.5,
      targetRow: 12.5,
      targetDir: 'left',
      label: 'Return to Forest Clearing'
    }
  ];

  return {
    id: 'cyber',
    cols: CYBER_COLS,
    rows: CYBER_ROWS,
    bgColor: '#090414',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings,
    portals,
    signs,
    npcs,
    landmarks,
    fishingSpots: [],
    minigameSpots,
    spawn: { col: 3.5, row: 11.0 },
    cyberTerminal: { col: 10, row: 12 },
    cyberDeck: { col: 19, row: 12 },
    cyberAtmosphere: true
  };
}

export function createHomeMap() {
  const ground = makeGrid(HOME_ROWS, HOME_COLS, 8);
  const decor = makeGrid(HOME_ROWS, HOME_COLS, null);
  const tallGrass = makeGrid(HOME_ROWS, HOME_COLS, false);
  const collisions = makeGrid(HOME_ROWS, HOME_COLS, false);

  // Perimeter cabin walls (rows 0, 1, 15 and cols 0, 19)
  for (let c = 0; c < HOME_COLS; c++) {
    ground[0][c] = 10;
    ground[1][c] = 10;
    ground[HOME_ROWS - 1][c] = 10;
    collisions[0][c] = true;
    collisions[1][c] = true;
    collisions[HOME_ROWS - 1][c] = true;
  }
  for (let r = 0; r < HOME_ROWS; r++) {
    ground[r][0] = 10;
    ground[r][HOME_COLS - 1] = 10;
    collisions[r][0] = true;
    collisions[r][HOME_COLS - 1] = true;
  }

  // Cozy center carpet (cols 4..15, rows 5..11)
  fillRect(ground, 4, 5, 12, 7, 9);

  // Walkable exit mat at cols 9..10, row 14
  ground[14][9] = 11;
  ground[14][10] = 11;
  collisions[14][9] = false;
  collisions[14][10] = false;

  const portals = [
    {
      col: 9,
      row: 14,
      w: 2,
      h: 1,
      targetScene: 'overworld',
      targetCol: 15.5,
      targetRow: 13.0,
      targetDir: 'down',
      label: 'Exit to Town Square'
    }
  ];

  return {
    id: 'home',
    cols: HOME_COLS,
    rows: HOME_ROWS,
    bgColor: '#0c0a18',
    ground,
    decor,
    tallGrass,
    collisions,
    buildings: [],
    portals,
    signs: [],
    npcs: [],
    landmarks: {},
    fishingSpots: [],
    minigameSpots: [],
    spawn: { col: 9.5, row: 12.5 },
    isHomeRoom: true
  };
}

export function getZoneName(sceneId, col, row) {
  if (sceneId === 'hut') return 'Forest Arcade Hut';
  if (sceneId === 'observatory') return 'Sky Observatory';
  if (sceneId === 'aero') return 'Frutiger Aero';
  if (sceneId === 'cyber') return 'Cyberpunk District';
  if (sceneId === 'home') return 'My Cabin';

  if (row >= 25) {
    if (col >= 14 && col <= 17 && row >= 30) return 'Fishing Pier';
    if (col <= 10 && row <= 31) return 'Starlight Lighthouse';
    return 'Starlight Harbor';
  }

  if (col >= 41) return 'Forest Clearing';
  if (col >= 29) {
    if (col >= 34 && col <= 37) return 'Forest Stream';
    return 'Whispering Wilderness';
  }

  if (col >= 4 && col <= 10 && row >= 3 && row <= 8) return 'About Cottage';
  if (col >= 20 && col <= 26 && row >= 3 && row <= 8) return 'Projects Lab';
  if (col >= 4 && col <= 10 && row >= 14 && row <= 19) return 'Skills Dojo';
  if (col >= 20 && col <= 26 && row >= 14 && row <= 19) return 'Contact Post';
  if (col >= 11 && col <= 20 && row >= 16 && row <= 21) return 'Bridge Pond';

  return 'Town Square';
}
