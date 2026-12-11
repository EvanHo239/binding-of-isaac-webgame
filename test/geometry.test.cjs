const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const { setup, court, enter } = require("./courts-harness.cjs");

const idle = { mx: 0, my: 0, shootDir: null };

test("all seeded rooms preserve a clear cross-route and reachable interactions", () => {
  const { context, g } = setup();
  const planFor = vm.runInContext("createCourtRunPlan", context);
  for (let seed = 1; seed <= 20; seed++)
    for (const definition of context.courts) {
      const plan = planFor(definition, seed);
      for (const room of plan.rooms) {
        const free = (x, y) =>
          room.props.every(
            (p) =>
              !p.solid ||
              Math.hypot(x - p.x, y - p.y) >=
                p.collisionRadius + g.player.r + 8,
          );
        // A generous clear cross connects every door, not merely a pixel-sized path.
        for (let x = 90; x <= 810; x += 10)
          for (const y of [250, 270, 290])
            assert.ok(
              free(x, y),
              `${definition.id}/${room.id}: horizontal route`,
            );
        for (let y = 90; y <= 450; y += 10)
          for (const x of [430, 450, 470])
            assert.ok(
              free(x, y),
              `${definition.id}/${room.id}: vertical route`,
            );
        for (const [x, y] of [
          [420, 295],
          [480, 295],
          [450, 330],
          [450, 420],
        ])
          assert.ok(free(x, y));
        if (room.speaker) assert.ok(free(room.speaker.x, room.speaker.y + 65));
        if (["treasure", "shop"].includes(room.kind))
          assert.equal(room.props.length, 0);
      }
    }
});

test("coins, health and supply displays never impede movement or open a menu automatically", () => {
  const { g } = setup();
  enter(g, "treasure");
  g.player.x = 390;
  g.player.y = 320;
  g.room.pickups = [{ kind: "coin", x: 390, y: 295 }];
  for (let i = 0; i < 60; i++) g.update(1 / 60, { ...idle, my: -1 });
  assert.ok(g.player.y < 180);
  assert.equal(g.player.coins, 1);
  assert.equal(g.player.items.length, 0);
  assert.equal(g.state, "playing");
  assert.equal(g.scene, null);
});

test("exact-center overlaps escape, and real spawns never start inside obstacles", () => {
  const { g } = setup();
  court(g, 5);
  enter(g, "fight");
  for (const e of g.enemies)
    for (const p of g.room.props)
      assert.ok(Math.hypot(e.x - p.x, e.y - p.y) >= p.collisionRadius + e.r);
  const prop = g.room.props[0];
  Object.assign(g.player, { x: prop.x, y: prop.y, vx: 0, vy: 0 });
  g.collidePlayer();
  assert.ok(
    Math.hypot(g.player.x - prop.x, g.player.y - prop.y) >=
      prop.collisionRadius + g.player.r,
  );
  const enemy = g.combat.makeEnemy("guard", prop.x, prop.y);
  assert.ok(
    Math.hypot(enemy.x - prop.x, enemy.y - prop.y) >=
      prop.collisionRadius + enemy.r,
  );
});

test("pursuers steer past a blade root instead of pushing into it indefinitely", () => {
  const { g } = setup();
  court(g, 5);
  enter(g, "fight");
  const prop = g.room.props[0];
  const enemy = g.combat.makeEnemy("guard", prop.x - 90, prop.y);
  enemy.cool = 99;
  g.enemies = [enemy];
  g.player.x = prop.x + 110;
  g.player.y = prop.y;
  for (let i = 0; i < 240; i++) g.combat.enemyAI(enemy, 1 / 60);
  assert.ok(enemy.x > prop.x + 40, JSON.stringify({ x: enemy.x, y: enemy.y }));
  assert.ok(
    Math.hypot(enemy.x - prop.x, enemy.y - prop.y) >=
      prop.collisionRadius + enemy.r,
  );
});

test("projectiles use the same visible obstacle footprint as body collision", () => {
  const { g } = setup();
  court(g, 5);
  enter(g, "fight");
  const prop = g.room.props[0];
  g.player.x = prop.x - 90;
  g.player.y = prop.y;
  g.player.update(1 / 60, { ...idle, shootDir: "right" }, g);
  const tear = g.tears[0];
  tear.x = prop.x - prop.collisionRadius - tear.r + 1;
  tear.y = prop.y;
  tear.vx = 0;
  tear.vy = 0;
  g.updateTears(0);
  assert.equal(g.tears.length, 0);
});

test("E at a supply room doorway is harmless and never assumes a dialogue speaker", () => {
  const { g } = setup();
  for (const [courtId, kind] of [
    [1, "treasure"],
    [9, "shop"],
  ]) {
    court(g, courtId);
    enter(g, kind);
    for (const [x, y] of [
      [116, 270],
      [784, 270],
      [450, 424],
      [450, 90],
    ]) {
      Object.assign(g.player, { x, y });
      assert.doesNotThrow(() => g.story.interact());
      assert.equal(g.state, "playing");
      assert.equal(g.player.items.length, 0);
    }
    Object.assign(g.player, { x: 450, y: 300 });
    g.story.interact();
    assert.equal(g.state, "story");
    g.story.choose(2);
  }
});
