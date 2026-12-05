// ---------- steps: what every case shares ----------
// The steps of the case in hand and the case itself (see CASES), words for the two sides, and the builders for steps
// that seal and divide a pedicle, which more than one operation uses.
const _w = new V3(), _w2 = new V3(), DOWN = V(0, -1, 0);
const curG = k => AN.side[k].cur;
const WORD = { R: 'right', L: 'left' }, OPP = { R: 'left', L: 'right' }, CAP = { R: 'Right', L: 'Left' };
const yawFor = k => (k === 'R' ? -0.5 : 0.5);
const exSide = k => ({ label: 'Uterus deviated to the patient\'s ' + OPP[k], ok: () => (k === 'R' ? S.pose.yaw < -0.25 : S.pose.yaw > 0.25) });
let STEPS = null, CASE = null; // the steps of the case in hand, and the case (see CASES)
const cutLabel = () => (CTRL.mode === 'hands' ? 'Cut: relax, then pinch again' : 'Cut');
// A soft irregular lump, r its half-size along each axis: a clot, or something else lying loose in the pelvis.
const lumpGeo = (seed, r) => paramSurface(22, 14, (u, v, p) => {
  const th = u * TAU, sv = Math.sin(Math.PI * v), cv = Math.cos(Math.PI * v), k = 1 + 0.34 * (fbm3(sv * Math.sin(th) * 1.8 + seed, cv * 1.8 + 1, sv * Math.cos(th) * 1.8, 2) - 0.5);
  p.set(-cv * r[0] * k, sv * Math.sin(th) * r[1] * k, sv * Math.cos(th) * r[2] * k);
}, { closedU: true, su: 2, sv: 1, flip: true });
// A place where the blood pool lies in view, for a prompt to aspirate it: the surface, where nothing stands in front of it.
// In the cul-de-sac it is also a place an instrument can be brought to in a straight line from a port, if there is one:
// the uterosacral folds stand between the ports and much of the floor behind them.
const POOLSPOT = { p: new V3(), t: -9 };
// where a bagged specimen is drawn to: up beside the scope and out of the top of the picture, on its way to the port
const BAGX = new V3();
const bagExit = () => BAGX.copy(camera.position).addScaledVector(_w.setFromMatrixColumn(camera.matrixWorld, 1), 8).addScaledVector(camera.getWorldDirection(_w2), 5);
function poolSpot() {
  const P = POOLSPOT, p = P.p; if (Math.abs(S.t - P.t) < 0.5) return p; P.t = S.t;
  if (CASE.poolTilt) { // a pool in the cul-de-sac: its deepest place that the scope sees
    if (!PF.cols) poolFit();
    const c = PF.cols, L = POOL.position.y, deep = [];
    for (let i = 0; i < c.length; i += 4) if (L - c[i + 2] > 0.02) deep.push(i);
    deep.sort((a, b) => c[a + 3] - c[b + 3] || c[a + 2] - c[b + 2]); // clear of the rectum first, then the deepest
    let seen = -1;
    for (let n = 0; n < Math.min(40, deep.length); n++) { const i = deep[n]; if (!visibleAt(p.set(c[i], poolTop(c[i + 1]) + 0.05, c[i + 1]), 0.3)) continue; if (reachFrom(HAND.R, p) || reachFrom(HAND.L, p)) return p; if (seen < 0) seen = i; }
    if (seen < 0 && deep.length) seen = deep[0]; // none that an instrument reaches: the first the scope sees, or else the deepest
    return seen < 0 ? p.set(1, poolTop(-4) + 0.05, -4) : p.set(c[seen], poolTop(c[seen + 1]) + 0.05, c[seen + 1]);
  }
  for (const z of [4, 3, 5, 2, 1, 6, 0, -1.5]) for (const x of [0, 1.2, -1.2, 2.4, -2.4]) if (visibleAt(p.set(x, poolTop(z) + 0.1, z), 0.3)) return p;
  return p.set(0, poolTop(3) + 0.1, 3);
}

// ---------- what the other hand holds ----------
// Some steps are two-handed: the grasper in the other hand holds something out of the way, or on stretch, while the step's
// work is done. Such a step has a `hold`. chip: how the checklist names it; ask, carry: the prompts to take hold and to
// carry it; first: what is said when the step's work is tried without it; ent, side: what the jaws close on; hand(): which
// hand a scripted player uses; has(): the hand that has it; at(out): where to take hold; to(h, out): where that hand is
// to carry it; wanted(): is it still wanted (always, if not given); drop: the grasper lets go by itself when the step is
// done. Carried HELD cm from where it lay, it is held.
const HELD = 0.55, OPPH = { R: 'L', L: 'R' }; // OPPH: the hand on the other side from the side being worked on
const heldBy = (ent, k, ok) => HANDS.find(h => h.grab && h.grab.pull && h.grab.ent === ent && h.grab.side === k && (!ok || ok(h.grab)));
const holdOK = H => { if (H.wanted && !H.wanted()) return true; const h = H.has(); return !!h && h.grab.pull.off.length() > HELD; };
function holdNext(H) { // the prompt that gets it held, or null once it is
  if (H.wanted && !H.wanted()) return null;
  const h = H.has();
  if (!h) return { p: H.at(new V3()), act: 'grasp', keep: true, tool: 'grasper', hand: H.hand(), label: H.ask };
  return h.grab.pull.off.length() > HELD ? null : { p: H.to(h, new V3()), act: 'pull', tool: 'grasper', hand: h.key, label: H.carry };
}
const holdMissing = st => { if (!st.hold || holdOK(st.hold)) return false; hint('hold', st.hold.first); return true; }; // the step's work is being tried: say so if what should be held is not
const sealNeedsHold = (st, h) => { const tg = sealTarget(h); return !!tg && !tg.wrong && holdMissing(st); }; // energy on the step's own pedicle, with nothing held
// A tube held up by the grasper, taken at u along it: its mesosalpinx then stands up as a sheet for the other hand to work on.
const tubeHold = (k, u, o) => Object.assign({
  ent: 'tube', side: k, chip: 'Tube held up with the {grasper}', ask: 'Grasp the tube here', carry: 'Lift it',
  first: 'Hold the tube up with the {grasper} in your other hand first: lifted, its mesosalpinx stands up for the {bipolar}',
  hand: () => OPPH[k], has: () => heldBy('tube', k),
  at: out => { sampleArr(curG(k).tubeCur, u, out); out.y += 0.1; return out; }, // to: anteriorly, off the ovary; and with each bite that has freed more of it, further that way and back toward the holding hand's own port, which draws the freed tube off the bites still to come
  to: (h, out) => { const b = Math.min(MESO_N - 1, S.mesoBite[k]), n = h.grab.pull.nat; return out.copy(h.port).sub(n).normalize().multiplyScalar(0.55 * b).add(n).add(_w.set(-0.3 * AN.side[k].s, 1.3 + 0.25 * b, 0.2)); }
}, o);

function sealStep(o) {
  const k = o.side, ent = o.ent;
  const pointAt = (u, out) => {
    const G = curG(k);
    if (ent === 'round') return sampleArr(G.round, u, out);
    if (ent === 'uo') return sampleArr(G.ridge, u, out);
    if (ent === 'isth') return sampleArr(G.tubeAtt, u, out);
    if (ent === 'ua') return sampleArr(G.ua, u, out).lerp(sampleArr(G.uv, u, _w), 0.4);
    return sampleArr(G.cardLow, u, out).lerp(sampleArr(G.ua, u, _w), 0.55);
  };
  return Object.assign({
    kind: ent, tool: 'bipolar', seal: { ent, side: k }, at: pointAt,
    next() {
      const e = S.side[k][ent]; if (e.cut) return null;
      if (e.seals.length) return { p: pointAt(e.seals[e.seals.length - 1].u, new V3()), act: 'cut', label: cutLabel() };
      return { p: pointAt(e.act ? e.act.u : o.uT, new V3()), act: 'seal', label: 'Seal', prog: e.act ? e.act.p : 0 };
    },
    done() { return S.side[k][ent].cut; },
    progress() { const e = S.side[k][ent]; return e.cut ? 'Divided' : e.seals.length ? 'Sealed. Cut through the sealed zone.' : e.act ? 'Sealing ' + Math.round(e.act.p * 100) + '%' : 'Not sealed'; },
    frac() { const e = S.side[k][ent]; return e.cut ? 1 : e.seals.length ? 0.66 : e.act ? e.act.p * 0.6 : 0; },
    focus(out) { return pointAt(o.uT, out); }
  }, o);
}
// Divide a mesosalpinx in MESO_N bites from the fimbrial end to the cornu, each sealed and then cut. The first is the most
// distal part of it, the web between the fimbriae and the ovary, and is taken in the middle of that web; the others are
// taken just under the tube. The tube has to be held up by the other hand (hold): that is what shows each bite and keeps
// the jaws off the ovary. Each bite frees its length of tube, and the hand that holds it keeps its traction: the freed
// tube rises with the grasper, away from the ovary and out of the way of the next bite.
const MESO_WEB = 0.9; // where along a mesosalpinx its first bite is asked for: the web between the fimbriae and the ovary
const MESO_BITE = ['first bite, between the fimbriae and the ovary', 'second bite, under the tube', 'third bite, under the tube', 'last bite, at the cornu'];
function mesoStep(o) {
  const k = o.side, N = MESO_N, at = b => 1 - (b + 0.5) / N; // at: where along the mesosalpinx bite b is taken (1: its fimbrial end)
  const pt = (w, out, mid) => { const G = curG(k); sampleArr(G.ridge, 0.6 * w, out); sampleArr(G.tubeAtt, w, _w); return out.lerp(_w, mid ? 0.5 : clamp(1 - 0.4 / out.distanceTo(_w), 0.5, 0.9)); }; // on the mesosalpinx, 4 mm from the tube's middle, or (mid) halfway between the tube and the ovary
  const mark = (b, out) => (b ? pt(at(b), out) : pt(MESO_WEB, out, true)); // where bite b is asked for
  return Object.assign({
    kind: 'meso', tool: 'bipolar', seal: { ent: 'meso', side: k }, hold: tubeHold(k, o.grip || 0.9, { wanted: () => S.mesoBite[k] < N }),
    sealU(P) { const c = at(Math.min(N - 1, S.mesoBite[k])); return Math.abs(P.u - c) <= 0.5 / N + (freeDepth() ? 0.1 : 0.05) ? c : P.u; }, // jaws within reach of the bite that is asked for are on it
    bipolar(h) { const tg = sealTarget(h); return !!tg && !tg.wrong && (holdMissing(this) || !mesoInOrder(k, tg.u)); }, // no seal without the hold, or anywhere but on the bite that is next
    onCut() {
      const h = this.hold.has();
      if (o.swing && S.mesoBite[k] >= N) { if (h) releaseGrab(h); S.side[k].tubeGoal = 1; } // swing: the tube, still on the uterus, is let go and falls back behind it
      else if (h) h.grab.pull.keep = this.hold.to(h, new V3()).sub(h.grab.pull.nat); // the holding hand keeps its traction, and the freed tube rises with it
    },
    next() {
      const b = S.mesoBite[k]; if (b >= N) return null;
      const e = S.side[k].meso;
      if (e.seals.length) return { p: mark(b, new V3()), act: 'cut', label: cutLabel() };
      return { p: mark(b, new V3()), act: 'seal', label: 'Seal: ' + MESO_BITE[b], prog: e.act ? e.act.p : 0 };
    },
    done() { return S.mesoBite[k] >= N; },
    progress() { return 'Bite ' + Math.min(N, S.mesoBite[k] + 1) + ' of ' + N + (S.side[k].meso.seals.length ? ': sealed, now cut' : ''); },
    frac() { const e = S.side[k].meso; return Math.min(1, (S.mesoBite[k] + (e.seals.length ? 0.66 : e.act ? e.act.p * 0.6 : 0)) / N); },
    focus(out) { const G = curG(k); return sampleArr(G.ridge, 0.36, out).lerp(sampleArr(G.rest, 0.6, _w), 0.75); } // on the mesosalpinx as it lies: the view does not follow the tube as it is lifted
  }, o);
}
