// 30-second ad cutdown: 5 VO clips cut from the full narration (tools/make_c.py), half-beat grid, short tails.
window.CUT = {
  VO: {
    C01: 'Robots are learning to cook, clean and sort boxes. And they learn from you.',
    C03: 'It starts with egocentric video. A camera on your head, a camera on your chest.',
    C07: 'EgvoX is the marketplace that connects it all.',
    C08: 'Record to the project spec, and get paid for every accepted hour of footage.',
    C09: 'Visit www.egvox.com, and follow us at @egvox.robotics.',
  },
  BLOCKS: [
    ['C01', [['arm', 4], ['fromyou', 3]]],
    ['C03', [['headcam', 1], ['chestcam', 1]]],
    ['C07', [['chap5', 1], ['catalogs', 1]]],
    ['C08', [['paid', 1]]],
    ['C09', [['join', 1]]],
  ],
  KIT: [['chestcam', 'cam'], ['catalogs', 'store'], ['paid', 'coin']],
  LEAD: 0.12, TAIL: 0.18, ENDTAIL: 1.5,
};
