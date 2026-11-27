// Pixel-art NPC sprite generator for the 11 AI-chan characters from lmy414/ai-chan-sheets
// Base grid: 16x20 pixels (drawn at 48x60 with SCALE = 3), 4 directions x 2 idle frames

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

function drawPixelRows(ctx, rows, palette, offsetY = 0) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    const targetY = y + offsetY;
    if (targetY < 0 || targetY >= 20) continue;
    for (let x = 0; x < 16 && x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, targetY, 1, 1);
    }
  }
}

function mirrorRow(row) {
  return row.split('').reverse().join('');
}

function buildCharacterSheet(spec) {
  const { palette, down, up, left, right, tailSwap } = spec;
  const sheet = { down: [], up: [], left: [], right: [] };

  for (const dir of ['down', 'up', 'left', 'right']) {
    for (let frame = 0; frame < 2; frame++) {
      const { canvas, ctx } = createCanvas(16, 20);
      // Soft ground shadow
      px(ctx, 3, 17, 10, 3, 'rgba(0,0,0,0.28)');

      let baseRows;
      if (dir === 'down') baseRows = down(frame);
      else if (dir === 'up') baseRows = up(frame);
      else if (dir === 'left') baseRows = left(frame);
      else baseRows = right ? right(frame) : left(frame).map(mirrorRow);

      // Optional subtle 1px tail/wing/accessory animation via tailSwap or built-in frame arg
      const rows = tailSwap ? tailSwap(baseRows, dir, frame) : baseRows;
      drawPixelRows(ctx, rows, palette, 0);
      sheet[dir].push(canvas);
    }
  }
  return sheet;
}

const SKIN_DEFAULT = {
  s: '#ffe4d6', // fair skin
  b: '#fda4af', // blush
  W: '#ffffff', // pure white
  w: '#e2e8f0', // off-white / lace shadow
  K: '#0f172a'  // deep ink outline / dark pupil
};

// 1. GLM — Pointy connected fennec fox ears, soft crown sleep mask, sleek jet-black hair, fitted black vest + pleated white skirt, fluffy white-tipped fox tail
const GLM_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    h: '#18181b', // jet black hair, ears & tail base
    H: '#3f3f46', // smooth charcoal hair highlight
    p: '#fbcfe8', // soft fennec inner ear pink
    m: '#64748b', // sleep-mask closed-eye stitch
    e: '#dc2626', // bright ruby eye
    E: '#3b0a0a', // crisp dark lash
    v: '#27272a', // fitted charcoal vest & skirt trim
    z: '#cbd5e1'  // silver clasp & boot buckle
  },
  down: (f) => [
    'h..............h',
    'hph..hhhhhh..hph',
    'hpphhwwWWwwhhpph',
    '.hhhhwmwwmwhhhh.',
    '..hhHHHHHHHHhh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '..hhsssssssshh..',
    '...hhWvvvvWhh...',
    '..hWWvvzzvvWWh..',
    '..sWWvvvvvvWWs..',
    '...h.WWWWWW.h...',
    f === 0 ? '....WWwWWwWW.hW.' : '....WWwWWwWW..hW',
    f === 0 ? '...WWwWWWWwWWhWW' : '...WWwWWWWwWWhW.',
    f === 0 ? '...vvWWWWWWvvhhW' : '...vvWWWWWWvv.hW',
    f === 0 ? '.....ss..ss..hh.' : '.....ss..ss.hhW.',
    '.....WW..WW.....',
    '.....vz..zv.....',
    '.....KK..KK.....'
  ],
  up: (f) => [
    'h..............h',
    'hhh..hhhhhh..hhh',
    'hhhhHwwWWwwHhhhh',
    '.hhhhhhhhhhhhhh.',
    '..hhhhhhhhhhhh..',
    '..hhHHHHHHHHhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '...hhvvvvvvhh...',
    '..hWWvvvvvvWWh..',
    '..sWWvvvvvvWWs..',
    '...h.WWWWWW.h...',
    '....WWwWWwWW....',
    f === 0 ? '...WWwWWWhhhWW..' : '..WWWhhhWWwWW...',
    f === 0 ? '...vvWWWWhhhWW..' : '..WWWhhhWWWvv...',
    f === 0 ? '.....ss..shhW...' : '...Whhs..ss.....',
    '.....WW..WW.....',
    '.....vv..vv.....',
    '.....KK..KK.....'
  ],
  left: (f) => [
    '...h....h.......',
    '..hph..hph......',
    '..hpphwwWhh.....',
    '...hhwmwhhhhh...',
    '...hHHHHhhhh....',
    '...hsEWshhhhh...',
    '...hbesshhhhh...',
    '....hssshhhhh...',
    '....hWvvvhhhh...',
    '....WWvvzhhhh...',
    '....sWvvvvhhh...',
    '....hWWWWWhh....',
    '....WWwWWWh.hW..',
    f === 0 ? '...WWwWWWW.hhWW.' : '...WWwWWWW..hhWW',
    f === 0 ? '...vvWWWWv.hhWW.' : '...vvWWWWv..hhWW',
    f === 0 ? '.....ss.ss..hW..' : '.....ss.ss...hW.',
    '.....WW.WW......',
    '.....vz.vz......',
    '.....KK.KK......'
  ]
};

// 2. GPT — White-lilac dragon horns, flowing silver-white/pale-lavender hair, dragon wings, white/silver slit gown, dragon tail
const GPT_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    r: '#cbd5e1', // silver-white dragon horn
    R: '#c4b5fd', // lilac horn shade / wing inner
    h: '#f1f5f9', // pearlescent white hair
    H: '#ddd6fe', // pale lavender hair tint
    e: '#8b5cf6', // pale violet eye
    E: '#4c1d95', // dark lash
    g: '#e2e8f0', // silver gown
    d: '#a78bfa', // lilac-silver trim / tail ridge
    c: '#93c5fd'  // crystal pendant
  },
  down: (f) => [
    '..r..........r..',
    '..Rr..hhhh..rR..',
    '...RhHHHHHHhR...',
    '..hhhhhhhhhhhh..',
    '.RhhshhhhhhshhR.',
    f === 0 ? 'RWhhsEWssWEshhWR' : 'RWWhsEWssWEshWWR',
    'RWHhbessssebhHWR',
    '.WhhsssssssshhW.',
    '..hhWWgddgWWhh..',
    '.hhWWggccggWWhh.',
    '.hWWwWWggWWwWWh.',
    '.hWWhWWggWWhWWh.',
    '.hHH.WggggW.HHh.',
    '..H..WgssgW..H..',
    '.....WgssgW..dR.',
    '....WWg..gWWdR..',
    '....dd....dd....',
    '....WW....WW....',
    '................'
  ],
  up: (f) => [
    '..r..........r..',
    '..Rr..hhhh..rR..',
    '...RhHHHHHHhR...',
    '..hhhhhhhhhhhh..',
    '.RhhhhhhhhhhhhR.',
    f === 0 ? 'RWhhhhhhhhhhhhWR' : 'RWWhhhhhhhhhhWWR',
    'RWHhhhhhhhhhhHWR',
    '.WhhhhhhhhhhhhW.',
    '..hHHHHHHHHHHh..',
    '.hhHHHHHHHHHHhh.',
    '.hhHHHHHHHHHHhh.',
    '.hHHWWggggWWHHh.',
    '..H.WWggggWW.H..',
    '....WWddddWW....',
    f === 0 ? '....WgggggdR....' : '....dRggggWW....',
    f === 0 ? '.....WWggdR.....' : '....dRggWW......',
    '.....dd..dd.....',
    '.....WW..WW.....',
    '................'
  ],
  left: (f) => [
    '....r....r......',
    '....Rr..rR......',
    '....RhhhhhR.....',
    '...hhhhhhhh.....',
    '...hshhhhhhh....',
    f === 0 ? '...hsEWshhhWR...' : '...hsEWshhWWR...',
    '...hbesshhhHWR..',
    '....hssshhhWWR..',
    '....hWWghhhh....',
    '...hWWgchhhhh...',
    '...hWwgghhhhh...',
    '...hWWhggghhhh..',
    '....H.WgssgWH...',
    '......WgssgWdR..',
    '......WggWW.dR..',
    '.....WW.WW......',
    '.....dd.dd......',
    '.....WW.WW......',
    '................'
  ]
};

// 3. DeepSeek — White lace maid headdress, whale-fin ears, sapphire-to-cyan wavy hair, navy/white maid dress + apron, whale tail
const DEEPSEEK_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    h: '#1d4ed8', // deep sapphire hair
    H: '#38bdf8', // cyan hair highlight / tip
    f: '#1e3a8a', // whale-fin ear & tail
    e: '#0284c7', // ocean blue eye
    E: '#0f172a', // dark lash
    d: '#1e293b', // navy maid dress
    B: '#2563eb'  // royal blue skirt panel
  },
  down: (f) => [
    '....WWWWWWWW....',
    '...WhhhhhhhhW...',
    '..ffhhhhhhhhff..',
    '.fWWhhHHHHhhWWf.',
    '..hhshhhhhhshh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '...hsssssssshh..',
    '..hhWdWddWdWhh..',
    '.hhWddWWWWddWhh.',
    '.hhdWWWWWWWWdhh.',
    '.hHddWWWWWWddHh.',
    '.hHBdWWWWWWdBHh.',
    '..HBddddddddBH..',
    '..H.WWWWWWWW.ff.',
    '....ss....ssfW..',
    '....WW....WW....',
    '....dd....dd....',
    '................'
  ],
  up: (f) => [
    '....WWWWWWWW....',
    '...WhhhhhhhhW...',
    '..ffhhhhhhhhff..',
    '.fWWhhhhhhhhWWf.',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..hhHHHHHHHHhh..',
    '...hhhhhhhhhh...',
    '..hhdWWWWWWdhh..',
    '.hhddWWWWWWddhh.',
    '.hhddddddddddhh.',
    '.hHBddddddddBHh.',
    '.hHBBWWWWWWBBHh.',
    '..HBBBBBBBBBBH..',
    f === 0 ? '..H.WWWWWWWWff..' : '..ffWWWWWWWW.H..',
    f === 0 ? '....ss....ssfW..' : '..Wfss....ss....',
    '....dd....dd....',
    '....dd....dd....',
    '................'
  ],
  left: (f) => [
    '.....WWWWWW.....',
    '....WhhhhhhW....',
    '...ffhhhhhhhh...',
    '..fWWhhHHHHhh...',
    '...hshhhhhhhh...',
    '...hsEWshhhhh...',
    '...hbesshhhhh...',
    '....hssshhhhh...',
    '...hhWdWdhhhh...',
    '...hWddWWWhhh...',
    '...hdWWWWdhhh...',
    '...hBWWWWdHhh...',
    '...hBBWWWdHhh...',
    '....BddddBH.ff..',
    '....WWWWWW.ffW..',
    '.....ss..ss.....',
    '.....WW..WW.....',
    '.....dd..dd.....',
    '................'
  ]
};

// 4. Qwen — Tilted indigo & white fur beret with tassel, periwinkle long hair + side braid, white-and-indigo neo-Chinese dress + cloak
const QWEN_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    c: '#1e1b4b', // deep indigo beret & cloak
    C: '#4338ca', // bright indigo accent
    h: '#6366f1', // periwinkle-blue hair
    H: '#a5b4fc', // light periwinkle shine
    e: '#4f46e5', // violet-blue eye
    E: '#1e1b4b', // dark lash
    g: '#facc15'  // gold Chinese trim & tassel
  },
  down: (f) => [
    '....ccccWW......',
    '...ccccccWW.....',
    '..cCccccgWhh....',
    '..hhHHHHhhghh...',
    '..hhshhhhhhshh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '..Hhsssssssshh..',
    '..HhcWWggWWchh..',
    '.cChhWWCCWWchCc.',
    '.ccHhWCCCCWchcc.',
    '.cchhWCCCCWchcc.',
    '.ccHhWWCCWWchcc.',
    '..c..WWggWW..c..',
    '.....WWWWWW.....',
    '.....wWWWWw.....',
    '.....cc..cc.....',
    '.....cc..cc.....',
    '................'
  ],
  up: (f) => [
    '......WWcccc....',
    '.....WWcccccc...',
    '....hhWgcccCc...',
    '...hhghhHHHHhh..',
    '...hhhhhhhhhhh..',
    '..hhHHHHHHHHhhh.',
    '..hhhhhhhhhhhhh.',
    '..hhhhhhhhhhhhh.',
    '..ccccWWWWcccc..',
    '.cCccccCCccccCc.',
    '.ccccccCCcccccc.',
    '.cccccccccccccc.',
    '.cc..cccccc..cc.',
    '.....ccggcc.....',
    '.....WWWWWW.....',
    '.....wWWWWw.....',
    '.....cc..cc.....',
    '.....cc..cc.....',
    '................'
  ],
  left: (f) => [
    '.....ccccWW.....',
    '....ccccccWW....',
    '...cCccccgWhh...',
    '...hhHHHHhhhh...',
    '...hshhhhhhhh...',
    '...hsEWshhhhh...',
    '...hbesshhhhh...',
    '....hssshhhhh...',
    '...hhcWWchhhh...',
    '...cChWCCchhh...',
    '...ccHWCCchhh...',
    '...cchWCCchhh...',
    '...cc.Wggcchc...',
    '......WWWWcc....',
    '......wWWWw.....',
    '......cc.cc.....',
    '......cc.cc.....',
    '................',
    '................'
  ]
};

// 5. Kimi — Crisp white lace headband with navy ribbon trim, gold crescent & cyan prism clip, icy-silver hair with slate shading, starry midnight-navy cape & dress
const KIMI_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    o: '#64748b', // crisp silver-slate hair outline/depth
    h: '#cbd5e1', // moonlight silver hair
    H: '#e0f2fe', // cool icy-blue hair highlight
    e: '#7c3aed', // vivid violet eye
    E: '#1e1b4b', // deep indigo lash
    n: '#1e1b4b', // midnight-navy ribbon, starry cape & boots
    N: '#3730a3', // royal indigo cape highlight
    g: '#fde047', // gold crescent moon / twinkling star
    c: '#38bdf8'  // cyan prism sparkle
  },
  down: (f) => [
    '....WWWWWWWW....',
    '...WnnnnnnnnW...',
    '..ohHHHHHHhgc...',
    '..ohhhhhhhhhho..',
    '..ohshhhhhhsho..',
    '..ohsEWssWEsho..',
    '..ohbessssebho..',
    '..ohssssssssho..',
    '...onWnnnnWno...',
    '..nNNnWggWnNNn..',
    f === 0 ? '..nNgnWnnWngNn..' : '..nNcnWnnWncNn..',
    '..nnNWwwwwWNnn..',
    '..nNgWWwwWWgNn..',
    '...nnWWWWWWnn...',
    '....nNggggNn....',
    '.....ss..ss.....',
    '.....WW..WW.....',
    '.....ng..gn.....',
    '.....nn..nn.....'
  ],
  up: (f) => [
    '....WWWWWWWW....',
    '...WnnnnnnnnW...',
    '..ocghHHHHHHho..',
    '..ohhhhhhhhhho..',
    '..ohhhhhhhhhho..',
    '..ohHHHHHHHHho..',
    '..ohhhhhhhhhho..',
    '..oohhhhhhhhoo..',
    '...nnnnnnnnnn...',
    '..nNNnnnnnnNNn..',
    f === 0 ? '..nNgnnNNnngNn..' : '..nNcnnNNnncNn..',
    '..nnnnNggNnnnn..',
    f === 0 ? '..nNnnnnnnnnNn..' : '..nNnnncgnnnNn..',
    '...nnNNWWNNnn...',
    '....nNggggNn....',
    '.....ss..ss.....',
    '.....WW..WW.....',
    '.....nn..nn.....',
    '.....nn..nn.....'
  ],
  left: (f) => [
    '.....WWWWWW.....',
    '....WnnnnnnW....',
    '...ocghHHHHho...',
    '...ohhhhhhhhho..',
    '...ohshhhhhhho..',
    '...ohsEWshhhho..',
    '...ohbesshhhho..',
    '....ohssshhhho..',
    '....onWnnnhhho..',
    '....nNWngnhhno..',
    f === 0 ? '...nNNWnnngnNn..' : '...nNNWnnncnNn..',
    '....nnWWwwnnNn..',
    '....nWWwwWWnnn..',
    '.....nWWWWnnn...',
    '.....nNggNnn....',
    '......ss.ss.....',
    '......WW.WW.....',
    '......ng.ng.....',
    '......nn.nn.....'
  ]
};

// 6. Doubao — Lavender-to-cyan gradient side ponytail + cyan ring scrunchie, white crop top with blue ring, mismatched socks (purple left, white right)
const DOUBAO_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    h: '#8b5cf6', // lavender-purple hair
    H: '#c4b5fd', // hair highlight
    c: '#22d3ee', // sky-cyan hair tips & ring
    C: '#0284c7', // deep cyan-blue logo
    e: '#7c3aed', // violet eye
    E: '#312e81', // dark lash
    p: '#6d28d9'  // purple sock / skirt accent
  },
  down: (f) => [
    '.....hhhhhh.....',
    '....hhHHHHhcC...',
    '...hhhhhhhhcCh..',
    '...hhhhhhhhhhc..',
    '...hshhhhhhshc..',
    '...hsEWssWEshc..',
    '...hbessssebhc..',
    '....hssssssshc..',
    '...hhWCCWWCCW...',
    '..WWhWWCWWCWWW..',
    '..WchWWsWWsWWc..',
    '..c..WWppppWW...',
    '.....pccccccp...',
    '.....ss....ss...',
    '.....pp....WW...',
    '.....pp....WW...',
    '....CWW....CWW..',
    '....CCC....CCC..',
    '................'
  ],
  up: (f) => [
    '.....hhhhhh.....',
    '...CchHHHHhh....',
    '..hCchhhhhhhh...',
    '..chhhhhhhhhh...',
    '..chhhhhhhhhh...',
    '..chhhhhhhhhh...',
    '..chhHHHHHHhh...',
    '..chhhhhhhhh....',
    '....WWWWWWWW....',
    '..WWWWWssWWWWW..',
    '..cWWppppppWWc..',
    '..c..pppppp.....',
    '.....cccccc.....',
    '.....ss..ss.....',
    '.....WW..pp.....',
    '.....WW..pp.....',
    '....WWC..WWC....',
    '....CCC..CCC....',
    '................'
  ],
  left: (f) => [
    '....hhhhhh......',
    '...hhHHHHhcC....',
    '...hhhhhhhhcC...',
    '...hhhhhhhhhc...',
    '...hshhhhhhhc...',
    '...hsEWshhhhc...',
    '...hbesshhhhc...',
    '....hssshhhhc...',
    '....hWCCWWh.....',
    '...WWhWCWWhW....',
    '...WchWsWWhc....',
    '.....WppccW.....',
    '.....pccccp.....',
    '.....ss..ss.....',
    '.....pp..WW.....',
    '.....pp..WW.....',
    '....CWW..CWW....',
    '....CCC..CCC....',
    '................'
  ],
  right: (f) => [
    '......hhhhhh....',
    '....CchHHHHhh...',
    '...Cchhhhhhhh...',
    '...chhhhhhhhh...',
    '...chhhhhhhsh...',
    '...chhhhhsEWsh..',
    '...chhhhhbessh..',
    '...chhhhsssh....',
    '.....hWCCWh.....',
    '....WhWWCWWhW...',
    '....chWWsWhcW...',
    '.....WccppW.....',
    '.....pccccp.....',
    '.....ss..ss.....',
    '.....WW..pp.....',
    '.....WW..pp.....',
    '....WWC..WWC....',
    '....CCC..CCC....',
    '................'
  ]
};

// 7. MiniMax — White newsboy cap with pink bow & waveform pin, peach-apricot to coral-pink hair, white coat with pink lining, beige plaid skirt
const MINIMAX_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    k: '#fb7185', // coral-pink ribbon/lining
    K: '#f43f5e', // deep coral-red
    h: '#fdba74', // peach-apricot hair
    H: '#fed7aa', // hair highlight
    e: '#e11d48', // coral eye
    E: '#4c0519', // dark lash
    m: '#d6b48c', // beige plaid skirt
    M: '#a17c58'  // skirt plaid stripe
  },
  down: (f) => [
    '....WWWWWWWW....',
    '...WWkWWWWWWW...',
    '..WWkkWWWWkWWW..',
    '..hhHHHHHHHHhh..',
    '..hhshhhhhhshh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '..khsssssssskh..',
    '..khWkWWWWkWkh..',
    '.WWkWkWWWWkWkWW.',
    '.WWhkWWkkWWkhWW.',
    '.WW.kmmMMmmk.WW.',
    '.W..mMmmMmmM..W.',
    '....mMmMmMmM....',
    '....kmmMMmmk....',
    '....ss....ss....',
    '....WW....WW....',
    '...Wkk....kkW...',
    '................'
  ],
  up: (f) => [
    '....WWWWWWWW....',
    '...WWWWWWWkWW...',
    '..WWWkWWWWkkWW..',
    '..hhHHHHHHHHhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..kkhhhhhhhhkk..',
    '..kkhhhhhhhhkk..',
    '..WWWWWWWWWWWW..',
    '.WWWWWWWWWWWWWW.',
    '.WWkkWWWWWWkkWW.',
    '.WW..mMmmMm..WW.',
    '.W...MmMmMm...W.',
    '.....mMmmMm.....',
    '.....kkMMkk.....',
    '....ss....ss....',
    '....WW....WW....',
    '...kkW....Wkk...',
    '................'
  ],
  left: (f) => [
    '....WWWWWWWW....',
    '...WWkWWWWWWW...',
    '..WWkkWWWWWWW...',
    '..hhHHHHHHhhh...',
    '..hshhhhhhhhh...',
    '..hsEWshhhhhh...',
    '..hbesshhhhhh...',
    '...hssshhhhkh...',
    '...hWkWWWhhkh...',
    '..WWkWkWWhhWW...',
    '..WWhkWWkhhWW...',
    '....kmmMMk.WW...',
    '....mMmmMm..W...',
    '....mMmMmM......',
    '.....ss..ss.....',
    '.....WW..WW.....',
    '....Wkk..Wkk....',
    '................',
    '................'
  ]
};

// 8. Grok — Golden-blonde curly twin-tails, black-and-gold crescent crown, black bat-wing bows, icy blue eyes, black gothic dress + crimson inner skirt
const GROK_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    g: '#facc15', // gold crown / X-emblem
    G: '#ca8a04', // dark gold
    h: '#fde047', // golden blonde hair
    H: '#fef9c3', // bright blonde highlight
    e: '#38bdf8', // icy blue eye
    E: '#0f172a', // dark lash
    d: '#18181b', // black gothic dress & bat bows
    r: '#9f1239', // crimson inner skirt
    R: '#e11d48'  // bright crimson accent
  },
  down: (f) => [
    '.....ddggdd.....',
    '....dgdggdgd....',
    '.dd..hhhhhh..dd.',
    '.dWhHHHHHHHHhWd.',
    '.hh.shhhhhhs.hh.',
    '.hhhsEWssWEshhh.',
    '.hhhbessssebhhh.',
    '.hh.ssssssss.hh.',
    '.hH.ddgddgdd.Hh.',
    '.hhdWWddddWWdhh.',
    '.hh.dddddddd.hh.',
    '.hH.ddgddgdd.Hh.',
    '.h..dRrddrRd..h.',
    '...ddRrrrrRdd...',
    '...d.RrrrrR.d...',
    '.....ss..ss.....',
    '.....dd..dd.....',
    '....ddd..ddd....',
    '................'
  ],
  up: (f) => [
    '.....ddggdd.....',
    '....dgdggdgd....',
    '.dd..hhhhhh..dd.',
    '.dWhHHHHHHHHhWd.',
    '.hhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhHhhhhhhhhHhh.',
    '.hh.hhhhhhhh.hh.',
    '.hh.dddddddd.hh.',
    '.hhdWWddddWWdhh.',
    '.hH.dddddddd.Hh.',
    '.h..dddddddd..h.',
    '....ddrrrrdd....',
    '...ddrrrrrrdd...',
    '...d.RrrrrR.d...',
    '.....ss..ss.....',
    '.....dd..dd.....',
    '....ddd..ddd....',
    '................'
  ],
  left: (f) => [
    '.....ddggdd.....',
    '....dgdggdgd....',
    '....dWhhhhhdd...',
    '...hhHHHHHHdWd..',
    '...hshhhhhhh.hh.',
    '...hsEWshhhh.hh.',
    '...hbesshhhh.hH.',
    '....hssshhhh.hh.',
    '....ddgddhhh.hh.',
    '...dWWdddhdd.hH.',
    '....ddddddd..h..',
    '....ddgdddd.....',
    '....dRrrddd.....',
    '...ddRrrrdd.....',
    '....d.Rrr.d.....',
    '.....ss..ss.....',
    '.....dd..dd.....',
    '....ddd..ddd....',
    '................'
  ]
};

// 9. Claude — Long copper-orange hair, chrysanthemum & black bow clip, cream capelet, black corset with gold chain, cream/black/orange skirt
const CLAUDE_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    h: '#ea580c', // warm copper-orange hair
    H: '#fb923c', // bright orange hair highlight
    f: '#f97316', // chrysanthemum flower
    e: '#d97706', // amber-orange eye
    E: '#431407', // dark lash
    c: '#fef3c7', // cream capelet / skirt / boots
    d: '#1c1917', // black corset / ribbon
    g: '#facc15'  // gold chain
  },
  down: (f) => [
    '.....hhhhhh.....',
    '....hhHHHHfhd...',
    '...hhhhhhhffd...',
    '...hhhhhhhhdd...',
    '..hhshhhhhhshh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '..hhsssssssshh..',
    '..hhcccdWdcchh..',
    '.hhccccdgdcccch.',
    '.hhccdddddddchh.',
    '.hH.ddgdddgddHh.',
    '.hh.dcchhhccdhh.',
    '.h..dcchhhccd.h.',
    '....dccccwccd...',
    '....ss....ss....',
    '....cc....cc....',
    '....cc....cc....',
    '................'
  ],
  up: (f) => [
    '.....hhhhhh.....',
    '...dhfHHHHhh....',
    '...dffhhhhhhh...',
    '...ddhhhhhhhh...',
    '..hhhhhhhhhhhh..',
    '..hhHHHHHHHHhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..hhccccccccch..',
    '.hhccccccccchhh.',
    '.hHchhhhhhhhchh.',
    '.hhdhhhhhhhhdhh.',
    '.h.dchhhhhhcd.h.',
    '...dchhhhhhcd...',
    '....dccccccd....',
    '....ss....ss....',
    '....cc....cc....',
    '....cc....cc....',
    '................'
  ],
  left: (f) => [
    '.....hhhhhh.....',
    '....hhHHHHfhd...',
    '...hhhhhhhhffd..',
    '...hhhhhhhhhd...',
    '...hshhhhhhhh...',
    '...hsEWshhhhh...',
    '...hbesshhhhh...',
    '....hssshhhhh...',
    '...hhcccdhhhh...',
    '...hccccgdhhh...',
    '...hccdddhhhh...',
    '...h.ddgdchhh...',
    '....dcchhcchh...',
    '....dcchhccd....',
    '....dccccwcd....',
    '.....ss..ss.....',
    '.....cc..cc.....',
    '.....cc..cc.....',
    '................'
  ]
};

// 10. Mistral — Crimson wide-brimmed feathered hat, golden cat ears, golden-to-red hair, cream/crimson/gold dress, golden-red cat tail
const MISTRAL_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    r: '#b91c1c', // crimson hat & corset
    R: '#ef4444', // fiery red hair tips & tail
    h: '#fbbf24', // golden-blonde hair & ears
    H: '#fef08a', // bright gold highlight
    e: '#d97706', // golden eye
    E: '#451a03', // dark lash
    g: '#facc15', // gold trim / buckle
    c: '#fffbeb'  // cream blouse / skirt
  },
  down: (f) => [
    '....WWWWrrrr....',
    '..WWrrrrggrrrr..',
    '.rrrrrrrrrrrrrr.',
    '..hh.hhhhhh.hh..',
    '..hhshHHHHhshh..',
    '..hhsEWssWEshh..',
    '..hhbessssebhh..',
    '..hhsssssssshh..',
    '..hhccrRRrccch..',
    '.hhccrrrrrrccch.',
    '.hHccrrggrrccHh.',
    '.hhcgrrrrrrgchh.',
    '.RR.cRccccRc.RR.',
    '..R.cRccccRc.Rh.',
    '....rRRRRRRr.h..',
    '....ss....ss....',
    '....rr....rr....',
    '....gg....gg....',
    '................'
  ],
  up: (f) => [
    '....rrrrWWWW....',
    '..rrrrggrrrrWW..',
    '.rrrrrrrrrrrrrr.',
    '..hh.hhhhhh.hh..',
    '..hhhhhhhhhhhh..',
    '..hhHHHHHHHHhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..hhccccccccch..',
    '.hhccrrrrrrccch.',
    '.hHccrrrrrrccHh.',
    '.hh.cccccccc.hh.',
    '.RR.ccRRRRcc.RR.',
    f === 0 ? '..R.ccRRRRhhR...' : '....RhhRRRcc.R..',
    f === 0 ? '....rRRRRRhR....' : '...RhRRRRRRr....',
    '....ss....ss....',
    '....rr....rr....',
    '....gg....gg....',
    '................'
  ],
  left: (f) => [
    '....WWWWrrrr....',
    '..WWrrrrggrrr...',
    '.rrrrrrrrrrrrr..',
    '...hh.hhhhhhh...',
    '...hshHHHHhhh...',
    '...hsEWshhhhh...',
    '...hbesshhhhh...',
    '....hssshhhhh...',
    '...hhccrhhhhh...',
    '...hccrrhhhhh...',
    '...hccrrgchhh...',
    '...hcgrrrchRh...',
    '...RcRccRcRhR...',
    '....cRccRchR....',
    '....rRRRRRr.....',
    '.....ss..ss.....',
    '.....rr..rr.....',
    '.....gg..gg.....',
    '................'
  ]
};

// 11. Muse — Fluffy white-pink alpaca ears, creamy-white to cobalt-blue dip-dyed wavy bob, round glasses, blue infinity hairpin, white-blue jacket, sky-blue turtleneck, white shorts & blue Crocs
const MUSE_SPEC = {
  palette: {
    ...SKIN_DEFAULT,
    P: '#fbcfe8', // pink inner alpaca ear
    h: '#fff7ed', // creamy-white hair top
    H: '#ffffff', // pure white highlight / jacket / shorts
    B: '#2563eb', // electric cobalt-blue hair tips / Crocs / jacket trim
    b2: '#38bdf8', // sky-blue knit turtleneck
    e: '#1d4ed8', // vivid blue eye
    E: '#1e293b', // glasses frame & dark lash
    k: '#38bdf8'  // sky-blue turtleneck
  },
  down: (f) => [
    '..h..........h..',
    '.hPh.hhhhhh.hPh.',
    '.hPhhhhhhhhhBPh.',
    '..hhhhhhhhhBBh..',
    '..hhshhhhhhshh..',
    '..hhEWEssEWEhh..',
    '..hhEessseEbhh..',
    '..BBssssssssBB..',
    '..BBHHkkkkHHBB..',
    '.HHBHHkkkkHHBHH.',
    '.HBHHHkkkkHHHBH.',
    '.H..HHBBBBHH..H.',
    '....HHHHHHHH....',
    '....HHBHHBHH....',
    '....ss....ss....',
    '....WW....WW....',
    '....BB....BB....',
    '...BBB....BBB...',
    '................'
  ],
  up: (f) => [
    '..h..........h..',
    '.hPh.hhhhhh.hPh.',
    '.hPBhhhhhhhhhPh.',
    '..hBBhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..hhhhhhhhhhhh..',
    '..BBBBBBBBBBBB..',
    '..HHBBBBBBBBHH..',
    '.HHBHHHHHHHHBHH.',
    '.HBHHHHHHHHHHBH.',
    '.H..HHBBBBHH..H.',
    '....HHHHHHHH....',
    '....HHBHHBHH....',
    '....ss....ss....',
    '....WW....WW....',
    '....BB....BB....',
    '...BBB....BBB...',
    '................'
  ],
  left: (f) => [
    '....h.....h.....',
    '...hPhhhhhPh....',
    '...hPhhhhhhBB...',
    '...hhhhhhhhBB...',
    '...hshhhhhhhh...',
    '...hEWEshhhhh...',
    '...hEesshhhhh...',
    '...BBssshhhhB...',
    '...BBHkkhhhhB...',
    '..HHBHkkhhhh....',
    '..HBHHkkkkHH....',
    '..H..HBBBBHH....',
    '.....HHHHHHH....',
    '.....HHBHHBH....',
    '.....ss..ss.....',
    '.....WW..WW.....',
    '.....BB..BB.....',
    '....BBB..BBB....',
    '................'
  ]
};

export function buildAiChanSprites() {
  return {
    npcGlm: buildCharacterSheet(GLM_SPEC),
    npcGpt: buildCharacterSheet(GPT_SPEC),
    npcDeepseek: buildCharacterSheet(DEEPSEEK_SPEC),
    npcQwen: buildCharacterSheet(QWEN_SPEC),
    npcKimi: buildCharacterSheet(KIMI_SPEC),
    npcDoubao: buildCharacterSheet(DOUBAO_SPEC),
    npcMinimax: buildCharacterSheet(MINIMAX_SPEC),
    npcGrok: buildCharacterSheet(GROK_SPEC),
    npcClaude: buildCharacterSheet(CLAUDE_SPEC),
    npcMistral: buildCharacterSheet(MISTRAL_SPEC),
    npcMuse: buildCharacterSheet(MUSE_SPEC)
  };
}
