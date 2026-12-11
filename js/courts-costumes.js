"use strict";

// Game adaptations of the selected A-series figures; judges remain noncombatants.
const COURT_BOSS_COSTUMES = [
  {
    robe: "#283e60",
    lower: "#b84835",
    trim: "#ead8ab",
    hat: "cap",
    badge: true,
    tool: 1,
  },
  {
    bare: true,
    skin: "#c48f72",
    lower: "#947052",
    scarf: "#b47b54",
    hair: "swept",
    tool: 2,
  },
  {
    robe: "#ad4938",
    lower: "#345a46",
    trim: "#e3c990",
    hat: "headband",
    tool: 3,
  },
  {
    robe: "#b95940",
    lower: "#345b46",
    trim: "#e9d7a4",
    hat: "ochre",
    badge: true,
    long: true,
    tool: 4,
  },
  {
    bare: true,
    skin: "#c69b79",
    lower: "#9c4434",
    tiger: true,
    hair: "swept",
    tool: 5,
  },
  { bare: true, skin: "#c5a080", lower: "#aa4c3e", hat: "headband", tool: 6 },
  {
    robe: "#944b32",
    lower: "#bd4935",
    trim: "#e4d9b1",
    armor: true,
    head: "bird",
    tool: 7,
  },
  { bare: true, skin: "#c09c74", lower: "#686a46", hair: "knot", tool: 8 },
  {
    bare: true,
    skin: "#b88765",
    lower: "#b45638",
    tiger: true,
    hair: "knot",
    tool: 9,
  },
  {
    robe: "#243f59",
    lower: "#374a53",
    trim: "#d8d3ae",
    hat: "official",
    long: true,
    badge: true,
    tool: 10,
  },
];

const CourtCostumes = {
  frames: new Map(),
  profile(kind, court, player) {
    if (kind === "boss") return COURT_BOSS_COSTUMES[court - 1];
    if (player)
      return {
        robe: "#d1d6bd",
        lower: "#647d75",
        trim: "#87a69c",
        long: true,
        hair: "knot",
        skin: "#c5cdb8",
      };
    if (kind === "king")
      return {
        robe: "#9d3e31",
        lower: "#63372d",
        trim: "#d5b06a",
        hat: "crown",
        long: true,
        beard: true,
        badge: true,
      };
    if (kind === "clerk")
      return {
        robe: "#526f73",
        lower: "#314952",
        trim: "#c6c8af",
        hat: "official",
        long: true,
        beard: true,
      };
    if (kind === "monk")
      return {
        robe: "#bd8d45",
        lower: "#8e593b",
        trim: "#e7c38b",
        long: true,
        beads: true,
      };
    if (kind === "general")
      return {
        robe: "#465c4c",
        lower: "#894331",
        trim: "#d7b969",
        armor: true,
        hat: "official",
        beard: true,
      };
    if (kind === "horse" || kind === "ox")
      return {
        robe: "#995036",
        lower: "#a84b36",
        trim: "#e0d6ab",
        armor: true,
        head: kind,
        tool: 5,
      };
    if (["guard", "warden"].includes(kind))
      return {
        robe: "#3c5660",
        lower: "#8b493a",
        trim: "#c2ab76",
        hat: "cap",
        tool: 1,
      };
    return {
      robe: kind === "spirit" ? "#6a8270" : "#a3a58b",
      lower: "#6e7567",
      trim: "#bcc0a5",
      long: true,
      hair: "knot",
      skin: "#b2b79a",
    };
  },
  polygon(c, points, fill) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = "#20282b";
    c.stroke();
  },
  draw(c, x, y, kind, pose, time, court, scale) {
    const frame = CourtAnimation.frame(pose, time);
    const body = CourtAnimation.sheets[`body/${frame.animation}`];
    if (
      !body ||
      (frame.animation === "hurt" && !CourtAnimation.sheets["body/idle"])
    )
      return false;
    const profile = this.profile(kind, court, pose.player);
    const key = `${kind}/${kind === "boss" ? court : 0}/${!!pose.player}/${frame.animation}/${frame.frame}/${frame.row}`;
    if (!this.frames.has(key)) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const paint = canvas.getContext("2d");
      paint.imageSmoothingEnabled = false;
      paint.translate(64, 80);
      // Real LPC limb frames remain beneath the source-specific clothing and heads.
      if (frame.animation === "hurt") {
        paint.translate(0, -4);
        paint.rotate((Math.min(frame.frame / 5, 1) * Math.PI) / 2);
      }
      const walking = frame.animation === "walk";
      const stride = walking
        ? [0, 1, 2, 1, 0, -1, -2, -1][(frame.frame - 1) % 8]
        : 0;
      const lift = walking && frame.frame % 2 === 0 ? -1 : 0;
      const sideView = frame.row === 1 || frame.row === 3;
      const facing = frame.row === 1 ? -1 : 1;
      const back = frame.row === 0 && frame.animation !== "hurt";
      const sampled =
        frame.animation === "hurt" ? CourtAnimation.sheets["body/idle"] : body;
      paint.drawImage(
        sampled,
        (frame.animation === "hurt" ? 0 : frame.frame) * 64,
        (frame.animation === "hurt" ? 2 : frame.row) * 64,
        64,
        64,
        -32,
        -56,
        64,
        64,
      );
      paint.translate(0, lift);
      this.clothes(paint, profile, frame, stride, sideView, back);
      this.head(paint, profile, sideView, facing, back);
      if (profile.tool)
        this.tool(paint, profile.tool, frame, sideView ? facing : 1);
      if (pose.player) {
        paint.fillStyle = "#b6ddd0";
        paint.fillRect(-3, -19, 6, 5);
      }
      this.frames.set(key, canvas);
    }
    const metrics = this.metrics(kind, pose.player);
    const size = metrics.scale * scale;
    // Combat coordinates lie in the torso, rather than below the feet. This keeps
    // heads inside the arena at its north wall and aligns incoming shots with bodies.
    const anchorY = metrics.anchorY * size;
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(
      Math.round(x + (pose.recoilX || 0)),
      Math.round(y + (pose.recoilY || 0)),
    );
    CourtActors.oval(
      c,
      0,
      anchorY + 4,
      kind === "boss" ? 24 : 14,
      5,
      "#07131780",
    );
    if (pose.flash) c.filter = "brightness(1.5)";
    c.drawImage(
      this.frames.get(key),
      -64 * size,
      -80 * size + anchorY,
      128 * size,
      128 * size,
    );
    c.restore();
    return true;
  },
  metrics(kind, player) {
    if (kind === "boss") return { scale: 1.55, anchorY: 17 };
    if (["guard", "warden", "horse", "ox"].includes(kind))
      return { scale: 1.2, anchorY: 18 };
    if (player || ["spirit", "soul"].includes(kind))
      return { scale: 1.25, anchorY: 15 };
    return { scale: 1.5, anchorY: 15 };
  },
  clothes(c, p, frame, stride, side, back) {
    const width = side ? 8 : p.long ? 12 : 11;
    // Split hems and trouser legs follow the eight-frame walk cycle.
    this.polygon(
      c,
      [
        [-width, -14],
        [width, -14],
        [width + 1, 1 + stride],
        [2, 2 + stride],
        [0, -6],
        [-2, 2 - stride],
        [-width - 1, 1 - stride],
      ],
      p.lower,
    );
    c.fillStyle = "#272c2d";
    c.fillRect(-width - 1, 1 - stride, width, 3);
    c.fillRect(3, 1 + stride, width - 2, 3);
    if (!p.bare) {
      const hem = p.long ? 1 : -10;
      this.polygon(
        c,
        [
          [-width, -26],
          [width, -26],
          [width + 3, hem],
          [3, hem + 1],
          [0, hem - 3],
          [-3, hem + 1],
          [-width - 3, hem],
        ],
        p.robe,
      );
      const raised = ["spellcast", "slash"].includes(frame.animation)
        ? Math.min(frame.frame, 4) * 2
        : 0;
      for (const arm of [-1, 1]) {
        const swing = arm * stride - (arm === 1 ? raised : 0);
        this.polygon(
          c,
          [
            [arm * width, -25],
            [arm * (width + 6), -22 + swing],
            [arm * (width + 7), -12 + swing],
            [arm * (width - 1), -13],
          ],
          p.robe,
        );
        c.fillStyle = p.trim || "#beaa7d";
        c.fillRect(arm < 0 ? -width - 6 : width + 2, -15 + swing, 5, 3);
      }
      // A dark side fold, inset hem and collar keep the robe readable at gameplay scale.
      c.fillStyle = "#13292d45";
      c.fillRect(-width + 1, -22, 3, hem + 21);
      c.fillStyle = p.trim || "#bda879";
      c.fillRect(-width + 2, hem - 2, width * 2 - 4, 1);
      if (p.long) {
        c.fillStyle = "#17252b55";
        for (const x of [-6, 5]) c.fillRect(x, -8, 1, 8);
      }
      if (!back) {
        this.polygon(
          c,
          [
            [-6, -27],
            [0, -20],
            [6, -27],
            [4, -21],
            [0, -17],
            [-4, -21],
          ],
          p.trim || "#cfbf99",
        );
        c.fillStyle = "#20302d70";
        c.fillRect(1, -18, 2, hem + 15);
      }
    } else if (!back) {
      this.polygon(
        c,
        [
          [-8, -26],
          [7, -26],
          [9, -20],
          [6, -13],
          [-6, -13],
          [-9, -20],
        ],
        p.skin || "#c4a080",
      );
      c.fillStyle = "#956d50";
      c.fillRect(-6, -22, 4, 1);
      c.fillRect(2, -22, 4, 1);
      c.fillRect(0, -18, 1, 4);
    }
    c.fillStyle = p.trim || "#d6c69c";
    c.fillRect(-width, -12, width * 2, 3);
    if (p.armor) {
      this.polygon(
        c,
        [
          [-width, -25],
          [width, -25],
          [width + 2, -10],
          [0, -6],
          [-width - 2, -10],
        ],
        "#a67b3f",
      );
      for (let row = 0; row < 4; row++)
        for (let col = -2; col <= 2; col++) {
          c.fillStyle = (row + col) % 2 ? "#d2a660" : "#77532d";
          c.fillRect(col * 4 + (row % 2), -24 + row * 4, 3, 3);
        }
      c.fillStyle = "#37624c";
      c.fillRect(-width - 2, -13, width * 2 + 4, 3);
    }
    if (p.badge && !back) {
      c.fillStyle = "#d9cea6";
      c.fillRect(-5, -22, 10, 8);
      c.fillStyle = p.robe;
      c.fillRect(-3, -20, 6, 4);
      c.fillStyle = "#d9cea6";
      c.fillRect(-1, -21, 2, 6);
      c.fillRect(-4, -19, 8, 1);
    }
    if (p.tiger) {
      this.polygon(
        c,
        [
          [-11, -14],
          [11, -14],
          [14, -3],
          [5, -5],
          [0, 1],
          [-6, -5],
          [-13, -3],
        ],
        "#bd8a43",
      );
      c.fillStyle = "#493a2c";
      for (const x of [-9, -4, 3, 8]) {
        c.fillRect(x, -12, 2, 6);
        c.fillRect(x + 1, -7, 3, 2);
      }
    }
    if (p.scarf) {
      this.polygon(
        c,
        [
          [-9, -28],
          [7, -27],
          [6, -22],
          [-4, -24],
          [-10, -13],
          [-13, -14],
        ],
        p.scarf,
      );
    }
    if (p.beads && !back) {
      c.fillStyle = "#614b35";
      for (const [x, y] of [
        [-6, -24],
        [-6, -20],
        [-4, -16],
        [0, -15],
        [4, -16],
        [6, -20],
        [6, -24],
      ])
        c.fillRect(x, y, 2, 2);
    }
  },
  head(c, p, side, facing, back) {
    c.save();
    c.translate(0, -33);
    if (side) c.scale(facing, 1);
    const skin = p.skin || "#c4a080";
    if (p.head === "horse" || p.head === "ox" || p.head === "bird") {
      this.animalHead(c, p.head, side, back);
      c.restore();
      return;
    }
    this.polygon(
      c,
      [
        [-6, -7],
        [4, -8],
        [7, -4],
        [7, 4],
        [3, 8],
        [-4, 7],
        [-7, 3],
        [-7, -4],
      ],
      skin,
    );
    c.fillStyle = "#e1b98c";
    c.fillRect(-4, -5, 6, 2);
    if (!back) {
      c.fillStyle = "#26302c";
      if (side) {
        c.fillRect(3, -1, 3, 1);
        c.fillRect(6, 1, 2, 2);
        c.fillRect(3, 5, 3, 1);
      } else {
        c.fillRect(-5, -2, 4, 1);
        c.fillRect(2, -2, 4, 1);
        c.fillRect(-3, 0, 1, 2);
        c.fillRect(3, 0, 1, 2);
        c.fillRect(-2, 5, 4, 1);
        if (p.tool) {
          c.fillRect(-5, -3, 2, 1);
          c.fillRect(4, -3, 2, 1);
          c.fillRect(-3, 4, 2, 1);
          c.fillRect(2, 4, 2, 1);
        }
      }
    }
    if (p.hair) {
      c.fillStyle = "#252a29";
      c.fillRect(-6, -8, 11, 3);
      c.fillRect(-7, -5, 2, 5);
      if (p.hair === "knot") {
        c.fillRect(-2, -12, 5, 5);
        c.fillStyle = "#a58a60";
        c.fillRect(-2, -8, 5, 1);
      } else
        this.polygon(
          c,
          [
            [-7, -5],
            [-9, -9],
            [-8, -14],
            [-5, -10],
            [-3, -11],
            [0, -7],
            [5, -12],
            [8, -14],
            [7, -7],
            [4, -5],
          ],
          "#242a29",
        );
      if (back) {
        c.fillStyle = "#252a29";
        c.fillRect(-6, -6, 11, 10);
      }
    }
    if (p.beard && !back) {
      this.polygon(
        c,
        [
          [-5, 5],
          [0, 7],
          [5, 5],
          [4, 13],
          [0, 20],
          [-3, 12],
        ],
        "#30302b",
      );
      c.fillStyle = "#767365";
      c.fillRect(0, 9, 1, 8);
    }
    if (p.hat === "headband") {
      c.fillStyle = "#dfd4ad";
      c.fillRect(-7, -6, 14, 3);
      c.fillRect(-10, -3, 3, 9);
    }
    if (["cap", "ochre"].includes(p.hat)) {
      this.polygon(
        c,
        [
          [-9, -5],
          [-7, -11],
          [-2, -13],
          [5, -11],
          [9, -5],
        ],
        "#c4964e",
      );
      c.fillStyle = "#ead2a0";
      c.fillRect(-8, -6, 17, 2);
      c.fillRect(-1, -10, 2, 2);
    }
    if (["official", "crown"].includes(p.hat)) {
      this.polygon(
        c,
        [
          [-8, -5],
          [-7, -13],
          [6, -13],
          [8, -5],
        ],
        "#202d32",
      );
      c.fillStyle = "#ac945b";
      c.fillRect(-8, -5, 17, 2);
      if (!side) {
        c.fillStyle = "#253239";
        c.fillRect(-18, -8, 11, 3);
        c.fillRect(7, -8, 11, 3);
      }
      if (p.hat === "crown") {
        c.fillStyle = "#b69555";
        c.fillRect(-12, -15, 25, 3);
        if (!back)
          for (let x = -9; x <= 9; x += 3) {
            c.fillRect(x, -12, 1, 6);
            c.fillRect(x, -6, 1, 1);
          }
      }
    }
    c.restore();
  },
  animalHead(c, kind, side, back) {
    if (kind === "bird") {
      for (let i = -3; i <= 3; i++)
        this.polygon(
          c,
          [
            [i * 3, -1],
            [i * 4 + 2, 13],
            [i * 3 - 2, 9],
          ],
          "#ba4a36",
        );
      this.polygon(
        c,
        [
          [-7, -10],
          [2, -12],
          [8, -7],
          [8, 3],
          [2, 7],
          [-7, 4],
          [-10, -3],
        ],
        "#bc8a46",
      );
      if (!back)
        this.polygon(
          c,
          side
            ? [
                [6, -5],
                [21, 0],
                [7, 3],
              ]
            : [
                [-3, 0],
                [0, 12],
                [4, 0],
              ],
          "#e0b25a",
        );
    } else if (kind === "horse") {
      this.polygon(
        c,
        [
          [-8, -9],
          [-6, -18],
          [-1, -12],
          [3, -18],
          [7, -10],
          [6, -4],
          [12, 2],
          [11, 8],
          [4, 9],
          [-5, 4],
          [-8, -3],
        ],
        "#d6d3b5",
      );
      c.fillStyle = "#44423b";
      c.fillRect(-8, -9, 3, 17);
      c.fillRect(6, 6, 4, 2);
    } else {
      this.polygon(
        c,
        [
          [-10, -6],
          [-8, -12],
          [-4, -9],
          [5, -9],
          [10, -6],
          [10, 4],
          [5, 9],
          [-6, 8],
          [-11, 2],
        ],
        "#5f6858",
      );
      this.polygon(
        c,
        [
          [-8, -8],
          [-14, -16],
          [-13, -5],
          [-7, -3],
        ],
        "#ded3ac",
      );
      this.polygon(
        c,
        [
          [7, -8],
          [14, -16],
          [13, -5],
          [7, -3],
        ],
        "#ded3ac",
      );
      c.fillStyle = "#a59c77";
      c.fillRect(-6, 3, 13, 5);
    }
    if (!back) {
      c.fillStyle = "#f1e0ab";
      c.fillRect(side ? 3 : -5, -4, 4, 3);
      c.fillStyle = "#242c2b";
      c.fillRect(side ? 5 : -4, -3, 2, 2);
      if (!side) {
        c.fillStyle = "#f1e0ab";
        c.fillRect(3, -4, 4, 3);
        c.fillStyle = "#242c2b";
        c.fillRect(4, -3, 2, 2);
      }
    }
  },
  tool(c, court, frame, facing) {
    c.save();
    c.translate(facing * 23, -18);
    c.scale(0.75, 0.75);
    const attack = frame.animation === "slash";
    c.rotate(attack ? (frame.frame < 3 ? -0.5 : 0.65) * facing : 0.15 * facing);
    c.fillStyle = "#6c4b30";
    c.fillRect(-1, -26, 3, 40);
    c.fillStyle = "#d4c59c";
    if (court === 2) {
      c.fillStyle = "#b69a5b";
      c.fillRect(-6, -26, 13, 8);
      for (const x of [-6, 0, 6]) {
        c.fillRect(x, -29, 2, 4);
        c.fillRect(x, -19, 2, 4);
      }
    } else if (court === 3 || court === 5) {
      this.polygon(
        c,
        [
          [-2, -31],
          [3, -37],
          [4, -16],
          [-2, -14],
        ],
        "#d7d4b5",
      );
      if (court === 5)
        for (const x of [-6, 6]) {
          c.fillRect(x, -31, 2, 13);
          c.fillRect(Math.min(0, x), -19, 8, 2);
        }
    } else if (court === 4) {
      c.fillStyle = "#c3a365";
      c.fillRect(-20, -22, 32, 3);
      c.fillRect(-17, -20, 1, 16);
      c.fillStyle = "#716c55";
      c.fillRect(-21, -4, 9, 6);
      c.fillStyle = "#efe0b2";
      for (let x = -10; x < 11; x += 4) c.fillRect(x, -22, 1, 2);
    } else if (court === 6) {
      c.fillStyle = "#8d7459";
      c.fillRect(-9, -28, 19, 12);
      c.fillStyle = "#b7a485";
      c.fillRect(-8, -27, 17, 3);
    } else if (court === 8) {
      c.fillStyle = "#b29565";
      c.fillRect(-3, -31, 7, 43);
      c.fillStyle = "#766045";
      c.fillRect(3, -31, 2, 43);
    } else if (court === 9) {
      this.polygon(
        c,
        [
          [-2, -17],
          [-13, -22],
          [-12, -32],
          [-3, -38],
          [7, -35],
          [13, -28],
          [9, -20],
        ],
        "#7c9c54",
      );
      c.strokeStyle = "#b1bc76";
      for (const x of [-10, -4, 3, 10]) {
        c.beginPath();
        c.moveTo(0, -18);
        c.lineTo(x, -30);
        c.stroke();
      }
    } else if (court === 10 || court === 1) {
      c.fillStyle = "#dbcca3";
      c.fillRect(2, -29, court === 10 ? 17 : 11, court === 10 ? 24 : 16);
      c.fillStyle = "#6a5741";
      for (let y = -25; y < -10; y += 4)
        c.fillRect(5, y, court === 10 ? 9 : 5, 1);
    }
    c.restore();
  },
};
