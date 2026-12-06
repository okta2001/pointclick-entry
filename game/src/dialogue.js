// Every line anyone says in Warung Kopi Senja. Pak Darma is the one character
// who remembers: what he tells you changes with what you have already done,
// so talking to him twice is never the same conversation.
export const SPEAKERS = {
  SARI: 'Sari',
  DARMA: 'Pak Darma',
  MIKO: 'Miko',
  NARRATOR: '',
};

export const DARMA_LINES = {
  first: {
    speaker: SPEAKERS.DARMA,
    text: 'Evening, Sari. The night bus comes at nine, and your grandmother\u2019s lantern is dark. Light it, or the bus will pass us by in the dark.',
  },
  needKerosene: {
    speaker: SPEAKERS.DARMA,
    text: 'The lantern drinks kerosene, child. My can is behind the counter \u2014 but Miko is asleep on it, and that cat only moves for warm milk.',
  },
  afterMilk: {
    speaker: SPEAKERS.DARMA,
    text: 'Ha! Look at him go. The can is yours now. And Sari \u2014 thank you for the coffee earlier. Your grandmother would be proud.',
  },
  lanternFilled: {
    speaker: SPEAKERS.DARMA,
    text: 'The lantern is full. Now a match, steady hands, and the whole road will glow amber.',
  },
  lanternLit: {
    speaker: SPEAKERS.DARMA,
    text: 'There she burns! I can already hear the bus on the hill. You did it, Sari \u2014 your grandmother\u2019s light, kept.',
  },
  afterWin: {
    speaker: SPEAKERS.DARMA,
    text: 'My daughter\u2019s wedding, and I\u2019ll be there because of you. Save me a cup when I\u2019m back, Sari.',
  },
};

/** What Sari thinks when she looks at each hotspot. */
export const EXAMINE_LINES = {
  lanternUnlit: {
    speaker: SPEAKERS.SARI,
    text: 'Grandmother\u2019s lantern. It has hung here forty years, and tonight it is dark. It needs kerosene, then a match.',
  },
  lanternFilled: {
    speaker: SPEAKERS.SARI,
    text: 'The lantern is full of kerosene now. One match and it will burn.',
  },
  lanternLit: {
    speaker: SPEAKERS.SARI,
    text: 'It burns! Warm light all the way down the road. The bus driver will see us for sure.',
  },
  kettle: {
    speaker: SPEAKERS.SARI,
    text: 'The brass kettle, always steaming. Grandmother said a warung without steam is just a shed.',
  },
  kettleNoCup: {
    speaker: SPEAKERS.SARI,
    text: 'Warm milk, ready to pour \u2014 but I need something to carry it in. There are cups on the shelf.',
  },
  drawer: {
    speaker: SPEAKERS.SARI,
    text: 'The drawer under the counter. Grandmother kept the matches here, next to the sugar and the string.',
  },
  catAsleep: {
    speaker: SPEAKERS.SARI,
    text: 'Miko, asleep on Pak Darma\u2019s kerosene can, exactly where he should not be. He only moves for warm milk.',
  },
  catAwake: {
    speaker: SPEAKERS.SARI,
    text: 'Miko, drinking his milk and pretending he never slept on anything important.',
  },
  cups: {
    speaker: SPEAKERS.SARI,
    text: 'Grandmother\u2019s cups, chipped and beloved. I\u2019ll take one.',
  },
  radio: {
    speaker: SPEAKERS.SARI,
    text: 'The old radio. It has played keroncong for this warung since before I was born.',
  },
  radioOn: {
    speaker: SPEAKERS.SARI,
    text: 'Keroncong drifts over the cliff, and even the sea seems to slow down and listen.',
  },
  coffeeJar: {
    speaker: SPEAKERS.SARI,
    text: 'Coffee beans from the hills above the village, roasted this morning. The smell alone could wake the dead.',
  },
  busStop: {
    speaker: SPEAKERS.SARI,
    text: 'The bus stop. The night bus comes at nine, and without the lantern it will never see us waiting.',
  },
  kerosene: {
    speaker: SPEAKERS.SARI,
    text: 'Pak Darma\u2019s kerosene can. Heavy, honest, and exactly what the lantern is thirsty for.',
  },
};

/** One-off lines for actions that are not conversations. */
export const ACTION_LINES = {
  takeCup: { speaker: SPEAKERS.SARI, text: 'One cup. Now, warm milk from the kettle.' },
  pourMilk: { speaker: SPEAKERS.SARI, text: 'Warm milk, poured slow. Miko will smell this from the roof.' },
  giveMilk: { speaker: SPEAKERS.MIKO, text: 'Mrrrp! Miko abandons the kerosene can at once and laps at the milk, purring like a small engine.' },
  takeKerosene: { speaker: SPEAKERS.SARI, text: 'Got it \u2014 the kerosene can. Now for the lantern.' },
  takeMatches: { speaker: SPEAKERS.SARI, text: 'Matches, dry and ready. Grandmother always kept the box full.' },
  fillLantern: { speaker: SPEAKERS.SARI, text: 'Kerosene glugs into the lantern. It smells of evenings long ago.' },
  lightLantern: { speaker: SPEAKERS.SARI, text: 'It lights! The road glows amber, all the way to the sea.' },
  wrongUse: { speaker: SPEAKERS.SARI, text: 'That won\u2019t work here. Think, Sari \u2014 what does this need?' },
  needMatches: { speaker: SPEAKERS.SARI, text: 'The lantern is full, but I have no match. The drawer under the counter, remember?' },
  needKeroseneFirst: { speaker: SPEAKERS.SARI, text: 'A match now would only burn my fingers \u2014 the lantern is still empty. Kerosene first.' },
  catNeedsMilk: { speaker: SPEAKERS.SARI, text: 'Miko does not move. Not for me, not for anyone \u2014 except warm milk.' },
  win: { speaker: SPEAKERS.NARRATOR, text: 'The night bus stops. Pak Darma climbs aboard, waving from the window, and the lantern burns on over the warung \u2014 grandmother\u2019s light, kept.' },
};
