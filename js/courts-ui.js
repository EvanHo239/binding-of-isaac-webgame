"use strict";

// Presentation only. Buttons emit action names handled by the browser bootstrap.
function createCourtUI(game, panel) {
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  const paragraphs = (text) =>
    String(text)
      .split("\n\n")
      .map((part) => `<p>${escape(part)}</p>`)
      .join("");
  // Labels may contain fixed markup; escape all data before passing it here.
  const button = (labelHtml, action, className = "") =>
    `<button class="${className}" data-action="${action}">${labelHtml}</button>`;
  const sourceLinks = (references = []) =>
    references
      .map(
        ([label, path]) =>
          `<p><a href="${escape(COURT_SOURCE_ROOT + path)}" target="_blank" rel="noopener">${escape(label)}</a></p>`,
      )
      .join("");
  const readingDisclosure = (scene) =>
    scene.source
      ? `<details class="reading-basis"><summary>Reading & adaptation</summary><p>${escape(scene.source)}</p><p>${escape(scene.adaptation || "")}</p>${scene.references ? `<p><strong>Painting references · Brashier’s A-series</strong></p>${sourceLinks(scene.references)}` : ""}</details>`
      : "";

  function sources() {
    return `<h3>Sources & adaptation</h3>
      <p>This game brings together a story, a scholarly study and a set of paintings. The scholar Stephen F. Teiser explains the ten judges and the ceremonies families hold for the dead. The story of Zhao Tai supplies the visitor’s capture, inspection of the prisons, encounters with religious help and return to life. K. E. Brashier’s annotated court paintings supply visual details. His A-series is the set of ten paintings used here. The optional loan and altered life record come from the novel <i>Journey to the West</i>.</p>
      <p>The game follows the order of judges in Brashier’s A-series. Other sources can order them differently. These are courts of judgment, not a fixed set of ten punishments, and the dates of family ceremonies do not measure time in your run. This game arranges episodes from different sources into one playable journey. Its dialogue, connecting events, combat and boss roles are invented.</p>
      <p>The grain seller’s customer, the soul without surviving relatives and the daughter’s dedication are fictional examples based on the paintings and memorial practices. The cylinder display shows living families and priests seeking help for ancestors who have died. Its paper figures stand for those ancestors. The three prisoners released in Court 6 come from Zhao Tai’s story. The story does not identify them as the grain seller or explicitly as Zhao’s relatives. The Buddha’s wider release is a separate event, as is the cylinder ceremony for beginning a new life in heaven.</p>
      <p>Your journal records what you witness, learn and promise. It does not award points for moral worth. In the ending, the unchanged lifespan register establishes why you may return home. The teaching on Buddhist practice concerns how to live and help the dead; it does not add years to that register.</p>
      <p>Class readings: <i>Teiser_Purgatory.pdf</i>, printed pp. 1–2 (the courts and memorial dates) and pp. 5–7 (judgment, rebirth and religious assistance); <i>Zhao Tai Travels in Hell.pdf</i>, printed pp. 133–134 (capture, inspection assignment and help for three prisoners), p. 135 (the Buddha’s wider release), pp. 136–137 (Buddhist practice, the old register and return home). Optional comparisons use <i>Journey to the West</i>: <a href="https://zh.wikisource.org/wiki/西遊記/第011回" target="_blank" rel="noopener">chapter 11 (Chinese text: altered record and loan)</a> and <a href="https://zh.wikisource.org/wiki/西遊記/第012回" target="_blank" rel="noopener">chapter 12 (Chinese text: religious assembly)</a>. The game retells these episodes; its dialogue is not quoted from the readings.</p>
      <p>Playable characters combine openly licensed Liberated Pixel Cup limb animation with custom pixel costumes, heads and implements based on the selected scroll figures. <a href="assets/lpc/CREDITS.md" target="_blank" rel="noopener">Artists, licenses and downloadable source files</a>. Clothing palettes and court implements are game adaptations. The room backdrop and large story portraits were generated with AI. These designs interpret motifs rather than reproduce the scrolls. Engine adapted from <a href="https://github.com/liyupi/binding-of-isaac-webgame" target="_blank" rel="noopener">liyupi/binding-of-isaac-webgame</a> under its MIT license. <a href="https://github.com/EvanHo239/binding-of-isaac-webgame" target="_blank" rel="noopener">Project fork</a>.</p>
      <p><a href="https://people.reed.edu/~brashiek/scrolls/seriesA/01/index.html" target="_blank" rel="noopener">Explore Brashier’s annotated Ten Kings scrolls</a></p>`;
  }

  function courtCard(court) {
    let status = "Unvisited";
    if (game.departed.has(court.id))
      status = `Departed · final guard ${game.courtHistory[court.id].obstacle}`;
    else if (game.proceedings.complete(court.id)) status = "Account completed";
    else if (game.proceedings.progress(court.id))
      status = "Account in progress";
    else if (game.presented.has(court.id)) status = "Ready for inspection";
    else if (game.visited.has(court.id)) status = "Visited";
    const current = court.id === game.court.id ? "current" : "";
    const dim = game.visited.has(court.id) ? "" : "dim";
    return `<div class="court-card ${current} ${dim}">
      <strong>${court.id}. ${escape(court.king)}</strong>
      <small>${escape(court.rite)}</small><small>${escape(status)}</small>
    </div>`;
  }
  function roomLabel(room) {
    const labels = {
      combat: "combat cleared",
      peaceful: "peaceful",
      unresolved: "unresolved",
      noncombat: "safe",
    };
    const status = room.visited ? labels[room.resolution] : "unvisited";
    return `<span>${room === game.room ? "◆ " : ""}${escape(room.title)} · ${status}</span>`;
  }
  function sourceEntry(court) {
    const links = sourceLinks(COURT_REFERENCES[court.id]);
    return `<details>
      <summary>${court.id}. ${escape(court.king)} · source and invention</summary>
      <p>${escape(court.fact)}</p>
      <p class="note">Adaptation: ${escape(court.boss)}’s combat role, attacks and defeat; the player’s route and all dialogue. The paintings and readings do not describe these boss battles.</p>
      ${links}
    </details>`;
  }
  function passages() {
    const directions = {
      up: "North ↑",
      right: "East →",
      down: "South ↓",
      left: "West ←",
    };
    const exits = Object.entries(directions)
      .filter(([direction]) => game.room.doors[direction])
      .map(([direction, label]) => {
        const door = game.room.doors[direction];
        return `<li><strong>${label}</strong><span>${escape(door.to.title)}</span>
          <small>${escape(door.open ? "Open" : door.blockedReason)}</small></li>`;
      })
      .join("");
    const onward = game.story.canExitHere()
      ? '<p class="onward-note">Onward: walk through the ONWARD door in the south wall to leave this court.</p>'
      : "";
    return `<h3>Passages from ${escape(game.room.title)}</h3><ul class="passages">${exits}</ul>${onward}`;
  }
  function proceedingRecord() {
    return `<section class="proceeding-record"><h3>Judgment, relief & return</h3>
      <p>Judges examine how people lived and decide what happens to them after death. Families and religious figures can help the dead. Your record below tracks what you learned and promised at each court. Fighting opens passages; it does not erase a person’s wrongdoing.</p>
      ${COURTS.filter((court) => game.visited.has(court.id))
        .map((court) => {
          const record = COURT_PROCEEDINGS[court.id];
          const complete = game.proceedings.complete(court.id);
          const progress = game.proceedings.progress(court.id);
          return `<article><span class="eyebrow">${court.id} · ${escape(record.stage)}</span>
          <h3>${escape(record.title)}</h3><p>${escape(record.purpose)}</p>
          <p class="note">${escape(complete ? record.result : progress ? "In progress: " + record.steps[progress].action : "Awaiting your inspection.")}</p></article>`;
        })
        .join("")}</section>`;
  }
  function journal() {
    const transcript = game.journal
      .slice()
      .reverse()
      .map(
        (entry) => `<details class="journal-entry">
      <summary>Court ${entry.court} · ${escape(entry.title)}</summary>
      ${entry.lines.map(paragraphs).join("")}
      ${entry.source ? `<p class="note">Reading basis: ${escape(entry.source)}</p><p class="note">${escape(entry.adaptation || "")}</p>${entry.references ? `<details><summary>Painting references · Brashier’s A-series</summary>${sourceLinks(entry.references)}</details>` : ""}` : ""}
    </details>`,
      )
      .join("");
    const routeNotes = [];
    if (game.visited.has(8) || game.loanStatus !== "none") {
      const obligation =
        game.loanStatus === "none" ? "no obligation accepted" : game.loanStatus;
      routeNotes.push(`Borrowed passage: ${obligation}.`);
    }
    if (game.assistance.inspection)
      routeNotes.push("Inspection transport authorized.");
    if (game.assistance.ritual)
      routeNotes.push(
        "An escort to the next court is available in the side hall.",
      );
    return `<section class="screen">
      <div class="journal" tabindex="0" role="dialog" aria-modal="true" aria-label="Journal and court map">
        <header><h2>The journey’s record</h2>${button("Close · J / Esc", "journal")}</header>
        <p class="note">Revisit the people and cases you encountered. Observance dates belong to a memorial calendar, not a countdown.</p>
        <details class="run-inventory"><summary>This run · ${game.player.items.length} upgrades · ${game.player.coins} travel coins</summary>
          <p>Run number (seed): ${game.seed}. This number determines the room layouts, supply choices and enemy formations. Replaying the same layout reuses it; starting a new run uses a new number. Upgrades are lost when you restart.</p>
          <p>Damage ${game.player.stats.damage.toFixed(1)} · Shots/second ${game.player.stats.fireRate.toFixed(1)} · Speed ${Math.round(game.player.stats.speed)}</p>
          ${game.player.items.map((item) => `<p><strong>${escape(item.name)}</strong> — ${escape(item.desc)}<br>${escape(item.context)}</p>`).join("") || "<p>You have not collected an upgrade. Each court offers two free power-ups after its introduction. Choose one to keep for the run, or continue without it. The offer appears automatically; there is no supply room to find.</p>"}
          <p class="note">The objects refer to the story’s setting. Their combat powers are game inventions; they do not buy favorable judgment or alter a life record.</p>
        </details>
        <section class="court-overview" aria-label="Current court">
          <span class="eyebrow">Court ${game.court.id} · ${escape(game.court.king)}</span>
          <h3>${escape(game.court.title)}</h3>
          <p class="court-theme">${escape(game.court.theme)}</p>
          <p><strong>Next:</strong> ${escape(game.proceedings.objective())}</p>
          <p>${escape(game.court.fact)}</p>
          <p>${escape(game.proceedings.definition.combat)}</p>
          <details><summary>Setting, opponent inspiration & passage strategy</summary>
            ${paragraphs(COURT_GUIDES[game.court.id].meaning)}
            ${paragraphs(COURT_GUIDES[game.court.id].inspiration)}${paragraphs(COURT_GUIDES[game.court.id].tactic)}
          </details>
          <p class="note">Memorial observance: ${escape(game.court.rite)}. The magistrate judges; the hostile passage is an authored combat adaptation.</p>
        </section>
        ${passages()}
        <details class="journey-map"><summary>Ten-court map · ${game.visited.size} visited</summary>
          ${paragraphs(COURT_MEMORIAL_CALENDAR)}
          <p class="note">Calendar source: Teiser, printed p. 1. Visited and completed labels below track your play-through.</p>
          <div class="itinerary">${COURTS.map(courtCard).join("")}</div>
          <h3>Rooms in this court</h3>
          <div class="route-rooms">${game.plan.rooms.map(roomLabel).join("")}</div>
        </details>
        ${routeNotes.map((note) => `<p>${escape(note)}</p>`).join("")}
        <h3>Encounter journal</h3>
        <p class="note">Newest entries first. Select a court and scene title to reread its account and sources.</p>
        ${transcript}
        ${proceedingRecord()}
        <h3>Source ledger</h3>
        ${COURTS.filter((court) => game.visited.has(court.id))
          .map(sourceEntry)
          .join("")}
        ${sources()}
      </div>
    </section>`;
  }
  function title() {
    return `<section class="screen title-screen"><div class="title-copy">
      <div class="eyebrow">十殿 · An underworld journey</div>
      <h1>TEN<span>COURTS</span></h1>
      <div class="subtitle">The life interrupted</div>
      <p class="description">You have been taken to the underworld while your body remains with your family. Travel through its courts, learn how the dead are judged, and find the record that will decide whether you can return home.</p>
      <div class="modes">
        ${button("Start full journey <small>All ten courts</small>", "full", "primary")}
        ${button("Short story route <small>Courts 4 · 6 · 10</small>", "showcase")}
        ${button("Practice in Court 4 <small>Learn the controls</small>", "slice")}
      </div>
      <div class="controls">WASD move · arrows fire · E interact · J journal</div>
      ${button("Sources, adaptation & credits", "credits", "quiet")}
    </div></section>`;
  }
  function pause() {
    return `<section class="screen"><div class="dialog outcome" role="dialog" aria-modal="true" aria-label="Paused">
      <span class="eyebrow">Game paused</span><h2>Paused</h2>
      <p>Movement, attacks and warnings are suspended.</p>
      <p>${button(`Court introductions: ${game.showGuides ? "On" : "Journal only"}`, "guides", "secondary")}</p>
      <div class="actions">
        ${button("Resume · P", "pause")}
        ${button("Journal · J", "journal", "secondary")}
        ${button("Return to title", "title", "secondary")}
      </div>
    </div></section>`;
  }
  function story() {
    const scene = game.scene;
    const last = scene.index === scene.lines.length - 1;
    const actions = scene.choices
      ? scene.choices
          .map((choice, index) =>
            button(
              `${index + 1} · ${escape(choice.label)}`,
              `choice-${index}`,
              index ? "secondary" : "",
            ),
          )
          .join("")
      : `<div>${scene.index > 0 ? button("Back", "previous", "secondary") : ""}${button("Skip scene", "skip", "secondary")}</div>` +
        button(last ? "Continue · E" : "Next · E", "advance");
    if (scene.kind === "guide")
      return `<section class="screen guide-screen">
        <div class="guide" role="dialog" aria-modal="true" aria-label="${escape(scene.title)}">
          <aside class="guide-art"><span class="eyebrow">Your opponent</span>
            <canvas class="guide-portrait" width="220" height="250" role="img" aria-label="${escape(game.court.boss)}"></canvas>
            <h3>${escape(game.court.boss)}</h3><p>The magistrate is ${escape(game.court.king)}. You fight the guards and machinery, not the judge.</p>
          </aside>
          <div class="guide-copy">
            <header><div class="eyebrow">COURT ${game.court.id} OF 10 · ${escape(game.court.king)}</div><h2>${escape(game.court.title)}</h2></header>
            <ol class="guide-steps" aria-label="Explanation sections">${scene.labels.map((label, i) => `<li ${i === scene.index ? 'aria-current="step"' : ""}>${i + 1}. ${escape(label)}</li>`).join("")}</ol>
            <div class="guide-reading" tabindex="0">${readingDisclosure(scene)}${paragraphs(scene.lines[scene.index])}${scene.index === 0 ? `<p class="note">Memorial observance: ${escape(game.court.rite)} after a death. Families support the dead at these stages; this date does not measure time in your run. The journal’s ten-court map explains the full calendar (Teiser, printed p. 1).</p>` : ""}</div>
            <small class="guide-note reading-hint" hidden></small>
            <div class="guide-footer"><div>${scene.index > 0 ? button("Back", "previous", "secondary") : button("Skip", "skip", "secondary")}${scene.index > 0 ? button("Skip", "skip", "secondary") : ""}</div>${button(last ? "Enter court · E" : "Next · E", "advance", "primary")}</div>
            <small class="guide-note">You can reread this explanation and its sources in the journal (J).</small>
          </div>
        </div></section>`;
    return `<section class="screen story-screen">
      <div class="dialog ${scene.kind === "supply" ? "supply-dialog" : ""}" role="dialog" aria-modal="true" aria-label="${escape(scene.title)}">
        <div class="eyebrow">Court ${game.court.id} · ${escape(game.court.king)}</div>
        <h2>${escape(scene.title)}</h2><div class="story-reading" tabindex="0">${readingDisclosure(scene)}${paragraphs(scene.lines[scene.index])}</div>
        <small class="reading-hint" hidden></small>
        <div class="actions">${actions}</div>
        <small>${scene.kind === "supply" ? "Your collected upgrades appear in the journal (J)." : `Page ${scene.index + 1} of ${scene.lines.length} · J opens the journal and map.`}</small>
      </div>
    </section>`;
  }
  function outcome() {
    let eyebrow, heading, description, retryLabel, retryAction;
    if (game.state === STATE.DEAD) {
      const causeNames = {
        contact: "an enemy at close range",
        weight: "a falling weight",
        blade: "a rising blade",
        hammer: "the treadle hammer",
        pestle: "a pestle strike",
        gate: "a guarded passage",
        sweep: "a guard’s sweep",
        charge: "a charge",
        spill: "a cauldron spill",
        crush: "a crushing strike",
        heat: "a heated pillar",
        tear: "a pellet",
      };
      const cause = causeNames[game.dmgLog.at(-1)?.src] || "court enforcement";
      eyebrow = "Your journey has ended";
      heading = "Captured";
      description = `The guards recapture you. The last blow came from ${cause}. Choose Try again to restart this journey from its first court.`;
      retryLabel = "Try again";
      retryAction = "retry";
    } else if (game.outcome === "demo") {
      eyebrow = "Court 4 · practice complete";
      heading = "Demo complete";
      description =
        "You examined the merchant’s false measures and passed the Scales Warden. The short story route continues to religious aid in Court 6 and the original register in Court 10.";
      retryLabel = "Play the short story route";
      retryAction = "showcase";
    } else {
      eyebrow = "The record confirms that years remain";
      heading = "Returned to life";
      description =
        "The old life record shows thirty years remaining. An evil ghost took you too soon. You wake in your own body and return to your family.";
      retryLabel = "Begin again";
      retryAction = "retry";
    }
    return `<section class="screen"><div class="dialog outcome ending" role="dialog" aria-modal="true" aria-label="${escape(heading)}">
      <div class="eyebrow">${eyebrow}</div><h2>${heading}</h2>
      <div class="ending-reading" tabindex="0" role="region" aria-label="Journey outcome">
        <p>${escape(description)}</p>
        ${game.outcome === "returned" ? paragraphs(game.proceedings.returnAccount()) : ""}
      </div>
      <div class="meta">COURT ${game.court.id} · ${Math.floor(game.elapsed / 60)}m ${Math.floor(game.elapsed % 60)}s · ${game.visited.size} COURTS VISITED</div>
      <div class="actions">
        ${button(retryLabel, retryAction)}
        ${button("Replay the same layout", "retry-seed", "secondary")}
        ${button("Return to title", "title", "secondary")}
        ${button("Read the journal", "journal", "secondary")}
      </div>
    </div></section>`;
  }
  function render() {
    const previousAction = panel.querySelector(":focus")?.dataset?.action;
    const overlay = game.overlayStack.at(-1);
    if (overlay === "journal") {
      panel.innerHTML = journal();
      panel.querySelector(".journal").focus({ preventScroll: true });
    } else if (overlay === "pause") panel.innerHTML = pause();
    else if (game.state === STATE.TITLE) panel.innerHTML = title();
    else if (game.state === "story") panel.innerHTML = story();
    else if ([STATE.DEAD, STATE.WIN].includes(game.state))
      panel.innerHTML = outcome();
    else panel.innerHTML = "";
    refreshReadingHint();
    refreshPortrait();
    if (overlay !== "journal") {
      const buttons = [...panel.querySelectorAll("button[data-action]")];
      const target =
        buttons.find((item) => item.dataset.action === previousAction) ||
        buttons.find((item) => item.dataset.action === "advance") ||
        buttons[0];
      target?.focus({ preventScroll: true });
    }
  }
  function refreshReadingHint() {
    const reading = panel.querySelector(".story-reading, .guide-reading"),
      hint = panel.querySelector(".reading-hint");
    if (!reading || !hint) return;
    const refresh = () => {
      hint.hidden = !(reading.scrollHeight > reading.clientHeight + 1);
      hint.textContent =
        reading.scrollTop + reading.clientHeight < reading.scrollHeight - 1
          ? "More text below · scroll inside the text panel, or Tab to it and press Page Down."
          : "End of this page · scroll up to reread it.";
    };
    reading.onscroll = refresh;
    for (const details of panel.querySelectorAll(".reading-basis"))
      details.ontoggle = refresh;
    refresh();
  }
  function refreshPortrait() {
    if (
      game.state === "story" &&
      game.scene?.kind === "guide" &&
      !game.overlayStack.length
    ) {
      const portrait = panel.querySelector(".guide-portrait");
      if (portrait?.getContext) {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        portrait.width = 220 * ratio;
        portrait.height = 250 * ratio;
        const context = portrait.getContext("2d");
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        context.translate(110, 222);
        context.scale(1.8, 1.8);
        CourtBossArt.draw(
          context,
          game,
          { x: 0, y: 0, vx: 0, vy: 0, animT: 0 },
          { portrait: true },
        );
      }
    }
  }
  return {
    render,
    refreshPortrait,
    keepFocus(event) {
      if (event.code !== "Tab" || !panel.innerHTML) return;
      const items = [
        ...panel.querySelectorAll("button, a[href], summary, [tabindex='0']"),
      ].filter((item) => item.getClientRects().length > 0);
      const focused = panel.querySelector(":focus");
      const index = items.indexOf(focused);
      if (
        index === -1 ||
        (event.shiftKey ? index === 0 : index === items.length - 1)
      ) {
        event.preventDefault();
        (event.shiftKey ? items.at(-1) : items[0])?.focus({
          preventScroll: true,
        });
      }
    },
    credits() {
      panel.innerHTML = `<section class="screen"><div class="journal" tabindex="0">
        <header><h2>Behind the courts</h2>${button("Back · Esc", "title")}</header>
        ${sources()}
      </div></section>`;
      panel.querySelector(".journal").focus({ preventScroll: true });
    },
  };
}
