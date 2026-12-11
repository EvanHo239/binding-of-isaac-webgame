"use strict";

// Source context and combat instructions. Scene-specific reading notes accompany proceedings.
const COURT_GUIDES = {
  1: {
    meaning:
      "Qin Guang receives the newly dead. Before his court decides what happens to them, each person must answer for their life. The judge hears the case, clerks keep the evidence, and guards carry out his orders. A mirror reveals deeds a person might try to hide.\n\nYou must answer too. But your case also has an unresolved question: were you supposed to die when you did? The court first examines how you lived. Farther ahead, officials will check the record of your allotted lifespan.",
    inspiration:
      "The Arrest Captain carries a sign warning that wrongdoing leads to arrest. His blue robe, ochre cap and sign come from an attendant in the first court painting. The game turns this attendant into the Captain who guards your passage.\n\nQin Guang sits at the judge’s desk, while clerks handle the evidence. You fight the Captain to get through the guarded passage. The hearing remains in the judge’s hands.",
    tactic:
      "Move with WASD and hold an arrow key to fire in that direction. You can move and fire at the same time.\n\nThe Captain alternates a sweeping strike with a rush along a marked lane. A yellow outline shows where damage will occur. Move completely outside it before the strike, then fire during the pause between attacks. After clearing the court and hearing its case, walk through the ONWARD door in the departure room’s south wall.",
    hint: "Move outside the warning, then fire between attacks.",
  },
  2: {
    meaning:
      "What counts as a good life? In Chu Jiang’s court, the records include what people did, said and intended. Avoiding an obvious crime is only part of the question. The officials also ask whether a person showed compassion and helped others.\n\nThe clerk introduces Buddhist precepts, rules for avoiding harm, and almsgiving, giving help with compassion. These teachings explain the standards used to judge a life and the practices that can improve a person’s condition after death.",
    inspiration:
      "Wuchang and Horse Face enforce the court’s orders. Wuchang carries a spiked mace and wears a scarf beneath swept hair. Horse Face wears armor and carries a trident, a three-pronged spear. Both figures appear in the painting used for this court.\n\nIn combat, the mace threatens a broad area while the trident strikes a narrower one. Watch for both enforcers. Chu Jiang, the judge at the desk, hears cases outside the fight.",
    tactic:
      "Wuchang places a wide warning strip near your position. Once it appears, the strip stays in place. Move across its nearest edge before his mace strikes. In the second half of the fight, he alternates horizontal and vertical strips.\n\nHorse Face makes a separate, narrower attack. Watch both warnings and avoid standing between the two enemies. Fire when you have space to move; standing still to finish an attack leaves you exposed.",
    hint: "Avoid Wuchang’s wide strip and Horse Face’s narrow strike.",
  },
  3: {
    meaning:
      "Song Di’s court guards Ghost Gate Pass. Ox Head and Horse Face, enforcers named for their animal heads, stop anyone without permission to pass. An official appointment can open a route that ordinary prisoners cannot use.\n\nYour first assignment is at the waterworks: direct workers reinforcing a riverbank. After that service, you receive permission to inspect the prisons and speak with their inmates. The appointment gives you access to a horse and a shorter route. It does not yet settle whether you can return home.",
    inspiration:
      "Ox Head and Horse Face guard the longer route through the court. Their animal heads identify them as underworld enforcers. Beyond their rooms stands the Gate Executioner, whose broad sword and red-and-green clothing draw on the court painting.\n\nYour inspection appointment allows the transport attendant to issue papers for a staff passage. This shortcut avoids the two escort rooms, but both routes meet at the Executioner’s gate. You must still get past him to continue.",
    tactic:
      "Help at the riverbank, then speak to the clerk to receive your inspection appointment. To take the shorter route, visit the transport office, speak to its attendant and return to the receiving hall. Its lower door now leads past the two guard rooms.\n\nAt the final gate, move up or down to escape a horizontal sword warning. Move left or right to escape a vertical warning. Fire between attacks.",
    hint: "Transport papers skip guards; the final gate still has a boss.",
  },
  4: {
    meaning:
      "A grain seller in Wu Guan’s court cheated his customers with a bowl that held less than it appeared to. They paid for a full measure of grain and took home too little food. He kept the difference.\n\nNow the merchant hangs from a steelyard, a weighing beam with a sliding weight. The punishment turns his dishonest trade against him. Your investigation makes the fraud—and its cost to the families who bought from him—part of the court’s record.",
    inspiration:
      "The Scales Warden operates the weighing machinery. His long beam, hanging weight, ochre cap and red-and-green clothing come from the apparatus and its operator in the painting. During the fight, he drops weights onto marked areas of the floor.\n\nThe grain merchant hanging beside the apparatus is the person being punished. He does not attack you. Defeating the Warden opens the passage; the judge still holds the merchant’s case.",
    tactic:
      "A yellow rectangle appears around the place you were standing when the Warden selected his target. It does not move afterward. Step completely outside the rectangle before the weight falls. You can then fire while he prepares the next drop.\n\nDuring the second half of the fight, a guard approaches as well. Keep enough open space to avoid both the guard and the next weight. The weight rooms before the boss let you practice the same warning-and-drop pattern.",
    hint: "The weight lands on its fixed mark. Move away before impact.",
  },
  5: {
    meaning:
      "In Yama’s court, a burning tree is covered with swords. The prison official explains the punishment: its sufferers cursed and robbed others, harming good and kind people. This episode comes from Zhao Tai, the traveler whose account inspires your journey. The court painting also links the sword tree and knife hill to robbery and theft.\n\nAmong the prisoners, you recognize your dead parents and younger brother. Across the hall, a different group leaves for the Western Heaven, a blessed destination. Your relatives remain behind. You want to learn what help can reach them.",
    inspiration:
      "The Sword-Hill Warden carries a branching pole tipped with pale blades and wears a tiger-patterned waist wrap. His design draws on the painted enforcers among the jagged blades. During the fight, blades rise from marked strips of floor.\n\nYama presides at the judge’s desk. Your relatives wait among the prisoners in the safe hall, where you also see another group departing. Defeating the Warden lets you cross the blade rooms. It grants no release order for your relatives.",
    tactic:
      "The first attack marks a narrow vertical strip. Move left or right until your character is fully outside it. In the second half of the fight, a horizontal strip appears at the same time, forming a cross. You must leave both marked areas before the blades rise.\n\nThe two blade-covered roots in the room block movement and shots. Plan a path around them rather than firing through them. Use the pause after a strike to reposition and attack.",
    hint: "Leave both arms of the blade cross. Roots block your shots.",
  },
  6: {
    meaning:
      "Help can reach the dead from the living world. In Bian Cheng’s court, two envoys—messengers carrying official orders—report that three prisoners’ families have performed Buddhist ceremonies for them. Those ceremonies and vows have led to orders for the prisoners’ release.\n\nYou then witness a wider act of rescue: the Buddha declares a release of suffering beings beyond those three prisoners. The families provide religious support, the envoys deliver orders, and the Buddha brings broader relief. Your role is to witness what each makes possible.",
    inspiration:
      "The Treadle-Hammer Warden operates a lever that lifts and drops a heavy hammer. The machine resembles a tool for pounding grain; the court painting shows it being used for punishment. Its falling blow becomes the danger you must dodge.\n\nThe side hall shows a ceremony that living families hold for ancestors who have died. With help from priests, they draw paper figures through a ritual cylinder. The figures stand for their ancestors leaving hell to begin a new life in heaven. The attendant can also arrange an escort to the next court. The game invents this travel option; it is separate from the ceremony shown here.",
    tactic:
      "The hammer marks a long rectangle before it falls. Step completely outside the outline, wait for the blow, then fire. Each warning stays where it first appeared.\n\nIn the safe hall, read the temple display, hear the messengers’ orders and approach the Buddha. Afterward, you can visit the side-hall attendant. Accepting an escort opens the ONWARD door in that room’s south wall, letting you continue to the next court without fighting the boss. You can explore before using the exit.",
    hint: "Dodge the hammer rectangle, or use the authorized escort.",
  },
  7: {
    meaning:
      "From the King of Mount Tai’s home-viewing terrace, the dead can look toward the households they left behind. You see your surviving family keeping watch over your body. A soul beside you has no relatives left to look for.\n\nFamilies can arrange ceremonies and recite Buddhist teachings on behalf of the dead. The waiting soul has no one to provide that help. Here, you make a promise for your return: support religious observances for people outside your own family as well.",
    inspiration:
      "The Cauldron Warden has a long bird’s beak, a red feathered neck and a stirring pole. He comes from a painted enforcer beside a cauldron, a large vessel used for boiling. In combat, spills from his vessel leave dangerous patches on the floor.\n\nA crushing device elsewhere in the painting supplies his other attack: a brief strike across a broad strip. These dangers belong to the guarded passage. You can speak to the waiting soul safely on the terrace.",
    tactic:
      "A spill is dangerous both when it lands and while its marked area remains visible. Move completely out and do not step back into it too soon. The crushing attack uses a broad strip across the central floor and lasts for a shorter time.\n\nKeep an escape route available before you start firing. Moving into a corner can leave you with nowhere to go when the next spill appears. Visit the safe terrace to hear the court’s case before continuing onward.",
    hint: "Spills stay dangerous after landing. Wait before crossing them.",
  },
  8: {
    meaning:
      "The writing beside each punishment in Ping Deng’s painting explains why people suffer there. Dogs attack people who killed dogs. The mortar and pestle punish people who killed oxen. The cattle pit punishes people who secretly harmed others, or planned harm and shifted the blame to someone else.\n\nA nearby register introduces another idea from Zhao Tai’s journey: after judgment, people take new forms according to their deeds. Animals punishing humans and humans being reborn as animals are different events. You examine the caption first, then the register, to understand both.",
    inspiration:
      "The Mortar-and-Pestle Warden works a long wooden pestle above a stone mortar. The pestle pounds into the mortar’s bowl, turning familiar equipment into a punishment device. His design combines two operators from the court painting. Dogs and charging cattle also threaten the combat route.\n\nHungry spirits block a separate road. An official can lend you resources to satisfy them and make that passage safe. This optional loan adapts Emperor Taizong’s underworld visit in Journey to the West, a different story from Zhao Tai’s journey.",
    tactic:
      "The pestle marks a strip before striking. Leave the strip while watching for approaching dogs and charging cattle. Fire when you have room to dodge the next warning.\n\nIn the receiving hall, read the mortar-and-pestle caption and then the transformation register. For an easier road, speak to the official about borrowing help for the hungry spirits. Accepting makes that road safe and opens a shortcut. The debt is repaid in the ending after you return to life; it does not take coins from your current run.",
    hint: "Avoid the pestle and cattle charge. Borrowing opens a peaceful road.",
  },
  9: {
    meaning:
      "Care for the dead continues after the funeral. Du Shi’s court is associated with the first-year memorial observance, when families can support the dead by sponsoring religious images, scriptures and ceremonies.\n\nThe clerk has received a report from the living world. A daughter has paid for an image of the Buddha and dedicated its merit—the religious benefit of the act—to her dead father. The framed illustration shows her offering at home. Below it, you record whom her dedication is intended to help.",
    inspiration:
      "The Brass-Pillar Warden tends a heated metal column with a large green fan. The court painting’s caption connects this punishment to fraudulent medicine: deceiving people through supposed treatment. The fan and column identify the Warden’s role.\n\nHis fight combines heated floor lanes with projectiles drawn from another painted punishment involving hot metal pellets. The daughter’s dedication is recorded in the safe memorial hall, away from these attacks.",
    tactic:
      "Three vertical lanes heat in sequence. Move out of each yellow outline before it becomes dangerous. Later in the fight, the Warden also fires a spread of pellets. Move through the gaps while watching the next heated lane.\n\nIn the safe memorial hall, record the daughter’s dedication before continuing. After the boss, the route leads to Court 10 and the officials who hold your original life record.",
    hint: "Avoid the heated lane, then move through the pellet gaps.",
  },
  10: {
    meaning:
      "The Wheel-turning King oversees departures into new lives. Clerks check orders and direct souls toward the appropriate gates. Rebirth means beginning another life after death, possibly in a different body or condition.\n\nYou are asking to wake in the body your family has preserved. That requires a different decision: does your original lifespan register show years still to live? Before reaching it, you hear why Zhao Tai was allowed to inspect the prisons and what the official taught him about changing his conduct. Then you face the final guarded passage.",
    inspiration:
      "The Chief Dispatch Warden carries large paper banners, like the officials who direct departing souls in the court painting. In combat, his raised banner signals a dangerous lane across the floor. He guards the last passage to the record keeper.\n\nBeyond him is a safe hall where a clerk examines your lifespan register. Defeating the Warden gets you there. The years already written in the register determine whether you can return to your body.",
    tactic:
      "When the Warden raises his banner, a narrow vertical lane is marked near you. Move left or right until you are fully outside it, then fire between attacks. A guard joins the second half of the battle, so keep a clear route around both enemies.\n\nAfter defeating the Warden, enter the safe life-record hall and read the record keeper’s decision. Your route choices have not added or removed years from the record. If you borrowed passage, the ending also explains how the obligation is fulfilled.",
    hint: "Dodge the marked lane, then reach the record keeper’s hall.",
  },
};
