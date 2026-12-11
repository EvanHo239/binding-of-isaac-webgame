# Making quick fixes

Run from the repository root with `npm start`, then open http://localhost:8765. Refresh the page after an edit; bump the court script/style query version in `index.html` when a browser retains old files. There is no generated bundle or asset build to update.

## Find the right module

| Change                                                             | Edit                                                                               | Verify                                                                                |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dialogue, a court's theme, named magistrate or source attribution  | Its numbered entry in `js/courts-data.js`; general credits in `js/courts-ui.js`    | Read the scene and its journal entry; keep quotation and authored adaptation distinct |
| Boss health                                                        | The court's `hp` in `courts-data.js`                                               | `npm test`; play that encounter                                                       |
| Player health, damage, speed, firing, recovery or warning duration | `COURT_TUNING` in `js/courts-tuning.js`                                            | `npm test`; HUD automatically uses maximum health                                     |
| Dog/cattle HP or movement                                          | `COURT_ENEMY_TYPES` in `courts-tuning.js`                                          | `npm test`, then `npm run probe`                                                      |
| A court's attack, mobility or assistant                            | `COURT_ENCOUNTERS` in `courts-tuning.js`; named function in `js/courts-attacks.js` | `npm test`; inspect warning/impact alignment in play                                  |
| Enemy counts or room-specific roster                               | `CourtCombat.populate` in `js/courts-combat.js`                                    | Continuous journey tests; inspect room readability                                    |
| Damage, phase changes or enemy movement                            | `CourtCombat`                                                                      | Focused combat regressions and continuous journeys                                    |
| Room layout, door connection or physical obstruction               | `makeCourtPlan` in `js/courts-rooms.js`                                            | Graph tests and actual door navigation in journey tests                               |
| Story scene's required room                                        | `sceneRoom` returned by `makeCourtPlan` in `js/courts-rooms.js`                    | Scene-anchor and journey tests                                                        |
| Shortcut, peaceful resolution, repayment or ending                 | `CourtStory` in `js/courts-story.js`                                               | Shortcut, departure and ending regressions; both full routes                          |
| Background architecture or court motif                             | `CourtArt` in `js/courts-art.js`                                                   | Browser screenshot of the relevant room                                               |
| Character shape/animation                                          | `CourtActors.draw` in `js/courts-actors.js`                                        | Browser screenshot; distinguish magistrate, attendant, hostile and suffering soul     |
| Religious aid, witnesses or final destinations on screen           | `CourtTableaux.draw` in `js/courts-tableaux.js`                                    | Compare the composition with that court's scene and source notes                      |
| Health, attack warnings or minimap                                 | `CourtRenderer` in `js/courts-renderer.js`                                         | Browser play; warnings must match actual damage geometry                              |
| Menus, dialogue panel or journal                                   | `createCourtUI` in `js/courts-ui.js`, `css/courts.css`                             | Browser title/story/pause/journal/outcome checks                                      |
| Keys, input ownership, viewport or frame loop                      | `js/courts-main.js`                                                                | Held movement through doors; pause, focus loss and dialogue interactions              |

Positions and sizes are Canvas pixels in a 900 × 540 view. Timing values use seconds. Health and damage use half-hearts. Player collision, projectile travel and temporary hit protection still come from the upstream `entities.js` and `game.js`; change those only if the fix belongs to that shared behavior.

## Preserve these rules

- Keep named judges and safe witnesses outside the enemy roster. Opponent choreography is an adaptation, not a claim that a source character must be defeated.
- `visited`, `presented`, `departed` and combat resolution mean different things. Opening a dialogue does not clear an encounter.
- Inspection and borrowing bypass ordinary obstacles. Court 6's transfer is the only alternate route around a major encounter. All paths still reach the required story cases.
- Unlocking a shortcut does not heal or advance a court. Committing a valid departure applies recovery once, only if another court remains.
- Capture takes priority over same-frame victory. The original register, examined in a safe hall, determines return to the protagonist's own life. Neighboring rebirth remains a separate destination.
- Drawing functions observe state. Use `CourtStory`, `CourtCombat` and `CourtGame` for mutations; use `onChange` to refresh panels. Avoid adding a second copy of state in the UI.

Rooms declare `interactive` once, when the map is built. Story and art read that flag rather than maintaining separate lists of safe room kinds. The plan also exposes `sceneRoom` and `exitRoom`. Use `CourtCombat.clearAttacks()` or `clearEncounter()` when clearing attacks or all encounter state; use `CourtGame.returnToTitle()` for menu transitions.

UI edits belong in the named `title`, `story`, `pause`, `journal`, `passages`, `outcome`, `courtCard`, `roomLabel` or `sourceEntry` function. Passage descriptions read `door.blockedReason` from `CourtGame.doorBlockReason`; change authorization and its explanation together there. Keep authored text escaped before inserting it into markup.

## Check a change

Run `npm test` for regressions and complete journey checks. `npm run probe` is an optional combat diagnostic: a bot's capture is reported, not hidden, and is not automatically a game defect. Neither tool measures human understanding or enjoyment.

For visual/input changes, reload the browser and inspect the affected court and panel. The read-only `window.tenCourts.snapshot()` helps diagnose state without changing it. Reproduce a bug with a focused regression when possible, then fix the responsible module. Keep this guide and the [implementation notes](TEN-COURTS.md) current if a module's responsibility changes.

HUD placement must remain outside the playable interior (x=60–840, y=60–480). Keep boss information in the header, map in the left margin, and notices in the footer so wall-positioned players and warnings stay visible.

Motion preferences enter in `courts-main.js`; `CourtRenderer.reducedMotion` and `motionTime` control decorative rendering only. Use the real simulation clock for hazards. Whole-room slides belong in the renderer, never in an input-blocking transition state. Actor, projectile and warning positions move together in presentation; the HUD stays fixed. `createCourtUI.keepFocus` wraps Tab through visible controls (including summaries, excluding collapsed links); preserve native arrow/space scrolling. Sticky journal materials and preference fallbacks live in `css/courts.css`.

For this presentation pass, edit arrival explanations and short lesson hints in `courts-guides.js`; the later witnessed case remains in `courts-data.js`. `CourtStory.introduceCourt` owns the guide-to-case handoff. `introduced` must never substitute for `presented`. Playable frame selection, clothing layers and implements live in `courts-animation.js`; room materials in `courts-backdrop.js`; relief art in `courts-scenery.js`. `courts-boss-art.js` also draws painted reading-panel portraits and the loading fallback. `CourtPlayer` owns the short casting pulse and traveled-distance walk phase. Keep renderer recoil/defeat echoes outside collision and room completion. Run `test/polish.test.cjs` for these boundaries, followed by complete journeys when cadence or attack geometry changes.


### Rewrite explanations or replace character art

- `js/courts-guides.js`: setting, character inspiration, tactics and HUD hint for each court. Use concrete sentences and `\n\n` between paragraphs; explain unfamiliar objects before discussing their meaning.
- `js/courts-data.js`: required case and optional scene text. `js/courts-story.js`: assistance conversations and ending. Keep source attribution and invented plot events distinct.
- `assets/characters/README.md`: exact atlas layout, generation prompts and limitations. `js/courts-sprites.js`: shared loader/crop/pose behavior. `js/courts-actors.js` and `js/courts-boss-art.js`: role mapping and draw sizes.
- `js/courts-ui.js` / `css/courts.css`: guide, narrative and journal layouts. Keep reading areas separate from fixed navigation. `refreshPortrait()` must never call `render()` or rebuild the DOM after image loading.


### Seeded runs, items and pixel art

- `js/courts-run.js`: seeds the room layouts and encounters. Upgrades now appear automatically after each court’s introduction through `CourtLoot.offerAtArrival()`, before its opening case. Every court, including Court 9, offers one free choice; no extra supply rooms are attached. Preserve Court 3's lower inspection door.
- `js/courts-loot.js`: twelve item definitions, offer selection, costs, claim-once ownership, pickup rewards and pedestal drawing. Item `context` explains the object; the combat effect is an invention. Never award loot for a peaceful resolution.
- `js/courts-animation.js`: LPC body/animal loading and frame selection. `courts-costumes.js` owns source-based costume profiles and the low-resolution frame cache. Motion must never alter collision or attack timers. `assets/lpc/CREDITS.md` records all licenses; keep attribution with asset replacements.
- `js/courts-backdrop.js`: finite chamber image, closed wall openings, court palette and cache invalidation on late image loading. Do not randomize pixels each frame.
- `test/run.test.cjs`: seeds, inventory, frame bounds and background cache. `test/journey.test.cjs`: continuous travel with all ten arrival upgrades and a carried build. Use these when changing the run loop.

- `js/courts-geometry.js`: collision separation and pursuer steering. Court props set `collisionRadius`; keep their drawn base and body/projectile footprints consistent. `test/geometry.test.cjs` verifies clear center routes, nonblocking supplies, overlap recovery and obstacle navigation.
- `room.speaker` in `courts-rooms.js`: the shared visual/interaction anchor. `CourtStory.nearSpeaker()` owns the 96-pixel speaking range, shared by dialogue and its prompt. Keep dialogue tables outside the central cross-route and update tests to approach the actual speaker.

## Court proceedings

For the purpose and action in each court, edit `courts-proceedings-data.js`; for state, proximity and ending recall, edit `courts-proceedings.js`; for the case objects and completion markers, edit `courts-proceedings-art.js`. The case room remains closed until the proceeding finishes. Keep the actions separate from combat rewards and preserve the roles of magistrates, clerks, relatives and intermediaries. [Source and component map](COURT-PROCEEDINGS.md).

## Readings and religious scenes

`courts-reading-scenes.js` draws the waterworks, suffering relatives and the separate forms of religious assistance. Stage changes use named `event` values in the proceeding data (`familyRites`, `releaseOrders`, `collectiveRelease`), read via `hasEvent`; do not equate a witnessed rite with a boss defeat. The cylinder belongs to the side hall. Do not restore the superseded merchant-petition rescue or identify the three release recipients as Zhao’s relatives. Source notes are retained by `CourtStory.showScene` and displayed by the UI.

### Introduction and journal checks

Arrival guides show four pages: the full setting from `COURT_GUIDES.meaning`, the proceeding purpose and task, character/boss inspiration, and play instructions. Keep introductory case titles distinct from action titles: the journal deduplicates entries by court and title. `test/proceedings.test.cjs` checks that every completed action survives in the journal exactly once. Short-route dialogue must not assume the player visited skipped courts.

### Writing for first-time players

Assume the player has not read the class texts. Introduce a person with their role, explain unfamiliar terms where they first matter, and name the visible object before discussing its meaning. Each required scene should make clear what happened, why it matters, and where to go next. Keep action prompts short and concrete. Use the source/adaptation disclosure for scholarly qualifications; retain distinctions between families, envoys, the Buddha, judges and combat opponents. Check the abbreviated route independently so it does not assume earlier encounters. Upgrades last for one run; borrowed passage is repaid in the ending, not from inventory.

The introductions, case text and action text serve different purposes: orient the player, describe the situation, then show the action and result. Avoid repeating the same explanation in all three. Existing transcript tests check that unique action titles remain available in the journal.

### Source links and animal encounters

`COURT_REFERENCES` in `courts-data.js` is shared by arrival disclosures, retained guide transcripts and the journal’s source ledger. `CourtStory.showScene` retains `references`; `courts-ui.js` renders links with one escaping helper. Optional conversations can set `optionalBasis` when their textual source differs from the required proceeding. Keep new source qualifiers with both the live scene and the journal.

`CourtCombat.populate` records `room.animalOnly` from the original encounter. `CourtLoot.reward` uses that flag; do not classify the remaining enemies at clearance because earlier defeats have already been removed. Dog/cattle types represent animals; ox/horse types represent Ox Head/Horse Face officials. The regressions in `test/run.test.cjs` verify animal-only rooms across seeds, preserve warden supplies, and check mixed encounters in both defeat orders.

### Speaker identities and endings

`courts-tableaux.js` draws receiving-hall speakers as magistrates; the arrival-only fallback in `CourtStory.interact` names the same king. Optional clerks in Courts 2 and 9 use the record-keeper appearance. The presentation regression checks actual drawing roles/labels against the dialogue reached through proximity.

Long ending text lives in the keyboard-focusable `.ending-reading` region. The heading and restart/journal buttons stay outside that scrolling region. When changing return-account text, inspect the full route with all three additional recollections and check the captured/practice outcomes too.

### Writing without repeating the briefing

Give each text layer one job: `meaning` establishes why the court matters; `scene` introduces the encounter; `purpose` directs the player to its stations; each step’s `text` narrates the result. Keep key distinctions in the story, but put detailed source qualifications in `source`/`adaptation`. Do not make every layer repeat the entire lesson. `returnAccount()` uses paragraph breaks between the shared ending and commitments actually encountered; the outcome UI renders them with the existing escaped paragraph helper.

The guide’s task page uses `purpose` plus the shared interaction controls; do not append a second prose list of the same actions. `inspiration` identifies visible characters, their roles and the painting features behind them. `aftermath` explains the completed encounter and onward options without suggesting that a boss defeat settles a prisoner’s judgment. Keep shortcuts explicit about the rooms they bypass and any remaining guard.

For courts whose encounter is beyond the receiving hall, `introduceCourt()` names `plan.sceneRoom.title` before giving directions inside that room. Check travel and completed-case dialogue both before and after boss clearance. Only recorded scenes should promise a rereadable transcript. Introduce the afterlife process and each source’s role before relying on their vocabulary; preserve visible transitions when assembled episodes could otherwise look contradictory, especially after Court 6’s wider release.

`CourtStory.showScene()` presents ordinary narrative paragraphs as consecutive pages while saving the original complete text in the journal. Keep the four guide sections and choice terms grouped: splitting a choice offer can hide its consequences. Completion still occurs only after the last page or an intentional Skip. Story dialogs grow with their content; `refreshReadingHint()` identifies remaining scrollable text, including expanded source notes. Journal entries are expandable, newest first, without changing the underlying chronological record.

### Walking to the next court

`CourtStory.canExitHere()` owns departure requirements. `CourtGame.getDoor("down")` exposes an ONWARD doorway in the departure room’s unused south wall when those requirements are met. It is separate from the room graph: walking through it calls `CourtStory.depart()` via the shared wall collision and door traversal code. E is only for interactions. Court 6’s authorized escort uses the same doorway; Court 10 still ends with the original lifespan register. `CourtBackdrop` invalidates its cached wall when the doorway opens. The continuous journey tests leave each court through actual movement.

For factual edits, use [the information audit](INFORMATION-AUDIT.md) and check the exact image caption, not just the court’s general theme. Court 8’s killing-oxen caption labels the mortar and pestle; the cattle pit is a different scene. The cylinder illustrates living descendants helping the dead. Taizong’s altered reign-year record is a separate story from Zhao Tai’s unchanged register.
