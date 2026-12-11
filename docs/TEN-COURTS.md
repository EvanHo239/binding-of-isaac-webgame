# Ten Courts implementation

**Current source-fidelity revision:** personal examination, waterworks service before inspection, suffering relatives, family rites and official release orders, the Buddha’s deliverance, and the corrected old-register ending supersede the earlier invented merchant-petition chain. See [current proceedings and sources](COURT-PROCEEDINGS.md). Earlier dated entries below remain development history.

## Current upgrade availability — December 11

Each court automatically offers two free power-ups after its introduction and before exploration. Choose one to keep for the run, or explicitly continue without an upgrade. Court 9 follows the same rule. Supply rooms and the paid shop have been removed. A full journey can collect ten upgrades, the short story route three, and the practice route one. This supersedes the earlier four-upgrade limit and separate upgrade rooms. Returning to the lobby does not repeat the choice, and upgrades reset on restart. See [the quick-fix guide](QUICK-FIXES.md) for ownership and checks.

## Art, collision and reward revision — December 10 (historical snapshot)

Playable figures now combine eight-frame LPC limb movement with cached custom pixel clothing and heads in `courts-costumes.js`. The source mapping includes the blue-robed beadle and warrant (Court 1), bare-chested Wuchang and scarf (Court 2), red/green executioner (Court 3), ochre-capped steelyard operator (Court 4), tiger-wrap pole bearer (Court 5), headbanded hammer operator (Court 6), bird-headed armored attendant (Court 7), pestle operator (Court 8), fan-bearing pillar attendant (Court 9) and banner director (Court 10). Magistrates have court robes, beards and headgear; Ox Head and Horse Face have full animal heads and lamellar armor. These are stylized interpretations, not exact historical reconstructions. Painted portraits remain in reading panels. Sources and interpretation limits are in [INDIE-DESIGN-RESEARCH.md](INDIE-DESIGN-RESEARCH.md).

`courts-animation.js` loads only five LPC body animation sheets and three animal sheets. `courts-costumes.js` builds and caches low-resolution costume frames with directional heads, eight-step hems, cast/attack sleeves and implements. Rendering never changes collision anchors. Sprite placement aligns the torso with the combat coordinate so the head remains visible at the north wall. Cached frames include space for rotated weapons and defeat poses. LPC attribution and the adaptation license are in `assets/lpc/CREDITS.md`.

`courts-backdrop.js` uses one finite generated chamber image with a quiet stone floor and Chinese architectural detail at the perimeter. It closes unused openings using the same wall material, adds subtle court palettes and mounts apparatus reliefs on the walls. It no longer repeats LPC tiles, paints large machinery in the walkable center or places a carpet under a doorway. The exact image-generation prompt and asset provenance are in [assets/environments/README.md](../assets/environments/README.md). Common dialogue tables now sit to the side; `room.speaker` supplies both their visual position and interaction anchor.

The full itinerary offers **at most four permanent upgrades**: one supply choice in Courts **1, 4 and 7**, plus one three-coin purchase in Court **9**. Each choice takes one of two offers. The twelve-item pool remains varied, but challenge reward rooms and their central rocks are removed. Supply markers are flat and noncolliding. Room clears may drop small health/coin pickups; these never open a menu or obstruct movement. Optional branch location, formations and offers remain seeded. Builds reset on a new run.

`courts-geometry.js` owns obstacle separation and local enemy steering. Every court prop sets an explicit `collisionRadius` shared by bodies and both projectile types; the upstream projectile adapter preserves its original radii for non-court objects. Blade roots are smaller, placed away from center routes and drawn on an outlined footprint. Enemy creation resolves overlaps before presentation; exact-center overlaps have a deterministic escape direction. Enemy separation is followed by confinement so it cannot push another body into a prop. Central door approaches, supply markers and pickup locations remain clear.

Current verification: **59 tests**, including six continuous journeys, 200 seeded court graphs, route-width checks, movement through pickup positions, exact-center overlap recovery, obstacle steering and projectile footprint checks. The full exploration driver visits all four upgrade rooms using real doors and ends with exactly four acquired items. Seed 12345 completes it in 414.3 simulated active seconds with 10 health; the baseline full route takes 499.1 seconds with 3 health. These are engineering diagnostics, not human playtimes or proof of final balance. Mobile input and run persistence remain unimplemented.

The dated sections below preserve earlier work; this section supersedes their old statements about thirty optional rooms, LPC environment tiles and generic layered character art.

## Entry point and boundaries

`index.html` is the module manifest: it loads the original engine, then the court modules, and finally `courts-main.js`. No build step, runtime dependency or bundler is required. The Node harness reads the same manifest so a forgotten script cannot silently pass tests.

`CourtGame` extends the upstream `Game`, reusing player movement/fire, projectile collision, particles, audio and door checks. It composes `CourtStory`, `CourtCombat`, `CourtLoot` and `CourtRenderer`. Modules receive the run instance explicitly; UI state changes go through `onChange`. The original bootstrap is not loaded, so its debug controls and Isaac content pools are not reachable through the game UI.

| File                      | Responsibility                                                                 |
| ------------------------- | ------------------------------------------------------------------------------ |
| `js/courts-data.js`       | Ten sourced court records, cases, source links, boss HP and three itineraries  |
| `js/courts-tuning.js`     | Player/enemy balance, warning/recovery timing and court encounter assignments  |
| `js/courts-attacks.js`    | Named warning/attack patterns, one function per pattern                        |
| `js/courts-rooms.js`      | Cardinal templates, story/exit anchors, interactive room roles and terrain     |
| `js/courts-run.js` | Seeded branches, mirrored routes, formations and room seeds |
| `js/courts-loot.js` | Item definitions, offers, shops, pickups and inventory effects |
| `js/courts-animation.js` | LPC body/animal loading and directional frame selection |
| `js/courts-costumes.js` | Source-based costume profiles, pixel drawing and frame cache |
| `js/courts-geometry.js` | Shared solid footprints, overlap recovery and obstacle steering |
| `js/courts-backdrop.js` | Finite tile backgrounds, palettes and cache |
| `js/courts-game.js`       | Run initialization, rooms, doors, overlays and ordered simulation steps        |
| `js/courts-story.js`      | Dialogue, assistance, obligations, departure and endings                       |
| `js/courts-combat.js`     | Spawning, movement, damage, hazards, phases and encounter cleanup              |
| `js/courts-renderer.js`   | Canvas frame, hazards, projectiles, HUD and minimap                            |
| `js/courts-art.js`        | Shared drawing primitives, architecture, court motifs and strike illustrations |
| `js/courts-actors.js`     | Character silhouettes and animation                                            |
| `js/courts-tableaux.js`   | Noncombat narrative scenes and recipient relationships                         |
| `js/courts-ui.js`         | Title, dialogue, pause, journal, sources and outcome panels                    |
| `js/courts-main.js`       | Browser bootstrap, keyboard ownership, viewport fitting and frame loop         |
| `css/courts.css`          | Responsive framing, parchment panels and journal                               |
| `test/courts-harness.cjs` | Production manifest loader with mocked Canvas/audio                            |
| `test/courts.test.cjs`    | Focused state, combat, tuning and regression checks                            |
| `test/ui.test.cjs`        | UI content, escaping, actions, overlays, outcomes and browser key ownership    |
| `test/journey.test.cjs`   | Continuous movement/combat journeys through all three modes                    |
| `test/combat-bot.cjs`     | Test-only movement/fire policy; never writes game state                        |
| `test/combat-probe.cjs`   | Isolated encounter diagnostics, including deliberately stationary players      |

See [the quick-fix guide](QUICK-FIXES.md) for specific change locations and checks. New source material belongs in data and source notes; new attacks belong in the attack module. Neither should require rewriting the controller.

## State contracts

A room's `resolution` is `noncombat`, `unresolved`, `combat` or `peaceful`. Safe rooms never emit combat credit. `presented`, `visited` and `departed` are separate sets. Each required case has one core room; speaking elsewhere cannot present it early.

Doors require a resolved room, any local story condition and the connection's authorization. Inspection bypasses two ordinary guard rooms. Borrowing peacefully resolves the road and opens its corridor. Both still require their court's boss. Only Court 6's authorized transfer can substitute for its major encounter, and unlocking it does not commit departure.

Departure requires a living player and a fresh interaction at the exit. If another court remains, it restores two health units once. The standalone `[4]` mode ends without healing or invoking the full ending. The showcase `[4,6,10]` and full itinerary conclude through Court 10's safe disposition; repayment is recorded there if borrowing occurred.

Damage resolves before room-clear or victory. A same-frame lethal hit cannot be overridden by a boss defeat. Encounter completion removes its attacks and assistants. A half-health phase transition cancels both warnings and any associated committed charge. Defeated assistants are removed after the room-clear decision, keeping long encounters bounded without losing completion credit.

Only the top overlay owns input. Closing a journal over pause or dialogue returns to that state. Focus loss suspends play. Ordinary door transitions preserve held movement, while scene/overlay transitions clear stale input. New runs reset transition snapshots and pending scenes. The journal remains available after outcomes.

## Artwork and source roles

Court motifs are mirror, records, gates, scales, blades, treadle hammer, cauldron, mortar/pestle, heated pillars and dispatch banners. Original silhouettes distinguish the protagonist, guards, wardens, Wuchang, Horse Face, Ox Head, attacking dogs/cattle, magistrates, clerks, religious participants and suffering souls. The issued transport horse is a separate quadruped illustration.

Court 4's merchant is separate from the hostile passage mechanism. Court 5 shows a favorable procession. Court 6 shows relatives, intermediary, cylinder recipients and the merchant's separate relief; its hammer is a different apparatus. A peaceful Court 8 road retains noncombat spirits with food. Court 9 shows a daughter and memorial image. Court 10 visually separates new birth from return, then shows reunion.

The selected A-series arrangement is not a universal map of hells. The game's connecting story, major-opponent roles, damage and attacks are explicit inventions. The journal links individual motifs and identifies class-reading pages. No source paintings are bundled as game textures.

## Validation and limits

`npm test` passes **39 tests**: 24 existing regressions, six presentation/mechanics regressions, four UI/input checks and five continuous journeys. The focused suite checks all ten graph sizes/connectivity, scene anchors, peaceful re-entry, conditional shortcuts, once-only recovery, terminal modes, retained transcripts, overlays, restart state, baseline projectiles, phase/death ordering, tuning propagation, assistant cleanup and targeted attacks at every playable wall. Panel checks cover escaped story text, borrowing choices, journal states and the three distinct outcome panels. A title-return regression verifies pending scenes and combat are disposed before starting another mode. The browser bootstrap test exercises the actual key handler: gameplay suppresses scrolling, while journal/credits permit native Arrow and Space behavior.

The journey driver walks through actual doors and fires actual projectiles. It never teleports, force-clears a room, changes health or enables invulnerability. Eight starting health units carry forward, with only the normal two-unit departure recovery. Story advancement and choices use the same actions as the interface. Both full routes present and depart all ten courts; the assisted route additionally verifies Court 3's skipped guards, Court 6's bypass, Court 8's peaceful road and repayment at return.

| Diagnostic journey | Active simulated seconds | Health remaining |
| ------------------ | -----------------------: | ---------------: |
| Court 4 demo       |                     50.6 |                8 |
| Showcase, normal   |                    147.1 |                6 |
| Showcase, assisted |                    117.5 |                6 |
| Full, normal       |                    520.7 |                6 |
| Full, assisted     |                    427.8 |                4 |

These are deterministic engineering checks, not human completion times: the driver skips reading time and plans from visible hazards. Canvas/audio are mocked. The separate `npm run probe` starts bosses in isolation and reports success or capture rather than asserting that every strategy must survive. Its current bot clears all ten from its artificial start. It holds each movement decision for 100 ms so acceleration produces a real dodge rather than frame-by-frame direction oscillation. Difficulty depends on approach and positioning. Stationary probes also confirm dangerous central lanes and closing pursuers.

Live browser checks cover the title, story panels, ten-card journal, source links, input, room transition continuity and runtime console. After the module split, the browser was reloaded and title → full journey → case → journal → play was rechecked with no console errors. A browser input-driven smoke run cleared the first lesson with eight health remaining and entered the next combat room. A rendered contact sheet was inspected for all ten court scenes; punishment motifs were moved away from rescue and memorial tableaux to avoid implying the wrong source relationship. Full live-browser completion is not claimed. No production deployment or remote Git push is part of this implementation pass.

Remaining validation is human-facing: run the whole itinerary with new players, time combat/travel/reading separately, check whether they understand agency and destinations, and tune density and warnings from observed failures. The current graphs are fixed rather than procedurally rearranged. The art combines AI-generated character illustrations with procedural Canvas scenery. It is a stylized adaptation, not a historically exact reconstruction of costumes or scroll composition. Mobile controls, persistence and an item-build system remain outside this implementation.

## Structured review follow-up

The closeout review identified a safe-edge exploit: hazard clamping stopped 30 pixels inside the physical room bounds. Court 4 could be cleared from the bottom wall without damage. Hazards now use the same interior bounds as body collision; a regression verifies that targeted weights reach stationary players at all four walls. Complete journeys and isolated encounter probes were rerun after this change.

## Code quality audit

The audit covered the active court modules, CSS, script manifest, tests and their inherited player/projectile/collision interfaces. Source content, layouts, visual motifs and gameplay tuning were preserved. The original engine's unused content remains for upstream comparison.

- Map construction now owns the required scene and exit references and the `interactive` room flag. Story, doors and art share that metadata.
- Combat owns hazard damage and the shared `clearAttacks` / `clearEncounter` operations. The controller still determines simulation order: movement, enemies, projectiles, hazards, death, room completion, doors.
- `presentCase` owns scene presentation credit; `presentPendingScene` consumes queued scenes once. `returnToTitle` owns menu cleanup instead of the DOM event handler assigning game fields.
- Enemy selection uses explicit conditions and combat variables name their purpose. Named UI functions replace nested single-line templates, with consistent data escaping. Canvas coordinates remain local to their illustrations rather than becoming an unnecessary global configuration system.
- All five continuous journeys retain their pre-cleanup completion time and health totals. Browser checks cover credits, full-run introduction, journal over pause, returning to pause, and title cleanup with no console errors.

The runtime keeps the fork's classic-script model: `index.html` controls load order and modules receive the run explicitly. No dependency container, event bus or build framework was added. Tests share the production manifest; actual browser input and rendering still require browser checks.

The structured audit also found that global gameplay key suppression prevented native scrolling and disclosure activation in the journal and credits. Suppression and held movement now apply only when gameplay owns input; scrollable panels receive focus when opened. Live browser verification confirmed Arrow Down moves journal scroll position from 0 to 40 and Space opens a focused source disclosure.

## Presentation and route refinement — December 9

The journal now leads with the current court's existing title, theme, source fact and memorial observance. It lists compass directions and the actual passage permissions before transcripts; the ten-court map and room roster remain available in a collapsible section. Borrowing status appears only after reaching Court 8 or accepting an obligation. “Case recorded” is a presentation label; the separate `presented` state contract is unchanged. No new source claims or combat tuning were introduced.

`CourtGame.doorBlockReason` supplies both door availability and journal explanations. It distinguishes unresolved combat, an unheard core case, missing transport papers and the borrowing requirement. Escape dismisses the top overlay, returns from credits to title, or toggles pause when no overlay is open.

Boss health is drawn in the header, the minimap in the left margin, and notices in the footer. None covers the playable interior, including wall positions. The HUD also reports whether sound is on or muted. A regression records HUD rectangles on all ten courts to verify this boundary. Live browser inspection covered the new journal, Escape dismissal and an isolated rendered Court 4 encounter with the player at the bottom wall. The preview was removed after inspection.

All five continuous journeys retain their previous simulated time and health results. UI checks cover court context, changed passage requirements after inspection/borrowing, native scrolling and Escape through journal/pause/story layers.

## Motion and interface refinement

Room transitions are presentation only. `goThrough` enters play and presents any required case immediately; it no longer waits for a slide before accepting movement or fire. A 300 ms, low-opacity dissolve draws the previous architecture beneath current actors, projectiles and warnings. Pause freezes the dissolve along with play. Entry protection and combat timing retain their existing tuning.

`CourtRenderer.reducedMotion` follows the live system media preference from `courts-main.js`. Its `motionTime` supplies decorative clocks to architecture and tableaux. Reduced motion uses static scenery/poses and no particles, hit flashes or room blend; attack geometry, warning progress, projectile movement and combat timing are unchanged. A steady ring replaces the protagonist's rapid invulnerability blink in both modes. Do not use `motionTime` for simulation.

The UI keeps focus in the visible panel, focuses a useful control on opening and preserves the current action while advancing dialogue. The journal header remains visible while scrolling. Parchment surfaces, system UI typography, larger controls, immediate press feedback, static court lighting and illuminated open doorways strengthen hierarchy without changing narrative roles. CSS provides reduced-transparency and increased-contrast treatments; long panels and title content can scroll as text grows.

New regressions verify movement/fire during a room blend, immediate mandatory scenes and identical combat outcomes with reduced motion. Browser checks verified title/story/journal layouts, a sticky close control at the end of the journal, Tab wrapping with closed disclosures, 125% journal text sizing and an empty runtime console. Hidden-tab compositor animations were explicitly finished for settled screenshots. Complete journeys still finish with the recorded health and active simulated times above. Human gameplay and accessibility testing remain valuable; these checks do not substitute for either.

## Court-by-court indie presentation pass

See [the research record](INDIE-DESIGN-RESEARCH.md) for ten individual court audits, a separate gameplay audit, direct source links and the source/invention boundary. New focused modules are `courts-guides.js` (30 arrival pages), `courts-player.js` (cast/walk feedback and precise cadence), `courts-boss-art.js` (distinct opponent silhouettes) and `courts-scenery.js` (floor, reliefs and blade-root art). All are loaded by the same production manifest used by tests.

The `introduced` set is independent of case credit. Entering a court queues its guide before any arrival case; courts with later core scenes keep those anchors. Guides are retained in the journal. Skipping a guide still proceeds to a required arrival case, and backtracking never forces the briefing again. Existing source-role and ending contracts are unchanged.

Current player damage is 2.45 at four shots/second (9.8 nominal DPS). Movement still uses the upstream normalized acceleration. Walking poses use traveled speed, aiming uses `headDir`, and casting has a short pulse at the actual projectile origin. Recoil and expiring defeat echoes affect drawing only. Court 2 alternates sweep axes in phase two; Court 5 now uses rising blade lanes/crosses; Court 6 and Court 8 snapshot targeted hammer/pestle strips, including at arena edges. Warnings stay fixed once created and retain a one-second lead. New tests cover these contracts, arrival credit, shot cadence, stop/diagonal/facing behavior and cosmetic feedback isolation.

The journey navigator now tolerates a backward door crossing after an encounter clears. This corrects a test-driver assumption; it does not teleport the player or change game navigation. The table above reflects the current cadence and attack patterns. Earlier refinement notes document their respective historical checks.


The final review caught a partial-cross scheduling case when an assistant already occupied one of the two hazard slots. Court 5 now waits for capacity for both lanes before consuming its attack step or cooldown. A regression exercises the overlapping assistant and verifies the subsequent cross starts both warnings together.


## Writing and interface revision

`courts-guides.js` holds thirty plain-language explanation pages: setting, characters/boss and how to play for each court. `courts-data.js` holds the concrete case accounts and optional observations. `courts-story.js` owns the shortcut conversations and final record examination. The invented prologue explains why an unresolved arrival faces hostile guards; the ending explicitly distinguishes return to an existing body from another soul’s new birth.

Guide panels pair a large opponent illustration with section labels. The reading area scrolls independently; Back/Skip and Next remain visible. Ordinary scenes use the same navigation order. Back changes only the current page and cannot complete a case or grant passage credit. The journal preserves paragraph breaks and retains all explanation pages. Health is shown as a numerical current/maximum value.

`courts-sprites.js` owns three local transparent atlases, equal-cell cropping, movement/strike feedback and loading. `courts-actors.js` maps ordinary roles to cells; `courts-boss-art.js` maps court bosses. Code-drawn art remains available while loading or if an asset fails. Image completion redraws only an existing guide portrait, so it cannot reset focus, scroll position or the credits panel. See [asset layouts and prompts](../assets/characters/README.md) before replacing an illustration. Portraits and character poses are visual only; combat dimensions remain in tuning and combat modules.


## December 10 closeout corrections

The exploration journey caught an optional shop attached after Court 10's ending trigger; reward branches now exclude exit rooms. Structured review then found that the last unowned item could disappear from the offer pool, cached shop offers could charge for duplicate nonstacking abilities, and the dog's horizontal sprite rows were reversed. The pool retains its last unowned item, stale offers refresh on return, claims reject duplicate abilities before spending coins, and horizontal rows now match the visible sheet. Focused regressions cover each case alongside the six continuous journeys.


## Follow-up review checks

The review found a missing speaker guard when pressing E far from a supply display, plus costume cache/arena clipping. Supply rooms now return safely when no dialogue speaker exists. Costume frames reserve room for rotated implements and defeat poses; live silhouettes use torso-based anchors and bounded scale. `test/browser-art-check.js` checks actual alpha pixels across every directional pose in a real browser, including cache borders and legal north/south positions. It is a diagnostic script, not part of the game manifest. The keyboard smoke check walked into a supply room, chose an upgrade and moved away without a block or automatic menu.

## Court proceedings revision · December 10

The ten courts now require a short spatial interaction after the case account. Reading exposition alone no longer opens the case-room doors. Evidence, inspection authorization, victims’ accounts, sponsored rites, remembrance and disposition receive separate actions and visible results. The merchant’s relief follows delivery of his family’s petition; the favorable procession visibly leaves; memorial commitments return in the ending. The cylinder ceremony remains distinct from the merchant’s case. See [the proceedings source map and module guide](COURT-PROCEEDINGS.md).

## Faithfulness to the supplied readings · December 10

The donor-motive case and merchant-petition rescue have been replaced with episodes from the supplied Zhao Tai reading. Three recipients leave by official order after their families’ Buddhist rites; the Buddha’s broader deliverance has separate agency and a visible scene. A separate side hall preserves the A-series cylinder. Inspection transport requires both waterworks service and appointment. Court 5 includes deceased relatives without assuming that later release orders name them. Court 10 restores the question of precepts and past wrongs, thirty years remaining, an evil ghost’s premature seizure, and household Buddhist practice after return. Each proceeding has a reading/adaptation disclosure. The combat route remains an explicit game invention.
