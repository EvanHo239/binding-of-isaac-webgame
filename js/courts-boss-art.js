"use strict";

// Authored passage opponents. Magistrates and suffering souls use CourtActors.
const CourtBossArt = {
  draw(c, game, enemy, pose = {}) {
    if (
      !pose.portrait &&
      CourtAnimation.draw(
        c,
        enemy.x,
        enemy.y,
        "boss",
        pose,
        enemy.animT,
        game.court.id,
      )
    )
      return;
    if (
      pose.portrait &&
      CourtSprites.draw(
        c,
        game.court.id === 10 ? "roles" : "cast",
        game.court.id === 10 ? 0 : game.court.id - 1,
        enemy.x,
        enemy.y,
        112,
        pose,
        enemy.animT,
      )
    )
      return;
    const n = game.court.id,
      art = CourtActors;
    const warning = pose.warning || 0;
    const active = pose.active;
    c.save();
    c.translate(enemy.x, enemy.y);
    c.lineCap = "round";
    c.lineJoin = "round";
    art.oval(c, 0, 9, 31, 9, "#02090b80");
    c.translate(pose.recoilX || 0, pose.recoilY || 0);
    c.scale(1.2, 1.2);
    const step =
      Math.sin(enemy.animT * 8) *
      Math.min(1, Math.hypot(pose.vx || 0, pose.vy || 0) / 65);
    const cloth = [
      "#35566a",
      "#9e493a",
      "#477459",
      "#38644e",
      "#9e493a",
      "#9a4d3d",
      "#816047",
      "#6b7652",
      "#a55d42",
      "#385b67",
    ][n - 1];
    const skin = pose.flash ? "#f8e4ad" : "#bba57c";
    const metal = active ? "#edd19b" : "#b3a374";
    // Boots, split cloth and lamellar waist share construction, not a silhouette.
    for (const side of [-1, 1]) {
      CourtArt.line(
        c,
        [
          [side * 10, -3],
          [side * 11, 7 + side * step * 2],
        ],
        "#273f35",
        8,
      );
      art.oval(c, side * 12, 9 + side * step * 2, 8, 4, "#101f21");
    }
    art.shape(
      c,
      [
        [-15, -25],
        [15, -25],
        [22, 3],
        [8, 7],
        [0, 1],
        [-10, 7],
        [-21, 3],
      ],
      cloth,
    );
    if ([2, 3, 5, 6, 8].includes(n)) {
      art.shape(
        c,
        [
          [-15, -39],
          [15, -39],
          [18, -23],
          [10, -14],
          [-10, -14],
          [-18, -23],
        ],
        skin,
      );
      CourtArt.line(
        c,
        [
          [-9, -30],
          [-3, -27],
          [3, -27],
          [10, -31],
        ],
        "#6b6950",
        1.4,
      );
      art.shape(
        c,
        [
          [-14, -18],
          [14, -18],
          [10, -3],
          [0, 0],
          [-11, -4],
        ],
        "#b49b60",
      );
      for (let i = -8; i <= 8; i += 8)
        CourtArt.line(
          c,
          [
            [i, -15],
            [i + 2, -7],
          ],
          "#463f29",
          2,
        );
    } else {
      art.shape(
        c,
        [
          [-16, -40],
          [16, -40],
          [22, -22],
          [13, -7],
          [-14, -7],
          [-23, -23],
        ],
        cloth,
      );
      for (const side of [-1, 1])
        art.shape(
          c,
          [
            [side * 9, -38],
            [side * 25, -34],
            [side * 22, -23],
            [side * 12, -26],
          ],
          n === 9 ? "#af754b" : "#65786c",
        );
      CourtArt.line(
        c,
        [
          [-8, -35],
          [9, -10],
        ],
        "#c4ab72",
        4,
      );
    }
    CourtArt.line(
      c,
      [
        [-14, -34],
        [-23, -20],
      ],
      skin,
      7,
    );
    CourtArt.line(
      c,
      [
        [14, -34],
        [24, -27 - warning * 7],
      ],
      skin,
      7,
    );
    art.oval(c, 0, -47, 12, 13, skin);
    art.shape(
      c,
      [
        [-12, -42],
        [-15, -51],
        [-21, -57],
        [-9, -54],
        [-4, -60],
        [6, -57],
        [15, -57],
        [12, -43],
        [6, -50],
        [-5, -52],
      ],
      "#182c2b",
    );
    CourtArt.line(
      c,
      [
        [-8, -48],
        [-2, -46],
      ],
      "#25322b",
      2,
    );
    CourtArt.line(
      c,
      [
        [2, -46],
        [8, -48],
      ],
      "#25322b",
      2,
    );
    CourtArt.line(
      c,
      [
        [-4, -39],
        [4, -39],
      ],
      "#4c5140",
      1.5,
    );
    c.save();
    c.translate(23, -23);
    c.rotate(active ? 0.35 : -warning * 0.35);
    this.implement(c, n, metal, cloth, warning, game.renderer.motionTime);
    c.restore();
    if (n === 1) {
      art.shape(
        c,
        [
          [-22, -41],
          [-13, -44],
          [-12, -27],
          [-25, -23],
        ],
        "#829386",
      );
      art.shape(
        c,
        [
          [8, -15],
          [18, -13],
          [15, 3],
          [7, 1],
        ],
        "#e1d1a5",
      );
      CourtArt.line(
        c,
        [
          [11, -10],
          [14, -9],
          [11, -5],
        ],
        "#a85b43",
        1.3,
      );
    } else if (n === 2) {
      CourtArt.line(
        c,
        [
          [-12, -38],
          [10, -36],
          [23, -42 - warning * 3],
          [32, -35],
        ],
        "#b95b43",
        5,
      );
    } else if (n === 4) {
      art.shape(
        c,
        [
          [-12, -52],
          [-10, -63],
          [8, -65],
          [14, -51],
        ],
        "#a18b4f",
      );
      art.shape(
        c,
        [
          [-16, -37],
          [15, -37],
          [18, -22],
          [-18, -22],
        ],
        "#a14b3b",
      );
    } else if (n === 6) {
      CourtArt.line(
        c,
        [
          [-12, -51],
          [11, -51],
        ],
        "#ddd7b8",
        3,
      );
    } else if (n === 7) {
      // The selected cauldron attendant has a bird head and red ruff.
      art.shape(
        c,
        [
          [-13, -40],
          [-21, -48],
          [-15, -52],
          [-18, -61],
          [-8, -57],
          [0, -65],
          [6, -56],
          [15, -58],
          [12, -42],
        ],
        "#9d4637",
      );
      art.oval(c, 0, -48, 11, 12, "#c0a46d");
      art.shape(
        c,
        [
          [4, -52],
          [27, -45],
          [6, -41],
        ],
        "#cfb06d",
      );
      CourtArt.circle(c, 3, -51, 2, "#182622");
      c.fillStyle = "#293f3c";
      c.strokeStyle = "#ac9c65";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -9, 27, 19, 0, 0, Math.PI);
      c.fill();
      c.stroke();
      art.oval(c, 0, -10, 27, 7, "#a28b54");
      art.oval(c, 0, -11, 23, 4, "#374b43");
    } else if (n === 8) {
      art.shape(
        c,
        [
          [-27, -7],
          [27, -7],
          [20, 13],
          [-20, 13],
        ],
        "#777f69",
      );
      art.oval(c, 0, -8, 27, 7, "#a4a484");
      art.oval(c, 0, -8, 20, 4, "#46564b");
    } else if (n === 9) {
      art.shape(
        c,
        [
          [-17, -24],
          [-40, -39],
          [-43, -55],
          [-34, -65],
          [-23, -64],
          [-12, -48],
        ],
        "#64865a",
      );
      for (const x of [-36, -28, -20])
        CourtArt.line(
          c,
          [
            [-17, -24],
            [x, -57],
          ],
          "#a0b274",
          1,
        );
      for (const x of [-8, 0, 8])
        CourtArt.line(
          c,
          [
            [x, -32],
            [x + 3, -10],
          ],
          active ? "#f2c481" : "#c79760",
          2,
        );
    } else if (n === 10) {
      for (const side of [-1, 1]) {
        CourtArt.line(
          c,
          [
            [side * 18, -15],
            [side * 29, -57],
          ],
          "#b9ad7c",
          2,
        );
        art.shape(
          c,
          [
            [side * 29, -57],
            [side * 44, -51],
            [side * 39, -29],
            [side * 23, -34],
          ],
          side < 0 ? "#c9bc96" : "#d5c9a5",
        );
        CourtArt.text(c, "令", side * 33, -40, 12, "#74543c", "center", true);
      }
    }
    c.restore();
  },
  implement(c, n, metal, cloth, warning, t) {
    const a = CourtActors;
    if (n === 1) {
      CourtArt.line(
        c,
        [
          [-45, 7],
          [18, -11],
        ],
        "#1a2c27",
        7,
      );
      CourtArt.line(
        c,
        [
          [-45, 7],
          [18, -11],
        ],
        metal,
        3,
      );
      a.shape(
        c,
        [
          [15, -15],
          [26, -15],
          [28, -7],
          [18, -5],
        ],
        "#96aaa0",
      );
    } else if (n === 2) {
      CourtArt.line(
        c,
        [
          [0, 12],
          [3, -35],
        ],
        "#7a6849",
        5,
      );
      a.oval(c, 3, -37, 10, 13, "#778379");
      for (let i = 0; i < 6; i++) {
        const angle = (i * TAU) / 6;
        a.shape(
          c,
          [
            [3 + Math.cos(angle) * 8, -37 + Math.sin(angle) * 10],
            [3 + Math.cos(angle) * 17, -37 + Math.sin(angle) * 20],
            [7 + Math.cos(angle) * 8, -34 + Math.sin(angle) * 10],
          ],
          metal,
        );
      }
    } else if (n === 3) {
      CourtArt.line(
        c,
        [
          [0, 15],
          [0, -8],
        ],
        "#9f7752",
        5,
      );
      a.shape(
        c,
        [
          [-6, -9],
          [-8, -46],
          [4, -58],
          [8, -9],
        ],
        "#c6c8ac",
      );
      CourtArt.line(
        c,
        [
          [0, -13],
          [0, -43],
        ],
        "#f0dfad",
        1,
      );
      CourtArt.line(
        c,
        [
          [-10, -8],
          [11, -8],
        ],
        metal,
        4,
      );
    } else if (n === 4) {
      // The source depicts an offset steelyard, not a two-pan balance.
      CourtArt.line(
        c,
        [
          [-55, -28],
          [27, -34],
        ],
        "#192c28",
        5,
      );
      for (let x = -45; x < 20; x += 7)
        CourtArt.line(
          c,
          [
            [x, -29],
            [x, -25],
          ],
          metal,
          1,
        );
      CourtArt.line(
        c,
        [
          [-35, -28],
          [-35, 3],
        ],
        metal,
        1.4,
      );
      a.shape(
        c,
        [
          [-42, 2],
          [-28, 2],
          [-26, 13],
          [-44, 13],
        ],
        "#9e9b7a",
      );
      CourtArt.line(
        c,
        [
          [15, -32],
          [15, -9 - warning * 7],
        ],
        metal,
        1.4,
      );
      a.shape(
        c,
        [
          [9, -9 - warning * 7],
          [21, -9 - warning * 7],
          [23, 4 - warning * 7],
          [7, 4 - warning * 7],
        ],
        "#b4a06b",
      );
    } else if (n === 5) {
      CourtArt.line(
        c,
        [
          [0, 20],
          [0, -46],
        ],
        "#6d4e37",
        6,
      );
      for (const [x, y] of [
        [-12, -30],
        [12, -40],
        [0, -51],
      ]) {
        CourtArt.line(
          c,
          [
            [0, -15],
            [x, y],
          ],
          "#6d4e37",
          4,
        );
        a.shape(
          c,
          [
            [x - 4, y],
            [x + 4, y],
            [x + 2, y - 19],
          ],
          "#d4d1ae",
        );
      }
    } else if (n === 6) {
      CourtArt.line(
        c,
        [
          [-42, 7],
          [13, -34],
        ],
        "#894e38",
        7,
      );
      CourtArt.line(
        c,
        [
          [-15, -10],
          [-15, 16],
        ],
        "#ab9461",
        6,
      );
      a.shape(
        c,
        [
          [-28, -45],
          [9, -45],
          [12, -25],
          [-25, -25],
        ],
        "#8b8d71",
      );
      CourtArt.line(
        c,
        [
          [-25, -42],
          [7, -42],
        ],
        metal,
        3,
      );
    } else if (n === 7) {
      CourtArt.line(
        c,
        [
          [0, 17],
          [0, -43],
        ],
        "#aa9160",
        4,
      );
      a.oval(c, 0, -45, 10, 7, metal);
      a.oval(c, 0, -45, 6, 4, "#34453b");
    } else if (n === 8) {
      a.shape(
        c,
        [
          [-5, 18],
          [5, 18],
          [8, -47],
          [-8, -47],
        ],
        "#806247",
      );
      CourtArt.line(
        c,
        [
          [-3, -42],
          [-2, 11],
        ],
        "#b5a07a",
        2,
      );
      a.oval(c, 0, -48, 8, 4, "#d4c39a");
    } else if (n === 9) {
      a.shape(
        c,
        [
          [-8, 15],
          [8, 15],
          [8, -46],
          [-8, -46],
        ],
        "#a57148",
      );
      CourtArt.line(
        c,
        [
          [-3, -41],
          [-3, 12],
        ],
        metal,
        3,
      );
      for (const y of [-36, -9, 10])
        CourtArt.line(
          c,
          [
            [-9, y],
            [9, y],
          ],
          "#4b5140",
          3,
        );
    } else {
      CourtArt.line(
        c,
        [
          [0, 18],
          [0, -48],
        ],
        metal,
        3,
      );
      const sway = Math.sin(t * 2) * 2;
      a.shape(
        c,
        [
          [0, -46],
          [27, -44 + sway],
          [22, -15 + sway],
          [0, -20],
        ],
        "#d8cba7",
      );
      CourtArt.text(c, "令", 12, -27, 18, "#794b36", "center", true);
    }
  },
};
