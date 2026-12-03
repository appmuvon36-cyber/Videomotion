// 60-second cutdown: 7 clips cut from the full narration (tools/make_c.py), no lesson numbers, short tails.
window.CUT = {
  ids: ['V01', 'V03', 'V04', 'V09', 'V11', 'V15', 'V17'],
  VO: {
    V09: 'Next comes the Data Annotator. They draw boxes around hands and objects.',
    V11: 'This is where EgvoX comes in. EgvoX is a marketplace for egocentric video data.',
    V15: 'Flexible work, from home, on your own schedule. And you earn in US dollars for every accepted hour of footage.',
  },
  lead: 0.25, tail: 0.35, endBeats: 6,
};
