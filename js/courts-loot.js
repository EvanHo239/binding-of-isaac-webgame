"use strict";

// Objects echo the readings; their combat effects are explicitly authored mechanics.
const COURT_ITEMS = [
  {
    id: "brush",
    name: "Clerk’s brush",
    icon: "brush",
    desc: "+0.9 shots per second.",
    context: "Clerks record testimony and orders throughout the courts.",
    apply(p) {
      p.stats.fireRate += 0.9;
    },
  },
  {
    id: "seal",
    name: "Copper seal",
    icon: "seal",
    desc: "+0.7 shot damage.",
    context: "Official seals mark the authority of a document.",
    apply(p) {
      p.stats.damage += 0.7;
    },
  },
  {
    id: "twin",
    name: "Paired warrants",
    icon: "paper",
    desc: "Fire two extra shots in a spread; each shot deals 25% less damage.",
    context:
      "A warrant is a written order authorizing guards to arrest someone.",
    apply(p) {
      p.flags.extraTears += 2;
      p.stats.damage *= 0.75;
    },
  },
  {
    id: "mirror",
    name: "Mirror shard",
    icon: "mirror",
    desc: "Shots bounce once from the walls.",
    context: "The first court’s mirror reveals conduct during life.",
    apply(p) {
      p.flags.bounce += 1;
    },
  },
  {
    id: "lantern",
    name: "Escort lantern",
    icon: "lantern",
    desc: "Shots curve toward nearby enemies.",
    context: "The lantern represents an escort guiding a traveler.",
    apply(p) {
      p.flags.homing = true;
    },
  },
  {
    id: "bamboo",
    name: "Bamboo slip",
    icon: "paper",
    desc: "Shots pass through enemies.",
    context: "The slip represents the records examined by officials.",
    apply(p) {
      p.flags.piercing = true;
    },
  },
  {
    id: "sandals",
    name: "Travel sandals",
    icon: "sandals",
    desc: "+24 movement speed.",
    context:
      "An inspection assignment lets the traveler move through the underworld.",
    apply(p) {
      p.stats.speed += 24;
    },
  },
  {
    id: "cord",
    name: "Woven cord",
    icon: "cord",
    desc: "+2 maximum health and restore 2 health.",
    context:
      "A practical traveling supply, rather than a change to the lifespan register.",
    apply(p) {
      p.addMaxHp(2);
    },
  },
  {
    id: "weight",
    name: "Steelyard weight",
    icon: "weight",
    desc: "+1.4 damage, but fire 0.5 fewer shots per second.",
    context:
      "A steelyard is a weighing beam with a sliding weight, like the one in the dishonest merchant’s case.",
    apply(p) {
      p.stats.damage += 1.4;
      p.stats.fireRate -= 0.5;
    },
  },
  {
    id: "banner",
    name: "Dispatch banner",
    icon: "paper",
    desc: "+120 shot range and +65 shot speed.",
    context:
      "Officials in the final court use banners to direct souls toward their next destinations.",
    apply(p) {
      p.stats.range += 120;
      p.stats.shotSpeed += 65;
    },
  },
  {
    id: "echo",
    name: "Returning tally",
    icon: "seal",
    desc: "Shots return toward you and can strike an enemy again.",
    context:
      "An invented travel tool inspired by the circulation of court documents.",
    apply(p) {
      p.flags.boomerang = true;
    },
  },
  {
    id: "ink",
    name: "Pale ink",
    icon: "brush",
    desc: "Shots pass through solid obstacles.",
    context:
      "An invented combat effect for the ink used by the record keepers.",
    apply(p) {
      p.flags.spectral = true;
    },
  },
];

const COURT_SINGLE_UPGRADES = new Set(["lantern", "bamboo", "echo", "ink"]);

class CourtLoot {
  constructor(game) {
    this.game = game;
  }
  canAcquire(item) {
    return (
      !COURT_SINGLE_UPGRADES.has(item.id) ||
      !this.game.player.items.some((owned) => owned.id === item.id)
    );
  }
  offers(room) {
    if (
      !room.offers ||
      (!room.rewardClaimed &&
        room.offers.some((item) => !this.canAcquire(item)))
    ) {
      const rng = makeRng(room.seed ^ 0x5f3759df);
      const pool = COURT_ITEMS.filter(
        (item) => !this.game.player.items.some((owned) => owned.id === item.id),
      );
      const repeatable = new Set([
        "brush",
        "seal",
        "sandals",
        "cord",
        "weight",
        "banner",
        "mirror",
      ]);
      // Keep the final unowned item, then fill its partner from stackable supplies.
      room.offers = pool.length === 1 ? [...pool] : [];
      const available =
        pool.length >= 2
          ? [...pool]
          : COURT_ITEMS.filter(
              (item) =>
                repeatable.has(item.id) &&
                !room.offers.some((offer) => offer.id === item.id),
            );
      while (room.offers.length < 2)
        room.offers.push(
          available.splice(Math.floor(rng() * available.length), 1)[0],
        );
    }
    return room.offers;
  }
  interact() {
    const g = this.game,
      room = g.room;
    if (!["treasure", "shop"].includes(room.kind)) return false;
    if (room.resolution === "unresolved") return true;
    if (room.rewardClaimed) {
      g.notice = "You have already taken this room’s supplies.";
      g.noticeTime = 2;
      return true;
    }
    const price = room.kind === "shop" ? 3 : 0;
    const offers = this.offers(room);
    g.story.showScene(
      [
        room.title,
        `Choose one supply for this run.${price ? ` Each costs ${price} travel coins. You have ${g.player.coins}.` : " The other stays behind."}\n\n${offers.map((item, i) => `${i + 1}. ${item.name}: ${item.desc} ${item.context}`).join("\n\n")}\n\nThese combat powers are invented for the game. They do not change the judgment of souls or the years in your life record.`,
      ],
      () => {},
      false,
      [
        ...offers.map((item) => ({
          label: `${item.name}${price ? ` · ${price} coins` : ""}`,
          action: () => this.claim(room, item, price),
        })),
        { label: "Leave for now", action() {} },
      ],
      { kind: "supply" },
    );
    return true;
  }
  claim(room, item, price) {
    const g = this.game;
    if (room !== g.room || room.rewardClaimed || g.player.dead) return;
    if (!this.canAcquire(item)) {
      g.notice = "You already have this ability. Choose another supply.";
      g.noticeTime = 3;
      return;
    }
    if (g.player.coins < price) {
      g.notice = `You need ${price} travel coins. You have ${g.player.coins}.`;
      g.noticeTime = 3;
      return;
    }
    g.player.coins -= price;
    room.rewardClaimed = true;
    g.player.addItem(item);
    g.stats.itemsPicked++;
    g.notice = `${item.name} · ${item.desc}`;
    g.noticeTime = 4;
    Sfx.pickup();
  }
  reward(room) {
    if (room.rewardSpawned) return;
    room.rewardSpawned = true;
    if (room.animalOnly) return;
    const rng = makeRng(room.seed ^ 0x6d2b79f5);
    if (room.kind === "boss" || rng() < 0.35)
      room.pickups.push({ kind: "coin", x: 420, y: 295 });
    if (room.kind === "boss" || rng() < 0.2)
      room.pickups.push({ kind: "health", x: 480, y: 295 });
  }
  update() {
    const g = this.game;
    g.room.pickups = g.room.pickups.filter((pickup) => {
      if (dist(g.player.x, g.player.y, pickup.x, pickup.y) > 24) return true;
      if (pickup.kind === "health") {
        if (g.player.hp === g.player.stats.maxHp) return true;
        g.player.heal(1);
      } else g.player.coins++;
      Sfx.pickup();
      return false;
    });
  }
  icon(c, item, x, y) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "#e2c991";
    if (item.icon === "paper") {
      c.fillRect(-12, -18, 24, 34);
      c.fillStyle = "#a35942";
      for (let i = -10; i < 12; i += 6) c.fillRect(-7, i, 14, 2);
    } else if (item.icon === "brush") {
      c.rotate(0.4);
      c.fillStyle = "#b58a51";
      c.fillRect(-3, -19, 6, 30);
      c.fillStyle = "#e1ddd0";
      c.fillRect(-4, 11, 8, 8);
      c.fillStyle = "#233a35";
      c.fillRect(-2, 19, 4, 5);
    } else if (item.icon === "mirror") {
      CourtArt.circle(c, 0, -3, 15, "#bb9856");
      CourtArt.circle(c, 0, -3, 11, "#9dc6c4");
      c.fillStyle = "#c9a363";
      c.fillRect(-3, 10, 6, 12);
    } else if (item.icon === "lantern") {
      c.fillStyle = "#aa5e40";
      c.fillRect(-12, -13, 24, 27);
      c.fillStyle = "#f0d78b";
      c.fillRect(-7, -10, 14, 20);
      c.fillRect(-2, -21, 4, 7);
    } else if (item.icon === "sandals") {
      for (const dx of [-9, 7]) {
        c.fillStyle = "#b78f59";
        c.fillRect(dx - 5, -13, 10, 26);
        c.fillStyle = "#e1c594";
        c.fillRect(dx - 5, -4, 10, 4);
      }
    } else if (item.icon === "cord") {
      c.strokeStyle = "#c5b479";
      c.lineWidth = 4;
      c.strokeRect(-12, -12, 24, 24);
      c.fillStyle = "#a86d4e";
      c.fillRect(-4, -5, 8, 10);
    } else {
      c.fillStyle = item.icon === "weight" ? "#9f9177" : "#bc784e";
      c.fillRect(-13, -2, 26, 18);
      c.fillRect(-7, -13, 14, 12);
      c.fillStyle = "#dec18b";
      c.fillRect(-9, 11, 18, 3);
    }
    c.restore();
  }
  draw(c) {
    const g = this.game,
      room = g.room;
    for (const pickup of room.pickups) {
      CourtArt.circle(c, pickup.x, pickup.y + 4, 10, "#09151788");
      CourtArt.circle(
        c,
        pickup.x,
        pickup.y,
        7,
        pickup.kind === "health" ? "#db7770" : "#e6bd68",
      );
      CourtArt.text(
        c,
        pickup.kind === "health" ? "+" : "·",
        pickup.x,
        pickup.y + 4,
        13,
        "#fff2ce",
        "center",
      );
    }
    if (
      ["treasure", "shop"].includes(room.kind) &&
      room.resolution !== "unresolved"
    ) {
      for (const [i, item] of room.offers.entries()) {
        const x = 390 + i * 120;
        CourtActors.oval(
          c,
          x,
          237,
          28,
          7,
          room.rewardClaimed ? "#293735" : "#bca16c44",
        );
        c.strokeStyle = room.rewardClaimed ? "#64746a" : "#c3a671";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(x, 237, 28, 7, 0, 0, TAU);
        c.stroke();
        if (!room.rewardClaimed) {
          this.icon(c, item, x, 214);
          CourtArt.text(c, item.name, x, 282, 11, "#eee4cb", "center");
        }
      }
      CourtArt.text(
        c,
        room.rewardClaimed ? "Supplies taken" : "E · choose a supply",
        450,
        315,
        13,
        "#ebdcae",
        "center",
      );
    }
  }
}
