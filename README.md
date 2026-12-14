# York University - Campus Simulator

Unofficial, single-player, stylized exploration of the core of Keele campus, Toronto. This is a game, not a navigation aid. Buildings are exterior models; activities are triggered near locations, not full interior simulations. Some details such as signs, the cart location, tree infill, people, heights, colors and college encounters are artistic approximations.

## Run

Use Node 22.12+ or Node 24. Run `npm ci`, then `npm run dev`. For the desktop and touch-emulated Chromium checks run `npx playwright install chromium --only-shell` then `npm test`. The checks save screenshots locally. `npm run build` generates the static `dist` site. The Vercel preset is Vite, with no environment variables or server needed.

WASD or arrows move, drag turns, Shift runs, Space jumps, B rides a bike, F holds a fork, E interacts and M opens fast travel. On touch devices use the thumbstick, swipe and tap the controls. Graphics and sunlight are in Settings. Outfit and stamps are local to the browser.

## Map and attribution

- Map data and derived footprints, trees, land cover and paths: (c) [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The derived geographic database in `map.json` is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Local coordinates are in metres, east and south from 43.7738, -79.503.
- Elevation: [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) via the AWS Open Data Registry, Terrarium zoom 13. The sampled elevation grid is interpolated and smoothed. It does not resolve individual curbs, stairs or entrances.
- To regenerate locally, install Python 3, Pillow and Shapely. Download `https://api.openstreetmap.org/api/0.6/map?bbox=-79.514,43.768,-79.494,43.779` as `york.osm` and `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/{x}/{y}.png` for x=2286,2287 and y=2985,2986 as `{x}-{y}.png`. Run `python bake.py`. No external map services are contacted during play.
- Three.js (MIT), Outfit and DM Serif Display (SIL OFL, via Fontsource). The title illustration and 3D models are generated in code.

## Reference material

Vari Hall: [Andrei Sedoff, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vari_Hall.jpg) (visual reference only). Building descriptions: [York](https://www.yorku.ca/yfile/2010/06/03/archives-of-ontarios-new-exhibit-features-concept-drawings-of-vari-hall/), [ZAS](https://www.zasa.com/bergeron-centre-for-engineering-excellence), [CannonDesign](https://www.cannondesign.com/work/york-university-second-student-center), [Foster + Partners](https://www.fosterandpartners.com/projects/york-university-station-toronto-subway).

Campus life: [The Break Room](https://mybreakroom.ca/), [York scavenger hunt](https://www.yorku.ca/scld/wp-content/uploads/sites/36/2021/09/York-University-Photo-Scavenger-Hunt-7.pdf), [Bethune 2007](https://www.yorku.ca/yfile/2007/08/24/frosh-welcome-week-festivities-begin-sunday/), [Stong 2016](https://www.yorku.ca/yfile/2016/09/05/first-years-get-crash-course-on-university-life-during-frosh-week/), [Winters 2023](https://www.yorku.ca/orientation/wp-content/uploads/sites/103/2023/08/Winters-1_small.pdf). These are historical references, not a current event calendar.
