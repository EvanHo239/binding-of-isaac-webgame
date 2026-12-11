// Test-only driver. Reads visible warnings; never changes game state.
function createCombatBot(g) {
  const dirs = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n)),
    hypot = Math.hypot,
    approach = (n, t, d) => (n < t ? Math.min(t, n + d) : Math.max(t, n - d));
  let movement = { mx: 0, my: 0 },
    frames = 0;
  return function bot() {
    const p = g.player,
      b =
        g.boss ||
        g.enemies
          .filter((e) => !e.dead)
          .sort(
            (a, b) =>
              Math.hypot(a.x - p.x, a.y - p.y) -
              Math.hypot(b.x - p.x, b.y - p.y),
          )[0];
    if (!b) return { mx: 0, my: 0, shootDir: "up" };
    const threats = g.enemies.filter((e) => !e.dead);
    let best = null;
    for (const [mx, my] of dirs) {
      let x = p.x,
        y = p.y,
        vx = p.vx,
        vy = p.vy,
        score = 0,
        aimError = 0;
      const mag = hypot(mx, my) || 1;
      for (let i = 1; i <= 10; i++) {
        const dt = 0.06,
          t = i * dt;
        vx = approach(
          vx,
          (mx / mag) * p.stats.speed,
          (mx || my ? 2600 : 2000) * dt,
        );
        vy = approach(
          vy,
          (my / mag) * p.stats.speed,
          (mx || my ? 2600 : 2000) * dt,
        );
        x = clamp(x + vx * dt, 75, 825);
        y = clamp(y + vy * dt, 75, 465);
        if (i === 2)
          aimError = Math.min(Math.abs(x - b.x), Math.abs(y - 6 - b.y));
        for (const o of g.room.props) {
          const d = hypot(x - o.x, y - o.y),
            rr = o.r * 0.76 + 15;
          if (o.solid && d < rr) {
            score += 80;
            const den = d || 1;
            x = o.x + ((x - o.x) / den) * rr;
            y = o.y + ((y - o.y) / den) * rr;
          }
        }
        for (const h of g.hazards) {
          const active =
            h.t + t >= h.warn - 0.12 && h.t + t < h.warn + h.duration;
          if (
            active &&
            x + 19 > h.x &&
            x - 19 < h.x + h.w &&
            y + 19 > h.y &&
            y - 19 < h.y + h.h
          )
            score += 200 * (11 - i);
        }
        for (const e of threats) {
          const d = hypot(x - e.x, y - e.y);
          if (d < e.r + 32) score += (e.r + 32 - d) * 15;
        }
        for (const s of g.enemyTears) {
          const d = hypot(x - (s.x + s.vx * t), y - (s.y + s.vy * t));
          if (d < 30) score += (30 - d) * 30;
        }
      }
      // Prefer positions aligned with the boss, at a useful 130-220px distance.
      const dx = Math.abs(x - b.x),
        dy = Math.abs(y - 6 - b.y),
        range = hypot(dx, dy);
      score += aimError * 4 + Math.abs(range - 180) * 0.25;
      // Avoid pursuing a firing line that solid props block.
      if (Math.min(dx, dy) < 30)
        for (const o of g.room.props) {
          const horizontal = dy < dx;
          const line = horizontal ? Math.abs(y - o.y) : Math.abs(x - o.x);
          const between = horizontal
            ? (o.x - x) * (o.x - b.x) < 0
            : (o.y - y) * (o.y - b.y) < 0;
          if (o.blocksTears && between && line < o.r * 0.8 + 7) score += 100;
        }
      if (mx === 0 && my === 0) score -= 1;
      if (!best || score < best.score) best = { mx, my, score };
    }
    const dx = b.x - p.x,
      dy = b.y - (p.y - 7);
    const shootDir =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? "right"
          : "left"
        : dy > 0
          ? "down"
          : "up";
    // Hold a chosen direction for 100 ms, like a keypress. Reversing every
    // frame can leave the body stationary while the predictor assumes a dodge.
    if (frames++ % 6 === 0) movement = { mx: best.mx, my: best.my };
    return { ...movement, shootDir };
  };
}
module.exports = { createCombatBot };
