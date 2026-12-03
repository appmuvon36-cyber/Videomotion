// The EgvoX workspace, redrawn in HTML (labels from the EgvoX-AI repo: apps/web/workspace/*, lib/onboarding-options.ts).
// Every function: state → HTML string (deterministic). data-a="…" marks anchors the mascot and cursor use.
export const WIN = { x: 110, y: 74, w: 1700, h: 950 };
const ic = d => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICON = {
  grid: ic('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  brief: ic('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  file: ic('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>'),
  tag: ic('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  folder: ic('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  upload: ic('<path d="M16 16l-4-4-4 4"/><path d="M12 12v9"/><path d="M20.4 18.4A5 5 0 0 0 18 9h-1.3A8 8 0 1 0 3 16.3"/>'),
  sparkles: ic('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
  filecheck: ic('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="m9 15 2 2 4-4"/>'),
  wallet: ic('<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v13H5a2 2 0 0 1-2-2V5"/><circle cx="16" cy="13" r="1.3"/>'),
  usercheck: ic('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="m16 11 2 2 4-4"/>'),
  settings: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  globe: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  lock: ic('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  bell: ic('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
  check: ic('<path d="M20 6 9 17l-5-5"/>'),
  shield: ic('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
  moon: ic('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
};
export const NAV = [['overview', 'Dashboard', 'grid'], ['browse', 'Browse Projects', 'search'], ['services', 'Capability Profiles', 'brief'], ['proposals', 'Applications', 'file'],
  ['offers', 'Recruitment Offers', 'tag'], ['tracking', 'Orders / Assignments', 'folder'], ['uploads', 'Uploads (Private)', 'upload'], ['annotation', 'Annotation Jobs', 'sparkles'],
  ['delivery', 'Deliveries', 'filecheck'], ['earnings', 'Earnings / Payouts', 'wallet'], ['profile', 'Profile & Verification', 'usercheck'], ['settings', 'Settings & Security', 'settings']];
const st = o => { let s = ''; if (o && o.op !== undefined && o.op < 1) s += `opacity:${Math.max(0, o.op).toFixed(3)};`; if (o && o.tf) s += `transform:${o.tf};`; return s; };

export function desk() {
  return `<div id="wall"></div><div id="menubar"><b>Browser</b><span>File</span><span>Edit</span><span>View</span><span>History</span><span>Window</span><span class="r"><span>Thu 9:41</span></span></div>`;
}
// S = { url, urlCaret, page:'onboard'|'workspace'|'landing', tab, ...screen state }
export function win(S) {
  const W = WIN;
  return `<div class="win" style="left:${W.x}px;top:${W.y}px;width:${W.w}px;height:${W.h}px">
    <div class="tbar"><div class="lights"><i></i><i></i><i></i></div>
      <div class="url" data-a="url">${ICON.lock}<span>${S.url}</span>${S.urlCaret ? '<span class="ucaret"></span>' : ''}</div></div>
    <div class="body">${S.page === 'onboard' ? onboard(S) : S.page === 'landing' ? landing(S) : shell(S)}</div></div>`;
}

// ───────── onboarding (apps/web/marketplace/IdentityOnboardingViews.tsx)
function onboard(S) {
  const P = [['Egocentric Video Contributor', 'Record first-person activities with a head or chest camera.', 'upload'], ['Data Annotator', 'Label hands, objects and actions to a schema.', 'sparkles'], ['QA Specialist', 'Review captures and labels independently.', 'shield']];
  return `<div class="onb"><img class="onb-logo" src="assets/logo.png"><div class="kicker">egvox.com · Create account</div>
    <h1 data-a="title" style="${st(S.titleSt)}">Freelancer onboarding</h1>
    <p class="mute">Persona — choose one or more roles you qualify for.</p>
    <div class="personas">${P.map(([n, d, i], k) => `<div class="persona ${S.sel && S.sel[k] ? 'on' : ''}" data-a="p${k}" style="${st(S.pst && S.pst[k])}"><div class="pi">${ICON[i]}</div><div><b>${n}</b><small>${d}</small></div><span class="tick">${S.sel && S.sel[k] ? ICON.check : ''}</span></div>`).join('')}</div>
    <div class="row-end"><button class="btn pri ${S.btnHot ? 'hot' : ''}" data-a="submit">Save and submit verification</button></div></div>`;
}
// ───────── workspace shell (apps/web/workspace/WorkspaceShell.tsx)
function shell(S) {
  const nav = NAV.map(([id, l, i]) => `<div class="nav ${S.tab === id ? 'on' : ''} ${S.navHot === id ? 'hot' : ''}" data-a="nav-${id}">${ICON[i]}<span>${l}</span></div>`).join('');
  const titles = { overview: 'Dashboard', services: 'Capability Profiles', offers: 'Recruitment Offers', uploads: 'Uploads (Private)', earnings: 'Earnings / Payouts' };
  return `<aside class="side"><img class="logo" src="assets/logo.png"><div class="plabel">Workspace Persona</div>
      <div class="psel">Freelancer (Contributor / Annotator)<span>▾</span></div><div class="pchip">Video Contributor</div><div class="navs">${nav}</div>
      <div class="me"><i>E</i><div><b>Ada Pratama</b><small>ada@e2e.test</small></div></div></aside>
    <section class="main"><header class="mh"><div><b>${titles[S.tab] || ''}</b><small><span class="tl">egvox.com</span> · Freelancer Workspace</small></div>
      <div class="mhr"><span class="lockline">${ICON.lock} Raw Video Strictly Private · Consented Previews Only</span><span class="ib">EN</span><span class="ib">${ICON.moon}</span><span class="ib bell" data-a="bell">${ICON.bell}${S.unread ? `<em>${S.unread}</em>` : ''}</span></div></header>
      <div class="content">${({ services: capability, offers, uploads, overview: dashboard })[S.tab](S)}</div></section>`;
}
const chips = (opts, sel, pre, hot) => `<div class="chips">${opts.map((o, i) => `<span class="chip ${sel.includes(i) ? 'on' : ''} ${hot === i ? 'hot' : ''}" data-a="${pre}${i}">${sel.includes(i) ? ICON.check : ''}${o}</span>`).join('')}</div>`;
// ───────── Capability Profile (apps/web/shared/CapabilityProfilePanel.tsx)
function capability(S) {
  const C = S.cap || {};
  return `<div class="card big"><div class="ch"><h2>Capability Profile</h2><span class="badge info" data-a="nprice">Price-free listing · no public rates</span></div>
    <div class="grid2">
      <div class="fld"><label>Activities</label>${chips(['Cooking &amp; Kitchen', 'Household Activities', 'Retail &amp; Store Operations'], C.act || [], 'act')}</div>
      <div class="fld"><label>Environments you can access</label>${chips(['Home', 'Kitchen', 'Workshop / garage', 'Warehouse'], C.env || [], 'env')}</div>
      <div class="fld"><label>Device types</label>${chips(['Smartphone', 'Action camera', 'Smart / camera glasses'], C.dev || [], 'dev')}</div>
      <div class="fld"><label>Mounts</label>${chips(['Head strap', 'Chest harness', 'Helmet mount', 'Handheld'], C.mnt || [], 'mnt', C.mntHot)}</div>
      <div class="fld"><label>Max resolution / FPS</label><div class="sel2"><span class="selbox">${C.res ? '1080p Full HD' : 'Select'}</span><span class="selbox">${C.res ? '60 fps' : 'Select'}</span></div></div>
      <div class="fld"><label>Weekly availability (hours)</label><div class="sel2"><span class="selbox wide" data-a="hours">${C.hours || ''}${C.hoursCaret ? '<span class="caret"></span>' : ''}</span><span class="mute sm">h/week</span></div></div>
    </div>
    <div class="row-end"><span class="ok" style="${st({ op: C.saved || 0 })}">${ICON.check} Capability profile saved.</span><button class="btn pri ${C.saveHot ? 'hot' : ''}" data-a="save">Save capability profile</button></div></div>`;
}
// ───────── Recruitment Inbox (apps/web/workspace/RecruitmentViews.tsx)
function offers(S) {
  const O = S.offer || {};
  const status = O.accepted ? `<div class="note ok2" data-a="accnote">${ICON.check} Offer accepted. Confirm the agreement.</div>` : '';
  let h = `<div class="ihead"><h2>Recruitment Inbox</h2><span class="mute">Private Offers · 1 new</span></div>
  <div class="card offer ${O.hot ? 'glow' : ''}" data-a="offer" style="${st(O.st)}">
    <div class="oh"><div><div class="kicker">Recruitment Offer · v1 · expires in 72 h</div><h3>Kitchen activities · head &amp; chest cam</h3><small class="mute">Recruiter: <b>Nordic Robotics Lab</b> <span class="ver">${ICON.shield} verified</span></small></div>
      <span class="badge res" data-a="reserved">${ICON.lock} Funds reserved</span></div>
    <div class="ogrid">
      <div class="of" data-a="o-scope"><label>Work scope</label><p>Cooking sequences, hands in frame, first-person view</p></div>
      <div class="of" data-a="o-vol"><label>Volume</label><p>40 clips · 60–90 s each</p></div>
      <div class="of" data-a="o-dead"><label>Deadline</label><p>Dec 20, 2026</p></div>
      <div class="of" data-a="o-acc"><label>Acceptance criteria</label><p>• Both hands visible<br>• 1080p · 30 fps · no audio<br>• Consent recorded</p></div>
      <div class="of"><label>Fee disclosure</label><p class="mute">Shown in full before acceptance</p></div>
      <div class="of"><label>Units</label><p>Paid per accepted clip</p></div>
    </div>
    <div class="nochat">${ICON.shield} No chat. Use structured counteroffers or clarifications.</div>
    <div class="acts"><button class="btn pri ${O.accHot ? 'hot' : ''}" data-a="accept">Accept offer</button><button class="btn">Submit counteroffer</button><button class="btn">Request clarification</button><button class="btn ghost">Reject</button></div>
    ${status}</div>`;
  if (O.agree) h += `<div class="modal" style="${st(O.agree)}"><div class="mcard" data-a="agree"><div class="kicker">Agreement · Work Order terms v1</div><h3>Confirm the agreement</h3>
     <ul class="terms"><li>Scope, volume and deadline as offered</li><li>License &amp; permitted use: training data, no resale</li><li>Consent duties: participants in frame must consent</li><li>Cancellation &amp; refund terms</li></ul>
     <label class="cb ${O.confirm ? 'on' : ''}" data-a="confirm"><span>${O.confirm ? ICON.check : ''}</span>I confirm these terms</label>
     <div class="row-end"><button class="btn pri ${O.woHot ? 'hot' : ''}" data-a="openwo">Open Work Order</button></div></div></div>`;
  if (O.wo) h += `<div class="wo card" data-a="wo" style="${st(O.wo)}"><div class="kicker">Work Order</div><h3>WO-1042 · Kitchen activities</h3><div class="wos"><span class="badge okb">${ICON.check} Funding confirmed</span><span class="badge">Live</span><span class="mute sm">40 units · due Dec 20</span></div></div>`;
  return h;
}
// ───────── Private uploads + capture spec (MediaViews.tsx, CaptureViews.tsx)
function uploads(S) {
  const U = S.up || {};
  const statusLine = U.p >= 1 ? (U.quar ? `${ICON.shield} File received and placed in quarantine for technical validation.` : 'Registering file…') : U.p > .18 ? 'Uploading (resumable if interrupted)…' : U.p > 0 ? 'Computing SHA-256 checksum…' : '';
  return `<div class="cols"><div class="card spec" data-a="spec"><div class="kicker">Capture specification · v1</div><h3>Kitchen activities · WO-1042</h3>
      <table class="kv"><tr><td>Perspective</td><td>egocentric</td></tr><tr><td>Camera mounting</td><td>head · chest</td></tr><tr><td>Resolution / FPS</td><td>1080p · 30</td></tr><tr><td>Audio policy</td><td>forbidden</td></tr><tr><td>Clip duration</td><td>10–90 s</td></tr></table>
      <label class="cb ${U.ack ? 'on' : ''}" data-a="ack"><span>${U.ack ? ICON.check : ''}</span>I acknowledge this version</label></div>
    <div class="card upl"><div class="ch"><h2>Private uploads</h2><span class="badge okb">${ICON.lock} Storage configured</span></div>
      <div class="drop ${U.drag ? 'hot' : ''}" data-a="drop">${ICON.upload}<b>Video file (MP4, MOV, MKV, WebM)</b><small>Upload video only for funded Work Orders.</small></div>
      ${U.p > 0 || U.file ? `<div class="frow" data-a="frow"><div class="fi">MP4</div><div class="fm"><b>kitchen_P07_001.mp4</b><div class="bar"><i data-a="bar" style="width:${Math.round(Math.min(1, U.p) * 100)}%"></i></div><small class="mono">${statusLine}</small></div>
        <span class="badge ${U.accepted ? 'okb big2' : U.quar ? 'warn' : ''}" data-a="qa">${U.accepted ? ICON.check + ' Accepted' : U.quar ? 'Awaiting QA' : Math.round(Math.min(1, U.p) * 100) + '%'}</span></div>` : ''}
      ${U.sha ? `<div class="sha mono">SHA-256 · 9f2c…e41a · 1080p · 30 fps · 74 s</div>` : ''}</div></div>`;
}
// ───────── Dashboard (WorkspaceShell stats + PersonaDashboard)
function dashboard(S) {
  const D = S.dash || {};
  const stat = (l, v, a) => `<div class="stat" ${a ? `data-a="${a}"` : ''}><small>${l}</small><b>${v}</b></div>`;
  const bars = [0, 0, 0, 0, .25, 1].map((v, i) => `<div class="bc"><i style="height:${Math.round(v * (D.grow ?? 1) * 180)}px"></i><small>${['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]}</small></div>`).join('');
  return `<div class="stats">${stat('Applications', 1)}${stat('Pending invitations', 0)}${stat('Pending screenings', 0)}${stat('Open offers', 0)}${stat('Work Orders', 1, 'wos')}</div>
    <div class="card"><div class="ch"><div><h2>Earnings &amp; work progress</h2><small class="mute">Computed from recorded transactions and work records.</small></div>
      <div class="tog"><span class="${D.cur !== 'IDR' ? 'on' : ''}" data-a="usd">USD</span><span class="${D.cur === 'IDR' ? 'on' : ''}" data-a="idr">IDR</span></div></div>
      <div class="dgrid"><div class="stat2" data-a="units"><small>Accepted units</small><b>${D.units ?? 0}</b></div><div class="stat2"><small>Payout status</small><b class="tl2">${D.paid ? 'Paid out' : 'Eligible'}</b></div>
        <div class="chart" data-a="chart"><small>Earnings vs payouts per month (${D.cur || 'USD'})</small><div class="bars">${bars}</div></div></div></div>`;
}
// ───────── landing (end)
function landing(S) {
  return `<div class="land"><img src="assets/logo.png" data-a="llogo" style="${st(S.l1)}"><h1 style="${st(S.l2)}">Your day, recorded.<br><span class="tl">Your skills, rewarded.</span></h1>
    <div class="lbtns" style="${st(S.l3)}"><button class="btn pri big">Join EgvoX</button><span class="ig">@egvox.robotics</span></div></div>`;
}
