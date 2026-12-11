# Ten Courts — The Life Interrupted

A playable Chinese-literature adaptation of an Isaac-style room shooter. The game follows an invented protagonist through judgment, witnessed suffering, help from the living and an original-register examination that permits return to life.

## Play online

[Play Ten Courts on GitHub Pages](https://evanho239.github.io/binding-of-isaac-webgame/). Use a keyboard and a landscape screen.

GitHub Pages publishes the repository root from `main`. Push changes to `main` to update the game; no build step is needed. The `.nojekyll` file tells Pages to serve the static files directly. Run `npm test` before publishing changes.

## Run locally

Requires Python 3 for the local server. No runtime packages or build step are needed.

```sh
npm start
```

Or run `python3 -m http.server 8765 --bind 127.0.0.1` from this directory. Open [localhost:8765](http://localhost:8765).

The title offers three modes:

- **Court 4 slice:** learn the controls, hear the merchant’s case and pass the scales encounter. Ends with “Demo complete.”
- **Story showcase:** Courts 4 → 6 → 10, moving from a false-measure punishment to the religious assistance in Zhao Tai’s account and the protagonist’s return. Jumps are labeled as a showcase.
- **Full journey:** ten ordered courts, each with its case, original visual motif, hostile roster and major encounter.

## Controls

| Input      | Action                                                                |
| ---------- | --------------------------------------------------------------------- |
| WASD       | Move independently of firing                                          |
| Arrow keys | Fire; the most recently held direction wins                           |
| E          | Advance dialogue or interact with a marked person or object |
| 1 / 2 / 3  | Select a dialogue or supply choice                             |
| J          | Inventory, seed, court map, transcripts and sources                           |
| P / Escape | P toggles pause; Escape closes the top panel or pauses                |
| M          | Toggle procedural sound                                               |

Walk through the south ONWARD doorway when it opens to leave a completed court. No interaction key is needed.

Menus also support mouse clicks and Tab/Enter. Keyboard and landscape screens are the supported play setup; touch controls are not implemented in this adaptation.

## Implemented

- Ten courts with authored story routes, seeded formations and one automatic upgrade choice at the start of every court.
- Independent movement and firing, telegraphed attacks, two-phase encounters, capture/retry and a safe final disposition.
- Court 3 inspection passage, Court 6 ritual transfer, Court 8 borrowed passage and the separate ledger comparison.
- Distinct scene, combat, peaceful-resolution and departure state; once-only recovery between courts.
- Three illustrated arrival pages per court explain the setting, characters and boss, and how to play in plain language. Back/Next controls and a separate reading area keep navigation visible. Independent case scenes remain required.
- Four-direction LPC limb animation with source-specific pixel costumes, heads and implements, a continuous illustrated stone chamber, precise warnings and four baseline spirit shots per second. Painted illustrations remain in reading panels.
- A journal with current-court themes, source context, compass directions, passage requirements and a collapsible ten-court map. It separates depicted source roles from invented dialogue and combat. Named magistrates and religious participants remain noncombatants.
- Twelve authored upgrades with spread, homing, piercing, wall bounce, returning shots and stat tradeoffs. Ten upgrade opportunities per full journey: one free choice after each court’s introduction, including Court 9. Choose one of two offers or continue without an upgrade. Health and coins remain occasional nonblocking pickups. Builds last for the run. Restart offers a fresh seed or the same seed. No extra lives or debug floor jumps.

This is the first complete playable implementation, not a claim of final balance. Story order stays authored; run seeds vary horizontal orientation, formations, item offers and drops. This is bounded procedural variation, not arbitrary room generation. Full-run duration, difficulty for new players and educational effectiveness still need human playtesting.

## Verification

Node 18 or newer is needed for the tests:

```sh
npm test
npm run probe
```

Run the test suite with `npm test`. The suite includes seven continuous journeys with real movement, projectile combat, doors and carried health, including a full run selecting upgrades in all ten receiving halls, plus focused checks for clear travel routes, pickup movement, safe spawns, obstacle steering, consistent collision footprints, seeded layouts, sprite bounds, peaceful passage, scene anchors, endings, overlays, restart/title cleanup, UI escaping, tuning and simultaneous lethal damage. Canvas/audio are mocked in those tests. The separate combat probe drives baseline movement and firing against each boss and reports results; its knowledge of warning geometry makes it an engineering diagnostic, not a human playtest.

The [court-by-court design research](docs/INDIE-DESIGN-RESEARCH.md) records all eleven research assignments, source links and implementation decisions.

For fast changes, start with the [quick-fix guide](docs/QUICK-FIXES.md). See [implementation and validation notes](docs/TEN-COURTS.md) for the module map, source boundaries and verification limits.

## Sources and credits

The class readings by Stephen F. Teiser and the Zhao Tai narrative provide institutional and narrative context. [K. E. Brashier’s annotated A-series](https://people.reed.edu/~brashiek/scrolls/seriesA/01/index.html) supplies the selected court imagery. Optional comparisons are attributed to _Journey to the West_. The in-game source ledger gives detail links and class-reading page locations. Dialogue and boss choreography are authored adaptations, not quotations or canonical battles.

Playable characters combine LPC limb animation with custom pixel costume and head layers based on the selected scroll figures; [artist credits, licenses and sources](assets/lpc/CREDITS.md) are bundled with the assets. The [new room backdrop](assets/environments/README.md) was generated with the built-in image tool and contains no objects on the playable floor. The painted reading-panel portraits use local AI-generated atlases; their prompts and limitations are in [assets/characters/README.md](assets/characters/README.md). The engine retains movement, projectiles, collision helpers, particles and sound from [liyupi/binding-of-isaac-webgame](https://github.com/liyupi/binding-of-isaac-webgame), used under the retained [MIT license](LICENSE). The original engine files and historical reports remain for upstream comparison; `index.html` loads the Ten Courts controller instead of the original `js/main.js`.

### Participating in the courts

Each court now includes a short proceeding: examine evidence, perform waterworks service, witness a departure, hear about family rites and witness release orders, or make a memorial dedication. After the case explanation, approach the marked object or person and press **E**. Follow the next prompt until the account is recorded and the doors open. The journal tracks the results, and the ending recalls the commitments made on your route. See [court proceedings and source map](docs/COURT-PROCEEDINGS.md) for all ten court functions and implementation locations.

The current source-faithfulness revision restores personal examination, service before inspection, deceased relatives, family rites and envoys, the Buddha’s collective deliverance, and the old register’s thirty remaining years after an evil ghost’s premature seizure. Scene-level reading notes distinguish these events from the invented court placement and combat.

The [information audit](docs/INFORMATION-AUDIT.md) records the checked readings, painting captions, corrections and boundaries between source material and game invention.
