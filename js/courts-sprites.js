"use strict";

// Local illustrated atlases. Source rectangles are equal cells; physics stays independent.
const CourtSprites = {
  atlases: {},
  load(onReady) {
    for (const [key, src, columns, rows] of [
      ["cast", "assets/characters/court-cast-v2.png", 4, 3],
      ["support", "assets/characters/court-support-v2.png", 3, 3],
      ["roles", "assets/characters/court-roles-v2.png", 2, 1],
    ]) {
      const image = new Image();
      image.onload = () => {
        this.atlases[key] = { image, columns, rows };
        onReady();
      };
      image.src = src;
    }
  },
  draw(c, atlasKey, index, x, y, size, pose = {}, time = 0) {
    const atlas = this.atlases[atlasKey];
    if (!atlas) return false;
    const w = atlas.image.naturalWidth / atlas.columns;
    const h = atlas.image.naturalHeight / atlas.rows;
    const moving = Math.min(1, Math.hypot(pose.vx || 0, pose.vy || 0) / 140);
    const step = Math.sin(pose.walkPhase ?? time * 10) * moving;
    c.save();
    c.translate(x + (pose.recoilX || 0), y + (pose.recoilY || 0));
    c.fillStyle = "#030d1166";
    c.beginPath();
    c.ellipse(0, 7, size * 0.22, size * 0.065, 0, 0, TAU);
    c.fill();
    const warning = pose.motion === false ? 0 : pose.warning || 0;
    const strike = pose.motion !== false && pose.active ? 3 : 0;
    c.translate(0, -Math.abs(step) * 2 - warning * 2 + strike);
    c.rotate(step * 0.025 - warning * 0.035);
    if (pose.headDir === "left") c.scale(-1, 1);
    const cast = Math.min(1, (pose.castPulse || 0) / 0.12);
    c.scale(1 + cast * 0.035, 1 - cast * 0.025);
    if (pose.flash) c.filter = "brightness(1.65) saturate(0.65)";
    c.drawImage(
      atlas.image,
      (index % atlas.columns) * w,
      Math.floor(index / atlas.columns) * h,
      w,
      h,
      -size / 2,
      -size + 12,
      size,
      size,
    );
    c.restore();
    // The aiming mark uses the real shot origin and remains visible with reduced motion.
    if (pose.player) {
      const direction = DIR_VEC[pose.headDir || "down"];
      CourtArt.circle(
        c,
        x + direction.x * 15,
        y - 6 + direction.y * 10,
        2.6,
        "#d8f5bd",
      );
    }
    return true;
  },
};
