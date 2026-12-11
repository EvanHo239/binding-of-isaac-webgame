const test = require("node:test");
const assert = require("node:assert/strict");
const { setup, finishScenes, resolve } = require("./courts-harness.cjs");

function loadCase(g, id) {
  g.routeIndex = g.route.indexOf(id);
  g.loadCourt();
  g.presentPendingScene();
  finishScenes(g);
  if (g.room !== g.plan.sceneRoom) {
    g.enterRoom(g.plan.sceneRoom);
    g.presentPendingScene();
    finishScenes(g);
  }
}
function act(g) {
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  assert.equal(g.state, "story");
  finishScenes(g);
}

test("skipping exposition does not complete a proceeding or open its doors", () => {
  const { g } = setup("slice", { proceedings: false });
  assert.ok(g.presented.has(4));
  assert.equal(g.proceedings.complete(), false);
  assert.ok(Object.values(g.room.doors).every((door) => !door.open));
  g.story.interact(); // Outside the marked station's reach.
  assert.equal(g.proceedings.progress(), 0);
  finishScenes(g);
  act(g);
  assert.equal(g.proceedings.progress(), 1);
  assert.ok(Object.values(g.room.doors).every((door) => !door.open));
  act(g);
  assert.ok(Object.values(g.room.doors).every((door) => door.open));
  assert.equal(g.stats.kills, 0);
  assert.equal(g.bossResolved, false);
});

test("all ten proceedings resolve once through E, retain their accounts and grant no combat rewards", () => {
  const { g } = setup("full", { proceedings: false });
  for (const id of g.route) {
    loadCase(g, id);
    const stats = JSON.stringify(g.player.stats),
      hp = g.player.hp,
      coins = g.player.coins;
    while (!g.proceedings.complete()) {
      const step = g.proceedings.step;
      act(g);
      assert.equal(
        g.journal.filter(
          (entry) => entry.court === id && entry.lines.includes(step.text),
        ).length,
        1,
        `Court ${id}: action transcript must remain available in the journal`,
      );
    }
    const journalSize = g.journal.length;
    act(g); // Revisit the finished object.
    assert.equal(g.journal.length, journalSize);
    assert.equal(JSON.stringify(g.player.stats), stats);
    assert.equal(g.player.hp, hp);
    assert.equal(g.player.coins, coins);
    assert.equal(g.player.items.length, 0);
  }
  assert.equal(Object.keys(g.proceedings.records).length, 10);
  assert.match(
    g.proceedings.returnAccount(),
    /families’ rites.*envoys’ release orders.*Buddha/,
  );
  assert.match(g.proceedings.returnAccount(), /without surviving relatives/);
  assert.match(g.proceedings.returnAccount(), /continuing practice/);
});

test("family rites, release orders and collective deliverance occur separately, with pause preserving their state", () => {
  const { g } = setup("full", { proceedings: false });
  loadCase(g, 6);
  const relatives = { ...g.proceedings.place };
  act(g);
  assert.equal(g.proceedings.progress(), 1);
  assert.ok(
    Math.hypot(
      relatives.x - g.proceedings.place.x,
      relatives.y - g.proceedings.place.y,
    ) > 128,
  );
  g.story.interact(); // Still at the relatives; cannot hear the distant envoys remotely.
  assert.equal(g.proceedings.progress(), 1);
  finishScenes(g);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  g.overlay("pause");
  g.story.advance(true);
  assert.equal(g.proceedings.complete(), false);
  g.escape();
  finishScenes(g);
  assert.equal(g.proceedings.hasEvent(6, "familyRites"), true);
  assert.equal(g.proceedings.hasEvent(6, "releaseOrders"), true);
  assert.equal(g.proceedings.hasEvent(6, "collectiveRelease"), false);
  assert.equal(g.proceedings.complete(), false);
  act(g);
  assert.equal(g.proceedings.hasEvent(6, "collectiveRelease"), true);
  assert.equal(g.proceedings.complete(), true);
  assert.equal(g.assistance.ritual, false);
  assert.equal(g.bossResolved, false);
});

test("the original register remains necessary and a new run discards prior proceedings", () => {
  const { g } = setup("full", { proceedings: false });
  loadCase(g, 10);
  g.enterRoom(g.plan.rooms.find((room) => room.id === "boss"));
  resolve(g);
  g.story.finale();
  assert.equal(g.state, "playing");
  g.enterRoom(g.plan.sceneRoom);
  while (!g.proceedings.complete()) act(g);
  assert.equal(g.outcome, null);
  g.enterRoom(g.plan.exitRoom);
  g.presentPendingScene();
  assert.equal(g.scene.title, "The original register");
  assert.match(g.scene.lines[0], /thirty years.*evil ghost/s);
  finishScenes(g);
  assert.equal(g.outcome, "returned");
  assert.doesNotMatch(
    g.proceedings.returnAccount(),
    /promise made on the terrace/,
  );
  g.start("full", 7654);
  finishScenes(g);
  assert.deepEqual(Object.keys(g.proceedings.records), []);
});

test("case objects and every handoff remain reachable in seeded plans without solid scenery", () => {
  const { g, context } = setup("full", { proceedings: false });
  const vm = require("node:vm");
  const definitions = vm.runInContext("COURT_PROCEEDINGS", context);
  for (let seed = 0; seed < 30; seed++) {
    g.seed = seed;
    for (const id of g.route) {
      loadCase(g, id);
      const definition = definitions[id];
      for (const step of definition.steps) {
        const { x, y } = step.place || definition.place;
        assert.ok(x > 120 && x < 780 && y > 120 && y < 400);
        assert.equal(
          g.room.props.some(
            (prop) =>
              prop.solid && Math.hypot(prop.x - x, prop.y - y) < prop.r + 20,
          ),
          false,
        );
      }
    }
  }
});

test("transport requires service and appointment, and witnessing relief grants no combat clearance", () => {
  const { g, context } = setup("full", { proceedings: false });
  loadCase(g, 3);
  const office = g.plan.rooms.find((room) => room.kind === "office");
  const requestTransport = () => {
    g.enterRoom(office);
    Object.assign(g.player, office.speaker);
    g.story.interact();
    finishScenes(g);
  };
  requestTransport();
  assert.equal(g.assistance.inspection, false);
  g.enterRoom(g.plan.sceneRoom);
  act(g);
  assert.ok(g.proceedings.hasEvent(3, "waterworksService"));
  assert.equal(g.proceedings.hasEvent(3, "inspectionAppointment"), false);
  requestTransport();
  assert.equal(g.assistance.inspection, false);
  g.enterRoom(g.plan.sceneRoom);
  act(g);
  assert.ok(g.proceedings.hasEvent(3, "inspectionAppointment"));
  requestTransport();
  assert.equal(g.assistance.inspection, true);

  loadCase(g, 6);
  const vm = require("node:vm");
  const state = () =>
    JSON.parse(
      vm.runInContext(
        "JSON.stringify(CourtReadingScenes.reliefState(game))",
        context,
      ),
    );
  assert.deepEqual(state(), { rites: false, ordered: false, delivered: false });
  act(g);
  assert.deepEqual(state(), { rites: true, ordered: false, delivered: false });
  act(g);
  assert.deepEqual(state(), { rites: true, ordered: true, delivered: false });
  act(g);
  assert.deepEqual(state(), { rites: true, ordered: true, delivered: true });
  assert.equal(
    g.plan.rooms.find((room) => room.id === "boss").resolution,
    "unresolved",
  );
  assert.equal(g.bossResolved, false);
  assert.equal(g.stats.kills, 0);
  assert.equal(g.loanStatus, "none");
});

test("a proceeding keeps its reading citation through presentation, completion and journal replay", () => {
  const { g, context } = setup("full", { proceedings: false });
  loadCase(g, 6);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  assert.match(g.scene.source, /Zhao Tai.*134–135/);
  assert.match(g.scene.adaptation, /placement/);
  const panel = {
    innerHTML: "",
    querySelector: () => ({ focus() {} }),
    querySelectorAll: () => [],
  };
  const ui = context.createCourtUI(g, panel);
  ui.render();
  assert.match(panel.innerHTML, /Reading & adaptation/);
  assert.match(panel.innerHTML, /134–135/);
  assert.ok(
    panel.innerHTML.indexOf("Reading & adaptation") <
      panel.innerHTML.indexOf("The envoys describe"),
  );
  const title = g.scene.title;
  finishScenes(g);
  const entry = g.journal.find((entry) => entry.title === title);
  assert.match(entry.source, /Zhao Tai/);
  g.overlay("journal");
  ui.render();
  assert.match(panel.innerHTML, /Reading basis: Zhao Tai/);
});

test("animal retribution and transformation require separate inspections without settling borrowed passage", () => {
  const { g } = setup("full", { proceedings: false });
  loadCase(g, 8);
  act(g);
  assert.equal(g.proceedings.complete(), false);
  assert.equal(g.proceedings.hasEvent(8, "transformationRecord"), false);
  assert.ok(Object.values(g.room.doors).every((door) => !door.open));
  act(g);
  assert.equal(g.proceedings.hasEvent(8, "transformationRecord"), true);
  assert.ok(g.room.doors.right.open);
  assert.equal(g.room.doors.down.open, false);
  assert.equal(g.loanStatus, "none");
  assert.equal(
    g.plan.rooms.find((room) => room.id === "road").resolution,
    "unresolved",
  );
  assert.equal(g.stats.kills, 0);
  assert.equal(g.player.items.length, 0);
});

test("introductions, case explanations and completed revisits keep their source disclosures", () => {
  const { g } = setup("full", { proceedings: false });
  g.start("full", 2468);
  g.story.advance(true);
  assert.equal(g.scene.kind, "guide");
  assert.match(g.scene.source, /Zhao Tai/);
  g.story.advance(true);
  assert.equal(g.scene.kind, "supply");
  g.story.choose(2);
  assert.match(g.scene.source, /Zhao Tai/);
  finishScenes(g);
  while (!g.proceedings.complete()) act(g);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  assert.match(g.scene.source, /Zhao Tai/);
  assert.match(g.scene.adaptation, /placement/);
});

test("a distant speaker does not interrupt the handoff to the next case object", () => {
  const { g } = setup("slice", { proceedings: false });
  act(g); // Compare measures at (450,225), 200 pixels from the magistrate.
  assert.equal(g.proceedings.progress(), 1);
  g.story.interact();
  assert.equal(g.state, "playing");
  Object.assign(g.player, { x: g.room.speaker.x, y: g.room.speaker.y + 65 });
  g.story.interact();
  assert.equal(g.scene.title, "The grain merchant");
  finishScenes(g);
  assert.equal(g.proceedings.progress(), 1);
  act(g);
  assert.equal(g.proceedings.complete(), true);
});

test("the short route attributes the earlier testimony to Zhao Tai instead of inventing a skipped encounter", () => {
  const { g } = setup("showcase", { proceedings: false });
  loadCase(g, 10);
  act(g);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  assert.equal(g.visited.has(1), false);
  assert.doesNotMatch(g.scene.lines.join(" "), /your first testimony/);
  assert.match(g.scene.lines.join(" "), /Zhao Tai’s earlier testimony/);
});
