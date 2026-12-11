"use strict";

// Court obstacles use one visible ground footprint for bodies and projectiles.
const CourtGeometry = {
  resolve(entity, props) {
    for (const prop of props) {
      if (!prop.solid) continue;
      const radius = (prop.collisionRadius ?? prop.r) + entity.r;
      const dx = entity.x - prop.x,
        dy = entity.y - prop.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= radius) continue;
      // A spawn or knockback at the exact center must also be able to escape.
      const away =
        distance > 0.001
          ? { x: dx / distance, y: dy / distance }
          : { x: 1, y: 0 };
      entity.x = prop.x + away.x * radius;
      entity.y = prop.y + away.y * radius;
      const inward = (entity.vx || 0) * away.x + (entity.vy || 0) * away.y;
      if (inward < 0) {
        entity.vx -= away.x * inward;
        entity.vy -= away.y * inward;
      }
    }
  },
  approach(entity, target, props) {
    const direction = norm(target.x - entity.x, target.y - entity.y);
    const distance = dist(entity.x, entity.y, target.x, target.y);
    for (const prop of props) {
      if (!prop.solid) continue;
      const dx = prop.x - entity.x,
        dy = prop.y - entity.y;
      const along = dx * direction.x + dy * direction.y;
      const across = direction.x * dy - direction.y * dx;
      const clearance = (prop.collisionRadius ?? prop.r) + entity.r + 8;
      if (
        along <= 0 ||
        along >= distance ||
        along > clearance * 2.5 ||
        Math.abs(across) >= clearance
      )
        continue;
      const side = across >= 0 ? -1 : 1;
      return norm(
        direction.x * 0.35 - direction.y * side,
        direction.y * 0.35 + direction.x * side,
      );
    }
    return direction;
  },
};
