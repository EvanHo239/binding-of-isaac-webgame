"use strict";

// Original illustrations of reading episodes; these figures never enter combat or collision lists.
const CourtReadingScenes = {
  reliefState(g) {
    return {
      rites: g.proceedings.hasEvent(6, "familyRites"),
      ordered: g.proceedings.hasEvent(6, "releaseOrders"),
      delivered: g.proceedings.hasEvent(6, "collectiveRelease"),
    };
  },
  incense(c, x, y, lit, time) {
    c.fillStyle = "#977d50";
    c.fillRect(x - 16, y, 32, 9);
    for (const offset of [-8, 0, 8]) {
      c.fillStyle = "#b79d6c";
      c.fillRect(x + offset, y - 17, 2, 17);
      if (lit) {
        CourtArt.circle(c, x + offset + 1, y - 17, 2, "#edbf7d");
        CourtArt.line(
          c,
          [
            [x + offset, y - 21],
            [x + offset + Math.sin(time) * 3, y - 32],
          ],
          "#c0cbb366",
          1,
        );
      }
    }
  },
  waterworks(c, progress) {
    c.fillStyle = "#335867";
    c.fillRect(-72, -62, 144, 40);
    c.fillStyle = "#51757a";
    for (let i = 0; i < 5; i++)
      c.fillRect(-60 + i * 26, -52 + (i % 2) * 12, 16, 2);
    c.fillStyle = "#8e8061";
    c.fillRect(-74, -22, 58, 22);
    c.fillRect(20, -22, 54, 22);
    c.fillStyle = progress ? "#b39d6c" : "#335867";
    c.fillRect(-16, -22, 36, 22);
    if (progress) {
      c.fillStyle = "#7f6c49";
      for (let x = -10; x < 20; x += 9) c.fillRect(x, -18, 5, 4);
    }
    CourtArt.text(
      c,
      progress ? "BANK REINFORCED" : "EARTH FOR THE RIVERBANK",
      0,
      18,
      9,
      "#d1c8ac",
      "center",
    );
  },
  relatives(c, g) {
    // Zhao's burning sword tree is an illustration, never an active hazard.
    const time = g.renderer.motionTime;
    c.fillStyle = "#714b39";
    c.fillRect(480, 127, 10, 90);
    CourtArt.line(
      c,
      [
        [485, 157],
        [438, 130],
        [426, 117],
      ],
      "#714b39",
      7,
    );
    CourtArt.line(
      c,
      [
        [485, 172],
        [531, 140],
        [544, 119],
      ],
      "#714b39",
      7,
    );
    for (const [x, y] of [
      [437, 133],
      [460, 145],
      [485, 124],
      [515, 153],
      [535, 135],
    ]) {
      CourtActors.shape(
        c,
        [
          [x - 4, y],
          [x + 4, y],
          [x + 2, y - 24],
        ],
        "#c8c8b1",
      );
      const flicker = Math.sin(time * 3 + x) * 2;
      CourtActors.shape(
        c,
        [
          [x - 9, y + 10],
          [x - 7, y - 11 + flicker],
          [x, y - 4],
          [x + 7, y - 18 - flicker],
          [x + 10, y + 10],
        ],
        "#a95631",
      );
      CourtActors.shape(
        c,
        [
          [x - 5, y + 10],
          [x, y - 3 + flicker],
          [x + 5, y + 10],
        ],
        "#d59849",
      );
    }
    CourtArt.text(c, "BURNING SWORD TREE", 485, 94, 9, "#d3c199", "center");
    for (const [index, x] of [450, 485, 520].entries())
      CourtActors.draw(
        c,
        x,
        222,
        "soul",
        "#a4aa91",
        g.renderer.motionTime + index,
        0.9,
      );
    CourtArt.text(
      c,
      "DECEASED PARENTS & BROTHER",
      485,
      264,
      9,
      "#d3c199",
      "center",
    );
  },
  transformation(c, g) {
    const recorded = g.proceedings.hasEvent(8, "transformationRecord");
    CourtProceedingsArt.paper(c, 618, 263, 55, 51, recorded);
    CourtProceedingsArt.paper(c, 687, 263, 55, 51, recorded);
    CourtActors.draw(c, 645, 298, "soul", "#7e8b73", 0, 0.55);
    CourtActors.draw(c, 714, 298, "mount", "#8d7855", 0, 0.6);
    CourtArt.line(
      c,
      [
        [675, 287],
        [685, 287],
        [681, 283],
      ],
      "#c8b58d",
      2,
    );
    CourtArt.text(
      c,
      "TRANSFORMATION REGISTER",
      680,
      331,
      9,
      "#d3c199",
      "center",
    );
  },
  buddha(c, x, y, released) {
    c.save();
    c.translate(x, y);
    CourtArt.circle(c, 0, -39, 39, released ? "#d5bc6e44" : "#d5bc6e22");
    CourtArt.circle(c, 0, -39, 30, "#89794b");
    // Golden face, radiance and a lion-supported seat follow Zhao Tai's description.
    c.fillStyle = "#373d35";
    c.fillRect(-7, -70, 14, 8);
    c.fillRect(-13, -63, 26, 13);
    c.fillStyle = "#ddc27d";
    c.fillRect(-12, -51, 24, 25);
    c.fillStyle = "#655533";
    c.fillRect(-7, -42, 5, 2);
    c.fillRect(3, -42, 5, 2);
    c.fillRect(-3, -32, 6, 2);
    c.fillStyle = "#af783d";
    c.fillRect(-21, -25, 42, 39);
    c.fillRect(-34, 6, 68, 16);
    c.fillStyle = "#dbc088";
    c.fillRect(-20, -20, 7, 31);
    c.fillRect(-8, 3, 22, 7);
    c.fillStyle = "#7a6944";
    c.fillRect(-43, 23, 86, 8);
    for (const side of [-1, 1]) {
      CourtArt.circle(c, side * 35, 38, 9, "#b4a16b");
      c.fillStyle = "#827346";
      c.fillRect(side * 35 - 10, 40, 20, 8);
    }
    c.restore();
  },
  memorial(c, g) {
    // A bordered living-world illustration, separate from the court's record station.
    c.fillStyle = "#263b36";
    c.fillRect(560, 110, 230, 165);
    c.strokeStyle = "#b5a16c";
    c.lineWidth = 2;
    c.strokeRect(560, 110, 230, 165);
    CourtArt.text(
      c,
      "LIVING WORLD · ILLUSTRATION",
      675,
      100,
      9,
      "#e0c897",
      "center",
    );
    c.fillStyle = "#c3b38a";
    c.fillRect(590, 122, 68, 106);
    c.fillStyle = "#35423a";
    c.fillRect(595, 127, 58, 96);
    c.save();
    c.translate(624, 184);
    c.scale(0.6, 0.6);
    this.buddha(c, 0, 0, false);
    c.restore();
    CourtArt.text(c, "BUDDHA IMAGE", 624, 246, 8, "#e0c897", "center");
    CourtActors.draw(
      c,
      737,
      214,
      "soul",
      "#a5b898",
      g.renderer.motionTime,
      0.85,
    );
    CourtArt.text(c, "DAUGHTER", 737, 246, 8, "#e0c897", "center");
    this.incense(c, 688, 220, true, g.renderer.motionTime);
    CourtArt.text(
      c,
      "DEDICATED TO HER DECEASED FATHER",
      675,
      266,
      8,
      "#e0c897",
      "center",
    );
    CourtArt.text(
      c,
      "COURT COPY OF THE DEDICATION",
      675,
      289,
      9,
      "#d3c199",
      "center",
    );
  },
  relief(c, g) {
    const state = this.reliefState(g),
      time = g.renderer.motionTime;
    CourtArt.text(
      c,
      "ZHAO TAI’S INSPECTION · TWO ACTS OF ASSISTANCE",
      450,
      83,
      11,
      "#d3c199",
      "center",
    );
    CourtArt.roof(c, 120, 128, 130, "#86784d");
    for (const x of [135, 235]) {
      c.fillStyle = "#c5ae7b";
      c.fillRect(x, 132, 9, 44);
    }
    for (const x of [165, 205])
      CourtActors.draw(c, x, 192, "soul", "#b0bba0", time, 0.85);
    this.incense(c, 190, 211, state.rites, time);
    CourtArt.text(
      c,
      "FAMILIES’ TEMPLE · ILLUSTRATION",
      190,
      253,
      9,
      "#d3c199",
      "center",
    );
    CourtActors.draw(c, 345, 183, "monk", "#af8d53", time);
    CourtProceedingsArt.paper(c, 329, 198, 32, 22);
    CourtArt.text(
      c,
      "LOTUS SUTRA RECITATION",
      345,
      253,
      9,
      "#d3c199",
      "center",
    );
    for (const x of [565, 610])
      CourtActors.draw(c, x, 180, "clerk", "#7c9986", time, 0.85);
    if (state.rites)
      CourtProceedingsArt.paper(c, 589, 193, 24, 29, state.ordered);
    CourtArt.text(
      c,
      "ENVOYS · RELEASE ORDERS",
      590,
      253,
      9,
      "#d3c199",
      "center",
    );
    CourtArt.roof(c, 693, 130, 112, "#8e845e");
    c.fillStyle = "#131e1c";
    c.fillRect(718, 144, 63, 77);
    c.strokeStyle = "#b7a276";
    c.strokeRect(715, 140, 69, 82);
    for (let i = 0; i < 3; i++)
      CourtActors.draw(
        c,
        state.ordered ? 730 + i * 17 : 700 + i * 28,
        state.ordered ? 180 + i * 10 : 210,
        "soul",
        "#bdbb98",
        time,
        0.65,
      );
    CourtArt.text(c, "HOUSE OF GOOD FORTUNE", 745, 253, 8, "#d3c199", "center");

    this.buddha(c, 450, 333, state.delivered);
    CourtArt.text(
      c,
      "THE BUDDHA · HELP FOR PRISONERS",
      450,
      393,
      9,
      "#e4c47f",
      "center",
    );
    for (const side of [-1, 1]) {
      const x = 450 + side * 220;
      c.strokeStyle = "#859381";
      c.strokeRect(x - 43, 309, 86, 69);
      if (!state.delivered) {
        for (const offset of [-18, 18])
          CourtActors.draw(c, x + offset, 355, "soul", "#a4aa91", time, 0.75);
        c.strokeStyle = "#768374";
        for (let bar = -30; bar <= 30; bar += 15)
          CourtArt.line(
            c,
            [
              [x + bar, 309],
              [x + bar, 378],
            ],
            "#768374",
            2,
          );
      } else {
        CourtArt.line(
          c,
          [
            [x - 43, 309],
            [x - 64, 322],
            [x - 64, 379],
          ],
          "#cbb97e",
          2,
        );
      }
      CourtArt.text(
        c,
        state.delivered ? "PRISONERS RELEASED" : "PRISONERS AWAITING HELP",
        x,
        397,
        9,
        "#d3c199",
        "center",
      );
    }
  },
  cylinder(c, g) {
    CourtArt.text(
      c,
      "LIVING-WORLD RITUAL · A-SERIES PAINTING",
      650,
      87,
      9,
      "#d3c199",
      "center",
    );
    for (const x of [555, 595])
      CourtActors.draw(
        c,
        x,
        208,
        "soul",
        "#b0bba0",
        g.renderer.motionTime,
        0.85,
      );
    this.incense(c, 575, 231, true, g.renderer.motionTime);
    CourtArt.text(c, "LIVING DESCENDANTS", 575, 254, 8, "#d3c199", "center");
    c.strokeStyle = "#b7ae77";
    c.lineWidth = 3;
    c.strokeRect(665, 143, 42, 73);
    CourtArt.circle(c, 686, 143, 21, "#b9b47a");
    CourtActors.draw(
      c,
      750,
      193 - Math.sin(g.renderer.motionTime) * 7,
      "soul",
      "#d4d3b5",
      g.renderer.motionTime,
    );
    CourtArt.text(
      c,
      "PAPER FIGURE · HEAVENLY REBIRTH",
      680,
      270,
      10,
      "#d3c199",
      "center",
    );
  },
};
