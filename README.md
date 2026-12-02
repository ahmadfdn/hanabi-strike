# hanabi-strike

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/ahmadfdn/hanabi-strike/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/ahmadfdn/hanabi-strike/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

**HANABI STRIKE** is an original, 100% static & offline hand-inked *Ukiyo-e* night festival arcade shooter built for `best-arcade-game-20261201-2000`. Pilot the crimson-and-gold **Origami Crane Sky-Striker** across a moonlit pagoda lake, unleash multi-ring **Hanabi Burst** firework shockwaves, chain up to **×12 FEVER** multipliers with magnetizing teal/gold energy pickups, battle **Emerald Paper-Dragon Serpents**, **Bronze Oni-Masks**, **Lantern Bombers**, **Kitsune Strikers**, and the towering Wave 5 **Raijin Thunder-Drum** boss with 8 orbiting Mitsudomoe Taiko drums.

## Highlights
- **Hand-Inked *Ukiyo-e* Night Festival Art**: Twilight indigo-to-crimson sky, luminous moon, drifting paper lanterns, tiered crimson pagodas, torii bridge, and shimmering lake reflections.
- **Explosive Hanabi VFX (`game/src/vfxEngine.js`)**: Multi-layered additive firework shockwave rings, chrysanthemum rays, glowing wingtip thruster ribbons, radial impact speedlines, and floating chain popups.
- **Ultra-Clean Peripheral Arcade HUD (`game/src/arcadeHud.js`)**: Bold gold `SCORE`, sleek `WAVE` pill, `HI-SCORE` + `×8 CHAIN` / `×12 FEVER!`, Crane `LIVES`, `CREDITS 02`, `HANABI BURST` gauge, Boss HP bar, and floating **GAME OVER** arcade cabinet card with 5-row High Scores.
- **Procedural Web Audio SFX (`game/src/audioSynth.js`)**: Synthesized pentatonic koto shots, taiko booms, crackling fireworks, thunder arcs, and arcade chimes with zero external requests.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:8080 in Chrome (WASD/Arrows move, Mouse aim & shoot, Space Hanabi Burst, C Credit)

# Build deterministic dossier output (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
