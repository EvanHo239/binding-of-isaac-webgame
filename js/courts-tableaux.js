"use strict";

const CourtTableaux = {
  draw(c, g) {
    const r = g.room,
      n = g.court.id;
    if (["treasure", "shop"].includes(r.kind)) return;
    if (r.id === "road" && r.resolution === "peaceful") {
      for (const x of [330, 450, 570]) {
        CourtActors.draw(c, x, 215, "soul", "#a8baa1", g.renderer.motionTime);
        CourtArt.circle(c, x, 250, 15, "#958463");
        CourtArt.circle(c, x, 246, 11, "#d2c5a0");
      }
      CourtArt.text(
        c,
        "THE SPIRITS’ NEED HAS BEEN MET",
        450,
        292,
        12,
        "#d2c6a4",
        "center",
      );
      return;
    }
    if (n === 10 && r.id === "exit") {
      const returned = g.outcome === "returned" || g.scene?.index >= 2;
      if (returned) {
        CourtArt.roof(c, 290, 122, 320, "#6c7760");
        c.fillStyle = "#536351";
        c.fillRect(329, 136, 242, 67);
        CourtActors.draw(c, 390, 201, "soul", "#b5c2a4", g.renderer.motionTime);
        CourtActors.draw(c, 450, 211, "soul", "#c1cfae", g.renderer.motionTime);
        CourtActors.draw(c, 510, 201, "soul", "#9b936f", g.renderer.motionTime);
        CourtArt.text(
          c,
          "REUNION · THE LIFE INTERRUPTED",
          450,
          250,
          12,
          "#d5d4b2",
          "center",
        );
      } else {
        for (const [x, label] of [
          [235, "A NEW LIFE"],
          [665, "RETURN TO YOUR BODY"],
        ]) {
          c.strokeStyle = "#b3ba89";
          c.lineWidth = 2;
          c.strokeRect(x - 50, 116, 100, 110);
          CourtActors.draw(
            c,
            x,
            207,
            "soul",
            x === 235 ? "#a8b9a8" : "#d4c9a0",
            g.renderer.motionTime,
          );
          CourtArt.text(c, label, x, 250, 11, "#d5d4b2", "center");
        }
        CourtActors.draw(
          c,
          450,
          185,
          "clerk",
          "#7e9a80",
          g.renderer.motionTime,
        );
        c.fillStyle = "#d2c39a";
        c.fillRect(427, 199, 46, 20);
        CourtArt.text(
          c,
          "THE ORIGINAL REGISTER",
          450,
          250,
          10,
          "#d5d4b2",
          "center",
        );
      }
      return;
    }
    if (n === 6 && r.id === "case") {
      CourtReadingScenes.relief(c, g);
      return;
    }
    const role =
      r.id === "arrival"
        ? "king"
        : n === 6 && r.kind === "optional"
          ? "general"
          : r.kind === "ritual"
            ? "monk"
            : (r.kind === "optional" && ![2, 9].includes(n)) || n === 7
              ? "soul"
              : "clerk";
    const speakerX = r.speaker.x;
    CourtActors.draw(
      c,
      speakerX,
      167,
      role,
      role === "king" ? g.court.color : role === "monk" ? "#ad8a4b" : "#718b75",
      g.renderer.motionTime,
      1.2,
    );
    c.fillStyle = "#111d1b";
    c.fillRect(speakerX - 66, 161, 132, 32);
    c.fillStyle = "#806b48";
    c.fillRect(speakerX - 70, 160, 140, 7);
    CourtArt.text(
      c,
      role === "king"
        ? g.court.king.toUpperCase() + " · MAGISTRATE"
        : role === "general"
          ? "YUE FEI · HONORED FIGURE"
          : role === "clerk"
            ? "RECORD KEEPER"
            : role === "monk"
              ? "ONWARD ATTENDANT"
              : "A PERSONAL ACCOUNT",
      speakerX,
      82,
      10,
      "#c9c8a7",
      "center",
    );
    if ([1, 3, 4, 10].includes(n) && r.id === "arrival") {
      CourtActors.draw(c, 335, 193, "clerk", "#718b75", g.renderer.motionTime);
      CourtArt.text(c, "CLERK", 335, 214, 9, "#c8b58d", "center");
    }
    if (n === 3 && r.id === "arrival")
      for (const x of [640, 685])
        CourtActors.draw(
          c,
          x,
          220,
          "soul",
          "#a4aa91",
          g.renderer.motionTime,
          0.9,
        );
    if (n === 4 && r.id === "arrival") {
      CourtActors.draw(c, 650, 200, "soul", "#a58a5d", g.renderer.motionTime);
      CourtArt.line(
        c,
        [
          [638, 170],
          [638, 108],
          [663, 108],
          [663, 170],
        ],
        "#af9a73",
        1,
      );
      CourtArt.text(c, "THE GRAIN MERCHANT", 650, 228, 10, "#c8b58d", "center");
    }
    if (n === 7 && r.id === "case") {
      c.fillStyle = "#728f802b";
      c.fillRect(120, 140, 170, 110);
      CourtActors.draw(c, 176, 228, "soul", "#b4bbaa", g.renderer.motionTime);
      CourtActors.draw(c, 233, 228, "soul", "#a58a5d", g.renderer.motionTime);
      CourtArt.text(c, "THE FAMILY VIGIL", 205, 269, 10, "#c8b58d", "center");
    }
    if (n === 5 && r.id === "arrival") {
      CourtReadingScenes.relatives(c, g);
      for (let i = 0; i < (g.proceedings.complete(5) ? 0 : 3); i++)
        CourtActors.draw(
          c,
          170 + i * 40,
          218 - i * 10,
          "soul",
          "#b8c7a3",
          g.renderer.motionTime + i,
        );
      CourtArt.line(
        c,
        [
          [130, 248],
          [315, 248],
          [307, 240],
        ],
        "#aebd8b",
        2,
      );
      CourtArt.text(
        c,
        "A FAVORABLE DEPARTURE",
        220,
        270,
        10,
        "#c8b58d",
        "center",
      );
    }
    if (n === 8 && r.id === "arrival") CourtReadingScenes.transformation(c, g);
    if (n === 9 && r.id === "case") CourtReadingScenes.memorial(c, g);
    if (r.kind === "ritual") CourtReadingScenes.cylinder(c, g);
    if (r.kind === "office") {
      CourtActors.draw(
        c,
        650,
        223,
        "mount",
        "#95876c",
        g.renderer.motionTime,
        1.3,
      );
      CourtArt.text(
        c,
        "TRANSPORT & ROUTE PAPERS",
        650,
        267,
        10,
        "#c8b58d",
        "center",
      );
    }
    CourtArt.text(
      c,
      g.story.nearSpeaker() ? "E · speak / revisit" : "Approach to speak",
      speakerX,
      219,
      11,
      "#bfc7ae",
      "center",
    );
  },
};
