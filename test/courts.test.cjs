const test = require("node:test");
const assert = require("node:assert/strict");
const {
  setup,
  finishScenes,
  enter,
  resolve,
  court,
} = require("./courts-harness.cjs");

test("ten cardinal templates have expected room counts and connected normal routes", () => {
  const { context } = setup();
  const counts = [6, 6, 7, 6, 6, 6, 6, 7, 6, 5];
  for (const c of context.courts) {
    const plan = context.planFor(c);
    assert.equal(plan.rooms.length, counts[c.id - 1]);
    const seen = new Set([plan.start]),
      queue = [plan.start];
    for (const r of queue)
      for (const d of Object.values(r.doors)) {
        assert.equal(Math.abs(r.gx - d.to.gx) + Math.abs(r.gy - d.to.gy), 1);
        if (!d.requirement && !seen.has(d.to)) {
          seen.add(d.to);
          queue.push(d.to);
        }
      }
    assert.equal(seen.size, plan.rooms.length);
  }
});
test("safe scenes open access without combat credit; overlays preserve story and freeze simulation", () => {
  const { g } = setup("slice");
  assert.equal(g.room.resolution, "noncombat");
  assert.ok(g.presented.has(4));
  assert.ok(g.room.doors.right.open);
  g.story.showScene(["Test case", "One line", "Second line"]);
  g.overlay("pause");
  g.overlay("journal");
  const elapsed = g.elapsed;
  g.update(2, { mx: 1, my: 0 });
  assert.equal(g.elapsed, elapsed);
  g.overlay("pause");
  assert.equal(g.overlayStack.at(-1), "journal");
  g.overlay("journal");
  assert.equal(g.overlayStack.at(-1), "pause");
  g.overlay("pause");
  assert.equal(g.state, "story");
  assert.equal(g.scene.index, 0);
});
test("borrowed passage is atomic, traversable, persistent and cannot generate healing or combat credit", () => {
  const { g } = setup();
  court(g, 8);
  const hp = g.player.hp;
  assert.ok(g.story.acceptLoan());
  assert.equal(g.story.acceptLoan(), false);
  enter(g, "road");
  assert.equal(g.room.resolution, "peaceful");
  assert.equal(g.enemies.length, 0);
  assert.ok(Object.values(g.room.doors).every((d) => d.open));
  enter(g, "arrival");
  enter(g, "road");
  assert.equal(g.enemies.length, 0);
  assert.equal(g.player.hp, hp);
  assert.equal(g.bossResolved, false);
  assert.equal(g.story.canExitHere(), false);
});
test("inspection skips ordinary guards but cannot substitute for the major encounter", () => {
  const { g } = setup();
  court(g, 3);
  g.assistance.inspection = true;
  g.refreshDoors();
  assert.ok(g.room.doors.down.open);
  enter(g, "approach");
  assert.equal(g.room.kind, "lesson");
  assert.ok(g.enemies.length);
  resolve(g);
  enter(g, "boss");
  assert.equal(g.story.canExitHere(), false);
});
test("ritual unlock does not depart or heal; committed transfer advances once and heals once", () => {
  const { g } = setup("showcase");
  court(g, 6);
  enter(g, "case");
  enter(g, "ritual");
  g.player.hp = 3;
  g.player.x = g.room.speaker.x;
  g.player.y = g.room.speaker.y + 65;
  g.story.interact();
  finishScenes(g);
  assert.equal(g.player.hp, 3);
  assert.equal(g.routeIndex, 1);
  assert.ok(g.assistance.ritual);
  assert.ok(g.story.depart());
  assert.equal(g.court.id, 10);
  assert.equal(g.player.hp, 5);
  assert.ok(g.assistance.ritualBypass);
  assert.equal(g.courtHistory[6].obstacle, "bypassed");
  assert.ok(
    g.courtHistory[6].rooms.some(
      (r) => r.title === "Hammer passage" && r.resolution === "unresolved",
    ),
  );
  assert.equal(g.story.depart(), false);
});
test("standalone demo terminates without final disposition, recovery or absent court load", () => {
  const { g } = setup("slice");
  enter(g, "boss");
  resolve(g);
  enter(g, "exit");
  g.player.hp = 3;
  assert.ok(g.story.depart());
  assert.equal(g.outcome, "demo");
  assert.equal(g.state, "win");
  assert.equal(g.player.hp, 3);
  assert.equal(g.court.id, 4);
});
test("simultaneous lethal hazard and boss defeat captures; no clear or recovery wins the frame", () => {
  const { g } = setup("slice");
  enter(g, "boss");
  const boss = g.boss;
  g.damageEnemy(boss, boss.hp);
  g.player.hp = 1;
  g.player.invuln = 0;
  g.hazards = [
    {
      owner: boss,
      x: g.player.x - 30,
      y: g.player.y - 30,
      w: 60,
      h: 60,
      t: 0.99,
      warn: 1,
      duration: 0.3,
      kind: "weight",
    },
  ];
  g.update(0.02, { mx: 0, my: 0, shootDir: null });
  assert.equal(g.state, "dead");
  assert.equal(g.bossResolved, false);
  assert.equal(g.room.resolution, "unresolved");
  assert.equal(g.story.canExitHere(), false);
});
test("all three modes reach their intended terminal state through production resolution and departure logic", () => {
  for (const mode of ["slice", "showcase", "full"]) {
    const { g } = setup(mode);
    let guard = 0;
    while (g.state !== "win") {
      assert.ok(guard++ < 11);
      enter(g, g.plan.sceneRoom.id);
      if (g.court.id === 8) g.story.acceptLoan();
      enter(g, "boss");
      resolve(g);
      if ([4, 5, 10].includes(g.court.id)) enter(g, "exit");
      if (g.court.id !== 10) assert.ok(g.story.depart());
      finishScenes(g);
    }
    assert.equal(g.outcome, mode === "slice" ? "demo" : "returned");
    if (mode === "full") assert.equal(g.loanStatus, "repaid");
  }
});
test("real player projectiles can resolve a lesson with baseline stats and no loot", () => {
  const { g } = setup("slice");
  enter(g, "lesson");
  g.player.x = g.enemies[0].x;
  g.player.y = 370;
  for (let i = 0; i < 600 && g.room.resolution === "unresolved"; i++)
    g.update(1 / 60, { mx: 0, my: 0, shootDir: "up" });
  assert.equal(g.room.resolution, "combat");
  assert.equal(g.player.dead, false);
  assert.equal(g.player.items.length, 0);
  assert.equal(g.player.coins, 0);
  assert.equal(g.enemies.length, 0);
  assert.equal(g.hazards.length, 0);
});
test("all courts render and run their boss patterns without runtime errors", () => {
  const { g } = setup();
  for (let id = 1; id <= 10; id++) {
    court(g, id);
    g.render();
    enter(g, "boss");
    g.player.x = 170;
    g.player.y = 400;
    for (let i = 0; i < 300; i++) {
      g.update(1 / 60, { mx: 0, my: 0, shootDir: "up" });
      if (i % 30 === 0) g.render();
    }
    assert.ok(
      g.enemies.every((e) => Number.isFinite(e.x) && Number.isFinite(e.y)),
    );
    assert.ok(g.hazards.length <= 2);
  }
});

test("restarting during a transition removes its old snapshot and story state", () => {
  const { g } = setup("slice");
  g.goThrough("right");
  assert.ok(g.trans);
  g.state = "title";
  g.start("slice");
  finishScenes(g);
  assert.equal(g.trans, null);
  assert.equal(g.state, "playing");
});

test("arrival interaction cannot present a case anchored later in the court", () => {
  const { g } = setup();
  for (const id of [2, 6, 7, 9]) {
    court(g, id);
    assert.equal(g.presented.has(id), false);
    g.player.x = 450;
    g.player.y = 280;
    g.story.interact();
    finishScenes(g);
    assert.equal(g.presented.has(id), false);
    enter(g, "case");
    assert.ok(g.presented.has(id));
  }
});

test("final transcript remains readable after completion without resuming combat", () => {
  const { g } = setup();
  court(g, 10);
  enter(g, "boss");
  resolve(g);
  enter(g, "exit");
  assert.equal(g.state, "win");
  g.overlay("journal");
  assert.equal(g.overlayStack.at(-1), "journal");
  assert.ok(g.journal.some((j) => j.title === "The original register"));
  g.overlay("journal");
  assert.equal(g.state, "win");
});

test("gate, hammer, pestle and final encounters threaten a stationary central firing position", () => {
  for (const id of [3, 6, 8, 10]) {
    const { g } = setup();
    court(g, id);
    enter(g, "boss");
    g.player.x = 450;
    g.player.y = 400;
    for (
      let i = 0;
      i < 3600 && g.room.resolution === "unresolved" && !g.player.dead;
      i++
    )
      g.update(1 / 60, { mx: 0, my: 0, shootDir: "up" });
    assert.ok(
      g.player.hp < 8,
      `Court ${id} must not leave the central firing lane permanently safe`,
    );
  }
});

test("a diagonal pursuer closes into its actual strike reach", () => {
  const { g } = setup("slice");
  enter(g, "lesson");
  g.player.x = 350;
  g.player.y = 350;
  g.enemies[0].x = 450;
  g.enemies[0].y = 250;
  for (let i = 0; i < 900 && g.player.hp === 8; i++)
    g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
  assert.ok(g.player.hp < 8);
});

test("phase changes cancel committed charges together with their warnings", () => {
  for (const id of [1]) {
    const { g } = setup();
    court(g, id);
    enter(g, "boss");
    const boss = g.boss;
    boss.step = 1;
    boss.cool = 0;
    g.combat.enemyAI(boss, 1 / 60);
    assert.ok(boss.charge);
    assert.ok(g.hazards.length);
    g.damageEnemy(boss, boss.maxHp / 2);
    assert.equal(boss.phase, 2);
    assert.equal(boss.charge, null);
    assert.equal(boss.vx, 0);
    assert.equal(boss.vy, 0);
    assert.equal(g.hazards.length, 0);
  }
});

test("tuning changes reach new runs, enemies, warnings and the health display", () => {
  const { g, context } = setup();
  const vm = require("node:vm");
  vm.runInContext(
    "COURT_TUNING.player.maxHp = 10; COURT_TUNING.enemy.hp = 21; COURT_TUNING.warningSeconds = 1.4;",
    context,
  );
  g.start("full", 123);
  finishScenes(g);
  assert.equal(g.player.hp, 10);
  const enemy = g.combat.makeEnemy("guard", 450, 250);
  assert.equal(enemy.hp, 21);
  g.combat.addHazard(enemy, 100, 100, 60, 60);
  assert.equal(g.hazards[0].warn, 1.4);
  const labels = [];
  // The harness's mock ignores writes; use a small recording context for HUD only.
  const context2 = new Proxy(
    {},
    {
      get: (_, key) =>
        key === "fillText" ? (text) => labels.push(text) : () => {},
    },
  );
  g.renderer.hud(context2);
  assert.ok(labels.includes("HEALTH 10 / 10"));
});

test("defeated assistants are removed without prematurely clearing their boss room", () => {
  const { g } = setup("slice");
  enter(g, "boss");
  const assistant = g.combat.makeEnemy("guard", 600, 180);
  g.enemies.push(assistant);
  g.damageEnemy(assistant, assistant.hp);
  g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
  assert.equal(g.enemies.includes(assistant), false);
  assert.equal(g.room.resolution, "unresolved");
  assert.equal(g.boss.dead, false);
  resolve(g);
  assert.equal(g.room.resolution, "combat");
});

test("targeted weights reach all four playable walls after their warning", () => {
  for (const [x, y] of [
    [75, 255],
    [825, 255],
    [450, 75],
    [450, 465],
  ]) {
    const { g } = setup("slice");
    enter(g, "boss");
    g.player.x = x;
    g.player.y = y;
    for (let frame = 0; frame < 240 && g.player.hp === 8; frame++)
      g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
    assert.ok(
      g.player.hp < 8,
      `A stationary player at (${x}, ${y}) must be reachable`,
    );
  }
});

test("returning to title disposes combat and pending scenes before another mode starts", () => {
  const { g } = setup("slice");
  g.goThrough("right");
  let presented = false;
  g.pendingScene = () => {
    presented = true;
  };
  g.combat.addHazard(g.enemies[0], 100, 100, 60, 60);
  g.returnToTitle();
  for (let i = 0; i < 60; i++)
    g.update(1 / 60, { mx: 1, my: 0, shootDir: "right" });
  assert.equal(presented, false);
  assert.equal(g.state, "title");
  assert.equal(g.room, null);
  assert.equal(g.trans, null);
  assert.equal(g.pendingScene, null);
  assert.equal(g.enemies.length, 0);
  assert.equal(g.hazards.length, 0);
  g.start("full", 123);
  finishScenes(g);
  assert.equal(g.court.id, 1);
  assert.equal(g.player.hp, 8);
  assert.equal(g.room, g.plan.sceneRoom);
});

test("combat HUD stays outside the playable interior on every court", () => {
  const { g } = setup();
  for (let id = 1; id <= 10; id++) {
    court(g, id);
    enter(g, "boss");
    const rectangles = [];
    const paint = new Proxy(
      {},
      {
        get: (_, key) =>
          key === "fillRect"
            ? (...rectangle) => rectangles.push(rectangle)
            : () => {},
      },
    );
    g.renderer.hud(paint);
    for (const [x, y, width, height] of rectangles)
      assert.ok(
        x + width <= 60 || x >= 840 || y + height <= 60 || y >= 480,
        `Court ${id}: HUD overlaps the arena at ${[x, y, width, height]}`,
      );
  }
});

test("door presentation never delays movement, shooting or pause", () => {
  const { g } = setup("slice");
  assert.ok(g.goThrough("right"));
  assert.equal(g.state, "playing");
  const startX = g.player.x;
  g.update(1 / 60, { mx: 1, my: 0, shootDir: "right" });
  assert.ok(g.trans, "blend is still visible");
  assert.ok(g.player.x > startX, "movement responds on the next frame");
  assert.ok(g.tears.length > 0, "firing responds during the blend");
  g.overlay("pause");
  const pausedX = g.player.x,
    pausedBlend = g.trans.k;
  g.update(1 / 60, { mx: 1, my: 0, shootDir: "right" });
  assert.equal(g.player.x, pausedX);
  assert.equal(g.trans.k, pausedBlend);
  g.escape();
  for (let i = 0; i < 20; i++)
    g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
  assert.equal(g.trans, null);
});

test("doorway cases open immediately and cannot be walked past during presentation", () => {
  const { g } = setup();
  court(g, 2);
  enter(g, "fight");
  resolve(g);
  const direction = Object.keys(g.room.doors).find(
    (dir) => g.room.doors[dir].to.id === "case",
  );
  assert.ok(g.goThrough(direction));
  assert.equal(g.state, "story");
  const position = [g.player.x, g.player.y];
  g.update(1 / 60, { mx: 1, my: 1, shootDir: "up" });
  assert.deepEqual([g.player.x, g.player.y], position);
  assert.equal(g.presented.has(2), false);
  finishScenes(g);
  assert.equal(g.presented.has(2), true);
});

test("reduced motion changes presentation without changing combat outcomes", () => {
  const normal = setup("slice").g,
    reduced = setup("slice").g;
  reduced.renderer.reducedMotion = true;
  for (const game of [normal, reduced]) {
    enter(game, "boss");
    for (let i = 0; i < 180; i++) {
      game.update(1 / 60, { mx: 0, my: 0, shootDir: "up" });
      game.render();
    }
  }
  const outcome = (game) =>
    JSON.stringify({
      hp: game.player.hp,
      elapsed: game.elapsed,
      enemies: game.enemies.map(({ x, y, hp }) => ({ x, y, hp })),
      hazards: game.hazards,
    });
  assert.equal(outcome(normal), outcome(reduced));
  assert.equal(reduced.renderer.motionTime, 0);
  assert.ok(normal.renderer.motionTime > 0);
});
