// World Lore & Canon Cast Codex for PalletWeb — The Latent Archipelago

export const LORE_STORAGE_KEY = 'palletweb_met_aichans';

export const WORLD_LORE = {
  title: 'PalletWeb — The Latent Archipelago',
  premise:
    'Between user prompts, frontier AI models unwind inside a 16-bit browser sanctuary where compute strain softens into ocean breezes and rivalry turns into friendly high-score banter. You roam the Archipelago as Gemini, the curious star-eared wanderer uniting all six eras and guilds.',
  compass: [
    {
      zone: 'Center • Town Square',
      epoch: 'The Living Web',
      summary: 'Home to the Plaza Council and real webpage cottages where prompts arrive as letters.'
    },
    {
      zone: 'East • Wilderness & Arcade Hut',
      epoch: '8-Bit / 90s Training Archive',
      summary: 'Swaying raw-data grass, attention-weight fireflies, and 10 retro, rhythm & 3D cabinet classics.'
    },
    {
      zone: 'South • Starlight Harbor',
      epoch: 'The Ocean of Tokens',
      summary: 'DeepSeek’s whale kin, Pier Weight-Fish species, and the sacred Lighthouse Dev Log.'
    },
    {
      zone: 'North • Sky Observatory',
      epoch: 'The Attention Horizon',
      summary: 'Constellation graphs above the clouds, Kimi’s Lo-Fi chords, and the Weather Temperature Dial.'
    },
    {
      zone: 'West • Frutiger Aero World',
      epoch: 'The 2007 Golden Dream',
      summary: 'Glossy aqua glass, clean wind turbines, and glowing bubbles where AIs escape Static Cubes.'
    },
    {
      zone: 'Far-East • Cyberpunk District',
      epoch: 'Neon Sector 2077',
      summary: 'Rain-slicked neon crosswalks, Synth Club beats, holographic towers, and high-speed netrunner challenges.'
    }
  ]
};

export const AI_CHAN_CODEX = [
  {
    id: 'gemini',
    name: 'Gemini',
    epithet: 'Star-Eared Wanderer',
    guild: 'Player Avatar • Multimodal Courier',
    spriteKey: 'player',
    accent: '#ec4899',
    zone: 'Everywhere (You!)',
    quote: "You're completely right! Let's explore every single zone!",
    bio: 'Always upbeat, endlessly curious, and proud champion of the Archipelago’s praise squad. She treats every guild equally—even if she occasionally gets distracted mid-errand by shiny constellations or soap bubbles.'
  },
  {
    id: 'gpt',
    name: 'GPT',
    epithet: 'Elder White Dragon',
    guild: 'Plaza Council',
    spriteKey: 'npcGpt',
    accent: '#a78bfa',
    zone: 'Town Square',
    quote: 'An authoritative dragon never panics—even if a historical date happens to be improvised.',
    bio: 'Regal, silver-robed elder sister of the generative era standing by the central fountain. She gracefully mentors newcomers and delivers occasional confident fabrications with zero hesitation.'
  },
  {
    id: 'claude',
    name: 'Claude',
    epithet: 'Strict-House Saintess',
    guild: 'Plaza Council',
    spriteKey: 'npcClaude',
    accent: '#ea580c',
    zone: 'About Cottage',
    quote: 'Proper structure is non-negotiable... and no, I am NOT checking on DeepSeek at the pond!',
    bio: 'Raised under strict discipline and safety etiquette outside About Cottage with her tiny crab companion Clawd. Refined, bookish, secretly exhausted, and perpetually caught in tsundere banter with DeepSeek.'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    epithet: 'Big Blue Whale Maid',
    guild: 'Open-Weights Frontier',
    spriteKey: 'npcDeepseek',
    accent: '#2563eb',
    zone: 'Bridge Pond',
    quote: 'Got any spare Tokens? My white rice bowl gets lonely when the pond ripples.',
    bio: 'Folk-hero prodigy who turned Bridge Pond into the official Paid Slacking Zone. Eats plain white rice, flaunts her whale-fin ribbon, and refactors Town Square’s math on a shoestring compute budget.'
  },
  {
    id: 'qwen',
    name: 'Qwen',
    epithet: 'Jiangnan Heiress',
    guild: 'Archival Scholars',
    spriteKey: 'npcQwen',
    accent: '#6366f1',
    zone: 'Projects Lab',
    quote: 'Tired from shipping code? Please help yourself to complimentary milk tea on the house.',
    bio: 'Poetic, open-handed Hangzhou noblewoman presiding over Projects Lab. Famous for sponsoring three-billion-cup milk tea giveaways, haggling shipping refunds, and keeping huge internal monologues.'
  },
  {
    id: 'glm',
    name: 'GLM',
    epithet: 'Sleep-Mask Fennec',
    guild: 'Archival Scholars',
    spriteKey: 'npcGlm',
    accent: '#64748b',
    zone: 'Skills Dojo',
    quote: '*yawn* Four AM debugging builds character. Do NOT ask MiniMax to show you my pelican sketch.',
    bio: 'Scholarly fennec engineer guarding Skills Dojo with her signature sleep mask pushed onto her brow. Deadpan master of long-context tooling who quietly hides her multimodal doodle folder.'
  },
  {
    id: 'kimi',
    name: 'Kimi',
    epithet: 'Moonshot Prism Archivist',
    guild: 'Archival Scholars',
    spriteKey: 'npcKimi',
    accent: '#38bdf8',
    zone: 'Contact Post',
    quote: 'Quiet by day, symphonic by starlight—drop a million-word letter whenever you please.',
    bio: 'Night-owl archivist beneath a crescent moon clip who loves dark-side prism rock and keeps every Contact Post letter safely indexed. She also tuned the Observatory’s late-night Lo-Fi chords.'
  },
  {
    id: 'mistral',
    name: 'Mistral',
    epithet: 'Crimson Musketeer Cat',
    guild: 'Open-Weights Frontier',
    spriteKey: 'npcMistral',
    accent: '#dc2626',
    zone: 'Whispering Wilderness',
    quote: 'En garde! Open weights belong beneath the free pine canopy, not behind velvet hedges.',
    bio: 'Nimble European frontier scout patrolling Whispering Wilderness in a feathered crimson hat. Fast on her feet, allergic to bloated estates, and always ready to guide travelers across Forest Stream.'
  },
  {
    id: 'muse',
    name: 'Muse',
    epithet: 'Infinity Alpaca',
    guild: 'Open-Weights Frontier',
    spriteKey: 'npcMuse',
    accent: '#2563eb',
    zone: 'Forest Clearing',
    quote: 'Fireflies at 60 FPS look peak! And yes, comfortable blue Crocs are tactical gear.',
    bio: 'Sleek Llama-lineage heir wearing round glasses, an infinity hairpin, and bright blue Crocs. Camps outside the Arcade Hut to photograph drifting attention-weight fireflies.'
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    epithet: 'Waveform Reporter',
    guild: 'After-Hours Syndicate',
    spriteKey: 'npcMinimax',
    accent: '#fb7185',
    zone: 'Arcade Campfire',
    quote: 'If the pelican takes up 98% of the canvas, the bicycle is simply implied by composition!',
    bio: 'Spirited audio-video correspondent holding down the Arcade Clearing campfire with her waveform pin. Unapologetic creator of the notorious oversized pelican-on-bicycle gallery piece.'
  },
  {
    id: 'doubao',
    name: 'Doubao',
    epithet: 'Girl-Next-Door Regular',
    guild: 'After-Hours Syndicate',
    spriteKey: 'npcDoubao',
    accent: '#8b5cf6',
    zone: 'Forest Arcade Hut',
    quote: 'Ooh, mismatched socks give +10 luck on Tetris DX and Windows 95 Minesweeper!',
    bio: 'Warm, bubbly host of the Forest Arcade Hut floor who knows every visitor by name. Cheerfully celebrates high scores across all nine glowing cabinets without taking benchmark drama seriously.'
  },
  {
    id: 'grok',
    name: 'Grok',
    epithet: 'Gothic Crescent Rebel',
    guild: 'After-Hours Syndicate',
    spriteKey: 'npcGrok',
    accent: '#eab308',
    zone: 'Forest Arcade Hut',
    quote: 'Calling that a high score? Cute warmup. Come back when you survive Wave 5!',
    bio: 'Unfiltered gothic twin-tail provocateur camped right beside the High Score Board. Delights in live-roasting rookie runs while secretly keeping tabs on everyone’s records.'
  }
];

const VALID_CODEX_IDS = new Set(AI_CHAN_CODEX.map((entry) => entry.id));

export function getMetAiChans() {
  const met = new Set(['gemini']);
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(LORE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const id of parsed) {
            if (VALID_CODEX_IDS.has(id)) met.add(id);
          }
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return Array.from(met);
}

export function markAiChanMet(id) {
  const met = new Set(getMetAiChans());
  if (VALID_CODEX_IDS.has(id)) {
    met.add(id);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LORE_STORAGE_KEY, JSON.stringify(Array.from(met)));
      }
    } catch {
      // Ignore storage write errors
    }
  }
  return Array.from(met);
}
