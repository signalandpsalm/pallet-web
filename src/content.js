// Normal website page contents rendered inside the modal when entering buildings or clicking the navbar

export const PAGES = {
  about: {
    kicker: 'ABOUT COTTAGE • NORTH-WEST',
    title: 'About This Site',
    html: `
      <p class="lead">
        Hi! Welcome to <strong>PalletWeb</strong> — a normal, readable website disguised as a playable 2D Pokémon-style world.
        Explore Town Square, trek through <strong>Whispering Wilderness</strong> into the <strong>Forest Arcade Hut</strong>, cast a line at <strong>Starlight Harbor</strong>, ascend the North Mountain Gate to the <strong>Sky Observatory</strong>, step west into <strong>Frutiger Aero World</strong>, or jack into the far-east <strong>Cyberpunk District</strong>.
      </p>
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value">60 FPS</div>
          <div class="stat-label">Multi-Scene 2D Canvas</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">7 Pages</div>
          <div class="stat-label">Normal Website Sections</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">32 Games</div>
          <div class="stat-label">Hut, Harbor, Sky, Aero, Cyber &amp; Kiosks</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">6 World Zones</div>
          <div class="stat-label">Town, Woods, Harbor, Sky, Aero, Cyber</div>
        </div>
      </div>
      <p>
        Built with pure HTML5 Canvas, WebGL, ES Modules, and procedural 16×16 pixel art, this project combines classic RPG
        tilemaps (ground, collisions, foreground canopies, portals, dynamic weather, NPC 好感度 bonds, and Y-sorted entities) with an instant
        top navbar so visitors can either roam freely or warp directly to any destination.
      </p>
      <div class="devlog-warp-row">
        <button type="button" id="open-lore-codex-btn" class="primary-btn">📖 Open AI-Chan Lore Codex</button>
      </div>
    `
  },

  projects: {
    kicker: 'PROJECTS LAB • NORTH-EAST',
    title: 'Featured Projects',
    html: `
      <p class="lead">
        Interactive web builds, 2D canvas worlds, and playable retro/3D/music/cyberpunk experiments — including 10 machines inside the Forest Arcade Hut, Starlight Fishing, Stargazer Telescope, Aero Bubble Lab, Neon Cyber Runner, and 3 themed minigame kiosks waiting in every one of our 6 world zones!
      </p>
      <div class="card-grid">
        <div class="project-card">
          <span class="project-tag">2D Canvas</span>
          <h3>PalletWeb RPG World</h3>
          <p>A 5-scene 2D town, wilderness, harbor, sky observatory, Frutiger Aero &amp; Cyberpunk District engine where building doors open real webpages, 20 NPCs track 好感度 bonds, and 7 zone music tracks set the mood.</p>
          <div class="tech-pills">
            <span class="pill">HTML5 Canvas</span>
            <span class="pill">Scene Portals</span>
            <span class="pill">Web Audio</span>
          </div>
        </div>
        <div class="project-card">
          <span class="project-tag">Arcade &amp; Zone Kiosks</span>
          <h3>32 Built-in Playable Games</h3>
          <p>Ten Hut machines (SERPENT 88, STAR BLASTER, BRICK BREAKER, FOREST RUNNER, MINECRAFT 3D, GRAND PIXEL AUTO, SUPER PIXEL BROS, TETRIS DX, WINDOWS 95 PC, SYNTH BEAT STAGE), STARLIGHT FISHING, STARGAZER TELESCOPE, AERO BUBBLE LAB, NEON CYBER RUNNER, plus 18 themed Zone Kiosks (3 per zone)!</p>
          <div class="tech-pills">
            <span class="pill">WebGL 3D</span>
            <span class="pill">Pixel Sprites</span>
            <span class="pill">LocalStorage</span>
          </div>
        </div>
        <div class="project-card">
          <span class="project-tag">Tooling</span>
          <h3>Tiled Map Architecture</h3>
          <p>Layered tilemap design (ground, tall grass, decor, collisions, and foreground oak/pine/palm/sakura/aero canopies) ready to swap in custom Tiled PNG/JSON maps.</p>
          <div class="tech-pills">
            <span class="pill">Tiled Ready</span>
            <span class="pill">JavaScript</span>
            <span class="pill">16×16 Grid</span>
          </div>
        </div>
      </div>
    `
  },

  skills: {
    kicker: 'SKILLS DOJO • SOUTH-WEST',
    title: 'Skills & Tech Stack',
    html: `
      <p class="lead">
        Core technologies and creative tools used to build fast, playful web experiences.
      </p>
      <div class="skill-group">
        <h3>Frontend &amp; Interactive</h3>
        <div class="skill-bar-row">
          <span>HTML5 Canvas / 2D</span>
          <div class="skill-track"><div class="skill-fill" style="width: 92%"></div></div>
          <span>92%</span>
        </div>
        <div class="skill-bar-row">
          <span>JavaScript / TypeScript</span>
          <div class="skill-track"><div class="skill-fill" style="width: 95%"></div></div>
          <span>95%</span>
        </div>
        <div class="skill-bar-row">
          <span>CSS &amp; UI Design</span>
          <div class="skill-track"><div class="skill-fill" style="width: 88%"></div></div>
          <span>88%</span>
        </div>
      </div>
      <div class="skill-group">
        <h3>Game Dev &amp; Backend</h3>
        <div class="skill-bar-row">
          <span>Tiled &amp; Tilemaps</span>
          <div class="skill-track"><div class="skill-fill" style="width: 85%"></div></div>
          <span>85%</span>
        </div>
        <div class="skill-bar-row">
          <span>Node.js &amp; APIs</span>
          <div class="skill-track"><div class="skill-fill" style="width: 82%"></div></div>
          <span>82%</span>
        </div>
        <div class="skill-bar-row">
          <span>Web Audio &amp; Shaders</span>
          <div class="skill-track"><div class="skill-fill" style="width: 74%"></div></div>
          <span>74%</span>
        </div>
      </div>
    `
  },

  contact: {
    kicker: 'CONTACT POST • SOUTH-EAST',
    title: 'Send a Message',
    html: `
      <p class="lead">
        Want to collaborate, customize this 2D world, or beat the Forest Hut high scores? Drop a note at the Post Office!
      </p>
      <form id="contact-form" class="contact-form">
        <div class="form-row">
          <div class="field">
            <label for="c-name">Your Name</label>
            <input id="c-name" name="name" type="text" placeholder="Red / Ash" required />
          </div>
          <div class="field">
            <label for="c-email">Email</label>
            <input id="c-email" name="email" type="email" placeholder="you@example.com" required />
          </div>
        </div>
        <div class="field">
          <label for="c-msg">Message</label>
          <textarea id="c-msg" name="message" rows="4" placeholder="Write your message here..." required></textarea>
        </div>
        <button type="submit" class="primary-btn">Send Letter ✉</button>
        <p id="form-status" class="form-status hidden"></p>
      </form>
    `
  },

  devlog: {
    kicker: 'STARLIGHT LIGHTHOUSE • SOUTH HARBOR',
    title: 'Dev Log & Harbor Notes',
    html: `
      <div class="devlog-tabs" role="tablist" aria-label="Lighthouse Sections">
        <button type="button" class="devlog-tab active" data-devlog-tab="build">📜 Build Log &amp; Telemetry</button>
        <button type="button" class="devlog-tab" data-devlog-tab="lore">📖 Cast &amp; World Lore</button>
      </div>
      <div id="devlog-panel-build">
        <p class="lead">
          Welcome inside <strong>Starlight Lighthouse</strong>! Here is the live world telemetry and 5-phase build log behind PalletWeb's expanding 2D/3D world.
        </p>
        <div id="devlog-live-stats" class="devlog-stats"></div>
        <div class="devlog-grid">
          <div class="project-card">
            <span class="project-tag">Phase 1 • Town</span>
            <h3>PalletWeb Town Square</h3>
            <p>Built the 16×16 pixel-art canvas engine, AABB collisions, foreground tree canopies, NPC dialogue, and 4 normal-website buildings.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 2 • East Woods</span>
            <h3>Wilderness &amp; Arcade Hut</h3>
            <p>Added Whispering Wilderness, Log Bridge, drifting fireflies, and the walkable Forest Arcade Hut with 9 retro &amp; WebGL 3D machines.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 3 • South Coast</span>
            <h3>Starlight Harbor &amp; Pier</h3>
            <p>Extended south to golden beaches, palm groves, bobbing sailboats, a sweeping lighthouse beam, and Starlight Fishing with a 10-species Fish Dex.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 4 • Above Clouds</span>
            <h3>Sky Observatory Terrace</h3>
            <p>Opened the North Mountain Gate to a marble sakura terrace featuring a Global Weather Pedestal, Lo-Fi Synth Jukebox, and Stargazer Telescope.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 5 • West Horizon</span>
            <h3>Frutiger Aero World</h3>
            <p>Opened the West Aero Gate to a sunlit crystal-water eco-island with spinning wind turbines, floating soap bubbles, Aqua Chime Stereo, Glossy Glass UI mode, and Aero Bubble Lab.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 6 • Music &amp; Bonds</span>
            <h3>Synth Beat &amp; NPC 好感度</h3>
            <p>Added the 10th Arcade Hut cabinet (SYNTH BEAT STAGE), expanded Web Audio to 6 selectable zone tracks with a floating player drawer, and gave all 18 NPCs persistent 好感度 affection levels &amp; favorite gifts.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 7 • Zone Minigames</span>
            <h3>15 Zone Kiosk Games (28 Total)</h3>
            <p>Placed 3 themed playable minigame kiosks in every zone: Town Square (Tea Barista, Mail Dash, Pond Hop), Wilderness (Firefly Catcher, Timber Chopper, Mushroom Memory), Harbor (Sea Cannon, Regatta, Clawd Beach Run), Sky (Meteor Shield, Sakura Catch, Astro Pinball), and Aero (Turbine Surge, Koi Glide, Prism Match-3).</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 8 • Far-East Neon</span>
            <h3>Cyberpunk District (Neon Sector 2077)</h3>
            <p>Opened the Far-East Cyber Gate to a rain-slicked synthwave metropolis with Neon Synth Club (NEON CYBER RUNNER), 3 cyber minigame kiosks (Netrunner Breach, Hovercar Drift, Rooftop Drone Zap), Neon UI Overclock mode, Vex &amp; Zero 好感度 profiles, and the 7th music track Neon Overdrive.</p>
          </div>
          <div class="project-card">
            <span class="project-tag">Phase 9 • Co-op, RPG &amp; Studio</span>
            <h3>Multiplayer, Cabin Builder &amp; Pixel DAW</h3>
            <p>Added zero-backend WebRTC Co-op rooms (plus offline Virtual Friend), persistent RPG coins/shop (Skins, Hats, Trails, Pets), 10 Quests, Japanese 絆MAX epilogues, customizable My Cabin Room Builder (14 furniture items), World Atlas drawer, and 16×8 Pixel Beat Painter DAW.</p>
          </div>
        </div>
        <div class="devlog-warp-row">
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="hut">🕹️ Warp to Arcade Hut</button>
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="harbor">⚓ Warp to Starlight Harbor</button>
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="observatory">🔭 Warp to Sky Observatory</button>
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="aero">🫧 Warp to Frutiger Aero</button>
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="cyber">⚡ Warp to Cyberpunk District</button>
          <button type="button" class="primary-btn devlog-warp-btn" data-warp="home">🏠 Warp to My Cabin</button>
        </div>
      </div>
      <div id="devlog-panel-lore" class="hidden">
        <div id="lore-codex-root"></div>
      </div>
    `
  },

  aero: {
    kicker: 'AERO ECO-TOWER • FRUTIGER AERO WORLD',
    title: 'The Future We Were Promised',
    html: `
      <p class="lead">
        Welcome inside the <strong>Aero Eco-Tower</strong>! Celebrate the sunlit 2004–2013 <strong>Frutiger Aero</strong> aesthetic:
        glossy aqua glass, clean green energy, vibrant tropical oceans, cascading waterfalls, and hopeful humanism.
      </p>
      <div class="aero-showcase-grid">
        <div class="aero-card">
          <span class="aero-badge">UI Craft</span>
          <h3>Glossy Aqua Glass</h3>
          <p>Translucent frosted acrylic surfaces crowned with crisp specular top highlights, specular borders, and soft azure shadows.</p>
        </div>
        <div class="aero-card">
          <span class="aero-badge">Eco-Futurism</span>
          <h3>Wind &amp; Lush Meadows</h3>
          <p>Clean white turbines turning gently above dew-kissed lime grass, crystal lagoons, and sunbeams dancing over coral waters.</p>
        </div>
        <div class="aero-card">
          <span class="aero-badge">Soundscape</span>
          <h3>Crystalline Synth Chimes</h3>
          <p>Tap the Aqua Chime Stereo outside in the glass plaza to spin shimmering Dmaj9–Bm9–Gmaj7–A13 bell progressions.</p>
        </div>
        <div class="aero-card">
          <span class="aero-badge">Minigame</span>
          <h3>Aqua Bubble Lab</h3>
          <p>Pop rising iridescent aqua, lime, coral, golden pearl &amp; rainbow prism bubbles inside the Bubble Dome while avoiding static cubes!</p>
        </div>
      </div>
      <div class="devlog-warp-row">
        <button type="button" id="aero-theme-toggle-btn" class="primary-btn">✨ Toggle Frutiger Aero Glass UI</button>
        <button type="button" id="aero-launch-game-btn" class="primary-btn">🫧 Play Aero Bubble Lab</button>
      </div>
    `
  },

  cyber: {
    kicker: 'CYBERPUNK HUB • NEON SECTOR 2077',
    title: 'Neon Sector 2077',
    html: `
      <p class="lead">
        Jack into the <strong>Cyberpunk Hub</strong> at the heart of <strong>Neon Sector 2077</strong>! Rain-slicked asphalt,
        glowing maglev rails, holographic towers, dark synthwave beats, and high-voltage netrunner challenges await.
      </p>
      <div class="cyber-showcase-grid">
        <div class="cyber-card">
          <span class="cyber-badge">Neon UI Overclock</span>
          <h3>Obsidian &amp; Holo Chrome</h3>
          <p>Switch the entire PalletWeb interface into dark obsidian acrylic with electric cyan and hot magenta neon borders.</p>
        </div>
        <div class="cyber-card">
          <span class="cyber-badge">Skyline District</span>
          <h3>Rain-Slicked Streets</h3>
          <p>Roam past holographic billboards, neon vending machines, spinning holo spires, and speeding distant hovercar trails.</p>
        </div>
        <div class="cyber-card">
          <span class="cyber-badge">Dark Synthwave</span>
          <h3>Neon Overdrive Deck</h3>
          <p>Tap the Synthwave DJ Deck in the central plaza to trigger 124 BPM analog basslines and shimmering Cm arpeggios.</p>
        </div>
        <div class="cyber-card">
          <span class="cyber-badge">4 Cyber Games</span>
          <h3>Netrunner Arcade</h3>
          <p>Dash across rooftops in <strong>Neon Cyber Runner</strong> or jack into <strong>Netrunner Breach</strong>, <strong>Hovercar Drift</strong> &amp; <strong>Rooftop Drone Zap</strong>.</p>
        </div>
      </div>
      <div class="devlog-warp-row">
        <button type="button" id="cyber-theme-toggle-btn" class="primary-btn">⚡ Toggle Cyberpunk Neon UI</button>
        <button type="button" id="cyber-launch-game-btn" class="primary-btn">🕶️ Play Neon Cyber Runner</button>
      </div>
    `
  }
};
