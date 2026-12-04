// ---------- anatomy model ----------
// World frame (scope view): +x = patient's right (screen right), +y = anterior, +z = cephalad (toward the scope). Units: cm.
// Uterus local frame: X = patient's right, Y = cervix->fundus axis, Z = posterior. Y=0 is the colpotomy line on the cup rim.
const PITCH0 = 0.17;
const LIM = { yaw: 0.62, pMin: -0.28, pMax: 1.0 };
const P0 = V(0, -1.6, -5.5);
const NEUTRAL = { yaw: 0, pitch: PITCH0, push: 0 };
const BOWL_YC = -1.3;
const _br = [0, 0];
function bowlR(z, up) { // `up` = max(0, sin theta): the insufflated anterior wall domes up toward the scope
  const w = clamp((4 - z) / 12.5, 0, 1), k = sstep(0, 0.8, w), cap = Math.sqrt(Math.max(0, 1 - sstep(0.72, 1, w)));
  _br[0] = lerp(7.4, 5.2, k) * cap; _br[1] = lerp(5.6, 4.4, k) * cap * (1 + (0.25 + 1.3 * sstep(-7, 4, z)) * (up || 0)); return _br;
}
function bowlPoint(cs, sn, z, inset, out) {
  const r = bowlR(z, Math.max(0, sn)), k = 1 + 0.07 * (fbm3(cs * 1.3 + 5, sn * 1.3 + 2, z * 0.16, 3) - 0.5);
  return out.set((r[0] * k - inset) * cs, BOWL_YC + (r[1] * k - inset) * sn, z);
}
function wallPt(thDeg, z, inset, s) { const th = thDeg * DEG; return bowlPoint(s * Math.cos(th), Math.sin(th), z, inset, new V3()); }
function wallTh(p, s) { // the other way: how far round the wall a point lies, in degrees from the side toward the front, as seen from side s
  const r = bowlR(p.z, 0), dy = p.y - BOWL_YC, f = 0.25 + 1.3 * sstep(-7, 4, p.z);
  const sn = dy <= 0 ? dy / r[1] : (-r[1] + Math.sqrt(r[1] * r[1] + 4 * f * r[1] * dy)) / (2 * f * r[1]);
  return Math.atan2(sn, (p.x * s) / r[0]) / DEG;
}
function wallCol(sn, z, c) { const up = Math.max(0, sn), deep = sstep(2, -8, z); c[0] = 1 - 0.1 * deep; c[1] = (1 + 0.1 * up) * (1 - 0.16 * deep); c[2] = (1 - 0.06 * up) * (1 - 0.16 * deep); } // the wall's own colour: sn is the sine of how far round toward the front
const UT_PROF = [[0, 1.9], [0.35, 1.93], [0.8, 1.64], [1.4, 1.4], [2.2, 1.29], [3.0, 1.3], [3.8, 1.55], [4.8, 2.0], [5.8, 2.4], [6.8, 2.6], [7.5, 2.5], [8.0, 2.1], [8.35, 1.4], [8.55, 0.55], [8.6, 0]];
function utRlin(y) {
  y = clamp(y, 0, 8.6);
  for (let i = 0; i < UT_PROF.length - 1; i++) {
    const a = UT_PROF[i], b = UT_PROF[i + 1];
    if (y <= b[0]) return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0]));
  }
  return 0;
}
function utR(y) { if (y > 8.2) return utRlin(y); return (utRlin(y - 0.22) + 2 * utRlin(y) + utRlin(y + 0.22)) / 4; }
const utAP = y => lerp(0.94, 0.7, sstep(1.5, 5.5, y));
function utSurf(phiDeg, y, lift, out) {
  const ph = phiDeg * DEG, r = utR(y) + (lift || 0), horn = 1 + 0.1 * Math.exp(-Math.pow((y - 7.3) / 0.8, 2)) * Math.pow(Math.abs(Math.sin(ph)), 3);
  return (out || new V3()).set(r * Math.sin(ph) * horn, y, r * Math.cos(ph) * utAP(y));
}
// A case may have a larger uterus than the model's: a wider (a) and taller (b) body above the isthmus. The surface and
// everything attached to it (cornua, ligaments, tubes) go through the same warp.
const UTW = { a: 0, b: 0 };
function utWarp(p, a = UTW.a, b = UTW.b) { if (a || b) { const k = 1 + a * sstep(3.2, 6.2, p.y); p.x *= k; p.z *= k; p.y += b * sstep(3.5, 8.6, p.y); } return p; }
const _X = new V3(), _Y = new V3(), _Z = new V3(), _O = new V3();
function poseMat(p, M, lift, deliv) {
  const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), cp = Math.cos(p.pitch), sp = Math.sin(p.pitch);
  _Y.set(sy * cp, sp, cy * cp);
  _Z.set(0, -1, 0).addScaledVector(_Y, _Y.y).normalize();
  _X.crossVectors(_Y, _Z);
  _O.copy(P0); _O.x += sy * 1.0; _O.y += (p.pitch - PITCH0) * 0.9;
  _O.addScaledVector(_Y, p.push * 1.6 + (lift || 0) * 0.7 - (deliv || 0) * 11);
  const k = 1 - 0.32 * (deliv || 0);
  M.makeBasis(_X.multiplyScalar(k), _Y, _Z.multiplyScalar(k)); M.setPosition(_O);
  return M;
}
const relaxedPose = s => ({ yaw: 0.36 * s, pitch: PITCH0, push: 0 });
function lerpPose(a, b, t, o) { o.yaw = lerp(a.yaw, b.yaw, t); o.pitch = lerp(a.pitch, b.pitch, t); o.push = lerp(a.push, b.push, t); return o; }

const COL = {
  lig: C(214, 150, 140), tube: C(222, 152, 146), fim: C(190, 70, 80), uo: C(214, 150, 140), ip: C(190, 120, 130),
  art: C(216, 122, 110), vein: C(108, 100, 132), ureter: C(232, 204, 184), usl: C(200, 128, 120), // an artery is pale pink in its sheath; a vein dark blue-grey
  iliacA: C(230, 168, 156), iliacV: C(120, 112, 140), fold: C(210, 132, 114),
  seal: C(216, 184, 132), blanch: C(238, 220, 206), char: C(92, 56, 34), edge: C(150, 96, 80)
};
const SIDEK = {};
for (const s of [1, -1]) {
  const uaX = V(3.35 * s, -2.4, -4.25), uaO = wallPt(-20, -2.8, 0.25, s);
  SIDEK[s] = {
    ring: wallPt(38, -2.4, 0.15, s), ip: wallPt(-8, 8.5, 0.25, s),
    fa1: V(2.45 * s, 1.2, -3.5), wallAnt: wallPt(22, -4.8, 0.2, s),
    fp1: V(3.0 * s, -2.6, -2.4), fp2: wallPt(-24, 0.8, 0.35, s), fp3: wallPt(-22, 5.5, 0.3, s),
    uaX, uaO, uaM2: V().lerpVectors(uaX, uaO, 0.5).add(V(0, 0.1, -0.3)),
    cl1: V(3.0 * s, -2.9, -5.6), cl2: wallPt(-35, -5.6, 0.2, s),
    ft1: V(4.1 * s, -0.3, -0.8), ft2: wallPt(4, -0.6, 0.3, s),
    uslSac: wallPt(s > 0 ? -55 : -48, 0.2, -0.3, s) // the uterosacral ligament's far end, where it has sunk into the wall on its way to the sacrum: the two diverge round the rectum, and on the left the rectosigmoid lies between it and the midline, so it runs further out
  };
}
const NS = 33, TENT = 1.2, TUBE_I0 = 16, tubeLimp = i => (i - TUBE_I0) / (NS - 1 - TUBE_I0), VC = 0.35, OV_R = [1.3, 0.85, 0.7], OVLIFT = V(0.2, 2.3, -0.3); // TUBE_I0: the sample halfway along a tube, where it stops being stiff; tubeLimp: how limp it is from there on (0) to the fimbriae (1); OV_R: an ovary's half-axes (along it, toward its free surface, through it); OVLIFT: how far an ovary is lifted off the sidewall by an instrument under the adnexa: almost straight anteriorly (toward the midline, anteriorly, cephalad)
class SideGeom {
  constructor(s) {
    this.s = s; this.M = new THREE.Matrix4();
    for (const k of ['round', 'ridge', 'tube', 'tubeAtt', 'rest', 'floorA', 'floorP', 'att', 'ua', 'uv', 'cardLow', 'fatTop']) this[k] = vecArr(NS); // rest: the tube where it lies with nothing holding it
    this.tubeCur = this.tubeAtt; this.ovC = new V3(); this.ovA = new V3(); this.ovQ = new THREE.Quaternion(); this.limp = vecArr(NS - TUBE_I0); this.held = new Float32Array(NS - TUBE_I0); // limp: where the limp end of the tube comes to rest, or is held, sample by sample; held: how firmly each is held (0 to 1)
    this.c = {}; for (const k of ['cR', 'cT', 'cU', 'r1', 'r2', 'ax', 'ovR', 'ovMed', 'ovLat', 'ovTop', 'ipMid', 'fim', 't1', 't2', 'f1', 'f2', 'f3', 'a0', 'a1', 'a2', 'a3', 'm1']) this.c[k] = new V3();
  }
  L(v, x, y, z) { return utWarp(v.set(x, y, z)).applyMatrix4(this.M); }
  compute(M, st, pulls) {
    this.M.copy(M);
    const s = this.s, K = SIDEK[s], c = this.c;
    const cR = this.L(c.cR, 2.4 * s, 6.9, -0.75), cT = this.L(c.cT, 2.55 * s, 7.4, 0.05), cU = this.L(c.cU, 2.4 * s, 6.75, 0.75);
    c.r1.lerpVectors(cR, K.ring, 0.35); c.r1.y -= 0.3; c.r1.z += 0.35;
    c.r2.lerpVectors(cR, K.ring, 0.72); c.r2.y -= 0.15; c.r2.z += 0.15;
    spline([cR, c.r1, c.r2, K.ring], this.round);
    const ax = c.ax.subVectors(K.ip, cU);
    const ovR = c.ovR.copy(cU).addScaledVector(ax, 0.38); ovR.x += 0.5 * s; ovR.y -= 0.4; ovR.z -= 0.4;
    if (st && st.ovLift > 0) { const lf = easeIO(st.ovLift); ovR.x -= OVLIFT.x * s * lf; ovR.y += OVLIFT.y * lf; ovR.z += OVLIFT.z * lf; } // lifted anteriorly off the sidewall by an instrument looking for the ureter under it
    const a = this.ovA.copy(ax).normalize(); a.x += 0.25 * s; a.normalize();
    const ovMed = c.ovMed.copy(ovR).addScaledVector(a, -1.2), ovLat = c.ovLat.copy(ovR).addScaledVector(a, 1.2);
    const ovTop = c.ovTop.copy(ovR); ovTop.y += 0.3;
    const ipE = K.ipTo || K.ip, ipMid = c.ipMid.lerpVectors(ovLat, ipE, 0.5); ipMid.x += 0.25 * s; ipMid.y -= 0.35; // ipTo: a case may bring the ligament to the brim at another place
    spline([cU, ovMed, ovTop, ovLat, ipMid, ipE], this.ridge);
    this.ovC.copy(ovR); this.ovC.y -= 0.22; this.ovC.z += 0.08; // the ovary hangs just under the ridge, so the utero-ovarian ligament runs into its uterine pole and the infundibulopelvic ligament into its tubal pole
    this.ovQ.setFromUnitVectors(_tx.set(1, 0, 0), a);
    spline([this.L(c.a0, 1.21 * s, 3.3, -0.6), K.fa1, K.wallAnt], this.floorA);
    spline([this.L(c.a1, 1.05 * s, 1.6, 0.85), K.fp1, K.fp2, K.fp3], this.floorP);
    for (let i = 0; i < NS; i++) { const v = i / (NS - 1); utWarp(utSurf(lerp(66, 49, v) * s, lerp(6.75, 1.6, v), -0.05, this.att[i])).applyMatrix4(M); } // where the posterior leaf leaves the uterus: down its side, from the cornu to the leaf's foot
    const u0 = this.L(c.a2, 1.42 * s, 2.7, 0.05), m1 = c.m1.lerpVectors(u0, K.uaX, 0.5); m1.y += 0.25; m1.z += 0.2;
    spline([u0, m1, K.uaX, K.uaM2, K.uaO], this.ua);
    for (let i = 0; i < NS; i++) { const p = this.ua[i]; this.uv[i].set(p.x + 0.06 * s, p.y - 0.24, p.z - 0.3); }
    spline([this.L(c.a3, 1.75 * s, 0.25, 0.15), K.cl1, K.cl2], this.cardLow);
    spline([this.L(c.a0, 2.1 * s, 5.6, 0), K.ft1, K.ft2], this.fatTop);
    // What is held is taken where it is held: everything but the tube first, since the tube's end lies on the ovary wherever the ovary has been taken.
    if (pulls) for (const p of pulls) if (p.s === s && p.curve !== 'tube') this.pull(p, st);
    // The uterus carries the tube on a mesosalpinx about 1.5 cm high above the utero-ovarian ligament. As far as its ampulla the
    // tube is stiff. Beyond that it is limp: more and more toward the fimbriae it comes down onto the ovary, and its end rests on
    // the ovary toward the tubal pole (onOv). A stiff tube would hold that end 8 mm from where it rests: above it and out from the
    // ovary, and neither on nor back along the tube's own line, so that the limp end falls onto the ovary and is not folded back
    // on itself. A case may have put a ball in the ovary's place (K.ovary: { C, R }).
    const name = st && st.name, O = K.ovary ? K.ovary.C : this.ovC; this.held.fill(0);
    const onOv = (i, out) => { const b = lerp(0.2, 0.95, tubeLimp(i)), d = _tx.set(0, Math.cos(b), 0).addScaledVector(a, Math.sin(b)).normalize(); return out.copy(O).addScaledVector(d, this.ovOut(O, d) + tubeLie(name, i)); };
    const fim = onOv(NS - 1, c.fim), along = _ty.subVectors(fim, cT).normalize(); _tx.y += 1; fim.addScaledVector(_tx.addScaledVector(along, -_tx.dot(along)).normalize(), 0.8);
    const t1 = c.t1.lerpVectors(cT, fim, 0.35); t1.y += 0.22; t1.z += 0.2;
    const t2 = c.t2.lerpVectors(cT, fim, 0.72); t2.x += 0.5 * s; t2.y += 0.22; t2.z += 0.2;
    spline([cT, t1, t2, fim], this.tubeAtt);
    for (let i = TUBE_I0; i < NS; i++) { const f = tubeLimp(i); this.limp[i - TUBE_I0].copy(this.tubeAtt[i].lerp(onOv(i, _ty), f * f)); }
    for (let i = 0; i < NS; i++) this.rest[i].copy(this.tubeAtt[i]);
    if (st && st.spec) { for (let i = 0; i < NS; i++) this.tube[i].copy(st.spec.pts[i]).add(st.spec.off); this.tubeCur = this.tube; }
    else if (st && st.tubeFree > 0) { // freed of its mesosalpinx it falls back behind the uterus, on its cornu
      const k = easeIO(st.tubeFree); spline([cT, this.L(c.f1, 2.6 * s, 7.3, 0.7), this.L(c.f2, 2.2 * s, 6.4, 1.25), this.L(c.f3, 1.6 * s, 5.3, 1.45)], this.tube);
      for (let i = 0; i < NS; i++) this.tube[i].lerpVectors(this.tubeAtt[i], this.tube[i], k); this.tubeCur = this.tube;
    } else this.tubeCur = this.tubeAtt;
    if (pulls) for (const p of pulls) if (p.s === s && p.curve === 'tube') this.pull(p, st);
    if (this.tubeCur === this.tubeAtt) this.clear(name);
    return this;
  }
  // On its mesosalpinx the tube does not pass into the ovary: where it would, it is put out along the line from the ovary's centre.
  clear(name) { const K = SIDEK[this.s], O = K.ovary ? K.ovary.C : this.ovC; for (let i = 5; i < NS; i++) { const p = this.tubeAtt[i], d = _tx.subVectors(p, O), far = d.length(), out = this.ovOut(O, d.divideScalar(far || 1)) + tubeLie(name, i); if (far < out) p.copy(O).addScaledVector(d, out); } }
  // The limp end trails what carries it and then settles, the nearer the fimbriae the further behind (at: where each sample of
  // it is, kept by the side's state); where an instrument holds it, it goes with the instrument.
  trail(at, name, dt) {
    if (this.tubeCur !== this.tubeAtt) return;
    for (let j = 0; j < at.length; j++) { const to = this.limp[j]; at[j].lerp(to, Math.max(this.held[j], 1 - Math.exp((-8 * dt) / Math.max(0.05, tubeLimp(TUBE_I0 + j))))); this.tubeAtt[TUBE_I0 + j].add(_tx.subVectors(at[j], to).clampLength(0, 1.2)); }
    this.clear(name);
  }
  // How far from the ovary's centre O the ovary's surface is, the way d points: its own, or the ball a case has put in its place
  // (K.ovary), and beyond that any ball a case has put on it that holds O (K.lumps: each { C, R }).
  ovOut(O, d) {
    const K = SIDEK[this.s], l = _tz.copy(d).applyQuaternion(_tq.copy(this.ovQ).invert()); let out = K.ovary ? K.ovary.R : 1 / Math.hypot(l.x / OV_R[0], l.y / OV_R[1], l.z / OV_R[2]);
    if (K.lumps) for (const m of K.lumps) { const b = l.subVectors(O, m.C).dot(d), c = l.lengthSq() - m.R * m.R; if (m.R > 0 && c < 0) out = Math.max(out, Math.sqrt(b * b - c) - b); }
    return out;
  }
  pull(p, st) {
    const tube = p.curve === 'tube', arr = tube ? this.tubeCur : this[p.curve], rigid = tube && st && st.spec, e = st && (p.curve === 'round' ? st.round : p.curve === 'ridge' ? st.uo : null), cut = e && e.cut ? e.uc : -1; // cut: where the ligament that is held has been divided. It is then two stumps, and only the one in the jaws goes with them
    // A tube is free of its mesosalpinx from its fimbrial end back to uh. Held on that length it comes away like a cord hung
    // from uh: all of it beyond the jaws goes with them, and between uh and the jaws in proportion (cord: how far that
    // holds, 0 to 1). It can then be carried as far as the freed length reaches, and the tube that is still attached is
    // tented where the cord pulls on it, by TENT cm at most.
    const uh = tube && !rigid && st ? 1 - st.meso.p : 1, cord = tube && !rigid ? sstep(0, 0.06, p.u - uh) : 0, tent = cord ? Math.min(1, TENT / (p.off.length() || 1)) : 1;
    if (tube && !rigid) { let len = 0; for (let i = 1; i < NS; i++) len += arr[i].distanceTo(arr[i - 1]); p.max = 1.6 + len * Math.max(0, p.u - uh); }
    const bump = (ui, c) => Math.exp(-Math.pow((ui - c) / 0.2, 2)), hung = ui => (ui >= p.u ? 1 : ui > uh ? lerp(tent, 1, (ui - uh) / (p.u - uh)) : tent * bump(ui, uh));
    const wt = ui => (rigid ? 1 : cut >= 0 && (ui < cut) !== (p.u < cut) ? 0 : (cord ? lerp(bump(ui, p.u), hung(ui), cord) : bump(ui, p.u)) * sstep(0, 0.1, ui) * (tube ? 1 : sstep(1, 0.9, ui))); // a tube cut free comes along whole
    sampleArr(arr, p.u, p.nat); if (p.gp) p.nat.add(p.gp); // gp: where the jaws are, when that is off the curve (an ovary is held by its surface)
    for (let i = 0; i < NS; i++) arr[i].addScaledVector(p.off, wt(i / (NS - 1)));
    if (cord) { const G = sampleArr(arr, p.u, _tz); for (let i = Math.ceil(p.u * (NS - 1)); i < NS; i++) arr[i].lerp(_tx.copy(G).addScaledVector(HANG, arr[i].distanceTo(G)), 0.6 * cord); } // beyond the jaws the freed end hangs from them
    if (p.curve === 'ridge') this.ovC.addScaledVector(p.off, wt(0.4)); // the ovary, 0.4 of the way along it
    if (tube) for (let j = 0; j < this.held.length; j++) { const w = wt((TUBE_I0 + j) / (NS - 1)); this.limp[j].addScaledVector(p.off, w); this.held[j] = Math.max(this.held[j], w); }
  }
}
const _tx = new V3(), _ty = new V3(), _tz = new V3(), _mr = new V3(), _tq = new THREE.Quaternion(), HANG = V(0, -0.92, 0.4); // HANG: the way a thing hangs in the pelvis, the table head down
// A tube's radius along it: narrow at the isthmus, wider through the ampulla, flared at the fimbriae; a case can add to it (CASE.tube).
function tubeRad(name, u) { const look = name && CASE.tube && CASE.tube(name); return lerp(0.15, 0.27, sstep(0.15, 0.8, u)) + 0.2 * sstep(0.9, 1, u) + (look ? look.rad(u) : 0); }
const tubeLie = (name, i) => 0.8 * tubeRad(name, i / (NS - 1)); // how far the tube's middle is from what it lies on

// ---------- simulation state ----------
let S = null;
function newSide(s, name) {
  const ent = uc => ({ uc, cut: false, gk: 0, seals: [], act: null });
  return {
    s, name, round: ent(0.45), uo: ent(0.1), ua: ent(0.14), card: ent(0.2), isth: ent(0.12), // isth: the tube's isthmus, by distance along the tube
    meso: { p: 0, pGoal: 0, seals: [], act: null, cut: false, uc: 0, gk: 0 },
    antP: 0, antGoal: 0, antS: 0, postP: 0, postGoal: 0, postS: 0, roofP: 0, roofGoal: 0, roofS: 0, roofGk: 0, roofCut: false, tubeFree: 0, tubeGoal: 0,
    vufP: 0, vufGoal: 0, vufS: 0, ovLift: 0, ovGoal: 0, // vuf: how much of this side's half of the vesicouterine fold is cut, from the side toward the midline; ov: the ovary lifted off the sidewall
    limp: null, // the limp end of the tube as it trails what carries it: where each sample of it is
    rel: { upper: null, ua: null, card: null },
    spec: null // a tube cut free of the uterus: { pts: its shape, off: how far it has been carried, gone: taken out }
  };
}
function freshState() { // what every case has; a case adds its own (CASE.state)
  return {
    t: 0, running: false, ended: false, guided: true, labels: false, posGuide: true, posOK: false, // posGuide: the positioning guide is on; posOK: the uterus has been brought to where this step wants it (see the step engine)
    pose: { yaw: 0, pitch: PITCH0, push: 0 }, poseGoal: { yaw: 0, pitch: PITCH0, push: 0 }, manipOut: false,
    flap: 0, flapGoal: 0, vufGk: 0,
    side: { R: newSide(1, 'R'), L: newSide(-1, 'L') },
    colp: new Array(16).fill(0), colpDone: false, lift: 0, deliv: 0, carry: null, specimen: 'in', // carry: how far a freed specimen has been taken off in its bag
    cuff: { stitches: [], pending: null, layer: 1, front: 2.4, frontGoal: 2.4, done: false }, // layer: the running suture goes right to left (1), then back over it (2)
    ebl: 0, pool: 0, bleeders: [], events: [], heat: {}, injuries: {}, pulls: [],
    stats: { activations: 0, energyTime: 0, nonTarget: 0, exchanges: 0, unsealedCuts: 0, nearMiss: 0, minUreter: { R: 99, L: 99 }, expoMiss: 0, traction: 0, blunt: 0, autoT: 0 }, stepAt: [], // autoT: seconds played with the mouse's Auto depth on
    pressure: 15, pressureGoal: 15, lowP: false, oozeDone: false, ureterOK: { R: false, L: false }, ureterID: { R: false, L: false },
    step: 0, haze: 0, flapPush: 0, mesoBite: { R: 0, L: 0 }
  };
}

// ---------- static anatomy ----------
const PICKS = [];
function reg(mesh, ent, side, extra) { mesh.userData = Object.assign({ ent, side: side || null }, extra || {}); PICKS.push(mesh); return mesh; }
const AN = { side: {} };

// How much fat lies under the peritoneum at a place on the pelvic wall (0..1): most in front of the sacrum and the
// lumbar spine, over the iliac vessels and in front of the bladder; least in the cul-de-sac and over the muscle of the
// front wall. A slow noise breaks each region into patches.
function fatAt(p) {
  const th = Math.atan2(p.y - BOWL_YC, Math.abs(p.x)) / DEG, z = p.z;
  let r = 0.4;
  r = lerp(r, 0.66, sstep(-45, -75, th) * sstep(5, 9, z));
  r = lerp(r, 0.56, sstep(3, 7, z) * (1 - sstep(35, 60, th)));
  r = lerp(r, 0.12, sstep(-2, -5.5, z) * sstep(-25, -50, th));
  r = lerp(r, 0.62, sstep(45, 70, th) * sstep(-1, -5, z));
  r = lerp(r, 0.32, sstep(50, 75, th) * sstep(2, 8, z));
  return clamp(r + (fbm3(p.x * 0.24 + 11, p.y * 0.24 + 3, p.z * 0.24 + 7, 3) - 0.5) * 1.15, 0, 1);
}
// How thick the finer net of surface vessels is at a place on the wall (0..1): thickest beside the adnexa and in the
// cul-de-sac round the uterosacral ligaments, thin over the front wall and above the brim.
function vesAt(p) {
  const th = Math.atan2(p.y - BOWL_YC, Math.abs(p.x)) / DEG, z = p.z;
  let r = 0.3;
  r = lerp(r, 0.9, (1 - sstep(22, 48, Math.abs(th + 6))) * sstep(-6, -2, z) * (1 - sstep(4, 8, z)));
  r = lerp(r, 0.85, sstep(-32, -52, th) * (1 - sstep(-2, 3, z)));
  r = lerp(r, 0.1, sstep(42, 68, th));
  return clamp(r + (fbm3(p.x * 0.3 + 5, p.y * 0.3 + 17, p.z * 0.3 + 2, 3) - 0.5) * 0.8, 0, 1);
}
function fatAttr(g, k) {
  const P = g.attributes.position, a = new Float32Array(P.count), b = new Float32Array(P.count), v = new V3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); a[i] = fatAt(v) * (k == null ? 1 : k); b[i] = vesAt(v); }
  g.setAttribute('fat', new THREE.BufferAttribute(a, 1)); g.setAttribute('ves', new THREE.BufferAttribute(b, 1)); return g;
}
// pelvic walls and floor
(function () {
  const g = paramSurface(84, 64, (u, v, p, c) => {
    const th = u * TAU, z = 22 - v * 30.5;
    bowlPoint(Math.cos(th), Math.sin(th), z, 0, p); wallCol(Math.sin(th), z, c);
  }, { closedU: true, su: 6, sv: 5 });
  AN.bowl = reg(new THREE.Mesh(fatAttr(g), MAT.bowl), 'wall');
  scene.add(AN.bowl);
})();

// ---------- the peritoneum over what lies under it ----------
// A vessel, a ureter or a nerve on the pelvic wall lies under the wall's peritoneum, not on it. A drape is that
// peritoneum where it is raised by one of them: a strip of the wall's own peritoneum along the thing's course, which
// stands over it as a smooth ridge, comes down to the wall on either side with no edge, and lets a little of its
// colour through. Its two edges are sunk under the wall, so it comes out of the wall cleanly; where a case opens the
// wall's peritoneum (PEEL), the drape opens with it, since it is the same material. A pick on the part of it that
// covers the thing is a pick on the thing; one on its skirt is a pick on the wall under it (firstShown).
// wall: the surface it lies on. mat: its material; pt(th, z, s, o): the place on it th degrees round and z along, on
// side s; col(th, z, s, c): its colour there; fat(p, th, z): how much fat lies under it there.
const WALL = { mat: MAT.bowl, pt: (th, z, s, o) => bowlPoint(s * Math.cos(th * DEG), Math.sin(th * DEG), z, 0, o), col: (th, z, s, c) => wallCol(Math.sin(th * DEG), z, c), fat: p => fatAt(p) };
const PERIT = C(224, 164, 158), DRAPE_SUNK = 0.04; // the peritoneum's colour; how far a drape's edges are sunk under the wall
// A drape's points across it, as parts of its half-width: the middle five span what it covers and two more on each side are its skirt.
const DRAPE_X = [-1, -0.725, -0.45, -0.225, 0, 0.225, 0.45, 0.725, 1], DRAPE_NT = DRAPE_X.length, drapeOver = r => 1.15 * r + 0.03; // drapeOver: how far from the thing's middle the peritoneum over it lies
const _dp1 = new V3(), _dp2 = new V3(), _dp3 = new V3(), _dp4 = new V3(), _dp5 = new V3(), _dp6 = new V3(), _dp7 = new V3(), _dp8 = new V3(), _dpc = [1, 1, 1, 0];
class Drape {
  constructor(n, s, wall) {
    this.n = n; this.s = s; this.wall = wall; this.st = new Strip(n, DRAPE_NT, wall.mat, 1, 1); this.mesh = this.st.mesh; this.pick = { strip: this.st, drape: this }; const N = n * DRAPE_NT; // pick: what its mesh carries for picking (reg)
    this.foot = new Float32Array(N * 3); this.own = new Float32Array(N * 3); this.lit = new Float32Array(N); this.nrm = new Float32Array(n * 3); this.off = new Float32Array(n); this.wide = new Float32Array(n); this.rad = new Float32Array(n); this.up = new Float32Array(n);
    this.st.geo.setAttribute('fat', new THREE.BufferAttribute(new Float32Array(N), 1)); this.st.geo.setAttribute('ves', new THREE.BufferAttribute(new Float32Array(N), 1));
  }
  over(face) { const j = (Math.min(face.a, face.b, face.c) / this.n) | 0; return j >= 2 && j <= 5; } // is this face of it over the thing, not part of the skirt?
  // Lay it along the course A, from u0 to u1, over a thing of radius rFn(u) there and `flat` times as wide as it is
  // thick. This finds, once, where the wall is under each of its points (foot), which way the wall faces (nrm), how
  // far the thing's middle stands off the wall (off: negative under it), how wide the drape is (wide), and whether
  // the thing raises the peritoneum anywhere (rises): if not, there is nothing of it to see and no drape is wanted.
  lay(A, u0, u1, rFn, flat) {
    const { n, s, wall, foot, own, nrm, off, wide, up } = this, P = _dp1, F = _dp2, a = _dp3, b = _dp4, T = _dp5, N = _dp6, B = _dp7, q = _dp8, c = _dpc, fat = this.st.geo.attributes.fat.array, ves = this.st.geo.attributes.ves.array;
    this.u0 = u0; this.u1 = u1; this.flat = flat || 1; this.st.map = (x, y) => [u0 + (u1 - u0) * x, y];
    for (let i = 0; i < n; i++) {
      const u = u0 + ((u1 - u0) * i) / (n - 1), r = rFn(u), rb = r * this.flat; let th = wallTh(sampleArr(A, u, P), s), z = P.z, aa, bb, ab, det;
      for (let it = 0; ; it++) { // the foot is the place on the wall straight under the thing: a and b are the ways along the wall from it, round (per degree) and along (per cm)
        wall.pt(th, z, s, F); wall.pt(th + 1.5, z, s, a).sub(wall.pt(th - 1.5, z, s, q)).multiplyScalar(1 / 3); wall.pt(th, z + 0.15, s, b).sub(wall.pt(th, z - 0.15, s, q)).multiplyScalar(1 / 0.3);
        aa = a.dot(a); bb = b.dot(b); ab = a.dot(b); det = aa * bb - ab * ab; if (it === 4) break;
        const ea = q.subVectors(P, F).dot(a), eb = q.dot(b); th += (ea * bb - eb * ab) / det; z += (eb * aa - ea * ab) / det;
      }
      N.crossVectors(a, b).normalize(); if (N.dot(q.set(-F.x, BOWL_YC - F.y, 0)) < 0) N.negate(); // toward the pelvis
      T.subVectors(sampleArr(A, Math.min(u1, u + 0.01), q), sampleArr(A, Math.max(u0, u - 0.01), P)); T.addScaledVector(N, -T.dot(N)).normalize(); B.crossVectors(N, T); // across, so that the strip faces the pelvis
      const d = sampleArr(A, u, P).sub(F).dot(N), across = d >= 0 ? rb : rb * Math.sqrt(Math.max(0, 1 - (d * d) / (r * r))); // across: half the width of what stands out of the wall
      off[i] = d; wide[i] = drapeOver(across) / DRAPE_X[6]; nrm[i * 3] = N.x; nrm[i * 3 + 1] = N.y; nrm[i * 3 + 2] = N.z;
      const Ba = B.dot(a), Bb = B.dot(b), dth = (Ba * bb - Bb * ab) / det, dz = (Bb * aa - Ba * ab) / det; // a centimetre across, as so far round and so far along
      for (let j = 0; j < DRAPE_NT; j++) {
        const k = j * n + i, w = wide[i] * DRAPE_X[j], t2 = th + dth * w, z2 = z + dz * w;
        wall.pt(t2, z2, s, q); wall.col(t2, z2, s, c); foot[k * 3] = q.x; foot[k * 3 + 1] = q.y; foot[k * 3 + 2] = q.z; own[k * 3] = c[0]; own[k * 3 + 1] = c[1]; own[k * 3 + 2] = c[2]; fat[k] = wall.fat(q, t2, z2); ves[k] = vesAt(q);
      }
    }
    // where the thing leaves the wall by a centimetre it goes on under something else, and the drape is let down to
    // the wall: over half a centimetre of its length, not at a step. An end that stands off the wall is leaving it too.
    const m = ((DRAPE_NT - 1) / 2) * n * 3, far = i => Math.hypot(foot[m + i * 3] - foot[m + i * 3 - 3], foot[m + i * 3 + 1] - foot[m + i * 3 - 2], foot[m + i * 3 + 2] - foot[m + i * 3 - 1]) / 0.5;
    for (let i = 0; i < n; i++) up[i] = 1 - sstep(0.75, 1.15, off[i]);
    if (off[0] > 0.3) up[0] = 0; if (off[n - 1] > 0.3) up[n - 1] = 0;
    for (let i = 1; i < n; i++) up[i] = Math.min(up[i], up[i - 1] + far(i)); for (let i = n - 2; i >= 0; i--) up[i] = Math.min(up[i], up[i + 1] + far(i + 1));
    this.rises = false;
    for (let i = 0; i < n; i++) { const r = rFn(u0 + ((u1 - u0) * i) / (n - 1)), top = off[i] + drapeOver(r); if (up[i] > 0 && off[i] + drapeOver(1.1 * r) > 0) this.rises = true;
      for (let j = 0; j < DRAPE_NT; j++) { const x = DRAPE_X[j], bell = (1 - x * x) * (1 - x * x); fat[j * n + i] *= 1 - 0.7 * bell * bell * bell * up[i] * sstep(-0.1, 0.1, top); } } // stretched over the thing, the peritoneum has less fat under it there
    this.st.geo.attributes.fat.needsUpdate = true; this.st.geo.attributes.ves.needsUpdate = true; return this;
  }
  // Raise it over the thing as it is now: of radius rFn(u) and colour colFn(u, c), of which `tint` shows at the crest.
  // Toward its edges it is lit as the wall is (the wall's normal, not its own), so that no crease shows where it leaves the wall.
  rise(rFn, colFn, tint) {
    const { n, foot, own, lit: L, nrm, off, wide, rad, up, flat, u0, u1 } = this, fat = this.st.geo.attributes.fat.array, D = DRAPE_SUNK, cc = _dpc;
    for (let i = 0; i < n; i++) rad[i] = rFn(u0 + ((u1 - u0) * i) / (n - 1));
    this.st.update((sx, t, o, c) => {
      const i = Math.round(sx * (n - 1)), j = Math.round(t * (DRAPE_NT - 1)), k = (j * n + i) * 3, r = drapeOver(rad[i]), rb = drapeOver(rad[i] * flat), d = off[i], x = DRAPE_X[j], w = wide[i] * x, top = d + r, on = up[i];
      let h = -D, lit = 0;
      if (top > 0 && on > 0) { const bell = (1 - x * x) * (1 - x * x), body = Math.abs(w) < rb * 1.001 ? d + r * Math.sqrt(Math.max(0, 1 - (w * w) / (rb * rb))) : -9; h = lerp(-D, Math.max((top + D) * bell, body + D) - D, on); lit = bell * on * sstep(0, 0.1, top); }
      o.set(foot[k] + nrm[i * 3] * h, foot[k + 1] + nrm[i * 3 + 1] * h, foot[k + 2] + nrm[i * 3 + 2] * h); L[k / 3] = lit;
      colFn(u0 + (u1 - u0) * sx, cc); const v = tint * lit * lit * lit * (1 - 0.4 * fat[k / 3]); // the thing shows through over itself, not over the whole of the ridge
      c[0] = lerp(own[k], cc[0] / PERIT[0], v); c[1] = lerp(own[k + 1], cc[1] / PERIT[1], v); c[2] = lerp(own[k + 2], cc[2] / PERIT[2], v);
    });
    const nor = this.st.geo.attributes.normal.array;
    for (let k = 0; k < L.length; k++) { const i = (k % n) * 3, w = sstep(0.04, 0.45, L[k]), x = lerp(nrm[i], nor[k * 3], w), y = lerp(nrm[i + 1], nor[k * 3 + 1], w), z = lerp(nrm[i + 2], nor[k * 3 + 2], w), l = Math.hypot(x, y, z) || 1; nor[k * 3] = x / l; nor[k * 3 + 1] = y / l; nor[k * 3 + 2] = z / l; }
  }
}

// rectosigmoid. A case may lay it somewhere else (setRectum): fn(i, p) moves the i-th point of its course.
// Fat in the wall of the colon, under its own serosa: a lobulated fringe down each side of the bowel, where the
// appendices epiploicae hang, running on round its mesenteric border beneath. The front of the bowel, which faces the
// scope, is bare from end to end: no pad crosses it. u0: where along the tube the fat begins; ku: how many lobes'
// lengths the tube is long.
const colonFat = (u0, seed, ku) => (u, a) => {
  const d = Math.min(a, 1 - a), edge = 0.15 + 0.1 * (fbm3(u * ku + seed, a < 0.5 ? 3.1 : -3.1, 1.7, 2) - 0.5); // d: how far round from the front (0.25 is the side); each side's fringe has its own scalloped edge
  return sstep(edge, edge + 0.07, d) * clamp(0.85 + 0.6 * (fbm3(u * ku * 3.7 + seed, 6.5 * Math.cos(a * TAU), 6.5 * Math.sin(a * TAU), 2) - 0.5), 0, 1) * sstep(u0, u0 + 0.14, u);
};
const RECT = { ctrl: [V(0, -4.6, -8.6), V(-0.4, -5.7, -5.5), V(-1.4, -6.1, -2), V(-3.3, -5.8, 2), V(-5.1, -5.0, 6), V(-6.5, -3.8, 10), V(-7.4, -2.0, 16)], c: vecArr(7), t: new Tube(84, 28, MAT.bowel, 1, 6).swell(colonFat(0.1, 0, 20), 0.34),
  // the sigmoid mesocolon: a fold of fat and peritoneum from the bowel to its root, which runs up the front of the
  // sacrum just left of the midline, medial to the left ureter, and does not move when the bowel is moved
  meso: new Strip(26, 6, MAT.fatP, 3, 0.6), root: spline([V(-0.5, 0, -2.4), V(-0.9, 0, 2), V(-1.5, 0, 6), V(-1.5, 0, 9.6), V(-2.2, 0, 13), V(-2.5, 0, 17)], vecArr(26)) };
const wallY = (x, z) => { const r = bowlR(z, 0), q = clamp(x / r[0], -0.98, 0.98); return BOWL_YC - r[1] * Math.sqrt(1 - q * q) + 1.3 * Math.exp(-Math.pow((x - 0.3) / 2.6, 2)) * sstep(5, 8.6, z); }; // the back wall's height at a place, the promontory included
for (const p of RECT.root) p.y = wallY(p.x, p.z) - 0.45;
const rectR = u => 1.3 * (1 + 0.13 * Math.pow(Math.abs(Math.sin(u * 27 + Math.sin(u * 9))), 0.55) + 0.05 * Math.sin(u * 13 + 1));
function setRectum(fn, over) { // over(p, lat): the height of what lies on the wall under the mesocolon at p, for it to ride over; lat is 0 at the sheet's root and 1 lateral to it
  for (let i = 0; i < 7; i++) { RECT.c[i].copy(RECT.ctrl[i]); if (fn) fn(i, RECT.c[i]); }
  spline(RECT.c, AN.rectumArr);
  RECT.t.set(AN.rectumArr, 0, 1, rectR, null);
  RECT.meso.update((sx, v, o, c) => {
    const u = lerp(0.36, 1, sx), P = sampleArr(AN.rectumArr, u, _O), R0 = sampleArr(RECT.root, sx, _X), d = _Y.subVectors(R0, P), L = d.length();
    // it lies on the wall, and its root goes into it: the last of the sheet dips under the wall's surface, so that its
    // edge is the line where the two meet. Where something lies on the wall under it, it rides over that.
    const lat = sstep(0.02, 0.3, R0.x - o.copy(P).addScaledVector(d, Math.min(1, (0.8 * rectR(u)) / Math.max(L, 0.01))).lerp(R0, v).x), ov = over ? over(o, v > 0.99 ? 0 : lat) : -99;
    o.y = v > 0.99 ? Math.max(R0.y, ov - 0.45) : Math.max(o.y, wallY(o.x, o.z) + lerp(0.3, -0.2, sstep(0.7, 1, v)) + 0.25 * Math.sin(Math.PI * v), ov);
    c[0] = 1; c[1] = 0.97; c[2] = 0.94;
  });
}
AN.rectum = reg(RECT.t.mesh, 'rectum'); AN.mesocolon = reg(RECT.meso.mesh, 'mesocolon'); scene.add(RECT.meso.mesh); AN.rectumArr = vecArr(64); scene.add(RECT.t.mesh); setRectum();

// Bowel and omentum above the pelvic brim. Head down, the small bowel and the omentum have fallen out of the pelvis and
// lie just above the brim; the cecum stays in the right iliac fossa, with the terminal ileum entering its medial side
// and the appendix below it on psoas. They are seen when the scope is drawn back or looks at the brim.
(function () {
  const lp = [[-6.2, -2.8, 15.4], [-4.4, -4.3, 13.9], [-2.2, -4.9, 13.7], [-0.2, -4.9, 13.9], [1.0, -4.4, 15.5], [-0.8, -4.6, 17.0], [-3.2, -4.5, 17.0], [-5.4, -3.4, 18.0], [-5.6, -2.6, 20.2], [-3.2, -3.4, 20.8], [-0.4, -3.9, 20.2], [2.0, -3.5, 20.8], [1.6, -3.0, 23.0], [-1.0, -2.4, 19.0], [-3.4, -2.3, 16.0], [-5.6, -1.5, 17.4], [-6.6, -0.6, 20.4]].map(q => V(q[0], q[1], q[2]));
  const t = new Tube(200, 14, MAT.sbowel, 1, 12);
  t.set(spline(lp, vecArr(200)), 0, 1, u => 1.22 * (1 + 0.07 * Math.sin(u * 61) + 0.05 * Math.sin(u * 23 + 1)) * sstep(0, 0.02, u) * sstep(1, 0.98, u), null);
  AN.bowel = reg(t.mesh, 'bowel'); scene.add(t.mesh);
  // the terminal ileum, from the other loops across to the cecum
  const ti = new Tube(40, 14, MAT.sbowel, 1, 3); AN.ileumArr = spline([V(-0.6, -4.4, 16.6), V(1.2, -4.7, 16.2), V(2.7, -4.5, 15.9), V(4.0, -3.9, 15.6), V(5.1, -3.1, 15.4)], vecArr(24));
  ti.set(AN.ileumArr, 0, 1, u => 1.05 * (1 + 0.05 * Math.sin(u * 19)) * sstep(0, 0.06, u), null); AN.ileum = reg(ti.mesh, 'ileum'); scene.add(ti.mesh);
  // the cecum: the blind lower end of the colon, wide and sacculated, with fat in its wall; the ascending colon goes on above it
  const ce = new Tube(48, 28, MAT.bowel, 1, 3).swell(colonFat(0.14, 31, 6.5), 0.16); AN.cecumArr = spline([V(6.3, -3.4, 12.6), V(6.3, -2.8, 13.6), V(6.2, -2.3, 15.0), V(6.0, -1.9, 16.8), V(5.8, -1.5, 19.2), V(5.6, -1.0, 22.5)], vecArr(24)); // its pole lies well above the brim, clear of where the right ureter crosses it
  ce.set(AN.cecumArr, 0, 1, u => 1.95 * Math.sqrt(1 - Math.pow(1 - Math.min(1, u / 0.17), 2)) * (1 + 0.07 * Math.pow(Math.abs(Math.sin(u * 17 + 0.6)), 0.7)) + 0.02, null); AN.cecum = reg(ce.mesh, 'cecum'); scene.add(ce.mesh);
  // the appendix: from the cecum below the ileum, lying on psoas with its tip toward the brim
  const ap = new Tube(28, 8, MAT.sbowel, 1, 1.5); AN.appendixArr = spline([V(5.1, -3.6, 14.1), V(4.4, -4.6, 13.4), V(4.1, -5.2, 12.5), V(4.5, -5.3, 11.7), V(5.0, -5.05, 11.2), V(5.5, -4.75, 10.9)], vecArr(24));
  ap.set(AN.appendixArr, 0, 1, u => 0.3 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.9) / 0.1), 2))) + 0.01, null); AN.appendix = reg(ap.mesh, 'appendix'); scene.add(ap.mesh);
  const g = paramSurface(30, 22, (u, v, p, c) => { // the omentum: a lobulated apron of fat lying on the loops, its hem uneven and just short of the edge of the first loop, and drawn back on the right where the terminal ileum crosses to the cecum
    const x = lerp(-6.6, 3.4, u), hem = 12.95 + 1.0 * (fbm3(x * 0.5 + 2, 0.3, 4.1, 3) - 0.5) + 0.05 * x * x + 2.0 * Math.max(0, x + 0.4), z = lerp(hem, 24.5, v), e = sstep(0, 0.16, v) * sstep(1, 0.82, u); // it comes down onto the loops along its right edge too, so that nothing is seen under it
    const lob = fbm3(x * 0.9 + 7, z * 0.9, 1.7, 3) - 0.5;
    p.set(x, -3.95 + 0.05 * x * x + 2.05 * e + 0.5 * lob * e + 0.9 * sstep(19, 24.5, z), z); c[0] = 1 + 0.06 * lob; c[1] = 1 + 0.12 * lob; c[2] = 1 + 0.1 * lob;
  }, { su: 1.1, sv: 1, flip: true });
  AN.omentum = reg(new THREE.Mesh(g, MAT.fatP), 'omentum'); scene.add(AN.omentum);
})();

// Iliac vessels and ureters. They lie under the wall's peritoneum, and what is seen is the peritoneum over them. The
// iliac vessels are drawn as that alone, since no operation opens the wall over them. The ureter is a cord as well,
// because it leaves the wall at the base of the broad ligament and runs on to the bladder; its peritoneum goes with
// it (it is hidden when the cord is). On the lab's page the wall is what lies under the lab's own sheet of
// peritoneum, so there (WALL_BARE) all of them are cords lying bare on it, with nothing over them.
const URETER = {}, WALL_BARE = !!(SITE && SITE.lab), tintOf = col => (u, c) => { c[0] = col[0]; c[1] = col[1]; c[2] = col[2]; };
(function () {
  for (const s of [1, -1]) {
    const side = s > 0 ? 'R' : 'L';
    const aA = spline([wallPt(-24, 14, 0.0, s), wallPt(-6, 7, 0.0, s), wallPt(13, 1.5, 0.0, s), wallPt(30, -2.6, 0.05, s)], vecArr(33));
    const aV = spline([wallPt(-36, 14, -0.2, s), wallPt(-17, 7, -0.2, s), wallPt(2, 1.5, -0.2, s), wallPt(20, -2.8, -0.1, s)], vecArr(33));
    let ia, iv; // the artery and the vein as they are drawn; a vein lies flatter than its artery
    if (WALL_BARE) { ia = new Tube(33, 12, MAT.cord, 1, 4); iv = new Tube(33, 12, MAT.cord, 1, 4); iv.set(aV, 0, 1, () => 0.62, tintOf(COL.iliacV), 0.7); reg(ia.mesh, 'iliac', side); reg(iv.mesh, 'iliac', side); }
    else { ia = new Drape(33, s, WALL).lay(aA, 0, 1, () => 0.47, 1); iv = new Drape(33, s, WALL).lay(aV, 0, 1, () => 0.43, 1.45); iv.rise(() => 0.43, tintOf(COL.iliacV), 0.7); reg(ia.mesh, 'iliac', side, ia.pick); reg(iv.mesh, 'iliac', side, iv.pick); }
    scene.add(ia.mesh, iv.mesh);
    const uA = spline([wallPt(-41, 12, -0.08, s), wallPt(-34, 8.5, -0.08, s), wallPt(-30, 5, -0.08, s), wallPt(-34, 1.5, -0.08, s), wallPt(-38, -2, 0.02, s), V(3.5 * s, -3.0, -4.5), V(2.7 * s, -2.1, -6.5), V(1.9 * s, -1.0, -8.0)], vecArr(49));
    const tu = new Tube(49, 8, MAT.cord, 1, 5), du = WALL_BARE ? null : new Drape(49, s, WALL).lay(uA, 0, 1, () => 0.165, 1);
    reg(tu.mesh, 'ureter', side, { tube: tu }); scene.add(tu.mesh); if (du) { reg(du.mesh, 'ureter', side, du.pick); tu.mesh.add(du.mesh); }
    URETER[side] = { arr: uA, own: uA, tube: tu, drape: du, s, phase: s > 0 ? 0 : 2.6 };
    AN['iliac' + side] = { aA, aV, ia, iv };
  }
})();
// These are the plain pelvis's own. The dressed pelvis (04b-retro.js) draws its ureters and iliac vessels for itself and
// turns these off; `course` is then the ureter's course as it lays it, and all that asks where a ureter is goes by that.
function wallCords(on, course) { for (const k of ['R', 'L']) { const U = URETER[k]; U.tube.on = AN['iliac' + k].ia.mesh.visible = AN['iliac' + k].iv.mesh.visible = on; U.arr = on ? U.own : course(k); } }
// A ureter as it is drawn, wherever it lies. It vermiculates: a wave passes down it every 5.2 s, the two sides out of
// step; where energy has injured it, it is blanched.
function ureterR(k, u, time) { const ph = ((time + URETER[k].phase) % 5.2) / 1.7; return 0.165 * (1 + 0.42 * Math.exp(-Math.pow((u - ph + 0.1) / 0.07, 2)) - 0.2 * Math.exp(-Math.pow((u - ph + 0.24) / 0.06, 2))); }
const ureterCol = k => (u, c) => { const inj = S.injuries['ureter' + k]; let r = COL.ureter[0], g = COL.ureter[1], b = COL.ureter[2]; if (inj) { const q = 1 - sstep(0.02, 0.06, Math.abs(u - inj.u)); r = lerp(r, 1, q); g = lerp(g, 0.95, q); b = lerp(b, 0.85, q); } c[0] = r; c[1] = g; c[2] = b; };
// Where a ureter passes z cm along the pelvis (it runs caudad all the way, so there is one such place).
function ureterAt(k, z, out) { const A = URETER[k].arr; let i = 0; while (i < A.length - 2 && A[i + 1].z > z) i++; return out.lerpVectors(A[i], A[i + 1], clamp((A[i].z - z) / (A[i].z - A[i + 1].z || 1), 0, 1)); }

// bladder
const BL = { c0: V(0, 0.9, -5.2), c: V(0, 0.9, -5.2), r: V(3.4, 1.6, 2.6) };
(function () {
  const g = paramSurface(40, 28, (u, v, p, c) => {
    const th = u * TAU, sv = Math.sin(Math.PI * v), cv = Math.cos(Math.PI * v);
    const k = 1 + 0.06 * (fbm3(sv * Math.sin(th) * 1.4 + 9, cv * 1.4, sv * Math.cos(th) * 1.4, 3) - 0.5);
    p.set(sv * Math.sin(th) * BL.r.x * k, -cv * BL.r.y * k, sv * Math.cos(th) * BL.r.z * k);
  }, { closedU: true, su: 3, sv: 2 });
  AN.bladder = reg(new THREE.Mesh(g, MAT.bladder), 'bladder'); scene.add(AN.bladder);
})();
function bladderPt(psi, out) { // fold line on the cephalad-posterior dome
  const dx = Math.sin(psi), dy = 0.25, dz = Math.cos(psi) * 0.8 + 0.3, l = Math.hypot(dx, dy, dz);
  return out.set(BL.c.x + (dx / l) * BL.r.x, BL.c.y + (dy / l) * BL.r.y, BL.c.z + (dz / l) * (BL.r.z - 0.6 * S.flap));
}

// uterus (specimen) group
const UT = { g: new THREE.Group(), M: new THREE.Matrix4(), Minv: new THREE.Matrix4() };
UT.g.matrixAutoUpdate = false; scene.add(UT.g);
function utVertex(u, v, p, c) { // the uterus's surface, paler over the cervix
  const y = 8.6 * Math.sin(v * Math.PI / 2);
  utSurf(u * 360, y, 0, p);
  const k = 1 + 0.035 * (fbm3(p.x * 0.55 + 3, p.y * 0.55, p.z * 0.55 + 7, 3) - 0.5);
  p.x *= k; p.z *= k;
  const cx = sstep(3.6, 2.0, y), rim = sstep(0.75, 0.2, y);
  c[0] = 1 + 0.1 * cx + 0.12 * rim; c[1] = 1 + 0.22 * cx + 0.3 * rim; c[2] = 1 + 0.2 * cx + 0.3 * rim;
}
(function () {
  UT.mesh = reg(new THREE.Mesh(paramSurface(72, 60, utVertex, { closedU: true, su: 3, sv: 3 }), MAT.uterus), 'uterus'); UT.g.add(UT.mesh);
  // ascending uterine vessels along the lateral margin
  for (const s of [1, -1]) {
    const A = spline([V(1.34 * s, 2.7, 0.05), V(1.62 * s, 3.8, 0.14), V(2.12 * s, 5.0, 0.02), V(2.5 * s, 6.2, 0.12), V(2.5 * s, 7.0, 0.1)], vecArr(25));
    for (let i = 0; i < 25; i++) { A[i].z += Math.sin(i * 1.3) * 0.07; A[i].y += Math.cos(i * 1.7) * 0.03; }
    const t = new Tube(25, 6, MAT.cord, 1, 2);
    t.set(A, 0, 1, u => 0.12 - 0.04 * u, (u, c) => { c[0] = COL.art[0] * 0.6; c[1] = COL.art[1] * 0.7; c[2] = COL.art[2] * 0.9; });
    UT.g.add(t.mesh);
  }
  // colpotomy cup (visible once the uterus is free) and colpotomy cut segments
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.6, 1.0, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x4f97d8, roughness: 0.32, metalness: 0.05, side: THREE.DoubleSide, envMapIntensity: 0.9 }));
  cup.position.y = -0.22; UT.g.add(cup);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), new THREE.MeshStandardMaterial({ color: 0xc66a74, roughness: 0.6 }));
  cap.rotation.x = Math.PI / 2; cap.position.y = 0.26; UT.g.add(cap); UT.cup = [cup, cap];
  // where the colpotomy has been cut, the scorched vaginal edge parts and the cup's rim shows through
  UT.segs = [];
  const charM = new THREE.MeshStandardMaterial({ color: 0x1e0d08, roughness: 0.95 }), rimM = new THREE.MeshStandardMaterial({ color: 0x4f97d8, roughness: 0.32, envMapIntensity: 0.9 });
  for (let k = 0; k < 16; k++) {
    const grp = new THREE.Group();
    for (const [r, tube, mat, y] of [[1.95, 0.105, charM, 0.08], [1.93, 0.06, rimM, 0.12]]) {
      const sg = new THREE.TorusGeometry(r, tube, 8, 6, TAU / 16);
      sg.rotateZ((k / 16) * TAU - TAU / 32); sg.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(sg, mat); m.scale.z = 0.94; m.position.y = y; grp.add(m);
    }
    grp.visible = false; UT.g.add(grp); UT.segs.push(grp);
  }
})();
function colpPt(k, out) { const a = (k / 16) * TAU; return out.set(1.95 * Math.cos(a), 0.1, 1.95 * Math.sin(a) * 0.94).applyMatrix4(UT.M); }

// vagina and cuff
const CUFF_PROF = [[1.84, -7], [1.84, -3], [1.86, -0.9], [1.86, -0.08], [1.72, 0.1], [1.5, 0.04], [1.44, -0.6], [1.4, -2.5], [1.3, -6]];
const VG = { g: new THREE.Group(), M: new THREE.Matrix4(), pose: { yaw: 0, pitch: PITCH0, push: 0 } };
VG.g.matrixAutoUpdate = false; scene.add(VG.g);
const CUFF2 = 0.4; // for the second layer the closed cuff is presented end-on to the scope, so that both of its walls can be reached
const cuffClose = x => sstep(S.cuff.front - 0.22, S.cuff.front + 0.22, x);
function cuffLocal(phi, f, out) { // f in [0, CUFF_PROF.length-1]
  const i = Math.min(Math.floor(f), CUFF_PROF.length - 2), t = f - i, a = CUFF_PROF[i], b = CUFF_PROF[i + 1];
  const r = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), x = r * Math.sin(phi);
  const z = r * Math.cos(phi) * 0.94 * (1 - cuffClose(x) * sstep(-2.6, -0.3, y) * 0.97);
  return out.set(x, y, z);
}
(function () {
  const nu = 112, nv = (CUFF_PROF.length - 1) * 5, cols = nu + 1, rows = nv + 1;
  const g = paramSurface(nu, nv, (u, v, p, c) => {
    p.set(0, 0, 0);
    const f = v * (CUFF_PROF.length - 1);
    if (f > 4.4) { c[0] = 0.62; c[1] = 0.42; c[2] = 0.46; }
  }, { su: 3, sv: 2 });
  VG.geo = g; VG.cols = cols; VG.rows = rows; VG.nu = nu; VG.nv = nv; VG.dirty = true; VG.lastFront = 99;
  VG.mesh = reg(new THREE.Mesh(g, MAT.vag), 'vagina'); VG.g.add(VG.mesh);
  const occ = new THREE.Mesh(new THREE.CircleGeometry(1.42, 28), new THREE.MeshBasicMaterial({ color: 0x240a0e }));
  occ.rotation.x = -Math.PI / 2; occ.position.y = -2.6; VG.g.add(occ);
  g.boundingSphere = BIG_SPHERE(); VG.mesh.frustumCulled = false;
})();
function updateCuff() {
  if (Math.abs(S.cuff.front - VG.lastFront) < 1e-4 && !VG.dirty) return;
  VG.lastFront = S.cuff.front; VG.dirty = false;
  const pos = VG.geo.attributes.position.array, col = VG.geo.attributes.color.array, p = new V3(), n = CUFF_PROF.length - 1;
  for (let j = 0; j < VG.rows; j++) for (let i = 0; i < VG.cols; i++) {
    const f = (j / VG.nv) * n; cuffLocal((i / VG.nu) * TAU, f, p);
    const k = (j * VG.cols + i) * 3; pos[k] = p.x; pos[k + 1] = p.y; pos[k + 2] = p.z;
    if (f > 2.6 && f <= 4.4) { const q = S.colpDone ? 1 : 0; col[k] = lerp(1, 0.86, q); col[k + 1] = lerp(1, 0.6, q); col[k + 2] = lerp(1, 0.5, q); }
  }
  VG.geo.attributes.position.needsUpdate = true; VG.geo.attributes.color.needsUpdate = true;
  VG.geo.computeVertexNormals(); weldSeam(VG.geo, VG.nu, VG.nv);
}
// world point on the outer cuff wall: x in cuff-local cm, edge 'ant'|'post', depth below the rim
function cuffPt(x, edge, depth, out) {
  const r = 1.86, sn = clamp(x / r, -0.995, 0.995), phi = edge === 'post' ? Math.asin(sn) : Math.PI - Math.asin(sn);
  const f = 3 - clamp(depth / 0.82, 0, 1); // profile index 3 = rim outer edge, 2 = 0.82 cm below
  return cuffLocal(phi, f, out).applyMatrix4(VG.M);
}

// ---------- dynamic structures per side ----------
function mkSide(name, s) {
  const sd = { name, s, cur: new SideGeom(s), t: {}, st: {} };
  const T = (k, n, m, ent, extra) => { const t = new Tube(n, m, MAT.cord, 1, 3); reg(t.mesh, ent, name, Object.assign({ tube: t, piece: k }, extra)); t.mesh.matrixAutoUpdate = false; scene.add(t.mesh); sd.t[k] = t; return t; };
  T('roundA', 26, 10, 'round'); T('roundB', 26, 10, 'round');
  T('uoA', 12, 10, 'uo'); T('uoB', 12, 10, 'uo'); T('ip', 16, 10, 'ip');
  T('tube', 30, 10, 'tube'); T('tubeS', 6, 10, 'tube');
  T('uaA', 14, 8, 'ua'); T('uaB', 32, 8, 'ua'); T('uvA', 14, 8, 'ua'); T('uvB', 32, 8, 'ua');
  T('usl', 14, 8, 'usl');
  const P = (k, ns, nt, mat, ent, uvS, uvT, ves) => { // ves: how thickly a leaf carries the finer net of vessels
    const p = new Strip(ns, nt, mat, uvS, uvT); if (ves) p.geo.setAttribute('ves', new THREE.BufferAttribute(new Float32Array(ns * nt).fill(ves), 1));
    reg(p.mesh, ent, name, { strip: p, piece: k }); p.mesh.matrixAutoUpdate = false; scene.add(p.mesh); sd.st[k] = p; return p;
  };
  P('antM', 8, 9, MAT.leaf, 'ant', 0.5, 1, 0.6); P('antL', 12, 9, MAT.leaf, 'ant', 1, 1, 0.6);
  P('roofM', 8, 9, MAT.leaf, 'roof', 0.5, 1, 0.6); P('roofL', 12, 9, MAT.leaf, 'roof', 1.4, 1.4, 0.6);
  P('postM', 8, 9, MAT.leaf, 'post', 0.5, 1, 0.6); P('postL', 12, 9, MAT.leaf, 'post', 1.4, 1.2, 0.6);
  P('mesoM', 5, 6, MAT.leaf, 'meso', 0.3, 0.5); P('mesoL', 14, 6, MAT.leaf, 'meso', 1, 0.5);
  P('cardM', 6, 8, MAT.card, 'card', 0.4, 1); P('cardL', 12, 8, MAT.card, 'card', 1, 1);
  P('areolar', 14, 8, MAT.areolar, 'areolar', 1.5, 1.2);
  // the ovary of a woman who ovulates: pearly, a little lobed, with follicles showing as smooth blue-grey domes
  const FR = prng(s > 0 ? 411 : 733), fol = []; for (let i = 0; i < 5; i++) { const a = FR() * TAU, y = 0.15 + 0.8 * FR(), q = Math.sqrt(1 - y * y), w = 0.3 + 0.22 * FR(); fol.push([q * Math.cos(a), y, q * Math.sin(a), w, 0.03 + 0.16 * w]); } // each: where on the ovary (its upper, free surface), how wide, how proud
  // its surface in its own frame (x along it, toward its tubal pole; y toward its free surface): how far out it lies in the direction (dx, dy, dz), as a share of its half-axes; c, if given, is coloured for a follicle
  sd.ovK = (dx, dy, dz, c) => {
    let k = 1 + 0.16 * (fbm3(dy * 2.2 + s * 4, 1 - dx * 2.2, dz * 2.2, 2) - 0.5), f = 0;
    for (const o of fol) { const t = Math.acos(clamp(dx * o[0] + dy * o[1] + dz * o[2], -1, 1)) / o[3], b = t >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * t); k += o[4] * b; f = Math.max(f, sstep(0.15, 0.8, b)); }
    if (c) { c[0] = lerp(1, 0.8, f); c[1] = lerp(1, 0.87, f); c[2] = lerp(1, 0.98, f); }
    return k;
  };
  const og = paramSurface(44, 30, (u, v, p, c) => {
    const th = u * TAU, sv = Math.sin(Math.PI * v), dx = -Math.cos(Math.PI * v), dy = sv * Math.sin(th), dz = sv * Math.cos(th), k = sd.ovK(dx, dy, dz, c);
    p.set(dx * OV_R[0] * k, dy * OV_R[1] * k, dz * OV_R[2] * k);
  }, { closedU: true, su: 2, sv: 1, flip: true });
  sd.ovary = reg(new THREE.Mesh(og, MAT.ovary), 'ovary', name); scene.add(sd.ovary);
  sd.uslArr = vecArr(17);
  return sd;
}
AN.side.R = mkSide('R', 1); AN.side.L = mkSide('L', -1);

// vesicouterine peritoneum: upper sliver rides the uterus, lower part rides the bladder
const VUF = {
  up: new Strip(13, 4, MAT.leaf, 1.2, 0.3), lo: new Strip(13, 6, MAT.leaf, 1.2, 0.6),
  e0: vecArr(13), e0b: vecArr(13), e1: vecArr(13), q: vecArr(13), q0: vecArr(13) // q0: where the bladder's cut edge hangs; q: where it is, which is higher where a grasper lifts it
};
reg(VUF.up.mesh, 'vuf', null, { strip: VUF.up }); reg(VUF.lo.mesh, 'vuf', null, { strip: VUF.lo }); scene.add(VUF.up.mesh, VUF.lo.mesh); // a pick on either says where along the fold it is (0: the patient's left end)

// blood pool in the cul-de-sac
const POOL = new THREE.Mesh(new THREE.CircleGeometry(9, 40), MAT.blood);
POOL.rotation.x = -Math.PI / 2 + 0.06; POOL.position.set(0, -7, -1.5); POOL.visible = false; scene.add(POOL);
// Pooled blood is one flat sheet; the pelvis hides it wherever its floor stands higher. In most cases it lies nearly level
// (tipped a little toward the scope, POOL_TILT). A case with poolTilt lets blood run caudally instead, into the posterior
// cul-de-sac: there the height of the sheet is worked out from the volume and from the shape of the floor and the rectum
// under it (poolFit), so that a few millilitres show as a few millilitres. Where a case has folds of peritoneum standing
// off the floor (AX.on), blood lies on them and not under them: they count as floor.
const POOL_TILT = 0.06, PF = { cols: null, lv: [], vol: [], dA: 0.0625, X0: -5, Z0: -7.5, D: 0.25, NX: 41, NZ: 63 }; // the floor is taken in columns D across, NX by NZ of them from (X0, Z0)
const poolSlope = () => Math.tan(CASE.poolTilt || POOL_TILT);
const poolTop = z => POOL.position.y - poolSlope() * (z + 1.5); // the height of the pool's surface at z
function poolFit() {
  const cols = [], t = poolSlope(), R = AN.rectumArr, RR = 1.42, over = AX.on ? axOver() : null; // over: how high the peritoneum's folds stand in each column
  for (let iz = 0; iz < PF.NZ; iz++) for (let ix = 0; ix < PF.NX; ix++) {
    const x = PF.X0 + ix * PF.D, z = PF.Z0 + iz * PF.D;
    let k = 1, cs = 0, sn = -1; const r = bowlR(z, 0), r0 = r[0], r1 = r[1];
    for (let n = 0; n < 3; n++) { cs = x / (r0 * k); if (Math.abs(cs) >= 1) break; sn = -Math.sqrt(1 - cs * cs); k = 1 + 0.07 * (fbm3(cs * 1.3 + 5, sn * 1.3 + 2, z * 0.16, 3) - 0.5); }
    if (Math.abs(cs) >= 0.97) continue; // off the floor, up the wall
    let top = BOWL_YC + r1 * k * sn, by = 0;
    for (let i = 0; i < R.length; i++) { const dx = x - R[i].x, dz = z - R[i].z, d2 = dx * dx + dz * dz; if (d2 < RR * RR) top = Math.max(top, R[i].y + Math.sqrt(RR * RR - d2)); if (d2 < (RR + 0.5) * (RR + 0.5)) by = 1; } // the rectum lies in it
    if (over) top = Math.max(top, over[iz * PF.NX + ix]);
    cols.push(x, z, top + t * (z + 1.5), by); // four numbers a place: x, z, the sheet height (at z = -1.5) at which it goes under, and whether the rectum is on it or beside it
  }
  let lo = 1e9; for (let i = 2; i < cols.length; i += 4) lo = Math.min(lo, cols[i]);
  PF.cols = cols; PF.lv.length = PF.vol.length = 0;
  for (let n = 0; n <= 90; n++) { const L = lo + 0.04 * n; let v = 0; for (let i = 2; i < cols.length; i += 4) if (cols[i] < L) v += (L - cols[i]) * PF.dA; PF.lv.push(L); PF.vol.push(v); }
}
function poolLevel(v) { // the sheet's height (at z = -1.5) that holds v mL
  if (!PF.cols) poolFit();
  const V = PF.vol, L = PF.lv, n = V.length - 1; if (v >= V[n]) return L[n];
  let i = 1; while (V[i] < v) i++;
  return lerp(L[i - 1], L[i], (v - V[i - 1]) / (V[i] - V[i - 1] || 1));
}
// How deep the pooled blood stands at (x, z), taking the deepest place within about 0.6 cm (a tilted pool only).
function poolDepthAt(x, z) {
  if (!PF.cols) poolFit();
  let d = 0; const c = PF.cols, L = POOL.position.y;
  for (let i = 0; i < c.length; i += 4) if (L - c[i + 2] > d && Math.abs(c[i] - x) < 0.6 && Math.abs(c[i + 1] - z) < 0.6) d = L - c[i + 2];
  return d;
}

// a specimen bag, for whichever case takes something out in one
const BAG = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xc6dcf0, roughness: 0.3, transparent: true, opacity: 0.62, side: THREE.DoubleSide }));
BAG.visible = false; scene.add(BAG);

const uslR = u => (0.27 - 0.09 * u) * (1 - sstep(0.8, 1, u)); // a uterosacral ligament's radius along it, from the cervix to where it sinks into the wall
// Its course on side s with the vagina at M, written into A: from the back of the cervix to where it has sunk into the wall, bowed out, since the two arch round the rectum.
function uslCourse(s, M, A) { _a.set(1.0 * s, -0.2, 1.5).applyMatrix4(M); _b.lerpVectors(_a, SIDEK[s].uslSac, 0.5); _b.y -= 0.35; _b.x += 0.55 * s; return spline([_a, _b, SIDEK[s].uslSac], A); }
const IDENT = new THREE.Matrix4();
const _tp = {}, _tp2 = {}, _a = new V3(), _b = new V3(), _lf = new V3(), _lg = new V3(), _m4 = new THREE.Matrix4();
function setM(mesh, M) { mesh.matrix.copy(M); mesh.matrixWorldNeedsUpdate = true; }
function startRelease(sd, g) {
  const st = S.side[sd.name];
  if (st.rel[g]) return;
  st.rel[g] = { t: 0, from: Object.assign({}, S.pose), ref: new SideGeom(sd.s), lat: new SideGeom(sd.s), T: new THREE.Matrix4(), settled: false };
}
const latG = k => { const r = S.side[k].rel.upper; return r ? r.lat : AN.side[k].cur; }; // the ligaments a side's lateral stumps follow: the side's own until the top of the uterus is freed, and then those that have fallen back to the wall
function grp(sd, g) {
  const r = S.side[sd.name].rel[g];
  return r ? r : null;
}
function stripPt(E0, u0, E1, u1, v, sag, out) {
  sampleArr(E0, u0, _a); sampleArr(E1, u1, _b); out.lerpVectors(_a, _b, v);
  if (sag) out.y -= sag * Math.sin(Math.PI * v);
  return out;
}
// A place on the posterior leaf of the broad ligament: u out along it from the uterus, v from the adnexal ridge down to
// its foot. The leaf leaves the uterus along a line down the uterus's side (G.att), which is not the chord from the
// cornu to the foot: the uterus is waisted between them. Near the uterus the leaf is drawn in onto that line, so that
// nothing shows between the two.
function postLeafPt(G, u, v, o) {
  stripPt(G.ridge, u, G.floorP, u, v, 0.3, o); const w = 1 - sstep(0, 0.3, u);
  return w > 0 ? o.addScaledVector(stripPt(G.ridge, 0, G.floorP, 0, v, 0.3, _lf).sub(sampleArr(G.att, v, _lg)), -w) : o;
}
// A bipolar seal on a cord: the band the jaws compressed is desiccated to tan and loses its wet film, its margins
// are scorched, and heat blanches the tissue a little way beyond. p is seal progress, 0..1.
function sealPaint(c, d, p, fleck) {
  const halo = (1 - sstep(1.0, 2.3, d)) * 0.5 * p, k = (1 - sstep(0.9, 1.08, d)) * p, edge = Math.exp(-Math.pow((d - 0.98) / 0.13, 2)) * p * (0.7 + 0.3 * fleck);
  c[0] = lerp(c[0], COL.blanch[0], halo); c[1] = lerp(c[1], COL.blanch[1], halo); c[2] = lerp(c[2], COL.blanch[2], halo);
  const t = k * (0.82 + 0.18 * fleck);
  c[0] = lerp(c[0], COL.seal[0], t); c[1] = lerp(c[1], COL.seal[1], t); c[2] = lerp(c[2], COL.seal[2], t);
  c[0] = lerp(c[0], COL.char[0], edge); c[1] = lerp(c[1], COL.char[1], edge); c[2] = lerp(c[2], COL.char[2], edge);
  c[3] = Math.max(c[3], k, edge);
}
const fleckAt = u => 0.5 + 0.5 * Math.sin(u * 733.1) * Math.sin(u * 291.7 + 1.3);
// how much of a cord at u has been sealed (0..1), counting a seal in progress: sealed tissue shrinks
function sealK(e, u) {
  let k = 0;
  for (let i = 0; i < e.seals.length; i++) { const z = e.seals[i]; k = Math.max(k, 1 - sstep(z.w * 0.85, z.w * 1.15, Math.abs(u - z.u))); }
  if (e.act) k = Math.max(k, (1 - sstep(e.act.w * 0.85, e.act.w * 1.15, Math.abs(u - e.act.u))) * e.act.p);
  return k;
}
function cordCol(e, base, gapHalf) {
  return (u, c) => {
    if (typeof base === 'function') base(u, c); else { c[0] = base[0]; c[1] = base[1]; c[2] = base[2]; }
    const fl = fleckAt(u);
    for (let i = 0; i < e.seals.length; i++) { const z = e.seals[i]; sealPaint(c, Math.abs(u - z.u) / z.w, 1, fl); }
    if (e.act) sealPaint(c, Math.abs(u - e.act.u) / e.act.w, e.act.p, fl);
    if (e.cut) {
      const k = (1 - sstep(0, 0.03, Math.abs(u - e.uc) - gapHalf * e.gk)) * 0.8;
      c[0] = lerp(c[0], COL.char[0], k); c[1] = lerp(c[1], COL.char[1], k); c[2] = lerp(c[2], COL.char[2], k); c[3] = Math.max(c[3], k);
    }
  };
}
const taper = (u, uEnd, gk, w) => { const q = clamp(1 - Math.abs(uEnd - u) / (w || 0.035), 0, 1); return lerp(1, Math.sqrt(Math.max(0.03, 1 - q * q)), gk); };
// Edge of peritoneum cut with energy: a pale, dry margin with a scorched rim
function edgeCol(c, m, prox) {
  const k1 = m * sstep(0.55, 0.9, prox), k2 = m * sstep(0.88, 1, prox);
  c[0] = lerp(lerp(1, 1.1, k1), 0.5, k2); c[1] = lerp(lerp(1, 1.04, k1), 0.33, k2); c[2] = lerp(lerp(1, 0.96, k1), 0.24, k2); c[3] = Math.max(k1 * 0.8, k2);
}
// a seal across a sheet of tissue (mesosalpinx, cardinal web); colours multiply the sheet's own texture
// A bite of peritoneum that is sealed and not yet cut: the band between lo and hi along the incision line, where a is the
// place along the line and prox how near the line (1: on it).
function biteSeal(c, a, lo, hi, prox) {
  if (hi - lo < 1e-3) return;
  const b = sstep(lo - 0.04, lo + 0.04, a) * (1 - sstep(hi - 0.04, hi + 0.04, a));
  if (b > 0) sheetSeal(c, (1 - prox) * 2.6, b);
}
function sheetSeal(c, d, p) {
  const halo = (1 - sstep(1.0, 2.0, d)) * 0.4 * p, k = (1 - sstep(0.88, 1.06, d)) * p, edge = Math.exp(-Math.pow((d - 0.97) / 0.14, 2)) * p * 0.7;
  c[0] = lerp(c[0], 1.14, halo); c[1] = lerp(c[1], 1.14, halo); c[2] = lerp(c[2], 1.14, halo);
  c[0] = lerp(c[0], 1.06, k); c[1] = lerp(c[1], 0.98, k); c[2] = lerp(c[2], 0.76, k);
  c[0] = lerp(c[0], 0.46, edge); c[1] = lerp(c[1], 0.3, edge); c[2] = lerp(c[2], 0.2, edge);
  c[3] = Math.max(c[3], k, edge);
}
const pulse = t => { const x = (t * 1.25) % 1; return Math.exp(-Math.pow((x - 0.15) / 0.09, 2)) + 0.35 * Math.exp(-Math.pow((x - 0.42) / 0.12, 2)); };

function updateSide(sd, time, dt) {
  const st = S.side[sd.name], s = sd.s, cur = sd.cur;
  cur.compute(UT.M, st, S.pulls);
  cur.trail(st.limp || (st.limp = cur.limp.map(p => p.clone())), st.name, dt);
  for (const g of ['upper', 'ua', 'card']) {
    const r = st.rel[g]; if (!r) continue;
    if (r.stay) { r.ref.compute(VG.M, st, null); continue; } // held by what is left behind when the body of the uterus is taken off its cervix: it does not go with the specimen
    if (!r.settled || r.ov !== st.ovLift) { // settled, it is worked out again only while an ovary is being lifted
      const e = easeIO(r.t); r.ov = st.ovLift;
      r.ref.compute(poseMat(lerpPose(r.from, NEUTRAL, e, _tp), _m4), st, null);
      r.lat.compute(poseMat(lerpPose(r.from, relaxedPose(s), e, _tp2), _m4), st, null);
      if (r.t >= 1) r.settled = true;
    }
    r.T.copy(r.ref.M).invert().premultiply(UT.M);
  }
  const U = grp(sd, 'upper'), A = grp(sd, 'ua'), Cg = grp(sd, 'card');
  const Um = U ? U.ref : cur, Ul = U ? U.lat : cur, UT_ = U ? U.T : IDENT;
  const Am = A ? A.ref : cur, Al = A ? A.lat : cur, AT = A ? A.T : IDENT;
  const Cm = Cg ? Cg.ref : cur, Cl = Cg ? Cg.lat : cur, CT = Cg ? Cg.T : IDENT;
  const t = sd.t, p = sd.st;

  // round ligament
  const rd = st.round, uR = rd.uc, gR = 0.07 * rd.gk;
  t.roundA.set(Um.round, 0, uR - gR, u => 0.2 * taper(u, uR - gR, rd.gk) * (1 - 0.3 * sealK(rd, u)), cordCol(rd, COL.lig, 0.07)); setM(t.roundA.mesh, UT_);
  t.roundB.set(Ul.round, uR + gR, 1, u => 0.2 * taper(u, uR + gR, rd.gk) * (1 - 0.3 * sealK(rd, u)), cordCol(rd, COL.lig, 0.07));
  // utero-ovarian ligament, ovary, IP ligament (ridge)
  const uo = st.uo, uU = uo.uc, gU = 0.035 * uo.gk;
  t.uoA.set(Um.ridge, 0, uU - gU, u => 0.23 * taper(u, uU - gU, uo.gk, 0.02) * (1 - 0.3 * sealK(uo, u)), cordCol(uo, COL.uo, 0.035)); setM(t.uoA.mesh, UT_);
  t.uoB.set(Ul.ridge, uU + gU, 0.22, u => 0.23 * taper(u, uU + gU, uo.gk, 0.02) * (1 - 0.3 * sealK(uo, u)), cordCol(uo, COL.uo, 0.035));
  t.ip.set(Ul.ridge, 0.56, 1, u => 0.3 + 0.06 * Math.sin(u * 40), (u, c) => { const k = 0.5 + 0.5 * Math.sin(u * 55); c[0] = lerp(COL.ip[0], COL.lig[0], k); c[1] = lerp(COL.ip[1], COL.lig[1], k); c[2] = lerp(COL.ip[2], COL.lig[2], k); });
  sd.ovary.position.copy(Ul.ovC); sd.ovary.quaternion.copy(Ul.ovQ);
  // fallopian tube: in one piece unless its isthmus has been divided, which leaves a stump at the cornu. A case can change how it looks (CASE.tube).
  const it = st.isth, uI = it.cut ? it.uc : 0, gI = 0.03 * it.gk, look = CASE.tube && CASE.tube(sd.name);
  const tubeR = u => tubeRad(sd.name, u) * (1 - 0.3 * sealK(it, u));
  const tubeC = cordCol(it, (u, c) => { const k = sstep(0.86, 1, u); c[0] = lerp(COL.tube[0], COL.fim[0], k); c[1] = lerp(COL.tube[1], COL.fim[1], k); c[2] = lerp(COL.tube[2], COL.fim[2], k); if (look) look.col(u, c); }, 0.03);
  t.tube.on = !(st.spec && st.spec.gone);
  t.tube.set(cur.tubeCur, uI + gI, 1, u => tubeR(u) * taper(u, uI + gI, it.gk, 0.02), tubeC);
  t.tubeS.set(cur.tubeAtt, 0, uI - gI, u => tubeR(u) * taper(u, uI - gI, it.gk, 0.02), tubeC);
  // uterine artery + vein
  const ua = st.ua, uA = ua.uc, gA = 0.045 * ua.gk, pl = 1 + 0.07 * pulse(time), dead = ua.cut ? 1 : pl;
  t.uaA.set(Am.ua, 0, uA - gA, u => 0.17 * dead * taper(u, uA - gA, ua.gk, 0.03) * (1 - 0.3 * sealK(ua, u)), cordCol(ua, COL.art, 0.045)); setM(t.uaA.mesh, AT);
  t.uaB.set(Al.ua, uA + gA, 1, u => 0.17 * pl * taper(u, uA + gA, ua.gk, 0.03) * (1 - 0.3 * sealK(ua, u)), cordCol(ua, COL.art, 0.045));
  t.uvA.set(Am.uv, 0, uA - gA, u => 0.22 * taper(u, uA - gA, ua.gk, 0.03) * (1 - 0.35 * sealK(ua, u)), cordCol(ua, COL.vein, 0.045)); setM(t.uvA.mesh, AT);
  t.uvB.set(Al.uv, uA + gA, 1, u => 0.22 * taper(u, uA + gA, ua.gk, 0.03) * (1 - 0.35 * sealK(ua, u)), cordCol(ua, COL.vein, 0.045));
  // uterosacral ligament (stays with the vaginal cuff)
  t.usl.set(uslCourse(s, VG.M, sd.uslArr), 0, 1, uslR, (u, c) => { c[0] = COL.usl[0]; c[1] = COL.usl[1]; c[2] = COL.usl[2]; });

  // anterior leaf
  const antMask = v => Math.max(rd.gk * sstep(0.72, 1, v), st.antP > 0 ? sstep(1 - st.antP - 0.12, 1 - st.antP + 0.02, v) : 0);
  const antG = 0.07 + 0.05 * sstep(0.9, 1, st.antP);
  // The leaf's foot goes with the bladder (leafFoot) once the bladder has begun to move, or the leaf is open down to
  // it. The part medial to the incision does so only while the leaf is whole; once cut free it stays on the uterus.
  const open = antMask(0), moved = sstep(0, 0.15, S.flap), footL = Math.max(open, moved), footM = U ? 0 : moved * (1 - open);
  const foot = (F, u, v, o, k) => { if (k > 0) o.addScaledVector(leafFoot(sd.name, F, u, _lf).sub(sampleArr(F, u, _lg)), k * (1 - v)); };
  p.antM.update((sx, v, o, c) => { const m = antMask(v), ucv = 0.03 + (uR - 0.03) * v, u = sx * Math.max(0, ucv - antG * m); stripPt(Um.floorA, u, Um.round, u, v, 0.22, o); foot(Um.floorA, u, v, o, footM); edgeCol(c, m, sx); biteSeal(c, v, 1 - st.antS, 1 - st.antGoal, sx); }); setM(p.antM.mesh, UT_);
  p.antL.update((sx, v, o, c) => { const m = antMask(v), ucv = 0.03 + (uR - 0.03) * v, u = lerp(ucv + antG * m, 1, sx); stripPt(Ul.floorA, u, Ul.round, u, v, 0.22, o); foot(Ul.floorA, u, v, o, footL); edgeCol(c, m, 1 - sx); biteSeal(c, v, 1 - st.antS, 1 - st.antGoal, 1 - 2.5 * sx); });
  p.antM.map = (sx, v) => [sx * (0.03 + (uR - 0.03) * v), v]; p.antL.map = (sx, v) => [lerp(0.03 + (uR - 0.03) * v, 1, sx), v];
  // roof (round ligament to utero-ovarian/IP ridge)
  const roofMask = v => Math.max(st.roofGk, rd.gk * sstep(0.28, 0, v), uo.gk * sstep(0.72, 1, v), st.roofP > 0 ? sstep(1 - st.roofP - 0.12, 1 - st.roofP + 0.02, v) : 0);
  p.roofM.update((sx, v, o, c) => { const m = roofMask(v), ucv = uR + (uU - uR) * v, u = sx * Math.max(0, ucv - 0.07 * m); stripPt(Um.round, u, Um.ridge, u, v, 0.3, o); edgeCol(c, m, sx); biteSeal(c, v, 1 - st.roofS, 1 - st.roofGoal, sx); }); setM(p.roofM.mesh, UT_);
  p.roofL.update((sx, v, o, c) => { const m = roofMask(v), ucv = uR + (uU - uR) * v, u0 = ucv + 0.07 * m, u = lerp(u0, 1, sx); stripPt(Ul.round, u, Ul.ridge, u, v, 0.3, o); if (AX.on) axRoof(sd, Ul, u0, u, v, o); edgeCol(c, m, 1 - sx); biteSeal(c, v, 1 - st.roofS, 1 - st.roofGoal, 1 - 2.5 * sx); });
  // posterior leaf
  const postMask = v => Math.max(uo.gk * sstep(0.28, 0, v), st.postP > 0 ? 1 - sstep(st.postP - 0.02, st.postP + 0.12, v) : 0);
  const postG = 0.05 + 0.05 * sstep(0.9, 1, st.postP);
  p.postM.update((sx, v, o, c) => { const m = postMask(v), ucv = uU - (uU - 0.03) * v, u = sx * Math.max(0, ucv - postG * m); postLeafPt(Um, u, v, o); edgeCol(c, m, sx); biteSeal(c, v, st.postGoal, st.postS, sx); }); setM(p.postM.mesh, UT_);
  p.postL.update((sx, v, o, c) => { const m = postMask(v), ucv = uU - (uU - 0.03) * v, u = lerp(ucv + postG * m, 1, sx); postLeafPt(Ul, u, v, o); edgeCol(c, m, 1 - sx); biteSeal(c, v, st.postGoal, st.postS, 1 - 2.5 * sx); });
  p.postM.map = (sx, v) => [sx * (uU - (uU - 0.03) * v), v]; p.postL.map = (sx, v) => [lerp(uU - (uU - 0.03) * v, 1, sx), v];
  // mesosalpinx fin (ridge up to the tube)
  const wU = uU / 0.6, me = st.meso;
  const mesoMask = w => (me.p > 0 ? sstep(1 - me.p - 0.07, 1 - me.p + 0.02, w) : 0);
  const mesoFn = (G, w, v, o, c) => {
    const m = mesoMask(w), vv = v * (1 - 0.55 * m); stripPt(G.ridge, 0.6 * w, G.tubeAtt, w, vv, 0, o); edgeCol(c, m, v);
    if (m > 0) o.lerp(stripPt(G.ridge, 0.6 * w, G.rest, w, vv, 0, _mr), m); // what is left of a divided part, on the ovary's side, lies where it lay, wherever the freed tube is taken
    for (const z of me.seals) sheetSeal(c, Math.abs(w - z.u) / (z.w * 0.55), 1);
    if (me.act) sheetSeal(c, Math.abs(w - me.act.u) / (me.act.w * 0.55), me.act.p);
  };
  p.mesoM.update((sx, v, o, c) => mesoFn(Um, sx * Math.max(0, wU - 0.05 * uo.gk), v, o, c)); setM(p.mesoM.mesh, UT_);
  p.mesoL.update((sx, v, o, c) => mesoFn(Ul, lerp(wU + 0.05 * uo.gk, 1, sx), v, o, c));
  p.mesoM.map = (sx, v) => [sx * wU, v]; p.mesoL.map = (sx, v) => [lerp(wU, 1, sx), v];
  // cardinal ligament / parametrium web
  const cd = st.card, uC = cd.uc, gC = 0.06 * cd.gk;
  const cardCol = (c, u, prox) => {
    edgeCol(c, cd.gk * 0.9, prox);
    for (const z of cd.seals) sheetSeal(c, Math.abs(u - z.u) / z.w, 1);
    if (cd.act) sheetSeal(c, Math.abs(u - cd.act.u) / cd.act.w, cd.act.p);
  };
  p.cardM.update((sx, v, o, c) => { const u = sx * Math.max(0, uC - gC); stripPt(Cm.cardLow, u, Cm.ua, u, v, 0.08, o); cardCol(c, u, sx); }); setM(p.cardM.mesh, CT);
  p.cardL.update((sx, v, o, c) => { const u = lerp(uC + gC, 1, sx); stripPt(Cl.cardLow, u, Cl.ua, u, v, 0.08, o); cardCol(c, u, 1 - sx); });
  p.cardM.map = (sx, v) => [sx * uC, v]; p.cardL.map = (sx, v) => [lerp(uC, 1, sx), v];
  // areolar tissue over the vessels, cleared as the posterior leaf is opened
  const skel = st.postP;
  p.areolar.mesh.visible = skel < 0.97 && !U;
  if (p.areolar.mesh.visible) p.areolar.update((sx, v, o) => { stripPt(cur.ua, sx, cur.fatTop, sx, v * (1 - skel), 0.1, o); });
}

function updateAnatomy(dt, time) {
  // manipulator pose
  const P = S.pose, G = S.poseGoal, rate = 4.5;
  P.yaw = damp(P.yaw, G.yaw, rate, dt); P.pitch = damp(P.pitch, G.pitch, rate, dt); P.push = damp(P.push, G.push, rate, dt);
  if (S.specimen !== 'out' || CASE.probe) { VG.pose.yaw = P.yaw; VG.pose.pitch = P.pitch; VG.pose.push = P.push; } // probe: an instrument in the vagina goes on moving the vault once the uterus is out
  else { const cx = CASE.cervix; VG.pose.yaw = damp(VG.pose.yaw, 0, 2.5, dt); VG.pose.pitch = damp(VG.pose.pitch, cx ? PITCH0 : S.cuff.layer === 2 ? CUFF2 : -0.38, 2.5, dt); VG.pose.push = damp(VG.pose.push, cx ? 0 : 0.3, 2.5, dt); } // a cuff falls back; a cervix on its ligaments stays where it was
  poseMat(VG.pose, VG.M); setM(VG.g, VG.M);
  poseMat(P, UT.M, S.lift, S.deliv); if (S.carry) { const e = UT.M.elements; e[12] += S.carry.x; e[13] += S.carry.y; e[14] += S.carry.z; }
  UT.Minv.copy(UT.M).invert(); setM(UT.g, UT.M);
  UT.g.visible = S.specimen !== 'out';
  // eased state
  S.flap = damp(S.flap, S.flapGoal, 3.5, dt);
  S.vufGk = damp(S.vufGk, S.side.R.vufGoal >= 1 || S.side.L.vufGoal >= 1 ? 1 : 0, 4, dt);
  S.cuff.front = damp(S.cuff.front, S.cuff.frontGoal, 8, dt);
  if (S.colpDone && S.specimen === 'in') S.lift = damp(S.lift, 1, 3, dt);
  if (S.specimen === 'delivering') { S.deliv = Math.min(1, S.deliv + dt / 1.6); if (S.deliv >= 1) { S.specimen = 'out'; S.manipOut = true; onSpecimenOut(); } }
  for (const k of ['R', 'L']) {
    const st = S.side[k];
    for (const e of ['round', 'uo', 'ua', 'card', 'isth']) st[e].gk = damp(st[e].gk, st[e].cut ? 1 : 0, 7, dt);
    st.antP = damp(st.antP, st.antGoal, 9, dt); st.postP = damp(st.postP, st.postGoal, 9, dt);
    st.meso.p = damp(st.meso.p, st.meso.pGoal, 6, dt);
    st.roofGk = damp(st.roofGk, st.roofCut ? 1 : 0, 5, dt); st.roofP = damp(st.roofP, st.roofGoal, 9, dt); st.vufP = damp(st.vufP, st.vufGoal, 9, dt);
    st.ovLift = damp(st.ovLift, st.ovGoal, 5, dt); st.ovGoal = 0; // whatever lifts an ovary asks again each frame
    st.tubeFree = Math.min(1, st.tubeFree + (st.tubeGoal > st.tubeFree ? dt / 1.1 : 0));
    for (const g of ['upper', 'ua', 'card']) { const r = st.rel[g]; if (r && r.t < 1) r.t = Math.min(1, r.t + dt / 0.9); }
  }
  // bladder
  BL.c.set(BL.c0.x, BL.c0.y + 0.4 * S.flap, BL.c0.z - 3.4 * S.flap - 2.3 * Math.max(0, S.pose.pitch - PITCH0) * (1 - 0.5 * S.flap));
  if (CASE.bladder) CASE.bladder(BL.c); // a case may hold the bladder aside
  AN.bladder.position.copy(BL.c); AN.bladder.scale.z = (BL.r.z - 0.6 * S.flap) / BL.r.z;
  vufFrame(); // before the leaves, which hang from it
  for (const k of ['R', 'L']) {
    const sd = AN.side[k], vis = S.specimen !== 'out';
    updateSide(sd, time, dt);
    if (!vis) for (const m of [sd.t.roundA, sd.t.uoA, sd.t.tube, sd.t.tubeS, sd.t.uaA, sd.t.uvA]) m.mesh.visible = false;
    for (const m of ['antM', 'roofM', 'postM', 'mesoM', 'cardM']) sd.st[m].mesh.visible = vis || (m === 'cardM' && !S.side[k].card.cut); // an undivided cardinal ligament stays on the cervix
    // ureters vermiculating, iliac pulse: seen as the peritoneum over them moves
    const U = URETER[k], I = AN['iliac' + k], pl = 1 + 0.035 * pulse(time), rU = u => ureterR(k, u, time), cU = ureterCol(k);
    U.tube.set(U.own, 0, 1, rU, cU); if (U.drape && U.tube.mesh.visible) U.drape.rise(rU, cU, 0.65);
    if (WALL_BARE) I.ia.set(I.aA, 0, 1, () => 0.47 * pl, tintOf(COL.iliacA)); else if (I.ia.mesh.visible) I.ia.rise(() => 0.47 * pl, tintOf(COL.iliacA), 0.65);
  }
  // vesicouterine peritoneum
  VUF.up.mesh.visible = S.specimen !== 'out';
  VUF.up.update((sx, t, o, c) => {
    const m = VUF.cut(sx), v = t * (VC - 0.1 * m), gk = S.vufGk * m;
    sampleArr(VUF.e0, sx, _a); sampleArr(VUF.e1, sx, _b); o.lerpVectors(_a, _b, v);
    if (gk > 0) { sampleArr(VUF.e0b, sx, _b); _b.lerpVectors(_a, _b, t); o.lerp(_b, gk); }
    edgeCol(c, m, t); vufSeal(c, sx, t);
  });
  VUF.lo.update((sx, t, o, c) => { edgeCol(c, vufLo(sx, t, o), 1 - t); vufSeal(c, sx, 1 - 1.6 * t); });
  // colpotomy segments, cuff, pool
  for (let k = 0; k < 16; k++) UT.segs[k].visible = S.colp[k] >= 1 && !S.colpDone;
  updateCuff();
  POOL.visible = S.pool > (CASE.poolTilt ? 0.15 : 2);
  if (POOL.visible) POOL.position.y = CASE.poolTilt ? poolLevel(S.pool) : CASE.poolY ? CASE.poolY(S.pool) : -6.95 + 2.3 * Math.pow(Math.min(S.pool, 600) / 300, 0.45);
  if (AX.on) axPelvis(dt, time);
  if (CASE.update) CASE.update(dt, time);
}
// Where the vesicouterine peritoneum lies this frame. Each side's half is cut from that side toward the midline; where
// it is cut, the bladder's edge hangs free.
function vufFrame() {
  const pR = S.side.R.vufP, pL = S.side.L.vufP;
  VUF.cut = u => Math.max(pR > 0 ? sstep(1 - 0.5 * pR - 0.1, 1 - 0.5 * pR + 0.02, u) : 0, pL > 0 ? 1 - sstep(0.5 * pL - 0.02, 0.5 * pL + 0.1, u) : 0);
  for (let i = 0; i < 13; i++) {
    const u = i / 12; // anterior surface, patient's left -> right as u goes 0 -> 1
    utSurf(180 - lerp(-60, 60, u), 3.3, 0.03, VUF.e0[i]).applyMatrix4(UT.M);
    utSurf(180 - lerp(-60, 60, u), 2.75, 0.06, VUF.e0b[i]).applyMatrix4(UT.M);
    bladderPt(lerp(-55, 55, u) * DEG, VUF.e1[i]);
    VUF.q0[i].copy(VUF.e1[i]); VUF.q0[i].y -= 0.75; VUF.q0[i].z += 0.55; VUF.q[i].copy(VUF.q0[i]);
  }
  for (const p of S.pulls) if (p.curve === 'flap') { sampleArr(VUF.q0, p.u, p.nat).lerp(sampleArr(VUF.e1, p.u, _a), p.v); for (let i = 0; i < 13; i++) VUF.q[i].addScaledVector(p.off, Math.exp(-Math.pow((i / 12 - p.u) / 0.2, 2)) / (1 - p.v)); } // lifted near its edge (p.v of the way from the edge to the bladder), the flap tents up there, and what is in the jaws goes with them
}
function vufSeal(c, sx, prox) { const R = S.side.R, L = S.side.L; biteSeal(c, sx, 1 - 0.5 * R.vufS, 1 - 0.5 * R.vufGoal, prox); biteSeal(c, sx, 0.5 * L.vufGoal, 0.5 * L.vufS, prox); }
// The bladder's side of the fold: from the line it is cut along (t = 0) to the bladder (t = 1). Returns how cut it is there.
function vufLo(sx, t, o) {
  const m = VUF.cut(sx), v = lerp(VC + 0.1 * m, 1, t), gk = S.vufGk * m;
  sampleArr(VUF.e0, sx, _a); sampleArr(VUF.e1, sx, _b); o.lerpVectors(_a, _b, v);
  if (gk > 0) { sampleArr(VUF.q, sx, _a); _a.lerpVectors(_a, _b, t); o.lerp(_a, gk); }
  return m;
}
// The foot of an anterior leaf, lateral to its incision (F: its line on the pelvic floor, u: 0 at the uterus, 1 at the
// wall). Beside the bladder the leaf and the bladder's peritoneum are one sheet: the leaf's foot there is the side edge
// of the fold, and it goes down with the bladder. So the flap has no side edge of its own: one cut edge runs from the
// round ligament down the leaf and on across the bladder. Toward the wall the foot stays on the floor.
function leafFoot(k, F, u, o) {
  const e = k === 'R' ? 1 : 0;
  if (u > 0.5) { vufLo(e, 1, _g); _g.sub(sampleArr(F, 0.5, _a)); return sampleArr(F, u, o).addScaledVector(_g, 1 - sstep(0.5, 0.9, u)); } // drawn after the bladder's corner, less and less toward the wall
  const m = VUF.cut(e), f0 = VC + 0.1 * m, f = 2 * u; // the fold's side edge, uterus to bladder, as this stretch of the foot
  if (f >= f0) { vufLo(e, (f - f0) / (1 - f0), o); return o; }
  vufLo(e, 0, o); // on the uterine side of the fold's incision: gathered at the corner of the flap once that is cut
  if (m < 1) { sampleArr(VUF.e0, e, _a); sampleArr(VUF.e1, e, _g); o.lerp(_a.lerp(_g, f), 1 - m); }
  return o;
}
// A point on the intact part of an anterior leaf, where it is drawn: its foot may have gone down with the bladder.
function antLeafPt(k, G, u, v, o) {
  stripPt(G.floorA, u, G.round, u, v, 0.22, o);
  const m = sstep(0, 0.15, S.flap); if (m > 0) o.addScaledVector(leafFoot(k, G.floorA, u, _lf).sub(sampleArr(G.floorA, u, _lg)), m * (1 - v));
  return o;
}
function vufPt(u, out) { sampleArr(VUF.e0, u, _a); sampleArr(VUF.e1, u, _b); return out.lerpVectors(_a, _b, 0.35); }
function flapEdgePt(u, out) { // where the edge of the bladder's peritoneum hangs = where to sweep: under it, when a grasper has lifted it
  sampleArr(VUF.q0, u, out); return out;
}
