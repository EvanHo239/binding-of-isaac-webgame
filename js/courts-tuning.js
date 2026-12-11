"use strict";

// Gameplay values use seconds, pixels and half-hearts. Boss HP lives in COURTS.
const COURT_TUNING = {
  player: {
    maxHp: 8,
    damage: 2.45,
    fireRate: 4,
    speed: 190,
    range: 430,
    shotSpeed: 470,
  },
  departureHeal: 2,
  entryGrace: 0.65,
  transitionSeconds: 0.3,
  warningSeconds: 1,
  maxHazards: 2,
  impactDamage: 2,
  spillDamage: 1,
  enemy: { hp: 17.5, radius: 17, speed: 82, standoff: 44, cooldown: 3.1 },
  boss: { radius: 25, speed: 48, cooldown: 3, secondPhaseCooldown: 2.4 },
  charge: { speed: 250, duration: 0.45, reach: 220 },
};
const COURT_ENEMY_TYPES = {
  cattle: { hp: 28, speed: 90 },
  dog: { speed: 110 },
};
// One row per court: movement and supporting actors are independent of the pattern.
const COURT_ENCOUNTERS = {
  1: { pattern: "pursuit", mobile: true, helper: "guard" },
  2: {
    pattern: "recordSweep",
    mobile: true,
    bossType: "wuchang",
    escort: "horse",
  },
  3: { pattern: "inspectionGate", mobile: true },
  4: { pattern: "weight", helper: "guard" },
  5: { pattern: "bladeLanes", helper: "guard" },
  6: { pattern: "hammer", helper: "guard" },
  7: { pattern: "cauldron" },
  8: { pattern: "pestle", helper: "cattle" },
  9: { pattern: "pillars" },
  10: { pattern: "gate", mobile: true, helper: "guard" },
};
