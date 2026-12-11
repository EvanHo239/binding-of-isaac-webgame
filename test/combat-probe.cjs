// Diagnostic only: independent boss starts, baseline stats, visible warning knowledge.
// This is not a human playtest or a complete-run balance measurement.
const { setup } = require("./courts-harness.cjs");
const { g } = setup();
function start(id) {
  g.start("full", 1);
  g.routeIndex = id - 1;
  g.loadCourt();
  g.pendingScene = null;
  g.enterRoom(g.plan.rooms.find((r) => r.id === "boss"));
  g.state = "playing";
  g.player.x = 450;
  g.player.y = 400;
}
function attempt(id, fn) {
  start(id);
  let frames = 0;
  for (
    ;
    frames < 60 * 150 &&
    g.state === "playing" &&
    g.room.resolution === "unresolved";
    frames++
  )
    g.update(1 / 60, fn());
  return {
    court: id,
    seconds: +(frames / 60).toFixed(1),
    hp: g.player.hp,
    result: g.room.resolution,
    state: g.state,
    bossHP: g.boss?.hp,
  };
}
const stationary = Array.from({ length: 10 }, (_, i) =>
  attempt(i + 1, () => ({ mx: 0, my: 0, shootDir: "up" })),
);
console.log("STATIONARY", JSON.stringify(stationary));
const { createCombatBot } = require("./combat-bot.cjs");
const bot = createCombatBot(g);
console.log(
  "BOT",
  JSON.stringify(Array.from({ length: 10 }, (_, i) => attempt(i + 1, bot))),
);
// A lone ordinary diagonal pursuer must close and threaten a stationary player.
start(4);
g.boss = null;
g.enemies = [g.combat.makeEnemy("guard", 300, 250)];
g.player.x = 450;
g.player.y = 400;
for (let i = 0; i < 900 && g.state === "playing"; i++)
  g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
console.log(
  "DIAGONAL",
  JSON.stringify({
    hp: g.player.hp,
    distance: Math.hypot(
      g.enemies[0].x - g.player.x,
      g.enemies[0].y - g.player.y,
    ),
    state: g.state,
  }),
);
start(1);
g.boss.step = 1;
g.boss.cool = 0;
g.grace = 0;
g.combat.enemyAI(g.boss, 0.01);
const beforeCharge = { ...g.boss.charge };
g.damageEnemy(g.boss, g.boss.maxHp / 2 + 1);
console.log(
  "PHASE_CANCEL",
  JSON.stringify({
    beforeCharge,
    afterCharge: g.boss.charge,
    hazards: g.hazards.length,
    phase: g.boss.phase,
  }),
);
