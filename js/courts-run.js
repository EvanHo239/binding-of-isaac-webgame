"use strict";

// Preserve story routes; seed room orientation, encounters and arrival upgrades.
function createCourtRunPlan(court, seed) {
  const plan = makeCourtPlan(court);
  const rng = makeRng((seed + court.id * 7919) >>> 0);
  const pick = (list) => list[Math.floor(rng() * list.length)];
  if (rng() < 0.5) {
    for (const room of plan.rooms) {
      room.gx = -room.gx;
      const { left, right, ...vertical } = room.doors;
      room.doors = vertical;
      if (left) room.doors.right = left;
      if (right) room.doors.left = right;
    }
  }
  const formations = [
    [
      [350, 210],
      [580, 340],
      [610, 190],
    ],
    [
      [450, 180],
      [310, 340],
      [620, 320],
    ],
    [
      [330, 250],
      [570, 250],
      [450, 370],
    ],
  ];
  for (const room of plan.rooms) {
    room.seed = Math.floor(rng() * 0xffffffff);
    for (const prop of room.props) prop.collisionRadius = prop.r;
    room.pickups = [];
    room.rewardClaimed = false;
    room.formation = pick(formations).map(([x, y]) => ({ x, y }));
    room.floorVariant = Math.floor(rng() * 3);
  }
  return plan;
}
