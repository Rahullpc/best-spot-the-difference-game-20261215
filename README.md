[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Rahullpc/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Rahullpc/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# STOP THE THIEVES

**Every difference is a thief walking one stolen object off the edge of the picture — ring it before it escapes.**

144 scenes · 12 worlds · 1,296 thefts · 14 mutation kinds · 6 modes · 48 stamps

This is not a static spot-the-difference. Two panels sit side by side — the ORIGINAL and THE THIEVES' COPY — and every one of the 9 differences in the copy is *moving*: the stolen object creeps toward the nearest edge, leaving footprints, with a little escape meter over its head. Ring it (click it in either panel) before it walks off the picture, or it escapes, you lose a heart, and the case file records it as gone. The big counter at the top always shows how many thieves are still at large.

## How to play

- **Click a difference** in either panel to ring the thief. Gold rings with numbers mark caught thieves in both panels, and the CASE FILE ledger underneath names each theft ("Recolored: the lantern").
- **Wrong ring:** combo lost, −5 seconds. **Escape:** −1 heart. Lose all hearts (or run out of time) and the gang gets away.
- **Tools:** 💡 Hint highlights the thief closest to escaping; ❄ Freeze stops every thief for 5 seconds; 🔍 Magnifier is a ×2 lens that follows your mouse. Combos (ringing fast, repeatedly) multiply score and earn bonus hints.
- **Score** rewards speed, streaks, and photo-finish rings on thieves about to escape. Scenes grade 1–3 stars; progress, stars and stamps save on your device.

## The counted scale (all of it is in the code)

- **12 worlds**, each with its own palette, skyline, ground and prop pools, 12 scenes each = **144 seeded procedural scenes**, 9 thefts per scene = **1,296 thefts**: Pasar Malam (Night Market), Pelabuhan Fajar (Dawn Harbour), Sawah Bertingkat (Rice Terraces), Stasiun Hujan (Rain Station), Kebun Teh (Tea Garden), Kota Tua (Old Town), Pantai Karang (Coral Beach), Hutan Bambu (Bamboo Forest), Bengkel Kereta (Train Workshop), Pasar Apung (Floating Market), Gunung Berapi (Volcano Village), Perpustakaan Senja (Dusk Library). Difficulty rises through faster escapes and subtler tells across 5 tiers.
- **72 vector prop kinds** drawn in code (houses, stalls, boats, trains, lanterns, cats, signs with real text, ferris wheels, teapots…), ~118 layered props per panel.
- **14 mutation kinds**, all implemented in the generator and renderer: Vanished, Appeared, Recolored, Resized, Flipped, Rotated, Swapped Pattern, Count Changed, Moved Slightly, Sign Text Changed, Lit/Unlit, Opened/Closed, Mirrored Pair, Shadow Missing.
- **6 modes:** Campaign (144 scenes, sequential unlock), Daily Theft (date-seeded scene), Endless Escape (rounds get faster), Zen Gallery (no clock, no hearts, thieves never leave), Time Trial (90 seconds, ring as many as you can), Duel of Eyes (race an AI ghost that rings a thief every few seconds).
- **48 named case stamps** (First Ring … Master Detective, Photo Finish, Ghost Bane, Shadow Spotter…) in a collection grid on the world map, plus star grades (432 stars total), hint/freeze economy, combo multiplier, magnifier, pause/restart, world map + scene select, procedural WebAudio sound with mute.

## Controls

- **Mouse:** click differences in either panel; buttons for hint/freeze/lens/pause/map.
- **Keyboard (full play):** arrow keys move the crosshair (it crosses between panels), Enter/Space rings, H hint, F freeze, M magnifier, U mute, Esc/P pause; on the map, 1–6 pick a mode and Enter plays.

## Run it

```
node serve.ts            # http://localhost:8080
node main.ts             # hand-in build (writes dossier.json to /output)
```

Plain HTML5 canvas + ES modules, no libraries, no build step, **fully offline** — zero network requests, progress in `localStorage` only. Deterministic screenshot states live at `?shot=cover`, `?shot=map`, `?shot=play`, `?shot=end`.

## Source layout

`game/src/` — `rng.js` (seeded RNG), `worlds.js` (12 worlds), `props.js` (72 prop painters), `scene-gen.js` (generator + 14 mutations), `thieves.js` (escape engine), `modes.js`, `stamps.js`, `audio.js`, `input.js`, `render-panels.js`, `render-hud.js`, `render-screens.js`, `main.js`.

MIT licensed. Built for the make.fun bounty `best-spot-the-difference-game-20261215-0400`.
