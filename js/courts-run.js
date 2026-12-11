"use strict";

// Preserve required story routes; seed the optional exploration and room encounters.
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
  const attach = (id, kind, title, candidates) => {
    const spaces = [];
    for (const parent of candidates)
      for (const direction of DIRS) {
        const x = parent.gx + DIR_VEC[direction].x;
        const y = parent.gy + DIR_VEC[direction].y;
        if (
          !parent.doors[direction] &&
          !plan.rooms.some((room) => room.gx === x && room.gy === y)
        )
          spaces.push({ parent, direction, x, y });
      }
    const slot = pick(spaces);
    const room = {
      id,
      kind,
      title,
      gx: slot.x,
      gy: slot.y,
      doors: {},
      props: [],
      visited: false,
      interactive: true,
      resolution: "noncombat",
    };
    slot.parent.doors[slot.direction] = { to: room, requirement: null };
    room.doors[DIR_OPP[slot.direction]] = {
      to: slot.parent,
      requirement: null,
    };
    plan.rooms.push(room);
    return room;
  };
  // Four opportunities in ten courts: three free choices and one optional purchase.
  // Shorter itineraries inherit the same scarcity (Court 4 contains one supply room).
  if ([1, 4, 7].includes(court.id))
    attach("treasure", "treasure", "Travel supplies", [plan.start]);
  if (court.id === 9) {
    const middle = plan.rooms.filter((room) =>
      ["lesson", "fight"].includes(room.kind),
    );
    attach("shop", "shop", "Supply keeper", middle);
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
