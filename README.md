# 🍁 York University — Keele Campus Simulator

A walkable, driveable, fork-holding 3D recreation of York University's Keele campus, running entirely in your browser. Built from real OpenStreetMap footprints, terrain tiles and architectural references — no game engine, no installs, just Three.js and a lot of school spirit.

> **Why this exists.** Inspired by the [Stanford Simulator](https://stanfordsimulator.com) project and its [community world map](https://stanfordsimulator.com/world/) — the idea that every campus deserves a playable version of itself, built by the people who actually walk it. This repo is York's entry, and more importantly its foundation: the map pipeline, the façade system, the interiors engine and the game framework are all here, waiting for York students to make every building, road and inside joke truer to the real Keele. The goal isn't one person's impression of campus — it's a version the community keeps correcting until it feels like home.

[![Play now](https://img.shields.io/badge/play-york--campus--simulator.vercel.app-be202c?style=for-the-badge)](https://york-campus-simulator.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-2e5761?style=for-the-badge)](LICENSE)
[![Map data: ODbL](https://img.shields.io/badge/map%20data-ODbL%201.0-31786a?style=for-the-badge)](https://opendatacommons.org/licenses/odbl/1-0/)
[![Support this project](https://img.shields.io/badge/support-this%20project-e94f37?style=for-the-badge)](https://buy.stripe.com/14A3coaun3pZapeeTDeME00)

**👉 [Play the simulator](https://york-campus-simulator.vercel.app)**

---

## What's inside

- **824 real building footprints** — the whole core campus plus the surrounding blocks, extruded from OpenStreetMap with material-aware façades
- **111 explorable interiors** across 470 simulated floors — Scott Library's five floors with working escalators, the Scott Religious Centre, Central Square links, the Ross rooftop
- **A rideable subway** — TTC Line 1 between York University and Pioneer Village stations, with distinct station architecture
- **The SARIT** — York's real three-wheeled electric microvehicle, driveable at an authentic 32 km/h
- **A real autumn** — golden-hour sky, drifting leaves, geese by Stong Pond
- **Character customization** — body shape, gender, hoodie, hair and skin
- **Campus culture** — hold a fork (F), the hot dog stand, the Break Room arcade, college traditions, and the chant: *"Lassonde, Lassonde, we're by the pond"*

### 🏅 Five unlockable pixel-art mini-games

| Game | Location | The challenge |
|---|---|---|
| 🏋️ Bench Press | Tait McKenzie | Timing meter — five reps on a shrinking green zone |
| 🤖 Robotic Arm | Bergeron | Claw machine over a moving conveyor belt |
| 📚 Book Hunt | Scott Library | Match the call number to the right spine, all five floors |
| 🎬 Movie Night | Vari Hall | AV keypad + York trivia → animated pixel short |
| 📣 Lassonde Chant | Lassonde | Simon-style call-and-response led by the pond goose |

## Controls

| Key | Action |
|---|---|
| WASD / arrows | Move |
| Mouse drag | Look |
| Shift | Run |
| Space | Jump |
| B | Bike |
| C | Drive the SARIT |
| F | Hold a fork |
| E | Interact |
| V | First person |
| G | Building directory |
| M | Map / floor guide |

Mobile is fully supported — thumbstick, swipe look, tap controls.

## Run it locally

```bash
npm ci
npm run dev
```

Node 22.12+ or 24. `npm run build` makes the static `dist` site; `npm test` runs the Playwright desktop + mobile checks (`npx playwright install chromium --only-shell` first). `node check-campus.mjs` runs the deep audit: every entrance, all 470 floor spawns, and automated playthroughs of all five mini-games.

## 🤝 Contribute — build your own block

This started as a one-shot campus build, but a campus is never finished. **Contributions are very welcome** — fork it, PR it, or open an issue with a photo of what looks wrong.

Great first contributions:

- **More accurate interiors** — know the real layout of York Lanes, a college common room, or a lecture hall? Replace an illustrative floor with the real thing. Interiors live in [`inside.js`](inside.js) — floors are built from instanced blocks, one file, no engine tooling.
- **New mini-games** — every game is a ~50-line DOM fragment in [`games.js`](games.js) with a `win()` callback. Add an activity anywhere on campus: rowing at the stadium, the arboretum walk, a Bethune dragon quest.
- **Building accuracy** — the façade system in [`world.js`](world.js) maps OSM `building`/`building:material` tags to finishes. Have photos of a building we got wrong? Pick a finish or add a new one.
- **Landmarks and props** — hot dog stands, public art, better geese. Everything is generated in code; `box()`, `tube()` and `part()` are your friends.
- **Culture** — inside jokes, traditions, chants. The `traditions` map in [`main.js`](main.js) toasts you when you walk into each college's turf.
- **Map data** — improve the campus on [OpenStreetMap](https://www.openstreetmap.org), then regenerate `map.json` with `python bake.py` (see below). Better upstream data = better simulator for everyone.

### How to add a mini-game

1. In `games.js`: add `{venue:'Exact OSM building name', title, desc}` to `games`, then write a builder `(win) => DOMFragment` — call `win()` when the player earns it.
2. In `inside.js`: the marker appears automatically on floor 1 of that venue (or every floor if it's Scott Library).
3. Run `node check-campus.mjs` — extend the driver in that file to playtest your game end-to-end.

That's it. No build config, no new dependencies — prefer it that way.

## Map data

- Footprints, roads, trees, land cover and fixtures: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The derived database (`map.json`, served as `keele-data.json`) stays under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Elevation: [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), Terrarium zoom 13, interpolated and smoothed.
- Regenerate: Python 3 + Pillow + Shapely, download `https://api.openstreetmap.org/api/0.6/map?bbox=-79.5175,43.7669,-79.4924,43.7816` as `keele.osm` plus terrain tiles `2286`/`2287` × `2985`/`2986`, then `python bake.py`. No external map calls during play.
- Three.js (MIT), Outfit + DM Serif Display (SIL OFL via Fontsource). All art is generated in code — no binary assets.

## Honest disclaimers

This is a **stylized fan-made game, not a navigation aid**. Major landmarks were cross-referenced against the architects' own descriptions (Moriyama & Teshima, ZAS, CannonDesign, Foster + Partners, Hariri Pontarini) and York's tour documents, but interiors are largely illustrative, some heights and materials are estimated, and the Vari Hall "AV code" is trivia — not a real credential. See [`docs/`](.) — the full reference list is below.

<details>
<summary><b>Reference material</b></summary>

- [York architectural tour](https://www.yorku.ca/csbo/documents/yu_tour.pdf) and [Moriyama Teshima](https://legacy.mtarch.com/mtavari.html): the Common, three-storey rotunda, grey stone and yellow brick.
- [Ross](https://scalar.usc.edu/works/a-concrete-vision-brutalist-architecture-at-york-university/ross-social-sciences-and-humanities-building) and [Scott](https://scalar.usc.edu/works/a-concrete-vision-brutalist-architecture-at-york-university/scott-library): concrete grids and terraces. [Library computer maps](https://www.library.yorku.ca/computermaps/) informed study zones and balcony orientation.
- [Schulich](https://www.hariripontarini.com/projects/schulich-school-of-business): limestone ribbons, bronze detailing, glass. [Kaneff Tower](https://www.yudc.ca/projects/kaneff-tower-archives): nine storeys. [Osgoode heritage description](https://www.toronto.ca/legdocs/mmis/2009/ny/bgrd/backgroundfile-24344.pdf).
- [York University Magazine](https://magazine.yorku.ca/issues/fall-2022/size-matters/): three-wheel SARIT, 32 km/h.
- [York University Station](https://www.fosterandpartners.com/projects/york-university-station-toronto-subway) and [Arup](https://www.arup.com/en-us/projects/toronto-york-spadina-subway-extension/): aerofoil canopy, V-columns, light scoop.
- Campus life: [The Break Room](https://mybreakroom.ca/), [York scavenger hunt](https://www.yorku.ca/scld/wp-content/uploads/sites/36/2021/09/York-University-Photo-Scavenger-Hunt-7.pdf), [Bethune 2007](https://www.yorku.ca/yfile/2007/08/24/frosh-welcome-week-festivities-begin-sunday/), [Stong 2016](https://www.yorku.ca/yfile/2016/09/05/first-years-get-crash-course-on-university-life-during-frosh-week/), [Winters 2023](https://www.yorku.ca/orientation/wp-content/uploads/sites/103/2023/08/Winters-1_small.pdf). Historical references, not a current events calendar.
- Vari Hall photo reference: [Andrei Sedoff, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vari_Hall.jpg).

</details>

## Support

Free to play, built for fun. If the sim made your day, you can [support the project](https://buy.stripe.com/14A3coaun3pZapeeTDeME00) — every coffee keeps a fork held high.

## License

Code: [MIT](LICENSE) — do whatever, just don't blame us if you get lost looking for the fork. Map data: ODbL 1.0. Fonts: SIL OFL. Three.js: MIT.

*Not affiliated with or endorsed by York University. GO LIONS.* 🦁
