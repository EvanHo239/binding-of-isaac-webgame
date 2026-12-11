# Court proceedings: the readings and the playable adaptation

The current version restores the sequence and religious agency of the supplied **Zhao Tai** reading within the **Ten Kings** framework discussed by **Teiser**. This is still a composite: Zhao Tai does not fight through ten numbered courts. The invented visitor, court placement, room battles, one upgrade choice per court, and shortcuts are game adaptations. The later A-series paintings supply court-specific imagery rather than an authoritative jurisdiction for every court.

Each proceeding has a **Reading & adaptation** disclosure in its scene. The journal preserves that attribution with the transcript. Stage labels name the game's selected focus; they are not a universal doctrinal sequence.

## What happens in each court

| Court | Current proceeding | Reading or image basis; adaptation boundary |
| --- | --- | --- |
| 1 · Qin Guang | Examine the mirror; answer for your own life, including the claim of neither doing evil nor good. | Zhao Tai, printed pp. 133–134: truthful examination against records. [A-series mirror](https://people.reed.edu/~brashiek/scrolls/seriesA/01/index.html). Court placement, dialogue and the merchant image are adaptations. |
| 2 · Chu Jiang | Read the conduct account and hear the teaching on precepts and compassionate giving. | Zhao Tai, printed pp. 133–134; [A-series records and intentions](https://people.reed.edu/~brashiek/scrolls/seriesA/02/index.html). This replaces the invented donor-motive case. |
| 3 · Song Di | Direct riverbank work as Inspector of Waterworks, reflect on failure to do good, then receive the supervisory appointment. Only then can the transport attendant provide papers and a horse. | Zhao Tai, printed p. 134: extended waterworks service, promotion and horse. A brief interaction represents the labor. The numbered court and two-room shortcut are invented. |
| 4 · Wu Guan | Compare false measures and record the customer's loss. | [A-series false measures](https://people.reed.edu/~brashiek/scrolls/seriesA/04/index.html). Merchant dialogue, customer and bowl construction are invented. **No later rescue of this merchant is claimed.** |
| 5 · Yama | Encounter deceased parents and a younger brother among the sufferers; separately witness the favorable procession. | Zhao Tai, printed p. 134; [A-series procession](https://people.reed.edu/~brashiek/scrolls/seriesA/05/A05b.html) and [knife landscape](https://people.reed.edu/~brashiek/scrolls/seriesA/05/A05d.html). The text does not explicitly identify the three later release recipients as Zhao's relatives. An optional account explains Dizang's advocacy from Teiser, printed p. 6. |
| 6 · Bian Cheng | Hear the envoys’ report of families’ rites and orders for three recipients, then witness the Buddha's wider deliverance. | Zhao Tai, printed pp. 134–135. The main hall replaces the invented merchant-petition rescue. The [A-series cylinder](https://people.reed.edu/~brashiek/scrolls/seriesA/06/index.html) is separately shown in the ritual side hall. |
| 7 · King of Mount Tai | Look toward surviving household members; record an unsupported soul and a future pledge. | [A-series terrace](https://people.reed.edu/~brashiek/scrolls/seriesA/07/index.html); Zhao Tai, printed pp. 132–133: retained warmth/flexibility and the body's preservation. The unsupported soul and pledge are invented extensions. The household here is distinct from deceased relatives encountered earlier. |
| 8 · Ping Deng | Read the mortar-and-pestle caption and distinguish the dog and cattle punishments, then inspect a separate transformation register with examples from Zhao Tai’s City of Receiving Transformation. | [A-series mortar-and-pestle inscription](https://people.reed.edu/~brashiek/scrolls/seriesA/08/A08e.html); Zhao Tai, printed pp. 135–136. Hungry-spirit borrowing remains an explicitly separate Journey to the West comparison. |
| 9 · Du Shi | Record a living daughter’s dedication for her dead father from a clerk’s report. A bordered living-world inset shows the religious commission; the daughter is not a visitor in hell. | Teiser, printed p. 7; [A-series memorial context](https://people.reed.edu/~brashiek/scrolls/seriesA/09/index.html). The daughter and father are fictional illustrations. Commissioning the image is religious practice, not only preserving a memory. |
| 10 · Wheel-turning King | Distinguish new birth from return; ask about diligent practice and removal of past wrongs, and consider the peaceful ghost city for those who did neither good nor evil; reach the old register. | Zhao Tai, printed pp. 136–137; [A-series dispatch](https://people.reed.edu/~brashiek/scrolls/seriesA/10/A10f.html). The register records **thirty years remaining** and attributes the premature death to **an evil ghost**. It is consulted, not altered. |

## Religious agency and destinations

In Zhao Tai, families hang streamers and canopies, burn incense, recite the Lotus Sutra and undertake vows on behalf of the dead. Two envoys carry orders to prison officials, and three recipients leave in ordinary clothing for the **House of Good Fortune**. The reading does not identify them as our merchant or explicitly as Zhao's relatives. Zhao learns of the families’ rites through the envoys; the game’s temple inset illustrates that report. The player witnesses the release orders; delivering a paper is no longer treated as the cause of religious relief.

A subsequent scene gives the **Buddha** the agency of collective deliverance. The account describes nineteen thousand emerging and the hells in that scene becoming empty, followed by ten people ascending toward heaven. The game stages a small representative group and opened prison gates. The guards in the separate invented combat passage are not those released prisoners; this scene neither kills enemies nor grants boss credit, loot or a combat power.

The later painting's **cylinder ceremony** has its own recipients and heavenly-rebirth function. It appears in the optional ritual hall beside the separately adapted onward-escort route. That ceremony, the House of Good Fortune, collective deliverance, the favorable procession, a new birth and return to an existing body remain distinct.

**Dizang's advocacy** in Teiser is separately explained. He is not silently identified with the Buddha in Zhao Tai. Magistrates, clerks, envoys, relatives, religious participants, sufferers and supernatural helpers retain different roles.

The ending follows Zhao Tai's household commitment to Buddhist practice, streamers/canopies and Lotus Sutra recitation for deceased relatives. It recalls only additional commitments actually encountered on the selected route. It does not exchange a kill count or morality score for remaining years. Teiser's memorial dates remain religious context rather than time elapsed in the run.

## Module map

- `js/courts-proceedings-data.js`: purpose, actions, positions, named events, source references and adaptation disclosures. These are the primary edit points for narrative fixes.
- `js/courts-proceedings.js`: per-run progress and 64-pixel reach; `hasEvent(court, event)` reads completed source events without relying on hard-coded stage numbers; ending recollection.
- `js/courts-reading-scenes.js`: noncombat illustrations of waterworks, deceased relatives, rites, envoys, the House of Good Fortune, the Buddha's deliverance, the separate cylinder, and an illustrated transformation register. `reliefState` derives the three visual stages from completed events. No drawing code changes gameplay state.
- `js/courts-proceedings-art.js`: common case illustrations and interaction markers; `js/courts-tableaux.js` places them with court inhabitants.
- `js/courts-story.js`: scene source metadata, appointment/escort eligibility, final register and return. `js/courts-game.js` owns case-room gates and run reset.
- `js/courts-ui.js`: readable scenes, source disclosures, retained journal citations and outcome text.

All new scenery is non-solid. The proceeding system does not grant upgrades; the current run offers one upgrade choice per court. Witnessing assistance provides no coins, stats or enemy-defeat credit. The ordinary, transport, ritual-escort and borrowed-passage routes remain playable.

## Verification

`npm test` includes continuous practice, short-route, full-route, assisted-route and ten-upgrade exploration journeys. The navigator walks actual doors and every proceeding station through production movement and interaction logic.

`test/proceedings.test.cjs` verifies action gates, proximity, distinct rite/order/deliverance states, service before appointment before transport, pause, no combat rewards, source attribution retained in the journal, register requirements, route-specific recollection, reset and safe station placement. Browser checks inspect the new tableaux and reading disclosures. These tests establish game behavior; fidelity judgments come from the cited readings, not test counts.

## Refinement of the source distinctions

Court 8 requires both the painting’s mortar-and-pestle inscription and the separate transformation exhibit. The killing-oxen caption belongs to the pestle scene, while the cattle pit has captions about covert harm and shifting blame; see [the information audit](INFORMATION-AUDIT.md). The latter gives examples from Zhao Tai, printed pp. 135–136, without turning them into a universal rebirth chart. Court 10’s discussion also recalls the peaceful ghost city where those who did neither good nor evil wait a thousand years before human rebirth (printed p. 136). This is not a sentence imposed on the player or a game timer.

Reading disclosures appear before the scrollable text in introductions, case explanations and actions; completed-case revisits retain them. The journal distinguishes ready, in-progress and completed accounts instead of calling an introduction a completed case.

## Interaction and presentation audit

A shared 96-pixel speaking range now controls attendant dialogue and its prompt; marked case actions retain their own 64-pixel reach. This prevents a distant magistrate from reopening the introduction when the player is between action stations. Introductions separate the complete court setting from the player task across four pages. The waterworks assignment and service use distinct journal titles so both transcripts remain available. The closing ghost-city comparison refers to Zhao Tai’s earlier testimony, which also makes sense on the abbreviated route.

## First-time-player writing pass

All ten introductions, required cases, action scenes, optional conversations and ending text explain unfamiliar roles and terms in context. The main narrative identifies what the player sees and does; source/adaptation disclosures retain the scholarly distinctions. In particular, magistrate, precepts, almsgiving, Lotus Sutra, merit, dedication, rebirth and lifespan register are explained at relevant entry points. The short route receives its own orientation. Source metadata also accompanies transport, ritual escort and borrowed-passage conversations. This pass changes explanations and labels, not court order, encounter balance, action positions, rewards or shortcut eligibility.

## Memorial calendar and living-world support

`COURT_MEMORIAL_CALENDAR` in `js/courts-data.js` supplies one shared explanation for the opening and journal map: seven weekly judgments through day 49, then day 100, the first month after the first full year, and the third year (Teiser, printed p. 1). Each court guide identifies its observance. These dates organize family assistance and successive judgments; the visitor’s exceptional return is not an ordinary rebirth or a simulation of elapsed years.

Court 9’s clerk receives a report of an image commissioned in the living world. The daughter, father, report and Buddha-image illustration are authored examples, explicitly identified in the source disclosure. Recording the dedication does not release the father. `CourtReadingScenes.memorial` owns the non-solid inset; the existing proceeding owns its one action and completion state.

Supply offers show each item’s existing historical or narrative context before selection, alongside its mechanical effect. The combat powers remain expressly invented. Prices, scarcity and stats are unchanged.

## Punishment, inspection and source references

Court 5’s required account and burning-sword-tree illustration restore the prison official’s explanation from Zhao Tai, printed p. 134: cursing, robbery and harm to good and kind people. The family members’ individual offenses are not supplied. The favorable procession remains separate. Its optional conversation now explains Teiser’s account of the judges’ compassionate purpose and vow of leniency, alongside Dizang’s distinct advocacy (printed pp. 6–7).

Court 10 restores the supervisor’s explanation that Zhao received the inspection appointment because he had committed no sins (printed p. 136). His administrative service is not a criminal sentence. The subsequent teaching on diligent practice and the removal of earlier wrongs (pp. 136–137) is separate from the old register’s lifespan finding. The shortened route attributes this explanation to Zhao without pretending that the player completed Court 3.

All court guides now retain `COURT_REFERENCES` with their transcripts. The UI shows the painting links beside the textual basis so a boss’s visual inspiration is not attributed only to the source of its court’s main story. Optional conversations retain their source disclosures too; Courts 5 and 6 use `optionalBasis`: the Teiser discussion of Yama/Dizang and the painting’s honors for Yue Fei have different bases from their required Zhao episodes. Yue Fei’s posthumous honor now explains the reversal of his treatment during life.

Court 8’s promised absence of loot for repelling animals is enforced using `room.animalOnly`, captured from the original roster by `CourtCombat.populate`. Later defeat order cannot change this classification. Encounters containing only dogs/cattle create no pickups; Ox Head and Horse Face remain officials, and warden encounters retain ordinary rewards. No additional upgrades or solid scenery were added.

## Convergence audit — 10 December 2026

The stopping condition is a complete source and player-flow review with no remaining actionable findings, plus passing regression and browser checks. Optional additions and subjective polish are not treated as defects that force endless revisions.

The source reviewer’s next full pass found no new discrepancies across the ten court guides/proceedings, named figures, optional accounts, item context, route permissions and endings. A fresh player-flow reviewer then found two presentation mismatches: Court 2’s optional clerk appeared as a soul, and the magistrates in receiving halls 2/6/7/9 opened dialogue titled “The court attendant.” Both now match their visible identities, with a drawing-and-interaction regression.

A browser check also found the complete return account pushed ending controls below the visible panel. Ending text now scrolls separately from the heading and buttons. All three outcomes were checked at default and 125% text size: controls remain visible and the complete text is reachable. The source content, four upgrade opportunities and route rules were preserved.

Verification for this pass: 77 Node tests, including six continuous journey simulations; 1,470 real Canvas animation frames with no cache-edge or arena clipping; and six outcome-layout scenarios in the browser. These establish the inspected behavior, not a claim that human enjoyment or first-time comprehension can be proven automatically.

## Narrative writing refinement

The ten setting introductions now establish the court’s stakes; case introductions identify the people and situation; task descriptions give the route through the room; action text describes what happens. This separates their purposes and reduces repeated exposition. The opening names Zhao Tai before later encounters refer to his account. Optional conversations retain their individual source notes, while the main text uses shorter sentences and defines unfamiliar terms in context.

The return account now separates household practice and route-specific commitments into paragraphs in both the scene and outcome screen. All action titles, positions, event identifiers, stage counts, court order, route conditions and rewards remain unchanged. The court data comparison permits only writing fields; the UI still escapes each paragraph. The source-disclosure test’s prose locator was updated to the revised opening sentence without changing its ordering assertion.

## Character and task writing — 11 December 2026

The character pages now introduce recognizable figures and their jobs before describing combat. All ten completed-encounter messages connect the recorded event to onward travel; journal headings use concrete people, objects and actions. The task page no longer repeats its directions as an automatically generated sentence. Transport, escort and loan conversations separate the offer from the instructions and obligation. Source disclosures and painting links remain attached, including the distinction between an onward escort and the cylinder ceremony’s heavenly rebirth. This pass preserves the setting, action transcripts, ending, source metadata and gameplay rules.

## Independent writing review loop — 11 December 2026

Three reviewers audited first-time clarity, worldview/source fidelity and player instructions. The first round led to an explicit opening explanation of judgment between death and rebirth; concrete Ten Virtues examples; an explanation of what the families’ vows seek; and a visible transition after Court 6’s release. That transition preserves Zhao Tai’s nineteen thousand released, empty hells and ten heavenly departures while explaining that the later game courts assemble other teachings and painted scenes. It does not invent a narrower release or a renewed imprisonment of those people.

The same round simplified source notes and optional encounters, identified the scholar Teiser, named the destination hall before station-relative directions, distinguished wall doorways from court exits, and corrected supply advice and revisit instructions. The story footer now describes the journal control without promising an unsaved transcript. Replay wording explains the generated layout, and the capture screen no longer calls animal attackers officials.

On the second round, the worldview and player-flow reviewers found no remaining actionable critiques. The clarity reviewer identified one missed Court 6 source summary; it was rewritten to distinguish the three prisoners, the Buddha’s wider release and the separate cylinder ceremony in plain language. All three reviewers then confirmed the final text had no remaining actionable critiques within their scopes. Gameplay rules, route eligibility, rewards and source-event identities remain unchanged.

## Reading experience review — 11 December 2026

Three fresh reviewers found the prose and worldview clear, but identified a presentation problem: a fixed-height story panel hid later paragraphs while Next advanced past them. Ordinary scenes now present each paragraph as a page, with Back and explicit Skip retained. The original complete transcript and citations remain in the journal. Guide sections and choice offers stay grouped, so loan terms accompany their choices. Story panels grow up to the stage’s available height, and an overflow cue explains how to read text that still requires scrolling.

Guide settings now precede the recurring memorial-calendar note; source disclosures remain before the narrative. Journal transcripts are expandable entries labeled by court and scene, with newest entries before older ones and the all-court case summary. Sorting the display does not alter the stored chronology. Reviewers checked that pagination preserves the contexts of Court 6’s release, Court 10’s teaching and the ending, and that completing or skipping a scene applies its existing result only once.

## Information audit — 11 December 2026

See [INFORMATION-AUDIT.md](INFORMATION-AUDIT.md) for the source-by-source checks, corrections and adaptation limits. Court 8’s caption and illustration now distinguish the pestle, dogs and cattle pit. The cylinder display explicitly represents a living-world ceremony, and the optional Taizong comparison now identifies a changed reign-year death date rather than an unspecified count of years. The Court 1 testimony citation includes printed p. 134.
