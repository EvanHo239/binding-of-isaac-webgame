"use strict";

// Finite room-sized pixel architecture. No wrapping texture, per-frame random marks, or scrolling floor.
const COURT_PALETTES = [
  ["#3d4a4b", "#455253", "#374445", "#677477", "#a86e45"],
  ["#394954", "#40515e", "#34424b", "#647d8b", "#93785c"],
  ["#394c43", "#41564a", "#33463d", "#6c8172", "#aa7152"],
  ["#514937", "#5a523e", "#494331", "#8d8061", "#bc884d"],
  ["#50403e", "#594846", "#473b38", "#8e7068", "#b86a4b"],
  ["#48434f", "#514b58", "#403c46", "#807889", "#c09863"],
  ["#354c4b", "#3e5755", "#304342", "#668783", "#b57e4e"],
  ["#454c36", "#4d563e", "#3c442f", "#7a8665", "#b19257"],
  ["#514039", "#5e4940", "#473932", "#97725a", "#d19956"],
  ["#3b4f4c", "#445b55", "#354641", "#779487", "#c0ac76"],
];

const CourtBackdrop = {
  sheets: {},
  revision: 0,
  load() {
    const image = new Image();
    image.onload = () => {
      this.sheets.chamber = image;
      this.revision++;
    };
    image.src = "assets/environments/court-chamber-v3.png";
  },
  draw(c, g) {
    const room = g.room;
    const onwardOpen = !!g.getDoor("down")?.onward;
    if (
      !room.backdrop ||
      room.backdropRevision !== this.revision ||
      room.backdropOnwardOpen !== onwardOpen
    ) {
      room.backdrop = document.createElement("canvas");
      room.backdrop.width = 900;
      room.backdrop.height = 540;
      this.paint(room.backdrop.getContext("2d"), g);
      room.backdropRevision = this.revision;
      room.backdropOnwardOpen = onwardOpen;
    }
    c.drawImage(room.backdrop, 0, 0);
  },
  paint(c, g) {
    const room = g.room,
      colors = COURT_PALETTES[g.court.id - 1];
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#202c34";
    c.fillRect(0, 0, 900, 540);
    const image = this.sheets.chamber;
    if (image) {
      c.drawImage(image, 0, 0, 900, 540);
      // Close the unused openings with material from the same continuous wall.
      const stamp = (sx, sy, sw, sh, dx, dy, dw, dh) =>
        c.drawImage(
          image,
          (sx / 900) * image.naturalWidth,
          (sy / 540) * image.naturalHeight,
          (sw / 900) * image.naturalWidth,
          (sh / 540) * image.naturalHeight,
          dx,
          dy,
          dw,
          dh,
        );
      if (!room.doors.up) stamp(190, 0, 120, 64, 390, 0, 120, 64);
      if (!g.getDoor("down")) stamp(190, 478, 120, 62, 390, 478, 120, 62);
      if (!room.doors.left) stamp(0, 112, 62, 100, 0, 220, 62, 100);
      if (!room.doors.right) stamp(838, 112, 62, 100, 838, 220, 62, 100);
    }
    c.fillStyle = colors[2];
    c.globalAlpha = 0.12;
    c.fillRect(62, 64, 776, 412);
    c.globalAlpha = 1;
    // The court's apparatus is a wall relief, never a fake obstacle on the floor.
    for (const [x, y] of [
      [30, 160],
      [870, 380],
    ]) {
      c.save();
      c.translate(x, y);
      c.fillStyle = "#102322dd";
      c.fillRect(-27, -46, 54, 94);
      c.strokeStyle = colors[4];
      c.strokeRect(-25, -44, 50, 90);
      c.scale(0.76, 0.76);
      CourtScenery.panel(c, g.court.id, colors[4]);
      c.restore();
    }
  },
};
