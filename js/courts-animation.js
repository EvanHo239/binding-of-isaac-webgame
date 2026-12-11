"use strict";

// LPC frame animation. Animation changes pixels only; combat owns every position and timer.
const CourtAnimation = {
  sheets: {},
  load() {
    for (const part of ["body"])
      for (const animation of ["walk", "spellcast", "slash", "hurt", "idle"]) {
        const image = new Image();
        image.onload = () => {
          this.sheets[`${part}/${animation}`] = image;
        };
        image.src = `assets/lpc/${part}/${animation}.png`;
      }
    for (const name of ["animals", "bull", "horse"]) {
      const image = new Image();
      image.onload = () => {
        this.sheets[name] = image;
      };
      image.src = `assets/lpc/${name}.png`;
    }
  },
  frame(pose, time) {
    const moving = Math.hypot(pose.vx || 0, pose.vy || 0) > 12;
    let animation = "idle",
      frame = Math.floor(time * 3) % 2;
    if (pose.motion === false) frame = 0;
    else if (pose.defeat !== undefined) {
      animation = "hurt";
      frame = Math.min(5, Math.floor(pose.defeat * 6));
    } else if (pose.active) {
      animation = "slash";
      frame = Math.min(5, 3 + Math.floor((pose.attackTime || 0) * 12));
    } else if (pose.warning) {
      animation = "slash";
      frame = Math.min(2, Math.floor(pose.warning * 3));
    } else if (moving) {
      animation = "walk";
      frame = 1 + (Math.floor((pose.walkPhase ?? time * 9) * 1.3) % 8);
    } else if (pose.firing) {
      animation = "spellcast";
      frame = Math.floor(time * 28) % 7;
    }
    const direction = pose.headDir || "down";
    return {
      animation,
      frame,
      row:
        animation === "hurt"
          ? 0
          : { up: 0, left: 1, down: 2, right: 3 }[direction],
    };
  },
  draw(c, x, y, kind, pose = {}, time = 0, court = 1, scale = 1) {
    if (["dog", "cattle", "mount"].includes(kind))
      return this.animal(c, x, y, kind, pose, time, scale);
    return CourtCostumes.draw(c, x, y, kind, pose, time, court, scale);
  },
  animal(c, x, y, kind, pose, time, scale) {
    if (kind !== "dog") {
      const image = this.sheets[kind === "cattle" ? "bull" : "horse"];
      if (!image) return false;
      const row = { up: 0, left: 1, down: 2, right: 3 }[pose.headDir || "down"];
      const moving = Math.hypot(pose.vx || 0, pose.vy || 0) > 12;
      const frame =
        pose.motion !== false && moving ? Math.floor(time * 9) % 4 : 0;
      const size = 108 * scale;
      c.save();
      c.imageSmoothingEnabled = false;
      c.drawImage(
        image,
        frame * 128,
        (row + (kind === "mount" ? 4 : 0)) * 128,
        128,
        128,
        Math.round(x - size / 2),
        Math.round(y - size * 0.72),
        size,
        size,
      );
      c.restore();
      return true;
    }
    if (!this.sheets.animals) return false;
    const row = { up: 0, left: 1, right: 2, down: 3 }[pose.headDir || "down"];
    const moving = Math.hypot(pose.vx || 0, pose.vy || 0) > 12;
    const frame =
      pose.motion !== false && moving ? Math.floor(time * 10) % 3 : 1;
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(
      this.sheets.animals,
      frame * 32,
      128 + row * 32,
      32,
      32,
      Math.round(x - 28 * scale),
      Math.round(y - 39 * scale),
      56 * scale,
      56 * scale,
    );
    c.restore();
    return true;
  },
};
