const test = require("node:test");
const assert = require("node:assert/strict");
const {
  setup,
  finishScenes,
  court,
  enter,
  resolve,
} = require("./courts-harness.cjs");

function view(g, context) {
  const panel = {
    innerHTML: "",
    querySelectorAll: () => [],
    querySelector: () => ({ focus() {} }),
  };
  const ui = context.createCourtUI(g, panel);
  return {
    ui,
    html() {
      ui.render();
      return panel.innerHTML;
    },
  };
}

test("panels preserve story, borrowing choices, journal roles and escaped copy", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  assert.equal(html(), "");
  g.story.showScene([
    `A <record> & "title"`,
    '<script>alert("story")</script>',
  ]);
  assert.match(html(), /A &lt;record&gt; &amp; &quot;title&quot;/);
  assert.match(html(), /&lt;script&gt;/);
  assert.doesNotMatch(html(), /<script>/);
  g.overlay("journal");
  const journal = html();
  assert.equal((journal.match(/class="court-card /g) || []).length, 10);
  assert.match(journal, /Account completed/);
  assert.doesNotMatch(journal, /Borrowed passage:/);
  assert.match(journal, /Unvisited/);
  assert.match(journal, /source and invention/);
  assert.match(journal, /&lt;record&gt;/);
  g.overlay("journal");
  assert.match(html(), /story-screen/);
  finishScenes(g);
  court(g, 8);
  g.player.x = g.room.speaker.x;
  g.player.y = g.room.speaker.y + 65;
  g.story.interact();
  assert.match(html(), /data-action="choice-0"/);
  assert.match(html(), /data-action="choice-1"/);
  g.story.choose(0);
  g.overlay("journal");
  assert.match(html(), /Borrowed passage: owed/);
});

test("title, pause and ending panels keep their distinct actions and outcomes", () => {
  const { g, context } = setup("slice");
  const { html } = view(g, context);
  g.overlay("pause");
  assert.match(html(), /data-action="pause"/);
  g.overlay("journal");
  assert.match(html(), /The journey’s record/);
  g.overlay("journal");
  assert.match(html(), /Paused/);
  g.overlay("pause");
  enter(g, "boss");
  resolve(g);
  enter(g, "exit");
  g.story.depart();
  assert.match(html(), /Demo complete/);
  assert.match(html(), /data-action="showcase"/);
  g.start("showcase", 123);
  finishScenes(g);
  court(g, 10);
  enter(g, "boss");
  resolve(g);
  enter(g, "exit");
  assert.match(html(), /Returned to life/);
  assert.match(html(), /data-action="retry"/);
  g.start("slice", 123);
  finishScenes(g);
  g.player.invuln = 0;
  g.player.takeDamage(g.player.hp, g, 450, 200, "weight");
  g.update(1 / 60, { mx: 0, my: 0, shootDir: null });
  assert.match(html(), /Captured/);
  assert.match(html(), /a falling weight/);
  g.returnToTitle();
  assert.match(html(), /data-action="full"/);
  assert.match(html(), /data-action="credits"/);
  // Credits are an explicit title action, not a gameplay state.
  const panel = {
    innerHTML: "",
    querySelectorAll: () => [],
    querySelector: () => ({ focus() {} }),
  };
  context.createCourtUI(g, panel).credits();
  assert.match(panel.innerHTML, /Behind the courts/);
  assert.match(panel.innerHTML, /data-action="title"/);
});

test("journal lists newest encounters first without changing the stored chronology", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  g.story.showScene(["An earlier encounter", "Earlier account."]);
  g.story.showScene(
    ["The latest encounter", "Latest account."],
    () => {},
    true,
    null,
    {
      source: "Reading reference",
      adaptation: "Game interpretation",
    },
  );
  const chronology = g.journal.map((entry) => entry.title);
  g.overlay("journal");
  const journal = html();
  assert.equal(
    (journal.match(/class="journal-entry"/g) || []).length,
    g.journal.length,
  );
  assert.ok(
    journal.indexOf("The latest encounter") <
      journal.indexOf("An earlier encounter"),
  );
  assert.ok(
    journal.indexOf("The latest encounter") <
      journal.indexOf("<h3>Judgment, relief & return</h3>"),
  );
  assert.match(journal, /<summary>Court 1 · The latest encounter<\/summary>/);
  assert.match(journal, /Latest account/);
  assert.match(journal, /Reading reference/);
  assert.match(journal, /Game interpretation/);
  assert.deepEqual(
    g.journal.map((entry) => entry.title),
    chronology,
  );
});

test("browser bootstrap preserves panel navigation keys and suppresses gameplay scrolling", () => {
  const fs = require("node:fs"),
    path = require("node:path"),
    vm = require("node:vm");
  const { context } = setup();
  const listeners = new Map();
  let focused = 0,
    onClick;
  const panel = {
    innerHTML: "",
    addEventListener(event, callback) {
      assert.equal(event, "click");
      onClick = callback;
    },
    querySelectorAll: () => [],
    querySelector(selector) {
      if (
        [
          ":focus",
          ".guide-portrait",
          ".story-reading, .guide-reading",
          ".reading-hint",
        ].includes(selector)
      )
        return null;
      assert.equal(selector, ".journal");
      return {
        focus() {
          focused++;
        },
      };
    },
  };
  const elements = {
    game: context.document.createElement("canvas"),
    panel,
    stage: { style: {} },
  };
  context.document.getElementById = (id) => elements[id];
  context.document.addEventListener = () => {};
  context.addEventListener = (type, handler) => listeners.set(type, handler);
  context.window.matchMedia = () => ({ matches: false, addEventListener() {} });
  context.performance = { now: () => 0 };
  context.requestAnimationFrame = () => {};
  context.innerWidth = 1280;
  context.innerHeight = 900;
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../js/courts-main.js"), "utf8"),
    context,
  );
  const click = (action) => {
    assert.ok(panel.innerHTML.includes(`data-action="${action}"`));
    onClick({ target: { closest: () => ({ dataset: { action } }) } });
  };
  const key = (code) => {
    let prevented = false;
    listeners.get("keydown")({
      code,
      repeat: false,
      preventDefault() {
        prevented = true;
      },
    });
    listeners.get("keyup")({ code });
    return prevented;
  };
  click("credits");
  assert.equal(focused, 1);
  assert.equal(key("ArrowDown"), false);
  assert.equal(key("Space"), false);
  key("Escape");
  assert.match(panel.innerHTML, /data-action="full"/);
  click("full");
  key("Escape");
  assert.equal(context.window.tenCourts.snapshot().overlay, "pause");
  key("Escape");
  assert.equal(context.window.tenCourts.snapshot().state, "story");
  assert.equal(key("Space"), false);
  click("skip");
  click("skip");
  assert.match(panel.innerHTML, /Choose a power-up/);
  assert.match(panel.innerHTML, /Continue without an upgrade/);
  click("choice-2");
  click("skip");
  assert.equal(context.window.tenCourts.snapshot().state, "playing");
  assert.equal(key("ArrowDown"), true);
  assert.equal(key("Space"), true);
  key("KeyJ");
  assert.equal(context.window.tenCourts.snapshot().overlay, "journal");
  assert.equal(focused, 2);
  assert.equal(key("ArrowDown"), false);
  assert.equal(key("Space"), false);
  key("Escape");
  assert.equal(key("ArrowDown"), true);
  key("KeyP");
  assert.equal(key("Space"), false);
  key("KeyJ");
  key("Escape");
  assert.equal(context.window.tenCourts.snapshot().overlay, "pause");
  key("Escape");
  assert.equal(context.window.tenCourts.snapshot().overlay, null);
});

test("journal explains court themes and uses the actual passage permissions", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  court(g, 3);
  g.overlay("journal");
  assert.match(html(), /Ghost Gate Pass/);
  assert.match(html(), /Office · enforcement · access/);
  assert.match(html(), /Memorial observance: Day 21/);
  assert.match(html(), /South ↓/);
  assert.match(html(), /Requires transport papers/);
  g.escape();
  enter(g, "office");
  g.player.x = g.room.speaker.x;
  g.player.y = g.room.speaker.y + 65;
  g.story.interact();
  finishScenes(g);
  enter(g, "arrival");
  g.overlay("journal");
  assert.doesNotMatch(html(), /Requires transport papers/);
  assert.match(html(), /Gate timing<\/span>\s*<small>Open/);
  g.escape();
  enter(g, "guardA");
  g.overlay("journal");
  assert.match(html(), /Clear the hostile passage/);
  g.escape();
  resolve(g);
  court(g, 8);
  g.overlay("journal");
  assert.match(html(), /Requires a borrowed passage/);
  g.escape();
  g.player.x = g.room.speaker.x;
  g.player.y = g.room.speaker.y + 65;
  g.story.interact();
  g.story.choose(0);
  g.overlay("journal");
  assert.doesNotMatch(html(), /Requires a borrowed passage/);
  assert.match(html(), /Borrowed passage<\/span>\s*<small>Open/);
});

test("journal distinguishes an introduced case from its partial and completed account", () => {
  const { g, context } = setup("full", { proceedings: false });
  const { html } = view(g, context);
  const status = () => {
    g.overlay("journal");
    const card = html().match(
      /class="court-card current [^"]*"[\s\S]*?<\/div>/,
    )[0];
    g.escape();
    return card;
  };
  assert.match(status(), /Ready for inspection/);
  assert.doesNotMatch(status(), /Account completed/);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  finishScenes(g);
  assert.match(status(), /Account in progress/);
  Object.assign(g.player, g.proceedings.place);
  g.story.interact();
  finishScenes(g);
  assert.match(status(), /Account completed/);
});

test("the memorial calendar stays available from opening through every court and journal", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  g.start("full", 12345);
  const introduction = g.scene.lines.join(" ");
  assert.match(introduction, /seven judgments at seven-day intervals/);
  assert.match(introduction, /day 100/);
  assert.match(introduction, /first month after the first full year/);
  assert.match(introduction, /third year/);
  assert.match(introduction, /different from the dead receiving another birth/);
  finishScenes(g);
  for (const definition of context.courts) {
    court(g, definition.id);
    g.story.introduceCourt();
    assert.ok(html().includes(`Memorial observance: ${definition.rite}`));
    finishScenes(g);
  }
  g.overlay("journal");
  assert.match(html(), /seven judgments at seven-day intervals/);
  assert.match(html(), /Calendar source: Teiser, printed p. 1/);
});

test("court briefings retain their painting references separately from the textual reading", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  for (let id = 1; id <= 10; id++) {
    court(g, id);
    g.story.introduceCourt();
    g.scene.index = 2;
    const references = g.scene.references;
    assert.ok(references.length > 0);
    const guide = html();
    assert.match(guide, /Painting references · Brashier’s A-series/);
    for (const [label, path] of references) {
      assert.ok(guide.includes(label));
      assert.ok(guide.includes(`seriesA/${path}`));
    }
    const entry = g.journal.find((record) =>
      record.title.startsWith(`Court ${id} ·`),
    );
    assert.equal(entry.references, references);
    finishScenes(g);
  }
  g.overlay("journal");
  const journal = html();
  assert.match(journal, /seriesA\/06\/A06c.html/);
  assert.match(journal, /seriesA\/09\/A09f.html/);
  g.overlay("journal");
  court(g, 6);
  g.story.introduceCourt();
  assert.match(g.scene.source, /Zhao Tai.*134–135/);
  g.scene.references = [
    ["<script>bad label</script>", '06/index.html?test="quoted"'],
  ];
  const escaped = html();
  assert.match(escaped, /&lt;script&gt;bad label&lt;\/script&gt;/);
  assert.match(escaped, /test=&quot;quoted&quot;/);
  assert.doesNotMatch(escaped, /<script>/);
});

test("optional accounts keep their own sources for Yama, Dizang and Yue Fei", () => {
  const { g, context } = setup();
  const { html } = view(g, context);
  court(g, 5);
  enter(g, "optional");
  Object.assign(g.player, g.room.speaker);
  g.story.interact();
  assert.match(g.scene.source, /Teiser.*6–7/);
  assert.match(html(), /vow before the Buddha/);
  finishScenes(g);
  g.overlay("journal");
  assert.match(html(), /Reading basis: Teiser, printed pp. 6–7/);
  g.overlay("journal");
  court(g, 6);
  enter(g, "optional");
  Object.assign(g.player, g.room.speaker);
  g.story.interact();
  assert.match(g.scene.source, /Brashier.*A06b/);
  assert.doesNotMatch(g.scene.source, /Zhao Tai/);
  finishScenes(g);
  g.overlay("journal");
  assert.match(html(), /Reading basis: Brashier A-series, Court 6, A06b/);
});
