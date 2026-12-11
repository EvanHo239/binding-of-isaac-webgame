"use strict";

// Painted architecture is scenery; only room.props creates physical obstructions.
const CourtScenery = {
  panel(c, n, ink) {
    const a = CourtActors;
    if (n === 1) {
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(0, 0, 22, 32, 0, 0, TAU);
      c.stroke();
      a.oval(c, 0, 0, 18, 28, "#a9c3b518");
      CourtArt.line(
        c,
        [
          [-23, 44],
          [23, 44],
        ],
        ink,
        4,
      );
    } else if (n === 2) {
      for (let y = -36; y <= 38; y += 18) {
        CourtArt.line(
          c,
          [
            [-24, y + 12],
            [24, y + 12],
          ],
          "#8d7960",
          3,
        );
        for (let x = -18; x < 24; x += 9) {
          c.fillStyle = (x + y) % 3 ? "#9a9273" : "#665c55";
          c.fillRect(x, y, 6, 12);
          CourtArt.line(
            c,
            [
              [x + 2, y + 3],
              [x + 4, y + 3],
            ],
            "#e1d1a1",
            1,
          );
        }
      }
    } else if (n === 3 || n === 10) {
      a.shape(
        c,
        [
          [-27, 49],
          [-27, -29],
          [-19, -42],
          [19, -42],
          [27, -29],
          [27, 49],
        ],
        n === 3 ? "#9c5945" : "#b5b18d",
      );
      c.fillStyle = "#1a302d";
      c.fillRect(-19, -26, 38, 75);
      CourtArt.line(
        c,
        [
          [0, -24],
          [0, 48],
        ],
        ink,
        2,
      );
      for (const x of [-13, 8])
        for (const y of [-10, 8, 26]) CourtArt.circle(c, x, y, 1.5, "#baaa73");
      if (n === 10)
        for (const x of [-17, 17]) {
          c.fillStyle = "#d0be92";
          c.fillRect(x - 3, -29, 6, 25);
        }
    } else if (n === 4) {
      CourtArt.line(
        c,
        [
          [-28, -24],
          [29, -28],
        ],
        "#ac9b66",
        4,
      );
      for (const [x, y] of [
        [-19, 24],
        [18, 3],
      ]) {
        CourtArt.line(
          c,
          [
            [x, -25],
            [x, y],
          ],
          ink,
          1,
        );
        a.shape(
          c,
          [
            [x - 8, y],
            [x + 8, y],
            [x + 11, y + 12],
            [x - 11, y + 12],
          ],
          "#9c9671",
        );
      }
      for (const x of [-18, 13]) {
        a.oval(c, x, 46, 11, 7, "#877b56");
        a.oval(c, x, 42, 10, 4, "#b6a47c");
      }
    } else if (n === 5) {
      CourtArt.line(
        c,
        [
          [0, 52],
          [-3, -30],
        ],
        "#805749",
        7,
      );
      for (const [x, y] of [
        [-22, -8],
        [21, -25],
        [-16, -38],
      ]) {
        CourtArt.line(
          c,
          [
            [0, y + 20],
            [x, y],
          ],
          "#805749",
          5,
        );
        a.shape(
          c,
          [
            [x - 4, y],
            [x + 4, y],
            [x, y - 19],
          ],
          "#d6d0ac",
        );
      }
    } else if (n === 6) {
      CourtArt.line(
        c,
        [
          [-28, 24],
          [27, -5],
        ],
        "#965b47",
        6,
      );
      CourtArt.line(
        c,
        [
          [0, 12],
          [0, 50],
        ],
        "#896b4d",
        6,
      );
      c.fillStyle = "#9d9b78";
      c.fillRect(15, -8, 14, 22);
      CourtArt.line(
        c,
        [
          [-26, 49],
          [28, 49],
        ],
        ink,
        3,
      );
    } else if (n === 7) {
      c.strokeStyle = "#b0a06b";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 10, 26, 0, Math.PI);
      c.stroke();
      a.oval(c, 0, 10, 26, 8, "#867b51");
      a.oval(c, 0, 8, 21, 4, "#273e36");
      for (const x of [-17, 17])
        CourtArt.line(
          c,
          [
            [x, 30],
            [x, 45],
          ],
          ink,
          4,
        );
      for (const x of [-12, 0, 12])
        CourtArt.line(
          c,
          [
            [x, -3],
            [x + 4, -15],
            [x, -26],
          ],
          "#9b9c7d",
          1,
        );
    } else if (n === 8) {
      a.shape(
        c,
        [
          [-26, 19],
          [26, 19],
          [20, 48],
          [-20, 48],
        ],
        "#8e9479",
      );
      a.oval(c, 0, 19, 26, 8, "#b4b598");
      a.oval(c, 0, 19, 20, 5, "#415747");
      CourtArt.line(
        c,
        [
          [-5, -39],
          [4, 20],
        ],
        "#7d6147",
        10,
      );
      CourtArt.line(
        c,
        [
          [-8, -38],
          [-1, 17],
        ],
        "#b29c72",
        2,
      );
    } else if (n === 9) {
      c.fillStyle = "#9d684c";
      c.fillRect(-9, -38, 18, 71);
      CourtArt.line(
        c,
        [
          [-4, -35],
          [-4, 30],
        ],
        "#c89963",
        3,
      );
      a.shape(
        c,
        [
          [-18, 33],
          [18, 33],
          [23, 49],
          [-23, 49],
        ],
        "#644c3c",
      );
      c.fillStyle = "#b7753f";
      c.fillRect(-7, 37, 14, 8);
    }
  },
  bladeRoot(c, prop) {
    const radius = prop.collisionRadius ?? prop.r;
    c.save();
    c.translate(prop.x, prop.y);
    // The edged stone plinth shows the exact circular footprint used by collision.
    CourtArt.circle(c, 0, 0, radius, "#172024");
    c.strokeStyle = "#a39672";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, radius, 0, TAU);
    c.stroke();
    CourtActors.shape(
      c,
      [
        [-20, 4],
        [-12, -15],
        [-5, -9],
        [4, -22],
        [13, -9],
        [21, 6],
        [8, 16],
        [-13, 15],
      ],
      "#574438",
    );
    for (const [x, y] of [
      [-12, -6],
      [1, -16],
      [13, -2],
    ]) {
      CourtActors.shape(
        c,
        [
          [x - 3, y + 9],
          [x + 4, y + 8],
          [x + 2, y - 13],
        ],
        "#c7c8b0",
      );
    }
    c.restore();
  },
};
