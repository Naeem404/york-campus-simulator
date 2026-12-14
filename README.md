# York University - Campus Simulator

Unofficial, single-player exploration of York's Keele campus, Toronto. This is a game, not a navigation aid. The map includes 824 footprints across campus and surrounding blocks, 643 road segments and 1,224 path segments. The 111 interior entries include station entrances, unnamed structures and parts of the same complex; they are not 111 individually surveyed buildings.

The importer preserves mapped courtyard holes, building types, material tags, road names, lanes, widths, crossings and street furniture. Missing dimensions are estimated. The directory distinguishes 39 mapped entrance locations from inferred access points. Floor plans, room connections, road markings, some building heights, colours, tree infill and furniture are illustrative. The Vari Hall movie puzzle uses the building's completion year, not an actual access code.

## Run

Use Node 22.12+ or Node 24. Run `npm ci`, then `npm run dev`. For the desktop and touch-emulated Chromium checks run `npx playwright install chromium --only-shell` then `npm test`. The checks save screenshots locally. `npm run build` generates the static `dist` site. The Vercel preset is Vite, with no environment variables or server needed.

WASD or arrows move, drag turns, Shift runs, Space jumps, B rides a bike, C drives the electric SARIT, F holds a fork, E interacts, V switches views, G opens the building directory and M opens the map or floor guide. On touch devices use the thumbstick, swipe and tap the controls. Graphics and sunlight are in Settings. Outfit, badges and Scott Library finds are local to the browser.

Run `node check-campus.mjs` for the additional Playwright audit of outdoor arrivals, floor spawns and all five badges. It starts its own Vite development server and saves landmark screenshots. These checks validate playability, not architectural fidelity.

## Map and attribution

- Map data and derived footprints, trees, land cover and paths: (c) [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The derived geographic database in `map.json` is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Local coordinates are in metres, east and south from 43.7738, -79.503.
- Elevation: [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) via the AWS Open Data Registry, Terrarium zoom 13. The sampled elevation grid is interpolated and smoothed. It does not resolve individual curbs, stairs or entrances.
- To regenerate locally, install Python 3, Pillow and Shapely. Download `https://api.openstreetmap.org/api/0.6/map?bbox=-79.5175,43.7669,-79.4924,43.7816` as `keele.osm` and `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/{x}/{y}.png` for x=2286,2287 and y=2985,2986 as `{x}-{y}.png`. Run `python bake.py`. No external map services are contacted during play.
- Three.js (MIT), Outfit and DM Serif Display (SIL OFL, via Fontsource). The title illustration and 3D models are generated in code.

## Reference material

- [York architectural tour](https://www.yorku.ca/csbo/documents/yu_tour.pdf) and [Moriyama Teshima](https://legacy.mtarch.com/mtavari.html): the Common, three-storey rotunda, grey stone and yellow brick.
- [Ross](https://scalar.usc.edu/works/a-concrete-vision-brutalist-architecture-at-york-university/ross-social-sciences-and-humanities-building) and [Scott](https://scalar.usc.edu/works/a-concrete-vision-brutalist-architecture-at-york-university/scott-library): concrete grids and terraces. [Library computer maps](https://www.library.yorku.ca/computermaps/) informed the study zones and upper-floor balcony orientation, not exact room dimensions.
- [Schulich](https://www.hariripontarini.com/projects/schulich-school-of-business): limestone ribbons, bronze detailing and glass. [Kaneff Tower](https://www.yudc.ca/projects/kaneff-tower-archives): nine storeys. [Osgoode heritage description](https://www.toronto.ca/legdocs/mmis/2009/ny/bgrd/backgroundfile-24344.pdf): modernist building context.
- [York University Magazine](https://magazine.yorku.ca/issues/fall-2022/size-matters/): three-wheel SARIT electric microvehicle, 32 km/h.

Vari Hall: [Andrei Sedoff, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vari_Hall.jpg) (visual reference only). Building descriptions: [York](https://www.yorku.ca/yfile/2010/06/03/archives-of-ontarios-new-exhibit-features-concept-drawings-of-vari-hall/), [ZAS](https://www.zasa.com/bergeron-centre-for-engineering-excellence), [CannonDesign](https://www.cannondesign.com/work/york-university-second-student-center), [Foster + Partners](https://www.fosterandpartners.com/projects/york-university-station-toronto-subway).

Campus life: [The Break Room](https://mybreakroom.ca/), [York scavenger hunt](https://www.yorku.ca/scld/wp-content/uploads/sites/36/2021/09/York-University-Photo-Scavenger-Hunt-7.pdf), [Bethune 2007](https://www.yorku.ca/yfile/2007/08/24/frosh-welcome-week-festivities-begin-sunday/), [Stong 2016](https://www.yorku.ca/yfile/2016/09/05/first-years-get-crash-course-on-university-life-during-frosh-week/), [Winters 2023](https://www.yorku.ca/orientation/wp-content/uploads/sites/103/2023/08/Winters-1_small.pdf). These are historical references, not a current event calendar.

## License

Source code is under the [MIT License](LICENSE). The derived map data stays under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) as above; bundled fonts are SIL OFL and Three.js is MIT.
