const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { setup, court, enter, finishScenes } = require("./courts-harness.cjs");

test("Back rereads a guide without granting credit or repeating its completion", () => {
  const { g } = setup();
  g.start("full", 123);
  g.story.advance(true);
  assert.equal(g.scene.kind, "guide");
  g.story.previous();
  assert.equal(g.scene.index, 0);
  g.story.advance();
  g.story.previous();
  assert.equal(g.scene.index, 0);
  assert.equal(g.introduced.size, 0);
  assert.equal(g.presented.size, 0);
  assert.equal(
    g.journal.filter((entry) => entry.title.startsWith("Court 1 ·")).length,
    1,
  );
  g.story.advance(true);
  assert.equal(g.introduced.has(1), true);
  assert.equal(g.presented.has(1), false);
});

test("paragraph pages retain the complete transcript and finish an action only once", () => {
  const { g } = setup("full", { proceedings: false });
  court(g, 10);
  g.proceedings.records[10] = 1;
  Object.assign(g.player, g.proceedings.place);
  const step = g.proceedings.step;
  g.story.interact();
  assert.deepEqual(Array.from(g.scene.lines), step.text.split("\n\n"));
  assert.ok(g.scene.lines.length > 1);
  assert.equal(g.proceedings.complete(), false);
  g.story.advance();
  g.story.previous();
  assert.equal(g.scene.index, 0);
  assert.equal(g.proceedings.progress(), 1);
  const saved = g.journal.filter((entry) => entry.title === step.title);
  assert.equal(saved.length, 1);
  assert.deepEqual(Array.from(saved[0].lines), [step.text]);
  while (g.scene.index < g.scene.lines.length - 1) g.story.advance();
  assert.equal(g.proceedings.complete(), false);
  g.story.advance();
  assert.equal(g.proceedings.complete(), true);
  g.story.advance();
  assert.equal(g.proceedings.progress(), 2);
});

test("loan choices retain all terms together and skipping a paged scene completes it once", () => {
  const { g } = setup();
  court(g, 8);
  Object.assign(g.player, g.room.speaker);
  g.story.interact();
  assert.ok(g.scene.choices);
  assert.equal(g.scene.lines.length, 1);
  assert.match(g.scene.lines[0], /promise to repay/);
  assert.match(g.scene.lines[0], /costs no coins/);
  g.story.advance(true);
  assert.equal(g.loanStatus, "none");
  g.story.choose(0);
  assert.equal(g.loanStatus, "owed");
  let completions = 0;
  g.story.showScene(
    ["A long account", "First part.\n\nSecond part."],
    () => completions++,
  );
  g.story.advance(true);
  g.story.advance(true);
  assert.equal(completions, 1);
});

test("late illustration loading preserves the open panel and its focus", () => {
  const { g, context } = setup();
  let focusCalls = 0;
  const panel = {
    innerHTML: "",
    querySelector: () => ({
      focus() {
        focusCalls++;
      },
    }),
    querySelectorAll: () => [],
  };
  const ui = context.createCourtUI(g, panel);
  g.returnToTitle();
  ui.credits();
  const credits = panel.innerHTML;
  const images = [];
  context.Image = class {
    constructor() {
      images.push(this);
    }
  };
  const sprites = vm.runInContext("CourtSprites", context);
  sprites.load(() => ui.refreshPortrait());
  for (const image of images) image.onload();
  assert.equal(images.length, 3);
  assert.equal(panel.innerHTML, credits);
  assert.equal(focusCalls, 1);
});

test("all loaded character cells stay inside their actual PNG and drawing cannot alter physics", () => {
  const { g, context } = setup();
  const images = [];
  context.Image = class {
    constructor() {
      images.push(this);
    }
  };
  const sprites = vm.runInContext("CourtSprites", context);
  sprites.load(() => {});
  for (const image of images) {
    const png = fs.readFileSync(path.join(__dirname, "..", image.src));
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    assert.equal(png[25], 6, "atlases must preserve RGBA transparency");
    image.naturalWidth = png.readUInt32BE(16);
    image.naturalHeight = png.readUInt32BE(20);
    image.onload();
  }
  const draws = [];
  const paint = new Proxy(
    {},
    {
      get: (_, key) =>
        key === "drawImage" ? (...args) => draws.push(args) : () => {},
      set: () => true,
    },
  );
  const before = [g.player.x, g.player.y, g.player.hp];
  for (const [key, atlas] of Object.entries(sprites.atlases)) {
    for (let index = 0; index < atlas.columns * atlas.rows; index++) {
      assert.equal(
        sprites.draw(
          paint,
          key,
          index,
          450,
          300,
          112,
          g.renderer.pose(g.player),
          1,
        ),
        true,
      );
    }
  }
  assert.equal(draws.length, 23);
  for (const [image, x, y, width, height] of draws) {
    assert.ok(x >= 0 && y >= 0);
    assert.ok(x + width <= image.naturalWidth + 1e-6);
    assert.ok(y + height <= image.naturalHeight + 1e-6);
  }
  assert.deepEqual([g.player.x, g.player.y, g.player.hp], before);
});

test("visible clerks and magistrates keep their identities when approached", () => {
  const { g, context } = setup();
  const actors = vm.runInContext("CourtActors", context);
  const art = vm.runInContext("CourtArt", context);
  const tableaux = vm.runInContext("CourtTableaux", context);
  const originalDraw = actors.draw;
  const originalText = art.text;
  const roles = [],
    labels = [];
  try {
    actors.draw = (c, x, y, role) => roles.push(role);
    art.text = (c, label) => labels.push(label);
    for (const id of [2, 6, 7, 9]) {
      court(g, id);
      roles.length = labels.length = 0;
      tableaux.draw(g.ctx, g);
      assert.equal(roles[0], "king");
      assert.ok(labels.includes(`${g.court.king.toUpperCase()} · MAGISTRATE`));
      Object.assign(g.player, g.room.speaker);
      g.story.interact();
      assert.equal(g.scene.title, `${g.court.king} · magistrate`);
      finishScenes(g);
    }
    for (const id of [2, 9]) {
      court(g, id);
      enter(g, "optional");
      roles.length = labels.length = 0;
      tableaux.draw(g.ctx, g);
      assert.equal(roles[0], "clerk");
      assert.ok(labels.includes("RECORD KEEPER"));
      Object.assign(g.player, g.room.speaker);
      g.story.interact();
      assert.match(g.scene.lines[0], /The clerk explains/);
      finishScenes(g);
    }
  } finally {
    actors.draw = originalDraw;
    art.text = originalText;
  }
});
