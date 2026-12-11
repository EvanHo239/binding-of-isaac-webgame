"use strict";

// Each function schedules a visible warning; CourtCombat owns damage and timing.
const CourtAttacks = {
  directed(combat, enemy, direction, charge = false) {
    const horizontal = Math.abs(direction.x) > Math.abs(direction.y);
    const reach = charge ? COURT_TUNING.charge.reach : 145;
    combat.addHazard(
      enemy,
      horizontal ? enemy.x + (direction.x > 0 ? 0 : -reach) : enemy.x - 32,
      horizontal ? enemy.y - 32 : enemy.y + (direction.y > 0 ? 0 : -reach),
      horizontal ? reach : 64,
      horizontal ? 64 : reach,
      charge ? "charge" : "sweep",
      charge ? COURT_TUNING.charge.duration : 0.23,
    );
    if (charge)
      enemy.charge = {
        dx: horizontal ? Math.sign(direction.x) : 0,
        dy: horizontal ? 0 : Math.sign(direction.y),
        wait: COURT_TUNING.warningSeconds,
        left: COURT_TUNING.charge.duration,
      };
  },
  sweep(combat, enemy) {
    const p = combat.game.player;
    combat.addHazard(enemy, p.x - 65, p.y - 34, 130, 68, "sweep");
  },
  recordSweep(combat, enemy) {
    const p = combat.game.player;
    const vertical = enemy.phase === 2 && enemy.step % 2 === 0;
    combat.addHazard(
      enemy,
      p.x - (vertical ? 34 : 80),
      p.y - (vertical ? 80 : 34),
      vertical ? 68 : 160,
      vertical ? 160 : 68,
      "sweep",
    );
  },
  bladeLanes(combat, enemy) {
    const p = combat.game.player;
    combat.addHazard(enemy, p.x - 32, 95, 64, 350, "blade");
    if (enemy.boss && enemy.phase === 2)
      combat.addHazard(enemy, 120, p.y - 28, 660, 56, "blade");
  },
  pursuit(combat, enemy, direction) {
    if (enemy.boss && enemy.step % 2 === 0)
      this.directed(combat, enemy, direction, true);
    else this.sweep(combat, enemy);
  },
  inspectionGate(combat, enemy) {
    const p = combat.game.player;
    if (enemy.phase === 1 || enemy.step % 2 === 0)
      combat.addHazard(enemy, p.x - 80, p.y - 30, 160, 60, "sweep");
    else this.gate(combat, enemy);
  },
  weight(combat, enemy) {
    const p = combat.game.player;
    combat.addHazard(enemy, p.x - 42, p.y - 70, 84, 140, "weight");
  },
  hammer(combat, enemy) {
    combat.addHazard(
      enemy,
      combat.game.player.x - (enemy.step % 2 ? 125 : 45),
      combat.game.player.y - 145,
      170,
      290,
      "hammer",
    );
  },
  cauldron(combat, enemy) {
    const p = combat.game.player,
      spill = enemy.step % 2;
    combat.addHazard(
      enemy,
      spill ? p.x - 65 : 330,
      spill ? p.y - 60 : 240,
      spill ? 130 : 240,
      spill ? 120 : 55,
      spill ? "spill" : "crush",
      spill ? 1.4 : 0.23,
    );
  },
  pestle(combat, enemy) {
    combat.addHazard(
      enemy,
      combat.game.player.x - 55,
      combat.game.player.y - 135,
      110,
      270,
      "pestle",
    );
  },
  pillars(combat, enemy) {
    const g = combat.game,
      p = g.player;
    combat.addHazard(
      enemy,
      [220, 410, 600][enemy.step % 3],
      130,
      75,
      290,
      "heat",
      0.8,
    );
    if (enemy.phase === 2 && enemy.step % 2 === 0)
      for (const offset of [-0.35, 0, 0.35]) {
        const angle = Math.atan2(p.y - enemy.y, p.x - enemy.x) + offset;
        g.addEnemyTear(
          enemy.x,
          enemy.y,
          Math.cos(angle) * 110,
          Math.sin(angle) * 110,
          1,
          7,
        );
      }
  },
  gate(combat, enemy) {
    combat.addHazard(enemy, combat.game.player.x - 45, 130, 90, 310, "gate");
  },
};
