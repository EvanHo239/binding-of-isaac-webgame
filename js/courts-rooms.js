"use strict";

// Cardinal room templates and physical terrain. No story or combat side effects.
function makeCourtPlan(court) {
  const rooms = [];
  const add = (id, x, y, kind, title) => {
    const hasCombat = ["fight", "lesson", "boss"].includes(kind);
    const room = {
      id,
      gx: x,
      gy: y,
      kind,
      title,
      doors: {},
      props: [],
      visited: false,
      interactive: !hasCombat,
      speaker: { x: [5, 7].includes(court.id) ? 650 : 250, y: 215 },
      resolution: hasCombat ? "unresolved" : "noncombat",
    };
    rooms.push(room);
    return room;
  };
  const link = (a, b, requirement = null) => {
    const from = rooms.find((r) => r.id === a),
      to = rooms.find((r) => r.id === b);
    const dir = DIRS.find(
      (d) =>
        from.gx + DIR_VEC[d].x === to.gx && from.gy + DIR_VEC[d].y === to.gy,
    );
    if (!dir) throw new Error("Non-cardinal court connection");
    from.doors[dir] = { to, requirement };
    to.doors[DIR_OPP[dir]] = { to: from, requirement };
  };
  const n = court.id;
  add("arrival", 0, 0, "safe", "Receiving hall");
  if (n === 3) {
    add("guardA", 1, 0, "fight", "Ox-Head escort");
    add("guardB", 1, 1, "fight", "Horse-Face escort");
    add("approach", 0, 1, "lesson", "Gate timing");
    add("boss", -1, 1, "boss", "Final gate");
    add("office", 0, -1, "office", "Transport office");
    add("optional", 0, 2, "optional", "A witness");
    [
      ["arrival", "guardA"],
      ["guardA", "guardB"],
      ["guardB", "approach"],
      ["approach", "boss"],
      ["arrival", "office"],
      ["approach", "optional"],
    ].forEach((e) => link(...e));
    link("arrival", "approach", "inspection");
  } else if (n === 6) {
    add("lesson", 1, 0, "lesson", "Hammer approach");
    add("case", 2, 0, "safe", "Rites and relief");
    add("boss", 3, 0, "boss", "Hammer passage");
    add("ritual", 2, 1, "ritual", "Escorted transfer");
    add("optional", 2, -1, "optional", "Honored figures");
    [
      ["arrival", "lesson"],
      ["lesson", "case"],
      ["case", "boss"],
      ["case", "ritual"],
      ["case", "optional"],
    ].forEach((e) => link(...e));
  } else if (n === 8) {
    add("road", 1, 0, "fight", "Hungry spirits");
    add("approach", 1, 1, "lesson", "Animals and pestle");
    add("boss", 2, 1, "boss", "Mortar passage");
    add("corridor", 0, 1, "safe", "Borrowed passage");
    add("optional", 1, 2, "optional", "Animal accounts");
    add("records", 0, -1, "records", "An altered ledger");
    [
      ["arrival", "road"],
      ["road", "approach"],
      ["approach", "boss"],
      ["corridor", "approach"],
      ["approach", "optional"],
      ["arrival", "records"],
    ].forEach((e) => link(...e));
    link("arrival", "corridor", "loan");
  } else if ([4, 5, 10].includes(n)) {
    add(
      "lesson",
      1,
      0,
      "lesson",
      n === 4 ? "Court guards’ passage" : "First passage",
    );
    add(
      "fight",
      2,
      0,
      "fight",
      n === 4 ? "Weight mechanism" : "Restricted passage",
    );
    add("boss", 2, 1, "boss", "Warden’s passage");
    add(
      "exit",
      3,
      1,
      "safe",
      n === 10 ? "Life-record hall" : "Quiet departure",
    );
    [
      ["arrival", "lesson"],
      ["lesson", "fight"],
      ["fight", "boss"],
      ["boss", "exit"],
    ].forEach((e) => link(...e));
    if (n !== 10) {
      add("optional", 2, -1, "optional", "A personal account");
      link("fight", "optional");
    }
  } else {
    add("lesson", 1, 0, "lesson", "First passage");
    add("fight", 2, 0, "fight", "Restricted passage");
    add(
      "case",
      2,
      1,
      "safe",
      n === 7
        ? "Home-viewing terrace"
        : n === 9
          ? "Memorial hall"
          : "A case before the court",
    );
    add("boss", 3, 1, "boss", "Warden’s passage");
    add("optional", 2, 2, "optional", "A personal account");
    [
      ["arrival", "lesson"],
      ["lesson", "fight"],
      ["fight", "case"],
      ["case", "boss"],
      ["case", "optional"],
    ].forEach((e) => link(...e));
  }
  const roomNames = {
    1: {
      arrival: "Mirror and receiving desk",
      lesson: "Arrest patrol",
      fight: "Detention passage",
      case: "Appeal records",
      boss: "Captain's checkpoint",
    },
    2: {
      lesson: "Reported conduct",
      fight: "The enforcement patrol",
      case: "Conduct and precepts",
      boss: "Wuchang's passage",
    },
    3: { arrival: "Waterworks service and appointment" },
    4: { arrival: "The merchant's hearing", boss: "The weighing apparatus" },
    5: {
      arrival: "Judgment's two destinations",
      lesson: "Sword-tree approach",
      fight: "Knife-hill passage",
      boss: "The blade works",
    },
    7: {
      lesson: "Cauldron approach",
      fight: "Crushing works",
      boss: "The cauldron operator",
    },
    8: { arrival: "Accounts of harm and aid" },
    9: {
      lesson: "Pillar furnaces",
      fight: "Heated-pellet passage",
      boss: "The brass-pillar operator",
    },
    10: {
      arrival: "Destination orders",
      lesson: "Dispatch checkpoint",
      fight: "The ordered lanes",
      boss: "Chief warden's approach",
    },
  };
  for (const room of rooms) room.title = roomNames[n]?.[room.id] || room.title;
  if (n === 5)
    for (const r of rooms.filter((r) => r.resolution === "unresolved"))
      r.props = [
        {
          kind: "bladeRoot",
          x: 230,
          y: 180,
          r: 26,
          solid: true,
          blocksTears: true,
        },
        {
          kind: "bladeRoot",
          x: 670,
          y: 360,
          r: 26,
          solid: true,
          blocksTears: true,
        },
      ];
  if (n === 6) rooms.find((room) => room.id === "case").speaker.x = 450;
  const sceneId = [2, 6, 7, 9].includes(n) ? "case" : "arrival";
  return {
    rooms,
    start: rooms[0],
    sceneRoom: rooms.find((room) => room.id === sceneId),
    exitRoom:
      rooms.find((room) => room.id === "exit") ||
      rooms.find((room) => room.id === "boss"),
  };
}
