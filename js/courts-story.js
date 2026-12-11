"use strict";

// Narrative and route decisions. Combat never determines the original register.
class CourtStory {
  constructor(game) {
    this.game = game;
  }
  showScene(
    lines,
    onComplete = () => {},
    record = true,
    choices = null,
    presentation = {},
  ) {
    const g = this.game;
    g.state = "story";
    g.scene = {
      title: lines[0],
      lines:
        choices || presentation.kind === "guide"
          ? lines.slice(1)
          : lines.slice(1).flatMap((text) => text.split("\n\n")),
      index: 0,
      onComplete,
      choices,
      kind: presentation.kind,
      labels: presentation.labels,
      source: presentation.source,
      adaptation: presentation.adaptation,
      references: presentation.references,
    };
    if (
      record &&
      !g.journal.some((j) => j.title === lines[0] && j.court === g.court.id)
    )
      g.journal.push({
        court: g.court.id,
        title: lines[0],
        lines: lines.slice(1),
        source: presentation.source,
        adaptation: presentation.adaptation,
        references: presentation.references,
      });
    g.onChange();
  }
  introduceCourt(next) {
    const g = this.game,
      guide = COURT_GUIDES[g.court.id];
    this.showScene(
      [
        `Court ${g.court.id} · ${g.court.title}`,
        guide.meaning,
        (g.plan.sceneRoom !== g.plan.start
          ? `First follow the open doors to ${g.plan.sceneRoom.title}. Your task takes place in that hall.\n\n`
          : "") +
          COURT_PROCEEDINGS[g.court.id].purpose +
          "\n\nMove close to each marked person or object and press E. Follow the task prompt for your next interaction.",
        guide.inspiration,
        guide.tactic,
      ],
      () => {
        g.introduced.add(g.court.id);
        g.loot.offerAtArrival(next);
      },
      true,
      null,
      {
        kind: "guide",
        labels: ["Setting", "Your task", "Characters and boss", "How to play"],
        source: g.proceedings.definition.source,
        references: COURT_REFERENCES[g.court.id],
        adaptation:
          g.proceedings.definition.adaptation +
          " The linked paintings supply figures and implements. Boss roles, attack patterns and the placement of reading episodes within numbered courts are game adaptations, not a universal list of offenses for each court.",
      },
    );
    if (!g.showGuides) this.advance(true);
  }
  presentCase() {
    const g = this.game;
    this.showScene(
      g.court.scene,
      () => {
        g.presented.add(g.court.id);
        g.notice =
          g.proceedings.step?.action || g.proceedings.definition.result;
        g.noticeTime = 4;
        g.refreshDoors();
      },
      true,
      null,
      {
        source: g.proceedings.definition.source,
        adaptation: g.proceedings.definition.adaptation,
      },
    );
  }
  previous() {
    const g = this.game;
    if (
      g.state !== "story" ||
      g.overlayStack.length ||
      g.scene.choices ||
      g.scene.index === 0
    )
      return;
    g.scene.index--;
    g.onChange();
  }
  advance(skip = false) {
    const g = this.game;
    if (g.state !== "story" || g.overlayStack.length) return;
    if (!skip && g.scene.index < g.scene.lines.length - 1) {
      g.scene.index++;
      g.onChange();
      return;
    }
    if (g.scene.choices) return;
    const done = g.scene.onComplete;
    g.scene = null;
    g.state = STATE.PLAY;
    done();
    g.onChange();
  }
  choose(index) {
    const g = this.game;
    if (g.state !== "story" || g.overlayStack.length || !g.scene.choices)
      return;
    const choice = g.scene.choices[index];
    if (!choice) return;
    g.scene = null;
    g.state = STATE.PLAY;
    choice.action();
    g.refreshDoors();
    g.onChange();
  }
  canExitHere() {
    const g = this.game;
    if (
      !g.player ||
      !g.presented.has(g.court.id) ||
      !g.proceedings.complete() ||
      g.player.dead
    )
      return false;
    const id = g.room.id;
    if (g.court.id === 6 && id === "ritual" && g.assistance.ritual) return true;
    return g.room === g.plan.exitRoom && g.bossResolved && g.court.id !== 10;
  }
  depart() {
    const g = this.game;
    if (!this.canExitHere() || g.departed.has(g.court.id)) return false;
    this.recordDeparture();
    if (g.court.id === 6) g.assistance.ritualBypass = !g.bossResolved;
    if (g.routeIndex === g.route.length - 1) {
      g.outcome = "demo";
      g.state = STATE.WIN;
      g.onChange();
      return true;
    }
    g.player.heal(COURT_TUNING.departureHeal);
    g.routeIndex++;
    g.loadCourt();
    g.presentPendingScene();
    return true;
  }
  acceptLoan() {
    const g = this.game;
    const road = g.plan.rooms.find((r) => r.id === "road");
    if (!road || road.resolution !== "unresolved" || g.loanStatus !== "none")
      return false;
    g.loanStatus = "owed";
    road.resolution = "peaceful";
    if (g.room === road) {
      g.combat.clearEncounter();
    }
    g.refreshDoors();
    return true;
  }
  recordDeparture() {
    const g = this.game;
    g.departed.add(g.court.id);
    g.courtHistory[g.court.id] = {
      proceeding: g.proceedings.definition.result,
      obstacle: g.bossResolved ? "cleared" : "bypassed",
      rooms: g.plan.rooms.map((r) => ({
        title: r.title,
        visited: r.visited,
        resolution: r.resolution,
      })),
    };
  }
  nearSpeaker() {
    const g = this.game;
    return Boolean(
      g.room.interactive &&
      g.room.speaker &&
      dist(g.player.x, g.player.y, g.room.speaker.x, g.room.speaker.y) <= 96,
    );
  }
  interact() {
    const g = this.game;
    if (g.overlayStack.length) return;
    if (g.state === "story") {
      this.advance();
      return;
    }
    if (g.state !== STATE.PLAY || g.player.dead) return;

    if (g.proceedings.interact()) return;
    if (!this.nearSpeaker()) return;
    const r = g.room,
      n = g.court.id;
    if (r.kind === "office" && !g.proceedings.complete(3)) {
      this.showScene(
        [
          "Service before inspection",
          "Return to the receiving hall. Help repair the riverbank, then speak to the clerk on the left for permission to inspect the prisons. Bring that appointment here so the attendant can arrange your horse and route papers.",
        ],
        () => {},
        false,
      );
      return;
    }
    if (r.kind === "ritual" && !g.proceedings.complete(6)) {
      this.showScene(
        [
          "Finish your visit to the main hall",
          "Return to the main hall. Read the temple display, hear the messengers’ release orders and approach the Buddha. After those encounters, the attendant here can offer an escort to the next court.",
        ],
        () => {},
        false,
      );
      return;
    }
    if (r.kind === "office")
      this.showScene(
        [
          "The transport attendant",
          "The attendant checks your appointment and provides a horse and route papers for the inspection. The papers let you use the staff passage.\n\nReturn to the receiving hall and take its lower door to bypass the Ox Head and Horse Face guard rooms. The staff passage rejoins the longer route before the Executioner’s gate; it does not go around that gate.",
        ],
        () => {
          g.assistance.inspection = true;
          g.refreshDoors();
        },
        true,
        null,
        {
          source:
            "Zhao Tai, printed p. 134: appointment and horse for inspection.",
          adaptation:
            "The route papers and two-room shortcut turn the inspection assignment into a game route choice.",
        },
      );
    else if (r.kind === "ritual")
      this.showScene(
        [
          "The onward escort",
          "The attendant offers an escort to the next court. When you are ready to leave, walk through the ONWARD door in this room’s south wall. You can use this door even if you have not defeated the Hammer Warden. You can explore the remaining rooms before leaving.",
          "The nearby display shows how living families seek help for ancestors who have died. With help from priests, they draw paper figures through a ritual cylinder. The figures stand for their ancestors leaving hell to begin a new life in heaven. Your escort takes you to the next court, where your search for the lifespan register continues. It is separate from the ceremony shown here.",
        ],
        () => {
          g.assistance.ritual = true;
        },
        true,
        null,
        {
          source:
            "Brashier A-series Court 6: the cylinder ceremony and heavenly rebirth.",
          adaptation:
            "The onward escort is an invented travel option. It is separate from the ceremony and from Zhao Tai’s account of the three release recipients and the Buddha’s wider release.",
        },
      );
    else if (r.kind === "records")
      this.showScene(
        [
          "An altered record in Journey to the West",
          "In Journey to the West, Emperor Taizong visits the underworld. Judge Cui Jue finds that Taizong is due to die in his thirteenth year as emperor. Cui adds two brushstrokes to the written number, changing the date to his thirty-third year as emperor. The judges then allow Taizong twenty more years of life.",
          "Your own case follows Zhao Tai’s story instead. The officials read the thirty years already remaining in his record; they do not add years. This comparison does not change your lifespan or your ending.",
        ],
        () => {},
        true,
        null,
        {
          source:
            "Journey to the West, chapter 11: Cui Jue alters Taizong’s recorded death date. Zhao Tai, printed p. 137: thirty years already remain.",
          adaptation:
            "The comparison is an optional document placed in Court 8. The two accounts explain a return to life differently. The journal’s source notes link to the Chinese text of Journey to the West.",
        },
      );
    else if (n === 8 && r.id === "arrival") {
      const road = g.plan.rooms.find((q) => q.id === "road");
      if (road.resolution === "unresolved" && g.loanStatus === "none")
        this.showScene(
          [
            "Borrow help for the hungry spirits",
            "Hungry spirits block the road ahead. The official offers to lend you resources to satisfy them. With their needs met, you can pass peacefully and use the shortcut.\n\nIn return, you promise to repay the loan and support religious ceremonies after returning to life. Accepting costs no coins during this run. Your repayment is described in the ending.",
          ],
          () => {},
          true,
          [
            {
              label: "Accept help and promise repayment",
              action: () => this.acceptLoan(),
            },
            { label: "Continue without borrowing", action: () => {} },
          ],
          {
            source:
              "Journey to the West, chapter 11: Judge Cui guarantees a loan from Xiang Liang’s underworld deposit so Taizong can pass the hungry ghosts. Chapters 11–12 describe his promised religious support; see the journal’s source notes.",
            adaptation:
              "In the novel, Xiang Liang lends the money and Judge Cui guarantees repayment. The game simplifies their roles into one court official who offers help in exchange for your promise to repay. This is not part of Zhao Tai’s journey. Repayment is narrated in the ending, not charged to the player’s inventory.",
          },
        );
      else
        this.showScene([
          "The passage account",
          g.loanStatus === "owed"
            ? "The hungry spirits have received help. Their road is safe, and the shortcut is open. Your promise to repay the help and support religious ceremonies will be fulfilled after you return home."
            : "The road is already clear. You can continue without borrowing help.",
        ]);
    } else if (r.kind === "optional")
      this.showScene(
        g.court.optional,
        () => {},
        true,
        null,
        g.court.optionalBasis || {
          source: g.proceedings.definition.source,
          adaptation: g.proceedings.definition.adaptation,
          references: COURT_REFERENCES[n],
        },
      );
    else if (r === g.plan.sceneRoom) this.presentCase();
    else
      this.showScene(
        [
          r.id === "arrival"
            ? `${g.court.king} · magistrate`
            : "The court attendant",
          r.id === "arrival"
            ? "Follow the open doors to this court’s main encounter. The people there will explain their situation. Your own life record is being held farther ahead, in Court 10."
            : "This room is safe. Follow the open doors to continue. Press J if you need to check the map or reread an account.",
        ],
        () => {},
        false,
      );
  }
  finale() {
    const g = this.game;
    if (g.player.dead || !g.bossResolved || !g.proceedings.complete()) return;
    g.combat.clearEncounter();
    this.showScene(
      [
        "The original register",
        "The record keeper opens a woven rattan box and consults the old lifespan register. It shows thirty years still to live: an evil ghost took you before your life was due to end. On that evidence, the official orders your return home. The register is left unchanged.",
        "At the neighboring gate, a soul departs for a new birth. You are sent back to the body your family has preserved. You will wake among the people you knew, with the remaining years of your existing life ahead of you.",
        g.proceedings.returnAccount(),
        g.loanStatus === "owed"
          ? "You repay the help borrowed for the hungry spirits and support the ceremonies you promised. The obligation that began on the underworld road is fulfilled after your return."
          : "Your journey ends at home. The commitments you made continue in daily conduct, compassionate giving and religious observance for the dead.",
      ],
      () => {
        if (g.loanStatus === "owed") g.loanStatus = "repaid";
        this.recordDeparture();
        g.outcome = "returned";
        g.state = STATE.WIN;
      },
      true,
      null,
      {
        source:
          "Zhao Tai, printed pp. 136–137: practice, the old register and return.",
        adaptation:
          "The visitor, ten-court itinerary and combat route are adaptations; the old-register finding and household practice follow Zhao Tai’s account.",
      },
    );
  }
}
