// Page contract: READY, render(t), DUR, EV, TEXTS. ?portrait=1 → 1080×1920 with the same camera, a wider frame.
const Q = new URLSearchParams(location.search), PORTRAIT = Q.get('portrait') === '1';
const cv = document.getElementById('c'); if (PORTRAIT) { cv.width = 1080; cv.height = 1920; } const g = cv.getContext('2d');
window.__NOSUBS = Q.has('nosubs');
for (const w of [400, 500, 600, 700]) await document.fonts.load(`${w} 40px Jost`);
window.IMG = {}; await new Promise(r => { const im = new Image(); im.onload = () => { IMG.logo = im; r(); }; im.onerror = r; im.src = 'assets/logo.png'; });
const film = await import('./film.js');
film.build(window.VO_DUR || {});
window.DUR = film.DUR; window.EV = film.events(); window.SRT = film.srt();
window.TEXTS = t => film.texts(t, PORTRAIT);
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.render(g, t, Q); };
if (Q.get('t')) window.render(+Q.get('t'));
window.READY = true;
