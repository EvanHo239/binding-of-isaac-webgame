"use strict";

// Readings supply events and religious agency; court placement and playable actions are adaptations.
const COURT_PROCEEDINGS = {
  1: {
    stage: "Examination",
    title: "Answer for your own conduct",
    object: "mirror",
    place: {
      x: 475,
      y: 225,
    },
    purpose:
      "Examine the mirror to see how the court uncovers a hidden deed. Then give your own testimony to the clerk on the left.",
    steps: [
      {
        action: "Examine the mirror",
        title: "The mirror reveals a dishonest sale",
        text: "The mirror reveals a grain seller using a bowl that holds less than his customers paid for. His cheating is visible here, even if his buyers never discovered it. The clerk explains that reports from the living world also record people’s deeds. Now approach the clerk on the left to give your own account.",
      },
      {
        place: {
          x: 335,
          y: 240,
        },
        action: "Give your own testimony",
        title: "Neither evil nor good",
        text: "Asked what good and harm you did while alive, you answer that you did neither. The clerk records your testimony. You have avoided wrongdoing, but the question of what good you did remains. The officials will examine the cause of your death when they consult the lifespan register.",
      },
    ],
    result:
      "Your answer is recorded. Continue through the court to the next judge.",
    aftermath:
      "The clerk has recorded your testimony: you did neither good nor evil. This hearing is complete. Continue through the guarded passage; officials farther ahead will check why your life was interrupted.",
    combat: "The captain enforces detention while the records are checked.",
    source: "Zhao Tai, printed pp. 133–134; A-series Court 1 mirror.",
    adaptation:
      "The dialogue, playable action and placement within this ten-court route are adaptations.",
  },
  2: {
    stage: "Conduct",
    title: "Learn how the court judges conduct",
    object: "testimony",
    place: {
      x: 535,
      y: 225,
    },
    purpose:
      "Read the conduct record on the left, then the teaching on the right. Together they explain what the court examines and how a person can live well.",
    steps: [
      {
        place: {
          x: 470,
          y: 225,
        },
        action: "Read the conduct record",
        title: "What the officials record",
        text: "The clerk opens the record of your life. It concerns what you did, what you said and what you intended. A good reputation cannot reveal everything about a person’s conduct. Move to the document on the right to hear the teaching on living well.",
      },
      {
        place: {
          x: 600,
          y: 225,
        },
        action: "Learn the rules for avoiding harm",
        title: "Practice during life",
        text: "The official names the Five Precepts: rules against killing, stealing, sexual misconduct, lying and using intoxicants such as alcohol. He also describes the Ten Virtues: teachings about actions, speech and thought. They include avoiding killing and stealing, refusing cruel or divisive speech, and resisting greed and anger.\n\nAlmsgiving means giving help with compassion. The official says that Buddhist practice and compassionate giving can lead to rebirth in the House of Good Fortune, where people live peacefully. Avoiding harm and actively helping others belong together.",
      },
    ],
    result:
      "You have read the conduct record and heard the teaching. Continue onward.",
    aftermath:
      "You have heard the official’s teaching: avoid harmful actions, speech and intentions, and give help with compassion. These practices concern how you live. Continue through the passage guarded by Wuchang and Horse Face.",
    combat:
      "Wuchang and Horse Face enforce the passage; they do not decide this case.",
    source: "Zhao Tai, printed pp. 133–134; A-series Court 2 records.",
    adaptation:
      "The dialogue, playable action and placement within this ten-court route are adaptations.",
  },
  3: {
    stage: "Service",
    title: "Repair the bank and receive an appointment",
    object: "waterworks",
    place: {
      x: 535,
      y: 255,
    },
    purpose:
      "Direct the repairs at the riverbank, then return to the clerk on the left for your inspection appointment. The transport office can provide a shorter route once you have permission.",
    steps: [
      {
        event: "waterworksService",
        action: "Help shore up the riverbank",
        title: "Service at the waterworks",
        text: "You direct the workers as they carry earth to reinforce the riverbank. The work gives you time to consider what you left undone while alive. You regret how little good you did for others. Once the bank is secure, return to the clerk on the left for your next assignment.",
      },
      {
        place: {
          x: 335,
          y: 240,
        },
        event: "inspectionAppointment",
        action: "Receive permission to inspect",
        title: "From service to inspection",
        text: "The official appoints you to supervise and inspect the hells. You may now visit the prisons, observe their punishments and speak with the people held there. Take this appointment to the transport office for a horse and papers allowing a shorter route. Your request to return home is still awaiting a decision.",
      },
    ],
    result:
      "Inspection authorized. Visit the transport office for the shorter route.",
    aftermath:
      "The riverbank repairs are complete, and you now have permission to inspect the prisons. The transport attendant can issue a horse and papers for the shorter staff passage. You may also follow the longer route through the guard rooms.",
    combat:
      "The gate guards restrict passage. Inspection papers let you bypass two patrols.",
    source: "Zhao Tai, printed p. 134: waterworks service and inspection.",
    adaptation:
      "Zhao Tai directs more than a thousand workers and labors day and night before his later appointment. One short interaction represents that extended service. The numbered court, dialogue and shortcut are game adaptations.",
  },
  4: {
    stage: "Harm and punishment",
    title: "Record the grain seller’s fraud",
    object: "measure",
    place: {
      x: 450,
      y: 225,
    },
    purpose:
      "Compare the dishonest bowl with the standard measure. Then bring the customer’s account to the clerk on the left so the case includes the buyer’s loss.",
    steps: [
      {
        action: "Compare the grain measures",
        title: "Paid for a full measure",
        text: "The bowls look similar, but the merchant’s has a raised bottom. It holds less grain while appearing full. Every customer paid for food they did not receive. Take this finding and the customer’s account to the clerk on the left.",
      },
      {
        place: {
          x: 335,
          y: 240,
        },
        action: "Attach the customer's account",
        title: "What punishment cannot restore",
        text: "The merchant admits keeping the difference on each sale. You add the customer’s account: the missing grain left a household short of food. His punishment exposes the fraud, but it cannot restore the meals they missed. The clerk records the offense and the people it harmed.",
      },
    ],
    result:
      "The false measure and the customer’s loss are recorded. The doors are open.",
    aftermath:
      "The clerk has recorded the false measure and the food it cost the customer’s household. The merchant remains under judgment. The onward route leads through the Scales Warden’s passage to the court’s departure room. Walk through its south ONWARD door to leave this court.",
    combat:
      "The Warden’s falling weights adapt the merchant’s punishment into combat. Defeating him opens your route.",
    source: "Brashier A-series, Court 4: false measures and scales.",
    adaptation:
      "The grain merchant’s dialogue, raised-bottom bowl and customer’s account are invented from the depicted false-measure punishment; no later rescue is claimed.",
  },
  5: {
    stage: "Different outcomes",
    title: "Find your family among the prisoners",
    object: "procession",
    place: {
      x: 240,
      y: 325,
    },
    purpose:
      "Approach your relatives beside the burning sword tree. Then watch the procession on the left: that group has permission to depart, while your relatives remain.",
    steps: [
      {
        place: {
          x: 485,
          y: 320,
        },
        event: "sufferingRelatives",
        action: "Approach the suffering relatives",
        title: "Your own family among the prisoners",
        text: "The official explains that the burning sword tree punishes people who cursed and robbed others, harming good and kind people. Among the weeping prisoners, you recognize your dead parents and younger brother. The account does not say what each of them did.\n\nYou want to help them, but no release order has been given. Across the hall, an escort prepares a different group to leave.",
      },
      {
        action: "Witness the procession",
        title: "An order to leave the punishments",
        text: "The escort reads the order and leads this group toward the Western Heaven, a blessed destination beyond the punishments shown here. You step aside to let them pass. Your relatives remain among the prisoners. You continue onward to learn how help can reach the dead.",
      },
    ],
    result:
      "You have met the relatives and watched the separate procession depart.",
    aftermath:
      "The procession has left for the Western Heaven. Your relatives remain among the prisoners, with no order for their release. Continue through the blade rooms to the next court, where you will learn how religious aid can reach the dead.",
    combat:
      "The blade attacks draw on punishments for robbery and harm. The procession departs under a separate order.",
    source:
      "Zhao Tai, printed p. 134; A-series Court 5 sword landscape and procession.",
    adaptation:
      "The burning sword tree, prison official’s explanation and relatives come from Zhao Tai; the separate favorable procession comes from the court painting. The reading does not explicitly identify Zhao’s relatives as the three people released in the later episode. Their placement together in Court 5 and the dialogue are adaptations. The account does not identify each relative’s individual offense.",
  },
  6: {
    stage: "Help for the dead",
    title: "Learn how religious aid brings release",
    object: "rites",
    place: {
      x: 450,
      y: 370,
    },
    purpose:
      "Begin at the temple display on the left. Then hear the envoys’ release orders on the right, and approach the Buddha below to witness the wider release.",
    steps: [
      {
        place: {
          x: 190,
          y: 235,
        },
        event: "familyRites",
        action: "Read about the families’ ceremonies",
        title: "Rites reported by the envoys",
        text: "The envoys describe what the three prisoners’ families did: they hung streamers and canopies in a temple, burned incense and recited the Lotus Sutra, a Buddhist sacred text. They also made religious promises on the prisoners’ behalf, seeking relief from the consequences of their past wrongs.\n\nThe display illustrates those ceremonies in the living world. Approach the envoys on the right to hear the resulting orders.",
      },
      {
        place: {
          x: 600,
          y: 235,
        },
        event: "releaseOrders",
        action: "Hear the release orders",
        title: "Three prisoners are released",
        text: "The envoys order the prison officials to release the three people whose families performed the ceremonies. They change into ordinary clothes and leave for the House of Good Fortune, where the story says they can live peacefully. Their families’ religious support has brought relief through the court’s orders. Continue toward the Buddha below.",
      },
      {
        event: "collectiveRelease",
        action: "Witness the Buddha’s release of prisoners",
        title: "Release beyond a single family",
        text: "A golden-faced figure sits on a seat supported by lions. An official identifies him as the Buddha, who saves suffering beings. He declares that beings in the hells and other painful conditions of existence are to be freed.\n\nZhao Tai’s account describes nineteen thousand people emerging and the hells becoming empty. Ten people then ascend toward heaven. You witness the departures; your own request to return home still awaits the lifespan record.\n\nThis scene follows Zhao Tai’s account. The courts ahead bring together other teachings and painted scenes; they do not show these released prisoners being confined again.",
      },
    ],
    result:
      "The releases are recorded. The side-hall attendant can offer an onward escort.",
    aftermath:
      "The three prisoners have left for the House of Good Fortune, and the Buddha has declared a wider release. You still need to reach your lifespan register. Visit the side-hall attendant for an escort to the next court, or follow the passage guarded by the Hammer Warden.",
    combat:
      "The hammer blocks the guarded route. The side-hall attendant can offer an onward escort.",
    source:
      "Zhao Tai, printed pp. 134–135: rites, release orders and the Buddha.",
    adaptation:
      "The temple display illustrates what the envoys report; Zhao does not visit the families’ temple. The three release recipients are not identified as the grain merchant or explicitly as Zhao’s relatives. The separate side-hall cylinder comes from a later painting and concerns heavenly rebirth. Dialogue and court placement are adaptations.",
  },
  7: {
    stage: "Family ties",
    title: "Remember someone beyond your family",
    object: "remembrance",
    place: {
      x: 205,
      y: 325,
    },
    purpose:
      "Approach the terrace to hear the soul without surviving relatives. Record a promise to include people without family in the religious observances you support after returning.",
    steps: [
      {
        action: "Hear the soul without family",
        title: "Who will help someone without relatives?",
        text: "Your household is keeping watch because your body still holds warmth and remains flexible. The soul beside you has no surviving relatives to arrange ceremonies.\n\nYou promise that, if you return, your religious support will include people without families of their own. You record the promise. The soul remains here; fulfilling it will require action in the living world.",
      },
    ],
    result:
      "Your promise to support people without surviving relatives is recorded.",
    aftermath:
      "A second light beside your family’s light marks your promise to the waiting soul. When you return, you will support religious observances for the dead without surviving relatives. Your visit to the terrace is complete; continue through the guarded passage.",
    combat:
      "The cauldron and crushing attacks block your route; the terrace is a safe place to hear the waiting soul.",
    source:
      "A-series Court 7 terrace; Zhao Tai, printed pp. 132–133: preserved body.",
    adaptation:
      "The unsupported soul and your pledge are invented; the terrace’s interpretation varies across sources.",
  },
  8: {
    stage: "Animals and rebirth",
    title: "Read the animal punishments and rebirth record",
    object: "animal",
    place: {
      x: 535,
      y: 225,
    },
    purpose:
      "Read the mortar-and-pestle caption, then the transformation register below and to the right. Speak to the official at the desk separately if you want to borrow help for the hungry-spirit road.",
    steps: [
      {
        action: "Read the punishment caption",
        title: "Different punishments, different offenses",
        text: "The writing beside the mortar and pestle says the people punished here killed oxen. In a separate scene, dogs attack people who killed dogs. The cattle pit punishes different wrongs: secretly harming others, or planning harm and shifting the blame to someone else. Each caption explains why the people in that scene are being punished.\n\nNow move to the register below and to the right to examine another consequence: people taking animal forms after death.",
      },
      {
        place: {
          x: 680,
          y: 340,
        },
        event: "transformationRecord",
        action: "Read the transformation register",
        title: "Conduct shapes another life",
        text: "The register illustrates Zhao Tai’s City of Receiving Transformation. People who never heard Buddhist teaching have finished their judgment. Officials record their names and deeds before they take new forms: thieves and robbers become pigs or sheep; people who refused to repay debts may become horses or oxen.\n\nThese examples come from Zhao Tai’s account. They describe another life after judgment, separate from the animals retaliating in the punishment paintings.",
      },
    ],
    result:
      "The punishment caption and transformation record are read. You can continue.",
    aftermath:
      "You have read why people are punished in this painting and how people take new forms after judgment. Being punished in a court and beginning another life are separate events. Continue through the court, or ask the official at the desk about borrowing help for the hungry-spirit road.",
    combat:
      "Dogs and cattle become obstacles in the game’s combat passages. Animal patrols grant no loot.",
    source:
      "Brashier A-series Court 8: A08d (dogs), A08e (mortar and pestle), A08g (cattle pit); Zhao Tai, printed pp. 135–136: transformations.",
    adaptation:
      "The transformation register is an illustrative exhibit placed in Court 8 by the game. Zhao Tai describes a separate city, not this numbered court. Dialogue and combat are adaptations.",
  },
  9: {
    stage: "Continuing care",
    title: "Record the daughter’s help for her father",
    object: "memorial",
    place: {
      x: 675,
      y: 355,
    },
    purpose:
      "Approach the marked document below the living-world illustration. Record the daughter’s dedication: it names her father as the person she intends her religious act to help.",
    steps: [
      {
        action: "Record the daughter’s dedication",
        title: "Care that continues",
        text: "The report names the daughter’s dead father as the intended recipient of her religious act. She has paid for an image of the Buddha and dedicated its merit to him. She also intends to continue supporting observances after the funeral.\n\nYou record her dedication. The report establishes her support; it contains no decision releasing her father. If you return home, you too can make care for the dead a continuing practice.",
      },
    ],
    result:
      "The clerk’s copy names the father. His daughter’s continuing religious support is recorded.",
    aftermath:
      "The clerk’s record names the father as the recipient of his daughter’s dedication. Her support will continue through later observances. Your work in the memorial hall is complete. Cross the guarded passage to reach Court 10 and the officials who hold your lifespan register.",
    combat:
      "The heated pillar comes from a punishment for fraudulent medicine. The dedication is recorded in the safe hall.",
    source:
      "Teiser, printed p. 7; Brashier A-series Court 9 memorial observance.",
    adaptation:
      "The daughter, father, clerk’s report and framed living-world scene are fictional illustrations of the documented memorial practice. The Buddha image is an artistic choice; the source describes commissioning a scripture or an image without specifying this scene.",
  },
  10: {
    stage: "Departure",
    title: "Check the orders before seeking your life record",
    object: "dispatch",
    place: {
      x: 535,
      y: 225,
    },
    purpose:
      "Read the two destination orders on the right, then ask the clerk on the left about past wrongs. Afterward, reach the original register beyond the final guard.",
    steps: [
      {
        action: "Check the destination orders",
        title: "Two people, two decisions",
        text: "One order sends a waiting soul into a new life. Your file asks whether the life you already had ended too soon. The clerk keeps the requests separate. Before crossing the final guarded passage, speak to the clerk on the left about whether past wrongs can be removed.",
      },
      {
        place: {
          x: 335,
          y: 240,
        },
        action: "Ask about past wrongs",
        title: "Can past wrongs be removed?",
        text: "The clerk explains why Zhao Tai was an inspector rather than a punished prisoner: the supervisor found that he had committed no sins. His appointment was not a sentence for a crime.\n\nZhao then asked whether someone’s accumulated wrongs could be removed. The supervisor called for diligent Buddhist practice without breaking the precepts—the rules against harmful conduct—and said those wrongs could be wiped out.\n\nThe clerk also recalls Zhao Tai’s earlier testimony: neither evil nor good. His account describes people in that condition living peacefully in a ghost city for a thousand years before human rebirth. That is their destination, not a waiting period imposed on you. Reach the original register next; it will determine whether your existing life should continue.",
      },
    ],
    result:
      "The orders and teaching are recorded. Reach the old register beyond the final guard.",
    aftermath:
      "You have checked the departure orders and heard how Buddhist practice can remove past wrongs. Your own question remains: were you taken before your life was due to end? Cross the final guarded passage to reach the record keeper and the original lifespan register.",
    combat:
      "The Warden’s banners mark dangerous lanes. Beyond him, a clerk examines the lifespan register.",
    source:
      "Zhao Tai, printed pp. 136–137; A-series Court 10 dispatch platform.",
    adaptation:
      "The dialogue, playable action and placement within this ten-court route are adaptations.",
  },
};
