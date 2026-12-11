const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Load the production scripts; only the browser drawing/audio surface is mocked.
function setup(mode = "full", { proceedings = true } = {}) {
  const paint = new Proxy(
    {},
    {
      get: (_, key) =>
        key.startsWith("create") ? () => ({ addColorStop() {} }) : () => {},
      set: () => true,
    },
  );
  const canvas = { getContext: () => paint };
  const context = vm.createContext({
    console,
    document: { createElement: () => canvas },
    window: {},
    Image: class {},
    setTimeout: () => 0,
  });
  const entry = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const scripts = [...entry.matchAll(/<script src="([^"]+)"/g)]
    .map((match) => match[1].split("?")[0])
    .filter((file) => file !== "js/courts-main.js");
  for (const file of scripts)
    vm.runInContext(
      fs.readFileSync(path.join(__dirname, "..", file), "utf8"),
      context,
      { filename: file },
    );
  vm.runInContext(
    'Sfx.enabled=false; globalThis.game=new CourtGame(document.createElement("canvas")); globalThis.courts=COURTS; globalThis.planFor=makeCourtPlan;',
    context,
  );
  const g = context.game;
  g.start(mode, 12345);
  finishScenes(g);
  if (proceedings) finishProceeding(g);
  return { g, context };
}
function finishScenes(g) {
  let count = 0;
  while (
    g.state === "story" &&
    (!g.scene.choices || g.scene.kind === "supply")
  ) {
    assert.ok(count++ < 10);
    if (g.scene.kind === "supply") g.story.choose(2);
    else g.story.advance(true);
  }
}
function finishProceeding(g) {
  if (!g.proceedings.available || g.player.dead) return;
  const position = { x: g.player.x, y: g.player.y };
  let attempts = 0;
  while (!g.proceedings.complete()) {
    assert.ok(
      attempts++ < 4,
      `Proceeding stalled: ${g.court.id}/${g.room.id}/${g.state}/${g.overlayStack}`,
    );
    Object.assign(g.player, g.proceedings.place);
    g.story.interact();
    finishScenes(g);
  }
  Object.assign(g.player, position);
}
function enter(g, id) {
  g.enterRoom(g.plan.rooms.find((r) => r.id === id));
  g.state = "playing";
  g.presentPendingScene();
  finishScenes(g);
  finishProceeding(g);
}
function resolve(g) {
  for (const e of g.enemies) g.damageEnemy(e, e.hp);
  g.player.invuln = 1;
  g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
}
function court(g, id) {
  g.routeIndex = g.route.indexOf(id);
  g.loadCourt();
  g.presentPendingScene();
  finishScenes(g);
  finishProceeding(g);
}

module.exports = {
  setup,
  finishScenes,
  finishProceeding,
  enter,
  resolve,
  court,
};
