"use strict";

// Enemy lifecycle and encounter behavior; never advances a court or awards story credit.
class CourtCombat {
  constructor(game) {
    this.game = game;
  }
  clearAttacks() {
    const game = this.game;
    game.tears = [];
    game.enemyTears = [];
    game.lasers = [];
    game.hazards = [];
  }
  clearEncounter() {
    this.clearAttacks();
    this.game.enemies = [];
    this.game.boss = null;
  }
  updateHazards(dt) {
    const game = this.game;
    for (const h of game.hazards) {
      h.t += dt;
      if (
        h.t >= h.warn &&
        h.t < h.warn + h.duration &&
        game.player.x + game.player.r > h.x &&
        game.player.x - game.player.r < h.x + h.w &&
        game.player.y + game.player.r > h.y &&
        game.player.y - game.player.r < h.y + h.h
      ) {
        const damage =
          h.kind === "spill"
            ? COURT_TUNING.spillDamage
            : COURT_TUNING.impactDamage;
        if (
          game.player.takeDamage(
            damage,
            game,
            h.x + h.w / 2,
            h.y + h.h / 2,
            h.kind,
          )
        )
          game.stats.damageTaken += damage;
      }
    }
    game.hazards = game.hazards.filter((h) => h.t < h.warn + h.duration);
  }
  enemyTypeFor(room) {
    const courtId = this.game.court.id;
    if (room.id === "road") return "spirit";
    if (courtId === 8) return "dog";
    if (courtId === 3) return room.id === "guardA" ? "ox" : "horse";
    if (courtId === 2) return "horse";
    return "guard";
  }
  populate(room) {
    const game = this.game;
    const courtId = game.court.id;
    room.animalOnly = false;
    if (room.kind === "boss") {
      game.boss = this.makeEnemy(
        COURT_ENCOUNTERS[courtId].bossType || "warden",
        450,
        255,
        true,
      );
      game.enemies.push(game.boss);
      const escort = COURT_ENCOUNTERS[courtId].escort;
      if (escort) game.enemies.push(this.makeEnemy(escort, 590, 260));
      return;
    }
    const lesson = room.kind === "lesson";
    const type = this.enemyTypeFor(room);
    const formation = room.formation;
    game.enemies.push(this.makeEnemy(type, formation[0].x, formation[0].y));
    if (!lesson) {
      game.enemies.push(this.makeEnemy(type, formation[1].x, formation[1].y));
      if (courtId >= 7)
        game.enemies.push(
          this.makeEnemy(
            courtId === 8 ? "cattle" : "guard",
            formation[2].x,
            formation[2].y,
          ),
        );
    }
    // Preserve the original roster classification after earlier defeats are removed.
    // Ox Head and Horse Face are officials; dog/cattle types represent animals.
    room.animalOnly = game.enemies.every((enemy) =>
      ["dog", "cattle"].includes(enemy.type),
    );
    if (
      (courtId === 4 && room.id === "fight") ||
      [3, 5, 6, 7, 8, 9, 10].includes(courtId)
    )
      game.enemies[0].mechanism = true;
  }
  makeEnemy(type, x, y, boss = false) {
    const game = this.game;
    const hp = boss
      ? game.court.hp
      : (COURT_ENEMY_TYPES[type]?.hp ?? COURT_TUNING.enemy.hp);
    const enemy = {
      type,
      x,
      y,
      r: boss ? COURT_TUNING.boss.radius : COURT_TUNING.enemy.radius,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      boss,
      dead: false,
      airH: 0,
      phase: 1,
      step: 0,
      cool: boss ? 1.2 : 0.8 + game.rng() * 0.5,
      hitFlash: 0,
      animT: 0,
      def: { name: boss ? game.court.boss : type, gore: "#b6c3a0" },
    };
    game.confine(enemy);
    return enemy;
  }
  damageEnemy(enemy, damage, sourceX, sourceY) {
    const game = this.game;
    if (enemy.dead) return;
    enemy.hp -= damage;
    enemy.hitFlash = 0.14;
    const recoil =
      Number.isFinite(sourceX) && Number.isFinite(sourceY)
        ? norm(enemy.x - sourceX, enemy.y - sourceY)
        : { x: 0, y: 0 };
    enemy.recoilX = recoil.x * 3;
    enemy.recoilY = recoil.y * 3;
    Sfx.hit();
    game.parts.burst(enemy.x, enemy.y - 12, 4, "#b8c7a5", {
      spd: 65,
      size: 2,
      life: 0.2,
      grav: 0,
    });
    if (enemy.hp <= 0) {
      enemy.dead = true;
      game.renderer.onDefeat(enemy);
      game.stats.kills++;
      if (enemy.boss) game.stats.bossesKilled++;
    } else if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase = 2;
      enemy.cool = 1;
      enemy.charge = null;
      enemy.vx = enemy.vy = 0;
      game.hazards = game.hazards.filter((h) => h.owner !== enemy);
      game.enemyTears = [];
    }
  }
  addHazard(enemy, x, y, w, h, kind = "impact", duration = 0.23) {
    const game = this.game;
    if (game.hazards.length >= COURT_TUNING.maxHazards) return false;
    game.hazards.push({
      owner: enemy,
      // Match body collision bounds so targeted strikes can reach every wall.
      x: clamp(x, IN_X0, IN_X1 - w),
      y: clamp(y, IN_Y0, IN_Y1 - h),
      w,
      h,
      kind,
      t: 0,
      warn: COURT_TUNING.warningSeconds,
      duration,
    });
    Sfx.tone(340, 310, 0.08, "triangle", 0.06);
    return true;
  }
  enemyAI(enemy, dt) {
    const game = this.game;
    enemy.animT += dt;
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.cool -= dt;
    const direction = norm(game.player.x - enemy.x, game.player.y - enemy.y),
      gap = dist(enemy.x, enemy.y, game.player.x, game.player.y);
    const encounter = COURT_ENCOUNTERS[game.court.id];
    const mobile = !enemy.boss || encounter.mobile;
    const speed = enemy.boss
      ? COURT_TUNING.boss.speed
      : (COURT_ENEMY_TYPES[enemy.type]?.speed ?? COURT_TUNING.enemy.speed);
    const warning = game.hazards.some((h) => h.owner === enemy && h.t < h.warn);
    if (!warning)
      enemy.headDir =
        Math.abs(direction.x) > Math.abs(direction.y)
          ? direction.x > 0
            ? "right"
            : "left"
          : direction.y > 0
            ? "down"
            : "up";
    const movement = CourtGeometry.approach(
      enemy,
      game.player,
      game.room.props,
    );
    enemy.vx =
      mobile && gap > COURT_TUNING.enemy.standoff && !warning
        ? movement.x * speed
        : 0;
    enemy.vy =
      mobile && gap > COURT_TUNING.enemy.standoff && !warning
        ? movement.y * speed
        : 0;
    if (enemy.charge) {
      enemy.charge.wait -= dt;
      if (enemy.charge.wait <= 0) {
        enemy.vx = enemy.charge.dx * COURT_TUNING.charge.speed;
        enemy.vy = enemy.charge.dy * COURT_TUNING.charge.speed;
        enemy.charge.left -= dt;
        if (enemy.charge.left <= 0) enemy.charge = null;
      } else enemy.vx = enemy.vy = 0;
    }
    enemy.x += enemy.vx * dt;
    enemy.y += enemy.vy * dt;
    // Apply the same solid scenery to bosses as to every other body.
    game.confine(enemy, false);
    if (
      gap < enemy.r + game.player.r &&
      game.player.takeDamage(1, game, enemy.x, enemy.y, "contact")
    )
      game.stats.damageTaken++;
    const hazardSlots =
      enemy.boss && enemy.phase === 2 && encounter.pattern === "bladeLanes"
        ? 2
        : 1;
    // A cross commits both lanes together; overlapping assistants must finish first.
    if (
      enemy.cool > 0 ||
      game.hazards.length + hazardSlots > COURT_TUNING.maxHazards
    )
      return;
    if (
      !enemy.boss &&
      !enemy.mechanism &&
      gap > (enemy.type === "cattle" ? 240 : 65)
    )
      return;
    const player = game.player;
    enemy.step++;
    if (!enemy.boss && !enemy.mechanism)
      CourtAttacks.directed(this, enemy, direction, enemy.type === "cattle");
    else CourtAttacks[encounter.pattern](this, enemy, direction);
    if (
      enemy.boss &&
      enemy.phase === 2 &&
      encounter.helper &&
      !game.enemies.some((a) => !a.dead && !a.boss)
    ) {
      const pos = player.x < 450 ? 650 : 250;
      game.enemies.push(this.makeEnemy(encounter.helper, pos, 180));
    }
    enemy.cool = enemy.boss
      ? enemy.phase === 2
        ? COURT_TUNING.boss.secondPhaseCooldown
        : COURT_TUNING.boss.cooldown
      : COURT_TUNING.enemy.cooldown;
  }
}
