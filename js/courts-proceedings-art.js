"use strict";

// Small, non-solid case illustrations. Their positions never enter collision geometry.
const CourtProceedingsArt = {
  paper(c, x, y, width = 34, height = 40, sealed = false) {
    c.fillStyle = "#342d25";
    c.fillRect(x + 3, y + 3, width, height);
    c.fillStyle = "#d2c6a0";
    c.fillRect(x, y, width, height);
    c.fillStyle = "#756750";
    for (let line = 7; line < height - 7; line += 7)
      c.fillRect(x + 6, y + line, width - 12, 2);
    if (sealed) {
      c.fillStyle = "#a74b39";
      c.fillRect(x + width - 13, y + height - 13, 8, 8);
    }
  },
  illustration(c, object, progress, complete, time) {
    const gold = "#c6a86b",
      pale = "#d1d8bf",
      blue = "#6b9c9c";
    c.lineWidth = 2;
    if (object === "mirror") {
      c.fillStyle = "#76583b";
      c.fillRect(-3, -40, 6, 43);
      c.fillRect(-24, 0, 48, 5);
      CourtArt.circle(c, 0, -44, 31, gold);
      CourtArt.circle(c, 0, -44, 26, progress ? "#7dada3" : "#344e56");
      CourtArt.line(
        c,
        [
          [-17, -34],
          [11, -60],
        ],
        "#d5e4c444",
        5,
      );
      if (progress) this.paper(c, 38, -36, 28, 36, complete);
    } else if (object === "testimony") {
      this.paper(c, -85, -54, 40, 51, progress > 0);
      this.paper(c, 45, -54, 40, 51, complete);
      CourtArt.text(c, "CONDUCT", -65, 13, 9, pale, "center");
      CourtArt.text(c, "PRECEPTS", 65, 13, 9, pale, "center");
    } else if (object === "waterworks") {
      CourtReadingScenes.waterworks(c, progress);
    } else if (object === "warrant" || object === "dispatch") {
      for (const x of [-34, 34]) {
        c.fillStyle = "#8d7150";
        c.fillRect(x - 2, -66, 4, 72);
        this.paper(c, x + 2, -63, 25, 38, complete);
      }
      if (object === "dispatch")
        CourtArt.line(
          c,
          [
            [-39, 12],
            [-10, 12],
            [-17, 6],
          ],
          blue,
          3,
        );
    } else if (object === "measure") {
      c.fillStyle = gold;
      c.fillRect(-3, -62, 6, 62);
      c.fillRect(-20, 0, 40, 4);
      const tilt = progress ? 12 : 0;
      CourtArt.line(
        c,
        [
          [-48, -48 - tilt],
          [48, -48 + tilt],
        ],
        gold,
        4,
      );
      for (const side of [-1, 1]) {
        const x = side * 43,
          y = -25 + side * tilt;
        CourtArt.line(
          c,
          [
            [x, y - 23],
            [x, y],
          ],
          pale,
          1,
        );
        c.fillStyle = "#886e45";
        c.fillRect(x - 19, y, 38, 12);
        c.fillStyle = "#d5bd80";
        c.fillRect(x - 15, y + 2, 30, side < 0 && progress ? 3 : 8);
      }
      CourtArt.text(c, "FALSE", -43, 27, 9, pale, "center");
      CourtArt.text(c, "STANDARD", 43, 27, 9, pale, "center");
    } else if (object === "procession") {
      CourtArt.line(
        c,
        [
          [-70, -15],
          [60, -15],
          [48, -25],
        ],
        gold,
        3,
      );
      for (let i = 0; i < 5; i++) {
        const x = -60 + i * 25 + (complete ? Math.sin(time) * 3 : 0);
        CourtArt.circle(c, x, -14, 3, complete ? "#e4d2a2" : "#68796b");
      }
      CourtArt.text(
        c,
        complete ? "PROCESSION DEPARTED" : "",
        0,
        10,
        9,
        pale,
        "center",
      );
    } else if (object === "remembrance" || object === "memorial") {
      for (const [index, x] of [-26, 26].entries()) {
        c.fillStyle = "#ab9670";
        c.fillRect(x - 5, -30, 10, 30);
        if (!index || complete) {
          CourtArt.circle(c, x, -38, 8, "#d7b67633");
          CourtArt.circle(c, x, -38 + Math.sin(time * 2) * 1.5, 3, "#f0cd85");
        }
      }
      if (object === "memorial") this.paper(c, -17, -61, 34, 28, complete);
    } else if (object === "animal") {
      this.paper(c, -28, -68, 56, 68, complete);
      // Horned ox profile above the separate written account.
      CourtArt.circle(c, 0, -48, 10, "#65766b");
      CourtArt.line(
        c,
        [
          [-7, -52],
          [-17, -61],
          [-19, -69],
        ],
        gold,
        3,
      );
      CourtArt.line(
        c,
        [
          [7, -52],
          [17, -61],
          [19, -69],
        ],
        gold,
        3,
      );
      CourtArt.text(c, "OXEN", 0, 14, 9, pale, "center");
    }
  },
  draw(c, g) {
    const proceeding = g.proceedings;
    if (g.room !== g.plan.sceneRoom) return;
    const definition = proceeding.definition,
      { x, y } = definition.place;
    c.save();
    c.translate(x, y);
    this.illustration(
      c,
      definition.object,
      proceeding.progress(),
      proceeding.complete(),
      g.renderer.motionTime,
    );
    c.restore();
    if (proceeding.available) {
      const place = proceeding.place;
      c.save();
      c.translate(place.x, place.y);
      const near = dist(g.player.x, g.player.y, place.x, place.y) <= 64;
      c.strokeStyle = proceeding.complete() ? "#8da996" : "#ddc18b";
      c.setLineDash(proceeding.complete() ? [] : [3, 5]);
      c.beginPath();
      c.ellipse(0, 39, 25, 8, 0, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      CourtArt.text(
        c,
        proceeding.complete()
          ? "ACCOUNT RECORDED"
          : `${near ? "E · " : ""}${proceeding.step.action}`,
        0,
        61,
        11,
        near ? "#ffe0a0" : "#d1c8ac",
        "center",
      );
      c.restore();
    }
  },
};
