"use strict";

// Court actions change the inspection record, never combat stats or lifespan.
class CourtProceedings {
  constructor(game) {
    this.game = game;
    this.records = {};
  }
  get definition() {
    return COURT_PROCEEDINGS[this.game.court.id];
  }
  progress(id = this.game.court.id) {
    return this.records[id] || 0;
  }
  complete(id = this.game.court.id) {
    return this.progress(id) === COURT_PROCEEDINGS[id].steps.length;
  }
  hasEvent(id, event) {
    const index = COURT_PROCEEDINGS[id].steps.findIndex(
      (step) => step.event === event,
    );
    return index >= 0 && this.progress(id) > index;
  }
  get step() {
    return this.definition.steps[this.progress()];
  }
  get place() {
    return this.step?.place || this.definition.place;
  }
  get available() {
    const g = this.game;
    return g.room === g.plan.sceneRoom && g.presented.has(g.court.id);
  }
  interact() {
    const g = this.game,
      place = this.place;
    if (!this.available || dist(g.player.x, g.player.y, place.x, place.y) > 64)
      return false;
    const step = this.step;
    if (!step) {
      g.story.showScene(
        [this.definition.title, this.definition.aftermath],
        () => {},
        false,
        null,
        {
          source: this.definition.source,
          adaptation: this.definition.adaptation,
        },
      );
      return true;
    }
    const id = g.court.id,
      progress = this.progress();
    g.story.showScene(
      [step.title, step.text],
      () => {
        this.records[id] = progress + 1;
        g.notice = this.complete() ? this.definition.result : this.step.action;
        g.noticeTime = 4;
        g.refreshDoors();
      },
      true,
      null,
      {
        source: this.definition.source,
        adaptation: this.definition.adaptation,
      },
    );
    return true;
  }
  objective() {
    const g = this.game;
    if (this.available && !this.complete()) return `E · ${this.step.action}`;
    if (!this.complete()) return `Reach ${g.plan.sceneRoom.title}`;
    if (g.story.canExitHere())
      return "Use the marked exit · carry the account onward";
    if (g.court.id === 10)
      return "Reach the original register beyond the final warden";
    return `Account recorded · ${g.room.resolution === "unresolved" ? "clear the passage" : "continue through the court"}`;
  }
  returnAccount() {
    const lines = [
      "Back home, your household commits to Buddhist practice. You hang streamers and canopies and recite the Lotus Sutra, a Buddhist sacred text, for your deceased relatives. You have time to put the officials’ teaching into practice: avoid harm and give help with compassion.",
    ];
    if (this.complete(6))
      lines.push(
        "You describe the families’ rites, the envoys’ release orders and the Buddha’s wider release. Your household hears how religious support reached people suffering after death.",
      );
    if (this.complete(7))
      lines.push(
        "You keep the promise made on the terrace by supporting observances for the dead without surviving relatives.",
      );
    if (this.complete(9))
      lines.push(
        "The daughter’s dedication stays with you. Supporting the dead becomes a continuing practice, beyond the funeral.",
      );
    return lines.join("\n\n");
  }
}
