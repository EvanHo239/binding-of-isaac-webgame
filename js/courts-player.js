"use strict";

// Court-specific feedback; movement and projectile collision stay in the shared engine.
class CourtPlayer extends Player {
  constructor() {
    super();
    this.castPulse = 0;
    this.walkPhase = 0;
  }
  update(dt, input, game) {
    this.firing = Boolean(input.shootDir);
    this.castPulse = Math.max(0, this.castPulse - dt);
    // Roundoff must not add an extra frame to an exact firing interval.
    if (this.fireCd <= dt + 1e-9) this.fireCd = Math.min(this.fireCd, dt);
    super.update(dt, input, game);
    this.walkPhase += Math.hypot(this.vx, this.vy) * dt * 0.085;
  }
  fireTears(direction, game) {
    super.fireTears(direction, game);
    this.castPulse = 0.12;
  }
}
