"use strict";

// Read-only Canvas presentation. State transitions belong to CourtGame and CourtStory.
class CourtRenderer {
  constructor(game) {
    this.game = game;
    this.reducedMotion = false;
    this.departingActors = [];
  }
  update(dt) {
    for (const actor of this.departingActors) actor.fade -= dt;
    this.departingActors = this.departingActors.filter(
      (actor) => actor.fade > 0,
    );
  }
  onDefeat(enemy) {
    this.departingActors.push({ ...enemy, fade: 0.3 });
  }
  pose(enemy) {
    const warning = this.game.hazards.find((hazard) => hazard.owner === enemy);
    const motion = !this.reducedMotion;
    return {
      motion,
      firing: motion && enemy.firing,
      defeat: enemy.fade === undefined ? undefined : 1 - enemy.fade / 0.3,
      attackTime: warning ? Math.max(0, warning.t - warning.warn) : 0,
      vx: motion ? enemy.vx : 0,
      vy: motion ? enemy.vy : 0,
      walkPhase: motion ? enemy.walkPhase : 0,
      headDir:
        enemy.headDir ||
        (enemy.vx < -5 ? "left" : enemy.vx > 5 ? "right" : "down"),
      player: enemy === this.game.player,
      court: this.game.court.id,
      castPulse: motion ? enemy.castPulse : 0,
      warning:
        warning && warning.t < warning.warn ? warning.t / warning.warn : 0,
      active: warning && warning.t >= warning.warn,
      flash: motion && enemy.hitFlash > 0,
      recoilX: motion
        ? (enemy.recoilX || 0) * Math.min(1, enemy.hitFlash / 0.14)
        : 0,
      recoilY: motion
        ? (enemy.recoilY || 0) * Math.min(1, enemy.hitFlash / 0.14)
        : 0,
    };
  }
  actor(c, enemy) {
    const pose = this.pose(enemy);
    if (enemy.boss) CourtBossArt.draw(c, this.game, enemy, pose);
    else
      CourtActors.draw(
        c,
        enemy.x,
        enemy.y,
        enemy === this.game.player ? "soul" : enemy.type,
        enemy === this.game.player
          ? "#b5d6c2"
          : {
              dog: "#b17a54",
              cattle: "#7d8b70",
              horse: "#a25842",
              ox: "#56786b",
              spirit: "#91aa8b",
            }[enemy.type] || "#748b7b",
        this.reducedMotion ? 0 : enemy.animT,
        1,
        pose.flash,
        pose,
      );
  }
  get motionTime() {
    return this.reducedMotion ? 0 : this.game.time;
  }
  render() {
    const g = this.game;
    const c = g.ctx;
    c.clearRect(0, 0, 900, 540);
    if (g.state === STATE.TITLE || !g.room) {
      CourtArt.title(c, this.motionTime);
      return;
    }
    c.save();
    c.beginPath();
    c.rect(0, 34, 900, 458);
    c.clip();
    if (g.trans && !this.reducedMotion) {
      const direction = DIR_VEC[g.trans.dir];
      const progress = 1 - (1 - clamp(g.trans.k, 0, 1)) ** 3;
      const dx = direction.x * 900,
        dy = direction.y * 458;
      c.drawImage(g.snapCv, -dx * progress, -dy * progress);
      c.translate(dx * (1 - progress), dy * (1 - progress));
    }
    this.world(c);
    c.restore();
    this.hud(c);
  }
  world(c) {
    const g = this.game;
    CourtArt.room(c, g);
    g.loot.draw(c);
    for (const h of g.hazards) {
      const active = h.t >= h.warn;
      c.fillStyle = active ? "#cf805399" : "#d7bd5c28";
      c.fillRect(h.x, h.y, h.w, h.h);
      c.strokeStyle = active ? "#f5c794" : "#e3c679";
      c.lineWidth = active ? 3 : 1.5;
      c.setLineDash(active ? [] : [7, 5]);
      c.strokeRect(h.x, h.y, h.w, h.h);
      c.setLineDash([]);
      CourtArt.text(
        c,
        active ? "!" : h.kind.toUpperCase(),
        h.x + h.w / 2,
        h.y + 16,
        11,
        "#f1ddab",
        "center",
      );
      if (!active) {
        c.fillStyle = "#e3c679";
        c.fillRect(h.x, h.y + h.h - 4, (h.w * h.t) / h.warn, 4);
      }
      CourtArt.strike(c, h, this.reducedMotion);
    }
    if (!this.reducedMotion)
      for (const actor of this.departingActors) {
        c.save();
        c.globalAlpha = actor.fade / 0.3;
        c.translate(0, -(1 - actor.fade / 0.3) * 9);
        this.actor(c, actor);
        c.restore();
      }
    const bodies = [...g.enemies.filter((e) => !e.dead), g.player];
    bodies.sort((a, b) => a.y - b.y);
    for (const e of bodies) {
      if (e === g.player && e.invuln > 0) {
        c.strokeStyle = e.hitFlash > 0 ? "#e4b27e" : "#cde5cc";
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(e.x, e.y + 3, 18, 8, 0, 0, TAU);
        c.stroke();
      }
      this.actor(c, e);
      c.globalAlpha = 1;
      if (e !== g.player && e.hp < e.maxHp && !e.boss) {
        const barY = e.y - CourtActors.size(e.type) - 4;
        c.fillStyle = "#111b17";
        c.fillRect(e.x - 17, barY, 34, 3);
        c.fillStyle = "#b9b180";
        c.fillRect(e.x - 17, barY, (34 * e.hp) / e.maxHp, 3);
      }
    }
    for (const t of g.tears) {
      const length = Math.hypot(t.vx, t.vy) || 1;
      if (!this.reducedMotion)
        CourtArt.line(
          c,
          [
            [t.x - (t.vx / length) * 13, t.y - (t.vy / length) * 13],
            [t.x, t.y],
          ],
          "#9bcfba55",
          t.r * 1.2,
        );
      CourtArt.circle(
        c,
        t.x,
        t.y,
        t.r,
        t.homing ? "#9365a9" : t.piercing ? "#dcaa58" : "#476f65",
      );
      CourtArt.circle(
        c,
        t.x,
        t.y,
        t.r * 0.72,
        t.homing ? "#e2b9ef" : t.bounce ? "#a6dce7" : "#b6e1c5",
      );
      CourtArt.circle(c, t.x - 2, t.y - 2, t.r * 0.4, "#e0ede0");
    }
    for (const t of g.enemyTears) CourtArt.circle(c, t.x, t.y, t.r, "#f0b775");
    if (!this.reducedMotion) g.parts.draw(c);
  }
  hud(c) {
    const g = this.game;
    c.fillStyle = "#081316ed";
    const boss = g.boss && !g.boss.dead ? g.boss : null;
    c.fillRect(0, 0, 900, boss ? 34 : 25);
    c.fillRect(0, 492, 900, 48);
    CourtArt.text(
      c,
      `${String(g.court.id).padStart(2, "0")} / 10   ${g.court.king.toUpperCase()}`,
      20,
      18,
      11,
      g.court.color,
    );
    CourtArt.text(
      c,
      boss ? g.court.boss : g.room.title,
      450,
      18,
      11,
      "#b1b9a4",
      "center",
    );
    if (boss) {
      // Keep combat information outside the playable interior, including wall positions.
      c.fillStyle = "#473f32";
      c.fillRect(286, 27, 328, 4);
      c.fillStyle = "#c78c62";
      c.fillRect(286, 27, 328 * Math.max(0, boss.hp / boss.maxHp), 4);
    }
    CourtArt.text(
      c,
      `HEALTH ${g.player.hp} / ${g.player.stats.maxHp}`,
      878,
      18,
      11,
      g.player.hp <= 2 ? "#ecb18c" : "#d4d9b8",
      "right",
    );
    CourtArt.text(
      c,
      "WASD move   /   arrows fire   /   E interact",
      20,
      513,
      11,
      "#c2c8b4",
    );
    CourtArt.text(
      c,
      `J journal & map    P pause    M ${Sfx.enabled ? "sound on" : "muted"}`,
      20,
      530,
      10,
      "#85998c",
    );
    const prompt =
      ["treasure", "shop"].includes(g.room.kind) &&
      g.room.resolution !== "unresolved"
        ? "E near the offerings · choose supplies"
        : g.proceedings.available && !g.proceedings.complete()
          ? g.proceedings.objective()
          : g.story.canExitHere()
            ? "Walk to the marked exit · E to continue"
            : g.room.resolution === "unresolved"
              ? g.room.kind === "lesson"
                ? COURT_GUIDES[g.court.id].hint
                : "Defeat the enemies to open the doors."
              : g.proceedings.objective();
    CourtArt.text(c, prompt, 880, 519, 11, "#c6ba91", "right");
    CourtArt.text(
      c,
      `${g.player.coins} COINS · ${g.player.items.length} UPGRADES`,
      880,
      39,
      10,
      "#e4c685",
      "right",
    );
    if (g.noticeTime > 0 && g.state !== "story") {
      CourtArt.text(c, g.notice, 880, 535, 9, "#d8cdac", "right");
    }
    if (g.state !== "story" && !g.noticeTime)
      CourtArt.text(
        c,
        `${g.proceedings.definition.stage.toUpperCase()} · ${g.proceedings.complete() ? "account recorded" : "case to examine"}`,
        880,
        535,
        9,
        g.court.color,
        "right",
      );
    // Compact topology map; room roles are explained in the full journal.
    const minX = Math.min(...g.plan.rooms.map((r) => r.gx)),
      minY = Math.min(...g.plan.rooms.map((r) => r.gy));
    const columns = Math.max(...g.plan.rooms.map((r) => r.gx)) - minX + 1;
    const cell = Math.min(10, 46 / columns);
    for (const r of g.plan.rooms) {
      const x = 7 + (r.gx - minX) * cell,
        y = 170 + (r.gy - minY) * cell;
      c.fillStyle =
        r === g.room
          ? "#d4c18e"
          : r.resolution === "combat"
            ? "#879e80"
            : r.resolution === "peaceful"
              ? "#89bdaf"
              : r.visited
                ? "#5e776c"
                : "#2b4039";
      if (r.visited && ["treasure", "shop"].includes(r.kind) && r !== g.room)
        c.fillStyle = "#d0a863";
      c.fillRect(x, y, cell - 2, cell - 3);
      if (r.kind === "boss")
        CourtArt.text(c, "·", x + 4, y + 5, 10, "#e3b475", "center");
    }
  }
}
