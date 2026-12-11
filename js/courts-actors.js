"use strict";

// Shared ink-edged forms. Pose is visual only: feet and collision anchors never move.
const CourtActors = {
  size(kind, player = false) {
    return ["mount", "cattle"].includes(kind)
      ? 72
      : kind === "dog"
        ? 54
        : player
          ? 62
          : 76;
  },
  shape(c, points, fill, stroke = "#10201f", width = 1.8) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  },
  oval(c, x, y, rx, ry, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fill();
  },
  draw(c, x, y, kind, color, t = 0, scale = 1, flash = false, pose = {}) {
    if (CourtAnimation.draw(c, x, y, kind, pose, t, pose.court || 1, scale))
      return;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.lineJoin = "round";
    c.lineCap = "round";
    this.oval(c, 0, 7, kind === "mount" ? 29 : 18, 6, "#020a0c70");
    const speed = Math.min(1, Math.hypot(pose.vx || 0, pose.vy || 0) / 140);
    const stride = Math.sin(pose.walkPhase ?? t * 10) * speed;
    const lean = clamp((pose.vx || 0) / 1500, -0.1, 0.1);
    c.translate(pose.recoilX || 0, pose.recoilY || 0);
    c.rotate(lean);
    const robe = flash ? "#f6e8be" : color;
    if (["mount", "dog", "cattle"].includes(kind)) {
      this.animal(c, kind, robe, stride);
      c.restore();
      return;
    }
    // Feet move with velocity, not an endless idle loop.
    for (const side of [-1, 1]) {
      this.oval(c, side * 7, 7 + stride * side * 3, 5, 3, "#172524");
    }
    c.translate(0, -Math.abs(stride) * 1.5);
    const shade = c.createLinearGradient(-18, -25, 19, 10);
    shade.addColorStop(0, robe);
    shade.addColorStop(1, flash ? "#e0cc9b" : "#314d46");
    this.shape(
      c,
      [
        [-10, -23],
        [-19, -9],
        [-14, -3],
        [-19, 6],
        [-8, 11],
        [0, 7],
        [12, 11],
        [19, 6],
        [12, -20],
      ],
      shade,
    );
    this.shape(
      c,
      [
        [-10, -20],
        [-20, -10],
        [-15, -2],
        [-8, -8],
      ],
      robe,
    );
    this.shape(
      c,
      [
        [9, -20],
        [20, -10],
        [15, -2],
        [7, -9],
      ],
      robe,
    );
    CourtArt.line(
      c,
      [
        [-6, -18],
        [4, 4],
      ],
      "#e6d8ad70",
      2,
    );
    CourtArt.line(
      c,
      [
        [-12, -1],
        [12, -1],
      ],
      "#b6a16b",
      3,
    );
    CourtArt.line(
      c,
      [
        [6, 0],
        [9, 9],
      ],
      "#d6bf81",
      2,
    );
    this.oval(c, 0, -29, 11, 12, kind === "soul" ? "#c5dccc" : "#cbb489");
    const direction = pose.headDir || "down";
    const face = direction === "left" ? -4 : direction === "right" ? 4 : 0;
    if (kind === "soul" || kind === "spirit") {
      // The protagonist has an open face and a trailing sash, never an official's hat.
      this.shape(
        c,
        [
          [-11, -29],
          [-12, -37],
          [-6, -42],
          [6, -41],
          [11, -34],
          [10, -27],
          [5, -35],
          [-4, -36],
          [-8, -28],
        ],
        "#1d3432",
      );
      CourtArt.line(
        c,
        [
          [-9, -18],
          [-16, -11 - stride * 2],
          [-23, -14 - stride * 3],
        ],
        "#86bdb0",
        4,
      );
      if (pose.player) {
        const v = DIR_VEC[direction];
        const handX = v.x * 15,
          handY = -6 + v.y * 10;
        CourtArt.line(
          c,
          [
            [face, -14],
            [handX, handY],
          ],
          "#b8d6c5",
          5,
        );
        this.oval(c, handX, handY, 4, 4, "#e8e1b4");
        if (pose.castPulse > 0) {
          c.strokeStyle = "#d9ffdf";
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(handX, handY, 5 + pose.castPulse * 28, 0, TAU);
          c.stroke();
        }
      }
    } else if (kind === "king") {
      this.shape(
        c,
        [
          [-13, -35],
          [-12, -46],
          [12, -46],
          [13, -35],
        ],
        "#182a28",
      );
      CourtArt.line(
        c,
        [
          [-25, -36],
          [25, -36],
        ],
        "#1a2725",
        4,
      );
      this.shape(
        c,
        [
          [-5, -20],
          [5, -20],
          [8, 8],
          [-7, 8],
        ],
        "#c8ab64",
      );
      for (const yy of [-16, -8, 0])
        CourtArt.line(
          c,
          [
            [-3, yy],
            [4, yy],
          ],
          "#f0d99e",
          1,
        );
      CourtArt.line(
        c,
        [
          [-3, -22],
          [0, -13],
          [3, -22],
        ],
        "#25342e",
        2,
      );
    } else if (kind === "ox") {
      this.oval(c, 0, -29, 13, 12, "#405650");
      for (const side of [-1, 1])
        this.shape(
          c,
          [
            [side * 7, -36],
            [side * 17, -46],
            [side * 15, -33],
          ],
          "#d4c195",
        );
      this.oval(c, 0, -24, 9, 6, "#a69d7c");
      this.weapon(c, "trident", pose.warning || 0);
    } else if (kind === "horse") {
      this.shape(
        c,
        [
          [-8, -24],
          [-10, -39],
          [-7, -49],
          [-2, -39],
          [5, -48],
          [10, -37],
          [9, -21],
          [0, -17],
        ],
        "#d7d0ad",
      );
      CourtArt.line(
        c,
        [
          [-5, -37],
          [-4, -25],
          [3, -22],
        ],
        "#8d9378",
        2,
      );
      for (const yy of [-18, -12, -6])
        this.shape(
          c,
          [
            [-12, yy],
            [12, yy],
            [9, yy + 6],
            [0, yy + 8],
            [-9, yy + 6],
          ],
          "#b09a62",
        );
      this.weapon(c, "trident", pose.warning || 0);
    } else if (kind === "monk") {
      this.oval(c, 0, -29, 10, 11, "#cbb489");
      CourtArt.line(
        c,
        [
          [-9, -18],
          [10, 4],
        ],
        "#e1c47e",
        5,
      );
      for (let i = 0; i < 5; i++)
        CourtArt.circle(c, -6 + i * 3, -13 + i * 2, 1.5, "#5b4532");
    } else {
      this.shape(
        c,
        [
          [-12, -34],
          [-9, -43],
          [7, -43],
          [12, -34],
        ],
        "#33463e",
      );
      CourtArt.line(
        c,
        [
          [-14, -34],
          [14, -34],
        ],
        "#a89f72",
        2,
      );
      if (["guard", "warden", "general"].includes(kind)) {
        this.shape(
          c,
          [
            [-13, -21],
            [0, -17],
            [13, -21],
            [11, -7],
            [0, -3],
            [-11, -7],
          ],
          kind === "general" ? "#b6a269" : "#697f68",
        );
        this.weapon(c, "staff", pose.warning || 0);
      } else {
        this.shape(
          c,
          [
            [9, -16],
            [20, -14],
            [17, 1],
            [7, -1],
          ],
          "#e0d1aa",
        );
        CourtArt.line(
          c,
          [
            [11, -10],
            [17, -9],
          ],
          "#665b43",
          1,
        );
      }
    }
    if (kind === "guard" && [4, 5, 6, 7, 8, 9].includes(pose.court)) {
      this.shape(
        c,
        [
          [-11, -22],
          [11, -22],
          [13, -8],
          [0, -4],
          [-12, -8],
        ],
        flash ? "#f6e8be" : "#bda97f",
      );
      this.shape(
        c,
        [
          [-12, -5],
          [12, -5],
          [9, 7],
          [-9, 7],
        ],
        "#b59b62",
      );
      for (const x of [-6, 0, 6])
        CourtArt.line(
          c,
          [
            [x, -3],
            [x + 2, 4],
          ],
          "#59472f",
          2,
        );
      this.shape(
        c,
        [
          [-11, -32],
          [-15, -42],
          [-5, -38],
          [3, -43],
          [12, -39],
          [11, -31],
          [5, -36],
          [-5, -36],
        ],
        "#1a2f2a",
      );
    }
    if (direction !== "up" && !["ox", "horse"].includes(kind)) {
      CourtArt.circle(c, face - 4, -29, 1.4, "#172826");
      CourtArt.circle(c, face + 4, -29, 1.4, "#172826");
      CourtArt.line(
        c,
        [
          [face - 2, -23],
          [face + 2, -23],
        ],
        "#59644c",
        1,
      );
    } else if (kind === "ox" || kind === "horse") {
      CourtArt.circle(c, -4, -31, 1.5, "#172826");
      CourtArt.circle(c, 4, -31, 1.5, "#172826");
    }
    c.restore();
  },
  weapon(c, type, warning) {
    c.save();
    c.translate(20, -10);
    c.rotate(-warning * 0.5);
    CourtArt.line(
      c,
      [
        [0, -35],
        [0, 22],
      ],
      "#172722",
      5,
    );
    CourtArt.line(
      c,
      [
        [0, -35],
        [0, 22],
      ],
      "#b29c70",
      2,
    );
    if (type === "trident") {
      CourtArt.line(
        c,
        [
          [-7, -40],
          [-7, -31],
          [0, -27],
          [7, -31],
          [7, -40],
        ],
        "#c9c7a3",
        2,
      );
      this.shape(
        c,
        [
          [-3, -37],
          [0, -48],
          [3, -37],
        ],
        "#e0d9b4",
      );
    } else
      this.shape(
        c,
        [
          [-4, -34],
          [4, -34],
          [4, -25],
          [-4, -25],
        ],
        "#c9b77e",
      );
    c.restore();
  },
  animal(c, kind, color, stride) {
    const mount = kind === "mount",
      ox = kind === "cattle";
    const body = mount ? 25 : ox ? 24 : 19;
    for (const [x, phase] of [
      [-15, 1],
      [-7, -1],
      [10, -1],
      [18, 1],
    ])
      CourtArt.line(
        c,
        [
          [x, -2],
          [x + stride * phase * 3, 12],
        ],
        "#566a59",
        4,
      );
    this.oval(c, 0, -8, body, 13, color);
    CourtArt.line(
      c,
      [
        [-body, -12],
        [-body - 8, -4],
        [-body - 10, -14],
      ],
      "#304b40",
      4,
    );
    if (mount) {
      CourtArt.line(
        c,
        [
          [15, -10],
          [24, -33],
        ],
        color,
        12,
      );
      this.oval(c, 29, -33, 13, 7, color);
      this.shape(
        c,
        [
          [19, -38],
          [20, -48],
          [25, -40],
        ],
        color,
      );
      this.shape(
        c,
        [
          [-10, -22],
          [11, -22],
          [10, -12],
          [-10, -12],
        ],
        "#b19a63",
      );
    } else {
      this.oval(c, 18, -15, 12, 11, color);
      this.shape(
        c,
        [
          [8, -22],
          [8, -34],
          [17, -24],
        ],
        ox ? "#d7c79b" : color,
      );
      if (ox)
        this.shape(
          c,
          [
            [21, -24],
            [30, -34],
            [29, -19],
          ],
          "#d7c79b",
        );
      this.oval(c, 25, -12, 8, 5, ox ? "#a2a47f" : "#83977d");
    }
    CourtArt.circle(c, mount ? 30 : 22, mount ? -35 : -17, 1.8, "#11221e");
  },
};
