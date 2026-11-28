# PalletWeb — 2D Pokémon-Style Canvas Website

**Live Site:** https://signalandpsalm.github.io/pallet-web/

An interactive 2D RPG town, wilderness, coastal harbor, cloud-top observatory, sunny Frutiger Aero eco-island, and Neon Sector 2077 Cyberpunk District built on HTML5 Canvas that functions as a normal website — plus **32 playable retro, 3D, observatory, aero, cyber & zone kiosk minigames**.

## World & Scenes

- **PalletWeb Town (`overworld` west, cols 0–28)**:
  - Walk into any building door (or click the top navbar) to open clean webpage sections (`About`, `Projects`, `Skills`, `Contact`).
  - Central cobblestone plaza with animated fountain, streetlamps, hedges, south pond with wooden bridge, signs, NPCs, and **3 Town Kiosk Minigames** (**QWEN'S TEA BARISTA**, **POST OFFICE DASH**, **BRIDGE POND HOPPER**).
- **Whispering Wilderness (`overworld` east, cols 29–40)**:
  - Pine groves with foreground canopies, swaying tall-grass patches, boulders, fallen logs, mushroom rings, berry bushes, drifting fireflies, a log bridge over Forest Stream, and **3 Wilderness Kiosk Minigames** (**FIREFLY CATCHER**, **TIMBER CHOPPER**, **MUSHROOM MEMORY**).
- **Forest Clearing & Forest Arcade Hut (`overworld` cols 41–51 → `hut` interior 18×15)**:
  - Animated campfire clearing leading to a log cabin lodge.
  - Step inside (or click **🕹️ Arcade Hut** in the navbar) to explore the cozy interior with a stone fireplace, `Retro Kai`, live high-score board, red exit mat, and **10 playable arcade machines**:
    1. **SERPENT 88** — Classic speed-ramping snake with bonus golden fruit.
    2. **STAR BLASTER** — Retro alien wave shooter with UFOs & lives.
    3. **BRICK BREAKER** — Angled-paddle brick breaker with multi-stage progression.
    4. **FOREST RUNNER** — Endless double-jump side-scroller dodging logs & bats while collecting berries.
    5. **GRAND PIXEL AUTO** — Top-down city driving with checkpoints, cash drops, traffic & police chases.
    6. **SUPER PIXEL BROS** — NES-style 2D platformer with `?` blocks, Super Mushrooms, coins, pipes, enemies & flagpoles.
    7. **TETRIS DX** — 10×20 block stacker with 7-bag randomizer, ghost piece, Hold slot & line clears.
    8. **WINDOWS 95 PC** — Interactive Win95 desktop with Start menu, Minesweeper, MS Paint, Notepad & BSOD.
    9. **MINECRAFT 3D** — First-person 3D WebGL voxel island with per-vertex AO, mining/building, exploding TNT, roaming 3D sheep & Day/Sunset/Night sky.
    10. **SYNTH BEAT STAGE** — 4-lane chiptune rhythm game (`src/gameRhythm.js`) with 3 tracks, FEVER combos & accuracy grading.
- **Starlight Harbor, Lighthouse & Fishing Pier (`overworld` south, rows 24–39)**:
  - Walk south through the South Harbor Gate (or click **⚓ Harbor** in the navbar) to reach golden beaches, palm groves, timber boardwalks, bobbing sailboats, and gliding seagulls.
  - Step inside **Starlight Lighthouse** (with its sweeping light beam) to read the **Dev Log & Harbor Notes** webpage and warp anywhere.
  - Walk out onto the **Fishing Pier** tip to play **STARLIGHT FISHING** (`src/gameFishing.js`) and collect all 10 species in the persistent Fish Dex, plus **3 Harbor Kiosk Minigames** (**SEA CANNON DEFENDER**, **STARLIGHT REGATTA**, **CLAWD BEACH RUN**).
- **Sky Observatory (`overworld` North Mountain Gate → `observatory` terrace 24×18)**:
  - Walk north from Town Square (or click **🔭 Sky** in the navbar) to ascend to a marble terrace floating above animated clouds, framed by cherry blossom trees with drifting sakura petals.
  - Interact with the **Global Weather Pedestal** to cycle `Clear Day`, `Golden Sunset`, `Coastal Rain`, and `Starlight Night` across outdoor scenes (`localStorage` persisted).
  - Spin celestial chords on the **Lo-Fi Synth Jukebox**, speak with `Astronomer Nova`, enter the domed **Sky Observatory** to play **STARGAZER TELESCOPE** (`src/gameTelescope.js`), or try **3 Sky Kiosk Minigames** (**METEOR ORBIT SHIELD**, **SAKURA PETAL CATCH**, **ASTRO PINBALL**).
- **Frutiger Aero World (`overworld` West Aero Gate → `aero` island 30×22)**:
  - Walk west past Town Square (or click **🫧 Aero** in the navbar) to reach a sunlit crystal-water eco-island with frosted glass walkways, spinning white wind turbines, clownfish aquarium kiosks, a cascading glass fountain, swimming tropical fish, and drifting iridescent bubbles.
  - Interact with the **Glossy Eco-Globe** to toggle the **Frutiger Aero Glass UI** theme across the website chrome, spin shimmering chords on the **Aqua Chime Stereo**, enter the **Aero Eco-Tower** showcase page, step inside the **Aqua Bubble Dome** to play **AERO BUBBLE LAB** (`src/gameAero.js`), or try **3 Aero Kiosk Minigames** (**ECO TURBINE SURGE**, **AQUA KOI GLIDE**, **GLASS PRISM MATCH-3**).
- **Cyberpunk District (`overworld` Far-East Cyber Gate → `cyber` Neon Sector 2077, 30×22)**:
  - Trek past Forest Clearing through the Far-East Cyber Gate (or click **⚡ Cyber** in the navbar) into a rain-slicked synthwave metropolis with wet asphalt streets, glowing crosswalks, maglev rails, holo billboards, and spinning holographic towers.
  - Toggle the **Cyberpunk Neon UI** mode (`body.theme-cyber`) via the **Neon UI Terminal** or **Cyberpunk Hub**, spin the 7th music track **Neon Overdrive** (124 BPM) on the **Synthwave DJ Deck**, chat and build **好感度** with `Vex` & `Zero` (20 NPCs total across the world), enter **Neon Synth Club** to play **NEON CYBER RUNNER**, or challenge **3 Cyber Kiosk Minigames** (**NETRUNNER BREACH**, **HOVERCAR DRIFT**, **ROOFTOP DRONE ZAP**).
- **AI-Chan World Lore & Cast Codex (`src/loreData.js`)**:
  - Set in **The Latent Archipelago**, where **Gemini** and 11 canon **AI-chan** cast members (`GPT`, `Claude` & crab pet `Clawd`, `DeepSeek` & her Token Rice Bowl, `Qwen`, `GLM`, `Kimi`, `Mistral`, `Muse`, `MiniMax`, `Doubao`, `Grok`) share weather-reactive banter and cross-character references. Open **Cast & World Lore** inside **Starlight Lighthouse** or **About Cottage** to browse pixel portraits and track everyone you have met.

- **Multiplayer Co-op, RPG Progression, Room Builder & Pixel DAW**:
  - **Multiplayer Co-op (`🤝 Co-op`)**: Zero-backend WebRTC P2P rooms (`PAL-XXXX`) with invite links, cross-zone warp-to-friend, live speech bubbles, emotes, plus an offline **Virtual Friend (`PixelBuddy`)** mode.
  - **RPG Atelier, Quests & `絆MAX` Endings (`🛍️ RPG`)**: Earn `🪙` coins from minigames & quests to buy/equip **5 Skins**, **6 Hats**, **6 Trails**, and **6 Pet Companions**, complete **10 Cross-Zone Quests**, and unlock special Japanese **`Lv.5 絆MAX` Epilogues & Keepsakes**.
  - **My Cabin Room Builder (`🏠 Home`)**: Customizable 20×16 private cabin with 14 buyable/placeable pixel-art furniture items and doorway-protected collision placement.
  - **Pixel Beat Painter (`🎹 Open Pixel DAW` in Music Drawer)**: Interactive 16×8 Neon Step Sequencer with drag-painting, 4 synth voices (`Synthwave`, `Chiptune`, `Lo-Fi`, `Aero Bell`), 4 pixel-art presets, and `localStorage` saving.

## File Structure

- `index.html` — Full-viewport `<canvas>`, website navbar, RPG dialogue box, D-pad, webpage modal, and Arcade Cabinet overlay.
- `styles.css` — Crisp pixelated canvas rendering, website modal styling, Glossy Frutiger Aero Glass UI theme (`body.theme-aero`), Cyberpunk Neon UI theme (`body.theme-cyber`), Dev Log & Lore Codex layout, and neon-accented CRT arcade cabinet UI.
- `src/loreData.js` — World lore premise, 6-zone epoch compass, 12 canon AI-chan Codex profiles, and `localStorage` met-tracker.
- `src/affection.js` — 20-NPC 好感度 (Affection) bond tracker (`Lv.1..5`), favorite gifts, unlocked dialogue lines, and persistence.
- `src/sprites.js` — Procedural 16×16 pixel-art atlas (town, forest, harbor, sky observatory, Frutiger Aero & Cyberpunk District tiles, canopies/pylons, buildings, lighthouse, observatory, dome & tower, Neon Synth Club, Cyberpunk Hub, turbines, kiosks, boats, arcade cabinets, 6 zone kiosk themes, NPCs).
- `src/mapData.js` — Multi-scene tilemaps (`createOverworldMap`, `createForestHutMap`, `createObservatoryMap`, `createAeroMap`, `createCyberMap`, `createHomeMap`, `getZoneName`) including 18 `minigameSpots`.
- `src/rpgSystems.js` — Persistent coin economy, cosmetic shop (Skins, Hats, Trails, Pets), 10 cross-zone quests, Japanese `絆MAX` keepsake epilogues, and procedural Canvas 2D cosmetic renderers.
- `src/roomBuilder.js` — 14-item pixel-art furniture catalog, doorway-safe placement validation, and persistent My Cabin interior state.
- `src/multiplayer.js` — Zero-backend PeerJS WebRTC P2P co-op rooms (`PAL-XXXX`), chat/emotes, and offline Virtual Friend (`PixelBuddy`) demo.
- `src/pixelDaw.js` — Embedded 16×8 Neon Pixel Beat Painter DAW with 4 synth voices & 4 pixel-art presets.
- `src/classes.js` — `Player` sprite animation, hitbox, and AABB collision helper.
- `src/minigames.js` — Minigame host controller + 4 built-in `480×360` Canvas games + registry for all 32 games + `localStorage` high-score persistence.
- `src/gamesAction.js` — `GRAND PIXEL AUTO` (`gta1`) and `SUPER PIXEL BROS` (`mario`).
- `src/gamesRetro.js` — `TETRIS DX` (`tetris`) and `WINDOWS 95 PC` (`windows`).
- `src/gameMinecraft.js` — First-person 3D WebGL voxel engine (`minecraft`, with Canvas 2D software fallback).
- `src/gameRhythm.js` — **SYNTH BEAT STAGE** (`rhythm`) 4-lane chiptune rhythm game with FEVER combos & 3 selectable tracks.
- `src/gameFishing.js` — **STARLIGHT FISHING** (`fishing`) + 10-species persistent Fish Dex.
- `src/gameTelescope.js` — **STARGAZER TELESCOPE** (`telescope`) constellation charting & shooting-star minigame.
- `src/gameAero.js` — **AERO BUBBLE LAB** (`aero`) glossy bubble-popping & glitch-cube dodging minigame.
- `src/gamesTown.js` — Town Square kiosks (`teaBarista`, `mailDash`, `pondHop`).
- `src/gamesWilderness.js` — Wilderness kiosks (`fireflyNet`, `logChop`, `berrySort`).
- `src/gamesHarbor.js` — Starlight Harbor kiosks (`harborCannon`, `regattaSail`, `crabDodge`).
- `src/gamesObservatory.js` — Sky Observatory kiosks (`meteorShield`, `sakuraCatch`, `gravityMaze`).
- `src/gamesAero.js` — Frutiger Aero kiosks (`turbineBoost`, `koiStream`, `prismMatch`).
- `src/gamesCyber.js` — Cyberpunk District flagship & kiosks (`cyberRunner`, `netBreach`, `hoverDrift`, `droneZap`).
- `src/content.js` — Website page content (`About`, `Projects`, `Skills`, `Contact`, 8-phase `Dev Log`, `Aero`, `Cyber`).
- `src/audio.js` — Web Audio API retro SFX (`playBubblePop`, `playCyberZap`, `playNote`, `playHeartChime`) and 7-track soundtrack (`town`, `wilderness`, `arcade`, `harbor`, `lofi`, `aero`, `cyber`) with auto-zone switching.
- `src/main.js` — 60 FPS multi-scene loop, scene portal transitions, music player drawer, NPC 好感度 HUD & heart particles, global weather renderer, sakura petals, aero fish/bubbles/caustics, neon rain & distant hovercars, Glass/Neon UI toggles, Y-sorted rendering, fireflies/glows, and UI wiring.

## Running Locally

```bash
python -m http.server 8080 --directory poke-web
# or
npx serve poke-web
```
