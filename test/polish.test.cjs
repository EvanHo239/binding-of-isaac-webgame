const test = require("node:test");
const assert = require("node:assert/strict");
const { setup, finishScenes, enter } = require("./courts-harness.cjs");

const idle = { mx: 0, my: 0, shootDir: null };

test("all ten arrival guides explain setting, tasks, inspiration and tactics without granting case credit", () => {
  const { g, context } = setup();
  const guides = require("node:vm").runInContext("COURT_GUIDES", context);
  for (let id = 1; id <= 10; id++) {
    g.start("full", 123);
    g.routeIndex = id - 1;
    g.loadCourt();
    g.presentPendingScene();
    assert.equal(g.scene.kind, "guide");
    assert.equal(g.scene.lines.length, 4);
    assert.equal(g.scene.lines[0], guides[id].meaning);
    assert.ok(g.scene.lines.every((line) => line.length > 100));
    assert.equal(g.presented.has(id), false);
    g.story.advance(true);
    assert.equal(g.introduced.has(id), true);
    assert.equal(g.presented.has(id), false);
    finishScenes(g);
    assert.equal(g.presented.has(id), g.plan.sceneRoom === g.plan.start);
    assert.ok(
      g.journal.some((entry) => entry.title.startsWith(`Court ${id} ·`)),
    );
    g.enterRoom(g.plan.start);
    assert.equal(
      g.pendingScene,
      null,
      "returning to arrival does not force a repeat briefing",
    );
  }
});

test("court casting keeps its four-shot cadence and movement uses the actual velocity", () => {
  const { g } = setup("slice");
  for (let i = 0; i < 600; i++)
    g.player.update(1 / 60, { ...idle, shootDir: "right" }, g);
  assert.equal(
    g.tears.length,
    40,
    "floating-point roundoff must not add firing frames",
  );
  assert.equal(g.player.headDir, "right");
  assert.equal(g.player.walkPhase, 0);
  for (let i = 0; i < 12; i++)
    g.player.update(1 / 60, { mx: 1, my: 1, shootDir: "up" }, g);
  assert.ok(
    Math.abs(Math.hypot(g.player.vx, g.player.vy) - g.player.stats.speed) <
      1e-6,
  );
  assert.equal(g.player.headDir, "up", "aim remains independent of movement");
  assert.ok(g.player.walkPhase > 0);
  for (let i = 0; i < 12; i++) g.player.update(1 / 60, idle, g);
  const phase = g.player.walkPhase;
  for (let i = 0; i < 12; i++) g.player.update(1 / 60, idle, g);
  assert.equal(
    g.player.walkPhase,
    phase,
    "standing still stops the walk cycle",
  );
});

test("blade lanes commit a readable cross without tracking or exceeding the hazard cap", () => {
  const { g } = setup();
  g.routeIndex = 4;
  g.loadCourt();
  finishScenes(g);
  enter(g, "boss");
  g.boss.phase = 2;
  g.boss.cool = 0;
  g.combat.enemyAI(g.boss, 1 / 60);
  assert.equal(g.hazards.length, 2);
  assert.ok(g.hazards.every((h) => h.kind === "blade" && h.warn === 1));
  assert.ok(g.hazards.some((h) => h.w < h.h));
  assert.ok(g.hazards.some((h) => h.w > h.h));
  const marks = g.hazards.map(({ x, y, w, h }) => [x, y, w, h]);
  g.player.x += 100;
  g.player.y += 50;
  g.combat.enemyAI(g.boss, 1 / 60);
  assert.deepEqual(
    g.hazards.map(({ x, y, w, h }) => [x, y, w, h]),
    marks,
  );
});

test("targeted timber and pestle attacks reach the playable edges with fixed warnings", () => {
  const { g } = setup();
  for (const id of [6, 8]) {
    g.routeIndex = id - 1;
    g.loadCourt();
    finishScenes(g);
    enter(g, "boss");
    for (const [x, y] of [
      [75, 270],
      [825, 270],
      [450, 75],
      [450, 465],
    ]) {
      g.hazards = [];
      g.player.x = x;
      g.player.y = y;
      g.boss.cool = 0;
      g.combat.enemyAI(g.boss, 1 / 60);
      const h = g.hazards[0];
      assert.ok(
        h &&
          x + 15 > h.x &&
          x - 15 < h.x + h.w &&
          y + 15 > h.y &&
          y - 15 < h.y + h.h,
      );
      assert.ok(h.warn >= 1, "reaching an edge never removes the warning");
    }
  }
});

test("hit recoil and defeat echoes cannot move warnings or keep combat alive", () => {
  const { g } = setup("slice");
  enter(g, "boss");
  const boss = g.boss;
  g.combat.addHazard(boss, 400, 250, 84, 140, "weight");
  const position = [boss.x, boss.y, g.hazards[0].x, g.hazards[0].y];
  g.damageEnemy(boss, 1, boss.x - 40, boss.y);
  assert.ok(boss.recoilX > 0);
  g.render();
  assert.deepEqual([boss.x, boss.y, g.hazards[0].x, g.hazards[0].y], position);
  g.damageEnemy(boss, boss.hp, boss.x - 40, boss.y);
  g.update(1 / 60, idle);
  assert.equal(g.enemies.length, 0);
  assert.equal(g.bossResolved, true);
  assert.equal(g.hazards.length, 0);
  assert.equal(g.renderer.departingActors.length, 1);
  for (let i = 0; i < 20; i++) g.update(1 / 60, idle);
  assert.equal(g.renderer.departingActors.length, 0);
});

test("a phase-two blade cross waits for both hazard slots without spending its attack", () => {
  const { g } = setup();
  g.routeIndex = 4;
  g.loadCourt();
  finishScenes(g);
  enter(g, "boss");
  const boss = g.boss;
  boss.phase = 2;
  boss.cool = 0;
  const assistant = g.combat.makeEnemy("guard", 200, 180);
  g.enemies.push(assistant);
  g.combat.addHazard(assistant, 100, 100, 100, 50, "sweep");
  const step = boss.step;
  g.combat.enemyAI(boss, 1 / 60);
  assert.equal(g.hazards.length, 1);
  assert.equal(g.hazards[0].owner, assistant);
  assert.equal(boss.step, step);
  assert.ok(boss.cool <= 0);
  g.combat.updateHazards(1.3);
  g.combat.enemyAI(boss, 1 / 60);
  assert.equal(g.hazards.length, 2);
  assert.ok(
    g.hazards.every((h) => h.owner === boss && h.kind === "blade" && h.t === 0),
  );
  assert.equal(boss.step, step + 1);
});
