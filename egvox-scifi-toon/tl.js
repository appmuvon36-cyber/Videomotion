// tl.js — script, shots and timing (single source of truth).
// Line durations come from the real VO files when vo.js lists them (tools/vo.sh), else from a word-count estimate.
import { VO_DUR } from './vo.js';

export const LINES = [
  ['L01', 'BOLT', "Okay. Towel. Simple. Fold in half, fold in half again, and... why is it on my face? Why is it on my FACE?"],
  ['L02', 'DARA', "Bolt. You've been folding that towel for six hours."],
  ['L03', 'BOLT', "Seven! I watched four thousand videos online. They were all filmed from the ceiling!"],
  ['L04', 'DARA', "Yeah. That's your problem."],
  ['L05', 'DARA', "Robots don't need to watch me from across the room. They need to see what I see."],
  ['L06', 'DARA', "Camera on my head. Camera on my chest. That's egocentric video. First person, hands in frame. Every grab, every twist, every fold."],
  ['L07', 'BOLT', "So you just... do chores. And film them."],
  ['L08', 'DARA', "And get paid for every accepted hour of footage. Yep."],
  ['L09', 'BOLT', "Humans get paid to do LAUNDRY?"],
  ['L10', 'BOLT', "Forget laundry. I'll open the EgvoX Gate and download every chore in the multiverse!"],
  ['L11', 'DARA', "That's not how any of this works."],
  ['L12', 'BOLT', "Too late! Going in!"],
  ['L13', 'BOLT', "Whoa. Thousands of robots... and none of them can fold a towel either!"],
  ['L14', 'DARA', "Robot companies are racing to build helpers for homes, warehouses and factories. And they all hit the same wall: not enough real human data."],
  ['L15', 'DARA', "People in the industry say robots may need billions of hours of it. And the data collection and labeling business is growing around thirty percent a year."],
  ['L16', 'BOLT', "Billions? I can't even do one!"],
  ['L17', 'BOLT', "Okay. This is just... a mountain of video."],
  ['L18', 'DARA', "Raw video is just pixels. A robot can't learn from it until someone explains what's happening."],
  ['L19', 'DARA', "That's the Data Annotator. They box the hands and objects, mark every action on the timeline, pick up, cut, place, and track how the fingers move."],
  ['L20', 'BOLT', "So the camera shows the robot... and the annotator tells it what it's looking at."],
  ['L21', 'DARA', "Look at you. Learning."],
  ['L22', 'BOLT', "My labels are perfect. I'll just approve them myself. Approved!"],
  ['L23', 'DARA', "Nope. Quality checks have to be independent. You can't grade your own homework."],
  ['L24', 'DARA', "QA checks the footage against the spec, the labels against the schema, and makes sure everyone on camera gave consent."],
  ['L25', 'BOLT', "Even the cat?"],
  ['L26', 'DARA', "Especially the cat."],
  ['L27', 'BOLT', "Where are we now? It's so... organized."],
  ['L28', 'DARA', "This is EgvoX. The marketplace that connects everyone in this chain."],
  ['L29', 'DARA', "Dataset Vendors publish projects in the Project Catalog. Video Contributors, Data Annotators and QA Specialists list their skills in the Freelancer Catalog."],
  ['L30', 'DARA', "No public price tags. No bidding wars. A Vendor taps Recruit Freelancer and sends a private offer, with the funds reserved before the work starts."],
  ['L31', 'BOLT', "And the big AI companies?"],
  ['L32', 'DARA', "Enterprise buyers sign one contract with EgvoX, and EgvoX runs the whole production. Capture, annotation, QA, delivery."],
  ['L33', 'BOLT', "And all the raw videos?"],
  ['L34', 'DARA', "Uploaded privately. Never on public display."],
  ['L35', 'BOLT', "This world is... beige. Is it broken?"],
  ['L36', 'DARA', "No. This is the most valuable world of all. A normal Tuesday."],
  ['L37', 'DARA', "Cooking, cleaning, fixing a bike, stacking boxes at work. Your everyday activities are exactly what robots need to learn."],
  ['L38', 'DARA', "Record to the project spec, upload privately, and get paid for every accepted hour."],
  ['L39', 'BOLT', "Your boring life... is premium data."],
  ['L40', 'DARA', "Rude. But yes."],
  ['L41', 'BOLT', "Dara! I trained on your footage. Watch this!"],
  ['L42', 'DARA', "...Okay. That's actually impressive."],
  ['L43', 'BOLT', "Now I'll strap a camera on MY head and earn money too!"],
  ['L44', 'DARA', "Bolt. You're a robot. That's not egocentric data. That's a selfie."],
  ['L45', 'DARA', "Want to turn your everyday activities into income? Join the EgvoX marketplace. Contributors, annotators, QA specialists: there's a seat for you."],
  ['L46', 'DARA', "Visit www dot egvox dot com, and follow us on Instagram at egvox dot robotics."],
  ['L47', 'BOLT', "And tell them Bolt sent you!"],
].map(([id, sp, text]) => {
  const words = text.split(/\s+/).length, est = words / (sp === 'BOLT' ? 2.9 : 2.5) + .45;
  return { id, sp, text, d: VO_DUR[id] ?? est, real: VO_DUR[id] != null };
});
export const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
// on-screen caption text (the VO says "www dot egvox dot com"; the caption shows the address)
export const CAPTION = { L46: 'Visit www.egvox.com, and follow us on Instagram @egvox.robotics.' };

// shots: [id, world, kind, lines, pre, post, min]
const SH = [
  ['s01a', 'home', 'kitchenWide', ['L01'], 1.2, .3],
  ['s01b', 'home', 'daraDoor', ['L02'], .2, .2],
  ['s01c', 'home', 'boltCU', ['L03'], .1, .2],
  ['s01d', 'home', 'daraCU', ['L04'], .1, .7],
  ['s02', 'home', 'title', [], 0, 0, 3.4],
  ['s03a', 'home', 'rigTwo', ['L05'], .3, .2],
  ['s03b', 'home', 'rigInsert', ['L06'], .2, .4],
  ['s03c', 'home', 'boltCU', ['L07'], .1, .2],
  ['s03d', 'home', 'daraMed', ['L08'], .1, .2],
  ['s03e', 'home', 'boltGlitch', ['L09'], .05, .5],
  ['s04a', 'home', 'gateOpen', ['L10'], .2, 1.0],
  ['s04b', 'home', 'daraCUglow', ['L11'], .1, .3],
  ['s04c', 'home', 'gateJump', ['L12'], .1, 1.3],
  ['s05a', 'factory', 'factoryWide', ['L13'], 1.0, .2],
  ['s05b', 'factory', 'factoryScreen', ['L14'], .2, .3],
  ['s05c', 'factory', 'billboard', ['L15'], .2, .4],
  ['s05d', 'factory', 'boltCU', ['L16'], .1, 1.0],
  ['s06a', 'swamp', 'swampWide', ['L17'], 1.0, .2],
  ['s06b', 'swamp', 'daraMed', ['L18'], .1, .2],
  ['s06c', 'swamp', 'annotInsert', ['L19'], .2, .5],
  ['s06d', 'swamp', 'boltCU', ['L20'], .1, .2],
  ['s06e', 'swamp', 'daraCU', ['L21'], .1, 1.0],
  ['s07a', 'qa', 'qaStamp', ['L22'], 1.0, 1.1],
  ['s07b', 'qa', 'daraMed', ['L23'], .1, .2],
  ['s07c', 'qa', 'checklist', ['L24'], .2, .3],
  ['s07d', 'qa', 'boltWhisper', ['L25'], .1, .2],
  ['s07e', 'qa', 'catStamp', ['L26'], .1, 1.2],
  ['s08a', 'market', 'marketWide', ['L27'], 1.2, .2],
  ['s08b', 'market', 'logoScreen', ['L28'], .2, .3],
  ['s08c', 'market', 'catalogs', ['L29'], .2, .3],
  ['s08d', 'market', 'recruit', ['L30'], .2, .3],
  ['s08e', 'market', 'boltCU', ['L31'], .1, .2],
  ['s08f', 'market', 'enterprise', ['L32'], .2, .3],
  ['s08g', 'market', 'boltCU', ['L33'], .1, .2],
  ['s08h', 'market', 'vault', ['L34'], .2, 1.0],
  ['s09a', 'beige', 'beigeWide', ['L35'], 1.2, .2],
  ['s09b', 'beige', 'daraMed', ['L36'], .1, .3],
  ['s09c', 'beige', 'montage', ['L37'], .2, .3],
  ['s09d', 'beige', 'earnings', ['L38'], .2, .3],
  ['s09e', 'beige', 'boltWhisper', ['L39'], .1, .3],
  ['s09f', 'beige', 'daraCU', ['L40'], .1, 1.3],
  ['s10a', 'home', 'homeBack', ['L41'], .9, .2],
  ['s10b', 'home', 'foldInsert', [], 0, 0, 2.6],
  ['s10c', 'home', 'daraCU', ['L42'], .2, .3],
  ['s10d', 'home', 'boltCam', ['L43'], .1, .2],
  ['s10e', 'home', 'selfie', ['L44'], .1, 2.4],
  ['s11', 'end', 'cta', ['L45', 'L46', 'L47'], .4, 3.6],
];

const GAP = .3;
export const SHOTS = [];
let t = 0;
for (const [id, world, kind, ids, pre = .2, post = .2, min = 0] of SH) {
  const s = { id, world, kind, t0: t, lines: [] };
  let c = t + pre;
  ids.forEach((lid, i) => { const L = LINE[lid]; s.lines.push({ ...L, t0: c, t1: c + L.d }); c += L.d + (i < ids.length - 1 ? GAP : 0); });
  s.t1 = Math.max(c + post, t + min);
  SHOTS.push(s); t = s.t1;
}
export const DUR = +t.toFixed(3);
export const ALL_LINES = SHOTS.flatMap(s => s.lines);
export const shotAt = tt => SHOTS.find(s => tt >= s.t0 && tt < s.t1) || SHOTS[SHOTS.length - 1];
export const lineAt = tt => ALL_LINES.find(l => tt >= l.t0 && tt < l.t1);
export const speaking = (sp, tt) => { const l = lineAt(tt); return l && l.sp === sp ? l : null; };
