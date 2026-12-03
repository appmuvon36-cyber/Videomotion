// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
import { textures } from './engine/toon.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'); const PORTRAIT = Q.get('portrait') === '1'; if (PORTRAIT) { cv.width = 1080; cv.height = 1920; } const g = cv.getContext('2d');
await Promise.all(['700 80px Oleo', '80px Slab', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
const KEYS = ['logo:assets/logo.png', 'dash_freelancer:assets/ui/dash_freelancer.jpg', 'dash_vendor:assets/ui/dash_vendor.jpg', 'mk_ops_annot:assets/ui/mk_ops_annot.jpg',
  'mk_catalog_desk:assets/ui/mk_catalog_desk.jpg', 'mk_freelancer:assets/ui/mk_freelancer.jpg', 'mk_upload:assets/ui/mk_upload.jpg', 'mk_register:assets/ui/mk_register.jpg'];
window.IMG = {};
await Promise.all(KEYS.map(s => { const [k, src] = s.split(':'); return new Promise(r => { const im = new Image(); im.onload = () => { IMG[k] = im; r(); }; im.onerror = r; im.src = src; }); }));
textures();
const film = await import('./film.js');
film.setup(window.VO_DUR || {});
window.DUR = film.DUR(); window.EV = film.events(); window.SRT = film.srtCues(); window.SHOTS = film.shots();
window.TEXTS = t => film.texts(t, PORTRAIT);
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.render(g, t, Q); };
if (Q.get('t')) window.render(+Q.get('t'));
window.READY = true;
