const test = require("node:test");
const assert = require("node:assert/strict");
const { setup, enter, resolve, finishScenes } = require("./courts-harness.cjs");

const south = { mx: 0, my: 1, shootDir: null };
function walkSouth(g, x = 450) {
  Object.assign(g.player, { x, y: 420, vx: 0, vy: 0 });
  for (let frame = 0; frame < 60; frame++) g.update(1 / 60, south);
}
function clearPracticeCourt(g) {
  enter(g, "boss");
  resolve(g);
  enter(g, "exit");
}

test("the onward doorway requires the case and guard, then advances by walking without E", () => {
  const { g } = setup("slice", { proceedings: false });
  enter(g, "exit");
  assert.equal(g.getDoor("down"), undefined);
  walkSouth(g);
  assert.equal(g.outcome, null);
  clearPracticeCourt(g);
  assert.equal(
    g.getDoor("down"),
    undefined,
    "combat alone cannot open departure",
  );
  enter(g, "arrival");
  enter(g, "exit");
  assert.ok(g.getDoor("down").onward);
  Object.assign(g.player, { x: 450, y: 420 });
  g.story.interact();
  assert.equal(
    g.outcome,
    null,
    "E at the former floor marker no longer departs",
  );
  walkSouth(g, 350);
  assert.equal(g.outcome, null, "the wall outside the door remains solid");
  walkSouth(g);
  assert.equal(g.outcome, "demo");
  assert.equal(g.departed.size, 1);
});

test("onward travel is frozen during story or overlays and unavailable after death", () => {
  const { g } = setup("slice");
  clearPracticeCourt(g);
  g.overlay("pause");
  walkSouth(g);
  assert.equal(g.goThrough("down"), false);
  assert.equal(g.outcome, null);
  g.overlay("pause");
  g.story.showScene(["Departure", "The door is open."]);
  walkSouth(g);
  assert.equal(g.goThrough("down"), false);
  assert.equal(g.outcome, null);
  finishScenes(g);
  g.player.dead = true;
  assert.equal(g.getDoor("down"), undefined);
  assert.equal(g.goThrough("down"), false);
});

test("opening the onward door repaints the wall without changing map connections", () => {
  const { g, context } = setup("slice");
  const createElement = context.document.createElement;
  context.document.createElement = () => ({ ...createElement() });
  enter(g, "exit");
  g.render();
  const closedBackdrop = g.room.backdrop;
  const connections = Object.keys(g.room.doors);
  g.bossResolved = true;
  g.render();
  assert.notEqual(g.room.backdrop, closedBackdrop);
  assert.equal(g.room.backdropOnwardOpen, true);
  assert.deepEqual(Object.keys(g.room.doors), connections);
  const openBackdrop = g.room.backdrop;
  g.render();
  assert.equal(g.room.backdrop, openBackdrop, "unchanged wall remains cached");
});

test("all generated departure rooms reserve the south wall; Court 10 has no onward door", () => {
  const { g } = setup();
  for (let seed = 0; seed < 20; seed++) {
    g.seed = seed;
    for (let index = 0; index < g.route.length; index++) {
      g.routeIndex = index;
      g.loadCourt();
      assert.equal(g.plan.exitRoom.doors.down, undefined);
      if (g.court.id === 6)
        assert.equal(
          g.plan.rooms.find((r) => r.id === "ritual").doors.down,
          undefined,
        );
    }
  }
  g.room = g.plan.exitRoom;
  g.presented.add(10);
  g.proceedings.complete = () => true;
  g.bossResolved = true;
  assert.equal(g.getDoor("down"), undefined);
});
