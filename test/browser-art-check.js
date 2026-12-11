// Evaluate in the loaded game page after the eight animation sheets have loaded.
// This uses real Canvas pixels; Node's mocked drawing surface cannot detect clipping.
(() => {
  if (Object.keys(CourtAnimation.sheets).length !== 8)
    throw new Error(
      "Wait for the character sheets to load before checking art.",
    );
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 540;
  const paint = canvas.getContext("2d");
  const original = CourtAnimation.frame;
  const keys = new Set();
  try {
    for (const kind of ["boss", "guard", "ox", "horse", "soul", "spirit"])
      for (let court = 1; court <= (kind === "boss" ? 10 : 1); court++)
        for (const animation of ["idle", "walk", "spellcast", "slash", "hurt"])
          for (let row = 0; row < (animation === "hurt" ? 1 : 4); row++)
            for (
              let frame = animation === "walk" ? 1 : 0;
              frame <
              { idle: 2, walk: 9, spellcast: 7, slash: 6, hurt: 6 }[animation];
              frame++
            ) {
              CourtAnimation.frame = () => ({ animation, row, frame });
              CourtCostumes.draw(
                paint,
                450,
                270,
                kind,
                { player: kind === "soul" },
                0,
                court,
                1,
              );
              keys.add(
                `${kind}/${kind === "boss" ? court : 0}/${kind === "soul"}/${animation}/${frame}/${row}`,
              );
            }
  } finally {
    CourtAnimation.frame = original;
  }
  for (const key of keys) {
    const [kind, , player, animation] = key.split("/");
    const image = CourtCostumes.frames.get(key);
    const pixels = image.getContext("2d").getImageData(0, 0, 128, 128).data;
    let minY = 128,
      maxY = 0;
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++)
        if (pixels[(y * 128 + x) * 4 + 3]) {
          if (x === 0 || x === 127 || y === 0 || y === 127)
            throw new Error(`Frame touches cache edge: ${key}`);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
    if (animation === "hurt") continue;
    const metrics = CourtCostumes.metrics(kind, player === "true");
    const radius = kind === "boss" ? 25 : player === "true" ? 15 : 17;
    const top = 60 + radius + (minY - 80 + metrics.anchorY) * metrics.scale;
    const bottom = 480 - radius + (maxY - 80 + metrics.anchorY) * metrics.scale;
    if (top < 34 || bottom > 492)
      throw new Error(`Clipped at arena wall: ${key} (${top}, ${bottom})`);
  }
  return { framesChecked: keys.size, cacheClipping: 0, arenaClipping: 0 };
})();
