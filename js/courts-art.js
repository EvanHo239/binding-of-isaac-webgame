"use strict";

// Original Canvas illustrations. No sprites or textures copied from the paintings.
const CourtArt = {
  text(
    c,
    text,
    x,
    y,
    size = 14,
    color = "#eadfc5",
    align = "left",
    serif = false,
  ) {
    c.fillStyle = color;
    c.font = `${size}px ${serif ? "Georgia" : "system-ui"}, serif`;
    c.textAlign = align;
    c.fillText(text, x, y);
    c.textAlign = "left";
  },
  line(c, points, color, width = 2) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
  },
  circle(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  },
  title(c, t) {
    const sky = c.createLinearGradient(0, 0, 0, 540);
    sky.addColorStop(0, "#0e2226");
    sky.addColorStop(1, "#091413");
    c.fillStyle = sky;
    c.fillRect(0, 0, 900, 540);
    this.circle(c, 655, 132, 72, "#d2c49b");
    this.circle(c, 676, 114, 64, "#14292b");
    for (let layer = 0; layer < 3; layer++) {
      c.fillStyle = ["#233b3b", "#1a302f", "#112726"][layer];
      c.beginPath();
      c.moveTo(0, 540);
      for (let x = 0; x <= 900; x += 30)
        c.lineTo(
          x,
          260 +
            layer * 70 +
            Math.sin(x * 0.008 + layer * 2) * 52 +
            Math.cos(x * 0.027 + layer) * 20,
        );
      c.lineTo(900, 540);
      c.fill();
    }
    c.fillStyle = "#122323";
    c.fillRect(520, 240, 200, 280);
    this.roof(c, 490, 237, 260, "#293c37");
    c.strokeStyle = "#a99260";
    c.lineWidth = 3;
    c.strokeRect(566, 280, 110, 250);
    c.fillStyle = "#060e0f";
    c.fillRect(570, 284, 102, 250);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i % 2 ? "#263b35" : "#35483d";
      c.fillRect(430 + i * 24, 470 - i * 8, 390 - i * 44, 10);
    }
    this.lantern(c, 535, 273, t);
    this.lantern(c, 705, 273, t);
    for (let i = 0; i < 17; i++) {
      const x = (i * 71 + Math.sin(t * 0.3 + i) * 15) % 900,
        y = 300 + ((i * 43) % 230);
      this.circle(c, x, y, 1.3, "#9fa783");
    }
  },
  roof(c, x, y, w, color = "#38453b") {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + w * 0.2, y + 7, x + w * 0.5, y - 36);
    c.quadraticCurveTo(x + w * 0.8, y + 7, x + w, y);
    c.lineTo(x + w - 16, y + 13);
    c.lineTo(x + 16, y + 13);
    c.closePath();
    c.fill();
    this.line(
      c,
      [
        [x, y],
        [x + w * 0.5, y - 24],
        [x + w, y],
      ],
      "#8c8961",
      2,
    );
    for (let i = 20; i < w; i += 22)
      this.line(
        c,
        [
          [x + i, y + 3],
          [x + i - 3, y + 10],
        ],
        "#142522",
      );
  },
  lantern(c, x, y, t) {
    const glow = c.createRadialGradient(x, y, 1, x, y, 42);
    glow.addColorStop(0, "#d69d4438");
    glow.addColorStop(1, "#d69d4400");
    c.fillStyle = glow;
    c.fillRect(x - 42, y - 42, 84, 84);
    this.line(
      c,
      [
        [x, y - 28],
        [x, y - 13],
      ],
      "#827653",
    );
    c.fillStyle = "#9d4431";
    c.fillRect(x - 9, y - 13, 18, 25);
    c.fillStyle = "#e2b768";
    c.fillRect(x - 4, y - 11, 8, 21);
    this.line(
      c,
      [
        [x - 10, y - 13],
        [x + 10, y - 13],
      ],
      "#c6ac70",
    );
    this.line(
      c,
      [
        [x, y + 12],
        [x + Math.sin(t) * 2, y + 21],
      ],
      "#be8952",
    );
  },
  room(c, g) {
    const court = g.court,
      r = g.room,
      ink = court.color;
    CourtBackdrop.draw(c, g);
    for (const p of r.props) {
      if (court.id === 5) {
        CourtScenery.bladeRoot(c, p);
        continue;
      }
      this.circle(c, p.x + 3, p.y + 7, p.r + 2, "#07131288");
      c.fillStyle = "#566264";
      c.beginPath();
      c.moveTo(p.x - p.r, p.y + 12);
      c.lineTo(p.x - 8, p.y - p.r);
      c.lineTo(p.x + 4, p.y + 2);
      c.lineTo(p.x + 23, p.y - 24);
      c.lineTo(p.x + p.r, p.y + 20);
      c.closePath();
      c.fill();
      this.line(
        c,
        [
          [p.x - 8, p.y - p.r],
          [p.x - 4, p.y + 20],
        ],
        "#cbd0bc",
        2,
      );
    }
    for (const [dir, door] of Object.entries(r.doors)) {
      const pos = {
        up: [450, 60],
        down: [450, 480],
        left: [60, 270],
        right: [840, 270],
      }[dir];
      c.save();
      c.translate(...pos);
      if (dir === "left" || dir === "right") c.rotate(Math.PI / 2);
      c.fillStyle = door.open ? "#b6b98a12" : "#29342f";
      c.fillRect(-42, -16, 84, 32);
      const special = {
        treasure: ["◆", "#efd087"],
        shop: ["$", "#a7d39c"],
      }[door.to.kind];
      this.line(
        c,
        [
          [-43, -17],
          [43, -17],
        ],
        door.open ? special?.[1] || "#baac75" : "#796e53",
        3,
      );
      if (!door.open)
        for (let x = -32; x <= 32; x += 16)
          this.line(
            c,
            [
              [x, -13],
              [x, 13],
            ],
            "#85724f",
            3,
          );
      else if (special) {
        if (dir === "left" || dir === "right") c.rotate(-Math.PI / 2);
        this.text(c, special[0], 0, 6, 17, special[1], "center");
      } else
        this.line(
          c,
          [
            [-9, 2],
            [0, -5],
            [9, 2],
          ],
          "#c8bc8a",
          2,
        );
      c.restore();
      if (door.open) {
        const [x, y] = pos;
        const glow = c.createRadialGradient(x, y, 2, x, y, 42);
        glow.addColorStop(0, "#d9ce8e24");
        glow.addColorStop(1, "#d9ce8e00");
        c.fillStyle = glow;
        c.fillRect(x - 42, y - 42, 84, 84);
      }
    }
    if (r.interactive || r.resolution === "peaceful") CourtTableaux.draw(c, g);
    CourtProceedingsArt.draw(c, g);
    if (g.story.canExitHere()) {
      c.fillStyle = "#a8cdb51a";
      c.fillRect(406, 391, 88, 55);
      c.strokeStyle = "#9fc0a6";
      c.lineWidth = 1;
      c.strokeRect(411, 396, 78, 45);
      this.text(c, "ONWARD", 450, 419, 10, "#cbd7b8", "center");
      this.line(
        c,
        [
          [443, 429],
          [450, 435],
          [457, 429],
        ],
        "#cbd7b8",
      );
    }
  },
  motif(c, m, x, y, color, t) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 3;
    if (m === "scales") {
      this.line(
        c,
        [
          [-10, 62],
          [-10, -34],
        ],
        color,
        5,
      );
      this.line(
        c,
        [
          [-90, -12],
          [98, -24],
        ],
        color,
        4,
      );
      for (let x = -75; x < 85; x += 13)
        this.line(
          c,
          [
            [x, -13],
            [x, -6],
          ],
          color,
          1,
        );
      for (const [x, y] of [
        [-64, 40],
        [72, 14],
      ]) {
        this.line(
          c,
          [
            [x, -16],
            [x, y],
          ],
          color,
          2,
        );
        CourtActors.shape(
          c,
          [
            [x - 15, y],
            [x + 15, y],
            [x + 20, y + 15],
            [x - 20, y + 15],
          ],
          color,
        );
      }
    } else if (m === "mirror") {
      c.beginPath();
      c.ellipse(0, 12, 40, 48, 0, 0, TAU);
      c.stroke();
      c.fillStyle = "#adc5ad35";
      c.fill();
      this.line(
        c,
        [
          [-49, 64],
          [49, 64],
        ],
        color,
        5,
      );
    } else if (m === "records") {
      for (let a = -2; a <= 2; a++) {
        c.fillStyle = a % 2 ? "#968265" : "#5a6c61";
        c.fillRect(a * 35 - 13, -15, 27, 65);
        this.line(
          c,
          [
            [a * 35 - 8, -5],
            [a * 35 + 8, -5],
          ],
          "#c7b68c",
        );
      }
    } else if (m === "gates" || m === "banners") {
      for (const a of [-75, 75]) {
        this.line(
          c,
          [
            [a, -25],
            [a, 65],
          ],
          color,
          4,
        );
        c.fillStyle = m === "banners" ? "#934d3e" : "#617969";
        c.fillRect(a, -24, 44, 42);
        this.text(
          c,
          m === "banners" ? "令" : "門",
          a + 22,
          5,
          22,
          "#d6c6a0",
          "center",
          true,
        );
      }
    } else if (m === "hammer") {
      this.line(
        c,
        [
          [-90, 47],
          [0, 47],
          [0, -20],
          [80, -20],
        ],
        color,
        5,
      );
      c.fillRect(45, -21, 55, 27);
      this.line(
        c,
        [
          [70, 8],
          [70, 45],
        ],
        color,
        3,
      );
      c.fillRect(47, 45, 48, 12);
    } else if (m === "pestle") {
      c.beginPath();
      c.ellipse(0, 35, 60, 17, 0, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(0, 28, 50, 0, Math.PI);
      c.stroke();
      c.save();
      c.rotate(0.25);
      c.fillRect(-9, -38, 18, 72);
      c.restore();
    } else if (m === "cauldron") {
      c.beginPath();
      c.arc(0, 8, 58, 0, Math.PI);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 8, 58, 15, 0, 0, TAU);
      c.stroke();
      for (const a of [-30, 30])
        this.line(
          c,
          [
            [a, 51],
            [a * 1.4, 66],
          ],
          color,
          5,
        );
      for (let i = -1; i <= 1; i++)
        this.line(
          c,
          [
            [i * 28, 0],
            [i * 28 + Math.sin(t + i) * 7, -20],
            [i * 28, -35],
          ],
          color,
          2,
        );
    } else if (m === "pillars") {
      for (const a of [-70, 0, 70]) {
        c.fillStyle = "#a26345";
        c.fillRect(a - 12, -28, 24, 85);
        this.line(
          c,
          [
            [a - 5, -24],
            [a - 5, 50],
          ],
          color,
          3,
        );
      }
    } else if (m === "blades") {
      for (let a = -2; a <= 2; a++)
        this.line(
          c,
          [
            [a * 28, 60],
            [a * 40, -25],
          ],
          color,
          5,
        );
    }
    c.restore();
  },
  strike(c, h, reducedMotion = false) {
    const x = h.x + h.w / 2,
      y = h.y + h.h / 2;
    const active = h.t >= h.warn,
      lift = active || reducedMotion ? 0 : 34 * (1 - h.t / h.warn);
    c.save();
    c.globalAlpha = active ? 0.95 : 0.65;
    if (h.kind === "blade") {
      const vertical = h.h > h.w;
      const count = Math.max(2, Math.floor((vertical ? h.h : h.w) / 42));
      for (let i = 0; i < count; i++) {
        const bx = vertical ? x : h.x + ((i + 0.5) * h.w) / count;
        const by = vertical ? h.y + ((i + 0.5) * h.h) / count : y;
        CourtActors.shape(
          c,
          [
            [bx - 7, by + 9],
            [bx + 7, by + 9],
            [bx + 2, by - (active ? 17 : 4)],
          ],
          active ? "#eee0b2" : "#aaa984",
        );
      }
    } else if (h.kind === "crush") {
      c.fillStyle = active ? "#b7a67e" : "#6d7561";
      c.fillRect(h.x + 10, y - 8, h.w - 20, 17);
      for (let i = 0; i < 4; i++)
        CourtActors.oval(
          c,
          h.x + 25 + (i * (h.w - 50)) / 3,
          y - 11,
          12,
          8,
          "#949d7d",
        );
    } else if (h.kind === "charge" || h.kind === "sweep") {
      const horizontal = h.w > h.h;
      const points = horizontal
        ? [
            [h.x + 14, y],
            [h.x + h.w - 14, y],
          ]
        : [
            [x, h.y + 18],
            [x, h.y + h.h - 14],
          ];
      this.line(c, points, active ? "#f5d6a1" : "#d4c18b", active ? 5 : 2);
    } else if (["weight", "hammer", "pestle"].includes(h.kind)) {
      this.line(
        c,
        [
          [x, h.y - 15],
          [x, y - 18 - lift],
        ],
        "#b4ad83",
        2,
      );
      c.fillStyle = h.kind === "pestle" ? "#9f9c79" : "#83917c";
      c.fillRect(x - 20, y - 24 - lift, 40, 24);
      c.fillStyle = "#c7c19a";
      c.fillRect(x - 20, y - 24 - lift, 40, 4);
      if (active)
        this.line(
          c,
          [
            [x - 32, y + 8],
            [x - 16, y + 2],
            [x + 16, y + 2],
            [x + 32, y + 8],
          ],
          "#e2c28a",
          3,
        );
    } else if (h.kind === "heat") {
      c.fillStyle = active ? "#d78c4a" : "#866548";
      c.fillRect(x - 12, h.y + 14, 24, h.h - 28);
      this.line(
        c,
        [
          [x - 5, h.y + 19],
          [x - 5, h.y + h.h - 19],
        ],
        "#e8c890",
        3,
      );
    } else if (h.kind === "spill") {
      c.strokeStyle = active ? "#cc8f52" : "#aaa978";
      c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(x, y, 20 + i * 15, 10 + i * 9, 0, 0, TAU);
        c.stroke();
      }
    } else if (h.kind === "gate") {
      this.line(
        c,
        [
          [x, h.y + 12],
          [x, h.y + 80],
        ],
        "#c9b787",
        3,
      );
      c.fillStyle = "#9e5f42";
      c.fillRect(x, h.y + 12, 24, 35);
      this.text(c, "令", x + 12, h.y + 37, 17, "#e4cca0", "center", true);
    }
    c.restore();
  },
};
