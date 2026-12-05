// ---------- UI, overlay, main loop ----------
const OV = $('ov'), RAY2 = new THREE.Raycaster(), _ndc = new THREE.Vector2(), _pv = new V3(), _ps = { x: 0, y: 0, z: 0 };
let UI_DIRTY = true, UI_FULL = true, uiClock = 0;
function uiDirty(full) { UI_DIRTY = true; if (full) UI_FULL = true; }
function project(p, o) { _pv.copy(p).project(camera); o.x = ((_pv.x + 1) / 2) * VW; o.y = ((1 - _pv.y) / 2) * VH; o.z = _pv.z; return o; }
function visibleAt(p, tol) {
  _pv.copy(p).project(camera);
  if (_pv.z > 1 || Math.abs(_pv.x) > 0.98 || Math.abs(_pv.y) > 0.98) return false;
  sight(RAY2, _ndc.set(_pv.x, _pv.y));
  const hits = RAY2.intersectObjects(PICKS, false), d = camera.position.distanceTo(p);
  for (let i = 0; i < hits.length; i++) if (solidHit(hits[i])) return hits[i].distance > d - (tol || 0.5);
  return true;
}
const ENT_NAME = {
  uterus: () => 'Uterus', round: k => CAP[k] + ' round ligament', tube: k => CAP[k] + ' fallopian tube', uo: k => CAP[k] + ' utero-ovarian ligament',
  ip: k => CAP[k] + ' infundibulopelvic ligament', ovary: k => CAP[k] + ' ovary', ua: k => CAP[k] + ' uterine vessels', card: k => CAP[k] + ' cardinal ligament',
  usl: k => CAP[k] + ' uterosacral ligament', ureter: k => CAP[k] + ' ureter', iliac: k => CAP[k] + ' external iliac vessels', bladder: () => 'Bladder',
  rectum: () => 'Rectosigmoid', ant: k => 'Broad ligament, anterior leaf', roof: k => 'Broad ligament', post: k => 'Broad ligament, posterior leaf',
  meso: k => CAP[k] + ' mesosalpinx', areolar: () => 'Areolar tissue', vuf: () => 'Vesicouterine peritoneum', vagina: () => (CASE.cervix ? 'Vagina' : S.specimen === 'out' ? 'Vaginal cuff' : 'Vagina over the cup'),
  fibroid: () => 'Fibroid', clot: () => 'Blood clot', cyst: () => 'Ovarian cyst', spill: () => 'Spilled cyst contents',
  stump: () => 'Cervical stump', prom: () => 'Peritoneum over the sacral promontory', civ: () => 'Left common iliac vein', msv: () => 'Middle sacral vessels',
  retro: () => (S.scp && S.scp.clear >= 1 ? 'Anterior longitudinal ligament and presacral space' : 'Opened retroperitoneum'), rvs: () => 'Rectovaginal space', mesh: () => 'Polypropylene mesh',
  // what the dressed pelvis shows through its peritoneum
  cia: k => CAP[k] + ' common iliac artery', eia: k => CAP[k] + ' external iliac artery', eiv: k => CAP[k] + ' external iliac vein', iia: k => CAP[k] + ' internal iliac artery', aorta: () => 'Aorta', ivc: () => 'Inferior vena cava',
  lciv: () => 'Left common iliac vein', rciv: () => 'Right common iliac vein', psoas: k => CAP[k] + ' psoas major', gfn: k => CAP[k] + ' genitofemoral nerve', umb: k => CAP[k] + ' medial umbilical fold', ura: () => 'Median umbilical fold', epi: k => CAP[k] + ' inferior epigastric vessels'
};
const LABELS = [
  ['Uterus', () => _w.set(0, 7.6, 0).applyMatrix4(UT.M), () => S.specimen !== 'out' && !CASE.labels],
  ['Bladder', () => _w.set(BL.c.x, BL.c.y + BL.r.y * 0.9, BL.c.z + 1.0)],
  ['Rectosigmoid', () => { sampleArr(AN.rectumArr, 0.42, _w); _w.y += 1.5; return _w; }],
  ['Vaginal cuff', () => _w.set(0, 0.1, 0).applyMatrix4(VG.M), () => S.specimen === 'out' && !CASE.cervix]
];
for (const k of ['R', 'L']) {
  const G = () => latG(k);
  LABELS.push(
    [CAP[k] + ' round lig.', () => sampleArr(G().round, 0.72, _w)], [CAP[k] + ' tube', () => sampleArr(curG(k).tubeCur, 0.5, _w), () => S.specimen !== 'out'],
    [CAP[k] + ' ovary', () => _w.copy(G().ovC)], [CAP[k] + ' IP lig.', () => sampleArr(G().ridge, 0.8, _w)],
    [CAP[k] + ' ureter', () => ureterMarker(k)], [CAP[k] + ' ext. iliac vessels', () => (AX.on ? sampleArr(AX.c[k].eia.A, 0.62, _w) : sampleArr(AN['iliac' + k].aA, 0.55, _w))],
    [CAP[k] + ' uterosacral lig.', () => sampleArr(AN.side[k].uslArr, 0.5, _w)], [CAP[k] + ' uterine vessels', () => sampleArr(curG(k).ua, 0.3, _w), () => !S.side[k].ua.cut]
  );
}
let labelVis = [], labelT = 0;
function pill(c, x, y, text, col, bg) {
  c.font = '500 12px "IBM Plex Sans", system-ui, sans-serif';
  const w = c.measureText(text).width + 14, h = 20, r = 6;
  x = clamp(x, 4, VW - w - 4); y = clamp(y, 4, VH - h - 4);
  c.fillStyle = bg || 'rgba(8,12,15,0.78)'; c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill();
  c.fillStyle = col || '#dfe8ec'; c.textBaseline = 'middle'; c.fillText(text, x + 7, y + h / 2 + 0.5);
}
const ACT_COL = { seal: '#f0b24a', cut: '#ffffff', bite: '#b79cf0', inject: '#8fd3ff', grasp: '#ffffff', place: '#ffffff' }; // anything else is teal
function drawOverlay(time) {
  const c = OV.getContext('2d'), pr = OV.width / VW;
  c.setTransform(pr, 0, 0, pr, 0, 0); c.clearRect(0, 0, VW, VH);
  const free = freeDepth(), live = S.running && !S.ended;
  if (CTRL.mode === 'mouse' && INP.inside && !(free && (INP.lock || (INP.noLock && live)))) { c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; c.beginPath(); c.arc(INP.x, INP.y, 5, 0, TAU); c.stroke(); }
  if (free && live) drawTipMarkers(c);
  if (!S.running) return;
  if (CTRL.mode === 'hands') drawHandPointers(c);
  const st = STEPS[S.step], pulseR = 1 + 0.12 * Math.sin(time * 5);
  if (S.guided) {
    if (S.bleeders.length) {
      for (const b of S.bleeders) {
        project(b.pt(_w), _ps);
        c.strokeStyle = '#ef5a56'; c.lineWidth = 2.5; c.beginPath(); c.arc(_ps.x, _ps.y, 17 * pulseR, 0, TAU); c.stroke();
        if (b.seal > 0) { c.beginPath(); c.arc(_ps.x, _ps.y, 22, -Math.PI / 2, -Math.PI / 2 + TAU * b.seal); c.stroke(); }
        pill(c, _ps.x + 22, _ps.y - 28, 'Bleeding: hold the ' + instOf('bipolar').short.toLowerCase() + ' here', '#ffd9d7', 'rgba(90,10,10,0.85)');
      }
      if (free) depthGuide(c, S.bleeders[0].pt(_w), 'bipolar');
    } else {
      if (st.path) {
        const pts = st.path();
        if (pts.length > 1) { c.setLineDash([5, 6]); c.strokeStyle = 'rgba(67,198,192,0.85)'; c.lineWidth = 2; c.beginPath(); pts.forEach((p, i) => { project(p, _ps); i ? c.lineTo(_ps.x, _ps.y) : c.moveTo(_ps.x, _ps.y); }); c.stroke(); c.setLineDash([]); }
      }
      const n = stepNext();
      if (free && n && n.act !== 'button' && n.act !== 'pose' && !n.hidden) depthGuide(c, n.p, n.tool || st.tool);
      if (st.dots) for (const d of st.dots()) {
        project(d.p, _ps); c.beginPath(); c.arc(_ps.x, _ps.y, d.done ? 3 : 4.5, 0, TAU);
        if (d.done) { c.fillStyle = 'rgba(95,207,142,0.9)'; c.fill(); } else if (d.vis) { c.strokeStyle = 'rgba(67,198,192,0.95)'; c.lineWidth = 2; c.stroke(); } else { c.strokeStyle = 'rgba(160,175,185,0.35)'; c.lineWidth = 1.5; c.stroke(); }
      }
      if (n && n.act !== 'button') {
        project(n.p, _ps);
        const col = n.hidden ? 'rgba(170,185,195,0.8)' : ACT_COL[n.act] || '#43c6c0';
        if (_ps.z < 1) {
          const x = clamp(_ps.x, 20, VW - 20), y = clamp(_ps.y, 20, VH - 20);
          c.strokeStyle = col; c.lineWidth = 2.5; if (n.hidden) c.setLineDash([4, 5]);
          c.beginPath(); c.arc(x, y, 16 * pulseR, 0, TAU); c.stroke(); c.setLineDash([]);
          if (n.prog > 0) { c.lineWidth = 4; c.beginPath(); c.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(n.prog, 0, 1)); c.stroke(); }
          pill(c, x + 24, y - 30, say(n.label), n.hidden ? '#c5d0d6' : '#0b1014', n.hidden ? 'rgba(8,12,15,0.78)' : col);
        }
      }
    }
  }
  if (S.labels) {
    const all = CASE.labelSet ? CASE.labelSet() : CASE.labels ? LABELS.concat(CASE.labels) : LABELS; // a case may name its own set of things
    if (time > labelT) { labelT = time + 0.3; labelVis = all.map(l => (!l[2] || l[2]()) && visibleAt(l[1](), 0.7)); }
    all.forEach((l, i) => {
      if (!labelVis[i]) return; project(l[1](), _ps);
      const dx = _ps.x < VW / 2 ? -1 : 1, lx = _ps.x + dx * 34, ly = _ps.y - 22;
      c.strokeStyle = 'rgba(223,232,236,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(_ps.x, _ps.y); c.lineTo(lx, ly); c.stroke();
      c.fillStyle = '#dfe8ec'; c.beginPath(); c.arc(_ps.x, _ps.y, 2.2, 0, TAU); c.fill();
      c.font = '500 12px "IBM Plex Sans", system-ui, sans-serif'; const w = c.measureText(l[0]).width + 14;
      pill(c, dx < 0 ? lx - w : lx, ly - 10, l[0]);
    });
  }
  if (S.guided) for (const h of HANDS) { const P = h.pick; if (!h.ptr.on || !P.hit || h.firing || h.grab) continue; const nm = CASE.hover ? CASE.hover(P) : ENT_NAME[P.ent] && ENT_NAME[P.ent](P.side); if (nm) pill(c, h.ptr.x + 14, h.ptr.y + 12, nm); }
  if (CASE.overlay) CASE.overlay(c, time); // what the case itself marks on the picture
}
// Guided free depth: a ring round the step's target closes in as the driven tip nears it in space and turns green
// on arrival, since a flat picture does not show how deep the target lies. Also says when tissue lies between this
// hand's port and the target and the other hand has a clear line.
const GD = { t: -9, blocked: false }, _gd = new V3(), RAYG = new THREE.Raycaster();
function reachFrom(h, p) {
  _gd.copy(p).sub(h.port); const L = _gd.length(); RAYG.set(h.port, _gd.normalize());
  const f = firstShown(RAYG.intersectObjects(PICKS, false));
  return !f || f.distance > L - 0.8;
}
function depthGuide(c, p, tool) {
  // which tip is this about? the mouse's hand, or with hand control the one holding the instrument wanted (else the nearer)
  let h = activeHand();
  if (CTRL.mode === 'hands') { const c2 = HANDS.filter(x => x.inst === tool); h = c2.length === 1 ? c2[0] : HAND.L.tip.distanceTo(p) < HAND.R.tip.distanceTo(p) ? HAND.L : HAND.R; }
  const d = h.tip.distanceTo(p), at = d < 0.6;
  project(p, _tm);
  c.strokeStyle = at ? 'rgba(95,207,142,0.95)' : 'rgba(255,255,255,0.5)'; c.lineWidth = at ? 2.2 : 1.2;
  c.beginPath(); c.arc(_tm.x, _tm.y, 10 + 8 * Math.min(6, d), 0, TAU); c.stroke();
  if (Math.abs(S.t - GD.t) > 0.4) { GD.t = S.t; GD.blocked = !otherHand(h).grab && !reachFrom(h, p) && reachFrom(otherHand(h), p); } // a hand that is holding something is not free to take over
  if (GD.blocked) pill(c, _tm.x + 24, _tm.y + 16, CTRL.mode === 'hands' ? 'Tissue is in the way from the ' + (h.key === 'L' ? 'left' : 'right') + ' port: use the other hand' : 'Tissue is in the way from this port: switch hands (Space)', '#ffe7c2', 'rgba(70,45,5,0.85)');
}
// free depth: a mark at each tip that is touching tissue (amber when pressing in), a faint ring on the driven tip,
// and a prompt while the cursor is free
const _tm = { x: 0, y: 0, z: 0 };
function drawTipMarkers(c) {
  for (const h of HANDS) {
    if (h.exch > 0) continue;
    const _ps = project(h.tip, _tm);
    if (_ps.z > 1 || _ps.x < 0 || _ps.y < 0 || _ps.x > VW || _ps.y > VH) {
      if (CTRL.mode === 'hands' ? HT.slot[h.key].engaged : h.key === ACTIVE) { // a driven tip is out of the picture: mark the edge it lies beyond
        const x = clamp(_ps.z > 1 ? VW / 2 : _ps.x, 16, VW - 16), y = clamp(_ps.z > 1 ? VH - 16 : _ps.y, 16, VH - 16);
        c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); pill(c, clamp(x + 12, 8, VW - 150), clamp(y - 10, 8, VH - 30), 'Instrument tip is out of view');
      }
      continue;
    }
    const hard = h.press > DEPTH.HARD, on = CTRL.mode === 'mouse' && h.key === ACTIVE, driven = CTRL.mode === 'hands' ? HT.slot[h.key].engaged : on;
    if (h.touch) {
      c.strokeStyle = hard ? 'rgba(240,178,74,0.95)' : 'rgba(255,255,255,0.9)'; c.lineWidth = hard ? 2.4 : 1.6;
      c.beginPath(); c.arc(_ps.x, _ps.y, hard ? 9 : 7, 0, TAU); c.stroke();
      c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(_ps.x, _ps.y, 1.8, 0, TAU); c.fill();
    } else if (on) { c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 1; c.beginPath(); c.arc(_ps.x, _ps.y, 4.5, 0, TAU); c.stroke(); }
    if (h.limT > 0) { // held at the edge of the working space: corner marks round the tip
      c.strokeStyle = 'rgba(240,178,74,0.95)'; c.lineWidth = 2; const r = 14, q = 5;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(_ps.x + sx * r, _ps.y + sy * (r - q)); c.lineTo(_ps.x + sx * r, _ps.y + sy * r); c.lineTo(_ps.x + sx * (r - q), _ps.y + sy * r); c.stroke(); }
    }
    if (h.hid && driven && !h.touch) { // the tip has gone behind tissue: show where it is
      c.setLineDash([3, 4]); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.4; c.beginPath(); c.arc(_ps.x, _ps.y, 9, 0, TAU); c.stroke(); c.setLineDash([]);
      pill(c, clamp(_ps.x + 14, 8, VW - 170), clamp(_ps.y - 26, 8, VH - 30), 'Tip is behind tissue');
    }
  }
  if (CTRL.mode === 'mouse' && !INP.lock && !INP.noLock) pill(c, VW / 2 - 150, VH - 34, 'Click the picture to take the instruments. Esc frees the cursor.');
}
// hand control: one reticle per hand, plus a marker on an instrument that is on hold
function drawHandPointers(c) {
  for (const h of HANDS) {
    const s = HT.slot[h.key], col = HCOL[h.key];
    if (h.ptr.on) {
      c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.arc(h.ptr.x, h.ptr.y, s.pinch ? 4 : 7, 0, TAU); c.stroke();
      if (s.pinch) { c.fillStyle = col; c.beginPath(); c.arc(h.ptr.x, h.ptr.y, 2.2, 0, TAU); c.fill(); }
      c.font = '600 10px "IBM Plex Mono", ui-monospace, monospace'; c.fillStyle = col; c.textBaseline = 'middle'; c.fillText(h.key, h.ptr.x + 10, h.ptr.y - 9);
    } else if (HT.status === 'ready') {
      project(h.tip, _ps); if (_ps.z >= 1) continue;
      const x = clamp(_ps.x, 14, VW - 14), y = clamp(_ps.y, 14, VH - 14);
      c.setLineDash([3, 4]); c.strokeStyle = col; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.stroke(); c.setLineDash([]);
      pill(c, x + 12, y - 24, h.key + (htFresh(s) ? ' on hold' : ' no hand'), col);
    }
  }
  // what a camera is losing: a hand at the edge of its view, or gone from it
  if (HT.status === 'ready') {
    let y = 12; // top centre, clear of the messages along the bottom
    for (const h of HANDS) {
      const msg = htWarning(h.key);
      if (msg) { c.font = '500 12px "IBM Plex Sans", system-ui, sans-serif'; const w = c.measureText(msg).width + 14; pill(c, VW / 2 - w / 2, y, msg, '#ffe7c2', 'rgba(70,45,5,0.85)'); y += 26; }
    }
  }
}

// ---------- suture ----------
const _sw2 = new V3();
const SUT = { st: [], tail: new Tube(14, 5, IM.thread), arr: vecArr(9), tarr: vecArr(14) };
for (let i = 0; i < 14; i++) { const t = new Tube(9, 5, IM.thread); t.mesh.visible = false; scene.add(t.mesh); SUT.st.push(t); }
SUT.tail.mesh.visible = false; scene.add(SUT.tail.mesh);
function updateSuture() {
  const L = CASE.sutures();
  for (let i = 0; i < SUT.st.length; i++) {
    const t = SUT.st[i];
    if (L.st[i]) { spline(L.st[i], SUT.arr); t.set(SUT.arr, 0, 1, () => 0.035, null); } else t.mesh.visible = false;
  }
  let nh = null; for (const x of HANDS) if (x.inst === 'needle' && x.exch <= 0 && (!nh || x.ptr.on)) nh = x;
  SUT.tail.mesh.visible = !!(L.on && nh);
  if (L.on && nh) { // the running suture, from where it last left the tissue to the needle
    const e = nh.sub.needle.swage.getWorldPosition(_sw2), a = L.from || _w.copy(e).add(_w2.set(1.6, 1.2, 1.8)), m = _w2.lerpVectors(a, e, 0.5); m.y -= 0.5; m.z += 0.5; // the suture is swaged to the back end of the needle
    spline([a, m, e], SUT.tarr); SUT.tail.set(SUT.tarr, 0, 1, () => 0.03, null);
  }
}

// ---------- DOM ----------
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const KEYS = 'tlh.case.v1';
// the parts of the page that belong to the case in hand: its tray, its list of steps, and its card on the start screen
function buildCaseUI() {
  const tray = $('insts'); tray.innerHTML = '';
  CASE.insts.forEach((t, i) => {
    const b = el('button', 'inst', '<kbd>' + (i + 1) + '</kbd><span>' + instOf(t).short + '</span>');
    b.type = 'button'; b.id = 'inst-' + t; b.title = instOf(t).name + '. ' + instOf(t).use; b.addEventListener('click', () => setInst(ACTIVE, t)); tray.appendChild(b);
  });
  buildChecklist();
  const opts = $('caseOpts'); opts.innerHTML = ''; // what the case lets the trainee choose before starting: one of a row, or (multi) any number of it
  for (const o of CASE.options || []) {
    const r = el('div', 'optrow', '<span>' + o.label + '</span>');
    for (const [v, t, tip] of o.opts) { const on = o.multi ? o.get().includes(v) : o.get() === v, b = el('button', 'tog' + (on ? ' on' : ''), t); b.type = 'button'; b.title = tip; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.addEventListener('click', () => { o.set(v); setCase(CASE.id); }); r.appendChild(b); }
    opts.appendChild(r);
  }
  $('helpStd').hidden = !!CASE.help; $('helpCase').hidden = !CASE.help; // a case that is not an operation explains its own controls
  for (const e of document.querySelectorAll('[data-say]')) e.textContent = say(e.dataset.say); // the lines of the standard help that name an instrument
  $('helpKeys').innerHTML = (CASE.help || []).map(h => '<li><b>' + h[0] + '</b><span>' + h[1] + '</span></li>').join('');
  $('pearlTag').textContent = CASE.pearlTag || 'Pearl';
  if (!SITE) { $('btnBeginHands').hidden = !!CASE.noHands; $('btnBegin').textContent = CASE.noHands ? 'Begin' : 'Begin with the mouse'; }
  const pick = $('caseList'); pick.innerHTML = ''; pick.hidden = Object.keys(CASES).length < 2; // nothing to choose between
  for (const id in CASES) {
    const b = el('button', 'case' + (CASES[id] === CASE ? ' on' : ''), '<b>' + CASES[id].name + '</b><span>' + CASES[id].blurb + '</span>');
    b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', CASES[id] === CASE ? 'true' : 'false'); b.addEventListener('click', () => setCase(id)); pick.appendChild(b);
  }
  $('caseTitle').textContent = CASE.name; $('caseSub').textContent = CASE.sub;
  $('caseBrief').innerHTML = CASE.brief.map(t => '<p>' + t + '</p>').join('');
  $('brandSub').textContent = (SITE ? SITE.label : BUILD) + ' \u00b7 ' + CASE.name.toLowerCase() + CASE.tag;
  $('keyNums').textContent = '1 to ' + CASE.insts.length;
}
function buildChecklist() { // the list of the case's steps, under their phases; a case may let a step be clicked to go to it (jump)
  const list = $('checklist'); list.innerHTML = '<h3>' + (CASE.listTitle || 'Procedure') + '</h3>'; let phase = null, ol = null;
  STEPS.forEach((s, i) => {
    if (s.phase !== phase) { phase = s.phase; list.appendChild(el('h4', null, phase)); ol = el('ol'); list.appendChild(ol); }
    const li = el('li', null, '<i></i><span>' + s.short + '</span>'); li.id = 'cl-' + i; ol.appendChild(li);
    if (CASE.jump) li.addEventListener('click', () => CASE.jump(i));
  });
}
function renderStepCard() {
  const st = STEPS[S.step];
  $('stepNo').textContent = ((CASE.stepWord == null ? 'Step' : CASE.stepWord) + ' ' + (S.step + 1) + ' of ' + STEPS.length).trim(); $('stepPhase').textContent = st.phase;
  $('stepTitle').textContent = say(st.title);
  $('stepText').innerHTML = st.text.map(t => '<li>' + say(t) + '</li>').join('');
  $('stepPearl').textContent = say(st.pearl);
  STEPS.forEach((s, i) => { const li = $('cl-' + i); li.className = (i < S.step || S.ended ? 'done' : i === S.step ? 'cur' : '') + (s.miss ? ' miss' : ''); });
  $('side').scrollTop = 0;
}
const toolName = t => instOf(t).name.split(',')[0];
function renderUI(dt) {
  uiClock -= dt;
  if (UI_FULL) { renderStepCard(); UI_FULL = false; UI_DIRTY = true; }
  if (!UI_DIRTY && uiClock > 0) return;
  uiClock = 0.12; UI_DIRTY = false;
  const st = STEPS[S.step], h = activeHand(), hm = CTRL.mode === 'hands';
  // chips
  let chips = '';
  if (st.tool !== 'any') {
    const has = x => x.inst === st.tool || x.inst === st.alt, ok = hm ? HANDS.some(has) : has(h); // alt: another instrument that does this step's work
    chips += '<span class="chip ' + (ok ? 'ok' : 'no') + '">' + toolName(st.tool) + (hm ? ' in either hand' : ' in the active hand') + '</span>';
    if (st.assist) chips += '<span class="chip ' + (HANDS.some(x => x.inst === st.assist) ? 'ok' : 'no') + '">' + toolName(st.assist) + ' in the other hand</span>';
  }
  let allOk = true;
  for (const e of st.expo || []) { const ok = e.ok(); allOk = allOk && ok; chips += '<span class="chip ' + (ok ? 'ok' : 'no') + '">' + e.label + '</span>'; }
  if (st.hold && !(st.hold.wanted && !st.hold.wanted())) chips += '<span class="chip ' + (holdOK(st.hold) ? 'ok' : 'no') + '">' + say(st.hold.chip) + '</span>'; // what the other hand holds for this step
  if (S.bleeders.length) chips += '<span class="chip crit">Active bleeding: control it first</span>';
  if ($('stepChips').innerHTML !== chips) $('stepChips').innerHTML = chips;
  $('btnExpo').hidden = !(S.guided && st.rec && (!allOk || poseWaits()) && S.running && !S.manipOut);
  $('btnPose').hidden = !(st.rec && !CASE.probe && S.specimen === 'in' && !S.manipOut); // the positioning guide's switch, on the steps that ask for a position
  $('stepBar').style.width = Math.round(clamp(st.frac ? st.frac() : 0, 0, 1) * 100) + '%';
  $('stepProg').textContent = st.progress ? st.progress() : '';
  const b1 = $('stepBtn1'), b2 = $('stepBtn2');
  const show1 = S.running && st.button && !(st.button.hide && st.button.hide());
  b1.hidden = !show1; if (show1) b1.textContent = st.button.label;
  const show2 = S.running && st.button2 && st.button2.show(); b2.hidden = !show2; if (show2) b2.textContent = st.button2.label;
  $('stepPearl').parentElement.hidden = !!(st.noPearl && st.noPearl());
  const ch = st.choices ? st.choices().map((o, j) => '<button type="button" class="mini ' + o.cls + '" data-i="' + j + '">' + o.label + '</button>').join('') : ''; // a step may offer choices
  if (renderUI.ch !== ch) $('stepChoices').innerHTML = renderUI.ch = ch;
  // tray
  for (const k of ['L', 'R']) { const e = $('hand' + k); e.classList.toggle('on', ACTIVE === k); e.querySelector('b').textContent = instOf(HAND[k].exchTo || HAND[k].inst).short + (HAND[k].grab && HAND[k].grab.pull ? ' (holding)' : ''); }
  for (const t of CASE.insts) $('inst-' + t).classList.toggle('on', (h.exchTo || h.inst) === t);
  $('btnCut').disabled = hm ? !HANDS.some(bladed) : !bladed(h);
  $('trayNote').textContent = hm ? 'Number keys and these buttons change the selected hand\'s instrument' : 'The mouse drives the selected hand; the other holds its position';
  // HUD
  $('hudT').textContent = fmtT(S.t); $('hudEBL').textContent = Math.round(S.ebl + (CASE.ebl0 || 0)) + ' mL'; $('hudP').textContent = S.pressure.toFixed(0) + ' mmHg';
  const tg = st.seal ? S.side[st.seal.side][st.seal.ent] : null;
  let prox = null;
  for (const x of HANDS) {
    let state = x.firing ? 'ON' : 'READY';
    if (x.inst === 'bipolar' && x.firing && tg && tg.act && tg.act.by === x.key) state = 'SEAL ' + Math.round(tg.act.p * 100) + '%';
    if (x.inst === 'grasper' || x.inst === 'tenaculum') state = x.grab ? (x.grab.pull ? 'HOLDING' : 'CLOSED') : 'OPEN';
    if (x.inst === 'needle') state = '';
    if (x.inst === 'inject' && x.firing) state = 'INJECTING';
    let tail = '';
    if (hm && HT.status === 'ready' && S.running) { const sl = HT.slot[x.key]; tail = sl.engaged ? '' : HT.clock - sl.tSeen < 0.3 ? '  ON HOLD' : '  NO HAND'; }
    if (freeDepth() && S.running && x.touch && !(x.grab && x.grab.pull)) tail = x.press > DEPTH.HARD ? '  PRESSING' : '  CONTACT';
    if (freeDepth() && S.running && x.limT > 0) tail += '  AT LIMIT';
    const e = $('hudDev' + x.key); e.textContent = x.key + '  ' + instOf(x.inst).hud + (state ? '  ' + state : '') + tail;
    e.className = 'hudline' + (x.firing && (x.inst === 'bipolar' || x.inst === 'hook') ? ' hot' : '') + (!hm && x.key !== ACTIVE ? ' dim' : '');
    if ((hm || x === h) && (x.inst === 'bipolar' || x.inst === 'hook')) { const n = nearestUreter(x.tip); if (!prox || n.d < prox.d) prox = n; }
  }
  const px = $('hudProx');
  if (S.guided && S.running && prox && CASE.ureters) { px.hidden = false; px.textContent = 'URETER ' + prox.d.toFixed(1) + ' cm ' + (prox.k === 'R' ? 'right' : 'left'); px.className = 'hudline ' + (prox.d < 1 ? 'crit' : prox.d < 1.5 ? 'warn' : 'safe'); } else px.hidden = true;
  // metrics + log
  $('mAct').textContent = S.stats.activations; $('mEnergy').textContent = S.stats.energyTime.toFixed(0) + ' s'; $('mInj').textContent = Object.keys(S.injuries).length; $('mNear').textContent = S.stats.nearMiss;
  const ev = S.events.slice(-4).reverse().map(e => '<li class="' + e.type + '"><time>' + fmtT(e.t) + '</time>' + e.text + '</li>').join('');
  if ($('log').innerHTML !== ev) $('log').innerHTML = ev || '<li class="none">No events yet</li>';
  // manipulator
  const P = S.poseGoal;
  const padAt = (e, yaw, pitch) => { const t = pitch < PITCH0 ? ((pitch - LIM.pMin) / (PITCH0 - LIM.pMin)) * 0.5 : 0.5 + ((pitch - PITCH0) / (LIM.pMax - PITCH0)) * 0.5; e.style.left = (50 + (yaw / LIM.yaw) * 42) + '%'; e.style.top = (50 - (t * 2 - 1) * 42) + '%'; };
  padAt($('knob'), P.yaw, P.pitch);
  const to = poseWaits() ? st.rec : null, mark = $('pushTo'); // the positioning guide: where the knob and the slider are to go
  $('knobTo').hidden = !to; if (to) padAt($('knobTo'), to.yaw, to.pitch);
  mark.hidden = !to; mark.dataset.at = to ? Math.round(to.push * 100) : ''; if (to) mark.style.left = 'calc(10px + (100% - 16px) * ' + to.push.toFixed(3) + ')'; // over the middle of the thumb when the slider is there: the track less the thumb's width, and the input's 2 px margin
  if (document.activeElement !== $('push')) $('push').value = Math.round(P.push * 100);
  $('manip').classList.toggle('off', S.manipOut);
  const pb = CASE.probe; $('manipNote').textContent = S.manipOut ? (pb ? 'Probe removed' : 'Manipulator removed') : pb ? 'Vaginal probe' : 'Uterine manipulator';
  $('pushNote').textContent = pb ? 'Push the vault cephalad' : 'Push cup cephalad';
}
function setPoseGoal(p) { if (S.manipOut) return; if (p.yaw != null) S.poseGoal.yaw = clamp(p.yaw, -LIM.yaw, LIM.yaw); if (p.pitch != null) S.poseGoal.pitch = clamp(p.pitch, LIM.pMin, LIM.pMax); if (p.push != null) S.poseGoal.push = clamp(p.push, 0, 1); uiDirty(); }
function showDebrief() {
  const sc = CASE.score(), s = S.stats, row = (k, v, cls) => '<div class="row ' + (cls || '') + '"><span>' + say(k) + '</span><b>' + v + '</b></div>', rows = CASE.debrief(row);
  $('dbTitle').textContent = CASE.dbTitle || 'Case debrief'; $('dbGrade').textContent = sc.grade; $('dbScore').textContent = sc.pts;
  (CASE.dbHeads || ['Deductions', 'Efficiency', 'Safety', 'Technique']).forEach((t, i) => { $('dbH' + i).textContent = t; }); // a case that is not an operation has its own headings
  $('dbA').innerHTML = CASE.dbA ? CASE.dbA(row) : row('Operative time', fmtT(S.t)) + row('Estimated blood loss', Math.round(S.ebl + (CASE.ebl0 || 0)) + ' mL', S.ebl > CASE.eblWarn ? 'warn' : '') + row('Energy activations', s.activations) + row('Energy time', s.energyTime.toFixed(0) + ' s') + row('Instrument exchanges', s.exchanges);
  $('dbB').innerHTML = rows[0]; $('dbC').innerHTML = rows[1];
  $('dbNotes').innerHTML = sc.notes.length ? sc.notes.map(n => '<li>' + n + '</li>').join('') : '<li class="good">' + (sc.clean || 'No deductions. Clean case.') + '</li>';
  $('dbLog').innerHTML = S.events.length ? S.events.map(e => '<li class="' + e.type + '"><time>' + fmtT(e.t) + '</time>' + e.text + '</li>').join('') : '<li class="none">No events recorded</li>';
  $('debrief').hidden = false; uiDirty(true);
}

// ---------- lifecycle ----------
function resetSteps() { for (const s of STEPS) { if (s.reset) s.reset(); if (s.acc != null) s.acc = 0; if (s.cnt != null) s.cnt = 0; if (s.vis) { s.vis = []; s.visT = 0; } s.entered = false; } for (const k in _um) delete _um[k]; }
function resetHands() {
  const hs = CASE.hands || { L: 'grasper', R: 'bipolar' }; // a case may start with other instruments, or with one hand only
  for (const [k, sx] of [['L', -1], ['R', 1]]) {
    const h = HAND[k], inst = hs[k] || 'grasper'; h.sub[h.inst].g.visible = false; h.sub = CASE.kit ? CASE.kit.sub[k] : h.std; h.inst = inst; h.sub[inst].g.visible = true; h.grp.visible = !!hs[k]; // the case's own set of instruments, if it has one
    h.tip.set(3.4 * sx, -0.4, CASE.tipZ); h.goal.copy(h.tip); h.surf.copy(h.tip); h.grab = null; h.exch = 0; h.exchTo = null; h.firing = false; h.open = h.openGoal = 0.7; h.roll = 0;
    h.ptr.on = false; h.pick.hit = false; h.pick.ent = null; h.nearFlag = false; h.lastUp = -9;
    poseFromPoint(h, h.tip); h.touch = false; h.press = h.pressT = 0; h.cmd.dx = h.cmd.dy = h.cmd.dz = 0;
  }
  ACTIVE = 'R'; htResetSlots();
}
function resetWorld(running) {
  const keep = S ? { guided: S.guided, labels: S.labels, posGuide: S.posGuide } : { guided: true, labels: false, posGuide: true };
  S = freshState(); if (CASE.state) CASE.state(S);
  S.guided = keep.guided; S.labels = keep.labels; S.posGuide = keep.posGuide; S.running = running;
  resetSteps(); resetHands();
  for (const m of DECALS) m.parent && m.parent.remove(m); DECALS.length = 0;
  for (const f of FX.puff.concat(FX.blood, FX.spark)) { f.life = 0; f.s.visible = false; }
  VG.dirty = true; VG.pose.yaw = 0; VG.pose.pitch = PITCH0; VG.pose.push = 0;
  CAM.userIns = 0; CAM.pan.set(0, 0, 0);
  for (const k in hintT) delete hintT[k];
  stopSustain(); $('toast').className = 'toast'; $('debrief').hidden = true;
  enterStep(0);
}
// Take up a case: its steps, its uterus, its tray and its list.
function setCase(id) {
  CASE = CASES[id] || CASES.tlh; STEPS = CASE.steps; UTW.a = CASE.warp[0]; UTW.b = CASE.warp[1]; $('app').className = CASE.cls || '';
  axDress(!!CASE.dressed); // the pelvis under its peritoneum, for a case that has it
  for (const k in CASES) if (CASES[k].show) CASES[k].show(CASES[k] === CASE);
  BAG.visible = false; POOL.scale.setScalar(CASE.poolWide || 1); POOL.rotation.x = -Math.PI / 2 + (CASE.poolTilt || POOL_TILT); PF.cols = null;
  try { localStorage.setItem(KEYS, CASE.id); } catch (_) {}
  buildCaseUI(); resetWorld(false);
}
function startCase(withHands) { auInit(); resetWorld(true); $('startCard').hidden = true; sfx.ok(); if (withHands) { if (HT.status === 'off' || HT.status === 'error') htEnable(); } else if (CTRL.mode === 'hands') htDisable(); }

