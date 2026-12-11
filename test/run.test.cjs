const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const {
  setup,
  enter,
  resolve,
  finishScenes,
  court,
} = require("./courts-harness.cjs");

const idle = { mx: 0, my: 0, shootDir: null };

test("seeded plans preserve cardinal connectivity and story anchors across 200 courts", () => {
  const { context } = setup();
  const planFor = vm.runInContext("createCourtRunPlan", context);
  const courts = context.courts;
  const signature = (plan) =>
    JSON.stringify(
      plan.rooms.map((r) => [r.id, r.gx, r.gy, r.seed, r.formation]),
    );
  const variants = new Set();
  for (let seed = 1; seed <= 20; seed++)
    for (const definition of courts) {
      const plan = planFor(definition, seed);
      assert.equal(
        new Set(plan.rooms.map((r) => `${r.gx}/${r.gy}`)).size,
        plan.rooms.length,
      );
      const visited = new Set([plan.start]),
        queue = [plan.start];
      for (const room of queue)
        for (const door of Object.values(room.doors)) {
          assert.equal(
            Math.abs(room.gx - door.to.gx) + Math.abs(room.gy - door.to.gy),
            1,
          );
          assert.ok(
            Object.values(door.to.doors).some((back) => back.to === room),
          );
          if (!visited.has(door.to)) {
            visited.add(door.to);
            queue.push(door.to);
          }
        }
      assert.equal(visited.size, plan.rooms.length);
      assert.equal(plan.rooms.filter((r) => r.kind === "treasure").length, 0);
      assert.equal(plan.rooms.filter((r) => r.kind === "shop").length, 0);
      assert.equal(plan.rooms.filter((r) => r.kind === "challenge").length, 0);
      assert.ok(plan.sceneRoom && plan.exitRoom);
      assert.ok(
        !Object.values(plan.exitRoom.doors).some((door) =>
          ["treasure", "shop", "challenge"].includes(door.to.kind),
        ),
        "Supplies must be reachable before the ending",
      );
      if (definition.id === 3)
        assert.equal(plan.start.doors.down.requirement, "inspection");
      assert.equal(signature(plan), signature(planFor(definition, seed)));
      if (definition.id === 4) variants.add(signature(plan));
    }
  assert.ok(variants.size > 15);
});

function reachUpgradeChoice(g) {
  let pages = 0;
  while (g.state === "story" && g.scene.kind !== "supply") {
    assert.ok(pages++ < 20);
    g.story.advance(true);
  }
  assert.equal(g.scene?.kind, "supply");
}

test("arrival upgrades appear automatically, cost nothing, apply once and reset on restart", () => {
  const { g } = setup("full");
  g.start("full", 12345);
  reachUpgradeChoice(g);
  const room = g.room,
    offers = room.offers;
  for (const offer of offers) {
    assert.ok(g.scene.lines[0].includes(offer.context));
    assert.ok(g.scene.lines[0].includes(offer.desc));
  }
  assert.match(g.scene.lines[0], /combat powers are invented/);
  assert.equal(g.player.items.length, 0);
  g.story.advance(true);
  assert.equal(
    g.scene.kind,
    "supply",
    "reading skip must not discard a choice",
  );
  g.story.choose(0);
  assert.equal(g.player.items.length, 1);
  assert.equal(g.player.items[0].id, offers[0].id);
  assert.equal(
    g.scene.title,
    g.court.scene[0],
    "arrival case follows the choice",
  );
  g.loot.claim(room, offers[1]);
  assert.equal(g.player.items.length, 1);
  finishScenes(g);
  enter(g, "lesson");
  enter(g, "arrival");
  assert.equal(
    g.state,
    "playing",
    "returning to the lobby must not repeat the offer",
  );
  assert.equal(g.room.rewardClaimed, true);
  g.routeIndex = g.route.indexOf(9);
  g.loadCourt();
  g.presentPendingScene();
  reachUpgradeChoice(g);
  g.story.choose(0);
  assert.equal(g.player.coins, 0, "Court 9's upgrade is also free");
  assert.equal(g.player.items.length, 2);
  g.start("slice", g.seed);
  reachUpgradeChoice(g);
  assert.equal(g.player.items.length, 0);
  assert.equal(g.player.coins, 0);
  const skippedRoom = g.room;
  g.story.choose(2);
  finishScenes(g);
  g.loot.claim(skippedRoom, skippedRoom.offers[0]);
  assert.equal(
    g.player.items.length,
    0,
    "declining resolves the floor's choice",
  );
});

test("room rewards cannot be farmed and peaceful assistance grants no combat loot", () => {
  const { g } = setup();
  enter(g, "boss");
  resolve(g);
  const room = g.room;
  const count = room.pickups.length;
  g.loot.reward(room);
  assert.equal(room.pickups.length, count);
  const coin = room.pickups.find((p) => p.kind === "coin");
  g.player.x = coin.x;
  g.player.y = coin.y;
  g.loot.update();
  g.loot.update();
  assert.equal(g.player.coins, 1);
  enter(g, "arrival");
  enter(g, "lesson");
  assert.equal(
    room.pickups.some((p) => p.kind === "coin"),
    false,
  );
  court(g, 8);
  g.story.acceptLoan();
  const road = g.plan.rooms.find((r) => r.id === "road");
  assert.equal(road.resolution, "peaceful");
  assert.equal(road.pickups.length, 0);
});

test("animal-only encounters never grant supplies, while enforcers and wardens still can", () => {
  const { g } = setup();
  let guardRewards = 0;
  for (let seed = 0; seed < 40; seed++) {
    g.start("full", seed);
    finishScenes(g);
    court(g, 8);
    enter(g, "approach");
    assert.ok(
      g.enemies.every((enemy) => ["dog", "cattle"].includes(enemy.type)),
    );
    const room = g.room;
    const before = [g.player.coins, g.player.items.length];
    resolve(g);
    assert.equal(room.resolution, "combat");
    assert.equal(room.pickups.length, 0, `Animal-only reward at seed ${seed}`);
    assert.deepEqual([g.player.coins, g.player.items.length], before);
    assert.doesNotMatch(g.notice, /collect supplies/);
    assert.ok(Object.values(room.doors).some((door) => door.open));
    g.loot.reward(room);
    enter(g, "arrival");
    enter(g, "approach");
    assert.equal(room.pickups.length, 0, "Revisits must not create a reward");
    enter(g, "boss");
    resolve(g);
    assert.equal(
      g.room.pickups.length,
      2,
      "The warden retains its normal supplies",
    );
    court(g, 3);
    enter(g, "guardA");
    assert.ok(g.enemies.every((enemy) => enemy.type === "ox"));
    resolve(g);
    guardRewards += g.room.pickups.length;
  }
  assert.ok(guardRewards > 0, "Ox Head is an enforcer, not an animal victim");
});

test("mixed encounter supplies do not depend on which enemy is defeated last", () => {
  const { g } = setup();
  const outcomes = [];
  for (const lastType of ["cattle", "spirit"]) {
    g.start("full", 1);
    finishScenes(g);
    court(g, 8);
    enter(g, "road");
    // Fix both pickup rolls independently of optional room placement.
    g.room.seed = 17;
    const last = g.enemies.find((enemy) => enemy.type === lastType);
    for (const enemy of g.enemies)
      if (enemy !== last) g.damageEnemy(enemy, enemy.hp);
    g.player.invuln = 1;
    g.update(1 / 60, idle);
    assert.equal(
      g.enemies.length,
      1,
      "Earlier defeats must leave the active roster",
    );
    resolve(g);
    outcomes.push(Array.from(g.room.pickups, (pickup) => pickup.kind));
  }
  assert.deepEqual(outcomes[0], outcomes[1]);
  assert.deepEqual(outcomes[0], ["coin", "health"]);
});

test("upgrade combinations change real projectiles and preserve baseline movement", () => {
  const { g, context } = setup("slice");
  const items = vm.runInContext("COURT_ITEMS", context);
  for (const id of ["twin", "mirror", "lantern", "bamboo", "ink"])
    g.player.addItem(items.find((i) => i.id === id));
  g.player.update(1 / 60, { ...idle, shootDir: "right" }, g);
  assert.equal(g.tears.length, 3);
  for (const tear of g.tears) {
    assert.equal(tear.homing, true);
    assert.equal(tear.piercing, true);
    assert.equal(tear.spectral, true);
    assert.equal(tear.bounce, 1);
  }
  const shot = g.tears[1];
  shot.x = 830;
  shot.vx = 470;
  g.updateTears(1 / 30);
  assert.ok(shot.vx < 0);
  assert.equal(shot.bounce, 0);
  const speed = g.player.stats.speed;
  g.player.addItem(items.find((i) => i.id === "sandals"));
  assert.equal(g.player.stats.speed, speed + 24);
});

test("journal-only introductions preserve their text and still require the court case", () => {
  const { g } = setup();
  g.showGuides = false;
  g.start("full", 41);
  g.story.advance(true);
  assert.equal(g.state, "story");
  assert.equal(g.scene.kind, "supply");
  g.story.choose(2);
  assert.equal(g.scene.title, g.court.scene[0]);
  assert.equal(g.introduced.has(1), true);
  assert.equal(g.presented.has(1), false);
  assert.ok(g.journal.some((entry) => entry.title.startsWith("Court 1 ·")));
});

test("sprite playback selects directional frames and respects warning, defeat and reduced motion", () => {
  const { context } = setup();
  const animation = vm.runInContext("CourtAnimation", context);
  const rows = ["up", "left", "down", "right"].map(
    (headDir) => animation.frame({ vx: 100, headDir }, 0.25).row,
  );
  assert.deepEqual(rows, [0, 1, 2, 3]);
  assert.equal(animation.frame({ vx: 100 }, 0.25).animation, "walk");
  assert.notEqual(
    animation.frame({ vx: 100 }, 0.1).frame,
    animation.frame({ vx: 100 }, 0.4).frame,
  );
  assert.equal(animation.frame({ firing: true }, 0.1).animation, "spellcast");
  assert.equal(animation.frame({ warning: 0.5 }, 1).animation, "slash");
  assert.equal(animation.frame({ defeat: 0.8 }, 1).animation, "hurt");
  assert.equal(
    animation.frame({ motion: false, vx: 100, firing: true }, 1).animation,
    "idle",
  );
});

test("every animated layer samples valid cells in the actual vendored PNGs", () => {
  const fs = require("node:fs"),
    path = require("node:path");
  const { context } = setup();
  let samples = 0,
    loaded = 0;
  const paint = new Proxy(
    {},
    {
      get: (_, key) =>
        key === "drawImage"
          ? (image, sx, sy, sw, sh, ...destination) => {
              if (destination.length !== 4) return;
              samples++;
              assert.ok(
                sx >= 0 &&
                  sy >= 0 &&
                  sx + sw <= (image.naturalWidth || image.width) &&
                  sy + sh <= (image.naturalHeight || image.height),
                `${image.src}: ${sx},${sy},${sw},${sh}`,
              );
            }
          : () => {},
      set: () => true,
    },
  );
  context.document.createElement = () => ({ getContext: () => paint });
  context.Image = class {
    set src(value) {
      this.source = value;
      const png = fs.readFileSync(path.join(__dirname, "..", value));
      this.naturalWidth = png.readUInt32BE(16);
      this.naturalHeight = png.readUInt32BE(20);
      loaded++;
      this.onload();
    }
    get src() {
      return this.source;
    }
  };
  const animation = vm.runInContext("CourtAnimation", context);
  animation.load();
  assert.equal(loaded, 8);
  for (let courtId = 1; courtId <= 10; courtId++)
    for (const kind of [
      "soul",
      "king",
      "clerk",
      "guard",
      "ox",
      "horse",
      "boss",
      "monk",
      "dog",
      "cattle",
      "mount",
    ])
      for (const headDir of ["up", "left", "down", "right"])
        for (const state of [
          {},
          { vx: 100 },
          { firing: true },
          { warning: 0.8 },
          { active: true, attackTime: 1 },
          { defeat: 0.9 },
        ])
          assert.equal(
            animation.draw(
              paint,
              450,
              270,
              kind,
              { ...state, headDir },
              0.7,
              courtId,
            ),
            true,
          );
  assert.ok(samples > 100);
});

test("room backgrounds stay cached during play and rebuild when late tiles arrive", () => {
  const { context, g } = setup();
  const backdrop = vm.runInContext("CourtBackdrop", context);
  let paints = 0;
  backdrop.paint = () => paints++;
  backdrop.draw(g.ctx, g);
  backdrop.draw(g.ctx, g);
  assert.equal(paints, 1);
  backdrop.revision++;
  backdrop.draw(g.ctx, g);
  backdrop.draw(g.ctx, g);
  assert.equal(paints, 2);
  enter(g, "lesson");
  backdrop.draw(g.ctx, g);
  enter(g, "arrival");
  backdrop.draw(g.ctx, g);
  assert.equal(paints, 3);
});

test("arrival offers include the last unowned ability and exclude owned unique powers", () => {
  const { g, context } = setup();
  const items = vm.runInContext("COURT_ITEMS", context);
  const lantern = items.find((item) => item.id === "lantern");
  for (const item of items.filter((item) => item !== lantern))
    g.player.addItem(item);
  g.routeIndex = g.route.indexOf(9);
  g.loadCourt();
  g.presentPendingScene();
  reachUpgradeChoice(g);
  const room = g.room;
  assert.ok(room.offers.some((item) => item.id === "lantern"));
  g.player.addItem(lantern);
  g.loot.claim(room, lantern);
  assert.equal(room.rewardClaimed, false);
  const offers = g.loot.offers(room);
  assert.ok(
    offers.every(
      (item) => !["lantern", "bamboo", "echo", "ink"].includes(item.id),
    ),
  );
  const before = g.player.items.length;
  g.loot.claim(room, offers[0]);
  assert.equal(g.player.items.length, before + 1);
});

test("dog horizontal animation matches the visible left/right rows in the source sheet", () => {
  const { context } = setup();
  const animation = vm.runInContext("CourtAnimation", context);
  animation.sheets.animals = {};
  const rows = [];
  const paint = {
    save() {},
    restore() {},
    drawImage(image, sx, sy) {
      rows.push(sy);
    },
  };
  for (const headDir of ["left", "right"])
    animation.animal(paint, 0, 0, "dog", { headDir, vx: 20 }, 0.2, 1);
  assert.deepEqual(rows, [160, 192]);
});
