const test = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./courts-harness.cjs");
const { createCombatBot } = require("./combat-bot.cjs");

const idle = { mx: 0, my: 0, shootDir: null };
// Test-only navigator. Walks real doors; it never calls enterRoom or assigns position.
function navigator(g) {
  let route = [],
    key = "";
  return (target, name) => {
    const nextKey = `${g.court.id}/${g.room.id}/${name}`;
    if (key !== nextKey) {
      key = nextKey;
      const nodes = [];
      for (let x = 90; x <= 810; x += 30)
        for (let y = 90; y <= 450; y += 30)
          if (
            !g.room.props.some(
              (o) => o.solid && Math.hypot(x - o.x, y - o.y) < o.r + 24,
            )
          )
            nodes.push({ x, y });
      const closest = (p) =>
        nodes.reduce((a, b) =>
          Math.hypot(a.x - p.x, a.y - p.y) < Math.hypot(b.x - p.x, b.y - p.y)
            ? a
            : b,
        );
      const start = closest(g.player),
        end = closest(target);
      const previous = new Map([[start, null]]),
        queue = [start];
      for (let i = 0; i < queue.length && !previous.has(end); i++)
        for (const node of nodes) {
          const current = queue[i];
          if (
            !previous.has(node) &&
            Math.abs(node.x - current.x) + Math.abs(node.y - current.y) === 30
          ) {
            previous.set(node, current);
            queue.push(node);
          }
        }
      assert.ok(previous.has(end), `No physical path: ${key}`);
      route = [target];
      for (let node = end; node; node = previous.get(node)) route.unshift(node);
    }
    while (
      route.length > 1 &&
      Math.hypot(route[0].x - g.player.x, route[0].y - g.player.y) < 9
    )
      route.shift();
    const p = route[0],
      dx = p.x - g.player.x,
      dy = p.y - g.player.y;
    return {
      mx: Math.abs(dx) > 5 ? Math.sign(dx) : 0,
      my: Math.abs(dy) > 5 ? Math.sign(dy) : 0,
      shootDir: null,
    };
  };
}
function itinerary(id, assisted) {
  if (id === 3)
    return assisted
      ? ["arrival", "office", "arrival", "approach", "boss"]
      : ["arrival", "guardA", "guardB", "approach", "boss"];
  if (id === 6)
    return ["arrival", "lesson", "case", assisted ? "ritual" : "boss"];
  if (id === 8)
    return ["arrival", assisted ? "corridor" : "road", "approach", "boss"];
  if ([4, 5, 10].includes(id))
    return ["arrival", "lesson", "fight", "boss", "exit"];
  return ["arrival", "lesson", "fight", "case", "boss"];
}
function journey(mode, assisted, explore = false) {
  const { g } = setup(mode, { proceedings: false }),
    combat = createCombatBot(g),
    navigate = navigator(g);
  let court = 0,
    stops = [],
    index = 0,
    frames = 0,
    lastRoom = "",
    attemptedLoan = false;
  const trace = [];
  const visitedSupplies = new Set();
  while (!["win", "dead"].includes(g.state) && frames++ < 60 * 30 * 60) {
    if (court !== g.court.id) {
      court = g.court.id;
      stops = itinerary(court, assisted);
      if (explore) {
        if (court === 3) stops.splice(1, 0, "office", "arrival");
        const attached = new Set();
        stops = stops.flatMap((id) => {
          const parent = g.plan.rooms.find((r) => r.id === id);
          const detours = Object.values(parent.doors)
            .map((door) => door.to)
            .filter(
              (room) =>
                ["treasure", "shop"].includes(room.kind) &&
                !attached.has(room.id),
            );
          for (const room of detours) attached.add(room.id);
          return [id, ...detours.flatMap((room) => [room.id, id])];
        });
      }
      index = 0;
    }
    const room = `${court}/${g.room.id}`;
    if (room !== lastRoom) {
      trace.push({ room, hp: g.player.hp });
      lastRoom = room;
    }
    if (g.state === "story") {
      if (g.scene.choices) g.story.choose(explore || assisted ? 0 : 1);
      else g.story.advance(true);
      continue;
    }
    if (g.state !== "playing") {
      g.update(1 / 60, idle);
      continue;
    }
    if (g.room.resolution === "unresolved") {
      g.update(1 / 60, combat());
      continue;
    }
    if (g.proceedings.available && !g.proceedings.complete()) {
      const target = g.proceedings.place;
      if (Math.hypot(g.player.x - target.x, g.player.y - target.y) < 58)
        g.story.interact();
      else
        g.update(
          1 / 60,
          navigate(target, `proceeding-${g.proceedings.progress()}`),
        );
      continue;
    }
    if (explore) {
      const pickup = g.room.pickups.find(
        (p) => p.kind === "coin" || g.player.hp < g.player.stats.maxHp,
      );
      if (pickup) {
        g.update(1 / 60, navigate(pickup, `pickup-${pickup.kind}`));
        continue;
      }
      if (
        ["treasure", "shop"].includes(g.room.kind) &&
        !visitedSupplies.has(room)
      ) {
        if (Math.hypot(g.player.x - 450, g.player.y - 245) < 130) {
          visitedSupplies.add(room);
          if (g.room.kind !== "shop" || g.player.coins >= 3) g.story.interact();
        } else g.update(1 / 60, navigate({ x: 450, y: 330 }, "supplies"));
        continue;
      }
    }
    if (g.room.id === stops[index + 1]) index++;
    // The last combat step can carry the player back through a newly opened door.
    else if (index > 0 && g.room.id === stops[index - 1]) index--;
    const needsInteraction =
      (court === 3 && g.room.id === "office" && !g.assistance.inspection) ||
      (court === 6 && g.room.id === "ritual" && !g.assistance.ritual) ||
      (court === 8 && g.room.id === "arrival" && assisted && !attemptedLoan);
    if (needsInteraction) {
      if (g.story.nearSpeaker()) {
        g.story.interact();
        if (court === 8) attemptedLoan = true;
      } else
        g.update(
          1 / 60,
          navigate({ x: g.room.speaker.x, y: 300 }, "attendant"),
        );
      continue;
    }
    if (index === stops.length - 1) {
      if (Math.hypot(g.player.x - 450, g.player.y - 420) < 65)
        g.story.interact();
      else g.update(1 / 60, navigate({ x: 450, y: 420 }, "departure"));
      continue;
    }
    const next = stops[index + 1],
      entry = Object.entries(g.room.doors).find(([, d]) => d.to.id === next);
    assert.ok(entry?.[1].open, `Locked planned door ${room} → ${next}`);
    const dir = entry[0],
      targets = {
        left: { x: 50, y: 270 },
        right: { x: 850, y: 270 },
        up: { x: 450, y: 50 },
        down: { x: 450, y: 490 },
      };
    g.update(1 / 60, navigate(targets[dir], dir));
  }
  assert.equal(
    g.state,
    "win",
    JSON.stringify({
      mode,
      assisted,
      frames,
      state: g.state,
      room: g.room.id,
      hp: g.player.hp,
      position: [g.player.x, g.player.y],
      enemies: g.enemies
        .filter((e) => !e.dead)
        .map((e) => ({ hp: e.hp, x: e.x, y: e.y })),
      trace,
    }),
  );
  assert.equal(g.outcome, mode === "slice" ? "demo" : "returned");
  assert.deepEqual([...g.departed], [...g.route]);
  assert.deepEqual([...g.presented], [...g.route]);
  for (const id of g.route)
    assert.ok(g.proceedings.complete(id), `Court ${id} account unfinished`);
  assert.equal(g.loanStatus, assisted && mode === "full" ? "repaid" : "none");
  if (assisted && mode !== "slice")
    assert.equal(g.courtHistory[6].obstacle, "bypassed");
  if (assisted && mode === "full") {
    const history = g.courtHistory[8].rooms;
    assert.equal(
      history.find((r) => r.title === "Hungry spirits").resolution,
      "peaceful",
    );
    assert.equal(
      g.courtHistory[3].rooms.find((r) => r.title === "Ox-Head escort").visited,
      false,
    );
  }
  if (explore) {
    assert.equal(g.player.items.length, g.route.length);
    assert.equal(g.stats.itemsPicked, g.player.items.length);
    assert.equal(
      visitedSupplies.size,
      g.route.length,
      JSON.stringify([...visitedSupplies]),
    );
    assert.ok(g.player.stats.damage > 2.45);
  } else {
    assert.equal(g.player.stats.maxHp, 8);
    assert.equal(g.player.stats.damage, 2.45);
  }
  console.log(
    JSON.stringify({
      mode,
      assisted,
      seconds: +g.elapsed.toFixed(1),
      hp: g.player.hp,
      damage: g.stats.damageTaken,
      rooms: trace.length,
    }),
  );
}
for (const mode of ["slice", "showcase", "full"])
  for (const assisted of mode === "slice" ? [false] : [false, true])
    test(`${mode} ${assisted ? "assisted" : "normal"} journey: real movement, combat, doors and carried health`, () =>
      journey(mode, assisted));

for (const mode of ["full", "showcase"])
  test(`${mode} exploration journey: one upgrade per court through real doors`, () =>
    journey(mode, false, true));
