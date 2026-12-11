"use strict";
(() => {
  const canvas = document.getElementById("game"),
    panel = document.getElementById("panel"),
    stage = document.getElementById("stage");
  const game = new CourtGame(canvas),
    held = new Set(),
    arrows = [];
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const syncMotionPreference = () => {
    game.renderer.reducedMotion = motionPreference.matches;
  };
  syncMotionPreference();
  motionPreference.addEventListener("change", syncMotionPreference);
  const shoot = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };
  const clearInput = () => {
    held.clear();
    arrows.length = 0;
  };
  const fit = () => {
    const scale = Math.max(
      0.3,
      Math.min(1.22, (innerWidth - 32) / 900, (innerHeight - 145) / 540),
    );
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(900 * pixelRatio);
    canvas.height = Math.round(540 * pixelRatio);
    game.ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    stage.style.transform = `scale(${scale})`;
    stage.style.margin = `${(540 * (scale - 1)) / 2}px ${(900 * (scale - 1)) / 2}px`;
  };
  addEventListener("resize", fit);
  fit();
  const ui = createCourtUI(game, panel);
  const gameplayOwnsInput = () =>
    game.overlayStack.length === 0 &&
    [STATE.PLAY, STATE.TRANS].includes(game.state);
  let wasBlocked = true;
  function sync() {
    const blocked = !gameplayOwnsInput();
    if (blocked || wasBlocked) clearInput();
    wasBlocked = blocked;
    ui.render();
  }
  game.onChange = sync;
  function act(action) {
    Sfx.init();
    if (COURT_ROUTES[action]) game.start(action);
    else if (action === "retry") game.start(game.mode);
    else if (action === "retry-seed") game.start(game.mode, game.seed);
    else if (action === "guides") {
      game.showGuides = !game.showGuides;
      ui.render();
    } else if (action === "title") game.returnToTitle();
    else if (action === "advance") game.story.advance();
    else if (action === "previous") game.story.previous();
    else if (action === "skip") game.story.advance(true);
    else if (action.startsWith("choice-"))
      game.story.choose(Number(action.slice(7)));
    else if (action === "pause" || action === "journal") game.overlay(action);
    else if (action === "credits") ui.credits();
  }
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-action]");
    if (b) act(b.dataset.action);
  });
  addEventListener("keydown", (e) => {
    ui.keepFocus(e);
    const gameplay = gameplayOwnsInput();
    if (
      gameplay &&
      [
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD",
        ...Object.keys(shoot),
        "Space",
        "KeyE",
        "KeyJ",
        "KeyP",
      ].includes(e.code)
    )
      e.preventDefault();
    if (e.repeat) return;
    if (gameplay) held.add(e.code);
    Sfx.init();
    if (gameplay && shoot[e.code] && !arrows.includes(shoot[e.code]))
      arrows.push(shoot[e.code]);
    if (e.code === "KeyE") game.story.interact();
    if (
      game.state === "story" &&
      game.scene?.choices &&
      /^Digit[123]$/.test(e.code)
    )
      game.story.choose(Number(e.code.slice(-1)) - 1);
    if (e.code === "KeyJ") game.overlay("journal");
    if (e.code === "KeyP") game.overlay("pause");
    if (e.code === "Escape") game.escape();
    if (e.code === "KeyM") Sfx.enabled = !Sfx.enabled;
  });
  addEventListener("keyup", (e) => {
    held.delete(e.code);
    const i = arrows.indexOf(shoot[e.code]);
    if (i >= 0) arrows.splice(i, 1);
  });
  addEventListener("blur", () => {
    clearInput();
    game.pauseForBlur();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInput();
      game.pauseForBlur();
    }
  });
  let previous = performance.now();
  function frame(now) {
    let dt = Math.min((now - previous) / 1000, 0.08);
    previous = now;
    const input = {
      mx: Number(held.has("KeyD")) - Number(held.has("KeyA")),
      my: Number(held.has("KeyS")) - Number(held.has("KeyW")),
      shootDir: arrows.at(-1) || null,
    };
    while (dt > 0) {
      const step = Math.min(dt, 1 / 60);
      game.update(step, input);
      dt -= step;
    }
    game.render();
    requestAnimationFrame(frame);
  }
  // Read-only observations support browser checks without shipping god mode or floor jumps.
  window.tenCourts = Object.freeze({
    snapshot: () => ({
      state: game.state,
      overlay: game.overlayStack.at(-1) || null,
      court: game.court?.id,
      room: game.room?.id,
      player: game.player
        ? {
            x: game.player.x,
            y: game.player.y,
            vx: game.player.vx,
            vy: game.player.vy,
            hp: game.player.hp,
          }
        : null,
      enemies: game.enemies.map((e) => ({
        x: e.x,
        y: e.y,
        hp: e.hp,
        dead: e.dead,
        boss: e.boss,
      })),
      hazards: game.hazards.map((h) => ({
        x: h.x,
        y: h.y,
        w: h.w,
        h: h.h,
        t: h.t,
        warn: h.warn,
        duration: h.duration,
      })),
      doors: Object.fromEntries(
        Object.entries(game.room?.doors || {}).map(([d, v]) => [
          d,
          { open: v.open, to: v.to.id },
        ]),
      ),
      proceeding:
        game.proceedings && game.court
          ? {
              stage: game.proceedings.definition.stage,
              progress: game.proceedings.progress(),
              complete: game.proceedings.complete(),
              objective: game.proceedings.objective(),
            }
          : null,
      outcome: game.outcome,
    }),
  });
  CourtSprites.load(() => ui.refreshPortrait());
  CourtAnimation.load();
  CourtBackdrop.load();
  sync();
  requestAnimationFrame(frame);
})();
