"use strict";

// Coordinates one run; domain behavior lives in composed modules.
class CourtGame extends Game {
  constructor(canvas) {
    super(canvas);
    this.story = new CourtStory(this);
    this.combat = new CourtCombat(this);
    this.loot = new CourtLoot(this);
    this.renderer = new CourtRenderer(this);
    this.overlayStack = [];
    this.journal = [];
    this.onChange = () => {};
    this.mode = "slice";
    this.showGuides = true;
    this.hazards = [];
    this.notice = "";
    this.noticeTime = 0;
  }
  start(mode = "slice", seed = Date.now()) {
    this.mode = mode;
    this.route = [...COURT_ROUTES[mode]];
    this.routeIndex = 0;
    this.seed = seed >>> 0;
    this.rng = makeRng(seed);
    this.player = new CourtPlayer();
    Object.assign(this.player.stats, COURT_TUNING.player);
    this.player.hp = this.player.stats.maxHp;
    this.stats = {
      kills: 0,
      rooms: 0,
      damageTaken: 0,
      bossesKilled: 0,
      itemsPicked: 0,
    };
    this.elapsed = 0;
    this.dmgLog = [];
    this.presented = new Set();
    this.introduced = new Set();
    this.departed = new Set();
    this.courtHistory = {};
    this.visited = new Set();
    this.journal = [];
    this.proceedings = new CourtProceedings(this);
    this.loanStatus = "none";
    this.assistance = {};
    this.overlayStack = [];
    this.outcome = null;
    this.parts.clear();
    this.trans = null;
    this.scene = null;
    this.pendingScene = null;
    this.hitStop = 0;
    this.slowmo = 0;
    this.flash = 0;
    this.loadCourt();
    const intro = [
      "Taken to the underworld",
      "You have been taken to Diyu, the Chinese underworld. Your body remains with your family, and you do not know why your life was interrupted. To return home, you must reach the officials who hold your lifespan register—the record of how long you were meant to live.",
      "The ten courts are stages of judgment between death and rebirth—the beginning of another life. Officials examine how people lived. Wrongdoing can bring punishment, while Buddhist practice and help from the living can bring relief. Families can support the dead through religious ceremonies.\n\nEach court has a magistrate, a judge who hears cases. Clerks keep evidence and orders; guards enforce them. You fire spirit shots to get past hostile guards. Fighting opens passages, but the judges decide the cases.\n\nYour journey draws on the story of Zhao Tai, a traveler who visits the underworld and returns to life. Like him, you are seeking a return to your own body. The game brings his experiences together with scenes from paintings of the ten courts.",
      COURT_MEMORIAL_CALENDAR,
      mode === "full"
        ? "Visit all ten courts. Move with WASD and hold an arrow key to fire; you can move and shoot at the same time. Approach a marked person or object and press E. Walk through open doorways to change rooms. Complete the court’s tasks and clear its guarded passage. The ONWARD door opens in the south wall of the departure room; walk through it to reach the next court.\n\nAfter each court’s introduction, choose one of two free power-ups before exploring. A full journey offers ten upgrades, one per court. Upgrades last until the run ends; cleared passages may also provide health and coins. Press J for the map, inventory and story journal."
        : (mode === "slice"
            ? "This practice route visits Court 4 only and ends after the Scales Warden. It teaches the controls and the grain merchant’s case."
            : "This shorter story visits Courts 4, 6 and 10: the grain merchant’s case, help for imprisoned souls, and the record that decides whether you can return home.") +
          "\n\nMove with WASD and hold an arrow key to fire. Approach a marked person or object and press E to interact. Walk through open doorways to change rooms. Follow the task prompts to complete each case and clear the guarded passage. Walk through the ONWARD door in the departure room’s south wall to leave the court. After each court’s introduction, choose one of two free power-ups before exploring. Press J for your inventory, map and journal.",
    ];
    const pending = this.pendingScene;
    this.pendingScene = null;
    this.story.showScene(
      intro,
      () => {
        if (pending) pending();
      },
      true,
      null,
      {
        source:
          "Zhao Tai Travels in Hell, printed pp. 133–137; Teiser, printed p. 1 (memorial calendar), pp. 5–7 (judgment, rebirth and religious assistance).",
        adaptation:
          "Zhao Tai is a man who recounts visiting the underworld and returning to life. This game places episodes from his story within ten courts. Dialogue, combat and connecting routes are adaptations. The courts’ memorial dates describe ceremonies after a death, not elapsed time in the run.",
      },
    );
  }
  loadCourt() {
    this.court = COURTS[this.route[this.routeIndex] - 1];
    this.floorIndex = this.court.id;
    this.plan = createCourtRunPlan(this.court, this.seed);
    this.visited.add(this.court.id);
    this.bossResolved = false;
    this.assistance.inspection = false;
    this.assistance.ritual = false;
    this.state = STATE.PLAY;
    this.player.x = 450;
    this.player.y = 326;
    this.player.vx = this.player.vy = 0;
    this.enterRoom(this.plan.start);
    this.notice =
      this.mode === "showcase"
        ? `SHOWCASE · COURT ${this.court.id}`
        : `COURT ${this.court.id} · ${this.court.king}`;
    this.noticeTime = 3;
  }
  enterRoom(room) {
    this.renderer.departingActors = [];
    this.room = room;
    room.visited = true;
    this.stats.rooms++;
    this.combat.clearEncounter();
    this.grace = COURT_TUNING.entryGrace;
    this.player.invuln = Math.max(this.player.invuln, COURT_TUNING.entryGrace);
    this.pendingScene = null;
    if (room.resolution === "unresolved") this.combat.populate(room);
    this.refreshDoors();
    if (room === this.plan.sceneRoom && !this.presented.has(this.court.id)) {
      this.pendingScene = () => this.story.presentCase();
    } else if (room.id === "exit" && this.court.id === 10 && !this.outcome)
      this.pendingScene = () => this.story.finale();
    if (room === this.plan.start && !this.introduced.has(this.court.id)) {
      const next = this.pendingScene;
      this.pendingScene = () => this.story.introduceCourt(next);
    }
  }
  presentPendingScene() {
    const pending = this.pendingScene;
    this.pendingScene = null;
    if (pending) pending();
    else this.onChange();
  }
  returnToTitle() {
    this.state = STATE.TITLE;
    this.overlayStack = [];
    this.room = null;
    this.trans = null;
    this.scene = null;
    this.pendingScene = null;
    this.combat.clearEncounter();
    this.onChange();
  }
  refreshDoors() {
    if (!this.plan) return;
    for (const r of this.plan.rooms)
      for (const door of Object.values(r.doors)) {
        door.blockedReason = this.doorBlockReason(r, door);
        door.open = door.blockedReason === null;
      }
  }
  doorBlockReason(room, door) {
    if (room.resolution === "unresolved") return "Clear the hostile passage";
    if (room === this.plan.sceneRoom && !this.presented.has(this.court.id))
      return "Hear the court’s case";
    if (room === this.plan.sceneRoom && !this.proceedings.complete())
      return this.proceedings.step.action;
    if (door.requirement === "inspection" && !this.assistance.inspection)
      return "Requires transport papers";
    if (door.requirement === "loan" && this.loanStatus !== "owed")
      return "Requires a borrowed passage";
    return null;
  }
  escape() {
    const top = this.overlayStack.at(-1);
    if (top) this.overlay(top);
    else if (this.state === STATE.TITLE) this.returnToTitle();
    else this.overlay("pause");
  }
  getDoor(dir) {
    const door = super.getDoor(dir);
    // Court departures use the free south wall without adding a room to the map.
    if (!door && dir === "down" && this.story.canExitHere())
      return { open: true, onward: true };
    return door;
  }
  goThrough(dir) {
    const door = this.getDoor(dir);
    if (door?.onward) {
      if (this.state !== STATE.PLAY || this.overlayStack.length) return false;
      const departed = this.story.depart();
      if (departed) Sfx.door();
      return departed;
    }
    if (!door?.open || this.player.dead) return false;
    // Slide the complete outgoing room and incoming room together, without ghosted floors.
    this.snapCtx.clearRect(0, 0, 900, 540);
    this.renderer.world(this.snapCtx);
    this.enterRoom(door.to);
    const p = this.player;
    p.x = dir === "left" ? 784 : dir === "right" ? 116 : 450;
    p.y = dir === "up" ? 424 : dir === "down" ? 116 : 270;
    p.vx = p.vy = 0;
    this.trans = { dir, k: 0, dur: COURT_TUNING.transitionSeconds };
    this.state = STATE.PLAY;
    this.presentPendingScene();
    Sfx.door();
    return true;
  }
  overlay(kind) {
    if (
      !this.player ||
      this.state === STATE.TITLE ||
      ([STATE.DEAD, STATE.WIN].includes(this.state) && kind !== "journal")
    )
      return;
    const top = this.overlayStack.at(-1);
    if (top === kind) this.overlayStack.pop();
    else if (kind === "journal" || !top) this.overlayStack.push(kind);
    this.onChange();
  }
  pauseForBlur() {
    if (
      this.player &&
      ![STATE.TITLE, STATE.DEAD, STATE.WIN].includes(this.state) &&
      !this.overlayStack.length
    ) {
      this.overlayStack.push("pause");
      this.onChange();
    }
  }
  update(dt, input) {
    if (this.overlayStack.length) return;
    this.time += dt;
    this.renderer.update(dt);
    if (this.trans) {
      this.trans.k += dt / this.trans.dur;
      if (this.trans.k >= 1) this.trans = null;
    }
    if (this.state !== STATE.PLAY) return;
    this.elapsed += dt;
    this.noticeTime = Math.max(0, this.noticeTime - dt);
    this.player.update(dt, input, this);
    this.collidePlayer();
    this.grace = Math.max(0, this.grace - dt);
    if (!this.grace)
      for (const e of [...this.enemies])
        if (!e.dead) this.combat.enemyAI(e, dt);
    this.separateEnemies(dt);
    for (const enemy of this.enemies) this.confine(enemy);
    this.updateTears(dt);
    this.updateEnemyTears(dt);
    this.combat.updateHazards(dt);
    this.parts.update(dt);
    Shake.update(dt);
    // Damage finishes before any victory, recovery or room-clear transition.
    if (this.player.dead) {
      this.state = STATE.DEAD;
      this.combat.clearAttacks();
      this.onChange();
      Sfx.lose();
      return;
    }
    const complete = this.boss
      ? this.boss.dead
      : this.enemies.length > 0 && this.enemies.every((e) => e.dead);
    if (complete && this.room.resolution === "unresolved") {
      this.room.resolution = "combat";
      this.loot.reward(this.room);
      if (this.boss) {
        this.bossResolved = true;
      }
      this.combat.clearEncounter();
      this.refreshDoors();
      this.notice = this.room.pickups.length
        ? "Room clear · collect supplies or choose your next door"
        : "Room clear · choose your next door";
      this.noticeTime = 2.4;
      Sfx.door();
    }
    this.enemies = this.enemies.filter((enemy) => !enemy.dead);
    this.loot.update();
    if (this.state === STATE.PLAY) this.tryDoor();
  }
  collidePlayer() {
    super.collidePlayer();
    CourtGeometry.resolve(this.player, this.room.props);
  }
  confine(entity) {
    CourtGeometry.resolve(entity, this.room.props);
    entity.x = clamp(entity.x, IN_X0 + entity.r, IN_X1 - entity.r);
    entity.y = clamp(entity.y, IN_Y0 + entity.r, IN_Y1 - entity.r);
  }
  // Adapter required by the inherited projectile collision code.
  damageEnemy(enemy, damage, sourceX, sourceY) {
    this.combat.damageEnemy(enemy, damage, sourceX, sourceY);
  }
  render() {
    this.renderer.render();
  }
}
